// Probe 0.9.39 (Klaus 07.12.2026, Bilder Private Akte 0.9.38; Brief Familienakte BRIEF_SITZUNG_2026-12-08_EINGANG-UEBERNOMMEN-FEHLER.md, Teil 2):
// P4 Notfallblatt heißt nach dem heutigen Datum, nicht nach dem gewählten Ordner · P5 ein Ordner, der selbst ein Backup ist, wird als Speicher
// abgewiesen (Sicherung und Einzel-Backup) · P7 offenes ⓘ in „Tresor & Sicherung“ bricht die Karte nicht · P8 „nicht erreichbar“ aus einer älteren
// Fassung ist ein Hinweis, nicht rot · P9 „Anderen Speicher wählen“ wechselt nur den Ort (kein neues Passwort, gleicher Schlüssel).
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/sicherung-0939.cjs.
// Gegenproben: GEGEN=1 alter Blatt-Name · GEGEN=2 Backup-Ordner nicht erkannt · GEGEN=3 ⓘ in der Beschriftung · GEGEN=4 ohne Nachtrag „nicht erreichbar“
// · GEGEN=5 „Anderen Speicher wählen“ wie 0.9.38 · GEGEN=6 ohne backupOrdnerSetzen (0.9.40: Sicherung in „Familienakte_Backup“) → je rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
const lies = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const ersetze = (t, a, b) => { if (!t.includes(a)) throw new Error('Gegenprobe greift nicht: ' + a.slice(0, 60)); return t.split(a).join(b); };
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 760, height: 900 } });
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|googleapis|microsoftonline/, r => r.abort());
  let js = lies('app.js'), tr = lies('tresor.js'), css = lies('app.css');
  if (GEGEN === '1') js = ersetze(js, 'sich.blattName || `Notfallblatt_${sich.ordner}.txt`', '`Notfallblatt_${sich.ordner}.txt`');
  if (GEGEN === '2') tr = ersetze(tr, '/^(privatakte_backup_.+|familienakte_vollsicherung_.+|familienakte_backup)$/i', '/^$/');
  if (GEGEN === '3') { js = js.replace(/<dt>Hierhin wird gesichert<\/dt><dd><span data-sich-dort>(\$\{[^}]+\})<\/span>(\$\{infoI\([^]*?'kopie'\)\})<\/dd>/, (_, n, i) => `<dt>Hierhin wird gesichert${i}</dt><dd data-sich-dort>${n}</dd>`);
    if (!js.includes('<dt>Hierhin wird gesichert${infoI')) throw new Error('Gegenprobe 3 greift nicht'); css = ersetze(css, 'grid-template-columns:max-content minmax(0,1fr);', 'grid-template-columns:auto 1fr;'); }
  if (GEGEN === '4') tr = ersetze(tr, '/nicht erreichbar/i.test(', '/^$/.test(');
  if (GEGEN === '6') tr = tr.replace(/,(\w+)="Private-Akte-Backup";\w+\(\1\);/, (m, n) => `,${n}="Private-Akte-Backup";`);
  if (GEGEN === '6' && /"Private-Akte-Backup";\w+\(\w+\);/.test(tr)) throw new Error('Gegenprobe 6 greift nicht');
  if (GEGEN === '5') js = ersetze(js, "if (!(sich.kopie && sich.kopie.schluessel && T().kopie.umziehen)) { fKopie(true); return; }", 'fKopie(true); return;');
  await ctx.route('**/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: js }));
  await ctx.route('**/tresor.js*', r => r.fulfill({ contentType: 'text/javascript', body: tr }));
  await ctx.route('**/app.css*', r => r.fulfill({ contentType: 'text/css', body: css }));
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  // Ordnerwahl gestellt: Ordner im Dateispeicher des Browsers, der Reihe nach
  await p.evaluate(async () => { const wurzel = await navigator.storage.getDirectory(); window.__wahl = [];
    window.__ordner = async n => wurzel.getDirectoryHandle(n, { create: true });
    window.showDirectoryPicker = async () => { const n = window.__wahl.shift(); if (!n) throw new DOMException('Abgebrochen', 'AbortError'); return window.__ordner(n); };
    window.__inhalt = async n => { const o = await window.__ordner(n), out = []; for await (const e of o.values()) out.push(e.name); return out.sort(); }; });
  const heute = await p.evaluate(() => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; });
  const kopieEinrichten = async (wahl, antwort) => {
    await p.evaluate(async w => { window.__wahl = w; await kopieLaden(); fSicherung(); }, wahl);
    await p.click('#fensterort [data-sich-waehlen]');
    await p.fill('#fensterort input[name=p1]', 'Probe-Passwort-123'); await p.fill('#fensterort input[name=p2]', 'Probe-Passwort-123');
    await p.click('#fensterort form[data-form=kopie] button[type=submit]');
    if (antwort) { const f = await p.waitForSelector('#fensterort .frage-box', { timeout: 8000 }).catch(() => null); const t = f ? await f.innerText() : ''; if (f) await p.click(`#fensterort .frage-box [data-${antwort}]`); return t; }
    return '';
  };

  // P5 + P4: zuerst den alten Backup-Ordner wählen → Einwand; dann den Speicher. Das Notfallblatt trägt das heutige Datum.
  await p.evaluate(async () => { await window.__ordner('Privatakte_Backup_2026-12-03_10-59-09'); });
  const frage = await kopieEinrichten(['Privatakte_Backup_2026-12-03_10-59-09', 'Alt_2026-12-03'], 'nein');
  soll(/selbst ein Backup/.test(frage), `alter Backup-Ordner wird als Speicher abgewiesen („${frage.replace(/\s+/g, ' ')}“)`);
  await p.waitForFunction(() => /eingerichtet/.test(document.querySelector('#fensterort h2')?.textContent || ''), null, { timeout: 20000 }).catch(() => {});
  const nachher = await p.evaluate(() => window.__inhalt('Privatakte_Backup_2026-12-03_10-59-09'));
  soll(nachher.length === 0, `im alten Backup-Ordner entsteht nichts (${nachher.join(', ')})`);
  const k1 = await p.evaluate(async () => { let blatt = ''; window.geben = async (_, n) => { blatt = n; };
    document.querySelector('#fensterort [data-a=sich-blatt]')?.click(); await new Promise(r => setTimeout(r, 100)); return { name: sich.ordner, blatt }; });
  soll(k1.name === 'Alt_2026-12-03', `Sicherung auf dem zweiten gewählten Speicher (${k1.name})`);
  soll(k1.blatt.includes(heute) && !k1.blatt.includes('2026-12-03_') && !k1.blatt.includes('Alt_2026-12-03'), `Notfallblatt heißt nach heute, nicht nach dem Ordner (${k1.blatt})`);
  // P5 beim Einzel-Backup: dieselbe Frage
  await p.evaluate(() => { zu(); window.__wahl = ['Privatakte_Backup_2026-12-03_10-59-09']; fExport(); });
  await p.fill('#fensterort input[name=p1]', 'Probe-Passwort-123'); await p.fill('#fensterort input[name=p2]', 'Probe-Passwort-123');
  await p.click('#fensterort form[data-form=export] button[type=submit]');
  const f2 = await p.waitForSelector('#fensterort .frage-box', { timeout: 8000 }).catch(() => null);
  soll(!!f2 && /selbst ein Backup/.test(await f2.innerText()), 'Einzel-Backup weist den alten Backup-Ordner ebenso ab');
  if (f2) await p.click('#fensterort .frage-box [data-ja]');
  await p.waitForTimeout(800);
  const nachher2 = await p.evaluate(() => window.__inhalt('Privatakte_Backup_2026-12-03_10-59-09'));
  soll(nachher2.length === 0, `„Abbrechen“: nichts im alten Backup-Ordner (${nachher2.join(', ')})`);
  const einw = await p.evaluate(async () => { const s = window.PrivateAkteTresor.sicherung, o = window.__ordner;
    return [await s.speicherEinwand(await o('Familienakte_Vollsicherung_2026-12-03T10-00-00Z')), await s.speicherEinwand(await o('Private-Akte_Vollsicherung_2026-12-25_10-00')), await s.speicherEinwand(await o('Private-Akte-Backup')), await s.speicherEinwand(await o('USB-Stick'))]; });
  soll(JSON.stringify(einw) === JSON.stringify(['backup', 'backup', null, null]), `Vollsicherung abgewiesen, „Private-Akte-Backup“ und ein Stick nicht (${einw})`);

  // P9: „Anderen Speicher wählen“ – kein Passwort, gleicher Kopf und Schlüssel, Sicherung am neuen Ort
  await p.evaluate(async () => { zu(); await kopieLaden(); fSicherung(); window.__wahl = ['SSD']; });
  const vorher = await p.evaluate(() => new Promise(ok => { const q = indexedDB.open('FamilienakteLaufwerk1'); q.onerror = () => ok(null); q.onsuccess = () => { try { const g = q.result.transaction('handles').objectStore('handles').get('zweiter-ort-einstellung'); g.onsuccess = () => ok(g.result ? JSON.stringify([g.result.kopf, g.result.schluessel, g.result.kennung]) : null); g.onerror = () => ok(null); } catch { ok(null); } }; }));
  await p.click('#fensterort [data-kopie-anderer]');
  await p.waitForTimeout(400);
  const formDa = await p.locator('#fensterort form[data-form=kopie]').count();
  soll(formDa === 0, '„Anderen Speicher wählen“ fragt kein neues Passwort');
  if (formDa) { await p.fill('#fensterort input[name=p1]', 'Neues-Passwort-4567'); await p.fill('#fensterort input[name=p2]', 'Neues-Passwort-4567'); await p.click('#fensterort form[data-form=kopie] button[type=submit]'); }
  await p.waitForFunction(() => (document.querySelector('#fensterort [data-sich-dort]')?.textContent || '').includes('SSD') || /eingerichtet/.test(document.querySelector('#fensterort h2')?.textContent || ''), null, { timeout: 20000 }).catch(() => {});
  const dort = await p.evaluate(() => document.querySelector('#fensterort [data-sich-dort]')?.textContent || document.querySelector('#fensterort h2')?.textContent);
  soll(/SSD/.test(dort || ''), `Sicherung jetzt auf dem neuen Speicher (${dort})`);
  soll(await p.locator('#notfall').count() === 0, 'kein neues Notfallblatt');
  const danach = await p.evaluate(() => new Promise(ok => { const q = indexedDB.open('FamilienakteLaufwerk1'); q.onerror = () => ok(null); q.onsuccess = () => { try { const g = q.result.transaction('handles').objectStore('handles').get('zweiter-ort-einstellung'); g.onsuccess = () => ok(g.result ? { s: JSON.stringify([g.result.kopf, g.result.schluessel, g.result.kennung]), v: g.result.verschluesselt, name: g.result.name } : null); g.onerror = () => ok(null); } catch { ok(null); } }; }));
  soll(!!vorher && !!danach && danach.s === vorher && danach.v === true && danach.name === 'SSD', `Kopf, Schlüssel und Kennung bleiben, verschlüsselt (${danach && danach.name}, gleich=${danach && danach.s === vorher})`);
  const ssdIn = name => p.evaluate(async (name) => { const o = await window.__ordner('SSD'); try { const f = await o.getDirectoryHandle(name); const n = []; for await (const e of f.values()) n.push(e.name); return n; } catch { return null; } }, name);
  const ssd = await ssdIn('Private-Akte-Backup') || [];
  soll(ssd.some(n => /^Private-Akte_Vollsicherung_.*_verschluesselt/.test(n)), `verschlüsselte Sicherung liegt auf dem neuen Speicher in „Private-Akte-Backup“ (${ssd.join(', ')})`);
  soll(await ssdIn('Familienakte_Backup') === null, 'kein Ordner „Familienakte_Backup“ auf dem Speicher (0.9.40)');

  // P7: offenes ⓘ bricht die Karte nicht (Werte bleiben lesbar, Knöpfe im Fenster)
  for (const breite of [760, 1200, 400]) {
    await p.setViewportSize({ width: breite, height: 900 });
    await p.evaluate(async () => { zu(); await kopieLaden(); fSicherung(); document.querySelector('#fensterort details[data-info=kopie]').open = true; });
    await p.waitForTimeout(150);
    const m = await p.evaluate(() => { const k = document.querySelector('[data-sich-karte]'), dds = [...k.querySelectorAll('.sich-orte dd')].map(d => d.getBoundingClientRect().width), bs = [...k.querySelectorAll('button')].map(b => b.getBoundingClientRect().right), f = document.querySelector('#fensterort .fenster').getBoundingClientRect();
      return { dd: Math.min(...dds), ueber: k.scrollWidth - k.clientWidth, knopf: Math.max(...bs), rand: Math.min(f.right, innerWidth) }; });
    soll(m.dd >= 120 && m.ueber <= 1 && m.knopf <= m.rand + 1, `${breite} px, ⓘ offen: Werte ${Math.round(m.dd)} px breit, nichts läuft hinaus (über ${m.ueber}, Knopf ${Math.round(m.knopf)}/${Math.round(m.rand)})`);
  }
  await p.setViewportSize({ width: 760, height: 900 });

  // P8: „nicht erreichbar“ aus einer älteren Fassung (ohne Marke) ist ein ruhiger Hinweis, keine rote Meldung
  await p.evaluate(async () => { zu(); const k = window.PrivateAkteTresor.kopie, z = new Date().toISOString(), g = new Date(Date.now() - 2 * 864e5).toISOString();
    k.lesen = async () => ({ name: 'Private-Akte-Kopie', letzte: k.__l = { ok: false, zeit: z, ordner: '', fingerabdruck: 'f', grund: '„Private-Akte-Kopie“ ist gerade nicht erreichbar (Stick, SD-Karte oder Netz nicht da, oder die Freigabe fehlt). Die Sicherung auf dem Gerät läuft trotzdem.' },
      letzteGelungen: { ok: true, zeit: g, ordner: 'x', fingerabdruck: 'f' }, geraet: null, angelegt: g });
    k.sichern = async () => ({ zweit: { ok: false, entfernt: 0, grund: k.__l.grund }, geraet: { ok: true, entfernt: 0 } });
    sichernZeigen(true).catch(() => {}); await new Promise(r => setTimeout(r, 600)); await kopieLaden(); fSicherung(); });
  const a8 = await p.evaluate(() => ({ stufe: document.querySelector('[data-sich-karte]')?.dataset.stufe, satz: document.querySelector('[data-sich-ampel]')?.textContent, meldung: !!document.querySelector('#kopie-meldung'), pille: einrSchritte().find(e => e.id === 'kopie').st }));
  soll(a8.stufe === 'hinweis' && !a8.meldung && a8.pille !== 'rot', `älteres „nicht erreichbar“ = Hinweis, keine rote Meldung (${a8.stufe}: ${a8.satz}; Meldung ${a8.meldung}, Pille ${a8.pille})`);

  soll(fehler.length === 0, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün, ${rot.length} rot${GEGEN ? ` (Gegenprobe ${GEGEN})` : ''}`); for (const r of rot) console.log('ROT: ' + r);
  process.exit(rot.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
