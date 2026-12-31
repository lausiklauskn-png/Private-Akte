// Probe Kalender-Fehler aus Klaus' Test von 0.9.34 (04.12.2026, Brief docs/BRIEF_SITZUNG_2026-12-05_KALENDER-BEIDE-REPOS.md, Sitzung B):
//  B1 Glocke aus dem Kasten „Notizen“ (nur das Blatt), B2 Kästen gleich groß und auf einer Linie, B3 Sprung bringt den Eintrag in die Mitte
//  der Liste (die Liste rollt in sich) und ins Bild, B4 zwei Einträge mit derselben Kennung: Stift und Erledigt treffen den angetippten.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/kalender-sprung.cjs.
// Gegenprobe GEGEN=1: Kalender-Bau und seite.css von 0.9.34 (main a4c03344) → B1–B3 rot. B4 hängt am Kern der Familienakte (Klon):
// mit dem Klon @ 61a3e85 rot, erst nach dem Nachziehen von Sitzung A grün (NUR_HUELLE=1 lässt B4 aus).
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const GEGEN = process.env.GEGEN || '', NUR_HUELLE = !!process.env.NUR_HUELLE;
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 760 } });
  if (GEGEN === '1') {
    for (const [d, typ] of [['kalender.js', 'text/javascript'], ['seite.css', 'text/css']]) {
      const alt = execSync(`git show a4c03344:rahmen/kalender/${d}`, { maxBuffer: 64 << 20 }).toString();
      await ctx.route(`**/rahmen/kalender/${d}*`, r => r.fulfill({ contentType: typ, body: alt }));
    }
  }
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  const URL = ((process.env.BASIS || 'http://localhost:8765/') + 'rahmen/kalender/index.html');
  await p.goto(URL); await p.waitForSelector('[data-mein-kalender] [data-mk-neu]');

  // B1: im Kopf der Notizen nur das Blatt
  soll((await p.locator('[data-pa-notizen] [data-notiz-knopf]').count()) === 0, 'B1: keine Glocke im Kasten „Notizen“');
  soll((await p.locator('[data-pa-notizen] [data-pa-eingabe=notiz]').count()) === 1, 'B1: Blatt (Notiz) im Kopf der Notizen');

  // B2: drei geschlossene Kästen gleich hoch und gleich breit, auch am Handy
  const masse = async () => p.$$eval('[data-pa-kaesten] > *', l => l.map(e => { const r = e.getBoundingClientRect(); return { h: Math.round(r.height), left: Math.round(r.left), b: Math.round(r.width) }; }));
  let m = await masse();
  soll(m.length === 3 && Math.max(...m.map(x => x.h)) - Math.min(...m.map(x => x.h)) <= 1, 'B2: Kästen gleich hoch (' + m.map(x => x.h).join('/') + ')');
  soll(m.length === 3 && new Set(m.map(x => x.left + '|' + x.b)).size === 1, 'B2: Kästen gleich breit untereinander (' + m.map(x => x.left + '|' + x.b).join('/') + ')'); // 0.9.86, vorher nebeneinander

  // Einträge: viele vorn im Monat, damit die Liste in sich rollt; zwei am 25.
  const d = new Date(), t = n => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(n).padStart(2, '0')}`;
  const neu = async (n, titel) => { await p.locator(`[data-mk-tag="${t(n)}"]`).first().click(); await p.locator('[data-mk-neu]').click(); await p.locator('[data-mk-titel]').fill(titel);
    await p.locator('[data-mk-speichern]').click(); await p.locator('[data-mk-formular]').waitFor({ state: 'detached' }); };
  for (let i = 1; i <= 16; i++) await neu(1 + (i % 10), `Vorn ${String(i).padStart(2, '0')}`);
  await neu(25, 'Ziel Physio'); await neu(26, 'Ziel Zahnarzt');
  await p.locator('[data-mk-umfang=zeitraum]').click(); await p.waitForTimeout(300);
  const ids = await p.$$eval('[data-mk-eintrag]', l => Object.fromEntries(l.map(e => [e.innerText.match(/(Vorn \d+|Ziel \w+)/)?.[1], e.dataset.mkEintrag])));

  // B3: Sprung von außen (?tag=&id=, wie aus der Glocke/„Als Nächstes“): Eintrag in der Liste sichtbar, in ihrer Mitte, und im Fenster
  const pruefeSprung = async (wer, mussRollen = true) => {
    await p.waitForTimeout(700);
    const r = await p.evaluate((id) => { const l = document.querySelector('[data-mk-liste]'), e = l?.querySelector(`[data-mk-eintrag="${CSS.escape(id)}"]`); if (!l || !e) return null;
      const lr = l.getBoundingClientRect(), er = e.getBoundingClientRect();
      return { inListe: er.top >= lr.top - 1 && er.bottom <= lr.bottom + 1, mitte: Math.abs((er.top + er.bottom) / 2 - (lr.top + lr.bottom) / 2), lh: lr.height, rollt: l.scrollHeight > l.clientHeight + 1,
        imBild: er.top >= 0 && er.bottom <= innerHeight }; }, ids[wer]);
    if (mussRollen) soll(r && r.rollt, `B3: Liste rollt in sich (Voraussetzung, ${wer})`);
    soll(r && r.inListe, `B3: „${wer}“ steht nach dem Sprung im sichtbaren Teil der Liste`);
    soll(r && r.mitte <= Math.max(40, r.lh * 0.25), `B3: „${wer}“ steht in der Mitte der Liste (Abstand ${r && Math.round(r.mitte)} px)`);
    soll(r && r.imBild, `B3: „${wer}“ ist im Fenster zu sehen`);
  };
  await p.goto(`${URL}?tag=${t(25)}&id=${encodeURIComponent(ids['Ziel Physio'])}`); await p.waitForSelector('[data-mk-liste]');
  // ?tag zeigt den Zeitraum (Monat); „Alle offenen“ wäre auch möglich – geprüft wird, was der Sprung gibt.
  await pruefeSprung('Ziel Physio');
  // Tipp auf einen Balken im Monat (zeigeEintrag des Klons) und auf einen Tag
  await p.evaluate(() => scrollTo(0, 0));
  await p.locator(`[data-mk-balken="${ids['Ziel Zahnarzt']}"]`).first().click().catch(() => {});
  // Ab Familienakte 2.28.100 wählt der Tipp auf einen Balken den Tag (Liste „Tag“, rollt dann meist nicht); vorher sprang die Liste im Zeitraum.
  await pruefeSprung('Ziel Zahnarzt', false);
  await p.evaluate(() => scrollTo(0, 0)); await p.setViewportSize({ width: 1280, height: 560 });
  await p.locator('[data-mk-umfang=zeitraum]').click(); await p.locator(`[data-mk-tag="${t(25)}"]`).first().click(); await p.waitForTimeout(500);
  soll(await p.evaluate(() => { const k = document.querySelector('.mk-tag-kopf'), e = document.querySelector('[data-mk-liste] [data-mk-eintrag]'); if (!k || !e) return false;
    return k.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().bottom <= innerHeight; }), 'B3: Tipp auf einen Tag bringt Kopf der Liste und den Eintrag ins Bild (niedriges Fenster)');
  await p.setViewportSize({ width: 1280, height: 760 });

  // B4: zwei Einträge mit derselben Kennung an verschiedenen Tagen (so in Klaus' Akte nach dem Backup-Einlesen) – Stift und Erledigt am zweiten
  if (!NUR_HUELLE) {
    await p.evaluate(async ({ a, z }) => {
      const finde = async (dir) => { for await (const [n, h] of dir.entries()) { if (h.kind === 'file' && n === 'Familienakte_Register.json') return { dir, h }; if (h.kind === 'directory') { const r = await finde(h); if (r) return r; } } return null; };
      const { h } = await finde(await navigator.storage.getDirectory()); const reg = JSON.parse(await (await h.getFile()).text());
      const alt = reg.records.find(r => r.id === z); alt.id = a; // „Ziel Zahnarzt“ bekommt die Kennung von „Ziel Physio“
      for (const rel of reg.relations || []) { if (rel.fromId === z) rel.fromId = a; if (rel.toId === z) rel.toId = a; }
      const w = await h.createWritable(); await w.write(JSON.stringify(reg)); await w.close();
    }, { a: ids['Ziel Physio'], z: ids['Ziel Zahnarzt'] });
    await p.goto(`${URL}?tag=${t(26)}`); await p.waitForSelector('[data-mk-liste]'); await p.waitForTimeout(600);
    const zeile = p.locator('[data-mk-liste] [data-mk-eintrag]', { hasText: 'Ziel Zahnarzt' }).first();
    await zeile.locator('[data-mk-aendern]').click(); await p.waitForTimeout(500);
    const v = await p.locator('.modal-backdrop').last().locator('input').first().inputValue().catch(() => '?');
    soll(v === 'Ziel Zahnarzt', `B4: Stift an „Ziel Zahnarzt“ (gleiche Kennung wie „Ziel Physio“) öffnet ihn (Fenster: ${v})`);
    await p.locator('.modal-backdrop').last().locator('button', { hasText: /Abbrechen|Schließen/ }).first().click().catch(() => p.keyboard.press('Escape')); await p.waitForTimeout(300);
    await zeile.locator('[data-mk-erledigt]').evaluate(e => e.click()); await p.waitForTimeout(1200);
    const fertig = await p.$$eval('[data-mk-eintrag]', l => l.filter(e => e.classList.contains('mk-fertig')).map(e => e.innerText.match(/Ziel \w+/)?.[0]));
    soll(fertig.includes('Ziel Zahnarzt') && !fertig.includes('Ziel Physio'), `B4: Erledigt am zweiten trifft den zweiten (erledigt: ${fertig.join(', ') || '–'})`);
  }
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`kalender-sprung: ${gruen} grün, ${rot.length} rot${GEGEN ? ` (GEGEN=${GEGEN})` : ''}`); for (const r of rot) console.log('  ROT: ' + r);
  process.exit(rot.length ? 1 : 0);
})();
