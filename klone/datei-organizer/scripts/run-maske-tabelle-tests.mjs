// Tabellen mit Kopfzeile, bekannte Personen, ganze Mail-Adresse (0.4.52, HS5 22.12.2026, Datenschutz) – auf jedem Weg an die KI. Nur erfundene Daten.
//   node scripts/run-maske-tabelle-tests.mjs                     → grün
//   node scripts/run-maske-tabelle-tests.mjs --wurzel <alt>      → Gegenprobe gegen 0.4.51 a7eaa13: ROT (exit 1)
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, "..");
const laden = (p) => import(pathToFileURL(`${W}/${p}`).href);
const B = await laden("lib/maske-breit.ts"), O = await laden("src/ki-organizer.ts");
const w = {}; new Function("window", "self", "globalThis", readFileSync(`${W}/src/public/vendor/maske/25_pseudonym.js`, "utf8"))(w, w, w); const p = w.SbkimPseudonym || globalThis.SbkimPseudonym;
let gruen = 0, rot = 0; const soll = (n, b, mehr = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${mehr ? ` – ${mehr}` : ""}`); } };
const st = (text, k = "D01") => ({ kennung: k, pfad: k, art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false });
const WEGE = {
  Auftrag: (t, v = []) => { const r = B.auftragMaskierenBreit(p, [st(t)], { verdecken: v, bleibt: [] }), s = r.stuecke[0]; return { text: s.fassung, leck: s.leck, map: r.map }; },
  Getippt: (t, v = []) => B.getipptVerdecken(p, t, {}, { verdecken: v, bleibt: [] }),
  "Co-Pilot": (t, v = []) => O.organizerTor(p, [], v).verdecken(t, {}),
};
const GEHEIM = ["Testfeld", "Mara", "Brinkholm", "Ole", "1978", "1980", "223344", "Fliederweg"], noch = (t, g = GEHEIM) => g.filter((x) => t.includes(x));
const KOPF = ["Name", "Vorname", "Geburtsdatum"], ZEILEN = [["Testfeld", "Mara", "04.05.1978"], ["Brinkholm", "Ole", "11.12.1980"]];
const tab = (t, k = KOPF, z = ZEILEN) => [k, ...z].map((x) => x.join(t)).join("\n");
const zurueck = (t, map) => Object.entries(map).reduce((a, [k, v]) => a.split(k).join(v), t).replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, "");
for (const [weg, f] of Object.entries(WEGE)) {
  { // Hinweis PB (22.12.): Teile eines Doppelnamens gelten einzeln, Teile eines Gebiets nicht; das Profil geht immer vor
    const da = [["Verkehrsverbund Rhein-Main\nFahrplan am Main und am Rhein.", "am Main und am Rhein"], ["Rhein-Main-Verkehrsverbund\nAm Main.", "Am Main."], ["Bezirk Tempelhof-Schöneberg\nIn Schöneberg.", "In Schöneberg."], ["Regionalbahn Rhein-Neckar\nAm Neckar.", "Am Neckar."], ["Allianz Kfz-Haftpflicht Vertrag\nDie Haftpflicht läuft.", "Die Haftpflicht läuft"]].filter(([t, b]) => !f(t).text.includes(b)).map(([t]) => t);
    soll(`${weg}, Gebiet oder Fachwort mit Bindestrich: die Teile bleiben lesbar`, !da.length, da.join(" / "));
    const zu = [["Sehr geehrte Frau Müller-Lüdtke,\nLüdtke zahlt, Müller auch."], ["Roland Müller-Lüdtke\nLüdtke zahlt, Müller auch."], ["Vermieter: Müller-Lüdtke\nLüdtke zahlt, Müller auch."], ["Bezirk Müller-Lüdtke\nLüdtke zahlt, Müller auch.", ["Mara Müller-Lüdtke", "Müller-Lüdtke"]]].filter(([t, v]) => /Müller|Lüdtke/.test(f(t, v).text)).map(([t]) => t);
    soll(`${weg}, Doppelname mit Anrede, Vorname, Rolle oder aus dem Profil: beide Teile verdeckt`, !zu.length, zu.join(" / "));
    const auch = [["Bezirk Müller-Lüdtke\nFrau Mara Müller-Lüdtke zahlt, Lüdtke auch."], ["Bezirk Müller-Lüdtke\nMüller-Lüdtke zahlt."], ["Kreis Rhein-Lüdtke\nHerr Lüdtke kommt."]].filter(([t]) => /Müller|(?<!Rhein-)Lüdtke/.test(f(t).text)).map(([t]) => t);
    soll(`${weg}, Gebiet und eine Person heißen gleich: die Person bleibt verdeckt`, !auch.length, auch.join(" / "));
    const w = f("Winter zahlt morgen.", ["Ole Winter"]); soll(`${weg}, Name aus dem Profil, der auch ein gewöhnliches Wort ist: das Profil geht vor`, !/Winter/.test(w.text), w.text); }
  for (const [n, t] of [["Tabulator", "\t"], ["ein Leerzeichen", " "], ["mehrere Leerzeichen", "    "], ["Semikolon", ";"], ["Strich", " | "], ["Komma", ","]]) {
    const roh = `Unterlagen 2026\n\n${tab(t)}\n\nMiete 880,00 €`, r = f(roh);
    soll(`${weg}, Tabelle mit ${n}: nichts lesbar, der Rest bleibt, der Rückweg stimmt`, !noch(r.text).length && !r.leck && /Miete 880,00 €/.test(r.text) && /Geburtsdatum/.test(r.text) && zurueck(r.text, r.map) === roh, r.text.replace(/\n/g, "⏎"));
  }
  { const r = f(tab("\t", ["Nr.", "Mieter", "Geb.", "Telefon", "Anschrift"], [["1", "Mara Testfeld", "04.05.1978", "223344", "Fliederweg 17"], ["2", "Brinkholm, Ole", "11.12.1980", "223345", "Fliederweg 19"]])); soll(`${weg}, Mieterliste mit Telefon und Anschrift: nichts lesbar, die Art steht im Platzhalter`, !noch(r.text).length && !r.leck && /⟦TELEFON-1⟧/.test(r.text) && /⟦GEBURTSDATUM-1⟧/.test(r.text) && /⟦ADRESSE-1⟧/.test(r.text), r.text); }
  { const r = f("Name Vorname Geburtsdatum\n\nTestfeld Mara Ilse 04.05.1978\nBrinkholm 11.12.1980\n\nOle Brinkholm zahlt."); soll(`${weg}, Zeilen mit zweitem Vornamen oder leerer Zelle: nichts lesbar`, !noch(r.text).length, r.text); }
  { const r = f("Name Testfeld\nVorname Mara\nGeburtsdatum 04.05.1978"); soll(`${weg}, Beschriftung links: nichts lesbar`, !noch(r.text).length, r.text); }
  { const t = "Name\tMenge\tPreis\nSchrauben\t12\t4,80 €\nWinkel\t3\t9,10 €\n\nStadtwerke Beispielhausen GmbH, Name und Vorname bitte angeben.\nIm Winter gilt Tarif B."; const r = f(t); soll(`${weg}, Warentabelle und gewöhnlicher Satz bleiben lesbar`, r.text.includes(t), r.text); }
  { const r = f("jörg müller zahlt. Müller war da, Jörg auch.", ["Jörg Müller"]); soll(`${weg}, bekannte Person ohne Anrede: nichts lesbar`, !/müller|jörg/i.test(r.text), r.text); }
  { const r = f("Mara Müller-Lüdtke kommt. Mara ruft an, Lüdtke auch.", ["Mara Müller-Lüdtke"]); soll(`${weg}, bekannter Doppelname: kein Teil lesbar`, !/Mara|Müller|Lüdtke/.test(r.text), r.text); }
  { const r = f("Sehr geehrte Frau Mara Müller-Lüdtke,\nLüdtke zahlt morgen, Müller auch."); soll(`${weg}, Doppelname aus dem Brief selbst, danach nur ein Teil: verdeckt`, !/Mara|Müller|Lüdtke/.test(r.text) && !r.leck, r.text); }
  { const r = f("Mara Müller-Lüdtke kommt."); soll(`${weg}, Doppelname ohne Profil: kein Teil lesbar`, !/Mara|Müller|Lüdtke/.test(r.text), r.text); }
  { const r = f("Sehr geehrte Frau Mara Testfeld, IBAN DE89 3704 0044 0532 0130 00\na@b.test c@d.test e@f.test g@h.test"); soll(`${weg}, vier Mail-Adressen im Brief: Name und IBAN trotzdem verdeckt`, !/Testfeld|DE89|@/.test(r.text) && !r.leck, r.text); }
  { const r = f("Bitte an mara@example.test schreiben.", ["Mara Testfeld"]); soll(`${weg}, Mail-Adresse einer bekannten Person: ganz verdeckt`, /an ⟦MAIL-1⟧ schreiben/.test(r.text), r.text); }
  { const g = ["Mara Testfeld", "04.05.1978", "Fliederweg 17", "0170 1234567", "DE89 3704 0044 0532 0130 00"], roh = `${g[0]}, geb. ${g[1]}, ${g[2]}, Tel. ${g[3]}, IBAN ${g[4]}`, r = f(roh, g); soll(`${weg}, mehrere Angaben einer Person: jede ihr eigener Platzhalter, der Rückweg stimmt`, new Set(r.text.match(/⟦[A-Z]+-\d+⟧/g)).size === 5 && zurueck(r.text, r.map) === roh, r.text); }
}
{ const r = B.auftragMaskierenBreit(p, [st(tab(";")), st("Testfeld hat angerufen.", "D02")], { verdecken: [], bleibt: [] }); soll("Name aus der Tabelle gilt im ganzen Auftrag, mit demselben Platzhalter", !noch(r.stuecke[1].fassung).length && r.stuecke[0].fassung.includes(/⟦[A-Z]+-\d+⟧/.exec(r.stuecke[1].fassung.split("\n").pop())?.[0] || "-"), r.stuecke[1].fassung); }
{ // Quellen: Personen der Akte über den Rahmen, sichere volle Namen in „betrifft“
  const d = (wert, sicher) => ({ pfad: wert, felder: { betrifft: { wert, sicher, grund: "", quelle: "regel" } } });
  const P = existsSync(`${W}/src/personen-bekannt.ts`) ? await laden("src/personen-bekannt.ts") : null; P?.haushaltMerken({ name: "Probe", personen: [{ vorname: "Jörg", name: "Müller", anrede: "Herr" }] });
  const n = P?.bekanntePersonen([d("Ilva Sandmoor", true), d("Forschung", true), d("Bernd Offen", false)]) || [];
  soll("bekannte Personen: Akte und sicheres „betrifft“, dazu der Nachname, sonst nichts", n.join("|") === "Jörg Müller|Ilva Sandmoor|Müller|Sandmoor", n.join("|"));
  P?.haushaltMerken({ name: "Probe", personen: [{ vorname: "Anna-Lena", name: "Müller-Lüdtke", anrede: "Frau" }, { vorname: "Ole", name: "Winter", anrede: "Herr" }, { vorname: "Jörg", name: "Müller", anrede: "Herr" }] }); const alle = P?.bekanntePersonen([]) || [];
  for (const [weg, f] of Object.entries(WEGE)) { const da = ["Lüdtke zahlt.", "lüdtke zahlt.", "Rechnung Lüdtke 2026", "LÜDTKE", "Müller kommt.", "müller kommt.", "Lena kommt."].filter((t) => /lüdtke|müller|lena/i.test(f(t, alle).text)); soll(`${weg}, ein Teil eines Doppelnamens allein: verdeckt`, !da.length, da.join(" · ")); const w = f("Im Winter gilt Tarif B.", alle).text; soll(`${weg}, „Im Winter“ bleibt trotz Familienname Winter`, w.includes("Im Winter gilt"), w); }
  { const alt = globalThis.window; let ruf = 0; globalThis.window = { DO_RAHMEN: { name: "Akte", uebergeben: async () => ({ ok: true }), haushalt: () => (++ruf === 2 ? { name: "Probe", personen: [{ vorname: "Tjark", name: "Wolkenstein", anrede: "Herr" }] } : null) } };
    await P?.personenHolen?.(); const a = (P?.bekanntePersonen([]) || []).includes("Jörg Müller"); await P?.personenHolen?.(); const b = (P?.bekanntePersonen([]) || []).includes("Tjark Wolkenstein"); await P?.personenHolen?.(); const c = (P?.bekanntePersonen([]) || []).includes("Tjark Wolkenstein");
    soll("Personen frisch vor jedem Auftrag; antwortet die Akte mit null, gilt der letzte Stand", ruf === 3 && a && b && c, `${ruf} ${a} ${b} ${c}`); if (alt === undefined) delete globalThis.window; else globalThis.window = alt; }
  { const alt = globalThis.window, jetzt = Date.now; let h = null, fragen = 0; const nein = () => { fragen++; return false; }, ja = () => { fragen++; return true; };
    soll("ohne Rahmen: kein Anhalten", (await P?.personenBereit?.(nein)) === null); P?.haushaltMerken(null); globalThis.window = { DO_RAHMEN: { name: "Akte", uebergeben: async () => ({ ok: true }), haushalt: () => h } };
    const a = await P?.personenBereit?.(ja), b = await P?.personenBereit?.(ja), f0 = fragen; Date.now = () => jetzt() + 11000; const c = await P?.personenBereit?.(nein), d = await P?.personenBereit?.();
    soll("Akte noch nie geladen: der Auftrag hält an, erst später fragt er, ein Nein hält weiter an", [a, b, c, d].every((x) => x === "Die Akte lädt noch – bitte gleich noch einmal.") && f0 === 0 && fragen === 1, [a, b, c, d, fragen].join("|"));
    h = { name: "Probe", personen: [] }; const e = await P?.personenBereit?.(nein); h = null; const g = await P?.personenBereit?.(nein); soll("Akte geladen: es geht los, auch wenn sie danach einmal null sagt", e === null && g === null && fragen === 1);
    P?.haushaltMerken(null); const k = await P?.personenBereit?.(ja), l = await P?.personenBereit?.(nein); soll("Akte ohne Personen: ein ausdrückliches Ja gilt für die Sitzung", k === null && l === null && fragen === 2);
    Date.now = jetzt; if (alt === undefined) delete globalThis.window; else globalThis.window = alt; }
  P?.haushaltMerken({ name: "Probe", personen: [{ vorname: "Jörg", name: "Müller", anrede: "Herr" }] });
  const c = O.organizerTor(p, []).verdecken("jörg müller zahlt", {}); soll("Co-Pilot kennt die Personen der Akte", !/müller/i.test(c.text), c.text); P?.haushaltMerken(null);
}
if (B.tabellenWerte) { const ab = performance.now(); for (const t of ["Name Vorname\n" + "Testfeld Mara\n".repeat(60000), "Name\t".repeat(50000), "Name;Vorname\n".repeat(40000)]) B.tabellenWerte(t); for (const t of ["a@".repeat(100000), `${"a.".repeat(100000)}@b`, `x@${"a-".repeat(100000)}`]) B.mailWerte(t); const ms = Math.round(performance.now() - ab); soll(`sehr lange Texte in ${ms} ms (kein Hänger)`, ms < 3000); }
console.log(`Tabellen und bekannte Personen: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
