// 0.4.48 (HS5 20.12., Klaus' Bild – Lohnsteuerbescheinigungen, nur erfundene Muster): Absender mit der ganzen Anschriftzeile („Firma GmbH*Straße 6*PLZ Ort“)
// oder mit Folgetext aus dem Formular („Firma GmbH 5. Einbehaltener Solidaritätszuschlag“); ein Titel bestand nur aus dem Datum.
//   node scripts/run-absender-schnitt-tests.mjs                        → grün
//   node scripts/run-absender-schnitt-tests.mjs --wurzel <alter Stand> → Gegenprobe (cd85255): muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const { absenderSauber } = await import(pathToFileURL(`${wurzel}/lib/erkennen.ts`).href);
const { arbeitgeberZeile } = await import(pathToFileURL(`${wurzel}/lib/gehalt.ts`).href);
const { namensVorschlag } = await import(pathToFileURL(`${wurzel}/src/namens-vorschlag.ts`).href);
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const gleich = (ein, aus) => { const r = absenderSauber(ein); soll(`„${ein}“ → „${aus}“`, r === aus, `ist „${r}“`); };

gleich("Muster Lohnbau GmbH*Hafenstraße 6*12345 Beispielstadt", "Muster Lohnbau GmbH");
gleich("Probe Logistik AG * Am Ring 2 * 54321 Probstadt", "Probe Logistik AG");
gleich("Muster Lohnbau GmbH 5. Einbehaltener Solidaritätszuschlag", "Muster Lohnbau GmbH");
gleich("Muster Lohnbau GmbH 3. Bruttoarbeitslohn einschl. Sachbezüge", "Muster Lohnbau GmbH");
gleich("Muster Lohnbau GmbH Einbehaltene Lohnsteuer", "Muster Lohnbau GmbH");
gleich("Probe Pflege e.V. Zeitraum 01.01.–31.12.", "Probe Pflege e.V.");
// bleibt, wie es ist
gleich("Muster & Söhne GmbH & Co. KG", "Muster & Söhne GmbH & Co. KG");
gleich("Stadtwerke Beispielstadt", "Stadtwerke Beispielstadt");
gleich("Sparkasse Probstadt-Musterland", "Sparkasse Probstadt-Musterland");
gleich("Muster Lohnbau GmbH Niederlassung Nord", "Muster Lohnbau GmbH Niederlassung Nord");
// Lohnsteuerbescheinigung: Arbeitgeberzeile mit „*“ (wie im Formular), danach sauber
const lst = "Ausdruck der elektronischen Lohnsteuerbescheinigung für 2024\nMuster Lohnbau GmbH*Hafenstraße 6*12345 Beispielstadt\nHerrn\nOle Probe\n";
const ag = arbeitgeberZeile(lst);
soll(`Lohnsteuerbescheinigung: Arbeitgeber sauber („${ag ? absenderSauber(ag) : "–"}“)`, !!ag && absenderSauber(ag) === "Muster Lohnbau GmbH");
// Titel nie nur ein Datum
const F = (wert, sicher = true) => ({ wert, sicher, grund: "", quelle: "regel" });
const d = (felder) => ({ pfad: "x.pdf", name: "x.pdf", stufe: 5, felder, volltext: "", kopfText: "" });
const t1 = namensVorschlag(d({ schriftstueck: F("unbekannt", false), absender: F("unbekannt", false), datum: F("2002-03-15") }));
soll(`Titel ohne Art und Absender ist nicht nur das Datum („${t1}“)`, t1 !== "15.03.2002" && /15\.03\.2002$/.test(t1) && t1.length > 10);
const t2 = namensVorschlag(d({ schriftstueck: F("Rechnung"), absender: F("Stadtwerke Beispielstadt"), datum: F("2002-03-15") }));
soll(`Titel mit Art und Absender unverändert („${t2}“)`, t2 === "Rechnung · Stadtwerke Beispielstadt · 15.03.2002");
const t3 = namensVorschlag(d({ absender: F("Stadtwerke Beispielstadt"), datum: F("2002-03-15") }));
soll(`Titel nur mit Absender: Absender · Datum („${t3}“)`, t3 === "Stadtwerke Beispielstadt · 15.03.2002");
console.log(`\nAbsender-Schnitt und Titel: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
