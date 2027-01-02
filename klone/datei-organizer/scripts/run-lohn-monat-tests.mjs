// 0.4.69: Gehalts-, Lohn-, Bezüge- und Rentenabrechnungen tragen ihren Abrechnungsmonat, nie Eintritt, Geburt oder „gültig ab“. Andere Dokumentarten behalten ihr Datum. Alles erfunden.
//   node scripts/run-lohn-monat-tests.mjs → grün · GEGEN=1, 3, 4 (Schalter) oder --wurzel <alter Stand> → Gegenprobe, muss rot werden
//   --bestand misst zusätzlich alle Probentexte im Repo alt gegen neu (rund 20 s)
import assert from "node:assert/strict"; import { execFileSync } from "node:child_process"; import { readFileSync } from "node:fs"; import { resolve } from "node:path"; import { pathToFileURL } from "node:url"; import { messen } from "./lohn-zufall.mjs";
const args = process.argv.slice(2), hier = resolve(new URL("..", import.meta.url).pathname), wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : hier;
if (process.env.GEGEN === "1") globalThis.__lohnDatumAlt = true; if (process.env.GEGEN === "3") globalThis.__lohnBriefAlt = true; /* 3: auch ein Brief, der eine Abrechnung nur erwähnt → rot */ if (process.env.GEGEN === "4") globalThis.__lohnAnredeAlt = true; /* 4: Anrede und Rechnungswörter wie vor der Durchsicht → rot */
const L = (f) => import(pathToFileURL(`${wurzel}/lib/${f}`).href), { siebe, neuEinordnen } = await L("siebe.ts"), { gehaltLesen, lohnDatum } = await L("gehalt.ts"), { nameAusFeldern } = await L("namen.ts");
let gruen = 0, rot = 0; const probe = (n, f) => { try { f(); gruen++; console.log(`🟢 ${n}`); } catch (e) { rot++; console.log(`🔴 ${n}: ${String(e.message).slice(0, 400)}`); } };
const lauf = (t, stufe = 5) => siebe({ pfad: "x.pdf", name: "Scan-0001.pdf", art: "pdf", groesse: t.length, geaendert: 0, kopfText: t.slice(0, 1500), volltext: t, felder: {}, stufe: 1 }, stufe), D = (t) => lauf(t, 2).felder.datum?.wert ?? null;
const alt = (f) => { const v = globalThis.__lohnDatumAlt; globalThis.__lohnDatumAlt = true; try { return f(); } finally { if (v) globalThis.__lohnDatumAlt = v; else delete globalThis.__lohnDatumAlt; } };
const WERTE = "Gesamt-Brutto 3.200,00\nLohnsteuer 410,00\nKrankenversicherung 250,00\nRentenversicherung 297,60\nAuszahlungsbetrag 2.230,00";
const PERSON = "Personal-Nr. 4711  Geburtsdatum 05.06.1980  Eintritt 01.04.2015\nSteuerklasse 1  gültig ab 01.01.2016  Konzerneintritt 01.02.2012\nTarif ab 01.03.2023";
// [Aufbau, Text, Datum]
const ABRECHNUNGEN = [
  ["Brutto/Netto-Bezüge für März 2024", `Beispielwerk Nord GmbH\nAbrechnung der Brutto/Netto-Bezüge für März 2024\n${PERSON}\n${WERTE}`, "2024-03-31"],
  ["Verdienstabrechnung 03/2024", `Muster Logistik GmbH\nVerdienstabrechnung 03/2024\n${PERSON}\n${WERTE}`, "2024-03-31"],
  ["Abrechnungsmonat 202403", `Probe Handel AG\nEntgeltabrechnung\nEintrittsdatum: 01.04.2015  Abrechnungsmonat 202403\nGeburtsdatum: 05.06.1980\n${WERTE}`, "2024-03-31"],
  ["Zeitraum 01.03.2024–31.03.2024", `Gehaltsabrechnung\nErfundene Bau KG\nEintritt: 01.04.2015\nZeitraum 01.03.2024–31.03.2024\n${WERTE}`, "2024-03-31"],
  ["Zeitraum 01.03. - 31.03.2024", `Gehaltsabrechnung\nGeb.-Datum 05.06.1980\nAbrechnungszeitraum 01.03. - 31.03.2024\n${WERTE}`, "2024-03-31"],
  ["Zeitraum 16.02.2024 bis 15.03.2024", `Lohnabrechnung\nEintritt 01.04.2015\nLohnzeitraum: 16.02.2024 bis 15.03.2024\n${WERTE}`, "2024-03-31"],
  ["Zahltag im Monat", `Lohn- und Gehaltsabrechnung Februar 2024\nEintritt 01.04.2015\nZahltag: 27.02.2024\n${WERTE}`, "2024-02-27"],
  ["Zahltag im Monat danach", `Lohnabrechnung Februar 2024\nEintritt 01.04.2015\nAuszahlung am 10.03.2024\n${WERTE}`, "2024-02-29"],
  ["Druckdatum nebenan", `Entgeltabrechnung Mai 2023    Druckdatum: 26.05.2023\nEintritt 01.04.2015\n${WERTE}`, "2023-05-31"],
  ["Tabelle: Kopfzeile, Werte darunter", `Beispielwerk Nord GmbH\nVerdienstabrechnung\nPersonal-Nr.   Geburtsdatum   Steuerklasse   Eintritt\n4711           05.06.1980     1              01.04.2015\nMonat/Jahr\n11/2022\n${WERTE}`, "2022-11-30"],
  ["Eintritt ausgeschrieben vor dem Monat", `Verdienstabrechnung\nEintritt: 1. April 2015\nMonat: Juli 2021\n${WERTE}`, "2021-07-31"],
  ["Rückrechnung für einen anderen Monat", `Beispielwerk Nord GmbH\nRückrechnung für Januar 2024\nAbrechnung der Brutto/Netto-Bezüge für März 2024\n${PERSON}\n${WERTE}`, "2024-03-31"],
  ["Bezügemitteilung (öffentlicher Dienst)", `Landesamt Beispielstadt\nBezügemitteilung für den Monat Dezember 2019\nDienstzeitbeginn 01.08.1999\nBruttobezüge 4.100,00\nLohnsteuer 600,00\nAuszahlung 2.900,00`, "2019-12-31"],
  ["Betriebsrente", `Erfundene Pensionskasse\nRentenabrechnung 06/2020\nRentenbeginn: 01.07.2018\nGeburtsdatum: 05.06.1953\nMonatsrente brutto 640,00\nKrankenversicherung 92,00\nZahlbetrag 548,00`, "2020-06-30"],
  ["Versorgungsbezüge", `Abrechnung der Versorgungsbezüge\nfür September 2018\nVersorgungsbeginn 01.01.2010\nBrutto 2.100,00\nLohnsteuer 130,00\nÜberweisung 1.970,00`, "2018-09-30"],
  ["zweistelliges Jahr", `Lohnabrechnung 04/98\nEintritt 01.10.89\nBruttolohn 4.200,00 DM\nLohnsteuer 700,00 DM\nAuszahlung 2.600,00 DM`, "1998-04-30"],
  ["Englisch: Pay Slip March 2024", `Example Works Ltd\nPay Slip March 2024\nEmployee No 4711  Date of Birth 05/06/1980  Hire Date 01/04/2015\nGross Pay 3,200.00\nIncome Tax 410.00\nNet Pay 2,230.00`, "2024-03-31"],
  ["Englisch: Pay Period", `Example Works Inc\nEarnings Statement\nHire Date: 04/01/2015\nPay Period: 03/01/2024 - 03/31/2024\nPay Date: 03/28/2024\nGross 3,200.00\nFederal Tax 410.00\nNet Pay 2,230.00`, "2024-03-28"],
  ["Englisch: Payslip 2024-03", `Payslip 2024-03\nStart Date 2015-04-01\nGross Pay 3,200.00\nTax 410.00\nNet Pay 2,230.00`, "2024-03-31"],
  ["Texterkennung: Überschrift mit Fehlern", `Beispielwerk Nord GrnbH\nAbrechnunq der Brutto/Netto-Bezuge fur Marz 2O24\nPersonal-Nr. 47l1 Geb.-Datum O5.06.1980 Eintritt 0l.04.2015\n${WERTE}`, "2024-03-31"],
  ["Texterkennung: Gehaltsabrechnunq Dezernber", `Gehaltsabrechnunq Dezernber 2023\nEintritt 0l.04.2O15\n${WERTE}`, "2023-12-31"],
  ["Texterkennung: Verdienst abrechnung O3/2024", `Verdienst abrechnung O3/2024\nEintrittsdaturn 01.04.2015\n${WERTE}`, "2024-03-31"],
  ["Texterkennung: Ju1i", `Entge1tabrechnung Ju1i 2022\nEintritt 01.04.2015\n${WERTE}`, "2022-07-31"],
  ["Tabelle: Eintritt und Monat nebeneinander", `Probe Handel AG\nLohnabrechnung\nPers.-Nr.  Eintritt    Abr.-Monat  St.Kl.\n4711       01.04.2015  03/2024     1\n${WERTE}`, "2024-03-31"],
  ["Eintritt direkt vor dem Abrechnungsmonat", `Entgeltabrechnung\nEintritt 01.04.2015 Abrechnungsmonat: März 2024 gültig ab 01/2016\n${WERTE}`, "2024-03-31"],
  ["Monat in eigener Zeile, Tarif ab 03/2023", `Abrechnung der Brutto/Netto-Bezüge\nTarif ab 03/2023\nFormular Version 01/2019\n4711 Mara Testfeld\nfür März 2024            28.03.2024   Blatt 1\n${WERTE}`, "2024-03-31"],
  ["Ganze Seite in einer Zeile", `Beispielwerk Nord GmbH Musterweg 1 12345 Beispielstadt Abrechnung der Brutto/Netto-Bezüge für März 2024 ${PERSON.replace(/\n/g, " ")} ${WERTE.replace(/\n/g, " ")}`, "2024-03-31"],
  ["Nachberechnung steht in der Überschrift mit", `Gehaltsabrechnung März 2024 mit Nachberechnung Januar 2024\nEintritt 01.04.2015\n${WERTE}`, "2024-03-31"],
  ["Jahreswerte stören nicht", `Lohnabrechnung Mai 2024\nEintritt 01.04.2015\nJahreswerte 01.01.2024 - 31.05.2024 kumuliert\n${WERTE}`, "2024-05-31"],
  ["Ohne Monat: nie der Eintritt, lieber das Datum des Papiers", `Gehaltsabrechnung\nEintrittsdatum: 01.04.2015\nGeburtsdatum: 05.06.1980\nDatum: 28.03.2024\n${WERTE}`, "2024-03-28"],
  ["Ohne Monat und nur Eintritt/Geburt: kein Datum", `Gehaltsabrechnung\nEintrittsdatum: 01.04.2015\nGeburtsdatum: 05.06.1980\n${WERTE}`, null],
];
const ANDERE = [
  ["Anschreiben in einer Zeile", "Muster Steuerberatung Beispielweg 3 12345 Beispielstadt, den 12.04.2024 Sehr geehrte Frau Testfeld, mit diesem Schreiben übergeben wir Ihre Gehaltsabrechnung für März 2024. Brutto 3.200,00 Netto 2.230,00 und Lohnsteuer stimmen.\nMit freundlichen Grüßen"],
  ["Anschreiben", "Muster Steuerberatung\nBeispielstadt, den 12.04.2024\nAnbei senden wir die Lohnabrechnung für März 2024.\nBrutto, Netto, Lohnsteuer und Sozialversicherung sind geprüft."],
  ["Rechnung vom Lohnbüro", "Lohnbüro Beispiel\nRechnung Nr. 4711\nRechnungsdatum 05.04.2024\nLohnabrechnung März 2024, 5 Personen\nNetto 100,00\nUmsatzsteuer 19,00\nBrutto 119,00"],
  ["Heizkostenabrechnung", "Hausverwaltung Probe\nHeizkostenabrechnung 01.01.2023 - 31.12.2023\nDatum: 14.05.2024\nAuszahlung 120,00\nNetto 900,00 Brutto 1.000,00"],
  ["Telefonabrechnung", "Mobilfunk Probe\nTelefonabrechnung März 2024\nDatum 02.04.2024\nNetto 20,00 Brutto 23,80 Auszahlung"],
  ["Lohnsteuerbescheinigung", "Ausdruck der elektronischen Lohnsteuerbescheinigung für 2023\nDatum: 04.01.2024\nBruttoarbeitslohn 38.400,00\nEinbehaltene Lohnsteuer 4.920,00\nRentenversicherung\nEintritt 01.04.2015"],
  ["Meldebescheinigung", "Meldebescheinigung zur Sozialversicherung\nDatum: 05.01.2024\nBeschäftigungszeit 01.01.2023 - 31.12.2023\nEntgelt brutto 38.400\nRentenversicherung"],
  ["Arbeitsvertrag", "Arbeitsvertrag\nBeispielstadt, den 15.02.2015\nBeginn 01.04.2015\nBrutto 3.200,00 monatlich, Auszahlung zum Monatsende, Lohnsteuer, Rentenversicherung"],
  ["Rentenbescheid", "Erfundene Rentenversicherung\nRentenbescheid\nDatum 03.05.2018\nRentenbeginn 01.07.2018\nMonatsrente brutto 640,00 netto 548,00 Krankenversicherung"],
  ["Kontoauszug", "Muster Sparkasse\nKontoauszug 3/2024\nvom 01.03.2024 bis 31.03.2024\nLohn/Gehalt Beispielwerk Nord 2.230,00\nAuszahlung 100,00"],
  ["Kreditantrag", "Erfundene Sparbank AG\nDarlehensvertrag Nr. 4711\nDatum 05.10.2026\nEffektiver Jahreszins 5,90 %\nGehaltsabrechnung September 2026 geprüft, Brutto, Netto, Sozialversicherung"],
  ["Rentenanpassung mit Rentenbezugsmitteilung", "Erfundene Rentenversicherung\nDatum: 20.06.2025\nRentenanpassung zum 1. Juli 2025\nMonatliche Rente 1.684,12\nKrankenversicherung 137,26\nZahlbetrag 1.485,39\nDie Rentenbezugsmitteilung geht an das Finanzamt.\nDer neue Betrag wird erstmals Ende Juli 2025 gezahlt."],
  ["Arbeitgeberbescheinigung, unterschrieben von der Entgeltabrechnung", "Beispielwerk Nord GmbH\nBeispielstadt, 16.03.2026\nBescheinigung des Arbeitgebers für das Elterngeld\nBruttoentgelt der letzten 12 Monate (03/2025 bis 02/2026):\nLohnsteuer und Rentenversicherung siehe Anlage, Netto 2.230,00\ngez. Muster, Entgeltabrechnung"],
];

/** Briefe, die eine Abrechnung nur erwähnen (Fund HS-WPP 2, 02.01.2027): sie behalten ihr Briefdatum */
const ERWAEHNT = [["Jobcenter fordert an", "Jobcenter Musterstadt\nMusterstadt, 12.02.2026\nSehr geehrte Frau Beispiel,\nbitte reichen Sie ein:\n- Gehaltsabrechnung Januar 2026\n- Nachweis Brutto und Netto, Lohnsteuer, Krankenversicherung\nMit freundlichen Grüßen"], ["Arbeitgeber legt bei", "Muster GmbH\n12.04.2026\nBetreff: Ihre Gehaltsabrechnung März 2026\nBrutto 3.200,00 EUR, Netto 2.100,00 EUR, Lohnsteuer 300,00 EUR"], ["Finanzamt: es fehlt", "Finanzamt Musterstadt\n20.01.2026\nGehaltsabrechnung Dezember 2025\nfehlt. Brutto, Netto und Lohnsteuer sind nachzuweisen.\nFrist 20.02.2026"],
  ["E-Mail", "Von: lohn@example.invalid\nAn: mara@example.invalid\nGesendet: 05.05.2026\nEntgeltabrechnung April 2026\nBrutto 3.200,00 Netto 2.100,00 Lohnsteuer 300,00"], ["Kita", "Kita Sonnenschein\n03.03.2026\nLiebe Eltern,\nLohnabrechnung Februar 2026\nbitte mit Brutto, Netto und Lohnsteuer abgeben, Beitrag 120,00 EUR oder 180,00 EUR\nViele Grüße"], ["Vermieter", "Hausverwaltung Muster\n09.09.2026\nGuten Tag,\nVerdienstabrechnung August 2026\nbrauchen wir mit Brutto 3.000,00 und Netto 2.000,00, Lohnsteuer"]];
const ZEITRAUM = `Muster GmbH\nEntgeltabrechnung\nAbrechnungszeitraum\nVon: 01.03.2024 Bis: 31.03.2024\nEintritt 01.04.2015\nGesamtbrutto 3.200,00\nLohnsteuer 410,00\nKrankenversicherung 250,00\nAuszahlungsbetrag 2.230,00`;
probe(`${ERWAEHNT.length} Briefe, die eine Abrechnung nur erwähnen: das Briefdatum bleibt; „Von: 01.03.2024“ im Zeitraum stört nicht`, () => { const f = ERWAEHNT.filter(([, t]) => D(t) !== alt(() => D(t))).map(([n, t]) => `${n}: ${D(t)} statt ${alt(() => D(t))}`); assert.deepEqual(f, []); assert.deepEqual(ERWAEHNT.filter(([, t]) => lohnDatum(t) !== null).map(([n]) => n), []); assert.equal(D(ZEITRAUM), "2024-03-31"); });
for (const [n, t, soll] of ABRECHNUNGEN) probe(`${n} → ${soll}`, () => assert.equal(D(t), soll));
probe("Zwölf Monate einer Firma („03/2024“, Eintritt davor): zwölf verschiedene Daten und Namen", () => {
  const d = Array.from({ length: 12 }, (_, i) => lauf(`Muster Logistik GmbH\nEintritt 01.04.2015\nVerdienstabrechnung ${String(i + 1).padStart(2, "0")}/2024\n${WERTE}`));
  assert.deepEqual(d.map((x) => x.felder.datum?.wert.slice(0, 7)), d.map((_, i) => `2024-${String(i + 1).padStart(2, "0")}`)); assert.equal(new Set(d.map((x) => nameAusFeldern(x))).size, 12);
});
probe("Der Name nennt den Monat, auch wenn der Zahltag das Datum ist; eine Betriebsrente heißt nicht Gehaltsabrechnung", () => {
  const z = lauf(`Muster Logistik GmbH\nEntgeltabrechnung 02/2024\nEintritt 01.04.2015\nZahltag: 27.02.2024\n${WERTE}`); assert.equal(z.felder.datum?.wert, "2024-02-27"); assert.equal(nameAusFeldern(z), "Gehaltsabrechnung · Muster Logistik · Februar 2024");
  const r = lauf(ABRECHNUNGEN.find(([n]) => n === "Betriebsrente")[1]); assert.equal(nameAusFeldern(r), "Abrechnung · Erfundene Pensionskasse · 30.06.2020");
});
probe("gehaltLesen: Zeitraum = Abrechnungsmonat, auch ohne Überschrift nie der Eintritt", () => {
  assert.equal(gehaltLesen(ABRECHNUNGEN[1][1]).zeitraum, "2024-03");
  assert.equal(gehaltLesen(`Beispielwerk Nord GmbH\nEintritt: April 2015\nOktober 2026 Pers.-Nr. 1234\n${WERTE}`).zeitraum, "2026-10");
});
probe(`${ANDERE.length} andere Dokumentarten mit Lohnwörtern: alle Felder wie vorher`, () => { for (const [n, t] of ANDERE) assert.deepEqual(lauf(t).felder, alt(() => lauf(t).felder), n); });
probe("„Neu einordnen“: der bestätigte Eintritt wird zum Monat, ein bestätigter Tag im richtigen Monat bleibt, von Hand Gesetztes immer", () => {
  const t = ABRECHNUNGEN[6][1], mit = (wert, grund) => neuEinordnen({ ...lauf(t), felder: { ...lauf(t).felder, datum: { wert, sicher: true, quelle: "du", grund } } }).felder.datum.wert;
  assert.equal(mit("2015-04-01", "von dir bestätigt"), "2024-02-27"); assert.equal(mit("2024-02-29", "von dir bestätigt"), "2024-02-29"); assert.equal(mit("2015-04-01", "von dir korrigiert"), "2015-04-01");
});
// ---------- Durchsicht vom 02.01.2027: Anrede, „Abrechnungsnummer“, Umsatzsteuer auf der Abrechnung, spaltenweise gelesen ----------
const LOHN = "Gesamt-Brutto 3.200,00\nLohnsteuer 410,00\nKrankenversicherung 250,00\nRentenversicherung 297,60\nAuszahlungsbetrag 2.230,00", ANREDEN = ["Sehr geehrte Mitarbeiterinnen und Mitarbeiter,", "Liebe Kolleginnen,", "An: Anna Erfunden", "Guten Tag Frau Erfunden,"], voll = (t) => { const d = lauf(t); return [d.felder.datum?.wert, d.felder.schriftstueck?.wert, !!d.gehalt].join(" · "); };
for (const a of ANREDEN) probe(`Echte Abrechnung mit „${a}“: Abrechnungsmonat, nicht der Eintritt`, () => assert.equal(voll(`Muster GmbH\nGehaltsabrechnung März 2024\nEintritt 01.02.2010\n${a}\nhier ist Ihre Übersicht.\n${LOHN}\nMit freundlichen Grüßen`), "2024-03-31 · Abrechnung · true"));
for (const [n, z] of [["Abrechnungsnummer", "Abrechnungsnummer: 815"], ["Abrechnungs-Nr.", "Abrechnung Nr. 815"], ["Abrechnungsbetrag", "Abrechnungsbetrag 2.230,00"], ["19 % MwSt", "Firmenwagen inkl. 19 % MwSt 350,00"], ["USt 19 %", "Reisekosten USt 19 % 59,50"], ["USt-IdNr.", "USt-IdNr. DE000000000"]]) probe(`„${n}“ macht aus der Abrechnung keine Rechnung`, () => { assert.equal(voll(`Muster GmbH\nGehaltsabrechnung März 2024\nEintritt 01.02.2010\n${z}\n${LOHN}`), "2024-03-31 · Abrechnung · true"); });
probe("„Gehaltsabrechnung Nr. 5“ und spaltenweise gelesene Seite (erst Bezeichnungen, dann Werte)", () => { assert.equal(voll(`Muster GmbH\nGehaltsabrechnung Nr. 5\nMonat März 2024\nEintritt 01.02.2010\n${LOHN}`), "2024-03-31 · Abrechnung · true");
  assert.equal(voll("Muster GmbH\nLohnabrechnung März 2024\nPersonal-Nr.\nEintritt\nGeburtsdatum\n4711\n01.02.2010\n05.06.1980\nLiebe Kolleginnen,\nGrundgehalt\nBrutto\nLohnsteuer\nKrankenversicherung\nRentenversicherung\nAuszahlung\n3.200,00\n3.200,00\n410,00\n250,00\n297,60\n2.230,00"), "2024-03-31 · Abrechnung · true"); });
const RECHNUNGEN = ["Lohnkontor Muster GmbH\nLohn- und Gehaltsabrechnung für kleine Betriebe\nRECHNUNG LK-26-0318 vom 30.10.2026\nAbrechnungsmonat Oktober 2026\n3 Lohnabrechnungen 42,00\nLohnsteuer-Anmeldung 12,00\nBeitragsnachweis Krankenversicherung 9,00\nnetto 63,00\nUmsatzsteuer 19 % 11,97\nRechnungsbetrag 74,97", "Steuerberatung Muster\nRechnung 26-0977 vom 08.09.2026\nLohnbuchführung August 2026\nAnfertigung der Lohnabrechnung, 3 Arbeitnehmer x 18,00 54,00\nLohnsteuer-Anmeldung 15,00\nnetto 69,00\n19 % USt 13,11\nEndbetrag 82,11 EUR", "Lohnservice Muster\nMusterstadt, 05.04.2026\nRechnungsnummer 4711\nLohnabrechnung März 2026\nje Abrechnung 14,00\nMeldungen Krankenversicherung und Rentenversicherung 20,00\nLohnsteuer-Anmeldung 15,00\nNettobetrag 77,00\nMwSt 19 % 14,63\nzu zahlen 91,63"];
probe(`${RECHNUNGEN.length} Rechnungen vom Lohnbüro bleiben Rechnungen mit ihrem Datum`, () => { for (const t of RECHNUNGEN) { const d = lauf(t); assert.equal(d.felder.schriftstueck?.wert, "Rechnung", t); assert.equal(d.gehalt, undefined); assert.ok(!/^Abrechnungsmonat/.test(d.felder.datum?.grund || ""), d.felder.datum?.grund); } });
const ZUFALL = await messen(wurzel, 1500, 1); probe("1500 erfundene Abrechnungen vom Zufallsgenerator: nie ein falsches Datum, mindestens 90 % richtig, der Rest leer", () => { const n = (u) => ZUFALL.filter((x) => x.urteil === u).length; console.log(`   richtig ${n("richtig")} · leer ${n("leer")} · falsch ${n("falsch")}`); assert.equal(n("falsch"), 0); assert.ok(n("richtig") >= 1350); });
if (args.includes("--bestand")) probe("Alle Probentexte im Repo alt gegen neu: nur Abrechnungen ändern sich, und nur ihr Datum", () => {
  const dateien = execFileSync("git", ["ls-files", "-z", "*.txt"], { cwd: hier, maxBuffer: 1e8 }).toString().split("\0").filter(Boolean), zahl = { texte: 0, gleich: 0, vorherOhneDatum: 0, gleicherMonat: 0, andererMonat: 0, jetztOhneDatum: 0 }, falsch = [];
  for (const f of dateien) { const t = readFileSync(`${hier}/${f}`, "utf8"); if (!t.trim()) continue; zahl.texte++;
    const a = alt(() => lauf(t).felder), n = lauf(t).felder, x = a.datum?.wert, y = n.datum?.wert, ohne = ({ datum, ...rest }) => JSON.stringify(rest);
    if (ohne(a) !== ohne(n) || (x !== y && !/abrechnung/i.test(n.schriftstueck?.wert || ""))) falsch.push(f);
    if (x === y) zahl.gleich++; else if (!x) zahl.vorherOhneDatum++; else if (!y) zahl.jetztOhneDatum++; else if (x.slice(0, 7) === y.slice(0, 7)) zahl.gleicherMonat++; else zahl.andererMonat++; }
  console.log(`   ${JSON.stringify(zahl)}`); assert.ok(zahl.texte > 7000); assert.deepEqual(falsch, []);
});
console.log(`\nAbrechnungsmonat: ${gruen} grün · ${rot} rot`); process.exit(rot ? 1 : 0);
