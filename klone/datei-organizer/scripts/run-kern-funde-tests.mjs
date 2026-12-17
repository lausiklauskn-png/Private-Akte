// Funde der unabhängigen Prüfung (17.12.2026), Kern – nur erfundene Beispiele.
//  11 Kennzeichen nur mit Feldwort; „DIN-A4“, „KV-AN 281“ keine; nie „sicher“ gegen einen anderen Bereich-Vorschlag
//  12 zweistelliges Jahr: 28 → 2028 (Frist), 96 → 1996
//  14 Lohnsteuerbescheinigung auch mit Lücke der Texterkennung („beschein igung“) und weiter unten → Bescheinigung, Steuern & Behörden
//  15 Krankengeld-Bescheid/Arbeitsvertrag keine Gehaltsabrechnung; „Herrn Amtsrat⏎Name“ → Person = Name; Absender nie „Lohnsteuerkarte 1996“
//   node scripts/run-kern-funde-tests.mjs                        → grün
//   node scripts/run-kern-funde-tests.mjs --wurzel <alter Stand> → Gegenprobe mit lib/ eines alten Stands: muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const G = args.includes("--wurzel");
const { siebe } = await import(pathToFileURL(`${wurzel}/lib/siebe.ts`).href);
const { kennzeichenImText, jahrVoll, erkenneBetrifft } = await import(pathToFileURL(`${wurzel}/lib/erkennen.ts`).href);
const { istGehaltsabrechnung, istLohnsteuerBeleg } = await import(pathToFileURL(`${wurzel}/lib/gehalt.ts`).href);
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const mk = (name, text) => siebe({ pfad: name, name, art: "pdf", groesse: text.length, geaendert: 0, kopfText: text.slice(0, 1500), volltext: text, felder: {}, stufe: 1 }, 5);
const kz = (t) => { try { return kennzeichenImText(t, { streng: true }); } catch { return kennzeichenImText(t); } };

// 11
const din = mk("din.pdf", "Schreibwaren Beispiel GmbH\nRechnung Nr. 88\nDatum 03.11.2026\nKopierpapier DIN-A4 500 Blatt\nTarif KV-AN 281\nGesamt 12,00 € inkl. 19 % USt");
soll(`11: „DIN-A4“/„KV-AN 281“ sind keine Kennzeichen (Bereich ${din.felder.kategorie?.wert}, Fahrzeug ${din.fahrzeug || "–"})`, !din.fahrzeug && din.felder.kategorie?.wert !== "Auto & Mobilität" && !kz("Kopierpapier DIN-A4 500 Blatt, Tarif KV-AN 281").length);
const vers = mk("vers.pdf", "Erfundene Versicherung AG\nIhr Vertrag Hausrat\nBeitragsrechnung 2026\nDas Fahrzeug XY-AB 123 Ihres Nachbarn ist nicht mitversichert.\nBeitrag 120,00 €");
soll(`11: Kennzeichen macht einen anderen Bereich-Vorschlag nicht zu „Auto & Mobilität (sicher)“ (${vers.felder.kategorie?.wert}, ${vers.felder.kategorie?.sicher})`, !(vers.felder.kategorie?.wert === "Auto & Mobilität" && vers.felder.kategorie.sicher && vers.felder.kategorie.grund?.startsWith("Kfz-Kennzeichen")));
const glas = mk("glas.pdf", "Glasblitz Autoglas Service\nRechnung Nr. 4711\nDatum: 03.11.2026\nFahrzeug: amtl. Kennzeichen XY-AB 123\nScheibentausch Frontscheibe\nGesamt 480,00 € inkl. 19 % USt");
soll(`11: mit Feldwort bleibt es ein Kennzeichen (Fahrzeug ${glas.fahrzeug})`, glas.fahrzeug === "XY-AB 123");
// 12
soll(`12: 28 → 2028 (${jahrVoll(28, 2026)}), 36 → 2036 (${jahrVoll(36, 2026)}), 96 → 1996 (${jahrVoll(96, 2026)})`, jahrVoll(28, 2026) === 2028 && jahrVoll(36, 2026) === 2036 && jahrVoll(96, 2026) === 1996);
// 14
const lst = mk("lst.pdf", "Werbetechnik Sonnenschein GmbH\nIndustriestraße 4\n12345 Beispielstadt\nPersonalnummer 0815\nHerrn Jonas Feldmark\nAhornweg 7\n54321 Probehausen\nAusdruck der elektronischen Lohnsteuerbeschein igung für 2023\nSteuerklasse 1\nBruttoarbeitslohn 38.400,00\nEinbehaltene Lohnsteuer 4.812,00");
soll(`14: Lohnsteuerbescheinigung mit OCR-Lücke in Zeile 8 → Bescheinigung / Steuern & Behörden (${lst.felder.schriftstueck?.wert} / ${lst.felder.kategorie?.wert})`, lst.felder.schriftstueck?.wert === "Bescheinigung" && lst.felder.kategorie?.wert === "Steuern & Behörden");
soll("14: istLohnsteuerBeleg erkennt „Lohnsteuerbeschein igung“ in Zeile 8", istLohnsteuerBeleg("Werbetechnik Sonnenschein GmbH\nIndustriestraße 4\n12345 Beispielstadt\nPersonalnummer 0815\nHerrn Jonas Feldmark\nAhornweg 7\n54321 Probehausen\nAusdruck der elektronischen Lohnsteuerbeschein igung für 2023"));
soll("14: … aber nicht „bitte senden Sie die Lohnsteuerbescheinigung“", !istLohnsteuerBeleg("Erfundene Steuerberatung\nSehr geehrter Herr Feldmark,\nbitte senden Sie die Lohnsteuerbescheinigung bis Freitag."));
// 15
soll("15: Krankengeld-Bescheid ist keine Gehaltsabrechnung", !istGehaltsabrechnung("Erfundene Krankenkasse\nBescheid über Krankengeld\nBrutto-Krankengeld 80,00 täglich\nNetto-Krankengeld 70,00\nBeiträge zur Rentenversicherung 9,30"));
soll("15: Arbeitsvertrag ist keine Gehaltsabrechnung", !istGehaltsabrechnung("Arbeitsvertrag\nzwischen Musterbau Technik GmbH und Herrn Jonas Feldmark\nBruttogehalt 3.200,00 monatlich, Auszahlung zum Monatsende\nBeiträge zur Sozialversicherung trägt …"));
const b = erkenneBetrifft("Finanzamt Beispielstadt\nHerrn Amtsrat\nTore Sandmoor\nPostfach 12\nIhr Schreiben vom 01.10.2026");
soll(`15: „Herrn Amtsrat⏎Tore Sandmoor“ → Person „Herr Sandmoor“ (${b?.wert})`, /Sandmoor/.test(b?.wert || "") && !/Amtsrat/.test(b?.wert || ""));
const karte = mk("karte.pdf", "Lohnsteuerkarte 1996\nGemeinde Beispielstadt\nSteuerklasse I\nKinder 0\nKirchensteuer rk");
soll(`15: Absender nie „Lohnsteuerkarte 1996“ (${karte.felder.absender?.wert})`, !/lohnsteuerkarte/i.test(karte.felder.absender?.wert || ""));

console.log(`Kern (Funde 11–15)${G ? " Gegenprobe" : ""}: ${gruen} grün, ${rot} rot`);
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); }
process.exit(rot ? 1 : 0);
