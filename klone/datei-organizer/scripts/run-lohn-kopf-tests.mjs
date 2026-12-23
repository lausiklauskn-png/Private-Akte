// 0.4.54 (HS5 22.12.2026, Klaus' Bildschirm – nur erfundene Nachbauten): der Tabellenkopf der Sozialversicherung („SV-Tage KV RV AV PV St-Tage SV-AG-Anteil“) ist nie
// Absender oder Titelteil, auch nicht über Gelerntes, Vorbilder oder früher Bestätigtes; der Betrag einer Gehaltsabrechnung ist die Auszahlung, nie Brutto oder ein Wert
// der Tabelle; ein Scan-Tag, der nicht im Text steht, ist kein Briefdatum.
//   node scripts/run-lohn-kopf-tests.mjs                     → grün
//   node scripts/run-lohn-kopf-tests.mjs --wurzel <alt>      → Gegenprobe gegen 0.4.51 a7eaa13: ROT (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, "..");
const L = (p) => import(pathToFileURL(`${W}/${p}`).href);
const { einlesen } = await L("lib/einlesen.ts"), { siebe, neuEinordnen } = await L("lib/siebe.ts"), { namensVorschlag } = await L("src/namens-vorschlag.ts"), { lernen, regelnAufAlle, regelnOhneEigene } = await L("lib/lernen.ts"), { absenderSauber } = await L("lib/erkennen.ts");
let gruen = 0, rot = 0; const soll = (n, b, mehr = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${mehr ? ` – ${mehr}` : ""}`); } };
const datei = async (text, name = "a.txt", stufe = 5, regeln = []) => siebe((await einlesen({ pfad: name, name, geaendert: 0, bytes: new TextEncoder().encode(text) }, async () => "", 0))[0], stufe, regeln);
const KOEPFE = ["SV-Tage KV RV AV PV St-Tage SV-AG Anteil", "SV-Tage KV RV AV PV St-Tage SV-AG-Anteil", "SV-Tage KV", "KV RV AV PV", "St-Tage SV-AG-Anteil", "SV - Tage KV RV AV PV St - Tage SV - AG Anteil", "SV-Tg. KV RV AV PV St-Tg. SV-AG-Anteil", "SV-Tage  KV  RV\nAV PV  St-Tage  SV-AG Anteil", "5V-Tage KV RV AV PV St-Tage 5V-AG Anteil", "SV-AG-Anteil", "SV-Tage"];
const lohn = (kopf, unten, firmaOben = true) => `${firmaOben ? "Muster Lohnbau GmbH · Hafenstraße 6 · 12345 Beispielstadt\n" : ""}Herrn\nOle Probe\nLindenweg 4\n12345 Beispielstadt\nAbrechnung der Brutto/Netto-Bezüge für Dezember 2003      Betriebsstätte\n${kopf}\n30 1 1 1 1 30 120,00\n${firmaOben ? "" : "Muster Lohnbau GmbH\n"}Personalnummer 004711 Steuerklasse 3\nGehalt 2.900,00\nGesamt-Brutto 2.900,00\nLohnsteuer 410,16\nNetto-Verdienst 1.919,85\n${unten}`;
const NORMAL = "Verpflegung 120,00\nSumme Netto Be-/Abzüge 120,00\nAuszahlung 1.799,85", KOPF = /SV|5V|(?<!\p{L})(?:KV|RV|AV|PV)(?!\p{L})|St-T|Tage|Anteil/u;
for (const k of KOEPFE) for (const oben of [true, false]) { const d = await datei(lohn(k, NORMAL, oben)), a = d.felder.absender?.wert || "", t = namensVorschlag(d); soll(`Kopf „${k.replace("\n", "⏎")}“, Firma ${oben ? "oben" : "unter der Tabelle"}: weder Absender noch Titel, Betrag die Auszahlung`, !KOPF.test(a) && !KOPF.test(t) && /^1\.799,85/.test(d.felder.betrag?.wert || ""), `${a} | ${t} | ${d.felder.betrag?.wert}`); }
for (const ok of ["AOK Nordwest", "DAK Gesundheit", "Muster SV AG", "SV Beispielstadt e. V.", "TÜV Nord", "AV Medien GmbH", "KV Beispielstadt"]) soll(`„${ok}“ bleibt Absender`, absenderSauber(ok) === ok, absenderSauber(ok));
const UNTEN = { "Wort „Auszahlung“ fehlt": "Verpflegung 120,00\nSumme Netto Be-/Abzüge 120,00\n1.799,85", "„Auszah1ung“": "Summe Netto Be-/Abzüge 120,00\nAuszah1ung 1.799,85", "„Ausz.“": "Summe Netto Be-/Abzüge 120,00\nAusz. 1.799,85", "„Auszahlungs-⏎betrag“": "Summe Netto Be-/Abzüge 120,00\nAuszahlungs-\nbetrag 1.799,85", "Betrag vor dem Wort": "Summe Netto Be-/Abzüge 120,00\n1.799,85 Auszahlung", "Köpfe in einer Zeile": "Netto-Verdienst Netto Be-/Abzüge Auszahlung\n1.919,85 120,00 1.799,85", "weit unten": `Summe Netto Be-/Abzüge 120,00\n${Array.from({ length: 14 }, (_, n) => `Zeile ${n}`).join("\n")}\nAuszahlung 1.799,85` };
for (const [n, u] of Object.entries(UNTEN)) { const b = (await datei(lohn(KOEPFE[1], u))).felder.betrag; soll(`Auszahlung, ${n}: 1.799,85`, /^1\.799,85/.test(b?.wert || ""), `${b?.wert} ${b?.grund}`); }
{ const b = (await datei(lohn(KOEPFE[1], "Netto-Abzüge\nVerpflegung 120,00"))).felder.betrag; soll("Keine Auszahlung zu finden: Brutto ist nie ein sicherer Betrag", !b?.sicher, `${b?.wert} ${b?.grund}`); }
{ // früher bestätigt und gelernt: wird ersetzt, nicht weitergegeben
  const T = lohn(KOEPFE[1], NORMAL), d = await datei(T), falsch = { ...d, felder: { ...d.felder, absender: { wert: KOEPFE[1], sicher: true, grund: "von dir bestätigt", quelle: "du" } }, bestaetigt: { absender: true } }, n = neuEinordnen(falsch);
  soll("Früher bestätigter Tabellenkopf wird beim Neu-Einordnen ersetzt", n.felder.absender?.wert === "Muster Lohnbau GmbH", n.felder.absender?.wert);
  const regel = { wenn: { absender: KOEPFE[1] }, feld: "kategorie", dann: "Archiv", anzahl: 3 };
  soll("Lernregel auf einen Tabellenkopf fällt weg, die auf eine Firma bleibt", regelnOhneEigene([regel, { ...regel, wenn: { absender: "Muster Lohnbau GmbH" } }]).length === 1);
  soll("Aus einem Tabellenkopf wird nichts gelernt", lernen([], falsch, { feld: "kategorie", von: "Archiv", zu: "Finanzen & Konten" }).length === 0);
  const [r] = regelnAufAlle([{ ...d, bestaetigt: {}, felder: { ...d.felder, absender: { wert: KOEPFE[1], sicher: false, grund: "", quelle: "regel" } } }], [regel]); soll("… und er wird nie „bekannter Absender“", !r.felder.absender?.sicher); }
{ // Scan-Tag
  const T = "Bewerbungsunterlagen\nMara Testfeld\nLebenslauf\nAusbildung 1998 bis 2001, Kenntnisse und Zeugnisse\n", d = await datei(T, "scan.txt"), alt = { ...d, felder: { ...d.felder, datum: { wert: "2026-12-17", sicher: true, grund: "von dir bestätigt", quelle: "du" } }, bestaetigt: { datum: true } }, n = neuEinordnen(alt);
  soll("Bestätigter Scan-Tag, der nicht im Text steht, fällt beim Neu-Einordnen weg", n.felder.datum?.wert !== "2026-12-17" && !/2026/.test(namensVorschlag(n)), `${n.felder.datum?.wert} | ${namensVorschlag(n)}`);
  const m = await datei(`${T}Beispielstadt, 17.12.26`, "b.txt"), am = { ...m, felder: { ...m.felder, datum: { wert: "2026-12-17", sicher: true, grund: "von dir bestätigt", quelle: "du" } }, bestaetigt: { datum: true } };
  soll("Steht das Datum im Text (auch zweistellig), bleibt es", neuEinordnen(am).felder.datum?.wert === "2026-12-17");
  const hand = { ...alt, felder: { ...alt.felder, datum: { ...alt.felder.datum, grund: "von dir korrigiert (vorher „–“)" } } }; soll("Von Hand eingetragenes Datum bleibt immer", neuEinordnen(hand).felder.datum?.wert === "2026-12-17"); }
console.log(`Lohn-Tabellenkopf: ${gruen} grün, ${rot} rot → ${rot ? "ROT" : "GRÜN"}`); process.exit(rot ? 1 : 0);
