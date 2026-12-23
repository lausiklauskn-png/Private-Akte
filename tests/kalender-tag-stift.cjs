// Abgleich 04.12.2026 (Klaus' Bild vom Tablet): Tag antippen zeigt nur den Tag (auch nach 2,5 s), Stift öffnet genau den Eintrag – im Tag und im Zeitraum.
// Vorher: python3 -m http.server 8765 im Repo-Ordner; dann node tests/kalender-tag-stift.cjs (gibt Zahlen aus, noch ohne grün/rot).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: +process.env.W || 1280, height: 900 } })).newPage();
  const f=[]; p.on('pageerror', e => f.push(e.message));
  await p.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rahmen/kalender/index.html')); await p.waitForSelector('[data-mk-neu]');
  const d = new Date(), t = n => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(n).padStart(2,'0')}`;
  const plan = [[5,'A5'],[7,'B7'],[14,'C14'],[14,'D14'],[17,'E17'],[17,'F17'],[17,'G17'],[18,'H18'],[18,'I18'],[25,'J25']];
  for (const [n, ti] of plan) { await p.locator(`[data-mk-tag="${t(n)}"]`).first().click(); await p.locator('[data-mk-neu]').click(); await p.locator('[data-mk-titel]').fill(ti); await p.locator('[data-mk-speichern]').click(); await p.locator('[data-mk-formular]').waitFor({ state: 'detached' }); }
  await p.locator('[data-mk-umfang=zeitraum]').click(); await p.waitForTimeout(300);
  for (const n of [17, 18, 14]) {
    await p.locator(`[data-mk-tag="${t(n)}"]`).first().click();
    const sofort = await p.locator('[data-mk-liste] [data-mk-eintrag]').count(); await p.waitForTimeout(2500);
    const spaeter = await p.locator('[data-mk-liste] [data-mk-eintrag]').count();
    const art = await p.locator('[data-mk-liste]').getAttribute('data-mk-liste');
    console.log(`Tag ${n}: sofort ${sofort}, nach 2,5 s ${spaeter} (${art})`);
    const st = p.locator('[data-mk-liste] [data-mk-eintrag]').first();
    const titel = (await st.innerText()).split('\n').slice(0,2).join(' ');
    const stift = st.locator('button[title*="ndern"], [data-mk-stift], .stift, button[aria-label*="bearbeiten" i]').first();
    if (await stift.count()) { await stift.click(); await p.waitForTimeout(500); const v = await p.locator('dialog, .modal, [role=dialog]').last().locator('input').first().inputValue().catch(()=>'?'); console.log(`  Stift an „${titel}“ → Fenster: ${v}`); await p.locator('.modal-backdrop').last().locator('button', {hasText:/Abbrechen|Schließen/}).first().click().catch(()=>p.keyboard.press('Escape')); await p.waitForTimeout(400); }
    await p.locator(`[data-mk-tag="${t(n)}"]`).first().click(); await p.waitForTimeout(300);
  }
  await p.locator('[data-mk-umfang=zeitraum]').click(); await p.waitForTimeout(300);
  const n = await p.locator('[data-mk-liste] [data-mk-eintrag]').count(); let falsch = 0;
  for (let i = 0; i < n; i++) { const z = p.locator('[data-mk-liste] [data-mk-eintrag]').nth(i); const ti = (await z.innerText()).match(/[A-J]\d+/)?.[0];
    await z.locator('button[aria-label*="ndern"], button[title*="ndern"], button[aria-label*="earbeiten"]').first().click(); await p.waitForTimeout(400);
    const v = await p.locator('.modal-backdrop').last().locator('input').first().inputValue().catch(()=>'?'); if (v !== ti) { falsch++; console.log(`  Zeitraum: Stift an ${ti} → ${v}`); }
    await p.locator('.modal-backdrop').last().locator('button', {hasText:/Abbrechen|Schließen/}).first().click().catch(()=>{}); await p.waitForTimeout(300); }
  console.log(`Zeitraum: ${n} Einträge, Stift falsch: ${falsch}`);
  console.log('Fehler:', f); await b.close(); process.exit(!n || falsch || f.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
