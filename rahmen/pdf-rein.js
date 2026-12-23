/* Private Akte: „weg ist weg“ in den Fenstern der Klone. Der Baustein vendor/dokument/pro-pdf-rein.js (Workflow PDF Pro, byte-gleich mit Pin) hängt sich ab
   Fassung 7 selbst um pdf-lib, sobald der Klon es lädt; hier kommt nur dazu, dass die Akte es erfährt, wenn beim Speichern etwas zurückbleibt
   („pa-pdf-rest“, app.js). Nach dem Baustein und vor pdf-lib laden. */
(() => {
  'use strict';
  let rein = window.WFPPdfRein; if (!rein) { console.error('Private Akte: pro-pdf-rein.js fehlt'); return; }
  const melden = (grund, info) => { console.error('PDF aufräumen:', grund, info && info.fehler); try { if (window.parent !== window) window.parent.postMessage({ typ:'pa-pdf-rest', grund }, location.origin); } catch { /* fremdes Fenster */ } };
  rein.melden = melden;
  /* Bringt ein Klon eine neuere Fassung mit, tritt sie an die Stelle dieser – die Akte erfährt es weiter. */
  Object.defineProperty(window, 'WFPPdfRein', { configurable:true, enumerable:true, get:() => rein, set:neu => { rein = neu; if (neu && !neu.melden) try { neu.melden = melden; } catch { /* eingefroren */ } } });
})();
