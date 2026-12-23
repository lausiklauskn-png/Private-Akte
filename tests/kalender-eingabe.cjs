// Probe „Ein Eingabefenster am Kalender“ (0.9.34, Klaus 04.12.2026, Familienakte 2.28.99): Glocke, Buch und Notizen öffnen DASSELBE Fenster
// mit der passenden Art vorgewählt; die Chips schalten nur die Art (kein Seitenwechsel); Tagebuch speichert ohne Schlüsselwort. Der Kern
// (lib/kalender-eingabe.ts) kommt byte-gleich aus dem Klon der Familienakte. Vorher: python3 -m http.server 8765 im Repo-Ordner; dann
// node tests/kalender-eingabe.cjs. Gegenprobe GEGEN=1: der Kalender-Bau von 0.9.33 (ab 0.9.35 Glocke nicht mehr im Kasten) (git HEAD von main vor dieser Fassung) → rot.
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  if (GEGEN === '1') { const alt = execSync('git show c3bf052:rahmen/kalender/kalender.js', { maxBuffer: 64 << 20 }).toString();
    await ctx.route('**/rahmen/kalender/kalender.js*', r => r.fulfill({ contentType: 'text/javascript', body: alt })); }
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rahmen/kalender/index.html')); await p.waitForSelector('[data-mein-kalender] [data-mk-neu]');
  const fenster = p.locator('[data-notiz-fenster]');
  const art = async () => (await fenster.count()) ? await fenster.locator('[data-notiz-art]').getAttribute('data-notiz-art').catch(() => null) : null;
  const zu = async () => { if (await fenster.count()) { await p.locator('[data-notiz-fertig]').click(); await fenster.waitFor({ state: 'detached', timeout: 5000 }).catch(() => {}); } };
  const auf = async (sel) => { const k = p.locator(sel).first(); if (!(await k.count())) return null; await k.click(); await fenster.waitFor({ timeout: 5000 }).catch(() => {}); const a = await art(); return a; };

  // 1) Drei Einstiege, ein Fenster, die passende Art vorgewählt
  // Glocke ist seit 0.9.35 nicht mehr im Kasten „Notizen“ (Klaus 04.12.); die Erinnerung öffnet ?notiz=1 (Leiste der Akte).
  soll((await p.locator('[data-pa-notizen] [data-notiz-knopf]').count()) === 0, 'keine Glocke im Kopf der Notizen (nur das Blatt)');
  await p.goto(((process.env.BASIS || 'http://localhost:8765/') + 'rahmen/kalender/index.html?notiz=1')); await fenster.waitFor({ timeout: 8000 }).catch(() => {});
  soll(await art() === 'erinnerung', '?notiz=1 (Glocke der Akte) öffnet das Fenster als „Erinnerung“');
  soll((await p.locator('[data-notiz-art-wahl="erinnerung"][aria-checked=true]').count()) === 1, 'Chip „Erinnerung“ ist gewählt'); await zu();
  soll(await auf('[data-pa-notizen] [data-pa-eingabe=notiz]') === 'notiz', 'Blatt (Kopf der Notizen) öffnet das Fenster als „Notiz“'); await zu();
  soll(await auf('[data-pa-kasten=tagebuch] [data-pa-eingabe=tagebuch]') === 'tagebuch', 'Buch (Kopf des Tagebuchs) öffnet das Fenster als „Tagebuch“'); await zu();
  soll(await p.locator('[data-mk-notizen]').isVisible().catch(() => false) && await p.locator('[data-mk-tagebuch]').isVisible().catch(() => false), 'Knöpfe „Notizen“ und „Tagebuch“ im Kalender stehen wie in der Familienakte');
  soll(await auf('[data-mk-notizen]') === 'notiz', 'Knopf „Notizen“ im Kalender öffnet das Fenster als „Notiz“'); await zu();
  soll(await auf('[data-mk-tagebuch]') === 'tagebuch', 'Knopf „Tagebuch“ im Kalender öffnet das Fenster als „Tagebuch“');

  // 2) Chips schalten nur die Art: Text bleibt, Fenster bleibt, die Seite wechselt nicht
  const eingabe = p.locator('[data-notiz-eingabe]');
  if (await fenster.count()) {
    await eingabe.fill('Spaziergang am Hafen, schönes Wetter'); await p.waitForTimeout(200);
    soll((await p.locator('[data-notiz-tagebuch-modus]').count()) === 1, 'Tagebuch ohne Schlüsselwort: Stimmungen statt Erinnerung');
    soll((await p.locator('[data-notiz-art-wahl]').count()) === 3, 'drei Chips: Erinnerung, Tagebuch, Notiz');
    soll((await p.locator('[data-notiz-art-wahl] svg').count()) === 3, 'Chips mit Linien-Symbol');
    await p.locator('[data-notiz-art-wahl=erinnerung]').click(); await p.waitForTimeout(200);
    soll(await art() === 'erinnerung' && (await eingabe.inputValue()) === 'Spaziergang am Hafen, schönes Wetter', 'Chip „Erinnerung“: Art gewechselt, Text bleibt im selben Fenster');
    soll((await p.locator('[data-notiz-tagebuch-modus]').count()) === 0, 'Art „Erinnerung“: kein Tagebuch-Teil');
    await p.locator('[data-notiz-art-wahl=tagebuch]').click(); await p.waitForTimeout(200);
    soll((await p.locator('[data-mein-kalender]').count()) === 1 && (await p.locator('[data-notiz-tagebuch]').count()) <= 1, 'kein Seitenwechsel durch die Chips');
    await p.locator('[data-notiz-stimmung="4"]').click(); await p.locator('[data-notiz-speichern]').click(); await p.locator('[data-notiz-eintrag]').waitFor({ timeout: 10000 }).catch(() => {});
    soll(/Tagebuch/.test(await p.locator('[data-notiz-liste]').innerText().catch(() => '')), 'gespeichert als Tagebucheintrag');
    await zu();
  } else soll(false, 'Fenster „Tagebuch“ ging nicht auf');

  // 3) Notiz ohne Erinnerung: kein Teil „Erinnern lassen“, außer der Text will erinnert werden
  if (await auf('[data-pa-notizen] [data-pa-eingabe=notiz]') === 'notiz') {
    await eingabe.fill('Schlüssel liegt beim Nachbarn'); await p.waitForTimeout(200);
    soll((await p.locator('[data-notiz-fenster] input[type=date]').count()) === 0 && (await p.locator('[data-notiz-tagebuch-modus]').count()) === 0, 'Notiz: weder Erinnerung noch Tagebuch');
    await eingabe.fill('Erinnere mich morgen um 9 Uhr an den Schlüssel'); await p.waitForTimeout(300);
    soll((await p.locator('[data-notiz-fenster] input[type=date]').count()) >= 1, 'Notiz mit „erinnere mich …“: „Erinnern lassen“ wird angeboten');
    await eingabe.fill(''); await zu();
  } else soll(false, 'Fenster „Notiz“ ging nicht auf');

  // 4) Gespeichertes landet im Kasten „Tagebuch“ (ohne Schlüsselwort im Text)
  await p.locator('[data-pa-kasten-knopf=tagebuch]').click(); await p.locator('[data-pa-tagebuch]').waitFor({ timeout: 8000 }).catch(() => {});
  soll(/Spaziergang am Hafen/.test(await p.locator('[data-pa-tagebuch]').innerText().catch(() => '')), 'Kasten „Tagebuch“ zeigt den Eintrag');
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`kalender-eingabe: ${gruen} grün, ${rot.length} rot${GEGEN ? ` (GEGEN=${GEGEN})` : ''}`); for (const r of rot) console.log('  ROT: ' + r);
  process.exit(rot.length ? 1 : 0);
})();
