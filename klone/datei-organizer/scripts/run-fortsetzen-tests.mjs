// „setzt bei Seite x fort“ nur, bis die erste neue Seite gelesen ist (0.4.57, HS5/Klaus 23.12.2026).
//   node scripts/run-fortsetzen-tests.mjs               → grün
//   node scripts/run-fortsetzen-tests.mjs --gegenprobe  → Regel bis 0.4.56 (Hinweis bleibt je Datei stehen): muss ROT werden
import { readFileSync } from "node:fs";
const { fortHinweis } = await import("../src/fortsetzen.ts");
const alt = (e) => ((e || 0) > 1 ? `setzt bei Seite ${e} fort` : ""), f = process.argv.includes("--gegenprobe") ? alt : fortHinweis;
let gruen = 0, rot = 0; const soll = (n, b) => { if (b) { gruen++; console.log(`🟢 ${n}`); } else { rot++; console.log(`🔴 ${n}`); } };
soll("beim Fortsetzen steht der Hinweis", f(53, 53) === "setzt bei Seite 53 fort");
soll("ab der ersten neuen Seite ist er weg", f(53, 54) === "");
soll("bei Seite 88 von 89 ist er weg (Klaus’ Bild)", f(53, 88) === "");
soll("beim Speichern der Briefe ist er weg", f(53, 53, { k: 1, n: 4 }) === "");
soll("von vorn gelesen: nie ein Hinweis", f(1, 1) === "" && f(undefined, 1) === "" && f(1, 40) === "");
const s = readFileSync(new URL("../src/nachtlauf.tsx", import.meta.url), "utf8");
soll("die Laufzeile nimmt genau diese Regel", /fortHinweis\(ersteSeite\.get\(m\.aktuell\.name\), m\.aktuell\.seite, m\.aktuell\.speichern\)/.test(s) && !/setzt bei Seite \$\{/.test(s));
console.log(`Fortsetzen-Hinweis: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
