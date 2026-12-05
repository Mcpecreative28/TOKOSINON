import {auth} from "@/auth";
import {getDbPool} from "@/lib/db";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod";
async function sendBroadcast(formData:FormData){
 "use server";
 const session=await auth();
 if(!session?.user||session.user.role!=="admin")redirect("/admin/login");
 const title=String(formData.get("title")??"").trim(),content=String(formData.get("content")??"").trim();
 const parsed=z.object({title:z.string().min(2).max(100),content:z.string().min(2).max(2000)}).safeParse({title,content});
 if(!parsed.success)redirect("/admin/pengumuman?error=invalid");
 const pool=getDbPool();if(!pool)throw new Error("Database connection is not configured.");
 const client=await pool.connect();
 try{
  await client.query("BEGIN");
  await client.query("DELETE FROM mailbox_messages WHERE created_at<now()-interval '30 days'");
  await client.query("DELETE FROM broadcast_messages WHERE created_at<now()-interval '30 days'");
  await client.query("INSERT INTO broadcast_messages(admin_user_id,title,content) VALUES($1,$2,$3)",[session.user.id,title,content]);
  const result=await client.query("INSERT INTO mailbox_messages(visitor_hash,title,content) SELECT visitor_hash,$1,$2 FROM notification_preferences WHERE enabled=true",[title,content]);
  await client.query("INSERT INTO audit_logs(actor_id,action,entity_type,changes) VALUES($1,'mailbox.broadcast','mailbox',$2::jsonb)",[session.user.id,JSON.stringify({title,recipients:result.rowCount??0})]);
  await client.query("COMMIT");
  revalidatePath("/admin/pengumuman");
  redirect("/admin/pengumuman?sent="+(result.rowCount??0));
 }catch(error){await client.query("ROLLBACK").catch(()=>undefined);throw error;}finally{client.release();}
}
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function BroadcastPage({searchParams}:{searchParams:Promise<{sent?:string;error?:string}>}){
 const session=await auth();if(session?.user?.role!=="admin")redirect("/admin");
 const params=await searchParams,pool=getDbPool();if(!pool)throw new Error("Database connection is not configured.");
 const [history,subscribers]=await Promise.all([
  pool.query<{title:string;content:string;created_at:Date}>(`SELECT title,content,created_at FROM broadcast_messages WHERE created_at>=now()-interval '30 days' ORDER BY created_at DESC LIMIT 30`),
  pool.query<{total:number}>(`SELECT COUNT(*)::int AS total FROM notification_preferences WHERE enabled=true`)
 ]);
 return <main className="subpage admin-dashboard"><div className="subpage-head"><p className="eyebrow">PANEL ADMIN / PENGUMUMAN</p><h1>KABAR<br/><em>TOKOSINON.</em></h1><p>Kirim pengumuman ke kotak pesan pengunjung yang mengaktifkan notifikasi.</p></div>
  {params.sent!==undefined?<p className="admin-form-success" role="status">Pengumuman terkirim ke {params.sent} kotak pesan.</p>:null}
  {params.error?<p className="admin-form-error" role="alert">Judul atau isi pengumuman belum sesuai.</p>:null}
  <section className="broadcast-compose"><div><b>Pengiriman aktif</b><strong>{subscribers.rows[0]?.total??0}</strong><small>pengunjung mengaktifkan notifikasi</small></div><form action={sendBroadcast}><label>JUDUL PENGUMUMAN<input name="title" required minLength={2} maxLength={100} placeholder="Contoh: Jadwal layanan akhir pekan"/></label><label>ISI PESAN<textarea name="content" required minLength={2} maxLength={2000} rows={5} placeholder="Tulis informasi yang perlu diketahui pelanggan..."/></label><button type="submit" className="primary-button">KIRIM PENGUMUMAN ↗</button></form></section>
  <section className="broadcast-history"><h2>Riwayat pengumuman</h2>{history.rows.length?history.rows.map((item,i)=><article key={i}><time>{new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Jakarta"}).format(item.created_at)} WIB</time><b>{item.title}</b><p>{item.content}</p></article>):<p>Belum ada pengumuman.</p>}</section>
 </main>;
}
