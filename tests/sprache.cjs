// Probe der Spracherkennung (sprache.js, Nachtsitzung 01.12.2026). Vorher im Repo-Ordner: python3 -m http.server 8765 ; dann
// node tests/sprache.cjs. Gestellt: die Erkennung des Browsers (beide Namen, Chromium hat ein eigenes SpeechRecognition), zwei Dateien
// der Stufe „Klein“ im Vorrat (damit „Auf dem Gerät“ wählbar ist), getUserMedia scheitert (Whisper kann nicht aufnehmen → Rückfall
// auf Google). Ein echtes Whisper läuft hier nicht (kein Netz zu Hugging Face). Gegenprobe: GEGEN=1 nimmt eine Kopie von sprache.js
// ohne Rückfall und ohne Zwang aufs System im Testfeld – dann müssen genau diese Wächter rot werden.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const gegen = process.env.GEGEN === '1';
  let quelle = fs.readFileSync(path.join(__dirname, '..', 'sprache.js'), 'utf8');
  if (gegen) quelle = quelle.replace("if (e && e.error === 'geraet' && Original) { rueckfall = true; return; }", '').replace("zwang = 'system'; zeichne();", 'zeichne();');
  if (gegen) quelle = quelle.replace('ende(true); }, ERKENNT_GRENZE())', '}, ERKENNT_GRENZE())');
  // Hängendes Whisper (Klaus 02.12.: „Modell erkennt … 485 s“): der Kern wird so gestellt, dass er nach „erkennt“ nie zurückkehrt,
  // sobald window.__haengt gesetzt ist; sonst der echte Weg.
  const kern = fs.readFileSync(path.join(__dirname, '..', 'vendor', 'sprachkern', 'spracherkennung.mjs'), 'utf8')
    .replace('export function geraetErkennung(', 'function geraetErkennungEcht(') + `
export function geraetErkennung(o) { if (!window.__haengt) return geraetErkennungEcht(o);
  return class { constructor() { this.lang = 'de-DE'; } start() { o.beiPhase('hoert'); setTimeout(() => o.beiPhase('erkennt'), 50); } stop() {} abort() {} }; }`;
  for (const [name, w, h] of [['handy', 360, 780], ['pc', 1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    if (gegen) await ctx.route('**/sprache.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: quelle }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co/, (r) => r.abort());
    await ctx.route('**/vendor/sprachkern/spracherkennung.mjs*', (r) => r.fulfill({ contentType: 'text/javascript', body: kern }));
    await ctx.addInitScript(() => {
      window.__gehoert = [];
      class Gestellt { constructor() { this.lang = 'de-DE'; this.continuous = false; this.interimResults = false; }
        start() { window.__gehoert.push(this.lang); setTimeout(() => { this.onstart && this.onstart(); this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'Rechnung vom Zahnarzt' }], { isFinal: true, length: 1 })] }); setTimeout(() => this.onend && this.onend(), 30); }, 30); }
        stop() { setTimeout(() => this.onend && this.onend(), 10); } abort() { this.stop(); } }
      window.SpeechRecognition = Gestellt; window.webkitSpeechRecognition = Gestellt;
      if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { throw Object.assign(new Error('gestellt'), { name: 'AbortError' }); };
      window.confirm = () => true;
    });
    const p = await ctx.newPage(); const fehler = [];
    p.on('pageerror', (e) => fehler.push(e.message));
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.werk');
    // Zwei große Dateien der Stufe Klein in den Vorrat legen (stufeDa prüft nur, ob sie da sind).
    await p.evaluate(async () => { const c = await caches.open('transformers-cache');
      for (const d of ['onnx/encoder_model_int8.onnx', 'onnx/decoder_model_merged_int8.onnx']) await c.put(`https://huggingface.co/onnx-community/whisper-base/resolve/x/${d}`, new Response('x')); });
    const K = await p.evaluate(async () => { const SE = await import('/vendor/sprachkern/spracherkennung.mjs'); const S = SE.STUFEN.klein;
      const c = await caches.open('transformers-cache'); for (const d of Object.keys(S.dateien)) await c.put(`https://huggingface.co/${S.modell}/resolve/${S.revision}/${d}`, new Response('x'.repeat(10)));
      return Object.keys(S.dateien).length; });
    soll(K >= 1, name + ': Stufe Klein gestellt');
    // ⋯ › Spracherkennung (am PC liegt der Knopf im Kopf)
    if (await p.locator('[data-a=mehr]').isVisible()) { await p.click('.seitenleiste-griff'); await p.click('.seitenleiste-knoepfe [data-a=sprache]'); } else await p.click('#kopfknoepfe [data-a=sprache]');
    await p.waitForSelector('#pa-sr [data-sr-stufe=klein]');
    soll(await p.locator('#pa-sr [data-sr=weg][data-weg=system]').innerText() === 'Google', name + ': Wahl Google ab Werk sichtbar');
    soll(await p.locator('#pa-sr [data-sr=weg][data-weg=system]').getAttribute('aria-checked') === 'true', name + ': Google ab Werk gewählt');
    soll(!(await p.locator('#pa-sr [data-sr-info]').evaluate((e) => e.open)), name + ': Erklärung hinter ⓘ, anfangs zu');
    soll((await p.locator('#pa-sr [data-sr-stufe]').count()) === 3, name + ': drei Stufen');
    soll(/empfohlen/.test(await p.locator('#pa-sr [data-sr-stufe=mittel]').innerText()), name + ': Mittel „empfohlen“');
    soll(/geladen/.test(await p.locator('#pa-sr [data-sr-stufe=klein] small').innerText()), name + ': Klein als geladen erkannt');
    soll(await p.locator('#pa-sr [data-sr-geraet]').count() === 1, name + ': „Dieses Gerät“ mit Speicher-Urteil');
    soll(await p.locator('#pa-sr [data-sr=ablage]').count() === 0, name + ': im Browser keine Ablage-Wahl (nur APK)');
    soll(await p.locator('#pa-sr [data-sr=weg][data-weg=android], #pa-sr [data-sr=test-los][data-weg=android]').count() === 0, name + ': im Browser keine Wahl „Android“ (nur APK)');
    soll(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ': kein Querlaufen');
    // Kontrast der kleinen grauen Schrift auf dem Fenster
    const k = await p.evaluate(() => { const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x = x / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const a = lum(getComputedStyle(document.querySelector('#pa-sr small')).color), h = lum(getComputedStyle(document.querySelector('.fenster')).backgroundColor); return (Math.max(a, h) + 0.05) / (Math.min(a, h) + 0.05); });
    soll(k >= 4.5, name + ': Kontrast kleine Schrift ' + k.toFixed(1));
    // Testfeld: Google über den Weg des Diktats
    await p.click('#pa-sr [data-sr-test] summary');
    await p.click('#pa-sr [data-sr=weg][data-weg=geraet]');
    soll(JSON.parse(await p.evaluate(() => localStorage.getItem('pb_sprache_v1'))).weg === 'geraet', name + ': „Auf dem Gerät“ gemerkt (Schlüssel wie Private Brain)');
    await p.click('#pa-sr [data-sr=test-los][data-weg=system]');
    await p.waitForFunction(() => document.querySelector('#pa-sr [data-sr=test-fertig]') || document.querySelector('#pa-sr [data-sr-karte=system]'));
    if (await p.locator('#pa-sr [data-sr=test-fertig]').count()) await p.click('#pa-sr [data-sr=test-fertig]');
    await p.waitForSelector('#pa-sr [data-sr-karte=system]', { timeout: 5000 }).catch(() => {});
    const karte = await p.locator('#pa-sr [data-sr-karte=system]').innerText().catch(() => '');
    soll(/Rechnung vom Zahnarzt/.test(karte) && /Trefferquote/.test(karte) && /Dauer/.test(karte), name + ': Testfeld Google auch bei Wahl „Auf dem Gerät“ über das Diktat (Karte mit Dauer und Trefferquote)');
    soll(await p.evaluate(() => !window.PASprache.hoert()), name + ': nach dem Test hört nichts mehr');
    await p.click('.fenster [data-a=zu]');
    // Weiche: bei Wahl „Auf dem Gerät“ nimmt das Mikrofon der Suche Whisper; kann Whisper nicht aufnehmen, hört wieder Google
    await p.waitForFunction(() => window.PASprache.geraet(), null, { timeout: 8000 }).catch(() => {});
    soll(await p.evaluate(() => window.PASprache.geraet() && new window.SpeechRecognition().oneShot === true), name + ': Weiche wählt Whisper (Einmal-Erkennung)');
    await p.evaluate(() => { window.__gehoert = []; });
    await p.click('[data-a=suche-mikro]');
    await p.waitForFunction(() => /Zahnarzt/.test(document.querySelector('.suche input[name=q]').value), null, { timeout: 8000 }).catch(() => {});
    soll(/Zahnarzt/.test(await p.inputValue('.suche input[name=q]')), name + ': Whisper scheitert → Google hört (fail-soft), Text im Suchfeld');
    soll(await p.locator('.pa-denkt').count() === 0, name + ': keine drehenden Punkte mehr, wenn nichts läuft');
    // Hängt die Erkennung, endet die Anzeige nach der Zeitgrenze, und Google hört (Grenze für die Probe 3 s statt 2 min)
    await p.evaluate(() => { window.__haengt = true; localStorage.setItem('pa_sr_grenze_ms', '3000'); window.__gehoert = []; });
    await p.fill('.suche input[name=q]', '');
    await p.waitForFunction(() => window.PASprache.geraet() && !window.PASprache.hoert(), null, { timeout: 8000 }).catch(() => {});
    await p.click('[data-a=suche-mikro]');
    const sah = await p.waitForFunction(() => /erkennt/.test((document.querySelector('.pa-denkt') || {}).textContent || ''), null, { timeout: 10000 }).then(() => true, () => false);
    soll(sah, name + ': hängendes Whisper zeigt „Modell erkennt …“');
    await p.waitForFunction(() => /Zahnarzt/.test(document.querySelector('.suche input[name=q]').value), null, { timeout: 6000 }).catch(() => {});
    soll(/Zahnarzt/.test(await p.inputValue('.suche input[name=q]')) && await p.locator('.pa-denkt').count() === 0,
      name + ': nach der Zeitgrenze keine zählende Anzeige mehr, Google hört (Text im Suchfeld)');
    await p.evaluate(() => { window.__haengt = false; localStorage.removeItem('pa_sr_grenze_ms'); });
    // Zurück auf Google: die Weiche reicht an die vorhandene Erkennung durch
    await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('pb_sprache_v1')); e.weg = 'system'; localStorage.setItem('pb_sprache_v1', JSON.stringify(e)); });
    soll(await p.evaluate(() => !window.PASprache.geraet() && new window.SpeechRecognition().oneShot === false), name + ': bei Google die vorhandene Erkennung');
    soll(fehler.length === 0, name + ': keine Fehler in der Seite ' + fehler.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await b.close();
  console.log(`Spracherkennung: ${gruen} grün · ${rot.length} ROT${rot.length ? '\n  ✗ ' + rot.join('\n  ✗ ') : ''}`);
  process.exit(rot.length ? 1 : 0);
})();
