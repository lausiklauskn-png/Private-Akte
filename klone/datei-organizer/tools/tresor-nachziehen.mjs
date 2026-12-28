// Gemeinsamer Pro-Tresor (Paket de.familyprojekt.tresor) byte-gleich aus Workflow PDF Pro (Klaus 30.11.2026: direkter Weg an die Akten).
// 0.4.63: der ganze Ordner samt Paket-Proben (vorher eine feste Liste von Dateien).
// Aufruf: node tools/tresor-nachziehen.mjs [../Workflow-PDF-Pro] [--commit <sha>] | --pruefen. Nie von Hand ändern.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pruefen = process.argv.includes("--pruefen");
const pinDatei = path.join(root, "android/tresor-herkunft.json");
const ORDNER = ["android/app/src/main/java/de/familyprojekt/tresor", "android/app/src/test/java/de/familyprojekt/tresor"];
const hier = () => ORDNER.flatMap((o) => (existsSync(path.join(root, o)) ? readdirSync(path.join(root, o)).map((n) => `${o}/${n}`) : []));
const sha = (b) => createHash("sha256").update(b).digest("hex");
if (pruefen) {
  const pin = JSON.parse(readFileSync(pinDatei, "utf8")); let fehler = 0;
  for (const [p, s] of Object.entries(pin.dateien)) if (!existsSync(path.join(root, p)) || sha(readFileSync(path.join(root, p))) !== s) { console.log(`🔴 ${p}`); fehler++; }
  for (const p of hier()) if (!(p in pin.dateien)) { console.log(`🔴 nicht gepinnt: ${p}`); fehler++; }
  console.log(fehler ? `Tresor-Paket: ${fehler} abweichend` : `🟢 Tresor-Paket byte-gleich @ ${pin.commit}`); process.exit(fehler ? 1 : 0);
}
const args = process.argv.slice(2), ci = args.indexOf("--commit");
const quelle = path.resolve(args.find((a, i) => !a.startsWith("--") && (ci < 0 || i !== ci + 1)) || "../Workflow-PDF-Pro");
const git = (...a) => execFileSync("git", ["-C", quelle, ...a], { maxBuffer: 4 << 20 });
const commit = git("rev-parse", ci < 0 ? "HEAD" : args[ci + 1]).toString().trim();
const dateien = git("ls-tree", "-r", "--name-only", commit, "--", ...ORDNER).toString().trim().split("\n");
const pin = { _: "Byte-gleich aus lausiklauskn-png/Workflow-PDF-Pro; nur über tools/tresor-nachziehen.mjs.", commit, dateien: {} };
for (const p of hier()) rmSync(path.join(root, p));
for (const p of dateien) {
  const bytes = git("show", `${commit}:${p}`);
  mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); writeFileSync(path.join(root, p), bytes); pin.dateien[p] = sha(bytes);
}
writeFileSync(pinDatei, JSON.stringify(pin, null, 2) + "\n");
console.log(`${dateien.length} Dateien übernommen @ ${commit}`);
