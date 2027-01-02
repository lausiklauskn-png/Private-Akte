// Probe „Schreiben ohne Verlust“ (18.12.2026, Hinweis HS5/FA zu stift-halten): kurze Änderungen der Hülle (Bereich, Art, Person, Absender,
// Zuordnen) gleichzeitig – keine geht verloren, kein Absender doppelt; ein zweites Fenster, das dazwischen ohne Sperre schreibt, bringt
// die Hülle nicht aus dem Tritt (Wiederholung je Schritt). Erfundene Unterlagen.
// GEGEN=1: Sperre und Wiederholung aus (globalThis.__paSchreibenAlt) → rot. GEGEN=2: alte Wiederholung (6 kurze Versuche, __paErneutAlt) – unter Last
// (LAST=1 hält alle Kerne beschäftigt) gelegentlich rot, die neue nicht. Vorher: python3 -m http.server 8765; dann node tests/schreiben-sperre.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '';
// LAST=1: je Kern ein beschäftigter Nebenprozess (so wurde die alte Wiederholung im Lauf vieler Proben rot)
const last = process.env.LAST === '1' ? require('os').cpus().map(() => require('child_process').spawn(process.execPath, ['-e', 'for(;;){}'], { stdio: 'ignore' })) : [];
process.on('exit', () => last.forEach(k => k.kill()));
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
  const bereit = p => p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  const p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
  if (GEGEN === '1') await p.addInitScript(() => { globalThis.__paSchreibenAlt = true; });
  if (GEGEN === '2') await p.addInitScript(() => { globalThis.__paErneutAlt = true; });
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await bereit(p);

  // A: neun kurze Änderungen gleichzeitig in einer Seite
  const a = await p.evaluate(async () => { const t = window.PrivateAkteTresor, ids = [];
    for (const n of ['A', 'B', 'C']) { const d = await t.ablegen(new File(['Erfundener Brief ' + n], `Sperre-${n}.txt`, { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: null, notiz: null, text: '' }); ids.push(d.id || d); }
    const pid = await t.akten.personAnlegen('Erika Probe'), err = [];
    await Promise.all([
      ...ids.map(id => t.akten.zuordnen(id, { akten: [], personen: [pid], absender: 'Muster Probe GmbH' }).catch(e => err.push(e.message))),
      ...ids.map(id => t.artSetzen(id, 'Probe-Art').catch(e => err.push(e.message))),
      ...ids.map(id => t.bereichSetzen(id, 'Gesundheit').catch(e => err.push(e.message))),
    ]);
    const ak = await t.akten.lesen(), l = await t.liste();
    return { err, orgs: ak.absender.filter(x => x === 'Muster Probe GmbH').length, ok: ids.filter(i => { const x = l.find(z => z.id === i), bz = ak.bezug[i]; return x.category === 'Gesundheit' && /Art: Probe-Art/.test(x.notes || '') && bz?.personen.includes(pid) && bz?.absender.includes('Muster Probe GmbH'); }).length, ids, pid };
  });
  soll(!a.err.length, `keine Änderung abgewiesen (${a.err.length}${a.err[0] ? ': ' + a.err[0].slice(0, 70) : ''})`);
  soll(a.ok === 3, `alle drei Unterlagen tragen Bereich, Art, Person und Absender (${a.ok} von 3)`);
  soll(a.orgs === 1, `der Absender steht genau einmal im Register (${a.orgs})`);

  // B: ein zweites Fenster schreibt ohne Sperre dazwischen (wie Kalender/Glocke); die Hülle wiederholt ihren Schritt
  const p2 = await ctx.newPage(); await p2.addInitScript(() => { globalThis.__paSchreibenAlt = true; });
  await p2.goto(process.env.BASIS || 'http://localhost:8765/'); await bereit(p2);
  const andere = p2.evaluate(async ids => { const t = window.PrivateAkteTresor; let n = 0; const ab = Date.now(); // schreibt, solange das erste Fenster arbeitet, mindestens 4 s und vier Änderungen (auf einem langsamen Rechner kamen in festen 4 s nur drei zustande)
    while (Date.now() - ab < 60000 && (Date.now() - ab < 4000 || n < 4 || !localStorage.getItem('probe-erstes-fertig'))) { for (const id of ids) { await t.artSetzen(id, 'Fenster-' + (n++ % 7)).catch(() => {}); } } return n; }, a.ids);
  const b2 = await p.evaluate(async ({ ids }) => { const t = window.PrivateAkteTresor, err = []; const pid2 = await t.akten.personAnlegen('Max Probe').catch(e => { err.push(e.message); return null; });
    for (let r = 0; r < 3; r++) for (const id of ids) {
      await t.akten.zuordnen(id, { akten: [], personen: pid2 ? [pid2] : [], absender: 'Zweite Probe AG' }).catch(e => err.push(e.message));
      await t.bereichSetzen(id, r % 2 ? 'Wohnen' : 'Finanzen').catch(e => err.push(e.message));
    }
    localStorage.setItem('probe-erstes-fertig', '1'); const ak = await t.akten.lesen(), l = await t.liste();
    return { err, ok: ids.filter(i => { const x = l.find(z => z.id === i), bz = ak.bezug[i]; return x.category === 'Finanzen' && bz?.personen.includes(pid2) && bz?.absender.includes('Zweite Probe AG'); }).length };
  }, { ids: a.ids });
  const n2 = await andere;
  soll(n2 > 3, `das zweite Fenster hat dazwischen geschrieben (${n2} Änderungen)`);
  soll(!b2.err.length, `die Hülle verliert dabei keinen Schritt (${b2.err.length}${b2.err[0] ? ': ' + b2.err[0].slice(0, 70) : ''})`);
  soll(b2.ok === 3, `Person, Absender und Bereich kommen an (${b2.ok} von 3)`);
  // C: die Wiederholung selbst, mit gestelltem Vorgang (unter Last traf es 1 von 10 Läufen – hier sicher nachgestellt)
  const c = await p.evaluate(async () => { const w = window.PrivateAkteTresor._registerErneut, aus = {};
    let n = 0; const t0 = Date.now();
    try { await w(async () => { if (++n <= 8) throw new Error('Das Register wurde zwischenzeitlich von einem anderen Vorgang oder einem zweiten Fenster geändert (Stand 9 statt 8).'); return 'ok'; }); aus.konflikt = 'ok'; } catch { aus.konflikt = 'aufgegeben nach ' + n; }
    aus.ms = Date.now() - t0;
    let m = 0; try { await w(async () => { if (++m <= 1) { const e = new Error('The requested file could not be read, typically due to permission problems that have occurred after a reference to a file was acquired.'); e.name = 'NotReadableError'; throw e; } return 'ok'; }); aus.lesen = 'ok'; } catch { aus.lesen = 'Fehler'; }
    let k = 0; try { await w(async () => { k++; throw new Error('Speicher voll'); }); } catch { aus.fremd = k; }
    return aus; });
  soll(c.konflikt === 'ok', `acht Abweisungen hintereinander übersteht die Wiederholung (${c.konflikt}, ${c.ms} ms)`);
  soll(c.ms < 12000, `und gibt nicht ewig nach (${c.ms} ms)`);
  soll(c.lesen === 'ok', `ein Lesefehler, während ein zweites Fenster das Register ersetzt, wird wiederholt (${c.lesen})`);
  soll(c.fremd === 1, `ein anderer Fehler wird nicht wiederholt (${c.fremd} Versuch)`);
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
