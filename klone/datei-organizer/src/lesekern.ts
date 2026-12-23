/**
 * Lesekern „Seiten putzen“ + PaddleOCR (Klaus 09.12.2026 über die Hauptsitzung): byte-gleich aus Workflow PDF Pro in
 * src/public/vendor/lesekern/ (Pin src/public/vendor/lesekern-herkunft.json, tools/lesekern-nachziehen.mjs). Hier nur der Anschluss –
 * dieselbe Art wie native/native-lesekern.js in Workflow PDF Pro:
 *  · seite-putzen.js und paddle-leser.js werden VOR tesseract.min.js geladen; WFPSeitePutzen.fensterAnbinden fängt das spätere
 *    self.Tesseract ab. Jede Leinwand, die recognize() bekommt, wird geputzt (Farbmuster, Papier, Schräglage), gelesen wird mit
 *    automatischer Seitenaufteilung (PSM 3) statt einem Block (PSM 6). Bild-Bytes gehen ungeputzt durch, nur mit PSM 3.
 *  · „Genau“ = PaddleOCR liest die geputzte Seite; geht das nicht, liest Tesseract dieselbe Seite.
 *  · Der Prüfkern (pruefer-anhang.js) bleibt ungeputzt – er sucht versteckte, auch blasse Anweisungen.
 * Das gespeicherte Bild/PDF wird nie verändert – geputzt wird eine Kopie nur für die Erkennung.
 */
import { nativPlattform } from "./quellen.ts";
import { lesezeitMerken } from "./lernbericht.ts";

type Putzen = { FASSUNG: number; fensterAnbinden: (w: Window, o: Record<string, unknown>) => boolean };
type Paddle = { lesen: (c: unknown, o?: object) => Promise<unknown>; mehrfaden?: () => boolean };
type Welt = typeof globalThis & { WFPSeitePutzen?: Putzen; WFPPaddleLeser?: Paddle };
const welt = globalThis as Welt;

export type LeserWahl = "schnell" | "genau";
const SCHLUESSEL = "do-texterkennung", PUTZEN = "do-seite-putzen";
export const LESEKERN_LIZENZ = "Auf dem Gerät, ohne Netz. Lizenzen: PaddleOCR-Modelle (Apache-2.0), ONNX Runtime Web (MIT), Tesseract (Apache-2.0) – Texte liegen in der App unter vendor/lesekern/ und vendor/tesseract/.";

/** Mehrere Rechenfäden (Seite isoliert: COOP/COEP). Ohne sie wäre „Genau“ rund 4× langsamer als „Schnell“. */
export const mehrfaden = () => { try { return welt.WFPPaddleLeser?.mehrfaden ? welt.WFPPaddleLeser.mehrfaden() : !!(globalThis as { crossOriginIsolated?: boolean }).crossOriginIsolated; } catch { return false; } };
/** Ab Werk (Klaus' Regel, wie Workflow PDF Pro #105: GENAU_AB_WERK = Plattform „windows“): Windows „Genau“ (WebView2, von der Hülle
 *  isoliert); Android (WebView kann nicht isolieren, 1 Faden) und die Web-App „Schnell“. */
export function vorgabe(): LeserWahl {
  return nativPlattform() === "windows" ? "genau" : "schnell";
}
export function leserWahl(): LeserWahl {
  try { const w = localStorage.getItem(SCHLUESSEL); return w === "schnell" || w === "genau" ? w : vorgabe(); } catch { return vorgabe(); }
}
export function leserWaehlen(w: LeserWahl) { try { localStorage.setItem(SCHLUESSEL, w); } catch { /* nur diese Sitzung */ } }
/** Putzen ab Werk an; „aus“ nur für Proben/Gegenproben (localStorage do-seite-putzen = aus). */
export const putzenAn = () => { try { return localStorage.getItem(PUTZEN) !== "aus"; } catch { return true; } };

/** Was der Lesekern getan hat (für Proben und die Anzeige). */
export const lesekernStand = { fassung: 0, geputzt: 0, ausgelassen: 0, paddle: 0, ersatz: 0, ersatzGrund: "", letzte: null as unknown };
const vomPruefkern = () => { try { return /pruefer-anhang\.js/.test(String(new Error().stack || "")); } catch { return false; } };

/** 2.28.124 (F): solange > 0, liest der Lesekern mit „Genau“ (eine schlecht gelesene Seite im automatischen Lauf einmal nachlesen). */
let genauEinmal = 0;
export async function mitGenau<T>(f: () => Promise<T>): Promise<T> { genauEinmal++; try { return await f(); } finally { genauEinmal--; } }
/** 0.4.55 (Hinweis Workflow PDF Pro/BLP 23.12.): fällt „Genau“ aus (Zeit abgelaufen, Worker-Fehler, zwei Fehler hintereinander), liest „Schnell“ bis zum
 *  Neustart – sonst wartet jede Seite wieder 120 s. Die gewählte Lesart bleibt gespeichert. `__genauAusfallAlt` (Probe) schaltet das ab. */
const probe = globalThis as { __genauAusfallAlt?: boolean; __paddleFrist?: number };
let genauFehler = 0, ausfall = "";
const ausfallHoerer = new Set<() => void>();
export const genauAusfall = () => ausfall;
export const genauAusfallAbo = (f: () => void) => { ausfallHoerer.add(f); return () => { ausfallHoerer.delete(f); }; };
function genauGescheitert(grund: string) {
  genauFehler++;
  if (ausfall || probe.__genauAusfallAlt || !(genauFehler >= 2 || /Zeit abgelaufen|Worker/i.test(grund))) return;
  ausfall = /Zeit abgelaufen/i.test(grund) ? "zu langsam oder hängen geblieben" : "nicht gestartet";
  ausfallHoerer.forEach((f) => f());
}
const paddleFrist = () => probe.__paddleFrist || 120000;
const genauDran = () => !ausfall && (genauEinmal > 0 || leserWahl() === "genau");
/** So viel länger darf eine Seite brauchen, solange „Genau“ sie zuerst versucht: sonst bricht die Uhr der App ab, bevor „Schnell“ einspringen kann. */
export const genauZuschlag = () => (genauDran() && !probe.__genauAusfallAlt ? paddleFrist() + 5000 : 0);
let bereit: Promise<void> | null = null;
/** Lädt seite-putzen.js und paddle-leser.js und bindet sie an – einmal je Seite, immer vor tesseract.min.js. Scheitert das Laden,
 *  liest Tesseract wie bisher (die App bleibt bedienbar). */
export function lesekernAnbinden(skript: (rel: string) => Promise<void>): Promise<void> {
  if (bereit) return bereit;
  bereit = (async () => {
    try { await skript("lesekern/seite-putzen.js"); } catch { return; }
    await skript("lesekern/paddle-leser.js").catch(() => undefined);
    const K = welt.WFPSeitePutzen; if (!K) return;
    lesekernStand.fassung = K.FASSUNG;
    K.fensterAnbinden(window, {
      an: putzenAn,
      leser: () => (genauDran() ? "paddle" : "tesseract"), paddleFrist: paddleFrist(),
      paddle: () => welt.WFPPaddleLeser || null,
      auslassen: () => { const j = vomPruefkern(); if (j) lesekernStand.ausgelassen++; return j; },
      melde: (m: { leser?: string; ersatz?: string }) => {
        lesekernStand.geputzt++; lesekernStand.letzte = m;
        if (typeof (m as { ms?: number }).ms === "number") lesezeitMerken("putzen", (m as { ms: number }).ms); // 2.28.130: Putzen je Seite für den Lernbericht
        if (m.leser === "paddle") { lesekernStand.paddle++; genauFehler = 0; }
        if (m.ersatz) { lesekernStand.ersatz++; lesekernStand.ersatzGrund = m.ersatz; genauGescheitert(m.ersatz); }
      },
    });
  })();
  (globalThis as { __lesekern?: unknown }).__lesekern = lesekernStand; // für die Proben
  return bereit;
}
