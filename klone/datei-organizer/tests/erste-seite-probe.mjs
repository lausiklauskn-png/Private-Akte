// Probe „Erste Bildschirmseite“ (0.4.45, HS4/Klaus 17.12.2026, Tablet-Test 0.4.44) gegen die gebaute App (app/). 275 erfundene Dateien.
//  · grüne Zusammenfassung „✓ n fertig · m unsicher“ ohne Scrollen (Ordner und Sortieren), Tipp zeigt alle Fertigen
//  · jede Liste ab Werk zu: höchstens 8 Zeilen, „Alle n zeigen ▾“ → volle Länge (kein innerer Scroll), „Weniger zeigen ▴“ → 8; Zustand gemerkt
//  · bei 1280×800 und 360×740: Zusammenfassung, Listenkopf und „Mit großer KI sortieren“ ohne Scrollen sichtbar
//  · Finden: Text jeder Auswahl ganz sichtbar (auch 150 %), Wurzel „Alle Dateien“ zählt die Dateien, die rechte Liste ist nie leer
//   node tests/erste-seite-probe.mjs                        → grün
//   node tests/erste-seite-probe.mjs --wurzel <alter Stand> → Gegenprobe (0.4.44): muss ROT werden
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
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const FOTOS = process.env.DO_FOTOS;

// 275 erfundene Textdateien: die meisten eindeutig (Rechnung mit Absender und Datum), ein Teil unsicher
const ABSENDER = ["Stadtwerke Beispielstadt GmbH", "Beispiel Versicherung AG", "Finanzamt Musterstadt", "Hausverwaltung Probe GmbH", "Zahnarztpraxis Dr. Beispiel"];
const dateien = Array.from({ length: 275 }, (_, i) => ({ name: `Brief_${String(i + 1).padStart(3, "0")}.txt`, mimeType: "text/plain",
  buffer: Buffer.from(i % 5 === 4 ? `Notiz ${i}\nirgendwas ohne Absender` : `${ABSENDER[i % 5]}\nMusterweg ${i % 40 + 1}, 12345 Beispielstadt\n\nRechnung Nr. R-${1000 + i}\nDatum: ${String(i % 28 + 1).padStart(2, "0")}.11.2026\n\nSehr geehrte Familie Beispiel,\nbitte zahlen Sie 48,50 EUR bis zum 15.12.2026.\n\nMit freundlichen Grüßen\n${ABSENDER[i % 5]}`) }));

const browser = await chromium.launch();
const sichtbarOhneScroll = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { oben: Math.round(r.top), unten: Math.round(r.bottom), h: window.innerHeight, ok: r.top >= 0 && r.top + Math.min(r.height, 28) <= window.innerHeight }; }, sel);
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await k.newPage(); p.setDefaultTimeout(10000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles(dateien);
  await p.waitForFunction(() => /275 Dateien|275 im Eingang/.test(document.body.innerText) && !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(700); }
  await p.waitForTimeout(600);

  for (const [b, h] of [[1280, 800], [360, 740]]) {
    await p.setViewportSize({ width: b, height: h });
    console.log(`Erste Bildschirmseite ${b}×${h}`);
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(500); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
    const zf = await sichtbarOhneScroll(p, "[data-zusammenfassung]");
    soll(`Ordner: grüne Zusammenfassung ohne Scrollen (${JSON.stringify(zf)})`, !!zf?.ok && /\d+ fertig/.test(await p.locator("[data-zusammenfassung]").innerText().catch(() => "")));
    const kopf = await sichtbarOhneScroll(p, '[data-liste-kopf="ordner"]');
    soll(`Ordner: Listenkopf „Dateien 275“ ohne Scrollen (${JSON.stringify(kopf)})`, !!kopf?.ok && /275/.test(await p.locator('[data-liste-kopf="ordner"]').innerText().catch(() => "")));
    if (FOTOS) await p.screenshot({ path: `${FOTOS}/erste-seite-ordner-${b}.png` });
    await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
    const zf2 = await sichtbarOhneScroll(p, "[data-zusammenfassung]");
    const ki = await sichtbarOhneScroll(p, "[data-ki-sortieren], [data-ki-karte]");
    const lk = await sichtbarOhneScroll(p, "[data-liste-kopf]");
    soll(`Sortieren: Zusammenfassung, „Mit großer KI sortieren“ und Listenkopf ohne Scrollen (${JSON.stringify({ zf2, ki, lk })})`, !!zf2?.ok && !!ki?.ok && !!lk?.ok);
    if (FOTOS) await p.screenshot({ path: `${FOTOS}/erste-seite-sortieren-${b}.png` });
  }
  await p.setViewportSize({ width: 1280, height: 800 });

  console.log("Listen: 8 Zeilen, Alle zeigen, Weniger zeigen, gemerkt");
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
  const zeilen = () => p.locator("[data-liste-kasten=ordner] > *").count();
  const kasten = () => p.evaluate(() => { const e = document.querySelector("[data-liste-kasten=ordner]"); return e ? { sh: e.scrollHeight, ch: e.clientHeight } : null; });
  soll(`Ordner-Liste zu: höchstens 8 Zeilen (${await zeilen()})`, (await zeilen()) > 0 && (await zeilen()) <= 8);
  await p.locator("[data-liste-mehr=ordner]").click().catch(() => {}); await p.waitForTimeout(300);
  const kn = await kasten();
  soll(`„Alle 275 zeigen ▾“ → volle Länge, kein innerer Scroll (${await zeilen()} Zeilen, ${JSON.stringify(kn)})`, (await zeilen()) === 275 && !!kn && kn.sh <= kn.ch + 2);
  await p.reload(); await p.waitForTimeout(1200);
  soll(`Zustand gemerkt: nach Neuladen weiter offen (${await zeilen()})`, (await zeilen()) === 275);
  await p.locator("[data-liste-mehr=ordner]").click().catch(() => {}); await p.waitForTimeout(300);
  soll(`„Weniger zeigen ▴“ → wieder 8 (${await zeilen()})`, (await zeilen()) <= 8);
  await p.locator('[data-liste-kopf="ordner"]').click().catch(() => {}); await p.waitForTimeout(300);
  soll(`Kopfzeile mit Zahl klappt ebenso (${await zeilen()})`, (await zeilen()) === 275);
  await p.locator('[data-liste-kopf="ordner"]').click().catch(() => {});

  console.log("Zusammenfassung: Tipp zeigt alle Fertigen");
  const text = await p.locator("[data-zusammenfassung]").innerText().catch(() => "");
  const n = Number(text.match(/(\d+) fertig/)?.[1] || 0);
  await p.locator("[data-zusammenfassung]").click().catch(() => {}); await p.waitForTimeout(800);
  const fertig = await p.locator("[data-liste-kasten=fertig] [data-sicher-zeile], [data-liste-kasten=fertig] .pruef-zeile").count();
  soll(`„${text.replace(/\s+/g, " ").trim()}“ → Sortieren, „Fertig sortiert“ ganz offen (${fertig} von ${n})`, /sortieren/.test(p.url()) && n > 8 && fertig === n);
  if (FOTOS) { await p.locator("[data-sicherliste]").scrollIntoViewIfNeeded().catch(() => {}); }

  console.log("Finden");
  await p.evaluate(() => { location.hash = "finden"; }); await p.waitForTimeout(500);
  await p.selectOption("[data-sicht]", "pruefen").catch(() => {}); await p.waitForTimeout(300);
  for (const s of [1, 1.5]) {
    await p.evaluate((s) => { document.documentElement.style.fontSize = `${16 * s}px`; }, s); await p.waitForTimeout(200);
    const sel = await p.evaluate(() => [...document.querySelectorAll("main select")].map((e) => { const cs = getComputedStyle(e); const inhalt = e.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); return { hoch: e.clientHeight, inhalt, schrift: parseFloat(cs.fontSize), ok: inhalt >= parseFloat(cs.fontSize) * 1.15 }; }));
    soll(`Auswahl „Sortieren“ bei ${s * 100} %: Text ganz sichtbar, Feld wächst mit (höchstens 1,875 rem) (${JSON.stringify(sel)})`, sel.length > 0 && sel.every((x) => x.ok && x.hoch <= 30 * s + 1));
  }
  await p.evaluate(() => { document.documentElement.style.fontSize = ""; });
  const wz = await p.locator("[data-wurzel] [data-wurzel-zahl], [data-wurzel] .zahl").first().innerText().catch(() => "");
  soll(`Wurzel „Alle Dateien“ zählt die Dateien (${wz})`, Number(wz) >= 270);
  await p.evaluate(() => localStorage.setItem("do-finden-liste-zu", "1")); await p.reload(); await p.waitForTimeout(1000);
  await p.evaluate(() => { location.hash = "finden"; }); await p.waitForTimeout(500);
  const r = await p.locator("[data-liste-rollen] li").count();
  soll(`Rechte Liste „Alle Dateien“ nie leer, auch nach altem „zu“ (${r} Zeilen, höchstens 8)`, r > 0 && r <= 8);
  if (FOTOS) for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/finden-${b}.png` }); }
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await k.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
console.log(`Erste Bildschirmseite: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
