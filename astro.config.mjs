import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Domain & sub-path diisi lewat env supaya canonical/OG/aset tidak salah:
  //   SITE_URL=https://domain.id BASE_PATH=/sub-path npm run build
  site: process.env.SITE_URL ?? "https://example.com",
  base: process.env.BASE_PATH ?? "/",
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    inlineStylesheets: "auto",
  },
});
