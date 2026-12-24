// Probe „Übergabe“ (0.4.60, Klaus 24.12.2026: „0 von 557 Dateien vorbereitet“, minutenlang; 19 angehakt, zwei Ziele – es gingen alle an eines).
// Gebaute App, Ordner der App (FamilyFolders) und Hülle nachgestellt, nur erfundene Dateien.
//  A  557 Briefe im Arbeitsordner: Aufrufe begrenzt, jeder Brief mit seinem Inhalt (auch bei falscher Länge im Merker); Dateien aus dem Ordner ebenso
//  B  19 angehakt → genau 19, an beide Ziele, auch im Index; beide Seiten derselbe Knopf; Unbestätigtes bleibt
//  C  Ordner antwortet nicht: die Zeile sagt, worauf gewartet wird; „Abbrechen“ wirkt sofort, nichts geht verloren
//  D  Archivnummern zählen nach der Übergabe weiter
//  E  die Hülle meldet jede Datei einzeln, auch vor ihrer Antwort; bei zwei Zielen bleibt, was eines abgelehnt hat
//   node tests/uebergabe-probe.mjs                      → grün   (DO_FOTOS=<Ordner> legt Fotos ab)
//   node tests/uebergabe-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden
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

await teil("A: 557 Briefe im Arbeitsordner", async () => {
  const liste = Array.from({ length: 557 }, (_, i) => D(i)), { k, p, st, pakete, rest } = await seite(liste, { falsch: { 3: 5, 4: -5, 500: 9 } });
  const t = await knopf(p).getAttribute("aria-label"); soll(`Knopf nennt die Zahl („${t}“)`, /557/.test(t || "")); await knopf(p).click(); await fertig(p); const [a] = await pakete();
  soll(`alle 557 vorbereitet, keine fehlt`, a.pfade.length === 557 && !a.fehlen.length);
  soll("jeder Brief mit seinem Inhalt, auch wo der Merker eine falsche Länge hat", a.pfade.every((x, i) => a.texte[i] === text(Number(x.match(/(\d+)\.txt$/)[1]))));
  soll(`Arbeitsordner höchstens einmal aufgelistet (${st.arbeitListe}), Ordner höchstens zweimal geöffnet, zum Holen und zum Aufräumen (${st.wieder})`, st.arbeitListe <= 1 && st.wieder <= 2);
  for (let i = 0; i < 100 && st.entfernt < 557; i++) await p.waitForTimeout(200);
  soll("danach ist die Liste leer und der Arbeitsordner geräumt", (await rest()).length === 0 && st.entfernt === 557); soll("keine Fehler in der Seite", !p.fehler.length, p.fehler[0]); await k.close();
});
await teil("A2: Merker stimmt – gar kein Auflisten; Dateien aus dem Ordner selbst", async () => {
  const liste = [...Array.from({ length: 60 }, (_, i) => D(i)), ...Array.from({ length: 60 }, (_, i) => D(100 + i, { quelle: { art: "nativ", name: "Scans", merkId: "g1", pfad: `alt_${100 + i}.txt` } })), ];
  const { k, p, st, pakete } = await seite(liste); await knopf(p).click(); await fertig(p); const [a] = await pakete();
  soll(`120 übergeben, mit Inhalt`, a.pfade.length === 120 && a.pfade.every((x, i) => a.texte[i] === text(Number(x.match(/(\d+)\.txt$/)[1]))));
  soll(`Arbeitsordner nie, Ordner einmal aufgelistet (${st.arbeitListe}/${st.wurzelListe})`, st.arbeitListe === 0 && st.wurzelListe <= 1); await k.close();
});
await teil("B: 19 angehakt, zwei Ziele", async () => {
  const liste = Array.from({ length: 60 }, (_, i) => D(i, i === 59 ? { haken: false } : {})), soll19 = liste.slice(0, 19).map((d) => d.pfad).sort().join();
  const { k, p, zu, pakete, rest } = await seite(liste, { zwei: true, start: "ordner" });
  for (let i = 0; i < 19; i++) await p.locator(`[data-ordner-zeile="${liste[i].pfad}"] .zeilen-wahl`).check();
  await p.locator(`[data-ordner-zeile="${liste[59].pfad}"] .zeilen-wahl`).check(); // angehakt, aber nicht bestätigt
  await zu("sortieren"); const s = await p.locator("[data-abschluss-knopf]").innerText();
  await zu("akte"); const t = await knopf(p).innerText(); soll(`beide Seiten sagen dasselbe („${t.trim()}“)`, /19 ausgewählte übergeben/.test(t) && t.trim() === s.trim());
  const h = await p.locator("[data-abschluss-hinweis]").innerText().catch(() => ""); soll(`das Unbestätigte bleibt hier und wird genannt („${h.trim()}“)`, /1 der ausgewählten noch nicht fertig/.test(h));
  soll("die Ziel-Zeile nennt beide", /Familienakte[\s\S]*Private Akte/.test(await p.locator("[data-ziel-zeile]").first().innerText()));
  await foto(p, "uebergabe-auswahl", "[data-uebergabe]"); await p.setViewportSize({ width: 360, height: 740 }); soll("360 px: nichts läuft über", await breit(p)); await p.setViewportSize({ width: 1280, height: 800 });
  await knopf(p).click(); await fertig(p, 2); const l = await pakete();
  soll(`genau die 19, an beide Ziele (${l.map((x) => `${x.ziel}: ${x.pfade.length}`).join(", ")})`, l.length === 2 && l.map((x) => x.ziel).sort().join() === "familienakte,private-akte" && l.every((x) => [...x.pfade].sort().join() === soll19));
  soll("auch der Index nennt nur diese 19", l.every((x) => [...x.index].sort().join() === soll19)); const r = await rest(); soll("die übrigen 41 bleiben in der Liste", r.length === 41 && !r.some((d) => soll19.split(",").includes(d.pfad)));
  await k.close();
});
await teil("B2: Auswahl aufheben, ohne Auswahl alles Fertige", async () => {
  const liste = Array.from({ length: 12 }, (_, i) => D(i, i > 9 ? { haken: false } : {})), { k, p, zu, pakete } = await seite(liste, { start: "ordner" });
  await p.locator(`[data-ordner-zeile="${liste[11].pfad}"] .zeilen-wahl`).check(); await zu("akte");
  soll("nur Unbestätigtes angehakt: gesperrt mit Grund", /noch keine bestätigt/.test(await knopf(p).getAttribute("data-gesperrt") || "")); await knopf(p).click({ force: true }); soll("und es geht nichts hinaus", (await pakete()).length === 0);
  await p.locator("[data-auswahl-weg]").click(); await knopf(p).click(); await fertig(p); soll("danach gehen die 10 fertigen", (await pakete())[0].pfade.length === 10); await k.close();
});
await teil("C: der Ordner antwortet nicht", async () => {
  const liste = Array.from({ length: 30 }, (_, i) => D(i)), { k, p, st, pakete, rest } = await seite(liste); st.haengt = "/7.txt";
  await knopf(p).click(); const w = p.locator("[data-lade-wartet]").first(); await w.waitFor(); const t = await w.innerText();
  soll(`die Zeile sagt, worauf gewartet wird („${t}“)`, /Ordner „Scans\/_Organizer-Arbeit“/.test(t) && /seit \d+ s/.test(t)); await foto(p, "uebergabe-wartet", "[data-uebergabe]");
  await p.setViewportSize({ width: 360, height: 740 }); soll("360 px: nichts läuft über", await breit(p)); await p.setViewportSize({ width: 1280, height: 800 });
  const zeit = Date.now(); await p.locator("[data-uebergabe-abbrechen]").first().click(); await p.locator("[data-ladeanzeige]").first().waitFor({ state: "detached" }); const ms = Date.now() - zeit;
  soll(`„Abbrechen“ wirkt sofort (${ms} ms)`, ms < 1500); soll("die Meldung sagt, dass alles bleibt", /abgebrochen – die Dateien bleiben/.test(await p.locator("body").innerText()));
  soll("nichts übergeben, nichts entfernt, alle 30 in der Liste", (await pakete()).length === 0 && st.entfernt === 0 && (await rest()).length === 30);
  st.haengt = null; await knopf(p).click(); await fertig(p); soll("danach geht es noch einmal – alle 30", (await pakete())[0].pfade.length === 30); await k.close();
});
await teil("D: Archivnummern zählen weiter", async () => {
  const liste = [D(1, { archivnummer: `A-${JAHR}-0007` }), D(2), D(3, { haken: false })], { k, p, zu, rest } = await seite(liste, { start: "ordner" });
  await p.locator(`[data-ordner-zeile="${liste[0].pfad}"] .zeilen-wahl`).check(); await zu("akte"); await knopf(p).click(); await fertig(p); const r = await rest(); soll("Nummer 0007 ist übergeben und nicht mehr in der Liste", r.length === 2 && !r.some((d) => d.archivnummer));
  await p.reload(); await p.waitForTimeout(1500); await p.locator("[data-nummern-vergeben]").click(); const n = (await rest()).map((d) => d.archivnummer).sort().join(", "); soll(`auch nach einem Neustart weiter mit 0008 (${n})`, n === `A-${JAHR}-0008, A-${JAHR}-0009`); await k.close();
});
// Wie die Familienakte ab 2.28.142: je Datei und Ziel sofort ein Ereignis, das erste schon vor der Antwort
const HUELLE = (nein) => { window.__huelle = async (p) => { const z = p.ziel || "familienakte", je = p.dateien.map((d) => ({ d, schlecht: z === nein.ziel && nein.pfade.includes(d.pfad) }));
  const melde = ({ d, schlecht }) => dispatchEvent(new CustomEvent("do-rahmen-brief", { detail: { pfad: d.pfad, stand: schlecht ? "fehler" : "abgelegt", text: schlecht ? "Tresor voll" : "ok", ziel: z } }));
  if (z === "familienakte") { je.slice(0, 5).forEach(melde); setTimeout(() => je.slice(5).forEach(melde), 700); return { ok: true, je: p.dateien.map((d) => ({ pfad: d.pfad, stand: "angenommen" })) }; }
  je.forEach(melde); return { ok: true, je: je.map(({ d, schlecht }) => ({ pfad: d.pfad, stand: schlecht ? "fehler" : "abgelegt", text: schlecht ? "Tresor voll" : "ok" })) }; }; };
await teil("E: Meldungen je Datei, zwei Ziele, eines lehnt zwei ab", async () => {
  for (const ziel of ["private-akte", "familienakte"]) {
    const liste = Array.from({ length: 30 }, (_, i) => D(i)), nein = [liste[1].pfad, liste[20].pfad], { k, p, st, rest } = await seite(liste, { zwei: true }); await p.evaluate(HUELLE, { ziel, pfade: nein });
    await knopf(p).click(); await fertig(p, 2); await p.waitForTimeout(3500); const r = (await rest()).map((d) => d.pfad);
    soll(`${ziel} lehnt zwei ab: genau diese zwei bleiben, 28 gehen (${r.length} da, ${st.entfernt} entfernt)`, r.sort().join() === [...nein].sort().join() && st.entfernt === 28);
await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500); const t = await p.locator("body").innerText(), satz = ziel === "private-akte" ? "in der Familienakte, nicht in der Privaten Akte: Tresor voll" : "in der Privaten Akte, nicht in der Familienakte: Tresor voll";
    soll(`der Grund steht an der Zeile („${satz}“), nichts bleibt auf „wird abgelegt“`, t.includes(satz) && !/wird in die Familienakte abgelegt/i.test(t));
    await p.setViewportSize({ width: 360, height: 740 }); soll("360 px: der Grund ist ganz zu lesen", await p.locator("[data-zeile-fehler]").first().evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.closest(".pruef-zeile").getBoundingClientRect().bottom >= e.getBoundingClientRect().bottom) && await breit(p)); await p.setViewportSize({ width: 1280, height: 800 });
    if (ziel === "private-akte") await foto(p, "uebergabe-ein-ziel-fehlt", "[data-zeile-fehler]");
    await p.reload(); await p.waitForTimeout(1500); soll("nach einem Neustart steht der Grund noch da", (await p.locator("body").innerText()).includes(satz));
    await p.evaluate(() => { location.hash = "akte"; }); await p.waitForTimeout(400); await knopf(p).click(); await fertig(p); await p.waitForTimeout(1200); const l = await p.evaluate(() => window.__pakete);
    soll(`die nächste Übergabe geht nur an das fehlende Ziel (${l.map((x) => `${x.ziel}: ${x.pfade.length}, Index ${x.index.length}`).join("; ")})`, l.length === 1 && l[0].ziel === ziel && [...l[0].pfade].sort().join() === [...nein].sort().join() && l[0].index.length === 2);
    soll("danach ist die Liste leer", (await rest()).length === 0); await k.close();
  }
});
await teil("E1: beide abgelegt; Mischung aus Neuem und schon einmal Übergebenem", async () => {
  const liste = Array.from({ length: 10 }, (_, i) => D(i)); { const { k, p, rest } = await seite(liste, { zwei: true }); await p.evaluate(HUELLE, { ziel: "", pfade: [] }); await knopf(p).click(); await fertig(p, 2); await p.waitForTimeout(2500); soll("beide haben alles: Liste leer", (await rest()).length === 0); await k.close(); }
  const alt = D(0, { sha256: "a".repeat(64) }), z = (d, da) => ({ ...d, zustellung: { stand: standVon(d), da, offen: ["familienakte", "private-akte"].filter((x) => !da.includes(x)) } });
  const umbenannt = { ...z(liste[4], ["familienakte"]), name: "Neuer Name.txt" }, andererAbsender = { ...z(liste[5], ["familienakte"]), felder: { ...liste[5].felder, absender: W("Anderes Werk GmbH") } };
  const { k, p, rest } = await seite([z(liste[0], ["familienakte"]), z(liste[1], ["private-akte"]), liste[2], { ...z(alt, ["familienakte", "private-akte"]), pfad: "Scans/003.txt", sha256: undefined }, umbenannt, andererAbsender], { zwei: true }); await knopf(p).click(); await fertig(p, 2); const l = await p.evaluate(() => window.__pakete), n = Object.fromEntries(l.map((x) => [x.ziel, x.pfade.map((y) => y.slice(6, 9)).sort().join()]));
  soll(`jedes Ziel bekommt genau, was ihm fehlt; geänderter Inhalt, Name oder Absender gilt als neu (${JSON.stringify(n)})`, n.familienakte === "001,002,003,004,005" && n["private-akte"] === "000,002,003,004,005"); await p.waitForTimeout(800); soll("Liste leer", (await rest()).length === 0); await k.close();
});
await teil("E2: 557 Meldungen", async () => {
  const liste = Array.from({ length: 557 }, (_, i) => D(i)), { k, p, st, rest } = await seite(liste); await p.evaluate(HUELLE, { ziel: "", pfade: [] }); await knopf(p).click(); await fertig(p);
  for (let i = 0; i < 100 && st.entfernt < 557; i++) await p.waitForTimeout(200);
  soll(`Liste leer, Ordner zum Aufräumen nicht je Datei geöffnet (${st.wieder}-mal)`, (await rest()).length === 0 && st.entfernt === 557 && st.wieder <= 4); soll("keine Fehler in der Seite", !p.fehler.length, p.fehler[0]); await k.close();
});
await browser.close(); server.close();
console.log(`Übergabe: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
