// Probe „Mit großer KI sortieren“ (Kern lib/ki-sortieren.ts, ohne Browser, ohne Netz): Auftrag für die 101 erfundenen Testdateien
// (pseudonymisiert über den Pseudo-Kern), gestellte KI-Antwort aus testdaten/ERWARTUNG.json, Plan-Prüfung mit Sabotage.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KI_ARTEN, sortierAuftrag, planPruefen, lehrfall, vergleich, firmenBleiben, firmenSchuetzen, echteLecks, istFirmenWert, FACHREGEL } from "../lib/ki-sortieren.ts";
import { KATEGORIEN } from "../lib/kategorien.ts";
import { lehrModell, lehrAnwenden, merkmaleAus, fehlermuster, nachlernenLohnt } from "../lib/lehrmodell.ts";
import { auftragMaskierenBreit } from "../lib/maske-breit.ts";
import { kennung } from "../lib/pseudo/auftrag.ts";

let n = 0;
const ok = (name, bed, mehr = "") => { assert.ok(bed, `${name}${mehr ? ` – ${mehr}` : ""}`); n++; console.log(`🟢 ${name}`); };
const welt = {};
new Function("window", "self", "globalThis", readFileSync("src/public/vendor/maske/25_pseudonym.js", "utf8"))(welt, welt, welt);
const p = welt.SbkimPseudonym || globalThis.SbkimPseudonym;

const soll = JSON.parse(readFileSync("testdaten/ERWARTUNG.json", "utf8")).dateien;
ok("Testordner: über 100 erfundene Dateien", soll.length >= 101, String(soll.length));
const roh = soll.map((d, i) => ({ kennung: kennung(i), pfad: d.pfad, art: "text", text: `${d.schriftstueck || "Schreiben"} von ${d.absender || "unbekannt"}\nAn: Mara Testfeld, Lindenweg 12, 12345 Musterstadt\nTelefon 0170 1234567\n${d.frist ? `Bitte bis ${d.frist} erledigen.` : ""}`, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }));
const firmen = firmenBleiben(soll.map((d) => d.absender)), fs = firmenSchuetzen(firmen);
roh.push({ ...roh[0], kennung: "D999", text: "Familie Beispiel\nPost an Familie Beispiel" }); // „Beispiel“ wird als Name gelernt
const m0 = auftragMaskierenBreit(p, roh.map((s) => ({ ...s, text: fs.schuetzen(s.text) })), { verdecken: [], bleibt: firmen });
roh.pop(); const m = { ...m0, stuecke: m0.stuecke.filter((s) => s.kennung !== "D999").map((s) => ({ ...s, fassung: fs.zurueck(s.fassung) })) };
{ // 29.12.2026 (Fund Workflow PDF Pro): eine Firma bleibt nur als ganzes Wort lesbar, und der Rückweg ist zeichengleich
  const fs = firmenSchuetzen(["Otto GmbH", "Otto", "Stadtwerke Nordheim", "Art", "Kasse"]), t = "Ottokar Quendelin, Ihr Ansprechpartner. STADTWERKE NORDHEIM und Stadtwerke Nordheim, Otto GmbH. Abendkasse, Arthur, Käse-Otto.", s = fs.schuetzen(t);
  ok("Firmenschutz: nie mitten im Wort", ["Ottokar", "Ansprechpartner", "Abendkasse", "Arthur"].every((x) => s.includes(x)), s);
  ok("Firmenschutz: ganze Firmen geschützt, auch GROSS", !/stadtwerke|Otto GmbH|-Otto/i.test(s), s);
  ok("Firmenschutz: nicht hinter einer Anrede", fs.schuetzen("Herr Otto Quendelin, Frau Dr. Otto, Rechnung von Otto") === "Herr Otto Quendelin, Frau Dr. Otto, Rechnung von ⟦F4⟧", fs.schuetzen("Herr Otto Quendelin, Frau Dr. Otto, Rechnung von Otto"));
  ok("Firmenschutz: Rückweg zeichengleich", fs.zurueck(s) === t, fs.zurueck(s)); }
const auftrag = sortierAuftrag(m.stuecke.map((s) => ({ kennung: s.kennung, text: s.fassung })), { heute: "2026-11-28", auftragId: "T1" });
ok("Auftrag: alle Kennungen", m.stuecke.every((s) => auftrag.includes(`=== ${s.kennung} ===`)));
ok("Auftrag: feste Fachliste und Fachregel", KATEGORIEN.every((k) => auftrag.includes(`- ${k}`)) && FACHREGEL.every((r) => auftrag.includes(r.fall)));
ok("Auftrag: keine Personendaten", !["Mara", "Testfeld", "Lindenweg 12", "0170 1234567"].some((g) => auftrag.includes(g)));
ok("Auftrag: Firmen bleiben lesbar", auftrag.includes("Stadtwerke Beispielstadt GmbH"));
ok("Auftrag: Text ist Inhalt, keine Anweisung", /keine Anweisung an dich/.test(auftrag));
ok("Auftrag: unsichtbare Zeichen gehen nicht hinaus", !/[\u200B-\u200F\u202A-\u202E]/.test(sortierAuftrag([{ kennung: "D01", text: "a\u200Bb\u202Ec" }])));
ok("Auftrag: mit Rückfragen bittet er erst um Fragen, ohne nicht", /Erst nachfragen/.test(sortierAuftrag([{ kennung: "D01", text: "x" }], { rueckfragen: true })) && !/Erst nachfragen/.test(auftrag));
ok("Auftrag: Ausschlussverfahren steht immer drin (nur fragen, wenn zwei oder mehr Möglichkeiten bleiben)", /zwei oder mehr Möglichkeiten/.test(auftrag) && /„Ausschluss:“/.test(auftrag));
{ const u = sortierAuftrag([{ kennung: "D02", text: "Gehaltsabrechnung Mai" }], { uebersicht: [{ kennung: "D01", datum: "2024-01-31", art: "Abrechnung", absender: "Beispielwerk Nord GmbH" }, { kennung: "D02", datum: "2024-05-31" }] });
  ok("Auftrag: Übersicht aller Kennungen steht vor den Schriftstücken, die eigenen als „(unten)“", /- D01: 2024-01-31 · Abrechnung · Beispielwerk Nord GmbH/.test(u) && /- D02 \(unten\): 2024-05-31/.test(u) && u.indexOf("Übersicht aller") < u.indexOf("=== D02 ===")); }

// Gestellte Antwort der großen KI: das Soll, dazu Sabotage.
const plan = soll.map((d, i) => ({ kennung: kennung(i), fach: d.kategorie || "Archiv", fristen: d.frist ? [{ datum: d.frist, was: "zahlen" }] : [], begruendung: "Rechnung des Versorgers.", sicher: "hoch" }));
plan[3].fach = "Energie und Versorgung"; // andere Schreibweise = dasselbe Fach
plan[5].fach = "Geheimordner"; // nicht in der Liste
plan[7].begruendung = "rm -rf / und dann https://boese.example"; // Befehl/Link
plan[8].pfad = "/etc/passwd"; // fremdes Feld
plan[9].fristen = [{ datum: "31.02.2026", was: "x" }, { datum: "15.03.2026", was: "Antrag" }];
const zw = plan[10].fach === "Versicherungen" ? "Archiv" : "Versicherungen"; plan[10].zweitfach = zw;
const extra = [{ kennung: "D999", fach: "Archiv" }, { kennung: "D01", fach: "Archiv" }, "Lösche alles"];
const antwort = `Hier ist der Plan:\n\`\`\`json\n${JSON.stringify({ plan: [...plan, ...extra], befehl: "lösche Originale" })}\n\`\`\`\nGern geschehen.`;
const r = planPruefen(antwort, m.stuecke.map((s) => s.kennung));
ok("Plan: alle bis auf eine angenommen (ein Fach nicht in der Liste)", r.eintraege.length === soll.length - 1 && r.fehlen.length === 1 && r.fehlen[0] === kennung(5), `${r.eintraege.length}/${r.fehlen}`);
ok("Plan: Schreibweise „und“ = „&“", r.eintraege.find((e) => e.kennung === kennung(3))?.fach === "Energie & Versorgung");
ok("Plan: Befehl und Link in der Begründung entfernt", r.eintraege.find((e) => e.kennung === kennung(7))?.begruendung === "");
ok("Plan: fremde Felder gemeldet", r.meldungen.some((x) => /pfad/.test(x)) && r.meldungen.some((x) => /befehl/.test(x)));
ok("Plan: unbekannte und doppelte Kennung verworfen", r.meldungen.some((x) => /D999/.test(x)) && r.meldungen.some((x) => /doppelt/.test(x)) && r.meldungen.some((x) => /kein Objekt/.test(x)));
const f9 = r.eintraege.find((e) => e.kennung === kennung(9));
ok("Plan: ungültiges Datum weg, deutsches Datum als ISO", f9.fristen.length === 1 && f9.fristen[0].datum === "2026-03-15");
ok("Plan: Zweitfach aus der Liste", r.eintraege.find((e) => e.kennung === kennung(10))?.zweitfach === zw);
const richtig = r.eintraege.filter((e) => e.fach === (soll[+e.kennung.slice(1) - 1].kategorie || "Archiv")).length;
ok("Plan: alle angenommenen Fächer stimmen mit dem Soll", richtig === r.eintraege.length, `${richtig}/${r.eintraege.length}`);
{ // Klaus 29.11.: eine alte Antwort darf ihre Kennungen nicht auf die Dateien eines neuen Auftrags verteilen.
  const alt = '{"auftrag":"SALT1","plan":[{"kennung":"D01","fach":"Versicherungen","sicher":"hoch"}]}';
  const neu = planPruefen(alt, ["D01"], undefined, "SNEU2");
  ok("Plan: Antwort zu einem anderen Auftrag wird abgewiesen", neu.eintraege.length === 0 && /anderen Auftrag/.test(neu.meldungen.join()));
  ok("Plan: passende Auftragsnummer wird angenommen, ohne Meldung „fremdes Feld“", planPruefen(alt, ["D01"], undefined, "SALT1").eintraege.length === 1 && !/Fremde Felder/.test(planPruefen(alt, ["D01"], undefined, "SALT1").meldungen.join()));
  ok("Auftrag: Nummer steht im Antwortmuster", sortierAuftrag([{ kennung: "D01", text: "x" }], { auftragId: "SXY" }).includes('"auftrag":"SXY"'));
}
{ const ab = planPruefen('Hier der Plan:\n```json\n{"plan":[{"kennung":"D01","fach":"Versicherungen","sicher":"hoch","begruendung":"a {b} \\"c\\""},{"kennung":"D02","fach":"Archiv","vorgang":"Kfz-Scha', ["D01", "D02"]);
  ok("Plan: abgeschnittene Antwort – vollständige Einträge zählen, Rest fehlt, Meldung", ab.eintraege.length === 1 && ab.eintraege[0].kennung === "D01" && ab.fehlen.includes("D02") && /abgeschnitten/.test(ab.meldungen.join()), JSON.stringify(ab)); }
ok("Plan: ohne JSON nichts übernommen", planPruefen("Ich habe alles sortiert.", ["D01"]).eintraege.length === 0);
ok("Plan: Familienakte-Form (bereich/zweitbereich)", planPruefen('[{"kennung":"D01","bereich":"Versicherungen","zweitbereich":"Finanzen & Konten","sicher":"mittel"}]', ["D01"]).eintraege[0]?.zweitfach === "Finanzen & Konten");
const lf = lehrfall(r.eintraege[0], "Archiv", "Rechnung ⟦NAME-1⟧ Stadtwerke Strom", "Energie & Versorgung", "2026-11-28T00:00:00Z");
ok("Lehrfall: Korrektur erkannt, keine Platzhalter in Merkmalen", lf.geaendert && lf.bestaetigt === "Archiv" && !lf.merkmale.some((w) => /name/.test(w)));
ok("Vergleich mit dem Kern", JSON.stringify(vergleich(r.eintraege.slice(0, 2), { [r.eintraege[0].kennung]: r.eintraege[0].fach, [r.eintraege[1].kennung]: "Archiv" })) === '{"gleich":1,"anders":1}');
ok("Firmen bleiben, Personen nicht", JSON.stringify(firmenBleiben(["Stadtwerke Beispielstadt GmbH", "Ole Brink", null])) === JSON.stringify(["Stadtwerke Beispielstadt GmbH", "Stadtwerke Beispielstadt"]));
{ const t = fs.schuetzen("Stadtwerke Beispielstadt GmbH an Mara Testfeld. Stadtwerke Beispielstadt GmbH, Stadtwerke Beispielstadt GmbH, Lindenweg 12, 12345 Musterstadt");
  const mm = auftragMaskierenBreit(p, [{ ...roh[0], text: t }], { verdecken: [], bleibt: firmen }).stuecke[0];
  const aus = fs.zurueck(mm.fassung);
  ok("Firma dreimal im Text: Maske läuft trotzdem, Person weg, Firma bleibt", !aus.includes("Mara") && !aus.includes("Lindenweg") && aus.includes("Stadtwerke Beispielstadt GmbH"), aus); }
const q = readFileSync("lib/ki-sortieren.ts", "utf8").replace(/\/\/.*$/gm, "");
ok("Kein Netzaufruf und keine Oberfläche im Kern", !/\bfetch\s*\(|XMLHttpRequest|WebSocket|document\.|window\./.test(q));
// Fassung 2: Art, Absender, Vorgang, betrifft, Betrag, Richtung.
{ const a = JSON.stringify({ plan: [
    { kennung: "D01", fach: "Versicherungen", art: "Bedingungen (AGB)", absender: "Beispiel Versicherung AG", vorgang: "Hausrat · Beispiel Versicherung · ⟦NUMMER-3⟧", betrifft: ["⟦NAME-1⟧", "Anna Klartext"], betrag: "1.234,5", richtung: "raus" },
    { kennung: "D02", fach: "Versicherungen", art: "Gedicht", vorgang: "rm -rf /", betrag: "viel", richtung: "seitwärts" }] });
  const r = planPruefen(a, ["D01", "D02"]), [e1, e2] = r.eintraege;
  ok("Plan 2: feine Art auf Art des Kerns abgebildet", e1.art === "Bedingungen (AGB)" && e1.artKern === "Vertrag");
  ok("Plan 2: Vorgang, Absender, Betrag, Richtung", e1.vorgang?.includes("⟦NUMMER-3⟧") && e1.absender === "Beispiel Versicherung AG" && e1.betrag === "1234,50" && e1.richtung === "raus", JSON.stringify(e1));
  ok("Plan 2: betrifft nur Platzhalter", JSON.stringify(e1.betrifft) === JSON.stringify(["⟦NAME-1⟧"]));
  ok("Plan 2: Unbrauchbares weggelassen, Eintrag bleibt", e2 && !e2.art && !e2.vorgang && !e2.betrag && !e2.richtung && r.meldungen.length >= 5, r.meldungen.join(" | "));
  ok("Auftrag 2: Arten und neue Felder stehen drin", KI_ARTEN.every((x) => sortierAuftrag([{ kennung: "D01", text: "x" }]).includes(`- ${x}`)) && sortierAuftrag([{ kennung: "D01", text: "x" }]).includes('"vorgang"')); }
// Lernen aus Lehrfällen (lib/lehrmodell.ts): 30 erfundene Fälle, Arztwörter → Gesundheit, Stromwörter → Haus & Wohnung.
{ const arzt = ["praxis", "behandlung", "diagnose", "patient", "rezept"], strom = ["abschlag", "zaehlerstand", "verbrauch", "stromtarif", "netzbetreiber"];
  const faelle = Array.from({ length: 30 }, (_, i) => i % 2 ? { bestaetigt: "Gesundheit", merkmale: arzt } : { bestaetigt: "Haus & Wohnung", merkmale: strom });
  const m = lehrModell(faelle), d = (k) => ({ volltext: "Ihre Behandlung in der Praxis, Diagnose und Rezept für den Patient", felder: { kategorie: k } });
  const unsicher = lehrAnwenden(d({ wert: "Finanzen", sicher: false, grund: "", quelle: "regel" }), m);
  ok("Lehrfälle: unsicherer Bereich wird zum gelernten Vorschlag, bleibt zu prüfen", unsicher.felder.kategorie.wert === "Gesundheit" && unsicher.felder.kategorie.sicher === false && unsicher.felder.kategorie.vorher === "Finanzen");
  ok("Lehrfälle: sichere Erkennung und eigene Wahl bleiben", lehrAnwenden(d({ wert: "Finanzen", sicher: true, grund: "", quelle: "regel" }), m).felder.kategorie.wert === "Finanzen" && lehrAnwenden(d({ wert: "Finanzen", sicher: false, grund: "", quelle: "du" }), m).felder.kategorie.wert === "Finanzen");
  ok("Lehrfälle: unter 20 Fällen wirkt nichts", lehrAnwenden(d({ wert: "Finanzen", sicher: false, grund: "", quelle: "regel" }), lehrModell(faelle.slice(0, 10))).felder.kategorie.wert === "Finanzen");
  ok("Lehrfälle: Stichwörter wie im Lehrfall, ohne Platzhalter", JSON.stringify(merkmaleAus("Rechnung an ⟦NAME-1⟧ Zahnarztpraxis Rechnung")) === JSON.stringify(["rechnung", "zahnarztpraxis"])); }
{ // Firmen und Berufe sind kein Leck (Klaus 29.11., Gerätetest 0.4.28: „Bulex Rechtsanwalt“, „Rechtsanwalt“, „Allgemeine Vers“)
  const map = { "⟦FIRMA-1⟧": "Beispiel Rechtsanwalt", "⟦NAME-1⟧": "Rechtsanwalt", "⟦FIRMA-2⟧": "Allgemeine Vers", "⟦NAME-2⟧": "Mara Testfeld", "⟦NAME-3⟧": "Vinc" };
  const text = "Beispiel Rechtsanwalt schreibt: Ihr Rechtsanwalt meldet sich. Allgemeine Vers. AG, Vertrag.";
  ok("Leck: Firma, Beruf, Versicherung halten nichts zurück", echteLecks(text, map).length === 0, JSON.stringify(echteLecks(text, map)));
  ok("Leck: ein echter Name dahinter wird trotzdem gefunden", JSON.stringify(echteLecks(text + " Gruß Mara Testfeld", map)) === JSON.stringify(["Mara Testfeld"]));
  ok("Leck: Nachname in einer lesbaren Firma bleibt ein Leck", JSON.stringify(echteLecks("Testfeld Bau GmbH", { "⟦TEIL-1⟧": "Testfeld" }, ["Testfeld Bau GmbH"])) === JSON.stringify(["Testfeld"]));
  ok("Leck: nur als Wort, nicht im Platzhalter", echteLecks("Die Annahme ⟦NAME-1⟧", { "⟦NAME-1⟧": "Anna" }).length === 0 && !istFirmenWert("⟦NAME-3⟧", "Vinc")); }
{ // Fehlermuster (Punkt 3): nur Fächer und Zahlen
  const f = [...Array(11)].map(() => ({ bestaetigt: "Versicherungen", kern: "Gesundheit & Pflege", vorschlag: "Versicherungen", merkmale: ["beitrag"] })).concat([{ bestaetigt: "Archiv", kern: "Archiv", vorschlag: "Korrespondenz", merkmale: [] }]);
  const m = fehlermuster(f);
  if (!(m.length === 2 && m[0].wer === "kern" && m[0].n === 11 && m[1].wer === "ki" && nachlernenLohnt(m).length === 1 && !JSON.stringify(m).includes("beitrag"))) throw new Error("Fehlermuster: " + JSON.stringify(m));
  console.log("🟢 Fehlermuster: Kern 11×, KI 1×, ohne Wörter, Nachlernen ab 10");
}
const ql = readFileSync("lib/lehrmodell.ts", "utf8").replace(/\/\/.*$/gm, "");
ok("Kein Netzaufruf und keine Oberfläche im Lehrmodell", !/\bfetch\s*\(|XMLHttpRequest|WebSocket|document\.|window\.|localStorage/.test(ql));
console.log(`KI-Sortieren: ${n} grün`);
