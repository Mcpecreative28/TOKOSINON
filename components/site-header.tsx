"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Monitor, Moon, Sun, X } from "lucide-react";

const links = [["Blood Strike", "/blood-strike"], ["Echocalypse", "/echocalypse"], ["Testimoni", "/testimoni"], ["FAQ", "/faq"], ["Kontak", "/kontak"]] as const;
type ThemeChoice = "light" | "dark" | "system";

function BrandMark() {
  return <svg className="brand-symbol" viewBox="0 0 48 48" role="img" aria-label="TOKOSINON">
    <path d="M7 7h34v34H7z" fill="none" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M14 14h20v5H27v15h-6V19h-7z" fill="currentColor"/>
    <path d="m28 25 7 9h-7l-7-9z" fill="#238DB8"/>
    <path d="M4 12V4h8M36 4h8v8M44 36v8h-8M12 44H4v-8" fill="none" stroke="#238DB8" strokeWidth="1.5"/>
  </svg>;
}

const themeOptions: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Terang", icon: Sun },
  { value: "dark", label: "Gelap", icon: Moon },
  { value: "system", label: "Sistem", icon: Monitor },
];

function applyTheme(theme: ThemeChoice) {
  document.documentElement.dataset.theme = theme === "light" ? "day" : theme === "dark" ? "night" : "system";
}

export function SiteHeader({whatsappNumber="6288291390369"}:{whatsappNumber?:string}) {
  const [open,setOpen] = useState(false);
  const [theme,setTheme] = useState<ThemeChoice>("system");
  const [themeMenuOpen,setThemeMenuOpen] = useState(false);
  const themePickerRef = useRef<HTMLDivElement>(null);
  const themeTriggerRef = useRef<HTMLButtonElement>(null);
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

  useEffect(() => {
    if (!themeMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setThemeMenuOpen(false); themeTriggerRef.current?.focus(); }
    };
    window.addEventListener("keydown",closeOnEscape);
    return () => window.removeEventListener("keydown",closeOnEscape);
  },[themeMenuOpen]);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (themePickerRef.current && !themePickerRef.current.contains(event.target as Node)) setThemeMenuOpen(false);
    };
    document.addEventListener("pointerdown",closeOnOutside);
    return () => document.removeEventListener("pointerdown",closeOnOutside);
  },[themeMenuOpen]);

  function chooseTheme(next: ThemeChoice) {
    setTheme(next);
    applyTheme(next);
    window.localStorage.setItem("tokosinon-theme",next);
    setThemeMenuOpen(false);
  }

  const currentTheme = themeOptions.find(option => option.value === theme) ?? themeOptions[2];
  const ThemeIcon = currentTheme.icon;

  return <header className="site-header">
    <Link href="/" className="brand" aria-label="TOKOSINON — Beranda"><BrandMark/><span className="brand-wordmark">TOKOSINON<small>JASA GAME <i/> INDONESIA</small></span></Link>
    <div className="clock"><i/> WIB <time>{clock}</time></div>
    <nav className={open ? "nav-links is-open" : "nav-links"} aria-label="Navigasi utama">
      {links.map(([label,url],index)=><Link key={url} href={url} onClick={()=>setOpen(false)}><span className="nav-index">0{index+1}</span>{label}</Link>)}
    </nav>
    <div className="header-actions">
      <div className="theme-picker" ref={themePickerRef}>
        <button className="theme-trigger" type="button" onClick={()=>setThemeMenuOpen(value=>!value)} aria-label={"Tema: "+currentTheme.label} aria-haspopup="true" aria-expanded={themeMenuOpen} ref={themeTriggerRef}>
          <ThemeIcon size={17}/><span>{currentTheme.label}</span><ChevronDown size={13}/>
        </button>
        {themeMenuOpen?<div className="theme-menu" role="group" aria-label="Pilih tema">
          {themeOptions.map(option=>{const Icon=option.icon;return <button key={option.value} type="button" aria-pressed={theme===option.value} className={theme===option.value?"theme-option is-selected":"theme-option"} onClick={()=>chooseTheme(option.value)}><Icon size={16}/><span>{option.label}</span>{theme===option.value?<span className="theme-check" aria-hidden="true">✓</span>:null}</button>;})}
        </div>:null}
      </div>
      <a className="header-order" href={"https://wa.me/"+whatsappNumber.replace(/\D/g,"")}><span>PESAN SEKARANG</span><b>↗</b></a>
      <button className="icon-button mobile-menu" type="button" onClick={()=>setOpen(!open)} aria-label={open?"Tutup menu":"Buka menu"} aria-expanded={open}>{open?<X size={19}/>:<Menu size={19}/>}</button>
    </div>
  </header>;
}
