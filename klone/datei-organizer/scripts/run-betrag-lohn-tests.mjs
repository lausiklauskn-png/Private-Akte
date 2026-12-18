// Gehalts-/Lohnabrechnungen: Betrag, Datum, Nummern, Absender (2.28.124, Klaus' feste Regel, 124 Punkt 4a) – nur erfundene Abrechnungen.
// Betrag = NUR die Auszahlung UNTER den Nettoabzügen (rechte Spalte); nie Gesamtbrutto, Steuer-/SV-Brutto, Verpflegungsmehraufwand, Zwischensummen,
// nie eine „Auszahlung“ weiter oben (Brutto-Spalte alter Formulare). Probe: Auszahlung ≈ Netto − Nettoabzüge.
//   node scripts/run-betrag-lohn-tests.mjs                        → grün
//   node scripts/run-betrag-lohn-tests.mjs --wurzel <alter Stand> → Gegenprobe mit lib/ eines alten Stands: muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const { siebe } = await import(pathToFileURL(`${wurzel}/lib/siebe.ts`).href);
const { erkenneBetrag } = await import(pathToFileURL(`${wurzel}/lib/erkennen.ts`).href);
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const mk = (name, text) => siebe({ pfad: name, name, art: "pdf", groesse: text.length, geaendert: 0, kopfText: text.slice(0, 1500), volltext: text, felder: {}, stufe: 1 }, 5);
const betrag = (d) => d.felder.betrag?.wert || "–";

const neu = mk("neu.pdf", `Beispiel Logistik GmbH · Musterweg 1 · 12345 Beispielstadt
Abrechnung der Brutto/Netto-Bezüge für November 2026
Personal-Nr. 0815
Bezeichnung                    Betrag
Gehalt                         3.200,00
Gesamtbrutto                   3.200,00
Steuer-Brutto 3.200,00   SV-Brutto 3.200,00
Lohnsteuer                       412,50
Solidaritätszuschlag               0,00
Krankenversicherung              262,40
Rentenversicherung               297,60
Arbeitslosenversicherung          41,60
Pflegeversicherung                54,40
Nettobezug                     2.131,50
VWL                               40,00
Summe Nettoabzüge                 40,00
Auszahlungsbetrag              2.091,50`);
soll(`neu: Betrag = Auszahlung unter den Nettoabzügen 2.091,50 (${betrag(neu)}, sicher ${neu.felder.betrag?.sicher})`, betrag(neu) === "2.091,50 €" && neu.felder.betrag?.sicher === true);

const alt = mk("alt.pdf", `Muster Spedition GmbH
Verdienstabrechnung März 1999
Brutto-Bezüge                     Auszahlung 4.100,00 DM
Gehalt 4.100,00   Gesamtbrutto 4.100,00
Steuern/Sozialversicherung       1.640,00
Nettoverdienst                   2.460,00
Nettoabzüge: Kantine 60,00
Summe Nettoabzüge                    60,00
Überweisung auf Konto            2.400,00`);
soll(`alt: zweite „Auszahlung“ in der Brutto-Spalte wird nicht genommen, Betrag 2.400,00 (${betrag(alt)})`, betrag(alt) === "2.400,00 €");

const vma = mk("vma.pdf", `Beispiel Bau AG
Entgeltabrechnung Oktober 2026
Gehalt                           2.800,00
Verpflegungsmehraufwand (steuerfrei) 84,00
Gesamtbrutto                     2.884,00
Steuer-Brutto 2.800,00  SV-Brutto 2.800,00
Gesetzliche Abzüge                 900,00
Nettobezug                       1.984,00
Summe Nettoabzüge                   34,00
Auszahlung                       1.950,00`);
soll(`Verpflegungsmehraufwand: nicht 84,00 und nicht das Gesamtbrutto, sondern 1.950,00 (${betrag(vma)})`, betrag(vma) === "1.950,00 €");

const zeile = mk("zeile.pdf", `Erfundene Pflege gGmbH
Gehaltsabrechnung 12/2026
Gesamtbrutto 2.500,00
Nettobezug 1.800,00
Summe Nettoabzüge 45,00    Überweisung 1.755,00`);
soll(`„Überweisung“ in derselben Zeile hinter den Nettoabzügen: 1.755,00 (${betrag(zeile)})`, betrag(zeile) === "1.755,00 €");

const falsch = erkenneBetrag(`Beispiel GmbH\nGehaltsabrechnung 01/2027\nNettobezug 2.000,00\nSumme Nettoabzüge 50,00\nAuszahlung 1.500,00`);
soll(`Logik-Probe: Auszahlung ≠ Netto − Abzüge → unsicher (${falsch?.wert}, sicher ${falsch?.sicher})`, falsch?.wert === "1.500,00 €" && falsch?.sicher === false);

const rechnung = mk("rechnung.pdf", `Stadtwerke Beispielstadt GmbH\nRechnung Nr. 4711\nDatum 03.11.2026\nNetto 100,00 €\nMwSt 19 % 19,00 €\nGesamtbetrag 119,00 €\nAuszahlung von Guthaben erfolgt nicht.`);
soll(`Rechnung bleibt bei der allgemeinen Regel (Gesamtbetrag 119,00; ${betrag(rechnung)})`, betrag(rechnung) === "119,00 €");

// Klaus' Abrechnung (Aufbau echt, Werte erfunden): rechts „Netto-Verdienst“ → Netto-Bezüge (Verpflegung, addiert) → „Summe Netto Be-/Abzüge“ →
// „Auszahlung … DM   Auszahlung … EUR“; links „Aufgelaufene Jahreswerte … Auszahlung ** …“ (Jahressumme); im Kopf „Eintritt …“ und „Pers.-Nr.“
const ABR = `Muster Spedition GmbH · Hafenstraße 9 · 12345 Beispielstadt
Herrn
Erik Beispiel
Lindenweg 4
12345 Beispielstadt
Abrechnung der Brutto-Netto-Bezüge  November 2002
Pers.-Nr. 0815   Eintritt 19.08.2002   Steuerklasse 1   Betriebsstätte Muster Spedition GmbH Beispielstadt
Vertragsnummer: Pers.-Nr. siehe oben
Lohnart Bezeichnung                Betrag
1000 Gehalt                         2.556,46 EUR
Gesamt-Brutto                       2.556,46 EUR
Steuer-Brutto 2.556,46 EUR   SV-Brutto 2.556,46 EUR
Lohnsteuer                            412,08 EUR
Krankenversicherung                   185,34 EUR
Rentenversicherung                    243,86 EUR
Arbeitslosenversicherung               83,08 EUR
Pflegeversicherung                     21,73 EUR
Aufgelaufene Jahreswerte   Netto-Verdienst                       1.692,54 EUR
Gesamt-Brutto 8.904,12 EUR   Netto-Bezüge / Netto-Abzüge
Auszahlung ** 5.703,73 EUR   Mehraufwendung für Verpflegung        107,31 EUR
Summe Netto Be-/Abzüge                 107,31 EUR
Auszahlung   3.520,21 DM          Auszahlung   1.799,85 EUR
Beispielstadt, 26.11.2002`;
const k = mk("klaus.pdf", ABR);
soll(`Klaus 2002: Betrag = Auszahlung rechts in EUR 1.799,85 (nicht 107,31, nicht Jahreswert 5.703,73, nicht DM) (${betrag(k)}, sicher ${k.felder.betrag?.sicher})`, betrag(k) === "1.799,85 €" && k.felder.betrag?.sicher === true);
soll(`Klaus 2002: Datum = Abrechnungsmonat November 2002 (nicht Eintritt 19.08.2002, nicht Druckdatum) (${k.felder.datum?.wert} · ${k.felder.datum?.grund})`, k.felder.datum?.wert === "2002-11-30" && /^Abrechnungsmonat November 2002/.test(k.felder.datum?.grund || ""));
soll(`Klaus 2002: keine Nummer „Pers“ aus „Pers.-Nr.“ (${JSON.stringify(k.felder.nummern)})`, !(k.felder.nummern || []).some((n) => !/\d/.test(n.wert)));
const ohneKopf = mk("klaus-ohne-kopf.pdf", ABR.split("\n").slice(1).join("\n"));
soll(`Klaus 2002 ohne Briefkopf: Absender = Arbeitgeber (Betriebsstätte), nie der Empfänger (${ohneKopf.felder.absender?.wert})`, /Muster Spedition/.test(ohneKopf.felder.absender?.wert || "") && !/Beispiel$|Erik/.test(ohneKopf.felder.absender?.wert || ""));
const eintritt = mk("eintritt.pdf", "Erfundener Verein e.V.\nMitgliedsausweis\nName: Erika Beispiel\nEintritt 01.03.2019\nGültig bis Ende 2027");
soll(`Eintrittsdatum ist kein Briefdatum (${eintritt.felder.datum?.wert || "–"})`, eintritt.felder.datum?.wert !== "2019-03-01");

console.log(`\nBetrag Lohn: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
