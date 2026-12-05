import Link from "next/link";
import {ArrowDown,ArrowUpRight,CheckCircle2,MessageCircle,ShieldCheck} from "lucide-react";
import {rupiah} from "@/lib/catalog";
import {getCatalog} from "@/lib/catalog-data";
import {getSiteSettings} from "@/lib/settings-data";
import {OrderPanel} from "@/components/order-panel";
import {getPublicTestimonials} from "@/lib/testimonials-data";

export const dynamic="force-dynamic";
export const runtime="nodejs";

export default async function Home(){
 const [catalog,settings,testimonials]=await Promise.all([getCatalog(),getSiteSettings(),getPublicTestimonials()]);
 const bloodCount=catalog.filter(item=>item.game==="Blood Strike").length;
 const echoCount=catalog.filter(item=>item.game==="Echocalypse").length;
 const bloodThumbnail=catalog.find(item=>item.game==="Blood Strike"&&item.imageUrl)?.imageUrl;
 const echoThumbnail=catalog.find(item=>item.game==="Echocalypse"&&item.imageUrl)?.imageUrl;
 return <main className="home-redesign">
  <section className="hero hero-storefront">
   <div className="hero-copy">
    <p className="eyebrow">TOKOSINON <span>·</span> LAYANAN GAME INDONESIA</p>
    <h1>Layanan game<br/>lebih <em>gampang.</em></h1>
    <p className="hero-lede">Pilih game dan paket yang kamu butuhkan. Harga bisa dilihat lebih dulu, lalu pesanan dilanjutkan lewat WhatsApp.</p>
    <div className="hero-ctas">
     <a className="primary-button" href="#pilih-game">Lihat layanan <ArrowDown size={17}/></a>
     <Link className="text-link" href="/pesanan">Cek pesanan <ArrowUpRight size={16}/></Link>
    </div>
    <div className="hero-assurance"><span><CheckCircle2 size={15}/> Harga ditampilkan di awal</span><span><MessageCircle size={15}/> Konfirmasi dengan admin</span></div>
   </div>
   <aside className="hero-game-picker" aria-label="Pilih game">
    <div className="hero-picker-head"><span>PILIH GAME</span><small>2 GAME</small></div>
    <Link href="/blood-strike" className="hero-game-link">
     <span className="hero-game-code">BS</span><span><small>FPS / BATTLE ROYALE</small><b>Blood Strike</b><em>{bloodCount} layanan tersedia</em></span><ArrowUpRight size={19}/>
    </Link>
    <Link href="/echocalypse" className="hero-game-link">
     <span className="hero-game-code hero-game-code-echo">EC</span><span><small>RPG / STRATEGI</small><b>Echocalypse</b><em>{echoCount} layanan tersedia</em></span><ArrowUpRight size={19}/>
    </Link>
    <div className="hero-picker-foot"><ShieldCheck size={15}/><span>Periksa harga sebelum mengirim pesanan.</span></div>
   </aside>
   <div className="hero-bottom"><span>JASA GAME ONLINE</span><span>INDONESIA</span></div>
  </section>
  <section className="trust-strip" aria-label="Informasi layanan">
   <div><ShieldCheck/><span><b>Harga terlihat</b><small>Periksa biaya sebelum memesan</small></span></div>
   <div><CheckCircle2/><span><b>Pilihan paket</b><small>Bandingkan layanan yang tersedia</small></span></div>
   <div><MessageCircle/><span><b>Bantuan admin</b><small>Konfirmasi melalui WhatsApp</small></span></div>
  </section>
  <section className="section" id="pilih-game">
   <div className="section-heading"><div><p className="eyebrow">PILIH GAME</p><h2>Mulai dari<br/><em>game-mu.</em></h2></div><p className="section-note">Buka halaman game untuk melihat jenis layanan, pilihan paket, dan harga terbaru.</p></div>
   <div className="game-panels">
    <Link href="/blood-strike" className="game-panel blood" style={bloodThumbnail?{backgroundImage:`linear-gradient(90deg,rgba(12,22,29,.92),rgba(12,22,29,.55)),url("${bloodThumbnail}")`}:undefined}><span className="panel-index">01 / FPS</span><span className="panel-code">BS</span><div className="panel-content"><small>NETEASE · BATTLE ROYALE</small><h3>Blood<br/>Strike</h3><span className="panel-cta">Lihat layanan <ArrowUpRight size={15}/></span></div><span className="game-panel-count">{bloodCount} layanan</span></Link>
    <Link href="/echocalypse" className="game-panel echo" style={echoThumbnail?{backgroundImage:`linear-gradient(90deg,rgba(16,25,20,.92),rgba(16,25,20,.55)),url("${echoThumbnail}")`}:undefined}><span className="panel-index">02 / RPG</span><span className="panel-code">EC</span><div className="panel-content"><small>YOOZOO · STRATEGI RPG</small><h3>Echo-<br/>calypse</h3><span className="panel-cta">Lihat layanan <ArrowUpRight size={15}/></span></div><span className="game-panel-count">{echoCount} layanan</span></Link>
   </div>
  </section>
  <section className="section price-section">
   <div className="section-heading"><div><p className="eyebrow">DAFTAR HARGA</p><h2>Harga yang<br/><em>jelas.</em></h2></div><p className="section-note">Harga mengikuti paket yang sedang tersedia. Diskon aktif sudah diperhitungkan.</p></div>
   <div className="rate-list">{catalog.map((item,index)=><div className="rate-row" key={item.id??item.slug}><span className="rate-no">{String(index+1).padStart(2,"0")}</span><div className="rate-name"><b>{item.name}</b><small>{item.game}{item.region?" · "+item.region:""}</small></div><div className="rate-prices">{item.tiers.map((tier,j)=><span key={tier.id??tier.label+"-"+j}>{[tier.label,tier.seasonPhase].filter(Boolean).join(" / ")} <b>{rupiah(tier.finalPrice??tier.price)}</b>{tier.discountAmount?<del>{rupiah(tier.price)}</del>:null}</span>)}</div></div>)}</div>
   <p className="rate-footnote">Harga dan diskon mengikuti data layanan yang aktif.</p>
  </section>
  <section className="section order-section">
   <div className="order-intro"><p className="eyebrow">PESAN LAYANAN</p><h2>Pilih paket.<br/><em>Lanjut chat.</em></h2><p>Tentukan layanan dan paket. Detail pesanan akan disiapkan untuk dikirim ke admin melalui WhatsApp.</p><div className="order-note">Tidak ada pembayaran langsung di website. Admin akan mengonfirmasi pesanan sebelum diproses.</div></div>
   <OrderPanel items={catalog} whatsappNumber={settings.whatsappNumber}/>
  </section>
  <section className="section home-testimonials">
   <div className="section-heading"><div><p className="eyebrow">ULASAN PELANGGAN</p><h2>Pengalaman<br/><em>mereka.</em></h2></div><Link className="text-link" href="/testimoni">Semua ulasan <ArrowUpRight size={15}/></Link></div>
   {testimonials.items.length?<div className="home-review-grid">{testimonials.items.slice(0,3).map(item=><article className="home-review" key={item.id}><div className="home-review-top"><span className="home-review-stars" aria-label={item.rating+" dari 5 bintang"}>{"★".repeat(item.rating)}<i>{"★".repeat(5-item.rating)}</i></span><span>{item.game}</span></div><p>“{item.content}”</p><div className="home-review-meta"><b>{item.customer_name}</b><small>{item.service}</small></div></article>)}</div>:<div className="home-review-empty"><p>Belum ada ulasan yang ditampilkan.</p><Link href="/testimoni">Buka halaman ulasan <ArrowUpRight size={15}/></Link></div>}
  </section>
  <section className="manifesto"><span>CATATAN TOKOSINON</span><p>“Kalau masih ragu memilih paket, <em>tanyakan dulu kepada admin.</em>”</p><small>TIM TOKOSINON</small></section>
  <section className="section sponsors"><div><p className="eyebrow">PARTNER</p><h2>Teman <em>kolaborasi.</em></h2></div><div className="sponsor-names"><span>NIMESTAR FAMILY CREATOR</span><span>TWO FOREVER CIRCLE</span></div></section>
 </main>;
}
