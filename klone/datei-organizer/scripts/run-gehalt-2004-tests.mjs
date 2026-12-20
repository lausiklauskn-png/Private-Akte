// 0.4.48 (HS5/Klaus 20.12., Gehaltsabrechnungen 2004 – nur erfundene Nachbauten): (2) der Spaltenkopf der Abrechnungstabelle („SV-Tage KV RV AV PV St-Tage
// SV-AG Anteil“) wurde Arbeitgeber/Absender; (3) die „Auszahlung“ kam aus der Jahres-/kumulierten Spalte und stieg Monat für Monat.
//   node scripts/run-gehalt-2004-tests.mjs                        → grün
//   node scripts/run-gehalt-2004-tests.mjs --wurzel <alter Stand> → Gegenprobe (cd85255): muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { existsSync } from "node:fs";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const L = (f) => import(pathToFileURL(`${wurzel}/lib/${f}`).href);
const { betragLohn, absenderSauber } = await L("erkennen.ts");
const { einlesen } = await L("einlesen.ts");
const { siebe } = await L("siebe.ts");
const { namensVorschlag } = await import(pathToFileURL(`${wurzel}/src/namens-vorschlag.ts`).href);
const reihe = existsSync(`${wurzel}/lib/lohnreihe.ts`) ? await L("lohnreihe.ts") : { lohnReiheKumuliert: () => new Set() };
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };

const MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August"];
const abrechnung = (m, { jahrZuerst = false, ohneKopf = false } = {}) => {
  const geld = (x) => x.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+,)/g, ".");
  const mw = 1879.85 + m * 3.1, monat = geld(mw), jahr = geld(mw * (m + 1)), netto = geld(mw + 124), nettoJ = geld((mw + 124) * (m + 1));
  const zwei = (a, b) => jahrZuerst ? `${b}    ${a}` : `${a}    ${b}`;
  return `Muster Lohnbau GmbH · Hafenstraße 6 · 12345 Beispielstadt
Herrn
Ole Probe
Lindenweg 4
12345 Beispielstadt
Abrechnung der Brutto/Netto-Bezüge für ${MON[m]} 2004                     Betriebsstätte
SV-Tage KV RV AV PV St-Tage SV-AG Anteil
30 1 1 1 1 30 1
Personalnummer 004711 Steuerklasse 3
${ohneKopf ? "Bezeichnung" : jahrZuerst ? "Bezeichnung                    Jahr            Monat" : "Bezeichnung                    Monat            Jahr"}
Gehalt ${zwei("2.900,00", "26.100,00")}
Gesamt-Brutto ${zwei("2.900,00", "26.100,00")}
Lohnsteuer ${zwei("410,16", "3.691,44")}
Netto-Verdienst ${zwei(netto, nettoJ)}
Summe Nettoabzüge ${zwei("124,00", "1.116,00")}
Auszahlung ${zwei(monat, jahr)}`;
};
// (3) Monatsspalte statt Jahresspalte
const a = betragLohn(abrechnung(7));
soll(`Auszahlung aus der Monatsspalte (Kopf „Monat · Jahr“): ${a?.wert}`, /^1\.901,55/.test(a?.wert || ""), a?.grund);
const b = betragLohn(abrechnung(7, { jahrZuerst: true }));
soll(`Auszahlung aus der Monatsspalte (Kopf „Jahr · Monat“): ${b?.wert}`, /^1\.901,55/.test(b?.wert || ""), b?.grund);
const c = betragLohn(abrechnung(7, { ohneKopf: true }).replace(/(Auszahlung) .*/, "$1 1.901,55"));
soll(`Ohne Jahresspalte unverändert (eine Zahl): ${c?.wert}`, /^1\.901,55/.test(c?.wert || ""));
const dm = betragLohn("Abrechnung der Brutto/Netto-Bezüge für November 2002\nAbrechnung Monat/Jahr 11/2002\nNetto-Verdienst 1.919,85 EUR\nSumme Netto Be-/Abzüge 120,00 EUR\nAuszahlung 3.520,21 DM   Auszahlung 1.799,85 EUR");
soll(`DM/EUR wie bisher (Kopfzeile mit Zahl zählt nicht als Spaltenkopf): ${dm?.wert}`, /^1\.799,85/.test(dm?.wert || ""));
// (2) Tabellenkopf nie Absender
soll(`„SV-Tage KV RV AV PV St-Tage SV-AG Anteil“ ist kein Absender (${absenderSauber("SV-Tage KV RV AV PV St-Tage SV-AG Anteil")})`, absenderSauber("SV-Tage KV RV AV PV St-Tage SV-AG Anteil") === "unbekannt");
for (const ok of ["Muster Lohnbau GmbH", "AOK Nordwest", "DAK Gesundheit", "Stadtwerke Beispielstadt"]) soll(`„${ok}“ bleibt Absender`, absenderSauber(ok) === ok);
const datei = async (text, i = 0) => { const t = await einlesen({ pfad: `Brief_${i}.txt`, name: `Brief_${i}.txt`, geaendert: Date.UTC(2026, 11, 1) + i, bytes: new TextEncoder().encode(text) }, async () => "", 0); return siebe(t[0], 5, []); };
const d = await datei(abrechnung(2));
soll(`Ganze Abrechnung: Absender ist nicht der Tabellenkopf („${d.felder.absender?.wert}“)`, !/SV-Tage|KV RV/.test(d.felder.absender?.wert || ""), d.felder.absender?.grund);
const ohneKopfzeile = abrechnung(2).split("\n").slice(1).join("\n") + "\nMuster Lohnbau GmbH · Geschäftsführung: Ole Muster · Amtsgericht Beispielstadt";
const d2 = await datei(ohneKopfzeile, 1);
soll(`Ohne Briefkopf („Betriebsstätte“ am Zeilenende, darunter der Tabellenkopf): Absender nicht „SV-Tage …“ („${d2.felder.absender?.wert}“)`, !/SV-Tage|KV RV/.test(d2.felder.absender?.wert || ""), d2.felder.absender?.grund);
soll(`Ganze Abrechnung: Betrag = Monatsauszahlung („${d.felder.betrag?.wert}“)`, /^1\.886,05/.test(d.felder.betrag?.wert || ""), d.felder.betrag?.grund);
// Lexware-ähnliche Seite (HS5 18:03, Klaus' Bilder – erfundener Nachbau): Absenderzeile über dem Anschriftfeld, Tabellenkopf rechts oben, unten links „Aufgelaufene
// Jahreswerte“ mit „Auszahlung 11.781,89 EUR“ (kumuliert), rechte Spalte „Summe Netto Be-/Abzüge“ → „Auszahlung 1.385,89 EUR“ (Monat). Spalten in der Texterkennung zusammengezogen.
const lexware = ({ dezember = false } = {}) => `Muster Lohnbau GmbH , Hafenstraße 6, 12345 Beispielstadt          SV-Tage KV RV AV PV St-Tage SV-AG Anteil
Herrn                                                               30 1 1 1 1 30 1
Ole Probe zus.
Lindenweg 4
12345 Beispielstadt
Abrechnung der Brutto/Netto-Bezüge für ${dezember ? "Dezember" : "August"} 2004
Personalnummer 004711   Steuerklasse 3
Gehalt                                    1.658,00
Gesamt-Brutto                             1.658,00
Lohnsteuer 120,16
Solidaritätszuschlag 6,60
Kirchensteuer 10,81
Krankenversicherung 117,72
Rentenversicherung 161,66
Arbeitslosenversicherung 53,89
Pflegeversicherung 14,10
Netto-Verdienst 1.173,06
Aufgelaufene Jahreswerte          Summe Netto Be-/Abzüge ${dezember ? "-800,00" : "212,83"}
Gesamt-Brutto 13.264,00
Steuer-Brutto 13.264,00
Lohnsteuer 961,28
Auszahlung 11.781,89 EUR${dezember ? "" : `
                                    Auszahlung 1.385,89 EUR`}`;
const lx = await datei(lexware(), 3);
soll(`Lexware: Absender = Arbeitgeber aus der Absenderzeile, nicht der Tabellenkopf („${lx.felder.absender?.wert}“)`, /Muster Lohnbau/.test(lx.felder.absender?.wert || "") && !/SV-Tage/.test(lx.felder.absender?.wert || ""), lx.felder.absender?.grund);
soll(`Lexware: Betrag = Monats-Auszahlung 1.385,89 €, nie die aufgelaufene 11.781,89 („${lx.felder.betrag?.wert}“)`, /^1\.385,89/.test(lx.felder.betrag?.wert || ""), lx.felder.betrag?.grund);
soll(`Lexware: Person nie „Herr zus“ („${lx.felder.betrifft?.wert}“)`, !/\bzus\b/i.test(lx.felder.betrifft?.wert || ""));
const titel = namensVorschlag(lx);
soll(`Lexware: Titel nennt die Firma, nicht den Tabellenkopf („${titel}“)`, /Muster Lohnbau/.test(titel) && !/SV-Tage/.test(titel));
const rollen = Object.fromEntries((lx.betraege || []).map((x) => [x.rolle, x.cent]));
soll(`Lexware: Rollen wie BookLedgerPro (brutto, lohnsteuer, soli, kirchensteuer, sv-an, auszahlung): ${JSON.stringify(rollen)}`, rollen.brutto === 165800 && rollen.lohnsteuer === 12016 && rollen.soli === 660 && rollen.kirchensteuer === 1081 && rollen["sv-an"] === 34737 && rollen.auszahlung === 138589);
soll("Lexware: Gegenprüfung Netto = Brutto − Steuern − SV-AN stimmt → Brutto/Netto sicher", (lx.betraege || []).filter((x) => x.rolle === "brutto" || x.rolle === "netto").every((x) => x.sicher));
const falsch = await datei(lexware().replace("Netto-Verdienst 1.173,06", "Netto-Verdienst 1.273,06"), 4);
soll("Lexware: Netto passt nicht zu Brutto − Steuern − SV-AN → Brutto/Netto „bitte prüfen“", (falsch.betraege || []).some((x) => x.rolle === "netto" && !x.sicher));
const dez = await datei(lexware({ dezember: true }), 5);
soll(`Dezember ohne Monats-Auszahlung: kein sicherer negativer Betrag, nie die aufgelaufene 11.781,89 („${dez.felder.betrag?.wert}“, ${dez.felder.betrag?.sicher ? "sicher" : "unsicher"})`, !(dez.felder.betrag?.sicher && /^-/.test(dez.felder.betrag?.wert || "")) && !(dez.felder.betrag?.sicher && /11\.781,89/.test(dez.felder.betrag?.wert || "")));
// (3b) Plausibilität über die Monate: wie eine Summe wachsende Beträge → unsicher
const F = (wert, sicher = true, quelle = "regel") => ({ wert, sicher, grund: "", quelle });
const lohn = (m, betrag) => ({ pfad: `L${m}.pdf`, name: `L${m}.pdf`, stufe: 5, volltext: abrechnung(m), kopfText: abrechnung(m).slice(0, 1500),
  felder: { schriftstueck: F("Gehaltsabrechnung"), absender: F("Muster Lohnbau GmbH"), datum: F(`2004-0${m + 1}-28`), betrag: F(betrag) } });
const kum = [lohn(2, "4.661,10 €"), lohn(4, "7.536,54 €"), lohn(5, "8.980,55 €"), lohn(7, "11.781,89 €")];
const k = reihe.lohnReiheKumuliert(kum);
soll(`März 4.661,10 · Mai 7.536,54 · Juni 8.980,55 · Aug 11.781,89 → als Summe erkannt (${k.size} von 4)`, k.size === 4);
const normal = [lohn(2, "1.886,05 €"), lohn(4, "1.892,25 €"), lohn(5, "1.895,35 €"), lohn(7, "1.901,55 €")];
soll(`Gewöhnliche Monatsbeträge (leicht steigend) bleiben sicher (${reihe.lohnReiheKumuliert(normal).size} markiert)`, reihe.lohnReiheKumuliert(normal).size === 0);
const zwei = [lohn(2, "4.661,10 €"), lohn(4, "7.536,54 €")];
soll("Zwei Abrechnungen reichen nicht für die Reihe", reihe.lohnReiheKumuliert(zwei).size === 0);
console.log(`\nGehaltsabrechnungen 2004: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
