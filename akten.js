'use strict';
/* ---------- Akten wie im Explorer (0.9.72, Klaus 28.12.2026) ----------
   Baum: Person › Bereich › Art › Unterlage, mit derselben Einordnung und denselben Zahlen wie „Deine Unterlagen“ auf der Startseite. Selbst angelegte Fächer stehen getrennt als „Eigene Mappen“.
   Ziehen: Maus sofort ab wenigen Pixeln, Finger nach langem Drücken; ohne Bewegung losgelassen öffnet es das Menü (auch rechte Maustaste, Menü-Taste). Ablegen ändert genau eine Angabe (src/ordnen.ts),
   danach „3 Unterlagen: Bereich Auto & Mobilität · Rückgängig“. Seiten ordnen und „liegen vermutlich falsch herum“: src/seiten.ts, src/seitenfolge.ts. Lädt nach app.js und nutzt dessen Helfer. */
window.PAAkten = (() => {
  const auf = new Set(); let ersterBlick = true, anker = null;
  const N = n => `${n} ${n === 1 ? 'Unterlage' : 'Unterlagen'}`, kurz = b => encodeURIComponent(b), lang = b => decodeURIComponent(b), vgl = (a, b) => String(a).localeCompare(String(b), 'de', {numeric:true, sensitivity:'base'});
  const dok = id => (echt.liste || []).find(d => d.id === id), istPdf = d => !!d && /\.pdf$/i.test(d.originalName);
  const artVon = d => notizAngabe(d, 'Art') || echtArt(d);

  /* ---------- Baum ---------- */
  const stand = jeStand(() => {
    const ak = AK(), l = echt.liste || [], person = new Map(ak.personen.map(p => [p.id, new Set(docsZuPerson(p))])), hat = new Set();
    for (const a of ak.akten) if (a.person && person.has(a.person)) for (const d of docsInAkte(a.id)) person.get(a.person).add(d);
    for (const m of person.values()) for (const d of m) hat.add(d);
    const faecher = docs => { const m = new Map(); for (const d of docs) { const b = kanonBereich(d.category), a = artVon(d); if (!m.has(b)) m.set(b, new Map()); const x = m.get(b); if (!x.has(a)) x.set(a, []); x.get(a).push(d); } return m; };
    const ohne = l.filter(d => !hat.has(d));
    /* Vermerkte andere Namen (Notiz des Organizers, Vorschlag der KI): gehören niemandem aus der Akte, sind aber nicht herrenlos */
    const name = d => { const v = kiv.get(d.id), g = [...personAusNotiz(d), ...(v ? v.personen || [] : [])].filter(n => !/^(unbekannt|allgemein|alle|ohne angabe)$/i.test(n)); return g.find(n => !ak.personen.some(p => gleichName(p.name, n))) || ''; };
    const fremd = new Map(ohne.map(d => [d, name(d)]).filter(x => x[1]));
    return { person:new Map([...person].map(([id, m]) => [id, { docs:l.filter(d => m.has(d)), f:faecher(m) }])), ohne, ohneF:faecher(ohne), fremd, frei:ohne.filter(d => !fremd.has(d)) }; });
  /** Unterlagen eines Knotens: „p:ID“, „p:ID|b:Bereich“, „p:ID|b:…|t:Art“, „…|a:ID“ (eigene Mappe), „g“ (Mappen für alle), „ohne“ (ohne Person). */
  const teile = k => { const o = {}; for (const x of String(k || '').split('|')) { const i = x.indexOf(':'); if (i < 0) o[x] = true; else o[x.slice(0, i)] = x[0] === 'b' || x[0] === 't' ? lang(x.slice(i + 1)) : x.slice(i + 1); } return o; };
  function docs(k){
    const t = teile(k), z = stand(); if (!k) return echt.liste || []; if (t.a) return docsInAkte(t.a);
    if (t.g) { const s1 = new Set(AK().akten.filter(a => !a.person).flatMap(a => docsInAkte(a.id))); return (echt.liste || []).filter(d => s1.has(d)); }
    const x = t.ohne ? { docs:z.ohne, f:z.ohneF } : z.person.get(t.p); if (!x) return []; if (!t.b) return x.docs;
    const arten = x.f.get(t.b); return !arten ? [] : t.t ? arten.get(t.t) || [] : [...arten.values()].flat(); }
  const liste = () => echtSortiert(docs(s.bereich || ''));
  const bild = p => `<svg class="icon eordner" viewBox="0 0 24 24" aria-hidden="true">${P[p]}</svg>`;
  const zeile = (k, wort, n, o = {}) => `<button class="eknoten${o.tief ? ' unter' : ''}${s.bereich === k ? ' an' : ''}${o.kinder && auf.has(k) ? ' offen' : ''}" data-a="akte-auf" data-id="${esc(k)}" ${o.kinder ? `aria-expanded="${auf.has(k)}"` : ''} ${o.ziel === false ? '' : 'data-ziel'}><span class="epfeil${o.kinder ? '' : ' leer'}">${ic('weiter')}</span>${bild(o.bild || 'akten')}<span class="ename" title="${esc(wort)}">${esc(wort)}</span><b>${n}</b></button>`;
  const bereiche = (vor, f) => [...f].sort((a, b) => vgl(a[0], b[0])).map(([b, arten]) => { const k = `${vor}|b:${kurz(b)}`, n = [...arten.values()].reduce((x, l) => x + l.length, 0);
    return `<li>${zeile(k, b, n, { tief:true, kinder:true })}${auf.has(k) ? `<ul>${[...arten].sort((x, y) => vgl(x[0], y[0])).map(([a, l]) => `<li>${zeile(`${k}|t:${kurz(a)}`, a, l.length, { tief:true })}</li>`).join('')}</ul>` : ''}</li>`; }).join('');
  const mappen = (vor, l) => l.length ? `<li class="emappen"><small>Eigene Mappen</small><ul>${l.map(a => `<li>${zeile(`${vor}|a:${a.id}`, a.titel, docsInAkte(a.id).length, { tief:true, bild:'ordner' })}</li>`).join('')}</ul></li>` : '';
  function baum(){
    const ak = AK(), z = stand(), gemeinsam = ak.akten.filter(a => !a.person);
    if (ersterBlick && echt.liste && (ak.personen.length || z.ohne.length)) { ersterBlick = false; if (ak.personen.length === 1) auf.add('p:' + ak.personen[0].id); else if (!ak.personen.length) auf.add('ohne'); if (gemeinsam.length) auf.add('g'); }
    const knoten = ak.personen.map(p => { const k = 'p:' + p.id, x = z.person.get(p.id), meine = ak.akten.filter(a => a.person === p.id);
      return `<li>${zeile(k, p.name, x.docs.length, { bild:'person', kinder:true })}${auf.has(k) ? `<ul>${bereiche(k, x.f)}${mappen(k, meine)}</ul>` : ''}</li>`; });
    if (z.ohne.length) knoten.push(`<li>${zeile('ohne', 'Ohne Person', z.ohne.length, { kinder:true, ziel:false })}${auf.has('ohne') ? `<ul>${bereiche('ohne', z.ohneF)}</ul>` : ''}</li>`);
    if (gemeinsam.length) knoten.push(`<li>${zeile('g', 'Eigene Mappen', docs('g').length, { kinder:true, ziel:false })}${auf.has('g') ? `<ul>${gemeinsam.map(a => `<li>${zeile(`g|a:${a.id}`, a.titel, docsInAkte(a.id).length, { tief:true, bild:'ordner' })}</li>`).join('')}</ul>` : ''}</li>`);
    return `<ul class="ebaumliste"><li><button class="eknoten alle${s.bereich ? '' : ' an'}" data-a="akte-auf" data-id="" aria-expanded="true"><span class="epfeil">${ic('weiter')}</span>${bild('person')}<span class="ename">Alle Personen</span><b>${ak.personen.length}</b></button><ul id="akten-liste">${knoten.join('')}</ul></li></ul>`;
  }
  function ansicht(){
    { const l = String(s.bereich || '').split('|'); for (let i = 1; i < l.length; i++) auf.add(l.slice(0, i).join('|')); } // von anderswo gewählt: der Zweig darüber ist offen
    const ak = AK(), k = s.bereich || '', t = teile(k), p = t.p ? ak.personen.find(x => x.id === t.p) : null, a = t.a ? akteVon(t.a) : null;
    const pfad = ['Alle Personen', p ? p.name : t.ohne ? 'Ohne Person' : t.g ? 'Eigene Mappen' : null, p && a ? 'Eigene Mappen' : null, t.b || null, t.t || null, a ? a.titel : null].filter(Boolean);
    const l = liste(), zeig = echt.zeig || ECHT_SEITE, wahl = a ? a.id : p ? p.id : '';
    return `<h1 class="titel">Akten</h1>${niemandZeile()}
     <div class="ekopf akopf"><button class="chip" data-a="person-neu">${ic('plus')} Person</button><button class="chip" data-a="akte-neu">${ic('plus')} Eigene Mappe</button><button class="chip" data-a="akte-stift" data-id="${esc(wahl)}" ${wahl ? '' : 'disabled'} data-tipp="${wahl ? (a ? 'Mappe ändern: Name, wem sie gehört, entfernen' : 'Person ändern: Name, Rolle, zusammenlegen, entfernen') : 'Erst links eine Person oder Mappe wählen'}">${ic('stift')} Zuordnung</button><button class="chip" data-a="echt-wahl" data-echt-wahl-knopf aria-pressed="${!!echt.wahl}">${echt.wahl ? 'Fertig' : 'Auswählen'}</button><button class="chip" data-a="seitenfolge" ${l.some(istPdf) ? '' : 'disabled'} data-tipp="Unterlagen finden, deren Seiten falsch herum liegen">Seitenfolge prüfen</button>${ak.beispiel ? `<button class="chip" data-a="beispiel-weg">Beispielfamilie entfernen</button>` : !ak.personen.length && (echt.liste || []).length ? `<button class="chip" data-a="beispiel-an">Beispielfamilie anlegen</button>` : ''}</div>
     <div class="eexplorer" id="akten-ansicht"><section class="ekarte ebaumkarte"><div class="ebaum">${baum()}</div></section>
      <section class="ekarte elistekarte"><h3 class="egewaehlt apfad">${pfad.map(esc).join(' <span>›</span> ')}<b>${l.length}</b></h3>
       ${p && !a && !t.b ? steckbriefTeil(p) : ''}${echt.wahl ? wahlLeiste(l) : ''}
       ${a ? `<div class="reihe" style="margin:0 12px 6px"><button class="knopf hell klein" data-a="akte-fuellen" data-id="${esc(a.id)}">${ic('plus')} Unterlagen hineinlegen</button></div>` : ''}
       <div id="akte-liste" class="eliste">${l.length ? l.slice(0, zeig).map(d => echt.wahl ? wahlReihe(d) : echtReihe(d)).join('') + (l.length > zeig ? `<button class="zeile emehr" data-a="echt-mehr"><span class="mitte"><strong>Weitere zeigen</strong><small>${zeig} von ${l.length}</small></span></button>` : '') : '<p class="leer">Noch keine Unterlage.</p>'}</div></section></div>`;
  }
  /* Tipp: wählen und aufklappen; noch einmal: zuklappen, der Knoten darüber gilt. */
  A['akte-auf'] = e => { s.ansicht = 'akten'; const k = e.dataset.id || '', hier = (s.bereich || '') === k && !!k; if (hier) { auf.delete(k); s.bereich = k.includes('|') ? k.slice(0, k.lastIndexOf('|')) : null; } else { s.bereich = k || null; let x = ''; for (const y of k ? k.split('|') : []) { x += (x ? '|' : '') + y; auf.add(x); } } echt.zeig = ECHT_SEITE; zeigen(); };

  /* ---------- Angebot: „88 Unterlagen gehören niemandem“ (nur bei genau einer Person, nie geraten) ---------- */
  const NIE = 'pa_niemand_weg_v1', einzige = () => AK().personen.length === 1 && !AK().beispiel ? AK().personen[0] : null, wem = p => /^ich$/i.test((p.rolle || '').trim()) ? 'dir' : p.name;
  function niemandZeile(){ const p = einzige(), n = p ? stand().frei.length : 0; if (!n || n <= merkLesen(NIE, 0)) return '';
    return `<div class="karte angefangen" id="niemand"><span><b>${N(n)}</b> ${n === 1 ? 'gehört' : 'gehören'} niemandem. ${n === 1 ? '' : 'Alle '}${esc(wem(p))} zuordnen?</span><button class="knopf gruen klein" data-a="niemand">Ansehen</button><button class="rund klein geist" data-a="niemand-weg" aria-label="Ausblenden" data-tipp="Ausblenden">${ic('zu')}</button></div>`; }
  function niemandNachImport(ids){ const p = einzige(); if (!p) return ''; const da = new Set(ids), n = stand().frei.filter(d => da.has(d.id)).length; return n ? `<p data-ordf-niemand>${N(n)} ${n === 1 ? 'gehört' : 'gehören'} noch niemandem. <button class="knopf hell klein" data-a="niemand" data-ids="${esc(ids.join(' '))}">${esc(wem(p) === 'dir' ? 'Dir' : p.name)} zuordnen …</button></p>` : ''; }
  A.niemand = e => { const p = einzige(); if (!p) return; const nur = e.dataset.ids ? new Set(e.dataset.ids.split(' ')) : null, z = stand(), l = echtSortiert(z.frei.filter(d => !nur || nur.has(d.id))), fremd = [...z.fremd].filter(([d]) => !nur || nur.has(d.id));
    fenster(`${fk('Ohne Person', `${N(l.length)} → ${esc(p.name)}`)}<form data-form="niemand" data-p="${esc(p.id)}"><div class="liste ordliste"><label class="ordzeile"><input type="checkbox" class="haken" data-vorschau-alle checked><span class="mitte"><strong>Alle</strong></span></label>${l.map(d => `<label class="ordzeile"><input type="checkbox" class="haken" name="v" value="${esc(d.id)}" checked><span class="mitte"><strong>${esc(echtTitel(d))}</strong><small>Person: – → ${esc(p.name)}<span class="grau"> · ${esc(kanonBereich(d.category))}${d.documentDate ? ' · ' + echtDatum(d.documentDate) : ''}</span></small></span></label>`).join('')}</div>
      <div class="reihe"><button class="knopf gruen" type="submit">Übernehmen</button><button class="knopf hell" type="button" data-a="zu">Abbrechen</button></div></form>
      ${fremd.length ? `<details class="etext" data-niemand-fremd open><summary>Ein anderer Name steht dabei, bleibt so (${fremd.length})</summary><div class="liste ordliste">${fremd.map(([d, n]) => `<div class="ordzeile"><span class="mitte"><strong>${esc(echtTitel(d))}</strong><small>Person: ${esc(n)}</small></span></div>`).join('')}</div></details>` : ''}`, 'leser'); };
  A['niemand-weg'] = () => { merkSchreiben(NIE, stand().frei.length); mainZeigen(); };
  document.addEventListener('submit', ev => { const f = ev.target; if (f.dataset.form !== 'niemand') return; ev.preventDefault(); const k = f.querySelector('button[type=submit]'); if (k.disabled) return; const ids = [...f.querySelectorAll('input[name=v]:checked')].map(i => i.value); if (!ids.length) { toast('Nichts angehakt.'); return; } k.disabled = true;
    verschieben(ids, { person:f.dataset.p }, { nurOhnePerson:true }).then(ok => { if (ok) zu(); else k.disabled = false; }); });

  /* ---------- Verschieben: ein Schreiben, eine Meldung, ein Rückgängig ---------- */
  const satz = (n, z) => `${N(n)}: ${[z.person && `Person ${personName(z.person)}`, z.bereich && `Bereich ${z.bereich}`, z.art && `Art ${z.art}`, z.mappe && `in Mappe ${(akteVon(z.mappe) || {}).titel || ''}`, z.mappeWeg && `aus Mappe ${(akteVon(z.mappeWeg) || {}).titel || ''} genommen`].filter(Boolean).join(', ')}`;
  async function verschieben(ids, ziel, o = {}){
    if (!ids.length) return false; const fertig = arbeitet('Speichert …');
    try { const r = await T().ordnen.verschieben(ids, ziel, o); if (!r.n) { toast(ids.length === 1 ? 'Liegt schon dort.' : 'Liegen schon dort.'); return true; }
      const rueck = [r.rueck], text = satz(r.n, ziel); if (echt.wahl) echt.wahl = null; await echtLaden();
      vbz.plaene = []; vbz.einzeln = false; vbz.fertig = { n:r.n, satz:text, zurueck:async () => { const o = { n:0, offen:0 }; for (const x of rueck.reverse()) { const y = await T().ordnen.zurueck(x); o.n += y.n; o.offen = Math.max(o.offen, y.offen); } return o; } };
      /* In den Ordner einer Person gelegt, die nicht dabei steht: geändert ist nur der Bereich; die Person einen Tipp entfernt */
      const p = o.unterPerson, fehlt = p ? ids.filter(id => { const d = dok(id); return d && !(stand().person.get(p)?.docs || []).includes(d); }) : [];
      if (fehlt.length) vbz.fertig.dazu = { text:`Auch ${personName(p)} zuordnen`, tun:async () => { const f = vbz.fertig, x = await T().ordnen.verschieben(fehlt, { person:p }); rueck.push(x.rueck); await echtLaden(); f.satz = satz(r.n, { ...ziel, person:p }); f.dazu = null; } };
      vorbildZeigen(); return true; }
    catch (err) { toast(fehlerText(err)); return false; } finally { fertig(); }
  }
  async function loeschen(ids){
    const d = dok(ids[0]); if (!ids.length || (ids.length > 1 && !confirm(`${N(ids.length)} in den Papierkorb legen?`))) return; const fertig = arbeitet('Speichert …');
    try { const r = await T().herausnehmenViele(ids); zu(); echt.wahl = echt.wahl ? new Set() : null; if (echt.wahl) echt.wahl = null; await echtLaden(); vbz.plaene = []; const n = r.verschoben + r.nurArchiviert; if (n) vbz.fertig = { n, satz:n === 1 ? `„${echtTitel(d)}“ liegt im Papierkorb` : `${N(n)} liegen im Papierkorb`, zurueck:async () => { const x = await T().zurueckholenViele(ids), k = x.verschoben + x.nurArchiviert; return { n:k, offen:n - k, grund:'Liegt nicht mehr im Papierkorb.' }; } }; vorbildZeigen(); if (r.fehler.length) toast(r.fehler[0]); else if (!n) toast('Lag schon im Papierkorb.'); }
    catch (err) { toast(fehlerText(err)); } finally { fertig(); }
  }

  /* ---------- Markieren: Strg und Umschalt mit der Maus, Haken mit dem Finger ---------- */
  const ZEILE = '#echt .eliste .ezeile[data-id], #akte-liste .ezeile[data-id]', zeileVon = t => t && t.closest ? t.closest(ZEILE) : null;
  const gemeint = id => echt.wahl && echt.wahl.has(id) ? wahlIds() : [id];
  document.addEventListener('mousedown', ev => { if (ev.shiftKey && zeileVon(ev.target)) ev.preventDefault(); });
  document.addEventListener('click', ev => { const z = zeileVon(ev.target); if (!z || !(ev.ctrlKey || ev.metaKey || ev.shiftKey)) return; ev.preventDefault(); ev.stopPropagation(); const id = z.dataset.id, l = wahlListe().map(d => d.id); if (!echt.wahl) echt.wahl = new Set();
    if (ev.shiftKey) { const a = l.indexOf(anker !== null && l.includes(anker) ? anker : l.find(x => echt.wahl.has(x)) || id), b = l.indexOf(id); if (!(ev.ctrlKey || ev.metaKey)) echt.wahl = new Set(); for (let i = Math.min(a, b); i <= Math.max(a, b); i++) echt.wahl.add(l[i]); }
    else { if (echt.wahl.has(id)) echt.wahl.delete(id); else echt.wahl.add(id); anker = id; } if (!echt.wahl.size) echt.wahl = null; mainZeigen(); fokus(id); }, true);
  document.addEventListener('change', ev => { const h = ev.target.closest && ev.target.closest('[data-echt-wahl]'); if (h) anker = h.value; });
  const fokus = id => { const z = document.querySelector(`#main [data-reihe="${CSS.escape(id)}"] .ezeile`); if (z) z.focus({ preventScroll:true }); };
  document.addEventListener('keydown', ev => { const z = zeileVon(ev.target); if (!z) return; const id = z.dataset.id;
    if (ev.key === 'Delete') { ev.preventDefault(); loeschen(gemeint(id)); }
    else if (ev.key === ' ' && ev.ctrlKey) { ev.preventDefault(); z.dispatchEvent(new MouseEvent('click', { bubbles:true, cancelable:true, ctrlKey:true })); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'a') { ev.preventDefault(); echt.wahl = new Set(wahlListe().map(d => d.id)); mainZeigen(); fokus(id); }
    else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { const l = [...z.closest('.eliste').querySelectorAll('.ezeile[data-id]')], n = l[l.indexOf(z) + (ev.key === 'ArrowDown' ? 1 : -1)]; if (n) { ev.preventDefault(); n.focus(); } } });

  /* ---------- Menü an der Datei ---------- */
  let vonWo = null;
  function menueAn(x, y, el){ const m = document.querySelector('#menueort .menue>div'); if (!m) return; vonWo = el && el.dataset ? (el.dataset.reihe || el.dataset.id || null) : null; if (!x && !y && el) { const r = el.getBoundingClientRect(); x = r.left + 24; y = r.bottom; }
    m.style.right = 'auto'; m.style.maxHeight = 'calc(100vh - 16px)'; m.style.maxHeight = 'calc(100svh - 16px)'; const b = m.offsetWidth, h = m.offsetHeight; m.style.left = Math.max(8, Math.min(x, innerWidth - b - 8)) + 'px'; m.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + 'px'; const k = m.querySelector('button'); if (k) k.focus({ preventScroll:true }); }
  function dateiMenue(ids, x, y, el){ const d = dok(ids[0]); if (!d) return; const n = ids.length, eins = n === 1, pdfs = ids.filter(id => istPdf(dok(id))).length, t = teile(s.ansicht === 'akten' ? s.bereich : ''), k = (a, i, w, extra = '') => `<button role="menuitem" data-a="${a}" data-ids="${esc(ids.join(' '))}" data-id="${esc(ids[0])}" ${extra}>${i ? ic(i) : ''}${w}</button>`;
    menue(`${eins ? '' : `<h3>${N(n)}</h3>`}${eins ? k(istPdf(d) || /\.(png|jpe?g|webp)$/i.test(d.originalName) ? 'leser' : 'echt-oeffnen', 'auge', 'Öffnen') + k('datei-bearbeiten', 'stift', 'Bearbeiten') : ''}${k('datei-verschieben', 'akten', 'Verschieben nach …')}${t.a ? k('datei-aus-mappe', 'zurueck', `Aus Mappe „${esc((akteVon(t.a) || {}).titel || '')}“ nehmen`, `data-m="${esc(t.a)}"`) : ''}
      ${eins && pdfs ? k('datei-seiten', 'umkehren', 'Seiten ordnen') : ''}${pdfs ? k('datei-umkehren', 'umkehren', eins ? 'Seiten umkehren' : `Seiten umkehren (${pdfs})`) : ''}${eins && d.original ? k('seiten-original', 'zurueck', 'Original zurückholen') : ''}${!eins && pdfs ? k('seitenfolge', 'lupe', 'Seitenfolge prüfen') : ''}${eins && s.ansicht !== 'eingang' ? k('datei-markieren', 'haken', echt.wahl && echt.wahl.has(ids[0]) ? 'Nicht mehr markieren' : 'Markieren') : ''}<hr>${k('datei-loeschen', 'muell', 'Löschen')}`, 'knotenmenue dateimenue'); menueAn(x, y, el); }
  const ids = e => e.dataset.ids ? e.dataset.ids.split(' ') : e.dataset.id ? [e.dataset.id] : wahlIds();
  document.addEventListener('contextmenu', ev => { const r = ev.target.closest && ev.target.closest('main .ereihe[data-reihe]'); if (!r || ev.target.closest('input,textarea,select,.esteckbrief,.estift')) return; ev.preventDefault(); if (zug || warte || Date.now() - zuletzt < 700) return; dateiMenue(gemeint(r.dataset.reihe), ev.clientX, ev.clientY, r); });
  document.addEventListener('keydown', ev => { const m = document.querySelector('#menueort .knotenmenue>div'); if (!m) return; const l = [...m.querySelectorAll('button')], i = l.indexOf(document.activeElement); if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); (l[(i + (ev.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length] || l[0]).focus(); }
    else if (ev.key === 'Tab') menueZu(); else if (ev.key === 'Escape' && vonWo) { const id = vonWo; setTimeout(() => fokus(id), 0); } }, true); /* vor dem Hörer in app.js, der das Menü schließt */
  Object.assign(A, {
    'datei-mehr':e => { const l = wahlIds(); if (!l.length) { toast('Erst Unterlagen anhaken.'); return; } const r = e.getBoundingClientRect(); dateiMenue(l, r.left, r.bottom + 4, null); },
    'datei-bearbeiten':e => { menueZu(); const id = e.dataset.id; if (document.querySelector(`main [data-reihe="${CSS.escape(id)}"]`)) { echt.stift = null; A['echt-stift'](e); } else fZuordnen(id); },
    'datei-markieren':e => { const id = e.dataset.id; if (!echt.wahl) echt.wahl = new Set(); if (echt.wahl.has(id)) echt.wahl.delete(id); else echt.wahl.add(id); anker = id; mainZeigen(); },
    'datei-loeschen':e => { const l = ids(e); menueZu(); loeschen(l); }, 'datei-aus-mappe':e => { const l = ids(e); menueZu(); verschieben(l, { mappeWeg:e.dataset.m }); },
    'datei-verschieben':e => { const l = ids(e); menueZu(); if (!l.length) { toast('Erst Unterlagen anhaken.'); return; } fVerschieben(l); },
    'datei-seiten':e => { menueZu(); fSeiten(e.dataset.id); }, 'datei-umkehren':e => { const l = ids(e).filter(id => istPdf(dok(id))); menueZu(); if (l.length === 1) return seitenLos([{ id:l[0] }]); folgeFenster('Seiten umkehren', l.map(id => ({ id, art:'umgekehrt', sicher:true, titel:echtTitel(dok(id)), grund:'', summe:dok(id).checksum || undefined })), []); },
  });
  /* „Verschieben nach …“: für alle, die nicht ziehen wollen oder können */
  function fVerschieben(l){ const ak = AK(); fenster(`${fk('Verschieben nach …', l.length === 1 ? esc(echtTitel(dok(l[0]) || {})) : N(l.length))}<form class="felder" data-form="verschieben" data-ids="${esc(l.join(' '))}">
     ${ak.personen.length ? `<label>Person <select class="feld" name="person"><option value="">unverändert</option>${ak.personen.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label>` : ''}
     <label>Bereich <input class="feld" name="bereich" list="dv-bereiche" maxlength="60" autocomplete="off" placeholder="unverändert"></label><datalist id="dv-bereiche">${echtBereiche().map(b => `<option value="${esc(b)}">`).join('')}</datalist>
     <label>Art <input class="feld" name="art" list="dv-arten" maxlength="60" autocomplete="off" placeholder="unverändert"></label><datalist id="dv-arten">${echtArten().map(x => `<option value="${esc(x)}">`).join('')}</datalist>
     ${ak.akten.length ? `<label>Eigene Mappe <select class="feld" name="mappe"><option value="">unverändert</option>${ak.akten.map(a => `<option value="${esc(a.id)}">${esc(a.titel)}${a.person ? ' · ' + esc(personName(a.person)) : ''}</option>`).join('')}</select></label>` : ''}
     <div class="liste ordliste" data-verschieben-liste></div><button class="knopf gruen voll" type="submit" disabled>Übernehmen</button></form>`, 'leser'); }
  const zielAusForm = f => { const z = {}; if (f.person && f.person.value) z.person = f.person.value; if (f.bereich.value.trim()) z.bereich = echtBereich(f.bereich.value); if (f.art.value.trim()) z.art = eins(f.art.value); if (f.mappe && f.mappe.value) z.mappe = f.mappe.value; return z; };
  document.addEventListener('input', ev => { const f = ev.target.form; if (!f || f.dataset.form !== 'verschieben') return; const z = zielAusForm(f), l = f.dataset.ids.split(' ').map(dok).filter(Boolean), da = Object.keys(z).length > 0; f.querySelector('[type=submit]').disabled = !da;
    const reihe = d => { const w = [z.person && ['Person', echtPersonen(d).join(', '), personName(z.person)], z.bereich && ['Bereich', kanonBereich(d.category), z.bereich], z.art && ['Art', notizAngabe(d, 'Art'), z.art], z.mappe && ['Mappe', '', (akteVon(z.mappe) || {}).titel]].filter(Boolean); return `<div class="ordzeile"><span class="mitte"><strong>${esc(echtTitel(d))}</strong>${w.map(([a, v, n]) => `<small>${a}: ${esc(v || '–')} → ${esc(n)}</small>`).join('')}</span></div>`; };
    f.querySelector('[data-verschieben-liste]').innerHTML = da ? l.slice(0, 100).map(reihe).join('') + (l.length > 100 ? `<p class="leer">und ${l.length - 100} weitere</p>` : '') : ''; });
  document.addEventListener('submit', ev => { const f = ev.target; if (f.dataset.form !== 'verschieben') return; ev.preventDefault(); const k = f.querySelector('[type=submit]'), z = zielAusForm(f); if (k.disabled || !Object.keys(z).length) return; k.disabled = true; const t = teile(s.ansicht === 'akten' ? s.bereich : ''); verschieben(f.dataset.ids.split(' '), z, { vonPerson:t.p || null }).then(ok => { if (ok) zu(); else k.disabled = false; }); });

  /* ---------- Ziehen ---------- */
  let warte = null, zug = null, zuletzt = 0, schluck = 0;
  /** Was das Ablegen auf diesem Knoten ändert; null = kein Ziel. Im Baum der Startseite je nachdem, wonach er geordnet ist (Bereich oder Person). */
  function zielVon(k){ if (!k) return null;
    if (k.closest('#echt')) { const w = echtSort(), key = k.dataset.k || '', [g, u] = key.split(SEP); if (!key || ['datum', 'art', 'absender'].includes(w)) return null;
      if (w === 'person') { const p = AK().personen.find(x => x.name === g); return u ? { ziel:{ bereich:u }, p:p && p.id } : p ? { ziel:{ person:p.id } } : null; } return { ziel:u ? { bereich:g, art:u } : { bereich:g } }; }
    if (!('ziel' in k.dataset)) return null; const t = teile(k.dataset.id); return t.a ? { ziel:{ mappe:t.a } } : t.t ? { ziel:{ bereich:t.b, art:t.t }, p:t.p } : t.b ? { ziel:{ bereich:t.b }, p:t.p } : t.p ? { ziel:{ person:t.p } } : null; }
  const knotenAn = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest ? e.closest('#akten-ansicht .eknoten, #echt .ebaum .eknoten') : null; };
  function starten(){ const w = warte; warte = null; clearTimeout(w.uhr); zug = { ...w, ids:gemeint(w.id), bewegt:false, knoten:null }; const g = zug.geist = document.createElement('div'); g.className = 'zieh-geist'; g.setAttribute('aria-hidden', 'true'); document.body.append(g);
    document.querySelectorAll('main .ereihe').forEach(r => { if (zug.ids.includes(r.dataset.reihe)) r.querySelector('.ezeile').classList.add('gezogen'); }); document.body.classList.add('zieht-datei'); setzen(w.x, w.y); if (w.finger && navigator.vibrate) try { navigator.vibrate(20); } catch { /* ohne */ } zug.rollt = setInterval(rollen, 16); }
  function setzen(x, y){ const z = zug; z.jx = x; z.jy = y; const k = knotenAn(x, y), ziel = zielVon(k); if (z.knoten !== k) { clearTimeout(z.klapp); z.knoten = k; if (k && k.getAttribute('aria-expanded') === 'false') z.klapp = setTimeout(() => aufklappen(k), 650); }
    document.querySelectorAll('.eknoten.ziel').forEach(n => { if (n !== k || !ziel) n.classList.remove('ziel'); }); if (k && ziel) k.classList.add('ziel');
    const wort = z.ids.length === 1 ? echtTitel(dok(z.ids[0]) || {}) : N(z.ids.length); z.geist.textContent = ziel ? satz(z.ids.length, ziel.ziel) : wort; z.geist.style.left = Math.max(70, Math.min(x, innerWidth - 70)) + 'px'; z.geist.style.top = Math.max(60, y) + 'px'; }
  /* Beim Ziehen über einem zugeklappten Ordner stehen bleiben klappt ihn auf; nur der Baum wird neu gezeichnet */
  function aufklappen(k){ if (!zug) return; if (k.closest('#echt')) { echt.auf.add(k.dataset.k); const o = document.querySelector('#echt .ebaumkarte'); o.innerHTML = echtBaum(echt.liste); } else { auf.add(k.dataset.id); const o = document.querySelector('#akten-ansicht .ebaum'); if (o) o.innerHTML = baum(); } if (zug) { zug.knoten = null; setzen(zug.jx, zug.jy); } }
  /* Am Rand mitrollen: der Baum in seiner Karte, sonst die Seite */
  function rollen(){ if (!zug || !zug.bewegt) return; const { jx:x, jy:y } = zug, b = document.querySelector('#akten-ansicht .ebaumkarte, #echt .ebaumkarte'), r = b && b.getBoundingClientRect(), tempo = v => Math.sign(v) * Math.max(2, Math.min(18, Math.abs(v) / 3)); let v = 0;
    if (r && x >= r.left && x <= r.right && y > r.top - 10 && y < r.bottom + 10 && b.scrollHeight > b.clientHeight + 1) { v = y < r.top + 40 ? y - r.top - 40 : y > r.bottom - 40 ? y - r.bottom + 40 : 0; if (v) { const vor = b.scrollTop; b.scrollTop += tempo(v); if (b.scrollTop !== vor) return setzen(x, y); } }
    const kopf = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kopfh')) || 0, oben = kopf + 56, unten = innerHeight - 56; v = y < oben ? y - oben : y > unten ? y - unten : 0; if (v) { const vor = scrollY; scrollBy(0, tempo(v)); if (scrollY !== vor) setzen(x, y); } }
  function ende(){ if (warte) clearTimeout(warte.uhr); warte = null; if (!zug) return; clearInterval(zug.rollt); clearTimeout(zug.klapp); zug.geist.remove(); zug = null; document.body.classList.remove('zieht-datei'); document.querySelectorAll('.eknoten.ziel').forEach(k => k.classList.remove('ziel')); document.querySelectorAll('.ezeile.gezogen').forEach(k => k.classList.remove('gezogen')); }
  function loslassen(x, y){ const z = zug, ziel = zielVon(knotenAn(x, y)); zuletzt = Date.now(); schluck = Date.now(); ende(); if (!z.finger) zuletzt = 0; const t = teile(s.ansicht === 'akten' ? s.bereich : '');
    if (!z.finger && !z.bewegt) { schluck = 0; return; } /* nur langsam geklickt: der Klick gilt */ if (z.finger && !z.bewegt) return dateiMenue(z.ids, x, y, document.querySelector(`main [data-reihe="${CSS.escape(z.id)}"]`)); if (ziel) verschieben(z.ids, ziel.ziel, { vonPerson:t.p || null, unterPerson:ziel.p || null }); }
  document.addEventListener('pointerdown', ev => { if (ev.button > 0 || zug || ev.ctrlKey || ev.shiftKey || ev.metaKey) return; const z = ev.target.closest && ev.target.closest('main .ereihe .ezeile[data-id]'); if (!z || !ev.isPrimary) return; const finger = ev.pointerType === 'touch'; warte = { id:z.dataset.id, x:ev.clientX, y:ev.clientY, finger, uhr:setTimeout(() => { if (warte) starten(); }, 450) }; });
  const bewegt = (x, y) => { if (warte) { const weit = Math.hypot(x - warte.x, y - warte.y); if (warte.finger) { if (weit > 10) ende(); return false; } if (weit <= 5) return false; starten(); } if (!zug) return false; if (!zug.bewegt && Math.hypot(x - zug.x, y - zug.y) <= (zug.finger ? 8 : 0)) return true; zug.bewegt = true; setzen(x, y); return true; };
  document.addEventListener('pointermove', ev => { if ((warte || zug) && ev.pointerType !== 'touch' && !(ev.buttons & 1)) return ende(); if (bewegt(ev.clientX, ev.clientY)) ev.preventDefault(); }, { passive:false });
  document.addEventListener('pointerup', ev => { if (zug) loslassen(ev.clientX, ev.clientY); else ende(); });
  /* Android kann beim Ziehen pointercancel schicken; dann tragen die Touch-Ereignisse weiter */
  document.addEventListener('pointercancel', () => { if (warte) ende(); else if (zug && !zug.finger) ende(); });
  document.addEventListener('touchmove', ev => { if (!zug) return; if (ev.cancelable) ev.preventDefault(); const t = ev.touches[0]; if (t) bewegt(t.clientX, t.clientY); }, { passive:false });
  document.addEventListener('touchend', ev => { if (!zug && Date.now() - zuletzt < 400 && ev.cancelable) ev.preventDefault(); /* sonst schlösse der nachgereichte Klick das eben geöffnete Menü */ if (zug) { const t = ev.changedTouches[0]; if (ev.cancelable) ev.preventDefault(); loslassen(t ? t.clientX : zug.jx, t ? t.clientY : zug.jy); } }, { passive:false }); document.addEventListener('touchcancel', () => ende());
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && zug) { ev.stopPropagation(); ende(); schluck = Date.now(); } }, true); addEventListener('blur', () => { if (zug && !zug.finger) ende(); });
  document.addEventListener('click', ev => { if (Date.now() - schluck < 400) { schluck = 0; ev.stopPropagation(); ev.preventDefault(); } }, true);

  /* ---------- Seiten ordnen ---------- */
  const bilder = async (pdf, i, breit) => { const p = await pdf.getPage(i + 1), g = p.getViewport({ scale:1 }), v = p.getViewport({ scale:Math.min(breit / g.width, breit * 1.42 / g.height) * Math.min(2, devicePixelRatio || 1) }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); await p.render({ canvasContext:c.getContext('2d'), viewport:v }).promise; return c; };
  async function fSeiten(id){
    const d = dok(id); if (!d) return; if (!window.WFPZiehen) await new Promise((ok, nein) => { const k = document.createElement('script'); k.src = `./vendor/dokument/pro-ziehen.js?v=${FASSUNG}`; k.onload = ok; k.onerror = () => nein(new Error('Das Ordnen ließ sich nicht laden.')); document.head.append(k); }).catch(e => toast(fehlerText(e)));
    fenster(`${fk('Seiten ordnen', esc(echtTitel(d)))}<div class="reihe sreihe"><button class="knopf hell" data-a="seiten-umkehren" disabled>Reihenfolge umkehren</button>${infoI('Seite ziehen: mit der Maus sofort, mit dem Finger kurz gedrückt halten. Mit der Tastatur: Alt und Pfeil. Das Original bleibt aufgehoben.', 'seiten')}${d.original ? `<button class="knopf hell" data-a="seiten-original" data-id="${esc(id)}">Original zurückholen</button>` : ''}<span class="luecke"></span><button class="knopf gruen" data-a="seiten-ok" data-id="${esc(id)}" disabled>Übernehmen</button><button class="knopf hell" data-a="zu">Abbrechen</button></div><div class="sgitter" id="seiten-gitter" data-zf-ziel="seiten" data-id="${esc(id)}" data-summe="${esc(d.checksum || '')}"><p class="leer">Seiten werden geladen …</p></div>`, 'leser');
    const o = $('seiten-gitter'); let pdf; try { pdf = await T().pdf(id); if (!pdf) throw new Error('Nur PDF haben Seiten.'); } catch (e) { if (o.isConnected) o.innerHTML = `<p class="leer">${esc(fehlerText(e))}</p>`; return; } if (!o.isConnected) return void pdf.destroy();
    o.innerHTML = Array.from({ length:pdf.numPages }, (_, i) => `<div class="skarte" data-zf-id="${i}" tabindex="0" role="img" aria-label="Seite ${i + 1}"><span class="sbild"></span><small>${i + 1}</small></div>`).join(''); o.querySelector('.skarte')?.focus({ preventScroll:true }); $('fensterort').querySelector('[data-a=seiten-umkehren]').disabled = pdf.numPages < 2;
    const sicht = new IntersectionObserver(async l => { for (const e of l) if (e.isIntersecting) { sicht.unobserve(e.target); try { const c = await bilder(pdf, +e.target.dataset.zfId, 132); if (o.isConnected) e.target.querySelector('.sbild').replaceChildren(c); } catch { /* ohne Bild, die Zahl steht da */ } } }, { rootMargin:'300px' }); o.querySelectorAll('.skarte').forEach(k => sicht.observe(k));
    const weg = new MutationObserver(() => { if (o.isConnected) return; weg.disconnect(); sicht.disconnect(); pdf.destroy(); }); weg.observe($('fensterort'), { childList:true });
  }
  const reihe = () => [...document.querySelectorAll('#seiten-gitter .skarte')].map(k => +k.dataset.zfId);
  const reiheNeu = () => { const l = reihe(), k = document.querySelector('[data-a=seiten-ok]'); if (k) k.disabled = l.every((x, i) => x === i); document.querySelectorAll('#seiten-gitter .skarte').forEach((x, i) => { x.classList.toggle('neu', +x.dataset.zfId !== i); x.setAttribute('aria-label', `Platz ${i + 1}, bisher Seite ${+x.dataset.zfId + 1}`); }); };
  document.addEventListener('pointerdown', ev => { const k = ev.target.closest && ev.target.closest('#seiten-gitter .skarte'); if (!k || !window.WFPZiehen) return; const o = k.parentElement;
    window.WFPZiehen.anfangen(ev, `Seite ${+k.dataset.zfId + 1}`, (ziel, unter, x, y) => { if (!ziel || ziel.id !== 'seiten-gitter' || unter === k || k.contains(unter)) return; const vor = window.WFPZiehen.zielVor(unter, y, x, true); if (vor === k.dataset.zfId) return; o.insertBefore(k, vor === null ? null : o.querySelector(`[data-zf-id="${vor}"]`)); reiheNeu(); }, { quer:true }); });
  document.addEventListener('keydown', ev => { const k = ev.target.closest && ev.target.closest('.skarte'); if (!k || !/^Arrow/.test(ev.key)) return; const l = [...k.parentElement.children], i = l.indexOf(k), n = l[i + (/Left|Up/.test(ev.key) ? -1 : 1)]; if (!n) return; ev.preventDefault(); if (ev.altKey) { if (/Left|Up/.test(ev.key)) n.before(k); else n.after(k); reiheNeu(); k.focus(); } else n.focus(); });
  A['seiten-umkehren'] = () => { const o = $('seiten-gitter'); [...o.children].reverse().forEach(k => o.append(k)); reiheNeu(); };
  A['seiten-ok'] = e => { const l = reihe(); e.disabled = true; seitenLos([{ id:e.dataset.id, reihe:l, summe:$('seiten-gitter').dataset.summe || undefined }]).then(ok => { if (!ok && e.isConnected) e.disabled = false; }); };

  const seitenZurueck = async rueck => { const r = await T().seiten.zurueck(rueck); return { n:r.n, offen:r.nicht.length, grund:r.nicht.length ? r.nicht[0].grund : '' }; };
  /* „Original zurückholen“: die unveränderte Datei von vor der ersten Bearbeitung, auch nach einem Neustart */
  async function originalHolen(id){ const d = dok(id); if (!d || !d.original) return; if (lauf.an) { toast('Es werden gerade Seiten geordnet.'); return; } if (!confirm(`Das Original von „${echtTitel(d)}“ zurückholen?\n\nGezeigt wird dann wieder die unveränderte Datei. Was seitdem an der PDF geändert wurde, fällt weg.`)) return; const fertig = arbeitet('Holt das Original …');
    try { const r = await T().seiten.original(id); if (!r.ids.length) { toast(r.nicht[0]?.grund || 'Das ging nicht.'); return; } zu(); await echtLaden(); vbz.plaene = []; vbz.einzeln = false; vbz.fertig = { n:1, satz:`„${echtTitel(dok(id) || d)}“: Original zurückgeholt`, zurueck:() => seitenZurueck(r.rueck) }; vorbildZeigen(); if (r.ohneText.length) toast('Der gelesene Text ließ sich nicht mit ordnen – „Text neu lesen“ hilft.'); }
    catch (e) { toast(fehlerText(e)); } finally { fertig(); } }
  A['seiten-original'] = e => { menueZu(); return originalHolen(e.dataset.id); };
  function seitenMeldung(r){ const n = r.rueck.length; vbz.plaene = []; vbz.einzeln = false; vbz.fertig = { n, satz:n === 1 ? `„${echtTitel(dok(r.rueck[0].id) || {})}“: Seiten geordnet` : `${N(n)}: Seiten geordnet`, zurueck:() => seitenZurueck(r.rueck) }; vorbildZeigen(); }
  /* Eine Stelle für alle Wege: ordnen, umkehren, Vorschläge. Sagt, was nicht ging und warum. */
  const lauf = { an:false, halt:null };
  async function seitenLos(auftraege){
    if (lauf.an) { toast('Es werden gerade Seiten geordnet.'); return false; } lauf.an = true; lauf.halt = new AbortController(); const viele = auftraege.length > 1, fertig = arbeitet('Ordnet Seiten …'), hg = viele ? hintergrund('seiten', 'Private Akte ordnet Seiten', () => lauf.halt.abort()) : null;
    const melde = (nr, von, titel, seite, seiten) => { const t = `${viele ? `${nr} von ${von}` : 'Seiten werden geordnet'}${seite ? ` · Text lesen, Seite ${seite} von ${seiten}` : ''}`, o = document.querySelector('[data-seiten-stand]'); if (o) o.textContent = t; else if (seite) toast(t); if (hg) hg.stand(`${nr} von ${von}`, nr - 1, von); };
    try { const r = await T().seiten.ordnen(auftraege, { schritt:melde, signal:lauf.halt.signal }), n = r.ids.length;
      if (n) { zu(); if (echt.wahl) echt.wahl = null; await echtLaden(); seitenMeldung(r); }
      const mehr = [r.angehalten && 'Angehalten.', r.ohneText.length && `Bei ${r.ohneText.length === 1 ? `„${r.ohneText[0]}“` : N(r.ohneText.length)} ließ sich der Text nicht nach Seiten ordnen – „Text neu lesen“ hilft.`].filter(Boolean);
      if (r.nicht.length) fenster(`${fk('Nicht geändert', N(r.nicht.length))}<div class="liste ordliste" data-seiten-nicht>${r.nicht.map(x => `<div class="ordzeile"><span class="mitte"><strong>${esc(x.titel || 'Unterlage')}</strong><small>${esc(x.grund)}</small></span></div>`).join('')}</div><div class="reihe"><button class="knopf hell" data-a="zu">Schließen</button></div>`, 'leser'); if (mehr.length) toast(mehr.join(' ')); else if (!n && !r.nicht.length) toast('Nichts zu ändern.'); return true; }
    catch (e) { toast(fehlerText(e)); return false; } finally { lauf.an = false; fertig(); if (hg) hg.ende(); }
  }

  /* ---------- „Liegen vermutlich falsch herum“ ---------- */
  const folge = { liste:[] };
  A.seitenfolge = async e => { const wahl = e.dataset.ids ? e.dataset.ids.split(' ') : s.ansicht === 'akten' && s.bereich ? liste().map(d => d.id) : null; menueZu();
    fenster(`${fk('Seitenfolge prüfen')}<p class="leer" data-folge-lauf><span class="denkt"><i class="punkte"><b></b><b></b><b></b></i> <span>Wird geprüft …</span></span></p>`, 'leser'); const da = () => !!document.querySelector('[data-folge-lauf]');
    try { const r = await T().seiten.falschHerum({ ids:wahl, abbruch:() => !da(), stand:(i, n) => { const o = document.querySelector('[data-folge-lauf] .denkt>span'); if (o) o.textContent = `Wird geprüft: ${i} von ${n}`; } }); if (!r || !da()) return; folgeFenster('Liegen vermutlich falsch herum', r.vorschlaege, r.hinweise, r); }
    catch (err) { if (da()) { zu(); toast(fehlerText(err)); } } };
  function folgeFenster(titel, l, hinweise, r){ folge.liste = l; const alle = l.length && l.every(v => v.sicher);
    fenster(`${fk(titel, l.length ? N(l.length) : '')}${hinweise.map(h => `<p class="hinweis" data-folge-stapel>${esc(h)}</p>`).join('')}${l.length ? `<form data-form="folge"><div class="liste ordliste">${l.length > 1 ? `<label class="ordzeile"><input type="checkbox" class="haken" data-vorschau-alle ${alle ? 'checked' : ''}><span class="mitte"><strong>Alle</strong></span></label>` : ''}${l.map((v, i) => `<label class="ordzeile folge" data-folge="${esc(v.id)}"><input type="checkbox" class="haken" name="v" value="${i}" ${v.sicher ? 'checked' : ''}><span class="mitte"><strong>${esc(v.titel)}</strong>${v.grund ? `<small>${v.sicher ? '' : 'Bitte ansehen: '}${esc(v.grund)}</small>` : ''}</span><span class="fbilder" data-fbild="${esc(v.id)}" data-ordnung="${v.art === 'durcheinander' ? v.ordnung[0] : ''}"><span><i></i><small>jetzt vorn</small></span><span><i></i><small>dann vorn</small></span></span></label>`).join('')}</div>
      <p class="lesestand" data-seiten-stand role="status"></p><div class="reihe"><button class="knopf gruen" type="submit">Übernehmen</button><button class="knopf hell" type="button" data-a="folge-ab">Abbrechen</button></div></form>` : `<p class="leer" data-folge-leer>Nichts gefunden, was falsch herum liegt.</p>`}${r && r.ohneText ? `<p class="leer" data-folge-ohne>${N(r.ohneText)} ohne Text je Seite: nicht geprüft. „Text lesen“ in der Auswahl hilft.</p>` : ''}`, 'leser');
    const sicht = new IntersectionObserver(async es => { for (const e of es) if (e.isIntersecting) { sicht.unobserve(e.target); let pdf = null; try { pdf = await T().pdf(e.target.dataset.fbild); const n = pdf.numPages, dann = e.target.dataset.ordnung === '' ? n - 1 : +e.target.dataset.ordnung, k = e.target.querySelectorAll('i'); k[0].replaceChildren(await bilder(pdf, 0, 56)); k[1].replaceChildren(await bilder(pdf, dann, 56)); } catch { /* ohne Bild */ } finally { if (pdf) pdf.destroy(); } } }, { rootMargin:'150px' }); document.querySelectorAll('[data-fbild]').forEach(x => sicht.observe(x)); }
  A['folge-ab'] = () => { if (lauf.an) { lauf.halt.abort(); const o = document.querySelector('[data-seiten-stand]'); if (o) o.textContent = 'Wird angehalten …'; } else zu(); };
  document.addEventListener('submit', ev => { const f = ev.target; if (f.dataset.form !== 'folge') return; ev.preventDefault(); const k = f.querySelector('[type=submit]'); if (k.disabled) return; const l = [...f.querySelectorAll('input[name=v]:checked')].map(i => folge.liste[+i.value]).filter(Boolean); if (!l.length) { toast('Nichts angehakt.'); return; } k.disabled = true; f.querySelectorAll('input').forEach(i => { i.disabled = true; });
    seitenLos(l.map(v => v.art === 'durcheinander' ? { id:v.id, reihe:v.ordnung, summe:v.summe } : { id:v.id, summe:v.summe })).then(ok => { if (!ok && f.isConnected) { k.disabled = false; f.querySelectorAll('input').forEach(i => { i.disabled = false; }); } }); });

  return { ansicht, liste, docs, stand, niemandNachImport, menueAn, seitenLos, seitenMeldung, seitenZurueck, zieht:() => !!zug };
})();
if (s.ansicht === 'akten') mainZeigen();
