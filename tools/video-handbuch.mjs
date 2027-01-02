#!/usr/bin/env node
// Video-Handbuch (Kamera-Zeichen, Kapitelliste, kleines Fenster) aus Workflow PDF Pro, byte-gleich mit dem Pin von dort (vendor/video/pro-video-handbuch-herkunft.json). Nie von Hand ändern:
//   node tools/video-handbuch.mjs --quelle <pfad-zu-Workflow-PDF-Pro> --stand <ref>     node tools/video-handbuch.mjs --pruefen
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ZIEL = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'vendor/video'), PIN = 'pro-video-handbuch-herkunft.json', DATEIEN = ['native/pro-video-handbuch.js', 'native/pro-video-handbuch.css'];
const sha = (d) => createHash('sha256').update(d).digest('hex'), args = process.argv.slice(2), wert = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
if (args.includes('--pruefen')) {
  const pin = JSON.parse(readFileSync(join(ZIEL, PIN), 'utf8')), stand = JSON.parse(readFileSync(join(ZIEL, 'HERKUNFT.json'), 'utf8')), falsch = DATEIEN.filter((n) => { try { return sha(readFileSync(join(ZIEL, basename(n)))) !== pin.dateien[n]; } catch { return true; } });
  if (falsch.length) { console.error('🔴 vendor/video nicht gleich mit dem Pin: ' + falsch.join(', ')); process.exit(1); }
  console.log(`🟢 Video-Handbuch Fassung ${pin.fassung} gleich mit ${pin.quelle} @ ${stand.commit.slice(0, 7)}`); process.exit(0);
}
const quelle = wert('--quelle'), ref = wert('--stand'); if (!quelle || !ref) { console.error('Aufruf: --quelle <pfad> --stand <ref>  oder  --pruefen'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', quelle, ...a]), commit = git('rev-parse', `${ref}^{commit}`).toString().trim(), pin = git('show', `${commit}:native/${PIN}`), soll = JSON.parse(pin); mkdirSync(ZIEL, { recursive: true });
for (const n of DATEIEN) { const d = git('show', `${commit}:${n}`); if (sha(d) !== soll.dateien[n]) { console.error(`🔴 ${n} passt dort nicht zum Pin`); process.exit(1); } writeFileSync(join(ZIEL, basename(n)), d); }
writeFileSync(join(ZIEL, PIN), pin); writeFileSync(join(ZIEL, 'HERKUNFT.json'), JSON.stringify({ repo: soll.quelle, commit }, null, 1) + '\n'); console.log(`vendor/video @ ${commit}`);
