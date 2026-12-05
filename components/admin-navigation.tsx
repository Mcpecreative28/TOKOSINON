"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {ArrowUpRight,LayoutDashboard} from "lucide-react";

const items=[
 {label:"Dashboard",href:"/admin"},
 {label:"Pesanan",href:"/admin/order"},
 {label:"Layanan & harga",href:"/admin/produk"},
 {label:"Diskon",href:"/admin/diskon"},
 {label:"Ulasan",href:"/admin/testimoni"},
 {label:"Pengumuman",href:"/admin/pengumuman",adminOnly:true},
 {label:"Statistik",href:"/admin/analitik"},
 {label:"Pengaturan",href:"/admin/pengaturan"}
];

export function AdminNavigation({role}:{role:"admin"|"editor"}){
 const pathname=usePathname();
 return <header className="admin-navigation">
  <Link href="/admin" className="admin-navigation-brand" aria-label="Dashboard TOKOSINON"><LayoutDashboard size={18}/><span>TOKOSINON<small>PANEL ADMIN</small></span></Link>
  <nav aria-label="Navigasi admin" className="admin-navigation-links">
   {items.filter(item=>!item.adminOnly||role==="admin").map(item=>{
    const active=pathname===item.href;
    return <Link key={item.href} href={item.href} aria-current={active?"page":undefined} className={active?"is-active":undefined}>{item.label}</Link>;
   })}
  </nav>
  <span className="admin-role">{role==="admin"?"ADMIN":"EDITOR"}</span>
  <Link href="/" className="admin-view-site">Lihat situs <ArrowUpRight size={14}/></Link>
 </header>;
}
