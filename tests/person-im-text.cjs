// Probe „Person der Akte im Text“ (FA 2.28.128, HS5/Klaus 19.12.2026: der Organizer fragte bei Gehaltsabrechnungen „Person?“, obwohl der
// Empfänger im Anschriftfeld steht). Vertrag im Rahmen: DO_RAHMEN.personImText(text) → { id, name, treffer:[art…], sicher } | null,
// Abgleich und Gewichte aus dem Klon (lib/ich-abgleich.ts personImText), Personen und Steckbrief der Privaten Akte.
// Zwei erfundene Personen mit GLEICHER Anschrift: die Anschrift allein entscheidet nicht (Gleichstand → null, Organizer fragt);
// voller Name, Ausweisnummer aus dem Steckbrief oder Vorname + Ort entscheiden. Zurück kommen nie Anschrift oder Nummer.
// Dazu DO_RAHMEN.haushalt() → { name, personen:[{ id, vorname, name, anrede }] }: Anrede aus der Rolle (Vater → Herr, Mutter → Frau, Tochter → Kind),
// Haushaltsname = häufigster Nachname, nie Anschrift, Nummer oder Geburtsdatum.
// GEGEN=1: Brücke ohne den Haken (__personImTextAlt) → rot. GEGEN=2: ohne haushalt (__haushaltAlt) → rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/person-im-text.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport:{ width:1280, height:900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  if (GEGEN === '1') await ctx.addInitScript(() => { if (window === window.top) window.__personImTextAlt = true; });
  if (GEGEN === '2') await ctx.addInitScript(() => { if (window === window.top) window.__haushaltAlt = true; });
  const p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 });
  const ids = await p.evaluate(async () => {
    const t = window.PrivateAkteTresor, ilva = await t.akten.personAnlegen('Ilva Sandmoor', 'Mutter'), tore = await t.akten.personAnlegen('Tore Sandmoor', 'Vater'), mila = await t.akten.personAnlegen('Mila Sandmoor', 'Tochter'), bo = await t.akten.personAnlegen('Bo Wiek');
    const an = { street:'Mühlenweg 3b', postalCode:'24103', city:'Kiel' };
    await t.akten.kontaktSpeichern(ilva, an); await t.akten.kontaktSpeichern(tore, an);
    await t.akten.steckbriefSpeichern(tore, { ausweise:[{ id:'a1', art:'Personalausweis', nummer:'L01X9Z7T4', gueltigBis:'' }], eintraege:[] });
    await echtLaden(); return { ilva, tore, mila, bo };
  });
  await p.evaluate(() => fRahmen('organizer'));
  let f = null;
  for (let i = 0; i < 120 && !f; i++) { f = p.frames().find(x => /datei-organizer/.test(x.url()) && x !== p.mainFrame()); if (!f) await p.waitForTimeout(250); }
  await f.waitForFunction(() => !!window.DO_RAHMEN, null, { timeout:30000 });
  const da = await f.evaluate(() => typeof window.DO_RAHMEN.personImText === 'function' && typeof window.DO_RAHMEN.ich === 'function');
  soll(da, 'DO_RAHMEN.personImText ist da (zusammen mit ich)');
  const r = await f.evaluate(() => {
    const R = window.DO_RAHMEN; if (typeof R.personImText !== 'function') return null;
    return {
      gehalt: R.personImText('Muster Logistik GmbH · Postfach 12\nHerrn Tore Sandmoor\nMühlenweg 3b\n24103 Kiel\nGehaltsabrechnung November 2026'),
      nurAnschrift: R.personImText('Familie\nMühlenweg 3b\n24103 Kiel\nRechnung Stadtwerke'),
      nachname: R.personImText('Frau Sandmoor, Mühlenweg 3b – Ihre Rechnung'),
      nummer: R.personImText('Ausweis-Nr. L01X 9Z7T4\nMühlenweg 3b, 24103 Kiel'),
      vornameOrt: R.personImText('Liebe Ilva, Ihre Kursanmeldung in Kiel ist bestätigt. 24103 Kiel'),
      fremd: R.personImText('Rechnung an Herrn Bo Lindqvist, Hafenstraße 9, 20457 Hamburg'),
      leer: R.personImText(''),
    };
  });
  const ok = (x, id, art, sicher) => !!x && x.id === id && x.treffer.includes(art) && x.sicher === sicher;
  soll(!!r && ok(r.gehalt, ids.tore, 'name', true) && r.gehalt.name === 'Tore Sandmoor', `Gehaltsabrechnung mit Anschriftfeld → Tore, „name“, sicher (${JSON.stringify(r && r.gehalt)})`);
  soll(!!r && r.nurAnschrift === null, `nur die gemeinsame Anschrift → null, der Organizer fragt (${JSON.stringify(r && r.nurAnschrift)})`);
  soll(!!r && r.nachname === null, `„Frau Sandmoor“ + Straße passt auf beide → null (${JSON.stringify(r && r.nachname)})`);
  soll(!!r && ok(r.nummer, ids.tore, 'nummer', true), `Ausweisnummer aus dem Steckbrief (mit Leerzeichen) → Tore, „nummer“, sicher (${JSON.stringify(r && r.nummer)})`);
  soll(!!r && ok(r.vornameOrt, ids.ilva, 'vorname+ort', true), `Vorname + Ort (+ PLZ/Ort) → Ilva, sicher (${JSON.stringify(r && r.vornameOrt)})`);
  soll(!!r && r.fremd === null && r.leer === null, 'fremde Person und leerer Text → null');
  const h = await f.evaluate(() => typeof window.DO_RAHMEN.haushalt === 'function' ? window.DO_RAHMEN.haushalt() : 'fehlt');
  const an = h && h.personen ? Object.fromEntries(h.personen.map(x => [x.id, x])) : {};
  soll(!!h && h.name === 'Sandmoor' && h.personen?.length === 4, `haushalt(): Name „Sandmoor“ (häufigster Nachname), alle 4 Personen (${JSON.stringify(h)})`);
  soll(an[ids.tore]?.anrede === 'Herr' && an[ids.ilva]?.anrede === 'Frau' && an[ids.mila]?.anrede === 'Kind' && an[ids.bo]?.anrede === '' && an[ids.mila]?.vorname === 'Mila' && an[ids.mila]?.name === 'Sandmoor', 'haushalt(): Anrede aus der Rolle (Vater → Herr, Mutter → Frau, Tochter → Kind, ohne Rolle leer), Vorname/Nachname');
  soll(!!h && h.personen?.every(x => Object.keys(x).sort().join() === 'anrede,id,name,vorname') && !/Mühlenweg|24103|L01X/.test(JSON.stringify(h)), 'haushalt(): nur id, vorname, name, anrede – keine Anschrift, keine Nummer');
  const json = JSON.stringify(r || {});
  const schluessel = r && [r.gehalt, r.nummer, r.vornameOrt].every(x => x && Object.keys(x).sort().join() === 'id,name,sicher,treffer');
  soll(!!schluessel && !/Mühlenweg|24103|Kiel"|L01X/.test(json.replace(/"treffer":\[[^\]]*\]/g, '')), 'zurück nur id, name, treffer, sicher – keine Anschrift, keine Nummer');
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await ctx.close(); await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
