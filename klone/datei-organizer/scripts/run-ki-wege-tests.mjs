// Vier Wege, auf denen echte Angaben an der Maske vorbei an eine KI kämen (0.4.51, HS5 22.12.2026, Datenschutz; Fund in Workflow PDF Pro).
// Der Bote ist gestellt und hält jede Anfrage fest – geprüft wird genau das, was hinausginge. Nur erfundene Daten, kein Netz.
//   node scripts/run-ki-wege-tests.mjs                 → grün
//   node scripts/run-ki-wege-tests.mjs --wurzel <alt>  → Gegenprobe gegen 0.4.50 9a79408: ROT (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, "..");
const laden = (p) => import(pathToFileURL(`${W}/${p}`).href);
const O = await laden("src/ki-organizer.ts"), M = await laden("lib/maske-breit.ts");
const w = {}; for (const f of ["maske/25_pseudonym.js", "pruefkern/pruefer-mail.js"]) new Function("window", "self", "globalThis", readFileSync(`${W}/src/public/vendor/${f}`, "utf8"))(w, w, w);
const p = w.SbkimPseudonym;
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${m ? ` – ${m}` : ""}`); } };
const f = (wert) => ({ wert, sicher: true, grund: "Probe", quelle: "regel" });
const D = (pfad, volltext, felder = {}) => ({ pfad, name: pfad.split("/").pop(), groesse: 1, geaendert: 1, stufe: 5, felder: { kategorie: f("Wohnen"), schriftstueck: f("Vertrag"), ...felder }, volltext });
const DATEIEN = [
  D("Eingang/Brief an Birte Holzapfel.pdf", "Sehr geehrte Frau Holzapfel,\ndie Miete steigt zum 01.01.2027.\nHausverwaltung Brink GmbH", { absender: f("Hausverwaltung Brink GmbH"), frist: f("2027-01-15") }),
  D("Eingang/Kündigung_Drosselmann_2026.pdf", "Sehr geehrter Herr Drosselmann,\nhiermit bestätigen wir die Kündigung der Miete."),
  D("Eingang/Vertrag Finkenstedt.pdf", "An\nFrau\nGerlinde Finkenstedt\nWeg 3\n12345 Musterstadt\nVertrag über die Miete"),
];
const NAMEN = /holzapfel|birte|drosselmann|finkenstedt|gerlinde/i;
const ruf = (name, input) => ({ type: "tool_use", name, input });
async function fragen(frage, schritte = [], mehr = {}) {
  const raus = []; let n = 0;
  const bote = { async sende(b) { raus.push(JSON.stringify(b)); const c = (schritte[n] || [{ type: "text", text: "Gut." }]).map((x, j) => (x.type === "tool_use" ? { ...x, id: `t${n}${j}` } : x)); n++; return { content: c, stop_reason: c.some((x) => x.type === "tool_use") ? "tool_use" : "end_turn", usage: { input_tokens: 1, output_tokens: 1 } }; } };
  const r = await O.organizerFragen({ bote, frage, zugang: () => ({ dateien: DATEIEN, bereiche: O.bereicheVon(["Verein Drosselmann"]), heute: "2026-12-22" }), kennungen: new O.Kennungen(), p, pruefliste: w.PrueferMail, ...mehr });
  return { raus, alles: raus.join("\n"), r };
}
const treffer = (t) => (t.match(new RegExp(NAMEN.source, "gi")) || []).join(", ");
{ // 1 · Dokumentname
  const a = await fragen("Was steht an?"); soll("1 Lage der Frage: kein Dokumentname, kein Name", a.raus.length === 1 && !NAMEN.test(a.alles), treffer(a.alles));
  const b = await fragen("Was habe ich zur Miete?", [[ruf("suchen", { frage: "Miete" })]]); soll("1 Trefferliste: Name im Dateinamen verdeckt, auch wenn der Text nicht mitgeht", /art=\\"treffer/.test(b.alles) && !NAMEN.test(b.alles), treffer(b.alles));
  const c = await fragen("Was ist da?", [[ruf("uebersicht", {})]]); soll("1 Überblick (nächste Fristen mit Dateiname): kein Name", /Fristen \(nächste zuerst\): U1/.test(c.alles) && !NAMEN.test(c.alles.replace("Verein Drosselmann", "")), treffer(c.alles.replace("Verein Drosselmann", "")));
}
{ // 2 · Abgelehnter Vorschlag, Fehler eines Werkzeugs
  const v = { "⟦NAME-1⟧": "Drosselmann" };
  const a = await fragen("Ordne die Kündigung ein.", [[ruf("suchen", { frage: "Kündigung" })], [ruf("einordnen_vorschlagen", { kennung: "U1", bereich: "Bereich ⟦NAME-1⟧" })]], { map: v });
  soll("2 Abgelehnter Vorschlag: die zurückübersetzte Fassung geht nicht hinaus", a.raus.length === 3 && /Nicht möglich/.test(a.raus[2]) && !/Bereich Drosselmann/.test(a.alles) && !NAMEN.test(a.alles), treffer(a.alles));
  let n = 0; const b = await fragen("Was ist da?", [[ruf("uebersicht", {})]], { zugang: () => { if (n++) throw new Error("Datei von Gerlinde Finkenstedt kaputt"); return { dateien: DATEIEN, bereiche: O.bereicheVon(), heute: "2026-12-22" }; } });
  soll("2 Fehler beim Nachsehen: die Meldung mit echten Angaben geht nicht hinaus", b.raus.length === 2 && !NAMEN.test(b.alles), treffer(b.alles));
}
{ // 3 · Wechsel offen → Maske
  const a = await fragen("Was will Drosselmann?", [[ruf("suchen", { frage: "Kündigung" })]], { modus: "offen" });
  const b = await fragen("Und was noch?", [], { verlauf: a.r.verlauf, map: a.r.map }); soll("3 Nach dem Umschalten auf Maske geht der offene Verlauf nicht noch einmal mit", NAMEN.test(a.alles) && b.raus.length === 1 && !NAMEN.test(b.alles), treffer(b.alles));
  soll("3 Die Person erfährt, dass das Gespräch neu beginnt", b.r.hinweise.some((h) => /beginnt es neu/.test(h)));
  const c = await fragen("Und was noch?", [], { verlauf: b.r.verlauf, map: b.r.map }); soll("3 Danach läuft das Gespräch mit Maske weiter (Verlauf bleibt)", JSON.parse(c.raus[0]).messages.length === 3 && !c.r.hinweise.some((h) => /beginnt es neu/.test(h)));
}
// 4 · Name ohne Anrede in der Frage
for (const q of ["Was will die Verwaltung von Holzapfel?", "Ist Drosselmann pünktlich?", "Zahlt Finkenstedt mehr?", "Zahlt Finkenstedts Bruder?", "und gerlinde?", "Liegt etwas zu Birte vor?", "Holzapfel, Drosselmann: wer zahlt?"]) {
  const a = await fragen(q, [[ruf("suchen", { frage: "Miete" })]]); soll(`4 „${q}“: kein Name in keiner Anfrage`, a.raus.length === 2 && !NAMEN.test(a.alles), treffer(a.alles));
}
{ const a = await fragen("Ist Drosselmann pünktlich?", [[ruf("suchen", { frage: "Kündigung" })]]), t = /Ist (⟦[A-Z]+-\d+⟧) pünktlich/.exec(a.alles)?.[1]; soll("4 Frage und Dokument nennen dieselbe Person mit demselben Platzhalter", !!t && a.alles.includes(`Kündigung_${t}_2026`));
  const b = await fragen("Welche Rechnung zur Miete im Januar?"); soll("4 Gewöhnliche Wörter der Frage bleiben lesbar", b.alles.includes("Welche Rechnung zur Miete im Januar?")); }
{ // Dokumenttext: Telefon mit Klammern, IBAN mit Lesefehler (22.12.)
  for (const [was, x, l] of [["Telefon mit Klammern", "Rückruf unter (0171) 9876543 möglich.", ["0171", "9876543"]], ["Telefon mit Land und Klammern", "Rückruf unter +49 (0)171 9876543 möglich.", ["171", "9876543"]], ["IBAN mit Lesefehler", "Bitte auf DE03 1203 0000 0000 2020 51 zahlen.", ["DE03", "1203", "2020"]], ["IBAN mit Lesefehler ohne Lücken", "Bitte auf DE03120300000000202051 zahlen.", ["DE03", "2020"]]]) {
    const a = M.auftragMaskierenBreit(p, [{ kennung: "D01", art: "text", text: x }], { verdecken: [], bleibt: [] }).stuecke[0], c = O.organizerTor(p, []).verdecken(x, {});
    soll(`Dokument, ${was}: ganz verdeckt (Auftrag und Co-Pilot)`, !a.leck && !l.some((y) => a.fassung.includes(y)) && (!!c.leck || !l.some((y) => c.text.includes(y))), `${a.fassung.split("\n").pop()} | ${c.text}`); }
  for (const x of ["Bitte auf DE02 1203 0000 0000 2020 51 zahlen.", "IBAN DE02120300000000202051"]) { const f = M.auftragMaskierenBreit(p, [{ kennung: "D01", art: "text", text: x }], { verdecken: [], bleibt: [] }).stuecke[0].fassung; soll(`Dokument, richtige IBAN bleibt als IBAN erkennbar: ${x.slice(0, 14)}…`, f.includes("⟦IBAN-1⟧") && !/DE02|2020/.test(f), f); }
  const satz = "Rechnung RE-2026-0012 vom 03.12.2026 (0,5 % Skonto) über 1.203,00 €, Artikel AB12 (05) 12 Stück."; const t = M.auftragMaskierenBreit(p, [{ kennung: "D01", art: "text", text: satz }], { verdecken: [], bleibt: [] }).stuecke[0].fassung;
  soll("Dokument: Beträge, Daten und Mengen bleiben lesbar", ["03.12.2026", "0,5 % Skonto", "1.203,00 €", "(05) 12 Stück"].every((y) => t.includes(y)), t);
}
{ // Getippter Text (eigener Auftrag, Antworten)
  const map = { "⟦NAME-1⟧": "Gerlinde Finkenstedt" }, g = M.getipptVerdecken ? (t) => M.getipptVerdecken(p, t, map) : (t) => ({ text: t, leck: null });
  const a = g("Bitte Finkenstedt um Ratenzahlung, IBAN DE02 1203 0000 0000 2020 51"); soll("Getippt: derselbe Platzhalter wie im Dokument, IBAN verdeckt", a.text.includes("⟦NAME-1⟧") && !NAMEN.test(a.text) && !a.text.includes("DE02"), a.text);
  const b = g("Das ist Ole Finkenstedt, nicht gerlinde"); soll("Getippt: anderer Vorname wird nicht derselben Person zugeordnet und bleibt nicht lesbar", !NAMEN.test(b.text) && !/Ole/.test(b.text), b.text);
  for (const [was, x, l] of [["IBAN mit Tippfehler", "auf DE03 1203 0000 0000 2020 51", ["DE03", "1203", "2020"]], ["Telefon mit Klammern", "ruf (0171) 9876543 an", ["0171", "9876543"]]]) { const t = g(x).text; soll(`Getippt: ${was} ganz verdeckt (22.12.)`, !l.some((y) => t.includes(y)), t); }
  soll("Getippt: gewöhnlicher Satz unverändert", g("Bitte um Ratenzahlung in drei Raten").text === "Bitte um Ratenzahlung in drei Raten");
}
console.log(`KI-Wege: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
