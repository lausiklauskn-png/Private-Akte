// Probe „Ablegen“ (0.4.61, Klaus 24.12.2026, Gerätetest mit 557 Briefen an drei Ziele). Gebaute App, Hülle nachgestellt, nur erfundene Dateien.
//  A  Ergebniszeile: feste Zahl, keine Nullen, „Prüfen“ nur bei Bedarf; ⓘ und × überdecken sich nicht; nach × kein „Alles automatisch verarbeiten“ für Fertiges
//  B  Ablegen: je Ziel eine Zeile mit Balken auf jeder Seite, Knopf gesperrt, bis alles gemeldet ist; kommt nichts mehr, lässt sich das Warten beenden
//  C  „Absender bei n Briefen geändert“ nur auf der Seite, wo es geschah, und mit der Übergabe weg
//  D  Private Akte im Browser: wartet ohne Frist, Stand je Datei kommt an
//  E  Namen ohne „.pdf“
//   node tests/ablegen-probe.mjs                      → grün   (DO_FOTOS=<Ordner> legt Fotos ab)
//   node tests/ablegen-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { kernStand } from "./_kern-stand.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = process.argv.includes("--wurzel"), WURZEL = G ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
// Die Private Akte: nimmt das Paket, meldet „wartet“, antwortet erst nach der Frist – die letzte Datei nicht abgelegt
const AKTE = `<!doctype html><title>Akte</title><script>setInterval(() => opener.postMessage({ typ: "pa-empfang-bereit" }, location.origin), 200); let da = 0; addEventListener("message", (e) => { const d = e.data; if (d.typ !== "pa-organizer-uebergabe" || da++) return; const a = (m) => opener.postMessage(m, location.origin); a({ typ: "pa-organizer-wartet", id: d.id });
setTimeout(() => a({ typ: "pa-organizer-angenommen", id: d.id, ok: false, text: "2 von 3 in der Privaten Akte abgelegt.", je: d.dateien.map((x, i) => ({ pfad: x.pfad, name: x.pfad, stand: i < 2 ? "abgelegt" : "fehler", text: i < 2 ? "" : "dort weggelassen" })) }), 3500); });</script>`;
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; if (p === "Private-Akte/") { res.writeHead(200, { "content-type": TYP[".html"] }); res.end(AKTE); return; } let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const JAHR = new Date().getFullYear(), ARBEIT = "_Organizer-Arbeit", FP = ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"];
const W = (wert) => ({ wert, sicher: true, grund: "von dir bestätigt", quelle: "du" });
const text = (i) => `Musterwerk ${i} GmbH\nRechnung Nummer ${1000 + i}\n${"Zeile ".repeat(i % 7)}`;
/** Datei i der Liste; fertig = mit gültigem Haken. `quelle`: liegt im Ordner selbst statt im Arbeitsordner. */
const D = (i, x = {}) => { const name = `Rechnung · Musterwerk ${i}.pdf`, d = { pfad: `Scans/${String(i).padStart(3, "0")}.pdf`, name, art: "pdf", groesse: Buffer.byteLength(text(i)), geaendert: 0, stufe: 5, kopfText: text(i), volltext: text(i), nummern: [], bestaetigt: {},
  felder: { kategorie: W("Finanzen & Konten"), schriftstueck: W("Rechnung"), absender: W(`Musterwerk ${i} GmbH`), datum: W(`2024-0${i % 9 + 1}-11`) }, titelVonHand: true, haken: true, ...x }; if (d.haken) d.hakenFp = FP.map((k) => d.felder[k]?.wert ?? "").join("\u241f"); return d; };
const idb = (p, wert) => p.evaluate((w) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const s = r.result.transaction("kv", w ? "readwrite" : "readonly").objectStore("kv"); const q = w ? s.put(w, "zustand") : s.get("zustand"); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }), wert);
const browser = await chromium.launch(), stand = await kernStand(WURZEL), FOTOS = process.env.DO_FOTOS;

async function seite(liste, o = {}) {
  const st = { arbeitListe: 0, wurzelListe: 0, wieder: 0, gelesen: 0, entfernt: 0, haengt: null };
  const arbeit = new Map(), wurzel = new Map(), merker = {};
  liste.forEach((d, k) => { const i = Number(d.pfad.match(/(\d+)\.(?:txt|pdf)$/)[1]), b = Buffer.from(text(i));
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
  await k.addInitScript(([s, m, zwei, nacht, web]) => {
    if (nacht && !localStorage.getItem("do-nachtlauf-v1")) localStorage.setItem("do-nachtlauf-v1", nacht); window.__doAkteWarteMs = 1500; 
    localStorage.setItem("do-kern-stand-v1", s); if (!localStorage.getItem("do-arbeitsablage-v1")) localStorage.setItem("do-arbeitsablage-v1", m);
    localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, fertig: true, pruefen: true })); localStorage.setItem("do-ziele-v1", JSON.stringify(zwei ? { ids: ["familienakte", "private-akte"], bestaetigt: "familienakte|private-akte" } : { ids: ["familienakte"], bestaetigt: "familienakte" }));
    window.__doWartenAb = 2; window.__pakete = []; if (web) return;
    window.DO_RAHMEN = { name: "Familienakte", ziel: { name: "Familienakte", art: "akte" }, ziele: [{ id: "familienakte", name: "Familienakte" }, { id: "private-akte", name: "Private Akte", ueber: "pro-tresor" }], zielBereit: async () => ({ ok: true }),
      uebergeben: async (p) => { window.__pakete.push({ ziel: p.ziel, pfade: p.dateien.map((d) => d.pfad), index: JSON.parse(p.index).dateien.map((d) => d.pfad), texte: await Promise.all(p.dateien.map((d) => d.datei.text())), fehlen: p.fehlen });
        if (window.__huelle) return window.__huelle(p); return { ok: true, je: p.dateien.map((d) => ({ pfad: d.pfad, stand: "abgelegt" })) }; } };
    const r = (op) => (a) => window.__ff(op, a || {});
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: { ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"), dateiBeginn: r("beginn"), dateiAnhaengen: r("x"), dateiFertig: r("x"), arbeitEntfernen: r("entfernen") } } };
  }, [stand, JSON.stringify(merker), !!o.zwei, o.nacht ? JSON.stringify(o.nacht) : "", !!o.web]);
  const p = await k.newPage(); p.setDefaultTimeout(G ? 6000 : 15000); p.fehler = []; p.on("pageerror", (e) => p.fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "version.json"); /* ohne laufende App, sonst schreibt sie ihre leere Liste darüber */
  await idb(p, { dateien: liste, stufe: 5, verlauf: [], regeln: [], ordnerName: "Scans", quelle: "nativ" });
  await p.goto(basis + "#" + (o.start || "akte")); await p.waitForTimeout(1500);
  Object.assign(st, { arbeitListe: 0, wurzelListe: 0, wieder: 0, gelesen: 0 }); // nur die Übergabe zählt
  return { k, p, st, zu: async (h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(400); }, pakete: () => p.evaluate(() => window.__pakete), rest: async () => { await p.waitForTimeout(900); return (await idb(p)).dateien; } };
}
const fertig = (p, n = 1) => p.waitForFunction((m) => window.__pakete.length >= m, n, { timeout: G ? 60000 : 120000 });
const knopf = (p) => p.locator("[data-uebergeben]").first();
const foto = async (p, name, wo) => { if (!FOTOS) return; for (const [w, h] of [[1280, 800], [1000, 700], [360, 740]]) { await p.setViewportSize({ width: w, height: h }); await p.locator(wo).first().scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(250); await p.screenshot({ path: `${FOTOS}/${name}-${w}.png` }); } await p.setViewportSize({ width: 1280, height: 800 }); };
const breit = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const teil = async (name, f) => { console.log(name); try { await f(); } catch (e) { rot++; console.log(`  ✗ ROT: abgebrochen – ${String(e.message || e).split("\n").slice(0, 6).join(" ").slice(0, 400)}`); } };

const NACHT = (liste, mehr = 0, x = {}) => ({ fassung: 1, quelleName: "Scans", quelleArt: "nativ", merkId: "g1", gesamt: 122, stapel: 122, erledigt: Array.from({ length: 122 }, (_, i) => `s${i}.pdf`), pfade: [...liste.map((d) => d.pfad), ...Array.from({ length: mehr }, (_, i) => `weg/${i}.pdf`)], unlesbar: [], keinPdf: 0, zuGross: 0, ausTeilen: 0, laeuft: false, fertig: "2026-12-24T10:00:00Z", ...x });
const rechteck = (p, s) => p.locator(s).first().evaluate((e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height, trifft: e.contains(t) && [[-11, 0], [11, 0], [0, -11], [0, 11]].every(([a, b]) => e.contains(document.elementFromPoint(r.x + r.width / 2 + a, r.y + r.height / 2 + b))) }; });
const auto = (p) => p.locator("[data-nachtlauf-starten]").count();
await teil("A: Ergebniszeile und „Alles automatisch verarbeiten“", async () => {
  const liste = Array.from({ length: 12 }, (_, i) => D(i)), { k, p, zu } = await seite(liste, { start: "ordner", nacht: NACHT(liste, 8) });
  const t = (await p.locator("[data-nacht-ergebnis]").innerText()).replace(/\s+/g, " ").trim(); soll(`feste Zahl, keine Nullen („${t}“)`, t === "122 Dateien → 20 Briefe");
  soll("nichts zu prüfen: kein Knopf „Prüfen“", await p.locator("[data-nacht-weiter-pruefen]").count() === 0);
  for (const [w, h] of [[1000, 700], [1280, 800], [360, 740], [700, 800]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150); const i = await rechteck(p, ".nacht-zeile .info-knopf"), x = await rechteck(p, ".nacht-zeile .status-weg");
    const frei = i.r <= x.x + 0.5 || x.r <= i.x + 0.5 || i.b <= x.y || x.b <= i.y; soll(`${w} px: ⓘ (${Math.round(i.w)}×${Math.round(i.h)}) und × (${Math.round(x.w)}×${Math.round(x.h)}) getrennt, Tippfläche je mindestens 22 px um die Mitte frei`, frei && i.trifft && x.trifft && x.w >= 24 && x.h >= 24 && i.w >= 22 && await breit(p)); }
  await p.setViewportSize({ width: 1280, height: 800 }); await foto(p, "ergebnis", ".nacht-zeile"); soll("davor nicht angeboten", await auto(p) === 0);
  await p.locator(".nacht-zeile .status-weg").click(); await p.waitForTimeout(300); soll("nach ×: Zeile weg, Fertiges wird nicht noch einmal angeboten", await p.locator("[data-nacht-ergebnis]").count() === 0 && await auto(p) === 0); await foto(p, "ergebnis-zu", "[data-ordner-wahl]");
  await p.reload(); await p.waitForTimeout(1500); soll("auch nach einem Neustart nicht", await p.locator("[data-nacht-ergebnis]").count() === 0 && await auto(p) === 0); await k.close();
});
await teil("A2: Unsicheres und Unlesbares stehen da; Neues wird weiter angeboten", async () => {
  const liste = [D(0), D(1, { haken: undefined, felder: { kategorie: { wert: "Unklar", sicher: false, grund: "kein Hinweis", quelle: "regel" }, schriftstueck: { wert: "Unklar", sicher: false, grund: "kein Hinweis", quelle: "regel" } } })];
  const a = await seite(liste, { start: "ordner", nacht: NACHT(liste, 0, { unlesbar: ["x.pdf"] }) }), t = (await a.p.locator("[data-nacht-ergebnis]").innerText()).replace(/\s+/g, " "); soll(`„${t.trim()}“ mit „Prüfen“`, /1 unsicher · 1 unlesbar/.test(t) && await a.p.locator("[data-nacht-weiter-pruefen]").count() === 1); await a.k.close();
  const neu = D(5, { stufe: 0, haken: undefined, felder: {} }), b = await seite([D(0), neu], { start: "ordner", nacht: NACHT([D(0)], 0, { geschlossen: true }) }); soll("eine PDF, die noch niemand gelesen hat: der Knopf ist da", await auto(b.p) === 1); await b.k.close();
});
// Hülle wie die Familienakte: nimmt alles sofort an, meldet danach je Datei und Ziel, wenn die Probe es sagt
const LANGSAM = () => { window.__huelle = async (p) => ({ ok: true, text: `${p.dateien.length} Dateien gehen an das Ziel.`, je: p.dateien.map((d) => ({ pfad: d.pfad, stand: "angenommen" })) });
  window.__melde = (ziel, pfade, stand = "abgelegt") => pfade.forEach((pfad) => dispatchEvent(new CustomEvent("do-rahmen-brief", { detail: { pfad, stand, text: stand === "abgelegt" ? "ok" : "Tresor voll", ziel } }))); };
const zeile = async (p, z) => (await p.locator(`[data-ablage-ziel="${z}"]`).innerText({ timeout: 4000 }).catch(() => "")).replace(/\s+/g, " ").trim();
await teil("B: Ablegen an zwei Ziele", async () => {
  const liste = Array.from({ length: 40 }, (_, i) => D(i)), pf = liste.map((d) => d.pfad), { k, p, zu, pakete, rest } = await seite(liste, { zwei: true, nacht: NACHT(liste) }); await p.evaluate(LANGSAM);
  await knopf(p).click(); await fertig(p, 2); await p.waitForTimeout(900);
  soll(`je Ziel eine Zeile („${await zeile(p, "familienakte")}“, „${await zeile(p, "private-akte")}“)`, await zeile(p, "familienakte") === "Familienakte 0 von 40" && await zeile(p, "private-akte") === "Private Akte 0 von 40");
  soll("keine langen Sätze daneben", !/Dateien gehen an/.test(await p.locator("body").innerText()));
  await p.evaluate((l) => window.__melde("familienakte", l), pf.slice(0, 1)); await p.waitForTimeout(500); await p.waitForTimeout(11000); await p.evaluate((l) => window.__melde("familienakte", l), pf.slice(1, 12)); await p.waitForTimeout(2600);
  const f = await zeile(p, "familienakte"); soll(`mit geschätztem Rest („${f}“)`, /^Familienakte 12 von 40 · noch etwa 1 min$/.test(f));
  for (const h of ["ordner", "sortieren", "finden", "verlauf", "akte", "hilfe", "einstellungen"]) { await zu(h); const o = await p.locator("[data-ablage-stand]").first().isVisible().catch(() => false); if (!o || h === "ordner") soll(`Seite „${h}“: zu sehen`, o); if (h === "ordner") { soll("kein „Alles automatisch verarbeiten“, keine Ergebniszeile", await auto(p) === 0 && await p.locator("[data-nacht-ergebnis]").count() === 0); await foto(p, "ablegen", "[data-ablage-stand]"); } }
  for (const w of [360, 1000]) { await p.setViewportSize({ width: w, height: 740 }); const r = await rechteck(p, "[data-ablage-stand]"); soll(`${w} px: nichts läuft über, ${Math.round(r.h)} px hoch`, await breit(p) && r.h <= 76); } await p.setViewportSize({ width: 1280, height: 800 });
  await zu("akte"); const g = await knopf(p).getAttribute("data-gesperrt"); soll(`Knopf gesperrt mit Grund („${g}“)`, /noch abgelegt/.test(g || "")); await knopf(p).click({ force: true }); await p.waitForTimeout(400); soll("ein Tipp schickt nichts noch einmal", (await pakete()).length === 2); await foto(p, "ablegen-knopf", "[data-uebergabe]");
  await p.evaluate((l) => window.__melde("familienakte", l), pf.slice(12)); await p.waitForTimeout(700); soll("ein Ziel fertig, das andere nicht: weiter gesperrt, alle bleiben in der Liste", /40 von 40/.test(await zeile(p, "familienakte")) && !!(await knopf(p).getAttribute("data-gesperrt")) && (await rest()).length === 40);
  await p.evaluate(([l, n]) => { window.__melde("private-akte", l); window.__melde("private-akte", n, "fehler"); }, [pf.slice(0, 38), pf.slice(38)]); await p.waitForTimeout(900);
  const t = await p.locator("main").innerText(); soll("am Ende: Zeile weg, Ergebnis mit Zahl je Ziel, Knopf frei", await p.locator("[data-ablage-stand]").count() === 0 && /Familienakte 40 von 40|Familienakte 40 · Private Akte 38 von 40/.test(t) && !(await knopf(p).getAttribute("data-gesperrt"))); soll("nur die zwei abgelehnten bleiben", (await rest()).length === 2); soll("keine Fehler in der Seite", !p.fehler.length, p.fehler[0]); await k.close();
});
await teil("B2: es kommt keine Meldung mehr", async () => {
  const liste = Array.from({ length: 5 }, (_, i) => D(i)), { k, p, pakete, rest } = await seite(liste); await p.evaluate(LANGSAM); await p.evaluate(() => { window.__doAblageStill = 1500; }); await knopf(p).click(); await fertig(p); await p.waitForTimeout(4500);
  await p.locator("[data-ablage-beenden]").click(); await p.waitForTimeout(400); soll("„Nicht mehr warten“: Zeile weg, alle 5 noch da, Knopf frei", await p.locator("[data-ablage-stand]").count() === 0 && (await rest()).length === 5 && !(await knopf(p).getAttribute("data-gesperrt"))); await knopf(p).click(); await fertig(p, 2); soll("noch einmal übergeben geht", (await pakete())[1].pfade.length === 5); await k.close();
});
await teil("C: „Absender bei n Briefen geändert“", async () => {
  const liste = Array.from({ length: 9 }, (_, i) => D(i, { felder: { ...D(i).felder, absender: W("Musterwerk GmbH") } })), { k, p, zu } = await seite(liste, { start: "sortieren" }); await p.evaluate(LANGSAM);
  await p.locator("[data-sammel-fertig]").first().click(); await p.locator("[data-sammel-wert]").fill("Probewerk GmbH"); await p.locator("[data-sammel-uebernehmen]").click(); await p.waitForTimeout(400);
  const m = p.locator("[data-sammel-erledigt]"), t = (await m.innerText()).replace(/\s+/g, " "); soll(`sagt, was („${t.trim()}“)`, /✓ Absender bei 9 Briefen geändert\./.test(t)); await foto(p, "geaendert", "[data-sammel-erledigt]");
  let anders = 0; for (const h of ["ordner", "finden", "verlauf", "akte"]) { await zu(h); anders += await m.count(); } soll("auf keiner anderen Seite", anders === 0); await zu("sortieren"); soll("dort steht es noch", await m.count() === 1);
  await p.locator("[data-abschluss-knopf]").click(); await fertig(p); await p.waitForTimeout(600); soll("mit der Übergabe weg", await m.count() === 0); await k.close();
});
await teil("D: Private Akte im Browser", async () => {
  const liste = Array.from({ length: 3 }, (_, i) => D(i)); const { k, p, rest } = await seite(liste, { web: true, start: "sortieren" });
  await p.evaluate((l) => new Promise((ok, nein) => { const r = indexedDB.open("DateiOrganizerDateien1", 1); r.onupgradeneeded = () => r.result.createObjectStore("dateien"); r.onerror = () => nein(r.error); // die Originale liegen im Browser als Kopie
    r.onsuccess = () => { const t = r.result.transaction("dateien", "readwrite"); for (const [pfad, x] of l) { const blob = new Blob([x]); t.objectStore("dateien").put({ blob, groesse: blob.size, zeit: 1 }, pfad); } t.oncomplete = () => { r.result.close(); ok(); }; }; }), liste.map((d) => [d.pfad, d.volltext]));
  await p.locator("[data-ziel-bestaetigen]").click().catch(() => {}); await p.locator("[data-abschluss-knopf]").click();
  await p.waitForTimeout(2600); const w = await p.locator("[data-akte-warten]").innerText({ timeout: 2000 }).catch(() => ""); soll(`nach der Frist (1,5 s) wartet er weiter und sagt, wo es weitergeht („${w.trim()}“)`, /Weiter in der Privaten Akte/.test(w) && /Abbrechen/.test(w));
  await p.locator("[data-akte-warten]").waitFor({ state: "detached" }).catch(() => {}); const r = await rest(), t = await p.locator("main").innerText(); soll(`was dort liegt, verlässt die Liste, das andere bleibt mit Grund (${r.length} da)`, r.length === 1 && /dort weggelassen/.test(t));
  await k.close();
});
await teil("E: Namen ohne Endung", async () => {
  const liste = [D(0), D(1, { name: "Rechnung · Musterwerk 1" }), D(2, { name: "Ein sehr langer Name mit vielen Wörtern und Angaben 2024.pdf" }), D(3, { name: "Vertrag.pdf.exe" })], { k, p, zu } = await seite(liste, { start: "ordner" });
  const n = await p.locator("[data-ordner-name]").allInnerTexts(); await zu("sortieren"); const s = await p.locator("[data-sicher-name]").allInnerTexts(); soll(`Listen: ${n.map((x) => `„${x.replace(/\s+/g, " ")}“`).join(", ")}`, n.length === 4 && s.length === 4 && ![...n, ...s].some((x) => /\.pdf\s*$/.test(x)) && n.some((x) => x.replace(/\s/g, "") === "Rechnung·Musterwerk0"));
  soll("eine verdächtige Endung bleibt sichtbar", n.some((x) => /Vertrag\.pdf\.exe/.test(x.replace(/\s/g, "")))); await p.locator("[data-auge]").first().click(); soll("Steckbrief ebenso, der ganze Name steht im Hinweis", !/\.pdf$/.test((await p.locator(".titel-zeile h2").first().innerText()).trim()) && /\.pdf$/.test(await p.locator(".titel-zeile h2").first().getAttribute("title") || "")); await k.close();
});
await browser.close(); server.close();
console.log(`Ablegen: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
