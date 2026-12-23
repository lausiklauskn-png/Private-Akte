import { seitenWoerter, unsicherMarkieren, zeichenBerichtigen } from "../stapel-werkzeug/kern/unsicher.ts";
import type { BildLeser, KernLeser } from "../lib/einlesen.ts";
import type { DateiArt } from "../lib/typen.ts";
import { genauZuschlag, lesekernAnbinden } from "./lesekern.ts";

/**
 * Bausteine aus src/public/vendor/ (byte-gleich mit Pin, scripts/vendor-nachziehen.mjs): der Prüfkern des Auslieferungsprüfers und die
 * Texterkennung (tesseract.js, deutsche Sprachdaten). Beide werden erst geladen, wenn die erste passende Datei kommt – kein Abruf aus
 * dem Netz außer von der eigenen Seite, nichts verlässt das Gerät.
 */
type PF = { pruefePdf: (b: Uint8Array, erlaubt: string[]) => Promise<{ stellen: Array<{ kennung: string; satz: string }> }> };
type PA = { pruefe: (name: string, b: Uint8Array) => Promise<{ befunde: Array<{ kennung: string; satz: string }>; text: string | null }> };
type Welt = typeof globalThis & { PrueferFormate?: PF; PrueferAnhang?: PA; Tesseract?: { createWorker: (s: string, o: number, x: object) => Promise<TessWorker> } };
type TessWort = { text?: string; confidence?: number; bbox?: { x0: number; y0: number; x1: number; y1: number } };
type TessZeile = { text?: string; confidence: number; bbox: { x0: number; y0: number; x1: number; y1: number }; words?: TessWort[] };
type TessErgebnis = { data: { text: string; blocks?: Array<{ paragraphs?: Array<{ lines?: TessZeile[] }> }> | null } };
type TessWorker = { recognize: (b: Blob | HTMLCanvasElement, o?: object, aus?: object) => Promise<TessErgebnis> };
const welt = globalThis as Welt;
const basis = () => new URL("vendor/", document.baseURI).href;

const geladen = new Map<string, Promise<void>>();
function skript(rel: string): Promise<void> {
  if (!geladen.has(rel)) geladen.set(rel, new Promise((ok, nein) => {
    const s = document.createElement("script"); s.src = basis() + rel;
    s.onload = () => ok(); s.onerror = () => { geladen.delete(rel); nein(new Error(`${rel} nicht geladen`)); };
    document.head.appendChild(s);
  }));
  return geladen.get(rel)!;
}

/** Prüfkern: PDF → Metadaten-Befunde (ohne Seitentext, den liest pdf.js schon); Office → Befunde und Text (auch Excel/PowerPoint). */
export const kernLeser: KernLeser = async (name: string, bytes: Uint8Array, art: DateiArt) => {
  await skript("pruefkern/pruefer-formate.js");
  if (art === "pdf") {
    const r = await welt.PrueferFormate!.pruefePdf(bytes, []);
    return { befunde: r.stellen.map((x) => ({ kennung: x.kennung, satz: x.satz.replace(/ \([^()]*\)$/, "") })) };
  }
  await skript("pruefkern/pruefer-anhang.js");
  const r = await welt.PrueferAnhang!.pruefe(name, bytes);
  return { befunde: r.befunde.map((x) => ({ kennung: x.kennung, satz: x.satz })), text: r.text };
};

/** Texterkennung für Fotos und Scans – deutsch, Frist je Bild. Mehrere Arbeiter nebeneinander (Training 14.11.2026: bisher einer für alle
 *  Bilder, eine Erkennung nach der anderen). Wie viele, bestimmt die Leistung des Geräts (src/arbeit.ts `gleichzeitig`). */
let ocrPlaetze = 1;
export function ocrGleichzeitig(n: number) { ocrPlaetze = Math.max(1, Math.min(4, Math.floor(n) || 1)); }
const arbeiter: Array<Promise<TessWorker> | null> = [];
const frei: number[] = [], warten: Array<(i: number) => void> = [];
let angelegt = 0;
function arbeiterNeu(i: number): Promise<TessWorker> {
  // Lesekern (Seiten putzen, PaddleOCR) immer VOR tesseract.min.js anbinden.
  const p = lesekernAnbinden(skript).then(() => skript("tesseract/tesseract.min.js")).then(() => welt.Tesseract!.createWorker("deu", 1, {
    workerPath: basis() + "tesseract/worker.min.js", corePath: basis() + "tesseract/", langPath: basis() + "tesseract/lang", gzip: false, cacheMethod: "none",
  }));
  p.catch(() => { arbeiter[i] = null; });
  arbeiter[i] = p;
  return p;
}
async function platzHolen(): Promise<number> {
  if (frei.length) return frei.pop()!;
  if (angelegt < ocrPlaetze) return angelegt++;
  return new Promise((ok) => warten.push(ok));
}
function platzZurueck(i: number) { const w = warten.shift(); if (w) w(i); else frei.push(i); }
/** Bild-Bytes als Leinwand (nur so wird die Seite geputzt). Sehr große Fotos werden auf höchstens BILD_KANTE verkleinert. */
const BILD_KANTE = 3000;
async function alsLeinwand(bytes: Uint8Array): Promise<HTMLCanvasElement | null> {
  try {
    const bm = await createImageBitmap(new Blob([bytes as BlobPart]));
    const f = Math.min(1, BILD_KANTE / Math.max(bm.width, bm.height));
    const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(bm.width * f)); c.height = Math.max(1, Math.round(bm.height * f));
    const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bm, 0, 0, c.width, c.height); bm.close?.();
    return c;
  } catch { return null; }
}
async function mitArbeiter<T>(f: (w: TessWorker) => Promise<T>, frist = 60000): Promise<T> {
  const i = await platzHolen();
  try {
    const w = await (arbeiter[i] || arbeiterNeu(i));
    const uhr = new Promise<never>((_, nein) => setTimeout(() => nein(new Error("Texterkennung dauerte zu lange")), frist + genauZuschlag()));
    return await Promise.race([f(w), uhr]);
  } finally { platzZurueck(i); }
}
export const bildLeser: BildLeser = async (bytes: Uint8Array) => {
  const c = await alsLeinwand(bytes);
  try {
    const r = await mitArbeiter((w) => w.recognize(c || new Blob([bytes as BlobPart])));
    return r.data.text || "";
  } finally { if (c) c.width = c.height = 0; }
};

/** Zeile der Texterkennung mit Lage in % der Seite (oben = 0) und unsicheren Wörtern (Anfang, Länge im Zeilentext) –
 *  dieselbe Form wie Zeile im Stapel-Kern (stapel-werkzeug/kern/erkennung.ts) und ocrZeilen der Familienakte. */
export type OcrZeile = { text: string; y: number; x: number; w: number; h: number; unsicher?: Array<{ s: number; l: number; b?: { x: number; y: number; w: number; h: number } }> };
/** Unter dieser Sicherheit (0–100) gilt ein Wort als unsicher (wie die Familienakte, UNSICHER_UNTER). */
export const UNSICHER_UNTER = 70;
/** Wie ocrZeilen der Familienakte (app/wfpdf-kern.ts @ 2.28.115): Seiten-Wörterbuch (sicher erkannte Wörter der Seite gelten bei mittlerer
 *  Sicherheit als bekannt), O/0 und T/1 im Zahl-/Wort-Zusammenhang berichtigen, „VV“ → „W“ (zeichenBerichtigen, stapel-werkzeug/kern/unsicher.ts,
 *  byte-gleich), Wort-Box der Erkennung für die Markierung. `__unsicherFilterAus` (Probe) schaltet Berichtigung und Wörterbuch ab. */
export async function ocrZeilen(c: HTMLCanvasElement): Promise<OcrZeile[]> {
  const r = await mitArbeiter((w) => w.recognize(c, {}, { blocks: true, text: false }), 120000);
  const out: OcrZeile[] = [];
  type Wort = { text?: string; confidence?: number; bbox?: { x0: number; y0: number; x1: number; y1: number } };
  const g = globalThis as { __unsicherUnter?: number; __unsicherFilterAus?: boolean };
  const alle: Wort[] = [];
  for (const bl of r.data.blocks || []) for (const pa of bl.paragraphs || []) for (const li of pa.lines || []) alle.push(...((li as { words?: Wort[] }).words || []));
  const bekannt = seitenWoerter(alle);
  // Grenze des Lesekerns (unsicherSchwelle), sonst 70 %; Proben dürfen sie anheben
  const schwelle = (r.data as { unsicherSchwelle?: number }).unsicherSchwelle;
  const grenze = g.__unsicherUnter ?? (typeof schwelle === "number" ? schwelle * 100 : UNSICHER_UNTER);
  for (const bl of r.data.blocks || []) for (const pa of bl.paragraphs || []) for (const li of pa.lines || []) {
    let t = String(li.text || "").replace(/\s+/g, " ").trim();
    if (!t || li.confidence < 30 || !/[\p{L}\p{N}]/u.test(t)) continue;
    const b = li.bbox; const unsicher: NonNullable<OcrZeile["unsicher"]> = []; let ab = 0;
    for (const wo of (li as { words?: Wort[] }).words || []) {
      const wt = String(wo.text || "").trim(); if (!wt) continue;
      const k = t.indexOf(wt, ab); if (k < 0) continue;
      const vorher = (wo.confidence ?? 100) < grenze && /[\p{L}\p{N}]/u.test(wt);
      const zb = g.__unsicherFilterAus ? { wort: wt, geaendert: false, zweifel: false } : zeichenBerichtigen(wt, bekannt);
      if (zb.geaendert) t = t.slice(0, k) + zb.wort + t.slice(k + wt.length);
      ab = k + zb.wort.length;
      const nachher = g.__unsicherFilterAus ? vorher : zb.geaendert || zb.zweifel || unsicherMarkieren(zb.wort, wo.confidence ?? 100, grenze, bekannt);
      if (nachher) { const wb = wo.bbox; unsicher.push({ s: k, l: zb.wort.length, ...(wb && wb.x1 > wb.x0 && wb.y1 > wb.y0 ? { b: { x: wb.x0 / c.width * 100, y: wb.y0 / c.height * 100, w: (wb.x1 - wb.x0) / c.width * 100, h: (wb.y1 - wb.y0) / c.height * 100 } } : {}) }); }
    }
    out.push({ text: t, x: b.x0 / c.width * 100, y: b.y0 / c.height * 100, w: (b.x1 - b.x0) / c.width * 100, h: (b.y1 - b.y0) / c.height * 100, ...(unsicher.length ? { unsicher } : {}) });
  }
  return out;
}
// Für die Proben (tests/stapel-probe.mjs): Bild-Bytes lesen wie die App (über den Lesekern).
(globalThis as { __doLesen?: unknown }).__doLesen = bildLeser;
