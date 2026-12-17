// Probe Knopf und Gesundheit (HS4/Klaus 17.12.2026, Foto 06:40): „Mit KI bearbeiten (240)“ versprach 240, der Kopierweg schickt Teile;
// Befund/Röntgenpraxis standen in der Auswahl. Erfundene Dateien.
//  · Kopierweg: Knopf „Mit KI bearbeiten · 61 in 2 Teilen“
//  · Gesundheit ab Werk nicht gesendet („1 Gesundheitsunterlage geht nicht mit · freigeben“), Haken „freigeben“ ab Werk aus
//   node tests/ki-gesund-probe.mjs                        → grün
//   node tests/ki-gesund-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden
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
const txt = (name, s) => ({ name, mimeType: "text/plain", buffer: Buffer.from(s) });
const NOTIZEN = Array.from({ length: 60 }, (_, i) => txt(`Notiz_${String(i + 1).padStart(2, "0")}.txt`, `Notiz ${i + 1} zum Verein\nThema Nummer ${i + 1}: Sommerfest und Kasse.\nGezeichnet der Vorstand`));
const BEFUND = txt("Befund_Roentgen.txt", "Röntgenpraxis am Markt\nDr. med. Anna Beispielfrau\nBefundbericht vom 03.11.2026\nKnie links ohne Befund. Kontrolle in sechs Wochen.");
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript(() => { window.__kopiert = []; window.open = () => null;
    try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
    try { localStorage.setItem("do-ki-rueckfragen", "aus"); localStorage.setItem("do-ki-weg", "kopieren"); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ } });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles([...NOTIZEN, BEFUND]);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /61 Dateien|61 im Eingang/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(300);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(500); }
  console.log("Knopf sagt, was ein Schritt erledigt");
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
  await p.locator("[data-ordner-alle]").check().catch(() => {}); await p.waitForTimeout(200);
  const knopf = (await p.locator("[data-ordner-ki]").getAttribute("aria-label").catch(() => "")) || "";
  soll(`Kopierweg: „${knopf}“ nennt die Teile statt einer Zahl, die nicht in einem Schritt geht`, /Mit KI bearbeiten · 61 in 2 Teilen/.test(knopf));
  console.log("Gesundheit ab Werk nicht an die KI");
  await p.locator("[data-ordner-ki]").click().catch(() => {}); await p.waitForTimeout(400);
  soll("Hinweis „1 Gesundheitsunterlage geht nicht mit · Diese 1 jetzt mitsenden“", /1 Gesundheitsunterlage geht nicht mit/.test(await p.locator("[data-ki-gesundheit]").innerText().catch(() => "")) && /Diese 1 jetzt mitsenden/.test(await p.locator("[data-ki-gesundheit-frei]").innerText().catch(() => "")));
  await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
  const alle = [];
  for (let i = 0; i < 3; i++) { await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(300); alle.push((await p.evaluate(() => window.__kopiert.at(-1))) || ""); const w = p.locator("[data-ki-teil-weiter], [data-ki-naechster]"); if (await w.count()) await w.first().click().catch(() => {}); else break; }
  const auftraege = await p.evaluate(() => window.__kopiert.join("\n---\n"));
  soll("Der Befund geht in keinen Auftrag (kein „Knie“, keine „Röntgenpraxis“)", /Notiz \d+ zum Verein/.test(auftraege) && !/Knie links|Röntgenpraxis|Beispielfrau/.test(auftraege));
  // HS4 17.12. (wie FA M5): „mitsenden“ gilt nur für diesen Lauf (Rückfrage), der dauerhafte Schalter (Einstellungen) bleibt aus
  await p.locator("[data-ki-gesundheit-frei]").click().catch(() => {}); await p.waitForTimeout(300);
  const dauerhaft = await p.evaluate(() => localStorage.getItem("do-ki-gesundheit"));
  soll(`„Diese 1 jetzt mitsenden“: Hinweis weg, dauerhafter Schalter unverändert (${dauerhaft})`, !/nicht mit/.test(await p.locator("[data-ki-gesundheit]").innerText().catch(() => "")) && dauerhaft !== "frei");
  soll("keine Fehler in Seite und Konsole", fehler.length === 0, fehler.slice(0, 3).join(" | "));
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 2)`); process.exit(rot >= 2 ? 1 : 0); } // rot genug = Fehlercode (die CI erwartet bei der Gegenprobe einen Fehlercode)
console.log(`Knopf/Gesundheit: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
