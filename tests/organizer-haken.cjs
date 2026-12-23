// Probe „Haken für den Datei-Organizer im Rahmen“ (Runde 2.28.123, HS4 17.12.2026; wie Familienakte #411/#412/#415/#416).
// Geprüft wird der Vertrag, den der Organizer im Rahmen sieht (window.DO_RAHMEN, gesetzt von rahmen/organizer-bruecke.js aus window.PrivateAkteRahmen):
//   leckPruefen(text) → {leck, grund}: Name/Anschrift der Akte → Leck, Grund mit Art und Teil (D07), nie der Name; verdeckter Text → kein Leck;
//                       leere Akte → {leck:true, grund:"Profil leer – nicht geprüft"}
//   gesundheitZurKi()  → ab Werk „verdeckt“, nach dem Schalter des ✦ „frei“
//   ich()/ichImText()  → Name und Teile des Handy-Besitzers, keine Anschrift; Anschrift nur als ja/nein
//   kiDirekt()         → ohne Schlüssel {grund}; mit Schlüssel fragen(): verdeckter Text geht hinaus (gestellte Schnittstelle), ein Name aus der
//                       Akte NICHT (Leck-Prüfung vor dem Senden, keine Anfrage), Tagesgrenze erreicht → keine Anfrage
// Erfundene Person, erfundener Schlüssel; die Schnittstelle von Anthropic ist gestellt – es geht kein echter Aufruf hinaus.
// GEGEN=1: Hülle prüft nicht (__leckPruefenAlt) → Leck bleibt unerkannt und kiDirekt sendet den Namen → rot.
// GEGEN=2: Brücke ohne Haken (__…Alt) → DO_RAHMEN hat die Haken nicht → rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-haken.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '';
const SCHLUESSEL = `sk-ant-api03-${'Probe_'.repeat(14)}`; // erfunden, hat nur die Form
let nr = 0;
const antwort = t => ({ id:`msg_${++nr}`, type:'message', role:'assistant', model:'claude-opus-5-5', content:[{ type:'text', text:t }], stop_reason:'end_turn', stop_sequence:null, usage:{ input_tokens:600, output_tokens:40, cache_creation_input_tokens:0, cache_read_input_tokens:0 } });
function strom(msg){
  const ev = (type, daten) => `event: ${type}\ndata: ${JSON.stringify({ type, ...daten })}\n\n`;
  let aus = ev('message_start', { message:{ ...msg, content:[], stop_reason:null, usage:{ ...msg.usage, output_tokens:0 } } });
  msg.content.forEach((b, i) => { aus += ev('content_block_start', { index:i, content_block:{ type:'text', text:'' } }) + ev('content_block_delta', { index:i, delta:{ type:'text_delta', text:b.text } }) + ev('content_block_stop', { index:i }); });
  return aus + ev('message_delta', { delta:{ stop_reason:msg.stop_reason, stop_sequence:null }, usage:{ output_tokens:msg.usage.output_tokens } }) + ev('message_stop', {});
}
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  async function seite(mitPerson) {
    const ctx = await b.newContext({ viewport:{ width:1280, height:900 } });
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
    if (GEGEN === '1') await ctx.addInitScript(() => { if (window === window.top) window.__leckPruefenAlt = true; });
    if (GEGEN === '2') await ctx.addInitScript(() => { if (window === window.top) Object.assign(window, { __leckPruefenHakenAlt:true, __kiDirektAlt:true, __ichAlt:true, __gesundheitZurKiAlt:true }); });
    const p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
    const buch = { anfragen:[] };
    await p.route('https://api.anthropic.com/**', async route => {
      const req = route.request(), cors = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'POST, OPTIONS' };
      if (req.method() === 'OPTIONS') return route.fulfill({ status:204, headers:cors });
      const body = JSON.parse(req.postData() || '{}'); buch.anfragen.push(JSON.stringify(body.messages));
      return route.fulfill({ status:200, headers:{ ...cors, 'content-type':'text/event-stream' }, body:strom(antwort('{"plan":[]}')) });
    });
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 });
    if (mitPerson) await p.evaluate(async () => {
      const t = window.PrivateAkteTresor, ilva = await t.akten.personAnlegen('Ilva Sandmoor'); await t.akten.personAnlegen('Tore Wiek');
      await t.akten.kontaktSpeichern(ilva, { street:'Mühlenweg 3b', postalCode:'24103', city:'Kiel', email:'ilva@beispiel.invalid' });
      localStorage.setItem('familienakte-ich-v1', ilva); await echtLaden();
    });
    await p.evaluate(() => fRahmen('organizer'));
    let f = null;
    for (let i = 0; i < 120 && !f; i++) { f = p.frames().find(x => /datei-organizer/.test(x.url()) && x !== p.mainFrame()); if (!f) await p.waitForTimeout(250); }
    await f.waitForFunction(() => !!window.DO_RAHMEN, null, { timeout:30000 });
    return { ctx, p, f, buch, fehler };
  }

  // ── Akte mit Person ──
  const { ctx, p, f, buch, fehler } = await seite(true);
  const haken = await f.evaluate(() => ['leckPruefen', 'kiDirekt', 'ich', 'ichImText', 'gesundheitZurKi'].filter(n => typeof window.DO_RAHMEN[n] === 'function'));
  soll(haken.length === 5, `DO_RAHMEN hat die Haken leckPruefen, kiDirekt, ich, ichImText, gesundheitZurKi (${haken.join(', ')})`);
  const l = await f.evaluate(async () => {
    const R = window.DO_RAHMEN; if (!R.leckPruefen) return null;
    return { name: await R.leckPruefen('=== D01 ===\nRechnung Stadtwerke\n=== D07 ===\nBrief an Ilva Sandmoor wegen Nebenkosten'), teil: await R.leckPruefen('Schreiben für Ilva, Kundin seit 2019'), kleinWort: await R.leckPruefen('Schreiben für ilva, Kundin seit 2019'),
      anschrift: await R.leckPruefen('### T3\nLieferung an Mühlenweg 3b'), verdeckt: await R.leckPruefen('=== D07 ===\nBrief an ⟦NAME-1⟧, ⟦ADRESSE-1⟧ wegen Nebenkosten'), firma: await R.leckPruefen('Stadtwerke Beispielstadt GmbH, Rechnung 2026') };
  });
  soll(!!l && l.name.leck && l.name.kennungen.join() === 'D07' && /D07/.test(l.name.grund) && !/Ilva|Sandmoor/i.test(l.name.grund), `leckPruefen: Name der Akte → Leck, kennungen [D07], Grund ohne Namen („${l && l.name.grund}“, ${JSON.stringify(l && l.name.kennungen)})`);
  soll(!!l && l.teil.leck && !/ilva/i.test(l.teil.grund) && !l.kleinWort.leck, 'leckPruefen: Namensteil (groß) allein → Leck, Grund ohne Namen; klein geschrieben kein Leck (FA #416: einzelnes Namenswort nur groß)');
  soll(!!l && l.anschrift.leck && l.anschrift.kennungen.join() === 'T3' && !/Mühlenweg/.test(l.anschrift.grund), `leckPruefen: Anschrift → Leck, kennungen [T3], Grund ohne Anschrift („${l && l.anschrift.grund}“)`);
  soll(!!l && !l.verdeckt.leck && !l.verdeckt.grund && Array.isArray(l.verdeckt.kennungen) && !l.verdeckt.kennungen.length && !l.firma.leck, 'leckPruefen: verdeckter Text und eine Firma → kein Leck');
  const g = await f.evaluate(async () => { const R = window.DO_RAHMEN; if (!R.gesundheitZurKi) return null; const vor = R.gesundheitZurKi(); localStorage.setItem('familienakte-ki-gesundheit-v1', 'frei'); const nach = R.gesundheitZurKi(); localStorage.removeItem('familienakte-ki-gesundheit-v1'); return { vor, nach, zurueck: R.gesundheitZurKi() }; });
  soll(!!g && g.vor === 'verdeckt' && g.nach === 'frei' && g.zurueck === 'verdeckt', `gesundheitZurKi: ab Werk „verdeckt“, nach dem Schalter „frei“ (${JSON.stringify(g)})`);
  const i = await f.evaluate(() => { const R = window.DO_RAHMEN; if (!R.ich) return null; const ich = R.ich(); return { ich, voll: R.ichImText('Herrn Ilva Sandmoor, Mühlenweg 3b, 24103 Kiel'), nach: R.ichImText('Familie Sandmoor'), plz: R.ichImText('Abholung 24103 Kiel') }; });
  soll(!!i && i.ich && i.ich.name === 'Ilva Sandmoor' && i.ich.teile.join() === 'Ilva,Sandmoor' && Object.keys(i.ich).sort().join() === 'name,teile', `ich(): Name und Teile, keine Anschrift (${JSON.stringify(i && i.ich)})`);
  soll(!!i && i.voll.name && i.voll.anschrift && !i.nach.name && !i.nach.anschrift && i.plz.anschrift && !i.plz.name, `ichImText: ja/nein für Name und Anschrift, Nachname allein zählt nicht (${JSON.stringify(i && [i.voll, i.nach, i.plz])})`);
  // kiDirekt: erst ohne Schlüssel, dann mit (erfundener Schlüssel, gestellte Schnittstelle)
  const ohne = await f.evaluate(async () => { const R = window.DO_RAHMEN; if (!R.kiDirekt) return null; const w = await R.kiDirekt(); return { grund: w && w.grund || '', fragen: !!(w && w.fragen) }; });
  soll(!!ohne && !ohne.fragen && /Schlüssel/.test(ohne.grund), `kiDirekt ohne Schlüssel: Grund statt Weg („${ohne && ohne.grund}“)`);
  await p.evaluate(async key => { localStorage.setItem('pa_ki_einst_v1', JSON.stringify({ euOk:true })); await window.PAKiLaden(); await window.PrivateAkteKI.schluessel.speichern(key); }, SCHLUESSEL);
  const k = await f.evaluate(async () => {
    const R = window.DO_RAHMEN; if (!R.kiDirekt) return null; const w = await R.kiDirekt(); if (!w || !w.fragen) return { grund: w && w.grund };
    const aus = {}; try { aus.gut = await w.fragen('=== D01 ===\nBrief an ⟦NAME-1⟧ zur Nebenkostenabrechnung. Plan als JSON.'); } catch (e) { aus.gutFehler = e.message; }
    try { aus.leck = await w.fragen('=== D04 ===\nBrief an Ilva Sandmoor zur Nebenkostenabrechnung.'); } catch (e) { aus.leckFehler = e.message; }
    return aus;
  });
  soll(!!k && k.gut === '{"plan":[]}', `kiDirekt mit Schlüssel: verdeckter Auftrag geht hinaus, Antwort kommt zurück (${JSON.stringify(k)})`);
  soll(!!k && !k.leck && /Nicht gesendet/.test(k.leckFehler || '') && /D04/.test(k.leckFehler || '') && !/Ilva|Sandmoor/.test(k.leckFehler || ''), `kiDirekt: Name der Akte im Auftrag → Fehler vor dem Senden, ohne Namen („${k && k.leckFehler}“)`);
  soll(buch.anfragen.length === 1 && !buch.anfragen.some(a => /Ilva|Sandmoor/.test(a)), `an die Schnittstelle ging genau 1 Anfrage, ohne Namen der Akte (${buch.anfragen.length})`);
  const grenze = await f.evaluate(async () => {
    const t = new Date(), tag = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    localStorage.setItem('pa_ki_tag_v1', JSON.stringify({ tag, eur: 99 }));
    const w = await window.DO_RAHMEN.kiDirekt(); try { await w.fragen('=== D02 ===\n⟦NAME-1⟧'); return ''; } catch (e) { return e.message; }
  }).catch(e => 'Probe-Fehler: ' + e.message);
  soll(/Tagesgrenze/.test(grenze) && buch.anfragen.length === 1, `kiDirekt: Tagesgrenze erreicht → keine Anfrage („${grenze}“)`);
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await ctx.close();

  // ── Akte ohne Personen: leeres Profil ──
  const leer = await seite(false);
  const lp = await leer.f.evaluate(async () => window.DO_RAHMEN.leckPruefen ? window.DO_RAHMEN.leckPruefen('Brief an jemanden') : null);
  soll(!!lp && lp.leck === true && lp.grund === 'Profil leer – nicht geprüft' && Array.isArray(lp.kennungen), `leckPruefen bei leerem Profil: {leck:true, grund:"Profil leer – nicht geprüft"} (${JSON.stringify(lp)})`);
  const ichLeer = await leer.f.evaluate(() => window.DO_RAHMEN.ich ? window.DO_RAHMEN.ich() : 'fehlt');
  soll(ichLeer === null, `ich() ohne Handy-Besitzer → null (${JSON.stringify(ichLeer)})`);
  await leer.ctx.close();

  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
