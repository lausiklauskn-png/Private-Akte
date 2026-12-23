// Probe Lernbericht (HS2 10.12.2026): eine schlanke Zeile in den Einstellungen, Bericht erst nach Klick, nur Zählwerte – keine Dateinamen,
// Pfade, Absender oder Texte; Größenbegrenzung; „Zurücksetzen“ löscht die Klickwege. Erfundene Dateien (Testordner).
// Aufruf: node tests/lernbericht-probe.mjs [--wurzel <Ordner mit app/ und testdaten/>] [--gegenprobe]  (Gegenprobe: alter Stand → ROT)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const args = process.argv.slice(2), G = args.includes("--gegenprobe");
const WURZEL = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } }); await ctx.addInitScript(() => { try { if (localStorage.getItem("do-einst-offen-v1") === null) localStorage.setItem("do-einst-offen-v1", "lernbericht"); } catch { /* */ } }); // 0.4.52: Abschnitt der Einstellungsliste offen
  const p = await ctx.newPage();
  const f = []; p.on("pageerror", (e) => f.push(String(e))); p.on("dialog", (d) => d.accept());
  await p.goto(basis + "#ordner"); await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }); await p.waitForTimeout(600);
  await p.evaluate(() => { location.hash = "sortieren"; });
  for (let i = 0; i < 4; i++) { const k = p.locator("[data-naechstes]"); if (await k.count() && await k.isEnabled()) { await k.click(); await p.waitForTimeout(300); } }
  await p.locator("[data-pruef] [data-stimmt]").first().click({ timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(600);
  const dateien = await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok(t.result?.dateien || []); }; }; }));
  await p.evaluate(() => { location.hash = "einstellungen"; }); await p.waitForTimeout(500);
  const karte = await p.locator("[data-lernbericht]").boundingBox().catch(() => null);
  soll(`Einstellungen: „Lernbericht“ als schlanke Zeile (${karte ? Math.round(karte.height) : "–"} px), Bericht noch nicht sichtbar`, !!karte && karte.height <= 90 && await p.locator("[data-lernbericht-text]").count() === 0);
  await p.locator("[data-lernbericht-erstellen]").click().catch(() => {});
  const text = await p.locator("[data-lernbericht-text]").innerText({ timeout: 5000 }).catch(() => "");
  let b = null; try { b = JSON.parse(text); } catch { /* rot */ }
  soll("Bericht nach Klick: Format, Zeitraum, Dateien gezählt", !!b && b.format === "datei-organizer-lernbericht" && b.dateien?.gesamt === dateien.length && b.dateien.gesamt > 50);
  soll("Klickwege gezählt (Seite Sortieren, Sieb weiter)", !!b && (b.klickwege["seite.sortieren"] || 0) >= 1 && (b.klickwege["sieb.weiter"] || 0) >= 1, JSON.stringify(b?.klickwege));
  soll("Korrekturen und Sicherheit je Feld (nur Zahlen)", !!b && Object.values(b.korrekturen).reduce((n, k) => n + k.bestaetigt + k.geaendert, 0) >= 1 && Object.values(b.sicherheit).every((s) => Number.isInteger(s.sicher) && Number.isInteger(s.unsicher)));
  const geheim = [...new Set(dateien.flatMap((d) => [d.name, d.pfad, d.felder?.absender?.wert, d.felder?.betrifft?.wert]).filter((x) => typeof x === "string" && x.length >= 5))];
  const leck = geheim.filter((g) => text.includes(g));
  soll(`keine Dateinamen, Pfade, Absender, Personen im Bericht (${geheim.length} geprüft)`, !!b && geheim.length > 50 && leck.length === 0, leck.slice(0, 3).join(" | "));
  soll(`Größenbegrenzung: ${new TextEncoder().encode(text).length} Byte ≤ 16 KB`, !!b && new TextEncoder().encode(text).length <= 16 * 1024);
  soll("„Kopieren“ und „Als Datei teilen“ da", await p.locator("[data-lernbericht-kopieren]").count() === 1 && await p.locator("[data-lernbericht-teilen]").count() === 1);
  await p.locator("[data-lernbericht-zuruecksetzen]").click().catch(() => {});
  const nach = await p.locator("[data-lernbericht-text]").innerText({ timeout: 3000 }).catch(() => "");
  let b2 = null; try { b2 = JSON.parse(nach); } catch { /* rot */ }
  soll("„Zurücksetzen“ löscht die Klickwege, die Sortierung bleibt", !!b2 && Object.keys(b2.klickwege).length === 0 && b2.dateien.gesamt === b.dateien.gesamt);
  soll("nichts über den Rand (360 px), keine Fehler", await p.evaluate(() => document.documentElement.scrollWidth <= 360) && f.length === 0, f.join(" | "));
  await ctx.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT`); process.exit(rot >= 6 ? 0 : 1); }
console.log(`Lernbericht: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
