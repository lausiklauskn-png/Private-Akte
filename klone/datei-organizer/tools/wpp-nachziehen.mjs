// Bausteine aus Workflow PDF Pro byte-gleich mit Pin (Klaus 09.12.2026 über die Hauptsitzung, Organizer-Sitzung „Stapel prüfen“):
//  · de.familyprojekt.hintergrund (ProHintergrundPlugin, ProHintergrundDienst): Vordergrund-Dienst mit Mitteilung, damit „Stapel prüfen“
//    bei ausgeschaltetem Bildschirm weiterläuft (gemeinsamer Baustein aller Pro-Apps, Quelle dort Private Brain Pro).
//  · tools/ci/gradle-mit-wiederholung.sh: Gradle nur bei HTTP 429 von Maven Central bis zu dreimal (WPP PR #100).
// Nie von Hand ändern. Aufruf: node tools/wpp-nachziehen.mjs [../Workflow-PDF-Pro] [--commit <sha>] | --pruefen
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PIN = path.join(root, "tools/wpp-herkunft.json");
const DATEIEN = [
  "android/app/src/main/java/de/familyprojekt/hintergrund/ProHintergrundPlugin.java",
  "android/app/src/main/java/de/familyprojekt/hintergrund/ProHintergrundDienst.java",
  "tools/ci/gradle-mit-wiederholung.sh",
];
const sha = (b) => createHash("sha256").update(b).digest("hex");
const args = process.argv.slice(2);
if (args.includes("--pruefen")) {
  const pin = JSON.parse(readFileSync(PIN, "utf8")); let fehler = 0;
  for (const p of DATEIEN) { const d = pin.dateien[p]; if (!d || !existsSync(path.join(root, p)) || sha(readFileSync(path.join(root, p))) !== d) { console.error(`✗ ${p} weicht vom Pin ab (Workflow PDF Pro)`); fehler++; } }
  if (fehler) process.exit(1);
  console.log(`🟢 Workflow-PDF-Pro-Bausteine byte-gleich: ${DATEIEN.length} Dateien @ ${pin.commit.slice(0, 7)}`); process.exit(0);
}
const quelle = path.resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--commit") || path.join(root, "../Workflow-PDF-Pro"));
const commit = execFileSync("git", ["-C", quelle, "rev-parse", args.includes("--commit") ? args[args.indexOf("--commit") + 1] : "HEAD"], { encoding: "utf8" }).trim();
const pin = { _: "Byte-gleich aus lausiklauskn-png/Workflow-PDF-Pro; nur über tools/wpp-nachziehen.mjs, geprüft im Bau (--pruefen).", quelle: "lausiklauskn-png/Workflow-PDF-Pro", commit, dateien: {} };
for (const p of DATEIEN) {
  const b = execFileSync("git", ["-C", quelle, "show", `${commit}:${p}`], { maxBuffer: 4 << 20 });
  mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); writeFileSync(path.join(root, p), b); pin.dateien[p] = sha(b);
}
writeFileSync(PIN, JSON.stringify(pin, null, 2) + "\n");
console.log(`${DATEIEN.length} Dateien übernommen @ ${commit}`);
