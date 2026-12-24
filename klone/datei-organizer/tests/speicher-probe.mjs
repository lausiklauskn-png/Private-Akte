// Probe „Speicher“ (2.28.121, HS2 Block A; Klaus' Gerätetest 15.12.: 94 PDFs füllten die 500 MB des App-Speichers, die Akte startete danach
// nicht mehr sauber). Gegen die gebaute App, nur erfundene Dateien: Stapel aus den Testbriefen, je Seite mit Fülldaten auf ≈ 6,5 MB gebracht.
// Der Ordner der App (FamilyFolders, wie die Familienakte ihn dem Organizer gibt) ist nachgestellt, Dateien und Arbeitsordner liegen in Node.
//   node tests/speicher-probe.mjs                      → grün
//   node tests/speicher-probe.mjs --kaputt             → Selbst-Gegenprobe: eine Datei ist keine PDF, „0 unlesbar“ muss ROT werden
//   node tests/speicher-probe.mjs --wurzel <alter Stand> → Gegenprobe (3231e03): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat, readdir } from "node:fs/promises";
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
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0; const roteNamen = [];
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; roteNamen.push(name); console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const MB = 1048576;

// ---------- erfundene Stapel: je drei Testbriefe, jede Seite trägt ≈ 2,2 MB Fülldaten (wandern beim Trennen mit in die Briefe) ----------
const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
const { PDFDocument, PDFName } = lib;
async function pdfsIn(d) { const aus = []; for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) aus.push(...await pdfsIn(p)); else if (/\.pdf$/i.test(e.name)) aus.push(p); } return aus; }
const briefe = [];
for (const f of (await pdfsIn(join(HIER, "testdaten/Eingang"))).sort()) { try { const d = await PDFDocument.load(readFileSync(f)); if (d.getPageCount() === 1) briefe.push(d); } catch { /* nicht lesbar: auslassen */ } }
const FUELL = randomBytes(Math.round(2.15 * MB));
async function stapel(i) {
  const d = await PDFDocument.create();
  for (let k = 0; k < 3; k++) { const q = briefe[(i * 3 + k * 7) % briefe.length]; const [s] = await d.copyPages(q, [0]); d.addPage(s);
    const st = d.context.stream(Buffer.concat([Buffer.from(`Stapel ${i} Seite ${k} `), FUELL])); s.node.set(PDFName.of("DoFuellung"), d.context.register(st)); }
  return Buffer.from(await d.save({ useObjectStreams: false }));
}
const N = Number(process.env.DO_SPEICHER_N) || 94;
const gross = new Map(); for (let i = 0; i < N; i++) gross.set(`Scan_${String(i + 1).padStart(3, "0")}.pdf`, await stapel(i));
if (process.argv.includes("--kaputt")) gross.set("Scan_003.pdf", Buffer.from("%PDF-1.4 erfunden und kaputt"));
const summe = [...gross.values()].reduce((n, b) => n + b.length, 0);
console.log(`${N} erfundene Stapel, zusammen ${(summe / MB).toFixed(0)} MB (${briefe.length} Testbriefe als Vorlage)`);
const klein = new Map([["Scan_000.pdf", Buffer.from(await (async () => { const d = await PDFDocument.create(); const [s] = await d.copyPages(briefe[0], [0]); d.addPage(s); return d.save(); })())]]);

// ---------- Ordner der App, in Node ----------
function ordner(o) {
  const st = { phase: o.start || klein, arbeit: new Map(), offen: new Map(), id: 0, entfernt: 0, schreibversuche: 0 };
  const liste = (pfad) => {
    if (pfad === "_Organizer-Arbeit") return [...st.arbeit].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1 }));
    if (pfad) return [];
    const l = [...st.phase].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1765000000000 }));
    if (st.arbeit.size) l.push({ name: "_Organizer-Arbeit", art: "ordner", groesse: 0 });
    return l;
  };
  const datei = (pfad) => pfad.startsWith("_Organizer-Arbeit/") ? st.arbeit.get(pfad.slice(18)) : st.phase.get(pfad);
  const fehler = (code) => { const e = new Error(code); e.code = code; throw e; };
  return { st, async rufen(op, a = {}) {
    switch (op) {
      case "waehlen": return { token: "t", name: "Scans", id: "g1" };
      case "gemerkt": return { ordner: [{ id: "g1", name: "Scans", da: true }] };
      case "wieder": return { token: "t", name: "Scans" };
      case "liste": return { eintraege: liste(a.pfad || "") };
      case "lesen": { const b = datei(a.pfad); if (!b) fehler("DO_NICHT_GEFUNDEN"); return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
      case "beginn": { st.schreibversuche++; if (o.ohneSchreiben) fehler("DO_NICHT_ERLAUBT"); const n = String(a.pfad).slice(18); if (!String(a.pfad).startsWith("_Organizer-Arbeit/") || n.includes("/")) fehler("DO_PFAD_UNGUELTIG");
        if (st.arbeit.has(n)) fehler("TRESOR_DATEI_DA"); const id = `w${++st.id}`; st.offen.set(id, { n, teile: [] }); return { id }; }
      case "anhaengen": { const w = st.offen.get(a.id); w.teile.push(Buffer.from(a.data, "base64")); return { size: 0 }; }
      case "fertig": { const w = st.offen.get(a.id); const b = Buffer.concat(w.teile); if (b.length !== a.size) fehler("DO_STUECK_UNGUELTIG"); st.arbeit.set(w.n, b); st.offen.delete(a.id); return { size: b.length, sha256: "" }; }
      case "entfernen": { const n = String(a.pfad).slice(18); if (!String(a.pfad).startsWith("_Organizer-Arbeit/") || !st.arbeit.has(n)) fehler("DO_NICHT_ERLAUBT"); st.arbeit.delete(n); st.entfernt++; return { ok: true }; }
    }
    fehler("DO_UNBEKANNT");
  } };
}
const ANBINDEN = () => {
  const r = (op) => (a) => window.__ff(op, a);
  window.__uebergeben = 0; window.__voll = false;
  window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => { window.__uebergeben++; return { ok: true }; } };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: {
    ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"),
    dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig"), arbeitEntfernen: r("entfernen"),
  } } };
  // Gerät fast voll (A3): estimate nachgestellt, nur solange __voll gesetzt ist
  try { const echt = navigator.storage.estimate.bind(navigator.storage); navigator.storage.estimate = async () => window.__voll ? { usage: 9e9, quota: 1e10 } : echt(); } catch { /* ohne */ }
};
const kopien = (p) => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizerDateien1", 1); r.onupgradeneeded = () => r.result.createObjectStore("dateien");
  r.onsuccess = () => { const db = r.result; try { const t = db.transaction("dateien", "readonly"), s = t.objectStore("dateien"), k = s.getAllKeys(), v = s.getAll(); t.oncomplete = () => ok({ zahl: k.result.length, bytes: v.result.reduce((n, e) => n + (e?.groesse || 0), 0), schluessel: k.result.map(String) }); } catch { ok({ zahl: 0, bytes: 0, schluessel: [] }); } };
  r.onerror = () => ok({ zahl: -1, bytes: 0, schluessel: [] }); }));
const waise = (p, mb) => p.evaluate((mb) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizerDateien1", 1); r.onupgradeneeded = () => r.result.createObjectStore("dateien");
  r.onsuccess = () => { const t = r.result.transaction("dateien", "readwrite"); const b = new Blob([new Uint8Array(mb * 1048576)]); t.objectStore("dateien").put({ blob: b, groesse: b.size, zeit: Date.now() }, "Verwaist/alt.pdf"); t.oncomplete = () => ok(true); }; }), mb);
async function einlesen(p, pruefen = false) {
  await p.locator("[data-ablage]").click();
  // 2.28.121 C12: ein Ordner der App mit PDFs ist erst nur gewählt – vorn „▶ Alles automatisch verarbeiten“, kein Stapel-Fenster
  const was = await Promise.race([p.waitForSelector("[data-gewaehlt-einlesen]", { timeout: 20000 }).then(() => "gewaehlt"), p.waitForSelector("[data-stapel-ohne-trennen]", { timeout: 20000 }).then(() => "fenster")]).catch(() => "");
  if (pruefen) await foto(p, "c0-ordner-gewaehlt", "[data-ablage-wege]");
  if (pruefen) soll("Ordner gewählt: sofort „▶ Alles automatisch verarbeiten“, ohne Umweg über das Stapel-Fenster", was === "gewaehlt" && await p.locator("[data-nachtlauf-starten]").count() === 1 && await p.locator("[data-stapel-ohne-trennen]").count() === 0);
  if (was === "gewaehlt") await p.locator("[data-gewaehlt-einlesen]").click();
  if (was === "fenster") { await p.locator("[data-stapel-ohne-trennen]").click(); await p.locator("[data-stapel-fertig]").click({ timeout: 20000 }).catch(() => {}); }
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /Jetzt: Scans/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
}
const zeile = (p) => p.locator("[data-nachtlauf]").innerText().catch(() => "");
// Fotos für HS2 (DO_FOTOS=<Ordner>): je 360 und 1280 breit, sonst nichts
const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) {
  if (!FOTOS) return;
  for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(400);
    await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); }
  await p.setViewportSize({ width: 1280, height: 860 });
}

const browser = await chromium.launch();
try {
  // ======== 1. Mit Schreibrecht: 94 Stapel ≈ 600 MB, App-Speicher bleibt klein, Briefe im Arbeitsordner ========
  console.log("94 Stapel aus einem Ordner der App (mit Arbeitsordner)");
  const o1 = ordner({});
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await ctx.exposeBinding("__ff", (_q, op, a) => o1.rufen(op, a));
  await ctx.addInitScript(ANBINDEN);
  const p = await ctx.newPage(); p.setDefaultTimeout(GEGEN ? 4000 : 10000);
  const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner");
  await einlesen(p, true);
  // A4: verwaiste Kopie (z. B. aus einem abgebrochenen Hintergrundlauf) wird beim Start aufgeräumt
  await p.waitForTimeout(1500); // gemerkter Stand ist geschrieben
  await waise(p, 8); await p.reload(); await p.waitForTimeout(2500);
  const nachStart = await kopien(p);
  soll(`Verwaiste Kopie (8 MB) ist nach dem Start weg (${nachStart.zahl} Kopien, ${(nachStart.bytes / MB).toFixed(1)} MB)`, !nachStart.schluessel.includes("Verwaist/alt.pdf"));
  // Jetzt liegen die 94 großen Stapel im Ordner; Gerät zunächst „fast voll“ (A3)
  o1.st.phase = gross; await p.evaluate((v) => { window.__voll = v; }, !process.env.DO_OHNE_PAUSE);
  if (process.env.DO_DEBUG) p.on("console", (m) => { if (/DBG/.test(m.text())) console.log(m.text()); });
  const los1 = await p.locator("[data-nachtlauf-starten]").first().click({ timeout: GEGEN ? 3000 : 15000 }).then(() => true, () => false);
  soll("Nach dem Neustart ist „Alles automatisch verarbeiten“ direkt da (Ordner der App wird wieder geöffnet)", los1);
  await p.waitForSelector('[data-nachtlauf="angehalten"], [data-nachtlauf="fertig"]', { timeout: los1 ? 900000 : 1000 }).catch(() => {});
  const pause = await zeile(p);
  await foto(p, "a1-speicher-pause", "[data-nachtlauf]");
  if (process.env.DO_DEBUG) { await p.locator("[data-ordner-alle-zeigen]").click().catch(() => {}); await p.waitForTimeout(300); console.log("nach Pause in Liste:", await p.evaluate(() => [...document.querySelectorAll("[data-ordner-zeile]")].map((e) => e.getAttribute("data-ordner-zeile")))); }
  soll(`Gerät ≥ 85 % voll: Pause mit „Speicher fast voll – pausiert“ und EIN Weg „Automatisch weitermachen“ (0.4.44) („${pause.trim().slice(0, 80)}“)`, /Speicher fast voll – pausiert/.test(pause) && await p.locator("[data-nachtlauf-starten]:visible").count() === 1);
  await p.evaluate(() => { window.__voll = false; });
  const los2 = await p.locator("[data-nachtlauf-starten]:visible").first().click({ timeout: 3000 }).then(() => true, () => false);
  await p.waitForSelector('[data-nachtlauf="fertig"]', { timeout: los2 ? 1800000 : 1000 }).catch(() => {});
  const ergebnis = await zeile(p);
  const briefeZahl = Number(ergebnis.match(/→ (\d+) Brief/)?.[1] || 0);
  // seit 0.4.61 steht „unlesbar“ nur da, wenn es etwas gibt: die Zahl kommt darum aus dem gespeicherten Stand des Laufs, die Zeile muss dazu passen (fehlt der Stand, ist es rot)
  const lauf = await p.evaluate(() => JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "null")).catch(() => null);
  const unlesbar = Array.isArray(lauf?.unlesbar) ? lauf.unlesbar.length : -1, inZeile = Number(ergebnis.match(/(\d+) unlesbar/)?.[1] || 0);
  soll(`Lauf vollständig: „${ergebnis.split("\n")[0].trim().slice(0, 70)}“ (≥ ${N} Briefe, ${unlesbar} unlesbar im Stand, ${inZeile} in der Zeile, Stand über ${lauf?.gesamt} Dateien)`, new RegExp(`${N} Dateien →`).test(ergebnis) && briefeZahl >= N && lauf?.gesamt === N && unlesbar === 0 && inZeile === 0);
  const k1 = await kopien(p);
  soll(`App-Speicher nach dem Lauf < 50 MB (${(k1.bytes / MB).toFixed(1)} MB in ${k1.zahl} Kopien, Ordner ${(summe / MB).toFixed(0)} MB)`, k1.bytes < 50 * MB && k1.zahl >= 0);
  soll("Kein Original aus dem gewählten Ordner kopiert", !k1.schluessel.some((s) => gross.has(s) || klein.has(s)));
  const imOrdner = o1.st.arbeit.size, imOrdnerMB = [...o1.st.arbeit.values()].reduce((n, b) => n + b.length, 0) / MB;
  if (process.env.DO_DEBUG) { const k = await p.evaluate(() => JSON.parse(localStorage.getItem("do-arbeitsablage-v1") || "{}")); const liste = await p.evaluate(() => JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "null")?.pfade || []);
    console.log("karte", Object.keys(k).length, "pfade", liste.length, "ordner", o1.st.arbeit.size, "nicht in pfade:", Object.keys(k).filter((x) => !liste.includes(x)).slice(0, 8), "namen ohne karte:", [...o1.st.arbeit.keys()].filter((n) => !Object.values(k).some((e) => e.name === n)).slice(0, 8));
    await p.locator("[data-ordner-alle-zeigen]").click().catch(() => {}); await p.waitForTimeout(500);
    const dom = await p.evaluate(() => [...document.querySelectorAll("[data-ordner-zeile]")].map((e) => e.getAttribute("data-ordner-zeile")));
    console.log("in Liste", dom.length, dom.slice(0, 40)); console.log("fehlt:", liste.filter((x) => !dom.includes(x))); }
  soll(`Getrennte Briefe liegen im Arbeitsordner „_Organizer-Arbeit“ (${imOrdner} Dateien, ${imOrdnerMB.toFixed(0)} MB)`, imOrdner > 0 && imOrdner <= briefeZahl);
  soll("Nichts ohne Klick an die Akte übergeben", (await p.evaluate(() => window.__uebergeben)) === 0);
  await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(2000);
  // Leeren räumt den Arbeitsordner (die App darf dort entfernen) und sagt, wie viel frei wurde
  await p.evaluate(() => { location.hash = "akte"; }); await p.waitForSelector("[data-leeren-knopf]", { timeout: 8000 }).catch(() => {});
  await p.locator("[data-leeren-knopf]").click().catch(() => {});
  await p.waitForFunction(() => /Organizer geleert/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const ml = await p.locator("[data-meldung]").first().innerText().catch(() => "");
  await foto(p, "a4-geleert", "[data-meldung]");
  soll(`Leeren sagt, wie viel frei wurde („${ml.trim().slice(0, 100)}“)`, /Organizer geleert.*Arbeitsordner geräumt: \d+ Briefe entfernt/.test(ml));
  soll(`Leeren räumt den Arbeitsordner („_Organizer-Arbeit“: ${o1.st.arbeit.size} übrig, ${o1.st.entfernt} entfernt)`, imOrdner > 0 && o1.st.arbeit.size === 0);
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(500);
  // A4: Einzelne Datei (nur als Kopie in der App) → Zeile „In der App gemerkt“ mit „Freigeben“
  await p.locator("[data-dateien-eingabe]").setInputFiles({ name: "Notiz_erfunden.txt", mimeType: "text/plain", buffer: Buffer.from("Erfundene Notiz für die Probe.") });
  await p.waitForSelector("[data-kopien-stand]", { timeout: 15000 }).catch(() => {});
  const zk = await p.locator("[data-kopien-stand]").innerText().catch(() => "");
  await foto(p, "a3-freigeben", "[data-kopien-stand]");
  soll(`„In der App gemerkt“ hat den Knopf „Freigeben“ („${zk.trim().slice(0, 60)}“)`, /Freigeben/.test(zk) && await p.locator("[data-kopien-freigeben]").count() === 1);
  await p.locator("[data-kopien-freigeben]").click().catch(() => {});
  await p.waitForFunction(() => /Speicher freigegeben: .+ → 0 MB/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
  const mf = await p.locator("[data-meldung]").first().innerText().catch(() => "");
  soll(`Nach „Freigeben“: „Speicher freigegeben: X MB → 0 MB“ („${mf.trim().slice(0, 90)}“)`, /Speicher freigegeben: .+ → 0 MB/.test(mf) && (await kopien(p)).zahl === 0);
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await ctx.close();

  // ======== 2. Ohne Schreibrecht: Häppchen, Pause „Bitte prüfen und übergeben“, danach von selbst weiter ========
  console.log("Ohne Schreibrecht im Ordner: Häppchen");
  const o2 = ordner({ ohneSchreiben: true });
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await ctx2.exposeBinding("__ff", (_q, op, a) => o2.rufen(op, a));
  await ctx2.addInitScript(ANBINDEN); await ctx2.addInitScript(() => { window.__doHaeppchen = 20 * 1048576; });
  const q = await ctx2.newPage(); q.setDefaultTimeout(GEGEN ? 4000 : 10000); q.on("dialog", (d) => void d.accept());
  const fehler2 = []; q.on("pageerror", (e) => fehler2.push(String(e)));
  await q.goto(basis + "#ordner");
  await einlesen(q);
  o2.st.phase = new Map([...gross].slice(0, 18));
  const los3 = await q.locator("[data-nachtlauf-starten]").first().click({ timeout: GEGEN ? 3000 : 15000 }).then(() => true, () => false);
  await q.waitForSelector('[data-nachtlauf="angehalten"], [data-nachtlauf="fertig"]', { timeout: los3 ? 900000 : 1000 }).catch(() => {});
  const hz = await zeile(q);
  await foto(q, "a2-haeppchen", "[data-nachtlauf]");
  soll(`Häppchen: Pause „… in der App gemerkt. Bitte prüfen und übergeben …“ („${hz.trim().slice(0, 90)}“)`, /Bitte prüfen und übergeben/.test(hz));
  soll("Ohne Schreibrecht nichts in den Ordner geschrieben", o2.st.arbeit.size === 0);
  // Prüfen und übergeben ≈ Kopien gehen weg (hier: Freigeben) → von selbst weiter bis zum Ende
  await q.locator("[data-kopien-freigeben]").click().catch(() => {});
  await q.waitForSelector('[data-nachtlauf="laeuft"]', { timeout: 20000 }).catch(() => {});
  const weiter = await q.locator('[data-nachtlauf="laeuft"]').count();
  soll("Nach dem Freiwerden geht es von selbst weiter (ohne Tippen)", weiter === 1);
  await q.waitForSelector('[data-nachtlauf="fertig"], [data-nachtlauf="angehalten"]', { timeout: weiter ? 900000 : 1000 }).catch(() => {});
  soll("Keine Fehler in der Seite (ohne Schreibrecht)", fehler2.length === 0, fehler2.slice(0, 3).join(" | "));
  await ctx2.close();
} finally { await browser.close(); server.close(); }
console.log(`\nSpeicher-Probe: ${gruen} grün · ${rot} rot`);
if (rot) { console.log("ROT: " + roteNamen.join(" · ")); process.exit(1); }
