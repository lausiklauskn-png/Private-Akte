/* Schriftgröße „A··A“ der Akte in ihren eigenen Rahmen (Kalender, Stapel prüfen; 0.9.86): gesetzt wird sie in der Hülle (native/pro-bedienung.js), hier nur übernommen, beim Laden und sobald sie sich ändert. */
(function(){ var setzen = function(v){ var p = +v; document.documentElement.style.fontSize = p >= 85 && p <= 150 && p !== 100 ? p + '%' : ''; document.documentElement.toggleAttribute('data-schrift-gross', p >= 115 && p <= 150); };
  try { setzen(localStorage.getItem('pro_schrift_v1')); } catch (e) { /* 100 % */ }
  window.addEventListener('storage', function(e){ if (e.key === 'pro_schrift_v1') { setzen(e.newValue); window.dispatchEvent(new Event('resize')); } }); })();
