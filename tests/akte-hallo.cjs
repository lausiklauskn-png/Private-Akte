// Probe 0.9.37: „In die Akte“ aus Private Brain Pro im Rahmen (Protokoll 1, dort docs/ARBEITSTISCH.md). Private Brain ist hier gestellt.
// akte-bereit → akte-hallo (Name, Bereiche, Orte) → akte-ablegen (Datei mit Bereich, Mail-Herkunft) → akte-abgelegt; die Unterlage liegt im
// genannten Bereich, im Steckbrief „Mail öffnen ›“ öffnet Private Brain mit dem Rückweg. Fremde Fenster und andere Rahmen bekommen nichts.
// Vorher: python3 -m http.server 8765; dann node tests/akte-hallo.cjs. Gegenprobe GEGEN=1: app.js ohne die Annahme → rot; GEGEN=2: ohne „akte-zurueck“ → rot;
// GEGEN=3: Rückweg nur auf dem Gerät (vor dem Abgleich 08.12.2026) → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
const BRAIN = `<!doctype html><meta charset="utf-8"><title>PB gestellt</title><script>
window.bekommen = [];
addEventListener('message', e => { if (e.origin === location.origin && e.source === parent) window.bekommen.push(e.data); });
parent.postMessage({typ:'akte-bereit', app:'private-brain', protokoll:1}, location.origin);
window.senden = (m) => parent.postMessage(m, location.origin);
</script>`;
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 1200, height: 860 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  await ctx.route('**/Privat-Brain-Pro/**', r => r.fulfill({ contentType: 'text/html', body: BRAIN }));
  if (GEGEN === '1') { let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'); const a = "if (d.typ === 'akte-bereit') {", c = "if (d.typ === 'akte-ablegen') {";
    if (!js.includes(a) || !js.includes(c)) throw new Error('Gegenprobe greift nicht'); js = js.replace(a, "if (d.typ === 'nie-1') {").replace(c, "if (d.typ === 'nie-2') {");
    await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  if (GEGEN === '2') { let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'); const a = "if (d.typ === 'akte-zurueck') { rahmenZu(); return; }";
    if (!js.includes(a)) throw new Error('Gegenprobe greift nicht'); js = js.replace(a, '');
    await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  if (GEGEN === '3') { let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'); const a = " if (id && h) await T().mailHerkunft.setzen(id, h).catch(() => 0);";
    if (!js.includes(a)) throw new Error('Gegenprobe greift nicht'); js = js.replace(a, '');
    await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  await p.evaluate(() => { window.Capacitor = { isNativePlatform: () => true, Plugins: { PaTresor: { orte: async () => ({ orte: ['content://tresor/eins', 'content://backup/zwei', 'kein-ort'] }), zustand: async () => ({ status: 'getrennt' }), eingang: async () => ({ items: [] }) } } }; fRahmen('brain'); });
  const f = () => p.frames().find(x => /Privat-Brain-Pro/.test(x.url()));
  await p.waitForFunction(() => !!document.querySelector('#rahmen'));
  for (let i = 0; i < 40 && !f(); i++) await p.waitForTimeout(100);
  const brain = f(); await p.waitForTimeout(600);
  const hallo = (await brain.evaluate(() => window.bekommen)).find(m => m.typ === 'akte-hallo');
  soll(!!hallo && hallo.akte === 'private-akte' && hallo.name === 'Private Akte', 'akte-hallo kommt auf akte-bereit (akte, name)');
  soll(!!hallo && Array.isArray(hallo.bereiche) && hallo.bereiche.includes('Gesundheit & Pflege') && hallo.bereiche.includes('Sonstiges'), 'akte-hallo nennt die Bereiche der Akte');
  soll(!!hallo && JSON.stringify(hallo.orte) === JSON.stringify(['content://tresor/eins', 'content://backup/zwei']), `akte-hallo nennt die Ordnerfreigaben der Akte (${hallo && JSON.stringify(hallo.orte)})`);
  // ablegen: Mail-Anhang mit Bereich in anderer Schreibweise, dazu eine Datei ohne Bereich
  await brain.evaluate(() => { const rueck = location.origin + '/Privat-Brain-Pro/#pb-mail=' + encodeURIComponent(JSON.stringify({ konto: 'k', uid: 7 }));
    window.senden({ typ: 'akte-ablegen', id: 'a1', quelle: 'private-brain', dateien: [
      { datei: new File(['Befund Probe Arbeitstisch ' + Math.random()], 'Befund-Arbeitstisch.txt', { type: 'text/plain' }), bereich: 'Gesundheit und Pflege', titel: 'Befund Arbeitstisch', datum: '2026-11-30', absender: 'Praxis Beispiel', text: 'Blutbild unauffällig', notiz: '', herkunft: { art: 'mail', konto: 'k', ordner: 'INBOX', uid: 7, von: 'praxis@example.org', betreff: 'Ihr Befund', rueckweg: rueck } },
      { datei: new File(['Ohne Bereich ' + Math.random()], 'Ohne-Bereich-Arbeitstisch.txt', { type: 'text/plain' }), bereich: '', titel: '', datum: null, absender: '', text: '', notiz: '', herkunft: null } ] }); });
  await brain.waitForFunction(() => window.bekommen.some(m => m.typ === 'akte-abgelegt'), null, { timeout: 15000 }).catch(() => {});
  const ab = (await brain.evaluate(() => window.bekommen)).find(m => m.typ === 'akte-abgelegt');
  soll(!!ab && ab.id === 'a1' && ab.ok === true && /2 Dateien liegen/.test(ab.text || ''), `akte-abgelegt mit ok und Text (${ab && ab.text})`);
  const lage = await p.evaluate(async () => { await echtLaden(); const l = echt.liste || []; const a = l.find(d => d.originalName === 'Befund-Arbeitstisch.txt'), o = l.find(d => d.originalName === 'Ohne-Bereich-Arbeitstisch.txt');
    return { a: a && { b: a.category, d: a.documentDate, n: a.notes, id: a.id, t: echtTitel(a) }, o: o && o.category, h: a && herkunftLesen()[a.id] }; });
  soll(lage.a && lage.a.b === 'Gesundheit & Pflege', `Unterlage liegt im Bereich der Akte, andere Schreibweise = derselbe (${lage.a && lage.a.b})`);
  soll(lage.a && lage.a.d === '2026-11-30' && /Absender: Praxis Beispiel/.test(lage.a.n || '') && /Aus Private Brain/.test(lage.a.n || ''), `Datum, Absender und Herkunft stehen an der Unterlage (${lage.a && lage.a.n})`);
  soll(lage.o === 'Sonstiges', `ohne Bereich → Sonstiges (${lage.o})`);
  soll(typeof lage.h === 'string' && lage.h.startsWith('#pb-mail='), 'Rückweg zur Mail ist gemerkt');
  // Steckbrief: „Mail öffnen ›“
  if (lage.a) {
    await p.evaluate(() => rahmenZu()); await p.waitForTimeout(300);
    const html = await p.evaluate(id => echtSteckbrief((echt.liste || []).find(d => d.id === id)), lage.a.id);
    soll(/data-a="echt-mail"/.test(html), 'Steckbrief zeigt „Mail öffnen ›“');
    await p.evaluate(id => { const e = document.createElement('button'); e.dataset.id = id; A['echt-mail'](e); }, lage.a.id); await p.waitForTimeout(500);
    const src = await p.evaluate(() => { const r = document.querySelector('#rahmen'); return r ? r.src : ''; });
    soll(/Privat-Brain-Pro\/#pb-mail=/.test(src), `„Mail öffnen ›“ öffnet Private Brain mit dem Rückweg (${src.slice(-60)})`);
    const html2 = await p.evaluate(() => echtSteckbrief((echt.liste || []).find(d => d.originalName === 'Ohne-Bereich-Arbeitstisch.txt')));
    soll(!/data-a="echt-mail"/.test(html2), 'ohne Mail-Herkunft kein „Mail öffnen ›“');
    // Abgleich Familienakte 2.28.106: der Rückweg steht im Register (reist mit dem Backup) – auch ohne den Merker auf dem Gerät.
    const reg = await p.evaluate(async id => { const d = (await window.PrivateAkteTresor.liste()).find(x => x.id === id); localStorage.removeItem('pa_herkunft_v1'); await echtLaden();
      return { m: d && d.mailHerkunft, html: echtSteckbrief((echt.liste || []).find(x => x.id === id)) }; }, lage.a.id);
    soll(reg.m && reg.m.konto === 'k' && reg.m.ordner === 'INBOX' && reg.m.uid === '7', `Rückweg zur Mail steht im Register (${JSON.stringify(reg.m)})`);
    soll(/data-a="echt-mail"/.test(reg.html), '„Mail öffnen ›“ bleibt ohne den Merker auf dem Gerät');
  } else { soll(false, 'Steckbrief zeigt „Mail öffnen ›“'); soll(false, '„Mail öffnen ›“ öffnet Private Brain'); soll(false, 'ohne Mail-Herkunft kein Knopf'); }
  // anderer Rahmen (Kalender) bekommt kein akte-hallo
  await p.evaluate(() => { rahmenZu(); fRahmen('kalender'); }); await p.waitForTimeout(1500);
  const kal = p.frames().find(x => /rahmen\/kalender/.test(x.url()));
  const fremd = kal ? await kal.evaluate(() => new Promise(res => { let da = false; addEventListener('message', e => { if ((e.data || {}).typ === 'akte-hallo') da = true; }); parent.postMessage({ typ: 'akte-bereit' }, location.origin); setTimeout(() => res(da), 700); })) : true;
  soll(fremd === false, 'ein anderer Rahmen (Kalender) bekommt kein akte-hallo');
  // „akte-zurueck“ (Private Brain Pro 1.0.74, „‹“ auf der obersten Ebene des Postfachs): nur aus dem Rahmen „brain“ schließt es den Rahmen
  if (kal) await kal.evaluate(() => parent.postMessage({ typ: 'akte-zurueck' }, location.origin)); await p.waitForTimeout(400);
  soll(await p.evaluate(() => !!document.querySelector('#rahmen') && rahmen.was === 'kalender'), 'akte-zurueck aus einem anderen Rahmen (Kalender) schließt nichts');
  await p.evaluate(() => { rahmenZu(); fRahmen('brain'); }); let b2 = null; for (let i = 0; i < 40 && !b2; i++) { b2 = f(); await p.waitForTimeout(100); }
  if (b2) { await p.waitForTimeout(300); await b2.evaluate(() => window.senden({ typ: 'akte-zurueck' })); await p.waitForTimeout(400); }
  soll(await p.evaluate(() => !document.querySelector('#rahmen') && !rahmen.was), 'akte-zurueck aus Private Brain schließt den Rahmen (zurück in die Akte)');
  // Mit dem echten Klon (Private Brain Pro 1.0.71, assets/akte.js): die Seite im Rahmen der App bekommt akte-hallo und kennt Name und Bereiche.
  { const c2 = await b.newContext({ viewport: { width: 1200, height: 860 } }); await c2.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
    await c2.addInitScript(() => { if (window === window.top) window.PA_PRO = true; });
    const q = await c2.newPage(); await q.goto(process.env.BASIS || 'http://localhost:8765/'); await q.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
    await q.evaluate(() => fRahmen('brain')); let fr = null; for (let i = 0; i < 60 && !fr; i++) { fr = q.frames().find(x => /klone\/privat-brain-pro\/index\.html/.test(x.url())); await q.waitForTimeout(100); }
    const echtKlon = fr ? await fr.waitForFunction(() => document.documentElement.dataset.pbAkte === 'private-akte' && window.PBAkte, null, { timeout: 15000 }).then(() => fr.evaluate(() => ({ name: window.PBAkte.name(), n: window.PBAkte.bereiche().length, imRahmen: window.PBAkte.imRahmen() }))).catch(e => ({ fehler: String(e).slice(0, 120) })) : { fehler: 'kein Rahmen' };
    soll(echtKlon.name === 'Private Akte' && echtKlon.n > 5 && echtKlon.imRahmen, `echter Klon im Rahmen: Private Brain heißt die Akte „Private Akte“ und kennt ihre Bereiche (${JSON.stringify(echtKlon)})`);
    await c2.close(); }
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
