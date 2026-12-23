// Probe „Person der Akte im Text“ (FA 2.28.128, HS5/Klaus 19.12.2026: der Organizer fragte bei Gehaltsabrechnungen „Person?“, obwohl der
// Empfänger im Anschriftfeld steht). Vertrag im Rahmen: DO_RAHMEN.personImText(text) → { id, name, treffer:[art…], sicher } | null,
// Abgleich und Gewichte aus dem Klon (lib/ich-abgleich.ts personImText), Personen und Steckbrief der Privaten Akte.
// Zwei erfundene Personen mit GLEICHER Anschrift: die Anschrift allein entscheidet nicht (Gleichstand → null, Organizer fragt);
// voller Name, Ausweisnummer aus dem Steckbrief oder Vorname + Ort entscheiden. Zurück kommen nie Anschrift oder Nummer.
// Dazu DO_RAHMEN.haushalt() → { name, personen:[{ id, vorname, name, anrede }] }: Anrede aus der Rolle (Vater → Herr, Mutter → Frau, Tochter → Kind),
// Haushaltsname = häufigster Nachname, nie Anschrift, Nummer oder Geburtsdatum.
// GEGEN=1: Brücke ohne den Haken (__personImTextAlt) → rot. GEGEN=2: ohne haushalt (__haushaltAlt) → rot (auch: Zeugnis über das Kind geht nicht an Mila).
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
  // haushalt() null = Akte lädt noch (der Organizer hält den KI-Auftrag an), ohne Personen eine leere Liste (HS5 22.12.2026)
  await p.addInitScript(() => { if (window !== window.top) return; let t; Object.defineProperty(window, 'PrivateAkteTresor', { configurable:true, get:() => t, set:v => { t = v; try { window.__haushaltAnfang = JSON.stringify(v.rahmen.haushalt()); } catch (e) { window.__haushaltAnfang = 'Fehler ' + e.message; } } }); });
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 });
  const leer = await p.evaluate(() => ({ anfang:window.__haushaltAnfang, geladen:PrivateAkteRahmen.haushalt() }));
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
  soll(leer.anfang === 'null' && leer.geladen && leer.geladen.name === '' && Array.isArray(leer.geladen.personen) && !leer.geladen.personen.length, `haushalt(): null, solange die Akte lädt; geladen ohne Personen { name, personen: [] } (${JSON.stringify(leer)})`);
  soll(!!h && h.name === 'Sandmoor' && h.personen?.length === 4, `haushalt(): Name „Sandmoor“ (häufigster Nachname), alle 4 Personen (${JSON.stringify(h)})`);
  soll(an[ids.tore]?.anrede === 'Herr' && an[ids.ilva]?.anrede === 'Frau' && an[ids.mila]?.anrede === 'Kind' && an[ids.bo]?.anrede === '' && an[ids.mila]?.vorname === 'Mila' && an[ids.mila]?.name === 'Sandmoor', 'haushalt(): Anrede aus der Rolle (Vater → Herr, Mutter → Frau, Tochter → Kind, ohne Rolle leer), Vorname/Nachname');
  soll(!!h && h.personen?.every(x => Object.keys(x).sort().join() === 'anrede,id,name,vorname') && !/Mühlenweg|24103|L01X/.test(JSON.stringify(h)), 'haushalt(): nur id, vorname, name, anrede – keine Anschrift, keine Nummer');
  const json = JSON.stringify(r || {});
  const schluessel = r && [r.gehalt, r.nummer, r.vornameOrt].every(x => x && Object.keys(x).sort().join() === 'id,name,sicher,treffer');
  soll(!!schluessel && !/Mühlenweg|24103|Kiel"|L01X/.test(json.replace(/"treffer":\[[^\]]*\]/g, '')), 'zurück nur id, name, treffer, sicher – keine Anschrift, keine Nummer');
  // ── Im Organizer selbst (DO a3c56f3): Brief an die Eltern über das Kind; Gehaltsabrechnung ──
  const ZEUGNIS = 'Grundschule am Deich · Schulstraße 2 · 24103 Kiel\nFrau\nIlva Sandmoor\nMühlenweg 3b\n24103 Kiel\n\nHalbjahreszeugnis für Mila Sandmoor\nKlasse 3a, Schuljahr 2026/27\nMit freundlichen Grüßen\nGrundschule am Deich';
  const GEHALT = 'Muster Logistik GmbH · Hafenweg 9 · 24103 Kiel\nHerrn\nTore Sandmoor\nMühlenweg 3b\n24103 Kiel\n\nAbrechnung der Brutto/Netto-Bezüge für November 2026\nGesamtbrutto 3.150,00\nAuszahlung 2.204,11\nMit freundlichen Grüßen\nMuster Logistik GmbH';
  await f.locator('[data-dateien-eingabe]').setInputFiles([{ name:'Zeugnis-Probe.txt', mimeType:'text/plain', buffer:Buffer.from(ZEUGNIS) }, { name:'Gehalt-Probe.txt', mimeType:'text/plain', buffer:Buffer.from(GEHALT) }]);
  await p.waitForTimeout(1500);
  await f.evaluate(() => { location.hash = 'sortieren'; }); await p.waitForTimeout(500);
  for (let i = 0; i < 6 && await f.locator('[data-durchsieben]:not([disabled])').count(); i++) { await f.locator('[data-durchsieben]').click(); await p.waitForTimeout(600); }
  await p.waitForTimeout(800);
  const felder = await f.evaluate(() => new Promise(ok => { const r = indexedDB.open('PrivateAkteOrganizer1'); r.onsuccess = () => { try { const g = r.result.transaction('kv').objectStore('kv').get('zustand'); g.onsuccess = () => ok(Object.fromEntries((g.result?.dateien || []).map(d => [d.name, d.felder?.betrifft || null]))); g.onerror = () => ok(null); } catch { ok(null); } }; r.onerror = () => ok(null); }));
  const z = felder && felder['Zeugnis-Probe.txt'], g = felder && felder['Gehalt-Probe.txt'];
  soll(!!z && z.wert === 'Mila Sandmoor' && z.sicher === true, `Organizer: Zeugnis an Ilva über Mila → Person = Mila Sandmoor, sicher (Haushalt der Akte) (${JSON.stringify(z)})`);
  soll(!!g && /Tore Sandmoor/.test(g.wert || '') && g.sicher === true, `Organizer: Gehaltsabrechnung an Tore → Person = Tore Sandmoor, sicher, keine Rückfrage (${JSON.stringify(g)})`);
  // FA 2.28.131 (#443, PA 0.9.54): personenStand im Rahmen; ändert sich eine Person in der Akte, hört der Organizer „do-rahmen-personen“
  const st0 = await f.evaluate(() => { window.__dp = 0; window.addEventListener('do-rahmen-personen', () => window.__dp++); return typeof window.DO_RAHMEN.personenStand === 'function' ? window.DO_RAHMEN.personenStand() : null; });
  await p.evaluate(async id => { await window.PrivateAkteTresor.akten.kontaktSpeichern(id, { street:'Mühlenweg 5', postalCode:'24103', city:'Kiel' }); }, ids.bo);
  await f.waitForFunction(() => window.__dp > 0, null, { timeout:8000 }).catch(() => {});
  const st1 = await f.evaluate(() => ({ st: window.DO_RAHMEN.personenStand ? window.DO_RAHMEN.personenStand() : null, n: window.__dp }));
  soll(!!st0 && !!st1.st && st1.st !== st0 && st1.n > 0 && !/Mühlenweg|24103/.test(st1.st), `DO_RAHMEN.personenStand ändert sich, Ereignis „do-rahmen-personen“ (${st1.n}×), ohne Angaben`);
  if (process.env.PA_FOTOS) {
    const fs = require('fs'), ordner = 'docs/vorschau/person-im-text'; fs.mkdirSync(ordner, { recursive:true });
    await f.locator('[data-auge]').first().click().catch(() => {}); await p.waitForTimeout(500);
    for (const [w, h] of [[360, 740], [1280, 800]]) {
      await p.setViewportSize({ width:w, height:h }); await p.waitForTimeout(500);
      const k = await f.evaluateHandle(() => { const el = [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /Mila Sandmoor/.test(e.textContent) && e.getClientRects().length).pop(); let c = el; while (c && c.parentElement && c.getBoundingClientRect().height < 260) c = c.parentElement; return c; });
      await k.asElement()?.screenshot({ path:`${ordner}/organizer-${w}.png` }).catch(e => console.log('Foto:', e.message));
    }
  }
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await ctx.close(); await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
