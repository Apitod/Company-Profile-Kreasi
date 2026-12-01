/**
 * make-og.mjs
 * Membuat public/img/og.jpg (1200x630) untuk kartu pratinjau WhatsApp/OG.
 * Dijalankan manual: npm run og
 */

import path from "node:path";
import sharp from "sharp";
import manifest from "../src/data/gallery.json" with { type: "json" };

const ROOT = process.cwd();
const W = 1200;
const H = 630;

const pickPhoto = () => {
  const cats = manifest.categories.filter((c) => c.photoCount > 0);
  const preferred =
    cats.find((c) => c.slug === "fruit-city")?.photos[1] ??
    cats.find((c) => c.slug === "joy-land-2-2026")?.photos[2] ??
    cats[0]?.photos[0];
  return path.join(ROOT, "public", preferred.src);
};

const text = (content, font, color, spacing = 0) => {
  const escaped = content.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const body = spacing ? escaped.split("").join(String.fromCharCode(8202).repeat(spacing)) : escaped;
  return sharp({
    text: {
      text: `<span foreground="${color}">${body}</span>`,
      font,
      rgba: true,
      dpi: 72,
    },
  })
    .png()
    .toBuffer();
};

const main = async () => {
  const photo = pickPhoto();

  const base = await sharp(photo).resize(W, H, { fit: "cover", position: "attention" }).toBuffer();

  const scrim = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#16213e" stop-opacity="0.97"/>
          <stop offset="52%" stop-color="#16213e" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#17408f" stop-opacity="0.55"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>
      <rect x="0" y="${H - 14}" width="${W}" height="14" fill="#ffc940"/>
    </svg>`,
  );

  const brand = await text("Kreasi", "sans bold 96", "#ffffff");
  const tagline = await text("Manajemen acara edukasi & permainan", "sans 34", "#dbe6ff");
  const meta = await text(`${manifest.totalPhotos} foto · ${manifest.categoryCount} kategori acara`, "sans 27", "#ffc940");

  await sharp(base)
    .composite([
      { input: scrim, top: 0, left: 0 },
      { input: brand, top: 232, left: 80 },
      { input: tagline, top: 355, left: 84 },
      { input: meta, top: 412, left: 84 },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(ROOT, "public", "img", "og.jpg"));

  console.log("OK  public/img/og.jpg");
};

main().catch((e) => {
  console.error("GAGAL:", e.message);
  process.exit(1);
});
