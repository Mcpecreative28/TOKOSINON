import type {Metadata} from "next";
import {ArrowUpRight, Instagram, Mail, MessageCircle, Music2, Youtube} from "lucide-react";
import "../home.css";
import "../sx-pages.css";
import {getSiteSettings} from "@/lib/settings-data";

export const metadata:Metadata={title:"Kontak"};
export const dynamic="force-dynamic";

export default async function Contact(){
  const settings=await getSiteSettings();
  const contacts=[
    {name:"WhatsApp",detail:"Pertanyaan dan pesanan",value:"+"+settings.whatsappNumber,href:"https://wa.me/"+settings.whatsappNumber.replace(/\D/g,""),icon:MessageCircle,primary:true},
    {name:"Email",detail:"Pertanyaan melalui email",value:settings.contactEmail,href:"mailto:"+settings.contactEmail,icon:Mail},
    {name:"Instagram",detail:"Info terbaru TOKOSINON",value:"Kunjungi Instagram",href:settings.instagramUrl,icon:Instagram},
    {name:"TikTok",detail:"Video singkat TOKOSINON",value:"Kunjungi TikTok",href:settings.tiktokUrl,icon:Music2},
    {name:"YouTube",detail:"Video dan kabar lainnya",value:"Kunjungi YouTube",href:settings.youtubeUrl,icon:Youtube}
  ].filter(item=>item.href);
  const [main,...rest]=contacts;
  return <div className="sx">
    <section className="sx-pagehead"><p className="sx-label">Pusat bantuan / TOKOSINON</p><h1>Ada yang mau<br/><span>ditanyakan?</span></h1><p className="sx-lede">Ada pertanyaan tentang layanan atau pesanan? Hubungi admin lewat salah satu kontak berikut. Admin membalas sesuai antrean.</p></section>
    <section className="sx-contact">
      {main&&<a className="sx-contact-main" href={main.href} target={main.href.startsWith("http")?"_blank":undefined} rel={main.href.startsWith("http")?"noreferrer":undefined}><small>{main.detail}</small><b>{main.name}</b><span>{main.value}<ArrowUpRight size={18}/></span></a>}
      <div className="sx-contact-list">{rest.map(item=>{const Icon=item.icon;return <a className="sx-contact-row" href={item.href} key={item.name} target={item.href.startsWith("http")?"_blank":undefined} rel={item.href.startsWith("http")?"noreferrer":undefined}><Icon size={22} strokeWidth={1.7}/><span><b>{item.name}</b><small>{item.detail}</small></span><ArrowUpRight size={18}/></a>})}</div>
    </section>
  </div>;
}
