// Probe „Text aus dem Organizer übernehmen“ (Datei-Organizer 0.4.44 / Familienakte 2.28.122, Punkt 3a): der Organizer schickt je Datei seinen
// gelesenen Text mit (DO_RAHMEN.uebergeben → Nachricht „pa-organizer-uebergabe“, dateien[].text). Die Akte nimmt ihn als Textauszug und
// liest NICHT ein zweites Mal (Zähler `organizer.selbstGelesen()` bleibt 0). Erfundene, gescannte PDFs (Bild-PDF ohne Textschicht).
//   1. Scan mit Text aus der Übergabe → 0× selbst gelesen, Satz (nur im Organizer-Text) im Textauszug und über die Suche zu finden
//   2. 100-seitiger Scan mit Text → 0× selbst gelesen, Suchwort von Seite 100 im Textauszug
//   3. Gegenprobe: derselbe Scan OHNE Text → die Akte liest selbst (Zähler ≥ 1), der Satz fehlt
// GEGEN=1: tresor.js nimmt den Text der Übergabe nicht (Stand vor 0.4.44) → 4 rot (nur Fall 1 und 3, sonst liefe die Texterkennung über 60 Seiten).
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-text.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
const ZEUGE = 'Beitragsnummer 4711-0815 Zaunkoenigweg';
const ZEUGE_100 = 'Restbetrag Wiedehopfstrasse bis 15.03.2027';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  let tjs = fs.readFileSync(path.join(__dirname, '..', 'tresor.js'), 'utf8');
  if (GEGEN === '1') { const a = /&&([A-Za-z_$][\w$]*)\.size&&\(([A-Za-z_$][\w$]*)=[A-Za-z_$][\w$]*\(\2,\1\)\)/; if (!a.test(tjs)) throw new Error('Gegenprobe greift nicht'); tjs = tjs.replace(a, '&&!1'); }

  async function lauf(fall) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    if (GEGEN) await ctx.route('**/tresor.js*', r => r.fulfill({ contentType: 'text/javascript', body: tjs }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
    const q = await ctx.newPage(); const fehler = []; q.on('pageerror', e => fehler.push(e.message));
    await q.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rechtliches.html'));
    // Der Organizer öffnet die Akte (wie Datei-Organizer 0.4.19 in der Web-App) und schickt sein Paket, sobald die Akte „bereit“ sagt.
    const [p] = await Promise.all([ctx.waitForEvent('page'), q.evaluate(async ({ fall, ZEUGE, ZEUGE_100 }) => {
      const s = document.createElement('script'); s.src = '/klone/workflow-pdf/vendor/pdf-lib.min.js'; await new Promise((ok, nein) => { s.onload = ok; s.onerror = nein; document.head.appendChild(s); });
      const doc = await window.PDFLib.PDFDocument.create(), n = fall === 'gross' ? 100 : 1;
      for (let i = 0; i < n; i++) {
        const c = document.createElement('canvas'); c.width = 300; c.height = 424; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 424); x.fillStyle = '#222'; x.font = '20px Arial'; x.fillText(`Seite ${i + 1}`, 30, 60);
        const jpg = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.7));
        doc.addPage([595.28, 841.89]).drawImage(await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer())), { x: 0, y: 0, width: 595.28, height: 841.89 });
      }
      const name = fall === 'gross' ? 'Scan-Probe-100.pdf' : 'Scan-Probe-Versicherung.pdf';
      const datei = new File([await doc.save()], name, { type: 'application/pdf' });
      const fuell = 'Die Leistungen richten sich nach den Versicherungsbedingungen. ';
      const text = fall === 'gross' ? Array.from({ length: 100 }, (_, i) => `Seite ${i + 1} von 100\n${fuell.repeat(2)}${i === 99 ? '\n' + ZEUGE_100 : ''}`).join('\n\f\n')
        : `Musterversicherung Beispielstadt – Beitragsrechnung\n${ZEUGE}`;
      const index = JSON.stringify({ format: 'datei-organizer-index', fassung: 1, erstellt: '2026-12-16T08:00:00.000Z', app: 'Datei-Organizer', hinweis: '', lernregeln: [], verlauf: [],
        dateien: [{ pfad: name, name, groesse: datei.size, pruefstand: 'frei', gesiebt_bis: 'Inhalt', dringlichkeit: 'keine', nummern: [], gruende: {}, kurzfassung: '', paperless: { tags: [] },
          kategorie: 'Versicherungen', schriftstueck: 'Rechnung', sicherheit: { kategorie: 'von dir' } }] });
      window.__antwort = null;
      addEventListener('message', e => {
        if (e.data.typ === 'pa-empfang-bereit' && !window.__gesendet) { window.__gesendet = 1;
          e.source.postMessage({ typ: 'pa-organizer-uebergabe', id: 'x1', ordner: 'Probe', index, dateien: [{ kennung: name, pfad: name, datei, ...(fall === 'ohne' ? {} : { text }) }], fehlen: [] }, location.origin); }
        if (e.data.typ === 'pa-organizer-angenommen') window.__antwort = e.data;
      });
      window.open('/?empfang=organizer', 'private-akte');
    }, { fall, ZEUGE, ZEUGE_100 })]);
    p.on('pageerror', e => fehler.push(e.message));
    await p.waitForSelector('form[data-form="ordner"]', { timeout: 60000 });
    const angezeigt = await p.locator('.ordzeile').first().evaluate(z => z.querySelector('[data-ord-mehr]')?.dataset.ordMehr || ''); // „Text gelesen“ steht hinter ⓘ (Dauerregel)
    await p.locator('form[data-form="ordner"] button[type="submit"]').click();
    let r = null;
    for (let i = 0; i < 360 && !r; i++) {
      r = await p.evaluate(async () => {
        const t = window.PrivateAkteTresor, l = await t.liste(), d = l.find(x => /^Scan-Probe/.test(x.originalName));
        return d ? { gelesen: t.organizer.selbstGelesen(), text: d.textAuszug || '', bereich: d.category } : null;
      });
      if (!r) await p.waitForTimeout(500);
    }
    r ||= { gelesen: -1, text: '', bereich: '' };
    const treffer = await p.evaluate(async w => { const t = window.PrivateAkteTresor, l = await t.liste(); return t.suchen(w, l).length; }, fall === 'gross' ? 'Wiedehopfstrasse' : 'Zaunkoenigweg');
    await ctx.close();
    return { ...r, angezeigt, treffer, fehler };
  }

  const a = await lauf('mit');
  soll(a.gelesen === 0, `Scan mit Organizer-Text: Akte liest nicht selbst (selbst gelesen ${a.gelesen}×)`);
  soll(a.text.includes(ZEUGE), `Scan mit Organizer-Text: Satz aus dem Organizer im Textauszug (${a.text.length} Zeichen)`);
  soll(a.treffer > 0, 'Scan mit Organizer-Text: Suche findet den Satz');
  soll(/Text gelesen/.test(a.angezeigt), 'Fenster „Ordner in die Akte legen“: „Text gelesen“ hinter ⓘ der Zeile');
  soll(!a.fehler.length, 'keine Seitenfehler (Fall 1): ' + a.fehler.join(' | '));
  if (GEGEN !== '1') {
    const g = await lauf('gross');
    soll(g.gelesen === 0, `100-seitiger Scan mit Organizer-Text: Akte liest nicht selbst (selbst gelesen ${g.gelesen}×)`);
    soll(g.text.includes(ZEUGE_100), `100-seitiger Scan: Suchwort von Seite 100 im Textauszug (${g.text.length} Zeichen)`);
    soll(g.treffer > 0, '100-seitiger Scan: Suche findet das Wort von Seite 100');
    soll(!g.fehler.length, 'keine Seitenfehler (Fall 2): ' + g.fehler.join(' | '));
  }
  const o = await lauf('ohne');
  soll(o.gelesen >= 1, `Gegenprobe ohne Organizer-Text: Akte liest selbst (${o.gelesen}×)`);
  soll(!o.text.includes(ZEUGE), 'Gegenprobe ohne Organizer-Text: Satz fehlt im Textauszug');
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
