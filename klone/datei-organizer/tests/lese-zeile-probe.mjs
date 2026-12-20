// Probe 0.4.48 „Lesen-Zeile deutlich“ (HS5/Klaus 20.12.: „▶ Lesen: Schnell · PDF mit Text: vorhandenen nutzen“ schwer zu erkennen, am Handy noch schwerer):
// kräftig (Gewicht ≥ 600) in Textfarbe statt grau, Pfeil ≥ 14 px, die Lesart als Wort hervorgehoben, höchstens 32 px hoch (feste Maße), eine Zeile ohne
// Überlauf bei 360 und 1280 px; sichtbar, während ein Lauf arbeitet. Fotos docs/vorschau/0.4.48/lese-zeile-{360,1280}.png.
//   node tests/lese-zeile-probe.mjs                        → grün
//   node tests/lese-zeile-probe.mjs --wurzel <alter Stand> → Gegenprobe (cd85255): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat, readdir } from "node:fs/promises";
import { readFileSync, mkdirSync } from "node:fs";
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
const FOTO = join(HIER, "docs/vorschau/0.4.48"); if (WURZEL === HIER) mkdirSync(FOTO, { recursive: true });
const messen = (p) => p.evaluate(() => {
  const s = document.querySelector("[data-lese-zusammen]"); if (!s) return null;
  const cs = getComputedStyle(s), r = s.getBoundingClientRect(), pf = s.querySelector(".lese-pfeil"), w = s.querySelector("[data-lese-wort]");
  const muted = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim();
  return { gewicht: Number(cs.fontWeight), farbe: cs.color, grau: (() => { const d = document.createElement("span"); d.style.color = muted; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; })(),
    schrift: parseFloat(cs.fontSize), hoehe: r.height, sichtbar: r.width > 0 && r.height > 0 && cs.visibility !== "hidden", ueberlauf: s.scrollWidth > s.clientWidth + 1 && cs.textOverflow !== "ellipsis",
    pfeil: pf ? parseFloat(getComputedStyle(pf).fontSize) : 0, wort: w ? { gewicht: Number(getComputedStyle(w).fontWeight), farbe: getComputedStyle(w).color } : null, text: s.textContent };
});
const browser = await chromium.launch();
try {
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await c.exposeBinding("__ff", (_q, op, a) => rufen(op, a));
  await c.addInitScript(() => {
    const r = (op) => (a) => window.__ff(op, a);
    window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }) };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: { ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"), dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig"), arbeitEntfernen: r("entfernen") } } };
  });
  const p = await c.newPage(); p.on("dialog", (x) => void x.accept()); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + "#ordner"); await p.waitForTimeout(1500);
  for (const [w, h] of [[1280, 800], [360, 740]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300);
    const m = await messen(p);
    soll(`${w} px: Zeile kräftig (Gewicht ${m?.gewicht}) in Textfarbe (${m?.farbe}, nicht grau ${m?.grau})`, !!m && m.gewicht >= 600 && m.farbe !== m.grau);
    soll(`${w} px: Schrift ≥ 13 px (${m?.schrift}), Pfeil ≥ 14 px (${m?.pfeil}), höchstens 32 px hoch (${m?.hoehe?.toFixed(1)}), kein Überlauf`, !!m && m.schrift >= 13 && m.pfeil >= 14 && m.hoehe <= 32 && !m.ueberlauf);
    soll(`${w} px: Lesart als Wort hervorgehoben („${m?.text}“, ${JSON.stringify(m?.wort)})`, !!m?.wort && m.wort.gewicht >= 700 && m.wort.farbe !== m.farbe);
    if (WURZEL === HIER) await p.screenshot({ path: join(FOTO, `lese-zeile-${w}.png`) });
  }
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.locator("[data-ablage]").click();
  await p.waitForSelector("[data-nachtlauf-starten]", { timeout: 30000 });
  haengen = 2;
  await p.locator("[data-nachtlauf-starten]").first().click();
  await p.waitForSelector('[data-nachtlauf="laeuft"]', { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const lauf = await messen(p), laeuft = await p.locator('[data-nachtlauf="laeuft"]').count();
  soll(`Während ein Lauf arbeitet: Zeile sichtbar und kräftig (Lauf ${laeuft ? "läuft" : "?"}, Gewicht ${lauf?.gewicht})`, laeuft > 0 && !!lauf?.sichtbar && lauf.gewicht >= 600);
  soll("Keine Seitenfehler", fehler.length === 0, fehler.join(" | "));
} finally { await browser.close(); server.close(); }
console.log(`\nLesen-Zeile: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
