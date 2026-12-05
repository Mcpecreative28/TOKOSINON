import type {Metadata} from "next";
import {ArrowUpRight, Instagram, Mail, MessageCircle, Music2, Youtube} from "lucide-react";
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
  return <main className="subpage subpage-contact contact-redesign">
    <div className="subpage-ambient" aria-hidden="true"><span/><span/><i/></div>
    <div className="subpage-head contact-hero">
      <p className="eyebrow"><i/> PUSAT BANTUAN / TOKOSINON</p>
      <h1>ADA YANG MAU<br/><em>DITANYAKAN?</em></h1>
      <p>Ada pertanyaan tentang layanan atau pesanan? Hubungi admin lewat salah satu kontak berikut.</p>
      <div className="contact-hero-orbit" aria-hidden="true"><span>ONLINE</span><i/></div>
    </div>
    <section className="contact-section">
      <div className="contact-section-heading"><span className="eyebrow">01 / PILIH KANAL</span><h2>KAMI ADA <em>DI SINI.</em></h2></div>
      <div className="contact-grid">{contacts.map((item,index)=>{
        const Icon=item.icon;
        return <a className={item.primary?"contact-card contact-card-primary":"contact-card"} href={item.href} key={item.name} target={item.href.startsWith("http")?"_blank":undefined} rel={item.href.startsWith("http")?"noreferrer":undefined}>
          <span className="contact-card-top"><span>0{index+1} / {item.name.toUpperCase()}</span><Icon size={21} strokeWidth={1.6}/></span>
          <span className="contact-card-title">{item.name}</span>
          <span className="contact-card-detail">{item.detail}</span>
          <span className="contact-card-action">{item.value}<ArrowUpRight size={17}/></span>
        </a>;
      })}</div>
      <p className="contact-footnote"><span/> Admin membalas pesan sesuai antrean.</p>
    </section>
  </main>;
}
