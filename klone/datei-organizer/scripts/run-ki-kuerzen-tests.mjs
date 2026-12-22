// Kürzen vor der Maske (0.4.52, HS5 22.12.2026, Datenschutz): schneidet die App einen langen Text mitten in einer Angabe ab, darf kein lesbarer Rest
// an die KI gehen. Geschnitten wird an JEDER Stelle der Angabe, auf beiden Wegen (Auftrag, Co-Pilot). Nur erfundene Daten.
//   node scripts/run-ki-kuerzen-tests.mjs                → grün
//   node scripts/run-ki-kuerzen-tests.mjs --wurzel <alt> → Gegenprobe gegen 0.4.51 a7eaa13: ROT (exit 1)
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, "..");
const laden = (p) => import(pathToFileURL(`${W}/${p}`).href);
const B = await laden("lib/maske-breit.ts"), O = await laden("src/ki-organizer.ts");
// Der alte Stand hat das Modul nicht: dort schnitt „Mit großer KI sortieren“ mit slice(0, je)
const neu = existsSync(`${W}/src/ki-kuerzen.ts`), K = neu ? await laden("src/ki-kuerzen.ts") : { fuerKiKuerzen: (t, max) => t.slice(0, max) };
const w = {}; new Function("window", "self", "globalThis", readFileSync(`${W}/src/public/vendor/maske/25_pseudonym.js`, "utf8"))(w, w, w); const p = w.SbkimPseudonym || globalThis.SbkimPseudonym;
let gruen = 0, rot = 0; const soll = (n, b, mehr = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${mehr ? ` – ${mehr}` : ""}`); } };
const SATZ = "Der Betrag wird am Ende des Monats abgebucht und steht so auch im letzten Schreiben. ";
const FAELLE = { IBAN: ["Bitte zahlen Sie auf IBAN ", "DE89 3704 0044 0532 0130 00"], "Steuer-Identifikationsnummer": ["Steuer-Identifikationsnummer ", "12 345 678 903"], Versichertennummer: ["Versichertennummer ", "A123456780"],
  "Mail-Adresse": ["Mail an ", "jorin.distelkamp@beispiel.example"], Telefon: ["Rückruf unter Tel. ", "0431 98765432"], Name: ["Es unterschreibt Herr ", "Jorin Distelkamp"], Anschrift: ["Sie wohnt ", "Fliederweg 17, 24103 Kiel"] };
const auftrag = (t, max) => { const s = B.auftragMaskierenBreit(p, [{ kennung: "D01", pfad: "D01", art: "text", text: K.fuerKiKuerzen(t, max), fassung: "", funde: 0, unsicher: [], leck: null, schon: false }], { verdecken: [], bleibt: [] }).stuecke[0]; return { text: s.fassung, leck: s.leck }; };
const lesen = async (volltext) => {
  const d = { pfad: "a.txt", name: "a.txt", groesse: 1, geaendert: 0, art: "text", stufe: 5, felder: {}, kopfText: volltext.slice(0, 1500), volltext, textQuelle: "text" };
  const k = new O.Kennungen(), kn = k.kennung(d.pfad), a = O.organizerAusfuehrer(() => ({ dateien: [d], heute: "2026-12-22" }), k);
  const r = (await a.unterlage_lesen({ kennung: kn })).stuecke[0]; if (!r) throw new Error("Co-Pilot liest die Datei nicht"); const v = O.organizerTor(p, [d]).verdecken(r.text, {}); return { text: v.text, leck: v.leck };
};
/** Der längste Rest der Angabe (≥ 3 Zeichen), mit dem der Text noch lesbar endet. */
const rest = (t, wert) => { const e = t.trimEnd(); for (let q = wert.length; q >= 3; q--) if (e.endsWith(wert.slice(0, q).trim())) return wert.slice(0, q); return ""; };
for (const [n, [vor, wert]] of Object.entries(FAELLE)) {
  const kopf = SATZ.repeat(4) + vor, reste = []; for (let k = 3; k < wert.length; k++) { const r = auftrag(`${kopf}${wert} Danke. ${SATZ}`, kopf.length + k), x = !r.leck && rest(r.text, wert); if (x) reste.push(x); }
  soll(`Auftrag, ${n}: an ${wert.length - 3} Schnittstellen kein lesbarer Rest`, !reste.length, `${reste.length}×, z. B. „${reste.at(-1)}“`);
  const viel = SATZ.repeat(240), stellen = [5, Math.floor(wert.length / 2), wert.length - 2], r2 = [];
  for (const k of stellen) { const vorne = `${viel.slice(0, 20_000 - k - vor.length - 1)} ${vor}`, r = await lesen(`${vorne}${wert} Danke. ${SATZ}`), x = !r.leck && rest(r.text, wert); if (x) r2.push(x); }
  soll(`Co-Pilot, ${n}: kein lesbarer Rest bei 20.000 Zeichen`, !r2.length, r2.join(" | "));
}
{ // Texte, die die App selbst schon hart gekürzt hat (Kopf 1.500, Text im Speicher 20.000)
  for (const max of [1500, 20_000]) { const vor = `${SATZ.repeat(240).slice(0, max - 20)} IBAN `, t = `${vor}DE89 3704 0044 0532 0130 00 Danke.`.slice(0, max), wert = t.slice(vor.length); const r = auftrag(t, max === 1500 ? 3000 : 20_000); soll(`Schon auf ${max} Zeichen gekürzter Text: kein halber Rest`, !!r.leck || !rest(r.text, "DE89 3704 0044 0532 0130 00"), wert); } }
if (neu) {
  const arbeit = readFileSync(`${W}/src/arbeit.ts`, "utf8"); soll("Die Länge im Speicher stimmt mit src/arbeit.ts überein", Number(/TEXT_IM_SPEICHER = ([\d_]+)/.exec(arbeit)[1].replaceAll("_", "")) === K.SCHON_GEKUERZT[1]);
  const kurz = "Frau Mara Testfeld, Fliederweg 17"; soll("Kurzer Text bleibt, wie er ist", K.fuerKiKuerzen(kurz, 3000) === kurz);
  const lang = SATZ.repeat(60), g = K.fuerKiKuerzen(lang, 3000); soll("Langer Text: höchstens die Grenze, höchstens 575 Zeichen fallen zusätzlich weg", g.length <= 3000 && g.length >= 3000 - 575 && lang.startsWith(g));
  for (const f of ["src/ki-sortieren.tsx", "src/ki-organizer.ts"]) soll(`${f} kürzt über fuerKiKuerzen, nie hart`, !/slice\(0, (?:je|LESE_ZEICHEN)\)/.test(readFileSync(`${W}/${f}`, "utf8")) && /fuerKiKuerzen\(/.test(readFileSync(`${W}/${f}`, "utf8")));
  const t0 = performance.now(); for (const t of ["1 ".repeat(200_000), "1".repeat(400_000), "A1-".repeat(130_000), "Aa ".repeat(130_000)]) K.fuerKiKuerzen(t, 300_000); const ms = performance.now() - t0; soll("Lange Ziffernfolgen halten nichts auf (unter 1 s)", ms < 1000, `${Math.round(ms)} ms`);
}
console.log(`Kürzen vor der KI: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
