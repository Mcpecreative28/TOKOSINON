"use client";
import {useMemo,useState} from "react";
import {MessageCircle,ArrowUpRight} from "lucide-react";
import {rupiah,type CatalogProduct} from "@/lib/catalog";
import {CustomSelect} from "@/components/custom-select";

export function OrderPanel({game,items,whatsappNumber="6288291390369"}:{game?:"Blood Strike"|"Echocalypse";items:CatalogProduct[];whatsappNumber?:string}) {
  const available=useMemo(()=>items.filter(p=>!game||p.game===game),[items,game]);
  const [slug,setSlug]=useState(available[0]?.slug??"");
  const [tierIndex,setTierIndex]=useState(0);
  const [pending,setPending]=useState(false);
  const [error,setError]=useState("");
  const wa=whatsappNumber.replace(/\D/g,"");
  const [orderCode]=useState(()=>"TS-"+Date.now().toString(36).slice(-6).toUpperCase());
  const product=available.find(p=>p.slug===slug)??available[0];
  if(!product||product.tiers.length===0) return <section className="order-panel"><p className="eyebrow">Layanan belum tersedia</p></section>;
  const selected=product.tiers[Math.min(tierIndex,product.tiers.length-1)];
  const finalPrice=selected.finalPrice??selected.price;
  const tierLabel=[selected.label,selected.seasonPhase].filter(Boolean).join(" / ");
  const fallbackMessage=encodeURIComponent([
    "Halo TOKOSINON, saya ingin memesan layanan.",
    "Kode: "+orderCode,
    "Game: "+product.game,
    "Layanan: "+product.name,
    "Paket: "+tierLabel,
    "Harga dasar: "+rupiah(selected.price),
    ...(selected.discountAmount?["Diskon: -"+rupiah(selected.discountAmount)]:[]),
    "Estimasi harga final: "+rupiah(finalPrice),
    "Mohon info proses selanjutnya."
  ].join("\n"));

  async function createOrder() {
    if(!product.id||!selected.id) {
      window.open("https://wa.me/"+wa+"?text="+fallbackMessage,"_blank","noopener,noreferrer");
      return;
    }
    const popup=window.open("about:blank","_blank");
    if(popup) popup.opener=null;
    setPending(true);
    setError("");
    try {
      const response=await fetch("/api/orders",{
        method:"POST",
        headers:{"content-type":"application/json"},
        body:JSON.stringify({productId:product.id,tierId:selected.id})
      });
      const result=await response.json();
      if(!response.ok) throw new Error(result.error??"Pesanan belum dapat dibuat.");
      const message=encodeURIComponent([
        "Halo TOKOSINON, saya ingin memesan layanan.",
        "Kode: "+result.orderCode,
        "Game: "+result.game,
        "Layanan: "+result.service,
        "Paket: "+result.tier,
        "Harga dasar: "+rupiah(result.baseAmount),
        ...(result.discountAmount?[result.discountLabel+": -"+rupiah(result.discountAmount)]:[]),
        "Estimasi harga final: "+rupiah(result.finalAmount),
        "Mohon info proses selanjutnya."
      ].join("\n"));
      const url="https://wa.me/"+wa+"?text="+message;
      if(popup) popup.location.href=url;
      else window.location.assign(url);
    } catch(e) {
      popup?.close();
      setError(e instanceof Error?e.message:"Terjadi kendala saat membuat pesanan.");
    } finally {
      setPending(false);
    }
  }

  return <section className="order-panel">
    <div className="order-top"><span className="eyebrow">PILIH PAKET</span><span className="live-dot">SIAP DIPESAN</span></div>
    <label>PILIH LAYANAN<CustomSelect ariaLabel="Pilih layanan" value={product.slug} onValueChange={next=>{setSlug(next);setTierIndex(0)}} options={available.map(p=>({value:p.slug,label:p.name}))}/></label>
    <label>PILIH PAKET<CustomSelect ariaLabel="Pilih paket" value={String(tierIndex)} onValueChange={next=>setTierIndex(Number(next))} options={product.tiers.map((t,i)=>({value:String(i),label:[t.label,t.seasonPhase].filter(Boolean).join(" / ")+" — "+rupiah(t.finalPrice??t.price)}))}/></label>
    <div className="price-total"><span>TOTAL SEMENTARA</span><strong>{rupiah(finalPrice)}</strong></div>
    {selected.discountAmount?<p className="discount-line">{selected.discountBadge??selected.discountName??"DISKON AKTIF"} · Hemat {rupiah(selected.discountAmount)}</p>:null}
    {product.id&&selected.id
      ? <button className="primary-button order-submit" type="button" disabled={pending} onClick={createOrder}><MessageCircle size={18}/>{pending?"Menyiapkan pesan...":"Lanjut ke WhatsApp"}<ArrowUpRight size={17}/></button>
      : <a className="primary-button order-submit" href={"https://wa.me/"+wa+"?text="+fallbackMessage} target="_blank" rel="noreferrer"><MessageCircle size={18}/> Lanjut ke WhatsApp <ArrowUpRight size={17}/></a>}
    {error?<p className="order-error" role="alert">{error}</p>:null}
    <small>Admin akan memastikan harga dan ketersediaan sebelum pesanan dikerjakan. Pembayaran dibicarakan langsung melalui WhatsApp.</small>
  </section>;
}
