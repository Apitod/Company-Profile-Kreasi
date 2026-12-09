# AGENTS.md — Konvensi Proyek

Situs company profile statis (Astro 5 + Tailwind v4) untuk perusahaan manajemen acara edukasi & permainan.
Baca ini sebelum mengubah apa pun.

## Perintah

```bash
npm run assets   # regenerasi public/img/** + src/data/gallery.json dari folder aset
npm run brand    # regenerasi logo resmi -> public/img/brand/
npm run logos    # regenerasi public/img/mitra/** + src/data/partners.json (butuh pdfimages)
npm run og       # regenerasi public/img/og.jpg (1200x630)
npm run proposal # proposal .docx -> Asset Company Profile/ (uv + python-docx)
npm run dev      # dev server :4321
npm run build    # dist/ statis
```

## Aturan keras

1. **`src/data/gallery.json` dan `public/img/**` adalah hasil generate.** Jangan diedit manual — ubah
   `scripts/prepare-assets.mjs` lalu jalankan `npm run assets`.
2. **Copy tidak boleh dikarang.** Semua angka/klaim harus bisa dilacak ke nama folder di
   `Asset Company Profile/` atau dikonfirmasi pemilik. Lihat tabel sumber di `README.md`.
3. **`prepare-assets.mjs` tidak boleh menghapus seluruh `public/img/`.**
   Folder `mitra/` dan `og.jpg` dibuat script lain; yang dibersihkan hanya subfolder kategori.
4. **Nama folder aset = kunci.** Kalau ada folder baru, tambahkan entri di `CATEGORIES`
   (`scripts/prepare-assets.mjs`); skrip akan gagal keras kalau pemetaan tidak sinkron. Itu disengaja.
5. **Jangan blur buffer alpha lewat `sharp(...).raw()`.**
   Output raw-nya bisa kembali 2 channel, sehingga mask bergeser per baris dan logo jadi bergaris.
   Kalau perlu alpha halus, pakai `joinChannel` + buffer mentah yang panjangnya `width*height`.
6. **Jangan pakai `astro:assets`/`sharp` saat runtime halaman.** Pipeline gambar sudah dipisah ke script;
   halaman hanya memakai `<img srcset>` biasa supaya `dist/` bisa di-upload ke hosting apa pun.
7. **Nol dependency klien.** Tidak ada framework JS, tidak ada analitik, tidak ada font loader JS.
   Interaksi (nav, filter, lightbox, reveal) ditulis sebagai `<script>` vanilla di komponen.
8. **Aksesibilitas bukan opsional.** Setiap gambar wajib `alt` deskriptif + `width`/`height`; kontrol
   interaktif wajib nama aksesibel; animasi wajib menghormati `prefers-reduced-motion`.
9. **Copy situs harus siap tayang.** Jangan pernah menaruh catatan internal di halaman
   ("catatan arsip", "logo masih hasil pindai", "dibangun tanpa pelacakan", dsb).
   Hal seperti itu hanya boleh ada di README/AGENTS, bukan di UI.
10. **Reveal animation bergantung pada kelas `.js`** di `<html>`. Jangan hapus fallback itu — tanpa JS,
   konten harus tetap terlihat.

## Struktur

```
scripts/prepare-assets.mjs  pipeline gambar + manifest galeri
scripts/prepare-logos.mjs   logo mitra dari PDF -> partners.json
scripts/make-og.mjs         generator OG image
scripts/proposal/           generator proposal .docx
src/data/site.ts            brand, kontak, layanan, proses, FAQ, statistik
src/data/gallery.json       generate — manifest kategori + foto
src/components/*.astro      satu komponen per seksi
src/styles/global.css       token @theme + kelas komponen
```

## Token desain

Palette childish (biru + kuning + coral/mint sebagai aksen): `ink`, `cream`, `paper`, `line`, `blue`,
`blue-deep`, `blue-soft`, `sky`, `amber`, `amber-soft`, `coral`, `teal`, `plum`.
Font: Bricolage Grotesque (display), Plus Jakarta Sans (body).

Kalau mengganti warna, ganti di `@theme` — jangan hardcode hex di komponen. Pengecualian yang sudah ada:
gradien CTA, scrim OG image, dan favicon.

**Kontras:** `#2a63f0` dipilih karena putih di atasnya = 5.07:1 (lolos AA). Jangan dicerahkan tanpa
mengecek ulang — versi `#2f6bff` cuma 4.49:1 dan gagal tipis.

## Yang masih perlu konfirmasi pemilik

Lihat bagian "Belum dikonfirmasi" di `README.md` (nama brand, nomor WhatsApp, domain, izin foto).
