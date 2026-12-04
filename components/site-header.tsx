"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import {AudioToggle} from "@/components/audio-toggle";

const links = [["Blood Strike", "/blood-strike"], ["Echocalypse", "/echocalypse"], ["Testimoni", "/testimoni"], ["FAQ", "/faq"], ["Kontak", "/kontak"]] as const;

function BrandMark() {
  return <svg className="brand-symbol" viewBox="0 0 48 48" role="img" aria-label="TOKOSINON">
    <path d="M7 7h34v34H7z" fill="none" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M14 14h20v5H27v15h-6V19h-7z" fill="currentColor"/>
    <path d="m28 25 7 9h-7l-7-9z" fill="#238DB8"/>
    <path d="M4 12V4h8M36 4h8v8M44 36v8h-8M12 44H4v-8" fill="none" stroke="#238DB8" strokeWidth="1.5"/>
  </svg>;
}

function ThemeSwitch({theme, onToggle}: {theme:"day"|"night"; onToggle:()=>void}) {
  return <button className={"theme-toggle " + (theme === "day" ? "is-day" : "is-night")} type="button" onClick={onToggle}
    aria-label={theme === "day" ? "Beralih ke tema malam" : "Beralih ke tema siang"} aria-pressed={theme === "day"}>
    <span className="theme-scene" aria-hidden="true">
      <span className="scene-sky"/>
      <svg className="scene-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2.2M12 20.3v2.2M1.5 12h2.2M20.3 12h2.2M4.6 4.6l1.6 1.6m11.6 11.6 1.6 1.6m0-14.8-1.6 1.6M6.2 17.8l-1.6 1.6"/></svg>
      <svg className="scene-moon" viewBox="0 0 24 24"><path d="M19.4 15.1A8.4 8.4 0 0 1 8.9 4.6 8.5 8.5 0 1 0 19.4 15.1Z"/></svg>
      <span className="scene-star star-one"/><span className="scene-star star-two"/><span className="scene-star star-three"/>
      <span className="scene-hill"/>
    </span>
  </button>;
}

export function SiteHeader({whatsappNumber="6288291390369"}:{whatsappNumber?:string}) {
  const [open,setOpen] = useState(false);
  const [theme,setTheme] = useState<"day"|"night">("night");
  const [clock,setClock] = useState("--:--:--");
  useEffect(() => {
    const initial = window.localStorage.getItem("tokosinon-theme") === "day" ? "day" : "night";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);
  useEffect(() => {
    const tick = () => setClock(new Intl.DateTimeFormat("id-ID",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date()));
    tick();
    const timer = window.setInterval(tick,1000);
    return () => window.clearInterval(timer);
  }, []);
  function toggleTheme() {
    const next = theme === "night" ? "day" : "night";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("tokosinon-theme",next);
  }
  return <header className="site-header">
    <Link href="/" className="brand" aria-label="TOKOSINON — Beranda"><BrandMark/><span className="brand-wordmark">TOKOSINON<small>JASA GAME <i/> INDONESIA</small></span></Link>
    <div className="clock"><i/> WIB <time>{clock}</time></div>
    <nav className={open ? "nav-links is-open" : "nav-links"} aria-label="Navigasi utama">
      {links.map(([label,url],index)=><Link key={url} href={url} onClick={()=>setOpen(false)}><span className="nav-index">0{index+1}</span>{label}</Link>)}
    </nav>
    <div className="header-actions">
      <ThemeSwitch theme={theme} onToggle={toggleTheme}/>
      <AudioToggle/>
      <a className="header-order" href={"https://wa.me/"+whatsappNumber.replace(/\D/g,"")}><span>PESAN SEKARANG</span><b>↗</b></a>
      <button className="icon-button mobile-menu" type="button" onClick={()=>setOpen(!open)} aria-label={open?"Tutup menu":"Buka menu"} aria-expanded={open}>{open?<X size={19}/>:<Menu size={19}/>}</button>
    </div>
  </header>;
}