#!/usr/bin/env node
// Baut tresor.js: die Brücke src/tresor.ts samt dem unveränderten Tresor der Familienakte (klone/familienakte) in einer Datei.
// Die Hülle (index.html, app.js, app.css) wird nicht gebaut. `--pruefen` vergleicht die eingecheckte tresor.js mit einem frischen Bau.
import { build, transform } from "esbuild";
import { compile as twCompile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const wurzel = fileURLToPath(new URL("..", import.meta.url));
const pin = JSON.parse(await readFile(`${wurzel}klone/familienakte.herkunft.json`, "utf8"));
const ergebnis = await build({
  entryPoints: [`${wurzel}src/tresor.ts`], bundle: true, format: "iife", target: "es2020", minify: true, legalComments: "none", write: false,
  // Der Klon bleibt unverändert; nur sein Import der Anzeige (React) wird beim Bau auf src/pdf-ersatz.ts umgeleitet.
  plugins: [{ name: "pdf-ersatz", setup(b) { b.onResolve({ filter: /\/file-viewer$/ }, () => ({ path: `${wurzel}src/pdf-ersatz.ts` })); } }],
  banner: { js: `/* Private Akte – tresor.js: gebaut aus src/tresor.ts und klone/familienakte @ ${pin.commit.slice(0, 7)}. Nicht von Hand ändern: npm run bau */` },
});
const neu = ergebnis.outputFiles[0].text;
const ziel = `${wurzel}tresor.js`;
// Co-Pilot „Mit KI arbeiten“ (0.9.21): der eigene KI-Kern (src/kikern/) samt Tor und Maske aus dem Klon der Familienakte und dem SDK
// von Anthropic in einer Datei. Die Hülle lädt sie erst beim ersten Öffnen des Fensters.
const kiJs = (await build({ entryPoints: [`${wurzel}src/ki.ts`], bundle: true, format: "iife", target: "es2020", minify: true, legalComments: "none", write: false,
  banner: { js: `/* Private Akte – ki.js: gebaut aus src/ki.ts, src/kikern/ und klone/familienakte @ ${pin.commit.slice(0, 7)}. Nicht von Hand ändern: npm run bau */` } })).outputFiles[0].text;
const kiZiel = `${wurzel}ki.js`;
// Kalender und Notizen: die unveränderten React-Ansichten der Familienakte (src/kalender-seite.tsx ist nur das Gestell) und ihre
// Stildatei, für die Seite rahmen/kalender/index.html.
const kalBanner = `/* Private Akte – Kalender und Notizen: gebaut aus src/kalender-seite.tsx und klone/familienakte @ ${pin.commit.slice(0, 7)}. Nicht von Hand ändern: npm run bau */`;
const kalJs = (await build({ entryPoints: [`${wurzel}src/kalender-seite.tsx`], bundle: true, format: "iife", target: "es2020", minify: true, legalComments: "none", write: false, jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' }, banner: { js: kalBanner } })).outputFiles[0].text;
// Die Stildatei wie in der Familienakte: Tailwind (dieselbe Fassung wie dort) mit seinem Grundstil und den Klassen aus den Ansichten
// des Klons, danach verkleinert. Ohne den Grundstil sitzen Knöpfe und Abstände anders als im Original (Klaus 18.11.).
const klon = `${wurzel}klone/familienakte`;
const tw = await twCompile(await readFile(`${klon}/app/globals.css`, "utf8"), { base: `${klon}/app`, onDependency() {} });
const klassen = new Scanner({ sources: [{ base: klon, pattern: "app/**/*.tsx", negated: false }, { base: klon, pattern: "index.html", negated: false }] }).scan().sort();
const kalCss = `${kalBanner}\n${(await transform(tw.build(klassen), { loader: "css", minify: true, legalComments: "none" })).code}`;
const kalZiele = [[`${wurzel}rahmen/kalender/kalender.js`, kalJs], [`${wurzel}rahmen/kalender/kalender.css`, kalCss]];
// Stapel prüfen (0.9.44): das unveränderte Werkzeug der Familienakte (app/stapel-pruefen.tsx samt Kern), src/stapel-seite.tsx ist das Gestell;
// dieselbe Stildatei wie der Kalender (Tailwind aus dem Klon), für die Seite rahmen/stapel/index.html.
const stBanner = `/* Private Akte – Stapel prüfen: gebaut aus src/stapel-seite.tsx und klone/familienakte @ ${pin.commit.slice(0, 7)}. Nicht von Hand ändern: npm run bau */`;
// Seit Familienakte 2.28.112 holt der PDF-Leser seine Stile selbst (`import "./pdf-leser.css"` in app/pdf-leser.tsx, dort bündelt Next sie):
// hier lädt esbuild CSS-Importe leer, und die Stildatei des PDF-Lesers kommt unverändert hinter den Tailwind-Teil von stapel.css.
const stJs = (await build({ entryPoints: [`${wurzel}src/stapel-seite.tsx`], bundle: true, format: "iife", target: "es2020", minify: true, legalComments: "none", write: false, jsx: "automatic",
  loader: { ".css": "empty" }, define: { "process.env.NODE_ENV": '"production"' }, banner: { js: stBanner } })).outputFiles[0].text;
const leserCssDatei = `${klon}/app/pdf-leser.css`;
const leserCss = (await transform(await readFile(leserCssDatei, "utf8"), { loader: "css", minify: true, legalComments: "none" })).code;
kalZiele.push([`${wurzel}rahmen/stapel/stapel.js`, stJs], [`${wurzel}rahmen/stapel/stapel.css`, kalCss.replace(kalBanner, stBanner) + leserCss]);
// Der Rechen-Worker der Bedeutungssuche liegt byte-gleich aus dem Klon unter native/ (dort sucht ihn der Klon: document.baseURI).
const workerQuelle = await readFile(`${wurzel}klone/familienakte/public/native/familienakte-meaning-worker.js`);
const workerZiel = `${wurzel}native/familienakte-meaning-worker.js`;
if (process.argv.includes("--pruefen")) {
  const w = await readFile(workerZiel).catch(() => null);
  if (!w || !w.equals(workerQuelle)) { console.error("🔴 native/familienakte-meaning-worker.js ist nicht gleich mit dem Klon. Bitte `npm run bau` und einchecken."); process.exit(1); }
  const alt = await readFile(ziel, "utf8").catch(() => "");
  if (alt !== neu) { console.error("🔴 tresor.js passt nicht zu src/tresor.ts und dem Klon. Bitte `npm run bau` und einchecken."); process.exit(1); }
  console.log("🟢 tresor.js ist der frische Bau.");
  if (await readFile(kiZiel, "utf8").catch(() => "") !== kiJs) { console.error("🔴 ki.js passt nicht zu src/ki.ts, src/kikern/ und dem Klon. Bitte `npm run bau` und einchecken."); process.exit(1); }
  console.log("🟢 ki.js ist der frische Bau.");
  for (const [datei, inhalt] of kalZiele) if (await readFile(datei, "utf8").catch(() => "") !== inhalt) { console.error(`🔴 ${datei.slice(wurzel.length)} passt nicht zu src/kalender-seite.tsx bzw. src/stapel-seite.tsx und dem Klon. Bitte \`npm run bau\` und einchecken.`); process.exit(1); }
  console.log("🟢 rahmen/kalender und rahmen/stapel sind der frische Bau.");
} else { await mkdir(`${wurzel}native`, { recursive: true }); await writeFile(workerZiel, workerQuelle); await writeFile(ziel, neu); await writeFile(kiZiel, kiJs); await mkdir(`${wurzel}rahmen/kalender`, { recursive: true }); await mkdir(`${wurzel}rahmen/stapel`, { recursive: true }); for (const [datei, inhalt] of kalZiele) await writeFile(datei, inhalt); console.log(`tresor.js geschrieben (${Math.round(neu.length / 1024)} KB)`); console.log(`ki.js geschrieben (${Math.round(kiJs.length / 1024)} KB)`); }
