import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Domain produksi diisi lewat env supaya canonical/OG tidak salah saat demo:
  //   SITE_URL=https://domain-anda.id npm run build
  site: process.env.SITE_URL ?? "https://example.com",
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    inlineStylesheets: "auto",
  },
});
