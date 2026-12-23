/** Rechnen für die Dokumentansicht (src/dokument.tsx, 0.4.54): PDF öffnen, Lage und Text der Seiten, Seiten drehen/ordnen/entfernen. Ohne Oberfläche. */
import type { PdfLib } from "../stapel-werkzeug/kern/index.ts";
import { gedreht, type LeserZeile } from "../stapel-werkzeug/pdf-leser";
import { pdfJsLaden } from "./pdf.ts";
import { pdfLibLaden } from "./stapel-anschluss.tsx";
import { STAPEL_PROGRAMM } from "./stapel-namen.ts";
import { rahmen } from "./rahmen.ts";
import { ocrZeilen } from "./vendor.ts";

/** Größe und Matrix der Anzeige bei Maßstab 1 (wie der Baustein pro-markieren.js sie braucht). */
export type SeitenInfo = { w: number; h: number; t: number[] };
/** [Text, x, y, Breite, Höhe] in % der angezeigten Seite. */
export type Stueck = [string, number, number, number, number];
export type SeitenText = { stuecke: Stueck[]; ocr: boolean };
type Port = { width: number; height: number; transform: number[] };
type PdfSeite = { getViewport: (o: { scale: number }) => Port; render: (o: Record<string, unknown>) => { promise: Promise<void> }; getTextContent: () => Promise<{ items: Array<{ str?: string; transform: number[]; width: number; height: number }> }> };
export type PdfDok = { numPages: number; getPage: (n: number) => Promise<PdfSeite>; destroy: () => Promise<void> };

const r2 = (v: number) => Math.round(v * 100) / 100;
const mal = (a: number[], b: number[]) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];

export async function pdfOeffnen(bytes: Uint8Array): Promise<{ pdf: PdfDok; seiten: SeitenInfo[] }> {
  const pdfjs = await pdfJsLaden() as unknown as { getDocument: (o: Record<string, unknown>) => { promise: Promise<PdfDok> } };
  const pdf = await pdfjs.getDocument({ data: bytes.slice(), isEvalSupported: false, verbosity: 0 }).promise;
  const seiten: SeitenInfo[] = [];
  for (let n = 1; n <= pdf.numPages; n++) { const v = (await pdf.getPage(n)).getViewport({ scale: 1 }); seiten.push({ w: v.width, h: v.height, t: [...v.transform] }); }
  return { pdf, seiten };
}
/** `ohneAnmerkungen`: solange der Filter etwas ausblendet, zeichnet der Baustein die sichtbaren Markierungen selbst. */
export async function seiteZeichnen(pdf: PdfDok, i: number, c: HTMLCanvasElement, breite: number, ohneAnmerkungen = false): Promise<void> {
  const s = await pdf.getPage(i + 1), v = s.getViewport({ scale: breite / s.getViewport({ scale: 1 }).width });
  const neu = document.createElement("canvas"); neu.width = Math.round(v.width); neu.height = Math.round(v.height);
  const x = neu.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, neu.width, neu.height);
  await s.render({ canvasContext: x, viewport: v, annotationMode: ohneAnmerkungen ? 0 : 1 }).promise;
  c.width = neu.width; c.height = neu.height; c.getContext("2d")!.drawImage(neu, 0, 0); neu.width = neu.height = 0;
}
/** Text der Seite aus ihrer Textschicht (leer bei einem Scan ohne Text). */
export async function textDerSeite(pdf: PdfDok, i: number): Promise<Stueck[]> {
  const s = await pdf.getPage(i + 1), v = s.getViewport({ scale: 1 });
  return (await s.getTextContent()).items.filter((t) => t.str?.trim()).map((t) => {
    const m = mal(v.transform, t.transform), h = Math.hypot(m[2], m[3]) || Math.abs(t.height) || 8;
    return [t.str!, r2(m[4] / v.width * 100), r2((m[5] - h) / v.height * 100), r2(Math.max(0.3, t.width / v.width * 100)), r2(h * 1.2 / v.height * 100)] as Stueck;
  });
}
/** Texterkennung einer Seite – im Rahmen die der Hülle, sonst die eigene (dieselbe Wahl wie im Stapel-Werkzeug). */
export async function seiteErkennen(pdf: PdfDok, i: number): Promise<Stueck[]> {
  const c = document.createElement("canvas"); await seiteZeichnen(pdf, i, c, 2000, true);
  const z = await (rahmen()?.ocr || ocrZeilen)(c); c.width = c.height = 0;
  return z.filter((x) => x.text.trim()).map((x) => [x.text, x.x ?? 4, x.y, x.w ?? 92, x.h ?? 2.4] as Stueck);
}
/** Stücke → Zeilen für die Suche: Stücke derselben Höhe gehören zusammen. */
export function zeilenAus(stuecke: Stueck[]): LeserZeile[] {
  const aus: LeserZeile[] = [];
  for (const [text, x, y, w, h] of stuecke) {
    const l = aus[aus.length - 1];
    if (l && Math.abs(l.y - y) < h / 3 && x >= l.x! + l.w! - 0.5 && x - (l.x! + l.w!) < 4) { l.text += (x - (l.x! + l.w!) > 0.15 && !/\s$/.test(l.text) ? " " : "") + text; l.w = x + w - l.x!; l.h = Math.max(l.h!, h); }
    else aus.push({ text, x, y, w, h });
  }
  return aus;
}
export const textAus = (t: Array<SeitenText | null>) => (t.every(Boolean) ? t.map((s) => zeilenAus(s!.stuecke).map((z) => z.text).join("\n")).join("\n\n") : "");

/** Neue Reihenfolge der Seiten: welche alte Seite steht wo, und um wie viel Grad sie gedreht wird. */
export type SeitenPlan = Array<{ quelle: number; dreh?: number }>;
type Knoten = { get: (k: unknown) => unknown; set: (k: unknown, v: unknown) => void; getInheritableAttribute: (k: unknown) => unknown };
type Blatt = { node: Knoten; getRotation: () => { angle: number }; setRotation: (r: unknown) => void };
type Dok = { getPages: () => Blatt[]; removePage: (i: number) => void; addPage: (p: Blatt) => void; save: (o?: unknown) => Promise<Uint8Array> };
export async function seitenOrdnen(bytes: Uint8Array, plan: SeitenPlan): Promise<Uint8Array> {
  if (!plan.length) throw new Error("Eine Seite muss bleiben.");
  const lib = await pdfLibLaden() as PdfLib & { PDFName: { of: (s: string) => unknown }; degrees: (n: number) => unknown };
  const doc = await (lib.PDFDocument as unknown as { load: (b: Uint8Array, o: unknown) => Promise<Dok> }).load(bytes, { ignoreEncryption: true, updateMetadata: false });
  const alle = doc.getPages();
  // Größe, Drehung, Schriften können am Elternknoten hängen – vor dem Umhängen an die Seite selbst schreiben
  for (const s of alle) for (const n of ["Resources", "MediaBox", "CropBox", "Rotate"]) { const k = lib.PDFName.of(n), w = s.node.getInheritableAttribute(k); if (w && !s.node.get(k)) s.node.set(k, w); }
  for (const p of plan) if (p.dreh) { const s = alle[p.quelle]; s.setRotation(lib.degrees((((s.getRotation().angle + p.dreh) % 360) + 360) % 360)); }
  // Entfernte Seiten stecken danach nicht mehr in der Datei: `save` räumt auf (pro-pdf-rein, src/stapel-anschluss.tsx). Nicht neu aus Kopien bauen – dabei
  // verlöre die Datei Links, Lesezeichen und Felder, die zwischen bleibenden Seiten gelten.
  const bleibt = new Set(plan.map((p) => p.quelle)); for (let i = alle.length - 1; i >= 0; i--) if (!bleibt.has(i)) doc.removePage(i);
  if (plan.some((p, i) => i > 0 && p.quelle < plan[i - 1].quelle)) { for (let i = plan.length - 1; i >= 0; i--) doc.removePage(i); for (const p of plan) doc.addPage(alle[p.quelle]); }
  return doc.save({ useObjectStreams: false });
}
/** Gelesener Text zieht mit den Seiten um. */
export const textOrdnen = (t: Array<SeitenText | null>, plan: SeitenPlan): Array<SeitenText | null> => plan.map((p) => {
  const s = t[p.quelle]; if (!s || !p.dreh) return s || null;
  return s.ocr ? { ocr: true, stuecke: s.stuecke.map(([x, a, b, c, d]) => { const r = gedreht({ x: a, y: b, w: c, h: d }, p.dreh!); return [x, r2(r.x), r2(r.y), r2(r.w), r2(r.h)] as Stueck; }) } : null;
});
