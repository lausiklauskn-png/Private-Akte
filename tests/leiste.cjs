// Probe: Leiste oben wie in der Familienakte (0.9.26, Vorbereitung 03.12. Punkt 3; davor P10 vom 02.12.).
// Vorher: python3 -m http.server 8765 ; dann node tests/leiste.cjs.
// Gegenproben: GEGEN=1 – Kachel aus dem Menü nach oben gezogen kommt nicht in die Leiste → rot.
//              GEGEN=2 – Wort unter dem Knopf zu schmal (abgeschnitten) → rot.
//              GEGEN=3 – Herausziehen ins offene Menü wirkt nicht → rot.
//              GEGEN=5 – Tipp im Menü schaltet um statt auszulösen (wie 0.9.30) → rot.
//              GEGEN=7 – runde Knöpfe rechts lassen sich nicht ins Menü ziehen → rot.
//              GEGEN=6 – Leiste nur mit langem Drücken, keine Kopie → rot.
//              GEGEN=4 – bunte Kachel im Menü zu den grauen gezogen wirkt nicht → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), css = fs.readFileSync(path.join(__dirname, '..', 'app.css'), 'utf8');
  if (process.env.GEGEN === '1') app = app.replace("if (art === 'lm') {", "if (art === 'lm') { return;");
  if (process.env.GEGEN === '4') { const z = "((ziel && !inLeiste(ziel.key)) || y > anUnten + 4)) return leisteLoesen(key);"; if (!app.includes(z)) throw new Error('Gegenprobe 4 greift nicht'); app = app.replace(z, 'false) return;'); }
  if (process.env.GEGEN === '5') app += "\ndocument.addEventListener('click', ev => { const k = ev.target.closest && ev.target.closest('.leistenmenue .lm-raster:not(.lm-ueber) .lm-k[data-a]'); if (!k) return; ev.stopPropagation(); ev.preventDefault(); const a = k.dataset.a; if (leisteReihe().includes(a)) leisteLoesen(a); else leisteAnheften(a); }, true);";
  if (process.env.GEGEN === '7') { const z = "if (warteT && (warteT.art === 'leiste' || warteT.art === 'kopf'))"; if (!app.includes(z)) throw new Error('Gegenprobe 7 greift nicht'); app = app.replace(z, "if (warteT && warteT.art === 'leiste')").replace("if (art === 'leiste' || art === 'kopf') {", "if (art === 'kopf') return; if (art === 'leiste') {"); }
  if (process.env.GEGEN === '6') { for (const z of ["if (warteT && (warteT.art === 'leiste' || warteT.art === 'kopf'))", 'kopieZeigen(x, y);']) { if (!app.includes(z)) throw new Error('Gegenprobe 6 greift nicht'); app = app.replace(z, z.startsWith('if') ? 'if (false)' : ''); } }
  if (process.env.GEGEN === '2') css += '\n.werk .werk-wort{max-width:34px;overflow:hidden}';
  if (process.env.GEGEN === '3') { const z = "if (ueberMenue()) return leisteLoesen(key);"; if (!app.includes(z)) throw new Error('Gegenprobe 3 greift nicht'); app = app.replace(z, "if (ueberMenue()) return;"); }
  const AB_WERK = ['bon-start', 'scan', 'viele', 'notiz', 'kalender'];
  for (const [name, w, h] of [['handy', 360, 760], ['halb', 800, 760], ['pc', 1280, 820]]) { const breit = w >= 1000;
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route('**/app.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: app }));
    await ctx.route('**/app.css*', (r) => r.fulfill({ contentType: 'text/css', body: css }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, (r) => r.abort());
    const p = await ctx.newPage(); const fehler = []; p.on('pageerror', (e) => fehler.push(e.message));
    try {
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('#werkleiste .werk');
    await p.evaluate(() => { window.print = () => { window.__druck = (window.__druck || 0) + 1; }; });
    const reihe = () => p.evaluate(() => [...document.querySelectorAll('#werkleiste .werk')].filter(e => !e.hidden).map(e => e.dataset.a));
    const mitte = async (sel) => { const a = await p.locator(sel).first().boundingBox(); return { x: a.x + a.width / 2, y: a.y + a.height / 2, l: a.x, t: a.y, b: a.y + a.height }; };
    const lang = async (sel, nach) => { const a = await mitte(sel);
      await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.waitForTimeout(650);
      if (nach) await p.mouse.move(nach.x, nach.y, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(300); };
    const menueAuf = async () => { if (!(await p.locator('.leistenmenue').count())) await p.click('#kopfknoepfe [data-a=mehr]'); await p.waitForSelector('.leistenmenue .lm-k'); };
    const toast = () => p.$eval('#toast', (e) => e.textContent);
    soll(JSON.stringify(await reihe()) === JSON.stringify(AB_WERK), `${name}: ab Werk die fünf Werkzeuge`);
    // Worte: ab 700 px unter jedem Zeichen, ganz zu sehen, nichts überlagert; am Handy keine Worte
    const worte = () => p.evaluate(() => { const k = [...document.querySelectorAll('#werkleiste .werk')].filter(e => !e.hidden), r = k.map(e => e.getBoundingClientRect());
      const ws = k.map(e => e.querySelector('.werk-wort')), sichtbar = ws.filter(x => x && getComputedStyle(x).display !== 'none');
      let ueber = 0; for (let i = 1; i < r.length; i++) if (r[i].left < r[i - 1].right - 0.5) ueber++;
      return { sichtbar: sichtbar.length, ganz: sichtbar.every(x => x.scrollWidth <= x.clientWidth + 0.5 && x.getBoundingClientRect().width > 8), ueber, tipps: k.every(e => e.dataset.tipp) }; });
    { const wt = await worte(); if (name === 'handy') soll(wt.sichtbar === 0 && wt.tipps, `${name}: am Handy keine Worte, nur Zeichen mit Tooltip (${JSON.stringify(wt)})`);
      else soll(wt.sichtbar === 5 && wt.ganz && !wt.ueber, `${name}: Worte unter den Werkzeugen ganz zu sehen, nichts überlagert (${JSON.stringify(wt)})`); }
    // Verschieben in der Leiste: Kalender lange drücken und vor das Portemonnaie ziehen
    { const z = await mitte('#werkleiste [data-a=bon-start] .werk-kreis'); await lang('#werkleiste [data-a=kalender] .werk-kreis', { x: z.l + 3, y: z.y }); }
    soll((await reihe())[0] === 'kalender', `${name}: Kalender lange gedrückt nach vorn gezogen (${await reihe()})`);
    soll(await p.evaluate(() => JSON.parse(localStorage.getItem('pa_leiste_v1') || '{}').reihe?.[0] === 'kalender'), `${name}: Reihenfolge gemerkt (pa_leiste_v1)`);
    soll(!(await p.locator('#rahmen').count()), `${name}: das Ziehen öffnet den Kalender nicht`);
    // Runde Knöpfe rechts gehören zur Leiste (Klaus 03.12.2026): ab Werk alle sieben, jeder höchstens einmal
    const rechts = () => p.evaluate(() => [...document.querySelectorAll('#kopfknoepfe [data-zieh]')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.dataset.a));
    const doppelt = async () => { const a = [...await reihe(), ...await rechts()]; return a.length !== new Set(a).size; };
    if (breit) soll((await rechts()).length === 8 && !(await doppelt()), `${name}: rechts ab Werk die acht runden Knöpfe (mit A··A), keiner doppelt (${await rechts()})`);
    // Menü: alle Knöpfe als Kacheln mit Wort; in der Leiste bunt, sonst grau
    await menueAuf();
    const kachel = (a) => p.evaluate((a) => { const k = document.querySelector(`.leistenmenue .lm-k[data-a="${a}"]`); if (!k) return null; const c = getComputedStyle(k.querySelector('.lm-kreis')); return { an: k.classList.contains('an'), bunt: c.backgroundImage.includes('gradient') && !c.backgroundImage.includes('rgb(214, 217, 221)'), grau: c.backgroundImage === 'none' && c.backgroundColor === 'rgb(207, 214, 221)' }; }, a);
    if (breit) { soll((await kachel('drucken')).bunt && (await kachel('export')).bunt, `${name}: runde Knöpfe rechts sind im Menü bunt`);
      // Tipp auf eine bunte Kachel löst aus und verschiebt nichts (Klaus: „Tresor ist immer in der Navi-Leiste, egal was ich klicke“)
      await p.click('.leistenmenue .lm-k[data-a=export]'); await p.waitForTimeout(250);
      soll(/tresor|Tresor/.test(await p.evaluate(() => document.getElementById('fensterort').innerHTML)) && (await rechts()).includes('export') && !(await reihe()).includes('export'), `${name}: Tipp auf „Tresor“ im Menü öffnet den Tresor, rechts bleibt er (${await rechts()} | ${await reihe()})`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(150); await menueAuf();
      // Drucken rechts ins Menü gezogen = heraus (ohne langes Drücken)
      { const a = await mitte('#kopfknoepfe [data-a=drucken]'), z = await mitte('.leistenmenue .lm-raster'); await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(z.x, z.y, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(300); }
      soll(!(await rechts()).includes('drucken') && !(await reihe()).includes('drucken'), `${name}: „Drucken“ von rechts ins Menü gezogen – heraus (${await rechts()})`); }
    soll((await kachel('kalender')).bunt && (await kachel('drucken')).grau && !(await kachel('drucken')).an, `${name}: im Menü Kalender bunt (in der Leiste), Drucken grau (${JSON.stringify([await kachel('kalender'), await kachel('drucken')])})`);
    soll(await p.locator('.leistenmenue .lm-k').count() === 16, `${name}: alle sechzehn Knöpfe im Menü (mit Steuermappe, Beträgen und Schriftgröße)`);
    { const lw = await p.evaluate(() => [...document.querySelectorAll('.leistenmenue .lm-wort')].filter(x => x.scrollWidth > x.clientWidth + 0.5 || x.getBoundingClientRect().right > x.closest('.lm-k').getBoundingClientRect().right + 0.5).map(x => x.textContent));
      soll(!lw.length, `${name}: Worte im Menü nie abgeschnitten (${lw})`); }
    if (name === 'handy') { const sp = await p.evaluate(() => { const t = [...document.querySelectorAll('.leistenmenue .lm-raster:not(.lm-ueber) .lm-k')].map(e => Math.round(e.getBoundingClientRect().top)); const erste = t[0]; return t.filter(x => x === erste).length; });
      soll(sp === 4, `${name}: Raster mit 4 Spalten (${sp})`);
      const r = await p.evaluate(() => { const m = document.querySelector('.leistenmenue>div').getBoundingClientRect(); return { unten: m.bottom, h: innerHeight }; }); soll(r.unten >= r.h - 8, `${name}: rollt über den ganzen Bildschirm aus (${JSON.stringify(r)})`); }
    // Hineinziehen: lange drücken auf „Drucken“ ohne zu ziehen – nichts geschieht, das Menü bleibt offen
    await lang('.leistenmenue .lm-k[data-a=drucken]');
    soll(!(await reihe()).includes('drucken') && await p.locator('.leistenmenue').count() === 1 && !(await p.evaluate(() => document.getElementById('fensterort').innerHTML)), `${name}: nur lange drücken – nichts hinein, nichts ausgelöst, Menü bleibt offen`);
    // … und nach oben auf den ersten Knopf der Leiste gezogen = dort hinein
    { const z = await mitte('#werkleiste .werk:not([hidden]) .werk-kreis'); await lang('.leistenmenue .lm-k[data-a=drucken]', { x: z.l + 3, y: z.y }); }
    soll((await reihe()).includes('drucken'), `${name}: „Drucken“ nach oben in die Leiste gezogen (${await reihe()})`);
    soll(/liegt jetzt oben in der Leiste/.test(await toast()), `${name}: Hinweis nach dem Ablegen`);
    soll(await p.locator('.leistenmenue').count() === 1 && (await kachel('drucken'))?.bunt, `${name}: Menü bleibt offen, Drucken jetzt bunt`);
    soll(await p.locator('.leistenmenue [data-a=kopfleiste-reset]').count() === 1, `${name}: „Leiste zurücksetzen“ erst nach einer eigenen Änderung`);
    soll(!(await p.evaluate(() => document.getElementById('fensterort').innerHTML)) && !(await p.evaluate(() => window.__druck || 0)), `${name}: Ziehen löst Drucken nicht aus`);
    soll(await p.evaluate(() => { const k = document.querySelector('#werkleiste [data-a=drucken]'); return !!k && getComputedStyle(k.querySelector('.werk-kreis')).backgroundImage.includes('gradient'); }), `${name}: herausgezogener Knopf hat eigene Farbe`);
    // Herausziehen: aus der Leiste nach unten ins offene Menü ziehen (auch ein Werkzeug)
    { const z = await mitte('.leistenmenue .lm-raster'); await lang('#werkleiste [data-a=drucken] .werk-kreis', { x: z.x, y: z.y }); }
    soll(!(await reihe()).includes('drucken') && /wieder im Menü/.test(await toast()), `${name}: Drucken ins Menü gezogen – heraus (${await reihe()})`);
    soll((await kachel('drucken'))?.grau, `${name}: Drucken im Menü wieder grau`);
    { const z = await mitte('.leistenmenue .lm-raster'); await lang('#werkleiste [data-a=notiz] .werk-kreis', { x: z.x, y: z.y + 20 }); }
    soll(!(await reihe()).includes('notiz') && (await kachel('notiz'))?.grau, `${name}: auch ein Werkzeug (Notiz) lässt sich herausnehmen (${await reihe()})`);
    { const z = await mitte('#werkleiste .werk:not([hidden]) .werk-kreis'); await lang('.leistenmenue .lm-k[data-a=notiz]', { x: z.l + 3, y: z.y }); }
    soll((await reihe()).includes('notiz'), `${name}: Notiz wieder hineingezogen (${await reihe()})`);
    // Im Menü selbst: bunte Kachel zu den grauen gezogen = heraus (Klaus 03.12.: „wie bei der Familienakte“); nur kurz verrutscht = bleibt
    { const k = await mitte('.leistenmenue .lm-k[data-a=notiz]'); await lang('.leistenmenue .lm-k[data-a=notiz]', { x: k.x + 14, y: k.y }); }
    soll((await reihe()).includes('notiz'), `${name}: bunte Kachel nur kurz verrutscht – bleibt in der Leiste`);
    { const z = await mitte('.leistenmenue .lm-raster .lm-k.aus'); await lang('.leistenmenue .lm-k[data-a=notiz]', { x: z.x, y: z.y }); }
    soll(!(await reihe()).includes('notiz') && (await kachel('notiz'))?.grau, `${name}: bunte Kachel im Menü auf eine graue gezogen – heraus (${await reihe()})`);
    { const z = await mitte('#werkleiste .werk:not([hidden]) .werk-kreis'); await lang('.leistenmenue .lm-k[data-a=notiz]', { x: z.l + 3, y: z.y }); }
    // In der Leiste: antippen und gleich schieben ordnet um (ohne langes Drücken); dabei wandert eine Kopie mit (Klaus 03.12.)
    { await p.keyboard.press('Escape'); await p.waitForTimeout(150); const r0 = await reihe(), a = await mitte(`#werkleiste [data-a=${r0[0]}] .werk-kreis`), z = await mitte(`#werkleiste [data-a=${r0[2]}] .werk-kreis`);
      await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(a.x + 20, a.y, { steps: 3 });
      const kopie = await p.evaluate(() => !!document.querySelector('.zieh-kopie'));
      await p.mouse.move(z.x + 6, z.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200);
      const r1 = await reihe(); soll(kopie, `${name}: beim Ziehen wandert eine Kopie des Knopfs mit`);
      soll(r1[0] !== r0[0] && r1.includes(r0[0]) && r1.length === r0.length && !(await p.evaluate(() => !!document.querySelector('.zieh-kopie'))), `${name}: in der Leiste ohne langes Drücken verschoben (${r0} → ${r1})`);
      soll(!(await p.evaluate(() => document.getElementById('fensterort').innerHTML)), `${name}: Schieben öffnet kein Werkzeug`);
      await p.evaluate((r) => { localStorage.setItem('pa_leiste_v1', JSON.stringify({ reihe: r })); kopfZeigen(); }, r0); await menueAuf(); }
    // Tipp auf eine Kachel löst aus, verschiebt nichts (Klaus 03.12.2026: „Import macht Import, Drucken druckt“)
    await p.waitForTimeout(450); const vorher = JSON.stringify([await reihe(), await rechts()]);
    await p.click('.leistenmenue .lm-k[data-a=drucken]'); await p.waitForTimeout(250);
    soll(/Drucken/.test(await p.evaluate(() => document.getElementById('fensterort').innerHTML)) && JSON.stringify([await reihe(), await rechts()]) === vorher, `${name}: Tipp auf „Drucken“ öffnet Drucken, die Leiste bleibt`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    // Farbpalette in die Mitte gezogen: rechts ist sie dann weg – nie doppelt
    if (breit) { await menueAuf(); const z = await mitte('#werkleiste .werk:not([hidden]) .werk-kreis'); await lang('.leistenmenue .lm-k[data-a=farbe]', { x: z.l + 3, y: z.y });
      soll((await reihe()).includes('farbe') && !(await rechts()).includes('farbe') && !(await doppelt()), `${name}: Farbpalette in der Mitte, rechts weg (${await reihe()} | ${await rechts()})`);
      // und aus der Mitte zurück nach rechts geschoben
      { const a = await mitte('#werkleiste [data-a=farbe] .werk-kreis'), z2 = await mitte('#kopfknoepfe [data-a=hilfe]'); await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(z2.x - 4, z2.y, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(300); }
      soll(!(await reihe()).includes('farbe') && (await rechts()).includes('farbe') && !(await doppelt()), `${name}: Farbpalette zurück nach rechts geschoben (${await rechts()})`); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    // Herausziehen bei zugeklapptem Menü: weit nach unten
    await p.evaluate(() => { localStorage.setItem('pa_leiste_v1', JSON.stringify({ reihe: ['bon-start', 'scan', 'viele', 'notiz', 'kalender', 'drucken'] })); kopfZeigen(); menueZu(); }); await p.waitForTimeout(200);
    { const d = await mitte('#werkleiste [data-a=drucken] .werk-kreis'); await lang('#werkleiste [data-a=drucken] .werk-kreis', { x: d.x, y: d.y + 200 }); }
    soll(!(await reihe()).includes('drucken'), `${name}: bei zugeklapptem Menü nach unten herausgezogen – heraus (${await reihe()})`);
    // Zu viele für die Breite: die letzten stehen vorn im Menü auf grauem Feld
    await p.evaluate(() => { localStorage.setItem('pa_leiste_v1', JSON.stringify({ reihe: ['bon-start', 'scan', 'viele', 'notiz', 'kalender', 'ki', 'import', 'export', 'drucken', 'farbe', 'sprache', 'hilfe'] })); kopfZeigen(); });
    await p.waitForTimeout(300);
    const ueber = await p.evaluate(() => { const l = document.getElementById('werkleiste'), r = l.getBoundingClientRect(), k = [...l.children].filter(e => !e.hidden); return { passt: k[0].getBoundingClientRect().left >= r.left - 1 && k[k.length - 1].getBoundingClientRect().right <= r.right + 1, weg: [...l.children].filter(e => e.hidden).map(e => e.dataset.a) }; });
    soll(ueber.passt, `${name}: Leiste läuft nicht über (${JSON.stringify(ueber)})`);
    { const wt = await worte(); if (name !== 'handy') soll(wt.ganz && !wt.ueber, `${name}: auch voll – Worte ganz, nichts überlagert (${JSON.stringify(wt)})`); }
    if (ueber.weg.length) { await menueAuf(); soll(await p.locator('.leistenmenue .lm-ueber [data-a=hilfe]').count() === 1, `${name}: was nicht passt, steht vorn im Menü auf grauem Feld (${ueber.weg})`); }
    await menueAuf(); await p.click('.leistenmenue [data-a=kopfleiste-reset]'); await p.waitForTimeout(200);
    soll(JSON.stringify(await reihe()) === JSON.stringify(AB_WERK) && !(await p.evaluate(() => localStorage.getItem('pa_leiste_v1'))), `${name}: „Leiste zurücksetzen“ – wie ab Werk (${await reihe()})`);
    // Handy: am Griff nach unten wischen rollt aus, im Menü nach oben wischen rollt ein
    if (name === 'handy') { await p.evaluate(() => menueZu());
      const g = await mitte('#leistengriff'); await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.x, g.y + 60, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(250);
      soll(await p.locator('.leistenmenue').count() === 1, `${name}: am Griff nach unten gewischt – ausgerollt`);
      // Wischen auf freier Fläche des Menüs beginnen (unter den Kacheln; mit der 14. Kachel, Steuermappe, läge „Kopf + 300 px“ auf einer Kachel = Ziehen).
      const k = await p.evaluate(() => { const r = [...document.querySelectorAll('.leistenmenue .lm-raster')].pop().getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom + 4 }; });
      await p.mouse.move(k.x, k.y); await p.mouse.down(); await p.mouse.move(k.x, k.y - 150, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(250);
      soll(await p.locator('.leistenmenue').count() === 0, `${name}: nach oben gewischt – eingerollt`);
      await menueAuf(); await p.goBack().catch(() => {}); await p.waitForTimeout(250); if (await p.locator('.leistenmenue').count()) await p.keyboard.press('Escape');
      soll(await p.locator('.leistenmenue').count() === 0, `${name}: Zurück/Esc rollt ein`);
      const sg = await p.evaluate(() => { const a = document.getElementById('leistengriff').getBoundingClientRect(), s = document.querySelector('.seitenleiste-griff'); if (!s) return true; const c = s.getBoundingClientRect(); return a.right < c.left || a.bottom < c.top || a.top > c.bottom; });
      soll(sg, `${name}: Griff liegt nicht auf dem Griff der Seitenleiste`); }
    soll(!fehler.length, `${name}: keine Seitenfehler ${JSON.stringify(fehler)}`);
    } catch (e) { rot.push(`${name}: Abbruch – ${String(e.message).split('\n')[0]}`); }
    await ctx.close();
  }
  // Worte bei allen Breiten (Klaus: 360 · 412 · 700 · 1000 · 1280 · 1920 und geteilter Bildschirm): nie abgeschnitten, nichts überlagert
  for (const [w, h] of [[360, 760], [412, 900], [700, 900], [960, 600], [1000, 800], [1280, 800], [1920, 1080]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route('**/app.css*', (r) => r.fulfill({ contentType: 'text/css', body: css }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, (r) => r.abort());
    const p = await ctx.newPage(); await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('#werkleiste .werk'); await p.waitForTimeout(300);
    for (const voll of [false, true]) {
      if (voll) { await p.evaluate(() => { localStorage.setItem('pa_leiste_v1', JSON.stringify({ reihe: ['bon-start', 'scan', 'viele', 'notiz', 'kalender', 'ki', 'import', 'export', 'drucken', 'farbe', 'sprache', 'hilfe'] })); kopfZeigen(); }); await p.waitForTimeout(300); }
      const r = await p.evaluate(() => { const k = [...document.querySelectorAll('#werkleiste .werk')].filter(e => !e.hidden), rr = k.map(e => e.getBoundingClientRect()), l = document.getElementById('werkleiste').getBoundingClientRect();
        const ws = k.map(e => e.querySelector('.werk-wort')).filter(x => getComputedStyle(x).display !== 'none');
        let ueber = 0; for (let i = 1; i < rr.length; i++) if (rr[i].left < rr[i - 1].right - 0.5) ueber++;
        return { n: k.length, worte: ws.length, ganz: ws.every(x => x.scrollWidth <= x.clientWidth + 0.5), ueber, drin: !rr.length || (rr[0].left >= l.left - 1 && rr[rr.length - 1].right <= l.right + 1) }; });
      soll(r.ganz && !r.ueber && r.drin && (w < 700 ? r.worte === 0 : r.worte === r.n), `${w}px${voll ? ' voll' : ''}: Worte ${w < 700 ? 'aus' : 'ganz'}, nichts überlagert (${JSON.stringify(r)})`);
    }
    await ctx.close();
  }
  await b.close();
  console.log(`Leiste einrichten: ${gruen} grün, ${rot.length} rot`); rot.forEach((r) => console.log('  ROT: ' + r));
  process.exit(rot.length ? 1 : 0);
})();
