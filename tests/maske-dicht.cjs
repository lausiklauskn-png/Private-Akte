// Probe „Maske dicht“ (22.12.2026): was der Co-Pilot wirklich an die (gestellte) Schnittstelle schickt, bei jedem Weg ohne Klartext zu Personen:
//   1 Titel der offenen Unterlage in der Lage · 2 abgelehnter Vorschlag, Fehlertext und gesperrter Grund · 3 Wechsel „offen“ → „durch die Maske“, zurückgenommene
//   Freigabe, Gesundheit wieder verdeckt · 4 Name ohne Anrede in der Frage, den eine Unterlage der Akte verrät · dazu der Kopier-Weg.
// Alles erfunden. Mara Testfeld ist keine Person der Akte; nur der Brief nennt sie „Frau Mara Testfeld“.
//   python3 -m http.server 8765 im Repo; dann node tests/maske-dicht.cjs   GEGEN=1: ki.js von vorher (2c591124) → rot
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'), path = require('path');
const BASIS = process.env.BASIS || 'http://localhost:8765/', GEGEN = process.env.GEGEN === '1', ALT = '2c591124', SCHLUESSEL = `sk-ant-api03-${'Probe_'.repeat(14)}`;
let nr = 0, gruen = 0; const rot = []; const soll = (was, ok, mehr = '') => { ok ? gruen++ : rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${ok || !mehr ? '' : ` – ${String(mehr).slice(0, 260)}`}`); };
const antwort = (content, stop = 'end_turn') => ({ id:`msg_${++nr}`, type:'message', role:'assistant', model:'claude-opus-5-5', content, stop_reason:stop, stop_sequence:null, usage:{ input_tokens:600, output_tokens:40, cache_creation_input_tokens:0, cache_read_input_tokens:0 } });
const strom = msg => { const ev = (type, d) => `event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`; let a = ev('message_start', { message:{ ...msg, content:[], stop_reason:null, usage:{ ...msg.usage, output_tokens:0 } } });
  msg.content.forEach((b, i) => { a += b.type === 'text' ? ev('content_block_start', { index:i, content_block:{ type:'text', text:'' } }) + ev('content_block_delta', { index:i, delta:{ type:'text_delta', text:b.text } }) : ev('content_block_start', { index:i, content_block:{ type:'tool_use', id:b.id, name:b.name, input:{} } }) + ev('content_block_delta', { index:i, delta:{ type:'input_json_delta', partial_json:JSON.stringify(b.input) } }); a += ev('content_block_stop', { index:i }); });
  return a + ev('message_delta', { delta:{ stop_reason:msg.stop_reason, stop_sequence:null }, usage:{ output_tokens:40 } }) + ev('message_stop', {}); };
const KLAR = /Mara|Testfeld|Anna|DE89|3704|Lindenweg/;
const BRIEF = 'Musterwerk Nord GmbH\n\nSehr geehrte Damen und Herren,\nwir schreiben Ihnen wegen Frau Mara Testfeld, Lindenweg 12, 12345 Musterstadt.\nIBAN DE89 3704 0044 0532 0130 00\nDer Vertrag endet am 15.12.2026.';
const text = t => antwort([{ type:'text', text:t }]), ruf = (name, input) => antwort([{ type:'tool_use', id:`t${nr}`, name, input }], 'tool_use');
async function neu(b){
  const ctx = await b.newContext({ viewport:{ width:1280, height:800 }, serviceWorkers:'block', locale:'de-DE' }); await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
  if (GEGEN) { const alt = execFileSync('git', ['show', `${ALT}:ki.js`], { cwd:path.join(__dirname, '..'), maxBuffer:64e6 }); await ctx.route(u => u.pathname.endsWith('/ki.js') && !u.pathname.includes('/klone/'), r => r.fulfill({ contentType:'text/javascript', body:alt })); }
  const buch = { hin:[], folge:[] }; await ctx.route('https://api.anthropic.com/**', async r => { const q = r.request(), cors = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'POST, OPTIONS' }; if (q.method() === 'OPTIONS') return r.fulfill({ status:204, headers:cors }); const body = JSON.parse(q.postData() || '{}'); buch.hin.push(JSON.stringify(body.messages)); const f = buch.folge.shift(); return r.fulfill({ status:200, headers:{ ...cors, 'content-type':'text/event-stream' }, body:strom(f ? (typeof f === 'function' ? f(body) : f) : text('Fertig.')) }); });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); p.fehler = []; p.on('pageerror', e => p.fehler.push(e.message)); await p.goto(BASIS); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1');
  const ids = await p.evaluate(async ([key, brief]) => { localStorage.setItem('pa_ki_einst_v1', JSON.stringify({ euOk:true })); await window.PAKiLaden(); await PrivateAkteKI.schluessel.speichern(key); const t = PrivateAkteTresor; await t.akten.personAnlegen('Anna Beispiel');
    const ab = (n, bereich, titel, text) => t.ablegen(new File([text], n, { type:'text/plain' }), { bereich, datum:'2026-11-20', titel, notiz:null, text });
    const a = await ab('brief.txt', 'Finanzen & Konten', 'Vertrag Mara Testfeld', brief), g = await ab('befund.txt', 'Gesundheit & Pflege', 'Befund Schulter', 'Befund: Schulter links, Ruhe empfohlen.'); await echtLaden(); return { a:a.id, g:g.id }; }, [SCHLUESSEL, BRIEF]);
  await p.click('#cp-stern'); await p.waitForSelector('#cp-gespraech');
  // fragt über das Gespräch des Fensters; `offenId` = Steckbrief dieser Unterlage ist offen
  const frage = async (t, folge = [], offenId = null) => { const vor = buch.hin.length; buch.folge = folge; await p.evaluate(id => { echt.sb = id; }, offenId); await p.fill('#cp-feld', t); await p.click('#cp-senden'); await p.waitForTimeout(150); await p.waitForFunction(() => !document.querySelector('#cp [data-rechnet]') && !PACopilot.zustand.rechnet); return buch.hin.slice(vor); };
  const modus = m => p.evaluate(m => PrivateAkteKI.modus.schreiben(m), m);
  return { ctx, p, buch, ids, frage, modus };
}
const fund = h => { const x = h.find(y => KLAR.test(y)); return x ? (x.match(new RegExp(`.{0,70}(${KLAR.source}).{0,50}`)) || [''])[0] : `${h.length} Anfragen`; };
// nur die letzte Nachricht: was dieser eine Schritt zurückgeschickt hat
const letzte = x => { const l = JSON.parse(x || '[]'); return JSON.stringify(l[l.length - 1] || ''); };
const dicht = (was, h, n = 1) => soll(was, h.length >= n && !h.some(x => KLAR.test(x)), fund(h));
const TEILE = {
  async lage(b){ const { ctx, p, frage, ids } = await neu(b);
    const h = await frage('Worum geht es hier?', [text('Gut.')], ids.a); dicht('1 Lage: der Titel der offenen Unterlage geht verdeckt hinaus', h); soll('1 … und die Unterlage ist weiter genannt', /offene Unterlage: U1 \(titel: Vertrag/.test(h[0] || ''), (h[0] || '').slice(0, 300));
    soll('keine Seitenfehler (Lage)', !p.fehler.length, p.fehler.join()); await ctx.close(); },
  async ablehnung(b){ const { ctx, p, frage, ids } = await neu(b);
    const tok = body => (/⟦(?:NAME|PERSON)-\d+⟧/.exec(JSON.stringify(body.messages)) || ['⟦NAME-1⟧'])[0];
    let h = await frage('Schreib etwas zu Frau Mara Testfeld', [ruf('suchen', { frage:'Vertrag' }), body => ruf('einordnen_vorschlagen', { kennung:'U1', bereich:`Fach ${tok(body)}`, person:'', akte:'', absender:'' }), body => ruf('einordnen_vorschlagen', { kennung:'U1', bereich:'', person:tok(body), akte:'', absender:'' }), text('Gut.')], ids.a);
    dicht('2 abgelehnter Vorschlag: nichts kommt im Klartext zurück', h.slice(2).map(letzte), 2); soll('2 … der Grund steht dabei', /Nicht möglich: /.test(h[3] || ''), (h[3] || '').slice(-400));
    await p.evaluate(() => { PrivateAkteTresor.kalender.termine = async () => { throw new Error('Termin „Mara Testfeld, Lindenweg 12“ ist nicht lesbar'); }; }); h = await frage('Was steht im Kalender?', [ruf('kalender_nachsehen', { ab:'', tage:7 }), text('Gut.')]); dicht('2 Fehlertext eines Werkzeugs: keine Angabe geht mit', h.slice(1).map(letzte));
    await p.evaluate(() => { PrivateAkteTresor.datei = async () => { throw new Error('Datei „Testfeld_Mara.pdf“ fehlt'); }; }); h = await frage('Lies den Vertrag', [ruf('unterlage_lesen', { kennung:'U1' }), text('Gut.')]); dicht('2 gesperrter Grund: kein Dateiname geht mit', h.slice(1).map(letzte));
    await ctx.close(); },
  async wechsel(b){ const { ctx, p, frage, modus, ids } = await neu(b);
    await modus('offen'); let h = await frage('Was will Frau Mara Testfeld?', [text('Mara Testfeld will kündigen.')]); soll('3 offen: Klartext wie gewählt', h.length === 1 && /Mara Testfeld/.test(h[0]), h[0]);
    await modus('maske'); h = await frage('Und weiter?', [text('Gut.')]); dicht('3 nach dem Umschalten auf die Maske geht der offene Verlauf nicht mit', h);
    h = await frage('Noch etwas?', [text('Gut.')]); soll('3 … danach läuft das Gespräch mit Verlauf weiter', h.length === 1 && /Und weiter/.test(h[0]), (h[0] || '').slice(0, 300));
    await p.click('[data-c="neu"]'); await p.evaluate(() => PrivateAkteKI.frei.setzen('Anna Beispiel', true)); h = await frage('Notiz für Anna Beispiel', [text('Gut.')]); soll('3 freigegeben: lesbar wie gewählt', h.length === 1 && /Anna Beispiel/.test(h[0]), h[0]);
    await p.evaluate(() => PrivateAkteKI.frei.setzen('Anna Beispiel', false)); h = await frage('Und weiter?', [text('Gut.')]); dicht('3 Freigabe zurückgenommen: der Verlauf mit der Angabe geht nicht mit', h);
    await p.click('[data-c="neu"]'); await p.evaluate(() => PrivateAkteKI.gesundheit.setzen(false)); h = await frage('Was steht im Befund?', [ruf('unterlage_lesen', { kennung:'U1' }), text('Gut.')], ids.g); soll('3 Gesundheit frei: der Befund wird gelesen', h.length === 2 && /Ruhe empfohlen/.test(h[1]), (h[1] || '').slice(-300));
    await p.evaluate(() => PrivateAkteKI.gesundheit.setzen(true)); h = await frage('Und weiter?', [text('Gut.')]); soll('3 Gesundheit wieder verdeckt: der Befund geht nicht noch einmal mit', h.length === 1 && !/Ruhe empfohlen|Befund/.test(h[0]), (h[0] || '').slice(0, 300));
    soll('keine Seitenfehler (Wechsel)', !p.fehler.length, p.fehler.join()); await ctx.close(); },
  async name(b){ const { ctx, p, frage, ids } = await neu(b);
    let h = await frage('Was will Mara Testfeld?', [text('Gut.')], ids.a); dicht('4 Name ohne Anrede: die offene Unterlage verrät ihn', h);
    await p.click('[data-c="neu"]'); h = await frage('Was will Testfeld von mir?', [text('Gut.')], ids.a); dicht('4 … auch der Nachname allein', h);
    await p.click('[data-c="neu"]'); h = await frage('Suche alles zu Mara Testfeld', [ruf('suchen', { frage:'Vertrag' }), text('Gut.')]); dicht('4 … auch ohne offene Unterlage, und im Titel des Treffers', h, 2);
    await p.click('[data-c="neu"]'); h = await frage('Rabattwoche Möbelhaus: lohnt sich das?', [text('Gut.')], ids.a); soll('4 zwei große Wörter, die kein Name sind, bleiben lesbar (F1)', h.length === 1 && /Rabattwoche Möbelhaus/.test(h[0]), h[0]);
    const k = await p.evaluate(() => PrivateAkteKI.kopie.auftrag('Schreib an Mara Testfeld wegen des Vertrags', true)); soll('4 Kopier-Weg: derselbe Schutz', k.ok && !KLAR.test(k.text) && k.wer.some(w => w[1] === 'Mara Testfeld'), JSON.stringify(k).slice(0, 300));
    soll('keine Seitenfehler (Name)', !p.fehler.length, p.fehler.join()); await ctx.close(); },
};
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(TEILE).map(async ([n, f]) => { try { await f(b); } catch (e) { soll(`${n} läuft durch`, false, String(e.message).split('\n').slice(0, 2).join(' ')); } })); await b.close(); console.log(`Maske dicht: ${gruen} grün · ${rot.length} ROT`); process.exit(rot.length ? 1 : 0); })();
