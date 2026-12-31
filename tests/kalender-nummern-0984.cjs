// Nummern des Gerätekalenders bleiben auf ihrem Gerät (Fund HS-NEU 31.12.2026, seit 0.9.83): Android zählt Kalender und Termine je Gerät. Kam eine Frist mit der Nummer „42“ über den Abgleich der Briefe auf das andere Gerät,
// löschte oder änderte die App dort den Termin 42, einen ganz anderen. Ganzer Weg: zwei Browser, der echte Briefkasten, der echte Kalender der Akte, Gerätekalender gestellt. Alles erfunden, kein echtes Gerät.
// Vorher: python3 -m http.server 8765; dann node tests/kalender-nummern-0984.cjs   Code 1 = etwas ist rot.
const { chromium } = require('playwright'), BASIS = process.env.BASIS || 'http://localhost:8765/', ZUGANG = '7K4M-P2QX-9TRB';
(async () => {
  const { briefkastenStarten } = await import('./briefkasten/server.mjs'), S = await briefkastenStarten({ herkunft: new URL(BASIS).origin, zugang: ZUGANG }), br = await chromium.launch(); let gruen = 0; const rot = [], soll = (ok, was, mehr) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${ok || mehr === undefined ? '' : ` – ${JSON.stringify(mehr).slice(0, 500)}`}`); };
  const tag = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const geraet = async (name, kal, erste, eigene) => {
    const ctx = await br.newContext({ viewport: { width: 1180, height: 900 }, serviceWorkers: 'block', locale: 'de-DE' }), G = { ev: new Map(), log: [], nr: erste }; eigene.forEach(([id, titel, n]) => G.ev.set(id, { titel, beginn: Date.parse(`${tag(n)}T10:00:00`), ende: Date.parse(`${tag(n)}T11:00:00`) }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
    await ctx.exposeFunction('__geraet', async (was, a) => {
      if (was === 'lesen') return { termine: [...G.ev].map(([id, e]) => ({ eintragId: id, titel: e.titel, ganztags: !!e.ganztags, beginn: e.beginn, ende: e.ende, beschreibung: e.beschreibung || '', geaendert: 1 })) };
      if (was === 'schreiben') { const id = a.eintragId || String(G.nr++), da = G.ev.get(id); G.log.push(`${a.eintragId ? 'ändern' : 'anlegen'} ${id}${a.eintragId ? ` (war „${da?.titel ?? 'nichts'}“)` : ''}`); G.ev.set(id, { ...da, titel: a.titel ?? da?.titel, beginn: a.beginn ?? da?.beginn, ende: a.ende ?? da?.ende, ganztags: a.ganztags, beschreibung: a.beschreibung }); return { eintragId: id }; }
      if (was === 'entfernen') { G.log.push(`löschen ${a.eintragId} (war „${G.ev.get(a.eintragId)?.titel ?? 'nichts'}“)`); G.ev.delete(a.eintragId); } return {}; });
    await ctx.addInitScript(([a, k]) => { window.__paAbgleichServer = a; const r = location.pathname.includes('/rahmen/kalender/');
      if (r) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { FamilienakteKalender: { zustand: async () => ({ erlaubt: true }), erlauben: async () => ({ erlaubt: true }), kalender: async () => ({ kalender: [{ id: k, name: 'Mein Kalender' }] }), lesen: a => window.__geraet('lesen', a), schreiben: a => window.__geraet('schreiben', a), entfernen: a => window.__geraet('entfernen', a) } } };
      if (!localStorage.getItem('familienakte-kalender-v1')) localStorage.setItem('familienakte-kalender-v1', JSON.stringify({ anbieter: 'geraet', kalenderId: k, kalenderName: 'Mein Kalender', erinnerungen: [], einlesen: { an: true, kalender: [{ id: k, name: 'Mein Kalender' }], staende: {} } })); }, [S.adresse, kal]);
    const p = await ctx.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', e => soll(false, `${name}: Skriptfehler ${e.message}`)); const g = { name, p, G };
    g.akte = async () => { await p.goto(BASIS); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 40000 }); await p.waitForTimeout(600); };
    g.kalender = async () => { await p.goto(`${BASIS}rahmen/kalender/index.html?alle=1`); await p.waitForSelector('[data-mein-kalender] [data-mk-neu]'); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('[data-kalender-abgleichen]')?.click()); await p.waitForTimeout(2500); };
    g.runde = () => p.evaluate(async () => { await PrivateAkteTresor.briefe.jetzt(); await new Promise(r => setTimeout(r, 300)); });
    g.termine = () => p.evaluate(async () => (await PrivateAkteTresor.ki.roh()).records.filter(r => r.recordType === 'deadline' || r.recordType === 'task').map(r => ({ id: r.id, t: r.data.title, s: r.data.geloeschtAm ? 'weg' : r.status, k: r.data.kalender || null, q: r.data.kalenderQuelle || null })).sort((a, b) => a.t < b.t ? -1 : 1));
    await g.akte(); return g; };
  // Am Handy steht unter denselben Nummern etwas ganz anderes
  const T = await geraet('Tablet', '1', 42, [['7', 'Turnen vom Tablet', 5]]), P = await geraet('Handy', '1', 900, [['7', 'Geburtstag Oma Probe', 9], ['42', 'Hochzeit Probe', 12], ['43', 'Reise Probe', 14]]);
  const eigen = () => ['7', '42', '43'].map(n => P.G.ev.get(n)?.titel ?? 'WEG').join(' · '), HEIL = 'Geburtstag Oma Probe · Hochzeit Probe · Reise Probe';
  try {
    await T.kalender(); for (const [n, t] of [[6, 'Steuer Probe'], [8, 'Vertrag Probe']]) { await T.p.locator('[data-mk-neu]').first().click(); const f = T.p.locator('[data-mk-formular]'); await f.locator('[data-mk-titel]').fill(t); await f.locator('input[type=date]').first().fill(tag(n)); await f.locator('[data-mk-uhr]').fill('09:00'); await T.p.locator('[data-mk-speichern]').click(); await f.waitFor({ state: 'detached' }); await T.p.waitForTimeout(800); }
    await T.kalender(); soll(T.G.log.length >= 2, 'am Tablet stehen beide Fristen im Kalender des Geräts', T.G.log); await T.akte(); if (process.env.LAUT) console.log('Tablet', JSON.stringify(await T.termine()));
    await T.p.evaluate(async z => { await PrivateAkteTresor.haushalt.start({ barCent: 0, konten: [], geschaetzt: true }); await PrivateAkteTresor.abgleich.beginnen(z, 'Tablet', { person: 'Anna Muster', code: 'Apfelbaum-2026' }); }, ZUGANG);
    await P.p.evaluate(() => PrivateAkteTresor.abgleich.verbinden({ person: 'Anna Muster', code: 'Apfelbaum-2026' }, 'Handy', false));
    const code = await T.p.evaluate(async () => { const c = (await PrivateAkteTresor.briefe.stand()).code || await PrivateAkteTresor.briefe.codeNeu(); await PrivateAkteTresor.briefe.mitCode(c); return c; }); await P.p.evaluate(c => PrivateAkteTresor.briefe.mitCode(c), code);
    for (let i = 0; i < 3; i++) { await T.runde(); await P.runde(); } const da = await P.termine(); soll(da.some(x => x.t === 'Steuer Probe'), 'die Fristen kommen am Handy an', da); const alle = l => ['Turnen vom Tablet', 'Geburtstag Oma Probe', 'Hochzeit Probe', 'Reise Probe', 'Steuer Probe', 'Vertrag Probe'].filter(t => !l.some(x => x.t === t)); soll(!alle(da).length && !alle(await T.termine()).length, 'beide Geräte haben alle sechs Termine', [alle(da), alle(await T.termine())]); if (process.env.LAUT) console.log('Handy', JSON.stringify(da));
    await P.kalender(); soll(eigen() === HEIL, 'Handy, Kalender geöffnet: die eigenen Termine sind unverändert', [eigen(), P.G.log]);
    await T.akte(); await T.p.evaluate(async () => { const l = (await PrivateAkteTresor.ki.roh()).records; const id = t => l.find(r => r.data.title === t).id; await PrivateAkteTresor.kalender.erledigen(id('Steuer Probe')); }); await P.akte(); for (let i = 0; i < 2; i++) { await T.runde(); await P.runde(); }
    await P.kalender(); soll(eigen() === HEIL, 'am Tablet abgehakt: am Handy verschwindet kein fremder Termin', [eigen(), P.G.log]);
    await P.akte(); for (let i = 0; i < 2; i++) { await P.runde(); await T.runde(); } const am = await T.termine(); soll(am.find(x => x.t === 'Turnen vom Tablet')?.s === 'offen', 'der am Tablet geholte Termin bleibt offen, obwohl ihn der Kalender des Handys nicht kennt', am.map(x => [x.t, x.s]));
    console.log('Handy-Protokoll', P.G.log.join(' | ')); console.log('Tablet-Protokoll', T.G.log.join(' | '));
  } catch (e) { soll(false, `Abbruch ${e.message.split('\n')[0]}`); }
  await br.close(); await S.zu?.(); console.log(`${rot.length ? '🔴' : '🟢'} Nummern des Gerätekalenders: ${gruen} grün, ${rot.length} rot`); process.exit(rot.length ? 1 : 0);
})();
