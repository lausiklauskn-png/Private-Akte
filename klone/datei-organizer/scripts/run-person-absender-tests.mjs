// 2.28.128 (HS5/Klaus 19.12.2026): Person und Absender ohne Rückfrage, wenn beides auf der Seite steht. Erfundene Briefe (keine echten Unterlagen).
//   node scripts/run-person-absender-tests.mjs                        → grün
//   node scripts/run-person-absender-tests.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const S = await import(pathToFileURL(`${wurzel}/lib/siebe.ts`).href);
const I = await import(pathToFileURL(`${wurzel}/lib/ich.ts`).href).catch(() => ({}));
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const sieben = (text, name) => S.siebe({ pfad: name, name, art: "pdf", groesse: text.length, geaendert: 0, kopfText: text.slice(0, 1500), volltext: text, felder: {}, stufe: 1 }, 5).felder;
const zeig = (w) => `${w?.wert}${w?.sicher ? "" : "?"} (${w?.grund})`;
const HAUS = { name: "Probemann", personen: [{ vorname: "Erik", name: "Probemann", anrede: "Herr" }, { vorname: "Lina", name: "Probemann", anrede: "Frau" }, { vorname: "Ben", name: "Probemann", anrede: "Kind" }] };

// (1) Gehaltsabrechnung: Kopf „Muster Werkstatt GmbH“, Empfänger = Profilperson, Fuß mit Registergericht
const gehalt = `Muster Werkstatt GmbH
Hauptstraße 12, 12345 Beispielstadt

Muster Werkstatt GmbH · Hauptstraße 12 · 12345 Beispielstadt
Herrn
Erik Probemann
Lindenweg 4
12345 Beispielstadt

Abrechnung der Brutto/Netto-Bezüge für November 2026
Personalnummer 00417   Steuerklasse III   Eintritt 01.04.2019
Gehalt                         3.150,00
Gesamtbrutto                   3.150,00
Lohnsteuer                      -312,41
Krankenversicherung             -255,15
Rentenversicherung              -292,95
Nettobezug                     2.289,49
Auszahlung                     2.289,49

Muster Werkstatt GmbH · Geschäftsführer: Hans Beispiel · Amtsgericht Beispielstadt HRB 12345 · USt-IdNr. DE000000000`;
// (2) Werkstatt-Rechnung: Rücksendezeile über dem Anschriftfeld, „Herrn <Profilperson>“, Fuß mit Inhaber/USt-IdNr. (Logo-Zeile ohne Rechtsform)
const werkstatt = `KFZ-Meisterbetrieb Schraubeck
Ihr Partner für Inspektion und Reparatur

Schraubeck Kfz-Meisterbetrieb · Ringstraße 5 · 12345 Beispielstadt
Herrn
Erik Probemann
Lindenweg 4
12345 Beispielstadt
                                                   Rechnung Nr. 2026-1147
                                                   Datum 03.12.2026
Inspektion nach Herstellervorgabe              189,00
Bremsflüssigkeit wechseln                       59,90
Rechnungsbetrag (inkl. 19 % USt)               248,90 €
Zahlbar bis 17.12.2026 ohne Abzug.

Schraubeck Kfz-Meisterbetrieb · Inhaber: Karl Schraubeck · USt-IdNr. DE000000001`;
// (3) Händler-Rechnung ohne persönlichen Empfänger: Anschriftfeld nur die Filiale
const haendler = `Teilehandel Nordwerk GmbH
Teilehandel Nordwerk GmbH · Industriestraße 9 · 12345 Beispielstadt
Filiale Beispielstadt-Nord
Industriestraße 9
12345 Beispielstadt
Barverkaufsrechnung 88231 vom 05.12.2026
Bremsbeläge vorne                               64,90
Summe (inkl. 19 % USt)                          64,90 €
Teilehandel Nordwerk GmbH · Geschäftsführung: Anna Beispiel · Registergericht Beispielstadt HRB 9876`;

S.haushaltSetzen(HAUS); S.ichSetzen?.(null);
{ const f = sieben(gehalt, "gehalt.pdf");
  soll("(1) Gehaltsabrechnung: Person = Erik Probemann, sicher (Anschriftfeld, Haushalt mit zwei Erwachsenen)", f.betrifft?.sicher && /erik probemann/i.test(f.betrifft.wert), zeig(f.betrifft));
  soll("(1) Gehaltsabrechnung: Absender = Muster Werkstatt GmbH, sicher", f.absender?.sicher && /muster werkstatt/i.test(f.absender.wert), zeig(f.absender)); }
{ const f = sieben(werkstatt, "werkstatt.pdf");
  soll("(2) Werkstatt-Rechnung: Person = Erik Probemann, sicher", f.betrifft?.sicher && /erik probemann/i.test(f.betrifft.wert), zeig(f.betrifft));
  soll("(2) Werkstatt-Rechnung: Absender aus Rücksendezeile/Kopf/Fuß, sicher", f.absender?.sicher && /schraubeck/i.test(f.absender.wert), zeig(f.absender)); }
{ const f = sieben(haendler, "haendler.pdf");
  soll("(3) Händler-Rechnung: Absender = Teilehandel Nordwerk GmbH, sicher", f.absender?.sicher && /teilehandel nordwerk/i.test(f.absender.wert), zeig(f.absender));
  soll("(3) Händler-Rechnung: Person bleibt offen (kein persönlicher Empfänger)", !f.betrifft?.sicher, zeig(f.betrifft)); }
// „du“ aus der Akte ohne Haushalt: Lesefehler im Anschriftfeld (Großschrift, Name zerlegt) → trotzdem du, sicher
S.haushaltSetzen(null);
S.ichSetzen?.({ name: "Erik Probemann", imText: (t) => ({ name: t.includes("Erik Probemann"), anschrift: false }) });
{ const ocr = werkstatt.replace("Herrn\nErik Probemann", "HERRN\nERIK PROBE MANN");
  const f = sieben(ocr, "werkstatt-ocr.pdf");
  soll("(4) „du“ aus der Akte mit Lesefehlern im Anschriftfeld (ERIK PROBE MANN) → du, sicher", f.betrifft?.sicher && /erik probemann/i.test(f.betrifft.wert), zeig(f.betrifft));
  soll("(4) eigener Name nie Absender (eingehend)", !/probe ?mann/i.test(f.absender?.wert || ""), zeig(f.absender)); }
{ const kind = werkstatt.replace("Inspektion nach", "Patient: Ben Probemann\nInspektion nach");
  const f = sieben(kind, "kind.pdf");
  soll("(5) um jemand anderen geht es („Patient: Ben …“) → nicht „du“", !(f.betrifft?.sicher && /erik/i.test(f.betrifft.wert)), zeig(f.betrifft)); }
S.ichSetzen?.(null);
// (6) personImText der Akte (alle Personen, Name/Anschrift/Geburtsdatum/Nummern bleiben dort): Formular ohne Anschriftfeld und ohne vollen Namen
const familie = `Stadtwerke Beispielstadt GmbH · Ringstraße 1 · 12345 Beispielstadt

Inhaber: B. Probemann, Lindenweg 4
Schülerausweis für das Schuljahr 2026/27
geboren am 03.05.2015
Mit freundlichen Grüßen
Stadtwerke Beispielstadt GmbH`;
const akte = (antwort) => { I.personAbgleichSetzen?.(() => antwort); };
S.haushaltSetzen(HAUS);
akte({ id: "PER-3", name: "Ben Probemann", treffer: ["geburtsdatum", "strasse+plz"], sicher: true });
{ const f = sieben(familie, "familie.pdf");
  soll("(6) Akte sicher (Geburtsdatum + Anschrift) → Person = Ben Probemann, sicher, Grund „aus der Akte“", f.betrifft?.sicher && f.betrifft.wert === "Ben Probemann" && /aus der Akte/.test(f.betrifft.grund), zeig(f.betrifft)); }
akte({ id: "PER-2", name: "Lina Probemann", treffer: ["strasse"], sicher: false });
{ const f = sieben(familie, "familie.pdf");
  soll("(7) ein schwacher Treffer → Vorschlag Lina Probemann, unsicher", !f.betrifft?.sicher && f.betrifft?.wert === "Lina Probemann", zeig(f.betrifft)); }
akte({ id: "PER-2", name: "Lina Probemann", treffer: ["strasse"], sicher: false });
{ const f = sieben(gehalt, "gehalt.pdf");
  soll("(8) sicher Erkanntes (Erik im Anschriftfeld) bleibt – schwacher Akte-Treffer ändert nichts", f.betrifft?.sicher && /erik probemann/i.test(f.betrifft.wert), zeig(f.betrifft)); }
akte(null);
{ const f = sieben(familie, "familie.pdf");
  soll("(9) Akte findet nichts/Gleichstand (null) → bleibt offen", !f.betrifft?.sicher, zeig(f.betrifft)); }
// (10) Brief an die Eltern über das Kind: Haushalt aus der Akte (FA-Format mit Kennung, Anrede aus der Rolle) entscheidet vor „du“ und vor personImText
const eltern = `Grundschule am Lindenweg · Schulstraße 2 · 12345 Beispielstadt
Frau
Lina Probemann
Lindenweg 4
12345 Beispielstadt

Halbjahreszeugnis für Ben Probemann
Klasse 4b, Schuljahr 2026/27
Mit freundlichen Grüßen
Grundschule am Lindenweg`;
const HAUS_FA = { name: "Probemann", personen: [{ id: "P-1", vorname: "Erik", name: "Probemann", anrede: "Herr" }, { id: "P-2", vorname: "Lina", name: "Probemann", anrede: "Frau" }, { id: "P-3", vorname: "Ben", name: "Probemann", anrede: "Kind" }] };
S.ichSetzen?.({ name: "Lina Probemann", imText: (t) => ({ name: t.includes("Lina Probemann"), anschrift: false }) });
akte({ id: "P-2", name: "Lina Probemann", treffer: ["name", "strasse+plz"], sicher: true });
S.haushaltSetzen(HAUS_FA);
{ const f = sieben(eltern, "zeugnis.pdf");
  soll("(10) mit Haushalt der Akte: Zeugnis an Lina über Ben → Person = Ben Probemann, sicher", f.betrifft?.sicher && f.betrifft.wert === "Ben Probemann", zeig(f.betrifft)); }
S.haushaltSetzen(null);
{ const f = sieben(eltern, "zeugnis.pdf");
  soll("(11) Gegenprobe ohne Haushalt (heutiger Weg): nicht Ben – die Empfängerin gewinnt", f.betrifft?.wert !== "Ben Probemann", zeig(f.betrifft)); }
S.ichSetzen?.(null);
I.personAbgleichSetzen?.(null); S.haushaltSetzen(null);
console.log(`\n${gruen} grün, ${rot} rot (Person/Absender 2.28.128)`);
process.exit(rot ? 1 : 0);
