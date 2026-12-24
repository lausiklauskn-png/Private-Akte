// Namen in der Oberfläche. Das Schema selbst steht im Kern (lib/namen.ts, 0.4.59) – hier nur dein Name aus der Akte, die Anzeige getrennter Briefe
// („… – Brief 3 von 12.pdf“ heißt in den Listen nach seinen Feldern) und der Hinweis mit dem Dateinamen.
import { briefDatum, nameAusFeldern } from "../lib/namen.ts";
import type { Datei, Wert } from "../lib/typen.ts";
import { rahmen } from "./rahmen.ts";
export { absenderKurz, briefDatum } from "../lib/namen.ts";

/** 2.28.124 (HS5, FA #412): Name und Namensteile des Handy-Besitzers aus der Akte (DO_RAHMEN.ich), wenn es sie gibt – nie als Absender im Namen. */
function ichNamen(): string[] | undefined { try { const i = rahmen()?.ich?.(); return i?.name ? [i.name, ...(i.teile || [])] : undefined; } catch { return undefined; } }
/** 0.4.61 (Klaus 24.12.: „.pdf“ stand mal im Titel, mal nicht): in der Oberfläche stehen Namen einheitlich ohne Endung. Nur bekannte Dokument-Endungen fallen weg –
 *  „Rechnung.pdf.exe“ zeigt, was es ist, und „… Co. KG“ verliert nichts. Gespeichert und im Index bleibt der ganze Name; der Hinweis der Zeile nennt den Dateinamen. */
const ENDUNG = /(?<=[^\s.])\.(?:pdf|jpe?g|png|heic|heif|webp|gif|bmp|tiff?|docx?|xlsx?|pptx?|odt|ods|odp|rtf|txt|csv|html?|eml|msg)$/i;
export const ohneEndung = (name: string): string => name.replace(ENDUNG, "");
export const mitDokumentEndung = (name: string): boolean => ENDUNG.test(name);
/** Der Name aus den Feldern der Datei, ohne Endung (0.4.59: nie mehr aus dem Vorgang oder anderem Text). */
export const namensVorschlag = (d: Datei): string => nameAusFeldern(d, ichNamen());

/** 0.4.44 Punkt 9 (HS4/Klaus 16.12.): in den Listen steht statt „Stapel – Brief 3 von 12.pdf“ der Name aus den Feldern, sobald die Siebe
 *  ihn kennen; der Dateiname bleibt im Hinweis der Zeile. Selbst umbenannte Dateien und alles ohne „Brief k von n“ behalten ihren Namen. */
export const AUTO_BRIEF = /Brief \d+ von \d+/;
/** 2.28.124 (HS5/Klaus 17.12.: „Brief 14 von 15.pdf“, obwohl die KI Art, Absender und Datum genannt hatte): KI-Vorschläge zählen wie stufe ≥ 3 –
 *  übernommene (Quelle „ki“/„du“) und, an der Plan-Zeile der KI-Karte, angezeigte (`vorschlag`). Vor dem 3. Sieb gilt nur, was sicher ist (kein Raten). */
export function listenName(d: Datei, vorschlag?: { art?: string; absender?: string; datum?: string }): string {
  if (!AUTO_BRIEF.test(d.name) || d.titelVonHand) return d.name;
  const f = d.felder, vonKi = (w?: Wert) => !!w && (w.quelle === "ki" || w.quelle === "du"), frueh = d.stufe < 3;
  if (frueh && !vorschlag && !vonKi(f.schriftstueck) && !vonKi(f.absender)) return d.name;
  const nimm = (w?: Wert) => (w && (!frueh || vonKi(w) || w.sicher) ? w : undefined), ki = (wert?: string): Wert | undefined => (wert ? { wert, sicher: true, grund: "", quelle: "ki" } : undefined);
  const g = { ...d, felder: { ...f, schriftstueck: ki(vorschlag?.art) || nimm(f.schriftstueck), absender: ki(vorschlag?.absender) || nimm(f.absender), datum: ki(vorschlag?.datum) || (briefDatum(d) ? nimm(f.datum) : undefined) } };
  const n = namensVorschlag(g); return / · /.test(n) ? n : d.name;
}

/** 2.28.124: Hinweis an der Listenzeile – der Name und, wenn anders, der Dateiname (alter Name „… – Brief k von n.pdf“ bleibt so auffindbar). */
export function nameHinweis(d: Datei): string {
  const datei = d.pfad.split(" › ").pop()!.split("/").pop() || d.name;
  return datei !== d.name ? `${d.name} · Datei: ${datei}` : d.name;
}
