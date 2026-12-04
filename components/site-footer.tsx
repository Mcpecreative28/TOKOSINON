import Link from "next/link";

function FooterMark() {
  return <svg className="footer-symbol" viewBox="0 0 48 48" role="img" aria-label="TOKOSINON">
    <path d="M7 7h34v34H7z" fill="none" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M14 14h20v5H27v15h-6V19h-7z" fill="currentColor"/>
    <path d="m28 25 7 9h-7l-7-9z" fill="#238DB8"/>
    <path d="M4 12V4h8M36 4h8v8M44 36v8h-8M12 44H4v-8" fill="none" stroke="#238DB8" strokeWidth="1.5"/>
  </svg>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div><FooterMark/><p>ARSIP KONTRAK OPERASI DIGITAL<br/>INDEPENDENT GAME SERVICE / INDONESIA</p></div>
    <div className="footer-links">
      <Link href="/faq">FAQ</Link><Link href="/kontak">Kontak</Link>
      <a href="https://www.youtube.com/@tokosinon">YouTube</a>
      <a href="https://www.tiktok.com/@kaww_shino">TikTok</a>
      <a href="https://www.instagram.com/tokosinon.id">Instagram</a>
    </div>
    <small>© TOKOSINON. ALL CONTRACTS SUBJECT TO AVAILABILITY.</small>
  </footer>;
}