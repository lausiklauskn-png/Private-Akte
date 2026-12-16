// pdf-lib (Zerlegen, Zusammenführen, lesbare Kopie) byte-gleich aus dem Workflow-PDF-Teil der Familienakte. Nie in der Kopie ändern.
// Der Stapel-Kern (Erkennung, lesbare Kopie, unsichere Wörter, Stand) kommt seit 0.4.42 mit dem Paket stapel-werkzeug/
// (tools/stapel-werkzeug-nachziehen.mjs) – hier liegt nur noch pdf-lib.
//   node tools/stapel-nachziehen.mjs [../Meine-Familienakte] [--commit <sha>]   → kopiert per git show am Commit, schreibt den Pin
//   node tools/stapel-nachziehen.mjs --pruefen                                    → prüft die Datei gegen den Pin (Bau und CI)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PIN = path.join(root, "src/public/vendor/pdf-lib-herkunft.json");
/** Quelle in der Familienakte → Ablage hier. */
const DATEIEN = {
  "public/wfpdf/pdf-lib.min.js": "src/public/vendor/pdf-lib/pdf-lib.min.js",
};
const sha = (b) => createHash("sha256").update(b).digest("hex");
const args = process.argv.slice(2);

if (args.includes("--pruefen")) {
  const pin = JSON.parse(readFileSync(PIN, "utf8")); const fehler = [];
  for (const [nach, d] of Object.entries(pin.dateien)) {
    const p = path.join(root, nach);
    if (!existsSync(p)) { fehler.push(`${nach}: fehlt`); continue; }
    const s = sha(readFileSync(p)); if (s !== d.sha256) fehler.push(`${nach}: Prüfsumme ${s} ≠ Pin ${d.sha256}`);
  }
  for (const nach of Object.values(DATEIEN)) if (!pin.dateien[nach]) fehler.push(`${nach}: nicht gepinnt`);
  if (fehler.length) { console.error(fehler.map((f) => `✗ Stapel-Kern: ${f}`).join("\n") + "\nNie in der Kopie ändern – node tools/stapel-nachziehen.mjs"); process.exit(1); }
  console.log(`🟢 pdf-lib byte-gleich: ${Object.keys(pin.dateien).length} Dateien @ ${pin.quelle} ${pin.commit.slice(0, 7)}${pin.zweig ? ` (${pin.zweig})` : ""}`);
  process.exit(0);
}

const quelle = path.resolve(args.find((a, i) => !a.startsWith("--") && !["--commit", "--zweig"].includes(args[i - 1])) || path.join(root, "../Meine-Familienakte"));
const commit = execFileSync("git", ["-C", quelle, "rev-parse", args.includes("--commit") ? args[args.indexOf("--commit") + 1] : "HEAD"], { encoding: "utf8" }).trim();
const zweig = args.includes("--zweig") ? args[args.indexOf("--zweig") + 1] : null;
const dateien = {};
for (const [von, nach] of Object.entries(DATEIEN)) {
  const b = execFileSync("git", ["-C", quelle, "show", `${commit}:${von}`], { maxBuffer: 16 << 20 });
  mkdirSync(path.dirname(path.join(root, nach)), { recursive: true }); writeFileSync(path.join(root, nach), b);
  dateien[nach] = { quelle: von, sha256: sha(b), bytes: b.length };
}
writeFileSync(PIN, JSON.stringify({
  _: "pdf-lib byte-gleich aus der Familienakte. Nur über node tools/stapel-nachziehen.mjs; geprüft im Bau (--pruefen).",
  quelle: "lausiklauskn-png/Meine-Familienakte", ...(zweig ? { zweig } : {}), commit, gezogen: new Date().toISOString().slice(0, 10), dateien,
}, null, 2) + "\n");
console.log(`${Object.keys(dateien).length} Dateien übernommen @ ${commit}`);
