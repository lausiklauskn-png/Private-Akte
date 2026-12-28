// Probe 0.4.62 „hartes Ende“ (26.12.2026): endet die App mitten in der Arbeit hart (Android beendet sie, Absturz, Strom weg), fehlt danach kein Brief.
//  L  automatischer Lauf: Ende genau dann, wenn der Motor den Scan als erledigt merkt, bzw. nach dem zweiten Brief – ohne und mit Arbeitsordner auf der Karte.
//     Fund: Liste und Dateien der Briefe waren danach weg, der Scan galt als fertig (mindestens seit 0.4.44; das Original im Ordner blieb).
//  K  Karte: Ende mitten im Speichern (Liste oder stand.json beginnt bzw. endet nicht), beim ersten Mal und bei einer späteren Änderung: nichts fehlt, kein Brief wird entfernt.
// „Hart“ heißt: ab diesem Augenblick schreibt die Seite nichts mehr (weder App-Speicher noch Merker noch Karte). Nur erfundene Daten, Ordner in Node nachgestellt.
//  B  Bestand aus 0.4.61, bei dem es schon passiert ist: der Lauf der ALTEN Fassung endet hart, dann startet die neue im selben Speicher (`--alt <0.4.61>`): nichts wird weggeräumt, die
//     Ordner-Seite nennt den Scan, „Scan neu trennen“ holt alle Briefe zurück; mit Absicht Entferntes wird weiter weggeräumt und nicht genannt; „Nicht nötig“ räumt auf.
//   node tests/hartes-ende-probe.mjs --alt <0.4.61>         → grün (ohne --alt entfällt Teil B)
//   node tests/hartes-ende-probe.mjs --wurzel <alter Stand> → Gegenprobe gegen 0.4.61 (207ffbd): ROT
import { createServer } from "node:http";
import { readFile, stat, readdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : HIER;
const ALT = process.argv.includes("--alt") ? process.argv[process.argv.indexOf("--alt") + 1] : ""; let wurzel = WURZEL;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(wurzel, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end("leer"); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };

const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
async function pdfsIn(d) { const aus = []; for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) aus.push(...await pdfsIn(p)); else if (/\.pdf$/i.test(e.name)) aus.push(p); } return aus; }
const seiten = []; for (const f of (await pdfsIn(join(HIER, "testdaten/Eingang"))).sort()) { try { const d = await lib.PDFDocument.load(readFileSync(f)); if (d.getPageCount() === 1) seiten.push(d); } catch { /* nicht lesbar: egal */ } }
const stapel = await lib.PDFDocument.create(); for (let i = 0; i < 6; i++) { const [s] = await stapel.copyPages(seiten[(i * 5) % seiten.length], [0]); stapel.addPage(s); }
const scan = Buffer.from(await stapel.save({ useObjectStreams: false }));

/** Ordner der App; `haengt(op, pfad)` = dieser Aufruf kommt nie zurück und schreibt nichts mehr. */
function geraet(ordner) {
  const st = { ordner, wahl: [], entfernt: [], offen: {}, nr: 0, haengt: () => false, tot: false, amHaken: false };
  const F = (code) => { throw Object.assign(new Error(code), { code }); }, nie = () => new Promise(() => {});
  st.rufen = async (op, a = {}) => {
    const w = st.ordner[a.token], pfad = a.pfad ?? st.offen[a.id]?.a.pfad;
    if (["beginn", "anhaengen", "fertig", "entfernen"].includes(op)) { if (st.tot) return nie(); if (st.haengt(op, pfad)) { st.amHaken = true; return nie(); } }
    switch (op) {
      case "waehlen": { const n = st.wahl.shift(); return { token: n, name: n, id: `id-${n}` }; }
      case "gemerkt": return { ordner: Object.keys(st.ordner).map((n) => ({ id: `id-${n}`, name: n, da: true })) };
      case "wieder": return { token: a.id.slice(3), name: a.id.slice(3) };
      case "liste": { const v = a.pfad ? `${a.pfad}/` : "", m = new Map(); for (const [n, b] of Object.entries(w)) if (n.startsWith(v)) { const [k, ...r] = n.slice(v.length).split("/"); m.set(k, r.length ? { name: k, art: "ordner", groesse: 0 } : { name: k, art: "datei", groesse: b.length, geaendert: 1765000000000 }); } return { eintraege: [...m.values()] }; }
      case "lesen": { const b = w?.[a.pfad]; if (!b) F("DO_NICHT_GEFUNDEN"); return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
      case "arbeitsordner": return { pfad: "Datei-Organizer-Arbeit", neu: true, ort: "tresor" };
      case "beginn": { const id = `w${++st.nr}`; if (a.pfad.startsWith("_Organizer-Arbeit/") && w[a.pfad]) F("TRESOR_DATEI_DA"); st.offen[id] = { a, t: [] }; return { id }; }
      case "anhaengen": st.offen[a.id].t.push(Buffer.from(a.data, "base64")); return { size: 0 };
      case "fertig": { const x = st.offen[a.id], b = Buffer.concat(x.t); st.ordner[x.a.token][x.a.pfad] = b; return { size: b.length, sha256: "" }; }
      case "entfernen": st.entfernt.push(a.pfad); delete w[a.pfad]; return { ok: true };
    }
    F("DO_UNBEKANNT");
  };
  return st;
}
const browser = await chromium.launch();
async function app(g) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.exposeBinding("__ff", async (_q, op, a) => { try { return await g.rufen(op, a); } catch (e) { throw Object.assign(new Error(e.code || e.message), { code: e.code }); } });
  await k.addInitScript(() => { const r = (op) => (a) => window.__ff(op, a || {});
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: { ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"), arbeitsordner: r("arbeitsordner"), dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig"), arbeitEntfernen: r("entfernen") } } };
    // hartes Ende: ab window.__tot kommt nichts mehr in einen Speicher
    const setz = Storage.prototype.setItem, weg = Storage.prototype.removeItem, put = IDBObjectStore.prototype.put, del = IDBObjectStore.prototype.delete;
    window.__tot = false; const tot = () => { if (window.__tot) throw new Error("App beendet"); };
    Storage.prototype.setItem = function (n, v) { if (window.__tot) return; setz.call(this, n, v); if (window.__wann?.(n, v)) window.__tot = true; };
    Storage.prototype.removeItem = function (n) { if (!window.__tot) weg.call(this, n); };
    IDBObjectStore.prototype.put = function (...a) { tot(); return put.apply(this, a); }; IDBObjectStore.prototype.delete = function (...a) { tot(); return del.apply(this, a); };
  });
  const p = await k.newPage(); p.setDefaultTimeout(30000); p.on("dialog", (d) => void d.accept()); return { k, p };
}
const lesen = (p) => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("zustand"); q.onsuccess = () => { r.result.close(); ok((q.result?.dateien || []).map((d) => d.pfad)); }; q.onerror = () => ok([]); }; r.onerror = () => ok([]); }));
const karte = (g) => Object.entries(g.ordner.Karte || {}).filter(([n]) => /liste-/.test(n)).flatMap(([, b]) => JSON.parse(String(b)).map((d) => d.pfad));
const dazu = async (p, name, text) => { await p.evaluate(() => { location.hash = "ordner"; }); await p.locator("[data-dateien-eingabe]").setInputFiles([{ name, mimeType: "text/plain", buffer: Buffer.from(text) }]); };
async function karteWaehlen(p, g) { await p.goto(basis + "#einstellungen"); await p.evaluate(() => localStorage.setItem("do-einst-offen-v1", "arbeit")); await p.reload(); g.wahl.push("Karte"); await p.locator("[data-arbeit-waehlen]").first().click(); }
/** Hart beenden (nichts schreibt mehr) und neu starten. */
async function hartNeu(p, g) { g.tot = true; await p.evaluate(() => { window.__tot = true; }); await p.goto(basis + "version.json"); g.tot = false; g.haengt = () => false; await p.goto(basis + "#ordner"); await p.waitForSelector("[data-ablage], [data-nachtlauf]"); }
const warte = async (f, ms = 20000) => { for (const ab = Date.now(); Date.now() - ab < ms;) { if (await f()) return true; await new Promise((ok) => setTimeout(ok, 200)); } return false; };

async function lauf(titel, mitKarte, wann) {
  const g = geraet({ Scans: { "Scan_007.pdf": scan }, ...(mitKarte ? { Karte: {} } : {}) }), { k, p } = await app(g);
  try {
    if (mitKarte) { await karteWaehlen(p, g); await p.waitForSelector("[data-arbeit-pfad]"); } else await p.goto(basis + "#ordner");
    const jetzt = async () => (mitKarte ? karte(g) : lesen(p));
    await p.waitForSelector("[data-ablage]", { state: "attached" }).catch(() => {}); await dazu(p, "alt.txt", "Erfundene alte Notiz"); await warte(async () => (await jetzt()).includes("alt.txt")); await p.waitForTimeout(1200);
    g.wahl.push("Scans"); await p.locator("[data-ablage]").click(); await p.waitForSelector("[data-nachtlauf-starten]");
    await p.evaluate((w) => { window.__wann = new Function("n", "v", w); }, wann);
    await p.locator("[data-nachtlauf-starten]").first().click(); await p.waitForFunction(() => window.__tot, null, { timeout: 90000 });
    const briefeDa = Object.keys(g.ordner.Scans).filter((n) => / – Brief /.test(n)).length;
    await hartNeu(p, g);
    if (!await p.locator('[data-nachtlauf="laeuft"], [data-nachtlauf="fertig"]').count()) await p.locator("[data-nachtlauf-starten]:visible").first().click({ timeout: 4000 }).catch(() => {});
    await p.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 60000 }).catch(() => {});
    const voll = async () => (await jetzt()).filter((n) => / – Brief \d+ von 5\.pdf$/.test(n)).length === 5; await warte(voll, 6000); await p.waitForTimeout(1000);
    const l = await jetzt(), dateien = Object.keys(g.ordner.Scans).filter((n) => /^_Organizer-Arbeit\/.* – Brief \d+ von 5\.pdf$/.test(n)).length;
    soll(`${titel}: Ende bei ${briefeDa} gespeicherten Briefen, danach alle 5 in der Liste und als Datei (${l.filter((n) => / – Brief /.test(n)).length}/${dateien})`, await voll() && dateien === 5, l.join(" | "));
    soll(`${titel}: das Alte bleibt, nichts doppelt, der Scan ist unberührt`, l.includes("alt.txt") && !l.some((n) => /_\d+\.pdf$|\(2\)/.test(n)) && g.ordner.Scans["Scan_007.pdf"].equals(scan), l.join(" | "));
  } finally { await k.close(); }
}
async function halb(titel, spaeter, haken) {
  const brief = "_Organizer-Arbeit/Brief 1.pdf", g = geraet({ Karte: {}, Scans: { [brief]: Buffer.from("%PDF-1.4 erfundener Brief 1") } }), { k, p } = await app(g);
  try {
    // eine Liste mit einem getrennten Brief, wie nach einem Lauf (gelegt, ohne dass die App läuft)
    await p.goto(basis + "version.json"); await p.evaluate(() => { localStorage.setItem("do-arbeitsablage-v1", JSON.stringify({ "Stapel/Brief 1.pdf": { name: "Brief 1.pdf", quelle: "Scans", art: "nativ", merkId: "id-Scans", groesse: 28 } }));
      return new Promise((ok, nein) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onerror = () => nein(r.error); r.onsuccess = () => { const t = r.result.transaction("kv", "readwrite"); t.objectStore("kv").put({ fassung: 1, ordnerName: "Scans", quelle: "nativ", stufe: 1, verlauf: [], regeln: [], zeit: "2026-01-01", dateien: [{ pfad: "Stapel/Brief 1.pdf", name: "Brief 1.pdf", groesse: 28, geaendert: 0, stufe: 1, felder: {}, sha256: "b1".repeat(32), volltext: "Erfundener Brief 1", textQuelle: "ocr" }] }, "zustand"); t.oncomplete = () => { r.result.close(); ok(); }; }; }); });
    const setzen = () => { g.haengt = (op, pfad) => op === haken[0] && haken[1].test(pfad || ""); };
    if (!spaeter) setzen();
    await karteWaehlen(p, g);
    if (spaeter) { await warte(() => Object.keys(g.ordner.Karte).some((n) => /stand\.json$/.test(n)) && karte(g).length === 1); await p.waitForTimeout(800); setzen(); await dazu(p, "neu.txt", "Erfundene neue Notiz"); }
    const hing = await warte(() => g.amHaken); await p.waitForTimeout(300); await hartNeu(p, g);
    const sollen = ["Stapel/Brief 1.pdf", ...(spaeter ? ["neu.txt"] : [])]; await warte(() => sollen.every((n) => karte(g).includes(n)), 12000); await p.waitForTimeout(800);
    soll(`${titel}: Liste ganz (${karte(g).join(", ")}), Brief nicht entfernt`, hing && sollen.every((n) => karte(g).includes(n)) && !!g.ordner.Scans[brief] && !g.entfernt.length, `erreicht: ${hing} · entfernt: ${g.entfernt.join(", ")}`);
  } finally { await k.close(); }
}
const versuch = async (f, ...a) => { try { await f(...a); } catch (e) { soll(`${a[0]}: abgebrochen`, false, String(e.message || e).split("\n")[0]); } };
const FERTIG = 'return n === "do-motor-v1" && (JSON.parse(v)?.erledigt || []).length > 0', ZWEITER = 'return n === "do-stapel-briefe-v1" && Object.values(JSON.parse(v))[0]?.length === 2';
await versuch(lauf, "Scan gerade fertig", false, FERTIG);
await versuch(lauf, "nach dem zweiten Brief", false, ZWEITER);
await versuch(lauf, "Scan gerade fertig, Liste auf der Karte", true, FERTIG);
await versuch(lauf, "nach dem zweiten Brief, Liste auf der Karte", true, ZWEITER);
for (const [wo, haken] of [["Liste beginnt nicht", ["beginn", /liste-/]], ["Liste endet nicht", ["fertig", /liste-/]], ["stand.json beginnt nicht", ["beginn", /stand\.json$/]], ["stand.json endet nicht", ["fertig", /stand\.json$/]]])
  for (const spaeter of [false, true]) await versuch(halb, `Karte, ${spaeter ? "spätere Änderung" : "erstes Speichern"}, ${wo}`, spaeter, haken);
/** B: alte Fassung endet hart, neue startet im selben Speicher. */
async function bestand(titel, rettung) {
  const g = geraet({ Scans: { "Scan_007.pdf": scan } }), { k, p } = await app(g); wurzel = ALT;
  try {
    await k.route("**/sw.js", (r) => r.abort()); await p.goto(basis + "#ordner"); await dazu(p, "alt.txt", "Erfundene alte Notiz"); await warte(async () => (await lesen(p)).includes("alt.txt")); await p.waitForTimeout(1200);
    g.wahl.push("Scans"); await p.locator("[data-ablage]").click(); await p.waitForSelector("[data-nachtlauf-starten]"); await p.evaluate((w) => { window.__wann = new Function("n", "v", w); }, FERTIG);
    await p.locator("[data-nachtlauf-starten]").first().click(); await p.waitForFunction(() => window.__tot, null, { timeout: 90000 });
    const dateien = () => Object.keys(g.ordner.Scans).filter((n) => /^_Organizer-Arbeit\//.test(n)).length, vorher = dateien();
    wurzel = WURZEL; await hartNeu(p, g); await p.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(3000);
    const zeile = p.locator("[data-verwaist]"), text = (await zeile.innerText().catch(() => "")).replace(/\s+/g, " ");
    soll(`${titel}: erster Start räumt nichts weg (${vorher} → ${dateien()}) und nennt den Scan („${text.slice(0, 90)}“)`, vorher === 5 && dateien() === 5 && /5 getrennte Briefe aus „Scan_007“/.test(text), `entfernt: ${g.entfernt.join(", ")}`);
    if (process.argv.includes("--fotos")) for (const [w, h] of [[1280, 800], [360, 740]]) { await p.setViewportSize({ width: w, height: h }); await zeile.scrollIntoViewIfNeeded(); await p.screenshot({ path: join(HIER, `docs/vorschau/0.4.62/verwaist-${w}.png`) }); }
    await p.setViewportSize({ width: 360, height: 740 }); soll(`${titel}: 360 px ohne Überlauf`, await zeile.count() === 1 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await p.setViewportSize({ width: 1280, height: 900 });
    if (rettung) {
      await p.locator("[data-verwaist-trennen]").click(); await p.locator("[data-neu-trennen-los]").first().click(); await p.waitForSelector("[data-neu-trennen-ergebnis]", { timeout: 60000 });
      const da = async () => (await lesen(p)).filter((n) => / – Brief \d+ von 5\.pdf$/.test(n)).length; await warte(async () => await da() === 5); await p.waitForTimeout(800);
      soll(`${titel}: „Scan neu trennen“ holt alle zurück (${await da()} in der Liste, ${dateien()} Dateien, keine doppelt), die Zeile ist weg`, await da() === 5 && dateien() === 5 && !await zeile.count(), Object.keys(g.ordner.Scans).join(" | "));
      // mit Absicht entfernt (Papierkorb): beim nächsten Start weggeräumt, nicht genannt
      const vor = await lesen(p); await p.evaluate(() => { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true, finden: true })); }); await p.goto(basis + "version.json"); await p.goto(basis + "#ordner"); await p.waitForTimeout(1500);
      await p.locator(`[data-ordner-zeile="${vor.find((n) => / – Brief 1 von 5/.test(n))}"] button[title^="Aus dem Organizer"]`).click(); await warte(async () => (await lesen(p)).length === vor.length - 1, 6000); const nach0 = await lesen(p); const fort = vor.find((n) => !nach0.includes(n));
      const brief = / – Brief /.test(fort || ""); await p.waitForTimeout(600); await p.goto(basis + "version.json"); await p.goto(basis + "#ordner"); await warte(() => dateien() === 4, 8000); await p.waitForTimeout(500);
      soll(`${titel}: von dir Entferntes („${fort}“) räumt der Start weiter weg und nennt es nicht (${dateien()} Dateien)`, brief && dateien() === 4 && !await zeile.count());
    } else {
      await p.locator("[data-verwaist-weg]").click(); await warte(() => dateien() === 0, 8000); await p.reload(); await p.waitForTimeout(2000);
      soll(`${titel}: „Nicht nötig“ räumt sie weg, der Scan bleibt`, dateien() === 0 && !await zeile.count() && g.ordner.Scans["Scan_007.pdf"].equals(scan));
    }
  } finally { wurzel = WURZEL; await k.close(); }
}
if (ALT) { await versuch(bestand, "Bestand aus 0.4.61, neu trennen", true); await versuch(bestand, "Bestand aus 0.4.61, nicht nötig", false); }
await browser.close(); server.close();
console.log(`\nHartes Ende: ${gruen} grün · ${rot} rot`); process.exit(rot ? 1 : 0);
