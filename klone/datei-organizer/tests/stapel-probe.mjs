// Probe „Stapel prüfen“ und Lesekern im echten Browser gegen die gebaute App (app/). Alle Stapel sind erfunden und werden hier erzeugt
// (pdf-lib aus src/public/vendor/pdf-lib/, Scan-Seiten als Bild aus einer Leinwand des Browsers).
// Geprüft (Auftrag 09.12.2026): Kasten „Texterkennung“, Putzen wirkt (Zeichenfehler mit Lesekern < ohne, PSM 3 statt 6), PaddleOCR („Genau“),
// Trennblatt erkannt / fremder QR-Code nicht, 3-Brief-Stapel ohne Trennblatt → Vorschlag, abgewählter Schnitt → weniger Teile,
// NICHTS ohne Bestätigung, 120-Seiten-Stapel und Ordner mit 31 PDFs mit Abbruch und Fortsetzen, lesbare Kopie (Name, durchsuchbar,
// Schalter aus = keine Datei), unsichere Wörter (Korrektur landet im Text). Aufruf: npm run build && node tests/stapel-probe.mjs
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import vm from "node:vm";
const { chromium } = createRequire(import.meta.url)("playwright");
const TESS_INFO = /^Estimating resolution as \d+$/;
// Gegenprobe (`--gegenprobe`): Putzen bleibt aus, und vor dem Fortsetzen werden die gemerkten Seiten gelöscht – dann MÜSSEN „Putzen wirkt“
// und „Fortsetzen an der letzten Stelle“ ROT sein (zeigt, dass die Probe misst, was sie soll). Die übrigen Teile laufen dann nicht.
const G = process.argv.includes("--gegenprobe");
const WURZEL = fileURLToPath(new URL("..", import.meta.url));

// ---------- pdf-lib in Node (wie tools/trennblatt-erzeugen.mjs) ----------
const ctx = { self: {}, window: {}, setTimeout, clearTimeout, setImmediate, queueMicrotask }; vm.createContext(ctx);
vm.runInContext(readFileSync(join(WURZEL, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8") + ";this.__x = self.PDFLib || window.PDFLib || PDFLib; this.__liste = (...a) => a; this.__bytes = (a) => new Uint8Array(a);", ctx);
const { PDFDocument, StandardFonts } = ctx.__x; const L = ctx.__liste;
const A4 = () => L(595.28, 841.89);
/** Digitales PDF (Textebene): Briefe mit Kopf, Anschrift, Datum, Betreff, Anrede, Gruß und „Seite x von n“. */
async function briefePdf(briefe, extra = {}) {
  const doc = await PDFDocument.create(); const f = await doc.embedFont(StandardFonts.Helvetica);
  for (const [bi, b] of briefe.entries()) for (let s = 0; s < b.seiten; s++) {
    const p = doc.addPage(A4()); const t = (x, y, text, gr = 11) => p.drawText(text, { x, y, size: gr, font: f });
    if (s === 0) {
      t(60, 790, b.absender, 14); t(60, 700, "Familie Beispiel", 11); t(60, 686, "Musterweg 1", 11); t(60, 672, "12345 Musterstadt", 11);
      t(380, 640, `Musterstadt, ${b.datum}`); t(60, 600, `Betreff: ${b.betreff}`); t(60, 570, "Sehr geehrte Damen und Herren,");
      t(60, 550, `wir schreiben Ihnen in der Sache ${b.betreff}. Brief Nummer ${bi + 1}.`);
      if (b.frist) t(60, 530, `Bitte zahlen Sie bis zum ${b.frist}.`);
    } else t(60, 760, `Fortsetzung des Schreibens in der Sache ${b.betreff}, Seite ${s + 1}.`);
    if (s === b.seiten - 1) t(60, 300, "Mit freundlichen Grüßen");
    t(260, 40, `Seite ${s + 1} von ${b.seiten}`, 9);
    if (extra.fremderQr && bi === briefe.length - 1 && s === b.seiten - 1) fremderQr(p);
  }
  return Buffer.from(await doc.save({ useObjectStreams: false }));
}
/** Fremder QR-Code (Ecken wie jeder QR-Code, Daten anders – z. B. Überweisungs-Code einer Rechnung). */
function fremderQr(p) {
  const { rgb } = ctx.__x; const n = 25, f = 4, x0 = 420, y0 = 120;
  const ecke = (r, c) => { const rr = r % 18, cc = c % 18; return (r < 7 || r > 17) && (c < 7 || c > 17) && !(r > 17 && c > 17); };
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    let d;
    if (ecke(r, c)) { const rr = r < 7 ? r : r - 18, cc = c < 7 ? c : c - 18; d = rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4); }
    else d = ((r * 31 + c * 17) % 5) < 2;
    if (d) p.drawRectangle({ x: x0 + c * f, y: y0 + (n - 1 - r) * f, width: f, height: f, color: rgb(0, 0, 0) });
  }
}
async function mitTrennblatt() {
  const a = await PDFDocument.load(ctx.__bytes(await briefePdf([{ absender: "Stadtwerke Beispielstadt", datum: "02.11.2026", betreff: "Abschlag", seiten: 1 }])));
  const b = await PDFDocument.load(ctx.__bytes(await briefePdf([{ absender: "Beispiel Versicherung AG", datum: "05.11.2026", betreff: "Beitrag", seiten: 2 }], { fremderQr: true })));
  const t = await PDFDocument.load(ctx.__bytes(readFileSync(join(WURZEL, "src/public/trennblatt-datei-organizer.pdf"))));
  const doc = await PDFDocument.create();
  for (const [q, idx] of [[a, [0]], [t, [0]], [b, [0, 1]]]) for (const s of await doc.copyPages(q, L(...idx))) doc.addPage(s);
  return Buffer.from(await doc.save({ useObjectStreams: false }));
}
async function bilderPdf(pngs) {
  const doc = await PDFDocument.create();
  for (const png of pngs) { const bild = await doc.embedPng(ctx.__bytes(png)); const p = doc.addPage(A4()); p.drawImage(bild, { x: 0, y: 0, width: 595.28, height: 841.89 }); }
  return Buffer.from(await doc.save({ useObjectStreams: false }));
}

// ---------- Server ----------
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".onnx": "application/octet-stream" };
const server = createServer(async (req, res) => {
  try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw new Error("nein");
    let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
    res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end("fehlt"); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const lev = (a, b) => { let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; } return v[b.length]; };
const norm = (t) => t.replace(/\s+/g, " ").trim();
const SOLL = ["Stadtwerke Beispielstadt GmbH", "Kundennummer 4711 0815", "Rechnung vom 12. November 2026", "Sehr geehrte Frau Beispiel,", "für den Zeitraum Oktober berechnen wir", "den Abschlag für Strom und Gas.", "Bitte zahlen Sie bis zum 30.11.2026.", "Mit freundlichen Grüßen"];

const browser = await chromium.launch();
try {
  const kontext = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await kontext.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !TESS_INFO.test(m.text())) fehler.push(m.text()); });
  page.on("dialog", (d) => d.accept());
  await page.addInitScript(() => {
    // Ordner im privaten Browser-Speicher als Hülle (ein echtes Handle in IndexedDB abzulegen ließ die CI abstürzen, siehe ui-probe)
    const huelle = (d) => ({ name: d.name, kind: "directory", values: () => d.values(), getFileHandle: (n, o) => d.getFileHandle(n, o), removeEntry: (n) => d.removeEntry(n), queryPermission: async () => "granted", requestPermission: async () => "granted", getDirectoryHandle: async (n, o) => huelle(await d.getDirectoryHandle(n, o)) });
    window.showDirectoryPicker = async () => huelle(await (await navigator.storage.getDirectory()).getDirectoryHandle("Kopien", { create: true }));
  });
  await page.goto(basis);
  await page.evaluate(async () => { try { await (await navigator.storage.getDirectory()).removeEntry("Kopien", { recursive: true }); } catch { /* neu */ } });
  const bestand = () => page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok((t.result?.dateien || [])); }; t.onerror = () => ok([]); }; r.onerror = () => ok([]); }));
  const kopien = () => page.evaluate(async () => { const a = []; try { const d = await (await navigator.storage.getDirectory()).getDirectoryHandle("Kopien"); for await (const e of d.values()) a.push(e.name); } catch { /* leer */ } return a.sort(); });
  const kopieBytes = (name) => page.evaluate(async (n) => [...new Uint8Array(await (await (await (await (await navigator.storage.getDirectory()).getDirectoryHandle("Kopien")).getFileHandle(n)).getFile()).arrayBuffer())], name);

  console.log("Lesekern: Kasten „Texterkennung“");
  await page.locator("[data-einstellungen-knopf]").click();
  await page.waitForSelector("[data-einst-texterkennung]");
  soll("Einstellungen: Kasten „Texterkennung“ mit Genau (PaddleOCR) und Schnell (Tesseract), Lizenzzeile", await page.locator("[data-ocr-wahl]").count() === 2 && /Apache-2\.0/.test(await page.locator("[data-ocr-lizenz]").innerText()) && /ONNX Runtime Web \(MIT\)/.test(await page.locator("[data-ocr-lizenz]").innerText()));
  soll("Web-App (nicht isoliert): „Schnell“ ab Werk", await page.locator("[data-ocr-wahl=schnell]").isChecked() && /ab Werk/.test(await page.locator("[data-ocr-wahl=schnell]").locator("xpath=..").innerText()));

  console.log("Lesekern: Putzen wirkt");
  // Probebild: Brief auf farbigem Sicherheitsmuster, ungleich ausgeleuchtet, 2,5° schief – wie ein Handy-Foto eines Kontoauszugs.
  const probeBild = await page.evaluate((zeilen) => {
    const c = document.createElement("canvas"); c.width = 1700; c.height = 1100; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, c.width, c.height); g.addColorStop(0, "#f4f1e8"); g.addColorStop(1, "#b9b4a6"); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = "rgba(90,130,200,.55)"; x.lineWidth = 2; for (let i = -c.height; i < c.width; i += 9) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + c.height, c.height); x.stroke(); }
    x.strokeStyle = "rgba(200,90,90,.45)"; for (let i = 0; i < c.width + c.height; i += 13) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - c.height, c.height); x.stroke(); }
    x.save(); x.translate(c.width / 2, c.height / 2); x.rotate(2.5 * Math.PI / 180); x.translate(-c.width / 2, -c.height / 2);
    x.fillStyle = "#1d1d1d"; x.font = "34px serif"; zeilen.forEach((z, i) => x.fillText(z, 120, 150 + i * 105)); x.restore();
    return c.toDataURL("image/png").split(",")[1];
  }, SOLL);
  const lies = async (an) => page.evaluate(async ([b64, an]) => { localStorage.setItem("do-seite-putzen", an ? "an" : "aus"); const b = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)); return await window.__doLesen(b); }, [probeBild, an]);
  const ohne = await lies(false), mit = await lies(!G);
  console.log(`    ohne: ${JSON.stringify(ohne.slice(0, 160))}\n    mit:  ${JSON.stringify(mit.slice(0, 160))}`);
  await page.evaluate(() => localStorage.removeItem("do-seite-putzen"));
  const cer = (t) => lev(norm(SOLL.join(" ")), norm(t)) / norm(SOLL.join(" ")).length;
  const stand = await page.evaluate(() => window.__lesekern);
  soll(`Putzen wirkt: Zeichenfehler mit Lesekern (PSM 3, geputzt) ${(cer(mit) * 100).toFixed(1)} % < ohne (PSM 6, ungeputzt) ${(cer(ohne) * 100).toFixed(1)} %`, cer(mit) < cer(ohne), JSON.stringify(mit.slice(0, 120)));
  soll("Lesekern hat geputzt (Fassung 1, mindestens eine Seite)", stand?.fassung === 1 && stand.geputzt >= 1, JSON.stringify(stand));

  const oeffnen = async () => { await page.locator("[data-nav=ordner]").click(); await page.locator("[data-stapel-oeffnen]").click(); await page.waitForSelector("[data-stapel-pruefen=Wählen]"); };
  const schliessen = async () => { if (await page.locator("[data-stapel-schliessen]").count()) await page.locator("[data-stapel-schliessen]").click(); };
  const briefeZahl = () => page.locator("[data-stapel-briefe]").getAttribute("data-stapel-briefe").then(Number);
  if (!G) {
  console.log("Lesekern: Genau (PaddleOCR)");
  await page.locator("[data-ocr-wahl=genau]").check();
  const paddleText = await page.evaluate(async (b64) => { const b = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)); return await window.__doLesen(b); }, probeBild);
  const st2 = await page.evaluate(() => window.__lesekern);
  soll(`„Genau“: PaddleOCR liest die geputzte Seite (Zeichenfehler ${(cer(paddleText) * 100).toFixed(1)} %)`, st2.paddle >= 1 && cer(paddleText) < 0.5, `${JSON.stringify(st2)} ${JSON.stringify(paddleText.slice(0, 100))}`);
  await page.locator("[data-ocr-wahl=schnell]").check();

  // ---------- Stapel prüfen ----------

  console.log("Trennblatt und fremder QR-Code");
  await oeffnen();
  await page.locator("[data-stapel-datei]").setInputFiles({ name: "Stapel mit Trennblatt.pdf", mimeType: "application/pdf", buffer: await mitTrennblatt() });
  await page.locator("[data-stapel-weiter]").click();
  await page.waitForSelector("[data-stapel-briefe]", { timeout: 60000 });
  soll("Trennblatt erkannt: sicher, 2 Briefe", await page.locator("[data-stapel-art]").getAttribute("data-stapel-art") === "sicher" && await briefeZahl() === 2);
  soll("Trennblatt-Seite grau weggelassen, durchgezogene Linie „Trennblatt“", /Trennblatt/.test(await page.locator("[data-stapel-seite='1'] [data-stapel-weg]").innerText().catch(() => "")) && await page.locator("[data-schnitt-art=sicher]").count() === 1);
  soll("fremder QR-Code (letzte Seite) ist kein Trennblatt: nicht weggelassen, kein Schnitt davor", await page.locator("[data-stapel-seite='3'] [data-stapel-weg]").count() === 0 && await page.locator("[data-schnitt='3'][data-schnitt-art=aus]").count() === 1);
  const probe = await page.evaluate(() => window.__stapelProbe);
  soll("Kern sah: Seite 2 Trennblatt, Seite 4 nicht", probe.seiten[1].trennblatt === true && probe.seiten[3].trennblatt === false, JSON.stringify(probe.seiten.map((s) => [s.trennblatt, s.qr])));
  await schliessen();

  console.log("3-Brief-Stapel ohne Trennblatt");
  await oeffnen();
  const drei = await briefePdf([{ absender: "Stadtwerke Beispielstadt", datum: "02.11.2026", betreff: "Abschlag", seiten: 2 }, { absender: "Beispiel Versicherung AG", datum: "05.11.2026", betreff: "Beitrag", seiten: 1, frist: "30.11.2026" }, { absender: "Finanzamt Musterstadt", datum: "09.11.2026", betreff: "Bescheid", seiten: 2 }]);
  await page.locator("[data-stapel-datei]").setInputFiles({ name: "Drei Briefe.pdf", mimeType: "application/pdf", buffer: drei });
  await page.locator("[data-stapel-weiter]").click();
  await page.waitForSelector("[data-stapel-briefe]", { timeout: 60000 });
  soll("ohne Trennblatt: Vorschlag – bitte prüfen, 3 Briefe, gestrichelte Linien", await page.locator("[data-stapel-art]").getAttribute("data-stapel-art") === "vorschlag" && await briefeZahl() === 3 && await page.locator("[data-schnitt-art=vorschlag]").count() === 2);
  soll("Kopf: „2 unsicher“ und „nächste unsichere“", await page.locator("[data-stapel-unsicher-zahl='2']").count() === 1 && await page.locator("[data-stapel-naechste-unsicher]").count() === 1);
  soll("Brief-Kopf an der Linie nennt Absender und Datum", /Brief 2 · Beispiel Versicherung AG · 05\.11\.2026/.test(await page.locator("[data-schnitt='2']").innerText()), await page.locator("[data-schnitt='2']").innerText());
  await page.locator("[data-schnitt='2']").click();
  soll("abgewählter Schnitt → weniger Teile (2)", await briefeZahl() === 2);
  await page.locator("[data-schnitt='2']").click();
  soll("Schnitt wieder gesetzt → 3", await briefeZahl() === 3);
  await page.locator("[data-seite-weglassen='4']").click();
  soll("Seite weglassen: grau, mit Rückgängig; Brief 3 hat dann 1 Seite", await page.locator("[data-seite-zurueck='4']").count() === 1 && await page.locator("[data-stapel-weg-zahl='1']").count() === 1);
  await page.locator("[data-seite-zurueck='4']").click();
  const vorher = (await bestand()).length;
  await page.locator("[data-stapel-trennung-stimmt]").click();
  await page.waitForSelector("[data-stapel-pruefen=Einordnen]");
  soll("Einordnen: 3 Karten mit Vorschlag (Bereich, Titel, Datum, Absender)", await page.locator("[data-stapel-karte]").count() === 3 && await page.locator("[data-stapel-karte='2'] [data-feld=absender]").inputValue() === "Beispiel Versicherung AG" && await page.locator("[data-stapel-karte='2'] [data-feld=datum]").inputValue() === "2026-11-05");
  soll("Termin erkannt mit Textstelle (Brief 2: 30.11.2026)", await page.locator("[data-stapel-karte='2'] [data-stapel-termin='2026-11-30']").count() === 1);
  soll("NICHTS ohne Bestätigung: „Ablegen (0)“ gesperrt, Bestand unverändert", await page.locator("[data-stapel-ablegen]").isDisabled() && (await bestand()).length === vorher);
  await schliessen();
  soll("Fenster zu ohne Bestätigung: nichts abgelegt", (await bestand()).length === vorher && (await kopien()).length === 0);

  console.log("Scan-Stapel: unsichere Wörter, Ablegen, lesbare Kopie");
  const scanSeiten = await page.evaluate(() => {
    const seite = (zeilen) => { const c = document.createElement("canvas"); c.width = 1240; c.height = 1754; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#111"; x.font = "30px sans-serif"; zeilen.forEach(([t, y]) => x.fillText(t, 110, y)); return c.toDataURL("image/png").split(",")[1]; };
    return [
      seite([["Stadtwerke Beispielstadt GmbH", 120], ["Familie Beispiel", 330], ["Musterweg 1", 370], ["12345 Musterstadt", 410], ["Musterstadt, 12.11.2026", 520], ["Betreff: Abschlag Strom", 600], ["Sehr geehrte Frau Beispiel,", 680], ["bitte zahlen Sie den Abschlag bis zum 30.11.2026.", 740], ["Mit freundlichen Grüßen", 900], ["Seite 1 von 1", 1700]]),
      seite([["Beispiel Versicherung AG", 120], ["Familie Beispiel", 330], ["Musterweg 1", 370], ["12345 Musterstadt", 410], ["Musterstadt, 14.11.2026", 520], ["Betreff: Beitrag Hausrat", 600], ["Sehr geehrte Damen und Herren,", 680], ["Ihr Beitrag für das Jahr 2027 steht fest.", 740], ["Mit freundlichen Grüßen", 900], ["Seite 1 von 1", 1700]]),
    ].map((b) => Uint8Array.from(atob(b), (ch) => ch.charCodeAt(0))).map((u) => [...u]);
  });
  await page.evaluate(() => { window.__unsicherUnter = 101; }); // Probe: jedes Wort gilt als unsicher (sonst hängt es vom Zufall der Erkennung ab)
  await oeffnen();
  await page.locator("[data-stapel-datei]").setInputFiles({ name: "Scan Stapel.pdf", mimeType: "application/pdf", buffer: await bilderPdf(scanSeiten.map((s) => Buffer.from(s))) });
  await page.locator("[data-stapel-weiter]").click();
  await page.waitForSelector("[data-stapel-briefe]", { timeout: 180000 });
  soll("Scan gelesen (Texterkennung), 2 Briefe vorgeschlagen", await briefeZahl() === 2, String(await briefeZahl()));
  const zahlW = Number(await page.locator("[data-stapel-woerter-zahl]").getAttribute("data-stapel-woerter-zahl").catch(() => "0"));
  soll(`unsichere Wörter gelb markiert, Zähler (${zahlW}) und „nächstes“`, zahlW > 5 && await page.locator("[data-unsicher-wort]").count() > 5 && await page.locator("[data-stapel-wort-naechstes]").count() === 1);
  const wortEl = page.locator("[data-unsicher-wort='Abschlag']").first();
  const altWort = await wortEl.getAttribute("data-unsicher-wort");
  const zahlJetzt = (z) => page.waitForFunction((z) => Number(document.querySelector("[data-stapel-woerter-zahl]")?.getAttribute("data-stapel-woerter-zahl")) === z, z, { timeout: 5000 }).then(() => true, () => false);
  await wortEl.click();
  await page.locator("[data-stapel-wort-eingabe]").fill("PROBEWORT");
  await page.locator("[data-stapel-wort-ok]").click();
  soll(`Korrektur übernommen („${altWort}“ → PROBEWORT): ein unsicheres Wort weniger`, await zahlJetzt(zahlW - 1));
  await page.locator("[data-stapel-wort-naechstes]").click(); await page.locator("[data-stapel-wort-stimmt]").click();
  soll("„Stimmt“ nimmt die Markierung weg, Text bleibt", await zahlJetzt(zahlW - 2));
  await page.locator("[data-stapel-trennung-stimmt]").click();
  await page.waitForSelector("[data-stapel-pruefen=Einordnen]");
  await page.locator("[data-stapel-kopie]").check();
  await page.locator("[data-stapel-kopie-ordner]").click();
  await page.waitForSelector("[data-stapel-kopie-ordnername]");
  soll("lesbare Kopie: Hinweis „nicht verschlüsselt“, Name je Karte JJJJ-MM-TT_Absender_Titel.pdf", /nicht verschlüsselt/.test(await page.locator("[data-stapel-kopie-zeile]").innerText()) && /^2026-11-12_Stadtwerke-Beispielstadt_.+\.pdf$/.test(await page.locator("[data-stapel-karte='1'] [data-feld=dateiname]").inputValue()), await page.locator("[data-stapel-karte='1'] [data-feld=dateiname]").inputValue());
  await page.locator("[data-brief-stimmt='1']").click();
  soll("ein Brief bestätigt → „Ablegen (1)“", /Ablegen \(1\)/.test(await page.locator("[data-stapel-ablegen]").innerText()) && await page.locator("[data-stapel-ablegen]").isEnabled());
  await page.locator("[data-stapel-alle-stimmen]").click();
  await page.locator("[data-stapel-ablegen]").click();
  await page.waitForSelector("[data-stapel-ergebnis]", { timeout: 60000 });
  soll("abgelegt: 2 Briefe, 1 Termin", /2 Briefe abgelegt, 1 Termin eingetragen/.test(await page.locator("[data-stapel-ergebnis]").innerText()), await page.locator("[data-stapel-ergebnis]").innerText());
  await page.waitForTimeout(800);
  const nachher = await bestand();
  const neuB = nachher.filter((d) => d.pfad.startsWith("Stapel/"));
  soll("Bestand: 2 neue Briefe unter „Stapel/“, Felder bestätigt (Bereich, Absender, Datum, Frist)", neuB.length === 2 && neuB.every((d) => d.bestaetigt?.kategorie && d.bestaetigt?.absender) && neuB.some((d) => d.felder?.frist?.wert === "2026-11-30" && d.bestaetigt?.frist), JSON.stringify(neuB.map((d) => [d.pfad, d.felder?.frist?.wert])));
  soll("Korrektur landet im Text (Bestand)", neuB.some((d) => /PROBEWORT/.test(d.volltext || "")));
  const ks = await kopien();
  soll(`lesbare Kopien geschrieben (${ks.join(", ")})`, ks.length === 2 && ks.every((n) => /^2026-11-1[24]_[^_]+_.+\.pdf$/.test(n)));
  { const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const texte = [];
    for (const n of ks) { const d = await pdfjs.getDocument({ data: new Uint8Array(await kopieBytes(n)), isEvalSupported: false, verbosity: 0 }).promise; const p = await d.getPage(1); texte.push((await p.getTextContent()).items.map((i) => i.str).join(" ")); const m = await d.getMetadata(); texte.push(`#${m.info?.Title}|${m.info?.Author}`); await d.destroy(); }
    const alles = texte.join(" ");
    soll("lesbare Kopie durchsuchbar: Textschicht mit erkanntem Text und Korrektur, Titel/Verfasser gesetzt", /Abschlag|Beitrag/.test(alles) && /PROBEWORT/.test(alles) && /#.+\|(Stadtwerke|Beispiel)/.test(alles), alles.slice(0, 200)); }
  await page.locator("[data-stapel-fertig]").click();
  await page.evaluate(() => { delete window.__unsicherUnter; });

  console.log("Schalter aus = keine Datei");
  await oeffnen();
  await page.locator("[data-stapel-datei]").setInputFiles({ name: "Noch ein Stapel.pdf", mimeType: "application/pdf", buffer: await briefePdf([{ absender: "Hausverwaltung Beispiel", datum: "20.11.2026", betreff: "Nebenkosten", seiten: 1 }]) });
  await page.locator("[data-stapel-weiter]").click(); await page.waitForSelector("[data-stapel-briefe]", { timeout: 60000 });
  await page.locator("[data-stapel-trennung-stimmt]").click(); await page.waitForSelector("[data-stapel-pruefen=Einordnen]");
  await page.locator("[data-stapel-kopie]").uncheck();
  await page.locator("[data-stapel-alle-stimmen]").click(); await page.locator("[data-stapel-ablegen]").click();
  await page.waitForSelector("[data-stapel-ergebnis]", { timeout: 60000 });
  soll("Schalter aus: Brief abgelegt, aber keine weitere lesbare Kopie", (await kopien()).length === 2 && /1 Brief abgelegt/.test(await page.locator("[data-stapel-ergebnis]").innerText()));
  await page.locator("[data-stapel-fertig]").click();

  }
  console.log("Masse: 120 Seiten, Abbrechen und Fortsetzen");
  const viele = await briefePdf(Array.from({ length: 40 }, (_, i) => ({ absender: `Absender Nummer ${i + 1} GmbH`, datum: `${String(1 + (i % 28)).padStart(2, "0")}.10.2026`, betreff: `Vorgang ${i + 1}`, seiten: 3 })));
  await page.evaluate(() => { window.__stapelSeitenGelesen = 0; });
  await oeffnen();
  await page.locator("[data-stapel-datei]").setInputFiles({ name: "Altbestand 120 Seiten.pdf", mimeType: "application/pdf", buffer: viele });
  await page.locator("[data-stapel-weiter]").click();
  await page.waitForFunction(() => /Seite (3\d|[4-9]\d) von 120/.test(document.querySelector("[data-stapel-stand]")?.textContent || ""), null, { timeout: 120000 });
  const standText = await page.locator("[data-stapel-stand]").innerText();
  await page.locator("[data-stapel-stand] [data-stapel-abbrechen]").click();
  await page.waitForSelector("[data-stapel-pruefen=Wählen] [data-stapel-hinweis]", { timeout: 30000 });
  const bisAbbruch = await page.evaluate(() => window.__stapelSeitenGelesen);
  soll(`Fortschritt sichtbar („${standText.trim().slice(0, 40)}“), Abbrechen hält an, „gelesene Seiten sind gemerkt“`, /Seite \d+ von 120/.test(standText) && /angehalten/.test(await page.locator("[data-stapel-hinweis]").innerText()) && bisAbbruch < 120);
  let fortgesetzt = false;
  page.on("console", () => undefined);
  if (G) await page.evaluate(() => new Promise((ok) => { const r = indexedDB.deleteDatabase("DateiOrganizerStapel1"); r.onsuccess = r.onerror = r.onblocked = () => ok(); }));
  const beobachter = setInterval(async () => { try { if (/fortgesetzt/.test(await page.locator("[data-stapel-stand]").innerText({ timeout: 200 }))) fortgesetzt = true; } catch { /* weg */ } }, 150);
  await page.locator("[data-stapel-weiter]").click();
  await page.waitForSelector("[data-stapel-briefe]", { timeout: 180000 });
  clearInterval(beobachter);
  const gesamt = await page.evaluate(() => window.__stapelSeitenGelesen);
  soll(`Fortsetzen an der letzten Stelle: zusammen genau 120 Seiten gelesen (${bisAbbruch} + ${gesamt - bisAbbruch}), „fortgesetzt“ angezeigt`, gesamt === 120 && fortgesetzt);
  soll("120 Seiten → 40 Briefe vorgeschlagen", await briefeZahl() === 40, String(await briefeZahl()));
  await schliessen();

  if (!G) {
  console.log("Masse: Ordner mit 31 PDFs im Hintergrund, Abbrechen und Weitermachen");
  const dateien = [];
  for (let i = 0; i < 31; i++) dateien.push({ name: `Scan_${String(i + 1).padStart(2, "0")}.pdf`, mimeType: "application/pdf", buffer: await briefePdf([{ absender: `Firma ${i + 1} AG`, datum: "03.11.2026", betreff: `Akte ${i + 1}`, seiten: 2 }]) });
  await page.evaluate(() => { window.__stapelSeitenGelesen = 0; });
  const vorMasse = (await bestand()).length;
  await oeffnen();
  await page.locator("[data-stapel-datei]").setInputFiles(dateien);
  soll("31 PDFs gewählt", /Gewählt \(31\)/.test(await page.locator("[data-stapel-schritt=waehlen]").innerText()));
  await page.locator("[data-stapel-hintergrund]").click();
  soll("„Im Hintergrund vorbereiten“: Fenster zu, man kann weiterarbeiten", await page.locator("[data-stapel-pruefen]").count() === 0);
  await page.waitForFunction(() => /Datei ([4-9]|[12]\d) von 31/.test(document.querySelector("[data-stapel-hintergrund]")?.textContent || ""), null, { timeout: 120000 });
  const hgText = await page.locator("[data-stapel-hintergrund]").innerText();
  await page.locator("[data-stapel-hg-abbrechen]").click();
  await page.waitForSelector("[data-stapel-weitermachen]", { timeout: 30000 });
  const hgBis = await page.evaluate(() => window.__stapelSeitenGelesen);
  soll(`Fortschritt „Seite x von 2, Datei y von 31“ (${hgText.trim().slice(0, 70)}), Abbrechen hält an`, /Seite \d von 2, Datei \d+ von 31/.test(hgText) && hgBis < 62);
  await page.locator("[data-stapel-weitermachen]").click();
  await page.waitForSelector("[data-stapel-bereit]", { timeout: 180000 });
  const hgGesamt = await page.evaluate(() => window.__stapelSeitenGelesen);
  soll(`Weitermachen: Meldung „31 Briefe bereit zum Prüfen“, zusammen genau 62 Seiten gelesen (${hgGesamt})`, /31 Briefe bereit zum Prüfen/.test(await page.locator("[data-stapel-bereit]").innerText()) && hgGesamt === 62);
  soll("im Hintergrund nichts abgelegt", (await bestand()).length === vorMasse);
  await page.locator("[data-stapel-pruefen-oeffnen]").click();
  await page.waitForSelector("[data-stapel-pruefen=Trennen] [data-stapel-briefe]", { timeout: 30000 });
  soll("„Prüfen“ öffnet bei Schritt 2 mit dem fertigen Ergebnis (Stapel 1 von 31)", /Stapel 1 von 31/.test(await page.locator("[data-stapel-schritt=trennen]").innerText()));
  await page.locator("[data-stapel-rest]").click();
  await page.waitForSelector("[data-stapel-pruefen=Einordnen]", { timeout: 60000 });
  soll("„Alle übrigen übernehmen“: 31 Briefe zum Einordnen, keiner abgelegt", await page.locator("[data-stapel-karte]").count() === 31 && (await bestand()).length === vorMasse);
  await schliessen();

  }
  soll("keine Fehler in Seite und Konsole", fehler.length === 0, fehler.slice(0, 3).join(" | "));
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet mindestens 2: Putzen wirkt, Fortsetzen)`); process.exit(rot >= 2 ? 0 : 1); }
console.log(`Stapel prüfen: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
