// Probe „Kalender holen“ (0.9.62, Familienakte #470; Gerätefund Klaus 22.12.2026: Abgehaktes kam als offen wieder): im echten Kalender der Akte (rahmen/kalender/), Anbieter gestellt
// (Google über eine Netz-Weiche, Gerätekalender über das Plugin), alles erfunden.
//   serie: jede Folge einer Serie ist ein eigener Termin; abgehakt bleibt abgehakt, auch nach mehrmaligem Holen und Neustart
//   einzeln: abgehakt bleibt abgehakt nach Holen, Neustart, Änderung beim Anbieter und neu verbundenem Kalender; nichts doppelt
//   aendern: Titel in der Akte geändert → bei Google ändert sich nur der Titel (Ort, Beschreibung bleiben), keine Rückfrage zur eigenen Änderung
// GEGEN=1: Stand von 0.9.61 (alle Folgen mit einer Kennung, Schalter __kalenderSerieAlt) → rot. GEGEN=2: beim Anbieter bleibt nur, was die Akte schickt (Wirkung des PUT von 0.9.61) → rot.
// Vorher: python3 -m http.server 8765; dann node tests/kalender-serie-0962.cjs
const { chromium } = require('playwright'); const BASIS = process.env.BASIS || 'http://localhost:8765/', GEGEN = process.env.GEGEN || '';
let gruen = 0; const rot = []; const soll = (was, ok, mehr = '') => { ok ? gruen++ : rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${ok ? '' : ` – ${String(typeof mehr === 'string' ? mehr : JSON.stringify(mehr)).slice(0, 700)}`}`); };
const tag = (n, h = 10) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return d; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
async function lauf(b, art, was) {
  const ctx = await b.newContext({ viewport:{ width:1280, height:1000 }, serviceWorkers:'block', locale:'de-DE' });
  const G = { nr:1, ev:new Map(), log:[], put:[] };
  const setz = (id, e) => G.ev.set(id, { id, status:'confirmed', ...e, updated:new Date().toISOString(), v:++G.nr });
  const mk = (t, n, h) => ({ summary:t, start:{ dateTime:tag(n,h).toISOString() }, end:{ dateTime:tag(n,h+1).toISOString() } });
  setz('e1', { ...mk('Zahnarzt', 2, 10), description:'Bitte Bonusheft mitbringen', location:'Musterweg 1' }); setz('e2', mk('Elternabend', 3, 19)); setz('e3', { summary:'Urlaub', start:{ date:iso(tag(5)) }, end:{ date:iso(tag(8)) } });
  setz('alt', mk('Gestern', -1, 9));
  for (let i = 0; i < 4; i++) { const e = mk('Turnen', 1 + 7 * i, 16); setz(art === 'geraet' ? `serie#${Date.parse(e.start.dateTime)}` : `serie_${i}`, e); } // Gerät: „EVENT_ID#Beginn“, wie das Plugin seit FA #470
  await ctx.route(/cdn\.jsdelivr|unpkg|huggingface/, r => r.abort());
  await ctx.route('https://www.googleapis.com/**', async r => { const q = r.request(), u = new URL(q.url()), cors = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'*' }; const j = (o, s = 200) => r.fulfill({ status:s, headers:cors, contentType:'application/json', body:JSON.stringify(o) });
    if (q.method() === 'OPTIONS') return r.fulfill({ status:204, headers:cors }); G.log.push(`${q.method()} ${u.pathname.split('/').pop()}${u.searchParams.get('syncToken') ? ' delta' : ''}`);
    if (/calendarList/.test(u.pathname)) return /calendarList$/.test(u.pathname) ? j({ items:[{ id:'k1', summary:'Probe', primary:true }] }) : j({ backgroundColor:'#3366cc' });
    const id = decodeURIComponent((/events\/(.+)$/.exec(u.pathname) || [])[1] || '');
    if (q.method() === 'GET' && !id) { const st = Number(u.searchParams.get('syncToken') || 0); return j({ items:[...G.ev.values()].filter(e => e.v > st), nextSyncToken:String(G.nr) }); }
    if (q.method() === 'PUT') { const e = JSON.parse(q.postData()); G.put.push([id, e, 'PUT']); setz(id, e); return j(G.ev.get(id)); }
    if (q.method() === 'PATCH') { const e = JSON.parse(q.postData()); G.put.push([id, e, 'PATCH']); setz(id, GEGEN === '2' ? e : { ...G.ev.get(id), ...e }); return j(G.ev.get(id)); }
    if (q.method() === 'POST') { const n = 'neu' + G.nr; setz(n, JSON.parse(q.postData())); return j(G.ev.get(n)); }
    if (q.method() === 'DELETE') { G.ev.get(id).status = 'cancelled'; G.ev.get(id).v = ++G.nr; return r.fulfill({ status:204, headers:cors }); } return j({}, 404); });
  await ctx.exposeFunction('__geraet', async (was, a) => { if (was === 'lesen') { G.log.push('lesen'); return { termine:[...G.ev.values()].filter(e => e.status !== 'cancelled').map(e => ({ eintragId:GEGEN === '1' ? e.id.split('#')[0] : e.id, titel:e.summary, ganztags:!!e.start.date, beginn:Date.parse(e.start.date || e.start.dateTime), ende:Date.parse(e.end.date || e.end.dateTime), beschreibung:e.description || '', geaendert:Date.parse(e.updated) })) }; }
    if (was === 'schreiben') { G.put.push(a); G.log.push('schreiben'); const e = G.ev.get(a.eintragId); if (e) setz(a.eintragId, { ...e, summary:a.titel ?? e.summary }); return { eintragId:a.eintragId || 'neu' }; } G.log.push(was); return {}; });
  if (GEGEN === '1') await ctx.addInitScript(() => { window.__kalenderSerieAlt = true; });
  await ctx.addInitScript(art => {
    if (art === 'geraet') window.Capacitor = { isNativePlatform:() => true, getPlatform:() => 'android', Plugins:{ FamilienakteKalender:{ zustand:async () => ({ erlaubt:true }), erlauben:async () => ({ erlaubt:true }), kalender:async () => ({ kalender:[{ id:'k1', name:'Probe' }] }), lesen:a => window.__geraet('lesen', a), schreiben:a => window.__geraet('schreiben', a), entfernen:a => window.__geraet('entfernen', a) } } };
    window.open = u => { const st = new URL(u).searchParams.get('state'); setTimeout(() => { const k = new BroadcastChannel('familienakte-kalender-anmeldung'); k.postMessage({ state:st, accessToken:'erfunden', expiresIn:'3600', code:null, error:null }); k.close(); }, 50); return { close(){} }; };
    if (!localStorage.getItem('familienakte-kalender-v1')) localStorage.setItem('familienakte-kalender-v1', JSON.stringify({ anbieter:art, kalenderId:'k1', kalenderName:'Probe', erinnerungen:[], einlesen:{ an:true, kalender:[{ id:'k1', name:'Probe' }], staende:{} } })); }, art);
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  const auf = async () => { await p.goto(BASIS + 'rahmen/kalender/index.html'); await p.waitForSelector('[data-mein-kalender] [data-mk-neu]'); await p.waitForTimeout(800); };
  const reg = () => p.evaluate(async () => { const t = window.__reg = window.__reg || null; const d = await navigator.storage.getDirectory(); const aus = []; const geh = async o => { for await (const e of o.values()) { if (e.kind === 'directory') { if (e.name !== 'Sicherungen') await geh(e); } else if (/register.*\.json$|index.*\.json$/i.test(e.name)) { try { const j = JSON.parse(await (await e.getFile()).text()); if (j.records) aus.push(j); } catch {} } } }; await geh(d); const r = aus.sort((a, b) => (b.revision || 0) - (a.revision || 0))[0]; return (r?.records || []).filter(x => x.recordType === 'deadline').map(x => ({ id:x.id, stand:x.status, tag:x.data.dueAt, titel:x.data.title, weg:!!x.data.geloeschtAm, eintrag:x.data.kalenderQuelle?.eintragId })).sort((a, b) => a.tag.localeCompare(b.tag) || a.titel.localeCompare(b.titel)); });
  const holen = async () => { if (!await p.locator('[data-kalender-karte] [data-kalender-abgleichen]').isVisible().catch(() => false)) { await p.evaluate(() => localStorage.setItem('pa_kal_kaesten_v1', JSON.stringify({ verbinden:true }))); await auf(); } };
  await auf(); await holen();
  const akt = async () => { const k = p.locator('[data-kalender-neu-anmelden]'); if (await k.count()) { await k.first().evaluate(x => x.click()); await p.waitForTimeout(900); } const m = p.locator('[data-kalender-abgleichen]').first(); await m.evaluate(x => x.click()); await p.waitForTimeout(1800); return p.locator('[data-kalender-hol-konflikte]').count(); };
  await akt(); const erst = await reg(), kurz = l => l.map(x => `${x.titel} ${x.tag.slice(5)} ${x.stand}${x.weg ? ' weg' : ''}`).join(' · '), N = `${art === 'geraet' ? 'Gerätekalender' : 'Google'}, ${was}`;
  const abhaken = t => p.evaluate(async t => { const b = [...document.querySelectorAll('button[aria-label]')].find(x => x.getAttribute('aria-label') === `„${t}“ als erledigt markieren`); if (!b) return false; b.click(); await new Promise(r => setTimeout(r, 900)); return true; }, t);
  const gleich = (l, erledigt) => l.length === erst.length && l.every(x => x.stand === (erledigt.includes(x.id) ? 'erledigt' : 'offen') && x.tag === erst.find(y => y.id === x.id)?.tag);
  if (was === 'serie') {
    const t = erst.filter(x => x.titel === 'Turnen'); soll(`${N}: jede der vier Folgen ist ein eigener Termin an ihrem Tag`, t.length === 4 && new Set(t.map(x => x.tag)).size === 4 && t.every(x => x.stand === 'offen'), kurz(erst));
    await p.goto(BASIS + 'rahmen/kalender/index.html?alle=1'); await p.waitForSelector('[data-mk-eintrag]'); await p.waitForTimeout(1200); const weg = t.slice(1, 3).map(x => x.id);
    for (const id of weg) { await p.evaluate(id => document.querySelector(`[data-mk-eintrag="${id}"] button[aria-label$="als erledigt markieren"]`)?.click(), id); await p.waitForTimeout(900); }
    let l = await reg(); soll(`${N}: zwei Folgen abgehakt, die übrigen bleiben offen`, weg.length === 2 && gleich(l, weg), kurz(l));
    for (let i = 0; i < 3; i++) await akt(); l = await reg(); soll(`${N}: dreimal geholt – Abgehaktes bleibt abgehakt, nichts Neues, kein Tag verschoben`, weg.length === 2 && gleich(l, weg), kurz(l));
    await auf(); await akt(); l = await reg(); soll(`${N}: nach dem Neustart geholt – unverändert`, weg.length === 2 && gleich(l, weg), kurz(l));
  } else if (was === 'einzeln') {
    for (const t of ['Zahnarzt', 'Urlaub']) await abhaken(t); const weg = erst.filter(x => /Zahnarzt|Urlaub/.test(x.titel)).map(x => x.id); let l = await reg(); soll(`${N}: abgehakt`, weg.length === 2 && gleich(l, weg), kurz(l));
    await akt(); await auf(); await akt(); l = await reg(); soll(`${N}: nach Holen und Neustart weiter abgehakt`, gleich(l, weg), kurz(l));
    setz('e1', { ...G.ev.get('e1'), summary:'Zahnarzt Dr. Probe' }); await akt(); l = await reg(); soll(`${N}: beim Anbieter umbenannt – neuer Titel, weiter abgehakt`, gleich(l, weg) && l.some(x => x.titel === 'Zahnarzt Dr. Probe'), kurz(l));
    await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('familienakte-kalender-v1')); e.einlesen.staende = {}; localStorage.setItem('familienakte-kalender-v1', JSON.stringify(e)); }); await auf(); await akt(); l = await reg(); soll(`${N}: neu verbunden und geholt – nichts doppelt, weiter abgehakt`, gleich(l, weg), kurz(l));
  } else {
    await p.evaluate(() => { const li = [...document.querySelectorAll('[data-mk-eintrag]')].find(x => /Zahnarzt/.test(x.textContent)); li.querySelector('[data-mk-aendern]').click(); }); await p.waitForTimeout(800);
    const f = p.locator('input,textarea').filter({ visible:true }); for (let i = 0; i < await f.count(); i++) if (await f.nth(i).inputValue().catch(() => '') === 'Zahnarzt') await f.nth(i).fill('Zahnarzt verlegt');
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent && /^\s*(Speichern|Änderung speichern|Übernehmen)/.test(x.textContent)); b[0]?.click(); }); await p.waitForTimeout(2500);
    const e = G.ev.get('e1'); soll(`${N}: Titel in der Akte geändert – dort neuer Titel, Ort und Beschreibung bleiben`, e.summary === 'Zahnarzt verlegt' && e.location === 'Musterweg 1' && /Bonusheft/.test(e.description || ''), e);
    soll(`${N}: nur dieser eine Termin geht hinaus, als Änderung (PATCH), nicht als ganzer Termin`, G.put.length >= 1 && G.put.every(x => x[0] === 'e1' && x[2] === 'PATCH'), G.put);
    const n = G.put.length, frage = await akt() + await akt(), l = await reg(); soll(`${N}: danach zweimal geholt – keine Rückfrage zur eigenen Änderung, nichts noch einmal geschrieben`, !frage && G.put.length === n && l.length === erst.length && l.filter(x => x.titel === 'Zahnarzt verlegt').length === 1, `Fragen ${frage}, geschrieben ${G.put.length - n}, ${kurz(l)}`);
  }
  soll(`${N}: keine Seitenfehler`, !fehler.length, fehler.join(' | ')); await ctx.close();
}
(async () => { const b = await chromium.launch(); await Promise.all([['geraet', 'serie'], ['google', 'serie'], ['geraet', 'einzeln'], ['google', 'einzeln'], ['google', 'aendern']].map(async ([a, w]) => { try { await lauf(b, a, w); } catch (e) { soll(`${a}, ${w} läuft durch`, false, e.message.slice(0, 300)); } }));
  await b.close(); console.log(`Kalender holen: ${gruen} grün · ${rot.length} ROT`); process.exit(rot.length ? 1 : 0); })();
