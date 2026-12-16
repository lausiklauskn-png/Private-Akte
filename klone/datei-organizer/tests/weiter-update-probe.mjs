// Probe „Weitermachen nach dem Update“ (2.28.121, HS2 Block C10; Klaus' Gerätetest FA 2.28.120: ein angefangenes Einlesen aus der 119 –
// „Weitermachen“ wirkte wie „nichts“, danach las der Ordner von vorn). Ablauf wie am Gerät: die ALTE Fassung (3231e03, = Organizer in FA 2.28.120)
// liest einen Teil und hält an; dann kommt die neue Fassung (Update, gleicher Ursprung, gleicher Speicher) und macht weiter.
// Der Ordner der App (FamilyFolders) ist in Node nachgestellt und zählt jeden Lesezugriff je Datei. Nur erfundene Dateien.
//   node tests/weiter-update-probe.mjs [--alt <Wurzel der alten Fassung>]          → grün (Vorgabe: git archive 3231e03)
//   node tests/weiter-update-probe.mjs --wurzel <Stand vor C> [--alt …]              → Gegenprobe: muss ROT werden
import { createServer } from "node:http";
import { readFile, stat, readdir, mkdtemp } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { tmpdir } from "node:os";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const arg = (n) => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : "";
const NEU = arg("--wurzel") || HIER, GEGEN = !!arg("--wurzel");
let ALT = arg("--alt");
if (!ALT) { ALT = await mkdtemp(join(tmpdir(), "do-alt-")); execSync(`git -C "${HIER}" fetch -q --depth 1 origin 3231e030ed1cce4d3ae634db6596302ebb7996d6 2>/dev/null || true; git -C "${HIER}" archive 3231e030ed1cce4d3ae634db6596302ebb7996d6 app testdaten | tar -x -C "${ALT}"`); }
let WURZEL = ALT;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".traineddata": "application/octet-stream", ".gz": "application/gzip" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0; const roteNamen = [];
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; roteNamen.push(name); console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };

// ---------- erfundene Stapel: je zwei Testbriefe ----------
const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
const { PDFDocument } = lib;
async function pdfsIn(d) { const aus = []; for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) aus.push(...await pdfsIn(p)); else if (/\.pdf$/i.test(e.name)) aus.push(p); } return aus; }
const briefe = [];
for (const f of (await pdfsIn(join(HIER, "testdaten/Eingang"))).sort()) { try { const d = await PDFDocument.load(readFileSync(f)); if (d.getPageCount() === 1) briefe.push(d); } catch { /* auslassen */ } }
const N = 60, ordnerDateien = new Map();
for (let i = 0; i < N; i++) { const d = await PDFDocument.create(); for (let k = 0; k < 2; k++) { const [s] = await d.copyPages(briefe[(i * 2 + k * 5) % briefe.length], [0]); d.addPage(s); } d.setTitle(`Stapel ${i}`); ordnerDateien.set(`Scan_${String(i + 1).padStart(3, "0")}.pdf`, Buffer.from(await d.save())); }

function ordner(o = {}) {
  const st = { arbeit: new Map(), offen: new Map(), id: 0, lesen: new Map(), phase: "vorher", wiederFehlt: false };
  const zaehle = (p) => { const k = `${st.phase}|${p}`; st.lesen.set(k, (st.lesen.get(k) || 0) + 1); };
  const fehler = (c) => { const e = new Error(c); e.code = c; throw e; };
  return { st, async rufen(op, a = {}) {
    switch (op) {
      case "waehlen": return { token: "t", name: "Scans", id: "g1" };
      case "gemerkt": return { ordner: [{ id: "g1", name: "Scans", da: true }] };
      case "wieder": if (st.wiederFehlt) fehler("DO_FREIGABE_FEHLT"); return { token: "t", name: "Scans" };
      case "liste": if (a.pfad === "_Organizer-Arbeit") return { eintraege: [...st.arbeit].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1 })) };
        if (a.pfad) return { eintraege: [] };
        return { eintraege: [...[...ordnerDateien].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1765000000000 })), ...(st.arbeit.size ? [{ name: "_Organizer-Arbeit", art: "ordner", groesse: 0 }] : [])] };
      case "lesen": { const p = String(a.pfad); const b = p.startsWith("_Organizer-Arbeit/") ? st.arbeit.get(p.slice(18)) : ordnerDateien.get(p); if (!b) fehler("DO_NICHT_GEFUNDEN"); if (a.offset === 0 && !p.startsWith("_Organizer-Arbeit/")) zaehle(p); return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
      case "beginn": { const n = String(a.pfad).slice(18); if (st.arbeit.has(n)) fehler("TRESOR_DATEI_DA"); const id = `w${++st.id}`; st.offen.set(id, { n, t: [] }); return { id }; }
      case "anhaengen": { st.offen.get(a.id).t.push(Buffer.from(a.data, "base64")); return { size: 0 }; }
      case "fertig": { const w = st.offen.get(a.id); const b = Buffer.concat(w.t); st.arbeit.set(w.n, b); st.offen.delete(a.id); return { size: b.length, sha256: "" }; }
      case "entfernen": { st.arbeit.delete(String(a.pfad).slice(18)); return { ok: true }; }
    }
    fehler("DO_UNBEKANNT");
  } };
}
const ANBINDEN = () => {
  const r = (op) => (a) => window.__ff(op, a);
  window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }) };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: {
    ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"),
    dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig"), arbeitEntfernen: r("entfernen"),
  } } };
};
/** In der ALTEN Fassung: Ordner wählen, im Stapel-Fenster schließen (alles ungetrennt einlesen), nach ein paar Dateien „Anhalten“. */
async function altAnfangen(p, o) {
  WURZEL = ALT; await p.goto(basis + "#ordner");
  await p.locator("[data-ablage]").click();
  await p.waitForSelector("[data-stapel-schliessen]", { timeout: 60000 }).catch(() => {});
  o.st.phase = "einlesen"; // ab hier zählt das Einlesen (das Holen im Stapel-Fenster davor öffnet jede Datei schon einmal)
  await p.locator("[data-stapel-schliessen]").click().catch(() => {});
  await p.waitForFunction(() => Number(document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow") || 0) >= 8, null, { timeout: 120000 }).catch(() => {});
  await p.locator("[data-anhalten]").click().catch(() => {});
  await p.waitForSelector("[data-angefangen]", { timeout: 60000 }).catch(() => {});
  return Number(((await p.locator("[data-angefangen]").innerText().catch(() => "")).match(/(\d+) von \d+/) || [])[1] || 0);
}

const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) {
  if (!FOTOS) return;
  for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(300);
    await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); }
  await p.setViewportSize({ width: 1280, height: 860 });
}
const browser = await chromium.launch();
try {
  for (const fall of ["Freigabe da", "Freigabe weg"]) {
    console.log(`Stand aus der Vorversion + Update → Weitermachen (${fall})`);
    const o = ordner();
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.exposeBinding("__ff", (_q, op, a) => o.rufen(op, a)); await ctx.addInitScript(ANBINDEN);
    const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("dialog", (d) => void d.accept());
    const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
    const k = await altAnfangen(p, o);
    const vorher = new Set([...o.st.lesen.keys()].filter((x) => x.startsWith("einlesen|")).map((x) => x.split("|")[1]));
    soll(`Alte Fassung: Einlesen angefangen (${k} von ${N + 0} gelesen)`, k > 0 && k < N);
    // Update: neue Fassung, gleicher Speicher
    o.st.phase = "nachher"; o.st.wiederFehlt = fall === "Freigabe weg"; WURZEL = NEU;
    await p.reload(); await p.waitForSelector("[data-angefangen]", { timeout: 15000 }).catch(() => {});
    const kasten = await p.locator("[data-angefangen]").innerText().catch(() => "");
    if (fall === "Freigabe da") await foto(p, "c1-angefangen-ein-weg", "[data-angefangen]");
    soll("Nach dem Update: Kasten „Einlesen angefangen“ mit genau einem Weg weiter (kein zweites „Weitermachen“)", /Einlesen angefangen/.test(kasten) && await p.locator("[data-angefangen] [data-nachtlauf-starten]").count() === 1 && await p.locator("[data-angefangen] [data-weitermachen]").count() === 0);
    await p.locator("[data-angefangen] [data-nachtlauf-starten]").click().catch(() => {});
    if (fall === "Freigabe weg") {
      await p.waitForSelector("[data-ordner-neu-waehlen]", { timeout: 15000 }).catch(() => {});
      await foto(p, "c3-ordner-neu-waehlen", "[data-ordner-neu-waehlen]");
      const b = p.locator("[data-ordner-neu-waehlen]"), t = await b.innerText().catch(() => "");
      const farbe = await b.evaluate((e) => getComputedStyle(e).backgroundColor).catch(() => "");
      soll(`Ordner nicht erreichbar: sichtbarer roter Knopf „„Scans“ neu wählen?“ („${t}“)`, /„Scans“ neu wählen\?/.test(t) && farbe === "rgb(180, 35, 24)");
      o.st.wiederFehlt = false; await b.click().catch(() => {});
    }
    if (fall === "Freigabe da") { // C11: während des Laufs Ordnerwahl, Chip und Stapel-Fenster gesperrt, mit Grund
      await p.waitForSelector('[data-nachtlauf="laeuft"]', { timeout: 30000 }).catch(() => {});
      await foto(p, "c2-lauf-eine-zeile", '[data-nachtlauf="laeuft"]');
      const sp = await p.evaluate(() => ["[data-ablage]", "[data-ordner-wieder]", "[data-stapel-oeffnen]", "[data-ordner-hochladen]"].map((x) => { const e = document.querySelector(x); return e ? `${e.disabled || e.getAttribute("aria-disabled") === "true" ? "zu" : "OFFEN"}:${/Anhalten/.test(e.title) ? "grund" : "-"}` : "fehlt"; }));
      soll(`Während des Laufs: Ablage, Chip, Stapel prüfen, Ordner hochladen gesperrt, mit Grund (${sp.join(" ")})`, sp.every((x) => x === "zu:grund" || x === "fehlt") && sp.filter((x) => x === "zu:grund").length >= 3);
    }
    await p.waitForSelector('[data-nachtlauf="fertig"]', { timeout: GEGEN ? 90000 : 600000 }).catch(() => {});
    if (fall === "Freigabe da") await foto(p, "c4-ergebnis-pruefen", '[data-nachtlauf="fertig"]');
    if (fall === "Freigabe da") soll("Ergebnis mit Hauptknopf „Prüfen ›“", await p.locator('[data-nachtlauf="fertig"] [data-nacht-weiter-pruefen].haupt').count() === 1);
    const erg = await p.locator("[data-nachtlauf]").innerText().catch(() => "");
    const briefe = Number(erg.match(/→ (\d+) Brief/)?.[1] || 0);
    soll(`Lauf fertig: „${erg.split("\n")[0].trim().slice(0, 60)}“ (≥ ${N} Briefe)`, briefe >= N);
    // Gelesenes nicht doppelt: jede schon gelesene Datei nach dem Update höchstens einmal geöffnet (zum Trennen), nie noch einmal eingelesen
    const doppelt = [...vorher].filter((d) => (o.st.lesen.get(`nachher|${d}`) || 0) > 1);
    soll(`Schon Gelesenes nicht doppelt gelesen (${vorher.size} vorher eingelesen, ${doppelt.length} nachher mehr als einmal)`, vorher.size > 0 && vorher.size < N && doppelt.length === 0, doppelt.slice(0, 3).join(", "));
    const zweimal = [...ordnerDateien.keys()].filter((d) => (o.st.lesen.get(`nachher|${d}`) || 0) > 1);
    soll(`Nach dem Update jede Datei höchstens einmal aus dem Ordner gelesen (${zweimal.length} öfter)`, zweimal.length === 0, zweimal.slice(0, 3).join(", "));
    soll("Keine Fehler in der Seite", fehler.filter((f) => !/ResizeObserver/.test(f)).length === 0, fehler.slice(0, 2).join(" | "));
    await ctx.close();
  }
} finally { await browser.close(); server.close(); }
console.log(`\nWeitermachen-nach-Update-Probe: ${gruen} grün · ${rot} rot`);
if (rot) { console.log("ROT: " + roteNamen.join(" · ")); process.exit(1); }
