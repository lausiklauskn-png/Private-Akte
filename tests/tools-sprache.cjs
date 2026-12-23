// Probe P14 (Plan 02.12.2026): Spracheingabe in jedem Tool der Privaten Akte mit „Android“ ohne Fenster.
// Gestellt: die Android-App – Plugin AndroidDiktat (pb-android-diktat.js aus dem Klon Private Brain Pro) und die Marke des Klebstoffs der
// Familienakte (FamilienakteDiktat), dazu Androids Sprachfenster als SpeechRecognition (darf NICHT hören). Geprüft je Tool: das Mikrofon
// schreibt das Gehörte ins Feld und gehört hat Android, nicht das Sprachfenster.
// Vorher: python3 -m http.server 8765 ; dann node tests/tools-sprache.cjs. Gegenprobe GEGEN=1: Weiche nimmt „Android“ nie → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let quelle = fs.readFileSync(path.join(__dirname, '..', 'sprache.js'), 'utf8');
  if (process.env.GEGEN === '1') quelle = quelle.replace('this._android = android(); this._h = null;', 'this._android = false; this._h = null;');
  const pb = fs.readFileSync(path.join(__dirname, '..', 'klone', 'privat-brain-pro', 'native', 'pb-android-diktat.js'), 'utf8');
  const stellen = () => {
    window.__google = 0; window.__android = 0;
    class G { constructor() { this.lang = 'de-DE'; } start() { window.__google++; setTimeout(() => { this.onstart && this.onstart();
      this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'Sprachfenster' }], { isFinal: true })] }); this.onend && this.onend(); }, 30); }
      stop() { setTimeout(() => this.onend && this.onend(), 5); } abort() { this.stop(); } }
    G.prototype.oneShot = true; window.SpeechRecognition = G; window.webkitSpeechRecognition = G;
    window.FamilienakteDiktat = { offlineFaehig: true, art: 'android-sprachfenster' };
    const hoerer = {}; const sende = (n, d) => (hoerer[n] || []).forEach((f) => f(d));
    const AndroidDiktat = {
      addListener(n, f) { (hoerer[n] = hoerer[n] || []).push(f); return Promise.resolve({ remove() { hoerer[n] = (hoerer[n] || []).filter((x) => x !== f); } }); },
      start() { window.__android++; setTimeout(() => sende('teil', { text: 'Rechnung Zahnarzt', fertig: true }), 40); setTimeout(() => sende('ende', {}), 120); return Promise.resolve(); },
      stop() { setTimeout(() => sende('ende', {}), 10); return Promise.resolve(); },
      mikrofone() { return Promise.resolve({ mikrofone: [] }); },
    };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { AndroidDiktat } };
  };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
  await ctx.route('**/sprache.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: quelle }));
  await ctx.route('**/klone/privat-brain-pro/pb-android-diktat.js', (r) => r.fulfill({ contentType: 'text/javascript', body: pb }));
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, (r) => r.abort());
  await ctx.addInitScript(stellen);
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', (e) => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.suche');
  await p.waitForFunction(() => !!window.PBAndroidDiktat && window.SpeechRecognition !== window.webkitSpeechRecognition || window.PASprache, null, { timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(500);
  const zaehler = () => p.evaluate(() => ({ a: window.__android, g: window.__google }));
  const zuruecksetzen = () => p.evaluate(() => { window.__android = 0; window.__google = 0; });
  // Suche (Startseite)
  await p.click('[data-a=suche-mikro]'); await p.waitForTimeout(400);
  { const z = await zaehler(); soll(/Rechnung Zahnarzt/.test(await p.inputValue('.suche input[name=q]')) && z.a >= 1 && z.g === 0, `Suche: Android hört (${JSON.stringify(z)})`); }
  await p.evaluate(() => { const k = document.querySelector('[data-a=suche-mikro].an'); if (k) k.click(); }); await p.waitForTimeout(200);
  // Workflow PDF im Rahmen: Suche der Bibliothek
  await zuruecksetzen(); await p.evaluate(() => fRahmen('wfpdf')); const wf = p.frameLocator('#rahmen');
  let wert = '';
  try { await wf.locator('#bibMic').waitFor({ timeout: 40000 }); await p.waitForFunction(() => { const r = document.getElementById('rahmen'); return r.contentDocument?.readyState === 'complete' && r.contentWindow.__wfpdf; }, null, { timeout: 40000 }); /* der Knopf steht schon im HTML, bevor das Programm darauf hört */ await wf.locator('#bibMic').click({ force: true });
    await p.waitForFunction(() => document.getElementById('rahmen').contentDocument?.getElementById('bibSuche')?.value, null, { timeout: 6000 });
    wert = await wf.locator('#bibSuche').inputValue(); } catch (e) { wert = 'Fehler: ' + String(e.message).split('\n')[0]; }
  { const fz = await (await p.$('#rahmen')).contentFrame().then(f => f.evaluate(() => ({ a: window.__android, g: window.__google }))).catch(() => ({ a: 0, g: 0 })); const z0 = await zaehler(); const z = { a: z0.a + fz.a, g: z0.g + fz.g, oben: z0, rahmen: fz }; soll(/Rechnung Zahnarzt/.test(wert) && z.a >= 1 && z.g === 0, `Workflow PDF im Rahmen: Android hört (${JSON.stringify(wert)} ${JSON.stringify(z)})`); }
  await p.evaluate(() => rahmenZu());
  // Datei-Organizer im Rahmen: „Finden“
  await zuruecksetzen(); await p.evaluate(() => fRahmen('organizer'));
  wert = '';
  try { const fr = await (await p.waitForSelector('#rahmen')).contentFrame();
    await fr.waitForSelector('input[type=file][multiple]:not([webkitdirectory])', { state: 'attached', timeout: 40000 });
    await fr.setInputFiles('input[type=file][multiple]:not([webkitdirectory])', { name: 'Brief.txt', mimeType: 'text/plain', buffer: Buffer.from('Stadtwerke Beispielstadt GmbH\nRechnung Strom.') });
    await fr.waitForTimeout(1500); await fr.evaluate(() => { location.hash = '#finden'; });
    await fr.waitForSelector('[data-diktat]', { timeout: 30000 }); await fr.click('[data-diktat]', { force: true });
    await fr.waitForFunction(() => document.querySelector('[data-suche]')?.value, null, { timeout: 6000 }); wert = await fr.evaluate(() => document.querySelector('[data-suche]').value);
  } catch (e) { wert = 'Fehler: ' + String(e.message).split('\n')[0]; }
  { const z = await zaehler(); soll(/Rechnung Zahnarzt/.test(wert) && z.a >= 1 && z.g === 0, `Datei-Organizer im Rahmen: Android hört (${JSON.stringify(wert)} ${JSON.stringify(z)})`); }
  await p.evaluate(() => rahmenZu());
  // Kalender im Rahmen: Mikrofon im Fenster „Erinnerung“ (eigene Weiche im Rahmen, eigenes Plugin wie in der App über capacitor-rahmen)
  await p.evaluate(() => fRahmen('kalender', 'notiz=1')); wert = '';
  let zk = null;
  try { const kal = await (await p.waitForSelector('#rahmen')).contentFrame();
    await kal.waitForSelector('[data-notiz-fenster] .dictation-button', { timeout: 40000 }); await kal.evaluate(() => { window.__android = 0; window.__google = 0; });
    await kal.click('[data-notiz-fenster] .dictation-button'); await kal.waitForFunction(() => /Zahnarzt/.test(document.querySelector('[data-notiz-eingabe]')?.value || ''), null, { timeout: 6000 });
    wert = await kal.evaluate(() => document.querySelector('[data-notiz-eingabe]').value); zk = await kal.evaluate(() => ({ a: window.__android, g: window.__google }));
  } catch (e) { wert = 'Fehler: ' + String(e.message).split('\n')[0]; }
  soll(/Rechnung Zahnarzt/.test(wert) && zk && zk.a >= 1 && zk.g === 0, `Kalender/Notiz im Rahmen: Android hört (${JSON.stringify(wert)} ${JSON.stringify(zk)})`);
  await p.evaluate(() => rahmenZu());
  // Co-Pilot
  await p.evaluate(() => A.ki()); await p.waitForSelector('#cp-mikro', { timeout: 15000 }); await zuruecksetzen();
  await p.click('#cp-mikro'); await p.waitForTimeout(400);
  { const z = await zaehler(); soll(/Rechnung Zahnarzt/.test(await p.inputValue('#cp-feld')) && z.a >= 1 && z.g === 0, `Co-Pilot: Android hört (${JSON.stringify(z)})`); }
  soll(!fehler.length, 'keine Seitenfehler ' + JSON.stringify(fehler.slice(0, 3)));
  await b.close();
  console.log(`Spracheingabe je Tool: ${gruen} grün, ${rot.length} rot`); rot.forEach((r) => console.log('  ROT: ' + r));
  process.exit(rot.length ? 1 : 0);
})();
