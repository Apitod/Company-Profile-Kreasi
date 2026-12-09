/**
 * prepare-brand.mjs
 * Logo resmi -> public/img/brand/logo.png (transparan) + logo.webp
 *
 * Sumber: Asset Company Profile/Logo Kreasi Management.jpg
 * Jalankan: npm run brand
 */

import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "Asset Company Profile", "Logo Kreasi Management.jpg");
const OUT_DIR = path.join(ROOT, "public", "img", "brand");
const MAX_W = 900;

const main = async () => {
  await mkdir(OUT_DIR, { recursive: true });

  // Latar putih TIDAK di-key: logo ini punya detail putih di dalam huruf, dan keying
  // bikin bolong. Di situs dipakai `mix-blend-mode: multiply` supaya putihnya menyatu
  // dengan latar cream; di DOCX latarnya memang putih.
  const base = sharp(SRC)
    .flatten({ background: "#ffffff" })
    .trim({ threshold: 10 })
    .resize({ width: MAX_W, withoutEnlargement: true });

  await base.clone().png({ compressionLevel: 9 }).toFile(path.join(OUT_DIR, "logo.png"));
  await base.clone().webp({ quality: 92, effort: 6 }).toFile(path.join(OUT_DIR, "logo.webp"));

  const meta = await sharp(path.join(OUT_DIR, "logo.png")).metadata();
  console.log(`OK  logo ${meta.width}x${meta.height} -> public/img/brand/`);

  // Mark saja (emblem K+S tanpa tulisan) untuk header yang sempit.
  // Batas potong dicari pada logo.png yang sudah di-trim (geometri sama dengan extract).
  const { data: raw, info: ri } = await sharp(path.join(OUT_DIR, "logo.png"))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let split = Math.round(ri.height * 0.6);
  for (let y = Math.floor(ri.height * 0.4); y < ri.height; y++) {
    let ink = 0;
    for (let x = 0; x < ri.width; x++) {
      const i = (y * ri.width + x) * ri.channels;
      if (Math.min(raw[i], raw[i + 1], raw[i + 2]) < 235) ink++;
    }
    if (ink < 2) { split = y; break; }
  }

  // extract dan trim tidak boleh satu pipeline di sharp (bad extract area).
  const cropped = await sharp(path.join(OUT_DIR, "logo.png"))
    .extract({ left: 0, top: 0, width: ri.width, height: split })
    .png()
    .toBuffer();
  const mark = await sharp(cropped).trim({ threshold: 10 }).resize({ height: 400, withoutEnlargement: true });
  await mark.clone().png({ compressionLevel: 9 }).toFile(path.join(OUT_DIR, "logo-mark.png"));
  await mark.clone().webp({ quality: 92, effort: 6 }).toFile(path.join(OUT_DIR, "logo-mark.webp"));
  const mm = await sharp(path.join(OUT_DIR, "logo-mark.png")).metadata();
  console.log(`OK  mark ${mm.width}x${mm.height} -> public/img/brand/`);
};

main().catch((e) => {
  console.error("GAGAL:", e.message);
  process.exit(1);
});
