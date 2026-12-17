// Probe „immer dieselbe Kopie“ (HS4/Klaus 17.12.2026): der kopierte Auftrag passt immer zur aktuellen Auswahl.
// Auswahl A = Notiz 1, 2, 4 → Auftrag erstellt; dann Auswahl B = Notiz 1, 3, 4 (gleiche Zahl, gleiche erste und letzte Datei) → „Claude“ kopiert B, nicht A.
//   node tests/ki-frisch-probe.mjs                        → grün
//   node tests/ki-frisch-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const G = process.argv.includes("--wurzel");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const NOTIZEN = Array.from({ length: 6 }, (_, i) => ({ name: `Notiz_${i + 1}.txt`, mimeType: "text/plain", buffer: Buffer.from(`Notiz ${i + 1} zum Verein\nThema Nummer ${i + 1}: Sommerfest und Kasse.\nGezeichnet der Vorstand`) }));
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript(() => { window.__kopiert = []; window.open = () => null;
    try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
    try { localStorage.setItem("do-ki-rueckfragen", "aus"); localStorage.setItem("do-ki-weg", "kopieren"); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ } });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles(NOTIZEN);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /6 Dateien|6 im Eingang/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(300);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(500); }
  const waehle = async (nr) => { await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(300);
    for (let i = 1; i <= 6; i++) { const c = p.locator(`input[aria-label="Notiz_${i}.txt auswählen"]`); if (await c.count()) await c.setChecked(nr.includes(i)).catch(() => {}); }
    await p.locator("[data-ordner-ki]").click().catch(() => {}); await p.waitForTimeout(400); };
  await waehle([1, 2, 4]);
  await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
  await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
  const a = (await p.evaluate(() => window.__kopiert.at(-1))) || "";
  soll("Auswahl A (1, 2, 4): kopiert wird A", /Notiz 2 zum Verein/.test(a) && !/Notiz 3 zum Verein/.test(a), a.slice(0, 120));
  await waehle([1, 3, 4]);
  if (await p.locator("[data-ki-ziel=Claude]").count() === 0) { await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {}); }
  await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(1500);
  const b = (await p.evaluate(() => window.__kopiert.at(-1))) || "";
  soll("Auswahl B (1, 3, 4 – gleiche Zahl, erste und letzte): kopiert wird B, nicht der alte Auftrag A", /Notiz 3 zum Verein/.test(b) && !/Notiz 2 zum Verein/.test(b), b.slice(0, 160));
  // Stand geändert: Notiz 5 von Hand eingeordnet → sie ist fertig und geht beim nächsten Kopieren nicht mehr mit
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(300);
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 1)`); process.exit(rot >= 1 ? 1 : 0); } // rot genug = Fehlercode (die CI erwartet bei der Gegenprobe einen Fehlercode)
console.log(`Frischer Auftrag: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
