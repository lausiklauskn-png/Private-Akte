// Probe Index-Feld `vorgang` und Text je Datei (0.4.44, FA 2.28.122) gegen die gebaute App. Nur erfundene Dateien (Testordner, erfundener Vorgang).
//  · ein Brief mit Vorgang (aus dem KI-Plan) trägt im Index an die Akte `vorgang` (≤ 120 Zeichen), Briefe ohne Vorgang kein Feld
//  · jede übergebene Datei bringt ihren erkannten Text mit (`dateien[].text`), höchstens 20.000 Zeichen
//   node tests/vorgang-probe.mjs                      → grün
//   node tests/vorgang-probe.mjs --wurzel <alter Stand> → Gegenprobe (vor 0.4.44 vorgang/text): muss ROT werden
import { fertigUndZurAkte } from "./_fertig.mjs";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0; const roteNamen = [];
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; roteNamen.push(name); console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
async function standAendern(p, fn) {
  await p.goto(basis + "version.json"); await p.waitForTimeout(600);
  await p.evaluate(async (code) => { const f = new Function("d", code); await new Promise((ok, nein) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onerror = nein; r.onsuccess = () => {
    const db = r.result, t = db.transaction("kv", "readwrite"), st = t.objectStore("kv"), g = st.get("zustand");
    g.onsuccess = () => { const z = g.result; z.dateien = z.dateien.map((d) => f(d) || d); st.put(z, "zustand"); }; t.oncomplete = () => { db.close(); ok(); }; t.onerror = nein; }; }); }, fn);
  await p.goto(basis + "#sortieren"); await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(800);
}
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { window.DO_RAHMEN = { name: "Probe-Akte", uebergeben: async (p) => {
    window.__paket = { index: p.index, dateien: p.dateien.map((d) => ({ pfad: d.pfad, text: typeof d.text === "string" ? d.text.length : -1 })) }; return { ok: true }; } }; });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /Dateien im Eingang/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(800);
  const LANG = "Kfz-Schaden Parkplatz Beispielstraße 2026 ".repeat(5);
  await standAendern(p, `
    if (d.pfad.endsWith("Rechnung_2026-01.pdf")) return { ...d, vorgang: "Kfz-Schaden 2026", vorgangVon: "ki" };
    if (d.pfad.endsWith("Rechnung_2026-05.pdf")) return { ...d, vorgang: "Rechnung Mai" }; /* ohne Herkunft (bis 0.4.60): kann eine bloße Überschrift sein */
    if (d.pfad.endsWith("Rechnung_2026-03.pdf")) return { ...d, vorgang: ${JSON.stringify(LANG)}, vorgangVon: "ki" }; /* 205 Zeichen – der Index kürzt */
  `);
  await fertigUndZurAkte(p); await p.waitForTimeout(800);
  await p.locator("[data-uebergeben]").first().click().catch(() => {});
  await p.waitForFunction(() => window.__paket, null, { timeout: 60000 }).catch(() => {});
  const paket = await p.evaluate(() => window.__paket || null);
  const index = paket ? JSON.parse(paket.index) : { dateien: [] };
  const zeile = (end) => (index.dateien || []).find((x) => String(x.pfad).endsWith(end));
  const a = zeile("Rechnung_2026-01.pdf"), b = zeile("Rechnung_2026-03.pdf"), c = zeile("Rechnung_2026-05.pdf");
  soll(`Index: Brief mit Vorgang trägt vorgang „Kfz-Schaden 2026“ (${a ? JSON.stringify(a.vorgang) : "fehlt"})`, !!a && a.vorgang === "Kfz-Schaden 2026");
  soll(`Index: langer Vorgang höchstens 120 Zeichen (${b?.vorgang?.length ?? "–"})`, !!b && typeof b.vorgang === "string" && b.vorgang.length <= 120 && b.vorgang.length > 100);
  soll(`Index: Brief mit Vorgang ohne Herkunft (Überschrift, bis 0.4.60) hat kein Feld vorgang (${c ? JSON.stringify(c.vorgang) : "fehlt"})`, !!c && c.vorgang === undefined);
  const mitText = (paket?.dateien || []).filter((d) => d.text > 0).length, ohne = (paket?.dateien || []).filter((d) => d.text < 0).length;
  soll(`Jede übergebene Datei mit Text bringt ihn mit (dateien[].text: ${mitText} mit, ${ohne} ohne Feld)`, mitText >= 50 && (paket?.dateien || []).every((d) => d.text <= 20000));
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await ctx.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
console.log(`\nVorgang und Text je Datei: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
