/* Private Akte: „weg ist weg“ in den Fenstern der Klone. Der Baustein vendor/dokument/pro-pdf-rein.js (Workflow PDF Pro, byte-gleich mit Pin) hängt sich ab
   Fassung 7 selbst um pdf-lib, sobald der Klon es lädt; hier kommt nur dazu, dass die Akte es erfährt, wenn beim Speichern etwas zurückbleibt
   („pa-pdf-rest“, app.js). Nach dem Baustein und vor pdf-lib laden. */
(() => {
  'use strict';
  const rein = window.WFPPdfRein; if (!rein) { console.error('Private Akte: pro-pdf-rein.js fehlt'); return; }
  rein.melden = (grund, info) => { console.error('PDF aufräumen:', grund, info && info.fehler); try { if (window.parent !== window) window.parent.postMessage({ typ:'pa-pdf-rest', grund }, location.origin); } catch { /* fremdes Fenster */ } };
})();
