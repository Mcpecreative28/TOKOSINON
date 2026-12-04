"use client";
import Script from "next/script";\nimport Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {CustomSelect} from "@/components/custom-select";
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
  if(!siteKey) return <div className="testimonial-form-note">Formulir ulasan belum aktif. Untuk sementara, kirim pertanyaan atau pengalamanmu melalui <Link href="/kontak">halaman kontak TOKOSINON</Link>.</div>;
  return <section className="testimonial-form-section" aria-labelledby="testimonial-form-title">
    <div className="testimonial-form-heading"><p className="eyebrow">BAGIKAN PENGALAMANMU</p><h2 id="testimonial-form-title">CERITAKAN<br/><em>PENGALAMANMU.</em></h2><p>Ulasanmu akan diperiksa sebelum ditampilkan.</p></div>
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={()=>setReady(true)}/>
    <form className="testimonial-form" onSubmit={submit}>
      <div className="testimonial-form-grid">
        <label>NAMA / PANGGILAN<input required minLength={2} maxLength={40} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
        <label>GAME<CustomSelect ariaLabel="Pilih game" value={form.game} onValueChange={game=>setForm({...form,game})} options={[{value:"Blood Strike",label:"Blood Strike"},{value:"Echocalypse",label:"Echocalypse"}]}/></label>
        <label className="testimonial-form-wide">LAYANAN<input required minLength={2} maxLength={80} value={form.service} onChange={e=>setForm({...form,service:e.target.value})} placeholder="Contoh: Rank Battle Royale"/></label>
        <label>RATING<CustomSelect ariaLabel="Pilih rating" value={form.rating} onValueChange={rating=>setForm({...form,rating})} options={[{value:"5",label:"5 / 5 — Sangat puas"},{value:"4",label:"4 / 5 — Puas"},{value:"3",label:"3 / 5 — Cukup"},{value:"2",label:"2 / 5"},{value:"1",label:"1 / 5"}]}/></label>
        <label className="testimonial-form-wide">ULASAN<textarea required minLength={10} maxLength={1000} rows={5} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} placeholder="Ceritakan pengalamanmu..."/></label>
      </div>
      <label className="testimonial-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>setForm({...form,website:e.target.value})}/></label>
      <div ref={container} className="testimonial-captcha"/>
      <button className="primary-button" type="submit" disabled={!token||busy}>{busy?"MENGIRIM...":"KIRIM ULASAN ↗"}</button>
      {message?<p className="testimonial-form-message" role="status">{message}</p>:null}
    </form>
  </section>;
}
