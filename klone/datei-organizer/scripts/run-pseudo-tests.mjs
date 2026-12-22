// Probe Pseudonymisierer (Kern, ohne Browser): Auftrag aus drei erfundenen Dateien, gleiche Platzhalter über alle Dateien,
// nichts Persönliches im Ordner für die KI, Rückweg, Bildstellen, Flächen, ZIP/Word, kein Netzweg.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { auftragMaskierenBreit, eigenerAuftrag } from "../lib/maske-breit.ts";
import { auftragText, kiDateien, antwortenZurueck, stellenImBild, kennzeichenImBild, kennung, allesInEinerDatei } from "../lib/pseudo/auftrag.ts";
import { box, drin, inBox, anfasserZiehen, vieleckDoppeltipp, Verlauf, ausPixeln } from "../lib/pseudo/flaechen.ts";
import { zipBauen, docxBauen } from "../lib/pseudo/pakete.ts";
import { rueckwegPruefen, gesamt } from "../lib/pseudo/rueckweg.ts";
import { sauber } from "../lib/pseudo/auftrag.ts";
import { zipEintrag, officeText } from "../lib/zip.ts";
import { runMaskeSelfTests } from "../lib/maske/maske.ts";

const welt = {};
new Function("window", "self", "globalThis", readFileSync("src/public/vendor/maske/25_pseudonym.js", "utf8"))(welt, welt, welt);
const p = welt.SbkimPseudonym || globalThis.SbkimPseudonym;
assert.ok(p, "Modul 25 hat sich nicht angemeldet");
let n = 0;
const ok = (name, bed, mehr = "") => { assert.ok(bed, `${name}${mehr ? ` – ${mehr}` : ""}`); n++; console.log(`🟢 ${name}`); };

for (const t of runMaskeSelfTests(p)) ok(`Maske (Familienakte): ${t.label}`, t.passed, t.summary);

// Erfundene Unterlagen: Brief des Vermieters, Nutzungsvereinbarung, AGB.
const brief = "Sehr geehrte Frau Mara Testfeld,\nIhre Wohnung Lindenweg 12, 12345 Musterstadt: Nachzahlung 412,50 € bis 31.12.2026.\nIBAN DE89 3704 0044 0532 0130 00. Mit freundlichen Grüßen Ole Brink, Hausverwaltung Brink";
const vereinbarung = "Nutzungsvereinbarung zwischen Ole Brink und Mara Testfeld über den Stellplatz.\nKundennummer: KD-2024-118833. Telefon 0170 1234567.";
const agb = "Allgemeine Geschäftsbedingungen der Schirmchen Versicherung GmbH\n§ 5 Abs. 2: Nachzahlungen sind binnen 30 Tagen fällig.";
const stuecke = [brief, vereinbarung, agb].map((text, i) => ({ kennung: kennung(i), pfad: `Datei ${i}.txt`, art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }));
const r = auftragMaskierenBreit(p, stuecke, { verdecken: [], bleibt: [] });
const geheim = ["Mara", "Testfeld", "Ole Brink", "Lindenweg 12", "12345 Musterstadt", "DE89", "KD-2024-118833", "0170 1234567"];
for (const s of r.stuecke) ok(`${s.kennung} ohne Klartext`, !geheim.some((g) => s.fassung.includes(g)) && !s.leck, geheim.filter((g) => s.fassung.includes(g)).join(", "));
const tokMara = Object.keys(r.map).find((k) => r.map[k] === "Mara Testfeld");
ok("Gleiche Person, gleicher Platzhalter in Brief und Vereinbarung", tokMara && r.stuecke[0].fassung.includes(tokMara) && r.stuecke[1].fassung.includes(tokMara), tokMara);
ok("AGB: Firma, Paragraf, Betrag und Frist bleiben lesbar", r.stuecke[2].fassung.includes("Schirmchen Versicherung GmbH") && r.stuecke[0].fassung.includes("412,50 €") && r.stuecke[0].fassung.includes("31.12.2026"));

const wahl = { ziel: "antwort", stile: ["freundlich", "kurz"], frei: eigenerAuftrag(p, "Bitte um Ratenzahlung.", r.map, { verdecken: [], bleibt: [] }).frei, brief: "D01" };
const dateien = kiDateien(wahl, r.stuecke);
const alles = dateien.map((d) => d.text).join("\n");
ok("Ordner für die KI: kein Klarwert, kein echter Dateiname, keine Zuordnung", !geheim.some((g) => alles.includes(g)) && !alles.includes("Datei 0.txt") && !Object.values(r.map).some((v) => v.length > 3 && alles.includes(v)));
ok("Auftrag nennt Stil und Brief", alles.includes("freundlich und zugewandt") && alles.includes("D01 (Brief)") && alles.includes("Ratenzahlung"));
ok("Eine Datei für die KI enthält alle drei", ["## D01", "## D02", "## D03"].every((k) => allesInEinerDatei(wahl, r.stuecke).includes(k)));
const weg = kiDateien(wahl, r.stuecke.map((s, i) => (i === 2 ? { ...s, weglassen: true } : s)));
ok("Abgewählte Datei geht nicht hinaus", !weg.some((d) => d.name === "D03.txt") && !weg.find((d) => d.name === "ALLES-IN-EINER-DATEI.md").text.includes("## D03"));

// Eigener Auftrag (Fälle aus PseudoDoc f4bcd84, hier über den Weg der App: breite Maske + freiVerdecken, `eigenerAuftrag`)
{
  const korr = { verdecken: [], bleibt: [] };
  const hinaus = (frei) => { const w = { ziel: "frei", stile: [], frei, brief: "D01" }; return [auftragText(w, r.stuecke), allesInEinerDatei(w, r.stuecke), ...kiDateien(w, r.stuecke).map((d) => d.text)].join("\n"); };
  const text = "Schreib an Frau Petra Musterfrau, Telefon 0171 9876543, sie zahlt auf DE02 1203 0000 0000 2020 51. Mara Testfeld soll drei Raten bekommen.";
  const klar = ["Petra", "Musterfrau", "0171", "9876543", "DE02", "2020 51", "Mara", "Testfeld"];
  const steht = (t, l = klar) => l.filter((k) => t.includes(k));
  let abgefangen = "", abbruch = "";
  try { abgefangen = hinaus(text); } catch (e) { abbruch = String(e.message); }
  ok("Eigener Auftrag unverdeckt: Abbruch, nichts im Klartext", abbruch && !steht(abgefangen + abbruch).length, steht(abgefangen).join(", "));
  for (const [was, falsch] of [["mit eingetippter Marke", `⟦PSEUDONYMISIERT v1⟧ ${text}`], ["als selbst gebautes Objekt", { text }], ["als Kopie eines verdeckten Texts", { ...eigenerAuftrag(p, text, r.map, korr).frei, text }]])
    assert.throws(() => hinaus(falsch), /nicht verdeckt/, was);
  ok("Marke, eigenes Objekt und Kopie gelten nicht als verdeckt", true);
  const f = eigenerAuftrag(p, text, r.map, korr);
  const t = hinaus(f.frei);
  ok("Eigener Auftrag verdeckt: Name, Telefon, IBAN nicht im Klartext", f.leck === null && !steht(t).length && t.includes("drei Raten bekommen"), steht(t).join(", ") + " | " + f.frei?.text);
  ok("Eigener Auftrag: gleiche Person, gleicher Platzhalter wie in den Dateien", f.frei.text.includes(tokMara), f.frei.text);
  ok("Eigener Auftrag: Rückweg mit der erweiterten Zuordnung", antwortenZurueck(p, [{ name: "a.md", text: f.frei.text }], f.map)[0].text === text, antwortenZurueck(p, [{ name: "a.md", text: f.frei.text }], f.map)[0].text);
  const frei = (x, k = korr) => eigenerAuftrag(p, x, r.map, k).frei.text;
  const drei = Object.keys(r.map).slice(0, 3).join(" ");
  for (const [was, x, l] of [
    ["Marke davor", `⟦PSEUDONYMISIERT v1⟧ ${text}`, klar], ["drei Platzhalter davor", `${drei} ${text}`, klar], ["Klammer dahinter", "Mara Testfeld ⟧ zahlt", klar],
    ["erfundener Platzhalter als Hülle", "⟦TEL-01719876543⟧", ["9876543"]], ["Nullbreiten-Zeichen", "Frau Mus\u200Bterfrau", klar],
    ["Nachname allein", "Testfeld soll zahlen", klar], ["Vorname allein", "Sag Mara Bescheid", klar], ["klein geschrieben", "frag mara testfeld", ["mara", "testfeld"]],
    ["Telefon mit Klammern", "ruf (0171) 9876543 an", klar], ["Telefon ohne Lücke", "ruf 01719876543 an", klar], ["IBAN mit Tippfehler", "auf DE03 1203 0000 0000 2020 51", ["DE03", "1203", "2020"]], ["IBAN klein, ohne Lücke", "auf de02120300000000202051", ["de02", "2020"]],
    ["Mail", "an petra@example.org", ["petra", "example"]]]) ok(`Eigener Auftrag, ${was}: verdeckt`, !steht(frei(x), l).length, frei(x));
  ok("Eigener Auftrag: bekannte Platzhalter bleiben stehen", frei(`Nenne ${drei} nicht.`) === `Nenne ${drei} nicht.`, frei(`Nenne ${drei} nicht.`));
  ok("Eigener Auftrag: Datum, Betrag und Bitte bleiben lesbar", frei("Bitte um Ratenzahlung in drei Raten bis 01.12.2026, je 137,50 €.") === "Bitte um Ratenzahlung in drei Raten bis 01.12.2026, je 137,50 €.", frei("Bitte um Ratenzahlung in drei Raten bis 01.12.2026, je 137,50 €."));
  ok("Eigener Auftrag: „darf bleiben“ gilt auch hier", frei("Ole Brink fragen", { verdecken: [], bleibt: ["Ole Brink"] }) === "Ole Brink fragen", frei("Ole Brink fragen", { verdecken: [], bleibt: ["Ole Brink"] }));
  ok("Eigener Auftrag leer: Auftrag geht ohne", ["", "  ", null].every((x) => hinaus(x).includes("# Auftrag")) && eigenerAuftrag(p, " ", r.map, korr).frei === null);
  ok("Eigener Auftrag: unbekannter Name ohne Anrede und Aktenzeichen (breite Maske)", !/Hauke|Deichgraf|77\/26/.test(frei("Vereinbarung mit Hauke Deichgraf, Az. 4 O 77/26 beachten")), frei("Vereinbarung mit Hauke Deichgraf, Az. 4 O 77/26 beachten"));
  ok("Eigener Auftrag ohne Maske: Leck, nichts geht hinaus", eigenerAuftrag(null, text, r.map, korr).frei === null && !!eigenerAuftrag(null, text, r.map, korr).leck);
}

// Zweiter Durchgang mit „darf bleiben“
const r2 = auftragMaskierenBreit(p, stuecke, { verdecken: ["Stellplatz"], bleibt: ["Hausverwaltung Brink"] });
ok("Korrektur: „immer verdecken“ greift", !r2.stuecke[1].fassung.includes("Stellplatz"));

// Rückweg
const antwort = `⟦PSEUDONYMISIERT v1⟧\nSehr geehrter ${Object.keys(r.map).find((k) => r.map[k] === "Ole Brink")},\nich, ${tokMara}, bitte um Ratenzahlung. ⟦NAME-77⟧`;
const z = antwortenZurueck(p, [{ name: "antwort.md", text: antwort }], r.map)[0];
ok("Zurückgeführt: echte Namen wieder drin", z.text.includes("Ole Brink") && z.text.includes("Mara Testfeld") && !z.text.startsWith("⟦PSEUDONYMISIERT"));
ok("Unbekannter Platzhalter wird gemeldet", z.offen.join() === "⟦NAME-77⟧" && z.name === "antwort (zurückgeführt).md");

// Bilder: Wörter aus der Texterkennung
const w = (text, x) => ({ text, x0: x, y0: 10, x1: x + 40, y1: 30 });
const woerter = [w("Frau", 0), w("Mara", 50), w("Testfeld,", 100), w("IBAN", 150), w("DE89", 200), w("3704", 250), w("0044", 300), w("0532", 350), w("0130", 400), w("00", 450), w("KN-AB", 500), w("123", 550)];
const stellen = stellenImBild(woerter, Object.values(r.map));
ok("Bild: Name und IBAN (über mehrere Wörter) gefunden", stellen.some((s) => s.x <= 50 && s.x + s.w >= 140) && stellen.some((s) => s.x <= 200 && s.x + s.w >= 490), JSON.stringify(stellen));
ok("Bild: Wort „Frau“ bleibt frei", !stellen.some((s) => s.x < 40 && s.x + s.w < 60));
ok("Bild: Kennzeichen erkannt", kennzeichenImBild(woerter).length === 1);

// Flächen
const f = ausPixeln({ x: 100, y: 50, w: 200, h: 100 }, 1000, 500, "test");
ok("Fläche relativ zum Bild", Math.abs(f.x - 0.1) < 1e-9 && Math.abs(f.h - 0.2) < 1e-9 && drin(f, 0.2, 0.2) && !drin(f, 0.5, 0.5));
ok("Anfasser: Ecke rechts unten vergrößert", JSON.stringify(anfasserZiehen({ x: 0, y: 0, w: 1, h: 1 }, 4, 0.5, 0.5)) === JSON.stringify({ x: 0, y: 0, w: 1.5, h: 1.5 }));
ok("Anfasser über die Kante gezogen dreht nicht um", anfasserZiehen({ x: 0.2, y: 0.2, w: 0.1, h: 0.1 }, 0, 0.3, 0).w > 0);
const ell = { id: "e", art: "ellipse", x: 0, y: 0, w: 1, h: 1 };
ok("Ellipse: Mitte drin, Ecke nicht", drin(ell, 0.5, 0.5) && !drin(ell, 0.02, 0.02));
const vier = { id: "v", art: "vieleck", punkte: [[0, 0], [1, 0], [1, 1], [0, 1]] };
const fuenf = vieleckDoppeltipp(vier, [0.5, 0.001], 0.02);
ok("Vieleck: Doppeltipp auf Linie setzt Punkt", fuenf && fuenf.punkte.length === 5);
ok("Vieleck: Doppeltipp auf Punkt nimmt ihn weg", vieleckDoppeltipp(fuenf, [0.5, 0.001], 0.02).punkte.length === 4);
ok("Vieleck: unter drei Punkte geht nicht", vieleckDoppeltipp({ ...vier, punkte: vier.punkte.slice(0, 3) }, [0, 0], 0.02) === null);
const gross = inBox(vier, { x: 0, y: 0, w: 2, h: 2 });
ok("Vieleck: Rahmen skaliert die Punkte", JSON.stringify(box(gross)) === JSON.stringify({ x: 0, y: 0, w: 2, h: 2 }));
const v = new Verlauf(2); v.merken(1); v.merken(2); v.merken(3);
ok("Rückgängig: höchstens N Schritte, Wiederholen", v.rueck(4) === 3 && v.rueck(3) === 2 && v.rueck(2) === null && v.wieder(2) === 3);

// ZIP und Word
const zip = zipBauen([{ name: "a.txt", daten: "Hallo ⟦NAME-1⟧" }, { name: "b/c.txt", daten: "zwei" }]);
ok("ZIP lesbar", new TextDecoder().decode(await zipEintrag(zip, "a.txt")) === "Hallo ⟦NAME-1⟧" && new TextDecoder().decode(await zipEintrag(zip, "b/c.txt")) === "zwei");
ok("ZIP: gleicher Inhalt, gleiche Bytes", Buffer.compare(Buffer.from(zip), Buffer.from(zipBauen([{ name: "a.txt", daten: "Hallo ⟦NAME-1⟧" }, { name: "b/c.txt", daten: "zwei" }]))) === 0);
const doc = docxBauen("# Antwort\nSehr geehrter Herr Brink,\n**wichtig** & <klar>");
const docText = await officeText(doc, "x.docx");
ok("Word-Datei: Text kommt heraus", docText.includes("Sehr geehrter Herr Brink,") && docText.includes("wichtig & <klar>"), docText);

// Rückweg-Prüfung (Kern aus PseudoDoc, mit Pin)
{
  const map = { "⟦NAME-1⟧": "Mara Testfeld" };
  const gut = rueckwegPruefen("Hallo ⟦NAME-1⟧", "Hallo Mara Testfeld", map, "Brief an ⟦NAME-1⟧");
  ok("Rückweg sauber erkannt", gesamt(gut) === "ok", JSON.stringify(gut));
  const schlecht = rueckwegPruefen("Hallo ⟦NAME-7⟧, zahle an DE02 1203 0000 0000 2020 51", "Hallo ⟦NAME-7⟧, zahle an DE02 1203 0000 0000 2020 51\u200B", map, "Brief an ⟦NAME-1⟧");
  const k = schlecht.map((x) => x.kennung);
  ok("Rückweg: erfundener Platzhalter, neue IBAN, unsichtbares Zeichen", ["PLATZHALTER-ERFUNDEN", "NEUE-IBAN", "UNSICHTBARE-ZEICHEN"].every((x) => k.includes(x)) && gesamt(schlecht) === "achtung", k.join(","));
  ok("Unsichtbare Zeichen gehen nicht hinaus", sauber("a\u200Bb\u202Ec") === "abc");
}

// Gerätetest Klaus 29.11.2026 (erfundene Werte): Vorname allein, Straße aus der Texterkennung und Kennzeichen über den Weg von „Mit großer KI sortieren“.
{
  const ocr = ["Herrn\nMara Testfeld\nM ä rchenweg14\n12345 Musterstadt\nKennzeichen: XY AB 1234 XY C 1932", "Kontoinhaber Mara Testfeld\nMit freundlichen Grüßen\nMara"].map((text, i) => ({ kennung: kennung(i), pfad: `Scan ${i}.txt`, art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }));
  const g = auftragMaskierenBreit(p, ocr, { verdecken: [], bleibt: [] });
  const klar = ["Mara", "Testfeld", "rchenweg", "Märchenweg", "XY AB 1234", "XY C 1932"];
  for (const s of g.stuecke) ok(`Gerätetest ${s.kennung}: Vorname, Straße, Kennzeichen verdeckt`, !klar.some((x) => s.fassung.includes(x)) && !s.leck, klar.filter((x) => s.fassung.includes(x)).join(", ") + " :: " + s.fassung);
}
// Kein Netzweg in Kern und Oberfläche des Pseudonymisierers
const ohneNetz = (datei) => { const q = readFileSync(datei, "utf8").replace(/\/\/.*$/gm, ""); return !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|import\(\s*["']https?:/.test(q); };
const dateienOhneNetz = [...readdirSync("lib/pseudo").map((d) => `lib/pseudo/${d}`), ...readdirSync("src/pseudo").filter((d) => /\.tsx?$/.test(d)).map((d) => `src/pseudo/${d}`)];
for (const d of dateienOhneNetz) ok(`Kein Netzaufruf: ${d}`, ohneNetz(d));
console.log(`Pseudonymisierer: ${n} grün`);
