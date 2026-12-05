import {createHmac,randomUUID} from "node:crypto";
const COOKIE="tokosinon_visitor";
export function getVisitorIdentity(request:Request){
 const secret=process.env.ANALYTICS_HASH_SECRET;
 if(!secret)throw new Error("Visitor identity secret is not configured.");
 const raw=request.headers.get("cookie")?.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1);
 const token=raw&&/^[a-f0-9-]{36}$/i.test(raw)?raw:randomUUID();
 const hash=createHmac("sha256",secret).update("mailbox:"+token).digest("hex");
 return {hash,setCookie:!raw?COOKIE+"="+token+"; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax":null};
}
