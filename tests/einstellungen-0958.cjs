/* Einstellungen als eine Liste mit Zustand (0.9.58): Zeilenhöhe, Zustände, Rückweg zur Liste, Tooltips und Farbe bleiben über den Neustart,
   der Farbwechsel lässt den Platz über der Navigationsleiste stehen. Alle Daten erfunden.
   python3 -m http.server 8765   (im Repo), dann: node tests/einstellungen-0958.cjs     BASIS=… anderer Port · PA_FOTOS=1 Fotos
   GEGEN=1 …  → Hülle von vor dieser Fassung (app.js und app.css aus Commit 942b8cad) → ROT */
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), path = require('path');
const BASIS = process.env.BASIS || 'http://127.0.0.1:8765/', GEGEN = process.env.GEGEN === '1', ALT = '942b8cad', WURZEL = path.join(__dirname, '..');
let gruen = 0, rot = 0; const soll = (ok, n, m = '') => { ok ? gruen++ : rot++; console.log(`${ok ? '🟢' : '🔴 ROT:'} ${n}${ok || !m ? '' : ' – ' + m}`); };
const alt = d => execFileSync('git', ['show', `${ALT}:${d}`], { cwd: WURZEL, maxBuffer: 3e7 }).toString();
(async () => {
  const b = await chromium.launch();
  await Promise.all([['handy', 360, 740], ['pc', 1280, 800]].map(async ([name, w, h]) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', deviceScaleFactor: process.env.PA_FOTOS ? 2 : 1 }), p = await ctx.newPage(), fehler = [];
    p.setDefaultTimeout(GEGEN ? 2500 : 8000); p.on('pageerror', e => fehler.push(e.message));
    if (GEGEN) for (const d of ['app.js', 'app.css']) await ctx.route(u => u.pathname.endsWith('/' + d) && !u.pathname.includes('klone'), r => r.fulfill({ contentType: d.endsWith('js') ? 'text/javascript' : 'text/css', body: alt(d) }));
    const laden = async () => { await p.goto(BASIS); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 }); };
    const teil = async (n, fn) => { try { await fn(); } catch (e) { soll(false, `${name}: ${n}`, 'Abbruch – ' + String(e.message).split('\n')[0]); } };
    const auf = async () => { await p.evaluate(() => { zu(); menueZu(); fMehr(); }); await p.click('.lm-unten [data-a=einst]'); await p.waitForSelector('#einst-liste .ez'); await p.waitForTimeout(400); };
    const zeile = id => p.locator(`#einst-liste [data-id=${id}]`), stand = async id => [await zeile(id).locator('.ez-z').textContent(), await zeile(id).locator('.ez-z').getAttribute('data-stand')].join('|');
    await laden();
    await teil('Liste', async () => { await auf();
      const m = await p.evaluate(() => [...document.querySelectorAll('#einst-liste .ez')].map(e => { const r = e.getBoundingClientRect(), f = e.closest('.fenster').getBoundingClientRect(), t = e.querySelector('.ez-t'); return { id: e.dataset.id, h: Math.round(r.height), drin: r.left >= f.left - 1 && r.right <= f.right + 1, ganz: t.scrollWidth <= t.clientWidth + 1 }; }));
      soll(m.length >= 10 && m.every(x => x.h >= 36 && x.h <= 40), `${name}: eine Liste, jede Zeile 36 px (${m.length})`, JSON.stringify(m.filter(x => x.h < 36 || x.h > 40)));
      soll(m.every(x => x.drin && x.ganz), `${name}: jeder Titel ganz zu lesen, nichts über dem Rand`, JSON.stringify(m.filter(x => !x.drin || !x.ganz)));
      const frei = await p.evaluate(() => [...document.querySelectorAll('#einst-liste .ez')].filter(e => { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.left + 8, r.left + r.width / 2, r.right - 12].some(x => { const o = document.elementFromPoint(x, r.top + r.height / 2); return !o || o.closest('.ez') !== e; }); }).map(e => e.dataset.id));
      soll(!frei.length, `${name}: nichts verdeckt eine Zeile (auch der ✦ nicht)`, frei.join());
      const pfeile = await p.evaluate(() => new Set([...document.querySelectorAll('#einst-liste .ez:not([role=switch]) > .icon:last-child')].map(e => Math.round(e.getBoundingClientRect().right))).size); soll(pfeile === 1, `${name}: alle Pfeile stehen untereinander`, String(pfeile));
      soll(!/✓/.test(await stand('sicherung')) , `${name}: ohne Sicherung steht dort kein ✓`, await stand('sicherung'));
      soll(await stand('personen') === 'keine|grau', `${name}: Personen „keine“, grau`, await stand('personen')); });
    await teil('Zustand folgt dem, was ist', async () => {
      await p.evaluate(async () => { await T().akten.personAnlegen('Mara Testfeld', 'Tochter'); await T().ablegen(new File(['Erfundener Brief'], 'Brief.txt', { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: 'Brief', notiz: null, text: '' }); await echtLaden(); });
      await auf(); soll(await stand('personen') === '1 Person ✓|gruen', `${name}: eine Person → „1 Person ✓“, grün`, await stand('personen'));
      soll(await stand('sicherung') === 'Sicherung?|rot', `${name}: Unterlage ohne Sicherung → rot „Sicherung?“`, await stand('sicherung'));
      if (process.env.PA_FOTOS) await p.screenshot({ path: path.join(WURZEL, `docs/vorschau/einstellungen-0958/liste-${w}.png`) }); });
    await teil('Rückweg', async () => { await auf(); await p.mouse.move(2, 2); await zeile('sicherung').click(); await p.waitForSelector('[data-sich-karte]');
      if (process.env.PA_FOTOS) await p.screenshot({ path: path.join(WURZEL, `docs/vorschau/einstellungen-0958/zurueck-${w}.png`) });
      await p.click('[data-a=einst]'); soll(await p.locator('#einst-liste').count() === 1, `${name}: „‹ Einstellungen“ führt zur Liste`);
      await zeile('hilfe').click(); await p.waitForSelector('[data-was-kann]'); await p.goBack(); await p.waitForTimeout(300); soll(await p.locator('#einst-liste').count() === 1, `${name}: Zurück führt aus der Hilfe zur Liste`);
      await p.goBack(); await p.waitForTimeout(300); soll(await p.evaluate(() => !document.getElementById('fensterort').innerHTML && s.ansicht === 'start'), `${name}: noch einmal Zurück schließt die Liste, die App bleibt offen`);
      await p.evaluate(() => A.export()); await p.waitForSelector('[data-sich-karte]'); soll(await p.locator('.einst-zur').count() === 0, `${name}: direkt geöffnet steht kein Rückweg zur Liste da`); });
    await teil('bleibt über den Neustart', async () => { await auf(); await zeile('tipps').click(); soll(await stand('tipps') === 'aus|grau' && await zeile('tipps').getAttribute('aria-checked') === 'false', `${name}: Tooltips schalten in der Zeile um`);
      await zeile('farbe').click(); await p.click('[data-a=farbe-wahl][data-farbe=koralle]'); const farbe = () => p.evaluate(() => document.documentElement.style.getPropertyValue('--akz').trim()), f1 = await farbe();
      await laden(); await auf(); soll(await stand('tipps') === 'aus|grau', `${name}: Tooltips bleiben aus nach dem Neustart`, await stand('tipps'));
      soll(await stand('farbe') === 'Koralle|grau' && await farbe() === f1 && f1 === '#c2562b', `${name}: Farbe bleibt nach dem Neustart`, `${await stand('farbe')} ${f1} ${await farbe()}`); });
    await teil('Platz über der Navigationsleiste', async () => { await p.evaluate(() => { zu(); localStorage.setItem('pa_unten_frei', '48'); }); await laden(); const frei = () => p.evaluate(() => document.documentElement.style.getPropertyValue('--sicher-unten'));
      soll(await frei() === '48px', `${name}: Platz über der Navigationsleiste gilt gleich nach dem Start`, await frei());
      await p.evaluate(() => fFarbe('akte')); await p.click('[data-a=farbe-wahl][data-farbe=gruen]'); soll(await frei() === '48px', `${name}: … und bleibt nach einem Farbwechsel`, await frei()); });
    soll(!fehler.length, `${name}: keine Seitenfehler`, fehler.join(' | ')); await ctx.close();
  }));
  await b.close(); console.log(`Einstellungen: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
})();
