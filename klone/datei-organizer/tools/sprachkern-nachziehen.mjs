// Sprachkern (Spracherkennung auf dem Gerät mit Whisper, gemeinsame Ablage der Modelle) byte-gleich aus dem Küchen-Kern von Mein
// Rezeptbuch übernehmen und mit Pin festhalten. Nie von Hand ändern (Nachtsitzung 01.12.2026, Bauregel Sage
// docs/BAUREGEL_WHISPER_ABLAGE.md).
//   node tools/sprachkern-nachziehen.mjs [--quelle <pfad>] [--commit <hash>]  → kopiert und schreibt lib/sprachkern/HERKUNFT.json
//   node tools/sprachkern-nachziehen.mjs --pruefen                            → prüft nur die Pins (läuft im Bau)
// Quelle: Klon von lausiklauskn-png/Mein-Rezeptbuch (Vorgabe ../Mein-Rezeptbuch). Gelesen wird am festen Commit (git show), nicht
// der ausgecheckte Stand – so kommt genau das herein, was im Pin steht.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const PIN = join(WURZEL, "lib/sprachkern/HERKUNFT.json");
const DATEIEN = {
  "kern/oberflaeche/sprache.mjs": "lib/sprachkern/sprache.mjs",
  "kern/oberflaeche/spracherkennung.mjs": "lib/sprachkern/spracherkennung.mjs",
  "kern/oberflaeche/modellablage.mjs": "lib/sprachkern/modellablage.mjs",
};
const VORGABE_COMMIT = "43f935b646f90f2128732a4777f7a3790e5507c9";
const sha = (b) => createHash("sha256").update(b).digest("hex");
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? "" : process.argv[i + 1] || ""; };

if (process.argv.includes("--pruefen")) {
  const pins = JSON.parse(readFileSync(PIN, "utf8"));
  let fehler = 0;
  for (const [rel, h] of Object.entries(pins.dateien)) {
    const p = join(WURZEL, rel);
    if (!existsSync(p) || sha(readFileSync(p)) !== h) { console.error(`✗ Pin verletzt: ${rel}`); fehler++; }
  }
  if (Object.keys(pins.dateien).length !== Object.keys(DATEIEN).length) { console.error("✗ Pin nennt nicht alle Dateien des Sprachkerns"); fehler++; }
  if (fehler) { console.error("Sprachkern nie von Hand ändern – node tools/sprachkern-nachziehen.mjs"); process.exit(1); }
  console.log(`sprachkern: ${Object.keys(pins.dateien).length} Dateien entsprechen ihrem Pin (Mein-Rezeptbuch @ ${String(pins.commit).slice(0, 7)})`);
  process.exit(0);
}
const QUELLE = resolve(arg("quelle") || process.env.MEIN_REZEPTBUCH || join(WURZEL, "../Mein-Rezeptbuch"));
const commit = execFileSync("git", ["-C", QUELLE, "rev-parse", (arg("commit") || VORGABE_COMMIT) + "^{commit}"]).toString().trim();
const dateien = {};
for (const [von, nach] of Object.entries(DATEIEN)) {
  const inhalt = execFileSync("git", ["-C", QUELLE, "show", `${commit}:${von}`], { maxBuffer: 1 << 26 });
  const ziel = join(WURZEL, nach);
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, inhalt);
  dateien[nach] = sha(inhalt);
}
writeFileSync(PIN, JSON.stringify({ quelle: "lausiklauskn-png/Mein-Rezeptbuch (Küchen-Kern kern/oberflaeche/)", repo: "lausiklauskn-png/Mein-Rezeptbuch", commit,
  gezogen: new Date().toISOString().slice(0, 10), dateien }, null, 1) + "\n");
console.log(`sprachkern: ${Object.keys(dateien).length} Dateien übernommen (Mein-Rezeptbuch @ ${commit.slice(0, 7)})`);
