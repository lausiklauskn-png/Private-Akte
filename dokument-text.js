'use strict';
/* „Text ändern“ in der Dokumentansicht der Privaten Akte (0.9.64): Zeile antippen, schreiben, ✓. Gerechnet wird im gemeinsamen Baustein vendor/textkern/ (Workflow PDF Pro,
   byte-gleich mit Pin): der alte Text kommt aus der Datei heraus, nicht unter eine Fläche. Vor dem Übernehmen prüft er: alter Text weg, neuer da, sonst kein Bildpunkt anders.
   Hier steht nur die Bedienung. Das Original in der Akte bleibt; eine Änderung liegt sofort als Entwurf und wird beim Speichern eine neue Fassung (dokument.js). */
window.PADokText = ({ D, q, Q, melden, seite, setzen, unterZeigen }) => {
  const TA = () => window.WFPTextAendern, ORT = './vendor/textkern/'; let an = false, akt = null, lauf = null, beob = null, umg = null, geladen = null, zuGesagt = null, hinweis = ''; const gefragt = new Set(), schritte = [], zeilen = new Map();
  const U = () => umg || (umg = window.WFPTextUmgebung.browser({ schriften:new URL(ORT + 'schriften/', document.baseURI).href }));
  const skript = src => new Promise((ja, nein) => { const s = document.createElement('script'); s.src = src; s.onload = ja; s.onerror = () => nein(new Error('„Text ändern“ ist nicht vollständig geladen. Bitte noch einmal versuchen.')); document.head.append(s); });
  const laden = () => geladen ||= (async () => { for (const n of ['text-kern', 'text-bild', 'text-aendern', 'text-umgebung']) await skript(`${ORT}${n}.js?v=${FASSUNG}`); U().gesicht({ familie:'sans' }).catch(() => {}); })().catch(e => { geladen = null; throw e; });

  /* ---------- Zeilen einer Seite: umrandet, antippbar ---------- */
  const zeilenVon = i => { const k = D.keys[i], bytes = D.bytes, alt = zeilen.get(k); if (alt) return alt;
    const p = (async () => { const w = await seite(i), r = await TA().zeilen({ bytes, seite:i, mass:D.info[i], woerter:w.woerter, gelesen:w.gelesen }); return { ...r, ...w }; })(); zeilen.set(k, p); p.catch(() => zeilen.delete(k)); return p; };
  async function malen(e){
    const i = +e.dataset.i, sitz = D.sitzung, k = D.keys[i]; if (!an) return; let r; try { r = await zeilenVon(i); } catch (f) { console.warn('Text ändern', f); return; }
    if (!an || !e.isConnected || D.sitzung !== sitz || D.keys[i] !== k) return; const da = e.querySelector('.dok-zeilen'); if (da && (da.dataset.k === k || da.contains(akt && akt.box))) return; if (da) da.remove();
    const l = document.createElement('div'); l.className = 'dok-zeilen'; l.dataset.k = k;
    r.zeilen.forEach((z, n) => { const g = z.lage || TA().lage(z, D.info[i]), b = document.createElement('button'); b.type = 'button'; b.className = 'dok-zeile'; b.dataset.n = n; b.dataset.art = z.art; b.setAttribute('aria-label', 'Zeile ändern: ' + z.text); b.style.cssText = `left:${g.x}%;top:${g.y}%;width:${g.b}%;height:${g.h}%;${Math.abs(g.winkel) > 0.05 ? `transform:rotate(${g.winkel}deg)` : ''}`; l.append(b); });
    l.addEventListener('click', ev => { if (ev.target.closest('.dok-schreib')) return; const b = ev.target.closest('.dok-zeile'); if (!b) return; ev.stopPropagation(); const n = ev.clientX || ev.clientY ? naechste(l, ev.clientX, ev.clientY) || b : b; oeffnen(e, i, r.zeilen[+n.dataset.n], n).catch(f => melden(fehlerText(f))); });
    e.append(l); if (r.zu && zuGesagt !== sitz) { zuGesagt = sitz; melden('Diese PDF ist geschützt, ihr Text lässt sich nicht ändern.'); } if (i + 1 === D.seite) hinweisSetzen(r.zeilen.length ? '' : 'Auf dieser Seite ist kein lesbarer Text.');
  }
  const hinweisSetzen = t => { if (t !== hinweis) { hinweis = t; unterZeigen(); } };
  /* Kleine Zeilen: die Tippflächen (24 px) überlappen – es gilt die, deren Mitte dem Finger am nächsten liegt. */
  function naechste(l, x, y){ let best = null, wert = 1e9; for (const b of l.querySelectorAll('.dok-zeile')) { const r = b.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) + Math.abs(y - (r.top + r.bottom) / 2) * 0.01; if (d < wert) { wert = d; best = b; } } return best; }
  /* Nach jedem neuen Stand: veraltete Zeilen weg, sichtbare Seiten neu umranden. */
  function neu(){ if (!an) return; Q('.dok-zeilen').forEach(l => { const e = l.closest('.dok-seite'); if (l.dataset.k !== D.keys[+e.dataset.i]) l.remove(); }); if (akt && !akt.box.isConnected) { const w = akt.eingabe.value, z = akt.z; schliessen(); if (w !== z.text) melden(`Noch nicht übernommen: ${w}`); }
    if (beob) beob.disconnect(); beob = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) void malen(e.target); }, { root:q('.dok-flaeche'), rootMargin:'40px 0px' }); Q('.dok-seite').forEach(e => beob.observe(e)); }

  /* ---------- Schreiben an Ort und Stelle ---------- */
  const wert = a => a.eingabe.value.normalize('NFC').replace(/\s+$/, ''), anders = a => !!a && wert(a) !== a.z.text;
  function farbe(z){ const m = /([\d. -]+)\s+(rg|g|k|sc|scn)\s*$/.exec(String(z.farbe || '')), v = m ? m[1].trim().split(/\s+/).map(Number) : [], c = x => Math.round(Math.max(0, Math.min(1, x)) * 255); return v.length === 1 ? `rgb(${c(v[0])},${c(v[0])},${c(v[0])})` : v.length === 3 ? `rgb(${v.map(c)})` : v.length === 4 ? `rgb(${[0, 1, 2].map(k => c((1 - v[k]) * (1 - v[3])))})` : '#111'; }
  /* Papier neben der Zeile, nur solange geschrieben wird – die Datei wird nicht übermalt. */
  function grund(e, g){ try { const c = e._c, x = c.getContext('2d'), px = Math.max(0, Math.round(g.x / 100 * c.width) - 3), py = Math.max(0, Math.round(g.y / 100 * c.height) - 2), w = Math.min(c.width - px, Math.round(g.b / 100 * c.width) + 6), h = Math.min(c.height - py, Math.round(g.h / 100 * c.height) + 4), d = x.getImageData(px, py, w, h).data, r = [[], [], []]; for (let y = 0; y < h; y++) for (let s = 0; s < w; s += y === 0 || y === h - 1 ? 1 : w - 1 || 1) for (let k = 0; k < 3; k++) r[k].push(d[(y * w + s) * 4 + k]); return `rgb(${r.map(a => a.sort((m, n) => m - n)[a.length >> 1])})`; } catch { return '#fff'; } }
  async function oeffnen(e, i, z, knopf){
    if (lauf) return; if (akt) { if (akt.z === z) return; if (anders(akt)) { if (!await uebernehmen()) return; const n = await warteZeile(i, z); if (n) n.click(); return; } schliessen(); }
    if (!gefragt.has(D.sitzung) && TA().unterschrieben(D.bytes)) { const s = D.sitzung; if (!await frage('Digital unterschrieben', 'In der neuen Fassung gilt die Unterschrift nicht mehr. Das Original bleibt unverändert.', 'Trotzdem ändern') || D.sitzung !== s || !knopf.isConnected || akt) return; gefragt.add(s); }
    const g = z.lage || TA().lage(z, D.info[i]), box = document.createElement('div'), pille = document.createElement('div'), eingabe = document.createElement('input'), spiegel = document.createElement('span'), d = await zeilenVon(i); if (akt || !knopf.isConnected) return;
    box.className = 'dok-schreib'; box.style.cssText = `left:${g.x}%;top:${g.y}%;min-width:${g.b}%;height:${g.h}%;color:${farbe(z)};background:${grund(e, g)};${Math.abs(g.winkel) > 0.05 ? `transform:rotate(${g.winkel}deg)` : ''}`;
    Object.assign(eingabe, { type:'text', value:z.text, className:'dok-tippfeld', autocomplete:'off', spellcheck:false }); eingabe.setAttribute('aria-label', 'Neuer Text'); eingabe.setAttribute('enterkeyhint', 'done'); spiegel.textContent = z.text || ' '; box.append(spiegel);
    pille.className = 'dok-pille'; pille.innerHTML = `<button type="button" class="dk28 ja" data-t="ok" aria-label="Übernehmen" title="Übernehmen">✓</button><button type="button" class="dk28" data-t="weg" aria-label="Verwerfen" title="Verwerfen">×</button>${z.art === 'scan' && !d.gelesen ? '<button type="button" class="dok-u" data-t="schicht" aria-pressed="false" title="Nur den erkannten Text berichtigen, das Bild bleibt">Bild bleibt</button>' : ''}`;
    const l = e.querySelector('.dok-zeilen'); l.classList.add('schreibt'); knopf.classList.add('auf'); l.append(box); $('dok').append(pille);
    const a = akt = { e, i, z, g, d, box, pille, eingabe, spiegel, knopf, l, bytes:D.bytes, sitz:D.sitzung, schicht:false }; masse(a, true); a.wache = new ResizeObserver(() => { if (akt === a) { masse(a); pilleLage(); } }); a.wache.observe(e);
    U().gesicht(z.schrift || { familie:'sans' }).then(n => { box.style.fontFamily = `"${n}", sans-serif`; }).catch(() => {});
    eingabe.addEventListener('input', () => { spiegel.textContent = eingabe.value || ' '; pilleLage(); });
    eingabe.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); void uebernehmen(); } else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); schliessen(); } });
    pille.addEventListener('click', ev => { const k = ev.target.closest('[data-t]'); if (!k || lauf) return; if (k.dataset.t === 'ok') void uebernehmen(); else if (k.dataset.t === 'weg') schliessen(); else { a.schicht = !a.schicht; k.setAttribute('aria-pressed', String(a.schicht)); eingabe.focus(); } });
    box.addEventListener('click', ev => { ev.stopPropagation(); eingabe.focus(); }); insBild(); pilleLage(); eingabe.focus({ preventScroll:true }); eingabe.setSelectionRange(eingabe.value.length, eingabe.value.length); eingabe.scrollLeft = eingabe.scrollWidth;
  }
  /* Schrift so groß wie auf der Seite; ist sie zu klein zum Schreiben, steht das Feld groß in der Leiste daneben. */
  function masse(a, erst){ const px = a.e.clientHeight * a.g.h / 100 / 1.1, klein = px < 13; a.box.style.fontSize = px + 'px'; if (!erst && a.klein === klein) return; const war = !erst && document.activeElement === a.eingabe, st = [a.eingabe.selectionStart, a.eingabe.selectionEnd]; a.klein = klein; a.pille.classList.toggle('gross', klein); if (klein) a.pille.prepend(a.eingabe); else a.box.append(a.eingabe); if (war) { a.eingabe.focus({ preventScroll:true }); a.eingabe.setSelectionRange(...st); } }
  const sichtbar = () => { const v = window.visualViewport, o = q('.dok-mitte').getBoundingClientRect().top; return { oben:Math.max(o, v ? v.offsetTop : 0), unten:Math.min(v ? v.offsetTop + v.height : innerHeight, $('dok-unter').hidden ? innerHeight : $('dok-unter').getBoundingClientRect().top) }; };
  function insBild(){ if (!akt) return; const r = akt.box.getBoundingClientRect(), s = sichtbar(), f = q('.dok-flaeche'); if (r.top < s.oben + 8 || r.bottom > s.unten - 52) f.scrollTop += r.top - (s.oben + (s.unten - s.oben) / 3); if (r.left < 0) f.scrollLeft += r.left - 12; }
  function pilleLage(){ if (!akt) return; const r = akt.box.getBoundingClientRect(), p = akt.pille, s = sichtbar(), w = p.offsetWidth, h = p.offsetHeight, le = $('dok-leiste').getBoundingClientRect(), quer = le.width < 200, li = quer && le.left < innerWidth / 2 ? le.right : 0, re = quer && le.left > innerWidth / 2 ? le.left : innerWidth;
    let x = r.left, y = r.bottom + 6; if (!akt.klein && r.right + 10 + w < re - 4) { x = r.right + 10; y = r.top + (r.height - h) / 2; } else if (y + h > s.unten - 4) y = r.top - h - 6;
    p.style.top = Math.round(Math.max(s.oben + 4, Math.min(s.unten - h - 4, y))) + 'px'; p.style.left = Math.round(Math.max(li + 4, Math.min(re - w - 4, x))) + 'px'; }
  addEventListener('resize', () => pilleLage()); document.addEventListener('scroll', () => pilleLage(), true); if (window.visualViewport) for (const n of ['resize', 'scroll']) window.visualViewport.addEventListener(n, () => { if (akt) { if (n === 'resize') insBild(); pilleLage(); } });
  function schliessen(){ if (!akt) return; const a = akt; akt = null; a.wache.disconnect(); a.box.remove(); a.pille.remove(); a.knopf.classList.remove('auf'); a.l.classList.remove('schreibt'); }
  async function warteZeile(i, z){ for (let n = 0; n < 80; n++) { await new Promise(r => setTimeout(r, 50)); const e = Q('.dok-seite')[i], b = e && [...e.querySelectorAll('.dok-zeile')].find(x => x.getAttribute('aria-label') === 'Zeile ändern: ' + z.text); if (b && b.closest('.dok-zeilen').dataset.k === D.keys[i]) return b; } return null; }
  /* Eigene Frage über der Ansicht; Abbrechen, Esc und Zurück heißen Nein. */
  let antwort = null; function frageZu(ja){ const n = $('dok-frage'), a = antwort; if (!n || !a) return false; antwort = null; n.remove(); a(ja === true); return true; }
  function frage(titel, text, ja){ frageZu(false); return new Promise(ok => { antwort = ok; const n = document.createElement('div'); n.id = 'dok-frage'; n.className = 'schleier'; n.innerHTML = `<div class="fenster" role="alertdialog" aria-modal="true" aria-labelledby="df-t" aria-describedby="df-s"><div class="fkopf"><h2 id="df-t">${esc(titel)}</h2></div><p id="df-s">${esc(text)}</p><div class="reihe"><button class="knopf hell" type="button" data-f="nein">Abbrechen</button><button class="knopf gruen" type="button" data-f="ja">${esc(ja)}</button></div></div>`;
    n.addEventListener('click', ev => { ev.stopPropagation(); const k = ev.target.closest('[data-f]'); if (k) frageZu(k.dataset.f === 'ja'); }); n.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Escape') { ev.preventDefault(); frageZu(false); } if (ev.key === 'Tab') { ev.preventDefault(); const l = [...n.querySelectorAll('button')]; l[(l.indexOf(document.activeElement) + 1) % 2].focus(); } });
    $('dok').append(n); n.querySelector('[data-f=nein]').focus({ preventScroll:true }); }); }

  /* ---------- Übernehmen ---------- */
  function uebernehmen(){ if (lauf) return lauf; if (!akt) return Promise.resolve(true); const a = akt, t = wert(a); if (!anders(a)) { schliessen(); return Promise.resolve(true); }
    a.pille.classList.add('rechnet'); a.eingabe.readOnly = true; const ok = a.pille.querySelector('[data-t=ok]'); ok.setAttribute('data-arbeitet', '');
    lauf = (async () => { try {
      if (D.sitzung !== a.sitz || D.bytes !== a.bytes) throw new Error('Der Stand hat sich geändert. Bitte die Zeile noch einmal antippen.');
      const e = await rechnen(a, t); if (!e) return false; if (e.gleich || e.bytes === a.bytes) { if (akt === a) schliessen(); return true; }
      const s = await setzen(a.i, a.bytes, e.bytes, a.d.gelesen ? e.woerter : null); s.sitz = a.sitz; schritte.push(s); while (schritte.length > 10) schritte.shift(); if (akt === a) schliessen(); neu(); unterZeigen();
      const mehr = (e.hinweise || []).map(h => ({ anhang:' Ein Anhang der PDF enthält den alten Text noch.', notiz:' Eine Notiz oder ein Feld enthält den alten Text noch.' })[h] || '').join(''); melden((e.art === 'textschicht' ? 'Erkannter Text berichtigt, das Bild ist unverändert.' : t ? 'Text geändert.' : 'Zeile gelöscht.') + mehr, zurueck); return true;
    } catch (f) { console.warn('Text ändern', f && (f.unsicher || f.name)); melden(f.zuLang ? 'Der Text ist zu lang für diese Stelle. Bitte kürzen.' : f.zeichen ? `Diese Zeichen gibt es in den Schriften nicht: ${f.zeichen.join(' ')}` : /encrypt/i.test(f.message) ? 'Diese PDF ist geschützt, ihr Text lässt sich nicht ändern.' : /Stand hat sich/.test(f.message) ? f.message : 'Der Text ließ sich nicht ändern. Es wurde nichts geändert.'); return false; }
    finally { lauf = null; if (akt === a) { a.pille.classList.remove('rechnet'); a.eingabe.readOnly = false; ok.removeAttribute('data-arbeitet'); } } })(); return lauf; }
  async function rechnen(a, t){
    const o = { bytes:a.bytes, seite:a.i, zeile:a.z, neu:t, mass:D.info[a.i], woerter:a.d.woerter, gelesen:a.d.gelesen, zeilen:a.d.zeilen }; if (a.schicht) return TA().berichtigen(o, U());
    const los = async mehr => { try { return await TA().aendern({ ...o, ...mehr }, U()); } catch (e) { if (!e.zuLang || !e.moeglich) throw e; return await frage('Der Text ist zu lang', `Er passt hier nur auf ${Math.round(e.moeglich.eng * e.moeglich.klein * 100)} % verkleinert.`, 'Verkleinern') ? TA().aendern({ ...o, ...mehr, eng:true }, U()) : null; } };
    if (a.z.art !== 'bild') try { return await los({}); } catch (e) { if (e.zuLang || e.zeichen || /encrypt/i.test(e.message)) throw e; console.warn('Text ändern: Seite als Bild', e && e.unsicher); }
    return await frage(`Seite ${a.i + 1} als Bild ändern?`, 'Der Text lässt sich hier nicht einzeln herausnehmen. Die Seite wird als Bild neu aufgebaut: weiter durchsuchbar, beim Vergrößern unschärfer. Das Original bleibt unverändert.', 'Als Bild ändern') ? los({ alsBild:true }) : null;
  }
  const letzter = () => { const l = schritte[schritte.length - 1]; return l && l.sitz === D.sitzung && l.nach === D.bytes ? l : null; };
  async function zurueck(){ const l = letzter(); if (!l) { melden('Danach wurde schon weiter geändert – nichts zurückgenommen.'); return; } if (lauf) return; schliessen(); await l.zurueck(); schritte.pop(); neu(); unterZeigen(); melden('Wie vorher.'); }
  /** Angefangenes abschließen (Werkzeug wechseln, Speichern, Schließen). false = es ist noch etwas offen. */
  async function fertig(){ if (lauf) await lauf; return akt ? uebernehmen() : true; }
  async function ein(){ await laden(); an = true; hinweis = ''; neu(); }
  function aus(){ an = false; frageZu(false); schliessen(); if (beob) beob.disconnect(); beob = null; Q('.dok-zeilen').forEach(l => l.remove()); }
  document.addEventListener('keydown', ev => { if (!an || !D.offen || !(ev.ctrlKey || ev.metaKey) || ev.shiftKey || ev.key.toLowerCase() !== 'z' || /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) || !letzter()) return; ev.preventDefault(); ev.stopImmediatePropagation(); zurueck().catch(f => melden(fehlerText(f))); }, true);
  return { ein, aus, neu, fertig, zurueck, frageZu, leeren(){ aus(); zeilen.clear(); schritte.length = 0; }, get kannZurueck(){ return !!letzter(); }, get hinweis(){ return hinweis || 'Zeile antippen und schreiben.'; }, get offen(){ return !!akt; } };
};
