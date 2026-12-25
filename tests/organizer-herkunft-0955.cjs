// Probe „Erneute Übergabe erkennt neu getrennte Briefe“ (PA 0.9.55, wie FA 2.28.132 #448): erfundene Lohnabrechnungen eines Jahres.
//   A  alte Übergabe (Organizer vor 0.4.48, ohne Herkunft): 3 Briefe „Scan_007 – Brief k von 3“
//   Seit 0.9.70 (HS-WPP 25.12.2026, Verlustweg Formularbriefe): ähnlicher Text allein ist nie „schon da“ – nur Prüfsumme und Herkunft. Lieber ein Doppel als ein Verlust.
//   B  derselbe Scan-Ordner neu getrennt (andere Bytes, ein Brief mehr vorn, andere Lesung, mit Herkunft) → alle 4 neu; die alten Einträge bleiben, wie sie waren (Titel, Herkunft)
//   C  noch einmal (wieder andere Bytes) → alle 4 über die Herkunft, keine weiteren Doppelten
//   D  Lohnbrief April wird neu angelegt
//   E  Formularbriefe (gleiches Formular, anderes Datum, andere Nummer): einzelne ältere ohne Herkunft liegen schon da → keiner der neuen geht verloren, auch nach nochmaligem Holen
//   F  Verwechseltes aus 0.9.69 heilt: noch einmal geholt, kommen die fehlenden Briefe nach
//   G  „Scan.pdf“ Seite 1 gibt es oft: kommt ein anderer Brief mit gleicher Herkunft, aber ohne Größe der Quelldatei, wird er neu abgelegt und ändert den alten nicht (Familienakte 2.28.144)
// GEGEN=1: __organizerHerkunftAlt (Herkunft zählt nicht) → C rot. GEGEN=2: Stand bis 0.9.69 → B und E rot (Schalter `__textAlleinAlt` des Klons), 3: Verwechseltes aus 0.9.69 bleibt, wie es ist → F rot, 4: gleiche Herkunft gilt auch ohne Größe → G rot. Vorher: python3 -m http.server 8765; dann node tests/organizer-herkunft-0955.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '', FOTOS = process.env.PA_FOTOS === '1';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was, mehr = '') => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${ok || !mehr ? '' : ` – ${mehr}`}`); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  if (GEGEN === '2') await ctx.addInitScript(() => { globalThis.__textAlleinAlt = true; });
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
  soll(/^4 Dateien liegen in der Akte\./.test(meldung || '') && !/schon in der Akte/.test(meldung || ''), `B: Meldung „${meldung}“`);
  if (FOTOS) for (const [w, h] of [[360, 740], [1280, 800]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300); await p.screenshot({ path: `docs/vorschau/organizer-herkunft-0955/schon-in-der-akte-${w}.png` }); }
  await p.setViewportSize({ width: 1280, height: 900 });
  const B = await p.evaluate(async (alt) => { const l = await window.PrivateAkteTresor.liste();
    return { n: l.length, alteDa: alt.every(id => l.some(d => d.id === id)), herkunft: l.filter(d => d.organizerHerkunft).length, maerz: (l.find(d => /Brief 3 von 3/.test(d.originalName)) || {}).titel, april: l.filter(d => /April/.test(d.textAuszug || '')).length,
      versicherung: l.filter(d => /Versicherungsschein/.test(d.textAuszug || '')).length }; }, A.ids);
  soll(B.n === 7 && B.alteDa, `B: neu getrennt – alle 4 neu, nichts als „schon da“ übergangen (${B.n} in der Akte, alte Einträge bleiben: ${B.alteDa})`);
  soll(B.versicherung === 1, `B: der neue Versicherungsbrief ohne Gegenstück wird neu angelegt (${B.versicherung})`);
  soll(B.herkunft === 4, `B: genau die 4 neuen tragen die Herkunft (${B.herkunft})`);
  soll(B.maerz === 'Lohn März – von Hand', `B: von Hand geänderter Titel bleibt („${B.maerz}“)`);
  // C: dieselben Briefe noch einmal, wieder andere Bytes → über die Herkunft
  const C = await p.evaluate(async () => { const t = window.PrivateAkteTresor;
    const br = [{ name: 'Scan_007 – Brief 1 von 4.txt', text: __versicherung, art: 'Versicherungsschein', salz: 'c-V', herkunft: { datei: 'Scan_007.pdf', groesse: 912345, seiten: [1] } },
      ...[0, 1, 2].map(m => ({ name: `Scan_007 – Brief ${m + 2} von 4.txt`, text: __lohn(m, true) + ' ', art: 'Gehaltsabrechnung', salz: 'c' + m, herkunft: { datei: 'Scan_007.pdf', groesse: 912345, seiten: [m + 2] } }))];
    const { index, dateien } = __uebergabe(br); const r = t.organizer.ausStapel('Scans', index, dateien);
    const u = await t.organizer.uebernehmen(r.stuecke.map(s => ({ name: s.name, bereich: s.bereich || 'Sonstiges' })));
    return { abgelegt: u.abgelegt, schonDa: u.schonDa, n: (await t.liste()).length }; });
  soll(C.n === 7 && C.schonDa === 4 && C.abgelegt === 0, `C: noch einmal – alle 4 über die Herkunft erkannt (${C.schonDa} schon da, ${C.abgelegt} neu, ${C.n} in der Akte)`);
  // Lohn April (alt nicht vorhanden, gleicher Stapel) wird nicht dem März zugeordnet
  const D = await p.evaluate(async () => { const t = window.PrivateAkteTresor;
    const { index, dateien } = __uebergabe([{ name: 'Scan_007 – Brief 5 von 5.txt', text: __lohn(3, true), art: 'Gehaltsabrechnung', salz: 'april' }]);
    const r = t.organizer.ausStapel('Scans', index, dateien); const u = await t.organizer.uebernehmen(r.stuecke.map(s => ({ name: s.name, bereich: s.bereich || 'Sonstiges' })));
    return { abgelegt: u.abgelegt, n: (await t.liste()).length }; });
  soll(D.abgelegt === 1 && D.n === 8, `Lohnbrief April wird nicht dem März zugeordnet, sondern neu angelegt (${D.abgelegt} neu, ${D.n} in der Akte)`);
  // E: je Fall eine eigene, frische Akte. Drei erfundene Formulare im Wechsel; vorher liegen `da` ältere ohne Herkunft, dann kommt der Rest, dann alles noch einmal.
  const formular = async (da, n, mitHerkunft, verwechselt) => { const c = await b.newContext({ serviceWorkers: 'block' }); await c.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort()); if (GEGEN === '2') await c.addInitScript(() => { globalThis.__textAlleinAlt = true; });
    const q = await c.newPage(); q.on('pageerror', e => fehler.push(e.message)); const auf = async () => { await q.goto(process.env.BASIS || 'http://localhost:8765/'); await q.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 }); }, aus = [];
    for (const [von, bis, herkunft] of [[0, da, false], [da, n, mitHerkunft], [0, n, mitHerkunft]]) { await auf(); // Neuladen: eine neue Übergabe, nicht derselbe Lauf
      if (verwechselt) await q.evaluate(alt => { globalThis.__textAlleinAlt = alt; }, aus.length < 2 || GEGEN === '3');
      aus.push(await q.evaluate(async ({ von, bis, n, herkunft }) => { const t = window.PrivateAkteTresor, zz = x => String(x).padStart(2, '0');
        const wort = 'Prüfbescheinigung Hauptuntersuchung nach Paragraph Fahrzeug Prüfstelle Musterstadt Prüfer Plakette erteilt Mängel keine festgestellt Bremsen Lenkung Beleuchtung Reifen Abgas Rahmen Sichtverhältnisse Umweltbelastung Halter Anschrift Kennzeichen Erstzulassung Hersteller Schlüsselnummer Kilometerstand Gebühr Umsatzsteuer Gesamtbetrag Unterschrift Stempel Hinweis'.split(' ');
        const text = i => `Formular${i % 3} ${wort.map((w, k) => k % 4 ? w : w + (i % 3)).join(' ')} vom ${zz(1 + i % 28)}.${zz(1 + i % 12)}.20${zz(5 + i % 20)} Nummer ${100000 + i * 37}`, name = i => `Scan_044 – Brief ${i + 1} von ${n}.txt`, ix = Array.from({ length: bis - von }, (_, k) => von + k);
        const dateien = ix.map(i => ({ pfad: name(i), text: text(i), datei: new File([text(i)], name(i), { type: 'text/plain' }) }));
        const index = JSON.stringify({ format: 'datei-organizer-index', fassung: 1, erstellt: '2026-12-24T08:00:00.000Z', app: 'Datei-Organizer', hinweis: '', lernregeln: [], verlauf: [], dateien: ix.map((i, k) => ({ pfad: name(i), name: name(i), groesse: dateien[k].datei.size, pruefstand: 'frei', gesiebt_bis: 'Inhalt', dringlichkeit: 'keine', nummern: [], gruende: {}, kurzfassung: '', paperless: { tags: [] },
          kategorie: 'Auto & Mobilität', schriftstueck: 'Bescheinigung', absender: 'Muster Prüfstelle', sicherheit: { kategorie: 'von dir' }, text: text(i), ...(herkunft ? { herkunft: { datei: 'Scan_044.pdf', groesse: 912345, seiten: [i * 2 + 1, i * 2 + 2] } } : {}) })) });
        const r = t.organizer.ausStapel('Scans', index, dateien), u = await t.organizer.uebernehmen(r.stuecke.map(s => ({ name: s.name, bereich: s.bereich || 'Sonstiges' }))), l = await t.liste(), hier = new Set(l.map(d => (d.textAuszug || '').trim()));
        return { abgelegt: u.abgelegt, schonDa: u.schonDa, n: l.length, verloren: ix.filter(i => !hier.has(text(i).trim())).length }; }, { von, bis, n, herkunft })); }
    await c.close(); return aus; };
  for (const [da, mit] of [[1, false], [1, true], [3, false], [3, true]]) { const [, neu, nochmal] = await formular(da, 40, mit);
    soll(!neu.verloren && neu.abgelegt === 40 - da && !neu.schonDa && neu.n === 40, `E ältere Formularbriefe ohne Herkunft da: ${da}, ${40 - da} neue ${mit ? 'mit' : 'ohne'} Herkunft: keiner verloren`, JSON.stringify(neu));
    soll(!nochmal.verloren && nochmal.n === 40, `E alle 40 noch einmal geholt (${mit ? 'mit' : 'ohne'} Herkunft): alle da, nichts doppelt`, JSON.stringify(nochmal)); }
  // F: 0.9.69 hat schon verwechselt (Schalter des Klons für die ersten beiden Übergaben), dann kommt alles mit dem neuen Kern noch einmal
  { const [, alt, neu] = await formular(3, 40, true, true); soll(alt.verloren === 3, `F Ausgangslage: der Stand bis 0.9.69 hat 3 Briefe verwechselt (${alt.verloren})`);
    soll(!neu.verloren, 'F alles noch einmal geholt: die verwechselten Briefe kommen nach', JSON.stringify(neu)); }
  { const g = await p.evaluate(async alt => { globalThis.__herkunftOhneGroesseAlt = alt; const t = window.PrivateAkteTresor, aus = [];
      for (const [text, art, salz, groesse] of [[__versicherung + ' G eins', 'Versicherungsschein', 'g1', 4711], [__lohn(5) + ' G zwei', 'Gehaltsabrechnung', 'g2', undefined]]) { const { index, dateien } = __uebergabe([{ name:`Scan ${salz}.txt`, text, art, salz, herkunft:{ datei:'Scan.pdf', ...(groesse ? { groesse } : {}), seiten:[1] } }]);
        const r = t.organizer.ausStapel('Scans', index, dateien), u = await t.organizer.uebernehmen(r.stuecke.map(s => ({ name:s.name, bereich:s.bereich || 'Sonstiges' }))); aus.push(u.abgelegt); }
      const l = await t.liste(); return { aus, eins:l.filter(d => / G eins/.test(d.textAuszug || '')).length, zwei:l.filter(d => / G zwei/.test(d.textAuszug || '')).length }; }, GEGEN === '4');
    soll(g.aus.join() === '1,1' && g.eins === 1 && g.zwei === 1, 'G gleicher Name und gleiche Seite ohne Größe: ein neuer Brief, der alte bleibt', JSON.stringify(g)); }
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
