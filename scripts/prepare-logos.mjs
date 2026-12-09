/**
 * prepare-logos.mjs
 * Ambil logo mitra dari LogoMitraKreasiManajemen.pdf -> public/img/mitra/*.webp
 * + src/data/partners.json
 *
 * Butuh poppler-utils (pdfimages). Jalankan manual: npm run logos
 * File hasilnya ikut di-commit, jadi build Vercel tidak butuh poppler.
 */

import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const PDF = path.join(ROOT, "Asset Company Profile", "LogoMitraKreasiManajemen.pdf");
const OUT = path.join(ROOT, "public", "img", "mitra");
const DATA = path.join(ROOT, "src", "data", "partners.json");
const MAX_W = 320;

/**
 * [file hasil pdfimages, slug, nama mitra]
 * Nomor file = "halaman-objek" dari `pdfimages -p`.
 * Entri yang dilewati (artefak smask / crop rusak): 002-019, 002-020, 002-026.
 */
const MAP = [
  ["001-000", "pasar-segar-makassar", "Pasar Segar Makassar"],
  ["001-001", "unilever", "Unilever"],
  ["001-002", "konicare", "Konicare"],
  ["001-003", "yatim-mandiri", "Yayasan Yatim Mandiri"],
  ["001-004", "kampung-dongeng-indonesia", "Kampung Dongeng Indonesia"],
  ["001-005", "mitra-universitas", "Mitra perguruan tinggi"],
  ["001-006", "joyland", "Joyland Wahana Keluarga"],
  ["001-007", "fruit-city", "Fruit City — Creativity for Fun", "corners"],
  ["001-008", "mitra-produk-segar", "Mitra produk segar"],
  ["001-009", "living-plaza", "Living Plaza"],
  ["001-010", "berita-kota-makassar", "Berita Kota Makassar"],
  ["002-011", "anggar-sonya", "Anggar Sonya"],
  ["002-012", "pemerintah-kota-makassar", "Pemerintah Kota Makassar"],
  ["002-013", "dinas-pendidikan-kota-makassar", "Dinas Pendidikan Kota Makassar", "light"],
  ["002-014", "indonesia-menari-2017", "Indonesia Menari 2017"],
  ["002-015", "ikp-kota-makassar", "IKP Kota Makassar"],
  ["002-016", "renovit", "Renovit Multivitamin & Mineral"],
  ["002-017", "pgri", "PGRI — Persatuan Guru Republik Indonesia"],
  ["002-018", "igtki", "IGTKI — Ikatan Guru Taman Kanak-Kanak Indonesia"],
  ["002-021", "royal-spring", "Royal Spring"],
  ["002-022", "royal-sentraland", "Royal Sentraland @ BTP"],
  ["002-023", "sejati", "Sejati Instant Noodles"],
  ["002-024", "tvs", "TVS"],
  ["002-025", "floridina", "Floridina"],
  ["003-027", "alfamart", "Alfamart", "light", 0.12],
  ["003-028", "cerebrovit", "Cerebrovit X-Cel"],
  ["003-029", "dancow", "Dancow — Kreasi Anak Indonesia"],
  ["003-030", "kalbe", "Kalbe"],
  ["003-031", "chilmil", "Morinaga Chil Mil"],
  ["003-032", "dmi", "Dewan Masjid Indonesia"],
  ["003-033", "telkomsel", "Telkomsel", "light"],
  ["003-034", "gadjahmada", "Lembaga Bimbingan Belajar Gadjahmada"],
];

const main = async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), "aas-logos-"));
  execFileSync("pdfimages", ["-png", "-p", PDF, path.join(tmp, "logo")], { stdio: "ignore" });

  const files = await readdir(tmp);
  const available = new Set(
    files.filter((f) => f.startsWith("logo-")).map((f) => f.replace(/^logo-/, "").replace(/\.png$/, "")),
  );

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const partners = [];
  for (const [key, slug, name, clean, cropBottom] of MAP) {
    if (!available.has(key)) throw new Error(`File ${key} tidak ada di hasil ekstrak PDF`);
    const src = path.join(tmp, "logo-" + key + ".png");

    // Jadikan PNG rata-putih dulu, supaya tahap crop/trim di bawah bekerja
    // pada format gambar biasa (bukan raw).
    let png = await sharp(src).flatten({ background: "#ffffff" }).png().toBuffer();

    if (clean) {
      // Bersihkan artefak dari PDF: checkerboard transparansi, teks samar,
      // dan sudut hitam hasil masking lingkaran.
      const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
      for (let i = 0; i < data.length; i += info.channels) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (clean === "light" && Math.min(r, g, b) > 228) {
          data[i] = data[i + 1] = data[i + 2] = 255;
        }
        if (clean === "corners" && Math.max(r, g, b) < 45) {
          data[i] = data[i + 1] = data[i + 2] = 255;
        }
      }
      png = await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
        .png()
        .toBuffer();
    }

    if (cropBottom) {
      const meta = await sharp(png).metadata();
      // extract harus dipisah dari trim (gabungan keduanya gagal di sharp).
      png = await sharp(png)
        .extract({
          left: 0,
          top: 0,
          width: meta.width,
          height: Math.max(1, Math.round(meta.height * (1 - cropBottom))),
        })
        .png()
        .toBuffer();
    }

    const out = path.join(OUT, `${slug}.webp`);
    await sharp(png)
      .trim({ threshold: 8 })
      .resize({ width: MAX_W, withoutEnlargement: true })
      .webp({ quality: 90, effort: 5 })
      .toFile(out);

    const meta = await sharp(out).metadata();
    partners.push({ slug, name, file: `/img/mitra/${slug}.webp`, width: meta.width, height: meta.height });
  }

  await writeFile(
    DATA,
    JSON.stringify({ generatedAt: new Date().toISOString(), count: partners.length, partners }, null, 2) + "\n",
    "utf8",
  );

  await rm(tmp, { recursive: true, force: true });
  console.log(`OK  ${partners.length} logo mitra -> public/img/mitra + src/data/partners.json`);
  console.log(`    dilewati: 002-019 (My Baby, latar hitam), 002-020 (mask), 002-026 (crop terpotong)`);
};

main().catch((e) => {
  console.error("GAGAL:", e.message);
  process.exit(1);
});
