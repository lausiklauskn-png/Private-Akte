// Probe „Nach Runde 6“ (Klaus' Tablet-Funde 0.4.44, über HS4 17.12.2026) – nur erfundene Dateien:
//  K  „Mit KI einordnen“ im Stift-Formular (auf „Ordner“, ohne Haken) → „Sortieren“, KI-Karte „Nur diese Datei: …“
//  T  große Datei ohne gelesenen Text (31 MB): Steckbrief „Text nicht gelesen? zu groß …“ + „Jetzt lesen“, Zeilen-Link „Erst Text lesen“, Tipp nie still
//  S  Stift-Formular der letzten Zeile einer langen Liste öffnet ganz im Bild
//  V  Vorschau scheitert/dauert → Zeile mit Grund und „Erneut versuchen“ (nie still)
//  P  Plan-Zeile bei 360 px: Grund „Ausschluss: …“ als eigene Unterzeile sichtbar, Bereichs-Auswahl mit vollem Namen im title
//   node tests/nachrunde6-probe.mjs                        → grün
//   node tests/nachrunde6-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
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
const brief = (i) => txt(`notiz_${String(i).padStart(3, "0")}.txt`, `Mitteilung Nummer ${i}\nDer Vereinsvorstand teilt mit, dass das Treffen am Donnerstag stattfindet. Bitte Bescheid geben.\nGruß der Vorstand`);
const gross = { name: "scan_gross.pdf", mimeType: "application/pdf", buffer: Buffer.concat([Buffer.from("%PDF-1.4\n% erfundener Scan ohne Textebene\n"), Buffer.alloc(31 * 1024 * 1024, 0x20), Buffer.from("\n%%EOF\n")]) };
const browser = await chromium.launch();
const mkCtx = async (w, h) => { const k = await browser.newContext({ viewport: { width: w, height: h } });
  await k.addInitScript(() => { window.__kopiert = []; window.open = () => null;
    try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
    try { localStorage.setItem("do-ki-weg", "kopieren"); localStorage.setItem("do-ki-rueckfragen", "aus"); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ } });
  return k; };
async function laden(k, dateien) {
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles(dateien, { timeout: 120000 }); // 31 MB: eigene Frist, auch in der Gegenprobe (dort sonst 5 s)
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(500);
  return p;
}
const zeile = (p, name) => p.locator(`[data-ordner-zeile*="${name}"]`).first();
try {
  const k = await mkCtx(1280, 800);
  const p = await laden(k, [...Array.from({ length: 60 }, (_, i) => brief(i + 1)), gross]);

  console.log("K: „Mit KI einordnen“ im Stift-Formular (Ordner, ohne Haken)");
  await zeile(p, "notiz_003").locator("[data-stift]").click().catch(() => {}); await p.waitForTimeout(300);
  await p.locator("[data-feld-aendern] [data-ki-je-zeile]").first().click().catch(() => {}); await p.waitForTimeout(1500);
  const hash = await p.evaluate(() => location.hash);
  const nur = await p.locator("[data-ki-nur]").innerText().catch(() => "");
  soll(`Tipp → „Sortieren“ mit „Nur diese Datei: notiz_003.txt“ (${hash}, „${nur.slice(0, 60)}“)`, hash === "#sortieren" && /notiz_003/.test(nur));

  console.log("S: Stift-Formular der letzten Zeile ganz im Bild");
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(500);
  const letzte = zeile(p, "notiz_060");
  // wie Klaus am Tablet: die Zeile steht ganz unten im Bild, das Formular öffnet darunter
  await letzte.scrollIntoViewIfNeeded().catch(() => {});
  await letzte.evaluate((e) => { const b = e.getBoundingClientRect(); window.scrollBy(0, b.bottom - innerHeight + 4); }).catch(() => {}); await p.waitForTimeout(200);
  await letzte.locator("[data-stift]").click().catch(() => {}); await p.waitForTimeout(600);
  // sichtbar = unter den klebenden Leisten (Kopf, Listenleiste) und nicht unter dem unteren Rand; Klaus' Foto: oben nur noch die Knöpfe, die Felder darunter versteckt
  const r = await p.locator("[data-feld-aendern]").first().evaluate((e) => { const b = e.getBoundingClientRect();
    let deckel = 0; for (const x of document.querySelectorAll("*")) { const st = getComputedStyle(x); if ((st.position === "sticky" || st.position === "fixed") && x !== e && !x.contains(e)) { const r2 = x.getBoundingClientRect(); if (r2.top <= 1 && r2.bottom > 0 && r2.bottom < innerHeight / 2 && r2.width > innerWidth / 2) deckel = Math.max(deckel, r2.bottom); } }
    return { top: b.top, bottom: b.bottom, h: innerHeight, deckel }; }).catch(() => null);
  soll(`Formular ganz sichtbar (oben ${r && Math.round(r.top)} ≥ Leisten ${r && Math.round(r.deckel)}, unten ${r && Math.round(r.bottom)} ≤ ${r?.h})`, !!r && r.top >= r.deckel - 1 && r.bottom <= r.h + 1);
  await letzte.locator("[data-stift]").click().catch(() => {}); await p.waitForTimeout(200);

  console.log("T: 31-MB-Scan ohne Text");
  const zg = zeile(p, "scan_gross");
  await zg.scrollIntoViewIfNeeded().catch(() => {});
  await zg.locator("[data-auge]").click().catch(() => {}); await p.waitForTimeout(500);
  const fehlt = await p.locator("[data-steckbrief] [data-text-fehlt]").innerText().catch(() => "");
  soll(`Steckbrief: „Text nicht gelesen? zu groß …“ + „Jetzt lesen“ („${fehlt.replace(/\s+/g, " ").slice(0, 90)}“)`, /Text nicht gelesen\?/.test(fehlt) && /zu groß/.test(fehlt) && /Jetzt lesen/.test(fehlt));
  console.log("V: Vorschau mit Zeitgrenze – nie still");
  // 2.28.124 (G3): die Zeile verschwindet wieder, sobald die Vorschau doch da ist – darum mitschreiben, was während des Wartens stand
  await p.evaluate(() => { window.__vorschauFrist = 1; window.__vfGesehen = ""; new MutationObserver(() => { const e = document.querySelector("[data-steckbrief] [data-vorschau-fehler]"); if (e && !window.__vfGesehen) window.__vfGesehen = e.textContent; }).observe(document.body, { subtree: true, childList: true, characterData: true }); });
  await p.locator("[data-steckbrief] [data-original]").first().click().catch(() => {}); await p.waitForTimeout(800);
  const vf = (await p.locator("[data-steckbrief] [data-vorschau-fehler]").innerText().catch(() => "")) || await p.evaluate(() => window.__vfGesehen || "");
  soll(`Zeile mit Grund und „Erneut versuchen“ („${vf.slice(0, 80)}“)`, /Vorschau ging nicht/.test(vf) && /Erneut versuchen/.test(vf));
  await p.evaluate(() => { window.__vorschauFrist = undefined; });
  await zg.locator("[data-auge]").click().catch(() => {}); await p.waitForTimeout(200);
  await zg.locator("[data-stift]").click().catch(() => {}); await p.waitForTimeout(300);
  const link = p.locator("[data-feld-aendern] [data-ki-je-zeile]").first();
  const lt = await link.innerText().catch(() => "");
  soll(`Zeilen-Link ohne Text: „Erst Text lesen“, gesperrt mit Grund („${lt}“)`, /Erst Text lesen/.test(lt) && (await link.getAttribute("aria-disabled").catch(() => null)) === "true");
  await link.click({ force: true }).catch(() => {}); // aria-disabled: Playwright klickt sonst nicht, ein echter Tipp geht durch
  const sichtbar = await p.waitForFunction(() => { const t = document.querySelector("[data-feld-aendern]")?.textContent || ""; return /Liest genau|Original nicht erreichbar|Kein Text auf|Lesen ging nicht/.test(t); }, null, { timeout: G ? 4000 : 30000 }).then(() => true, () => false);
  soll("Tipp tut nie still nichts (liest sichtbar oder nennt den Grund)", sichtbar);
  await k.close();

  console.log("P: Plan-Zeile bei 360 px");
  { const k2 = await mkCtx(360, 740);
    const A = "Beispielwerk Nord GmbH";
    const p2 = await laden(k2, [txt("abr_01.txt", `${A}\nGehaltsabrechnung Januar 2024\nBrutto 3.100,00 EUR\nDatum: 31.01.2024`), txt("abr_05.txt", "Gehaltsabrechnung Mai 2024\nBrutto 3.100,00 EUR\nDatum: 31.05.2024")]);
    await p2.evaluate(() => { location.hash = "sortieren"; }); await p2.waitForTimeout(400);
    await p2.locator("[data-ki-erstellen]").click().catch(() => {}); await p2.waitForSelector("[data-ki-wege]", { timeout: G ? 8000 : 60000 }).catch(() => {});
    await p2.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p2.waitForTimeout(400);
    const auftrag = (await p2.evaluate(() => window.__kopiert.at(-1))) || "";
    const id = auftrag.match(/⟦AUFTRAG (S[^⟧]+)⟧/)?.[1] || "";
    const alle = [...auftrag.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
    const plan = { auftrag: id, plan: alle.map((kk) => ({ kennung: kk, bereich: "Rente, Arbeit & Sozialversicherung", fristen: [], art: "Abrechnung", begruendung: "Ausschluss: Mai 2024 nur Beispielwerk Nord GmbH (Kündigung zum 31.10.)", sicher: "mittel" })) };
    const feld = p2.locator("label.feld:has-text('Antwort der KI') textarea"); if (await feld.count()) await feld.fill("```json\n" + JSON.stringify(plan) + "\n```");
    await p2.locator("[data-ki-lesen]").click().catch(() => {}); await p2.waitForTimeout(500);
    const g = await p2.locator("[data-ki-zeile] [data-ki-grund]").first().evaluate((e) => { const b = e.getBoundingClientRect(), u = e.parentElement.getBoundingClientRect(); return { h: b.height, w: b.width, unten: b.top >= u.top + 8, text: e.textContent }; }).catch(() => null);
    soll(`Grund als eigene Unterzeile sichtbar (${g ? `${Math.round(g.w)}×${Math.round(g.h)}` : "fehlt"})`, !!g && g.h >= 12 && g.w > 120 && /Ausschluss/.test(g.text || "") && g.unten);
    const t = await p2.locator("[data-ki-zeile] [data-ki-fach]").first().getAttribute("title").catch(() => null);
    soll(`Bereichs-Auswahl mit vollem Namen im Hinweis („${t}“)`, t === "Rente, Arbeit & Sozialversicherung");
    await k2.close(); }
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 4)`); process.exit(rot >= 4 ? 1 : 0); }
console.log(`Nach Runde 6: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
