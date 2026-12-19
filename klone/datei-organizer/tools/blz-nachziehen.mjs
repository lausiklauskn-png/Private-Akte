// Bankleitzahlen (nur BLZ, Bezeichnung, BIC – keine Adressen) aus der Bankleitzahlendatei der Deutschen Bundesbank → lib/blz-daten.ts + lib/blz-herkunft.json.
// HS5/Klaus 19.12.2026: Bank zum Konto aus dem Kopf eines Kontoauszugs. Nie von Hand ändern, nur über dieses Skript.
//   node tools/blz-nachziehen.mjs --bundesbank <blz-aktuell-txt.txt> --stand 2026-12-08   amtliche Datei (feste Spalten, ISO-8859-1)
//   node tools/blz-nachziehen.mjs --schwifty <schwifty-…whl>                              dieselben Daten aus dem Paket schwifty (PyPI, MIT), wenn die Bundesbank nicht erreichbar ist
//   node tools/blz-nachziehen.mjs --pruefen                                                Datei = Herkunft (Prüfsumme), im Bau
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join, basename } from "node:path";

const W = fileURLToPath(new URL("..", import.meta.url));
const ZIEL = join(W, "lib/blz-daten.ts"), HERKUNFT = join(W, "lib/blz-herkunft.json");
const a = process.argv.slice(2), arg = (n) => (a.includes(n) ? a[a.indexOf(n) + 1] : undefined);
const sha = (b) => createHash("sha256").update(b).digest("hex");

if (a.includes("--pruefen")) {
  const h = JSON.parse(readFileSync(HERKUNFT, "utf8")), ist = sha(readFileSync(ZIEL));
  if (ist !== h.datei_sha256) { console.error(`BLZ-Daten weichen von der Herkunft ab (${ist} ≠ ${h.datei_sha256}) – nur über tools/blz-nachziehen.mjs ändern`); process.exit(1); }
  console.log(`BLZ-Daten = Herkunft (${h.eintraege} Bankleitzahlen, ${h.stand})`); process.exit(0);
}

/** Zeilen { blz, name, bic } – je BLZ alle Bezeichnungen (Haupt- und Nebenstellen), ohne Adressen. */
let zeilen = [], quelle, stand, quelleSha;
const bb = arg("--bundesbank"), sw = arg("--schwifty");
if (bb) {
  if (!arg("--stand")) { console.error("--stand <Gültig-ab-Datum der Datei> fehlt"); process.exit(1); }
  const roh = readFileSync(bb); quelleSha = sha(roh);
  // Satzaufbau Bundesbank: BLZ 1–8, Merkmal 9, Bezeichnung 10–67, PLZ 68–72, Ort 73–107, Kurzbezeichnung 108–134, PAN 135–139, BIC 140–150, …, Löschung 160
  for (const z of new TextDecoder("latin1").decode(roh).split(/\r?\n/)) {
    if (z.length < 150) continue;
    zeilen.push({ blz: z.slice(0, 8), name: z.slice(9, 67).trim(), bic: z.slice(139, 150).trim() });
  }
  quelle = `Deutsche Bundesbank, Bankleitzahlendatei (${basename(bb)})`; stand = `gültig ab ${arg("--stand")}`;
} else if (sw) {
  quelleSha = sha(readFileSync(sw));
  const json = execFileSync("unzip", ["-p", sw, "schwifty/bank_registry/generated_de.json"], { maxBuffer: 64 << 20 }).toString("utf8");
  for (const e of JSON.parse(json)) if (e.country_code === "DE") zeilen.push({ blz: e.bank_code, name: e.name, bic: e.bic || "" });
  const fassung = /schwifty-([\d.]+)-/.exec(basename(sw))?.[1] || "?";
  quelle = `Deutsche Bundesbank, Bankleitzahlendatei – über das Paket schwifty ${fassung} (PyPI, MIT, bank_registry/generated_de.json)`;
  stand = `schwifty ${fassung} (das genaue Gültig-ab-Datum der Bundesbank-Datei nennt das Paket nicht)`;
} else { console.error("--bundesbank <datei> --stand <datum> | --schwifty <whl> | --pruefen"); process.exit(1); }

// je BLZ: Bezeichnungen (ohne „-alt-“), erste BIC; eindeutig = nur eine Bezeichnung
const je = new Map();
for (const z of zeilen) {
  if (!/^\d{8}$/.test(z.blz) || !z.name) continue;
  const name = z.name.replace(/\s*-alt-\s*$/i, "").replace(/\|/g, "/").trim();
  const e = je.get(z.blz) || { namen: new Set(), bic: "" }; e.namen.add(name); if (!e.bic && /^[A-Z0-9]{8,11}$/.test(z.bic)) e.bic = z.bic; je.set(z.blz, e);
}
const liste = [...je.entries()].sort(([x], [y]) => x.localeCompare(y)).map(([blz, e]) => `${blz}|${e.namen.size === 1 ? [...e.namen][0] : ""}|${e.bic}`);
const text = `// ERZEUGT von tools/blz-nachziehen.mjs – nie von Hand ändern. Quelle: ${quelle}; Stand: ${stand}.
// Je Zeile „BLZ|Bezeichnung|BIC“; leere Bezeichnung = die BLZ gehört zu mehreren Bezeichnungen (nicht eindeutig). Keine Adressen.
export const BLZ_DATEN = ${JSON.stringify(liste.join("\n"))};
`;
writeFileSync(ZIEL, text);
writeFileSync(HERKUNFT, JSON.stringify({ quelle, stand, quelle_sha256: quelleSha, eintraege: liste.length, mehrdeutig: liste.filter((l) => l.split("|")[1] === "").length, datei: "lib/blz-daten.ts", datei_sha256: sha(Buffer.from(text)), felder: ["blz", "bezeichnung", "bic"] }, null, 2) + "\n");
console.log(`${liste.length} Bankleitzahlen → lib/blz-daten.ts (${(text.length / 1024).toFixed(0)} KB)`);
