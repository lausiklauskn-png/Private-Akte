// Start der Web-Fassung (0.9.71): die Startseite springt beim Laden nicht, sprache.js kommt nur einmal, das Zeichen im Kopf ist klein, der Kalender-Rahmen
// startet erst nach dem ersten Bild. Erfundene Unterlagen. Aufruf wie die übrigen Proben (BASIS).
// Gegenproben: GEGEN=1 ohne die Stile „Start ohne Sprung“, 2 Kalender-Rahmen ohne Fassungsnummern, 3 Glocke sofort, 4 großes Zeichen,
// 5 Glocke ohne die Frist für den Hintergrund → je rot.
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const BASIS = process.env.BASIS || 'http://localhost:8765/', GEGEN = process.env.GEGEN || ''; const lies = d => fs.readFileSync(path.join(__dirname, '..', d), 'utf8');
let gut = 0, schlecht = 0; const soll = (ok, t) => { ok ? gut++ : schlecht++; console.log(`${ok ? '✓' : '✗ ROT'} ${t}`); };
const ersetzt = (alt, neu, was) => { if (alt === neu) throw new Error(`Gegenprobe greift nicht: ${was}`); return neu; };
(async () => {
  const b = await chromium.launch(); const FASSUNG = lies('android/app/build.gradle').match(/versionName "([^"]+)"/)[1];
  const neu = async (w, h) => { const c = await b.newContext({ viewport:{ width:w, height:h }, isMobile:w < 700, hasTouch:w < 700, locale:'de-DE', serviceWorkers:'block' });
    if (GEGEN === '1') { const a = lies('app.css'), n = ersetzt(a, a.replace(/\/\* -+ Start ohne Sprung \(0\.9\.71\)[\s\S]*$/, ''), 'app.css'); await c.route('**/app.css*', r => r.fulfill({ contentType:'text/css', body:n })); }
    if (GEGEN === '2') { const a = lies('rahmen/kalender/index.html'), n = ersetzt(a, a.replace(/\?v=[\d.]+/g, ''), 'kalender/index.html'); await c.route('**/rahmen/kalender/index.html*', r => r.fulfill({ contentType:'text/html', body:n })); }
    if (GEGEN === '3') { const a = lies('app.js'), n = ersetzt(a, a.replace('nachDemBild(glockeStarten)', 'glockeStarten()'), 'app.js'); await c.route('**/app.js*', r => r.fulfill({ contentType:'text/javascript', body:n })); }
    if (GEGEN === '5') { const a = lies('app.js'), n = ersetzt(a, a.replace('tun(); }; setTimeout(los, 3000);', 'tun(); };'), 'app.js'); await c.route('**/app.js*', r => r.fulfill({ contentType:'text/javascript', body:n })); }
    if (GEGEN === '4') { const a = lies('index.html'), n = ersetzt(a, a.replace('logo-basic-120.webp', 'logo-basic-rund.png'), 'index.html'); await c.route(u => u.pathname === new URL(BASIS).pathname, r => r.fulfill({ contentType:'text/html', body:n })); }
    // Langsames Netz: der Tresor (die größte Datei) kommt erst, wenn die leere Seite schon zu sehen ist.
    await c.route('**/tresor.js*', async r => { await new Promise(f => setTimeout(f, 900)); await r.continue(); });
    await c.addInitScript(() => { if (window !== top) return; window.__v = []; window.__bilder = 0; const n = e => e ? (e.id ? '#' + e.id : (e.className || e.nodeName)) : '?';
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) __v.push([+e.value.toFixed(4), e.sources.map(q => n(q.node)).join(' ')]); }).observe({ type:'layout-shift', buffered:true });
      document.addEventListener('DOMContentLoaded', () => { new MutationObserver(() => { if (!window.__bereit && document.querySelector('#echt')?.dataset.bereit === '1') { window.__bereit = 1; const z = () => { __bilder++; requestAnimationFrame(z); }; requestAnimationFrame(z); }
        if (document.getElementById('glocke') && window.__beiGlocke === undefined) window.__beiGlocke = window.__bereit ? __bilder : -1; }).observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:['data-bereit'] }); }); });
    return c; };
  const bereit = p => p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:60000, polling:100 });
  const sprung = p => p.evaluate(() => ({ summe:+__v.reduce((a, x) => a + x[0], 0).toFixed(3), wer:__v.map(x => x.join(' ')).join(' | ') }));
  const kopf = p => p.evaluate(() => Math.round(document.getElementById('kopf').getBoundingClientRect().height));
  for (const [w, h, wo] of [[412, 823, 'Handy'], [360, 640, 'kleines Handy'], [820, 1180, 'Tablet'], [1280, 800, 'PC']]) {
    const c = await neu(w, h), p = await c.newPage(), geholt = []; p.on('request', r => geholt.push(r.url()));
    await p.goto(BASIS, { waitUntil:'commit' }); await p.waitForSelector('#kopf'); await p.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length); const vorher = await kopf(p), leer = await p.evaluate(() => !document.getElementById('main').childElementCount);
    await bereit(p); await p.waitForTimeout(600); const nachher = await kopf(p), s = await sprung(p);
    soll(leer && vorher === nachher, `${wo} ${w}: der Kopf ist vor dem Laden so hoch wie danach (${vorher} → ${nachher} px)`);
    soll(s.summe < 0.1, `${wo} ${w}, leere Akte: kaum Verschiebung (${s.summe}${s.summe >= 0.1 ? ' · ' + s.wer : ''}, Ziel unter 0,1)`);
    if (w === 412) {
      await p.waitForSelector('#glocke', { state:'attached', timeout:8000 }); const bilder = await p.evaluate(() => window.__beiGlocke); soll(bilder >= 1, `Kalender-Rahmen startet erst, wenn die Startseite gezeichnet ist (${bilder} Bilder davor)`);
      await p.waitForFunction(() => document.getElementById('glocke').contentWindow.PASprache, null, { timeout:15000 }); await p.waitForTimeout(300);
      const sp = [...new Set(geholt.filter(u => /\/sprache\.js(\?|$)/.test(u)))]; soll(sp.length === 1 && sp[0].endsWith('?v=' + FASSUNG), `sprache.js unter genau einer Adresse (${sp.map(u => u.split('/').pop()).join(', ')})`);
      const kal = geholt.filter(u => /\/rahmen\/kalender/.test(u)), ohne = kal.filter(u => !u.includes('v=' + FASSUNG)); soll(kal.length >= 5 && !ohne.length, `alle ${kal.length} Dateien des Kalender-Rahmens tragen die Fassung${ohne.length ? ' – ohne: ' + ohne.map(u => u.split('/').pop()).join(', ') : ''}`);
      const l = await p.evaluate(async () => { const i = document.querySelector('#kopf .logo'); return { breit:i.naturalWidth, zu:i.getBoundingClientRect().width, kb:(await (await fetch(i.currentSrc)).blob()).size / 1024 }; }); soll(l.breit >= l.zu * 2 && l.breit <= 130 && l.kb < 5, `Zeichen im Kopf passend groß (${l.breit} px für ${Math.round(l.zu)} px, ${l.kb.toFixed(1)} KB)`);
      soll(!geholt.some(u => /logo-(basic|pro)-rund\.png/.test(u)), 'das große Zeichen wird beim Start nicht geladen');
    }
    if (w === 412 || w === 1280) { // gefüllte Akte, Abschnitte offen – wie ein Gerät im Alltag
      await p.evaluate(async () => { const T = window.PrivateAkteTresor; for (let i = 0; i < 14; i++) await T.ablegen(new File([`Erfundene Rechnung ${i} der Beispielwerke, 12,${10 + i} EUR`], `Beispiel-${i}.txt`, { type:'text/plain' }), { bereich:i % 2 ? 'Finanzen & Konten' : 'Sonstiges', datum:null, titel:`Beispiel ${i}`, notiz:null, text:`Erfundene Rechnung ${i}` }); localStorage.setItem('pa_klapp', JSON.stringify({ echt:1, faellig:1 })); });
      await p.goto(BASIS); await bereit(p); await p.waitForTimeout(900); const v = await sprung(p), n = await p.evaluate(async () => (await window.PrivateAkteTresor.liste()).length);
      soll(n === 14 && v.summe < 0.1, `${wo} ${w}, ${n} Unterlagen: kaum Verschiebung (${v.summe}${v.summe >= 0.1 ? ' · ' + v.wer : ''})`); }
    await c.close(); }
  { // Hintergrund: der Browser zeichnet nicht (kein requestAnimationFrame) – die Glocke muss trotzdem starten, sonst erinnert nichts.
    const c = await neu(412, 823), p = await c.newPage(); await p.addInitScript(() => { if (window === top) { window.requestAnimationFrame = () => 0; window.requestIdleCallback = () => 0; } }); await p.goto(BASIS); await bereit(p); const da = await p.waitForFunction(() => !!document.getElementById('glocke'), null, { timeout:6000, polling:100 }).then(() => true, () => false); soll(da, 'im Hintergrund geöffnet: die Glocke startet auch ohne Bild'); await c.close(); }
  { // Selbst eingerichtete Leiste: der freigehaltene Platz bleibt nicht stehen.
    const c = await neu(412, 823), p = await c.newPage(); await p.addInitScript(() => localStorage.setItem('pa_leiste_v1', JSON.stringify({ reihe:[], rechts:[] }))); await p.goto(BASIS); await bereit(p); const h = await p.evaluate(() => [document.getElementById('werkleiste').childElementCount, document.getElementById('werkleiste').getBoundingClientRect().height]); soll(h[0] ? h[1] > 30 : h[1] < 20, `eigene Leiste: Höhe nach ihrem Inhalt (${h[0]} Knöpfe, ${Math.round(h[1])} px)`); await c.close(); }
  await b.close(); console.log(`${gut} grün, ${schlecht} rot`); process.exit(schlecht ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
