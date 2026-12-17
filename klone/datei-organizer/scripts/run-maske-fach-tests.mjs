// Fach- und Formularwörter bleiben lesbar, Personen und Nummern werden verdeckt (0.4.45, Klaus 17.12.2026: in Aufträgen an die KI standen
// ⟦NAME-n⟧ statt „Steuerklasse“, „Lohnsteuer“, „Kirchensteuer“, „Solidaritätszuschlag“ …). Erfundene Lohnsteuerbescheinigung und Entgeltabrechnung.
//   node scripts/run-maske-fach-tests.mjs                       → grün
//   node scripts/run-maske-fach-tests.mjs --wurzel <alter Stand> → Gegenprobe mit lib/ eines alten Stands (0.4.44): muss ROT werden (exit 0, wenn rot)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const gegenprobe = args.includes("--wurzel");
const { auftragMaskierenBreit } = await import(pathToFileURL(`${wurzel}/lib/maske-breit.ts`).href);
const welt = {};
new Function("window", "self", "globalThis", readFileSync(`${wurzel}/src/public/vendor/maske/25_pseudonym.js`, "utf8"))(welt, welt, welt);
const p = welt.SbkimPseudonym || globalThis.SbkimPseudonym;

let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const wort = (t, w) => new RegExp(`(?<![\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u").test(t);

const STUECKE = [
  { kennung: "D01", text: "Ausdruck der elektronischen Lohnsteuerbescheinigung für 2023\nWerbetechnik Sonnenschein GmbH, Industriestraße 4, 12345 Beispielstadt\nHerrn Jonas Feldmark\nAhornweg 7\n54321 Probehausen\nDauer des Dienstverhältnisses 01.01.-31.12.\nSteuerklasse Faktor\nKinderfreibeträge 1,0\nKirchensteuermerkmale rk\nBruttoarbeitslohn einschl. Sachbezüge 38.400,00\nEinbehaltene Lohnsteuer 4.812,00\nEinbehaltener Solidaritätszuschlag 0,00\nEinbehaltene Kirchensteuer des Arbeitnehmers 385,00\nArbeitslohn Steuerklasse\nArbeitgeberanteil zur Rentenversicherung 3.571,20\nFinanzamt Beispielstadt Mitte\nIdentifikationsnummer 12 345 678 901" },
  { kennung: "D02", text: "Kunstwerk Werbetechnik GmbH\nEntgeltabrechnung November 2026\nHerrn Jonas Feldmark\nPersonalnummer 0815\nGesamtbrutto 3.210,00\nSteuerrechtliche Abzüge Lohnsteuer 312,00\nSozialversicherung Arbeitnehmer 588,10\nAuszahlungsbetrag 2.309,90\nMit freundlichen Grüßen Greta Holmquist, Personalabteilung" },
];
const LESBAR = ["Steuerklasse", "Kinderfreibeträge", "Lohnsteuer", "Kirchensteuer", "Arbeitslohn", "Solidaritätszuschlag", "Einbehaltene Lohnsteuer", "Arbeitgeberanteil zur Rentenversicherung", "Entgeltabrechnung", "Gesamtbrutto", "Sozialversicherung", "Werbetechnik Sonnenschein GmbH", "Kunstwerk Werbetechnik GmbH"];
const GEHEIM = ["Jonas", "Feldmark", "Ahornweg 7", "Industriestraße 4", "12 345 678 901", "Greta Holmquist", "Holmquist"];

const r = auftragMaskierenBreit(p, STUECKE, { verdecken: [], bleibt: [] }, {});
const alles = r.stuecke.map((s) => s.fassung || "").join("\n");
for (const w of LESBAR) soll(`lesbar: „${w}“`, wort(alles, w));
const durch = GEHEIM.filter((g) => wort(alles, g));
soll(`verdeckt: Name, Anschrift, Steuer-ID, Grußname (${GEHEIM.length})`, durch.length === 0, `durch: ${durch.join(", ")}`);
const namen = Object.entries(r.map).filter(([k]) => k.startsWith("⟦NAME")).map(([, v]) => v);
soll(`Platzhalter ⟦NAME-n⟧ nur für Personen (${namen.join(" | ")})`, namen.every((n) => /Jonas Feldmark|Greta Holmquist|Feldmark|Holmquist|Jonas|Greta/.test(n)));

console.log(`Maske Fachwörter${gegenprobe ? " (Gegenprobe alter Stand)" : ""}: ${gruen} grün, ${rot} rot`);
if (gegenprobe) { if (!rot) { console.error("✗ Gegenprobe blieb grün"); process.exit(1); } console.log(`🟢 Gegenprobe wie erwartet ROT (${rot})`); process.exit(0); }
process.exit(rot ? 1 : 0);
