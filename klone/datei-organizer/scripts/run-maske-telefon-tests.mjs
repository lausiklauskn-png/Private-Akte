// 0.4.54 (HS5 22.12.2026, Fund HS-WPP, Datenschutz): Telefonnummern mit Landesvorwahl und Klammern sind auf jedem Weg an die KI ganz verdeckt; ein sehr langer gespeicherter Wert
// lässt die Maske nicht abbrechen, und kein Fehlertext gibt einen Wert preis. Nur erfundene Daten.
//   node scripts/run-maske-telefon-tests.mjs                     → grün
//   node scripts/run-maske-telefon-tests.mjs --wurzel <alt>      → Gegenprobe gegen 0.4.51 a7eaa13: ROT (exit 1)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, "..");
const laden = (p) => import(pathToFileURL(`${W}/${p}`).href);
const B = await laden("lib/maske-breit.ts"), O = await laden("src/ki-organizer.ts");
const w = {}; new Function("window", "self", "globalThis", readFileSync(`${W}/src/public/vendor/maske/25_pseudonym.js`, "utf8"))(w, w, w); const p = w.SbkimPseudonym || globalThis.SbkimPseudonym;
let gruen = 0, rot = 0; const soll = (n, b, mehr = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${mehr ? ` – ${mehr}` : ""}`); } };
const st = (text) => ({ kennung: "D01", pfad: "D01", art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }), ohneKopf = (t) => t.replace(/^⟦PSEUDO[^⟧]*⟧\s*/, "");
const WEGE = {
  Auftrag: (t, werte = [], map = {}) => { const r = B.auftragMaskierenBreit(p, [st(t)], { verdecken: werte, bleibt: [] }, map); return { text: ohneKopf(r.stuecke[0].fassung), leck: r.stuecke[0].leck, map: r.map }; },
  Getippt: (t, werte = [], map = {}) => B.getipptVerdecken(p, t, map, { verdecken: werte, bleibt: [] }),
  "Co-Pilot": (t, werte = [], map = {}) => O.organizerTor(p, [], werte).verdecken(t, map),
};
const NUMMERN = ["+49 (0) 4321 987654", "+49(0)4321987654", "(04321) 987654", "(04321)987654", "0049 (0) 171 9876543", "0049 (0)171 9876543", "(0171) 987 65 43", "04321/987654", "04321 / 98 76 54", "0049 4321 987654", "+49 (4321) 987654", "(+49) 4321 987654", "(04321) 98 76-54", "+43 (0) 1 9876543", "(0 43 21) 98 76 54", "(0 43 21) 987654", "0 43 21 / 98 76 54", "04321.987654", "0171.987.65.43", "+49.4321.987654"];
const STRASSEN = ["Alte Straße 5", "Karl-Marx-Straße 5a", "Platz der Einheit 2", "Straße des 17. Juni 5", "Lerchenstieg 14"];
// Sonder-Leerzeichen, Unsichtbares, breite Ziffern (Fund der PA)
const ZEICHEN = { "U+202F": (v) => v.replace(/ /g, "\u202F"), "U+00A0": (v) => v.replace(/ /g, "\u00A0"), "U+2009": (v) => v.replace(/ /g, "\u2009"), "U+200B neben dem Leerzeichen": (v) => v.replace(/ /g, " \u200B"), "weiches Trennzeichen": (v) => v.replace(/(\p{L}{3})(?=\p{L}{2})/gu, "$1\u00AD"), "breite Ziffern": (v) => v.replace(/\d/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xFEE0)), "doppelte Leerzeichen": (v) => v.replace(/ /g, "  ") };
const ziffern = (t) => t.replace(/⟦[^⟧]*⟧/g, "").match(/\d+/g) || [];
for (const [name, weg] of Object.entries(WEGE)) {
  { const da = NUMMERN.filter((n) => ziffern(weg(`Rückruf unter ${n} erbeten.`).text).length); soll(`${name}, ${NUMMERN.length} Schreibweisen ohne „Tel.“ davor: ganz verdeckt`, !da.length, da.join(" | ")); }
  { const da = NUMMERN.filter((n) => ziffern(weg(`Rückruf unter ${n} erbeten.`, [n]).text).length); soll(`${name}, dieselben als gespeicherte Angabe: ganz verdeckt`, !da.length, da.join(" | ")); }
  { const da = ["Betrag (05) 12 Stück, Absatz 4 (0) 1234.", "Wir zahlen 1.203,00 € am 03.12.2026.", "Rechnung 2026-0012 über 12/2026.", "Das kostet 0,5 % von 12000.", "Vom 01.02.2026 bis 03.04.2026.", "Fassung 1.0.32, Version 0.4.54."].filter((t) => weg(t).text !== t); soll(`${name}, Beträge, Daten und Mengen bleiben lesbar`, !da.length, da.map((t) => weg(t).text).join(" | ")); }
  { // 0.4.56: Rufnummer am Satzende, direkt an Komma, Strich, Schrägstrich, Datum oder Nummer (Funde von PA und FB, 23.12.2026)
    const davor = ["Bitte melden, ", "Bitte melden,", "Bitte melden - ", "Bitte melden – ", "Am 03.12.2026 ", "Am 03.12.26 ", "Kundennummer 4711, ", "Nr. 4711,", "03.01.2027,", "Handy-", "Fax/", "Rückruf:"], nr = ["04321 987654", "04321 98 76 54", "04321-987654", "0431 2345678", "030 2345678", "0171 9876543", "0171-9876543", "01712345678", "+49 171 9876543", "0049 4321 987654"];
    const da = davor.flatMap((v) => nr.flatMap((n) => [".", "!", ".\n", " ."].map((e) => [v + n + e, n]))).filter(([t, n]) => new RegExp(n.replace(/\D/g, "").slice(-6).split("").join("\\D?")).test(weg(t).text)).map(([t]) => JSON.stringify(t));
    soll(`${name}, Rufnummer am Satzende (${davor.length * nr.length * 4} Formen): verdeckt`, !da.length, `${da.length}: ${da.slice(0, 5).join(" | ")}`);
    const bleibt = ["Der Kurs steht bei 1,0835 Dollar.", "Maß 12,075 mm, Menge 3,05.", "Artikel 4711,0815 und 4712.", "Zins 3,01 %, Rest 1.250,00 €."].filter((t) => weg(t).text !== t); soll(`${name}, Kommazahlen und Artikelnummern bleiben lesbar`, !bleibt.length, bleibt.map((t) => weg(t).text).join(" | ")); }
  for (const [z, f] of Object.entries(ZEICHEN)) { const da = [...NUMMERN, ...STRASSEN].filter((x) => { const e = weg(`Zu finden: ${f(x)} bis morgen.`).text.normalize("NFKC").replace(/\p{Cf}/gu, "").replace(/⟦[^⟧]*⟧/g, ""); return /\d/.test(e) || x.split(/[ -]/).some((q) => /^\p{L}{4,}$/u.test(q) && e.includes(q)); }); soll(`${name}, Rufnummern und Straßen mit ${z}: ganz verdeckt`, !da.length, da.join(" | ")); }
  // sehr lange gespeicherte Werte
  const faelle = { "ein Wort mit 20.000 Zeichen": "Geheimwort".repeat(2000), "3000 Wörter": "Mara Testfeld wohnt hier ".repeat(750) };
  for (const [was, wert] of Object.entries(faelle)) for (const [wo, args] of [["gespeichert", [[wert], {}]], ["in der Zuordnung", [[], { "⟦NAME-1⟧": wert }]]]) {
    let r = null, fehler = ""; try { r = weg("Frau Ole Brinkholm zahlt morgen.", ...args); } catch (e) { fehler = `${e.message}${e.stack}${e.cause || ""}`; }
    soll(`${name}, ${was} (${wo}): kein Abbruch, der Name bleibt verdeckt`, !!r && !/Brinkholm/.test(r.text) && /zahlt morgen/.test(r.text), fehler ? `wirft, Meldung ${fehler.length} Zeichen${/Geheimwort|Testfeld/.test(fehler) ? ", MIT dem Wert" : ""}` : r?.text.slice(0, 80));
    if (wo === "in der Zuordnung") soll(`${name}, ${was}: die Zuordnung kommt unverändert zurück`, r?.map["⟦NAME-1⟧"] === wert);
  }
  { const lang = `${"Beispiel Eintrag, ".repeat(40)}Mara Testfeld`; let t = "wirft"; try { t = weg("mara testfeld war da, Mara Testfeld auch.", [lang, "Mara Testfeld"]).text; } catch { /* t bleibt */ } soll(`${name}, neben einem langen Eintrag gelten die übrigen weiter`, !/Testfeld/i.test(t), t); }
}
{ // scheitert die Maske, sagt niemand warum: weder Meldung noch Protokoll nennen den Wert
  const kaputt = new Proxy(p, { get: () => () => { throw new SyntaxError("Invalid regular expression: /Mara Testfeld/: Geheim"); } }), log = []; const alt = { ...console }; for (const k of ["log", "warn", "error"]) console[k] = (...a) => log.push(a.map((x) => x?.stack || String(x)).join(" "));
  const aus = []; for (const f of [() => B.auftragMaskierenBreit(kaputt, [st("Frau Mara Testfeld")], { verdecken: [], bleibt: [] }), () => B.getipptVerdecken(kaputt, "Frau Mara Testfeld", {}), () => O.organizerTor(kaputt, []).verdecken("Frau Mara Testfeld", {})]) { try { const r = f(); aus.push(JSON.stringify({ text: r.text ?? r.stuecke?.[0]?.fassung, leck: r.leck ?? r.stuecke?.[0]?.leck })); } catch (e) { aus.push(`${e.message} ${e.stack} ${e.cause || ""}`); } }
  Object.assign(console, alt); soll("Scheitert die Maske: kein Text geht hinaus, Meldung und Protokoll nennen nichts", !/Testfeld|Geheim/.test(aus.join("\n") + log.join("\n")), aus.map((x) => x.slice(0, 120)).join(" || ")); }
console.log(`\nTelefon und lange Werte: ${gruen} grün, ${rot} rot → ${rot ? "ROT" : "GRÜN"}`); process.exit(rot ? 1 : 0);
