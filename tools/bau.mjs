#!/usr/bin/env node
// Baut tresor.js: die Brücke src/tresor.ts samt dem unveränderten Tresor der Familienakte (klone/familienakte) in einer Datei.
// Die Hülle (index.html, app.js, app.css) wird nicht gebaut. `--pruefen` vergleicht die eingecheckte tresor.js mit einem frischen Bau.
import { build, transform } from "esbuild";
import { compile as twCompile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const wurzel = fileURLToPath(new URL("..", import.meta.url));
const pin = JSON.parse(await readFile(`${wurzel}klone/familienakte.herkunft.json`, "utf8"));
// Die Rückfrage bei Text in einer anderen Sprache (0.9.64): `./fremd-frage` des Klons öffnet das Fenster der Familienakte – hier fragt die Hülle (src/fremd-frage.ts).
const fremdFrage = { name: "fremd-frage", setup(b) { b.onResolve({ filter: /^\.\/fremd-frage(?:\.ts)?$/ }, (a) => a.importer.startsWith(`${wurzel}klone/familienakte/app/`) ? { path: `${wurzel}src/fremd-frage.ts` } : undefined); } };
// Der Hilfetext der Familientermine nennt den Menüpunkt der Familienakte; hier heißt er „Tresor & Sicherung“. Fehlt die Stelle nach einem Nachzug, bricht der Bau ab.
const familieWort = { name: "familie-wort", setup(b) { b.onLoad({ filter: /klone\/familienakte\/app\/familie-teil\.tsx$/ }, async (a) => { const t = await readFile(a.path, "utf8"), n = t.replace("„Tresor & Backup“ › „Geräte verbinden“", "„Tresor & Sicherung“ › „Geräte verbinden“");
  if (n === t) throw new Error("familie-teil.tsx: „Tresor & Backup“ nicht gefunden"); return { contents: n, loader: "tsx" }; }); } };
// src/nachsehen.ts erkennt das eigene Schreiben an einer vorher vergebenen Kennung. Nimmt der Kern sie nicht an, hielte die App jedes ungewisse Schreiben für nicht gespeichert und legte Buchungen doppelt an: dann bricht der Bau ab.
if (!/export async function akteNachAbgleichSchreiben\([^)]*kennung/.test(await readFile(`${wurzel}klone/familienakte/app/local-vault.ts`, "utf8"))) throw new Error("akteNachAbgleichSchreiben im Klon nimmt keine Kennung an (src/nachsehen.ts)");
const ergebnis = await build({
  entryPoints: [`${wurzel}src/tresor.ts`], bundle: true, format: "iife", target: "es2020", minify: true, legalComments: "none", write: false,
  // Der Klon bleibt unverändert; nur sein Import der Anzeige (React) wird beim Bau auf src/pdf-ersatz.ts umgeleitet.
  plugins: [fremdFrage, { name: "arbeit-ersatz", setup(b) { b.onResolve({ filter: /^\.\/arbeit-dienst(?:\.ts)?$/ }, (a) => a.importer.startsWith(`${wurzel}klone/familienakte/app/`) ? { path: `${wurzel}src/arbeit-ersatz.ts` } : undefined); } }, { name: "pdf-ersatz", setup(b) { b.onResolve({ filter: /\/file-viewer$/ }, () => ({ path: `${wurzel}src/pdf-ersatz.ts` })); } }],
  banner: { js: `/* Private Akte – tresor.js: gebaut aus src/tresor.ts und klone/familienakte @ ${pin.commit.slice(0, 7)}. Nicht von Hand ändern: npm run bau */` },
});
const neu = ergebnis.outputFiles[0].text;
const ziel = `${wurzel}tresor.js`;
// Co-Pilot „Mit KI arbeiten“ (0.9.21): der eigene KI-Kern (src/kikern/) samt Tor und Maske aus dem Klon der Familienakte und dem SDK
// von Anthropic in einer Datei. Die Hülle lädt sie erst beim ersten Öffnen des Fensters.
const kiJs = (await build({ entryPoints: [`${wurzel}src/ki.ts`], plugins: [fremdFrage], bundle: true, format: "iife", target: "es2020", minify: true, legalComments: "none", write: false,
  banner: { js: `/* Private Akte – ki.js: gebaut aus src/ki.ts, src/kikern/ und klone/familienakte @ ${pin.commit.slice(0, 7)}. Nicht von Hand ändern: npm run bau */` } })).outputFiles[0].text;
const kiZiel = `${wurzel}ki.js`;
// Kalender und Notizen: die unveränderten React-Ansichten der Familienakte (src/kalender-seite.tsx ist nur das Gestell) und ihre
// Stildatei, für die Seite rahmen/kalender/index.html.
const kalBanner = `/* Private Akte – Kalender und Notizen: gebaut aus src/kalender-seite.tsx und klone/familienakte @ ${pin.commit.slice(0, 7)}. Nicht von Hand ändern: npm run bau */`;
// Seit Familienakte 2.28.112 holen Teile des Klons ihre Stile selbst (`import "./x.css"`, dort bündelt Next sie; seit 2.28.122 liegen sie im
// Paket stapel-werkzeug/): hier lädt esbuild CSS-Importe leer, und jede importierte Stildatei kommt unverändert, in Import-Reihenfolge, hinter
// den Tailwind-Teil der Stildatei der Seite (aus dem metafile des Bündels – keine feste Liste, die beim nächsten Nachzug veraltet).
const mitCss = { loader: { ".css": "empty" }, metafile: true };
const cssImporte = async (meta) => { let aus = ""; for (const d of Object.keys(meta.inputs).filter((f) => f.endsWith(".css")))
  aus += (await transform(await readFile(resolve(d), "utf8"), { loader: "css", minify: true, legalComments: "none" })).code; return aus; };
const kalBau = await build({ entryPoints: [`${wurzel}src/kalender-seite.tsx`], bundle: true, format: "iife", target: "es2020", minify: true, legalComments: "none", write: false, jsx: "automatic",
  ...mitCss, plugins: [fremdFrage, familieWort], define: { "process.env.NODE_ENV": '"production"' }, banner: { js: kalBanner } });
const kalJs = kalBau.outputFiles[0].text, kalImportCss = await cssImporte(kalBau.metafile);
// Die Stildatei wie in der Familienakte: Tailwind (dieselbe Fassung wie dort) mit seinem Grundstil und den Klassen aus den Ansichten
// des Klons, danach verkleinert. Ohne den Grundstil sitzen Knöpfe und Abstände anders als im Original (Klaus 18.11.).
const klon = `${wurzel}klone/familienakte`;
const tw = await twCompile(await readFile(`${klon}/app/globals.css`, "utf8"), { base: `${klon}/app`, onDependency() {} });
const klassen = new Scanner({ sources: [{ base: klon, pattern: "app/**/*.tsx", negated: false }, { base: klon, pattern: "index.html", negated: false }] }).scan().sort();
const kalCss = `${kalBanner}\n${(await transform(tw.build(klassen), { loader: "css", minify: true, legalComments: "none" })).code}`;
const kalZiele = [[`${wurzel}rahmen/kalender/kalender.js`, kalJs], [`${wurzel}rahmen/kalender/kalender.css`, kalCss + kalImportCss]];
// Stapel prüfen (0.9.44): das unveränderte Werkzeug der Familienakte (app/stapel-pruefen.tsx samt Kern), src/stapel-seite.tsx ist das Gestell;
// dieselbe Stildatei wie der Kalender (Tailwind aus dem Klon), für die Seite rahmen/stapel/index.html.
const stBanner = `/* Private Akte – Stapel prüfen: gebaut aus src/stapel-seite.tsx und klone/familienakte @ ${pin.commit.slice(0, 7)}. Nicht von Hand ändern: npm run bau */`;
// 19.12.2026 (HS5, „1:1 mit der Familienakte“): der Import `./akte-ki` des Klons (Direkt-Weg über den Schlüssel der Familienakte) wird auf
// src/stapel-ki.ts umgeleitet – dieselbe Maske und dieselben Regeln, nur der Direkt-Weg der Akte. Der Klon bleibt unverändert.
const stapelKi = { name: "stapel-ki", setup(b) { b.onResolve({ filter: /^\.\/akte-ki$/ }, (a) => a.importer.startsWith(`${wurzel}klone/familienakte/app/`) ? { path: `${wurzel}src/stapel-ki.ts` } : undefined); } };
const stBau = await build({ entryPoints: [`${wurzel}src/stapel-seite.tsx`], bundle: true, format: "iife", target: "es2020", minify: true, legalComments: "none", write: false, jsx: "automatic",
  ...mitCss, plugins: [...(mitCss.plugins || []), stapelKi, fremdFrage], define: { "process.env.NODE_ENV": '"production"' }, banner: { js: stBanner } });
kalZiele.push([`${wurzel}rahmen/stapel/stapel.js`, stBau.outputFiles[0].text], [`${wurzel}rahmen/stapel/stapel.css`, kalCss.replace(kalBanner, stBanner) + await cssImporte(stBau.metafile)]);
// Der Rechen-Worker der Bedeutungssuche liegt byte-gleich aus dem Klon unter native/ (dort sucht ihn der Klon: document.baseURI).
const workerQuelle = await readFile(`${wurzel}klone/familienakte/public/native/familienakte-meaning-worker.js`);
const workerZiel = `${wurzel}native/familienakte-meaning-worker.js`;
// Die gemeinsame Hintergrundaufgabe der Pro-Apps liegt byte-gleich aus dem Klon Private Brain Pro daneben (seine Prüfsumme steht dort in native/pro-bedienung-herkunft.json).
const hgQuelle = await readFile(`${wurzel}klone/privat-brain-pro/native/pro-hintergrund.js`), hgZiel = `${wurzel}native/pro-hintergrund.js`;
// Ebenso die Bedien-Bausteine der Pro-Apps (0.9.86: Schriftgröße „A··A“)
const bdQuelle = await readFile(`${wurzel}klone/privat-brain-pro/native/pro-bedienung.js`), bdZiel = `${wurzel}native/pro-bedienung.js`;
if (process.argv.includes("--pruefen")) {
  if (!(await readFile(hgZiel).catch(() => Buffer.alloc(0))).equals(hgQuelle)) { console.error("🔴 native/pro-hintergrund.js ist nicht gleich mit dem Klon. Bitte `npm run bau` und einchecken."); process.exit(1); }
  if (!(await readFile(bdZiel).catch(() => Buffer.alloc(0))).equals(bdQuelle)) { console.error("🔴 native/pro-bedienung.js ist nicht gleich mit dem Klon. Bitte `npm run bau` und einchecken."); process.exit(1); }
  const w = await readFile(workerZiel).catch(() => null);
  if (!w || !w.equals(workerQuelle)) { console.error("🔴 native/familienakte-meaning-worker.js ist nicht gleich mit dem Klon. Bitte `npm run bau` und einchecken."); process.exit(1); }
  const alt = await readFile(ziel, "utf8").catch(() => "");
  if (alt !== neu) { console.error("🔴 tresor.js passt nicht zu src/tresor.ts und dem Klon. Bitte `npm run bau` und einchecken."); process.exit(1); }
  console.log("🟢 tresor.js ist der frische Bau.");
  if (await readFile(kiZiel, "utf8").catch(() => "") !== kiJs) { console.error("🔴 ki.js passt nicht zu src/ki.ts, src/kikern/ und dem Klon. Bitte `npm run bau` und einchecken."); process.exit(1); }
  console.log("🟢 ki.js ist der frische Bau.");
  for (const [datei, inhalt] of kalZiele) if (await readFile(datei, "utf8").catch(() => "") !== inhalt) { console.error(`🔴 ${datei.slice(wurzel.length)} passt nicht zu src/kalender-seite.tsx bzw. src/stapel-seite.tsx und dem Klon. Bitte \`npm run bau\` und einchecken.`); process.exit(1); }
  console.log("🟢 rahmen/kalender und rahmen/stapel sind der frische Bau.");
} else { await mkdir(`${wurzel}native`, { recursive: true }); await writeFile(workerZiel, workerQuelle); await writeFile(hgZiel, hgQuelle); await writeFile(bdZiel, bdQuelle); await writeFile(ziel, neu); await writeFile(kiZiel, kiJs); await mkdir(`${wurzel}rahmen/kalender`, { recursive: true }); await mkdir(`${wurzel}rahmen/stapel`, { recursive: true }); for (const [datei, inhalt] of kalZiele) await writeFile(datei, inhalt); console.log(`tresor.js geschrieben (${Math.round(neu.length / 1024)} KB)`); console.log(`ki.js geschrieben (${Math.round(kiJs.length / 1024)} KB)`); }
