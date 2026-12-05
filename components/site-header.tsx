"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Monitor, Moon, Sun, X } from "lucide-react";
import {MailboxControl} from "@/components/mailbox-control";

const links = [["Blood Strike", "/blood-strike"], ["Echocalypse", "/echocalypse"], ["Testimoni", "/testimoni"], ["Pesanan", "/pesanan"], ["FAQ", "/faq"], ["Kontak", "/kontak"]] as const;
type ThemeChoice = "light" | "dark" | "system";
const themeOptions = [
  { value: "light" as const, label: "Tema terang", icon: Sun },
  { value: "dark" as const, label: "Tema gelap", icon: Moon },
  { value: "system" as const, label: "Ikuti perangkat", icon: Monitor },
];

function BrandMark() {
  return <svg className="brand-symbol" viewBox="0 0 48 48" role="img" aria-label="TOKOSINON">
    <path d="M7 7h34v34H7z" fill="none" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M14 14h20v5H27v15h-6V19h-7z" fill="currentColor"/>
    <path d="m28 25 7 9h-7l-7-9z" fill="#238DB8"/>
    <path d="M4 12V4h8M36 4h8v8M44 36v8h-8M12 44H4v-8" fill="none" stroke="#238DB8" strokeWidth="1.5"/>
  </svg>;
}

function applyTheme(theme: ThemeChoice) {
  document.documentElement.dataset.theme = theme === "light" ? "day" : theme === "dark" ? "night" : "system";
}

export function SiteHeader({whatsappNumber="6288291390369",userRole=null}:{whatsappNumber?:string;userRole?:"admin"|"editor"|null}) {
  const [open,setOpen] = useState(false);
  const [theme,setTheme] = useState<ThemeChoice>("system");
  const [clock,setClock] = useState("--:--");

  useEffect(() => {
    const saved = window.localStorage.getItem("tokosinon-theme");
    const initial: ThemeChoice = saved === "day" || saved === "light" ? "light" : saved === "night" || saved === "dark" ? "dark" : "system";
    setTheme(initial);
    applyTheme(initial);
  }, []);

  useEffect(() => {
    const tick = () => setClock(new Intl.DateTimeFormat("id-ID",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date()));
    tick();
    const timer = window.setInterval(tick,30000);
    return () => window.clearInterval(timer);
  }, []);

  function chooseTheme(next: ThemeChoice) {
    setTheme(next);
    applyTheme(next);
    window.localStorage.setItem("tokosinon-theme",next);
  }

  return <header className="site-header">
    <Link href="/" className="brand" aria-label="TOKOSINON — Beranda"><BrandMark/><span className="brand-wordmark">TOKOSINON<small>JASA GAME <i/> INDONESIA</small></span></Link>
    <div className="clock"><i/> WIB <time>{clock}</time></div>
    <nav id="primary-navigation" className={open ? "nav-links is-open" : "nav-links"} aria-label="Navigasi utama">
      {links.map(([label,url],index)=><Link key={url} href={url} onClick={()=>setOpen(false)}><span className="nav-index">0{index+1}</span>{label}</Link>)}
      {userRole && <Link href="/admin" onClick={()=>setOpen(false)}><span className="nav-index">AD</span>Dashboard</Link>}
    </nav>
    <div className="header-actions">
      <div className="theme-switch" role="group" aria-label="Tema tampilan" data-active={theme}>
        {themeOptions.map(option=>{const Icon=option.icon;return <button key={option.value} type="button" className={theme===option.value?"theme-choice is-active":"theme-choice"} aria-label={option.label} title={option.label} aria-pressed={theme===option.value} onClick={()=>chooseTheme(option.value)}><Icon size={16} strokeWidth={1.8}/></button>;})}
      </div>
      <MailboxControl/><a className="header-order" href={"https://wa.me/"+whatsappNumber.replace(/\D/g,"")}><span>PESAN SEKARANG</span><b>↗</b></a>
      <button className="icon-button mobile-menu" type="button" onClick={()=>setOpen(!open)} aria-label={open?"Tutup menu":"Buka menu"} aria-expanded={open} aria-controls="primary-navigation">{open?<X size={19}/>:<Menu size={19}/>}</button>
    </div>
  </header>;
}
