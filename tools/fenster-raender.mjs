#!/usr/bin/env node
// FensterRaender.java (Handy-Ränder am Inhalt der App), TastaturHilfe.java (Tastatur nach dem Antippen) und TastenStreifen.java (Tasten bei dunklem System, Android 15; beide 0.9.66), gemeinsam für alle Pro-Apps, aus Workflow PDF Pro,
// byte-gleich mit Pin samt Rechenproben (android/fenster-raender.herkunft.json). Nie von Hand ändern:
//   node tools/fenster-raender.mjs --quelle <pfad-zu-Workflow-PDF-Pro> --stand <ref>     node tools/fenster-raender.mjs --pruefen
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const WURZEL = resolve(dirname(fileURLToPath(import.meta.url)), '..'), DATEIEN = ['android/app/src/main/java/de/familyprojekt/fenster/FensterRaender.java', 'android/app/src/test/java/de/familyprojekt/fenster/FensterRaenderTest.java',
  'android/app/src/main/java/de/familyprojekt/fenster/TastaturHilfe.java', 'android/app/src/test/java/de/familyprojekt/fenster/TastaturHilfeTest.java',
  'android/app/src/main/java/de/familyprojekt/fenster/TastenStreifen.java', 'android/app/src/test/java/de/familyprojekt/fenster/TastenStreifenTest.java'], PIN = join(WURZEL, 'android/fenster-raender.herkunft.json');
const sha = (d) => createHash('sha256').update(d).digest('hex'), args = process.argv.slice(2), wert = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
if (args.includes('--pruefen')) {
  const pin = JSON.parse(readFileSync(PIN, 'utf8')), falsch = DATEIEN.filter((n) => { try { return sha(readFileSync(join(WURZEL, n))) !== pin.dateien[n]; } catch { return true; } });
  if (falsch.length) { console.error('🔴 nicht gleich mit dem Pin: ' + falsch.join(', ')); process.exit(1); }
  console.log(`🟢 FensterRaender, TastaturHilfe und TastenStreifen gleich mit ${pin.repo} @ ${pin.commit.slice(0, 7)}`); process.exit(0);
}
const quelle = wert('--quelle'), stand = wert('--stand'); if (!quelle || !stand) { console.error('Aufruf: --quelle <pfad> --stand <ref>  oder  --pruefen'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', quelle, ...a]), commit = git('rev-parse', `${stand}^{commit}`).toString().trim(), dateien = {};
for (const n of DATEIEN) { const d = git('show', `${commit}:${n}`); mkdirSync(dirname(join(WURZEL, n)), { recursive: true }); writeFileSync(join(WURZEL, n), d); dateien[n] = sha(d); }
writeFileSync(PIN, JSON.stringify({ repo: 'lausiklauskn-png/Workflow-PDF-Pro', commit, dateien }, null, 1) + '\n'); console.log(`FensterRaender, TastaturHilfe, TastenStreifen und Rechenproben @ ${commit}`);
