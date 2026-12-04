"use client";
import {useMemo,useState} from "react";
import {MessageCircle,ArrowUpRight} from "lucide-react";
import {rupiah,type CatalogProduct} from "@/lib/catalog";

export function OrderPanel({game,items}:{game?:"Blood Strike"|"Echocalypse";items:CatalogProduct[]}) {
  const available = useMemo(()=>items.filter(p=>!game||p.game===game),[items,game]);
  const [slug,setSlug] = useState(available[0]?.slug ?? "");
  const [tierIndex,setTierIndex] = useState(0);
  const product = available.find(p=>p.slug===slug) ?? available[0];
  if (!product || product.tiers.length===0) return <section className="order-panel"><p className="eyebrow">KONTRAK BELUM TERSEDIA</p></section>;
  const selected = product.tiers[Math.min(tierIndex,product.tiers.length-1)];
  const finalPrice = selected.finalPrice ?? selected.price;
  const tierLabel = [selected.label,selected.seasonPhase].filter(Boolean).join(" / ");
  const orderCode = "TS-" + (typeof crypto!=="undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0,6).toUpperCase() : Date.now().toString(36).slice(-6).toUpperCase());
  const message = encodeURIComponent([
    "Halo TOKOSINON, saya ingin membuat kontrak order.",
    "Kode: "+orderCode,
    "Game: "+product.game,
    "Layanan: "+product.name,
    "Paket: "+tierLabel,
    "Harga dasar: "+rupiah(selected.price),
    ...(selected.discountAmount ? ["Diskon: -"+rupiah(selected.discountAmount)] : []),
    "Estimasi harga final: "+rupiah(finalPrice),
    "Mohon info proses selanjutnya."
  ].join("\n"));
  return <section className="order-panel">
    <div className="order-top"><span className="eyebrow">01 / FORMULIR KONTRAK</span><span className="live-dot">OPEN FOR REQUEST</span></div>
    <label>PILIH LAYANAN<select value={product.slug} onChange={e=>{setSlug(e.target.value);setTierIndex(0)}}>{available.map(p=><option key={p.id??p.slug} value={p.slug}>{p.name}</option>)}</select></label>
    <label>PILIH PAKET<select value={tierIndex} onChange={e=>setTierIndex(Number(e.target.value))}>{product.tiers.map((t,i)=><option key={t.id??t.label+"-"+i} value={i}>{[t.label,t.seasonPhase].filter(Boolean).join(" / ")} — {rupiah(t.finalPrice??t.price)}</option>)}</select></label>
    <div className="price-total"><span>ESTIMASI BIAYA</span><strong>{rupiah(finalPrice)}</strong></div>
    {selected.discountAmount ? <p className="discount-line">{selected.discountBadge??selected.discountName??"DISKON AKTIF"} · Hemat {rupiah(selected.discountAmount)}</p> : null}
    <a className="primary-button order-submit" href={"https://wa.me/6288291390369?text="+message} target="_blank" rel="noreferrer"><MessageCircle size={18}/> LANJUT KE WHATSAPP <ArrowUpRight size={17}/></a>
    <small>Harga final dan ketersediaan dikonfirmasi admin sebelum pengerjaan. Tidak ada pembayaran otomatis di website.</small>
  </section>;
}
