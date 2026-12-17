// Probe „unsicher“ und Auge (0.4.45, HS4/Klaus 17.12.2026, Tablet: „ein einziges unsicheres Nebenfeld macht die ganze Datei unsicher“,
// „Auge gibt keine Rückmeldung“). Nur erfundene Dateien.
//  · Meldebescheinigung (Art + Bereich sicher, Person offen) → nicht „unsicher“, steht unter „Fertig sortiert“ mit Hinweis „Person?“, nicht im Filter
//  · Autoglas-Rechnung mit amtl. Kennzeichen → Bereich „Auto & Mobilität“ sicher, Fahrzeug im Steckbrief, nicht als Person
//  · unklare Notiz (Bereich offen) → bleibt „unsicher“
//  · Auge an einem Foto: innerhalb 100 ms gedrückt und vier Punkte bzw. das Bild – kein Tipp ohne Rückmeldung
//   node tests/unsicher-probe.mjs                        → grün
//   node tests/unsicher-probe.mjs --wurzel <alter Stand> → Gegenprobe (vor 0.4.45 A/B): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const G = process.argv.includes("--wurzel");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const FOTOS = process.env.DO_FOTOS;

const txt = (name, s) => ({ name, mimeType: "text/plain", buffer: Buffer.from(s) });
const MELDE = txt("Meldebescheinigung_2025.txt", "Musterbau Technik GmbH\nIndustriestraße 4, 00000 Beispielstadt\nMeldebescheinigung zur Sozialversicherung\nJahresmeldung 2025\nVersicherungsnummer 00 000000 X 000\nName des Versicherten Paula Erfunden\nBeitragsgruppe 1111\nZeitraum 01.01.2025 – 31.12.2025\nBruttoarbeitsentgelt 30.000 €");
const GLAS = txt("Autoglas_Rechnung.txt", "Glasblitz Autoglas Service\nRechnung Nr. 4711\nDatum: 03.11.2026\nFahrzeug: amtl. Kennzeichen XY-AB 123\nScheibentausch Frontscheibe\nGesamt 480,00 € inkl. 19 % USt");
const NOTIZ = txt("Notiz_unklar.txt", "Notiz\nDienstag nicht vergessen, das Ding mitbringen. Danke!");
const NOTIZEN = Array.from({ length: 24 }, (_, i) => txt(`Zettel_${String(i + 1).padStart(2, "0")}.txt`, `Zettel ${i + 1}\nNicht vergessen: das Ding Nummer ${i + 1} mitbringen.`));
const FOTO = { name: "Foto_Zettel.png", mimeType: "image/png", buffer: await readFile(join(fileURLToPath(new URL("..", import.meta.url)), "src/public/icon-192.png")) };

const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript(() => { try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true, doppelt: true, aehnlich: true, finden: true })); } catch { /* */ } });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles([MELDE, GLAS, NOTIZ, FOTO, ...NOTIZEN]);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /28 Dateien|28 im Eingang/.test(document.body.innerText), null, { timeout: G ? 20000 : 60000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(600); }
  await p.waitForTimeout(500);

  console.log("„unsicher“ nur bei Art oder Bereich");
  const melde = p.locator('[data-sicher="Meldebescheinigung_2025.txt"]');
  soll("Meldebescheinigung (nur Person offen) steht unter „Fertig sortiert“, nicht unter „Bitte prüfen“", await melde.count() === 1, await p.locator("main").innerText().catch(() => "").then((t) => t.slice(0, 300)));
  soll("… mit Hinweis „Person?“ an der Zeile (leise, kein roter Knopf)", await melde.locator('[data-offen-feld="betrifft"]').count() === 1 && /Person\?/.test(await melde.innerText().catch(() => "")));
  const zf = await p.locator("[data-zusammenfassung]").innerText().catch(() => "");
  soll(`Zusammenfassung zählt nur Art/Bereich offen als unsicher („${zf.trim()}“)`, /25 unsicher/.test(zf));
  soll("Unklare Notiz (Bereich offen) bleibt unsicher", await p.locator('[data-sicher="Notiz_unklar.txt"]').count() === 0);

  console.log("Eine Zählweise: „Unsichere zeigen (n)“ = Zusammenfassung; Bestätigtes nie unsicher");
  await melde.locator("[data-sicher-haken]").check().catch(() => {}); await p.waitForTimeout(300);
  soll("Haken an der Meldebescheinigung: „Person?“ ist weg (alle Felder bestätigt)", await melde.locator("[data-offen-feld]").count() === 0);
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
  const nUns = Number(((await p.locator("[data-nur-pruefen]").innerText().catch(() => "")) || "").match(/\((\d+)\)/)?.[1] || -1);
  soll(`Ordner: „Unsichere zeigen (${nUns})“ zählt wie die Zusammenfassung (25)`, nUns === 25);
  console.log("Schnellwahl 20 · 30 · 50");
  const stufen = await p.locator("[data-ordner-schnell] [data-schnellwahl]").allInnerTexts().catch(() => []);
  soll(`Neben „Alle“ nur Stufen kleiner als die Gesamtzahl (${stufen.join("·")} bei 28)`, stufen.join(",") === "20");
  await p.locator('[data-ordner-schnell] [data-schnellwahl="20"]').click().catch(() => {}); await p.waitForTimeout(150);
  soll("„20“ wählt die ersten 20 und ist hervorgehoben", Number(await p.locator("[data-ordner-liste] [data-gewaehlt-zahl]").getAttribute("data-gewaehlt-zahl").catch(() => "0")) === 20 && await p.locator('[data-schnellwahl="20"][aria-pressed="true"]').count() === 1);
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);

  console.log("Kennzeichen → Auto & Mobilität, Fahrzeug statt Person");
  const glas = p.locator('[data-sicher="Autoglas_Rechnung.txt"]');
  soll("Autoglas-Rechnung mit Kennzeichen unter „Fertig sortiert“", await glas.count() === 1);
  await glas.locator("[data-auge]").click().catch(() => {}); await p.waitForTimeout(300);
  const sb = await p.locator('[data-steckbrief="Autoglas_Rechnung.txt"]').innerText().catch(() => "");
  soll(`Steckbrief: Bereich Auto & Mobilität, Fahrzeug XY-AB 123, Person nicht „Fahrzeug …“`, /Auto & Mobilität/.test(sb) && await p.locator('[data-steckbrief="Autoglas_Rechnung.txt"] [data-fahrzeug]').innerText().catch(() => "") === "XY-AB 123" && !/Person\s*\n?\s*Fahrzeug/.test(sb), sb.slice(0, 200));
  await glas.locator("[data-auge]").click().catch(() => {});

  console.log("Auge: sofort Rückmeldung");
  await p.evaluate(() => { location.hash = "finden"; }); await p.waitForTimeout(500);
  await p.locator("[data-suchfeld] input").fill("Foto_Zettel").catch(() => {}); await p.waitForTimeout(400);
  const auge = p.locator("[data-auge]").first();
  const ms = await auge.evaluate((b) => new Promise((ok) => { const t0 = performance.now(); b.click();
    const sieh = () => { const sb = document.querySelector("[data-steckbrief]"); const da = b.getAttribute("aria-pressed") === "true" && !!sb && (!!sb.querySelector("[data-vorschau-laedt] [data-stapel-aktiv]") || !!sb.querySelector("img.vorschau-bild"));
      if (da) ok(Math.round(performance.now() - t0)); else if (performance.now() - t0 > 1500) ok(-1); else requestAnimationFrame(sieh); }; requestAnimationFrame(sieh); })).catch(() => -1);
  soll(`Auge: gedrückt und Punkte bzw. Vorschau nach ${ms} ms (≤ 100 ms)`, ms >= 0 && ms <= 100);
  await p.waitForSelector('[data-steckbrief] img.vorschau-bild', { timeout: G ? 3000 : 10000 }).catch(() => {});
  soll("Foto erscheint im Steckbrief ohne zweiten Tipp, Punkte danach weg", await p.locator("[data-steckbrief] img.vorschau-bild").count() === 1 && await p.locator("[data-vorschau-laedt]").count() === 0);
  if (FOTOS) { const fs = await import("node:fs"); fs.mkdirSync(FOTOS, { recursive: true });
    for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
      await melde.scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/person-offen-${b}.png` }); } await p.setViewportSize({ width: 1280, height: 900 }); }
  soll("keine Fehler in Seite und Konsole", fehler.length === 0, fehler.slice(0, 3).join(" | "));
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); } // rot genug = Fehlercode (die CI erwartet bei der Gegenprobe einen Fehlercode)
console.log(`Unsicher/Auge: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
