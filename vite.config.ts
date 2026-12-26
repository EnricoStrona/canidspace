import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * Versione solo statica del campo 3D, senza server: `npm run build`
 * scrive in dist/ i file da servire con GitHub Pages. I percorsi sono
 * relativi, quindi funziona anche in una sottocartella (utente.github.io/repo/).
 */
export default defineConfig({
  root: fileURLToPath(new URL("./static", import.meta.url)),
  base: "./",
  publicDir: fileURLToPath(new URL("./public", import.meta.url)),
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { outDir: fileURLToPath(new URL("./dist", import.meta.url)), emptyOutDir: true },
  plugins: [tailwindcss(), viteReact()],
});
