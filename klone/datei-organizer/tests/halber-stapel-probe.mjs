// Probe 0.4.48 „Halber Stapel nach dem Update“ (HS5 20.12., Gerätefund FA 2.28.130 → 2.28.131): Klaus installierte 2.28.131, während 2.28.130
// (Organizer 0.4.46) bei „Briefe speichern 28 von 36“ stand. 0.4.46 trägt den Stapel schon nach dem ERSTEN Brief als erledigt ein – 0.4.47 setzte
// diesen Stand fort und ließ den Stapel aus, die übrigen Briefe fehlten still. Ablauf wie am Gerät: die ALTE Fassung (b71ac8a = 0.4.46) trennt
// einen erfundenen Stapel, der 4. Brief hängt; dann kommt die neue Fassung (Update, gleicher Ursprung, gleicher Speicher) und macht weiter.
//   node tests/halber-stapel-probe.mjs [--alt <Wurzel 0.4.46>]          → grün (Vorgabe: git archive b71ac8a)
//   node tests/halber-stapel-probe.mjs --wurzel <Stand 0.4.47> [--alt …] → Gegenprobe (cd85255): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat, readdir, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const arg = (n) => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : "";
const NEU = arg("--wurzel") || HIER;
let ALT = arg("--alt");
if (!ALT) { ALT = await mkdtemp(join(tmpdir(), "do-alt-046-")); execSync(`git -C "${HIER}" fetch -q --depth 1 origin b71ac8ab2a6f044ba45dccc94e82484ec51d4d5b 2>/dev/null || true; git -C "${HIER}" archive b71ac8ab2a6f044ba45dccc94e82484ec51d4d5b app | tar -x -C "${ALT}"`); }
let WURZEL = ALT;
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
const briefeInListe = (p) => p.evaluate(() => { const e = [...document.querySelectorAll("[data-pfad]")].map((x) => x.getAttribute("data-pfad")); return e; });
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
  await p.waitForSelector("[data-nachtlauf-starten]", { timeout: 30000 });
  haengen = 4;
  await p.locator("[data-nachtlauf-starten]").first().click();
  await p.waitForFunction(() => /speicher\w* 3\s*(\/|von)/.test(document.querySelector("[data-nachtlauf]")?.textContent || ""), null, { timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const altStand = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "null"); } catch { return null; } });
  soll("Alte Fassung (0.4.46) hat den Stapel schon nach dem ersten Brief als erledigt gemerkt (Ausgangslage am Gerät)", !!altStand?.erledigt?.includes("Scan_007.pdf"), JSON.stringify(altStand?.erledigt));
  const vorher = st.arbeit.size;
  soll(`Unterbrochen mitten im Speichern: 3 Briefe im Arbeitsordner`, vorher === 3, `${vorher}`);
  haengen = 0;
  WURZEL = NEU; // Update: neue Fassung, gleicher Ursprung, gleicher Speicher
  await p.reload(); await p.waitForTimeout(2500);
  // weiter: von selbst (lief beim Schließen) oder über den einen Knopf
  if (!await p.locator('[data-nachtlauf="laeuft"]').count()) await p.locator("[data-nachtlauf-starten]:visible").first().click({ timeout: 15000 }).catch(() => {});
  await p.waitForSelector('[data-nachtlauf="fertig"], [data-nachtlauf="angehalten"]', { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const namen = [...st.arbeit.keys()].sort();
  const brief = namen.filter((n) => / – Brief \d+ von \d+/.test(n));
  const n = Math.max(0, ...brief.map((x) => Number(/von (\d+)/.exec(x)[1])));
  const alle = n >= 4 && Array.from({ length: n }, (_, k) => k + 1).every((k) => brief.some((x) => x.includes(` – Brief ${k} von ${n}.pdf`)));
  soll(`Nach dem Neustart: alle Briefe des Stapels da (${brief.length} von ${n})`, alle && brief.length === n, namen.join(" | "));
  soll("Kein Brief doppelt angelegt (kein „_2“)", !namen.some((n) => /_\d+\.pdf$/.test(n)), namen.join(" | "));
  const zeile = await p.locator("[data-nachtlauf]").innerText().catch(() => "");
  soll(`Laufzeile sagt nicht „schon gespeichert – übersprungen“ für den halben Stapel („${zeile.replace(/\s+/g, " ").slice(0, 120)}“)`, !/schon (gespeichert|getrennt)/.test(zeile));
  soll("Keine Seitenfehler", fehler.length === 0, fehler.join(" | "));
} finally { await browser.close(); server.close(); }
console.log(`\nHalber Stapel nach dem Update: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
