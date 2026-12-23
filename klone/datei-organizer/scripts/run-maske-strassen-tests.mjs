// Straßen mit eigenem Straßenwort (0.4.53, HS5 22.12.2026, Datenschutz, PA-Fund): „Karl-Marx-Straße 5“, „Alte Straße 12“, „Platz der Einheit 2“, „Straße des 17. Juni 5“
// blieben ohne Anschriftblock lesbar, ohne Leck – auf jedem Weg an die KI. Nur erfundene Personen; die Straßennamen sind gewöhnliche.
//   node scripts/run-maske-strassen-tests.mjs                     → grün
//   node scripts/run-maske-strassen-tests.mjs --wurzel <alt>      → Gegenprobe gegen 0.4.51 a7eaa13: ROT (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, "..");
const laden = (p) => import(pathToFileURL(`${W}/${p}`).href);
const B = await laden("lib/maske-breit.ts"), O = await laden("src/ki-organizer.ts");
const w = {}; new Function("window", "self", "globalThis", readFileSync(`${W}/src/public/vendor/maske/25_pseudonym.js`, "utf8"))(w, w, w); const p = w.SbkimPseudonym || globalThis.SbkimPseudonym;
let gruen = 0, rot = 0; const soll = (n, b, mehr = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${mehr ? ` – ${mehr}` : ""}`); } };
const st = (text, k = "D01") => ({ kennung: k, pfad: k, art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }), K = { verdecken: [], bleibt: [] };
const ohneKopf = (t) => t.replace(/^⟦PSEUDO[^⟧]*⟧\s*/, "");
const WEGE = {
  "Auftrag": (t) => { const r = B.auftragMaskierenBreit(p, [st(t)], K); return [ohneKopf(r.stuecke[0].fassung), r.stuecke[0].leck, r.map]; },
  "Getippt": (t) => { const r = B.getipptVerdecken(p, t, {}); return [ohneKopf(r.text), r.leck, r.map]; },
  "Co-Pilot": (t) => { const r = O.organizerTor(p, []).verdecken(t, {}); return [ohneKopf(r.text), r.leck, r.map]; },
};
const FORMEN = ["Karl-von-Ossietzky-Straße 5", "Mara-Testfeld-Weg 7", "Karl-Marx-Str. 5", "KARL-MARX-STRASSE 5", "Heinrich-Heine-Ring 12", "Alte Straße 12", "Berliner Allee 10 a", "Berliner Platz 3-5", "Lange Gasse 1", "Am Alten Markt 9", "Platz der Einheit 2", "Straße der Freundschaft 12", "Straße des 17. Juni 135a", "Karl-Marx-Straße5", "Karl-Marx-\nStraße 5", "Karl von Ossietzky Straße 5",
  // Beispiele der Privaten Akte (tests/strassen-0962.cjs @ b30524dc), soweit nicht schon oben
  "Von-der-Heydt-Straße 12", "Hans-und-Sophie-Scholl-Platz 3", "Lange Str. 12", "Breiter Weg 5", "Hans Sachs Weg 3", "Allee der Kosmonauten 21", "St.-Johannes-Straße 4", "Dr.-Kurt-Beispiel-Ring 8", "Konrad-Adenauer-Ufer 3", "Lise-Meitner-Allee 2 b", "Käthe-Kollwitz-Str.12", "Lerchenstieg 14", "Rosenpfad 2", "Lindenhof 3", "Willy-Brandt-Promenade 9", "Kornmarkt 7", "Stadtgraben 5", "Neuer Weg 2", "Platz der Republik 1", "Straße der Einheit 4-6"];
const UMGEBUNG = [["Sie wohnt ", " bis morgen."], ["Sie wohnt ", ", 24103 Kiel, seit Mai."], ["Sie wohnt ", " 24103 Kiel"], ["Sie wohnt ", ", D-24103 Kiel"], ["Sie wohnt ", " | 24103 KIEL"], ["Herrn\nOle Brinkholm\n", "\n24103 Kiel\n\nSehr geehrter Herr Brinkholm,"], ["Anschrift: ", ", 24103 Kiel. Frist bis 12.03.2027"], ["(", ")"], ["„", "“"]];
const zurueck = (t, map) => { for (let n = 0; n < 3; n++) for (const [k, v] of Object.entries(map)) t = t.split(k).join(v); return t; };
for (const [name, weg] of Object.entries(WEGE)) {
  for (const f of FORMEN) {
    const da = UMGEBUNG.filter(([v, h]) => { const e = weg(v + f + h)[0].replace(/⟦[^⟧]*⟧/g, ""); return f.split(/[ \n-]/).some((x) => x.length > 3 && e.includes(x)); });
    soll(`${name}, „${f.replace("\n", "⏎")}“ in ${UMGEBUNG.length} Umgebungen: nichts lesbar`, !da.length, da.map(([v, h]) => JSON.stringify(v + "…" + h)).join(", "));
  }
  { const t = "Sie wohnt Karl-Marx-Straße 5. Die Karl-Marx-Straße ist gesperrt.", e = weg(t)[0]; soll(`${name}, der Straßenname gilt auch ohne Nummer`, !/Marx/.test(e), e); }
  { const t = "Anschrift: Karl-Marx-Straße 5, 24103 Kiel. Frist bis 12.03.2027, Betrag 40,00 EUR", e = weg(t)[0]; soll(`${name}, hinter der Anschrift bleiben Frist und Betrag lesbar`, e.includes("12.03.2027") && e.includes("40,00 EUR"), e); }
  { const da = ["Der Weg 5 ist lang.", "Auf Platz 3 gelandet.", "Punkt 4 Straße 2 bleibt.", "Damm 3 von 4 ist fertig.", "Die SBR-Anlage 4 läuft.", "Der Ring 3 passt.", "Alte Straße 12 Meter breit.".replace("Meter", "m"), "Am 5. Januar 7 Stück geliefert.", "Tabelle Straße 3 und Weg 4.", "Der Anstieg 5 ist steil.", "Treffen am Bahnhof 5 Minuten vorher.", "Sie sitzen auf Platz 3 in Reihe 5.", "Platz 3 im Rennen.", "Karl-Marx-Straße ist gesperrt.", "Zahlungs-Weg 3 ist offen.", "Es kostet 12 Euro."].filter((t) => weg(t)[0] !== t); soll(`${name}, was keine Straße ist, bleibt lesbar`, !da.length, da.join(" | ")); }
  // Fund der PA (22.12.2026): zu viel verdeckt – kein Leck, aber der Betrag fehlte der KI
  { const da = ["Treffen am VIP-Platz 3 um zehn.", "Auf dem Schul-Hof 3 mal Pause.", "Arbeits-Platz 3 frei.", "Dienst-Weg 4 ist offen.", "Pausen-Hof 2 gesperrt.", "Parkplatz 20,00 EUR bezahlt.", "Stellplatz 45 € im Monat, Parkplatz 1.200,50 Euro.", "Parkplatz 20,-- und Stellplatz 35,00", "Radweg 12 Uhr gesperrt."].filter((t) => weg(t)[0] !== t); soll(`${name}, „VIP-Platz 3“, „Schul-Hof 3“ und Beträge hinter „…platz“ bleiben lesbar`, !da.length, da.map((t) => weg(t)[0]).join(" | ")); }
  { const da = ["ABC-Straße 5", "Schul-Hof 3, 24103 Kiel", "Fliederweg 17,24103 Kiel", "Fliederweg 12,14", "Berliner Platz 20", "Fliederweg 17", "Rathaus-Platz 5", "SPD-Allee 4"].filter((f) => { const e = weg(`Sie wohnt ${f} seit Mai.`)[0].replace(/⟦[^⟧]*⟧/g, ""); return /\d/.test(e.replace(/,14|24103/, "")) || /ABC|Schul|Flieder|Berliner|Rathaus|SPD/.test(e); }); soll(`${name}, Anschriften daneben bleiben verdeckt`, !da.length, da.map((f) => weg(`Sie wohnt ${f} seit Mai.`)[0]).join(" | ")); }
  { const da = ["Karl-Marx-Straße 5, 24103 Kiel", "Rathaus-Platz 5, 24103 Kiel", "Fliederweg 17, 24103 Kiel", "Alte Straße 12 24103 Bad Beispiel"].filter((f) => /24103|Kiel/.test(weg(`Sie wohnt ${f} seit Mai.`)[0])); soll(`${name}, Postleitzahl und Ort dahinter sind verdeckt`, !da.length, da.map((f) => weg(`Sie wohnt ${f} seit Mai.`)[0]).join(" | ")); }
  { const orte = ["37999 Bad Hellingen", "84996 Markt Wolfering", "37235 Hessisch Wickerode", "60311 Frankfurt am Main", "91999 Lauf a. d. Pegnitz"], da = orte.map((o) => weg(`Rathaus · Karl-Marx-Straße 1 · ${o}`)[0]).filter((e) => /Hellingen|Wolfering|Wickerode|Main|Pegnitz/.test(e)); soll(`${name}, Orte aus zwei Wörtern sind ganz verdeckt`, !da.length, da.join(" | ")); }
  { const e = weg("Die Karl-Marx-Straße 5, 24103 Kiel am Montag um 9 Uhr.")[0]; soll(`${name}, der Wochentag hinter dem Ort bleibt lesbar`, e.includes("am Montag"), e); }
  // eine zweite Anschrift desselben Orts: der Ort darf nur hinter der erkannten Straße ersetzt werden, sonst verliert die Maske den Halt für „Salzgassc 14“ (Lesefehler)
  { const e = weg("Salzgassc 14 · 21335 Lüneburg\nTeestube\nAm Alten-Hafen-Platz 5, 21335 Lüneburg")[0]; soll(`${name}, zweite Anschrift im selben Ort bleibt verdeckt`, !/Salzg|Lüneburg|Hafen/.test(e), e); }
  { const e = weg("Sie wohnt Landrateweg 12.999790 Beispielkreisstadt")[0]; soll(`${name}, Hausnummer mit angeklebter Postleitzahl ist verdeckt`, !e.includes("Landrate"), e); }
  { const da = ["Karl-Marx-Straße 5,3. Stock", "Alte Straße 17,2. OG links", "Lindenweg 17,2. OG", "Berliner Allee 10a,2.OG", "Karl-Marx-Straße 5,EG rechts"].map((f) => weg(`Sie wohnt ${f}.`)[0]).filter((e) => /Marx|Alte|Linden|Berliner|\b(?:5|17|10a),/.test(e)); soll(`${name}, Stockwerk ohne Leerzeichen an der Hausnummer: die Straße ist verdeckt`, !da.length, da.join(" | ")); }
  { const da = ["Der Radweg 2,5 km ist neu.", "Umweg 3,5 Prozent länger."].filter((t) => weg(t)[0] !== t); soll(`${name}, Maße hinter „…weg“ bleiben lesbar`, !da.length, da.map((t) => weg(t)[0]).join(" | ")); }
  { const da = ["Parkplatz 20,00 EUR, Fliederweg 17, Stellplatz 35 €", "Anschrift: Parkplatz 20,00 EUR, 24103 Kiel"].filter((t) => { const [e, , map] = weg(t); return zurueck(e, map) !== t || /⟦T\d/.test(e) || Object.values(map).some((v) => /⟦T\d/.test(v)); }); soll(`${name}, Rückweg mit Betrag genau`, !da.length, da.map((t) => JSON.stringify(weg(t))).join(" | ")); }
  { const da = ["Anschrift: Alte Straße 12, 24103 Kiel\nMail an ole@beispiel.example", "Anschrift: Alte Straße 12, 24103 Kiel. Kontakt: ole@beispiel.example, Berliner Allee 10 a", "Sie wohnt Platz der Einheit 2, vorher Lange Gasse 1."].filter((t) => { const [e, , map] = weg(t); return zurueck(e, map) !== t || Object.values(map).some((v) => /⟦T\d/.test(v)); }); soll(`${name}, der Rückweg gibt den Text genau wieder`, !da.length, da.join(" | ")); }
}
{ const r = B.auftragMaskierenBreit(p, [st("Sie wohnt Alte Straße 12.", "D01"), st("Umzug in die Alte Straße 12 im Mai.", "D02")], K), tok = r.stuecke.map((s) => /⟦ADRESSE-\d+⟧/.exec(s.fassung)?.[0]); soll("Dieselbe Straße in zwei Dateien = derselbe Platzhalter", !!tok[0] && tok[0] === tok[1], tok.join(" / ")); }
{ const e = B.auftragMaskierenBreit(p, [st("Treffpunkt Berliner Platz 3 um 10 Uhr.")], { verdecken: [], bleibt: ["Berliner Platz 3", "Berliner Platz"] }).stuecke[0].fassung; soll("„darf bleiben“ geht vor", e.includes("Berliner Platz 3"), e); }
{ const e = (t) => B.auftragMaskierenBreit(p, [st(t)], { verdecken: [], bleibt: [] }).stuecke[0].fassung.split("\n").pop(); // Bon: „Einweg“/„Mehrweg“ ist Ware, keine Straße (Vorabtest FA #474)
  const da = ["Umhänge Einweg 29,34", "Pfand Mehrweg 0,75", "Mehrweg 12,50"].filter((t) => e(t) !== t); soll("Beträge hinter „Einweg“, „Mehrweg“ bleiben lesbar", !da.length, da.map(e).join(" | ")); const w = e("Frau Runa Torfstich wohnt am Einweg 12."); soll("„wohnt am Einweg 12“ bleibt verdeckt", !/Einweg/.test(w), w); }
{ const e = B.auftragMaskierenBreit(p, [st("Parkplatz 20,00 EUR bezahlt.")], { verdecken: ["20,00 EUR"], bleibt: [] }).stuecke[0].fassung; soll("„immer verdecken“ geht auch beim Betrag vor", !e.includes("20,00"), e); }
{ const e = B.auftragMaskierenBreit(p, [st("Treffen am Pausen-Hof 2.")], { verdecken: ["Pausen-Hof"], bleibt: [] }).stuecke[0].fassung; soll("„immer verdecken“ geht auch bei „Pausen-Hof 2“ vor", !e.includes("Pausen-Hof"), e); }
{ const e = B.auftragMaskierenBreit(p, [st("Montage          Lange Str. 30")], K).stuecke[0].fassung; soll("Spalten: nur die Straße wird verdeckt", e.includes("Montage  ") && !e.includes("Lange"), e); }
// 0.4.55: bekannte Lücken aus 0.4.54 – Nachname in GROSS (mit und ohne Anrede), Stockwerk an der Hausnummer
for (const [t, geheim, bleibt] of [["Frau Mara TESTFELD zahlt morgen.", "TESTFELD", "zahlt morgen"], ["Herrn Ole PROBEWALD, bitte melden.", "PROBEWALD", "bitte melden"], ["Mara TESTFELD zahlt morgen.", "TESTFELD", "zahlt morgen"], ["Frau Dr. Mara TESTFELD kommt.", "TESTFELD", "kommt"],
  ["Sie wohnt Lindenweg 17,2. OG links.", "Lindenweg", "OG links"], ["Sie wohnt Karl-Marx-Straße 5,3. Stock.", "Karl-Marx", "Stock"]]) { const e = [B.auftragMaskierenBreit(p, [st(t)], K).stuecke[0].fassung, B.getipptVerdecken(p, t, {}).text, O.organizerTor(p, []).verdecken(t, {}).text];
  soll(`Lücke 0.4.54, „${t}“: auf jedem Weg verdeckt, der Rest bleibt`, e.every((x) => !x.includes(geheim) && x.includes(bleibt)), e.join(" | ")); }
if (B.strassenWerte) { // lange Ketten: kein Hänger
  const lang = { "Nummern": "Alte 5 ".repeat(8000), "Bindestriche": `${"Karl-".repeat(10000)}Straße 5`, "Straßenwörter": `${"Alte Straße ".repeat(5000)}5`, "kleine Wörter": `${"Platz der ".repeat(5000)}5`, "2000 Straßen": Array.from({ length: 2000 }, (_, n) => `Karl-Marx-Straße ${n}`).join(" ") };
  for (const [n, t] of Object.entries(lang)) { const a = performance.now(); B.strassenWerte(t); const ms = Math.round(performance.now() - a); soll(`Lange Kette (${n}, ${t.length} Zeichen) unter 1 s`, ms < 1000, `${ms} ms`); }
}
console.log(`\n${gruen} grün, ${rot} rot → ${rot ? "ROT" : "GRÜN"}`); process.exit(rot ? 1 : 0);
