// Probe 0.4.56 (Klaus 23.12.2026 über HS5): Impressum, Datenschutz, Haftungsausschluss, Lizenz in den Einstellungen, keine Fußzeile, höchstens zwei Tipps. Web, Android, Windows (Hülle nachgestellt), 360 und 1280.
//   node tests/recht-probe.mjs [--fotos] → grün · --app <alter Stand> → Gegenprobe ROT (exit 1)
import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url)), arg = (n) => process.argv.includes(n), APP = arg("--app") ? process.argv[process.argv.indexOf("--app") + 1] : HIER, FOTOS = arg("--fotos") && join(HIER, "docs/vorschau/0.4.56");
if (FOTOS) await mkdir(FOTOS, { recursive: true });
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(APP, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok)); const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`  ✓ ${n}`); } else { rot++; console.log(`  ✗ ROT: ${n}${m ? ` – ${m}` : ""}`); } };
const browser = await chromium.launch(), glatt = (t) => t.replace(/\s+/g, " ").trim();
for (const huelle of ["web", "android", "windows"]) for (const [breite, hoehe] of [[1280, 800], [360, 740]]) {
  const w = `${huelle} ${breite}: `, k = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: FOTOS ? 2 : 1, serviceWorkers: "block" });
  try {
    if (huelle !== "web") await k.addInitScript((h) => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => h, Plugins: {} }; }, huelle);
    const p = await k.newPage(); p.setDefaultTimeout(6000); await p.goto(basis); await p.waitForSelector("[data-app-name]");
    soll(`${w}keine Fußzeile`, await p.locator("footer, [data-fuss]").count() === 0);
    if (breite < 1000) { await p.locator("[data-leiste-griff]").click(); await p.locator("[data-leiste=recht]").click(); } else { await p.locator("[data-einstellungen-knopf]").click(); await p.locator("[data-einst-knopf=recht]").click(); }
    const imp = p.locator("[data-recht=impressum]"); await imp.waitFor({ state: "visible" }); const t = glatt(await imp.innerText());
    soll(`${w}mit zwei Tipps beim Impressum: Anbieter, Anschrift, E-Mail`, /Family-Projekt/.test(t) && /\d{5} \p{Lu}/u.test(t) && /info@family-projekt\.de/.test(t) && /§ 5 DDG/.test(t), t.slice(0, 80));
    if (FOTOS && huelle === "web") await p.screenshot({ path: `${FOTOS}/recht-impressum-${breite}x${hoehe}.png` });
    for (const [id, worte] of [["datenschutz", ["GitHub", "family-projekt.de", "Anthropic", "ChatGPT", "Gemini", "Google", "Hugging Face", "jsDelivr", "nicht immer vollständig", "Beschwerde"]], ["haftung", ["Für private Nutzung und kleine Firmen. Nutzt du die App geschäftlich, bist du selbst verantwortlich für Datenschutz, Aufbewahrungsfristen und Sicherungen. Die App ersetzt keine Steuer- oder Rechtsberatung. Prüfe wichtige Ergebnisse, bevor du dich darauf verlässt.", "ohne Gewähr", "keine Virenprüfung", "KI"]], ["lizenz", ["Alle Rechte vorbehalten", "pdf.js", "Tesseract"]]]) {
      await p.locator(`[data-recht-sprung=${id}]`).click(); const x = glatt(await p.locator(`[data-recht=${id}]`).innerText()), fehlt = worte.filter((y) => !x.includes(y)); soll(`${w}${id} vollständig`, !fehlt.length, `fehlt: ${fehlt.join(", ")}`);
      if (FOTOS && huelle === "web" && id === "datenschutz") await p.waitForTimeout(1200), await p.screenshot({ path: `${FOTOS}/recht-datenschutz-${breite}x${hoehe}.png` });
      if (id === "datenschutz") { await p.waitForTimeout(1200); const lage = await p.evaluate(() => [document.querySelector(".site-header").getBoundingClientRect().bottom, document.querySelector("[data-recht=datenschutz] h2").getBoundingClientRect().top]); soll(`${w}Sprung: Überschrift frei unter dem Kopf`, lage[1] >= lage[0] && lage[1] < 740, lage.join(" / ")); }
    }
    soll(`${w}nichts ragt seitlich hinaus`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  } catch (e) { soll(`${w}abgebrochen: ${String(e.message || e).split("\n")[0]}`, false); }
  await k.close();
}
await browser.close(); server.close(); console.log(`Rechtstexte: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
