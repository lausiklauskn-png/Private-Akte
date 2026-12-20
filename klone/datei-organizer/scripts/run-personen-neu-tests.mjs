// 2.28.131 / 0.4.47 (HS5/Klaus 20.12.2026): Personen werden in der Akte nachgetragen (Name, Anschrift, Konto, SV-/Personalnummer …). Neu einordnen rechnet
// offene und automatisch gesetzte Felder neu; Bestätigtes und Stift bleiben – ordnet die Akte aber über eine Nummer sicher eine ANDERE Person zu, oder
// weicht eine Nummer nur um einen Zahlendreher von der eines bestätigten Dokuments ab, steht das Feld „bitte prüfen“ mit beiden Werten (nie still
// überschrieben). Alles erfunden.
//   node scripts/run-personen-neu-tests.mjs                → grün
//   node scripts/run-personen-neu-tests.mjs --wurzel <alt> → Gegenprobe (Stand vor 2.28.131): muss ROT werden
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const S = await import(pathToFileURL(`${wurzel}/lib/siebe.ts`).href);
const ICH = await import(pathToFileURL(`${wurzel}/lib/ich.ts`).href);
const V = await import(pathToFileURL(`${wurzel}/lib/vorbild.ts`).href);
const I = await import(pathToFileURL(`${wurzel}/lib/index-format.ts`).href);
const E = await import(pathToFileURL(`${wurzel}/lib/erkennen.ts`).href);
let gruen = 0, rot = 0;
const soll = (t, b, mehr = "") => { if (b) { gruen++; console.log(`🟢 ${t}`); } else { rot++; console.log(`🔴 ${t}${mehr ? ` – ${mehr}` : ""}`); } };
const zeig = (w) => (w ? `${w.wert}${w.sicher ? "" : "?"} (${(w.grund || "").slice(0, 90)})` : "–");
const sieb = (name, text) => S.siebe({ pfad: name, name, art: "pdf", groesse: text.length, geaendert: 0, kopfText: text.slice(0, 1500), volltext: text, felder: {}, stufe: 1 }, 5);
const BRIEF = (nr) => `Beispiel BKK · Postfach 1 · 01234 Probstadt\nFamilie Probe\nLindenweg 4\n12345 Beispielstadt\n\nIhre Versicherung – Mitgliedsnummer ${nr}\nSehr geehrte Damen und Herren,\nanbei Ihre Bescheinigung.`;

// ---------- 1) Akte ordnet über eine Nummer sicher eine andere Person zu ----------
const akte = (name, treffer = ["nummer"], sicher = true) => () => ({ id: "p1", name, treffer, sicher });
ICH.personAbgleichSetzen(null);
const d0 = sieb("bkk.pdf", BRIEF("A123456789"));
const best = { ...d0, felder: { ...d0.felder, betrifft: { wert: "Ole Probe", sicher: true, quelle: "du", grund: "von dir bestätigt" } }, bestaetigt: { ...(d0.bestaetigt || {}), betrifft: true } };
ICH.personAbgleichSetzen(akte("Mara Probe"));
{ const n = S.neuEinordnen(best), b = n.felder.betrifft;
  soll("bestätigte Person bleibt im Wert („Ole Probe“), steht aber auf „bitte prüfen“ mit beiden Namen", b?.wert === "Ole Probe" && /^bitte prüfen/.test(b.grund || "") && /Mara Probe/.test(b.grund || "") && /Ole Probe/.test(b.grund || ""), zeig(b));
  soll("die Bestätigung des Felds fällt weg (geht nicht still als „von dir“ in die Akte)", !n.bestaetigt?.betrifft, JSON.stringify(n.bestaetigt));
  const ix = I.steckbrief(n); soll("Index sagt „bitte prüfen“ für die Person", ix.sicherheit?.betrifft === "bitte prüfen", JSON.stringify(ix.sicherheit));
}
{ const hand = { ...best, felder: { ...best.felder, betrifft: { wert: "Ole Probe", sicher: true, quelle: "du", grund: "von dir korrigiert (vorher „Mara“)" } } };
  const b = S.neuEinordnen(hand).felder.betrifft;
  soll("auch ein per Stift gesetzter Name wird nie still ersetzt – „bitte prüfen“ mit beiden", b?.wert === "Ole Probe" && /^bitte prüfen/.test(b.grund || ""), zeig(b));
}
ICH.personAbgleichSetzen(akte("Mara Probe", ["name"]));
{ const b = S.neuEinordnen(best).felder.betrifft;
  soll("ohne Nummer (nur Name) kein Widerspruch: die bestätigte Person bleibt bestätigt", b?.wert === "Ole Probe" && !/^bitte prüfen/.test(b.grund || ""), zeig(b));
}
ICH.personAbgleichSetzen(akte("Ole Probe"));
{ const b = S.neuEinordnen(best).felder.betrifft;
  soll("Akte sagt dieselbe Person: nichts zu prüfen", b?.wert === "Ole Probe" && !/^bitte prüfen/.test(b.grund || ""), zeig(b));
}
ICH.personAbgleichSetzen(akte("Mara Probe"));
{ const offen = { ...d0, felder: { ...d0.felder, betrifft: { wert: "unbekannt", sicher: false, quelle: "regel", grund: "keine Anrede" } } };
  const b = S.neuEinordnen(offen).felder.betrifft;
  soll("offenes Feld wird mit der Akte neu berechnet → „Mara Probe“ sicher", b?.wert === "Mara Probe" && b.sicher, zeig(b));
}
ICH.personAbgleichSetzen(null);

// ---------- 2) Zahlendreher gegenüber einem bestätigten Dokument ----------
const LOHN = (nr) => `Probhandel KG · Industriestraße 9 · 01234 Probstadt\nEntgeltabrechnung März 2025\nPersonalnummer: ${nr}\nAuszahlung 1.000,00 EUR`;
const mk = (name, nr, person, bestaetigt) => { const d = sieb(name, LOHN(nr)); d.felder.nummern = E.erkenneNummern(LOHN(nr));
  if (person) d.felder.betrifft = bestaetigt ? { wert: person, sicher: true, quelle: "du", grund: "von dir bestätigt" } : { wert: person, sicher: true, quelle: "regel", grund: "Anschriftfeld" };
  if (bestaetigt) d.bestaetigt = { ...(d.bestaetigt || {}), betrifft: true }; return d; };
const A = mk("a.pdf", "4711023", "Ole Probe", true), B = mk("b.pdf", "4711032", "Mara Probe", false), C = mk("c.pdf", "4719932", "Mara Probe", false), D = mk("d.pdf", "4711023", undefined, false);
const L = V.vorbildAbgleich([A, B, C, D], { bestaetigt: (d, f) => !!d.bestaetigt?.[f] }).dateien;
soll("Personalnummer …1032 statt …1023 (vertauscht) bei anderer Person → „bitte prüfen: … Zahlendreher?“, Wert bleibt", L[1].felder.betrifft?.wert === "Mara Probe" && /Zahlendreher/.test(L[1].felder.betrifft?.grund || "") && !L[1].felder.betrifft.sicher, zeig(L[1].felder.betrifft));
soll("zwei Ziffern anders (kein Dreher) → kein Hinweis", !/Zahlendreher/.test(L[2].felder.betrifft?.grund || ""), zeig(L[2].felder.betrifft));
soll("gleiche Nummer → Vorbild wie bisher (Ole Probe)", L[3].felder.betrifft?.wert === "Ole Probe", zeig(L[3].felder.betrifft));
soll("zahlendreher(): Vertauschung, eine Ziffer, nicht bei zwei Stellen, nicht bei kurzen Nummern",
  !!V.zahlendreher && V.zahlendreher("4711023", "4711032") && V.zahlendreher("4711023", "4711024") && !V.zahlendreher("4711023", "4711999") && !V.zahlendreher("1234", "1243"));
const L2 = V.vorbildAbgleich(L, { bestaetigt: (d, f) => !!d.bestaetigt?.[f] }).dateien;
soll("kommt zur Ruhe (zweiter Abgleich ändert nichts)", JSON.stringify(L2.map((d) => d.felder.betrifft)) === JSON.stringify(L.map((d) => d.felder.betrifft)));

console.log(`\nPersonen neu einordnen (2.28.131): ${gruen} grün, ${rot} rot`);
process.exit(rot ? 1 : 0);
