/* rahmen/organizer-bruecke.js — Klebstoff der Privaten Akte im Klon des Datei-Organizers (Klaus 17.11.2026).
   Der Klon unter klone/datei-organizer/ ist byte-gleich; diese Datei steht in rahmen/organizer.html (tools/rahmen-bauen.mjs) als
   ERSTES Skript, vor jedem Skript des Organizers. Klassisches Skript, kein Modul. Vorbild: fa-wfpdf-bruecke.js der Familienakte.
   1. Eigener Speicher: die Private Akte liegt unter demselben Ursprung wie die Web-App „Datei-Organizer Basic“. Ohne Umleitung
      teilten sich beide die Datenbank „DateiOrganizer1“ und die Merker „do-…“, „do_…“, „datei-organizer-…“.
      Hier: Datenbank → „PrivateAkteOrganizer1“ (Pseudonymisierer → „PrivateAkte…“), Merker → „pa_…“.
   2. Kein eigener Service Worker, und nur eigene Vorräte („pa-organizer-…“) sind sichtbar.
   3. Übergabe: window.DO_RAHMEN (Stelle im Organizer: src/rahmen.ts) gibt Index und Originale als Nachricht an die Akte. */
(function () {
  "use strict";
  // Die Akte rückt den Rahmen selbst von den Android-Leisten weg (app.css .rahmenfenster); damit setzt der Klon seine Ränder (--sicher-*) auf 0 (Absprache HS-WPP 22.12.2026)
  document.documentElement.dataset.sicher = "aussen";
  var W = window, eingebettet = W.parent !== W;
  // Adresse auf den Ordner des Klons umstellen (ohne neu zu laden): der Klon sucht seine Dateien neben seiner Adresse. „~rahmen“
  // gibt es dort nicht – ein Neuladen landet also nie auf der ungepatchten Startseite des Klons; die Akte lädt dann den Rahmen neu.
  try { if (/\/rahmen\//.test(location.pathname)) history.replaceState(null, "", location.pathname.replace(/\/rahmen\/(.*?)(index\.html)?$/, "/klone/$1~rahmen") + location.search + location.hash); } catch (e) { /* dann fehlen dem Klon Dateien */ }
  try {
    var SP = W.Storage && W.Storage.prototype;
    var um = function (k) { k = String(k); return /^(do-|do_|datei-organizer-)/.test(k) ? "pa_" + k : k; };
    ["getItem", "removeItem"].forEach(function (n) { var o = SP[n]; SP[n] = function (k) { return o.call(this, um(k)); }; });
    var set = SP.setItem; SP.setItem = function (k, v) { return set.call(this, um(k), v); };
  } catch (e) { /* ohne diese Fähigkeit läuft der Klon wie vorher */ }
  try {
    var IF = W.IDBFactory && W.IDBFactory.prototype;
    var dbUm = function (n) { return n === "DateiOrganizer1" ? "PrivateAkteOrganizer1" : /^(Datei|Pseudo)/.test(String(n)) ? "PrivateAkte" + n : n; };
    var open = IF.open; IF.open = function (n, v) { return arguments.length > 1 ? open.call(this, dbUm(n), v) : open.call(this, dbUm(n)); };
    var del = IF.deleteDatabase; IF.deleteDatabase = function (n) { return del.call(this, dbUm(n)); };
  } catch (e) { /* still */ }
  try {
    var CS = W.CacheStorage && W.CacheStorage.prototype;
    var vUm = function (n) { n = String(n); return n.indexOf("datei-organizer-") === 0 ? "pa-organizer-" + n.slice(16) : n; };
    var keys = CS.keys; CS.keys = function () { return keys.call(this).then(function (l) { return l.filter(function (n) { return n.indexOf("pa-organizer-") === 0; }); }); };
    ["open", "delete", "has"].forEach(function (n) { var o = CS[n]; CS[n] = function (x) { return o.call(this, vUm(x)); }; });
  } catch (e) { /* still */ }
  try {
    var SWC = W.ServiceWorkerContainer && W.ServiceWorkerContainer.prototype;
    if (SWC) {
      SWC.register = function () { return Promise.reject(new Error("Im Klon der Privaten Akte kein eigener Service Worker.")); };
      SWC.getRegistrations = function () { return Promise.resolve([]); };
      SWC.getRegistration = function () { return Promise.resolve(undefined); };
    }
  } catch (e) { /* still */ }
  // 0.9.58: die Akte ruft das beim Schließen des Rahmens. Eingabe abschließen (blur → change), den Klon sichern lassen wie beim Verlassen der
  // Seite, dann warten, bis alles Angefangene in der Datenbank steht: ein Schreibvorgang über alle Fächer kommt erst dran, wenn die davor fertig sind.
  W.paFertig = async function () {
    try { var akt = document.activeElement; if (akt && akt.blur) akt.blur(); } catch (e) { /* still */ }
    try { W.dispatchEvent(new Event("pagehide")); } catch (e) { /* still */ }
    await new Promise(function (r) { setTimeout(r, 50); });
    await new Promise(function (ja) {
      var auf = W.indexedDB.open("DateiOrganizer1"); auf.onerror = ja;
      auf.onupgradeneeded = function () { auf.transaction.abort(); }; // gab es noch nicht: nichts anlegen
      auf.onsuccess = function () { var db = auf.result, n = Array.from(db.objectStoreNames); if (!n.length) { db.close(); return ja(); } var t = db.transaction(n, "readwrite"); t.oncomplete = t.onabort = t.onerror = function () { db.close(); ja(); }; };
    });
  };
  var html = document.documentElement;
  html.setAttribute("data-pa-eingebettet", eingebettet ? "1" : "0");
  // Farbe des Tools aus der Akte (Farbpalette): ?a=…&b=… setzt die zwei Töne für rahmen/organizer-thema.css.
  try { var q = new URLSearchParams(location.search); ["a", "b"].forEach(function (n) { var w = q.get(n); if (w && /^#[0-9a-f]{6}$/i.test(w)) html.style.setProperty("--pa-" + n, w); }); } catch (e) { /* Farben ab Werk */ }
  function melde(d) { try { W.parent.postMessage(d, location.origin); } catch (e) { /* still */ } }
  if (eingebettet) {
    var offen = new Map();
    W.addEventListener("message", function (e) {
      if (e.origin !== location.origin || e.source !== W.parent) return;
      var d = e.data || {}, p = offen.get(d.id);
      if (d.typ === "pa-organizer-wartet" && p) { clearTimeout(p.timer); return; } // 0.9.68: die Akte hat das Paket und antwortet nach dem Ablegen
      if (d.typ !== "pa-organizer-angenommen" || !p) return;
      offen.delete(d.id); clearTimeout(p.timer); p.fertig({ ok: d.ok === true, text: typeof d.text === "string" ? d.text : undefined, je: Array.isArray(d.je) ? d.je : undefined });
    });
    W.DO_RAHMEN = {
      name: "Private Akte",
      uebergeben: function (paket) {
        var id = (W.crypto && W.crypto.randomUUID) ? W.crypto.randomUUID() : String(Date.now()) + Math.random();
        return new Promise(function (fertig) {
          var timer = setTimeout(function () { offen.delete(id); fertig({ ok: false, text: "Die Private Akte hat nicht geantwortet. Bitte noch einmal versuchen." }); }, 120000);
          offen.set(id, { fertig: fertig, timer: timer });
          // Runde 2.28.125: paket.ziel = "familienakte" → über den Pro-Tresor an die Familienakte; 0.9.57: „private-brain“ → an Private Brain Pro;
          //    fehlt es, gilt die Private Akte
          melde({ typ: "pa-organizer-uebergabe", id: id, ordner: paket.ordner, index: paket.index, dateien: paket.dateien, fehlen: paket.fehlen, ziel: paket.ziel === "familienakte" || paket.ziel === "private-brain" ? paket.ziel : undefined });
        });
      }
    };
    // 4. Haken der Akte (Runde 2.28.123, wie fa-organizer-bruecke.js der Familienakte; Seite der Hülle: window.PrivateAkteRahmen in app.js).
    //    Fehlt ein Haken, nimmt der Organizer seinen eigenen Weg (Kopier-Weg, eigene Maske) – ungeprüft geht nichts hinaus.
    //    Die Schalter __…Alt in der Hülle gibt es nur für die Gegenproben (alter Stand ohne Haken).
    var akte = function () { try { return W.parent.PrivateAkteRahmen || null; } catch (e) { return null; } };
    var alt = function (n) { try { return !!W.parent[n]; } catch (e) { return false; } };
    // Leck-Prüfung vor dem Senden: {leck, grund, kennung, kennungen} (FA #416) – nie der Fund selbst; leeres Profil = Leck („Profil leer – nicht geprüft“).
    if (akte() && akte().fremdFragt === true) W.DO_RAHMEN.fremdFragt = true; // 0.9.64, wie Familienakte 2.28.139
    if (!alt("__leckPruefenHakenAlt") && akte() && typeof akte().leckPruefen === "function") W.DO_RAHMEN.leckPruefen = function (text) {
      return Promise.resolve(akte().leckPruefen(String(text || ""))).then(function (r) {
        return { leck: !(r && r.leck === false), grund: String((r && r.grund) || ""), kennung: r && r.kennung ? String(r.kennung) : undefined, kennungen: r && Array.isArray(r.kennungen) ? r.kennungen.map(String) : [] };
      }, function () { return { leck: true, grund: "Die Prüfung der Akte lief nicht – nichts gesendet.", kennungen: [] }; });
    };
    // „Direkt mit Claude“ (Vertrag wie StapelKi.direkt): nur pseudonymisierter Text hinein; die Akte prüft vor dem Senden selbst noch einmal.
    //    Der Abbruch kommt aus dem Rahmen; die Akte bekommt ein Signal ihres eigenen Fensters (fetch nimmt kein fremdes Signal).
    if (!alt("__kiDirektAlt") && akte() && typeof akte().kiDirekt === "function") W.DO_RAHMEN.kiDirekt = function () {
      return akte().kiDirekt().then(function (weg) {
        if (!weg || typeof weg.fragen !== "function") return weg;
        return { fragen: function (auftrag, signal) {
          var c = new W.parent.AbortController();
          if (signal) { if (signal.aborted) c.abort(); else signal.addEventListener("abort", function () { c.abort(); }, { once: true }); }
          return weg.fragen(String(auftrag), c.signal);
        } };
      });
    };
    // „Person = du“: Name und Teile des Handy-Besitzers; die Anschrift nur als Abgleich ja/nein (bleibt in der Akte).
    if (!alt("__ichAlt") && akte() && typeof akte().ich === "function") {
      W.DO_RAHMEN.ich = function () { var r = akte().ich(); return r ? { name: String(r.name), teile: r.teile.map(String) } : null; };
      W.DO_RAHMEN.ichImText = function (text) { var r = akte().ichImText(String(text || "")); return { name: !!r.name, anschrift: !!r.anschrift }; };
      // FA 2.28.128 (wie fa-organizer-bruecke.js): Person für alle Personen der Akte – nur Kennung, Name, Trefferarten, sicher
      if (!alt("__personImTextAlt") && typeof akte().personImText === "function") W.DO_RAHMEN.personImText = function (text) { var r = akte().personImText(String(text || "")); return r ? { id: String(r.id), name: String(r.name), treffer: (r.treffer || []).map(String), sicher: !!r.sicher } : null; };
      // FA 2.28.128: Haushalt = alle Personen der Akte, nur Kennung, Vorname, Nachname, Anrede (keine Anschrift, keine Nummern)
      if (!alt("__haushaltAlt") && typeof akte().haushalt === "function") W.DO_RAHMEN.haushalt = function () { var h = akte().haushalt(); return h ? { name: String(h.name), personen: h.personen.map(function (p) { return { id: String(p.id), vorname: String(p.vorname), name: String(p.name), anrede: String(p.anrede || "") }; }) } : null; };
      // FA 2.28.131 (#443): Prüfwert der Personen; ändern sie sich in der Akte, meldet die Brücke „do-rahmen-personen“ – der Organizer ordnet neu ein
      if (typeof akte().personenStand === "function") {
        W.DO_RAHMEN.personenStand = function () { try { return String(akte().personenStand() || ""); } catch (e) { return ""; } };
        try { W.parent.addEventListener("privateakte:personen-geaendert", function () { W.dispatchEvent(new Event("do-rahmen-personen")); }); } catch (e) { /* ohne Hülle */ }
      }
    }
    // Wahl „Gesundheit verdeckt / frei“ des ✦; im Zweifel „verdeckt“ (wie ohne Haken).
    if (!alt("__gesundheitZurKiAlt") && akte() && typeof akte().gesundheitZurKi === "function") W.DO_RAHMEN.gesundheitZurKi = function () { try { return akte().gesundheitZurKi() === "frei" ? "frei" : "verdeckt"; } catch (e) { return "verdeckt"; } };
    // Ziele (Runde 2.28.125, Spiegelbild zu fa-organizer-bruecke.js / FA #423): „Familienakte“ geht über den gemeinsamen Pro-Tresor ins Fach
    //    eingang-familienakte; zielBereit(id) → Promise<{ ok, grund? }> sagt vor dem Übergeben, ob das gerade geht (Tresor offen).
    if (!alt("__zieleAlt") && akte() && Array.isArray(akte().ziele) && typeof akte().zielBereit === "function") {
      W.DO_RAHMEN.ziele = akte().ziele.map(function (z) { return { id: String(z.id), name: String(z.name || z.id), art: z.art === "app" ? "app" : "akte", ueber: z.ueber ? String(z.ueber) : undefined }; });
      W.DO_RAHMEN.zielBereit = function (id) { return Promise.resolve(akte().zielBereit(String(id))).then(function (r) { return { ok: !!(r && r.ok), grund: r && r.grund ? String(r.grund) : undefined }; }, function () { return { ok: false, grund: "Die Akte konnte das Ziel nicht prüfen." }; }); };
    }
    // „PDF mit Text“ (Runde 2.28.124, wie fa-organizer-bruecke.js): vorhandene Textschicht nutzen (true) / immer selbst lesen (false) – dieselbe
    //    Wahl wie „Stapel prüfen“ der Akte (familienakte-stapel-text-nutzen-v1 im Speicher der Akte). Änderungen beider Seiten kommen im Rahmen
    //    als Ereignis „do-rahmen-text-nutzen“ (detail true/false) an; hoeren(f) meldet sie mit Abmelden (DO #183).
    if (!alt("__textNutzenAlt") && akte() && akte().textNutzen && typeof akte().textNutzen.lesen === "function" && typeof akte().textNutzen.waehlen === "function") {
      W.DO_RAHMEN.textNutzen = {
        lesen: function () { try { return akte().textNutzen.lesen() !== false; } catch (e) { return true; } },
        waehlen: function (an) { akte().textNutzen.waehlen(an === true); },
        hoeren: function (f) {
          if (typeof f !== "function") return function () { /* nichts angemeldet */ };
          var h = function (e) { try { f(e.detail !== false); } catch (x) { /* Fehler des Zuhörers bleiben bei ihm */ } };
          W.addEventListener("do-rahmen-text-nutzen", h);
          return function () { W.removeEventListener("do-rahmen-text-nutzen", h); };
        },
      };
      if (typeof akte().textNutzen.hoeren === "function") {
        try { akte().textNutzen.hoeren(function (an) { try { W.dispatchEvent(new CustomEvent("do-rahmen-text-nutzen", { detail: an !== false })); } catch (e) { /* alter Browser */ } }); } catch (e) { /* ohne Ereignis */ }
      }
    }
    W.addEventListener("load", function () { melde({ typ: "pa-organizer-bereit" }); });
  }
})();
