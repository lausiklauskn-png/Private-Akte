// Probe 0.4.50, Teil 2 (HS5/Klaus 21.12.2026, Datenverlust): die Wege, die tests/dazu-probe.mjs nicht abdeckt. Nur erfundene Daten; vier Teile laufen gleichzeitig.
//  S  Stapel-Fenster (nah an Klaus' Fund): eine PDF wird getrennt, danach kommt eine zweite über „Einzelne Dateien“ → Stapel-Fenster → Fertig
//     (anderer Name, gleicher Name mit anderem Inhalt, „Weiter ohne Trennen“). Alle alten Briefe bleiben Zeichen für Zeichen, samt Gerätekopie.
//  O  Ordner der App (art „nativ“, „Zuletzt“), Teilen (art „auswahl“ über DoEingang): geänderte Datei kommt als „Name (2)“ dazu, der alte Eintrag bleibt;
//     noch einmal gelesen → nichts doppelt. Ein zweiter Ordner mit gleichen Dateinamen; nach dem Neuladen gibt die Übergabe jeder Datei IHR Original,
//     nie das eines anderen Eintrags; das überschriebene Original wird als fehlend gemeldet statt vertauscht.
//  P  Ordner am PC (art „ordner“): geänderte Datei als „Name (2)“; nicht mehr lesbare Datei ersetzt den gelesenen Eintrag nicht.
//  A  Start mit nicht erreichbarem Arbeitsordner: Gerätekopien und Briefe in „_Organizer-Arbeit“ bleiben, Hinzufügen und Teilen warten (sagen es);
//     ist er wieder da, steht die ganze Liste da und das Geteilte kommt dazu.
//   node tests/dazu-wege-probe.mjs                      → grün
//   node tests/dazu-wege-probe.mjs --stau               → grün, auch wenn die Karte langsam schreibt
//   node tests/dazu-wege-probe.mjs --app <alter Stand>  → Gegenprobe: jeder Teil muss ROT werden (exit 1)
import { fertigUndZurAkte } from "./_fertig.mjs";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const G = process.argv.includes("--app"), APP = G ? process.argv[process.argv.indexOf("--app") + 1] : HIER;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(APP, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end("leer"); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const ORIGIN = `http://127.0.0.1:${server.address().port}`, basis = `${ORIGIN}/app/`;
const teile = {};
const melder = (t) => { teile[t] = { gruen: 0, rot: 0, zeilen: [] }; return (name, bed, mehr = "") => { teile[t][bed ? "gruen" : "rot"]++; teile[t].zeilen.push(bed ? `  ✓ ${name}` : `  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); }; };
const browser = await chromium.launch();
const FRIST = G ? 9000 : 20000;
const STAU = process.argv.includes("--stau") ? 1500 : 0; // langsame Karte: jedes Schreiben von stand.json beginnt erst nach 1,5 s

const lesen = (p) => p.evaluate(async () => {
  const hol = (db, store, f) => new Promise((ok) => { const r = indexedDB.open(db, 1); r.onupgradeneeded = () => r.result.createObjectStore(store); r.onsuccess = () => { const q = f(r.result.transaction(store).objectStore(store)); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; r.onerror = () => ok(null); });
  const z = await hol("DateiOrganizer1", "kv", (s) => s.get("zustand")), namen = await hol("DateiOrganizerDateien1", "dateien", (s) => s.getAllKeys()), werte = await hol("DateiOrganizerDateien1", "dateien", (s) => s.getAll());
  const kopien = {}; for (const [i, n] of (namen || []).entries()) kopien[n] = `${werte[i].blob.size}:${[...new Uint8Array(await crypto.subtle.digest("SHA-256", await werte[i].blob.arrayBuffer()))].slice(0, 8).join(".")}`;
  return { dateien: z?.dateien || [], kopien };
});
/** Wartet, bis die gespeicherte Liste die Bedingung erfüllt; danach noch eine Speicherrunde. */
async function bis(p, f, ms = FRIST) { let st; for (const ab = Date.now(); Date.now() - ab < ms;) { st = await lesen(p); if (f(st)) break; await p.waitForTimeout(250); } await p.waitForTimeout(700); return lesen(p); }
// Doppelt/ähnlich sind Marken im Vergleich zur ganzen Liste und dürfen sich ändern; alles andere am Eintrag nicht.
const kern = (d) => { const { doppeltVon, aehnlich, ...r } = d; void doppeltVon; void aehnlich; return JSON.stringify(r); };
const verloren = (vor, nach) => vor.dateien.flatMap((a) => { const d = nach.dateien.find((x) => x.pfad === a.pfad); return !d ? [`${a.pfad} weg`] : kern(d) !== kern(a) ? [`${a.pfad} verändert`] : vor.kopien[a.pfad] && vor.kopien[a.pfad] !== nach.kopien[a.pfad] ? [`${a.pfad} Kopie ${nach.kopien[a.pfad] ? "anders" : "weg"}`] : []; });
const start = () => { try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); if (localStorage.getItem("do-einst-offen-v1") === null) localStorage.setItem("do-einst-offen-v1", "arbeit"); } catch { /* */ } };
async function seite(k, soll) { const p = await k.newPage(); p.setDefaultTimeout(FRIST); p.on("dialog", (d) => void d.accept()); p.on("pageerror", (e) => soll(`Fehler in der Seite: ${String(e).slice(0, 160)}`, false)); return p; }

// ---------- S Stapel-Fenster ----------
const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
async function pdf(briefe) {
  const d = await lib.PDFDocument.create(), schrift = await d.embedFont(lib.StandardFonts.Helvetica);
  for (const [absender, datum, betreff] of briefe) { const s = d.addPage([595, 842]); let y = 790;
    for (const z of [absender, "Musterweg 1, 12345 Beispielstadt", "", "Frau Mara Probe", "Probenweg 2", "12345 Beispielstadt", "", `Datum: ${datum}`, "", betreff, "", "Sehr geehrte Frau Probe,", `hiermit erhalten Sie unser Schreiben zum Thema ${betreff}.`, "Bitte bewahren Sie dieses Schreiben auf.", "Mit freundlichen Grüßen", absender]) { s.drawText(z, { x: 60, y, size: 11, font: schrift }); y -= 20; } }
  return Buffer.from(await d.save());
}
async function teilS() {
  const soll = melder("S Stapel-Fenster"); const k = await browser.newContext({ viewport: { width: 1280, height: 900 } }); await k.addInitScript(start); const p = await seite(k, soll);
  await p.goto(basis + "#ordner"); await p.waitForSelector("[data-ablage]");
  const durch = async (name, buffer, ohne = false) => {
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForSelector("[data-dateien-eingabe]", { state: "attached" });
    await p.locator("[data-dateien-eingabe]").setInputFiles([{ name, mimeType: "application/pdf", buffer }]);
    await p.waitForSelector("[data-stapel-pruefen]");
    if (ohne) await p.locator("[data-stapel-ohne-trennen]").click();
    else { if (!(await p.locator("[data-stapel-briefe]").count())) await p.locator("[data-stapel-weiter]").click(); await p.waitForSelector("[data-stapel-briefe]", { timeout: 40000 }); await p.locator("[data-stapel-weiter]").click(); }
    await p.waitForSelector("[data-stapel-fertig]", { timeout: 40000 }); await p.locator("[data-stapel-fertig]").click(); await p.waitForSelector("[data-stapel-pruefen]", { state: "detached" });
  };
  await durch("Stapel_2026.pdf", await pdf([["Stadtwerke Beispielstadt GmbH", "03.03.2026", "Abschlag Strom"], ["Beispiel Versicherung AG", "05.03.2026", "Beitrag Hausrat"], ["Hausverwaltung Probe GmbH", "09.03.2026", "Nebenkosten"]]));
  const a = await bis(p, (s) => s.dateien.length >= 3);
  soll(`Ausgangslage: ein Stapel, in 3 Briefe getrennt, mit Text und Kopie (${a.dateien.map((d) => d.pfad).join(", ")})`, a.dateien.length === 3 && a.dateien.every((d) => (d.volltext || "").length > 60 && a.kopien[d.pfad]));
  const zwei = [["Amt Probstadt", "11.04.2026", "Anhörung Parken"], ["Bäckerei Beispiel GmbH", "12.04.2026", "Angebot Brötchen"]];
  await durch("Neu.pdf", await pdf(zwei)); const b = await bis(p, (s) => s.dateien.length >= 5);
  soll(`zweite PDF über das Stapel-Fenster: 3 → ${b.dateien.length}, alle alten Briefe unverändert`, b.dateien.length === 5 && !verloren(a, b).length, verloren(a, b).join(" · "));
  await durch("Stapel_2026.pdf", await pdf([["Finanzamt Probstadt", "15.05.2026", "Bescheid Probe"], ["Verein Muster eV", "16.05.2026", "Einladung"]])); const c = await bis(p, (s) => s.dateien.length >= 7);
  soll(`PDF mit gleichem Namen wie der erste Stapel, anderer Inhalt: 5 → ${c.dateien.length}, alle alten unverändert`, c.dateien.length === 7 && !verloren(b, c).length, verloren(b, c).join(" · "));
  await durch("Ganz.pdf", await pdf([["Zahnrad Probe GmbH", "20.06.2026", "Mitteilung"]]), true); const d = await bis(p, (s) => s.dateien.length >= 8);
  await durch("Ganz.pdf", await pdf([["Zahnrad Probe GmbH", "21.06.2026", "andere Mitteilung"]]), true); const e = await bis(p, (s) => s.dateien.length >= 9);
  soll(`„Weiter ohne Trennen“ zweimal mit gleichem Namen: beide da, alles Alte unverändert (${e.dateien.length})`, e.dateien.length === 9 && !verloren(d, e).length, verloren(d, e).join(" · "));
  await p.reload(); await p.waitForTimeout(1500); const f = await lesen(p);
  soll("nach dem Neuladen steht alles noch da", f.dateien.length === e.dateien.length && !verloren(e, f).length, verloren(e, f).join(" · "));
  await k.close();
}

// ---------- Ordner der App, in Node nachgestellt ----------
function geraet(ordner, o = {}) {
  const st = { ordner, wahl: [], geteilt: [], entfernt: [], weg: new Set(), offen: {}, nr: 0, ...o };
  const F = (code) => { throw Object.assign(new Error(code), { code }); };
  st.rufen = async (op, a = {}) => {
    const w = st.ordner[a.token]; const inhalt = (x) => (typeof x === "string" ? Buffer.from(x) : x);
    switch (op) {
      case "waehlen": { const n = st.wahl.shift(); return { token: n, name: n, id: `id-${n}` }; }
      case "gemerkt": return { ordner: Object.keys(st.ordner).map((n) => ({ id: `id-${n}`, name: n, da: true })) };
      case "wieder": { const n = a.id.slice(3); if (st.weg.has(n)) F("DO_FREIGABE_FEHLT"); return { token: n, name: n }; }
      case "liste": { const v = a.pfad ? `${a.pfad}/` : "", m = new Map(); for (const [n, b] of Object.entries(w)) if (n.startsWith(v)) { const [k, ...r] = n.slice(v.length).split("/"); m.set(k, r.length ? { name: k, art: "ordner", groesse: 0 } : { name: k, art: "datei", groesse: inhalt(b).length, geaendert: 1765000000000 }); } return { eintraege: [...m.values()] }; }
      case "lesen": { const b = w?.[a.pfad]; if (b === undefined) F("DO_NICHT_GEFUNDEN"); return { data: inhalt(b).subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
      case "arbeitsordner": return { pfad: "Datei-Organizer-Arbeit", neu: true, ort: "tresor" };
      case "beginn": { if (STAU && /stand\.json$/.test(a.pfad)) await new Promise((ok) => setTimeout(ok, STAU)); const id = `w${++st.nr}`; if (a.pfad.startsWith("_Organizer-Arbeit/") && w[a.pfad]) F("TRESOR_DATEI_DA"); st.offen[id] = { a, t: [] }; return { id }; }
      case "anhaengen": st.offen[a.id].t.push(Buffer.from(a.data, "base64")); return { size: 0 };
      case "fertig": { const x = st.offen[a.id], b = Buffer.concat(x.t); st.ordner[x.a.token][x.a.pfad] = b; return { size: b.length, sha256: "" }; }
      case "entfernen": st.entfernt.push(a.pfad); delete w[a.pfad]; return { ok: true };
      case "abholen": { const g = st.geteilt.shift(); st.jetzt = g; return g ? { stapel: "s", dateien: g.map(([name, t]) => ({ name, groesse: Buffer.byteLength(t) })) } : { stapel: "", dateien: [] }; }
      case "eingangLesen": return { data: Buffer.from(st.jetzt.find(([n]) => n === a.name)[1]).subarray(a.offset, a.offset + a.laenge).toString("base64") };
    }
    F("DO_UNBEKANNT");
  };
  return st;
}
const ANBINDEN = (rahmen) => {
  const r = (op) => (a) => window.__ff(op, a || {});
  if (rahmen) { window.__paket = null; window.DO_RAHMEN = { name: "Familienakte", uebergeben: async (x) => { const d = {}; for (const e of x.dateien) d[e.pfad] = await e.datei.text(); window.__paket = { dateien: d, fehlen: x.fehlen }; return { ok: true }; } }; }
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {
    FamilyFolders: { ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"), arbeitsordner: r("arbeitsordner"), dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig"), arbeitEntfernen: r("entfernen") },
    DoEingang: { abholen: r("abholen"), lesen: r("eingangLesen") } } };
};
async function app(g, rahmen) { const k = await browser.newContext({ viewport: { width: 1280, height: 900 } }); await k.exposeBinding("__ff", async (_q, op, a) => { try { return await g.rufen(op, a); } catch (e) { throw Object.assign(new Error(e.code || e.message), { code: e.code }); } }); await k.addInitScript(start); await k.addInitScript(ANBINDEN, rahmen); return k; }

async function teilO() {
  const soll = melder("O Ordner der App, Teilen");
  const g = geraet({ Eingang: { "a.txt": "Stadtwerke Beispielstadt Rechnung A eins", "b.txt": "Notiz B eins" }, Zweiter: { "a.txt": "Verein Muster Einladung A aus dem zweiten Ordner", "c.txt": "Notiz C" } });
  const k = await app(g, true), p = await seite(k, soll);
  await p.goto(basis + "#ordner"); await p.waitForSelector("[data-ablage]");
  const flaeche = async (n) => { g.wahl.push(n); await p.locator("[data-ablage]").click(); };
  await flaeche("Eingang"); const a = await bis(p, (s) => s.dateien.length >= 2);
  g.ordner.Eingang["a.txt"] = "Stadtwerke Beispielstadt Rechnung A ZWEI, geändert"; // die Datei im Ordner wird überschrieben
  await flaeche("Eingang"); const b = await bis(p, (s) => s.dateien.length >= 3, G ? 4000 : FRIST);
  const neu = b.dateien.find((d) => d.pfad === "a (2).txt");
  soll(`Ordner neu eingelesen, Datei geändert: alter Eintrag bleibt mit altem Text, neue Fassung „a (2).txt“ (${b.dateien.map((d) => d.pfad).join(", ")})`, b.dateien.length === 3 && !verloren(a, b).length && /ZWEI/.test(neu?.volltext || ""), verloren(a, b).join(" · "));
  await p.locator("[data-ordner-wieder]").first().click().catch(() => {}); await p.waitForTimeout(2000); const c = await lesen(p);
  soll(`„Zuletzt“, nichts geändert: nichts kommt doppelt, nichts geht weg (${c.dateien.length})`, c.dateien.length === 3 && !verloren(b, c).length, verloren(b, c).join(" · "));
  await flaeche("Zweiter"); const d = await bis(p, (s) => s.dateien.length >= 5, G ? 4000 : FRIST);
  soll(`zweiter Ordner mit gleichem Dateinamen: 3 → ${d.dateien.length}, alles Alte unverändert`, d.dateien.length === 5 && !verloren(c, d).length, verloren(c, d).join(" · "));
  g.geteilt.push([["b.txt", "Geteilte Notiz, anderer Inhalt"]]); await p.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); const e = await bis(p, (s) => s.dateien.length >= 6, G ? 4000 : FRIST);
  soll(`Teilen an die App mit gleichem Namen: kommt als „b (2).txt“ dazu, alles Alte unverändert (${e.dateien.length})`, e.dateien.length === 6 && !verloren(d, e).length && e.dateien.some((x) => x.pfad === "b (2).txt"), verloren(d, e).join(" · "));
  // Übergabe nach dem Neuladen: jede Datei mit IHREM Inhalt; das im Ordner überschriebene Original fehlt (benannt), statt vertauscht zu werden
  await p.reload(); await p.waitForTimeout(1200); await fertigUndZurAkte(p); await p.locator("[data-uebergeben]").first().click(); await p.waitForFunction(() => window.__paket, null, { timeout: FRIST }).catch(() => {});
  const x = await p.evaluate(() => window.__paket) || { dateien: {}, fehlen: [] };
  const falsch = Object.entries(x.dateien).filter(([pf, t]) => { const v = e.dateien.find((q) => q.pfad === pf)?.volltext || ""; return v.replace(/\s+/g, " ").trim() !== t.replace(/\s+/g, " ").trim(); });
  soll(`Übergabe nach dem Neuladen: 5 Dateien aus zwei Ordnern und geteilt, jede mit ihrem Inhalt, keine vertauscht (${Object.keys(x.dateien).join(", ")})`, Object.keys(x.dateien).length === 5 && !falsch.length, `vertauscht: ${falsch.map(([n]) => n).join(", ")}`);
  soll(`das überschriebene Original „a.txt“ ist als fehlend gemeldet (Prüfsumme ${String(x.fehlen[0]).slice(0, 8)}…)`, x.fehlen.length === 1 && x.fehlen[0] === e.dateien.find((d) => d.pfad === "a.txt")?.sha256);
  await k.close();
}

async function teilP() {
  const soll = melder("P Ordner am PC"); const k = await browser.newContext({ viewport: { width: 1280, height: 900 } }); await k.addInitScript(start); const p = await seite(k, soll);
  await p.goto(basis + "#ordner"); await p.waitForSelector("[data-ablage]");
  const ordner = (dateien, kaputt) => p.evaluate(async ([dateien, kaputt]) => { const w = await navigator.storage.getDirectory(), o = await w.getDirectoryHandle("Papiere", { create: true });
    for (const [n, t] of dateien) { const s = await (await o.getFileHandle(n, { create: true })).createWritable(); await s.write(t); await s.close(); }
    if (kaputt) { const alt = File.prototype.arrayBuffer; File.prototype.arrayBuffer = function () { return this.name === kaputt ? Promise.reject(new Error("gerade nicht lesbar")) : alt.call(this); }; }
    window.showDirectoryPicker = async () => o; }, [dateien, kaputt]);
  await ordner([["x.txt", "Erfundener Brief X eins"], ["y.txt", "Erfundener Brief Y"]]); await p.locator("[data-ablage]").click(); const a = await bis(p, (s) => s.dateien.length >= 2);
  await ordner([["x.txt", "Erfundener Brief X ZWEI, länger als vorher"]]); await p.locator("[data-ablage]").click(); const b = await bis(p, (s) => s.dateien.length >= 3, G ? 4000 : FRIST);
  soll(`geänderte Datei: „x (2).txt“ dazu, „x.txt“ bleibt mit altem Text (${b.dateien.map((d) => d.pfad).join(", ")})`, b.dateien.length === 3 && !verloren(a, b).length && b.dateien.some((d) => d.pfad === "x (2).txt"), verloren(a, b).join(" · "));
  await ordner([], "y.txt"); await p.locator("[data-ablage]").click(); await p.waitForTimeout(2500); const c = await lesen(p);
  soll(`„y.txt“ jetzt nicht lesbar: der gelesene Eintrag bleibt (${c.dateien.length})`, c.dateien.length === b.dateien.length && !verloren(b, c).length, verloren(b, c).join(" · "));
  await k.close();
}

async function teilA() {
  const soll = melder("A Arbeitsordner nicht erreichbar");
  const g = geraet({ Karte: {}, Scans: { "s.txt": "Notiz im Ordner Scans", "_Organizer-Arbeit/Brief 1.pdf": Buffer.from("%PDF-1.4 erfundener Brief 1") } }, {});
  const k = await app(g, false), p = await seite(k, soll);
  await p.goto(basis + "#einstellungen"); g.wahl.push("Karte"); await p.locator("[data-arbeit-waehlen]").first().click(); await p.waitForSelector("[data-arbeit-pfad]");
  await p.evaluate(() => { localStorage.setItem("do-arbeitsablage-v1", JSON.stringify({ "Stapel/Brief 1.pdf": { name: "Brief 1.pdf", quelle: "Scans", art: "nativ", merkId: "id-Scans", groesse: 28 } })); });
  await p.evaluate(() => { location.hash = "ordner"; }); await p.locator("[data-dateien-eingabe]").setInputFiles(["eins", "zwei"].map((n) => ({ name: `${n}.txt`, mimeType: "text/plain", buffer: Buffer.from(`Erfundene Notiz ${n}`) })));
  const gemerkt = () => Object.entries(g.ordner.Karte).filter(([n]) => /liste-/.test(n)).flatMap(([, b]) => JSON.parse(String(b)));
  // Der Stand steht erst, wenn stand.json ihn nennt UND nichts mehr im Notstand der App liegt. Nur auf die Liste gewartet (bis 26.12.2026), ging die Probe manchmal mitten im
  // Speichern weg; die App spielte danach ihren eigenen, halb geschriebenen Stand ein, und der von Hand dazugelegte Brief fehlte (CI 25.12. rot, mit STAU nachgestellt).
  const standSteht = () => { const n = Object.keys(g.ordner.Karte).find((x) => /stand\.json$/.test(x)); return !!n && JSON.parse(String(g.ordner.Karte[n])).anzahl === gemerkt().length; };
  const notstandLeer = () => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizerNotstand1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").count(); q.onsuccess = () => { r.result.close(); ok(q.result === 0); }; }; r.onerror = () => ok(false); }));
  for (let i = 0; i < 120 && !(gemerkt().length >= 2 && standSteht() && (G || await notstandLeer())); i++) await p.waitForTimeout(250);
  // den Brief aus dem Arbeitsordner in den gespeicherten Stand legen (wie nach einem Lauf)
  const ln = Object.keys(g.ordner.Karte).find((n) => /liste-/.test(n)), liste = gemerkt(); await p.goto(`${ORIGIN}/leer.html`);
  liste.push({ pfad: "Stapel/Brief 1.pdf", name: "Brief 1.pdf", groesse: 28, geaendert: 0, stufe: 1, felder: {}, sha256: "b1".repeat(32), volltext: "Erfundener getrennter Brief 1", textQuelle: "ocr" }); g.ordner.Karte[ln] = Buffer.from(JSON.stringify(liste));
  const kv = await lesen(p); soll(`Ausgangslage: Liste im Arbeitsordner (3), 2 Gerätekopien, 1 Brief in „_Organizer-Arbeit“`, gemerkt().length === 3 && Object.keys(kv.kopien).length === 2);
  g.weg.add("Karte"); g.geteilt.push([["Geteilt.txt", "Erfundene geteilte Notiz"]]);
  await p.goto(basis + "#ordner"); await p.waitForSelector("[data-arbeit-fehlt-leiste]"); await p.waitForTimeout(1500);
  const da = async () => { const s = await lesen(p); return Object.keys(kv.kopien).every((n) => s.kopien[n] === kv.kopien[n]) && !!g.ordner.Scans["_Organizer-Arbeit/Brief 1.pdf"] && !g.entfernt.length && gemerkt().length === 3; };
  soll("Start ohne Arbeitsordner: Gerätekopien, Brief und gespeicherte Liste bleiben", await da(), `entfernt: ${g.entfernt.join(", ")}`);
  await p.locator("[data-dateien-eingabe]").setInputFiles([{ name: "neu.txt", mimeType: "text/plain", buffer: Buffer.from("Erfundene neue Notiz") }]); await p.waitForTimeout(1500);
  const m = (await p.locator("[data-meldung]").allInnerTexts()).join(" ");
  soll(`Hinzufügen wird abgelehnt und sagt warum („${m.slice(0, 70)}…“)`, /nicht hinzugefügt/.test(m) && /nicht erreichbar/.test(m));
  soll("Geteiltes bleibt liegen, bis gespeichert werden kann", g.geteilt.length === 1);
  await p.reload(); await p.waitForSelector("[data-arbeit-fehlt-leiste]"); await p.waitForTimeout(1200);
  soll("auch nach dem zweiten Start ohne Arbeitsordner ist alles noch da", await da(), `entfernt: ${g.entfernt.join(", ")}`);
  g.weg.clear(); await p.reload(); for (let i = 0; i < 50 && gemerkt().length < 4; i++) await p.waitForTimeout(250);
  const l = gemerkt().map((d) => d.pfad); soll(`Arbeitsordner wieder da: ganze Liste und das Geteilte (${l.join(", ")})`, ["eins.txt", "zwei.txt", "Stapel/Brief 1.pdf", "Geteilt.txt"].every((n) => l.includes(n)) && !!g.ordner.Scans["_Organizer-Arbeit/Brief 1.pdf"]);
  // Speicher wieder weg, inzwischen ein anderer Arbeitsordner mit einer neuen Datei; dann neu gestartet: nichts vom alten Stand wird weggeräumt
  const vier = gemerkt().map((d) => d.pfad), k4 = (await lesen(p)).kopien; g.ordner.Andere = {}; g.ordner.Kaputt = { "Datei-Organizer-Arbeit/stand.json": Buffer.from(JSON.stringify({ fassung: 1, ordnerName: "Alt", quelle: "nativ", stufe: 1, verlauf: [], regeln: [], zeit: "2026-01-01", teile: 1, anzahl: 400 })) };
  const kaputt = String(g.ordner.Kaputt["Datei-Organizer-Arbeit/stand.json"]);
  const waehle = async (n) => { await p.evaluate(() => { location.hash = "einstellungen"; }); g.wahl.push(n); await p.locator("[data-arbeit-waehlen]").first().click(); await p.waitForTimeout(2000); };
  g.weg.add("Karte"); await p.reload(); await p.waitForSelector("[data-arbeit-fehlt-leiste]"); await waehle("Andere");
  await p.evaluate(() => { location.hash = "ordner"; }); await p.locator("[data-dateien-eingabe]").setInputFiles([{ name: "eins.txt", mimeType: "text/plain", buffer: Buffer.from("Gleicher Name, anderer Inhalt") }]); await p.waitForTimeout(2000);
  await p.reload(); await p.waitForTimeout(2500);
  const s5 = await lesen(p); soll("anderer Arbeitsordner, gleichnamige neue Datei, neu gestartet: Kopien und Brief der alten Liste bleiben", Object.keys(k4).length >= 3 && Object.keys(k4).every((n) => s5.kopien[n] === k4[n]) && !g.entfernt.length && gemerkt().length === 4, `Kopien: ${Object.keys(s5.kopien).join(", ")} · entfernt: ${g.entfernt.join(", ")}`);
  await p.evaluate(() => { location.hash = "ordner"; }); await p.locator("[data-kopien-freigeben]").first().click(); await p.waitForTimeout(1000);
  const s7 = await lesen(p); soll("„Freigeben“ nimmt die Kopien der alten Liste nicht weg", Object.keys(k4).every((n) => s7.kopien[n] === k4[n]));
  await waehle("Kaputt"); soll("Arbeitsordner mit nicht lesbarer Liste gewählt: dort wird nichts überschrieben", String(g.ordner.Kaputt["Datei-Organizer-Arbeit/stand.json"]) === kaputt && Object.keys(g.ordner.Kaputt).length === 1);
  g.weg.clear(); await waehle("Karte"); await p.waitForTimeout(1500); const l6 = gemerkt(); // die alte Karte wieder gewählt, während hier schon eine Liste steht
  soll(`alter Arbeitsordner wieder gewählt: beide Listen zusammen, nichts überschrieben (${l6.map((d) => d.pfad).join(", ")})`, l6.length === 5 && vier.every((n) => l6.some((d) => d.pfad === n || d.pfad === n.replace(".", " (2)."))) && l6.some((d) => /anderer Inhalt/.test(d.volltext || "")) && l6.some((d) => /Notiz eins/.test(d.volltext || "")));
  await k.close();
}

const ab = Date.now();
await Promise.all([teilS, teilO, teilP, teilA].map((f) => f().catch((e) => { const t = Object.keys(teile).find((n) => n[0] === f.name.at(-1)); teile[t].rot++; teile[t].zeilen.push(`  ✗ ROT: Abbruch – ${String(e.message || e).split("\n")[0]}`); })));
await browser.close(); server.close();
let gruen = 0, rot = 0; for (const [n, t] of Object.entries(teile)) { console.log(n); for (const z of t.zeilen) console.log(z); gruen += t.gruen; rot += t.rot; }
if (G) { const ohne = Object.entries(teile).filter(([, t]) => !t.rot).map(([n]) => n); console.log(`Gegenprobe: ${rot} ROT${ohne.length ? ` – OHNE Rot: ${ohne.join(", ")}` : ", jeder Teil rot"}`); process.exit(ohne.length ? 0 : 1); }
console.log(`Wege dazu: ${gruen} grün · ${rot} ROT (${Math.round((Date.now() - ab) / 1000)} s)`); process.exit(rot ? 1 : 0);
