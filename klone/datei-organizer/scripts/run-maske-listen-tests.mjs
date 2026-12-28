// Namen in Listen mit Überschrift und Trennzeichen (0.4.66, Datenschutz; Maske der Familienakte @ 20253f6, `listeMitTrenner`): „Name – Klasse⏎Zoraya Quendelin – 3a“, auch nur der
// Nachname unter „Name – Beitrag“, blieb ohne bekannten Vornamen lesbar. Geprüft wird auf jedem Weg der Text, der hinausginge. Nur erfundene Daten, kein Netz.
//   node scripts/run-maske-listen-tests.mjs         → grün
//   node scripts/run-maske-listen-tests.mjs --alt   → Gegenprobe (Schalter `__strichListeAlt` und `__rollenAlt` = Stand 0.4.65): ROT (exit 1)
import { readFileSync } from "node:fs";
import { auftragMaskierenBreit, eigenerAuftrag, getipptVerdecken } from "../lib/maske-breit.ts";
import { sortierAuftrag } from "../lib/ki-sortieren.ts";
import * as O from "../src/ki-organizer.ts";
const ALT = process.argv.includes("--alt"), alt = (an) => { globalThis.__strichListeAlt = globalThis.__rollenAlt = an; }; alt(ALT);
const w = {}; for (const f of ["maske/25_pseudonym.js", "pruefkern/pruefer-mail.js"]) new Function("window", "self", "globalThis", readFileSync(new URL(`../src/public/vendor/${f}`, import.meta.url), "utf8"))(w, w, w);
const p = w.SbkimPseudonym;
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${m ? ` – ${m}` : ""}`); } };
const st = (text, kennung = "D01") => ({ kennung, pfad: kennung, art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }), keine = { verdecken: [], bleibt: [] };
const WEGE = {
  "Sortier-Auftrag und Pseudonymisierer": (t) => sortierAuftrag([{ kennung: "D01", text: auftragMaskierenBreit(p, [st(t)], keine).stuecke[0].fassung }], { heute: "2026-12-28", auftragId: "S1" }).split("=== D01 ===").pop(),
  "Getippte Antwort": (t) => getipptVerdecken(p, t, {}).text,
  "Eigener Auftrag": (t) => eigenerAuftrag(p, t, {}, keine).frei?.text ?? "",
  "Co-Pilot": (t) => O.organizerTor(p, []).verdecken(t, {}).text,
};
const TRENNER = [" – ", " - ", " / ", " | ", "\t", "; ", " : ", "   ", " · "], teile = (n) => n.split(/[ ,]+/).filter((x) => /^\p{Lu}\p{L}{3}/u.test(x));
const SPALTEN = [["Klasse", "3a"], ["Alter", "9"], ["Gruppe", "Igel"], ["Beitrag", "12,00"], ["Betrag", "8,50 €"], ["Datum", "12.03.2026"], ["Status", "bezahlt"], ["Telefon", "0170 1234567"]];
const NAMEN = ["Zoraya Quendelin", "Tjorven Ahlquist", "Ylvi-Marie Brömmelkamp", "Eike van der Quast", "Quendelin, Zoraya", "Quendelin", "Osterloh", "Demirkök", "Becker", "Koch"];
const KLASSE = "Klassenliste 3a, Stand Montag\n\nName – Klasse\nZoraya Quendelin – 3a\nTjorven Ahlquist – 3a\nOsterloh – 3b\n\nBitte bis Freitag zurück.", GEHEIM = /Zoraya|Quendelin|Tjorven|Ahlquist|Osterloh/;
/** Nachtrag der Quelle: Komma auch zwischen den Spalten, Nummern, fremde Spalten, nur ein Titel statt einer Überschrift */
const FORMEN = [["zwei Listen mit verschiedenen Trennzeichen", "Name – Klasse\nOsterloh – 3b\n\nName | Beitrag\nQuendelin | 12,00\nAhlquist | 8,00"], ["Komma-Liste „Nachname, Vorname, Klasse“", "Nachname, Vorname, Klasse\nQuendelin, Zoraya, 3a\nAhlquist, Tjorven, 3a"], ["nummerierte Zeilen", "Name | Klasse\n1. Zoraya Quendelin | 3a\n2. Tjorven Ahlquist | 3a\n3. Osterloh | 3b"], ["fremde Spalte „Name | bezahlt“", "Name | bezahlt\nZoraya Quendelin | ja\nTjorven Ahlquist | nein\nOsterloh | ja"], ["nur ein Titel „Klassenliste 3a“", "Klassenliste 3a\nZoraya Quendelin\nTjorven Ahlquist"]];
for (const [weg, f] of Object.entries(WEGE)) {
  const da = []; let n = 0;
  for (const t of TRENNER) for (const [k, v] of SPALTEN) for (const x of NAMEN) { n++; const r = f(`Liste vom Montag\nName${t}${k}\n${x}${t}${v}\nMara Testfeld${t}${v}`); if (!r || teile(x).some((y) => r.includes(y))) da.push(`„Name${t}${k}“: ${x}`); }
  soll(`${weg}: kein Name aus der Liste lesbar (${n} Fälle)`, !da.length, `${da.length} lesbar, z. B. ${da.slice(0, 3).join(" · ")}`);
  const r = f(KLASSE); soll(`${weg}: Klassenliste – Namen weg, der Rest bleibt`, !GEHEIM.test(r) && /Klassenliste 3a, Stand Montag/.test(r) && /– 3b/.test(r) && /Bitte bis Freitag zurück/.test(r), r.replace(/\n/g, "⏎"));
  for (const [art, um] of [["zitierte Mail („> “)", (t) => t.replace(/^/gm, "> ")], ["doppelt zitiert", (t) => t.replace(/^/gm, ">> ")], ["mit Nummern", (t) => t.replace(/\n(?=\p{L}+[^\n]* – 3)/gu, "\n1. ")], ["mit Strichen", (t) => t.replace(/\n(?=\p{L}+[^\n]* – 3)/gu, "\n- ")]]) { const q = f(um(KLASSE)); soll(`${weg}: Klassenliste, ${art}`, !GEHEIM.test(q) && /Bitte bis Freitag/.test(q), q.replace(/\n/g, "⏎")); }
  for (const [art, t] of FORMEN) for (const [zitiert, um] of [["", (x) => x], [", zitiert", (x) => x.replace(/^/gm, "> ")]]) { const q = f(um(`Anbei die Liste.\n\n${t}\n\nBitte bis Freitag zurück.`)); soll(`${weg}: ${art}${zitiert}`, !GEHEIM.test(q) && /Bitte bis Freitag/.test(q), q.replace(/\n/g, "⏎")); }
  // Listen ohne Personen: die neue Regel nimmt nichts dazu (die breite Ergänzung des Organizers verdeckt „Regalbrett Eiche“ schon lange)
  const zu = ["Name – Preis\nRegalbrett Eiche – 12,00 €\nBlumentopf Terrakotta – 8,00 €", "Kurs – Raum\nSchwimmen – Halle\nTöpfern – Werkstatt", "Name – Verbrauch\nStrom – 1200\nWasser – 80", "Artikel | Menge\nBlaue Farbe | 2"].filter((t) => { const neu = f(t); alt(true); const vorher = f(t); alt(ALT); return neu !== vorher; }); soll(`${weg}: Waren, Kurse und Verbrauch wie vorher`, !zu.length, zu.join(" | "));
}
{ // Co-Pilot ganz: der Bote ist gestellt und hält jede Anfrage fest
  const d = (pfad, volltext) => ({ pfad, name: pfad.split("/").pop(), groesse: 1, geaendert: 1, stufe: 5, felder: {}, volltext }), raus = []; let n = 0;
  const ruf = (name, input) => ({ type: "tool_use", name, input }), schritte = [[ruf("suchen", { frage: "Klassenliste" })], [ruf("unterlage_lesen", { kennung: "U1" })]];
  const bote = { async sende(b) { raus.push(JSON.stringify(b)); const c = (schritte[n] || [{ type: "text", text: "Gut." }]).map((x, j) => (x.type === "tool_use" ? { ...x, id: `t${n}${j}` } : x)); n++; return { content: c, stop_reason: c.some((x) => x.type === "tool_use") ? "tool_use" : "end_turn", usage: { input_tokens: 1, output_tokens: 1 } }; } };
  await O.organizerFragen({ bote, frage: "Was steht zu Quendelin in der Klassenliste?", zugang: () => ({ dateien: [d("Eingang/Klassenliste.txt", KLASSE)], bereiche: O.bereicheVon(), heute: "2026-12-28" }), kennungen: new O.Kennungen(), p, pruefliste: w.PrueferMail });
  const alles = raus.join("\n"); soll("Co-Pilot, jede Anfrage (Frage, Treffer, gelesene Liste): kein Name", raus.length === 3 && /Bitte bis Freitag/.test(alles) && !GEHEIM.test(alles), `${raus.length} Anfragen, ${GEHEIM.exec(alles)?.[0]}`);
}
{ // 2.28.141, kommt mit derselben Maske: zwei Rollen nebeneinander, darunter beide Namen (Fund HS-WPP 24.12.)
  for (const [weg, f] of Object.entries(WEGE)) { const da = ["Käufer          Verkäufer\nBerit Wolf      Jorin Sand", "Käufer Verkäufer\nBerit Wolf", "Vermieterin | Mieterin\nBerit Wolf | Jorin Sand"].filter((t) => /Berit|Wolf|Jorin|Sand/.test(f(t))); soll(`${weg}: Namen unter zwei Rollen verdeckt`, !da.length, da.join(" | ").replace(/\n/g, "⏎")); }
}
console.log(`Namen in Listen: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
