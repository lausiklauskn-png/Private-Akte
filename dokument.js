'use strict';
/* Dokumentansicht der Privaten Akte (0.9.59). Bedienung nach Workflow PDF Pro 1.0.30, Aussehen der Akte: schmaler Kopf, schwebende Werkzeugleiste,
   Markieren · Radieren · Notiz · Filter, Seiten ordnen, Zusammenführen. Ersetzt das frühere Lese-Fenster („Lesen und darin suchen“).
   Bausteine byte-gleich mit Pin unter vendor/dokument/ (WFPMarkieren, WFPZusammen, WFPZiehen, WFPPdfRein) – nie von Hand ändern (tools/dokument-bausteine.mjs).
   Grundsatz: das Original in der Akte bleibt, wie es ist. Jede Änderung liegt sofort als Entwurf im eigenen Speicher (T().dokument.entwurf) und wird
   beim Speichern oder Schließen eine neue, verknüpfte Fassung (src/dokument.ts). Klassisches Skript nach app.js. */
(() => {
  const KLEIN = () => innerWidth <= 700, BREIT_MAX = 1000, ZMIN = 0.25, ZMAX = 3, FARBE = { Gelb:'#ffe066', 'Grün':'#8ce99a', Blau:'#74c0fc', Rosa:'#f783ac', Orange:'#ffa94d' };
  const D = { offen:false, id:null, sitzung:null, bytes:null, pdf:null, info:[], keys:[], zoom:1, seite:1, geaendert:false, seitenNeu:false, stand:0, wz:null, filter:false, raster:false, ordnen:null, fund:[], fundNr:-1, woerter:[], sperre:false };
  const P2 = { rueck:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', text:'<path d="M4 7V4h11v3M9.5 4v14M7 18h5"/><path d="M19 8v12M17 8h4M17 20h4"/>', marker:'<path d="m9 15-4 4H3l3-5 9-10 5 5-10 9Z"/><path d="m13 6 5 5"/>', seiten:'<rect x="4" y="3" width="11" height="14" rx="1.5"/><path d="M8 21h10a2 2 0 0 0 2-2V8"/>', zusammen:'<path d="M4 4h7v7H4zM13 13h7v7h-7z"/><path d="M15 4h5v5M9 20H4v-5"/>',
    unter:'<path d="M7 4v7a5 5 0 0 0 10 0V4M5 21h14"/>', radier:'<path d="m4 15 9-10 7 6-8 9H8Z"/><path d="M12 20h8M9 10l7 6"/>', kopie:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>', filter:'<path d="M3 5h18l-7 8v6l-4 2v-8Z"/>',
    dreh:'<path d="M20 11a8 8 0 1 0-2 6"/><path d="M20 4v7h-7"/>', ausgabe:'<path d="M12 15V4m-4 4 4-4 4 4"/><path d="M5 12v7h14v-7"/>', ab:'<path d="M12 4v11m-4-4 4 4 4-4M5 20h14"/>', griff:'<circle cx="8" cy="9" r="1"/><circle cx="12" cy="9" r="1"/><circle cx="16" cy="9" r="1"/><circle cx="8" cy="14" r="1"/><circle cx="12" cy="14" r="1"/><circle cx="16" cy="14" r="1"/>' };
  const ik = n => P2[n] ? `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${P2[n]}</svg>` : ic(n), q = s => document.querySelector('#dok ' + s), Q = s => [...document.querySelectorAll('#dok ' + s)];
  const runden = (a, i, t, mehr = '') => `<button type="button" class="dk28" data-a="${a}" aria-label="${t}" title="${t}" ${mehr}>${ik(i)}</button>`;
  let marker = null, geladen = null, beob = null, meldZeit = 0, lauf = 0;

  /* ---------- Bausteine laden (erst beim ersten Öffnen) ---------- */
  const skript = src => new Promise((ja, nein) => { const s = document.createElement('script'); s.src = src; s.onload = ja; s.onerror = () => nein(new Error('Die Dokumentansicht ist nicht vollständig geladen. Bitte noch einmal öffnen.')); document.head.append(s); });
  function laden(){
    if (!geladen) geladen = (async () => {
      for (const n of ['pro-markieren', 'pro-zusammen']) if (!document.querySelector(`link[data-dok="${n}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.dok = n; l.href = `./vendor/dokument/${n}.css?v=${FASSUNG}`; document.head.insertBefore(l, document.querySelector('link[href*="dokument.css"]')); }
      await Promise.all([T().dokument.pdfjs(), T().dokument.pdfLib()]); if (!window.PDFLib) throw new Error('Die Dokumentansicht ist nicht vollständig geladen. Bitte noch einmal öffnen.');
      if (!window.WFPZiehen) await skript(`./vendor/dokument/pro-ziehen.js?v=${FASSUNG}`); if (!window.WFPZusammen) await skript(`./vendor/dokument/pro-zusammen.js?v=${FASSUNG}`); if (!window.WFPMarkieren) await skript(`./vendor/dokument/pro-markieren.js?v=${FASSUNG}`);
      gestell(); markerBinden();
    })().catch(e => { geladen = null; throw e; });
    return geladen;
  }
  function gestell(){
    if ($('dok')) return; const o = document.createElement('div'); o.id = 'dok'; o.className = 'dok'; o.hidden = true; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = `<header class="dok-kopf"></header><div class="dok-mitte"><nav class="dok-minis" aria-label="Seiten"></nav><div class="dok-flaeche" tabindex="-1"><div id="dokseiten"></div></div><aside id="dok-zf" hidden></aside></div>
      <div class="dok-raster" id="dok-raster" hidden></div><div class="dok-filter" id="dok-filter" hidden></div><div class="dok-unter" id="dok-unter" role="toolbar" aria-label="Werkzeug" hidden></div><div class="dok-leiste" id="dok-leiste" role="toolbar" aria-label="Werkzeuge"></div><div class="dok-meldung" id="dok-meldung" role="status" hidden></div>`;
    document.body.append(o);
    const f = q('.dok-flaeche'); f.addEventListener('scroll', () => { ortMessen(); }, { passive:true }); fingerZoom(f); leisteZiehen();
    addEventListener('resize', () => { if (D.offen) { neuMessen(); lage(); } });
  }
  /* ---------- Markieren: Baustein anschließen (einmal; er fragt je Schritt nach der Kennung des offenen Dokuments) ---------- */
  function markerBinden(){
    marker = window.WFPMarkieren.binden({ seitenWurzel:'#dokseiten', seitenElemente:() => D.offen ? Q('.dok-seite') : [], seitenInfo:() => D.info, bytes:() => D.bytes, pdf:() => D.pdf, kennung:() => D.offen && !D.zuGeht ? D.sitzung : null,
      stuecke:(i, k) => stuecke(i, k), meldung:(t, rueck) => { melden(t, rueck); gleichPruefen(); }, neuZeichnen:() => alleNeu(), zuSeite:(i, y) => zuSeite(i + 1, y), programm:'Private Akte', wahlGeaendert:() => { if (D.wz === 'markieren') unterZeigen(); },
      speichern:async (bytes, was, ausgang) => { if (D.sperre || ausgang !== D.bytes) throw new Error('Der Stand hat sich geändert.'); await standSetzen(bytes, {}); },
      geschlossen:{ lesen:geschlossenLesen, schreiben:geschlossenSchreiben, folge:nacheinander },
      notstand:{ merken:e => T().dokument.striche.merken({ ...e, k:idVon(e.k) }), druck:(nr, d) => T().dokument.striche.druck(nr, d), weg:nrn => T().dokument.striche.weg(nrn), lesen:() => T().dokument.striche.lesen() },
      geblieben:l => gebliebenZeigen(l) });
  }
  /* ---------- Ein Strich gehört zu seinem Dokument, auch wenn es schon zu ist (0.9.63) ----------
     Der Baustein kennt Dokumente nach der Sitzung (je Öffnen eine) oder, beim Nachtragen, nach der Unterlage. Was zu einem geschlossenen gehört, geht in dessen Entwurf –
     nie in das offene und nie in die Datei der Akte. Ist die Unterlage inzwischen wieder offen, geht es über deren Stand. */
  const gehoert = new Map(), idVon = k => gehoert.get(k) || k, hier = id => D.offen && D.bytes && D.id === id, warten = ms => new Promise(r => setTimeout(r, ms));
  const fotos = new Map(); /* ein Foto wird bei jedem Lesen ein neues PDF; für den Vergleich muss es dasselbe bleiben */
  async function geschlossenLesen(k){
    while (D.oeffnet) await warten(30); const id = idVon(k); if (hier(id)) return { bytes:D.bytes, seiten:D.info };
    let bytes = fotos.get(id); const e = await T().dokument.stand(id); if (!e) return null; if (!bytes || await T().dokument.entwurf.lesen(id)) bytes = e.bytes; if (!/\.pdf$/i.test(((echt.liste || []).find(x => x.id === id) || {}).originalName || '.pdf')) fotos.set(id, bytes);
    const pdf = await pdfOeffnen(bytes); try { return { bytes, seiten:await infoLesen(pdf) }; } finally { pdf.destroy(); }
  }
  async function geschlossenSchreiben(k, bytes){
    const id = idVon(k); if (hier(id)) { if (D.sperre) throw new Error('Der Stand hat sich geändert.'); await standSetzen(bytes, {}); setTimeout(() => marker.neu(), 0); return; }
    const e = await T().dokument.entwurf.lesen(id); await T().dokument.entwurf.schreiben({ id, bytes, seitenNeu:!!(e && e.seitenNeu), zeit:new Date().toISOString() }); entwuerfeNeu();
  }
  let folge = Promise.resolve(), folgeLaeuft = 0; /* eigene Kette: in ihr wird auch der Entwurf geschrieben */
  function nacheinander(k, tun){ const r = folge.then(async () => { while (D.oeffnet) await warten(30); folgeLaeuft++; try { return await tun(); } finally { folgeLaeuft--; } }); folge = r.catch(() => {}); return r; }
  let entwuerfeZeit = 0; const entwuerfeNeu = () => { clearTimeout(entwuerfeZeit); entwuerfeZeit = setTimeout(async () => { try { dokEntwuerfe = await T().dokument.entwurf.alle(); if (s.ansicht === 'start' && !D.offen && !s.frage && !sprech.an && !$('rahmenort').innerHTML && !$('fensterort').innerHTML) mainZeigen(); } catch { /* beim nächsten Laden */ } }, 150); };
  /* Beim Start: was ein Abbruch der App liegen ließ. Läuft einmal, vor dem ersten Öffnen. */
  let nachtrag = null;
  function nachtragen(){
    if (!nachtrag) nachtrag = (async () => { const st = T() && T().dokument && T().dokument.striche; if (!st || !(await st.lesen()).length) return;
      await laden(); const r = await st.allein(() => marker.nachtragen()); if (r.eingetragen) toast(`${r.eingetragen} ${r.eingetragen === 1 ? 'Markierung' : 'Markierungen'} nachgetragen.`); if (r.abgelehnt.length) gebliebenZeigen(r.abgelehnt); })().catch(e => { console.warn('Striche nachtragen', e); });
    return nachtrag;
  }
  /* Was sich nicht eintragen ließ, bleibt gemerkt und steht hier, bis es eingetragen oder verworfen ist. */
  const rest = new Map(); let restFrage = false;
  function gebliebenZeigen(l){ for (const x of l || []) rest.set(x.nr, x); restFrage = false; restMalen(); }
  function restMalen(){
    let m = $('striche-rest'); if (!rest.size) { if (m) m.remove(); return; } if (!m) { m = document.createElement('div'); m.id = 'striche-rest'; m.className = 'kopie-meldung'; m.setAttribute('role', 'alert'); document.body.append(m); }
    const l = [...rest.values()], je = new Map(); for (const x of l) { const id = idVon(x.k), o = je.get(id) || { seiten:new Set(), zahl:0, grund:x.grund }; o.zahl++; for (const n of x.seiten || []) o.seiten.add(n + 1); je.set(id, o); }
    m.innerHTML = `<span>${[...je].map(([id, o]) => { const d = (echt.liste || []).find(x => x.id === id), n = [...o.seiten].sort((a, b) => a - b); return `<b>${esc(d ? echtTitel(d) : 'Unterlage')}</b>${n.length ? `, Seite ${n.join(', ')}` : ''}: ${o.zahl === 1 ? 'eine Markierung' : `${o.zahl} Markierungen`} nicht eingetragen. ${esc(o.grund || '')}`; }).join('<br>')}</span>
      ${l.some(x => x.passt !== false) ? '<button type="button" class="knopf gruen klein" data-a="striche-nochmal">Noch einmal versuchen</button>' : ''}<button type="button" class="knopf hell klein" data-a="striche-verwerfen">${restFrage ? 'Wirklich verwerfen?' : 'Verwerfen'}</button>`;
  }
  A['striche-nochmal'] = async e => { const nrn = [...rest.keys()]; e.disabled = true; e.setAttribute('data-arbeitet', ''); try { const r = await marker.nochmal(nrn); for (const n of nrn) rest.delete(n); if (r.eingetragen) toast(`${r.eingetragen} ${r.eingetragen === 1 ? 'Markierung' : 'Markierungen'} nachgetragen.`); gebliebenZeigen(r.abgelehnt); if (D.offen) await marker.neu(); } catch (err) { toast(fehlerText(err)); restMalen(); } };
  A['striche-verwerfen'] = async () => { if (!restFrage) { restFrage = true; return restMalen(); } const nrn = [...rest.keys()]; await marker.verwerfen(nrn); for (const n of nrn) rest.delete(n); restFrage = false; restMalen(); };
  for (const [ziel, n] of [[document, 'visibilitychange'], [window, 'pagehide']]) ziel.addEventListener(n, () => { if (marker && D.offen && (n === 'pagehide' || document.hidden)) marker.sichern().catch(() => {}); }); /* offener Notiztext wird ein Schritt */
  function melden(t, rueck, wort = 'Rückgängig'){ const o = $('dok-meldung'); if (!o) return; clearTimeout(meldZeit); if (!t) { o.hidden = true; return; } o.innerHTML = `<span>${esc(t)}</span>${rueck ? `<button type="button" data-rueckgaengig>${wort}</button>` : ''}`; o.hidden = false; $('dok').classList.toggle('meld-oben', D.filter || !!(D.zf && D.zf.auf)); /* nie über den Knöpfen von Filter und Container */
    if (rueck) o.querySelector('button').onclick = () => { o.hidden = true; Promise.resolve(rueck()).catch(e => melden(fehlerText(e))); }; meldZeit = setTimeout(() => { o.hidden = true; }, rueck ? 7000 : 4500); }

  /* ---------- Stand: jede Änderung zuerst als Entwurf sichern, dann zeigen ---------- */
  let entwurfKette = Promise.resolve();
  function entwurfSichern(){ const e = { id:D.id, bytes:D.bytes, seitenNeu:D.seitenNeu, zeit:new Date().toISOString() }; const r = entwurfKette.then(() => T().dokument.entwurf.schreiben(e)); entwurfKette = r.catch(() => {}); return r; }
  async function pdfOeffnen(bytes){ return (await T().dokument.pdfjs()).getDocument({ data:bytes.slice() }).promise; }
  async function infoLesen(pdf){ const l = []; for (let n = 1; n <= pdf.numPages; n++) { const v = (await pdf.getPage(n)).getViewport({ scale:1 }); l.push({ w:v.width, h:v.height, t:v.transform }); } return l; }
  async function standSetzen(bytes, o){
    const pdf = await pdfOeffnen(bytes), info = o.seiten ? await infoLesen(pdf) : D.info, alt = D.pdf;
    const davor = { bytes:D.bytes, geaendert:D.geaendert, seitenNeu:D.seitenNeu };
    D.bytes = bytes; D.geaendert = true; if (o.seiten || o.text) D.seitenNeu = true; /* die Fassung liest ihren Text dann neu */
    try { await entwurfSichern(); } catch (e) { Object.assign(D, davor); pdf.destroy(); throw e; }
    D.pdf = pdf; D.info = info; D.stand++; if (o.keys) D.keys = o.keys;
    if (o.seiten) { seitenBauen(); if (D.woerter.length) await sucheRechnen(false); } else { alleNeu(); if (o.text) { minisBauen(); if (D.woerter.length) await sucheRechnen(false); } }
    zustand(); setTimeout(() => { try { alt && alt.destroy(); } catch { /* schon weg */ } }, 1500);
  }

  /* Alles zurückgenommen = nichts geändert: dann entsteht keine leere Fassung. Verglichen werden Markierungen (ohne Kennungen) und Seitenfolge. */
  /* Nur die Reihenfolge ist anders (0.9.72): dann entsteht keine Fassung, die Akte ordnet die Seiten in der Unterlage selbst; Text und Suche ziehen mit, das Original bleibt aufgehoben. */
  const markenJe = () => JSON.stringify(marker.marken.map(m => JSON.stringify([D.keys[m.seite], m.art, m.farbe, m.rahmen, m.notiz])).sort());
  const reiheMerken = () => { D.keys0 = [...D.keys]; D.marken0 = markenJe(); };
  const nurReihe = () => D.keys0 && !window.__reiheAlt && D.keys.length === D.keys0.length && D.keys.every(k => D.keys0.includes(k)) && !D.keys.every((k, i) => k === D.keys0[i]) && markenJe() === D.marken0 ? D.keys.map(k => D.keys0.indexOf(k)) : null;
  const abdruck = () => JSON.stringify([D.keys, marker.marken.map(m => [m.seite, m.art, m.farbe, m.rahmen, m.notiz]).map(x => JSON.stringify(x)).sort()]);
  async function gleichPruefen(){ if (!D.offen || !D.geaendert || !D.anfang || abdruck() !== D.anfang) return false; const id = D.id; D.geaendert = false; D.seitenNeu = false; zustand(); await entwurfKette; if (D.id === id && !D.geaendert) await T().dokument.entwurf.weg(id); return true; }

  /* ---------- Seiten zeichnen ---------- */
  const flaecheBreit = () => { const f = q('.dok-flaeche'), s = getComputedStyle(f); return Math.max(200, f.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)); };
  const seitenBreit = () => Math.round(Math.min(flaecheBreit(), BREIT_MAX) * D.zoom);
  function seitenBauen(){
    const box = $('dokseiten'), b = seitenBreit(), roll = q('.dok-flaeche').scrollTop; if (beob) beob.disconnect();
    beob = new IntersectionObserver(l => { for (const e of l) { e.target.dataset.nah = e.isIntersecting ? '1' : ''; if (e.isIntersecting) zeichnen(+e.target.dataset.i); else if (e.target._c) { e.target._c.width = e.target._c.height = 0; e.target._c.dataset.stand = ''; } } }, { root:q('.dok-flaeche'), rootMargin:'900px 0px' });
    box.innerHTML = D.info.map((s, i) => `<div class="dok-seite" data-i="${i}" style="width:${b}px;height:${Math.round(b * s.h / s.w)}px"><canvas></canvas><div class="lesermarken" data-zahl="0"></div></div>`).join('');
    Q('.dok-seite').forEach(e => { e._c = e.querySelector('canvas'); beob.observe(e); }); D.seite = Math.min(D.seite, D.info.length); fundeZeichnen(); minisBauen(); griffeZeigen(); q('.dok-flaeche').scrollTop = roll; ortZeigen(); if (textWz) textWz.neu();
  }
  function neuMessen(){ const f = q('.dok-flaeche'), h = f.scrollHeight - f.clientHeight, anteil = h > 0 ? f.scrollTop / f.scrollHeight : 0, b = seitenBreit(); Q('.dok-seite').forEach((e, i) => { const s = D.info[i]; if (!s) return; e.style.width = b + 'px'; e.style.height = Math.round(b * s.h / s.w) + 'px'; }); f.scrollTop = anteil * f.scrollHeight; alleNeu(); ortZeigen(); }
  function alleNeu(){ Q('.dok-seite').forEach(e => { if (e.dataset.nah) zeichnen(+e.dataset.i); }); minisNeu(); }
  async function zeichnen(i){
    const e = Q('.dok-seite')[i], pdf = D.pdf; if (!e || !pdf) return; const b = e.clientWidth, key = `${D.stand}|${b}|${(document.documentElement.dataset.pmFilter || '')}|${marker ? marker.verborgen().join() : ''}`; if (e._c.dataset.stand === key || e._geht === key) return; e._geht = key;
    try {
      const s = await pdf.getPage(i + 1), g = s.getViewport({ scale:1 }); let punkt = Math.min(2, devicePixelRatio || 1); const flaeche = b * b * g.height / g.width; if (flaeche * punkt * punkt > 14e6) punkt = Math.sqrt(14e6 / flaeche);
      const v = s.getViewport({ scale:b / g.width * punkt }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); if (!e.isConnected || e._geht !== key) return;
      /* Der Filter des Bausteins (Farben ausblenden) erkennt die Leinwand an ihrem Ort: unsichtbar in der Seite zeichnen, dann tauschen – so flackert nichts. */
      c.className = 'neu'; e.insertBefore(c, e._c); await s.render({ canvasContext:c.getContext('2d'), viewport:v }).promise;
      if (!e.isConnected || e._geht !== key) { c.remove(); return; } c.className = ''; c.dataset.stand = key; e._c.remove(); e._c = c;
    } catch (err) { e.querySelectorAll('canvas.neu').forEach(x => x.remove()); if (D.pdf === pdf && D.offen) console.warn('Seite zeichnen', err); } finally { if (e._geht === key) e._geht = ''; }
  }
  /* ---------- Text einer Seite: Textebene, sonst Texterkennung auf dem Gerät (je Seite einmal; zieht beim Ordnen mit) ---------- */
  const texte = new Map();
  /* Seite, Schlüssel und PDF gehören zusammen und werden vorher festgehalten: wechselt das Dokument mitten im Lesen, kommt ein Fehler – nie der Text
     eines anderen Dokuments, nie „kein Text“ (Markieren ab Fassung 7 liest dann noch einmal). */
  function textebene(i){ const k = D.keys[i], pdf = D.pdf; return texte.has(k) ? Promise.resolve(texte.get(k)) : ebeneVon(pdf, i, k); }
  async function ebeneVon(pdf, i, k, ohneMerken){
    if (!pdf || k == null) throw new Error('Die Seite ist gerade nicht lesbar.');
    const s = await pdf.getPage(i + 1), v = s.getViewport({ scale:1 }), inhalt = await s.getTextContent(), l = []; let vor = null;
    for (const it of inhalt.items) { if (!it.str || !it.str.trim()) { if (it.str) vor = null; continue; } if (vor && T().dokument.direktDahinter(vor, it)) { const e = l[l.length - 1]; e[0] += it.str; e[3] += it.width / v.width * 100; vor = it; continue; } vor = it; /* ein Wort in zwei Schriften bleibt ein Wort */ const m = window.pdfjsLib.Util.transform(v.transform, it.transform), h = Math.hypot(m[2], m[3]); l.push([it.str, m[4] / v.width * 100, (m[5] - h) / v.height * 100, it.width / v.width * 100, h * 1.15 / v.height * 100]); }
    if (l.reduce((a, x) => a + x[0].trim().length, 0) < 4) return null; if (!ohneMerken) texte.set(k, l); return l;
  }
  const laeuft = new Map(), gelesen = new Set(); /* gelesen: Seiten, deren Text aus der Texterkennung stammt */
  /* Wenig Text und ein Bild auf der Seite: ein Scan mit Stempel oder mit einer geänderten Zeile – dann wird die ganze Seite gelesen (Grenze wie beim Ablegen, src/text-lesen.ts). */
  async function knapp(pdf, i, t){ if (t.reduce((a, x) => a + x[0].replace(/\s/g, '').length, 0) >= 120) return false; try { return (await (await pdf.getPage(i + 1)).getOperatorList()).fnArray.some(f => f >= 83 && f <= 89); } catch { return false; } }
  async function stuecke(i, sitzung){
    if (sitzung !== undefined && sitzung !== D.sitzung) return fremdeStuecke(i, sitzung);
    const pdf = D.pdf, k = D.keys[i], t = await textebene(i); if (t && (gelesen.has(k) || !await knapp(pdf, i, t))) return t; if (laeuft.has(k)) return laeuft.get(k);
    const p = (async () => { stand(`Text wird gelesen · Seite ${i + 1}`); try { let w; try { w = await erkennen(pdf, i); } catch (e) { if (!t) { if (D.keys.includes(k)) melden('Die Seite ließ sich gerade nicht lesen. Bitte noch einmal versuchen.'); throw e; } w = []; } if (!w.length && t) w = t; else gelesen.add(k); texte.set(k, w); if (!w.length) melden('Auf dieser Seite ist kein Text zu erkennen.'); return w; } finally { stand(''); laeuft.delete(k); } })();
    laeuft.set(k, p); return p;
  }
  /* Ein Strich, dessen Dokument schon zu ist: der Text kommt aus SEINEM Stand, nie aus dem offenen. */
  async function fremdeStuecke(i, sitzung){
    const q = await geschlossenLesen(sitzung); if (!q || !q.seiten[i]) throw new Error('Es ist inzwischen ein anderes Dokument offen.');
    const pdf = await pdfOeffnen(q.bytes); try { return await ebeneVon(pdf, i, `${sitzung}#${i}`, true) || await erkennen(pdf, i); } finally { pdf.destroy(); }
  }
  async function erkennen(pdf, i){
      const s = await pdf.getPage(i + 1), g = s.getViewport({ scale:1 }), v = s.getViewport({ scale:Math.min(1800 / g.width, 2600 / g.height) }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      await s.render({ canvasContext:x, viewport:v, annotationMode:0 }).promise; return T().dokument.woerter(c);
  }
  function stand(t){ const o = q('.dok-stand'); if (o) { o.textContent = t; o.hidden = !t; if (t) o.setAttribute('data-arbeitet', ''); else o.removeAttribute('data-arbeitet'); } }

  /* ---------- Kopf: Zurück · Titel · Zoom · Seite · Suche · Speichern ---------- */
  function kopf(){
    const d = (echt.liste || []).find(x => x.id === D.id) || {};
    q('.dok-kopf').innerHTML = `${runden('dok-zu', 'zurueck', 'Zurück', 'data-dok-zurueck')}<div class="dok-name"><b id="dok-titel" title="${esc(echtTitel(d))}">${esc(echtTitel(d))}</b><small><span id="leser-ort"></span> <span id="dok-zoom"></span> <span class="dok-stand" hidden></span></small></div>
      <div class="dok-zoom" role="group" aria-label="Größe"><button type="button" class="dk28" data-a="dok-zoom" data-n="-1" aria-label="Kleiner" title="Kleiner">−</button><button type="button" class="dok-wort" data-a="dok-breite" title="Ganze Breite">Breite</button><button type="button" class="dk28" data-a="dok-zoom" data-n="1" aria-label="Größer" title="Größer">+</button></div>
      <label class="dok-geh">Seite <input id="dok-seite" inputmode="numeric" value="1" aria-label="Seite"> <span id="dok-von"></span></label>
      <form class="suche lesersuche" data-form="leser">${ic('lupe')}<input name="q" placeholder="Im Dokument suchen" aria-label="In dieser Unterlage suchen" autocomplete="off"><span id="leser-fund" class="dok-fund" aria-live="polite"></span>${runden('leser-fund-zurueck', 'hoch', 'Vorige Fundstelle', 'disabled')}${runden('leser-fund-vor', 'runter', 'Nächste Fundstelle', 'disabled')}</form>
      ${runden('dok-lupe', 'lupe', 'Suchen', 'data-dok-lupe aria-expanded="false"')}<button type="button" class="knopf gruen dok-haupt" data-a="dok-speichern" id="dok-speichern" hidden>Speichern</button>`;
  }
  function zustand(){ const k = $('dok-speichern'); if (k) k.hidden = !D.geaendert; $('dok').dataset.geaendert = D.geaendert ? '1' : ''; if (D.wz === 'ausgabe') unterZeigen(); if (D.filter) filterZeigen(); }
  function ortZeigen(){ const o = $('leser-ort'); if (!o) return; o.textContent = `Seite ${D.seite} von ${D.info.length}`; $('dok-zoom').textContent = `· ${Math.round(D.zoom * 100)} %`; $('dok-von').textContent = `von ${D.info.length}`; const e = $('dok-seite'); if (document.activeElement !== e) e.value = D.seite; Q('.dok-mini').forEach((m, i) => m.setAttribute('aria-current', String(i + 1 === D.seite))); }
  function ortMessen(){ const f = q('.dok-flaeche'), r = f.getBoundingClientRect(), mitte = r.top + r.height * 0.35; let n = 1; for (const e of Q('.dok-seite')) { if (e.getBoundingClientRect().top <= mitte) n = +e.dataset.i + 1; else break; } if (n !== D.seite) { D.seite = n; ortZeigen(); const m = Q('.dok-mini')[n - 1]; if (m) { const w = q('.dok-minis'), a = m.offsetTop, b = a + m.offsetHeight; if (a < w.scrollTop) w.scrollTop = a - 8; else if (b > w.scrollTop + w.clientHeight) w.scrollTop = b - w.clientHeight + 8; } } }
  function zuSeite(n, yProzent){ const e = Q('.dok-seite')[Math.min(D.info.length, Math.max(1, n)) - 1], f = q('.dok-flaeche'); if (!e) return; D.seite = +e.dataset.i + 1; f.scrollTop = e.offsetTop - 6 + (yProzent ? Math.max(0, e.offsetHeight * yProzent / 100 - f.clientHeight / 3) : 0); ortZeigen(); zeichnen(+e.dataset.i); }
  function zoomen(z){ z = Math.min(ZMAX, Math.max(ZMIN, Math.round(z * 100) / 100)); if (z === D.zoom) return; D.zoom = z; neuMessen(); }
  /* Doppeltipp: auf einer Zeile Text öffnet er sie zum Ändern, daneben zoomt er. */
  const doppelt = e => { textWz.doppelt(e.clientX, e.clientY).then(text => { if (!text) zoomen(D.zoom === 1 ? 2 : 1); }); };
  function fingerZoom(f){
    const finger = new Map(); let sp = null, tipp = 0; const weit = () => { const [a, b] = [...finger.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    f.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; finger.set(e.pointerId, { x:e.clientX, y:e.clientY }); if (finger.size === 2) sp = { d:weit(), z:D.zoom, f:1 };
      else if (!e.target.closest('button') && !(marker && marker.aktiv)) { if (tipp && e.timeStamp - tipp < 320) { doppelt(e); tipp = 0; } else tipp = e.timeStamp; } }); // Zeit des Fingers, nicht der Verarbeitung: ein beschäftigtes Gerät nahm sonst zwei schnelle Tipps nicht als Doppeltipp
    f.addEventListener('pointermove', e => { if (!finger.has(e.pointerId)) return; const v = finger.get(e.pointerId); if (Math.hypot(e.clientX - v.x, e.clientY - v.y) > 8) tipp = 0; finger.set(e.pointerId, { x:e.clientX, y:e.clientY }); if (sp && finger.size === 2 && sp.d > 0) { sp.f = Math.min(ZMAX, Math.max(ZMIN, sp.z * weit() / sp.d)) / sp.z; const s = $('dokseiten'); s.style.transform = `scale(${sp.f})`; s.style.transformOrigin = '50% 0'; } });
    const ende = e => { finger.delete(e.pointerId); if (sp && finger.size < 2) { const z = sp.z * sp.f; sp = null; $('dokseiten').style.transform = ''; zoomen(z); } }; f.addEventListener('pointerup', ende); f.addEventListener('pointercancel', ende);
    f.addEventListener('dblclick', e => { if (!e.target.closest('button, .dok-schreib') && !(marker && marker.aktiv)) doppelt(e); });
    f.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); zoomen(D.zoom * (e.deltaY < 0 ? 1.1 : 0.9)); }, { passive:false });
  }

  /* ---------- Suchen: Fundstellen mit Lage, Sprung mit ▲▼ ---------- */
  async function sucheRechnen(springen, ab = D.seite){
    const l = ++lauf; D.fund = []; D.fundNr = -1; if (!D.woerter.length) { fundeZeichnen(); return; }
    const je = []; for (let i = 0; i < D.info.length; i++) { const t = await textebene(i).catch(() => null); if (l !== lauf) return; je.push(t || []); }
    const mit = wie => je.map((t, i) => { const s = t.map(x => x[0]).join(' ').toLowerCase(); return D.woerter[wie](w => s.includes(w)) ? i : -1; }).filter(i => i >= 0), seiten = mit('every').length ? mit('every') : mit('some');
    for (const i of seiten) for (const [txt, x, y, w, h] of je[i]) { const s = txt.toLowerCase(); for (const wo of D.woerter) for (let p = s.indexOf(wo); p >= 0; p = s.indexOf(wo, p + wo.length)) D.fund.push({ i, x:x + w * p / s.length, y, w:w * wo.length / s.length, h }); }
    D.fund.sort((a, b) => a.i - b.i || a.y - b.y || a.x - b.x); D.ohneText = je.every(t => !t.length);
    if (springen && D.fund.length) { const n = D.fund.findIndex(f => f.i + 1 >= ab); fundGehen(n < 0 ? 0 : n); } else fundeZeichnen();
  }
  function fundeZeichnen(){
    Q('.dok-seite').forEach((e, i) => { const m = e.querySelector('.lesermarken'), l = D.fund.filter(f => f.i === i); if (!l.length && m.dataset.zahl === '0') return; m.dataset.zahl = l.length; m.innerHTML = l.map(f => `<i${D.fund[D.fundNr] === f ? ' class="hier"' : ''} style="left:${f.x}%;top:${f.y}%;width:${f.w}%;height:${f.h}%"></i>`).join(''); });
    const o = $('leser-fund'); if (!o) return; const s = new Set(D.fund.map(f => f.i)).size; o.textContent = !D.woerter.length ? '' : D.fund.length ? `${D.fundNr + 1}/${D.fund.length} · auf ${s} ${s === 1 ? 'Seite' : 'Seiten'} gefunden` : D.ohneText ? 'nur mit Textebene' : 'nicht gefunden'; o.title = o.textContent;
    Q('[data-a=leser-fund-vor],[data-a=leser-fund-zurueck]').forEach(k => { k.disabled = !D.fund.length; });
  }
  function fundGehen(n){ if (!D.fund.length) return; D.fundNr = (n + D.fund.length) % D.fund.length; const f = D.fund[D.fundNr]; fundeZeichnen(); zuSeite(f.i + 1, f.y); }

  /* ---------- Schwebende Werkzeugleiste: rechts, links oder unten verankert, einklappbar; je Gerätebreite gemerkt ---------- */
  const LEISTE = 'pa_dok_leiste_v1', WZ = [['markieren', 'marker', 'Markieren'], ['text', 'text', 'Text'], ['seiten', 'seiten', 'Seiten'], ['zusammen', 'zusammen', 'Verbinden'], ['ausgabe', 'ausgabe', 'Ausgabe'], ['bearbeiten', 'pdf', 'Ausfüllen'], ['ki', 'ki', 'KI ✦']];
  const NAME = { text:'Text ändern', zusammen:'Zusammenführen', bearbeiten:'Mit Workflow PDF ausfüllen und bearbeiten', ki:'Mit KI arbeiten' };
  const klasse = () => KLEIN() ? 'klein' : 'breit', ort = () => ({ seite:'r', y:0.12, zu:false, ...(merkLesen(LEISTE, {})[klasse()] || {}) }), ortMerken = o => merkSchreiben(LEISTE, { ...merkLesen(LEISTE, {}), [klasse()]:o });
  function leisteZeigen(){
    const o = $('dok-leiste'), p = ort(); o.dataset.seite = p.seite; o.dataset.zu = p.zu ? '1' : '';
    o.innerHTML = p.zu ? `<button type="button" class="dok-tab" data-a="dok-leiste-zu" aria-label="Werkzeuge zeigen" title="Werkzeuge"><span></span></button>`
      : `<div class="dok-griffzeile"><span class="dok-griff" data-dok-griff title="Ziehen: links, rechts oder unten verankern">${ik('griff')}</span><button type="button" class="dok-klapp" data-a="dok-leiste-zu" aria-label="Werkzeuge einklappen" title="Einklappen">${ic('weiter')}</button></div>${WZ.map(([id, i, t]) => `<button type="button" class="dok-wz" data-a="dok-wz" data-wz="${id}" aria-pressed="${wzAn(id)}" aria-label="${NAME[id] || t}" title="${NAME[id] || t}">${ik(i)}<span>${t}</span></button>`).join('')}`;
    lage();
  }
  const wzAn = id => id === 'seiten' ? D.raster : id === 'zusammen' ? !!(D.zf && D.zf.auf) : D.wz === id;
  /* Nichts liegt über dem Text: Leiste, Werkzeugzeile und Container bekommen ihren Platz als Rand der Fläche. */
  function lage(){
    const o = $('dok-leiste'), d = $('dok'), f = q('.dok-flaeche'), z = $('dok-zf'); if (!o || d.hidden) return; const p = ort(), m = q('.dok-mitte').getBoundingClientRect(), unter = $('dok-unter');
    o.style.top = o.style.left = o.style.right = o.style.bottom = ''; const u = parseFloat(getComputedStyle(d).paddingBottom) || 0;
    if (p.seite === 'u') { o.style.left = Math.max(6, (d.clientWidth - o.offsetWidth) / 2) + 'px'; o.style.bottom = u + 6 + 'px'; } else { const hoch = innerHeight - u - m.top - 12; o.style.top = m.top + 6 + Math.max(0, hoch - o.offsetHeight) * Math.min(1, Math.max(0, p.y)) + 'px'; o.style[p.seite === 'l' ? 'left' : 'right'] = p.zu ? '0' : '6px'; }
    const lb = p.zu ? 0 : o.offsetWidth + 6, lh = p.seite === 'u' ? o.offsetHeight + 6 : 0; unter.style.bottom = u + 6 + lh + 'px';
    const uh = unter.hidden ? 0 : unter.offsetHeight + 6, zf = !z.hidden, zfUnten = zf && KLEIN(); z.dataset.klasse = KLEIN() ? 'schmal' : 'breit';
    const neu = [p.seite === 'r' ? lb : 0, p.seite === 'l' ? lb : 0, lh + uh].join(); d.style.setProperty('--dok-r', (p.seite === 'r' ? lb : 0) + 'px'); d.style.setProperty('--dok-l', (p.seite === 'l' ? lb : 0) + 'px'); d.style.setProperty('--dok-u', (lh + uh) + 'px'); q('.dok-mitte').classList.toggle('zf-unten', zfUnten);
    if (D.lage !== neu + zf + innerWidth) { D.lage = neu + zf + innerWidth; if (D.info.length && Q('.dok-seite').length) neuMessen(); }
  }
  function leisteZiehen(){
    let z = null; const o = $('dok-leiste');
    o.addEventListener('pointerdown', e => { const g = e.target.closest('[data-dok-griff], .dok-tab'); if (!g) return; z = { x:e.clientX, y:e.clientY, weit:false, id:e.pointerId, tab:g.matches('.dok-tab') }; try { o.setPointerCapture(e.pointerId); } catch { /* geht ohne */ } });
    o.addEventListener('pointermove', e => { if (!z || z.id !== e.pointerId) return; if (!z.weit && Math.hypot(e.clientX - z.x, e.clientY - z.y) < 6) return; z.weit = true; e.preventDefault(); o.style.right = o.style.bottom = ''; o.style.left = Math.max(0, Math.min(innerWidth - o.offsetWidth, e.clientX - o.offsetWidth / 2)) + 'px'; o.style.top = Math.max(0, Math.min(innerHeight - o.offsetHeight, e.clientY - 14)) + 'px'; });
    const ende = e => { if (!z || z.id !== e.pointerId) return; const w = z; z = null; if (!w.weit) { if (w.tab) { const p = ort(); ortMerken({ ...p, zu:false }); leisteZeigen(); } return; } const m = q('.dok-mitte').getBoundingClientRect(), p = ort(), hoch = Math.max(1, m.height - o.offsetHeight);
      ortMerken(!KLEIN() && e.clientY > innerHeight * 6 / 7 ? { ...p, seite:'u' } : { ...p, seite:e.clientX < innerWidth / 2 ? 'l' : 'r', y:Math.min(1, Math.max(0, (e.clientY - 14 - m.top) / hoch)) }); D.geradeGezogen = Date.now(); leisteZeigen(); };
    o.addEventListener('pointerup', ende); o.addEventListener('pointercancel', ende);
  }

  /* ---------- Werkzeugzeile unten ---------- */
  function werkzeug(id){ if (D.wz === 'text') textWz.aus(); D.wz = D.wz === id ? null : id; D.filter = false; $('dok-filter').hidden = true; marker.modus(D.wz === 'markieren' ? 'markieren' : null); D.modus = D.wz === 'markieren' ? 'markieren' : null; unterZeigen(); leisteZeigen(); }
  function unterZeigen(){
    const o = $('dok-unter'), k = (a, i, t, an, mehr = '') => `<button type="button" class="dok-u" data-a="${a}" ${an == null ? '' : `aria-pressed="${an}"`} aria-label="${t}" title="${t}" ${mehr}>${ik(i)}<span>${t}</span></button>`;
    if (D.wz === 'markieren') o.innerHTML = `${Object.entries(FARBE).map(([n, c]) => `<button type="button" class="dok-farbe" data-a="dok-farbe" data-f="${n}" style="--f:${c}" aria-label="${n}" title="${n}" aria-pressed="${marker.farbe() === n}"></button>`).join('')}<i class="dok-strich"></i>${k('dok-unterstreichen', 'unter', 'Unterstreichen', marker.unterstreichen())}${k('dok-modus', 'radier', 'Radieren', D.modus === 'radieren', 'data-m="radieren"')}${k('dok-modus', 'kopie', 'Text kopieren', D.modus === 'kopieren', 'data-m="kopieren"')}${k('dok-modus', 'notiz', 'Notiz', D.modus === 'notiz', 'data-m="notiz"')}${k('dok-filter', 'filter', 'Filter', D.filter)}`;
    else if (D.wz === 'ausgabe') o.innerHTML = `${k('dok-teilen', 'teilen', 'Teilen')}${k('dok-herunter', 'ab', 'Speichern unter')}${D.geaendert ? k('dok-verwerfen', 'muell', 'Änderungen verwerfen') : ''}`;
    else if (D.wz === 'text') o.innerHTML = `<span class="dok-hin">${esc(textWz.hinweis)}</span>${textWz.kannZurueck ? k('dok-text-zurueck', 'rueck', 'Rückgängig') : ''}<button type="button" class="dok-wort" data-a="dok-text-fertig">Fertig</button>`;
    o.hidden = !(D.wz === 'markieren' || D.wz === 'ausgabe' || D.wz === 'text'); lage();
  }
  function filterZeigen(){
    const o = $('dok-filter'), z = marker.zaehlen(), weg = marker.verborgen(), n = Object.values(z).reduce((a, b) => a + b, 0); o.hidden = !D.filter; if (!D.filter) return;
    o.innerHTML = `<div class="dok-fkopf"><b>Markierungen</b>${runden('dok-filter', 'zu', 'Schließen')}</div>${marker.KATEGORIEN.map(k => `<div class="dok-fzeile"><label><input type="checkbox" class="haken" data-dok-kat="${k}" ${weg.includes(k) ? '' : 'checked'}><i class="${FARBE[k] ? '' : k === 'Notizen' ? 'n' : 'u'}" style="--f:${FARBE[k] || '#ffe066'}"></i>${k} <small>(${z[k]})</small></label>${runden('dok-spring', 'hoch', `${k}: vorige`, `data-k="${k}" data-n="-1" ${z[k] ? '' : 'disabled'}`)}${runden('dok-spring', 'runter', `${k}: nächste`, `data-k="${k}" data-n="1" ${z[k] ? '' : 'disabled'}`)}${runden('dok-katweg', 'muell', `${k}: alle entfernen`, `data-k="${k}" ${z[k] ? '' : 'disabled'}`)}</div>`).join('')}<button type="button" class="dok-wort rot-text" data-a="dok-alleweg" ${n ? '' : 'disabled'}>Alle Markierungen entfernen</button>`;
    o.style.bottom = (parseFloat($('dok-unter').style.bottom) || 0) + $('dok-unter').offsetHeight + 6 + 'px';
  }

  /* ---------- Seiten ordnen: ziehen, drehen, entfernen – mit Rückgängig ---------- */
  async function seitenRechnen(bytes, plan){
    const L = window.PDFLib, doc = await L.PDFDocument.load(bytes, { ignoreEncryption:true, updateMetadata:false }), alle = doc.getPages(), erbe = ['Resources', 'MediaBox', 'CropBox', 'Rotate'].map(n => L.PDFName.of(n));
    for (const s of alle) for (const n of erbe) if (!s.node.get(n)) { const v = s.node.getInheritableAttribute(n); if (v) s.node.set(n, v); } // Geerbtes festhalten, bevor die Seite im Baum umzieht
    for (let i = alle.length - 1; i >= 0; i--) doc.removePage(i);
    plan.forEach((p, i) => { const s = alle[p.von]; if (p.dreh) s.setRotation(L.degrees((((s.getRotation().angle + p.dreh) % 360) + 360) % 360)); doc.insertPage(i, s); });
    return doc.save({ useObjectStreams:false });
  }
  function ordnen(plan, text){
    const tun = async () => { if (!D.offen) return; await marker.ruhe(); D.sperre = true; $('dok').setAttribute('aria-busy', 'true');
      try { const vor = { bytes:D.bytes, keys:D.keys }, neu = await seitenRechnen(D.bytes, plan), keys = plan.map(p => p.dreh ? 's' + (++nr) : D.keys[p.von]); await standSetzen(neu, { seiten:true, keys }); await marker.neu(); if (D.raster) rasterZeigen();
        const danach = D.bytes; melden(text, () => { const r = async () => { await marker.ruhe(); if (D.bytes !== danach) { melden('Danach wurde schon weiter geändert – nichts zurückgenommen.'); return; } D.sperre = true; try { await standSetzen(vor.bytes, { seiten:true, keys:vor.keys }); await marker.neu(); if (D.raster) rasterZeigen(); melden('Wie vorher.'); await gleichPruefen(); } finally { D.sperre = false; } }; D.ordnen = (D.ordnen || Promise.resolve()).then(r, r); return D.ordnen; });
      } finally { D.sperre = false; $('dok').removeAttribute('aria-busy'); } };
    D.ordnen = (D.ordnen || Promise.resolve()).catch(() => {}).then(tun); D.ordnen.catch(e => melden(fehlerText(e))); return D.ordnen;
  }
  /* ---------- Text ändern (dokument-text.js): eine Seite hat einen neuen Inhalt. Sie bekommt einen neuen Schlüssel – daran hängen Text, Seitenbild und „alles zurückgenommen“ ---------- */
  const inKette = tun => { const r = (D.ordnen || Promise.resolve()).catch(() => {}).then(tun); D.ordnen = r.catch(() => {}); return r; };
  function textSetzen(i, von, neu, woerter){ return inKette(async () => {
    await marker.ruhe(); if (!D.offen || D.bytes !== von) throw new Error('Der Stand hat sich geändert. Bitte die Zeile noch einmal antippen.'); D.sperre = true;
    const alt = D.keys, a = alt[i], k = 's' + (++nr), tausch = (x, y) => { for (const e of D.zf.liste) if (e.key === x) e.key = y; };
    try { if (woerter) { texte.set(k, woerter); gelesen.add(k); } await standSetzen(neu, { text:true, keys:alt.map((x, j) => j === i ? k : x) }); tausch(a, k); await marker.neu(); } finally { D.sperre = false; }
    const nach = D.bytes; return { nach, zurueck:() => inKette(async () => { await marker.ruhe(); if (D.bytes !== nach) throw new Error('Danach wurde schon weiter geändert – nichts zurückgenommen.'); D.sperre = true; try { await standSetzen(von, { text:true, keys:alt }); tausch(k, a); await marker.neu(); await gleichPruefen(); } finally { D.sperre = false; } }) };
  }); }
  const textWz = window.PADokText({ D, q, Q, melden, unterZeigen:() => { if (D.wz === 'text') unterZeigen(); }, setzen:textSetzen, seite:async i => { const k = D.keys[i], w = await stuecke(i, D.sitzung); return { woerter:w, gelesen:gelesen.has(k) }; } });
  const textFertig = async () => { if (!await textWz.fertig()) throw new Error('Eine geänderte Zeile ist noch nicht übernommen.'); };
  let nr = 0; const ganz = () => D.info.map((_, i) => ({ von:i }));
  function verschieben(key, vorKey){ const l = D.keys.map((k, i) => ({ k, von:i })), e = l.find(x => x.k === key); if (!e || key === vorKey) return; const o = l.filter(x => x !== e), i = vorKey ? o.findIndex(x => x.k === vorKey) : -1, neu = i < 0 ? [...o, e] : [...o.slice(0, i), e, ...o.slice(i)]; if (neu.every((x, j) => x.von === j)) return; ordnen(neu.map(x => ({ von:x.von })), `Seite ${e.von + 1} verschoben.`); }
  const minis = new Map(); let miniBeob = null;
  const kachel = (i, gross) => `<div class="${gross ? 'dok-karte' : 'dok-mini'}" data-zf-id="${D.keys[i]}" data-i="${i}" aria-current="${i + 1 === D.seite}"><button type="button" class="dok-bild" data-a="dok-geh" data-n="${i + 1}" aria-label="Seite ${i + 1}"><img alt="" data-mini="${i}"></button><small>${i + 1}</small>${gross ? `<span class="dok-kk">${runden('dok-dreh', 'dreh', `Seite ${i + 1} drehen`, `data-n="${i}"`)}${runden('dok-weg', 'muell', `Seite ${i + 1} entfernen`, `data-n="${i}" ${D.info.length < 2 ? 'disabled' : ''}`)}</span>` : ''}</div>`;
  function minisBauen(){ const o = q('.dok-minis'); o.innerHTML = D.info.map((_, i) => kachel(i, false)).join(''); o.dataset.zfZiel = 'minis'; miniBilder(); }
  function rasterZeigen(){ const o = $('dok-raster'); o.hidden = !D.raster; if (!D.raster) { o.innerHTML = ''; return; } const r = o.scrollTop; o.innerHTML = `<div class="dok-fkopf"><b>Seiten · ${D.info.length}</b>${infoI('Seite halten und ziehen ordnet sie um (Maus sofort, Finger kurz gedrückt halten). Das Original bleibt aufgehoben.', 'dok-seiten')}<span class="luecke"></span><button type="button" class="knopf hell klein" data-a="dok-umkehren" ${D.info.length < 2 ? 'disabled' : ''}>Reihenfolge umkehren</button>${runden('dok-raster', 'zu', 'Schließen')}</div><div class="dok-gitter" data-zf-ziel="raster">${D.info.map((_, i) => kachel(i, true)).join('')}</div>`; o.scrollTop = r; miniBilder(); }
  function miniBilder(){ if (miniBeob) miniBeob.disconnect(); miniBeob = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) miniZeichnen(e.target); }, { root:null, rootMargin:'200px' }); Q('img[data-mini]').forEach(b => miniBeob.observe(b)); }
  const minisNeu = () => Q('img[data-mini]').forEach(b => { if (b.dataset.da) miniZeichnen(b); });
  async function miniBild(pdf, i, breit = 150){ const s = await pdf.getPage(i + 1), g = s.getViewport({ scale:1 }), v = s.getViewport({ scale:breit / Math.max(g.width, g.height / 1.4) }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); await s.render({ canvasContext:c.getContext('2d'), viewport:v }).promise; const u = c.toDataURL('image/jpeg', 0.8); c.width = c.height = 0; return u; }
  async function miniZeichnen(b){ const i = +b.dataset.mini, k = `${D.sitzung}|${D.keys[i]}|${D.stand}`; if (b.dataset.da === k || !D.pdf) return; b.dataset.da = k; try { if (!minis.has(k)) { if (minis.size > 400) minis.clear(); minis.set(k, await miniBild(D.pdf, i)); } if (b.isConnected && b.dataset.da === k) b.src = minis.get(k); } catch { b.dataset.da = ''; } }
  document.addEventListener('pointerdown', e => { if (!D.offen || !window.WFPZiehen) return; const k = e.target.closest('#dok .dok-mini, #dok .dok-karte, #dok [data-dok-zieh]'); if (!k || e.target.closest('.dok-kk, [data-a=dok-zfdazu]')) return; const i = +k.dataset.i, quer = k.matches('.dok-karte');
    window.WFPZiehen.anfangen(e, `Seite ${i + 1}`, (ziel, unter, x, y) => { D.gezogen = Date.now(); if (!ziel) return; if (ziel.dataset.zfZiel === 'container') { zfDazu([eintrag(i)], window.WFPZiehen.zielVor(unter, y)); return; } if (k.dataset.zfId) verschieben(k.dataset.zfId, window.WFPZiehen.zielVor(unter, y, x, quer)); }, { quer }); });

  /* ---------- Zusammenführen: Seiten aus diesem und anderen PDFs der Akte zu einer neuen Unterlage ---------- */
  const HIER = 'hier'; const quellName = () => echtTitel((echt.liste || []).find(x => x.id === D.id) || {});
  const zfLeer = () => ({ auf:false, liste:[], quellen:{}, bilder:new Map(), arbeit:false, ergebnis:'', ergId:null, zu:false });
  const eintrag = i => ({ qKey:HIER, seite:i, name:quellName(), dok:D.id, key:D.keys[i] });
  /* Seiten dieses Dokuments werden beim Dazulegen als eigener Stand festgehalten: ordnet man danach um, bleibt im Container die gemeinte Seite. */
  function zfDazu(neu, vorId){ const z = D.zf; neu = neu.map(e => { if (e.qKey !== HIER) return e; const k = `${D.id}@${D.stand}`; if (!z.quellen[k]) z.quellen[k] = { bytes:D.bytes, id:D.id }; const schon = z.liste.find(x => x.key === e.key); return { ...e, qKey:schon ? schon.qKey : k, seite:schon ? schon.seite : e.seite }; }); const vorher = z.liste.length; z.liste = window.WFPZusammen.zfDazu(z.liste, neu, vorId); z.ergebnis = ''; if (z.liste.length === vorher) melden('Die Seite liegt schon im Container.'); zfBilder(); zfZeigen(); }
  async function zfBilder(){ const z = D.zf, s = D.sitzung; for (const e of z.liste) { const k = e.qKey + '#' + e.seite; if (z.bilder.has(k)) continue; z.bilder.set(k, ''); try { const w = z.quellen[e.qKey]; w.pdf ||= await pdfOeffnen(w.bytes); z.bilder.set(k, await miniBild(w.pdf, e.seite, 60)); } catch { /* ohne Bild */ } if (D.sitzung !== s) return; zfZeigen(); } }
  function griffeZeigen(){ const an = !!(D.zf && D.zf.auf); Q('.dok-seite').forEach(e => { let g = e.querySelector('.dok-zfgriff'); if (!an) { if (g) g.remove(); return; } if (g) return; g = document.createElement('span'); g.className = 'dok-zfgriff'; g.dataset.dokZieh = '1'; g.dataset.i = e.dataset.i; g.innerHTML = `${ik('griff')}${runden('dok-zfdazu', 'plus', `Seite ${+e.dataset.i + 1} zum Zusammenführen legen`, `data-n="${e.dataset.i}"`)}`; e.append(g); }); }
  function zfZeigen(){
    const o = $('dok-zf'), z = D.zf; o.hidden = !z.auf; griffeZeigen(); if (z.auf) { const roll = o.querySelector('.zf-liste')?.scrollTop || 0; window.WFPZusammen.zeichnen(o, { eintraege:z.liste, bild:e => z.bilder.get(e.qKey + '#' + e.seite), zu:z.zu, arbeit:z.arbeit, ergebnis:z.ergebnis,
      onVerschieben:(id, vor) => { z.liste = window.WFPZusammen.zfVerschieben(z.liste, id, vor); zfZeigen(); }, onEntfernen:id => { z.liste = window.WFPZusammen.zfEntfernen(z.liste, id); z.ergebnis = ''; zfZeigen(); }, onAnsehen:e => { if (e.dok === D.id) { const i = D.keys.indexOf(e.key); if (i >= 0) zuSeite(i + 1); } else zfGross(e); },
      onKlappen:KLEIN() ? () => { z.zu = !z.zu; zfZeigen(); } : undefined, onPdfWaehlen:() => pdfWaehlen(), onZusammenfuehren:() => zfLos(), onSchliessen:() => { z.auf = false; zfZeigen(); leisteZeigen(); }, onOeffnen:z.ergId ? () => wechseln(z.ergId) : undefined }); const l = o.querySelector('.zf-liste'); if (l) l.scrollTop = roll; o.querySelector('.wpp-haupt')?.classList.add('knopf', 'gruen'); }
    lage();
  }
  async function zfGross(e){ const w = D.zf.quellen[e.qKey]; w.pdf ||= await pdfOeffnen(w.bytes); const u = await miniBild(w.pdf, e.seite, 700); fenster(`${fk(esc(e.name), `Seite ${e.seite + 1}`)}<img class="dok-gross" alt="" src="${u}">`); }
  function pdfWaehlen(){ const l = (echt.liste || []).filter(d => d.id !== D.id && /\.(pdf|png|jpe?g|webp)$/i.test(d.originalName)); fenster(`${fk('PDF dazulegen', `${l.length} in der Akte`)}<input class="feld" id="dok-wahlsuche" placeholder="Suchen" aria-label="Unterlage suchen" autocomplete="off"><div class="liste dok-wahl" id="dok-wahl"></div>`); wahlListe(l, ''); $('dok-wahlsuche').oninput = ev => wahlListe(l, ev.target.value); }
  function wahlListe(l, t){ const w = t.toLowerCase().split(/\s+/).filter(Boolean), r = l.filter(d => { const s = `${echtTitel(d)} ${d.category} ${echtAbsender(d)}`.toLowerCase(); return w.every(x => s.includes(x)); }).slice(0, 60); $('dok-wahl').innerHTML = r.map(d => `<button type="button" class="zeile" data-a="dok-quelle" data-id="${esc(d.id)}"><span class="art ${echtArt(d)}">${esc(echtArt(d))}</span><span class="mitte"><strong>${esc(echtTitel(d))}</strong><small>${esc(d.category)}${d.documentDate ? ' · ' + echtDatum(d.documentDate) : ''}</small></span></button>`).join('') || '<p class="leer">Nichts gefunden.</p>'; }
  async function quelleDazu(id){ const z = D.zf, d = (echt.liste || []).find(x => x.id === id); if (!d) return; if (!z.quellen[id]) { const r = await T().dokument.laden(id); if (!r) throw new Error('Diese Unterlage lässt sich nicht dazulegen.'); z.quellen[id] = { bytes:r.bytes, id, pdf:await pdfOeffnen(r.bytes) }; } zfDazu(Array.from({ length:z.quellen[id].pdf.numPages }, (_, i) => ({ qKey:id, seite:i, name:echtTitel(d), dok:id })), null); }
  async function zfLos(){ const z = D.zf, sitz = D.sitzung; if (z.arbeit || !z.liste.length) return; z.arbeit = true; zfZeigen();
    try { const b = {}; for (const [k, w] of Object.entries(z.quellen)) b[k] = w.bytes; await marker.ruhe(); b.jetzt = D.bytes; z.quellen.jetzt = { bytes:D.bytes, id:D.id };
      const liste = z.liste.map(e => { const i = e.dok === D.id ? D.keys.indexOf(e.key) : -1; return i < 0 ? e : { ...e, qKey:'jetzt', seite:i }; }); /* Seiten dieses Dokuments im heutigen Stand, samt später gesetzten Markierungen */ const neu = await window.WFPZusammen.seitenZusammenfuegen(b, liste, window.PDFLib, 'Private Akte'), titel = `Zusammengeführt – ${z.liste[0].name}`; const id = await T().dokument.zusammen(neu, [...new Set(liste.map(e => z.quellen[e.qKey].id))], titel); z.ergebnis = titel; z.ergId = id; await echtLaden(); if (D.sitzung === sitz) melden(`Als neue Unterlage abgelegt: ${z.liste.length} ${z.liste.length === 1 ? 'Seite' : 'Seiten'}.`); }
    catch (e) { melden(fehlerText(e)); } finally { z.arbeit = false; if (D.sitzung === sitz) zfZeigen(); } }

  /* ---------- Öffnen, Speichern, Schließen ---------- */
  async function auf(id, seite, frage){
    const d = (echt.liste || []).find(x => x.id === id); if (!d) return; if (!/\.(pdf|png|jpe?g|webp)$/i.test(d.originalName)) { toast('Lesen geht hier nur bei PDFs und Bildern.'); return; }
    if (D.offen && !(await zu2())) return; await nachtragen(); while (folgeLaeuft) await folge; if (D.oeffnet) return; D.oeffnet = true;
    try {
      await laden(); zu(); const sitz = `${id}|${Date.now()}`; gehoert.set(sitz, id); Object.assign(D, { offen:true, zuGeht:false, id, sitzung:sitz, bytes:null, pdf:null, info:[], keys:[], zoom:1, seite:Math.max(1, +seite || 1), geaendert:false, seitenNeu:false, wz:null, modus:null, filter:false, raster:false, fund:[], fundNr:-1, woerter:[], ohneText:false, zf:zfLeer(), lage:'' }); D.stand++;
      const o = $('dok'); o.hidden = false; o.setAttribute('aria-label', echtTitel(d)); document.body.classList.add('dok-auf'); kopf(); $('dokseiten').innerHTML = '<p class="leer">Die Unterlage wird geöffnet …</p>'; q('.dok-minis').innerHTML = ''; $('dok-raster').hidden = $('dok-filter').hidden = $('dok-unter').hidden = $('dok-zf').hidden = true; melden(''); marker.modus(null); leisteZeigen(); q('.dok-flaeche').focus({ preventScroll:true });
      const [r, ent] = await Promise.all([T().dokument.laden(id), T().dokument.entwurf.lesen(id).catch(() => null)]); if (D.sitzung !== sitz) return; if (!r) throw new Error('Lesen geht hier nur bei PDFs und Bildern.');
      D.bytes = ent ? ent.bytes : r.bytes; D.geaendert = !!ent; D.seitenNeu = !!(ent && ent.seitenNeu); const pdf = await pdfOeffnen(D.bytes), info = await infoLesen(pdf); if (D.sitzung !== sitz) { pdf.destroy(); return; }
      D.pdf = pdf; D.info = info; D.keys = info.map(() => 's' + (++nr)); const ab = Math.min(D.seite, info.length); seitenBauen(); zuSeite(ab); await marker.neu(); D.anfang = ent ? null : abdruck(); D.keys0 = null; if (!ent) reiheMerken(); zustand();
      if (frage) { q('.lesersuche').q.value = frage; D.woerter = lesWoerter(frage); if (KLEIN()) lupe(true); await sucheRechnen(true, ab); }
      const f = (AK().fassungen || {})[id]; if (ent) melden('Deine letzten Änderungen sind wieder da.', verwerfen, 'Verwerfen'); else if (f && f.neueste !== id) melden('Es gibt eine neuere Fassung.', () => wechseln(f.neueste), 'Öffnen');
    } catch (e) { if ($('dokseiten')) $('dokseiten').innerHTML = `<p class="leer">${esc(fehlerText(e))}</p>`; else toast(fehlerText(e)); if (!D.bytes) D.geaendert = false; } finally { D.oeffnet = false; }
  }
  const wechseln = async id => { if (!(echt.liste || []).some(x => x.id === id)) await echtLaden(); await auf(id); };
  async function verwerfen(){ textWz.leeren(); await marker.ruhe(); const id = D.id, s = D.seite; await entwurfKette; await T().dokument.entwurf.weg(id); D.geaendert = false; await auf(id, s); melden('Änderungen verworfen – wie in der Akte.'); }
  let speichert = null;
  function speichern(){ if (speichert) return speichert; speichert = (async () => {
    await textFertig(); await marker.sichern(); await (D.ordnen || Promise.resolve()).catch(() => {}); await gleichPruefen(); if (!D.geaendert) return null; const k = $('dok-speichern'), vorId = D.id, bytes = D.bytes; if (k) { k.disabled = true; k.setAttribute('data-arbeitet', ''); }
    const reihe = nurReihe(), keys = [...D.keys];
    try { if (reihe) { const g = await T().seiten.ordnen([{ id:vorId, reihe }], { eigenerEntwurf:true }); if (g.ids.length) { await entwurfKette; if (D.bytes === bytes) { await T().dokument.entwurf.weg(vorId); D.geaendert = false; D.seitenNeu = false; D.anfang = abdruck(); reiheMerken(); } else { D.keys0 = keys; } await echtLaden(); zustand(); return { reihe:true, rueck:g.rueck, id:vorId }; } } /* unterschrieben, geschützt …: wie bisher als Fassung daneben */
      const r = await T().dokument.fassung(vorId, bytes, { seitenNeu:D.seitenNeu }); await entwurfKette;
      gehoert.set(D.sitzung, r.id); T().dokument.striche.umziehen(vorId, r.id).catch(() => {}); /* spätere Striche gehören zur neuen Fassung */
      if (D.bytes === bytes) { await T().dokument.entwurf.weg(vorId); D.geaendert = false; D.seitenNeu = false; D.id = r.id; D.anfang = abdruck(); reiheMerken(); } else { D.id = r.id; await entwurfSichern(); await T().dokument.entwurf.weg(vorId); } // während des Speicherns weitergemalt: gehört zur neuen Fassung
      await echtLaden(); const t = $('dok-titel'), d = (echt.liste || []).find(x => x.id === D.id); if (t && d) { t.textContent = echtTitel(d); t.title = echtTitel(d); } zustand(); return r; }
    finally { if (k) { k.disabled = false; k.removeAttribute('data-arbeitet'); } } })().finally(() => { speichert = null; }); return speichert; }
  /** Schließen: Offenes wird vorher als Fassung gespeichert. Klappt das nicht, bleibt die Ansicht offen. true = zu. */
  async function zu2(){
    if (!D.offen) return true; if (D.zuLaeuft) return D.zuLaeuft;
    D.zuLaeuft = (async () => { let r = null; if (D.bytes) { try { marker.modus(null); r = await speichern(); } catch (e) { melden(`Nicht gespeichert: ${fehlerText(e)}`); return false; } }
      D.zuGeht = true; D.offen = false; D.sitzung = null; lauf++; $('dok').hidden = true; document.body.classList.remove('dok-auf'); q('.dok-kopf').innerHTML = ''; $('dokseiten').innerHTML = ''; q('.dok-minis').innerHTML = ''; $('dok-raster').innerHTML = ''; $('dok-zf').innerHTML = ''; $('dok-unter').hidden = $('dok-filter').hidden = true; melden(''); if (beob) beob.disconnect(); if (miniBeob) miniBeob.disconnect(); textWz.leeren(); texte.clear(); gelesen.clear(); minis.clear(); const p = D.pdf; D.pdf = D.bytes = null; D.info = []; D.zf = zfLeer(); if (p) p.destroy();
      document.documentElement.dataset.pmFilter = ''; for (const k of marker.verborgen()) marker.filter(k, true); if (r && r.reihe) { if (window.PAAkten) PAAkten.seitenMeldung(r); } else if (r) toast(`Gespeichert als Fassung ${r.nr}. Das Original ist unverändert.`); return true; })().finally(() => { D.zuLaeuft = null; });
    return D.zuLaeuft;
  }
  const datei = () => { const d = (echt.liste || []).find(x => x.id === D.id) || { originalName:'Unterlage.pdf' }; return new File([D.bytes], d.originalName.replace(/\.[^.]+$/, '') + '.pdf', { type:'application/pdf' }); };
  const hinaus = () => T().dokument.hinaus(datei(), D.id, !!D.geaendert); // „weg ist weg“: auch eine alte Fassung geht ohne Entferntes hinaus
  function lupe(an){ const k = q('.dok-kopf'), b = q('[data-dok-lupe]'); k.classList.toggle('such-auf', an); if (b) b.setAttribute('aria-expanded', String(an)); if (an) q('.lesersuche input').focus(); lage(); }
  const versuch = f => async (e, ev) => { try { await f(e, ev); } catch (err) { if (!(err && err.name === 'AbortError')) melden(fehlerText(err)); } };
  Object.assign(A, {
    'dok-umkehren':versuch(() => ordnen(D.info.map((_, i) => ({ von:D.info.length - 1 - i })), 'Reihenfolge umgekehrt.')),
    'dok-zu':versuch(() => zu2()), 'dok-zoom':e => zoomen(D.zoom + 0.25 * +e.dataset.n), 'dok-breite':() => { zoomen(1); }, 'dok-lupe':() => lupe(!q('.dok-kopf').classList.contains('such-auf')),
    'leser-fund-vor':() => fundGehen(D.fundNr + 1), 'leser-fund-zurueck':() => fundGehen(D.fundNr - 1),
    'dok-speichern':versuch(async () => { const r = await speichern(); if (r && r.reihe) melden('Seiten geordnet. Das Original bleibt aufgehoben.', async () => { if (D.id !== r.id || D.geaendert) { melden('Danach wurde schon weiter geändert – nichts zurückgenommen.'); return; } const z = await PAAkten.seitenZurueck(r.rueck); if (z.n) { D.geaendert = false; await echtLaden(); await auf(r.id, D.seite); } melden(rueckWort(z)); }); else if (r) melden(`Gespeichert als Fassung ${r.nr}. Das Original ist unverändert.`); }),
    'dok-leiste-zu':() => { if (Date.now() - (D.geradeGezogen || 0) < 400) return; const p = ort(); if (p.zu) return; ortMerken({ ...p, zu:true }); leisteZeigen(); },
    'dok-text-zurueck':versuch(() => textWz.zurueck()), 'dok-text-fertig':versuch(async () => { await textFertig(); if (D.wz === 'text') werkzeug('text'); }),
    'dok-wz':versuch(async e => { const w = e.dataset.wz; if (!D.bytes) return; if (D.wz === 'text' || textWz.offen) await textFertig(); if (w === 'text') { D.raster = false; rasterZeigen(); const sitz = D.sitzung; if (D.wz !== 'text') { e.setAttribute('data-arbeitet', ''); try { await textWz.ein(); } finally { e.removeAttribute('data-arbeitet'); } if (D.sitzung !== sitz) return textWz.aus(); } return werkzeug('text'); } if (w === 'markieren' || w === 'ausgabe') { D.raster = false; rasterZeigen(); return werkzeug(w); }
      if (w === 'seiten') { D.raster = !D.raster; if (D.wz) werkzeug(D.wz); rasterZeigen(); leisteZeigen(); } if (w === 'zusammen') { D.raster = false; rasterZeigen(); if (D.wz) werkzeug(D.wz); D.zf.auf = !D.zf.auf; zfZeigen(); leisteZeigen(); }
      if (w === 'bearbeiten') { if (D.geaendert) await speichern(); const id = D.id; if (await zu2()) A['echt-wfpdf']({ dataset:{ id } }); } if (w === 'ki' && A.ki) A.ki(); }),
    'dok-farbe':e => { marker.farbe(e.dataset.f); D.modus = 'markieren'; marker.modus('markieren'); unterZeigen(); }, 'dok-unterstreichen':() => { marker.unterstreichen(!marker.unterstreichen()); D.modus = 'markieren'; marker.modus('markieren'); unterZeigen(); },
    'dok-modus':e => { D.modus = D.modus === e.dataset.m ? 'markieren' : e.dataset.m; marker.modus(D.modus); unterZeigen(); }, 'dok-filter':() => { D.filter = !D.filter; unterZeigen(); filterZeigen(); },
    'dok-spring':e => { marker.springen(e.dataset.k, +e.dataset.n); }, 'dok-katweg':versuch(async e => { await marker.farbeLoeschen(e.dataset.k); filterZeigen(); }), 'dok-alleweg':versuch(async () => { await marker.alleLoeschen(); filterZeigen(); }),
    'dok-raster':() => { D.raster = false; rasterZeigen(); leisteZeigen(); }, 'dok-geh':e => { if (Date.now() - (D.gezogen || 0) < 300) return; if (D.raster) { D.raster = false; rasterZeigen(); leisteZeigen(); } zuSeite(+e.dataset.n); },
    'dok-dreh':e => ordnen(ganz().map((p, i) => i === +e.dataset.n ? { ...p, dreh:90 } : p), `Seite ${+e.dataset.n + 1} gedreht.`), 'dok-weg':e => { if (D.info.length > 1) ordnen(ganz().filter((_, i) => i !== +e.dataset.n), `Seite ${+e.dataset.n + 1} entfernt.`); },
    'dok-zfdazu':e => zfDazu([eintrag(+e.dataset.n)], null), 'dok-quelle':versuch(async e => { const id = e.dataset.id; zu(); await quelleDazu(id); }),
    'dok-teilen':versuch(async () => { await textFertig(); await marker.sichern(); const f = await hinaus(); if (await nativUebergeben(f, true)) return; if (navigator.canShare && navigator.canShare({ files:[f] })) { await navigator.share({ files:[f], title:f.name }); return; } await geben(f, f.name); }),
    'dok-herunter':versuch(async () => { await textFertig(); await marker.sichern(); const f = await hinaus(); await geben(f, f.name); }), 'dok-verwerfen':versuch(() => verwerfen()),
  });
  document.addEventListener('submit', ev => { if (ev.target.dataset.form !== 'leser' || !D.offen) return; ev.preventDefault(); const t = ev.target.q.value.trim(), neu = t ? lesWoerter(t) : []; if (neu.join() === D.woerter.join() && D.fund.length) return fundGehen(D.fundNr + 1); D.woerter = neu; sucheRechnen(true); });
  document.addEventListener('change', ev => { if (!D.offen) return; const t = ev.target; if (t.dataset.dokKat) marker.filter(t.dataset.dokKat, t.checked); if (t.id === 'dok-seite') { const n = parseInt(t.value, 10); t.blur(); if (n) zuSeite(n); else ortZeigen(); } });
  document.addEventListener('keydown', ev => { if (!D.offen || ev.key !== 'Escape' || ev.defaultPrevented || $('fensterort').innerHTML || $('menueort').innerHTML || $('vollbild') || document.querySelector('#pmBlatt')) return; ev.preventDefault(); if (D.filter) A['dok-filter'](); else if (D.raster) A['dok-raster'](); else if (textWz.offen && D.wz !== 'text') textFertig().catch(e => melden(fehlerText(e))); else if (D.wz === 'text') textFertig().then(() => { if (D.wz === 'text') werkzeug('text'); }).catch(e => melden(fehlerText(e))); else if (D.wz) werkzeug(D.wz); else if (q('.dok-kopf').classList.contains('such-auf')) lupe(false); else zu2(); });
  window.PADok = { auf, nachtragen, frageZu:() => textWz.frageZu(false), _stuecke:(i, k) => stuecke(i, k), _pdf:() => D.pdf, _sitzung:() => D.sitzung, _leisteOrt:s => { ortMerken({ ...ort(), seite:s, zu:false }); leisteZeigen(); }, // nur für Proben
    zu:zu2, speichern, get offen(){ return D.offen; }, get stand(){ return { id:D.id, seiten:D.info.length, geaendert:D.geaendert, seite:D.seite, zoom:D.zoom, marken:marker ? marker.marken.length : 0 }; }, bytes:() => D.bytes, ruhe:async () => { await marker.ruhe(); await (D.ordnen || Promise.resolve()).catch(() => {}); await entwurfKette; } };
  if (echt.liste && !echt.fehler) nachtragen(); /* die Akte war schneller geladen als dieses Skript: sonst bliebe ein Strich bis zum Öffnen liegen */
})();
