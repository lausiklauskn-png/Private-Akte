/* Private Akte – Co-Pilot „Mit KI arbeiten“ (0.9.21, Klaus 01.12.2026; Vorschau docs/vorschau/copilot-vorschau.html: „Ja, so bauen“).
   EIN ✦-Knopf und EIN Fenster für die ganze App. Beide hängen am <body> und liegen über allem (jedes Tool im Rahmen, Steckbrief,
   Vollbild einer Unterlage, jedes Fenster der Hülle). Das Fenster bleibt mit Platz und Gespräch, wenn ein Tool auf- oder zugeht.
   Drei Größen: klein (Kopf, eine Zeile Stand, Eingabe mit Mikrofon) · normal · Vollbild. Am Kopf ziehen verschiebt es.
   Hier steht nur die Oberfläche. Kern, Tor, Maske, Werkzeuge und der einzige Netzweg stehen in ki.js (src/ki.ts, src/kikern/);
   die Datei wird erst beim ersten Öffnen geladen. Geändert wird in der Akte nur über G.bestaetigen() – nach dem Tipp auf die Karte. */
(() => {
  'use strict';
  if (window.PACopilot || window !== window.top) return;
  const MERK = 'pa_ki_fenster_v1', KNOPF = 'pa_ki_knopf_v1';
  const lies = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* nur Komfort */ } };
  const gem = lies(MERK) || {};
  const Z = { auf:false, groesse:['klein','normal','voll'].includes(gem.groesse) ? gem.groesse : 'normal', weg:gem.weg === 'kopie' ? 'kopie' : 'direkt', x:+gem.x || 0, y:+gem.y || 0, w:+gem.w || 0, h:+gem.h || 0,
    tafel:null, ohneOffen:false, n:[], rechnet:null, halt:null, schluessel:null, meld:'', kopie:null, profil:null, mikro:false, bilder:[], vb:null };
  let G = null, geladen = null, sitzung = null, uhr = 0;
  const KI = () => window.PrivateAkteKI;
  const merken = () => schreib(MERK, { groesse:Z.groesse, weg:Z.weg, x:Z.x, y:Z.y, w:Z.w, h:Z.h });
  const laden = () => geladen || (geladen = new Promise((ok, nein) => { const sk = document.createElement('script'); sk.src = `./ki.js?v=${FASSUNG}`;
    sk.onload = () => (KI() ? ok() : nein(new Error('ki.js meldet sich nicht'))); sk.onerror = () => { geladen = null; nein(new Error('Der Co-Pilot ließ sich nicht laden.')); }; document.head.appendChild(sk); }));
  window.PAKiLaden = laden; // derselbe Lader für die Haken des Organizers im Rahmen (app.js PrivateAkteRahmen) – ki.js nie doppelt
  const I = {
    min:'<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>', norm:'<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',
    voll:'<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>', zu:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    rad:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>',
    auge:'<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    mik:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    send:'<svg viewBox="0 0 24 24"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>', halt:'<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',
    neu:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'
  };

  /* Was ist gerade offen? Die Hülle weiß es: das Tool im Rahmen, die Unterlage im Vollbild, im Leser oder im Steckbrief. */
  const ANSICHT = { start:'Startseite', akten:'Akten', eingang:'Eingang', baum:'Baum' };
  function offen(){
    const doc = id => (echt.liste || []).find(d => d.id === id), titel = id => { const d = doc(id); return d ? echtTitel(d) : ''; };
    if ($('vollbild')) { const id = $('vollbild').dataset.id || echt.sb || null; return { tool:'unterlage', toolName:'Unterlage im Vollbild', docId:id, zeile:`Unterlage · ${titel(id) || 'Vollbild'}` }; }
    if (rahmen.was) { const r = RAHMEN[rahmen.was]; return { tool:rahmen.was, toolName:r.name, docId:null, zeile:r.name }; }
    if (s.offen === 'geld') return { tool:'geld', toolName:'Portemonnaie', docId:null, zeile:'Portemonnaie' };
    if ($('fensterort').innerHTML && typeof les !== 'undefined' && les.id && document.querySelector('.fenster .leser, .fenster #leser')) return { tool:'unterlage', toolName:'Unterlage im Leser', docId:les.id, zeile:`Unterlage · ${titel(les.id)}` };
    if (echt.sb && doc(echt.sb)) return { tool:'unterlage', toolName:'Steckbrief einer Unterlage', docId:echt.sb, zeile:`Unterlage · ${titel(echt.sb)}` };
    return { tool:s.ansicht, toolName:ANSICHT[s.ansicht] || 'Startseite', docId:null, zeile:ANSICHT[s.ansicht] || 'Startseite' };
  }
  /* Kurze Wege über der Eingabe, je nachdem, was offen ist. Mit „…“ am Ende füllen sie nur das Feld. */
  const WEGE = {
    start:['Was ist fällig?', 'Was wartet im Eingang?', 'Was habe ich diesen Monat ausgegeben?'],
    akten:['Gib mir einen Überblick über die Akte', 'Suche …'], eingang:['Was wartet im Eingang?', 'Ordne den Eingang ein'], baum:['Was ist fällig?', 'Was wartet im Eingang?'],
    unterlage:['Was steht in dieser Unterlage?', 'Gibt es darin eine Frist?', 'Öffne diese Unterlage in Workflow PDF', 'Gib diese Unterlage ans Familienbüro'],
    organizer:['Was wartet im Eingang?', 'Ordne den Eingang ein'], wfpdf:['Was wartet im Eingang?', 'Trag eine Frist ein für …'],
    kalender:['Was steht diese Woche an?', 'Erinnere mich morgen um 9 Uhr an …', 'Notiz: …'],
    brain:['Gibt es neue Mails?', 'Suche Mails von …', 'Schreib eine E-Mail an …'],
    geld:['Was habe ich diesen Monat ausgegeben?', 'Trag ein: … € für … von heute']
  };

  // ── Zeichnen ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  const ph = t => esc(t).replace(/⟦[^⟧]{1,40}⟧/g, m => `<mark>${m}</mark>`);
  const reg = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /* „Was hat … gesehen?“ (Brief F5): Verdecktes kräftig gelb – ein Tipp zeigt nur auf dem Gerät, was dahinter steht; selbst Freigegebenes grün. */
  const gesehenHtml = t => { let h = esc(t).replace(/⟦[^⟧]{1,40}⟧/g, m => `<mark data-c="hinter" data-token="${m}" role="button" tabindex="0">${m}</mark>`);
    for (const f of (KI() ? KI().frei.lesen() : []).map(esc).filter(x => x.length >= 2).sort((a, b) => b.length - a.length)) h = h.replace(new RegExp(`(?<![\\p{L}\\p{N}])${reg(f)}(?![\\p{L}\\p{N}])(?![^<]*>)`, 'giu'), m => `<span class="cp-frei">${m}</span>`);
    return h; };
  function karteHtml(nr){
    const k = G && G.karte(nr); if (!k) return '';
    let kn;
    if (k.stand === 'erledigt') kn = `<span class="cp-erl">${['oeffnen', 'mail', 'mailmarkieren'].includes(k.art) ? 'Geöffnet' : 'Erledigt'}</span>${k.rueck ? `<button class="cp-k hell" data-c="zurueck" data-nr="${nr}">Rückgängig</button>` : ''}`;
    else if (k.stand === 'verworfen') kn = '<span class="cp-spur">Verworfen</span>';
    else kn = `<button class="cp-k${k.farbe === 'rot' ? ' rot' : ''}" data-c="ja" data-nr="${nr}">${esc(k.knopf)}</button><button class="cp-k hell" data-c="nein" data-nr="${nr}">Verwerfen</button>`;
    return `<div class="cp-karte ${k.farbe}" data-karte="${nr}" data-stand="${k.stand}"><h4>${esc(k.kopf)}</h4><dl>${k.zeilen.map(z => `<dt>${esc(z[0])}</dt><dd>${esc(z[1])}</dd>`).join('')}</dl><div class="cp-kn">${kn}</div></div>`;
  }
  function gespraechHtml(){
    if (!Z.n.length && !Z.rechnet) return '<p class="cp-leer">Frag etwas zu deinen Unterlagen, Terminen, Mails oder zum Portemonnaie – oder sag, was zu tun ist.</p>';
    let h = '';
    for (const m of Z.n) {
      if (m.art === 'frage') h += `<div class="cp-frage">${esc(m.text)}</div>`;
      else if (m.art === 'rueckfrage') h += `<div class="cp-rueckfrage" data-rueckfrage><span>${esc(m.text)}</span>${m.offen ? `<div class="cp-kn"><button class="cp-k" data-c="rf-ja">${esc(m.ja)}</button><button class="cp-k hell" data-c="rf-nein">Nein</button></div>` : `<span class="cp-spur">${m.antwort ? 'Ja' : 'Nein'}</span>`}</div>`;
      else {
        if (m.gesperrt && m.gesperrt.length) h += m.gesperrt.map(g => `<div class="cp-spur rot">Nicht gelesen: „${esc(g.titel)}“ – ${esc(g.grund)}</div>`).join('');
        if (m.gelesen && m.gelesen.length) h += `<div class="cp-spur">Gelesen: ${esc(m.gelesen.slice(0, 4).join(' · '))}${m.gelesen.length > 4 ? ` und ${m.gelesen.length - 4} weitere` : ''}</div>`;
        if (m.text) h += `<div class="cp-antw">${esc(m.text)}</div>`;
        if (m.meldung) h += `<div class="cp-antw fehler" data-meldung>${esc(m.meldung)}</div>`;
        if (m.hinweise && m.hinweise.length) h += m.hinweise.map(x => `<div class="cp-spur rot">${esc(x)}</div>`).join('');
        if (m.karten && m.karten.length) { h += m.karten.map(karteHtml).join('');
          const offene = m.karten.filter(nr => { const k = G.karte(nr); return k && k.stand === 'offen' && k.eingang; });
          if (offene.length > 1) h += `<button class="cp-k cp-alle" data-c="alle" data-nrs="${offene.join(',')}">Alle ${offene.length} bestätigen</button>`; }
      }
    }
    if (Z.rechnet) h += `<div class="cp-rechnet" data-rechnet><span class="cp-dreh"><i></i><i></i><i></i></span><span id="cp-rechnet-text">${esc(rechnetText())}</span></div>`;
    return h;
  }
  const VERB = { frage:'denkt nach', suchen:'sucht', unterlage_lesen:'liest', uebersicht:'sieht nach', eingang_nachsehen:'sieht im Eingang nach', kalender_nachsehen:'sieht im Kalender nach', geld_nachsehen:'sieht im Portemonnaie nach', mail_suchen:'sucht Mails', mail_lesen:'liest eine Mail', seite_lesen:'liest die Seite' };
  const anbieter = () => { const e = KI().einst.lesen(); return KI().anbieter.find(a => a.id === e.anbieter) || KI().anbieter[0]; };
  const rechnetText = () => Z.rechnet ? `${anbieter().name} ${VERB[Z.rechnet.schritt] || 'arbeitet'} … ${Math.max(0, Math.round((Date.now() - Z.rechnet.seit) / 1000))} s` : '';
  const letzteAntwort = () => { for (let i = Z.n.length - 1; i >= 0; i--) { const m = Z.n[i]; if (m.art === 'antwort' && (m.text || m.meldung)) return m.text || m.meldung; } return ''; };

  function tafelHtml(){
    const k = KI(), e = k.einst.lesen(), a = anbieter();
    if (Z.tafel === 'schluessel') return `<div class="cp-tafel" data-tafel="schluessel"><h5>Schlüssel für ${esc(a.name)} eintragen</h5>
      <form class="cp-form" data-cform="schluessel"><input type="password" name="schluessel" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="API-Schlüssel" placeholder="Schlüssel einfügen"><label class="passwort-zeigen" data-passwort-zeigen><input type="checkbox" data-pwzeigen><span>Schlüssel anzeigen</span></label>
      <a href="${esc(a.schluesselSeite)}" target="_blank" rel="noopener">Schlüssel bei ${esc(a.firma)} holen</a>
      ${a.eu ? '' : `<label class="cp-haken"><input type="checkbox" name="eu" ${e.euOk ? 'checked' : ''}><span>${esc(a.firma)} ist kein EU-Anbieter. Meine Fragen und die Stellen, die ${esc(a.name)} liest, gehen dorthin.</span></label>`}
      <div class="cp-kn"><button class="cp-k" type="submit">Speichern</button><button class="cp-k hell" type="button" data-c="tafel-zu">Abbrechen</button></div>
      <span class="cp-meld" id="cp-meld" role="status">${esc(Z.meld)}</span></form></div>`;
    if (Z.tafel === 'einst') { const st = Z.schluessel || { da:false, ende:'', dauerhaft:false };
      return `<div class="cp-tafel" data-tafel="einst"><h5>Mit KI arbeiten · Einstellungen</h5>
      <div class="cp-ez"><span>Anbieter<small>${esc(a.firma)}${a.eu ? '' : ' · kein EU-Anbieter'}</small></span><select class="cp-modell" data-cwahl="anbieter" aria-label="Anbieter">${k.anbieter.map(x => `<option value="${esc(x.id)}" ${x.id === a.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="cp-ez"><span>Schlüssel<small>${st.da ? `eingetragen (${esc(st.ende)}) · ${st.dauerhaft ? 'bleibt auf diesem Gerät' : 'gilt, bis die App geschlossen wird'}` : 'noch keiner'}</small><a href="${esc(a.schluesselSeite)}" target="_blank" rel="noopener">Schlüssel bei ${esc(a.firma)} holen</a></span><span class="cp-kn"><button class="cp-k hell" data-c="schluessel-neu">${st.da ? 'Ändern' : 'Eintragen'}</button>${st.da ? '<button class="cp-k hell" data-c="schluessel-weg">Entfernen</button>' : ''}</span></div>
      <div class="cp-ez"><span>Grenze je Auftrag</span><span><input type="number" min="0.05" max="100" step="0.05" value="${e.grenzen.jeAuftragEur}" data-cgrenze="jeAuftragEur" aria-label="Grenze je Auftrag in Euro"> €</span></div>
      <div class="cp-ez"><span>Grenze je Tag</span><span><input type="number" min="0.05" max="100" step="0.5" value="${e.grenzen.jeTagEur}" data-cgrenze="jeTagEur" aria-label="Grenze je Tag in Euro"> €</span></div>
      <details class="cp-wkz" ${Z.wzAuf ? 'open' : ''}><summary>Werkzeuge <small>${k.werkzeuge.liste().filter(x => x.an).length} von ${k.werkzeuge.liste().length} an</small></summary>
        <p class="cp-spur">Nur Angehaktes kann die KI benutzen. Senden und Papierkorb brauchen zusätzlich deinen Tipp an der Karte.</p>
        ${k.werkzeuge.liste().map((x, i, l) => `${!i || l[i - 1].gruppe !== x.gruppe ? `<h6 class="cp-wkzg">${esc(x.gruppeTitel)}</h6>` : ''}<label class="cp-wkzz"><input type="checkbox" data-cwahl="werkzeug" value="${esc(x.name)}" ${x.an ? 'checked' : ''}><span>${esc(x.titel)}</span></label>`).join('')}</details>
      <div class="cp-ez"><label for="cp-knopf-an">✦-Knopf zeigen</label><input type="checkbox" id="cp-knopf-an" data-cwahl="knopf" ${e.knopfAus ? '' : 'checked'}></div>
      <div class="cp-ez"><span>Verbesserungen<small>${k.verbesserungen.liste().length} gemerkt · für die Bausitzung</small></span><button class="cp-k hell" data-c="t-verb">Ansehen</button></div>
      <div class="cp-ez"><span>Spracherkennung<small data-cp-sprache>${esc(window.PASprache && window.PASprache.beschreibung ? window.PASprache.beschreibung() : 'Google oder auf dem Gerät')}</small></span><button class="cp-k hell" data-c="sprache">Wählen</button></div>
      <div class="cp-kn"><button class="cp-k" data-c="tafel-zu">Fertig</button></div></div>`; }
    if (Z.tafel === 'wer' || Z.tafel === 'profil') {
      const pr = Z.tafel === 'profil', zeilen = pr ? (Z.profil ? Z.profil.personen : []) : G ? G.werIstWer() : [];
      const frei = pr && Z.profil ? Z.profil.frei.filter(f => !zeilen.some(z => z.wert.trim().toLowerCase() === f.trim().toLowerCase())) : [];
      return `<div class="cp-tafel" data-tafel="${Z.tafel}"><h5>${pr ? 'Profil · was die Maske immer verdeckt' : 'Wer ist wer? · dieses Gespräch'}</h5>
        ${zeilen.length ? zeilen.map(z => `<div class="cp-wz"><code class="cp-ph">${esc(pr ? z.token : z.token)}</code><span>${esc(z.wert)}</span><label><input type="checkbox" data-cfrei="${esc(z.wert)}" ${z.frei ? 'checked' : ''}>darf ${esc(a.name)} sehen</label></div>`).join('') : `<p class="cp-spur">${pr ? 'In der Akte ist noch keine Person angelegt.' : 'In diesem Gespräch wurde noch nichts verdeckt.'}</p>`}
        ${frei.map(f => `<div class="cp-wz"><code class="cp-ph">frei</code><span>${esc(f)}</span><label><input type="checkbox" data-cfrei="${esc(f)}" checked>darf ${esc(a.name)} sehen</label></div>`).join('')}
        <span class="cp-spur">Bleibt auf dem Gerät.</span><div class="cp-kn"><button class="cp-k" data-c="tafel-zu">Fertig</button></div></div>`; }
    if (Z.tafel === 'verb') { const l = k.verbesserungen.liste();
      return `<div class="cp-tafel" data-tafel="verb"><h5>Verbesserungen für die App · ${l.length}</h5>
        ${l.length ? l.map(x => `<div class="cp-ez" data-vb="${esc(x.id)}"><span>${esc(x.text)}<small>${esc(x.ort)} · ${esc(new Date(x.zeit).toLocaleDateString('de-DE'))}${x.bilder ? ` · ${x.bilder} Bild(er)` : ''}</small></span><button class="cp-k hell" data-c="vb-weg" data-id="${esc(x.id)}" aria-label="Aus der Liste nehmen">✕</button></div>`).join('') : '<p class="cp-spur">Noch keine. Sag zum Beispiel „Verbesserung: …“.</p>'}
        <span class="cp-spur">Reagiert auf: ${esc(k.verbesserungen.woerter.join(' · '))}</span>
        ${Z.vb ? (Z.vb.ok ? `<textarea class="cp-vb" readonly rows="8" aria-label="Auftrag für die Bausitzung">${esc(Z.vb.text)}</textarea>` : `<p class="cp-spur rot">${esc(Z.vb.grund)}</p>`) : ''}
        <div class="cp-kn">${l.length ? '<button class="cp-k" data-c="vb-buendeln">Für die Bausitzung bündeln</button>' : ''}${Z.vb && Z.vb.ok ? '<button class="cp-k hell" data-c="vb-kopieren">Kopieren</button><button class="cp-k hell" data-c="vb-teilen">Teilen</button>' : ''}<button class="cp-k hell" data-c="tafel-zu">Fertig</button></div></div>`; }
    if (Z.tafel === 'gesehen') { const p = G ? G.gesehen() : [];
      return `<div class="cp-tafel" data-tafel="gesehen"><h5>Was hat ${esc(a.name)} gesehen?</h5>${p.length ? p.slice(0, 5).map(x => `<div class="cp-ez"><span>${esc(x.frage.slice(0, 80))}<small>${x.modus === 'maske' ? 'durch die Maske' : 'offen'} · ${esc(k.euro(x.eur))}${x.geaendert.length ? ' · ' + esc(x.geaendert.join(', ')) : ''}</small></span></div>
        <div class="cp-gesehen">${x.schritte.filter(sn => sn.hinaus).map(sn => gesehenHtml(sn.hinaus)).join('\n\n')}</div>`).join('') : '<p class="cp-spur">In dieser Sitzung ist noch nichts hinausgegangen.</p>'}
        <div class="cp-kn"><button class="cp-k" data-c="tafel-zu">Fertig</button></div></div>`; }
    return '';
  }
  function kopieHtml(){
    const kp = Z.kopie || {};
    return `<div class="cp-tafel cp-kopie" data-tafel="kopie">
      ${kp.text ? `<h5>Das geht in die Zwischenablage</h5><div class="cp-gesehen" id="cp-kopie-text">${ph(kp.text)}</div>
        <div class="cp-kn"><button class="cp-k" data-c="kopie-oeffnen" data-url="https://claude.ai/new">Claude</button><button class="cp-k hell" data-c="kopie-oeffnen" data-url="https://chatgpt.com/">ChatGPT</button><button class="cp-k hell" data-c="kopie-oeffnen" data-url="https://gemini.google.com/app">Gemini</button><button class="cp-k hell" data-c="kopie-nur">Nur kopieren</button></div>
        <h5>Antwort der KI einfügen</h5><textarea id="cp-kopie-antwort" aria-label="Antwort der KI"></textarea>
        <div class="cp-kn"><button class="cp-k" data-c="kopie-zurueck">Echte Angaben einsetzen</button><button class="cp-k hell" data-c="kopie-neu">Neuer Auftrag</button></div>
        ${kp.klar ? `<div class="cp-antw" id="cp-kopie-klar">${esc(kp.klar)}</div>${(kp.hinweise || []).map(x => `<div class="cp-spur rot">${esc(x)}</div>`).join('')}<div class="cp-kn"><button class="cp-k hell" data-c="kopie-klar">Kopieren</button></div>` : ''}`
        : '<p class="cp-leer">Auftrag unten schreiben oder sprechen und abschicken. Er wird vorbereitet und kopiert – für jede KI, auch ohne Schlüssel.</p>'}
      <span class="cp-meld${kp.gut ? ' gut' : ''}" role="status">${esc(kp.meld || '')}</span></div>`;
  }
  function zeichnen(){
    const o = $('cp'); if (!o) return;
    const kl = Z.groesse === 'klein', off = offen(), k = KI(), modus = k ? k.modus.lesen() : 'maske', e = k ? k.einst.lesen() : null, a = k ? anbieter() : null;
    o.className = `cp ${Z.groesse}`; o.dataset.groesse = Z.groesse;
    $('cp-kopf').innerHTML = `<b>✦ Mit KI arbeiten</b><span class="cp-ort" id="cp-ort">${esc(off.zeile)}</span><span class="cp-r">
      <button class="cp-kb" data-c="g-klein" aria-label="Klein" aria-pressed="${kl}">${I.min}</button><button class="cp-kb" data-c="g-normal" aria-label="Normal" aria-pressed="${Z.groesse === 'normal'}">${I.norm}</button>
      <button class="cp-kb" data-c="g-voll" aria-label="Vollbild" aria-pressed="${Z.groesse === 'voll'}">${I.voll}</button><button class="cp-kb" data-c="zu" aria-label="Schließen">${I.zu}</button></span>`;
    let h = '';
    if (!k) h = '<p class="cp-leer">Wird geladen …</p>';
    else if (kl) h = `<button class="cp-stand" data-c="g-normal" id="cp-stand">${Z.rechnet ? '<span class="cp-dreh kl"><i></i><i></i><i></i></span>' : ''}<span id="cp-stand-text">${esc(Z.rechnet ? rechnetText() : (letzteAntwort() || 'Bereit.'))}</span>›</button>`;
    else {
      h = `<div class="cp-reihe"><div class="cp-zwei"><button data-c="w-kopie" aria-pressed="${Z.weg === 'kopie'}">Kopieren und einfügen</button><button data-c="w-direkt" aria-pressed="${Z.weg === 'direkt'}">✦ Direkt mit ${esc(a.name)}</button></div>
        <button class="cp-kb" data-c="t-einst" aria-label="Einstellungen" aria-pressed="${Z.tafel === 'einst'}">${I.rad}</button>${Z.weg === 'direkt' && Z.n.length ? `<button class="cp-kb" data-c="neu" aria-label="Neues Gespräch">${I.neu}</button>` : ''}</div>
        <div class="cp-reihe"><div class="cp-zwei maske" id="cp-modus"><button data-c="m-maske" data-m="maske" aria-pressed="${modus === 'maske'}">durch die Maske</button><button data-c="m-offen" data-m="offen" aria-pressed="${modus === 'offen'}">offen</button></div>
        <button class="cp-pille" data-c="ges-schalter" data-ki-gesundheit="${k && k.gesundheit && !k.gesundheit.verdeckt() ? 'frei' : 'verdeckt'}" aria-pressed="${!(k && k.gesundheit && !k.gesundheit.verdeckt())}" title="${k && k.gesundheit && !k.gesundheit.verdeckt() ? 'Gesundheit geht durch die Maske an die KI – tippen verdeckt sie wieder' : 'Gesundheit geht nicht an die KI – tippen gibt sie frei (dann durch die Maske)'}">${k && k.gesundheit && !k.gesundheit.verdeckt() ? 'Gesundheit frei' : 'Gesundheit verdeckt'}</button><button class="cp-pille" data-c="t-profil" aria-pressed="${Z.tafel === 'profil'}">Profil</button><button class="cp-pille" data-c="t-wer" aria-pressed="${Z.tafel === 'wer'}">Wer ist wer?</button>
        ${Z.weg === 'direkt' ? `<button class="cp-kb" data-c="t-gesehen" aria-label="Was hat ${esc(a.name)} gesehen?" aria-pressed="${Z.tafel === 'gesehen'}">${I.auge}</button>
        <select class="cp-modell" data-cwahl="modell" aria-label="Modell">${a.modelle.map(m => `<option value="${esc(m.id)}" ${m.id === e.modell ? 'selected' : ''}>${esc(m.name)} · ${esc(m.hinweis)}</option>`).join('')}</select>` : ''}</div>`;
      if (Z.tafel) h += tafelHtml();
      else if (Z.weg === 'kopie') h += kopieHtml();
      else { h += `<div class="cp-gespraech" id="cp-gespraech" aria-live="polite">${gespraechHtml()}</div>`;
        h += `<div class="cp-wege">${[...(WEGE[off.tool] || WEGE.start), 'Verbesserung: …'].map(w => `<button data-c="weg" data-text="${esc(w)}">${esc(w)}</button>`).join('')}</div>`;
        if (off.docId && !Z.ohneOffen) h += `<div class="cp-offen" id="cp-offen"><span>Offen: <b>${esc(off.zeile.replace(/^Unterlage · /, ''))}</b></span><button class="cp-info" data-c="offen-x" aria-label="Diese Unterlage nicht mitgeben">✕</button></div>`; }
    }
    $('cp-mitte').innerHTML = h;
    const sk = $('cp-senden'); if (sk) { sk.className = 'cp-s' + (Z.rechnet ? ' halt' : ''); sk.innerHTML = Z.rechnet ? I.halt : I.send; sk.setAttribute('aria-label', Z.rechnet ? 'Anhalten' : 'Senden'); }
    $('cp-fuss').hidden = kl || !k || Z.weg !== 'direkt'; if (k && !kl) { const t = k.tag(); const lz = Z.n.filter(m => m.art === 'antwort' && m.eurText).pop();
      $('cp-fuss').innerHTML = `<span>Dieser Auftrag: ${esc(lz ? lz.eurText : k.euro(0))}</span><span>heute: ${esc(k.euro(t.eur))}</span><span>Grenze: ${esc(k.euroGrenze(e.grenzen.jeAuftragEur))}</span>`; }
    const g = $('cp-gespraech'); if (g) g.scrollTop = g.scrollHeight;
    bilderZeichnen(); lage();
  }
  /* Bilder: verkleinert (höchstens 1568 px) und als JPEG neu gezeichnet – Aufnahmeort und Gerät gehen dabei verloren. */
  async function bildLesen(f){ const bm = await createImageBitmap(f); const s = Math.min(1, 1568 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bm.width * s)); c.height = Math.max(1, Math.round(bm.height * s)); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); if (bm.close) bm.close();
    const url = c.toDataURL('image/jpeg', 0.85); return { media_type:'image/jpeg', data:url.slice(url.indexOf(',') + 1), url }; }
  async function bilderDazu(dateien){
    const frei = 4 - Z.bilder.length; if (frei <= 0) { toast('Höchstens 4 Bilder je Frage.'); return; }
    for (const f of [...dateien].slice(0, frei)) { try { Z.bilder.push(await bildLesen(f)); } catch { toast('Dieses Bild ließ sich nicht lesen.'); } }
    if (dateien.length > frei) toast('Höchstens 4 Bilder je Frage.');
    if (Z.groesse === 'klein') Z.groesse = 'normal'; zeichnen(); }
  function bilderZeichnen(){ const b = $('cp-bilder'); if (!b) return; const zeig = Z.bilder.length && Z.weg === 'direkt' && Z.groesse !== 'klein'; b.hidden = !zeig;
    const kl = $('cp-klammer'); if (kl) kl.hidden = Z.weg !== 'direkt';
    b.innerHTML = !zeig ? '' : Z.bilder.map((x, i) => `<span class="cp-bild"><img src="${x.url}" alt="Bild ${i + 1}"><button data-c="bild-weg" data-i="${i}" aria-label="Bild ${i + 1} entfernen">✕</button></span>`).join('') + '<span class="cp-bildhinweis">Bilder gehen unverdeckt hinaus – die Maske sieht nicht hinein.</span>'; }
  /* Sichtbarer Text der offenen Seite (für „Seite lesen“): das Tool im Rahmen, sonst die Seite der Akte ohne das Fenster selbst. */
  function seiteLesen(){ const o = offen();
    try { if (rahmen.was && $('rahmen')) { const d = $('rahmen').contentDocument; return { name:o.toolName, text:d && d.body ? d.body.innerText : '' }; } } catch { return { name:o.toolName, text:'' }; }
    const teile = [...document.body.children].filter(e => !['cp', 'cp-stern', 'glocke', 'toast', 'tipp', 'verbinden' /* QR-Code und Zahl gehen nie an die KI */].includes(e.id) && !['SCRIPT', 'IFRAME', 'STYLE'].includes(e.tagName));
    const geheim = $('notfall') ? $('notfall').innerText : ''; /* der Notfallschlüssel geht nie an die KI (0.9.70) */ const text = teile.map(e => e.innerText || '').join('\n').trim(); return { name:o.toolName, text:geheim ? text.split(geheim).join('[Notfallschlüssel]') : text }; }
  /* Platz: klein und normal lassen sich verschieben; mindestens 72 px bleiben im Bild. Breit (ab 900 px) gilt auch das gezogene Maß. */
  // 0.9.56 Unten frei (wie FA 2.28.133): eine eingeblendete Android-Navigationsleiste (`--sicher-unten`) zählt nicht zum Bild.
  function untenFrei(){
    let m = document.querySelector('.cp-unten-mass');
    if (!m) { m = document.createElement('div'); m.className = 'cp-unten-mass'; m.setAttribute('aria-hidden', 'true'); document.body.appendChild(m); }
    return m.getBoundingClientRect().height || 0;
  }
  function lage(){
    const o = $('cp'); if (!o) return;
    if (Z.groesse === 'voll') { o.style.transform = ''; o.style.width = ''; o.style.height = ''; return; }
    const breit = matchMedia('(min-width:900px)').matches;
    o.style.width = breit && Z.w ? Z.w + 'px' : ''; o.style.height = breit && Z.h && Z.groesse === 'normal' ? Z.h + 'px' : '';
    o.style.transform = 'translate(0,0)';
    const r = o.getBoundingClientRect();
    // Klaus 02.12.2026 (Bild am geteilten Bildschirm: Eingabe mit Mikrofon unten abgeschnitten): seitlich darf es beiseitegeschoben werden,
    // nach unten nicht – die Eingabezeile bleibt immer ganz im Bild (oben ebenso der Kopf zum Greifen).
    const x = Math.min(Math.max(Z.x, 72 - r.right), innerWidth - 72 - r.left), y = Math.min(Math.max(Z.y, 4 - r.top), innerHeight - 4 - untenFrei() - r.bottom);
    o.style.transform = `translate(${x}px,${y}px)`;
  }
  function bauen(){
    if ($('cp')) return;
    const o = document.createElement('section'); o.id = 'cp'; o.className = 'cp'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Mit KI arbeiten');
    o.innerHTML = `<div class="cp-kopf" id="cp-kopf"></div><div id="cp-mitte" style="display:contents"></div>
      <div class="cp-bilder" id="cp-bilder" hidden></div>
      <div class="cp-eing"><button class="cp-m" id="cp-klammer" data-c="bild" aria-label="Bild anhängen (höchstens 4)">📎</button><input type="file" id="cp-bilddatei" accept="image/*" multiple hidden><textarea id="cp-feld" rows="1" aria-label="Frage oder Auftrag" placeholder="Frag oder sag, was zu tun ist …"></textarea><button class="cp-m" id="cp-mikro" data-c="mikro" aria-label="Sprechen">${I.mik}</button><button class="cp-s" id="cp-senden" data-c="senden" aria-label="Senden">${I.send}</button></div>
      <div class="cp-fuss" id="cp-fuss"></div>`;
    document.body.appendChild(o);
    o.addEventListener('click', klick); o.addEventListener('change', wechsel); o.addEventListener('submit', absenden);
    // Bilder (F6): einfügen, hineinziehen oder Büroklammer – höchstens vier je Frage.
    $('cp-feld').addEventListener('paste', ev => { const f = [...(ev.clipboardData ? ev.clipboardData.files : [])].filter(x => /^image\//.test(x.type)); if (f.length) { ev.preventDefault(); bilderDazu(f); } });
    o.addEventListener('dragover', ev => { if (ev.dataTransfer && [...ev.dataTransfer.types].includes('Files')) ev.preventDefault(); });
    o.addEventListener('drop', ev => { const f = [...(ev.dataTransfer ? ev.dataTransfer.files : [])].filter(x => /^image\//.test(x.type)); if (f.length) { ev.preventDefault(); bilderDazu(f); } });
    $('cp-feld').addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && matchMedia('(pointer:fine)').matches) { ev.preventDefault(); senden(); } });
    // Verschieben am Kopf; Doppeltipp setzt den Platz zurück.
    const kopf = $('cp-kopf'); let zug = null, zuletzt = 0;
    kopf.addEventListener('pointerdown', ev => { if (ev.target.closest('button') || Z.groesse === 'voll') return; zug = { sx:ev.clientX, sy:ev.clientY, x:Z.x, y:Z.y }; try { kopf.setPointerCapture(ev.pointerId); } catch { /* ohne Fang */ } });
    kopf.addEventListener('pointermove', ev => { if (!zug) return; Z.x = zug.x + ev.clientX - zug.sx; Z.y = zug.y + ev.clientY - zug.sy; lage(); });
    const los = ev => { if (!zug) return; const weit = Math.hypot(ev.clientX - zug.sx, ev.clientY - zug.sy) > 6; zug = null;
      if (!weit) { if (Date.now() - zuletzt < 350) { Z.x = 0; Z.y = 0; lage(); } zuletzt = Date.now(); }
      const m = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec($('cp').style.transform); if (m) { Z.x = +m[1]; Z.y = +m[2]; } merken(); };
    kopf.addEventListener('pointerup', los); kopf.addEventListener('pointercancel', los);
    // Gezogenes Maß (breite Fenster): gemerkt; kleiner als 230 px hoch = „klein“.
    if (window.ResizeObserver) new ResizeObserver(() => { if (!Z.auf || Z.groesse !== 'normal' || !matchMedia('(min-width:900px)').matches || !o.style.cssText.includes('height') && !o.style.width) { /* nichts gezogen */ }
      const r = o.getBoundingClientRect(); if (Z.auf && Z.groesse !== 'voll' && (r.bottom > innerHeight - 3 || r.top < 3)) requestAnimationFrame(lage); if (Z.groesse === 'normal' && matchMedia('(min-width:900px)').matches && r.height > 0) { if (r.height < 230) { Z.h = 0; groesse('klein'); return; } if (Math.abs(r.width - (Z.w || 440)) > 2 || Math.abs(r.height - (Z.h || 610)) > 2) { Z.w = Math.round(r.width); Z.h = Math.round(r.height); merken(); } } }).observe(o);
    addEventListener('resize', lage);
  }
  function groesse(g){ Z.groesse = g; merken(); zeichnen(); }

  // ── Öffnen, Schließen, Knopf ──────────────────────────────────────────────────────────────────────────────────────────────────
  async function auf(){
    bauen(); Z.auf = true; $('cp').hidden = false; knopfZeichnen(); zeichnen();
    try { await laden(); } catch (err) { $('cp-mitte').innerHTML = `<p class="cp-leer">${esc(fehlerText(err))}</p>`; return; }
    if (!G) G = KI().gespraech();
    Z.schluessel = await KI().schluessel.stand();
    if (Z.weg === 'direkt' && !bereit() && !Z.tafel) Z.tafel = 'schluessel';
    zeichnen();
  }
  const bereit = () => { const e = KI().einst.lesen(), a = anbieter(); return Boolean(Z.schluessel && Z.schluessel.da && (a.eu || e.euOk)); };
  function zu(){ Z.auf = false; const o = $('cp'); if (o) o.hidden = true; mikroAus(); knopfZeichnen(); }
  function knopfZeichnen(){
    let b = $('cp-stern');
    if (!b) { b = document.createElement('button'); b.id = 'cp-stern'; b.className = 'cp-stern'; b.type = 'button'; b.textContent = '✦'; b.setAttribute('aria-label', 'Mit KI arbeiten'); document.body.appendChild(b);
      // Der Knopf lässt sich versetzen; Ziehen öffnet nichts.
      let zug = null; const ort = lies(KNOPF); if (ort && Number.isFinite(ort.x) && Number.isFinite(ort.y)) b.style.transform = `translate(${ort.x}px,${ort.y}px)`;
      b.addEventListener('pointerdown', ev => { const m = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(b.style.transform); zug = { sx:ev.clientX, sy:ev.clientY, x:m ? +m[1] : 0, y:m ? +m[2] : 0, weit:false }; try { b.setPointerCapture(ev.pointerId); } catch { /* ohne Fang */ } });
      b.addEventListener('pointermove', ev => { if (!zug) return; const dx = ev.clientX - zug.sx, dy = ev.clientY - zug.sy; if (!zug.weit && Math.hypot(dx, dy) < 8) return; zug.weit = true; b.style.transform = 'translate(0,0)'; const r = b.getBoundingClientRect();
        const x = Math.min(Math.max(zug.x + dx, 4 - r.left), innerWidth - 4 - r.right), y = Math.min(Math.max(zug.y + dy, 4 - r.top), innerHeight - 4 - untenFrei() - r.bottom); b.style.transform = `translate(${x}px,${y}px)`; });
      const los = () => { if (!zug) return; const weit = zug.weit; zug = null; if (weit) { const m = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(b.style.transform); if (m) schreib(KNOPF, { x:+m[1], y:+m[2] }); b.dataset.gezogen = String(Date.now()); } };
      b.addEventListener('pointerup', los); b.addEventListener('pointercancel', los);
      b.addEventListener('click', () => { if (Date.now() - (+b.dataset.gezogen || 0) < 400) return; auf(); });
    }
    const aus = (() => { const e = lies('pa_ki_einst_v1'); return Boolean(e && e.knopfAus); })();
    b.hidden = Z.auf || aus;
  }

  // ── Senden ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  const fragePerson = (text, ja) => new Promise(ok => { const m = { art:'rueckfrage', text, ja, offen:true, antwort:false, ok }; Z.n.push(m); if (Z.groesse === 'klein') Z.groesse = 'normal'; Z.tafel = null; zeichnen(); if (Z.halt) Z.halt.signal.addEventListener('abort', () => { if (m.offen) { m.offen = false; ok(false); } }); });
  const fach = async () => { const t = paTresor(); if (!t) return null; try { const z = await t.zustand(); if (z.status !== 'offen') return null; return ((await t.eingang()).items || []).filter(x => x.vertrag && !x.fehler).length; } catch { return null; } };
  async function senden(){
    if (Z.rechnet) { if (Z.halt) Z.halt.abort(); return; }
    const feld = $('cp-feld'), text = feld.value.trim(); if (!text) { feld.focus(); return; }
    try { await laden(); } catch (err) { toast(fehlerText(err)); return; }
    if (!G) G = KI().gespraech();
    mikroAus();
    if (Z.weg === 'kopie') { const r = await KI().kopie.auftrag(text, KI().modus.lesen() === 'maske', Z.ohneOffen ? null : offen().docId); Z.tafel = null;
      if (!r.ok) Z.kopie = { meld:r.grund }; else { Z.kopie = { text:r.text, meld:'' }; feld.value = ''; }
      if (Z.groesse === 'klein') Z.groesse = 'normal'; zeichnen(); return; }
    Z.schluessel = await KI().schluessel.stand();
    if (!bereit()) { Z.tafel = 'schluessel'; Z.meld = ''; if (Z.groesse === 'klein') Z.groesse = 'normal'; zeichnen(); return; }
    feld.value = ''; Z.tafel = null; Z.n.push({ art:'frage', text }); Z.halt = new AbortController(); Z.rechnet = { seit:Date.now(), schritt:'frage' }; zeichnen();
    clearInterval(uhr); uhr = setInterval(() => { const t = rechnetText(); const a = $('cp-rechnet-text'), b = $('cp-stand-text'); if (a) a.textContent = t; if (b && Z.rechnet) b.textContent = t; }, 1000);
    const off = offen(), a = anbieter();
    const bilder = Z.bilder.map(x => ({ media_type:x.media_type, data:x.data })); Z.bilder = [];
    const r = await G.fragen(text, { bilder, seite:seiteLesen, offen:{ tool:off.tool, toolName:off.toolName, docId:Z.ohneOffen ? null : off.docId }, eingang:() => offenEinordnen().map(d => d.id), fach, signal:Z.halt.signal,
      weiter:(grund, eur) => fragePerson(`Die Grenze je ${grund === 'tag' ? 'Tag' : 'Auftrag'} ist erreicht (bisher ${KI().euro(eur)}). Weitermachen?`, 'Weitermachen'),
      aufSchritt:x => { if (Z.rechnet) Z.rechnet.schritt = x.werkzeug; } });
    clearInterval(uhr); Z.rechnet = null; Z.halt = null;
    Z.n.push({ art:'antwort', text:r.antwort, meldung:r.ende === 'fertig' ? (r.meldung || '') : (r.meldung || 'Der Auftrag wurde nicht fertig.'), hinweise:r.hinweise, gelesen:r.gelesen, gesperrt:r.gesperrt, karten:r.karten.map(k => k.nr), eurText:r.eurText });
    // Braucht es einen Tipp (Karten), klappt ein kleines Fenster auf.
    if (Z.groesse === 'klein' && r.karten.length) Z.groesse = 'normal';
    zeichnen();
  }

  // ── Nach dem Tipp auf eine Karte ──────────────────────────────────────────────────────────────────────────────────────────────
  async function auffrischen(art){
    try { await echtLaden(); } catch { /* bleibt wie es war */ }
    if (['termin', 'erledigt', 'notiz', 'einordnen'].includes(art)) { try { await termineLaden(); glockeNeu(); const g = $('glocke'); if (g) g.contentWindow.location.reload(); if (rahmen.was === 'kalender' && $('rahmen')) $('rahmen').contentWindow.location.reload(); } catch { /* Anzeige folgt beim nächsten Öffnen */ } }
    if (art === 'geld') { try { pm.liste = null; if (s.offen === 'geld') { await pmLaden(); stadtNeu(); } } catch { /* Anzeige folgt beim nächsten Öffnen */ } }
  }
  /* Anlage zum Entwurf (F8): als hätte die Person die Datei gewählt – das Postfach prüft sie wie jede Anlage. */
  async function anlageSetzen(id){ for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 300));
      try { const d = $('rahmen').contentDocument, wahl = d && d.querySelector('.mail-reader input[type="file"]'); if (!wahl) continue;
        const f = await T().dateiHinaus(id), dt = new DataTransfer();
        dt.items.add(new File([f], f.name.replace(/[\\/:*?"<>|]/g, '_').slice(0, 120), { type:f.type || 'application/octet-stream' }));
        wahl.files = dt.files; wahl.dispatchEvent(new Event('change', { bubbles:true })); return true; } catch { /* weiter versuchen */ } }
    toast('Die Anlage bitte im Schreibfenster selbst anhängen.'); return false; }
  function haken(d, mails){ let n = 0; const kontoJetzt = () => { const w = d.querySelector('select[aria-label="Mailkonto"]'); return w ? w.value : ''; };
    for (const m of mails.slice(0, 20)) { if (!m || !Number.isSafeInteger(m.uid)) continue;
      for (const knopf of d.querySelectorAll(`.live-mail .mail-list [data-live-uid="${m.uid}"]`)) { const zeile = knopf.closest('.mail-item'), kasten = zeile && zeile.querySelector('input[type="checkbox"]');
        if (!kasten || kasten.disabled || (knopf.dataset.liveAccount || kontoJetzt()) !== m.account) continue;
        if (!kasten.checked) { kasten.checked = true; kasten.dispatchEvent(new Event('change', { bubbles:true })); } n++; break; } }
    return n; }
  /* Springen: der Co-Pilot öffnet nur – das Fenster bleibt mit Platz und Gespräch. */
  async function springen(sp){
    const z = sp.ziel, datei = async () => { const d = (echt.liste || []).find(x => x.id === sp.docId), f = await T().dateiHinaus(sp.docId); return new File([f], (d && d.originalName) || f.name, { type:f.type, lastModified:f.lastModified }); };
    const frei = () => { $('fensterort').innerHTML = ''; s.offen = null; menueZu(); if ($('vollbild')) vollbildZu(); };
    if (z === 'workflow_pdf') { frei(); if (sp.docId) fRahmen('wfpdf', '', [await datei()]); else fRahmen('wfpdf'); }
    else if (z === 'scannen') { frei(); fRahmen('wfpdf', 'scan=1&von=PrivateAkte'); }
    else if (z === 'datei_organizer') { frei(); fRahmen('organizer'); }
    else if (z === 'kalender') { frei(); fRahmen('kalender'); }
    else if (z === 'private_brain') { frei(); fRahmen('brain'); }
    else if (z === 'portemonnaie') { frei(); if (rahmen.was) rahmenZu(); A['bon-start'](); }
    else if (z === 'familienbuero') { if (sp.docId) { const f = await datei(); if (!(await nativUebergeben(f, true))) { if (navigator.canShare && navigator.canShare({ files:[f] })) { try { await navigator.share({ files:[f], title:f.name }); } catch { /* abgebrochen */ } } else { await geben(f, f.name); A['buero-auf'](); } } } else A['buero-auf'](); }
    else if (z === 'markieren') {
      /* Claude löscht nie (Klaus 01.12. abends): hier wird nur das Postfach geöffnet. Bietet Private Brain den Haken-Weg an
         (PBLiveMail.markieren, Wunsch für 1.0.65), werden die Mails dort angehakt; auf den Mülleimer tippt die Person selbst. */
      if (rahmen.was !== 'brain') { frei(); fRahmen('brain'); }
      // Haken setzen wie die Brücke der Familienakte (fa-pbmail-bruecke.js): nur, was die Person auch selbst antippen könnte; Konto und Nummer müssen passen.
      let gesetzt = 0;
      for (let i = 0; i < 40 && rahmen.was === 'brain'; i++) { await new Promise(r => setTimeout(r, 500));
        try { const d = $('rahmen').contentDocument; if (!d || !d.querySelector('.live-mail .mail-list')) continue; gesetzt = haken(d, sp.mails || []); if (gesetzt) break; } catch { /* Seite lädt noch */ } }
      toast(gesetzt ? `${gesetzt} ${gesetzt === 1 ? 'Mail' : 'Mails'} angehakt – den Mülleimer tippst du selbst.` : 'Im Postfach öffnen und die Mails selbst anhaken (sie stehen gerade nicht in der Liste).');
    }
    else if (z === 'postfach-neu') { try { const d = rahmen.was === 'brain' && $('rahmen').contentDocument; const k = d && [...d.querySelectorAll('[data-live-text="refresh"]')].find(b => !b.disabled); if (k) k.click(); } catch { /* nicht offen */ } }
    else if (z === 'entwurf') {
      let ok = false;
      if (window.PA_PRO) { if (rahmen.was !== 'brain') { frei(); fRahmen('brain'); }
        for (let i = 0; i < 60 && !ok; i++) { await new Promise(r => setTimeout(r, 500)); try { const w = $('rahmen') && $('rahmen').contentWindow; if (w && w.PBLiveMail && w.PBLiveMail.entwurf) ok = w.PBLiveMail.entwurf({ to:sp.an || '', subject:sp.betreff || '', text:sp.text || '' }) === true; if (ok && sp.anlage) await anlageSetzen(sp.anlage); } catch { /* Seite lädt noch */ } if (rahmen.was !== 'brain') break; } }
      if (!ok) location.href = `mailto:${encodeURIComponent(sp.an || '')}?subject=${encodeURIComponent(sp.betreff || '')}&body=${encodeURIComponent(String(sp.text || '').slice(0, 1800))}`;
    }
  }
  async function bestaetigen(nr){
    const r = await G.bestaetigen(nr);
    if (!r.ok) { Z.n.push({ art:'antwort', text:'', meldung:`Das ging nicht: ${r.grund}` }); zeichnen(); return false; }
    zeichnen();
    if (r.sprung) { try { await springen(r.sprung); } catch (err) { Z.n.push({ art:'antwort', text:'', meldung:fehlerText(err) }); } zeichnen(); }
    else await auffrischen(r.karte.art);
    return true;
  }

  // ── Mikrofon: die Weiche aus sprache.js (Google oder Whisper auf dem Gerät), wie am Suchfeld ──────────────────────────────────
  let startet = false;
  function mikroAus(){ if (Z.mikro && sitzung) { try { sitzung.stop(); } catch { /* schon aus */ } } Z.mikro = false; const k = $('cp-mikro'); if (k) k.classList.remove('an'); }
  function mikro(k){
    if (Z.mikro && window.PASprache && window.PASprache.hoert && window.PASprache.hoert()) { window.PASprache.stopp(); return; }
    if (Z.mikro) { mikroAus(); return; }
    if (!T() || !T().diktat.moeglich()) { toast('Auf diesem Gerät gibt es hier kein Mikrofon. Unter „Spracherkennung“ lässt sich „Auf dem Gerät“ wählen.'); return; }
    if (window.PASprache) window.PASprache.anker(k);
    const feld = $('cp-feld'), vor = feld.value ? feld.value.replace(/\s*$/, ' ') : '';
    if (!sitzung) sitzung = T().diktat.sitzung({ text:t => { const f = $('cp-feld'); f.value = (f.dataset.vor || '') + t; }, zustand:an => { if (startet) return; /* der Start ruft im Diktat zuerst stop(): das hieße „aus“, und ein zweiter Tipp finge neu an, statt zu beenden */ Z.mikro = an; const b = $('cp-mikro'); if (b) b.classList.toggle('an', an); }, hinweis:(t, fehler) => { if (fehler) toast(t); } });
    feld.dataset.vor = vor; Z.mikro = true; k.classList.add('an');
    // Klaus 02.12.2026 (Gerätetest: im Co-Piloten hörte das Mikrofon nie zu): start() ohne Text warf im Diktat der Familienakte bei
    // value.trim() – der Knopf leuchtete auf, sonst geschah nichts. Den Anfang fügt oben `vor` an, darum leer und ohne Anhängen.
    startet = true; try { sitzung.start('', false); } catch (err) { mikroAus(); toast('Das Mikrofon ließ sich nicht starten.'); } finally { startet = false; if (!sitzung.active) mikroAus(); }
  }

  // ── Klicks, Wahlen, Formulare ─────────────────────────────────────────────────────────────────────────────────────────────────
  const kopieren = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); return ok; } };
  async function klick(ev){
    const b = ev.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c, nr = b.dataset.nr;
    if (c === 'zu') return zu();
    if (c === 'ges-schalter') { const k = KI(); if (k && k.gesundheit) k.gesundheit.setzen(!k.gesundheit.verdeckt()); return zeichnen(); }
    if (c.startsWith('g-')) { const g = c.slice(2); if (g !== Z.groesse || g === 'normal') { if (g === 'voll' || Z.groesse === 'voll') { /* Platz bleibt gemerkt */ } groesse(g); } return; }
    if (c === 'senden') return senden();
    if (c === 'bild') { const i = $('cp-bilddatei'); if (i) { i.value = ''; i.click(); } return; }
    if (c === 'bild-weg') { Z.bilder.splice(+b.dataset.i, 1); return zeichnen(); }
    if (c === 'vb-weg') { KI().verbesserungen.loeschen(b.dataset.id); Z.vb = null; return zeichnen(); }
    if (c === 'vb-buendeln') { Z.vb = await KI().verbesserungen.buendeln(); return zeichnen(); }
    if (c === 'vb-kopieren' || c === 'vb-teilen') { const t = Z.vb && Z.vb.ok ? Z.vb.text : ''; if (!t) return;
      if (c === 'vb-teilen' && navigator.share) { try { await navigator.share({ title:'Verbesserungen Private Akte', text:t }); return; } catch { /* abgebrochen: kopieren */ } }
      try { await navigator.clipboard.writeText(t); toast('Kopiert – in die Bausitzung einfügen.'); } catch { toast('Kopieren ging nicht. Text markieren und kopieren.'); } return; }
    if (c === 'mikro') return mikro(b);
    if (c === 'weg') { const f = $('cp-feld'), t = b.dataset.text; if (/…/.test(t)) { f.value = t.replace(/\s*…\s*$/, ' ').replace(/…/g, ''); f.focus(); } else { f.value = t; senden(); } return; }
    if (!KI()) return;
    if (c === 'w-kopie' || c === 'w-direkt') { Z.weg = c.slice(2); Z.tafel = Z.weg === 'direkt' && !bereit() ? 'schluessel' : null; merken(); return zeichnen(); }
    if (c === 'm-maske' || c === 'm-offen') { KI().modus.schreiben(c.slice(2)); return zeichnen(); }
    if (c === 'neu') { G = KI().gespraech(); Z.n = []; return zeichnen(); }
    if (c.startsWith('t-')) { const t = c.slice(2); Z.tafel = Z.tafel === t ? null : t; Z.meld = ''; Z.vb = null; if (Z.tafel && Z.groesse === 'klein') Z.groesse = 'normal';
      if (Z.tafel === 'einst') Z.schluessel = await KI().schluessel.stand();
      if (Z.tafel === 'profil') { try { Z.profil = await KI().profil(); } catch { Z.profil = { personen:[], frei:[] }; } }
      return zeichnen(); }
    if (c === 'tafel-zu') { Z.tafel = null; return zeichnen(); }
    if (c === 'schluessel-neu') { Z.tafel = 'schluessel'; Z.meld = ''; return zeichnen(); }
    if (c === 'schluessel-weg') { KI().schluessel.loeschen(); Z.schluessel = await KI().schluessel.stand(); return zeichnen(); }
    if (c === 'sprache') { groesse('klein'); return A.sprache(); }
    if (c === 'rf-ja' || c === 'rf-nein') { const m = Z.n.filter(x => x.art === 'rueckfrage' && x.offen).pop(); if (m) { m.offen = false; m.antwort = c === 'rf-ja'; m.ok(m.antwort); } return zeichnen(); }
    if (c === 'ja') { b.disabled = true; await bestaetigen(nr); return; }
    if (c === 'alle') { b.disabled = true; for (const n of b.dataset.nrs.split(',')) { const r = await G.bestaetigen(n); if (!r.ok) { Z.n.push({ art:'antwort', text:'', meldung:`Das ging nicht: ${r.grund}` }); break; } } zeichnen(); await auffrischen('einordnen'); return; }
    if (c === 'nein') { G.verwerfen(nr); return zeichnen(); }
    if (c === 'zurueck') { b.disabled = true; const k = G.karte(nr), r = await G.zurueck(nr); if (!r.ok) Z.n.push({ art:'antwort', text:'', meldung:r.grund || 'Das ging nicht.' }); zeichnen(); if (r.ok && k) await auffrischen(k.art); return; }
    if (c === 'hinter') { const w = G ? G.hinter(b.dataset.token) : ''; if (w) { const an = b.dataset.auf === '1'; b.dataset.auf = an ? '' : '1'; b.textContent = an ? b.dataset.token : `${b.dataset.token} = ${w}`; } return; }
    if (c === 'offen-x') { Z.ohneOffen = true; return zeichnen(); }
    if (c === 'kopie-oeffnen' || c === 'kopie-nur') { const ok = await kopieren(Z.kopie.text); Z.kopie.meld = ok ? 'Kopiert.' : 'Kopieren ging nicht – den Text oben markieren und kopieren.'; Z.kopie.gut = ok; zeichnen(); if (ok && c === 'kopie-oeffnen') window.open(b.dataset.url, '_blank', 'noopener'); return; }
    if (c === 'kopie-zurueck') { const t = $('cp-kopie-antwort').value.trim(); if (!t) return; const r = await KI().kopie.zurueck(t); Z.kopie.klar = r.text; Z.kopie.hinweise = r.hinweise; Z.kopie.meld = ''; return zeichnen(); }
    if (c === 'kopie-klar') { const ok = await kopieren(Z.kopie.klar || ''); Z.kopie.meld = ok ? 'Kopiert.' : 'Kopieren ging nicht.'; Z.kopie.gut = ok; return zeichnen(); }
    if (c === 'kopie-neu') { Z.kopie = null; return zeichnen(); }
  }
  function wechsel(ev){
    const e = ev.target; if (e.id === 'cp-bilddatei') { if (e.files && e.files.length) bilderDazu(e.files); return; }
    if (!KI()) return;
    if (e.dataset.cwahl === 'modell') { const vorher = KI().einst.lesen().modell; KI().einst.schreiben({ modell:e.value }); if (vorher !== e.value && Z.n.length) { G = KI().gespraech(); Z.n = []; } return zeichnen(); }
    if (e.dataset.cwahl === 'anbieter') { KI().einst.schreiben({ anbieter:e.value, modell:'' }); G = KI().gespraech(); Z.n = []; KI().schluessel.stand().then(st => { Z.schluessel = st; zeichnen(); }); return; }
    if (e.dataset.cwahl === 'werkzeug') { KI().werkzeuge.setzen(e.value, e.checked); Z.wzAuf = true; return zeichnen(); }
    if (e.dataset.cwahl === 'knopf') { KI().einst.schreiben({ knopfAus:!e.checked }); return knopfZeichnen(); }
    if (e.dataset.cgrenze) { const g = { ...KI().einst.lesen().grenzen }; g[e.dataset.cgrenze] = Number(e.value); KI().einst.schreiben({ grenzen:g }); return; }
    if (e.dataset.cfrei !== undefined) { KI().frei.setzen(e.dataset.cfrei, e.checked); if (Z.profil) Z.profil.frei = KI().frei.lesen(); return; }
  }
  async function absenden(ev){
    const f = ev.target.closest('[data-cform=schluessel]'); if (!f) return; ev.preventDefault();
    const a = anbieter();
    if (!a.eu && !f.eu.checked) { Z.meld = 'Bitte erst den Haken setzen.'; $('cp-meld').textContent = Z.meld; return; }
    const roh = f.schluessel.value;
    if (!roh.trim() && Z.schluessel && Z.schluessel.da) { KI().einst.schreiben({ euOk:true }); Z.tafel = null; return zeichnen(); }
    const r = await KI().schluessel.speichern(roh);
    if (!r.ok) { Z.meld = r.grund; $('cp-meld').textContent = Z.meld; return; }
    f.schluessel.value = ''; KI().einst.schreiben({ euOk:true }); Z.schluessel = await KI().schluessel.stand(); Z.tafel = null; Z.meld = ''; zeichnen();
  }

  /* Wechselt, was offen ist (Tool auf oder zu, Vollbild, Steckbrief), ändert sich nur die Zeile im Kopf und die kurzen Wege. */
  let letzterOrt = '';
  const ortNeu = () => { if (!Z.auf || !$('cp')) return; const z = offen().zeile; if (z === letzterOrt) return; letzterOrt = z; Z.ohneOffen = false; if (Z.rechnet || Z.tafel || Z.weg !== 'direkt' || Z.groesse === 'klein') { const o = $('cp-ort'); if (o) o.textContent = z; } else { const f = document.activeElement; zeichnen(); if (f && f.id === 'cp-feld') f.focus(); } };
  new MutationObserver(muts => { if (muts.every(m => m.target.closest && m.target.closest('#cp, #cp-stern, #toast, #tipp'))) return; queueMicrotask(ortNeu); }).observe(document.body, { childList:true, subtree:true });

  /* Ein Co-Pilot (Klaus 01.12.): in der App bleibt der eigene ✦-Knopf von Private Brain im Rahmen aus. Dort teilen Hülle und Private
     Brain den Speicher; im Browser nicht anfassen (gleiche Adresse wie die eigenständige Web-App von Private Brain). */
  if (window.PA_PRO) { try { localStorage.setItem('pb_claude_knopf_aus', '1'); } catch { /* ohne Speicher steht dort ein zweiter Knopf */ } }

  window.PACopilot = { auf, zu, offen, get zustand() { return { auf:Z.auf, groesse:Z.groesse, weg:Z.weg, tafel:Z.tafel, rechnet:Boolean(Z.rechnet) }; } };
  A.ki = () => { menueZu(); auf(); };
  knopfZeichnen();
})();
