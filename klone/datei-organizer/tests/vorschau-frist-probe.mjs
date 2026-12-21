// Probe 0.4.48 „Vorschau wartet 60 s“ (HS5/Klaus 20.12.: am langsamen Tablet mit Lauf nebenher „Vorschau ging nicht: dauert länger als 20 s“): die Vorschau
// gibt erst nach 60 s auf, während des Wartens stehen Punkte und „… n s“, „Erneut versuchen“ bleibt. Ordner der App nachgestellt, das Original kommt nach 24 s.
//   node tests/vorschau-frist-probe.mjs                        → grün
//   node tests/vorschau-frist-probe.mjs --wurzel <alter Stand> → Gegenprobe (cd85255): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat, readdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : HIER;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".traineddata": "application/octet-stream" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
const { PDFDocument, PDFName } = lib;
async function pdfsIn(d) { const aus = []; for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) aus.push(...await pdfsIn(p)); else if (/\.pdf$/i.test(e.name)) aus.push(p); } return aus; }
const briefe = [];
for (const f of (await pdfsIn(join(HIER, "testdaten/Eingang"))).sort()) { try { const d = await PDFDocument.load(readFileSync(f)); if (d.getPageCount() === 1) briefe.push(d); } catch { /* */ } }
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const d = await PDFDocument.create();
{ const [s] = await d.copyPages(briefe[0], [0]); d.addPage(s); }
const scan = Buffer.from(await d.save({ useObjectStreams: false }));
let langsam = 0; // ms Wartezeit je Lesen des Originals (ab dem Öffnen der Vorschau)
const st = { phase: new Map([["Scan_007.pdf", scan]]), arbeit: new Map(), offen: new Map(), id: 0, angelegt: 0 };
const liste = (pfad) => pfad === "_Organizer-Arbeit" ? [...st.arbeit].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1 })) : pfad ? [] : [...[...st.phase].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1765000000000 })), ...(st.arbeit.size ? [{ name: "_Organizer-Arbeit", art: "ordner", groesse: 0 }] : [])];
const datei = (pfad) => pfad.startsWith("_Organizer-Arbeit/") ? st.arbeit.get(pfad.slice(18)) : st.phase.get(pfad);
let haengen = 0, zurueckGelesen = 0, zweiteZeile = 0; // > 0: der n-te Brief hängt beim Anlegen (nie fertig)
async function rufen(op, a = {}) {
  switch (op) {
    case "waehlen": return { token: "t", name: "Scans", id: "g1" };
    case "gemerkt": return { ordner: [{ id: "g1", name: "Scans", da: true }] };
    case "wieder": return { token: "t", name: "Scans" };
    case "liste": return { eintraege: liste(a.pfad || "") };
    case "lesen": { if (langsam) await new Promise((ok) => setTimeout(ok, langsam)); if (String(a.pfad).startsWith("_Organizer-Arbeit/")) zurueckGelesen++; const b = datei(a.pfad); if (!b) { const e = new Error("DO_NICHT_GEFUNDEN"); e.code = "DO_NICHT_GEFUNDEN"; throw e; } return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
    case "beginn": { st.angelegt++; if (haengen && st.angelegt === haengen) return new Promise(() => {}); const n = String(a.pfad).slice(18); if (st.arbeit.has(n)) { const e = new Error("TRESOR_DATEI_DA"); e.code = "TRESOR_DATEI_DA"; throw e; } const id = `w${++st.id}`; st.offen.set(id, { n, teile: [] }); return { id }; }
    case "anhaengen": { st.offen.get(a.id).teile.push(Buffer.from(a.data, "base64")); return { size: 0 }; }
    case "fertig": { const w = st.offen.get(a.id); const b = Buffer.concat(w.teile); st.arbeit.set(w.n, b); st.offen.delete(a.id); return { size: b.length, sha256: "" }; }
    case "entfernen": { st.arbeit.delete(String(a.pfad).slice(18)); return { ok: true }; }
  }
  throw new Error("DO_UNBEKANNT");
}
const browser = await chromium.launch();
try {
  const c = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await c.exposeBinding("__ff", (_q, op, a) => rufen(op, a));
  await c.addInitScript(() => {
    const r = (op) => (a) => window.__ff(op, a);
    window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }) };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: { ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"), dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig"), arbeitEntfernen: r("entfernen") } } };
  });
  const p = await c.newPage(); p.on("dialog", (x) => void x.accept()); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + "#ordner");
  await p.locator("[data-ablage]").click();
  await p.locator("[data-gewaehlt-einlesen]").click({ timeout: 30000 });
  await p.waitForFunction(() => document.querySelectorAll("[data-auge]").length > 0, null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(1000);
  langsam = 24000; // das Auge zeigt die PDF gleich (kein zweiter Tipp) – das Original kommt erst nach 24 s
  await p.evaluate(() => { window.__vfGesehen = ""; window.__sek = ""; new MutationObserver(() => { const e = document.querySelector("[data-steckbrief] [data-vorschau-fehler]"); if (e && !window.__vfGesehen) window.__vfGesehen = e.textContent; const s = document.querySelector("[data-steckbrief] [data-vorschau-laedt]"); if (s) window.__sek = s.textContent; }).observe(document.body, { subtree: true, childList: true, characterData: true }); });
  await p.locator("[data-auge]").first().click();
  await p.waitForTimeout(22500);
  const beiZwanzig = await p.evaluate(() => ({ fehler: window.__vfGesehen || "", warte: document.querySelector("[data-steckbrief] [data-vorschau-laedt]")?.textContent || "" }));
  soll(`Nach 22 s noch keine Meldung „dauert länger …“ („${beiZwanzig.fehler}“)`, !beiZwanzig.fehler);
  soll(`Während des Wartens Punkte und Sekunden („${beiZwanzig.warte}“)`, /\b2\d s\b/.test(beiZwanzig.warte));
  await p.waitForTimeout(6000);
  const fertig = await p.evaluate(() => ({ fehler: window.__vfGesehen || "", vorschau: !!document.querySelector("[data-steckbrief] [data-pdf-vorschau] img, [data-steckbrief] [data-pdf-vorschau] canvas, [data-steckbrief] [data-pdf-vorschau]") }));
  soll(`Kommt das Original nach 24 s, steht die Vorschau da – ohne Fehlermeldung (${fertig.vorschau ? "Vorschau da" : "keine Vorschau"}${fertig.fehler ? `, „${fertig.fehler}“` : ""})`, fertig.vorschau && !fertig.fehler);
  // „Erneut versuchen“ bleibt: Frist kurz gestellt, die Zeile hat den Knopf
  langsam = 3000;
  await p.locator("[data-steckbrief] [data-original]").first().click().catch(() => {}); await p.waitForTimeout(300); // zu
  await p.evaluate(() => { window.__vorschauFrist = 1; window.__vfGesehen = ""; });
  await p.locator("[data-steckbrief] [data-original]").first().click().catch(() => {}); await p.waitForTimeout(800);
  const vf = (await p.locator("[data-steckbrief] [data-vorschau-fehler]").innerText().catch(() => "")) || await p.evaluate(() => window.__vfGesehen || "");
  soll(`Scheitert es doch: Grund und „Erneut versuchen“ („${vf.slice(0, 70)}“)`, /Vorschau ging nicht/.test(vf) && /Erneut versuchen/.test(vf));
  soll("Keine Seitenfehler", fehler.length === 0, fehler.join(" | "));
} finally { await browser.close(); server.close(); }
console.log(`\nVorschau-Frist: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
