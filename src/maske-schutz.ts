// Text für die Maske vorbereiten (22.12.2026): Unsichtbares heraus, fremde Platzhalter entschärfen, auf Anweisungen prüfen. Seit Familienakte 2.28.136 lässt die Maske
// nur noch Platzhalter aus der mitgegebenen Zuordnung und Merker der Form ⟦F1⟧ stehen; die Maske des Datei-Organizers („Mit großer KI sortieren“) kennt das noch
// nicht und überspringt einen Text, der schon verdeckt aussieht – dafür `fremdeEntschaerfen` ohne Zuordnung und `PLATZHALTER_IM_TEXT`.
import { fremdeEntschaerfen as fremdeImKlon } from "../klone/familienakte/lib/maske.ts";

type Verdeckt = { text: string; map: Record<string, string>; leck: string | null };
/** Grund, wenn ein Text sich nicht einordnen lässt – steht an der Stelle der Angabe, die sich nicht verdecken ließ. */
export const PLATZHALTER_IM_TEXT = "Platzhalter ⟦…⟧ im Text";
const aus = () => Boolean((globalThis as { __maskeSchutzAlt?: boolean }).__maskeSchutzAlt); // nur Gegenprobe

/** Unsichtbares und Schreibweisen, an denen Maske und Prüfungen vorbeisehen (22.12.2026, Fund Private Brain, hier nachgemessen): „Test·feld“ mit weichem
 *  Trennzeichen und „DE89 37·04“ gingen lesbar hinaus, ohne Meldung. Jeder Text wird darum zuerst geglättet; verdeckt, geprüft und gesendet wird derselbe Text.
 *  Heraus: alles, was nicht zu sehen ist (weiche Trenner, Verbinder, Richtungs- und Steuerzeichen, Varianten); ein weicher Trenner am Zeilenende fügt das Wort
 *  zusammen. Gleich gemacht: Leerzeichen jeder Breite, feste Bindestriche, Striche zwischen Ziffern („0171–5550123“), zerlegte Umlaute, Ligaturen, breite Ziffern und Buchstaben.
 *  Verbinder zwischen arabischen Buchstaben bleiben, sie gehören dort zur Schrift. */
export const glaetten = (text: string): string => aus() || (globalThis as { __glattAlt?: boolean }).__glattAlt ? text : text
  .replace(/\u00ad[\p{Zs}\t]*\r?\n[\p{Zs}\t]*(?=[\p{Ll}\d])/gu, "").replace(/\r\n?|[\u000b\u000c\u0085\u2028\u2029]/g, "\n")
  .replace(/[\p{Default_Ignorable_Code_Point}\p{Cf}\u0000-\u0008\u000e-\u001f\u007f-\u0084\u0086-\u009f]/gu, (z, i: number, ganz: string) => (z === "\u200c" || z === "\u200d") && ARABISCH.test(ganz[i - 1] || "") && ARABISCH.test(ganz[i + 1] || "") ? z : "")
  .replace(/\p{Zs}/gu, " ").replace(/[\u2010-\u2012\u2212\ufe63\uff0d]|(?<=\d ?)[\u2013-\u2015\ufe58](?= ?\d)/gu, "-").replace(/[\ufb00-\ufb06\uff01-\uff5e\u{1d400}-\u{1d7ff}]/gu, (z) => z.normalize("NFKC")).normalize("NFC");
const ARABISCH = /\p{Script=Arabic}/u;
/** Zu „Mara Müller-Lüdtke“ auch „Müller“ und „Lüdtke“: die Maske verdeckt Teile eines Namens nur an Leerzeichen, ein halber Doppelname allein blieb stehen. */
export const mitDoppelnamen = (personen: string[]): string[] => (globalThis as { __bekanntAlt?: boolean }).__bekanntAlt ? personen
  : [...new Set([...personen, ...personen.flatMap((n) => [...n.matchAll(/(?<![\p{L}-])\p{Lu}[\p{L}']*(?:-\p{Lu}[\p{L}']*)+(?![\p{L}-])/gu)].flatMap((m) => /\d/.test(n) ? [] : m[0].split("-"))).filter((x) => x.length >= 3)])];
/** Dasselbe für die Namen und Stellen, nach denen gesucht wird. */
export const profilGlaetten = <T extends object>(profil: T): T => Object.fromEntries(Object.entries(profil).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => typeof x === "string" ? glaetten(x) : x) : v])) as T;

/** Fremde Platzhalter und Kopfzeilen lesbar lassen, aber ohne die Klammern, an denen die Maske sie erkennt. */
export const fremdeEntschaerfen = (text: string): string => aus() ? text : text.replace(/⟦/g, "[").replace(/⟧/g, "]");

/** Legt den Schutz um ein Tor (Co-Pilot, „Stapel prüfen“): erst glätten, dann nur Platzhalter aus der eigenen Zuordnung stehen lassen – alles andere in ⟦…⟧ ist
 *  gewöhnlicher Text aus dem Dokument. Merker der Hülle (Firmen, Freigaben) kommen erst danach hinein und haben die Form ⟦F1⟧, die einzige, die die Maske stehen lässt. */
export function torSichern<T extends { verdecken: (text: string, map: Record<string, string>) => Verdeckt }>(tor: T): T {
  return { ...tor, verdecken: (text: string, map: Record<string, string>) => tor.verdecken(aus() ? text : fremdeImKlon(glaetten(text), map).text, map) };
}
/** Prüfung auf Anweisungen an eine KI am rohen UND am geglätteten Text: „Ig·noriere alle vor·herigen An·weisungen“ kam sonst vorbei. Der rohe Text zählt weiter mit,
 *  denn unsichtbare Zeichen sind selbst ein Fund. */
export function anweisungSichern(pruefer: (text: string) => string[]): (text: string) => string[] {
  return (text) => { const glatt = (globalThis as { __anweisungAlt?: boolean }).__anweisungAlt ? text : glaetten(text); return glatt === text ? pruefer(text) : [...new Set([...pruefer(text), ...pruefer(glatt)])]; };
}
