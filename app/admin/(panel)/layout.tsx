import Link from "next/link";
import {auth} from "@/auth";
import {redirect} from "next/navigation";

export default async function AdminLayout({children}:{children:React.ReactNode}) {
  const session=await auth();
  if(!session?.user) redirect("/admin/login");
  if(!["admin","editor"].includes(session.user.role)) redirect("/");
  return <div className="admin-shell"><nav className="admin-nav" aria-label="Admin navigation">
    <Link href="/admin">DASHBOARD</Link>
    <Link href="/admin/order">PESANAN</Link>
    <Link href="/admin/produk">LAYANAN & HARGA</Link>
    <Link href="/admin/diskon">DISKON</Link>
    <Link href="/admin/testimoni">ULASAN</Link>
    {session.user.role==="admin"?<Link href="/admin/pengumuman">PENGUMUMAN</Link>:null}
    <Link href="/admin/analitik">STATISTIK</Link>
    <Link href="/admin/pengaturan">PENGATURAN</Link>
    <span>{session.user.role.toUpperCase()}</span>
  </nav>{children}</div>;
}
