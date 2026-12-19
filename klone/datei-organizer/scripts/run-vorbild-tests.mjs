// 2.28.130 / 0.4.46 (HS5/Klaus 19.12.2026): Abgleich mit schon Ausgefülltem – ein bestätigtes (oder beim Konto: im Kopf sicher erkanntes) Dokument
// ist Vorbild; andere mit derselben starken Kennung übernehmen Absender, Person, Bereich, Art – nie, was du angefasst hast. Alles erfunden.
//   node scripts/run-vorbild-tests.mjs                → grün
//   node scripts/run-vorbild-tests.mjs --wurzel <alt> → Gegenprobe (Stand ohne Abgleich): muss ROT werden
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const E = await import(pathToFileURL(`${wurzel}/lib/erkennen.ts`).href);
let V = null; try { V = await import(pathToFileURL(`${wurzel}/lib/vorbild.ts`).href); } catch { /* alter Stand: kein Abgleich */ }
const abgleich = (l, o) => V ? V.vorbildAbgleich(l, o).dateien : l;
const abgleichRoh = (l, o) => V ? V.vorbildAbgleich(l, o) : { dateien: l, geaendert: -1 };
let gruen = 0, rot = 0;
const soll = (t, b, mehr = "") => { if (b) { gruen++; console.log(`🟢 ${t}`); } else { rot++; console.log(`🔴 ${t}${mehr ? ` – ${mehr}` : ""}`); } };
const W = (wert, sicher = true, quelle = "regel", grund = "Regel") => wert ? { wert, sicher, quelle, grund } : undefined;
function datei(name, text, f = {}) {
  const kopf = text.split("\n").slice(0, 25).join("\n");
  return { pfad: name, name, art: "pdf", groesse: text.length, geaendert: 0, kopfText: kopf, volltext: text, stufe: 5,
    felder: { schriftstueck: W(f.art || "Brief", !f.artUnsicher), absender: f.absender, betrifft: f.betrifft, kategorie: f.kategorie, datum: W(f.datum || "2024-01-31"), nummern: E.erkenneNummern(kopf) },
    ...(f.bestaetigt ? { bestaetigt: f.bestaetigt } : {}) };
}
const best = (d, f) => d.felder[f] && { ...d.felder[f], quelle: "du", grund: "von dir bestätigt" };

// ---------- 1) 12 Kontoauszüge eines Kontos: 3 mit Bank im Kopf, 9 ohne; IBAN teils mit einem Lesefehler; Gegenkonto in Buchungszeilen ----------
const IBAN = "DE89 3704 0044 0532 0130 00"; // gültige Beispiel-IBAN (Prüfziffer stimmt), erfunden
const IBAN_FEHLER = "DE89 37O4 0044 0532 0130 00"; // ein Lesefehler: O statt 0
const GEGEN = "DE02 1203 0000 0000 2020 51"; // Gegenkonto (gültig) – steht nur in Buchungszeilen
const auszug = (nr, { bank, iban = IBAN, inhaber = "Erik Probemann" } = {}) => `${bank ? `${bank}\n` : "Musterweg 1 · 01234 Probstadt\n"}Kontoauszug Nr. ${nr}/2024
Kontoinhaber: ${inhaber}
IBAN: ${iban}
Datum   Wert    Vorgang                                         Betrag EUR
${String(nr).padStart(2, "0")}.03.  ${String(nr).padStart(2, "0")}.03.  Überweisung an Stadtwerke IBAN ${GEGEN}   -45,00
${String(nr).padStart(2, "0")}.03.  ${String(nr).padStart(2, "0")}.03.  Gehalt                                          2.100,00`;
let konto = Array.from({ length: 12 }, (_, i) => {
  const mitBank = i < 3, nr = i + 1;
  return datei(`Auszug ${nr}.pdf`, auszug(nr, { bank: mitBank ? "Probstädter Volksbank eG" : undefined, iban: i % 3 === 2 ? IBAN_FEHLER : IBAN }),
    { art: "Kontoauszug", absender: mitBank ? W("Probstädter Volksbank eG") : W("Musterweg 1", false), betrifft: i < 3 ? W("Erik Probemann") : undefined, kategorie: W("Finanzen & Konten") });
});
// ein Auszug eines ANDEREN Kontos derselben Person (andere Bank), und einer, dessen Gegenkonto in der Buchungszeile die erste IBAN wäre
const anderes = datei("Auszug Sparbuch.pdf", `Musterweg 1\nKontoauszug Nr. 1/2024\nKontoinhaber: Erik Probemann\nIBAN: ${GEGEN}\nDatum Wert Vorgang Betrag\n01.03. 01.03. Zins 0,10`, { art: "Kontoauszug", absender: W("Musterweg 1", false), kategorie: W("Finanzen & Konten") });
const nurGegen = datei("Auszug ohne Kopf-IBAN.pdf", `Musterweg 1\nKontoauszug Nr. 9/2024\nDatum Wert Vorgang Betrag\n02.03. 02.03. Lastschrift Probstädter Volksbank IBAN ${IBAN} -10,00`, { art: "Kontoauszug", absender: W("Musterweg 1", false), kategorie: W("Finanzen & Konten") });
konto = abgleich([...konto, anderes, nurGegen]);
const ohneBank = konto.slice(3, 12);
soll("Kontoauszüge: 9 ohne Bank im Kopf übernehmen die Bank des Kontos (sicher, Grund „gleiche Konto …3000“) – auch mit einem Lesefehler in der IBAN",
  ohneBank.every((d) => d.felder.absender?.wert === "Probstädter Volksbank eG" && d.felder.absender.sicher && /gleiche Konto …3000/.test(d.felder.absender.grund)),
  ohneBank.map((d) => `${d.name}: ${d.felder.absender?.wert} (${d.felder.absender?.grund})`).join(" | "));
soll("Kontoauszüge: Person des Kontos übernommen (Erik Probemann, sicher)", ohneBank.every((d) => d.felder.betrifft?.wert === "Erik Probemann" && d.felder.betrifft.sicher), ohneBank.map((d) => d.felder.betrifft?.wert).join(","));
const sp = konto.find((d) => d.name === "Auszug Sparbuch.pdf"), ng = konto.find((d) => d.name === "Auszug ohne Kopf-IBAN.pdf");
soll("Anderes Konto derselben Person übernimmt NICHT die Bank des ersten Kontos", sp.felder.absender?.wert !== "Probstädter Volksbank eG", sp.felder.absender?.wert);
soll("Gegenkonto/IBAN nur in einer Buchungszeile zählt nicht", ng.felder.absender?.wert !== "Probstädter Volksbank eG", `${ng.felder.absender?.wert} (${ng.felder.absender?.grund})`);
soll("Kontoinhaber im Kopf: Person des Sparbuchs als Vorschlag", sp.felder.betrifft?.wert === "Erik Probemann", JSON.stringify(sp.felder.betrifft));

// ---------- 2) Gehaltsabrechnungen: Firma A (Personalnummer 4711), 1 bestätigt → 11 übernehmen; dann Firma B (Personalnummer 815) ----------
const lohn = (firma, pnr, monat) => `${firma}\nGehaltsabrechnung ${monat} 2023\nPersonalnummer: ${pnr}\nHerrn\nErik Probemann\nMusterweg 1\n01234 Probstadt\nBrutto 3.000,00`;
const MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
let gehalt = MON.map((m, i) => datei(`Lohn A ${i + 1}.pdf`, lohn("Probmetall GmbH", "4711", m), { art: i === 0 ? "Gehaltsabrechnung" : "Abrechnung", artUnsicher: i > 0,
  absender: i === 0 ? W("Probmetall GmbH") : W("Herrn", false), betrifft: i === 0 ? W("Erik Probemann") : W("Herr Probemann", false), kategorie: W("Rente, Arbeit & Sozialversicherung", i === 0) }));
gehalt[0] = { ...gehalt[0], felder: { ...gehalt[0].felder, absender: best(gehalt[0], "absender"), betrifft: best(gehalt[0], "betrifft"), schriftstueck: best(gehalt[0], "schriftstueck"), kategorie: best(gehalt[0], "kategorie") } };
const neueFirma = ["Januar", "Februar"].map((m, i) => datei(`Lohn B ${i + 1}.pdf`, lohn("Beispielbau AG", "815", m), { art: "Gehaltsabrechnung", absender: W("Beispielbau AG"), betrifft: W("Herr Probemann", false), kategorie: W("Rente, Arbeit & Sozialversicherung") }));
gehalt = abgleich([...gehalt, ...neueFirma]);
const uebernommen = gehalt.slice(1, 12);
soll("Gehaltsabrechnungen: 11 mit derselben Personalnummer übernehmen Firma, Person, Art und Bereich vom bestätigten Vorbild",
  uebernommen.every((d) => d.felder.absender?.wert === "Probmetall GmbH" && d.felder.betrifft?.wert === "Erik Probemann" && d.felder.schriftstueck?.wert === "Gehaltsabrechnung" && /gleiche Personalnummer/.test(d.felder.absender.grund)),
  uebernommen.slice(0, 2).map((d) => JSON.stringify([d.felder.absender, d.felder.schriftstueck])).join(" | "));
soll("Die starke Kennung bleibt der Grund (Person, Bereich), der mittlere Schritt (gleicher Absender + Art) überschreibt ihn nicht",
  uebernommen.every((d) => /gleiche Personalnummer/.test(d.felder.betrifft?.grund || "") && /gleiche Personalnummer/.test(d.felder.kategorie?.grund || "")),
  JSON.stringify([uebernommen[0].felder.betrifft?.grund, uebernommen[0].felder.kategorie?.grund]));
const b = gehalt.filter((d) => d.name.startsWith("Lohn B"));
soll("Neuer Arbeitgeber (andere Personalnummer): nie die alte Firma übertragen", b.every((d) => d.felder.absender?.wert === "Beispielbau AG"), b.map((d) => d.felder.absender?.wert).join(","));
soll("Datum und Betrag werden nie übernommen", uebernommen.every((d) => d.felder.datum?.wert === "2024-01-31" && !d.felder.betrag));

// ---------- 3) Nachträgliche Korrektur am Vorbild wandert mit; „von Hand“ bleibt; Rückgängig = altes Vorbild ----------
let g2 = gehalt.map((d) => d.name === "Lohn A 5.pdf" ? { ...d, felder: { ...d.felder, betrifft: { wert: "Lina Probemann", sicher: true, quelle: "du", grund: "von dir korrigiert" } } } : d);
const korr = g2.map((d) => d.name === "Lohn A 1.pdf" ? { ...d, felder: { ...d.felder, absender: { wert: "Probmetall Werke GmbH", sicher: true, quelle: "du", grund: "von dir korrigiert" } } } : d);
const nach = abgleich(korr);
soll("Korrektur am Vorbild (Firmenname) wandert zu allen übernommenen Abrechnungen mit", nach.filter((d) => /^Lohn A ([2-9]|1[0-2])\.pdf$/.test(d.name)).every((d) => d.felder.absender?.wert === "Probmetall Werke GmbH"));
soll("Von Hand korrigierte Person bleibt (Lohn A 5: Lina Probemann)", nach.find((d) => d.name === "Lohn A 5.pdf").felder.betrifft?.wert === "Lina Probemann");
const zurueck = abgleich(g2); // Rückgängig der Korrektur am Vorbild = Liste ohne die Korrektur → Abgleich stellt die übernommenen wieder her
soll("Rückgängig am Vorbild: die übernommenen Abrechnungen folgen zurück", zurueck.filter((d) => /^Lohn A ([2-9]|1[0-2])\.pdf$/.test(d.name)).every((d) => d.felder.absender?.wert === "Probmetall GmbH"));

// ---------- 4) Rechnungen eines Händlers mit Kundennummer; Widerspruch im Anschriftfeld; Fremdnummer in einer Positionszeile ----------
const rech = (nr, an, kd = "K-20931", posKd = "") => `Probshop Versand GmbH\nRechnung ${nr}\nKundennummer: ${kd}\nFrau\n${an}\nMusterweg 1\n01234 Probstadt\n${posKd ? `\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\nPos 1 Gutschein für Kundennummer ${posKd}  10,00` : "Pos 1 Lampe 30,00"}`;
let r = [datei("Rechnung 1.pdf", rech(1, "Lina Probemann"), { art: "Rechnung", absender: W("Probshop Versand GmbH"), betrifft: W("Lina Probemann"), kategorie: W("Einkäufe, Rechnungen & Garantien") }),
  datei("Rechnung 2.pdf", rech(2, "Lina Probemann"), { art: "Rechnung", absender: W("Probshop", false), betrifft: undefined, kategorie: W("Einkäufe, Rechnungen & Garantien", false) }),
  datei("Rechnung 3.pdf", rech(3, "Erik Probemann"), { art: "Rechnung", absender: W("Probshop", false), betrifft: W("Erik Probemann"), kategorie: W("Einkäufe, Rechnungen & Garantien", false) }),
  datei("Rechnung fremd.pdf", rech(4, "Mara Testfeld", "K-55555", "K-20931"), { art: "Rechnung", absender: W("Probshop", false), betrifft: undefined, kategorie: W("Einkäufe, Rechnungen & Garantien", false) })];
r[0] = { ...r[0], felder: { ...r[0].felder, absender: best(r[0], "absender"), betrifft: best(r[0], "betrifft"), kategorie: best(r[0], "kategorie") } };
r = abgleich(r);
soll("Rechnungen: gleiche Kundennummer → Absender, Person, Bereich vom bestätigten Vorbild", r[1].felder.absender?.wert === "Probshop Versand GmbH" && r[1].felder.betrifft?.wert === "Lina Probemann" && r[1].felder.kategorie?.sicher === true, JSON.stringify(r[1].felder.betrifft));
soll("Widerspruch: anderer sicherer Name im Anschriftfeld bleibt, Grund nennt das Vorbild", r[2].felder.betrifft?.wert === "Erik Probemann" && /nicht übernommen/.test(r[2].felder.betrifft.grund), r[2].felder.betrifft?.grund);
soll("Fremde Kundennummer nur in einer Positionszeile zählt nicht", r[3].felder.betrifft?.wert !== "Lina Probemann" && r[3].felder.absender?.wert !== "Probshop Versand GmbH", JSON.stringify([r[3].felder.absender?.wert, r[3].felder.betrifft?.wert]));
{ // Abgleich kommt zur Ruhe: ein zweiter Lauf ändert nichts (vorher wuchs der Widerspruchs-Hinweis bei jedem Lauf – Endlosschleife in der App)
  const r2 = abgleichRoh(r); soll("Zweiter Abgleich ändert nichts (Hinweis steht genau einmal)", r2.geaendert === 0 && ((r2.dateien[2].felder.betrifft?.grund || "").match(/nicht übernommen/g) || []).length === 1, `${r2.geaendert} · ${r2.dateien[2].felder.betrifft?.grund}`); }
{ // „unbekannt“ ist kein Vorbild-Wert
  let u = [datei("U1.pdf", rech(5, "Lina Probemann", "K-77001"), { art: "Rechnung", absender: W("Probshop Versand GmbH"), betrifft: W("unbekannt") }),
    datei("U2.pdf", rech(6, "Lina Probemann", "K-77001"), { art: "Rechnung", absender: W("Probshop", false), betrifft: W("Lina Probemann") })];
  u[0] = { ...u[0], felder: { ...u[0].felder, absender: best(u[0], "absender"), betrifft: best(u[0], "betrifft") } };
  u = abgleich(u);
  soll("„unbekannt“ wird nicht weitergegeben, der Name im Anschriftfeld bleibt ohne Widerspruch", u[1].felder.betrifft.wert === "Lina Probemann" && !/nicht übernommen/.test(u[1].felder.betrifft.grund || "") && u[1].felder.absender.wert === "Probshop Versand GmbH", JSON.stringify(u[1].felder.betrifft)); }

// ---------- 5) Mittel: gleicher Absender und gleiche Art → Person (zwei mittlere) ----------
let mt = [datei("Lohn C 1.pdf", "Probhandel KG\nGehaltsabrechnung Januar 2025\nHerrn\nErik Probemann", { art: "Gehaltsabrechnung", absender: W("Probhandel KG"), betrifft: W("Erik Probemann") }),
  datei("Lohn C 2.pdf", "Probhandel KG\nGehaltsabrechnung Februar 2025", { art: "Gehaltsabrechnung", absender: W("Probhandel KG"), betrifft: undefined }),
  datei("Bank 1.pdf", "Probbank\nKontoauszug 1/2025\nKontoinhaber: Lina Probemann", { art: "Kontoauszug", absender: W("Probbank"), betrifft: W("Lina Probemann") }),
  datei("Bank 2.pdf", "Probbank\nKontoauszug 1/2025", { art: "Kontoauszug", absender: W("Probbank"), betrifft: undefined })];
mt[2] = { ...mt[2], felder: { ...mt[2].felder, betrifft: best(mt[2], "betrifft") } };
mt[0] = { ...mt[0], felder: { ...mt[0].felder, betrifft: best(mt[0], "betrifft") } };
mt = abgleich(mt);
soll("Gehaltsabrechnung ohne Personalnummer: gleicher Arbeitgeber + gleiche Art (sicher) → Person vom Vorbild übernommen", mt[1].felder.betrifft?.wert === "Erik Probemann" && /gleicher Absender und gleiche Art/.test(mt[1].felder.betrifft.grund), JSON.stringify(mt[1].felder.betrifft));
soll("Kontoauszug derselben Bank ohne Konto-Kennung: keine Person nur über Bank + Art (die Bank führt Konten mehrerer im Haushalt)", !mt[3].felder.betrifft?.wert || mt[3].felder.betrifft.wert !== "Lina Probemann" || !mt[3].felder.betrifft.sicher, JSON.stringify(mt[3].felder.betrifft));

// ---------- 6) Hash statt Nummer; IBAN-Prüfziffer ----------
if (V) {
  const sp2 = V.vorbilderSammeln(gehalt);
  soll("Gemerkt wird nur ein Hash je Kennung (keine Nummer im Speicher)", Object.keys(sp2).every((k) => /^[0-9a-f]{16}$/.test(k)) && !JSON.stringify(sp2).includes("4711") && !JSON.stringify(sp2).includes("0532013000"), JSON.stringify(sp2).slice(0, 200));
  soll("IBAN: Prüfziffer gültig/ungültig, ein Lesefehler wird eindeutig berichtigt", V.ibanGueltig(IBAN) && !V.ibanGueltig(IBAN_FEHLER) && V.ibanBerichtigen(IBAN_FEHLER) === IBAN.replace(/\s/g, ""));
} else soll("Kern lib/vorbild.ts vorhanden", false, "alter Stand");
// ---------- 7) KI-Weg: Vorbild-Zeile über dem Text, Regel im Auftrag; Widerspruch zur KI bleibt „bitte prüfen“ ----------
if (V) {
  const K = await import(pathToFileURL(`${wurzel}/lib/ki-sortieren.ts`).href);
  const spk = V.vorbilderSammeln(gehalt), zeile = V.vorbildZeile(gehalt[3], spk);
  soll("KI-Auftrag: über dem offenen Dokument die Zeile „[Vorbild (von mir bestätigt, gleiche Personalnummer): Absender … · Person …]“ (ohne die Nummer)",
    /^\[Vorbild \(von mir bestätigt, gleiche Personalnummer\): Absender: Probmetall GmbH · Person: Erik Probemann/.test(zeile) && !zeile.includes("4711"), zeile);
  const auftrag = K.sortierAuftrag([{ kennung: "D01", text: zeile + "Gehaltsabrechnung" }]);
  soll("KI-Auftrag: Regel „Vorbild … übernimm, außer der Text widerspricht deutlich“", auftrag.includes(K.VORBILD_REGEL) && /Übernimm Absender, Person, Bereich und Art von dort/.test(auftrag));
  const strittig = gehalt.map((d) => d.name === "Lohn A 3.pdf" ? { ...d, felder: { ...d.felder, absender: { wert: "Probmetall GmbH", sicher: false, quelle: "gelernt", grund: `${V.VORBILD_GRUND}: „Probmetall GmbH“ – die KI sagt „Beispielbau AG“, bitte prüfen` } } } : d);
  const nachStrittig = abgleich(strittig).find((d) => d.name === "Lohn A 3.pdf");
  soll("Widerspruch zur KI bleibt stehen („bitte prüfen“), der Abgleich setzt ihn nicht still zurück", nachStrittig.felder.absender.sicher === false && /bitte prüfen/.test(nachStrittig.felder.absender.grund));
} else soll("KI-Weg mit Vorbildern", false, "alter Stand");
// ---------- 8) Bank aus der Bankleitzahl (Verzeichnis der Bundesbank, HS5 19.12.): nur Kontoauszug, Konto aus dem Kopf, eindeutige BLZ ----------
{ const ibanAus = (blz, kto) => { const bban = blz + String(kto).padStart(10, "0"); const n = BigInt(bban + "131400"); const p = String(98n - (n % 97n)).padStart(2, "0"); return `DE${p}${bban}`.replace(/(.{4})/g, "$1 ").trim(); };
  const ka = (name, iban, absender, mehr = "") => datei(name, `Musterweg 1 · 01234 Probstadt\nKontoauszug Nr. 4/2024\nKontoinhaber: Lina Probemann\nIBAN: ${iban}\n${mehr}Datum Wert Vorgang Betrag\n04.03. 04.03. Miete -650,00`, { art: "Kontoauszug", absender });
  const l = abgleich([ka("BLZ eindeutig.pdf", ibanAus("37050198", 7012345), W("Musterweg 1", false)), ka("BLZ mehrdeutig.pdf", ibanAus("60050101", 7012345), undefined),
    ka("BLZ mit sicherem Kopf.pdf", ibanAus("37050198", 7099999), W("Probstädter Sparkasse")), ka("BLZ unbekannt.pdf", ibanAus("99999999", 7012345), undefined),
    datei("BLZ nur in Buchung.pdf", `Musterweg 1\nKontoauszug Nr. 5/2024\nDatum Wert Vorgang Betrag\n05.03. 05.03. Gutschrift IBAN ${ibanAus("37050198", 7055555)} 10,00`, { art: "Kontoauszug", absender: undefined }),
    datei("Rechnung mit IBAN.pdf", `Probshop GmbH\nRechnung 7\nIBAN: ${ibanAus("37050198", 7012345)}`, { art: "Rechnung", absender: W("Probshop", false) })]);
  const f = (n) => l.find((d) => d.name === n).felder.absender;
  soll("BLZ eindeutig → Bank sicher, Grund nennt die Bankleitzahl", f("BLZ eindeutig.pdf")?.wert === "Sparkasse KölnBonn" && f("BLZ eindeutig.pdf").sicher === true && /Bankleitzahl 370 501 98/.test(f("BLZ eindeutig.pdf").grund), JSON.stringify(f("BLZ eindeutig.pdf")));
  soll("BLZ zu mehreren Banken → keine Bank", !f("BLZ mehrdeutig.pdf")?.wert, JSON.stringify(f("BLZ mehrdeutig.pdf")));
  soll("sicherer Absender aus dem Kopf bleibt", f("BLZ mit sicherem Kopf.pdf")?.wert === "Probstädter Sparkasse", f("BLZ mit sicherem Kopf.pdf")?.wert);
  soll("unbekannte BLZ und BLZ nur in einer Buchungszeile → nichts", !f("BLZ unbekannt.pdf")?.wert && !f("BLZ nur in Buchung.pdf")?.wert, JSON.stringify([f("BLZ unbekannt.pdf"), f("BLZ nur in Buchung.pdf")]));
  soll("nur beim Kontoauszug (IBAN auf einer Rechnung macht die Bank nicht zum Absender)", f("Rechnung mit IBAN.pdf")?.wert === "Probshop", f("Rechnung mit IBAN.pdf")?.wert);
  const k = konto.find((d) => d.felder.absender?.wert === "Probstädter Volksbank eG" && /wie bestätigtes Dokument/.test(d.felder.absender.grund || ""));
  soll("Vorbild geht vor der Bankleitzahl", !!k, "kein Auszug mit Vorbild-Bank"); }
console.log(`\n${gruen} grün, ${rot} rot (Vorbild-Abgleich 2.28.130)`);
process.exit(rot ? 1 : 0);
