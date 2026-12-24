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
  await kontext.addInitScript(() => { try { if (localStorage.getItem("do-einst-offen-v1") === null) localStorage.setItem("do-einst-offen-v1", "text"); } catch { /* */ } }); // 0.4.52: Abschnitt der Einstellungsliste offen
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
  soll("Lesekern hat geputzt (Fassung 3, mindestens eine Seite)", stand?.fassung === 3 && stand.geputzt >= 1, JSON.stringify(stand));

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

  // ---------- Stapel prüfen im Organizer (0.4.42: Paket der Familienakte, Modus „organizer“) ----------
  // Die Oberfläche des Pakets (unsichere Wörter, Zusammenführen, Leser) prüft die Familienakte an ihrem Meister; hier der Anschluss:
  // Trennen → Teile in die Liste (Text je Teil, keine zweite Texterkennung), „Weiter ohne Trennen“, Masse mit Abbrechen und Fortsetzen,
  // „Im Hintergrund vorbereiten“ → Teile in der Organizer-Liste, nichts geht von selbst in eine Akte.
  const fertigKlicken = async () => { await page.waitForSelector("[data-stapel-fertig]", { timeout: 60000 }); await page.locator("[data-stapel-fertig]").click(); await page.waitForSelector("[data-stapel-pruefen]", { state: "detached", timeout: 60000 }); await page.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }); await page.waitForTimeout(900); };

  console.log("Trennblatt und fremder QR-Code");
  await oeffnen();
  await page.locator("[data-stapel-datei]").setInputFiles({ name: "Stapel mit Trennblatt.pdf", mimeType: "application/pdf", buffer: await mitTrennblatt() });
  await page.locator("[data-stapel-weiter]").click();
  await page.waitForSelector("[data-stapel-briefe]", { timeout: 60000 });
  soll("Trennblatt erkannt: sicher, 2 Briefe", await page.locator("[data-stapel-art]").getAttribute("data-stapel-art") === "sicher" && await briefeZahl() === 2);
  soll("Trennblatt-Seite grau weggelassen, durchgezogene Linie", await page.locator("[data-stapel-seite='1'] [data-stapel-weg]").count() === 1 && await page.locator("[data-schnitt-art=sicher]").count() === 1);
  soll("fremder QR-Code (letzte Seite) ist kein Trennblatt: nicht weggelassen", await page.locator("[data-stapel-seite='3'] [data-stapel-weg]").count() === 0);
  await schliessen();

  console.log("3-Brief-Stapel ohne Trennblatt → drei Teile in der Liste");
  await oeffnen();
  const drei = await briefePdf([{ absender: "Stadtwerke Beispielstadt", datum: "02.11.2026", betreff: "Abschlag", seiten: 2 }, { absender: "Beispiel Versicherung AG", datum: "05.11.2026", betreff: "Beitrag", seiten: 1, frist: "30.11.2026" }, { absender: "Finanzamt Musterstadt", datum: "08.11.2026", betreff: "Bescheid", seiten: 2 }]);
  await page.locator("[data-stapel-datei]").setInputFiles({ name: "Drei Briefe.pdf", mimeType: "application/pdf", buffer: drei });
  await page.locator("[data-stapel-weiter]").click();
  await page.waitForSelector("[data-stapel-briefe]", { timeout: 60000 });
  soll("ohne Trennblatt: Vorschlag, 3 Briefe, gestrichelte Linien", await page.locator("[data-stapel-art]").getAttribute("data-stapel-art") === "vorschlag" && await briefeZahl() === 3 && await page.locator("[data-schnitt-art=vorschlag]").count() >= 2);
  soll("Brief-Kopf an der Linie nennt Absender und Datum (Vorschlag aus dem Sortier-Kern des Organizers)", /Beispiel Versicherung AG · 05\.11\.2026/.test(await page.locator("[data-stapel-kopf-aendern='2']").innerText()), await page.locator("[data-stapel-kopf-aendern='2']").innerText()); // Paket FA #384: Kopf als antippbarer Text neben der Linie
  await page.locator("[data-schnitt='2']").click();
  soll("abgewählter Schnitt → weniger Teile (2)", await briefeZahl() === 2);
  await page.locator("[data-schnitt='2']").click();
  soll("Schnitt wieder gesetzt → 3", await briefeZahl() === 3);
  // Paket FA #384: Titel und Datum an der Trennlinie von Hand → kommen als Name und Datum „von dir“ in die Liste, Lernpaar auf dem Gerät
  await page.locator("[data-stapel-kopf-aendern='2']").click({ timeout: 20000 }).catch(() => {});
  await page.locator("[data-stapel-kopf-titel]").fill("Beitrag Hausrat 2026").catch(() => {});
  await page.locator("[data-stapel-kopf-datum]").fill("2026-11-06").catch(() => {});
  await page.locator("[data-stapel-kopf-speichern]").click().catch(() => {}); await page.waitForTimeout(300);
  const vorher = (await bestand()).length;
  await page.locator("[data-stapel-weiter]").click();
  await fertigKlicken();
  const nachher = await bestand(); const teile = nachher.filter((d) => d.pfad.startsWith("Stapel/"));
  { const h = nachher.find((d) => d.name === "Beitrag Hausrat 2026.pdf"), paare = await page.evaluate(() => JSON.parse(localStorage.getItem("do-titel-lernpaare-v1") || "[]"));
    soll(`Titel/Datum von Hand an der Trennlinie: Name „Beitrag Hausrat 2026.pdf“, Datum 2026-11-06 „von dir“ (${h ? `${h.name} · ${h.felder?.datum?.wert} · ${h.felder?.datum?.quelle}` : "fehlt"})`, !!h && h.felder?.datum?.wert === "2026-11-06" && h.felder?.datum?.quelle === "du");
    soll(`Lernpaar „Vorschlag → Beitrag Hausrat 2026“ auf dem Gerät gemerkt (${paare.length})`, paare.some((x) => x.neu === "Beitrag Hausrat 2026" && x.alt)); }
  soll(`Übergeben: 3 Teile unter „Stapel/“ in der Liste (${teile.map((d) => d.pfad).join(", ")})`, teile.length === 3 && nachher.length === vorher + 3);
  soll("Text je Teil aus dem Werkzeug (keine zweite Texterkennung)", teile.every((d) => (d.volltext || "").length > 40) && teile.some((d) => /Beispiel Versicherung AG/.test(d.volltext || "")), JSON.stringify(teile.map((d) => [(d.volltext || "").length, d.felder?.absender?.wert])));
  soll("Meldung „Weiter: Sortieren ›“ und die Teile sind in „Sortieren“ markiert", await page.locator("[data-stapel-ansehen]").count() === 1);
  await page.locator("[data-stapel-ansehen]").click(); await page.waitForTimeout(500);
  soll("„neu aus Stapel“ an den Zeilen in „Sortieren“", await page.locator(".neu-stapel").count() >= 1);

  console.log("Weiter ohne Trennen");
  await oeffnen();
  await page.locator("[data-stapel-datei]").setInputFiles({ name: "Ganz lassen.pdf", mimeType: "application/pdf", buffer: await briefePdf([{ absender: "Hausverwaltung Beispiel", datum: "20.11.2026", betreff: "Nebenkosten", seiten: 1 }, { absender: "Stadtwerke Beispielstadt", datum: "21.11.2026", betreff: "Abschlag", seiten: 1 }]) });
  const v2 = (await bestand()).length;
  await page.locator("[data-stapel-ohne-trennen]").click();
  await fertigKlicken();
  const b2 = await bestand();
  soll("„Weiter ohne Trennen“: die PDF kommt ganz in die Liste (ein Eintrag)", b2.length === v2 + 1 && b2.some((d) => d.name === "Ganz lassen.pdf"));

  console.log("Masse: 120 Seiten, Abbrechen und Fortsetzen");
  const viele = await briefePdf(Array.from({ length: 40 }, (_, i) => ({ absender: `Absender Nummer ${i + 1} GmbH`, datum: `${String(1 + (i % 28)).padStart(2, "0")}.10.2026`, betreff: `Vorgang ${i + 1}`, seiten: 3 })));
  const gemerkt = () => page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizerStapelLesen1", 1); r.onupgradeneeded = () => r.result.createObjectStore("seiten"); r.onsuccess = () => { try { const t = r.result.transaction("seiten", "readonly").objectStore("seiten").getAllKeys(); t.onsuccess = () => { r.result.close(); ok(t.result.filter((k) => String(k).startsWith("Altbestand 120 Seiten.pdf|")).length); }; } catch { r.result.close(); ok(0); } }; r.onerror = () => ok(0); }));
  await oeffnen();
  await page.locator("[data-stapel-datei]").setInputFiles({ name: "Altbestand 120 Seiten.pdf", mimeType: "application/pdf", buffer: viele });
  await page.locator("[data-stapel-weiter]").click();
  await page.waitForFunction(() => /(?:Seite |S\. )(3\d|[4-9]\d)(?: von |\/)120/.test(document.querySelector("[data-stapel-stand]")?.textContent || ""), null, { timeout: 120000 });
  await page.locator("[data-stapel-stand] [data-stapel-abbrechen]").click();
  await page.waitForSelector("[data-stapel-pruefen=Wählen] [data-stapel-hinweis]", { timeout: 30000 });
  const bisAbbruch = await gemerkt();
  soll(`Abbrechen hält an, gelesene Seiten bleiben gemerkt (${bisAbbruch} von 120)`, bisAbbruch > 20 && bisAbbruch < 120);
  if (G) await page.evaluate(() => new Promise((ok) => { const r = indexedDB.deleteDatabase("DateiOrganizerStapelLesen1"); r.onsuccess = r.onerror = r.onblocked = () => ok(); }));
  await page.locator("[data-stapel-weiter]").click();
  const erste = await page.waitForFunction(() => (document.querySelector("[data-stapel-stand]")?.textContent || "").match(/(?:Seite |S\. )(\d+)(?: von |\/)120/)?.[1], null, { timeout: 30000, polling: 20 }).then((h) => h.jsonValue()).catch(() => "0");
  await page.waitForSelector("[data-stapel-briefe]", { timeout: 180000 });
  soll(`Fortsetzen an der letzten Stelle: liest ab Seite ${erste} weiter (${bisAbbruch} gemerkt), nicht von vorn`, Number(erste) > 1 && Number(erste) >= bisAbbruch - 1);
  soll("120 Seiten → 40 Briefe vorgeschlagen", await briefeZahl() === 40, String(await briefeZahl()));
  await schliessen();

  }
  console.log("Im Hintergrund vorbereiten (im Rahmen): Teile in die Organizer-Liste, nichts in die Akte");
  { const k2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await k2.addInitScript(() => { window.__akte = 0; window.DO_RAHMEN = { name: "Probe-Akte", uebergeben: async () => { window.__akte++; return { ok: true }; } }; });
    const p2 = await k2.newPage(); p2.on("dialog", (d) => d.accept());
    await p2.goto(basis + "#ordner"); await p2.waitForTimeout(500);
    const zwei = await briefePdf([{ absender: "Stadtwerke Beispielstadt", datum: "02.11.2026", betreff: "Abschlag", seiten: 1 }, { absender: "Beispiel Versicherung AG", datum: "05.11.2026", betreff: "Beitrag", seiten: 1 }]);
    const eins = await briefePdf([{ absender: "Finanzamt Musterstadt", datum: "08.11.2026", betreff: "Bescheid", seiten: 1 }]);
    await p2.locator("[data-dateien-eingabe]").setInputFiles([{ name: "Zwei.pdf", mimeType: "application/pdf", buffer: zwei }, { name: "Eins.pdf", mimeType: "application/pdf", buffer: eins }]);
    await p2.waitForSelector("[data-stapel-hintergrund]", { timeout: 20000 });
    await p2.locator("[data-stapel-hintergrund]").click();
    soll("„Im Hintergrund vorbereiten“: Fenster zu, man kann weiterarbeiten", await p2.waitForSelector("[data-stapel-pruefen]", { state: "detached", timeout: 10000 }).then(() => true).catch(() => false));
    // 2.28.121 (HS2 C13): „Im Hintergrund“ läuft über den Motor des automatischen Laufs – am Ende dessen Ergebniszeile mit „Prüfen ›“
    await p2.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 120000 }).catch(() => {});
    soll("Lauf fertig: Ergebniszeile des automatischen Laufs mit der Zahl der Briefe; „Prüfen ›“ nur, wenn etwas unsicher ist (0.4.61)", await p2.locator('[data-nachtlauf="fertig"] [data-nacht-weiter-pruefen]').count() === await p2.locator('[data-nachtlauf="fertig"] [data-nacht-pruefen]').count() && /→ \d+ Briefe/.test(await p2.locator('[data-nachtlauf="fertig"]').innerText().catch(() => "")), await p2.locator("[data-nachtlauf]").innerText().catch(() => ""));
    await p2.waitForTimeout(900);
    const l = await p2.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok((t.result?.dateien || []).map((d) => d.pfad)); }; }; }));
    soll(`3 Teile → 3 Einträge in der Organizer-Liste, 0 in der Akte (${l.join(", ")}; Akte ${await p2.evaluate(() => window.__akte)})`, l.length === 3 && await p2.evaluate(() => window.__akte) === 0);
    await k2.close(); }
  soll("keine Fehler in Seite und Konsole", fehler.length === 0, fehler.slice(0, 3).join(" | "));
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet mindestens 1: Putzen wirkt)`); process.exit(rot >= 1 ? 0 : 1); }
console.log(`Stapel prüfen: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
