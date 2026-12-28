// 0.4.63: TresorAnschlussTest mit dem echten Tresor-Paket (JVM, ohne Android) und Gegenproben – je eine Zeile des Anschlusses verändert muss ROT werden.
// Braucht junit und hamcrest: node tools/native/gegenprobe-tresor.mjs <junit.jar> <hamcrest.jar> <android.jar>
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), jars = process.argv.slice(2).map((p) => path.resolve(p));
if (jars.length !== 3) { console.error("junit.jar, hamcrest.jar und android.jar angeben"); process.exit(2); }
const main = "android/app/src/main/java/de/familyprojekt", test = "android/app/src/test/java/de/familyprojekt/dateiorganizer/TresorAnschlussTest.java", trenn = path.delimiter;
const FAELLE = [
  ["unverändert", null, null],
  ["ohne alleHinweise", "offen.alleHinweise()", "java.util.Collections.<Map<String, Object>>emptyList()"],
  ["ohne heilenErlauben", "t.heilenErlauben();", ""],
  ["halber Passwort-Platz nicht genannt", "TresorOrdner.PasswortFalsch.mitHalbemPlatz(e)", "false"],
  ["falsches Passwort ohne neuen Versuch", '"TRESOR_PASSWORT_FALSCH".equals', '"ANDERS".equals'],
  ["ausgetauschter Fach-Schlüssel lässt den Tresor offen", '"TRESOR_FACH_SCHLUESSEL_ANDERS".equals(e.getMessage())', "false"],
];
let rot = 0;
for (const [name, alt, neu] of FAELLE) {
  const d = mkdtempSync(path.join(tmpdir(), "tresor-"));
  try {
    cpSync(path.join(root, main, "tresor"), path.join(d, "tresor"), { recursive: true });
    let t = readFileSync(path.join(root, main, "dateiorganizer/TresorAnschluss.java"), "utf8");
    if (alt) { if (t.split(alt).length !== 2) throw new Error(`Stelle nicht genau einmal da: ${alt}`); t = t.replace(alt, () => neu); }
    writeFileSync(path.join(d, "TresorAnschluss.java"), t);
    const quellen = [...readdirSync(path.join(d, "tresor")).map((n) => path.join(d, "tresor", n)), path.join(d, "TresorAnschluss.java"), path.join(root, test)];
    execFileSync("javac", ["-nowarn", "-encoding", "UTF-8", "-d", path.join(d, "aus"), "-cp", jars.join(trenn), ...quellen], { stdio: ["ignore", "ignore", "pipe"] });
    const r = spawnSync("java", ["-cp", [path.join(d, "aus"), ...jars].join(trenn), "org.junit.runner.JUnitCore", "de.familyprojekt.dateiorganizer.TresorAnschlussTest"], { encoding: "utf8", cwd: root });
    // Nur ein vollständiger Lauf zählt: „OK (5 tests)“ bzw. „Tests run: 5,  Failures: n“ – ein Absturz beweist nichts.
    const ok = /^OK \(5 tests\)/m.test(r.stdout), durch = /^Tests run: 5,/m.test(r.stdout), gut = alt ? durch && !ok : ok;
    console.log(`  ${gut ? "✓" : "✗ ROT:"} ${name}${alt ? " → Probe wird rot" : " → grün"}`);
    if (!gut) { rot++; console.log(r.stdout.slice(0, 2500), r.stderr.slice(-800)); }
  } finally { rmSync(d, { recursive: true, force: true }); }
}
console.log(rot ? `Tresor-Anschluss: ${rot} ROT` : `Tresor-Anschluss: ${FAELLE.length} grün`); process.exit(rot ? 1 : 0);
