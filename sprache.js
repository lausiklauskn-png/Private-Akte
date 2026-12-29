/* Spracherkennung der Privaten Akte: Whisper auf dem Gerät neben Google, mit gemeinsamer Ablage der Modelle
   (Nachtsitzung 01.12.2026; Bauregel Sage docs/BAUREGEL_WHISPER_ABLAGE.md, components/21_spracheingabe.md § „Dritter Weg“).
   Rechnen, Laden, Aufnahme und Ablage stehen im Sprach-Kern (vendor/sprachkern/, byte-gleich aus Mein-Rezeptbuch @ 43f935b, nie von
   Hand ändern). Hier stehen nur:
   1. die Weiche: window.SpeechRecognition wird eine Klasse, die bei Wahl „Auf dem Gerät“ Whisper nimmt, sonst die vorhandene
      Erkennung (Browser, in der App Androids Sprachfenster über den Klebstoff der Familienakte). So hören die vorhandenen Mikrofone
      (Suche, Notizen im Kalender) ohne Änderung an einem Klon. Scheitert Whisper, hört wieder Google (fail-soft);
   2. (nur im Hauptfenster) die Gruppe „Spracherkennung“ mit Stufen, Ablage und Testfeld – app.js öffnet sie im ⋯-Menü.
   Die Wahl steht unter demselben Schlüssel wie bei Private Brain Pro (pb_sprache_v1): in der App laufen Hülle und Private Brain im Rahmen
   unter derselben Adresse und teilen sie. Stille geht nie ans Modell. Nur gemessene Werte im Testfeld. */
(() => {
  'use strict';
  if (window.PASprache) return;
  const SKRIPT = (document.currentScript && document.currentScript.src) || new URL('sprache.js', document.baseURI).href;
  const BASIS = new URL('vendor/sprachkern/', SKRIPT).href;
  const OBEN = window === window.top && !document.documentElement.dataset.paEingebettet;
  const cap = window.Capacitor, plattform = (cap && cap.getPlatform && cap.getPlatform()) || 'web';
  const SYSTEM = plattform === 'windows' ? 'System' : 'Google';
  const APP = 'Private Akte', MERK = 'pb_sprache_v1', WEITER = 'pa_sprache_weiter_v1';
  const FOLGE = ['klein', 'mittel', 'gross'];
  const MODELL = { klein: 'Whisper base', mittel: 'Whisper small', gross: 'Whisper large-v3-turbo' };
  const Original = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  /* Dritte Wahl „Android“ (Klaus 02.12.2026, Muster Familienbüro, wie Private Brain Pro): Androids Erkennung ohne Fenster, hört bis zum
     zweiten Tipp, Pausen sind erlaubt. Plugin AndroidDiktat kommt mit der MainActivity aus dem Klon Private Brain Pro; das Hören selbst
     macht dessen pb-android-diktat.js (byte-gleich aus dem Familienbüro, im Paket unter klone/privat-brain-pro/). Nur in der Android-App. */
  const pluginDa = () => { const c = window.Capacitor, P = c && c.Plugins && c.Plugins.AndroidDiktat;
    return !!(c && c.isNativePlatform && c.isNativePlatform() && P && typeof P.start === 'function'); };
  const androidDa = () => !!(window.PBAndroidDiktat && window.PBAndroidDiktat.androidMoeglich && window.PBAndroidDiktat.androidMoeglich());
  if (pluginDa() && !window.PBAndroidDiktat) {
    const s = document.createElement('script'); s.src = new URL('klone/privat-brain-pro/pb-android-diktat.js', SKRIPT).href;
    s.onload = () => weicheSetzen(); document.head.append(s);
  }
  /* Mikrofon wählen (Plan 02.12.2026 P8, Klaus: Bluetooth über den Hub, USB, Headset): die Liste und die Wahl macht native-microphone.js
     aus dem Paket von Private Brain Pro (unverändert, Plugin ProSpeech.inputs, gemerkt unter pb_microphone_v1 – dieselbe Wahl wie in Private
     Brain im Rahmen). Nur in der Android-App: dort hängt es seine Zeile in die Karte „Spracherkennung“ (#pb-input-language-settings).
     Hier wird die Wahl nur an „Android“ und „Auf dem Gerät“ weitergereicht (Plugin AndroidDiktat leitet den Ton dorthin). Androids
     Sprachfenster und Google im Browser hören das Mikrofon, das das Gerät vorgibt (wie im Familienbüro). */
  const MIKRO = 'pb_microphone_v1', MIKRO_ART = { bluetooth: 'bluetooth', usb: 'usb', wired: 'kabel' };
  const mikroDa = () => { const c = window.Capacitor, P = c && c.Plugins && c.Plugins.ProSpeech;
    return !!(c && c.getPlatform && c.getPlatform() === 'android' && P && typeof P.inputs === 'function'); };
  if (OBEN && mikroDa() && !window.PBMicrophone) {
    const s = document.createElement('script'); s.src = new URL('klone/privat-brain-pro/native-microphone.js', SKRIPT).href; document.head.append(s);
  }
  const mikroWahl = () => { try { const v = JSON.parse(localStorage.getItem(MIKRO) || 'null'); return v && typeof v.id === 'string' && v.id ? { id: v.id, name: String(v.name || '') } : null; } catch { return null; } };
  /** Die Kennung des gewählten Mikrofons beim Plugin AndroidDiktat (0 = das des Geräts). Gewählt, aber nicht verbunden: Fehler MIKRO_FEHLT. */
  async function androidMikro() {
    const w = mikroWahl(); if (!w) return 0;
    const art = MIKRO_ART[w.id.split(':')[0]]; if (!art) return 0;   /* eingebautes Mikrofon = das des Geräts */
    const P = window.PBAndroidDiktat && window.PBAndroidDiktat.androidDiktat();
    const l = ((P && P.mikrofone ? await Promise.resolve(P.mikrofone()).catch(() => null) : null) || {}).mikrofone || [];
    const t = l.filter((m) => m.art === art && (!w.name || m.name === w.name));
    if (t.length === 1) return Number(t[0].id) || 0;
    throw Object.assign(new Error('Mikrofon fehlt'), { code: 'MIKRO_FEHLT', name: w.name });
  }
  const mikroFehlt = (f) => melde(F('Das gewählte Mikrofon ist nicht verbunden: {0}. Bitte anschließen oder unter „Spracherkennung“ ein anderes wählen.', (f && f.name) || 'Mikrofon'));
  /** Für die Anzeige (Co-Pilot, Einrichten): welcher Weg, welches Mikrofon. */
  const beschreibung = () => { lesen(); const w = android() ? 'Android' : E.weg === 'geraet' && irgendeine() ? 'Auf dem Gerät' : SYSTEM;
    const m = mikroDa() && (w === 'Android' || w === 'Auf dem Gerät') ? (mikroWahl() || {}).name : ''; return m ? w + ' · ' + m : w; };

  let kern = null, K = null;
  const laden = () => kern || (kern = Promise.all(['spracherkennung', 'modellablage', 'sprache'].map((n) => import(BASIS + n + '.mjs')))
    .then(([SE, MA, SP]) => (K = { SE, MA, SP })).catch((f) => { kern = null; throw f; }));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const F = (m, ...w) => String(m).replace(/\{(\d)\}/g, (_, i) => (w[+i] == null ? '' : String(w[+i])));
  const melde = (t) => (typeof window.toast === 'function' ? window.toast(t) : console.log(t));
  const gb = () => { const n = Number(navigator.deviceMemory); return Number.isFinite(n) && n > 0 ? n : null; };
  const isolationAus = () => { try { cap && cap.Plugins && cap.Plugins.ModellAblage && cap.Plugins.ModellAblage.isolation({ an: false }); } catch { /* ältere Hülle */ } };

  let E = { weg: 'system', stufe: 'mittel', jeSprache: {} };
  /* Ab Werk in der Android-App „Android“ (wie Private Brain Pro: derselbe Schlüssel, solange nichts gewählt ist). */
  const lesen = () => { let gemerkt = false;
    try { const v = JSON.parse(localStorage.getItem(MERK) || 'null'); if (v && typeof v === 'object') { E = { ...E, ...v, jeSprache: v.jeSprache || {} }; gemerkt = true; } } catch { /* privat */ }
    if (!gemerkt && pluginDa()) E.weg = 'android'; };
  const sichern = () => { try { localStorage.setItem(MERK, JSON.stringify(E)); } catch { /* nur Komfort */ } };
  lesen();
  const da = { klein: false, mittel: false, gross: false }, platz = {}, ab = { gewaehlt: false, ort: '', von: {} };
  let nativ = null, bereitGeprueft = false, zwang = '', laedt = null;
  const irgendeine = () => FOLGE.some((x) => da[x]);
  /** Hört „Android“ (ohne Fenster)? Im Browser und unter Windows nie; im Testfeld von „Google“ auch nicht. */
  const android = () => { if (zwang === 'system') return false; lesen(); return E.weg === 'android' && androidDa(); };

  async function stand() {
    const { SE, MA } = await laden();
    nativ = nativ || MA.nativAndroid();
    if (nativ) { try { const s = await nativ.stand(); ab.gewaehlt = !!s.gewaehlt; ab.ort = s.ort || ''; } catch { ab.gewaehlt = false; } }
    SE.ABLAGE.basis = ab.gewaehlt ? nativ.url(MA.WHISPER_ORDNER) + '/' : ''; SE.ABLAGE.unter = {}; SE.ABLAGE.groesse = {};
    if (ab.gewaehlt) for (const x of FOLGE) { const p = MA.paket(x);
      try { if ((await MA.vorhanden(nativ, p)) === 'ja') { SE.ABLAGE.unter[x] = p.unter; SE.ABLAGE.groesse[x] = MA.paketGroesse(p); ab.von[x] = await MA.geladenVon(nativ, p); } } catch { /* Ordner nicht lesbar */ } }
    for (const x of FOLGE) { da[x] = await SE.stufeDa(x); platz[x] = da[x] ? await SE.belegt(x) : 0; }
    lesen();
    if (E.weg === 'geraet' && !da[E.stufe]) { const ers = FOLGE.find((x) => da[x]); if (ers) E.stufe = ers; else E.weg = 'system'; sichern(); }
    bereitGeprueft = true;
    weicheSetzen();
  }
  /** Gilt jetzt „Auf dem Gerät“ (für diese Sprache)? Synchron, für die Weiche und das Diktat ohne Netz. */
  function geraet(sprache) {
    if (zwang === 'system' || !K || !bereitGeprueft) return false;
    lesen();
    if (E.weg !== 'geraet' || !da[E.stufe]) return false;
    return K.SE.wegFuer(sprache || 'de', { ...E, weg: 'geraet' }, true) === 'geraet';
  }

  /* ---------- „Modell arbeitet“: drei drehende Punkte mit laufender Zeit, ohne Neuzeichnen ---------- */
  const uhr = new WeakMap();
  function denkt(anker, text) {
    const fest = !anker || anker === document.body || !anker.isConnected;
    const ort = fest ? document.body : anker;
    let d = fest ? document.querySelector('.pa-denkt.fest') : (ort.nextElementSibling && ort.nextElementSibling.classList.contains('pa-denkt') ? ort.nextElementSibling : null);
    if (!text) { if (d) { clearInterval(uhr.get(d)); d.remove(); } return; }
    if (!d) { d = document.createElement('span'); d.className = 'pa-denkt' + (fest ? ' fest' : ''); d.setAttribute('role', 'status');
      d.innerHTML = '<span class="pa-denkt-punkte" aria-hidden="true"><i></i><i></i><i></i></span><span class="pa-denkt-text"></span>';
      if (fest) document.body.append(d); else ort.after(d); }
    const t0 = Date.now(), tx = d.querySelector('.pa-denkt-text');
    clearInterval(uhr.get(d));
    const male = () => { tx.textContent = text + ' ' + Math.floor((Date.now() - t0) / 1000) + ' s'; };
    male(); uhr.set(d, setInterval(male, 1000));
  }
  const PHASE = { hoert: 'Hört zu …', laedt: 'Modell lädt …', erkennt: 'Modell erkennt …' };
  /* Zeitgrenze fürs Erkennen (nicht fürs Laden – der erste Download darf dauern). Für Proben über pa_sr_grenze_ms kürzer. */
  const ERKENNT_GRENZE = () => { try { const n = +localStorage.getItem('pa_sr_grenze_ms'); if (n > 0) return n; } catch { /* Speicher */ } return 120000; };

  /* Aufnahme mit sicherem Ende (22.12.2026, Fund Workflow PDF Pro über HS5): der gepinnte Sprachkern verschluckt einen Stopp, der kommt, bevor das Mikrofon offen ist – es ging danach
     auf und blieb an. Stopp vor dem Öffnen beendet darum sofort (leerer Ton = nichts gehört), und ein Mikrofon, das dann noch aufgeht, geht im selben Augenblick wieder zu.
     Fällt weg, wenn der Sprachkern es selbst kann. */
  function aufnehmenSicher(o = {}) {
    if (window.__aufnahmeAlt) return K.SE.aufnehmen(o);   /* Schalter: Gegenprobe */
    const medien = navigator.mediaDevices; let zu = false, offen = null, leer; const aus = (strom) => strom && strom.getTracks().forEach((t) => t.stop());
    const vorher = new Promise((gut) => { leer = () => gut({ audio: new Float32Array(0), rate: 16000, sek: 0 }); });
    const kern = K.SE.aufnehmen({ ...o, medien: medien && { getUserMedia: async (c) => { const strom = await medien.getUserMedia(c);
      if (zu) { aus(strom); throw new DOMException('beendet', 'AbortError'); } offen = strom; return strom; } } });
    kern.fertig.catch(() => aus(offen));   /* scheitert der Kern nach dem Öffnen (kein Tonweg), ginge das Mikrofon sonst nie zu; nach einem frühen Stopp wartet niemand mehr darauf */
    return { fertig: Promise.race([kern.fertig, vorher]), stopp: () => { zu = true; if (offen) kern.stopp(); else leer(); } };
  }

  /* „Android“ mit sicherem Ende (0.9.64): fragt Android beim ersten Mal noch die Erlaubnis ab, kennt das Plugin den Stopp nicht und hörte danach trotzdem zu. Hier endet es sofort, und
     beginnt das Plugin dann doch, bekommt es den Stopp noch einmal. */
  function androidSicher(sprache, h, mik) {
    const B = window.PBAndroidDiktat; if (window.__aufnahmeAlt) return B.androidHoeren(sprache, h, window, mik);   /* Schalter: Gegenprobe */
    const P = B.androidDiktat(); if (!P) return B.androidHoeren(sprache, h, window, mik);
    let halt = false, begonnen = false, los = false; const ende = (f) => { if (los) return; los = true; h.beiEnde(f); };
    const plugin = { addListener: (...a) => P.addListener(...a), stop: () => P.stop(),
      start: (o) => Promise.resolve(P.start(o)).then((r) => { begonnen = true; if (halt) Promise.resolve(P.stop()).catch(() => {}); return r; }) };
    const lauf = B.androidHoeren(sprache, { beiTeil: (t) => !los && h.beiTeil && h.beiTeil(t), beiText: (t) => !los && h.beiText(t), beiEnde: ende }, { Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { AndroidDiktat: plugin } } }, mik);
    return { stopp: () => { halt = true; lauf.stopp(); if (!begonnen) ende(undefined); } };
  }

  /* ---------- Weiche ---------- */
  let anker = null, laufend = null;
  /* In welcher Sprache gesprochen wird (Klaus 29.12.2026: „Auswahl des Sprachmodells oder der Sprache“). Das Diktat der Klone sagt immer Deutsch; gewählt wird in der Gruppe „Spracherkennung“, je Gerät. */
  const SPRICH = 'pa_sprech_sprache_v1', sprich = () => { try { const w = localStorage.getItem(SPRICH); return SPRACHEN.includes(w) ? w : 'de'; } catch { return 'de'; } };
  class Weiche {
    constructor() {
      this.lang = 'de-DE'; this.interimResults = false; this.continuous = false; this.maxAlternatives = 1;
      this.onstart = this.onend = this.onresult = this.onerror = null; this._w = null; this._i = null; this._aus = false;
      this._android = android(); this._h = null;
      this._geraet = !this._android && geraet(sprich());
      if (!this._geraet && !this._android && Original) this._i = new Original();
      /* „Android“ hört fortlaufend (das Diktat der Familienakte startet nach einem Ende von selbst neu, wie bei Google im Browser). */
      this.oneShot = this._geraet ? true : this._android ? false : !!(this._i && this._i.oneShot);
    }
    _an(i) {
      i.lang = this.lang; i.interimResults = this.interimResults; i.continuous = this.continuous;
      i.onstart = (e) => this.onstart && this.onstart(e); i.onresult = (e) => this.onresult && this.onresult(e);
      i.onerror = (e) => this.onerror && this.onerror(e); i.onend = (e) => this.onend && this.onend(e);
    }
    _original() {
      if (!Original) { if (this.onerror) this.onerror({ error: 'audio-capture' }); if (this.onend) this.onend(); return; }
      if (!this._i) this._i = new Original();
      this._an(this._i); this._i.start();
    }
    start() { if (this.lang === 'de-DE') this.lang = LOCALE[sprich()]; this._aus = false; this._nr = (this._nr || 0) + 1; this._wartet = (this._android && android()) || (this._geraet && geraet(this.lang)); if (this._android && android()) void this._androidLos(); else if (this._geraet && geraet(this.lang)) void this._whisper(); else this._original(); }
    async _androidLos() {
      const nr = this._nr, zu = () => nr !== this._nr;   /* inzwischen gestoppt oder neu gestartet */
      let mik = 0;
      try { mik = await androidMikro(); } catch (f) { if (zu()) return; this._wartet = false; this._mikroWeg(f); return; }
      if (zu()) return; this._wartet = false;
      if (this._aus) { if (this.onend) this.onend(); return; }
      /* Teile kommen als Ergebnisse wie bei der Erkennung des Browsers: fertige Abschnitte isFinal, der laufende Abschnitt nicht – so
         steht schon Gesprochenes im Feld, auch wenn ein zweiter Tipp das Zuhören beendet. Ist die Erkennung hier nicht da, hört das
         System (fail-soft). */
      const fertig = [], erg = (t, f) => Object.assign([{ transcript: t }], { isFinal: f });
      let teil = '';
      const melden = () => { if (!this.onresult) return; const r = fertig.map((t) => erg(t, true)); if (teil) r.push(erg(teil, false)); this.onresult({ resultIndex: 0, results: r }); };
      this._h = androidSicher(this.lang, {
        beiTeil: (t) => { teil = t; melden(); },
        beiText: (t) => { fertig.push(t); teil = ''; melden(); },
        beiEnde: (f) => { this._h = null;
          if (f === 'nicht-da' && !fertig.length && !this._aus && Original) { melde('Android hört hier nicht – ' + SYSTEM + ' hört zu.'); this._android = false; this._original(); return; }
          if (f && f !== 'no-speech' && this.onerror) this.onerror({ error: f === 'nicht-da' ? 'audio-capture' : f });
          if (this.onend) this.onend(); },
      }, mik);
      if (this.onstart) this.onstart({});
    }
    async _whisper() {
      const nr = this._nr, zu = () => nr !== this._nr;
      const { SE, MA } = K, a = anker || (document.activeElement !== document.body ? document.activeElement : null); anker = null;
      if (!(await MA.mikroErlaubnis({ wo: 'diktat', schluessel: WEITER, vorher: SE.freigeben }))) { if (zu()) return; this._wartet = false; if (this.onerror) this.onerror({ error: 'not-allowed' }); if (this.onend) this.onend(); return; }
      if (this._aus || zu()) return;
      /* Gewähltes Mikrofon (P8): in der Android-App leitet AndroidDiktat den Ton für die Dauer der Aufnahme dorthin. */
      const PD = mikroDa() && window.PBAndroidDiktat && window.PBAndroidDiktat.androidDiktat();
      let mik = 0;
      if (PD && PD.mikrofonSetzen) { try { mik = await androidMikro(); } catch (f) { if (zu()) return; this._wartet = false; this._mikroWeg(f); return; }
        if (mik) await Promise.resolve(PD.mikrofonSetzen({ id: mik })).catch(() => { mik = 0; }); }
      const loesen = () => { if (mik) { mik = 0; Promise.resolve(PD.mikrofonLoesen()).catch(() => {}); } };
      if (zu()) { loesen(); return; } this._wartet = false;   /* inzwischen gestoppt: das Mikrofon geht nicht mehr auf */
      /* Klaus 02.12.2026 (Tablet, 0.9.21): „Modell erkennt …“ zählte bis 485 s weiter – die Rechnung des Kerns kehrte nicht zurück.
         Der Kern lässt sich beim Erkennen nicht anhalten; nach ERKENNT_GRENZE löst sich die Hülle von ihm (späte Antworten zählen
         nicht mehr), die Anzeige geht weg, und das System hört zu (fail-soft wie bei einem Fehler). */
      let rueckfall = false, los = false, grenze = null;
      const ende = (zuLang) => { if (los) return; los = true; clearTimeout(grenze); loesen(); this._w = null; if (laufend === this) laufend = null; denkt(a, '');
        if (zuLang && !this._aus) { melde('Auf dem Gerät dauert es zu lange – bitte noch einmal sprechen' + (Original ? ', ' + SYSTEM + ' hört zu.' : '.'));
          if (Original) { this._original(); return; } if (this.onerror) this.onerror({ error: 'geraet' }); }
        else if (rueckfall && !this._aus) { melde('Auf dem Gerät hat es nicht geklappt – ' + SYSTEM + ' hört zu.'); this._original(); return; }
        if (this.onend) this.onend(); };
      const Klasse = SE.geraetErkennung({ stufe: E.stufe, aufnahme: aufnehmenSicher, beiPhase: (p) => { if (los) return; denkt(a, PHASE[p] || '');
        if (p === 'erkennt') { clearTimeout(grenze); grenze = setTimeout(() => { if (this._w) this._w.abort(); ende(true); }, ERKENNT_GRENZE()); } } });
      const w = new Klasse(); this._w = w; laufend = this; w.lang = this.lang;
      w.onstart = (e) => !los && this.onstart && this.onstart(e);
      w.onresult = (e) => !los && this.onresult && this.onresult(e);
      w.onerror = (e) => { if (los) return; if (e && e.error === 'geraet' && Original) { rueckfall = true; return; } if (this.onerror) this.onerror(e); };
      w.onend = () => ende(false);
      w.start();
    }
    /* Gewähltes Mikrofon nicht verbunden: das Diktat endet wie ohne Mikrofon (keine Schleife), die eigene Meldung kommt danach, damit sie
       stehen bleibt (das Diktat zeigt sonst „Kein Mikrofon verfügbar“). */
    _mikroWeg(f) { if (this.onerror) this.onerror({ error: 'audio-capture' }); if (this.onend) this.onend(); setTimeout(() => mikroFehlt(f), 0); }
    /* Stopp, während die Erlaubnis abgefragt oder das Mikrofon gesucht wird: gleich zu Ende, nichts geht mehr auf. */
    _vorbei(fehler) { this._nr++; this._wartet = false; if (fehler && this.onerror) this.onerror({ error: fehler }); if (this.onend) this.onend(); }
    stop() { if (this._wartet && !window.__aufnahmeAlt) this._vorbei('no-speech'); else if (this._h) this._h.stopp(); else if (this._w) this._w.stop(); else if (this._i) this._i.stop(); }
    abort() { this._aus = true; if (this._wartet && !window.__aufnahmeAlt) this._vorbei(''); else if (this._h) this._h.stopp(); else if (this._w) this._w.abort(); else if (this._i && this._i.abort) this._i.abort(); }
  }
  function weicheSetzen() {
    if (window.SpeechRecognition === Weiche) return;
    if (!Original && !geraet('de') && !android()) return;   /* ohne eigene Erkennung erst, wenn Whisper oder „Android“ bereit ist */
    window.SpeechRecognition = Weiche; window.webkitSpeechRecognition = Weiche;
  }
  weicheSetzen();

  /* ---------- Gruppe „Spracherkennung“ (nur Hauptfenster) ---------- */
  const T = { sprache: '', nr: 0, eigen: null, laeuft: '', zeilen: [], offen: false, sitzung: null, aufn: null, andr: null };
  let rumpf = null;
  const sp = () => T.sprache || 'de';
  const muell = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
  const SPRACHEN = ['de', 'en', 'ru', 'pl', 'fr', 'es', 'it', 'pt', 'tr', 'uk'];
  const LOCALE = { de: 'de-DE', en: 'en-US', ru: 'ru-RU', pl: 'pl-PL', fr: 'fr-FR', es: 'es-ES', it: 'it-IT', pt: 'pt-PT', tr: 'tr-TR', uk: 'uk-UA' };

  function stufeZeile(x) {
    const { SE } = K, u = SE.speicherUrteil(x, gb()), jetzt = E.weg === 'geraet' && E.stufe === x;
    const marke = x === 'mittel' ? ' <em class="pa-sr-marke">· empfohlen</em>' : u === 'knapp' || u === 'zu-wenig' ? ` <em class="pa-sr-marke warn">· ${u === 'knapp' ? 'knapp' : 'zu wenig Speicher'}</em>` : '';
    const unter = laedt && laedt.stufe === x ? F('wird geladen: {0} %', Math.round(laedt.anteil * 100))
      : da[x] && SE.ABLAGE.unter[x] ? F('im Ordner · {0} MB', SE.mb(platz[x])) + (ab.von[x] ? ' · ' + F('geladen von {0}', ab.von[x]) : '')
      : da[x] ? F('geladen · belegt {0} MB', SE.mb(platz[x])) : F('{0} · Download {1} MB', MODELL[x], SE.mb(SE.ladeGroesse(x)));
    const knoepfe = laedt && laedt.stufe === x ? '' : da[x]
      ? (jetzt ? '<span class="pa-sr-marke">in Gebrauch</span>' : `<button type="button" class="knopf hell" data-sr="nehmen" data-st="${x}">Nehmen</button>`)
        + `<button type="button" class="rund pa-sr-weg" data-sr="loeschen" data-st="${x}" aria-label="${esc(SE.stufenName(x, 'de'))} löschen" title="Löschen">${muell}</button>`
      : `<button type="button" class="knopf hell" data-sr="laden" data-st="${x}" ${laedt ? 'disabled' : ''}>Herunterladen</button>`;
    return `<div class="pa-sr-zeile" data-sr-stufe="${x}"><span>${esc(SE.stufenName(x, 'de'))}${marke}<small>${esc(unter)}</small></span>${knoepfe}</div>`;
  }
  function ablageTeil() {
    if (!nativ) return '';
    const { MA } = K;
    return `<div class="pa-sr-zeile" data-sr-ablage><span>Ablage<small>${ab.gewaehlt ? esc(F('„{0}“ in „{1}“', MA.WHISPER_ORDNER, ab.ort || '?')) : 'Speicher dieser App'}</small></span>`
      + `<button type="button" class="knopf hell" data-sr="ablage" ${laedt ? 'disabled' : ''}>Ablage wählen</button></div>`
      + (ab.gewaehlt ? `<p class="pa-sr-hin">${esc(F('Das Modell liegt in „{0}“ und bleibt beim Deinstallieren erhalten. Löschen über den Mülleimer oder die Datei-App.', ab.ort || MA.WHISPER_ORDNER))}</p>`
        : '<p class="pa-sr-hin">Lege einen Ordner „KI-Modelle“ an und wähle ihn. Alle Apps wählen denselben.</p>');
  }
  function testfeld() {
    const { SE } = K, satz = T.eigen != null ? T.eigen : SE.probesatz(sp(), T.nr, 'kueche'), geladen = FOLGE.filter((x) => da[x]);
    const karte = (z) => `<div class="pa-sr-karte" data-sr-karte="${z.weg}"><strong>${esc(z.name)}</strong>${z.text != null
      ? `<p dir="auto">${esc(z.text || '—')}</p><div class="pa-sr-zahlen"><span>Dauer: ${(z.ms / 1000).toFixed(1)} s</span><span>Trefferquote: ${Math.round(z.quote * 100)} %</span>${z.kerne ? `<span>Kerne: ${z.kerne}</span>` : ''}${z.platz ? `<span>Platz: ${z.platz} MB</span>` : ''}</div>`
        + (z.weg !== 'system' ? `<button type="button" class="knopf hell" data-sr="test-nehmen" data-st="${z.weg}">${z.weg === 'android' ? 'Diese Erkennung nehmen' : 'Diese Stufe nehmen'}</button>` : '')
      : `<p class="pa-sr-hin">${esc(z.hinweis || '')}</p>`}</div>`;
    const los = T.laeuft === 'whisper-hoert' ? '<button type="button" class="knopf" data-sr="test-fertig">Fertig</button><span>Whisper hört zu …</span>'
      : T.laeuft === 'system' ? `<button type="button" class="knopf" data-sr="test-fertig">Fertig</button><span>${SYSTEM} hört zu …</span>`
      : T.laeuft === 'android-hoert' ? '<button type="button" class="knopf" data-sr="test-fertig">Fertig</button><span>Android hört zu …</span>'
      : T.laeuft ? '<span>Rechnet …</span>'
      : `<button type="button" class="knopf hell" data-sr="test-los" data-weg="system" ${Original ? '' : 'disabled'}>${SYSTEM}</button>${androidDa() ? '<button type="button" class="knopf hell" data-sr="test-los" data-weg="android">Android</button>' : ''}<button type="button" class="knopf hell" data-sr="test-los" data-weg="whisper" ${geladen.length ? '' : 'disabled'}>Whisper</button>`;
    return `<details class="pa-sr-test" data-sr-test ${T.offen ? 'open' : ''}><summary>Testfeld</summary>
      <div class="pa-sr-wahl"><select data-sr="test-sprache" aria-label="Sprache des Satzes">${SPRACHEN.map((c) => `<option value="${c}" ${c === sp() ? 'selected' : ''}>${c.toUpperCase()}</option>`).join('')}</select>
        <button type="button" class="knopf hell" data-sr="satz" data-w="anders">Anderer Satz</button>
        <button type="button" class="knopf hell" data-sr="satz" data-w="eigen" aria-pressed="${T.eigen != null}">Eigener Satz</button></div>
      ${T.eigen != null ? `<textarea rows="2" dir="auto" data-sr-eigen aria-label="Eigener Satz">${esc(T.eigen)}</textarea>` : `<p class="pa-sr-satz" dir="auto">„${esc(satz)}“</p>`}
      <div class="pa-sr-wahl" data-sr-los>${los}</div>
      <div class="pa-sr-karten">${T.zeilen.map(karte).join('')}</div></details>`;
  }
  const HILFE = () => `Welche Erkennung schreibt, was du ins Mikrofon sprichst. ${SYSTEM}: ${SYSTEM === 'Google' ? 'die Erkennung von Google, braucht Netz' : 'die Erkennung des Systems'}.${androidDa() ? ' Android: die Erkennung des Geräts ohne Fenster, wie die Spracheingabe der Tastatur; sie hört, bis du noch einmal tippst, Pausen sind erlaubt.' : ''} Auf dem Gerät: ein Whisper-Modell rechnet hier, ohne Netz; es wird einmal geladen. Mittel ist ein guter Mittelweg, Groß ist genauer und deutlich langsamer. Stille geht nie an das Modell. Fehlt etwas, hört wieder ${SYSTEM}. Testfeld: erst „${SYSTEM}“, dann „Whisper“ – denselben Satz zweimal sprechen, nichts läuft gleichzeitig; ${SYSTEM}: Dauer vom Tipp bis zum Text, Whisper: Rechenzeit.`;
  function zeichne() {
    if (!rumpf || !rumpf.isConnected || !K) return;
    const { SE } = K, f = rumpf.querySelector('[data-sr-eigen]'); if (f) T.eigen = f.value;
    const t = rumpf.querySelector('[data-sr-test]'); if (t) T.offen = t.open;
    const info = rumpf.querySelector('[data-sr-info]'), infoAuf = info ? info.open : false;
    const andr = android(), sys = E.weg !== 'geraet' && !andr;
    rumpf.innerHTML = `<details class="pa-sr-info" data-sr-info ${infoAuf ? 'open' : ''}><summary aria-label="Erklärung">ⓘ</summary><p>${esc(HILFE())}</p></details>
      <div class="pa-sr-wahl" role="radiogroup" aria-label="Spracherkennung">
        <button type="button" class="knopf hell" role="radio" aria-checked="${sys}" data-sr="weg" data-weg="system">${SYSTEM}</button>
        ${androidDa() ? `<button type="button" class="knopf hell" role="radio" aria-checked="${andr}" data-sr="weg" data-weg="android">Android</button>` : ''}
        <button type="button" class="knopf hell" role="radio" aria-checked="${E.weg === 'geraet'}" data-sr="weg" data-weg="geraet" ${irgendeine() ? '' : 'disabled'}>Auf dem Gerät</button></div>
      ${mikroDa() ? '<div class="pa-sr-mikro" id="pb-input-language-settings"></div>' : ''}
      <div class="pa-sr-zeile"><label for="pa-sr-sprich">Ich spreche</label><select class="feld" id="pa-sr-sprich" data-sr="sprich" style="width:auto;min-height:34px">${SPRACHEN.map((x) => `<option value="${x}" ${x === sprich() ? 'selected' : ''}>${new Intl.DisplayNames([x], { type: 'language' }).of(x)}</option>`).join('')}</select></div>
      <div class="pa-sr-zeile" data-sr-geraet><span>Dieses Gerät<small>${esc(SE.urteilText(SE.speicherUrteil(E.stufe, gb()), gb(), 'de'))}</small></span></div>
      ${FOLGE.map(stufeZeile).join('')}${ablageTeil()}${testfeld()}`;
    /* Die Zeile „Mikrofon“ hängt native-microphone.js (Private Brain Pro) selbst ein, sobald es die Liste neu liest. */
    if (window.PBMicrophone && window.PBMicrophone.refresh) void window.PBMicrophone.refresh();
  }

  const testFertig = () => { T.halt = true; if (T.aufn) T.aufn.stopp(); if (T.sitzung) T.sitzung.stop(); if (T.andr) T.andr.stopp(); };
  /* Wird das Fenster geschlossen oder die App verlassen, während das Testfeld zuhört, hört es auf – vorher blieb das Mikrofon an, ohne dass etwas zu sehen war (0.9.64). */
  const testWache = () => setInterval(() => { if (!window.__aufnahmeAlt && (!rumpf || !rumpf.isConnected || document.hidden)) testFertig(); }, 300);
  async function testLos(weg) {
    const { SE, MA } = K; if (T.laeuft) return;
    const f = rumpf.querySelector('[data-sr-eigen]'); if (f) T.eigen = f.value;
    const satz = T.eigen != null ? T.eigen : SE.probesatz(sp(), T.nr, 'kueche');
    if (!satz.trim()) { melde('Bitte zuerst einen Satz eintragen.'); return; }
    const zeile = (w, name, r, extra = {}) => (r.text ? { weg: w, name, text: r.text, ms: r.ms, quote: SE.trefferquote(satz, r.text, sp()).quote, ...extra } : { weg: w, name, hinweis: r.hinweis });
    const setzen = (z) => { T.zeilen = T.zeilen.filter((y) => y.weg !== z.weg).concat(z); };
    if (weg === 'system') {
      /* derselbe Weg wie das Diktat der Suche (Diktat der Familienakte über tresor.js), Whisper ausgeschaltet */
      const D = window.PrivateAkteTresor && window.PrivateAkteTresor.diktat;
      if (!D) { melde('Das Diktat ist noch nicht bereit.'); return; }
      T.laeuft = 'system'; T.offen = true; zwang = 'system'; zeichne();
      const t0 = Date.now(); let text = '', zuletzt = t0, hinweis = '';
      await new Promise((fertig) => {
        let gestartet = false;
        T.sitzung = D.sitzung({ text: (t) => { text = t; zuletzt = Date.now(); },
          zustand: (an) => { if (an) gestartet = true; else if (gestartet || hinweis) fertig(); },
          hinweis: (t, fehler) => { if (t && fehler) { hinweis = t; fertig(); } } });
        T.sitzung.start('', false);
      });
      try { T.sitzung.stop(); } catch { /* schon aus */ }
      T.sitzung = null; zwang = '';
      setzen(zeile('system', SYSTEM, text.trim() ? { text: text.trim(), ms: zuletzt - t0 } : { hinweis: hinweis || F('{0} hat nichts erkannt', SYSTEM) }));
      T.laeuft = ''; zeichne(); return;
    }
    if (weg === 'android') {   /* derselbe Weg wie das Diktat der App: ohne Fenster, bis „Fertig“ */
      T.laeuft = 'android-hoert'; T.halt = false; T.offen = true; zeichne(); const wache = testWache(), t0 = Date.now(), teile = [];
      let mik = 0; try { mik = await androidMikro(); } catch (f) { clearInterval(wache); mikroFehlt(f); T.laeuft = ''; zeichne(); return; }
      const fehler = T.halt && !window.__aufnahmeAlt ? undefined : await   /* „Fertig“, während das Mikrofon gesucht wurde: nie mehr zuhören */ new Promise((fertig) => { T.andr = androidSicher(LOCALE[sp()] || 'de-DE', { beiText: (t) => teile.push(t), beiEnde: fertig }, mik); });
      clearInterval(wache); T.andr = null; const text = teile.join(' ').trim();
      setzen(zeile('android', 'Android', text ? { text, ms: Date.now() - t0 } : { hinweis: fehler ? 'Hat nicht geklappt (' + fehler + ')' : 'Android hat nichts erkannt' }));
      T.laeuft = ''; zeichne(); return;
    }
    const stufen = FOLGE.filter((y) => da[y]); if (!stufen.length) return;
    if (!(await MA.mikroErlaubnis({ wo: 'testfeld', schluessel: WEITER, vorher: SE.freigeben }))) { melde('Ohne Mikrofon-Erlaubnis geht es nicht.'); return; }
    if (!rumpf || !rumpf.isConnected) return;   /* Fenster inzwischen zu */
    T.laeuft = 'whisper-hoert'; T.offen = true; zeichne();
    T.aufn = aufnehmenSicher({ maxSek: 60, stilleEnde: Infinity }); const wache = testWache();   /* hört bis „Fertig“ */
    let ton; try { ton = await T.aufn.fertig; } catch (e) { T.aufn = null; T.laeuft = ''; zeichne(); melde(String((e && e.message) || e)); return; } finally { clearInterval(wache); }
    T.aufn = null; if (!rumpf || !rumpf.isConnected) { T.laeuft = ''; return; } T.laeuft = 'rechnet'; zeichne();
    for (const x of stufen) {
      const n = SE.stufenName(x, 'de'), wo = () => rumpf.querySelector('[data-sr-los] span') || rumpf.querySelector('[data-sr-los]');
      try {
        if (SE.geladeneStufe() !== x) { denkt(wo(), F('{0}: Modell lädt …', n)); await SE.stufeLaden(x); }
        denkt(wo(), F('{0}: Modell erkennt …', n));
        const r = await SE.erkenne(ton.audio, { stufe: x, sprache: sp() }), rs = SE.rechenStand();
        setzen(r.stille ? { weg: x, name: n, hinweis: 'Nur Ruhe gehört, nichts erkannt' } : zeile(x, n, r, { kerne: rs.kerne, platz: SE.mb(platz[x] || 0) }));
      } catch (e) { setzen({ weg: x, name: n, hinweis: 'Fehler beim Rechnen: ' + String((e && e.message) || e).slice(0, 80) }); }
      denkt(wo(), '');
    }
    T.laeuft = ''; zeichne();
  }

  async function ablageWaehlen() {
    const { SE, MA } = K;
    let r; try { r = await nativ.wahl(); } catch (f) { const m = String((f && f.message) || f); if (!/abgebrochen|cancel/i.test(m)) melde(m); return; }
    ab.gewaehlt = true; ab.ort = r.ort || '';
    try { await MA.eintragen(nativ, MA.WHISPER_ORDNER, APP); await MA.eintragen(nativ, MA.BEDEUTUNG_ORDNER, APP); } catch { melde('In den Ordner lässt sich nicht schreiben.'); return; }
    let c = null; try { c = await caches.open('transformers-cache'); } catch { /* ohne Vorrat */ }
    let um = 0;
    for (const x of FOLGE) {
      const n = SE.stufenName(x, 'de'); laedt = { stufe: x, anteil: 0 }; zeichne();
      try { const e = await MA.umziehen(nativ, MA.paket(x), { app: APP, cache: c, fortschritt: (a) => { laedt.anteil = a; const el = rumpf && rumpf.querySelector(`[data-sr-stufe="${x}"] small`); if (el) el.textContent = F('{0} zieht um: {1} %', n, Math.round(a * 100)); } });
        if (e === 'umgezogen' || e === 'vorhanden') um++; }
      catch (f) { melde(f && f.name === 'PinFehler' ? 'Die Datei im App-Speicher stimmt nicht mit der Prüfsumme überein; sie bleibt dort.' : 'Umzug hat nicht geklappt.'); }
    }
    laedt = null; SE.freigeben(); await stand(); zeichne();
    melde(um ? F('Ablage gewählt. {0} Modell(e) liegen jetzt dort.', um) : 'Ablage gewählt. Was du ab jetzt herunterlädst, kommt in den Ordner.');
  }
  async function stufeLaden(x) {
    const { SE, MA } = K; if (laedt) return;
    const u = SE.speicherUrteil(x, gb());
    if (!confirm(F('{0} laden? {1} MB von Hugging Face. Danach geht die Erkennung ohne Netz.', SE.stufenName(x, 'de'), SE.mb(SE.ladeGroesse(x))) + (u === 'zu-wenig' ? ' Achtung: für dieses Gerät eigentlich zu wenig Speicher.' : ''))) return;
    laedt = { stufe: x, anteil: 0 }; zeichne();
    const fort = (a) => { laedt.anteil = a; const el = rumpf && rumpf.querySelector(`[data-sr-stufe="${x}"] small`); if (el) el.textContent = F('wird geladen: {0} %', Math.round(a * 100)); };
    try {
      if (ab.gewaehlt) { const p = MA.paket(x);   /* erst im gemeinsamen Ordner nachsehen (Prüfsumme), dann laden */
        const e = await MA.holen(nativ, p, { app: APP, fortschritt: fort, quelle: (d) => fetch(MA.hfUrl(p, d)) });
        melde(e === 'vorhanden' ? F('{0} lag schon im Ordner und ist übernommen.', SE.stufenName(x, 'de')) : F('{0} ist geladen und geprüft.', SE.stufenName(x, 'de')));
      } else {
        await SE.stufeLaden(x, { fortschritt: fort });
        try { await navigator.storage.persist(); } catch { /* darf nein sagen */ }
        melde(F('{0} ist geladen und geprüft.', SE.stufenName(x, 'de')));
      }
      if (E.weg !== 'geraet') E.stufe = x; sichern();
    } catch (f) { melde(f && f.name === 'PinFehler' ? 'Die geladene Datei stimmt nicht mit der Prüfsumme überein und wurde gelöscht.' : F('Laden hat nicht geklappt. {0} hört weiter.', SYSTEM)); }
    finally { laedt = null; await stand(); zeichne(); }
  }
  async function stufeLoeschen(x) {
    const { SE, MA } = K;
    if (SE.ABLAGE.unter[x]) { const andere = await MA.andereApps(nativ, MA.WHISPER_ORDNER, APP).catch(() => []);
      if (!confirm(andere.length ? F('Wird auch von {0} benutzt. Trotzdem löschen?', andere.join(', ')) : F('{0} löschen? Gibt {1} MB frei.', SE.stufenName(x, 'de'), SE.mb(platz[x])))) return;
      if (SE.geladeneStufe() === x) SE.freigeben(); await MA.entfernen(nativ, MA.paket(x), APP); }
    else { if (!confirm(F('{0} löschen? Gibt {1} MB frei.', SE.stufenName(x, 'de'), SE.mb(platz[x])))) return; await SE.stufeLoeschen(x); }
    await stand(); zeichne();
  }
  function wegSetzen(weg, stufe) {
    lesen();
    if (weg === 'geraet') { if (!irgendeine()) return; E.weg = 'geraet'; if (stufe) E.stufe = stufe; if (!da[E.stufe]) E.stufe = FOLGE.find((x) => da[x]); }
    else E.weg = weg === 'android' && androidDa() ? 'android' : 'system';
    sichern(); weicheSetzen(); zeichne();
  }
  function klick(ev) {
    const b = ev.target.closest('[data-sr]'); if (!b || b.disabled || b.tagName === 'SELECT') return;
    const w = b.dataset.sr, x = b.dataset.st;
    if (w === 'weg') wegSetzen(b.dataset.weg);
    else if (w === 'test-nehmen' && x === 'android') { wegSetzen('android'); melde('Spracherkennung: Android'); }
    else if (w === 'nehmen' || w === 'test-nehmen') { wegSetzen('geraet', x); melde(F('Spracherkennung: {0} auf dem Gerät', K.SE.stufenName(x, 'de'))); }
    else if (w === 'laden') void stufeLaden(x);
    else if (w === 'loeschen') void stufeLoeschen(x);
    else if (w === 'ablage') { if (nativ && !laedt) void ablageWaehlen(); }
    else if (w === 'satz') { const f = rumpf.querySelector('[data-sr-eigen]'); if (f) T.eigen = f.value;
      if (b.dataset.w === 'anders') { T.eigen = null; T.nr++; } else T.eigen = T.eigen == null ? '' : null;
      T.zeilen = []; T.offen = true; zeichne(); const e = rumpf.querySelector('[data-sr-eigen]'); if (e) e.focus(); }
    else if (w === 'test-los') void testLos(b.dataset.weg);
    else if (w === 'test-fertig') testFertig();
  }
  function wechsel(ev) { if (ev.target.matches('[data-sr="sprich"]')) { try { localStorage.setItem(SPRICH, ev.target.value); } catch { /* gilt dann nur bis zum Neuladen nicht */ } T.sprache = ev.target.value; zeichne(); return; } if (ev.target.matches('[data-sr="test-sprache"]')) { T.sprache = ev.target.value; T.nr = 0; T.zeilen = []; T.offen = true; zeichne(); } }

  /** Zeichnet die Gruppe in ein Element (app.js: ⋯ › Spracherkennung). */
  async function zeichneIn(el) {
    rumpf = el; el.classList.add('pa-sr'); el.innerHTML = '<p class="pa-sr-hin">Wird geladen …</p>';
    el.addEventListener('click', klick); el.addEventListener('change', wechsel);
    try { await stand(); } catch (f) { el.innerHTML = `<p class="pa-sr-hin">Die Erkennung auf dem Gerät ist hier nicht verfügbar (${esc((f && f.message) || f)}).</p>`; return; }
    zeichne();
  }

  window.PASprache = Object.freeze({
    geraet, denkt, zeichneIn, isolationAus, sprich,
    /** Anzeige „Modell lädt / erkennt“ an diesem Element (das angetippte Mikrofon). */
    anker: (el) => { anker = el || null; },
    /** Hört Whisper gerade zu? Dann beendet stopp() nur das Zuhören, das Ergebnis kommt noch. */
    hoert: () => !!(laufend && laufend._w),
    /** Hört gerade „Android“ (ohne Fenster)? */
    android,
    stopp: () => { if (laufend) { laufend.stop(); return true; } return false; },
    stand: () => ({ ...E, da: { ...da } }),
    /** „Android · Bluetooth: …“ – Weg und (in der Android-App) gewähltes Mikrofon, für die Zeile im Co-Piloten. */
    beschreibung,
  });

  /* ---------- Start ---------- */
  /* COOP/COEP würde die Tools im Rahmen sperren (benannte Grenze: ein Kern). Private Brain im Rahmen schaltet es bei „Auf dem Gerät“
     ein; die Hülle nimmt es beim Start, beim Schließen eines Rahmens und beim Verlassen wieder zurück (MainActivity der Akte ebenso). */
  if (OBEN) { isolationAus(); addEventListener('pagehide', isolationAus); }
  const anwerfen = () => laden().then(async () => {
    await stand().catch(() => {});
    if (!OBEN) return;
    K.SE.freigebenImHintergrund(document);
    const w = K.MA.weiterNachStart({ schluessel: WEITER });
    if (w && w.wo === 'testfeld') { T.offen = true; setTimeout(() => { try { if (typeof A !== 'undefined' && A.sprache) A.sprache(); } catch { /* ohne Menü */ } }, 0); }
  }).catch((f) => console.warn('Spracherkennung auf dem Gerät nicht verfügbar:', (f && f.message) || f));
  /* Den Kern nur laden, wenn er gebraucht wird: Wahl „Auf dem Gerät“ oder ein „Weiter“ nach der Erlaubnis. */
  let weiter = false; try { weiter = !!localStorage.getItem(WEITER); } catch { /* privat */ }
  if (E.weg === 'geraet' || weiter) anwerfen();
})();
