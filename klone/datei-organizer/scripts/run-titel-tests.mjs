// 0.4.59: der Name entsteht nur aus den Feldern (lib/namen.ts) – der Vorgang (zweiter Wert) steht nie mehr darin.
// Titel (namensVorschlag) – Funde aus Klaus' Bibliothek (2.28.124, HS5), nur erfundene Muster.
//  1 Kennung („99010190X999“) nie als Titelteil/Absender, Überschrift „Meldung zur Sozialversicherung“ nie zu „Meldung zur“ gekappt
//  2 Feldbeschriftung („Name Vorname“) nie im Titel
//  5 Formular-Datum in Kästchen („24 | 02 | 97“) im Datumsfeld und im Listennamen
//  3 eigener Name/Empfänger (auch „Nit zsche“ mit Lesefehler) und Ereignis mit Datum („Anmeldung 29.01.1996“) nie im Titel
//   node scripts/run-titel-tests.mjs                        → grün
//   node scripts/run-titel-tests.mjs --wurzel <alter Stand> → Gegenprobe mit src/namens-vorschlag.ts eines alten Stands: muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const { namensVorschlag } = await import(pathToFileURL(`${wurzel}/src/namens-vorschlag.ts`).href);
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const F = (wert, sicher = true) => ({ wert, sicher, grund: "", quelle: "ki" });
const datei = (felder, text = "") => ({ pfad: "x.pdf", name: "x.pdf", stufe: 5, felder, volltext: text, kopfText: text.slice(0, 1500) });

// 1
const t1 = namensVorschlag(datei({ schriftstueck: F("Bescheinigung"), absender: F("Meldung zur Sozialversicherung"), datum: F("1996-01-29") }), "99010190X999");
soll(`1: keine Kennung, kein „Meldung zur“ („${t1}“)`, !/99010190X999/.test(t1) && !/Meldung zur(?! Sozial)/.test(t1) && t1.length > 0);
const t1b = namensVorschlag(datei({ schriftstueck: F("Bescheinigung"), absender: F("99010190X999"), datum: F("1996-01-29") }), "Meldung zur Sozialversicherung");
soll(`1: Kennung als Absender fällt weg („${t1b}“)`, t1b === "Bescheinigung · 29.01.1996");
// 2
const t2 = namensVorschlag(datei({ schriftstueck: F("Vertrag"), absender: F("Muster Transport GmbH"), datum: F("1999-08-16") }), "Arbeitsverhältnis · Muster Transport GmbH · Name Vorname");
soll(`2: Feldbeschriftung „Name Vorname“ nicht im Titel („${t2}“)`, t2 === "Vertrag · Muster Transport · 16.08.1999");
// 3
const text3 = "Muster Transport GmbH\nHerrn\nErik Nitzsche\nLindenweg 4\n12345 Beispielstadt\nMeldung zur Sozialversicherung\nAnmeldung 29.01.1996";
const t3 = namensVorschlag(datei({ schriftstueck: F("Bescheinigung"), absender: F("Muster Transport GmbH"), datum: F("1996-01-29") }, text3), "Meldung zur Sozialversicherung · Anmeldung 29.01.1996 · Nit zsche");
soll(`3: eigener Name (auch „Nit zsche“) und „Anmeldung <Datum>“ nicht im Titel („${t3}“)`, t3 === "Bescheinigung · Muster Transport · 29.01.1996");
// 4 eigener Name aus der Akte (DO_RAHMEN.ich, FA #412) – nie Absender, nie Titelteil
globalThis.window = { DO_RAHMEN: { name: "Familienakte", uebergeben: async () => ({ ok: true }), ich: () => ({ name: "Erika Beispiel", teile: ["Erika", "Beispiel"] }) } };
const t5 = namensVorschlag(datei({ schriftstueck: F("Brief"), absender: F("Erika Beispiel"), datum: F("2026-03-02") }), "Kündigung Mietvertrag · Erika Beispiel");
soll(`4: eigener Name aus der Akte weder Absender noch Titelteil („${t5}“)`, t5 === "Brief · 02.03.2026");
delete globalThis.window;
// 5 Formular-Datum in Kästchen (Klaus' Versicherungsnachweis; Paket @ FA 702c08d liest es ebenso): Datumsfeld und Listenname
{ const { erkenneDatum } = await import(pathToFileURL(`${wurzel}/lib/erkennen.ts`).href);
  const { listenName } = await import(pathToFileURL(`${wurzel}/src/namens-vorschlag.ts`).href);
  const f1 = erkenneDatum("Versicherungsnachweis\nMusterkasse Beispielstadt\nDatum der Ausstellung\n24 | 02 | 97\nName Vorname");
  const f2 = erkenneDatum("Meldung zur Sozialversicherung\nDatum der Ausstellung 24 02 97\nVersicherungsnummer 12 345678 B 012");
  const f3 = erkenneDatum("Musterkasse Beispielstadt\nKontonummer 12 34 56\nBescheinigung");
  const l = listenName({ ...datei({ schriftstueck: F("Bescheinigung"), absender: F("Musterkasse Beispielstadt"), datum: f1 ? { ...f1, quelle: "regel" } : undefined }), name: "scan – Brief 1 von 3.pdf", stufe: 5 });
  soll(`5: Kästchen-Datum „24 | 02 | 97“ und „24 02 97“ nach „Datum der Ausstellung“ → 24.02.1997, Zahlengruppen ohne Datumswort nicht (${f1?.wert}, ${f2?.wert}, ${f3?.wert ?? "–"}; „${l}“)`,
    f1?.wert === "1997-02-24" && f2?.wert === "1997-02-24" && !f3 && /24\.02\.1997/.test(l)); }
// 6 Steuernummer mit Leerzeichen/Schrägstrich ist eine Kennung, nie Titelteil (Klaus' Foto 18.12.)
{ const t6 = namensVorschlag(datei({ schriftstueck: F("Bescheid"), absender: F("Finanzamt Beispielstadt"), datum: F("2026-03-02") }), "Steuerrückstände · 47 172 00107");
  const t6b = namensVorschlag(datei({ schriftstueck: F("Bescheid"), absender: F("Finanzamt Beispielstadt"), datum: F("2026-03-02") }), "Steuerrückstände · 47/172/00107");
  soll(`6: Steuernummer „47 172 00107“/„47/172/00107“ nie im Titel („${t6}“, „${t6b}“)`, !/\d{3}/.test(t6.replace("02.03.2026", "")) && !/\d{3}/.test(t6b.replace("02.03.2026", "")) && t6 === "Bescheid · Finanzamt Beispielstadt · 02.03.2026"); }
// 7 ausgehender Brief (HS5 08:30): dein Name darf im Titel stehen – „<dein Name> an <Empfänger>“
{ const t7 = namensVorschlag({ ...datei({ schriftstueck: F("Rechnung"), absender: F("Erik Beispiel"), datum: F("2026-11-03") }, "Erik Beispiel · Lindenweg 4\nHerrn\nMax Kunde\nRechnung Nr. 7"), richtung: "aus" }, "Rechnung");
  soll(`7: ausgehende Rechnung „Rechnung · Erik Beispiel an Max Kunde · 03.11.2026“ („${t7}“)`, t7 === "Rechnung · Erik Beispiel an Max Kunde · 03.11.2026"); }
// unverändert gut
const t4 = namensVorschlag(datei({ schriftstueck: F("Rechnung"), absender: F("Stadtwerke Beispielstadt GmbH"), datum: F("2026-11-03") }), "Strom 2026");
soll(`gewöhnlicher Titel bleibt („${t4}“)`, t4 === "Rechnung · Stadtwerke Beispielstadt · 03.11.2026");

console.log(`\nTitel: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
