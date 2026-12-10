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

export function BrandMark({className="sx-mark"}:{className?:string}) {
  return <svg className={className} viewBox="0 0 48 48" role="img" aria-label="TOKOSINON">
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

  return <header className="sx-header">
    <div className="sx-header-bar">
      <Link href="/" className="sx-brand" aria-label="TOKOSINON — Beranda"><BrandMark/><span>TOKOSINON<small>Jasa game Indonesia</small></span></Link>
      <nav id="primary-navigation" className={open ? "sx-nav is-open" : "sx-nav"} aria-label="Navigasi utama">
        {links.map(([label,url])=><Link key={url} href={url} onClick={()=>setOpen(false)}>{label}</Link>)}
        {userRole && <Link href="/admin" onClick={()=>setOpen(false)}>Dashboard</Link>}
      </nav>
      <div className="sx-tools">
        <span className="sx-clock" aria-label="Waktu WIB">WIB <time>{clock}</time></span>
        <div className="sx-theme" role="group" aria-label="Tema tampilan">
          {themeOptions.map(option=>{const Icon=option.icon;return <button key={option.value} type="button" className={theme===option.value?"is-active":undefined} aria-label={option.label} title={option.label} aria-pressed={theme===option.value} onClick={()=>chooseTheme(option.value)}><Icon size={16} strokeWidth={1.8}/></button>;})}
        </div>
        <MailboxControl/>
        <a className="sx-cta" href={"https://wa.me/"+whatsappNumber.replace(/\D/g,"")}>Pesan</a>
        <button className="sx-burger" type="button" onClick={()=>setOpen(!open)} aria-label={open?"Tutup menu":"Buka menu"} aria-expanded={open} aria-controls="primary-navigation">{open?<X size={20}/>:<Menu size={20}/>}</button>
      </div>
    </div>
  </header>;
}
