"use client";
import Script from "next/script";
import {useEffect,useRef,useState} from "react";
type TurnstileOptions={sitekey:string;theme:"auto";callback:(token:string)=>void;"expired-callback":()=>void;"error-callback":()=>void};
declare global { interface Window { turnstile?:{render:(container:HTMLElement,options:TurnstileOptions)=>string;reset:(widgetId?:string)=>void} } }
export function TestimonialForm({siteKey}:{siteKey:string}) {
  const container=useRef<HTMLDivElement>(null);
  const widgetId=useRef<string | undefined>(undefined);
  const [ready,setReady]=useState(false);
  const [token,setToken]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [form,setForm]=useState({name:"",game:"Blood Strike",service:"",rating:"5",content:"",website:""});
  useEffect(()=>{
    if(!ready||!siteKey||!container.current||!window.turnstile||widgetId.current) return;
    widgetId.current=window.turnstile.render(container.current,{sitekey:siteKey,theme:"auto",callback:setToken,"expired-callback":()=>setToken(""),"error-callback":()=>setToken("")});
    return ()=>{widgetId.current=undefined;};
  },[ready,siteKey]);
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!token||busy) return;
    setBusy(true);setMessage("");
    try {
      const response=await fetch("/api/testimonials",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...form,rating:Number(form.rating),turnstileToken:token})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(data.error??"Ulasan belum dapat dikirim.");
      setForm({name:"",game:"Blood Strike",service:"",rating:"5",content:"",website:""});
      setMessage("Ulasan berhasil dikirim dan menunggu persetujuan admin.");
    } catch(error) {
      setMessage(error instanceof Error?error.message:"Ulasan belum dapat dikirim.");
    } finally {
      setToken("");
      if(widgetId.current) window.turnstile?.reset(widgetId.current);
      setBusy(false);
    }
  }
  if(!siteKey) return <div className="testimonial-form-note">Formulir ulasan sedang disiapkan. Silakan hubungi admin melalui WhatsApp.</div>;
  return <section className="testimonial-form-section">
    <div className="testimonial-form-heading"><p className="eyebrow">CUSTOMER RECORD / SUBMIT</p><h2>TINGGALKAN<br/><em>CATATAN.</em></h2><p>Ulasan akan tampil setelah ditinjau admin.</p></div>
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={()=>setReady(true)}/>
    <form className="testimonial-form" onSubmit={submit}>
      <div className="testimonial-form-grid">
        <label>NAMA / PANGGILAN<input required minLength={2} maxLength={40} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
        <label>GAME<select value={form.game} onChange={e=>setForm({...form,game:e.target.value})}><option>Blood Strike</option><option>Echocalypse</option></select></label>
        <label className="testimonial-form-wide">LAYANAN<input required minLength={2} maxLength={80} value={form.service} onChange={e=>setForm({...form,service:e.target.value})} placeholder="Contoh: Rank Battle Royale"/></label>
        <label>RATING<select value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})}><option value="5">5 / 5 — Sangat puas</option><option value="4">4 / 5 — Puas</option><option value="3">3 / 5 — Cukup</option><option value="2">2 / 5</option><option value="1">1 / 5</option></select></label>
        <label className="testimonial-form-wide">ULASAN<textarea required minLength={10} maxLength={1000} rows={5} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} placeholder="Ceritakan pengalamanmu..."/></label>
      </div>
      <label className="testimonial-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>setForm({...form,website:e.target.value})}/></label>
      <div ref={container} className="testimonial-captcha"/>
      <button className="primary-button" type="submit" disabled={!token||busy}>{busy?"MENGIRIM...":"KIRIM ULASAN ↗"}</button>
      {message?<p className="testimonial-form-message" role="status">{message}</p>:null}
    </form>
  </section>;
}
