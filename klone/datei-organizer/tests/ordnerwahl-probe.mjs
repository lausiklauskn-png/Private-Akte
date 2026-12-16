// Probe Ordnerwahl mit Unterordnern (0.4.42, Klaus am Android-Tablet: „Ordner wählen …“ im Stapel-Fenster und „Ordner hochladen“ ließen nur
// einzelne Dateien zu). Ordner mit 2 PDFs und einem Unterordner mit 1 PDF ergibt 3 Dateien – über die Ordnerwahl des Browsers
// (showDirectoryPicker, hier nachgestellt) und über die Ordnerwahl der Hülle (DO_RAHMEN.ordnerWaehlen, wie Android im Rahmen).
// Gegenprobe im selben Lauf: die Einzeldatei-Wahl verhält sich unverändert (eine Datei → eine Datei).
// Aufruf: node tests/ordnerwahl-probe.mjs [--wurzel <Ordner mit app/ und testdaten/>] [--gegenprobe]
//   --gegenprobe: gegen app/ aus main 0a7afa9 – die Ordner-Prüfungen MÜSSEN rot sein (exit 0, wenn rot).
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
const pdf = [...await readFile(join(HIER, "testdaten/Eingang/Durcheinander/Dokument(3).pdf"))];
// Ordner „Scanner“: Brief_A.pdf, Brief_B.pdf, Unterordner „2026“ mit Brief_C.pdf (dazu eine versteckte Datei, die nicht zählt)
const aufbau = ({ bytes, mitHuelle }) => {
  const datei = (n) => new File([new Uint8Array(bytes)], n, { type: "application/pdf", lastModified: 1760000000000 });
  const ordner = (name, kinder) => ({ kind: "directory", name, values: async function* () { for (const k of kinder) yield k; } });
  const blatt = (n) => ({ kind: "file", name: n, getFile: async () => datei(n) });
  window.showDirectoryPicker = async () => ordner("Scanner", [blatt("Brief_A.pdf"), blatt("Brief_B.pdf"), blatt(".versteckt"), ordner("2026", [blatt("Brief_C.pdf")])]);
  if (mitHuelle) window.DO_RAHMEN = { name: "Probe-Akte", uebergeben: async () => ({ ok: true }),
    ordnerWaehlen: async () => ({ name: "Scanner", dateien: [["Brief_A.pdf", "Brief_A.pdf"], ["Brief_B.pdf", "Brief_B.pdf"], ["Brief_C.pdf", "2026/Brief_C.pdf"]].map(([n, w]) => Object.defineProperty(datei(n), "ordnerWeg", { value: w })) }) };
};
const browser = await chromium.launch();
try {
  console.log("Stapel-Fenster: „Ordner wählen“ (Browser)");
  { const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.addInitScript(aufbau, { bytes: pdf, mitHuelle: false });
    const p = await ctx.newPage(); p.on("dialog", (d) => d.accept());
    await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
    await p.locator("[data-stapel-oeffnen]").click(); await p.waitForSelector("[data-stapel-pruefen]", { timeout: 10000 }).catch(() => {});
    await p.locator("[data-stapel-ordner-waehlen]").click().catch(() => {}); await p.waitForTimeout(1500);
    const n = await p.locator("[data-stapel-pruefen] .stapel-liste li").count().catch(() => 0);
    soll(`Ordner mit 2 PDFs + Unterordner mit 1 PDF ergibt 3 (${n})`, n === 3);
    // Gegenprobe im Lauf: einzelne PDF über „PDF wählen“ → 1 mehr
    await p.locator("[data-stapel-datei]").setInputFiles({ name: "Einzeln.pdf", mimeType: "application/pdf", buffer: Buffer.from(pdf) }).catch(() => {}); await p.waitForTimeout(600);
    const m = await p.locator("[data-stapel-pruefen] .stapel-liste li").count().catch(() => 0);
    soll(`Einzeldatei-Wahl unverändert: eine Datei kommt dazu (${m})`, m === n + 1);
    await ctx.close(); }
  console.log("Ordner-Seite: „Ordner hochladen“ im Rahmen (Ordnerwahl der Hülle, wie Android)");
  { const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.addInitScript(aufbau, { bytes: pdf, mitHuelle: true });
    const p = await ctx.newPage(); p.on("dialog", (d) => d.accept());
    await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
    await p.locator("[data-ordner-hochladen]").click();
    const stapel = await p.waitForSelector("[data-stapel-ohne-trennen]", { timeout: 8000 }).then(() => true).catch(() => false);
    if (stapel) { await p.locator("[data-stapel-ohne-trennen]").click(); await p.locator("[data-stapel-fertig]").click({ timeout: 20000 }).catch(() => {}); }
    await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(1200);
    const pfade = await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { try { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok((t.result?.dateien || []).map((d) => d.pfad)); }; } catch { ok([]); } }; r.onerror = () => ok([]); }));
    soll(`3 Dateien in der Liste, der Unterordner bleibt im Weg (${pfade.join(", ")})`, pfade.length === 3 && pfade.includes("2026/Brief_C.pdf"));
    await ctx.close(); }
  console.log("Ordner-Seite: „Ordner hochladen“ im Browser (Baustein ordner-waehlen.ts der Familienakte)");
  { const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.addInitScript(aufbau, { bytes: pdf, mitHuelle: false });
    const p = await ctx.newPage(); p.on("dialog", (d) => d.accept());
    await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
    await p.locator("[data-ordner-hochladen]").click();
    const stapel = await p.waitForSelector("[data-stapel-ohne-trennen]", { timeout: 8000 }).then(() => true).catch(() => false);
    if (stapel) { await p.locator("[data-stapel-ohne-trennen]").click(); await p.locator("[data-stapel-fertig]").click({ timeout: 20000 }).catch(() => {}); }
    await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(1200);
    const pfade = await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { try { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok((t.result?.dateien || []).map((d) => d.pfad)); }; } catch { ok([]); } }; r.onerror = () => ok([]); }));
    soll(`Browser: 3 Dateien, versteckte ausgelassen, Unterordner im Weg (${pfade.join(", ")})`, pfade.length === 3 && pfade.includes("2026/Brief_C.pdf"));
    await ctx.close(); }
} finally { await browser.close(); server.close(); }
console.log(`Ordnerwahl: ${gruen} grün · ${rot} ROT`);
if (G) { if (!rot) { console.log("Gegenprobe FEHLGESCHLAGEN: der alte Stand müsste rot sein"); process.exit(1); } process.exit(0); }
process.exit(rot ? 1 : 0);
