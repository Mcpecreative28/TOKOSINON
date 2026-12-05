import type {Metadata} from "next";
import "./globals.css";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {AnalyticsTracker} from "@/components/analytics-tracker";
import {PageTransition} from "@/components/page-transition";
import {getSiteSettings} from "@/lib/settings-data";

export const dynamic="force-dynamic";
export const runtime="nodejs";
export const metadata:Metadata={
  title:{default:"TOKOSINON — Jasa Game Online",template:"%s | TOKOSINON"},
  description:"Jasa game Blood Strike dan Echocalypse. Pilih layanan, lihat harga, dan pesan langsung melalui WhatsApp.",
  robots:{index:true,follow:true}
};

export default async function RootLayout({children}:{children:React.ReactNode}) {
  const settings=await getSiteSettings();
  return <html lang="id" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`try{const t=localStorage.getItem("tokosinon-theme");document.documentElement.dataset.theme=t==="day"||t==="light"?"day":t==="night"||t==="dark"?"night":"system"}catch{document.documentElement.dataset.theme="system"}`}}/></head><body><SiteHeader whatsappNumber={settings.whatsappNumber}/><AnalyticsTracker/><PageTransition>{children}</PageTransition><SiteFooter/></body></html>;
}
