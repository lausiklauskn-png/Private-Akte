// Probe „Eingang = noch nicht eingeordnet“ (Klaus 03.12.2026: „sobald sie eingeordnet ist, soll sie da verschwinden … es ist ja schon zugeordnet“).
// Eine Unterlage mit Bereich (außer „Sonstiges“) steht nicht im Eingang. Vorher: python3 -m http.server 8765; dann node tests/eingang-bereich.cjs.
// Gegenprobe GEGEN=1: app.js ohne die Bereichs-Bedingung → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  if (GEGEN === '1') { const a = '!hatBereich(d) && '; if (!js.includes(a)) throw new Error('Gegenprobe greift nicht'); js = js.replace(a, ''); }
  const ctx = await b.newContext({ viewport: { width: 390, height: 820 } });
  if (GEGEN) await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: js }));
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  const m = await p.evaluate(async () => { const t = window.PrivateAkteTresor;
    const leg = (name, bereich) => t.ablegen(new File(['Probe ' + name], name, { type: 'text/plain' }), { bereich, datum: null, titel: null, notiz: null });
    await leg('Mietvertrag-Probe-Bereich.txt', 'Haus & Wohnung'); await leg('Probe-ohne-Platz.txt', 'Sonstiges'); await leg('Arztbrief-Probe.txt', 'Gesundheit');
    await echtLaden(); s.ansicht = 'eingang'; mainZeigen(); await new Promise(r => setTimeout(r, 300));
    const namen = [...document.querySelectorAll('#eingang-liste .ereihe')].map(e => e.textContent);
    return { namen, zahl: einordnenZahl() }; });
  soll(!m.namen.some(t => t.includes('Mietvertrag-Probe-Bereich')), 'Unterlage mit Bereich „Haus & Wohnung“ steht nicht im Eingang');
  soll(!m.namen.some(t => t.includes('Arztbrief-Probe')), 'Unterlage mit Bereich „Gesundheit“ steht nicht im Eingang');
  soll(m.namen.some(t => t.includes('Probe-ohne-Platz')), 'Unterlage unter „Sonstiges“ bleibt im Eingang');
  soll(m.zahl === 1, `Zahl am Eingang = 1 (${m.zahl})`);
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
