import Link from "next/link";
import {ArrowDownRight,ArrowUpRight,ShieldCheck,Crosshair,Clock3} from "lucide-react";
import {rupiah} from "@/lib/catalog";
import {getCatalog} from "@/lib/catalog-data";
import {getSiteSettings} from "@/lib/settings-data";
import {OrderPanel} from "@/components/order-panel";
import {getPublicTestimonials} from "@/lib/testimonials-data";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function Home() {
  const [catalog,settings,testimonials] = await Promise.all([getCatalog(),getSiteSettings(),getPublicTestimonials()]);
  return <main className="home-redesign">
    <section className="hero">
      <div className="hero-grid"/>
      <div className="hero-stamp">TOKOSINON<br/>JASA GAME / ID</div>
      <div className="hero-copy">
        <p className="eyebrow"><i/> LAYANAN BLOOD STRIKE & ECHOCALYPSE</p>
        <h1>URUSAN GAME<br/>LEBIH <em>MUDAH.</em></h1>
        <p className="hero-lede">Lihat layanan dan harganya, pilih paket yang sesuai, lalu lanjutkan pesanan lewat WhatsApp.</p>
        <div className="hero-ctas">
          <a className="primary-button" href="#layanan">PILIH LAYANAN <ArrowDownRight size={18}/></a>
          <Link className="text-link" href="/pesanan">LIHAT PESANAN <ArrowUpRight size={16}/></Link>
        </div>
        <div className="hero-proof"><span><b>02</b> GAME</span><span><b>CHAT</b> ADMIN</span><span><b>HARGA</b> TERBUKA</span></div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="hero-art-top"><span>TOKOSINON / LAYANAN</span><span>UNTUK PEMAIN INDONESIA</span></div>
        <div className="hero-art-core">
          <div className="hero-art-orbit orbit-one"/><div className="hero-art-orbit orbit-two"/>
          <div className="hero-art-crosshair"><i/><i/><i/><i/></div>
          <svg viewBox="0 0 180 180" role="presentation">
            <path d="M90 15 151 50v80l-61 35-61-35V50z" fill="none" stroke="currentColor" strokeWidth="1"/>
            <path d="M90 35 133 60v60l-43 25-43-25V60z" fill="none" stroke="currentColor" strokeWidth="1" opacity=".5"/>
            <path d="M58 57h64v15H98v51H82V72H58z" fill="currentColor"/>
            <path d="m102 91 24 32h-24L78 91z" fill="var(--red)"/>
            <circle cx="90" cy="90" r="72" fill="none" stroke="var(--red)" strokeDasharray="2 8"/>
          </svg>
          <span className="hero-art-coordinate coordinate-a">07° / ID</span>
          <span className="hero-art-coordinate coordinate-b">INDONESIA</span>
        </div>
        <div className="hero-art-bottom"><span>DAFTAR LAYANAN</span><b>BS <i/> EC</b><span>SIAP DIPESAN</span></div>
      </div>
      <div className="hero-bottom"><span>PILIH LAYANAN</span><span>DAFTAR LAYANAN / TS-01</span><span>01 — 06</span></div>
    </section>
    <section className="trust-strip"><div><ShieldCheck/><span><b>HARGA JELAS</b><small>Harga terlihat sebelum pesan</small></span></div><div><Crosshair/><span><b>PILIH PAKET</b><small>Paket sesuai kebutuhan</small></span></div><div><Clock3/><span><b>CHAT ADMIN</b><small>Konfirmasi langsung dengan admin</small></span></div></section>
    <section className="section" id="layanan"><div className="section-heading"><div><p className="eyebrow">01 / PILIH GAME</p><h2>LAYANAN <em>GAME.</em></h2></div><p className="section-note">Pilih game untuk melihat daftar layanan dan harganya.</p></div>
      <div className="game-panels">
        <Link href="/blood-strike" className="game-panel blood">
          <span className="panel-index">01 / FPS</span><span className="panel-code">01</span>
          <div className="panel-art panel-art-blood" aria-hidden="true"><i/><i/><i/><b>BS</b></div>
          <div className="panel-content"><small>NETEASE / BATTLE ROYALE</small><h3>BLOOD<br/>STRIKE</h3><span className="panel-cta">PILIH LAYANAN <ArrowUpRight size={14}/></span></div>
        </Link>
        <Link href="/echocalypse" className="game-panel echo">
          <span className="panel-index">02 / RPG</span><span className="panel-code">02</span>
          <div className="panel-art panel-art-echo" aria-hidden="true"><i/><i/><i/><b>EC</b></div>
          <div className="panel-content"><small>YOOZOO / POST-APOCALYPTIC RPG</small><h3>ECHO-<br/>CALYPSE</h3><span className="panel-cta">PILIH LAYANAN <ArrowUpRight size={14}/></span></div>
        </Link>
      </div>
    </section>
    <section className="section price-section"><div className="section-heading"><div><p className="eyebrow">02 / DAFTAR HARGA</p><h2>DAFTAR <em>HARGA.</em></h2></div><p className="section-note">Daftar harga mengikuti paket yang tersedia. Potongan harga aktif sudah dihitung.</p></div>
      <div className="rate-list">{catalog.map((p,i)=><div className="rate-row" key={p.id??p.slug}><span className="rate-no">0{i+1}</span><div className="rate-name"><b>{p.name}</b><small>{p.game}{p.region?" / "+p.region:""}</small></div><div className="rate-prices">{p.tiers.map((t,j)=><span key={t.id??t.label+"-"+j}>{[t.label,t.seasonPhase].filter(Boolean).join(" / ")} <b>{rupiah(t.finalPrice??t.price)}</b>{t.discountAmount ? <del>{rupiah(t.price)}</del> : null}</span>)}</div></div>)}</div>
      <p className="rate-footnote">Harga dan diskon mengikuti data layanan yang aktif.</p>
    </section>
    <section className="section order-section"><div className="order-intro"><p className="eyebrow">03 / PEMESANAN</p><h2>MAU<br/><em>PESAN?</em></h2><p>Tentukan layanan dan paket. Setelah itu, lanjutkan detail pesanan melalui WhatsApp.</p><div className="order-note">TIDAK ADA PEMBAYARAN DI SITUS<br/>HARGA BISA DILIHAT DI AWAL<br/>ADMIN KONFIRMASI PESANAN</div></div><OrderPanel items={catalog} whatsappNumber={settings.whatsappNumber}/></section>
    <section className="section home-testimonials">
      <div className="section-heading">
        <div><p className="eyebrow">04 / PENGALAMAN PELANGGAN</p><h2>ULASAN <em>PELANGGAN.</em></h2></div>
        <Link className="text-link" href="/testimoni">BACA ULASAN <ArrowUpRight size={15}/></Link>
      </div>
      {testimonials.items.length ? <div className="home-review-grid">
        {testimonials.items.slice(0,3).map(item=><article className="home-review" key={item.id}>
          <div className="home-review-top"><span className="home-review-stars" aria-label={item.rating+" dari 5 bintang"}>{"★".repeat(item.rating)}<i>{"★".repeat(5-item.rating)}</i></span><span>{item.game}</span></div>
          <p>“{item.content}”</p>
          <div className="home-review-meta"><b>{item.customer_name}</b><small>{item.service}</small></div>
        </article>)}
      </div> : <div className="home-review-empty"><p>Belum ada ulasan yang bisa ditampilkan saat ini.</p><Link href="/testimoni">LIHAT HALAMAN ULASAN <ArrowUpRight size={15}/></Link></div>}
    </section>
    <section className="manifesto"><span>CATATAN / 05</span><p>“Pilih paketnya, periksa harganya. <em>Kalau masih ragu, tanyakan dulu kepada admin.</em>”</p><small>TIM TOKOSINON</small></section>
    <section className="section sponsors"><div><p className="eyebrow">06 / PARTNER</p><h2>TEMAN <em>KOLABORASI.</em></h2></div><div className="sponsor-names"><span>NIMESTAR FAMILY CREATOR</span><span>TWO FOREVER CIRCLE</span></div></section>
  </main>;
}