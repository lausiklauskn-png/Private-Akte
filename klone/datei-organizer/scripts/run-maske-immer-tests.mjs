// HS4 17.12.2026 (Runde 4, D5): „immer verdecken“ / „auch verdecken“ setzt der Organizer selbst durch – unabhängig davon, wie die
// Maske der Familienakte Profil-Personen behandelt (ab df5ce89/7f510bd nur noch im Namenszusammenhang). Dazu Runde-4-MITTEL:
// Aktenzeichen in Klammern „(Az. 4 O 77/26)“. Nur erfundene Beispiele.
//   node scripts/run-maske-immer-tests.mjs                          → mit der gepinnten Maske (FA-Endstand 9cafff9): grün
//   node scripts/run-maske-immer-tests.mjs --wurzel <alter Stand>   → Gegenprobe (lib/ und Maske des alten Stands): muss ROT werden (exit 1)
// Der Wegwerf-Pin tests/fa-maske-df5ce89 ist mit dem endgültigen Pin entfallen.
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const hier = resolve(new URL("..", import.meta.url).pathname);
const G = args.includes("--wurzel");
const wurzel = G ? resolve(args[args.indexOf("--wurzel") + 1]) : hier;

/** lib/ eines Stands in einen Wegwerf-Ordner. */
async function laden() {
  const tmp = mkdtempSync(join(tmpdir(), "maske-immer-"));
  cpSync(join(wurzel, "lib"), join(tmp, "lib"), { recursive: true });
  let js = join(wurzel, "src/public/vendor/maske/25_pseudonym.js");
  const { auftragMaskierenBreit } = await import(pathToFileURL(join(tmp, "lib/maske-breit.ts")).href);
  const welt = {};
  new Function("window", "self", "globalThis", readFileSync(js, "utf8"))(welt, welt, welt);
  return { auftragMaskierenBreit, p: welt.SbkimPseudonym || globalThis.SbkimPseudonym, tmp };
}

let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const wort = (t, w) => new RegExp(`(?<![\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "iu").test(t);

const TEXT = [
  "Hausverwaltung Brink, Sonnenhof 3",
  "Betreff: Stellplatz im Sonnenhof und die Abrechnung der Stellplätze",
  "Sehr geehrte Frau Lange, der Stellplatzes wegen schreiben wir Ihnen.",
  "Herr Winter und Frau Müller haben den Winterdienst übernommen; Müllers Hund bleibt im SONNENHOF.",
  "Im Sonnen-Hof wohnt seit Langem auch Familie Winter.",
].join("\n");
const KORR = { verdecken: ["Sonnenhof", "Stellplatz", "Winter", "Lange", "Müller"], bleibt: ["Hausverwaltung Brink"] };
const stueck = (text) => ({ kennung: "D01", pfad: "a", art: "text", text, fassung: "", funde: 0, unsicher: [], leck: null, schon: false });

for (const wo of ["gepinnte Maske"]) {
  const { auftragMaskierenBreit, p, tmp } = await laden();
  const r = auftragMaskierenBreit(p, [stueck(TEXT)], KORR, {});
  const f = r.stuecke[0].fassung || "";
  const durch = ["Sonnenhof", "SONNENHOF", "Sonnen-Hof", "Stellplatz", "Lange,", "Herr Winter", "Familie Winter", "Frau Müller", "Müllers"].filter((g) => f.includes(g));
  soll(`D5 (${wo}): „immer verdecken“ – ganzes Wort, jede Schreibung, Beugung`, durch.length === 0, `durch: ${durch.join(", ")} | ${f.replace(/\n/g, " ⏎ ").slice(0, 400)}`);
  soll(`D5 (${wo}): ganzes Wort – „Winterdienst“, „seit Langem“ bleiben lesbar`, /Winterdienst/.test(f) && /seit Langem/.test(f), f.replace(/\n/g, " ⏎ ").slice(0, 300));
  soll(`D5 (${wo}): „darf bleiben“ geht vor (Hausverwaltung Brink lesbar)`, f.includes("Hausverwaltung Brink"));
  const wert = Object.entries(r.map).filter(([k, v]) => /^⟦NAME-/.test(k) && /^sonnenhof$/i.test(v));
  // mit der gepinnten Maske vergibt die Maske selbst eigene Platzhalter je Schreibung (alter Weg) – die Regel gilt für die neue Maske
  soll(`D5 (${wo}): ein Wert = ein Platzhalter (Sonnenhof einmal in der Tabelle)`, wert.length === 1, JSON.stringify(r.map));
  // „auch verdecken“ (Leck-Liste der KI-Karte) geht denselben Weg: korr.verdecken
  const r2 = auftragMaskierenBreit(p, [stueck("Treffpunkt am Ahornkamp, danach zum Ahornkampweg und zurück zum AHORNKAMP.")], { verdecken: ["Ahornkamp"], bleibt: [] }, {});
  const f2 = r2.stuecke[0].fassung || "";
  soll(`D5 (${wo}): „auch verdecken“ greift (Ahornkamp, AHORNKAMP), Ahornkampweg ist ein anderes Wort`, !/Ahornkamp\b|AHORNKAMP/.test(f2.replace(/Ahornkampweg/g, "")) && /Ahornkampweg/.test(f2), f2);
  // kein Treffer in einem Platzhalter: „Name“ als Eintrag darf ⟦NAME-1⟧ nicht zerstören
  const r3 = auftragMaskierenBreit(p, [stueck("Sehr geehrte Frau Lange, Ihr Name steht im Vertrag.")], { verdecken: ["Lange", "Name"], bleibt: [] }, {});
  const f3 = (r3.stuecke[0].fassung || "").replace(/^⟦PSEUDONYMISIERT[^⟧]*⟧\n?/, "");
  soll(`D5 (${wo}): nie in einem Platzhalter`, /^[^⟦⟧]*(?:⟦[A-ZÄÖÜ]+-\d+⟧[^⟦⟧]*)+$/.test(f3) && !wort(f3, "Lange") && !/\bName\b/.test(f3), f3);
  // Runde 5 (MITTEL): das gleichlautende kleine Wort bleibt; Leck nach dem Verdecken neu geprüft
  const r5 = auftragMaskierenBreit(p, [stueck("Sehr geehrter Herr Weiß, ich weiß nicht, ob Frau Lange schon lange wartet.\nRose Herbst schreibt: Gruß, Ihre Rose Herbst")], { verdecken: ["Weiß", "Lange", "Rose", "Herbst"], bleibt: [] }, {});
  const f5 = r5.stuecke[0].fassung || "";
  // die gepinnte Maske (alter Weg) ersetzt Profil-Personen selbst ohne Rücksicht auf die Schreibung – die Regel gilt für die neue Maske
  soll(`D5 (${wo}): klein bleibt („ich weiß nicht“, „schon lange“), groß verdeckt (Herr Weiß, Frau Lange)`, /ich weiß nicht/.test(f5) && /schon lange wartet/.test(f5) && !/Herr Weiß|Frau Lange/.test(f5), f5);
  soll(`D5 (${wo}): kein Leck mehr, wenn „immer verdecken“ den Wert verdeckt hat (Rose, Herbst)`, !/Rose|Herbst/.test(f5) && r5.stuecke[0].leck === null, `leck=${r5.stuecke[0].leck} | ${f5}`);
  // Runde 7 (E1): gebeugte Formen werden wieder mit verdeckt (wie 7ee5e8b); „Kocher“ ≠ „Koch“ ist offen für die 124
  const r6 = auftragMaskierenBreit(p, [stueck("Herr Koch kauft einen Kocher. Frau Stein arbeitet bei Steine und Erden. Frau Rose schenkt Rosen. Kochs Hund und Steins Garten.")], { verdecken: ["Koch", "Stein", "Rose"], bleibt: [] }, {});
  const f6 = (r6.stuecke[0].fassung || "").replace(/^⟦PSEUDONYMISIERT[^⟧]*⟧\n?/, "");
  soll(`E1 (${wo}): gebeugte Formen verdeckt (Kochs, Steins, Rosen, Steine), kein Leck`, !/\bKochs?\b|\bSteins?\b|\bRosen?\b|\bSteine\b/.test(f6) && r6.stuecke[0].leck === null, f6);
  // Runde 4 MITTEL: Aktenzeichen in Klammern
  const r4 = auftragMaskierenBreit(p, [stueck("In der Sache Brink gegen Sandmoor (Az. 4 O 77/26) wird Termin bestimmt auf den 12.03.2027.")], { verdecken: [], bleibt: [] }, {});
  const f4 = r4.stuecke[0].fassung || "";
  soll(`Az (${wo}): „(Az. 4 O 77/26)“ ganz verdeckt, Klammer und Termin bleiben`, !/O 77\/26|77\/26/.test(f4) && /\(Az\. ⟦AKTENZEICHEN-\d+⟧\)/.test(f4) && /Termin bestimmt/.test(f4), f4);
  rmSync(tmp, { recursive: true, force: true });
}

console.log(`\nMaske (immer verdecken, D5): ${gruen} grün, ${rot} rot`);
if (G) { console.log(rot >= 2 ? "Gegenprobe: ROT wie erwartet" : "Gegenprobe NICHT rot"); process.exit(rot >= 2 ? 1 : 0); }
process.exit(rot ? 1 : 0);
