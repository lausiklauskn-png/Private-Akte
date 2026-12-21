// Probe „Liste nie still ersetzt“ (HS4/Klaus 17.12.2026: 0.4.44 im Rahmen der FA – eine PDF über „Einzelne Dateien“ ersetzte 415 sortierte Dateien).
// Nur erfundene Dateien.
//  A  „Einzelne Dateien“ zu einer sortierten Liste: Liste bleibt und wächst, Haken bleiben, keine Rückfrage
//  B  anderer Ordner: 0.4.50 (HS5/Klaus 21.12.) keine Rückfrage mehr, er kommt immer dazu
//  C  ersetzt wird nur über „Neu beginnen“ (leert zuerst); danach lädt ein Ordner normal
//  D  „Neu beginnen“ sichert; derselbe Ordner wieder → Bestätigtes wiedererkannt
//  E  Ordnerwahl vor dem Laden des gemerkten Stands wartet und ergänzt (HS5 17.12.)
//   node tests/ersetzen-probe.mjs                        → grün
//   node tests/ersetzen-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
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
const brief = (i) => txt(`notiz_${String(i).padStart(3, "0")}.txt`, `Stadtwerke Beispielstadt\nRechnung Nr. ${4000 + i}\nDatum: 0${(i % 9) + 1}.03.2026\nBetrag 4${i},00 EUR`);
const browser = await chromium.launch();
let dialoge = [], antwort = true;
const neueSeite = async () => { const k = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await k.addInitScript(() => { try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ } });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000);
  p.on("dialog", (d) => { dialoge.push(d.message()); void (d.message().startsWith("Sortierung in diesem Browser vergessen") || antwort ? d.accept() : d.dismiss()); });
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500); return { k, p }; };
const fertig = async (p) => { await p.waitForTimeout(1500); await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && !document.querySelector("[data-stapel-fenster]"), null, { timeout: 120000 }).catch(() => {}); };
const sieben = async (p) => { await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); } };
// gemerkter Stand (IndexedDB, 400 ms nach jeder Änderung)
const stand = (p) => p.waitForTimeout(900).then(() => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1);
  r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("zustand"); g.onsuccess = () => { const z = g.result || { dateien: [] }; ok({ n: z.dateien.length, haken: z.dateien.filter((d) => d.haken).length, best: z.dateien.filter((d) => Object.values(d.bestaetigt || {}).some(Boolean)).length, ordner: z.ordnerName }); }; g.onerror = () => ok(null); };
  r.onerror = () => ok(null); })));
const sicherung = (p, name) => p.evaluate((name) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1);
  r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("sicherung-vor-ersetzen:" + name); g.onsuccess = () => ok(g.result ? JSON.parse(g.result.text).dateien.length : 0); g.onerror = () => ok(0); }; r.onerror = () => ok(0); }), name);
const haken = async (p, n) => { await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
  for (let i = 0; i < n; i++) { await p.locator("[data-sicher-haken]").nth(i).click().catch(() => {}); await p.waitForTimeout(150); } };
try {
  console.log("A: eine Datei über „Einzelne Dateien“ zu einer sortierten Liste");
  { const { k, p } = await neueSeite();
    await p.locator("[data-dateien-eingabe]").setInputFiles(Array.from({ length: 12 }, (_, i) => brief(i + 1))); await fertig(p);
    await sieben(p); await haken(p, 3);
    const v = await stand(p);
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(300);
    await p.locator("[data-dateien-eingabe]").setInputFiles([txt("nachzuegler.txt", "Gemeinde Beispielstadt\nBescheid über die Hundesteuer\nDatum: 02.04.2026")]); await fertig(p);
    const n = await stand(p);
    soll(`Liste bleibt und wächst (${v?.n} → ${n?.n})`, v?.n === 12 && n?.n === 13);
    soll(`Haken bleiben (${v?.haken} → ${n?.haken})`, v?.haken === 3 && n?.haken === 3);
    soll(`keine Rückfrage beim Hinzufügen (${dialoge.length})`, dialoge.length === 0);
    console.log("B: anderer Ordner (Testordner) – 0.4.50: keine Rückfrage, kommt dazu (auch wer „OK“ tippen würde)");
    antwort = true; await p.locator("[data-testordner]").click().catch(() => {}); await fertig(p);
    const b = await stand(p);
    soll(`ohne Rückfrage hinzugefügt (${dialoge.length} Rückfrage, ${b?.n} Dateien, ${b?.haken} Haken)`, dialoge.length === 0 && b?.n === 117 && b?.haken === 3);
    console.log("C: ersetzt nur über „Neu beginnen“, vorher gesichert");
    antwort = true; dialoge = [];
    // gleiche Rückfrage über einen frischen Stand: erst auf 13 zurück (neue Seite), dann Testordner mit OK
    await k.close(); }
  { const { k, p } = await neueSeite();
    // Nach B steht die Testliste im Speicher: zum Ersetzen den Testordner gegen die Auswahl tauschen ist eine Auswahl (= dazu). Darum: Neu beginnen, 12 Briefe, 3 Haken, Testordner + OK.
    await p.locator("[data-neu-beginnen]").click({ force: true }).catch(() => {}); await p.waitForTimeout(600);
    await p.locator("[data-dateien-eingabe]").setInputFiles(Array.from({ length: 12 }, (_, i) => brief(i + 1))); await fertig(p);
    await sieben(p); await haken(p, 3);
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(300);
    await p.locator("[data-neu-beginnen]").click({ force: true }).catch(() => {}); await p.waitForTimeout(800);
    const s = await sicherung(p, "Ausgewählte Dateien");
    soll(`„Neu beginnen“ hat den Stand vorher gesichert (${s} Dateien in der Sicherung)`, s === 12);
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(300);
    dialoge = []; await p.locator("[data-testordner]").click().catch(() => {}); await fertig(p);
    const c = await stand(p);
    soll(`nach „Neu beginnen“ lädt der Ordner allein (${c?.n} Dateien, „${c?.ordner}“), keine Rückfrage`, dialoge.length === 0 && c?.n === 104);
    console.log("D: „Neu beginnen“ sichert, derselbe Ordner bringt die Haken zurück");
    await sieben(p); await haken(p, 4);
    const d0 = await stand(p);
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(300);
    await p.locator("[data-neu-beginnen]").click({ force: true }).catch(() => {}); await p.waitForTimeout(800);
    await p.locator("[data-testordner]").click().catch(() => {}); await fertig(p);
    const d1 = await stand(p);
    soll(`Testordner wieder: ${d1?.n} Dateien, ${d1?.best} von ${d0?.haken} mit Haken als „von dir“ wiedererkannt`, d1?.n === 104 && d0?.haken === 4 && (d1?.best || 0) === d0?.haken && await p.evaluate(() => /aus dem gespeicherten Index wiedererkannt/.test(document.body.innerText)));
    await k.close(); }
  console.log("E: Ordnerwahl, bevor der gemerkte Stand geladen ist (HS5 17.12.) – wartet, dann ergänzt");
  { const { k, p } = await neueSeite();
    await p.locator("[data-dateien-eingabe]").setInputFiles(Array.from({ length: 12 }, (_, i) => brief(i + 1))); await fertig(p);
    const v = await stand(p);
    // Speicher 2,5 s mit einer Schreibsperre festhalten: das Laden des gemerkten Stands wartet so lange
    await k.addInitScript(() => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t0 = Date.now(), tx = r.result.transaction("kv", "readwrite"), st = tx.objectStore("kv");
      const runde = () => { if (Date.now() - t0 < 2500) st.get("zustand").onsuccess = runde; }; runde(); }; });
    await p.reload({ waitUntil: "domcontentloaded" });
    await p.locator("[data-dateien-eingabe]").setInputFiles([txt("frueh.txt", "Gemeinde Beispielstadt\nBescheid über die Hundesteuer\nDatum: 02.04.2026")]);
    const frueh = (await p.locator("[data-meldung]").allInnerTexts().catch(() => [])).join(" ");
    await fertig(p); const n = await stand(p);
    soll(`Tipp vor dem Laden: nach dem Laden ergänzt, nichts ersetzt (${v?.n} → ${n?.n}; „${frueh.slice(0, 60)}“)`, v?.n === 12 && n?.n === 13);
    await k.close(); }
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); }
console.log(`Liste nie ersetzt: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
