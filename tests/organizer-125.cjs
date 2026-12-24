// Probe „Ziele Familienakte ↔ Private Akte“ (Runde 2.28.125, HS5 18.12.2026; Spiegelbild zu Familienakte #423). Pro-Tresor gestellt, erfundene Dateien.
//   A Annahme: die Familienakte legt Bestätigtes + organizer-index.json (gleicher Bezug) ins Fach eingang-private-akte → die Akte holt genau diese
//     Übergabe (eine fremde mit anderem Bezug bleibt liegen), Titel/Bereich/Beträge kommen aus dem Index, quittiert wird nur die Übergabe.
//   B Erneute Übergabe derselben Datei aktualisiert das vorhandene Dokument (keine Dublette); von Hand geänderter Bereich bleibt.
//   C Beträge mit Rolle: Hauptbetrag „Auszahlung 1.799,85 €“, weitere in „Beträge“.
//   D Ziel „Familienakte“: DO_RAHMEN.ziele/zielBereit; uebergeben({…, ziel:"familienakte"}) legt Bestätigtes + Index ins Fach eingang-familienakte,
//     Unbestätigtes bleibt („unbestaetigt“), nichts kommt in die Private Akte; ohne offenen Tresor ein Grund.
//   E (0.9.57, HS5 21.12.2026) drittes Ziel „Private Brain Pro“: dasselbe mit ziel "private-brain" ins Fach eingang-private-brain.
// GEGEN=1: alte Stände (__zieleAlt, __organizerAktualisierenAlt) → rot. GEGEN=2: app.js nimmt den Index der Familienakte nicht → rot.
// GEGEN=3 (0.9.68): fehlende Sortierung verschwiegen, Pfad mit Ordner im Index, alte Kennung im Tresor, gleicher Name + gleiche Größe gilt als dieselbe Datei → F und G rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-125.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport:{ width:1280, height:900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  if (GEGEN === '1') await ctx.addInitScript(() => { if (window === window.top) Object.assign(window, { __zieleAlt:true, __organizerAktualisierenAlt:true }); });
  if (GEGEN === '3') for (const [datei, l] of [['tresor.js', [['stand:"fehler",text:"Die Sortierung', 'stand:"abgelegt",text:"Die Sortierung'], ['andereDatei:!0', 'andereDatei:!1'], [/pfad:[A-Za-z_$][\w$]*\.name\}\)/, 'x:1})']]], ['app.js', [['transferId:`pa-${kenn}`', 'transferId:`pa-${sha.slice(0, 40)}`']]]]) {
    let js = fs.readFileSync(path.join(__dirname, '..', datei), 'utf8'); for (const [a, n] of l) { const neu = js.replace(a, n); if (neu === js) throw new Error('Gegenprobe greift nicht: ' + a); js = neu; }
    await ctx.route(new RegExp('/' + datei.replace('.', '\\.') + '(\\?|$)'), r => r.fulfill({ contentType:'text/javascript', body:js })); }
  if (GEGEN === '2') { let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'); const a = "(v.quelle === 'datei-organizer' || v.quelle === 'familienakte')"; if (!js.includes(a)) throw new Error('Gegenprobe greift nicht'); js = js.replace(a, "v.quelle === 'datei-organizer'"); await ctx.route('**/app.js*', r => r.fulfill({ contentType:'text/javascript', body:js })); }
  const p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 });

  // Gestellter Pro-Tresor: Eingang = Liste mit Vertrag, lesen = Base64, quittieren/senden werden gebucht
  await p.evaluate(() => {
    window.__tresor = { items:[], daten:{}, quittiert:[], gesendet:[], offen:true };
    const b64 = s => btoa(unescape(encodeURIComponent(s)));
    window.__legen = (eintraege) => { for (const e of eintraege) { const id = 'E' + (window.__tresor.items.length + 1); window.__tresor.items.push({ entryId:id, vertrag:{ name:e.name, mime:e.mime || 'text/plain', quelle:e.quelle, bezug:e.bezug, groesse:new TextEncoder().encode(e.inhalt).length, sha256:'s' + id } }); /* die Größe nennt der echte Vertrag immer (Uebergaben.vertrag) */ window.__tresor.daten[id] = b64(e.inhalt); } };
    window.Capacitor = { isNativePlatform: () => true, Plugins: { PaTresor: {
      zustand: async () => ({ status: window.__tresor.offen ? 'offen' : 'gesperrt' }),
      eingang: async () => ({ items: window.__tresor.items.filter(e => !window.__tresor.quittiert.includes(e.entryId)) }),
      lesen: async ({ entryId }) => ({ data: window.__tresor.daten[entryId] }),
      quittieren: async ({ entryId }) => { window.__tresor.quittiert.push(entryId); },
      senden: async (o) => { const bin = atob(o.data); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', u))].map(x => x.toString(16).padStart(2, '0')).join('');
        window.__tresor.gesendet.push({ ziel:o.ziel, name:o.name, bezug:o.bezug, documentId:o.documentId, transferId:o.transferId, inhalt:new TextDecoder().decode(u) }); return { entryId:'S' + window.__tresor.gesendet.length, sha256:sha, size:u.length, stand:'weitergegeben' }; },
    } } };
    tresorEing.zuletzt = Date.now();
  });
  const index = (eintraege, heute) => JSON.stringify({ format:'datei-organizer-index', fassung:1, erstellt:`${heute}T08:00:00.000Z`, app:'Datei-Organizer', hinweis:'', lernregeln:[], verlauf:[],
    dateien: eintraege.map(e => ({ pfad:e.name, name:e.name, groesse:Buffer.byteLength(e.inhalt), pruefstand:'frei', gesiebt_bis:'Inhalt', dringlichkeit:'keine', nummern:[], gruende:{}, kurzfassung:'', paperless:{ tags:[] },
      kategorie:e.kategorie, sicherheit:{ kategorie:'von dir' }, titel:e.titel, datum:e.datum, schriftstueck:e.art, absender:e.absender, ...(e.betraege ? { betraege:e.betraege } : {}) })) });
  const heute = new Date().toISOString().slice(0, 10);
  const post = { name:'Lohn-Probe.txt', inhalt:'Erfundene Gehaltsabrechnung Probe', kategorie:'Arbeit & Beruf', titel:'Gehaltsabrechnung · Muster Werk AG · 30.11.2026', datum:'2026-11-30', art:'Gehaltsabrechnung', absender:'Muster Werk AG',
    betraege:[{ rolle:'brutto', cent:250000 }, { rolle:'auszahlung', cent:179985, haupt:true }] };
  const strom = { name:'Strom-Probe.txt', inhalt:'Erfundene Stromrechnung Probe', kategorie:'Haus & Wohnung', titel:'Rechnung · Stadtwerke Probe · 05.03.2026', datum:'2026-03-05', art:'Rechnung', absender:'Stadtwerke Probe' };
  const holen = async () => { await p.evaluate(() => tresorEingangHolen(true)); await p.waitForSelector('form[data-form=ordner]', { timeout:15000 }).catch(() => {}); };
  const ablegen = async () => { const da = await p.$('form[data-form=ordner]'); if (!da) return false; await p.evaluate(() => document.querySelectorAll('form[data-form=ordner] input[name=d]').forEach(i => { if (!i.disabled) i.checked = true; }));
    await p.click('form[data-form=ordner] button[type=submit]'); await p.waitForFunction(() => !document.querySelector('form[data-form=ordner]'), null, { timeout:30000 }).catch(() => {}); return true; };
  const doks = () => p.evaluate(async () => (await window.PrivateAkteTresor.liste()).filter(x => /-Probe\.txt$/.test(x.originalName)).map(x => ({ id:x.id, n:x.originalName, titel:x.titel, bereich:x.category, datum:x.documentDate, betraege:x.betraege || null })));

  // ── A: Annahme aus der Familienakte ──
  await p.evaluate(([a, c, idx]) => { window.__legen([{ ...a, quelle:'familienakte', bezug:'organizer-U1' }, { ...c, quelle:'familienakte', bezug:'organizer-U1' },
    { name:'organizer-index.json', mime:'application/json', quelle:'familienakte', bezug:'organizer-U1', inhalt:idx }, { name:'Fremd-Probe.txt', quelle:'workflow-pdf-pro', bezug:'scan-9', inhalt:'Erfundener Scan' }]); },
    [{ name:post.name, inhalt:post.inhalt }, { name:strom.name, inhalt:strom.inhalt }, index([post, strom], heute)]);
  await holen();
  const stuecke = await p.evaluate(() => (ord.stuecke || []).map(x => x.name).sort());
  soll(stuecke.join() === 'Lohn-Probe.txt,Strom-Probe.txt', `holt genau die Übergabe mit dem Index (gleicher Bezug), die fremde bleibt liegen (${stuecke.join(', ')})`);
  await ablegen();
  let d = await doks(); const lohn = d.find(x => x.n === post.name), rechnung = d.find(x => x.n === strom.name);
  soll(!!lohn && lohn.titel === post.titel && lohn.bereich === 'Arbeit & Beruf' && lohn.datum === '2026-11-30', `Titel, Bereich, Datum aus dem Index der Familienakte („${lohn && lohn.titel}“, ${lohn && lohn.bereich}, ${lohn && lohn.datum})`);
  soll(!!rechnung && rechnung.bereich === 'Haus & Wohnung', `zweite Datei mit ihrem Bereich (${rechnung && rechnung.bereich})`);
  await p.waitForFunction(() => window.__tresor.quittiert.length >= 3, null, { timeout:15000 }).catch(() => {}); // quittiert wird nach dem Schließen des Fensters (nach echtLaden)
  const q = await p.evaluate(() => window.__tresor.quittiert.slice().sort());
  soll(q.join() === 'E1,E2,E3', `quittiert: die zwei Dateien und der Index, nicht die fremde Übergabe (${q.join(', ')})`);
  soll(!d.find(x => x.n === 'Fremd-Probe.txt'), 'die fremde Übergabe ist nicht mit abgelegt');

  // ── C: Beträge mit Rolle ──
  soll(!!lohn && Array.isArray(lohn.betraege) && lohn.betraege[0].rolle === 'auszahlung' && lohn.betraege[0].haupt && lohn.betraege.length === 2, `Beträge am Dokument, Hauptbetrag vorn (${JSON.stringify(lohn && lohn.betraege)})`);
  const sb = await p.evaluate(async id => { const t = window.PrivateAkteTresor; const doc = (await t.liste()).find(x => x.id === id); return { haupt: t.betraege.haupt(doc), alle: t.betraege.alle(doc) }; }, lohn && lohn.id);
  soll(sb.haupt === 'Auszahlung 1.799,85 €' && sb.alle.join(' · ') === 'Auszahlung 1.799,85 € · Brutto 2.500,00 €', `Anzeige: Hauptbetrag mit Rolle, alle Beträge (${JSON.stringify(sb)})`);
  const karte = await p.evaluate(async id => { echt.sb = id; mainZeigen(); await new Promise(r => setTimeout(r, 300)); const el = document.querySelector('.angaben'); return el ? el.textContent : ''; }, lohn && lohn.id).catch(() => '');
  soll(/Auszahlung 1\.799,85 €/.test(karte) && /Brutto 2\.500,00 €/.test(karte), `Steckbrief zeigt „Auszahlung 1.799,85 €“ und „Brutto 2.500,00 €“ (${karte.slice(0, 160)})`);

  // ── B: erneute Übergabe aktualisiert, von Hand Geändertes bleibt ──
  await p.evaluate(async id => window.PrivateAkteTresor.bereichSetzen(id, 'Finanzen & Konten'), lohn && lohn.id);
  const post2 = { ...post, titel:'Gehaltsabrechnung · Muster Werk AG · 30.11.2026 · korrigiert', kategorie:'Arbeit & Beruf', betraege:[{ rolle:'auszahlung', cent:180000, haupt:true }] };
  await p.evaluate(([a, idx]) => window.__legen([{ ...a, quelle:'familienakte', bezug:'organizer-U2' }, { name:'organizer-index.json', mime:'application/json', quelle:'familienakte', bezug:'organizer-U2', inhalt:idx }]),
    [{ name:post.name, inhalt:post.inhalt }, index([post2], heute)]);
  await holen(); await ablegen();
  d = await doks(); const lohn2 = d.filter(x => x.n === post.name);
  soll(lohn2.length === 1 && lohn2[0].id === (lohn && lohn.id), `dieselbe Datei noch einmal → dasselbe Dokument, keine Dublette (${lohn2.length})`);
  soll(lohn2.length === 1 && lohn2[0].titel === post2.titel && lohn2[0].betraege && lohn2[0].betraege[0].cent === 180000, `Titel und Beträge aus der neuen Übergabe („${lohn2[0] && lohn2[0].titel}“)`);
  soll(lohn2.length === 1 && lohn2[0].bereich === 'Finanzen & Konten', `von Hand geänderter Bereich bleibt (${lohn2[0] && lohn2[0].bereich})`);

  // ── D: Ziel „Familienakte“ aus dem Organizer im Rahmen ──
  const vorher = (await doks()).length;
  await p.evaluate(() => fRahmen('organizer'));
  let f = null; for (let i = 0; i < 120 && !f; i++) { f = p.frames().find(x => /datei-organizer/.test(x.url()) && x !== p.mainFrame()); if (!f) await p.waitForTimeout(250); }
  await f.waitForFunction(() => !!window.DO_RAHMEN, null, { timeout:30000 });
  const z = await f.evaluate(async () => { const R = window.DO_RAHMEN; if (!R.ziele || !R.zielBereit) return null;
    const ids = R.ziele.map(x => x.id + (x.ueber ? '/' + x.ueber : '')); const pa = await R.zielBereit('private-akte'); const fa = await R.zielBereit('familienakte');
    parent.__tresor.offen = false; const zu = await R.zielBereit('familienakte'); parent.__tresor.offen = true; return { ids, pa, fa, zu }; });
  soll(!!z && z.ids.join() === 'private-akte,familienakte/pro-tresor,private-brain/pro-tresor', `DO_RAHMEN.ziele: Private Akte, Familienakte und Private Brain Pro über den Pro-Tresor (${z && z.ids.join(', ')})`);
  soll(!!z && z.pa.ok && z.fa.ok && !z.zu.ok && /Pro-Tresor/.test(z.zu.grund || ''), `zielBereit: offen → ok, gesperrt → Grund („${z && z.zu.grund}“)`);
  // Zielwahl-Oberfläche des Organizers (DO #186): zugeklappt eine Zeile, aufgeklappt ein Haken je Ziel; Familienakte gesperrt mit Grund, solange der Tresor zu ist
  await p.evaluate(() => { window.__tresor.offen = false; });
  await f.waitForSelector('[data-ziele-wahl] [data-ziel-aendern]', { timeout:15000 }).catch(() => {});
  await f.evaluate(() => document.querySelector('[data-ziele-wahl] [data-ziel-aendern]')?.click());
  await f.waitForSelector('[data-ziel-haken="familienakte"]', { timeout:8000 }).catch(() => {});
  await f.waitForSelector('[data-ziel-grund="familienakte"]', { timeout:8000 }).catch(() => {});
  const wahl = await f.evaluate(() => ({ haken: [...document.querySelectorAll('[data-ziel-haken]')].map(e => e.getAttribute('data-ziel-haken')), grund: document.querySelector('[data-ziel-grund="familienakte"]')?.textContent || '' }));
  await p.evaluate(() => { window.__tresor.offen = true; });
  soll(wahl.haken.join() === 'private-akte,familienakte,private-brain' && /Pro-Tresor/.test(wahl.grund), `Zielwahl im Organizer: Haken für alle drei Ziele, Familienakte mit Grund gesperrt (${JSON.stringify(wahl)})`);
  const unbest = { ...strom, name:'Offen-Probe.txt', inhalt:'Erfundener unsicherer Brief' };
  const r = await f.evaluate(async ([a, c, idx]) => {
    const R = window.DO_RAHMEN; parent.__tresor.gesendet = [];
    const j = JSON.parse(idx); j.dateien[1].sicherheit = { kategorie:'bitte prüfen' }; j.dateien[1].pruefstand = 'bitte prüfen';
    return R.uebergeben({ ordner:'Probe', index:JSON.stringify(j), dateien:[{ pfad:a.name, datei:new File([a.inhalt], a.name, { type:'text/plain' }) }, { pfad:c.name, datei:new File([c.inhalt], c.name, { type:'text/plain' }) }], fehlen:[], ziel:'familienakte' });
  }, [{ name:'Neu-Probe.txt', inhalt:'Erfundener neuer Brief' }, { name:unbest.name, inhalt:unbest.inhalt }, index([{ ...strom, name:'Neu-Probe.txt', inhalt:'Erfundener neuer Brief' }, unbest], heute)]);
  const gesendet = await p.evaluate(() => window.__tresor.gesendet.map(g => ({ ziel:g.ziel, name:g.name, bezug:g.bezug, doc:g.documentId, idx: g.name === 'organizer-index.json' ? JSON.parse(g.inhalt).dateien.map(e => e.pfad) : null })));
  const je = (r && r.je) || [];
  soll(gesendet.length === 2 && gesendet.every(g => g.ziel === 'familienakte' && /^organizer-/.test(g.bezug) && g.bezug === gesendet[0].bezug) && gesendet[0].name === 'Neu-Probe.txt' && /^organizer:[0-9a-f]{32}$/.test(gesendet[0].doc),
    `ins Fach der Familienakte: die bestätigte Datei, dann der Index, gleicher Bezug (${JSON.stringify(gesendet.map(g => [g.ziel, g.name, g.bezug]))})`);
  soll(gesendet[1] && gesendet[1].name === 'organizer-index.json' && JSON.stringify(gesendet[1].idx) === '["Neu-Probe.txt"]', `der Index trägt nur die übergebene Datei (${JSON.stringify(gesendet[1] && gesendet[1].idx)})`);
  soll(je.some(x => x.name === 'Neu-Probe.txt' && x.stand === 'abgelegt') && je.some(x => x.name === 'Offen-Probe.txt' && x.stand === 'unbestaetigt'), `Antwort je Datei: abgelegt / unbestaetigt (${JSON.stringify(je.map(x => [x.name, x.stand]))})`);
  soll((await doks()).length === vorher, 'nichts kommt in die Private Akte');

  // ── E: drittes Ziel „Private Brain Pro“ (0.9.57) ──
  const pbZu = await f.evaluate(async () => { if (!window.DO_RAHMEN.zielBereit) return { ok:true, grund:'kein Haken' }; parent.__tresor.offen = false; const r = await window.DO_RAHMEN.zielBereit('private-brain'); parent.__tresor.offen = true; return r; });
  soll(!pbZu.ok && /Private Brain Pro/.test(pbZu.grund || '') && /Pro-Tresor/.test(pbZu.grund || ''), `zielBereit("private-brain") gesperrt → Grund („${pbZu.grund}“)`);
  const r2 = await f.evaluate(async ([a, idx]) => {
    parent.__tresor.gesendet = [];
    return window.DO_RAHMEN.uebergeben({ ordner:'Probe', index:idx, dateien:[{ pfad:a.name, datei:new File([a.inhalt], a.name, { type:'text/plain' }) }], fehlen:[], ziel:'private-brain' });
  }, [{ name:'PB-Probe.txt', inhalt:'Erfundene Notiz für Private Brain' }, index([{ ...strom, name:'PB-Probe.txt', inhalt:'Erfundene Notiz für Private Brain' }], heute)]);
  const g2 = await p.evaluate(() => window.__tresor.gesendet.map(g => ({ ziel:g.ziel, name:g.name, bezug:g.bezug, idx: g.name === 'organizer-index.json' ? JSON.parse(g.inhalt).dateien.map(e => e.pfad) : null })));
  soll(g2.length === 2 && g2.every(g => g.ziel === 'private-brain' && g.bezug === g2[0].bezug) && g2[0].name === 'PB-Probe.txt' && g2[1].name === 'organizer-index.json' && JSON.stringify(g2[1].idx) === '["PB-Probe.txt"]',
    `ins Fach von Private Brain Pro: die Datei, dann der Index mit genau ihr (${JSON.stringify(g2.map(g => [g.ziel, g.name]))})`);
  soll(!!r2 && r2.ok && /an Private Brain Pro übergeben/.test(r2.text || '') && (r2.je || []).some(x => x.name === 'PB-Probe.txt' && x.stand === 'abgelegt'), `Antwort „… an Private Brain Pro übergeben“ (${r2 && r2.text})`);
  soll((await doks()).length === vorher, 'auch hier kommt nichts in die Private Akte');

  // ── F: Unterordner, Sortierung geht nicht mit, zweiter Versuch (0.9.68) ──
  const ordnerDatei = { name:'Scan-07.txt', inhalt:'Erfundener Brief aus einem Unterordner' };
  const senden = () => f.evaluate(async ([a, idx]) => { const j = JSON.parse(idx); j.dateien[0].pfad = 'Scans/' + a.name;
    return window.DO_RAHMEN.uebergeben({ ordner:'Probe', index:JSON.stringify(j), dateien:[{ pfad:'Scans/' + a.name, datei:new File([a.inhalt], a.name, { type:'text/plain' }) }], fehlen:[], ziel:'familienakte' }); },
    [ordnerDatei, index([{ ...strom, name:ordnerDatei.name, inhalt:ordnerDatei.inhalt }], heute)]);
  await p.evaluate(() => { const T = window.Capacitor.Plugins.PaTresor; window.__tresor.gesendet = []; window.__sendenEcht = T.senden; T.senden = o => o.name === 'organizer-index.json' ? Promise.reject(new Error('Nicht weitergegeben.')) : window.__sendenEcht(o); });
  const r3 = await senden();
  soll(!!r3 && !r3.ok && (r3.je || []).length === 1 && r3.je[0].stand === 'fehler' && /Sortierung/.test(r3.je[0].text), `Sortierung kam nicht mit: keine Datei gilt als übergeben, sie bleibt im Organizer (${JSON.stringify(r3 && r3.je)})`);
  await p.evaluate(() => { window.Capacitor.Plugins.PaTresor.senden = window.__sendenEcht; });
  const r4 = await senden(), g4 = await p.evaluate(() => window.__tresor.gesendet.map(g => ({ name:g.name, bezug:g.bezug, id:g.transferId, idx: g.name === 'organizer-index.json' ? JSON.parse(g.inhalt).dateien[0] : null })));
  soll(!!r4 && r4.ok && g4.length === 3 && g4.every(g => g.bezug === g4[0].bezug) && g4[0].id === g4[1].id, `zweiter Versuch: gleicher Bezug, der Tresor erkennt die Datei wieder (${JSON.stringify(g4.map(g => [g.name, g.bezug === g4[0].bezug]))})`);
  soll(!!g4[2] && !!g4[2].idx && g4[2].idx.pfad === ordnerDatei.name && g4[2].idx.groesse === Buffer.byteLength(ordnerDatei.inhalt) && /^[0-9a-f]{64}$/.test(g4[2].idx.sha256 || '') && !!g4[2].idx.kategorie, `Datei aus einem Unterordner: die Angaben gehen flach mit Name, Größe und Prüfsumme mit (${JSON.stringify(g4[2] && g4[2].idx && [g4[2].idx.pfad, g4[2].idx.groesse])})`);
  await senden(); const g5 = await p.evaluate(() => window.__tresor.gesendet.map(g => g.transferId));
  soll(g5.length === 5 && g5[3] !== g5[0], 'danach dieselbe Datei als neue Übergabe: eigene Kennung, kein Konflikt im Tresor');

  // ── G: zwei verschiedene Dateien mit gleichem Namen und gleicher Größe (0.9.68) ──
  const zwei = await p.evaluate(async idx => { const t = window.PrivateAkteTresor.organizer, aus = [];
    for (const [i, inhalt] of ['Erfundener Brief Alpha 1', 'Erfundenes Blatt Beta 22'].entries()) { const j = JSON.parse(idx), pfad = `Ordner${i}/Scan-gleich.txt`; j.dateien[0].pfad = pfad; j.dateien[0].groesse = inhalt.length;
      const r = t.ausStapel('Probe', JSON.stringify(j), [{ pfad, datei:new File([inhalt], 'Scan-gleich.txt', { type:'text/plain' }), text:inhalt }]), x = await t.uebernehmen(r.stuecke.map(s => ({ name:s.name, bereich:'Haus & Wohnung' }))); aus.push([x.abgelegt, x.schonDa, x.nicht.length]); }
    return { aus, n:(await window.PrivateAkteTresor.liste()).filter(d => d.originalName === 'Scan-gleich.txt').length }; }, index([{ ...strom, name:'Scan-gleich.txt', inhalt:'x' }], heute));
  soll(zwei.n === 2 && zwei.aus.every(x => x[0] === 1), `gleicher Name, gleiche Größe, anderer Inhalt: beide liegen in der Akte (${JSON.stringify(zwei)})`);
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
