// Probe „Kalender im Hintergrund, nur ein Fenster gleicht ab“ (Abgleich FA #9, Klaus 09.12.2026; Familienakte 2.28.107 Fund 8).
// Gerätekalender gestellt (Capacitor-Plugin FamilienakteKalender in jedem Fenster, Zähler im obersten Fenster). Geprüft:
//  (1) Kalender zu → die unsichtbare Glocke holt den Termin trotzdem;
//  (2) Glocke und offener Kalender zugleich → nie zwei Abgleiche gleichzeitig, der Termin liegt genau einmal im Register;
//  (3) der offene Kalender übernimmt (er holt selbst).
// Vorher: python3 -m http.server 8765; dann node tests/kalender-fuehrer.cjs.
// Gegenprobe GEGEN=1: Kalender-Bau ohne Führer-Wahl (jedes Fenster gleicht ab) → rot; GEGEN=2: Stand vor #9 (Glocke holt nie) → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  if (GEGEN) { let js = fs.readFileSync(path.join(__dirname, '..', 'rahmen', 'kalender', 'kalender.js'), 'utf8');
    const i = js.indexOf('BroadcastChannel("pa-kalender-abgleich")'); if (i < 0) throw new Error('Gegenprobe greift nicht');
    const re = /if\(!(\w+)\)\{(\w+)\(!(\w+)\);return\}/; const rest = js.slice(i); if (!re.test(rest)) throw new Error('Gegenprobe greift nicht (Muster)');
    // GEGEN=1: jedes Fenster führt, ohne Sperre; GEGEN=2: nur der offene Kalender führt (Stand vor #9)
    js = js.slice(0, i) + rest.replace(re, GEGEN === '1' ? '{$2(!0);return}' : '{$2(!$3);return}');
    await ctx.route('**/rahmen/kalender/kalender.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  await ctx.addInitScript(() => {
    const top = window.top; if (window === top) { window.__lauf = { jetzt: 0, max: 0, lesen: 0, von: [] }; }
    const morgen = new Date(); morgen.setDate(morgen.getDate() + 1); morgen.setHours(10, 0, 0, 0);
    const plugin = { zustand: async () => ({ erlaubt: true }), erlauben: async () => ({ erlaubt: true }), kalender: async () => ({ kalender: [{ id: 'k1', name: 'Probe' }] }),
      lesen: async () => { const l = top.__lauf; l.jetzt++; l.lesen++; l.max = Math.max(l.max, l.jetzt); l.von.push(/nur=glocke/.test(location.search) ? 'glocke' : window === top ? 'akte' : 'kalender');
        await new Promise(r => setTimeout(r, 400)); l.jetzt--; return { termine: [{ eintragId: 'g1', titel: 'Zahnarzt Probe', beginn: morgen.getTime(), ende: morgen.getTime() + 3600000 }] }; },
      schreiben: async () => ({ eintragId: 'neu' }), entfernen: async () => ({}) };
    if (window !== top) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { FamilienakteKalender: plugin } };
    try { localStorage.setItem('familienakte-kalender-v1', JSON.stringify({ anbieter: 'geraet', kalenderId: 'k1', kalenderName: 'Probe', erinnerungen: [], einlesen: { an: true, kalender: [{ id: 'k1', name: 'Probe' }], staende: {} } })); } catch {}
  });
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  const zahl = () => p.evaluate(async () => (await window.PrivateAkteTresor.kalender.termine()).termine.filter(t => /Zahnarzt Probe/.test(t.titel || t.title || '')).length);
  // (1) nur die Glocke läuft
  await p.waitForFunction(() => window.__lauf.lesen >= 1, null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(1500);
  soll(await p.evaluate(() => window.__lauf.von.includes('glocke')), `Kalender zu: die Glocke holt (${await p.evaluate(() => window.__lauf.von.join(','))})`);
  soll(await zahl() === 1, `Termin aus dem Gerätekalender liegt einmal im Register (${await zahl()})`);
  // (2) Kalender öffnen, während die Glocke läuft; danach mehrmals „zurück in die App“
  await p.evaluate(() => { window.__lauf.von = []; fRahmen('kalender'); });
  await p.waitForTimeout(4000);
  for (let i = 0; i < 3; i++) { await p.evaluate(() => { for (const f of [window, ...[...document.querySelectorAll('iframe')].map(x => x.contentWindow)]) try { f.document.dispatchEvent(new Event('visibilitychange')); } catch {} }); await p.waitForTimeout(800); }
  const l = await p.evaluate(() => window.__lauf);
  soll(l.max === 1, `nie zwei Abgleiche zugleich (höchstens ${l.max} gleichzeitig)`);
  soll(await zahl() === 1, `Termin weiter genau einmal (${await zahl()})`);
  // (3) der offene Kalender führt: er holt selbst
  soll(l.von.includes('kalender'), `der offene Kalender holt selbst (${l.von.join(',')})`);
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`Kalender-Führer: ${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
