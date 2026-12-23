// Zeitprobe der KI-Maske (0.4.54, HS5 22.12.2026; Funde von HS-WPP, PB und PA): lange Ketten aus Strichen, Bindestrich-Wörtern, Punkten halten die App auf keinem Weg an die KI
// an (Auftrag, Getipptes, Co-Pilot, Kürzen). Jede Messung läuft in einem eigenen Faden und wird nach FRIST abgebrochen – ein Hänger ist ROT, kein Absturz der Probe.
//   node scripts/run-maske-tempo-tests.mjs                     → grün
//   node scripts/run-maske-tempo-tests.mjs --wurzel <alt>      → Gegenprobe gegen 0.4.51 a7eaa13: ROT (exit 1)
import { resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { existsSync, readFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
const FRIST = 3000;
if (!isMainThread) {
  const { W } = workerData, laden = (p) => import(pathToFileURL(`${W}/${p}`).href);
  const B = await laden("lib/maske-breit.ts"), O = await laden("src/ki-organizer.ts"), Ku = existsSync(`${W}/src/ki-kuerzen.ts`) ? await laden("src/ki-kuerzen.ts") : null;
  const log = console.log; console.log = () => {}; const w = {}; new Function("window", "self", "globalThis", readFileSync(`${W}/src/public/vendor/maske/25_pseudonym.js`, "utf8"))(w, w, w); console.log = log;
  const p = w.SbkimPseudonym || globalThis.SbkimPseudonym;
  const WEGE = {
    Auftrag: (t) => B.auftragMaskierenBreit(p, [{ kennung: "D", pfad: "D", art: "text", text: t, fassung: "", funde: 0, unsicher: [], leck: null, schon: false }], { verdecken: [], bleibt: [] }).stuecke[0].fassung,
    Getippt: (t) => B.getipptVerdecken(p, t, {}).text, "Co-Pilot": (t) => O.organizerTor(p, []).verdecken(t, {}).text, Glätten: (t) => B.ebnen(t), Kürzen: (t) => (Ku ? Ku.fuerKiKuerzen(`${t} ${"kurz ".repeat(400)}`, 1200) : t),
  };
  WEGE.Auftrag("Frau Mara Testfeld, Fliederweg 17"); parentPort.postMessage({ bereit: true });
  parentPort.on("message", ({ weg, text }) => { const a = performance.now(), aus = WEGE[weg](text); parentPort.postMessage({ ms: Math.round(performance.now() - a), aus }); });
} else {
  const i = process.argv.indexOf("--wurzel"), W = i > 0 ? resolve(process.argv[i + 1]) : resolve(import.meta.dirname, "..");
  let gruen = 0, rot = 0; const soll = (n, b, mehr = "") => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}${mehr ? ` – ${mehr}` : ""}`); } };
  let f = null; const faden = () => new Promise((ok, nein) => { f = new Worker(fileURLToPath(import.meta.url), { workerData: { W } }); f.once("message", ok); f.once("error", nein); });
  const messen = async (weg, text) => { if (!f) await faden(); const r = await new Promise((ok) => { const uhr = setTimeout(() => ok(null), FRIST); f.once("message", (m) => { clearTimeout(uhr); ok(m); }); f.once("error", (e) => { clearTimeout(uhr); ok({ fehler: String(e) }); }); f.postMessage({ weg, text }); }); f.removeAllListeners("message"); f.removeAllListeners("error"); if (!r || r.fehler) { await f.terminate(); f = null; } return r; };
  const KETTEN = { "Striche mitten im Text": (n) => `Rechnung ${"-".repeat(n)} Ende`, "Zeile aus Strichen": (n) => `Rechnung\n${"-".repeat(n)}\nEnde`, "Striche am Wort": (n) => `Rechnung${"-".repeat(n)}Ende`, "Gedankenstriche": (n) => `Rechnung ${"–".repeat(n)} Ende`, "„- - -“": (n) => `Rechnung ${"- ".repeat(n)}Ende`,
    "„Ab-Ab-…“": (n) => `Rechnung ${"Ab-".repeat(n)}Cd Ende`, "„AB-AB-…“": (n) => `Rechnung ${"AB-".repeat(n)}CD Ende`, "„ab-ab-…“": (n) => `Rechnung ${"ab-".repeat(n)}cd Ende`, "„Ab-…-Straße 5“": (n) => `Rechnung ${"Ab-".repeat(n)}Straße 5 Ende`, "„Ab Ab …“": (n) => `Rechnung ${"Ab ".repeat(n)}Ende`, Unterstriche: (n) => `Rechnung ${"_".repeat(n)} Ende`, Punkte: (n) => `Rechnung ${".".repeat(n)} Ende` };
  for (const weg of ["Auftrag", "Getippt", "Co-Pilot", "Kürzen"]) for (const [name, bau] of Object.entries(KETTEN)) {
    const schlecht = [];
    // beim Kürzen zählt nur die Zeit: ein Wort, das über den Schnitt reicht, fällt mit Absicht ganz weg
    for (const n of [25, 50, 200, 1000]) { const r = await messen(weg, `Frau Mara Testfeld, Fliederweg 17. ${bau(n)}`); if (!r || r.fehler) { schlecht.push(`${n}: ${r?.fehler || `hängt (über ${FRIST} ms)`}`); break; } if (/Testfeld|Fliederweg/.test(r.aus) && weg !== "Kürzen") schlecht.push(`${n}: Name lesbar`); if (weg !== "Kürzen" && !/Rechnung/.test(r.aus)) schlecht.push(`${n}: Text fehlt`); }
    soll(`${weg}, ${name}: 25, 50, 200, 1000 je unter ${FRIST / 1000} s`, !schlecht.length, schlecht.join(", "));
  }
  // 0.4.55 (Fund der PA): Buchstaben am Stück rechneten quadratisch (50 000 Zeichen rund 26 s) – zwei Muster der Maske (behoben in FA 2.28.139), eines im eigenen Glätten.
  for (const [name, teil] of [["klein", "a"], ["Groß am Anfang", "a", "A"], ["GROSS", "A"], ["„AbAb…“", "Ab"]].map(([n, t, v = ""]) => [n, (l) => v + t.repeat(l / t.length)])) for (const [weg, l] of [["Glätten", 100_000], ["Auftrag", 50_000], ["Getippt", 50_000], ["Co-Pilot", 50_000]]) {
    const r = await messen(weg, `Frau Mara Testfeld, Fliederweg 17. ${teil(l)} Ende`); soll(`${weg}, ${l} Buchstaben am Stück, ${name}: unter 2 s`, !!r && !r.fehler && r.ms < 2000, r ? r.fehler || `${r.ms} ms` : `hängt (über ${FRIST} ms)`); }
  if (f) await f.terminate();
  console.log(`\nZeitprobe: ${gruen} grün, ${rot} rot → ${rot ? "ROT" : "GRÜN"}`); process.exit(rot ? 1 : 0);
}
