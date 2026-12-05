import {getDbPool} from "@/lib/db";
export type PublicTestimonial={
 id:string;customer_name:string;display_name:string|null;avatar_url:string|null;is_anonymous:boolean;
 game:string;service:string;rating:number;content:string;verified:boolean;submitted_at:Date;
 reply_content:string|null;reply_admin_name:string|null;reply_created_at:Date|null;
};
export async function getPublicTestimonials(){
 const pool=getDbPool();
 if(!pool)return {items:[] as PublicTestimonial[],average:0,count:0,ratingCounts:{} as Record<number,number>};
 const [items,summary,ratings]=await Promise.all([
  pool.query<PublicTestimonial>(`
   SELECT t.id::text,t.customer_name,t.display_name,t.avatar_url,t.is_anonymous,t.game,t.service,t.rating,t.content,t.verified,t.submitted_at,
    r.content AS reply_content,r.admin_name AS reply_admin_name,r.created_at AS reply_created_at
   FROM testimonials t LEFT JOIN testimonial_replies r ON r.testimonial_id=t.id
   WHERE t.status='approved' ORDER BY t.is_pinned DESC,t.submitted_at DESC LIMIT 100
  `),
  pool.query<{average:string|null;count:string}>(`SELECT ROUND(AVG(rating)::numeric,1)::text AS average,COUNT(*)::text AS count FROM testimonials WHERE status='approved'`),
  pool.query<{rating:number;total:number}>(`SELECT rating,COUNT(*)::int AS total FROM testimonials WHERE status='approved' GROUP BY rating`)
 ]);
 return {items:items.rows,average:Number(summary.rows[0]?.average??0),count:Number(summary.rows[0]?.count??0),ratingCounts:Object.fromEntries(ratings.rows.map(row=>[row.rating,row.total])) as Record<number,number>};
}
