import {getDbPool} from "@/lib/db";
import {getVisitorIdentity} from "@/lib/visitor-identity";
export const runtime="nodejs";
export async function GET(request:Request){
 const pool=getDbPool();if(!pool)return Response.json({error:"Kotak pesan belum tersedia."},{status:503});
 try{
  const identity=getVisitorIdentity(request);
  await pool.query("DELETE FROM mailbox_messages WHERE created_at<now()-interval '30 days'");
  const [preference,messages]=await Promise.all([
   pool.query<{enabled:boolean}>("SELECT enabled FROM notification_preferences WHERE visitor_hash=$1",[identity.hash]),
   pool.query<{id:string;title:string;content:string;created_at:Date;read_at:Date|null}>("SELECT id::text,title,content,created_at,read_at FROM mailbox_messages WHERE visitor_hash=$1 AND created_at>=now()-interval '30 days' ORDER BY created_at DESC LIMIT 50",[identity.hash])
  ]);
  const response=Response.json({enabled:preference.rows[0]?.enabled??false,messages:messages.rows,unread:messages.rows.filter(x=>!x.read_at).length});
  if(identity.setCookie)response.headers.append("Set-Cookie",identity.setCookie);
  response.headers.set("Cache-Control","no-store");
  return response;
 }catch(error){console.error("Mailbox read failed",error);return Response.json({error:"Kotak pesan gagal dimuat."},{status:503});}
}
export async function POST(request:Request){
 const pool=getDbPool();if(!pool)return Response.json({error:"Pengaturan notifikasi belum tersedia."},{status:503});
 const body=await request.json().catch(()=>null);
 if(!body||typeof body.enabled!=="boolean")return Response.json({error:"Pengaturan tidak valid."},{status:400});
 try{
  const identity=getVisitorIdentity(request);
  await pool.query("INSERT INTO notification_preferences(visitor_hash,enabled,updated_at) VALUES($1,$2,now()) ON CONFLICT(visitor_hash) DO UPDATE SET enabled=EXCLUDED.enabled,updated_at=now()",[identity.hash,body.enabled]);
  const response=Response.json({success:true,enabled:body.enabled});
  if(identity.setCookie)response.headers.append("Set-Cookie",identity.setCookie);
  response.headers.set("Cache-Control","no-store");return response;
 }catch(error){console.error("Mailbox preference update failed",error);return Response.json({error:"Pengaturan notifikasi gagal disimpan."},{status:503});}
}
export async function PATCH(request:Request){
 const pool=getDbPool();if(!pool)return Response.json({error:"Kotak pesan belum tersedia."},{status:503});
 const body=await request.json().catch(()=>null);
 if(typeof body?.id!=="string"||!/^[0-9a-f-]{36}$/i.test(body.id))return Response.json({error:"Pesan tidak valid."},{status:400});
 try{
  const identity=getVisitorIdentity(request);
  await pool.query("UPDATE mailbox_messages SET read_at=COALESCE(read_at,now()) WHERE id=$1 AND visitor_hash=$2 AND created_at>=now()-interval '30 days'",[body.id,identity.hash]);
  return Response.json({success:true},{headers:{"Cache-Control":"no-store"}});
 }catch(error){console.error("Mailbox mark-read failed",error);return Response.json({error:"Pesan gagal diperbarui."},{status:503});}
}
