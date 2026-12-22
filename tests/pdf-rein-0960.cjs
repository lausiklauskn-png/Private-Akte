// Probe 0.9.60 „weg ist weg“: Was eine PDF-Seite oder Notiz enthielt, die entfernt wurde, darf in der neuen Datei nicht mehr lesbar sein.
// Alle Dokumente erfunden. Gesucht wird in der ganzen Datei und in jedem entpackten Datenstrom (Klartext, Hex, UTF-16), dazu 64 Bytes des Bildes.
//   python3 -m http.server 8765   (im Repo), dann: node tests/pdf-rein-0960.cjs        BASIS=http://127.0.0.1:<port>/ für einen anderen Stand
//   GEGEN=1 Baustein räumt nicht auf (Stand 0.9.59) → rot · GEGEN=2 Weiche der Rahmen fehlt → Rahmen rot · GEGEN=3 Fehler wird verschwiegen → rot
//   🟡 = bekannte Grenze von pro-pdf-rein.js Fassung 1 (HS5 22.12.2026): Verweist eine behaltene Seite auf eine entfallene, bleibt die entfallene
//   erreichbar und steht weiter in der Datei. Gemessen wird sie trotzdem; ist sie dicht (Fassung 2), wird die Probe rot, bis GRENZE auf false steht.
const { chromium } = require('playwright'); const zlib = require('zlib'), path = require('path'), esbuild = require('esbuild');
const BASIS = process.env.BASIS || 'http://127.0.0.1:8765/', GEGEN = process.env.GEGEN || '', FOTOS = process.env.PA_FOTOS && path.join(__dirname, '../docs/vorschau/pdf-rein-0960'), KLON = path.join(__dirname, '../klone/familienakte/stapel-werkzeug/kern');
const GRENZE = true; let gelb = 0;
let gruen = 0; const rot = []; const soll = (was, ok, mehr = '') => { ok ? gruen++ : rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${ok || !mehr ? '' : ` – ${mehr}`}`); };
function lesbar(b){ // alles, was sich ohne Kennwort aus der Datei lesen lässt
  const h = [b.toString('latin1')]; let i = 0;
  for (;;) { const a = b.indexOf('stream', i); if (a < 0) break; i = a + 6; if (b.slice(a - 3, a).toString() === 'end') continue; let s = a + 6; if (b[s] === 13) s++; if (b[s] === 10) s++; const e = b.indexOf('endstream', s); if (e < 0) break;
    for (const f of ['inflateSync', 'inflateRawSync']) try { h.push(zlib[f](b.slice(s, e), { finishFlush:zlib.constants.Z_SYNC_FLUSH }).toString('latin1')); break; } catch { /* nicht gepackt */ } i = e + 9; }
  return h.join('\n'); }
const grenze = (was, dicht, mehr) => { if (!GRENZE) return soll(was, dicht, mehr); if (dicht) return soll(`${was} – die Grenze ist weg: GRENZE auf false setzen`, false); gelb++; console.log(`🟡 bekannte Grenze: ${was} – ${mehr}`); };
const hex = s => Buffer.from(s, 'latin1').toString('hex').toUpperCase();
const drin = (alles, wort) => { const u = [...wort].map(c => '\0' + c).join(''), g = alles.toUpperCase(); return alles.includes(wort) || alles.includes(u) || g.includes(hex(wort)) || g.includes(hex(u)); };

(async () => {
  const kern = (await esbuild.build({ stdin:{ contents:`export { stapelZerlegen } from ${JSON.stringify(KLON + '/index.ts')}; export { seitenZusammenfuegen } from ${JSON.stringify(KLON + '/zusammen.ts')};`, resolveDir:__dirname, loader:'ts' }, bundle:true, write:false, format:'iife', globalName:'KERN' })).outputFiles[0].text;
  const b = await chromium.launch(), ctx = await b.newContext({ viewport:{ width:1280, height:800 }, serviceWorkers:'block' }); await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  if (GEGEN === '1') await ctx.addInitScript(() => { window.__reinAlt = { aus:true, alteBleiben:true }; });
  if (GEGEN === '2') await ctx.route('**/rahmen/pdf-rein.js*', r => r.fulfill({ contentType:'text/javascript', body:'' }));
  if (GEGEN === '3') await ctx.addInitScript(() => addEventListener('pa-pdf-rest', e => e.stopImmediatePropagation(), true));
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(BASIS); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:30000 });

  const jpg = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); for (let i = 0; i < 400; i++) { x.fillStyle = `hsl(${(i * 37) % 360} 80% 50%)`; x.fillRect((i % 20) * 2, Math.floor(i / 20) * 2, 2, 2); } return c.toDataURL('image/jpeg', .9).split(',')[1]; });
  const bild = Buffer.from(jpg, 'base64').slice(700, 764).toString('latin1');
  /* Helfer in jedem Fenster: dasselbe Dokument, gebaut und gerechnet mit dem pdf-lib DIESES Fensters. Drei Seiten; Seite 2 trägt ZEBRAKUCHEN und das Bild.
     link = Seite 1 verweist auf die entfallende Seite 2 (Ziel direkt und über eine Aktion) und auf die bleibende Seite 3. */
  const helfer = jpg => { window.PR = { b64:u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, auf:s => Uint8Array.from(atob(s), c => c.charCodeAt(0)),
    bau:async link => { const L = window.PDFLib, N = x => L.PDFName.of(x), d = await L.PDFDocument.create(); d.setSubject('Probe ' + Math.random()); const f = await d.embedFont('Helvetica'), im = await d.embedJpg(PR.auf(jpg)), s = [1, 2, 3].map(() => d.addPage([595, 842]));
      s[0].drawText('Seite eins bleibt', { x:60, y:700, size:16, font:f }); s[1].drawText('ZEBRAKUCHEN', { x:60, y:700, size:16, font:f }); s[1].drawImage(im, { x:60, y:500, width:80, height:80 }); s[2].drawText('Seite drei bleibt', { x:60, y:700, size:16, font:f });
      const l = (y, o) => d.context.register(d.context.obj({ Type:'Annot', Subtype:'Link', Rect:[50, y, 300, y + 30], Border:[0, 0, 0], ...o }));
      if (link) s[0].node.set(N('Annots'), d.context.obj([l(690, { Dest:[s[1].ref, 'Fit'] }), l(640, { A:{ Type:'Action', S:'GoTo', D:[s[1].ref, 'Fit'] } }), l(590, { Dest:[s[2].ref, 'Fit'] })])); return d.save(); },
    auswahl:async (link, liste, art) => { const L = window.PDFLib, q = await L.PDFDocument.load(await PR.bau(link), { ignoreEncryption:true }), n = await L.PDFDocument.create(); (await n.copyPages(q, liste)).forEach(s => n.addPage(s)); return PR.aus(n, art); }, aus:async (d, art) => art === 'b64' ? d.saveAsBase64() : PR.b64(await d.save(art === 'offen' ? { useObjectStreams:false } : undefined)),
    weg:async art => { const d = await window.PDFLib.PDFDocument.load(await PR.bau(false), { ignoreEncryption:true }); d.removePage(1); return PR.aus(d, art); } }; };
  await p.evaluate(() => PrivateAkteTresor.dokument.pdfLib()); await p.evaluate(helfer, jpg); await p.addScriptTag({ content:kern });
  await p.evaluate(() => { window.legen = async (t, link) => { const d = await PrivateAkteTresor.ablegen(new File([await PR.bau(link)], t + '.pdf', { type:'application/pdf' }), { bereich:'Sonstiges', datum:null, titel:t, notiz:null, text:'x' }); await echtLaden(); return d.id; };
    window.holen = async id => PR.b64(new Uint8Array(await (await PrivateAkteTresor.datei(id)).arrayBuffer())); window.neueste = async id => holen((await PrivateAkteTresor.akten.lesen()).fassungen[id].neueste); });
  /* Mit pdf.js gelesen (nicht mit pdf-lib): Text je Seite, und wohin die Verweise führen. */
  const gelesen = s => p.evaluate(async s => { const P = await PrivateAkteTresor.dokument.pdfjs(), doc = await P.getDocument({ data:PR.auf(s) }).promise, aus = []; for (let i = 1; i <= doc.numPages; i++) { const q = await doc.getPage(i), ziele = []; for (const a of await q.getAnnotations()) if (Array.isArray(a.dest)) ziele.push(await doc.getPageIndex(a.dest[0]).catch(() => 'tot')); aus.push([(await q.getTextContent()).items.map(x => x.str).join(' ').trim(), ziele]); } return aus; }, s);
  const sauber = async (was, s, seiten, verweis = false) => { const a = lesbar(Buffer.from(s, 'base64')), t = drin(a, 'ZEBRAKUCHEN'), i = a.includes(bild); (verweis ? grenze : soll)(`${was}: Text und Bild der entfallenen Seite sind nicht mehr in der Datei`, !t && !i, `Text ${t ? 'JA' : 'nein'}, Bild ${i ? 'JA' : 'nein'}`);
    if (!seiten) return; const g = await gelesen(s).catch(e => [['nicht lesbar: ' + e.message, []]]); soll(`${was}: übrig sind genau ${seiten.join(' · ')}`, JSON.stringify(g.map(x => x[0])) === JSON.stringify(seiten), JSON.stringify(g)); return g; };

  { const s = await p.evaluate(async () => PR.b64(await PR.bau(true))), a = lesbar(Buffer.from(s, 'base64')); soll('Messung taugt: im vollständigen Dokument werden Text und Bild gefunden', drin(a, 'ZEBRAKUCHEN') && a.includes(bild)); }

  const E = 'Seite eins bleibt', D = 'Seite drei bleibt';
  for (const link of [true, false]) { const m = link ? 'mit Verweis' : 'ohne Verweis';
    // Dokumentansicht, echte Knöpfe
    const id = await p.evaluate(l => legen('Probe ' + (l ? 'V' : 'O'), l), link), vorher = await p.evaluate(id => holen(id), id);
    await p.evaluate(id => fLeser(id), id); await p.waitForFunction(() => PADok.stand.seiten === 3); await p.click('[data-wz=seiten]'); await p.locator('#dok-raster .dok-karte').nth(1).locator('[data-a=dok-weg]').click(); await p.waitForFunction(() => PADok.stand.seiten === 2);
    await p.evaluate(() => PADok.ruhe()); await p.evaluate(() => PADok.zu()); await p.waitForFunction(() => !PADok.offen);
    const g = await sauber(`Seite entfernen (${m})`, await p.evaluate(id => neueste(id), id), [E, D], link); if (link) soll('Seite entfernen: der Verweis auf die bleibende Seite führt noch dorthin', !!g && g[0][1].includes(1), JSON.stringify(g && g[0][1]));
    soll(`Seite entfernen (${m}): das Original ist Byte für Byte unverändert`, vorher === await p.evaluate(id => holen(id), id));
    // Dokumentansicht: Zusammenführen mit Auswahl, bis in die Akte
    await sauber(`Zusammenführen (${m})`, await p.evaluate(async l => { const n = await WFPZusammen.seitenZusammenfuegen({ a:await PR.bau(l) }, [{ id:'1', qKey:'a', seite:0, name:'P' }, { id:'2', qKey:'a', seite:2, name:'P' }], PDFLib, 'Private Akte'), r = await PrivateAkteTresor.dokument.zusammen(n, [(await PrivateAkteTresor.liste())[0].id], 'Zusammen'); return holen(typeof r === 'string' ? r : r.id); }, link), [E, D], link);
  }
  // Entwurf aus 0.9.59 (Seite dort entfernt, nie gespeichert): beim Speichern unter 0.9.60 wird er sauber
  { const id = await p.evaluate(() => legen('Alter Entwurf', false)), alt = await p.evaluate(() => { const a = window.__reinAlt; window.__reinAlt = { ...a, aus:true }; return a || null; });
    await p.evaluate(id => fLeser(id), id); await p.waitForFunction(() => PADok.stand.seiten === 3); await p.click('[data-wz=seiten]'); await p.locator('#dok-raster .dok-karte').nth(1).locator('[data-a=dok-weg]').click(); await p.waitForFunction(() => PADok.stand.seiten === 2); await p.evaluate(() => PADok.ruhe());
    const e = await p.evaluate(async id => { for (let i = 0; i < 50; i++) { const x = await PrivateAkteTresor.dokument.entwurf.lesen(id); if (x) return PR.b64(new Uint8Array(x.bytes)); await new Promise(r => setTimeout(r, 100)); } }, id); soll('Alter Entwurf: vor dem Speichern steckt die Seite noch darin (Ausgangslage)', !!e && drin(lesbar(Buffer.from(e, 'base64')), 'ZEBRAKUCHEN'));
    await p.evaluate(a => { window.__reinAlt = a; }, alt); await p.evaluate(() => PADok.zu()); await p.waitForFunction(() => !PADok.offen); await sauber('Alter Entwurf aus 0.9.59', await p.evaluate(id => neueste(id), id), [E, D]); }
  // Scheitert das Aufräumen, wird trotzdem gespeichert – und die Akte warnt sichtbar
  { const id = await p.evaluate(() => legen('Warnprobe', false)); await p.evaluate(() => { window.__alt = window.__reinAlt; window.__reinAlt = { wirft:true }; }); await p.evaluate(id => fLeser(id), id); await p.waitForFunction(() => PADok.stand.seiten === 3); await p.click('[data-wz=seiten]'); await p.locator('#dok-raster .dok-karte').nth(1).locator('[data-a=dok-weg]').click(); await p.waitForFunction(() => PADok.stand.seiten === 2); await p.evaluate(() => PADok.ruhe());
    const da = await p.waitForSelector('#pdf-rest', { timeout:2000 }).then(() => true, () => false), oben = da && await p.evaluate(() => { const r = document.querySelector('#pdf-rest').getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('#pdf-rest') != null; });
    if (FOTOS && da) { const fs = require('fs'); fs.mkdirSync(FOTOS, { recursive:true }); for (const [w, h] of [[360, 740], [1280, 800]]) { await p.setViewportSize({ width:w, height:h }); await p.waitForTimeout(500); await p.screenshot({ path:`${FOTOS}/warnung-${w}x${h}.png` }); } }
    soll('Aufräumen scheitert: die Warnung steht da und liegt über der Dokumentansicht', da && oben, `da ${da}, oben ${oben}`); await p.evaluate(() => { window.__reinAlt = window.__alt; }); if (da) await p.click('[data-a=pdf-rest-zu]'); await p.evaluate(() => PADok.zu()); await p.waitForFunction(() => !PADok.offen); soll('Aufräumen scheitert: gespeichert ist trotzdem', (await gelesen(await p.evaluate(id => neueste(id), id))).length === 2); }
  // Ausradierte Notiz, echte Knöpfe
  { const id = await p.evaluate(() => legen('Notizprobe', false)); await p.evaluate(id => fLeser(id), id); await p.waitForFunction(() => PADok.stand.seiten === 3 && document.querySelector('#dok .dok-seite canvas')?.dataset.stand); await p.click('[data-wz=markieren]'); await p.click('[data-m=notiz]');
    const s = await p.locator('.dok-seite').first().boundingBox(), ruhe = () => p.evaluate(() => PADok.ruhe()); await p.mouse.click(s.x + s.width * .3, s.y + s.height * .35); await p.fill('#pmBlatt textarea', 'NOTIZGEHEIM'); await p.click('#pmBlatt [data-pm-zu]'); await ruhe(); await p.waitForTimeout(400);
    await p.click('[data-m=radieren]'); await p.locator('.pm-notiz').first().click(); await ruhe(); const leer = await p.evaluate(() => PADok.stand.marken); await p.waitForTimeout(400); await p.click('[data-f="Grün"]'); await p.mouse.move(s.x + s.width * .1, s.y + s.height * .163); await p.mouse.down(); await p.mouse.move(s.x + s.width * .5, s.y + s.height * .163, { steps:5 }); await p.mouse.up(); await ruhe();
    await p.evaluate(() => PADok.zu()); await p.waitForFunction(() => !PADok.offen); const a = lesbar(Buffer.from(await p.evaluate(id => neueste(id), id), 'base64')); soll('Ausradierte Notiz: ihr Text ist nicht mehr in der Datei, Seiten und neuer Strich bleiben', leer === 0 && !drin(a, 'NOTIZGEHEIM') && drin(a, 'ZEBRAKUCHEN') && /\/Highlight/.test(a), `Marken nach dem Radieren ${leer}, Notiztext ${drin(a, 'NOTIZGEHEIM') ? 'JA' : 'nein'}`); }

  // Jeder Rahmen mit SEINEM pdf-lib, geladen wie der Klon es lädt
  const fenster = async (name, auf, teil, laden) => { await p.evaluate(auf); let f; for (let i = 0; i < 100 && !(f = p.frames().find(x => x.url().includes(teil) && x !== p.mainFrame())); i++) await p.waitForTimeout(100); if (!f) return soll(`${name}: Rahmen geht auf`, false);
    await f.waitForLoadState('load'); await f.waitForFunction(() => document.readyState === 'complete');
    if (laden) await f.evaluate(async u => { if (window.PDFLib) return; await new Promise((ok, nein) => { const s = document.createElement('script'); s.src = new URL(u, document.baseURI).href; s.onload = ok; s.onerror = () => nein(new Error('pdf-lib fehlt')); document.head.appendChild(s); }); }, laden);
    await f.waitForFunction(() => !!window.PDFLib?.PDFDocument); if (GEGEN !== '2') soll(`${name}: scheitert das Aufräumen, erfährt es die Akte`, await (async () => { await f.evaluate(async () => { const a = window.__reinAlt; window.__reinAlt = { wirft:true }; const d = await PDFLib.PDFDocument.create(); d.addPage(); await d.save(); window.__reinAlt = a; }); const ok = await p.waitForSelector('#pdf-rest', { timeout:2000 }).then(() => true, () => false); if (ok) await p.evaluate(() => document.querySelector('#pdf-rest').remove()); return ok; })()); await f.evaluate(helfer, jpg);
    for (const [art, w] of [['', 'gewöhnlich gespeichert'], ['offen', 'ohne Objektströme'], ['b64', 'als Base64']]) { await sauber(`${name}, Seite entfernt, ${w}`, await f.evaluate(a => PR.weg(a), art), [E, D]); await sauber(`${name}, Seiten ausgewählt, ${w} (mit Verweis)`, await f.evaluate(a => PR.auswahl(true, [0, 2], a), art), [E, D], true); } return f; };
  const st = await fenster('Rahmen „Stapel prüfen“', () => A.stapel(), '/rahmen/stapel/', 'wfpdf/pdf-lib.min.js');
  if (st) { await st.addScriptTag({ content:kern }); const br = await st.evaluate(async () => (await KERN.stapelZerlegen(await PR.bau(true), [[0], [1], [2]], PDFLib, {}, 'Private Akte')).map(PR.b64)); await sauber('Stapel prüfen: Brief 1', br[0], [E], true); await sauber('Stapel prüfen: Brief 3', br[2], [D]); soll('Stapel prüfen: Brief 2 hat seinen Inhalt', (await gelesen(br[1])).map(x => x[0]).join() === 'ZEBRAKUCHEN');
    await sauber('Stapel prüfen: Zusammenführen', await st.evaluate(async () => PR.b64(await KERN.seitenZusammenfuegen({ a:await PR.bau(true) }, [{ id:'1', qKey:'a', seite:0, name:'P' }], PDFLib, 'PA'))), [E], true); await p.evaluate(() => document.getElementById('stapelrahmen').remove()); }
  const wf = await fenster('Rahmen Workflow PDF', () => fRahmen('wfpdf'), '/workflow-pdf/', null);
  /* Zusatz HS5 (Befund K1, 22.12.2026): ein eingelesenes Formular mit altem Feldinhalt, dazu eine Seite, die ein anderes Programm nur aus dem
     Verzeichnis genommen hat. Der alte Wert wird überschrieben; keine der drei Ausgaben von Workflow PDF darf ihn oder die Seite noch enthalten. */
  if (wf) { await wf.waitForFunction(() => window.__wfpdf && window.WFP && WFP.Export); const r = await wf.evaluate(async () => { const L = PDFLib, merk = window.__reinAlt; window.__reinAlt = { aus:true }; // so schreibt ein fremdes Programm
      const d = await L.PDFDocument.load(await PR.bau(false)), t = d.getForm().createTextField('Konto'); t.setText('ALTERFELDWERT'); t.addToPage(d.getPage(0), { x:60, y:600, width:200, height:24 }); d.removePage(1); const roh = await d.save(); window.__reinAlt = merk;
      const [neu] = await __wfpdf.importDateien([new File([roh], 'Erfundenes Formular.pdf', { type:'application/pdf' })], undefined, { still:true }), doc = await WFP.DB.get('docs', neu.id), feld = doc.fields.find(f => f.value === 'ALTERFELDWERT'), aus = { roh:PR.b64(roh), feld:!!feld }; if (feld) feld.value = 'NEUERWERT';
      for (const m of ['fest', 'ausfuellbar', 'vorlage']) aus[m] = PR.b64((await WFP.Export.exportieren(doc, roh, m, {})).bytes); return aus; });
    { const a = lesbar(Buffer.from(r.roh, 'base64')); soll('Formular: der alte Wert wird eingelesen, die fremde Datei enthält ihn und die Seite (Ausgangslage)', r.feld && drin(a, 'ALTERFELDWERT') && drin(a, 'ZEBRAKUCHEN')); }
    for (const [m, n] of [['fest', 'festes PDF'], ['ausfuellbar', 'ausfüllbares PDF'], ['vorlage', 'leere ausfüllbare Vorlage']]) { const a = lesbar(Buffer.from(r[m], 'base64')), w = drin(a, 'ALTERFELDWERT'), z = drin(a, 'ZEBRAKUCHEN') || a.includes(bild), neuDa = drin(a, 'NEUERWERT');
      soll(`Workflow PDF, ${n}: alter Feldinhalt und die herausgenommene Seite sind nicht mehr in der Datei`, !w && !z, `alter Wert ${w ? 'JA' : 'nein'}, Seite ${z ? 'JA' : 'nein'}`);
      soll(`Workflow PDF, ${n}: der neue Wert steht ${m === 'vorlage' ? 'nicht ' : ''}darin, beide Seiten sind da`, neuDa === (m !== 'vorlage') && (await gelesen(r[m])).length === 2, `neuer Wert ${neuDa}`); } }
  await fenster('Rahmen Datei-Organizer', () => fRahmen('organizer'), '/datei-organizer/', 'vendor/pdf-lib/pdf-lib.min.js');
  soll('keine Fehler im Hauptfenster', !fehler.length, fehler.join(' | '));
  await b.close(); console.log(`\n${gruen} grün, ${rot.length} rot${gelb ? `, ${gelb}× bekannte Grenze (Verweis auf eine entfallene Seite)` : ''}`); process.exit(rot.length ? 1 : 0);
})().catch(e => { console.error('🔴 abgebrochen:', e.message); process.exit(1); });
