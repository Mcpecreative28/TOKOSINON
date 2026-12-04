import type {Metadata} from "next";
import {getSiteSettings} from "@/lib/settings-data";
export const metadata:Metadata={title:"Kontak"};
export const dynamic="force-dynamic";
export default async function Contact(){
  const settings=await getSiteSettings();
  return <main className="subpage"><div className="subpage-head"><p className="eyebrow">KONTAK / TOKOSINON</p><h1>HUBUNGI<br/><em>KAMI.</em></h1><p>Hubungi admin untuk bertanya atau mengonfirmasi pesanan.</p></div><div className="contact-list"><a href={"https://wa.me/"+settings.whatsappNumber.replace(/\D/g,"")}><span>WHATSAPP / PRIMARY</span><b>+{settings.whatsappNumber} ↗</b></a><a href={"mailto:"+settings.contactEmail}><span>EMAIL / SUPPORT</span><b>{settings.contactEmail} ↗</b></a><a href={settings.instagramUrl}><span>INSTAGRAM</span><b>INSTAGRAM ↗</b></a><a href={settings.tiktokUrl}><span>TIKTOK</span><b>TIKTOK ↗</b></a><a href={settings.youtubeUrl}><span>YOUTUBE</span><b>YOUTUBE ↗</b></a></div></main>;
}
