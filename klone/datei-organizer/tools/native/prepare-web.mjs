// tools/native/prepare-web.mjs — baut das Web-Paket für die native Android-App „Datei-Organizer Pro“ (Klaus 13.11.2026).
//
// Vorbild BookLedgerPro tools/native/prepare-web.mjs: kein rekursives Kopieren des Repos, sondern nur der gebaute Stand
// aus app/ (Vite, `npm run build`). Die Web-App bleibt byte-gleich; nur der Service Worker kommt nicht ins App-Paket
// (in der App lädt alles aus dem Paket, ein Offline-Vorrat wäre doppelt und könnte alte Stände festhalten).
// Prüft, dass die Seite nur relative Pfade nutzt (die App läuft unter https://localhost/, Pages unter /Datei-Organizer/app/).
// Dazu der erfundene Testordner (testdaten/dateien.json und die darin genannten Dateien) unter ./testdaten/ – so geht der Knopf
// „Testordner“ auch in der App (in der PWA liegt er neben app/). Jede Abweichung bricht ab, statt zu raten.

import { readFile, writeFile, mkdir, rm, readdir, lstat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname, resolve, relative, sep } from 'node:path';

export const root = fileURLToPath(new URL('../../', import.meta.url));
/** Was nie ins App-Paket darf, auch wenn es in app/ liegt. */
export const NIE = [/(^|\/)\.[^/]+$/, /\.map$/, /^sw\.js$/];
export const sha256 = (b) => createHash('sha256').update(b).digest('hex');

export function istLaufzeit(p) { return !NIE.some((re) => re.test(p)); }

/** Absolute Pfade in src/href würden unter https://localhost/ ins Leere zeigen. Rein, in Node prüfbar. */
export function absolutePfade(html) {
  return [...html.matchAll(/\s(?:src|href)="(\/[^"]*)"/g)].map((m) => m[1]);
}

/** 0.4.54 Handy-Ränder: im Paket verlangt keine Seite `viewport-fit=cover` – die Hülle (FensterRaender) hält den Inhalt frei, die Seite rückt nicht ein zweites Mal ein. */
export function ohneCover(html) { return html.replace(/(<meta\s+name="viewport"\s+content="[^"]*?)\s*,\s*viewport-fit=cover(?=[",])/g, '$1'); }

async function alleDateien(ordner, basis = ordner) {
  const aus = [];
  for (const e of await readdir(ordner, { withFileTypes: true })) {
    const voll = join(ordner, e.name);
    if ((await lstat(voll)).isSymbolicLink()) throw new Error('Verweis statt Datei: ' + relative(basis, voll));
    if (e.isDirectory()) aus.push(...await alleDateien(voll, basis));
    else aus.push(relative(basis, voll).split(sep).join('/'));
  }
  return aus;
}

export async function prepareWeb({ wurzel = root } = {}) {
  const quelle = join(resolve(wurzel), 'app'), aus = join(resolve(wurzel), 'www');
  const auswahl = (await alleDateien(quelle)).filter(istLaufzeit).sort();
  if (!auswahl.includes('index.html') || !auswahl.some((p) => p.startsWith('assets/'))) throw new Error('app/ ist nicht gebaut (npm run build)');
  const html = (await readFile(join(quelle, 'index.html'))).toString('utf8');
  const absolut = absolutePfade(html);
  if (absolut.length) throw new Error('index.html nutzt absolute Pfade: ' + absolut.join(', '));
  for (const m of html.matchAll(/\s(?:src|href)="\.\/([^"?#]+)"/g)) {
    if (!auswahl.includes(m[1])) throw new Error('index.html verweist auf fehlende Datei: ' + m[1]);
  }
  await rm(aus, { recursive: true, force: true });
  await mkdir(aus, { recursive: true });
  const beleg = { quelle: 'Datei-Organizer', app: 'Datei-Organizer Pro', abweichungen: ['sw.js nicht im App-Paket (kein Offline-Vorrat in der App)', 'HTML-Seiten ohne viewport-fit=cover (die Hülle hält die Ränder)'], dateien: [] };
  for (const p of auswahl) {
    const roh = await readFile(join(quelle, p)), b = p.endsWith('.html') ? Buffer.from(ohneCover(roh.toString('utf8'))) : roh;
    await mkdir(dirname(join(aus, p)), { recursive: true });
    await writeFile(join(aus, p), b);
    beleg.dateien.push({ pfad: p, sha256: sha256(b) });
  }
  // Testordner: nur die in dateien.json genannten Dateien (erfunden, siehe testdaten/LIES-MICH.txt).
  const testListe = JSON.parse((await readFile(join(wurzel, 'testdaten', 'dateien.json'))).toString('utf8'));
  if (!Array.isArray(testListe) || !testListe.length) throw new Error('testdaten/dateien.json leer');
  for (const p of ['dateien.json', ...testListe]) {
    if (typeof p !== 'string' || p.split('/').some((t) => !t || t === '.' || t === '..')) throw new Error('Testordner: ungültiger Pfad ' + p);
    const b = await readFile(join(wurzel, 'testdaten', p));
    await mkdir(dirname(join(aus, 'testdaten', p)), { recursive: true });
    await writeFile(join(aus, 'testdaten', p), b);
    beleg.dateien.push({ pfad: 'testdaten/' + p, sha256: sha256(b) });
  }
  beleg.abweichungen.push('testdaten/: erfundener Testordner für den Knopf „Testordner“');
  try { beleg.commit = execFileSync('git', ['-C', wurzel, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* ohne Git-Kopf */ }
  await writeFile(join(aus, 'native-bundle.json'), JSON.stringify(beleg, null, 2) + '\n');
  console.log('Natives Web-Paket: ' + beleg.dateien.length + ' Dateien nach www/');
  return beleg;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await prepareWeb();
