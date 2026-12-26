// Probe „hartes Ende kurz nach dem Trennen“ (0.9.71, Fund im Datei-Organizer 26.12.2026; Klon @ 0.4.62): der Datei-Organizer läuft im Rahmen der Akte, trennt einen Scan mit 5 erfundenen Briefen, und die App endet hart
// (Android beendet sie, Strom weg): ab diesem Augenblick schreibt nichts mehr, weder die Akte noch der Rahmen. Der Ordner ist in Node nachgestellt, der Speicher der des Rahmens (PrivateAkteOrganizer1, pa_do-…).
//   A Ende genau, wenn der Scan als erledigt gemerkt wird   B Ende nach dem zweiten Brief – danach stehen alle 5 in der Liste und liegen als Datei da, der Scan ist unberührt, nichts doppelt
//   C „Akte leeren“ mit der Liste des Organizers: die getrennten Briefe gelten als mit Absicht weg (keine Meldung „getrennte Briefe aus …“), der Scan lässt sich noch einmal trennen
// GEGEN=1 Stand in 0.9.70 (Schalter `__ohneSichernAlt` des Klons: erst erledigt, dann die Liste), 2 „Akte leeren“ wie in 0.9.70 → rot. Server wie sonst (BASIS).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const BASIS = process.env.BASIS || 'http://localhost:8765/', GEGEN = process.env.GEGEN || '', KLON = path.join(__dirname, '../klone/datei-organizer');
let gruen = 0; const rot = [], soll = (was, ok, mehr = '') => { ok ? gruen++ : rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${ok || mehr === '' ? '' : ` – ${(typeof mehr === 'string' ? mehr : JSON.stringify(mehr)).slice(0, 600)}`}`); };
const pdfsIn = d => fs.readdirSync(d, { withFileTypes:true }).flatMap(e => e.isDirectory() ? pdfsIn(path.join(d, e.name)) : /\.pdf$/i.test(e.name) ? [path.join(d, e.name)] : []);
async function scanBauen() { const lib = {}; new Function('exports', 'module', 'define', fs.readFileSync(path.join(KLON, 'src/public/vendor/pdf-lib/pdf-lib.min.js'), 'utf8'))(lib, { exports:lib }, undefined);
  const s = []; for (const f of pdfsIn(path.join(KLON, 'testdaten/Eingang')).sort()) { try { const d = await lib.PDFDocument.load(fs.readFileSync(f)); if (d.getPageCount() === 1) s.push(d); } catch { /* nicht lesbar: egal */ } }
  const aus = await lib.PDFDocument.create(); for (let i = 0; i < 6; i++) { const [x] = await aus.copyPages(s[(i * 5) % s.length], [0]); aus.addPage(x); } return Buffer.from(await aus.save({ useObjectStreams:false })); }
/** Ordner auf dem Gerät, wie ihn das Plugin FamilyFolders zeigt. Nach dem harten Ende schreibt er nichts mehr. */
function geraet(ordner) { const g = { ordner, wahl:[], offen:{}, nr:0, tot:false }, F = code => { throw Object.assign(new Error(code), { code }); };
  g.rufen = async (op, a = {}) => { const w = g.ordner[a.token]; if (g.tot && ['beginn', 'anhaengen', 'fertig', 'entfernen'].includes(op)) return new Promise(() => {});
    switch (op) {
      case 'waehlen': { const n = g.wahl.shift(); return { token:n, name:n, id:`id-${n}` }; }
      case 'gemerkt': return { ordner:Object.keys(g.ordner).map(n => ({ id:`id-${n}`, name:n, da:true })) };
      case 'wieder': return { token:a.id.slice(3), name:a.id.slice(3) };
      case 'liste': { const v = a.pfad ? `${a.pfad}/` : '', m = new Map(); for (const [n, b] of Object.entries(w)) if (n.startsWith(v)) { const [k, ...r] = n.slice(v.length).split('/'); m.set(k, r.length ? { name:k, art:'ordner', groesse:0 } : { name:k, art:'datei', groesse:b.length, geaendert:1765000000000 }); } return { eintraege:[...m.values()] }; }
      case 'lesen': { const b = w?.[a.pfad]; if (!b) F('DO_NICHT_GEFUNDEN'); return { data:b.subarray(a.offset, a.offset + a.laenge).toString('base64') }; }
      case 'arbeitsordner': return { pfad:'Datei-Organizer-Arbeit', neu:true, ort:'tresor' };
      case 'beginn': { const id = `w${++g.nr}`; if (a.pfad.startsWith('_Organizer-Arbeit/') && w[a.pfad]) F('TRESOR_DATEI_DA'); g.offen[id] = { a, t:[] }; return { id }; }
      case 'anhaengen': g.offen[a.id].t.push(Buffer.from(a.data, 'base64')); return { size:0 };
      case 'fertig': { const x = g.offen[a.id], b = Buffer.concat(x.t); g.ordner[x.a.token][x.a.pfad] = b; return { size:b.length, sha256:'' }; }
      case 'entfernen': delete w[a.pfad]; return { ok:true };
    } F('DO_UNBEKANNT'); }; return g; }
(async () => {
  const scan = await scanBauen(), b = await chromium.launch(), fehler = [];
  const app = async g => { const c = await b.newContext({ viewport:{ width:1280, height:900 }, serviceWorkers:'block', locale:'de-DE' }); await c.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
    if (GEGEN === '2') { const js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), t = js.split('await organizerBriefeWeg();'); if (t.length !== 2) throw new Error('Gegenprobe greift nicht'); await c.route('**/app.js*', r => /\/klone\//.test(r.request().url()) ? r.fallback() : r.fulfill({ contentType:'text/javascript', body:t.join('') })); }
    await c.exposeBinding('__ff', async (_q, op, a) => { try { return await g.rufen(op, a); } catch (e) { throw Object.assign(new Error(e.code || e.message), { code:e.code }); } });
    await c.addInitScript(g1 => { if (g1) globalThis.__ohneSichernAlt = true;
      if (window !== window.top) { const r = op => a => window.__ff(op, a || {}); window.Capacitor = { isNativePlatform:() => true, getPlatform:() => 'android', Plugins:{ FamilyFolders:{ ordnerWaehlen:r('waehlen'), gemerkt:r('gemerkt'), wiederOeffnen:r('wieder'), ordnerListe:r('liste'), dateiLesen:r('lesen'), arbeitsordner:r('arbeitsordner'), dateiBeginn:r('beginn'), dateiAnhaengen:r('anhaengen'), dateiFertig:r('fertig'), arbeitEntfernen:r('entfernen') } } }; }
      // hartes Ende: ab __tot kommt in keinem Fenster mehr etwas in einen Speicher
      const oben = window.top, setz = Storage.prototype.setItem, weg = Storage.prototype.removeItem, put = IDBObjectStore.prototype.put, del = IDBObjectStore.prototype.delete; if (window === oben) window.__tot = false; const tot = () => { if (oben.__tot) throw new Error('App beendet'); };
      Storage.prototype.setItem = function (n, v) { if (oben.__tot) return; setz.call(this, n, v); if (oben.__wann && oben.__wann(String(n), v)) oben.__tot = true; }; Storage.prototype.removeItem = function (n) { if (!oben.__tot) weg.call(this, n); };
      IDBObjectStore.prototype.put = function (...a) { tot(); return put.apply(this, a); }; IDBObjectStore.prototype.delete = function (...a) { tot(); return del.apply(this, a); }; }, GEGEN === '1');
    const p = await c.newPage(); p.setDefaultTimeout(30000); p.on('dialog', d => void d.accept()); p.on('pageerror', e => { if (!/App beendet/.test(e.message)) fehler.push(e.message); }); return { c, p }; };
  const start = async p => { await p.goto(BASIS); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1'); };
  const organizer = async p => { await p.evaluate(() => fRahmen('organizer')); let f = null; for (let i = 0; i < 120 && !f; i++) { f = p.frames().find(x => x !== p.mainFrame() && /datei-organizer/.test(x.url())); if (!f) await p.waitForTimeout(250); } await f.waitForSelector('[data-ablage], [data-nachtlauf]', { timeout:30000, state:'attached' }); return f; };
  const liste = p => p.evaluate(() => new Promise(ok => { const r = indexedDB.open('PrivateAkteOrganizer1', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onerror = () => ok([]); r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get('zustand'); q.onsuccess = () => { r.result.close(); ok((q.result?.dateien || []).map(d => d.pfad)); }; q.onerror = () => ok([]); }; }));
  const warte = async (f, ms = 20000) => { for (const ab = Date.now(); Date.now() - ab < ms;) { if (await f()) return true; await new Promise(ok => setTimeout(ok, 200)); } return false; };
  const BRIEF = / – Brief \d+ von 5\.pdf$/, briefe = async p => (await liste(p)).filter(n => BRIEF.test(n)).length, dateien = g => Object.keys(g.ordner.Scans).filter(n => /^_Organizer-Arbeit\//.test(n) && BRIEF.test(n)).length;
  const trennen = async (p, g) => { const f = await organizer(p); g.wahl.push('Scans'); await f.locator('[data-ablage]').click(); await f.locator('[data-nachtlauf-starten]').first().click(); return f; };
  const FERTIG = "return n === 'pa_do-motor-v1' && (JSON.parse(v)?.erledigt || []).length > 0", ZWEITER = "return n === 'pa_do-stapel-briefe-v1' && Object.values(JSON.parse(v))[0]?.length === 2";
  for (const [was, wann] of [['A Scan gerade fertig', FERTIG], ['B nach dem zweiten Brief', ZWEITER]]) { const g = geraet({ Scans:{ 'Scan_007.pdf':scan } }), { c, p } = await app(g); try {
    await start(p); await p.evaluate(w => { window.__wann = new Function('n', 'v', w); }, wann); await trennen(p, g); await p.waitForFunction(() => window.__tot, null, { timeout:90000 }); const beim = dateien(g);
    g.tot = true; await p.goto('about:blank'); g.tot = false; await start(p); const f = await organizer(p);
    await p.waitForTimeout(1500); if (!await f.locator('[data-nachtlauf="laeuft"], [data-nachtlauf="fertig"]').count()) await f.locator('[data-nachtlauf-starten]:visible').first().click({ timeout:4000 }).catch(() => {});
    await warte(async () => await briefe(p) === 5, 45000); await p.waitForTimeout(1000); const l = await liste(p);
    soll(`${was}: Ende bei ${beim} gespeicherten Briefen, danach alle 5 in der Liste und als Datei`, l.filter(n => BRIEF.test(n)).length === 5 && dateien(g) === 5, { l, dateien:Object.keys(g.ordner.Scans) });
    soll(`${was}: nichts doppelt, der Scan ist unberührt`, new Set(l).size === l.length && !l.some(n => /_\d+\.pdf$|\(2\)/.test(n)) && g.ordner.Scans['Scan_007.pdf'].equals(scan), l);
  } catch (e) { soll(`${was}: abgebrochen`, false, String(e.message).split('\n')[0]); } finally { await c.close(); } }
  { const g = geraet({ Scans:{ 'Scan_007.pdf':scan } }), { c, p } = await app(g); try {
    await start(p); await trennen(p, g); if (!await warte(async () => await briefe(p) === 5, 60000)) throw new Error('Ausgangslage: nicht getrennt'); await p.waitForTimeout(1500); await p.evaluate(() => rahmenZu()); await p.waitForTimeout(2500);
    await p.evaluate(() => { fLeeren(); const f = document.querySelector('form[data-form=leeren]'); for (const n of ['akte', 'kalender', 'wfpdf']) f[n].checked = false; f.wort.value = 'leeren'; f.requestSubmit(); }); await warte(async () => !(await liste(p)).length); await p.waitForTimeout(800);
    await start(p); let f = await organizer(p); await (await f.$('[data-dateien-eingabe]')).setInputFiles([{ name:'Neu.txt', mimeType:'text/plain', buffer:Buffer.from('Erfundene neue Notiz') }]); await warte(async () => (await liste(p)).includes('Neu.txt')); await p.waitForTimeout(1500); await start(p); f = await organizer(p); await p.waitForTimeout(3000);
    soll('C geleert: die Briefe von vorher werden nicht als verloren gemeldet und sind weggeräumt', !await f.locator('[data-verwaist]').count() && dateien(g) === 0, { zeile:await f.locator('[data-verwaist]').innerText().catch(() => ''), dateien:dateien(g) });
    g.wahl.push('Scans'); await f.locator('[data-ablage]').click(); await f.locator('[data-nachtlauf-starten]').first().click().catch(() => {}); await warte(async () => await briefe(p) === 5, 45000); soll('C derselbe Scan lässt sich danach noch einmal trennen', await briefe(p) === 5, await liste(p));
  } catch (e) { soll('C abgebrochen', false, String(e.message).split('\n')[0]); } finally { await c.close(); } }
  soll('keine Seitenfehler', !fehler.length, fehler.join(' | ')); console.log(`Hartes Ende: ${gruen} grün · ${rot.length} ROT`); await b.close(); process.exit(rot.length ? 1 : 0);
})().catch(e => { console.log(`🔴 abgebrochen – ${e.message}`); process.exit(2); });
