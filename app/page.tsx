import "./home.css";
import Link from "next/link";
import {ArrowUpRight,CheckCircle2,MessageCircle,MousePointerClick,ShieldCheck} from "lucide-react";
import {rupiah} from "@/lib/catalog";
import {getCatalog} from "@/lib/catalog-data";
import {getSiteSettings} from "@/lib/settings-data";
import {OrderPanel} from "@/components/order-panel";
import {getPublicTestimonials} from "@/lib/testimonials-data";

export const dynamic="force-dynamic";
export const runtime="nodejs";

const games=[
 {name:"Blood Strike",href:"/blood-strike",code:"BS",genre:"FPS · Battle Royale",maker:"NetEase",tone:"a"},
 {name:"Echocalypse",href:"/echocalypse",code:"EC",genre:"RPG · Strategi",maker:"Yoozoo",tone:"b"}
];

export default async function Home(){
 const [catalog,settings,testimonials]=await Promise.all([getCatalog(),getSiteSettings(),getPublicTestimonials()]);
 const priceOf=(t:{finalPrice?:number|null;price:number})=>t.finalPrice??t.price;
 const info=games.map(g=>{
  const items=catalog.filter(i=>i.game===g.name);
  const prices=items.flatMap(i=>i.tiers.map(priceOf));
  return {...g,items,from:prices.length?Math.min(...prices):null,image:items.find(i=>i.imageUrl)?.imageUrl};
 });
 const names=catalog.map(i=>i.name);
 return <div className="sx">
  <section className="sx-hero">
   <div className="sx-hero-copy">
    <p className="sx-label">Tokosinon / Layanan game Indonesia</p>
    <h1>Pilih paket,<br/>lihat harga,<br/><span>pesan lewat WhatsApp.</span></h1>
    <p className="sx-lede">Semua harga tampil di awal. Tidak ada pembayaran di website: admin yang mengonfirmasi pesananmu.</p>
    <div className="sx-actions"><a className="sx-btn" href="#pesan">Mulai pesan</a><Link className="sx-link" href="/pesanan">Cek pesanan <ArrowUpRight size={16}/></Link></div>
   </div>
   <div className="sx-picker" aria-label="Pilih game">
    {info.map(g=><Link key={g.name} href={g.href} className={"sx-pick sx-"+g.tone}>
     <span className="sx-code">{g.code}</span>
     <span className="sx-pick-body"><small>{g.genre}</small><b>{g.name}</b><em>{g.from?"Mulai dari "+rupiah(g.from):g.items.length+" layanan"}</em></span>
     <ArrowUpRight size={22}/>
    </Link>)}
   </div>
  </section>
  {names.length>0&&<div className="sx-ticker" aria-hidden="true"><div>{[...names,...names].map((n,i)=><span key={i}>{n}</span>)}</div></div>}
  <section className="sx-steps" aria-label="Cara memesan">
   <h2 className="sx-h">Tiga langkah,<br/>tanpa ribet.</h2>
   <ol>
    <li><MousePointerClick size={22}/><b>Pilih layanan</b><p>Buka game, bandingkan paket dan harga yang tersedia.</p></li>
    <li><MessageCircle size={22}/><b>Kirim lewat WhatsApp</b><p>Detail pesanan disiapkan otomatis, tinggal dikirim ke admin.</p></li>
    <li><ShieldCheck size={22}/><b>Admin mengonfirmasi</b><p>Pesanan baru diproses setelah admin memastikan harga dan ketersediaan.</p></li>
   </ol>
  </section>
  <section className="sx-games" id="pilih-game">
   {info.map(g=><Link key={g.name} href={g.href} className={"sx-tile sx-"+g.tone} style={g.image?{backgroundImage:`linear-gradient(0deg,rgba(2,18,36,.85),rgba(2,18,36,.2)),url("${g.image}")`}:undefined}>
    <small>{g.maker} · {g.genre}</small>
    <h3>{g.name}</h3>
    <ul>{g.items.slice(0,5).map(i=><li key={i.id??i.slug}>{i.name}</li>)}</ul>
    <span className="sx-tile-cta">Lihat {g.items.length} layanan <ArrowUpRight size={16}/></span>
   </Link>)}
  </section>
  <section className="sx-prices">
   <div className="sx-head"><h2 className="sx-h">Daftar harga</h2><p>Mengikuti paket yang sedang aktif. Diskon sudah diperhitungkan.</p></div>
   {info.map(g=>g.items.length>0&&<div className="sx-group" key={g.name}>
    <h3><span className={"sx-code sx-"+g.tone}>{g.code}</span>{g.name}</h3>
    {g.items.map(item=><div className="sx-row" key={item.id??item.slug}>
     <div className="sx-row-name"><b>{item.name}</b>{item.region&&<small>{item.region}</small>}</div>
     <div className="sx-chips">{item.tiers.map((t,j)=><span key={t.id??t.label+"-"+j}><i>{[t.label,t.seasonPhase].filter(Boolean).join(" / ")}</i><b>{rupiah(priceOf(t))}</b>{t.discountAmount?<del>{rupiah(t.price)}</del>:null}</span>)}</div>
    </div>)}
   </div>)}
  </section>
  <section className="sx-order" id="pesan">
   <div className="sx-order-intro"><h2 className="sx-h">Siap pesan?</h2><p>Pilih layanan dan paket, lalu lanjutkan ke WhatsApp. Tidak ada pembayaran langsung di website.</p><p className="sx-check"><CheckCircle2 size={16}/> Admin mengonfirmasi sebelum diproses</p></div>
   <OrderPanel items={catalog} whatsappNumber={settings.whatsappNumber}/>
  </section>
  <section className="sx-reviews">
   <div className="sx-head"><h2 className="sx-h">Kata pelanggan</h2><Link className="sx-link" href="/testimoni">Semua ulasan <ArrowUpRight size={16}/></Link></div>
   {testimonials.items.length?<div className="sx-review-grid">{testimonials.items.slice(0,3).map(item=><article key={item.id}><span aria-label={item.rating+" dari 5 bintang"}>{"★".repeat(item.rating)}<i>{"★".repeat(5-item.rating)}</i></span><p>“{item.content}”</p><b>{item.customer_name}</b><small>{item.game} · {item.service}</small></article>)}</div>:<div className="sx-empty"><p>Belum ada ulasan. Sudah pernah memesan? Ceritakan pengalamanmu.</p><Link className="sx-btn" href="/testimoni">Tulis ulasan</Link></div>}
  </section>
  <section className="sx-close"><p>Masih ragu memilih paket? <b>Tanyakan dulu kepada admin.</b></p><div><span>Nimestar Family Creator</span><span>Two Forever Circle</span></div></section>
 </div>;
}
