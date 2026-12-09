/**
 * Stapel prüfen im Datei-Organizer (Klaus 09.12.2026 über die Hauptsitzung) – derselbe Ablauf wie „Stapel prüfen“ der Familienakte:
 *   PDF herein → Seiten putzen → Texterkennung → Stapel trennen → Vorschläge (Ort/Bereich, Titel, Datum, Absender, Termine)
 *   – alles bis hier automatisch im Hintergrund, Seite für Seite, mit Fortschritt; dann bestätigt der Mensch Schnitte und Einordnung,
 *   erst danach wird abgelegt (Bestand des Organizers, Termine als Frist).
 * Erkennung (Trennblatt-QR, leer, Briefanfang, Weglassen, unsichere Wörter) und lesbare Kopie: byte-gleich aus der Familienakte
 * (lib/stapel-kern/erkennung.ts, lesbar.ts; Pin lib/stapel-kern/stapel-herkunft.json). Dieser Anschluss folgt lib/stapel-kern/index.ts
 * und app/stapel-trennen.ts der Familienakte (Vorlage) – Vorschläge kommen hier aus dem Sortier-Kern des Organizers (lib/siebe.ts).
 * Kein Beobachten von Ordnern: gelesen wird nur, was der Nutzer gewählt oder geöffnet hat. Die Original-Datei bleibt unverändert.
 */
import { dunkelAnteil, istTrennblattText, leerSeite, schnitteVorschlagen, seitenAbdruck, teileAusSchnitten, trennblattImBild, wegVorschlagen, wortKorrigieren, type Vorschlag, type WegGrund, type Zeile } from "../lib/stapel-kern/erkennung.ts";
import type { Datei, Lernregel } from "../lib/typen.ts";
import { siebe } from "../lib/siebe.ts";
import { pdfJsLaden } from "./pdf.ts";
import { ocrZeilen } from "./vendor.ts";
import { dienstEnde, dienstStand, dienstStart } from "./hintergrund-dienst.ts";

// ---------- Werkzeuge ----------
type PdfSeite = {
  getViewport: (o: { scale: number; rotation?: number }) => { width: number; height: number };
  render: (o: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => { promise: Promise<void> };
  getTextContent: () => Promise<{ items: Array<{ str?: string; transform?: number[]; width?: number }> }>;
};
type PdfDok = { numPages: number; getPage: (n: number) => Promise<PdfSeite>; destroy?: () => Promise<void> };
type PdfJs = { getDocument: (o: { data: Uint8Array; isEvalSupported?: boolean; verbosity?: number }) => { promise: Promise<PdfDok> } };
type PdfLibSeite = { getRotation: () => { angle: number }; setRotation: (d: unknown) => void };
type PdfLibDok = { copyPages: (von: PdfLibDok, idx: number[]) => Promise<PdfLibSeite[]>; addPage: (s: PdfLibSeite) => unknown; save: (o?: unknown) => Promise<Uint8Array>; setProducer: (s: string) => void; setCreator: (s: string) => void };
export type PdfLib = { PDFDocument: { create: () => Promise<PdfLibDok>; load: (b: Uint8Array, o?: unknown) => Promise<PdfLibDok> }; degrees?: (d: number) => unknown; StandardFonts: { Helvetica: unknown } };

const pdfjs = () => pdfJsLaden() as unknown as Promise<PdfJs>;
let pdfLib: Promise<PdfLib> | null = null;
/** pdf-lib (byte-gleich aus der Familienakte, src/public/vendor/pdf-lib/) erst beim ersten Zerlegen laden. */
export function pdfLibLaden(): Promise<PdfLib> {
  if (!pdfLib) pdfLib = new Promise<PdfLib>((ok, nein) => {
    const w = window as unknown as { PDFLib?: PdfLib }; if (w.PDFLib) { ok(w.PDFLib); return; }
    const s = document.createElement("script"); s.src = new URL("vendor/pdf-lib/pdf-lib.min.js", document.baseURI).href;
    s.onload = () => (w.PDFLib ? ok(w.PDFLib) : nein(new Error("pdf-lib nicht geladen"))); s.onerror = () => { pdfLib = null; nein(new Error("pdf-lib nicht geladen")); };
    document.head.appendChild(s);
  });
  return pdfLib;
}

export type StapelSeite = { bild: string; trennblatt: boolean; leer: boolean; zeilen: Zeile[] | null; qr: number; ocr?: boolean; dunkel?: number; abdruck?: string };
export type Schnitt = { vorSeite: number; nachSeite: number; sicher: boolean; grund: string[] };
export type StapelAnalyse = { seiten: StapelSeite[]; schnitte: Schnitt[]; weg: number[]; wegGrund: Record<number, WegGrund>; beilage: number[]; teile: number[][]; vorschlag: Vorschlag; gelesen: "text" | "ocr" | "nur-trennblatt" };
export type Stand = { seite: number; n: number; briefe: number };
export type StapelWerkzeuge = {
  ocr?: (c: HTMLCanvasElement) => Promise<Zeile[]>;
  fortschritt?: (text: string, stand?: Stand) => void;
  abbrechen?: () => boolean;
  vorher?: Array<StapelSeite | undefined>;
  seiteFertig?: (i: number, seite: StapelSeite) => void | Promise<void>;
};
export class StapelAbgebrochen extends Error { seite: number; constructor(seite: number) { super("Lesen angehalten"); this.name = "StapelAbgebrochen"; this.seite = seite; } }

const QR_BREITE = 1000, OCR_BREITE = 1800, BILD_BREITE = 150;
async function zeichnen(seite: PdfSeite, breite: number) {
  const v1 = seite.getViewport({ scale: 1 }); const vp = seite.getViewport({ scale: breite / v1.width });
  const c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  const x = c.getContext("2d", { willReadFrequently: true })!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
  await seite.render({ canvasContext: x, viewport: vp }).promise;
  return c;
}
function grau(c: HTMLCanvasElement) {
  const d = c.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height).data;
  const g = new Uint8Array(c.width * c.height);
  for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
  return g;
}
function bildchen(c: HTMLCanvasElement) {
  const k = document.createElement("canvas"); k.width = BILD_BREITE; k.height = Math.round(c.height * BILD_BREITE / c.width);
  k.getContext("2d")!.drawImage(c, 0, 0, k.width, k.height);
  const url = k.toDataURL("image/jpeg", 0.7); k.width = k.height = 0; return url;
}
async function textZeilen(seite: PdfSeite): Promise<Zeile[]> {
  const t = await seite.getTextContent(); const v = seite.getViewport({ scale: 1 }); const h = v.height, b = v.width;
  const reihen = new Map<number, { teile: string[]; x0: number; x1: number; gr: number }>();
  for (const it of t.items) {
    const s = String(it.str || "").trim(); if (!s || !it.transform) continue;
    const gr = Math.abs(it.transform[3]) || 10;
    const y = Math.round((1 - (it.transform[5] + gr * 0.8) / h) * 200) / 2;
    const x0 = it.transform[4], x1 = x0 + (it.width ?? s.length * gr * 0.5);
    const r = reihen.get(y); if (r) { r.teile.push(s); r.x0 = Math.min(r.x0, x0); r.x1 = Math.max(r.x1, x1); r.gr = Math.max(r.gr, gr); } else reihen.set(y, { teile: [s], x0, x1, gr });
  }
  const pz = (z: number) => Math.round(z * 100) / 100;
  return [...reihen.entries()].sort((a, c) => a[0] - c[0]).map(([y, r]) => ({ text: r.teile.join(" "), y, x: pz(r.x0 / b * 100), w: pz((r.x1 - r.x0) / b * 100), h: pz(r.gr * 1.15 / h * 100) }));
}
export function schnittListe(v: Vorschlag): Schnitt[] {
  return [...v.schnitte.entries()].sort((a, b) => a[0] - b[0]).map(([i, art]) => ({ vorSeite: i, nachSeite: i - 1, sicher: art === "sicher", grund: v.gruende.get(i) || [] }));
}

/** Liest einen Stapel EINMAL Seite für Seite (keine Seitengrenze): je Seite Bildchen, Trennblatt, leer, Zeilen (Textebene, sonst
 *  Texterkennung – geputzt über den Lesekern). Leinwände werden nach jeder Seite freigegeben; `vorher` = schon gemerkte Seiten. */
export async function stapelAnalysieren(pdfBytes: Uint8Array, w: StapelWerkzeuge): Promise<StapelAnalyse> {
  const melden = w.fortschritt || (() => undefined);
  const pdf = await (await pdfjs()).getDocument({ data: pdfBytes.slice(), isEvalSupported: false, verbosity: 0 }).promise;
  try {
    const n = pdf.numPages, seiten: StapelSeite[] = [];
    let ocr = false, fortgesetzt = 0;
    for (let i = 1; i <= n; i++) {
      if (w.abbrechen?.()) throw new StapelAbgebrochen(i);
      const bisher = i > 1 ? schnitteVorschlagen(seiten) : null;
      const briefe = bisher ? teileAusSchnitten(seiten.length, bisher.schnitte.keys(), bisher.weg).length : 0;
      const alt = w.vorher?.[i - 1];
      if (alt) { seiten.push(alt); fortgesetzt++; if (alt.ocr) ocr = true; continue; }
      const zaehler = globalThis as { __stapelSeitenGelesen?: number }; zaehler.__stapelSeitenGelesen = (zaehler.__stapelSeitenGelesen || 0) + 1; // für die Probe (Fortsetzen liest nichts doppelt)
      melden(`Seite ${i} von ${n}${briefe ? ` · Brief ${briefe}` : ""}${fortgesetzt ? " (fortgesetzt)" : ""}`, { seite: i, n, briefe });
      const s = await pdf.getPage(i); const c = await zeichnen(s, QR_BREITE); const g = grau(c);
      const qr = trennblattImBild(g, c.width, c.height);
      const seite: StapelSeite = { bild: bildchen(c), trennblatt: qr.gefunden, leer: leerSeite(g, c.width, c.height), zeilen: null, qr: qr.treffer, dunkel: dunkelAnteil(g, c.width, c.height), abdruck: seitenAbdruck(g, c.width, c.height) };
      c.width = c.height = 0;
      const text = await textZeilen(s).catch(() => [] as Zeile[]);
      if (text.map((z) => z.text).join(" ").length > 40) seite.zeilen = text;
      else if (w.ocr && !seite.leer && !seite.trennblatt) {
        if (w.abbrechen?.()) throw new StapelAbgebrochen(i);
        const gross = await zeichnen(s, OCR_BREITE);
        try { seite.zeilen = await w.ocr(gross); seite.ocr = true; ocr = true; } catch { seite.zeilen = text.length ? text : null; }
        gross.width = gross.height = 0;
        if (seite.zeilen && istTrennblattText(seite.zeilen.map((z) => z.text).join(" "))) seite.trennblatt = true;
      } else if (text.length) seite.zeilen = text;
      seiten.push(seite);
      await w.seiteFertig?.(i - 1, seite);
    }
    const vorschlag = schnitteVorschlagen(seiten);
    const gelesen: StapelAnalyse["gelesen"] = ocr ? "ocr" : seiten.some((x) => x.trennblatt) && !seiten.some((x) => x.zeilen?.length) ? "nur-trennblatt" : "text";
    const wv = wegVorschlagen(seiten, vorschlag); const weg = [...wv.weg.keys()].sort((a, b) => a - b);
    return { seiten, schnitte: schnittListe(vorschlag), weg, wegGrund: Object.fromEntries(wv.weg), beilage: wv.beilage, teile: teileAusSchnitten(n, vorschlag.schnitte.keys(), weg), vorschlag, gelesen };
  } finally { await pdf.destroy?.().catch(() => undefined); }
}

/** Text der Seiten eines Teils (für Vorschlag und Ablage, ohne zweite Texterkennung). */
export const teilText = (a: Pick<StapelAnalyse, "seiten">, seiten: number[]) => seiten.map((i) => (a.seiten[i]?.zeilen || []).map((z) => z.text).join("\n")).filter(Boolean).join("\n\n");

/** Je Teil ein PDF aus den Seiten des Originals (0-basiert), gedreht wie angezeigt. Das Original bleibt unverändert. */
export async function stapelZerlegen(pdfBytes: Uint8Array, teile: number[][], drehung: Record<number, number> = {}): Promise<Uint8Array[]> {
  const L = await pdfLibLaden(); const P = L.PDFDocument; const quelle = await P.load(pdfBytes, { ignoreEncryption: true });
  const out: Uint8Array[] = [];
  for (const seiten of teile) {
    const ziel = await P.create(); ziel.setProducer("Datei-Organizer"); ziel.setCreator("Datei-Organizer · Stapel getrennt");
    const kopien = await ziel.copyPages(quelle, seiten);
    kopien.forEach((s, j) => {
      const d = ((drehung[seiten[j]] || 0) % 360 + 360) % 360;
      if (d && L.degrees) s.setRotation(L.degrees((s.getRotation().angle + d) % 360));
      ziel.addPage(s);
    });
    out.push(await ziel.save());
  }
  return out;
}

// ---------- Vorschlag je Brief: aus dem Sortier-Kern des Organizers (dieselben Siebe wie jede andere Datei) ----------
export type BriefVorschlag = { datum: string | null; absender: string; titel: string; bereich: string; art: string; frist: { datum: string; grund: string } | null; felder: Datei["felder"] };
export function briefVorschlag(text: string, name: string, regeln: Lernregel[] = [], geaendert = Date.now()): BriefVorschlag {
  let d: Datei = { pfad: name, name, groesse: text.length || 1, geaendert, art: "pdf", stufe: 1, felder: {}, kopfText: text.slice(0, 1500), volltext: text, textQuelle: "ocr" };
  for (let s = 2; s <= 5; s++) d = siebe(d, s, regeln);
  const f = d.felder; const wert = (x?: { wert: string }) => (x?.wert && x.wert !== "unbekannt" ? x.wert : "");
  // Kein Datum im Text: der Kern nimmt das Änderungsdatum der Datei – das ist kein Briefdatum, darum hier leer (bitte eintragen).
  const datum = /^\d{4}-\d{2}-\d{2}/.test(wert(f.datum)) && !/Änderungsdatum/.test(f.datum?.grund || "") ? wert(f.datum).slice(0, 10) : null;
  const fr = wert(f.frist).match(/^\d{4}-\d{2}-\d{2}/);
  return { datum, absender: wert(f.absender), titel: wert(f.schriftstueck) || name.replace(/\.pdf$/i, ""), bereich: wert(f.kategorie) || "Unklar", art: wert(f.schriftstueck),
    frist: fr ? { datum: fr[0], grund: f.frist?.grund || "" } : null, felder: f };
}

// ---------- Fortsetzen nach Unterbrechung: jede gelesene Seite liegt im Gerätespeicher (IndexedDB), bis der Stapel abgelegt ist ----------
export const stapelSchluessel = (f: Pick<File, "name" | "size" | "lastModified">) => `${f.name}|${f.size}|${f.lastModified}`;
const DB = "DateiOrganizerStapel1", FACH = "seiten";
function db(): Promise<IDBDatabase | null> {
  return new Promise((ok) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(FACH); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
}
async function gemerkteSeiten(k: string, n: number): Promise<Array<StapelSeite | undefined>> {
  const d = await db(); if (!d) return [];
  try {
    return await new Promise((ok) => {
      const t = d.transaction(FACH, "readonly"), f = t.objectStore(FACH), out: Array<StapelSeite | undefined> = [];
      for (let i = 0; i < n; i++) { const r = f.get(`${k}#${i}`); r.onsuccess = () => { out[i] = r.result as StapelSeite | undefined; }; }
      t.oncomplete = () => ok(out); t.onerror = () => ok([]);
    });
  } finally { d.close(); }
}
async function seiteMerken(k: string, i: number, s: StapelSeite) {
  const d = await db(); if (!d) return;
  try { await new Promise<void>((ok) => { const t = d.transaction(FACH, "readwrite"); t.objectStore(FACH).put(s, `${k}#${i}`); t.oncomplete = () => ok(); t.onerror = () => ok(); }); } finally { d.close(); }
}
/** Nach dem Ablegen: gemerkte Seiten eines Stapels freigeben. */
export async function stapelVergessen(f: Pick<File, "name" | "size" | "lastModified">) {
  const k = stapelSchluessel(f); const d = await db(); if (!d) return;
  try { await new Promise<void>((ok) => { const t = d.transaction(FACH, "readwrite"); t.objectStore(FACH).delete(IDBKeyRange.bound(`${k}#`, `${k}#￿`)); t.oncomplete = () => ok(); t.onerror = () => ok(); }); } finally { d.close(); }
}
/** Wie viele Seiten eines Stapels schon gelesen und gemerkt sind. */
export async function stapelGemerkt(f: Pick<File, "name" | "size" | "lastModified">, n: number) { return (await gemerkteSeiten(stapelSchluessel(f), n)).filter(Boolean).length; }

// ---------- Ein Stapel: einmal lesen, Ergebnis für alle Zuhörer ----------
const analysen = new Map<string, Promise<StapelAnalyse>>();
const halt = new Set<string>();
/** „Abbrechen“: hält vor der nächsten Seite an; Gelesenes bleibt gemerkt. */
export function stapelAbbrechen(f: Pick<File, "name" | "size" | "lastModified">) { halt.add(stapelSchluessel(f)); }
export async function seitenZahl(f: File): Promise<number> {
  try { const d = await (await pdfjs()).getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false, verbosity: 0 }).promise; const n = d.numPages; await d.destroy?.().catch(() => undefined); return n; } catch { return 0; }
}
export function stapelLesen(file: File, fortschritt?: (t: string, st?: Stand) => void): Promise<StapelAnalyse> {
  const k = stapelSchluessel(file);
  let p = analysen.get(k);
  if (!p) {
    halt.delete(k);
    p = (async () => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const n = await seitenZahl(file);
      const vorher = n ? await gemerkteSeiten(k, n) : [];
      try {
        const a = await stapelAnalysieren(bytes, {
          vorher, abbrechen: () => halt.has(k), seiteFertig: (i, s) => seiteMerken(k, i, s), fortschritt: (t, st) => fortschritt?.(t, st),
          ocr: async (c) => (await ocrZeilen(c)).map((z) => ({ text: z.text, y: z.y, x: z.x, w: z.w, h: z.h, ...(z.unsicher ? { unsicher: z.unsicher } : {}) })),
        });
        (globalThis as { __stapelProbe?: unknown }).__stapelProbe = { name: file.name, gelesen: a.gelesen, seiten: a.seiten.map((s) => ({ trennblatt: s.trennblatt, leer: s.leer, qr: s.qr, zeilen: s.zeilen })), schnitte: a.schnitte };
        return a;
      } finally { halt.delete(k); }
    })();
    analysen.set(k, p); p.catch(() => analysen.delete(k));
  } else if (fortschritt) void p.then(() => undefined, () => undefined);
  return p;
}
/** Fertige Analyse verwerfen (nach dem Ablegen). */
export function analyseVergessen(f: Pick<File, "name" | "size" | "lastModified">) { analysen.delete(stapelSchluessel(f)); }

/** Unsicheres Wort korrigieren (`neu`) oder als richtig bestätigen (null) – im gelesenen Text (Vorschlag, Ablage, Textschicht). Bild bleibt. */
export async function stapelKorrigieren(file: File, a: StapelAnalyse, seite: number, zeile: number, s: number, l: number, neu: string | null) {
  const x = a.seiten[seite]; const z = x?.zeilen?.[zeile]; if (!x || !z) return;
  x.zeilen = x.zeilen!.map((alt, j) => j === zeile ? wortKorrigieren(alt, s, l, neu) : alt);
  await seiteMerken(stapelSchluessel(file), seite, x).catch(() => undefined);
}
/** „Alle als richtig“: alle Markierungen weg, Text unverändert. */
export async function stapelAlleRichtig(file: File, a: StapelAnalyse) {
  for (const [i, x] of a.seiten.entries()) {
    if (!x.zeilen?.some((z) => z.unsicher?.length)) continue;
    x.zeilen = x.zeilen.map((z) => z.unsicher ? { ...z, unsicher: undefined } : z);
    await seiteMerken(stapelSchluessel(file), i, x).catch(() => undefined);
  }
}

// ---------- Zeichnen für die Prüfansicht: nur sichtbare Seiten, höchstens zwei Dokumente offen ----------
const offen = new Map<string, Promise<PdfDok>>();
function leserDok(file: File): Promise<PdfDok> {
  const k = stapelSchluessel(file);
  let p = offen.get(k);
  if (!p) {
    p = (async () => (await pdfjs()).getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, verbosity: 0 }).promise)();
    offen.set(k, p); p.catch(() => offen.delete(k));
    while (offen.size > 2) { const [alt, ap] = offen.entries().next().value!; offen.delete(alt); void ap.then((d) => d.destroy?.()).catch(() => undefined); }
  }
  return p;
}
export async function stapelSeiteZeichnen(file: File, i: number, c: HTMLCanvasElement, breite: number, drehung = 0) {
  const d = await leserDok(file); const s = await d.getPage(i + 1);
  const v1 = s.getViewport({ scale: 1, rotation: drehung }); const vp = s.getViewport({ scale: breite / v1.width, rotation: drehung });
  const neu = document.createElement("canvas"); neu.width = Math.round(vp.width); neu.height = Math.round(vp.height);
  const x = neu.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, neu.width, neu.height);
  await s.render({ canvasContext: x, viewport: vp }).promise;
  c.width = neu.width; c.height = neu.height; c.getContext("2d")!.drawImage(neu, 0, 0); neu.width = neu.height = 0;
}

// ---------- Im Hintergrund vorbereiten: alles bis zur ersten Bestätigung, Stapel für Stapel ----------
/** Ein gewählter Stapel: eine Datei von außen (PDF/Ordner wählen) oder eine PDF aus dem Bestand (pfad). */
export type StapelQuelle = { key: string; name: string; pfad?: string; file?: File };
export type HintergrundStand = { quellen: StapelQuelle[]; dateien: Map<string, File>; analysen: Map<string, StapelAnalyse>; fertig: number; briefe: number; laeuft: boolean; text: string; stand?: Stand & { datei: number; dateien: number }; fehler: string; angehalten: boolean };
let job: HintergrundStand | null = null, jobHalt = false, hgLaufend: File | null = null;
const hoerer = new Set<(s: HintergrundStand | null) => void>();
const melden = () => hoerer.forEach((h) => h(job));
export const hintergrundStand = () => job;
export function hintergrundHoeren(h: (s: HintergrundStand | null) => void) { hoerer.add(h); return () => { hoerer.delete(h); }; }
/** Das Werkzeug übernimmt einen fertigen Auftrag (Meldung „bereit“ weg). */
export function hintergrundUebernehmen(): HintergrundStand | null { const j = job; if (!j || j.laeuft) return null; job = null; melden(); return j; }
export function hintergrundVerwerfen() { if (job && !job.laeuft) { job = null; melden(); } }
/** Abbrechen: der laufende Stapel hält vor der nächsten Seite an, die übrigen werden nicht mehr begonnen. Gelesenes bleibt gemerkt. */
export function hintergrundAbbrechen() { if (!job?.laeuft) return; jobHalt = true; if (hgLaufend) stapelAbbrechen(hgLaufend); }
/** Merker für „Weitermachen“ nach einem Neustart: welche Stapel gewählt waren (nur Namen und Pfade im Bestand, keine Inhalte). */
const AUFTRAG = "do-stapel-auftrag";
export function auftragGemerkt(): { quellen: Array<Pick<StapelQuelle, "key" | "name" | "pfad">>; fertig: number } | null { try { return JSON.parse(localStorage.getItem(AUFTRAG) || "null"); } catch { return null; } }
const auftragMerken = (a: { quellen: Array<Pick<StapelQuelle, "key" | "name" | "pfad">>; fertig: number } | null) => { try { if (a) localStorage.setItem(AUFTRAG, JSON.stringify(a)); else localStorage.removeItem(AUFTRAG); } catch { /* nur diese Sitzung */ } };
export const auftragVergessen = () => auftragMerken(null);

/** Startet das Lesen aller gewählten Stapel. `holen` liefert die Datei (aus dem Bestand oder schon gewählt). Läuft schon einer: false. */
export function hintergrundStarten(quellen: StapelQuelle[], holen: (q: StapelQuelle) => Promise<File | null>): boolean {
  if (job?.laeuft) return false;
  const j: HintergrundStand = { quellen, dateien: new Map(), analysen: new Map(), fertig: 0, briefe: 0, laeuft: true, text: "", fehler: "", angehalten: false };
  job = j; jobHalt = false; melden();
  auftragMerken({ quellen: quellen.map(({ key, name, pfad }) => ({ key, name, pfad })), fertig: 0 });
  void (async () => {
    await dienstStart("stapel", "Stapel prüfen", `${quellen.length} ${quellen.length === 1 ? "Stapel wird" : "Stapel werden"} gelesen`, () => hintergrundAbbrechen());
    try {
      for (const [i, q] of quellen.entries()) {
        if (jobHalt) { j.angehalten = true; j.fehler = `Angehalten bei Datei ${i + 1} von ${quellen.length} – gelesene Seiten sind gemerkt. „Weitermachen“ macht dort weiter.`; break; }
        let f: File | null = null;
        try { f = q.file || await holen(q); } catch { f = null; }
        if (!f) { j.fehler = `„${q.name}“ ist gerade nicht erreichbar.`; continue; }
        if (q.file) j.dateien.set(q.key, f); // Bestand-PDFs werden bei Bedarf neu geholt (Speicher bei großen Ordnern)
        hgLaufend = f;
        try {
          const a = await stapelLesen(f, (t, st) => {
            j.text = `${t}, Datei ${i + 1} von ${quellen.length}`; j.stand = st ? { ...st, datei: i + 1, dateien: quellen.length } : undefined; melden();
            void dienstStand("stapel", j.text, st?.seite || 0, st?.n || 0);
          });
          j.analysen.set(q.key, a); j.fertig = i + 1; j.briefe += a.teile.length; melden();
          auftragMerken({ quellen: quellen.map(({ key, name, pfad }) => ({ key, name, pfad })), fertig: j.fertig });
        } catch (e) {
          if ((e as Error)?.name === "StapelAbgebrochen") { j.angehalten = true; j.fehler = `Angehalten bei Datei ${i + 1} von ${quellen.length} (Seite ${(e as StapelAbgebrochen).seite}) – gelesene Seiten sind gemerkt. „Weitermachen“ macht dort weiter.`; break; }
          j.fehler = `„${q.name}“: ${e instanceof Error ? e.message : "nicht lesbar"}`;
        }
      }
    } finally {
      hgLaufend = null; j.laeuft = false; j.text = ""; j.stand = undefined; melden();
      await dienstEnde("stapel");
    }
  })();
  return true;
}
