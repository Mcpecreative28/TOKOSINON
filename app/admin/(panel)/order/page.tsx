import Link from "next/link";
import {auth} from "@/auth";
import {getDbPool} from "@/lib/db";
import {rupiah} from "@/lib/catalog";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod";
import {CustomSelect} from "@/components/custom-select";

const statusSchema=z.enum(["pending","confirmed","in_progress","completed","cancelled"]);
async function updateOrderStatus(formData:FormData) {
  "use server";
  const session=await auth();
  if(!session?.user||!["admin","editor"].includes(session.user.role)) redirect("/admin/login");
  const id=String(formData.get("id")??"");
  const status=statusSchema.safeParse(formData.get("status"));
  if(!z.string().uuid().safeParse(id).success||!status.success) return;
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  const before=await pool.query<{status:string;order_code:string}>("SELECT status,order_code FROM orders WHERE id=$1",[id]);
  if(!before.rowCount) return;
  await pool.query("UPDATE orders SET status=$1,updated_at=now() WHERE id=$2",[status.data,id]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'order.status','order',$2,$3::jsonb)",[session.user.id,id,JSON.stringify({orderCode:before.rows[0].order_code,from:before.rows[0].status,to:status.data})]);
  revalidatePath("/admin/order");
  revalidatePath("/admin");
}
const labels:Record<string,string>={pending:"MENUNGGU",confirmed:"DIKONFIRMASI",in_progress:"SEDANG DIPROSES",completed:"SELESAI",cancelled:"DIBATALKAN"};
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function AdminOrders() {
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  const result=await pool.query<{
    id:string;order_code:string;product_name:string|null;tier_label:string|null;game:string|null;
    base_amount_idr:number;discount_amount_idr:number;final_amount_idr:number;status:string;
    source:string;created_at:Date;customer_name:string|null;customer_contact:string|null
  }>(`
    SELECT o.id::text,o.order_code,p.name AS product_name,t.label AS tier_label,
      c.game,o.base_amount_idr,o.discount_amount_idr,o.final_amount_idr,o.status,
      o.source,o.created_at,o.customer_name,o.customer_contact
    FROM orders o LEFT JOIN products p ON p.id=o.product_id
    LEFT JOIN categories c ON c.id=p.category_id
    LEFT JOIN price_tiers t ON t.id=o.price_tier_id
    ORDER BY o.created_at DESC LIMIT 100
  `);
  const counts=await pool.query<{status:string;total:number}>("SELECT status,COUNT(*)::int AS total FROM orders GROUP BY status");
  const countMap=new Map(counts.rows.map(row=>[row.status,row.total]));
  return <main className="subpage admin-dashboard"><div className="subpage-head"><p className="eyebrow">PANEL ADMIN / PESANAN</p><h1>DAFTAR<br/><em>PESANAN.</em></h1><p>Pesanan yang masuk dari website. Perbarui status setelah admin mengonfirmasi melalui WhatsApp.</p></div>
    <div className="admin-order-summary">{["pending","confirmed","in_progress","completed","cancelled"].map(status=><div key={status}><small>{labels[status]}</small><b>{countMap.get(status)??0}</b></div>)}</div>
    <div className="admin-order-list">{result.rows.length?result.rows.map(order=><article className="admin-order-card" key={order.id}>
      <div className="admin-order-head"><b>{order.order_code}</b><span className={"review-status "+(order.status==="completed"?"approved":order.status==="cancelled"?"rejected":"pending")}>{labels[order.status]??order.status}</span></div>
      <div className="admin-order-details"><span>{order.game==="blood-strike"?"BLOOD STRIKE":order.game==="echocalypse"?"ECHOCALYPSE":"LAYANAN"}</span><strong>{order.product_name??"Produk tidak tersedia"}</strong><small>{order.tier_label??"Paket tidak tersedia"} · {new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Jakarta"}).format(order.created_at)} WIB</small></div>
      <div className="admin-order-price"><span>Harga awal <b>{rupiah(order.base_amount_idr)}</b></span>{order.discount_amount_idr>0?<span>Diskon <b>−{rupiah(order.discount_amount_idr)}</b></span>:null}<strong>{rupiah(order.final_amount_idr)}</strong></div>
      {order.customer_name||order.customer_contact?<p className="admin-order-customer">{order.customer_name??"Pelanggan"} · {order.customer_contact??"Kontak belum tersedia"}</p>:<p className="admin-order-customer">Detail pelanggan dikonfirmasi melalui WhatsApp.</p>}
      <form action={updateOrderStatus} className="admin-order-update"><input type="hidden" name="id" value={order.id}/><label htmlFor={"status-"+order.id}>STATUS PESANAN</label><CustomSelect id={"status-"+order.id} name="status" defaultValue={order.status} ariaLabel="Status pesanan" options={Object.entries(labels).map(([value,label])=>({value,label}))}/><button type="submit">SIMPAN STATUS PESANAN</button></form>
    </article>):<div className="empty-record">BELUM ADA PESANAN.<br/><small>Pesanan akan muncul setelah pelanggan mengirim formulir pemesanan.</small></div>}</div>
  </main>;
}
