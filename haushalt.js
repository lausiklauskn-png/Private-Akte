/* Haushaltsbuch im Portemonnaie (0.9.69, Klaus 24.12.2026: „ganz einfach, aber perfekt“). Drei Ansichten: Übersicht (wofür), Buchungen, Konto.
   Gerechnet und gespeichert wird in `T().haushalt` (src/haushalt.ts, Rechenteil src/haushalt/). Hier nur die Oberfläche; Kontoauszug und Konten
   bleiben in app.js (`pmBank`). Lädt nach app.js und benutzt dessen Bausteine (T, esc, ic, A, toast, stadtNeu, pm). */
const hb = { l:null, tab:(() => { try { return ({buchungen:'buchungen', bank:'konto', konto:'konto'})[localStorage.getItem('pa_pm_fach')] || 'uebersicht'; } catch { return 'uebersicht'; } })(),
  offen:null, fach:null, fachStift:null, form:null, meldung:null, fragen:[], ohneStart:false, prueft:false, bon:null, bonText:'', bonLesung:null, liest:false, frageNr:0 };
const H = () => T().haushalt;
const hbEuro = c => H().euro(c), hbZahl = c => hbEuro(c).replace(/\s?€/, ''), hbVor = c => (c < 0 ? '− ' : '+ ') + hbEuro(Math.abs(c));
const TAKT = [[1, 'monatlich'], [3, 'alle drei Monate'], [6, 'halbjährlich'], [12, 'jährlich']];
const hbTagKurz = t => `${t.slice(8, 10)}.${t.slice(5, 7)}.`;
const hbOrt = wo => wo === 'bar' ? 'Bargeld' : hb.l.konten.length > 1 ? (hb.l.konten.find(k => k.id === wo)?.name || 'Konto') : 'Konto';
const hbFaecher = () => hb.l.buch.faecher.filter(f => !f.ziel);
const hbFachName = id => hb.l.buch.faecher.find(f => f.id === id)?.name || 'Sonstiges';
const hbFachWahl = (an, name = 'fach', extra = '') => `<select class="feld" name="${name}" aria-label="Fach" ${extra}>${hbFaecher().map(f => `<option value="${esc(f.id)}" ${f.id === an ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select>`;
const hbOrtWahl = (an, name = 'wo') => `<select class="feld" name="${name}" aria-label="Bargeld oder Konto">${an === '' ? '<option value="" selected>Welches Konto?</option>' : ''}<option value="bar" ${an === 'bar' ? 'selected' : ''}>Bar</option>${hb.l.konten.map(k => `<option value="${esc(k.id)}" ${an === k.id ? 'selected' : ''}>${hb.l.konten.length > 1 ? esc(k.name) : 'Karte / Konto'}</option>`).join('')}</select>`;

async function hbLaden(){ hb.l = await H().lesen(); }
/* Nach jeder Änderung: neu lesen, neu zeichnen. Eine Meldung mit Knöpfen (Rückgängig, Immer so) steht oben im Portemonnaie, bis die nächste kommt. */
async function hbTun(arbeit, meldung, knoepfe){
  try { const r = await arbeit(); await pmLaden(false); hb.meldung = meldung ? { text: typeof meldung === 'function' ? meldung(r) : meldung, knoepfe: (typeof knoepfe === 'function' ? knoepfe(r) : knoepfe) || [] } : null; stadtNeu(); hbInsBild(); return r; }
  catch (e) { toast(fehlerText(e)); return null; }
}
const hbInsBild = () => { const m = hb.meldung && document.querySelector('#hb-meldung'); if (m) { const r = m.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) m.scrollIntoView({block:'center'}); } };
const hbRueck = ids => ({ wort:'Rückgängig', tun:() => hbTun(() => H().entfernen(ids), 'Rückgängig gemacht.') });

/* ---------- Bons, die auf irgendeinem Weg in die Akte kamen ---------- */
async function hbBons(){
  if (!T() || !H || !T().haushalt || hb.prueft) return; hb.prueft = true;
  try { const r = await H().bonsPruefen(), alt = JSON.stringify(hb.fragen); hb.fragen = r.fragen; hb.frageNr = 0;
    if (r.gezaehlt.length) { const n = r.gezaehlt, t = n.length === 1 ? `Bon gezählt: ${n[0].titel}, ${hbEuro(-n[0].cent)}.` : `${n.length} Bons gezählt, zusammen ${hbEuro(-n.reduce((a, x) => a + x.cent, 0))}.`;
      if (s.offen === 'geld') { await pmLaden(false); hb.meldung = { text:t, knoepfe:n.length === 1 ? [hbRueck(n.map(x => x.id))] : [] }; } else toast(t); }
    if (s.offen === 'geld') { if (r.gezaehlt.length || JSON.stringify(hb.fragen) !== alt) stadtNeu(); } else { const e = document.querySelector('.ak-z[data-k=geld] em'); if (e && hb.fragen.length) e.textContent = hb.fragen.length === 1 ? '1 Frage' : hb.fragen.length + ' Fragen'; }
  } catch { /* beim nächsten Öffnen wieder */ } finally { hb.prueft = false; }
}

/* ---------- Ansicht ---------- */
function hbAnsicht(){
  const b = H().blick(hb.l, pm.monat), hatWas = hb.l.echte.length || hb.l.buch.start;
  const kopf = `<div class="pm-monat"><button class="rund klein" data-a="pm-monat" data-n="-1" aria-label="Monat davor">‹</button><b>${monatName(pm.monat)}</b><button class="rund klein" data-a="pm-monat" data-n="1" aria-label="Nächster Monat">›</button></div>`;
  if (!hatWas && !hb.l.konten.length && !hb.ohneStart) return kopf + hbStartKarte(false) + hbMeldung();
  return kopf + `<div class="karte hb-oben"><div class="hb-zahlen"><span>Eingenommen<b id="hb-ein">${hbEuro(b.ein)}</b></span><span>Ausgegeben<b id="hb-aus">${hbEuro(b.aus)}</b></span><span>Übrig<b id="hb-uebrig">${hbEuro(b.uebrig)}</b></span></div>
    <div class="hb-staende">${b.staende.map(x => `<button data-a="hb-stand" data-wo="${esc(x.id)}" aria-expanded="${hb.form === 'stand:' + x.id}"><span>${esc(x.name)}</span> <b ${x.id === 'bar' ? 'id="pm-rest"' : `data-hb-konto="${esc(x.id)}"`}>${hbEuro(x.cent)}</b>${x.geschaetzt ? ' <span class="marke2 m-arbeit">geschätzt</span>' : x.bestaetigtAm ? ` <small>Auszug vom ${hbTagKurz(x.bestaetigtAm)}</small>` : ''}${x.vorgemerkt ? ` <small>davon vorgemerkt ${hbEuro(Math.abs(x.vorgemerkt))}</small>` : ''}</button>`).join('')}</div>
    ${b.rest.map(r => `<p class="hb-rest" data-hb-rest="${esc(r.wo)}">Nicht zugeordnet (${esc(r.name)}): ${hbVor(r.cent)}</p>`).join('')}${hb.form?.startsWith('stand:') ? hbStandForm(hb.form.slice(6), b) : ''}</div>
   ${hbMeldung()}${!hb.l.buch.start ? hbStartKarte(true) : ''}${hbFrage()}
   <div class="reiter pm-faecher" role="tablist">${[['uebersicht', 'Übersicht'], ['buchungen', 'Buchungen'], ['konto', 'Konto']].map(([t, n]) => `<button class="chip ${hb.tab === t ? 'an' : ''}" role="tab" aria-selected="${hb.tab === t}" data-a="pm-fach" data-f="${t}">${n}</button>`).join('')}</div>
   ${hb.tab === 'buchungen' ? hbBuchungen(b) : hb.tab === 'konto' ? pmBank() + hbWeg() : hbUebersicht(b)}`;
}
const hbMeldung = () => hb.meldung ? `<div class="hb-meldung" id="hb-meldung" role="status"><span>${esc(hb.meldung.text)}</span>${hb.meldung.knoepfe.map((k, i) => `<button class="knopf hell klein" data-a="hb-m" data-i="${i}">${esc(k.wort)}</button>`).join('')}<button class="rund klein geist" data-a="hb-m-zu" aria-label="Meldung schließen">${ic('zu')}</button></div>` : '';
function hbStartKarte(spaeter){
  if (spaeter && hb.form !== 'start') return `<button class="knopf pm-knopf voll" data-a="hb-form" data-f="start">Anfangsstand eingeben</button>`;
  return `<form class="karte felder hb-start" data-form="hb-start"><b>${spaeter ? 'Was ist gerade da?' : 'Womit fängst du an?'}</b><span class="lesestand" style="margin:0">Ungefähr reicht. Du kannst es jederzeit ändern.</span>
    <div class="hb-zwei"><label>Bargeld im Portemonnaie<input class="feld" name="bar" inputmode="decimal" placeholder="z. B. 80" autocomplete="off"></label>${(hb.l.konten.length > 1 ? hb.l.konten : [{ id:hb.l.konten[0]?.id || '', name:'' }]).map(k => `<label>Auf dem Konto${k.name ? ` „${esc(k.name)}“` : ''}<input class="feld" name="konto" data-konto="${esc(k.id)}" inputmode="decimal" placeholder="z. B. 1.200" autocomplete="off"></label>`).join('')}</div>
    <label class="hb-haken"><input type="checkbox" class="haken" name="g" checked> geschätzt, nicht genau</label>
    <button class="knopf pm-knopf voll" type="submit">Los geht’s</button>${spaeter ? '<button class="knopf hell klein" type="button" data-a="hb-form" data-f="">Später</button>' : '<button class="knopf hell klein" type="button" data-a="hb-form" data-f="ohne-start">Ohne Anfangsstand</button>'}</form>`;
}
function hbStandForm(wo, b){ const x = b.staende.find(y => y.id === wo); if (!x) return '';
  return `<form class="felder hb-stand" data-form="hb-stand" data-wo="${esc(wo)}"><label>${wo === 'bar' ? 'Wie viel Bargeld ist jetzt im Portemonnaie?' : `Was steht jetzt auf dem Konto${x.name !== 'Konto' ? ` „${esc(x.name)}“` : ''}?`}<input class="feld" name="b" inputmode="decimal" autocomplete="off" placeholder="${esc(hbZahl(x.cent))}"></label>
    <label class="hb-haken"><input type="checkbox" class="haken" name="g"> geschätzt, nicht genau</label>
    <div class="reihe" style="margin:0"><button class="knopf pm-knopf" type="submit" style="flex:1">Stand übernehmen</button><button class="knopf hell" type="button" data-a="hb-form" data-f="">Abbrechen</button></div></form>`; }

/* Fragen: eine nach der anderen, jede mit einem Tipp erledigt. */
function hbFrage(){
  const n = hb.fragen.length; if (!n) return ''; const f = hb.fragen[Math.min(hb.frageNr, n - 1)], zahl = n > 1 ? `<small>Frage 1 von ${n}</small>` : '';
  if (f.art === 'doppelt') return `<div class="karte hb-frage" data-hb-frage="doppelt">${zahl}<b>Ist das derselbe Betrag?</b><p>„${esc(f.titel)}“ und „${esc(f.anderer)}“ vom ${tagText(f.am)}, je ${hbEuro(Math.abs(f.cent))}</p><div class="reihe"><button class="knopf pm-knopf" data-a="hb-doppelt" data-ja="1">Ja, nur einmal zählen</button><button class="knopf pm-knopf" data-a="hb-doppelt">Nein, das sind zwei</button></div></div>`;
  const b = f.bon, viele = hb.l.konten.length > 1;
  return `<form class="karte felder hb-frage" data-form="hb-bon" data-id="${esc(f.id)}" data-hb-frage="bon">${zahl}<b>Bon: ${esc(f.titel)}</b><span>${esc(f.grund)}</span>
    <div class="hb-zwei"><label>Betrag<input class="feld" name="b" inputmode="decimal" autocomplete="off" value="${b.cent ? esc(hbZahl(b.cent)) : ''}"></label><label>Tag<input class="feld" type="date" name="am" value="${esc(b.tag || hb.l.heute)}"></label></div>
    <div class="reihe" style="margin:0"><button class="knopf pm-knopf" name="art" value="bar">Bar bezahlt</button>${hb.l.konten.map(k => `<button class="knopf pm-knopf" name="art" value="karte" data-wo="${esc(k.id)}">Mit Karte${viele ? `, ${esc(k.name)}` : ''}</button>`).join('')}${b.rueckgabe ? [{ id:'bar', name:'bar' }, ...hb.l.konten.map(k => ({ id:k.id, name:viele ? `auf ${k.name}` : 'auf das Konto' }))].map(k => `<button class="knopf pm-knopf" name="art" value="zurueck" data-wo="${esc(k.id)}">Geld zurück, ${esc(k.name)}</button>`).join('') : ''}<button class="knopf hell" name="art" value="nicht">Nicht zählen</button><button class="knopf hell" type="button" data-a="hb-ansehen" data-id="${esc(f.id)}">Bon ansehen</button></div></form>`;
}

/* ---------- Übersicht: Fächer, Regelmäßiges ---------- */
function hbUebersicht(b){
  const f = hbFaecher(), max = Math.max(1, ...f.map(x => Math.max(b.faecher[x.id]?.cent || 0, x.grenzeCent || 0)));
  return `<div class="karte hb-karte"><h3>Wofür</h3><div id="hb-faecher">${f.map(x => { const d = b.faecher[x.id] || {cent:0, n:0}, v = b.vorgaenger[x.id]?.cent || 0, ueber = x.grenzeCent && d.cent > x.grenzeCent, auf = hb.fach === x.id;
    return `<div class="hb-fach ${auf ? 'auf' : ''}" data-fach="${esc(x.id)}"><button class="hb-griff" aria-label="${esc(x.name)} verschieben, auch mit den Pfeiltasten">⠿</button><button class="hb-zeile" data-a="hb-fach" data-id="${esc(x.id)}" aria-expanded="${auf}"><span><b>${esc(x.name)}</b>${x.grenzeCent ? `<small class="${ueber ? 'rot' : ''}">${ueber ? 'über der' : ''} Grenze ${hbEuro(x.grenzeCent)}</small>` : ''}</span><span class="hb-cent">${hbEuro(d.cent)}</span><span class="hb-balken"><i style="width:${(d.cent / max * 100).toFixed(1)}%"></i>${x.grenzeCent ? `<u style="left:${(x.grenzeCent / max * 100).toFixed(1)}%"></u>` : ''}</span></button>${auf ? hbFachAuf(x, d, v) : ''}</div>`; }).join('')}</div>
    ${hb.fachStift === 'neu' ? hbFachForm(null) : `<button class="knopf hell klein" data-a="hb-fach-stift" data-id="neu">${ic('plus')} Fach</button>`}</div>${hbRegelmaessig(b)}`;
}
function hbFachAuf(x, d, v){
  const l = hb.l.alle.filter(b => b.am.slice(0, 7) === pm.monat && b.cent < 0 && !b.umbuchung && H().fach(hb.l, b) === x.id).reverse();
  return `<div class="hb-innen"><p class="lesestand" style="margin:0 0 4px">${d.n === 1 ? '1 Buchung' : d.n + ' Buchungen'} · im Monat davor ${hbEuro(v)} <button class="rund klein geist" data-a="hb-fach-stift" data-id="${esc(x.id)}" aria-label="Fach ${esc(x.name)} ändern">${ic('stift')}</button></p>${hb.fachStift === x.id ? hbFachForm(x) : ''}${l.map(hbZeile).join('') || '<p class="leer" style="padding:8px">Noch nichts in diesem Monat.</p>'}</div>`;
}
const hbFachForm = x => `<form class="felder hb-klein" data-form="hb-fach" data-id="${x ? esc(x.id) : ''}"><div class="hb-zwei"><label>Name<input class="feld" name="n" maxlength="40" value="${x ? esc(x.name) : ''}" autocomplete="off"></label><label>Grenze im Monat (freiwillig)<input class="feld" name="g" inputmode="decimal" autocomplete="off" value="${x?.grenzeCent ? esc(hbZahl(x.grenzeCent)) : ''}"></label></div>
  ${x && x.id !== 'sonstiges' ? `<label>Zusammenlegen mit<select class="feld" name="z"><option value="">nicht zusammenlegen</option>${hbFaecher().filter(f => f.id !== x.id).map(f => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('')}</select></label>` : ''}
  <div class="reihe" style="margin:0"><button class="knopf pm-knopf" type="submit" style="flex:1">${x ? 'Speichern' : 'Fach anlegen'}</button><button class="knopf hell" type="button" data-a="hb-fach-stift" data-id="">Abbrechen</button></div></form>`;
function hbRegelmaessig(b){
  const l = hb.l.buch.regelmaessig.filter(r => H().regelLebt(r)), aus = l.filter(r => r.cent < 0).reduce((a, r) => a - H().jeMonat(r), 0), ein = l.filter(r => r.cent > 0).reduce((a, r) => a + H().jeMonat(r), 0), kommt = b.kommt.filter(k => l.some(r => r.id === k.regel));
  return `<div class="karte hb-karte" id="hb-regelmaessig"><h3>Regelmäßig</h3>${l.length ? `<p class="lesestand" style="margin:0 0 4px">Im Monat: raus ${hbEuro(aus)}${ein ? ` · rein ${hbEuro(ein)}` : ''}${infoI('Beträge, die nicht jeden Monat kommen, sind hier auf die Monate verteilt. Gerechnet wird ein Betrag erst am Tag, an dem er fällig ist, und bleibt „geschätzt“, bis ihn ein Kontoauszug bestätigt.')}</p>` : '<p class="lesestand" style="margin:0 0 4px">Miete, Strom, Versicherungen, Gehalt: einmal ungefähr eintragen.</p>'}
    ${l.map(r => `<div class="zeile hb-regel"><span class="mitte"><strong>${esc(r.name)}</strong><small>${TAKT.find(t => t[0] === r.takt)?.[1]}, am ${r.tag}.${r.takt > 1 ? ' ' + MONATE[(r.monat || 1) - 1] : ''}${kommt.some(k => k.regel === r.id) ? ' · kommt noch' : ''}</small></span><span class="${r.cent < 0 ? 'minus' : 'plus'}">${hbVor(r.cent)}</span><button class="rund klein geist" data-a="hb-form" data-f="regel:${esc(r.id)}" aria-label="${esc(r.name)} ändern">${ic('stift')}</button></div>${hb.form === 'regel:' + r.id ? hbRegelForm(r) : ''}`).join('')}
    ${hb.form === 'regel' ? hbRegelForm(null) : `<button class="knopf hell klein" style="margin-top:8px" data-a="hb-form" data-f="regel">${ic('plus')} Regelmäßiges</button>`}</div>`;
}
function hbRegelForm(r){ const konto = hb.l.konten[0]?.id || 'bar';
  return `<form class="felder hb-klein" data-form="hb-regel" data-id="${r ? esc(r.id) : ''}"><div class="hb-zwei"><label>Was?<input class="feld" name="n" maxlength="80" autocomplete="off" placeholder="z. B. Miete" value="${r ? esc(r.name) : ''}"></label><label>Betrag, ungefähr<input class="feld" name="b" inputmode="decimal" autocomplete="off" value="${r ? esc(hbZahl(Math.abs(r.cent))) : ''}"></label>
    <label>Wie oft?<select class="feld" name="t">${TAKT.map(([t, n]) => `<option value="${t}" ${(r?.takt || 1) === t ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>Am wievielten?<input class="feld" name="d" type="number" min="1" max="31" inputmode="numeric" value="${r ? r.tag : 1}"></label>
    <label class="hb-nur-selten" ${(r?.takt || 1) === 1 ? 'hidden' : ''}>In welchem Monat?<select class="feld" name="m">${MONATE.map((m, i) => `<option value="${i + 1}" ${(r?.monat || 1) === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Fach${hbFachWahl(r?.fach || 'wohnen')}</label><label>Woher?${hbOrtWahl(r?.wo || konto)}</label></div>
    <div class="reihe" style="margin:0"><button class="knopf pm-knopf" name="art" value="aus" style="flex:1">− Ausgabe</button><button class="knopf pm-knopf" name="art" value="ein" style="flex:1">+ Einnahme</button>${r ? `<button class="knopf hell" type="button" data-a="hb-regel-weg" data-id="${esc(r.id)}">Beenden</button>` : ''}<button class="knopf hell" type="button" data-a="hb-form" data-f="">Abbrechen</button></div></form>`; }

/* ---------- Buchungen ---------- */
function hbBuchungen(){
  const l = hb.l.alle.filter(b => b.am.slice(0, 7) === pm.monat).reverse(), heute = hb.l.heute, v = hb.bonLesung, konto = v?.zahlart === 'karte' ? (hb.l.konten.length > 1 ? '' : hb.l.konten[0]?.id) : 'bar';
  return `<label class="knopf pm-knopf voll" for="pm-bon">${ic('kamera')} ${hb.liest ? 'Bon wird gelesen …' : 'Bon fotografieren'}</label><label class="hb-datei" for="pm-bon-datei">oder Datei wählen</label>
   <form class="felder pm-form" data-form="posten">${hb.bon ? `<p class="lesestand" id="pm-bonzeile" style="margin:0">Bon: ${esc(hb.bon.name)}${v && v.cent ? ' · erkannt ' + hbEuro(v.cent) : ' · kein Betrag erkannt'}. Bitte prüfen. <button type="button" class="knopf hell klein" data-a="pm-bon-weg">Bon weg</button></p>` : ''}
    <div class="hb-zwei"><input class="feld" name="t" placeholder="Wo oder was?" aria-label="Wo oder was" value="${hb.bon ? esc(v?.laden || 'Einkauf') : ''}" autocomplete="off"><input class="feld" name="b" inputmode="decimal" placeholder="Betrag" aria-label="Betrag" autocomplete="off" value="${v?.cent ? esc(hbZahl(v.cent)) : ''}">
     <input class="feld" type="date" name="am" value="${v?.tag || (pm.monat === heute.slice(0, 7) ? heute : pm.monat + '-01')}" aria-label="Tag">${hbOrtWahl(konto ?? 'bar')}
     <select class="feld" name="fach" aria-label="Fach"><option value="">Fach von selbst</option>${hbFaecher().map(f => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('')}</select></div>
    <div class="reihe" style="margin:0"><button class="knopf pm-knopf" name="art" value="aus" style="flex:1">− Ausgabe</button><button class="knopf pm-knopf" name="art" value="ein" style="flex:1">+ Einnahme</button><button class="knopf pm-knopf" name="art" value="ab" style="flex:1">Abgehoben</button></div></form>
   <div class="liste" id="pm-liste" style="margin-top:12px">${l.map(hbZeile).join('') || '<p class="leer">Noch nichts in diesem Monat.</p>'}</div>`;
}
const HB_STAND = {vorgemerkt:['m-arbeit', 'vorgemerkt'], bestaetigt:['m-ok', 'bestätigt'], geschaetzt:['m-arbeit', 'geschätzt']};
function hbZeile(b){
  const auf = hb.offen === b.id, m = HB_STAND[b.stand];
  return `<button class="zeile hb-buchung" data-a="hb-buchung" data-id="${esc(b.id)}" aria-expanded="${auf}"><span class="mitte"><strong>${esc(b.titel)}</strong><small>${tagText(b.am)} · ${esc(hbOrt(b.wo))} · ${b.umbuchung ? 'abgehoben, keine Ausgabe' : b.cent > 0 ? 'Einnahme' : esc(hbFachName(H().fach(hb.l, b)))}${b.wofuer ? ' · ' + esc(b.wofuer) : ''}</small>${m || b.bon ? `<span class="hb-marken">${m ? `<span class="marke2 ${m[0]}">${m[1]}</span>` : ''}${b.bon ? '<span class="marke2 m-grau">Bon</span>' : ''}</span>` : ''}</span><span class="${b.umbuchung ? '' : b.cent < 0 ? 'minus' : 'plus'} hb-cent">${hbVor(b.cent)}</span></button>${auf ? hbAuf(b) : ''}`;
}
function hbAuf(b){
  const auszug = !!b.auszug || (b.stand === 'bestaetigt' && !b.erzeugt);
  return `<form class="felder hb-innen" data-form="hb-buchung" data-id="${esc(b.id)}"><div class="hb-zwei"><label>Wo oder was?<input class="feld" name="t" value="${esc(b.titel)}" maxlength="200" autocomplete="off"></label>${auszug ? '' : `<label>Betrag<input class="feld" name="b" inputmode="decimal" autocomplete="off" value="${esc(hbZahl(Math.abs(b.cent)))}"></label><label>Tag<input class="feld" type="date" name="am" value="${esc(b.am)}"></label>`}
    ${b.cent < 0 && !b.umbuchung ? `<label>Fach${hbFachWahl(H().fach(hb.l, b))}</label>` : ''}${auszug || b.erzeugt || b.umbuchung ? '' : `<label>Bezahlt mit${hbOrtWahl(b.wo)}</label>`}</div>
    <div class="reihe" style="margin:0"><button class="knopf pm-knopf" type="submit" style="flex:1">Speichern</button>${b.bon ? `<button class="knopf hell" type="button" data-a="hb-ansehen" data-id="${esc(b.bon)}">Bon ansehen</button>` : ''}${b.auszug ? `<button class="knopf hell" type="button" data-a="hb-ansehen" data-id="${esc(b.auszug)}">Auszug ansehen</button>` : ''}${b.erzeugt ? `<button class="knopf hell" type="button" data-a="hb-auslassen" data-r="${esc(b.regel)}">Diesmal nicht</button>` : `<button class="knopf hell" type="button" data-a="pm-weg" data-id="${esc(b.id)}">Herausnehmen</button>`}</div></form>`;
}
const hbWeg = () => `<div class="karte" style="margin-top:12px"><b>Weg nach außen</b><p style="font-size:13px;color:var(--muted);margin:4px 0 10px">Der Monat geht als Datei an BookLedgerPro.${pm.gegeben[pm.monat] ? ` <span class="marke2 m-ok">${MONATE[+pm.monat.slice(5, 7) - 1]} übergeben</span>` : ''}</p>
  <div class="reihe" style="margin:0"><button class="knopf pm-knopf" style="flex:2" data-a="an-bookledger">${ic('hinaus')} An BookLedgerPro geben</button><button class="knopf pm-knopf" style="flex:1" data-a="pm-tabelle">Als Tabelle</button></div></div>
  <button class="knopf hell klein" style="margin-top:14px" data-a="hb-neu">Portemonnaie neu anfangen</button>`;

/* ---------- Tun ---------- */
const hbFormZu = f => { f.dataset.fertig = '1'; hb.form = null; };
const hbImmer = (laden, fach) => H().schluessel(laden) ? [{ wort:'Ja, immer', tun:() => hbTun(() => H().lernen(laden, fach), `Gemerkt: „${laden}“ kommt künftig in „${hbFachName(fach)}“.`) }] : [];
Object.assign(A, {
  'hb-form': e => { tippFertig($('fensterort')); hb.form = e.dataset.f || null; if (hb.form === 'ohne-start') { hb.ohneStart = true; hb.form = null; } stadtNeu(); $('fensterort').querySelector('form.hb-klein .feld,form.hb-start .feld')?.focus({preventScroll:true}); },
  'hb-stand': e => { const f = 'stand:' + e.dataset.wo; tippFertig($('fensterort')); hb.form = hb.form === f ? null : f; stadtNeu(); $('fensterort').querySelector('.hb-stand .feld')?.focus(); },
  'hb-m': e => { const k = hb.meldung?.knoepfe[+e.dataset.i]; hb.meldung = null; if (k) k.tun(); }, 'hb-m-zu': () => { hb.meldung = null; stadtNeu(); },
  'hb-fach': e => { hb.fach = hb.fach === e.dataset.id ? null : e.dataset.id; hb.fachStift = null; hb.offen = null; stadtNeu(); },
  'hb-fach-stift': e => { tippFertig($('fensterort')); hb.fachStift = hb.fachStift === e.dataset.id ? null : e.dataset.id || null; stadtNeu(); $('fensterort').querySelector('[data-form=hb-fach] .feld')?.focus({preventScroll:true}); },
  'hb-buchung': e => { tippFertig($('fensterort')); hb.offen = hb.offen === e.dataset.id ? null : e.dataset.id; stadtNeu(); },
  'hb-ansehen': async e => { const id = e.dataset.id; if (!(echt.liste || []).some(d => d.id === id)) await echtLaden(); fEcht(id); },
  'hb-doppelt': e => { const f = hb.fragen[0]; if (!f) return; hb.fragen.shift(); hbTun(() => H().zusammen(f.id, f.andere, !!e.dataset.ja), e.dataset.ja ? 'Nur einmal gezählt.' : 'Es bleiben zwei Buchungen.'); },
  'hb-auslassen': e => { const r = e.dataset.r; hb.offen = null; hbTun(() => H().regelAuslassen(r), 'Diesmal ausgelassen.', [{ wort:'Rückgängig', tun:() => hbTun(() => H().regelAuslassen(r, false), 'Wieder da.') }]); },
  'hb-regel-weg': e => { const f = e.closest('form'); if (f) hbFormZu(f); hbTun(() => H().regelBeenden(e.dataset.id), 'Beendet. Was schon gerechnet ist, bleibt.'); },
  'hb-neu': () => { if (!confirm('Portemonnaie leeren und neu anfangen?\n\nBuchungen, Konten und Regelmäßiges verschwinden. Bons und Kontoauszüge bleiben in der Akte, deine Fächer und alles Gelernte bleiben auch.')) return;
    hb.fragen = []; hb.ohneStart = false; hb.form = null; hb.offen = null; hb.fach = null; pm.konto = ''; hbTun(() => H().neuAnfangen(), 'Das Portemonnaie ist leer.', z => [{ wort:'Rückgängig', tun:() => hbTun(() => H().neuAnfangenZurueck(z), 'Alles wieder da.') }]); },
});
document.addEventListener('submit', ev => { const f = ev.target, art = ev.submitter?.value, form = f.dataset?.form || ''; if (form !== 'posten' && !form.startsWith('hb-')) return;
  const betrag = (e, leer) => { const t = e.value.trim(); if (!t && leer) return null; const c = H().cent(t); if (c === null) { toast('Bitte einen Betrag eintragen, zum Beispiel 12,50.'); e.focus(); return undefined; } return c; };
  if (form === 'hb-start') { const b = betrag(f.bar, true); if (b === undefined) return; const k = []; for (const e of f.querySelectorAll('[name=konto]')) { const c = betrag(e, true); if (c === undefined) return; if (c !== null) k.push({ id:e.dataset.konto || null, cent:c }); } if (b === null && !k.length) return toast('Bitte mindestens einen Betrag eintragen, ungefähr reicht.');
    const g = f.g.checked; hbFormZu(f); return hbTun(() => H().start({ barCent:b, konten:k, geschaetzt:g }), 'Los geht’s. Ab jetzt wird gezählt.'); }
  if (form === 'hb-stand') { const c = betrag(f.b); if (c === undefined) return; const wo = f.dataset.wo, g = f.g.checked, alt = H().blick(hb.l, hb.l.heute.slice(0, 7)), vor = alt.staende.find(x => x.id === wo), erster = !vor?.hatStart, u = c - (vor?.cent || 0); hbFormZu(f);
    return hbTun(() => H().standSetzen(wo, c, g), erster || !u ? 'Stand übernommen.' : `Stand übernommen. ${hbEuro(Math.abs(u))} stehen als „nicht zugeordnet“ da, bis du sie nachträgst.`); }
  if (form === 'hb-bon') { const id = f.dataset.id, q = hb.fragen.find(x => x.id === id); if (!q) return;
    if (art === 'nicht') { f.dataset.fertig = '1'; hb.fragen = hb.fragen.filter(x => x !== q); return hbTun(() => H().bonNicht(id), 'Der Bon liegt nur in der Akte.', [{ wort:'Doch zählen', tun:() => { hb.fragen.unshift(q); hbTun(() => H().bonNicht(id, false), null); } }]); }
    const c = betrag(f.b); if (c === undefined) return; if (!c) return toast('Bitte einen Betrag eintragen.'); f.dataset.fertig = '1'; hb.fragen = hb.fragen.filter(x => x !== q);
    const wo = ev.submitter?.dataset.wo || 'bar', cent = art === 'zurueck' ? Math.abs(c) : -Math.abs(c);
    return hbTun(() => H().bonZaehlen(id, { cent, wo, titel:q.titel, am:f.am.value }), r => r.angehaengt ? 'Der Bon hängt jetzt an der Buchung, die schon da war.' : `Gezählt: ${hbEuro(Math.abs(cent))}.`, r => r.angehaengt ? [] : [hbRueck([r.id])]); }
  if (form === 'hb-fach') { const g = betrag(f.g, true); if (g === undefined) return; const id = f.dataset.id || undefined, n = f.n.value, z = f.z?.value || undefined; if (!n.trim()) return toast('Bitte einen Namen eintragen.');
    return hbTun(async () => { const r = await H().fachSpeichern({ id, name:n, grenzeCent:g === null ? null : Math.abs(g), ziel:z }); f.dataset.fertig = '1'; hb.fachStift = null; if (z) hb.fach = z; return r; }, z ? `Zusammengelegt mit „${hbFachName(z)}“.` : 'Fach gespeichert.'); }
  if (form === 'hb-regel') { const c = betrag(f.b); if (c === undefined) return; const e = { id:f.dataset.id || undefined, name:f.n.value, cent:(art === 'ein' ? 1 : -1) * Math.abs(c), takt:+f.t.value, tag:+f.d.value, monat:+f.m.value, fach:f.fach.value, wo:f.wo.value };
    return hbTun(async () => { const r = await H().regelSpeichern(e); hbFormZu(f); return r; }, `${e.name.trim()} ist eingetragen.`); }
  if (form === 'hb-buchung') { const b = hb.l.alle.find(x => x.id === f.dataset.id); if (!b) return; const c = f.b ? betrag(f.b) : undefined; if (f.b && c === undefined) return;
    const e = {}; if (f.t.value.trim() !== b.titel) e.titel = f.t.value; if (f.b && Math.abs(c) !== Math.abs(b.cent)) e.cent = Math.sign(b.cent) * Math.abs(c); if (f.am && f.am.value !== b.am) e.am = f.am.value; const fachNeu = f.fach && f.fach.value !== H().fach(hb.l, b) ? f.fach.value : null; if (fachNeu) e.fach = fachNeu; if (f.wo && f.wo.value !== b.wo) e.wo = f.wo.value;
    f.dataset.fertig = '1'; hb.offen = null;
    if (b.erzeugt) return hbTun(() => H().eintragen({ wo:b.wo, cent:e.cent ?? b.cent, titel:e.titel ?? b.titel, am:e.am ?? b.am, fach:fachNeu || H().fach(hb.l, b), stand:'vorgemerkt', regel:b.regel }), 'Für diesen Monat festgehalten.', r => [hbRueck([r.id])]);
    if (!Object.keys(e).length) { stadtNeu(); return; }
    const laden = b.gegen || e.titel || b.titel; return hbTun(() => H().aendern(b.id, e), fachNeu ? `Liegt jetzt in „${hbFachName(fachNeu)}“. „${laden}“ immer dorthin?` : 'Gespeichert.', fachNeu ? hbImmer(laden, fachNeu) : []); }
  if (form === 'posten') { const c = betrag(f.b); if (c === undefined) return; if (!c) return toast('Bitte einen Betrag eintragen.'); const am = f.am.value || hb.l.heute, wo = f.wo.value, konto = hb.l.konten[0]?.id || null; if (!wo) { toast('Bitte das Konto wählen.'); f.wo.focus(); return; }
    if (art === 'ab' && wo === 'bar' && hb.l.konten.length > 1) { toast('Bitte das Konto wählen, von dem das Geld kommt.'); f.wo.focus(); return; }
    if (art === 'ab') { f.dataset.fertig = '1'; pm.monat = am.slice(0, 7); return hbTun(() => H().abheben(c, am, wo !== 'bar' ? wo : konto), konto ? `${hbEuro(Math.abs(c))} vom Konto ins Portemonnaie.` : `${hbEuro(Math.abs(c))} ins Portemonnaie.`, ids => [hbRueck(ids)]); }
    const e = { wo, cent:(art === 'ein' ? 1 : -1) * Math.abs(c), titel:f.t.value.trim() || (art === 'ein' ? 'Einnahme' : hb.bon ? 'Einkauf' : 'Ausgabe'), am, fach:f.fach.value || undefined, stand:wo === 'bar' ? '' : 'vorgemerkt', bon:hb.bon, bonText:hb.bonText }, mitBon = !!hb.bon;
    return hbTun(async () => { const r = await H().eintragen(e); f.dataset.fertig = '1'; hbBonWeg(); pm.monat = am.slice(0, 7); if (mitBon) echtLaden(); return r; }, `${art === 'ein' ? 'Eingetragen' : 'Abgezogen'}: ${hbEuro(Math.abs(c))}.${mitBon ? ' Der Bon liegt in der Akte.' : ''}`, r => [hbRueck([r.id]), ...hbSchonDrin(r.id, wo, am, e.cent)]); }
});
/* Stand eben nachgetragen und jetzt fällt ein, wofür das Geld war: dieselbe Buchung nicht noch einmal abziehen. */
const hbSchonDrin = (id, wo, am, cent) => { const r = H().blick(hb.l, am.slice(0, 7)).rest.find(x => x.wo === wo && x.am === am && Math.sign(x.cent) === Math.sign(cent) && Math.abs(cent) <= Math.abs(x.cent));
  return r ? [{ wort:'War im Stand schon drin', tun:() => hbTun(() => H().schonImStand(id), 'Zugeordnet. Der Stand bleibt, wie er war.') }] : []; };
const hbBonWeg = () => { hb.bon = null; hb.bonText = ''; hb.bonLesung = null; };
/* Bon aus dem Portemonnaie: ist alles klar, wird sofort gezählt (Klaus: „schon beim Einscannen“). Sonst steht das Gelesene zum Prüfen im Formular. */
document.addEventListener('change', async ev => { const t = ev.target;
  if (t.name === 't' && t.closest?.('[data-form=hb-regel]')) { const m = t.closest('form').querySelector('.hb-nur-selten'); if (m) m.hidden = t.value === '1'; return; }
  if ((t.id !== 'pm-bon' && t.id !== 'pm-bon-datei') || !t.files[0]) return;
  const datei = t.files[0]; t.value = ''; /* dieselbe Datei darf noch einmal gewählt werden */ hb.bon = datei; hb.bonText = ''; hb.bonLesung = null; hb.liest = true; hb.meldung = null; stadtNeu();
  let r = null; try { r = await H().bonLesen(datei); } catch { /* dann von Hand */ } hb.liest = false; if (hb.bon !== datei) return; hb.bonText = r?.text || ''; hb.bonLesung = r?.bon || null;
  const b = r?.bon, konto = hb.l?.konten.length === 1 ? hb.l.konten[0].id : null, schon = b && hb.l.echte.some(x => x.bon && Math.abs(x.cent) === b.cent && x.am === b.tag);
  if (!b || !H().bonKlar(b) || schon || (b.zahlart === 'karte' && !konto)) { if (schon) hb.meldung = { text:'Diesen Betrag gab es an dem Tag schon einmal. Ist es ein neuer Bon?', knoepfe:[] }; return stadtNeu(); }
  hbTun(async () => { const d = await H().bonAblegen(datei, r.text, b); const x = await H().bonZaehlen(d, { cent:-b.cent, wo:b.zahlart === 'bar' ? 'bar' : konto, titel:b.laden || 'Einkauf', am:b.tag }); hbBonWeg(); pm.monat = b.tag.slice(0, 7); echtLaden(); return x; },
    x => x.angehaengt ? `Bon erkannt: ${hbEuro(b.cent)}. Er hängt an der Buchung, die schon da war.` : `Bon gezählt: ${b.laden || 'Einkauf'}, ${hbEuro(b.cent)}, ${b.zahlart === 'bar' ? 'bar' : 'mit Karte'}.`, x => x.angehaengt ? [] : [hbRueck([x.id])]);
});
/* Fächer verschieben: am Griff ziehen oder mit den Pfeiltasten. Gespeichert wird beim Loslassen. */
(() => { let z = null; const reihe = () => [...document.querySelectorAll('#hb-faecher .hb-fach')].map(e => e.dataset.fach), merken = () => H().faecherReihe(reihe()).then(() => hbLaden()).then(stadtNeu).catch(e => toast(fehlerText(e)));
  document.addEventListener('pointerdown', ev => { const g = ev.target.closest?.('.hb-griff'); if (!g || ev.button > 0) return; z = { el:g.closest('.hb-fach'), alt:reihe().join() }; z.el.classList.add('zieht'); ev.preventDefault(); });
  document.addEventListener('pointermove', ev => { if (!z) return; const o = [...document.querySelectorAll('#hb-faecher .hb-fach')].find(e => e !== z.el && (r => ev.clientY > r.top && ev.clientY < r.bottom)(e.getBoundingClientRect())); if (!o) return; const r = o.getBoundingClientRect(); o.parentNode.insertBefore(z.el, ev.clientY < r.top + r.height / 2 ? o : o.nextSibling); });
  const los = () => { if (!z) return; const { el, alt } = z; z = null; el.classList.remove('zieht'); if (reihe().join() !== alt) merken(); };
  document.addEventListener('pointerup', los); document.addEventListener('pointercancel', los);
  document.addEventListener('keydown', ev => { const g = ev.target.closest?.('.hb-griff'); if (!g || !['ArrowUp', 'ArrowDown'].includes(ev.key)) return; ev.preventDefault(); const e = g.closest('.hb-fach'), n = ev.key === 'ArrowUp' ? e.previousElementSibling : e.nextElementSibling; if (!n) return; ev.key === 'ArrowUp' ? n.before(e) : n.after(e); const id = e.dataset.fach; merken().then(() => document.querySelector(`.hb-fach[data-fach="${CSS.escape(id)}"] .hb-griff`)?.focus()); });
})();
if (echt.liste) hbBons(); /* die Akte war schneller geladen als dieses Skript */
