// KI-Kern der Privaten Akte · Werkzeuge: was die KI bei der App anfragen darf. Die App führt sie aus, nicht die KI.
// Ausgangsstand: Familienakte lib/claudekern/werkzeuge.ts @ ed73a08 (siehe HERKUNFT.md); die Liste ist hier die der Privaten Akte.
// Eine Liste, eine Stelle: was hier nicht steht, kann die KI nicht aufrufen. LESEND führt der Lauf aus. VORSCHLAG führt er
// NICHT aus: daraus wird eine Karte, und erst der Tipp des Nutzers auf „Bestätigen“ ändert etwas.
import type Anthropic from "@anthropic-ai/sdk";

export type LeseName = "suchen" | "unterlage_lesen" | "uebersicht" | "eingang_nachsehen" | "kalender_nachsehen" | "geld_nachsehen" | "mail_suchen" | "mail_lesen" | "seite_lesen";
export type VorschlagName = "termin_vorschlagen" | "erledigt_vorschlagen" | "notiz_vorschlagen" | "einordnen_vorschlagen" | "herausnehmen_vorschlagen"
  | "geld_vorschlagen" | "oeffnen_vorschlagen" | "mail_vorschlagen" | "mail_ablegen_vorschlagen" | "mail_markieren_vorschlagen" | "verbesserung_vorschlagen"
  | "mail_verschieben_vorschlagen" | "mail_senden_vorschlagen" | "mail_papierkorb_vorschlagen";
export type WerkzeugName = LeseName | VorschlagName;

/** Wohin oeffnen_vorschlagen führen darf. Jedes Ziel öffnet nur oder übergibt – keines ändert etwas in der Akte. */
export const OEFFNEN_ZIELE = ["workflow_pdf", "scannen", "datei_organizer", "kalender", "portemonnaie", "private_brain", "familienbuero"] as const;
export type OeffnenZiel = (typeof OEFFNEN_ZIELE)[number];

const schema = (properties: Record<string, unknown>, required: string[]) => ({ type: "object" as const, properties, required, additionalProperties: false });

/** Reihenfolge und Wortlaut sind fest: die Liste steht am Anfang jeder Anfrage und muss im Gespräch gleich bleiben. */
export const WERKZEUGE: Anthropic.Beta.BetaTool[] = [
  // ── lesen ──
  {
    name: "suchen",
    description: "Sucht in der Private Akte der Person nach Unterlagen und Einträgen (Personen, Akten, Fristen, Absender). Rufe es auf, sobald du etwas aus der Akte brauchst und die Kennung der Unterlage noch nicht kennst. Die Suche versteht Alltagswörter, Monate und Datumsangaben; wenige treffende Wörter finden mehr als ein ganzer Satz. Unterlagen kommen mit einer Kennung wie U3 zurück, die du an unterlage_lesen gibst.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ frage: { type: "string", description: "Suchwörter, zum Beispiel „Kfz Versicherung Beitrag 2027“." } }, ["frage"]),
  },
  {
    name: "unterlage_lesen",
    description: "Gibt den geprüften Text einer Unterlage zurück. Rufe es auf, wenn du den Inhalt brauchst und die Kennung aus suchen, eingang_nachsehen oder der Lage kennst. Die App prüft die Unterlage vorher; was eine Warnung trägt, ungeprüft ist oder die Person nicht freigibt, kommt als „gesperrt“ mit dem Grund zurück.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ kennung: { type: "string", description: "Kennung der Unterlage, zum Beispiel U3." } }, ["kennung"]),
  },
  {
    name: "uebersicht",
    description: "Gibt einen Überblick über die Private Akte: Personen, Akten (benannte Fächer, einer Person zugeordnet oder gemeinsam), Bereiche mit Zahl der Unterlagen, Absender und offene Fristen. Rufe es auf, wenn du wissen musst, was es in der Akte gibt, bevor du suchst oder etwas einordnest.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({}, []),
  },
  {
    name: "eingang_nachsehen",
    description: "Zeigt, was im Eingang der Private Akte wartet: Unterlagen, die schon in der Akte liegen, aber noch keiner Akte und keiner Person zugeordnet sind, je mit einer Kennung wie U4, Bereich, Datum und einem kurzen Auszug. Nennt auch, wie viele Übergaben anderer Apps im Pro-Tresor noch nicht abgeholt sind, und die Bereiche, Personen und Akten, in die eingeordnet werden kann. Rufe es auf, wenn die Person nach ihrem Eingang oder ihrer Post fragt („Was wartet im Eingang?“).",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({}, []),
  },
  {
    name: "kalender_nachsehen",
    description: "Zeigt, was im Kalender der Akte ansteht: Termine, Fristen, Aufgaben und Erinnerungen, je mit einer Kennung wie T2, Tag und Uhrzeit, dazu die letzten Notizen. Rufe es auf, wenn die Person fragt, was ansteht oder fällig ist, oder bevor du etwas für einen bestimmten Tag vorschlägst.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ ab: { type: "string", description: "Erster Tag als JJJJ-MM-TT, oder leer für heute." }, tage: { type: "integer", description: "Wie viele Tage ab diesem Tag gezeigt werden, 1 bis 366. Üblich: 7 für eine Woche, 31 für einen Monat." } }, ["ab", "tage"]),
  },
  {
    name: "geld_nachsehen",
    description: "Zeigt das Portemonnaie der Akte für einen Monat: Summe Geld rein und Geld raus, Bestand und die einzelnen Posten (Bargeld und Bank). Rufe es auf, wenn die Person nach Ausgaben, Einnahmen oder einem Posten fragt.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ monat: { type: "string", description: "Monat als JJJJ-MM, oder leer für den laufenden Monat." } }, ["monat"]),
  },
  {
    name: "mail_suchen",
    description: "Sucht im Postfach von Private Brain in der Akte (nur in der Android-App und nur wo ein Konto verbunden ist) nach E-Mails der letzten Tage: Absender und Betreff. Treffer kommen mit einer Kennung wie M3 zurück, die du an mail_lesen gibst. Mit leerer Frage kommen die neuesten Mails. Gibt es kein Postfach oder ist das Internet der App aus, steht das im Ergebnis.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ frage: { type: "string", description: "Wörter aus Absender oder Betreff, zum Beispiel „Hausverwaltung Termin“; leer für die neuesten." }, tage: { type: "integer", description: "Wie viele Tage zurück gesucht wird, 1 bis 365. Üblich: 30." } }, ["frage", "tage"]),
  },
  {
    name: "mail_lesen",
    description: "Gibt den Text einer E-Mail aus dem Postfach zurück (Absender, Datum, Betreff, Text, Namen der Anhänge). Rufe es auf, wenn du den Inhalt brauchst und die Kennung aus mail_suchen oder der Lage kennst. Die Mail gilt danach nicht als gelesen.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ kennung: { type: "string", description: "Kennung der Mail, zum Beispiel M3." } }, ["kennung"]),
  },
  // ── vorschlagen ──
  {
    name: "seite_lesen",
    description: "Liest den sichtbaren Text der Seite, die in der App gerade offen ist (das geöffnete Tool, etwa das Postfach, das Portemonnaie oder Workflow PDF, sonst die Seite der Akte). Rufe es auf, wenn die Person von „dieser Seite“, „hier“ oder dem spricht, was sie gerade sieht. Angaben zu Personen kommen verdeckt.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({}, []),
  },
  {
    name: "termin_vorschlagen",
    description: "Schlägt der Person einen Eintrag im Kalender der Akte vor: eine Frist (etwas muss bis zu einem Tag geschehen, zum Beispiel zahlen oder widersprechen), eine Aufgabe mit Tag oder eine Erinnerung mit Tag und Uhrzeit (die Glocke der App läutet dann). Die App zeigt den Vorschlag als Karte; eingetragen wird erst, wenn die Person ihn bestätigt. Rufe es auf, wenn die Person einen Termin oder eine Erinnerung möchte oder du in einer Unterlage oder Mail eine Frist gefunden hast und sie danach gefragt hat. Nimm das Datum aus der Unterlage, aus der Lage oder aus der Frage; rate keins.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({
      art: { type: "string", enum: ["frist", "aufgabe", "erinnerung"], description: "frist: muss bis zu diesem Tag erledigt sein. aufgabe: an diesem Tag daran denken. erinnerung: zu Tag und Uhrzeit erinnern lassen." },
      titel: { type: "string", description: "Kurze Bezeichnung, zum Beispiel „Nachzahlung Nebenkosten überweisen“." },
      datum: { type: "string", description: "Tag als JJJJ-MM-TT." },
      uhrzeit: { type: "string", description: "Uhrzeit als HH:MM oder leer, wenn keine genannt ist. Eine Erinnerung braucht eine Uhrzeit." },
      kennung: { type: "string", description: "Kennung der Unterlage, zu der der Eintrag gehört (zum Beispiel U3), oder leer." },
    }, ["art", "titel", "datum", "uhrzeit", "kennung"]),
  },
  {
    name: "erledigt_vorschlagen",
    description: "Schlägt vor, einen Eintrag aus kalender_nachsehen als erledigt abzuhaken. Die App zeigt den Vorschlag als Karte; abgehakt wird erst, wenn die Person bestätigt. Rufe es auf, wenn die Person sagt, dass etwas erledigt ist.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ kennung: { type: "string", description: "Kennung des Eintrags aus kalender_nachsehen, zum Beispiel T2." } }, ["kennung"]),
  },
  {
    name: "notiz_vorschlagen",
    description: "Schlägt der Person eine Notiz für die Akte vor. Die App zeigt den Text als Karte; gespeichert wird erst, wenn die Person bestätigt. Rufe es auf, wenn die Person etwas festhalten möchte.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ text: { type: "string", description: "Der Text der Notiz, vollständig ausgeschrieben." } }, ["text"]),
  },
  {
    name: "einordnen_vorschlagen",
    description: "Schlägt vor, eine Unterlage einzuordnen: in einen Bereich, zu einer Person, in eine Akte und mit einem Absender. Fülle nur, was sich ändern soll; der Rest bleibt leer und damit unverändert. Die App zeigt den Vorschlag als Karte; geändert wird erst, wenn die Person bestätigt. Nimm Bereiche und Personen nur so, wie uebersicht oder eingang_nachsehen sie nennen; eine Akte darf neu sein, die App legt sie dann beim Bestätigen an.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({
      kennung: { type: "string", description: "Kennung der Unterlage, zum Beispiel U3." },
      bereich: { type: "string", description: "Name des Bereichs, genau wie genannt, oder leer." },
      person: { type: "string", description: "Wen die Unterlage betrifft (Name einer Person aus der Akte), oder leer." },
      akte: { type: "string", description: "Name der Akte, in die die Unterlage gehört (vorhanden oder neu), oder leer." },
      absender: { type: "string", description: "Von wem die Unterlage stammt (Firma, Behörde), oder leer." },
    }, ["kennung", "bereich", "person", "akte", "absender"]),
  },
  {
    name: "herausnehmen_vorschlagen",
    description: "Schlägt vor, eine Unterlage aus der Akte zu nehmen (Werbung, Newsletter, Doppeltes). Die Datei wird dabei nicht gelöscht, sie zählt nur nicht mehr zur Akte. Die App zeigt den Vorschlag als Karte; es geschieht erst, wenn die Person bestätigt. Rufe es nur für Unterlagen auf, die erkennbar nicht in die Akte gehören, oder wenn die Person es verlangt.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ kennung: { type: "string", description: "Kennung der Unterlage, zum Beispiel U3." } }, ["kennung"]),
  },
  {
    name: "geld_vorschlagen",
    description: "Schlägt einen Posten für das Portemonnaie vor: Geld rein oder Geld raus, mit Betrag, Tag und Bezeichnung. Die App zeigt den Vorschlag als Karte; eingetragen wird erst, wenn die Person bestätigt. Rufe es auf, wenn die Person einen Betrag eintragen möchte. Den Betrag gibst du in Cent an (12,50 € sind 1250).",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({
      richtung: { type: "string", enum: ["rein", "raus"], description: "rein: Einnahme. raus: Ausgabe." },
      cent: { type: "integer", description: "Betrag in Cent, größer als null." },
      datum: { type: "string", description: "Tag als JJJJ-MM-TT." },
      titel: { type: "string", description: "Kurze Bezeichnung, zum Beispiel „Bäcker“." },
      wofuer: { type: "string", description: "Wofür das Geld war (zum Beispiel „Haushalt“), oder leer." },
    }, ["richtung", "cent", "datum", "titel", "wofuer"]),
  },
  {
    name: "oeffnen_vorschlagen",
    description: "Schlägt vor, ein Tool der App zu öffnen oder eine Unterlage dorthin zu geben. Die App zeigt eine Karte; erst der Tipp der Person öffnet. Es ändert nichts in der Akte. Ziele: workflow_pdf (eine Unterlage dort öffnen und bearbeiten), scannen (die Kamera von Workflow PDF), datei_organizer, kalender, portemonnaie, private_brain (das Postfach, mit Kennung die Mail) und familienbuero (eine eigene App: sie wird aufgerufen und bekommt die Unterlage mit). Rufe es auf, wenn die Person etwas in einem Tool öffnen, scannen oder ans Familienbüro geben will.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({
      ziel: { type: "string", enum: [...OEFFNEN_ZIELE], description: "Wohin." },
      kennung: { type: "string", description: "Kennung der Unterlage (U3) oder der Mail (M3), die dort geöffnet oder mitgegeben wird, oder leer." },
    }, ["ziel", "kennung"]),
  },
  {
    name: "mail_vorschlagen",
    description: "Schlägt den Entwurf einer E-Mail vor. Die App zeigt ihn als Karte; bestätigt die Person, öffnet die App das Schreibfenster mit dem Entwurf. Gesendet wird nur von der Person selbst, mit ihrem eigenen Tipp dort. Rufe es auf, wenn die Person eine E-Mail schreiben oder auf eine antworten möchte. Schreibe den Text vollständig aus, mit Anrede und Gruß. Bei einer Antwort gib die Kennung der Mail an; dann darf „an“ leer bleiben und die App setzt den Absender der Mail ein.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({
      an: { type: "string", description: "Adresse des Empfängers, mehrere mit Komma getrennt, oder leer (bei einer Antwort oder wenn die Person sie selbst einträgt)." },
      betreff: { type: "string", description: "Betreff der E-Mail." },
      text: { type: "string", description: "Der ganze Text der E-Mail." },
      kennung: { type: "string", description: "Kennung der Mail, auf die geantwortet wird (zum Beispiel M3), oder leer." },
      anlage: { type: "string", description: "Kennung einer Unterlage der Akte als Anlage (zum Beispiel U3), oder leer." },
    }, ["an", "betreff", "text", "kennung", "anlage"]),
  },
  {
    name: "mail_ablegen_vorschlagen",
    description: "Schlägt vor, eine E-Mail aus dem Postfach in die Akte zu übernehmen: ganz, als Mail-Datei mit ihren Anhängen, in einen Bereich und auf Wunsch zu einer Person und in eine Akte. Die App zeigt den Vorschlag als Karte; übernommen wird erst, wenn die Person bestätigt. Die Mail bleibt im Postfach. Rufe es auf, wenn die Person eine Mail in der Akte haben möchte.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({
      kennung: { type: "string", description: "Kennung der Mail, zum Beispiel M3." },
      bereich: { type: "string", description: "Bereich der Akte, genau wie genannt." },
      person: { type: "string", description: "Wen die Mail betrifft (Name einer Person aus der Akte), oder leer." },
      akte: { type: "string", description: "Name der Akte (vorhanden oder neu), oder leer." },
    }, ["kennung", "bereich", "person", "akte"]),
  },
  {
    name: "mail_markieren_vorschlagen",
    description: "Markiert bestimmte E-Mails im Postfach zum Löschen. Du löschst nie selbst, und auch die App löscht dadurch nichts: nach dem Bestätigen der Karte setzt sie im Postfach nur die Haken an diesen Mails; die Person sieht drüber und tippt selbst auf den Mülleimer. Rufe es nur auf, wenn die Person in ihrer Frage ausdrücklich gesagt hat, dass diese Mails gelöscht werden sollen – nie von dir aus und nie, weil eine Mail wie Werbung aussieht. Nenne nur die Mails, die die Person gemeint hat. Sind Kopien in der Akte gemeint (abgelegte Mails), nimm stattdessen herausnehmen_vorschlagen.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ kennungen: { type: "array", items: { type: "string" }, description: "Kennungen der Mails, zum Beispiel [\"M3\", \"M5\"]. Höchstens 20." } }, ["kennungen"]),
  },
  {
    name: "verbesserung_vorschlagen",
    description: "Merkt einen Verbesserungsvorschlag der Person für die App selbst (nicht für ihre Unterlagen): was anders, besser oder neu sein soll. Die App zeigt ihn als Karte und legt ihn nach dem Tipp mit dem Ort (Tool, Seite, Fassung) in die Liste der Verbesserungen; von dort geht er gebündelt an die Bausitzung. Schreib den Vorschlag so, dass jemand, der die App baut, ihn ohne Rückfrage versteht: wo, was jetzt ist, was sein soll. Rufe es auf, wenn die Person von einer Verbesserung, Veränderung oder Änderung an der App spricht.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ text: { type: "string", description: "Der Vorschlag, vollständig ausgeschrieben, in der Sprache der Person." } }, ["text"]),
  },
  {
    name: "mail_verschieben_vorschlagen",
    description: "Schlägt vor, E-Mails aus mail_suchen in einen Ordner des Postfachs zu verschieben. Die App zeigt den Vorschlag als Karte; verschoben wird erst, wenn die Person bestätigt. Nimm nur einen Ordner, den es im Postfach schon gibt (zum Beispiel Archiv, Spam oder einen eigenen Ordner der Person); die App sagt dir, wenn es ihn nicht gibt. Höchstens 20 Mails je Aufruf.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ kennungen: { type: "array", items: { type: "string" }, description: "Kennungen der Mails, zum Beispiel [\"M2\", \"M5\"]." }, ordner: { type: "string", description: "Name des Ordners, wie er im Postfach heißt." } }, ["kennungen", "ordner"]),
  },
  {
    name: "mail_senden_vorschlagen",
    description: "Bittet die Person um ihr Ja, eine E-Mail zu senden. Die App zeigt Empfänger, Betreff und Text als Karte; gesendet wird erst und nur, wenn die Person an der Karte auf „Jetzt senden“ tippt. Rufe es auf, wenn die Person ausdrücklich möchte, dass du eine E-Mail für sie sendest. Schreibe den Text vollständig und ohne eckige Klammern mit Lücken; was du nicht weißt, fragst du vorher nach.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({
      an: { type: "string", description: "Adresse des Empfängers, mehrere mit Komma getrennt; leer nur bei einer Antwort (dann setzt die App den Absender der Mail ein)." },
      betreff: { type: "string", description: "Betreff der E-Mail." },
      text: { type: "string", description: "Der ganze Text der E-Mail." },
      kennung: { type: "string", description: "Kennung der Mail, auf die geantwortet wird (zum Beispiel M3), oder leer." },
      anlage: { type: "string", description: "Kennung einer Unterlage der Akte als Anlage (zum Beispiel U3), oder leer." },
    }, ["an", "betreff", "text", "kennung", "anlage"]),
  },
  {
    name: "mail_papierkorb_vorschlagen",
    description: "Bittet die Person um ihr Ja, E-Mails in den Papierkorb des Postfachs zu legen. Die App zeigt die Mails als Karte; verschoben wird erst und nur, wenn die Person an der Karte auf „In den Papierkorb“ tippt. Endgültig gelöscht wird nichts. Rufe es nur auf, wenn die Person in ihrer Nachricht ausdrücklich verlangt, dass Mails gelöscht werden, und nur für die Mails, die sie meint. Höchstens 20 Mails je Aufruf.",
    strict: true,
    eager_input_streaming: true,
    input_schema: schema({ kennungen: { type: "array", items: { type: "string" }, description: "Kennungen der Mails, zum Beispiel [\"M2\", \"M5\"]." } }, ["kennungen"]),
  }
];

/** Werkzeuge, die nur lesen. Nur diese führt der Lauf aus. */
export const LESEND: ReadonlySet<string> = new Set<LeseName>(["suchen", "unterlage_lesen", "uebersicht", "eingang_nachsehen", "kalender_nachsehen", "geld_nachsehen", "mail_suchen", "mail_lesen", "seite_lesen"]);
/** Werkzeuge, aus denen eine Karte wird. Der Lauf führt sie nicht aus. */
export const VORSCHLAG: ReadonlySet<string> = new Set<VorschlagName>(["termin_vorschlagen", "erledigt_vorschlagen", "notiz_vorschlagen", "einordnen_vorschlagen", "herausnehmen_vorschlagen",
  "geld_vorschlagen", "oeffnen_vorschlagen", "mail_vorschlagen", "mail_ablegen_vorschlagen", "mail_markieren_vorschlagen", "verbesserung_vorschlagen",
  "mail_verschieben_vorschlagen", "mail_senden_vorschlagen", "mail_papierkorb_vorschlagen"]);
export const istLesend = (name: string): name is LeseName => LESEND.has(name);

/* ══ Werkzeugliste zum Abhaken (Klaus 01.12.2026, F12) ═══════════════════════════════════════════════════════════════════════
 * Der Werkzeugkasten gehört der App, nicht einer KI: nur Angehaktes geht an die KI (zuschnitt.werkzeuge), den Aufruf eines
 * ausgeschalteten Werkzeugs weist der Lauf ab. Ab Werk aus ist die Papierkorb-Stufe; ein Werkzeug, das hier keinen Eintrag
 * hat (jedes künftige), ist aus, bis es jemand anhakt. */
export type WerkzeugGruppe = "lesen" | "vorschlagen" | "bedarf" | "go";
export const GRUPPEN_TITEL: Record<WerkzeugGruppe, string> = { lesen: "Lesen", vorschlagen: "Vorschlagen (Karte, erst nach Bestätigen)", bedarf: "Bei Bedarf anhaken", go: "Mit Haken und Go (Tipp an der Karte)" };
export const WERKZEUG_TAFEL: readonly { name: string; gruppe: WerkzeugGruppe; titel: string; abWerk: boolean }[] = [
  { name: "suchen", gruppe: "lesen", titel: "In der Akte suchen", abWerk: true },
  { name: "unterlage_lesen", gruppe: "lesen", titel: "Unterlage lesen", abWerk: true },
  { name: "uebersicht", gruppe: "lesen", titel: "Überblick über die Akte", abWerk: true },
  { name: "eingang_nachsehen", gruppe: "lesen", titel: "Eingang ansehen („Was wartet?“)", abWerk: true },
  { name: "kalender_nachsehen", gruppe: "lesen", titel: "Kalender ansehen", abWerk: true },
  { name: "geld_nachsehen", gruppe: "lesen", titel: "Portemonnaie ansehen", abWerk: true },
  { name: "mail_suchen", gruppe: "lesen", titel: "Im Postfach suchen", abWerk: true },
  { name: "mail_lesen", gruppe: "lesen", titel: "Mail lesen", abWerk: true },
  { name: "termin_vorschlagen", gruppe: "vorschlagen", titel: "Frist, Aufgabe oder Erinnerung eintragen", abWerk: true },
  { name: "erledigt_vorschlagen", gruppe: "vorschlagen", titel: "Termin abhaken", abWerk: true },
  { name: "notiz_vorschlagen", gruppe: "vorschlagen", titel: "Notiz", abWerk: true },
  { name: "einordnen_vorschlagen", gruppe: "vorschlagen", titel: "Unterlage einordnen", abWerk: true },
  { name: "geld_vorschlagen", gruppe: "vorschlagen", titel: "Posten im Portemonnaie", abWerk: true },
  { name: "oeffnen_vorschlagen", gruppe: "vorschlagen", titel: "In einem Tool öffnen (Workflow PDF, Portemonnaie …)", abWerk: true },
  { name: "mail_vorschlagen", gruppe: "vorschlagen", titel: "E-Mail entwerfen (auch mit Anlage)", abWerk: true },
  { name: "mail_ablegen_vorschlagen", gruppe: "vorschlagen", titel: "Mail in die Akte geben", abWerk: true },
  { name: "verbesserung_vorschlagen", gruppe: "vorschlagen", titel: "Verbesserungen für die App merken", abWerk: true },
  { name: "seite_lesen", gruppe: "bedarf", titel: "Sichtbare Seite des offenen Tools lesen", abWerk: false },
  { name: "mail_verschieben_vorschlagen", gruppe: "bedarf", titel: "Mails verschieben", abWerk: false },
  { name: "mail_markieren_vorschlagen", gruppe: "bedarf", titel: "Mails zum Löschen markieren (nur Haken)", abWerk: false },
  { name: "herausnehmen_vorschlagen", gruppe: "bedarf", titel: "Aus der Akte nehmen (lässt sich zurückholen)", abWerk: false },
  { name: "mail_senden_vorschlagen", gruppe: "go", titel: "E-Mail senden", abWerk: false },
  { name: "mail_papierkorb_vorschlagen", gruppe: "go", titel: "Mails in den Papierkorb legen", abWerk: false },
];
/** Nur auf ausdrückliche Anweisung der Person in ihrer Frage (Riegel im Lauf). */
export const NUR_AUF_ANWEISUNG: ReadonlySet<string> = new Set(["mail_markieren_vorschlagen", "mail_papierkorb_vorschlagen", "herausnehmen_vorschlagen"]);
/** Zwei Stufen: Haken in der Liste und der Tipp auf den Knopf der Karte je Tat; nie „Alle bestätigen“. */
export const MIT_GO: ReadonlySet<string> = new Set(["mail_senden_vorschlagen", "mail_papierkorb_vorschlagen"]);
/** Ist das Werkzeug an? Die Wahl der Person gilt; ohne Wahl der Stand ab Werk; ohne Eintrag in der Tafel: aus. */
export function werkzeugAn(name: string, wahl: Record<string, unknown> | null | undefined): boolean {
  const w = wahl && typeof wahl[name] === "boolean" ? (wahl[name] as boolean) : undefined;
  return w === undefined ? WERKZEUG_TAFEL.find((x) => x.name === name)?.abWerk === true : w;
}
export const werkzeugeAn = (wahl: Record<string, unknown> | null | undefined) => WERKZEUGE.filter((w) => werkzeugAn(w.name, wahl));
export const istVorschlag = (name: string): name is VorschlagName => VORSCHLAG.has(name);
export const istWerkzeug = (name: string): name is WerkzeugName => WERKZEUGE.some((w) => w.name === name);

export type Eingabe = {
  suchen: { frage: string }; unterlage_lesen: { kennung: string }; uebersicht: Record<string, never>;
  eingang_nachsehen: Record<string, never>;
  kalender_nachsehen: { ab: string; tage: number };
  geld_nachsehen: { monat: string };
  mail_suchen: { frage: string; tage: number };
  mail_lesen: { kennung: string };
  seite_lesen: Record<string, never>;
  verbesserung_vorschlagen: { text: string };
  mail_verschieben_vorschlagen: { kennungen: string[]; ordner: string };
  mail_senden_vorschlagen: { an: string; betreff: string; text: string; kennung: string; anlage: string };
  mail_papierkorb_vorschlagen: { kennungen: string[] };
  termin_vorschlagen: { art: "frist" | "aufgabe" | "erinnerung"; titel: string; datum: string; uhrzeit: string; kennung: string };
  erledigt_vorschlagen: { kennung: string };
  notiz_vorschlagen: { text: string };
  einordnen_vorschlagen: { kennung: string; bereich: string; person: string; akte: string; absender: string };
  herausnehmen_vorschlagen: { kennung: string };
  geld_vorschlagen: { richtung: "rein" | "raus"; cent: number; datum: string; titel: string; wofuer: string };
  oeffnen_vorschlagen: { ziel: OeffnenZiel; kennung: string };
  mail_vorschlagen: { an: string; betreff: string; text: string; kennung: string; anlage: string };
  mail_ablegen_vorschlagen: { kennung: string; bereich: string; person: string; akte: string };
  mail_markieren_vorschlagen: { kennungen: string[] };
};

const FRAGE_MAX = 300;
export const TITEL_MAX = 160, NOTIZ_MAX = 4000, BEREICH_MAX = 100, MAIL_TEXT_MAX = 8000, BETREFF_MAX = 200, AN_MAX = 400, TAGE_MAX = 365;
export const KALENDER_TAGE_MAX = 366, WOFUER_MAX = 120, CENT_MAX = 100_000_000, LOESCHEN_MAX = 20;
const KENNUNG = /^U\d{1,5}$/, MAIL_KENNUNG = /^M\d{1,5}$/, TERMIN_KENNUNG = /^T\d{1,5}$/;
export const istUnterlageKennung = (s: string) => KENNUNG.test(s), istMailKennung = (s: string) => MAIL_KENNUNG.test(s), istTerminKennung = (s: string) => TERMIN_KENNUNG.test(s);
/** Eine oder mehrere Adressen, mit Komma getrennt. Geprüft wird nur die Form; ob es die Adresse gibt, weiß die App nicht. */
export const istAdressen = (s: string) => s.split(/[,;]/).map((t) => t.trim()).filter(Boolean).every((t) => /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(t));
/** Ein Tag, den es gibt (kein 31.02.), zwischen 2000 und 2100. */
export function istTag(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (!m) return false;
  const j = Number(m[1]), mo = Number(m[2]), t = Number(m[3]);
  if (j < 2000 || j > 2100) return false;
  const d = new Date(Date.UTC(j, mo - 1, t));
  return d.getUTCFullYear() === j && d.getUTCMonth() === mo - 1 && d.getUTCDate() === t;
}
/** Ein Monat „JJJJ-MM“, zwischen 2000 und 2100. */
export function istMonat(s: string): boolean {
  const m = /^(\d{4})-(\d{2})$/.exec(s); if (!m) return false;
  const j = Number(m[1]), mo = Number(m[2]);
  return j >= 2000 && j <= 2100 && mo >= 1 && mo <= 12;
}
const istUhr = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const einzeilig = (t: string, max: number) => t.length <= max && !/[\n\r]/.test(t);

/** Prüft die Eingabe eines Werkzeug-Aufrufs gegen das Schema. Mit „eager_input_streaming“ prüft der Server sie nicht mehr;
 *  eine abgeschnittene oder fremde Eingabe darf kein Werkzeug auslösen. */
export function eingabePruefen<N extends WerkzeugName>(name: N, roh: unknown): { ok: true; wert: Eingabe[N] } | { ok: false } {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return { ok: false };
  const o = roh as Record<string, unknown>, felder = Object.keys(o);
  const nur = (...erlaubt: string[]) => felder.length === erlaubt.length && erlaubt.every((f) => f in o);
  const str = (f: string) => (typeof o[f] === "string" ? (o[f] as string).trim() : null);
  const ganz = (f: string, min: number, max: number) => (typeof o[f] === "number" && Number.isInteger(o[f]) && (o[f] as number) >= min && (o[f] as number) <= max ? (o[f] as number) : null);
  const gut = (wert: unknown) => ({ ok: true as const, wert: wert as Eingabe[N] });
  const nein = { ok: false as const };

  if (name === "suchen") {
    const frage = str("frage");
    if (!nur("frage") || !frage || frage.length > FRAGE_MAX) return nein;
    return gut({ frage });
  }
  if (name === "unterlage_lesen" || name === "herausnehmen_vorschlagen") {
    const kennung = str("kennung");
    if (!nur("kennung") || !kennung || !KENNUNG.test(kennung)) return nein;
    return gut({ kennung });
  }
  if (name === "uebersicht" || name === "eingang_nachsehen" || name === "seite_lesen") return nur() ? gut({}) : nein;
  if (name === "kalender_nachsehen") {
    const ab = str("ab"), tage = ganz("tage", 1, KALENDER_TAGE_MAX);
    if (!nur("ab", "tage") || ab === null || (ab !== "" && !istTag(ab)) || tage === null) return nein;
    return gut({ ab, tage });
  }
  if (name === "geld_nachsehen") {
    const monat = str("monat");
    if (!nur("monat") || monat === null || (monat !== "" && !istMonat(monat))) return nein;
    return gut({ monat });
  }
  if (name === "mail_suchen") {
    const tage = ganz("tage", 1, TAGE_MAX);
    if (!nur("frage", "tage") || typeof o.frage !== "string" || o.frage.length > FRAGE_MAX || tage === null) return nein;
    return gut({ frage: o.frage.trim(), tage });
  }
  if (name === "mail_lesen") {
    const kennung = str("kennung");
    if (!nur("kennung") || !kennung || !MAIL_KENNUNG.test(kennung)) return nein;
    return gut({ kennung });
  }
  if (name === "termin_vorschlagen") {
    if (!nur("art", "titel", "datum", "uhrzeit", "kennung")) return nein;
    const art = str("art"), titel = str("titel"), datum = str("datum"), uhrzeit = str("uhrzeit"), kennung = str("kennung");
    if ((art !== "frist" && art !== "aufgabe" && art !== "erinnerung") || !titel || !einzeilig(titel, TITEL_MAX) || !datum || !istTag(datum)) return nein;
    if (uhrzeit === null || (uhrzeit && !istUhr(uhrzeit)) || kennung === null || (kennung && !KENNUNG.test(kennung))) return nein;
    // Eine Erinnerung läutet zu einer Uhrzeit; ohne Uhrzeit wäre sie eine Aufgabe.
    if (art === "erinnerung" && !uhrzeit) return nein;
    return gut({ art, titel, datum, uhrzeit, kennung });
  }
  if (name === "erledigt_vorschlagen") {
    const kennung = str("kennung");
    if (!nur("kennung") || !kennung || !TERMIN_KENNUNG.test(kennung)) return nein;
    return gut({ kennung });
  }
  if (name === "notiz_vorschlagen" || name === "verbesserung_vorschlagen") {
    const text = str("text");
    if (!nur("text") || !text || text.length > NOTIZ_MAX) return nein;
    return gut({ text });
  }
  if (name === "einordnen_vorschlagen") {
    if (!nur("kennung", "bereich", "person", "akte", "absender")) return nein;
    const kennung = str("kennung"), bereich = str("bereich"), person = str("person"), akte = str("akte"), absender = str("absender");
    if (!kennung || !KENNUNG.test(kennung) || bereich === null || person === null || akte === null || absender === null) return nein;
    if (!einzeilig(bereich, BEREICH_MAX) || !einzeilig(person, TITEL_MAX) || !einzeilig(akte, TITEL_MAX) || !einzeilig(absender, TITEL_MAX)) return nein;
    // Ein Vorschlag, der nichts ändert, ist keiner.
    if (!bereich && !person && !akte && !absender) return nein;
    return gut({ kennung, bereich, person, akte, absender });
  }
  if (name === "geld_vorschlagen") {
    if (!nur("richtung", "cent", "datum", "titel", "wofuer")) return nein;
    const richtung = str("richtung"), cent = ganz("cent", 1, CENT_MAX), datum = str("datum"), titel = str("titel"), wofuer = str("wofuer");
    if ((richtung !== "rein" && richtung !== "raus") || cent === null || !datum || !istTag(datum) || !titel || !einzeilig(titel, TITEL_MAX) || wofuer === null || !einzeilig(wofuer, WOFUER_MAX)) return nein;
    return gut({ richtung, cent, datum, titel, wofuer });
  }
  if (name === "oeffnen_vorschlagen") {
    if (!nur("ziel", "kennung")) return nein;
    const ziel = str("ziel"), kennung = str("kennung");
    if (!ziel || !(OEFFNEN_ZIELE as readonly string[]).includes(ziel) || kennung === null || (kennung && !KENNUNG.test(kennung) && !MAIL_KENNUNG.test(kennung))) return nein;
    return gut({ ziel, kennung });
  }
  if (name === "mail_vorschlagen" || name === "mail_senden_vorschlagen") {
    if (!nur("an", "betreff", "text", "kennung", "anlage")) return nein;
    const an = str("an"), betreff = str("betreff"), text = str("text"), kennung = str("kennung"), anlage = str("anlage");
    if (an === null || !einzeilig(an, AN_MAX) || !betreff || !einzeilig(betreff, BETREFF_MAX) || !text || text.length > MAIL_TEXT_MAX) return nein;
    if (kennung === null || (kennung && !MAIL_KENNUNG.test(kennung)) || anlage === null || (anlage && !KENNUNG.test(anlage))) return nein;
    if (name === "mail_senden_vorschlagen" && !an && !kennung) return nein;
    return gut({ an, betreff, text, kennung, anlage });
  }
  if (name === "mail_ablegen_vorschlagen") {
    if (!nur("kennung", "bereich", "person", "akte")) return nein;
    const kennung = str("kennung"), bereich = str("bereich"), person = str("person"), akte = str("akte");
    if (!kennung || !MAIL_KENNUNG.test(kennung) || !bereich || !einzeilig(bereich, BEREICH_MAX) || person === null || !einzeilig(person, TITEL_MAX) || akte === null || !einzeilig(akte, TITEL_MAX)) return nein;
    return gut({ kennung, bereich, person, akte });
  }
  if (name === "mail_markieren_vorschlagen" || name === "mail_papierkorb_vorschlagen" || name === "mail_verschieben_vorschlagen") {
    const ordner = name === "mail_verschieben_vorschlagen" ? str("ordner") : "";
    if (name === "mail_verschieben_vorschlagen" ? (!nur("kennungen", "ordner") || !ordner || !einzeilig(ordner, BEREICH_MAX)) : !nur("kennungen")) return nein;
    if (!Array.isArray(o.kennungen)) return nein;
    const liste = o.kennungen as unknown[];
    if (liste.length < 1 || liste.length > LOESCHEN_MAX || !liste.every((k) => typeof k === "string" && MAIL_KENNUNG.test(k.trim()))) return nein;
    const kennungen = (liste as string[]).map((k) => k.trim());
    if (new Set(kennungen).size !== kennungen.length) return nein;
    return gut(name === "mail_verschieben_vorschlagen" ? { kennungen, ordner } : { kennungen });
  }
  return nein;
}
