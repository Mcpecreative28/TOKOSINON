import type {Metadata} from "next";
import {isGoogleConfigured} from "@/auth";
import {AdminGoogleLogin} from "@/components/admin-google-login";
export const metadata:Metadata={title:"Admin Login",robots:{index:false,follow:false}};
export default function AdminLogin(){
  return <main className="subpage admin-login"><div className="subpage-head"><p className="eyebrow">PANEL ADMIN / AKSES KHUSUS</p><h1>MASUK<br/><em>ADMIN.</em></h1><p>Masuk dengan akun Google yang sudah mendapat akses admin TOKOSINON. Jika tombol Google belum aktif, konfigurasi OAuth perlu dilengkapi.</p></div><AdminGoogleLogin configured={isGoogleConfigured}/><a className="admin-back-link" href="/">← KEMBALI KE WEBSITE</a></main>;
}
