// Probe „⟳ am Kalender“ (Abgleich mit der Familienakte 2.28.107, Fund 8): der Knopf des Klons hängt an einem Weg, den in der Familienakte die
// Startseite setzt – in der Akte setzt ihn die Kalender-Seite (src/kalender-seite.tsx). Ohne Kalender-Verbindung sagt er das, statt stumm zu bleiben.
// Vorher: python3 -m http.server 8765; dann node tests/kalender-aktualisieren.cjs. Gegenprobe GEGEN=1: Kalender-Bau ohne den Anschluss → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  if (GEGEN === '1') { let js = fs.readFileSync(path.join(__dirname, '..', 'rahmen', 'kalender', 'kalender.js'), 'utf8');
    const re = /(\(\)=>\{)(if\(\w+\|\|!\w+\.handle\)return;let \w+=\w+\.handle;return \w+\(async)/g; if ((js.match(re) || []).length !== 1) throw new Error('Gegenprobe greift nicht');
    js = js.replace(re, '$1return;$2'); await ctx.route('**/rahmen/kalender/kalender.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  const meldungen = []; await p.exposeFunction('__meldung', (t) => meldungen.push(t));
  await p.addInitScript(() => { const alt = window.parent; Object.defineProperty(window, 'parent', { get: () => ({ postMessage: (m) => { if (m && m.typ === 'pa-kalender-meldung') window.__meldung(m.text); } }) }); void alt; });
  await p.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rahmen/kalender/index.html')); await p.waitForSelector('[data-mein-kalender] [data-mk-neu]');
  const k = p.locator('[data-aktualisieren]').first();
  soll(await k.count() === 1, '⟳ am Kalender ist da');
  if (await k.count()) { await k.click(); await p.waitForTimeout(800); }
  soll(meldungen.some(t => /Kein Kalender verbunden/.test(t)), `⟳ antwortet (${meldungen.join(' | ') || 'stumm'})`);
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`Kalender ⟳: ${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
