// 2.28.131 / 0.4.47 (HS5/Klaus 20.12.2026, Gerätefund Kontoauszüge): beim Kontoauszug ist die Bank der Absender (Kopf/Logo, sonst Fuß, sonst eindeutige
// Bankleitzahl der eigenen IBAN) – der Kontoinhaber nie; die Person ist der Kontoinhaber. Beträge mit Vorzeichen (nachgestelltes Minus, S/H, Soll/Haben,
// DR/CR) im ganzen Betrags-Leser; beim Kontoauszug nur die Kopfzahlen (alter/neuer Saldo, Summe Gutschriften/Belastungen) und der gedruckte Zeitraum –
// keine Einzelbuchungen. Alles erfunden.
//   node scripts/run-kontoauszug-tests.mjs                → grün
//   node scripts/run-kontoauszug-tests.mjs --wurzel <alt> → Gegenprobe (Stand vor 2.28.131): muss ROT werden
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const S = await import(pathToFileURL(`${wurzel}/lib/siebe.ts`).href);
const B = await import(pathToFileURL(`${wurzel}/lib/betraege.ts`).href);
const E = await import(pathToFileURL(`${wurzel}/lib/erkennen.ts`).href);
const I = await import(pathToFileURL(`${wurzel}/lib/index-format.ts`).href);
let gruen = 0, rot = 0;
const soll = (t, b, mehr = "") => { if (b) { gruen++; console.log(`🟢 ${t}`); } else { rot++; console.log(`🔴 ${t}${mehr ? ` – ${mehr}` : ""}`); } };
const sieb = (name, text) => S.siebe({ pfad: name, name, art: "pdf", groesse: text.length, geaendert: 0, kopfText: text.slice(0, 1500), volltext: text, felder: {}, stufe: 1 }, 5);
const zeig = (w) => (w ? `${w.wert}${w.sicher ? "" : "?"} (${(w.grund || "").slice(0, 60)})` : "–");
const roll = (d) => Object.fromEntries((d.betraege || []).map((b) => [b.rolle, b.cent]));

// gültige deutsche IBAN zu BLZ + Konto (Prüfziffer gerechnet) – Konto erfunden
function iban(blz, konto) {
  const bban = blz + konto.padStart(10, "0"), r = bban + "131400"; let rest = 0; for (const z of r) rest = (rest * 10 + Number(z)) % 97;
  const p = String(98 - rest).padStart(2, "0"), s = `DE${p}${bban}`; return s.replace(/(.{4})/g, "$1 ").trim();
}

// ---------- 1) Klaus' Fund: eigener Name oben (ohne Anrede) und als Kontoinhaber, Bank nur im Fuß ----------
const fund = `Klaus Probemann
Ahornweg 5
12345 Probestadt

Kontoauszug Nr. 12 vom 01.03.2026 bis 31.03.2026
IBAN DE00 0000 0000 0000 0000 00
Kontoinhaber: Klaus Probemann
Datum   Wert    Vorgang                               Soll         Haben
02.03.  02.03.  Lastschrift Stadtwerke Probestadt      125,00
05.03.  05.03.  Gutschrift Gehalt                                   2.100,00
18.03.  18.03.  Überweisung Beispiel-Markt GmbH        312,40
Alter Saldo                                          1.234,56 S
Summe Belastungen                                      437,40-
Summe Gutschriften                                   2.100,00 H
Neuer Saldo                                            428,04 H
Musterbank Probestadt eG · Bahnhofstraße 1 · 12345 Probestadt · BIC GENODEF1XXX`;
{ const d = sieb("Auszug Maerz.pdf", fund), f = d.felder;
  soll("Art Kontoauszug", f.schriftstueck?.wert === "Kontoauszug", zeig(f.schriftstueck));
  soll("Absender = Bank aus dem Fuß, sicher – nie der Kontoinhaber „Klaus Probemann“", f.absender?.wert === "Musterbank Probestadt eG" && f.absender.sicher, zeig(f.absender));
  soll("Person = Kontoinhaber, sicher", f.betrifft?.wert === "Klaus Probemann" && f.betrifft.sicher, zeig(f.betrifft));
  soll("Bereich Finanzen & Konten (wie bisher)", f.kategorie?.wert === "Finanzen & Konten", zeig(f.kategorie));
  const r = roll(d);
  soll("Kopfzahlen mit Rolle und Vorzeichen: alter Saldo −1.234,56 (S), Belastungen −437,40 (nachgestelltes Minus), Gutschriften +2.100,00 (H), neuer Saldo +428,04 (H)",
    r["saldo-alt"] === -123456 && r.belastungen === -43740 && r.gutschriften === 210000 && r["saldo-neu"] === 42804, JSON.stringify(r));
  soll("keine Einzelbuchungen als Beträge (nur die vier Kopf-/Summenzahlen)", (d.betraege || []).length === 4, JSON.stringify(r));
  soll("Hauptbetrag = neuer Saldo", f.betrag?.wert === "428,04 €", zeig(f.betrag));
  soll("Zeitraum wie gedruckt (01.03.–31.03.2026)", d.zeitraum?.von === "2026-03-01" && d.zeitraum?.bis === "2026-03-31", JSON.stringify(d.zeitraum));
  const ix = I.steckbrief ? I.steckbrief(d) : null;
  soll("Index: Zeitraum und Saldo-Rollen gehen mit (genau ein Hauptbetrag = neuer Saldo)", !!ix && ix.zeitraum?.von === "2026-03-01" && (ix.betraege || []).filter((b) => b.haupt).map((b) => b.rolle).join() === "saldo-neu", JSON.stringify(ix && { zeitraum: ix.zeitraum, betraege: ix.betraege }));
}

// ---------- 2) Anschriftfeld „Herrn …“, keine Bank im Text – Bank aus der eindeutigen BLZ der eigenen IBAN ----------
{ const t = `Herrn
Klaus Probemann
Ahornweg 5
12345 Probestadt

Kontoauszug 3/2026
IBAN ${iban("37050198", "4711000")}
Datum Wert Vorgang Betrag
03.03. 03.03. Lastschrift Telefon -39,99
Alter Kontostand 2940,95 EUR
Neuer Kontostand 2900,96 EUR`;
  const d = sieb("Auszug 3.pdf", t), f = d.felder;
  soll("ohne Banknamen: Bank aus der Bankleitzahl 370 501 98 (eindeutig), sicher", /Sparkasse KölnBonn/i.test(f.absender?.wert || "") && f.absender.sicher && /Bankleitzahl/.test(f.absender.grund || ""), zeig(f.absender));
  const r = roll(d);
  soll("vierstellig ohne Tausenderpunkt („2940,95“) ganz gelesen – vorher „940,95“", r["saldo-alt"] === 294095 && r["saldo-neu"] === 290096, JSON.stringify(r));
}

// ---------- 3) keine Bank, keine echte BLZ, Kontoinhaber oben: Absender bleibt offen (nie der Inhaber) ----------
{ const t = `Erika Probefrau\nLindenallee 2\n23456 Musterdorf\n\nKontoauszug Nr. 4\nKontoinhaber: Erika Probefrau\nIBAN DE00 0000 0000 0000 0000 00\n04.03. 04.03. Lastschrift Versicherung -46,00\nNeuer Saldo 1.000,00`;
  const f = sieb("Auszug 4.pdf", t).felder;
  soll("ohne Bank: Absender offen mit Grund „… ist der Kontoinhaber“ – nicht Erika Probefrau", (!f.absender?.wert || f.absender.wert === "unbekannt" || !f.absender.sicher) && f.absender?.wert !== "Erika Probefrau", zeig(f.absender));
  soll("Person = Kontoinhaber Erika Probefrau", f.betrifft?.wert === "Erika Probefrau" && f.betrifft.sicher, zeig(f.betrifft));
}

// ---------- 4) Bank im Kopf mit Resten der Zeile („Sparkasse … Kontoauszug 1/2026“) → sauberer Name; Gegenkonten in Buchungen zählen nie ----------
{ const t = `Sparkasse Probetal Kontoauszug 1/2026\nGirokonto 0012345678\nIBAN DE00 0000 0000 0000 0000 00\n02.01. 02.01. Dauerauftrag Bausparkasse Lindenhof AG -50,00\n28.01. 28.01. Gutschrift Volksbank Umbuchung +200,00\nSaldo alt 1.822,10 Saldo neu 1.972,10`;
  const d = sieb("Scan_0003.pdf", t), f = d.felder;
  soll("Bank im Kopf: „Sparkasse Probetal“ (ohne „Kontoauszug 1/2026“), nicht die Bausparkasse/Volksbank aus den Buchungen", f.absender?.wert === "Sparkasse Probetal" && f.absender.sicher, zeig(f.absender));
  const r = roll(d);
  soll("„Saldo alt … Saldo neu …“ in einer Zeile: beide Rollen", r["saldo-alt"] === 182210 && r["saldo-neu"] === 197210, JSON.stringify(r));
}

// ---------- 5) Vorzeichen im ganzen Betrags-Leser (Rechnung/Gutschrift, nicht nur Auszüge) ----------
{ const t = `Beispiel Versand GmbH\nGutschrift Nr. 4711\nRücksendung Jacke\nGesamtbetrag                 59,90-\nDer Betrag wird Ihrem Konto gutgeschrieben.`;
  const d = sieb("Gutschrift.pdf", t);
  soll("Gutschrift „Gesamtbetrag 59,90-“ (nachgestelltes Minus) → Betrag −59,90 €", d.felder.betrag?.wert === "-59,90 €", zeig(d.felder.betrag));
  soll("Rolle „zu zahlen“ mit −5.990 Cent", roll(d)["zu-zahlen"] === -5990, JSON.stringify(roll(d)));
  const z = (s) => B.betraegeLesen(s)[0]?.cent;
  soll("„Rechnungsbetrag 120,00 S“ → −120,00 · „Rechnungsbetrag 120,00 H“ → +120,00", z("Rechnungsbetrag 120,00 S") === -12000 && z("Rechnungsbetrag 120,00 H") === 12000, `${z("Rechnungsbetrag 120,00 S")} / ${z("Rechnungsbetrag 120,00 H")}`);
  soll("„Endbetrag 80,00 DR“ → −80,00 · „Endbetrag 80,00 CR“ → +80,00 · „Endbetrag 80,00 Soll“ → −80,00", z("Endbetrag 80,00 DR") === -8000 && z("Endbetrag 80,00 CR") === 8000 && z("Endbetrag 80,00 Soll") === -8000, `${z("Endbetrag 80,00 DR")} / ${z("Endbetrag 80,00 CR")} / ${z("Endbetrag 80,00 Soll")}`);
  soll("„Gesamtbetrag 2026 550,00 EUR“ (Jahr davor) → 550,00, nicht „026.550,00“", E.erkenneBetrag("Mitglied seit 2001\nGesamtbeitrag 2026 550,00 EUR")?.wert === "550,00 €", zeig(E.erkenneBetrag("Mitglied seit 2001\nGesamtbeitrag 2026 550,00 EUR")));
  const rg = sieb("Rechnung.pdf", `Beispiel Handwerk GmbH\nRechnung Nr. 88\nNetto 100,00\nMwSt 19,00\nRechnungsbetrag 119,00 EUR`);
  soll("Rechnung ohne Zeichen bleibt positiv (119,00 €, Rolle zu zahlen)", rg.felder.betrag?.wert === "119,00 €" && roll(rg)["zu-zahlen"] === 11900, zeig(rg.felder.betrag));
}

// ---------- 6) Neu einordnen: früher BESTÄTIGTER Kontoinhaber als Absender wird ersetzt; von Hand Geändertes bleibt ----------
if (S.neuEinordnen) {
  const d = sieb("Auszug Maerz.pdf", fund);
  const alt = { ...d, felder: { ...d.felder, absender: { wert: "Klaus Probemann", sicher: true, quelle: "ki", grund: "KI-Plan" } }, bestaetigt: { absender: true } };
  const n = S.neuEinordnen(alt);
  soll("neu einordnen: bestätigter Kontoinhaber als Absender → Bank, Hinweis „neu eingeordnet“", n.felder.absender?.wert === "Musterbank Probestadt eG" && (n.neuEingeordnet || []).some((x) => x.feld === "absender"), zeig(n.felder.absender));
  const hand = { ...d, felder: { ...d.felder, absender: { wert: "Klaus Probemann", sicher: true, quelle: "du", grund: "von dir korrigiert" } } };
  soll("von Hand Geändertes bleibt (Stift)", S.neuEinordnen(hand).felder.absender?.wert === "Klaus Probemann");
  soll("KERN_STAND erhöht (die App ordnet einmal neu ein)", S.KERN_STAND && S.KERN_STAND >= "2.28.131", S.KERN_STAND);
}

// ---------- 7) HS5-Präzisierung: wer überschreibt den Bank-Absender? Vorbild-Kette und KI-Plan ----------
let V = null; try { V = await import(pathToFileURL(`${wurzel}/lib/vorbild.ts`).href); } catch { /* alter Stand */ }
let K = null; try { K = await import(pathToFileURL(`${wurzel}/lib/konto.ts`).href); } catch { /* alter Stand: keine konto.ts */ }
const KS = await import(pathToFileURL(`${wurzel}/lib/ki-sortieren.ts`).href);
{ const IB = iban("99999999", "5550001"); // gültige Prüfziffer, BLZ in keinem Verzeichnis → keine Bank aus der BLZ
  const ausz = (nr, kopfBank) => `${kopfBank ? `${kopfBank}\n` : ""}Klaus Probemann\nAhornweg 5\n12345 Probestadt\n\nKontoauszug Nr. ${nr}\nKontoinhaber: Klaus Probemann\nIBAN ${IB}\n0${nr}.04. 0${nr}.04. Lastschrift Stadtwerke -50,00\nNeuer Saldo 1.000,00`;
  const a = sieb("Auszug A.pdf", ausz(1, "Probebank Musterstadt eG"));
  // so war es bei Klaus: der erste Auszug wurde (per KI) mit dem Kontoinhaber als Absender bestätigt
  const A = { ...a, felder: { ...a.felder, absender: { wert: "Klaus Probemann", sicher: true, quelle: "ki", grund: "von der KI eingeordnet" } }, bestaetigt: { absender: true } };
  const B = sieb("Auszug B.pdf", ausz(2)), C = sieb("Auszug C.pdf", ausz(3));
  const liste = V ? V.vorbildAbgleich([A, B, C]).dateien : [A, B, C];
  const b = liste[1].felder.absender, c = liste[2].felder.absender;
  soll("Vorbild-Kette: ein mit dem Kontoinhaber bestätigter Auszug gibt „Klaus Probemann“ NICHT als Absender an andere Auszüge desselben Kontos weiter", b?.wert !== "Klaus Probemann" && c?.wert !== "Klaus Probemann", `${zeig(b)} / ${zeig(c)}`);
  // ein sicher „im Kopf“ erkannter Inhaber-Absender (alter Stand: „Briefkopf oben“) ist ebenfalls kein Vorbild
  const Aregel = { ...a, felder: { ...a.felder, absender: { wert: "Klaus Probemann", sicher: true, quelle: "regel", grund: "Briefkopf oben" } } };
  const l2 = V ? V.vorbildAbgleich([Aregel, sieb("Auszug D.pdf", ausz(4))]).dateien : [];
  soll("Vorbild-Kette: auch ein sicher im Kopf erkannter Inhaber-Absender ist kein Vorbild", !!V && l2[1]?.felder.absender?.wert !== "Klaus Probemann", zeig(l2[1]?.felder.absender));
  // KI-Plan nennt den Kontoinhaber als Absender → die Bank aus dem Text gilt (sonst nichts übernommen)
  const k1 = K?.absenderFuerKontoauszug?.("Klaus Probemann", ausz(1, "Probebank Musterstadt eG"), "Kontoauszug");
  const k2 = K?.absenderFuerKontoauszug?.("Klaus Probemann", ausz(2), "Kontoauszug");
  const k3 = K?.absenderFuerKontoauszug?.("Probebank Musterstadt eG", ausz(1, "Probebank Musterstadt eG"), "Kontoauszug");
  soll("KI-Plan: „Klaus Probemann“ als Absender → Bank aus dem Text; ohne Bank nicht übernommen; eine Bank bleibt", k1?.wert === "Probebank Musterstadt eG" && k2 === null && k3 === undefined, `${JSON.stringify(k1)} / ${JSON.stringify(k2)} / ${JSON.stringify(k3)}`);
  const auftrag = KS.sortierAuftrag ? KS.sortierAuftrag([{ kennung: "D01", text: "Kontoauszug" }]) : "";
  soll("KI-Auftrag sagt: beim Kontoauszug die Bank, nie der Kontoinhaber", /Kontoauszug die Bank, nie der Kontoinhaber/.test(typeof auftrag === "string" ? auftrag : JSON.stringify(auftrag)));
}

console.log(`\nKontoauszug (2.28.131): ${gruen} grün, ${rot} rot`);
process.exit(rot ? 1 : 0);
