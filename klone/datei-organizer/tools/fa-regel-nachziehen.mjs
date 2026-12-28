// Die Regel der Familienakte für die Übernahme aus dem Organizer (lib/organizer-uebernahme.ts, lib/organizer-rahmen.ts) byte-gleich nach
// tests/fa/ holen und mit Pin festhalten (2.28.121, HS2 B9: „Probe gegen die echte FA-Funktion organizerUebernahme“). Nur für die Probe
// tests/bestaetigen-probe.mjs – die App selbst nutzt sie nicht. Nie von Hand ändern; ändert die Akte ihre Regel, hier nachziehen.
//   node tools/fa-regel-nachziehen.mjs [--quelle <familienakte>] [--commit <hash>]   holen und Pin schreiben
//   node tools/fa-regel-nachziehen.mjs --pruefen                                      jede Datei gegen ihren Pin
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const PIN = join(WURZEL, "tests/fa/HERKUNFT.json");
const DATEIEN = { "lib/organizer-uebernahme.ts": "tests/fa/organizer-uebernahme.ts", "lib/organizer-rahmen.ts": "tests/fa/organizer-rahmen.ts", "lib/organizer-aktualisieren.ts": "tests/fa/organizer-aktualisieren.ts", "lib/betraege.ts": "tests/fa/betraege.ts", "lib/schema-name.ts": "tests/fa/schema-name.ts" };
const sha = (b) => createHash("sha256").update(b).digest("hex");
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? "" : process.argv[i + 1] || ""; };

export function pruefen() {
  if (!existsSync(PIN)) return ["kein Pin – node tools/fa-regel-nachziehen.mjs"];
  const pin = JSON.parse(readFileSync(PIN, "utf8")), fehler = [];
  for (const ziel of Object.values(DATEIEN)) {
    const p = join(WURZEL, ziel);
    if (!pin.dateien?.[ziel]) fehler.push(`${ziel} fehlt im Pin`);
    else if (!existsSync(p) || sha(readFileSync(p)) !== pin.dateien[ziel]) fehler.push(`${ziel} weicht vom Pin ab`);
  }
  return fehler;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  if (process.argv.includes("--pruefen")) {
    const f = pruefen(); if (f.length) { console.error("FA-Regel ROT:\n  " + f.join("\n  ")); process.exit(1); }
    console.log(`FA-Regel: ${Object.keys(DATEIEN).length} Dateien byte-gleich mit der Familienakte ${String(JSON.parse(readFileSync(PIN, "utf8")).commit).slice(0, 7)}`);
    process.exit(0);
  }
  const QUELLE = resolve(arg("quelle") || process.env.FAMILIENAKTE || join(WURZEL, "../Meine-Familienakte"));
  const commit = execFileSync("git", ["-C", QUELLE, "rev-parse", arg("commit") || "origin/main"], { encoding: "utf8" }).trim();
  const pin = { quelle: "Meine-Familienakte", commit, dateien: {} };
  mkdirSync(join(WURZEL, "tests/fa"), { recursive: true });
  for (const [von, ziel] of Object.entries(DATEIEN)) {
    const b = execFileSync("git", ["-C", QUELLE, "show", `${commit}:${von}`]);
    writeFileSync(join(WURZEL, ziel), b); pin.dateien[ziel] = sha(b);
  }
  writeFileSync(PIN, JSON.stringify(pin, null, 2) + "\n");
  console.log(`FA-Regel @ ${commit.slice(0, 7)} nach tests/fa/`);
}
