// Bilder im Pseudonymisierer: Texterkennung MIT Lage der Wörter (für Vorschläge zum Abdecken), Zeichnen der schwarzen
// Flächen (neues PNG ohne Metadaten – das Original bleibt unverändert) und Zurückführen eines Bildes, das von der KI kommt:
// die abgedeckten Stellen werden aus dem Original wieder eingesetzt. Alles auf dem Gerät; Tesseract liegt in vendor/ (Pin).
import type { Wort } from "../../lib/pseudo/auftrag.ts";
import type { Flaeche } from "../../lib/pseudo/flaechen.ts";

type TessWort = { text: string; bbox: { x0: number; y0: number; x1: number; y1: number } };
type TessErgebnis = { data: { text: string; words?: TessWort[]; blocks?: Array<{ paragraphs: Array<{ lines: Array<{ words: TessWort[] }> }> }> | null } };
type TessWorker = { recognize: (b: Blob, o?: object, aus?: object) => Promise<TessErgebnis>; setParameters?: (p: Record<string, string>) => Promise<unknown> };
type Welt = typeof globalThis & { Tesseract?: { createWorker: (s: string, o: number, x: object) => Promise<TessWorker> } };
const welt = globalThis as Welt;
const basis = () => new URL("vendor/", document.baseURI).href;

let skript: Promise<void> | null = null;
let arbeiter: Promise<TessWorker> | null = null;
function tesseract(): Promise<TessWorker> {
  const laden = (rel: string) => new Promise<void>((ok, nein) => { const s = document.createElement("script"); s.src = basis() + rel; s.onload = () => ok(); s.onerror = () => nein(new Error(`${rel} nicht geladen`)); document.head.appendChild(s); });
  // Lesekern (Workflow PDF Pro, byte-gleich in vendor/lesekern/) VOR tesseract.min.js anbinden: hier gehen Bild-Bytes hinein, also wird
  // nichts geputzt (die Lage der Wörter bleibt die des Originals) – nur die Seitenaufteilung ist automatisch (PSM 3 statt PSM 6).
  if (!skript) skript = laden("lesekern/seite-putzen.js").then(() => {
    (welt as unknown as { WFPSeitePutzen?: { fensterAnbinden: (w: Window, o: object) => void } }).WFPSeitePutzen?.fensterAnbinden(window, { leser: () => "tesseract" });
  }, () => undefined).then(() => laden("tesseract/tesseract.min.js")).catch((e) => { skript = null; throw new Error(`Texterkennung nicht geladen (${(e as Error).message})`); });
  if (!arbeiter) arbeiter = skript.then(() => welt.Tesseract!.createWorker("deu", 1, { workerPath: basis() + "tesseract/worker.min.js", corePath: basis() + "tesseract/", langPath: basis() + "tesseract/lang", gzip: false, cacheMethod: "none" }));
  arbeiter.catch(() => { arbeiter = null; });
  return arbeiter;
}

/** Text und Wörter mit Lage (Pixel des Bildes). Abdecken ist hier Schutz: gelesen wird mit automatischer Seitenaufteilung (PSM 3, wie der
 *  Lesekern) UND zusätzlich als ein Block (PSM 6, wie bis 0.4.38) – Wörter, die nur PSM 6 findet (z. B. ein Kennzeichen im Foto), kommen
 *  dazu, damit nichts durchrutscht, was früher abgedeckt wurde. Der Text für die KI bleibt der aus PSM 3. */
export async function bildLesen(b: Blob): Promise<{ text: string; woerter: Wort[] }> {
  const w = await tesseract();
  const frist = new Promise<never>((_, nein) => setTimeout(() => nein(new Error("Texterkennung dauerte zu lange")), 180000));
  const woerterAus = (r: TessErgebnis): Wort[] => {
    const roh: TessWort[] = r.data.words?.length ? r.data.words : (r.data.blocks || []).flatMap((bl) => bl.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words)));
    return roh.filter((x) => x.text?.trim()).map((x) => ({ text: x.text, x0: x.bbox.x0, y0: x.bbox.y0, x1: x.bbox.x1, y1: x.bbox.y1 }));
  };
  const lesen = async (psm: string) => { await w.setParameters?.({ tessedit_pageseg_mode: psm }); return w.recognize(b, {}, { text: true, blocks: true }); };
  const [r3, r6] = await Promise.race([(async () => [await lesen("3"), await lesen("6")] as const)(), frist]);
  const w3 = woerterAus(r3);
  const deckt = (a: Wort, x: Wort) => Math.min(a.x1, x.x1) > Math.max(a.x0, x.x0) && Math.min(a.y1, x.y1) > Math.max(a.y0, x.y0);
  const nur6 = woerterAus(r6).filter((x) => !w3.some((a) => deckt(a, x)));
  return { text: r3.data.text || "", woerter: [...w3, ...nur6] };
}

/** Gesichter, wenn der Browser das kann (Chrome mit „Shape Detection“). Sonst leer – dann deckt man selbst ab. */
export async function gesichter(b: Blob): Promise<Array<{ x: number; y: number; w: number; h: number }>> {
  const FD = (globalThis as unknown as { FaceDetector?: new (o: object) => { detect: (i: ImageBitmap) => Promise<Array<{ boundingBox: DOMRectReadOnly }>> } }).FaceDetector;
  if (!FD) return [];
  try {
    const bm = await createImageBitmap(b);
    const f = await new FD({ fastMode: false, maxDetectedFaces: 20 }).detect(bm);
    return f.map((x) => { const r = x.boundingBox; const rand = r.width * 0.15; return { x: r.x - rand, y: r.y - rand * 1.5, w: r.width + 2 * rand, h: r.height + 3 * rand }; });
  } catch { return []; }
}
export const gesichterMoeglich = () => "FaceDetector" in globalThis;

export function pfad(ctx: CanvasRenderingContext2D, f: Flaeche, W: number, H: number) {
  ctx.beginPath();
  if (f.art === "rechteck") ctx.rect(f.x * W, f.y * H, f.w * W, f.h * H);
  else if (f.art === "ellipse") ctx.ellipse((f.x + f.w / 2) * W, (f.y + f.h / 2) * H, Math.abs(f.w / 2) * W, Math.abs(f.h / 2) * H, 0, 0, Math.PI * 2);
  else f.punkte.forEach(([u, v], i) => (i ? ctx.lineTo(u * W, v * H) : ctx.moveTo(u * W, v * H)));
  ctx.closePath();
}

const zuBlob = (c: HTMLCanvasElement) => new Promise<Blob>((ok, nein) => c.toBlob((b) => (b ? ok(b) : nein(new Error("Bild nicht erzeugt"))), "image/png"));

/** Abgedecktes Bild: Original zeichnen, Flächen 100 % schwarz darüber, als neues PNG (keine Metadaten, kein Ort). */
export async function abgedeckt(original: Blob, flaechen: Flaeche[]): Promise<Blob> {
  const bm = await createImageBitmap(original);
  const c = document.createElement("canvas"); c.width = bm.width; c.height = bm.height;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(bm, 0, 0);
  ctx.fillStyle = "#000";
  for (const f of flaechen) { pfad(ctx, f, c.width, c.height); ctx.fill(); }
  return zuBlob(c);
}

/** Bild von der KI zurück: auf die Größe des Originals bringen und an den abgedeckten Stellen das Original wieder einsetzen. */
export async function bildZurueck(original: Blob, vonKi: Blob, flaechen: Flaeche[]): Promise<Blob> {
  const o = await createImageBitmap(original), k = await createImageBitmap(vonKi);
  const c = document.createElement("canvas"); c.width = o.width; c.height = o.height;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(k, 0, 0, o.width, o.height);
  for (const f of flaechen) { ctx.save(); pfad(ctx, f, c.width, c.height); ctx.clip(); ctx.drawImage(o, 0, 0); ctx.restore(); }
  return zuBlob(c);
}

/** Bildgröße ohne alles zu laden. */
export async function groesse(b: Blob): Promise<{ breite: number; hoehe: number }> { const bm = await createImageBitmap(b); const r = { breite: bm.width, hoehe: bm.height }; bm.close(); return r; }
