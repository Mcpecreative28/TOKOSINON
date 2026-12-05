import {getDbPool} from "@/lib/db";

export const runtime="nodejs";
export const dynamic="force-dynamic";

const labels:Record<string,string>={pending:"Menunggu konfirmasi",confirmed:"Sudah dikonfirmasi",in_progress:"Sedang dikerjakan",completed:"Selesai",cancelled:"Dibatalkan"};

export async function GET() {
  const pool=getDbPool();
  if(!pool) return Response.json({error:"Data pesanan belum tersedia."},{status:503,headers:{"Cache-Control":"no-store"}});
  try {
    const result=await pool.query<{
      order_code:string;game:string|null;service:string|null;tier:string|null;status:string;created_at:Date;updated_at:Date;
    }>(`
      SELECT o.order_code,c.game,p.name AS service,t.label AS tier,o.status,o.created_at,o.updated_at
      FROM orders o
      LEFT JOIN products p ON p.id=o.product_id
      LEFT JOIN categories c ON c.id=p.category_id
      LEFT JOIN price_tiers t ON t.id=o.price_tier_id
      WHERE o.created_at>now()-interval '30 days'
      ORDER BY o.created_at DESC
      LIMIT 24
    `);
    return Response.json({orders:result.rows.map(row=>({
      code:"TS-••••"+row.order_code.slice(-4),
      game:row.game==="blood-strike"?"Blood Strike":row.game==="echocalypse"?"Echocalypse":"Layanan",
      service:row.service??"Layanan",
      tier:row.tier??"Paket",
      status:row.status,
      statusLabel:labels[row.status]??"Dalam proses",
      createdAt:row.created_at,
      updatedAt:row.updated_at
    })),updatedAt:new Date().toISOString()},{headers:{"Cache-Control":"no-store, max-age=0"}});
  } catch(error) {
    console.error("Public order feed failed",error);
    return Response.json({error:"Data pesanan belum dapat dimuat."},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
