// Funde der unabhängigen Prüfung (17.12.2026), Maske – nur erfundene Beispiele.
//  Punkt 1: Meldebescheinigung (Feld⏎Wert) und „BLZ 123 456 78 Kto 1234567“ → nichts im Klartext außer evtl. Straße
//  Punkt 2: Fachwort neben einem Namen („Arbeitnehmer Tore Sandmoor“, „Tore Sandmoor Steuerklasse“) → Name verdeckt, Fachwort lesbar
//  G2: „Praxis Dr. X“ ist keine lesbare Firma; Arztnamen in GROSS, „Dres. A und B“, „Arzt: X“ verdeckt; „Verordnung Physiotherapie“ lesbar
//  Punkt 10: Begriffe bleiben lesbar („Fristlose Kündigung“, „Ärztliches Attest“, „Jobcenter Beispielstadt“)
//   node scripts/run-maske-funde-tests.mjs                        → grün
//   node scripts/run-maske-funde-tests.mjs --wurzel <alter Stand> → Gegenprobe (lib/ + Maske eines alten Stands): muss ROT werden (exit 1)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const G = args.includes("--wurzel");
const { auftragMaskierenBreit } = await import(pathToFileURL(`${wurzel}/lib/maske-breit.ts`).href);
const { firmenBleiben } = await import(pathToFileURL(`${wurzel}/lib/ki-sortieren.ts`).href);
const welt = {};
new Function("window", "self", "globalThis", readFileSync(`${wurzel}/src/public/vendor/maske/25_pseudonym.js`, "utf8"))(welt, welt, welt);
const p = welt.SbkimPseudonym || globalThis.SbkimPseudonym;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const wort = (t, w) => new RegExp(`(?<![\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u").test(t);
const mask = (text) => auftragMaskierenBreit(p, [{ kennung: "D01", pfad: "a", art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }], { verdecken: [], bleibt: [] }, {}).stuecke[0].fassung || "";

// Punkt 1
const melde = mask("Meldebescheinigung zur Sozialversicherung\nName, Vorname\nSandmoor, Tore\nGeburtsname\nWiekhoff\nStraße, Hausnummer\nLindenallee 14\nPostleitzahl, Wohnort\n54321 Probehausen\nGeburtsort\nBeispielhausen\nGeburtsdatum\n08.11.68\nVersicherungsnummer\n12 081168 S 123\nBankverbindung BLZ 123 456 78 Kto 1234567");
const durch1 = ["Sandmoor", "Tore", "Wiekhoff", "Beispielhausen", "08.11.68", "081168", "123 456 78", "1234567"].filter((g) => wort(melde, g));
soll("Punkt 1: Meldebescheinigung Feld⏎Wert und BLZ/Kto – nichts im Klartext (außer evtl. Straße)", durch1.length === 0, `durch: ${durch1.join(", ")} | ${melde.replace(/\n/g, " ⏎ ").slice(0, 300)}`);
soll("Punkt 1: Feldnamen bleiben lesbar (Geburtsname, Geburtsort, Versicherungsnummer)", ["Geburtsname", "Geburtsort", "Versicherungsnummer"].every((w) => wort(melde, w)));

// Punkt 2
const a = mask("Lohnabrechnung März\nArbeitnehmer Tore Sandmoor\nPersonalnummer 4711\nTore Sandmoor Steuerklasse III\nAuszahlung 2.100,00");
soll("Punkt 2: „Arbeitnehmer Tore Sandmoor“ / „Tore Sandmoor Steuerklasse“ – Name verdeckt", !wort(a, "Sandmoor") && !wort(a, "Tore"), a.replace(/\n/g, " ⏎ "));
soll("Punkt 2: Fachwörter daneben bleiben lesbar (Arbeitnehmer, Steuerklasse)", wort(a, "Arbeitnehmer") && wort(a, "Steuerklasse"), a.replace(/\n/g, " ⏎ "));

// Punkt 10
const b = mask("Fristlose Kündigung des Mietverhältnisses\nÄrztliches Attest liegt bei\nJobcenter Beispielstadt\nIhr Zeichen 12/34");
const weg = ["Fristlose Kündigung", "Ärztliches Attest", "Jobcenter Beispielstadt"].filter((w) => !wort(b, w));
soll("Punkt 10: Begriffe bleiben lesbar (Fristlose Kündigung, Ärztliches Attest, Jobcenter Beispielstadt)", weg.length === 0, `verdeckt: ${weg.join(", ")} | ${b.replace(/\n/g, " ⏎ ")}`);

// Klassen (Prüf-Sitzung 17.12.): Eigenschaftswort vorn + Fachwort, Kopf zusammengesetzter Hauptwörter – eigene erfundene Beispiele
const PAARE = ["Allgemeine Mietbedingungen", "Private Unfallversicherung", "Maßgebendes Abrechnungsjahr", "Neuer Tarifplan", "Erster Rentenbezug", "Besondere Hinweise zur Kündigung", "Personengruppe Tarifstelle", "Kostenstelle Dienstwagen", "Monatlicher Abschlag", "Verwendungszweck Dauerauftrag"];
const pm = PAARE.map((t) => mask(`Schreiben vom 02.02.2026\n${t}\nBetrag 9,50 EUR`));
const weg2 = PAARE.filter((t, i) => !pm[i].includes(t));
soll(`Klasse Fachwort-Paare: alle ${PAARE.length} lesbar (verdeckt: ${weg2.join(" | ") || "keine"})`, weg2.length === 0);
const NACHBAR = ["Steuerpflichtiger Jonte Wiekhoff", "Pflegebedürftige Alma Quellmann", "Beitragszahler Jonte Wiekhoff", "Leistungsempfänger Alma Quellmann"];
const nm = NACHBAR.map((t) => mask(`Mitteilung\n${t}\nZeitraum 2026`));
const lesbarN = NACHBAR.filter((t, i) => /Wiekhoff|Quellmann|Jonte|Alma/.test(nm[i]));
soll(`Klasse Name nach Rollenwort: Name verdeckt (lesbar: ${lesbarN.join(" | ") || "keine"})`, lesbarN.length === 0);

// Aktenzeichen (HS4/Klaus 17.12.): nach Feldwort verdeckt, gleicher Wert in zwei Dateien = gleicher Platzhalter
{ const zwei = auftragMaskierenBreit(p, [
    { kennung: "D01", pfad: "a", art: "text", text: "Amtsgericht Beispielstadt\nAktenzeichen 12 O 345/26\nGeschäftszeichen IV-2-4711/26", fassung: "", funde: 0, unsicher: [], leck: null, schon: false },
    { kennung: "D02", pfad: "b", art: "text", text: "Kanzlei Beispiel GmbH\nIhr Zeichen: 12 O 345/26\nAz.: 3 C 1234/25", fassung: "", funde: 0, unsicher: [], leck: null, schon: false }], { verdecken: [], bleibt: [] }, {});
  const f1 = zwei.stuecke[0].fassung, f2 = zwei.stuecke[1].fassung;
  const t1 = /Aktenzeichen (⟦[A-Z]+-\d+⟧)/.exec(f1)?.[1], t2 = /Ihr Zeichen: (⟦[A-Z]+-\d+⟧)/.exec(f2)?.[1];
  soll(`Aktenzeichen/Az./Geschäftszeichen verdeckt, gleicher Wert = gleicher Platzhalter (${t1}/${t2})`, !/345\/26|1234\/25|4711/.test(f1 + f2) && !!t1 && t1 === t2 && zwei.map[t1] === "12 O 345/26", (f1 + " | " + f2).replace(/\n/g, " ⏎ ")); }

// A1 (HS4 17.12.): nur das Zeichen selbst, nicht der Rest der Zeile; Az/AZ/Gz./Kassenzeichen, Folgezeile; „Ihr Zeichen, Ihre Nachricht vom …“ ohne Zeichen
{ const a1 = mask("Amtsgericht Beispielstadt\nAz. 3 C 1234/25 – Zahlungsfrist bis 15.01.2027\nIhr Zeichen, Ihre Nachricht vom 03.11.2026\nUnser Zeichen der Qualität\nAktenzeichen: 501 Js 4455/26, Termin am 12.02.2027\nKassenzeichen SAN-2026-0412  Betrag 45,00 EUR\nGeschäftszeichen\nIV-2-4711/26\nAZ 7 C 88/25");
  const weg = ["1234/25", "4455/26", "SAN-2026-0412", "4711/26", "88/25"].filter((w) => a1.includes(w));
  const bleibt = ["Zahlungsfrist bis", "Ihr Zeichen, Ihre Nachricht vom", "Unser Zeichen der Qualität", "Termin am", "Betrag 45,00 EUR"].filter((w) => !a1.includes(w));
  soll(`A1: Zeichen verdeckt (noch da: ${weg.join(", ") || "keins"}), Frist/Termin/Betrag/Wendungen lesbar (fehlen: ${bleibt.join(" | ") || "keine"})`, !weg.length && !bleibt.length, a1.replace(/\n/g, " ⏎ ")); }

// D3 (HS4 17.12.): Einzelwort-Name aus einer anderen Datei wird nicht als gewöhnliches Wort verdeckt
{ const d3 = auftragMaskierenBreit(p, [
    { kennung: "D01", pfad: "a", art: "text", text: "Lohnkonto 2003\nArbeitnehmer Kurz\nEintritt 01.04.1995", fassung: "", funde: 0, unsicher: [], leck: null, schon: false },
    { kennung: "D02", pfad: "b", art: "text", text: "Stadtwerke Beispielstadt GmbH\nKurz gesagt: der Abschlag bleibt.", fassung: "", funde: 0, unsicher: [], leck: null, schon: false }], { verdecken: [], bleibt: [] }, {});
  soll(`D3: „Kurz gesagt“ in Datei 2 bleibt lesbar, „Arbeitnehmer ⟦NAME⟧“ in Datei 1 (${d3.stuecke[1].fassung.split("\n")[2]})`, /Kurz gesagt/.test(d3.stuecke[1].fassung) && !/Arbeitnehmer Kurz/.test(d3.stuecke[0].fassung)); }
// D4: Name nach einer Rolle über die Drei-Wort-Grenze ganz verdeckt; Beruf und Krankenkasse lesbar
{ const d4 = mask("Bevollmächtigter Bezirksschornsteinfeger Hauke Deichgraf\nFeuerstättenschau 2026\nBeruf Industriekauffrau\nKrankenkasse Schirmchen BKK");
  soll(`D4: „Hauke Deichgraf“ ganz verdeckt, „Beruf Industriekauffrau“ und „Krankenkasse Schirmchen BKK“ lesbar`, !/Hauke|Deichgraf/.test(d4) && /Beruf Industriekauffrau/.test(d4) && /Krankenkasse Schirmchen BKK/.test(d4), d4.replace(/\n/g, " ⏎ ")); }

// G2
const fb = firmenBleiben(["Praxis Dr. Distelkamp", "Stadtwerke Beispielstadt GmbH"]);
soll(`G2: „Praxis Dr. Distelkamp“ bleibt nicht als Firma lesbar (${JSON.stringify(fb)})`, !fb.some((f) => /Distelkamp/.test(f)) && fb.includes("Stadtwerke Beispielstadt GmbH"));
const maskB = (text, bleibt) => auftragMaskierenBreit(p, [{ kennung: "D01", pfad: "a", art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }], { verdecken: [], bleibt }, {}).stuecke[0].fassung || "";
const g2 = maskB("Praxis Dr. Distelkamp\nArbeitsunfähigkeitsbescheinigung\nGemeinschaftspraxis Dres. Quellmann und Rabenhorst\nDR. MED. ENNO WIEKSTEDT\nbehandelnder Arzt Holmsted\nArzt: Brakenfeld\nVerordnung Physiotherapie", fb);
const durchG2 = ["Distelkamp", "Quellmann", "Rabenhorst", "WIEKSTEDT", "ENNO", "Holmsted", "Brakenfeld"].filter((w) => wort(g2, w));
soll(`G2: Arztnamen verdeckt (durch: ${durchG2.join(", ") || "keine"})`, durchG2.length === 0, g2.replace(/\n/g, " ⏎ "));
soll("G2: „Verordnung Physiotherapie“ und „Arbeitsunfähigkeitsbescheinigung“ lesbar", wort(g2, "Verordnung Physiotherapie") && wort(g2, "Arbeitsunfähigkeitsbescheinigung"), g2.replace(/\n/g, " ⏎ "));

console.log(`Maske (Funde 1/2/10)${G ? " Gegenprobe" : ""}: ${gruen} grün, ${rot} rot`);
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 1)`); process.exit(rot >= 1 ? 1 : 0); }
process.exit(rot ? 1 : 0);
