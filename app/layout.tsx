import type {Metadata} from "next";
import "./globals.css";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {AnalyticsTracker} from "@/components/analytics-tracker";
import {getSiteSettings} from "@/lib/settings-data";

export const dynamic="force-dynamic";
export const runtime="nodejs";
export const metadata:Metadata={
  title:{default:"TOKOSINON — Arsip Kontrak Operasi",template:"%s | TOKOSINON"},
  description:"Layanan bantuan game Blood Strike dan Echocalypse. Kontrak jelas, harga transparan, komunikasi langsung.",
  robots:{index:true,follow:true}
};

export default async function RootLayout({children}:{children:React.ReactNode}) {
  const settings=await getSiteSettings();
  return <html lang="id"><body><SiteHeader whatsappNumber={settings.whatsappNumber}/><AnalyticsTracker/>{children}<SiteFooter/></body></html>;
}
