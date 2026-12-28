// Probe „Schreibweisen“ (0.4.62, HS-WPP 25.12.2026): die Akte nennt je Person weitere Schreibweisen aus Briefen (`auchAls`, FA 2.28.144). Eine Person, ein Name: gezeigt
// und benannt wird immer der Anzeigename; für die KI wird jede Schreibweise verdeckt. Nur erfundene Namen.
//   node scripts/run-schreibweisen-tests.mjs [--wurzel <alter Stand>]   (Gegenprobe 0.4.61: muss ROT werden)
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const G = process.argv.includes("--wurzel"), W = G ? process.argv[process.argv.indexOf("--wurzel") + 1] : new URL("..", import.meta.url).pathname;
const L = (f) => import(pathToFileURL(`${W}/${f}`).href);
const speicher = new Map(); globalThis.localStorage = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => void speicher.set(k, String(v)), removeItem: (k) => void speicher.delete(k) };
const PB = await L("src/personen-bekannt.ts"), S = await L("lib/siebe.ts"), P = await L("lib/personen.ts"), { nameAusFeldern } = await L("lib/namen.ts"), I = await L("lib/ich.ts"), { SICHTEN } = await L("lib/sichten.ts");
let gruen = 0, rot = 0;
const soll = (n, f, m = "") => { let b = false; try { b = typeof f === "function" ? f() : f; } catch (e) { m = String(e.message || e).slice(0, 120); } if (b) { gruen++; console.log(`  ✓ ${n}`); } else { rot++; console.log(`  ✗ ROT: ${n}${m ? ` – ${m}` : ""}`); } };
const D = (t, x = {}) => S.siebe({ pfad: "a.pdf", name: "a.pdf", art: "pdf", groesse: 1, geaendert: 0, stufe: 1, felder: {}, volltext: t, kopfText: t.slice(0, 1500), ...x }, 5, []);
const an = P.anzeigeName || ((x) => x);
const akte = { name: "Testfeld", personen: [{ id: "1", vorname: "Mara", name: "Testfeld", anrede: "Frau", auchAls: ["Mara Testfeldt", "Marah Test-Feld", "Mäxchen", "Testfeld"] }, { id: "2", vorname: "Ole", name: "Testfeld", anrede: "Herr", auchAls: ["O. Testfeldt"] }, { id: "3", vorname: "Jorin", name: "Brink", anrede: "Herr" }] };
PB.haushaltMerken(akte);
for (const [w, s] of [["Mara Testfeldt", "Mara Testfeld"], ["Frau Mara Testfeldt", "Mara Testfeld"], ["Testfeldt, Mara", "Mara Testfeld"], ["MARAH TEST-FELD", "Mara Testfeld"], ["Mäxchen", "Mara Testfeld"], ["mara testfeld", "Mara Testfeld"], ["O. Testfeldt", "Ole Testfeld"], ["Jorin Brink", "Jorin Brink"], ["Berit Wolf", "Berit Wolf"], ["unbekannt", "unbekannt"], ["Familie Testfeld", "Familie Testfeld"]]) soll(`„${w}“ → „${s}“`, () => an(w) === s, an(w));
const lohn = (n) => D(`Probhandel KG\nGehaltsabrechnung März 2024\nFrau\n${n}\nAm Deich 3\n24103 Beispielstadt\nPersonalnummer 4711\nSteuerklasse 1  Lohnsteuer 100,00\nGesamt-Brutto 2.000,00\nAuszahlung 1.500,00 EUR`);
for (const n of ["Mara Testfeldt", "Marah Test-Feld", "Mara Testfeld"]) { const d = lohn(n); soll(`Gehaltsabrechnung für „${n}“: Person und Dateiname tragen den Anzeigenamen`, d.felder.betrifft?.wert === "Mara Testfeld" && nameAusFeldern(d).includes("Mara Testfeld ") && !/feldt|Marah/.test(nameAusFeldern(d)), `${d.felder.betrifft?.wert} | ${nameAusFeldern(d)}`); }
{ const d = lohn("Mara Testfeld"); d.felder.betrifft = { wert: "Mara Testfeldt", sicher: true, grund: "von dir korrigiert", quelle: "du" };
  soll("auch von Hand Eingetragenes heißt im Dateinamen wie die Person", nameAusFeldern(d).includes("· Mara Testfeld ·"), nameAusFeldern(d)); soll("das Feld selbst bleibt, wie du es gesetzt hast", S.neuEinordnen(d).felder.betrifft.wert === "Mara Testfeldt");
  const s = SICHTEN.find((x) => x.id === "betrifft"); soll("„Finden“ nach Person: ein Ordner", s.ebenen[0](d).join() === "Mara Testfeld", s.ebenen[0](d).join()); }
soll("ein Wort allein, das auch Nachname ist, ordnet niemanden zu („Testfeld“)", () => D("Sehr geehrte Damen und Herren,\nder Hof Testfeld liegt im Norden. Der Verein lädt zum Fest.").felder.betrifft?.sicher !== true);
I.ichSetzen({ name: "Mara Testfeld", imText: () => ({ name: false, anschrift: false }) }); soll("dein Name in anderer Schreibweise ist nie der Absender", I.istEigenerName("Mara Testfeldt", "") === true); I.ichSetzen(null);
// KI-Maske: jede Schreibweise verdeckt, auch ohne Anrede
const B = await L("lib/maske-breit.ts"), O = await L("src/ki-organizer.ts"), w0 = {}; new Function("window", "self", "globalThis", readFileSync(`${W}/src/public/vendor/maske/25_pseudonym.js`, "utf8"))(w0, w0, w0); const p = w0.SbkimPseudonym || globalThis.SbkimPseudonym;
const WEGE = { Auftrag: (t, v) => B.auftragMaskierenBreit(p, [{ kennung: "D01", pfad: "D01", art: "text", text: t, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }], { verdecken: v, bleibt: [] }).stuecke[0].fassung, Getippt: (t, v) => B.getipptVerdecken(p, t, {}, { verdecken: v, bleibt: [] }).text, "Co-Pilot": (t, v) => O.organizerTor(p, [], v).verdecken(t, {}).text };
const personen = PB.bekanntePersonen([]);
for (const [weg, f] of Object.entries(WEGE)) for (const [t, n] of [["Vertrag mit Mara Testfeldt über den Garten", /Testfeldt|Mara/], ["mäxchen zahlt morgen", /mäxchen/i], ["Marah Test-Feld war da", /Marah|Test-Feld/], ["Testfeldt hat bezahlt", /Testfeldt/]]) { const x = f(t, personen).replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, ""); soll(`${weg}: „${t}“ → „${x}“`, !n.test(x)); }
// Eigenständig: Eingabe mit „/“
PB.haushaltMerken(null); if (PB.eigeneSchreibweisenLaden) PB.eigeneSchreibweisenLaden(); const ein = PB.schreibweiseEingeben || ((x) => x);
soll("ohne Akte kennt der Organizer keine Schreibweise", an("Berit Wolff") === "Berit Wolff"); soll("„Berit Wolf / Berit Wolff / B. Wolff“ → „Berit Wolf“", ein("Berit Wolf / Berit Wolff / B. Wolff") === "Berit Wolf"); soll("danach gilt die andere Schreibweise", an("Frau Berit Wolff") === "Berit Wolf" && an("B. Wolff") === "Berit Wolf");
soll("übersteht den Neustart", () => { P.schreibweisenEigene([]); if (an("Berit Wolff") !== "Berit Wolff") return false; PB.eigeneSchreibweisenLaden(); return an("Berit Wolff") === "Berit Wolf"; });
for (const w of ["Berit Wolf", "Musterwerk 1/2", "AZ 4/77", "c/o Wolf"]) soll(`„${w}“ bleibt, wie eingegeben`, ein(w) === w);
globalThis.window = { DO_RAHMEN: { name: "Familienakte", uebergeben: async () => ({ ok: true }) } }; soll("in der Familienakte gilt nur, was dort steht", () => { PB.eigeneSchreibweisenLaden(); return ein("Mara Testfeld / Mara Feld") === "Mara Testfeld / Mara Feld" && an("Berit Wolff") === "Berit Wolff"; });
console.log(`Schreibweisen: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
