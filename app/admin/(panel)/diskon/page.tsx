import {auth} from "@/auth";
import {getDbPool} from "@/lib/db";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod";
import {CustomSelect} from "@/components/custom-select";

const discountSchema=z.object({
  name:z.string().trim().min(2).max(120),
  type:z.enum(["percent","fixed"]),
  value:z.coerce.number().int().positive().max(100000000),
  startsAt:z.string().min(16),
  endsAt:z.string().min(16),
  badge:z.string().trim().max(40),
  productIds:z.array(z.string().uuid()),
  categoryIds:z.array(z.string().uuid())
});

async function createDiscount(formData:FormData) {
  "use server";
  const session=await auth();
  if(!session?.user||session.user.role!=="admin") redirect("/admin/login");
  const parsed=discountSchema.safeParse({
    name:String(formData.get("name")??""),type:String(formData.get("type")??""),
    value:formData.get("value"),startsAt:String(formData.get("startsAt")??""),
    endsAt:String(formData.get("endsAt")??""),badge:String(formData.get("badge")??""),
    productIds:formData.getAll("productIds").map(String),
    categoryIds:formData.getAll("categoryIds").map(String)
  });
  if(!parsed.success) redirect("/admin/diskon?error=invalid");
  if(parsed.data.type==="percent"&&parsed.data.value>100) redirect("/admin/diskon?error=percent");
  const startsAt=new Date(parsed.data.startsAt+":00+07:00");
  const endsAt=new Date(parsed.data.endsAt+":00+07:00");
  if(!Number.isFinite(startsAt.getTime())||!Number.isFinite(endsAt.getTime())||endsAt<=startsAt) redirect("/admin/diskon?error=date");
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  const [existing,products]=await Promise.all([
    pool.query<{product_ids:string[];category_ids:string[]}>(`
      SELECT product_ids::text[],category_ids::text[] FROM discounts
      WHERE is_active=true AND starts_at<$2 AND ends_at>$1
    `,[startsAt,endsAt]),
    pool.query<{id:string;category_id:string}>("SELECT id::text,category_id::text FROM products")
  ]);
  const productCategories=new Map(products.rows.map(p=>[p.id,p.category_id]));
  const newProducts=parsed.data.productIds,newCategories=parsed.data.categoryIds;
  const newGlobal=!newProducts.length&&!newCategories.length;
  const collision=existing.rows.some(old=>{
    const oldGlobal=!old.product_ids.length&&!old.category_ids.length;
    return oldGlobal||newGlobal||
      old.product_ids.some(id=>newProducts.includes(id))||
      old.category_ids.some(id=>newCategories.includes(id))||
      old.product_ids.some(id=>newCategories.includes(productCategories.get(id)??""))||
      newProducts.some(id=>old.category_ids.includes(productCategories.get(id)??""));
  });
  if(collision) redirect("/admin/diskon?error=collision");
  const inserted=await pool.query<{id:string}>(`
    INSERT INTO discounts(name,discount_type,value,starts_at,ends_at,product_ids,category_ids,badge,is_active,created_by)
    VALUES($1,$2,$3,$4,$5,$6::uuid[],$7::uuid[],$8,true,$9) RETURNING id::text
  `,[parsed.data.name,parsed.data.type,parsed.data.value,startsAt,endsAt,newProducts,newCategories,parsed.data.badge||null,session.user.id]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'discount.create','discount',$2,$3::jsonb)",[session.user.id,inserted.rows[0].id,JSON.stringify({name:parsed.data.name,type:parsed.data.type,value:parsed.data.value,startsAt,endsAt})]);
  revalidatePath("/");
  revalidatePath("/blood-strike");
  revalidatePath("/echocalypse");
  revalidatePath("/admin/diskon");
  redirect("/admin/diskon?created=1");
}

async function toggleDiscount(formData:FormData) {
  "use server";
  const session=await auth();
  if(!session?.user||session.user.role!=="admin") redirect("/admin/login");
  const id=String(formData.get("id")??"");
  const active=String(formData.get("active")??"") === "true";
  if(!z.string().uuid().safeParse(id).success) return;
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  await pool.query("UPDATE discounts SET is_active=$1,updated_at=now() WHERE id=$2",[active,id]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'discount.toggle','discount',$2,$3::jsonb)",[session.user.id,id,JSON.stringify({is_active:active})]);
  revalidatePath("/");
  revalidatePath("/blood-strike");
  revalidatePath("/echocalypse");
  revalidatePath("/admin/diskon");
}

export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function AdminDiscounts({searchParams}:{searchParams:Promise<{error?:string;created?:string}>}) {
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  const [products,categories,discounts,params]=await Promise.all([
    pool.query<{id:string;name:string}>("SELECT id::text,name FROM products WHERE is_active=true ORDER BY sort_order,name"),
    pool.query<{id:string;name:string}>("SELECT id::text,name FROM categories WHERE is_active=true ORDER BY sort_order,name"),
    pool.query<{id:string;name:string;discount_type:string;value:number;starts_at:Date;ends_at:Date;is_active:boolean;badge:string|null}>("SELECT id::text,name,discount_type,value,starts_at,ends_at,is_active,badge FROM discounts ORDER BY created_at DESC LIMIT 50"),
    searchParams
  ]);
  const errors:Record<string,string>={invalid:"Periksa kembali seluruh isian.",percent:"Diskon persentase maksimal 100%.",date:"Tanggal akhir harus setelah tanggal mulai.",collision:"Jadwal diskon bertabrakan dengan diskon aktif lain pada target yang sama."};
  return <main className="subpage admin-dashboard"><div className="subpage-head"><p className="eyebrow">PANEL ADMIN / DISKON</p><h1>DAFTAR<br/><em>DISKON.</em></h1><p>Diskon aktif akan otomatis mengurangi harga paket. Semua waktu menggunakan WIB.</p></div>
    {params.error?<p className="admin-form-error" role="alert">{errors[params.error]??"Permintaan tidak valid."}</p>:null}
    {params.created?<p className="admin-form-success">DISKON BERHASIL DIBUAT.</p>:null}
    <form action={createDiscount} className="admin-discount-form">
      <label>NAMA DISKON<input name="name" required minLength={2} maxLength={120}/></label>
      <div className="admin-form-grid"><label>JENIS<CustomSelect name="type" defaultValue="percent" ariaLabel="Jenis diskon" options={[{value:"percent",label:"Persentase (%)"},{value:"fixed",label:"Potongan tetap (Rp)"}]}/></label><label>NILAI<input name="value" type="number" min="1" max="100000000" required/></label><label>MULAI / WIB<input name="startsAt" type="datetime-local" required/></label><label>BERAKHIR / WIB<input name="endsAt" type="datetime-local" required/></label></div>
      <label>LABEL / BADGE<input name="badge" maxLength={40} placeholder="Contoh: SEASON SALE"/></label>
      <div className="admin-target-grid"><fieldset><legend>PRODUK TARGET</legend>{products.rows.map(p=><label key={p.id}><input type="checkbox" name="productIds" value={p.id}/>{p.name}</label>)}</fieldset><fieldset><legend>KATEGORI TARGET</legend>{categories.rows.map(c=><label key={c.id}><input type="checkbox" name="categoryIds" value={c.id}/>{c.name}</label>)}</fieldset></div>
      <p className="admin-form-hint">Tanpa target produk atau kategori berarti berlaku untuk seluruh katalog.</p>
      <button className="primary-button" type="submit">BUAT DISKON ↗</button>
    </form>
    <section className="admin-discount-list"><h2>DAFTAR DISKON</h2>{discounts.rows.map(d=><article className="admin-discount-row" key={d.id}><div><b>{d.name}</b><small>{d.discount_type==="percent"?d.value+"%":"Rp "+d.value.toLocaleString("id-ID")} · {new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(d.starts_at)} — {new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(d.ends_at)}</small></div><span className={d.is_active?"active":"inactive"}>{d.is_active?"AKTIF":"NONAKTIF"}</span><form action={toggleDiscount}><input type="hidden" name="id" value={d.id}/><input type="hidden" name="active" value={String(!d.is_active)}/><button type="submit">{d.is_active?"NONAKTIFKAN":"AKTIFKAN"}</button></form></article>)}</section>
  </main>;
}
