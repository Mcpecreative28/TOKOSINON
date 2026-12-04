import type {Metadata} from "next";
import {getPublicTestimonials} from "@/lib/testimonials-data";
import {TestimonialForm} from "@/components/testimonial-form";
export const metadata:Metadata={title:"Testimoni"};
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function Testimonials(){
  const {items,average,count}=await getPublicTestimonials();
  return <main className="subpage"><div className="subpage-head"><p className="eyebrow">ULASAN PELANGGAN / TOKOSINON</p><h1>CERITA<br/><em>PELANGGAN.</em></h1><p>Baca pengalaman pelanggan yang sudah menggunakan layanan TOKOSINON.</p></div>
    {count>0 ? <><div className="testimonial-summary"><strong>{average.toFixed(1)}</strong><span><b>{count} ULASAN TERVERIFIKASI</b><small>Rata-rata penilaian pelanggan</small></span></div><div className="testimonial-list">{items.map(item=><article className="testimonial-entry" key={item.id}><div className="testimonial-meta"><b>{item.customer_name}</b><span>{item.game} / {item.service}</span></div><div className="testimonial-rating" aria-label={item.rating+" dari 5 bintang"}>{"★".repeat(item.rating)}<span>{"★".repeat(5-item.rating)}</span></div><p>{item.content}</p><small>{new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(item.submitted_at)}{item.verified?" · ORDER VERIFIED":""}</small></article>)}</div></> : <div className="empty-record">BELUM ADA TESTIMONI PUBLIK.<br/><small>Arsip akan terisi setelah pelanggan mengirim ulasan dan admin menyetujuinya.</small></div>}
    <TestimonialForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY??""}/>
  </main>;
}
