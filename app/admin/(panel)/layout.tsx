import Link from "next/link";
import {auth} from "@/auth";
import {redirect} from "next/navigation";

export default async function AdminLayout({children}:{children:React.ReactNode}) {
  const session=await auth();
  if(!session?.user) redirect("/admin/login");
  if(!["admin","editor"].includes(session.user.role)) redirect("/");
  return <div className="admin-shell"><nav className="admin-nav"><Link href="/admin">OVERVIEW</Link><Link href="/admin/produk">PRODUCTS</Link><Link href="/admin/diskon">DISCOUNTS</Link><Link href="/admin/testimoni">REVIEWS</Link><Link href="/admin/pengaturan">SETTINGS</Link><Link href="/admin/analitik">ANALYTICS</Link><span>{session.user.role.toUpperCase()}</span></nav>{children}</div>;
}
