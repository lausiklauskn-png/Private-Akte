// Nachstellen: Kalender holen → abhaken → wieder holen. Gestellter Kalender (Google über Netz-Weiche, Gerätekalender über Plugin), alles erfunden.
//   WAS=serie   ART=geraet  Abgehaktes kommt wieder (gleiche EVENT_ID je Folge)      WAS=einzeln ART=google|geraet  einzelne Termine, Neustart, neu verbunden
//   WAS=aendern ART=google  Titel in der Akte ändern → was Google bekommt, danach die Rückfrage
// Gibt das Register nach jedem Schritt aus; noch ohne Soll-Prüfungen. Adresse und Einstieg gelten für die Private Akte (rahmen/kalender/index.html).
const { chromium } = require('playwright');
const tag = (n, h = 10) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return d; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
async function lauf(b, art) {
  const ctx = await b.newContext({ viewport:{ width:1280, height:1000 }, serviceWorkers:'block', locale:'de-DE' });
  const G = { nr:1, ev:new Map(), log:[], put:[] };
  const setz = (id, e) => G.ev.set(id, { id, status:'confirmed', ...e, updated:new Date().toISOString(), v:++G.nr });
  const mk = (t, n, h) => ({ summary:t, start:{ dateTime:tag(n,h).toISOString() }, end:{ dateTime:tag(n,h+1).toISOString() } });
  setz('e1', { ...mk('Zahnarzt', 2, 10), description:'Bitte Bonusheft mitbringen', location:'Musterweg 1' }); setz('e2', mk('Elternabend', 3, 19)); setz('e3', { summary:'Urlaub', start:{ date:iso(tag(5)) }, end:{ date:iso(tag(8)) } });
  setz('alt', mk('Gestern', -1, 9));
  for (let i = 0; i < 4; i++) setz(art === 'geraet' ? `serie#${i}` : `serie_${i}`, mk('Turnen', 1 + 7 * i, 16)); // Android: alle Folgen einer Serie tragen dieselbe EVENT_ID
  await ctx.route(/cdn\.jsdelivr|unpkg|huggingface/, r => r.abort());
  await ctx.route('https://www.googleapis.com/**', async r => { const q = r.request(), u = new URL(q.url()), cors = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'*' }; const j = (o, s = 200) => r.fulfill({ status:s, headers:cors, contentType:'application/json', body:JSON.stringify(o) });
    if (q.method() === 'OPTIONS') return r.fulfill({ status:204, headers:cors }); G.log.push(`${q.method()} ${u.pathname.split('/').pop()}${u.searchParams.get('syncToken') ? ' delta' : ''}`);
    if (/calendarList/.test(u.pathname)) return /calendarList$/.test(u.pathname) ? j({ items:[{ id:'k1', summary:'Probe', primary:true }] }) : j({ backgroundColor:'#3366cc' });
    const id = decodeURIComponent((/events\/(.+)$/.exec(u.pathname) || [])[1] || '');
    if (q.method() === 'GET' && !id) { const st = Number(u.searchParams.get('syncToken') || 0); return j({ items:[...G.ev.values()].filter(e => e.v > st), nextSyncToken:String(G.nr) }); }
    if (q.method() === 'PUT') { const e = JSON.parse(q.postData()); G.put.push([id, e]); setz(id, e); return j(G.ev.get(id)); }
    if (q.method() === 'PATCH') { const e = JSON.parse(q.postData()); G.put.push([id, e, 'PATCH']); setz(id, { ...G.ev.get(id), ...e }); return j(G.ev.get(id)); }
    if (q.method() === 'POST') { const n = 'neu' + G.nr; setz(n, JSON.parse(q.postData())); return j(G.ev.get(n)); }
    if (q.method() === 'DELETE') { G.ev.get(id).status = 'cancelled'; G.ev.get(id).v = ++G.nr; return r.fulfill({ status:204, headers:cors }); } return j({}, 404); });
  await ctx.exposeFunction('__geraet', async (was, a) => { if (was === 'lesen') { G.log.push('lesen'); return { termine:[...G.ev.values()].filter(e => e.status !== 'cancelled').map(e => ({ eintragId:e.id.split('#')[0], titel:e.summary, ganztags:!!e.start.date, beginn:Date.parse(e.start.date || e.start.dateTime), ende:Date.parse(e.end.date || e.end.dateTime), beschreibung:e.description || '', geaendert:Date.parse(e.updated) })) }; }
    if (was === 'schreiben') { G.put.push(a); G.log.push('schreiben'); const e = G.ev.get(a.eintragId); if (e) setz(a.eintragId, { ...e, summary:a.titel ?? e.summary }); return { eintragId:a.eintragId || 'neu' }; } G.log.push(was); return {}; });
  await ctx.addInitScript(art => {
    if (art === 'geraet') window.Capacitor = { isNativePlatform:() => true, getPlatform:() => 'android', Plugins:{ FamilienakteKalender:{ zustand:async () => ({ erlaubt:true }), erlauben:async () => ({ erlaubt:true }), kalender:async () => ({ kalender:[{ id:'k1', name:'Probe' }] }), lesen:a => window.__geraet('lesen', a), schreiben:a => window.__geraet('schreiben', a), entfernen:a => window.__geraet('entfernen', a) } } };
    window.open = u => { const st = new URL(u).searchParams.get('state'); setTimeout(() => { const k = new BroadcastChannel('familienakte-kalender-anmeldung'); k.postMessage({ state:st, accessToken:'erfunden', expiresIn:'3600', code:null, error:null }); k.close(); }, 50); return { close(){} }; };
    if (!localStorage.getItem('familienakte-kalender-v1')) localStorage.setItem('familienakte-kalender-v1', JSON.stringify({ anbieter:art, kalenderId:'k1', kalenderName:'Probe', erinnerungen:[], einlesen:{ an:true, kalender:[{ id:'k1', name:'Probe' }], staende:{} } })); }, art);
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => console.log('SEITE', e.message));
  const auf = async () => { await p.goto('http://localhost:8765/rahmen/kalender/index.html'); await p.waitForSelector('[data-mein-kalender] [data-mk-neu]'); await p.waitForTimeout(800); };
  const reg = () => p.evaluate(async () => { const t = window.__reg = window.__reg || null; const d = await navigator.storage.getDirectory(); const aus = []; const geh = async o => { for await (const e of o.values()) { if (e.kind === 'directory') { if (e.name !== 'Sicherungen') await geh(e); } else if (/register.*\.json$|index.*\.json$/i.test(e.name)) { try { const j = JSON.parse(await (await e.getFile()).text()); if (j.records) aus.push(j); } catch {} } } }; await geh(d); const r = aus.sort((a, b) => (b.revision || 0) - (a.revision || 0))[0]; return r ? r.records.filter(x => x.recordType === 'deadline').map(x => `${x.id.slice(-3)} ${x.status.padEnd(10)} ${x.data.dueAt} ${x.data.dueTime || '--:--'} ${x.data.title}${x.data.geloeschtAm ? ' (Papierkorb)' : ''} [${x.data.kalenderQuelle?.eintragId}]`) : ['kein Register']; });
  const holen = async () => { if (!await p.locator('[data-kalender-karte] [data-kalender-abgleichen]').isVisible().catch(() => false)) { await p.evaluate(() => localStorage.setItem('pa_kal_kaesten_v1', JSON.stringify({ verbinden:true }))); await auf(); } };
  const zeig = async was => { console.log(`-- ${art} · ${was}\n   ${(await reg()).join('\n   ')}\n   Anbieter: ${G.log.splice(0).join(', ')}`); };
  await auf(); await holen();
  const akt = async () => { const k = p.locator('[data-kalender-neu-anmelden]'); if (await k.count()) { await k.first().evaluate(x => x.click()); await p.waitForTimeout(900); } const m = p.locator('[data-kalender-abgleichen]').first(); await m.evaluate(x => x.click()); await p.waitForTimeout(1800); if (await p.locator('[data-kalender-hol-konflikte]').count()) { console.log('   ❗ Frage „hier und im Kalender geändert“: ' + (await p.locator('[data-kalender-hol-konflikte]').innerText()).replace(/\s+/g, ' ').slice(0, 300)); } };
  await akt(); await zeig('geholt');
  const abhaken = t => p.evaluate(async t => { const b = [...document.querySelectorAll('button[aria-label]')].find(x => x.getAttribute('aria-label') === `„${t}“ als erledigt markieren`); if (!b) return false; b.click(); await new Promise(r => setTimeout(r, 900)); return true; }, t);
  if (process.env.WAS === 'serie') { await p.goto('http://localhost:8765/rahmen/kalender/index.html?alle=1'); await p.waitForSelector('[data-mk-eintrag]'); await p.waitForTimeout(1200); await zeig('Liste aller geöffnet'); // alle Folgen außer der ersten abhaken, dann mehrmals holen
    const zwei = await p.evaluate(async () => { const l = [...new Set([...document.querySelectorAll('[data-mk-eintrag]')].filter(x => /Turnen/.test(x.textContent)).map(x => x.dataset.mkEintrag))].sort().slice(1); for (const id of l) { document.querySelector(`[data-mk-eintrag="${id}"] button[aria-label$="als erledigt markieren"]`)?.click(); await new Promise(r => setTimeout(r, 800)); } return l; }); console.log('abgehakt', zwei.map(x => x.slice(-3)).join()); await zeig('abgehakt');
    for (let i = 1; i < 4; i++) { await akt(); await zeig(i + '. Mal wieder geholt'); }
  } else if (process.env.WAS === 'einzeln') {
  console.log('abgehakt:', await abhaken('Zahnarzt'), await abhaken('Turnen'), await abhaken('Urlaub')); await zeig('abgehakt');
  await akt(); await zeig('noch einmal geholt');
  await auf(); await akt(); await zeig('nach Neustart geholt');
  setz('e1', { ...G.ev.get('e1'), summary:'Zahnarzt Dr. Probe' }); await akt(); await zeig('in Google Titel von Zahnarzt geändert, geholt');
  const j = p.locator('[data-kalender-jetzt-holen]'); if (await j.count()) { await p.evaluate(() => document.querySelector('[data-kalender-jetzt-holen]').click()); await p.waitForTimeout(1800); await zeig('„Jetzt holen“'); }
  await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('familienakte-kalender-v1')); e.einlesen.staende = {}; localStorage.setItem('familienakte-kalender-v1', JSON.stringify(e)); }); await auf(); await akt(); await zeig('Merker weg (neu verbunden), geholt');
  } else { // Titel in der Akte ändern
    await p.evaluate(() => { const li = [...document.querySelectorAll('[data-mk-eintrag]')].find(x => /Zahnarzt/.test(x.textContent)); li.querySelector('[data-mk-aendern]').click(); }); await p.waitForTimeout(800);
    const f = p.locator('input,textarea').filter({ visible:true }); const n = await f.count(); let da = false; for (let i = 0; i < n; i++) if (await f.nth(i).inputValue().catch(() => '') === 'Zahnarzt') { await f.nth(i).fill('Zahnarzt verlegt'); da = true; } console.log('Feld gefunden', da);
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent && /^\s*(Speichern|Änderung speichern|Übernehmen)/.test(x.textContent)); b[0]?.click(); }); await p.waitForTimeout(2500); await zeig('Titel in der Akte geändert, nichts weiter getippt'); console.log('   an Google:', JSON.stringify(G.put), '\n   dort jetzt:', JSON.stringify(G.ev.get('e1')));
    await akt(); await zeig('danach geholt'); await akt(); await zeig('noch einmal geholt');
    // nach Neustart (Anmeldung weg) ändern
    await auf(); await p.evaluate(() => { const li = [...document.querySelectorAll('[data-mk-eintrag]')].find(x => /Elternabend/.test(x.textContent)); li.querySelector('[data-mk-aendern]').click(); }); await p.waitForTimeout(800);
    const h = p.locator('input,textarea').filter({ visible:true }); for (let i = 0; i < await h.count(); i++) if (await h.nth(i).inputValue().catch(() => '') === 'Elternabend') await h.nth(i).fill('Elternabend neu');
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => x.offsetParent && /^\s*(Speichern|Änderung speichern|Übernehmen)/.test(x.textContent)); b[0]?.click(); }); await p.waitForTimeout(2500); await zeig('nach Neustart geändert'); console.log('   Hinweis „neu anmelden“ sichtbar:', await p.locator('[data-kalender-anmelde-hinweis]').isVisible().catch(() => false), 'an Google:', G.put.length);
  }
  await ctx.close(); return G;
}
(async () => { const b = await chromium.launch(); for (const a of (process.env.ART || 'google,geraet').split(',')) { try { await lauf(b, a); } catch (e) { console.log(a, 'ABBRUCH', e.message.slice(0, 300)); } } await b.close(); })();
