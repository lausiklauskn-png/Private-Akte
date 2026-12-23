// Probe „Pro-Tresor holen“ (Abgleich mit der Familienakte 2.28.107, Fund 7): zurück in der App sieht die Akte leise im Pro-Tresor nach;
// ein Tipp auf „Aus dem Pro-Tresor holen“ während eines Laufs bekommt eine Antwort. PaTresor gestellt. Vorher: python3 -m http.server 8765.
// Gegenprobe GEGEN=1: app.js ohne beides → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  if (GEGEN === '1') { const a = "if (fragen) toast('Holt gerade aus dem Pro-Tresor …');", c = "tresorEingangHolen(false); });\n"; if (!js.includes(a) || !js.includes("Date.now() - (tresorEing.zuletzt || 0) < 60000) return; " + c)) throw new Error('Gegenprobe greift nicht');
    js = js.replace(a, '').replace("Date.now() - (tresorEing.zuletzt || 0) < 60000) return; " + c, "Date.now() - (tresorEing.zuletzt || 0) < 60000) return; });\n"); }
  const ctx = await b.newContext({ viewport: { width: 1000, height: 800 } });
  if (GEGEN) await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: js }));
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  await p.evaluate(() => { window.__n = 0; window.__los = null;
    window.Capacitor = { isNativePlatform: () => true, Plugins: { PaTresor: { zustand: async () => ({ status: 'offen' }),
      eingang: async () => { window.__n++; if (window.__halt) await new Promise(r => { window.__los = r; }); return { items: [] }; } } } };
    tresorEing.zuletzt = 0; });
  // 1. zurück in die App → nachsehen
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await p.waitForFunction(() => window.__n >= 1, null, { timeout: 3000 }).catch(() => {});
  soll(await p.evaluate(() => window.__n >= 1), 'zurück in der App: im Pro-Tresor nachgesehen');
  // 2. gleich noch einmal → nicht schon wieder (höchstens jede Minute)
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(300);
  soll(await p.evaluate(() => window.__n === 1), 'nicht öfter als jede Minute');
  // 3. Tipp während eines Laufs → Antwort
  await p.evaluate(() => { window.__halt = true; tresorEingangHolen(true); }); await p.waitForFunction(() => !!window.__los, null, { timeout: 3000 }).catch(() => {});
  await p.evaluate(() => { document.getElementById('toast').textContent = ''; tresorEingangHolen(true); });
  soll(await p.evaluate(() => /Holt gerade aus dem Pro-Tresor/.test(document.getElementById('toast').textContent)), 'Tipp während des Laufs: „Holt gerade …“');
  await p.evaluate(() => { window.__halt = false; window.__los && window.__los(); });
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`Pro-Tresor holen: ${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
