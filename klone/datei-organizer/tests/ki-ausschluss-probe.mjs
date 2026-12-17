// Probe Ausschlussverfahren (HS4 17.12.2026): die KI soll aus den übrigen Unterlagen schließen, statt zu fragen.
// Erfunden: Beispielwerk Nord GmbH Jan–Okt 2024 (Kündigung zum 31.10.), Mustertechnik Süd GmbH ab 01.11.2024,
// eine Gehaltsabrechnung Mai 2024 ohne Arbeitgeber, dazu ein Brief einer Privatperson.
//  · der Auftrag enthält die Ausschluss-Regel und eine Übersicht aller Kennungen mit Datum/Art/Absender
//  · in der Übersicht nur Firmen als Absender, nie die Privatperson
//  · eine Antwort „Ausschluss: …“, sicher mittel, zeigt den Grund an der Zeile
//   node tests/ki-ausschluss-probe.mjs                        → grün
//   node tests/ki-ausschluss-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden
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
const abr = (monat, firma) => `${firma ? `${firma}\nPersonalabteilung\n` : ""}Gehaltsabrechnung ${monat} 2024\nBrutto 3.100,00 EUR\nLohnsteuer 412,00 EUR\nAuszahlung 2.050,00 EUR`;
const A = "Beispielwerk Nord GmbH", B = "Mustertechnik Süd GmbH";
const DATEIEN = [
  txt("abr_01.txt", `${abr("Januar", A)}\nDatum: 31.01.2024`),
  txt("abr_03.txt", `${abr("März", A)}\nDatum: 31.03.2024`),
  txt("abr_05.txt", `${abr("Mai", "")}\nDatum: 31.05.2024`),
  txt("kuendigung.txt", `${A}\nPersonalabteilung\nKündigung des Arbeitsverhältnisses\nwir bestätigen Ihre Kündigung zum 31.10.2024.\nDatum: 15.08.2024`),
  txt("vertrag_b.txt", `${B}\nArbeitsvertrag\nBeginn des Arbeitsverhältnisses: 01.11.2024\nDatum: 20.09.2024`),
  txt("abr_11.txt", `${abr("November", B)}\nDatum: 30.11.2024`),
  txt("privat.txt", "Ole Brink\nAhornweg 3\nLieber Nachbar, danke für die Hilfe beim Umzug.\nDatum: 02.06.2024"),
];
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript(() => { window.__kopiert = []; window.open = () => null;
    try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
    try { localStorage.setItem("do-ki-weg", "kopieren"); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ } });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles(DATEIEN);
  await p.waitForFunction((n) => !document.querySelector("[data-ladeanzeige]") && new RegExp(`${n} Dateien|${n} im Eingang`).test(document.body.innerText), DATEIEN.length, { timeout: 60000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(300);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(500); }
  await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
  await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
  const auftrag = (await p.evaluate(() => window.__kopiert.at(-1))) || "";
  soll("Auftrag enthält die Ausschluss-Regel (nur fragen, wenn zwei oder mehr Möglichkeiten bleiben; „Ausschluss:“ als Grund)",
    /prüfe, ob die Antwort aus den übrigen Unterlagen/.test(auftrag) && /zwei oder mehr Möglichkeiten/.test(auftrag) && /„Ausschluss:“/.test(auftrag), auftrag.slice(0, 80));
  const ueb = auftrag.split("Übersicht aller Schriftstücke")[1]?.split("\n=== ")[0] || "";
  const zeilen = ueb.split("\n").filter((l) => /^- D\d+/.test(l));
  soll(`Übersicht über alle ${DATEIEN.length} Kennungen (${zeilen.length})`, zeilen.length === DATEIEN.length);
  soll("Übersicht nennt die Firmen und Daten (Beispielwerk Nord … 2024-01-31, Mustertechnik Süd … ab November)",
    zeilen.some((l) => /Beispielwerk Nord/.test(l) && /2024-01-31|31\.01\.2024/.test(l)) && zeilen.some((l) => /Mustertechnik Süd/.test(l)));
  soll("Übersicht ohne Privatperson und ohne Anschrift (kein „Ole Brink“, kein „Ahornweg“)", !!ueb && !/Ole|Brink|Ahornweg/.test(ueb), zeilen.join(" | ").slice(0, 300));
  // Antwort der KI: Mai-Abrechnung per Ausschluss zu A
  const id = auftrag.match(/⟦AUFTRAG (S[^⟧]+)⟧/)?.[1] || "";
  const kMai = [...auftrag.matchAll(/=== (D\d+) ===\n([^=]*)/g)].find((m) => /Gehaltsabrechnung Mai/.test(m[2]))?.[1] || "D03";
  const alle = [...auftrag.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
  const plan = { auftrag: id, plan: alle.map((kk) => ({ kennung: kk, bereich: "Rente, Arbeit & Sozialversicherung", fristen: [], art: "Abrechnung", begruendung: kk === kMai ? "Ausschluss: Mai 2024 nur Beispielwerk Nord GmbH, Kündigung zum 31.10." : "Lohn", sicher: kk === kMai ? "mittel" : "hoch" })) };
  const feld = p.locator("label.feld:has-text('Antwort der KI') textarea"); if (await feld.count()) await feld.fill("```json\n" + JSON.stringify(plan) + "\n```");
  await p.locator("[data-ki-lesen]").click().catch(() => {}); await p.waitForTimeout(500);
  const zeile = await p.locator(`[data-ki-zeile="${kMai}"]`).innerText().catch(() => "");
  soll(`Zeile ${kMai} zeigt „mittel · Ausschluss: …“`, /mittel/.test(zeile) && /Ausschluss: Mai 2024/.test(zeile), zeile.slice(0, 160));
  soll("keine Fehler in Seite und Konsole", fehler.length === 0, fehler.slice(0, 3).join(" | "));
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); } // rot genug = Fehlercode (die CI erwartet bei der Gegenprobe einen Fehlercode)
console.log(`Ausschluss: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
