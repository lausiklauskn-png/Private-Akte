// Probe „ungenau benannt“ (0.4.58, HS5/Klaus 23.12.2026). Nur erfundene Daten.   node scripts/run-ungenau-tests.mjs
import { absenderUngenau, titelBruchstueck, ungenau } from "../lib/ungenau.ts";
import { siebe } from "../lib/siebe.ts";
import { absenderSauber, istArbeitsagentur } from "../lib/erkennen.ts";
import { titelSchlecht } from "../stapel-werkzeug/kern/lesbar.ts";
let gruen = 0, rot = 0; const soll = (n, b) => { if (b) gruen++; else { rot++; console.log("  ✗ ROT: " + n); } };
for (const a of ["", "unbekannt", "SV-Versicherung", "Sozialversicherung", "SV-Tage KV RV AV PV", "Gehaltsabrechnung", "Arbeitgeber", "Arbeitgeber (Betriebsnr.", "Arbeitgeber (Betriebsnr. 99000011)", "Arbeitgeber 99000011", "Vorname: Mara", "Versicherungsnehmer und", "[cf Ratenschutzversiche"]) soll(`Absender ungenau: „${a}“`, absenderUngenau(a));
for (const a of ["Probhandel KG", "Deutsche Rentenversicherung Probeland", "Muster Versicherung AG", "Finanzamt Probstadt", "Sparkasse Musterland", "Bundesagentur für Arbeit", "Stadt Probstadt", "Mara Testfeld", "Arbeitgeberverband Probeland e. V.", "Beispiel Krankenkasse", "B&R Spedition", "ADAC"]) soll(`Absender in Ordnung: „${a}“`, !absenderUngenau(a));
for (const t of ["Vertrag · [cf Ratenschutzversiche…", "Vertrag · Vorname: Mara · 03.02.2025", "Vertrag · Versicherungsnehmer und", "Beschäftigung · Arbeitgeber (Betriebsnr.", "Gehaltsabrechnung · SV-Tage KV · Dezember 2003"]) soll(`Titel ungenau: „${t}“`, titelBruchstueck(t));
for (const t of ["Gehaltsabrechnung · Probhandel · November 2025", "Vertrag · Muster Bank AG · 03.02.2025.pdf", "Kündigung (Entwurf) · Mara Testfeld", "Bescheid · Stadt Probstadt · 01.02.2025", "Anmeldung zum Kurs"]) soll(`Titel in Ordnung: „${t}“`, !titelBruchstueck(t));
const W = (wert) => ({ wert, sicher: true, grund: "" }), d = (name, absender, betrifft) => ({ pfad: `x/${name}`, name, felder: { nummern: [], datum: W("2025-02-01"), ...(absender ? { absender: W(absender) } : {}), ...(betrifft ? { betrifft: W(betrifft) } : {}) } });
soll("gut benannt: keine Gründe", ungenau(d("Rechnung · Probhandel · 01.02.2025.pdf", "Probhandel KG", "Mara Testfeld"), undefined, titelSchlecht).length === 0);
soll("ohne Absender und ohne Person", ungenau(d("Rechnung · 01.02.2025.pdf"), undefined, titelSchlecht).slice(0, 2).join() === "ohne Absender,ohne Person");
for (const n of ["scan_0002.pdf", "2025-02-01_12-30-11.pdf", "Brief 3 von 9.pdf"]) soll(`Dateiname „${n}“ sagt nichts`, ungenau(d(n, "Probhandel KG", "Mara Testfeld"), undefined, titelSchlecht).includes("Name unklar"));
// „DI Bundesagentur für Arbeit“, Bereich „Gesundheit & Pflege“ (Klaus 23.12.)
const T = (v) => `${v}Bundesagentur für Arbeit\nAgentur für Arbeit Probstadt\nMusterweg 1, 01234 Probstadt\n\nFrau\nMara Testfeld\nLindenweg 4\n12345 Beispielstadt\n\nDatum: 03.02.2025\nBescheid\nSehr geehrte Frau Testfeld,\nKrankenversicherung und Pflegeversicherung: Ihre Krankenkasse wurde informiert. Pflege, Arzt, Behandlung, Krankenhaus, Patient.`;
for (const v of ["", "DI ", "D| "]) { const t = T(v); let x = { pfad: "a.pdf", name: "a.pdf", art: "pdf", groesse: 9, geaendert: 0, stufe: 1, kopfText: t, volltext: t, felder: { nummern: [] } }; for (const i of [2, 3, 4, 5]) x = siebe(x, i, []);
  soll(`Brief der Bundesagentur („${v}“): Absender ohne Logo-Rest (${x.felder.absender?.wert})`, x.felder.absender?.wert === "Bundesagentur für Arbeit"); soll(`… nicht „Gesundheit & Pflege“ (${x.felder.kategorie?.wert})`, x.felder.kategorie?.wert === "Rente, Arbeit & Sozialversicherung"); }
for (const a of ["Bundesagentur für Arbeit", "An Jobcenter Probstadt", "Finanzamt Probstadt", "B&R Spedition", "AB Finanzamtsberatung GmbH"]) soll(`„${a}“ bleibt`, absenderSauber(a) === a);
soll("Arzt schreibt an die Agentur: kein Brief der Agentur", !istArbeitsagentur("Praxis Dr. Muster\nMusterweg 2\nAn die\nAgentur für Arbeit Probstadt") && !istArbeitsagentur("An die\nAgentur für Arbeit Probstadt\nBefund"));
soll("Ärztlicher Dienst der Agentur bleibt Gesundheit", !istArbeitsagentur("Agentur für Arbeit Probstadt\nÄrztlicher Dienst\nGutachten"));
console.log(`Ungenau: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
