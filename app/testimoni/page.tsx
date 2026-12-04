import type {Metadata} from "next";
import {getPublicTestimonials} from "@/lib/testimonials-data";
import {TestimonialForm} from "@/components/testimonial-form";

export const metadata:Metadata={title:"Testimoni"};
export const dynamic="force-dynamic";
export const runtime="nodejs";

export default async function Testimonials(){
  const {items,average,count}=await getPublicTestimonials();
  return <main className="subpage subpage-testimonials">
    <div className="subpage-ambient" aria-hidden="true"><span/><span/><i/></div>
    <div className="subpage-head testimonial-hero">
      <p className="eyebrow"><i/> PENGALAMAN PELANGGAN / TOKOSINON</p>
      <h1>BUKAN CUMA<br/><em>KATA KAMI.</em></h1>
      <p>Pengalaman dari pemain yang sudah mencoba layanan kami. Baca ulasannya sebelum memilih layanan.</p>
      <div className="testimonial-hero-mark" aria-hidden="true">TS<span>✳</span></div>
    </div>
    <section className="testimonial-content" aria-label="Ulasan pelanggan">
      <div className="testimonial-section-head">
        <div><span className="eyebrow">01 / ULASAN</span><h2>SUARA <em>PELANGGAN.</em></h2></div>
        <p>Ulasan yang sudah diperiksa admin akan ditampilkan di sini.</p>
      </div>
      {count>0 ? <>
        <div className="testimonial-summary">
          <strong>{average.toFixed(1)}<small>/5</small></strong>
          <span><b>{"★".repeat(Math.round(average))}<i>{"★".repeat(5-Math.round(average))}</i></b><small>{count} ulasan yang sudah disetujui</small></span>
          <span className="testimonial-summary-side">PENILAIAN<br/>PELANGGAN</span>
        </div>
        <div className="testimonial-list">{items.map((item,index)=><article className="testimonial-entry" key={item.id}>
          <div className="testimonial-entry-top"><span className="testimonial-entry-index">/{String(index+1).padStart(2,"0")}</span><span className="testimonial-rating" aria-label={item.rating+" dari 5 bintang"}>{"★".repeat(item.rating)}<i>{"★".repeat(5-item.rating)}</i></span></div>
          <p className="testimonial-quote">“{item.content}”</p>
          <div className="testimonial-meta"><span className="testimonial-avatar">{item.customer_name.trim().charAt(0).toUpperCase()}</span><span><b>{item.customer_name}</b><small>{item.game} · {item.service}</small></span><time>{new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(item.submitted_at)}</time></div>
          {item.verified?<span className="testimonial-verified">✓ PESANAN TERVERIFIKASI</span>:null}
        </article>)}</div>
      </> : <div className="empty-record testimonial-empty"><span className="testimonial-empty-star">✳</span><b>ULASAN PERTAMA BELUM ADA.</b><p>Kalau sudah pernah pesan, ceritakan pengalamanmu. Ulasan akan muncul setelah disetujui admin.</p></div>}
    </section>
    <TestimonialForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY??""}/>
  </main>;
}
