// Probe „Index-Feld vorgang → Akte“ (Datei-Organizer 0.4.44 / Familienakte 2.28.122, Punkt 3b, Vorbild FA #391). In der Privaten Akte heißt der
// Vorgang „Akte“ (Datensatz case, Art „Akte“). Beim Übernehmen: offene Akte gleichen Namens (Groß/klein, Leerzeichen egal) wird genommen,
// sonst EINE angelegt – je Name nur einmal, auch über mehrere Dateien; seit 0.9.69 nur, wenn mindestens zwei nicht alte Briefe den Namen tragen. Archivierte Akten zählen nicht. Erfundene Dateien.
// GEGEN=1: tresor.js sucht keine vorhandene Akte (legt immer neu an) → rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-vorgang.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  let tjs = fs.readFileSync(path.join(__dirname, '..', 'tresor.js'), 'utf8');
  if (GEGEN === '1') { const a = /let ([A-Za-z_$][\w$]*)=[A-Za-z_$][\w$]*\([A-Za-z_$][\w$]*,[A-Za-z_$][\w$]*\)\?\.id;if\(!\1\)\{if\(![A-Za-z_$][\w$]*\.has\([A-Za-z_$][\w$]*\)\)continue;/; if (!a.test(tjs)) throw new Error('Gegenprobe greift nicht'); tjs = tjs.replace(a, (m, v) => `let ${v}=void 0;if(!${v}){`); }
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  if (GEGEN) await ctx.route('**/tresor.js*', r => r.fulfill({ contentType: 'text/javascript', body: tjs }));
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  const r = await p.evaluate(async () => {
    const t = window.PrivateAkteTresor;
    const da = await t.akten.akteAnlegen('Kfz-Versicherung 2026', null);
    const alt = await t.akten.akteAnlegen('Alte Akte Probe', null); await t.akten.entfernen(alt);
    const vor = tage => new Date(Date.now() - tage * 864e5).toISOString().slice(0, 10);
    const datei = (n, inhalt) => new File([inhalt], n, { type: 'text/plain' });
    const d = [datei('Beitrag-Probe.txt', 'Erfundener Beitragsbrief'), datei('Schaden-Probe.txt', 'Erfundene Schadenmeldung'), datei('Garten-1-Probe.txt', 'Gartenbrief eins'),
      datei('Garten-2-Probe.txt', 'Gartenbrief zwei'), datei('Alt-Probe.txt', 'Brief zur alten Akte'), datei('Alt-2-Probe.txt', 'Noch ein Brief zur alten Akte'), datei('Ohne-Probe.txt', 'Brief ohne Vorgang')];
    const vg = ['kfz-versicherung   2026', 'Kfz-Versicherung 2026', 'Gartenpacht Probe', 'gartenpacht probe', 'Alte Akte Probe', 'Alte Akte Probe', ''];
    const index = JSON.stringify({ format: 'datei-organizer-index', fassung: 1, erstellt: '2026-12-16T08:00:00.000Z', app: 'Datei-Organizer', hinweis: '', lernregeln: [], verlauf: [],
      dateien: d.map((f, i) => ({ pfad: f.name, name: f.name, groesse: f.size, pruefstand: 'frei', gesiebt_bis: 'Inhalt', dringlichkeit: 'keine', nummern: [], gruende: {}, kurzfassung: '', paperless: { tags: [] },
        kategorie: 'Versicherungen', schriftstueck: 'Brief', sicherheit: { kategorie: 'von dir' }, datum: vor(i === 3 ? 300 : 40), ...(vg[i] ? { vorgang: vg[i] } : {}) })) });
    const st = t.organizer.ausStapel('Probe', index, d.map(f => ({ pfad: f.name, datei: f })));
    const e = await t.organizer.uebernehmen(st.stuecke.map(x => ({ name: x.name, bereich: x.bereich || 'Sonstiges' })));
    const a = await t.akten.lesen(), l = await t.liste(), id = n => l.find(x => x.originalName === n)?.id;
    const inAkte = (n, titel) => { const ak = a.akten.filter(x => x.titel.toLowerCase().replace(/\s+/g, ' ') === titel.toLowerCase()); return ak.length === 1 && (a.bezug[id(n)]?.akten || []).includes(ak[0].id); };
    const zahl = titel => a.akten.filter(x => x.titel.toLowerCase().replace(/\s+/g, ' ') === titel.toLowerCase()).length;
    return { e: { akten: e.akten, neu: e.aktenNeu, fehler: e.fehler }, vorhandeneGenommen: inAkte('Beitrag-Probe.txt', 'Kfz-Versicherung 2026') && (a.bezug[id('Beitrag-Probe.txt')]?.akten || []).includes(da),
      zweite: inAkte('Schaden-Probe.txt', 'Kfz-Versicherung 2026'), kfz: zahl('Kfz-Versicherung 2026'), garten: zahl('Gartenpacht Probe'),
      garten1: inAkte('Garten-1-Probe.txt', 'Gartenpacht Probe'), garten2: inAkte('Garten-2-Probe.txt', 'Gartenpacht Probe'),
      altNeu: inAkte('Alt-Probe.txt', 'Alte Akte Probe') && !(a.bezug[id('Alt-Probe.txt')]?.akten || []).includes(alt), ohne: (a.bezug[id('Ohne-Probe.txt')]?.akten || []).length,
      zeile: st.stuecke.find(x => x.name === 'Garten-1-Probe.txt')?.vorgang };
  });
  soll(r.vorhandeneGenommen, 'vorhandene offene Akte „Kfz-Versicherung 2026“ wird genommen (andere Schreibweise im Index)');
  soll(r.kfz === 1, `keine zweite Akte „Kfz-Versicherung 2026“ (${r.kfz})`);
  soll(r.zweite, 'zweite Datei mit demselben Vorgang liegt in derselben Akte');
  soll(r.garten === 1 && r.garten1 && r.garten2, `neuer Vorgang „Gartenpacht Probe“: genau EINE Akte für beide Dateien (${r.garten})`);
  soll(r.altNeu, 'archivierte Akte gleichen Namens zählt nicht – eine neue offene Akte wird angelegt');
  soll(r.ohne === 0, 'Datei ohne Vorgang kommt in keine Akte');
  soll(r.e.neu === 2 && !r.e.fehler.length, `Ergebnis: 2 neue Akten, keine Fehler (${r.e.neu}, ${r.e.fehler.join(' | ')})`);
  soll(r.zeile === 'Gartenpacht Probe', 'Fenster „Ordner in die Akte legen“ kennt den Vorgang je Datei');
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
