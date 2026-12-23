// Schalter für die PDF-Proben (Baustein pro-pdf-rein.js ab Fassung 7 hat keine eigenen mehr). Als addInitScript in jedem Fenster:
//   __rein('aus')   speichern wie vor 0.9.60, Entferntes bleibt in der Datei     __rein('alt')  dazu prüft auch niemand beim Hinausgeben
//   __rein('wirft') Aufräumen scheitert: gespeichert wird trotzdem, der Baustein meldet „rest“     __rein(null) wieder wie ausgeliefert
exports.schalter = () => { window.__rein = art => { const P = window.PDFLib.PDFDocument.prototype, R = window.WFPPdfRein, m = window.__reinMerk ||= { save:P.save, bytes:R.bytes }, kern = m.save.__kern || m.save;
  R.bytes = art === 'alt' ? async b => ({ bytes:b, geaendert:false, grund:'', verdacht:false }) : m.bytes; if (!art) { P.save = m.save; return; }
  const f = async function(){ if (art === 'wirft' && R.melden) R.melden('rest', { fehler:new Error('gestellt') }); return kern.apply(this, arguments); }; f.__wfpRein = 99; f.__kern = kern; P.save = f; }; };
// Baustein, der nichts tut (Stand 0.9.59) bzw. nur beim Hinausgeben nichts tut
exports.STUMM = "window.WFPPdfRein = { FASSUNG:99, melden:null, beiFehler:null, speichernUmhuellen:() => true, istSauber:() => true, grundVon:() => '', bytes:async b => ({ bytes:b, geaendert:false, grund:'', verdacht:false }) };";
exports.NUR_SPEICHERN = "\nWFPPdfRein.bytes = async b => ({ bytes:b, geaendert:false, grund:'', verdacht:false });";
