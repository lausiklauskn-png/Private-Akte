// Probe: Spracheingabe „Android“ ohne Fenster in der Hülle (Klaus 02.12.2026, Muster Familienbüro, wie Private Brain Pro).
// Vorher im Repo-Ordner: python3 -m http.server 8765 ; dann node tests/android-diktat.cjs.
// Gestellt: die Android-App (Capacitor nativ, Plattform android) mit dem Plugin AndroidDiktat – es meldet erst einen laufenden Teil,
// dann einen fertigen Abschnitt und hört weiter, bis stop() kommt; dazu Androids Sprachfenster (ProSpeech über den Klebstoff, hier als
// SpeechRecognition mit oneShot). pb-android-diktat.js kommt im Paket unter klone/privat-brain-pro/ an die Wurzel (prepare-web von Private
// Brain Pro); hier wird diese Adresse aus dem Klon bedient (native/pb-android-diktat.js, byte-gleich).
// Gegenprobe GEGEN=1: die Weiche nimmt „Android“ nie (this._android = false) – dann müssen die Wächter rot werden.
// Gegenprobe GEGEN=2: app.js ohne sprech.startet – dann startet der zweite Tipp aufs Suchmikrofon neu, statt zu beenden (rot).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let quelle = fs.readFileSync(path.join(__dirname, '..', 'sprache.js'), 'utf8');
  if (process.env.GEGEN === '1') quelle = quelle.replace('this._android = android(); this._h = null;', 'this._android = false; this._h = null;');
  let app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  if (process.env.GEGEN === '2') app = app.replace('&& !sprech.startet ', '');
  const pb = fs.readFileSync(path.join(__dirname, '..', 'klone', 'privat-brain-pro', 'native', 'pb-android-diktat.js'), 'utf8');
  const stellen = () => {
    window.__google = 0; window.__android = []; window.__stopp = 0;
    class G { constructor() { this.lang = 'de-DE'; } start() { window.__google++; setTimeout(() => { this.onstart && this.onstart();
      this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'Google hat gehört' }], { isFinal: true })] });
      this.onend && this.onend(); }, 30); } stop() { setTimeout(() => this.onend && this.onend(), 5); } abort() { this.stop(); } }
    G.prototype.oneShot = true; window.SpeechRecognition = G; window.webkitSpeechRecognition = G;
    const hoerer = {};
    const sende = (n, d) => (hoerer[n] || []).forEach((f) => f(d));
    const AndroidDiktat = {
      addListener(n, f) { (hoerer[n] = hoerer[n] || []).push(f); return Promise.resolve({ remove() { hoerer[n] = (hoerer[n] || []).filter((x) => x !== f); } }); },
      start(o) { window.__android.push(o.language);
        if (localStorage.getItem('__nichtDa')) return Promise.reject(Object.assign(new Error('weg'), { code: 'DIKTAT_UNAVAILABLE' }));
        setTimeout(() => sende('teil', { text: 'Rechnung vom', fertig: false }), 30);
        setTimeout(() => sende('teil', { text: 'Rechnung vom Zahnarzt', fertig: true }), 80);
        return Promise.resolve(); },
      stop() { window.__stopp++; setTimeout(() => sende('ende', {}), 10); return Promise.resolve(); },
      mikrofone() { return Promise.resolve({ mikrofone: [] }); },
    };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { AndroidDiktat } };
  };
  for (const [name, w, h] of [['handy', 390, 800], ['pc', 1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route('**/sprache.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: quelle }));
    await ctx.route('**/klone/privat-brain-pro/pb-android-diktat.js', (r) => r.fulfill({ contentType: 'text/javascript', body: pb }));
    await ctx.route('**/app.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: app }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, (r) => r.abort());
    await ctx.addInitScript(stellen);
    const p = await ctx.newPage(); const fehler = [];
    p.on('pageerror', (e) => fehler.push(e.message));
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.suche');
    await p.waitForFunction(() => !!window.PBAndroidDiktat, null, { timeout: 5000 }).catch(() => {});
    soll(await p.evaluate(() => !!window.PBAndroidDiktat), name + ': pb-android-diktat.js aus dem Klon geladen');
    soll(await p.evaluate(() => window.PASprache.stand().weg === 'android' && localStorage.getItem('pb_sprache_v1') === null), name + ': ab Werk „Android“ in der App (nichts gemerkt)');
    soll(await p.evaluate(() => new window.SpeechRecognition().oneShot === false), name + ': Weiche hört mit „Android“ fortlaufend (kein Einmal-Fenster)');

    // Suche: erster Tipp hört ohne Fenster, Teil steht schon im Feld, zweiter Tipp beendet
    await p.click('[data-a=suche-mikro]');
    await p.waitForFunction(() => /Zahnarzt/.test(document.querySelector('.suche input[name=q]').value), null, { timeout: 4000 }).catch(() => {});
    soll(/Rechnung vom Zahnarzt/.test(await p.inputValue('.suche input[name=q]')), name + ': Suche – Android schreibt ins Feld');
    soll(await p.evaluate(() => window.__google === 0 && window.__android[0] === 'de-DE'), name + ': Suche – Android hört (de-DE), nicht das Sprachfenster');
    soll(await p.evaluate(() => window.__stopp === 0) && !!(await p.$('[data-a=suche-mikro].an')), name + ': Suche – hört nach dem Abschnitt weiter (Pausen erlaubt)');
    await p.click('[data-a=suche-mikro]');
    await p.waitForTimeout(150);
    soll(await p.evaluate(() => window.__stopp >= 1), name + ': Suche – zweiter Tipp beendet Android');
    soll(!(await p.$('[data-a=suche-mikro].an')), name + ': Suche – Mikrofon aus');

    // Co-Pilot: derselbe Weg
    await p.evaluate(() => { window.__android = []; window.__stopp = 0; });
    await p.evaluate(() => A.ki()); await p.waitForSelector('#cp-mikro', { timeout: 15000 });
    await p.fill('#cp-feld', 'Bitte');
    await p.click('#cp-mikro');
    const wert = await p.waitForFunction(() => /Zahnarzt/.test(document.getElementById('cp-feld').value) && document.getElementById('cp-feld').value, null, { timeout: 4000 }).then((x) => x.jsonValue()).catch(() => '');
    soll(/^Bitte Rechnung vom Zahnarzt/.test(wert), `${name}: Co-Pilot – Android schreibt hinter das Getippte (${JSON.stringify(wert)})`);
    soll(await p.evaluate(() => window.__google === 0 && window.__android.length === 1), name + ': Co-Pilot – kein Sprachfenster');
    await p.click('#cp-mikro'); await p.waitForTimeout(150);
    soll(await p.evaluate(() => window.__stopp >= 1) && !(await p.$('#cp-mikro.an')), name + ': Co-Pilot – zweiter Tipp beendet');
    await p.evaluate(() => { const z = document.querySelector('[data-c=zu]'); if (z) z.click(); });

    // Einstellung: Android als dritte Wahl, Testfeld mit „Android“
    await p.evaluate(() => A.sprache());
    await p.waitForSelector('#pa-sr [data-sr=weg]');
    soll(await p.locator('#pa-sr [data-sr=weg][data-weg=android]').getAttribute('aria-checked') === 'true', name + ': Einstellung – „Android“ gewählt');
    soll(await p.locator('#pa-sr [data-sr=weg][data-weg=system]').getAttribute('aria-checked') === 'false', name + ': Einstellung – Google nicht gewählt');
    await p.click('#pa-sr [data-sr-test] summary');
    await p.click('#pa-sr [data-sr=test-los][data-weg=android]');
    await p.waitForSelector('#pa-sr [data-sr=test-fertig]'); await p.waitForTimeout(150);
    await p.click('#pa-sr [data-sr=test-fertig]');
    await p.waitForSelector('#pa-sr [data-sr-karte=android]', { timeout: 3000 }).catch(() => {});
    const karte = await p.locator('#pa-sr [data-sr-karte=android]').innerText().catch(() => '');
    soll(/Rechnung vom Zahnarzt/.test(karte) && /Trefferquote/.test(karte) && /Diese Erkennung nehmen/.test(karte), name + ': Testfeld – Karte „Android“ mit Text, Trefferquote, „Diese Erkennung nehmen“');
    soll(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ': kein Querlaufen');
    await p.click('#pa-sr [data-sr=weg][data-weg=system]');
    soll(JSON.parse(await p.evaluate(() => localStorage.getItem('pb_sprache_v1'))).weg === 'system', name + ': Wahl Google gemerkt (Schlüssel wie Private Brain)');
    await p.click('.fenster [data-a=zu]');
    await p.evaluate(() => { window.__android = []; });
    await p.click('[data-a=suche-mikro]');
    await p.waitForFunction(() => /Google/.test(document.querySelector('.suche input[name=q]').value), null, { timeout: 4000 }).catch(() => {});
    soll(await p.evaluate(() => window.__google >= 1 && window.__android.length === 0), name + ': bei Wahl Google hört das Sprachfenster, nicht Android');

    // fail-soft: Android hier nicht da → das Sprachfenster hört
    await p.evaluate(() => { localStorage.setItem('pb_sprache_v1', JSON.stringify({ weg: 'android', stufe: 'mittel', jeSprache: {} })); localStorage.setItem('__nichtDa', '1'); window.__google = 0; window.__android = []; });
    await p.fill('.suche input[name=q]', '');
    await p.click('[data-a=suche-mikro]');
    await p.waitForFunction(() => /Google/.test(document.querySelector('.suche input[name=q]').value), null, { timeout: 4000 }).catch(() => {});
    soll(await p.evaluate(() => window.__android.length === 1 && window.__google >= 1), name + ': Android nicht da → Sprachfenster hört (fail-soft)');
    soll(!fehler.length, name + ': keine Fehler (' + fehler.join(' | ') + ')');
    await ctx.close();
  }
  // Kalender im Rahmen: dieselbe Weiche (rahmen/kalender lädt ../../sprache.js)
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
    await ctx.route('**/sprache.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: quelle }));
    await ctx.route('**/klone/privat-brain-pro/pb-android-diktat.js', (r) => r.fulfill({ contentType: 'text/javascript', body: pb }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co/, (r) => r.abort());
    await ctx.addInitScript(stellen);
    const p = await ctx.newPage();
    await p.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rahmen/kalender/index.html'));
    await p.waitForFunction(() => !!window.PBAndroidDiktat && !!window.PASprache, null, { timeout: 8000 }).catch(() => {});
    soll(await p.evaluate(() => !!window.PBAndroidDiktat && new window.SpeechRecognition().oneShot === false), 'kalender: Weiche nimmt „Android“ auch in den Notizen');
    await ctx.close();
  }
  await b.close();
  console.log(`${gruen} grün, ${rot.length} ROT`); for (const r of rot) console.log('  ROT', r);
  process.exit(rot.length ? 1 : 0);
})();
