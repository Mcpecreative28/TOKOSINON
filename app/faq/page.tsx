import type {Metadata} from "next";export const metadata:Metadata={title:"FAQ"};const faqs=[
 ["Bagaimana cara memesan layanan?","Pilih game, tentukan layanan dan paket, lalu tekan tombol pesan via WhatsApp. Admin akan memeriksa detail pesanan dan mengonfirmasi langkah berikutnya."],
 ["Perlu membuat akun untuk memesan?","Tidak perlu. Pilih paket, lalu hubungi admin melalui WhatsApp."],
 ["Apakah pembayaran dilakukan langsung di website?","Tidak. Website hanya mencatat detail pesanan dan membuka percakapan WhatsApp. Admin akan memberikan informasi pembayaran setelah pesanan dikonfirmasi."],
 ["Di mana saya bisa melihat harga terbaru?","Harga di halaman layanan mengikuti daftar yang sedang berlaku. Jika ada perubahan biaya, admin akan memberi tahu sebelum pesanan diproses."],
 ["Apakah diskon langsung diterapkan?","Diskon yang sedang aktif akan diperhitungkan pada harga paket. Rincian potongan ditampilkan sebelum kamu mengirim pesanan."],
 ["Berapa lama pesanan dikerjakan?","Lama pengerjaan bergantung pada layanan dan antrean. Admin akan memberi perkiraan setelah memeriksa pesanan."],
 ["Apakah saya bisa memilih server atau region?","Untuk layanan Echocalypse, pilih paket sesuai server atau region yang tercantum pada halaman layanan. Jika ragu, tanyakan dulu kepada admin."],
 ["Informasi apa yang perlu saya siapkan?","Siapkan nama game, layanan yang dipilih, serta informasi akun yang memang diperlukan untuk layanan tersebut. Jangan kirim kata sandi email atau data pembayaran pribadi."],
 ["Bagaimana cara mengecek status pesanan?","Simpan kode pesanan dari WhatsApp. Kamu bisa melihat aktivitas terbaru di halaman Pesanan. Untuk menanyakan pesananmu, kirim kode itu kepada admin."],
 ["Bisakah pesanan dibatalkan?","Hubungi admin secepatnya. Pembatalan bergantung pada status pengerjaan dan apakah layanan sudah mulai dikerjakan."],
 ["Apakah layanan memiliki garansi?","Ketentuan garansi berbeda menurut jenis layanan. Minta penjelasan admin sebelum menyetujui pesanan."],
 ["Bagaimana jika saya salah memilih paket?","Jangan lanjutkan konfirmasi dulu. Kembali ke halaman layanan atau hubungi admin agar pilihan paket bisa diperiksa."],
 ["Bagaimana cara mengirim ulasan?","Buka halaman Testimoni, isi ulasan, lalu kirim. Admin akan memeriksanya sebelum ditampilkan."],
 ["Bagaimana cara menghubungi TOKOSINON?","Kamu bisa menghubungi admin melalui WhatsApp atau email yang tercantum pada halaman Kontak."]
];export default function FAQ(){return <main className="subpage faq-redesign"><div className="subpage-head"><p className="eyebrow">BANTUAN / FAQ</p><h1>TANYA<br/><em>JAWAB.</em></h1><p>Jawaban singkat seputar pesanan, pembayaran, dan layanan TOKOSINON.</p></div><div className="faq-list">{faqs.map(([q,a],i)=><details key={q}><summary><span>{String(i+1).padStart(2,"0")}</span><b>{q}</b><i aria-hidden="true">+</i></summary><p>{a}</p></details>)}</div><div className="faq-contact"><span>MASIH ADA PERTANYAAN?</span><a href="/kontak">HUBUNGI ADMIN ↗</a></div></main>}