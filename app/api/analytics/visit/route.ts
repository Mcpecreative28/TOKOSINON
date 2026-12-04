import {createHmac} from "node:crypto";
import {getDbPool} from "@/lib/db";

export const runtime="nodejs";

export async function POST(request:Request) {
  const host=request.headers.get("x-forwarded-host")??request.headers.get("host");
  const origin=request.headers.get("origin");
  if (!host || !origin) return new Response(null,{status:403});
  try {
    if (new URL(origin).host!==host) return new Response(null,{status:403});
  } catch {
    return new Response(null,{status:403});
  }
  if (!request.headers.get("content-type")?.includes("application/json")) return new Response(null,{status:415});
  const secret=process.env.ANALYTICS_HASH_SECRET;
  const pool=getDbPool();
  if (!secret || !pool) return new Response(null,{status:204});
  let body:{path?:unknown;referrer?:unknown};
  try {
    body=await request.json();
  } catch {
    return new Response(null,{status:400});
  }
  const path=typeof body.path==="string"?body.path:"";
  if (!path.startsWith("/") || path.startsWith("//") || path.length>500 || path.startsWith("/admin") || path.startsWith("/api")) {
    return new Response(null,{status:204});
  }
  const forwarded=request.headers.get("x-forwarded-for")??request.headers.get("x-real-ip")??"unknown";
  const ip=forwarded.split(",")[0].trim();
  const userAgent=(request.headers.get("user-agent")??"").slice(0,512);
  const visitorHash=createHmac("sha256",secret).update(ip+"\n"+userAgent).digest("hex");
  let referrerHost:string|null=null;
  if (typeof body.referrer==="string" && body.referrer.length<2048) {
    try { referrerHost=new URL(body.referrer).hostname.slice(0,253); } catch {}
  }
  const dateParts=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const datePart=(type:string)=>dateParts.find(part=>part.type===type)?.value??"00";
  const visitorDay=datePart("year")+"-"+datePart("month")+"-"+datePart("day");
  await pool.query(
    "INSERT INTO visitor_events(visitor_hash,path,referrer_host,visitor_day) VALUES($1,$2,$3,$4::date) ON CONFLICT DO NOTHING",
    [visitorHash,path,referrerHost,visitorDay]
  );
  return new Response(null,{status:204});
}
