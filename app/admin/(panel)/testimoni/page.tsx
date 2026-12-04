import {auth} from "@/auth";
import {getDbPool} from "@/lib/db";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod";

async function moderateTestimonial(formData:FormData) {
  "use server";
  const session=await auth();
  if(!session?.user||!["admin","editor"].includes(session.user.role)) redirect("/admin/login");
  const id=String(formData.get("id")??"");
  const status=String(formData.get("status")??"");
  if(!z.string().uuid().safeParse(id).success||!["approved","rejected","pending"].includes(status)) return;
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  await pool.query("UPDATE testimonials SET status=$1,moderated_at=now(),moderated_by=$2 WHERE id=$3",[status,session.user.id,id]);
  await pool.query("INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,changes) VALUES($1,'testimonial.moderate','testimonial',$2,$3::jsonb)",[session.user.id,id,JSON.stringify({status})]);
  revalidatePath("/testimoni");
  revalidatePath("/admin/testimoni");
}

export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function AdminTestimonials() {
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  const result=await pool.query<{
    id:string;customer_name:string;game:string;service:string;rating:number;content:string;status:string;verified:boolean;submitted_at:Date
  }>(`
    SELECT id::text,customer_name,game,service,rating,content,status,verified,submitted_at
    FROM testimonials ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END,submitted_at DESC LIMIT 100
  `);
  return <main className="subpage admin-dashboard"><div className="subpage-head"><p className="eyebrow">CONTROL ROOM / CUSTOMER RECORDS</p><h1>REVIEW<br/><em>QUEUE.</em></h1><p>Hanya ulasan yang disetujui tampil di halaman publik.</p></div>
    <div className="admin-review-list">{result.rows.length?result.rows.map(item=><article className="admin-review-card" key={item.id}><div className="admin-review-top"><b>{item.customer_name}</b><span className={"review-status "+item.status}>{item.status.toUpperCase()}</span></div><small>{item.game} / {item.service} · {item.rating}/5 · {new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(item.submitted_at)}{item.verified?" · VERIFIED":""}</small><p>{item.content}</p><div className="admin-review-actions">{item.status!=="approved"?<form action={moderateTestimonial}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="status" value="approved"/><button type="submit">APPROVE</button></form>:null}{item.status!=="rejected"?<form action={moderateTestimonial}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="status" value="rejected"/><button type="submit">REJECT</button></form>:null}{item.status!=="pending"?<form action={moderateTestimonial}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="status" value="pending"/><button type="submit">RETURN TO QUEUE</button></form>:null}</div></article>):<div className="empty-record">BELUM ADA ULASAN MASUK.</div>}</div>
  </main>;
}
