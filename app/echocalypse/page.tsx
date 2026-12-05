import type {Metadata} from "next";
import {OrderPanel} from "@/components/order-panel";
import {getCatalog} from "@/lib/catalog-data";
import {getSiteSettings} from "@/lib/settings-data";
import {rupiah} from "@/lib/catalog";
export const metadata:Metadata={title:"Echocalypse — Layanan"};
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export default async function Echocalypse() {
  const [catalog,settings] = await Promise.all([getCatalog(),getSiteSettings()]);
  const items = catalog.filter(p=>p.game==="Echocalypse");
  return <main className="subpage service-page service-echo"><div className="subpage-head"><p className="eyebrow">ECHOCALYPSE · LAYANAN</p>{items.find(item=>item.imageUrl)?.imageUrl?<div className="service-game-thumbnail"><img src={items.find(item=>item.imageUrl)!.imageUrl!} alt="Thumbnail Echocalypse"/></div>:null}<h1>ECHO-<br/><em>CALYPSE.</em></h1><p>Pilih layanan sesuai server Original atau SEA. Periksa paket yang tersedia sebelum melanjutkan pesanan.</p></div><div className="subpage-layout"><div>{items.map((p,i)=><article className="service-entry" key={p.id??p.slug}><span>0{i+1} / REGION {p.region?.toUpperCase()??"MONTHLY"}</span><h2>{p.name}</h2><p>{p.description}</p>{p.tiers.map((t,j)=><div className="tier-line" key={t.id??t.label+"-"+j}><span>{t.label}</span><b>{rupiah(t.finalPrice??t.price)}{t.discountAmount ? <del>{rupiah(t.price)}</del> : null}</b></div>)}</article>)}</div><OrderPanel game="Echocalypse" items={items} whatsappNumber={settings.whatsappNumber}/></div></main>;
}