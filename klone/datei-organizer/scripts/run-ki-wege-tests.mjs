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
const { FREMD_NEIN } = await import(pathToFileURL(`${W}/src/fremd-frage.ts`).href).catch(() => ({ FREMD_NEIN: "fehlt" }));
{ // 0.4.55 · Text in einer anderen Sprache: Co-Pilot fragt vor dem Senden (Frage und Dokument), „offen“ hat die Person selbst gewählt
  const EN = "Dear Mrs Testfield, please pay the invoice by 12 March. You live at 14 Meadow Road, Leeds.", gefragt = []; let ja = false; const fremdFragen = async (t) => { gefragt.push(t); return ja; };
  const lauf = async (frage, mehr = {}, schritte = []) => { try { return await fragen(frage, schritte, { fremdFragen, ...mehr }); } catch (e) { return { raus: [], alles: "", fehler: String(e.message) }; } };
  const a = await lauf(`Fasse zusammen: ${EN}`); soll("5 Co-Pilot, englische Frage: ohne Ja geht nichts hinaus, die Meldung nennt nur den festen Satz", gefragt.length === 1 && !a.raus.length && a.r?.meldung === FREMD_NEIN, `${gefragt.length} gefragt, ${a.raus.length} gesendet`);
  await lauf("Was steht an?"); soll("5 Co-Pilot, deutsche Frage: keine Rückfrage", gefragt.length === 1);
  const o = await lauf(`Fasse zusammen: ${EN}`, { modus: "offen" }); soll("5 Co-Pilot „offen“: keine Rückfrage", gefragt.length === 1 && o.raus.length === 1);
  const brief = [D("Eingang/letter.txt", EN)], z = { zugang: () => ({ dateien: brief, bereiche: O.bereicheVon(), heute: "2026-12-22" }) };
  const d = await lauf("Was steht im Brief?", z, [[ruf("suchen", { frage: "invoice" })], [ruf("unterlage_lesen", { kennung: "U1" })]]); soll("5 Co-Pilot, englisches Dokument: der Text geht ohne Ja nicht hinaus", gefragt.length === 2 && !/Meadow|please pay/.test(d.alles), `${gefragt.length} gefragt`);
  ja = true; const j = await lauf(`Fasse zusammen: ${EN}`); soll("5 Co-Pilot: nach Ja geht die Frage hinaus", j.raus.length === 1 && /please pay/.test(j.alles)); }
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
{ // 0.4.55 (Fund der Privaten Akte 23.12.): Namen und Nummern in Dateinamen mit Unterstrich oder Bindestrich, Person nirgends bekannt
  const F = [["Brief_Mara_Testfeld_2026.pdf", /Mara|Testfeld/], ["Testfeld_Mara_Rechnung.pdf", /Mara|Testfeld/], ["Tel_04321_987654.pdf", /04321|987654/], ["Vertrag-Mara-Testfeld.pdf", /Mara|Testfeld/], ["Brief_Frau_Mara_Testfeld.pdf", /Mara|Testfeld/]];
  const auftrag = (t) => M.auftragMaskierenBreit(p, [{ kennung: "D01", art: "text", text: t }], { verdecken: [], bleibt: [] }).stuecke[0].fassung, getippt = (t) => (M.getipptVerdecken ? M.getipptVerdecken(p, t, {}).text : t); // 0.4.50 kannte es noch nicht: Getipptes ging unverdeckt hinaus
  for (const [weg, maske] of [["Dokument", auftrag], ["Getippt", getippt]]) { const da = F.flatMap(([n, re]) => [n, `Anlage: ${n}`, `Im Anhang liegt ${n}, bitte prüfen.`].filter((t) => re.test(maske(t)))); soll(`6 ${weg}: Dateiname im Text ganz verdeckt`, !da.length, da.join(" | ")); }
  const dateien = F.map(([n]) => D(`Eingang/${n}`, "Die Miete steigt.")), c = await fragen("Was habe ich zur Miete?", [[ruf("suchen", { frage: "Miete" })]], { zugang: () => ({ dateien, bereiche: O.bereicheVon(), heute: "2026-12-22" }) });
  soll("6 Co-Pilot, Trefferliste: Dateiname verdeckt, auch wenn der Text den Namen nicht verrät", c.raus.length === 2 && !/Mara|Testfeld|04321|987654/.test(c.alles), (c.alles.match(/[^" ]*(?:Testfeld|987654)[^" ]*/g) || []).join(" | "));
  soll("6 Kundennummer im Dateinamen bleibt", auftrag("Anlage: KD_2026_15.pdf").includes("KD_2026_15.pdf"));
}
// 7) Zwei Personen nebeneinander (Unterschriftszeile zweispaltig): bis 0.4.55 @ ca86a9f0 blieb der zweite Nachname lesbar, ohne Leck
{
  const auftrag = (text) => M.auftragMaskierenBreit(p, [{ kennung: "D01", pfad: "D01", art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }], { verdecken: [], bleibt: [] }).stuecke[0].fassung;
  for (const t of ["Bernd Ahlrichs        Okka Tiedemann\nTiedemann zahlt morgen, Ahlrichs auch.", "Bernd Ahlrichs-Moor   Okka Tiedemann-Lühr\nTiedemann zahlt morgen, Lühr auch.", "Ahlrichs, Bernd      Tiedemann, Okka", "BERND AHLRICHS      OKKA TIEDEMANN", "Bernd Ahlrichs      Okka Tiedemann      Mara Testfeld"]) {
    const f = auftrag(t); soll(`7 nebeneinander verdeckt: ${t.split("\n")[0]}`, !/Bernd|Ahlrichs|Okka|Tiedemann|Lühr|Testfeld/i.test(f), f);
  }
  soll("7 Überschriften nebeneinander bleiben", auftrag("Kaltmiete      Nebenkosten      Gesamtmiete").includes("Kaltmiete      Nebenkosten      Gesamtmiete"));
}
// 8) Mehrere Teile im selben Auftrag (Vergleich 0.4.55 → 0.4.56 auf dem echten Weg): war der Ort aus einem früheren Teil schon als Name bekannt, blieb mit der Maske aus FA #474 die Straße ohne Straßenwort lesbar
{
  const st = (text) => ({ kennung: "D01", pfad: "D01", art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }), KO = { verdecken: [], bleibt: [] };
  const zur = (t, map) => { for (let n = 0; n < 3; n++) for (const [k, v] of Object.entries(map)) t = t.split(k).join(v); return t; };
  const WEG = { "Auftrag": (t, v) => { const r = M.auftragMaskierenBreit(p, [st(t)], KO, v); return { text: r.stuecke[0].fassung.replace(/^⟦PSEUDO[^⟧]*⟧\s*/, ""), map: r.map }; }, "Co-Pilot": (t, v) => { const r = O.organizerTor(p, []).verdecken(t, v); return { text: r.text.replace(/^⟦PSEUDO[^⟧]*⟧\s*/, ""), map: r.map }; } };
  const T = ["Herrn Jorin Brinkholm\nHafenkante 3a\n00102 Beispielstadt-Nord\n\nBeispielstadt-Nord, 12.02.2026", "Herrn Jorin Brinkholm, Hafenkante 3a, 00102 Beispielstadt-Nord, zahlt", "Anschrift: Hafenkante 3a, 00102 Beispielstadt-Nord. Frist bis 12.03.2027", "Beispielstraße 4, Zimmer 210, 00102 Beispielstadt-Nord"];
  for (const [weg, tun] of Object.entries(WEG)) for (const [was, vor] of [["Ort noch unbekannt", {}], ["Ort aus einem früheren Teil bekannt", { "⟦NAME-1⟧": "Beispielstadt-Nord" }], ["Teil des Orts bekannt", { "⟦NAME-1⟧": "Beispielstadt" }]]) {
    const da = T.map((t) => { const r = tun(t, vor); return [t, r.text, zur(r.text, r.map)]; }).filter(([t, e, z]) => /Hafenkante|3a|00102/.test(e) || z !== t);
    soll(`8 ${weg}, ${was}: Straße und Postleitzahl verdeckt, Rückweg genau`, !da.length, da.map((x) => x[1]).join(" | "));
  }
  const u = WEG.Auftrag("Bescheid über Pflegegeld\n\nIm Auftrag\n\nTestfeld-Laux\n", { "⟦NAME-1⟧": "Testfeld" }).text; soll("8 Unterschrift nur mit Nachnamen („Im Auftrag⏎⏎Testfeld-Laux“) verdeckt", !/Testfeld|Laux/.test(u), u);
  for (const t of ["Im Auftrag\n\nBuchhaltung\n", "Im Auftrag\n\nSachbearbeitung\n"]) { const e = WEG.Auftrag(t, {}).text; soll(`8 bleibt lesbar: ${t.replace(/\n+/g, "⏎")}`, e.includes(t.trim().split("\n")[2]), e); }
}
console.log(`KI-Wege: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
