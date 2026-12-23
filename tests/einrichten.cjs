// Probe der Einrichtungs-Leiste (Klaus 02.12.2026). Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/einrichten.cjs.
// Gestellt: Spracherkennung des Browsers, Ordnerwahl, ein KI-Schlüssel im Speicher. Gegenprobe: GEGEN=1 nimmt das Vorab-Grün
// (Schlüssel/Spracherkennung) und das Zurückkommen des alten Backups heraus – dann müssen genau diese Wächter rot werden.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const gegen = process.env.GEGEN === '1';
  let quelle = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  if (gegen) quelle = quelle.replace("st: kiSchluesselDa() ? 'gruen' :", "st:").replace("st: spracheDa() ? 'gruen' : 'grau'", "st: 'rot'")
    .replace("zeig = sch.filter(x => x.pflicht && x.st === 'rot')", 'zeig = []');
  for (const [name, w, h] of [['handy', 360, 780], ['pc', 1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    if (gegen) await ctx.route('**/app.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: quelle }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co/, (r) => r.abort());
    await ctx.addInitScript(() => {
      class G { start() {} stop() {} abort() {} } window.SpeechRecognition = G; window.webkitSpeechRecognition = G;
      if (!window.showDirectoryPicker) window.showDirectoryPicker = async () => { throw new Error('gestellt'); };
      if (!sessionStorage.getItem('__einr')) { sessionStorage.setItem('__einr', '1'); localStorage.setItem('pa_ki_schluessel_v1', JSON.stringify({ claude: { gestellt: 1 } })); }
    });
    const p = await ctx.newPage(); const fehler = []; p.on('pageerror', (e) => fehler.push(e.message));
    const knoepfe = () => p.$$eval('#einrichten .einr-k', l => l.map(e => [e.dataset.id, e.dataset.stand]));
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('#einrichten .einr-k', { timeout: 15000 }).catch(() => {});
    let k = Object.fromEntries(await knoepfe());
    soll(k.backup === 'rot', `${name}: Backup rot ohne Backup (${k.backup})`);
    soll(k.kopie === 'rot', `${name}: Kopie rot ohne Kopie (${k.kopie})`);
    soll(k.ki === 'gruen', `${name}: KI-Schlüssel schon da → gleich grün (${k.ki})`);
    soll(k.sprache === 'gruen', `${name}: Spracherkennung da → gleich grün (${k.sprache})`);
    const vor = await p.$eval('#einrichten', e => e.getBoundingClientRect().bottom), such = await p.$eval('.suche', e => e.getBoundingClientRect().top);
    soll(vor <= such, `${name}: Leiste steht über dem Suchfeld`);
    soll(!(await p.$eval('#einrichten', e => /nicht nötig|antippen|lange/i.test(e.textContent))), `${name}: keine Erklärtexte`);
    // Lange drücken auf Kopie → grau
    const kb = await p.$('#einrichten .einr-k[data-id=kopie]'); await kb.scrollIntoViewIfNeeded(); const r = await kb.boundingBox();
    await p.mouse.move(r.x + 10, r.y + 10); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
    k = Object.fromEntries(await knoepfe());
    soll(k.kopie === 'grau', `${name}: lange gedrückt → Kopie grau (${k.kopie})`);
    soll(!(await p.$('#fensterort .fenster')), `${name}: langes Drücken öffnet kein Fenster`);
    // Backup lange drücken → bleibt rot (Pflicht)
    const be = await p.$('#einrichten .einr-k[data-id=backup]'); await be.scrollIntoViewIfNeeded(); const bb = await be.boundingBox();
    await p.mouse.move(bb.x + 10, bb.y + 10); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
    soll(Object.fromEntries(await knoepfe()).backup === 'rot', `${name}: Backup lässt sich nicht grau schalten`);
    soll(!(await p.$('#fensterort .fenster')), `${name}: langes Drücken auf Backup öffnet kein Fenster`);
    // Tipp führt zu den Einstellungen: Backup/Kopie → Tresor & Sicherung, Spracherkennung → ihr Fenster, KI → Einstellungen des Co-Piloten
    // P1/P11 (02.12.): Backup öffnet direkt „Backup erstellen“, Auto-Backup (früher Kopie) direkt „Kopie einrichten“
    soll(/Auto-Backup/.test(await p.$eval('#einrichten .einr-k[data-id=kopie]', e => e.textContent)), `${name}: Pille heißt „Auto-Backup“`);
    for (const [id, sel] of [['backup', '#fensterort [data-form=export]'], ['kopie', '#fensterort [data-form=kopie]'], ['sprache', '#fensterort #pa-sr']]) {
      await p.click(`#einrichten .einr-k[data-id=${id}]`);
      soll(!!(await p.waitForSelector(sel, { timeout: 3000 }).catch(() => null)), `${name}: Tipp auf ${id} führt zu den Einstellungen`);
      await p.click('#fensterort [data-a=zu]'); }
    await p.click('#einrichten .einr-k[data-id=ki]');
    soll(!!(await p.waitForSelector('#cp [data-c=t-einst][aria-pressed=true]', { timeout: 5000 }).catch(() => null)), `${name}: Tipp auf KI-Schlüssel öffnet die Einstellungen des Co-Piloten`);
    await p.evaluate(() => window.PACopilot && window.PACopilot.zu());
    // P11: „Nein, heute nicht“ → Backup für diese Sitzung grün
    await p.click('#einrichten .einr-k[data-id=backup]'); await p.click('#fensterort [data-backup-nein]');
    soll(!Object.fromEntries(await knoepfe()).backup, `${name}: „Nein, heute nicht“ – Backup-Pille für diese Sitzung weg`);
    await p.evaluate(() => sessionStorage.removeItem('pa_backup_nein'));
    // Backup gelungen (gestellt) → alles bereit → Leiste weg
    await p.evaluate(() => localStorage.setItem('private-akte-letzter-export', JSON.stringify({ ziel: 'X', ordner: 'Y', erstellt: new Date().toISOString(), dateien: 1 })));
    await p.reload(); await p.waitForSelector('.suche');
    soll(!!(await p.waitForSelector('#einrichten .einr-bereit', { timeout: 8000 }).catch(() => null)), `${name}: alles grün/grau → „Alles bereit“`);
    await p.waitForTimeout(2400);
    soll(!(await p.$('#einrichten .einr-k, #einrichten .einr-bereit')), `${name}: danach ist die Leiste weg`);
    await p.reload(); await p.waitForSelector('.suche'); await p.waitForTimeout(800);
    soll(!(await p.$('#einrichten .einr-k')), `${name}: bleibt nach Neustart weg`);
    // Backup älter als 30 Tage → nur Backup kommt rot zurück
    await p.evaluate(() => localStorage.setItem('private-akte-letzter-export', JSON.stringify({ ziel: 'X', ordner: 'Y', erstellt: new Date(Date.now() - 40 * 864e5).toISOString(), dateien: 1 })));
    await p.reload(); await p.waitForSelector('#einrichten .einr-k', { timeout: 8000 }).catch(() => {});
    k = await knoepfe();
    soll(k.length === 1 && k[0][0] === 'backup' && k[0][1] === 'rot', `${name}: altes Backup → nur Backup kommt rot zurück (${JSON.stringify(k)})`);
    // ⋯ › Einrichten holt die ganze Leiste zurück
    await p.evaluate(() => A.einrichten());
    soll((await knoepfe()).length >= 4, `${name}: ⋯ › Einrichten holt die Leiste zurück`);
    // P1: abgebrochenes Backup – Merker des Klons (familienakte-backup-laeuft-v1); nur ein Backup dieser App wird gemeldet
    await p.evaluate(() => localStorage.setItem('familienakte-backup-laeuft-v1', JSON.stringify({ ordner: 'Familienakte_Vollsicherung_x', seit: new Date().toISOString() })));
    await p.reload(); await p.waitForSelector('.suche'); await p.waitForTimeout(1600);
    soll(!/nicht fertig geworden/.test(await p.$eval('#toast', e => e.textContent)), `${name}: Backup der Familienakte wird hier nicht gemeldet`);
    await p.evaluate(() => localStorage.setItem('familienakte-backup-laeuft-v1', JSON.stringify({ ordner: 'Privatakte_Backup_2026-12-03_08-00', seit: new Date().toISOString() })));
    await p.reload(); await p.waitForSelector('.suche'); await p.waitForTimeout(1600);
    soll(/nicht fertig geworden/.test(await p.$eval('#toast', e => e.textContent)) && !(await p.evaluate(() => localStorage.getItem('familienakte-backup-laeuft-v1'))), `${name}: abgebrochenes Backup wird beim Start gemeldet, Merker weg`);
    soll(!fehler.length, `${name}: keine Fehler (${fehler.join(' | ')})`);
    await ctx.close();
  }
  await b.close();
  console.log(`${gruen} grün, ${rot.length} ROT`); for (const r of rot) console.log('  ROT', r);
  process.exit(rot.length ? 1 : 0);
})();
