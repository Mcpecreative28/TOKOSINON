import Link from "next/link";
import {rupiah} from "@/lib/catalog";
import {getCatalog} from "@/lib/catalog-data";
import {getSiteSettings} from "@/lib/settings-data";
import {getPublicTestimonials} from "@/lib/testimonials-data";
import {OrderPanel} from "@/components/order-panel";
import "./home.css";

export const dynamic="force-dynamic";
export const runtime="nodejs";

const games=[{name:"Blood Strike",href:"/blood-strike",tag:"Battle Royale",tone:"bs"},{name:"Echocalypse",href:"/echocalypse",tag:"Strategi RPG",tone:"ec"}];

export default async function Home(){
 const [catalog,settings,testimonials]=await Promise.all([getCatalog(),getSiteSettings(),getPublicTestimonials()]);
 const art=(url?:string|null)=>url?{backgroundImage:`url("${url}")`}:undefined;
 return <main className="tk">
  <section className="tk-banner">
   <h1>Joki &amp; jasa game, tinggal pilih</h1>
   <p>Harga terlihat di awal. Pesanan dilanjutkan lewat WhatsApp.</p>
   <a className="tk-btn" href="#pesan">Pesan sekarang</a>
  </section>
  <h2>Pilih game</h2>
  <div className="tk-games">{games.map(g=>{const list=catalog.filter(i=>i.game===g.name);return <Link key={g.href} href={g.href} className={"tk-game "+g.tone} style={art(list.find(i=>i.imageUrl)?.imageUrl)}>
   <span><small>{g.tag}</small><b>{g.name}</b><em>{list.length} layanan</em></span></Link>})}</div>
  <h2>Paket tersedia</h2>
  <div className="tk-grid">{catalog.map(item=>{const prices=item.tiers.map(t=>t.finalPrice??t.price);const off=item.tiers.some(t=>t.discountAmount);return <Link key={item.id??item.slug} className="tk-card" href={item.game==="Blood Strike"?"/blood-strike":"/echocalypse"}>
   <div className={"tk-art "+(item.game==="Blood Strike"?"bs":"ec")} style={art(item.imageUrl)}>{off?<i>Diskon</i>:null}{item.imageUrl?null:<strong aria-hidden="true">{item.game==="Blood Strike"?"BS":"EC"}</strong>}</div>
   <div className="tk-info"><b>{item.name}</b><small>{item.game}</small>{prices.length?<span>Mulai {rupiah(Math.min(...prices))}</span>:null}</div></Link>})}</div>
  <section id="pesan" className="tk-order"><h2>Buat pesanan</h2><OrderPanel items={catalog} whatsappNumber={settings.whatsappNumber}/></section>
  <h2>Ulasan pelanggan</h2>
  {testimonials.items.length?<div className="tk-reviews">{testimonials.items.slice(0,3).map(r=><article key={r.id}><span>{"★".repeat(r.rating)}</span><p>{r.content}</p><b>{r.customer_name}</b></article>)}</div>:<p className="tk-empty">Belum ada ulasan. <Link href="/testimoni">Tulis yang pertama</Link></p>}
  <p className="tk-empty">Partner: Nimestar Family Creator, Two Forever Circle</p>
 </main>;
}
