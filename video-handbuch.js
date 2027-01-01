/* Video-Handbuch der Privaten Akte (0.9.89, Klaus 01.01.2027: das Erklärvideo in der Hilfe, oben eine kleine Kamera zur offenen Seite).
   Anschluss des gemeinsamen Bausteins vendor/video/pro-video-handbuch.js (aus Workflow PDF Pro, nie hier ändern). Ins Netz geht es erst nach einem Tipp.
   Fest stehen hier nur die Kennungen der Kapitel (HS-VIDEO 2, nie umbenennen), Titel und Zeiten kommen von der Videoseite. */
(() => {
  'use strict';
  const B = window.FPVideoHandbuch; if (!B) return;
  const android = () => { try { return window.Capacitor?.getPlatform?.() === 'android'; } catch { return false; } };
  const START = ['ein-ort', 'ueberblick', 'ablegen', 'finden'];
  /* Kapitel der Seite unter dem Kopf; was den Kopf verdeckt (Fenster, Rahmen, Dokument, Co-Pilot), trägt die Kamera selbst */
  const seite = () => s.frage ? ['finden'] : s.ansicht === 'akten' ? ['akten'] : s.ansicht === 'eingang' ? ['ablegen'] : s.ansicht === 'baum' ? ['ueberblick', 'ein-ort'] : START;
  const V = B.einrichten({ video:'private-akte-erklaervideo', ansicht:seite });
  const fenster = () => { const f = document.getElementById('fensterort'); return s.offen === 'geld' ? ['portemonnaie'] : f.querySelector('[data-sich-karte]') ? ['sicher'] : f.querySelector('[data-a="echt-neu"],form[data-form=echt],form[data-form=ordner]') ? ['ablegen'] : []; };
  const im = () => rahmen.was === 'kalender' ? ['kalender'] : rahmen.was === 'brain' && android() ? ['postfach'] : [];
  /* je Ort: Kopf, vor welchem Knopf die Kamera steht, ihre Kapitel. Die Köpfe zeichnen sich oft neu, #rahmenort wird beim Schließen ausgetauscht: darum jedes Mal nachsehen.
     ⛔ Nur einsetzen, wenn sie dort nicht schon richtig steht: sonst löst das Einsetzen den Beobachter aus und die App steht still. */
  const ORTE = [['#kopfknoepfe', ':scope > :not([data-fpv-kamera])', seite], ['#fensterort .fenster > .fkopf', ':scope > .rund', fenster], ['#rahmenort .rahmenfenster > .fkopf', ':scope > [data-a="glocke"],:scope > .knopf', im],
    ['#dok .dok-kopf', ':scope > .dok-zoom', () => ['lesen']], ['#cp-kopf', ':scope > .cp-r', () => ['co-pilot']]].map(([kopf, vor, kapitel]) => ({ kopf, vor, k:V.kameraFuer(kapitel) }));
  const setzen = () => { for (const { kopf, vor, k } of ORTE) { const z = document.querySelector(kopf); if (!z || !z.firstElementChild) continue; const v = z.querySelector(vor); if (k.parentElement !== z || (v && k.nextElementSibling !== v)) z.insertBefore(k, v); } V.zeigen(); };
  setzen(); new MutationObserver(setzen).observe(document.body, { childList:true, subtree:true });
  window.PAVideo = { V, get offen(){ return V.offen; }, zu:() => V.zu(), liste:ort => V.liste(ort, () => zu()) };
})();
