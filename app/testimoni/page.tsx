import type {Metadata} from "next";
import Link from "next/link";
import {ArrowDownRight,ArrowUpRight} from "lucide-react";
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
      <p className="eyebrow"><i/> CERITA PEMAIN / TOKOSINON</p>
      <h1>PENGALAMAN<br/><em>YANG NYATA.</em></h1>
      <p>Setiap pesanan punya cerita. Ini pengalaman pelanggan yang sudah dibagikan dan disetujui.</p>
      <Link className="testimonial-hero-link" href="#bagikan-pengalaman">BAGIKAN PENGALAMAN <ArrowDownRight size={16}/></Link>
      <div className="testimonial-hero-mark" aria-hidden="true"><span>TS</span><i/></div>
    </div>
    <section className="testimonial-content" aria-label="Ulasan pelanggan">
      <div className="testimonial-section-head">
        <div><span className="eyebrow">01 / CERITA PELANGGAN</span><h2>APA KATA <em>MEREKA.</em></h2></div>
        <p>Hanya ulasan yang sudah diperiksa admin yang ditampilkan.</p>
      </div>
      {count>0 ? <>
        <div className="testimonial-summary">
          <strong>{average.toFixed(1)}<small>/5</small></strong>
          <span><b>{"★".repeat(Math.round(average))}<i>{"★".repeat(5-Math.round(average))}</i></b><small>{count} ulasan pelanggan</small></span>
          <span className="testimonial-summary-side">RATA-RATA<br/>PENILAIAN</span>
        </div>
        <div className="testimonial-list">{items.map((item,index)=><article className="testimonial-entry" key={item.id}>
          <div className="testimonial-entry-top"><span className="testimonial-entry-index">CERITA / {String(index+1).padStart(2,"0")}</span><span className="testimonial-rating" aria-label={item.rating+" dari 5 bintang"}>{"★".repeat(item.rating)}<i>{"★".repeat(5-item.rating)}</i></span></div>
          <p className="testimonial-quote">“{item.content}”</p>
          <div className="testimonial-meta"><span className="testimonial-avatar">{item.customer_name.trim().charAt(0).toUpperCase()}</span><span><b>{item.customer_name}</b><small>{item.game} · {item.service}</small></span><time>{new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(item.submitted_at)}</time></div>
          {item.verified?<span className="testimonial-verified">PESANAN TERVERIFIKASI</span>:null}
        </article>)}</div>
      </> : <div className="testimonial-empty">
        <span className="testimonial-empty-index">BELUM ADA CERITA</span>
        <h3>JADILAH YANG <em>PERTAMA.</em></h3>
        <p>Baru saja pesan di TOKOSINON? Ceritakan pengalamanmu. Ulasan akan muncul setelah diperiksa admin.</p>
        <Link href="#bagikan-pengalaman">TULIS ULASAN <ArrowUpRight size={15}/></Link>
      </div>}
    </section>
    <div id="bagikan-pengalaman"><TestimonialForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY??""}/></div>
  </main>;
}
