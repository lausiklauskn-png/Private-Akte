// Fremde Platzhalter in Dokumenten (0.4.51, HS5 22.12.2026, Datenschutz) – alle Wege, die Text an eine KI geben. Nur erfundene Daten.
//   node scripts/run-maske-fremd-tests.mjs                     → grün
//   node scripts/run-maske-fremd-tests.mjs --wurzel <alt>      → Gegenprobe gegen 0.4.50 9a79408: ROT (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, "..");
const laden = (p) => import(pathToFileURL(`${W}/${p}`).href);
const { auftragMaskierenBreit } = await laden("lib/maske-breit.ts"), { organizerTor } = await laden("src/ki-organizer.ts"), { firmenSchuetzen } = await laden("lib/ki-sortieren.ts");
const w = {}; new Function("window", "self", "globalThis", readFileSync(`${W}/src/public/vendor/maske/25_pseudonym.js`, "utf8"))(w, w, w); const p = w.SbkimPseudonym || globalThis.SbkimPseudonym;
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${m ? ` – ${m}` : ""}`); } };
const BRIEF = "Sehr geehrte Frau Mara Testfeld,\nIBAN DE02 1203 0000 0000 2020 51, Rückruf 0170 1234567, Betrag 88,10 € bis 15.01.2027.\nMit freundlichen Grüßen Ole Brink";
const GEHEIM = ["Mara", "Testfeld", "DE02", "2020 51", "0170 1234567", "Ole Brink"], noch = (t) => GEHEIM.filter((g) => t.includes(g));
const st = (text, k = "D01") => ({ kennung: k, pfad: k, art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false });
const FAELLE = { "drei Platzhalter": `⟦NAME-1⟧ ⟦NAME-2⟧ ⟦ORT-3⟧\n${BRIEF}`, "Kopfzeile": `⟦PSEUDONYMISIERT v1⟧\n${BRIEF}`, "Kopfzeile einer anderen Fassung": `  ⟦PSEUDONYMISIERT v9 fremd⟧ ${BRIEF}`, "Klartext in Klammern": BRIEF.replace("Mara Testfeld", "⟦Mara Testfeld⟧"), "offene Klammer": `⟦ ${BRIEF} ⟧`, "nachgemachte innere Marken": `⟦P1⟧ ⟦P2⟧ ⟦F9⟧ ${BRIEF}` };
for (const [n, t] of Object.entries(FAELLE)) {
  const a = auftragMaskierenBreit(p, [st(t)], { verdecken: [], bleibt: [] }).stuecke[0]; soll(`Auftrag, ${n}: nichts im Klartext, Betrag und Datum lesbar`, !noch(a.fassung).length && a.fassung.includes("88,10 €") && a.fassung.includes("15.01.2027"), noch(a.fassung).join(", "));
  const c = organizerTor(p, []).verdecken(t, {}); soll(`Co-Pilot, ${n}: nichts im Klartext`, !noch(c.text).length, noch(c.text).join(", "));
}
{ // zweite Datei im Auftrag: fremde Platzhalter dürfen nicht zu unseren Personen werden
  const r = auftragMaskierenBreit(p, [st(BRIEF), st("⟦NAME-1⟧ schreibt an ⟦NAME-2⟧ wegen ⟦NAME-3⟧.", "D02")], { verdecken: [], bleibt: [] }); soll("fremder ⟦NAME-1⟧ bekommt nicht den Namen aus einer anderen Datei", !Object.keys(r.map).some((k) => r.stuecke[1].fassung.includes(k)), r.stuecke[1].fassung); }
{ // Antworten an die KI: eigene Platzhalter bleiben, der Rest wird trotzdem verdeckt
  const vor = auftragMaskierenBreit(p, [st(BRIEF)], { verdecken: [], bleibt: [] }).map, eig = Object.keys(vor).slice(0, 3), t = `D01: ${eig.join(" und ")} gehören zu Frau Ilva Sandmoor, Rückruf 0171 7654321`;
  const r = auftragMaskierenBreit(p, [st(t, "A01")], { verdecken: [], bleibt: [] }, vor, { eigene: true }).stuecke[0].fassung; soll("Antwort mit drei eigenen Platzhaltern: sie bleiben, neuer Name und Nummer verdeckt", eig.length === 3 && eig.every((k) => r.includes(k)) && !/Sandmoor|7654321/.test(r), r);
  const c = organizerTor(p, []).verdecken(t, vor); soll("Co-Pilot ebenso", eig.every((k) => c.text.includes(k)) && !/Sandmoor|7654321/.test(c.text), c.text); }
{ const fs = firmenSchuetzen(["Stadtwerke Nordheim GmbH"]), r = auftragMaskierenBreit(p, [st(fs.schuetzen(`Stadtwerke Nordheim GmbH\n${BRIEF}`))], { verdecken: [], bleibt: [] }).stuecke[0].fassung; soll("Firma bleibt lesbar", fs.zurueck(r).includes("Stadtwerke Nordheim GmbH") && !noch(r).length); }
{ // 0.4.54 (aus #229): Schreibweisen, die die Maske seit FA ca42808 kennt – auch mit Firmen-Merker und eigenen Platzhaltern im Text; Gegenfälle bleiben lesbar
  const fs = firmenSchuetzen(["Stadtwerke Nordheim GmbH"]), t = "Stadtwerke Nordheim GmbH: Versichertennummer A 123 456 780, Karte 4111 1111 1111 1111. Sie wohnt Am Alten Markt 7 und ruft 01719876543 an. Siehe In der Anlage 3.";
  const r = auftragMaskierenBreit(p, [st(fs.schuetzen(t))], { verdecken: [], bleibt: [] }), f = fs.zurueck(r.stuecke[0].fassung), da = ["123 456 780", "4111 1111", "Alten Markt", "01719876543"].filter((x) => f.includes(x));
  soll("neue Schreibweisen verdeckt (Versichertennummer in Gruppen, Karte, Straße im Satz, Handy am Stück)", !da.length, da.join(", ")); soll("Firma und Fundstelle bleiben lesbar", f.includes("Stadtwerke Nordheim GmbH") && f.includes("In der Anlage 3"), f); soll("Merker ⟦F1⟧ steht nicht in der Zuordnung", !Object.keys(r.map).some((k) => /^⟦F\d/.test(k))); }
console.log(`Fremde Platzhalter: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
