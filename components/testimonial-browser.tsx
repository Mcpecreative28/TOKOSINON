"use client";

import {useMemo,useState} from "react";
import {Star,ChevronDown} from "lucide-react";
import {TestimonialForm} from "@/components/testimonial-form";

type Review={id:string;customer_name:string;game:string;service:string;rating:number;content:string;verified:boolean;submitted_at:Date|string};
export function TestimonialBrowser({items,average,count,ratingCounts,siteKey}:{items:Review[];average:number;count:number;ratingCounts:Record<number,number>;siteKey:string}) {
  const [filter,setFilter]=useState(0);
  const [visible,setVisible]=useState(8);
  const filtered=useMemo(()=>items.filter(item=>!filter||item.rating===filter),[items,filter]);
  const distribution=[5,4,3,2,1].map(rating=>({rating,total:ratingCounts[rating]??0}));
  return <main className="subpage subpage-testimonials testimonial-redesign">
    <div className="testimonial-hero-redesign"><div><p className="eyebrow">ULASAN PELANGGAN / TOKOSINON</p><h1>Pengalaman<br/><em>yang dibagikan.</em></h1><p>Ulasan dari pelanggan yang sudah memesan layanan TOKOSINON.</p></div><a href="#bagikan-pengalaman">Tulis ulasan <span>↗</span></a></div>
    <section className="review-dashboard" aria-label="Ringkasan ulasan">
      <div className="review-score"><strong>{average.toFixed(1)}</strong><span className="review-stars" aria-label={average.toFixed(1)+" dari 5"}>★★★★★</span><small>{count} ulasan disetujui</small></div>
      <div className="review-distribution">{distribution.map(row=><div className="review-bar-row" key={row.rating}><span>{row.rating} <Star size={12} fill="currentColor"/></span><div><i style={{width:(count?row.total/count*100:0)+"%"}}/></div><small>{row.total}</small></div>)}</div>
      <div className="review-disclaimer">Semua ulasan diperiksa sebelum ditampilkan. Penilaian berasal dari pelanggan yang mengirimkan ulasan.</div>
    </section>
    <section className="review-browser" aria-label="Daftar ulasan">
      <div className="review-browser-head"><div><span className="eyebrow">CERITA PELANGGAN</span><h2>Ulasan pelanggan</h2></div><label>Urutkan <select value={filter} onChange={e=>{setFilter(Number(e.target.value));setVisible(8);}}><option value={0}>Semua rating</option>{[5,4,3,2,1].map(r=><option value={r} key={r}>{r} bintang</option>)}</select></label></div>
      {filtered.length?<div className="review-scroll-region"><div className="review-list">{filtered.slice(0,visible).map(item=><article className="review-item" key={item.id}><div className="review-item-top"><span className="review-stars" aria-label={item.rating+" dari 5 bintang"}>{"★".repeat(item.rating)}<i>{"★".repeat(5-item.rating)}</i></span><time>{new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(new Date(item.submitted_at))}</time></div><p>{item.content}</p><div className="review-author"><span>{item.customer_name.trim().charAt(0).toUpperCase()}</span><div><b>{item.customer_name}</b><small>{item.game} · {item.service}</small></div>{item.verified?<em>Pesanan terverifikasi</em>:null}</div></article>)}</div></div>:<div className="review-no-results">{count?"Belum ada ulasan dengan rating ini.":"Belum ada ulasan yang disetujui."}</div>}
      {filtered.length>visible?<button className="review-more" type="button" onClick={()=>setVisible(v=>v+8)}>Tampilkan ulasan lainnya <ChevronDown size={16}/></button>:null}
    </section>
    <div id="bagikan-pengalaman" className="testimonial-form-embedded"><TestimonialForm siteKey={siteKey}/></div>
  </main>;
}
