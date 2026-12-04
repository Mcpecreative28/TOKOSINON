import Link from "next/link";
import {ArrowDownRight,ArrowUpRight,ShieldCheck,Crosshair,Clock3} from "lucide-react";
import {rupiah} from "@/lib/catalog";
import {getCatalog} from "@/lib/catalog-data";
import {getSiteSettings} from "@/lib/settings-data";
import {OrderPanel} from "@/components/order-panel";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function Home() {
  const [catalog,settings] = await Promise.all([getCatalog(),getSiteSettings()]);
  return <main>
    <section className="hero"><div className="hero-grid"/><div className="hero-stamp">FIELD RECORD<br/>NO. 001 / ID</div>
      <div className="hero-copy"><p className="eyebrow"><i/> PRIVATE MERCENARY SERVICE / EST. INDONESIA</p><h1>SETIAP MISI<br/>PUNYA <em>HARGA.</em></h1><p className="hero-lede">Pilih kontrak. Kami jalankan operasinya. Layanan bantuan game dengan detail yang jelas, komunikasi langsung, dan progres yang bisa kamu pantau.</p><div className="hero-ctas"><a className="primary-button" href="#contracts">LIHAT KONTRAK <ArrowDownRight size={18}/></a><Link className="text-link" href="/faq">BACA PROSEDUR <ArrowUpRight size={16}/></Link></div></div>
      <div className="hero-side"><span>OPERATIVE SERVICES</span><strong>BS / EC</strong><small>JAKARTA TIME<br/>UTC +07:00</small></div><div className="hero-bottom"><span>SCROLL TO INSPECT</span><span>ARCHIVE REF. TS-2026-01</span><span>01 — 07</span></div>
    </section>
    <section className="trust-strip"><div><ShieldCheck/><span><b>TRANSPARAN</b><small>Harga ditampilkan di awal</small></span></div><div><Crosshair/><span><b>TERARAH</b><small>Paket sesuai kebutuhan</small></span></div><div><Clock3/><span><b>KOMUNIKASI LANGSUNG</b><small>Konfirmasi via WhatsApp</small></span></div></section>
    <section className="section" id="contracts"><div className="section-heading"><div><p className="eyebrow">02 / AVAILABLE OPERATIONS</p><h2>ARSIP <em>KONTRAK.</em></h2></div><p className="section-note">Dua medan operasi. Beberapa cara untuk menyelesaikan targetmu.</p></div>
      <div className="game-panels"><Link href="/blood-strike" className="game-panel blood"><span className="panel-index">OP-01 / FPS</span><span className="panel-code">BS</span><div><small>NETEASE / BATTLE ROYALE</small><h3>BLOOD<br/>STRIKE</h3><span className="panel-cta">BROWSE CONTRACTS ↗</span></div></Link><Link href="/echocalypse" className="game-panel echo"><span className="panel-index">OP-02 / RPG</span><span className="panel-code">EC</span><div><small>YOOZOO / POST-APOCALYPTIC RPG</small><h3>ECHO-<br/>CALYPSE</h3><span className="panel-cta">BROWSE CONTRACTS ↗</span></div></Link></div>
    </section>
    <section className="section price-section"><div className="section-heading"><div><p className="eyebrow">03 / RATE CARD</p><h2>HARGA <em>TERBUKA.</em></h2></div><p className="section-note">Harga diperbarui dari katalog aktif. Diskon aktif langsung diperhitungkan.</p></div>
      <div className="rate-list">{catalog.map((p,i)=><div className="rate-row" key={p.id??p.slug}><span className="rate-no">0{i+1}</span><div className="rate-name"><b>{p.name}</b><small>{p.game}{p.region?" / "+p.region:""}</small></div><div className="rate-prices">{p.tiers.map((t,j)=><span key={t.id??t.label+"-"+j}>{[t.label,t.seasonPhase].filter(Boolean).join(" / ")} <b>{rupiah(t.finalPrice??t.price)}</b>{t.discountAmount ? <del>{rupiah(t.price)}</del> : null}</span>)}</div></div>)}</div>
      <p className="rate-footnote">Harga dan diskon mengikuti data layanan yang aktif.</p>
    </section>
    <section className="section order-section"><div className="order-intro"><p className="eyebrow">04 / INITIATE REQUEST</p><h2>SIAPKAN<br/><em>OPERASI.</em></h2><p>Pilih game dan layanan. Rincian kontrak disiapkan otomatis untuk percakapan WhatsApp.</p><div className="order-note">NO AUTO PAYMENT<br/>NO HIDDEN FEE<br/>HUMAN CONFIRMATION</div></div><OrderPanel items={catalog} whatsappNumber={settings.whatsappNumber}/></section>
    <section className="manifesto"><span>FIELD NOTE / 05</span><p>“Kepercayaan dimulai dari hal sederhana: <em>jelas apa yang dikerjakan, jelas berapa biayanya.</em>”</p><small>TOKOSINON OPERATIONS DESK</small></section>
    <section className="section sponsors"><div><p className="eyebrow">06 / NETWORK ALLIES</p><h2>SUPPORTED <em>BY.</em></h2></div><div className="sponsor-names"><span>NIMESTAR FAMILY CREATOR</span><span>TWO FOREVER CIRCLE</span></div></section>
  </main>;
}