import {createHmac} from "node:crypto";
import {z} from "zod";
import {getDbPool} from "@/lib/db";
import {findBlockedWord} from "@/lib/content-filter";
export const runtime="nodejs";
const schema=z.object({name:z.string().trim().max(40).optional().default(""),avatarUrl:z.union([z.literal(""),z.string().url().max(500).refine(value=>value.startsWith("https://")||value.startsWith("http://"))]).optional().default(""),isAnonymous:z.boolean().optional().default(false),game:z.enum(["Blood Strike","Echocalypse"]),service:z.string().trim().min(2).max(80),rating:z.number().int().min(1).max(5),content:z.string().trim().min(10).max(1000),website:z.string().max(200).optional().default("")});
export async function POST(request:Request){
 const host=request.headers.get("x-forwarded-host")??request.headers.get("host"),origin=request.headers.get("origin");
 if(!host||!origin)return Response.json({error:"Permintaan tidak valid."},{status:403});
 try{if(new URL(origin).host!==host)return Response.json({error:"Permintaan tidak valid."},{status:403});}catch{return Response.json({error:"Permintaan tidak valid."},{status:403});}
 if(!request.headers.get("content-type")?.includes("application/json"))return Response.json({error:"Format permintaan tidak didukung."},{status:415});
 const parsed=schema.safeParse(await request.json().catch(()=>null));
 if(!parsed.success)return Response.json({error:"Periksa kembali nama, layanan, rating, dan isi ulasan."},{status:400});
 if(parsed.data.website)return Response.json({success:true},{status:201});
 if(!parsed.data.isAnonymous&&!parsed.data.name.trim())return Response.json({error:"Isi nama atau pilih kirim sebagai anonim."},{status:400});
 if(findBlockedWord(parsed.data.content)||(!parsed.data.isAnonymous&&findBlockedWord(parsed.data.name)) )return Response.json({error:"Ulasan mengandung kata yang tidak pantas. Ubah kata-katanya sebelum mengirim."},{status:400});
 if(findBlockedWord(parsed.data.service))return Response.json({error:"Nama layanan mengandung kata yang tidak pantas."},{status:400});
 const secret=process.env.ANALYTICS_HASH_SECRET,pool=getDbPool();
 if(!secret||!pool)return Response.json({error:"Formulir sedang tidak tersedia. Coba beberapa saat lagi."},{status:503});
 const forwarded=request.headers.get("x-forwarded-for")??request.headers.get("x-real-ip")??"unknown";
 const ip=forwarded.split(",")[0].trim(),ua=(request.headers.get("user-agent")??"").slice(0,512);
 const requestHash=createHmac("sha256",secret).update(ip+"\n"+ua).digest("hex");
 const client=await pool.connect();
 try{
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",[requestHash]);
  const rate=await client.query<{total:number}>("SELECT COUNT(*)::int AS total FROM testimonials WHERE request_hash=$1 AND submitted_at>now()-interval '24 hours'",[requestHash]);
  if((rate.rows[0]?.total??0)>=2){await client.query("ROLLBACK");return Response.json({error:"Batas pengiriman ulasan hari ini sudah tercapai. Coba lagi besok."},{status:429});}
  const displayName=parsed.data.isAnonymous?"Pelanggan anonim":parsed.data.name.trim();
  await client.query("INSERT INTO testimonials(customer_name,display_name,avatar_url,is_anonymous,game,service,rating,content,status,verified,request_hash) VALUES($1,$1,$2,$3,$4,$5,$6,$7,'pending',false,$8)",[displayName,parsed.data.isAnonymous?null:parsed.data.avatarUrl||null,parsed.data.isAnonymous,parsed.data.game,parsed.data.service,parsed.data.rating,parsed.data.content,requestHash]);
  await client.query("COMMIT");
  return Response.json({success:true},{status:201});
 }catch(error){await client.query("ROLLBACK").catch(()=>undefined);console.error("Testimonial submission failed",error);return Response.json({error:"Ulasan belum dapat dikirim. Coba lagi."},{status:503});}
 finally{client.release();}
}
