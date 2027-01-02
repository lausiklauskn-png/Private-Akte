/* Video-Handbuch der Privaten Akte (0.9.89, Klaus 01.01.2027: das Erklärvideo in der Hilfe, oben eine kleine Kamera zur offenen Seite).
   Anschluss des gemeinsamen Bausteins vendor/video/pro-video-handbuch.js (aus Workflow PDF Pro, nie hier ändern). Ins Netz geht es erst nach einem Tipp.
   Fest stehen hier nur die Kennungen der Kapitel (HS-VIDEO 2, nie umbenennen), Titel und Zeiten kommen von der Videoseite. */
(() => {
  'use strict';
  const B = window.FPVideoHandbuch; if (!B) return;
  const android = () => { try { return window.Capacitor?.getPlatform?.() === 'android'; } catch { return false; } };
  const START = ['ueberblick', 'ein-ort', 'ablegen', 'finden'];
  /* Kapitel der Seite unter dem Kopf; was den Kopf verdeckt (Fenster, Rahmen, Dokument, Co-Pilot), trägt die Kamera selbst */
  const seite = () => s.frage ? ['finden'] : s.ansicht === 'akten' ? ['akten'] : s.ansicht === 'eingang' ? ['ablegen'] : s.ansicht === 'baum' ? ['ueberblick', 'ein-ort'] : START;
  const V = B.einrichten({ video:'private-akte-erklaervideo', ansicht:seite });
  const fenster = () => { const f = document.getElementById('fensterort'); return s.offen === 'geld' ? ['portemonnaie'] : f.querySelector('[data-sich-karte]') ? ['sicher'] : f.querySelector('[data-a="echt-neu"],form[data-form=echt],form[data-form=ordner]') ? ['ablegen'] : []; };
  const im = () => rahmen.was === 'kalender' ? ['kalender'] : rahmen.was === 'brain' && android() ? ['postfach'] : [];
  /* je Ort: Kopf, vor welchem Knopf die Kamera steht, ihre Kapitel, der Ort zum Nachmessen und wohin sie ausweicht, wenn es oben eng wird. Die Köpfe zeichnen sich oft neu, #rahmenort wird beim Schließen ausgetauscht:
     darum jedes Mal nachsehen. ⛔ Nur einsetzen, wenn sie dort nicht schon richtig steht: sonst löst das Einsetzen den Beobachter aus und die App steht still.
     Klaus 01.01.2027: oben, wo Platz ist, sonst mit Wort ins Menü; nie an beiden Stellen (es ist derselbe Knopf). `zu` = das Menü ist gerade zugeklappt, dann steht sie erst nach dem Aufklappen da. */
  /* Am Handy reicht das Video-Fenster über die ganze Breite: es steht unter dem × des Fensters, aus dem es kam, oder darüber, wenn darunter kein Platz ist. Nie darauf (app.css, --pa-video-oben) */
  const ZU = '[data-a=zu],[data-a=rahmen-zu],[data-dok-zurueck],#cp-kopf [data-c=zu]', platz = k => { const z = k.closest('.fkopf,.dok-kopf,#cp-kopf,#dok,#cp,.fenster'), x = z?.querySelector(ZU) || z?.closest('.fenster,#dok,#cp')?.querySelector(ZU), r = x?.getBoundingClientRect(), hoch = Math.min(innerWidth, 600) * 9 / 16 + 175, w = document.documentElement.style;
    if (!r) { w.removeProperty('--pa-video-oben'); w.removeProperty('--pa-video-hoch'); return; } const drunter = innerHeight - r.bottom - 12, drueber = r.top - 12, unten = drunter >= hoch || drunter >= drueber, oben = unten ? Math.max(r.bottom + 6, 60) : Math.max(6, r.top - hoch - 6);
    w.setProperty('--pa-video-oben', `${Math.round(oben)}px`); w.setProperty('--pa-video-hoch', `${Math.round(unten ? innerHeight - oben - 6 : r.top - 6 - oben)}px`); };
  const ORTE = [['#kopfknoepfe', ':scope > :not([data-fpv-kamera])', seite, '#kopf', '#menueort .leistenmenue .lm-unten', true], ['#fensterort .fenster > .fkopf', ':scope > .rund', fenster, '', '#fensterort .fenster'],
    ['#rahmenort .rahmenfenster > .fkopf', ':scope > [data-a="glocke"],:scope > .knopf', im, '', ''], ['#dok .dok-kopf', ':scope > .dok-zoom', () => ['lesen'], '', '#dok-leiste[data-zu=""]', true],
    ['#cp-kopf', ':scope > .cp-r', () => ['co-pilot'], '', '#cp-mitte .cp-reihe:nth-child(2)']].map(([kopf, vor, kapitel, mess, aus, zu]) => { const k = V.kameraFuer(kapitel), w = document.createElement('span'); w.className = 'fpv-wort'; w.textContent = 'Erklärvideo'; k.append(w);
    k.addEventListener('click', () => { if (k.closest('#menueort')) menueZu(); platz(k); }); return { kopf, vor, k, mess:mess || kopf, aus, zu, sig:'', eng:false }; });
  const da = (z, k, v) => k.parentElement === z && (!v || k.nextElementSibling === v);
  /* Verdrängt sie etwas? Derselbe Kopf mit und ohne sie: höher, umgebrochen, gekürzt, hinausgeschoben, übereinander */
  const masse = (m, k) => { const t = [...m.querySelectorAll('button,input,h2,strong,b,small')].filter(x => x !== k && !k.contains(x) && x.offsetParent), r = t.map(x => x.getBoundingClientRect()), q = t.map((x, i) => [x, r[i]]).filter(([x]) => /^(H2|STRONG|BUTTON|INPUT)$/.test(x.tagName) && !x.parentElement.closest('button'));
    if (k.offsetParent) q.push([k, k.getBoundingClientRect()]); let ueber = 0; for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) { const a = q[i][1], b = q[j][1]; if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) ueber++; }
    return [Math.round(m.getBoundingClientRect().height), r.reduce((a, x) => a + Math.round(x.height), 0), t.filter(x => x.clientWidth && x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX !== 'visible').length, t.filter((x, i) => /^(H2|STRONG|B)$/.test(x.tagName) && r[i].width < 4).length, r.filter(x => x.right > innerWidth + 1).length, ueber]; };
  const passt = (m, k) => { const mit = masse(m, k); k.style.display = 'none'; const ohne = masse(m, k); k.style.display = ''; return mit.every((x, i) => x <= ohne[i]); };
  const setzen = () => { V.zeigen(); for (const o of ORTE) { const { k } = o, z = document.querySelector(o.kopf); if (!z || !z.firstElementChild) { o.sig = ''; continue; } const v = z.querySelector(o.vor), m = o.mess === o.kopf ? z : document.querySelector(o.mess);
      const sig = k.hidden ? 'aus' : [innerWidth, getComputedStyle(document.documentElement).fontSize, m.children.length, [...m.querySelectorAll('button,h2,strong,b,small')].filter(x => x !== k).map(x => x.offsetParent ? x.textContent.length : '-').join()].join('|');
      if (sig !== o.sig) { o.sig = sig; o.eng = false; if (!k.hidden) { k.classList.remove('fpv-wo'); if (!da(z, k, v)) z.insertBefore(k, v); m.classList.remove('fpv-eng'); if (!passt(m, k)) { m.classList.add('fpv-eng'); o.eng = !passt(m, k); } } }
      const a = o.eng && o.aus ? document.querySelector(o.aus) : null;
      if (a) { k.classList.add('fpv-wo'); if (k.parentElement !== a) a.append(k); } else if (o.eng && o.zu) { if (k.parentElement) k.remove(); } else { k.classList.remove('fpv-wo'); if (!da(z, k, v)) z.insertBefore(k, v); } } };
  setzen(); new MutationObserver(setzen).observe(document.body, { childList:true, subtree:true }); addEventListener('resize', setzen);
  /* Schrift und Stile kommen manchmal erst nach dem ersten Messen an: dann noch einmal von vorn */ const neu = () => { for (const o of ORTE) o.sig = ''; setzen(); }; addEventListener('load', neu); document.fonts?.ready?.then(neu); new MutationObserver(setzen).observe(document.documentElement, { attributes:true, attributeFilter:['style'] });
  window.PAVideo = { V, get offen(){ return V.offen; }, zu:() => V.zu(), liste:ort => V.liste(ort, () => zu()) };
})();
