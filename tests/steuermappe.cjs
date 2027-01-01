// Probe „Steuermappe“ (08.12.2026, Bausitzung H; wie Familienakte Bausitzung D): Vorschlag → „Ja“, Beleg von Hand über „Für die Steuer“,
// Kacheln, ZIP („Als PDF + Tabelle speichern“), Übergabe an BookLedgerPro über den gestellten Pro-Tresor (Reihenfolge, bezug, JSON zuletzt),
// JSON mit Quelle „private-akte“ und Kennungen „pa-…“. Erfundene Belege. Vorher: python3 -m http.server 8765; dann node tests/steuermappe.cjs.
// Gegenprobe GEGEN=1: tresor.js ohne die Kennungen der Akte (fa- bliebe) → rot.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const GEGEN = process.env.GEGEN || '';
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext({ viewport: { width: 1000, height: 860 } });
  if (GEGEN === '1') { let js = fs.readFileSync(path.join(__dirname, '..', 'tresor.js'), 'utf8'); const a = '.replace(/^fa-/,"pa-")'; if (!js.includes(a)) throw new Error('Gegenprobe greift nicht');
    js = js.replace(a, '.replace(/^nie-/,"pa-")'); await ctx.route('**/tresor.js*', r => r.fulfill({ contentType: 'text/javascript', body: js })); }
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  const ids = await p.evaluate(async () => { const t = window.PrivateAkteTresor;
    const leg = async (name, text, datum) => { const r = await t.ablegen(new File([text], name, { type: 'text/plain' }), { bereich: 'Finanzen & Konten', datum, titel: null, notiz: null, text }); return r.id || (r.document && r.document.id); };
    return { spende: await leg('Zuwendungsbestaetigung-Verein.txt', 'Zuwendungsbestätigung des Vereins Beispiel e. V. über eine Geldzuwendung von 50,00 EUR am 14.03.2025.', '2025-03-14'),
      buch: await leg('Rechnung-Buchladen.txt', 'Buchladen Beispiel. Rechnung vom 02.04.2025. Fachbuch Steuerrecht 42,90 EUR.', '2025-04-02'),
      fremd: await leg('Einkaufszettel.txt', 'Milch, Brot, Äpfel', '2025-05-01') }; });
  await p.evaluate(() => { sm.jahr = 2025; return fSteuer(true); }); await p.waitForSelector('[data-sm-kacheln]');
  soll(await p.locator(`[data-sm-frage="${ids.spende}"]`).count() === 1, 'Zuwendungsbestätigung steht unter „Zum Bestätigen“');
  soll(await p.evaluate(() => PrivateAkteTresor.steuer.jahre(sm.docs).includes(2025)), 'ein älteres Jahr steht zur Wahl, auch wenn dort erst Vorschläge warten');
  { const n = await p.evaluate(() => { const st = PrivateAkteTresor.steuer; let n = 0; const docs = sm.docs.map(d => Object.defineProperty({ ...d }, 'text', { get: () => { n++; return d.text; } })); st.jahre(docs); st.mappe(docs, 2025); const einmal = n; for (const j of [2024, 2025, 2026]) { st.jahre(docs); st.mappe(docs, j); } const danach = n, sit = st.situation(); st.situationSetzen({ ...sit, rente: !sit.rente }); st.mappe(docs, 2025); const anders = n; st.situationSetzen(sit); return { einmal, danach, anders }; });
    soll(n.einmal > 0 && n.danach === n.einmal && n.anders === 2 * n.einmal, `die Texte werden je Bestand und Situation einmal gelesen (${JSON.stringify(n)})`); }
  soll(await p.locator(`[data-sm-frage="${ids.fremd}"]`).count() === 0, 'Einkaufszettel wird nicht vorgeschlagen');
  await p.click(`[data-sm-frage="${ids.spende}"] [data-a=sm-ja]`); await p.waitForFunction(id => !document.querySelector(`[data-sm-frage="${id}"]`) && document.querySelector('[data-sm-kacheln]'), ids.spende, { timeout: 8000 }).catch(() => {});
  soll(/1 · 50,00\s€/.test(await p.locator('[data-k=spenden] .sm-zahl').textContent().catch(() => '')), 'Kachel „Spenden & Beiträge“: 1 · 50,00 €');
  // von Hand über den Steckbrief-Weg „Für die Steuer“: Arbeit & Pendeln, 42,90
  await p.evaluate(id => { sm.vonSteckbrief = false; return fSteuerBeleg(id, true); }, ids.buch); await p.waitForSelector('[data-form=steuer]');
  await p.selectOption('[data-form=steuer] [name=jahr]', '2025'); await p.selectOption('[data-form=steuer] [name=kategorie]', 'arbeit'); await p.fill('[data-form=steuer] [name=betrag]', '42,90');
  await p.click('[data-form=steuer] button[type=submit]'); await p.waitForSelector('[data-sm-kacheln]');
  soll(/1 · 42,90\s€/.test(await p.locator('[data-k=arbeit] .sm-zahl').textContent().catch(() => '')), 'Kachel „Arbeit & Pendeln“: 1 · 42,90 €');
  // Steckbrief-Knopf
  const knopf = await p.evaluate(async id => { await echtLaden(); return echtSteckbrief((echt.liste || []).find(d => d.id === id)); }, ids.buch);
  soll(/data-a="sm-steuer"[^>]*>Steuermappe 2025</.test(knopf), 'Steckbrief zeigt „Steuermappe 2025“');
  // JSON
  const j = await p.evaluate(async () => { const st = window.PrivateAkteTresor.steuer; return st.json(st.mappe(await st.dokumente(), 2025), []); });
  soll(j.art === 'steuermappe' && j.fassung === 1 && j.quelle === 'private-akte' && j.jahr === 2025, `JSON: Art, Fassung, Quelle „private-akte“ (${j.quelle})`);
  soll(j.posten.length === 2 && j.posten.every(x => /^pa-/.test(x.id)), `Posten-Kennungen „pa-…“ (${j.posten.map(x => x.id.slice(0, 3)).join(',')})`);
  const sp = j.posten.find(x => x.steuerart === 'spenden'), wk = j.posten.find(x => x.steuerart === 'werbungskosten');
  soll(sp && sp.cent === 5000 && sp.richtung === 'aus' && sp.anlage === 'Sonderausgaben', 'Spende 5000 Cent, Sonderausgaben');
  soll(wk && wk.cent === 4290 && wk.anlage === 'N' && wk.unterart === 'arbeitsmittel', 'Fachbuch 4290 Cent, Anlage N, Arbeitsmittel');
  // ZIP
  await p.evaluate(() => { window.__geben = []; window.geben = async (blob, name) => { window.__geben.push({ name, groesse: blob.size, text: new TextDecoder('latin1').decode(new Uint8Array(await blob.arrayBuffer())) }); }; });
  await p.click('[data-a=sm-zip]'); await p.waitForFunction(() => window.__geben.length === 1, null, { timeout: 15000 }).catch(() => {});
  const zip = await p.evaluate(() => window.__geben[0] && { name: window.__geben[0].name, g: window.__geben[0].groesse, hat: ['Steuermappe_2025.pdf', 'Steuermappe_2025.csv', 'steuermappe-2025.json', 'Belege/'].every(n => window.__geben[0].text.includes(n)) });
  soll(zip && zip.name === 'Steuermappe_2025.zip' && zip.hat, `ZIP mit PDF, Tabelle, JSON und Belegen (${zip && zip.name})`);
  // An BookLedger (gestellter Pro-Tresor)
  await p.evaluate(() => { window.__send = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { PaTresor: { zustand: async () => ({ status: 'offen' }), eingang: async () => ({ items: [] }),
    senden: async (o) => { const bytes = Uint8Array.from(atob(o.data), c => c.charCodeAt(0)); const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(x => x.toString(16).padStart(2, '0')).join('');
      window.__send.push({ ziel: o.ziel, bezug: o.bezug, name: o.name, id: o.transferId, doc: o.documentId, json: /\.json$/.test(o.name) ? new TextDecoder().decode(bytes) : null }); return { entryId: 'e' + window.__send.length, sha256: sha, size: bytes.length, stand: 'weitergegeben' }; } } } }; return fSteuer(true); });
  await p.waitForSelector('[data-a=sm-blp]'); await p.click('[data-a=sm-blp]'); await p.waitForFunction(() => /liegt im Tresor für BookLedger bereit/.test(document.getElementById('toast').textContent), null, { timeout: 15000 }).catch(() => {});
  const s = await p.evaluate(() => window.__send);
  // Belege hier als .txt – BookLedgerPro nimmt über diesen Weg nur PDF, Bilder und .eml; die Meldung nennt sie.
  soll(s.length === 3 && s.every(x => x.ziel === 'bookledgerpro' && x.bezug === 'steuermappe-2025'), `drei Übergaben an bookledgerpro mit bezug steuermappe-2025 (${s.length})`);
  soll(/Nicht weitergegeben: .*Rechnung-Buchladen\.txt/.test(await p.evaluate(() => document.getElementById('toast').textContent)), 'Meldung nennt, was nicht weitergegeben wurde');
  soll(s.length && s[s.length - 1].name === 'steuermappe-2025.json' && s[s.length - 2].name === 'Steuermappe_2025.csv' && s[s.length - 3].name === 'Steuermappe_2025.pdf', 'Reihenfolge: Belege, PDF, CSV, JSON zuletzt');
  const gesendet = s.length ? JSON.parse(s[s.length - 1].json || '{}') : {};
  soll(gesendet.quelle === 'private-akte' && (gesendet.posten || []).every(x => /^pa-/.test(x.id) && x.beleg && /^[a-f0-9]{64}$/.test(x.beleg.sha256 || '')), 'gesendete JSON: Quelle, Kennungen, Prüfsummen der Belege');
  // nochmal geben = dieselben Kennungen (wiederholbar), nichts „ersetzt“
  const j2 = await p.evaluate(async () => { const st = window.PrivateAkteTresor.steuer; return st.json(st.mappe(await st.dokumente(), 2025), []); });
  soll(j2.posten.every(x => !x.ersetzt) && j2.posten.map(x => x.id).sort().join() === j.posten.map(x => x.id).sort().join(), 'erneut: gleiche Kennungen, kein „ersetzt“');
  // Korrektur → neuer Posten mit „ersetzt“
  await p.evaluate(async id => { await window.PrivateAkteTresor.steuer.setzen(id, { stand: 'ja', jahr: 2025, kategorie: 'arbeit', cent: 4990 }); }, ids.buch);
  const j3 = await p.evaluate(async () => { const st = window.PrivateAkteTresor.steuer; return st.json(st.mappe(await st.dokumente(), 2025), []); });
  const neu = j3.posten.find(x => x.cent === 4990);
  soll(neu && /^pa-/.test(neu.ersetzt || '') && neu.ersetzt === wk.id, `Korrektur trägt „ersetzt“ = alter Posten (${neu && neu.ersetzt})`);
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`Steuermappe: ${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
