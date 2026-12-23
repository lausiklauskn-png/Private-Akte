// Probe: „n neu“ an der Kachel „E-Mails“ (Plan 02.12.2026 P4/P7). Gestellt: Android-App mit ProMail (Private Brain Pro) –
// zwei Postfächer, Posteingang 3 und 2 ungelesen. Ohne Internet (APP_OFFLINE) und im Browser: keine Zahl.
// Vorher: python3 -m http.server 8765 ; dann node tests/mail-neu.cjs. Gegenprobe GEGEN=1: Abfrage nie gestartet → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  if (process.env.GEGEN === '1') app = app.replace('setTimeout(mailNeuHolen, 4000);', '');
  const stellen = (offline) => {
    window.__ordner = 0;
    const ProMail = {
      accounts: () => offline ? Promise.reject(Object.assign(new Error('APP_OFFLINE'), { code: 'APP_OFFLINE' })) : Promise.resolve({ items: [{ id: 'a1' }, { id: 'a2' }] }),
      folders: ({ account }) => { window.__ordner++; return Promise.resolve({ items: [{ path: 'INBOX', unread: account === 'a1' ? 3 : 2 }, { path: 'Gesendet', unread: 9 }] }); },
    };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { ProMail } };
  };
  for (const [name, offline] of [['online', false], ['offline', true]]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route('**/app.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: app }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, (r) => r.abort());
    await ctx.addInitScript(stellen, offline);
    const p = await ctx.newPage(); const fehler = []; p.on('pageerror', (e) => fehler.push(e.message));
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('#aktenschrank[data-bereit="1"]', { timeout: 20000 });
    await p.waitForTimeout(5500);
    const zahl = await p.evaluate(() => (document.querySelector('.ak-z[data-k=mail] em') || {}).textContent || '');
    if (!offline) { soll(zahl === '5 neu', `${name}: Kachel E-Mails zeigt „5 neu“ (nur Posteingang, beide Postfächer) – ${JSON.stringify(zahl)}`);
      soll(await p.evaluate(() => window.__ordner === 2), `${name}: jedes Postfach einmal gefragt`);
      await p.evaluate(() => mailNeuHolen()); soll(await p.evaluate(() => window.__ordner === 2), `${name}: höchstens alle 15 Minuten`); }
    else soll(zahl === '', `${name}: ohne Internet keine Zahl (${JSON.stringify(zahl)})`);
    soll(!fehler.length, `${name}: keine Seitenfehler ${JSON.stringify(fehler)}`);
    await ctx.close();
  }
  { const ctx = await b.newContext(); const p = await ctx.newPage();
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('#aktenschrank[data-bereit="1"]', { timeout: 20000 }); await p.waitForTimeout(4500);
    soll(await p.evaluate(() => (document.querySelector('.ak-z[data-k=mail] em') || {}).textContent || '') === '', 'browser: keine Zahl ohne App');
    await ctx.close(); }
  await b.close();
  console.log(`E-Mails n neu: ${gruen} grün, ${rot.length} rot`); rot.forEach((r) => console.log('  ROT: ' + r));
  process.exit(rot.length ? 1 : 0);
})();
