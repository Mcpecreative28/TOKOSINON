"use client";
import {useState} from "react";
import {X} from "lucide-react";
import {CustomSelect} from "@/components/custom-select";
export function TestimonialForm({onClose}:{onClose:()=>void}){
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [anonymous,setAnonymous]=useState(false);
 const [form,setForm]=useState({name:"",avatarUrl:"",game:"Blood Strike",service:"",rating:"5",content:"",website:""});
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy)return;
  setBusy(true);setMessage("");
  try{
   const response=await fetch("/api/testimonials",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...form,isAnonymous:anonymous,rating:Number(form.rating)})});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error??"Ulasan belum dapat dikirim.");
   setForm({name:"",avatarUrl:"",game:"Blood Strike",service:"",rating:"5",content:"",website:""});
   setAnonymous(false);setMessage("Ulasan sudah diterima dan menunggu pemeriksaan admin.");
  }catch(error){setMessage(error instanceof Error?error.message:"Ulasan belum dapat dikirim.");}
  finally{setBusy(false);}
 }
 return <section className="testimonial-form-section" aria-labelledby="testimonial-form-title">
  <div className="testimonial-form-heading">
   <div className="testimonial-form-title-row"><div><p className="eyebrow">ULASANMU</p><h2 id="testimonial-form-title">Bagikan <em>pengalamanmu.</em></h2></div><button className="testimonial-form-close" type="button" onClick={onClose} aria-label="Tutup formulir"><X size={19}/></button></div>
   <p>Ulasan diperiksa sebelum ditampilkan untuk umum.</p>
  </div>
  <form className="testimonial-form" onSubmit={submit}>
   <div className="testimonial-form-grid">
    <label>NAMA / PANGGILAN<input required={!anonymous} minLength={2} maxLength={40} value={form.name} disabled={anonymous} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Nama yang ingin ditampilkan"/></label>
    <label>GAME<CustomSelect ariaLabel="Pilih game" value={form.game} onValueChange={game=>setForm({...form,game})} options={[{value:"Blood Strike",label:"Blood Strike"},{value:"Echocalypse",label:"Echocalypse"}]}/></label>
    <label className="testimonial-form-wide">TAUTAN FOTO PROFIL<input type="url" maxLength={500} value={form.avatarUrl} disabled={anonymous} onChange={e=>setForm({...form,avatarUrl:e.target.value})} placeholder="https://... (opsional)"/></label>
    <label className="testimonial-form-wide">LAYANAN<input required minLength={2} maxLength={80} value={form.service} onChange={e=>setForm({...form,service:e.target.value})} placeholder="Contoh: Rank Battle Royale"/></label>
    <label className="testimonial-form-wide">RATING<CustomSelect ariaLabel="Pilih rating" value={form.rating} onValueChange={rating=>setForm({...form,rating})} options={[{value:"5",label:"5 bintang — Sangat puas"},{value:"4",label:"4 bintang — Puas"},{value:"3",label:"3 bintang — Cukup"},{value:"2",label:"2 bintang"},{value:"1",label:"1 bintang"}]}/></label>
    <label className="testimonial-form-wide">ULASAN<textarea required minLength={10} maxLength={1000} rows={5} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} placeholder="Ceritakan pengalamanmu..."/></label>
    <p className="format-guide">Format: **tebal** · *miring* · ~coret~ · `kode` · ||spoiler|| · &gt; kutipan · # judul · - daftar · 1. urutan</p>
   </div>
   <label className="testimonial-anonymous"><input type="checkbox" checked={anonymous} onChange={e=>setAnonymous(e.target.checked)}/> Kirim sebagai anonim</label>
   <label className="testimonial-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>setForm({...form,website:e.target.value})}/></label>
   <button className="primary-button" type="submit" disabled={busy}>{busy?"MENGIRIM...":"KIRIM ULASAN ↗"}</button>
   {message?<p className="testimonial-form-message" role="status">{message}</p>:null}
  </form>
 </section>;
}
