import type {Metadata} from "next";
import "./globals.css";
import "./refresh.css";
import "./ui.css";
import "./store.css";
import "./sx-shell.css";
import "./sx-glass.css";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {AnalyticsTracker} from "@/components/analytics-tracker";
import {PageTransition} from "@/components/page-transition";
import {getSiteSettings} from "@/lib/settings-data";
import {auth} from "@/auth";

export const dynamic="force-dynamic";
export const runtime="nodejs";
export const metadata:Metadata={
  title:{default:"TOKOSINON — Jasa Game Online",template:"%s | TOKOSINON"},
  description:"Lihat layanan Blood Strike dan Echocalypse, bandingkan harga paket, lalu pesan lewat WhatsApp.",
  robots:{index:true,follow:true}
};

export default async function RootLayout({children}:{children:React.ReactNode}) {
  const [settings,session]=await Promise.all([getSiteSettings(),auth()]);
  return <html lang="id" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`try{const t=localStorage.getItem("tokosinon-theme");document.documentElement.dataset.theme=t==="day"||t==="light"?"day":t==="night"||t==="dark"?"night":"system"}catch{document.documentElement.dataset.theme="system"}`}}/></head><body><SiteHeader whatsappNumber={settings.whatsappNumber} userRole={session?.user?.role==="admin"||session?.user?.role==="editor"?session.user.role:null}/><AnalyticsTracker/><PageTransition>{children}</PageTransition><SiteFooter/></body></html>;
}
