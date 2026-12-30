// Bon als Handyfoto lesen (0.9.80, Klaus 29.12.2026: „derselbe gute OCR-Scan“, „gerade richten automatisch … ohne Fragen“, „Grau auf Grau“): Papier finden, gerade ziehen, putzen, lesen. Bons erfunden (tests/muster-bon).
// Vorher: python3 -m http.server 8765; dann node tests/bon-foto-0980.cjs
//   GEGEN=1  wie bis 0.9.79: das Foto, wie es ist     GEGEN=2  geputzt, aber nicht gerade gezogen
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), G = process.env.GEGEN || '', BASIS = process.env.BASIS || 'http://localhost:8765/', D = path.join(__dirname, 'muster-bon'), SOLL = JSON.parse(fs.readFileSync(path.join(D, 'soll.json'), 'utf8')); delete SOLL._;
let gruen = 0, rot = 0; const soll = (ok, was) => { ok ? gruen++ : rot++; if (!ok || process.env.LAUT) console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
(async () => {
  const b = await chromium.launch(), fremd = [], fehler = [], namen = Object.keys(SOLL);
  const seite = async () => { const p = await (await b.newContext()).newPage(); p.on('pageerror', e => fehler.push(String(e))); p.on('request', r => { const u = r.url(); if (!u.startsWith(BASIS) && !/^(blob|data):/.test(u)) fremd.push(u); }); await p.goto(BASIS); await p.waitForFunction(() => window.PrivateAkteTresor?.haushalt?.bonLesen, null, { timeout: 40000 }); await p.evaluate(g => { if (g === '1') window.__bonNurRoh = true; if (g === '2') window.__bonOhneGerade = true; }, G); return p; };
  const lies = (p, bild, pdf) => p.evaluate(async ([b64, pdf]) => { const H = PrivateAkteTresor.haushalt, u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); let f = new File([u], 'bon.jpg', { type: 'image/jpeg' });
    if (pdf) { const d = await PDFLib.PDFDocument.create(), i = await d.embedJpg(u), s = d.addPage([i.width / 3, i.height / 3]); s.drawImage(i, { x: 0, y: 0, width: i.width / 3, height: i.height / 3 }); f = new File([await d.save()], 'bon.pdf', { type: 'application/pdf' }); }
    const r = await H.bonLesen(f); return { cent: r.bon.cent, klar: H.bonKlar(r.bon), n: r.artikel.length, rest: r.bon.cent === null ? null : H.artikelRest(r.artikel, r.bon.cent), leergut: r.artikel.some(x => x.x && x.c === -150), text: r.text }; }, [fs.readFileSync(path.join(D, bild + '.jpg')).toString('base64'), pdf]);
  const pruefe = (n, r, wie) => { const [cent, zahl] = SOLL[n]; soll(r.cent === cent && r.klar, `${wie} ${n}: Betrag ${cent} ohne Frage (${r.cent}, ${r.klar})`); soll(r.rest === 0 && r.n === zahl && r.leergut, `${wie} ${n}: alle ${zahl} Zeilen samt Leergut, geht auf (${r.n}, Rest ${r.rest})`); };
  await Promise.all([0, 1].map(async k => { const p = await seite(); for (const n of namen.filter((_, i) => i % 2 === k)) pruefe(n, await lies(p, n), 'Foto');
    if (!k) { await p.addScriptTag({ url: BASIS + 'klone/workflow-pdf/vendor/pdf-lib.min.js' }); pruefe('handy-grau-3', await lies(p, 'handy-grau-3', true), 'als PDF'); } }));
  soll(!fremd.length, `nichts geht ins Netz (${fremd[0] || ''})`); soll(!fehler.length, `keine Fehler (${fehler[0] || ''})`);
  await b.close(); console.log(`${rot ? '🔴' : '🟢'} Bon als Foto: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
