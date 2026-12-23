// Probe „Erneute Übergabe erkennt neu getrennte Briefe“ (PA 0.9.55, wie FA 2.28.132 #448): erfundene Lohnabrechnungen eines Jahres.
//   A  alte Übergabe (Organizer vor 0.4.48, ohne Herkunft): 3 Briefe „Scan_007 – Brief k von 3“
//   B  derselbe Scan-Ordner neu getrennt (andere Bytes, ein Brief mehr vorn, andere Lesung, mit Herkunft) → 3 aktualisiert, 1 neu, keine Doppelten;
//      Meldung „✓ 4 von 4 in der Privaten Akte abgelegt. 3 schon in der Akte – Angaben aktualisiert.“; von Hand geänderter Titel bleibt
//   C  noch einmal (wieder andere Bytes) → alle 4 über die Herkunft, keine Doppelten
//   Lohnbrief April wird nicht dem März zugeordnet (Monat/Beträge unterscheiden).
// GEGEN=1: __organizerHerkunftAlt (alter Stand) → Doppelte (rot). Vorher: python3 -m http.server 8765; dann node tests/organizer-herkunft-0955.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '', FOTOS = process.env.PA_FOTOS === '1';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  if (GEGEN === '1') await ctx.addInitScript(() => { globalThis.__organizerHerkunftAlt = true; });
  const p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  await p.evaluate(() => {
    const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni'];
    window.__lohn = (m, lesart) => { const t = `Muster Lohnbau GmbH · Hafenstraße 6 · 12345 Beispielstadt\nHerrn\nOle Probe\nLindenweg 4\n12345 Beispielstadt\n`
      + `Abrechnung der Brutto/Netto-Bezüge für ${MONAT[m]} 2002\nPersonalnummer 004711 Steuerklasse 3 Kinderfreibetrag 1,0 Krankenkasse Muster BKK\n`
      + `Gehalt ${2800 + m * 7},00 Urlaubsgeld 0,00 Vermögenswirksame Leistungen 26,59 Gesamt-Brutto ${2826 + m * 7},59\n`
      + `Lohnsteuer ${410 + m},16 Solidaritätszuschlag ${22 + m},55 Kirchensteuer ${36 + m},81 Krankenversicherung ${(205 + m * 0.5).toFixed(2)} Rentenversicherung ${(270 + m * 0.6).toFixed(2)}\n`
      + `Arbeitslosenversicherung ${(91 + m * 0.2).toFixed(2)} Pflegeversicherung ${(24 + m * 0.1).toFixed(2)} Auszahlung ${1980 + m * 3},42\nÜberweisung an Sparkasse Probstadt Seite 1 von 1`;
      return lesart ? t.replace(/ü/g, 'u').replace(/ä/g, 'a') : t; };
    window.__versicherung = 'Muster Versicherung AG\nIhr Versicherungsschein Nr. 55-1234\nSehr geehrter Herr Probe, anbei Ihr neuer Versicherungsschein für die Hausratversicherung mit Beginn 01.01.2002 und Beitrag 12,40 monatlich. Bitte bewahren Sie ihn sorgfältig auf.';
    // briefe: [{name, text, art, herkunft?, salz}] → Übergabe wie aus dem Organizer im Rahmen
    window.__uebergabe = (briefe) => {
      const dateien = briefe.map(x => ({ pfad: x.name, datei: new File([`${x.salz}\n${x.text}`], x.name, { type: 'text/plain' }), text: x.text }));
      const index = JSON.stringify({ format: 'datei-organizer-index', fassung: 1, erstellt: '2026-12-20T08:00:00.000Z', app: 'Datei-Organizer', hinweis: '', lernregeln: [], verlauf: [],
        dateien: briefe.map((x, i) => ({ pfad: x.name, name: x.name, groesse: dateien[i].datei.size, pruefstand: 'frei', gesiebt_bis: 'Inhalt', dringlichkeit: 'keine', nummern: [], gruende: {}, kurzfassung: '', paperless: { tags: [] },
          kategorie: x.art === 'Gehaltsabrechnung' ? 'Arbeit & Einkommen' : 'Versicherungen', schriftstueck: x.art, absender: x.art === 'Gehaltsabrechnung' ? 'Muster Lohnbau GmbH' : 'Muster Versicherung AG', sicherheit: { kategorie: 'von dir' },
          ...(x.herkunft ? { herkunft: x.herkunft } : {}) })) });
      return { index, dateien };
    };
  });
  const A = await p.evaluate(async () => { const t = window.PrivateAkteTresor;
    const br = [0, 1, 2].map(m => ({ name: `Scan_007 – Brief ${m + 1} von 3.txt`, text: __lohn(m), art: 'Gehaltsabrechnung', salz: 'alt' + m }));
    const { index, dateien } = __uebergabe(br); const r = t.organizer.ausStapel('Scans', index, dateien);
    const u = await t.organizer.uebernehmen(r.stuecke.map(s => ({ name: s.name, bereich: s.bereich || 'Sonstiges' })));
    const l = await t.liste(); return { abgelegt: u.abgelegt, n: l.length, ids: l.map(d => d.id) }; });
  soll(A.abgelegt === 3 && A.n === 3, `A: alte Übergabe legt 3 Briefe ab (${A.abgelegt}, ${A.n} in der Akte)`);
  // von Hand: Titel des März-Briefs umbenennen
  await p.evaluate(async () => { const t = window.PrivateAkteTresor, l = await t.liste(), d = l.find(x => /Brief 3 von 3/.test(x.originalName)); await t.vorbild.titelSetzen([{ id: d.id, titel: 'Lohn März – von Hand' }], 'Von Hand geändert'); await echtLaden(); });
  // B über das Fenster „Ordner in die Akte legen“ (wie aus dem Organizer im Rahmen)
  const herkunft = (m) => ({ datei: 'Scan_007.pdf', groesse: 912345, seiten: [m + 2] });
  await p.evaluate((ok) => { const br = [{ name: 'Scan_007 – Brief 1 von 4.txt', text: __versicherung, art: 'Versicherungsschein', salz: 'neuV', herkunft: { datei: 'Scan_007.pdf', groesse: 912345, seiten: [1] } },
      ...[0, 1, 2].map(m => ({ name: `Scan_007 – Brief ${m + 2} von 4.txt`, text: __lohn(m, true), art: 'Gehaltsabrechnung', salz: 'neu' + m, herkunft: { datei: 'Scan_007.pdf', groesse: 912345, seiten: [m + 2] } }))];
    const { index, dateien } = __uebergabe(br); Object.assign(ord, window.PrivateAkteTresor.organizer.ausStapel('Scans', index, dateien)); fOrdner(); }, null);
  await p.waitForSelector('form[data-form="ordner"] button[type="submit"]');
  await p.click('form[data-form="ordner"] button[type="submit"]');
  await p.waitForFunction(() => /in der Privaten Akte abgelegt|in der Akte\./.test(document.getElementById('toast')?.textContent || ''), null, { timeout: 30000 }).catch(() => {});
  const meldung = await p.textContent('#toast');
  soll(/✓ 4 von 4 in der Privaten Akte abgelegt\. 3 schon in der Akte – Angaben aktualisiert\./.test(meldung || ''), `B: Meldung „${meldung}“`);
  if (FOTOS) for (const [w, h] of [[360, 740], [1280, 800]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300); await p.screenshot({ path: `docs/vorschau/organizer-herkunft-0955/schon-in-der-akte-${w}.png` }); }
  await p.setViewportSize({ width: 1280, height: 900 });
  const B = await p.evaluate(async (alt) => { const l = await window.PrivateAkteTresor.liste();
    return { n: l.length, alteDa: alt.every(id => l.some(d => d.id === id)), herkunft: l.filter(d => d.organizerHerkunft).length, maerz: (l.find(d => /Brief 3 von 3/.test(d.originalName)) || {}).titel, april: l.filter(d => /April/.test(d.textAuszug || '')).length,
      versicherung: l.filter(d => /Versicherungsschein/.test(d.textAuszug || '')).length }; }, A.ids);
  soll(B.n === 4 && B.alteDa, `B: neu getrennt – keine Doppelten (${B.n} in der Akte, alte Einträge bleiben: ${B.alteDa})`);
  soll(B.versicherung === 1, `B: der neue Versicherungsbrief ohne Gegenstück wird neu angelegt (${B.versicherung})`);
  soll(B.herkunft === 4, `B: alle 4 tragen jetzt die Herkunft (${B.herkunft})`);
  soll(B.maerz === 'Lohn März – von Hand', `B: von Hand geänderter Titel bleibt („${B.maerz}“)`);
  // C: dieselben Briefe noch einmal, wieder andere Bytes → über die Herkunft
  const C = await p.evaluate(async () => { const t = window.PrivateAkteTresor;
    const br = [{ name: 'Scan_007 – Brief 1 von 4.txt', text: __versicherung, art: 'Versicherungsschein', salz: 'c-V', herkunft: { datei: 'Scan_007.pdf', groesse: 912345, seiten: [1] } },
      ...[0, 1, 2].map(m => ({ name: `Scan_007 – Brief ${m + 2} von 4.txt`, text: __lohn(m, true) + ' ', art: 'Gehaltsabrechnung', salz: 'c' + m, herkunft: { datei: 'Scan_007.pdf', groesse: 912345, seiten: [m + 2] } }))];
    const { index, dateien } = __uebergabe(br); const r = t.organizer.ausStapel('Scans', index, dateien);
    const u = await t.organizer.uebernehmen(r.stuecke.map(s => ({ name: s.name, bereich: s.bereich || 'Sonstiges' })));
    return { abgelegt: u.abgelegt, schonDa: u.schonDa, n: (await t.liste()).length }; });
  soll(C.n === 4 && C.schonDa === 4 && C.abgelegt === 0, `C: noch einmal – alle 4 über die Herkunft erkannt (${C.schonDa} schon da, ${C.abgelegt} neu, ${C.n} in der Akte)`);
  // Lohn April (alt nicht vorhanden, gleicher Stapel) wird nicht dem März zugeordnet
  const D = await p.evaluate(async () => { const t = window.PrivateAkteTresor;
    const { index, dateien } = __uebergabe([{ name: 'Scan_007 – Brief 5 von 5.txt', text: __lohn(3, true), art: 'Gehaltsabrechnung', salz: 'april' }]);
    const r = t.organizer.ausStapel('Scans', index, dateien); const u = await t.organizer.uebernehmen(r.stuecke.map(s => ({ name: s.name, bereich: s.bereich || 'Sonstiges' })));
    return { abgelegt: u.abgelegt, n: (await t.liste()).length }; });
  soll(D.abgelegt === 1 && D.n === 5, `Lohnbrief April wird nicht dem März zugeordnet, sondern neu angelegt (${D.abgelegt} neu, ${D.n} in der Akte)`);
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
