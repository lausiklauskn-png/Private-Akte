// Probe „Organizer im Rahmen, Runde 2.28.124“ (HS5 18.12.2026; wie Familienakte #419, Datei-Organizer d8fada2). Geprüft im echten Rahmen:
//   textNutzen      DO_RAHMEN.textNutzen {lesen, waehlen, hoeren}: ab Werk true; waehlen(false) setzt die Wahl der Akte; eine Änderung der Akte
//                   kommt im Rahmen als „do-rahmen-text-nutzen“ an; hoeren meldet sie, Abmelden wirkt
//   kiDirekt        max_tokens 64 000 (Tagesgrenze frei), gedeckelt durch den Rest der Tagesgrenze; abgeschnitten / abgelehnt / leer → lesbarer Fehler
//   Titel/Datum     Übernahme aus dem Organizer: kein Übergabetag im Titel und nicht als Datum (außer im Organizer bestätigt), Briefdatum reist mit
//   Annahme-Zeile   „Aus dem Organizer übernehmen · n von n“ im Fenster „Ordner in die Akte legen“
//   Knopf           antwortet sofort: Eindrücken ab pointerdown (.knopf-gedrueckt), Punkte (data-arbeitet), solange er sich sperrt
// Erfundene Dateien, erfundener Schlüssel; die Schnittstelle von Anthropic ist gestellt – es geht kein echter Aufruf hinaus.
// GEGEN=1: alte Stände über die Schalter (__textNutzenAlt, __direktAntwortAlt, __titelDatumAlt, __knopfAntwortAlt) → rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-124.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '';
const SCHLUESSEL = `sk-ant-api03-${'Probe_'.repeat(14)}`; // erfunden, hat nur die Form
let nr = 0;
const antwort = (t, stop = 'end_turn') => ({ id:`msg_${++nr}`, type:'message', role:'assistant', model:'claude-opus-5-5', content:t === null ? [] : [{ type:'text', text:t }], stop_reason:stop, stop_sequence:null, usage:{ input_tokens:600, output_tokens:40, cache_creation_input_tokens:0, cache_read_input_tokens:0 } });
function strom(msg){
  const ev = (type, daten) => `event: ${type}\ndata: ${JSON.stringify({ type, ...daten })}\n\n`;
  let aus = ev('message_start', { message:{ ...msg, content:[], stop_reason:null, usage:{ ...msg.usage, output_tokens:0 } } });
  msg.content.forEach((b, i) => { aus += ev('content_block_start', { index:i, content_block:{ type:'text', text:'' } }) + ev('content_block_delta', { index:i, delta:{ type:'text_delta', text:b.text } }) + ev('content_block_stop', { index:i }); });
  return aus + ev('message_delta', { delta:{ stop_reason:msg.stop_reason, stop_sequence:null }, usage:{ output_tokens:msg.usage.output_tokens } }) + ev('message_stop', {});
}
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport:{ width:1280, height:900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  if (GEGEN === '1') await ctx.addInitScript(() => { if (window === window.top) Object.assign(window, { __textNutzenAlt:true, __direktAntwortAlt:true, __titelDatumAlt:true, __knopfAntwortAlt:true, __titelReparaturAlt:true }); });
  const p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
  const buch = { anfragen:[], naechste:[] };
  await p.route('https://api.anthropic.com/**', async route => {
    const req = route.request(), cors = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status:204, headers:cors });
    const body = JSON.parse(req.postData() || '{}'); buch.anfragen.push(body);
    const [t, stop] = buch.naechste.shift() || ['{"plan":[]}', 'end_turn'];
    return route.fulfill({ status:200, headers:{ ...cors, 'content-type':'text/event-stream' }, body:strom(antwort(t, stop)) });
  });
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 });
  await p.evaluate(async () => { const t = window.PrivateAkteTresor, ilva = await t.akten.personAnlegen('Ilva Sandmoor'); localStorage.setItem('familienakte-ich-v1', ilva); await echtLaden(); });
  await p.evaluate(() => fRahmen('organizer'));
  let f = null;
  for (let i = 0; i < 120 && !f; i++) { f = p.frames().find(x => /datei-organizer/.test(x.url()) && x !== p.mainFrame()); if (!f) await p.waitForTimeout(250); }
  await f.waitForFunction(() => !!window.DO_RAHMEN, null, { timeout:30000 });

  // ── textNutzen ──
  const tn = await f.evaluate(async () => {
    const R = window.DO_RAHMEN; if (!R.textNutzen) return null;
    const aus = { arten: ['lesen', 'waehlen', 'hoeren'].map(n => typeof R.textNutzen[n]), ab: R.textNutzen.lesen(), ereignis: [], gehoert: [] };
    addEventListener('do-rahmen-text-nutzen', e => aus.ereignis.push(e.detail));
    const ab = R.textNutzen.hoeren(an => aus.gehoert.push(an));
    R.textNutzen.waehlen(false); aus.gespeichert = parent.localStorage.getItem('familienakte-stapel-text-nutzen-v1'); aus.nachWahl = R.textNutzen.lesen();
    parent.PrivateAkteTresor.rahmen.textNutzen.waehlen(true); // Änderung von der Seite der Akte
    ab(); parent.PrivateAkteTresor.rahmen.textNutzen.waehlen(false); // nach dem Abmelden nicht mehr gehört
    aus.ende = R.textNutzen.lesen(); parent.PrivateAkteTresor.rahmen.textNutzen.waehlen(true);
    return aus;
  });
  soll(!!tn && tn.arten.every(a => a === 'function') && tn.ab === true, `DO_RAHMEN.textNutzen {lesen, waehlen, hoeren}, ab Werk „vorhandenen Text nutzen“ (${JSON.stringify(tn && [tn.arten, tn.ab])})`);
  soll(!!tn && tn.gespeichert === 'nein' && tn.nachWahl === false && tn.ende === false, `waehlen(false) setzt die Wahl der Akte (${JSON.stringify(tn && [tn.gespeichert, tn.nachWahl, tn.ende])})`);
  soll(!!tn && tn.ereignis.join() === 'false,true,false,true' && tn.gehoert.join() === 'false,true', `Änderungen beider Seiten: Ereignis „do-rahmen-text-nutzen“ im Rahmen, hoeren meldet bis zum Abmelden (${JSON.stringify(tn && [tn.ereignis, tn.gehoert])})`);

  // ── kiDirekt: Antwortgrenze und lesbare Fehler ──
  await p.evaluate(async key => { localStorage.setItem('pa_ki_einst_v1', JSON.stringify({ euOk:true })); await window.PAKiLaden(); await window.PrivateAkteKI.schluessel.speichern(key); }, SCHLUESSEL);
  const frag = async (antworten, tagEur) => f.evaluate(async ([a, eur]) => {
    const t = new Date(), tag = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    parent.localStorage.setItem('pa_ki_tag_v1', JSON.stringify({ tag, eur }));
    const w = await window.DO_RAHMEN.kiDirekt(); try { return { text: await w.fragen('=== D01 ===\nBrief an ⟦NAME-1⟧. Plan als JSON.') }; } catch (e) { return { fehler: e.message }; }
  }, [antworten, tagEur]);
  let r = await frag(null, 0);
  soll(r.text === '{"plan":[]}' && buch.anfragen[0]?.max_tokens === 64000, `kiDirekt: Antwortgrenze 64 000 bei freier Tagesgrenze (${buch.anfragen[0]?.max_tokens})`);
  r = await frag(null, 4.9);
  const gedeckelt = buch.anfragen[1]?.max_tokens;
  soll(gedeckelt >= 4000 && gedeckelt < 64000, `kiDirekt: kurz vor der Tagesgrenze gedeckelt auf den Rest (${gedeckelt})`);
  buch.naechste.push(['{"plan":[{"kennung":"D01"', 'max_tokens']); r = await frag(null, 0);
  soll(/abgeschnitten/.test(r.fehler || '') && /Grenze 64\.000 Token/.test(r.fehler || '') && !r.text, `abgeschnittene Antwort → lesbarer Fehler statt halbem Text („${r.fehler || r.text}“)`);
  buch.naechste.push(['', 'refusal']); r = await frag(null, 0);
  soll(/abgelehnt/.test(r.fehler || ''), `abgelehnte Anfrage → lesbarer Fehler („${r.fehler || r.text}“)`);
  buch.naechste.push([null, 'end_turn']); r = await frag(null, 0);
  soll(/leere Antwort/.test(r.fehler || ''), `leere Antwort → lesbarer Fehler („${r.fehler || JSON.stringify(r.text)}“)`);
  await p.evaluate(() => localStorage.removeItem('pa_ki_tag_v1'));

  // ── Titel und Briefdatum aus dem Organizer; die Annahme als EINE Zeile ──
  const heute = new Date().toISOString().slice(0, 10), [jj, mm, tt] = heute.split('-');
  const ti = await p.evaluate(async ([heute, deTag]) => {
    const t = window.PrivateAkteTresor, datei = (n, inhalt) => new File([inhalt], n, { type:'text/plain' });
    const d = [datei('Post-Probe.txt', 'Erfundenes Schreiben zum Arbeitsverhältnis'), datei('Strom-Probe.txt', 'Erfundene Stromrechnung')];
    const eintrag = [{ titel:`Arbeitsverhältnis · Muster Post AG · ${deTag}`, datum:heute, schriftstueck:'Arbeitsverhältnis', absender:'Muster Post AG' },
      { titel:'Rechnung · Stadtwerke Probe · 05.03.2026', datum:'2026-03-05', schriftstueck:'Rechnung', absender:'Stadtwerke Probe' }];
    const index = JSON.stringify({ format:'datei-organizer-index', fassung:1, erstellt:`${heute}T08:00:00.000Z`, app:'Datei-Organizer', hinweis:'', lernregeln:[], verlauf:[],
      dateien: d.map((f, i) => ({ pfad:f.name, name:f.name, groesse:f.size, pruefstand:'frei', gesiebt_bis:'Inhalt', dringlichkeit:'keine', nummern:[], gruende:{}, kurzfassung:'', paperless:{ tags:[] },
        kategorie:'Arbeit & Beruf', sicherheit:{ kategorie:'von dir' }, ...eintrag[i] })) });
    Object.assign(ord, t.organizer.ausStapel('Probe', index, d.map(f => ({ pfad:f.name, datei:f })))); fOrdner();
    return true;
  }, [heute, `${tt}.${mm}.${jj}`]);
  await p.evaluate(() => { window.__ordZeilen = []; const o = document.getElementById('ord-stand'); new MutationObserver(() => { const t = o.textContent; if (t && window.__ordZeilen[window.__ordZeilen.length - 1] !== t) window.__ordZeilen.push(t); }).observe(o, { childList:true, characterData:true, subtree:true }); });
  await p.click('form[data-form=ordner] button[type=submit]');
  await p.waitForFunction(() => !document.querySelector('form[data-form=ordner]'), null, { timeout:30000 }).catch(() => {});
  const zeile = await p.evaluate(() => window.__ordZeilen || null);
  const doks = await p.evaluate(async () => (await window.PrivateAkteTresor.liste()).filter(x => /-Probe\.txt$/.test(x.originalName)).map(x => ({ n:x.originalName, titel:x.titel, datum:x.documentDate })));
  const post = doks.find(x => x.n === 'Post-Probe.txt'), strom2 = doks.find(x => x.n === 'Strom-Probe.txt');
  soll(!!ti && !!post && !new RegExp(`${tt}\\.${mm}\\.${jj}`).test(post.titel || '') && /Muster Post AG/.test(post.titel || '') && !post.datum, `kein Übergabetag im Titel und nicht als Datum („${post && post.titel}“, ${post && post.datum})`);
  soll(!!strom2 && strom2.datum === '2026-03-05' && /05\.03\.2026/.test(strom2.titel || ''), `Briefdatum reist mit, Titel aus dem Organizer („${strom2 && strom2.titel}“, ${strom2 && strom2.datum})`);
  soll(Array.isArray(zeile) && zeile.length > 0 && zeile.every(z => /^Aus dem Organizer übernehmen · \d+ von 2$/.test(z)) && zeile[zeile.length - 1] === 'Aus dem Organizer übernehmen · 2 von 2', `Annahme als EINE Zeile „Aus dem Organizer übernehmen · k von n“ (${JSON.stringify(zeile)})`);

  // ── Titel-Reparatur alter Organizer-Ablagen (einmalig, FA #420) ──
  const rep = await p.evaluate(async deTag => {
    const t = window.PrivateAkteTresor;
    const a = await t.ablegen(new File(['Erfundener Altbrief'], 'Alt-Probe.txt', { type:'text/plain' }), { bereich:'Arbeit & Beruf', datum:null, titel:`Arbeitsverhältnis · Muster Post AG – · Sandmoor Ilva · ${deTag}`, notiz:'Aus dem Datei-Organizer – Art: Arbeitsverhältnis · Pfad: Alt-Probe.txt' });
    const b = await t.ablegen(new File(['Erfundener Handbrief'], 'Hand-Probe.txt', { type:'text/plain' }), { bereich:'Arbeit & Beruf', datum:null, titel:`Notiz · ${deTag}`, notiz:'Von Hand abgelegt' });
    Object.keys(localStorage).filter(k => k.startsWith('pa-titel-bereinigt-124:')).forEach(k => localStorage.removeItem(k));
    const n = await t.titelBereinigen(), n2 = await t.titelBereinigen(), l = await t.liste();
    return { n, n2, alt: l.find(x => x.id === a.id)?.titel, hand: l.find(x => x.id === b.id)?.titel };
  }, `${tt}.${mm}.${jj}`);
  soll(rep.n >= 1 && rep.alt === 'Arbeitsverhältnis · Muster Post AG' && rep.hand === `Notiz · ${tt}.${mm}.${jj}`, `Titel-Reparatur: Ablagedatum, Strich und Personenname aus alten Organizer-Titeln, anderes bleibt („${rep.alt}“, „${rep.hand}“, ${rep.n})`);
  soll(rep.n2 === 0, `Titel-Reparatur läuft je Akte nur einmal (${rep.n2})`);

  // ── Knopf antwortet sofort ──
  const kn = await p.evaluate(async () => {
    const k = document.createElement('button'); k.textContent = 'Probe-Knopf'; k.id = 'probe-knopf'; k.style.cssText = 'position:fixed;left:40px;top:40px;z-index:99999';
    k.onclick = () => { k.disabled = true; setTimeout(() => { k.disabled = false; }, 900); }; document.body.append(k); return true;
  });
  const box = await p.locator('#probe-knopf').boundingBox();
  await p.mouse.move(box.x + 10, box.y + 8); await p.mouse.down();
  const gedrueckt = await p.evaluate(() => { const k = document.querySelector('#probe-knopf'); return { klasse:k.classList.contains('knopf-gedrueckt'), verschoben:getComputedStyle(k).translate }; });
  await p.mouse.up();
  await p.waitForTimeout(150);
  const arbeitet = await p.evaluate(() => { const k = document.querySelector('#probe-knopf'); return { punkte:k.hasAttribute('data-arbeitet'), nach:getComputedStyle(k, '::after').content, hoehe:k.getBoundingClientRect().height }; });
  await p.waitForTimeout(1500);
  const frei = await p.evaluate(() => { const k = document.querySelector('#probe-knopf'); return { punkte:k.hasAttribute('data-arbeitet'), klasse:k.classList.contains('knopf-gedrueckt') }; });
  soll(kn && gedrueckt.klasse && /1px/.test(gedrueckt.verschoben), `Knopf drückt sich beim Tippen ein (pointerdown, ${JSON.stringify(gedrueckt)})`);
  soll(arbeitet.punkte && arbeitet.nach !== 'none' && !frei.punkte && !frei.klasse, `Punkte am Knopf, solange er arbeitet, danach weg (${JSON.stringify([arbeitet, frei])})`);
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
