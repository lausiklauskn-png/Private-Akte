// 2.28.129 (HS5/Klaus 19.12.2026, Bosch-Fund): Werkstattrechnung eines Marken-Vertragsbetriebs – erfundene Rechnung (keine echten Unterlagen).
// Absender = Betrieb aus Kopf + Rücksendezeile (nie Marke, Rechtsträger, Bank, Serviceberater, Hersteller), Person auch bei „Nachname, Vorname“,
// Datum = Rechnungsdatum, Betrag = Endbetrag brutto, Kennzeichen = Fahrzeug.
//   node scripts/run-werkstatt-tests.mjs                        → grün
//   node scripts/run-werkstatt-tests.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const S = await import(pathToFileURL(`${wurzel}/lib/siebe.ts`).href);
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const zeig = (w) => `${w?.wert}${w?.sicher ? "" : "?"} (${w?.grund})`;
const FUSS = `Version 1.0.0 Formularname: /WEGOS/INVOICE
LKW Service Probstadt GmbH   Geschäftsführung: Anna Beispiel, Bernd Probe   Volksbank Probstadt          Sparkasse Probstadt
Am Werk 29d                  Meister: Carl Muster                           IBAN DE00 1234 5678 0000 1111 22   IBAN DE00 8765 4321 0000 3333 44
01234 Probstadt              Amtsgericht Probstadt HRB 4711                 BIC GENODEF1XXX              BIC SPKPDE21XXX
Autorisierter Kundendienst für Muster Kfz-Ausrüstung`;
// Seite 1 so, wie die Texterkennung Zeile für Zeile liest (rechte Spalte in derselben Zeile)
const S1 = `Muster Car Service Probstadt                                   MUSTER
                                                                Service
Muster Car Service Probstadt, Am Werk 29d, 01234 Probstadt
                                                     Auftragsnummer      4711882
Herrn                                                Rechnungsdatum      14.03.2026
Probemann, Erik                                      Leistungsdatum      12.03.2026
Lindenweg 4                                          Angelegt am         10.03.2026
12345 Beispielstadt                                  Serviceberater      Tobias Kranich
                                                     Kundennummer        200417

Rechnung 0050122378
Fahrgestellnummer WF0XXXTTGXKZ12345   Kennzeichen PB-XY 123   Hersteller FORD - GB
Pos  Artikelnummer      Bezeichnung                 Menge   Preis     Betrag
1    ZQAWMUSTER00       Diagnose Einspritzanlage    1,00    89,00     89,00
2    0986435001         Einspritzdüse               4,00    112,50    450,00
                                              Zwischensumme          539,00
Seite 1 von 2
${FUSS}`;
// dieselbe Seite, wenn die Texterkennung die Spalten nacheinander liest (zuerst das Marken-Logo rechts oben)
const S1b = `MUSTER
Service
Muster Car Service Probstadt
Muster Car Service Probstadt, Am Werk 29d, 01234 Probstadt
Herrn
Probemann, Erik
Lindenweg 4
12345 Beispielstadt
Auftragsnummer 4711882
Rechnungsdatum 14.03.2026
Leistungsdatum 12.03.2026
Angelegt am 10.03.2026
Serviceberater Tobias Kranich
Kundennummer 200417
Rechnung 0050122378
Fahrgestellnummer WF0XXXTTGXKZ12345
Kennzeichen PB-XY 123
Hersteller FORD - GB
1 ZQAWMUSTER00 Diagnose Einspritzanlage 1,00 89,00 89,00
2 0986435001 Einspritzdüse 4,00 112,50 450,00
Zwischensumme 539,00
Seite 1 von 2
${FUSS}`;
const S2 = `Muster Car Service Probstadt                                   MUSTER
                                                                Service
                                                     Rechnung            0050122378
                                                     Rechnungsdatum      14.03.2026
3    ZQAWMUSTER01       Arbeitslohn Einbau          2,50    96,00     240,00
                                              Summe netto            779,00
                                              MwSt 19 %              148,01
                                              Endbetrag EUR          927,01
Seite 2 von 2
${FUSS}`;
const sieben = (t, name) => { const d = S.siebe({ pfad: name, name, art: "pdf", groesse: t.length, geaendert: 0, kopfText: t.slice(0, 1500), volltext: t, felder: {}, stufe: 1 }, 5); return d; };
const HAUS = { name: "Probemann", personen: [{ vorname: "Erik", name: "Probemann", anrede: "Herr" }, { vorname: "Lina", name: "Probemann", anrede: "Frau" }] };
const FALSCH = /^muster$|kfz-ausrüstung|lkw service|volksbank|sparkasse|kranich|beispiel|probe$|carl muster|ford/i;
S.ichSetzen?.(null);
for (const [lage, s1] of [["Zeilen", S1], ["Spalten", S1b]]) {
  S.haushaltSetzen(HAUS);
  const d = sieben(s1 + "\n\f\n" + S2, `werkstatt-${lage}.pdf`), f = d.felder;
  soll(`${lage}: Absender = „Muster Car Service Probstadt“, sicher`, f.absender?.sicher && f.absender.wert === "Muster Car Service Probstadt", zeig(f.absender));
  soll(`${lage}: Absender nie Marke, Rechtsträger, Bank, Serviceberater, Geschäftsführer, Meister, Hersteller`, !FALSCH.test(f.absender?.wert || ""), zeig(f.absender));
  soll(`${lage}: Person = Erik Probemann (Anschriftfeld „Probemann, Erik“, Haushalt), sicher`, f.betrifft?.sicher && f.betrifft.wert === "Erik Probemann", zeig(f.betrifft));
  soll(`${lage}: Datum = Rechnungsdatum 14.03.2026`, f.datum?.wert === "2026-03-14", zeig(f.datum));
  soll(`${lage}: Betrag = Endbetrag 927,01 € (nicht Zwischensumme/netto)`, /927,01/.test(f.betrag?.wert || ""), zeig(f.betrag));
  soll(`${lage}: Kennzeichen PB-XY 123 als Fahrzeug`, d.fahrzeug === "PB-XY 123", String(d.fahrzeug));
  soll(`${lage}: Bereich = Auto & Mobilität, sicher (nicht „Technik, Geräte & Reparaturen“)`, f.kategorie?.sicher && f.kategorie.wert === "Auto & Mobilität", zeig(f.kategorie));
  S.haushaltSetzen(null);
  const o = sieben(s1 + "\n\f\n" + S2, `werkstatt-${lage}-ohne.pdf`).felder;
  soll(`${lage}, ohne Haushalt: Person aus dem Anschriftfeld „Herr Probemann“ (nicht „unbekannt“)`, o.betrifft?.sicher && o.betrifft.wert === "Herr Probemann", zeig(o.betrifft));
  S.ichSetzen?.({ name: "Erik Probemann", imText: () => ({ name: false, anschrift: false }) });
  const i = sieben(s1 + "\n\f\n" + S2, `werkstatt-${lage}-du.pdf`).felder;
  soll(`${lage}, „du“ = Erik Probemann: Person = du, sicher`, i.betrifft?.sicher && i.betrifft.wert === "Erik Probemann", zeig(i.betrifft));
  S.ichSetzen?.(null);
}
// Bereich (HS5 19.12.): Fahrzeug (Kennzeichen/Fahrgestellnummer) + eigenes Fahrzeug oder Werkstatt-Wort → Fahrzeugbereich; sonst unverändert
const kurz = (kopf, rumpf) => `${kopf}\nMusterstraße 1, 01234 Probstadt\n\nHerrn\nErik Probemann\nLindenweg 4\n12345 Beispielstadt\n\nRechnung Nr. 2026-0815   Datum 02.05.2026\n${rumpf}\nSumme brutto 238,00 EUR\nUSt-IdNr. DE000000000`;
const kat = (t, name) => sieben(t, name).felder.kategorie;
S.haushaltSetzen({ ...HAUS, fahrzeuge: [{ kennzeichen: "PB-XY 123", halter: "Erik Probemann" }] });
let k = kat(kurz("Probstädter Reparaturservice GmbH", "Kennzeichen PB-XY 123\nReparatur Kundendienst laut Auftrag 200,00 EUR"), "eigenes.pdf");
soll("eigenes Fahrzeug aus dem Haushalt (ohne Werkstatt-Wort) → Auto & Mobilität, sicher", k?.sicher && k.wert === "Auto & Mobilität", zeig(k));
S.haushaltSetzen(null);
k = kat(kurz("Zweirad Probstadt GmbH", "Motorrad Kennzeichen PB-Z 77\nInspektion 20.000 km, Ölwechsel 200,00 EUR"), "krad.pdf");
soll("Motorrad-Wort + Kennzeichen + Inspektion → Motorrad, sicher", k?.sicher && k.wert === "Motorrad", zeig(k));
k = kat(kurz("Autohaus Probstadt GmbH", "Fahrgestellnummer WF0XXXTTGXKZ12345\nHU/AU, Bremsbeläge vorn 200,00 EUR"), "fin.pdf");
soll("Fahrgestellnummer + HU/AU (ohne Kennzeichen) → Auto & Mobilität, sicher", k?.sicher && k.wert === "Auto & Mobilität", zeig(k));
const ohneFz = kurz("Probstädter Reparaturservice GmbH", "Gerät Waschmaschine, Seriennummer 88213\nWerkstattpauschale, Reparatur Kundendienst 200,00 EUR");
k = kat(ohneFz, "geraet.pdf");
soll("Werkstatt-Wort ohne Fahrzeug (Waschmaschine) → nicht Auto & Mobilität", k?.wert !== "Auto & Mobilität" && k?.wert !== "Motorrad", zeig(k));
S.__werkstattBereichAltSetzen?.(true);
const alt = kat(kurz("Probstädter Reparaturservice GmbH", "Kennzeichen PB-XY 123\nInspektion, Reparatur Kundendienst 200,00 EUR"), "schalter.pdf");
S.__werkstattBereichAltSetzen?.(false);
const neu = kat(kurz("Probstädter Reparaturservice GmbH", "Kennzeichen PB-XY 123\nInspektion, Reparatur Kundendienst 200,00 EUR"), "schalter2.pdf");
if (S.__werkstattBereichAltSetzen) soll("Schalter __werkstattBereichAlt: aus → Auto & Mobilität, an → alter Bereich", neu?.wert === "Auto & Mobilität" && alt?.wert !== neu?.wert, `${zeig(alt)} / ${zeig(neu)}`);
console.log(`\n${gruen} grün, ${rot} rot (Werkstattrechnung 2.28.129)`);
process.exit(rot ? 1 : 0);
