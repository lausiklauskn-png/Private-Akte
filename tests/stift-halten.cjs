// Probe „Eingetipptes im Stift bleibt“ (Runde 2.28.125, Fund der Probe akte-0926): zeichnet die Akte die Liste im Hintergrund neu (spätes Laden),
// während der Stift einer Unterlage offen ist, bleiben eingetippte Art, Absender und Haken stehen. Erfundene Unterlage.
// GEGEN=1: app.js ohne das Merken → rot. Vorher: python3 -m http.server 8765; dann node tests/stift-halten.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  if (GEGEN === '1') { let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'); const a = "for (const [id, felder] of offen) {"; if (!js.includes(a)) throw new Error('Gegenprobe greift nicht'); js = js.replace(a, "for (const [id, felder] of []) {"); await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  const p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  const id = await p.evaluate(async () => { const t = window.PrivateAkteTresor; const d = await t.ablegen(new File(['Erfundener Brief'], 'Stift-Probe.txt', { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: null, notiz: null, text: '' }); await echtLaden(); s.ansicht = 'eingang'; mainZeigen(); return d.id || d; });
  await p.waitForSelector(`[data-reihe="${id}"] [data-a=echt-stift]`);
  await p.click(`[data-reihe="${id}"] [data-a=echt-stift]`);
  const f = `[data-form=zuordnen][data-id="${id}"]`;
  await p.fill(`${f} [name=art]`, 'Probe-Bescheinigung');
  const abs = await p.$(`${f} [name=absender]`); if (abs) await abs.fill('Muster Probe GmbH');
  await p.focus(`${f} [name=art]`);
  await p.evaluate(() => mainZeigen()); // Neuzeichnen wie nach einem späten Laden
  const nach = await p.evaluate(sel => ({ art: document.querySelector(`${sel} [name=art]`)?.value, abs: document.querySelector(`${sel} [name=absender]`)?.value ?? null, fokus: document.activeElement?.name || '' }), f);
  soll(nach.art === 'Probe-Bescheinigung', `eingetippte Art bleibt nach dem Neuzeichnen („${nach.art}“)`);
  soll(!abs || nach.abs === 'Muster Probe GmbH', `eingetippter Absender bleibt („${nach.abs}“)`);
  soll(nach.fokus === 'art', `die Eingabe behält den Fokus (${nach.fokus})`);
  await p.click(`${f} button[type=submit]`);
  // erst warten, bis der Stift zu ist und die Meldung steht (der Speicherweg ist dann durch), dann einmal lesen – kein Abfragen während des Schreibens
  await p.waitForFunction(sel => !document.querySelector(sel) && /Eingeordnet/.test(document.getElementById('toast')?.textContent || ''), f, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const notiz = await p.evaluate(async i => (await window.PrivateAkteTresor.liste()).find(d => d.id === i)?.notes || '', id);
  // seit 0.9.54 schreibt der Stift die Art wie die Familienakte als „Dokumentart:“ (dokumenteFelderSetzen des Klons)
  soll(/(Dokument)?[Aa]rt: Probe-Bescheinigung/.test(notiz), `gespeichert wird, was eingetippt war (${JSON.stringify(notiz.slice(0, 60))})`);
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
