import type {Metadata} from "next";
import {isGoogleConfigured} from "@/auth";
import {AdminGoogleLogin} from "@/components/admin-google-login";
export const metadata:Metadata={title:"Admin Login",robots:{index:false,follow:false}};
export default function AdminLogin(){
  return <main className="subpage admin-login"><div className="subpage-head"><p className="eyebrow">PANEL ADMIN / AKSES KHUSUS</p><h1>MASUK<br/><em>ADMIN.</em></h1><p>Masuk menggunakan akun Google yang sudah didaftarkan sebagai admin TOKOSINON.</p></div><AdminGoogleLogin configured={isGoogleConfigured}/><a className="admin-back-link" href="/">← KEMBALI KE WEBSITE</a></main>;
}
