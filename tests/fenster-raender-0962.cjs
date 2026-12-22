// Probe „Handy-Ränder“ (0.9.62, ein Weg für alle Pro-Apps): Was Android um die Seite legt, wird aus den Dateien der Hülle gestellt. Gemessen wird in Koordinaten des
// FENSTERS: kein Knopf und kein Feld liegt unter Statusleiste, Handy-Tasten oder Fensterleiste, und kein Rand wird doppelt abgezogen.
//  · FensterRaender + „disable“ (jetzt): die Seite ist um alle Leisten kleiner, env() = 0.
//  · viewport-fit=cover (bis 0.9.61): die Seite füllt das Fenster, env() nennt Statusleiste und Tasten, die Fensterleiste eines freien Fensters aber nicht.
//  · weder noch (Capacitors Abstand am ganzen Fenster): im freien Fenster rutscht die Fensterleiste mit und liegt auf dem Kopf (von Workflow PDF Pro unter Android 12 gemessen, bis 78 px).
// Das ist ein Modell, kein Gerät. GEGEN=1: Hülle von 0.9.61 (Commit 9c68d377) → rot im freien Fenster. GEGEN=2: ohne cover, aber ohne FensterRaender → rot im freien Fenster.
// GEGEN=3: app.js von 0.9.61 mit gemerktem Wert aus der alten Fassung → doppelter Abstand, rot. Fotos mit PA_FOTOS=1. Vorher: python3 -m http.server 8765
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const BASIS = process.env.BASIS || 'http://localhost:8765/', GEGEN = process.env.GEGEN || '', W = path.join(__dirname, '..'), ALT = '9c68d377', FOTOS = process.env.PA_FOTOS === '1', ORT = path.join(W, 'docs/vorschau/fenster-raender-0962');
if (FOTOS) fs.mkdirSync(ORT, { recursive:true });
let gruen = 0; const rot = []; const soll = (was, ok, mehr = '') => { ok ? gruen++ : rot.push(was); console.log(`${ok ? '🟢' : '🔴'} ${was}${ok ? '' : ` – ${String(mehr).slice(0, 420)}`}`); };
const MAIN = 'android/app/src/main/java/de/familyprojekt/privateakte/MainActivity.java', alt = p => execFileSync('git', ['show', `${ALT}:${p}`], { cwd:W }).toString(), lies = p => GEGEN === '1' ? alt(p) : fs.readFileSync(path.join(W, p), 'utf8');
const N = { top:0, right:0, bottom:0, left:0 }, LAGEN = [ // leisten: Statusleiste und Tasten; fenster: Fensterleiste (nur im freien Fenster)
  ['hochkant', 360, 740, { ...N, top:28, bottom:48 }, 0], ['quer, Tasten rechts', 740, 360, { ...N, top:28, right:48 }, 0], ['quer, Tasten links', 740, 360, { ...N, top:28, left:48 }, 0], ['Tablet quer', 1280, 800, { ...N, top:28, bottom:48 }, 0],
  ['freies Fenster schmal', 410, 600, N, 40], ['freies Fenster breit', 1000, 700, N, 40]];
/** antippbare Teile, die unter `oben` px der Fensterleiste oder außerhalb des freien Felds liegen (Koordinaten der Seite) */
const verdeckt = f => [...document.querySelectorAll('button,a[href],input:not([type=file]):not([type=hidden]),select,textarea')].filter(e => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || !e.checkVisibility({ opacityProperty:true, visibilityProperty:true })) return false;
  if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false; const raus = Math.max(f.o - r.top, f.l - r.left, r.right - f.r, r.bottom - f.u); if (raus <= 2) return false;
  const t = document.elementFromPoint(Math.min(Math.max((r.left + r.right) / 2, 1), innerWidth - 1), Math.min(Math.max((r.top + r.bottom) / 2, 1), innerHeight - 1)); if (!t || !(e === t || e.contains(t))) return false;
  for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p), wurzel = p === document.documentElement || p === document.body; if (wurzel ? r.bottom > f.u && document.scrollingElement.scrollHeight - scrollY - innerHeight >= r.bottom - f.u : (/auto|scroll/.test(s.overflowY) && r.bottom > f.u && p.scrollHeight - p.scrollTop - p.clientHeight >= r.bottom - f.u) || (/auto|scroll/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 2)) return false; if (s.position === 'fixed') break; }
  return true; }).map(e => (e.dataset.a || e.id || e.getAttribute('aria-label') || e.textContent).trim().slice(0, 28));
(async () => { const { ohneCover } = await import('../tools/native/web-paket.mjs');
  const haelt = GEGEN !== '2' && /super\.onCreate\(state\);(\s*\/\/[^\n]*)*\s*de\.familyprojekt\.fenster\.FensterRaender\.anInhalt\(this\);/.test(lies(MAIN)) && JSON.parse(lies('capacitor.config.json')).plugins?.SystemBars?.insetsHandling === 'disable';
  const seite = GEGEN === '1' ? lies('index.html') : ohneCover(fs.readFileSync(path.join(W, 'index.html'), 'utf8')), cover = /<meta[^>]*viewport-fit=cover/.test(seite);
  console.log(`Hülle: ${haelt ? 'FensterRaender' : cover ? 'cover, Seite rückt selbst ein' : 'Capacitors Abstand am Fenster'}`);
  const b = await chromium.launch();
  await Promise.all(LAGEN.map(async ([name, w, h, l, leiste]) => {
    const ab = haelt || !cover ? { ...l, top:l.top + (haelt ? leiste : 0) } : N, sw = w - ab.left - ab.right, sh = h - ab.top - ab.bottom; // Platz der Seite im Fenster
    const f = { o:(cover && !haelt ? l.top : 0) + (haelt ? 0 : leiste), l:cover && !haelt ? l.left : 0, r:sw - (cover && !haelt ? l.right : 0), u:sh - (cover && !haelt ? l.bottom : 0) };
    const touch = w < 1000, c = await b.newContext({ viewport:{ width:sw, height:sh }, hasTouch:touch, isMobile:touch, serviceWorkers:'block', locale:'de-DE', deviceScaleFactor:FOTOS ? 2 : 1 }); await c.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com|family-projekt\.de/, r => r.abort());
    await c.route(u => u.pathname === '/' || u.pathname === '/index.html', r => r.fulfill({ contentType:'text/html; charset=utf-8', body:seite })); if (GEGEN === '3') await c.route(u => u.pathname === '/app.js', r => r.fulfill({ contentType:'text/javascript; charset=utf-8', body:alt('app.js') }));
    await c.addInitScript(() => { if (window === top) try { localStorage.setItem('pa_unten_frei', '48'); } catch { /* leer */ } }); // so hinterlassen von 0.9.56 bis 0.9.61
    const p = await c.newPage(); p.setDefaultTimeout(20000); const fehler = []; p.on('pageerror', e => fehler.push(e.message)); if (cover && !haelt) await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets:l });
    await p.goto(BASIS); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1'); await p.waitForSelector('#cp-stern', { state:'attached' });
    const sehen = async (was, vor) => { if (vor) await vor(); await p.waitForTimeout(400); if (FOTOS && /hochkant|Tablet|schmal/.test(name)) await p.screenshot({ path:path.join(ORT, `${name.replace(/[^a-z]+/gi, '-').toLowerCase()}-${was.replace(/[^a-zäöü]+/gi, '-').toLowerCase()}.png`) }); const v = await p.evaluate(verdeckt, f); soll(`${name} · ${was}: nichts Antippbares unter einer Leiste`, !v.length, [...new Set(v)].join(', ')); };
    await sehen('Startseite'); if (haelt) { const d = await p.evaluate(() => { const l = document.createElement('div'); l.className = 'stapelleiste'; l.textContent = 'x'; document.body.append(l); const u = innerHeight - l.getBoundingClientRect().bottom; l.remove(); return { unten:Math.round(u), rand:parseFloat(getComputedStyle(document.querySelector('.kopf')).paddingTop) }; }); soll(`${name}: kein Rand doppelt (Stapel-Leiste 12 px, Kopf ohne Zuschlag)`, d.unten === 12 && d.rand <= 10, JSON.stringify(d)); }
    await sehen('⋯-Menü', () => p.evaluate(() => document.querySelector('[data-a=mehr]').click())); await p.keyboard.press('Escape'); await p.evaluate(() => zu());
    await sehen('Einstellungen', () => p.evaluate(() => fEinst())); await p.evaluate(() => zu());
    await sehen('Co-Pilot', () => p.evaluate(() => document.getElementById('cp-stern').click())); await p.evaluate(() => { document.getElementById('cp').hidden = true; });
    await sehen('Workflow PDF im Rahmen', async () => { await p.evaluate(() => fRahmen('wfpdf')); await p.waitForFunction(() => document.getElementById('rahmen')?.contentDocument?.querySelectorAll('button').length > 3); });
    soll(`${name}: keine Seitenfehler`, !fehler.length, fehler.join(' | ')); await c.close(); }));
  await b.close(); console.log(`Handy-Ränder: ${gruen} grün · ${rot.length} ROT`); process.exit(rot.length ? 1 : 0); })();
