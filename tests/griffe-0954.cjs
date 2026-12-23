// Probe „Griffe greifbar, ohne zu verdecken“ (0.9.54, wie FA 2.28.131 #444): Fangzone ≥ 44 px am Griff der Seitenleiste nur über nicht
// Bedienbarem (Finger), Knopf daneben bleibt tippbar, Nähe mit der Maus macht den Griff größer, letzter Knopf nicht unter dem ✦.
// GEGEN=1: __fangzoneAlt → Tipp neben den Griff öffnet nicht (rot); GEGEN=2: __griffNahAlt → nicht größer (rot).
// Vorher: python3 -m http.server 8765; dann node tests/griffe-0954.cjs
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '', FOTOS = process.env.PA_FOTOS === '1';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}`); };
  const fehler = [];
  const seite = async (w, h, touch) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    await c.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
    await c.addInitScript(g => { if (g === '1') globalThis.__fangzoneAlt = true; if (g === '2') globalThis.__griffNahAlt = true; }, GEGEN);
    const p = await c.newPage(); p.on('pageerror', e => fehler.push(e.message)); await p.goto(process.env.BASIS || 'http://localhost:8765/');
    await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 }); await p.waitForSelector('.seitenleiste-griff'); return { c, p }; };
  // Finger, 360×740
  { const { c, p } = await seite(360, 740, true);
    const r = await p.$eval('.seitenleiste-griff', g => { const r = g.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
    const x = r.l - 10, y = r.t + r.h / 2;
    await p.evaluate(([x, y]) => { const d = document.createElement('div'); d.id = 'probe-flaeche'; d.style.cssText = `position:fixed;left:${x - 20}px;top:${y - 20}px;width:40px;height:40px;z-index:5`; document.body.appendChild(d); }, [x, y]);
    await p.touchscreen.tap(x, y); await p.waitForTimeout(300);
    soll(await p.$$eval('.seitenleiste .seitenleiste-griff', l => l.length) === 0 && !!(await p.$('#seitenleiste button')), `Tipp 10 px neben den ${Math.round(r.w)} px schmalen Griff öffnet die Seitenleiste (Fangzone)`);
    if (FOTOS) await p.screenshot({ path: 'docs/vorschau/griffe-0954/offen-360.png' });
    await p.evaluate(() => { leiste.auf = false; leiste.fangAuf = 0; seitenleisteZeigen(); document.getElementById('probe-flaeche').remove();
      const k = document.createElement('button'); k.id = 'probe-knopf'; k.textContent = 'x'; k.onclick = () => { window.__probeKnopf = (window.__probeKnopf || 0) + 1; }; document.body.appendChild(k); });
    await p.evaluate(([x, y]) => { const k = document.getElementById('probe-knopf'); k.style.cssText = `position:fixed;left:${x - 14}px;top:${y - 14}px;width:28px;height:28px;z-index:5`; }, [x, y]);
    await p.touchscreen.tap(x, y); await p.waitForTimeout(300);
    const st = await p.evaluate(() => ({ k: window.__probeKnopf || 0, auf: leiste.auf }));
    soll(st.k === 1 && !st.auf, `Knopf neben dem Griff bleibt tippbar (Klick ${st.k}, Leiste ${st.auf ? 'offen' : 'zu'})`);
    await p.evaluate(() => document.getElementById('probe-knopf').remove());
    // letzter Knopf der Seite liegt nicht unter dem ✦
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(300);
    const frei = await p.evaluate(() => { const s = document.getElementById('cp-stern'); if (!s || s.hidden) return true; const a = s.getBoundingClientRect();
      const k = [...document.querySelectorAll('#main button, #main a')].filter(e => e.getClientRects().length); const l = k[k.length - 1]; if (!l) return true; const r = l.getBoundingClientRect();
      return r.bottom <= a.top || r.right <= a.left || r.top >= a.bottom || r.left >= a.right; });
    soll(frei, 'ganz unten liegt der letzte Knopf nicht unter dem ✦');
    await c.close(); }
  // Maus, 900×800: Nähe macht den Griff größer, weg wieder klein
  { const { c, p } = await seite(900, 800, false);
    const r = await p.$eval('.seitenleiste-griff', g => { const r = g.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
    await p.mouse.move(r.l - 30, r.t + r.h / 2); await p.waitForTimeout(250);
    const nah = await p.$eval('.seitenleiste-griff', g => g.getBoundingClientRect().width);
    await p.mouse.move(200, 200); await p.waitForTimeout(250);
    const weg = await p.$eval('.seitenleiste-griff', g => g.getBoundingClientRect().width);
    soll(nah >= r.w * 1.4 && Math.abs(weg - r.w) < 1, `Maus in der Nähe: Griff ${Math.round(r.w)} → ${Math.round(nah)} px, weg wieder ${Math.round(weg)} px`);
    const st = await p.$eval('#cp-stern', s => { const a = s.getBoundingClientRect(); return a.width; }).catch(() => 0);
    if (st) { await p.hover('#cp-stern'); await p.waitForTimeout(200); const st2 = await p.$eval('#cp-stern', s => s.getBoundingClientRect().width); soll(st2 === st, `✦ behält seinen Kasten beim Darüberfahren (${st} → ${st2})`); }
    await c.close(); }
  soll(!fehler.length, 'keine Seitenfehler: ' + fehler.join(' | '));
  await b.close();
  console.log(`${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
