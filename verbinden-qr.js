/* Geräte verbinden mit QR-Code (0.9.88, Klaus 01.01.2027: „den leichten Weg mit dem Scan machen“): eines zeigt, das andere scannt, egal welches. Ablauf und Regeln stehen in src/verbinden.ts (`T().verbinden`), hier nur Fenster und
   Kamera. Lädt nach haushalt.js. Das Fenster `#verbinden` liegt über Akte und Portemonnaie, unter den Ja-Nein-Fragen; Zurück, Esc und × schließen es, der Co-Pilot liest es nie. */
const vq = { s:null, uhr:0, strom:null, lauf:0 };
const VQ = () => T()?.verbinden, vqDa = () => document.getElementById('verbinden');
const vqKnoepfe = () => `<div class="reihe"><button class="knopf" type="button" data-vq="zeigen">QR-Code zeigen</button><button class="knopf" type="button" data-vq="scannen">QR-Code scannen</button></div>`;
const vqWer = s => `„${esc(s.name)}“${s.fremd ? ` (${esc(s.fremd)})` : ''}`;
/* Gehört das andere Gerät zur anderen Akte: derselbe Satz wie beim Verbinden mit Code */
const vqBeide = s => s.fremd && s.geld ? ' <b data-vq-beide>Dann sehen beide Apps dieselben Buchungen.</b>' : '';
function vqTeil(s){
  const satz = (t, rolle = 'status') => `<p role="${rolle}" data-vq-satz>${esc(t)}</p>`, nein = (wort = 'Nein') => `<button class="knopf hell" type="button" data-vq="nein">${wort}</button>`, zahl = `<p class="vq-zahl" data-vq-zahl>${esc(s.zahl || '')}</p>`;
  if (s.art === 'wahl') return `<p>Öffne das Fenster auch am anderen Gerät. Eines zeigt, das andere scannt, egal welches.</p>${vqKnoepfe()}<button class="vq-wort" type="button" data-vq="tippen">Ohne Kamera: Code eintippen</button>`;
  if (s.art === 'zeigen') { const b = VQ().bild(s.bild); return `<svg class="vq-bild" viewBox="0 0 ${b.groesse} ${b.groesse}" shape-rendering="crispEdges" role="img" aria-label="QR-Code zum Verbinden" data-vq-bild><rect width="${b.groesse}" height="${b.groesse}" fill="#fff"/><path d="${b.pfad}" fill="#000"/></svg><p data-vq-rest></p>`; }
  if (s.art === 'abgelaufen') return `${satz('Der QR-Code ist abgelaufen.')}<div class="reihe"><button class="knopf" type="button" data-vq="zeigen">Neuen Code zeigen</button></div>`;
  if (s.art === 'scannen') return `<video class="vq-film" muted playsinline></video><p role="status" data-vq-hinweis>Halte die Kamera auf den QR-Code am anderen Gerät.</p><label class="knopf hell klein vq-foto">Foto machen<input type="file" accept="image/*" capture="environment" hidden data-vq-foto></label>`;
  if (s.art === 'trifft') return satz('Die Geräte finden sich …');
  if (s.art === 'zahl') return `<form class="felder" data-vq-form><label>${vqWer(s)} möchte sich verbinden. Welche Zahl steht dort?<input class="feld vq-feld" name="z" inputmode="numeric" maxlength="4" autocomplete="off" aria-describedby="vq-fehlt"></label><p class="vq-klein" id="vq-fehlt" role="status" data-vq-fehlt></p><div class="reihe"><button class="knopf" type="submit">Weiter</button>${nein('Dort steht keine')}</div></form>`;
  if (s.art === 'geben') return `<p>Was soll ${vqWer(s)} bekommen?${vqBeide(s)}</p><div class="reihe">${s.briefe ? `<button class="knopf" type="button" data-vq="alles">${s.nurBriefe ? 'Ja, auch Briefe und Termine' : 'Mein Gerät: alles'}</button>` : ''}${s.geld ? `<button class="knopf ${s.briefe ? 'hell' : ''}" type="button" data-vq="geld">Nur Portemonnaie</button>` : ''}${s.familie ? `<button class="knopf ${s.briefe || s.geld ? 'hell' : ''}" type="button" data-vq="familie">Nur Familientermine</button>` : ''}${nein()}</div>${s.briefe ? `<p class="vq-klein">„Alles“ heißt: Portemonnaie, Briefe, Termine und Notizen. Gehört das Gerät jemand anderem, nimm „Nur Portemonnaie“.${s.hierAn ? ' Bei „Alles“ bekommen alle Geräte mit diesem Code alle deine Briefe und Einträge, auch Geräte anderer Personen.' : ''}</p>` : ''}${s.codeBei ? `<p class="vq-klein" data-vq-codebei>Für die Briefe gibt es schon einen Code auf „${esc(s.codeBei)}“. Sollen sie mit, zeig den QR-Code dort.</p>` : ''}${s.familie ? '<p class="vq-klein">„Nur Familientermine“ zeigt dort die Termine mit dem Haken „Familie“, kein Geld und keine Briefe.</p>' : ''}${s.heft ? '<p class="vq-klein" data-vq-heft>Mit dem Portemonnaie kommt auch deine Familiengruppe hinüber.</p>' : ''}`;
  if (s.art === 'wartet') return zahl + satz(s.satz);
  if (s.art === 'nehmen') return `<p>${vqWer(s)} teilt mit diesem Gerät: ${[s.geld ? 'Portemonnaie' : '', s.briefe ? 'Briefe, Termine und Notizen' : '', s.familie ? 'Familientermine, sonst nichts' : ''].filter(Boolean).join(', ')}.${s.familie ? '' : ' Es geht in beide Richtungen, gelöscht wird nichts.'}${s.bisher ? ` <b data-vq-wechsel>Dieses Gerät gehört schon zu einer Familiengruppe${s.bisher.length ? ` mit ${esc(s.bisher.join(', '))}` : ''}.</b> Wechselst du, sehen sie neue Termine von dir nicht mehr, und du ihre nicht.` : ''}${vqBeide(s)}${s.briefe ? ' Alle verbundenen Geräte bekommen dann auch alle Briefe und Einträge von hier, auch Geräte anderer Personen.' : ''}</p><p><b>Hast du eben am ${vqWer(s)} diese Zahl eingetippt?</b></p>${zahl}<p class="vq-klein">Wenn nicht, tippe auf „Nein“: dann hat ein fremdes Gerät den QR-Code gelesen.</p>${s.server ? `<p class="vq-klein">Über den eigenen Server ${esc(s.server)}.</p>` : ''}<div class="reihe"><button class="knopf" type="button" data-vq="ja">${s.bisher ? 'Ja, wechseln' : 'Ja, verbinden'}</button>${nein()}</div>`;
  if (s.art === 'arbeitet') return satz(s.satz);
  if (s.art === 'fertig') return `<p class="server-da" role="status" data-vq-satz>✓ ${esc(s.satz)}</p><div class="reihe"><button class="knopf" type="button" data-vq="zu">Fertig</button></div>`;
  if (s.art === 'erst') return `${satz(s.satz)}<div class="reihe"><button class="knopf" type="button" data-vq="tippen">Zum Einrichten ›</button></div>`;
  return satz(s.satz, 'alert') + vqKnoepfe();
}
function vqZeichnen(s){
  const n = vqDa(); if (!n) return; vqKameraAus(); clearInterval(vq.uhr); vq.s = s; n.dataset.schritt = s.art; n.querySelector('[data-vq-inhalt]').innerHTML = vqTeil(s);
  if (s.art === 'zeigen') { const rest = () => { const p = n.querySelector('[data-vq-rest]'), r = Math.max(0, Math.round((s.bis - Date.now()) / 1000)); if (p) p.textContent = `Am anderen Gerät „QR-Code scannen“ tippen. Gilt noch ${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')} Minuten.`; }; rest(); vq.uhr = setInterval(rest, 1000); }
  if (s.art === 'scannen') void vqKamera();
  (n.querySelector('.vq-feld') || n.querySelector('.fenster')).focus({ preventScroll:true });
}
function fVerbinden(){
  if (!VQ() || vqDa()) return; const n = document.createElement('div'); n.id = 'verbinden'; n.className = 'schleier';
  n.innerHTML = `<div class="fenster" role="dialog" aria-modal="true" aria-labelledby="vq-titel" tabindex="-1"><div class="fkopf"><h2 id="vq-titel">Geräte verbinden</h2>${arbeitZeichen()}<button class="rund" type="button" data-vq="zu" aria-label="Schließen">${ic('zu')}</button></div><div data-vq-inhalt></div></div>`;
  n.addEventListener('click', ev => { const k = ev.target.closest('[data-vq]'); if (k) { ev.stopPropagation(); void vqTun(k.dataset.vq); } else if (ev.target === n && ['wahl', 'fertig'].includes(vq.s?.art)) { ev.stopPropagation(); vqZu(); } });
  n.addEventListener('input', ev => { if (!ev.target.matches('.vq-feld')) return; ev.target.value = ev.target.value.replace(/\D/g, '').slice(0, 4); n.querySelector('[data-vq-fehlt]').textContent = ''; });
  /* „Weiter“ ist nie stumm gesperrt: fehlt etwas, steht es da. Das zählt nicht als Versuch */
  n.addEventListener('submit', ev => { ev.preventDefault(); ev.stopPropagation(); const z = ev.target.z; if (z.value.length !== 4) { n.querySelector('[data-vq-fehlt]').textContent = 'Die Zahl hat vier Stellen.'; z.focus(); return; } void VQ().zahl(z.value); });
  n.addEventListener('change', ev => { if (!ev.target.matches('[data-vq-foto]')) return; const f = ev.target.files?.[0]; ev.target.value = ''; if (f) void vqFoto(f); });
  document.body.appendChild(n); VQ().oeffnen(hbGeraet(), vqZeichnen);
}
function vqZu(){ const n = vqDa(); if (!n) return; vqKameraAus(); clearInterval(vq.uhr); vq.s = null; n.remove(); VQ()?.schliessen(); void brLesen(); void hbGleichStand(); }
async function vqTun(was){
  const V = VQ(), jetzt = vq.s; if (!V || !jetzt) return;
  if (was === 'zu') return vqZu(); if (was === 'zeigen') return V.zeigen(); if (was === 'scannen') return V.scannen(); if (was === 'nein') return V.nein();
  if (was === 'alles' || was === 'geld' || was === 'familie') return V.geben(was);
  if (was === 'tippen') { vqZu(); if (s.offen !== 'geld') { zu(); hb.tab = 'konto'; hb.menue = 'gleich'; fStadt('geld'); void pmLaden(); } return; }
  if (was === 'ja') { const n = jetzt.buchungen; if (n && !await window.PAFrage('Haushaltsbuch auf diesem Gerät ersetzen?', `Hier ${n === 1 ? 'steht' : 'stehen'} ${hbZahlWort(n, 'Buchung', 'Buchungen')}. Danach siehst du hier das Haushaltsbuch von „${jetzt.name}“. Deins bleibt aufgehoben, du kannst es dort zurückholen.`)) return V.nein(); if (vq.s === jetzt) return V.nehmen(!!n); }
}
/* ---------- Kamera: gelesen wird auf dem Gerät, kein Bild wird behalten ---------- */
let vqLeser = null;
const vqJsQr = () => window.jsQR ? Promise.resolve(window.jsQR) : vqLeser ||= new Promise((ja, nein) => { const x = document.createElement('script'); x.src = new URL('vendor/jsqr/jsQR.js', document.baseURI).href; x.onload = () => window.jsQR ? ja(window.jsQR) : nein(new Error('Leser fehlt')); x.onerror = () => { vqLeser = null; nein(new Error('Leser fehlt')); }; document.head.append(x); });
async function vqLies(q, b, h){ const k = Math.min(1, 1200 / Math.max(b, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d', { willReadFrequently:true }); x.drawImage(q, 0, 0, c.width, c.height); const r = (await vqJsQr())(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts:'dontInvert' }); c.width = c.height = 0; return r?.data || ''; }
const vqHinweis = t => { const p = vqDa()?.querySelector('[data-vq-hinweis]'); if (p) p.textContent = t; };
function vqKameraAus(){ vq.lauf++; vq.strom?.getTracks().forEach(t => t.stop()); vq.strom = null; }
async function vqKamera(){
  vqKameraAus(); const lauf = vq.lauf, film = vqDa()?.querySelector('.vq-film'); if (!film) return; const lebt = () => vq.lauf === lauf && film.isConnected;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('keine Kamera'); sichRuhe.davor = true; /* die Frage von Android nach der Kamera ist kein Verlassen der App */
    const strom = await navigator.mediaDevices.getUserMedia({ audio:false, video:{ facingMode:'environment', width:{ ideal:1280 } } }); sichRuhe.davor = false; if (!lebt()) { strom.getTracks().forEach(t => t.stop()); return; }
    vq.strom = strom; film.srcObject = strom; await film.play(); film.dataset.an = '1';
    while (lebt()) { if (film.videoWidth) { const t = await vqLies(film, film.videoWidth, film.videoHeight).catch(() => ''); if (!lebt()) return; if (VQ().gelesen(t)) return vqGelesen(t); if (t) vqHinweis('Das ist ein anderer QR-Code. Gemeint ist der, den die App auf dem anderen Gerät zeigt.'); } await new Promise(r => setTimeout(r, 250)); }
  } catch { sichRuhe.davor = false; if (!lebt()) return; vqKameraAus(); film.hidden = true; vqHinweis('Die Kamera geht hier nicht. Mach ein Foto vom QR-Code.'); vqDa().querySelector('.vq-foto').classList.remove('hell'); }
}
async function vqFoto(f){ const s = vq.s; vqHinweis('Das Foto wird gelesen …');
  try { const b = await createImageBitmap(f); let t = await vqLies(b, b.width, b.height); if (!VQ().gelesen(t) && Math.min(b.width, b.height) > 400) { /* ein großes Foto: die Mitte noch einmal näher */ const q = Math.min(b.width, b.height) * .6, m = await createImageBitmap(b, (b.width - q) / 2, (b.height - q) / 2, q, q); t = await vqLies(m, m.width, m.height) || t; } if (vq.s !== s) return; if (VQ().gelesen(t)) return vqGelesen(t); vqHinweis('Darauf ist der QR-Code nicht zu erkennen. Bitte näher heran und noch einmal.'); }
  catch { if (vq.s === s) vqHinweis('Das Foto ließ sich nicht lesen. Bitte noch einmal.'); } }
async function vqGelesen(t){ const s = vq.s, b = VQ().gelesen(t); vqKameraAus(); navigator.vibrate?.(30); if (b.passt && b.server && !await window.PAFrage('Eigener Server', `Dieser QR-Code benutzt einen eigenen Server: ${b.server}. Damit verbinden?`)) { if (vq.s === s) VQ().zurWahl(); return; } if (vq.s === s) await VQ().mitBild(t); }
document.addEventListener('visibilitychange', () => { if (vq.s?.art !== 'scannen') return; if (document.hidden) vqKameraAus(); else if (!vq.strom) void vqKamera(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && vqDa() && !document.getElementById('fremdfrage')) { ev.preventDefault(); ev.stopImmediatePropagation(); vqZu(); } }, true);
/* Eben verbunden: in den ersten anderthalb Minuten öfter nachsehen, sonst kämen die ersten Briefe erst mit der nächsten Runde */
addEventListener('privateakte:eben-verbunden', () => { for (const t of [3000, 12000, 25000, 45000, 70000, 95000]) setTimeout(() => { hbGleichen(); brRunde(); }, t); });
A['verbinden-qr'] = fVerbinden;
