/* Bon prüfen (0.9.80, Klaus 29.12.2026: „Abgleich … zwischen dem fotografierten Kassenbon und dem in der Hand … stimmt, stimmt, stimmt … Doppelklick auf dem Text, der über den Kassenbon gesetzt wurde“).
   Das gerade gezogene Bild, darüber jede gelesene Zeile an ihrer Stelle. Tippen: stimmt. Doppelt tippen: ändern. Gerechnet wird in src/haushalt/lage.ts, gespeichert über H().bonBerichtigen, jede Änderung
   sofort und in einem Schreiben. Lädt nach haushalt.js und benutzt dessen Bausteine. Die Fläche heißt `#vollbild`: Zurück, Esc und der Co-Pilot behandeln sie wie jedes Vollbild. */
const bp = { ziel:null, p:null, a:null, l:null, ok:new Set(), wahl:null, form:null, zoom:1, zurueck:[], url:'', tipp:{ t:0, k:'' } };
const BP_INFO = 'Vergleiche mit dem Bon in deiner Hand. Einmal tippen: stimmt. Doppelt tippen: ändern. Gelb heißt: hier hat sich die Texterkennung vielleicht verlesen. Was du änderst, merkt sich die Akte für das nächste Mal. Zahlen ändert sie nie von selbst.';
const bpDa = () => document.querySelector('#vollbild.bonpruefen');
async function bonPruefen(ziel){
  if (!hb.l) await hbLaden(); const p = H().pruefling(hb.l, ziel); if (!p) return toast('Zu diesem Bon gibt es hier kein Bild.');
  vollbildZu(); Object.assign(bp, { ziel, p, a:null, l:null, ok:new Set(), wahl:null, form:null, zoom:1, zurueck:[] });
  document.body.insertAdjacentHTML('beforeend', `<div id="vollbild" class="vollbild bonpruefen" role="dialog" aria-label="Bon prüfen"><div class="bp-kopf"><b>${esc(p.titel)}</b>${infoI(BP_INFO, 'bon')}${arbeitZeichen()}<span class="bp-zoom"><button data-a="bp-zoom" data-z="-1" aria-label="Kleiner">−</button><button data-a="bp-zoom" data-z="1" aria-label="Größer">+</button></span><button class="rund bp-zu" data-a="vollbild-zu" aria-label="Schließen">${ic('zu')}</button></div><div class="bp-feld"><p class="leer">Bon wird gelesen …</p></div><div class="bp-fuss"></div></div>`);
  const v = bpDa(), los = arbeitet('Liest den Bon'); try { const a = await H().bonAnsicht(p).finally(los); if (bpDa() !== v) return; bp.a = a; } catch (e) { if (bpDa() !== v) return; bp.a = { zeilen:[], breite:1, hoehe:1, bild:null }; toast('Das Bild ließ sich nicht lesen. Ändern kannst du trotzdem.'); }
  if (bp.url) URL.revokeObjectURL(bp.url); bp.url = bp.a.bild ? URL.createObjectURL(bp.a.bild) : ''; bpNeu();
}
const bpZeile = nr => { const q = bp.l.posten[nr]; return q?.zeile == null ? null : bp.a.zeilen[q.zeile]; };
/** Alles neu zeichnen; das Feld bleibt, wo es gerollt war. */
function bpNeu(){
  const v = bpDa(); if (!v || !bp.a) return; const { p, a } = bp; bp.l = H().bonLage(hb.l, bp.ziel, a.zeilen, p.artikel, p.cent); const L = bp.l, feld = v.querySelector('.bp-feld'), oben = feld.scrollTop, links = feld.scrollLeft;
  /* Höhe des Bands = üblicher Zeilenabstand, damit sich Nachbarn nicht überdecken */
  const mitten = a.zeilen.map(z => z.y + z.h / 2), weg = mitten.slice(1).map((m, i) => m - mitten[i]).filter(x => x > 4).sort((x, y) => x - y), hoch = weg.length ? Math.min(weg[Math.floor(weg.length * 0.4)], a.hoehe / 8) : a.hoehe / 30, kanten = L.posten.flatMap(q => q.zeile == null || a.zeilen[q.zeile].cent === null ? [] : a.zeilen[q.zeile].rechts).sort((x, y) => x - y), bis = Math.min(a.breite, (kanten[kanten.length >> 1] || a.breite * 0.9) + a.breite * 0.006), von = Math.min(a.breite, ...L.posten.map(q => q.zeile == null ? a.breite : a.zeilen[q.zeile].x));
  const band = (z, k, art, text, cent) => { const y = z.y + z.h / 2 - hoch / 2, x = Math.min(z.x, von); return `<button class="bp-z ${art} ${bp.wahl === k ? 'wahl' : ''}" data-bp="${k}" aria-pressed="${bp.ok.has(k)}" style="left:${(x / a.breite * 100).toFixed(2)}%;top:${(y / a.hoehe * 100).toFixed(2)}%;width:${((Math.max(bis, z.rechts + a.breite * 0.006) - x) / a.breite * 100).toFixed(2)}%;height:${(hoch / a.hoehe * 100).toFixed(2)}%"><span>${text}</span><b style="margin-right:${(Math.max(0, z.rechts + a.breite * 0.006 - bis) / (Math.max(bis, z.rechts + a.breite * 0.006) - x) * 100).toFixed(2)}%">${cent === null ? '' : esc(hbZahl(cent))}</b></button>`; };
  const trennt = hbTrennt(), pf = (nr, z) => `<i class="bp-pf" style="top:${((z.y + z.h / 2 - hoch / 2) / a.hoehe * 100).toFixed(2)}%;height:${(hoch / a.hoehe * 100).toFixed(2)}%">${hbPF(p.artikel[nr].f, `data-pf="${esc(bp.ziel)}" data-nr="${nr}"`)}</i>`;
  const name = x => `${hbMenge(x) ? `<i>${hbMenge(x)}</i> ` : ''}${esc(x.n)}${x.m && x.e !== 'g' ? ` <i>${String(x.m).replace('.', ',')} ${esc(x.e === 'stk' ? 'Stk' : x.e)}</i>` : ''}`, los = L.posten.filter(q => q.zeile == null).map(q => q.nr);
  const lage = L.posten.map(q => q.zeile == null ? '' : band(a.zeilen[q.zeile], q.nr, bp.ok.has(q.nr) ? 'ok' : q.gelb ? 'gelb' : '', name(p.artikel[q.nr]), p.artikel[q.nr].c) + (trennt ? pf(q.nr, a.zeilen[q.zeile]) : '')).join('') + L.frei.map(i => band(a.zeilen[i], 'f' + i, 'frei', 'Nicht erkannt: ' + esc(a.zeilen[i].t.replace(/\s*[-–−]?\d+[.,]\d{2}.*$/, '')), a.zeilen[i].cent)).join('') + (L.summe == null ? '' : band(a.zeilen[L.summe], 's', bp.ok.has('s') ? 'summe ok' : 'summe', 'Summe', p.cent));
  feld.innerHTML = `${bp.url ? `<div class="bp-bild ${trennt ? 'pf' : ''}" style="width:${trennt ? `calc(${bp.zoom * 100}% - 62px)` : bp.zoom * 100 + '%'};aspect-ratio:${a.breite}/${a.hoehe}"><img alt="" src="${bp.url}">${lage}</div>` : ''}${los.length || !bp.url ? `<div class="bp-los ${trennt ? 'pf' : ''}">${bp.url ? '<small>Steht nicht auf dem Bild:</small>' : ''}${los.map(nr => `<button class="bp-z los ${bp.ok.has(nr) ? 'ok' : ''} ${bp.wahl === nr ? 'wahl' : ''}" data-bp="${nr}" aria-pressed="${bp.ok.has(nr)}"><span>${name(p.artikel[nr])}</span><b>${esc(hbZahl(p.artikel[nr].c))}</b></button>${trennt ? hbPF(p.artikel[nr].f, `data-pf="${esc(bp.ziel)}" data-nr="${nr}"`) : ''}`).join('')}</div>` : ''}`;
  bpSchrift(hoch); feld.scrollTop = oben; feld.scrollLeft = links; bpFuss();
}
/* Schrift so groß wie das Band, aber nie breiter als die Zeile. */
function bpSchrift(hoch){ const b = bpDa()?.querySelector('.bp-bild'); if (!b) return; const px = Math.max(8, Math.min(26, b.clientWidth / bp.a.breite * hoch * 0.74)); b.style.fontSize = px + 'px';
  for (const z of b.querySelectorAll('.bp-z')) { const s = z.firstElementChild; if (s.scrollWidth > s.clientWidth + 1 && s.clientWidth) z.style.fontSize = Math.max(7, px * s.clientWidth / s.scrollWidth) + 'px'; } }
const bpAlle = () => [...bp.p.artikel.keys(), ...(bp.l.summe == null ? [] : ['s'])];
function bpFuss(){
  const f = bpDa()?.querySelector('.bp-fuss'); if (!f) return; const { p, l } = bp, k = bp.form;
  if (k !== null) {
    if (k === 's') { f.innerHTML = `<form class="felder" data-form="bp-summe"><label>Summe auf dem Bon<input class="feld" name="b" inputmode="decimal" autocomplete="off" value="${esc(hbZahl(p.cent))}"></label>${bpKnoepfe()}</form>`; }
    else { const neu = typeof k === 'string', z = neu ? bp.a.zeilen[+k.slice(1)] : null, x = neu ? { n:z ? z.t.replace(/^\s*\d{4,}\s+/, '').replace(/\s*[-–−]?\d+[.,]\d{2}.*$/, '') : '', a:1, c:z?.cent ?? (l.rest > 0 ? l.rest : 0) } : p.artikel[k], v = neu ? null : l.posten[k].vorschlag;
      f.innerHTML = `<form class="felder" data-form="bp-zeile"><div class="hb-drei"><label>Was?<input class="feld" name="n" maxlength="80" autocomplete="off" value="${esc(x.n)}"></label><label>Anzahl<input class="feld" name="a" inputmode="decimal" autocomplete="off" value="${String(x.a).replace('.', ',')}"></label><label>Zusammen<input class="feld" name="b" inputmode="decimal" autocomplete="off" value="${x.c ? esc(hbZahl(x.c)) : ''}"></label></div>${v !== null ? `<button type="button" class="chip bp-v" data-a="bp-vorschlag" data-c="${v}">Steht da ${esc(hbZahl(v))}? Dann geht der Bon auf.</button>` : ''}${bpKnoepfe(!neu)}</form>`; }
    return;
  }
  const n = bpAlle(), fertig = n.every(x => bp.ok.has(x)), w = bp.wahl;
  f.innerHTML = `<p class="bp-stand ${l.rest ? 'offen' : 'gut'}" data-bp-stand>${l.rest ? `${hbEuro(p.cent)} · ${l.rest > 0 ? `${hbEuro(l.rest)} fehlen noch` : `${hbEuro(-l.rest)} zu viel`}` : `${ic('haken')} ${hbEuro(p.cent)}, geht genau auf`}</p>${hbTrennt() ? hbPFAlle(bp.ziel, p.artikel) : ''}<div class="reihe">${bp.zurueck.length ? '<button class="hb-wort" data-a="bp-zurueck">Rückgängig</button>' : ''}<button class="knopf hell" data-a="bp-aendern" ${w === null ? 'hidden' : ''}>Ändern</button><button class="knopf hell" data-a="bp-neu" ${l.rest > 0 && !l.frei.length && w === null ? '' : 'hidden'}>${ic('plus')} Artikel</button><button class="knopf pm-knopf" data-a="bp-fertig">${fertig ? 'Fertig' : 'Alles stimmt'}</button></div>`;
}
const bpKnoepfe = weg => `<div class="reihe"><button class="knopf pm-knopf" type="submit" style="flex:1">Speichern</button>${weg ? '<button class="knopf hell" type="button" data-a="bp-weg">Weg</button>' : ''}<button class="knopf hell" type="button" data-a="bp-ab">Abbrechen</button></div>`;
const bpForm = k => { if (k === 's' && bp.p.fest) return toast('Dieser Betrag steht so im Kontoauszug.'); bp.form = bp.wahl = k; bpNeu(); const e = bpDa()?.querySelector(`[data-bp="${k}"]`), f = bpDa()?.querySelector('.bp-fuss .feld'); f?.focus({preventScroll:true}); f?.select?.(); e?.scrollIntoView({block:'center'}); };
/** Ein Schreiben, dann das Portemonnaie dahinter nachziehen. */
async function bpTun(e, danach){
  const { ziel, p } = bp, vor = { artikel:p.artikel, cent:p.cent }; try { const war = await H().bonBerichtigen(ziel, e); if (!e.geprueft) bp.zurueck.push({ ...vor, vergessen:war });
    if (e.artikel) p.artikel = e.artikel; if (e.cent !== undefined) p.cent = e.cent; await pmLaden(false); const q = hb.fragen.find(x => x.id === ziel); if (q && e.cent !== undefined) q.bon = { ...q.bon, cent:e.cent }; if (s.offen === 'geld') stadtNeu(); hbGleichen(false); danach?.(war); bpNeu(); return true; } catch (x) { toast(fehlerText(x)); return false; }
}
/** Privat oder Firma umgestellt: die Ansicht zieht nach, ohne den Bon neu zu lesen. */
const bpFirma = (ziel, nr, f) => { if (!bpDa() || bp.ziel !== ziel) return; bp.p.artikel = bp.p.artikel.map((x, i) => { if (nr !== 'alle' && !nr.includes(i)) return x; const y = { ...x }; if (f) y.f = 1; else delete y.f; return y; }); bpNeu(); };
Object.assign(A, {
  'bp-auf': e => { tippFertig($('fensterort')); void bonPruefen(e.dataset.ziel); },
  'bp-zoom': e => { bp.zoom = Math.max(1, Math.min(4, bp.zoom * (e.dataset.z > 0 ? 1.5 : 1 / 1.5))); if (bp.a) bpNeu(); },
  'bp-aendern': () => { if (bp.wahl !== null) bpForm(bp.wahl); }, 'bp-neu': () => bpForm('n'), 'bp-ab': () => { bp.form = null; bpNeu(); },
  'bp-vorschlag': e => { const f = e.closest('form'); f.b.value = hbZahl(+e.dataset.c); f.requestSubmit(); },
  'bp-weg': () => { const nr = bp.form; if (typeof nr !== 'number') return; bp.form = bp.wahl = null; void bpTun({ artikel:bp.p.artikel.filter((_, i) => i !== nr) }, () => { bp.ok = new Set([...bp.ok].flatMap(k => typeof k !== 'number' ? [k] : k === nr ? [] : [k > nr ? k - 1 : k])); }); },
  'bp-zurueck': async () => { const z = bp.zurueck.pop(); if (!z) return; if (await bpTun({ artikel:z.artikel, ...(z.cent !== bp.p.cent ? { cent:z.cent } : {}), vergessen:z.vergessen })) { bp.zurueck.pop(); bp.wahl = null; bp.ok.clear(); bpNeu(); } else bp.zurueck.push(z); },
  'bp-fertig': async () => { bp.ok = new Set(bpAlle()); const auf = !bp.l.rest; if (!bp.p.offen && !bp.p.geprueft && !await bpTun({ geprueft:true })) return; vollbildZu(); toast(bp.p.offen ? 'Geprüft. Jetzt nur noch die Frage beantworten.' : auf ? 'Bon geprüft.' : `Bon geprüft. ${hbEuro(Math.abs(bp.l.rest))} ${bp.l.rest > 0 ? 'stehen als „Nicht gelesen“ da' : 'sind zu viel'}.`); },
});
document.addEventListener('click', ev => { const e = ev.target.closest?.('.bonpruefen .bp-z'); if (!e || !bp.l) return; const k = /^\d+$/.test(e.dataset.bp) ? +e.dataset.bp : e.dataset.bp, zwei = bp.tipp.k === k && ev.timeStamp - bp.tipp.t < 420; bp.tipp = { t:zwei ? 0 : ev.timeStamp, k };
  if (typeof k === 'string' && k[0] === 'f') return bpForm(k); if (zwei) { bp.ok.delete(k); return bpForm(k); } if (bp.form !== null && bp.form !== k) { bp.form = null; } if (bp.form === k) return;
  bp.ok.has(k) ? bp.ok.delete(k) : bp.ok.add(k); bp.wahl = k; bpNeu(); bpDa()?.querySelector(`[data-bp="${k}"]`)?.focus({preventScroll:true}); });
document.addEventListener('submit', ev => { const f = ev.target, form = f.dataset?.form; if (form !== 'bp-zeile' && form !== 'bp-summe') return; ev.preventDefault();
  const c = H().cent(f.b.value.trim()); if (c === null || !c) { toast('Bitte einen Betrag eintragen, zum Beispiel 12,50.'); return f.b.focus(); }
  if (form === 'bp-summe') { bp.form = null; return void bpTun({ cent:Math.abs(c) }, () => bp.ok.add('s')); }
  const n = f.n.value.trim(), a = Number(f.a.value.replace(',', '.')); if (!n) { toast('Bitte eintragen, was es war.'); return f.n.focus(); } if (!(a > 0)) { toast('Bitte eine Anzahl eintragen.'); return f.a.focus(); }
  const k = bp.form, l = [...bp.p.artikel]; let nr = k, alt = null; if (typeof k === 'number') { alt = l[k]; l[k] = { ...alt, n, a, c }; } else { const i = k[0] === 'f' ? +k.slice(1) : Infinity, nach = bp.l.posten.findIndex(q => q.zeile !== null && q.zeile > i); nr = nach < 0 ? l.length : nach; l.splice(nr, 0, { n, a, c, ...(c < 0 ? { x:1 } : {}) }); }
  bp.form = null; if (alt && alt.n === n && alt.a === a && alt.c === c) { bp.ok.add(nr); return bpNeu(); }
  void bpTun({ artikel:l, ...(alt && alt.n !== n ? { lernen:[alt.n, n] } : {}) }, war => { if (!alt) bp.ok = new Set([...bp.ok].map(q => typeof q === 'number' && q >= nr ? q + 1 : q)); bp.ok.add(nr); bp.wahl = nr; if (war.length) toast(`Gemerkt: „${alt.n}“ heißt künftig „${n}“.`); }); });
addEventListener('resize', () => { if (bpDa() && bp.l && bp.form === null) bpNeu(); });
