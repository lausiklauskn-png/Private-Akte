// Probe „Doppelte“ (Klaus 03.12.2026: „auch Dateien … alles, was doppelt ist … Auswahl ist möglich“; Brief 04.12.).
// ⋯ › Doppelte: gleiche Datei zweimal (sicher, Haken an), gleicher Name mit anderem Inhalt (unklar, Haken aus), doppelte Termine (Kern des Klons).
// Zusammenführen erst nach der Frage; die andere Unterlage ist herausgenommen (zurückholbar), die behaltene bleibt.
// Vorher: python3 -m http.server 8765; dann node tests/doppelte.cjs. Gegenprobe GEGEN=1: ohne Prüfsummen-Gruppen → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
  if (GEGEN) { let js = fs.readFileSync(path.join(__dirname, '..', 'tresor.js'), 'utf8'); const a = /(\w+)\.length>1&&\(\w+\(\1,`s:\$\{\w+\}`,!0,"gleicher Inhalt"\),/; if (!a.test(js)) throw new Error('Gegenprobe greift nicht'); js = js.replace(a, '$1.length>1&&('); await ctx.route('**/tresor.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  await p.evaluate(async () => { const t = window.PrivateAkteTresor;
    const leg = (name, inhalt) => t.ablegen(new File([inhalt], name, { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: null, notiz: null, bewusst: true });
    await leg('Rechnung-Doppelt.txt', 'gleicher Inhalt A'); await new Promise(r => setTimeout(r, 20)); await leg('Kopie-von-Rechnung.txt', 'gleicher Inhalt A');
    await leg('Brief-Probe.txt', 'Fassung eins'); await new Promise(r => setTimeout(r, 20)); await leg('brief-probe.txt', 'Fassung zwei, etwas länger');
    await echtLaden(); });
  await p.evaluate(() => fDoppelte()); await p.waitForSelector('[data-doppelt-zahlen]', { timeout: 10000 });
  const g = await p.$$eval('[data-doppelt-u]', l => l.map(e => ({ ids: e.dataset.ids, sicher: e.dataset.sicher, haken: e.querySelector('[data-doppelt-haken]').checked, text: e.textContent })));
  const sicher = g.find(x => x.sicher === 'ja'), unklar = g.find(x => x.sicher === 'nein');
  soll(sicher && sicher.haken && /gleicher Inhalt/.test(sicher.text), 'gleiche Datei zweimal: Gruppe „gleicher Inhalt“, Haken an');
  soll(unklar && !unklar.haken && /gleicher Name/.test(unklar.text), 'gleicher Name, anderer Inhalt: Vorschlag, Haken aus');
  if (sicher) {
    const [alt, neu] = sicher.ids.split(',');
    await p.click('[data-a=doppelt-los]');
    soll(await p.isVisible('#doppelt-frage') && (await p.textContent('#doppelt-frage b')) === '1', 'erst eine Frage mit der Zahl 1');
    await p.click('[data-a=doppelt-ja]'); await p.waitForTimeout(1500);
    const st = await p.evaluate(async ([alt, neu]) => { const ds = await window.PrivateAkteTresor.liste(); const f = id => ds.find(d => d.id === id); return { alt: !!(f(alt) && !f(alt).aussortiert), neu: !!(f(neu) && !f(neu).aussortiert) }; }, [alt, neu]);
    soll(st.neu && !st.alt, `ab Werk bleibt die neuere, die ältere ist herausgenommen (${JSON.stringify(st)})`);
  }
  soll(await p.isVisible('text=Termine') && await p.isVisible('text=E-Mails'), 'Gruppen Termine und E-Mails stehen da');
  const kachel = await p.evaluate(() => MEHR.some(m => m[0] === 'doppelte') && !leisteRechts().includes('doppelte'));
  soll(kachel, '„Doppelte“ ist eine Kachel im ⋯-Menü, nicht ab Werk rechts in der Leiste');
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
