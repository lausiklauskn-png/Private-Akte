// Probe 0.4.52 (HS5 22.12.2026): Schutz vor Verlust. Nur erfundene Daten; die Karte (Ordner der App) ist in Node nachgestellt.
//  A  App endet mitten im Speichern: das Letzte liegt sofort im App-Speicher und ist beim nächsten Start wieder da.
//  B  Zwei Speicherläufe überholen sich nicht: der neueste Stand steht zuletzt auf der Karte.
//  C  „In den Tresor umziehen“ auf derselben Karte: danach wird in den neuen Ordner geschrieben, der alte bleibt, wie er war.
//  D  App-Speicher voll: die App sagt es, statt still zu verlieren.
//  E  Angefangene Eingaben (Stift, erkannter Text) überstehen einen Seitenwechsel; „Abbrechen“ verwirft sie.
//  F  Im alten Ordner derselben Karte steht mehr als hier: die App bietet es an, legt nur auf Tipp dazu und fragt einmal.
//  R  Rechnung: halb geschriebener Stand, Stand eines anderen Geräts.
//   node tests/verlust-probe.mjs                      → grün
//   node tests/verlust-probe.mjs --app <alter Stand>  → Gegenprobe: jeder Teil A–F muss ROT werden (exit 1)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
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
const basis = `http://127.0.0.1:${server.address().port}/app/`;
const teile = {};
const melder = (t) => { teile[t] = { gruen: 0, rot: 0, zeilen: [] }; return (name, bed, mehr = "") => { teile[t][bed ? "gruen" : "rot"]++; teile[t].zeilen.push(bed ? `  ✓ ${name}` : `  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); }; };
const browser = await chromium.launch();
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function bis(f, ms = 9000) { for (const ab = Date.now(); Date.now() - ab < ms;) { if (await f()) return true; await warte(100); } return false; }

function karte() {
  const st = { dateien: {}, platz: { pfad: "Datei-Organizer-Arbeit", ort: "frei" }, offen: {}, nr: 0, vorFertig: null };
  st.rufen = async (op, a = {}) => {
    const F = (code) => { throw Object.assign(new Error(code), { code }); };
    switch (op) {
      case "waehlen": case "wieder": return { token: "Karte", name: "Karte", id: "id-Karte" };
      case "gemerkt": return { ordner: [{ id: "id-Karte", name: "Karte", da: true }] };
      case "liste": { const v = a.pfad ? `${a.pfad}/` : ""; return { eintraege: Object.entries(st.dateien).filter(([n]) => n.startsWith(v) && !n.slice(v.length).includes("/")).map(([n, b]) => ({ name: n.slice(v.length), art: "datei", groesse: b.length, geaendert: 1765000000000 })) }; }
      case "lesen": { const b = st.dateien[a.pfad]; if (!b) F("DO_NICHT_GEFUNDEN"); return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
      case "arbeitsordner": return { ...st.platz, neu: true };
      case "beginn": { const id = `w${++st.nr}`; st.offen[id] = { pfad: a.pfad, t: [] }; return { id }; }
      case "anhaengen": st.offen[a.id].t.push(Buffer.from(a.data, "base64")); return { size: 0 };
      case "fertig": { const x = st.offen[a.id], b = Buffer.concat(x.t); if (st.vorFertig) await st.vorFertig(x.pfad); st.dateien[x.pfad] = b; const h = await crypto.subtle.digest("SHA-256", b); return { size: b.length, sha256: Buffer.from(h).toString("hex") }; }
    }
    F("DO_UNBEKANNT");
  };
  /** Pfade, wie sie ein Neustart lesen würde */
  st.liste = (ordner = "Datei-Organizer-Arbeit") => { const s = st.dateien[`${ordner}/stand.json`]; if (!s) return []; const { teile: n } = JSON.parse(s); return Array.from({ length: n }, (_, i) => JSON.parse(st.dateien[`${ordner}/liste-${String(i + 1).padStart(4, "0")}.json`])).flat().map((d) => d.pfad); };
  return st;
}
const ANBINDEN = () => { const r = (op) => (a) => window.__ff(op, a || {});
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: { ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"), arbeitsordner: r("arbeitsordner"), dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig") } } }; };
async function umgebung(g, soll) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  if (g) { await k.exposeBinding("__ff", (_q, op, a) => g.rufen(op, a)); await k.addInitScript(ANBINDEN); }
  await k.addInitScript(() => { try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); if (localStorage.getItem("do-einst-offen-v1") === null) localStorage.setItem("do-einst-offen-v1", "arbeit"); } catch { /* */ } });
  const auf = async (hash) => { const p = await k.newPage(); p.setDefaultTimeout(9000); p.on("dialog", (d) => void d.accept()); p.on("pageerror", (e) => soll(`Fehler in der Seite: ${String(e).slice(0, 160)}`, false)); await p.goto(basis + hash); return p; };
  return { k, auf };
}
const dazu = async (p, ...namen) => { await p.evaluate(() => { location.hash = "ordner"; }); await p.locator("[data-dateien-eingabe]").setInputFiles(namen.map((n) => ({ name: `${n}.txt`, mimeType: "text/plain", buffer: Buffer.from(`Erfundene Notiz ${n}`) }))); await p.locator("[data-ordner-name]", { hasText: namen.at(-1) }).first().waitFor(); };
async function mitKarte(p, g) { await p.locator("[data-arbeit-waehlen]").first().click(); await p.waitForSelector("[data-arbeit-pfad]"); await dazu(p, "eins", "zwei"); return bis(() => g.liste().length === 2); }

async function teilA() {
  const soll = melder("A App endet mitten im Speichern"), g = karte(), { k, auf } = await umgebung(g, soll);
  let p = await auf("#einstellungen"); soll("Ausgangslage: zwei Dateien auf der Karte", await mitKarte(p, g));
  await dazu(p, "drei"); await warte(300); await p.close(); // vor der Ruhezeit von 1,5 s
  soll("die Karte kennt die dritte Datei noch nicht", g.liste().length === 2, g.liste().join(", "));
  p = await auf("#ordner"); const da = await bis(() => g.liste().includes("drei.txt"), G ? 4000 : 9000);
  soll(`nach dem Neustart sind alle drei da (${g.liste().join(", ")})`, da && g.liste().length === 3);
  soll("die App sagt, dass sie etwas wiederhergestellt hat", /wiederhergestellt/.test((await p.locator("[data-meldung]").allInnerTexts()).join(" ")));
  // jetzt bricht sie zwischen Liste und stand.json ab
  g.vorFertig = (pf) => (pf.endsWith("stand.json") ? new Promise(() => {}) : null);
  await dazu(p, "vier"); await warte(2600); await p.close(); g.vorFertig = null;
  p = await auf("#ordner"); await warte(2600);
  soll(`halb geschrieben, neu gestartet: vier Dateien, keine doppelt (${g.liste().join(", ")})`, g.liste().length === 4 && new Set(g.liste()).size === 4);
  const rest = await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizerNotstand1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").count(); q.onsuccess = () => ok(q.result); }; }));
  soll("steht alles auf der Karte, bleibt nichts im App-Speicher liegen", rest === 0, `${rest} Einträge`);
  await k.close();
}
async function teilB() {
  const soll = melder("B Speicherläufe überholen sich nicht"), g = karte(), { k, auf } = await umgebung(g, soll), p = await auf("#einstellungen");
  soll("Ausgangslage", await mitKarte(p, g));
  let erst = true; g.vorFertig = (pf) => { if (erst && pf.endsWith("liste-0001.json")) { erst = false; return warte(4500); } return null; }; // die Karte hängt beim ersten Schreiben
  await dazu(p, "drei"); await warte(1900); await dazu(p, "vier"); await warte(G ? 7000 : 5500);
  soll(`der neueste Stand liegt auf der Karte (${g.liste().join(", ")})`, await bis(() => g.liste().length === 4, 2500));
  await k.close();
}
async function teilC() {
  const soll = melder("C Umzug auf derselben Karte"), g = karte(), { k, auf } = await umgebung(g, soll), p = await auf("#einstellungen");
  soll("Ausgangslage im alten Ordner", await mitKarte(p, g));
  const NEU = "Family_Projekt_de/Datei-Organizer-Arbeit"; g.platz = { pfad: NEU, ort: "tresor" };
  await p.evaluate(() => { location.hash = "einstellungen"; }); await p.locator("[data-arbeit-umziehen]").first().click(); soll("umgezogen", await bis(() => g.liste(NEU).length === 2)); await warte(500);
  await dazu(p, "drei"); await warte(2600);
  soll(`Neues steht im neuen Ordner (${g.liste(NEU).join(", ")})`, g.liste(NEU).includes("drei.txt")); soll("der alte Ordner bleibt, wie er war", g.liste().length === 2, g.liste().join(", "));
  await k.close();
}
/** Stand, wie ihn 0.4.50 hinterließ: im alten Ordner steht eine Datei mehr. */
async function teilF() {
  const soll = melder("F Zurückholen aus dem alten Ordner"), g = karte(), { k, auf } = await umgebung(g, soll); let p = await auf("#einstellungen"); const NEU = "Family_Projekt_de/Datei-Organizer-Arbeit";
  soll("Ausgangslage", await mitKarte(p, g)); await dazu(p, "drei"); soll("drei Dateien im alten Ordner", await bis(() => g.liste().length === 3));
  await p.goto("about:blank"); // neuer Ordner ohne „drei“ und mit einer eigenen Datei „vier“
  const st = JSON.parse(g.dateien["Datei-Organizer-Arbeit/stand.json"]), l = JSON.parse(g.dateien["Datei-Organizer-Arbeit/liste-0001.json"]); const vier = { ...l[0], pfad: "vier.txt", name: "vier.txt", sha256: "4".repeat(64), volltext: "Erfundene Notiz vier" };
  g.dateien[`${NEU}/liste-0001.json`] = Buffer.from(JSON.stringify([...l.filter((d) => d.pfad !== "drei.txt"), vier])); g.dateien[`${NEU}/stand.json`] = Buffer.from(JSON.stringify({ ...st, anzahl: 3 })); const alt = String(g.dateien["Datei-Organizer-Arbeit/stand.json"]);
  await p.close(); await k.addInitScript((pf) => { const a = JSON.parse(localStorage.getItem("do_arbeitsordner_v1") || "null"); if (a) localStorage.setItem("do_arbeitsordner_v1", JSON.stringify({ ...a, pfad: pf, ort: "tresor" })); }, NEU);
  p = await auf("#ordner"); const z = p.locator("[data-alter-ordner]"); await z.waitFor(); const t = await z.innerText(); soll(`die App nennt, was fehlt („${t.slice(0, 95)}…“), und legt nichts von selbst dazu`, /1 Datei/.test(t) && !g.liste(NEU).includes("drei.txt"));
  await p.locator("[data-alter-ordner-ja]").click(); soll("„Dazulegen“: „drei“ ist da, „vier“ bleibt, nichts doppelt", await bis(() => g.liste(NEU).length === 4 && ["eins", "zwei", "drei", "vier"].every((n) => g.liste(NEU).includes(`${n}.txt`))), g.liste(NEU).join(", "));
  soll("der alte Ordner ist unverändert", String(g.dateien["Datei-Organizer-Arbeit/stand.json"]) === alt && g.liste().length === 3); await warte(500); await p.reload(); await warte(2500); soll("danach fragt sie nicht mehr", (await z.count()) === 0);
  await k.close();
}
async function teilD() {
  const soll = melder("D App-Speicher voll"), { k, auf } = await umgebung(null, soll), p = await auf("#ordner"); await p.waitForSelector("[data-ablage]");
  await p.evaluate(() => { const alt = window.__put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (w, s) { if (s === "zustand") throw new DOMException("voll", "QuotaExceededError"); return alt.apply(this, arguments); }; });
  await dazu(p, "eins"); await warte(1200);
  const m = (await p.locator("[data-speicher-voll]").allInnerTexts()).join(" "); soll(`bleibende Zeile statt Stille („${m.slice(0, 60)}…“)`, /nicht speichern/.test(m));
  await p.evaluate(() => { IDBObjectStore.prototype.put = window.__put; }); await dazu(p, "zwei"); await warte(1200); soll("geht das Speichern wieder, verschwindet sie", (await p.locator("[data-speicher-voll]").count()) === 0 && m !== "");
  await k.close();
}
async function teilE() {
  const soll = melder("E Angefangene Eingaben"), { k, auf } = await umgebung(null, soll), p = await auf("#ordner"); await dazu(p, "eins");
  const finden = async () => { await p.evaluate(() => { location.hash = "finden"; }); await p.locator('[data-stift]').first().waitFor(); };
  await finden(); await p.locator("[data-stift]").first().click(); await p.locator("[data-name-eingabe]").fill("Halb getippter Na");
  await p.evaluate(() => { location.hash = "hilfe"; }); await p.locator("[data-name-eingabe]").waitFor({ state: "detached" }); await finden();
  if (!(await p.locator("[data-name-eingabe]").count())) await p.locator("[data-stift]").first().click();
  const w = await p.locator("[data-name-eingabe]").inputValue(); soll(`der getippte Name steht nach dem Seitenwechsel noch da („${w}“)`, w === "Halb getippter Na");
  await p.locator("[data-feld-aendern] button", { hasText: "Abbrechen" }).click(); await p.locator("[data-stift]").first().click();
  const w2 = await p.locator("[data-name-eingabe]").inputValue(); soll(`„Abbrechen“ verwirft ihn („${w2}“)`, w2 !== "Halb getippter Na");
  await k.close();
}
async function teilR() {
  const soll = melder("R Rechnung"); const { notstandEinspielen } = await import("../src/notstand.ts");
  const d = (pfad, t = "") => ({ pfad, name: pfad, groesse: 1, geaendert: 0, stufe: 0, felder: {}, volltext: t || pfad, sha256: `${pfad}${t}` });
  const kopf = { basis: ["Z1", "Z2"], entfernt: ["a"], stufe: 2, ordnerName: "X", quelle: "nativ", verlauf: [1], regeln: [] };
  const st = { zeit: "Z1", stufe: 1, ordnerName: "X", quelle: "nativ", verlauf: [], regeln: [], dateien: [d("neu"), d("a"), d("b"), d("b")] };
  const r = notstandEinspielen(st, { kopf, dateien: [d("neu"), d("c"), d("b", "geändert")] }).st;
  soll("halb geschriebener Stand: Entferntes weg, Geändertes neu, nichts doppelt, nichts verloren", r.dateien.map((x) => x.pfad).sort().join() === "b,c,neu" && r.dateien.find((x) => x.pfad === "b").volltext === "geändert" && r.stufe === 2 && r.verlauf.length === 1);
  const f = notstandEinspielen({ ...st, zeit: "anderes Gerät", dateien: [d("b", "dort bearbeitet")] }, { kopf, dateien: [d("c"), d("b", "hier geändert")] });
  soll("anderes Gerät hat geschrieben: dort Bearbeitetes bleibt, Neues kommt dazu, der Rest wird gezählt", f.st.dateien.length === 2 && f.st.dateien[0].volltext === "dort bearbeitet" && f.st.dateien[1].pfad === "c" && f.eingespielt.nicht === 1 && f.st.stufe === 1);
}

const laeufe = { A: teilA, B: teilB, C: teilC, D: teilD, E: teilE, F: teilF, ...(G ? {} : { R: teilR }) };
await Promise.all(Object.entries(laeufe).map(async ([n, f]) => { try { await f(); } catch (e) { const t = Object.keys(teile).find((x) => x.startsWith(n)); teile[t].rot++; teile[t].zeilen.push(`  ✗ ROT: abgebrochen – ${String(e.message || e).split("\n")[0]}`); } }));
await browser.close(); server.close();
let rot = 0; for (const [t, x] of Object.entries(teile).sort()) { console.log(`${t}: ${x.gruen} grün, ${x.rot} rot`); x.zeilen.forEach((z) => console.log(z)); rot += x.rot; }
if (G) { const heil = Object.entries(teile).filter(([, x]) => !x.rot).map(([t]) => t); console.log(heil.length ? `Gegenprobe FEHLT in: ${heil.join(", ")}` : `Gegenprobe ROT in jedem Teil (${rot})`); process.exit(heil.length ? 2 : 1); }
console.log(rot ? `ROT: ${rot}` : "Verlust-Probe grün"); process.exit(rot ? 1 : 0);
