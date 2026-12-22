// Text einer Datei beim Ablegen lesen (Klaus 17.11.: Fotos von Belegen sollen über ihren Inhalt gefunden werden, ohne Umweg über
// Workflow PDF). PDF: erst die Textebene; fehlt sie (Scan), die Seiten als Bild (höchstens 60). Foto: Texterkennung. Alles auf dem Gerät.
// Die Texterkennung ist Tesseract aus dem Klon der Familienakte (klone/familienakte/public/apps/workflow-pdf/vendor/tesseract,
// unverändert, deutsches Sprachpaket) mit denselben Einstellungen wie dort (app/wfpdf-kern.ts); dessen Lader selbst hängt an den
// Pfaden der Familienakte und kann hier nicht benutzt werden.
import { loadPdfJs } from "./pdf-ersatz.ts";

type TessWort = { text?: string; confidence?: number; bbox: { x0: number; y0: number; x1: number; y1: number } };
type TessBloecke = Array<{ paragraphs?: Array<{ lines?: Array<{ words?: TessWort[] }> }> }>;
type TessWorker = { recognize: (bild: HTMLCanvasElement, wie?: object, aus?: object) => Promise<{ data: { text?: string; blocks?: TessBloecke | null } }> };
type Fenster = Window & { Tesseract?: { createWorker: (sprache: string, oem: number, opt: Record<string, unknown>) => Promise<TessWorker> } };
let ocr: Promise<TessWorker> | null = null;
function ocrWorker() {
  if (!ocr) {
    const t = new URL("klone/familienakte/public/apps/workflow-pdf/vendor/tesseract/", document.baseURI).href;
    ocr = new Promise<void>((ja, nein) => { const s = document.createElement("script"); s.src = `${t}tesseract.min.js`; s.onload = () => ja(); s.onerror = () => nein(new Error("OCR_FEHLT")); document.head.appendChild(s); })
      .then(() => (window as Fenster).Tesseract!.createWorker("deu", 1, { workerPath: `${t}worker.min.js`, corePath: t, langPath: `${t}lang`, gzip: false, cacheMethod: "none" }));
    ocr.catch(() => { ocr = null; });
  }
  return ocr;
}
const sauber = (text: string) => text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
// Die Texterkennung darf die Suche nie aufhalten: nach 90 Sekunden je Bild gilt sie als gescheitert (Klaus 17.11.: am Tablet stand
// die Suche minutenlang; ob es die Texterkennung war, ist nicht gesichert).
const OCR_GRENZE_MS = 90000;
async function erkennen(c: HTMLCanvasElement) {
  let uhr = 0;
  try {
    const r = await Promise.race([ocrWorker().then((w) => w.recognize(c)), new Promise<never>((_, nein) => { uhr = window.setTimeout(() => nein(new Error("OCR_ZU_LANGE")), OCR_GRENZE_MS); })]);
    return sauber(r.data.text || "");
  } catch (fehler) { ocr = null; throw fehler; } finally { window.clearTimeout(uhr); c.width = c.height = 0; }
}
/** Wörter mit Lage in Prozent der Seite [Text, x, y, Breite, Höhe] – zum Markieren auf Scans (Form wie der Seitentext von Workflow PDF). */
export async function woerterLesen(c: HTMLCanvasElement): Promise<Array<[string, number, number, number, number]>> {
  const r = await (await ocrWorker()).recognize(c, {}, { blocks: true, text: false }), aus: Array<[string, number, number, number, number]> = [], b = c.width, h = c.height;
  for (const bl of r.data.blocks || []) for (const pa of bl.paragraphs || []) for (const li of pa.lines || []) for (const w of li.words || []) {
    const t = String(w.text || "").trim(); if (!t || (w.confidence != null && w.confidence < 30) || !/[\p{L}\p{N}]/u.test(t)) continue;
    aus.push([t, w.bbox.x0 / b * 100, w.bbox.y0 / h * 100, (w.bbox.x1 - w.bbox.x0) / b * 100, (w.bbox.y1 - w.bbox.y0) / h * 100]);
  }
  c.width = c.height = 0; return aus;
}
const KANTE = 2400, OCR_SEITEN = 60, TEXT_SEITEN = 60;
// Was gerade geschieht, für die Anzeige (die Texterkennung braucht je Seite einige Sekunden).
let lage = "";
export const leseLage = () => lage;
export const leseLageSetzen = (text: string) => { lage = text; };
async function bildLeinwand(datei: File) {
  const bild = await createImageBitmap(datei), f = Math.min(1, KANTE / Math.max(bild.width, bild.height));
  const c = document.createElement("canvas"); c.width = Math.round(bild.width * f); c.height = Math.round(bild.height * f);
  c.getContext("2d")!.drawImage(bild, 0, 0, c.width, c.height); bild.close(); return c;
}
type Seite = { getTextContent: () => Promise<{ items: Array<{ str?: string }> }>; getViewport: (o: { scale: number }) => { width: number; height: number };
  render: (o: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => { promise: Promise<void> } };
type Pdf = { numPages: number; getPage: (n: number) => Promise<Seite>; destroy: () => Promise<void> };
export const istBild = (datei: File) => /^image\/(png|jpeg|webp)$/.test(datei.type) || /\.(png|jpe?g|webp)$/i.test(datei.name);
export const istPdf = (datei: File) => datei.type === "application/pdf" || /\.pdf$/i.test(datei.name);
/** Gelesener Text und woher er kommt: „textebene“ (PDF mit Text), „erkannt“ (Texterkennung), „“ (nichts gelesen). */
export async function textLesen(datei: File): Promise<{ text: string; art: "textebene" | "erkannt" | "" }> {
  if (istBild(datei)) { lage = `Texterkennung: ${datei.name}`; const text = await erkennen(await bildLeinwand(datei)); return { text, art: text ? "erkannt" : "" }; }
  if (!istPdf(datei)) return { text: "", art: "" };
  const lib = await loadPdfJs(), pdf = await lib.getDocument({ data: new Uint8Array(await datei.arrayBuffer()) }).promise as Pdf;
  try {
    const teile: string[] = [];
    for (let n = 1; n <= Math.min(pdf.numPages, TEXT_SEITEN); n++) teile.push((await (await pdf.getPage(n)).getTextContent()).items.map((i) => i.str || "").join(" "));
    const ebene = sauber(teile.join("\n"));
    if (ebene.length >= 20) return { text: ebene, art: "textebene" };
    const erkannt: string[] = [];
    for (let n = 1; n <= Math.min(pdf.numPages, OCR_SEITEN); n++) {
      lage = `Texterkennung: ${datei.name}, Seite ${n} von ${Math.min(pdf.numPages, OCR_SEITEN)}`;
      const seite = await pdf.getPage(n), grund = seite.getViewport({ scale: 1 }), viewport = seite.getViewport({ scale: KANTE / Math.max(grund.width, grund.height) });
      const c = document.createElement("canvas"); c.width = Math.round(viewport.width); c.height = Math.round(viewport.height);
      await seite.render({ canvasContext: c.getContext("2d")!, viewport }).promise; erkannt.push(await erkennen(c));
    }
    const text = sauber(erkannt.join("\n\n")); return { text, art: text ? "erkannt" : "" };
  } finally { await pdf.destroy(); }
}
/** Text der Textebene je Seite (höchstens 60 Seiten), für das Finden der Seite einer Fundstelle. */
export async function pdfSeitenText(datei: File) {
  const lib = await loadPdfJs(), pdf = await lib.getDocument({ data: new Uint8Array(await datei.arrayBuffer()) }).promise as Pdf;
  try { const aus: string[] = []; for (let n = 1; n <= Math.min(pdf.numPages, TEXT_SEITEN); n++) aus.push((await (await pdf.getPage(n)).getTextContent()).items.map((i) => i.str || "").join(" ")); return aus; }
  finally { await pdf.destroy(); }
}
// Für schon abgelegte Fotos und Scans ohne gespeicherten Text: einmal erkennen und im Browser merken (eigene kleine Datenbank,
// Schlüssel Name und Größe der Datei), damit die Suche nicht bei jedem Start neu liest.
function merkDb() { return new Promise<IDBDatabase>((ja, nein) => { const r = indexedDB.open("PrivateAkteText1", 1); r.onupgradeneeded = () => r.result.createObjectStore("text"); r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); }); }
const gescheitert = new Set<string>();   // in dieser Sitzung nicht noch einmal versuchen
export async function textGemerkt(datei: File) {
  const key = `${datei.name}:${datei.size}`; if (gescheitert.has(key)) return "";
  const db = await merkDb();
  try {
    const da = await new Promise<unknown>((ja, nein) => { const r = db.transaction("text").objectStore("text").get(key); r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); });
    if (typeof da === "string") return da;
    let text = ""; try { text = (await textLesen(datei)).text; } catch { gescheitert.add(key); return ""; }
    await new Promise<void>((ja, nein) => { const t = db.transaction("text", "readwrite"); t.objectStore("text").put(text, key); t.oncomplete = () => ja(); t.onerror = () => nein(t.error); });
    return text;
  } finally { db.close(); }
}
