// Maske (Pseudonymisieren) byte-gleich aus der Familienakte übernehmen und mit Pin festhalten. Nie von Hand ändern.
//   node scripts/maske-nachziehen.mjs [../Meine-Familienakte] [--commit <sha>]  → liest per git show am Commit, schreibt lib/maske/HERKUNFT.json
//   node scripts/maske-nachziehen.mjs --pruefen                                  → prüft nur, dass jede Datei ihrem Pin entspricht (läuft im Bau)
// Quelle: FAMILIENAKTE (Vorgabe ../Meine-Familienakte, auch Umgebungsvariable FAMILIENAKTE): lib/maske.ts (Schicht über Modul 25),
// lib/ki-auftrag.ts (Familien-Muster), lib/namensmuster.ts und Modul 25 public/native/25_pseudonym.js (byte-1:1 aus Sage).
// Seit 10.12.2026 (Strang A1) wie tools/stapel-nachziehen.mjs: am Commit gelesen (nicht aus dem Arbeitsbaum), voller SHA im Pin.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const PIN = join(WURZEL, "lib/maske/HERKUNFT.json");
const DATEIEN = {
  "lib/maske.ts": "lib/maske/maske.ts",
  "lib/ki-auftrag.ts": "lib/maske/ki-auftrag.ts",
  "lib/namensmuster.ts": "lib/maske/namensmuster.ts",
  "lib/fremdsprache.ts": "lib/maske/fremdsprache.ts", // 0.4.55: Text in einer anderen Sprache erkennen (Rückfrage: src/fremd-frage.ts)
  "public/native/25_pseudonym.js": "src/public/vendor/maske/25_pseudonym.js",
};
const sha = (b) => createHash("sha256").update(b).digest("hex");
const args = process.argv.slice(2);

if (args.includes("--pruefen")) {
  const pins = JSON.parse(readFileSync(PIN, "utf8"));
  let fehler = 0;
  for (const nach of Object.values(DATEIEN)) if (!pins.dateien[nach]) { console.error(`✗ nicht gepinnt: ${nach}`); fehler++; }
  for (const [rel, h] of Object.entries(pins.dateien)) {
    const p = join(WURZEL, rel);
    if (!existsSync(p) || sha(readFileSync(p)) !== h) { console.error(`✗ Pin verletzt: ${rel}`); fehler++; }
  }
  if (fehler) { console.error("Maske nie von Hand ändern – node scripts/maske-nachziehen.mjs"); process.exit(1); }
  console.log(`maske: ${Object.keys(pins.dateien).length} Dateien entsprechen ihrem Pin (Familienakte @ ${String(pins.commit).slice(0, 7)})`);
  process.exit(0);
}
const FA = resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--commit") || process.env.FAMILIENAKTE || join(WURZEL, "../Meine-Familienakte"));
const commit = execFileSync("git", ["-C", FA, "rev-parse", args.includes("--commit") ? args[args.indexOf("--commit") + 1] : "HEAD"], { encoding: "utf8" }).trim();
const dateien = {};
for (const [von, nach] of Object.entries(DATEIEN)) {
  const b = execFileSync("git", ["-C", FA, "show", `${commit}:${von}`], { maxBuffer: 16 << 20 });
  const ziel = join(WURZEL, nach);
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, b);
  dateien[nach] = sha(b);
}
writeFileSync(PIN, JSON.stringify({ quelle: "Meine-Familienakte (lib/maske.ts, lib/ki-auftrag.ts, lib/namensmuster.ts, lib/fremdsprache.ts, public/native/25_pseudonym.js)", commit, gezogen: new Date().toISOString().slice(0, 10), dateien }, null, 1) + "\n");
console.log(`maske: ${Object.keys(dateien).length} Dateien übernommen (Familienakte @ ${commit})`);
