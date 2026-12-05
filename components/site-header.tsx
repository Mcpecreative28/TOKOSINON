"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {Menu,Monitor,Moon,Sun,X,ArrowUpRight} from "lucide-react";
import {MailboxControl} from "@/components/mailbox-control";
const links=[["Blood Strike","/blood-strike"],["Echocalypse","/echocalypse"],["Testimoni","/testimoni"],["Pesanan","/pesanan"],["FAQ","/faq"],["Kontak","/kontak"]] as const;
type ThemeChoice="light"|"dark"|"system";
const themeOptions=[{value:"light" as const,label:"Tema terang",icon:Sun},{value:"dark" as const,label:"Tema gelap",icon:Moon},{value:"system" as const,label:"Ikuti perangkat",icon:Monitor}];
function BrandMark(){return <svg className="brand-symbol" viewBox="0 0 48 48" role="img" aria-label="TOKOSINON"><path d="M7 7h34v34H7z" fill="none" stroke="currentColor" strokeWidth="1.4"/><path d="M14 14h20v5H27v15h-6V19h-7z" fill="currentColor"/><path d="m28 25 7 9h-7l-7-9z" fill="#238DB8"/><path d="M4 12V4h8M36 4h8v8M44 36v8h-8M12 44H4v-8" fill="none" stroke="#238DB8" strokeWidth="1.5"/></svg>}
function applyTheme(theme:ThemeChoice){document.documentElement.dataset.theme=theme==="light"?"day":theme==="dark"?"night":"system";}
export function SiteHeader({whatsappNumber="6288291390369"}:{whatsappNumber?:string}){
 const [open,setOpen]=useState(false),[theme,setTheme]=useState<ThemeChoice>("system");
 const pathname=usePathname();
 useEffect(()=>{const saved=window.localStorage.getItem("tokosinon-theme");const initial:ThemeChoice=saved==="day"||saved==="light"?"light":saved==="night"||saved==="dark"?"dark":"system";setTheme(initial);applyTheme(initial);},[]);
 useEffect(()=>{setOpen(false);},[pathname]);
 function chooseTheme(next:ThemeChoice){setTheme(next);applyTheme(next);window.localStorage.setItem("tokosinon-theme",next);}
 const wa="https://wa.me/"+whatsappNumber.replace(/\D/g,"");
 return <header className="site-header">
  <Link href="/" className="brand" aria-label="TOKOSINON — Beranda"><BrandMark/><span className="brand-wordmark">TOKOSINON<small>JASA GAME <i/> INDONESIA</small></span></Link>
  <nav id="primary-navigation" className={open?"nav-links is-open":"nav-links"} aria-label="Navigasi utama">
   <div className="nav-link-list">{links.map(([label,url],index)=>{const active=pathname===url;return <Link key={url} href={url} aria-current={active?"page":undefined} className={active?"is-active":undefined}><span className="nav-index">{String(index+1).padStart(2,"0")}</span>{label}</Link>;})}</div>
   <a className="nav-mobile-order" href={wa} target="_blank" rel="noreferrer">Chat admin <ArrowUpRight size={16}/></a>
  </nav>
  <div className="header-actions">
   <div className="theme-switch" role="group" aria-label="Tema tampilan" data-active={theme}>{themeOptions.map(option=>{const Icon=option.icon;return <button key={option.value} type="button" className={theme===option.value?"theme-choice is-active":"theme-choice"} aria-label={option.label} title={option.label} aria-pressed={theme===option.value} onClick={()=>chooseTheme(option.value)}><Icon size={16} strokeWidth={1.8}/></button>;})}</div>
   <MailboxControl/>
   <a className="header-order" href={wa} target="_blank" rel="noreferrer"><span>Chat admin</span><ArrowUpRight size={16}/></a>
   <button className="icon-button mobile-menu" type="button" onClick={()=>setOpen(v=>!v)} aria-label={open?"Tutup menu":"Buka menu"} aria-expanded={open} aria-controls="primary-navigation">{open?<X size={19}/>:<Menu size={19}/>}</button>
  </div>
 </header>;
}
