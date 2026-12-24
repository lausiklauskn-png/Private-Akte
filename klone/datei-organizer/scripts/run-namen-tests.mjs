// Probe des Namensschemas (0.4.59, HS5/Klaus 23.12.2026): der Name entsteht nur aus den Feldern (lib/namen.ts). Nur erfundene Daten.
//   node scripts/run-namen-tests.mjs                        → grün
//   node scripts/run-namen-tests.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden
import { resolve } from "node:path"; import { pathToFileURL } from "node:url";
const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, ".."), lade = (f) => import(pathToFileURL(`${W}/${f}`).href);
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) gruen++; else { rot++; console.log(`  ✗ ROT: ${n}${m ? ` – ${m}` : ""}`); } };
const N = await lade("lib/namen.ts").catch(() => null), { namensVorschlag } = await lade("src/namens-vorschlag.ts"), { siebe, neuEinordnen } = await lade("lib/siebe.ts"), { steckbrief } = await lade("lib/index-format.ts");
const F = (wert, sicher = true, quelle = "regel", grund = "") => ({ wert, sicher, grund, quelle }), D = (felder, x = {}) => ({ pfad: "x.pdf", name: "x.pdf", art: "pdf", groesse: 9, geaendert: 0, stufe: 5, volltext: "", kopfText: "", felder: { nummern: [], ...felder }, ...x });
const ist = (n, d, w) => { const x = namensVorschlag(d); soll(n, x === w, `„${x}“ statt „${w}“`); };
const auszug = (x = {}) => D({ schriftstueck: F("Kontoauszug"), absender: F("Sparkasse Musterland"), betrifft: F("Mara Testfeld"), datum: F("2015-04-01") }, { konto: F("1234711 (BLZ 99999999)"), zeitraum: { von: "2015-03-01", bis: "2015-03-31" }, ...x });
ist("Kontoauszug: Bank, Konto, Person, Zeitraum", auszug(), "Kontoauszug · Sparkasse Musterland · …4711 · Mara Testfeld · 01.–31.03.2015");
soll("im Namen nie mehr als vier Stellen des Kontos", !/1234711|99999999/.test(namensVorschlag(auszug())));
ist("Kontoauszug ohne Zeitraum: sicheres Datum", auszug({ zeitraum: undefined }), "Kontoauszug · Sparkasse Musterland · …4711 · Mara Testfeld · 01.04.2015");
const lohn = (x = {}, f = {}) => D({ schriftstueck: F("Abrechnung"), absender: F("Probhandel KG"), betrifft: F("Mara Testfeld"), datum: F("2002-11-30", true, "regel", "Abrechnungsmonat November 2002"), ...f }, x);
ist("Gehaltsabrechnung: Arbeitgeber, Person, Monat", lohn(), "Gehaltsabrechnung · Probhandel · Mara Testfeld · November 2002");
ist("Gehaltsabrechnung: Tabellenkopf ist kein Arbeitgeber", lohn({}, { absender: F("SV-Tage KV") }), "Gehaltsabrechnung · Mara Testfeld · November 2002");
ist("Gehaltsabrechnung: von dir gesetztes Datum gibt den Monat", lohn({}, { schriftstueck: F("Gehaltsabrechnung"), datum: F("2003-12-31", true, "du", "von dir korrigiert (vorher „“)") }), "Gehaltsabrechnung · Probhandel · Mara Testfeld · Dezember 2003");
{ const t = "Probhandel KG\nGehaltsabrechnung Mai 2004\nLohnsteuer 300,00 Krankenversicherung 200,00 Rentenversicherung 250,00\nGesamt-Brutto 3.100,00 EUR\nAuszahlung 2.051,17 EUR"; ist("Monat aus der Überschrift, auch wenn die KI das Datum bestätigt hat", lohn({ volltext: t, kopfText: t }, { datum: F("2004-06-02", true, "ki", "mit dem Plan der KI von dir übernommen") }), "Gehaltsabrechnung · Probhandel · Mara Testfeld · Mai 2004"); }
ist("ohne Anrede, wenn der ganze Name da ist", lohn({}, { betrifft: F("Herr Erik Beispiel") }), "Gehaltsabrechnung · Probhandel · Erik Beispiel · November 2002");
ist("nur der Nachname: die Anrede bleibt", lohn({}, { betrifft: F("Frau Testfeld") }), "Gehaltsabrechnung · Probhandel · Frau Testfeld · November 2002");
ist("unsichere Person steht nicht im Namen", lohn({}, { betrifft: F("Herr Testfeld", false) }), "Gehaltsabrechnung · Probhandel · November 2002");
ist("sonst Art, Absender, Datum – ohne Person", D({ schriftstueck: F("Rechnung"), absender: F("Stadtwerke Probstadt GmbH"), betrifft: F("Mara Testfeld"), datum: F("2025-02-01") }), "Rechnung · Stadtwerke Probstadt · 01.02.2025");
ist("unsicheres Datum steht nicht im Namen", D({ schriftstueck: F("Rechnung"), absender: F("Stadtwerke Probstadt GmbH"), datum: F("2025-02-01", false) }), "Rechnung · Stadtwerke Probstadt");
ist("Änderungsdatum der Datei nie", D({ schriftstueck: F("Rechnung"), absender: F("Stadtwerke Probstadt GmbH"), datum: F("2026-12-23", false, "regel", "kein Datum im Text – Änderungsdatum der Datei") }), "Rechnung · Stadtwerke Probstadt");
ist("Vorgang der KI nie", D({ schriftstueck: F("Vertrag"), absender: F("Muster Bank AG"), datum: F("2025-02-03") }, { vorgang: "[cf Ratenschutzversiche" }), "Vertrag · Muster Bank · 03.02.2025");
ist("Art geändert: eine alte Abrechnung wird zum Vertrag", lohn({ gehalt: { zeitraum: "2002-11" } }, { schriftstueck: F("Vertrag", true, "du") }), "Vertrag · Probhandel · 30.11.2002");
if (N) {
  const fehlt = (n, d, w) => soll(n, N.namensFehlt(d).join() === w, N.namensFehlt(d).join());
  fehlt("Kontoauszug vollständig", auszug(), ""); fehlt("Kontoauszug ohne Konto und Zeitraum", auszug({ konto: undefined, zeitraum: undefined }), "ohne Konto,ohne Zeitraum"); fehlt("Abrechnung ohne Monat", lohn({}, { schriftstueck: F("Gehaltsabrechnung"), datum: F("2002-12-02") }), "ohne Abrechnungsmonat");
  fehlt("unsicheres Datum", D({ schriftstueck: F("Rechnung"), datum: F("2025-02-01", false) }), "Datum unsicher"); fehlt("Foto braucht kein Datum", D({ schriftstueck: F("Foto") }), "");
  for (const [t, w] of [["03/2015", "2015-03-01|2015-03-31"], ["Februar 2024", "2024-02-01|2024-02-29"], ["01.03.2015 – 31.03.2015", "2015-03-01|2015-03-31"], ["01.–31.03.2015", "2015-03-01|2015-03-31"], ["15.12.2014 bis 14.01.2015", "2014-12-15|2015-01-14"], ["2015", "2015-01-01|2015-12-31"], ["31.02.2015 - 01.03.2015", ""], ["13/2015", ""], ["irgendwas", ""]]) { const z = N.zeitraumLesen(t); soll(`Zeitraum „${t}“`, (z ? `${z.von}|${z.bis}` : "") === w, JSON.stringify(z)); }
  soll("Zeitraum hin und zurück", ["01.–31.03.2015", "01.03.–30.04.2015", "15.12.2014–14.01.2015"].every((t) => N.zeitraumText(N.zeitraumLesen(t)) === t));
  soll("Konto-Ende", N.kontoEnde("DE00 1234 5678 9012 3456 78") === "…5678" && N.kontoEnde("12") === "" && N.kontoEnde("0815 4711") === "…4711");
  const b = new Set(["a.pdf"]); soll("zwei heißen nie gleich", N.eindeutigerName("A", ".pdf", b) === "A (2).pdf" && N.eindeutigerName("A", ".pdf", b) === "A (3).pdf" && N.heisstSchon("A (2).pdf", "A") && !N.heisstSchon("AB.pdf", "A")); } else soll("lib/namen.ts gibt es", false);
{ const t = "Sparkasse Musterland\nKontoauszug 3/2015\nKontoinhaber: Mara Testfeld\nKonto-Nr. 1234711 BLZ 999 999 99\nZeitraum: 01.03.2015 - 31.03.2015\nAlter Saldo 100,00 EUR\n02.03.2015 Miete 50,00-\nNeuer Saldo 50,00 EUR"; let d = D({}, { stufe: 1, volltext: t, kopfText: t }); for (const s of [2, 3, 4, 5]) d = siebe(d, s, []);
  soll("Siebe: Konto und Zeitraum aus dem Auszug", d.konto?.wert === "1234711 (BLZ 99999999)" && d.zeitraum?.bis === "2015-03-31", JSON.stringify([d.konto, d.zeitraum]));
  const h = { ...d, konto: F("9998888", true, "du"), zeitraum: { von: "2015-01-01", bis: "2015-01-31", quelle: "du" } }, n = neuEinordnen(h, []); soll("Neu einordnen: von dir Gesetztes bleibt", n.konto?.wert === "9998888" && n.zeitraum?.von === "2015-01-01");
  const s = steckbrief({ ...h, titelVonHand: true }, "2026-12-23"), o = steckbrief(d, "2026-12-23"); soll("Index: Konto, titelVonHand immer true oder false", s.konto === "9998888" && s.titelVonHand === true && o.titelVonHand === false); }
console.log(`Namen: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
