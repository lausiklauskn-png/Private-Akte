// Probe „Organizer legt dazu“ (0.9.57, HS5/Klaus 21.12.2026, Datenverlust „eine PDF importiert, alle anderen waren weg“; Klon datei-organizer @ DO 0.4.50).
// Ausgangslage im Speicher des Organizers (erfunden; Datenbanken wie die Brücke sie umbenennt: PrivateAkteOrganizer1, PrivateAkteDateiOrganizerDateien1): getrennter Stapel (2 Briefe mit Herkunft und Text), Scan, Brief – je mit Gerätekopie. Dann im Rahmen:
// Hineinziehen auf die Fläche, „Einzelne Dateien“ mit gleichem Namen, Rahmen zu („‹ Akte“) und wieder auf – alles Alte bleibt mit Text, Herkunft und Kopie.
// GEGEN=1: alter Weg im Klon (__ersetzenAlt) → rot.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/organizer-dazu-0957.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN === '1';
const STAPEL = 'Stapel_2026.pdf';
const ALTE = [
  { pfad:`${STAPEL} – Brief 1 von 2.pdf`, name:`${STAPEL} – Brief 1 von 2.pdf`, groesse:41, geaendert:0, stufe:5, sha256:'a1'.repeat(32), textQuelle:'ocr', volltext:'Stadtwerke Beispielstadt GmbH Rechnung Nr. 7001', herkunft:{ datei:STAPEL, groesse:9000, seiten:[1] }, felder:{ kategorie:{ wert:'Wohnen', sicher:true, grund:'erfunden', quelle:'du' } }, bestaetigt:{ kategorie:true } },
  { pfad:`${STAPEL} – Brief 2 von 2.pdf`, name:`${STAPEL} – Brief 2 von 2.pdf`, groesse:42, geaendert:0, stufe:5, sha256:'a2'.repeat(32), textQuelle:'ocr', volltext:'Muster Versicherung AG Beitragsrechnung 2026', herkunft:{ datei:STAPEL, groesse:9000, seiten:[2, 3] }, felder:{ kategorie:{ wert:'Versicherungen', sicher:true, grund:'erfunden', quelle:'du' } }, bestaetigt:{ kategorie:true } },
  { pfad:'Scans/Scan_2026-12-21_10-00-00.jpg', name:'Scan_2026-12-21_10-00-00.jpg', groesse:43, geaendert:0, stufe:5, sha256:'a3'.repeat(32), textQuelle:'ocr', volltext:'Erfundener Kassenbon Bäckerei Probe 4,20 EUR', felder:{ kategorie:{ wert:'Haushalt', sicher:true, grund:'erfunden', quelle:'du' } }, bestaetigt:{ kategorie:true } },
  { pfad:'Brief.txt', name:'Brief.txt', groesse:44, geaendert:0, stufe:5, sha256:'a4'.repeat(32), textQuelle:'text', volltext:'Erfundener Brief des Amtes Probstadt vom 01.12.2026', felder:{ kategorie:{ wert:'Behörden', sicher:true, grund:'erfunden', quelle:'du' } }, bestaetigt:{ kategorie:true } },
];
const IDB = `const idb = (db, store, modus, f) => new Promise((ok, nein) => { const r = indexedDB.open(db, 1); r.onupgradeneeded = () => r.result.createObjectStore(store);
  r.onsuccess = () => { const t = r.result.transaction(store, modus); const q = f(t.objectStore(store)); let w; if (q) q.onsuccess = () => { w = q.result; }; t.oncomplete = () => { r.result.close(); ok(w); }; t.onerror = () => nein(t.error); }; r.onerror = () => nein(r.error); });`;
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const ctx = await b.newContext({ viewport:{ width:1280, height:900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
  await ctx.addInitScript(g => { try { localStorage.setItem('do-liste-offen-v1', JSON.stringify({ ordner:true, pruefen:true, fertig:true, arbeit:true })); } catch {} if (g) window.__ersetzenAlt = true; }, GEGEN);
  const p = await ctx.newPage(); p.on('dialog', d => void d.accept());
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 });
  await p.evaluate(`(async () => { ${IDB} const alte = ${JSON.stringify(ALTE)};
    await idb("PrivateAkteOrganizer1", "kv", "readwrite", (s) => s.put({ fassung: 1, ordnerName: "Ausgewählte Dateien", quelle: "auswahl", stufe: 5, dateien: alte, verlauf: [], regeln: [], zeit: new Date().toISOString() }, "zustand"));
    for (const d of alte) await idb("PrivateAkteDateiOrganizerDateien1", "dateien", "readwrite", (s) => s.put({ blob: new Blob([d.volltext]), groesse: d.volltext.length, zeit: Date.now() }, d.pfad)); })()`);
  const stand = () => p.evaluate(`(async () => { ${IDB} const z = await idb("PrivateAkteOrganizer1", "kv", "readonly", (s) => s.get("zustand")); const k = await idb("PrivateAkteDateiOrganizerDateien1", "dateien", "readonly", (s) => s.getAllKeys()); return { dateien: (z && z.dateien) || [], kopien: (k || []).map(String) }; })()`);
  const altDa = async () => { await p.waitForTimeout(1500); const st = await stand(), fehlt = [];
    for (const a of ALTE) { const d = st.dateien.find(x => x.pfad === a.pfad); if (!d) fehlt.push(a.pfad + ' weg'); else { if (d.volltext !== a.volltext) fehlt.push(a.pfad + ' Text'); if (JSON.stringify(d.herkunft || null) !== JSON.stringify(a.herkunft || null)) fehlt.push(a.pfad + ' Herkunft'); if (!st.kopien.includes(a.pfad)) fehlt.push(a.pfad + ' Kopie'); } }
    return { st, fehlt }; };
  const oeffnen = async () => { await p.evaluate(() => fRahmen('organizer')); let f = null; for (let i = 0; i < 120 && !f; i++) { f = p.frames().find(x => /datei-organizer/.test(x.url()) && x !== p.mainFrame()); if (!f) await p.waitForTimeout(250); }
    await f.waitForSelector('[data-ordner-wahl]', { timeout:30000 }); return f; };
  const zahl = f => f.evaluate(() => parseInt(document.querySelector('[data-zahl="gesamt"]')?.textContent || '0', 10)).catch(() => 0);
  const warte = async (f, n) => { for (let i = 0; i < 120; i++) { if ((await zahl(f)) >= n) return; await p.waitForTimeout(250); } };
  let f = await oeffnen(); await warte(f, 4);
  soll((await zahl(f)) === 4, `Ausgangslage: getrennter Stapel, Scan und Brief im Organizer der Akte (${await zahl(f)})`);
  await f.evaluate(() => { const dt = new DataTransfer(); dt.items.add(new File(['Erfundene Notiz gezogen'], 'Gezogen.txt', { type:'text/plain' })); document.querySelector('[data-ablage]').dispatchEvent(new DragEvent('drop', { bubbles:true, cancelable:true, dataTransfer:dt })); });
  await warte(f, 5); let r = await altDa();
  soll(!r.fehlt.length && r.st.dateien.some(d => d.pfad === 'Gezogen.txt'), `Hineinziehen: kommt dazu, alles Alte bleibt mit Text, Herkunft und Kopie (${r.fehlt.join(', ') || r.st.dateien.length})`);
  await (await f.$('[data-dateien-eingabe]')).setInputFiles([{ name:'Brief.txt', mimeType:'text/plain', buffer:Buffer.from('Erfundener anderer Brief mit demselben Namen') }]);
  await warte(f, 6); r = await altDa();
  soll(!r.fehlt.length && r.st.dateien.some(d => d.pfad === 'Brief (2).txt'), `„Einzelne Dateien“ mit gleichem Namen: alter Brief bleibt, neuer heißt „Brief (2).txt“ (${r.fehlt.join(', ') || r.st.dateien.length})`);
  const vorher = r.st.dateien.length;
  await p.evaluate(() => rahmenZu()); await p.waitForTimeout(800); f = await oeffnen(); await warte(f, vorher); r = await altDa();
  soll(!r.fehlt.length && (await zahl(f)) === vorher, `„‹ Akte“ und zurück: ${vorher} Einträge, Text, Herkunft, Kopien unverändert (${r.fehlt.join(', ') || await zahl(f)})`);
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
