import Link from "next/link";
import {BrandMark} from "@/components/site-header";

export function SiteFooter() {
  return <footer className="sx-footer">
    <div className="sx-footer-grid">
      <div className="sx-footer-brand"><BrandMark className="sx-mark"/><b>TOKOSINON</b><p>Layanan game Indonesia. Harga tampil di awal, pesanan dikonfirmasi admin lewat WhatsApp.</p></div>
      <div><h3>Halaman</h3><Link href="/blood-strike">Blood Strike</Link><Link href="/echocalypse">Echocalypse</Link><Link href="/testimoni">Testimoni</Link><Link href="/pesanan">Pesanan</Link></div>
      <div><h3>Bantuan</h3><Link href="/faq">FAQ</Link><Link href="/kontak">Kontak</Link></div>
      <div><h3>Sosial</h3><a href="https://www.youtube.com/@tokosinon">YouTube</a><a href="https://www.tiktok.com/@kaww_shino">TikTok</a><a href="https://www.instagram.com/tokosinon.id">Instagram</a></div>
    </div>
    <small>© TOKOSINON</small>
  </footer>;
}
