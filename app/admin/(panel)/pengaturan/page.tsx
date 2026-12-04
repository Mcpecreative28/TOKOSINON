import {auth} from "@/auth";
import {getDbPool} from "@/lib/db";
import {getSiteSettings} from "@/lib/settings-data";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod";

const schema=z.object({
  whatsapp:z.string().trim().regex(/^\+?[0-9\s-]{10,20}$/),
  email:z.string().trim().email().max(254),
  instagram:z.string().url().max(500),
  tiktok:z.string().url().max(500),
  youtube:z.string().url().max(500)
});
async function saveSettings(formData:FormData) {
  "use server";
  const session=await auth();
  if(!session?.user||session.user.role!=="admin") redirect("/admin/login");
  const parsed=schema.safeParse({
    whatsapp:String(formData.get("whatsapp")??""),
    email:String(formData.get("email")??""),
    instagram:String(formData.get("instagram")??""),
    tiktok:String(formData.get("tiktok")??""),
    youtube:String(formData.get("youtube")??"")
  });
  if(!parsed.success) redirect("/admin/pengaturan?error=invalid");
  const values=[
    ["whatsapp_number",parsed.data.whatsapp.replace(/\D/g,"")],
    ["contact_email",parsed.data.email],
    ["instagram_url",parsed.data.instagram],
    ["tiktok_url",parsed.data.tiktok],
    ["youtube_url",parsed.data.youtube]
  ];
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    for(const [key,value] of values) {
      await client.query(`
        INSERT INTO site_settings(key,value,updated_by)
        VALUES($1,to_jsonb($2::text),$3)
        ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_by=EXCLUDED.updated_by,updated_at=now()
      `,[key,value,session.user.id]);
    }
    await client.query("INSERT INTO audit_logs(actor_id,action,entity_type,changes) VALUES($1,'settings.update','site_settings',$2::jsonb)",[session.user.id,JSON.stringify({keys:values.map(([key])=>key)})]);
    await client.query("COMMIT");
  } catch(error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  revalidatePath("/");
  revalidatePath("/kontak");
  revalidatePath("/admin/pengaturan");
  redirect("/admin/pengaturan?saved=1");
}

export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function AdminSettings({searchParams}:{searchParams:Promise<{error?:string;saved?:string}>}) {
  const [settings,params]=await Promise.all([getSiteSettings(),searchParams]);
  return <main className="subpage admin-dashboard"><div className="subpage-head"><p className="eyebrow">CONTROL ROOM / PUBLIC CONFIGURATION</p><h1>SITE<br/><em>SETTINGS.</em></h1><p>Perubahan kontak langsung diterapkan pada header, formulir order, dan halaman kontak.</p></div>
    {params.error?<p className="admin-form-error">Format pengaturan tidak valid.</p>:null}
    {params.saved?<p className="admin-form-success">PENGATURAN TERSIMPAN.</p>:null}
    <form action={saveSettings} className="admin-settings-form">
      <label>WHATSAPP NUMBER<input name="whatsapp" defaultValue={settings.whatsappNumber} required/></label>
      <label>SUPPORT EMAIL<input name="email" type="email" defaultValue={settings.contactEmail} required/></label>
      <label>INSTAGRAM URL<input name="instagram" type="url" defaultValue={settings.instagramUrl} required/></label>
      <label>TIKTOK URL<input name="tiktok" type="url" defaultValue={settings.tiktokUrl} required/></label>
      <label>YOUTUBE URL<input name="youtube" type="url" defaultValue={settings.youtubeUrl} required/></label>
      <button className="primary-button" type="submit">SIMPAN PENGATURAN ↗</button>
    </form>
  </main>;
}
