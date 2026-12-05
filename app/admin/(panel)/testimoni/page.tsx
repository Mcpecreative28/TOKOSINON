import {auth} from "@/auth";
import {getDbPool} from "@/lib/db";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod";
import {RichText} from "@/lib/rich-text";

async function moderateTestimonial(formData:FormData){
 "use server";
 const session=await auth();
 if(!session?.user||!["admin","editor"].includes(session.user.role))redirect("/admin/login");
 const id=String(formData.get("id")??""),status=String(formData.get("status")??"");
 if(!z.string().uuid().safeParse(id).success||!["approved","rejected","pending"].includes(status))return;
 const pool=getDbPool();if(!pool)throw new Error("Database connection is not configured.");
 const client=await pool.connect();
 try{await client.query("BEGIN");await client.query("UPDATE testimonials SET status=$1,moderated_at=now(),moderated_by=$2 WHERE id=$3",[status,session.user.id,id]);await client.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'testimonial.moderate','testimonial',$2,$3::jsonb)",[session.user.id,id,JSON.stringify({status})]);await client.query("COMMIT");}
 catch(error){await client.query("ROLLBACK").catch(()=>undefined);throw error;}finally{client.release();}
 revalidatePath("/testimoni");revalidatePath("/admin/testimoni");
}
async function saveOfficialReply(formData:FormData){
 "use server";
 const session=await auth();
 if(!session?.user||session.user.role!=="admin")redirect("/admin/login");
 const id=String(formData.get("id")??""),content=String(formData.get("content")??"").trim();
 if(!z.string().uuid().safeParse(id).success||!z.string().min(2).max(1200).safeParse(content).success)return;
 const pool=getDbPool();if(!pool)throw new Error("Database connection is not configured.");
 const client=await pool.connect();
 try{
  await client.query("BEGIN");
  const review=await client.query("SELECT id FROM testimonials WHERE id=$1 AND status='approved' FOR UPDATE",[id]);
  if(!review.rowCount){await client.query("ROLLBACK");return;}
  await client.query(`INSERT INTO testimonial_replies(testimonial_id,admin_user_id,admin_name,content) VALUES($1,$2,$3,$4) ON CONFLICT(testimonial_id) DO UPDATE SET admin_user_id=EXCLUDED.admin_user_id,admin_name=EXCLUDED.admin_name,content=EXCLUDED.content,created_at=now()`,[id,session.user.id,session.user.name??"Admin TOKOSINON",content]);
  await client.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'testimonial.reply','testimonial',$2,$3::jsonb)",[session.user.id,id,JSON.stringify({length:content.length})]);
  await client.query("COMMIT");
 }catch(error){await client.query("ROLLBACK").catch(()=>undefined);throw error;}finally{client.release();}
 revalidatePath("/testimoni");revalidatePath("/admin/testimoni");
}
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function AdminTestimonials(){
 const pool=getDbPool();if(!pool)throw new Error("Database connection is not configured.");
 const result=await pool.query<{id:string;customer_name:string;display_name:string|null;avatar_url:string|null;is_anonymous:boolean;game:string;service:string;rating:number;content:string;status:string;verified:boolean;submitted_at:Date;reply_content:string|null}>(`
  SELECT t.id::text,t.customer_name,t.display_name,t.avatar_url,t.is_anonymous,t.game,t.service,t.rating,t.content,t.status,t.verified,t.submitted_at,r.content AS reply_content
  FROM testimonials t LEFT JOIN testimonial_replies r ON r.testimonial_id=t.id
  ORDER BY CASE t.status WHEN 'pending' THEN 0 ELSE 1 END,t.submitted_at DESC LIMIT 100
 `);
 return <main className="subpage admin-dashboard"><div className="subpage-head"><p className="eyebrow">PANEL ADMIN / ULASAN</p><h1>ULASAN<br/><em>PELANGGAN.</em></h1><p>Periksa ulasan sebelum ditampilkan. Admin dapat memberi jawaban resmi pada ulasan yang disetujui.</p></div>
  <div className="admin-review-list">{result.rows.length?result.rows.map(item=><article className="admin-review-card" key={item.id}>
   <div className="admin-review-top"><b>{item.is_anonymous?"Pelanggan anonim":item.display_name??item.customer_name}</b><span className={"review-status "+item.status}>{item.status==="pending"?"MENUNGGU":item.status==="approved"?"DITAYANGKAN":"DITOLAK"}</span></div>
   <small>{item.game} / {item.service} · {item.rating}/5 · {new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(item.submitted_at)}{item.verified?" · PESANAN TERVERIFIKASI":""}</small>
   <div className="admin-review-content"><RichText content={item.content}/></div>
   <div className="admin-review-actions">{item.status!=="approved"?<form action={moderateTestimonial}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="status" value="approved"/><button type="submit">SETUJUI</button></form>:null}{item.status!=="rejected"?<form action={moderateTestimonial}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="status" value="rejected"/><button type="submit">TOLAK</button></form>:null}{item.status!=="pending"?<form action={moderateTestimonial}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="status" value="pending"/><button type="submit">KEMBALIKAN</button></form>:null}</div>
   {item.status==="approved"?<form action={saveOfficialReply} className="admin-review-reply"><input type="hidden" name="id" value={item.id}/><label>JAWABAN RESMI ADMIN<textarea name="content" required minLength={2} maxLength={1200} defaultValue={item.reply_content??""} placeholder="Tulis jawaban yang membantu pelanggan..."/></label><button type="submit">SIMPAN JAWABAN</button></form>:null}
  </article>):<div className="empty-record">Belum ada ulasan masuk.</div>}</div>
 </main>;
}
