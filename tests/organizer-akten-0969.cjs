// Probe „Nicht aus jeder Überschrift eine Akte“ (0.9.69; Gerätetest 24.12.2026: der Organizer nennt bei fast jedem Brief dessen Überschrift als `vorgang`).
// 557 erfundene Briefe mit 150 verschiedenen Überschriften im Fenster „Ordner in die Akte legen“:
//   1 Überschrift = vorhandene offene Akte · 4 Überschriften mit mehreren jungen Briefen · 45 mit mehreren alten (2015–2019) · 100 mit einem jungen Brief
// Erwartet: nur die vier sind als neu genannt, eine abgewählte entsteht nicht, die übrigen Namen stehen in der Notiz und sind zu finden; keine Frist im Kalender; danach steht da, wo die Dateien liegen.
// Danach eine kleine Übergabe: Kontoauszug und Gehaltsabrechnung nie mit Frist (auch mit Haken „bestätigt“), selbst eingetragene und die einer Kündigung bleiben; ein selbst vergebener Name wird auch bei einem alten Brief eine Akte.
// GEGEN=1: jede Überschrift wird eine Akte (Stand 0.9.68) → rot. GEGEN=2: ohne Schlussmeldung → rot. GEGEN=3: Fristen und selbst vergebene Namen wie in 0.9.68 → rot. ANZAHL=… kürzt den Lauf (mindestens 320).
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-akten-0969.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '', N = Math.max(320, +(process.env.ANZAHL || 557)), FOTO = process.env.FOTO || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport:{ width:1280, height:800 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
  if (GEGEN === '1') await ctx.addInitScript(() => { window.__akteJeNameAlt = true; });
  if (GEGEN === '2') await ctx.addInitScript(() => addEventListener('load', () => { window.ordFertig = () => {}; }));
  if (GEGEN === '3') { let js = require('fs').readFileSync(require('path').join(__dirname, '..', 'tresor.js'), 'utf8'); for (const a of ['delete e.frist', '.vonDir||']) { const m = a === 'delete e.frist' ? /delete [A-Za-z_$][\w$]*\.frist;/ : /\|\|[A-Za-z_$][\w$]*\.vonDir(?=\|\|)/; if (!m.test(js)) throw new Error('Gegenprobe greift nicht: ' + a); js = js.replace(m, ''); }
    await ctx.route(/\/tresor\.js(\?|$)/, r => r.fulfill({ contentType:'text/javascript', body:js })); }
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 });
  await p.evaluate(async N => {
    const vor = tage => new Date(Date.now() - tage * 864e5).toISOString().slice(0, 10), t = window.PrivateAkteTresor; await t.akten.akteAnlegen('Kfz-Versicherung Probe', null);
    const jung = ['Bauvorhaben Ahornweg Probe', 'Widerspruch Rentenbescheid Probe', 'Umzug Lindenhof Probe', 'Zahnersatz Behandlungsplan Probe'], briefe = [];
    const dazu = (vorgang, datum, bereich, frist) => briefe.push({ vorgang, datum, bereich, frist });
    for (let i = 0; i < 5; i++) dazu('kfz-versicherung  Probe', vor(2000 + i), 'Versicherungen');
    jung.forEach((n, k) => { for (let i = 0; i < 6 - k; i++) dazu(n, i ? vor(500 * i) : vor(30 + k), 'Haus & Wohnung'); });
    for (let i = 0; i < 100; i++) dazu(`Mitteilung Nummer ${String(i).padStart(3, '0')} Probe`, vor(10 + i), 'Finanzen & Konten', i % 2 ? '2019-03-15' : vor(-60));
    for (let i = 0; briefe.length < N; i++) dazu(`Jahresabrechnung ${2015 + i % 5} Teil ${i % 45} Probe`, `${2015 + i % 5}-05-1${i % 9}`, 'Finanzen & Konten', `${2015 + i % 5}-06-15`);
    window.__namen = new Set(briefe.map(x => x.vorgang.toLowerCase().replace(/\s+/g, ' '))).size;
    const d = briefe.map((x, i) => ({ ...x, f:new File([`Erfundener Brief ${i} an die Familie Probe\nBitte zahlen Sie bis zum 15. März.`], `Brief-${String(i).padStart(3, '0')}.txt`, { type:'text/plain' }) }));
    const index = JSON.stringify({ format:'datei-organizer-index', fassung:1, erstellt:new Date().toISOString(), app:'Datei-Organizer', hinweis:'', lernregeln:[], verlauf:[], dateien:d.map(x => ({ pfad:x.f.name, name:x.f.name, groesse:x.f.size, pruefstand:'frei', gesiebt_bis:'Inhalt',
      dringlichkeit:'keine', nummern:[], gruende:{}, kurzfassung:'', paperless:{ tags:[] }, kategorie:x.bereich, schriftstueck:'Brief', datum:x.datum, vorgang:x.vorgang, ...(x.frist ? { frist:x.frist } : {}), sicherheit:{ kategorie:'von dir', datum:'von dir', ...(x.frist ? { frist:'von dir' } : {}) } })) });
    Object.assign(ord, t.organizer.ausStapel('Probe', index, d.map(x => ({ pfad:x.f.name, datei:x.f, text:`Erfundener Brief der Beispiel GmbH` })))); fOrdner();
  }, N);
  await p.waitForSelector('.fenster form[data-form=ordner]'); await p.waitForFunction(() => { const o = document.querySelector('[data-ord-akten]'); return !o || !o.hidden; }, null, { timeout:8000 }).catch(() => {});
  soll((await p.evaluate(() => window.__namen)) === 150, `Aufbau: ${N} Briefe, 150 verschiedene Überschriften (${await p.evaluate(() => window.__namen)})`);
  const zeile = (await p.locator('[data-ord-akten] > span').innerText().catch(() => '')).trim();
  soll(/^4 Mappen werden neu angelegt: Bauvorhaben Ahornweg Probe/.test(zeile), `Vorher genannt: „${zeile}“`);
  await p.locator('[data-a=ord-akten]').click({ timeout:3000 }).catch(() => {});
  const liste = await p.evaluate(() => [...document.querySelectorAll('[data-ord-akte]')].map(x => [x.dataset.ordAkte, x.checked, x.closest('label').querySelector('small').textContent]));
  soll(liste.length === 4 && liste.every(x => x[1]) && /^6 Dateien · bis /.test(liste[0][2]), `„Ansehen“ zeigt die vier mit Zahl und jüngstem Datum (${liste.length}, ${liste[0] && liste[0][2]})`);
  if (FOTO) for (const [w, h] of [[1280, 800], [360, 740]]) { await p.setViewportSize({ width:w, height:h }); await p.screenshot({ path:`${FOTO}/vorher-${w}.png` }); }
  soll(await p.evaluate(() => { const f = document.querySelector('.fenster'); return f.scrollWidth <= f.clientWidth + 1; }), 'Handybreite: das Fenster geht nicht über den Rand'); await p.setViewportSize({ width:1280, height:800 });
  await p.locator('[data-ord-akte="Umzug Lindenhof Probe"]').uncheck({ timeout:3000 }).catch(() => {});
  soll(/^3 Mappen werden neu angelegt/.test((await p.locator('[data-ord-akten] > span').innerText().catch(() => '')).trim()), 'eine abgewählt: noch drei');
  await p.locator('.fenster form[data-form=ordner] [type=submit]').click(); const start = Date.now(); await p.waitForFunction(() => !document.querySelector('.fenster form[data-form=ordner]'), null, { timeout:400000 }); console.log(`   abgelegt in ${Math.round((Date.now() - start) / 1000)} s`);
  await p.waitForTimeout(500);
  const r = await p.evaluate(async () => { const t = window.PrivateAkteTresor, a = await t.akten.lesen(), l = await t.liste(), akte = n => a.akten.find(x => x.titel === n), inA = n => Object.values(a.bezug).filter(b => akte(n) && b.akten.includes(akte(n).id)).length;
    const einzeln = l.find(d => /Mitteilung Nummer 007 Probe/.test(d.notes || '')), treffer = await t.suchen('Mitteilung Nummer 007', l), k = await t.kalender.termine();
    return { n:l.length, akten:a.akten.map(x => x.titel).sort(), kfz:inA('Kfz-Versicherung Probe'), bau:inA('Bauvorhaben Ahornweg Probe'), notiz:!!einzeln, gefunden:!!einzeln && treffer.includes(einzeln.id), termine:k.termine.length }; });
  soll(r.n === N, `alle Briefe liegen in der Akte (${r.n})`);
  soll(r.akten.join('|') === 'Bauvorhaben Ahornweg Probe|Kfz-Versicherung Probe|Widerspruch Rentenbescheid Probe|Zahnersatz Behandlungsplan Probe', `drei neue Akten und die vorhandene, sonst keine (${r.akten.length})`);
  soll(r.kfz === 5 && r.bau === 6, `vorhandene Akte bekommt ihre Briefe, auch alte (${r.kfz}); die neue auch (${r.bau})`);
  soll(r.notiz && r.gefunden, 'eine Überschrift ohne Akte steht in der Notiz und wird gefunden');
  soll(r.termine === 0, `aus den Fristen der Briefe entsteht nichts im Kalender (${r.termine})`);
  const wo = await p.evaluate(() => [...document.querySelectorAll('#ord-fertig [data-a=ord-wo]')].map(x => x.textContent.trim()));
  soll(wo.length === 3 && wo[0] === `Finanzen & Konten ${N - 23}`, `danach steht da, wo sie liegen (${wo.join(' · ')})`);
  if (FOTO) for (const [w, h] of [[1280, 800], [360, 740]]) { await p.setViewportSize({ width:w, height:h }); await p.screenshot({ path:`${FOTO}/danach-${w}.png` }); }
  /* Der Hinweis rückt nach, sobald der Browser die neue Höhe der Meldung meldet (ResizeObserver, ein Bild später). Gemessen wird darum bis zu einer Sekunde lang; bleibt es falsch, ist es rot – mit den Maßen. */
  await p.setViewportSize({ width:360, height:740 }); const mass = await p.evaluate(async () => { let r; for (const ende = performance.now() + 1000; ;) { const m = document.getElementById('ord-fertig'); if (!m) return { ok:false }; const q = m.getBoundingClientRect(), t = document.getElementById('toast').getBoundingClientRect();
    r = { links:q.left, rechts:q.right, hoch:q.height, oben:q.top, hinweisUnten:t.bottom, gemerkt:document.documentElement.style.getPropertyValue('--ordf-h'), ok:q.left >= 0 && q.right <= innerWidth && q.height < 100 && t.bottom <= q.top }; if (r.ok || performance.now() > ende) return r; await new Promise(f => setTimeout(f, 50)); } });
  soll(mass.ok, `Handybreite: die Meldung ist flach, ganz im Bild und liegt nicht auf dem kurzen Hinweis${mass.ok ? '' : ' ' + JSON.stringify(mass)}`); await p.setViewportSize({ width:1280, height:800 });
  soll(await p.evaluate(() => { const m = document.getElementById('ord-fertig'); if (!m) return false; fenster('<p>Probe</p>'); const weg = getComputedStyle(m).display === 'none' && !!document.querySelector('.fenster'); zu(); return weg && getComputedStyle(m).display !== 'none'; }), 'ein offenes Fenster geht vor: die Meldung tritt zurück und ist danach wieder da');
  soll(await p.evaluate(() => { const m = document.getElementById('ord-fertig'); if (!m) return false; document.querySelector('#main').click(); return document.getElementById('ord-fertig') === m; }), 'wer anderswo tippt, behält die Meldung: sie bleibt, bis man sie schließt (0.9.70)');
  await p.evaluate(() => A['ordf-auf']()); await p.locator('#ord-fertig [data-k="Versicherungen"]').click({ timeout:3000 }).catch(() => {});
  soll(await p.evaluate(() => echt.knoten === 'Versicherungen' && !document.getElementById('ord-fertig') && /Versicherungen/.test(document.querySelector('#echt h3.egewaehlt')?.innerText || '')), 'ein Tipp springt in den Bereich');
  const k = await p.evaluate(async () => { const t = window.PrivateAkteTresor, frist = '2027-03-15', b = (name, schriftstueck, gruende = {}, mehr = {}) => ({ name:name + '.txt', schriftstueck, gruende, ...mehr });
    const l = [b('Kontoauszug · Beispielbank · 03-2019', 'Kontoauszug'), b('Gehaltsabrechnung · Muster Werk AG · März 2019', 'Abrechnung', { schriftstueck:'Gehaltsabrechnung erkannt (Brutto, Netto, Abzüge)' }), b('Girokonto Übersicht 2019', 'Brief'), b('Depotauszug · Beispielbank', 'Brief'),
      b('Kontoauszug · mit eigener Frist', 'Kontoauszug', { frist:'von dir korrigiert' }), b('Kündigung Girokonto Probe', 'Kündigung', {}, { vorgang:'Bankwechsel Probe', selbst:true }), b('Schreiben mit Feld du', 'Brief', {}, { vorgang:'Feld Du Probe', von:'du' }), b('Schreiben mit Feld ki', 'Brief', {}, { vorgang:'Feld Ki Probe', selbst:true, von:'ki' }), b('Schreiben Probe', 'Brief', {}, { vorgang:'Einzelner alter Name Probe' })];
    const d = l.map((x, i) => ({ ...x, f:new File([`Erfundenes Stück ${i}`], x.name, { type:'text/plain' }) }));
    const index = JSON.stringify({ format:'datei-organizer-index', fassung:1, erstellt:new Date().toISOString(), app:'Datei-Organizer', hinweis:'', lernregeln:[], verlauf:[], dateien:d.map(x => ({ pfad:x.name, name:x.name, groesse:x.f.size, pruefstand:'frei', gesiebt_bis:'Inhalt', dringlichkeit:'keine', nummern:[],
      gruende:{ frist:'„zahlbar bis“ im Text', ...x.gruende }, kurzfassung:'', paperless:{ tags:[] }, kategorie:'Finanzen & Konten', schriftstueck:x.schriftstueck, datum:'2019-03-01', frist, ...(x.vorgang ? { vorgang:x.vorgang } : {}), ...(x.von ? { vorgangVon:x.von } : {}), sicherheit:{ kategorie:'von dir', frist:'von dir', schriftstueck:'von dir', ...(x.selbst ? { vorgang:'von dir' } : {}) } })) });
    const st = t.organizer.ausStapel('Probe', index, d.map(x => ({ pfad:x.name, datei:x.f, text:'Erfundener Text' }))); const r = await t.organizer.uebernehmen(st.stuecke.map(x => ({ name:x.name, bereich:'Finanzen & Konten' })));
    const docs = await t.liste(); return { r:[r.abgelegt, r.fehler.join()], mit:d.filter(x => /Frist: /.test(docs.find(y => y.originalName === x.name)?.notes || '')).map(x => x.name.replace('.txt', '')).sort(), akten:(await t.akten.lesen()).akten.map(x => x.titel), termine:(await t.kalender.termine()).termine.length }; });
  soll(k.r[0] === 9 && k.mit.join('|') === 'Kontoauszug · mit eigener Frist|Kündigung Girokonto Probe|Schreiben Probe|Schreiben mit Feld du|Schreiben mit Feld ki', `Kontoauszug, Girokonto, Depotauszug, Gehaltsabrechnung ohne Frist; selbst eingetragene, Kündigung und gewöhnlicher Brief mit (${k.mit.join(' | ')}${k.r[1]})`);
  soll(k.akten.includes('Feld Du Probe') && !k.akten.includes('Feld Ki Probe') && k.akten.includes('Bankwechsel Probe') && !k.akten.includes('Einzelner alter Name Probe') && k.termine === 0, 'selbst vergebener Name wird eine Akte, auch bei einem alten Brief (auch über das Feld vorgangVon des Organizers 0.4.61); ein erkannter nicht');
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
