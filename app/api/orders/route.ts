import {randomUUID,createHmac} from "node:crypto";
import {z} from "zod";
import {getDbPool} from "@/lib/db";

export const runtime="nodejs";
const inputSchema=z.object({productId:z.string().uuid(),tierId:z.string().uuid()});
type Discount={id:string;name:string;discount_type:"percent"|"fixed";value:number;badge:string|null};

export async function POST(request:Request) {
  const host=request.headers.get("x-forwarded-host")??request.headers.get("host");
  const origin=request.headers.get("origin");
  if(!host||!origin) return Response.json({error:"Permintaan tidak valid."},{status:403});
  try { if(new URL(origin).host!==host) return Response.json({error:"Permintaan tidak valid."},{status:403}); }
  catch { return Response.json({error:"Permintaan tidak valid."},{status:403}); }
  if(!request.headers.get("content-type")?.includes("application/json")) return Response.json({error:"Format permintaan tidak didukung."},{status:415});
  const parsed=inputSchema.safeParse(await request.json().catch(()=>null));
  if(!parsed.success) return Response.json({error:"Paket layanan tidak valid."},{status:400});
  const pool=getDbPool();
  const secret=process.env.ANALYTICS_HASH_SECRET;
  if(!pool||!secret) return Response.json({error:"Layanan order sedang tidak tersedia."},{status:503});

  const forwarded=request.headers.get("x-forwarded-for")??request.headers.get("x-real-ip")??"unknown";
  const ip=forwarded.split(",")[0].trim();
  const userAgent=(request.headers.get("user-agent")??"").slice(0,512);
  const requestHash=createHmac("sha256",secret).update(ip+"\n"+userAgent).digest("hex");
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",[requestHash]);
    const rate=await client.query<{total:number}>(
      "SELECT COUNT(*)::int AS total FROM orders WHERE request_hash=$1 AND created_at>now()-interval '15 minutes'",
      [requestHash]
    );
    if(rate.rows[0]?.total>=5) {
      await client.query("ROLLBACK");
      return Response.json({error:"Batas pembuatan order sementara tercapai. Coba lagi beberapa menit."},{status:429});
    }

    const found=await client.query<{
      product_id:string;category_id:string;name:string;game:string;tier_id:string;
      label:string;amount_idr:number;season_phase:string|null
    }>(`
      SELECT p.id::text AS product_id,c.id::text AS category_id,p.name,c.game,
        t.id::text AS tier_id,t.label,t.amount_idr,t.season_phase
      FROM products p JOIN categories c ON c.id=p.category_id
      JOIN price_tiers t ON t.product_id=p.id
      WHERE p.id=$1 AND t.id=$2 AND p.is_active=true AND c.is_active=true AND t.is_active=true
      LIMIT 1
    `,[parsed.data.productId,parsed.data.tierId]);
    const item=found.rows[0];
    if(!item) {
      await client.query("ROLLBACK");
      return Response.json({error:"Paket sudah tidak tersedia."},{status:404});
    }

    const discounts=await client.query<Discount>(`
      SELECT id::text,name,discount_type,value,badge
      FROM discounts
      WHERE is_active=true AND starts_at<=now() AND ends_at>now()
        AND ((cardinality(product_ids)=0 AND cardinality(category_ids)=0)
          OR $1::uuid=ANY(product_ids) OR $2::uuid=ANY(category_ids))
    `,[item.product_id,item.category_id]);
    const base=Number(item.amount_idr);
    const best=discounts.rows.map(discount=>({
      discount,
      amount:discount.discount_type==="percent"?Math.floor(base*discount.value/100):Math.min(base,discount.value)
    })).filter(x=>x.amount>0).sort((a,b)=>b.amount-a.amount)[0];
    const discountAmount=best?.amount??0;
    const finalAmount=Math.max(0,base-discountAmount);
    const orderCode="TS-"+randomUUID().replaceAll("-","").slice(0,10).toUpperCase();

    await client.query(`
      INSERT INTO orders(order_code,product_id,price_tier_id,base_amount_idr,discount_amount_idr,final_amount_idr,discount_id,status,source,request_hash)
      VALUES($1,$2,$3,$4,$5,$6,$7,'pending','whatsapp',$8)
    `,[orderCode,item.product_id,item.tier_id,base,discountAmount,finalAmount,best?.discount.id??null,requestHash]);
    await client.query("COMMIT");

    return Response.json({
      orderCode,game:item.game==="blood-strike"?"Blood Strike":"Echocalypse",
      service:item.name,tier:[item.label,item.season_phase].filter(Boolean).join(" / "),
      baseAmount:base,discountAmount,finalAmount,
      discountLabel:best?.discount.badge??best?.discount.name??null
    },{status:201});
  } catch(error) {
    await client.query("ROLLBACK");
    console.error("Order creation failed",error);
    return Response.json({error:"Order belum dapat dibuat. Coba lagi."},{status:500});
  } finally {
    client.release();
  }
}
