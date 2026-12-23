// Probe „Mit KI bearbeiten“ / „Trennstellen von Claude prüfen“ in „Stapel prüfen“ der Privaten Akte (19.12.2026, HS5: 1:1 wie die Familienakte).
// Der Stapel bekommt den KI-Anschluss der Akte (src/stapel-ki.ts: Maske Modul 25 + Direkt-Weg PrivateAkteRahmen.kiDirekt mit dem Schlüssel der Akte).
// Beide Knöpfe hängen an demselben Anschluss (`trennKi` fällt auf `ki` zurück) – geprüft wird der Weg über die Trennstellen:
//   A  unsicherer Stapel (ohne Trennblatt) → Knopf da, vorher nichts gesendet
//   B  Tipp → genau eine Anfrage, Name der Akte verdeckt, Ergebnis als Vorschläge; „Übernehmen“ ändert die Linie, „Verwerfen“ nicht
//   C  Gesundheit (Befund) ab Werk nicht gesendet
//   D  findet die Leck-Prüfung der Akte etwas, geht nichts hinaus; der Grund steht am roten Knopf
// Erfundene Briefe, erfundener Schlüssel, gestellte Schnittstelle von Anthropic. Fotos 360 und 1280 unter docs/vorschau/stapel-ki/.
// GEGEN=1: Direkt-Weg wie im Klon ohne Akte (__stapelKiAlt) → nichts geht an Claude → rot. GEGEN=2: Maske fehlt in der Rahmenseite → rot.
// Vorher: python3 -m http.server 8765 im Repo; dann node tests/stapel-ki.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
const FOTO = path.join(__dirname, '..', 'docs', 'vorschau', 'stapel-ki'); fs.mkdirSync(FOTO, { recursive: true });
const SCHLUESSEL = `sk-ant-api03-${'Probe_'.repeat(14)}`; // erfunden, hat nur die Form
const STAPEL = [
  ['Stadtwerke Musterhausen', 'Frau Erika Probe', 'Musterweg 3', '12345 Musterstadt', 'Musterstadt, 03.11.2026', 'Betreff: Jahresabrechnung', 'Kundennummer 88 1234', 'Seite 1 von 2'],
  ['Seite 2 von 2', 'Verbrauch Strom 2.410 kWh', 'Kundennummer 88 1234', 'Gesamtbetrag 412,50 €'],
  ['Finanzamt Beispielstadt', 'Frau Erika Probe', 'Musterweg 3', '12345 Musterstadt', 'Beispielstadt, 05.11.2026', 'Betreff: Bescheid für 2025', 'Seite 1 von 1'],
  ['Hausverwaltung Ahorn GmbH', 'Frau Erika Probe', 'Musterweg 3', '12345 Musterstadt', 'Musterstadt, 07.11.2026', 'Betreff: Nebenkostenabrechnung 2025', 'Seite 1 von 1'],
];
const GESUND = [
  ['Praxis Dr. Rabenhorst', 'Frau Erika Probe', 'Musterweg 3', '12345 Musterstadt', 'Musterstadt, 04.11.2026', 'Betreff: Befund', 'Diagnose: Asthma J45.9, Therapie fortsetzen.', 'Seite 1 von 1'],
  ['Stadtwerke Musterhausen', 'Frau Erika Probe', 'Musterweg 3', '12345 Musterstadt', 'Musterstadt, 03.11.2026', 'Betreff: Abschlag', 'Seite 1 von 1'],
];
function strom(msg) {
  const ev = (type, d) => `event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`;
  return ev('message_start', { message: { ...msg, content: [], stop_reason: null, usage: { ...msg.usage, output_tokens: 0 } } })
    + ev('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }) + ev('content_block_delta', { index: 0, delta: { type: 'text_delta', text: msg.content[0].text } })
    + ev('content_block_stop', { index: 0 }) + ev('message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 150 } }) + ev('message_stop', {});
}
let nr = 0;
const antwort = (t) => ({ id: `msg_${++nr}`, type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: [{ type: 'text', text: t }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 2000, output_tokens: 150, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } });
/** Drehbuch wie in der Familienakte: erste Trennstelle „weg“, eine fehlende „neu“, sonst „stimmt“ – aus dem Auftrag gelesen. */
const urteil = (auftrag) => {
  const stellen = ((/VOR dieser Seite\): ([\d, ]+)/.exec(auftrag) || [])[1] || '').split(',').map((x) => Number(x.trim())).filter(Boolean);
  const gezeigt = [...auftrag.matchAll(/### Seite (\d+)\n(?!\(zurückgehalten\))/g)].map((m) => Number(m[1]));
  const neu = gezeigt.find((s) => s > 1 && !stellen.includes(s));
  return JSON.stringify([...stellen.map((v, j) => ({ vor: v, urteil: j === 0 ? 'weg' : 'stimmt', grund: j === 0 ? 'setzt den Brief davor fort' : 'neuer Briefkopf' })), ...(neu ? [{ vor: neu, urteil: 'neu', grund: 'eigener Briefkopf' }] : [])]);
};

(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); return ok; };
  async function oeffnen(breite, seiten = STAPEL) {
    const ctx = await b.newContext({ viewport: { width: breite, height: breite < 500 ? 740 : 800 }, deviceScaleFactor: 1, locale: 'de-DE' });
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, (r) => r.abort());
    if (GEGEN === '1') await ctx.addInitScript(() => { globalThis.__stapelKiAlt = true; });
    if (GEGEN === '2') await ctx.route('**/rahmen/stapel/index.html*', async (r) => { const res = await r.fetch(); const h = await res.text(); const a = '<script src="native/25_pseudonym.js"></script>'; if (!h.includes(a)) throw new Error('Gegenprobe 2 greift nicht'); r.fulfill({ response: res, body: h.replace(a, '') }); });
    const anfragen = [];
    await ctx.route('https://api.anthropic.com/**', async (route) => {
      const req = route.request(), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      const body = JSON.parse(req.postData() || '{}'); anfragen.push(body);
      return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: strom(antwort(urteil(String(body.messages[0].content)))) });
    });
    const p = await ctx.newPage(); p.setDefaultTimeout(60000); const fehler = []; p.on('pageerror', (e) => fehler.push(e.message));
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 60000 });
    await p.evaluate(async ({ key }) => {
      localStorage.setItem('pa_ki_einst_v1', JSON.stringify({ euOk: true })); await window.PAKiLaden(); await window.PrivateAkteKI.schluessel.speichern(key);
      await window.PrivateAkteTresor.akten.personAnlegen('Erika Probe');
      await echtLaden();
    }, { key: SCHLUESSEL });
    await p.evaluate(() => fImportWahl()); await p.click('#fensterort [data-a="stapel"]');
    await p.waitForFunction(() => !!document.getElementById('stapelrahmen')?.contentDocument?.querySelector('[data-stapel-pruefen="Wählen"]'), null, { timeout: 60000 });
    const f = p.frame({ url: /rahmen\/stapel\/index\.html/ });
    const pdf = await f.evaluate(async (seiten) => {
      if (!window.PDFLib) await new Promise((ok, nein) => { const s = document.createElement('script'); s.src = new URL('wfpdf/pdf-lib.min.js', document.baseURI).href; s.onload = ok; s.onerror = nein; document.head.appendChild(s); });
      const { PDFDocument, StandardFonts } = window.PDFLib; const doc = await PDFDocument.create(); const font = await doc.embedFont(StandardFonts.Helvetica);
      for (const zeilen of seiten) { const pg = doc.addPage([595, 842]); zeilen.forEach((t, i) => pg.drawText(t, { x: 60, y: 780 - i * 26, size: 12, font })); }
      return Array.from(await doc.save());
    }, seiten);
    await f.setInputFiles('[data-stapel-datei]', [{ name: 'scan_0042.pdf', mimeType: 'application/pdf', buffer: Buffer.from(pdf) }]);
    await f.click('[data-stapel-schritt="waehlen"] [data-stapel-weiter]');
    await f.waitForSelector('[data-stapel-briefe]'); await p.waitForTimeout(400);
    return { ctx, p, f, anfragen, fehler };
  }
  const briefe = (f) => f.locator('[data-stapel-briefe]').getAttribute('data-stapel-briefe').then(Number);
  try {
    for (const breite of [1280, 360]) {
      const { ctx, p, f, anfragen, fehler } = await oeffnen(breite);
      const knopf = await f.locator('[data-stapel-claude-start]').waitFor({ timeout: 15000 }).then(() => true, () => false);
      const vorher = await briefe(f);
      soll(knopf && anfragen.length === 0 && vorher >= 2, `${breite} px: unsicherer Stapel → „Trennstellen von Claude prüfen“ da, nichts gesendet (${vorher} Briefe, ${anfragen.length} Anfragen)`);
      if (knopf) { await f.locator('[data-stapel-claude-start]').scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(FOTO, `vorher-${breite}.png`) }); }
      if (knopf) await f.click('[data-stapel-claude-start]');
      const da = knopf && await f.locator('[data-stapel-claude-ergebnis]').waitFor({ timeout: 20000 }).then(() => true, () => false);
      const hin = anfragen.map((a) => String(a.messages[0].content)).join('\n');
      const summe = da ? await f.locator('[data-stapel-claude-summe]').innerText() : '';
      soll(da && anfragen.length === 1 && !/Erika|Probe/.test(hin) && /Stadtwerke Musterhausen/.test(hin) && /1 fehlt · 1 zu viel/.test(summe),
        `${breite} px: Tipp → eine Anfrage mit dem Schlüssel der Akte, Name verdeckt, Vorschläge zurück (${anfragen.length} Anfragen, „${summe}“${da ? '' : ', ' + (await f.locator('[data-stapel-claude-fehler],[data-stapel-hinweis]').allInnerTexts().catch(() => [])).join(' | ').slice(0, 160)})`);
      if (da) { await f.locator('[data-stapel-claude-ergebnis]').scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(FOTO, `ergebnis-${breite}.png`) }); }
      if (da) {
        await f.locator("[data-stapel-claude-uebernehmen$='-weg']").click(); const n1 = await briefe(f);
        await f.locator("[data-stapel-claude-verwerfen$='-neu']").click(); const n2 = await briefe(f);
        soll(n1 === vorher - 1 && n2 === n1, `${breite} px: „Übernehmen“ ändert die Linie, „Verwerfen“ nicht (${vorher} → ${n1} → ${n2})`);
      } else soll(false, `${breite} px: „Übernehmen“/„Verwerfen“ (kein Ergebnis)`);
      soll(!fehler.length, `${breite} px: keine Seitenfehler ${fehler.join(' | ').slice(0, 200)}`);
      await ctx.close();
    }
    { const { ctx, f, anfragen } = await oeffnen(1280, GESUND);
      const knopf = await f.locator('[data-stapel-claude-start]').waitFor({ timeout: 15000 }).then(() => true, () => false);
      if (knopf) await f.click('[data-stapel-claude-start]');
      const g = knopf && await f.locator('[data-stapel-claude-gesundheit]').waitFor({ timeout: 15000 }).then(() => true, () => false);
      soll(g && anfragen.length === 0, `Gesundheit: Befund im Stapel → nichts gesendet, Rückfrage „mitsenden“ (${anfragen.length} Anfragen)`);
      await ctx.close(); }
    { const { ctx, p, f, anfragen } = await oeffnen(1280, STAPEL);
      // Die Leck-Prüfung der Akte (dieselbe wie für den Organizer, src/rahmen-akte.ts) findet etwas → der Direkt-Weg sendet nichts und meldet den Grund
      await p.evaluate(() => { window.PrivateAkteTresor.rahmen.leckPruefen = async () => ({ leck: true, grund: 'Nicht gesendet: in Teil D01 steht noch ein Name aus der Akte.', kennungen: ['D01'] }); });
      const knopf = await f.locator('[data-stapel-claude-start]').waitFor({ timeout: 15000 }).then(() => true, () => false);
      if (knopf) await f.click('[data-stapel-claude-start]');
      const fehlerDa = knopf && await f.locator('[data-stapel-claude-fehler]').waitFor({ timeout: 20000 }).then(() => true, () => false);
      const g = fehlerDa ? await f.locator('[data-stapel-claude-fehler]').innerText() : '';
      soll(fehlerDa && anfragen.length === 0 && /Nicht gesendet/.test(g), `Leck-Prüfung der Akte vor dem Senden: nichts hinaus, Grund am Knopf (${anfragen.length} Anfragen, „${g.slice(0, 100)}“)`);
      await ctx.close(); }
  } catch (e) { soll(false, 'Ablauf: ' + (e && e.message || e)); }
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
