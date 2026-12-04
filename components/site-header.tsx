"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const links = [["Blood Strike", "/blood-strike"], ["Echocalypse", "/echocalypse"], ["Testimoni", "/testimoni"], ["FAQ", "/faq"], ["Kontak", "/kontak"]] as const;

function BrandMark() {
  return <svg className="brand-symbol" viewBox="0 0 48 48" role="img" aria-label="TOKOSINON">
    <path d="M7 7h34v34H7z" fill="none" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M14 14h20v5H27v15h-6V19h-7z" fill="currentColor"/>
    <path d="m28 25 7 9h-7l-7-9z" fill="#D72638"/>
    <path d="M4 12V4h8M36 4h8v8M44 36v8h-8M12 44H4v-8" fill="none" stroke="#D72638" strokeWidth="1.5"/>
  </svg>;
}

function ThemeSwitch({theme, onToggle}: {theme:"day"|"night"; onToggle:()=>void}) {
  return <button className={"theme-toggle " + (theme === "day" ? "is-day" : "is-night")} type="button" onClick={onToggle}
    aria-label={theme === "day" ? "Beralih ke tema malam" : "Beralih ke tema siang"} aria-pressed={theme === "day"}>
    <span className="theme-orbit" aria-hidden="true">
      <svg className="celestial sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1.8v2.1m0 16.2v2.1M1.8 12h2.1m16.2 0h2.1M4.8 4.8l1.5 1.5m11.4 11.4 1.5 1.5m0-14.4-1.5 1.5M6.3 17.7l-1.5 1.5"/></svg>
      <svg className="celestial moon" viewBox="0 0 24 24"><path d="M19.7 15.1A8.4 8.4 0 0 1 8.9 4.3 8.5 8.5 0 1 0 19.7 15.1Z"/><path d="m17.5 4 .5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"/></svg>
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
    <Link href="/" className="brand" aria-label="TOKOSINON — Beranda"><BrandMark/><span className="brand-wordmark">TOKOSINON<small>CONTRACT ARCHIVE <i/> ID-01</small></span></Link>
    <div className="clock"><i/> WIB <time>{clock}</time></div>
    <nav className={open ? "nav-links is-open" : "nav-links"} aria-label="Navigasi utama">
      {links.map(([label,url],index)=><Link key={url} href={url} onClick={()=>setOpen(false)}><span className="nav-index">0{index+1}</span>{label}</Link>)}
    </nav>
    <div className="header-actions">
      <ThemeSwitch theme={theme} onToggle={toggleTheme}/>
      <a className="header-order" href={"https://wa.me/"+whatsappNumber.replace(/\\D/g,"")}><span>BUAT KONTRAK</span><b>↗</b></a>
      <button className="icon-button mobile-menu" type="button" onClick={()=>setOpen(!open)} aria-label={open?"Tutup menu":"Buka menu"} aria-expanded={open}>{open?<X size={19}/>:<Menu size={19}/>}</button>
    </div>
  </header>;
}