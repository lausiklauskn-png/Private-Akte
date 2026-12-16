// Erzeugt das Trennblatt zum Ausdrucken (Stapel prüfen, 0.4.39): src/public/trennblatt-datei-organizer.pdf.
// Dasselbe Trennblatt wie in der Familienakte: QR-Code mit dem festen Inhalt „FA-TRENNBLATT-1“ (Muster TRENNBLATT_QR aus dem
// byte-gleichen Kern stapel-werkzeug/kern/erkennung.ts – Inhalt NIE ändern), nur die Aufschrift trägt den Namen dieser App. Unter dem kleinen
// QR-Code steht die Kennung lesbar, damit die Texterkennung das Blatt auch ohne lesbaren QR-Code erkennt (istTrennblattText).
// PDF mit pdf-lib (byte-gleich aus der Familienakte, src/public/vendor/pdf-lib/). Festes Datum → gleiche Bytes bei jedem Lauf.
// Aufruf: node tools/trennblatt-erzeugen.mjs [--pruefen]   (--pruefen: nur vergleichen; Rückgabe 1, wenn die Datei abweicht)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ZIEL = path.join(ROOT, "src/public/trennblatt-datei-organizer.pdf");
const lib = await import("../stapel-werkzeug/kern/erkennung.ts");
const laden = (datei, name) => { const ctx = { self: {}, window: {} }; vm.createContext(ctx); vm.runInContext(readFileSync(path.join(ROOT, datei), "utf8") + `;this.__x = typeof ${name} !== "undefined" ? ${name} : (self.${name} || window.${name}); this.__datum = (t) => new Date(t); this.__liste = (...a) => a;`, ctx); return Object.assign(ctx.__x, { __datum: ctx.__datum, __liste: ctx.__liste }); };

export async function trennblattPdf() {
  const { PDFDocument, StandardFonts, rgb, __datum: datum, __liste: liste } = laden("src/public/vendor/pdf-lib/pdf-lib.min.js", "PDFLib");
  const doc = await PDFDocument.create();
  doc.setTitle("Trennblatt – Datei-Organizer"); doc.setProducer("Datei-Organizer"); doc.setCreator("Datei-Organizer · Trennblatt");
  doc.setCreationDate(datum("2026-12-09T00:00:00Z")); doc.setModificationDate(datum("2026-12-09T00:00:00Z"));
  const seite = doc.addPage(liste(595.28, 841.89));
  const fett = await doc.embedFont(StandardFonts.HelveticaBold), normal = await doc.embedFont(StandardFonts.Helvetica);
  const mitte = (text, schrift, groesse, y, farbe = rgb(0, 0, 0)) => seite.drawText(text, { x: (595.28 - schrift.widthOfTextAtSize(text, groesse)) / 2, y, size: groesse, font: schrift, color: farbe });
  mitte("TRENNBLATT", fett, 72, 712);
  mitte("– Datei-Organizer –", fett, 30, 664);
  const m = lib.TRENNBLATT_QR, n = m.length;
  const qr = (feld, x0, y0) => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c] === "#") seite.drawRectangle({ x: x0 + c * feld, y: y0 + (n - 1 - r) * feld, width: feld + 0.05, height: feld + 0.05, color: rgb(0, 0, 0) }); };
  qr(10, (595.28 - n * 10) / 2, 330);
  const zeilen = ["Zwischen zwei Briefe in den Scanner legen.", "Der Datei-Organizer trennt den Stapel an dieser Stelle", "und lässt dieses Blatt weg.", "", "Nur einseitig drucken – immer wieder verwendbar."];
  zeilen.forEach((z, i) => z && mitte(z, normal, 16, 270 - i * 24, rgb(0.15, 0.15, 0.15)));
  qr(4, (595.28 - n * 4) / 2, 50);
  mitte(lib.TRENNBLATT_INHALT, normal, 9, 36, rgb(0.3, 0.3, 0.3));
  return await doc.save({ useObjectStreams: false });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (lib.TRENNBLATT_INHALT !== "FA-TRENNBLATT-1") { console.error("✗ Inhalt des Trennblatts geändert – nie ändern"); process.exit(1); }
  const neu = Buffer.from(await trennblattPdf());
  if (process.argv.includes("--pruefen")) {
    const ok = existsSync(ZIEL) && Buffer.compare(readFileSync(ZIEL), neu) === 0;
    console.log(ok ? "🟢 Trennblatt passt zum Kern" : "✗ Trennblatt veraltet: node tools/trennblatt-erzeugen.mjs"); process.exit(ok ? 0 : 1);
  }
  writeFileSync(ZIEL, neu); console.log(`✓ geschrieben: ${path.relative(ROOT, ZIEL)} (${neu.length} B)`);
}
