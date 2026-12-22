// Probe „Datei-Organizer im Rahmen: Personen der Akte in der KI-Maske“ (0.9.61, HS5 22.12.2026, Datenschutz; DO #230).
// Ganzer Weg: Personen stehen in der Akte, zwei Dateien werden im echten Organizer eingelesen, „Mit großer KI sortieren“ › „Direkt mit Claude“, die Anfrage wird
// abgefangen. Namen der Akte ohne Anrede, klein geschrieben, halber Doppelname, Straßen und eine Tabelle mit Kopfzeile dürfen nicht darin stehen. Alles erfunden.
// GEGEN=1: die Akte nennt dem Organizer keine Personen (__haushaltAlt) und prüft nicht nach (__leckPruefenAlt) → Namen stehen in der Anfrage → rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-maske-0961.cjs
const { chromium } = require('playwright');
const BASIS = process.env.BASIS || 'http://localhost:8765/', GEGEN = process.env.GEGEN || '', SCHLUESSEL = `sk-ant-api03-${'Probe_'.repeat(14)}`; // erfunden, hat nur die Form
let nr = 0;
const antwort = t => ({ id:`msg_${++nr}`, type:'message', role:'assistant', model:'claude-opus-5-5', content:[{ type:'text', text:t }], stop_reason:'end_turn', stop_sequence:null, usage:{ input_tokens:600, output_tokens:40, cache_creation_input_tokens:0, cache_read_input_tokens:0 } });
function strom(msg){
  const ev = (type, daten) => `event: ${type}\ndata: ${JSON.stringify({ type, ...daten })}\n\n`;
  let aus = ev('message_start', { message:{ ...msg, content:[], stop_reason:null, usage:{ ...msg.usage, output_tokens:0 } } });
  msg.content.forEach((b, i) => { aus += ev('content_block_start', { index:i, content_block:{ type:'text', text:'' } }) + ev('content_block_delta', { index:i, delta:{ type:'text_delta', text:b.text } }) + ev('content_block_stop', { index:i }); });
  return aus + ev('message_delta', { delta:{ stop_reason:msg.stop_reason, stop_sequence:null }, usage:{ output_tokens:msg.usage.output_tokens } }) + ev('message_stop', {});
}
const NOTIZ = 'Notiz: jörg müller zahlt die Rechnung über 12,00 EUR. Müller war gestern da, danach kam Jörg. Lüdtke bringt den Schlüssel.';
const LISTE = 'Hausliste der Mieter\nName;Vorname;Geburtsdatum\nBrinkholm;Jorin;04.05.1978\nWiekhorst;Ilva;11.09.1982';
const STRASSE = 'Der Mieter wohnt in Karl-Marx-Straße 5 und zahlt morgen. Früher Alte Straße 7, davor Platz der Republik 1. Dazu Neue\u202fAllee\u202f9 und Hans\u2011Sachs\u2011Straße\u00a08. Rechnung 12,00 EUR.'; // 0.9.63, Datei-Organizer 0.4.53
const DOPPEL = `Rechnung für Frau Eva Sommer-Krautwald. Krautwald zahlt morgen 12,00 EUR. Brief an Ole\u200bLundqvist.\n${'-'.repeat(200)}\nEnde`; // halber Doppelname, unsichtbares Zeichen, lange Trennlinie
const GEHEIM = /Marx|Alte Straße|Republik|Neue\sAllee|Sachs|Sommer|Krautwald|Lundqvist|jörg|müller|lüdtke|kranz|Brinkholm|Jorin|Wiekhorst|Ilva|04\.05\.1978|11\.09\.1982/i;
(async () => {
  const b = await chromium.launch(); let gruen = 0, rot = 0; const soll = (was, ok, mehr = '') => { ok ? gruen++ : rot++; console.log(`${ok ? '🟢' : '🔴'} ${was}${ok || !mehr ? '' : ` – ${String(mehr).slice(0, 300)}`}`); };
  try {
    const ctx = await b.newContext({ viewport:{ width:1280, height:900 }, serviceWorkers:'block', locale:'de-DE' }); await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
    await ctx.addInitScript(g => { if (g === '1') globalThis.__haushaltAlt = globalThis.__leckPruefenAlt = true; }, GEGEN);
    const p = await ctx.newPage(), fehler = [], hin = []; p.setDefaultTimeout(20000); p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => void d.accept());
    await ctx.route('https://api.anthropic.com/**', async r => { const q = r.request(), cors = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'POST, OPTIONS' }; if (q.method() === 'OPTIONS') return r.fulfill({ status:204, headers:cors });
      hin.push(q.postData() || ''); return r.fulfill({ status:200, headers:{ ...cors, 'content-type':'text/event-stream' }, body:strom(antwort('{"plan":[]}')) }); });
    await p.goto(BASIS); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1');
    await p.evaluate(async key => { localStorage.setItem('pa_ki_einst_v1', JSON.stringify({ euOk:true })); await window.PAKiLaden(); await PrivateAkteKI.schluessel.speichern(key); const t = PrivateAkteTresor; await t.akten.personAnlegen('Jörg Müller'); await t.akten.personAnlegen('Mara Kranz-Lüdtke'); await echtLaden(); fRahmen('organizer'); }, SCHLUESSEL);
    let f = null; for (let i = 0; i < 120 && !f; i++) { f = p.frames().find(x => /datei-organizer/.test(x.url()) && x !== p.mainFrame()); if (!f) await p.waitForTimeout(250); }
    await f.waitForFunction(() => !!window.DO_RAHMEN); await f.evaluate(() => { localStorage.setItem('do-ki-rueckfragen', 'aus'); location.hash = 'ordner'; });
    await f.locator('[data-dateien-eingabe]').setInputFiles([['notiz.txt', NOTIZ], ['liste.txt', LISTE], ['strasse.txt', STRASSE], ['doppel.txt', DOPPEL]].map(([name, t]) => ({ name, mimeType:'text/plain', buffer:Buffer.from(t) })));
    await f.waitForFunction(() => !document.querySelector('[data-ladeanzeige]') && /4 Dateien|4 im Eingang/.test(document.body.innerText)); await f.evaluate(() => { location.hash = 'sortieren'; });
    const knopf = f.locator('[data-ki-handlung]').first(); await knopf.waitFor(); await knopf.click(); for (let i = 0; i < 80 && !hin.length; i++) await p.waitForTimeout(250);
    const t = hin.join('\n'), da = GEHEIM.exec(t);
    soll('„Direkt mit Claude“ im Organizer: der Auftrag mit allen vier Dateien geht hinaus', [1, 2, 3, 4].every(n => t.includes(`=== D0${n} ===`)) && /12,00/.test(t), `${hin.length} Anfragen; ${await f.evaluate(() => document.body.innerText.match(/[^\n]*(?:Leck|lädt noch|Nicht gesendet|ging nicht)[^\n]*/)?.[0] || '')}`);
    soll('Personen der Akte ohne Anrede, klein geschrieben, halber Doppelname, Tabelle mit Kopfzeile, Straßen, unsichtbares Zeichen: nichts davon lesbar', !!t && !da, da ? t.slice(Math.max(0, da.index - 80), da.index + 60) : 'keine Anfrage');
    soll('keine Seitenfehler', !fehler.length, fehler.join());
  } catch (e) { soll('läuft durch', false, String(e.message).split('\n').slice(0, 2).join(' ')); }
  await b.close(); console.log(`Organizer-Maske: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
})();
