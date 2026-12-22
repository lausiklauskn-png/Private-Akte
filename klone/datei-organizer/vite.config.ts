import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// Reine Browser-App wie die Familienakte: keine Serverfunktionen, relative Pfade.
// Quelle in src/, gebaut nach app/ (wird mitgeliefert, damit GitHub Pages sie ohne eigenen Bauschritt zeigt).
// Zwei Seiten: der Datei-Organizer (index.html) und der Pseudonymisierer (pseudonymisierer.html, Klaus 14.11.2026).
/** 0.4.54 (Fund des Familienbüros, über HS5): „max-width: 900px“ als „width<=900px“ geschrieben übergehen ältere WebViews (Android 12 ab Werk) samt der ganzen Regel. Steht das im gebauten CSS, bricht der Bau ab. */
export const neueSchreibweise = (css: string): string[] => (css.match(/@(?:media|container)[^{]*\{/g) || []).filter((m) => /[<>]/.test(m));
const alteWebViews = (): Plugin => ({ name: "alte-webviews", generateBundle(_o, bundle) {
  for (const [datei, d] of Object.entries(bundle)) if (d.type === "asset" && datei.endsWith(".css")) { const da = neueSchreibweise(String(d.source)); if (da.length) this.error(`${datei}: neue Schreibweise, die ältere WebViews übergehen: ${da.slice(0, 3).join(" ")}`); }
} });
export default defineConfig({
  root: fileURLToPath(new URL("./src", import.meta.url)),
  base: "./",
  plugins: [react(), alteWebViews()],
  build: {
    outDir: fileURLToPath(new URL("./app", import.meta.url)), emptyOutDir: true, cssTarget: "chrome87", chunkSizeWarningLimit: 1500,
    rollupOptions: { input: { index: fileURLToPath(new URL("./src/index.html", import.meta.url)), pseudonymisierer: fileURLToPath(new URL("./src/pseudonymisierer.html", import.meta.url)) } },
  },
  server: { port: 5174 },
});
