#!/usr/bin/env node
// Paket de.familyprojekt.tresor (der gemeinsame Pro-Tresor aller Pro-Apps) aus Workflow PDF Pro, byte-gleich mit Pin samt seinen Proben (android/tresor-paket.herkunft.json). Nie von Hand ändern:
//   node tools/tresor-paket.mjs --quelle <pfad-zu-Workflow-PDF-Pro> --stand <ref>     node tools/tresor-paket.mjs --pruefen
// Bis 0.9.70 kam es mit dem Klon der Familienakte; seit 0.9.71 eigener Pin, damit eine Behebung am Tresor nicht auf deren Kern wartet. Übersetzt wird es genau einmal: tools/native/klon-quellen.mjs legt keine zweite Kopie.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const WURZEL = resolve(dirname(fileURLToPath(import.meta.url)), '..'), PIN = join(WURZEL, 'android/tresor-paket.herkunft.json');
const ORDNER = ['android/app/src/main/java/de/familyprojekt/tresor', 'android/app/src/test/java/de/familyprojekt/tresor'];
const sha = (d) => createHash('sha256').update(d).digest('hex'), args = process.argv.slice(2), wert = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const da = () => ORDNER.flatMap((o) => { try { return readdirSync(join(WURZEL, o)).map((n) => `${o}/${n}`); } catch { return []; } }).sort();
if (args.includes('--pruefen')) {
  const pin = JSON.parse(readFileSync(PIN, 'utf8')), alle = [...new Set([...Object.keys(pin.dateien), ...da()])];
  const falsch = alle.filter((n) => { try { return sha(readFileSync(join(WURZEL, n))) !== pin.dateien[n]; } catch { return true; } });
  if (falsch.length) { console.error('🔴 Tresor-Paket nicht gleich mit dem Pin: ' + falsch.join(', ')); process.exit(1); }
  console.log(`🟢 Tresor-Paket (${alle.length} Dateien) gleich mit ${pin.repo} @ ${pin.commit.slice(0, 7)}`); process.exit(0);
}
const quelle = wert('--quelle'), stand = wert('--stand'); if (!quelle || !stand) { console.error('Aufruf: --quelle <pfad> --stand <ref>  oder  --pruefen'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', quelle, ...a], { maxBuffer: 1 << 26 }), commit = git('rev-parse', `${stand}^{commit}`).toString().trim();
const namen = git('ls-tree', '-r', '--name-only', commit, '--', ...ORDNER).toString().trim().split('\n').filter((n) => n.endsWith('.java')), dateien = {};
if (namen.length < 15) throw new Error('Paket nicht gefunden: ' + namen.length);
for (const o of ORDNER) rmSync(join(WURZEL, o), { recursive: true, force: true });
for (const n of namen) { const d = git('show', `${commit}:${n}`); mkdirSync(dirname(join(WURZEL, n)), { recursive: true }); writeFileSync(join(WURZEL, n), d); dateien[n] = sha(d); }
writeFileSync(PIN, JSON.stringify({ repo: 'lausiklauskn-png/Workflow-PDF-Pro', commit, dateien }, null, 1) + '\n'); console.log(`Tresor-Paket: ${namen.length} Dateien @ ${commit}`);
