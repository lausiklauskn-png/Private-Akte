// Probe: Auf dem Knopf steht, was ein Tipp tut – nicht, was gerade ist (Klaus 10.12.2026).
// „Was ich beim Klicken auf einen Knopf erwarte, muss auf dem Knopf stehen – nicht, was gerade ist.“
// Geprüft in der Hülle: Mikrofon am Suchfeld und im Co-Piloten (hört zu → „Zuhören beenden“), Gesundheit im Co-Piloten
// („Gesundheit freigeben“/„Gesundheit verdecken“), Auge/Stift/Vorschau an einer Unterlage („… schließen“, wenn offen),
// kein Knopf der Hülle zeigt die Sprache, die schon gilt. Sprachknopf mit Ziel in beiden Sprachen: Tresor-Leser aus dem Klon
// der Familienakte (EN bei Deutsch, DE bei Englisch). Sprachknopf von Workflow PDF (vier Sprachen): kommt mit dem Pin von WP 1.2.3 –
// bis dahin steht er als „wartet“ in der Ausgabe und zählt nicht; ab 1.2.3 muss er grün sein.
// Vorher: python3 -m http.server 8765 im Repo. Gegenproben: GEGEN=1 alte Beschriftungen (Zustand statt Handlung) → rot;
// GEGEN=2 ein Knopf „DE“ in der Kopfleiste der Hülle → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const wurzel = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [], wartet = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let app = fs.readFileSync(path.join(wurzel, 'app.js'), 'utf8'), cop = fs.readFileSync(path.join(wurzel, 'copilot.js'), 'utf8');
  if (process.env.GEGEN === '1') {
    app = app.replace("const t = an ? 'Zuhören beenden' : 'Sprechen';", "const t = 'Sprechen';")
      .replace("aria-label=\"${sb ? 'Steckbrief schließen' : 'Ansehen'}\"", 'aria-label="Ansehen"');
    cop = cop.replace("${gesFrei ? 'Gesundheit verdecken' : 'Gesundheit freigeben'}", "${gesFrei ? 'Gesundheit frei' : 'Gesundheit verdeckt'}")
      .replace("k.setAttribute('aria-label', an ? 'Zuhören beenden' : 'Sprechen');", '');
  }
  for (const [name, w, h] of [['handy', 390, 800], ['pc', 1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'de-DE' });
    await ctx.route('**/app.js*', r => r.request().url().includes('/klone/') ? r.continue() : r.fulfill({ contentType: 'text/javascript', body: app }));
    await ctx.route('**/copilot.js*', r => r.fulfill({ contentType: 'text/javascript', body: cop }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, r => r.abort());
    // Gestellte Spracherkennung, die hört, bis sie beendet wird (wie „Android“ fortlaufend).
    await ctx.addInitScript(() => {
      class G { constructor() { this.lang = 'de-DE'; } start() { setTimeout(() => this.onstart && this.onstart(), 20); }
        stop() { setTimeout(() => this.onend && this.onend(), 5); } abort() { this.stop(); } }
      window.SpeechRecognition = G; window.webkitSpeechRecognition = G;
    });
    if (process.env.GEGEN === '2') await ctx.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
      const k = document.querySelector('header') || document.body; const x = document.createElement('button'); x.textContent = 'DE'; x.className = 'rund'; k.appendChild(x); }));
    const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
    await p.goto('http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 60000 });

    // ── Kein Knopf der Hülle zeigt die Sprache, die schon gilt ─────────────────────────────────────────────────────────────
    const sprachKnoepfe = await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.offsetParent && /^(DE|Deutsch|🌐?\s*DE)$/i.test(x.textContent.trim())).length);
    soll(sprachKnoepfe === 0, `${name}: kein Knopf der Hülle zeigt „DE“/„Deutsch“, wenn Deutsch schon gilt (${sprachKnoepfe})`);

    // ── Mikrofon am Suchfeld ─────────────────────────────────────────────────────────────────────────────────────────────
    const mk = '[data-a=suche-mikro]', lab = s => p.getAttribute(s, 'aria-label');
    soll(await lab(mk) === 'Sprechen', `${name}: Suchfeld-Mikrofon vorher „Sprechen“ (${await lab(mk)})`);
    await p.click(mk); await p.waitForSelector(mk + '.an', { timeout: 4000 }).catch(() => {});
    const beimHoeren = await lab(mk), tippHoeren = await p.getAttribute(mk, 'data-tipp');
    soll(beimHoeren === 'Zuhören beenden' && tippHoeren === 'Zuhören beenden', `${name}: Suchfeld-Mikrofon hört zu → „Zuhören beenden“ (${beimHoeren} / ${tippHoeren})`);
    await p.click(mk); await p.waitForFunction(s => !document.querySelector(s + '.an'), mk, { timeout: 4000 }).catch(() => {});
    soll(await lab(mk) === 'Sprechen', `${name}: Suchfeld-Mikrofon danach wieder „Sprechen“ (${await lab(mk)})`);

    // ── Co-Pilot: Gesundheit und Mikrofon ─────────────────────────────────────────────────────────────────────────────────
    await p.evaluate(() => A.ki()); await p.waitForSelector('#cp [data-c=ges-schalter]', { timeout: 20000 });
    const ges = () => p.locator('#cp [data-c=ges-schalter]').innerText();
    soll(await ges() === 'Gesundheit freigeben', `${name}: Gesundheit verdeckt → Knopf „Gesundheit freigeben“ (${await ges()})`);
    await p.click('#cp [data-c=ges-schalter]');
    soll(await ges() === 'Gesundheit verdecken', `${name}: Gesundheit frei → Knopf „Gesundheit verdecken“ (${await ges()})`);
    await p.click('#cp [data-c=ges-schalter]');
    soll(await ges() === 'Gesundheit freigeben', `${name}: zurück → „Gesundheit freigeben“ (${await ges()})`);
    await p.waitForSelector('#cp-mikro');
    soll(await lab('#cp-mikro') === 'Sprechen', `${name}: Co-Pilot-Mikrofon vorher „Sprechen“`);
    await p.click('#cp-mikro'); await p.waitForSelector('#cp-mikro.an', { timeout: 4000 }).catch(() => {});
    soll(await lab('#cp-mikro') === 'Zuhören beenden', `${name}: Co-Pilot-Mikrofon hört zu → „Zuhören beenden“ (${await lab('#cp-mikro')})`);
    await p.click('#cp-mikro'); await p.waitForFunction(() => !document.querySelector('#cp-mikro.an'), null, { timeout: 4000 }).catch(() => {});
    soll(await lab('#cp-mikro') === 'Sprechen', `${name}: Co-Pilot-Mikrofon danach wieder „Sprechen“ (${await lab('#cp-mikro')})`);
    await p.evaluate(() => document.querySelector('#cp [data-c=zu]')?.click());

    // ── Auge an einer Unterlage: offen → „Steckbrief schließen“ ──────────────────────────────────────────────────────────
    const id = await p.evaluate(async () => {
      const d = await window.PrivateAkteTresor.ablegen(new File(['Knopf-Probe'], 'Knopf-Probe.txt', { type: 'text/plain' }), { bereich: 'Sonstiges', datum: null, titel: 'Knopf-Probe', notiz: null });
      await echtLaden(); s.ansicht = 'eingang'; mainZeigen(); return d.id; });
    const auge = `[data-a=echt-auge][data-id="${id}"]`;
    await p.waitForSelector(auge, { timeout: 10000 }).catch(() => {});
    soll(await lab(auge) === 'Ansehen', `${name}: Auge zu → „Ansehen“ (${await lab(auge)})`);
    await p.evaluate(sel => document.querySelector(sel).click(), auge); await p.waitForTimeout(300);
    soll(await lab(auge) === 'Steckbrief schließen', `${name}: Auge offen → „Steckbrief schließen“ (${await lab(auge)})`);
    await p.evaluate(sel => document.querySelector(sel).click(), auge); await p.waitForTimeout(300);
    soll(await lab(auge) === 'Ansehen', `${name}: Auge wieder zu → „Ansehen“ (${await lab(auge)})`);
    await p.evaluate(async i => { await window.PrivateAkteTresor.aussortieren?.([i]); }, id).catch(() => {});

    soll(!fehler.length, `${name}: keine Fehler (${fehler.join(' | ')})`);
    await ctx.close();
  }

  // ── Sprachknopf mit Ziel, beide Sprachen: Tresor-Leser aus dem Klon der Familienakte ─────────────────────────────────────
  for (const [loc, vorher, nachher] of [['de-DE', 'EN', 'DE'], ['en-US', 'DE', 'EN']]) {
    const ctx = await b.newContext({ locale: loc }); const p = await ctx.newPage();
    await p.goto('http://localhost:8765/klone/familienakte/public/tresor-leser/tresor-leser.html');
    const t1 = (await p.textContent('#sprache')).trim(), l1 = await p.evaluate(() => document.documentElement.lang);
    soll(t1 === vorher, `Tresor-Leser ${l1}: Sprachknopf zeigt das Ziel „${vorher}“ (${t1})`);
    await p.click('#sprache');
    const t2 = (await p.textContent('#sprache')).trim(), l2 = await p.evaluate(() => document.documentElement.lang);
    soll(t2 === nachher && l2 !== l1, `Tresor-Leser nach dem Tipp (${l2}): Sprachknopf zeigt „${nachher}“ (${t2})`);
    await ctx.close();
  }

  // ── Sprachknopf von Workflow PDF (vier Sprachen → „🌐 Sprache“): gilt ab dem Pin 1.2.3 ───────────────────────────────────
  const wpFassung = JSON.parse(fs.readFileSync(path.join(wurzel, 'klone/workflow-pdf/package.json'), 'utf8')).version;
  const abWp = v => v.split('.').map(Number).reduce((a, x, i) => a || (x !== [1, 2, 3][i] ? (x > [1, 2, 3][i] ? 1 : -1) : 0), 0) >= 0;
  {
    const ctx = await b.newContext({ locale: 'de-DE' }); const p = await ctx.newPage();
    await p.goto('http://localhost:8765/klone/workflow-pdf/index.html'); await p.waitForSelector('#btnSprache', { timeout: 20000 });
    const t = (await p.textContent('#btnSprache')).trim();
    const ok = !/^(DE|Deutsch)$/i.test(t);
    if (abWp(wpFassung)) soll(ok, `Workflow PDF ${wpFassung}: Sprachknopf zeigt nicht die geltende Sprache (${t})`);
    else wartet.push(`Workflow PDF ${wpFassung}: Sprachknopf zeigt „${t}“ – kommt mit dem Pin 1.2.3 (Quelle Workflow PDF)`);
    await ctx.close();
  }
  await b.close();
  console.log(`${gruen} grün, ${rot.length} ROT`); for (const r of rot) console.log('  ROT', r); for (const x of wartet) console.log('  wartet', x);
  process.exit(rot.length ? 1 : 0);
})();
