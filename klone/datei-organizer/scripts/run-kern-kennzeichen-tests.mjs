// HS4/Klaus 17.12.2026 (Foto 0.4.44, Werkstattrechnung): ein Kennzeichen ist kein Aktenzeichen und keine Person. Nur erfundene Beispiele.
//   node scripts/run-kern-kennzeichen-tests.mjs                         → grün
//   node scripts/run-kern-kennzeichen-tests.mjs --wurzel <alter Stand>  → Gegenprobe: muss ROT werden (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const G = args.includes("--wurzel");
const wurzel = G ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
const { erkenneNummern } = await import(pathToFileURL(`${wurzel}/lib/erkennen.ts`).href);
const { personZuordnen } = await import(pathToFileURL(`${wurzel}/lib/personen.ts`).href);
const { siebe, haushaltSetzen } = await import(pathToFileURL(`${wurzel}/lib/siebe.ts`).href);
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const nr = (t) => erkenneNummern(t);
const art = (t, a) => nr(t).filter((n) => n.art === a).map((n) => n.wert);

const werkstatt = "Autohaus Beispielstadt GmbH\nRechnung Nr. 2026-0815\nDatum: 12.11.2026\nKennzeichen: HH-C 1932\nInspektion\nGesamtbetrag 312,40 EUR";
soll("„Kennzeichen: HH-C 1932“ ist kein Aktenzeichen", art(werkstatt, "Aktenzeichen").length === 0 && art(werkstatt, "Kennzeichen").includes("HH-C 1932"), JSON.stringify(nr(werkstatt)));
soll("„Aktenzeichen: 4 O 77/26“ bleibt Aktenzeichen", art("Landgericht Beispielstadt\nAktenzeichen: 4 O 77/26", "Aktenzeichen")[0] === "4 O 77/26");
soll("„Unser Zeichen: AB-12/26“ und „Az.: 12 K 345/26“ sind Aktenzeichen", art("Unser Zeichen: AB-12/26", "Aktenzeichen")[0] === "AB-12/26" && art("Az.: 12 K 345/26", "Aktenzeichen")[0] === "12 K 345/26");
soll("„Wasserzeichen“/„Warenzeichen“ sind kein Feldwort", art("Papier mit Wasserzeichen ABC 1234 und Warenzeichen XY-99", "Aktenzeichen").length === 0, JSON.stringify(nr("Papier mit Wasserzeichen ABC 1234 und Warenzeichen XY-99")));
// Haushalt mit Fahrzeug, keine Person genannt → keine Person „Fahrzeug …“
const h = { name: "Familie Beispiel", personen: [{ vorname: "Tore", name: "Sandmoor", anrede: "Herr" }, { vorname: "Mara", name: "Testfeld", anrede: "Frau" }], fahrzeuge: ["HH-C 1932"] };
const p = personZuordnen(werkstatt, undefined, h);
soll("Haushalt mit Fahrzeug: keine Person „Fahrzeug HH-C 1932“", !p || !/^Fahrzeug /.test(p.wert), JSON.stringify(p));
haushaltSetzen(h);
const d = siebe({ pfad: "w.pdf", name: "w.pdf", art: "pdf", groesse: werkstatt.length, geaendert: 0, kopfText: werkstatt, volltext: werkstatt, felder: {}, stufe: 1 }, 5);
haushaltSetzen(null);
soll(`Siebe mit Haushalt: betrifft ohne „Fahrzeug …“ (${d.felder.betrifft?.wert}), Fahrzeug an der Datei (${d.fahrzeug})`, !/^Fahrzeug /.test(d.felder.betrifft?.wert || "") && d.fahrzeug === "HH-C 1932");

console.log(`Kern (Kennzeichen/Aktenzeichen): ${gruen} grün, ${rot} rot`);
if (G) { console.log(rot >= 2 ? "Gegenprobe: ROT wie erwartet" : "Gegenprobe NICHT rot"); process.exit(rot >= 2 ? 1 : 0); }
process.exit(rot ? 1 : 0);
