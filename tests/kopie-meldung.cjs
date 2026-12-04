// Probe 0.9.36 (Familienakte 2.28.101 nachgezogen): (A) ging das Auto-Backup nicht, steht EINE Meldung mit dem Ort und dem Knopf
// „Ordner neu wählen“; der Knopf öffnet die Wahl eines neuen Orts. In „Tresor & Sicherung“ steht dann „Anderen Ort wählen …“, die Pille
// „Auto-Backup“ ist rot. (B) Kalender verbinden: Google und Microsoft ohne „Internet für die App ist aus“ (PBNetwork der Hülle).
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/kopie-meldung.cjs.
// Gegenproben: GEGEN=1 kopieAuto wie bis 0.9.35 (Fehler still verschluckt) → rot; GEGEN=2 Kalenderseite ohne PBNetwork → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 1200, height: 860 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|googleapis|microsoftonline/, r => r.abort());
  if (GEGEN === '1') { let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
    const a = js.match(/function kopieAuto\(\)\{.*\n/); if (!a) throw new Error('Gegenprobe greift nicht');
    js = js.replace(a[0], "function kopieAuto(){ if (T() && T().kopie) T().kopie.sichern(`Private Akte ${FASSUNG}`, true).catch(() => {}); }\n");
    await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  if (GEGEN === '2') { const h = fs.readFileSync(path.join(__dirname, '..', 'rahmen/kalender/index.html'), 'utf8').replace(/<script>\n\(function\(\)\{ if \(window\.PBNetwork\)[\s\S]*?<\/script>\n/, '');
    await ctx.route('**/rahmen/kalender/index.html*', r => r.fulfill({ contentType: 'text/html', body: h })); }
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });

  // A: Auto-Backup scheitert (Ort nicht erreichbar)
  await p.evaluate(async () => { const k = window.PrivateAkteTresor.kopie; window.__alt = { s: k.sichern, l: k.lesen, k: k.kann };
    k.kann = () => true;
    k.lesen = async () => ({ name: 'USB-Stick', letzte: { ok: false, grund: 'nicht erreichbar', zeit: new Date().toISOString() }, letzteGelungen: null, geraet: null });
    k.sichern = async () => ({ zweit: { ok: false, entfernt: 0, grund: 'nicht erreichbar', nichtErreichbar: true }, geraet: { ok: true, entfernt: 0 } });
    kopieAuto(); await new Promise(r => setTimeout(r, 600)); });
  const m = p.locator('#kopie-meldung');
  soll(await m.count() === 1, 'Meldung erscheint, wenn das Auto-Backup nicht ging');
  const mt = await m.count() ? await m.innerText() : '';
  soll(mt.includes('USB-Stick') && mt.includes('nicht erreichbar'), `Meldung nennt Ort und Grund („${mt.replace(/\s+/g, ' ')}“)`);
  soll(await p.locator('#kopie-meldung [data-meldung-knopf]').count() === 1, 'Meldung hat den Knopf „Ordner neu wählen“');
  await p.waitForTimeout(6000);
  soll(await m.count() === 1, 'Meldung bleibt stehen (verschwindet nicht wie ein Hinweis)');
  if (await p.locator('#kopie-meldung [data-meldung-knopf]').count()) {
    await p.click('#kopie-meldung [data-meldung-knopf]');
    soll(await p.locator('#fensterort form[data-form=kopie]').count() === 1 && (await p.locator('#fensterort h2').first().innerText()).includes('Anderen Ort wählen'), 'Knopf öffnet die Wahl eines neuen Orts (Passwort, dann Ort)');
    soll(await m.count() === 0, 'Meldung weg nach dem Tipp');
  } else { soll(false, 'Knopf öffnet die Wahl eines neuen Orts'); soll(false, 'Meldung weg nach dem Tipp'); }
  await p.evaluate(async () => { await kopieLaden(); fSicherung(); });
  soll(await p.locator('#fensterort [data-kopie-anderer]').count() === 1, 'Tresor & Sicherung: „Anderen Ort wählen …“ an der Kopie');
  const pille = await p.evaluate(() => { const x = einrSchritte().find(e => e.id === 'kopie'); return x ? x.st + ' ' + x.a : ''; });
  soll(pille === 'rot einr-kopie', `Pille „Auto-Backup“ rot, wenn das letzte Backup nicht ging (${pille})`);
  // gelingt es, ist keine Meldung da
  await p.evaluate(async () => { const k = window.PrivateAkteTresor.kopie; k.sichern = async () => ({ zweit: { ok: true, entfernt: 0 }, geraet: { ok: true, entfernt: 0 } }); kopieAuto(); await new Promise(r => setTimeout(r, 400)); });
  soll(await m.count() === 0, 'gelungenes Auto-Backup: keine Meldung');

  // B: Kalender verbinden
  const k = await ctx.newPage(); k.on('pageerror', e => fehler.push('Kalender: ' + e.message));
  await k.goto('http://localhost:8765/rahmen/kalender/index.html'); await k.waitForSelector('[data-pa-kasten-knopf=verbinden]', { timeout: 20000 }); await k.locator('[data-pa-kasten-knopf=verbinden]').click(); await k.locator('[data-kalender-aufklapper]').first().click();
  await k.waitForSelector('[data-kalender-karte] option[data-anbieter]', { timeout: 20000, state: 'attached' });
  const opt = await k.evaluate(() => [...document.querySelectorAll('[data-kalender-karte] option[data-anbieter]')].map(o => ({ a: o.dataset.anbieter, t: o.textContent, aus: o.disabled })));
  const g = opt.find(o => o.a === 'google'), ms = opt.find(o => o.a === 'microsoft');
  soll(g && !/Internet/.test(g.t) && !g.aus, `Google ohne „Internet für die App ist aus“ (${g && g.t})`);
  soll(ms && !/Internet/.test(ms.t) && !ms.aus, `Microsoft ohne „Internet für die App ist aus“ (${ms && ms.t})`);
  const netz = await k.evaluate(() => window.PBNetwork && { r: window.PBNetwork.ready, o: window.PBNetwork.offline });
  soll(netz && netz.r === true && netz.o === false, 'PBNetwork der Hülle: bereit, Netz an');
  await k.context().setOffline(true); await k.waitForTimeout(300);
  soll(await k.evaluate(() => window.PBNetwork && window.PBNetwork.offline === true), 'ohne Netz meldet PBNetwork „offline“');
  await k.context().setOffline(false);
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
