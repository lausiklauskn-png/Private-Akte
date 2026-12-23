// Gegenprobe in der CI (HS5 22.12.2026): der alte Stand muss an einer PRÜFUNG scheitern. Bisher galt jeder Fehler als „rot wie erwartet“ – auch ein Absturz, eine fehlende Datei
// oder ein Tippfehler im Aufruf; dann beweist die Gegenprobe nichts.
//   node tools/ci/gegenprobe.mjs <probe.mjs> [Optionen der Probe]      → exit 0 nur, wenn die Probe bis zu ihrer Schlusszeile lief und mindestens eine Prüfung rot war
//   node tools/ci/gegenprobe.mjs --selbsttest
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
/** Urteil über Ausgabe und Rückgabewert einer Probe. */
export function urteil(aus, code) {
  const zeilen = aus.split("\n"), rot = zeilen.filter((z) => /^\s*(?:🔴|✗)/u.test(z)), echt = rot.filter((z) => !/abgebrochen|abgestürzt|Abbruch/i.test(z));
  if (code === null) return { ok: false, satz: "Gegenprobe abgebrochen (Signal)" };
  if (code === 0) return { ok: false, satz: "Gegenprobe NICHT rot" };
  if (/^Node\.js v\d/m.test(aus) || /^node:internal\//m.test(aus)) return { ok: false, satz: `Gegenprobe abgestürzt (exit ${code}) – das beweist nichts` };
  if (!echt.length) return { ok: false, satz: `Gegenprobe endet mit ${code}, aber keine Prüfung ist rot – das beweist nichts` };
  if (!zeilen.slice(-12).some((z) => /\d+\s*(?:grün|rot|ROT)|(?:ROT|rot)\s*:\s*\d+/u.test(z))) return { ok: false, satz: "Gegenprobe ohne Schlusszeile – vorher abgebrochen" };
  return { ok: true, satz: `Gegenprobe rot wie erwartet (${echt.length})` };
}
const direkt = process.argv[1] === fileURLToPath(import.meta.url); // sonst nur importiert
if (direkt && process.argv[2] === "--selbsttest") {
  const f = [["rot", "🟢 a\n🔴 b – x\nProbe: 1 grün · 1 ROT\n", 1, true], ["andere Schreibweise", "  ✓ a\n  ✗ ROT: b\nDokument-Probe ROT: 1", 1, true], ["grün", "🟢 a\nProbe: 1 grün · 0 ROT", 0, false], ["Absturz", "🔴 b\nfile.mjs:3\nnode:internal/modules\nNode.js v22.24.0", 1, false], ["Datei fehlt", "Error: Cannot find module\nNode.js v22.24.0", 1, false],
    ["nur abgebrochen", "  ✗ ROT: abgebrochen – Timeout\nProbe: 0 grün, 1 rot", 1, false], ["ohne Schlusszeile", "🟢 a\n🔴 b", 1, false], ["getötet", "🔴 b\nProbe: 0 grün, 1 rot", null, false]];
  const falsch = f.filter(([, a, c, soll]) => urteil(a, c).ok !== soll); for (const [n, a, c] of f) console.log(`${falsch.some((x) => x[0] === n) ? "🔴" : "🟢"} ${n}: ${urteil(a, c).satz}`); console.log(`Gegenprobe-Werkzeug: ${f.length - falsch.length} grün, ${falsch.length} rot`); process.exit(falsch.length ? 1 : 0);
}
if (direkt) {
  const k = spawn(process.execPath, process.argv.slice(2), { stdio: ["ignore", "pipe", "pipe"] }); let aus = "";
  for (const s of [k.stdout, k.stderr]) s.setEncoding("utf8").on("data", (d) => { aus += d; process.stdout.write(d); });
  k.on("close", (code) => { const u = urteil(aus, code); console.log(`${process.argv.slice(2, 3)}: ${u.satz}`); process.exit(u.ok ? 0 : 1); });
}
