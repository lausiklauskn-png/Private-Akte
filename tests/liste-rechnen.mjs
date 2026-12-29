// Bon und Einkaufsliste (0.9.77), Rechenteil: was hakt sich von selbst ab, was wird gefragt, was nie. Alles erfunden. Ohne Browser, ohne Netz. Code 1 = etwas ist rot.
//   GEGEN=1  Ähnliches gilt als sicher     GEGEN=2  alte Bons haken die neue Liste ab     GEGEN=3  die Menge zählt nicht     GEGEN=4  nichts wird gemerkt
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const GEGEN = process.env.GEGEN || '', w = fileURLToPath(new URL('..', import.meta.url));
let js = (await build({ stdin: { contents: `export * from './src/haushalt/liste.ts'; export * from './src/haushalt/artikel.ts'; export { flachAus, anwenden, aendertHier } from './src/haushalt/gleich-akte.ts'; export { merken, mischen } from './src/haushalt/gleich.ts';`, resolveDir: w, loader: 'ts' }, bundle: true, write: false, format: 'esm', logLevel: 'error' })).outputFiles[0].text;
const tausche = (a, b) => { if (js.split(a).length !== 2) { console.log('🔴 Gegenprobe greift nicht:', a); process.exit(2); } js = js.replace(a, b); };
if (GEGEN === '1') tausche('passung(artikel, zeile).wert === 1 && passung(zeile, artikel).wert === 1', 'passung(artikel, zeile).wert >= 0.85');
if (GEGEN === '2') tausche('tagVon(z.seit) <= b.am && ', '');
if (GEGEN === '3') tausche('soll[1] * 0.9', '0');
if (GEGEN === '4') tausche('return g ? g === "ja" :', 'return');
const L = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
let gruen = 0; const rot = [], soll = (ok, was) => { if (ok) gruen++; else { rot.push(was); console.log('🔴', was); } }, gleich = (a, b, was) => soll(JSON.stringify(a) === JSON.stringify(b), `${was} (${JSON.stringify(a)} statt ${JSON.stringify(b)})`);
const T = (s) => new Date(s).getTime(), HEUTE = T('2026-12-29T18:00'), GESTERN = T('2026-12-28T10:00');
const z = (name, mehr = {}) => ({ schluessel: 'eig:' + name, name, menge: '', seit: GESTERN, ab: false, ...mehr }), a = (n, mehr = {}) => ({ n, a: 1, c: 199, ...mehr }), b = (artikel, mehr = {}) => ({ id: 'b1', am: '2026-12-29', artikel, alt: [], bis: HEUTE, ...mehr });
const lauf = (artikel, zeilen, gelernt = {}, mehr = {}) => { const r = L.listeAbgleichen([b(artikel, mehr)], zeilen, gelernt, mehr.namen || {}, mehr.weg); return { ab: r.haken.map((x) => x.name), fragen: r.fragen.map((f) => `${f.artikel}→${f.name}${f.an ? '✓' : ''}${f.knapp ? ' ' + f.knapp : ''}`) }; };

// ---------- Name ohne Menge ----------
for (const [ein, aus] of [['10 Eier', 'Eier'], ['2 Liter Milch', 'Milch'], ['1,5 kg Mehl', 'Mehl'], ['Butter', 'Butter'], ['3 Dosen Mais', 'Mais'], ['2x Joghurt', '2x Joghurt'], ['Gurke', 'Gurke'], ['Lachs', 'Lachs'], ['2 l Apfelsaft', 'Apfelsaft'], ['Glasnudeln', 'Glasnudeln'], ['1 Packung Toast', 'Toast']]) { const x = L.ohneMenge(ein); soll(x === aus || (ein === '2x Joghurt' && x === 'Joghurt'), `„${ein}“ heißt „${x}“`); }
// ---------- von selbst: nur genau dasselbe ----------
gleich(lauf([a('MILCH 3,5%'), a('BIO EIER 10ER'), a('Gurke')], [z('2 Liter Milch'), z('10 Eier'), z('Gurken'), z('Hefe')]), { ab: ['2 Liter Milch', '10 Eier', 'Gurken'], fragen: [] }, 'klar: abgehakt, Hefe bleibt offen');
{ const r = lauf([a('LANDL. H-MILCH 1,5')], [z('Milch')]); gleich([r.ab, r.fragen.length], [[], 1], 'fremdes Wort dabei: gefragt'); soll(/✓/.test(r.fragen[0] || ''), 'naheliegend ist vorgehakt'); }
for (const [bon, zeile] of [['BUTTERMILCH', 'Butter'], ['BUTTERMILCH', 'Milch'], ['KOKOSMILCH', 'Milch'], ['ERDNUSSBUTTER', 'Butter'], ['EIERNUDELN', 'Eier'], ['KARTOFFELCHIPS', 'Kartoffeln'], ['TOMATENKETCHUP', 'Tomaten'], ['PUTENBRUST', 'Hähnchenbrust']]) { const r = lauf([a(bon)], [z(zeile)]); soll(!r.ab.length && !r.fragen.some((x) => x.includes('✓')), `„${bon}“ hakt „${zeile}“ nie von selbst ab und ist nicht vorgehakt (${JSON.stringify(r)})`); }
gleich(lauf([a('VOLLMILCH')], [z('Milch')]).fragen, ['VOLLMILCH→Milch✓'], 'Vollmilch ist vermutlich die Milch'); gleich(lauf([a('ZAHNPASTA')], [z('Milch'), z('Eier')]), { ab: [], fragen: [] }, 'nicht auf der Liste: nichts');
gleich(lauf([a('MILCH'), a('KOKOSMILCH')], [z('Milch')]), { ab: ['Milch'], fragen: [] }, 'genau getroffen: keine Frage dazu'); gleich(lauf([a('BUTTERMILCH')], [z('Buttermilch'), z('Butter')]), { ab: ['Buttermilch'], fragen: [] }, 'was schon passt, wird nicht noch einmal gefragt');
gleich(lauf([a('PFAND MILCH', { x: 1 }), a('MILCH', { c: -99 })], [z('Milch')]), { ab: [], fragen: [] }, 'Pfand und Zurückgegebenes haken nichts ab'); gleich(lauf([a('LANDL. BUTTER'), a('BUTTERMILCH')], [z('Butter')]).fragen, ['LANDL. BUTTER→Butter✓'], 'liegt eines nahe, wird nach dem anderen nicht gefragt'); gleich(lauf([a('MILCH')], [z('Milch', { ab: true })]), { ab: [], fragen: [] }, 'schon abgehakt');
// ---------- merken ----------
const ja = { [L.lernSchluessel('LANDL. H-MILCH 1,5', { name: 'Milch' })]: 'ja', [L.lernSchluessel('BUTTERMILCH', { name: 'Butter' })]: 'nein' };
gleich(lauf([a('Landl. H-Milch 1,5'), a('BUTTERMILCH')], [z('3 l Milch'), z('Butter')], ja), { ab: ['3 l Milch'], fragen: [] }, 'bestätigt: ab dann von selbst, abgelehnt: nie wieder gefragt');
gleich(lauf([a('WVZ TOASTB')], [z('Toastbrot')], {}, { namen: { [L.artikelSchluessel('WVZ TOASTB')]: 'Toastbrot' } }), { ab: ['Toastbrot'], fragen: [] }, 'der eigene Name aus „So nennen“ zählt');
gleich(lauf([a('LANDL. H-MILCH')], [z('Milch')], {}, { weg: new Set([`b1|${L.artikelSchluessel('LANDL. H-MILCH')}|eig:Milch`]) }), { ab: [], fragen: [] }, 'für diesen Bon verneint');
// ---------- Zeit ----------
gleich(lauf([a('MILCH')], [z('Milch', { seit: T('2026-12-30T08:00') })], {}, { bis: T('2026-12-30T09:00') }), { ab: [], fragen: [] }, 'nach dem Einkauf notiert: ein alter Bon hakt es nicht ab'); gleich(lauf([a('MILCH')], [z('Milch', { seit: HEUTE + 60000 })]), { ab: [], fragen: [] }, 'nach dem Lesen notiert: nicht gemeint');
gleich(lauf([a('MILCH')], [z('Milch', { seit: T('2026-12-29T08:00') })]).ab, ['Milch'], 'am selben Tag notiert: gemeint'); gleich(lauf([a('MILCH')], [z('Milch')], {}, { alt: [L.artikelSchluessel('MILCH')] }), { ab: [], fragen: [] }, 'wieder von Hand geöffnet: der Bon hakt es nicht noch einmal ab');
// ---------- Menge ----------
gleich(lauf([a('MILCH', { m: 1000, e: 'ml' })], [z('3 l Milch')]), { ab: [], fragen: ['MILCH→3 l Milch 1 l'] }, 'zu wenig gekauft: gefragt, nicht vorgehakt'); gleich(lauf([a('MILCH', { m: 1, e: 'l', a: 3 })], [z('3 l Milch')]).ab, ['3 l Milch'], 'dreimal ein Liter reicht');
gleich(lauf([a('MEHL', { m: 1000, e: 'g' }), a('MEHL', { m: 500, e: 'g' })], [z('Mehl', { schluessel: 'mehl', menge: '1,4 kg' })]).ab, ['Mehl'], 'zusammen genug'); gleich(lauf([a('EIER')], [z('Eier', { schluessel: 'eier', menge: '12' })]).ab, ['Eier'], 'Stück: nicht zu vergleichen, zählt als gekauft');
// ---------- Zeilen wie im Rezeptbuch ----------
{ const l = L.zeilenAus({ posten: [{ uid: 'r1', portionen: 8, kurz: { name: 'Pudding', servings: 4, ings: [{ amt: '500', unit: 'ml', name: 'Milch' }, { amt: '2', unit: '', name: 'Eier' }] } }, { uid: 'r2', portionen: 2 }], eigene: [{ id: 'k1', text: 'Küchenrolle' }], haken: { 'eig:k1': true } }, (d) => (d === 'p:r1' ? 5 : 7));
  gleich(l.map((x) => [x.schluessel, x.name, x.menge, x.seit, x.ab]), [['eier', 'Eier', '4', 5, false], ['milch', 'Milch', '1 l', 5, false], ['eig:k1', 'Küchenrolle', '', 7, true]], 'Gerichte und eigene Zeilen'); }
gleich(L.listeAbgleichen([b([a('LANDL. MILCH')]), b([a('LANDL. MILCH')], { id: 'b2', am: '2026-12-28' })], [z('Milch', { seit: T('2026-12-27T08:00') })], {}, {}).fragen.length, 1, 'zwei Bons, dieselbe Frage: einmal');
// ---------- Bestätigtes geht auf das andere Gerät, und ein „Rückgängig“ auch ----------
{ const buch = (liste) => ({ id: 'b', faecher: [], gelernt: {}, regelmaessig: [], weg: [], anker: {}, start: null, namen: {}, liste }), A = { b: buch({ 'landl|milch': 'ja', 'x|y': 'nein' }), h: {} }, B = { b: buch({}), h: {} }; let t = 1000;
  const runde = (g, ich, fern) => { const f = L.flachAus([], [], g.b, g.h, ich); L.merken(g.h, f, ich, () => (t += 10)); if (fern) L.mischen(g.h, structuredClone(fern)); const an = L.aendertHier({ records: [], relations: [] }, g.b, g.h, f); L.anwenden({ akte: { records: [], relations: [] }, buch: g.b, jetzt: '', neu() {}, verknuepfen() {} }, g.h, f); return an; };
  runde(A, 'a'); soll(runde(B, 'b', A.h), 'es kommt etwas an'); gleich(B.b.liste, { 'landl|milch': 'ja', 'x|y': 'nein' }, 'das andere Gerät kennt die Antworten'); delete B.b.liste['landl|milch']; runde(B, 'b'); runde(A, 'a', B.h); gleich(A.b.liste, { 'x|y': 'nein' }, 'zurückgenommen gilt auf beiden'); soll(!runde(A, 'a', B.h), 'danach ist Ruhe');
  const C = { b: buch(undefined), h: {} }; delete C.b.liste; runde(C, 'c'); soll(!C.h['b:liste'], 'wer die Einkaufsliste nie benutzt, trägt nichts davon'); }
console.log(`${gruen} grün, ${rot.length} rot`); process.exit(rot.length ? 1 : 0);
