// Breite Ergänzung zur Maske – nur im Datei-Organizer (nicht gepinnt, gehört nicht zur Maske der Familienakte).
// Seit Familienakte 2.28.115 ist die Maske „eng“ (Klaus 01.12.2026): ein Name wird nur verdeckt, wenn die Akte ihn kennt oder er an
// einer Namensstelle steht (Anrede, Titel, Grußformel am Zeilenende, Empfängerzeile „An Vorname Nachname“, „Familie …“). Zwei
// großgeschriebene Wörter allein meldet sie nur noch als „möglich“. Die Akte hat ihr Profil (Personen der Akte) – der Organizer hat
// keins. Ohne diese Ergänzung gingen hier Namen lesbar an die KI, die bis 0.4.40 verdeckt waren („Mit freundlichen Grüßen Ole Brink,
// Hausverwaltung …“, „An: Mara Testfeld, Lindenweg 12“, „Vereinbarung zwischen Ole Brink und …“).
// Darum verdeckt der Organizer nach der Maske alles „Mögliche“ – so wie die Maske bis 0.4.40: das ganze Wortpaar wird ein Platzhalter
// ⟦NAME-n⟧ (kein Namensteil einzeln, kein Nachname allein – sonst würde „Beispielstadt“ verdeckt, nur weil „Lea Beispiel“ vorkommt).
// Was irgendwo mit Rechtsform steht („Stadtwerke Nordheim“ neben „Stadtwerke Nordheim GmbH“) und was bleiben soll, bleibt lesbar.
import { istPseudonymisiert, maskieren, type MaskeProfil } from "./maske/maske.ts";
import { istStopp } from "./maske/namensmuster.ts";
import type { Pseudonymisierer } from "./maske/ki-auftrag.ts";
import { auftragMaskieren, type Korrektur, type Stueck } from "./pseudo/auftrag.ts";

// 0.4.52 (HS5 22.12.2026, Datenschutz): die Maske erkennt nur gewöhnliche Zeichen. Geschützte und schmale Leerzeichen (Word und PDF setzen sie gern in Namen und
// Nummern) ließen Telefonnummer und Nachnamen lesbar, andere unsichtbare Zeichen und breite Ziffern jede Angabe. Darum wird jeder Text zuerst eingeebnet.
const ZIFFERN = [0x660, 0x6f0, 0x7c0, 0x966]; // Ziffernreihen anderer Schriften
/** Zahlengruppen einer IBAN oder Telefonnummer mit mehreren Leerzeichen, Tabulator oder (IBAN) Zeilenende dazwischen (Texterkennung, Tabellen) – nur dort, Spalten bleiben Spalten. */
const GRUPPEN = /(?<![\p{L}\p{N}])[A-Z]{2}\d{2}(?:[ \t]{0,4}[ \t\n][ \t]{0,4}[A-Z0-9]{4}){3,7}(?:[ \t]{0,4}[ \t\n][ \t]{0,4}\d{1,3}(?![\p{L}\p{N}]))?(?![\p{L}\p{N}])|(?<![\p{L}\p{N}.,])(?:\+\d{2}[ \t]{1,4}\d{2,5}|0\d{2,4})(?:[ \t]{1,4}\d{2,8}){1,4}(?![\p{L}\p{N}]|[.,]\d)/gu;
export function ebnen(roh: string): string {
  return roh.replace(/\r\n?|[\u0085\u2028\u2029]/g, "\n")
    // Trennung am Zeilenende: „Flieder-⏎weg“ → „Fliederweg“; „Haupt-⏎und Nebenkosten“ bleibt
    .replace(/\u00AD[ \t]*\n[ \t]*/g, "").replace(/(?<=\p{L})[-\u2010\u2011][ \t]*\n[ \t]*(?=\p{Ll})(?!(?:und|oder|bzw|sowie|bis|noch)(?!\p{L}))/gu, "")
    .replace(/[\p{Default_Ignorable_Code_Point}\p{Cf}]/gu, "").normalize("NFC")
    .replace(/[\uFF01-\uFF5E\u{1D400}-\u{1D7FF}]/gu, (c) => c.normalize("NFKC"))
    .replace(/\p{Nd}/gu, (c) => { const n = c.codePointAt(0)!, ab = ZIFFERN.find((z) => n >= z && n < z + 10); return ab === undefined ? c : String(n - ab); })
    .replace(/[\p{Zs}]/gu, " ").replace(/[\u2010-\u2012\u2212\uFE63]/g, "-").replace(/(?<=\d)\u2013(?=\d)/g, "-") // der Gedankenstrich im Satz bleibt
    .replace(GRUPPEN, (m) => m.replace(/\s+/g, " "));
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

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// 0.4.45 (Klaus 17.12.2026, Lohnsteuerbescheinigung): Formular- und Fachwörter sind keine Namen. „Einbehaltene Lohnsteuer“, „Steuerklasse Faktor“,
// „Arbeitgeberanteil zur Rentenversicherung“ wurden als Wortpaar ⟦NAME-n⟧ verdeckt – die KI sah dann nicht, was für ein Schriftstück es ist.
// Ein „möglicher Name“ bleibt lesbar, wenn eines seiner Wörter ein Fachwort ist (Endung oder Anfang wie unten) oder ein kleingeschriebenes
// Füllwort enthält („zur“, „des“) – echte Personennamen haben beides nicht.
const FACH_ENDE = /(steuer|steuern|lohn|löhne|gehalt|zuschlag|freibetrag|freibeträge|klasse|faktor|versicherung|anteil|beitrag|beiträge|betrag|beträge|bescheinigung|merkmal|merkmale|nummer|summe|zeitraum|verhältnis|verhältnisses|abzug|abzüge|bezüge|rente|kasse|amt|geld|kosten|gebühr|gebühren|miete|zins|zinsen|prämie|leistung|leistungen|forderung|zahlung|einkommen|einkünfte|arbeitnehmer|arbeitnehmers|arbeitgeber|arbeitgebers|vertrag|bescheid|rechnung|abrechnung|mitteilung|nachweis|erklärung|zulage|pauschale|entgelt|vergütung|bonus|urlaub|stunden|monat|jahr|datum|tage)$/i;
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
const istEigenschaft = (x: string) => EIGENSCHAFT.test(x) || /^(neu|alt|erst|zweit|dritt|letzt|nächst|groß|klein|hoch|voll)(e|er|es|en|em)$/i.test(x)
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
  const telefon = (text.match(/(?<![\p{L}\p{N}])(?:\+\d{2}[ ]?)?\(0\d{0,5}\)[ /-]?\d(?:[ /-]?\d){4,}(?![\p{L}\p{N}]|[.,]\d)/gu) || []);
  return [...new Set([...iban, ...telefon])].sort((a, b) => b.length - a.length);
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
  return { namen: [...namen], werte: [...werte].map(([wert, art]) => ({ art, wert })) };
}
/** Ganze Mail-Adressen: kennt die Maske die Person, machte sie aus „mara@example.test“ nur „⟦NAME-1⟧@example.test“. */
export const mailWerte = (text: string): Array<{ art: string; wert: string }> => [...new Set(text.match(/(?<![\p{L}\p{N}._%+-])[\p{L}\p{N}._%+-]{1,64}@[\p{L}\p{N}-]{1,63}(?:\.[\p{L}\p{N}-]{1,63}){0,4}\.\p{L}{2,}(?![\p{L}\p{N}])/gu) || [])].map((wert) => ({ art: "MAIL", wert }));
/** Werte durch ⟦ART-n⟧ ersetzen (ganzes Wort, nie in einem Platzhalter; gleicher Wert = gleicher Platzhalter). Bis `zurueck` steht im Text nur die Marke ⟦Tn⟧ –
 *  mit drei fertigen Platzhaltern hielte die Maske den Text für schon pseudonymisiert und täte nichts. */
export function typVerdecken(text: string, werte: Array<{ art: string; wert: string }>, map: Record<string, string>): { text: string; map: Record<string, string>; zurueck: (t: string) => string } {
  const ganz = { ...map }, marken: string[] = [];
  for (const { art, wert } of [...werte].sort((a, b) => b.wert.length - a.wert.length)) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${esc(wert)}(?![\\p{L}\\p{N}])(?![^⟦⟧]*⟧)`, "gu"); if (!re.test(text)) continue; re.lastIndex = 0;
    let tok = Object.keys(ganz).find((k) => ganz[k] === wert);
    if (!tok) { tok = `⟦${art}-${Math.max(0, ...Object.keys(ganz).map((k) => Number(new RegExp(`^⟦${art}-(\\d+)⟧$`).exec(k)?.[1] || 0))) + 1}⟧`; ganz[tok] = wert; }
    const m = `⟦T${marken.push(tok)}⟧`; text = text.replace(re, () => m);
  }
  return { text, map: ganz, zurueck: (t) => (marken.length ? t.replace(/⟦T(\d+)⟧/g, (m, n) => marken[+n - 1] ?? m) : t) };
}

export function auftragMaskierenBreit(p: Pseudonymisierer, stuecke: Stueck[], korr: Korrektur, vorher: Record<string, string> = {}, o: { /** Text mit unseren eigenen Platzhaltern (Antworten an die KI) */ eigene?: boolean } = {}): { stuecke: Stueck[]; map: Record<string, string> } {
  korr = { verdecken: korr.verdecken.map(ebnen), bleibt: korr.bleibt.map(ebnen) };
  const klar = stuecke.map((s) => fremdeEntschaerfen(s.text || "", o.eigene ? vorher : {})), roh = stuecke;
  const nummern = [...new Set(klar.flatMap((k) => nummernFunde(k.text)))].filter((n) => !korr.bleibt.some((x) => x.trim() === n));
  const tab = klar.map((k) => tabellenWerte(k.text)), bleibt = new Set(korr.bleibt.map((x) => x.trim().toLowerCase())), extra = [...nummern, ...new Set(tab.flatMap((x) => x.namen))].filter((x) => !bleibt.has(x.toLowerCase()));
  // Angaben aus Tabellen zuerst (Art im Platzhalter), Namen daraus gelten im ganzen Auftrag
  let vor = vorher; const werte = [...tab.flatMap((x) => x.werte), ...klar.flatMap((k) => mailWerte(k.text))].filter((x) => !bleibt.has(x.wert.toLowerCase())), typ = klar.map((k) => { const v = typVerdecken(k.text, werte, vor); vor = v.map; return v; });
  const m = maskierenBreit(p, stuecke.map((s, i) => ({ ...s, text: typ[i].text })), extra.length ? { ...korr, verdecken: [...korr.verdecken, ...extra] } : korr, vor);
  // Sicherheitsnetz: hielte die Maske den Text trotzdem für schon pseudonymisiert, geht er nicht hinaus
  return { map: m.map, stuecke: m.stuecke.map((s, i) => ({ ...s, text: roh[i].text, fassung: klar[i].zurueck(typ[i].zurueck(s.fassung)), leck: s.schon ? SCHON_PSEUDO : s.leck })) };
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

/** Getippter Text an die KI (eigener Auftrag, Antworten): dieselbe Zuordnung wie der Auftrag. `leck`: so geht er nicht hinaus. */
export function getipptVerdecken(p: Pseudonymisierer, text: string, map: Record<string, string>, korr: Korrektur = { verdecken: [], bleibt: [] }): { text: string; map: Record<string, string>; leck: string | null } {
  if (!text.trim()) return { text: "", map, leck: null };
  const b = bekannteNamen(text, map), frei = b.rest.filter((r) => !korr.bleibt.some((x) => x.trim().toLowerCase() === r.toLowerCase()));
  const m = auftragMaskierenBreit(p, [{ kennung: "A01", pfad: "getippt", art: "text", text: b.text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false } as Stueck], { ...korr, verdecken: [...korr.verdecken, ...frei] }, map, { eigene: true });
  const s = m.stuecke[0];
  return { text: (s?.fassung || "").replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, ""), map: m.map, leck: s?.fassung ? s.leck : "Der Text" };
}
