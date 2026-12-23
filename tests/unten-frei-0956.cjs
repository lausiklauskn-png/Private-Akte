// Probe „Unten frei“ (0.9.56, wie Familienakte 2.28.133 #451; Gerätefund Klaus: Tablet quer, Android-Navigationsleiste eingeblendet – Leisten und
// Meldungen unten lagen darunter). Simulierte Systemleiste 48 px: die Hülle setzt `--sicher-unten: 48px` (wie MainActivity aus den WindowInsets), eine
// dunkle Fläche steht für die Leiste. Geprüft bei 360×740 und 1280×800: Meldung (Toast), Leiste „Stapel prüfen“, ✦, Fenster des Co-Piloten und ein
// offenes Fenster der Akte liegen mindestens 8 px darüber; ohne Leiste unverändert; Gegenprobe im Lauf: Hülle gibt nichts weiter → Stapel-Leiste und
// Co-Pilot verdeckt. GEGEN=1: die Hülle gibt den Wert nie weiter (alter Stand) → rot.
// Vorher: python3 -m http.server 8765; dann node tests/unten-frei-0956.cjs (Fotos mit PA_FOTOS=1)
const { chromium } = require('playwright');
const fs = require('fs');
const GEGEN = process.env.GEGEN || '', FOTOS = process.env.PA_FOTOS === '1', ORT = 'docs/vorschau/unten-frei-0956', LEISTE = 48;
if (FOTOS) fs.mkdirSync(ORT, { recursive: true });
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was, wert) => { if (ok) gruen++; else rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${wert ? ' ' + JSON.stringify(wert) : ''}`); };
  for (const [w, h] of [[360, 740], [1280, 800]]) {
    const touch = w < 600, fehler = [];
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, locale: 'de-DE' });
    await c.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => fehler.push(e.message));
    await p.goto(process.env.BASIS || 'http://localhost:8765/');
    await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
    await p.waitForSelector('#cp-stern', { state: 'attached', timeout: 15000 }).catch(() => {});
    const leiste = (px, frei = px) => p.evaluate(([px, frei]) => {
      document.getElementById('probe-systemleiste')?.remove();
      if (frei) document.documentElement.style.setProperty('--sicher-unten', `${frei}px`); else document.documentElement.style.removeProperty('--sicher-unten');
      if (px) { const d = document.createElement('div'); d.id = 'probe-systemleiste'; d.textContent = 'Systemleiste (simuliert)';
        d.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${px}px;z-index:2147483647;background:rgba(0,0,0,.82);color:#fff;font:12px sans-serif;display:grid;place-items:center;pointer-events:none`; document.body.append(d); }
    }, [px, GEGEN === '1' ? 0 : frei]);
    const unten = (sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; return innerHeight - e.getBoundingClientRect().bottom; }, sel);
    const melden = () => p.evaluate(() => { toast('APK wird geladen … 100,8 MB von 117,9 MB');
      let l = document.getElementById('stapelleiste'); if (!l) { l = document.createElement('div'); l.id = 'stapelleiste'; l.className = 'stapelleiste'; document.body.appendChild(l); }
      l.hidden = false; l.textContent = '3 Briefe bereit zum Prüfen'; });

    await leiste(LEISTE); await melden(); await p.waitForTimeout(250);
    { const t = await unten('#toast'), s = await unten('#stapelleiste'), k = await unten('#cp-stern');
      if (FOTOS) await p.screenshot({ path: `${ORT}/leisten-${w}.png` });
      soll(t >= LEISTE + 8 && s >= LEISTE + 8 && (k === null || k >= LEISTE + 8), `${w}×${h}: Systemleiste ${LEISTE} px → Meldung, Stapel-Leiste und ✦ stehen mindestens 8 px darüber`, { toast: t, stapel: s, stern: k }); }

    await p.evaluate(() => document.getElementById('cp-stern')?.click()); await p.waitForSelector('#cp:not([hidden])', { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(300);
    { const f = await unten('#cp');
      if (FOTOS) await p.screenshot({ path: `${ORT}/copilot-${w}.png` });
      soll(f !== null && f >= LEISTE + 8, `${w}×${h}: Fenster des Co-Piloten endet über der Leiste (Eingabe ganz im Bild)`, { fenster: f }); }

    await leiste(LEISTE, 0); await p.waitForTimeout(200);
    { const s = await unten('#stapelleiste'), f = await unten('#cp');
      soll(s < LEISTE && f !== null && f < LEISTE, `${w}×${h}: Gegenprobe im Lauf – Hülle gibt die Leiste nicht weiter → Stapel-Leiste und Co-Pilot liegen darunter`, { stapel: s, fenster: f }); }
    await p.evaluate(() => { const o = document.getElementById('cp'); if (o) o.hidden = true; });

    await leiste(LEISTE);
    await p.evaluate(() => fenster('<h3>Probe-Fenster</h3><p>Text</p><div style="height:900px"></div><button id="probe-letzter">Letzter Knopf</button>'));
    await p.evaluate(() => { const f = document.querySelector('.fenster'); f.scrollTop = f.scrollHeight; }); await p.waitForTimeout(200);
    { const k = await unten('#probe-letzter');
      if (FOTOS) await p.screenshot({ path: `${ORT}/fenster-${w}.png` });
      soll(k !== null && k >= LEISTE + 8, `${w}×${h}: offenes Fenster – letzter Knopf ganz unten über der Leiste`, { knopf: k }); }
    await p.evaluate(() => { document.getElementById('fensterort').innerHTML = ''; });

    await leiste(0); await p.waitForTimeout(200);
    { const s = await unten('#stapelleiste');
      soll(Math.abs(s - 12) <= 1, `${w}×${h}: ohne Systemleiste alles wie bisher (Stapel-Leiste 12 px)`, { stapel: s }); }
    soll(!fehler.length, `${w}×${h}: keine Seitenfehler`, fehler.length ? fehler : null);
    await c.close();
  }
  await b.close();
  console.log(`\n${gruen} grün, ${rot.length} rot`); process.exit(rot.length ? 1 : 0);
})();
