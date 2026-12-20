// 2.28.125 (HS5/Klaus 18.12., für BookLedger): mehrere Beträge mit Rolle, Hauptbetrag je Art; `betrag` = Hauptbetrag; Index `betraege`; KI-Plan mit Rollen.
// Erfundene Daten.
//   node scripts/run-betraege-tests.mjs                        → grün
//   node scripts/run-betraege-tests.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const S = await import(pathToFileURL(`${wurzel}/lib/siebe.ts`).href);
const I = await import(pathToFileURL(`${wurzel}/lib/index-format.ts`).href);
const K = await import(pathToFileURL(`${wurzel}/lib/ki-sortieren.ts`).href);
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const mk = (name, text) => S.siebe({ pfad: name, name, art: "pdf", groesse: text.length, geaendert: 0, kopfText: text.slice(0, 1500), volltext: text, felder: {}, stufe: 1 }, 5);
const rollen = (d) => Object.fromEntries((d.betraege || []).map((b) => [b.rolle, b.cent]));
const ABR = `Muster Spedition GmbH · Hafenstraße 9 · 12345 Beispielstadt\nHerrn\nErik Beispiel\nAbrechnung der Brutto-Netto-Bezüge  November 2002
1000 Gehalt                         2.556,46 EUR\nGesamt-Brutto                       2.556,46 EUR\nLohnsteuer                            412,08 EUR
Aufgelaufene Jahreswerte   Netto-Verdienst                       1.692,54 EUR\nGesamt-Brutto 8.904,12 EUR   Netto-Bezüge / Netto-Abzüge
Auszahlung ** 5.703,73 EUR   Mehraufwendung für Verpflegung        107,31 EUR\nSumme Netto Be-/Abzüge                 107,31 EUR
Auszahlung   3.520,21 DM          Auszahlung   1.799,85 EUR`;
const g = mk("gehalt.pdf", ABR), rg = rollen(g);
soll(`Gehalt: Auszahlung 1.799,85 (Haupt), Brutto 2.556,46, Netto 1.692,54, Verpflegung 107,31 – keine Jahreswerte, keine DM (${JSON.stringify(rg)})`, rg.auszahlung === 179985 && rg.brutto === 255646 && rg.netto === 169254 && rg.verpflegung === 10731);
soll(`Gehalt: betrag = Hauptbetrag (${g.felder.betrag?.wert})`, g.felder.betrag?.wert === "1.799,85 €");
const r = mk("rechnung.pdf", "Muster Versand GmbH\nRechnung Nr. 4711\nDatum: 03.11.2026\nNettobetrag 100,00 €\nMwSt 19 % 19,00 €\nRetoure Artikel 3 -10,00 €\nRechnungsbetrag 109,00 €"), rr = rollen(r);
soll(`Rechnung: Zu zahlen 109,00 (Haupt), Netto, MwSt, Retoure (${JSON.stringify(rr)}; betrag ${r.felder.betrag?.wert})`, rr["zu-zahlen"] === 10900 && rr.netto === 10000 && rr.mwst === 1900 && rr.retoure === -1000 && r.felder.betrag?.wert === "109,00 €"); // 2.28.131: „-10,00“ ist gedruckt negativ
const b = mk("bescheid.pdf", "Finanzamt Beispielstadt\nBescheid für 2024 über Einkommensteuer\nDatum: 02.05.2025\nfestgesetzt 3.200,00 €\nab: bereits gezahlt 3.650,00 €\nErstattung 450,00 €");
soll(`Bescheid: Erstattung 450,00 (${JSON.stringify(rollen(b))}; betrag ${b.felder.betrag?.wert})`, rollen(b).erstattung === 45000);
const k = mk("konto.pdf", "Musterbank eG\nKontoauszug Nr. 3/2026\n12.03. 12.03. Auszahlung Geldautomat 200,00\n15.03. 15.03. Gutschrift Erstattung 45,00\nNeuer Saldo 1.234,56 €");
soll(`Kontoauszug: Buchungszeilen tragen keine Rolle (${JSON.stringify(rollen(k))})`, !rollen(k).auszahlung && !rollen(k).erstattung);
const st = I.steckbrief ? I.steckbrief(g, "2026-12-18") : null;
soll(`Index: betraege mit festen Kennwörtern, Cent, Quelle, sicher, genau einer haupt: true (${JSON.stringify(st?.betraege || null).slice(0, 120)})`, Array.isArray(st?.betraege) && st.betraege.some((x) => x.rolle === "auszahlung" && x.cent === 179985 && x.quelle === "regel" && x.sicher === true && x.haupt === true) && st.betraege.filter((x) => x.haupt).length === 1 && st.betrag === "1.799,85 €");
const auftrag = K.sortierAuftrag ? JSON.stringify(K.sortierAuftrag([{ kennung: "D01", text: "x" }], {}) ) : "";
soll(`KI-Auftrag verlangt betraege mit Rollen`, /betraege/.test(auftrag) && /auszahlung/.test(auftrag) && /zu-zahlen/.test(auftrag));
const plan = K.planPruefen ? K.planPruefen('{"plan":[{"kennung":"D01","bereich":"Rente, Arbeit & Sozialversicherung","betraege":[{"rolle":"Auszahlung","betrag":"1.799,85"},{"rolle":"Quatsch","betrag":"1,00"}]}]}', ["D01"], ["Rente, Arbeit & Sozialversicherung"]) : null;
const e = plan?.eintraege?.[0] || plan?.plan?.[0];
soll(`KI-Plan: Rolle „Auszahlung“ → Kennwort „auszahlung“, unbekannte Rolle weggelassen (${JSON.stringify(e?.betraege)})`, Array.isArray(e?.betraege) && e.betraege.length === 1 && e.betraege[0].rolle === "auszahlung" && e.betraege[0].betrag === "1799,85");
console.log(`\nBeträge: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
