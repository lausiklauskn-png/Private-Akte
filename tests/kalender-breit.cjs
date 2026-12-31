// Probe „Kalender breit und im Vollbild“ (0.9.29, Klaus 03.12.2026, Bilder vom Tablet): volle Breite, Ansichten links, App-Glocke im Kopf
// lesbar, Kästen nebeneinander und alles auf einem Bildschirm; im Vollbild steht der Kalender ganz, nur die Liste rollt, Kästen als Leiste unten.
// Unter 1100 px (geteilter Bildschirm) unverändert. Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/kalender-breit.cjs.
// Gegenprobe GEGEN=1: seite.css und kalender-thema.css ohne die neuen Blöcke → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
const lies = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let seite = lies('rahmen/kalender/seite.css'), thema = lies('rahmen/kalender-thema.css');
  if (GEGEN === '1') { const i = seite.indexOf('/* Breiter Bildschirm und Vollbild'), j = thema.indexOf('/* „nächste'); if (i < 0 || j < 0) throw new Error('Gegenprobe greift nicht');
    seite = seite.slice(0, i) + '.pa-kaesten{display:grid;gap:18px}'; thema = thema.slice(0, j); }
  const ctx = await b.newContext({ viewport: { width: 2000, height: 1050 } });
  if (GEGEN) { await ctx.route('**/rahmen/kalender/seite.css*', r => r.fulfill({ contentType: 'text/css', body: seite }));
    await ctx.route('**/rahmen/kalender-thema.css*', r => r.fulfill({ contentType: 'text/css', body: thema })); }
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rahmen/kalender/index.html')); await p.waitForSelector('[data-mein-kalender] [data-mk-neu]');
  // zwölf Termine in diesem Monat, damit die Liste rollen muss
  const heute = new Date(); const tage = [];
  for (let i = 0; i < 12; i++) { const d = new Date(heute.getFullYear(), heute.getMonth(), 1 + (i * 2) % 27); tage.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); }
  for (const [i, t] of tage.entries()) {
    await p.locator(`[data-mk-tag="${t}"]`).first().click(); await p.locator('[data-mk-neu]').click();
    await p.locator('[data-mk-titel]').fill(`Breitprobe ${i + 1}`); await p.locator('[data-mk-uhr]').fill('09:00');
    await p.locator('[data-mk-speichern]').click(); await p.locator('[data-mk-formular]').waitFor({ state: 'detached', timeout: 10000 });
  }
  // Punkt 7a (Klaus 04.12.2026): der letzte Tipp auf einen Tag zeigt nur diesen Tag – „Zeitraum“ zeigt wieder alle.
  await p.locator('[data-mk-umfang=zeitraum]').click();
  await p.waitForTimeout(300);
  const breit = await p.evaluate(() => { const r = (s) => document.querySelector(s)?.getBoundingClientRect();
    const kaesten = [...document.querySelectorAll('[data-pa-kaesten] > *')].map(e => e.getBoundingClientRect());
    const sm = document.querySelector('.glocken-schalter[data-glocke=an]') ; let farbe = '';
    if (sm) { const s = document.createElement('small'); s.textContent = ' · nächste Fr., 09:00'; sm.querySelector('span').append(s); farbe = getComputedStyle(s).color; s.remove(); }
    return { karte: r('[data-mein-kalender]').width, ans: r('[data-mk-ansichten]'), flaeche: r('.mk-flaeche'), kopf: r('.mein-kalender > .card-heading'), ton: r('.mein-kalender > .glocken-einstellung'),
      kaesten, farbe, hoch: document.documentElement.scrollHeight, ih: innerHeight }; });
  soll(breit.karte > 1800, `breit: Kalender nutzt die Breite (${Math.round(breit.karte)} px von 2000)`);
  soll(breit.ans.right <= breit.flaeche.left + 1 && breit.ans.height > breit.ans.width, 'breit: Tag, Woche … stehen links untereinander');
  soll(Math.abs(breit.kopf.top - breit.ton.top) < 20, `breit: „Ton und Dauer“ steht in der Kopfreihe (${Math.round(breit.kopf.top)}/${Math.round(breit.ton.top)})`);
  // 0.9.86 (Klaus 31.12.2026: „nicht senkrecht die Spalten … sondern waagerecht, so wie bei Familienakte“): untereinander über die volle Breite, je eine flache Zeile
  soll(breit.kaesten.length === 3 && breit.kaesten.every((k, i) => k.width > 1800 && k.height <= 50 && (!i || k.top >= breit.kaesten[i - 1].bottom)), 'breit: Notizen, Tagebuch, Kalender verbinden je über die volle Breite, eine Zeile hoch ' + JSON.stringify(breit.kaesten.map(k => [Math.round(k.width), Math.round(k.height)])));
  soll(breit.hoch <= breit.ih + 2, `breit: alles auf einem Bildschirm, Kästen zu (${breit.hoch} ≤ ${breit.ih})`);
  soll(/rgba?\(255, 255, 255/.test(breit.farbe), `App-Glocke: „nächste …“ hell auf Violett (${breit.farbe})`);
  // Verglichen wird die erlaubte Höhe (max-height = freier Platz), nicht der Inhalt: mit wenigen Einträgen ist die Liste kürzer (0.9.35).
  // Klaus 04.12.2026: „in der 2-Wochen-Ansicht … würde ja auch der Container sinnvollerweise automatisch größer gehen“ – Höhe nach freiem Platz.
  { const hMonat = await p.evaluate(() => parseFloat(document.querySelector('.mk-zeitraum').style.maxHeight) || document.querySelector('.mk-zeitraum').getBoundingClientRect().height);
    await p.locator('[data-mk-ansicht-knopf=w2]').click(); await p.waitForTimeout(300);
    const w2 = await p.evaluate(() => { const l = document.querySelector('.mk-zeitraum').getBoundingClientRect(), k = document.querySelector('[data-pa-kaesten]').getBoundingClientRect(); return { h: Math.max(l.height, parseFloat(document.querySelector('.mk-zeitraum').style.maxHeight) || 0), luecke: k.top - l.bottom, hoch: document.documentElement.scrollHeight, ih: innerHeight }; });
    // 2.28.122: die Zeilen sind flacher (Dauerregel Listenzeile), die Liste ist so hoch wie ihr Inhalt (FA Punkt 20) – mit wenigen Einträgen füllt
    // sie den Platz nicht. Gemessen wird darum, wo die Seite endet, wenn die Liste ihre erlaubte Höhe (max-height = freier Platz) ausschöpft.
    const unten = await p.evaluate(() => { const l = document.querySelector('.mk-zeitraum'), r = l.getBoundingClientRect(), voll = r.top + (parseFloat(l.style.maxHeight) || r.height);
      return Math.max(...[...document.querySelector('.mein-kalender').parentElement.children].map(e => e.getBoundingClientRect().bottom + (e.contains(l) ? 0 : Math.max(0, voll - r.bottom)))); });
    soll(w2.h >= hMonat && unten >= w2.ih - 160 && w2.hoch <= w2.ih + 2, `breit, 2 Wochen: Liste füllt bis zu den Kästen, die Seite füllt den Bildschirm ohne Rollen (Liste ${Math.round(w2.h)} px, Inhalt bis ${Math.round(unten)} von ${w2.ih})`);
    await p.locator('[data-mk-ansicht-knopf=monat]').click(); await p.waitForTimeout(200); }
  await p.screenshot({ path: 'p/kalender-breit.png' });
  // Vollbild: Monat und Woche
  await p.locator('[data-mk-voll]').click(); await p.waitForTimeout(200);
  for (const ansicht of ['monat', 'woche', 'tag', 'jahr']) {
    await p.locator(`[data-mk-ansicht-knopf=${ansicht}]`).click(); await p.waitForTimeout(200);
    const v = await p.evaluate(() => { const m = document.querySelector('.mk-voll .mk-monat'), l = document.querySelector('.mk-voll .mk-zeitraum'), k = document.querySelector('[data-pa-kaesten]');
      return { mRollt: m.scrollHeight > m.clientHeight + 2, mUnten: m.getBoundingClientRect().bottom, lOben: l.getBoundingClientRect().top, lRollt: l.scrollHeight > l.clientHeight + 2, lHoch: l.clientHeight,
        zeilen: [...l.querySelectorAll(':scope > li')].map(e => e.getBoundingClientRect().height), kOben: k.getBoundingClientRect().top, kUnten: k.getBoundingClientRect().bottom, karteUnten: document.querySelector('.mk-voll').getBoundingClientRect().bottom, ih: innerHeight }; });
    soll(!v.mRollt && v.mUnten <= v.lOben + 1, `vollbild ${ansicht}: der Kalender steht ganz, ohne eigenes Rollen`);
    soll(v.lHoch >= 60, `vollbild ${ansicht}: darunter Platz für die Termine (${v.lHoch} px)`);
    soll(v.zeilen.length > 0 && Math.max(...v.zeilen) <= 90, `vollbild ${ansicht}: Termine flach, auch wenn es wenige sind (${v.zeilen.length} Zeilen, höchstens ${Math.round(Math.max(0, ...v.zeilen))} px)`);
    if (ansicht === 'monat') soll(v.lRollt, 'vollbild monat: die Termine rollen unten ' + JSON.stringify({ lHoch: v.lHoch, n: v.zeilen.length }));
    soll(v.kUnten <= v.ih + 1 && v.kOben >= v.karteUnten - 1, `vollbild ${ansicht}: Kästen als Leiste unten zu sehen (${Math.round(v.kOben)}–${Math.round(v.kUnten)})`);
    if (ansicht === 'monat') await p.screenshot({ path: 'p/kalender-voll.png' });
  }
  await p.locator('[data-mk-voll]').click();
  // geteilter Bildschirm: unverändert
  await p.setViewportSize({ width: 1000, height: 800 }); await p.waitForTimeout(300);
  const schmal = await p.evaluate(() => ({ karte: document.querySelector('[data-mein-kalender]').getBoundingClientRect().width, k: [...document.querySelectorAll('[data-pa-kaesten] > *')].map(e => e.getBoundingClientRect().top) }));
  soll(schmal.karte >= 940 && schmal.karte <= 1000, `schmal: nutzt die Breite (${Math.round(schmal.karte)} von 1000)`); // bis 0.9.85 höchstens 900 mit leerem Rand links
  soll(schmal.k[1] > schmal.k[0] + 30 && schmal.k[2] > schmal.k[1] + 30, 'schmal: Kästen untereinander wie bisher');
  soll(!fehler.length, `keine Fehler (${fehler.join(' | ')})`);
  await b.close();
  console.log(`Kalender breit: ${gruen} grün, ${rot.length} rot` + (rot.length ? '\n  ROT: ' + rot.join('\n  ROT: ') : ''));
  process.exit(rot.length ? 1 : 0);
})();
