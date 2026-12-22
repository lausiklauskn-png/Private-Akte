#!/usr/bin/env node
// Bausteine der Dokumentansicht aus Workflow PDF Pro, byte-gleich mit Pin (vendor/dokument/HERKUNFT.json). Nie von Hand ändern – Verbesserungen
// entstehen im Quell-Repo und kommen nur hiermit herein:
//   node tools/dokument-bausteine.mjs --quelle <pfad-zu-Workflow-PDF-Pro> [--stand <ref>]
//   … --nur pro-pdf-rein.js[,…]   nur diese Dateien; ihr abweichender Stand steht im Pin unter `abweichend`
//   node tools/dokument-bausteine.mjs --pruefen
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ZIEL = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'vendor/dokument'), PIN = join(ZIEL, 'HERKUNFT.json');
const DATEIEN = ['pro-markieren.js', 'pro-markieren.css', 'pro-zusammen.js', 'pro-zusammen.css', 'pro-ziehen.js', 'pro-pdf-rein.js'];
const sha = (d) => createHash('sha256').update(d).digest('hex'), args = process.argv.slice(2), wert = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
if (args.includes('--pruefen')) {
  const pin = JSON.parse(readFileSync(PIN, 'utf8')), fehler = [];
  for (const n of DATEIEN) { if (!pin.dateien[n]) { fehler.push(`${n}: nicht im Pin`); continue; } let d; try { d = readFileSync(join(ZIEL, n)); } catch { fehler.push(`${n}: fehlt`); continue; } if (sha(d) !== pin.dateien[n]) fehler.push(`${n}: von Hand geändert`); }
  for (const n of readdirSync(ZIEL)) if (n !== 'HERKUNFT.json' && !DATEIEN.includes(n)) fehler.push(`${n}: gehört nicht hierher`);
  if (fehler.length) { console.error('🔴 vendor/dokument: ' + fehler.join(' · ')); process.exit(1); }
  console.log(`🟢 vendor/dokument: ${DATEIEN.length} Bausteine gleich mit ${pin.repo} @ ${pin.commit.slice(0, 7)}${Object.entries(pin.abweichend || {}).map(([n, c]) => `, ${n} @ ${c.slice(0, 7)}`).join('')}`); process.exit(0);
}
const quelle = wert('--quelle'); if (!quelle) { console.error('Aufruf: --quelle <pfad> [--stand <ref>]  oder  --pruefen'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', quelle, ...a], { maxBuffer: 1 << 26 }), commit = git('rev-parse', `${wert('--stand') || 'HEAD'}^{commit}`).toString().trim(), dateien = {};
mkdirSync(ZIEL, { recursive: true });
const nur = wert('--nur') ? wert('--nur').split(',') : null, alt = nur ? JSON.parse(readFileSync(PIN, 'utf8')) : null, abweichend = { ...(alt?.abweichend || {}) };
if (nur && nur.some((n) => !DATEIEN.includes(n))) { console.error(`Unbekannt: ${nur.join(', ')}`); process.exit(1); }
for (const n of DATEIEN) { if (nur && !nur.includes(n)) { dateien[n] = alt.dateien[n]; continue; } const d = git('show', `${commit}:native/${n}`); writeFileSync(join(ZIEL, n), d); dateien[n] = sha(d); if (nur) abweichend[n] = commit; }
writeFileSync(PIN, JSON.stringify({ repo: 'lausiklauskn-png/Workflow-PDF-Pro', commit: nur ? alt.commit : commit, ordner: 'native', ...(nur ? { abweichend } : {}), dateien }, null, 1) + '\n');
console.log(`vendor/dokument @ ${commit}`);
