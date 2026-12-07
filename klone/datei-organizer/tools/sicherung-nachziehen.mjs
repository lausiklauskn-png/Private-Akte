// Backup-Bausteine der Familienakte (Einrichten-Leiste, verschlüsseltes Backup, Auto-Backup an einen zweiten Ort) byte-gleich nach
// lib/sicherung/ holen und mit Pin festhalten (Klaus 03.12.2026: „im Prinzip derselbe Weg“ wie Familienakte und Private Akte).
// Nie von Hand ändern: Änderungen gehören in die Familienakte (lib/einrichten.ts, lib/sicherung-krypto.ts, lib/zweiter-ort.ts),
// dann hier nachziehen. Was dem Organizer gehört (Dateinamen „Datei-Organizer_Sicherung_…“, Format-Marke, Schritte der Leiste),
// steht in der Hülle daneben: lib/organizer-sicherung.ts.
//   node tools/sicherung-nachziehen.mjs [--quelle <familienakte>] [--commit <hash>]   holen und Pin schreiben
//   node tools/sicherung-nachziehen.mjs --pruefen                                      jede Datei gegen ihren Pin (läuft in `npm run build`)
// Gelesen wird am festen Commit (git show), nicht der ausgecheckte Stand.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const PIN = join(WURZEL, "lib/sicherung/HERKUNFT.json");
/** Quelle in der Familienakte → Ziel hier. */
const DATEIEN = {
  "lib/einrichten.ts": "lib/sicherung/einrichten.ts",
  "lib/sicherung-krypto.ts": "lib/sicherung/sicherung-krypto.ts",
  "lib/zweiter-ort.ts": "lib/sicherung/zweiter-ort.ts",
};
const VORGABE_COMMIT = "e64dba18c646fc38f78f9d1b7c5851d2497c78c9";
const sha = (b) => createHash("sha256").update(b).digest("hex");
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? "" : process.argv[i + 1] || ""; };

if (process.argv.includes("--pruefen")) {
  if (!existsSync(PIN)) { console.error("Sicherung: kein Pin – node tools/sicherung-nachziehen.mjs"); process.exit(1); }
  const pin = JSON.parse(readFileSync(PIN, "utf8")), fehler = [];
  for (const ziel of Object.values(DATEIEN)) {
    const p = join(WURZEL, ziel);
    if (!pin.dateien?.[ziel]) fehler.push(`${ziel} fehlt im Pin`);
    else if (!existsSync(p) || sha(readFileSync(p)) !== pin.dateien[ziel]) fehler.push(`${ziel} weicht vom Pin ab`);
  }
  if (fehler.length) { console.error("Sicherung ROT:\n  " + fehler.join("\n  ") + "\n  Nie von Hand ändern – node tools/sicherung-nachziehen.mjs"); process.exit(1); }
  console.log(`Sicherung: ${Object.keys(DATEIEN).length} Dateien byte-gleich mit der Familienakte ${String(pin.commit).slice(0, 7)}`);
  process.exit(0);
}

const QUELLE = resolve(arg("quelle") || process.env.FAMILIENAKTE || join(WURZEL, "../Meine-Familienakte"));
const commit = execFileSync("git", ["-C", QUELLE, "rev-parse", (arg("commit") || VORGABE_COMMIT) + "^{commit}"]).toString().trim();
const dateien = {};
for (const [von, nach] of Object.entries(DATEIEN)) {
  const b = execFileSync("git", ["-C", QUELLE, "show", `${commit}:${von}`], { maxBuffer: 16 * 1024 * 1024 });
  mkdirSync(dirname(join(WURZEL, nach)), { recursive: true });
  writeFileSync(join(WURZEL, nach), b);
  dateien[nach] = sha(b);
}
writeFileSync(PIN, JSON.stringify({
  quelle: "lausiklauskn-png/Meine-Familienakte (lib/einrichten.ts, lib/sicherung-krypto.ts, lib/zweiter-ort.ts)", commit,
  gezogen: new Date().toISOString().slice(0, 10), werkzeug: "tools/sicherung-nachziehen.mjs",
  hinweis: "Nie von Hand ändern. In der Familienakte pflegen, dann hier nachziehen. App-Eigenes in lib/organizer-sicherung.ts.",
  dateien,
}, null, 1) + "\n");
console.log(`Sicherung: ${Object.keys(dateien).length} Dateien von der Familienakte ${commit.slice(0, 7)} geholt`);
