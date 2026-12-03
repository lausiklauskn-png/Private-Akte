// Claude-Kern aus der Familienakte („Mit KI arbeiten“ / „Direkt mit Claude“, Plan dort docs/PLAN_2026-12-01_CLAUDE-ZUGANG.md) byte-gleich
// nach lib/claudekern/ holen – wie Private Brain Pro (tools/claudekern-nachziehen.mjs dort). Nie von Hand ändern: Änderungen gehören in
// die Familienakte (lib/claudekern/, lib/claude-tor.ts), dann hier nachziehen.
//   node tools/claudekern-nachziehen.mjs [--quelle <familienakte>]   holen und Pin schreiben (Vorgabe ../Meine-Familienakte oder $FAMILIENAKTE)
//   node tools/claudekern-nachziehen.mjs --pruefen                    jede Datei gegen ihren Pin (läuft in `npm run build`)
// Dazu das Tor der Familienakte (lib/claude-tor.ts: Maske mit lesbaren Firmen, Rückweg-Prüfung, Prüfliste) nach lib/claudetor/.
// Es importiert ./maske.ts, ./ki-auftrag.ts, ./sortierkern/ki-sortieren.ts und ./pseudokern/rueckweg.ts – in diesem Repo liegen
// diese Bausteine (selbst gepinnt) unter lib/maske/, lib/ki-sortieren.ts und lib/pseudo/. Die Weichen in lib/claudetor/ leiten nur
// weiter (eine Zeile `export … from`) und gehören der App; geprüft wird, dass sie da sind und nur weiterleiten.
// Das Anthropic-SDK kommt über package.json (gleiche Fassung wie in der Familienakte) und wird von Vite gebündelt.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const PIN = join(WURZEL, "lib/claudekern/HERKUNFT.json");
/** Quelle in der Familienakte → Ziel hier. */
const DATEIEN = {
  "lib/claudekern/kosten.ts": "lib/claudekern/kosten.ts",
  "lib/claudekern/werkzeuge.ts": "lib/claudekern/werkzeuge.ts",
  "lib/claudekern/lauf.ts": "lib/claudekern/lauf.ts",
  "lib/claudekern/schluessel.ts": "lib/claudekern/schluessel.ts",
  "lib/claude-tor.ts": "lib/claudetor/claude-tor.ts",
};
/** Weichen für claude-tor.ts: Pfad → Ziel, auf das sie (und nur darauf) weiterleiten. */
const WEICHEN = {
  "lib/claudetor/maske.ts": "../maske/maske.ts",
  "lib/claudetor/ki-auftrag.ts": "../maske/ki-auftrag.ts",
  "lib/claudetor/sortierkern/ki-sortieren.ts": "../../ki-sortieren.ts",
  "lib/claudetor/pseudokern/rueckweg.ts": "../../pseudo/rueckweg.ts",
};
const SDK = "@anthropic-ai/sdk";
const sha = (b) => createHash("sha256").update(b).digest("hex");
const nurWeiter = (text, ziel) => text.split("\n").filter((z) => z.trim() && !z.trim().startsWith("//"))
  .every((z) => new RegExp(`^export (?:\\*|type \\{[^}]*\\}|\\{[^}]*\\}) from "${ziel.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}";$`).test(z.trim()));

if (process.argv.includes("--pruefen")) {
  if (!existsSync(PIN)) { console.error("Claude-Kern: kein Pin – node tools/claudekern-nachziehen.mjs"); process.exit(1); }
  const pin = JSON.parse(readFileSync(PIN, "utf8")), fehler = [];
  for (const ziel of Object.values(DATEIEN)) {
    const p = join(WURZEL, ziel);
    if (!pin.dateien?.[ziel]) fehler.push(`${ziel} fehlt im Pin`);
    else if (!existsSync(p) || sha(readFileSync(p)) !== pin.dateien[ziel]) fehler.push(`${ziel} weicht vom Pin ab`);
  }
  for (const [weiche, ziel] of Object.entries(WEICHEN)) {
    const p = join(WURZEL, weiche);
    if (!existsSync(p)) fehler.push(`Weiche ${weiche} fehlt`);
    else if (!nurWeiter(readFileSync(p, "utf8"), ziel)) fehler.push(`Weiche ${weiche} tut mehr als weiterleiten nach ${ziel}`);
  }
  const paket = JSON.parse(readFileSync(join(WURZEL, "package.json"), "utf8"));
  const fassung = paket.dependencies?.[SDK];
  if (fassung !== pin.sdk?.version) fehler.push(`${SDK} in package.json ist ${fassung ?? "nicht eingetragen"}, gepinnt ${pin.sdk?.version}`);
  if (fehler.length) { console.error("Claude-Kern ROT:\n  " + fehler.join("\n  ") + "\n  Nie von Hand ändern – node tools/claudekern-nachziehen.mjs"); process.exit(1); }
  console.log(`Claude-Kern: ${Object.keys(DATEIEN).length} Dateien byte-gleich mit der Familienakte ${String(pin.commit).slice(0, 7)}, ${Object.keys(WEICHEN).length} Weichen, SDK ${pin.sdk.version} wie gepinnt`);
  process.exit(0);
}

const i = process.argv.indexOf("--quelle");
if (i >= 0 && !process.argv[i + 1]) { console.error("--quelle braucht einen Ordner"); process.exit(2); }
const FA = resolve(i >= 0 ? process.argv[i + 1] : process.env.FAMILIENAKTE || join(WURZEL, "../Meine-Familienakte"));
const git = (...a) => { const r = spawnSync("git", ["-C", FA, ...a], { encoding: "utf8" }); if (r.status !== 0) throw new Error(`git ${a.join(" ")}: ${r.stderr.trim()}`); return r.stdout.trim(); };
if (git("status", "--porcelain", "--", ...Object.keys(DATEIEN))) throw new Error("Die Quellen in der Familienakte haben nicht festgeschriebene Änderungen – erst dort festschreiben");
const commit = git("rev-parse", "HEAD");
const dateien = {};
for (const [von, nach] of Object.entries(DATEIEN)) {
  const b = readFileSync(join(FA, von));
  mkdirSync(dirname(join(WURZEL, nach)), { recursive: true });
  writeFileSync(join(WURZEL, nach), b);
  dateien[nach] = sha(b);
}
// Gleiche SDK-Fassung wie die Familienakte (dort package.json).
const faPaket = JSON.parse(readFileSync(join(FA, "package.json"), "utf8"));
const version = faPaket.dependencies?.[SDK] || faPaket.devDependencies?.[SDK];
if (!version) throw new Error(`${SDK} steht nicht in der package.json der Familienakte`);
writeFileSync(PIN, JSON.stringify({
  quelle: "lausiklauskn-png/Meine-Familienakte (lib/claudekern/, lib/claude-tor.ts)", commit, gezogen: new Date().toISOString().slice(0, 10),
  werkzeug: "tools/claudekern-nachziehen.mjs", hinweis: "Nie von Hand ändern. In der Familienakte pflegen, dann hier nachziehen.",
  dateien, weichen: WEICHEN, sdk: { paket: SDK, version },
}, null, 1) + "\n");
console.log(`Claude-Kern: ${Object.keys(dateien).length} Dateien von der Familienakte ${commit.slice(0, 7)} geholt (SDK ${version} – in package.json eintragen, falls abweichend)`);
