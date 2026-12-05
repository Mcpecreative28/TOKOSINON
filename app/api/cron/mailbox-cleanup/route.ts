import {getDbPool} from "@/lib/db";
export const runtime="nodejs";
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||request.headers.get("authorization")!=="Bearer "+secret)return Response.json({error:"Tidak diizinkan."},{status:401});
 const pool=getDbPool();if(!pool)return Response.json({error:"Database belum tersedia."},{status:503});
 const [mailbox,broadcasts]=await Promise.all([
  pool.query("DELETE FROM mailbox_messages WHERE created_at<now()-interval '30 days'"),
  pool.query("DELETE FROM broadcast_messages WHERE created_at<now()-interval '30 days'")
 ]);
 return Response.json({success:true,mailboxDeleted:mailbox.rowCount??0,broadcastsDeleted:broadcasts.rowCount??0});
}
