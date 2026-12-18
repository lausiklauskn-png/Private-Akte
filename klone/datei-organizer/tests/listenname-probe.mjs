// Probe Listenname (0.4.44 Punkt 9, HS4/Klaus 16.12.) gegen die gebaute App. Nur erfundene Dateien (Testordner, erfundene Absender).
//  · ein getrennter Brief „… – Brief 2 von 3.pdf“ heißt in der Liste „Art · Absender · Datum“, der Dateiname steht im Hinweis der Zeile
//  · selbst umbenannte Dateien und Briefe, deren Felder die Siebe noch nicht kennen, behalten ihren Namen
//   node tests/listenname-probe.mjs                      → grün
//   node tests/listenname-probe.mjs --wurzel <alter Stand> → Gegenprobe (vor Punkt 9): muss ROT werden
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
  // 0.4.45: Listen ab Werk zu (8 Zeilen) – diese Probe sucht einzelne Briefe in ganzen Listen, darum hier offen
  await ctx.addInitScript(() => { try { if (!localStorage.getItem("do-liste-offen-v1")) localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true, finden: true })); } catch { /* */ } });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + "#ordner"); await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /Dateien im Eingang/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(800);
  const f = (w) => ({ wert: w, sicher: "sicher", quelle: "regel", grund: "Probe" });
  await standAendern(p, `
    const F = (w) => ({ wert: w, sicher: "sicher", quelle: "regel", grund: "Probe" });
    if (d.pfad.endsWith("Rechnung_2026-01.pdf")) return { ...d, pfad: "Stapel/Posteingang – Brief 2 von 3.pdf", name: "Posteingang – Brief 2 von 3.pdf", stufe: 5,
      felder: { ...d.felder, schriftstueck: F("Rechnung"), absender: F("Stadtwerke Beispielstadt GmbH"), datum: F("2026-04-02") } };
    if (d.pfad.endsWith("Rechnung_2026-03.pdf")) return { ...d, pfad: "Stapel/Posteingang – Brief 3 von 3.pdf", name: "Posteingang – Brief 3 von 3.pdf", stufe: 1, felder: {} };
    if (d.pfad.endsWith("Rechnung_2026-05.pdf")) return { ...d, name: "Mein eigener Name.pdf", stufe: 5,
      felder: { ...d.felder, schriftstueck: F("Rechnung"), absender: F("Stadtwerke Beispielstadt GmbH"), datum: F("2026-05-02") } };
  `);
  void f;
  const zeilen = await p.evaluate(() => [...document.querySelectorAll(".zeile-text strong")].map((s) => ({ text: s.textContent.replace(/\s+/g, " ").trim(), title: s.getAttribute("title") || "" })));
  const b2 = zeilen.find((z) => /Brief 2 von 3/.test(z.title)), b3 = zeilen.find((z) => /Brief 3 von 3/.test(z.title)), eigen = zeilen.find((z) => z.title.startsWith("Mein eigener Name.pdf"));
  soll(`Getrennter Brief heißt „Rechnung · Stadtwerke Beispielstadt · 02.04.2026“ (${b2 ? b2.text : "fehlt"})`, !!b2 && /^Rechnung · Stadtwerke Beispielstadt · 02\.04\.2026/.test(b2.text));
  soll(`Dateiname bleibt im Hinweis der Zeile (${b2?.title || "–"})`, !!b2 && b2.title === "Posteingang – Brief 2 von 3.pdf");
  soll(`Noch ungesiebter Brief behält „Brief 3 von 3“ (${b3 ? b3.text : "fehlt"})`, !!b3 && /Brief 3 von 3/.test(b3.text.replace(/ /g, " ")));
  soll(`Selbst umbenannte Datei behält ihren Namen (${eigen ? eigen.text : "fehlt"})`, !!eigen && /Mein eigener Name/.test(eigen.text));
  // am Handy: der Name wird hinten gekürzt, nicht in der Mitte („.2026“ ist keine Dateiendung)
  await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(300);
  const mitte = await p.evaluate(() => [...document.querySelectorAll(".zeile-text strong")].filter((s) => /Brief 2 von 3/.test(s.getAttribute("title") || "")).some((s) => !!s.querySelector(".mitte-name")));
  soll("Am Handy: Listenname hinten gekürzt, nicht in der Mitte zerschnitten", !mitte);
  await p.setViewportSize({ width: 1280, height: 900 });
  if (FOTOS) for (const w of [360, 1280]) { await p.setViewportSize({ width: w, height: w === 360 ? 740 : 800 }); await p.waitForTimeout(300);
    await p.locator("[data-fertig-titel]").first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/n1-listenname-${w}.png` }); }
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await ctx.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
console.log(`\nListenname: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
