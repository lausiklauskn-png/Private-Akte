// Probe „Akte sortiert selbst“ (0.9.54, FA 2.28.131 #444 übernommen): 12 erfundene Kontoauszüge desselben Kontos (falsche Bank), ein fremdes Konto.
// Bankkorrektur am Stift → Zeile „Auch 11 weitere …“ → Alle ändern → Rückgängig; von Hand Gesetztes bleibt; Einzeln mit Alle-Haken; Titelmuster.
// GEGEN=1: __vorbildAlt → keine Zeile (rot). Vorher: python3 -m http.server 8765; dann node tests/akte-vorbild-0954.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '', FOTOS = process.env.PA_FOTOS === '1';
const IBAN = 'DE89 3704 0044 0532 0130 00';
const foto = async (pg, name) => { if (!FOTOS) return; for (const [w, h] of [[360, 740], [1280, 800]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(400); await pg.screenshot({ path: `docs/vorschau/akte-vorbild-0954/${name}-${w}.png` }); } await pg.setViewportSize({ width: 1280, height: 900 }); };
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  if (GEGEN === '1') await ctx.addInitScript(() => { globalThis.__vorbildAlt = true; });
  const p = await ctx.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  const ids = await p.evaluate(async iban => {
    const t = window.PrivateAkteTresor, ids = [];
    for (let i = 1; i <= 12; i++) { const d = await t.ablegen(new File([`Auszug ${i}`], `Kontoauszug-${i}.txt`, { type: 'text/plain' }), { bereich: 'Finanzen & Konten', datum: `2025-${String(i).padStart(2, '0')}-28`, titel: `Kontoauszug ${i}/2025`, notiz: 'Absender: Falsche Bank eG · Art: Kontoauszug', text: `Kontoauszug Nr. ${i}\nIBAN: ${iban}\nKontoinhaber: Erika Probe\n03.02. Gutschrift Muster GmbH 100,00\n` }); ids.push(d.id || d); }
    const x = await t.ablegen(new File(['fremd'], 'Kontoauszug-fremd.txt', { type: 'text/plain' }), { bereich: 'Finanzen & Konten', datum: null, titel: 'Kontoauszug anderes Konto', notiz: 'Absender: Falsche Bank eG · Art: Kontoauszug', text: 'Kontoauszug Nr. 1\nIBAN: DE02 1203 0000 0000 2020 51\n01.02. Lastschrift 5,00\n' }); ids.push(x.id || x);
    await echtLaden(); s.ansicht = 'start'; mainZeigen(); return ids;
  }, IBAN);
  const absVon = async () => p.evaluate(async () => { const l = await window.PrivateAkteTresor.liste(); await echtLaden(); return Object.fromEntries(l.map(d => [d.id, echtAbsender(d)])); });
  // Stift am ersten Auszug: Absender auf „Muster Sparkasse“
  await p.evaluate(id => fZuordnen(id), ids[0]);
  const f = `[data-form=zuordnen][data-id="${ids[0]}"]`;
  await p.waitForSelector(`${f} [name=zabs]`);
  await p.fill(`${f} [name=zabs]`, 'Muster Sparkasse');
  await p.click(`${f} button[type=submit]`);
  const zeile = await p.waitForSelector('[data-vorbild-zeile]', { timeout: 8000 }).catch(() => null);
  const satz = zeile ? await zeile.textContent() : '';
  soll(/Auch 11 weitere Unterlagen/.test(satz) && /3000|…3000/.test(satz), `Zeile nennt 11 weitere desselben Kontos („${satz.slice(0, 90)}“)`);
  if (zeile) {
    await foto(p, 'zeile');
    await p.click('[data-a=vbz-einzeln]'); await p.waitForSelector('[data-vbz-alle]');
    const n = await p.$$eval('[data-form=vbz-einzeln] input[name=v]', l => l.length);
    soll(n === 11, `Einzeln ansehen listet 11 (${n})`);
    await p.uncheck('[data-vbz-alle]');
    soll(await p.$$eval('[data-form=vbz-einzeln] input[name=v]:checked', l => l.length) === 0, 'Alle-Haken nimmt alle ab');
    await p.check('[data-vbz-alle]');
    await p.click('[data-a=vbz-alle]');
    await p.waitForFunction(() => /11 Unterlagen geändert/.test(document.querySelector('[data-vorbild-zeile]')?.textContent || ''), null, { timeout: 15000 }).catch(() => {});
    const a = await absVon();
    soll(ids.slice(0, 12).every(i => a[i] === 'Muster Sparkasse'), 'alle 12 Auszüge des Kontos heißen „Muster Sparkasse“');
    soll(a[ids[12]] === 'Falsche Bank eG', `anderes Konto bleibt („${a[ids[12]]}“)`);
    await p.click('[data-a=vbz-zurueck]');
    await p.waitForFunction(() => !document.querySelector('[data-vorbild-zeile]'), null, { timeout: 15000 }).catch(() => {});
    const r = await absVon();
    soll(ids.slice(1, 12).every(i => r[i] === 'Falsche Bank eG'), 'Rückgängig: die 11 wieder „Falsche Bank eG“');
    soll(r[ids[0]] === 'Muster Sparkasse', 'von Hand Geändertes bleibt nach Rückgängig');
    // zweiter Auszug von Hand auf „Eigene Bank“, dann noch einmal am ersten ändern → der von Hand gesetzte ist nicht dabei
    const V = await p.evaluate(async (ids) => { const V = window.PrivateAkteTresor.vorbild; await V.setzen([{ id: ids[1], feld: 'absender', wert: 'Eigene Bank' }]); const pl = await V.plan({ id: ids[0], feld: 'absender', wert: 'Muster Sparkasse' }); return pl ? pl.vorschlaege.map(v => v.id) : []; }, ids);
    soll(V.length === 10 && !V.includes(ids[1]), `von Hand Gesetztes wird nicht vorgeschlagen (${V.length})`);
    // Titelmuster
    const tp = await p.evaluate(async (ids) => { const V = window.PrivateAkteTresor.vorbild; const pl = await V.titelPlan(ids[0], 'Kontoauszug · Muster Sparkasse · 01/2025'); return pl ? { n: pl.vorschlaege.length, satz: V.satz(pl), bsp: pl.vorschlaege[0]?.neu } : null; }, ids);
    soll(tp && tp.n >= 9 && /so benennen/.test(tp.satz), `Titelmuster: „${tp && tp.satz}“ (${tp && tp.bsp})`);
  }
  // Teil 2: Auswählen › Neu einordnen und Angaben ändern (frischer Speicher)
  {
    const c2 = await b.newContext({ viewport: { width: 1280, height: 900 } }); await c2.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
    if (GEGEN === '1') await c2.addInitScript(() => { globalThis.__vorbildAlt = true; });
    const q = await c2.newPage(); q.on('pageerror', e => fehler.push(e.message));
    await q.goto(process.env.BASIS || 'http://localhost:8765/'); await q.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
    const ids2 = await q.evaluate(async iban => { const t = window.PrivateAkteTresor, ids = [];
      for (let i = 1; i <= 6; i++) { const d = await t.ablegen(new File([`A ${i}`], `Auszug-${i}.txt`, { type: 'text/plain' }), { bereich: 'Finanzen & Konten', datum: `2025-0${i}-28`, titel: `Auszug ${i}`, notiz: 'Art: Kontoauszug', text: `Kontoauszug Nr. ${i}\nIBAN: ${iban}\nKontoinhaber: Erika Probe\n03.02. Gutschrift Muster GmbH 100,00\n` }); ids.push(d.id || d); }
      await t.vorbild.setzen([{ id: ids[0], feld: 'absender', wert: 'Muster Sparkasse' }]);
      await echtLaden(); klapp.echt = 1; klapp.eliste = 1; s.ansicht = 'start'; mainZeigen(); return ids; }, IBAN);
    await q.click('[data-a=echt-wahl]');
    await q.click('[data-echt-wahl-alle]');
    const zahl = await q.textContent('[data-echt-wahl-zahl]');
    soll(/6 gewählt/.test(zahl), `Alle-Haken wählt alle 6 („${zahl}“)`);
    await q.uncheck(`[data-echt-wahl][value="${ids2[0]}"]`);
    soll(await q.getAttribute('[data-echt-wahl-alle]', 'aria-checked') === 'mixed', 'Teilauswahl = Zwischenstand am Alle-Haken');
    await foto(q, 'auswahl');
    await q.click('[data-echt-neu]');
    await q.waitForSelector('[data-vorschau-zeile], [data-vorschau-leer]', { timeout: 10000 });
    const vz = await q.$$eval('[data-vorschau-zeile]', l => l.map(x => ({ t: x.textContent, an: x.querySelector('input').checked })));
    const abs = vz.filter(v => /Absender/.test(v.t) && /Muster Sparkasse/.test(v.t));
    soll(abs.length === 5 && abs.every(v => v.an && /Vorbild/.test(v.t)), `Neu einordnen: 5 × Absender „Muster Sparkasse“ als Vorbild, vorausgewählt (${abs.length}/${vz.length})`);
    await foto(q, 'neu-einordnen');
    await q.click('[data-vorschau-ok]');
    await q.waitForFunction(() => /neu eingeordnet/.test(document.querySelector('[data-vorbild-zeile]')?.textContent || ''), null, { timeout: 15000 }).catch(() => {});
    const a2 = await q.evaluate(async () => { const l = await window.PrivateAkteTresor.liste(); return Object.fromEntries(l.map(d => [d.id, echtAbsender(d)])); });
    soll(ids2.every(i => a2[i] === 'Muster Sparkasse'), 'nach Übernehmen tragen alle 6 den Absender');
    await q.click('[data-a=vbz-zurueck]'); await q.waitForFunction(() => !document.querySelector('[data-vorbild-zeile]'), null, { timeout: 15000 }).catch(() => {});
    const a3 = await q.evaluate(async () => { const l = await window.PrivateAkteTresor.liste(); return Object.fromEntries(l.map(d => [d.id, echtAbsender(d)])); });
    soll(ids2.slice(1).every(i => !a3[i]) && a3[ids2[0]] === 'Muster Sparkasse', 'Rückgängig nimmt das Neu-Einordnen zurück, Vorbild bleibt');
    // Angaben ändern: zwei wählen, Art „Bankauszug“
    await q.evaluate(() => { echt.wahl = null; mainZeigen(); }); await q.click('[data-a=echt-wahl]');
    await q.check(`[data-echt-wahl][value="${ids2[1]}"]`); await q.check(`[data-echt-wahl][value="${ids2[2]}"]`);
    await q.click('[data-echt-angaben]'); await q.fill('[data-form=echt-angaben] [name=art]', 'Bankauszug'); await q.click('[data-form=echt-angaben] button[type=submit]');
    await q.waitForSelector('[data-vorschau-zeile]', { timeout: 10000 }).catch(() => {});
    const n2 = await q.$$eval('[data-vorschau-zeile] input:checked', l => l.length);
    soll(n2 === 2, `Angaben ändern: Vorschau mit 2 vorausgewählten (${n2})`);
    await q.click('[data-vorschau-ok]'); await q.waitForFunction(() => /2 Unterlagen geändert/.test(document.querySelector('[data-vorbild-zeile]')?.textContent || ''), null, { timeout: 15000 }).catch(() => {});
    const art = await q.evaluate(async i => { const l = await window.PrivateAkteTresor.liste(); return i.map(id => notizAngabe(l.find(d => d.id === id), 'Art')); }, ids2.slice(0, 3));
    soll(art[1] === 'Bankauszug' && art[2] === 'Bankauszug' && art[0] === 'Kontoauszug', `nur die gewählten haben die neue Art (${art.join(', ')})`);
    // KI mit Vorbild: der Auftrag trägt die Vorbild-Zeile (verdeckt), kein Klarname, keine volle IBAN
    const ki = await q.evaluate(async i => { const l = await window.PrivateAkteTresor.liste(); const d = l.find(x => x.id === i);
      const r = await window.PrivateAkteTresor.kisort.auftrag([{ id: i, text: d.textAuszug || '', absender: '' }]); return r.text; }, ids2[3]);
    soll(/\[Vorbild/.test(ki) && /Muster Sparkasse/.test(ki) && !/Erika|Probe\b/.test(ki) && !/0532 0130/.test(ki), `KI-Auftrag mit verdecktem Vorbild (${/\[Vorbild[^\]]{0,80}/.exec(ki)?.[0] || 'kein Vorbild'})`);
    await c2.close();
  }
  // Teil 3: Steckbrief gespeichert → „2 Unterlagen könnten zu … gehören“; Zahlendreher-Warnung (frischer Speicher)
  {
    const c3 = await b.newContext({ viewport: { width: 1280, height: 900 } }); await c3.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
    if (GEGEN === '1') await c3.addInitScript(() => { globalThis.__vorbildAlt = true; });
    const q = await c3.newPage(); q.on('pageerror', e => fehler.push(e.message));
    await q.goto(process.env.BASIS || 'http://localhost:8765/'); await q.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
    const pid = await q.evaluate(async () => { const t = window.PrivateAkteTresor, pid = await t.akten.personAnlegen('Erika Probe', 'ich');
      for (const [i, txt] of [[1, 'Muster Versicherung AG\nFrau Erika Probe\nAmselgasse 7\n24999 Probstadt\nBeitragsrechnung 2025'], [2, 'Stadtwerke Probstadt\nErika Probe\nAmselgasse 7, 24999 Probstadt\nJahresabrechnung Strom'], [3, 'Muster Verlag\nHerrn Bo Wiek\nTannenring 2\n24111 Anderort\nRechnung']])
        await t.ablegen(new File([`B ${i}`], `Brief-${i}.txt`, { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: `Brief ${i}`, notiz: null, text: txt });
      await echtLaden(); s.ansicht = 'akten'; s.bereich = 'p:' + pid; klapp.stb = 1; mainZeigen(); return pid; });
    await q.waitForSelector(`[data-a=stb-stift][data-id="${pid}"]`, { timeout: 10000 });
    await q.click(`[data-a=stb-stift][data-id="${pid}"]`);
    await q.fill('form.stbform [name=k_street]', 'Amselgasse 7'); await q.fill('form.stbform [name=k_postalCode]', '24999'); await q.fill('form.stbform [name=k_city]', 'Probstadt');
    await q.click('form.stbform [data-a=stb-plus][data-art=e]');
    await q.fill('form.stbform #stb-eintraege .stbzeile:last-child [name=e_name]', 'Steuer-ID');
    await q.fill('form.stbform #stb-eintraege .stbzeile:last-child [name=e_wert]', '65929970498');
    const dreher = await q.textContent('form.stbform [data-zahlendreher]').catch(() => '');
    soll(/Zahlendreher/.test(dreher || '') && !/65929970498/.test(dreher || ''), `Zahlendreher-Warnung ohne Nummer („${dreher}“)`);
    await q.fill('form.stbform #stb-eintraege .stbzeile:last-child [name=e_wert]', '65929970489');
    soll(!(await q.$('form.stbform [data-zahlendreher]')), 'gültige Steuer-ID: keine Warnung');
    await foto(q, 'steckbrief');
    const stand0 = await q.evaluate(() => { window.__pg = 0; window.addEventListener('privateakte:personen-geaendert', () => window.__pg++); return window.PrivateAkteRahmen.personenStand(); });
    await q.click('form.stbform button[type=submit]');
    await q.waitForFunction(() => window.__pg > 0, null, { timeout: 8000 }).catch(() => {});
    const stand1 = await q.evaluate(() => ({ st: window.PrivateAkteRahmen.personenStand(), n: window.__pg }));
    soll(stand1.n > 0 && stand1.st && stand1.st !== stand0 && !/Amselgasse|Probstadt|6592/.test(stand1.st), `personenStand ändert sich und meldet „privateakte:personen-geaendert“ (${stand1.n}×, ohne Angaben)`);
    const z = await q.waitForSelector('[data-vorbild-zeile]', { timeout: 10000 }).catch(() => null);
    const satz = z ? await z.textContent() : '';
    soll(/2 Unterlagen könnten zu Erika Probe gehören/.test(satz), `Person-Kandidaten: „${satz.slice(0, 70)}“`);
    if (z) { await q.click('[data-a=vbz-alle]'); await q.waitForFunction(() => /2 Unterlagen zugeordnet/.test(document.querySelector('[data-vorbild-zeile]')?.textContent || ''), null, { timeout: 15000 }).catch(() => {});
      const n = await q.evaluate(async pid => (await window.PrivateAkteTresor.liste()).filter(d => echtBezug(d).personen.includes(pid)).length, pid);
      soll(n === 2, `zwei Unterlagen jetzt bei Erika Probe (${n})`); }
    await c3.close();
  }
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
