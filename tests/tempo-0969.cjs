// Probe „600 Unterlagen und die Akte bleibt bedienbar“ (0.9.69; Gerätetest 24.12.2026: mit 601 Unterlagen stand die Familienakte nach jedem Tipp minutenlang).
// Drei echte Ablagen, das Register dann auf 600 erfundene Unterlagen vervielfacht; Rechenleistung vierfach gedrosselt. Gemessen werden Blöcke (so lange nimmt die Seite keinen Tipp an), großzügig gegen langsame CI-Rechner:
//   A Ansicht „Akten“ und Tipp auf eine Person · B Tippen im Suchfeld · C ein Laden liest das Register höchstens dreimal vom Speicher · D Bedeutungssuche: zweite Frage, Frage nach einer Änderung
//   E Arbeitszeichen: steht beim Start da, erscheint beim Speichern mit Text und Mauszeiger, geht danach weg
// GEGEN=1: Zuordnung wie bis 0.9.68 je Unterlage gerechnet → A rot. GEGEN=2: ohne Arbeitszeichen → E rot. GEGEN=3: jedes Laden liest einzeln → C rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/tempo-0969.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '', N = 600, RATE = +(process.env.RATE || 4), ZEIT = !!process.env.ZEIT;
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport:{ width:1280, height:800 }, serviceWorkers:'block' }); await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
  if (GEGEN) { let js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'); const tausch = (a, n) => { if (!js.includes(a)) throw new Error('Gegenprobe greift nicht: ' + a.slice(0, 50)); js = js.replace(a, n); };
    if (GEGEN === '1') tausch('const docsZuPerson = p => zuordnung().person.get(p.id) || [];', "const docsZuPerson = p => (echt.liste || []).filter(d => echtBezug(d).personen.includes(p.id) || (!echtBezug(d).personen.length && echtPersonen(d).some(n => gleichName(n, p.name))));") ||
      tausch('const mitPerson = new Set(ak.personen.flatMap(docsZuPerson)), ohneAkte = l.filter(d => !echtBezug(d).akten.length && !mitPerson.has(d))', 'const ohneAkte = l.filter(d => !echtBezug(d).akten.length && !ak.personen.some(p => docsZuPerson(p).includes(d)))');
    if (GEGEN === '2') tausch("function arbeitet(text, ab = 300){", "function arbeitet(){ return () => {}; }\nfunction arbeitetAlt(text, ab = 300){");
    if (GEGEN === '3') tausch('stand = await T().alles();', 'stand = { liste:await T().liste(), akten:await T().akten.lesen(), posten:(await T().geld.posten()).length, termine:await T().kalender.termine(), naechstes:await T().kalender.alsNaechstes(3) };');
    await ctx.route(/\/app\.js(\?|$)/, r => r.fulfill({ contentType:'text/javascript', body:js })); }
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message)); const da = () => p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:60000 });
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await da();
  await p.evaluate(async N => { const t = window.PrivateAkteTresor; await t.akten.personAnlegen('Mara Testfeld'); await t.akten.personAnlegen('Jorin Testfeld'); await t.akten.akteAnlegen('Garten Probe', null);
    for (let i = 0; i < 3; i++) await t.ablegen(new File([`Erfundener Brief ${i}`], `Vorlage-${i}.txt`, { type:'text/plain' }), { bereich:'Versicherungen', datum:'2026-01-01', titel:null, notiz:null });
    const W = 'Rechnung Vertrag Beitrag Zahlung Konto Betrag Kunde Nummer Schreiben Leistung Zeitraum Bescheid Wohnung Strom Wasser Heizung Garten Fahrzeug Werkstatt Termin'.split(' '), B = ['Finanzen & Konten', 'Versicherungen', 'Haus & Wohnung', 'Auto & Mobilität'];
    const finde = async d => { for await (const [n, h] of d.entries()) { if (n === 'Familienakte_Register.json') return h; if (h.kind === 'directory' && n !== 'Sicherungen') { const x = await finde(h); if (x) return x; } } return null; };
    const h = await finde(await navigator.storage.getDirectory()), r = JSON.parse(await (await h.getFile()).text()), v = r.documents[0]; let z = 7; const zuf = n => (z = (z * 1103515245 + 12345) % 2147483648) % n;
    for (let i = r.documents.length; i < N; i++) r.documents.push({ ...v, id:`${v.id.replace(/\d+$/, '')}9${String(i).padStart(5, '0')}`, originalName:`Brief-${i}.txt`, titel:`${W[i % 20]} · Beispiel GmbH · ${i}`, category:B[i % 4], checksum:i.toString(16).padStart(64, '0'), documentDate:new Date(Date.UTC(2026, 0, 1) - i * 5 * 864e5).toISOString().slice(0, 10),
      notes:`Aus dem Datei-Organizer – Art: Brief · Pfad: Brief-${i}.txt · Absender: Beispiel GmbH · Person: ${i % 2 ? 'Mara' : 'Jorin'} Testfeld`, textAuszug:Array.from({ length:50 }, () => Array.from({ length:8 }, () => W[zuf(20)]).join(' ')).join('\n') });
    const w = await h.createWritable(); await w.write(JSON.stringify(r)); await w.close(); }, N);
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); const start = await p.evaluate(() => { const o = document.getElementById('pa-arbeitet'); return !!o && /Öffnet die Akte/.test(o.textContent); });
  await da(); await p.waitForFunction(n => (echt.liste || []).length === n, N, { timeout:60000 }); await p.waitForTimeout(3000);
  const html = await p.evaluate(async () => (await (await fetch(location.href)).text())); soll(start && /pa-arbeitet-zeichen an/.test(html), 'E Start: das Zeichen „Öffnet die Akte …“ steht schon in der Seite, bevor etwas gerechnet ist');
  soll(await p.evaluate(() => !document.getElementById('pa-arbeitet').classList.contains('an')), 'E nach dem Start ist es weg');
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate:RATE });
  const block = (f, a) => p.evaluate(async ([f, a]) => { const lt = [], o = new PerformanceObserver(l => { for (const e of l.getEntries()) lt.push(e.duration); }); o.observe({ type:'longtask' }); const t = performance.now(); const g = eval(f)(a); if (g && g.then) await g; await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); const d = performance.now() - t; await new Promise(r => setTimeout(r, 700)); o.disconnect(); return { ms:Math.round(d), block:Math.round(Math.max(0, ...lt)) }; }, [f.toString(), a]);
  let r = await block(() => { s.ansicht = 'akten'; zeigen(); }); soll(r.block < 900, `A Ansicht „Akten“: längster Block ${r.block} ms (unter 900)`);
  r = await block(() => { [...document.querySelectorAll('#main .eknoten')].find(x => /Mara Testfeld/.test(x.textContent)).click(); }); soll(r.block < 900, `A Tipp auf eine Person: längster Block ${r.block} ms (unter 900)`);
  soll(await p.evaluate(() => /^299$/.test([...document.querySelectorAll('#main .eknoten')].find(x => /Mara Testfeld/.test(x.textContent)).querySelector('b').textContent.trim())), 'A die Zahl stimmt: 299 Unterlagen über die Angabe in der Notiz');
  await p.evaluate(() => { s.ansicht = 'start'; zeigen(); }); await p.waitForTimeout(300);
  const tipp = w => { const i = document.querySelector('form[data-form=suche] input[name=q]'); i.focus(); i.value = w; i.dispatchEvent(new Event('input', { bubbles:true })); };
  await block(tipp, 're'); r = await block(tipp, 'rech'); soll(r.block < 400 && await p.evaluate(() => document.querySelectorAll('#suchvor .zeile').length === 6), `B Tippen im Suchfeld: längster Block ${r.block} ms (unter 400), sechs Vorschläge`);
  const lesen = await p.evaluate(async () => { let n = 0; const o = FileSystemFileHandle.prototype.getFile; FileSystemFileHandle.prototype.getFile = function(){ if (this.name === 'Familienakte_Register.json') n++; return o.call(this); }; const hb = window.hbBons; window.hbBons = null; await echtLaden(); window.hbBons = hb; FileSystemFileHandle.prototype.getFile = o; return n; });
  soll(lesen > 0 && lesen <= 3, `C ein Laden der Akte liest das Register ${lesen}-mal vom Speicher (höchstens dreimal)`);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate:1 });
  const bed = await p.evaluate(async () => { const B = window.PrivateAkteTresor.bedeutung; let n = 0; B.zurProbe(async t => { n++; const v = new Float32Array(384); for (const w of t.toLowerCase().split(/[^a-zäöüß0-9]+/)) { let h = 7; for (const c of w) h = (h * 31 + c.charCodeAt(0)) >>> 0; v[h % 384] += 1; } let q = 0; for (const x of v) q += x * x; q = Math.sqrt(q) || 1; return v.map(x => x / q); });
    const mess = async (f, st) => { const v = n, t = performance.now(), r = await B.suchen(f, st); return { ms:Math.round(performance.now() - t), neu:n - v, treffer:r.length }; }; const erste = await mess('Strom Rechnung', 'a'), zweite = await mess('Garten Vertrag', 'a'); await window.PrivateAkteTresor.bereichSetzen(echt.liste[5].id, 'Reisen & Freizeit'); return { erste, zweite, danach:await mess('Garten Vertrag', 'b'), g:B.gelesen() }; });
  soll(bed.g.unterlagen === N && bed.zweite.neu <= 3 && bed.zweite.ms < 3000, `D zweite Frage: nichts wird neu gelesen oder gerechnet (${bed.zweite.neu} Rechnungen für die Frage, ${bed.zweite.ms} ms)`);
  soll(bed.danach.neu <= 12 && bed.danach.ms < 6000, `D Frage nach einer Änderung: nur diese Unterlage wird neu gerechnet (${bed.danach.neu} Rechnungen statt rund ${bed.erste.neu}, ${bed.danach.ms} ms)`);
  // E Speichern
  await cdp.send('Emulation.setCPUThrottlingRate', { rate:RATE }); await p.evaluate(() => echtLaden());
  const z = await p.evaluate(async () => { document.querySelector('#bereiche [data-a=echt-bereich][data-k="Versicherungen"]').click(); document.querySelector('#echt .ereihe [data-a=echt-stift]').click(); await new Promise(r => setTimeout(r, 200)); const f = document.querySelector('form[data-form=zuordnen]'), id = f.dataset.id; f.titel.value = 'Neuer Titel Probe'; f.titel.dispatchEvent(new Event('input', { bubbles:true }));
    const gesehen = []; f.requestSubmit(); const t = performance.now(); while (performance.now() - t < 60000) { const o = document.getElementById('pa-arbeitet'); if (o.classList.contains('an')) gesehen.push([o.textContent.trim(), getComputedStyle(document.body).cursor, Math.round(performance.now() - t)]); if (!document.querySelector('form[data-form=zuordnen]') && !o.classList.contains('an')) break; await new Promise(r => setTimeout(r, 50)); }
    return { ms:Math.round(performance.now() - t), erst:gesehen[0] || null, weg:!document.getElementById('pa-arbeitet').classList.contains('an') && getComputedStyle(document.body).cursor !== 'progress', titel:echt.liste.find(d => d.id === id).titel }; });
  soll(!!z.erst && /Speichert/.test(z.erst[0]) && z.erst[1] === 'progress' && z.erst[2] < 1500, `E Speichern: „${z.erst && z.erst[0]}“ und Rechenrad nach ${z.erst && z.erst[2]} ms`);
  soll(z.weg && z.titel === 'Neuer Titel Probe', `E danach weg, gespeichert (${z.ms} ms)`);
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close(); console.log(`Tempo: ${gruen} grün · ${rot.length} ROT${rot.length ? '\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
