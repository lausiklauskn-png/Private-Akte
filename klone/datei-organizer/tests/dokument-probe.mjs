// Probe 0.4.54 (HS5 22.12.2026): Dokumentansicht – lesen, markieren, Notizen, Seiten, zusammenführen; das Original bleibt Byte für Byte. Nur erfundene Daten.
//   node tests/dokument-probe.mjs [--fotos]              → grün (Fotos nach docs/vorschau/0.4.54/)
//   node tests/dokument-probe.mjs --app <alter Stand>    → Gegenprobe: ROT (exit 1)
//   node tests/dokument-probe.mjs --ohne-notstand        → Gegenprobe: Striche ohne Vormerken im App-Speicher: ROT (Teil 6)
//   node tests/dokument-probe.mjs --ohne-entwurf         → Gegenprobe: Notiz-Entwurf wird nicht vorgemerkt: ROT (Teil 7)
//   node tests/dokument-probe.mjs --sabotage             → Selbst-Gegenprobe (Striche ohne Warteschlange, Rückgängig tot, Leck beim Schließen): ROT (exit 1)
import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url)), arg = (n) => process.argv.includes(n);
const APP = arg("--app") ? process.argv[process.argv.indexOf("--app") + 1] : HIER, SAB = arg("--sabotage"), OHNE_NOT = arg("--ohne-notstand"), OHNE_ENTWURF = arg("--ohne-entwurf"), GEGEN = SAB || arg("--app"), FOTOS = arg("--fotos") && join(HIER, "docs/vorschau/0.4.54");
const FOTOS56 = FOTOS && join(HIER, "docs/vorschau/0.4.56"); if (FOTOS) for (const f of [FOTOS, FOTOS56]) await mkdir(f, { recursive: true });
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(APP, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end("leer"); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
async function pdf(absender, n, scan = false) {
  const d = await lib.PDFDocument.create(), f = await d.embedFont(lib.StandardFonts.Helvetica);
  for (let k = 1; k <= n; k++) { const s = d.addPage([595, 842]); let y = 780; if (scan) { s.drawRectangle({ x: 60, y: 700, width: 300, height: 8 }); continue; }
    for (const z of [absender, "Musterweg 1, 12345 Beispielstadt", "", "Frau Mara Probe", "Probenweg 2", "12345 Beispielstadt", "", "Datum: 03.03.2026", `Abschlag Strom Seite ${k}`, "", "Sehr geehrte Frau Probe,", "der neue Abschlag betraegt 61,00 Euro im Monat.", "Bitte zahlen Sie bis zum 31.03.2026.", "Mit freundlichen Gruessen", absender]) { s.drawText(z, { x: 60, y, size: 14, font: f }); y -= 30; } }
  return Buffer.from(await d.save());
}
const A = await pdf("Stadtwerke Beispielstadt GmbH", 3), B = await pdf("Beispiel Versicherung AG", 2), S = await pdf("", 1, true);
const teile = {}; const browser = await chromium.launch(); const FRIST = GEGEN ? 6000 : 15000;
const melder = (t) => { teile[t] = { gruen: 0, rot: 0, zeilen: [] }; return (name, bed, mehr = "") => { teile[t][bed ? "gruen" : "rot"]++; teile[t].zeilen.push(bed ? `  ✓ ${name}` : `  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); }; };
const lesen = (p) => p.evaluate(async () => {
  const hol = (db, store, f) => new Promise((ok) => { const r = indexedDB.open(db, 1); r.onupgradeneeded = () => r.result.createObjectStore(store); r.onsuccess = () => { const q = f(r.result.transaction(store).objectStore(store)); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; r.onerror = () => ok(null); });
  const z = await hol("DateiOrganizer1", "kv", (s) => s.get("zustand")), namen = await hol("DateiOrganizerDateien1", "dateien", (s) => s.getAllKeys()), werte = await hol("DateiOrganizerDateien1", "dateien", (s) => s.getAll());
  const kopien = {}; for (const [i, n] of (namen || []).entries()) { const b = new Uint8Array(await werte[i].blob.arrayBuffer()); let s = ""; for (let k = 0; k < b.length; k += 8192) s += String.fromCharCode(...b.subarray(k, k + 8192)); kopien[n] = btoa(s); }
  return { dateien: z?.dateien || [], kopien };
});
const bytes = (st, n) => Buffer.from(st.kopien[n] || "", "base64");
/** Anmerkungen und Seiten eines gespeicherten PDFs – mit pdf-lib gelesen, nicht mit der App. */
async function inhalt(b) { if (!b.length) return { seiten: 0, marken: [], drehung: [] }; const N = lib.PDFName, d = await lib.PDFDocument.load(b, { updateMetadata: false }), marken = [];
  d.getPages().forEach((p, i) => { const a = p.node.Annots(); for (let k = 0; k < (a?.size() || 0); k++) { const x = a.lookup(k), c = x.lookup(N.of("Contents")); marken.push({ seite: i, art: String(x.lookup(N.of("Subtype"))).slice(1), text: c ? c.decodeText() : "", von: x.lookup(N.of("T"))?.decodeText?.() || "" }); } });
  return { seiten: d.getPageCount(), marken, drehung: d.getPages().map((p) => p.getRotation().angle) }; }
async function bis(f, ms = FRIST) { let w; for (const ab = Date.now(); Date.now() - ab < ms;) { w = await f(); if (w) return w; await new Promise((ok) => setTimeout(ok, 150)); } return w; }
async function umgebung(soll, groesse, touch = false, vorher = null, profil = null) {
  const art = { viewport: groesse, hasTouch: touch, deviceScaleFactor: FOTOS ? 2 : 1 }, k = profil ? await chromium.launchPersistentContext(profil, art) : await browser.newContext(art); await k.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
  if (SAB) await k.addInitScript(() => { window.__markOhneSchlange = true; window.__markRueckTot = true; }); if (vorher) await k.addInitScript(vorher);
  const p = await k.newPage(); p.setDefaultTimeout(FRIST); p.on("dialog", (d) => void d.accept()); p.on("pageerror", (e) => soll(`Fehler in der Seite: ${String(e).slice(0, 160)}`, false)); p.__soll = soll; return { k, p };
}
async function holen(p, dateien) {
  await p.goto(basis + "#ordner"); await p.waitForSelector("[data-ablage]"); await p.locator("[data-dateien-eingabe]").setInputFiles(dateien.map(([name, buffer]) => ({ name, mimeType: "application/pdf", buffer })));
  await p.locator("[data-stapel-ohne-trennen]").click(); for (const _ of dateien) { await p.waitForFunction(() => document.querySelector("[data-stapel-fertig], [data-stapel-ohne-trennen]:not(:disabled)") || !document.querySelector("[data-stapel-pruefen]")); await p.waitForTimeout(200); const f = p.locator("[data-stapel-fertig]"), o = p.locator("[data-stapel-ohne-trennen]"); if (await f.count()) await f.click(); else if (await o.count()) await o.click(); }
  if (await p.locator("[data-stapel-fertig]").count()) await p.locator("[data-stapel-fertig]").click(); await p.waitForSelector("[data-stapel-pruefen]", { state: "detached" });
  await bis(async () => (await lesen(p)).dateien.length >= dateien.length); await p.waitForTimeout(500);
}
async function oeffnen(p, name) {
  await p.evaluate(() => { location.hash = "finden"; }); if (!(await p.locator("[data-dokument-oeffnen]").count())) await p.locator(`[data-datei="${name}"]`).click();
  // ausdrücklich geprüft: sonst wäre die Gegenprobe gegen einen Stand ohne Dokumentansicht nur „abgebrochen“
  if (!(await p.locator("[data-dokument-oeffnen]").first().waitFor().then(() => true, () => false))) { p.__soll("Im Steckbrief einer PDF gibt es „Lesen und markieren“", false); throw new Error("keine Dokumentansicht"); }
  await p.locator("[data-dokument-oeffnen]").first().click(); await p.waitForSelector("[data-dokument] [data-leser-seite] canvas.fertig");
}
/** Über eine Textzeile ziehen (Anteil der Seite in %). */
const LAGE = { absender: 5.8, abschlag: 34.8, zahlen: 49 };
async function strich(p, seite, y, warten = 60) { const b = await p.locator(`[data-leser-seite="${seite}"]`).boundingBox(); const Y = b.y + b.height * y / 100; await p.mouse.move(b.x + b.width * 0.105, Y); await p.mouse.down(); await p.mouse.move(b.x + b.width * 0.2, Y, { steps: 3 }); await p.mouse.move(b.x + b.width * 0.33, Y, { steps: 3 }); await p.mouse.up(); if (warten) await p.waitForTimeout(warten); }
const FA = "A – bearbeitet.pdf";

async function teilMarkieren() {
  const soll = melder("1 Markieren, Notizen, Original"), { k, p } = await umgebung(soll, { width: 1280, height: 800 }); await holen(p, [["A.pdf", A]]); await oeffnen(p, "A.pdf");
  const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(400); await p.screenshot({ path: `${FOTOS}/dokument-${n}-1280x800.png` }); } };
  await foto("lesen"); await p.locator("[data-leser-suche]").fill("Abschlag Strom"); soll("Suche im Dokument: 3 Treffer", await bis(async () => (await p.locator("[data-leser-treffer]").getAttribute("data-leser-treffer").catch(() => "")) === "3")); await p.locator("[data-leser-suche]").fill("");
  await p.locator('[data-dok-gruppe="markieren"]').click(); await p.waitForSelector("[data-dok-unter]"); await p.locator('[data-leser-seite="0"]').scrollIntoViewIfNeeded(); await p.evaluate(() => { document.querySelector(".pl-band").scrollTop = 0; }); await p.waitForTimeout(300);
  await strich(p, 0, LAGE.absender, 0); await strich(p, 0, LAGE.abschlag, 0); // zwei schnelle Striche
  let st = await bis(async () => { const s = await lesen(p); return (await inhalt(bytes(s, FA))).marken.length >= 2 && s; }) || await lesen(p), i = await inhalt(bytes(st, FA));
  soll(`zwei schnelle Striche: beide als Anmerkung in der Fassung (${i.marken.map((m) => `${m.art} „${m.text}“`).join(", ")})`, i.marken.length === 2 && i.marken.every((m) => m.art === "Highlight") && i.marken.some((m) => /Stadtwerke/.test(m.text)) && i.marken.some((m) => /Abschlag Strom/.test(m.text)));
  st = await bis(async () => { const s = await lesen(p); return s.dateien.length === 2 && s; }) || st; const f = st.dateien.find((d) => d.pfad === FA), o = st.dateien.find((d) => d.pfad === "A.pdf");
  soll("Original Byte für Byte unverändert", bytes(st, "A.pdf").equals(A));
  soll("Fassung steht verknüpft neben dem Original, Angaben übernommen, noch nicht bestätigt", f?.fassungVon === "A.pdf" && f.haken === false && !f.herkunft && f.felder.absender?.wert === o?.felder.absender?.wert, JSON.stringify({ v: f?.fassungVon, h: f?.haken }));
  await foto("markieren");
  await p.locator('[data-dok-werkzeug="rueck"]').click(); soll("„Rückgängig“ nimmt den letzten Strich zurück", await bis(async () => (await inhalt(bytes(await lesen(p), FA))).marken.length === 1, 5000));
  await p.locator('[data-dok-werkzeug="notiz"]').click(); const b = await p.locator('[data-leser-seite="0"]').boundingBox(); await p.mouse.click(b.x + b.width * 0.3, b.y + b.height * LAGE.zahlen / 100);
  await p.locator("[data-pm-notiz]").fill("Dauerauftrag anpassen"); await foto("notiz"); await p.locator("[data-pm-zu]").click();
  soll("Notiz liegt mit Text im PDF", await bis(async () => (await inhalt(bytes(await lesen(p), FA))).marken.some((m) => m.art === "Text" && m.text === "Dauerauftrag anpassen")));
  await p.locator('[data-dok-werkzeug="filter"]').click(); const zahl = async (n) => p.locator(`[data-dok-filter-kat="${n}"] [data-dok-filter-n]`).innerText();
  soll(`Filter zählt (Gelb ${await zahl("Gelb")}, Notizen ${await zahl("Notizen")})`, (await zahl("Gelb")) === "1" && (await zahl("Notizen")) === "1"); await foto("filter");
  await p.locator('[data-dok-filter-kat="Gelb"] input').uncheck(); soll("Gelb ausgeblendet – nur die Anzeige, das PDF bleibt", (await bis(async () => (await p.locator('.pm-marke[data-farbe="Gelb"]').count()) === 0)) && (await inhalt(bytes(await lesen(p), FA))).marken.length === 2); await p.locator('[data-dok-filter-kat="Gelb"] input').check(); await p.locator("[data-dok-filter-zu]").click();
  await p.locator('[data-dok-werkzeug="radieren"]').click(); await p.locator(".pm-marke").first().click(); soll("Radieren entfernt die Markierung", await bis(async () => { const m = (await inhalt(bytes(await lesen(p), FA))).marken; return m.length === 1 && m[0].art === "Text"; }));
  // Strich und sofort zurück: er kommt trotzdem in seine Fassung
  await p.locator('[data-dok-farbe="Grün"]').click(); await strich(p, 0, LAGE.zahlen, 0); await p.locator("[data-dok-zu]").click(); await p.waitForSelector("[data-dokument]", { state: "detached" });
  soll("Strich und sofort geschlossen: er ist trotzdem gespeichert", await bis(async () => (await inhalt(bytes(await lesen(p), FA))).marken.some((m) => /zahlen Sie/.test(m.text))), JSON.stringify((await inhalt(bytes(await lesen(p), FA))).marken));
  await p.waitForTimeout(700); await p.reload(); await oeffnen(p, "A.pdf"); soll("nach dem Neuladen öffnet „A.pdf“ die Fassung mit Markierung und Notiz", (await p.locator('[data-dok-stand="fassung"]').count()) === 1 && await bis(async () => (await p.locator(".pm-marke").count()) >= 1 && (await p.locator(".pm-notiz").count()) === 1));
  await p.locator("[data-dok-original]").click(); await p.waitForSelector('[data-dok-stand="original"]'); await p.waitForTimeout(800); soll("„Original zeigen“: ohne Markierung", (await p.locator(".pm-marke, .pm-notiz").count()) === 0);
  await p.goBack(); soll("Zurück-Taste schließt nur das Dokument", await bis(async () => !(await p.locator("[data-dokument]").count())) && /finden/.test(p.url()));
  await k.close();
}
async function teilSeiten() {
  const soll = melder("2 Seiten, Zusammenführen"), { k, p } = await umgebung(soll, { width: 1280, height: 800 }); await holen(p, [["A.pdf", A], ["B.pdf", B]]); await oeffnen(p, "A.pdf");
  const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(500); await p.screenshot({ path: `${FOTOS}/dokument-${n}-1280x800.png` }); } }, fa = async () => inhalt(bytes(await lesen(p), FA));
  const texte = async () => p.evaluate(async () => [...document.querySelectorAll("[data-dok-seite]")].length);
  await p.locator('[data-dok-gruppe="seiten"]').click(); await p.waitForSelector('[data-dok-seite="2"] img'); await foto("seiten");
  await p.locator('[data-dok-drehen="1"]').click(); soll("Seite 2 gedreht, die anderen nicht", await bis(async () => (await fa()).drehung.join() === "0,90,0"));
  await p.waitForFunction(() => !document.querySelector("[data-dok-status]")); await p.waitForTimeout(300);
  const a = await p.locator('[data-dok-seite="2"] .dok-mini').boundingBox(), z = await p.locator('[data-dok-seite="0"]').boundingBox(); await p.mouse.move(a.x + 20, a.y + 30); await p.mouse.down(); await p.mouse.move(z.x + 30, z.y + 40, { steps: 6 }); await p.mouse.move(z.x + 10, z.y + 40, { steps: 2 }); await foto("seite-ziehen"); await p.mouse.up();
  soll("Seite 3 nach vorn gezogen", await bis(async () => (await fa()).drehung.join() === "0,0,90"), (await fa()).drehung.join());
  await p.waitForFunction(() => !document.querySelector("[data-dok-status]")); await p.locator('[data-dok-seite-weg="2"]').click(); soll("Seite entfernt: 2 Seiten", await bis(async () => (await fa()).seiten === 2));
  { // jedes Objekt der Datei ansehen, auch was auf keiner Seite steht: zwei Seitenobjekte, und der Text der entfernten Seite 2 in keinem Strom
    const d = await lib.PDFDocument.load(bytes(await lesen(p), FA), { updateMetadata: false }), alle = d.context.enumerateIndirectObjects().map((x) => x[1]), blaetter = alle.filter((o) => o instanceof lib.PDFDict && String(o.lookup(lib.PDFName.of("Type"))) === "/Page").length;
    const hex = Buffer.from("Abschlag Strom Seite 2").toString("hex").toUpperCase(), da = alle.some((o) => { try { return Buffer.from(lib.decodePDFRawStream(o).decode()).toString("latin1").toUpperCase().includes(hex); } catch { return false; } });
    const kontrolle = (await lib.PDFDocument.load(A)).context.enumerateIndirectObjects().some(([, o]) => { try { return Buffer.from(lib.decodePDFRawStream(o).decode()).toString("latin1").toUpperCase().includes(hex); } catch { return false; } });
    soll("die entfernte Seite steckt nicht mehr in der Datei (im Original ist ihr Text zu finden)", kontrolle && !da && blaetter === 2, `${blaetter} Seitenobjekte, Text ${da ? "noch da" : "weg"}, Kontrolle ${kontrolle}`); }
  await p.waitForFunction(() => !document.querySelector("[data-dok-status]")); await p.locator("[data-dok-seiten-rueck]").click(); soll("„Rückgängig“: wieder 3 Seiten in der Reihenfolge davor", await bis(async () => (await fa()).drehung.join() === "0,0,90")); soll("Raster zeigt 3 Seiten", await bis(async () => (await texte()) === 3));
  await p.locator('[data-dok-gruppe="zusammen"]').click(); await p.locator('[data-dok-seite-dazu="0"]').click(); await p.locator("[data-dok-pdf-waehlen]").click(); await p.locator('[data-dok-pdf="B.pdf"]').click();
  soll("Container: 1 eigene Seite + 2 aus B.pdf", await bis(async () => (await p.locator("[data-zf-container]").getAttribute("data-zf-container")) === "3")); await foto("zusammenfuehren");
  await p.locator("[data-zf-los]").click(); const st = await bis(async () => { const s = await lesen(p); return s.dateien.find((d) => /zusammengeführt/.test(d.pfad)) && s; }) || await lesen(p), n = st.dateien.find((d) => /zusammengeführt/.test(d.pfad))?.pfad;
  soll(`neues PDF in der Liste (${n}): 3 Seiten`, !!n && (await inhalt(bytes(st, n))).seiten === 3); soll("beide Originale Byte für Byte unverändert", bytes(st, "A.pdf").equals(A) && bytes(st, "B.pdf").equals(B));
  await k.close();
}
async function teilLeiste() {
  const soll = melder("3 Leiste, Scan ohne Text"), ocr = () => { window.__erkannt = 0; window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), ocr: async () => { window.__erkannt++; return [{ text: "Erfundene Zeile vom Scan", x: 10, y: 14, w: 55, h: 3 }]; } }; };
  const { k, p } = await umgebung(soll, { width: 1280, height: 800 }, false, ocr); await holen(p, [["Scan.pdf", S]]); await oeffnen(p, "Scan.pdf");
  const lage = () => p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), L = r("[data-dok-leiste]"), D = r(".pl-band"); return { seite: document.querySelector("[data-dok-leiste]").dataset.dokLeiste, ueber: !(L.right <= D.left + 1 || L.left >= D.right - 1 || L.bottom <= D.top + 1 || L.top >= D.bottom - 1) }; });
  let l = await lage(); soll("ab Werk rechts, verdeckt die Seite nicht", l.seite === "r" && !l.ueber, JSON.stringify(l));
  const zieh = async (x, y) => { const g = await p.locator("[data-dok-griff]").boundingBox(); await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await p.mouse.down(); await p.mouse.move(x, y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150); return lage(); };
  l = await zieh(60, 300); soll("nach links gezogen: angeheftet, verdeckt nichts", l.seite === "l" && !l.ueber, JSON.stringify(l)); l = await zieh(640, 780); soll("nach unten gezogen: angeheftet, verdeckt nichts", l.seite === "u" && !l.ueber, JSON.stringify(l));
  await p.locator("[data-dok-klapp]").click(); soll("eingeklappt: nur noch Griff und Pfeil", (await p.locator("[data-dok-gruppe]").count()) === 0); await p.locator("[data-dok-klapp]").click();
  await p.locator('[data-dok-gruppe="markieren"]').click(); await p.waitForTimeout(600); await strich(p, 0, 15.5, 0); const st = await bis(async () => { const s = await lesen(p); return (await inhalt(bytes(s, "Scan – bearbeitet.pdf"))).marken.length === 1 && s; });
  if (!st) teile["3 Leiste, Scan ohne Text"].zeilen.push("   " + JSON.stringify({ t: await p.locator("[data-dokument]").innerText(), n: await p.evaluate(() => window.__erkannt), d: (await lesen(p)).dateien.map((d) => d.pfad) }).slice(0, 400));
  soll("Scan ohne Text: die Seite wird beim Markieren gelesen, der Strich liegt auf dem erkannten Text", !!st && /vom Scan|Erfundene/.test((await inhalt(bytes(st, "Scan – bearbeitet.pdf"))).marken[0].text));
  await k.close();
}
async function teilHandy() {
  const soll = melder("4 Handy 360"), { k, p } = await umgebung(soll, { width: 360, height: 740 }, true); await holen(p, [["A.pdf", A], ["B.pdf", B]]); await oeffnen(p, "A.pdf");
  const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(500); await p.screenshot({ path: `${FOTOS}/dokument-${n}-360x740.png` }); } };
  const masse = async (wo) => { const m = await p.evaluate(() => { const aus = []; for (const b of document.querySelectorAll("[data-dokument] button")) { const r = b.getBoundingClientRect(); if (!r.width || b.closest(".zf-liste, .dok-raster ol, .pm-lage")) continue; if (r.height > 32.5 || r.height < 23.5 || r.width < 23.5 || r.right > innerWidth + 1 || r.left < -1) { const s = b.closest(".pl-kopf, .zf-quellen"); if (s && r.height <= 32.5) continue; aus.push(`${b.getAttribute("aria-label") || b.innerText} ${Math.round(r.width)}×${Math.round(r.height)}`); } } return { aus, breit: document.documentElement.scrollWidth > innerWidth }; }); soll(`${wo}: Knöpfe 24–32 px, nichts über den Rand`, !m.aus.length && !m.breit, m.aus.join(", ")); };
  await masse("Lesen"); await foto("lesen"); await p.locator('[data-dok-gruppe="markieren"]').click(); await p.waitForSelector("[data-dok-unter]"); await p.waitForTimeout(400); await strich(p, 0, LAGE.abschlag, 200); await masse("Markieren"); soll("Markieren am Handy", await bis(async () => (await inhalt(bytes(await lesen(p), FA))).marken.length === 1)); await p.waitForTimeout(500); await foto("markieren");
  await p.locator('[data-dok-gruppe="seiten"]').click(); await p.waitForSelector('[data-dok-seite="2"] img'); await masse("Seiten"); await foto("seiten"); await p.locator('[data-dok-gruppe="zusammen"]').click(); await p.locator('[data-dok-seite-dazu="0"]').click(); await masse("Zusammenführen"); await foto("zusammenfuehren");
  await k.close();
}
/** An die Akte: Index-Feld `fassungVon` = SHA-256 des Originals, und das Original geht mit – auch wenn nur die Fassung bestätigt ist. */
async function teilAkte() {
  const soll = melder("5 Übergabe mit Original"), huelle = () => { window.__pakete = []; window.DO_RAHMEN = { name: "Familienakte", uebergeben: async (x) => { window.__pakete.push({ index: JSON.parse(x.index).dateien, nur: !!x.nurBestaetigt, dateien: await Promise.all(x.dateien.map(async (d) => ({ pfad: d.pfad, kennung: d.kennung, original: d.original, groesse: d.datei.size }))) }); return { ok: false, text: "Probe: nicht angenommen" }; } }; };
  const { k, p } = await umgebung(soll, { width: 1280, height: 800 }, false, huelle); await holen(p, [["A.pdf", A], ["B.pdf", B]]); await oeffnen(p, "A.pdf");
  await p.locator('[data-dok-gruppe="seiten"]').click(); await p.locator('[data-dok-drehen="0"]').click(); await bis(async () => (await lesen(p)).dateien.length === 3); await p.locator("[data-dok-zu]").click();
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400); for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(600); }
  const st = await bis(async () => { const s = await lesen(p); return s.dateien.every((d) => d.stufe >= 5) && s; }) || await lesen(p), sha = st.dateien.find((d) => d.pfad === "A.pdf")?.sha256; soll("Fassung merkt die Prüfsumme ihres Originals", !!sha && st.dateien.find((d) => d.pfad === FA)?.fassungVonSha === sha);
  const offen = p.locator(`[data-pruef="${FA}"] [data-pruef-wahl]`); if (await offen.count()) { await offen.check(); await p.locator("[data-alle-uebernehmen]").first().click(); await p.waitForTimeout(500); } // Bereich noch offen: erst übernehmen
  await p.locator(`[data-sicher="${FA}"] [data-sicher-haken]`).check(); await p.locator("[data-ziel-bestaetigen]").first().click().catch(() => {}); await p.locator("[data-abschluss-knopf]").click();
  const x = await bis(async () => (await p.evaluate(() => window.__pakete)).at(-1)), e = x?.index.find((d) => d.pfad === FA), o = x?.dateien.find((d) => d.pfad === "A.pdf");
  soll("Index: fassungVon = SHA-256 des Originals, nur an der Fassung", e?.fassungVon === sha && x.index.filter((d) => d.fassungVon).length === 1);
  soll(`nur die Fassung bestätigt: sie und ihr Original gehen mit, B.pdf nicht (${x?.dateien.map((d) => d.pfad).join(", ")})`, x?.nur && x.dateien.length === 2 && o?.kennung === sha && o.original === true && o.groesse === A.length && !x.dateien.find((d) => d.pfad === FA).original);
  await k.close();
}
/** 0.4.54: ein Strich, der beim Beenden der App noch nicht gespeichert war, steht nach dem nächsten Start in der Fassung; was sich nicht speichern lässt, wird genannt. */
async function teilNotstand() {
  const soll = melder("6 Striche nach einem Abbruch"), { k, p } = await umgebung(soll, { width: 1280, height: 800 }); if (OHNE_NOT) await k.addInitScript(() => { window.__markOhneNotstand = true; });
  await holen(p, [["A.pdf", A]]); await oeffnen(p, "A.pdf");
  const werkzeug = async (q) => { await q.locator('[data-dok-gruppe="markieren"]').click(); await q.waitForSelector("[data-dok-unter]"); await q.evaluate(() => { document.querySelector(".pl-band").scrollTop = 0; }); await q.waitForTimeout(300); };
  const vermerkt = (q) => q.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizerStriche1", 1); r.onupgradeneeded = () => r.result.createObjectStore("schritte", { keyPath: "nr", autoIncrement: true }); r.onsuccess = () => { const g = r.result.transaction("schritte").objectStore("schritte").getAll(); g.onsuccess = () => { r.result.close(); ok(g.result); }; }; }));
  await werkzeug(p); await p.evaluate(() => { window.PDFLib.PDFDocument.prototype.save = () => new Promise(() => {}); }); // Speichern kommt nie an – wie beendet
  await strich(p, 0, LAGE.abschlag); const v = await bis(async () => { const x = await vermerkt(p); return x.length && x; }, 4000) || [];
  soll("der Strich liegt sofort im App-Speicher", v.length === 1); soll("ohne Text aus dem Dokument", !/Abschlag|Strom|Stadtwerke|Probe/.test(JSON.stringify(v)), JSON.stringify(v).slice(0, 200));
  { const namen = await p.evaluate(async () => (await indexedDB.databases()).map((d) => d.name)); soll("eigene Datenbank, keine von Workflow PDF Pro (gleicher Ursprung github.io)", namen.includes("DateiOrganizerStriche1") && namen.every((n) => n.startsWith("DateiOrganizer")), namen.join(", ")); }
  soll("Ausgangslage: noch keine Fassung gespeichert", (await lesen(p)).dateien.length === 1);
  await p.close(); const q = await k.newPage(); q.setDefaultTimeout(FRIST); q.on("dialog", (d) => void d.accept()); q.on("pageerror", (e) => soll(`Fehler in der Seite: ${String(e).slice(0, 160)}`, false));
  await q.goto(basis + "#ordner"); const da = await bis(async () => { const s = await lesen(q), b = bytes(s, FA); return b.length && (await inhalt(b)).marken; }, 8000) || [];
  soll("nach dem Neustart steht er in der Fassung, mit seinem Text", da.length === 1 && da[0].art === "Highlight" && /Abschlag Strom/.test(da[0].text), JSON.stringify(da));
  soll("die App sagt es", await bis(() => q.getByText("Noch nicht gespeicherte Markierungen wurden nachgetragen.").count(), 4000)); soll("der Vermerk ist weg", await bis(async () => !(await vermerkt(q)).length, 4000)); soll("Original Byte für Byte", bytes(await lesen(q), "A.pdf").equals(A));
  // Speichern scheitert: genannt, nicht verloren
  await oeffnen(q, "A.pdf"); await werkzeug(q); await q.evaluate(() => { const P = window.PDFLib.PDFDocument.prototype, alt = P.save; window.__heil = () => { P.save = alt; }; P.save = async () => { throw new Error("gestellt"); }; });
  await strich(q, 0, LAGE.zahlen); const kasten = q.locator("[data-dok-geblieben]"); soll("scheitert das Speichern, steht der Strich mit Dokument und Seite da", await bis(() => kasten.count(), 8000) && /A.*Seite 1/.test(await kasten.innerText().catch(() => "")), await kasten.innerText().catch(() => "nichts"));
  if (FOTOS && await kasten.count()) for (const [w, h] of [[1280, 800], [360, 740]]) { await q.setViewportSize({ width: w, height: h }); await q.waitForTimeout(400); await q.screenshot({ path: `${FOTOS}/dokument-geblieben-${w}x${h}.png` }); }
  await q.locator("[data-dok-zu]").click(); await q.waitForSelector("[data-dokument]", { state: "detached" }); await q.waitForTimeout(400); await q.evaluate(() => window.__heil()); // Dokument schon zu – der Schritt darf trotzdem nicht entfallen
  if (await kasten.count()) await q.locator("[data-dok-geblieben-nochmal]").click(); const zwei = await bis(async () => { const x = (await inhalt(bytes(await lesen(q), FA))).marken; return x.length === 2 && x; }, 8000);
  soll("„Noch einmal versuchen“ nach dem Schließen: beide Striche in derselben Fassung", !!zwei && (await lesen(q)).dateien.length === 2); soll("danach ist der Kasten weg", !(await kasten.count()));
  await k.close();
}
/** 0.4.56 (Markieren Fassung 8): Notiz-Entwurf übersteht das harte Ende der App, Verfasser, Zug ins Leere, Notiztext beim Zeigen. */
async function teilNotiz() {
  const soll = melder("7 Notiz-Entwurf, Verfasser, Zug ins Leere"), profil = mkdtempSync(join(tmpdir(), "do-notiz-")), { k, p } = await umgebung(soll, { width: 1280, height: 800 }, false, null, profil); if (OHNE_ENTWURF) await k.addInitScript(() => { window.__markOhneEntwurf = true; });
  await holen(p, [["A.pdf", A]]); await oeffnen(p, "A.pdf");
  await p.locator('[data-dok-gruppe="markieren"]').click(); await p.waitForSelector("[data-dok-unter]"); await p.evaluate(() => { document.querySelector(".pl-band").scrollTop = 0; }); await p.waitForTimeout(300);
  const blatt = await p.locator('[data-leser-seite="0"]').boundingBox(), punkt = (x, y) => [blatt.x + blatt.width * x, blatt.y + blatt.height * y / 100];
  await p.mouse.move(...punkt(0.105, LAGE.zahlen)); await p.mouse.down(); await p.mouse.move(...punkt(0.5, LAGE.zahlen), { steps: 4 }); await p.mouse.move(...punkt(0.95, LAGE.zahlen), { steps: 4 }); await p.mouse.up();
  const eins = await bis(async () => { const x = (await inhalt(bytes(await lesen(p), FA))).marken; return x.length && x; }) || [];
  soll("Zug bis neben die Zeile markiert die ganze Zeile, nicht nur das erste Wort", /Bitte zahlen Sie bis zum 31\.03\.202/.test(eins[0]?.text || ""), JSON.stringify(eins)); soll("Verfasser der Anmerkung ist „Datei-Organizer“", eins[0]?.von === "Datei-Organizer", eins[0]?.von);
  await p.locator('[data-dok-werkzeug="notiz"]').click(); await p.mouse.click(...punkt(0.3, LAGE.abschlag)); await p.locator("[data-pm-notiz]").fill("Zuerst"); await p.locator("[data-pm-zu]").click();
  soll("Notiz gespeichert", await bis(async () => (await inhalt(bytes(await lesen(p), FA))).marken.some((m) => m.text === "Zuerst")));
  await p.locator('[data-dok-gruppe="markieren"]').click(); // Werkzeug weglegen: jetzt öffnet ein Tipp die Notiz
  await p.mouse.move(5, 5); await p.locator(".pm-notiz").first().hover(); const oben = () => p.evaluate(() => { const h = document.getElementById("pmHinweis"); if (!h) return "fehlt"; h.style.pointerEvents = "auto"; const r = h.getBoundingClientRect(), o = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return h.contains(o) ? "oben" : "verdeckt"; });
  soll("Zeigen auf die Notiz: ihr Text liegt über dem Dokument", await bis(async () => (await oben()) === "oben", 4000), await oben());
  if (FOTOS) await p.screenshot({ path: `${FOTOS56}/dokument-notiz-zeigen-1280x800.png` });
  await p.evaluate(() => { document.getElementById("pmHinweis")?.style.removeProperty("pointer-events"); }); await p.mouse.move(5, 5); if (FOTOS) { await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(600); } // die Notiz gleich am Handy öffnen
  { const r = await bis(() => p.locator(".pm-notiz").first().boundingBox({ timeout: 1000 }).catch(() => null)); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); } // echter Klick: beim Drücken zeichnet der Baustein den Zettel neu, locator.click hält das für verdeckt
  await p.locator("[data-pm-notiz]").fill("Zuerst, dann noch der Dauerauftrag"); await p.waitForTimeout(1500); // Feld noch offen
  if (FOTOS) await p.screenshot({ path: `${FOTOS56}/dokument-notiz-offen-360x740.png` });
  soll("noch nicht im PDF, solange das Feld offen ist", !(await inhalt(bytes(await lesen(p), FA))).marken.some((m) => /Dauerauftrag/.test(m.text)));
  // Hartes Ende der ganzen App: alle Vorgänge dieses Browsers sofort beenden (kein Ereignis der Seite), dann mit demselben Profil neu starten
  try { execFileSync("pkill", ["-9", "-f", profil]); } catch { /* unten geprüft */ } let laeuft = true; await bis(async () => { try { execFileSync("pgrep", ["-f", profil]); return false; } catch { laeuft = false; return true; } });
  soll("die App ist wirklich hart beendet", !laeuft); await k.close().catch(() => {});
  const { k: k2, p: q } = await umgebung(soll, { width: 1280, height: 800 }, false, null, profil); await q.goto(basis + "#ordner");
  const m = await bis(async () => { const x = (await inhalt(bytes(await lesen(q), FA))).marken; return x.some((y) => /Dauerauftrag/.test(y.text)) && x; }, 8000);
  soll("nach dem harten Ende steht der angefangene Notiztext in der Fassung, die alte Notiz nicht doppelt", !!m && m.length === 2 && m.some((y) => y.text === "Zuerst, dann noch der Dauerauftrag"), JSON.stringify((await inhalt(bytes(await lesen(q), FA))).marken));
  soll("Original Byte für Byte", bytes(await lesen(q), "A.pdf").equals(A)); await k2.close(); rmSync(profil, { recursive: true, force: true });
}
const laeufe = { 1: teilMarkieren, 2: teilSeiten, 3: teilLeiste, 4: teilHandy, 5: teilAkte, 6: teilNotstand, 7: teilNotiz };
await Promise.all(Object.entries(laeufe).map(async ([n, f]) => { try { await f(); } catch (e) { const t = Object.keys(teile).find((x) => x.startsWith(n)); teile[t].rot++; teile[t].zeilen.push(`  ✗ ROT: abgebrochen – ${String(e.message || e).split("\n").slice(0, 3).join(" ")}`); } }));
await browser.close(); server.close();
let rot = 0; for (const [t, x] of Object.entries(teile).sort()) { console.log(`${t}: ${x.gruen} grün, ${x.rot} rot`); x.zeilen.forEach((q) => console.log(q)); rot += x.rot; }
console.log(rot ? `Dokument-Probe ROT: ${rot}` : "Dokument-Probe grün"); process.exit(rot ? 1 : 0);
