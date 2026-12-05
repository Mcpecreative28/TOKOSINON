"use client";

import Link from "next/link";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {ArrowUpRight,Menu,Monitor,Moon,Sun,X} from "lucide-react";
import {MailboxControl} from "@/components/mailbox-control";

const links=[["Blood Strike","/blood-strike"],["Echocalypse","/echocalypse"],["Testimoni","/testimoni"],["Pesanan","/pesanan"],["FAQ","/faq"],["Kontak","/kontak"]] as const;
type ThemeChoice="light"|"dark"|"system";
const themeOptions=[{value:"light" as const,label:"Terang",icon:Sun},{value:"dark" as const,label:"Gelap",icon:Moon},{value:"system" as const,label:"Otomatis",icon:Monitor}];

function BrandMark(){return <svg className="brand-symbol" viewBox="0 0 48 48" role="img" aria-label="TOKOSINON"><path d="M7 7h34v34H7z" fill="none" stroke="currentColor" strokeWidth="1.4"/><path d="M14 14h20v5H27v15h-6V19h-7z" fill="currentColor"/><path d="m28 25 7 9h-7l-7-9z" fill="#238DB8"/><path d="M4 12V4h8M36 4h8v8M44 36v8h-8M12 44H4v-8" fill="none" stroke="#238DB8" strokeWidth="1.5"/></svg>}

function applyTheme(theme:ThemeChoice){document.documentElement.dataset.theme=theme==="light"?"day":theme==="dark"?"night":"system";}

function ThemeSwitch({theme,onChoose}:{theme:ThemeChoice;onChoose:(theme:ThemeChoice)=>void}){
 return <div className="theme-switch" role="group" aria-label="Tema tampilan" data-active={theme}>{themeOptions.map(option=>{const Icon=option.icon;return <button key={option.value} type="button" className={theme===option.value?"theme-choice is-active":"theme-choice"} aria-label={option.label} title={option.label} aria-pressed={theme===option.value} onClick={()=>onChoose(option.value)}><Icon size={16} strokeWidth={1.8}/></button>;})}</div>;
}

export function SiteHeader({whatsappNumber="6288291390369"}:{whatsappNumber?:string}){
 const [open,setOpen]=useState(false),[theme,setTheme]=useState<ThemeChoice>("system");
 const pathname=usePathname();
 useEffect(()=>{const saved=window.localStorage.getItem("tokosinon-theme");const initial:ThemeChoice=saved==="day"||saved==="light"?"light":saved==="night"||saved==="dark"?"dark":"system";setTheme(initial);applyTheme(initial);},[]);
 useEffect(()=>{setOpen(false);},[pathname]);
 useEffect(()=>{if(!open)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false);};window.addEventListener("keydown",closeOnEscape);return()=>{document.body.style.overflow=previous;window.removeEventListener("keydown",closeOnEscape);};},[open]);
 function chooseTheme(next:ThemeChoice){setTheme(next);applyTheme(next);window.localStorage.setItem("tokosinon-theme",next);}
 const wa="https://wa.me/"+whatsappNumber.replace(/\\D/g,"");
 return <header className={open?"site-header menu-open":"site-header"}>
  <Link href="/" className="brand" aria-label="TOKOSINON — Beranda"><BrandMark/><span className="brand-wordmark">TOKOSINON<small>JASA GAME <i/> INDONESIA</small></span></Link>
  <button className="nav-scrim" type="button" aria-label="Tutup menu" tabIndex={open?0:-1} onClick={()=>setOpen(false)}/>
  <nav id="primary-navigation" className={open?"nav-links is-open":"nav-links"} aria-label="Navigasi utama" aria-hidden={!open && typeof window!=="undefined" && window.matchMedia("(max-width: 1080px)").matches}>
   <div className="nav-panel-heading"><span>MENU</span><strong>Jelajahi TOKOSINON</strong></div>
   <div className="nav-link-list">{links.map(([label,url],index)=>{const active=pathname===url;return <Link key={url} href={url} aria-current={active?"page":undefined} className={active?"is-active":undefined}><span className="nav-index">{String(index+1).padStart(2,"0")}</span><span>{label}</span><ArrowUpRight className="nav-link-arrow" size={17}/></Link>;})}</div>
   <div className="nav-panel-bottom"><div className="nav-theme-label">TAMPILAN</div><ThemeSwitch theme={theme} onChoose={chooseTheme}/><a className="nav-mobile-order" href={wa} target="_blank" rel="noreferrer">Chat admin <ArrowUpRight size={17}/></a></div>
  </nav>
  <div className="header-actions">
   <div className="desktop-theme"><ThemeSwitch theme={theme} onChoose={chooseTheme}/></div>
   <MailboxControl/>
   <a className="header-order" href={wa} target="_blank" rel="noreferrer"><span>Chat admin</span><ArrowUpRight size={16}/></a>
   <button className="icon-button mobile-menu" type="button" onClick={()=>setOpen(v=>!v)} aria-label={open?"Tutup menu":"Buka menu"} aria-expanded={open} aria-controls="primary-navigation">{open?<X size={20}/>:<Menu size={20}/>}</button>
  </div>
 </header>;
}
