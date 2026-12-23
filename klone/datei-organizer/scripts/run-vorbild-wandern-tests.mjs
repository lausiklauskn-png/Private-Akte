// Eine Korrektur wandert zu den gleichen Dokumenten (0.4.57, HS5/Klaus 23.12.2026: Person einer Gehaltsabrechnung berichtigt, die übrigen mit derselben Nummer blieben falsch).
//   node scripts/run-vorbild-wandern-tests.mjs                 → grün
//   node scripts/run-vorbild-wandern-tests.mjs --wurzel <alt>  → Gegenprobe gegen 0.4.56: ROT
import { resolve } from "node:path"; import { pathToFileURL } from "node:url";
const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, "..");
const { vorbildAbgleich, gleicheFuerFeld } = await import(pathToFileURL(`${W}/lib/vorbild.ts`).href), { erkenneNummern } = await import(pathToFileURL(`${W}/lib/erkennen.ts`).href);
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${m ? ` – ${m}` : ""}`); } };
const w = (wert, sicher, grund = "Regel", quelle = "regel") => ({ wert, sicher, grund, quelle }), HAND = (x) => w(x, true, "von dir korrigiert (vorher „Herr“)", "du"), JA = (x) => w(x, true, "von dir bestätigt", "du");
const T = (firma, nr, monat = "Januar") => `${firma} · Industriestraße 9 · 01234 Probstadt\nGehaltsabrechnung ${monat} 2025\nPers.-Nr.   Geburtsdatum   StKl\n${nr}      01.02.1970     3\nLohnsteuer 300,00 Krankenversicherung 200,00 Rentenversicherung 250,00\nGesamt-Brutto 3.100,00 EUR\nAuszahlung 2.051,17 EUR`;
let n = 0; const D = (felder, firma = "Probhandel KG", nr = "004711") => { const t = T(firma, nr), name = `b${++n}.pdf`; return { pfad: name, name, art: "pdf", stufe: 5, volltext: t, kopfText: t, felder: { schriftstueck: w("Abrechnung", true), absender: w(firma, true), nummern: erkenneNummern(t), ...felder } }; };
const person = (l, k) => l[k].felder.betrifft;
for (const x of ["Pers.-Nr. 004711", "PersNr 004711", "Pers.Nr.: 004711", "Mitarbeiter-Nr. 004711", "Personal Nr 004711"]) soll(`„${x}“ ist eine Personalnummer`, erkenneNummern(x).some((y) => y.art === "Personalnummer" && y.wert === "004711"));
soll("„Personal-Nr. siehe oben“ ist keine", !erkenneNummern("Personal-Nr. siehe oben").some((y) => y.art === "Personalnummer"));
{ const a = D({ betrifft: HAND("Mara Testfeld") }), b = D({ betrifft: w("Herr Testfeld", false) }), r = vorbildAbgleich([a, b]).dateien; soll("offene Person folgt der Korrektur (Pers.-Nr. im Tabellenkopf)", person(r, 1).wert === "Mara Testfeld" && person(r, 1).sicher, JSON.stringify(person(r, 1))); }
{ const a = D({ betrifft: HAND("Mara Testfeld") }), b = D({ betrifft: w("Herr Testfeld", false) }); b.felder.nummern = []; const r = vorbildAbgleich([a, b]).dateien; soll("auch bei Dateien von vor dem Update (Nummer noch nicht in den Angaben)", person(r, 1).wert === "Mara Testfeld"); }
{ const a = D({ betrifft: HAND("Mara Testfeld") }), alt = D({ betrifft: JA("Ole Falsch") }), b = D({ betrifft: w("Ole Falsch", false) }), r = vorbildAbgleich([a, alt, b]).dateien;
  soll("der Stift geht vor bloß Bestätigtem – das Offene folgt ihm", person(r, 2).wert === "Mara Testfeld", JSON.stringify(person(r, 2))); soll("Bestätigtes ändert sich nicht von selbst", person(r, 1).wert === "Ole Falsch"); }
{ const a = D({ betrifft: HAND("Mara Testfeld") }), c = D({ betrifft: HAND("Ole Probe") }), b = D({ betrifft: w("Herr X", false) }), r = vorbildAbgleich([a, c, b]).dateien; soll("zwei verschiedene Korrekturen zur selben Nummer: keiner gilt", person(r, 2).wert === "Herr X"); }
{ const a = D({ betrifft: HAND("Mara Testfeld"), absender: JA("Probhandel KG") }, "Probhandel KG", "1023"), b = D({ betrifft: w("Herr X", false) }, "Beispiel Logistik GmbH", "1023"), c = D({ betrifft: w("Herr X", false) }, "Probhandel KG", "1023"), r = vorbildAbgleich([a, b, c]).dateien;
  soll("kurze Nummer 1023 bei einem anderen Arbeitgeber: nicht übernommen", person(r, 1).wert === "Herr X", JSON.stringify(person(r, 1))); soll("kurze Nummer 1023 beim selben Arbeitgeber: übernommen", person(r, 2).wert === "Mara Testfeld"); }
if (!gleicheFuerFeld) soll("Rückfrage „auch bei den anderen?“ gibt es", false); else {
  const a = D({ betrifft: HAND("Mara Testfeld") }), best = D({ betrifft: JA("Ole Falsch") }), sicher = D({ betrifft: w("Herr Testfeld", true) }), offen = D({ betrifft: w("Herr Y", false) }), hand = D({ betrifft: HAND("Lina Probe") }), wid = D({ betrifft: w("Ole Falsch", false, "wie bestätigtes Dokument: „Ole Falsch“ – die KI sagt „X“, bitte prüfen", "gelernt") }), fremd = D({ betrifft: JA("Ole Falsch") }, "Beispiel Logistik GmbH", "998877"), kollege = D({ betrifft: JA("Kim Kollege") }, "Probhandel KG", "004799");
  const l = gleicheFuerFeld(a, "betrifft", "Herr", [a, best, sicher, offen, hand, wid, fremd, kollege]).map((x) => x.pfad);
  soll("Rückfrage nennt Bestätigtes, sicher Erkanntes und den hängenden Widerspruch", [best, sicher, wid].every((x) => l.includes(x.pfad)), l.join()); soll("… nicht, was von selbst folgt, und nie von Hand Gesetztes", !l.includes(offen.pfad) && !l.includes(hand.pfad)); soll("… keinen anderen Arbeitgeber, keinen Kollegen mit anderer Nummer", !l.includes(fremd.pfad) && !l.includes(kollege.pfad));
  const ohne = D({ betrifft: JA("Ole Falsch") }); ohne.volltext = ohne.kopfText = ohne.volltext.replace("Pers.-Nr.", "Angaben "); ohne.felder.nummern = [];
  soll("ohne lesbare Nummer: gleicher Arbeitgeber wird vorgeschlagen, nicht still übernommen", gleicheFuerFeld(a, "betrifft", "Herr", [a, ohne])[0]?.grund === "gleicher Arbeitgeber" && person(vorbildAbgleich([a, ohne]).dateien, 1).wert === "Ole Falsch");
  const ag = D({ absender: HAND("Probhandel KG") }), ag2 = D({ absender: JA("Falscher Kopf") }); soll("Arbeitgeber berichtigt: gleiche Personalnummer wird vorgeschlagen", gleicheFuerFeld(ag, "absender", "Falscher Kopf", [ag, ag2]).length === 1);
}
{ // Betriebsnummer (erfundene Nummern)
  const bn = (x) => erkenneNummern(x).find((y) => y.art === "Betriebsnummer")?.wert;
  soll("Betriebsnummer des Arbeitgebers erkannt", ["Arbeitgeber (Betriebsnr. 99000011)", "Betriebsnummer: 99000011", "Betriebsnummer des Arbeitgebers:\n99000011", "Betriebs-Nr. 99000011"].every((x) => bn(x) === "99000011"));
  soll("die der Krankenkasse zählt nicht", bn("Krankenkasse Beispiel, Betriebsnummer 99000022") === undefined && bn("Krankenkasse Beispiel, Betriebsnummer 99000022\nArbeitgeber Betriebsnr. 99000011") === "99000011");
  const M = (nr, felder) => { const t = `Meldebescheinigung zur Sozialversicherung\nArbeitgeber (Betriebsnr. 99000011)\nPersonalnummer ${nr}\nBeschäftigungszeit`; return { ...D(felder), volltext: t, kopfText: t, felder: { schriftstueck: w("Bescheinigung", true), nummern: erkenneNummern(t), ...felder } }; };
  const a = M("004711", { absender: HAND("Probhandel KG"), kategorie: HAND("Rente, Arbeit & Sozialversicherung"), betrifft: HAND("Mara Testfeld") }), b = M("004711", { absender: JA("Arbeitgeber"), kategorie: JA("Unklar"), betrifft: JA("Ole Falsch") }), c = M("004799", { absender: JA("Arbeitgeber"), kategorie: JA("Unklar"), betrifft: JA("Kim Kollege") });
  const wer = (f, von) => (gleicheFuerFeld ? gleicheFuerFeld(a, f, von, [a, b, c]).map((x) => x.pfad) : []);
  soll("Absender und Bereich: alle mit derselben Betriebsnummer werden vorgeschlagen", wer("absender", "Arbeitgeber").length === 2 && wer("kategorie", "Unklar").length === 2); soll("Person: nicht beim Kollegen mit anderer Personalnummer", wer("betrifft", "Ole Falsch").join() === b.pfad);
  const { absenderKurz } = await import(pathToFileURL(`${W}/src/namens-vorschlag.ts`).href);
  soll("Titel ohne abgeschnittene Klammer", absenderKurz("Arbeitgeber (Betriebsnr. 99000011)") === "Arbeitgeber 99000011" && absenderKurz("Probhandel (Zweigstelle Nord) KG") === "Probhandel" && absenderKurz("Beispiel Logistik GmbH") === "Beispiel Logistik", absenderKurz("Arbeitgeber (Betriebsnr. 99000011)"));
}
console.log(`Korrektur wandert: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
