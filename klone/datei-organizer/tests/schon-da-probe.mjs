// Probe „Lag schon da“ (0.4.62, HS-WPP 25.12.2026): eine Akte meldet einen Brief als „schon da“ (die Familienakte verwechselte bis 2.28.143 ähnliche
// Formularbriefe und legte sie nicht ab). Bis 0.4.61 verließ er daraufhin die Liste und den Arbeitsordner. Gebaute App, Hülle und Ordner nachgestellt, nur erfundene Dateien.
//   node tests/schon-da-probe.mjs                      → grün   (DO_FOTOS=<Ordner> legt Fotos ab)
//   node tests/schon-da-probe.mjs --wurzel <alter Stand> → Gegenprobe (0.4.61): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { kernStand } from "./_kern-stand.mjs";
import { standVon } from "../src/zustellung.ts";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = process.argv.includes("--wurzel"), WURZEL = G ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const JAHR = new Date().getFullYear(), ARBEIT = "_Organizer-Arbeit", FP = ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"];
const W = (wert) => ({ wert, sicher: true, grund: "von dir bestätigt", quelle: "du" });
const text = (i) => `Musterwerk ${i} GmbH\nRechnung Nummer ${1000 + i}\n${"Zeile ".repeat(i % 7)}`;
/** Datei i der Liste; fertig = mit gültigem Haken. `quelle`: liegt im Ordner selbst statt im Arbeitsordner. */
const D = (i, x = {}) => { const name = `Rechnung · Musterwerk ${i}.txt`, d = { pfad: `Scans/${String(i).padStart(3, "0")}.txt`, name, art: "text", groesse: Buffer.byteLength(text(i)), geaendert: 0, stufe: 5, kopfText: text(i), volltext: text(i), nummern: [], bestaetigt: {},
  felder: { kategorie: W("Finanzen & Konten"), schriftstueck: W("Rechnung"), absender: W(`Musterwerk ${i} GmbH`), datum: W(`2024-0${i % 9 + 1}-11`) }, titelVonHand: true, haken: true, ...x }; if (d.haken) d.hakenFp = FP.map((k) => d.felder[k]?.wert ?? "").join("\u241f"); return d; };
const idb = (p, wert) => p.evaluate((w) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const s = r.result.transaction("kv", w ? "readwrite" : "readonly").objectStore("kv"); const q = w ? s.put(w, "zustand") : s.get("zustand"); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }), wert);
const browser = await chromium.launch(), stand = await kernStand(WURZEL), FOTOS = process.env.DO_FOTOS;

async function seite(liste, o = {}) {
  const st = { arbeitListe: 0, wurzelListe: 0, wieder: 0, gelesen: 0, entfernt: 0, haengt: null };
  const arbeit = new Map(), wurzel = new Map(), merker = {};
  liste.forEach((d, k) => { const i = Number(d.pfad.match(/(\d+)\.txt$/)[1]), b = Buffer.from(text(i));
    if (d.quelle) { wurzel.set(d.quelle.pfad, b); return; }
    arbeit.set(`${i}.txt`, b); merker[d.pfad] = { name: `${i}.txt`, quelle: "Scans", art: "nativ", merkId: "g1", groesse: b.length + (o.falsch?.[k] || 0) }; });
  const k = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: FOTOS ? 2 : 1 });
  await k.exposeBinding("__ff", async (_q, op, a) => {
    if (op === "gemerkt") return { ordner: [{ id: "g1", name: "Scans", da: true }] };
    if (op === "wieder") { st.wieder++; return { token: "t", name: "Scans" }; }
    if (op === "liste") { const l = (m) => [...m].map(([name, b]) => ({ name, art: "datei", groesse: b.length, geaendert: 1 }));
      if (a.pfad === ARBEIT) { st.arbeitListe++; return { eintraege: l(arbeit) }; } st.wurzelListe++; return { eintraege: [...l(wurzel), { name: ARBEIT, art: "ordner", groesse: 0 }] }; }
    if (op === "lesen") { if (st.haengt && a.pfad.endsWith(st.haengt)) await new Promise(() => {}); st.gelesen++; const b = a.pfad.startsWith(`${ARBEIT}/`) ? arbeit.get(a.pfad.slice(ARBEIT.length + 1)) : wurzel.get(a.pfad); if (!b) throw new Error("DO_NICHT_GEFUNDEN"); return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
    if (op === "entfernen") { st.entfernt++; arbeit.delete(a.pfad.slice(ARBEIT.length + 1)); return {}; }
    throw new Error("DO_UNBEKANNT");
  });
  await k.addInitScript(([s, m, zwei]) => {
    localStorage.setItem("do-kern-stand-v1", s); if (!localStorage.getItem("do-arbeitsablage-v1")) localStorage.setItem("do-arbeitsablage-v1", m);
    localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, fertig: true, pruefen: true })); localStorage.setItem("do-ziele-v1", JSON.stringify(zwei ? { ids: ["familienakte", "private-akte"], bestaetigt: "familienakte|private-akte" } : { ids: ["familienakte"], bestaetigt: "familienakte" }));
    window.__doWartenAb = 2; window.__pakete = [];
    window.DO_RAHMEN = { name: "Familienakte", ziel: { name: "Familienakte", art: "akte" }, ziele: [{ id: "familienakte", name: "Familienakte" }, { id: "private-akte", name: "Private Akte", ueber: "pro-tresor" }], zielBereit: async () => ({ ok: true }),
      uebergeben: async (p) => { window.__pakete.push({ ziel: p.ziel, pfade: p.dateien.map((d) => d.pfad), index: JSON.parse(p.index).dateien.map((d) => d.pfad), texte: await Promise.all(p.dateien.map((d) => d.datei.text())), fehlen: p.fehlen });
        if (window.__huelle) return window.__huelle(p); return { ok: true, je: p.dateien.map((d) => ({ pfad: d.pfad, stand: "abgelegt" })) }; } };
    const r = (op) => (a) => window.__ff(op, a || {});
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: { ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"), dateiBeginn: r("beginn"), dateiAnhaengen: r("x"), dateiFertig: r("x"), arbeitEntfernen: r("entfernen") } } };
  }, [stand, JSON.stringify(merker), !!o.zwei]);
  const p = await k.newPage(); p.setDefaultTimeout(G ? 6000 : 15000); p.fehler = []; p.on("pageerror", (e) => p.fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "version.json"); /* ohne laufende App, sonst schreibt sie ihre leere Liste darüber */
  await idb(p, { dateien: liste, stufe: 5, verlauf: [], regeln: [], ordnerName: "Scans", quelle: "nativ" });
  await p.goto(basis + "#" + (o.start || "akte")); await p.waitForTimeout(1500);
  Object.assign(st, { arbeitListe: 0, wurzelListe: 0, wieder: 0, gelesen: 0 }); // nur die Übergabe zählt
  return { k, p, st, zu: async (h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(400); }, pakete: () => p.evaluate(() => window.__pakete), rest: async () => { await p.waitForTimeout(900); return (await idb(p)).dateien; } };
}
const fertig = (p, n = 1) => p.waitForFunction((m) => window.__pakete.length >= m, n, { timeout: G ? 60000 : 120000 });
const knopf = (p) => p.locator("[data-uebergeben]").first();
const foto = async (p, name, wo) => { if (!FOTOS) return; for (const [w, h] of [[1280, 800], [360, 740]]) { await p.setViewportSize({ width: w, height: h }); await p.locator(wo).first().scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(250); await p.screenshot({ path: `${FOTOS}/${name}-${w}.png` }); } await p.setViewportSize({ width: 1280, height: 800 }); };
const breit = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const teil = async (name, f) => { console.log(name); try { await f(); } catch (e) { rot++; console.log(`  ✗ ROT: abgebrochen – ${String(e.message || e).split("\n").slice(0, 6).join(" ").slice(0, 400)}`); } };


/** Hülle: nimmt an, meldet dann je Datei; `schon` = Pfade, die „schon da“ gemeldet werden (art: „text“ wie die FA heute, „feld“ = schonDa: true, „antwort“ = gleich in der Antwort). */
const HUELLE = ({ schon, art, bei }) => { window.__huelle = async (p) => { const ist = (d) => (!bei || p.ziel === bei) && (window.__schon || schon).includes(d.pfad); const m = (d) => ({ pfad: d.pfad, stand: "abgelegt", ...(ist(d) ? (art === "feld" ? { schonDa: true, text: "Aktualisiert." } : { text: "Lag schon in der Familienakte – dort aktualisiert." }) : { text: "Liegt in der Familienakte." }) });
  if (art === "antwort") return { ok: true, je: p.dateien.map(m) };
  setTimeout(() => p.dateien.forEach((d) => window.dispatchEvent(new CustomEvent("do-rahmen-brief", { detail: { ...m(d), ziel: p.ziel } }))), 300); return { ok: true, je: p.dateien.map((d) => ({ pfad: d.pfad, stand: "angenommen" })) }; }; };
const da = (p) => p.locator("[data-schon-da]").evaluateAll((l) => l.map((e) => e.getAttribute("data-schon-da")).sort().join());

for (const art of ["text", "feld", "antwort"]) await teil(`A: ein Ziel, „schon da“ als ${art}`, async () => {
  const liste = Array.from({ length: 6 }, (_, i) => D(i, { art: "text", ...(i < 6 ? { herkunft: { datei: "scan_01.pdf", groesse: 900, seiten: [i + 1] } } : {}) })), schon = [liste[1].pfad, liste[4].pfad];
  const { k, p, st, rest, zu } = await seite(liste); await p.evaluate(HUELLE, { schon, art }); await knopf(p).click(); await fertig(p); await p.waitForTimeout(2500);
  const r = (await rest()).map((d) => d.pfad).sort().join();
  soll(`genau die zwei bleiben in der Liste und im Arbeitsordner (${r.split(",").filter(Boolean).length} da, ${st.entfernt} entfernt)`, r === schon.join() && st.entfernt === 4);
  await zu("sortieren"); soll("sie stehen unter „Lag schon da“ mit dem Namen der Akte", await da(p) === schon.join() && /Lag schon in der Familienakte/.test(await p.locator("[data-schon-da]").first().innerText().catch(() => "")));
  soll("bis dahin geht nichts davon noch einmal hinaus", await p.locator("[data-abschluss-knopf]").first().getAttribute("aria-disabled") === "true");
  if (art === "text") {
    await foto(p, "lag-schon-da", "[data-schon-da-liste]");
    await p.reload(); await p.waitForTimeout(1500); soll("nach einem Neustart stehen sie noch da", await da(p) === schon.join());
    const merk = await p.evaluate(() => JSON.parse(localStorage.getItem("do-abgelegt-v1") || "{}")["scan_01.pdf|900"] || []);
    soll(`gemerkt als abgelegt ist nur, was wirklich neu abgelegt wurde (Seiten ${merk.join(" ")})`, merk.slice().sort().join() === "1,3,4,6");
  }
  await p.locator("[data-schon-da] [data-schon-ja]").first().click({ timeout: 4000 }); await p.waitForTimeout(700);
  soll("einzeln bestätigt: dieser ist weg, auch aus dem Arbeitsordner; der andere bleibt", (await rest()).map((d) => d.pfad).join() === schon[1] && st.entfernt === 5);
  await k.close();
});
await teil("B: alle bestätigen", async () => {
  const liste = Array.from({ length: 12 }, (_, i) => D(i)), schon = liste.map((d) => d.pfad), { k, p, st, rest, zu } = await seite(liste); await p.evaluate(HUELLE, { schon, art: "text" }); await knopf(p).click(); await fertig(p); await p.waitForTimeout(2500);
  soll("alle 12 bleiben", (await rest()).length === 12 && st.entfernt === 0); await zu("sortieren");
  await p.setViewportSize({ width: 360, height: 740 }); soll("360 px: nichts ragt hinaus, die Knöpfe sind ganz zu sehen", await breit(p) && await p.locator("[data-schon-nein]").first().evaluate((e) => e.getBoundingClientRect().right <= innerWidth && e.scrollWidth <= e.clientWidth + 1)); await p.setViewportSize({ width: 1280, height: 800 });
  await p.locator("[data-schon-alle]").click({ timeout: 4000 }); await p.waitForTimeout(1200);
  soll(`ein Tipp bestätigt alle: Liste und Arbeitsordner leer (${st.entfernt} entfernt)`, (await rest()).length === 0 && st.entfernt === 12); soll("keine Fehler in der Seite", !p.fehler.length, p.fehler[0]); await k.close();
});
await teil("C: „Ist ein anderer“, zwei Ziele", async () => {
  const liste = Array.from({ length: 4 }, (_, i) => D(i)), schon = [liste[2].pfad], { k, p, st, pakete, rest, zu } = await seite(liste, { zwei: true }); await p.evaluate(HUELLE, { schon, art: "text", bei: "familienakte" }); await knopf(p).click(); await fertig(p, 2); await p.waitForTimeout(3000);
  soll("beide Ziele fertig: nur der eine bleibt", (await rest()).map((d) => d.pfad).join() === schon[0] && st.entfernt === 3); await zu("sortieren");
  await p.locator("[data-schon-nein]").first().click({ timeout: 4000 }); await p.waitForTimeout(500); soll("er steht wieder unter „Fertig sortiert“, der Haken gilt", await p.locator(`[data-sicher="${schon[0]}"][data-fertig="ja"]`).count() === 1 && !(await da(p)));
  await p.evaluate(() => { window.__schon = []; window.__pakete = []; }); await zu("akte"); await knopf(p).click(); await fertig(p); await p.waitForTimeout(2500); const l = await pakete();
  soll(`er geht nur an die Akte, die ihn nicht hatte (${l.map((x) => `${x.ziel}: ${x.pfade.length}`).join("; ")}), danach ist die Liste leer`, l.length === 1 && l[0].ziel === "familienakte" && l[0].pfade.join() === schon[0] && (await rest()).length === 0); await k.close();
});
await teil("D: ein Ziel lehnt ab, das andere hatte ihn schon", async () => {
  const liste = [D(0), D(1)], { k, p, rest, zu } = await seite(liste, { zwei: true });
  await p.evaluate(() => { window.__huelle = async (q) => ({ ok: true, je: q.dateien.map((d) => (q.ziel === "familienakte" ? { pfad: d.pfad, stand: "abgelegt", text: "Lag schon in der Familienakte – dort aktualisiert." } : window.__frei ? { pfad: d.pfad, stand: "abgelegt" } : { pfad: d.pfad, stand: "fehler", text: "Tresor voll" })) }); });
  await knopf(p).click(); await fertig(p, 2); await p.waitForTimeout(1500); await zu("sortieren"); soll("erst zählt der Fehler: der Grund steht da, noch nichts zu bestätigen", /Tresor voll/.test(await p.locator("body").innerText()) && !(await da(p)));
  await p.evaluate(() => { window.__frei = true; window.__pakete = []; }); await zu("akte"); await knopf(p).click(); await fertig(p); await p.waitForTimeout(1500); await zu("sortieren");
  soll("liegt er auch dort, bleibt er zum Bestätigen", (await rest()).length === 2 && (await da(p)).split(",").length === 2); await k.close();
});
await browser.close(); server.close();
console.log(`Lag schon da: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
