// Probe 0.9.36 (Familienakte 2.28.101 nachgezogen): (A) ging das Auto-Backup nicht, steht EINE Meldung mit dem Ort und dem Knopf
// „Ordner neu wählen“; der Knopf öffnet die Wahl eines neuen Orts. In „Tresor & Sicherung“ steht dann „Anderen Ort wählen …“, die Pille
// „Auto-Backup“ ist rot. (B) Kalender verbinden: Google und Microsoft ohne „Internet für die App ist aus“ (PBNetwork der Hülle).
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/kopie-meldung.cjs.
// 0.9.37: eine Karte, Ampel (nicht eingesteckt = Hinweis), „Beheben“. Gegenproben: GEGEN=1 ohne Ampel des Klons und ohne Sprung → rot; GEGEN=2 Kalenderseite ohne PBNetwork → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 1200, height: 860 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|googleapis|microsoftonline/, r => r.abort());
  if (GEGEN === '1') { let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
    const a = "const k = sich.kopie; if (T() && T().kopie && T().kopie.ampel) { try { return T().kopie.ampel(k); } catch { /* unten */ } }"; if (!js.includes(a)) throw new Error('Gegenprobe greift nicht');
    js = js.replace(a, 'const k = sich.kopie;').replace("fSicherung(true); },", "fSicherung(); },"); // Stand 0.9.36: jede Störung rot, kein Sprung auf den nächsten Klick
    await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  if (GEGEN === '2') { const h = fs.readFileSync(path.join(__dirname, '..', 'rahmen/kalender/index.html'), 'utf8').replace(/<script>\n\(function\(\)\{ if \(window\.PBNetwork\)[\s\S]*?<\/script>\n/, '');
    await ctx.route('**/rahmen/kalender/index.html*', r => r.fulfill({ contentType: 'text/html', body: h })); }
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });

  // A1: Speicher nur nicht eingesteckt → ruhiger Hinweis auf der Karte, keine rote Meldung, Pille nicht rot
  const stell = (letzte, zweit, gelungen) => p.evaluate(async ([letzte, zweit, gelungen]) => { const k = window.PrivateAkteTresor.kopie; k.kann = () => true;
    k.lesen = async () => ({ name: 'USB-Stick', letzte, letzteGelungen: gelungen, geraet: null, angelegt: new Date(Date.now() - 2 * 864e5).toISOString() });
    k.sichern = async () => ({ zweit, geraet: { ok: true, entfernt: 0 } }); sichernZeigen(true).catch(() => {}); await new Promise(r => setTimeout(r, 600)); }, [letzte, zweit, gelungen]);
  const jetzt = new Date().toISOString(), gestern = { ok: true, zeit: new Date(Date.now() - 864e5).toISOString(), ordner: 'x', fingerabdruck: 'f' };
  await stell({ ok: false, grund: 'nicht erreichbar', zeit: jetzt, ordner: '', fingerabdruck: 'f', nichtErreichbar: true }, { ok: false, entfernt: 0, grund: 'nicht erreichbar', nichtErreichbar: true }, gestern);
  const m = p.locator('#kopie-meldung');
  soll(await m.count() === 0, 'Speicher nicht eingesteckt: keine rote Meldung');
  await p.evaluate(async () => { await kopieLaden(); fSicherung(); });
  const a1 = await p.evaluate(() => ({ stufe: document.querySelector('[data-sich-karte]')?.dataset.stufe, satz: document.querySelector('[data-sich-ampel]')?.textContent, pille: einrSchritte().find(e => e.id === 'kopie').st, backup: einrSchritte().find(e => e.id === 'backup').st }));
  soll(a1.stufe === 'hinweis' && /nicht eingesteckt/.test(a1.satz || ''), `Karte zeigt den ruhigen Hinweis (${a1.stufe}: ${a1.satz})`);
  soll(a1.pille === 'gruen' && a1.backup === 'gruen', `Pillen nicht rot, solange nur der Speicher fehlt (${a1.pille}/${a1.backup})`);
  // A2: Sicherung gelingt nicht → EINE rote Meldung mit „Beheben“, die auf den nächsten Klick führt
  await p.evaluate(() => zu());
  await stell({ ok: false, grund: 'nicht unverändert zurückgelesen', zeit: jetzt, ordner: '', fingerabdruck: 'f' }, { ok: false, entfernt: 0, grund: 'nicht unverändert zurückgelesen' }, gestern);
  soll(await m.count() === 1, 'Meldung erscheint, wenn die Sicherung nicht gelang');
  const mt = await m.count() ? await m.innerText() : '';
  soll(mt.includes('USB-Stick') && mt.includes('nicht unverändert zurückgelesen'), `Meldung nennt Speicher und Grund („${mt.replace(/\s+/g, ' ')}“)`);
  soll(await p.locator('#kopie-meldung [data-meldung-knopf]').count() === 1 && /Beheben/.test(mt), 'Meldung hat den Knopf „Beheben“');
  await p.waitForTimeout(6000);
  soll(await m.count() === 1, 'Meldung bleibt stehen (verschwindet nicht wie ein Hinweis)');
  const pille = await p.evaluate(() => { const x = einrSchritte().find(e => e.id === 'kopie'), y = einrSchritte().find(e => e.id === 'backup'); return x.st + ' ' + x.a + ' ' + y.a; });
  soll(pille === 'rot einr-kopie einr-kopie', `Pillen „Auto-Backup“ und „Backup“ springen zur Karte, Auto-Backup rot (${pille})`);
  if (await p.locator('#kopie-meldung [data-meldung-knopf]').count()) {
    await p.click('#kopie-meldung [data-meldung-knopf]'); await p.waitForSelector('.tresorfenster [data-sich-karte]', { timeout: 5000 }).catch(() => {});
    const b1 = await p.evaluate(() => { const b = document.querySelector('#fensterort [data-beheben]'); return { da: !!b, was: b && b.textContent, satz: document.querySelector('[data-beheben-satz]')?.textContent, stufe: document.querySelector('[data-sich-karte]')?.dataset.stufe, n: document.querySelectorAll('#fensterort [data-beheben]').length }; });
    soll(b1.da && b1.n === 1 && /Anderen Speicher wählen/.test(b1.was || '') && b1.stufe === 'rot', `„Beheben“ öffnet die Karte und hebt genau den nächsten Knopf hervor (${JSON.stringify(b1)})`);
    soll(/anderen Speicher/.test(b1.satz || ''), 'ein Satz daneben sagt, was zu tun ist');
    soll(await m.count() === 0, 'Meldung weg nach dem Tipp');
    await p.click('#fensterort [data-kopie-anderer]');
    soll(await p.locator('#fensterort form[data-form=kopie]').count() === 1 && (await p.locator('#fensterort h2').first().innerText()).includes('Anderen Speicher wählen'), '„Anderen Speicher wählen“ öffnet Passwort und Speicherwahl');
  } else { for (const t of ['„Beheben“ öffnet die Karte', 'ein Satz daneben', 'Meldung weg nach dem Tipp', '„Anderen Speicher wählen“ öffnet die Wahl']) soll(false, t); }
  // A3: Karte im Normalfall – nur Ampel, zwei Orte, zwei Knöpfe; alles andere unter „Mehr Möglichkeiten“ (zu)
  await p.evaluate(() => zu());
  await stell(gestern, { ok: true, entfernt: 0 }, gestern);
  soll(await m.count() === 0, 'gelungene Sicherung: keine Meldung');
  await p.evaluate(async () => { await kopieLaden(); fSicherung(); });
  const a3 = await p.evaluate(() => { const k = document.querySelector('[data-sich-karte]'), mehr = document.querySelector('[data-sich-mehr]'); return { stufe: k.dataset.stufe, satz: k.querySelector('[data-sich-ampel]').textContent, knoepfe: [...k.querySelectorAll('button')].map(b => b.textContent.trim()), dort: k.querySelector('[data-sich-dort]').textContent, hier: k.querySelector('[data-sich-hier]').textContent, zu: mehr && !mehr.open, inMehr: !!mehr.querySelector('[data-a=sich-export]') && !!mehr.querySelector('[data-a=sich-import]') && !!mehr.querySelector('#letzter-export'), beheben: document.querySelectorAll('#fensterort [data-beheben]').length, backup: einrSchritte().find(e => e.id === 'backup').st }; });
  soll(a3.stufe === 'gut' && /Deine Akte ist sicher/.test(a3.satz), `Ampel-Satz grün (${a3.satz})`);
  soll(JSON.stringify(a3.knoepfe) === JSON.stringify(['Jetzt sichern', 'Anderen Speicher wählen']), `auf der Karte genau zwei Knöpfe (${a3.knoepfe.join(' | ')})`);
  soll(a3.dort === 'USB-Stick' && /auf diesem Gerät/.test(a3.hier), 'zwei Orte: hier arbeitest du, hierhin wird gesichert');
  soll(a3.zu && a3.inMehr && a3.beheben === 0, '„Mehr Möglichkeiten“ ist zu und enthält Backup erstellen/einlesen; ohne „Beheben“ nichts hervorgehoben');
  soll(a3.backup === 'gruen', 'läuft die Sicherung, verlangt die Pille „Backup“ kein einzelnes Backup');
  // A4: noch kein Speicher → ein Knopf „Speicher wählen“
  await p.evaluate(async () => { zu(); window.PrivateAkteTresor.kopie.lesen = async () => null; await kopieLaden(); fSicherung(true); });
  const a4 = await p.evaluate(() => { const k = document.querySelector('[data-sich-karte]'); return { stufe: k.dataset.stufe, knoepfe: [...k.querySelectorAll('button')].map(b => b.textContent.trim()), beheben: document.querySelector('[data-beheben]')?.textContent }; });
  soll(a4.stufe === 'leer' && JSON.stringify(a4.knoepfe) === JSON.stringify(['Speicher wählen']) && /Speicher wählen/.test(a4.beheben || ''), `ohne Speicher: ein Knopf „Speicher wählen“, hervorgehoben (${JSON.stringify(a4)})`);
  await p.evaluate(() => zu());

  // B: Kalender verbinden
  const k = await ctx.newPage(); k.on('pageerror', e => fehler.push('Kalender: ' + e.message));
  await k.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rahmen/kalender/index.html')); await k.waitForSelector('[data-pa-kasten-knopf=verbinden]', { timeout: 20000 }); await k.locator('[data-pa-kasten-knopf=verbinden]').click(); await k.locator('[data-kalender-aufklapper]').first().click();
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
