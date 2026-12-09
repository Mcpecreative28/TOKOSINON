import type {Metadata} from "next";
import Link from "next/link";
import "../home.css";
import "../sx-pages.css";
export const metadata:Metadata={title:"FAQ"};
const groups:{id:string;title:string;items:[string,string][]}[]=[
 {id:"memesan",title:"Memesan",items:[
  ["Bagaimana cara memesan layanan?","Pilih game, tentukan layanan dan paket, lalu tekan tombol pesan via WhatsApp. Admin akan memeriksa detail pesanan dan mengonfirmasi langkah berikutnya."],
  ["Perlu membuat akun untuk memesan?","Tidak perlu. Pilih paket, lalu hubungi admin melalui WhatsApp."],
  ["Game apa saja yang dilayani?","Saat ini Blood Strike dan Echocalypse."],
  ["Apakah saya bisa memilih server atau region?","Untuk layanan Echocalypse, pilih paket sesuai server atau region yang tercantum pada halaman layanan. Jika ragu, tanyakan dulu kepada admin."],
  ["Informasi apa yang perlu saya siapkan?","Siapkan nama game, layanan yang dipilih, serta informasi akun yang memang diperlukan untuk layanan tersebut. Jangan kirim kata sandi email atau data pembayaran pribadi."],
  ["Bagaimana jika saya salah memilih paket?","Jangan lanjutkan konfirmasi dulu. Kembali ke halaman layanan atau hubungi admin agar pilihan paket bisa diperiksa."]]},
 {id:"harga",title:"Harga dan pembayaran",items:[
  ["Apakah pembayaran dilakukan langsung di website?","Tidak. Website hanya mencatat detail pesanan dan membuka percakapan WhatsApp. Admin akan memberikan informasi pembayaran setelah pesanan dikonfirmasi."],
  ["Di mana saya bisa melihat harga terbaru?","Harga di halaman layanan mengikuti daftar yang sedang berlaku. Jika ada perubahan biaya, admin akan memberi tahu sebelum pesanan diproses."],
  ["Apakah diskon langsung diterapkan?","Diskon yang sedang aktif akan diperhitungkan pada harga paket. Rincian potongan ditampilkan sebelum kamu mengirim pesanan."]]},
 {id:"pesanan",title:"Status pesanan",items:[
  ["Berapa lama pesanan dikerjakan?","Lama pengerjaan bergantung pada layanan dan antrean. Admin akan memberi perkiraan setelah memeriksa pesanan."],
  ["Bagaimana cara mengecek status pesanan?","Simpan kode pesanan dari WhatsApp. Kamu bisa melihat aktivitas terbaru di halaman Pesanan. Untuk menanyakan pesananmu, kirim kode itu kepada admin."],
  ["Apa arti status pesanan?","Urutannya: menunggu konfirmasi, dikonfirmasi, dikerjakan, lalu selesai. Pesanan juga bisa berstatus dibatalkan."],
  ["Bisakah pesanan dibatalkan?","Hubungi admin secepatnya. Pembatalan bergantung pada status pengerjaan dan apakah layanan sudah mulai dikerjakan."],
  ["Apakah layanan memiliki garansi?","Ketentuan garansi berbeda menurut jenis layanan. Minta penjelasan admin sebelum menyetujui pesanan."],
  ["Apakah data saya tampil di halaman Pesanan?","Nama dan detail pribadi pelanggan tidak ditampilkan, dan kode pesanan disamarkan."]]},
 {id:"ulasan",title:"Ulasan",items:[
  ["Bagaimana cara mengirim ulasan?","Buka halaman Testimoni, isi ulasan, lalu kirim. Admin akan memeriksanya sebelum ditampilkan."],
  ["Mengapa ulasan saya belum muncul?","Setiap ulasan diperiksa admin lebih dulu sebelum ditampilkan."]]}
];
export default function FAQ(){return <div className="sx">
 <section className="sx-pagehead"><p className="sx-label">Bantuan / FAQ</p><h1>Pertanyaan<br/><span>yang sering ditanyakan.</span></h1><p className="sx-lede">Jawaban singkat seputar pesanan, pembayaran, dan layanan TOKOSINON.</p></section>
 <section className="sx-faq">
  <nav aria-label="Kategori">{groups.map(g=><a key={g.id} href={"#"+g.id}>{g.title}</a>)}</nav>
  <div>{groups.map(g=><div className="sx-faq-group" id={g.id} key={g.id}><h2>{g.title}</h2>{g.items.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>)}
   <div className="sx-faq-help"><div><b>Masih ada pertanyaan?</b><p className="sx-lede" style={{margin:"4px 0 0"}}>Admin siap membantu lewat WhatsApp.</p></div><Link className="sx-btn" href="/kontak">Hubungi admin</Link></div></div>
 </section>
</div>}
