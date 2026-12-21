// 0.4.48 (HS5/Klaus 20.12., nur erfundene Seiten): (1) „Neu auswerten“ – heutige Regeln auf den gespeicherten Text, Vorschau alt → neu je Feld,
// Felder „von dir“ ab Werk abgewählt, bestätigt bleibt für Unverändertes; (2) Nummer nie ein Feldwort („Personalnummer: Geburtsdatum“ aus dem
// Tabellenkopf); (3) Gehaltsabrechnung ohne Netto-Block: nie Brutto oder Jahreswert („9.000,00 €“ Aug 2012), sondern Auszahlung/Netto ≤ Monats-Brutto.
//   node scripts/run-neu-auswerten-tests.mjs                        → grün
//   node scripts/run-neu-auswerten-tests.mjs --wurzel <alter Stand> → Gegenprobe (#210 0c3976a): muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { existsSync } from "node:fs";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const L = (f) => import(pathToFileURL(`${wurzel}/lib/${f}`).href);
const { erkenneNummern, erkenneBetrag } = await L("erkennen.ts");
const { siebe } = await L("siebe.ts");
const NA = existsSync(`${wurzel}/lib/neu-auswerten.ts`) ? await L("neu-auswerten.ts") : null;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const datei = (t, n = "a.pdf", stufe = 1) => ({ pfad: n, name: n, groesse: 1, geaendert: 0, typ: "pdf", volltext: t, kopfText: t, felder: {}, stufe });
const ges = (t) => siebe(datei(t), 5, []);
const J = (x) => JSON.stringify(x);

// --- 2: Nummern ---
const KOPF = `Muster Logistik GmbH · Hafenweg 3 · 20457 Probstadt
Herrn
Ole Probe
Ahornweg 5
12345 Beispielstadt
Gehaltsabrechnung August 2012
Personalnummer   Geburtsdatum   Steuerklasse
00123            01.02.1970     1
Lohnart                         Monat        Jahr
Gehalt                       3.000,00   24.000,00
Gesamt-Brutto                3.000,00   24.000,00
Lohnsteuer                     480,00    3.840,00
Krankenversicherung            232,50    1.860,00
Rentenversicherung             294,00    2.352,00
Überweisung                  1.993,50
Sonderzahlungen bis August   9.000,00 EUR`;
const n1 = erkenneNummern(KOPF);
soll("Tabellenkopf „Personalnummer | Geburtsdatum“: nie „Personalnummer: Geburtsdatum“", !n1.some((n) => /geburt/i.test(n.wert)), J(n1));
soll("… stattdessen der Wert aus derselben Spalte darunter (00123)", n1.some((n) => n.art === "Personalnummer" && n.wert === "00123"), J(n1));
soll("Personalnummer: 4711 bleibt", J(erkenneNummern("Personalnummer: 4711")) === J([{ art: "Personalnummer", wert: "4711" }]));
const n2 = erkenneNummern("Ihre Rechnungsnummer: bitte angeben\nKundennummer: Nachricht");
soll("Feldwort/Satzrest nie als Nummer („angeben“, „Nachricht“)", n2.length === 0, J(n2));
soll("Kundennummer AB-12345 (Buchstaben + Ziffern) bleibt", erkenneNummern("Kundennummer: AB-12345").some((n) => n.wert === "AB-12345"));
soll("Aktenzeichen „4 O 77/26“ bleibt", erkenneNummern("Aktenzeichen: 4 O 77/26").some((n) => n.art === "Aktenzeichen" && /77\/26/.test(n.wert)));

// --- 3: Gehalt ohne Netto-Block ---
const AUG = `Muster Logistik GmbH
Verdienstabrechnung August 2012
Gesamt-Brutto 3.000,00 EUR
Lohnsteuer 480,00 Krankenversicherung 232,50 Rentenversicherung 294,00
Netto 1.993,50
Gesamtbrutto lfd. Jahr 9.000,00 EUR`;
const b1 = ges(AUG).felder.betrag;
soll("Aug 2012 ohne Netto-Block: nie 9.000,00 € (Jahreswert)", b1?.wert !== "9.000,00 €", J(b1));
soll("… sondern Netto 1.993,50 € (≤ Monats-Brutto), sicher", b1?.wert === "1.993,50 €" && b1.sicher === true, J(b1));
const b2 = ges(KOPF).felder.betrag;
soll("Tabelle Monat/Jahr ohne Netto-Block: Überweisung 1.993,50 € statt Brutto 3.000,00 €", b2?.wert === "1.993,50 €" && b2.sicher, J(b2));
const OHNE = "Muster Logistik GmbH\nGehaltsabrechnung August 2012\nGehalt 3.000,00\nGesamt-Brutto 3.000,00\nLohnsteuer 480,00 Rentenversicherung 294,00 Nettoverdienst folgt\nJahres-Brutto 24.000,00";
const b3 = ges(OHNE).felder.betrag;
soll("ohne Auszahlung/Netto-Betrag: Betrag nie sicher (Brutto/Jahreswert)", !b3?.sicher, J(b3));
const MINI = "Muster Laden GmbH\nLohnabrechnung Februar 2026\nGesamtbrutto 535,15 €\nLohnsteuer 0,00 Rentenversicherung 0,00\nNettoverdienst 535,15 €\nAuszahlung auf DEOO 0000 0000 0000 0000 00 535,15 €";
const b4 = ges(MINI).felder.betrag;
soll("Minijob: Auszahlung = Brutto, IBAN-Ziffern (auch „DEOO“) nie im Betrag", b4?.wert === "535,15 €" && b4.sicher, J(b4));
const VWL = "Muster GmbH\nEntgeltabrechnung 09/2025\nGesamtbrutto 4.176,59\nLohnsteuer 612,00 Rentenversicherung 388,00\nNetto 2.914,03\nVWL Überweisung -40,00\nAuszahlung 2.874,03";
soll("VWL-Abzug „-40,00“ ist nie die Auszahlung", ges(VWL).felder.betrag?.wert === "2.874,03 €", J(ges(VWL).felder.betrag));
const RG = "Lohnbüro Beispiel · Rechnung Nr. 2026-1187\nErstellung der Lohnabrechnungen November\nNetto 636,00\nUSt 19 % 120,84\nRechnungsbetrag brutto 756,84 €\nLohnsteuer-Anmeldung";
soll("Rechnung eines Lohnbüros bleibt beim Rechnungsbetrag", erkenneBetrag(RG)?.wert === "756,84 €", J(erkenneBetrag(RG)));

// --- 1: Neu auswerten ---
soll("Kern lib/neu-auswerten.ts vorhanden", !!NA);
if (NA) {
  const alt = { ...datei(AUG, "aug.pdf", 5), felder: {
    schriftstueck: { wert: "Abrechnung", sicher: true, quelle: "regel", grund: "x" },
    kategorie: { wert: "Rente, Arbeit & Sozialversicherung", sicher: true, quelle: "du", grund: "von dir bestätigt" },
    absender: { wert: "Verdienstabrechnung August 2012", sicher: true, quelle: "du", grund: "von dir korrigiert" },
    betrag: { wert: "9.000,00 €", sicher: true, quelle: "regel", grund: "alt" },
    nummern: [{ art: "Personalnummer", wert: "Geburtsdatum" }],
  }, bestaetigt: { kategorie: true, absender: true } };
  const v = NA.neuAuswertenVorschau(alt, []);
  const f = (k) => v.find((x) => x.feld === k);
  soll("Vorschau zeigt Betrag 9.000,00 € → 1.993,50 €, ab Werk angehakt", f("betrag")?.alt === "9.000,00 €" && f("betrag")?.neu === "1.993,50 €" && f("betrag")?.vorgabe === true, J(f("betrag")));
  soll("Vorschau zeigt falsche Nummer → weg, angehakt", f("nummern")?.alt === "Personalnummer: Geburtsdatum" && f("nummern")?.vorgabe === true, J(f("nummern")));
  soll("Feld „von dir“ (Absender per Stift) ist ab Werk NICHT angehakt, aber in der Liste", !!f("absender") && f("absender").vonDir && !f("absender").vorgabe, J(f("absender")));
  soll("unveränderte Felder erscheinen nicht (Art)", !f("schriftstueck"), J(v.map((x) => x.feld)));
  const n = NA.neuAuswertenAnwenden(alt, v.filter((x) => x.vorgabe).map((x) => x.feld), []);
  soll("Übernehmen setzt den neuen Betrag", n.felder.betrag?.wert === "1.993,50 €", J(n.felder.betrag));
  soll("… und die falsche Nummer ist weg", !(n.felder.nummern || []).some((x) => /geburt/i.test(x.wert)), J(n.felder.nummern));
  soll("abgewähltes Feld „von dir“ bleibt samt Bestätigung", n.felder.absender?.wert === "Verdienstabrechnung August 2012" && n.bestaetigt?.absender === true);
  soll("unverändertes bestätigtes Feld (Bereich) bleibt bestätigt", n.bestaetigt?.kategorie === true && n.felder.kategorie?.quelle === "du");
  soll("geändert vermerkt (alt → neu) für die Zeile", (n.neuEingeordnet || []).some((x) => x.feld === "betrag" && x.von === "9.000,00 €"));
  const n2 = NA.neuAuswertenAnwenden(alt, ["absender"], []);
  soll("wählst du „von dir“ doch an, wird es ersetzt und verliert die Bestätigung (wieder prüfen)", n2.felder.absender?.wert !== alt.felder.absender.wert && !n2.bestaetigt?.absender, J(n2.felder.absender));
  soll("ohne Text: keine Vorschau, nichts geändert", NA.neuAuswertenVorschau({ ...alt, volltext: "", kopfText: "" }, []).length === 0);
}
console.log(`\nNeu auswerten / Nummern / Gehalt ohne Netto: ${gruen} grün, ${rot} rot`);
process.exit(rot ? 1 : 0);
