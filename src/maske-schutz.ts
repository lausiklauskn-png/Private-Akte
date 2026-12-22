// Text für die Maske vorbereiten (22.12.2026): Schreibweisen prüfen, fremde Platzhalter entschärfen, auf Anweisungen prüfen. Seit Familienakte 2.28.136 lässt die Maske
// nur noch Platzhalter aus der mitgegebenen Zuordnung und Merker der Form ⟦F1⟧ stehen; die Maske des Datei-Organizers („Mit großer KI sortieren“) kennt das noch
// nicht und überspringt einen Text, der schon verdeckt aussieht – dafür `fremdeEntschaerfen` ohne Zuordnung und `PLATZHALTER_IM_TEXT`.
import { ebnen, fremdeEntschaerfen as fremdeImKlon, namenOhneAnrede } from "../klone/familienakte/lib/maske.ts";
import { istStopp } from "../klone/familienakte/lib/namensmuster.ts";

type Verdeckt = { text: string; map: Record<string, string>; leck: string | null };
/** Grund, wenn ein Text sich nicht einordnen lässt – steht an der Stelle der Angabe, die sich nicht verdecken ließ. */
export const PLATZHALTER_IM_TEXT = "Platzhalter ⟦…⟧ im Text";
const aus = () => Boolean((globalThis as { __maskeSchutzAlt?: boolean }).__maskeSchutzAlt); // nur Gegenprobe

/** Unsichtbares und Schreibweisen, an denen Maske und Prüfungen vorbeisehen (22.12.2026, Fund Private Brain, hier nachgemessen): „Test·feld“ mit weichem
 *  Trennzeichen und „DE89 37·04“ gingen lesbar hinaus, ohne Meldung. Erkannt und geprüft wird darum am geglätteten Text; was hinausgeht, siehe `fuerDieMaske`.
 *  Heraus: alles, was nicht zu sehen ist (weiche Trenner, Verbinder, Richtungs- und Steuerzeichen, Varianten); ein weicher Trenner am Zeilenende fügt das Wort
 *  zusammen. Gleich gemacht: Leerzeichen jeder Breite, feste Bindestriche, Striche zwischen Ziffern („0171–5550123“), zerlegte Umlaute, Ligaturen, breite Ziffern und Buchstaben.
 *  Verbinder zwischen arabischen Buchstaben bleiben, sie gehören dort zur Schrift. */
export const glaetten = (text: string): string => aus() || (globalThis as { __glattAlt?: boolean }).__glattAlt ? text : grenzenZeigen(text)
  .replace(/\u00ad[\p{Zs}\t]*\r?\n[\p{Zs}\t]*(?=[\p{Ll}\d])/gu, "").replace(/\r\n?|[\u000b\u000c\u0085\u2028\u2029]/g, "\n")
  .replace(/[\p{Default_Ignorable_Code_Point}\p{Cf}\u0000-\u0008\u000e-\u001f\u007f-\u0084\u0086-\u009f]/gu, (z, i: number, ganz: string) => (z === "\u200c" || z === "\u200d") && ARABISCH.test(ganz[i - 1] || "") && ARABISCH.test(ganz[i + 1] || "") ? z : "")
  .replace(/\p{Zs}/gu, " ").replace(/[\u2010-\u2012\u2212\ufe63\uff0d]|(?<=\d ?)[\u2013-\u2015\ufe58](?= ?\d)/gu, "-").replace(/[\ufb00-\ufb06\uff01-\uff5e\u{1d400}-\u{1d7ff}]/gu, (z) => z.normalize("NFKC")).normalize("NFC");
const ARABISCH = /\p{Script=Arabic}/u;
/** Steht zwischen zwei Wörtern NUR ein unsichtbares Zeichen („Mara\u200bTestfeld“, „Testfeld\u00adProbewald“, „IBAN\u200bDE89“), klebten sie beim Herausnehmen zusammen, und keine
 *  Regel erkannte den Namen mehr (HS5 22.12.2026). Dort kommt ein Leerzeichen hin: klein → groß, klein → Ziffer, Ziffer → Wort, vor einer IBAN; in GROSSBUCHSTABEN nur, wenn
 *  links ein Vorname steht. „Winter\u00adreifen“, „Ma\u00adra“ und „DE89 37\u00ad04“ bleiben ein Wort. */
// Eine Kette wird nur an ihrem Anfang probiert: U+3164, U+115F u. a. sind unsichtbar UND Buchstabe, sonst begänne die Suche an jeder Stelle neu (10 000 Zeichen: 5 s, 0.9.61).
const EINS = "[\\p{Default_Ignorable_Code_Point}\\p{Cf}]", UNSICHTBAR = `${EINS}+`, GRENZE = new RegExp(`(?<=\\p{Ll})${UNSICHTBAR}(?=[\\p{Lu}\\d])|(?<=\\d)${UNSICHTBAR}(?=\\p{Lu}\\p{Ll})|(?<!${EINS}|\\s)${UNSICHTBAR}(?=[A-Z]{2}\\d{2}(?!\\d))`, "gu");
/** Weiches Trennzeichen zwischen zwei Namen ohne Vornamen links („Testfeld\u00adProbewald“): dort ist es der Bindestrich eines Doppelnamens. */
const WEICH = /(?<![\p{L}\p{N}])(\p{Lu}\p{Ll}{2,})\u00ad(\p{Lu}\p{Ll}{2,})(?![\p{L}\p{N}])/gu;
const GROSS = new RegExp(`(?<![\\p{L}\\p{N}])(\\p{Lu}{3,})${UNSICHTBAR}(\\p{Lu}{3,})(?![\\p{L}\\p{N}])`, "gu"), titel = (w: string) => w[0] + w.slice(1).toLocaleLowerCase("de");
export const grenzenZeigen = (text: string): string => (globalThis as { __grenzenAlt?: boolean }).__grenzenAlt ? text
  : text.replace(WEICH, (z, a: string, b: string) => namenOhneAnrede(`${a} ${b}`).length ? `${a} ${b}` : `${a}-${b}`).replace(GRENZE, " ").replace(GROSS, (z, a: string, b: string) => namenOhneAnrede(`${titel(a)} ${titel(b)}`).length ? `${a} ${b}` : z);
/** Seit Familienakte 2.28.136 (e86aa65) glättet die Maske selbst, nur für die Erkennung: der übrige Text und die Zuordnung behalten ihre Zeichen, der Rückweg ergibt
 *  Byte für Byte den Ausgangstext. Sieht sie dabei weniger als die Hülle (Gedankenstrich U+2014 zwischen Ziffern …), bekommt sie weiter den geglätteten Text. */
export const fuerDieMaske = (text: string): string => { const t = grenzenZeigen(text), g = glaetten(text); return g === t || (!(globalThis as { __originalAus?: boolean }).__originalAus && ebnen(g) === ebnen(t)) ? t : g; };
/** Zu „Mara Müller-Lüdtke“ auch „Müller“ und „Lüdtke“: die Maske verdeckt Teile eines Namens nur an Leerzeichen, ein halber Doppelname allein blieb stehen. */
export const mitDoppelnamen = (personen: string[]): string[] => (globalThis as { __bekanntAlt?: boolean }).__bekanntAlt ? personen
  : [...new Set([...personen, ...personen.flatMap((n) => [...n.matchAll(/(?<![\p{L}-])\p{Lu}[\p{L}']*(?:-\p{Lu}[\p{L}']*)+(?![\p{L}-])/gu)].flatMap((m) => /\d/.test(n) ? [] : m[0].split("-"))).filter((x) => x.length >= 3)])];
/** Teile der Doppelnamen, die die Maske in diesem Auftrag selbst gefunden hat („Frau Mara Müller-Lüdtke“): steht danach nur „Lüdtke zahlt morgen“, blieb das lesbar
 *  (Messung des Datei-Organizers an 2.28.136, HS5 22.12.2026). Gewöhnliche Wörter („Winter“) nicht. */
export const gefundeneTeile = (map: Record<string, string>): string[] => (globalThis as { __teileAlt?: boolean }).__teileAlt ? []
  : [...new Set(Object.entries(map).filter(([k, w]) => /^⟦(?:NAME|PERSON|ICH|FAMILIE|KONTAKT)-\d+⟧$/.test(k) && w.includes("-")).flatMap(([, w]) => mitDoppelnamen([glaetten(w).replace(/[\u2013\u2014]/g, "-")]).slice(1)))].filter((w) => !istStopp(w) && !ALLTAG.test(w));
const ALLTAG = /^(?:winter|sommer|herbst|frühling|morgen|abend|sonntag|montag|samstag|freitag|kaiser|könig|klein|groß|lang|kurz|alt|neu)$/i;
/** Doppelnamen im Text, von denen die Maske sonst nur den bekannten Teil ersetzt („⟦NAME-1⟧-Krautwald“). Sie gehen ganz als „verdecken“ mit. */
export function ganzeAngaben(text: string, personen: string[]): string[] {
  if ((globalThis as { __ganzAlt?: boolean }).__ganzAlt) return []; // Schalter: Gegenprobe
  const teile = new Set(personen.flatMap((n) => /[@\d]/.test(n) ? [] : n.toLocaleLowerCase("de").split(/[\s,-]+/)).filter((x) => x.length >= 3));
  return [...new Set((text.match(/(?<![\p{L}\d@.-])\p{Lu}[\p{L}']*(?:-\p{Lu}[\p{L}']*)+(?![\p{L}\d@])/gu) || []).filter((w) => w.toLocaleLowerCase("de").split("-").some((x) => teile.has(x))))];
}
/** E-Mail-Adressen vor der Maske ganz durch ihren Platzhalter ersetzen: die Maske nahm zuerst den bekannten Namen darin („⟦NAME-1⟧@example.test“). `bleibt`: Freigegebenes. */
export function mailsVerdecken(text: string, map: Record<string, string>, bleibt: string[] = []): { text: string; map: Record<string, string> } {
  if ((globalThis as { __ganzAlt?: boolean }).__ganzAlt) return { text, map };
  const neu = { ...map }, frei = new Set(bleibt.map((x) => x.trim().toLowerCase()));
  const adresse = (m: string) => {
    if (frei.has(m.toLowerCase())) return m;
    let k = Object.keys(neu).find((x) => neu[x].toLowerCase() === m.toLowerCase()); if (k) return k;
    let n = 1; while (`⟦MAIL-${n}⟧` in neu) n++; k = `⟦MAIL-${n}⟧`; neu[k] = m; return k;
  };
  // Erst die Stücke heraus, in denen eine Adresse stehen kann: über den ganzen Text gesucht, begänne das Muster in einer langen Buchstabenkette an jeder Stelle neu
  const t = text.replace(/[\p{L}\d._%+@-]+/gu, (z) => /@[\p{L}\d-]+\.[\p{L}\d.-]*\p{L}{2}/u.test(z) ? z.replace(/[\p{L}\d][\p{L}\d._%+-]*@[\p{L}\d-]+(?:\.[\p{L}\d-]+)*\.\p{L}{2,}/gu, adresse) : z);
  return { text: t, map: neu };
}
/** Dasselbe für die Namen und Stellen, nach denen gesucht wird. */
export const profilGlaetten = <T extends object>(profil: T): T => Object.fromEntries(Object.entries(profil).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => typeof x === "string" ? glaetten(x) : x) : v])) as T;

/** Fremde Platzhalter und Kopfzeilen lesbar lassen, aber ohne die Klammern, an denen die Maske sie erkennt. */
export const fremdeEntschaerfen = (text: string): string => aus() ? text : text.replace(/⟦/g, "[").replace(/⟧/g, "]");

/** Legt den Schutz um ein Tor (Co-Pilot, „Stapel prüfen“): erst die Schreibweise (`fuerDieMaske`), dann nur Platzhalter aus der eigenen Zuordnung stehen lassen – alles andere in ⟦…⟧ ist
 *  gewöhnlicher Text aus dem Dokument. Merker der Hülle (Firmen, Freigaben) kommen erst danach hinein und haben die Form ⟦F1⟧, die einzige, die die Maske stehen lässt. */
export function torSichern<T extends { verdecken: (text: string, map: Record<string, string>) => Verdeckt }>(tor: T, frei: string[] = []): T {
  return { ...tor, verdecken(text: string, map: Record<string, string>) {
    if (aus()) return tor.verdecken(text, map);
    // Fremde Platzhalter müssen vor den Merkern der Hülle weg; `fremdeImKlon` ebnet den ganzen Text, darum nur, wenn welche dastehen
    const t = /[⟦⟧]|\[\[/.test(glaetten(text)) ? fremdeImKlon(glaetten(text), map).text : fuerDieMaske(text);
    const g = mailsVerdecken(t, map, frei), r = tor.verdecken(g.text, g.map);
    return r.leck ? { ...r, map } : r;
  } };
}
