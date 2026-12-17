// Probe Kennungen und Rückfragen (HS4/Klaus 17.12.2026: „die KI fragt nach D12, D4, D01 … – ich muss raten, welche Datei das ist“).
// Erfundene Dateien, eine mit Personennamen im Dateinamen.
//  · im Auftrag stehen keine Dateinamen (auch nicht der mit dem Namen)
//  · „Kennungen (n)“: D01 = Dateiname als Textlink, Tipp öffnet den Steckbrief
//  · Rückfragen einfügen → jede Frage mit ihrer Datei; Antwort mit echtem Namen → kopiert wird verdeckt (Platzhalter statt Name)
//   node tests/ki-kennungen-probe.mjs                        → grün
//   node tests/ki-kennungen-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden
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
const DATEIEN = [
  txt("20261211-2303 – Brief 1 von 3.txt", "Notiz zum Verein\nDas Sommerfest findet am Samstag statt. Bitte Kuchen mitbringen.\nGezeichnet der Vorstand"),
  txt("Brief an Erika Mustermann.txt", "Liebe Erika Mustermann,\nwir laden dich zum Treffen am Dienstag ein. Bitte gib Bescheid.\nViele Grüße"),
  txt("scan_0007.txt", "Zettel\nDas Ding nicht vergessen, am Montag mitbringen.\nDanke"),
];
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript(() => { window.__kopiert = []; window.open = () => null;
    try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
    try { localStorage.setItem("do-ki-rueckfragen", "an"); localStorage.setItem("do-ki-weg", "kopieren"); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ } });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles(DATEIEN);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /3 Dateien|3 im Eingang/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(300);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(500); }
  await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
  await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
  const auftrag = (await p.evaluate(() => window.__kopiert.at(-1))) || "";
  soll("Auftrag ohne Dateinamen (kein „Mustermann“, kein „Brief an“, kein „scan_0007“)", !!auftrag && !/Mustermann|Brief an|scan_0007|20261211/.test(auftrag), auftrag.slice(0, 120));
  const kn = [...auftrag.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
  await p.locator("[data-ki-kennungen] summary").click().catch(() => {});
  const namen = await p.locator("[data-ki-kennungen] [data-ki-kennung-datei]").allInnerTexts().catch(() => []);
  soll(`„Kennungen (${namen.length})“: jede Kennung mit ihrem Dateinamen (${kn.join(",")})`, kn.length === 3 && namen.length === 3 && namen.some((n) => /Brief an Erika/.test(n)));
  await p.locator("[data-ki-kennungen] [data-ki-kennung-datei]").first().click().catch(() => {}); await p.waitForTimeout(300);
  soll("Tipp auf den Dateinamen öffnet den Steckbrief", await p.locator("[data-ki-kennungen] [data-steckbrief]").count() === 1);
  // Rückfrage der KI zu der Datei mit dem Namen
  const dName = (await p.locator("[data-ki-kennung]").evaluateAll((li) => li.filter((x) => /Brief an Erika/.test(x.textContent || "")).map((x) => x.getAttribute("data-ki-kennung")))).at(0) || "D99";
  await p.locator("[data-ki-fragen]").fill(`${dName}: Ist das eine Einladung? Wer ist eingeladen?`);
  const frage = p.locator(`[data-ki-frage="${dName}"]`);
  soll(`Rückfrage zu ${dName} erscheint mit ihrer Datei`, await frage.count() === 1 && /Brief an Erika/.test(await frage.locator(`[data-ki-frage-datei="${dName}"]`).innerText().catch(() => "")));
  await frage.locator("[data-ki-frage-antwort]").fill("Ja, eingeladen ist Erika Mustermann").catch(() => {});
  await p.locator("[data-ki-antworten-kopieren]").click().catch(() => {}); await p.waitForTimeout(400);
  const antwort = (await p.evaluate(() => window.__kopiert.at(-1))) || "";
  soll(`Antwort geht verdeckt hinaus („${antwort.slice(0, 80)}“)`, antwort !== auftrag && new RegExp(dName).test(antwort) && !/Mustermann/.test(antwort) && /⟦NAME-\d+⟧/.test(antwort));
  soll("keine Fehler in Seite und Konsole", fehler.length === 0, fehler.slice(0, 3).join(" | "));
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); } // rot genug = Fehlercode (die CI erwartet bei der Gegenprobe einen Fehlercode)
console.log(`Kennungen/Rückfragen: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
