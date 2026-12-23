// Probe des Co-Piloten „Mit KI arbeiten“ im echten Browser, Handy- und PC-Breite. Erfundene Unterlagen, erfundener Schlüssel;
// die Schnittstelle von Anthropic ist gestellt (jede Anfrage wird abgefangen und beantwortet, es geht kein echter Aufruf hinaus).
// Vorher im Repo-Ordner: python3 -m http.server 8765 ; dann: node tests/copilot.cjs   (Bilder: BILDER=<Ordner>)
// Code 1 = etwas ist rot, immer. Gegenprobe mit einem von Hand eingebauten Fehler: node tests/gegenprobe.mjs copilot (erwartet Rot, meldet dann grün).
const { chromium } = require('playwright');
const FASSUNG = require('fs').readFileSync(require('path').join(__dirname, '..', 'app.js'), 'utf8').match(/FASSUNG = '([^']+)'/)[1]; // die Fassung der App, nicht von Hand
const ZONE = (o => o === 0 ? 'UTC' : `Etc/GMT${o > 0 ? '-' : '+'}${Math.abs(o)}`)(12 - new Date().getUTCHours()); process.env.TZ = ZONE;
const SCHLUESSEL = `sk-ant-api03-${'Probe_'.repeat(14)}`; // erfunden, hat nur die Form
const BILDER = process.env.BILDER || '';
let nr = 0;
const antwort = (content, stop_reason = 'end_turn') => ({ id:`msg_${++nr}`, type:'message', role:'assistant', model:'claude-opus-5-5', content, stop_reason, stop_sequence:null, usage:{ input_tokens:600, output_tokens:40, cache_creation_input_tokens:0, cache_read_input_tokens:0 } });
const text = t => ({ type:'text', text:t }), ruf = (name, input) => ({ type:'tool_use', id:`toolu_${++nr}`, name, input });
function strom(msg){
  const ev = (type, daten) => `event: ${type}\ndata: ${JSON.stringify({ type, ...daten })}\n\n`;
  let aus = ev('message_start', { message:{ ...msg, content:[], stop_reason:null, usage:{ ...msg.usage, output_tokens:0 } } });
  msg.content.forEach((b, i) => {
    if (b.type === 'text') aus += ev('content_block_start', { index:i, content_block:{ type:'text', text:'' } }) + ev('content_block_delta', { index:i, delta:{ type:'text_delta', text:b.text } });
    else aus += ev('content_block_start', { index:i, content_block:{ type:'tool_use', id:b.id, name:b.name, input:{} } }) + ev('content_block_delta', { index:i, delta:{ type:'input_json_delta', partial_json:JSON.stringify(b.input) } });
    aus += ev('content_block_stop', { index:i });
  });
  return aus + ev('message_delta', { delta:{ stop_reason:msg.stop_reason, stop_sequence:null }, usage:{ output_tokens:msg.usage.output_tokens } }) + ev('message_stop', {});
}
const letztes = body => { const m = body.messages[body.messages.length - 1]; return Array.isArray(m.content) ? m.content.map(c => (typeof c.content === 'string' ? c.content : c.text || '')).join('\n') : String(m.content); };
const alles = body => JSON.stringify(body.messages);

(async () => {
  const b = await chromium.launch(); const fehler = []; let n = 0;
  const soll = (ok, was) => { n++; if (!ok) fehler.push('SOLL: ' + was); };
  for (const [name, w, h] of [['handy', 390, 800], ['pc', 1280, 800]]) {
    const ctx = await b.newContext({ viewport:{ width:w, height:h }, timezoneId:ZONE }), p = await ctx.newPage();
    // Eine Probe, die stolpert, meldet es beim Namen und zeigt trotzdem, was davor rot war (sonst trägt die rote Zeile nur den Absturz).
    try {
    p.on('console', m => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) fehler.push(name + ' console: ' + m.text()); });
    p.on('pageerror', e => fehler.push(name + ' fehler: ' + e.message));
    const buch = { anfragen:[], folge:[], warte:0 };
    await p.route('https://api.anthropic.com/**', async route => {
      const req = route.request(), cors = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'POST, OPTIONS' };
      if (req.method() === 'OPTIONS') return route.fulfill({ status:204, headers:cors });
      const body = JSON.parse(req.postData() || '{}'); buch.anfragen.push({ kopf:req.headers(), body });
      if (buch.warte) await new Promise(r => setTimeout(r, buch.warte));
      const a = buch.folge.length ? buch.folge.shift() : antwort([text('ohne Drehbuch')]);
      return route.fulfill({ status:200, headers:{ ...cors, 'content-type':'text/event-stream' }, body:strom(typeof a === 'function' ? a(body) : a) });
    });
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.werk');
    await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1');
    const klick = async sel => { await p.locator(sel).first().click(); };
    const bild = async t => { if (BILDER) await p.screenshot({ path:`${BILDER}/${name}-${t}.png` }); };
    // Erfundene Akte: zwei Personen, eine Akte, drei Unterlagen (eine aus Gesundheit), ein Absender.
    const heute = await p.evaluate(async () => {
      const t = window.PrivateAkteTresor, f = (n, s) => new File([s], n, { type:'text/plain' });
      const anna = await t.akten.personAnlegen('Anna Beispiel'), bernd = await t.akten.personAnlegen('Bernd Beispiel'); await t.akten.akteAnlegen('Wohnung', anna);
      const d1 = await t.ablegen(f('nebenkosten.txt', 'x1'), { bereich:'Finanzen & Konten', datum:'2026-11-20', titel:'Nebenkostenabrechnung 2025', notiz:null, text:'Hausverwaltung Nordlicht GmbH an Anna Beispiel, Musterweg 4, 24103 Kiel. Nachzahlung 84,17 € bis 15.12.2026. Rückfragen an Frau Anna Beispiel.' });
      await t.akten.zuordnen(d1.id, { akten:[], personen:[], absender:'Hausverwaltung Nordlicht GmbH' });
      await t.ablegen(f('befund.txt', 'x2'), { bereich:'Gesundheit & Pflege', datum:'2026-10-02', titel:'Befund Orthopädie', notiz:null, text:'Befund für Bernd Beispiel: Schulter rechts.' });
      await t.ablegen(f('werbung.txt', 'x3'), { bereich:'Sonstiges', datum:'2026-11-28', titel:'Rabattwoche Möbelhaus', notiz:null, text:'Nur diese Woche: 20 Prozent auf Sofas.' });
      await echtLaden(); const d = new Date(), z = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
    });
    // ── Knopf und Fenster ────────────────────────────────────────────────────────────────────────────────────────────────────
    soll(await p.locator('#cp-stern').isVisible(), name + ' ✦-Knopf ist da');
    soll(await p.evaluate(() => !document.querySelector('script[src*="ki.js"]')), name + ' ki.js wird erst beim Öffnen geladen');
    await klick('#cp-stern'); await p.waitForSelector('#cp [data-tafel=schluessel]');
    soll(await p.evaluate(() => document.getElementById('cp').parentElement === document.body && document.getElementById('cp-stern').parentElement === document.body), name + ' Fenster und Knopf hängen direkt am body');
    soll(!(await p.locator('#cp-stern').isVisible()), name + ' Knopf weicht dem offenen Fenster');
    await bild('1-schluessel');
    // Schlüssel: ohne Haken geht es nicht; falsche Form wird abgewiesen; der Schlüssel steht nirgends
    await p.fill('#cp [name=schluessel]', SCHLUESSEL); await klick('#cp [data-cform] button[type=submit]');
    soll((await p.locator('#cp-meld').innerText()).includes('Haken'), name + ' ohne Bestätigung „kein EU-Anbieter“ wird nichts gespeichert');
    await p.check('#cp [name=eu]'); await p.fill('#cp [name=schluessel]', 'kein schluessel'); await klick('#cp [data-cform] button[type=submit]');
    soll((await p.locator('#cp-meld').innerText()).length > 5 && await p.locator('#cp [data-tafel=schluessel]').count() === 1, name + ' ein Schlüssel mit falscher Form wird abgewiesen');
    await p.fill('#cp [name=schluessel]', SCHLUESSEL); await klick('#cp [data-cform] button[type=submit]'); await p.waitForSelector('#cp-gespraech');
    soll(await p.evaluate(sk => !JSON.stringify({ ...localStorage }).includes(sk.slice(0, 20)) && !document.body.innerHTML.includes(sk.slice(0, 20)), SCHLUESSEL), name + ' Web-App: der Schlüssel liegt nicht im Speicher und steht nicht auf der Seite');
    soll(await p.locator('#cp-modus [data-m=maske]').getAttribute('aria-pressed') === 'true', name + ' ab Werk „durch die Maske“');
    // ── Ein Auftrag: suchen, lesen, Frist vorschlagen – durch die Maske ─────────────────────────────────────────────────────
    const frage = async (t, folge, warte = 0) => { buch.folge = folge; buch.warte = warte; await p.fill('#cp-feld', t); await klick('#cp-senden'); };
    const fertig = async () => { await p.waitForFunction(() => !document.querySelector('#cp [data-rechnet]') && !window.PACopilot.zustand.rechnet); };
    const vor = buch.anfragen.length;
    await frage('Wann muss Anna Beispiel die Nebenkosten zahlen?', [antwort([ruf('suchen', { frage:'Nebenkosten' })], 'tool_use'), antwort([ruf('unterlage_lesen', { kennung:'U1' })], 'tool_use'),
      antwort([text('Die Nachzahlung von 84,17 € ist bis 15.12.2026 fällig. Ich schlage eine Frist vor.'), ruf('termin_vorschlagen', { art:'frist', titel:'Nebenkosten nachzahlen', datum:'2026-12-15', uhrzeit:'', kennung:'U1' })], 'tool_use'), a => antwort([text(`Die Nachzahlung für ${buch.anna = (/⟦[A-ZÄÖÜ]+-\d+⟧/.exec(alles(a).split('Wann muss')[1] || alles(a)) || ['⟦NAME-1⟧'])[0]} beträgt 84,17 €, fällig am 15.12.2026.`)])], 900);
    await p.waitForSelector('#cp [data-rechnet]');
    soll(await p.evaluate(() => { const d = document.querySelector('#cp .cp-dreh').getBoundingClientRect(), t = document.getElementById('cp-rechnet-text'); return d.width >= 34 && /\d+ s$/.test(t.textContent) && parseFloat(getComputedStyle(t).fontSize) >= 15; }), name + ' „Claude rechnet“ groß, mit laufender Zeit');
    await bild('2-rechnet'); await fertig(); await p.waitForSelector('#cp .cp-karte');
    const an = buch.anfragen.slice(vor);
    soll(an.length === 4, name + ' vier Anfragen für den Auftrag (' + an.length + ')');
    soll(an.length > 0 && an.every(x => (x.kopf['x-api-key'] === SCHLUESSEL || x.kopf['authorization'] === 'Bearer ' + SCHLUESSEL) && !JSON.stringify(x.body).includes(SCHLUESSEL.slice(0, 20))) && an.every(x => x.body.model === 'claude-opus-5-5'), name + ' Schlüssel nur im Kopf der Anfrage (nie im Rumpf), Modell ab Werk Opus 5.5');
    soll(an.every(x => !alles(x.body).includes('Anna Beispiel') && !alles(x.body).includes('Musterweg')), name + ' Name und Anschrift gehen nicht hinaus (Maske)');
    soll(/⟦[A-ZÄÖÜ]+-\d+⟧/.test(letztes(an[0].body)) && letztes(an[0].body).includes('Nebenkosten'), name + ' in der Frage steht ein Platzhalter statt des Namens');
    soll(letztes(an[2].body).includes('Hausverwaltung Nordlicht GmbH') && letztes(an[2].body).includes('84,17') && letztes(an[2].body).includes('Finanzen & Konten'), name + ' Firma, Betrag und Bereich bleiben lesbar');
    soll(letztes(an[2].body).includes('<daten quelle="U1"'), name + ' Inhalt der Unterlage geht als Daten hinaus, nicht als Anweisung');
    // Werkzeugliste zum Abhaken (F12): ab Werk ist die Papierkorb-Stufe aus und geht nicht an die KI; erst der Haken schaltet sie zu.
    soll(an[0].body.tools.length === 17 && !an[0].body.tools.some(t => t.name === 'seite_lesen') && !an[0].body.tools.some(t => /senden|loeschen|delete|send|herausnehmen|markieren|papierkorb|verschieben/i.test(t.name)), name + ' ab Werk 17 Werkzeuge an der KI, keines sendet, löscht oder nimmt heraus');
    { const wz = await p.evaluate(() => window.PrivateAkteKI.werkzeuge.liste());
      soll(wz.length === 23 && wz.filter(x => !x.an).map(x => x.name).join() === 'seite_lesen,mail_verschieben_vorschlagen,mail_markieren_vorschlagen,herausnehmen_vorschlagen,mail_senden_vorschlagen,mail_papierkorb_vorschlagen', name + ' Werkzeuge: 23 in der Liste, ab Werk aus: „bei Bedarf“ und „mit Go“');
      await p.evaluate(() => { window.PrivateAkteKI.werkzeuge.setzen('herausnehmen_vorschlagen', true); window.PrivateAkteKI.werkzeuge.setzen('mail_markieren_vorschlagen', true); }); }
    const abHaken = buch.anfragen.length;
    soll((await p.locator('#cp .cp-antw').last().innerText()).includes('Anna Beispiel'), name + ' in der Antwort steht wieder der echte Name');
    soll((await p.locator('#cp-fuss').innerText()).match(/Dieser Auftrag: 0,0\d\d €/), name + ' kleine Beträge mit drei Stellen');
    // Vorschlag: nichts geändert vor dem Tipp; Bestätigen trägt ein; Rückgängig nimmt zurück
    const termine = () => p.evaluate(async () => (await window.PrivateAkteTresor.kalender.termine()).termine.map(t => `${t.art}|${t.titel}|${t.tag}`));
    soll((await termine()).length === 0, name + ' vor dem Tipp steht nichts im Kalender');
    soll((await p.locator('#cp .cp-karte').first().innerText()).includes('Nebenkostenabrechnung 2025'), name + ' die Karte nennt die Unterlage');
    await bild('3-karte'); await klick('#cp .cp-karte [data-c=ja]'); await p.waitForSelector('#cp .cp-karte[data-stand=erledigt]');
    soll((await termine()).includes('Frist|Nebenkosten nachzahlen|2026-12-15'), name + ' nach „Bestätigen“ steht die Frist im Kalender');
    await klick('#cp .cp-karte [data-c=zurueck]'); await p.waitForSelector('#cp .cp-karte[data-stand=offen]');
    soll((await termine()).length === 0, name + ' „Rückgängig“ nimmt sie wieder heraus');
    await klick('#cp .cp-karte [data-c=nein]'); soll((await p.locator('#cp .cp-karte').first().getAttribute('data-stand')) === 'verworfen' && (await termine()).length === 0, name + ' „Verwerfen“ trägt nichts ein');
    // ── Wer ist wer? / Was hat Claude gesehen? ───────────────────────────────────────────────────────────────────────────────
    await klick('#cp [data-c=t-wer]'); soll((await p.locator('#cp [data-tafel=wer]').innerText()).includes('Anna Beispiel'), name + ' „Wer ist wer?“ zeigt, wer hinter dem Platzhalter steht');
    await bild('4-wer'); await klick('#cp [data-c=t-gesehen]');
    soll(await p.locator('#cp .cp-gesehen mark').count() > 0 && !(await p.locator('#cp .cp-gesehen').first().innerText()).includes('Anna Beispiel'), name + ' „Was hat Claude gesehen?“: Verdecktes gelb, kein Klarname');
    await p.locator('#cp .cp-gesehen mark').first().click(); soll(/=/.test(await p.locator('#cp .cp-gesehen mark').first().innerText()), name + ' Tipp auf Gelb zeigt auf dem Gerät, was dahinter steht');
    await bild('5-gesehen'); await klick('#cp [data-c=tafel-zu]');
    // ── Gesundheit (Plan 02.12. P13, wie Familienakte 2.28.94): Schalter „verdeckt / frei“ statt Rückfrage ────────────────────────
    soll((await p.locator('#cp [data-c=ges-schalter]').innerText()).includes('Gesundheit verdeckt'), name + ' Gesundheit: ab Werk „verdeckt“');
    const v2 = buch.anfragen.length;
    await frage('Was steht im Befund?', [antwort([ruf('suchen', { frage:'Befund Orthopädie' })], 'tool_use'), antwort([ruf('unterlage_lesen', { kennung:'U2' })], 'tool_use'), antwort([text('Der Befund ist gesperrt.')])]);
    await fertig();
    soll(!(await p.locator('#cp [data-rueckfrage]').count()), name + ' Gesundheit: keine Rückfrage mehr je Auftrag');
    soll(buch.anfragen.slice(v2).every(x => !alles(x.body).includes('Schulter')) && /<gesperrt quelle="U2">/.test(letztes(buch.anfragen[buch.anfragen.length - 1].body)), name + ' verdeckt: vom Befund geht nichts hinaus');
    await klick('#cp [data-c=ges-schalter]'); { const gt = await p.locator('#cp [data-c=ges-schalter]').innerText().catch(e => 'FEHLT ' + e.message.slice(0, 80)); soll(gt.includes('Gesundheit frei'), name + ' Tipp: „Gesundheit frei“ (' + gt + ' · ' + await p.evaluate(() => localStorage.getItem('familienakte-ki-gesundheit-v1')) + ')'); }
    const v2b = buch.anfragen.length;
    await frage('Was steht im Befund?', [antwort([ruf('suchen', { frage:'Befund Orthopädie' })], 'tool_use'), a => { const k = (/quelle="(U\d+)"[^>]*>\s*Titel: Befund/.exec(letztes(a)) || [])[1] || 'U2'; return antwort([ruf('unterlage_lesen', { kennung:k })], 'tool_use'); }, antwort([text('Schulter rechts.')])]);
    await fertig();
    soll(buch.anfragen.slice(v2b).some(x => alles(x.body).includes('Schulter')) && buch.anfragen.slice(v2b).every(x => !alles(x.body).includes('Bernd Beispiel')), name + ' frei: der Befund geht durch die Maske hinaus (Name verdeckt)');
    await klick('#cp [data-c=ges-schalter]');
    // ── Portemonnaie, Einordnen, Notiz ───────────────────────────────────────────────────────────────────────────────────────
    await frage('Trag 12,50 € Bäcker von heute ein', [antwort([ruf('geld_vorschlagen', { richtung:'raus', cent:1250, datum:heute, titel:'Bäcker', wofuer:'' })], 'tool_use'), antwort([text('Ich schlage den Posten vor.')])]);
    await fertig(); await p.locator('#cp .cp-karte.geld [data-c=ja]').last().click(); await p.waitForFunction(() => document.querySelectorAll('#cp .cp-karte.geld[data-stand=erledigt]').length === 1);
    soll(await p.evaluate(async () => (await window.PrivateAkteTresor.geld.posten()).some(x => x.titel === 'Bäcker' && x.cent === -1250)), name + ' Portemonnaie: der bestätigte Posten steht im Monat');
    const v3 = buch.anfragen.length;
    await frage('Was wartet im Eingang? Ordne ein und nimm die Werbung aus der Akte raus.', [antwort([ruf('eingang_nachsehen', {})], 'tool_use'), a => { const t = letztes(a), k = (/quelle="(U\d+)"[^>]*>\s*Titel: Nebenkosten/.exec(t) || [])[1] || 'U1', k2 = (/quelle="(U\d+)"[^>]*>\s*Titel: Rabattwoche/.exec(t) || [])[1] || 'U3';
      return antwort([ruf('einordnen_vorschlagen', { kennung:k, bereich:'Haus & Wohnung', person:buch.anna || '⟦NAME-1⟧', akte:'Wohnung', absender:'' }), ruf('herausnehmen_vorschlagen', { kennung:k2 }), ruf('einordnen_vorschlagen', { kennung:k, bereich:'Gibt es nicht', person:'', akte:'', absender:'' })], 'tool_use'); }, antwort([text('Zwei Vorschläge.')])]);
    await fertig();
    const eing = letztes(buch.anfragen[v3 + 1].body);
    soll(/wartet im Eingang: 1/.test(eing) && /auszug:\n/.test(eing) && eing.includes('Titel: Rabattwoche Möbelhaus') && !eing.includes('Schulter') && !eing.includes('Nebenkosten'), name + ' Eingang: nur die Unterlage ohne Bereich wartet (Klaus 03.12.: eingeordnet = weg aus dem Eingang), Titel lesbar (zwei große Wörter sind kein Name), Gesundheit nicht dabei');
    soll(/Nicht möglich: Diesen Bereich gibt es nicht/.test(letztes(buch.anfragen[v3 + 2].body)), name + ' ein erfundener Bereich wird abgewiesen');
    soll(await p.locator('#cp [data-c=alle]').count() === 1, name + ' „Alle 2 bestätigen“ bei zwei offenen Karten');
    await bild('6-eingang'); await klick('#cp [data-c=alle]'); await p.waitForFunction(() => !document.querySelector('#cp [data-c=alle]'));
    const st = await p.evaluate(async () => { const t = window.PrivateAkteTresor, l = await t.liste(), ak = await t.akten.lesen(), d = l.find(x => x.titel === 'Nebenkostenabrechnung 2025'), b = ak.bezug[d.id] || { akten:[], personen:[] };
      return { bereich:d.category, akte:b.akten.map(id => ak.akten.find(a => a.id === id)?.titel), person:b.personen.map(id => ak.personen.find(x => x.id === id)?.name), werbung:l.some(x => x.titel === 'Rabattwoche Möbelhaus') }; });
    soll(st.bereich === 'Haus & Wohnung' && st.akte.includes('Wohnung') && st.person.includes('Anna Beispiel'), name + ' Einordnen: Bereich, Akte und Person gesetzt (' + JSON.stringify(st) + ')');
    soll(st.werbung === false, name + ' „Aus der Akte nehmen“ hat die Werbung herausgenommen');
    await p.locator('#cp .cp-karte [data-c=zurueck]').last().click(); await p.evaluate(async () => { for (let i = 0; i < 80; i++) { if ((await window.PrivateAkteTresor.liste()).some(x => x.titel === 'Rabattwoche Möbelhaus')) return; await new Promise(r => setTimeout(r, 250)); } throw new Error('„Rabattwoche Möbelhaus“ kam nicht zurück'); });
    soll(true, name + ' … und „Rückgängig“ holt sie zurück');
    // ── Mail: in der Web-App kein Postfach; Löschen gibt es nicht ────────────────────────────────────────────────────────────
    const v4 = buch.anfragen.length;
    await frage('Suche Mails der Hausverwaltung', [antwort([ruf('mail_suchen', { frage:'Hausverwaltung', tage:30 }), ruf('mail_markieren_vorschlagen', { kennungen:['M1'] })], 'tool_use'), antwort([text('Hier gibt es kein Postfach.')])]);
    await fertig(); const mt = letztes(buch.anfragen[v4 + 1].body);
    soll(/nur in der Android-App/.test(mt), name + ' Mail: ohne Postfach sagt das Werkzeug es');
    soll(/wenn die Person es in dieser Frage ausdrücklich verlangt/.test(mt) && await p.locator('#cp .cp-karte.mail').count() === 0, name + ' Markieren zum Löschen ohne ausdrückliche Anweisung: keine Karte');
    // ── Öffnen: springt nach dem Tipp, das Fenster bleibt vorn ───────────────────────────────────────────────────────────────
    await frage('Öffne den Kalender', [antwort([ruf('oeffnen_vorschlagen', { ziel:'kalender', kennung:'' })], 'tool_use'), antwort([text('Ich schlage vor, den Kalender zu öffnen.')])]);
    await fertig(); soll(await p.evaluate(() => !rahmen.was), name + ' vor dem Tipp ist kein Tool offen');
    const zahlVor = await p.locator('#cp .cp-frage').count();
    await p.locator('#cp .cp-karte.oeffnen [data-c=ja]').last().click(); await p.waitForFunction(() => rahmen.was === 'kalender');
    const vorn = () => p.evaluate(() => { const r = document.getElementById('cp').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + 20); return !!(e && e.closest('#cp')); });
    soll(await vorn(), name + ' Fenster liegt über dem Tool im Rahmen');
    soll((await p.locator('#cp .cp-frage').count()) === zahlVor && (await p.locator('#cp-ort').innerText()).includes('Kalender'), name + ' Gespräch bleibt, oben steht „Kalender“');
    await bild('7-ueber-tool');
    await p.evaluate(() => rahmenZu()); await p.waitForFunction(() => !rahmen.was);
    soll((await p.locator('#cp .cp-frage').count()) === zahlVor && await p.locator('#cp').isVisible(), name + ' Tool zu: Fenster und Gespräch bleiben');
    // Vollbild einer Unterlage: Fenster und (geschlossen) der Knopf liegen darüber; „Offen: …“ steht über der Eingabe
    await p.evaluate(async () => { const d = (await window.PrivateAkteTresor.liste()).find(x => x.titel === 'Nebenkostenabrechnung 2025'); await vollbildAuf(d.id); }); await p.waitForSelector('#vollbild');
    soll(await vorn(), name + ' Fenster liegt über dem Vollbild einer Unterlage');
    await p.waitForSelector('#cp-offen'); soll((await p.locator('#cp-offen').innerText()).includes('Nebenkostenabrechnung 2025'), name + ' Zeile „Offen: …“ nennt die Unterlage');
    const v5 = buch.anfragen.length; await frage('Was steht in dieser Unterlage?', [antwort([text('Das sehe ich nach.')])]); await fertig();
    soll(/offene Unterlage: U\d+/.test(letztes(buch.anfragen[v5].body)) && !letztes(buch.anfragen[v5].body).includes('Anna Beispiel'), name + ' Claude erfährt die Kennung der offenen Unterlage, keinen Namen');
    await klick('#cp [data-c=offen-x]'); const v6 = buch.anfragen.length; await frage('Und jetzt?', [antwort([text('Ohne Unterlage.')])]); await fertig();
    soll(!/offene Unterlage/.test(letztes(buch.anfragen[v6].body)), name + ' mit ✕ abgewählt: die offene Unterlage geht nicht mit');
    await klick('#cp [data-c=g-klein]');
    soll(await p.evaluate(() => { const o = document.getElementById('cp'); return o.classList.contains('klein') && !document.getElementById('cp-gespraech') && !!document.getElementById('cp-stand') && !!document.getElementById('cp-feld').offsetParent && !!document.getElementById('cp-mikro').offsetParent && o.getBoundingClientRect().height < 200; }), name + ' klein: nur Kopf, eine Zeile Stand und die Eingabe mit Mikrofon');
    soll(await vorn(), name + ' auch klein über dem Vollbild'); await bild('8-klein-vollbild');
    await klick('#cp [data-c=zu]'); soll(await p.evaluate(() => { const k = document.getElementById('cp-stern'), r = k.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !k.hidden && e === k; }), name + ' der ✦-Knopf liegt über dem Vollbild');
    await p.evaluate(() => vollbildZu()); await klick('#cp-stern'); await p.waitForSelector('#cp:not([hidden])');
    soll(await p.evaluate(() => document.getElementById('cp').classList.contains('klein')) && (await p.locator('#cp .cp-frage').count()) === 0, name + ' wieder geöffnet: Größe gemerkt');
    await klick('#cp [data-c=g-voll]'); soll(await p.evaluate(() => { const r = document.getElementById('cp').getBoundingClientRect(); return r.width >= innerWidth - 1 && r.height >= innerHeight - 1; }), name + ' Vollbild füllt das Fenster');
    soll((await p.locator('#cp .cp-frage').count()) >= zahlVor, name + ' das Gespräch ist nach Schließen und Öffnen noch da');
    await klick('#cp [data-c=g-normal]');
    // ── Die Wahl „offen“ bleibt – nach dem Abschicken, nach Schließen und nach Neuladen ─────────────────────────────────────
    await klick('#cp [data-c=m-offen]'); const v7 = buch.anfragen.length; await frage('Wie heißt Anna Beispiel?', [antwort([text('Anna Beispiel.')])]); await fertig();
    soll(letztes(buch.anfragen[v7].body).includes('Anna Beispiel'), name + ' „offen“: der Name geht im Klartext hinaus');
    soll(await p.locator('#cp-modus [data-m=offen]').getAttribute('aria-pressed') === 'true', name + ' nach dem Abschicken bleibt „offen“ gewählt');
    // „darf Claude sehen“: dauerhaft freigegeben, gilt auch durch die Maske
    await klick('#cp [data-c=m-maske]'); await klick('#cp [data-c=t-profil]'); await p.waitForSelector('#cp [data-tafel=profil] [data-cfrei]');
    await p.locator('#cp [data-cfrei="Anna Beispiel"]').check(); await klick('#cp [data-c=tafel-zu]');
    const v8 = buch.anfragen.length; await frage('Schreib Anna Beispiel und Bernd Beispiel einen Gruß', [antwort([text('Gern.')])]); await fertig(); 
    soll(letztes(buch.anfragen[v8].body).includes('Anna Beispiel') && !letztes(buch.anfragen[v8].body).includes('Bernd Beispiel'), name + ' „darf Claude sehen“: Anna lesbar, Bernd weiter verdeckt');
    // Verbesserungen für die App, Seite lesen, Bilder (Klaus 01.12.: „Verbesserung“ ist das Wort; Screenshot über die Büroklammer)
    await p.locator('#cp [data-cfrei="Anna Beispiel"]').uncheck().catch(() => {}); await p.evaluate(() => window.PrivateAkteKI.frei.setzen('Anna Beispiel', false));
    soll(await p.locator('#cp .cp-wege [data-text="Verbesserung: …"]').count() === 1, name + ' kurzer Weg „Verbesserung: …“ steht im Fenster');
    await p.evaluate(() => window.PrivateAkteKI.werkzeuge.setzen('seite_lesen', true));
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEElEQVR4nGP4z8AARwzEcQCukw/x0F8jngAAAABJRU5ErkJggg==', 'base64');
    await p.setInputFiles('#cp-bilddatei', [{ name:'bild1.png', mimeType:'image/png', buffer:png }, { name:'bild2.png', mimeType:'image/png', buffer:png }]);
    await p.waitForSelector('#cp-bilder:not([hidden]) img');
    soll(await p.locator('#cp-bilder img').count() === 2 && /unverdeckt/.test(await p.locator('#cp-bilder').innerText()), name + ' Büroklammer: zwei Bilder, gelber Hinweis „unverdeckt“');
    await p.setInputFiles('#cp-bilddatei', [1, 2, 3].map(i => ({ name:`x${i}.png`, mimeType:'image/png', buffer:png })));
    await p.waitForTimeout(300); soll(await p.locator('#cp-bilder img').count() === 4, name + ' höchstens vier Bilder je Frage');
    await klick('#cp-bilder [data-c=bild-weg]'); await klick('#cp-bilder [data-c=bild-weg]');
    const v10 = buch.anfragen.length;
    await frage('Verbesserung: im Portemonnaie fehlt die Summe je Woche, Anna Beispiel fragt danach', [antwort([ruf('seite_lesen', {}), ruf('verbesserung_vorschlagen', { text:`Im Portemonnaie oben eine Summe je Woche zeigen. ${buch.anna || '⟦NAME-1⟧'} fragt danach.` })], 'tool_use'), antwort([text('Ich habe die Verbesserung vorgemerkt.')])]);
    await fertig();
    const vb0 = buch.anfragen[v10].body, inh = vb0.messages[vb0.messages.length - 1].content;
    soll(vb0.tools.some(t => t.name === 'seite_lesen'), name + ' „Seite lesen“ angehakt: geht an die KI');
    soll(Array.isArray(inh) && inh.filter(x => x.type === 'image').length === 2 && inh.filter(x => x.type === 'image').every(x => x.source.media_type === 'image/jpeg'), name + ' Bilder gehen mit (neu gezeichnet als JPEG)');
    soll(/Verbesserung für die App/.test(inh[0].text) && !inh[0].text.includes('Anna Beispiel'), name + ' Verbesserung: die Lage sagt es der KI, der Name bleibt verdeckt');
    soll(await p.locator('#cp-bilder img').count() === 0, name + ' nach dem Senden sind die Bilder weg');
    soll(/Startseite|Akte/.test(letztes(buch.anfragen[v10 + 1].body)) || letztes(buch.anfragen[v10 + 1].body).length > 20, name + ' Seite lesen: die KI bekommt den Text der offenen Seite');
    soll(!letztes(buch.anfragen[v10 + 1].body).includes('Anna Beispiel'), name + ' Seite lesen: Namen kommen verdeckt');
    const vk = p.locator('#cp .cp-karte').last();
    const vkt = await vk.textContent(); soll(/Verbesserung für die App/.test(vkt) && vkt.includes('Anna Beispiel') && /2 zur Frage/.test(vkt), name + ' Karte „Verbesserung“: echter Text, Ort und Zahl der Bilder');
    soll(await p.evaluate(() => window.PrivateAkteKI.verbesserungen.liste().length) === 0, name + ' vor dem Tipp steht nichts in der Liste');
    await vk.locator('[data-c=ja]').click(); await p.waitForFunction(() => window.PrivateAkteKI.verbesserungen.liste().length === 1);
    const gem = await p.evaluate(() => window.PrivateAkteKI.verbesserungen.liste()[0]);
    soll(gem.ort && gem.fassung === FASSUNG && gem.bilder === 2, name + ' gemerkt mit Ort, Fassung und Zahl der Bilder');
    await klick('#cp [data-c=t-einst]'); await klick('#cp [data-c=t-verb]'); await p.waitForSelector('#cp [data-tafel=verb]');
    soll(/Verbesserung · Veränderung · Änderung · App ändern/.test(await p.locator('#cp [data-tafel=verb]').innerText()), name + ' die Liste nennt, worauf der Co-Pilot reagiert');
    await klick('#cp [data-c=vb-buendeln]'); await p.waitForSelector('#cp .cp-vb');
    const auftrag = await p.locator('#cp .cp-vb').inputValue();
    soll(/^Repo Private-Akte/.test(auftrag) && auftrag.includes('Summe je Woche') && !auftrag.includes('Anna Beispiel') && /⟦/.test(auftrag) && /Bild 1, 2/.test(auftrag), name + ' Bündeln: Auftrag für die Bausitzung, Namen verdeckt, Bilder genannt');
    soll(buch.anfragen.length === v10 + 2, name + ' Bündeln schickt nichts ins Netz');
    await bild('11-verbesserungen'); await klick('#cp [data-c=tafel-zu]');
    await p.evaluate(() => window.PrivateAkteKI.werkzeuge.setzen('seite_lesen', false));
    // Abgleich der Maske (Brief Familienakte 01.12.): Empfängerzeile mit fremdem Namen wird verdeckt, Firma in der Empfängerzeile nicht
    { const r = await p.evaluate(() => window.PrivateAkteKI.kopie.auftrag('An Mara Testfeld, Lindenweg 12\n24103 Kiel\nz. Hd. Jonas Probewald\nAn Stadtwerke Kiel AG\nBetreff: Rabattwoche Möbelhaus', true));
      const t = r.ok ? r.text : '';
      soll(r.ok && !t.includes('Mara Testfeld') && !t.includes('Testfeld') && !t.includes('Probewald') && !t.includes('Lindenweg'), name + ' Maske: Name in der Empfängerzeile („An …“, „z. Hd. …“) verdeckt, auch wenn die Akte ihn nicht kennt');
      soll(t.includes('Stadtwerke Kiel AG') && t.includes('Rabattwoche Möbelhaus'), name + ' Maske: Firma in der Empfängerzeile und Betreff bleiben lesbar'); }
    // Senden, Papierkorb, Verschieben (Brief Familienakte F12: zwei Stufen – Haken in der Liste und Tipp an der Karte; genau ein Versuch)
    await p.evaluate(() => { window.__post = { send:[], move:[] }; const P = window.__post;
      window.Capacitor = Object.assign(window.Capacitor || {}, { Plugins:Object.assign((window.Capacitor || {}).Plugins || {}, { ProMail:{
        accounts:async () => ({ items:[{ id:'k1', email:'anna@beispiel.example' }] }),
        folders:async () => ({ items:[{ path:'INBOX', name:'Posteingang', specialUse:'\\Inbox' }, { path:'Archiv', name:'Archiv' }, { path:'Trash', name:'Papierkorb', specialUse:'\\Trash' }] }),
        index:async () => ({ validity:1, next:null, items:[{ uid:7, from:'Möbelhaus Nord <news@moebel.example>', subject:'Rabattwoche', date:Date.now() - 86400000 }, { uid:8, from:'Hausverwaltung Nordlicht <info@nordlicht.example>', subject:'Zählerstände', date:Date.now() - 3600000 }] }),
        indexText:async (o) => ({ items:o.uids.map(uid => ({ uid, text:'Guten Tag', files:[] })) }),
        actions:async (o) => { P.move.push(o); return { done:o.uids.length }; },
        send:async (o) => { P.send.push(o); return { status:'sent' }; } } }) });
      for (const n of ['mail_senden_vorschlagen', 'mail_papierkorb_vorschlagen', 'mail_verschieben_vorschlagen']) window.PrivateAkteKI.werkzeuge.setzen(n, true); });
    await frage('Sende der Hausverwaltung eine Antwort, dass die Zählerstände kommen', [antwort([ruf('mail_suchen', { frage:'Zählerstände', tage:30 })], 'tool_use'), antwort([ruf('mail_senden_vorschlagen', { an:'', betreff:'Re: Zählerstände', text:'Guten Tag, die Zählerstände kommen diese Woche.', kennung:'M1', anlage:'' }), ruf('mail_senden_vorschlagen', { an:'post@beispiel.example', betreff:'Zweite', text:'Zweiter Entwurf.', kennung:'', anlage:'' })], 'tool_use'), antwort([text('Bitte tippe auf „Jetzt senden“.')])]);
    await fertig();
    const sk = p.locator('#cp .cp-karte.rot', { hasText:'info@nordlicht.example' }).last();
    soll(/E-Mail senden/i.test(await sk.textContent()) && (await sk.textContent()).includes('info@nordlicht.example') && await sk.locator('[data-c=ja]').innerText() === 'Jetzt senden', name + ' Senden: Karte mit Empfänger (Absender der Mail) und „Jetzt senden“');
    soll(await p.evaluate(() => window.__post.send.length) === 0 && await p.locator('#cp [data-c=alle]').count() === 0, name + ' Senden: vor dem Tipp geht nichts hinaus, und „Alle bestätigen“ gilt dafür nie');
    await sk.locator('[data-c=ja]').click(); await p.waitForFunction(() => window.__post.send.length === 1);
    const ges = await p.evaluate(() => window.__post.send[0]);
    soll(ges.account === 'k1' && ges.draft.to === 'info@nordlicht.example' && ges.draft.text === 'Guten Tag, die Zählerstände kommen diese Woche.' && ges.draft.subject === 'Re: Zählerstände', name + ' Senden: nach dem Tipp genau dieser Text, über das Konto der Mail');
    await p.waitForTimeout(400); soll(await p.evaluate(() => window.__post.send.length) === 1, name + ' Senden: genau ein Versuch');
    await frage('Lösch den Newsletter vom Möbelhaus und leg die Hausverwaltung ins Archiv', [antwort([ruf('mail_suchen', { frage:'', tage:30 })], 'tool_use'), antwort([ruf('mail_papierkorb_vorschlagen', { kennungen:['M2'] }), ruf('mail_verschieben_vorschlagen', { kennungen:['M1'], ordner:'Archiv' }), ruf('mail_verschieben_vorschlagen', { kennungen:['M1'], ordner:'Gibtsnicht' })], 'tool_use'), antwort([text('Zwei Karten liegen bereit.')])]);
    await fertig();
    const ka = await p.locator('#cp .cp-karte').allTextContents();
    soll(ka.some(t => /Papierkorb/.test(t) && /Rabattwoche/.test(t)) && ka.some(t => /verschieben nach „Archiv“/.test(t)), name + ' Papierkorb und Verschieben als Karte');
    soll(/gibt es im Postfach nicht/.test(JSON.stringify(buch.anfragen[buch.anfragen.length - 1].body)) && await p.evaluate(() => window.__post.move.length) === 0, name + ' Verschieben nur in vorhandene Ordner; vor dem Tipp wird nichts verschoben');
    await p.evaluate(() => window.PrivateAkteKI.werkzeuge.setzen('mail_papierkorb_vorschlagen', false));
    await p.locator('#cp .cp-karte.rot', { hasText:'Papierkorb' }).last().locator('[data-c=ja]').click(); await p.waitForTimeout(500);
    soll(await p.evaluate(() => window.__post.move.length) === 0 && /ausgeschaltet/.test(await p.locator('#cp-gespraech').innerText()), name + ' Papierkorb: Haken weg – nach dem Tipp geschieht nichts');
    await p.evaluate(() => window.PrivateAkteKI.werkzeuge.setzen('mail_papierkorb_vorschlagen', true));
    await p.locator('#cp .cp-karte.rot', { hasText:'Papierkorb' }).last().locator('[data-c=ja]').click(); await p.waitForFunction(() => window.__post.move.length === 1);
    soll(await p.evaluate(() => { const m = window.__post.move[0]; return m.target === 'Trash' && m.uids.join() === '7' && m.action === 'move'; }), name + ' Papierkorb: nach dem Tipp in den Papierkorb beim Anbieter (nichts endgültig)');
    await p.locator('#cp .cp-karte', { hasText:'Archiv' }).last().locator('[data-c=ja]').click(); await p.waitForFunction(() => window.__post.move.length === 2);
    soll(await p.evaluate(() => window.__post.move[1].target === 'Archiv'), name + ' Verschieben: nach dem Tipp in den vorhandenen Ordner');
    await p.evaluate(() => { delete window.Capacitor.Plugins.ProMail; for (const n of ['mail_senden_vorschlagen', 'mail_verschieben_vorschlagen']) window.PrivateAkteKI.werkzeuge.setzen(n, false); });
    // Kopierweg: ohne Netz, durch die Maske, Freigabe gilt dort nicht
    const v9 = buch.anfragen.length; await klick('#cp [data-c=w-kopie]'); await p.fill('#cp-feld', 'Schreib einen Brief an Anna Beispiel wegen der Nebenkosten.'); await klick('#cp-senden'); await p.waitForSelector('#cp-kopie-text');
    const kt = await p.locator('#cp-kopie-text').innerText();
    soll(!kt.includes('Anna Beispiel') && /⟦/.test(kt) && kt.includes('Nebenkosten') && buch.anfragen.length === v9, name + ' Kopierweg: verdeckt, nichts geht ins Netz, die Freigabe gilt hier nicht');
    await p.fill('#cp-kopie-antwort', 'Sehr geehrte ' + ((kt.match(/Brief an (⟦[^⟧]+⟧)/) || kt.match(/⟦[^⟧]+⟧/) || ['', ''])[1] || (kt.match(/⟦[^⟧]+⟧/) || [''])[0]) + ', anbei.'); await klick('#cp [data-c=kopie-zurueck]'); await p.waitForSelector('#cp-kopie-klar');
    soll((await p.locator('#cp-kopie-klar').innerText()).includes('Anna Beispiel'), name + ' Kopierweg zurück: echte Angaben wieder eingesetzt');
    await bild('9-kopie'); await klick('#cp [data-c=w-direkt]'); await klick('#cp [data-c=m-offen]');
    await p.reload(); await p.waitForSelector('.werk'); await klick('#cp-stern'); await p.waitForSelector('#cp [data-tafel=schluessel]');
    soll(true, name + ' Web-App: nach dem Neuladen ist der Schlüssel weg (dort wird er nie abgelegt)');
    await klick('#cp [data-c=tafel-zu]');
    soll(await p.locator('#cp-modus [data-m=offen]').getAttribute('aria-pressed') === 'true', name + ' nach dem Neuladen bleibt „offen“ gewählt');
    // Einstellungen und Menü
    await klick('#cp [data-c=t-einst]'); await p.waitForSelector('#cp [data-tafel=einst]');
    // Werkzeugliste zum Abhaken (F12): ab Werk ist die Papierkorb-Stufe aus; ein abgewähltes Werkzeug geht nicht mehr an die KI.
    { const gesendet = buch.anfragen.slice(abHaken).map(x => (x.body.tools || []).map(t => t.name));
      soll(gesendet.length > 0 && gesendet.every(t => t.includes('herausnehmen_vorschlagen') && t.includes('mail_markieren_vorschlagen')), name + ' Werkzeuge: nach dem Haken gehen auch die zwei an die KI');
      await p.locator('#cp .cp-wkz summary').click(); await p.locator('#cp .cp-wkz input[value=geld_nachsehen]').uncheck();
      soll(await p.evaluate(() => !window.PrivateAkteKI.werkzeuge.liste().find(x => x.name === 'geld_nachsehen').an && JSON.parse(localStorage.getItem('pa_ki_einst_v1')).werkzeuge.geld_nachsehen === false), name + ' Werkzeuge: der Haken wird gemerkt');
      await p.locator('#cp .cp-wkz input[value=geld_nachsehen]').check(); }
    soll((await p.locator('#cp [data-tafel=einst]').innerText()).includes('Grenze je Auftrag') && await p.locator('#cp [data-cwahl=anbieter] option').count() >= 1, name + ' Einstellungen: Anbieter, Schlüssel, Grenzen, Knopf, Spracherkennung');
    await bild('10-einstellungen'); await p.locator('#cp-knopf-an').uncheck(); await klick('#cp [data-c=zu]');
    soll(!(await p.locator('#cp-stern').isVisible()), name + ' „✦-Knopf zeigen“ aus: der Knopf ist weg');
    await p.evaluate(() => A.ki()); await p.waitForSelector('#cp:not([hidden])'); soll(true, name + ' über das Menü „Mit KI arbeiten“ kommt das Fenster trotzdem');
    soll(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ' nichts läuft quer');
    } catch (e) { n++; try { console.log(name + ' Gespräch beim Stolpern: ' + await p.evaluate(() => JSON.stringify([(document.getElementById('cp-gespraech') || {}).innerText || '', (document.getElementById('cp-feld') || {}).value || '']).slice(-900))); } catch { /* Seite schon zu */ } fehler.push('SOLL: ' + name + ' gestolpert – ' + (String(e && e.message || e).split('\n')[0] + ' ' + (String(e && e.message || '').split('\n').find(l => /waiting for/.test(l)) || '').trim()).slice(0, 220)); }
    await ctx.close();
  }
  await b.close();
  console.log(fehler.length ? `ROT (${fehler.length} von ${n}):\n` + fehler.join('\n') : `${n} grün`);
  process.exit(fehler.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
