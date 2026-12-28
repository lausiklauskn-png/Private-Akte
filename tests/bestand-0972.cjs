// Erfundener Bestand für die Proben von 0.9.72: eine Person, 600 Unterlagen. Drei echte Ablagen, das Register dann vervielfacht (echter Speicher des Browsers). Alles erfunden.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const BASIS = process.env.BASIS || 'http://localhost:8765/';
exports.BASIS = BASIS; exports.BEREICHE = ['Auto & Mobilität', 'Haus & Wohnung', 'Finanzen & Konten', 'Versicherungen']; exports.ARTEN = ['Rechnung', 'Brief', 'Vertrag'];
exports.pruefer = () => { const z = { gruen:0, rot:[] }; z.soll = (was, ok, mehr = '') => { ok ? z.gruen++ : z.rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${ok || mehr === '' ? '' : ` – ${(typeof mehr === 'string' ? mehr : JSON.stringify(mehr)).slice(0, 700)}`}`); }; return z; };
exports.start = async ({ breite = 1000, hoehe = 800, touch = false, tausch = [], schalter = [] } = {}) => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport:{ width:breite, height:hoehe }, hasTouch:touch, serviceWorkers:'block', locale:'de-DE' }), fehler = [], raus = [];
  await ctx.route(u => u.origin !== new URL(BASIS).origin && /^http/.test(u.protocol), r => { raus.push(r.request().url()); r.abort(); });
  if (schalter.length) await ctx.addInitScript(l => { for (const s of l) window[s] = true; }, schalter);
  const neu = new Map(); for (const [datei, a, n] of tausch) { const t = (neu.get(datei) || fs.readFileSync(path.join(__dirname, '..', datei), 'utf8')).split(a); if (t.length < 2) throw new Error('Gegenprobe greift nicht: ' + a); neu.set(datei, t.join(n)); } // auch mehrere Stellen in einer Datei
  for (const [datei, body] of neu) await ctx.route(`**/${datei}*`, r => r.fulfill({ contentType:'text/javascript', body }));
  const p = await ctx.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', e => fehler.push(e.message)); p.on('dialog', d => d.accept());
  p.auf = async () => { await p.goto(BASIS); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout:60000 }); };
  await p.auf(); return { b, ctx, p, fehler, raus };
};
/* ändert das Register im echten Speicher */
exports.register = (p, tun, arg) => p.evaluate(async ([quelle, arg]) => { const finde = async d => { for await (const [n, h] of d.entries()) { if (n === 'Familienakte_Register.json') return h; if (h.kind === 'directory' && n !== 'Sicherungen') { const x = await finde(h); if (x) return x; } } return null; };
  const h = await finde(await navigator.storage.getDirectory()), r = JSON.parse(await (await h.getFile()).text()), aus = await (0, eval)(`(${quelle})`)(r, arg); const w = await h.createWritable(); await w.write(JSON.stringify(r)); await w.close(); return aus; }, [tun.toString(), arg]);
/* N Unterlagen: die ersten `ohne` ohne Person, davon ab 0.. `fremd` mit einem anderen Namen; der Rest gehört Mara (nur in der Notiz, wie aus dem Organizer) */
exports.bestand = async (p, { N = 600, ohne = 88, fremd = 4 } = {}) => {
  await p.evaluate(async () => { const T = PrivateAkteTresor, m = await T.akten.personAnlegen('Mara Testfeld', 'ich'); window.mappe = await T.akten.akteAnlegen('Steuer Probe', m); await T.akten.akteAnlegen('Garten Probe', null);
    for (let i = 0; i < 3; i++) await T.ablegen(new File([`Erfunden ${i}`], `Vorlage-${i}.txt`, { type:'text/plain' }), { bereich:'Versicherungen', datum:'2026-01-01', titel:null, notiz:null, text:'Erfundener Text' }); });
  await exports.register(p, (r, [N, ohne, fremd, B, A]) => { const v = r.documents.splice(0)[0]; for (let i = 0; i < N; i++) { const art = A[i % 3], wer = i < ohne ? '' : i < ohne + fremd ? 'Jorin Anderswo' : 'Mara Testfeld';
    r.documents.push({ ...v, id:`${v.id.slice(0, -6)}${String(i).padStart(6, '0')}`, originalName:`Brief-${i}.txt`, titel:`${art} Beispiel ${i}`, category:B[i % 4], checksum:i.toString(16).padStart(64, '0'), documentDate:new Date(Date.UTC(2026, 0, 1) - i * 864e5).toISOString().slice(0, 10), addedAt:new Date(Date.UTC(2026, 5, 1) - i * 6e4).toISOString(),
      notes:`Aus dem Datei-Organizer – Art: ${art} · Pfad: Brief-${i}.txt · Absender: Firma ${i % 5} GmbH${wer ? ` · Person: ${wer}` : ''}`, textAuszug:`Erfundenes Schreiben Nummer ${i} mit etwas Text` }); } }, [N, ohne, fremd, exports.BEREICHE, exports.ARTEN]);
  await p.auf(); await p.waitForFunction(n => (echt.liste || []).length === n, N); };
exports.dok = (p, ids) => p.evaluate(async ids => { const T = PrivateAkteTresor, l = await T.liste(), a = await T.akten.lesen(); return ids.map(id => { const d = l.find(x => x.id === id); return d ? { bereich:d.category, notiz:d.notes, personen:(a.bezug[id]?.personen || []).map(x => a.personen.find(y => y.id === x).name), akten:a.bezug[id]?.akten || [], titel:d.titel, datum:d.documentDate } : null; }); }, ids);
/* echter Finger über das Eingabe-Protokoll des Browsers */
exports.finger = async (ctx, p) => { const c = await ctx.newCDPSession(p), pt = (x, y) => [{ x, y, id:1, radiusX:4, radiusY:4, force:1 }];
  return { an:(x, y) => c.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:pt(x, y) }), zu:(x, y) => c.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:pt(x, y) }), ab:() => c.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }),
    async ziehen(von, nach, { halten = 600, schritte = 12, warten = 0 } = {}) { await this.an(...von); await p.waitForTimeout(halten); for (let i = 1; i <= schritte; i++) { await this.zu(von[0] + (nach[0] - von[0]) * i / schritte, von[1] + (nach[1] - von[1]) * i / schritte); await p.waitForTimeout(20); } if (warten) await p.waitForTimeout(warten); await this.ab(); } }; };
