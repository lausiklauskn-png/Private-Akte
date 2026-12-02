// Probe: Leiste oben selbst einrichten (Plan 02.12.2026 P10, Vorschau docs/vorschau/leiste-einrichten-2026-12-03.html).
// Vorher: python3 -m http.server 8765 ; dann node tests/leiste.cjs. Gegenprobe GEGEN=1: langes Drücken im Menü heftet nicht an → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  if (process.env.GEGEN === '1') app = app.replace("if (t.art === 'menue' || t.art === 'kopf') {", "if (false) {");
  for (const [name, w, h] of [['handy', 360, 760], ['pc', 1280, 820]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route('**/app.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: app }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, (r) => r.abort());
    const p = await ctx.newPage(); const fehler = []; p.on('pageerror', (e) => fehler.push(e.message));
    try {
    await p.goto('http://localhost:8765/'); await p.waitForSelector('#werkleiste .werk');
    await p.evaluate(() => { window.print = () => { window.__druck = (window.__druck || 0) + 1; }; });
    const reihe = () => p.evaluate(() => [...document.querySelectorAll('#werkleiste .werk')].filter(e => !e.hidden).map(e => e.dataset.a));
    const lang = async (sel, nach) => { const a = await p.locator(sel).first().boundingBox();
      await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.waitForTimeout(650);
      if (nach) await p.mouse.move(nach.x, nach.y, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(250); };
    soll(JSON.stringify(await reihe()) === JSON.stringify(['bon-start', 'scan', 'viele', 'notiz', 'kalender']), `${name}: ab Werk die fünf Werkzeuge`);
    // Verschieben: Kalender lange drücken und vor das Portemonnaie ziehen
    { const z = await p.locator('#werkleiste [data-a=bon-start]').boundingBox(); await lang('#werkleiste [data-a=kalender]', { x: z.x + 4, y: z.y + z.height / 2 }); }
    soll((await reihe())[0] === 'kalender', `${name}: Kalender lange gedrückt nach vorn gezogen (${await reihe()})`);
    soll(await p.evaluate(() => JSON.parse(localStorage.getItem('pa_leiste_v1') || '{}').reihe?.[0] === 'kalender'), `${name}: Reihenfolge gemerkt (pa_leiste_v1)`);
    soll(!(await p.locator('#rahmen').count()), `${name}: das Ziehen öffnet den Kalender nicht`);
    // Herausnehmen: Drucken lange drücken (handy im ⋯-Menü, PC als runder Knopf)
    if (name === 'handy') { await p.click('#kopfknoepfe [data-a=mehr]'); await p.waitForSelector('.menue [data-a=drucken]'); await lang('.menue [data-a=drucken]'); }
    else await lang('#kopfknoepfe [data-a=drucken]');
    soll((await reihe()).includes('drucken'), `${name}: „Drucken“ lange gedrückt liegt oben in der Leiste (${await reihe()})`);
    soll(!(await p.locator('.menue').count()), `${name}: das Menü ist danach zu, nichts ausgelöst`);
    soll(!(await p.evaluate(() => document.getElementById('fensterort').innerHTML)), `${name}: langes Drücken öffnet das Drucken nicht`);
    soll(await p.evaluate(() => getComputedStyle(document.querySelector('#werkleiste [data-a=drucken]')).backgroundImage.includes('gradient')), `${name}: herausgezogener Knopf hat eigene Farbe`);
    if (name === 'handy') { await p.click('#kopfknoepfe [data-a=mehr]'); await p.waitForSelector('.menue', { timeout: 4000 });
      soll(!(await p.locator('.menue [data-a=drucken]').count()) && await p.locator('.menue [data-a=kopfleiste-reset]').count() === 1, `${name}: im Menü nicht mehr doppelt, „Leiste zurücksetzen“ da`);
      await p.keyboard.press('Escape'); }
    else soll(!(await p.locator('#kopfknoepfe [data-a=drucken]').count()), `${name}: runder Knopf nicht mehr doppelt`);
    await p.click('#werkleiste [data-a=drucken]'); await p.waitForTimeout(200);
    soll(!!(await p.evaluate(() => document.getElementById('fensterort').innerHTML)), `${name}: Tipp auf den Knopf in der Leiste öffnet „Drucken“`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    // Zurück ins Menü: nach unten aus der Leiste ziehen
    { const d = await p.locator('#werkleiste [data-a=drucken]').boundingBox(); await lang('#werkleiste [data-a=drucken]', { x: d.x + d.width / 2, y: d.y + 160 }); }
    soll(!(await reihe()).includes('drucken'), `${name}: nach unten herausgezogen – wieder im Menü (${await reihe()})`);
    soll(/wieder im Menü/.test(await p.$eval('#toast', (e) => e.textContent)), `${name}: Meldung „wieder im Menü“`);
    // Zu viele für die Breite: die letzten wandern hinter ⋯
    await p.evaluate(() => { localStorage.setItem('pa_leiste_v1', JSON.stringify({ reihe: ['bon-start', 'scan', 'viele', 'notiz', 'kalender', 'ki', 'import', 'export', 'drucken', 'farbe', 'sprache', 'hilfe'] })); kopfZeigen(); });
    await p.waitForTimeout(300);
    const ueber = await p.evaluate(() => { const l = document.getElementById('werkleiste'), r = l.getBoundingClientRect(), k = [...l.children].filter(e => !e.hidden); return { passt: k[0].getBoundingClientRect().left >= r.left - 1 && k[k.length - 1].getBoundingClientRect().right <= r.right + 1, weg: [...l.querySelectorAll('.werk-mehr[hidden]')].map(e => e.dataset.a) }; });
    soll(ueber.passt, `${name}: Leiste läuft nicht über (${JSON.stringify(ueber)})`);
    if (name === 'handy') { soll(ueber.weg.length > 0 && ueber.weg.includes('hilfe'), `${name}: die letzten stehen hinter ⋯ (${ueber.weg})`);
      await p.click('#kopfknoepfe [data-a=mehr]'); await p.waitForSelector('.menue', { timeout: 4000 });
      soll(await p.locator('.menue [data-a=hilfe]').count() === 1, `${name}: was nicht passt, steht im Menü`);
      await p.click('.menue [data-a=kopfleiste-reset]'); await p.waitForTimeout(200);
      soll(JSON.stringify(await reihe()) === JSON.stringify(['bon-start', 'scan', 'viele', 'notiz', 'kalender']) && !(await p.evaluate(() => localStorage.getItem('pa_leiste_v1'))), `${name}: „Leiste zurücksetzen“ – wie ab Werk (${await reihe()} · ${await p.evaluate(() => localStorage.getItem("pa_leiste_v1"))})`); }
    soll(!fehler.length, `${name}: keine Seitenfehler ${JSON.stringify(fehler)}`);
    } catch (e) { rot.push(`${name}: Abbruch – ${String(e.message).split('\n')[0]}`); }
    await ctx.close();
  }
  await b.close();
  console.log(`Leiste einrichten: ${gruen} grün, ${rot.length} rot`); rot.forEach((r) => console.log('  ROT: ' + r));
  process.exit(rot.length ? 1 : 0);
})();
