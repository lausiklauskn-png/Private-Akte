// Alltagswörter für die Suche (0.9.70, Wunsch vom 25.12.2026: „such meine Krankschreibung“ fand eine Gehaltsabrechnung, aber keine Arbeitsunfähigkeitsbescheinigung).
// Die gemeinsamen Gruppen (Krankschreibung, Gehaltsabrechnung, Fahrzeugpapiere, TÜV, Bußgeld …) stehen seit Familienakte 2.28.144 in deren Kern (lib/alltagswoerter.ts, im Klon); hier nur, was dort fehlt. Alle Wörter in der Normalform der Suche (klein, ohne Umlautpunkte, ß = ss).
//   worte   = so sagt man es   formen = so steht es im Papier (mehrere Wörter = alle müssen vorkommen)   bereiche = dort liegt es meist, der wahrscheinlichste zuerst
export type SuchAlltag = { worte: string[]; formen: string[]; bereiche: string[] };
const GESUND = "Gesundheit & Pflege", ARBEIT = "Rente, Arbeit & Sozialversicherung", FAMILIE = "Familie & persönliche Dokumente", GELD = "Finanzen & Konten", AMT = "Steuern & Behörden", HAUS = "Haus & Wohnung",
  ENERGIE = "Energie & Versorgung", AUTO = "Auto & Mobilität", VERTRAG = "Verträge & Abonnements", KAUF = "Einkäufe, Rechnungen & Garantien", VERSICHERUNG = "Versicherungen", ERBE = "Erbschaft, Vollmachten & Vorsorge";
export const SUCH_ALLTAG: SuchAlltag[] = [
  { worte: ["perso", "personalausweis"], formen: ["personalausweis"], bereiche: [FAMILIE] },
  { worte: ["pass", "reisepass"], formen: ["reisepass", "kinderreisepass"], bereiche: [FAMILIE, "Reisen & Freizeit"] },
  { worte: ["steuerbescheid"], formen: ["steuerbescheid", "einkommensteuerbescheid", "bescheid einkommensteuer"], bereiche: [AMT] },
  { worte: ["lohnsteuerbescheinigung"], formen: ["lohnsteuerbescheinigung"], bereiche: [AMT, ARBEIT] },
  { worte: ["stromrechnung", "stromabrechnung"], formen: ["stromrechnung", "stromabrechnung", "strom rechnung", "strom abrechnung"], bereiche: [ENERGIE] },
  { worte: ["gasrechnung", "gasabrechnung"], formen: ["gasrechnung", "gasabrechnung", "erdgas rechnung", "erdgas abrechnung"], bereiche: [ENERGIE] },
  { worte: ["wasserrechnung"], formen: ["wasserrechnung", "trinkwasser", "abwasser"], bereiche: [ENERGIE, HAUS] },
  { worte: ["handyrechnung", "telefonrechnung"], formen: ["handyrechnung", "telefonrechnung", "mobilfunk rechnung", "telefon rechnung"], bereiche: [VERTRAG] },
  { worte: ["gez", "rundfunkgebuhr", "rundfunkgebuhren", "rundfunkbeitrag"], formen: ["rundfunkbeitrag", "beitragsservice", "rundfunkgebuhr"], bereiche: [VERTRAG, HAUS] },
  { worte: ["mullgebuhr", "mullgebuhren", "abfallgebuhren"], formen: ["mullgebuhr", "abfallgebuhr", "abfallentsorgung"], bereiche: [HAUS, AMT] },
  { worte: ["krankenkassenkarte", "gesundheitskarte", "versichertenkarte"], formen: ["gesundheitskarte", "versichertenkarte", "krankenkassenkarte"], bereiche: [GESUND, VERSICHERUNG] },
  { worte: ["arztbrief", "arztbericht", "befund"], formen: ["arztbrief", "arztbericht", "befund", "entlassungsbericht", "entlassbrief"], bereiche: [GESUND] },
  { worte: ["rezept", "verordnung"], formen: ["rezept", "verordnung"], bereiche: [GESUND] },
  { worte: ["heiratsurkunde", "eheurkunde", "trauschein"], formen: ["heiratsurkunde", "eheurkunde"], bereiche: [FAMILIE] },
  { worte: ["geburtsurkunde"], formen: ["geburtsurkunde", "abstammungsurkunde"], bereiche: [FAMILIE] },
  // zwei verschiedene Papiere, nie gleichsetzen
  { worte: ["rentenbescheid"], formen: ["rentenbescheid", "rentenanpassung"], bereiche: [ARBEIT] },
  { worte: ["renteninformation", "rentenauskunft"], formen: ["renteninformation", "rentenauskunft"], bereiche: [ARBEIT] },
  { worte: ["mahnung", "zahlungserinnerung"], formen: ["mahnung", "zahlungserinnerung"], bereiche: [KAUF, VERTRAG] },
  { worte: ["arbeitszeugnis"], formen: ["arbeitszeugnis", "zwischenzeugnis"], bereiche: [ARBEIT] },
  { worte: ["patientenverfugung"], formen: ["patientenverfugung"], bereiche: [ERBE, GESUND] },
  { worte: ["testament"], formen: ["testament", "letzter wille"], bereiche: [ERBE] },
  { worte: ["quittung", "kassenbon", "kassenzettel", "bon"], formen: ["quittung", "kassenbon", "kassenzettel", "kassenbeleg"], bereiche: [KAUF] },
];
/** Mehrwort-Ausdrücke → ein Wort der Liste */
export const SUCH_AUSDRUECKE: Array<[RegExp, string]> = [[/\bgelbe[rnms]?\s+(?:schein|zettel)\w*/gi, "krankschreibung"], [/\bgrune[rnms]?\s+(?:karte)\b/gi, "versicherungskarte"], [/\blappen\b/gi, "führerschein"], [/\bblitzer\w*/gi, "bußgeld"]];
/** Beiwerk gesprochener Fragen, das die Wortliste der Suche noch nicht kennt */
export const SUCH_FUELL = new Set(["raus", "heraus", "hier", "da", "gern", "gerne", "brauch", "brauchte", "bräuchte", "liegt", "liegen", "findest", "du", "kannst", "konntest", "sie", "irgendwo", "nochmal", "jetzt", "sehen", "schau", "schaue", "guck", "nachsehen", "nachschauen", "mich", "dir", "doch", "eigentlich", "hatten", "haette", "so", "ja", "nur", "gerade", "eben"]);
/** Woran man den Bereich einer Frage erkennt, wenn kein Papier der Liste genannt ist (Wortanfang oder Wortteil) */
export const SUCH_THEMEN: Array<[string, RegExp]> = [
  [GESUND, /arzt|doktor|praxis|hausarzt|zahn|krank|klinik|befund|impf|pflege|diagnos|medikament|brille|therapie|attest|blutwert|labor/], [VERSICHERUNG, /versicherung|police|haftpflicht|hausrat/], [ARBEIT, /rente|gehalt|lohn|arbeit|zeugnis|sozialversicherung/],
  [GELD, /konto|bank|kredit|darlehen|depot|sparbuch|aktie/], [AMT, /steuer|finanzamt|behorde|bescheid|jobcenter|kindergeld/], [HAUS, /miet|wohnung|vermieter|nebenkosten|betriebskosten|handwerker/], [ENERGIE, /strom|erdgas|heizung|energie|wasser/],
  ["Motorrad", /motorrad/], [AUTO, /auto|kfz|fahrzeug|werkstatt|reifen|tuv/], [VERTRAG, /vertrag|abo\b|handy|internet|mobilfunk|telefon/], [ERBE, /testament|erbe|erbschaft|vollmacht|vorsorge/], ["Reisen & Freizeit", /reise|flug|hotel|urlaub/],
  [FAMILIE, /ausweis|geburt|heirat|schule|kinder|kita/], ["Garten & Grundstück", /garten|grundstuck/], ["Technik, Geräte & Reparaturen", /reparatur|gerat|drucker|computer/], [KAUF, /rechnung|garantie|kauf|quittung|bestellung/],
];
