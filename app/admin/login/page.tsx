import type {Metadata} from "next";
import {isGoogleConfigured} from "@/auth";
import {AdminGoogleLogin} from "@/components/admin-google-login";
export const metadata:Metadata={title:"Admin Login",robots:{index:false,follow:false}};
export default function AdminLogin(){
  return <main className="subpage admin-login"><div className="subpage-head"><p className="eyebrow">RESTRICTED ACCESS / ADMINISTRATORS ONLY</p><h1>CONTROL<br/><em>ROOM.</em></h1><p>Akses khusus anggota tim TOKOSINON yang telah masuk daftar izin.</p></div><AdminGoogleLogin configured={isGoogleConfigured}/><a className="admin-back-link" href="/">← KEMBALI KE TOKOSINON</a></main>;
}
