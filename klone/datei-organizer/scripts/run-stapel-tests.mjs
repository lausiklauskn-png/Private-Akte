// Probe „Stapel prüfen“ und Lesekern ohne Browser (läuft im Bau): Herkunft der byte-gleichen Bausteine, Trennblatt (QR) erkannt und
// fremder QR-Code nicht, 3-Brief-Stapel ohne Trennblatt → Vorschlag, abgewählter Schnitt → weniger Teile, Weglassen, unsichere Wörter,
// Name der lesbaren Kopie. Gegenprobe: `--gegenprobe` setzt kaputte Stellvertreter ein – dann müssen die Prüfungen ROT sein.
// Die Herkunfts-Gegenprobe (ein Byte ändern → rot) läuft immer mit: sie ändert eine Kopie und stellt das Original sofort wieder her.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import * as echt from "../stapel-werkzeug/kern/erkennung.ts";
import { lesbarName, eindeutigerName, nameSaeubern } from "../stapel-werkzeug/kern/lesbar.ts";
import * as unsicherEcht from "../stapel-werkzeug/kern/unsicher.ts";

const gegenprobe = process.argv.includes("--gegenprobe");
const K = gegenprobe ? {
  ...echt,
  trennblattImBild: () => ({ gefunden: false, treffer: 0 }),
  schnitteVorschlagen: () => ({ schnitte: new Map(), weg: new Set(), gruende: new Map(), mitTrennblatt: false }),
  teileAusSchnitten: (n) => [Array.from({ length: n }, (_, i) => i)],
  wortKorrigieren: (z) => z,
} : echt;
// Familienakte 2.28.115 (unsicher.ts): O/0, T/1, VV→W im Zusammenhang berichtigen, Seiten-Wörterbuch, 80-%-Grenze für wichtige Wörter.
const U = gegenprobe ? { ...unsicherEcht, zeichenBerichtigen: (w) => ({ wort: w, geaendert: false, zweifel: false }), unsicherMarkieren: (w, s, g) => s < g } : unsicherEcht;
let n = 0, rot = 0;
const ok = (name, bed, mehr = "") => { n++; if (gegenprobe) { if (bed) console.log(`🟢 ${name}`); else { rot++; console.log(`🔴 ${name}`); } return; } assert.ok(bed, `${name}${mehr ? ` – ${mehr}` : ""}`); console.log(`🟢 ${name}`); };

// ---------- Herkunft: ein Byte ändern → --pruefen muss rot sein (immer, auch ohne --gegenprobe) ----------
if (!gegenprobe) for (const [werkzeug, datei] of [["tools/lesekern-nachziehen.mjs", "src/public/vendor/lesekern/seite-putzen.js"], ["tools/lesekern-nachziehen.mjs", "src/public/vendor/lesekern/modelle/paddle-latin-dict.txt"],
  ["tools/stapel-werkzeug-nachziehen.mjs", "stapel-werkzeug/kern/erkennung.ts"], ["tools/stapel-werkzeug-nachziehen.mjs", "stapel-werkzeug/stapel-pruefen.tsx"], ["tools/stapel-werkzeug-nachziehen.mjs", "stapel-werkzeug/PAKET.json"], ["tools/stapel-nachziehen.mjs", "src/public/vendor/pdf-lib/pdf-lib.min.js"], ["tools/wpp-nachziehen.mjs", "tools/ci/gradle-mit-wiederholung.sh"]]) {
  const p = new URL(`../${datei}`, import.meta.url), alt = readFileSync(p);
  const laeuft = () => { try { execFileSync(process.execPath, [new URL(`../${werkzeug}`, import.meta.url).pathname, "--pruefen"], { stdio: "pipe" }); return true; } catch { return false; } };
  const vorher = laeuft(); let nachher = true;
  try { const b = Buffer.from(alt); b[Math.floor(b.length / 2)] ^= 0x20; writeFileSync(p, b); nachher = laeuft(); } finally { writeFileSync(p, alt); }
  ok(`Herkunft ${datei}: grün, mit einem geänderten Byte rot`, vorher && !nachher && laeuft());
}

// ---------- Trennblatt: Graubild aus dem festen Muster, vergrößert, mit Rand; fremder QR-Code mit gleichen Ecken ----------
function qrBild(matrix, feld = 8, rand = 40, drehen = false) {
  const m = matrix.length, w = m * feld + 2 * rand, g = new Uint8Array(w * w).fill(255);
  for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) if (matrix[r][c] === "#") for (let y = 0; y < feld; y++) for (let x = 0; x < feld; x++) {
    const yy = rand + r * feld + y, xx = rand + c * feld + x; const [py, px] = drehen ? [xx, w - 1 - yy] : [yy, xx]; g[py * w + px] = 0;
  }
  return { g, w, h: w };
}
const fremd = echt.TRENNBLATT_QR.map((z, r) => z.split("").map((ch, c) => (r > 8 && c > 8 && (r * 7 + c * 3) % 2 === 0 ? (ch === "#" ? "." : "#") : ch)).join(""));
{ const b = qrBild(echt.TRENNBLATT_QR); const t = K.trennblattImBild(b.g, b.w, b.h); ok(`Trennblatt erkannt (Treffer ${t.treffer})`, t.gefunden); }
{ const b = qrBild(echt.TRENNBLATT_QR, 6, 30, true); const t = K.trennblattImBild(b.g, b.w, b.h); ok(`Trennblatt erkannt, auch gedreht (Treffer ${t.treffer})`, t.gefunden); }
{ const b = qrBild(fremd); const t = echt.trennblattImBild(b.g, b.w, b.h); ok(`fremder QR-Code ist kein Trennblatt (Treffer ${t.treffer})`, !t.gefunden); }
ok("Inhalt des Trennblatts unverändert", echt.TRENNBLATT_INHALT === "FA-TRENNBLATT-1");

// ---------- Schnitte ----------
const Z = (text, y) => ({ text, y, x: 10, w: 70, h: 2 });
const brief = (absender, ort, seiten) => Array.from({ length: seiten }, (_, i) => ({ zeilen: i === 0
  ? [Z(absender, 4), Z(`Familie Beispiel · Musterweg 1 · ${ort}`, 18), Z("Musterstadt, 12.03.2026", 30), Z("Betreff: Ihr Vertrag", 36), Z("Sehr geehrte Damen und Herren,", 42), Z("wir schreiben Ihnen wegen Ihres Vertrags.", 48), Z(`Seite ${i + 1} von ${seiten}`, 95)]
  : [Z("weiterer Text des Briefes ohne Anrede", 20), ...(i === seiten - 1 ? [Z("Mit freundlichen Grüßen", 70)] : []), Z(`Seite ${i + 1} von ${seiten}`, 95)] }));
const stapel = [...brief("Stadtwerke Beispielstadt", "12345 Musterstadt", 2), ...brief("Beispiel Versicherung AG", "12345 Musterstadt", 1), ...brief("Finanzamt Musterstadt", "12345 Musterstadt", 2)];
const v = K.schnitteVorschlagen(stapel); const teile = K.teileAusSchnitten(stapel.length, v.schnitte.keys(), v.weg);
ok(`3-Brief-Stapel ohne Trennblatt → Vorschlag mit 3 Briefen (${teile.length})`, teile.length === 3 && !v.mitTrennblatt && [...v.schnitte.values()].every((a) => a === "vorschlag"));
ok("Schnitte vor Seite 3 und 4", [...v.schnitte.keys()].join() === "2,3");
{ const ohne = [...v.schnitte.keys()].filter((i) => i !== 3); ok("abgewählter Schnitt → weniger Teile", K.teileAusSchnitten(stapel.length, ohne, v.weg).length === 2); }
{ const mit = [...brief("A GmbH", "12345 Musterstadt", 1), { zeilen: null, trennblatt: true }, { zeilen: null, leer: true }, ...brief("B AG", "12345 Musterstadt", 2)];
  const vt = K.schnitteVorschlagen(mit); const t = K.teileAusSchnitten(mit.length, vt.schnitte.keys(), vt.weg);
  ok("mit Trennblatt: sicherer Schnitt, Trennblatt und leere Rückseite weg", vt.mitTrennblatt && [...vt.schnitte.values()].every((a) => a === "sicher") && t.length === 2 && !t.flat().includes(1) && !t.flat().includes(2)); }
{ const w = echt.wegVorschlagen([{ zeilen: [Z("Brief", 10)], dunkel: 0.1 }, { zeilen: null, dunkel: 0.001 }, { zeilen: null, trennblatt: true }]);
  ok("Weglassen: fast leere Seite und Trennblatt vorgeschlagen", w.weg.get(1) === "fast leer" && w.weg.get(2) === "Trennblatt"); }

// ---------- Unsichere Wörter: Korrektur landet im Text ----------
{ const z = { text: "Rechnunq vom 12.03.2026", y: 10, unsicher: [{ s: 0, l: 8 }] }; const k = K.wortKorrigieren(z, 0, 8, "Rechnung");
  ok("unsicheres Wort korrigiert: Text geändert, Markierung weg", k.text === "Rechnung vom 12.03.2026" && !k.unsicher);
  const b = echt.wortKorrigieren(z, 0, 8, null); ok("„Stimmt“: Text bleibt, Markierung weg", b.text === z.text && !b.unsicher); }

// ---------- Lesbare Kopie: Name ----------
{ const name = lesbarName({ datum: "2026-11-12", absender: "Deutsches Rotes Kreuz e. V.", titel: "Gutachten" });
  ok(`Name der lesbaren Kopie (${name})`, name === "2026-11-12_Deutsches-Rotes-Kreuz_Gutachten.pdf");
  ok("gleicher Name → _2", eindeutigerName(name, [name]) === name.replace(/\.pdf$/, "_2.pdf"));
  ok("Name gesäubert (keine / : * ? …)", !/[\\/:*?"<>|]/.test(nameSaeubern("a/b:c*d?.pdf"))); }

// ---------- Zeichen berichtigen (2.28.115) ----------
ok("O/0 im Zahl-Zusammenhang: „2O26“ → 2026, „1O.12.2026“ → 10.12.2026", U.zeichenBerichtigen("2O26", new Set()).wort === "2026" && U.zeichenBerichtigen("1O.12.2026", new Set()).wort === "10.12.2026");
ok("T/1 im Betrag: „T5,00“ → 15,00; „VVeg“ → Weg; gute Wörter bleiben", U.zeichenBerichtigen("T5,00", new Set()).wort === "15,00" && U.zeichenBerichtigen("VVeg", new Set()).wort === "Weg" && !U.zeichenBerichtigen("Rechnung", new Set()).geaendert);
ok("Seiten-Wörterbuch: bekanntes Wort bei mittlerer Sicherheit nicht markiert, Nummer schon", !U.unsicherMarkieren("Rechnung", 75, 63, new Set(["rechnung"])) && U.unsicherMarkieren("4711", 75, 63, new Set()));

if (gegenprobe) { console.log(`Gegenprobe: ${rot} von ${n} ROT`); if (rot < 8) { console.error("Gegenprobe zu schwach: die Probe misst nicht, was sie soll."); process.exit(1); } process.exit(0); }
console.log(`Stapel prüfen (Kern): ${n} grün`);
