// Pro-Tresor: ein unlesbares Inhaltsverzeichnis fällt auf den Stand davor zurück (Java, TresorBefund); die Akte sagt es, nie still (0.9.71). PaTresor gestellt, alles erfunden. Den Tresor selbst prüft TresorHeilenTest.java.
// Gegenproben: GEGEN=1 Antworten laufen nicht durch tresorMelden, 2 Gesehenes wird nicht gemerkt, 3 die Meldung liegt über Fenstern, 4 sie verschwindet erst ein Bild später (wie ein Fenster) → je rot.
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const BASIS = process.env.BASIS || 'http://localhost:8765/', GEGEN = process.env.GEGEN || ''; const lies = d => fs.readFileSync(path.join(__dirname, '..', d), 'utf8');
let gut = 0, schlecht = 0; const soll = (ok, t) => { ok ? gut++ : schlecht++; console.log(`${ok ? '✓' : '✗ ROT'} ${t}`); };
const ersetzt = (a, n) => { if (a === n) throw new Error('Gegenprobe greift nicht'); return n; };
const H = { schluessel:'eingang-private-akte|familienakte|v-6', fach:'eingang-private-akte', ordner:'Eingang-Private-Akte', schreiber:'familienakte', art:'abgeschnitten', revision:6, genommen:5 };
const E = { schluessel:'eingang-bookledgerpro|private-akte|v-3', fach:'eingang-bookledgerpro', ordner:'Eingang-BookLedgerPro', schreiber:'private-akte', art:'veraendert', revision:3, beiseite:true };
(async () => {
  const b = await chromium.launch(), fehler = [];
  for (const [w, h] of [[360, 740], [1280, 800]]) {
    const c = await b.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block', locale:'de-DE', deviceScaleFactor:process.env.PA_FOTOS ? 2 : 1 });
    if (GEGEN === '1') { const a = lies('app.js'), n = ersetzt(a, a.replace('r.then(x => tresorMelden(x, a[0]), ', 'r.then(x => x, ')); await c.route('**/app.js*', r => r.fulfill({ contentType:'text/javascript', body:n })); }
    if (GEGEN === '2') { const a = lies('app.js'), n = ersetzt(a, a.replace('localStorage.setItem(TRESOR_GESEHEN', 'void (0, String)(TRESOR_GESEHEN')); await c.route('**/app.js*', r => r.fulfill({ contentType:'text/javascript', body:n })); }
    if (GEGEN === '3') { const a = lies('app.css'), n = ersetzt(a, a.replace(/^body:has\(#fensterort:not\(:empty\)\) #tresor-befund.*$/m, '')); await c.route('**/app.css*', r => r.fulfill({ contentType:'text/css', body:n })); }
    if (GEGEN === '4') { const a = lies('app.js'), n = ersetzt(a, a.replace("if (!befund.liste.length) { if (m) m.remove(); return; }", "if (!befund.liste.length) { if (m) { m.style.display = 'none'; requestAnimationFrame(() => m.remove()); } return; }")); await c.route('**/app.js*', r => r.fulfill({ contentType:'text/javascript', body:n })); }
    // Der gestellte Tresor steht vor dem Start der Akte: was er meldet, kommt schon beim ersten stillen Nachsehen
    await c.addInitScript(({ H, E }) => { if (window !== top) return; const tun = window.__rufe = []; const hinweise = () => JSON.parse(localStorage.getItem('__hinweise') || 'null') || [H, E], mit = o => ({ ...o, tresorHinweise:hinweise() });
      const ruf = (n, f) => async a => { tun.push(n); return mit(f(a || {})); };
      window.Capacitor = { isNativePlatform:() => true, getPlatform:() => 'android', Plugins:{ PaTresor:{ zustand:ruf('zustand', () => ({ status:'offen', ort:'SD-Karte/Probe', kennung:'11223344' })), eingang:ruf('eingang', () => ({ items:[], uebernommen:[], beschaedigt:[], fachDa:true })),
        senden:ruf('senden', o => ({ entryId:'e', sha256:'0', size:1, stand:'weitergegeben' })), ohneEintrag:ruf('ohneEintrag', () => ({ items:[{ ordner:'Eingang-Private-Akte', eingang:true, verweis:'Uebergaben/brief-5/x.fpt', id:'x', groesse:2100, lesbar:true, quittiert:false }, { ordner:'Eingang-BookLedgerPro', eingang:false, verweis:'Uebergaben/pa-beleg-2/y.fpt', id:'y', groesse:900, lesbar:true, quittiert:false }] })) } } }; }, { H, E });
    const p = await c.newPage(); p.on('pageerror', e => fehler.push(e.message)); const auf = async () => { await p.goto(BASIS); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 }); };
    await auf(); const M = p.locator('#tresor-befund'); await M.waitFor({ timeout:5000 }).catch(() => {});
    soll(await M.isVisible(), `${w}: beim stillen Nachsehen nach dem Start steht die Meldung da`); if (!await M.isVisible()) { await c.close(); continue; }
    soll(/2 Listen waren nicht lesbar.*Stand davor/s.test(await M.innerText()), `${w}: ein Satz mit Zahl und was jetzt gilt`);
    const lage = await M.evaluate(e => { const r = e.getBoundingClientRect(), k = document.getElementById('kopf').getBoundingClientRect(); return { drin:r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, frei:r.top >= k.bottom }; }); soll(lage.drin && lage.frei, `${w}: ganz im Bild und unter dem Kopf`);
    soll(await M.evaluate(e => { const s = e.querySelector('.befund-satz').getBoundingClientRect(), x = e.querySelector('[data-a=befund-zu]').getBoundingClientRect(); return x.left >= s.right - 1 && x.top < s.bottom; }), `${w}: das × steht neben dem Satz, nicht in einer eigenen Zeile`);
    soll(!(await p.evaluate(() => __rufe)).includes('ohneEintrag'), `${w}: von selbst fragt die Akte den Tresor nicht nach`);
    if (process.env.PA_FOTOS) await p.screenshot({ path:path.join(__dirname, `../docs/vorschau/tresor-befund-0971/meldung-${w}.png`) });
    await M.locator('[data-a=befund-auf]').click(); const t = await M.innerText();
    soll(/„Eingang-Private-Akte“, geschrieben von der Familienakte, ist abgeschnitten/.test(t) && /„Eingang-BookLedgerPro“, geschrieben von der Privaten Akte, wurde nachträglich verändert oder ist beschädigt/.test(t) && /Gelöscht wurde nichts/.test(t), `${w}: aufgeklappt steht, welche Liste, von wem und warum`);
    await M.locator('[data-a=befund-suchen]').click(); await p.waitForSelector('[data-befund-ohne]'); const o = await p.locator('[data-befund-ohne]').innerText();
    soll(/2 Dateien liegen im Tresor/.test(o) && /brief-5/.test(o) && /in der anderen App noch einmal/.test(o) && /gibst du hier noch einmal weiter/.test(o), `${w}: Dateien ohne Eintrag werden genannt, mit dem Weg`);
    soll(!await M.locator('button').evaluateAll(l => l.some(x => /eintragen|löschen|reparieren/i.test(x.textContent))), `${w}: kein Knopf zum Eintragen oder Löschen`);
    if (process.env.PA_FOTOS) await p.screenshot({ path:path.join(__dirname, `../docs/vorschau/tresor-befund-0971/offen-${w}.png`) });
    await p.evaluate(() => fenster('<p>Fenster der Probe</p>')); soll(!await M.isVisible(), `${w}: liegt nie über einem offenen Fenster`); await p.evaluate(() => zu()); soll(await M.isVisible(), `${w}: danach steht sie wieder da`);
    await p.evaluate(() => paTresor().eingang({})); soll(await M.locator('[data-befund]').count() === 2, `${w}: derselbe Hinweis in jeder Antwort steht nur einmal da`);
    await M.locator('[data-a=befund-zu]').click(); await p.evaluate(() => paTresor().eingang({})); soll(await M.count() === 0, `${w}: geschlossen kommt sie in dieser Sitzung nicht wieder`);
    // Schließen und im selben Augenblick ein neuer Hinweis (Fund Private Brain am Vorbild, 26.12.2026): er muss zu sehen sein und darf nicht als gesehen gelten
    const sofort = await p.evaluate(h => { const melde = x => tresorMelden({ tresorHinweise:[x] }, {}); melde({ ...h, schluessel:'sofort-1' }); document.querySelector('#tresor-befund [data-a=befund-zu]').click(); melde({ ...h, schluessel:'sofort-2', schreiber:'datei-organizer' });
      const m = document.getElementById('tresor-befund'); return { da:!!m && m.getClientRects().length > 0 && /Datei-Organizer/.test(m.textContent), gemerkt:befundGesehen().includes('sofort-2') }; }, H); soll(sofort.da && !sofort.gemerkt, `${w}: schließen und sofort neu gemeldet: der neue Hinweis steht da und gilt nicht als gesehen`);
    if (sofort.da) await M.locator('[data-a=befund-zu]').click(); // steht sie nicht da, ist das oben schon rot
    await auf(); await p.waitForTimeout(900); soll(await M.count() === 0, `${w}: neuer Start: derselbe Stand meldet sich je Gerät nur einmal`);
    await p.evaluate(() => fSicherung()); const zeile = p.locator('[data-pro-befund]'); await zeile.waitFor({ timeout:5000 }).catch(() => {}); soll(await zeile.count() === 1 && /Bitte Familienakte aktualisieren, öffnen und dort einmal etwas weitergeben/.test(await zeile.innerText()), `${w}: solange er gilt, steht bei „Pro-Tresor“ eine ruhige Zeile, welche App ihn neu schreibt (nicht für das Eigene)`);
    if (process.env.PA_FOTOS) { await zeile.scrollIntoViewIfNeeded(); await p.screenshot({ path:path.join(__dirname, `../docs/vorschau/tresor-befund-0971/zeile-${w}.png`) }); } await p.evaluate(() => zu());
    await p.evaluate(h => localStorage.setItem('__hinweise', JSON.stringify([h])), { ...H, schluessel:'eingang-private-akte|familienakte|v-8' }); await auf(); await M.waitFor({ timeout:5000 }).catch(() => {}); soll(/Eine Liste von der Familienakte war nicht lesbar/.test(await M.innerText().catch(() => '')), `${w}: ein neuer unlesbarer Stand meldet sich wieder`);
    await p.evaluate(h => { localStorage.setItem('__hinweise', '[]'); }, 0); await auf(); await p.waitForTimeout(700); soll(await M.count() === 0, `${w}: ohne Hinweis keine Meldung`); await p.evaluate(() => fSicherung()); soll(await p.locator('#pro-tresor').count() === 1 && await p.locator('[data-pro-befund]').count() === 0, `${w}: hat die andere App neu geschrieben, ist auch die Zeile weg`); await p.evaluate(() => zu());
    // Auch der Weg der Steuermappe (tresor.js) geht durch dieselbe Stelle
    soll(await p.evaluate(h => { localStorage.setItem('__hinweise', JSON.stringify([h])); return window.PATresor().senden({ ziel:'bookledgerpro' }).then(r => r.stand === 'weitergegeben' && !!document.getElementById('tresor-befund')); }, { ...H, schluessel:'neu' }), `${w}: auch beim Weitergeben, die Antwort bleibt unverändert`);
    const satz = await p.evaluate(async () => { const P = window.Capacitor.Plugins.PaTresor, alt = P.senden, aus = {}; for (const k of ['TRESOR_FACH_SCHLUESSEL_FEHLT', 'TRESOR_FACH_SCHLUESSEL_ANDERS', 'TRESOR_ANDERER']) { P.senden = async () => { throw Object.assign(new Error('Nicht weitergegeben.'), { code:k }); }; try { await window.PATresor().senden({}); } catch (e) { aus[k] = [e.message, e.code]; } } P.senden = alt; return aus; });
    soll(/fehlt die Schlüsseldatei.*nichts geschrieben.*Kopie des Tresors/.test(satz.TRESOR_FACH_SCHLUESSEL_FEHLT[0]) && /ausgetauscht.*neu öffnen/.test(satz.TRESOR_FACH_SCHLUESSEL_ANDERS[0]) && satz.TRESOR_FACH_SCHLUESSEL_FEHLT[1] === 'TRESOR_FACH_SCHLUESSEL_FEHLT' && satz.TRESOR_ANDERER[0] === 'Nicht weitergegeben.', `${w}: fehlende oder ausgetauschte Schlüsseldatei: ein Satz, was zu tun ist`);
    await c.close();
  }
  soll(!fehler.length, 'keine Fehler auf der Seite' + (fehler.length ? ': ' + fehler.join(' | ') : ''));
  await b.close(); console.log(`Tresor-Hinweise: ${gut} grün, ${schlecht} rot`); process.exit(schlecht ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
