import {createHmac} from "node:crypto";
import {z} from "zod";
import {getDbPool} from "@/lib/db";
export const runtime="nodejs";
const schema=z.object({name:z.string().trim().min(2).max(40),game:z.enum(["Blood Strike","Echocalypse"]),service:z.string().trim().min(2).max(80),rating:z.number().int().min(1).max(5),content:z.string().trim().min(10).max(1000),turnstileToken:z.string().min(1).max(2048),website:z.string().max(200).optional().default("")});
export async function POST(request:Request) {
  const host=request.headers.get("x-forwarded-host")??request.headers.get("host");
  const origin=request.headers.get("origin");
  if(!host||!origin) return Response.json({error:"Permintaan tidak valid."},{status:403});
  try { if(new URL(origin).host!==host) return Response.json({error:"Permintaan tidak valid."},{status:403}); }
  catch { return Response.json({error:"Permintaan tidak valid."},{status:403}); }
  if(!request.headers.get("content-type")?.includes("application/json")) return Response.json({error:"Format permintaan tidak didukung."},{status:415});
  const parsed=schema.safeParse(await request.json().catch(()=>null));
  if(!parsed.success) return Response.json({error:"Periksa kembali data ulasan."},{status:400});
  if(parsed.data.website) return Response.json({success:true},{status:201});
  const secret=process.env.TURNSTILE_SECRET_KEY;
  const hashSecret=process.env.ANALYTICS_HASH_SECRET;
  const pool=getDbPool();
  if(!secret||!hashSecret||!pool) return Response.json({error:"Formulir ulasan belum tersedia."},{status:503});
  const forwarded=request.headers.get("x-forwarded-for")??request.headers.get("x-real-ip")??"unknown";
  const ip=forwarded.split(",")[0].trim();
  const userAgent=(request.headers.get("user-agent")??"").slice(0,512);
  const requestHash=createHmac("sha256",hashSecret).update(ip+"\n"+userAgent).digest("hex");
  try {
    const verifyBody=new URLSearchParams({secret,response:parsed.data.turnstileToken});
    if(ip!=="unknown") verifyBody.set("remoteip",ip);
    const verification=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:verifyBody,signal:AbortSignal.timeout(5000),cache:"no-store"});
    if(!verification.ok) return Response.json({error:"Verifikasi keamanan gagal. Muat ulang CAPTCHA."},{status:400});
    const result=await verification.json() as {success?:boolean;hostname?:string};
    if(!result.success||result.hostname!==host) return Response.json({error:"Verifikasi keamanan gagal. Muat ulang CAPTCHA."},{status:400});
    const client=await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",[requestHash]);
      const rate=await client.query<{total:number}>("SELECT COUNT(*)::int AS total FROM testimonials WHERE request_hash=$1 AND submitted_at>now()-interval '24 hours'",[requestHash]);
      if((rate.rows[0]?.total??0)>=2) { await client.query("ROLLBACK");return Response.json({error:"Batas pengiriman ulasan harian tercapai."},{status:429}); }
      await client.query("INSERT INTO testimonials(customer_name,game,service,rating,content,status,verified,request_hash) VALUES($1,$2,$3,$4,$5,'pending',false,$6)",[parsed.data.name,parsed.data.game,parsed.data.service,parsed.data.rating,parsed.data.content,requestHash]);
      await client.query("COMMIT");
      return Response.json({success:true},{status:201});
    } catch(error) { await client.query("ROLLBACK");throw error; }
    finally { client.release(); }
  } catch(error) {
    console.error("Testimonial submission failed",error);
    return Response.json({error:"Ulasan belum dapat dikirim. Coba lagi."},{status:503});
  }
}
