import { existsSync } from "node:fs";
import path from "node:path";

const has = (p: string) => existsSync(path.join(process.cwd(), "public", p));

/** Logo lengkap (dengan tulisan) — dipakai footer & cover proposal. WebP lebih dulu (jauh lebih kecil). */
export const brandLogo = ["/img/brand/logo.webp", "/img/brand/logo.png", "/img/brand/logo.svg"].find(has);

/** Mark saja (emblem tanpa tulisan) — dipakai header di samping wordmark teks. */
export const brandMark = ["/img/brand/logo-mark.webp", "/img/brand/logo-mark.png", "/img/brand/logo-mark.svg"].find(has);
