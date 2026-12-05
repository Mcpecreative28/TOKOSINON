"use client";
import {useEffect,useState} from "react";
import {Bell,Check,Mail,X} from "lucide-react";
type Message={id:string;title:string;content:string;created_at:string;read_at:string|null};
export function MailboxControl(){
 const [open,setOpen]=useState(false),[enabled,setEnabled]=useState(false),[messages,setMessages]=useState<Message[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState("");
 const unread=messages.filter(x=>!x.read_at).length;
 async function load(){
  setLoading(true);setError("");
  try{const r=await fetch("/api/mailbox",{cache:"no-store"}),d=await r.json();if(!r.ok)throw new Error(d.error??"Kotak pesan gagal dimuat.");setEnabled(d.enabled);setMessages(d.messages??[]);}
  catch(e){setError(e instanceof Error?e.message:"Koneksi bermasalah.");}finally{setLoading(false);}
 }
 useEffect(()=>{void load();},[]);
 async function toggle(){const next=!enabled;setEnabled(next);try{const r=await fetch("/api/mailbox",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({enabled:next})});if(!r.ok)throw new Error();}catch{setEnabled(!next);setError("Pengaturan notifikasi gagal disimpan.");}}
 async function markRead(message:Message){if(message.read_at)return;setMessages(rows=>rows.map(row=>row.id===message.id?{...row,read_at:new Date().toISOString()}:row));await fetch("/api/mailbox",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({id:message.id})});}
 return <div className="mailbox-control">
  <button className="icon-button mailbox-trigger" type="button" aria-label={"Kotak pesan"+(unread?", "+unread+" belum dibaca":"")} aria-expanded={open} onClick={()=>{setOpen(v=>!v);if(!open)void load();}}><Bell size={17}/>{unread>0?<i>{unread>9?"9+":unread}</i>:null}</button>
  {open?<section className="mailbox-popover" aria-label="Kotak pesan"><header><div><b>Kotak pesan</b><small>{unread} belum dibaca</small></div><button type="button" onClick={()=>setOpen(false)} aria-label="Tutup"><X size={17}/></button></header><label className="mailbox-toggle"><span><b>Notifikasi TOKOSINON</b><small>Terima kabar dan pengumuman terbaru</small></span><input type="checkbox" checked={enabled} onChange={()=>void toggle()}/></label>{error?<p className="mailbox-error">{error}</p>:null}<div className="mailbox-messages">{loading?<p>Memuat pesan…</p>:messages.length?messages.map(message=><article key={message.id} className={message.read_at?"":"unread"} onClick={()=>void markRead(message)}><div><Mail size={15}/><time>{new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(new Date(message.created_at))}</time>{message.read_at?<Check size={13}/>:null}</div><b>{message.title}</b><p>{message.content}</p></article>):<p className="mailbox-empty">Belum ada pesan. Pengumuman TOKOSINON akan muncul di sini.</p>}</div><footer>Pesan pengumuman tersimpan selama 30 hari.</footer></section>:null}
 </div>;
}
