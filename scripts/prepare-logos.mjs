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
const LOGO_VERSION = 2; // naikkan tiap regenerasi: URL aset di-cache immutable 1 tahun
const MAX_W = 400;
const MAX_H = 200;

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


/**
 * Buang latar putih dengan flood-fill dari tepi, tapi konten "disegel" dulu
 * (dilasi 2px) supaya fill tidak bocor lewat celah anti-alias ke bagian dalam logo.
 * Putih di dalam logo tetap utuh.
 */
const transparentBg = async (png) => {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels } = info;
  const T = 238;
  const n = W * H;

  // Pra-bersih: banyak gambar di PDF punya latar pola kotak-kotak abu-abu / noise scan.
  // Semua piksel netral-terang (min >= 200, saturasi rendah) dianggap putih polos dulu.
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mn = Math.min(r, g, b);
    const mx = Math.max(r, g, b);
    if ((mn >= 200 && mx - mn <= 20) || (mn >= 186 && mx - mn <= 12)) {
      data[i] = data[i + 1] = data[i + 2] = 255;
    }
  }

  const isWhite = (idx) => {
    const i = idx * channels;
    return data[i] >= T && data[i + 1] >= T && data[i + 2] >= T;
  };

  // 1. konten = piksel tidak putih
  const content = new Uint8Array(n);
  for (let idx = 0; idx < n; idx++) if (!isWhite(idx)) content[idx] = 1;

  // 2. dilasi 2px -> seal (menutup celah 1-2 px di tepi logo)
  let seal = content;
  for (let pass = 0; pass < 2; pass++) {
    const next = Uint8Array.from(seal);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const idx = y * W + x;
        if (seal[idx]) continue;
        if (
          (x > 0 && seal[idx - 1]) || (x < W - 1 && seal[idx + 1]) ||
          (y > 0 && seal[idx - W]) || (y < H - 1 && seal[idx + W])
        ) next[idx] = 1;
      }
    }
    seal = next;
  }

  // 3. flood-fill latar dari tepi, hanya melewati area yang tidak disegel
  const bg = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0, tail = 0;
  const push = (idx) => {
    if (!bg[idx] && !seal[idx]) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };
  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % W, y = (idx / W) | 0;
    if (x > 0) push(idx - 1);
    if (x < W - 1) push(idx + 1);
    if (y > 0) push(idx - W);
    if (y < H - 1) push(idx + W);
  }

  let cleared = 0;
  for (let idx = 0; idx < n; idx++) cleared += bg[idx];

  // Kalau hampir tidak ada latar yang terdeteksi (logo full-bleed), biarkan apa adanya.
  if (cleared < n * 0.03) {
    const meta = await sharp(png).metadata();
    return { png, box: { left: 0, top: 0, width: meta.width, height: meta.height } };
  }

  // 4. alpha 0 untuk latar, 255 untuk konten; tepi dilunakkan
  const alpha = Buffer.alloc(n, 255);
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let idx = 0; idx < n; idx++) {
    if (bg[idx]) { alpha[idx] = 0; continue; }
    const x = idx % W, y = (idx / W) | 0;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  if (maxX < 0) return { png, box: null };

  // Catatan: jangan blur buffer alpha lewat sharp .raw() — outputnya bisa balik
  // 2 channel sehingga baris mask bergeser (logo jadi bergaris). Cukup pakai apa adanya.
  const soft = alpha;

  const out = await sharp(data, { raw: { width: W, height: H, channels } })
    .joinChannel(soft, { raw: { width: W, height: H, channels: 1 } })
    .png()
    .toBuffer();

  return { png: out, box: { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 } };
};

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

    // Fruit City di PDF-nya berbentuk lingkaran dengan sudut hitam.
    // Masking bulat dulu, baru latar putihnya dibuang oleh flood-fill.
    if (slug === "fruit-city") {
      const m = await sharp(png).metadata();
      const w = m.width ?? 1, h = m.height ?? 1;
      const circle = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 2 - 1}" fill="#fff"/></svg>`,
      );
      png = await sharp(png).composite([{ input: circle, blend: "dest-in" }]).png().toBuffer();
    }

    // Buang latar + potong ke kotak konten asli.
    const cut = await transparentBg(png);

    let img = sharp(cut.png);
    if (cut.box) img = img.extract(cut.box);
    const out = path.join(OUT, `${slug}.webp`);
    await img.resize({ width: MAX_W, height: MAX_H, fit: "inside", withoutEnlargement: true }).webp({ quality: 92, alphaQuality: 100, effort: 5 }).toFile(out);

    const meta = await sharp(out).metadata();
    partners.push({
      slug,
      name,
      file: `/img/mitra/${slug}.webp?v=${LOGO_VERSION}`,
      width: meta.width,
      height: meta.height,
      ratio: +( (meta.width ?? 1) / (meta.height ?? 1) ).toFixed(3),
    });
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
