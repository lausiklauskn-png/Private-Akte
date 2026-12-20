// Messung (kein CI-Schritt) 2.28.131 „Briefe speichern“: EIN erfundener Scan mit 36 Briefen auf 72 Seiten, jede Seite mit einem großen „Bild“
// (Zufallsbytes, ~0,6 MB), alle Bilder in EINEM gemeinsamen Ressourcen-Verzeichnis (Scanner-Art). Ordner der App nachgestellt (wie speicher-probe).
// Misst die Zeit je gespeichertem Brief und die Bytes im Arbeitsordner.
//   node tests/_speichern-messung.mjs [--wurzel <Stand>]
import { createServer } from "node:http";
import { readFile, stat, readdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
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
const BRIEFE = Number(process.env.DO_BRIEFE) || 36;
const d = await PDFDocument.create(); const ctx = d.context;
const xo = ctx.obj({}); const xoRef = ctx.register(xo);
for (let i = 0; i < BRIEFE * 2; i++) xo.set(PDFName.of(`Gross${i}`), ctx.register(ctx.stream(randomBytes(600000), { Type: "XObject", Subtype: "Image", Width: 1000, Height: 200, ColorSpace: "DeviceRGB", BitsPerComponent: 8 })));
for (let i = 0; i < BRIEFE * 2; i++) {
  // Brief k: erste Seite ein Testbrief (eigener Briefkopf), zweite Seite eine leere Folgeseite „Seite 2 von 2“
  const [s] = await d.copyPages(briefe[Math.floor(i / 2) % briefe.length], [0]); d.addPage(s);
  const res = ctx.lookup(s.node.get(PDFName.of("Resources"))); res.set(PDFName.of("XObject"), xoRef);
  const alt = s.node.get(PDFName.of("Contents")); const zus = ctx.register(ctx.stream(`q 10 0 0 2 0 0 cm /Gross${i} Do Q`));
  const arr = ctx.obj([]); const lalt = ctx.lookup(alt); if (lalt?.asArray) for (const r of lalt.asArray()) arr.push(r); else arr.push(alt); arr.push(zus);
  s.node.set(PDFName.of("Contents"), arr);
}
const scan = Buffer.from(await d.save({ useObjectStreams: false }));
console.log(`Scan: ${BRIEFE * 2} Seiten, ${(scan.length / 1e6).toFixed(1)} MB`);
const st = { phase: new Map([["Scan_001.pdf", scan]]), arbeit: new Map(), offen: new Map(), id: 0 };
const liste = (pfad) => pfad === "_Organizer-Arbeit" ? [...st.arbeit].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1 })) : pfad ? [] : [...[...st.phase].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1765000000000 })), ...(st.arbeit.size ? [{ name: "_Organizer-Arbeit", art: "ordner", groesse: 0 }] : [])];
const datei = (pfad) => pfad.startsWith("_Organizer-Arbeit/") ? st.arbeit.get(pfad.slice(18)) : st.phase.get(pfad);
let geschrieben = 0, gelesen = 0;
async function rufen(op, a = {}) {
  switch (op) {
    case "waehlen": return { token: "t", name: "Scans", id: "g1" };
    case "gemerkt": return { ordner: [{ id: "g1", name: "Scans", da: true }] };
    case "wieder": return { token: "t", name: "Scans" };
    case "liste": return { eintraege: liste(a.pfad || "") };
    case "lesen": { const b = datei(a.pfad); gelesen += Math.min(a.laenge, b.length - a.offset); return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
    case "beginn": { const id = `w${++st.id}`; st.offen.set(id, { n: String(a.pfad).slice(18), teile: [] }); return { id }; }
    case "anhaengen": { const w = st.offen.get(a.id); const b = Buffer.from(a.data, "base64"); geschrieben += b.length; w.teile.push(b); return { size: 0 }; }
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
  const p = await c.newPage(); p.on("dialog", (x) => void x.accept());
  await p.goto(basis + "#ordner");
  await p.locator("[data-ablage]").click();
  await p.waitForSelector("[data-nachtlauf-starten]", { timeout: 30000 });
  const t0 = Date.now(); let lesenFertig = 0; const zeiten = []; let letztK = -1;
  await p.locator("[data-nachtlauf-starten]").first().click();
  while (Date.now() - t0 < 40 * 60000) {
    const txt = await p.locator("[data-nachtlauf]").innerText().catch(() => "");
    const m = /speicher\w* (\d+)\s*(?:\/|von)\s*(\d+)/.exec(txt);
    if (m) { const k = Number(m[1]); if (!lesenFertig) lesenFertig = Date.now(); if (k !== letztK) { zeiten.push({ k, t: Date.now() }); letztK = k; } }
    if (/✓|Prüfen ›|Teile in der Liste|Briefe ·/.test(txt) && !/speicher|liest|Seite \d+ von/.test(txt)) break;
    await p.waitForTimeout(200);
  }
  const ende = Date.now();
  const n = zeiten.length > 1 ? zeiten.at(-1).k - zeiten[0].k : 0;
  const je = n ? (zeiten.at(-1).t - zeiten[0].t) / n : NaN;
  const arbeitMB = [...st.arbeit.values()].reduce((s, b) => s + b.length, 0) / 1e6;
  console.log(JSON.stringify({ lesenSek: lesenFertig ? Math.round((lesenFertig - t0) / 1000) : null, speichernSek: lesenFertig ? Math.round((ende - lesenFertig) / 1000) : null, msJeBrief: Math.round(je), briefeImArbeitsordner: st.arbeit.size, arbeitMB: Math.round(arbeitMB), geschriebenMB: Math.round(geschrieben / 1e6), gelesenMB: Math.round(gelesen / 1e6) }));
} finally { await browser.close(); server.close(); }
