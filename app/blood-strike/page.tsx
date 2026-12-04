import type {Metadata} from "next";
import {OrderPanel} from "@/components/order-panel";
import {getCatalog} from "@/lib/catalog-data";
import {getSiteSettings} from "@/lib/settings-data";
import {rupiah} from "@/lib/catalog";
export const metadata:Metadata={title:"Blood Strike — Layanan"};
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export default async function BloodStrike() {
  const [catalog,settings] = await Promise.all([getCatalog(),getSiteSettings()]);
  const items = catalog.filter(p=>p.game==="Blood Strike");
  return <main className="subpage"><div className="subpage-head"><p className="eyebrow">LAYANAN GAME / 01</p><h1>BLOOD<br/><em>STRIKE.</em></h1><p>Layanan bantuan poin Battle Royale dan Star Squad Fight. Pilih paket yang sesuai kebutuhanmu.</p></div><div className="subpage-layout"><div>{items.map((p,i)=><article className="service-entry" key={p.id??p.slug}><span>0{i+1} / {p.slug.toUpperCase()}</span><h2>{p.name}</h2><p>{p.description}</p>{p.tiers.map((t,j)=><div className="tier-line" key={t.id??t.label+"-"+j}><span>{[t.label,t.seasonPhase].filter(Boolean).join(" / ")}</span><b>{rupiah(t.finalPrice??t.price)}{t.discountAmount ? <del>{rupiah(t.price)}</del> : null}</b></div>)}</article>)}</div><OrderPanel game="Blood Strike" items={items} whatsappNumber={settings.whatsappNumber}/></div></main>;
}