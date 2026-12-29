// Zweiter Betragsleser: byte-gleich aus BookLedgerPro → lib/blp-betrag.ts (mit Pin tools/blp-betrag-herkunft.json). Nie von Hand ändern, nur über dieses Skript.
//   node tools/blp-betrag-nachziehen.mjs --blp <Ordner von BookLedgerPro>   nachziehen (Commit wird gemerkt)
//   node tools/blp-betrag-nachziehen.mjs --pruefen [--blp <Ordner>]          im Bau: Datei = Pin; mit --blp auch gegen die Quelle
// Übernommen werden src/domain/betragLeser.js ganz und aus src/ai/extract.js die Funktion findeBrutto (mit ihrer Gegenkontrolle `altBrutto`); der Rest von
// extract.js liest Datum, Aussteller und Nummer (mit unserem eigenen Kern) und gehört nicht hierher.
import { readFileSync, writeFileSync } from "node:fs"; import { join, resolve } from "node:path"; import { createHash } from "node:crypto"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const W = fileURLToPath(new URL("..", import.meta.url)), ZIEL = join(W, "lib/blp-betrag.ts"), PIN = join(W, "tools/blp-betrag-herkunft.json");
const a = process.argv.slice(2), blp = a.includes("--blp") ? resolve(a[a.indexOf("--blp") + 1]) : "", sha = (t) => createHash("sha256").update(t).digest("hex"), aus = (t) => { console.error(`🔴 ${t}`); process.exit(1); };
const A = "// >>> src/domain/betragLeser.js (ganz, byte-gleich)\n", B = "// <<< src/domain/betragLeser.js\n", C = "// >>> src/ai/extract.js: findeBrutto (byte-gleich)\n", D = "// <<< src/ai/extract.js\n";
const teil = (t, von, bis) => { const i = t.indexOf(von), j = t.lastIndexOf(bis); if (i < 0 || j < i) aus(`„${von.trim()}“ fehlt`); return t.slice(i + von.length, j); };
/** Beschreibung und Rumpf von findeBrutto, wie sie in extract.js stehen. */
const schneiden = (t) => { const f = t.indexOf("\nfunction findeBrutto("), i = t.lastIndexOf("\n/**", f) + 1, j = t.indexOf("\n}\n", f) + 3; if (f < 0 || i < 1 || j < 3 || t.slice(i, f).includes("\n\n")) aus("findeBrutto in extract.js nicht gefunden"); return t.slice(i, j); };
const quelle = () => ({ leser: readFileSync(join(blp, "src/domain/betragLeser.js"), "utf8"), brutto: schneiden(readFileSync(join(blp, "src/ai/extract.js"), "utf8")) });
if (a.includes("--pruefen")) {
  const pin = JSON.parse(readFileSync(PIN, "utf8")), ist = readFileSync(ZIEL, "utf8"), leser = teil(ist, A, B), brutto = teil(ist, C, D);
  if (sha(ist) !== pin.datei_sha256 || sha(leser) !== pin.betragLeser_sha256 || sha(brutto) !== pin.findeBrutto_sha256) aus("lib/blp-betrag.ts weicht vom Pin ab – nur über tools/blp-betrag-nachziehen.mjs ändern");
  if (blp) { const q = quelle(); if (q.leser !== leser || q.brutto !== brutto) aus("BookLedgerPro hat einen anderen Stand – nachziehen und neu messen"); }
  console.log(`Zweiter Betragsleser = BookLedgerPro ${pin.commit.slice(0, 8)}`); process.exit(0);
}
if (!blp) aus("--blp <Ordner von BookLedgerPro> fehlt");
const q = quelle(), git = (...x) => execFileSync("git", ["-C", blp, ...x]).toString().trim(), commit = git("rev-parse", "HEAD");
if (git("status", "--porcelain", "--", "src/domain/betragLeser.js", "src/ai/extract.js")) aus("die Quelle hat ungesicherte Änderungen");
const datei = `/* eslint-disable */\n// @ts-nocheck\n// Zweiter Betragsleser, byte-gleich aus BookLedgerPro @ ${commit}. Nicht von Hand ändern: tools/blp-betrag-nachziehen.mjs.\n${A}${q.leser}${B}${C}${q.brutto}${D}export { findeBrutto };\n`;
writeFileSync(ZIEL, datei);
writeFileSync(PIN, JSON.stringify({ quelle: "https://github.com/lausiklauskn-png/BookLedgerPro", commit, dateien: ["src/domain/betragLeser.js", "src/ai/extract.js (nur findeBrutto)"], betragLeser_sha256: sha(q.leser), findeBrutto_sha256: sha(q.brutto), datei_sha256: sha(datei) }, null, 1) + "\n");
console.log(`lib/blp-betrag.ts aus BookLedgerPro ${commit.slice(0, 8)}`);
