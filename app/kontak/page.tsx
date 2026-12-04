import type {Metadata} from "next";
import {getSiteSettings} from "@/lib/settings-data";
export const metadata:Metadata={title:"Kontak"};
export const dynamic="force-dynamic";
export default async function Contact(){
  const settings=await getSiteSettings();
  return <main className="subpage"><div className="subpage-head"><p className="eyebrow">COMMUNICATION CHANNEL / 05</p><h1>OPEN A<br/><em>CHANNEL.</em></h1><p>Untuk pertanyaan, konfirmasi layanan, atau membuat kontrak baru.</p></div><div className="contact-list"><a href={"https://wa.me/"+settings.whatsappNumber.replace(/\D/g,"")}><span>WHATSAPP / PRIMARY</span><b>+{settings.whatsappNumber} ↗</b></a><a href={"mailto:"+settings.contactEmail}><span>EMAIL / SUPPORT</span><b>{settings.contactEmail} ↗</b></a><a href={settings.instagramUrl}><span>INSTAGRAM</span><b>INSTAGRAM ↗</b></a><a href={settings.tiktokUrl}><span>TIKTOK</span><b>TIKTOK ↗</b></a><a href={settings.youtubeUrl}><span>YOUTUBE</span><b>YOUTUBE ↗</b></a></div></main>;
}
