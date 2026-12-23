// Gemeinsamer Lesekern „Seiten putzen“ + PaddleOCR („Genau“) byte-gleich aus Workflow PDF Pro (Klaus 09.12.2026 über die Hauptsitzung).
// Der GANZE Ordner native/lesekern/ (seite-putzen.js, paddle-leser.js, modelle/, onnxruntime/, HERKUNFT.json) kommt unverändert nach
// src/public/vendor/lesekern/. Nie in der Kopie ändern – Verbesserungen nur in Workflow PDF Pro, dann hier nachziehen.
//   node tools/lesekern-nachziehen.mjs [../Workflow-PDF-Pro] [--commit <sha>]   → kopiert (per git show am Commit) und schreibt den Pin
//   node tools/lesekern-nachziehen.mjs ../workflow-pdf --basic --commit <sha>     → derselbe Ordner aus Workflow PDF (Basic, dort assets/lesekern/), wenn er dort
//                                                                                    schon auf main liegt; die Prüfung ist dieselbe
//   node tools/lesekern-nachziehen.mjs --pruefen                                  → prüft jede Datei gegen den Pin UND gegen die
//                                                                                    HERKUNFT.json der Quelle (läuft im Bau und in der CI)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ZIEL = path.join(root, "src/public/vendor/lesekern");
const PIN = path.join(root, "src/public/vendor/lesekern-herkunft.json");
const sha = (b) => createHash("sha256").update(b).digest("hex");
const args = process.argv.slice(2);
const [QUELLREPO, QUELLNAME, QUELLPFAD] = args.includes("--basic") ? ["lausiklauskn-png/Workflow-PDF", "Workflow PDF", "assets/lesekern"] : ["lausiklauskn-png/Workflow-PDF-Pro", "Workflow PDF Pro", "native/lesekern"];

function alleDateien(ordner, rel = "") {
  const out = [];
  for (const n of readdirSync(path.join(ordner, rel)).sort()) {
    const r = rel ? `${rel}/${n}` : n;
    if (statSync(path.join(ordner, r)).isDirectory()) out.push(...alleDateien(ordner, r)); else out.push(r);
  }
  return out;
}

if (args.includes("--pruefen")) {
  const fehler = [];
  if (!existsSync(PIN)) { console.error("✗ src/public/vendor/lesekern-herkunft.json fehlt"); process.exit(1); }
  const pin = JSON.parse(readFileSync(PIN, "utf8"));
  const quelle = JSON.parse(readFileSync(path.join(ZIEL, "HERKUNFT.json"), "utf8"));
  const da = existsSync(ZIEL) ? alleDateien(ZIEL) : [];
  for (const [r, d] of Object.entries(pin.dateien)) {
    const p = path.join(ZIEL, r);
    if (!existsSync(p)) { fehler.push(`${r}: fehlt`); continue; }
    const b = readFileSync(p), s = sha(b);
    if (s !== d.sha256 || b.length !== d.bytes) fehler.push(`${r}: Prüfsumme ${s} ≠ Pin ${d.sha256}`);
    // zweite Prüfung: die Quelle hat jede Datei (außer ihrer HERKUNFT.json) selbst gepinnt
    if (r !== "HERKUNFT.json" && quelle.dateien?.[r]?.sha256 !== s) fehler.push(`${r}: weicht von HERKUNFT.json der Quelle ab`);
  }
  for (const r of da) if (!pin.dateien[r]) fehler.push(`${r}: liegt im Ordner, ist aber nicht gepinnt`);
  for (const r of Object.keys(quelle.dateien || {})) if (!pin.dateien[r]) fehler.push(`${r}: in der Quelle gepinnt, hier nicht übernommen`);
  if (quelle.sha256 !== pin.dateien["seite-putzen.js"]?.sha256) fehler.push("seite-putzen.js: Pin der Quelle (sha256) passt nicht");
  if (fehler.length) { console.error(fehler.map((f) => `✗ Lesekern: ${f}`).join("\n") + "\nNie in der Kopie ändern – node tools/lesekern-nachziehen.mjs"); process.exit(1); }
  console.log(`🟢 Lesekern byte-gleich: ${Object.keys(pin.dateien).length} Dateien @ ${pin.quelle} ${pin.commit.slice(0, 7)}`);
  process.exit(0);
}

const quelleOrdner = path.resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--commit") || path.join(root, "../Workflow-PDF-Pro"));
const commit = args.includes("--commit") ? args[args.indexOf("--commit") + 1] : execFileSync("git", ["-C", quelleOrdner, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const voll = execFileSync("git", ["-C", quelleOrdner, "rev-parse", commit], { encoding: "utf8" }).trim();
const liste = execFileSync("git", ["-C", quelleOrdner, "ls-tree", "-r", "--name-only", voll, `${QUELLPFAD}/`], { encoding: "utf8" }).split("\n").filter(Boolean);
if (!liste.length) throw new Error(`${QUELLPFAD}/ fehlt in ${quelleOrdner} @ ${voll}`);
const dateien = {};
for (const p of liste) {
  const b = execFileSync("git", ["-C", quelleOrdner, "show", `${voll}:${p}`], { maxBuffer: 64 << 20 });
  const r = p.slice(QUELLPFAD.length + 1);
  mkdirSync(path.dirname(path.join(ZIEL, r)), { recursive: true });
  writeFileSync(path.join(ZIEL, r), b);
  dateien[r] = { sha256: sha(b), bytes: b.length };
}
writeFileSync(PIN, JSON.stringify({
  _: `Lesekern byte-gleich aus ${QUELLNAME} (ganzer Ordner ${QUELLPFAD}/). Nur über node tools/lesekern-nachziehen.mjs; geprüft im Bau (--pruefen).`,
  quelle: QUELLREPO, pfad: `${QUELLPFAD}/`, commit: voll, gezogen: new Date().toISOString().slice(0, 10), dateien,
}, null, 2) + "\n");
console.log(`${liste.length} Dateien übernommen @ ${voll}`);
