// Probe 0.4.54 (HS5 22.12.2026, Datenschutz): eine weggelassene Seite steckt nicht mehr in der ausgegebenen Datei – auch dann nicht, wenn eine behaltene
// Seite auf sie verweist (Link, benanntes Ziel, Lesezeichen, Formularfeld). Alle fünf Wege durch die App: Briefe trennen, Zusammenführen im
// Stapel-Fenster, Seite entfernen, Zusammenführen im Dokument, Notiz entfernen; dazu
// ein alter belasteter Brief: gespeichert unverändert, weitergegeben (Akte, Teilen) sauber. Gesucht wird in den BYTES, auch in entpackten Strömen. Nur erfundene Daten.
//   node tests/pdf-rein-probe.mjs [--fotos]        → grün
//   node tests/pdf-rein-probe.mjs --umgeschrieben  → Gegenprobe: nie geänderte PDFs einer unserer Apps werden neu geschrieben; exit 4 nur, wenn genau das ROT ist
//   node tests/pdf-rein-probe.mjs --ohne-rein      → Gegenprobe: Baustein aus; exit 3 nur, wenn alle sechs Wege ROT sind (ein Absturz gilt nicht)
import { fertigUndZurAkte } from "./_fertig.mjs";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { inflateSync } from "node:zlib";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url)), AUS = process.argv.includes("--ohne-rein"), UMGESCHRIEBEN = process.argv.includes("--umgeschrieben");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(HIER, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end("leer"); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
const WORT = "ZEBRAKUCHEN4711", TITEL = "ZEBRATITEL", FELD = "ZEBRAFELD", BILD = "BILDMARKE-9f3a-ZEBRA";
/** Drei Briefe zu je einer Seite; Seite 2 trägt das Geheimnis (Wort, Bild, Feld). Seite 1 verweist auf Seite 2 und Seite 3. */
async function bau() {
  const d = await lib.PDFDocument.create(), f = await d.embedFont(lib.StandardFonts.Helvetica), X = d.context, N = lib.PDFName.of, S = lib.PDFString.of, s = [];
  for (const [i, wer] of ["Stadtwerke Beispielstadt GmbH", "Beispiel Versicherung AG", "Muster Verein e. V."].entries()) {
    const p = d.addPage([595, 842]); s.push(p); let y = 780;
    for (const z of [wer, "Musterweg 1, 12345 Beispielstadt", "", "Frau Mara Probe", "Probenweg 2", "12345 Beispielstadt", "", `Datum: 0${i + 3}.03.2026`, `Betreff: Schreiben Nummer ${i + 1}`, "", "Sehr geehrte Frau Probe,", i === 1 ? WORT : `Seitentext OFFEN${i + 1}X`, "Mit freundlichen Gruessen"]) { if (z) p.drawText(z, { x: 60, y, size: 12, font: f }); y -= 22; }
    p.drawText("Seite 1 von 1", { x: 260, y: 40, size: 9, font: f });
  }
  s[1].node.setXObject(N("Geheimbild"), X.register(X.stream(BILD, { Type: "XObject", Subtype: "Image", Width: 5, Height: 4, ColorSpace: "DeviceGray", BitsPerComponent: 8 })));
  const link = (y, ziel) => X.register(X.obj({ Type: "Annot", Subtype: "Link", Rect: [300, y, 400, y + 15], Border: [0, 0, 0], ...ziel }));
  s[0].node.set(N("Annots"), X.obj([link(100, { Dest: [s[1].ref, "Fit"] }), link(130, { A: { S: "GoTo", D: [s[1].ref, "Fit"] } }), link(160, { A: { S: "GoTo", D: S("z2") } }), link(190, { Dest: [s[2].ref, "Fit"] })]));
  d.catalog.set(N("Names"), X.obj({ Dests: { Names: [S("z2"), X.obj([s[1].ref, "Fit"])] } }));
  const r = X.nextRef(), e = [X.nextRef(), X.nextRef(), X.nextRef()]; X.assign(r, X.obj({ Type: "Outlines", First: e[0], Last: e[2], Count: 3 }));
  ["Anfang", TITEL, "Schluss"].forEach((t, i) => X.assign(e[i], X.obj({ Title: S(t), Parent: r, Dest: [s[i].ref, "Fit"], ...(i ? { Prev: e[i - 1] } : {}), ...(i < 2 ? { Next: e[i + 1] } : {}) }))); d.catalog.set(N("Outlines"), r);
  const form = d.getForm(); [[0, "a", "bleibt"], [1, "b", FELD]].forEach(([q, n, w]) => { const t = form.createTextField(`gruppe.${n}`); t.setText(w); t.addToPage(s[q], { x: 60, y: 200, width: 200, height: 20 }); });
  return Buffer.from(await d.save({ useObjectStreams: false }));
}
/** Was steht wirklich in den Bytes? Klartext, Hex (so schreibt pdf-lib Text) und UTF-16, roh und entpackt. */
function reste(b, worte = [WORT, TITEL, FELD, BILD]) {
  const t = b.toString("latin1"), teile = [t]; let i = 0;
  while ((i = t.indexOf("stream", i)) >= 0) { if (t.slice(i - 3, i) === "end") { i += 6; continue; } let a = i + 6; if (t[a] === "\r") a++; if (t[a] === "\n") a++; const e = t.indexOf("endstream", a); if (e < 0) break; try { teile.push(inflateSync(b.subarray(a, e), { finishFlush: 2 }).toString("latin1")); } catch { /* nicht gepackt */ } i = e + 9; }
  const alles = teile.join("\n"), gross = alles.toUpperCase(), hex = (s) => Buffer.from(s).toString("hex").toUpperCase(), breit = (s) => [...s].map((c) => c.charCodeAt(0).toString(16).padStart(4, "0")).join("").toUpperCase();
  return worte.filter((w) => alles.includes(w) || gross.includes(hex(w)) || gross.includes(breit(w)));
}
/** Fund der PB (22.12.2026): ein Link auf Seite 5 nahm Seite 5 unsichtbar in den ersten Brief mit. Darum werden die Seitenobjekte in der Datei gezählt, nicht nur die Seiten im Seitenbaum. */
async function seitenObjekte(b) { const d = await lib.PDFDocument.load(b, { updateMetadata: false }); let n = 0; for (const [, o] of d.context.enumerateIndirectObjects()) if (o instanceof lib.PDFDict && String(o.get(lib.PDFName.of("Type"))) === "/Page") n++; return n; }
const Q = await bau(), browser = await chromium.launch(), wege = {}; let gruen = 0, rot = 0, ganzRot = false;
const soll = (weg, name, bed, mehr = "") => { wege[weg] ??= true; if (bed) gruen++; else { rot++; wege[weg] = false; } console.log(`  ${bed ? "✓" : "✗ ROT:"} ${weg}: ${name}${bed || !mehr ? "" : ` – ${mehr}`}`); };
const bis = async (f, ms = 30000) => { let w; for (const ab = Date.now(); Date.now() - ab < ms;) { w = await f(); if (w) return w; await new Promise((ok) => setTimeout(ok, 150)); } return w; };
const b64 = (p, f, a) => p.evaluate(f, a).then((s) => s && Buffer.from(s, "base64"));
const kopie = (p, muster) => b64(p, (m) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizerDateien1", 1); r.onupgradeneeded = () => r.result.createObjectStore("dateien"); r.onsuccess = () => { const s = r.result.transaction("dateien").objectStore("dateien"), n = s.getAllKeys(), w = s.getAll(); w.onsuccess = async () => { r.result.close(); const i = n.result.findIndex((k) => new RegExp(m).test(k)); if (i < 0) return ok(""); const b = new Uint8Array(await w.result[i].blob.arrayBuffer()); let t = ""; for (let k = 0; k < b.length; k += 8192) t += String.fromCharCode(...b.subarray(k, k + 8192)); ok(btoa(t)); }; }; }), muster);
async function seite(ohne = false) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 860 } }), p = await k.newPage(); p.setDefaultTimeout(60000); p.on("dialog", (d) => void d.accept()); p.on("pageerror", (e) => soll("Seite", String(e).slice(0, 160), false));
  // Der Markier-Baustein löscht eine radierte Notiz seit 4.1 auch selbst: die Gegenprobe schaltet darum zusätzlich das Löschen in pdf-lib aus, sonst bewiese dieser Weg nichts
  if (AUS) await p.addInitScript(() => { window.__ohneLoeschen = true; });
  if (AUS || ohne) await p.addInitScript(OHNE);
  await p.goto(basis + "#ordner"); await p.waitForSelector("[data-ablage]"); await p.locator("[data-dateien-eingabe]").setInputFiles([{ name: "Q.pdf", mimeType: "application/pdf", buffer: Q }]); return { k, p };
}
/** Baustein aus (nur Probe): einer mit höherer Fassung steht schon da und tut nichts, der echte hängt sich dann nicht ein. */
const OHNE = () => { if (localStorage.getItem("probe-rein-an")) return; window.__fremdeSeitenAlt = true; /* seit Paket @ a13bfed räumt auch das Trennen selbst auf */ window.WFPPdfRein = { FASSUNG: 99, speichernUmhuellen: (l) => { if (window.__ohneLoeschen) l.PDFContext.prototype.delete = () => false; return true; }, einhaengen() {}, bytes: async (b) => ({ bytes: b, geaendert: false, grund: "", verdacht: false }) }; };
const seiten = async (b) => (await lib.PDFDocument.load(b)).getPageCount();
async function stapel() {
  const { k, p } = await seite(); await p.locator("[data-stapel-weiter]").click(); await p.waitForSelector("[data-stapel-briefe]");
  await p.locator("[data-zf-oeffnen]").click(); for (const i of [0, 2]) await p.locator(`[data-zf-seite-dazu="${i}"]`).click(); await p.locator("[data-zf-los]").click();
  await p.waitForFunction(() => window.__zfErgebnis); const z = await b64(p, async () => { const b = new Uint8Array(await window.__zfErgebnis.datei.arrayBuffer()); let t = ""; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t); });
  soll("Zusammenführen im Stapel-Fenster", "2 Seiten", (await seiten(z)) === 2); soll("Zusammenführen im Stapel-Fenster", "nichts von Seite 2 in der Datei", !reste(z).length, reste(z).join(", ")); { const n = await seitenObjekte(z); soll("Zusammenführen im Stapel-Fenster", `genau 2 Seitenobjekte in der Datei (${n})`, n === 2); } await k.close();
}
async function trennen() {
  const { k, p } = await seite(); await p.locator("[data-stapel-weiter]").click(); await p.waitForSelector("[data-stapel-briefe]"); await p.locator("[data-stapel-weiter]").click(); await p.locator("[data-stapel-fertig]").click(); await p.waitForSelector("[data-stapel-pruefen]", { state: "detached" });
  const b1 = await bis(() => kopie(p, "Brief 1 von 3")), b2 = await bis(() => kopie(p, "Brief 2 von 3")); soll("Briefe trennen", "drei Briefe, Brief 1 hat eine Seite", !!b1 && !!b2 && (await seiten(b1)) === 1);
  { const kern = await p.evaluate(() => typeof window.PDFLib?.PDFDocument.prototype.copyPages.__kern === "function"); soll("Briefe trennen", "der Aufräumer hängt an genau der pdf-lib, mit der getrennt wird (copyPages.__kern)", kern); }
  if (b1) soll("Briefe trennen", "nichts aus Brief 2 in Brief 1", !reste(b1).length, reste(b1).join(", ")); for (const [i, b] of [b1, b2, await bis(() => kopie(p, "Brief 3 von 3"))].entries()) { const n = b ? await seitenObjekte(b) : 0; soll("Briefe trennen", `Brief ${i + 1}: genau 1 Seitenobjekt in der Datei (${n})`, n === 1); } if (b2) soll("Briefe trennen", "Brief 2 trägt seinen eigenen Text weiter", reste(b2).includes(WORT)); await k.close();
}
async function dokument() {
  const { k, p } = await seite(); await p.locator("[data-stapel-ohne-trennen]").click(); await p.waitForSelector("[data-stapel-fertig]").then(() => p.locator("[data-stapel-fertig]").click()); await p.waitForSelector("[data-stapel-pruefen]", { state: "detached" });
  await bis(() => kopie(p, "^Q\\.pdf$")); await p.waitForTimeout(600); await p.evaluate(() => { location.hash = "finden"; }); await p.locator('[data-datei="Q.pdf"]').click(); await p.locator("[data-dokument-oeffnen]").first().click(); await p.waitForSelector("[data-dokument] [data-leser-seite] canvas.fertig");
  const ruhig = () => p.waitForFunction(() => !document.querySelector("[data-dok-status]")), F = "^Q – bearbeitet\\.pdf$";
  await p.locator('[data-dok-gruppe="markieren"]').click(); await p.waitForTimeout(500);
  // Notiz setzen und wieder radieren
  await p.locator('[data-dok-werkzeug="notiz"]').click(); const b = await p.locator('[data-leser-seite="0"]').boundingBox(); await p.mouse.click(b.x + b.width * 0.3, b.y + b.height * 0.49); await p.locator("[data-pm-notiz]").fill("ZEBRANOTIZ"); await p.locator("[data-pm-zu]").click();
  soll("Notiz entfernen", "vorher steht die Notiz in der Datei", !!await bis(async () => { const x = await kopie(p, F); return x && reste(x, ["ZEBRANOTIZ"]).length; }));
  await p.locator('[data-dok-werkzeug="radieren"]').click(); { let r = null; for (let i = 0; i < 60 && !r; i++) { r = await p.locator(".pm-notiz").first().boundingBox({ timeout: 1000 }).catch(() => null); if (!r) await p.waitForTimeout(150); } await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); } // echter Klick (Markieren Fassung 8 zeichnet den Zettel beim Drücken neu)
  await bis(async () => !(await p.locator(".pm-notiz").count()), 8000); await p.waitForTimeout(800);
  const n = await kopie(p, F); soll("Notiz entfernen", "danach ist ihr Text aus der Datei weg", !(await p.locator(".pm-notiz").count()) && !reste(n, ["ZEBRANOTIZ"]).length, reste(n, ["ZEBRANOTIZ"]).join());
  // Zusammenführen: Seite 1 und 3
  await p.locator('[data-dok-gruppe="zusammen"]').click(); for (const i of [0, 2]) await p.locator(`[data-dok-seite-dazu="${i}"]`).click(); await p.locator("[data-zf-los]").click();
  const z = await bis(() => kopie(p, "zusammengeführt")); soll("Zusammenführen im Dokument", "2 Seiten, nichts von Seite 2 in der Datei", !!z && (await seiten(z)) === 2 && !reste(z).length, z ? reste(z).join(", ") : "keine Datei"); { const n = z ? await seitenObjekte(z) : 0; soll("Zusammenführen im Dokument", `genau 2 Seitenobjekte in der Datei (${n})`, n === 2); }
  await ruhig();
  // Seite 2 entfernen
  await p.locator('[data-dok-gruppe="seiten"]').click(); await p.waitForSelector('[data-dok-seite="1"] img'); await p.locator('[data-dok-seite-weg="1"]').click();
  const s = await bis(async () => { const x = await kopie(p, F); return x && (await seiten(x)) === 2 && x; }); soll("Seite entfernen", "2 Seiten, nichts von Seite 2 in der Datei", !!s && !reste(s).length, s ? reste(s).join(", ") : "nicht entfernt"); { const n = s ? await seitenObjekte(s) : 0; soll("Seite entfernen", `genau 2 Seitenobjekte in der Datei (${n})`, n === 2); }
  if (s && !AUS) { const d = await lib.PDFDocument.load(s), an = d.getPage(0).node.Annots(), N = lib.PDFName.of; let links = 0, ziel = false; for (let i = 0; i < (an?.size() || 0); i++) if (String(an.lookup(i).lookup(N("Subtype"))) === "/Link") { links++; ziel = an.lookup(i).lookup(N("Dest"))?.get(0) === d.getPage(1).ref; } soll("Seite entfernen", "der Link auf die behaltene Seite bleibt und führt dorthin, die drei ins Leere sind weg", links === 1 && ziel, String(links)); }
  const o = await kopie(p, "^Q\\.pdf$"); soll("Original", "bleibt Byte für Byte", o.equals(Q));
  // Scheitert das Aufräumen: gespeichert wird trotzdem, und die App sagt es
  if (!AUS) { await ruhig(); await p.evaluate(() => { const P = window.PDFLib.PDFDocument.prototype, f = P.flush; P.flush = async function () { P.flush = f; throw new Error("gestellt"); }; }); await p.locator('[data-dok-drehen="0"]').click(); await bis(async () => (await lib.PDFDocument.load(await kopie(p, F))).getPage(0).getRotation().angle === 90, 10000);
    soll("Fehler", "gespeichert und gewarnt („… nicht aufräumen … nicht weitergeben“)", (await lib.PDFDocument.load(await kopie(p, F))).getPage(0).getRotation().angle === 90 && await p.locator("[data-dokument] [data-pdf-warnung]").isVisible());
    if (process.argv.includes("--fotos")) for (const [w, h] of [[360, 740], [1280, 800]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(700); await p.screenshot({ path: join(HIER, `docs/vorschau/0.4.54/pdf-warnung-${w}x${h}.png`) }); }
    await p.locator("[data-dok-zu]").click(); soll("Fehler", "Warnung bleibt auch in der Liste stehen, bis „Verstanden“", await p.locator("[data-pdf-warnung]").isVisible()); await p.locator("[data-pdf-warnung] button").click(); soll("Fehler", "danach weg", !(await p.locator("[data-pdf-warnung]").count())); }
  await k.close();
}
/** Ein Brief, den eine Fassung bis 0.4.51 geschrieben hat (Baustein aus): gespeichert bleibt er, weitergegeben wird eine saubere Kopie. */
async function alterBrief() {
  const W = "Alten Brief weitergeben", { k, p } = await seite(true);
  await p.locator("[data-stapel-weiter]").click(); await p.waitForSelector("[data-stapel-briefe]"); await p.locator("[data-stapel-weiter]").click(); await p.locator("[data-stapel-fertig]").click(); await p.waitForSelector("[data-stapel-pruefen]", { state: "detached" });
  const B1 = "Brief 1 von 3", vor = await bis(() => kopie(p, B1)); soll(W, "Ausgangslage: der alte Brief 1 trägt Reste von Brief 2", !!vor && reste(vor).includes(WORT));
  // dazu ein fremdes PDF mit einer ausgehängten Seite – das ist ein Original und bleibt, wie es ist
  const fd = await lib.PDFDocument.load(Q); fd.removePage(1); const FREMD = Buffer.from(await fd.save({ useObjectStreams: false }));
  // und eines, das eine Akte geschrieben hat (Ersteller in den gepackten Angaben) – das wird bereinigt, obwohl der Eintrag nichts davon weiß
  fd.setProducer("Private Akte"); const AKTE = Buffer.from(await fd.save());
  // und eines von einer Akte ohne weggelassene Seite, nur mit einem losen Objekt: nie geändert, nichts Verräterisches → Byte für Byte (Fassung 9)
  const gd = await lib.PDFDocument.create(); gd.addPage([300, 300]); gd.setProducer("Private Akte"); gd.context.register(gd.context.obj({ Lose: 1 })); const GANZ = Buffer.from(await gd.save({ useObjectStreams: false }));
  await p.waitForTimeout(900); await p.locator("[data-dateien-eingabe]").setInputFiles([["Fremd.pdf", FREMD], ["Von der Akte.pdf", AKTE], ["Ganz von der Akte.pdf", GANZ]].map(([name, buffer]) => ({ name, mimeType: "application/pdf", buffer }))); await p.locator("[data-stapel-ohne-trennen]").click(); await p.locator("[data-stapel-fertig]").click(); await bis(() => kopie(p, "^Von der Akte")); await p.waitForTimeout(900);
  if (!AUS) await p.evaluate(() => localStorage.setItem("probe-rein-an", "1"));
  await p.addInitScript(() => { const b64 = async (f) => { const b = new Uint8Array(await f.arrayBuffer()); let t = ""; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t); };
    window.DO_RAHMEN = { name: "Private Akte", uebergeben: async (pk) => { window.__paket = { index: pk.index, dateien: await Promise.all(pk.dateien.map(async (d) => ({ kennung: d.kennung, pfad: d.pfad, b: await b64(d.datei) }))) }; return { ok: true, je: pk.dateien.map((d) => ({ pfad: d.pfad, stand: "angenommen" })) }; } }; // angenommen, noch nicht abgelegt: die Briefe bleiben in der Liste
    navigator.canShare = () => true; navigator.share = async (d) => { window.__geteilt = await b64(d.files[0]); }; });
  await p.reload(); await p.waitForTimeout(1500);
  await fertigUndZurAkte(p); if (UMGESCHRIEBEN) await p.evaluate(() => { const R = window.WFPPdfRein, f = R.bytes; R.bytes = async (b, l, o) => { const r = await f(b, l, o); // nie Geändertes trotzdem neu schreiben – unabhängig davon, ob der Baustein `unberuehrt` kennt (ab Fassung 9 nicht mehr)
    if (r.geaendert || o.geaendert || o.herausgenommen) return r; const d = await l.PDFDocument.load(b, { updateMetadata: false }); return { ...r, geaendert: true, bytes: await d.save() }; }; });
  await p.locator("[data-uebergeben]").first().click(); await p.waitForFunction(() => window.__paket);
  const pk = await p.evaluate(() => window.__paket), von = (m) => pk.dateien.find((d) => m.test(d.pfad)), b1 = von(/Brief 1 von 3/), roh = b1 && Buffer.from(b1.b, "base64"), e = JSON.parse(pk.index).dateien.find((x) => x.pfad === b1?.pfad), sha = roh && createHash("sha256").update(roh).digest("hex");
  soll(W, `Übergabe an die Akte: sauber, noch eine Seite (${pk.dateien.length} Dateien)`, !!roh && !reste(roh).length && (await seiten(roh)) === 1, roh ? reste(roh).join(", ") : "fehlt"); { const n = roh ? await seitenObjekte(roh) : 0; soll(W, `Übergabe: genau 1 Seitenobjekt in der Datei (${n})`, n === 1); }
  soll(W, "Kennung, Prüfsumme und Größe im Index passen zur übergebenen Datei", !!roh && b1.kennung === sha && e?.sha256 === sha && e?.groesse === roh.length);
  const alteSha = createHash("sha256").update(vor).digest("hex"), eintraege = JSON.parse(pk.index).dateien;
  soll(W, "bereinigtVon = SHA-256 des gespeicherten Briefs, nur bei bereinigten Kopien", e?.bereinigtVon === alteSha && !eintraege.find((x) => /^Fremd/.test(x.pfad))?.bereinigtVon && eintraege.every((x) => !x.bereinigtVon || x.bereinigtVon !== x.sha256), JSON.stringify(eintraege.map((x) => [x.pfad, x.bereinigtVon])));
  ganzRot = !(von(/^Ganz/) && Buffer.from(von(/^Ganz/).b, "base64").equals(GANZ)); soll(W, "nie geänderte PDF einer Akte ohne Reste geht Byte für Byte hinaus", !ganzRot);
  { const da = [[B1, vor], ["^Von der Akte", AKTE], ["^Ganz von der Akte", GANZ], ["^Fremd", FREMD]], anders = []; for (const [n, alt] of da) { const jetzt = await kopie(p, n); if (!jetzt || !Buffer.from(jetzt).equals(Buffer.from(alt))) anders.push(n); }
    soll(W, "Original byte-gleich: nach der Übergabe liegt jede gespeicherte Datei unverändert in der App", !anders.length, anders.join(", ")); }
  soll(W, "fremdes Original geht Byte für Byte hinaus", !!von(/^Fremd/) && Buffer.from(von(/^Fremd/).b, "base64").equals(FREMD));
  const va = von(/^Von der Akte/); soll(W, "PDF mit Ersteller „Private Akte“ geht sauber hinaus, mit bereinigtVon", reste(AKTE).includes(WORT) && !!va && !reste(Buffer.from(va.b, "base64"), [WORT, FELD, BILD]).length && eintraege.find((x) => x.pfad === va.pfad)?.bereinigtVon === createHash("sha256").update(AKTE).digest("hex"));
  await p.evaluate(() => { location.hash = "finden"; }); await p.locator('[data-datei*="Brief 1 von 3"]').first().click(); const geteilt = async () => { await p.waitForFunction(() => window.__geteilt); const s = await p.evaluate(() => { const g = window.__geteilt; window.__geteilt = null; return g; }); return Buffer.from(s, "base64"); };
  // Brief 2 trägt ein Bild, das auf keiner Seite zu sehen ist („gemeinsam“): schon die Übergabe hat gewarnt. Weggetippt – Brief 1 allein darf nicht warnen
  if (!AUS) { soll(W, "Übergabe mit unsichtbarem Bild in Brief 2: rote Zeile", !!(await p.locator("[data-pdf-warnung]").count())); if (await p.locator("[data-pdf-warnung]").count()) await p.locator("[data-pdf-warnung] button").first().click(); }
  await p.locator("[data-teilen]").first().click(); let g = await geteilt(); soll(W, "Teilen aus dem Steckbrief: sauber", !reste(g).length, reste(g).join(", "));
  await p.locator("[data-dokument-oeffnen]").first().click(); await p.waitForSelector("[data-dokument] [data-leser-seite] canvas.fertig"); await p.locator('[data-dok-knopf="teilen"], [data-dok-gruppe="teilen"], [data-dok-teilen]').first().click(); g = await geteilt(); soll(W, "Teilen aus dem Dokument: sauber", !reste(g).length, reste(g).join(", "));
  // Meldet der Baustein „gemeinsam“ oder „angehaengt“ (ab Fassung 5), steht die rote Zeile auch beim Teilen da; ohne Kennung nicht
  if (!AUS) { soll(W, "ohne Kennung keine Warnung", !(await p.locator("[data-pdf-warnung]").count()));
    for (const grund of ["gemeinsam", "angehaengt"]) { await p.evaluate((x) => { const w = window.WFPPdfRein; w.bytes = async (b) => ({ bytes: b, geaendert: false, grund: x, verdacht: true }); }, grund); await p.locator('[data-dok-knopf="teilen"], [data-dok-gruppe="teilen"], [data-dok-teilen]').first().click(); await geteilt();
      const da = await bis(() => p.locator("[data-dokument] [data-pdf-warnung]").isVisible(), 5000); soll(W, `Kennung „${grund}“: rote Zeile`, da); if (da) await p.locator("[data-dokument] [data-pdf-warnung] button").click(); } }
  soll("Original", "gespeichert bleibt der alte Brief Byte für Byte", (await kopie(p, B1)).equals(vor));
  // Neustart mit der Fingerabdruck-Liste der Akte: dort steht die Prüfsumme der bereinigten Kopie, hier liegt der alte Brief
  await p.evaluate((x) => localStorage.setItem("probe-liste", x), JSON.stringify({ format: "fingerabdruecke", fassung: 1, app: "familienakte", stand: "2026-12-22T12:00:00Z", eintraege: [{ sha256: sha, pdfKennung: null, absender: null, datum: null, titel: "Abgelegter Brief", groesse: roh?.length || 1 }] }));
  await p.addInitScript(() => { delete window.DO_RAHMEN; window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { DoTresor: { zustand: async () => ({ status: "offen" }), fingerabdruecke: async () => ({ status: "offen", listen: [localStorage.getItem("probe-liste")] }), senden: async () => ({ entryId: "e" }) } } }; });
  await p.goto(basis + "#sortieren"); await p.reload(); const marke = () => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("zustand"); g.onsuccess = () => { r.result.close(); ok((g.result?.dateien || []).filter((d) => d.inAkte).map((d) => `${d.name}: ${d.inAkte.art} – ${d.inAkte.grund}`)); }; }; }));
  const m = await bis(async () => { const x = await marke(); return x.length && x; }, 10000); soll(W, "Abgleich: der abgelegte Brief gilt als „schon in der Akte“, nur er", m?.length === 1 && /Brief 1 von 3.*gleich.*bereinigte Kopie/.test(m[0]), JSON.stringify(m)); soll(W, "der Abgleich allein warnt nicht", !(await p.locator("[data-pdf-warnung]").count()));
  await k.close();
}
soll("Probe", "sieht im Original alles (Kontrolle)", reste(Q).length === 4, reste(Q).join());
for (const r of await Promise.allSettled([stapel(), trennen(), dokument(), alterBrief()])) if (r.status === "rejected") soll("Ablauf", String(r.reason?.message || r.reason).split("\n").slice(0, 3).join(" "), false);
await browser.close(); server.close();
if (AUS) { const alle = ["Zusammenführen im Stapel-Fenster", "Briefe trennen", "Zusammenführen im Dokument", "Notiz entfernen", "Seite entfernen", "Alten Brief weitergeben"], nicht = alle.filter((w) => wege[w] !== false); console.log(nicht.length ? `Gegenprobe unvollständig, nicht rot: ${nicht.join(", ")}` : "Gegenprobe: alle sechs Wege ROT"); process.exit(nicht.length || wege.Ablauf === false ? 1 : 3); }
if (UMGESCHRIEBEN) process.exit(rot === 1 && ganzRot ? 4 : 1);
console.log(rot ? `PDF-ohne-Reste-Probe ROT: ${rot}` : `PDF-ohne-Reste-Probe grün (${gruen})`); process.exit(rot ? 1 : 0);
