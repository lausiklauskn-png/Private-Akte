// Gemeinsamer Pro-Tresor (Paket de.familyprojekt.tresor) byte-gleich aus Workflow PDF Pro (Klaus 30.11.2026: direkter Weg an die Akten).
// Aufruf: node tools/tresor-nachziehen.mjs [../Workflow-PDF-Pro] [--pruefen]. Nie von Hand ändern.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pruefen = process.argv.includes("--pruefen");
const pinDatei = path.join(root, "android/tresor-herkunft.json");
const basis = "android/app/src/main/java/de/familyprojekt/tresor";
const dateien = ["Ablage", "DateiAblage", "Eintrag", "Ersatzschluessel", "Fach", "Hauptordner", "Json", "SafAblage", "Profile", "TresorOrdner", "Uebergaben", "Umzug", "UnterAblage", "VaultCrypto"];
const sha = (b) => createHash("sha256").update(b).digest("hex");
if (pruefen) {
  const pin = JSON.parse(readFileSync(pinDatei, "utf8")); let fehler = 0;
  for (const [p, s] of Object.entries(pin.dateien)) if (!existsSync(path.join(root, p)) || sha(readFileSync(path.join(root, p))) !== s) { console.log(`🔴 ${p}`); fehler++; }
  console.log(fehler ? `Tresor-Paket: ${fehler} abweichend` : `🟢 Tresor-Paket byte-gleich @ ${pin.commit}`); process.exit(fehler ? 1 : 0);
}
const quelle = path.resolve(process.argv.slice(2).find((a) => !a.startsWith("--")) || "../Workflow-PDF-Pro");
const commit = execFileSync("git", ["-C", quelle, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const pin = { _: "Byte-gleich aus lausiklauskn-png/Workflow-PDF-Pro; nur über tools/tresor-nachziehen.mjs.", commit, dateien: {} };
for (const n of dateien) {
  const p = `${basis}/${n}.java`, bytes = execFileSync("git", ["-C", quelle, "show", `${commit}:${p}`], { maxBuffer: 4 << 20 });
  mkdirSync(path.join(root, basis), { recursive: true }); writeFileSync(path.join(root, p), bytes); pin.dateien[p] = sha(bytes);
}
writeFileSync(pinDatei, JSON.stringify(pin, null, 2) + "\n");
console.log(`${dateien.length} Dateien übernommen @ ${commit}`);
