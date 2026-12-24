// Probe 0.4.61 (Klaus 24.12.2026, Gerätetest mit 557 Briefen): Werbespruch und Satzstück nie Absender oder Titel, „Festnetz-Kunde“ nie Person; Überschriften gehen
// nicht mehr als Vorgang hinaus; Zählung des Ablegens. Nur erfundene Beispiele.
//   node scripts/run-spruch-tests.mjs [--wurzel <alter Stand>]   (Gegenprobe: muss ROT werden)
import { pathToFileURL } from "node:url";
const G = process.argv.includes("--wurzel"), W = G ? process.argv[process.argv.indexOf("--wurzel") + 1] : new URL("..", import.meta.url).pathname;
const L = (f) => import(pathToFileURL(`${W}/${f}`).href);
const { absenderSauber } = await L("lib/erkennen.ts"), { siebe, neuEinordnen } = await L("lib/siebe.ts"), { nameAusFeldern } = await L("lib/namen.ts"), { steckbrief } = await L("lib/index-format.ts");
let gruen = 0, rot = 0;
const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`  ✓ ${n}`); } else { rot++; console.log(`  ✗ ROT: ${n}${m ? ` – ${m}` : ""}`); } };
const D = (t, x = {}) => siebe({ pfad: "a.pdf", name: "a.pdf", art: "pdf", groesse: 1, geaendert: 0, stufe: 1, felder: {}, volltext: t, kopfText: t.slice(0, 1500), ...x }, 5, []);
for (const s of ["Einfach gut verbunden", "Immer besser vernetzt", "Mehr Netz für alle", "Erleben, was zählt", "Das Netz für unsere Region", "Anbei erhalten Kunden die Rechnung", "Rechnungen können Kunden online ansehen"]) soll(`„${s}“ ist kein Absender`, absenderSauber(s) === "unbekannt", absenderSauber(s));
for (const s of ["Beispielnetz GmbH", "Mehr Leben e. V.", "Stadtwerke Beispielstadt", "Amt für Soziales", "Gemeinsam Wohnen eG", "Praxis Dr. Muster?", "Verein der Freunde", "Ihr Autohaus Probst", "Muster Handelsgesellschaft", "Zentrum für ambulante Pflege", "Bundesagentur für Arbeit", "Versicherungsanstalt Beispielland", "Gut Holz Tischlerei"]) soll(`„${s}“ bleibt Absender`, absenderSauber(s) === s, absenderSauber(s));
const brief = "Einfach gut verbunden\nBeispielnetz GmbH · Kabelweg 4 · 12345 Beispielstadt\n\nHerrn\nFestnetz-Kunde\n\nIhre Rechnung für Mai 2024\nDatum: 03.05.2024\nSehr geehrter Festnetz-Kunde,\nanbei erhalten Sie Ihre Rechnung.\nRechnungsbetrag 39,95 EUR", d = D(brief);
soll(`Absender ist das Unternehmen, nicht der Spruch („${d.felder.absender?.wert}“)`, d.felder.absender?.wert === "Beispielnetz GmbH");
soll(`Name ohne Satzstück („${nameAusFeldern(d)}“)`, nameAusFeldern(d) === "Rechnung · Beispielnetz · 03.05.2024");
const nurSpruch = D("Immer besser vernetzt\n\nRechnung\nDatum: 03.05.2024\nBetrag 12,00 EUR");
soll(`nur ein Spruch: Absender bleibt offen („${nurSpruch.felder.absender?.wert}“)`, nurSpruch.felder.absender?.wert === "unbekannt" && !nurSpruch.felder.absender.sicher);
for (const [t, soll_] of [["Sehr geehrter Herr Festnetz-Kunde,\ntext", ""], ["Sehr geehrte Frau Mobilfunkkundin,\ntext", ""], ["Herrn Festnetz Kunde\nKabelweg 4\n12345 Beispielstadt", ""], ["Versicherter: Mitglied\ntext", ""], ["Sehr geehrter Herr Probst,\ntext", "Herr Probst"], ["Frau Mara Testfeld\nKabelweg 4\n12345 Beispielstadt", "Frau Testfeld"]]) {
  const b = D(t).felder.betrifft, w = b && b.wert !== "unbekannt" && b.wert !== "allgemein" ? b.wert : ""; soll(`„${t.split("\n")[0]}“ → Person „${soll_ || "offen"}“`, w === soll_, w); }
{ const w = (wert) => ({ wert, sicher: true, grund: "von dir bestätigt", quelle: "ki" }), alt = { ...d, felder: { ...d.felder, absender: w("Einfach gut verbunden"), betrifft: w("Herr Festnetz-Kunde") } }, n = neuEinordnen(alt);
  soll(`früher Bestätigtes wird beim Neu-Einordnen berichtigt („${n.felder.absender?.wert}“, Person „${n.felder.betrifft?.wert}“)`, n.felder.absender?.wert === "Beispielnetz GmbH" && !/kunde/i.test(n.felder.betrifft?.wert || ""));
  const hand = { ...d, felder: { ...d.felder, absender: { wert: "Einfach gut verbunden", sicher: true, grund: "von dir korrigiert", quelle: "du" } } }; soll("vom Stift Gesetztes bleibt, auch im Namen", neuEinordnen(hand).felder.absender?.wert === "Einfach gut verbunden" && /Einfach gut/.test(nameAusFeldern(hand))); }
soll("Vorgang ohne Herkunft (Liste bis 0.4.60, kann eine Überschrift sein) geht nicht hinaus", steckbrief({ ...d, vorgang: "Jährliche Mitteilung 2024" }, "2026-12-24").vorgang === undefined);
{ const s = steckbrief({ ...d, vorgang: "Umzug Kabelweg", vorgangVon: "ki", kopfzeile: "Ihre Rechnung" }, "2026-12-24"); soll("Vorgang der KI geht mit Herkunft hinaus, die Überschrift nie", s.vorgang === "Umzug Kabelweg" && s.vorgangVon === "ki" && !JSON.stringify({ ...s, text: "", abschnitte: [] }).includes("Ihre Rechnung")); }
// 11 Konto ohne „BIC“, 12 nie eine Frist (Nachträge HS-WPP)
{ const K = await L("lib/konto.ts"), pz = (bban) => { const r = [...(bban + "DE00")].map((c) => (/\d/.test(c) ? c : String(c.charCodeAt(0) - 55))).join(""); let m = 0; for (const z of r) m = (m * 10 + +z) % 97; return `DE${String(98 - m).padStart(2, "0")}${bban}`; };
  const { kontoEnde } = await L("lib/namen.ts"); let falsch = [], richtig = 0;
  for (let i = 0; i < 300; i++) { const konto = String(7000000000 + i * 7919), iban = pz(`99999999${konto}`).replace(/(.{4})/g, "$1 ").trim(); // erfundene Bankleitzahl
    for (const h of [" BIC XYZABCD1", " BIC", "BIC: XYZABCD1", " BLZ 99999999", " Kto"]) { const k = K.kontoKennung(`Beispielbank eG\nKontoauszug 3/2024\nIBAN ${iban}${h}\n`); if (k?.wert === `DE|99999999|${konto}`) richtig++; else if (k) falsch.push(k.wert); } }
  soll(`IBAN mit „BIC“ dahinter: ${richtig} von 1500 richtig, ${falsch.length} falsch`, richtig === 1500, falsch.slice(0, 3).join(", "));
  soll("ein verlesenes Konto bleibt lieber leer", !K.kontoKennung("Kontoauszug\nIBAN DE11 9999 9999 7000 0000 BIC XYZ\n")); soll("im Namen nie „…6BIC“", kontoEnde("DE12999999997000000456BIC") === "…0456", kontoEnde("DE12999999997000000456BIC")); }
{ const auszug = "Beispielbank eG\nKontoauszug 3/2024\nKonto 7000000456\nBitte prüfen Sie den Auszug bis zum 30.04.2024.\n01.03. Miete 500,00-", w = D(auszug);
  soll(`Kontoauszug ohne Frist (${w.felder.frist?.wert || "–"})`, w.felder.schriftstueck?.wert === "Kontoauszug" && !w.felder.frist);
  soll("Rechnungsabschluss ohne Frist", !D("Beispielbank eG\nRechnungsabschluss zum 31.03.2024\nEinwendungen spätestens bis zum 12.05.2024.\nSaldo 100,00").felder.frist);
  soll("Gehaltsabrechnung ohne Frist", !D("Musterwerk GmbH\nGehaltsabrechnung März 2024\nBruttolohn 3.000,00\nLohnsteuer 300,00\nRentenversicherung 279,00\nAuszahlung 2.000,00\nBitte prüfen Sie bis zum 30.04.2024.").felder.frist);
  for (const t of ["Musterwerk GmbH\nMahnung\nBitte zahlen Sie bis zum 30.04.2024 auf unser Girokonto 7000000456.", "Beispielbank eG\nKündigung Ihres Girokontos\nBitte antworten Sie bis zum 30.04.2024."]) soll(`„${t.split("\n")[1]}“ behält die Frist`, D(t).felder.frist?.wert === "2024-04-30", D(t).felder.frist?.wert);
  const alt = (frist) => ({ ...w, felder: { ...w.felder, frist } }), ki = alt({ wert: "2024-04-30", sicher: true, grund: "von der KI eingeordnet", quelle: "ki" }), hand = alt({ wert: "2024-04-30", sicher: true, grund: "von dir korrigiert (vorher „–“)", quelle: "du" });
  soll("im Index keine Frist, auch wenn sie noch gemerkt ist", steckbrief(ki, "2024-04-01").frist === undefined && steckbrief(ki, "2024-04-01").sicherheit.frist === undefined); soll("selbst eingetragen geht mit", steckbrief(hand, "2024-04-01").frist === "2024-04-30");
  soll("Neu-Einordnen räumt sie weg, deine bleibt", !neuEinordnen(ki).felder.frist && neuEinordnen(hand).felder.frist?.wert === "2024-04-30");
  soll("Neu-Einordnen berichtigt ein altes Konto mit „BIC“", neuEinordnen({ ...w, konto: { wert: "DE12999999997000000456BIC", sicher: true, grund: "x", quelle: "regel" } }).konto?.wert === "7000000456"); }
soll("Vorgang von dir: auch als sicherheit.vorgang", steckbrief({ ...d, vorgang: "Umzug", vorgangVon: "du" }, "2026-12-24").sicherheit.vorgang === "von dir");
const A = await L("src/ablage.ts").catch(() => null); soll("Zählung des Ablegens ist da", !!A);
if (A) {
  const p = ["a", "b", "c", "d", "e", "f"], b = A.ablageBeginnen([...p.map((x) => ({ pfad: x, ziel: "1", stand: "angenommen" })), ...p.map((x) => ({ pfad: x, ziel: "2", stand: "abgelegt" }))], (i) => `Ziel ${i}`, 0);
  soll("läuft, solange ein Ziel aussteht", A.ablageLaeuft(b) && b.ziele[1].abgelegt === 6);
  let x = A.ablageMelden(b, [{ pfad: "a", ziel: "1", stand: "abgelegt" }], 1000); soll("dieselbe Meldung zählt nur einmal, fremde Ziele gar nicht", A.ablageMelden(x, [{ pfad: "a", ziel: "1", stand: "abgelegt" }, { pfad: "b", ziel: "3", stand: "abgelegt" }, { pfad: "b", ziel: "1", stand: "angenommen" }], 2000) === x);
  soll("noch keine Schätzung nach der ersten", A.ablageRest(x.ziele[0], 60000) === ""); x = A.ablageMelden(x, ["b", "c", "d"].map((q) => ({ pfad: q, ziel: "1", stand: "abgelegt" })), 181000);
  soll(`Rest aus dem Tempo (${A.ablageRest(x.ziele[0], 181000)})`, A.ablageRest(x.ziele[0], 181000) === "noch etwa 2 min");
  x = A.ablageMelden(x, [{ pfad: "e", ziel: "1", stand: "abgelegt" }, { pfad: "f", ziel: "1", stand: "fehler" }], 200000); soll(`am Ende frei, mit Ergebnis („${A.ablageErgebnis(x).text}“)`, !A.ablageLaeuft(x) && /Ziel 1 5 von 6 · Ziel 2 6\./.test(A.ablageErgebnis(x).text));
  soll("ist schon alles abgelegt, gibt es keine Anzeige", A.ablageBeginnen([{ pfad: "a", ziel: "1", stand: "abgelegt" }], String, 0) === null);
}
console.log(`Sprüche und Ablegen: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
