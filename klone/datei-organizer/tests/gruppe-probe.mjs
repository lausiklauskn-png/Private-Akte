// Probe Gruppe je Absender (0.4.44 Punkt 9, HS4/Klaus 16.12.) gegen die gebaute App. Nur erfundene Dateien (Testordner, erfundene Absender).
//  · „Fertig sortiert“: Briefe desselben Absenders stehen zusammen unter einer Kopfzeile „<Absender> (n)“ mit eigenem Haken
//  · Paket 122: zuerst nach Vorgang (wiederkehrende Kopfzeile), dann nach Absender
//  · der Haken der Gruppe bestätigt genau diese Briefe, andere bleiben ohne Haken; Absender mit einem Brief ohne Kopfzeile
//   node tests/gruppe-probe.mjs                      → grün
//   node tests/gruppe-probe.mjs --wurzel <alter Stand> → Gegenprobe (vor der Gruppe): muss ROT werden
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
const FOTOS = process.env.DO_FOTOS;
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /Dateien im Eingang/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(800);
  await standAendern(p, `
    const F = (w) => ({ wert: w, sicher: "sicher", quelle: "regel", grund: "Probe" });
    const pk = ["Gehalt_2026-08.pdf", "Gehalt_2026-10.pdf", "Kontoauszug_2026-08.pdf"], eins = ["Kontoauszug_2026-09.pdf"];
    if (pk.some((n) => d.pfad.endsWith(n))) return { ...d, stufe: 5, haken: undefined, felder: { ...d.felder, kategorie: F("Versicherungen"), schriftstueck: F("Mitteilung"), absender: F("Pensionskasse Beispiel"), datum: F("2026-08-01") } };
    if (eins.some((n) => d.pfad.endsWith(n))) return { ...d, stufe: 5, haken: undefined, felder: { ...d.felder, kategorie: F("Bank"), schriftstueck: F("Kontoauszug"), absender: F("Sparkasse Musterstadt"), datum: F("2026-09-01") } };
  `);
  const kopf = await p.evaluate(() => [...document.querySelectorAll("[data-absender-gruppe]")].map((g) => ({ name: g.getAttribute("data-absender-gruppe"), n: g.querySelectorAll("[data-sicher]").length, text: g.querySelector(".gruppe-kopf")?.textContent || "" })));
  const pk = kopf.find((g) => g.name === "Pensionskasse Beispiel");
  soll(`Gruppe „Pensionskasse Beispiel (3)“ mit drei Briefen (${JSON.stringify(kopf)})`, !!pk && pk.n === 3 && /Pensionskasse Beispiel \(3\)/.test(pk.text));
  soll("Absender mit nur einem Brief ohne Kopfzeile", !kopf.some((g) => g.name === "Sparkasse Musterstadt"));
  const h = await p.evaluate(() => { const r = document.querySelector('[data-absender-gruppe="Pensionskasse Beispiel"] .gruppe-kopf')?.getBoundingClientRect(); return r ? r.height : 0; });
  soll(`Kopfzeile schmal (≤ 32 px: ${Math.round(h)})`, h > 0 && h <= 32);
  await p.locator('[data-absender-gruppe="Pensionskasse Beispiel"] [data-gruppe-haken]').click().catch(() => {});
  await p.waitForTimeout(600);
  const stand = await p.evaluate(() => ({ gruppe: [...document.querySelectorAll('[data-absender-gruppe="Pensionskasse Beispiel"] [data-sicher-haken]')].map((x) => x.checked),
    andere: [...document.querySelectorAll("[data-sicher]")].filter((r) => !r.closest('[data-absender-gruppe="Pensionskasse Beispiel"]')).map((r) => r.querySelector("[data-sicher-haken]")?.checked) }));
  soll(`Haken der Gruppe bestätigt genau ihre Briefe (${JSON.stringify(stand)})`, stand.gruppe.length === 3 && stand.gruppe.every(Boolean) && stand.andere.length >= 1 && stand.andere.every((x) => !x));
  // Paket 122: wiederkehrende Kopfzeile = Vorgang – Briefe desselben Vorgangs stehen zusammen, auch bei verschiedenen Absendern (vor der Absender-Gruppe)
  await standAendern(p, `
    const F = (w) => ({ wert: w, sicher: "sicher", quelle: "regel", grund: "Probe" });
    const vg = ["Kontoauszug_2026-09.pdf", "Gehalt_2026-10.pdf"];
    if (vg.some((n) => d.pfad.endsWith(n))) return { ...d, stufe: 5, haken: undefined, vorgang: "Jährliche Mitteilung 2026", felder: { ...d.felder, kategorie: F("Bank"), schriftstueck: F("Mitteilung"), datum: F("2026-09-01") } };
  `);
  { const k2 = await p.evaluate(() => [...document.querySelectorAll("[data-absender-gruppe]")].map((g) => ({ name: g.getAttribute("data-absender-gruppe"), n: g.querySelectorAll("[data-sicher]").length })));
    const v = k2.find((g) => g.name === "Jährliche Mitteilung 2026");
    soll(`Gruppe nach Vorgang/Kopfzeile „Jährliche Mitteilung 2026 (2)“ über zwei Absender (${JSON.stringify(k2)})`, !!v && v.n === 2); }
  if (FOTOS) for (const w of [360, 1280]) { await p.setViewportSize({ width: w, height: w === 360 ? 740 : 800 }); await p.waitForTimeout(300);
    await p.locator("[data-fertig-titel]").first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/g1-gruppe-absender-${w}.png` }); }
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await ctx.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
console.log(`\nGruppe je Absender: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
