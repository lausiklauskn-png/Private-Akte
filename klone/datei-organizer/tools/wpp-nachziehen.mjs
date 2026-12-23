// Bausteine aus Workflow PDF Pro byte-gleich mit Pin (Klaus 09.12.2026 über die Hauptsitzung, Organizer-Sitzung „Stapel prüfen“):
//  · de.familyprojekt.hintergrund (ProHintergrundPlugin, ProHintergrundDienst): Vordergrund-Dienst mit Mitteilung, damit „Stapel prüfen“
//    bei ausgeschaltetem Bildschirm weiterläuft (gemeinsamer Baustein aller Pro-Apps, Quelle dort Private Brain Pro).
//  · tools/ci/gradle-mit-wiederholung.sh: Gradle nur bei HTTP 429 von Maven Central bis zu dreimal (WPP PR #100).
//  · src/wpp/ (0.4.54): pro-markieren.js/.css (Markieren, Radieren, Filter, Notizen als echte PDF-Anmerkungen) und pro-ziehen.js – eigener Pin
//    src/wpp/HERKUNFT.json, nachziehen mit „--dokument“, damit der Pin der Android-Bausteine stehen bleibt.
//  · src/wpp/pro-pdf-rein.js (0.4.54): PDFs ohne Reste speichern – eigener Pin src/wpp/rein-herkunft.json, nachziehen mit „--rein“.
// Nie von Hand ändern. Aufruf: node tools/wpp-nachziehen.mjs [../Workflow-PDF-Pro] [--commit <sha>] [--dokument | --rein] | --pruefen
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const HUELLE = [
  "android/app/src/main/java/de/familyprojekt/hintergrund/ProHintergrundPlugin.java",
  "android/app/src/main/java/de/familyprojekt/hintergrund/ProHintergrundDienst.java",
  "tools/ci/gradle-mit-wiederholung.sh",
  "android/app/src/main/java/de/familyprojekt/fenster/FensterRaender.java", // 0.4.54: Leisten, Handy-Tasten, Fensterleiste, Tastatur – ein Weg für alle Pro-Apps
  "android/app/src/test/java/de/familyprojekt/fenster/FensterRaenderTest.java",
  "android/app/src/main/java/de/familyprojekt/fenster/TastaturHilfe.java", // 0.4.56: Tastatur nach dem Antippen eines Felds ohne Verbindung → einmal neu verlangen
  "android/app/src/test/java/de/familyprojekt/fenster/TastaturHilfeTest.java",
  "android/app/src/main/java/de/familyprojekt/fenster/TastenStreifen.java", // 0.4.56: Android 15 mit dunklem System – Streifen hinter den drei Tasten dunkel
  "android/app/src/test/java/de/familyprojekt/fenster/TastenStreifenTest.java",
];
// Ziel im Organizer → Pfad in Workflow PDF Pro
const GRUPPEN = {
  huelle: { pin: "tools/wpp-herkunft.json", dateien: Object.fromEntries(HUELLE.map((p) => [p, p])) },
  dokument: { pin: "src/wpp/HERKUNFT.json", dateien: { "src/wpp/pro-markieren.js": "native/pro-markieren.js", "src/wpp/pro-markieren.css": "native/pro-markieren.css", "src/wpp/pro-ziehen.js": "native/pro-ziehen.js" } },
  rein: { pin: "src/wpp/rein-herkunft.json", dateien: { "src/wpp/pro-pdf-rein.js": "native/pro-pdf-rein.js" } },
};
const sha = (b) => createHash("sha256").update(b).digest("hex");
if (args.includes("--pruefen")) {
  let fehler = 0; const aus = [];
  for (const g of Object.values(GRUPPEN)) {
    const pin = JSON.parse(readFileSync(path.join(root, g.pin), "utf8"));
    for (const p of Object.keys(g.dateien)) { const d = pin.dateien[p]; if (!d || !existsSync(path.join(root, p)) || sha(readFileSync(path.join(root, p))) !== d) { console.error(`✗ ${p} weicht vom Pin ab (Workflow PDF Pro)`); fehler++; } }
    aus.push(`${Object.keys(g.dateien).length} @ ${pin.commit.slice(0, 7)}`);
  }
  if (fehler) process.exit(1);
  console.log(`🟢 Workflow-PDF-Pro-Bausteine byte-gleich: ${aus.join(", ")}`); process.exit(0);
}
const gruppe = GRUPPEN[args.includes("--dokument") ? "dokument" : args.includes("--rein") ? "rein" : "huelle"];
const quelle = path.resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--commit") || path.join(root, "../Workflow-PDF-Pro"));
const commit = execFileSync("git", ["-C", quelle, "rev-parse", args.includes("--commit") ? args[args.indexOf("--commit") + 1] : "HEAD"], { encoding: "utf8" }).trim();
const pin = { _: "Byte-gleich aus lausiklauskn-png/Workflow-PDF-Pro; nur über tools/wpp-nachziehen.mjs, geprüft im Bau (--pruefen).", quelle: "lausiklauskn-png/Workflow-PDF-Pro", commit, dateien: {} };
for (const [p, von] of Object.entries(gruppe.dateien)) {
  const b = execFileSync("git", ["-C", quelle, "show", `${commit}:${von}`], { maxBuffer: 4 << 20 });
  mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); writeFileSync(path.join(root, p), b); pin.dateien[p] = sha(b);
}
writeFileSync(path.join(root, gruppe.pin), JSON.stringify(pin, null, 2) + "\n");
console.log(`${Object.keys(gruppe.dateien).length} Dateien übernommen @ ${commit}`);
