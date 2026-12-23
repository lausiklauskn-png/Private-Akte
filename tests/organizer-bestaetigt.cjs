// Probe „nur im Organizer Bestätigtes geht in die Akte“ (Datei-Organizer 0.4.44 / Familienakte 2.28.122, Punkt 3c). Die Einordnung liest die Übernahme
// des Klons (lib/organizer-uebernahme.ts: fertig/offen). Erfundene Dateien über die Nachricht „pa-organizer-uebergabe“ (wie aus dem Organizer).
//   A Bereich von dir bestätigt → Haken, „✓ bestätigt“, landet in der Akte
//   B Bereich nur Vorschlag („bitte prüfen“) → kein Haken, gesperrt, roter Grund mit „?“, nicht in der Akte
//   C Bereich bestätigt, aber Feld Betrag „bitte prüfen“ → wie B
//   Auch ein direkter Aufruf mit B legt nichts ab (Fehler mit Grund).
// GEGEN=1: tresor.js hält alles für bestätigt (Stand vor 3c) → rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-bestaetigt.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  let tjs = fs.readFileSync(path.join(__dirname, '..', 'tresor.js'), 'utf8');
  if (GEGEN === '1') { const a = /bestaetigt:![A-Za-z_$][\w$]*\?\.ok\|\|!![A-Za-z_$][\w$]*\?\.fertig/; if (!a.test(tjs)) throw new Error('Gegenprobe greift nicht'); tjs = tjs.replace(a, 'bestaetigt:!0'); }
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  if (GEGEN) await ctx.route('**/tresor.js*', r => r.fulfill({ contentType: 'text/javascript', body: tjs }));
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const q = await ctx.newPage(); const fehler = []; q.on('pageerror', e => fehler.push(e.message));
  await q.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rechtliches.html'));
  const [p] = await Promise.all([ctx.waitForEvent('page'), q.evaluate(() => {
    const datei = n => new File([`Erfundener Brief ${n}`], n, { type: 'text/plain' });
    const d = [datei('A-bestaetigt-Probe.txt'), datei('B-vorschlag-Probe.txt'), datei('C-betrag-offen-Probe.txt')];
    const grund = { pruefstand: 'frei', gesiebt_bis: 'Inhalt', dringlichkeit: 'keine', nummern: [], gruende: {}, kurzfassung: '', paperless: { tags: [] }, kategorie: 'Versicherungen', schriftstueck: 'Brief' };
    const sich = [{ kategorie: 'von dir' }, { kategorie: 'bitte prüfen' }, { kategorie: 'von dir', betrag: 'bitte prüfen' }];
    const index = JSON.stringify({ format: 'datei-organizer-index', fassung: 1, erstellt: '2026-12-16T08:00:00.000Z', app: 'Datei-Organizer', hinweis: '', lernregeln: [], verlauf: [],
      dateien: d.map((f, i) => ({ pfad: f.name, name: f.name, groesse: f.size, ...grund, ...(i === 2 ? { betrag: '12,00 €' } : {}), sicherheit: sich[i] })) });
    addEventListener('message', e => { if (e.data.typ === 'pa-empfang-bereit' && !window.__gesendet) { window.__gesendet = 1;
      e.source.postMessage({ typ: 'pa-organizer-uebergabe', id: 'x1', ordner: 'Probe', index, dateien: d.map(f => ({ kennung: f.name, pfad: f.name, datei: f })), fehlen: [] }, location.origin); } });
    window.open('/?empfang=organizer', 'private-akte');
  })]);
  p.on('pageerror', e => fehler.push(e.message));
  await p.waitForSelector('form[data-form="ordner"]', { timeout: 60000 });
  const zeilen = await p.evaluate(() => [...document.querySelectorAll('.ordzeile')].map(z => { const h = z.querySelector('input[name=d]'); return { name: h.value, an: h.checked, gesperrt: h.disabled, ok: !!z.querySelector('[data-ord-ok]'), offen: z.querySelector('[data-ord-offen]')?.textContent || '', satz: z.querySelector('[data-ord-offen]')?.title || '', mehr: z.querySelector('[data-ord-mehr]')?.dataset.ordMehr || '' }; }));
  const z = n => zeilen.find(x => x.name.startsWith(n)) || {};
  soll(z('A').an && !z('A').gesperrt && z('A').ok && !z('A').offen, 'A bestätigt: Haken, „✓ bestätigt“');
  soll(!z('B').an && z('B').gesperrt && !z('B').ok && /^\?\s*Bereich\?$/.test(z('B').offen.trim()) && /Bereich noch nicht von dir bestätigt/.test(z('B').satz) && /bestätigt/.test(z('B').mehr), `B nur Vorschlag: kein Haken, gesperrt, kurz „Bereich?“ mit „?“, voller Satz im title und hinter ⓘ („${z('B').offen.trim()}“ / „${z('B').satz}“)`);
  soll(!z('C').an && z('C').gesperrt && /^\?\s*Betrag\?$/.test(z('C').offen.trim()) && /Feld Betrag: bitte prüfen/.test(z('C').satz), `C Feld Betrag offen: kein Haken, gesperrt, kurz „Betrag?“, voller Satz im title („${z('C').offen.trim()}“)`);
  soll(await p.evaluate(() => { const a = document.querySelector('[data-ord-alle]'); return !!a && a.checked && !document.querySelector('.fenster p.hinweis') && !!document.querySelector('#ord-wahl .pa-info'); }), '„Alle“-Haken oben, Erklärung hinter ⓘ statt offenem Satz');
  soll(await p.evaluate(() => { const b = document.getElementById('cp-stern'); return !b || getComputedStyle(b).display === 'none'; }), '✦ des Co-Piloten ist weg, solange das Fenster offen ist');
  soll(/2 im Organizer noch nicht bestätigt/.test(await p.locator('#ord-wahl').innerText().catch(() => '')), 'Kopfzeile nennt die Zahl der noch nicht bestätigten Dateien');
  soll((await p.locator('[data-ord-legen]').innerText()).trim() === '1 Datei in die Akte legen', `Knopf nennt, was passiert: nur die angehakte Datei („${(await p.locator('[data-ord-legen]').innerText()).trim()}“)`);
  await p.locator('form[data-form="ordner"] button[type="submit"]').click();
  let namen = [];
  for (let i = 0; i < 60; i++) { namen = await p.evaluate(async () => (await window.PrivateAkteTresor.liste()).map(x => x.originalName).filter(n => /-Probe\.txt$/.test(n))); if (namen.length) break; await p.waitForTimeout(500); }
  await p.waitForTimeout(800);
  namen = await p.evaluate(async () => (await window.PrivateAkteTresor.liste()).map(x => x.originalName).filter(n => /-Probe\.txt$/.test(n)));
  soll(namen.length === 1 && namen[0] === 'A-bestaetigt-Probe.txt', `nur A liegt in der Akte (${namen.join(', ')})`);
  const direkt = await p.evaluate(async () => { const r = await window.PrivateAkteTresor.organizer.uebernehmen([{ name: 'B-vorschlag-Probe.txt', bereich: 'Versicherungen' }]); const l = await window.PrivateAkteTresor.liste(); return { abgelegt: r.abgelegt, fehler: r.fehler, da: l.some(x => x.originalName === 'B-vorschlag-Probe.txt') }; });
  soll(direkt.abgelegt === 0 && !direkt.da && /B-vorschlag-Probe\.txt: .*bestätigt/.test(direkt.fehler.join(' | ')), `direkter Aufruf mit B legt nichts ab (${direkt.fehler.join(' | ')})`);
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
