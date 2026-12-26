// Probe 0.4.48 „Herkunft je Brief“ (HS5 20.12.: eine erneute Übergabe desselben Scan-Ordners legte in der Akte Doppelte an – neu getrennte Briefe
// haben andere Bytes, die Akte erkannte sie nur an Prüfsumme oder Name+Größe). Jetzt trägt jeder getrennte Brief im Index `herkunft` (Quelldatei,
// deren Größe, Seiten 1-basiert) – auch nach einem Neuladen. Ordner der App nachgestellt (wie teil-fortsetzen), erfundener Stapel aus den Testbriefen.
//   node tests/herkunft-probe.mjs                        → grün
//   node tests/herkunft-probe.mjs --wurzel <alter Stand> → Gegenprobe (cd85255): muss ROT werden
import { fertigUndZurAkte } from "./_fertig.mjs";
import { organizerGegenstueck } from "./fa/organizer-aktualisieren.ts";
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
const N = 6;
const d = await PDFDocument.create();
for (let i = 0; i < N; i++) { const [s] = await d.copyPages(briefe[(i * 5) % briefe.length], [0]); d.addPage(s); }
const scan = Buffer.from(await d.save({ useObjectStreams: false }));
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
    case "lesen": { if (String(a.pfad).startsWith("_Organizer-Arbeit/")) zurueckGelesen++; const b = datei(a.pfad); if (!b) { const e = new Error("DO_NICHT_GEFUNDEN"); e.code = "DO_NICHT_GEFUNDEN"; throw e; } return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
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
    window.DO_RAHMEN = { name: "Familienakte", uebergeben: async (pk) => { window.__paket = { index: pk.index }; return { ok: true }; } };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: { ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"), dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig"), arbeitEntfernen: r("entfernen") } } };
  });
  const p = await c.newPage(); p.on("dialog", (x) => void x.accept()); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + "#ordner");
  await p.locator("[data-ablage]").click();
  await p.waitForSelector("[data-nachtlauf-starten]", { timeout: 30000 });
  await p.locator("[data-nachtlauf-starten]").first().click();
  await p.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(1500);
  await p.reload(); await p.waitForTimeout(3000); // die Herkunft übersteht das Neuladen (gemerkter Stand)
  await fertigUndZurAkte(p); await p.waitForTimeout(1000);
  await p.locator("[data-uebergeben]").first().click().catch(() => {});
  await p.waitForFunction(() => window.__paket, null, { timeout: 60000 }).catch(() => {});
  const paket = await p.evaluate(() => window.__paket || null);
  const index = paket ? JSON.parse(paket.index) : { dateien: [] };
  const brief = (index.dateien || []).filter((x) => / – Brief \d+ von \d+/.test(String(x.name)) || / – Brief \d+ von \d+/.test(String(x.pfad)));
  soll(`Index enthält die getrennten Briefe (${brief.length})`, brief.length >= 4, (index.dateien || []).map((x) => x.pfad).join(" | "));
  console.log("    " + brief.map((x) => `${String(x.pfad).split("/").pop()} → ${JSON.stringify(x.herkunft)}`).join("\n    "));
  const ok = brief.filter((x) => x.herkunft && x.herkunft.datei === "Scan_007.pdf" && x.herkunft.groesse === scan.length && Array.isArray(x.herkunft.seiten) && x.herkunft.seiten.length > 0);
  soll(`Jeder Brief trägt herkunft = Scan_007.pdf mit Größe und Seiten (${ok.length} von ${brief.length})`, brief.length > 0 && ok.length === brief.length);
  const seiten = ok.flatMap((x) => x.herkunft.seiten).sort((a, b) => a - b);
  soll(`Die Seiten aller Briefe ergeben genau einmal 1–${N} (1-basiert, ${seiten.join(",")})`, seiten.length === N && seiten.every((v, i) => v === i + 1));
  const ohne = (index.dateien || []).filter((x) => !/ – Brief /.test(String(x.pfad)));
  soll(`Ganze Dateien (nicht getrennt) haben keine herkunft (${ohne.filter((x) => x.herkunft).length} mit)`, ohne.every((x) => !x.herkunft));
  // 0.4.62: die ECHTE Regel der Familienakte (2.28.144) – neu getrennt (andere Bytes) erkennt sie den Brief nur mit gleicher Quelldatei, Größe und Seiten wieder
  const akte = ok.map((x, i) => ({ id: `u${i}`, checksum: `alt${i}`, originalName: x.name, sizeBytes: 1, organizerHerkunft: x.herkunft }));
  const treffer = (h) => brief.filter((x, i) => { const g = organizerGegenstueck(akte, { checksum: `neu${i}`, name: x.name, size: 2, herkunft: h(x.herkunft) }); return g?.wie === "herkunft" && g.doc.id === `u${i}`; }).length;
  soll(`Die Familienakte erkennt jeden neu getrennten Brief wieder (${treffer((h) => h)} von ${brief.length})`, brief.length > 0 && treffer((h) => h) === brief.length);
  soll("… ohne Größe keinen (Regel ab 2.28.144)", treffer((h) => h && { datei: h.datei, seiten: h.seiten }) === 0);
  soll("Keine Seitenfehler", fehler.length === 0, fehler.join(" | "));
  await c.close();
  // Eine Quelle, die keine Größe nennt (Testordner): der Brief trägt sie trotzdem
  const c2 = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await c2.route("**/testdaten/dateien.json", (r) => r.fulfill({ json: ["Scan_007.pdf"] })); await c2.route("**/Scan_007.pdf", (r) => r.fulfill({ contentType: "application/pdf", body: scan }));
  const p2 = await c2.newPage(); p2.on("dialog", (x) => void x.accept()); await p2.goto(basis + "#ordner"); await p2.locator("[data-testordner]").click();
  await p2.locator("[data-nachtlauf-starten]").first().click({ timeout: 30000 }); await p2.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 120000 }).catch(() => {}); await p2.waitForTimeout(1500);
  const h2 = await p2.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("zustand"); q.onsuccess = () => ok((q.result?.dateien || []).map((x) => x.herkunft).filter(Boolean)); q.onerror = () => ok([]); }; r.onerror = () => ok([]); }));
  soll(`Quelle ohne Größenangabe: jeder Brief trägt sie trotzdem (${h2.filter((x) => x.groesse === scan.length).length} von ${h2.length})`, h2.length >= 4 && h2.every((x) => x.groesse === scan.length));
} finally { await browser.close(); server.close(); }
console.log(`\nHerkunft je Brief: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
