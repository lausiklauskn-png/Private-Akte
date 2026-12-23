// Probe: Mikrofon im Co-Piloten (Klaus 02.12.2026, Gerätetest: „die Spracheingabe in der KI-Bubble geht nicht“).
// Gestellt: die Spracherkennung (hört einmal, sagt einen Satz, endet – wie Androids Sprachfenster). Vorher: python3 -m http.server 8765.
// Gegenprobe GEGEN=1: der alte Aufruf `sitzung.start()` ohne Text kommt zurück – dann muss es rot werden.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  let quelle = fs.readFileSync(path.join(__dirname, '..', 'copilot.js'), 'utf8');
  if (process.env.GEGEN === '1') quelle = quelle.replace("try { sitzung.start('', false); } catch (err) { mikroAus(); toast('Das Mikrofon ließ sich nicht starten.'); }", 'sitzung.start();');
  for (const [name, w, h] of [['handy', 390, 800], ['pc', 1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route('**/copilot.js*', r => r.fulfill({ contentType: 'text/javascript', body: quelle }));
    await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|api\.anthropic\.com/, r => r.abort());
    await ctx.addInitScript(() => {
      class G { constructor() { this.lang = 'de-DE'; } start() { setTimeout(() => { this.onstart && this.onstart();
        this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'Wann läuft die Versicherung ab' }], { isFinal: true })] });
        this.onend && this.onend(); }, 30); } stop() { setTimeout(() => this.onend && this.onend(), 5); } abort() { this.stop(); } }
      G.prototype.oneShot = true; window.SpeechRecognition = G; window.webkitSpeechRecognition = G;
    });
    const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
    await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForSelector('.suche');
    await p.evaluate(() => A.ki()); await p.waitForSelector('#cp-mikro', { timeout: 15000 });
    await p.fill('#cp-feld', 'Bitte');
    await p.click('#cp-mikro');
    const wert = await p.waitForFunction(() => /Versicherung/.test(document.getElementById('cp-feld').value) && document.getElementById('cp-feld').value, null, { timeout: 4000 }).then(h => h.jsonValue()).catch(() => '');
    soll(/Versicherung/.test(wert), `${name}: gesprochener Satz kommt ins Feld des Co-Piloten (${JSON.stringify(wert)})`);
    soll(/^Bitte /.test(wert), `${name}: schon Getipptes bleibt davor stehen (${JSON.stringify(wert)})`);
    soll(!(await p.$('#cp-mikro.an')), `${name}: Mikrofon geht danach wieder aus`);
    soll(!fehler.length, `${name}: keine Fehler (${fehler.join(' | ')})`);
    await ctx.close();
  }
  await b.close();
  console.log(`${gruen} grün, ${rot.length} ROT`); for (const r of rot) console.log('  ROT', r);
  process.exit(rot.length ? 1 : 0);
})();
