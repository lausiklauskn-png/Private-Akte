#!/usr/bin/env node
// FensterRaender.java (Handy-Ränder am Inhalt der App, gemeinsam für alle Pro-Apps) aus Workflow PDF Pro, byte-gleich mit Pin
// (android/fenster-raender.herkunft.json). Nie von Hand ändern:
//   node tools/fenster-raender.mjs --quelle <pfad-zu-Workflow-PDF-Pro> --stand <ref>     node tools/fenster-raender.mjs --pruefen
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const WURZEL = resolve(dirname(fileURLToPath(import.meta.url)), '..'), DATEI = 'android/app/src/main/java/de/familyprojekt/fenster/FensterRaender.java', PIN = join(WURZEL, 'android/fenster-raender.herkunft.json');
const sha = (d) => createHash('sha256').update(d).digest('hex'), args = process.argv.slice(2), wert = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
if (args.includes('--pruefen')) {
  const pin = JSON.parse(readFileSync(PIN, 'utf8')); let ist = 'fehlt'; try { ist = sha(readFileSync(join(WURZEL, DATEI))); } catch { /* fehlt */ }
  if (ist !== pin.sha256) { console.error('🔴 FensterRaender.java ist nicht gleich mit dem Pin'); process.exit(1); }
  console.log(`🟢 FensterRaender.java gleich mit ${pin.repo} @ ${pin.commit.slice(0, 7)}`); process.exit(0);
}
const quelle = wert('--quelle'), stand = wert('--stand'); if (!quelle || !stand) { console.error('Aufruf: --quelle <pfad> --stand <ref>  oder  --pruefen'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', quelle, ...a]), commit = git('rev-parse', `${stand}^{commit}`).toString().trim(), d = git('show', `${commit}:${DATEI}`);
mkdirSync(dirname(join(WURZEL, DATEI)), { recursive: true }); writeFileSync(join(WURZEL, DATEI), d);
writeFileSync(PIN, JSON.stringify({ repo: 'lausiklauskn-png/Workflow-PDF-Pro', commit, datei: DATEI, sha256: sha(d) }, null, 1) + '\n'); console.log(`FensterRaender.java @ ${commit}`);
