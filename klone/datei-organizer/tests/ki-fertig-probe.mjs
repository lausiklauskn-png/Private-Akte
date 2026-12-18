// Probe 2.28.125 Punkt 3 (HS5/Klaus 18.12.): „Mit KI bearbeiten“ auch für fertige (✓) Briefe, wenn sie ausdrücklich gewählt sind; „Alles übernehmen“
// überschreibt alles außer Feldern „von dir“ (Stift, „Stimmt“, Trennlinie); der Haken bleibt gültig. Nur erfundene Daten.
//   („Stimmt“ = nur bestätigt, wird überschrieben – HS5 18.12.)
//   node tests/ki-fertig-probe.mjs                        → grün
//   node tests/ki-fertig-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const G = process.argv.includes("--wurzel");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const txt = (name, s) => ({ name, mimeType: "text/plain", buffer: Buffer.from(s) });
const brief = (i, extra = "") => txt(`notiz_${String(i).padStart(3, "0")}.txt`, `Mitteilung Nummer ${i}${extra}\nDer Vereinsvorstand teilt mit, dass das Treffen am Donnerstag stattfindet. Bitte Bescheid geben.\nGruß der Vorstand`);
async function laden(k, dateien, rahmen) {
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles(dateien);
  await p.waitForFunction((n) => !document.querySelector("[data-ladeanzeige]") && new RegExp(`${n} Dateien|${n} im Eingang`).test(document.body.innerText), dateien.length, { timeout: 90000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(300);
  return { p, fehler };
}
const auftragAus = async (p) => (await p.evaluate(() => window.__kopiert.at(-1))) || "";
const planFuer = (text) => { const nr = /⟦AUFTRAG ([^⟧]+)⟧/.exec(text)?.[1]; const k = [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
  return "```json\n" + JSON.stringify({ ...(nr ? { auftrag: nr } : {}), plan: k.map((x) => ({ kennung: x, bereich: "Verträge & Abonnements", fristen: [], sicher: "hoch", begruendung: "Verein." })) }) + "\n```"; };
const FP = ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"];
const zustand = (p) => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const g = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); g.onsuccess = () => { r.result.close(); ok(g.result); }; }; r.onerror = () => ok(null); }));
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript(() => { window.__kopiert = []; window.open = () => null;
    try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
    try { localStorage.setItem("do-ki-weg", "kopieren"); localStorage.setItem("do-ki-rueckfragen", "aus"); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ } });
  const { p } = await laden(k, [brief(1), brief(2), brief(3)]);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
  await p.waitForTimeout(900);
  // alle drei ✓ (gültiger Haken); notiz_001 Bereich von einem früheren KI-Plan, notiz_002 Bereich „von dir“ (Stift)
  await p.goto(basis + "version.json"); await p.waitForTimeout(600);
  await p.evaluate((FP) => new Promise((ok, nein) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onerror = nein; r.onsuccess = () => {
    const db = r.result, t = db.transaction("kv", "readwrite"), st = t.objectStore("kv"), g = st.get("zustand");
    g.onsuccess = () => { const z = g.result; z.dateien = z.dateien.map((d) => {
      let n = d;
      if (/notiz_001/.test(d.pfad)) n = { ...d, felder: { ...d.felder, kategorie: { wert: "Familie & persönliche Dokumente", sicher: true, grund: "mit dem Plan der KI von dir übernommen", quelle: "ki" } } };
      if (/notiz_002/.test(d.pfad)) n = { ...d, felder: { ...d.felder, kategorie: { wert: "Haus & Wohnung", sicher: true, grund: "von dir korrigiert (vorher „Unklar“)", quelle: "du" } }, bestaetigt: { ...(d.bestaetigt || {}), kategorie: true } };
      if (/notiz_003/.test(d.pfad)) n = { ...d, felder: { ...d.felder, kategorie: { wert: "Familie & persönliche Dokumente", sicher: true, grund: "von dir bestätigt", quelle: "du" } }, bestaetigt: { ...(d.bestaetigt || {}), kategorie: true } };
      return { ...n, haken: true, hakenFp: FP.map((f) => n.felder[f]?.wert ?? "").join("\u241f") }; }); st.put(z, "zustand"); };
    t.oncomplete = () => { db.close(); ok(); }; t.onerror = nein; }; }), FP);
  await p.goto(basis + "#ordner"); await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.locator("[data-ordner-alle]").click().catch(() => {}); await p.waitForTimeout(200);
  await p.locator("[data-ordner-ki]").click().catch(() => {}); await p.waitForTimeout(800);
  await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
  await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(500);
  const a = await auftragAus(p), kennungen = [...a.matchAll(/^=== (D\d+) ===$/gm)].length;
  soll(`ausdrücklich gewählte fertige Briefe gehen an die KI (${kennungen} von 3 im Auftrag)`, kennungen === 3);
  await p.locator("[data-ki-antwort]").fill(planFuer(a)).catch(() => {}); await p.locator("[data-ki-lesen]").click().catch(() => {}); await p.waitForTimeout(500);
  await p.locator("[data-ki-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(1500);
  const z = await zustand(p), d = (n) => (z?.dateien || []).find((x) => x.pfad.includes(n)) || {};
  soll(`„Alles übernehmen“ überschreibt den Bereich vom früheren KI-Plan (${d("notiz_001").felder?.kategorie?.wert})`, d("notiz_001").felder?.kategorie?.wert === "Verträge & Abonnements");
  soll(`„Stimmt“ gilt als nur bestätigt und wird überschrieben (${d("notiz_003").felder?.kategorie?.wert})`, d("notiz_003").felder?.kategorie?.wert === "Verträge & Abonnements");
  soll(`Bereich „von dir“ (Stift) bleibt (${d("notiz_002").felder?.kategorie?.wert})`, d("notiz_002").felder?.kategorie?.wert === "Haus & Wohnung");
  const gilt = (x) => x.haken === true && x.hakenFp === FP.map((f) => x.felder?.[f]?.wert ?? "").join("\u241f");
  soll(`Haken bleibt gültig (${(z?.dateien || []).filter(gilt).length} von 3)`, (z?.dateien || []).filter(gilt).length === 3);
  await k.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 2)`); process.exit(rot >= 2 ? 1 : 0); }
console.log(`KI für fertige Briefe: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
