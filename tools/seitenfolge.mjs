#!/usr/bin/env node
// src/seitenfolge.ts („liegt ein Dokument falsch herum?“) gehört der Familienakte (lib/seitenfolge.ts) und liegt hier byte-gleich mit Pin. Nie von Hand ändern:
//   node tools/seitenfolge.mjs --quelle <pfad-zu-meine-familienakte> [--stand <ref>]     node tools/seitenfolge.mjs --pruefen
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const DATEI = new URL('../src/seitenfolge.ts', import.meta.url), PIN = new URL('../src/seitenfolge.herkunft.json', import.meta.url), sha = (d) => createHash('sha256').update(d).digest('hex'), a = process.argv.slice(2), wert = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : null; };
if (a.includes('--pruefen')) { const pin = JSON.parse(readFileSync(PIN, 'utf8')); if (sha(readFileSync(DATEI)) !== pin.sha256) { console.error('🔴 src/seitenfolge.ts weicht vom Pin ab'); process.exit(1); } console.log(`🟢 seitenfolge.ts gleich mit ${pin.repo} @ ${pin.commit.slice(0, 7)}`); process.exit(0); }
const quelle = wert('--quelle'); if (!quelle) { console.error('Aufruf: --quelle <pfad> [--stand <ref>]  oder  --pruefen'); process.exit(1); }
const git = (...x) => execFileSync('git', ['-C', quelle, ...x], { maxBuffer: 1 << 26 }), commit = git('rev-parse', `${wert('--stand') || 'HEAD'}^{commit}`).toString().trim(), d = git('show', `${commit}:lib/seitenfolge.ts`);
writeFileSync(DATEI, d); writeFileSync(PIN, JSON.stringify({ repo: 'lausiklauskn-png/meine-familienakte', commit, datei: 'lib/seitenfolge.ts', sha256: sha(d) }, null, 1) + '\n'); console.log(`seitenfolge.ts @ ${commit}`);
