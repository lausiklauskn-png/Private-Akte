// Probe 2.28.124 (HS5/Klaus 17.12.2026, Nachtlauf über „Scans“ mit großen Scans). Gegen die gebaute App, nur erfundene Dateien.
// Der Ordner der App (FamilyFolders, wie die Familienakte ihn dem Organizer gibt) ist in Node nachgestellt – wie in tests/speicher-probe.mjs.
//  B  erst „Einzelne Dateien“, dann der Ordner „Scans“: Quelle und Name werden „Scans“ (nicht „Ausgewählte Dateien“)
//  G2 ein Scan über 30 MB wird im automatischen Lauf getrennt (vorher „zu groß zum Einlesen“, ungetrennt)
//  A  nach dem Neuladen und „Einzelne Dateien“ dazu: Vorschau eines getrennten Briefs aus „_Organizer-Arbeit“ geht; geht es nicht, steht der Grund in der Karte
//  G3 „Vorschau ging nicht: dauert länger als …“ verschwindet, sobald die Vorschau doch da ist
//  C  zweiter Lauf über denselben Ordner: kein schon getrennter Stapel kommt ungetrennt dazu; E: „… von … · n übersprungen (schon getrennt …)“
//  E  Ordner-Zeile „doppelt von …“ (nicht „gesperrt“), Tipp → Karte „Doppelte“; Liste heißt „Briefe“
//  F  „Lesen: Genau · Schnell“ und „PDF mit Text“ an der Ordner-Karte; im Rahmen über DO_RAHMEN.lesart / DO_RAHMEN.textNutzen
//  G  KI-Karte: beim Erstellen Fortschrittszeile mit Balken (nie still)
//  D  „Leeren“ vergisst erledigte Stapel (Motor), Stapel → Briefe und die Stelle von „Stapel prüfen“
//   node tests/do124-probe.mjs                         → grün
//   node tests/do124-probe.mjs --wurzel <alter Stand>  → Gegenprobe (main): muss ROT werden
//   DO_FOTOS=docs/vorschau/124 node tests/do124-probe.mjs → Fotos 360×740 und 1280×800
import { createServer } from "node:http";
import { readFile, stat, readdir, mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : HIER;
const GEGEN = WURZEL !== HIER;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".traineddata": "application/octet-stream", ".gz": "application/gzip" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const MB = 1048576;

// ---------- erfundene Stapel aus den Testbriefen: je drei Briefe; einer davon mit Fülldaten auf ≈ 33 MB ----------
const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
const { PDFDocument, PDFName } = lib;
async function pdfsIn(d) { const aus = []; for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) aus.push(...await pdfsIn(p)); else if (/\.pdf$/i.test(e.name)) aus.push(p); } return aus; }
const briefe = [];
for (const f of (await pdfsIn(join(HIER, "testdaten/Eingang"))).sort()) { try { const d = await PDFDocument.load(readFileSync(f)); if (d.getPageCount() === 1) briefe.push(d); } catch { /* auslassen */ } }
async function stapel(i, fuell = 0) {
  const d = await PDFDocument.create();
  for (let k = 0; k < 3; k++) { const [s] = await d.copyPages(briefe[(i * 3 + k) % briefe.length], [0]); d.addPage(s);
    if (fuell) s.node.set(PDFName.of("DoFuellung"), d.context.register(d.context.stream(Buffer.concat([Buffer.from(`Stapel ${i} Seite ${k} `), randomBytes(fuell)])))); }
  return Buffer.from(await d.save({ useObjectStreams: false }));
}
const ORDNER = new Map();
for (let i = 0; i < 3; i++) ORDNER.set(`scan_00${i + 1}.pdf`, await stapel(i));
ORDNER.set("scan_gross.pdf", await stapel(5, 11 * MB));
console.log(`Ordner „Scans“: ${[...ORDNER].map(([n, b]) => `${n} ${(b.length / MB).toFixed(1)} MB`).join(", ")}`);

function ordner() {
  const st = { arbeit: new Map(), offen: new Map(), id: 0, sperreArbeit: false };
  const liste = (pfad) => {
    if (pfad === "_Organizer-Arbeit") return [...st.arbeit].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1 }));
    if (pfad) return [];
    const l = [...ORDNER].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1765000000000 }));
    if (st.arbeit.size) l.push({ name: "_Organizer-Arbeit", art: "ordner", groesse: 0 });
    return l;
  };
  const fehler = (code) => { const e = new Error(code); e.code = code; throw e; };
  const datei = (pfad) => pfad.startsWith("_Organizer-Arbeit/") ? (st.sperreArbeit ? fehler("DO_NICHT_ERLAUBT") : st.arbeit.get(pfad.slice(18))) : ORDNER.get(pfad);
  return { st, async rufen(op, a = {}) {
    switch (op) {
      case "waehlen": return { token: "t", name: "Scans", id: "g1" };
      case "gemerkt": return { ordner: [{ id: "g1", name: "Scans", da: true }] };
      case "wieder": return { token: "t", name: "Scans" };
      case "liste": return { eintraege: liste(a.pfad || "") };
      case "lesen": { if (st.langsam && (st.langsam === "*" || a.pfad === st.langsam) && !st.gewartet) { st.gewartet = true; await new Promise((ok) => setTimeout(ok, 3000)); } const b = datei(a.pfad); if (!b) fehler("DO_NICHT_GEFUNDEN"); return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
      case "beginn": { const n = String(a.pfad).slice(18); if (st.arbeit.has(n)) fehler("TRESOR_DATEI_DA"); const id = `w${++st.id}`; st.offen.set(id, { n, teile: [] }); return { id }; }
      case "anhaengen": { st.offen.get(a.id).teile.push(Buffer.from(a.data, "base64")); return { size: 0 }; }
      case "fertig": { const w = st.offen.get(a.id); const b = Buffer.concat(w.teile); st.arbeit.set(w.n, b); st.offen.delete(a.id); return { size: b.length, sha256: "" }; }
      case "entfernen": { const n = String(a.pfad).slice(18); st.arbeit.delete(n); return { ok: true }; }
    }
    fehler("DO_UNBEKANNT");
  } };
}
const ANBINDEN = () => {
  const r = (op) => (a) => window.__ff(op, a);
  window.__textNutzen = true; window.__lesart = "schnell";
  window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }),
    lesart: { lesen: () => window.__lesart, waehlen: (w) => { window.__lesart = w; }, hoeren: () => () => {}, hilfe: "" },
    textNutzen: { lesen: () => window.__textNutzen, waehlen: (b) => { window.__textNutzen = b; } } };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: {
    ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"),
    dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig"), arbeitEntfernen: r("entfernen"),
  } } };
  try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ }
};
const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) {
  if (!FOTOS) return;
  await mkdir(FOTOS, { recursive: true });
  for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(400);
    await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); }
  await p.setViewportSize({ width: 1280, height: 800 });
}
const zeile = (p) => p.locator("[data-nachtlauf]").innerText().catch(() => "");
const ls = (p, k) => p.evaluate((k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } }, k);
const listePfade = (p) => p.evaluate(() => [...document.querySelectorAll("[data-ordner-zeile]")].map((e) => e.getAttribute("data-ordner-zeile")));
const txt = (name, s) => ({ name, mimeType: "text/plain", buffer: Buffer.from(s) });
const NOTIZ = "Stadtwerke Beispielstadt\nRechnung Nr. 4711\nDatum: 03.03.2026\nBetrag 41,00 EUR";

const browser = await chromium.launch();
const o = ordner();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.exposeBinding("__ff", (_q, op, a) => o.rufen(op, a));
await ctx.addInitScript(ANBINDEN);
const p = await ctx.newPage(); p.setDefaultTimeout(GEGEN ? 4000 : 15000);
const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
try {
  await p.goto(basis + "#ordner"); await p.waitForTimeout(800);
  console.log("B: erst „Einzelne Dateien“, dann der Ordner „Scans“");
  await p.locator("[data-dateien-eingabe]").setInputFiles([txt("notiz_a.txt", NOTIZ)]);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(600);
  await p.locator("[data-ablage]").click();
  await p.waitForSelector("[data-nachtlauf-starten]", { timeout: 20000 }).catch(() => {});
  await p.locator("[data-nachtlauf-starten]").first().click().catch(() => {});
  await p.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 600000 }).catch(() => {});
  const erg1 = await zeile(p);
  console.log(`    Lauf 1: ${erg1.split("\n")[0].trim()}`);
  const kopf = await p.locator("[data-ordner-pfad]").innerText().catch(() => "");
  soll(`Ordner-Name nach dem Lauf ist „Scans“ („${kopf}“)`, /Ordner: Scans/.test(kopf));
  const grosseBriefe = [...o.st.arbeit.keys()].filter((n) => /scan_gross/.test(n)).length;
  soll(`G2: Scan über 30 MB wurde getrennt (${grosseBriefe} Briefe aus scan_gross.pdf im Arbeitsordner)`, grosseBriefe >= 2);
  soll("G2: „über 30 MB (ungetrennt)“ steht nirgends", !/30 MB/.test(erg1) && !(await listePfade(p)).includes("scan_gross.pdf"));
  await p.locator("[data-lese-zusammen]").click().catch(() => {}); await foto(p, "f-lese-wahl", "[data-lese-wahl]"); await p.locator("[data-lese-zusammen]").click().catch(() => {});

  console.log("A: Neuladen, „Einzelne Dateien“ dazu, dann Vorschau eines getrennten Briefs");
  await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(2500);
  await p.locator("[data-dateien-eingabe]").setInputFiles([txt("notiz_b.txt", NOTIZ + "\n")]);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(800);
  const pfade = await listePfade(p);
  const brief = pfade.find((x) => x.startsWith("Stapel/") && /scan_00/.test(x));
  soll(`getrennter Brief steht in der Liste (${brief || "keiner"})`, !!brief);
  if (brief) {
    await p.locator(`[data-ordner-zeile="${brief}"] [data-ordner-name]`).click().catch(() => {});
    await p.waitForSelector("[data-pdf-vorschau], [data-vorschau-fehler]", { timeout: GEGEN ? 8000 : 30000 }).catch(() => {});
    await p.waitForTimeout(500);
    const vf = await p.locator("[data-vorschau-fehler]").innerText().catch(() => "");
    soll(`Vorschau des Briefs aus „_Organizer-Arbeit“ geht${vf ? ` („${vf.trim()}“)` : ""}`, await p.locator("[data-pdf-vorschau]").count() === 1);
    // Ordner nicht erreichbar: Grund in der Karte (nie still)
    await p.locator(`[data-ordner-zeile="${brief}"] [data-ordner-name]`).click().catch(() => {}); await p.waitForTimeout(300);
    o.st.sperreArbeit = true;
    const b2 = pfade.find((x) => x.startsWith("Stapel/") && x !== brief);
    await p.locator(`[data-ordner-zeile="${b2}"] [data-ordner-name]`).click().catch(() => {});
    await p.waitForSelector("[data-vorschau-fehler]", { timeout: GEGEN ? 8000 : 20000 }).catch(() => {});
    const grund = await p.locator("[data-vorschau-fehler]").innerText().catch(() => "");
    soll(`ohne Zugriff: Grund in der Karte nennt „_Organizer-Arbeit“ („${grund.trim().slice(0, 110)}“)`, /_Organizer-Arbeit/.test(grund));
    await foto(p, "a-vorschau-grund", "[data-vorschau-fehler]");
    o.st.sperreArbeit = false;
    await p.locator(`[data-ordner-zeile="${b2}"] [data-ordner-name]`).click().catch(() => {}); await p.waitForTimeout(300);

    console.log("G3: Frist kürzer als die Vorschau – Fehlerzeile verschwindet, sobald sie da ist");
    await p.evaluate(() => { window.__vorschauFrist = 1; });
    await p.locator(`[data-ordner-zeile="${brief}"] [data-ordner-name]`).click().catch(() => {});
    await p.waitForSelector("[data-pdf-vorschau]", { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(600);
    soll("G3: Vorschau da, „dauert länger als …“ ist weg", await p.locator("[data-pdf-vorschau]").count() === 1 && await p.locator("[data-vorschau-fehler]").count() === 0);
    await p.evaluate(() => { delete window.__vorschauFrist; });
    await p.locator(`[data-ordner-zeile="${brief}"] [data-ordner-name]`).click().catch(() => {}); await p.waitForTimeout(300);
  }

  console.log("C/E: zweiter Lauf über denselben Ordner (die Briefe von scan_002 sind inzwischen aus der Liste – übergeben/entfernt)");
  for (const b of (await listePfade(p)).filter((x) => x.startsWith("Stapel/scan_002"))) {
    await p.locator(`[data-ordner-zeile="${b}"] [data-ordner-name]`).click().catch(() => {});
    await p.locator(`[data-ordner-zeile="${b}"] [data-steckbrief] [data-entfernen]`).click().catch(() => {}); await p.waitForTimeout(400);
  }
  const vorher = new Set(await listePfade(p));
  soll(`Briefe von scan_002 sind aus der Liste (${[...vorher].filter((x) => /scan_002/.test(x)).length} übrig)`, ![...vorher].some((x) => /scan_002/.test(x)));
  await p.locator("[data-ablage]").click();
  await p.waitForSelector("[data-nachtlauf-starten]", { timeout: 20000 }).catch(() => {});
  await p.locator("[data-nachtlauf-starten]").first().click().catch(() => {});
  await p.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 600000 }).catch(() => {});
  await p.waitForTimeout(800);
  const erg2 = await zeile(p);
  console.log(`    Lauf 2: ${erg2.split("\n")[0].trim()}`);
  const nachher = await listePfade(p);
  const neuUngetrennt = nachher.filter((x) => !vorher.has(x) && /^scan_/.test(x));
  soll(`C: kein schon getrennter Stapel kommt ungetrennt dazu (${neuUngetrennt.join(", ") || "keiner"})`, neuUngetrennt.length === 0 && nachher.length === vorher.size);
  soll(`E: Lauf sagt, was übersprungen wurde („0 von 4 · 4 übersprungen (3 schon getrennt …, 1 schon erledigt …)“)`, /0 von 4 · 4 übersprungen \(3 schon getrennt, 1 schon erledigt\)/.test(erg2), erg2.split("\n")[0]);
  await foto(p, "e-lauf-uebersprungen", "[data-nachtlauf]");

  console.log("E: Ordner-Zeile „doppelt von …“, Liste „Briefe“");
  await p.locator("[data-dateien-eingabe]").setInputFiles([txt("notiz_kopie.txt", NOTIZ)]);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(800);
  const dz = await p.locator('[data-ordner-zeile="notiz_kopie.txt"] [data-ordner-stand]').innerText().catch(() => "");
  soll(`Ordner-Zeile „doppelt von notiz_a.txt“ statt „gesperrt“ („${dz}“)`, /^doppelt von notiz_a\.txt/.test(dz.trim()));
  await foto(p, "e-doppelt-von", '[data-ordner-zeile="notiz_kopie.txt"]');
  await p.locator('[data-ordner-zeile="notiz_kopie.txt"] [data-ordner-doppelt]').click().catch(() => {});
  await p.waitForTimeout(1200);
  soll("Tipp auf „doppelt von …“ führt zur Karte „Doppelte“", (await p.evaluate(() => location.hash)) === "#sortieren" && await p.locator("[data-doppelte]").count() === 1);
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
  const kopfListe = await p.locator('[data-liste-kopf="ordner"]').innerText().catch(() => "");
  soll(`Liste heißt „Briefe“ („${kopfListe.trim()}“)`, /^Briefe/.test(kopfListe.trim()));

  console.log("F: Lesen-Wahl an der Ordner-Karte (im Rahmen: Wahl der Akte)");
  const lw = await p.locator("[data-lese-wahl]").count();
  await p.locator("[data-lese-zusammen]").click().catch(() => {}); await p.waitForTimeout(150);
  soll("„Lesen: Genau · Schnell“ und „PDF mit Text“ sind sichtbar", lw === 1 && await p.locator("[data-lese-genau]").isVisible().catch(() => false) && await p.locator("[data-lese-selbst]").isVisible().catch(() => false));
  await p.locator("[data-lese-genau]").click().catch(() => {}); await p.locator("[data-lese-selbst]").click().catch(() => {}); await p.waitForTimeout(200);
  const rw = await p.evaluate(() => ({ l: window.__lesart, t: window.__textNutzen }));
  soll(`Wahl geht an die Akte (lesart ${rw.l}, textNutzen ${rw.t})`, rw.l === "genau" && rw.t === false);
  soll("Anzeige folgt der Wahl", (await p.locator("[data-lese-text]").getAttribute("data-lese-text").catch(() => "")) === "selbst" && (await p.locator("[data-lese-lesart]").getAttribute("data-lese-lesart").catch(() => "")) === "genau");
  // Änderung in der Akte → Ereignis „do-rahmen-text-nutzen“ (FA #419): die Anzeige folgt
  await p.evaluate(() => { window.__textNutzen = true; window.dispatchEvent(new CustomEvent("do-rahmen-text-nutzen", { detail: true })); }); await p.waitForTimeout(200);
  soll("Änderung in der Akte (Ereignis „do-rahmen-text-nutzen“) – Anzeige folgt", (await p.locator("[data-lese-text]").getAttribute("data-lese-text").catch(() => "")) === "nutzen");
  await p.locator("[data-lese-nutzen]").click().catch(() => {}); await p.locator("[data-lese-schnell]").click().catch(() => {});

  console.log("G: KI-Karte – Fortschritt beim Erstellen");
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600);
  await p.evaluate(() => { window.__bauGesehen = ""; new MutationObserver(() => { const b = document.querySelector("[data-ki-bau]"); if (b && !window.__bauGesehen) window.__bauGesehen = b.textContent + " | balken " + (!!b.querySelector("progress")); }).observe(document.body, { subtree: true, childList: true }); });
  if (FOTOS) await p.evaluate(() => { window.__kiBauPause = 2500; });
  await p.locator("[data-ki-erstellen]").first().click().catch(() => {});
  if (FOTOS) { await p.waitForSelector("[data-ki-bau]", { timeout: 5000 }).catch(() => {}); await foto(p, "g-ki-fortschritt", "[data-ki-bau]"); await p.evaluate(() => { window.__kiBauPause = 40; }); }
  await p.waitForFunction(() => document.querySelector("[data-ki-info]") || document.querySelector("[data-ki-kopieren], [data-ki-wege]"), null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(800);
  const bau = await p.evaluate(() => window.__bauGesehen);
  soll(`G: beim Erstellen Fortschrittszeile mit Balken („${String(bau).slice(0, 80)}“)`, /Wird pseudonymisiert … Teil 1 von 1 · Datei/.test(bau || "") || /Übersicht wird vorbereitet/.test(bau || ""));
  soll("G: … und mit Balken", /balken true/.test(bau || ""));

  console.log("D: Leeren vergisst erledigte Stapel");
  await p.evaluate(() => localStorage.setItem("do-stapel-stelle-v1", JSON.stringify({ x: 3 })));
  const m0 = await ls(p, "do-motor-v1");
  await p.evaluate(() => { location.hash = "akte"; }); await p.waitForSelector("[data-leeren-knopf]", { timeout: 8000 }).catch(() => {});
  await p.locator("[data-leeren-knopf]").click().catch(() => {});
  await p.waitForFunction(() => /Organizer geleert/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(800);
  const m1 = await ls(p, "do-motor-v1"), sb = await ls(p, "do-stapel-briefe-v1"), stelle = await ls(p, "do-stapel-stelle-v1");
  soll(`D: Motor vergisst erledigte Stapel (vorher ${m0?.erledigt?.length ?? 0}, nachher ${m1?.erledigt?.length ?? 0})`, (m0?.erledigt?.length || 0) > 0 && !(m1?.erledigt?.length));
  soll("D: Stapel → Briefe und Stelle von „Stapel prüfen“ vergessen", !sb && !stelle);
  console.log("Fortschritt: 3 s Pause beim Lesen einer Datei – Punkte und Dateiname in der Zeile");
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(500);
  o.st.langsam = "*"; o.st.gewartet = false; // die erste gelesene Datei hält 3 s an (in der CI liest der Organizer mehrere nebeneinander)
  await p.locator("[data-ablage]").click().catch(() => {});
  await p.locator("[data-gewaehlt-einlesen]").first().click({ timeout: 15000 }).catch(() => {});
  await p.waitForSelector("[data-ladeanzeige]", { timeout: GEGEN ? 6000 : 20000 }).catch(() => {});
  await p.waitForFunction(() => /scan_/.test(document.querySelector("[data-ladeanzeige] [data-lade-name], [data-ladeanzeige] .lade-name")?.textContent || ""), null, { timeout: GEGEN ? 6000 : 20000 }).catch(() => {});
  const lz = await p.evaluate(() => { const l = document.querySelector("[data-ladeanzeige]"); return { punkte: !!l?.querySelector(".stapel-aktiv"), name: l?.querySelector("[data-lade-name], .lade-name")?.textContent || "", text: l?.textContent?.slice(0, 80) || "" }; });
  const umfeld = lz.text ? "" : ((await p.locator("[data-ordner-wahl]").innerText().catch(() => "")) || "").replace(/\s+/g, " ").slice(0, 200); // Hinweis für die CI, falls keine Zeile da war
  soll(`Ladezeile in der Pause: Punkte (${lz.punkte}) und Dateiname („${lz.name}“)`, lz.punkte && /scan_/.test(lz.name), lz.text || umfeld);
  await foto(p, "fortschritt-pause", "[data-ladeanzeige]");
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {});
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
} finally { await browser.close(); server.close(); }
console.log(`\n${gruen} grün, ${rot} rot${GEGEN ? " (Gegenprobe: ROT erwartet)" : ""}`);
process.exit(rot > 0 ? 1 : 0);
