import {auth} from "@/auth";
import {getDbPool} from "@/lib/db";
import {rupiah} from "@/lib/catalog";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod";

const tierSchema=z.object({tierId:z.string().uuid(),amount:z.coerce.number().int().min(0).max(100000000)});
async function updateTier(formData:FormData) {
  "use server";
  const session=await auth();
  if(!session?.user||!["admin","editor"].includes(session.user.role)) redirect("/admin/login");
  const parsed=tierSchema.safeParse({tierId:formData.get("tierId"),amount:formData.get("amount")});
  if(!parsed.success) return;
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    const before=await client.query<{amount_idr:number;label:string}>("SELECT amount_idr,label FROM price_tiers WHERE id=$1 FOR UPDATE",[parsed.data.tierId]);
    if(!before.rowCount) {
      await client.query("ROLLBACK");
      return;
    }
    await client.query("UPDATE price_tiers SET amount_idr=$1,updated_at=now() WHERE id=$2",[parsed.data.amount,parsed.data.tierId]);
    await client.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'price.update','price_tier',$2,$3::jsonb)",[session.user.id,parsed.data.tierId,JSON.stringify({label:before.rows[0].label,before:before.rows[0].amount_idr,after:parsed.data.amount})]);
    await client.query("COMMIT");
  } catch(error) {
    await client.query("ROLLBACK").catch(()=>undefined);
    throw error;
  } finally {
    client.release();
  }
  revalidatePath("/");
  revalidatePath("/blood-strike");
  revalidatePath("/echocalypse");
  revalidatePath("/admin/produk");
}

export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function AdminProducts() {
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  const result=await pool.query<{
    product_id:string;product_name:string;product_slug:string;category_name:string;
    tier_id:string;label:string;amount_idr:number;season_phase:string|null;is_active:boolean
  }>(`
    SELECT p.id::text AS product_id,p.name AS product_name,p.slug AS product_slug,
      c.name AS category_name,t.id::text AS tier_id,t.label,t.amount_idr,t.season_phase,t.is_active
    FROM products p JOIN categories c ON c.id=p.category_id
    JOIN price_tiers t ON t.product_id=p.id
    ORDER BY c.sort_order,p.sort_order,t.sort_order
  `);
  const groups=new Map<string,{name:string;category:string;slug:string;tiers:typeof result.rows}>();
  for(const row of result.rows){
    const group=groups.get(row.product_id)??{name:row.product_name,category:row.category_name,slug:row.product_slug,tiers:[]};
    group.tiers.push(row);
    groups.set(row.product_id,group);
  }
  return <main className="subpage admin-dashboard"><div className="subpage-head"><p className="eyebrow">PANEL ADMIN / LAYANAN</p><h1>DAFTAR<br/><em>HARGA.</em></h1><p>Perubahan harga akan tampil di halaman layanan dan berlaku untuk pesanan baru.</p></div>
    <div className="admin-product-list">{[...groups.entries()].map(([id,group])=><section className="admin-product-card" key={id}><div className="admin-product-heading"><span>{group.category} / {group.slug}</span><h2>{group.name}</h2></div>{group.tiers.map(tier=><form action={updateTier} className="admin-tier-form" key={tier.tier_id}><input type="hidden" name="tierId" value={tier.tier_id}/><span>{tier.label}{tier.season_phase?" / "+tier.season_phase.toUpperCase():""}</span><input name="amount" type="number" min="0" max="100000000" step="500" defaultValue={tier.amount_idr} aria-label={"Harga "+tier.label}/><small>{rupiah(tier.amount_idr)}</small><button type="submit">SIMPAN HARGA</button></form>)}</section>)}</div>
  </main>;
}
