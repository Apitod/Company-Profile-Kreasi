/**
 * prepare-assets.mjs
 * Baca folder dokumentasi mentah -> hasilkan varian WebP responsif + manifest galeri.
 *
 * Sumber  : ./Asset Company Profile/<folder acara>/*.jpg
 * Output  : ./public/img/<slug>/<urutan>-<lebar>.webp
 *           ./src/data/gallery.json
 *
 * Aturan:
 *  - Nama folder adalah satu-satunya sumber fakta (judul, tahun, jumlah peserta).
 *  - Foto duplikat (hash sama) hanya dipakai sekali; kategori yang seluruh isinya
 *    duplikat ditandai `duplicateOf` dan dikosongkan agar tidak menampilkan foto acara lain.
 */

import { readdir, readFile, mkdir, writeFile, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, "Asset Company Profile");
const OUT_IMG_DIR = path.join(ROOT, "public", "img");
const OUT_DATA = path.join(ROOT, "src", "data", "gallery.json");
const WIDTHS = [480, 960, 1600];
const QUALITY = 74;

/**
 * Metadata per folder. `folder` harus sama persis dengan nama folder di disk
 * supaya `npm run assets` gagal keras kalau ada folder yang belum dipetakan.
 */
const CATEGORIES = [
  {
    slug: "jalan-sehat",
    folder: "Jalan Sehat",
    title: "Jalan Sehat",
    kind: "Jalan sehat",
    year: null,
    period: null,
    place: null,
    audience: "±4.000 siswa",
    blurb:
      "Registrasi dan titik kumpul peserta jalan sehat: meja pendaftaran, tim lapangan berseragam, dan area parkir yang dipakai sebagai lokasi acara.",
  },
  {
    slug: "joy-land-2-2026",
    folder: "Acara Joy Land 2, Tahun 2026 dari bulan april - Juni di TSM Mall",
    title: "Joy Land 2",
    kind: "Event mall",
    year: "2026",
    period: "April – Juni 2026",
    place: "TSM Mall",
    audience: "3.000 peserta",
    blurb:
      "Rangkaian permainan dan aktivitas anak selama tiga bulan di area mall, dirancang agar pengunjung bisa ikut bermain tanpa perlu mendaftar jauh hari.",
  },
  {
    slug: "fruit-city",
    folder: "Photo Fruit City 2,5 Bulan dari bulan Oktober - Desember (sekarang)",
    title: "Fruit City",
    kind: "Event mall",
    year: "2026",
    period: "Oktober – Desember (2,5 bulan)",
    place: "Fruit City",
    audience: "3.500 peserta",
    blurb:
      "Program bermain bertema buah yang berjalan 2,5 bulan: stan permainan, area kreasi, dan pendampingan anak sepanjang hari.",
  },
  {
    slug: "jalan-sehat-lorong-wisata-2022",
    folder: "jalan sehat lorong wisata tahun 2022",
    title: "Jalan Sehat Lorong Wisata",
    kind: "Jalan sehat",
    year: "2020",
    period: "2020",
    place: "Lorong Wisata",
    audience: "±4.000 peserta",
    blurb:
      "Jalan sehat komunitas yang memakai lorong wisata sebagai rute, lengkap dengan titik permainan dan doorprize di garis finis.",
  },
  {
    slug: "karnaval-muharram-2018",
    folder: "Dokumentasi Karnaval Muharram Tahun 2018 Jumlah siswa 7000",
    title: "Karnaval Muharram",
    kind: "Karnaval",
    year: "2018",
    period: "2018",
    place: null,
    audience: "7.000 siswa",
    blurb:
      "Karnaval 7.000 siswa dengan kostum dan atribut karya masing-masing sekolah, dikawal tim lapangan dari titik kumpul sampai pembubaran.",
  },
  {
    slug: "lomba-cerdas-cermat-2018",
    folder: "Lomba Cerdas Cermat Tahun 2018",
    title: "Lomba Cerdas Cermat",
    kind: "Lomba",
    /** Isi folder ini identik dengan folder Jalan Sehat Bersama Artis Gunawan. */
    claimPriority: 99,
    year: "2018",
    period: "2018",
    place: null,
    audience: null,
    blurb:
      "Kompetisi cerdas cermat antarsekolah: penyusunan soal, sistem babak, juri, dan penilaian waktu.",
  },
  {
    slug: "festival-karnaval-merdeka-2017",
    folder: "Festival Karnaval Merdeka Tahun 2017 jumlah siswa 5000",
    title: "Festival Karnaval Merdeka",
    kind: "Karnaval",
    year: "2017",
    period: "2017",
    place: null,
    audience: "5.000 siswa",
    blurb:
      "Festival karnaval kemerdekaan untuk 5.000 siswa, dari pengaturan barisan, panggung penilaian, sampai dokumentasi tiap kontingen.",
  },
  {
    slug: "karnaval-ramadhan-2016",
    folder: "karnaval ramadhan tahun2016 jumlah siswa 10 ribu",
    title: "Karnaval Ramadhan",
    kind: "Karnaval",
    year: "2016",
    period: "2016",
    place: null,
    audience: "10.000 siswa",
    blurb:
      "Karnaval Ramadhan terbesar yang kami tangani: 10.000 siswa dalam satu rangkaian acara, dengan koordinasi lapangan berlapis.",
  },
  {
    slug: "try-out-siswa-2013",
    folder: "Try out Siswa Tahun 2013",
    title: "Try Out Siswa",
    kind: "Akademik",
    year: "2013",
    period: "2013",
    place: null,
    audience: "±5.000 siswa",
    blurb:
      "Penyelenggaraan try out berskala siswa: distribusi naskah, pengawasan ruang, dan rekap hasil.",
  },
  {
    slug: "lomba-mewarnai-1500-siswa",
    folder: "Lomba Mewarnai 1500 Siswa",
    title: "Lomba Mewarnai 1.500 Siswa",
    kind: "Lomba",
    year: null,
    period: null,
    place: null,
    audience: "1.500 siswa",
    blurb:
      "Lomba mewarnai untuk 1.500 siswa dengan pembagian meja, alat warna, dan penjurian berkelompok agar tidak menumpuk di satu titik.",
  },
  {
    slug: "lomba-mewarnai-1000-anak",
    folder: "Lomba Mewarnai 1000 Anak",
    title: "Lomba Mewarnai 1.000 Anak",
    kind: "Lomba",
    year: null,
    period: null,
    place: null,
    audience: "1.000 anak",
    blurb:
      "Lomba mewarnai 1.000 anak dengan pendampingan orang tua, area tunggu, dan panggung hiburan selama penjurian.",
  },
  {
    slug: "lomba-mewarnai-payung",
    folder: "Lomba Mewarnai Payung",
    title: "Lomba Mewarnai Payung",
    kind: "Lomba",
    year: null,
    period: null,
    place: null,
    audience: "±400–500 siswa",
    blurb:
      "Format mewarnai di media payung: kanvas besar, kerja kelompok, dan hasil karya yang bisa langsung dipajang.",
  },
  {
    slug: "jalan-sehat-bersama-artis-gunawan",
    folder: "jalan sehat Bersama Artis Gunawan",
    title: "Jalan Sehat Bersama Artis",
    kind: "Jalan sehat",
    /** Klaim foto lebih dulu: 6 file di folder ini juga tersalin di folder Cerdas Cermat. */
    claimPriority: 1,
    year: "2014",
    period: "2014",
    place: null,
    audience: "±4.000 peserta",
    blurb:
      "Jalan sehat yang menghadirkan artis sebagai bintang tamu, dengan pengaturan panggung, rute, dan pengamanan kerumunan.",
  },
];

const hashFile = async (file) => {
  const buf = await readFile(file);
  return createHash("sha256").update(buf).digest("hex");
};

const main = async () => {
  const folders = (await readdir(SOURCE_DIR, { withFileTypes: true }))
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  const mapped = new Set(CATEGORIES.map((c) => c.folder));
  const unmapped = folders.filter((f) => !mapped.has(f));
  const missing = [...mapped].filter((f) => !folders.includes(f));
  if (unmapped.length || missing.length) {
    throw new Error(
      `Pemetaan folder tidak sinkron.\n  Folder belum dipetakan: ${unmapped.join(" | ") || "-"}\n  Folder hilang dari disk: ${missing.join(" | ") || "-"}`,
    );
  }

  // Hanya folder kategori yang dibersihkan — jangan hapus public/img/mitra
  // atau public/img/og.jpg yang dibuat oleh script lain.
  await mkdir(OUT_IMG_DIR, { recursive: true });
  for (const cat of CATEGORIES) {
    await rm(path.join(OUT_IMG_DIR, cat.slug), { recursive: true, force: true });
  }

  const seen = new Map(); // hash -> { slug, file }
  const categories = [];
  let totalOut = 0;
  const warnings = [];

  // Kategori dengan claimPriority kecil diproses lebih dulu supaya foto duplikat
  // jatuh ke folder yang paling mungkin menjadi pemilik aslinya.
  const ordered = [...CATEGORIES].sort(
    (a, b) => (a.claimPriority ?? 50) - (b.claimPriority ?? 50),
  );

  for (const cat of ordered) {
    const dir = path.join(SOURCE_DIR, cat.folder);
    const files = (await readdir(dir))
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .sort();

    const photos = [];
    const skipped = [];

    for (const file of files) {
      const abs = path.join(dir, file);
      const hash = await hashFile(abs);

      if (seen.has(hash)) {
        skipped.push({ file, duplicateOf: seen.get(hash).slug });
        continue;
      }
      seen.set(hash, { slug: cat.slug, file });

      const index = String(photos.length + 1).padStart(2, "0");
      const src = sharp(abs).rotate();
      const meta = await src.metadata();
      const baseW = meta.width ?? 1600;
      const baseH = meta.height ?? 1200;

      const outDir = path.join(OUT_IMG_DIR, cat.slug);
      await mkdir(outDir, { recursive: true });

      const sources = [];
      const targets = [...new Set([...WIDTHS.filter((w) => w <= baseW), baseW])].sort((a, b) => a - b);
      for (const w of targets) {
        const name = `${index}-${w}.webp`;
        await sharp(abs)
          .rotate()
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: QUALITY, effort: 5 })
          .toFile(path.join(outDir, name));
        sources.push({ w, file: `/img/${cat.slug}/${name}` });
        totalOut += 1;
      }

      photos.push({
        src: sources[sources.length - 1].file,
        sources,
        width: baseW,
        height: baseH,
        alt: `${cat.title}${cat.year ? ` ${cat.year}` : ""}${cat.place ? ` di ${cat.place}` : ""} — dokumentasi ${photos.length + 1}`,
      });
    }

    if (skipped.length) {
      warnings.push(
        `${cat.slug}: ${skipped.length}/${files.length} foto identik dengan kategori lain dan tidak ditampilkan (contoh duplikat dari "${skipped[0].duplicateOf}").`,
      );
    }

    const { claimPriority: _ignored, ...catMeta } = cat;

    categories.push({
      ...catMeta,
      photoCount: photos.length,
      photos,
      duplicateOf: photos.length === 0 && skipped.length ? skipped[0].duplicateOf : null,
      needsRealPhotos: photos.length === 0,
    });
  }

  categories.sort((a, b) => Number(b.year ?? 0) - Number(a.year ?? 0));

  const totalPhotos = categories.reduce((n, c) => n + c.photoCount, 0);
  const manifest = {
    generatedAt: new Date().toISOString(),
    categoryCount: categories.filter((c) => c.photoCount > 0).length,
    totalPhotos,
    categories,
  };

  await mkdir(path.dirname(OUT_DATA), { recursive: true });
  await writeFile(OUT_DATA, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  console.log(`OK  ${categories.length} kategori, ${totalPhotos} foto unik, ${totalOut} file WebP`);
  categories.forEach((c) =>
    console.log(`    ${String(c.photoCount).padStart(2)}  ${c.slug}${c.needsRealPhotos ? "  <-- PERLU FOTO ASLI" : ""}`),
  );
  if (warnings.length) {
    console.log("\nPERINGATAN:");
    warnings.forEach((w) => console.log("  - " + w));
  }
};

main().catch((err) => {
  console.error("GAGAL:", err.message);
  process.exit(1);
});
