// Rahmen-Probe (Abgleich mit der Familienakte 2.28.107, Bausitzung C „Rahmen“, dort tests/ui/rahmen-ueberlauf.test.mjs – Messung unverändert übernommen):
// Klaus' Regel „Texte nie über den Rand, keine zusätzlichen Zeilen“. Misst bei 320/380/640/1000/1280 px jedes sichtbare Textelement auf Startseite,
// Unterlagen mit Steckbrief, Akten, Eingang, Tresor & Sicherung, ⋯-Menü und Steuermappe: Seite schiebt seitlich · Text über die Kante seines Kastens ·
// abgeschnitten ohne „…“ · Wort mitten im Wort umgebrochen · harter Zeilenwechsel. RAHMEN_BERICHT=1 listet alle Funde.
// Vorher: python3 -m http.server 8765; dann node tests/rahmen.cjs. Gegenprobe GEGEN=1: Titel der Unterlagen-Zeile ohne „…“, im Wort umgebrochen → rot;
// GEGEN=2: Kacheln im ⋯-Menü wie vor dem 08.12.2026 (overflow-wrap:anywhere, ohne lmPassen) → rot.
const { chromium } = require('playwright');
const GEGEN = process.env.GEGEN || '';
const messen = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const funde = [];
  const eins = (el) => { const t = (typeof el.className === "string" ? el.className.split(" ")[0] : "").slice(0, 30); return `${el.tagName.toLowerCase()}${t ? "." + t : ""}`; };
  const name = (el) => [el.parentElement?.parentElement, el.parentElement, el].filter((x) => x && x !== document.body).map(eins).join(">");
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(el); return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.05; };
  // Gewolltes seitliches Scrollen (Leisten, Tabellen, Fuß) und Absicht ausgenommen.
  const gewollt = (el) => { for (let p = el; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && !/(auto|scroll)/.test(s.overflowY)) return true; /* Private Akte: Listen rollen senkrecht in ihrer Karte – nur seitliche Leisten sind gewollt */ const pr = p.getBoundingClientRect(); if ((pr.width <= 1 && pr.height <= 1) || (s.clip && s.clip !== "auto") || s.clipPath === "inset(50%)") return true; if (p.hasAttribute("data-rahmen-frei") || p.closest?.("[hidden], dialog:not([open]), .sr-only, .visually-hidden, details:not([open]) > :not(summary)")) return true; } return false; };
  const rahmen = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); const bg = s.backgroundColor; if (parseFloat(s.borderLeftWidth) > 0 || parseFloat(s.borderRightWidth) > 0 || (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") || s.boxShadow !== "none") return p; } return document.documentElement; };

  if (document.documentElement.scrollWidth > vw + 1) {
    // wer schiebt? die breitesten Übeltäter nennen
    const breit = [...document.querySelectorAll("body *")].filter((el) => sichtbar(el) && !gewollt(el) && el.getBoundingClientRect().right > vw + 1).slice(-3);
    funde.push({ art: "Seite schiebt seitlich", wo: breit.map(name).join(" › ") || "?", text: `${document.documentElement.scrollWidth} > ${vw}` });
  }
  const textEls = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.nodeValue.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) { const el = n.parentElement; if (el && !/^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEXTAREA)$/.test(el.tagName)) textEls.add(el); }
  for (const el of textEls) {
    if (!sichtbar(el) || gewollt(el)) continue;
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 && r.top < -5000) continue;
    const text = (el.innerText || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 50);
    if (!text) continue;
    // 1) abgeschnitten ohne „…“
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      const ps = getComputedStyle(p);
      // Mit „…“ gekürzt = gewollt, der Text ist hier versorgt.
      if (/(hidden|clip)/.test(ps.overflowX) && ps.textOverflow === "ellipsis") break;
      if (/(hidden|clip)/.test(ps.overflowX) && p.scrollWidth > p.clientWidth + 1) {
        // nur zählen, wenn der Text selbst über die Innenkante von p hinausragt
        const range = document.createRange(); range.selectNodeContents(el); const tr = range.getBoundingClientRect(); const pr = p.getBoundingClientRect();
        if (tr.right > pr.right - parseFloat(ps.paddingRight) + 1.5 || tr.left < pr.left + parseFloat(ps.paddingLeft) - 1.5) { funde.push({ art: "abgeschnitten", wo: name(p), text }); }
        break;
      }
      if (p !== el && (parseFloat(ps.borderLeftWidth) > 0 || ps.backgroundColor !== "rgba(0, 0, 0, 0)")) break;
    }
    // 2) über die Kante des Kastens / der Seite
    {
      const range = document.createRange(); range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((x) => x.width > 0.5);
      const box = rahmen(el); const br = box === document.documentElement ? { left: 0, right: vw } : box.getBoundingClientRect();
      const ueber = rects.some((x) => x.right > br.right + 1 || x.left < br.left - 1) || rects.some((x) => x.right > vw + 1 || x.left < -1);
      let geschnitten = false; for (let p = el; p && p !== box; p = p.parentElement) if (/(hidden|clip)/.test(getComputedStyle(p).overflowX)) { geschnitten = true; break; }
      if (ueber && !geschnitten) funde.push({ art: "über die Kante", wo: `${name(el)} in ${name(box)}`, text });
    }
    // 3) Wort mitten im Wort umgebrochen; 4) harter Zeilenwechsel im Titel
    for (const n of el.childNodes) {
      if (n.nodeType !== 3) continue;
      const v = n.nodeValue;
      if (/\S\n\s*\S/.test(v) && /^(pre|pre-wrap|pre-line|break-spaces)$/.test(s.whiteSpace)) {
        const range = document.createRange(); range.selectNodeContents(n);
        if ([...range.getClientRects()].filter((x) => x.width > 0.5).length > 1) funde.push({ art: "Zeilenwechsel im Text", wo: name(el), text: v.trim().replace(/\n/g, "⏎").slice(0, 50) });
      }
      const re = /\S{4,}/g; let m;
      while ((m = re.exec(v))) {
        const wort = m[0]; if (/[-/@_.:\\]|^https?/.test(wort)) continue;
        const range = document.createRange(); range.setStart(n, m.index); range.setEnd(n, m.index + wort.length);
        const rs = [...range.getClientRects()].filter((x) => x.width > 0.5);
        if (rs.length > 1 && Math.abs(rs[0].top - rs[rs.length - 1].top) > 2) { funde.push({ art: "Wort umgebrochen", wo: name(el), text: wort }); break; }
      }
    }
  }
  // doppelte zusammenfassen
  const seen = new Set();
  return funde.filter((f) => { const k = `${f.art}|${f.wo}|${f.text}`; if (seen.has(k)) return false; seen.add(k); return true; });
});
(async () => {
  const b = await chromium.launch(); let gruen = 0; const rot = [];
  const soll = (ok, was) => { if (ok) gruen++; else rot.push(was); };
  const ctx = await b.newContext();
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, r => r.abort());
  const p = await ctx.newPage(); const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.setViewportSize({ width: 1000, height: 800 });
  await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector('#echt')?.dataset.bereit === '1', null, { timeout: 30000 });
  await p.evaluate(async () => { const t = window.PrivateAkteTresor;
    const leg = (name, bereich, titel) => t.ablegen(new File(['Probe ' + name], name, { type: 'text/plain' }), { bereich, datum: '2026-03-14', titel, notiz: 'Absender: Hausverwaltung Beispiel mit langem Namen GmbH · Art: Nebenkostenabrechnung' });
    await leg('Nebenkostenabrechnung_2025_Hausverwaltung_Beispiel_Wohnung_Erdgeschoss_links.txt', 'Haus & Wohnung', 'Nebenkostenabrechnung 2025 Hausverwaltung Beispiel Wohnung Erdgeschoss links');
    await leg('Versicherungsbestätigung.txt', 'Versicherungen', null); await leg('Eingang-Probe.txt', 'Sonstiges', null);
    const r = await t.ablegen(new File(['Handwerkerrechnung Malerbetrieb Beispiel mit sehr langem Namen GmbH, Lohnanteil 480,00 EUR, bezahlt am 03.02.2026'], 'Handwerkerrechnung_Malerbetrieb_Beispiel_Treppenhaus_und_Flur.txt', { type: 'text/plain' }), { bereich: 'Haus & Wohnung', datum: '2026-02-03', titel: null, notiz: null, text: 'Handwerkerrechnung Malerbetrieb, Lohnanteil 480,00 EUR, bezahlt am 03.02.2026' });
    await t.steuer.setzen(r.id || r.document.id, { stand: 'ja', jahr: 2026, kategorie: 'haus', cent: 48000, absender: 'Malerbetrieb Beispiel mit sehr langem Namen GmbH' });
    await echtLaden(); });
  if (GEGEN === '1') await p.addStyleTag({ content: '.ezeile .mitte strong{white-space:normal!important;overflow:visible!important;word-break:break-all!important;text-overflow:clip!important}' });
  if (GEGEN === '2') { await p.addStyleTag({ content: '.leistenmenue .lm-wort{overflow-wrap:anywhere!important;overflow:visible!important}' }); await p.evaluate(() => { window.lmPassen = () => {}; }); }
  const seiten = [
    ['Startseite', async () => { zu(); s.ansicht = 'start'; mainZeigen(); }],
    ['Unterlagen + Steckbrief', async () => { zu(); s.ansicht = 'start'; klapp.echt = 1; klapp.eliste = 1; mainZeigen(); const z = document.querySelector('#echt .ereihe, .ereihe'); if (z) z.click(); }],
    ['Akten', async () => { zu(); s.ansicht = 'akten'; mainZeigen(); }],
    ['Eingang', async () => { zu(); s.ansicht = 'eingang'; mainZeigen(); }],
    ['Tresor & Sicherung', async () => { s.ansicht = 'start'; mainZeigen(); fSicherung(); }],
    ['⋯-Menü', async () => { zu(); s.ansicht = 'start'; mainZeigen(); A.mehr(); }],
    ['Steuermappe', async () => { menueZu(); sm.jahr = 2026; sm.offen = 'haus'; await fSteuer(true); }],
  ];
  const alle = [];
  for (const w of [320, 380, 640, 1000, 1280]) {
    await p.setViewportSize({ width: w, height: 820 });
    for (const [name, los] of seiten) {
      await p.evaluate(`(${los.toString()})()`).catch(e => fehler.push(name + ': ' + e.message)); await p.waitForTimeout(250);
      await p.evaluate(() => window.scrollTo(0, 0));
      for (const f of await messen(p)) alle.push({ w, name, ...f });
      await p.evaluate(() => { try { menueZu(); } catch { /* kein Menü */ } zu(); });
    }
  }
  if (process.env.RAHMEN_BERICHT) for (const f of alle) console.log(`${f.w}px ${f.name}: ${f.art} – ${f.wo} „${f.text}“`);
  for (const w of [320, 380, 640, 1000, 1280]) for (const [name] of seiten) {
    const f = alle.filter(x => x.w === w && x.name === name);
    soll(!f.length, `${name} bei ${w}px: ${f.length} Funde${f.length ? ' – ' + f.slice(0, 3).map(x => `${x.art}: ${x.wo} „${x.text}“`).join(' | ') : ''}`);
  }
  soll(!fehler.length, 'keine Fehler auf der Seite: ' + fehler.join(' | '));
  await b.close();
  console.log(`Rahmen: ${gruen} grün${rot.length ? ', ' + rot.length + ' ROT:\n - ' + rot.join('\n - ') : ''}`); process.exit(rot.length ? 1 : 0);
})();
