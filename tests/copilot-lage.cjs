// Probe: das Fenster des Co-Piloten bleibt unten ganz im Bild (Klaus 02.12.2026, Bild am geteilten Bildschirm: Eingabe mit Mikrofon abgeschnitten).
// Gestellt: ein gemerkter Platz weit unten, ein Ziehen nach unten, ein Fenster, das kleiner wird. Gegenprobe GEGEN=1: alte Grenze (56 px) zurück.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let quelle = fs.readFileSync(path.join(__dirname, '..', 'copilot.js'), 'utf8');
  if (process.env.GEGEN === '1') for (const [alt, neu] of [['innerHeight - 4 - untenFrei() - r.bottom);', 'innerHeight - 56 - r.top);'], ["if (Z.auf && Z.groesse !== 'voll' && (r.bottom > innerHeight - 3 || r.top < 3)) requestAnimationFrame(lage); ", '']]) { if (!quelle.includes(alt)) { console.error('Gegenprobe greift nicht'); process.exit(2); } quelle = quelle.replace(alt, neu); }
  for (const [name, w, h, gross] of [['geteilt', 1000, 560, 'normal'], ['handy', 390, 800, 'normal'], ['pc', 1280, 800, 'normal'], ['pc-klein', 1280, 800, 'klein']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route('**/copilot.js*', r => r.fulfill({ contentType: 'text/javascript', body: quelle }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, r => r.abort());
    await ctx.addInitScript(g => { try { localStorage.setItem('pa_ki_fenster_v1', JSON.stringify({ groesse: g, weg: 'direkt', x: 0, y: 400 })); } catch {} }, gross);
    const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.suche');
    await p.evaluate(() => A.ki()); await p.waitForSelector('#cp-feld'); await p.waitForTimeout(300);
    const unten = () => p.evaluate(() => { const o = document.getElementById('cp').getBoundingClientRect(), f = document.getElementById('cp-feld').getBoundingClientRect(), m = document.getElementById('cp-mikro').getBoundingClientRect();
      return { fenster: o.bottom <= innerHeight + 0.5 && o.top >= -0.5, feld: f.bottom <= innerHeight + 0.5 && m.bottom <= innerHeight + 0.5, wert: Math.round(o.bottom) + '/' + innerHeight }; });
    let u = await unten();
    soll(u.fenster && u.feld, `${name}: gemerkter Platz weit unten → Fenster und Eingabe ganz im Bild (${u.wert})`);
    // Am Kopf weit nach unten ziehen
    const k = await p.$('#cp-kopf'); const r = await k.boundingBox();
    await p.mouse.move(r.x + 40, r.y + 10); await p.mouse.down(); await p.mouse.move(r.x + 40, r.y + 600, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200);
    u = await unten(); soll(u.fenster && u.feld, `${name}: nach unten gezogen → Eingabe bleibt im Bild (${u.wert})`);
    // Seitlich beiseiteschieben geht weiter
    const r2 = await k.boundingBox();
    await p.mouse.move(r2.x + 40, r2.y + 10); await p.mouse.down(); await p.mouse.move(r2.x + 40 + w, r2.y + 10, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200);
    soll(await p.evaluate(() => document.getElementById('cp').getBoundingClientRect().right > innerWidth), `${name}: seitlich beiseiteschieben geht weiter`);
    // Fenster wird niedriger (geteilter Bildschirm)
    await p.setViewportSize({ width: w, height: Math.round(h * 0.7) }); await p.waitForTimeout(300);
    u = await unten(); soll(u.fenster && u.feld, `${name}: Fenster niedriger → Eingabe bleibt im Bild (${u.wert})`);
    soll(!fehler.length, `${name}: keine Fehler (${fehler.join(' | ')})`);
    await ctx.close();
  }
  await b.close();
  console.log(`${gruen} grün, ${rot.length} ROT`); for (const r of rot) console.log('  ROT', r);
  process.exit(rot.length ? 1 : 0);
})();
