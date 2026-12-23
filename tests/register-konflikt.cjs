// Probe „Register-Konflikt“ (Abgleich mit der Familienakte 2.28.107, Nebenbefund Fund 9: „Register zwischenzeitlich geändert“).
// Zwei Änderungen am Register zugleich (Stift „Art“ an zwei Unterlagen, dazu ein Termin) dürfen nicht mit „Die Akte wurde während des
// Abgleichs verändert“ scheitern – die Akte liest neu und schreibt noch einmal. Vorher: python3 -m http.server 8765; dann node tests/register-konflikt.cjs.
// Gegenprobe GEGEN=1: tresor.js ohne Wiederholung → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let js = fs.readFileSync(path.join(__dirname, '..', 'tresor.js'), 'utf8');
  if (GEGEN === '1') { const a = 'während des Abgleichs verändert|zwischenzeitlich'; if (!js.includes(a)) throw new Error('Gegenprobe greift nicht'); js = js.replace(a, 'NIE-GLEICH-XYZ'); }
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  if (GEGEN) await ctx.route('**/tresor.js*', r => r.fulfill({ contentType: 'text/javascript', body: js }));
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  const m = await p.evaluate(async () => { const t = window.PrivateAkteTresor; const ids = [];
    for (let i = 0; i < 4; i++) { const r = await t.ablegen(new File(['Probe ' + i], `Konflikt-Probe-${i}.txt`, { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: null, notiz: null }); ids.push(r.id || r); }
    const fehl = [];
    for (let runde = 0; runde < 5; runde++) {
      const r = await Promise.allSettled(ids.map((id, i) => t.artSetzen(id, `Art ${runde}-${i}`)));
      r.forEach((x) => { if (x.status === 'rejected') fehl.push(String(x.reason && x.reason.message || x.reason)); });
    }
    const liste = await t.liste(); const notizen = ids.map((id) => (liste.find((d) => d.id === id) || {}).notes || '');
    return { fehl, notizen };
  });
  soll(!m.fehl.length, `gleichzeitige Änderungen scheitern nicht (${m.fehl.length}: ${m.fehl[0] || ''})`);
  soll(m.notizen.every((n, i) => n.includes(`Art: Art 4-${i}`)), 'jede Unterlage trägt ihre letzte Art: ' + m.notizen.join(' | '));
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`Register-Konflikt: ${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
