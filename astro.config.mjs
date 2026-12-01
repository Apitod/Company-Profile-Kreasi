import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : undefined;

export default defineConfig({
  // Domain & sub-path diisi lewat env supaya canonical/OG/aset tidak salah:
  //   SITE_URL=https://domain.id BASE_PATH=/sub-path npm run build
  // Di Vercel otomatis memakai domain produksi project.
  site: process.env.SITE_URL ?? vercelUrl ?? "https://example.com",
  base: process.env.BASE_PATH ?? "/",
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    inlineStylesheets: "auto",
  },
});
