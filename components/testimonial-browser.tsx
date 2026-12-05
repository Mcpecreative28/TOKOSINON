"use client";
import {useMemo,useState} from "react";
import {Star,ChevronDown,ShieldCheck,MessageSquarePlus} from "lucide-react";
import {TestimonialForm} from "@/components/testimonial-form";
import {CustomSelect} from "@/components/custom-select";
import {RichText} from "@/lib/rich-text";
type Review={id:string;customer_name:string;display_name:string|null;avatar_url:string|null;is_anonymous:boolean;game:string;service:string;rating:number;content:string;verified:boolean;submitted_at:Date|string;reply_content:string|null;reply_admin_name:string|null;reply_created_at:Date|string|null};
export function TestimonialBrowser({items,average,count,ratingCounts}:{items:Review[];average:number;count:number;ratingCounts:Record<number,number>}){
 const [filter,setFilter]=useState(0),[visible,setVisible]=useState(8),[formOpen,setFormOpen]=useState(false);
 const filtered=useMemo(()=>items.filter(item=>!filter||item.rating===filter),[items,filter]);
 const distribution=[5,4,3,2,1].map(rating=>({rating,total:ratingCounts[rating]??0}));
 return <main className="subpage subpage-testimonials testimonial-redesign">
  <div className="testimonial-hero-redesign"><div><p className="eyebrow">ULASAN PELANGGAN</p><h1>Pengalaman<br/><em>yang dibagikan.</em></h1><p>Baca pengalaman pelanggan dan jawaban resmi dari TOKOSINON.</p></div><button className="testimonial-open-button" type="button" aria-expanded={formOpen} aria-controls="bagikan-pengalaman" onClick={()=>setFormOpen(open=>!open)}><MessageSquarePlus size={16}/>{formOpen?"Tutup formulir":"Tulis ulasan"}</button></div>
  <section className="review-dashboard" aria-label="Ringkasan ulasan"><div className="review-score"><strong>{average.toFixed(1)}</strong><span className="review-stars" aria-label={average.toFixed(1)+" dari 5"}>★★★★★</span><small>{count} ulasan disetujui</small></div><div className="review-distribution">{distribution.map(row=><div className="review-bar-row" key={row.rating}><span>{row.rating} <Star size={12} fill="currentColor"/></span><div><i style={{width:(count?row.total/count*100:0)+"%"}}/></div><small>{row.total}</small></div>)}</div><div className="review-disclaimer">Ulasan ditampilkan setelah diperiksa oleh admin.</div></section>
  <section className="review-browser" aria-label="Daftar ulasan"><div className="review-browser-head"><div><span className="eyebrow">CERITA PELANGGAN</span><h2>Ulasan pelanggan</h2></div><label>Rating <CustomReviewFilter value={filter} onChange={v=>{setFilter(v);setVisible(8);}}/></label></div>
   {filtered.length?<div className="review-scroll-region"><div className="review-list">{filtered.slice(0,visible).map(item=><article className="review-item" key={item.id}><div className="review-item-top"><span className="review-stars" aria-label={item.rating+" dari 5 bintang"}>{"★".repeat(item.rating)}<i>{"★".repeat(5-item.rating)}</i></span><time>{new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(new Date(item.submitted_at))}</time></div><div className="review-author">{item.avatar_url&&!item.is_anonymous?<img src={item.avatar_url} alt="" loading="lazy"/>:<span>{item.is_anonymous?"?":(item.display_name??item.customer_name).trim().charAt(0).toUpperCase()}</span>}<div><b>{item.is_anonymous?"Pelanggan anonim":item.display_name??item.customer_name}</b><small>{item.game} · {item.service}</small></div>{item.verified?<em>Pesanan terverifikasi</em>:null}</div><div className="review-body"><RichText content={item.content}/></div>{item.reply_content?<aside className="review-official-reply"><div><ShieldCheck size={15}/><b>Jawaban TOKOSINON</b><span>Admin resmi</span></div><RichText content={item.reply_content}/></aside>:null}</article>)}</div></div>:<div className="review-no-results">{count?"Belum ada ulasan dengan rating ini.":"Belum ada ulasan yang disetujui."}</div>}
   {filtered.length>visible?<button className="review-more" type="button" onClick={()=>setVisible(v=>v+8)}>Tampilkan ulasan lainnya <ChevronDown size={16}/></button>:null}
  </section>
  <div id="bagikan-pengalaman" className="testimonial-form-embedded">{formOpen?<TestimonialForm onClose={()=>setFormOpen(false)}/>:null}</div>
 </main>;
}
function CustomReviewFilter({value,onChange}:{value:number;onChange:(value:number)=>void}){
 return <CustomSelect ariaLabel="Filter rating ulasan" value={String(value)} onValueChange={v=>onChange(Number(v))} options={[{value:"0",label:"Semua rating"},...[5,4,3,2,1].map(v=>({value:String(v),label:v+" bintang"}))]}/>;
}
