import { getDbPool } from "@/lib/db";

export type PublicTestimonial = {
  id:string;
  customer_name:string;
  game:string;
  service:string;
  rating:number;
  content:string;
  verified:boolean;
  submitted_at:Date;
};

export async function getPublicTestimonials() {
  const pool=getDbPool();
  if (!pool) return {items:[] as PublicTestimonial[],average:0,count:0,ratingCounts:{} as Record<number,number>};
  const [items,summary,ratings]=await Promise.all([
    pool.query<PublicTestimonial>(`
      SELECT id::text,customer_name,game,service,rating,content,verified,submitted_at
      FROM testimonials
      WHERE status='approved'
      ORDER BY is_pinned DESC,submitted_at DESC
      LIMIT 60
    `),
    pool.query<{average:string|null;count:string}>(`
      SELECT ROUND(AVG(rating)::numeric,1)::text AS average,COUNT(*)::text AS count
      FROM testimonials WHERE status='approved'
    `),
    pool.query<{rating:number;total:number}>(`
      SELECT rating,COUNT(*)::int AS total FROM testimonials WHERE status='approved' GROUP BY rating
    `)
  ]);
  return {
    items:items.rows,
    average:Number(summary.rows[0]?.average??0),
    count:Number(summary.rows[0]?.count??0),
    ratingCounts:Object.fromEntries(ratings.rows.map(row=>[row.rating,row.total])) as Record<number,number>
  };
}
