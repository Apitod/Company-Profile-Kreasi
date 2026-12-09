# Kreasi Management — Company Profile (Landing Page)

Situs statis untuk **Kreasi Management** (*Kreatif & Sinergi*) — perusahaan manajemen acara
**edukasi & permainan** di Makassar. Kontak: **Dzul** · WhatsApp 0813 2410 6492. Satu halaman: hero, layanan, dokumentasi
per kategori, cara kerja, tanya jawab, dan CTA WhatsApp.

Dibangun dengan **Astro 5 + Tailwind CSS v4**, tanpa backend dan tanpa analitik pihak ketiga.

---

## 1. Menjalankan

```bash
npm install
npm run assets   # wajib pertama kali: foto mentah -> WebP responsif + src/data/gallery.json
npm run brand    # logo resmi -> public/img/brand/ (logo + mark)
npm run logos    # logo mitra dari LogoMitraKreasiManajemen.pdf (butuh poppler-utils: pdfimages)
npm run og       # opsional: bikin ulang public/img/og.jpg dari foto terbaru
npm run proposal # proposal kerja sama (.docx) -> Asset Company Profile/
npm run dev      # http://localhost:4321
npm run build    # hasil statis di dist/
npm run preview
```

Hasil `assets` / `logos` / `og` ikut di-commit, jadi build produksi (Vercel) tidak butuh sharp,
poppler, maupun akses ke folder `Asset Company Profile/`.

Node yang dipakai saat dibangun: v26 (v20+ aman).

---

## 2. Struktur

```
Asset Company Profile/     # foto mentah per kategori (sumber, tidak dibaca browser)
scripts/prepare-assets.mjs # pipeline gambar + generator manifest
scripts/prepare-logos.mjs  # logo mitra dari PDF -> public/img/mitra + partners.json
scripts/make-og.mjs        # generator OG image
scripts/proposal/          # generator proposal .docx (python-docx via uv)
src/data/site.ts           # brand, kontak, layanan, cara kerja, FAQ, statistik
src/data/gallery.json      # HASIL GENERATE - jangan diedit manual
src/data/partners.json     # HASIL GENERATE - daftar logo mitra
src/data/types.ts          # tipe manifest galeri
src/components/            # Header, Hero, Services, Gallery, Approach, Faq, Footer
src/pages/index.astro      # perakitan halaman + JSON-LD + reveal on scroll
src/styles/global.css      # token desain (@theme) + komponen
public/img/<slug>/         # HASIL GENERATE - varian WebP 480/960/1600
public/img/mitra/          # HASIL GENERATE - logo mitra (WebP)
public/img/brand/          # logo resmi (opsional: logo.svg/png/webp)
public/favicon.svg
```

---

## 3. Menambah / mengganti kategori dokumentasi

Foto dikelompokkan **berdasarkan nama folder**. Alurnya:

1. Buat folder baru di `Asset Company Profile/` (nama folder bebas, yang penting deskriptif).
2. Tambahkan satu entri di array `CATEGORIES` pada `scripts/prepare-assets.mjs`:

```js
{
  slug: "nama-url",             // dipakai sebagai nama folder output
  folder: "Nama Folder Persis", // harus sama karakter-per-karakter
  title: "Judul di situs",
  kind: "Karnaval",             // Karnaval | Lomba | Jalan sehat | Event mall | Akademik
  year: "2024",                 // boleh null
  period: "Maret 2024",         // boleh null
  place: "Lokasi",              // boleh null
  audience: "1.500 siswa",      // boleh null
  blurb: "Satu-dua kalimat faktual tentang acara.",
}
```

3. `npm run assets`.

Skrip akan **gagal keras** kalau ada folder yang belum dipetakan (atau sebaliknya), jadi tidak ada foto yang diam-diam
hilang dari situs.

### Foto duplikat

Skrip menghitung SHA-256 tiap file dan hanya memakai satu salinan. Kalau satu kategori isinya 100% duplikat dari
kategori lain, foto kategori itu dikosongkan dan ditandai `needsRealPhotos`, lalu muncul sebagai catatan "arsip" di
halaman galeri. Saat ini yang kena: **Lomba Cerdas Cermat Tahun 2018** (6/6 file identik dengan Jalan Sehat Bersama
Artis Gunawan).

Kalau ada dua folder berisi file sama dan Anda tahu mana pemilik aslinya, atur `claimPriority` (kecil = diklaim dulu).

---

## 4. Isi copy — aturan sumber

Semua angka dan klaim diambil dari **nama folder aset**, bukan karangan:

| Klaim di situs | Sumber |
| --- | --- |
| 22.000+ peserta karnaval 2016–2018 | 10.000 (Ramadhan 2016) + 5.000 (Merdeka 2017) + 7.000 (Muharram 2018) |
| 2013–2026 | Try Out 2013 s.d. Joy Land 2 & Fruit City 2026 |
| 12 kategori / 72 foto | dihitung dari manifest (13 folder, 1 menunggu foto asli) |
| 10.000 siswa Karnaval Ramadhan | nama folder `karnaval ramadhan tahun2016 jumlah siswa 10 ribu` |

**Belum dikonfirmasi (ganti sebelum publikasi):**
- `brand.name` = "Kreasi" dan `brand.legal` — masih nama kerja, diambil dari deskripsi bidang usaha.
- `brand.whatsapp` = `6281324106492` — diambil dari nama file foto (nomor pengirim dokumentasi). **Konfirmasi dulu.**
- `astro.config.mjs` → `site` masih `https://example.com`, perlu domain asli untuk canonical & OG.
- `public/img/og.jpg` belum ada (OG image 1200×630).
- Kutipan/klaim layanan (mis. "sudah kami jalankan berulang") perlu dicek Pak Zul.

---

## 5. Deploy

Situs statis murni, tidak butuh Node di server.

### Build dengan domain yang benar

`canonical` dan `og:image` mengikuti env `SITE_URL` — wajib diisi saat build produksi, kalau tidak
defaultnya `https://example.com` dan kartu pratinjau WhatsApp akan rusak.

```bash
SITE_URL=https://domain-anda.id npm run build
```

### Demo cepat tanpa hosting (tunnel)

```bash
npm run build
npx astro preview --port 4321 --host 127.0.0.1

# terminal lain
cloudflared tunnel --url http://127.0.0.1:4321 --http-host-header 127.0.0.1
```

`--http-host-header` wajib: tanpa itu `astro preview` menolak Host header dari domain tunnel (403).
Link `*.trycloudflare.com` hanya hidup selama proses tunnel dan laptop menyala — cukup untuk
menunjukkan ke klien, bukan untuk produksi.

### Hostinger (shared hosting)

Upload isi `dist/` ke `public_html/`.

### VPS + nginx

```nginx
server {
  listen 443 ssl http2;
  server_name domain-anda.id;

  root /var/www/kreasi/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /img/ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }

  location ~* \.(css|js|svg|woff2)$ {
    expires 30d;
    add_header Cache-Control "public";
  }

  gzip on;
  gzip_types text/css application/javascript image/svg+xml application/json;
}
```

SSL: `certbot --nginx -d domain-anda.id`.

---

## 6. Proposal (.docx)

```bash
npm run proposal
```

Menghasilkan `Asset Company Profile/Proposal Kreasi Management.docx` dari data situs
(`gallery.json` untuk tabel rekam jejak, `partners.json` untuk daftar mitra). Butuh `uv`;
python-docx dipasang otomatis oleh `uv run --with`. Ubah teks/urutan di
`scripts/proposal/make-proposal.py`.

---

## 7. Logo mitra

Logo diambil dari `Asset Company Profile/LogoMitraKreasiManajemen.pdf` (3 halaman) lewat
`npm run logos`. Pemetaan `nama file -> slug -> nama mitra` ada di `scripts/prepare-logos.mjs` —
kalau PDF-nya berubah, urutan objek bisa bergeser, jadi cek hasilnya lagi.

- 32 logo dipakai, 3 dilewati: `002-019` (My Baby, latar hitam), `002-020` (mask), `002-026` (crop terpotong).
- **Latar dibuang otomatis** dengan flood-fill dari tepi (bukan hapus semua piksel putih), jadi putih di dalam
  logo seperti teks putih di kotak hitam tetap utuh. Konten disegel 2px dulu supaya fill tidak bocor lewat celah
  anti-alias, dan latar berpola (checkerboard dari Word) dinetralkan lebih dulu.
- Tampil sebagai dua baris marquee berjalan berlawanan arah (`.marquee` di `global.css`), berhenti saat hover,
  dan jadi daftar statis (bisa di-scroll) kalau `prefers-reduced-motion`.
- Sisanya masih hasil pindai (~150–300 px). Kalau ada vektor asli, timpa di `public/img/mitra/` dengan nama
  file yang sama — tidak perlu ubah kode.

---

## 8. Kualitas sumber foto (perlu tindakan)

Sebagian foto asli berasal dari kiriman WhatsApp dan sudah terkompresi:

- `Acara Joy Land 2` → 720×1082 px
- `Lomba Mewarnai 1000 Anak` → 640×479 px

Keduanya sudah dipakai semaksimal mungkin (varian 480 + native), tapi di lightbox akan terlihat kurang tajam
dibanding kategori lain yang aslinya 1600×1200. Kalau ada file asli dari kamera, timpa di folder sumber lalu
`npm run assets` lagi.

---

## 9. Aksesibilitas & performa

- Semua gambar punya `alt` yang menyebut acara + tahun + lokasi.
- `width`/`height` selalu diisi → tidak ada layout shift.
- Filter galeri memakai `aria-pressed`, lightbox `role="dialog"` + Esc/panah + fokus kembali ke tombol asal.
- `prefers-reduced-motion` mematikan ticker dan animasi reveal.
- Kontras teks memakai pasangan ink/cream (di atas 12:1) dan ink-soft/cream (±7:1).
- Gambar hanya WebP, `loading="lazy"` kecuali beberapa foto awal.
