// Lecktest der Maske im Organizer (Strang A1, 10.12.2026): erfundene Briefe, alle drei Wege, die Text an eine KI geben
// („Mit großer KI sortieren“, Pseudonymisierer = auftragMaskierenBreit; Co-Pilot = organizerTor). Maske byte-gleich aus der
// Familienakte (lib/maske/, Pin), dazu die breite Ergänzung des Organizers (lib/maske-breit.ts).
//   node scripts/run-maske-leck-tests.mjs                   → alles grün
//   node scripts/run-maske-leck-tests.mjs --ohne-breit      → Gegenprobe: nur die enge Maske der Akte – muss ROT werden (exit 0, wenn rot)
//   node scripts/run-maske-leck-tests.mjs --alt <ordner>    → Gegenprobe: alte Maske (maske.ts, ki-auftrag.ts, namensmuster.ts aus
//                                                             0.4.40) – verdeckt weniger, muss ROT werden (exit 0, wenn rot)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { auftragMaskieren, kennung } from "../lib/pseudo/auftrag.ts";
import { auftragMaskierenBreit } from "../lib/maske-breit.ts";
import { organizerTor } from "../src/ki-organizer.ts";

const args = process.argv.slice(2);
const ohneBreit = args.includes("--ohne-breit");
const alt = args.includes("--alt") ? resolve(args[args.indexOf("--alt") + 1]) : null;
const gegenprobe = ohneBreit || !!alt;
const { maskieren } = await import(alt ? `${alt}/maske.ts` : "../lib/maske/maske.ts");

const welt = {};
new Function("window", "self", "globalThis", readFileSync("src/public/vendor/maske/25_pseudonym.js", "utf8"))(welt, welt, welt);
const p = welt.SbkimPseudonym || globalThis.SbkimPseudonym;
if (!p) { console.error("Modul 25 hat sich nicht angemeldet"); process.exit(1); }

let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };

// Erfundene Briefe (keine echten Personen, Straßen, Nummern).
const BRIEFE = [
  "Hausverwaltung Pustelblume GmbH · Werkstraße 1\nSehr geehrte Frau Mara Testfeld,\nIhre Wohnung Lindenweg 12, 12345 Musterstadt: Nachzahlung 412,50 € bis 31.12.2026.\nMit freundlichen Grüßen Ole Brink, Hausverwaltung Brink",
  "Nutzungsvereinbarung zwischen Ole Brink und Mara Testfeld über den Stellplatz.\nKundennummer: KD-2024-118833.",
  "Rechnung der Stadtwerke Nordheim GmbH\nAn: Ilva Sandmoor, Birkenweg 3, 24103 Beispielstadt\nBetrag 88,10 € fällig am 15.01.2027.",
  "Stadtwerke Nordheim · Werkstraße 1\nFamilie Ilka Wendhaus\nAm Mühlenweg 3b\nIhr Abschlag ändert sich.",
  "Schirmchen Versicherung GmbH\nGespräch mit Tore Wiek am 03.11.2026 wegen des Schadens. Rückruf 0170 1234567.",
  // 0.4.52: die Maske der Akte @ e86aa65 fängt die fünf Briefe oben allein – hier zählt die Ergänzung des Organizers
  "Hausliste\nName;Vorname;Telefon\nBrinkholm;Jula;223344\n\nSehr geehrte Frau Jula Brinkholm-Quendel,\nQuendel zahlt morgen, Rückruf (0171) 2345678.",
  // 0.4.55: ab Maske @ FA dba6a8cd verdeckt sie auch Brief 6 allein. Namen ohne Anrede mitten im Satz meldet sie mit Absicht nur als „möglich“ – die verdeckt die Ergänzung.
  "Den Schlüssel hat Runa Torfstich abgeholt. Laut Runa Torfstich ist alles erledigt.\nDas Büro liegt am Rathaus-Platz 5 seit Mai.",
];
const GEHEIM = ["Mara", "Testfeld", "Ole Brink", "Brink", "Lindenweg 12", "KD-2024-118833", "Ilva", "Sandmoor", "Birkenweg 3", "Ilka", "Wendhaus", "Mühlenweg 3b", "Tore Wiek", "0170 1234567", "Brinkholm", "Jula", "223344", "Quendel", "2345678", "Runa", "Torfstich", "Rathaus-Platz 5"];
const LESBAR = ["Stadtwerke Nordheim GmbH", "Schirmchen Versicherung GmbH", "412,50 €", "31.12.2026", "88,10 €", "15.01.2027", "Nutzungsvereinbarung", "Abschlag"];
const noch = (t) => GEHEIM.filter((g) => new RegExp(`(?<![\\p{L}\\p{N}])${g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u").test(t));

// 1) Maske allein (die Bausteine der Familienakte): neue Lücken der Akte geschlossen – die alte Maske verdeckt hier weniger.
{
  const r = maskieren(p, "Passt der 10.12.? Rückruf 0170 1234567. Oder +49 30 1234567!", { personen: [], stellen: [] });
  soll("Maske: Rufnummer ohne Stichwort am Satzende wird verdeckt (Familienakte, 01.12.2026)", !r.text.includes("1234567") && r.text.includes("10.12."), r.text);
  const f = maskieren(p, "Stadtwerke Nordheim GmbH · Werkstraße 1\nFamilie Ilka Wendhaus\nBirkenweg 3", { personen: [], stellen: [] });
  soll("Maske: Anschrift „Familie Vorname Nachname“ verdeckt, Firma mit Rechtsform lesbar (Familienakte 2.28.115)", !/Ilka|Wendhaus/.test(f.text) && f.text.includes("Stadtwerke Nordheim GmbH"), f.text.replace(/\n/g, " / "));
}

// 2) „Mit großer KI sortieren“ / Pseudonymisierer: alle Briefe in einem Auftrag.
if (!alt) {
  const stuecke = BRIEFE.map((text, i) => ({ kennung: kennung(i), pfad: `Brief ${i}.txt`, art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }));
  const weg = ohneBreit ? auftragMaskieren : auftragMaskierenBreit;
  const r = weg(p, stuecke, { verdecken: [], bleibt: [] });
  for (const s of r.stuecke) soll(`Auftrag ${s.kennung}: kein Name, keine Anschrift, keine Nummer im Klartext`, noch(s.fassung).length === 0, `noch: ${noch(s.fassung).join(", ")}`);
  const alles = r.stuecke.map((s) => s.fassung).join("\n");
  const weg2 = LESBAR.filter((x) => !alles.includes(x));
  soll("Auftrag: Firmen mit Rechtsform, Beträge, Daten, Sachwörter bleiben lesbar", weg2.length === 0, `verdeckt: ${weg2.join(", ")}`);
  const tok = Object.keys(r.map).find((k) => r.map[k] === "Mara Testfeld");
  soll("Auftrag: gleiche Person, gleicher Platzhalter in Brief 1 und 2", !!tok && r.stuecke[0].fassung.includes(tok) && r.stuecke[1].fassung.includes(tok), String(tok));

  // 3) Co-Pilot (organizerTor) – je Text.
  const tor = ohneBreit ? null : organizerTor(p, []);
  for (const [i, text] of BRIEFE.entries()) {
    const v = tor ? tor.verdecken(text, {}) : (() => { const x = maskieren(p, text, { personen: [], stellen: [] }); return { text: x.text }; })();
    soll(`Co-Pilot Brief ${i + 1}: kein Name, keine Anschrift, keine Nummer im Klartext`, noch(v.text).length === 0, `noch: ${noch(v.text).join(", ")}`);
  }
}

console.log(`Maske-Lecktest${gegenprobe ? ` (Gegenprobe ${ohneBreit ? "ohne breite Ergänzung" : "alte Maske"})` : ""}: ${gruen} grün, ${rot} rot`);
if (gegenprobe) {
  if (rot === 0) { console.error("✗ Gegenprobe blieb grün – der Lecktest sieht den Unterschied nicht"); process.exit(1); }
  console.log(`🟢 Gegenprobe wie erwartet ROT (${rot})`);
  process.exit(0);
}
process.exit(rot ? 1 : 0);
