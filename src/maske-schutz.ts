// Text für die Maske vorbereiten (22.12.2026): Schreibweisen prüfen, fremde Platzhalter entschärfen, auf Anweisungen prüfen. Seit Familienakte 2.28.136 lässt die Maske
// nur noch Platzhalter aus der mitgegebenen Zuordnung und Merker der Form ⟦F1⟧ stehen; die Maske des Datei-Organizers („Mit großer KI sortieren“) kennt das noch
// nicht und überspringt einen Text, der schon verdeckt aussieht – dafür `fremdeEntschaerfen` ohne Zuordnung und `PLATZHALTER_IM_TEXT`.
import { ebnen, feldWerte, fremdeEntschaerfen as fremdeImKlon, istFormwort, namenOhneAnrede } from "../klone/familienakte/lib/maske.ts";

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
export const grenzenZeigen = (text: string): string => langeWoerter((globalThis as { __grenzenAlt?: boolean }).__grenzenAlt ? text
  : text.replace(WEICH, (z, a: string, b: string) => namenOhneAnrede(`${a} ${b}`).length ? `${a} ${b}` : `${a}-${b}`).replace(GRENZE, " ").replace(GROSS, (z, a: string, b: string) => namenOhneAnrede(`${titel(a)} ${titel(b)}`).length ? `${a} ${b}` : z));
/** „Ab-Ab-Ab-…“: im Straßenmuster der Maske (Familienakte, behoben dort mit 2.28.138; Fund des Datei-Organizers, HS5 22.12.2026) verdoppelt jeder groß beginnende Teil die Rechenzeit,
 *  26 Teile hielten die App an. Nach zwölf Teilen kommt darum ein Zeilenwechsel – so lange Namen, Straßen oder Kennungen gibt es nicht. */
function langeWoerter(text: string): string {
  if ((globalThis as { __langeWoerterAlt?: boolean }).__langeWoerterAlt) return text;
  return text.replace(/[\p{L}\p{M}\d.'\-\u2010-\u2015\u2212\ufe58\ufe63\uff0d]+/gu, (wort) => { let n = 0; return wort.length < 26 ? wort : wort.replace(/[-\u2010-\u2015\u2212\ufe58\ufe63\uff0d]+/g, (strich, ort: number) => ++n >= 12 && /^\p{Lu}/u.test(wort.slice(ort + strich.length, ort + strich.length + 2)) ? (n = 0, strich + "\n") : strich); });
}
/** Seit Familienakte 2.28.136 (e86aa65) glättet die Maske selbst, nur für die Erkennung: der übrige Text und die Zuordnung behalten ihre Zeichen, der Rückweg ergibt
 *  Byte für Byte den Ausgangstext. Sieht sie dabei weniger als die Hülle (Gedankenstrich U+2014 zwischen Ziffern …), bekommt sie weiter den geglätteten Text. */
export const fuerDieMaske = (text: string): string => { const t = grenzenZeigen(text), g = glaetten(text); return g === t || (!(globalThis as { __originalAus?: boolean }).__originalAus && ebnen(g) === ebnen(t)) ? t : g; };
/** Zu „Mara Müller-Lüdtke“ auch „Müller“ und „Lüdtke“: die Maske verdeckt Teile eines Namens nur an Leerzeichen, ein halber Doppelname allein blieb stehen. */
export const mitDoppelnamen = (personen: string[]): string[] => (globalThis as { __bekanntAlt?: boolean }).__bekanntAlt ? personen
  : [...new Set([...personen, ...personen.flatMap((n) => [...n.matchAll(/(?<![\p{L}-])\p{Lu}[\p{L}']*(?:-\p{Lu}[\p{L}']*)+(?![\p{L}-])/gu)].flatMap((m) => /\d/.test(n) ? [] : m[0].split("-"))).filter((x) => x.length >= 3)])];
/** Nachname in GROSSBUCHSTABEN hinter Anrede und Vorname („Frau Mara TESTFELD“, „Herrn Jonas MÜLLER-LÜDTKE“): die Masken nahmen nur den Vornamen (Fund hier 22.12.2026, auch in 0.9.62) */
const GROSSNAME = /(?<!\p{L})(?:Frau|Herrn?|Fr\.|Hr\.|FRAU|HERRN?)[ \t]{1,3}(?:(?:Dr|Prof|Dipl|Ing|med|jur|rer|nat|phil)\.[ -]?){0,4}(?:\p{Lu}\p{Ll}+(?:-\p{Lu}\p{Ll}+)?[ \t]{1,3}|\p{Lu}\.[ \t]?|(?:von|van|zu|de|der|den)[ \t]){0,4}(\p{Lu}{3,30}(?:-\p{Lu}{2,30}){0,2})(?![\p{L}\d-])/gu;
/** Name hinter einer Beschriftung mit Doppelpunkt, egal wo sie steht (Fund Familienbüro über HS5 22.12.2026, auch in 0.9.63): die Maske kennt „Name:“ nur am Zeilenanfang, darum blieb
 *  „Bitte prüfen. Name: Jorin Mooskamp“, „- Name: …“, „Absender: …“ lesbar. Was dahinter steht, beurteilt die Regel des Klons (`feldWerte`: Firmen, Beschriftungen, „wie oben“ sind keine Namen);
 *  hinter Feldern, in denen auch eine Firma stehen kann, gelten nur zwei bis vier Wörter und die strengere Regel ohne Doppelpunkt. Klein Geschriebenes nur hinter „Name:“. */
const FELD_NAME = "(?:(?:Vor|Nach|Zu|Familien|Geburts|Ruf)-?(?:,| und| u\\.|/| /) ?)?(?:Vor|Nach|Zu|Familien|Geburts|Ruf|Mädchen)?name(?:[ ](?:des|der|meines|meiner|Ihres|Ihrer)[ ](?:Kind(?:e?s)?|Patient(?:en|in)|Mieters?|Mieterin|Kund(?:en|in)|Versicherten|Vaters?|Mutter|Sohne?s|Tochter|Schülers?|Schülerin|Ehe(?:partner(?:s|in)?|manne?s|frau)|Antragstellers?|Antragstellerin|Kontoinhabers?|Kontoinhaberin|Person|Verstorbenen|Halters?|Halterin|Fahrers?|Fahrerin))?";
const FELD_PERSON = "(?:versicherte |betreute |verstorbene |zuständige )?Person|Absender(?:in)?|Empfänger(?:in)?|Von|An|Mitarbeiter(?:in)?|Bearbeiter(?:in)?|Sachbearbeiter(?:in)?|Ansprechpartner(?:in)?|Unterschrift|Unterzeichner(?:in)?|Gezeichnet|Zahler(?:in)?|Zahlungspflichtige[r]?|Fahrer(?:in)?|(?:Fahrzeug)?Halter(?:in)?|Schüler(?:in)?|Kind|Vater|Mutter|Sohn|Tochter|Ehemann|Ehefrau|Ehepartner(?:in)?|Patient(?:in)?|Kund(?:e|in)|Mieter(?:in)?|Vermieter(?:in)?|Käufer(?:in)?|Verkäufer(?:in)?|Eigentümer(?:in)?|Versicherte[r]?|Versicherungsnehmer(?:in)?|Kontoinhaber(?:in)?|Karteninhaber(?:in)?|Antragsteller(?:in)?|Arbeitnehmer(?:in)?|Auftraggeber(?:in)?|Teilnehmer(?:in)?|Mitglied|Zeug(?:e|in)|Erb(?:e|in)|Betreuer(?:in)?|Lehrer(?:in)?|(?:Haus|Zahn)?(?:arzt|ärztin)|Kontakt|Besteller(?:in)?|Reisende[r]?|Gast";
const FELD_RE = new RegExp(`(?<![\\p{L}\\p{N}-])(?:(${FELD_NAME})|${FELD_PERSON})[ \\t]{0,4}:[ \\t]{0,20}(?:\\n[ \\t]{0,20})?(?=\\p{L})`, "giu");
const F_WORT = "(?:(?:\\p{Lu}|Dr|Prof|Dipl|Ing)\\.|\\p{Lu}[\\p{L}'’]*(?:-\\p{Lu}[\\p{L}'’]*)*)", F_ZUSATZ = "(?:(?:von|van|vom|zu|zur|de|der|den|dem|del|la|al|el|bin)[ \\t]+){0,3}", F_ENDE = "(?![\\p{L}\\p{N}@-]|[ \\t]*:)";
const F_WERT = new RegExp(`^(?:${F_WORT},[ \\t]?${F_WORT}|${F_WORT}(?:[ \\t]+${F_ZUSATZ}${F_WORT}){0,3})${F_ENDE}`, "u"), F_KLEIN = /^\p{Ll}[\p{Ll}'’-]{2,}(?:[ \t]+\p{Ll}[\p{Ll}'’-]{2,}){1,2}(?=[ \t]*(?:$|[\n,;.()|]))/u;
/** Einrichtungen und Gruppen, die der Klon nicht als Firma kennt („Absender: Kita Sonnenschein“, „An: Alle Mieter“) */
const F_STELLE = /^(?:Kita|Kindergarten|Kindertagesstätte|Hort|\p{L}*[Ss]chule|Gymnasium|Universität|Praxis|Klinik(?:um)?|Hotel|Restaurant|Verein|Team|Alle|Allen|Firma|Fa\.|Familie|Agentur|Studio|(?:\p{L}+-)?Service)(?!\p{L})/u;
const F_KEIN_NAME = /(?<!\p{L})(?:siehe|oben|unten|wie|nicht|kein|keine|noch|bitte|bekannt|unbekannt|angeben|eintragen|ausfüllen|fehlt|leer|offen|ist|war|wird|wurde|steht|und|oder|der|die|das|den|dem|des|ein|eine|einen|mein|meine|dein|deine|ihr|ihre|sein|seine|auf|aus|bei|für|mit|nach|von|vom|vor|zum|zur|gleich|gleiche|gleicher|auch|nur|sehr|hier|dort|anlage|seite|laut|gemäß|lesbar|unleserlich|anonym|entfällt|geändert|ändern|falsch|richtig|geschrieben|vorhanden)(?!\p{L})/iu;
export function feldNamen(text: string): string[] {
  if ((globalThis as { __feldNamenAlt?: boolean }).__feldNamenAlt) return []; // Schalter: Gegenprobe
  const out = new Set<string>(), gilt = (feld: string, wert: string) => feldWerte(feld + wert).some((x) => x.art === "NAME" && x.wert === wert);
  const streng = (w: string) => !F_STELLE.test(w) && gilt("Name: ", w) && gilt("Arbeitnehmer ", w.replace(/(?:[ ](?:von|van|vom|zu|zur|de|der|den|dem|del|la|al|el|bin)(?=[ ])|[ ]\p{Lu}\.(?=[ ]))/gu, "").split(" ").slice(0, 3).join(" "));
  for (const m of text.matchAll(FELD_RE)) {
    const rest = text.slice(m.index + m[0].length, m.index + m[0].length + 140), w = F_WERT.exec(rest)?.[0].replace(/[ \t]+/g, " ");
    if (w) { const teile = w.split(" "); if (!m[1] && /[ ](?:GmbH|gGmbH|mbH|AG|KG|KGaA|UG|SE|OHG|GbR|PartG)(?!\p{L})/u.test(w)) continue; // „Von: Jorin Mooskamp Rechnung …“: was hinten nicht zum Namen gehört, fällt Wort für Wort weg
      for (let n = teile.length; n >= (m[1] ? 1 : 2); n--) { const x = teile.slice(0, n).join(" "); if (/^\p{Lu}\.[ ]/u.test(x) || m[1] && n === teile.length ? gilt("Name: ", x) : streng(x)) { out.add(x); break; } } }
    else if (m[1]) { const k = F_KLEIN.exec(rest)?.[0].replace(/[ \t]+/g, " "); if (k && !F_KEIN_NAME.test(k)) out.add(k); }
  }
  if (out.size) for (const x of feldWerte(text)) out.delete(x.wert); // sieht der Klon das Feld selbst, bleibt es bei seinem Ergebnis
  return [...out];
}
/** Dateinamen: „Brief_Frau_Mara_Testfeld.docx“, „Testfeld-Mara.pdf“, „Tel_04321_987654.pdf“. An Unterstrichen erkennt die Maske keine Wörter, Namen und Rufnummern blieben lesbar
 *  (Hinweis FB über HS5, hier nachgestellt 23.12.2026, auch in 0.9.63). Fällt weg, wenn die Masken der Familienakte (2.28.139) und des Datei-Organizers es selbst können. Gesucht wird im Namen mit Leerzeichen, verdeckt werden die Stellen, wie sie dastehen. */
const DATEI_ENDE = /\.(?:pdf|docx?|odt|rtf|txt|xlsx?|ods|csv|pptx?|jpe?g|png|webp|tiff?|heic|eml|msg|html?|zip)$/i, DATEI_ANREDE = /(?<!\p{L})(?:frau|herrn?|fr|hr|familie|fam|eheleute|dr|prof)[ ]+((?:\p{L}[\p{L}'-]+[ ]?){1,3})/giu;
export function dateiNamen(text: string): string[] {
  if ((globalThis as { __dateiNamenAlt?: boolean }).__dateiNamenAlt) return []; // Schalter: Gegenprobe
  const aus = new Set<string>();
  for (const roh of text.match(/[\p{L}\p{N}\p{M}_.()+-]+/gu) || []) {
    const wort = roh.replace(/[.()+-]+$/, ""), stamm = wort.replace(DATEI_ENDE, ""); if (wort.length > 300 || (stamm === wort ? !/[\p{L}\p{N}]_+[\p{L}\p{N}]/u.test(wort) : !/[_-]/.test(stamm))) continue;
    const teile = stamm.split(/[_]/.test(stamm) ? /[_.()+]+/ : /-+/).filter(Boolean), kein = (x: string) => istFormwort(x) || DATEI_WORT.test(x), satz = teile.map((w) => /^\p{Ll}/u.test(w) ? w[0].toLocaleUpperCase("de") + w.slice(1) : w).join(" "), w = satz.split(" "), funde = new Set<string>(namenOhneAnrede(satz).map((n) => { const l = n.split(" "); while (l.length > 2 && kein(l[l.length - 1])) l.pop(); return l.join(" "); }));
    for (let i = 0; i + 1 < w.length; i++) if (!kein(w[i]) && !kein(w[i + 1]) && ![...funde].some((n) => n.includes(w[i])) && namenOhneAnrede(`${w[i + 1]} ${w[i]}`).some((n) => n.includes(w[i]) && n.includes(w[i + 1]))) funde.add(`${w[i]} ${w[i + 1]}`); // Nachname zuerst
    for (const m of satz.matchAll(DATEI_ANREDE)) { const l = m[1].trim().split(" "), ende = l.findIndex(kein); const n = (ende < 0 ? l : l.slice(0, ende)).join(" "); if (n.length > 2) funde.add(n); }
    for (const n of [...telefonFunde(satz), ...[...satz.matchAll(/(?<!\p{L})(?:tel(?:efon)?|mobil|handy|fax)[ ]+(\d[\d ]{5,16}\d)/giu)].map((m) => m[1])]) funde.add(n);
    for (const n of funde) { const m = new RegExp(n.split(" ").map((x) => x.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("[ _.()+-]+"), "iu").exec(wort); if (m) { aus.add(m[0]); if (/\p{L}/u.test(n) && text.includes(n)) aus.add(n); } }
  }
  return [...aus];
}
/** Was in Dateinamen hinter einem Namen steht und keiner ist. */
const DATEI_WORT = /^(?:\p{L}*(?:vertrag|rechnung|bescheid|schreiben|antrag|auszug|zeugnis|nachweis)|brief|k\u00fcndigung|kopie|scan|original|entwurf|fassung|seite|anlage|januar|februar|m\u00e4rz|april|mai|juni|juli|august|september|oktober|november|dezember|neu|alt|final|unterschrieben)$/iu;
/** Doppelnamen im Text, von denen die Maske sonst nur den bekannten Teil ersetzt („⟦NAME-1⟧-Krautwald“). Sie gehen ganz als „verdecken“ mit. */
export function ganzeAngaben(text: string, personen: string[]): string[] {
  if ((globalThis as { __ganzAlt?: boolean }).__ganzAlt) return []; // Schalter: Gegenprobe
  const gross = (globalThis as { __grossnameAlt?: boolean }).__grossnameAlt ? [] : [...text.matchAll(GROSSNAME)].flatMap((m) => [m[1], ...m[1].split("-").slice(m[1].includes("-") ? 0 : 1).filter((x) => x.length >= 3).map(titel)]); // Schalter: Gegenprobe
  const feld = feldNamen(text), teile = new Set([...personen, ...feld].flatMap((n) => /[@\d]/.test(n) ? [] : n.toLocaleLowerCase("de").split(/[\s,-]+/)).filter((x) => x.length >= 3));
  return [...new Set([...gross, ...feld, ...dateiNamen(text), ...(text.match(/(?<![\p{L}\d@.-])\p{Lu}[\p{L}']*(?:-\p{Lu}[\p{L}']*)+(?![\p{L}\d@])/gu) || []).filter((w) => w.toLocaleLowerCase("de").split("-").some((x) => teile.has(x)))])];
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
/** Straßen, die die Maske der Familienakte (Stand 2.28.137) mitten im Satz stehen ließ (Fund hier 22.12.2026, auch in 0.9.60/0.9.61): „Karl-Marx-Straße 5“, „Alte Straße 5“,
 *  „Platz der Republik 1“, „Lerchenstieg 14“. Sie kannte das Straßenwort nur klein am Ende des letzten Worts. Nur mit Hausnummer; Zahlen mit Einheit („Weg 5 km“) nicht. Fällt weg, wenn
 *  der Klon es kann. Jedes Muster setzt nur an einem Wortanfang an, mit fester Höchstzahl an Teilen. */
/** Hinter dem Komma ohne Leerzeichen steht keine Kommazahl, sondern die Wohnung oder die Postleitzahl: „Lindenweg 17,2. OG“, „Alte Straße 5,24103 Kiel“ (Familienakte 2.28.137 ließ die Straße dann stehen) */
const S_WOHNUNG = "(?:\\d{1,2}[ \\t]?\\.?[ \\t]?(?:OG|UG|DG|EG|HH|VH|Whg|WE|Zi|[Oo]bergeschoss|[Gg]eschoss|[Dd]achgeschoss|[Ss]tock(?:werk)?|[Ee]tage|[Tt]reppen?|[Zz]immer|[Ww]ohnung|[Aa]ufgang|[Ee]ingang|[Ll]inks|[Rr]echts)(?!\\p{L})|\\d{5}[ \\t]+\\p{Lu})";
const S_ZAHL = `[ \\t]{0,2}[1-9]\\d{0,2}(?:[ \\t]?[a-ln-zA-LN-Z](?![\\p{L}\\p{N}.]))?(?:[ \\t]?[-–/][ \\t]?[1-9]\\d{0,2}[a-zA-Z]?)?(?![\\p{L}\\p{N}]|[.,:](?!${S_WOHNUNG})\\d|[ \\t]*(?:%|€|Euro|EUR|Uhr|Prozent|Stück|km|m|Meter|Minuten|Stunden|Tage|Wochen|Monate|Jahre)(?![\\p{L}]))`;
const S_WORT = "(?:[Ss]tra(?:ß|ss)e|[Ss]tr\\.?|[Ww]eg|[Aa]llee|[Pp]latz|[Gg]asse|[Rr]ing|[Dd]amm|[Uu]fer|[Cc]haussee|[Ss]tieg|[Ss]teig|[Pp]fad|[Hh]of|[Mm]arkt|[Bb]erg|[Ff]eld|[Gg]arten|[Pp]ark|[Pp]romenade|[Bb]rücke|[Gg]raben|[Ww]all|[Tt]wiete|[Rr]edder|[Kk]amp|[Ss]tiege|[Ss]iedlung)";
const S_ALLEIN = "(?:Stra(?:ß|ss)e|Str\\.?|Weg|Allee|Platz|Gasse|Ring|Damm|Ufer|Chaussee|Promenade|Wall|Graben|Stieg|Steig|Pfad|Twiete)"; // steht für sich: „Alte Straße“, „Neuer Wall“
const S_ANFANG = "(?<![\\p{L}\\p{N}-])", S_TRENN = "-(?:[ \\t]{0,3}\\r?\\n[ \\t]{0,3})?"; // auch „Karl-Marx-⏎Straße 5“
/** Wörter, die vor „Platz 3“ oder „Weg 5“ stehen, ohne dass es eine Straße ist */
const S_KEIN_NAME = "(?!(?:Der|Die|Das|Den|Dem|Des|Ein|Eine|Einen|Einem|Einer|Kein|Keine|Auf|In|Im|Am|An|Um|Zu|Zum|Zur|Von|Vom|Bei|Beim|Mit|Für|Und|Oder|Nach|Dies(?:e[rsmn]?)?|Jede[rsmn]?|Ihre?|Unsere?|Meine?|Deine?|Seine?|Welche[rs]?|Erste[rs]?|Zweite[rs]?|Dritte[rs]?|Letzte[rs]?|Nächste[rs]?|Tabelle|Reihe|Seite|Spalte|Zeile|Anlage|Abschnitt|Punkt|Anschrift|Adresse|Stra(?:ß|ss)e)[ ])";
/** Am Wort hängende Endungen, die die Maske der Familienakte nicht kennt (Prüftexte des Datei-Organizers), und gewöhnliche Wörter, die so enden */
const S_ENDE = "(?:stieg|steig|pfad|hof|promenade|twiete|redder|kamp|stiege|siedlung|markt|graben|wall|winkel|berg|brücke|wiese|wiesen)";
const S_KEINE = "(?!(?:(?:An|Ab|Auf|Aus|Ein|Um|Zu|Über|Wieder)stieg|\\p{L}{2,15}(?:an|ab|auf|aus|ein|um)stieg|(?:Bahn|Bürger|Geh)steig|(?:Bahn|Fried|Innen|Bau|Hinter|Gerichts|Schul|Pausen|Betriebs|Bauern|Reiter|Wert(?:stoff)?|Recycling)hof|(?:Super|Bau|Arbeits|Aktien|Floh|Wochen|Weihnachts|Getränke|Verbraucher|Fach|Elektro|Garten|Finanz|Kapital|Wohnungs|Immobilien|Jahr|Bio|Drogerie)markt|(?:Erd|Schutz)wall|(?:Lehr|Datei|Such)pfad|(?:Blick|Neigungs|Kurs)winkel|(?:Zahn|Kronen|Reste)brücke)(?!\\p{L}))";
/** Vor dem Bindestrich steht kein Name, sondern eine Art: „Zahlungs-Weg 3“, „VIP-Platz 3“ */
const S_ZUSATZ = "(?:\\p{L}{0,20}(?:ungs|eits|ions|täts|dienst|schul|rechts|rufs)|VIP|X|Kfz|KFZ|Pkw|PKW|Lkw|LKW|SB)";
const STRASSEN = new RegExp([
  `${S_ANFANG}(?!${S_ZUSATZ}-${S_WORT}[ \\t]?\\d)\\p{L}[\\p{L}.'’]{0,30}${S_TRENN}(?:[\\p{L}.'’]{1,30}${S_TRENN}){0,8}${S_WORT}${S_ZAHL}`, // Karl-Marx-Straße 5, St.-Johannes-Str. 4 – nicht „Zahlungs-Weg 3“
  `${S_ANFANG}${S_KEIN_NAME}\\p{Lu}[\\p{L}.'’-]{1,30}(?:[ ](?:von|van|vom|zu|zum|zur|de|der|den|dem|\\p{Lu}[\\p{L}.'’-]{1,30})){0,3}[ ]${S_ALLEIN}${S_ZAHL}`, // Alte Straße 5, Karl von Ossietzky Straße 5
  `${S_ANFANG}(?:(?:Am|An der|An den|Auf dem|Auf der|Im|In der|Zum|Zur)[ ])?${S_KEIN_NAME}\\p{Lu}\\p{Ll}{2,20}e[rnms]?[ ](?:Markt|Hof|Berg|Feld|Garten|Kamp|Park|Brücke)${S_ZAHL}`, // Am Alten Markt 7, Rotes Feld 3
  `${S_ANFANG}(?:Stra(?:ß|ss)e|Str\\.|Platz|Allee|Weg|Ring|Ufer|Gasse|Brücke|Promenade)[ ](?:der|des|dem|den|am|an der|im|in der|zum|zur|von|vom)[ ](?:\\d{1,2}\\.[ ])?\\p{Lu}[\\p{L}-]{1,30}(?:[ ]\\p{Lu}[\\p{L}-]{1,30}){0,2}${S_ZAHL}`, // Straße des 17. Juni 5
  `${S_ANFANG}${S_KEINE}(?:\\p{Lu}\\p{Ll}{2,20}${S_ENDE}|\\p{Lu}{3,20}${S_ENDE.toUpperCase()})${S_ZAHL}`, // Lerchenstieg 14, Kornmarkt 7, MÜHLGRABEN 12
  `${S_ANFANG}\\p{Lu}(?:\\p{Ll}{1,30}|\\p{Lu}{1,30})(?:[Ss][Tt][Rr](?:[Aa](?:ß|[Ss][Ss])[Ee])?\\.?|[Ww][Ee][Gg]|[Aa][Ll][Ll][Ee][Ee]|[Pp][Ll][Aa][Tt][Zz]|[Gg][Aa][Ss][Ss][Ee]|[Rr][Ii][Nn][Gg]|[Dd][Aa][Mm][Mm]|[Uu][Ff][Ee][Rr])[ \\t]{0,2}[1-9]\\d{0,2}[ \\t]?[a-zA-Z]?(?=[.,:]${S_WOHNUNG})`, // Lindenweg 17,2. OG
].join("|"), "gu");
/** Die Straßen im Text, dazu ihr Name ohne Nummer („… Die Karl-Marx-Straße ist gesperrt“): wer als Anschrift dasteht, bleibt es auch ohne Hausnummer. */
export const strassenFunde = (text: string): string[] => (globalThis as { __strassenAlt?: boolean }).__strassenAlt ? []
  : [...new Set((text.match(STRASSEN) || []).flatMap((x) => { const s = x.trim(); return [s, s.replace(/[ \t]*[1-9]\d{0,2}(?:[ \t]?[a-zA-Z])?(?:[ \t]?[-–/][ \t]?\d{1,3}[a-zA-Z]?)?$/, "")]; }))].filter((x) => x.length > 5);
/** Dieselben Wörter für die Maske des Organizers, die sie seit 0.4.53 als Straße nimmt: sie bleiben beim Sortieren lesbar. */
const S_ART = new RegExp(`${S_ANFANG}${S_ZUSATZ}-${S_WORT}[ \\t]?\\d{1,3}(?![\\p{L}\\p{N}])`, "gu");
export const keineStrassen = (text: string): string[] => [...new Set((text.match(S_ART) || []).flatMap((x) => [x, x.replace(/[ \t]?\d+$/, "")]))];
/** Angaben, die eine Maske stehen ließ, durch ihren Platzhalter ersetzen (wie die Mail-Adressen). `bleibt`: Freigegebenes. */
export function resteVerdecken(text: string, map: Record<string, string>, bleibt: string[], funde: Array<{ type: string; value: string }>): { text: string; map: Record<string, string> } {
  const frei = bleibt.map((x) => x.trim().toLowerCase()).filter(Boolean), neu = { ...map }; let t = text;
  for (const { type, value: s } of [...funde].sort((a, b) => b.value.length - a.value.length)) { if (!t.includes(s) || frei.some((f) => f.includes(s.toLowerCase()))) continue;
    let k = Object.keys(neu).find((x) => neu[x] === s); if (!k) { let n = 1; while (`⟦${type}-${n}⟧` in neu) n++; k = `⟦${type}-${n}⟧`; neu[k] = s; }
    t = t.split(s).join(k); }
  return { text: t, map: neu };
}
/** Hat eine Maske den vorderen Teil einer Straße schon als Namen genommen („⟦PERSON-1⟧ Straße 5“, „Karl-Marx-⏎⟦ADRESSE-1⟧“), bekommt auch der Rest einen Platzhalter. */
const STRASSEN_REST = new RegExp(`(?<=⟧[ -])${S_ALLEIN}${S_ZAHL}|${S_ANFANG}\\p{L}[\\p{L}.'’-]{1,60}-(?=\\s{0,3}⟦ADRESSE-\\d+⟧)`, "gu");
export function strassenRest(text: string, map: Record<string, string>): { text: string; map: Record<string, string> } {
  if ((globalThis as { __strassenAlt?: boolean }).__strassenAlt) return { text, map };
  const neu = { ...map }; let n = 1;
  return { text: text.replace(STRASSEN_REST, (s) => { let k = Object.keys(neu).find((x) => neu[x] === s); if (!k) { while (`⟦ADRESSE-${n}⟧` in neu) n++; k = `⟦ADRESSE-${n}⟧`; neu[k] = s; } return k; }), map: neu };
}
export const strassenVerdecken = (text: string, map: Record<string, string>, bleibt: string[] = []) => resteVerdecken(text, map, bleibt, rohFunde(text, strassenFunde).map((value) => ({ type: "ADRESSE", value })));
/** Rufnummern ohne „Tel.“ davor, die die Masken stehen ließen (Fund HS-WPP über HS5 22.12.2026, hier an 0.9.62 nachgemessen): „+49 (0) 4321 987654“, „0049 (0) 171 …“, „+49 (4321) …“,
 *  „04321 / 98 76 54“, „(0 43 21) 98 76 54“. Je Ziffer ein Schritt mit fester Höchstzahl. „00…“ und „0…/“ nie hinter einer Ziffer: „DE89 3704 0044 0532 …“ ist eine IBAN. */
/** Davor darf eine kurze Zahl für sich, eine Uhrzeit oder ein Datum stehen („am 03.01.2027 04321 / 98 76 54“, „Nr. 5 0049 (0) 171 …“, 0.9.64; bis 0.9.63 blieben solche Nummern lesbar). */
const T_VOR = "(?:(?<![\\p{L}\\p{N}]|\\d[ \\t\\u00a0./,:-]{1,2})\\d{1,2}\\.?|(?<![\\p{L}\\p{N}])\\d{1,2}[:.]\\d{2}|(?<![\\p{L}\\p{N}])\\d{1,2}\\.[ ]?\\d{1,2}\\.[ ]?(?:\\d{4}|\\d{2})|(?<!\\d)\\d{4}[-/]\\d{2}(?:[-/]\\d{2})?|(?<!\\d)\\d{2}-\\d{2}-\\d{4}|\\d,)[ \\t\\u00a0]{1,2}";
const T_TRENN = "(?:[ \\t\\u00a0]?(?:[-–/][ \\t\\u00a0]?)?)", T_ENDE = "(?<![ \\t\\u00a0]\\d)(?![\\p{L}\\p{N}]|[.,:]\\d)", T_FREI = `(?<![\\p{L}\\p{N}])(?:(?<!\\d[ \\t\\u00a0./,-]{1,2})|(?<=${T_VOR}))`, T_KLAMMER = "\\(\\d(?:[ ]?\\d){0,6}\\)";
const TELEFONE = new RegExp([
  `(?:(?<![\\p{N}+])\\(?\\+[1-9]\\d{0,2}|${T_FREI}\\(?00(?:[34]\\d|[2-9]\\d{1,2}(?=[ \\t\\u00a0(/-])))\\)?${T_TRENN}(?:${T_KLAMMER}${T_TRENN})?\\d(?:(?!(?<=\\d{5})[ ]?/[ ]?0[ ]?\\d)${T_TRENN}\\d){4,13}${T_ENDE}`, // hinter „+49 4321 555111/0171 …“ beginnt eine zweite Nummer. +49 (0) 4321 987654, 0049 4321 …, (+49) 4321 …
  `(?<!\\p{N})\\(0(?:[ ]?\\d){1,6}\\)${T_TRENN}\\d(?:${T_TRENN}\\d){2,11}${T_ENDE}`, // (04321) 987654, (0 43 21) 98 76 54
  `${T_FREI}0(?:[ ]?\\d){2,6}[ ]?/[ ]?\\d(?:[ \\t\\u00a0]?(?:[-–][ \\t\\u00a0]?)?\\d){3,11}${T_ENDE}(?!/\\d)`, // 04321 / 98 76 54
  `${T_FREI}(?:0[1-9]\\d{1,3}\\.\\d{4,}|0[1-9]\\d{1,3}(?:\\.\\d{2,}){2,4}|\\+[1-9]\\d{0,2}(?:\\.\\d{2,}){2,5})(?![\\p{L}\\p{N}]|[.,:]\\d)`, // 04321.987654, +49.4321.987654
].join("|"), "gu");
/** Am Satzende übersah die Maske eine Rufnummer ohne Stichwort hinter Komma, Strich oder Ziffer („Anna, 0171 9876543. Danke.“, „- 04321 987654.“; auch in 0.9.64 lesbar). Mindestens neun Ziffern wie dort. */
const T_ALLEIN = "(?<![\\p{L}\\p{N}]|\\d[ \\t\\u00a0./,:-]{1,2})\\d{3,5}", T_PUNKT = "(?=[.!?…]{1,4}(?!\\d))";
/** Klebt die Nummer ohne Leerzeichen an etwas („melden,0431 2345678“, „Handy-0171 …“, „Nr. 4711,04321 …“, „03.01.2027/0171 …“, „Fax04321 …“), zählt ihre eigene Gestalt: Handynummer, Vorwahl mit
 *  abgesetztem Rest oder 00 mit Land. Nach „Ziffer + Leerzeichen“ nicht (Gruppen von IBAN und Karte), nach „RE-“, „KD-“ nicht. (Funde Familienbüro, HS-WPP und Private Brain über HS5 23.12.2026) */
const T_WORT = "[Tt][Ee][Ll](?:[Ee][Ff][Oo][Nn])?|[Ff][Aa][Xx]|[Mm][Oo][Bb][Ii][Ll]|[Hh][Aa][Nn][Dd][Yy]|[Rr][Uu][Ff]";
const T_GESTALT = `(?:(?<![\\p{L}\\p{N}]|\\d[ \\t\\u00a0]{1,2}|(?<!\\p{L})\\p{Lu}{1,2}[-–/])|(?<=(?<!\\p{L})(?:${T_WORT})))(?:01[5-7](?:${T_TRENN}\\d){7,9}`
  + `|(?=0(?:[ /–-]{0,3}\\d){8})0[ ]?[2-9](?:[ ]?\\d){1,3}(?:[ ]?[-–/][ ]?(?:\\d(?:[ ]?\\d){3}(?![-–/ ]?\\d)|\\d(?:[ ]?\\d){4,9})|[ ]\\d(?:[ -]?\\d){3,9})|00(?:[34]\\d|[2-9]\\d{1,2}(?=[ /-]))[ /-]?[1-9](?:${T_TRENN}\\d){6,11})${T_ENDE}`;
const SATZENDE = new RegExp([
  `(?:${T_FREI}|(?<=\\d[ ]?/[ ]))(?<!\\p{Lu}[-–])0[1-9](?:${T_TRENN}\\d){7,13}${T_PUNKT}`, // „RE-0123 456789.“ ist eine Rechnungsnummer
  `(?<=${T_ALLEIN}\\.?[ \\t\\u00a0]{1,2})(?:00[1-9]\\d{0,2}[ /-]?[1-9]|0[1-9])\\d{0,4}[ ]?[-/]?[ ]?\\d{5,9}${T_PUNKT}`, // „Raum 312 0171 9876543.“, „3. Januar 2027 04321 987654.“; Vierergruppen (Karte, IBAN) nicht
  T_GESTALT,
].join("|"), "gu");
/** Beträge und Messwerte („+12 000 000 Euro“) und Aktenzeichen mit Jahr („0123/2026“) sind keine Rufnummern. */
const T_KEINE = /^[ \t\u00a0]*(?:€|%|(?:Euro|EUR|kWh|km|kg|m³|m²|Stück)(?!\p{L}))/u;
/** „0049 (0) 171 5550123 40 EUR“: die letzte Zahl gehört zum Betrag, die Rufnummer davor bleibt eine (0.9.64; bis 0.9.63 blieb sie dann ganz stehen). „+12 000 000 000 Euro“ ist keine. Beginnt sie mit 0 oder hat sie Klammer oder Schrägstrich, ist sie auch ohne Zahl davor kein Betrag („(04321) 987654 €“). */
const T_VOR_BETRAG = (n: string): string => { const v = n.replace(/[ \t\u00a0]\d{1,3}$/, ""); return v === n ? (/^\(?(?:0\d|\+[1-9]\d{0,2}\)?[ \u00a0-]?\()|\//.test(n) ? n : "") : /^\+?\d{1,3}(?:[ \u00a0]\d{3})+$/.test(v) ? "" : v; };
export const telefonFunde = (text: string): string[] => (globalThis as { __telefonAlt?: boolean }).__telefonAlt ? []
  : [...new Set([...text.matchAll(TELEFONE), ...((globalThis as { __satzendeAlt?: boolean }).__satzendeAlt ? [] : text.matchAll(SATZENDE))].map((m) => T_KEINE.test(text.slice(m.index + m[0].length, m.index + m[0].length + 12)) ? T_VOR_BETRAG(m[0]) : m[0]).filter((n) => { const z = n.replace(/\D/g, "").length; return z >= 7 && z <= 17 && !/\/(?:19|20)\d\d$/.test(n); }))];
/** Die Hülle sucht im geglätteten Text und verdeckt die Stellen im Text mit seinen eigenen Zeichen: „Alte\u202fStraße\u20095“, „+49\u202f(0)…“, „987\u00ad654“ standen sonst da (0.9.63). */
const R_ZEICHEN = (c: string): string => c === " " ? "\\s" : c === "-" ? "[-\\u2010-\\u2015\\u2212\\ufe58\\ufe63\\uff0d]" : /\d/.test(c) ? `[${c}${String.fromCharCode(0xff10 + Number(c))}]` : c.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
export function rohFunde(text: string, suchen: (t: string) => string[]): string[] {
  const g = glaetten(text), l = suchen(g); if (g === text || (globalThis as { __rohAlt?: boolean }).__rohAlt) return g === text ? l : suchen(text);
  return [...new Set(l.flatMap((w) => text.match(new RegExp([...w].map(R_ZEICHEN).join(`${EINS}*`), "gu")) || []))];
}
export const telefonVerdecken = (text: string, map: Record<string, string>, bleibt: string[] = []) => resteVerdecken(text, map, bleibt, rohFunde(text, telefonFunde).map((value) => ({ type: "TELEFON", value })));
/** Dasselbe für die Namen und Stellen, nach denen gesucht wird. */
export const profilGlaetten = <T extends object>(profil: T): T => Object.fromEntries(Object.entries(profil).map(([k, v]) => [k, Array.isArray(v) ? kurzeWerte(v.map((x) => typeof x === "string" ? glaetten(x) : x), k === "personen") : v])) as T;
/** Aus einem sehr langen gespeicherten Wert (ab rund 30 000 Zeichen) baut die Maske einen Suchausdruck, den der Browser ablehnt – mit dem Wert in der Fehlermeldung (Fund HS-WPP, HS5
 *  22.12.2026). Was zu verdecken ist, geht darum in Stücken zu je höchstens 200 Zeichen hinein; was lesbar bleiben dürfte, fällt weg und wird dann eher verdeckt. */
export const kurzeWerte = <T>(werte: T[], verdecken: boolean): T[] => (globalThis as { __langeWerteAlt?: boolean }).__langeWerteAlt ? werte
  : werte.flatMap((w) => typeof w !== "string" || w.length <= 500 ? [w] : verdecken ? (w.match(/\S(?:.{0,198}\S)?(?=\s|$)|\S{1,200}/gsu) || []).filter((x) => x.length >= 3) as T[] : []);
/** Scheitert die Maske, geht nichts hinaus, und ihr eigener Fehlertext bleibt drin: er kann die Angabe enthalten, die zu verdecken war. Nie anzeigen, nie protokollieren. */
export const MASKE_FEHLER = "Die Maske konnte den Text nicht prüfen – es geht nichts hinaus.";
export function ohneMaskenFehler<R>(tun: () => R): R { try { return tun(); } catch (e) { if ((globalThis as { __maskenFehlerAlt?: boolean }).__maskenFehlerAlt) throw e; throw new Error(MASKE_FEHLER); } }

/** Fremde Platzhalter und Kopfzeilen lesbar lassen, aber ohne die Klammern, an denen die Maske sie erkennt. */
export const fremdeEntschaerfen = (text: string): string => aus() ? text : text.replace(/⟦/g, "[").replace(/⟧/g, "]");

/** Legt den Schutz um ein Tor (Co-Pilot, „Stapel prüfen“): erst die Schreibweise (`fuerDieMaske`), dann nur Platzhalter aus der eigenen Zuordnung stehen lassen – alles andere in ⟦…⟧ ist
 *  gewöhnlicher Text aus dem Dokument. Merker der Hülle (Firmen, Freigaben) kommen erst danach hinein und haben die Form ⟦F1⟧, die einzige, die die Maske stehen lässt. */
export function torSichern<T extends { verdecken: (text: string, map: Record<string, string>) => Verdeckt }>(tor: T, frei: string[] = []): T {
  // auch der Rückweg und die Prüfungen der Maske: ihr Fehlertext bleibt drin
  const sicher = Object.fromEntries(Object.entries(tor).map(([k, f]) => [k, typeof f === "function" ? (...a: unknown[]) => ohneMaskenFehler(() => (f as (...x: unknown[]) => unknown).apply(tor, a)) : f])) as T;
  return { ...sicher, verdecken: (text: string, map: Record<string, string>) => ohneMaskenFehler(() => {
    if (aus()) return tor.verdecken(text, map);
    // Fremde Platzhalter müssen vor den Merkern der Hülle weg; `fremdeImKlon` ebnet den ganzen Text, darum nur, wenn welche dastehen
    const t = /[⟦⟧]|\[\[/.test(glaetten(text)) ? fremdeImKlon(glaetten(text), map).text : fuerDieMaske(text);
    const eigene = (roh: string) => { const v = mailsVerdecken(roh, map, frei), n = telefonVerdecken(v.text, v.map, frei); return strassenVerdecken(n.text, n.map, frei); };
    let g = eigene(t); const glatt = glaetten(g.text), offen = glatt === g.text || (globalThis as { __rohAlt?: boolean }).__rohAlt ? [] : [...telefonFunde(glatt), ...strassenFunde(glatt)].filter((x) => !frei.some((f) => f.trim().toLowerCase().includes(x.toLowerCase())));
    if (offen.length) g = eigene(glaetten(t)); // eine Schreibweise, die sich nicht zurückführen lässt: dann geht der geglättete Text
    const r = tor.verdecken(g.text, g.map);
    return r.leck ? { ...r, map } : r;
  }) };
}
