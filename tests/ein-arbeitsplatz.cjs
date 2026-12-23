// Probe „Ein Arbeitsplatz, zwei Fragen“ (Klaus 03.12.2026, Sitzungskette 04.12.2026). Vorher: python3 -m http.server 8765 im Repo-Ordner;
// dann node tests/ein-arbeitsplatz.cjs.
// Geprüft: Backup nur mit Speicherwahl → fester Ordner „Private-Akte-Backup“; liegen am Speicher schon Backups von früher, bleibt es bei der Wahl;
// der Arbeitsplatz (Family_Projekt_de / Pro-Tresor) wird abgewiesen (Abbrechen schreibt nichts); Einlesen findet das Backup vom Speicher aus;
// Kalender: gleiche Kennung = derselbe Eintrag, die jüngere Änderung zählt, keine Doppelung; Erklärungen hinter ⓘ statt Hinweis-Kästen.
// Gegenproben: GEGEN=1 Einlesen ohne Kalender-Wahl (alles bleibt „hier“) · GEGEN=2 kein fester Ordner · GEGEN=3 Arbeitsplatz nicht erkannt – je rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let tresor = fs.readFileSync(path.join(__dirname, '..', 'tresor.js'), 'utf8');
  const ersetze = (q, a, n) => { if (!q.includes(a)) throw new Error('Gegenprobe greift nicht: ' + a.slice(0, 60)); return q.split(a).join(n); };
  if (GEGEN === '1') tresor = ersetze(tresor, 'if(n.bereich!=="records")continue;', 'continue;');
  if (GEGEN === '2') tresor = ersetze(tresor, ':e.getDirectoryHandle(Bn,{create:!0})}', ':e}');
  if (GEGEN === '3') tresor = ersetze(tresor, '/^(family[ _-]?projekt(_de)?|', '/^(nie-und-nimmer|');
  const ctx = await b.newContext({ viewport: { width: 390, height: 820 } });
  if (GEGEN) await ctx.route('**/tresor.js*', r => r.fulfill({ contentType: 'text/javascript', body: tresor }));
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
  const bereit = () => p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await bereit();
  // Speicher im Browser stellen: probe-<name> unter dem OPFS-Stamm; die Ordnerwahl gibt der Reihe nach __wahlen zurück.
  const stellen = (namen) => p.evaluate(async namen => { const w = await navigator.storage.getDirectory();
    window.__wahlen = []; for (const n of namen) window.__wahlen.push(await w.getDirectoryHandle(n, { create: true })); window.__gewaehlt = 0;
    window.showDirectoryPicker = async () => window.__wahlen[Math.min(window.__gewaehlt++, window.__wahlen.length - 1)]; }, namen);
  const inhalt = (n) => p.evaluate(async n => { const w = await navigator.storage.getDirectory(), o = []; const lauf = async (h, pf) => { for await (const e of h.values()) { o.push(pf + e.name); if (e.kind === 'directory' && pf.split('/').length < 3) await lauf(e, pf + e.name + '/'); } }; await lauf(await w.getDirectoryHandle(n), ''); return o; }, n);
  const PW = 'Erfundenes-Probe-Passwort-1';

  // 1) ⓘ statt Hinweis-Kästen
  await p.evaluate(() => fSicherung());
  soll(await p.$('#fensterort [data-info=backup] summary') && (await p.textContent('#fensterort [data-info=backup] summary')).trim() === 'ⓘ', 'Tresor & Sicherung: Backup-Erklärung hinter ⓘ');
  await p.evaluate(() => fExport());
  soll(!!(await p.$('#fensterort [data-info=export]')) && !(await p.$('#fensterort p.hinweis')) && /Speicher wählen/.test(await p.textContent('#fensterort')), 'Backup erstellen: „Speicher wählen“, Erklärung hinter ⓘ, kein Hinweis-Kasten');
  const offen = await p.evaluate(() => { const d = document.querySelector('#fensterort [data-info=export]'); const vor = d.open; d.querySelector('summary').click(); return { vor, nach: d.open, text: d.textContent }; });
  soll(!offen.vor && offen.nach && /anderer Datenträger/.test(offen.text) && /Private-Akte-Backup/.test(offen.text), 'ⓘ zu, auf Tipp offen: anderer Datenträger, fester Ordner');
  await p.evaluate(() => { sich.art = { name: 'Privatakte_Backup_Probe', verschluesselt: true }; fImport(); });
  soll(!!(await p.$('#fensterort [data-info=import]')) && !(await p.$('#fensterort p.hinweis')), 'Backup einlesen: Erklärung hinter ⓘ');
  await p.click('#fensterort [data-a=zu]');

  // 2) Arbeitsplatz wird abgewiesen: Abbrechen schreibt nichts
  await stellen(['Family_Projekt_de']);
  await p.evaluate(() => fExport()); await p.fill('[data-form=export] [name=p1]', PW); await p.fill('[data-form=export] [name=p2]', PW);
  await p.click('[data-form=export] button[type=submit]');
  const frage = await p.waitForSelector('.frage-box [data-ja]', { timeout: 8000 }).catch(() => null);
  soll(!!frage && /Arbeitsplatz/.test(await p.textContent('.frage-box').catch(() => '')), 'Arbeitsplatz „Family_Projekt_de“: Frage statt Backup');
  if (frage) await frage.click();
  await p.waitForTimeout(400);
  soll((await inhalt('Family_Projekt_de')).length === 0, 'Abbrechen: im Arbeitsplatz liegt nichts');
  if (await p.$('#fensterort [data-a=zu]')) await p.click('#fensterort [data-a=zu]');

  // 3) Kalender-Eintrag anlegen, Backup 1 auf einen frischen Speicher → Private-Akte-Backup/Privatakte_Backup_…
  const TITEL = 'Probe Zahnarzt einmalig';
  await p.evaluate(async t => { const z = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10); await T().ki.termin({ art: 'aufgabe', titel: t, datum: z, uhrzeit: '', docId: null }); }, TITEL);
  const zahl = () => p.evaluate(async t => (await T().kalender.termine()).termine.filter(x => x.titel === t).length, TITEL);
  soll(await zahl() === 1, 'Kalender: Eintrag angelegt');
  await stellen(['probe-ssd-1']);
  const r1 = await p.evaluate(async pw => { const r = await T().sicherung.exportieren(pw, 'Probe', {}); return { ziel: r.ziel, ordner: r.ordner }; }, PW);
  const i1 = await inhalt('probe-ssd-1');
  soll(i1.includes('Private-Akte-Backup') && i1.some(n => /^Private-Akte-Backup\/Privatakte_Backup_/.test(n)) && /› Private-Akte-Backup$/.test(r1.ziel), `Backup 1: fester Ordner am Speicher (${r1.ziel})`);

  // 4) Speicher mit Backups von früher (direkt darin): es bleibt bei der Wahl, kein zweiter Ordner
  await p.evaluate(async () => { const w = await navigator.storage.getDirectory(), s = await w.getDirectoryHandle('probe-alt', { create: true }); await s.getDirectoryHandle('Privatakte_Backup_2026-11-01_08-00-00', { create: true }); });
  await stellen(['probe-alt']);
  await p.evaluate(async pw => T().sicherung.exportieren(pw, 'Probe', {}), PW);
  const ia = await inhalt('probe-alt');
  soll(!ia.includes('Private-Akte-Backup') && ia.filter(n => /^Privatakte_Backup_[^/]*$/.test(n)).length === 2, 'Speicher mit Backups von früher: neues Backup daneben, nichts verschoben');

  // 5) Eintrag erledigen (jüngere Änderung), Backup 2
  await p.waitForTimeout(1100);
  await p.evaluate(async t => { const x = (await T().kalender.termine()).termine.find(y => y.titel === t); await T().kalender.erledigen(x.id); }, TITEL);
  soll(await zahl() === 0, 'Kalender: Eintrag erledigt');
  await stellen(['probe-ssd-2']);
  await p.evaluate(async pw => T().sicherung.exportieren(pw, 'Probe', {}), PW);

  // 6) Akte leeren (Speicher des Browsers), Backup 1 einlesen (Speicher gewählt, nicht der Ordner) → Eintrag offen, genau einmal
  await p.evaluate(async () => { const w = await navigator.storage.getDirectory(); for await (const [n] of w.entries()) if (!n.startsWith('probe-')) await w.removeEntry(n, { recursive: true }); for (const k of Object.keys(localStorage)) localStorage.removeItem(k); });
  await p.reload(); await bereit();
  const einlesen = async (speicher) => { await stellen([speicher]); return p.evaluate(async pw => { const art = await T().sicherung.importWaehlen(); const pr = await T().sicherung.importPruefen({ passwort: pw }); if (!pr.ok) return { fehler: pr.fehler, name: art.name };
    const r = await T().sicherung.importieren({ passwort: pw }, pr.zusammen ? pr.zusammen.revision : undefined); return { name: art.name, zusammen: !!r.zusammengefuehrt, konflikte: pr.zusammen ? pr.zusammen.konflikte.length : 0 }; }, PW); };
  const e1 = await einlesen('probe-ssd-1');
  soll(/^Privatakte_Backup_/.test(e1.name || ''), `Einlesen vom Speicher: das Backup in Private-Akte-Backup gefunden (${e1.name})`);
  soll(await zahl() === 1, 'nach Backup 1: der Eintrag ist offen da, genau einmal');

  // 7) Backup 2 einlesen: dieselbe Kennung, dort jünger (erledigt) → übernommen, keine Doppelung
  const e2 = await einlesen('probe-ssd-2');
  soll(e2.zusammen, 'Backup 2: zusammengeführt (Akte nicht leer)');
  const nach = await p.evaluate(async t => { const h = await (await navigator.storage.getDirectory()); return (await T().kalender.termine()).termine.filter(x => x.titel === t).length; }, TITEL);
  soll(nach === 0, `Kalender: gleiche Kennung, jüngere Änderung (erledigt) zählt (${e2.konflikte} Unterschied(e))`);
  soll(await zahl() === 0 && await p.evaluate(async () => (await T().kalender.termine()).termine.length) === 0, 'Kalender: keine Doppelung nach zweimal Einlesen');

  // 8) noch einmal dasselbe Backup: nichts kommt doppelt
  const e3 = await einlesen('probe-ssd-2');
  soll(e3.zusammen && await zahl() === 0, 'dasselbe Backup noch einmal: nichts doppelt');

  // Wahl-Regel für sich (gleiche Rechnung wie im Einlesen)
  const w = await p.evaluate(() => T().sicherung.kalenderWahl({ zusammen: { konflikte: [
    { schluessel: 'records:A', bereich: 'records', hier: { recordType: 'task' }, dort: { recordType: 'task' }, vorschlag: 'dort' },
    { schluessel: 'records:B', bereich: 'records', hier: { recordType: 'person' }, dort: { recordType: 'person' }, vorschlag: 'dort' },
    { schluessel: 'documents:C', bereich: 'documents', hier: {}, dort: {}, vorschlag: 'dort' },
    { schluessel: 'records:D', bereich: 'records', hier: { recordType: 'deadline' }, dort: { recordType: 'deadline' }, vorschlag: 'hier' } ] } }));
  soll(JSON.stringify(w) === '{"records:A":"dort"}', 'Wahl: nur Kalender-Einträge, nur wenn dort jünger (' + JSON.stringify(w) + ')');

  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.slice(0, 2).join(' | '));
  await p.evaluate(async () => { const w = await navigator.storage.getDirectory(); for await (const [n] of w.entries()) await w.removeEntry(n, { recursive: true }); });
  await b.close();
  console.log(`Ein Arbeitsplatz: ${gruen} grün · ${rot.length} ROT`); for (const r of rot) console.log('  ROT: ' + r);
  process.exit(rot.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
