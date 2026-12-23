// Probe „Handy dichter“ (0.9.27, Klaus 03.12.2026: „fürs Handy Schrift und Button nicht so riesig – da sollen mehr rein als zwei Mietverträge“).
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/handy-dicht.cjs. Gegenprobe GEGEN=1: ohne den Handy-Block in app.css → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let css = fs.readFileSync(path.join(__dirname, '..', 'app.css'), 'utf8');
  if (GEGEN === '1') { const i = css.indexOf('/* Handy dichter'); if (i < 0) throw new Error('Gegenprobe greift nicht'); css = css.slice(0, i); }
  for (const [name, w, h] of [['handy', 390, 820], ['pc', 1280, 860]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    if (GEGEN) await ctx.route('**/app.css*', r => r.fulfill({ contentType: 'text/css', body: css }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
    const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
    await p.evaluate(async () => { const t = window.PrivateAkteTresor; for (let i = 1; i <= 16; i++) await t.ablegen(new File(['Dichtprobe ' + i], `Mietvertrag-Probe-Nachtrag-${i}.pdf`, { type: 'application/pdf' }), { bereich: 'Sonstiges', datum: '2026-01-1' + (i % 9), titel: null, notiz: null, text: '' }); await echtLaden(); s.ansicht = 'eingang'; mainZeigen(); });
    await p.waitForSelector('#eingang-liste .ereihe');
    const m = await p.evaluate(() => { const z = [...document.querySelectorAll('#eingang-liste .ezeilemit')]; const r0 = z[0].getBoundingClientRect(), st = getComputedStyle(z[0].querySelector('.zeile strong'));
      const knopf = z[0].querySelector(':scope > .rund').getBoundingClientRect(); const iw = document.documentElement.clientWidth;
      return { zeilen: z.length, hoehe: Math.round(r0.height), schrift: parseFloat(st.fontSize), knopf: Math.round(knopf.width), sichtbar: z.filter(e => e.getBoundingClientRect().bottom <= innerHeight).length, rollt: document.documentElement.scrollWidth > iw + 1 }; });
    if (name === 'handy') {
      soll(m.hoehe <= 44, `handy: Zeile im Eingang höchstens 44 px hoch (${m.hoehe})`);
      soll(m.schrift <= 13, `handy: Titel der Zeile höchstens 13 px (${m.schrift})`);
      soll(m.knopf <= 26, `handy: Knöpfe an der Zeile höchstens 26 px (${m.knopf})`);
      soll(m.sichtbar >= 14, `handy: mindestens 14 Zeilen auf dem ersten Bildschirm (${m.sichtbar} von ${m.zeilen})`);
    } else {
      soll(m.schrift === 14 && m.knopf === 30, `pc: Zeilen unverändert (Schrift ${m.schrift}, Knopf ${m.knopf})`);
    }
    soll(!m.rollt, `${name}: nichts läuft quer`);
    soll(!fehler.length, `${name}: keine Fehler (${fehler.join(' | ')})`);
    await p.screenshot({ path: `p/dicht-${name}.png` });
    await ctx.close();
  }
  await b.close();
  console.log(`Handy dichter: ${gruen} grün, ${rot.length} rot` + (rot.length ? '\n  ROT: ' + rot.join('\n  ROT: ') : ''));
  process.exit(rot.length ? 1 : 0);
})();
