/* Private Akte: „weg ist weg“ in den Fenstern der Klone (0.9.60). pdf-lib schreibt beim Speichern auch, was niemand mehr benutzt – Text und Bilder
   entfernter Seiten, ausradierte Notizen. Der Baustein vendor/dokument/pro-pdf-rein.js (Workflow PDF Pro, byte-gleich mit Pin) lässt das weg; er muss
   um PDFDocument.save gelegt werden, sobald pdf-lib da ist. Die Klone laden pdf-lib selbst, teils erst bei Bedarf, und bleiben byte-gleich:
   darum nimmt diese Weiche window.PDFLib entgegen und legt den Baustein beim ersten Zugriff darum. pdf-lib setzt zuerst ein leeres Objekt und
   füllt es danach – deshalb beim Lesen, nicht beim Setzen; bis dahin bleibt window.PDFLib leer (der Datei-Organizer fragt danach).
   Nach dem Baustein und vor pdf-lib laden. Scheitert das Aufräumen, wird trotzdem gespeichert und die Akte warnt („pa-pdf-rest“, app.js). */
(() => {
  'use strict';
  const rein = window.WFPPdfRein; if (!rein) { console.error('Private Akte: pro-pdf-rein.js fehlt'); return; }
  let lib = window.PDFLib;
  Object.defineProperty(window, 'PDFLib', { configurable:true, enumerable:true, set(x){ lib = x; }, get(){ if (lib && lib.PDFDocument) rein.speichernUmhuellen(lib); return lib; } });
  rein.beiFehler = e => { console.error('PDF aufräumen', e); try { if (window.parent !== window) window.parent.postMessage({ typ:'pa-pdf-rest' }, location.origin); } catch { /* fremdes Fenster */ } };
})();
