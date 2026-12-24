// Probe „Geholte Dateien überstehen das Neuladen“ (0.4.42, Klaus' Test im Rahmen der Familienakte am Android-Tablet):
// einzeln gewählte Dateien lagen nur im Arbeitsspeicher – nach dem Neuladen (im Rahmen: „‹ Akte“ und zurück) war die Datei „nicht
// erreichbar“, im Stapel-Fenster nicht lesbar und fehlte bei der Übergabe. Jetzt liegt eine Kopie im Gerätespeicher der App.
// Ablauf: zwei Dateien holen (eine PDF, ein Bild) → Stapel-Schritt „Weiter ohne Trennen“ → Seite neu laden → Liste da, PDF im
// Stapel-Schritt lesbar, Übergabe an die Hülle vollständig (nichts „fehlt“); Belegung und Grenze stehen auf der Ordner-Seite.
// Aufruf: node tests/dateien-probe.mjs [--wurzel <Ordner mit app/ und testdaten/>] [--gegenprobe]
//   --gegenprobe: gegen app/ aus main 0a7afa9 – dort MUSS die Datei nach dem Neuladen fehlen (exit 0, wenn rot).
import { fertigUndZurAkte } from "./_fertig.mjs";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const args = process.argv.slice(2), G = args.includes("--gegenprobe");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const WURZEL = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : HIER;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const PDF = join(HIER, "testdaten/Eingang/Durcheinander/Dokument(3).pdf"), BILD = join(HIER, "testdaten/Eingang/Bilder/ohne_Daten.jpg");
const zahl = (p) => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { try { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok((t.result?.dateien || []).map((d) => d.pfad)); }; t.onerror = () => ok([]); } catch { ok([]); } }; r.onerror = () => ok([]); }));
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  // Hülle wie im Rahmen: nimmt das Paket an und merkt sich, was kam und was „fehlte“.
  await ctx.addInitScript(() => { window.DO_RAHMEN = { name: "Probe-Akte", uebergeben: async (p) => { window.__paket = { namen: p.dateien.map((d) => d.datei.name), groessen: p.dateien.map((d) => d.datei.size), fehlen: p.fehlen }; return { ok: true }; } }; });
  const p = await ctx.newPage(); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(600);
  await p.locator("main input[type=file][multiple]:not([webkitdirectory])").first().setInputFiles([PDF, BILD]);
  // Neuer Stand: Stapel-Schritt ③, weil eine PDF dabei ist – „Weiter ohne Trennen“. Alter Stand: liest sofort.
  const stapel = await p.waitForSelector("[data-stapel-pruefen]", { timeout: 6000 }).then(() => true).catch(() => false);
  if (!G) soll("Holen mit PDF: der Stapel-Schritt öffnet sich mit der gewählten PDF", stapel && await p.locator("[data-stapel-pruefen=Wählen] .stapel-liste li").count() === 1);
  if (stapel) { await p.locator("[data-stapel-ohne-trennen]").click(); await p.locator("[data-stapel-fertig]").click({ timeout: 20000 }); }
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }); await p.waitForTimeout(1200);
  const vorher = await zahl(p);
  soll(`Beide Dateien stehen in der Liste (${vorher.length})`, vorher.length === 2);
  if (!G) { const b = await p.locator("[data-kopien-stand]").innerText().catch(() => ""); soll(`Ordner-Seite nennt Belegung und Grenze („${b.trim().slice(0, 70)}“)`, /2 Dateien/.test(b) && /MB/.test(b) && /500/.test(b)); }
  // ---- Neuladen (im Rahmen: „‹ Akte“ und zurück) ----
  await p.reload(); await p.waitForTimeout(1500);
  const nachher = await zahl(p);
  soll(`Nach dem Neuladen steht die Liste noch (${nachher.length})`, nachher.length === 2);
  // Stapel-Schritt: die PDF aus der Liste ist lesbar (kein „nicht erreichbar“)
  if (!G) {
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
    await p.locator("[data-stapel-oeffnen]").click(); await p.waitForSelector("[data-stapel-pruefen=Wählen]");
    await p.locator("[data-stapel-eingang]").first().check(); await p.locator("[data-stapel-weiter]").first().click().catch(() => {});
    const lesbar = await p.waitForSelector("[data-stapel-pruefen=Trennen] .pdf-leser, [data-stapel-pruefen=Trennen] [data-stapel-briefe]", { timeout: 60000 }).then(() => true).catch(() => false);
    const meldung = await p.locator("[data-stapel-pruefen] [role=alert], [data-stapel-pruefen] .form-error").allInnerTexts().catch(() => []);
    soll("Nach dem Neuladen: die PDF ist im Stapel-Schritt lesbar (Seiten da, kein „nicht erreichbar“)", lesbar && !meldung.some((t) => /nicht erreichbar/.test(t)), meldung.join(" | "));
    await p.locator("[data-stapel-schliessen]").click().catch(() => {}); await p.waitForTimeout(400);
  }
  // Übergabe an die Hülle: beide Dateien kommen an, nichts fehlt
  await fertigUndZurAkte(p); await p.waitForTimeout(600);
  await p.locator("[data-uebergeben]").first().click(); await p.waitForFunction(() => window.__paket, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(300);
  const paket = await p.evaluate(() => window.__paket || null);
  soll(`Übergabe nach dem Neuladen: beide Dateien mit Inhalt, nichts „fehlt“ (${paket ? `${paket.namen.length} da, ${paket.fehlen.length} fehlen` : "kein Paket"})`, !!paket && paket.namen.length === 2 && paket.fehlen.length === 0 && paket.groessen.every((g) => g > 100));
  if (!G) soll("keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 2).join(" | "));
  await ctx.close();
} finally { await browser.close(); server.close(); }
console.log(`Dateien überstehen das Neuladen: ${gruen} grün · ${rot} ROT`);
if (G) { if (!rot) { console.log("Gegenprobe FEHLGESCHLAGEN: der alte Stand müsste rot sein"); process.exit(1); } process.exit(0); }
process.exit(rot ? 1 : 0);
