import Link from "next/link";
import {getDbPool} from "@/lib/db";

export const dynamic="force-dynamic";
export const runtime="nodejs";

export default async function AdminAnalytics() {
  const pool=getDbPool();
  if(!pool) throw new Error("Database connection is not configured.");
  const [summary,daily,pages,referrers]=await Promise.all([
    pool.query(`
      SELECT
        COUNT(DISTINCT visitor_hash) FILTER (WHERE visitor_day=(now() AT TIME ZONE 'Asia/Jakarta')::date)::int AS today,
        COUNT(DISTINCT visitor_hash) FILTER (WHERE visitor_day>=date_trunc('month',now() AT TIME ZONE 'Asia/Jakarta')::date)::int AS month,
        COUNT(DISTINCT visitor_hash) FILTER (WHERE visitor_day>=date_trunc('year',now() AT TIME ZONE 'Asia/Jakarta')::date)::int AS year,
        COUNT(DISTINCT visitor_hash)::int AS all_time
      FROM visitor_events
    `),
    pool.query<{day:string;visitors:number}>(`
      SELECT visitor_day::text AS day,COUNT(DISTINCT visitor_hash)::int AS visitors
      FROM visitor_events
      WHERE visitor_day >= ((now() AT TIME ZONE 'Asia/Jakarta')::date-29)
      GROUP BY visitor_day ORDER BY visitor_day
    `),
    pool.query<{path:string;views:number}>(`
      SELECT path,COUNT(*)::int AS views FROM visitor_events
      WHERE occurred_at>now()-interval '30 days'
      GROUP BY path ORDER BY views DESC LIMIT 8
    `),
    pool.query<{host:string;visits:number}>(`
      SELECT COALESCE(referrer_host,'Direct / Unknown') AS host,COUNT(*)::int AS visits
      FROM visitor_events WHERE occurred_at>now()-interval '30 days'
      GROUP BY referrer_host ORDER BY visits DESC LIMIT 8
    `)
  ]);
  const stats=summary.rows[0];
  const max=Math.max(1,...daily.rows.map(row=>row.visitors));
  return <main className="subpage admin-dashboard">
    <div className="subpage-head"><p className="eyebrow">CONTROL ROOM / TRAFFIC INTELLIGENCE</p><h1>VISITOR<br/><em>RECORD.</em></h1><p>Pengunjung unik dihitung per hari berdasarkan identitas pseudonim. Alamat IP mentah tidak disimpan.</p></div>
    <div className="admin-stat-grid"><div><small>UNIQUE / TODAY</small><strong>{stats.today}</strong></div><div><small>UNIQUE / MONTH</small><strong>{stats.month}</strong></div><div><small>UNIQUE / YEAR</small><strong>{stats.year}</strong></div><div><small>UNIQUE / ALL TIME</small><strong>{stats.all_time}</strong></div></div>
    <section className="admin-analytics-section"><div className="admin-section-head"><h2>30-DAY ACTIVITY</h2><Link href="/admin">← OVERVIEW</Link></div><div className="analytics-bars">{daily.rows.map(row=><div className="analytics-bar" key={row.day} title={row.day+": "+row.visitors}><span style={{height:(row.visitors/max*100)+"%"}}/><small>{row.day.slice(8)}</small></div>)}</div></section>
    <div className="admin-data-columns"><section><h2>TOP PAGES / 30 DAYS</h2>{pages.rows.length?pages.rows.map(row=><div className="admin-data-row" key={row.path}><span>{row.path}</span><b>{row.views}</b></div>):<p className="admin-empty">Belum ada data.</p>}</section><section><h2>REFERRERS / 30 DAYS</h2>{referrers.rows.length?referrers.rows.map(row=><div className="admin-data-row" key={row.host}><span>{row.host}</span><b>{row.visits}</b></div>):<p className="admin-empty">Belum ada data.</p>}</section></div>
  </main>;
}
