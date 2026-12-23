// Probe der Bausitzung 0.9.26 (03.12.2026). Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/akte-0926.cjs.
// Geprüft: „Passwort anzeigen“ (Backup, Auto-Backup, Einlesen), „Anderen Ordner wählen“ öffnet die Ordnerwahl neu, Aktenschrank
// (Als Nächstes · Zuletzt bearbeitet · Neu), Eingang: „ähnlich wie …“ über die PDF-Kennung (pdfkennung.ts des Klons), „Beide behalten“,
// Ordner mit zu großer Datei (Löschen), ähnliche Datei im Ordner, neue Dokumentenart über den Stift, große Schrift (×1,5).
// Gegenproben: GEGEN=1 Ordnerwahl nicht neu · GEGEN=2 Kennung zählt nicht · GEGEN=3 Passwort-Schalter tot · GEGEN=4 Aktenschrank ohne Felder
// · GEGEN=5 Art wird nicht gespeichert · GEGEN=6 Steckbrief rollt nicht ins Bild – jeweils müssen die Wächter dazu rot werden.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
const pdf = (id, wort) => Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\n% ${wort}\ntrailer<</Size 3/Root 1 0 R/ID[<${id}><${wort.padEnd(32, '0').slice(0, 32).replace(/[^0-9a-f]/gi, 'a')}>]>>\n%%EOF\n`, 'latin1');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), tresor = fs.readFileSync(path.join(__dirname, '..', 'tresor.js'), 'utf8');
  const ersetze = (q, a, n) => { if (!q.includes(a)) throw new Error('Gegenprobe greift nicht: ' + a.slice(0, 60)); return q.replace(a, n); };
  if (GEGEN === '1') tresor = ersetze(tresor, 'r=await Y0("Speicher f\\xFCr das Backup w\\xE4hlen")}n.schritt', 'r=(()=>{throw new DOMException("x","AbortError")})()}n.schritt');
  if (GEGEN === '2') tresor = ersetze(tresor, 'n.kennung&&t[s.id]===n.kennung', 'false');
  if (GEGEN === '3') app = ersetze(app, "i.type = k.checked ? 'text' : 'password';", '');
  if (GEGEN === '4') app = ersetze(app, '${akFelder()}', '');
  if (GEGEN === '6') app = ersetze(app, 'mainZeigen(); if (echt.sb) reiheInsBild(id);', 'mainZeigen();');
  if (GEGEN === '5') app = ersetze(app, 'await T().artSetzen(', 'await (async () => {})(');
  for (const [name, w, h] of [['handy', 390, 820], ['pc', 1280, 860]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    if (GEGEN) { await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: app })); await ctx.route('**/tresor.js*', r => r.fulfill({ contentType: 'text/javascript', body: tresor })); }
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
    const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });

    // 1) Passwort anzeigen
    for (const [fn, sel] of [['fExport', 'export'], ['fKopie', 'kopie']]) {
      await p.evaluate(f => window[f](), fn); await p.waitForSelector(`[data-form=${sel}]`);
      await p.fill(`[data-form=${sel}] [name=p1]`, 'GeheimPasswort1');
      const vor = await p.$$eval(`[data-form=${sel}] input[name^=p]`, l => l.map(i => i.type).join());
      await p.click(`[data-form=${sel}] [data-passwort-zeigen]`);
      const nach = await p.$$eval(`[data-form=${sel}] input[name^=p]`, l => l.map(i => i.type).join());
      soll(vor === 'password,password' && nach === 'text,text', `${name}: ${sel}: „Passwort anzeigen“ zeigt beide Felder (${vor} → ${nach})`);
      soll(await p.inputValue(`[data-form=${sel}] [name=p1]`) === 'GeheimPasswort1', `${name}: ${sel}: Eingabe bleibt beim Umschalten`);
      await p.click(`[data-form=${sel}] [data-passwort-zeigen]`);
      soll(await p.$eval(`[data-form=${sel}] [name=p1]`, i => i.type) === 'password', `${name}: ${sel}: zweiter Tipp verdeckt wieder`);
      await p.click('#fensterort [data-a=zu]');
    }
    await p.evaluate(() => { sich.art = { name: 'Privatakte_Backup_Probe', verschluesselt: true }; fImport(); });
    await p.click('[data-form=import] [data-passwort-zeigen]');
    soll(await p.$eval('[data-form=import] [name=passwort]', i => i.type) === 'text', `${name}: Backup einlesen: Passwort anzeigen`);
    await p.click('#fensterort [data-a=zu]');

    // 2) Speicherwahl: der Arbeitsplatz (Pro-Tresor) → „Anderen Speicher wählen“ öffnet die Wahl neu, das Backup landet im zweiten Speicher (Ein Arbeitsplatz 04.12.)
    const ordner = await p.evaluate(async () => {
      const w = await navigator.storage.getDirectory(), a = await w.getDirectoryHandle('probe-pro-tresor', { create: true }), z = await w.getDirectoryHandle('probe-backups', { create: true });
      await (await a.getFileHandle('tresorordner.json', { create: true })).createWritable().then(async s => { await s.write('{}'); await s.close(); });
      window.__wahl = 0; window.showDirectoryPicker = async () => (++window.__wahl === 1 ? a : z); return true; });
    soll(ordner, `${name}: Ordner gestellt`);
    await p.evaluate(() => fExport()); await p.fill('[data-form=export] [name=p1]', 'GeheimPasswort1'); await p.fill('[data-form=export] [name=p2]', 'GeheimPasswort1');
    await p.click('[data-form=export] button[type=submit]');
    const frage = await p.waitForSelector('.frage-box [data-nein]', { timeout: 8000 }).catch(() => null);
    soll(!!frage, `${name}: Frage beim Arbeitsplatz`);
    if (frage) await frage.click();
    const fertig = await p.waitForFunction(() => /Backup erstellt/.test(document.querySelector('#fensterort')?.textContent || '') || /Backup|abgebrochen|Fehler/i.test(document.getElementById('toast')?.textContent || ''), null, { timeout: 30000 }).then(() => true).catch(() => false);
    const lage = await p.evaluate(async () => { const w = await navigator.storage.getDirectory(), lies = async n => { const l = []; for await (const e of (await w.getDirectoryHandle(n)).values()) l.push(e.name); return l; };
      const r = { wahl: window.__wahl, zweiter: await lies('probe-backups'), erster: await lies('probe-pro-tresor'), fenster: document.querySelector('#fensterort')?.textContent || '' };
      await w.removeEntry('probe-pro-tresor', { recursive: true }); await w.removeEntry('probe-backups', { recursive: true }); return r; });
    soll(fertig && lage.wahl === 2, `${name}: „Anderen Speicher wählen“ öffnet die Wahl neu (${lage.wahl}× gewählt)`);
    soll(lage.zweiter.includes('Private-Akte-Backup') && !lage.erster.some(n => /Backup/.test(n)), `${name}: Backup liegt im neu gewählten Speicher (Private-Akte-Backup), nicht im Arbeitsplatz`);
    soll(/Backup erstellt/.test(lage.fenster), `${name}: Fenster „Backup erstellt“`);
    if (await p.$('#fensterort [data-a=zu]')) await p.click('#fensterort [data-a=zu]');

    // 3) Aktenschrank: leer → grau; Termine → Als Nächstes (überfällig zuerst); Bearbeitetes → Zuletzt bearbeitet; Neu
    await p.evaluate(() => mainZeigen());
    soll(!(await p.$('.ak-neu')), `${name}: alte Zeile „Neues“ ist weg`);
    const leer = await p.evaluate(() => ({ jetzt: document.querySelector('[data-als-naechstes] .ak-leer')?.textContent, zb: document.querySelector('[data-zuletzt-bearbeitet] .ak-leer')?.textContent, neu: document.querySelector('[data-neu-feld] .ak-leer')?.textContent }));
    soll(leer.jetzt === 'nichts offen' && leer.zb === 'noch nichts' && leer.neu === 'nichts Neues', `${name}: leere Akte: drei graue Felder (${JSON.stringify(leer)})`);
    await p.evaluate(async () => { const t = window.PrivateAkteTresor, tag = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
      await t.ki.termin({ art: 'frist', titel: 'Probe Frist später', datum: tag(20), uhrzeit: '', docId: null });
      await t.ki.termin({ art: 'frist', titel: 'Probe Steuer überfällig', datum: tag(-3), uhrzeit: '', docId: null });
      await t.ki.termin({ art: 'aufgabe', titel: 'Probe heute anrufen', datum: tag(0), uhrzeit: '', docId: null });
      await t.ki.termin({ art: 'frist', titel: 'Probe Frist in fünf Tagen', datum: tag(5), uhrzeit: '', docId: null });
      await t.ki.termin({ art: 'aufgabe', titel: 'Probe übermorgen', datum: tag(2), uhrzeit: '10:00', docId: null });
      await termineLaden(); mainZeigen(); });
    await p.waitForSelector('[data-als-naechstes] .ak-jetzt-k', { timeout: 8000 }).catch(() => {});
    const jetzt = await p.$$eval('[data-als-naechstes] .ak-jetzt-k', l => l.map(e => [e.querySelector('b').textContent, e.dataset.jetztArt]));
    soll(jetzt.length >= 2 && jetzt[0][0] === 'Probe Steuer überfällig' && jetzt[0][1] === 'overdue', `${name}: Als Nächstes: Überfälliges zuerst (${JSON.stringify(jetzt)})`);
    soll(jetzt.length <= 3, `${name}: Als Nächstes höchstens drei`);
    soll(jetzt.map(x => x[0]).join('|') === 'Probe Steuer überfällig|Probe heute anrufen|Probe übermorgen', `${name}: Als Nächstes der Reihe nach nach Tag (Klaus 03.12.: 8.12. stand vor 4.12.) – ${JSON.stringify(jetzt.map(x => x[0]))}`);
    soll(!!(await p.$('[data-als-naechstes] [data-a=kalender-alle]')), `${name}: „alle ansehen“ führt in den Kalender`);
    // Unterlagen: zwei PDFs mit derselben Herkunfts-Kennung, anderer Inhalt
    const ids = await p.evaluate(async ([a, c]) => { const t = window.PrivateAkteTresor, f = (n, s) => new File([Uint8Array.from(atob(s), x => x.charCodeAt(0))], n, { type: 'application/pdf' });
      const d1 = await t.ablegen(f('Mietvertrag-Probe.pdf', a), { bereich: 'Sonstiges', datum: '2026-01-10', titel: null, notiz: null, text: '' });
      const d2 = await t.ablegen(f('Mietvertrag-Probe-Nachtrag.pdf', c), { bereich: 'Sonstiges', datum: '2026-02-11', titel: null, notiz: null, text: '' });
      await echtLaden(); mainZeigen(); return [d1.id || d1, d2.id || d2]; }, [pdf('a1b2c3d4e5f60718293a4b5c6d7e8f90', 'eins').toString('base64'), pdf('a1b2c3d4e5f60718293a4b5c6d7e8f90', 'zwei').toString('base64')]);
    await p.waitForSelector('[data-neu-feld][data-a=geh]', { timeout: 8000 }).catch(() => {});
    soll(/^\s*Neu/.test(await p.$eval('[data-neu-feld]', e => e.textContent).catch(() => '')) && /2/.test(await p.$eval('[data-neu-feld] .t b', e => e.textContent).catch(() => '')), `${name}: Neu zeigt die zwei neuen Unterlagen`);
    // Stift: neue Dokumentenart eintippen → gespeichert, Zuletzt bearbeitet
    await p.evaluate(() => { s.ansicht = 'eingang'; mainZeigen(); });
    await p.waitForSelector(`[data-reihe="${ids[0]}"]`);
    await p.click(`[data-reihe="${ids[0]}"] [data-a=echt-stift]`);
    await p.fill(`[data-form=zuordnen][data-id="${ids[0]}"] [name=art]`, 'Wohnungsgeberbestätigung');
    soll(await p.$$eval('#estift-arten option', l => l.length) >= 5, `${name}: Arten zur Auswahl`);
    await p.click(`[data-form=zuordnen][data-id="${ids[0]}"] button[type=submit]`);
    await p.waitForTimeout(800);
    const art = await p.evaluate(async id => (await window.PrivateAkteTresor.liste()).find(d => d.id === id)?.notes || '', ids[0]);
    soll(/(Dokument)?[Aa]rt: Wohnungsgeberbestätigung/.test(art), // seit 0.9.54 „Dokumentart:“ wie die Familienakte
       `${name}: neue Dokumentenart gespeichert (${JSON.stringify(art.slice(0, 80))})`);
    await p.evaluate(() => { s.ansicht = 'start'; mainZeigen(); });
    const zb = await p.$eval('[data-zuletzt-bearbeitet]', e => e.textContent).catch(() => '');
    soll(/Mietvertrag-Probe/.test(zb) && !/Nachtrag/.test(zb), `${name}: Zuletzt bearbeitet zeigt die eben geänderte Unterlage (${zb.trim().slice(0, 60)})`);
    soll(!/Mietvertrag-Probe\b(?!-)/.test(await p.$eval('[data-neu-feld]', e => e.textContent).catch(() => '')) || (await p.$eval('[data-neu-feld] .t b', e => e.textContent).catch(() => '')) === '1', `${name}: was zuletzt bearbeitet ist, zählt nicht mehr als neu`);
    // 4) Eingang: ähnlich über die Kennung
    await p.evaluate(() => { s.ansicht = 'eingang'; mainZeigen(); aehnlichRechnen(); });
    const ae = await p.waitForSelector(`[data-aehnlich="${ids[1]}"]`, { timeout: 8000 }).catch(() => null);
    soll(!!ae, `${name}: Eingang: „ähnlich wie …“ an der späteren Fassung`);
    if (ae) {
      soll(/Mietvertrag-Probe/.test(await ae.textContent()), `${name}: nennt die Unterlage in der Akte`);
      soll(await ae.$$eval('button', l => l.map(x => x.dataset.a).join()) === 'aehnlich-auge,aehnlich-beide,aehnlich-loeschen', `${name}: Auge, Beide behalten, Löschen`);
      await p.click(`[data-aehnlich="${ids[1]}"] [data-a=aehnlich-beide]`);
      soll(!(await p.$(`[data-aehnlich="${ids[1]}"]`)) && !(await p.$(`[data-aehnlich="${ids[0]}"]`)), `${name}: „Beide behalten“ nimmt den Hinweis an beiden weg`);
      await p.reload(); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1');
      await p.evaluate(async () => { s.ansicht = 'eingang'; mainZeigen(); await aehnlichRechnen(); mainZeigen(); });
      soll(!(await p.$(`[data-aehnlich="${ids[1]}"]`)), `${name}: „Beide behalten“ gilt nach dem Neuladen`);
    }
    // 5) Ordner: zu große Datei (über 20 MB) und eine ähnliche Datei
    const ordnerLage = await p.evaluate(async (zwei) => {
      const gross = new File([new Uint8Array(21 * 1024 * 1024)], 'Riesenscan.pdf', { type: 'application/pdf' });
      const aehn = new File([Uint8Array.from(atob(zwei), x => x.charCodeAt(0))], 'Mietvertrag-Probe-dritte.pdf', { type: 'application/pdf' });
      const klein = new File(['Hallo'], 'Notiz-Probe.txt', { type: 'text/plain' });
      Object.assign(ord, window.PrivateAkteTresor.organizer.ausStapel('Probe', '', [{ pfad: 'Riesenscan.pdf', datei: gross }, { pfad: 'Mietvertrag-Probe-dritte.pdf', datei: aehn }, { pfad: 'Notiz-Probe.txt', datei: klein }]));
      fOrdner(); return ord.stuecke.map(x => [x.name, !!x.zuGross]); }, pdf('a1b2c3d4e5f60718293a4b5c6d7e8f90', 'drei').toString('base64'));
    soll(JSON.stringify(ordnerLage).includes('["Riesenscan.pdf",true]'), `${name}: Ordner: Datei über 20 MB erkannt`);
    soll(await p.$eval('.ordzeile[data-ord="Riesenscan.pdf"] input[name=d]', i => i.disabled && !i.checked).catch(() => false), `${name}: zu große Datei ist nicht angehakt`);
    soll(!!(await p.$('[data-zu-gross] [data-a=ord-loeschen], .ordzeile[data-ord="Riesenscan.pdf"] [data-a=ord-loeschen]')), `${name}: zu große Datei hat „Löschen“`);
    const oa = await p.waitForSelector('[data-ord-aehnlich="Mietvertrag-Probe-dritte.pdf"]', { timeout: 8000 }).catch(() => null);
    soll(!!oa, `${name}: Ordner: ähnliche Datei bekommt den Hinweis`);
    await p.click('.ordzeile[data-ord="Riesenscan.pdf"] [data-a=ord-loeschen], [data-zu-gross] [data-a=ord-loeschen]').catch(() => {});
    await p.waitForTimeout(300);
    soll(!(await p.$('.ordzeile[data-ord="Riesenscan.pdf"]')) && !(await p.evaluate(() => ord.stuecke.some(x => x.name === 'Riesenscan.pdf'))), `${name}: „Löschen“ nimmt die zu große Datei heraus`);
    if (oa) { await p.click('[data-ord-aehnlich="Mietvertrag-Probe-dritte.pdf"] [data-a=ord-weglassen]');
      soll(await p.$eval('.ordzeile[data-ord="Mietvertrag-Probe-dritte.pdf"] input[name=d]', i => !i.checked).catch(() => false), `${name}: „Weglassen“ nimmt den Haken`); }
    await p.click('#fensterort [data-a=zu]').catch(() => {});

    // 6) Große Schrift (×1,5 wie Androids Schriftgröße): Eingang bleibt im Bild, Knöpfe übereinander nicht
    await p.evaluate(() => { s.ansicht = 'eingang'; echt.stift = null; echt.sb = null; mainZeigen(); });
    // Große Schrift wie Androids Schriftgröße 150 %: jede Schriftgröße in den Stilregeln mal 1,5 (bleibt beim Neuzeichnen erhalten)
    await p.evaluate(() => { const mal = (st) => { const f = st.fontSize; if (/px$/.test(f)) st.fontSize = (parseFloat(f) * 1.5) + 'px'; else if (/^calc|clamp|min|max/.test(f)) st.fontSize = `calc(${f} * 1.5)`; };
      const geh = (rules) => { for (const r of rules) { if (r.style) mal(r.style); if (r.cssRules) geh(r.cssRules); } };
      for (const sh of document.styleSheets) { try { geh(sh.cssRules); } catch { /* fremd */ } } document.documentElement.style.fontSize = '150%'; });
    const gross = await p.evaluate(() => { const iw = document.documentElement.clientWidth, r = [];
      for (const z of document.querySelectorAll('#eingang-liste .ereihe')) { const k = [...z.querySelectorAll(':scope > .ezeilemit button, :scope .eaehnlich button')].map(b => b.getBoundingClientRect()).filter(x => x.width);
        for (const x of k) if (x.right > iw + 1 || x.left < -1) r.push('aus dem Bild');
        for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) { const a = k[i], c = k[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) r.push('überlappt'); } }
      return { zeilen: document.querySelectorAll('#eingang-liste .ereihe').length, rollt: document.documentElement.scrollWidth > iw + 1, r }; });
    soll(gross.zeilen >= 1 && !gross.rollt && !gross.r.length, `${name}: große Schrift: Eingang ohne Seitwärts-Rollen, Knöpfe im Bild und nicht übereinander (${JSON.stringify(gross)})`);
    await p.screenshot({ path: `p/0926-${name}-grosse-schrift.png` });
    // Abgleich Punkt 2: der Steckbrief der untersten Zeile steht nach dem Aufklappen ganz im Bild (große Schrift)
    await p.evaluate(async () => { const t = window.PrivateAkteTresor; for (let i = 1; i <= 14; i++) await t.ablegen(new File(['Eingangsprobe ' + i], `Eingangsprobe-${i}.txt`, { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: null, notiz: null }); await echtLaden(); echt.zeig = 40; s.ansicht = 'eingang'; mainZeigen(); });

    const unten = await p.evaluate(() => { const l = [...document.querySelectorAll('#eingang-liste .ereihe')]; const z = l[l.length - 3]; if (!z) return null;
      let sc = z.parentElement; while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement; sc = sc || document.scrollingElement;
      sc.scrollTop += z.getBoundingClientRect().top - (innerHeight - 70); const t = z.getBoundingClientRect().top; return t > innerHeight - 120 && t < innerHeight - 30 ? z.dataset.reihe : null; });
    if (unten) { await p.click(`[data-reihe="${unten}"] [data-a=echt-auge]`); await p.waitForTimeout(400);
      const lage = await p.evaluate(id => { const r = document.querySelector(`[data-reihe="${CSS.escape(id)}"]`).getBoundingClientRect(), kopf = document.querySelector('.kopf').getBoundingClientRect().bottom; return { top: Math.round(r.top), bottom: Math.round(r.bottom), kopf: Math.round(kopf), h: innerHeight }; }, unten);
      soll(lage.top >= lage.kopf - 2 && (lage.bottom <= lage.h + 2 || lage.top <= lage.kopf + 20), `${name}: aufgeklappter Steckbrief steht im Bild (${JSON.stringify(lage)})`); }
    else soll(false, `${name}: keine Zeile unten im Bild gefunden`);
    soll(!fehler.length, `${name}: keine Fehler (${fehler.join(' | ')})`);
    await ctx.close();
  }
  console.log(`Bausitzung 0.9.26: ${gruen} grün, ${rot.length} rot` + (rot.length ? '\n  ROT: ' + rot.join('\n  ROT: ') : ''));
  await b.close(); process.exit(rot.length ? 1 : 0);
})();
