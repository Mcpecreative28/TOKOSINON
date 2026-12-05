---
version: "alpha"
name: TOKOSINON
description: "Design system TOKOSINON untuk storefront layanan game Indonesia."
colors:
  primary: "#146B8D"
  primary-deep: "#145D80"
  accent: "#C6FF4A"
  dark:
    page: "#0D1922"
    surface: "#172E3B"
    surface-raised: "#1D3948"
    text: "#EDF4F6"
    text-muted: "#A4B7C0"
    text-faint: "#738B96"
    border: "#314653"
  light:
    page: "#EDF1ED"
    surface: "#F8FAF8"
    surface-raised: "#FFFFFF"
    text: "#1B2B32"
    text-muted: "#586C73"
    text-faint: "#74858A"
    border: "#D3DEDA"
typography:
  display:
    fontFamily: "Barlow Condensed"
    fontSize: 3.5rem
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  body:
    fontFamily: "DM Sans"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.7
  utility:
    fontFamily: "DM Mono"
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.5
  editorial:
    fontFamily: "Playfair Display"
    fontSize: 2rem
    fontWeight: 600
    lineHeight: 1.15
rounded:
  none: 0px
  sm: 6px
  md: 12px
  lg: 18px
  xl: 24px
spacing:
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  6: 24px
  8: 32px
  10: 40px
  12: 48px
  16: 64px
motion:
  quick:
    duration: 160ms
    timingFunction: ease-out
  standard:
    duration: 240ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  theme:
    duration: 450ms
    timingFunction: ease-in-out
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: 12px
    height: 44px
  button-secondary:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 44px
  input:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.sm}"
    padding: 12px
  select:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.sm}"
    padding: 12px
  card:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.md}"
    padding: 24px
  navigation:
    backgroundColor: "{colors.dark.page}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.md}"
  button-primary-hover:
    backgroundColor: "{colors.primary-deep}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
  status-positive:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.accent}"
    rounded: "{rounded.sm}"
  dark-page:
    backgroundColor: "{colors.dark.page}"
    textColor: "{colors.dark.text}"
  dark-raised:
    backgroundColor: "{colors.dark.surface-raised}"
    textColor: "{colors.dark.text}"
  dark-muted:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text-muted}"
  dark-faint:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text-faint}"
  dark-border:
    backgroundColor: "{colors.dark.border}"
    textColor: "{colors.dark.text}"
  light-page:
    backgroundColor: "{colors.light.page}"
    textColor: "{colors.light.text}"
  light-surface:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.text}"
  light-raised:
    backgroundColor: "{colors.light.surface-raised}"
    textColor: "{colors.light.text}"
  light-muted:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.text-muted}"
  light-faint:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.text-faint}"
  light-border:
    backgroundColor: "{colors.light.border}"
    textColor: "{colors.light.text}"
---
## Overview

TOKOSINON adalah storefront layanan game untuk pelanggan Indonesia. Pengunjung perlu memahami layanan, membandingkan harga, membuat pesanan, membaca ulasan asli, dan menghubungi admin.

Karakter visualnya tenang, tegas, editorial, dan dekat dengan dunia game tanpa berubah menjadi dashboard esports generik. Identitas utama memakai warna biru laut, logo TOKOSINON yang sudah ada, dan tipografi dengan peran yang jelas.

Nilai token di bagian YAML adalah acuan mesin. Aturan dan alasan pada bagian Markdown menjelaskan cara menerapkannya. Jika ada perbedaan, periksa implementasi aktif sebelum mengubah token; jangan mengarang nilai merek baru.

## Colors

- **Primary:** biru laut untuk aksi utama, tautan aktif, dan fokus.
- **Primary deep:** variasi biru yang lebih gelap untuk keadaan hover atau penekanan.
- **Accent:** hijau hanya untuk status atau informasi yang memang memerlukan penanda khusus; bukan warna dekorasi umum.
- **Dark:** tema utama dengan latar gelap netral, permukaan bertingkat, teks hangat, dan batas yang tenang.
- **Light:** tema terang memakai dasar krem, permukaan hangat, dan teks gelap.
- Gunakan pasangan warna sesuai tema aktif. Jangan mencampur token permukaan dark dan light dalam satu komponen.
- Border harus membantu membedakan permukaan, bukan membentuk kotak di setiap elemen.

## Typography

- **Barlow Condensed:** judul display dan heading besar.
- **DM Sans:** isi, label formulir, navigasi yang membutuhkan keterbacaan.
- **DM Mono:** metadata teknis, indeks, kode, dan angka ringkas. Jangan gunakan untuk paragraf panjang.
- **Playfair Display:** aksen editorial yang jarang; bukan font isi atau pengganti heading utama.
- Jangan memaksa uppercase pada semua teks. Gunakan kapitalisasi normal untuk instruksi dan kalimat pelanggan.
- Pastikan judul membungkus secara alami pada lebar 320px.

## Layout

- Gunakan ritme spacing dari token, dengan container dan tepi konten yang konsisten.
- Mobile adalah layout utama yang dirancang, bukan desktop yang diperkecil.
- Target pemeriksaan responsif: 320, 390, 768, 1024, dan 1440 CSS px.
- Setiap halaman memiliki komposisi sesuai tugasnya. Halaman layanan, pesanan, testimoni, FAQ, kontak, dan admin tidak harus memakai pola section yang sama.
- Prioritaskan informasi layanan, harga, detail pesanan, dan langkah berikutnya dibanding ornamen.
- Hindari horizontal scrolling, heading terpotong, dan kontrol yang saling bertumpuk.

## Elevation & Depth

- Utamakan perbedaan warna permukaan, garis batas, dan jarak.
- Shadow dipakai hanya untuk menunjukkan lapisan yang benar-benar mengambang.
- Glass blur bukan gaya default. Pakai hanya pada elemen yang memang perlu memisahkan konten dari latar di belakangnya.
- Hindari glow dan gradient dekoratif yang tidak membantu pemahaman.

## Shapes

- Gunakan radius kecil hingga sedang untuk kontrol dan kartu.
- Tombol utama harus mudah dikenali dan memiliki ukuran sentuh yang memadai.
- Select, input, dialog, dan menu memakai permukaan solid yang kontras; jangan meniru kontrol browser bawaan jika desain custom diperlukan.
- Jangan membuat semua komponen menjadi kapsul. Bentuk mengikuti fungsi dan hierarki.

## Motion & Micro-interaction

Use short transitions to communicate state changes. The theme selector uses a restrained sliding indicator; drawers and select menus use brief opacity and transform transitions. Disable non-essential motion when the user prefers reduced motion.

## Voice & Content Strategy

Use conversational Indonesian. Keep action labels short and specific: “Lihat layanan”, “Pilih paket”, “Lanjut ke WhatsApp”, “Cek pesanan”, and “Kirim ulasan”. Avoid exaggerated claims and internal product jargon.

## Components

- **Primary button:** aksi utama halaman, biru laut, teks kontras, tinggi minimum 44px.
- **Secondary button:** aksi pendamping dengan permukaan netral dan border yang terlihat.
- **Select dan input:** latar solid, label jelas, fokus terlihat, pilihan terbaca, dan navigasi keyboard berfungsi.
- **Navigation:** ringkas; tampilkan tautan yang relevan dengan konteks dan role pengguna.
- **Cards:** gunakan hanya untuk mengelompokkan informasi yang memang satu kesatuan.
- **Admin controls:** jangan tampilkan tautan atau data khusus admin kepada pengunjung biasa.
- Semua komponen harus tetap terbaca pada tema gelap dan terang.

## Do's and Don'ts

- Pertahankan logo, identitas biru laut, aset yang sudah ada, dan fakta layanan.
- Gunakan bahasa Indonesia yang wajar: layanan, harga, pesanan, pembayaran, bantuan, dan ulasan.
- Jangan membuat klaim, harga, stok, statistik, rating, atau testimoni yang tidak bersumber dari data nyata.
- Hindari pola AI generik, jargon yang tidak perlu, label dekoratif berulang, dan tiga kartu identik sebagai jawaban otomatis.
- Hindari neon, blur berlebihan, glow, gradient teks, floating orb, dan animasi tanpa tujuan.
- Hormati keyboard, touch, focus-visible, kontras WCAG AA, dan prefers-reduced-motion.
- Jangan menghapus perilaku, route, validasi, atau izin yang sudah berjalan demi perubahan visual.
