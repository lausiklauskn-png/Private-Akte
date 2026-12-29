// Probe 0.9.58 „Schutz vor Verlust“ (Muster Workflow PDF Pro 1.0.30, HS5 22.12.2026). Alles erfunden.
//   python3 -m http.server 8765   (im Repo), dann: node tests/verlust-0958.cjs
//   GEGEN=1 …  → app.js, tresor.js und die Brücken vom Stand davor (e217b355, 0.9.57) → rot
const { chromium } = require('playwright');
const { execFileSync } = require('child_process'), path = require('path');
const BASIS = process.env.BASIS || 'http://127.0.0.1:8765/', GEGEN = process.env.GEGEN === '1', ALT = 'e217b355', WURZEL = path.join(__dirname, '..');
let gruen = 0; const rot = [];
const soll = (was, ok, mehr = '') => { ok ? gruen++ : rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${ok || !mehr ? '' : ` – ${mehr}`}`); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  if (GEGEN) for (const d of ['app.js', 'tresor.js', 'rahmen/wfpdf-bruecke.js', 'rahmen/organizer-bruecke.js']) { const alt = execFileSync('git', ['show', `${ALT}:${d}`], { cwd: WURZEL, maxBuffer: 64e6 }); await ctx.route(u => u.pathname.endsWith('/' + d) && !u.pathname.includes('/klone/'), r => r.fulfill({ contentType: 'text/javascript', body: alt })); }
  const p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
  const bereit = () => p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  await p.goto(BASIS); await bereit();
  const T = (f, a) => p.evaluate(f, a);
  // Jeder Teil für sich: bricht einer ab (Gegenprobe), zählt er rot und der nächste läuft auf frisch geladener Seite weiter.
  const teil = async (name, tun) => { try { await tun(); } catch (e) { soll(`${name}: läuft durch`, false, String(e.message).split('\n')[0]); await p.goto(BASIS); await bereit(); } };
  p.setDefaultTimeout(8000);
  const toast = t => p.waitForFunction(x => new RegExp(x).test(document.getElementById('toast')?.textContent || ''), t, { timeout: 15000 }).catch(() => {});

  // ---- A: Stift schreibt je Angabe – was inzwischen ein anderer Weg gesetzt hat, bleibt
  const a = await T(async () => { const t = PrivateAkteTresor; const d = await t.ablegen(new File(['Erfundener Brief A'], 'Brief-A.txt', { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: 'Alter Titel', notiz: null, text: '' });
    const paula = await t.akten.personAnlegen('Paula Beispiel'), otto = await t.akten.personAnlegen('Otto Beispiel'), auto = await t.akten.akteAnlegen('Auto', null), haus = await t.akten.akteAnlegen('Haus', null);
    await t.akten.zuordnen(d.id, { akten: [auto], personen: [paula], absender: 'Muster GmbH' }); await echtLaden(); s.ansicht = 'akten'; mainZeigen(); return { id: d.id, paula, otto, auto, haus }; });
  const stift = `[data-form=zuordnen][data-id="${a.id}"]`;
  await p.click(`[data-reihe="${a.id}"] [data-a=echt-stift]`); await p.waitForSelector(stift);
  await T(async a => { const t = PrivateAkteTresor; await t.vorbild.titelSetzen([{ id: a.id, titel: 'Neuer Titel aus dem Vorbild' }], 'Titelmuster'); await t.bereichSetzen(a.id, 'Gesundheit & Pflege'); await t.akten.zuordnen(a.id, { akten: [a.auto, a.haus], personen: [a.paula, a.otto], absender: 'Beispiel AG' }); }, a);
  await p.fill(`${stift} [name=art]`, 'Bescheid'); await p.click(`${stift} button[type=submit]`); await p.waitForFunction(x => !document.querySelector(x), stift, { timeout: 15000 });
  const nachA = await T(async id => { const t = PrivateAkteTresor, d = (await t.liste()).find(x => x.id === id), z = (await t.akten.lesen()).bezug[id]; return { titel: d.titel, bereich: d.category, notiz: d.notes || '', ...z }; }, a.id);
  soll('Stift: die geänderte Art ist gespeichert', /art: Bescheid/i.test(nachA.notiz), nachA.notiz);
  soll('Stift: ein inzwischen gesetzter Titel wird nicht zurückgedreht', nachA.titel === 'Neuer Titel aus dem Vorbild', nachA.titel);
  soll('Stift: ein inzwischen gesetzter Bereich bleibt', nachA.bereich === 'Gesundheit & Pflege', nachA.bereich);
  soll('Stift: inzwischen dazugekommene Akte und Person bleiben', nachA.akten.length === 2 && nachA.personen.length === 2, JSON.stringify([nachA.akten, nachA.personen]));
  soll('Stift: ein inzwischen gesetzter Absender bleibt', nachA.absender[0] === 'Beispiel AG', nachA.absender.join());
  await T(() => { vbz.plaene = []; vbz.fertig = null; vorbildZeigen(); });
  // Gewolltes Wegnehmen geht weiter: Haken heraus = Verknüpfung gelöst, Absender leeren = weg
  await T(id => { echt.stift = null; echt.sb = null; mainZeigen(); A['echt-stift']({ dataset: { id }, closest: () => null }); }, a.id); await p.waitForSelector(stift);
  await p.uncheck(`${stift} [name=zp][value="${a.otto}"]`); await p.uncheck(`${stift} [name=za][value="${a.auto}"]`); await p.fill(`${stift} [name=zabs]`, ''); await p.click(`${stift} button[type=submit]`); await p.waitForFunction(x => !document.querySelector(x), stift, { timeout: 15000 });
  const weg = await T(async id => (await PrivateAkteTresor.akten.lesen()).bezug[id], a.id);
  soll('Stift: Haken heraus und Absender leeren lösen genau das', weg.akten.join() === a.haus && weg.personen.join() === a.paula && !weg.absender.length, JSON.stringify(weg));

  await teil('B', async () => {
  // ---- B: „Akte für alle“ beim Übernehmen aus dem Organizer löst nichts
  const vb = await T(async a => { const t = PrivateAkteTresor; const d = await t.ablegen(new File(['Erfundene Rechnung B'], 'B.txt', { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: 'Rechnung B', notiz: null, text: '' });
    await t.akten.zuordnen(d.id, { akten: [a.haus], personen: [a.paula], absender: 'Muster GmbH' }); await echtLaden();
    Object.assign(ord, t.organizer.ausStapel('Probe', '', [{ pfad: 'B.txt', datei: new File(['Erfundene Rechnung B'], 'B.txt', { type: 'text/plain' }) }])); fOrdner(); return { id: d.id }; }, a);
  await p.waitForSelector('form[data-form=ordner]'); if (!await p.isChecked('form[data-form=ordner] input[name=d]')) await p.check('form[data-form=ordner] input[name=d]');
  await p.fill('form[data-form=ordner] [name=akte]', 'Sammelakte'); await p.click('form[data-form=ordner] button[type=submit]'); await p.waitForFunction(() => !document.querySelector('form[data-form=ordner]'), null, { timeout: 20000 });
  const nachB = await T(async id => { const l = await PrivateAkteTresor.akten.lesen(), z = l.bezug[id]; return { akten: z.akten.map(x => l.akten.find(y => y.id === x).titel).sort().join(), personen: z.personen.length, absender: z.absender.join() }; }, vb.id);
  soll('„Akte für alle“ kommt dazu, vorhandene Akte bleibt', nachB.akten === 'Haus,Sammelakte', nachB.akten);
  soll('„Akte für alle“ löst weder Person noch Absender', nachB.personen === 1 && nachB.absender === 'Muster GmbH', JSON.stringify(nachB));
  });
  await teil('C', async () => {
  // ---- C: Steckbrief – Getipptes übersteht das Neuzeichnen, geschrieben wird je Angabe
  await T(async a => { await PrivateAkteTresor.akten.kontaktSpeichern(a.paula, { phone: '0000 111' }); await PrivateAkteTresor.akten.steckbriefSpeichern(a.paula, { ausweise: [], eintraege: [{ id: 'e1', name: 'Schuhgröße', wert: '38' }] }); stb.daten = {}; s.ansicht = 'akten'; s.bereich = 'p:' + a.paula; klapp.stb = 1; zeigen(); }, a);
  await p.click(`#steckbrief [data-a=stb-stift]`); await p.waitForSelector('.stbform');
  await p.fill('.stbform [name=k_city]', 'Musterstadt'); await p.focus('.stbform [name=k_city]'); await T(() => mainZeigen());
  const c1 = await T(() => ({ ort: document.querySelector('.stbform [name=k_city]')?.value, fokus: document.activeElement?.name }));
  soll('Steckbrief: Getipptes und Fokus bleiben, wenn die Akte neu zeichnet', c1.ort === 'Musterstadt' && c1.fokus === 'k_city', JSON.stringify(c1));
  await p.fill('.stbform [name=k_city]', 'Musterstadt');
  await T(async a => { await PrivateAkteTresor.akten.kontaktSpeichern(a.paula, { phone: '0000 222' }); await PrivateAkteTresor.akten.steckbriefSpeichern(a.paula, { ausweise: [], eintraege: [{ id: 'e1', name: 'Schuhgröße', wert: '39' }, { id: 'e2', name: 'Blutgruppe', wert: 'erfunden' }] }); }, a);
  await p.click('.stbform [data-a=stb-plus][data-art=e]'); const letzte = p.locator('#stb-eintraege .stbzeile').last(); await letzte.locator('[name=e_name]').fill('Kleidergröße'); await letzte.locator('[name=e_wert]').fill('M');
  await p.click('.stbform button[type=submit]'); await p.waitForFunction(() => !document.querySelector('.stbform'), null, { timeout: 15000 });
  const c2 = await T(async id => PrivateAkteTresor.akten.steckbrief(id), a.paula), wert = n => (c2.steckbrief.eintraege.find(x => x.name === n) || {}).wert;
  soll('Steckbrief: eigene Änderung ist da (Ort, neuer Eintrag)', c2.kontakt.city === 'Musterstadt' && wert('Kleidergröße') === 'M', JSON.stringify(c2));
  soll('Steckbrief: was inzwischen anderswo gespeichert wurde, bleibt', c2.kontakt.phone === '0000 222' && wert('Schuhgröße') === '39' && wert('Blutgruppe') === 'erfunden', JSON.stringify(c2));
  // Eintrag löschen trifft genau diesen, auch mit Getipptem daneben
  await p.click(`#steckbrief [data-a=stb-stift]`); await p.waitForSelector('.stbform'); await p.locator('#stb-eintraege .stbzeile').nth(2).locator('[name=e_wert]').fill('L'); await p.locator('#stb-eintraege .stbzeile').nth(0).locator('[data-a=stb-weg]').click();
  await p.click('.stbform button[type=submit]'); await p.waitForFunction(() => !document.querySelector('.stbform'), null, { timeout: 15000 });
  const c3 = await T(async id => (await PrivateAkteTresor.akten.steckbrief(id)).steckbrief.eintraege.map(x => x.name + '=' + x.wert).join(), a.paula);
  soll('Steckbrief: eine Zeile löschen trifft nur diese, Getipptes daneben bleibt', c3 === 'Blutgruppe=erfunden,Kleidergröße=L', c3);
  });
  await teil('D', async () => {
  // ---- D: Portemonnaie und Suche
  await T(() => { s.bereich = null; hb.tab = 'buchungen'; hb.eintragen = true; hb.ohneStart = true; pm.liste = null; fStadt('geld'); }); await p.waitForSelector('[data-form=posten]'); // seit 0.9.69 im Haushaltsbuch (haushalt.js)
  await p.fill('[data-form=posten] [name=t]', 'Geburtstag'); await p.fill('[data-form=posten] [name=b]', '12,50');
  await p.setInputFiles('#pm-bon', { name: 'bon.pdf', mimeType: 'application/pdf', buffer: Buffer.from('kein echtes PDF') }); await p.waitForFunction(() => document.querySelector('#pm-bonzeile') && !hb.liest, null, { timeout: 60000 });
  const d1 = await T(() => { const f = document.querySelector('[data-form=posten]'); return f.t.value + '|' + f.b.value; });
  soll('Portemonnaie: Getipptes bleibt, wenn der Bon dazukommt', d1 === 'Geburtstag|12,50', d1);
  await T(() => A['pm-bon-weg']()); await p.click('[data-form=posten] button[value=aus]'); await p.waitForFunction(() => /Abgezogen/.test(document.querySelector('#hb-meldung')?.innerText || '')); await p.waitForFunction(() => (pm.liste || []).length === 1);
  await p.click('[data-a=hb-eintragen]'); const d2 = await T(() => { const f = document.querySelector('[data-form=posten]'); return [f.t.value + '|' + f.b.value, pm.liste[0].cent, pm.liste[0].titel]; });
  soll('Portemonnaie: nach dem Eintragen ist das Formular zu und beim nächsten Mal leer, der Posten stimmt', d2[0] === '|' && Math.abs(d2[1]) === 1250 && d2[2] === 'Geburtstag', JSON.stringify(d2));
  await T(() => { pm.konten = [{ id: 'k', bank: 'Musterbank', name: 'Giro', iban: '', anfangCent: 0, verfahren: 'pdf' }]; pm.konto = 'k'; hb.tab = 'konto'; hb.menue = 'konto'; pm.lesen = { art: 'pdf', datei: { name: 'auszug.pdf' }, gelesen: {}, zeilen: [{ an: true, zweck: 'Mlete', betragCent: 50000, richtung: 'ausgabe', buchung: '2026-12-01' }] }; stadtNeu(); });
  await p.fill('[data-pm-text="0"]', 'Miete'); await T(() => A['pm-monat']({ dataset: { n: '-1' } }));
  soll('Portemonnaie: Berichtigung am PDF-Auszug bleibt beim Blättern', await p.inputValue('[data-pm-text="0"]') === 'Miete');
  await T(() => { pm.lesen = null; pm.konten = null; hb.tab = 'uebersicht'; zu(); A.geh({ dataset: { zu: 'start' } }); }); await p.fill('main form[data-form=suche] [name=q]', 'Rechn'); await T(() => echtLaden());
  soll('Suche: Getipptes bleibt, wenn die Liste spät lädt', await p.inputValue('main form[data-form=suche] [name=q]') === 'Rechn');
  await T(() => A.geh({ dataset: { zu: 'start' } }));
  soll('Suche: wer weggeht, findet das Feld leer', await p.inputValue('main form[data-form=suche] [name=q]') === '');
  });
  await teil('E', async () => {
  // ---- E: Rahmen schließen, während der Klon schreibt
  const auf = async () => { await T(() => A.stadt({ dataset: { id: 'pdf' } })); await p.waitForFunction(() => { const w = document.querySelector('#rahmen')?.contentWindow; return w && w.__wfpdf && w.WFP && w.WFP.DB && w.document.readyState === 'complete' && w.location.pathname.includes('~rahmen'); }, null, { timeout: 30000 }); return (await p.$('#rahmen')).contentFrame(); };
  let f = await auf(); await f.evaluate(() => WFP.DB.put('docs', { id: 'probe', name: 'vorher', pages: [], fields: [] }));
  let verloren = 0; for (let k = 0; k < 4; k++) { await f.evaluate(k => { void WFP.DB.put('docs', { id: 'probe', name: 'N' + k, pages: [], fields: [] }); parent.rahmenZu(); }, k).catch(() => {});
    const sofort = await T(() => !document.querySelector('#rahmen') && !$('rahmenort').innerHTML); if (!sofort) soll('Rahmen ist sofort zu', false);
    f = await auf(); if (await f.evaluate(async () => (await WFP.DB.get('docs', 'probe')).name) !== 'N' + k) verloren++; }
  soll('Rahmen: was der Klon beim Schließen gerade schreibt, ist beim nächsten Öffnen da (4×)', !verloren, `${verloren} von 4 verloren`);
  await T(() => rahmenZu()); await p.waitForFunction(() => !document.querySelector('[data-rahmen-alt]'), null, { timeout: 5000 });
  soll('Rahmen: danach ist der alte abgeräumt, ein Ort bleibt', await T(() => document.querySelectorAll('#rahmenort').length === 1 && ![...document.querySelectorAll('iframe')].some(x => /workflow-pdf/.test(x.src))));
  });
  await teil('F', async () => {
  // ---- F: Angefangenes nach einem Ende der App
  await T(id => { s.ansicht = 'akten'; s.bereich = null; echt.sb = null; echt.stift = null; zeigen(); A['echt-stift']({ dataset: { id }, closest: () => null }); }, a.id); await p.waitForSelector(stift);
  await p.fill(`${stift} [name=titel]`, 'Halb getippter Titel'); await p.reload(); await bereit(); await p.waitForTimeout(500);
  const z = await p.$('#angefangen'); soll('Angefangenes: nach dem Neustart wird die Eingabe angeboten, nichts ist still übernommen', !!z && await T(async id => (await PrivateAkteTresor.liste()).find(d => d.id === id).titel, a.id) === 'Neuer Titel aus dem Vorbild');
  if (process.env.PA_FOTOS && z) { const o = path.join(WURZEL, 'docs/vorschau/verlust-0958'); require('fs').mkdirSync(o, { recursive: true }); for (const [w, h] of [[360, 740], [1280, 800]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400); await p.screenshot({ path: `${o}/angefangen-${w}.png` }); } await p.setViewportSize({ width: 1280, height: 900 }); }
  if (z) { await p.click('[data-a=angefangen-weiter]'); await p.waitForSelector(`.fenster ${stift}`); soll('Angefangenes: „Weiter“ zeigt genau das Getippte', await p.inputValue(`.fenster ${stift} [name=titel]`) === 'Halb getippter Titel');
    await p.click(`.fenster ${stift} button[type=submit]`); await p.waitForFunction(() => !document.querySelector('.fenster'), null, { timeout: 15000 });
    soll('Angefangenes: nach „Übernehmen“ gespeichert und weggeräumt', await T(async id => (await PrivateAkteTresor.liste()).find(d => d.id === id).titel, a.id) === 'Halb getippter Titel' && await T(() => !localStorage.getItem('pa_angefangen_v1'))); }
  });
  soll('keine Seitenfehler', !fehler.length, fehler.join(' | '));
  await b.close(); console.log(`Verlust-Schutz: ${gruen} grün · ${rot.length} ROT`); process.exit(rot.length ? 1 : 0);
})().catch(e => { console.log('🔴 Abbruch –', e.message); console.log(`${gruen} grün · ${rot.length + 1} ROT`); process.exit(1); });
