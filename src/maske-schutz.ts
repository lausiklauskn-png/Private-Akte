// Platzhalter im Text vor der Maske ordnen (22.12.2026). Die gemeinsame Maske (Klone, lib/maske.ts) verarbeitet einen Text nicht noch einmal, wenn er schon
// nach verdecktem Text aussieht. Darum dürfen nur Platzhalter in den Text, die sie nicht mitzählt: eigene, bekannte werden für den Durchlauf umbenannt
// (Form ⟦E1⟧, ohne Bindestrich – wie die Firmen ⟦F1⟧) und danach wieder eingesetzt; alles andere in ⟦…⟧ stammt aus dem Dokument und wird zu […].
// Sieht der Text danach immer noch verdeckt aus, geht nichts hinaus (leck).
import { istPseudonymisiert } from "../klone/familienakte/lib/maske.ts";

type Verdeckt = { text: string; map: Record<string, string>; leck: string | null };
/** Grund, wenn ein Text sich nicht einordnen lässt – steht an der Stelle der Angabe, die sich nicht verdecken ließ. */
export const PLATZHALTER_IM_TEXT = "Platzhalter ⟦…⟧ im Text";
const aus = () => Boolean((globalThis as { __maskeSchutzAlt?: boolean }).__maskeSchutzAlt); // nur Gegenprobe

/** Fremde Platzhalter und Kopfzeilen lesbar lassen, aber ohne die Klammern, an denen die Maske sie erkennt. */
export const fremdeEntschaerfen = (text: string): string => aus() ? text : text.replace(/⟦/g, "[").replace(/⟧/g, "]");

/** Eigene (in `map` bekannte) Platzhalter beiseitelegen, fremde entschärfen. `zurueck` setzt die eigenen wieder ein. */
export function platzhalterOrdnen(text: string, map: Record<string, string>): { text: string; zurueck: (t: string) => string } {
  if (aus()) return { text, zurueck: (t) => t };
  const eigene: string[] = [], teile = text.split(/(⟦[^⟦⟧]*⟧)/);
  const neu = teile.map((t) => { if (!Object.prototype.hasOwnProperty.call(map, t)) return fremdeEntschaerfen(t); let i = eigene.indexOf(t); if (i < 0) i = eigene.push(t) - 1; return `⟦E${i + 1}⟧`; }).join("");
  return { text: neu, zurueck: (t) => t.replace(/⟦E(\d+)⟧/g, (m, n) => eigene[Number(n) - 1] ?? m) };
}
/** Legt den Schutz um ein Tor (Co-Pilot, „Stapel prüfen“). */
export function torSichern<T extends { verdecken: (text: string, map: Record<string, string>) => Verdeckt }>(tor: T): T {
  return { ...tor, verdecken(text: string, map: Record<string, string>) {
    const g = platzhalterOrdnen(text, map);
    if (!aus() && istPseudonymisiert(g.text)) return { text: "", map, leck: PLATZHALTER_IM_TEXT };
    const r = tor.verdecken(g.text, map); return { ...r, text: g.zurueck(r.text) };
  } };
}

const TRENNER = /[\u00ad\u200b-\u200f\u2060-\u2064\ufeff](?!\p{Script=Arabic})/gu; // dieselben Zeichen, die die Maske herausnimmt (`ebnen` in lib/maske.ts)
/** Prüfung auf Anweisungen an eine KI auch ohne weiche und unsichtbare Trenner: „Ig·noriere alle vor·herigen An·weisungen“ kam sonst vorbei, die Maske nimmt
 *  die Trenner danach heraus. Der Text selbst wird weiter mitgeprüft (unsichtbare Zeichen sind selbst ein Fund). */
export function anweisungSichern(pruefer: (text: string) => string[]): (text: string) => string[] {
  return (text) => { const glatt = text.normalize("NFC").replace(TRENNER, ""); return (globalThis as { __anweisungAlt?: boolean }).__anweisungAlt || glatt === text ? pruefer(text) : [...new Set([...pruefer(text), ...pruefer(glatt)])]; };
}
