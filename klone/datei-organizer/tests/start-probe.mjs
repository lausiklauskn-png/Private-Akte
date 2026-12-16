// Probe Start/Weitermachen (0.4.44 Punkt 2, HS3/Klaus 16.12.) gegen die gebaute App. Nur erfundene Dateien (Testordner).
//  · Tipp auf „Alles automatisch verarbeiten“ → im selben Bild „Startet …“ statt des Knopfs (am Tablet sah Klaus sekundenlang nichts)
//  · „Anhalten“, dann Schließen/Öffnen → bleibt angehalten, EIN Hauptknopf, kein zweiter Link „Weitermachen“
//  · Schließen während des Laufs → beim Öffnen sofort „Läuft weiter …“, kein Knopf, der Tipps schluckt
//   node tests/start-probe.mjs                      → grün
//   node tests/start-probe.mjs --wurzel <alter Stand> → Gegenprobe (vor Punkt 2): muss ROT werden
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

const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) { if (!FOTOS) return; for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(250);
  await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); } await p.setViewportSize({ width: 1280, height: 860 }); }
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner");
  await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /Dateien im Eingang/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});

  console.log("Tipp → sofort „Startet …“ (im selben Bild)");
  const sofort = await p.evaluate(() => new Promise((ok) => { const k = document.querySelector("[data-nachtlauf-starten]"); if (!k) return ok({ knopf: false });
    k.click(); requestAnimationFrame(() => ok({ knopf: true, zeile: !!document.querySelector('[data-nachtlauf="startet"], [data-nachtlauf="laeuft"]'), nochKnopf: !!document.querySelector("[data-nachtlauf-starten]") })); }));
  soll(`Nach dem Tipp im nächsten Bild eine Laufzeile, kein Knopf mehr (${JSON.stringify(sofort)})`, sofort.knopf && sofort.zeile && !sofort.nochKnopf);
  await p.waitForSelector('[data-nachtlauf="laeuft"]', { timeout: 60000 }).catch(() => {});
  // HS4 16.12.: gesperrte Wege nennen beim Antippen den Grund, öffnen aber nichts
  await p.locator("[data-stapel-oeffnen]").click({ timeout: 5000, force: true }).catch(() => {}); // force: Playwright wartet sonst bei aria-disabled; ein echter Tipp kommt an
  await p.waitForTimeout(300);
  const grund = await p.evaluate(() => ({ text: document.body.innerText, fenster: !!document.querySelector("[data-stapel-fenster], .stapel-fenster") }));
  soll("Tipp auf das gesperrte „Stapel prüfen“ nennt den Grund („erst „Anhalten““), öffnet nichts", /erst „Anhalten“/.test(grund.text) && !grund.fenster);

  console.log("„Anhalten“, dann schließen und öffnen → bleibt angehalten, EIN Weg");
  await p.locator("[data-nacht-anhalten]").click({ timeout: 20000 }).catch(() => {});
  // Schließen genau in dem Moment „Hält an …“ (Lauf noch nicht beendet): der gemerkte Stand sagt läuft + Halt-Wunsch
  await p.waitForSelector('[data-nachtlauf="angehalten"]', { timeout: 60000 }).catch(() => {});
  await p.evaluate(() => { const x = JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "{}"); localStorage.setItem("do-nachtlauf-v1", JSON.stringify({ ...x, laeuft: true, haltWunsch: true, fertig: undefined })); });
  const vorher = await p.evaluate(() => JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "{}"));
  await p.goto(basis + "version.json"); await p.evaluate((v) => localStorage.setItem("do-nachtlauf-v1", JSON.stringify(v)), vorher); // die Seite schreibt beim Schließen ihren Stand – danach den Augenblick wiederherstellen
  await p.goto(basis + "#ordner"); await p.waitForTimeout(3500);
  const h = await p.evaluate(() => ({ laeuft: !!document.querySelector('[data-nachtlauf="laeuft"], [data-nachtlauf="startet"]'), angehalten: document.querySelector('[data-nachtlauf="angehalten"]')?.textContent || "",
    knoepfe: [...document.querySelectorAll("[data-nachtlauf-starten]")].filter((x) => x.offsetParent).length, link: document.querySelectorAll("[data-nacht-weiter]").length }));
  soll(`Halt-Wunsch übersteht das Schließen: läuft nicht von selbst (${vorher.haltWunsch ? "Halt gemerkt" : "kein Halt"} → ${JSON.stringify(h)})`, !!vorher.haltWunsch && !h.laeuft && /Angehalten/.test(h.angehalten));
  await foto(p, "s2-angehalten-ein-weg", "[data-nachtlauf]");
  soll(`Ein Weg: genau ein Hauptknopf „Automatisch weitermachen“, kein zweiter Link (${h.knoepfe} Knopf, ${h.link} Link)`, h.knoepfe === 1 && h.link === 0);

  console.log("Schließen während des Laufs → beim Öffnen sofort „Läuft weiter …“, kein Knopf, der Tipps schluckt");
  await p.locator("[data-nachtlauf-starten]:visible").first().click().catch(() => {});
  await p.waitForSelector('[data-nachtlauf="laeuft"]', { timeout: 60000 }).catch(() => {});
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector("[data-nachtlauf]", { timeout: 15000 }).catch(() => {});
  const u = await p.evaluate(() => ({ zeile: document.querySelector("[data-nachtlauf]")?.getAttribute("data-nachtlauf") || "", text: document.querySelector("[data-nachtlauf]")?.textContent || "",
    knoepfe: [...document.querySelectorAll("[data-nachtlauf-starten]")].filter((x) => x.offsetParent).length }));
  await foto(p, "s3-laeuft-weiter", "[data-nachtlauf]");
  soll(`Gleich nach dem Öffnen: Laufzeile „Läuft weiter …“ oder schon „läuft“, kein Weiter-Knopf (${JSON.stringify(u)})`, (u.zeile === "startet" && /Läuft weiter/.test(u.text) || u.zeile === "laeuft") && u.knoepfe === 0);
  await p.waitForSelector('[data-nachtlauf="laeuft"]', { timeout: 60000 }).catch(() => {});
  soll("Der Lauf läuft danach wirklich weiter", await p.locator('[data-nachtlauf="laeuft"]').count() === 1);
  await p.locator("[data-nacht-anhalten]").click().catch(() => {});
  await p.waitForSelector('[data-nachtlauf="angehalten"], [data-nachtlauf="fertig"]', { timeout: 60000 }).catch(() => {});

  console.log("0.4.44 Punkt 3: feste Nummer je Datei – nach einem Neustart zählt der Lauf nicht zurück");
  const nrAus = (t) => Number((t || "").match(/PDF (\d+) von/)?.[1] || 0);
  await p.locator("[data-nachtlauf-starten]:visible").first().click().catch(() => {});
  await p.waitForFunction(() => { const m = (document.querySelector('[data-nachtlauf="laeuft"]')?.textContent || "").match(/PDF (\d+) von/); return m && Number(m[1]) >= 3 && Number(m[1]) % 6 !== 1; }, null, { timeout: 120000 }).catch(() => {});
  const k = nrAus(await p.locator('[data-nachtlauf="laeuft"]').textContent().catch(() => ""));
  const erl = await p.evaluate(() => (JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "{}").erledigt || []).length);
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => /PDF \d+ von/.test(document.querySelector('[data-nachtlauf="laeuft"]')?.textContent || ""), null, { timeout: 60000 }).catch(() => {});
  const j = nrAus(await p.locator('[data-nachtlauf="laeuft"]').textContent().catch(() => ""));
  soll(`Erledigt je Datei gesichert (bei „PDF ${k}“ schon ${erl} erledigt, nicht erst nach 6)`, k >= 3 && erl >= k - 1);
  soll(`Nach dem Neustart geht es bei derselben oder einer späteren Nummer weiter (vorher ${k}, danach ${j})`, j >= k && k > 0);
  await p.locator("[data-nacht-anhalten]").click().catch(() => {});
  await p.waitForSelector('[data-nachtlauf="angehalten"], [data-nachtlauf="fertig"]', { timeout: 60000 }).catch(() => {});
  console.log("Vor dem ersten PDF angehalten: nie „PDF 0“");
  const v0 = await p.evaluate(() => JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "{}"));
  await p.goto(basis + "version.json"); await p.evaluate((v) => localStorage.setItem("do-nachtlauf-v1", JSON.stringify({ ...v, erledigt: [], pfade: [], laeuft: true, haltWunsch: true, fertig: undefined })), v0);
  await p.goto(basis + "#ordner"); await p.waitForTimeout(2500);
  const t0 = await p.locator("[data-nachtlauf]").first().textContent().catch(() => "");
  soll(`Angehalten vor dem ersten PDF: „noch nicht begonnen“, kein „PDF 0“ (${(t0 || "").slice(0, 90)})`, /noch nicht begonnen/.test(t0 || "") && !/PDF 0 /.test(t0 || ""));
  await p.goto(basis + "version.json"); await p.evaluate((v) => localStorage.setItem("do-nachtlauf-v1", JSON.stringify(v)), v0); await p.goto(basis + "#ordner"); await p.waitForTimeout(1500);

  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await ctx.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
console.log(`\nStart/Weitermachen: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
