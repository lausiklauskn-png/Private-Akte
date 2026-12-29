// Breite Ergänzung zur Maske – nur im Datei-Organizer (nicht gepinnt, gehört nicht zur Maske der Familienakte).
// Seit Familienakte 2.28.115 ist die Maske „eng“ (Klaus 01.12.2026): ein Name wird nur verdeckt, wenn die Akte ihn kennt oder er an
// einer Namensstelle steht (Anrede, Titel, Grußformel am Zeilenende, Empfängerzeile „An Vorname Nachname“, „Familie …“). Zwei
// großgeschriebene Wörter allein meldet sie nur noch als „möglich“. Die Akte hat ihr Profil (Personen der Akte) – der Organizer hat
// keins. Ohne diese Ergänzung gingen hier Namen lesbar an die KI, die bis 0.4.40 verdeckt waren („Mit freundlichen Grüßen Ole Brink,
// Hausverwaltung …“, „An: Mara Testfeld, Lindenweg 12“, „Vereinbarung zwischen Ole Brink und …“).
// Darum verdeckt der Organizer nach der Maske alles „Mögliche“ – so wie die Maske bis 0.4.40: das ganze Wortpaar wird ein Platzhalter
// ⟦NAME-n⟧ (kein Namensteil einzeln, kein Nachname allein – sonst würde „Beispielstadt“ verdeckt, nur weil „Lea Beispiel“ vorkommt).
// Was irgendwo mit Rechtsform steht („Stadtwerke Nordheim“ neben „Stadtwerke Nordheim GmbH“) und was bleiben soll, bleibt lesbar.
import { istPseudonymisiert, listeMitTrenner, maskieren, type MaskeProfil } from "./maske/maske.ts";
import { istStopp } from "./maske/namensmuster.ts";
import type { Pseudonymisierer } from "./maske/ki-auftrag.ts";
import { auftragMaskieren, freiVerdecken, type VerdeckterText, type Korrektur, type Stueck } from "./pseudo/auftrag.ts";

// 0.4.52 (HS5 22.12.2026, Datenschutz): die Maske erkennt nur gewöhnliche Zeichen. Geschützte und schmale Leerzeichen (Word und PDF setzen sie gern in Namen und
// Nummern) ließen Telefonnummer und Nachnamen lesbar, andere unsichtbare Zeichen und breite Ziffern jede Angabe. Darum wird jeder Text zuerst eingeebnet.
const ZIFFERN = [0x660, 0x6f0, 0x7c0, 0x966]; // Ziffernreihen anderer Schriften
/** Zahlengruppen einer IBAN oder Telefonnummer mit mehreren Leerzeichen, Tabulator oder (IBAN) Zeilenende dazwischen (Texterkennung, Tabellen) – nur dort, Spalten bleiben Spalten. */
const GRUPPEN = /(?<![\p{L}\p{N}])[A-Z]{2}\d{2}(?:[ \t]{0,4}[ \t\n][ \t]{0,4}[A-Z0-9]{4}){3,7}(?:[ \t]{0,4}[ \t\n][ \t]{0,4}\d{1,3}(?![\p{L}\p{N}]))?(?![\p{L}\p{N}])|(?<![\p{L}\p{N}.,])(?:\+\d{2}[ \t]{1,4}\d{2,5}|0\d{2,4})(?:[ \t]{1,4}\d{2,8}){1,4}(?![\p{L}\p{N}]|[.,]\d)/gu;
/** Eine Kette unsichtbarer Zeichen wird genau einmal angesehen (auch tausende: ein Muster mit Blick zurück hielt die App bei U+034F minutenlang an). */
const UNSICHTBARE_KETTE = /[\p{Default_Ignorable_Code_Point}\p{Cf}]+/gu;
function unsichtbarTrennt(kette: string, ab: number, text: string): string {
  const vor = text.slice(Math.max(0, ab - 2), ab), nach = text.slice(ab + kette.length, ab + kette.length + 120);
  const grenze = /[\p{Ll}\p{M}]$/u.test(vor) ? /^(?:\p{Lu}\p{M}*[\p{Ll}.]|\p{Nd}{2})/u.test(nach) : /\p{Nd}$/u.test(vor) && /^\p{Lu}\p{M}*\p{Ll}/u.test(nach);
  return grenze && !/^[^\s@]*@/.test(nach) ? " " : kette; // was hier bleibt, fällt gleich danach weg
}
export function ebnen(roh: string): string {
  return roh.replace(/\r\n?|[\u0085\u2028\u2029]/g, "\n")
    // Unsichtbares zwischen zwei Wörtern trennt sie („Mara<U+200B>Testfeld“, auch vor einer Nummer) – sonst kleben sie zusammen und keine Maske greift.
    // Innerhalb eines Worts fällt es weg („Winter<U+00AD>reifen“), in einer Mail-Adresse auch.
    .replace(UNSICHTBARE_KETTE, unsichtbarTrennt)
    // Trennung am Zeilenende: „Flieder-⏎weg“ → „Fliederweg“; „Haupt-⏎und Nebenkosten“ bleibt
    .replace(/\u00AD[ \t]*\n(?![ \t]*\p{Lu}\p{Ll})[ \t]*/gu, "").replace(/(?<=\p{L})[-\u2010\u2011][ \t]*\n[ \t]*(?=\p{Ll})(?!(?:und|oder|bzw|sowie|bis|noch)(?!\p{L}))/gu, "")
    .replace(/[\p{Default_Ignorable_Code_Point}\p{Cf}]/gu, "").normalize("NFC")
    .replace(/[\uFF01-\uFF5E\u{1D400}-\u{1D7FF}]/gu, (c) => c.normalize("NFKC"))
    .replace(/\p{Nd}/gu, (c) => { const n = c.codePointAt(0)!, ab = ZIFFERN.find((z) => n >= z && n < z + 10); return ab === undefined ? c : String(n - ab); })
    .replace(/[\p{Zs}]/gu, " ").replace(/[\u2010-\u2012\u2212\uFE63]/g, "-").replace(/(?<=\d)\u2013(?=\d)/g, "-") // der Gedankenstrich im Satz bleibt
    .replace(GRUPPEN, (m) => m.replace(/\s+/g, " "))
    // 0.4.54: „Ab-Ab-Ab-…“ – im Straßenmuster der gepinnten Maske verdoppelt jeder Teil die Rechenzeit (24 Teile 4 s, 50 Teile hängt; an die FA gemeldet). Nach zwölf
    // Teilen kommt darum ein Zeilenwechsel; so lange Namen, Straßen oder Kennungen gibt es nicht.
    // `(?<![\p{L}.])`: nur am Wortanfang beginnen, sonst rechnet es bei Buchstaben am Stück quadratisch.
    .replace(/(?<![\p{L}.])(?:\p{Lu}[\p{L}.]*(?:-+(?!\p{Lu})[\p{L}.]+)*-+){12}(?=\p{Lu})/gu, "$&\n");
}

// 0.4.51 (HS5 22.12.2026, Datenschutz): `maskieren` gibt einen Text UNVERÄNDERT und ohne Leck zurück, wenn er schon pseudonymisiert aussieht (Kopfzeile
// ⟦PSEUDONYMISIERT…⟧ oder mindestens drei ⟦WORT-n⟧). Steht so etwas in einem fremden Dokument oder in einer getippten Antwort, gingen Namen und IBAN im
// Klartext an die KI. Darum werden die Klammern vor der Maske entschärft: aus ⟦NAME-1⟧ wird [NAME-1]. Nur ⟦F3⟧ (firmenSchuetzen, reine Nummer) bleibt.
// `bekannt`: Platzhalter unserer eigenen Zuordnung (Antworten an die KI, Co-Pilot) – sie kommen danach wieder, der übrige Text wird normal verdeckt.
export const SCHON_PSEUDO = "Text sieht schon pseudonymisiert aus";
export function fremdeEntschaerfen(text: string, bekannt: Record<string, string> = {}): { text: string; zurueck: (t: string) => string } {
  const eigene: string[] = [];
  const aus = ebnen(text).replace(/⟦([^⟦⟧]*)⟧|[⟦⟧]/g, (m, innen?: string) => {
    if (innen === undefined) return m === "⟦" ? "[" : "]";
    if (/^F\d+$/.test(innen)) return m;
    if (Object.hasOwn(bekannt, m)) { let i = eigene.indexOf(m); if (i < 0) i = eigene.push(m) - 1; return `⟦P${i + 1}⟧`; }
    return `[${innen}]`;
  });
  return { text: aus, zurueck: (t) => (eigene.length ? t.replace(/⟦P(\d+)⟧/g, (m, n) => eigene[+n - 1] ?? m) : t) };
}

// Seit Maske @ FA e86aa65 (2.28.136) entschärft die Maske fremde Platzhalter selbst und behält nur, was in der mitgegebenen Zuordnung steht. Unsere Marken im Text
// (⟦Fn⟧ Firmen, ⟦Pn⟧ eigene Platzhalter, ⟦Tn⟧ Tabellenwerte) stehen darum für die Dauer der Maske mit einem Wert darin, der in keinem Text vorkommt.
const MARKE_RE = /^⟦[FPT]\d+⟧$/;
export const mitMarken = (text: string, map: Record<string, string>): Record<string, string> => ({ ...map, ...Object.fromEntries([...new Set(text.match(/⟦[FPT]\d+⟧/g) || [])].map((k) => [k, `\uE000${k.slice(1, -1)}\uE001`])) });
export const ohneMarken = (map: Record<string, string>): Record<string, string> => Object.fromEntries(Object.entries(map).filter(([k]) => !MARKE_RE.test(k)));

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// 0.4.45 (Klaus 17.12.2026, Lohnsteuerbescheinigung): Formular- und Fachwörter sind keine Namen. „Einbehaltene Lohnsteuer“, „Steuerklasse Faktor“,
// „Arbeitgeberanteil zur Rentenversicherung“ wurden als Wortpaar ⟦NAME-n⟧ verdeckt – die KI sah dann nicht, was für ein Schriftstück es ist.
// Ein „möglicher Name“ bleibt lesbar, wenn eines seiner Wörter ein Fachwort ist (Endung oder Anfang wie unten) oder ein kleingeschriebenes
// Füllwort enthält („zur“, „des“) – echte Personennamen haben beides nicht.
const FACH_ENDE = /(bereich|steuer|steuern|lohn|löhne|gehalt|zuschlag|freibetrag|freibeträge|klasse|faktor|versicherung|anteil|beitrag|beiträge|betrag|beträge|bescheinigung|merkmal|merkmale|nummer|summe|zeitraum|verhältnis|verhältnisses|abzug|abzüge|bezüge|rente|kasse|amt|geld|kosten|gebühr|gebühren|miete|zins|zinsen|prämie|leistung|leistungen|forderung|zahlung|einkommen|einkünfte|arbeitnehmer|arbeitnehmers|arbeitgeber|arbeitgebers|vertrag|bescheid|rechnung|abrechnung|mitteilung|nachweis|erklärung|zulage|pauschale|entgelt|vergütung|bonus|urlaub|stunden|monat|jahr|datum|tage)$/i;
const FACH_ANFANG = /^(einbehalten|gesamt|brutto|netto|steuer|lohn|kinder|kirchen|solidarit|sozial|renten|kranken|pflege|arbeitslos|arbeitgeber|arbeitnehmer|finanz|einkommen|umsatz|mehrwert)/i;
const ORTSTEIL = /^(mitte|nord|süd|ost|west|innenstadt|altstadt|neustadt|zentrum)$/i;
// Prüf-Sitzung 17.12. (Punkt 10): statt nur einer Wortliste auch Hauptwort-Endungen (-ung, -heit, -keit, -schaft, -tion …) und
// Stellen-Wörter (Jobcenter, Agentur, Gericht, …stadt) – sie sind keine Namen.
const NOMEN_ENDE = /(ung|ungen|heit|heiten|keit|keiten|schaft|schaften|tion|tionen|sion|ität|nis|nisse|tum|ment|ismus|enz|anz)$/i;
const STELLE = /(center|zentrum|agentur|behörde|gericht|kammer|verwaltung|werk|werke|bank|stadt|städte|dorf|hausen|heim|burg|kreis|land|bund)$/i;
// HS4 17.12. (G2): Gesundheitswörter und Titel sind keine Namen („Verordnung Physiotherapie“, „behandelnder Arzt …“, „Gemeinschaftspraxis Dres. …“)
const GESUND_WORT = /(arzt|ärztin|ärzte|praxis|therapie|therapeut|therapeutin|logie|medizin|gymnastik|klinik|klinikum|apotheke|ambulanz|chirurgie|diagnostik|pflege|attest)$/i;
// Kopf zusammengesetzter Hauptwörter (Prüf-Sitzung: „Personengruppe“, „Einzugsstelle“, „Zählerstand“, „Dienstwagen“ …)
const KOPF_ENDE = /(gruppe|gruppen|stelle|stellen|schlüssel|stufe|träger|bezug|vorteil|plan|stand|anspruch|wagen|arbeit|auskunft|verlauf|zuschuss|zuschüsse|zulage|schule|gymnasium|gemeinde|techniker|datum|konto|ausweis|schein|bericht|bescheid|urkunde|zeugnis|auftrag|auszug|kaution|haftpflicht|hausrat|hubraum|hebesatz|restmüll|saldo|wartezeit|probezeit|zeitkonto|merkzeichen|wertpapiere|kapitalerträge|kasko|teilkasko|vollkasko|vorsorge|abschlag|vertreter|vertreterin|zweck|vollmacht|aufwand|ersatz|diagnose|zahler|zahlerin|empfänger|empfängerin|\bteil)$/i;
const TITEL = /^(dr|dres|prof|med|dent|dipl)\.?$/i;
/** Eigenschaftswort vorn („Fristlose Kündigung“, „Ärztliches Attest“): gebeugte Endung nach -lich/-isch/-ig/-los/-bar/-sam/-haft. */
const EIGENSCHAFT = /(lich|isch|ig|los|bar|sam|haft)(e|es|en|er|em)$/i;
// HS4 17.12. (D4): Berufe/Rollen als zusammengesetzte Wörter („Industriekauffrau“, „Bezirksschornsteinfeger“) und „Beruf“ selbst sind keine Namen
const BERUF_ENDE = /^.{3,}(kauffrau|kaufmann|kaufleute|angestellte|angestellter|arbeiter|arbeiterin|techniker|technikerin|ingenieur|ingenieurin|meister|meisterin|lehrer|lehrerin|erzieher|erzieherin|beamtin|beamter|feger|fegerin|berater|beraterin|prüfer|prüferin|helfer|helferin|pfleger|pflegerin|verkäufer|verkäuferin|sachbearbeiter|sachbearbeiterin)$/i;
const ROLLE = /^(beruf|tätigkeit|bevollmächtigte|bevollmächtigter|kontoinhaber|kontoinhaberin|ansprechpartner|ansprechpartnerin|sachbearbeiter|sachbearbeiterin|inhaber|inhaberin)$/i;
/** Kopf einer Einrichtung: was direkt danach steht, ist ihr Name („Krankenkasse Schirmchen BKK“, „Sparkasse Beispielhausen“). */
const EINRICHTUNG = /^(krankenkasse|pflegekasse|kasse|sparkasse|kreissparkasse|bank|volksbank|raiffeisenbank|versicherung|stadtwerke|werke|verlag|verein|klinik|klinikum|schule|gemeinde|stadt|amtsgericht|landgericht|finanzamt|jobcenter|agentur)$/i;
const istFachWort = (x: string) => BERUF_ENDE.test(x) || ROLLE.test(x) || /^\p{Ll}/u.test(x) || FACH_ENDE.test(x) || FACH_ANFANG.test(x) || ORTSTEIL.test(x) || NOMEN_ENDE.test(x) || STELLE.test(x) || GESUND_WORT.test(x) || TITEL.test(x) || KOPF_ENDE.test(x);
/** Gebeugtes Eigenschaftswort („Allgemeine“, „Private“, „Maßgebendes“, „Erster“, „Neuer“) – nur vor einem Fachwort ausgewertet. */
const istEigenschaft = (x: string) => EIGENSCHAFT.test(x) || /^(neu|alt|erst|zweit|dritt|letzt|nächst|groß|klein|hoch|voll|dies|jen|jed|welch|solch)(e|er|es|en|em)$/i.test(x)
  || (x.length >= 6 && /(t|st|ch|at|ell|end|er|ig|al|iv|ein|isch|lich|ar)(e|er|es|en|em)$/i.test(x));
/** Ist das ein Fach-/Formularwort-Paar statt eines Namens? (mindestens ein Fachwort) */
export function fachwortPaar(v: string): boolean {
  return v.split(/[\s-]+/).filter(Boolean).some(istFachWort);
}
/** Prüf-Sitzung 17.12. (Punkt 2): steht ein Fachwort neben einem Namen („Arbeitnehmer Tore Sandmoor“, „Tore Sandmoor Steuerklasse“),
 *  bleibt nur das Fachwort lesbar – die übrigen Wörter (zusammenhängend) werden verdeckt. Ein Eigenschaftswort vorn macht die ganze
 *  Wendung zum Begriff („Fristlose Kündigung“). Ergebnis: die Teile, die verdeckt werden sollen (leer = alles lesbar). */
export function namensReste(v: string): string[] {
  const w = v.split(/\s+/).filter(Boolean);
  // Eigenschaftswort(e) vorn und danach NUR Fachwörter („Fristlose Kündigung“, „Allgemeine Geschäftsbedingungen“) = Begriff. Steht danach ein
  // Name („Steuerpflichtiger Tore Sandmoor“), gilt die Regel nicht – der Name wird verdeckt.
  { const ersterFach = w.findIndex((x) => istFachWort(x) || x.split("-").some(istFachWort));
    if (w.length >= 2 && ersterFach > 0 && w.slice(0, ersterFach).every(istEigenschaft) && w.slice(ersterFach).every((x) => istFachWort(x) || x.split("-").some(istFachWort))) return []; }
  const reste: string[] = []; let lauf: string[] = [], nachEinrichtung = false;
  for (const x of w) {
    if (istFachWort(x) || x.split("-").some(istFachWort)) { if (lauf.length && !nachEinrichtung) reste.push(lauf.join(" ")); lauf = []; nachEinrichtung = EINRICHTUNG.test(x); }
    else lauf.push(x);
  }
  if (lauf.length && !nachEinrichtung) reste.push(lauf.join(" "));
  return reste.filter((r) => r.length >= 3);
}
const RECHTSFORM = "(?:GmbH|AG|KG|OHG|UG|SE|mbH|e\\.\\s?V|eG|KGaA|VVaG|BKK|IKK|AOK|LKK)";

/** Mögliche Namen über alle Texte – ohne Firmen/Stellen, die lesbar bleiben sollen, und ohne Wortpaare, die irgendwo mit
 *  Rechtsform stehen. */
export function moeglicheNamen(p: Pseudonymisierer, texte: string[], profil: MaskeProfil, allesText?: string): string[] {
  const bleibt = [...(profil.stellen || []), ...(profil.nieVerdecken || [])].map((s) => s.trim().toLowerCase()).filter((s) => s.length >= 3);
  const alles = allesText ?? texte.join("\n");
  const aus = new Set<string>();
  for (const t of texte) {
    if (!t || !t.trim()) continue;
    for (const w of maskieren(p, t, profil).moeglich || []) {
      const v = w.trim(), k = v.toLowerCase();
      if (k.length < 3 || bleibt.some((b) => b.includes(k) || k.includes(b))) continue;
      if (new RegExp(`${esc(v)}[ \\t]+${RECHTSFORM}(?![\\p{L}])`, "u").test(alles)) continue;
      for (const r0 of namensReste(v)) {
        // HS4 17.12. (D4): die Maske meldet höchstens drei Wörter („… Bezirksschornsteinfeger Hauke“) – folgt dem Rest im Text ein weiteres
        // großgeschriebenes Wort, das kein Fachwort ist („Deichgraf“), gehört es zum Namen
        const weiter = new RegExp(`(?<![\\p{L}])${esc(r0)}[ \\t]+(\\p{Lu}[\\p{Ll}-]+)(?![\\p{L}])`, "u").exec(alles)?.[1];
        const r = weiter && !istFachWort(weiter) && !new RegExp(`${esc(weiter)}[ \\t]+${RECHTSFORM}`, "u").test(alles) ? `${r0} ${weiter}` : r0;
        const rk = r.toLowerCase(); if (bleibt.some((b) => b.includes(rk) || rk.includes(b))) continue; if (new RegExp(`${esc(r)}[ \\t]+${RECHTSFORM}(?![\\p{L}])`, "u").test(alles)) continue; aus.add(r); }
    }
  }
  return [...aus];
}

/** HS4 17.12. (Runde 4, D5): „immer verdecken“/„auch verdecken“ setzt der Organizer selbst durch – die Maske der Familienakte (ab 7f510bd)
 *  nimmt die Profil-Personen nur noch im Namenszusammenhang. Ganzes Wort, jede Schreibung (groß/klein, Bindestrich/Leerzeichen zwischen
 *  Wortteilen), mit Beugung (-e, -en, -er, -es, -n, -s, -ns, -’s); nie in einem Platzhalter; „darf bleiben“ geht vor. */
// HS4 17.12. (Runde 6): nur die Genitiv-Endungen (-s, -es, -’s) – „Koch“ ≠ „Kocher“, „Stein“ ≠ „Steine“, „Rose“ ≠ „Rosen“ (andere Wörter mit gleichem Anfang)
// HS4 17.12. (Runde 7, E1): wieder wie 7ee5e8b – mit nur Genitiv blieben 12 Briefe dauerhaft zurück (gebeugte Formen fand die Leck-Prüfung).
// „Koch“ trifft damit auch „Kocher“ (offen für die 124).
const BEUGUNG = "(?:[eE](?:[nN]|[rR][nN]?|[sS])?|[nN][sS]?|[sS]|['’][sS])?";
// HS4 17.12. (Runde 5): „Ich weiß nicht“, „schon lange“ – das gleichlautende kleine Wort bleibt. Klein nur, wenn der Eintrag selbst klein ist
// oder ab 6 Buchstaben kein gewöhnliches Wort (Stoppliste der Maske + diese kleinen Wörter).
const KLEIN_WORT = new Set(["morgen", "abends", "später", "sicher", "gerade", "wieder", "einmal", "anders", "zurück", "draußen", "drinnen", "ziemlich", "wirklich", "schließlich", "herbst", "winter", "sommer", "frühling"].map((w) => w.toLowerCase()));
const kleinErlaubt = (w: string) => w === w.toLowerCase() || (w.length >= 6 && !/\s/.test(w) && !istStopp(w) && !KLEIN_WORT.has(w.toLowerCase()));
/** Muster für eine Schreibung: Buchstabe für Buchstabe, ab 6 Buchstaben darf ein Bindestrich dazwischen stehen (danach groß oder klein: „Sonnen-Hof“). */
function schreibMuster(v: string): string {
  const teile = v.split(/[\s-]+/).filter(Boolean);
  if (teile.length > 1) return teile.map(esc).join("[\\s-]*");
  const z = [...v];
  if (z.length < 6) return z.map(esc).join("");
  return z.map((c, i) => i === 0 ? esc(c) : `(?:${esc(c)}|-[${esc(c.toLowerCase())}${esc(c.toUpperCase())}])`).join("");
}
/** HS4 17.12. (Runde 5): ein Leck der Maske, das danach verdeckt wurde („Rose“, „Herbst“ über „immer verdecken“), gilt nicht mehr – sonst hielt
 *  die Karte eine saubere Datei zurück. Steht der Wert noch als Wort im Text (auch gebeugt, jede Schreibung), bleibt das Leck. */
export function leckNoch(text: string, leck: string | null): string | null {
  if (!leck) return null;
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${esc(leck).replace(/\\? /g, "\\s+")}${BEUGUNG}(?![\\p{L}\\p{N}])`, "iu");
  return re.test(text.replace(/⟦[^⟧]*⟧/g, " ")) ? leck : null;
}
export function immerVerdecken(text: string, woerter: string[], bleibt: string[], map: Record<string, string>): { text: string; map: Record<string, string>; neu: number } {
  const ganz = { ...map };
  const bl = new Set(bleibt.map((w) => w.trim().toLowerCase()));
  let nr = Math.max(0, ...Object.keys(ganz).map((k) => Number(/^⟦NAME-(\d+)⟧$/.exec(k)?.[1] || 0)), ...[...text.matchAll(/⟦NAME-(\d+)⟧/g)].map((m) => Number(m[1])));
  let neu = 0;
  const liste = [...new Set(woerter.map((w) => w.trim()).filter((w) => w.length >= 2 && !bl.has(w.toLowerCase())))].sort((a, b) => b.length - a.length);
  for (const w of liste) {
    // genau die Schreibung der Liste, GROSS und mit großem Anfang; klein nur nach kleinErlaubt
    const schreib = [...new Set([w, w.toUpperCase(), w.charAt(0).toUpperCase() + w.slice(1), ...(kleinErlaubt(w) ? [w.toLowerCase()] : [])])];
    const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${schreib.map(schreibMuster).join("|")})${BEUGUNG}(?![\\p{L}\\p{N}])`, "gu");
    const stuecke = text.split(/(⟦[^⟧]*⟧)/);
    let tok: string | undefined;
    for (let i = 0; i < stuecke.length; i += 2) {
      if (!re.test(stuecke[i])) continue;
      re.lastIndex = 0;
      tok ??= Object.keys(ganz).find((k) => ganz[k].toLowerCase() === w.toLowerCase()) ?? (() => { const t = `⟦NAME-${++nr}⟧`; ganz[t] = w; return t; })();
      stuecke[i] = stuecke[i].replace(re, () => { neu++; return tok!; });
    }
    text = stuecke.join("");
  }
  return { text, map: ganz, neu };
}

/** Jeden Wert als ganzes Wort durch einen Platzhalter ersetzen (gleicher Wert = gleicher Platzhalter, neue zählen weiter). */
export function breitVerdecken(text: string, werte: string[], map: Record<string, string>): { text: string; map: Record<string, string>; neu: number } {
  const ganz = { ...map };
  let nr = Math.max(0, ...Object.keys(ganz).map((k) => Number(/^⟦NAME-(\d+)⟧$/.exec(k)?.[1] || 0)), ...[...text.matchAll(/⟦NAME-(\d+)⟧/g)].map((m) => Number(m[1])));
  let neu = 0;
  for (const w of [...werte].sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${esc(w)}(?![\\p{L}\\p{N}])`, "gu");
    if (!re.test(text)) continue;
    let tok = Object.keys(ganz).find((k) => ganz[k] === w);
    if (!tok) { tok = `⟦NAME-${++nr}⟧`; ganz[tok] = w; }
    re.lastIndex = 0;
    text = text.replace(re, () => { neu++; return tok!; });
  }
  return { text, map: ganz, neu };
}

/** auftragMaskieren (PseudoDoc, gepinnt) mit der breiten Ergänzung. So rufen „Mit großer KI sortieren“ und der Pseudonymisierer
 *  die Maske auf. */
/** Steuer-Identifikationsnummer (11 Ziffern, oft in Gruppen 2-3-3-3) nach ihrem Feldwort – die Maske ließ sie bis 0.4.44 stehen (Lohnsteuerbescheinigung). */
const STEUER_ID = /((?:steuerliche\s+)?(?:identifikationsnummer|identifikations-nr\.?|steuer-?id(?:entifikationsnummer)?|idnr\.?)\s*:?\s*)(\d{2}\s?\d{3}\s?\d{3}\s?\d{3})(?!\d)/gi;
export function steuerIdVerdecken(text: string, map: Record<string, string>): { text: string; map: Record<string, string>; neu: number } {
  const ganz = { ...map }; let neu = 0;
  let nr = Math.max(0, ...Object.keys(ganz).map((k) => Number(/^⟦STEUERID-(\d+)⟧$/.exec(k)?.[1] || 0)));
  const aus = text.replace(STEUER_ID, (_m, feld: string, id: string) => {
    let tok = Object.keys(ganz).find((k) => ganz[k] === id);
    if (!tok) { tok = `⟦STEUERID-${++nr}⟧`; ganz[tok] = id; }
    neu++; return feld + tok;
  });
  return { text: aus, map: ganz, neu };
}

// HS4/Klaus 17.12.: Aktenzeichen, Geschäfts- und Kassenzeichen nach Feldwort (die Maske ließ „Aktenzeichen 12 O 345/26“ stehen). Verdeckt wird NUR das
// Zeichen selbst – Teile mit Ziffer, Schrägstrich oder Bindestrich und kurze Buchstabengruppen („12 O 345/26“, „501 Js 4455/26“, „SAN-2026-0412“),
// direkt hinter dem Feldwort (auch in der Folgezeile). Ende an Komma, Gedankenstrich, Doppelpunkt, zwei Leerzeichen oder dem ersten gewöhnlichen Wort –
// Frist, Termin, Betrag dahinter bleiben lesbar; „Ihr Zeichen, Ihre Nachricht vom …“ und „Unser Zeichen der Qualität“ haben kein Zeichen.
// Gleicher Wert = gleicher Platzhalter ⟦AKTENZEICHEN-n⟧ (eine Tabelle je Auftrag).
const AZ_FELD = /(?<![\p{L}])(Aktenzeichen|Ihr Aktenzeichen|Unser Aktenzeichen|Az\.|Az|AZ|Gz\.|Gz|Geschäftszeichen|Gesch\.-Z\.|Kassenzeichen|Ihr Zeichen|Unser Zeichen|Mein Zeichen)(?![\p{L}])/gu;
const AZ_TEIL = /^(?:⟦[A-ZÄÖÜ]+-\d+⟧|(?=[\p{L}\d./-]*\d)[\p{L}\d][\p{L}\d./-]*|[A-ZÄÖÜ]{1,4}|[A-ZÄÖÜ][a-zäöüß])$/u;
export function aktenzeichenVerdecken(text: string, map: Record<string, string>): { text: string; map: Record<string, string>; neu: number } {
  const ganz = { ...map }; let neu = 0, aus = "", pos = 0;
  let nr = Math.max(0, ...Object.keys(ganz).map((k) => Number(/^⟦AKTENZEICHEN-(\d+)⟧$/.exec(k)?.[1] || 0)));
  for (const m of text.matchAll(AZ_FELD)) {
    const feldEnde = (m.index ?? 0) + m[0].length;
    if (feldEnde < pos) continue;
    // Trenner direkt hinter dem Feldwort: „:“, „ “, „.“ oder Zeilenende (Wert in der Folgezeile)
    const vor = /^[ \t]*(?::|\.)?[ \t]*(?:\r?\n[ \t]*)?/.exec(text.slice(feldEnde))![0];
    let i = feldEnde + vor.length;
    const teile: Array<{ a: number; e: number; t: string }> = [];
    while (i < text.length) {
      const w = /^[^\s,;:)\]]+/.exec(text.slice(i)); if (!w) break; // HS4 17.12. (Runde 4): „(Az. 4 O 77/26)“ – die Klammer endet das Zeichen
      const t = w[0]; if (t === "–" || t === "-" || !AZ_TEIL.test(t) || /^\d{1,2}\.\d{1,2}\.(\d{2}|\d{4})$/.test(t)) break; // ein Datum gehört nicht zum Zeichen
      teile.push({ a: i, e: i + t.length, t }); i += t.length;
      const nach = /^([ \t]?)(\S?)/.exec(text.slice(i))!; // genau ein Leerzeichen und weiter auf der Zeile, sonst Ende
      if (nach[1] !== " " || !nach[2] || /[,;:)\]]/.test(text[i] || "")) break;
      i += 1;
    }
    // hinten keine reine Buchstabengruppe ohne Ziffer stehen lassen; mindestens ein Teil mit Ziffer
    while (teile.length && !/\d/.test(teile[teile.length - 1].t)) teile.pop();
    if (!teile.length || teile.every((x) => /^⟦AKTENZEICHEN-/.test(x.t))) continue;
    const a = teile[0].a, e = teile[teile.length - 1].e, roh = text.slice(a, e);
    const echt = roh.replace(/⟦[A-ZÄÖÜ]+-\d+⟧/g, (t) => ganz[t] ?? t).replace(/\s+/g, " ").trim();
    let tok = Object.keys(ganz).find((k) => /^⟦AKTENZEICHEN-/.test(k) && ganz[k] === echt);
    if (!tok) { tok = `⟦AKTENZEICHEN-${++nr}⟧`; ganz[tok] = echt; }
    aus += text.slice(pos, a) + tok; pos = e; neu++;
  }
  return { text: aus + text.slice(pos), map: ganz, neu };
}

const ibanStimmt = (v: string): boolean => { const z = v.replace(/\s/g, ""); return BigInt((z.slice(4) + z.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55))) % 97n === 1n; };
/** Nummern, die die Maske der Familienakte nicht (ganz) erkennt: Telefon mit Vorwahl in Klammern ohne „Tel.“ davor, IBAN mit Lesefehler (Prüfziffer stimmt nicht –
 *  davon blieben Land, Prüfziffer und erster Block stehen). Sie gehen als „immer verdecken“ mit. */
export function nummernFunde(text: string): string[] {
  const iban = (text.match(/(?<![\p{L}\p{N}])[A-Z]{2}\d{2}(?:[ ]?\d{4}){3,7}(?:[ ]?\d{1,3})?(?![\p{L}\p{N}])/gu) || []).filter((v) => !ibanStimmt(v)); // richtige IBANs verdeckt die Maske selbst als ⟦IBAN-n⟧
  // 0.4.54 (Fund HS-WPP): mit Landesvorwahl in jeder Schreibweise („0049 (0) 171 …“, „+49 (4321) …“, „(+49) 4321 …“), Vorwahl in Klammern, „04321 / 98 76 54“
  // Nie mitten in einer längeren Nummer beginnen (IBAN „… 0000 0041 5520 18“, Steuernummer „00/000/00057“): sonst bliebe deren Anfang lesbar
  const LUECKE = "[ /-]{0,5}", ENDE = "(?![\\p{L}\\p{N}]|[.,/]\\d)", REST = `(?:${LUECKE}\\d){4,11}${ENDE}`;
  const NUMMER = [`(?:\\((?:\\+|00)\\d{1,3}\\)|(?:\\+|00)[1-9]\\d{0,2})${LUECKE}(?:\\(\\d{1,5}\\)${LUECKE})?\\d${REST}`, `\\(0(?: {0,2}\\d){0,5}\\)${LUECKE}\\d${REST}`, `0 {0,2}[1-9](?: {0,2}\\d){1,4} {0,2}/ {0,2}\\d(?:[ -]{0,2}\\d){4,9}${ENDE}`,
    // mit Punkten: „04321.987654“, „+49.4321.987654“ – ein Datum hat vorn nie drei Ziffern mit 0
    `(?:(?:\\+|00)[1-9]\\d{0,2}\\.(?:\\(0\\)\\.?)?[1-9]\\d{1,4}|0[1-9]\\d{1,4})(?:\\.\\d{2,8}){1,4}${ENDE}`];
  const ziffern = (v: string) => v.replace(/\D/g, "").length;
  const telefon = (text.match(new RegExp(`(?<![\\p{L}\\p{N}.,]|\\d[ /-]|\\p{L}[/-])(?:${NUMMER.join("|")})`, "gu")) || [])
    .filter((v) => ziffern(v) >= (v.startsWith("00") ? 10 : 7) && (!/^\(0\d?\)/.test(v) || ziffern(v.slice(v.indexOf(")"))) >= 7 || /^\(0 {1,2}\d/.test(v))); // „(05) 12 Stück“ ist keine Nummer
  // 0.4.56 (Funde von PA und FB, 23.12.2026): am klebenden Komma („Nr. 4711,0171 9876543.“, „03.01.2027,04321-987654.“) sieht sie für die Maske wie eine Kommazahl aus;
  // im Co-Pilot blieb sie am Satzende auch hinter „, “, „ – “, einem Datum und „Handy-“ lesbar
  const geklebt = (text.match(new RegExp(`(?<=[\\p{L}\\d.)],[ ]{0,2}|[\\p{L}.][ ]?[–-][ ]|\\p{L}{3}[/-]|(?<!\\d)\\d{1,2}\\.\\d{1,2}\\.\\d{2,4}[ ]{1,2})(?:(?:\\+|00)[1-9]\\d{0,2}${LUECKE}\\d|0[1-9])${REST}`, "gu")) || []).filter((v) => ziffern(v) >= 9);
  return [...new Set([...iban, ...telefon, ...geklebt])].sort((a, b) => b.length - a.length);
}

// 0.4.52 (HS5 22.12.2026, Datenschutz): Tabellen mit Kopfzeile („Name | Vorname | Geburtsdatum“) – die Maske liest nur „Feldwort: Wert“, die Zeilen darunter blieben
// ganz lesbar (Tabulator, Leerzeichen, „;“, „|“, Komma).
const SPALTE: Array<[string, RegExp]> = [
  ["NAME", /^(?:name|namen|vor-? ?und (?:nach|zu)name|vorname|vornamen|nachname|zuname|rufname|familienname|geburtsname|mieter(?:in)?|mitarbeiter(?:in)?|mitglied|teilnehmer(?:in)?|patient(?:in)?|versicherte[r]?|kunde|kundin|person|ansprechpartner(?:in)?)$/],
  ["GEBURTSDATUM", /^(?:geburtsdatum|geburtstag|geb\.?|geb\.?-? ?(?:datum|dat\.?)|geboren(?: am)?)$/],
  ["TELEFON", /^(?:telefon|telefonnummer|telefon-?nr\.?|tel\.?(?:-?nr\.?)?|mobil|mobilnummer|handy|handynummer|rufnummer|fax)$/],
  ["ADRESSE", /^(?:anschrift|adresse|stra(?:ß|ss)e|str\.|stra(?:ß|ss)e (?:und |\/ ?)?(?:hausnummer|nr\.?)|wohnanschrift)$/],
  ["NUMMER", /^(?:personal-?(?:nr\.?|nummer)|pers\.-?nr\.?|versicherten-?(?:nr\.?|nummer)|versicherungs-?(?:nr\.?|nummer)|sv-?nummer|kunden-?(?:nr\.?|nummer)|mitglieds-?(?:nr\.?|nummer)|konto(?:-?(?:nr\.?|nummer))?|kto\.?(?:-?nr\.?)?)$/],
  ["", /^(?:nr\.?|lfd\.? ?nr\.?|pos\.?|plz|ort|wohnort|geburtsort|geschlecht|anrede|titel|alter|e-?mail|iban|eintritt|austritt|abteilung|klasse|bemerkung|status|datum)$/],
];
const spalte = (z: string): string | null => { const k = z.trim().replace(/^["']|["':]+$/g, "").trim().toLowerCase(); return SPALTE.find(([, re]) => re.test(k))?.[0] ?? null; };
const TRENNER = [/\t/, /\|/, /;/, / {2,}/, /,/, / /];
const DATUM_TAB = /(?<!\d)(?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{4}-\d{2}-\d{2})(?!\d)/g;
const NAMENSZELLE = /^\p{Lu}[\p{L}'’.-]*(?:,? \p{L}[\p{L}'’.-]*){0,4}$/u, FIRMEN_ZELLE = new RegExp(`(?<![\\p{L}])${"(?:GmbH|AG|KG|OHG|UG|SE|mbH|e\\.\\s?V|eG|KGaA|VVaG|GbR)"}(?![\\p{L}])`, "u");
/** 0.4.66: Listen („Name – Klasse“) in zitierten Mails („> …“): die Maske liest das Zitatzeichen mit und erkennt sie dort nicht. Dazu jede Liste für sich:
 *  folgt eine mit anderem Trennzeichen, las die Maske sie als Fortsetzung der ersten und fand darin keinen Namen. */
const ZITATANFANG = /^[ \t]*(?:>[ \t]*)+/gm, LISTENKOPF = /^(?=.{0,200}$)(?=.*(?:name|kind|schüler|teilnehm|mitglied|spieler|leiter|trainer|betreuer|lehrer|erzieher|fahrer|bewohner|bewerber|mitarbeiter|patient|gast|gäste|anwesend|helfer|person|eltern|mutter|vater))(?=\D*$|.*liste)/imu;
export const listenNamen = (text: string): string[] => {
  const ohne = text.replace(ZITATANFANG, ""), teile: string[] = ohne === text ? [] : [ohne]; let block: string[] = [], koepfe = 0; const bloecke: string[] = [];
  for (const z of ohne.split("\n")) { if (LISTENKOPF.test(z)) { koepfe++; bloecke.push(block.join("\n")); block = []; } block.push(z); }
  if (koepfe > 1) teile.push(...bloecke, block.join("\n"));
  return [...new Set(teile.flatMap((t) => listeMitTrenner(t)))];
};
/** Persönliche Angaben aus Tabellen mit Kopfzeile: `namen` gelten danach überall („immer verdecken“), `werte` bekommen einen Platzhalter ihrer Art. */
export function tabellenWerte(text: string): { namen: string[]; werte: Array<{ art: string; wert: string }> } {
  const namen = new Set<string>(), werte = new Map<string, string>(), zeilen = text.split("\n");
  const zellen = (z: string, t: RegExp) => { const x = (t.source === " {2,}" || t.source === " " ? z.trim() : z.replace(/^\s*\|/, "").replace(/\|\s*$/, "")).split(t).map((c) => c.trim().replace(/^["']|["']$/g, "").trim()); return x; };
  const nameDazu = (c: string) => { if (c.length >= 2 && NAMENSZELLE.test(c) && !/⟦/.test(c) && !FIRMEN_ZELLE.test(c) && spalte(c) === null) { if (!c.includes(",")) namen.add(c); if (/[, ]/.test(c)) for (const w of c.split(/[, ]+/)) if (namensWort(w) && /^\p{Lu}/u.test(w)) namen.add(w); } };
  for (let i = 0; i < zeilen.length; i++) {
    if (zeilen[i].length > 400 || !/name|mieter|mitarbeiter|mitglied|teilnehmer|patient|versicherte|kund|person|ansprech/i.test(zeilen[i])) continue;
    let art: string[] = [], t: RegExp | undefined;
    for (const x of TRENNER) {
      if (!x.test(zeilen[i])) continue;
      const k = zellen(zeilen[i], x), a = k.map(spalte), da = a.filter((y) => y !== null).length;
      // Kopfzeile: mindestens zwei bekannte Spalten, darunter ein Name; ohne klaren Trenner muss jedes Wort eine Spalte sein
      if (a.includes("NAME") && da >= 2 && (x.source === " " || x.source === "," ? da === k.length : da * 2 >= k.length)) { art = a.map((y) => y ?? ""); t = x; break; }
    }
    if (!t) continue;
    const passt = (x: string[]) => x.length === art.length && x.every((y, n) => !y || /⟦/.test(y) || (art[n] === "NAME" ? NAMENSZELLE.test(y) || !/\d/.test(y) : art[n] === "GEBURTSDATUM" ? new RegExp(DATUM_TAB.source).test(y) || !/\d/.test(y) : true));
    for (let j = i + 1, leer = 0, zahl = 0; j < zeilen.length; j++) {
      const z = zeilen[j]; if (!z.trim()) { if (++leer > 1) break; continue; }
      if (z.length > 400) break;
      // Kopf und Zeilen sind nicht immer gleich getrennt (Texterkennung): zuerst wie der Kopf, sonst nach dem, was die Zeile hergibt
      const c = [t, ...TRENNER].filter((x) => x.test(z)).map((x) => zellen(z, x)).find(passt);
      if (!c && leer && zahl) break; // nach einer Leerzeile geht die Tabelle nur mit einer passenden Zeile weiter
      if (c) { if (!c.some((x, n) => art[n] && x && (art[n] === "NAME" ? NAMENSZELLE.test(x) : /\d/.test(x)))) break;
        c.forEach((x, n) => { if (!x || /⟦/.test(x)) return; if (art[n] === "NAME") nameDazu(x); else if (art[n] && /\d/.test(x) && x.length >= 4) werte.set(x, art[n]); }); }
      else { // andere Spaltenzahl (leere Zelle, zweiter Vorname): jedes Namenswort und jedes Datum dieser Zeile
        const w = z.match(/\p{L}[\p{L}'’-]*/gu) || []; if (w.length > art.length + 4 || (!/\d/.test(z) && !t.test(z)) || /[.!?]\s*$/.test(z) || w.filter((x) => /^\p{Ll}/u.test(x)).length > 1) break;
        if (!FIRMEN_ZELLE.test(z)) for (const x of w) if (/^\p{Lu}/u.test(x) && namensWort(x)) namen.add(x);
        if (art.includes("GEBURTSDATUM")) for (const m of z.matchAll(DATUM_TAB)) werte.set(m[0], "GEBURTSDATUM"); }
      i = j; zahl++; leer = 0;
    }
  }
  // „Ole Brinkholm“ im Text: der Vorname neben einem Namen aus der Tabelle gehört dazu
  for (const n of [...namen]) if (!/\s/.test(n)) for (const m of text.matchAll(new RegExp(`(?<![\\p{L}])(?:(\\p{Lu}[\\p{Ll}-]+)[ ]${esc(n)}|${esc(n)}[ ](\\p{Lu}[\\p{Ll}-]+))(?![\\p{L}])`, "gu"))) if (namensWort(m[1] || m[2]) && spalte(m[1] || m[2]) === null) namen.add(m[0]);
  for (const n of listenNamen(text)) namen.add(n);
  return { namen: [...namen], werte: [...werte].map(([wert, art]) => ({ art, wert })) };
}
/** Ganze Mail-Adressen: kennt die Maske die Person, machte sie aus „mara@example.test“ nur „⟦NAME-1⟧@example.test“. */
export const mailWerte = (text: string): Array<{ art: string; wert: string }> => [...new Set(text.match(/(?<![\p{L}\p{N}._%+-])[\p{L}\p{N}._%+-]{1,64}@[\p{L}\p{N}-]{1,63}(?:\.[\p{L}\p{N}-]{1,63}){0,4}\.\p{L}{2,}(?![\p{L}\p{N}])/gu) || [])].map((wert) => ({ art: "MAIL", wert }));
// 0.4.53 (HS5 22.12.2026, Datenschutz, PA-Fund): die gepinnte Maske kennt nur Straßen, deren Straßenwort klein angehängt ist („Fliederweg 17“). „Karl-Marx-Straße 5“, „Alte Straße 12“,
// „Berliner Allee 10 a“, „Platz der Einheit 2“ und „Straße des 17. Juni 5“ blieben lesbar, ohne Leck. Wort für Wort von der Hausnummer nach vorn gelesen (kein Muster über mehrere
// Wörter: das hielte bei langen Ketten an).
const STRASSENWORT = /^(?:straße|strasse|str\.?|weg|allee|platz|gasse|ring|damm|ufer|chaussee|stieg|steig|pfad|promenade|wall|graben|stiege|twiete)$/i;
const STRASSENENDE = /^(?:straße|strasse|str\.?|weg|allee|platz|gasse|ring|damm|ufer|chaussee|stieg|steig|pfad|promenade|wall|graben|stiege|twiete|markt|hof|brücke|tor|berg|park|kai|zeile|siedlung|kamp|hang|höhe|garten|passage|winkel|feld|wiese|grund|tal|blick)$/i;
const HAUSNUMMER = /^(\d{1,4}[a-z]?(?:[-\/]\d{1,4}[a-z]?)?)([,.;:)!?"“]*)$/i, KEINE_HAUSNUMMER = /^(?:%|€|euro|eur|uhr|prozent|tage?n?|wochen?|monate?n?|jahre?n?|stück|mal|km|m|cm|kg|grad|minuten|stunden|sekunden|personen|punkte|plätze)(?!\p{L})/iu;
const NAMENSTEIL = /^\p{Lu}[\p{L}.'’-]*$/u, KLEINTEIL = /^(?:von|van|vom|zu|zum|zur|de|der|den|dem|des|am|an|im|in|auf|bei|beim|nach|unter|und)$/i, TAGESZAHL = /^\d{1,2}\.$/;
const VOR_KEIN_NAME = /^(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|kein|keine|keinen|auf|in|im|am|an|um|zu|zum|zur|von|vom|bei|beim|mit|für|und|oder|nach|dieser|diese|diesen|diesem|jeder|jede|jeden|ihr|ihre|ihren|unser|unsere|mein|meine|sein|seine|welche|welcher|erster|erste|zweiter|dritter|letzter|nächster|straße|strasse|anschrift|adresse|wohnhaft|tabelle|spalte|zeile|seite|punkt|reihe|nummer|abschnitt)$/i;
// angehängt, was die Maske nicht kennt: „Lerchenstieg 14“, „Rosenpfad 2“, „Lindenhof 3“ – nicht „Anstieg 5“, „Bahnhof 5“
const ANGEHAENGT = /^\p{Lu}\p{L}{2,}(?:stieg|pfad|promenade|wall|graben|twiete|stiege|kamp|winkel|hof|markt)$/iu, KEINE_STRASSE = /(?:^(?:an|ab|auf|um|ein|aus|zu|über|wieder|kosten|preis|temperatur)stieg|bahnhof|friedhof|innenhof|hinterhof|schulhof|pausenhof|gerichtshof|bauhof|betriebshof|supermarkt|baumarkt|arbeitsmarkt|aktienmarkt|flohmarkt|wochenmarkt|weihnachtsmarkt|getränkemarkt|verbrauchermarkt|fachmarkt|elektromarkt|gartenmarkt|erdwall|schutzwall|lehrpfad|dateipfad|blickwinkel|neigungswinkel|kurswinkel)$/iu;
/** Ein einziger Teil vor dem Strich, der keine Straße benennt (Fund der PA, 22.12.2026; wie FA @ 90a31940): „Zahlungs-Weg 3“, „Arbeits-Platz 3“, „Schul-Hof 3“, „VIP-Platz 3“.
 *  Kürzel in GROSS nur vor Platz, Hof, Weg …, nicht vor -Straße/-Allee: „ABC-Straße 5“ ist eine Anschrift. */
const keinStrassenname = (wort: string): boolean => {
  const m = /^([\p{L}]+)-(\p{L}+)\.?$/u.exec(wort); if (!m) return false;
  return /(?:ungs|eits|ions|täts|dienst|schul|rechts)$/iu.test(m[1]) || KEINE_STRASSE.test(m[1] + m[2]) || (/^\p{Lu}{2,4}$/u.test(m[1]) && !/^\p{Lu}+$/u.test(m[2]) && !/^(?:str|straße|strasse|allee|gasse|chaussee|ufer|damm)$/i.test(m[2]));
};
/** Ein Betrag ist keine Hausnummer: „Parkplatz 20,00 EUR“, „Stellplatz 45 €“. Die gepinnte Maske nimmt die Zahl hinter jedem „…platz“, „…weg“ mit; darum liegt der Betrag währenddessen
 *  als Marke beiseite und kommt mit `zurueck` unverändert wieder. „17,24103 Kiel“ und „12,14“ sind kein Betrag. Was die Person verdecken will (`verdecken`), bleibt dabei verdeckt. */
const BETRAG_NACH_STRASSE = /(?<=(?:straße|strasse|str\.|weg|allee|platz|gasse|ring|damm|ufer|chaussee)[ \t]{1,3})(?:\d{1,3}(?:\.\d{3}){1,3}|\d{1,6})(?:,\d{2}(?!\d)[ \t]{0,2}(?:€|EUR|Euro)(?!\p{L})|,(?:00|--?)(?![\d-])|[ \t]{0,2}(?:%|€|EUR|Euro|Uhr|Prozent|Stück|Tagen?|Wochen?|Monaten?|Jahren?)(?!\p{L}))/giu;
export const betraegeHalten = (text: string, marken: string[], verdecken: readonly string[] = [], bleibt: readonly string[] = []): string => haltenKlar(text, marken, verdecken, bleibt).replace(BETRAG_NACH_STRASSE, (m) => (verdecken.some((v) => v.trim() && (m.includes(v.trim()) || v.includes(m))) ? m : `⟦T${marken.push(m)}⟧`));
/** Postleitzahl und Ort hinter der Straße, ganz: „37999 Bad Hellingen“, „84996 Markt Wolfering“, „60311 Frankfurt am Main“ – nicht „24103 Kiel am Montag“. */
const PLZ_ORT = /^[ ]{0,3}[,;|·•-]?[ ]{0,3}(?:D-)?(\d{5}[ ](?:(?:Bad|Markt|Sankt|St\.|Burg|Groß|Klein|Hohen|Königs|Neu|Alt|\p{Lu}\p{Ll}+isch|Deutsch|Hann\.)[ ](?=\p{Lu}))?\p{Lu}[\p{L}-]+(?:[ ](?:am|an der|in der|im|ob der|vor der|a\. ?d\.|a\.|i\. ?d\.|v\. ?d\.)[ ](?!\p{L}*(?:[Tt]ag|[Aa]bend|[Mm]orgen|[Mm]ittwoch|[Ww]oche|[Jj]ahr|[Mm]onat|Januar|Februar|März|April|Mai|Juni|Juli|August|[a-z]+ember|Oktober)(?!\p{L}))\p{Lu}\p{L}+)?)/u;
/** 0.4.56 (eigener Fund beim Vergleich über mehrere Teile): Hausnummer über oder vor „PLZ Ort“ ist eine Anschrift, auch ohne Straßenwort („Hafenkante 3a⏎24103 Kiel-Nord“). Die Maske erkennt sie nur,
 *  solange der Ort noch dasteht – war er aus einem früheren Teil als Name bekannt, ersetzte sie zuerst ihn, und die Straße blieb lesbar. */
const VOR_PLZ = /(?<![\p{L}\p{N}.-])(\p{Lu}[\p{L}ß.']+(?:-[\p{L}ß.']+){0,4}(?:[ ]\p{L}[\p{L}ß.']+(?:-[\p{L}ß.']+){0,4}){0,3}[ ]{1,3}\d{1,4}(?:[ ]?[a-zA-Z](?![\p{L}\p{N}]))?)(?=[ ]{0,3}(?:[,;|·•][ ]{0,3}\n?|\n)[ ]{0,3}(?:D-)?\d{5}[ ]\p{Lu}\p{L})/gu;
const VOR_PLZ_NICHT = /(?:^|[ ])(?:Postfach|Seite|Nr\.?|Tel\.?|Telefon|Fax|Telefax|Zimmer|Raum|Blatt|Anlage|Punkt|Ziffer|Kapitel|Abteilung|Pos\.?|Position|Artikel|GmbH|AG|KG|UG|OHG|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)[ ]/iu;
/** Netz hinter der Maske: eine solche Anschrift, die im Ergebnis noch dasteht, und die Postleitzahl zwischen Anschrift und schon verdecktem Ort („⟦ADRESSE-1⟧⏎24103 ⟦NAME-1⟧“). */
export function anschriftNach(klar: string, fassung: string, map: Record<string, string>, bleibt: readonly string[] = []): { text: string; map: Record<string, string> } {
  const frei = new Set(bleibt.map((x) => x.trim().toLowerCase()));
  const werte = [...new Set([...klar.matchAll(VOR_PLZ)].map((m) => m[1]))].filter((v) => !VOR_PLZ_NICHT.test(v) && !frei.has(v.toLowerCase())).map((wert) => ({ art: "ADRESSE", wert }));
  const a = typVerdecken(fassung, werte, map), ganz = { ...a.map };
  const text = a.zurueck(a.text).replace(/((?:⟦ADRESSE-\d+⟧|^|[,;|·•])[ ]{0,3}[,;|·•]?[ ]{0,3}\n?[ ]{0,3}(?:D-)?)(\d{5})(?=[ ]⟦(?:NAME|PERSON)-\d+⟧)/gm, (_m, vor: string, plz: string) => {
    let tok = Object.keys(ganz).find((k) => ganz[k] === plz);
    if (!tok) { tok = `⟦ORT-${Math.max(0, ...Object.keys(ganz).map((k) => Number(/^⟦ORT-(\d+)⟧$/.exec(k)?.[1] || 0))) + 1}⟧`; ganz[tok] = plz; }
    return vor + tok;
  });
  return { text, map: ganz };
}
/** Einzelner Nachname als Unterschrift („Im Auftrag⏎⏎Testfeld-Laux“). */
const UNTERSCHRIFT = /(?:^|\n)[ ]*(?:Im Auftrag|I\. ?A\.|i\. ?A\.|In Vertretung|I\. ?V\.|i\. ?V\.|gez\.)[ ]*:?[ ]*\n(?:[ ]*\n){0,3}[ ]*(\p{Lu}\p{Ll}{2,30}(?:-\p{Lu}\p{Ll}{2,30})?)[ ]*(?=\n|$)/gu;
export const unterschriften = (text: string): string[] => [...text.matchAll(UNTERSCHRIFT)].map((m) => m[1]).filter((v) => v.split("-").every((w) => namensWort(w)) && !GEBIET.test(v));
/** „Pausen-Hof 2“, „VIP-Platz 3“: keine Straße (`keinStrassenname`), die Maske nimmt sie trotzdem mit; und was ausdrücklich bleiben darf. Liegt wie ein Betrag beiseite. */
const haltenKlar = (text: string, marken: string[], verdecken: readonly string[], bleibt: readonly string[]): string => {
  const soll = verdecken.map((v) => v.trim().toLowerCase()).filter((v) => v.length > 1); // „immer verdecken“ geht vor
  text = text.replace(/(?<![\p{L}\d-])(\p{Lu}\p{L}*-\p{Lu}\p{L}+)[ ]{1,3}\d{1,4}(?![\p{L}\d]|[-/.,:]\d)/gu, (m, wort, ab: number, ganz: string) => (keinStrassenname(wort) && !soll.some((v) => m.toLowerCase().includes(v) || v.includes(m.toLowerCase())) && !PLZ_ORT.test(ganz.slice(ab + m.length, ab + m.length + 80)) ? `⟦T${marken.push(m)}⟧` : m));
  for (const b of [...bleibt].map((x) => x.trim()).filter((x) => /\p{L}{3}.*\d/u.test(x) && x.length <= 80).sort((x, y) => y.length - x.length)) if (strassenWerte(b).length) text = text.replace(new RegExp(`(?<![\\p{L}\\p{N}])${esc(b)}(?![\\p{L}\\p{N}])(?![^⟦⟧]*⟧)`, "gu"), (m) => `⟦T${marken.push(m)}⟧`);
  return text;
};
export function strassenWerte(text: string): Array<{ art: string; wert: string }> {
  // Wörter mit ihrer Lage; „Straße5“ zählt wie „Straße 5“
  const w: Array<{ t: string; ab: number; bis: number; neueZeile: boolean }> = []; let vorher = 0;
  for (const m of text.matchAll(/\S+/g)) {
    const ab = m.index!, neueZeile = /\n/.test(text.slice(vorher, ab)), geklebt = /^(\D{3,80}?)(\d{1,4}[a-z]?[,.;:)!?"“]*)$/i.exec(m[0]); vorher = ab + m[0].length;
    if (geklebt && /(?:straße|strasse|str\.|weg|allee|platz|gasse|ring|damm|ufer)$/i.test(geklebt[1])) { const mitte = ab + geklebt[1].length; w.push({ t: geklebt[1], ab, bis: mitte, neueZeile }, { t: geklebt[2], ab: mitte, bis: vorher, neueZeile: false }); }
    else w.push({ t: m[0], ab, bis: vorher, neueZeile });
  }
  const ort = new Set<string>(), aus = new Set<string>(), ohneKlammer = (t: string) => t.replace(/^[("„'“]+/, "");
  /** Gehört Wort i ohne Unterbrechung zu Wort i + 1? (gleiche Zeile und Spalte oder Trennstrich am Zeilenende) */
  const haengt = (i: number) => i >= 0 && !/^[(\[]/.test(w[i + 1].t) && (w[i + 1].neueZeile ? w[i].t.endsWith("-") : w[i + 1].ab - w[i].bis < 3);
  const plzDahinter = (bis: number) => /^[ ]?[,|·•]?\s{0,3}(?:D-)?\d{5}[ ]\p{Lu}/u.test(text.slice(bis, bis + 16));
  for (let i = 1; i < w.length; i++) {
    // „Karl-Marx-Straße 5,3. Stock“, „… 17,2.OG“: das Stockwerk klebt an der Hausnummer
    const stock = /^(\d{1,4}[a-z]?)(,\d{1,2}\.?)(?:$|(?=\p{L}))/iu.exec(w[i].t), nr = HAUSNUMMER.exec(w[i].t) || (stock && /^[ ]{0,2}(?:OG|UG|DG|Stock|Etage|Obergescho|Untergescho|Gescho)/iu.test(text.slice(w[i].ab + stock[0].length, w[i].ab + stock[0].length + 16)) ? stock : null); if (!nr || w[i].neueZeile) continue;
    let bis = w[i].ab + nr[1].length;
    if (!nr[2] && w[i + 1] && !w[i + 1].neueZeile) {
      if (KEINE_HAUSNUMMER.test(w[i + 1].t)) continue;
      const zusatz = /^([a-z])[,.;:)]*$/i.exec(w[i + 1].t); if (zusatz) bis = w[i + 1].ab + 1;
      else if (/^[-\/]$/.test(w[i + 1].t) && w[i + 2] && !w[i + 2].neueZeile && /^\d{1,4}[a-z]?[,.;:)]*$/i.test(w[i + 2].t)) bis = w[i + 2].ab + /^\d+[a-z]?/i.exec(w[i + 2].t)![0].length;
    }
    let j = i - 1, start = -1; const letztes = ohneKlammer(w[j].t);
    if (letztes.includes("-") && STRASSENENDE.test(letztes.slice(letztes.lastIndexOf("-") + 1)) && /\p{L}{2}/u.test(letztes.slice(0, letztes.lastIndexOf("-")))) { if (plzDahinter(bis) || !keinStrassenname(letztes)) start = j; }
    else if (ANGEHAENGT.test(letztes) && !KEINE_STRASSE.test(letztes)) start = j;
    else if (STRASSENWORT.test(letztes) && haengt(j - 1)) {
      // „Alte Straße“, „Karl von Ossietzky Straße“, „Karl-Marx-⏎Straße“: höchstens vier Wörter davor
      for (let k = j - 1; k >= 0 && k >= j - 4 && haengt(k); k--) { const t = ohneKlammer(w[k].t); if (NAMENSTEIL.test(t) && !VOR_KEIN_NAME.test(t) && !/[.]$/.test(t.replace(/^\p{Lu}[\p{L}]{0,3}\.$/u, ""))) start = k; else if (!KLEINTEIL.test(t) || start < 0) break; if (t !== w[k].t) break; }
    }
    if (start < 0 && nr[1].replace(/\D.*$/, "").length <= 3 && (NAMENSTEIL.test(letztes) || /^\p{L}+$/u.test(letztes))) {
      // „Straße des 17. Juni“, „Platz der Einheit“, „Allee am Alten Hafen“: vom Straßenwort bis zur Nummer nur Namensteile
      for (let k = j; k >= 0 && k >= j - 6 && haengt(k); k--) { const t = ohneKlammer(w[k].t); if (k < j - 1 && STRASSENWORT.test(t)) { if (KLEINTEIL.test(w[k + 1].t)) start = k; break; } if (!NAMENSTEIL.test(t) && !KLEINTEIL.test(t) && !TAGESZAHL.test(t)) break; }
    }
    if (start < 0) continue;
    const ab = w[start].ab + (w[start].t.length - ohneKlammer(w[start].t).length), name = text.slice(ab, w[j].bis);
    // „Anschrift: …, 24103 Kiel“ ersetzt die Maske selbst; eine Marke davor nähme ihr den Halt, und die ganze Zeile verschwände samt Frist und Betrag
    if (/^\p{Lu}[\p{L}-]*(?: \p{Lu}[\p{L}-]*)*$/u.test(name) && /(?:anschrift|adresse)\s*:[ ]*$/i.test(text.slice(Math.max(0, ab - 20), ab)) && /^,[ ]?\d{5}[ ]\p{Lu}/u.test(text.slice(bis, bis + 12)) && text.indexOf(name) === text.lastIndexOf(name)) continue;
    { const o = PLZ_ORT.exec(text.slice(bis, bis + 80)); if (o) ort.add(o[1]); } // die Marke der Straße nähme der Maske den Halt für den Ort dahinter
    aus.add(text.slice(ab, bis)); aus.add(name); // der Straßenname einer erkannten Anschrift gilt auch ohne Nummer
  }
  // „Fliederweg 12,14“: zwei Hausnummern; die Maske hält „12,14“ für eine Kommazahl. Beträge liegen da schon beiseite, „Radweg 2,5 km“ ist ein Maß
  for (const m of text.matchAll(/(?<![\p{L}-])(?!(?:Ein|Mehr)weg)\p{Lu}[\p{Ll}]{2,30}(?:straße|strasse|str\.|weg|allee|platz|gasse|ring|damm|ufer|chaussee)[ ]{1,3}\d{1,4}[a-z]?(?=,\d{1,4}[a-z]?(?![\p{L}\d])|[.,]\d{5})/gu)) if (!KEINE_HAUSNUMMER.test(text.slice(m.index! + m[0].length).replace(/^,\d+[a-z]?[ ]*/i, "")) && !/^,(?:00|--)/.test(text.slice(m.index! + m[0].length))) aus.add(m[0]);
  return [...[...aus].sort((a, b) => b.length - a.length).map((wert) => ({ art: "ADRESSE", wert })), ...[...ort].map((wert) => ({ art: "ORT", wert }))];
}
/** Werte durch ⟦ART-n⟧ ersetzen (ganzes Wort, nie in einem Platzhalter; gleicher Wert = gleicher Platzhalter). Bis `zurueck` steht im Text nur die Marke ⟦Tn⟧ –
 *  mit drei fertigen Platzhaltern hielte die Maske den Text für schon pseudonymisiert und täte nichts.
 *  `marken` gemeinsam für alle Stücke eines Auftrags: jede Marke ist eindeutig, und eine Angabe der Maske, die eine Marke umschließt („⟦T1⟧, 24103 Kiel“), findet zurück (`markenAufloesen`). */
export function typVerdecken(text: string, werte: Array<{ art: string; wert: string }>, map: Record<string, string>, marken: string[] = []): { text: string; map: Record<string, string>; zurueck: (t: string) => string } {
  const ganz = { ...map };
  for (const { art, wert } of [...werte].sort((a, b) => Number(a.art === "ORT") - Number(b.art === "ORT") || b.wert.length - a.wert.length)) {
    // Postleitzahl und Ort nur direkt hinter der Marke einer Straße: überall ersetzt, verlöre die Maske an anderer Stelle den Halt für die Straße davor („Salzgassc 14 · 21335 …“)
    const re = new RegExp(`${art === "ORT" ? "(?<=⟦T\\d+⟧[ ]{0,3}[,;|·•-]?[ ]{0,3}(?:D-)?)" : ""}(?<![\\p{L}\\p{N}])${esc(wert)}(?![\\p{L}\\p{N}])(?![^⟦⟧]*⟧)`, "gu"); if (!re.test(text)) continue; re.lastIndex = 0;
    let tok = Object.keys(ganz).find((k) => ganz[k] === wert);
    if (!tok) { tok = `⟦${art}-${Math.max(0, ...Object.keys(ganz).map((k) => Number(new RegExp(`^⟦${art}-(\\d+)⟧$`).exec(k)?.[1] || 0))) + 1}⟧`; ganz[tok] = wert; }
    const m = `⟦T${marken.push(tok)}⟧`; text = text.replace(re, () => m);
  }
  return { text, map: ganz, zurueck: (t) => (marken.length ? t.replace(/⟦T(\d+)⟧/g, (m, n) => marken[+n - 1] ?? m) : t) };
}

/** Werte der Zuordnung, in denen noch eine Marke ⟦Tn⟧ steht, auf den echten Text bringen (sonst käme beim Zurückführen „⟦T1⟧, 24103 Kiel“ heraus). */
export const markenAufloesen = (map: Record<string, string>, marken: readonly string[]): Record<string, string> => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, typeof v === "string" && v.includes("⟦T") ? v.replace(/⟦T(\d+)⟧/g, (m, n) => { const w = marken[+n - 1]; return map[w] ?? (w && !w.startsWith("⟦") ? w : m); }) : v]));

/** Ein gespeicherter Wert, der länger ist, taugt nicht als Suchmuster: ab rund 9000 Zeichen wirft der Browser, und die Fehlermeldung enthält den Wert (Fund HS-WPP, 22.12.2026). */
const WERT_MAX = 300;
/** Lange Einträge in Stücke zu höchstens 200 Zeichen zerlegen (an Leerzeichen); ein einzelnes Wort über der Grenze steht in `ganz` und wird nur wörtlich gesucht. */
export function kurzeWerte(werte: readonly string[]): { kurz: string[]; ganz: string[] } {
  if (werte.every((v) => v.length <= WERT_MAX)) return { kurz: [...werte], ganz: [] };
  const kurz: string[] = [], ganz: string[] = [];
  for (const v of werte) { if (v.length <= WERT_MAX) { kurz.push(v); continue; }
    let teil = ""; for (const w of v.split(/\s+/)) { if (w.length > 200) { ganz.push(w); continue; } if (teil && teil.length + w.length > 200) { kurz.push(teil); teil = ""; } teil = teil ? `${teil} ${w}` : w; } if (teil.length >= 3) kurz.push(teil); }
  return { kurz: [...new Set(kurz)], ganz };
}
/** Zuordnung ohne überlange Werte: jeder steht nur als Merker da (die Nummer bleibt vergeben) und kommt mit `zurueck` wieder. */
export function langeBeiseite(map: Record<string, string>): { map: Record<string, string>; zurueck: (m: Record<string, string>) => Record<string, string> } {
  const lang = Object.entries(map).filter(([, v]) => v.length > WERT_MAX); if (!lang.length) return { map, zurueck: (m) => m };
  const merker = new Map(lang.map(([, v], i) => [`\u0001lang${i}`, v]));
  return { map: { ...map, ...Object.fromEntries(lang.map(([k], i) => [k, `\u0001lang${i}`])) }, zurueck: (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, merker.get(v) ?? v])) };
}
/** Fehler der Maske nie mit ihrem Text weitergeben oder protokollieren – er kann den Wert enthalten, der gerade gesucht wurde. */
export const MASKE_FEHLER = "Die Maske konnte den Text nicht verdecken.";
export function ohneFehlertext<T>(tun: () => T): T { try { return tun(); } catch { throw new Error(MASKE_FEHLER); } }

export function auftragMaskierenBreit(p: Pseudonymisierer, stuecke: Stueck[], korr: Korrektur, vorher: Record<string, string> = {}, o: { /** Text mit unseren eigenen Platzhaltern (Antworten an die KI) */ eigene?: boolean } = {}): { stuecke: Stueck[]; map: Record<string, string> } {
  return ohneFehlertext(() => {
    const v = kurzeWerte(korr.verdecken), b = kurzeWerte(korr.bleibt), l = langeBeiseite(vorher), r = auftragBreit(p, stuecke, { ...korr, verdecken: v.kurz, bleibt: b.kurz }, l.map, o);
    // ein überlanges Wort steht wirklich im Text: so geht er nicht hinaus
    return { map: l.zurueck(r.map), stuecke: v.ganz.length ? r.stuecke.map((s) => (v.ganz.some((w) => (s.text || "").includes(w)) ? { ...s, leck: "ein sehr langer Wert" } : s)) : r.stuecke };
  });
}
function auftragBreit(p: Pseudonymisierer, stuecke: Stueck[], korr: Korrektur, vorher: Record<string, string> = {}, o: { /** Text mit unseren eigenen Platzhaltern (Antworten an die KI) */ eigene?: boolean } = {}): { stuecke: Stueck[]; map: Record<string, string> } {
  korr = { verdecken: korr.verdecken.map(ebnen), bleibt: korr.bleibt.map(ebnen) };
  const klar = stuecke.map((s) => fremdeEntschaerfen(s.text || "", o.eigene ? vorher : {})), roh = stuecke;
  const nummern = [...new Set(klar.flatMap((k) => nummernFunde(k.text)))].filter((n) => !korr.bleibt.some((x) => x.trim() === n));
  const tab = klar.map((k) => tabellenWerte(k.text)), bleibt = new Set(korr.bleibt.map((x) => x.trim().toLowerCase())), extra = [...nummern, ...new Set([...tab.flatMap((x) => x.namen), ...klar.flatMap((k) => unterschriften(k.text))])].filter((x) => !bleibt.has(x.toLowerCase()));
  // Angaben aus Tabellen zuerst (Art im Platzhalter), Namen daraus gelten im ganzen Auftrag
  let vor = vorher; const marken: string[] = [], werte = [...tab.flatMap((x) => x.werte), ...klar.flatMap((k) => [...mailWerte(k.text), ...strassenWerte(k.text)])].filter((x) => { const v = x.wert.toLowerCase(); return ![...bleibt].some((b) => v === b || (/\s/.test(b) && v.endsWith(` ${b}`))); }), typ = klar.map((k) => { const v = typVerdecken(betraegeHalten(k.text, marken, korr.verdecken, korr.bleibt), werte, vor, marken); vor = v.map; return v; });
  const m = maskierenBreit(p, stuecke.map((s, i) => ({ ...s, text: typ[i].text })), extra.length ? { ...korr, verdecken: [...korr.verdecken, ...extra] } : korr, mitMarken(typ.map((v) => v.text).join("\n"), vor));
  const teile = doppelnamenTeile(m.map, klar.map((k) => k.text), korr.verdecken);
  if (teile.length) m.stuecke = m.stuecke.map((s) => { if (!s.fassung) return s; const iv = immerVerdecken(s.fassung, teile, korr.bleibt, m.map); m.map = iv.map; return iv.neu ? { ...s, fassung: iv.text, funde: s.funde + iv.neu, leck: leckNoch(iv.text, s.leck) } : s; });
  // Sicherheitsnetz: hielte die Maske den Text trotzdem für schon pseudonymisiert, geht er nicht hinaus
  let map = markenAufloesen(ohneMarken(m.map), marken);
  const fertig = m.stuecke.map((s, i) => { if (!s.fassung) return s.fassung; const a = anschriftNach(klar[i].text, typ[i].zurueck(s.fassung), map, korr.bleibt); map = a.map; return klar[i].zurueck(a.text); });
  return { map, stuecke: m.stuecke.map((s, i) => ({ ...s, text: roh[i].text, fassung: fertig[i], leck: s.schon ? SCHON_PSEUDO : s.leck })) };
}
/** Maske der Familienakte und breite Ergänzung für Texte ohne fremde Platzhalter. */
function maskierenBreit(p: Pseudonymisierer, stuecke: Stueck[], korr: Korrektur, vorher: Record<string, string>): { stuecke: Stueck[]; map: Record<string, string> } {
  const r0 = auftragMaskieren(p, stuecke, korr, vorher);
  let m0 = r0.map;
  const r = { map: m0, stuecke: r0.stuecke.map((s) => { if (!s.fassung) return s; const v = steuerIdVerdecken(s.fassung, m0); m0 = v.map; const az = aktenzeichenVerdecken(v.text, m0); m0 = az.map; const iv = immerVerdecken(az.text, korr.verdecken, korr.bleibt, m0); m0 = iv.map; return v.neu || az.neu || iv.neu ? { ...s, fassung: iv.text, funde: s.funde + v.neu + az.neu + iv.neu, leck: leckNoch(iv.text, s.leck) } : s; }) };
  r.map = m0;
  // 0.4.45 (HS4/Klaus 17.12.): Arztnamen („Dr. med. Anna Beispiel“, „Dr. Kraus“) sind Personen
  // HS4 17.12. (G2): auch in GROSS („DR. MED. ENNO DISTELKAMP“), „Dres. A und B“, „Dipl.-Med. …“, „Arzt: Name“, „behandelnder Arzt Name“
  const aerzte = [...new Set(stuecke.flatMap((s) => { const t = s.text || "";
    return [
      ...[...t.matchAll(/\b(?:Dr|Dipl\.-Med)\.\s*(?:(?:med|dent|rer\.\s*nat|phil)\.\s*)*((?:[A-ZÄÖÜ][a-zäöüß]+[- ]){0,2}[A-ZÄÖÜ][a-zäöüß]+(?:-[A-ZÄÖÜ][a-zäöüß]+)?)/g)].map((m) => m[1]),
      ...[...t.matchAll(/\bDR\.\s*(?:MED\.\s*|DENT\.\s*)?((?:[A-ZÄÖÜ]{2,}[- ]){0,2}[A-ZÄÖÜ]{2,})/g)].map((m) => m[1]),
      ...[...t.matchAll(/\bDres\.\s*(?:med\.\s*)?([A-ZÄÖÜ][a-zäöüß]+(?:\s*(?:,|und|&)\s*[A-ZÄÖÜ][a-zäöüß]+)*)/g)].flatMap((m) => m[1].split(/\s*(?:,|und|&)\s*/)),
      ...[...t.matchAll(/\b(?:(?:behandelnde[rn]?\s+)?(?:Arzt|Ärztin|Hausarzt|Hausärztin|Zahnarzt|Zahnärztin))\s*:?[ \t]+([A-ZÄÖÜ][a-zäöüß]{2,})(?![\p{L}])/gu)].map((m) => m[1]),
    ].map((x) => x.trim()); }))].filter((x) => x.length >= 3 && !/^(Dr|Med|Praxis|Der|Die|Das|Für)$/i.test(x));
  // HS4 17.12. (D3, wie FA M6): ein Einzelwort-Name aus EINER Datei wird in anderen Dateien nicht als gewöhnliches Wort verdeckt („Im ⟦NAME⟧ sinkt
  // der Abschlag“, „Lange Wartezeiten …“) – dort nur im Namenszusammenhang (nach Herr/Frau/Dr./Familie). Mehrwort-Namen gelten überall.
  const texte = stuecke.map((s) => s.text || "");
  const profilB = { personen: korr.verdecken, stellen: [], nieVerdecken: korr.bleibt };
  const alleWerte = [...moeglicheNamen(p, texte, profilB), ...aerzte.filter((a) => !korr.bleibt.includes(a))];
  if (!alleWerte.length) return r;
  const einzel = (w: string) => !/\s/.test(w.trim());
  const eigene = stuecke.map((s) => new Set(s.text ? [...moeglicheNamen(p, [s.text], profilB, texte.join("\n")), ...aerzte.filter((a) => (s.text || "").includes(a))] : []));
  let map = r.map;
  const fertig = r.stuecke.map((s, i) => {
    if (!s.fassung) return s;
    const hier = alleWerte.filter((w) => !einzel(w) || eigene[i].has(w));
    const b = breitVerdecken(s.fassung, hier, map);
    map = b.map;
    // Einzelwörter aus anderen Dateien nur nach Anrede/Titel
    const fremd = alleWerte.filter((w) => einzel(w) && !eigene[i].has(w));
    let text = b.text, neu = b.neu;
    for (const w of fremd) {
      const re = new RegExp(`((?:Herrn?|Frau|Dr\\.|Familie|Fam\\.)\\s+)${esc(w)}(?![\\p{L}\\p{N}])`, "gu");
      if (!re.test(text)) continue;
      const tok = Object.keys(map).find((k) => map[k] === w) || (() => { const n = Math.max(0, ...Object.keys(map).map((k) => Number(/^⟦NAME-(\d+)⟧$/.exec(k)?.[1] || 0))) + 1; const t = `⟦NAME-${n}⟧`; map = { ...map, [t]: w }; return t; })();
      re.lastIndex = 0; text = text.replace(re, (_m, vor: string) => { neu++; return vor + tok; });
    }
    return { ...s, fassung: text, funde: s.funde + neu };
  });
  return { stuecke: fertig, map };
}

/** Die Maske @ FA e86aa65 nimmt einen Doppelnamen als Ganzes; ein Teil davon, der allein steht („Lüdtke auch“ nach „Mara Müller-Lüdtke“), blieb danach lesbar.
 *  Jeder Teil eines verdeckten Doppelnamens gilt darum auch einzeln. Nicht bei Gebieten und Einrichtungen (Hinweis PB): „Verkehrsverbund Rhein-Main“,
 *  „Bezirk Tempelhof-Schöneberg“ – sonst wäre „Main“ überall verdeckt. Nach einer Anrede oder im Profil zählt der Name immer. */
const GEBIET = /(?:verbund|bahn|bezirk|kreis|region|raum|gebiet|gemeinde|stadt|ortsteil|stadtteil|klinik|klinikum|krankenhaus|verein|verband|werke?|gruppe|flughafen|messe|linie|strecke|straße|netz|metropolregion|kammer|gericht|amt|landkreis|bundesland|hochschule|universität|schule|bank|kasse)$/iu;
export function doppelnamenTeile(map: Record<string, string>, texte: readonly string[], profil: readonly string[] = []): string[] {
  const bekannt = new Set(profil.flatMap((n) => n.toLowerCase().split(/\s+/)).filter((w) => w.includes("-"))), alles = texte.join("\n");
  const gebiet = (v: string) => {
    if (v.toLowerCase().split(/\s+/).some((w) => bekannt.has(w))) return false;
    const vorn = [...alles.matchAll(new RegExp(`(?:([\\p{L}.-]+)[ \\t]+)?(?<![\\p{L}\\p{N}-])${esc(v).replace(/\s+/g, "\\s+")}(?![\\p{L}\\p{N}])`, "gu"))].map((m) => m[1] || "");
    if (vorn.some((w) => ANREDE_WORT.test(w.replace(/\.$/, "")))) return false;
    // 0.4.56: steht der Doppelname daneben auch ohne „Bezirk“ davor („Müller-Lüdtke zahlt“), ist er ein Name – die Maske nahm nur „Bezirk Müller-Lüdtke“ als Ganzes
    const [erst, doppel, ...rest] = v.split(/\s+/);
    if (doppel?.includes("-") && !rest.length && GEBIET.test(erst) && [...alles.matchAll(new RegExp(`(?:([\\p{L}.-]+)[ \\t]+)?(?<![\\p{L}\\p{N}-])${esc(doppel)}(?![\\p{L}\\p{N}-])`, "gu"))].some((m) => !m[1] || !GEBIET.test(m[1]))) return false;
    return v.split(/\s+/).some((w) => !w.includes("-") && GEBIET.test(w)) || (vorn.length > 0 && vorn.every((w) => GEBIET.test(w)));
  };
  return [...new Set(Object.entries(map).filter(([k, v]) => /^⟦(?:NAME|PERSON)-\d+⟧$/.test(k) && typeof v === "string" && v.includes("-") && !/[\d@]/.test(v) && !gebiet(v))
    .flatMap(([, v]) => v.split(/[\s,]+/).filter((w) => w.includes("-")).flatMap((w) => w.split("-"))).filter((w) => /^\p{Lu}\p{L}{2,}$/u.test(w) && namensWort(w)))];
}
/** Dasselbe Netz für ein Tor (Co-Pilot): Text entschärfen, verdecken lassen, eigene Platzhalter zurücksetzen. */
export function torSichern<E extends { text: string; map: Record<string, string>; leck: string | null }>(verdecken: (text: string, map: Record<string, string>) => E): (text: string, map: Record<string, string>) => E {
  return (text, map) => { const k = fremdeEntschaerfen(text, map), r = verdecken(k.text, map); return { ...r, text: k.zurueck(r.text), leck: istPseudonymisiert(k.text) ? SCHON_PSEUDO : r.leck }; };
}

// 0.4.51 (HS5 22.12.2026, Datenschutz): ein Name ohne Anrede („Zahlt Finkenstedt mehr?“, „Vertrag Finkenstedt.pdf“) sieht für die Maske wie ein gewöhnliches
// Wort aus – das Dokument („Frau Finkenstedt“) oder die Zuordnung des Auftrags verrät ihn aber. Beides wird hier ausgewertet.
const WORT = /\p{L}[\p{L}'’-]*\p{L}/gu, ANREDE_WORT = /^(herrn?|frau|familie|fam|dr|prof|eheleute|sehr|geehrte[rn]?|liebe[rn]?|hallo|von|van|an|für)$/i;
const namensWort = (w: string) => w.length >= 3 && !ANREDE_WORT.test(w) && !istStopp(w) && !istStopp(w.toLowerCase()) && !istFachWort(w[0].toUpperCase() + w.slice(1));
const NAMENS_TOKEN = /^⟦(?:NAME|PERSON)-\d+⟧$/;
const imWort = (w: string, flags: string) => new RegExp(`(?<![\\p{L}\\p{N}])${esc(w).replace(/\s+/g, "\\s+")}(?=(?:s|es|['’]s?)?(?![\\p{L}\\p{N}]))`, flags);

/** Welche Wörter aus `text` (Frage, Dateiname) in `quellen` (Dokumenttexte) als Name stehen: die Namen, so wie das Dokument sie nennt. */
export function verrateneNamen(text: string, quellen: Iterable<string>, verdecken: (text: string, map: Record<string, string>) => { map: Record<string, string> }): string[] {
  text = ebnen(text);
  const offen = new Set([...new Set((text.replace(/⟦[^⟧]*⟧/g, " ").match(WORT) || []).flatMap((w) => [w, ...w.split("-")]))].filter(namensWort).map((w) => w.replace(/['’]s?$/, "").toLowerCase()));
  // Genitiv in der Frage („Finkenstedts Miete“)
  for (const w of [...offen]) if (w.length >= 5 && w.endsWith("s")) offen.add(w.slice(0, -1));
  const versuche = new Map<string, number>(), aus = new Set<string>();
  for (const roh of quellen) {
    if (!offen.size) break;
    const q = ebnen(roh);
    const klein = q.toLowerCase();
    for (const w of [...offen]) {
      if (!klein.includes(w)) continue;
      for (const m of q.matchAll(imWort(w, "giu"))) {
        const n = versuche.get(w) || 0; if (n >= 60) { offen.delete(w); break; }
        if (/^\p{Ll}/u.test(m[0])) continue;
        versuche.set(w, n + 1);
        const a = m.index!, werte = Object.values(verdecken(q.slice(Math.max(0, a - 60), a + w.length + 40), {}).map).filter((v) => typeof v === "string" && imWort(w, "iu").test(v) && v.length <= 60 && !/\d/.test(v));
        if (werte.length) { for (const v of werte) aus.add(v.replace(/\s+/g, " ").trim()); aus.add(m[0]); offen.delete(w); break; }
      }
    }
  }
  return [...aus];
}

/** Kleingeschriebene Namen in einer Frage („und gerlinde?“) so schreiben, wie das Dokument sie nennt – die Maske liest kleine Wörter nicht als Namen. */
export const namenGross = (text: string, namen: readonly string[]): string => namen.map(ebnen).reduce((t, n) => (n.length < 4 || KLEIN_WORT.has(n.toLowerCase()) || !namensWort(n) || /\s/.test(n) ? t : t.replace(imWort(n, "giu"), (m) => (/^\p{Ll}/u.test(m) ? n : m))), ebnen(text));

/** Setzt in `text` die Namen ein, die `map` schon kennt – auch einzeln („Finkenstedt“ für „Gerlinde Finkenstedt“), damit die KI denselben Platzhalter
 *  sieht. `rest`: Namensteile, die nicht eindeutig sind oder zu jemand anderem gehören („Ole Finkenstedt“) – sie bekommen einen eigenen Platzhalter. */
export function bekannteNamen(text: string, map: Record<string, string>): { text: string; rest: string[] } {
  const namen = Object.entries(map).filter(([k, v]) => NAMENS_TOKEN.test(k) && typeof v === "string" && v.trim().length >= 3).sort((a, b) => b[1].length - a[1].length);
  let t = ebnen(text); const teile = new Map<string, Set<string>>(), rest = new Set<string>();
  const gross = (m: string, w: string) => /^\p{Lu}/u.test(m) || kleinErlaubt(w);
  /** Steht direkt daneben ein weiteres Namenswort („Ole Finkenstedt“)? Dann ist es ein anderer oder längerer Name. */
  const paar = (m: string, a: number, ganz: string): string | null => {
    const vor = /(\p{Lu}[\p{L}-]+)[ \t]+$/u.exec(ganz.slice(0, a))?.[1], nach = /^[ \t]+(\p{Lu}[\p{L}-]+)/u.exec(ganz.slice(a + m.length))?.[1];
    return vor && namensWort(vor) ? `${vor} ${m}` : nach && namensWort(nach) ? `${m} ${nach}` : null;
  };
  for (const [k, v] of namen) {
    t = t.replace(imWort(v.trim(), "giu"), (m, ...x) => { if (!gross(m, v.trim())) return m; const zu = /\s/.test(v.trim()) ? null : paar(m, x[0] as number, x[1] as string); if (zu) { rest.add(zu); rest.add(m); return m; } return k; });
    if (/\s/.test(v.trim())) for (const w of v.match(WORT) || []) if (namensWort(w)) teile.set(w.toLowerCase(), (teile.get(w.toLowerCase()) || new Set()).add(k));
  }
  for (const [w, ks] of teile) t = t.replace(imWort(w, "giu"), (m, ...x) => {
    if (!gross(m, w)) return m;
    const zu = paar(m, x[0] as number, x[1] as string); if (zu) { rest.add(zu); rest.add(m); return m; }
    if (ks.size === 1) return [...ks][0];
    rest.add(m); return m;
  });
  return { text: t, rest: [...rest].sort((a, b) => b.length - a.length) };
}

/** Nummern in Getipptem (dieselben Muster wie PseudoDoc `freiFunde`): IBAN klein geschrieben oder mit Tippfehler, Telefon ab sieben Ziffern auch ohne Lücke. Richtige IBANs verdeckt die Maske selbst. */
const getippteNummern = (text: string): string[] => [...new Set([...(text.match(/(?<![\p{L}\p{N}])[a-z]{2}\d{2}(?:[ -]?\d{2,4}){3,8}(?!\d)/giu) || []).filter((v) => !/^[A-Z]{2}\d/.test(v) || !ibanStimmt(v.replace(/-/g, ""))),
  ...(text.match(/(?<![\d.,\p{L}-])(?:\+|\(0|0)[\d ()/-]{5,24}\d(?!\d|[.,]\d)/gu) || []).filter((v) => v.replace(/\D/g, "").length >= 7)])].map((x) => x.trim());
/** Getippter Text an die KI (eigener Auftrag, Antworten): dieselbe Zuordnung wie der Auftrag. `leck`: so geht er nicht hinaus. */
export function getipptVerdecken(p: Pseudonymisierer, text: string, map: Record<string, string>, korr: Korrektur = { verdecken: [], bleibt: [] }): { text: string; map: Record<string, string>; leck: string | null } {
  try { const l = langeBeiseite(map), r = getipptBreit(p, text, l.map, { ...korr, verdecken: kurzeWerte(korr.verdecken).kurz, bleibt: kurzeWerte(korr.bleibt).kurz }); return { ...r, map: l.zurueck(r.map) }; } catch { return { text: "", map, leck: MASKE_FEHLER }; }
}
function getipptBreit(p: Pseudonymisierer, text: string, map: Record<string, string>, korr: Korrektur = { verdecken: [], bleibt: [] }): { text: string; map: Record<string, string>; leck: string | null } {
  if (!text.trim()) return { text: "", map, leck: null };
  // zuerst glätten wie in den Dokumenten: `freiVerdecken` kennt weder besondere Leerzeichen noch den Schutz vor langen Bindestrich-Ketten
  text = ebnen(text); korr = { verdecken: korr.verdecken.map(ebnen), bleibt: korr.bleibt.map(ebnen) };
  // „darf bleiben“ gilt auch hier: solche Wörter liegen während der Masken beiseite (als eigener Platzhalter) und kommen danach unverändert wieder
  const liegt: string[] = [], marke = (i: number) => `⟦BLEIBT-${i}⟧`;
  const roh = korr.bleibt.map((x) => x.trim()).filter((x) => x.length >= 2).sort((x, y) => y.length - x.length)
    .reduce((t, x) => t.split(/(⟦[^⟧]*⟧)/).map((stueck, i) => (i % 2 ? stueck : stueck.replace(imWort(x, "giu"), (m) => marke(liegt.push(m))))).join(""), text.replace(/⟦BLEIBT-(\d+)⟧/g, "[BLEIBT-$1]"));
  const vorher = { ...map, ...Object.fromEntries(liegt.map((_, i) => [marke(i + 1), `\u0001bleibt${i + 1}`])) };
  const b = bekannteNamen(roh, vorher), k = { ...korr, verdecken: [...korr.verdecken, ...b.rest] };
  // Nummern in Getipptem großzügiger als in Dokumenten (Handynummer ohne Lücke, IBAN klein oder mit Tippfehler) – gleich als „immer verdecken“ mitgegeben. `freiVerdecken` als
  // eigener Durchgang davor oder danach zerlegte Straßen und nahm hinter „Anschrift:“ die ganze Zeile
  const m = auftragMaskierenBreit(p, [{ kennung: "A01", pfad: "getippt", art: "text", text: b.text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false } as Stueck], { ...k, verdecken: [...k.verdecken, ...getippteNummern(b.text)] }, vorher, { eigene: true });
  const s = m.stuecke[0], ganz: Record<string, string> = { ...map, ...m.map }; for (const t of Object.keys(ganz)) if (/^⟦BLEIBT-/.test(t)) delete ganz[t];
  return { text: (s?.fassung || "").replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, "").replace(/⟦BLEIBT-(\d+)⟧/g, (_, n) => liegt[+n - 1] ?? ""), map: ganz, leck: s?.fassung ? s.leck : "Der Text" };
}

/** Der freie „Eigene Auftrag“ für `auftragText` (PseudoDoc f4bcd84): erst die breite Maske des Organizers mit denselben Platzhaltern, dann
 *  `freiVerdecken` – nur dessen Objekt nimmt der Auftrag an (nie kopieren oder speichern). `map` für den Rückweg merken; bei `leck` nicht hinausgeben. */
export function eigenerAuftrag(p: Pseudonymisierer | null | undefined, text: string, map: Record<string, string>, korr: Korrektur): { frei: VerdeckterText | null; map: Record<string, string>; leck: string | null } {
  if (!text.trim()) return { frei: null, map, leck: null };
  if (!p) return { frei: null, map, leck: "Maske nicht geladen" };
  try { const l = langeBeiseite(map), r = auftragFrei(p, text, l.map, { ...korr, verdecken: kurzeWerte(korr.verdecken).kurz, bleibt: kurzeWerte(korr.bleibt).kurz }); return { ...r, map: l.zurueck(r.map) }; } catch { return { frei: null, map, leck: MASKE_FEHLER }; }
}
function auftragFrei(p: Pseudonymisierer, text: string, map: Record<string, string>, korr: Korrektur): { frei: VerdeckterText | null; map: Record<string, string>; leck: string | null } {
  const g = getipptVerdecken(p, text, map, korr); if (g.leck) return { frei: null, map, leck: g.leck };
  // Zuordnungen, die ein freigegebenes Wort enthalten („Brink“ bei „Ole Brink darf bleiben“), behalten nur ihre Nummer – sonst würde es hier wieder ersetzt
  const frei = new Set(korr.bleibt.flatMap((x) => x.toLowerCase().split(/\s+/)).filter(Boolean));
  const ohne = Object.fromEntries(Object.entries(g.map).map(([t, w], i) => [t, w.toLowerCase().split(/\s+/).some((x) => frei.has(x)) ? `\u0001frei${i}` : w]));
  const f = freiVerdecken(p, g.text, korr, ohne);
  return { frei: f.frei, map: { ...f.map, ...g.map }, leck: f.leck || (f.frei ? null : "Der Text") };
}
