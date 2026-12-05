import {auth} from "@/auth";
import {getDbPool} from "@/lib/db";
import {rupiah} from "@/lib/catalog";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod";

const productSchema=z.object({
  categoryId:z.string().uuid(),slug:z.string().trim().min(2).max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name:z.string().trim().min(2).max(100),description:z.string().trim().max(500),
  gameVariant:z.string().trim().max(40)
});
const tierSchema=z.object({productId:z.string().uuid(),label:z.string().trim().min(1).max(80),amount:z.coerce.number().int().min(0).max(100000000),phase:z.enum(["","early","mid","late"])});
const updateTierSchema=z.object({tierId:z.string().uuid(),amount:z.coerce.number().int().min(0).max(100000000)});
async function requireEditor(){
  const session=await auth();
  if(!session?.user||!["admin","editor"].includes(session.user.role)) redirect("/admin/login");
  return session.user;
}
async function uploadThumbnail(file:FormDataEntryValue|null){
  if(!(file instanceof File)||file.size===0)return null;
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>4*1024*1024)throw new Error("Thumbnail harus JPG, PNG, atau WEBP maksimal 4 MB.");
  const key=process.env.IMGBB_API_KEY;
  if(!key)throw new Error("Unggah gambar belum tersedia. Periksa konfigurasi ImgBB.");
  const body=new FormData();body.set("image",file,file.name.slice(0,120)||"game-thumbnail");
  const response=await fetch("https://api.imgbb.com/1/upload?key="+encodeURIComponent(key),{method:"POST",body,signal:AbortSignal.timeout(20000),cache:"no-store"});
  const result=await response.json().catch(()=>null);
  if(!response.ok||!result?.success||typeof result?.data?.url!=="string")throw new Error("Thumbnail gagal diunggah. Coba lagi.");
  return result.data.url as string;
}
function refreshCatalog(){
  for(const path of ["/","/blood-strike","/echocalypse","/admin/produk"])revalidatePath(path);
}
async function createCategory(formData:FormData){
  "use server";
  const user=await requireEditor();
  const parsed=z.object({slug:z.string().trim().min(2).max(70).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),name:z.string().trim().min(2).max(90),game:z.enum(["blood-strike","echocalypse"])}).safeParse({slug:formData.get("slug"),name:formData.get("name"),game:formData.get("game")});
  if(!parsed.success)throw new Error("Data kelompok layanan belum valid.");
  const pool=getDbPool();if(!pool)throw new Error("Database belum terhubung.");
  await pool.query("INSERT INTO categories(slug,name,game,sort_order) VALUES($1,$2,$3,(SELECT COALESCE(MAX(sort_order),0)+1 FROM categories WHERE game=$3))",[parsed.data.slug,parsed.data.name,parsed.data.game]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,changes) VALUES($1,'category.create','category',$2::jsonb)",[user.id,JSON.stringify(parsed.data)]);
  refreshCatalog();
}
async function createProduct(formData:FormData){
  "use server";
  const user=await requireEditor();
  const parsed=productSchema.safeParse({categoryId:formData.get("categoryId"),slug:formData.get("slug"),name:formData.get("name"),description:formData.get("description")??"",gameVariant:formData.get("gameVariant")??""});
  if(!parsed.success)throw new Error("Periksa kembali nama, slug, dan kelompok layanan.");
  const imageUrl=await uploadThumbnail(formData.get("image"));
  const pool=getDbPool();if(!pool)throw new Error("Database belum terhubung.");
  const result=await pool.query<{id:string}>(`INSERT INTO products(category_id,slug,name,description,game_variant,image_url,sort_order)
    VALUES($1,$2,$3,$4,$5,$6,(SELECT COALESCE(MAX(sort_order),0)+1 FROM products WHERE category_id=$1)) RETURNING id::text`,
    [parsed.data.categoryId,parsed.data.slug,parsed.data.name,parsed.data.description,parsed.data.gameVariant||null,imageUrl]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'product.create','product',$2,$3::jsonb)",[user.id,result.rows[0].id,JSON.stringify({...parsed.data,imageUrl})]);
  refreshCatalog();
}
async function updateProduct(formData:FormData){
  "use server";
  const user=await requireEditor();
  const id=z.string().uuid().safeParse(formData.get("productId"));
  const parsed=productSchema.omit({categoryId:true}).extend({categoryId:z.string().uuid()}).safeParse({categoryId:formData.get("categoryId"),slug:formData.get("slug"),name:formData.get("name"),description:formData.get("description")??"",gameVariant:formData.get("gameVariant")??""});
  if(!id.success||!parsed.success)throw new Error("Data layanan belum valid.");
  const imageUrl=await uploadThumbnail(formData.get("image"));
  const pool=getDbPool();if(!pool)throw new Error("Database belum terhubung.");
  const result=await pool.query(`UPDATE products SET category_id=$1,slug=$2,name=$3,description=$4,game_variant=$5,image_url=COALESCE($6,image_url),updated_at=now() WHERE id=$7 RETURNING id`,
    [parsed.data.categoryId,parsed.data.slug,parsed.data.name,parsed.data.description,parsed.data.gameVariant||null,imageUrl,id.data]);
  if(!result.rowCount)throw new Error("Layanan tidak ditemukan.");
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'product.update','product',$2,$3::jsonb)",[user.id,id.data,JSON.stringify({...parsed.data,imageChanged:Boolean(imageUrl)})]);
  refreshCatalog();
}
async function setProductActive(formData:FormData){
  "use server";
  const user=await requireEditor();const id=z.string().uuid().safeParse(formData.get("productId"));const active=z.enum(["true","false"]).safeParse(formData.get("active"));
  if(!id.success||!active.success)throw new Error("Permintaan tidak valid.");
  const pool=getDbPool();if(!pool)throw new Error("Database belum terhubung.");
  await pool.query("UPDATE products SET is_active=$1,updated_at=now() WHERE id=$2",[active.data==="true",id.data]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'product.visibility','product',$2,$3::jsonb)",[user.id,id.data,JSON.stringify({active:active.data==="true"})]);
  refreshCatalog();
}
async function createTier(formData:FormData){
  "use server";
  const user=await requireEditor();const parsed=tierSchema.safeParse({productId:formData.get("productId"),label:formData.get("label"),amount:formData.get("amount"),phase:formData.get("phase")??""});
  if(!parsed.success)throw new Error("Nama paket dan harga belum valid.");
  const pool=getDbPool();if(!pool)throw new Error("Database belum terhubung.");
  await pool.query(`INSERT INTO price_tiers(product_id,label,amount_idr,season_phase,sort_order)
    VALUES($1,$2,$3,$4,(SELECT COALESCE(MAX(sort_order),0)+1 FROM price_tiers WHERE product_id=$1))`,
    [parsed.data.productId,parsed.data.label,parsed.data.amount,parsed.data.phase||null]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'price.create','product',$2,$3::jsonb)",[user.id,parsed.data.productId,JSON.stringify(parsed.data)]);
  refreshCatalog();
}
async function updateTier(formData:FormData){
  "use server";
  const user=await requireEditor();const parsed=updateTierSchema.safeParse({tierId:formData.get("tierId"),amount:formData.get("amount")});
  if(!parsed.success)return;
  const pool=getDbPool();if(!pool)throw new Error("Database belum terhubung.");
  const before=await pool.query<{amount_idr:number;label:string;product_id:string}>("SELECT amount_idr,label,product_id::text FROM price_tiers WHERE id=$1 FOR UPDATE",[parsed.data.tierId]);
  if(!before.rowCount)return;
  await pool.query("UPDATE price_tiers SET amount_idr=$1,updated_at=now() WHERE id=$2",[parsed.data.amount,parsed.data.tierId]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'price.update','price_tier',$2,$3::jsonb)",[user.id,parsed.data.tierId,JSON.stringify({label:before.rows[0].label,before:before.rows[0].amount_idr,after:parsed.data.amount})]);
  refreshCatalog();
}
async function setTierActive(formData:FormData){
  "use server";
  const user=await requireEditor();const id=z.string().uuid().safeParse(formData.get("tierId"));const active=z.enum(["true","false"]).safeParse(formData.get("active"));
  if(!id.success||!active.success)throw new Error("Permintaan tidak valid.");
  const pool=getDbPool();if(!pool)throw new Error("Database belum terhubung.");
  await pool.query("UPDATE price_tiers SET is_active=$1,updated_at=now() WHERE id=$2",[active.data==="true",id.data]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'price.visibility','price_tier',$2,$3::jsonb)",[user.id,id.data,JSON.stringify({active:active.data==="true"})]);
  refreshCatalog();
}

export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function AdminProducts(){
  const pool=getDbPool();if(!pool)throw new Error("Database connection is not configured.");
  const [products,categories]=await Promise.all([
    pool.query<{product_id:string;product_name:string;product_slug:string;description:string|null;game_variant:string|null;image_url:string|null;category_id:string;category_name:string;category_game:string;is_active:boolean;tier_id:string;label:string;amount_idr:number;season_phase:string|null;tier_active:boolean}>(`
      SELECT p.id::text product_id,p.name product_name,p.slug product_slug,p.description,p.game_variant,p.image_url,
      c.id::text category_id,c.name category_name,c.game category_game,p.is_active,t.id::text tier_id,t.label,t.amount_idr,t.season_phase,t.is_active tier_active
      FROM products p JOIN categories c ON c.id=p.category_id LEFT JOIN price_tiers t ON t.product_id=p.id
      ORDER BY c.sort_order,p.sort_order,t.sort_order
    `),
    pool.query<{id:string;name:string;game:string;slug:string}>("SELECT id::text,name,game,slug FROM categories WHERE game IN ('blood-strike','echocalypse') ORDER BY sort_order,name")
  ]);
  const groups=new Map<string,{name:string;slug:string;description:string|null;variant:string|null;image:string|null;categoryId:string;category:string;game:string;active:boolean;tiers:typeof products.rows}>();
  for(const row of products.rows){
    const group=groups.get(row.product_id)??{name:row.product_name,slug:row.product_slug,description:row.description,variant:row.game_variant,image:row.image_url,categoryId:row.category_id,category:row.category_name,game:row.category_game,active:row.is_active,tiers:[]};
    if(row.tier_id)group.tiers.push(row);
    groups.set(row.product_id,group);
  }
  return <main className="subpage admin-dashboard admin-products-page">
    <div className="subpage-head"><p className="eyebrow">PANEL ADMIN / KATALOG</p><h1>ATUR<br/><em>LAYANAN.</em></h1><p>Kelola nama game, jasa, thumbnail, paket, dan harga yang tampil di toko.</p></div>
    <section className="admin-catalog-create">
      <div><p className="eyebrow">KELOMPOK GAME</p><h2>Tambah kelompok layanan</h2></div>
      <form action={createCategory}><label>Nama kelompok<input name="name" required maxLength={90} placeholder="Contoh: Blood Strike — Battle Royale"/></label><label>Slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="blood-strike-battle-royale"/></label><label>Game<select name="game" defaultValue="blood-strike"><option value="blood-strike">Blood Strike</option><option value="echocalypse">Echocalypse</option></select></label><button type="submit">Tambah kelompok</button></form>
    </section>
    <section className="admin-catalog-create">
      <div><p className="eyebrow">LAYANAN BARU</p><h2>Tambah jasa atau produk</h2></div>
      <form action={createProduct} encType="multipart/form-data"><label>Nama layanan<input name="name" required maxLength={100} placeholder="Nama jasa atau produk"/></label><label>Slug unik<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="nama-layanan"/></label><label>Kelompok layanan<select name="categoryId" required>{categories.rows.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Server / region<input name="gameVariant" maxLength={40} placeholder="Opsional"/></label><label className="admin-catalog-wide">Deskripsi<textarea name="description" maxLength={500} rows={3} placeholder="Jelaskan layanan secara singkat"/></label><label className="admin-catalog-wide">Thumbnail game / layanan<input name="image" type="file" accept="image/jpeg,image/png,image/webp"/></label><small>JPG, PNG, atau WEBP · maksimal 4 MB</small><button type="submit">Tambah layanan</button></form>
    </section>
    <div className="admin-product-list">{[...groups.entries()].map(([id,g])=><section className="admin-product-card" key={id}>
      <div className="admin-product-heading"><span>{g.category} / {g.slug}</span><h2>{g.name}</h2><small>{g.active?"Aktif":"Disembunyikan"}</small></div>
      <form action={updateProduct} className="admin-product-edit" encType="multipart/form-data"><input type="hidden" name="productId" value={id}/><label>Nama<input name="name" required defaultValue={g.name}/></label><label>Slug<input name="slug" required defaultValue={g.slug}/></label><label>Kelompok<select name="categoryId" defaultValue={g.categoryId}>{categories.rows.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Server / region<input name="gameVariant" defaultValue={g.variant??""}/></label><label className="admin-catalog-wide">Deskripsi<textarea name="description" rows={2} defaultValue={g.description??""}/></label><label className="admin-catalog-wide">Ganti thumbnail<input name="image" type="file" accept="image/jpeg,image/png,image/webp"/></label>{g.image?<a href={g.image} target="_blank" rel="noreferrer">Lihat thumbnail saat ini</a>:<small>Belum ada thumbnail</small>}<button type="submit">Simpan perubahan</button></form>
      <div className="admin-tier-list">{g.tiers.map(t=><div className="admin-tier-row" key={t.tier_id}><form action={updateTier}><input type="hidden" name="tierId" value={t.tier_id}/><span>{t.label}{t.season_phase?" / "+t.season_phase.toUpperCase():""}</span><input name="amount" type="number" min="0" max="100000000" step="500" defaultValue={t.amount_idr} aria-label={"Harga "+t.label}/><small>{rupiah(t.amount_idr)}</small><button type="submit">Simpan harga</button></form><form action={setTierActive}><input type="hidden" name="tierId" value={t.tier_id}/><input type="hidden" name="active" value={String(!t.tier_active)}/><button className="admin-visibility-button" type="submit">{t.tier_active?"Sembunyikan paket":"Aktifkan paket"}</button></form></div>)}</div>
      <form action={createTier} className="admin-add-tier"><input type="hidden" name="productId" value={id}/><label>Nama paket<input name="label" required maxLength={80} placeholder="Contoh: 500 poin"/></label><label>Harga (Rp)<input name="amount" type="number" min="0" max="100000000" step="500" required placeholder="0"/></label><label>Fase<input name="phase" type="hidden" value=""/><select name="phase"><option value="">Tanpa fase</option><option value="early">Early</option><option value="mid">Mid</option><option value="late">Late</option></select></label><button type="submit">Tambah paket</button></form>
      <form action={setProductActive} className="admin-product-visibility"><input type="hidden" name="productId" value={id}/><input type="hidden" name="active" value={String(!g.active)}/><button type="submit">{g.active?"Sembunyikan layanan":"Aktifkan layanan"}</button></form>
    </section>)}</div>
  </main>;
}
