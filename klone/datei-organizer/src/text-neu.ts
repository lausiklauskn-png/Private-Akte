/**
 * 0.4.45 Punkt 7 Teil 2 (HS4/Klaus 17.12.2026): erkannten Text verbessern.
 *  · „Nochmal genau lesen“ – ein Brief mit „Seite n schlecht gelesen“ wird mit der Texterkennung „Genau“ neu gelesen (Lese-Dienste des Pakets,
 *    dieselben wie im automatischen Lauf), danach neu gesiebt; was du bestätigt hast, bleibt.
 *  · „Text bearbeiten“ – du berichtigst den erkannten Text; jedes ersetzte Wort wird ein Lernpaar (nur auf dem Gerät), das die Texterkennung
 *    beim nächsten Lesen von selbst anwendet (Paket: `lernpaareAnwenden`, `DiensteOptionen.lernpaare`).
 */
import type { Datei, FeldName, Lernregel } from "../lib/typen.ts";
import { siebe } from "../lib/siebe.ts";
import { lehrAnwenden } from "../lib/lehrmodell.ts";
import { lernpaarMerken, lernpaarTaugt, teilPruefen, teilText, type Lernpaar, type StapelAnalyse } from "../stapel-werkzeug/kern/index.ts";

// ---------- Lernpaare (nur auf dem Gerät) ----------
export const LERNPAARE = "do-lernpaare-v1";
export function lernpaareLesen(): Lernpaar[] {
  try { const x = JSON.parse(localStorage.getItem(LERNPAARE) || "[]"); return Array.isArray(x) ? x.filter((p) => p && typeof p.alt === "string" && typeof p.neu === "string") : []; } catch { return []; }
}
function lernpaareSchreiben(l: Lernpaar[]) { try { localStorage.setItem(LERNPAARE, JSON.stringify(l)); } catch { /* nur diese Sitzung */ } }

const RAND = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;
/** Ersetzte Wörter zwischen altem und neuem Text: Zeile für Zeile; innerhalb einer Zeile gleich viele Wörter → die verschiedenen Stellen.
 *  Eingefügte/gelöschte Zeilen oder Wörter werden kein Paar (nur echte Berichtigung eines Worts). */
export function ersetzteWoerter(alt: string, neu: string): Array<{ alt: string; neu: string }> {
  const za = alt.split("\n"), zn = neu.split("\n"), aus: Array<{ alt: string; neu: string }> = [];
  if (za.length !== zn.length) return aus;
  za.forEach((a, i) => {
    if (a === zn[i]) return;
    const wa = a.split(/\s+/).filter(Boolean), wn = zn[i].split(/\s+/).filter(Boolean);
    if (wa.length !== wn.length) return;
    wa.forEach((w, k) => { const x = w.replace(RAND, ""), y = wn[k].replace(RAND, ""); if (x && y && lernpaarTaugt(x, y)) aus.push({ alt: x, neu: y }); });
  });
  return aus;
}
/** Paare aus einer Berichtigung merken; gibt die Zahl der neu gemerkten Wörter zurück. */
export function lernpaareAusBerichtigung(alt: string, neu: string): number {
  const p = ersetzteWoerter(alt, neu); if (!p.length) return 0;
  let l = lernpaareLesen(); for (const x of p) l = lernpaarMerken(l, x.alt, x.neu); lernpaareSchreiben(l);
  return p.length;
}

// ---------- Neu sieben mit neuem Text ----------
/** Neuer Text für eine Datei: Felder neu aus den Sieben (bis zur Stufe der Liste); was du bestätigt hast (`bestaetigt`), bleibt stehen. */
export function mitNeuemText(d: Datei, text: string, stufe: number, regeln: Lernregel[], lehr: Parameters<typeof lehrAnwenden>[1]): Datei {
  const behalten = Object.fromEntries(Object.entries(d.felder).filter(([k]) => k !== "nummern" && d.bestaetigt?.[k as FeldName])) as Datei["felder"];
  let n: Datei = { ...d, volltext: text, kopfText: text.slice(0, 1500), textQuelle: "ocr", textGrund: undefined, stufe: 1, felder: behalten };
  for (let s = 2; s <= Math.max(stufe, d.stufe); s++) n = lehrAnwenden(siebe(n, s, regeln), lehr);
  return n;
}

/** „Seite n schlecht gelesen“ ersetzen, übrige Gründe (z. B. „passt evtl. zu Brief k“) bleiben. */
export const SCHLECHT = /schlecht gelesen/;
export const gruendeNeu = (alt: string[], schlecht: string[]) => [...alt.filter((g) => !SCHLECHT.test(g)), ...schlecht];

// ---------- „Nochmal genau lesen“ ----------
type Dienste = {
  stapelVergessen: (f: File) => Promise<void>;
  stapelLesen: (f: File, cb?: (t: string, s?: { seite?: number; n?: number }) => void) => Promise<StapelAnalyse>;
};
type Lesart = { lesen: () => "genau" | "schnell"; waehlen: (w: "genau" | "schnell") => void };
/** Liest die Datei mit „Genau“ neu (gemerkte Seiten vorher vergessen) und stellt die Wahl danach zurück. */
export async function genauLesen(datei: File, dienste: Dienste, lesart: Lesart, fortschritt?: (seite: number, n: number) => void): Promise<{ text: string; schlecht: string[]; seiten: number }> {
  const vorher = lesart.lesen();
  lesart.waehlen("genau");
  // Eigener Schlüssel je Lesen: die Lese-Dienste halten eine gelesene Datei (Name|Größe) im Speicher, `stapelVergessen` leert nur den
  // Gerätespeicher – mit demselben Namen käme die alte, schlecht gelesene Fassung zurück.
  const kopie = new File([datei], `${datei.name} · genau ${Date.now()}`, { type: datei.type || "application/pdf" });
  try {
    const a = await dienste.stapelLesen(kopie, (_t, s) => { if (s?.seite && s.n) fortschritt?.(s.seite, s.n); });
    const alle = a.seiten.map((_, i) => i);
    return { text: teilText(a, alle), schlecht: teilPruefen(a, alle).filter((g) => SCHLECHT.test(g)), seiten: alle.length };
  } finally {
    if (vorher !== "genau") lesart.waehlen(vorher);
    void dienste.stapelVergessen(kopie);
  }
}
