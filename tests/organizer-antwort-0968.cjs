// Probe „Die Akte antwortet dem Organizer erst nach dem Ablegen“ (0.9.68; Datei-Organizer 0.4.60 nimmt aus seiner Liste, was die Akte als abgelegt meldet – samt eigener Kopie).
// Echter Organizer im Rahmen der Akte, vier erfundene fertige Dateien mit Gerätekopie:
//   A Fenster „Ordner in die Akte legen“ offen, dann abgebrochen → alle vier samt Kopie weiter im Organizer, nichts in der Akte
//   B über den Knopf auf „Sortieren“ (dort verlor auch die ausgegebene 0.9.67): zwei von vier angehakt und abgelegt → genau diese zwei verlassen den Organizer, die anderen zwei bleiben mit Grund und Kopie
//   D (0.9.70) ein Brief, der schon in der Akte liegt, kommt als `schonDa: true` zurück, ein neu abgelegter ohne diese Marke – beim Organizer im Rahmen angekommen
//   C die Brücke wartet länger als ihre Frist, solange das Fenster offen ist
// GEGEN=1: Akte antwortet wie bis 0.9.67 schon beim Öffnen des Fensters → rot. GEGEN=2: Brücke ohne „wartet“ → rot. GEGEN=3: ohne `schonDa` (0.9.69) → rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-antwort-0968.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
const feld = wert => ({ wert, sicher:true, grund:'von dir bestätigt', quelle:'du' });
const ALTE = [1, 2, 3, 4].map(i => ({ pfad:`Brief-${i}-Probe.txt`, name:`Brief-${i}-Probe.txt`, groesse:40 + i, geaendert:0, stufe:5, sha256:`b${i}`.repeat(32), textQuelle:'text', volltext:`Erfundener Brief Nummer ${i} der Muster Versicherung AG`,
  felder:{ kategorie:feld('Versicherungen'), schriftstueck:feld('Brief'), absender:feld('Muster Versicherung AG'), datum:feld('01.12.2026') }, bestaetigt:{}, titelVonHand:true, haken:true }));
for (const d of ALTE) d.groesse = Buffer.byteLength(d.volltext); // die Akte erkennt die Einordnung an Name und Größe
for (const d of ALTE) d.hakenFp = ['kategorie', 'schriftstueck', 'absender', 'datum', 'frist', 'betrag', 'betrifft'].map(k => d.felder[k]?.wert ?? '').join('\u241f'); // Haken „bestätigt“ wie im Organizer
const KERN = fs.readFileSync(path.join(__dirname, '../klone/datei-organizer/lib/siebe.ts'), 'utf8').match(/KERN_STAND = "([^"]+)"/)[1]; // sonst ordnet er beim Öffnen alles neu ein
const IDB = `const idb = (db, store, modus, f) => new Promise((ok, nein) => { const r = indexedDB.open(db, 1); r.onupgradeneeded = () => r.result.createObjectStore(store);
  r.onsuccess = () => { const t = r.result.transaction(store, modus); const q = f(t.objectStore(store)); let w; if (q) q.onsuccess = () => { w = q.result; }; t.oncomplete = () => { r.result.close(); ok(w); }; t.onerror = () => nein(t.error); }; r.onerror = () => nein(r.error); });`;
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport:{ width:1280, height:900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
  const tausch = async (datei, muster, neu) => { const t = fs.readFileSync(path.join(__dirname, '..', datei), 'utf8'); if (!t.includes(muster)) throw new Error('Gegenprobe greift nicht'); await ctx.route(new RegExp(datei.replace(/[.]/g, '\\.') + '(\\?|$)'), r => r.fulfill({ contentType:'text/javascript', body:t.replace(muster, neu) })); };
  if (GEGEN === '1') await tausch('app.js', "      fOrdner();\n    } catch (err) { antwort({typ:'pa-organizer-angenommen'", "      ordAntwort.offen = null; antwort({typ:'pa-organizer-angenommen', id:d.id, ok:true, text:'liegt zur Auswahl bereit.'}); fOrdner();\n    } catch (err) { antwort({typ:'pa-organizer-angenommen'");
  if (GEGEN === '2') await tausch('rahmen/organizer-bruecke.js', 'd.typ === "pa-organizer-wartet"', 'd.typ === "aus"');
  if (GEGEN === '3') await tausch('app.js', '...(schon ? { schonDa:true } : {}), ', '');
  // Die Frist der Brücke (120 s) in der Probe auf 3 s
  await ctx.addInitScript(kern => { try { localStorage.setItem('pa_do-kern-stand-v1', kern); localStorage.setItem('do-liste-offen-v1', JSON.stringify({ ordner:true, pruefen:true, fertig:true, arbeit:true })); } catch { /* egal */ } const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, ms === 120000 ? 3000 : ms, ...a); }, KERN);
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => void d.accept());
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 });
  await p.evaluate(`(async () => { ${IDB} const alte = ${JSON.stringify(ALTE)};
    await idb("PrivateAkteOrganizer1", "kv", "readwrite", (s) => s.put({ fassung: 1, ordnerName: "Ausgewählte Dateien", quelle: "auswahl", stufe: 5, dateien: alte, verlauf: [], regeln: [], zeit: new Date().toISOString() }, "zustand"));
    for (const d of alte) await idb("PrivateAkteDateiOrganizerDateien1", "dateien", "readwrite", (s) => s.put({ blob: new Blob([d.volltext]), groesse: d.volltext.length, zeit: Date.now() }, d.pfad)); })()`);
  const stand = async () => { const r = await p.evaluate(`(async () => { ${IDB} const z = await idb("PrivateAkteOrganizer1", "kv", "readonly", (s) => s.get("zustand")); const k = await idb("PrivateAkteDateiOrganizerDateien1", "dateien", "readonly", (s) => s.getAllKeys());
    return { liste: ((z && z.dateien) || []).map(d => d.pfad), kopien: (k || []).map(String), gruende: ((z && z.dateien) || []).map(d => Object.values((d.zustellung && d.zustellung.fehler) || {}).join(" ")) }; })()`);
    r.akte = await p.evaluate(async () => (await window.PrivateAkteTresor.liste()).map(x => x.originalName).filter(n => /^Brief-\d-Probe/.test(n)).sort()); return r; };
  await p.evaluate(() => fRahmen('organizer')); let f = null; for (let i = 0; i < 120 && !f; i++) { f = p.frames().find(x => /datei-organizer/.test(x.url()) && x !== p.mainFrame()); if (!f) await p.waitForTimeout(250); }
  await f.waitForFunction(() => parseInt(document.querySelector('[data-zahl="gesamt"]')?.textContent || '0', 10) >= 4, null, { timeout:30000 });
  const uebergeben = async (seite = 'akte', knopf = '[data-uebergeben]') => { await f.evaluate(h => { location.hash = h; }, seite); await f.waitForSelector(knopf, { timeout:20000 });
    if (await f.locator('[data-ziel-bestaetigen]').count()) await f.locator('[data-ziel-bestaetigen]').first().click();
    await f.locator(knopf + ':not([data-gesperrt])').first().click({ timeout:10000 }); await p.waitForSelector('.fenster form[data-form=ordner]', { timeout:30000 }); };
  const meldung = () => f.evaluate(() => document.querySelector('[data-uebergabe] [data-meldung]')?.innerText || '').catch(() => '');

  // A und C: Fenster länger offen als die Frist, dann abbrechen
  await uebergeben(); await p.waitForTimeout(5000);
  const mitten = await stand(), satz = await meldung();
  soll(mitten.liste.length === 4 && mitten.kopien.length === 4, `Fenster offen: der Organizer hat noch alle vier samt Kopie (${mitten.liste.length} / ${mitten.kopien.length})`);
  soll(!/nicht geantwortet/.test(satz), `Fenster länger offen als die Frist: die Brücke wartet weiter („${satz}“)`);
  await p.locator('.fenster form[data-form=ordner] [data-a=zu]').click(); await p.waitForTimeout(2500);
  let s = await stand();
  soll(s.liste.length === 4 && s.kopien.length === 4 && !s.akte.length, `Abgebrochen: alle vier samt Kopie bleiben im Organizer, nichts in der Akte (${s.liste.length} / ${s.kopien.length} / ${s.akte.length})`);
  soll(/bleib|nicht angenommen|nicht abgelegt/i.test(await meldung()), `Der Organizer sagt, dass nichts abgelegt wurde („${await meldung()}“)`);

  // B: zwei von vier
  if (!s.liste.length) { soll(false, 'Zweite Übergabe: der Organizer ist leer'); await b.close(); console.log(`${gruen} grün, ${rot.length} ROT`); process.exit(1); }
  await uebergeben('sortieren', '[data-abschluss-knopf]');
  await p.evaluate(() => { for (const h of document.querySelectorAll('.fenster input[name=d]')) h.checked = /^Brief-[12]-/.test(h.value); });
  await p.locator('.fenster form[data-form=ordner] [type=submit]').click(); await p.waitForFunction(() => !document.querySelector('.fenster form[data-form=ordner]'), null, { timeout:60000 });
  for (let i = 0; i < 40; i++) { s = await stand(); if (s.liste.length === 2 && s.kopien.length === 2) break; await p.waitForTimeout(250); }
  soll(s.akte.join() === 'Brief-1-Probe.txt,Brief-2-Probe.txt', `Zwei angehakt: genau diese zwei liegen in der Akte (${s.akte.join(', ')})`);
  soll(s.liste.slice().sort().join() === 'Brief-3-Probe.txt,Brief-4-Probe.txt', `Abgelegtes verlässt den Organizer, nicht Angehaktes bleibt (${s.liste.join(', ')})`);
  soll(s.kopien.slice().sort().join() === 'Brief-3-Probe.txt,Brief-4-Probe.txt', `Ihre Kopien bleiben auch (${s.kopien.join(', ')})`);
  soll(s.gruende.length === 2 && s.gruende.every(g => /nicht angehakt/.test(g)), `Der Grund steht an der Datei (${JSON.stringify(s.gruende)})`);
  // D: Brief 3 liegt unter anderem Namen schon in der Akte, Brief 4 nicht
  await p.evaluate(async t => { await window.PrivateAkteTresor.ablegen(new File([t], 'Von-Hand-abgelegt-Probe.txt', { type:'text/plain' }), { bereich:'Versicherungen' }); }, ALTE[2].volltext);
  await f.evaluate(() => { window.__antwort = null; addEventListener('message', e => { if (e.data && e.data.typ === 'pa-organizer-angenommen') window.__antwort = e.data; }); });
  await uebergeben('sortieren', '[data-abschluss-knopf]'); await p.evaluate(() => { for (const h of document.querySelectorAll('.fenster input[name=d]')) h.checked = true; });
  await p.locator('.fenster form[data-form=ordner] [type=submit]').click(); await f.waitForFunction(() => window.__antwort, null, { timeout:60000 });
  const an = await f.evaluate(() => window.__antwort.je.map(x => ({ n:x.name, stand:x.stand, schonDa:x.schonDa, text:x.text }))), d3 = an.find(x => /-3-/.test(x.n)), d4 = an.find(x => /-4-/.test(x.n));
  soll(d3 && d3.stand === 'abgelegt' && d3.schonDa === true && /^Lag schon/.test(d3.text), `Schon vorhandener Brief kommt als „lag schon da“ zurück (${JSON.stringify(d3)})`);
  soll(d4 && d4.stand === 'abgelegt' && d4.schonDa === undefined && !d4.text, `Neu abgelegter Brief trägt die Marke nicht (${JSON.stringify(d4)})`);
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  if (process.env.FOTO) await p.screenshot({ path:process.env.FOTO });
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
