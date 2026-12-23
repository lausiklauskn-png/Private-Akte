// Probe: Mikrofon wählen in der Android-App (Plan 02.12.2026 P8; Klaus: Bluetooth über den Hub, USB, Headset).
// Vorher im Repo-Ordner: python3 -m http.server 8765 ; dann node tests/mikrofon.cjs.
// Gestellt: Android-App mit ProSpeech.inputs (Liste für native-microphone.js aus Private Brain Pro, unverändert) und AndroidDiktat
// (mikrofone, start mit {mikrofon}, mikrofonSetzen). Die Wahl steht unter pb_microphone_v1 (dieselbe wie in Private Brain im Rahmen).
// Gegenprobe GEGEN=1: sprache.js reicht kein Mikrofon weiter (androidMikro liefert immer 0) – die Wächter müssen rot werden.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let quelle = fs.readFileSync(path.join(__dirname, '..', 'sprache.js'), 'utf8');
  if (process.env.GEGEN === '1') quelle = quelle.replace('const w = mikroWahl(); if (!w) return 0;', 'const w = null; if (!w) return 0;');
  const pb = fs.readFileSync(path.join(__dirname, '..', 'klone', 'privat-brain-pro', 'native', 'pb-android-diktat.js'), 'utf8');
  const mik = fs.readFileSync(path.join(__dirname, '..', 'klone', 'privat-brain-pro', 'native', 'native-microphone.js'), 'utf8');
  const stellen = () => {
    window.__start = []; window.__gesetzt = [];
    const hoerer = {}; const sende = (n, d) => (hoerer[n] || []).forEach((f) => f(d));
    const AndroidDiktat = {
      addListener(n, f) { (hoerer[n] = hoerer[n] || []).push(f); return Promise.resolve({ remove() {} }); },
      start(o) { window.__start.push(o); setTimeout(() => sende('teil', { text: 'Hallo', fertig: true }), 30); return Promise.resolve(); },
      stop() { setTimeout(() => sende('ende', {}), 10); return Promise.resolve(); },
      mikrofone() { return Promise.resolve({ mikrofone: localStorage.getItem('__weg') ? [] : [{ id: 7, art: 'bluetooth', name: 'Hub Mikro' }, { id: 9, art: 'usb', name: 'USB Mikro' }], waehlbar: true }); },
      mikrofonSetzen(o) { window.__gesetzt.push(o.id); return Promise.resolve(); }, mikrofonLoesen() { return Promise.resolve(); },
    };
    const ProSpeech = { inputs: () => Promise.resolve({ items: [{ id: 'builtin:0', name: '', kind: 'builtin' }, { id: 'bluetooth:7', name: 'Hub Mikro', kind: 'bluetooth' }, { id: 'usb:9', name: 'USB Mikro', kind: 'usb' }] }),
      listen: () => Promise.resolve({ text: '' }) };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { AndroidDiktat, ProSpeech } };
  };
  for (const [name, w, h] of [['handy', 390, 800], ['pc', 1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route('**/sprache.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: quelle }));
    await ctx.route('**/klone/privat-brain-pro/pb-android-diktat.js', (r) => r.fulfill({ contentType: 'text/javascript', body: pb }));
    await ctx.route('**/klone/privat-brain-pro/native-microphone.js', (r) => r.fulfill({ contentType: 'text/javascript', body: mik }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, (r) => r.abort());
    await ctx.addInitScript(stellen);
    const p = await ctx.newPage(); const fehler = [];
    p.on('pageerror', (e) => fehler.push(e.message));
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.suche');
    await p.waitForFunction(() => !!window.PBMicrophone && !!window.PBAndroidDiktat, null, { timeout: 5000 }).catch(() => {});
    soll(await p.evaluate(() => !!window.PBMicrophone), name + ': native-microphone.js aus dem Paket von Private Brain Pro geladen');

    // Karte „Spracherkennung“: Zeile „Mikrofon“ mit der Liste
    await p.evaluate(() => A.sprache()); await p.waitForSelector('#pa-sr [data-sr=weg]');
    await p.waitForSelector('#pa-sr #pb-microphone-setting', { timeout: 4000 }).catch(() => {});
    const opts = await p.$$eval('#pa-sr #pb-microphone-setting option', (o) => o.map((x) => x.textContent));
    soll(opts.some((t) => /Hub Mikro/.test(t)) && opts.some((t) => /USB Mikro/.test(t)), `${name}: Karte – Mikrofone zur Wahl (${JSON.stringify(opts)})`);
    await p.selectOption('#pa-sr #pb-microphone-setting', 'bluetooth:7');
    soll(await p.evaluate(() => JSON.parse(localStorage.getItem('pb_microphone_v1') || '{}').id === 'bluetooth:7'), name + ': Wahl gemerkt (pb_microphone_v1, wie Private Brain Pro)');
    await p.keyboard.press('Escape'); await p.evaluate(() => { const z = document.querySelector('#fensterort [data-a=zu]'); if (z) z.click(); });

    // Suche: „Android“ hört über das gewählte Mikrofon
    await p.click('[data-a=suche-mikro]'); await p.waitForTimeout(200);
    soll(await p.evaluate(() => window.__start.length === 1 && window.__start[0].mikrofon === 7), `${name}: Suche – Android bekommt das gewählte Mikrofon (${await p.evaluate(() => JSON.stringify(window.__start))})`);
    await p.click('[data-a=suche-mikro]'); await p.waitForTimeout(100);

    // Co-Pilot › Einstellungen nennt Weg und Mikrofon
    await p.evaluate(() => A.ki()); await p.waitForSelector('#cp-mikro', { timeout: 15000 });
    await p.click('[data-c=t-einst]');
    await p.waitForSelector('[data-cp-sprache]', { timeout: 4000 }).catch(() => {});
    const zeile = await p.evaluate(() => (document.querySelector('[data-cp-sprache]') || {}).textContent || '');
    soll(/Android · Hub Mikro/.test(zeile), `${name}: Co-Pilot – Zeile nennt Weg und Mikrofon (${JSON.stringify(zeile)})`);
    await p.evaluate(() => { const z = document.querySelector('[data-c=zu]'); if (z) z.click(); });

    // Mikrofon nicht verbunden: Meldung, kein stilles Ersetzen
    await p.evaluate(() => { localStorage.setItem('__weg', '1'); window.__start = []; });
    await p.click('[data-a=suche-mikro]'); await p.waitForTimeout(250);
    soll(await p.evaluate(() => window.__start.length === 0), name + ': nicht verbunden – Android startet nicht mit einem anderen Mikrofon');
    soll(/nicht verbunden: Hub Mikro/.test(await p.evaluate(() => document.getElementById('toast').textContent)), name + ': nicht verbunden – Meldung nennt das Mikrofon');
    soll(!(await p.$('[data-a=suche-mikro].an')), name + ': nicht verbunden – Mikrofon wieder aus');
    soll(!fehler.length, name + ': keine Seitenfehler ' + JSON.stringify(fehler));
    await ctx.close();
  }
  // Ohne Android-App (Browser): keine Mikrofon-Zeile, nichts geladen
  { const ctx = await b.newContext(); const p = await ctx.newPage();
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, (r) => r.abort());
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.suche');
    await p.evaluate(() => A.sprache()); await p.waitForSelector('#pa-sr [data-sr=weg]', { timeout: 15000 }).catch(() => {});
    soll(!(await p.$('#pa-sr #pb-input-language-settings')) && !(await p.evaluate(() => !!window.PBMicrophone)), 'browser: keine Mikrofon-Zeile (Browser folgt seiner eigenen Wahl)');
    await ctx.close(); }
  await b.close();
  console.log(`Mikrofon wählen: ${gruen} grün, ${rot.length} rot`); rot.forEach((r) => console.log('  ROT: ' + r));
  process.exit(rot.length ? 1 : 0);
})();
