/**
 * Prefix path aset dengan BASE_URL supaya situs tetap jalan kalau di-host
 * di sub-path (mis. GitHub Pages: /Company-Profile-Kreasi/).
 */
const base = import.meta.env.BASE_URL.replace(/\/+$/, "");

export const asset = (path: string) => `${base}/${path.replace(/^\/+/, "")}`;

export const srcset = (sources: { w: number; file: string }[]) =>
  sources.map((s) => `${asset(s.file)} ${s.w}w`).join(", ");
