import {auth,signOut} from "@/auth";
import {getDbPool} from "@/lib/db";
import {redirect} from "next/navigation";

export const dynamic="force-dynamic";
export const runtime="nodejs";

export default async function AdminDashboard() {
  const session=await auth();
  if (!session?.user) redirect("/admin/login");
  const pool=getDbPool();
  if (!pool) throw new Error("Database connection is not configured.");
  const result=await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM orders)::int AS orders_total,
      (SELECT COUNT(*) FROM orders WHERE status='pending')::int AS orders_pending,
      (SELECT COUNT(*) FROM testimonials WHERE status='pending')::int AS testimonials_pending,
      (SELECT COUNT(*) FROM discounts WHERE is_active=true AND starts_at<=now() AND ends_at>now())::int AS discounts_active,
      (SELECT COUNT(*) FROM visitor_events WHERE visitor_day=(now() AT TIME ZONE 'Asia/Jakarta')::date)::int AS visits_today
  `);
  const stats=result.rows[0];
  return <main className="subpage admin-dashboard">
    <div className="subpage-head"><p className="eyebrow">PANEL ADMIN / TOKOSINON</p><h1>DASHBOARD<br/><em>ADMIN.</em></h1><p>Masuk sebagai {session.user.name??session.user.email} · {session.user.role.toUpperCase()}</p></div>
    <div className="admin-stat-grid">
      <div><small>PENGUNJUNG HARI INI</small><strong>{stats.visits_today}</strong></div>
      <div><small>TOTAL PESANAN</small><strong>{stats.orders_total}</strong></div>
      <div><small>MENUNGGU KONFIRMASI</small><strong>{stats.orders_pending}</strong></div>
      <div><small>ULASAN MENUNGGU</small><strong>{stats.testimonials_pending}</strong></div>
      <div><small>DISKON AKTIF</small><strong>{stats.discounts_active}</strong></div>
    </div>
    <form action={async()=>{"use server";await signOut({redirectTo:"/admin/login"});}}><button className="admin-signout" type="submit">KELUAR DARI ADMIN ↗</button></form>
  </main>;
}
