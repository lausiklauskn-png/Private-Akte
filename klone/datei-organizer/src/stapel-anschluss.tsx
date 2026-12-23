// Anschluss des Datei-Organizers an das Stapel-Werkzeug (stapel-werkzeug/, byte-gleich aus der Familienakte – Meister dort).
// Hier – und nur hier – steht, was den Organizer ausmacht: Namen (stapel-namen.ts), Speicher, Trennblatt, pdf.js, pdf-lib,
// Texterkennung (im Rahmen die der Hülle, R9), Android-Dienst, Ordnerwahl, „Später weitermachen“. Modus „organizer“: nach dem Trennen
// gehen die Teile in die Liste des Organizers; eingeordnet wird unter „Sortieren“.
import "./wpp/pro-pdf-rein.js";
import { pdfWarnen } from "./pdf-warnung.tsx";
import { stapelDienste, type Wachhalten } from "../stapel-werkzeug/dienste";
import { lernpaareLesen } from "./text-neu.ts";
import type { StapelAnschluss, StapelHintergrund, StapelOrdner, StapelQuelle, StapelTeil } from "../stapel-werkzeug/anschluss";
import type { PdfJs, PdfLib, TeilVorschlag } from "../stapel-werkzeug/kern/index.ts";
import { standLesen, type StapelStand } from "../stapel-werkzeug/kern/stand.ts";
import type { Datei } from "../lib/typen.ts";
import { siebe } from "../lib/siebe.ts";
import { pdfJsLaden } from "./pdf.ts";
import { ocrZeilen } from "./vendor.ts";
import { herzschlag } from "./herzschlag.ts";
import { dienstEnde, dienstStand, dienstStart } from "./hintergrund-dienst.ts";
import { drucken } from "./drucken.ts";
import { Info } from "./ui.tsx";
import { rahmen } from "./rahmen.ts";
import { ordnerGemerkt, ordnerInhaltWaehlen, ordnerWieder } from "./ordner-wahl.ts";
import { lesartJetzt, textNutzenJetzt } from "./lese-wahl.ts";
import { lesezeitMerken } from "./lernbericht.ts";
import { genauAusfall, mitGenau } from "./lesekern.ts";
import { STAPEL_PROGRAMM, STAPEL_SEITEN_DB, STAPEL_SPEICHER, STAPEL_STAND_DB, STAPEL_TEXTE } from "./stapel-namen.ts";

let pdfLib: Promise<PdfLib> | null = null;
/** Alles, was die App über pdf-lib speichert (Briefe trennen, zusammenführen, Seiten und Notizen entfernen), schreibt ohne Reste: weggelassene Seiten,
 *  die noch über Links, Lesezeichen oder Felder erreichbar waren, stecken nicht mehr in der Datei (Baustein src/wpp/pro-pdf-rein.js aus Workflow PDF Pro).
 *  Scheitert das Aufräumen, wird trotzdem gespeichert – dann sagt es die App (src/pdf-warnung.tsx). */
function ohneReste(l: PdfLib): PdfLib {
  const rein = (window as unknown as { WFPPdfRein: { melden: ((grund: string, info: unknown) => void) | null; speichernUmhuellen: (l: unknown) => boolean } }).WFPPdfRein;
  rein.melden = (grund, info) => { console.warn("PDF aufräumen", grund, (info as { fehler?: unknown } | undefined)?.fehler); pdfWarnen(); };
  if (!rein.speichernUmhuellen(l)) throw new Error("pdf-lib nicht geladen");
  return l;
}
/** pdf-lib (byte-gleich aus der Familienakte, src/public/vendor/pdf-lib/) erst beim ersten Gebrauch laden. */
export function pdfLibLaden(): Promise<PdfLib> {
  if (!pdfLib) pdfLib = new Promise<PdfLib>((ok, nein) => {
    const w = window as unknown as { PDFLib?: PdfLib }; if (w.PDFLib) { ok(ohneReste(w.PDFLib)); return; }
    const s = document.createElement("script"); s.src = new URL("vendor/pdf-lib/pdf-lib.min.js", document.baseURI).href;
    s.onload = () => (w.PDFLib ? ok(ohneReste(w.PDFLib)) : nein(new Error("pdf-lib nicht geladen"))); s.onerror = () => { pdfLib = null; nein(new Error("pdf-lib nicht geladen")); };
    document.head.appendChild(s);
  });
  return pdfLib;
}
/** Vorschlag je Brief (Absender, Datum für die Trennlinie) aus dem Sortier-Kern des Organizers – dieselben Siebe wie jede andere Datei. */
function vorschlag(text: string, name: string): Promise<TeilVorschlag> {
  let d: Datei = { pfad: name, name, groesse: text.length || 1, geaendert: Date.now(), art: "pdf", stufe: 1, felder: {}, kopfText: text.slice(0, 1500), volltext: text, textQuelle: "ocr" };
  for (let s = 2; s <= 5; s++) d = siebe(d, s, []);
  const f = d.felder; const wert = (x?: { wert: string }) => (x?.wert && x.wert !== "unbekannt" ? x.wert : "");
  const datum = /^\d{4}-\d{2}-\d{2}/.test(wert(f.datum)) && !/Änderungsdatum/.test(f.datum?.grund || "") ? wert(f.datum).slice(0, 10) : null;
  return Promise.resolve({ datum, absender: wert(f.absender), titel: wert(f.schriftstueck) || name.replace(/\.pdf$/i, ""), bereich: wert(f.kategorie), art: wert(f.schriftstueck), termine: [] });
}
const DIENST = "stapel";
/** 0.4.44 (HS3 16.12.): EIN Wachhalten der Hülle für alle, die es brauchen (Lauf, Motor je Schub, jeder einzelne Stapel). Gezählt: die Hülle hört erst
 *  auf, wenn der Letzte fertig ist – vorher beendete jeder Stapel und jeder Schub das Wachhalten, und das Tablet schlief nachts mitten im Lauf ein. */
let wachZahl = 0, wachHuelle: Wachhalten | null = null, wachStart: Promise<void> | null = null;
export function wachGeteilt(): Wachhalten | null {
  const w = rahmen()?.wach; if (!w) return null;
  let an = false;
  return {
    start: async (t) => { if (an) return; an = true;
      if (wachZahl++ === 0) wachStart = (async () => { try { wachHuelle = await w(); await wachHuelle.start(t); } catch { wachHuelle = null; } })();
      await wachStart; },
    update: async (t, i, n) => { await wachStart; await wachHuelle?.update(t, i, n).catch(() => undefined); },
    stop: async () => { if (!an) return; an = false;
      if (--wachZahl === 0) { await wachStart; const h = wachHuelle; wachHuelle = null; wachStart = null; await h?.stop().catch(() => undefined); } },
  };
}
export const stapelDiensteDo = stapelDienste({
  speicherName: STAPEL_SEITEN_DB,
  programm: STAPEL_PROGRAMM,
  trennblattWorte: [STAPEL_PROGRAMM],
  pdfjs: () => pdfJsLaden() as unknown as Promise<PdfJs>,
  pdfLib: pdfLibLaden,
  // Im Rahmen: Texterkennung der Hülle, wenn sie eine anbietet (R9); sonst die eigene (Lesekern).
  ocr: async (c) => { herzschlag(); const h = rahmen()?.ocr; const t0 = performance.now(); const z = h ? await h(c) : await ocrZeilen(c); herzschlag();
    lesezeitMerken(lesartJetzt(), performance.now() - t0); // 2.28.130: Lesezeit je Seite für den Lernbericht (globalThis as { __stapelSeitenGelesen?: number }).__stapelSeitenGelesen = ((globalThis as { __stapelSeitenGelesen?: number }).__stapelSeitenGelesen || 0) + 1;
    return z.map((x) => ({ text: x.text, y: x.y, x: x.x, w: x.w, h: x.h, ...(x.unsicher ? { unsicher: x.unsicher } : {}) })); },
  // 0.4.44 (HS3 16.12.): im Rahmen hält die Hülle das Gerät wach (DO_RAHMEN.wach) – die FA-Hülle hat keinen eigenen Hintergrund-Dienst des Organizers,
  // ohne diesen Weg schlief das Tablet nachts nach wenigen PDFs ein. Sonst der eigene Dienst (Android-App).
  wach: async () => { const g = wachGeteilt(); if (g) return g;
    return { start: (t) => dienstStart(DIENST, STAPEL_TEXTE.titel, t), update: (t, seite, n) => dienstStand(DIENST, t, seite, n), stop: () => dienstEnde(DIENST) }; },
  vorschlag,
  // 2.28.124 (F): „PDF mit Text“ – vorhandene Textschicht nutzen (wenn sie taugt) oder immer selbst lesen; im Rahmen die Wahl der Akte
  textNutzen: textNutzenJetzt,
  // 2.28.124 (F): der automatische Lauf liest eine schlecht gelesene Seite einmal mit „Genau“ nach (Paket: nachlesen) – nur mit dem eigenen
  // Lesekern und nur, wenn nicht schon „Genau“ gewählt ist; im Rahmen mit der Texterkennung der Hülle entscheidet die Akte (null).
  // 2.28.130 (Tempo): im Rahmen die Genau-Erkennung der Hülle (DO_RAHMEN.ocrGenau); ohne sie entscheidet weiter die Akte (null)
  ocrGenau: async (c) => {
    if (lesartJetzt() === "genau") return null;
    const r = rahmen(); if (r?.ocr && !r.ocrGenau) return null; if (!r?.ocrGenau && genauAusfall()) return null; // „Genau“ ist ausgefallen: nicht noch einmal warten
    herzschlag(); const t0 = performance.now(); const z = r?.ocrGenau ? await r.ocrGenau(c) : await mitGenau(() => ocrZeilen(c)); herzschlag();
    lesezeitMerken("genau", performance.now() - t0);
    return z.map((x) => ({ text: x.text, y: x.y, x: x.x, w: x.w, h: x.h, ...(x.unsicher ? { unsicher: x.unsicher } : {}) }));
  },
  // 0.4.45 (Punkt 7 Teil 2): von dir berichtigte Wörter (Text bearbeiten) wendet die Texterkennung beim nächsten Lesen an – nur auf dem Gerät
  lernpaare: lernpaareLesen,
});

// ---------- „Später weitermachen“: gemerkter Stand samt Dateien im Gerätespeicher ----------
const FACH = "stand";
function db(): Promise<IDBDatabase | null> {
  return new Promise((ok) => { try { const r = indexedDB.open(STAPEL_STAND_DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(FACH); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
}
export async function standMerken(s: StapelStand<File>): Promise<boolean> {
  const d = await db(); if (!d) return false;
  try { return await new Promise<boolean>((ok) => { const t = d.transaction(FACH, "readwrite"); t.objectStore(FACH).put(s, s.id); t.oncomplete = () => ok(true); t.onerror = () => ok(false); t.onabort = () => ok(false); }); } finally { d.close(); }
}
export async function standVergessen(id: string): Promise<void> {
  const d = await db(); if (!d) return;
  try { await new Promise<void>((ok) => { const t = d.transaction(FACH, "readwrite"); t.objectStore(FACH).delete(id); t.oncomplete = () => ok(); t.onerror = () => ok(); t.onabort = () => ok(); }); } finally { d.close(); }
}
/** 2.28.124 (D): beim „Leeren“ alle gemerkten Stände vergessen – sonst bot „Stapel prüfen“ danach den alten Stapel wieder an. */
export async function standAlleVergessen(): Promise<void> {
  const d = await db(); if (!d) return;
  try { await new Promise<void>((ok) => { const t = d.transaction(FACH, "readwrite"); t.objectStore(FACH).clear(); t.oncomplete = () => ok(); t.onerror = () => ok(); t.onabort = () => ok(); }); } finally { d.close(); }
}
/** Der zuletzt gemerkte Stand (neuester zuerst), sonst null. */
export async function standHolen(): Promise<StapelStand<File> | null> {
  const d = await db(); if (!d) return null;
  try {
    const alle = await new Promise<unknown[]>((ok) => { const r = d.transaction(FACH, "readonly").objectStore(FACH).getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); });
    return alle.map((x) => standLesen<File>(x)).filter((x): x is StapelStand<File> => !!x).sort((a, b) => b.geaendert.localeCompare(a.geaendert))[0] || null;
  } finally { d.close(); }
}

const istPdf = (f: Pick<File, "name" | "type">) => /\.pdf$/i.test(f.name) || f.type === "application/pdf";
/** Ordnerwahl für den Schritt „Wählen“: echte Ordnerwahl mit Unterordnern (Hülle, App oder Browser); nur PDFs kommen ins Werkzeug. */
const ordner: StapelOrdner = {
  nativ: () => true, // Baustein ordner-waehlen.ts: nativ, Picker oder Ordner-Eingabe – einen Weg gibt es immer
  gemerkt: ordnerGemerkt,
  waehlen: async () => { const r = await ordnerInhaltWaehlen({ filter: (n) => istPdf({ name: n, type: "" }) }); return r ? { name: r.name, dateien: r.dateien.filter(istPdf) } : null; },
  wieder: async () => { const r = await ordnerWieder(); return r ? { name: r.name, dateien: r.dateien.filter(istPdf) } : null; },
};

/** Was der Organizer je Fenster dazugibt: seine Liste (vorhandene PDFs), das Übernehmen der Teile, der Hintergrund-Lauf. */
export type AnschlussWege = {
  dateiVon: (id: string) => Promise<File>; textVon: (id: string) => Promise<string>;
  uebergeben: (q: StapelQuelle, teile: StapelTeil[], aufgeteilt: boolean) => Promise<string[]>;
  hintergrund?: StapelHintergrund;
  /** Paket FA #384: von Hand geänderter Brieftitel als Lernpaar (Vorschlag → neu) */
  titelLernen?: (alt: string, neu: string) => void;
};
export function stapelAnschluss(w: AnschlussWege): StapelAnschluss {
  return {
    modus: "organizer",
    texte: STAPEL_TEXTE,
    speicher: STAPEL_SPEICHER,
    ui: {
      // ⓘ des Organizers: erste Zeile = Titel, die übrigen als Punkte (ohne Markdown-Zeichen)
      Info: ({ label, text }) => { const z = text.split("\n").map((x) => x.replace(/^•\s*/, "").replace(/\*\*/g, "").trim()).filter(Boolean); return <Info label={label} titel={z[0] || label} punkte={z.slice(1)}/>; },
      Datum: (p) => <input type="date" {...p}/>,
    },
    dienste: stapelDiensteDo,
    pdfLib: pdfLibLaden,
    drucken: (f) => drucken({ pfad: f.name, name: f.name, art: "pdf", holen: async () => f }),
    ordner,
    stand: { merken: standMerken, vergessen: standVergessen },
    ...w,
  };
}
