// Probe „Mit KI bearbeiten (n)“ mit vielen Dateien (Klaus 14.12.2026: 100 auf einmal, nicht einzeln). 100 erfundene Dateien, 10 davon ohne
// lesbaren Text: alle markieren (ein Haken oben) → „Mit KI bearbeiten (n)“ → Aufträge in Teilen (bis zu 50, 0.4.45) → je Teil eine (nachgestellte)
// Antwort der KI → Vorschläge → „Alles übernehmen“. Geprüft: kein Klarname im gesendeten Text, Zahl der Teile, Laufzeit, die Dateien ohne
// Text stehen mit Namen da. Gegenprobe im selben Lauf: Abbruch nach Teil 2 – was aus Teil 1–2 übernommen ist, bleibt; der Rest lässt sich
// neu beauftragen. Aufruf: node tests/ki-viele-probe.mjs [--wurzel <Ordner>] [--gegenprobe] (gegen app/ aus main: muss rot sein).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const args = process.argv.slice(2), G = args.includes("--gegenprobe");
const WURZEL = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
// Erfundene Briefe: Name, Anschrift, Kundennummer sind Klarangaben, die nie hinausgehen dürfen. Firmen bleiben lesbar.
const VORNAMEN = ["Mara", "Ole", "Jana", "Timo", "Lena"], NACHNAMEN = ["Testfeld", "Brink", "Probstein", "Wiesenhaus", "Kleefeld"];
const dateien = Array.from({ length: 100 }, (_, i) => {
  const nr = String(i + 1).padStart(3, "0");
  if (i >= 90) return { name: `Notiz_${nr}.txt`, mimeType: "text/plain", buffer: Buffer.from(i % 2 ? "" : "…") };
  const v = VORNAMEN[i % 5], n = NACHNAMEN[(i * 3) % 5];
  return { name: `Schreiben_${nr}.txt`, mimeType: "text/plain", buffer: Buffer.from(`Beispielverein Musterstadt e. V.\nAn: ${v} ${n}, Lindenweg ${i + 3}, 12345 Musterstadt\nBetreff: Mitteilung ${nr}\nSehr geehrte Frau ${n},\nwir teilen Ihnen mit, dass Ihre Mitgliedsnummer M-${40000 + i} weiter gilt.\nMit freundlichen Grüßen\nIhr Beispielverein`) };
});
const KLAR = [...NACHNAMEN, "Lindenweg", "M-400"];
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { window.open = () => null; });
  const p = await ctx.newPage(); p.setDefaultTimeout(G ? 5000 : 30000); /* Gegenprobe: schnell und laut rot statt langer Wartezeiten (CI-Grenze 45 min) */ const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("main input[type=file][multiple]:not([webkitdirectory])").first().setInputFiles(dateien);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 180000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
  for (let i = 0; i < 6 && await p.locator("[data-durchsieben]").isEnabled().catch(() => false); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(500); }
  // Ein Haken oben: an → alle, aus → 0, einer weg → Zwischenzustand
  const haken = p.locator("[data-pruef-alle]");
  await haken.check().catch(() => {});
  const alleN = Number(await p.locator("[data-gewaehlt-zahl]").getAttribute("data-gewaehlt-zahl").catch(() => "0"));
  const offenN = Number((await p.locator("[data-pruef-leiste] ~ * , [data-pruef]").count()));
  soll(`Ein Haken oben: an → alle gewählt (${alleN})`, alleN > 50 && /gewählt/.test(await p.locator("[data-gewaehlt-zahl]").innerText().catch(() => "")));
  await haken.uncheck().catch(() => {});
  soll("Haken aus → 0 gewählt", Number(await p.locator("[data-gewaehlt-zahl]").getAttribute("data-gewaehlt-zahl").catch(() => "-1")) === 0);
  await haken.check().catch(() => {}); await p.locator("[data-pruef-wahl]").first().uncheck().catch(() => {});
  soll("Einer weg → Zwischenzustand (aria-checked „mixed“)", await haken.getAttribute("aria-checked").catch(() => "") === "mixed");
  await haken.click().catch(() => {}); // Zwischenzustand → alle
  const gewaehlt = Number(await p.locator("[data-gewaehlt-zahl]").getAttribute("data-gewaehlt-zahl").catch(() => "0"));
  soll(`Aus dem Zwischenzustand wählt der nächste Tipp alle (${gewaehlt})`, gewaehlt === alleN);
  const t0 = Date.now();
  await p.locator("[data-ki-bearbeiten]").click().catch(() => {});
  await p.waitForSelector("[data-ki-nur]", { timeout: 5000 }).catch(() => {});
  const ohne = Number(await p.locator("[data-ki-ohne-text]").getAttribute("data-ki-ohne-text").catch(() => "0"));
  soll(`Gewählte ohne lesbaren Text stehen mit Namen da (${ohne}), mit „Erst Text erkennen“`, ohne > 0 && /Notiz_/.test(await p.locator("[data-ki-ohne-text]").innerText().catch(() => "")) && await p.locator("[data-ki-text-erkennen]").count() === 1);
  await p.locator("[data-ki-erstellen]").click().catch(() => {});
  await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 120000 }).catch(() => {});
  const info = await p.locator("[data-ki-info]").innerText().catch(() => "");
  const teile = Number(info.match(/in (\d+) Aufträgen/)?.[1] || 1), mitText = gewaehlt - ohne;
  // 0.4.45 (Klaus 17.12.: „nicht 13× kopieren“): bei vielen Dateien bis zu 50 je Auftrag (je Datei der Anfang)
  const jeTeil = mitText > 20 ? 50 : 20;
  soll(`Aufträge in Teilen zu höchstens ${jeTeil}: ${teile} für ${mitText} Dateien`, teile === Math.ceil(mitText / jeTeil) && teile > 1, info);
  let gesendet = "", vorschlaege = 0;
  const teilLesen = async () => {
    await p.locator("[data-ki-sieht] summary").click().catch(() => {});
    const text = await p.locator("[data-ki-sieht-text]").inputValue().catch(() => "");
    await p.locator("[data-ki-sieht] summary").click().catch(() => {});
    gesendet += text;
    const k = [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
    // Mehrere Teile: die Antwort trägt ihre Auftragsnummer (wie im Auftrag verlangt; ohne wird sie abgewiesen – Prüf-Sitzung Punkt 4)
    const auftragNr = /⟦AUFTRAG ([^⟧]+)⟧/.exec(text)?.[1];
    await p.locator("[data-ki-antwort]").fill(JSON.stringify({ ...(auftragNr ? { auftrag: auftragNr } : {}), plan: k.map((x) => ({ kennung: x, fach: "Verträge & Abonnements", sicher: "hoch", begruendung: "Mitteilung des Vereins." })) }));
    const vor = await p.locator("[data-ki-zeile]").count();
    await p.locator("[data-ki-lesen]").click(); await p.waitForTimeout(300);
    return (await p.locator("[data-ki-zeile]").count()) - vor; // nur, was wirklich als Vorschlag gelesen wurde
  };
  // Teil 1 und 2, dann Kopieren-Zählung prüfen, übernehmen, Abbruch
  vorschlaege += await teilLesen();
  await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(200);
  // 2.28.124: vor dem Kopieren baut und prüft die Karte den Auftrag sichtbar neu (Fortschrittszeile) – auf die Bestätigung warten
  await p.waitForFunction(() => /kopiert/.test(document.querySelector("[data-ki-info]")?.textContent || ""), null, { timeout: 15000 }).catch(() => {});
  const bestaetigung = await p.locator("[data-ki-info]").innerText().catch(() => "");
  soll(`Kopieren sagt, welcher Teil und wohin („${bestaetigung.slice(0, 60)}“)`, new RegExp(`Auftrag 2 von ${teile} kopiert – \\d+ Schriftstücke – jetzt in Claude einfügen`).test(bestaetigung) && await p.locator("[data-ki-info]").getAttribute("aria-live") === "polite");
  vorschlaege += await teilLesen();
  const zeilen12 = await p.locator("[data-ki-zeile]").count();
  await p.locator("[data-ki-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(600);
  await p.locator("[data-ki-verwerfen]").click().catch(() => {}); await p.waitForTimeout(300); // Abbruch in Teil 3
  const offenNach = await p.locator("[data-pruef]").count();
  soll(`Abbruch in Teil 3: Teil 1–2 bleiben übernommen (${zeilen12} Vorschläge, offen danach ${offenNach} statt ${gewaehlt})`, zeilen12 === Math.min(2 * jeTeil, mitText) && offenNach <= gewaehlt - zeilen12);
  // Rest wiederholbar: alles Offene noch einmal wählen, beauftragen, Teil für Teil
  await p.locator("[data-pruef-alle]").check().catch(() => {}); await p.locator("[data-ki-bearbeiten]").click().catch(() => {});
  await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 120000 }).catch(() => {});
  // Prüf-Sitzung 17.12. (Punkt 6): ist nichts mehr offen (nur Dateien ohne Text übrig), entsteht kein Auftrag
  const rest = (await p.locator("[data-ki-wege]").count()) ? Number((await p.locator("[data-ki-info]").innerText().catch(() => "")).match(/in (\d+) Aufträgen/)?.[1] || 1) : 0;
  for (let t = 0; t < rest; t++) vorschlaege += await teilLesen();
  await p.locator("[data-ki-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(800);
  const dauer = ((Date.now() - t0) / 1000).toFixed(1);
  soll(`Alle Dateien mit Text haben einen Vorschlag (${vorschlaege} von ${mitText}), ${teile} Teile, ${dauer} s`, vorschlaege === mitText);
  const leck = KLAR.filter((w) => gesendet.includes(w));
  soll(`Kein Klarname, keine Anschrift, keine Nummer im gesendeten Text (${gesendet.length} Zeichen)`, gesendet.length > 1000 && leck.length === 0, leck.join(", "));
  soll("keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 2).join(" | "));
  console.log(`  Messung: ${mitText} Dateien mit Text, ${ohne} ohne, ${teile} Teile, ${dauer} s vom Klick bis zum Übernehmen`);
  await ctx.close();
} finally { await browser.close(); server.close(); }
console.log(`Mit KI bearbeiten (viele): ${gruen} grün · ${rot} ROT`);
if (G) { if (!rot) { console.log("Gegenprobe FEHLGESCHLAGEN: der alte Stand müsste rot sein"); process.exit(1); } process.exit(0); }
process.exit(rot ? 1 : 0);
