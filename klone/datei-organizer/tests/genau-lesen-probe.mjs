// Probe „Nochmal genau lesen“ und „Text bearbeiten“ (0.4.45 Punkt 7 Teil 2, HS4/Klaus 17.12.2026) gegen die gebaute App (app/).
// Erfundene Pensionskasse als Scan ohne Textebene; die Texterkennung stellt die Hülle (DO_RAHMEN.ocr): zuerst schlecht gelesen (viele unsichere
// Wörter, „Pemsionskasse“), nach „Nochmal genau lesen“ gut lesbar. Geprüft:
//  · Brief mit „Seite 1 schlecht gelesen“: im Steckbrief Grund + Knopf „Nochmal genau lesen“
//  · „Text bearbeiten“: Text gespeichert, berichtigtes Wort als Lernpaar gemerkt (nur auf dem Gerät), Angaben neu vorgeschlagen
//  · „Nochmal genau lesen“: liest mit „Genau“ (Lesart der Hülle), stellt die Wahl danach zurück, das Lernpaar wirkt beim Lesen, der Grund ist weg
//   node tests/genau-lesen-probe.mjs                        → grün
//   node tests/genau-lesen-probe.mjs --wurzel <alter Stand> → Gegenprobe (vor Punkt 7 Teil 2): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import vm from "node:vm";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : HIER;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) { if (!FOTOS) return; for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(250);
  await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); } await p.setViewportSize({ width: 1280, height: 860 }); }

// ---------- Scan ohne Textebene (pdf-lib in Node, nur Flächen) ----------
const ctx = { self: {}, window: {}, setTimeout, clearTimeout, setImmediate, queueMicrotask }; vm.createContext(ctx);
vm.runInContext(readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8") + ";this.__x = self.PDFLib || window.PDFLib || PDFLib; this.__liste = (...a) => a;", ctx);
const { PDFDocument, rgb } = ctx.__x;
const doc = await PDFDocument.create(); const seite = doc.addPage(ctx.__liste(595.28, 841.89));
for (let i = 0; i < 18; i++) seite.drawRectangle({ x: 60, y: 780 - i * 36, width: 300 + (i % 4) * 40, height: 10, color: rgb(0.2, 0.2, 0.2) });
const SCAN = Buffer.from(await doc.save({ useObjectStreams: false }));

const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await k.addInitScript(() => {
    // Texterkennung der Hülle: zuerst schlecht (alle Wörter unsicher), nach window.__besser gut lesbar – „Pemsionskasse“ bleibt falsch gelesen
    window.__lesart = "schnell"; window.__besser = false; window.__beiOcr = [];
    const z = (text, y, h = 1.4, alle = false) => ({ text, y, h, x: 8, w: 60, ...(alle ? { unsicher: [...text.matchAll(/\S+/g)].map((m) => ({ s: m.index, l: m[0].length })) } : {}) });
    window.DO_RAHMEN = { name: "Probe-Akte", uebergeben: async () => ({ ok: true }),
      ocr: async () => { window.__beiOcr.push(window.__lesart); const s = !window.__besser;
        return [z("Pemsionskasse Musterland VVaG", 3), z("Jährliche Mitteilung 2023", 10, 3), z("Herrn Max Probe", 18), z("Ahornweg 3", 20), z("54321 Probehausen", 22), z("Stand 31.12.2023", 27),
          z("Sehr geehrter Herr Probe,", 34), ...Array.from({ length: 16 }, (_, i) => z(`Ihre Anwartschaft beträgt laut Satzung jährlich Zeile ${i + 1}`, 40 + i * 2, 1.4, s)), z("Mit freundlichen Grüßen", 80)]; },
      lesart: { lesen: () => window.__lesart, waehlen: (w) => { window.__lesart = w; }, hoeren: () => () => {}, hilfe: "" } };
  });
  const p = await k.newPage(); p.setDefaultTimeout(10000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles({ name: "Kasse.pdf", mimeType: "application/pdf", buffer: SCAN });
  await p.waitForSelector("[data-stapel-hintergrund]", { timeout: 20000 });
  await p.locator("[data-stapel-hintergrund]").click();
  await p.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(800);
  const gr0 = await p.evaluate(() => JSON.parse(localStorage.getItem("do-pruefgruende-v1") || "{}"));
  const pfad = Object.keys(gr0).find((x) => (gr0[x] || []).some((g) => /schlecht gelesen/.test(g)));
  soll(`Lauf: der Brief trägt „Seite 1 schlecht gelesen“ (${JSON.stringify(gr0)})`, !!pfad);

  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600);
  for (let i = 0; i < 6 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(500); }
  await p.locator("[data-auge]").first().click();
  const knopf = p.locator("[data-steckbrief] [data-genau-lesen]");
  soll("Steckbrief: Grund „Seite 1 schlecht gelesen“ und Knopf „Nochmal genau lesen“", await knopf.count() === 1 && /Seite 1 schlecht gelesen/.test(await p.locator("[data-schlecht-gelesen]").innerText().catch(() => "")) && /Nochmal genau lesen/.test(await knopf.innerText().catch(() => "")));
  await foto(p, "genau-lesen-knopf", "[data-schlecht-gelesen]");

  console.log("Text bearbeiten → Lernpaar");
  await p.locator("[data-erkannter-text] summary").click().catch(() => {});
  await p.locator("[data-text-bearbeiten]").click().catch(() => {});
  const feld = p.locator("[data-text-feld]");
  soll("„Text bearbeiten“ öffnet ein Feld mit dem erkannten Text", await feld.count() === 1 && /Pemsionskasse/.test(await feld.inputValue().catch(() => "")));
  await foto(p, "genau-lesen-text-bearbeiten", "[data-text-feld]");
  if (await feld.count()) { await feld.fill((await feld.inputValue()).replace("Pemsionskasse", "Pensionskasse")); await p.locator("[data-text-speichern]").click(); }
  await p.waitForTimeout(900);
  const paare = await p.evaluate(() => JSON.parse(localStorage.getItem("do-lernpaare-v1") || "[]"));
  soll(`Lernpaar gemerkt: Pemsionskasse → Pensionskasse (${JSON.stringify(paare)})`, paare.some((x) => x.alt === "Pemsionskasse" && x.neu === "Pensionskasse"));
  const meldung = await p.locator("body").innerText();
  soll("Meldung: Text gespeichert, 1 Wort gemerkt", /Text gespeichert/.test(meldung) && /1 Wort gemerkt/.test(meldung));
  const liste = () => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok(t.result?.dateien || []); }; t.onerror = () => ok([]); }; r.onerror = () => ok([]); }));
  const d1 = (await liste()).find((x) => x.pfad === pfad);
  soll(`Text gespeichert und neu gesiebt (Absender: ${d1?.felder?.absender?.wert})`, /Pensionskasse Musterland/.test(d1?.volltext || "") && !/Pemsionskasse/.test(d1?.volltext || ""));

  console.log("Nochmal genau lesen");
  await p.evaluate(() => { window.__besser = true; window.__beiOcr = []; });
  await knopf.click().catch(() => {});
  const weg = await p.waitForSelector("[data-schlecht-gelesen]", { state: "detached", timeout: 60000 }).then(() => true).catch(() => false);
  const o = await p.evaluate(() => ({ bei: window.__beiOcr, jetzt: window.__lesart }));
  soll(`Liest mit „Genau“ (Lesart bei jeder Seite: ${JSON.stringify(o.bei)}) und stellt danach „${o.jetzt}“ zurück`, o.bei.length >= 1 && o.bei.every((x) => x === "genau") && o.jetzt === "schnell");
  const gr1 = await p.evaluate(() => JSON.parse(localStorage.getItem("do-pruefgruende-v1") || "{}"));
  soll(`Danach gut lesbar: Grund und Knopf weg (${JSON.stringify(gr1[pfad] || [])})`, weg && !(gr1[pfad] || []).some((g) => /schlecht gelesen/.test(g)));
  await p.waitForTimeout(900);
  const d2 = (await liste()).find((x) => x.pfad === pfad);
  soll("Das Lernpaar wirkt beim Lesen: „Pensionskasse“ statt „Pemsionskasse“ im neuen Text", /Pensionskasse Musterland/.test(d2?.volltext || "") && !/Pemsionskasse/.test(d2?.volltext || ""));
  soll(`Meldung „Genau gelesen … alle Seiten gut lesbar“`, /Genau gelesen \(1 Seite\) – alle Seiten gut lesbar/.test(await p.locator("body").innerText()));
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await k.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
console.log(`Genau lesen / Text bearbeiten: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
