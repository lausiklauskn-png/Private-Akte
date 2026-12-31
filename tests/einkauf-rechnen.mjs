// Haushaltsbuch, „Was habe ich gekauft“ (0.9.70), Rechenteil: Artikel vom Bon, mehrere Bons auf einem Blatt oder im Stapel, Prüfcode. Ohne Browser, ohne Netz.
// Alle Läden, Artikel und Beträge sind erfunden. Code 1 = etwas ist rot.
//   GEGEN=1  ein Stapel ist ein Bon (bis 0.9.69)     GEGEN=2  Artikel ohne Vergleich mit der Endsumme     GEGEN=3  Prüfcode wird nicht gelesen     GEGEN=4  jede Mitteilung mit Betrag ist eine Zahlung     GEGEN=7  Leergut ohne Blick auf die Endsumme
import { build } from 'esbuild';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const GEGEN = process.env.GEGEN || '', w = fileURLToPath(new URL('..', import.meta.url));
const js = (await build({ stdin: { contents: `export * from './src/haushalt/bon.ts'; export * from './src/haushalt/artikel.ts'; export * from './src/haushalt/blatt.ts'; export * from './src/haushalt/code.ts'; export * from './src/haushalt/lage.ts'; export * from './src/haushalt/monat.ts'; export * from './src/haushalt/naht.ts'; export * from './src/haushalt/firma.ts'; export * from './src/haushalt/meldung.ts'; export * from './src/haushalt/meldung-filter.ts';`, resolveDir: w, loader: 'ts' }, bundle: true, write: false, format: 'esm' })).outputFiles[0].text;
const H = { ...(await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))) };
let gruen = 0; const rot = [];
const soll = (ok, was) => { if (ok) gruen++; else { rot.push(was); console.log('🔴', was); } };
const gleich = (a, b, was) => soll(JSON.stringify(a) === JSON.stringify(b), `${was} (${JSON.stringify(a)} statt ${JSON.stringify(b)})`);
if (GEGEN === '1') H.blaetterTeilen = bl => [{ text: bl.flatMap(b => H.zeilenAus(b.worte).map(z => z.w.map(x => x.t).join(' '))).join('\n'), seite: 1 }];
if (GEGEN === '2') H.artikelRest = () => 0;
if (GEGEN === '7') { const a = H.artikelLesen; H.artikelLesen = t => a(t); } // ohne die Endsumme
if (GEGEN === '3') H.codeLesen = () => null;
if (GEGEN === '6') H.nochmal = () => null; // GEGEN=5 ohne Filter für Codes und Freigaben, GEGEN=6 noch einmal Gemeldetes fällt nicht auf
if (GEGEN === '4') H.meldungLesen = m => { const b = /(\d+),(\d\d)/.exec(m.text); return b && { cent: +b[1] * 100 + +b[2], laden: '', tag: '2026-12-24' }; };

// ---------- erfundene Bons ----------
const eu = c => (c / 100).toFixed(2).replace('.', ',');
/** Bon als Zeilen [links, rechts] */
const bon = (laden, art, zahl, tag = '03.12.2026', o = {}) => { const s = art.reduce((a, x) => a + x[1], 0);
  return [[laden, ''], ['Musterweg 1', ''], ['12345 Beispielstadt', ''], ...art.flatMap(x => x[2] ? [[x[0], eu(x[1]) + ' B'], [x[2], '']] : [[x[0], eu(x[1]) + ' B']]), ['SUMME EUR', eu(s)],
    ...(zahl === 'bar' ? [['Bar', eu(s + 200)], ['Rückgeld', eu(200)]] : zahl === 'karte' ? [['girocard', eu(s)]] : []), ['B 7,00% MwSt', eu(Math.round(s * .07))], ['Bon 4711 Kasse 2', ''], [tag + ' 10:15', ''], ['Vielen Dank', ''], ...(o.slip ? [['', ''], ['', ''], ['', ''], ['Kundenbeleg', ''], ['Terminal-ID 555', ''], ['Betrag EUR', eu(s)], ['girocard', ''], [tag + ' 10:15', '']] : [])]; };
/** Lage auf dem Blatt: linker Rand x, oben y, Breite, Zeilenhöhe; schief = Pixel Anstieg je 1000 */
const setzen = (zeilen, x, y, breit = 700, h = 26, schief = 0) => zeilen.flatMap(([l, r], i) => { const yy = y + i * h * 1.35, aus = []; let px = x;
  for (const t of l.split(' ').filter(Boolean)) { const b = t.length * h * .5; aus.push({ t, x: px, y: yy + (px - x) * schief / 1000, b, h }); px += b + h * .4; }
  if (r) { const b = r.length * h * .5; let q = x + breit - b; for (const t of r.split(' ')) { const bb = t.length * h * .5; aus.push({ t, x: q, y: yy + (q - x) * schief / 1000, b: bb, h }); q += bb + h * .4; } } return aus; });
const A = bon('MARKT BEISPIEL', [['SPAGHETTI 500G', 199], ['JOGHURT NATUR', 178, '2 Stk x 0,89'], ['BANANEN', 136, '0,456 kg x 2,99 EUR/kg']], 'bar');
const B = bon('BÄCKEREI MUSTER', [['BROT', 340], ['BRÖTCHEN', 180]], 'karte', '04.12.2026');
const C = bon('DROGERIE MUSTER', [['SEIFE', 150], ['CREME', 400], ['PFAND', 25]], 'karte', '05.12.2026', { slip: true });
const text = b => b.map(z => z.join(' ').trim()).join('\n'), heute = '2026-12-20', kurz = t => { const b = H.bonAuswerten(t.text ?? t, heute); return [b.cent, b.zahlart, b.tag, b.summeSicher]; };
const SA = [513, 'bar', '2026-12-03', true], SB = [520, 'karte', '2026-12-04', true], SC = [575, 'karte', '2026-12-05', true];

// ---------- Artikel ----------
{ const l = H.artikelLesen(text(A)); gleich(l.map(x => [x.n, x.a, x.c]), [['Spaghetti', 1, 199], ['Joghurt Natur', 2, 178], ['Bananen', 1, 136]], 'Artikel mit Anzahl und Betrag');
  gleich(H.artikelRest(l, -513), 0, 'Artikel gehen mit der Endsumme auf'); gleich(H.stueckpreis(l[1]), { cent: 89, je: 'Stück' }, 'Preis je Stück'); gleich(H.stueckpreis(l[2])?.je, 'kg', 'Gewicht: Preis je Kilo');
  gleich(H.artikelRest(H.artikelLesen(text(A).replace('BANANEN 1,36 B', 'B§N?? ?')), 513), 136, 'nicht Gelesenes steht als Rest da');
  gleich(H.artikelLesen(text(C)).map(x => !!x.x), [false, false, true], 'Pfand ist kein Artikel'); gleich(H.artikelLesen('Sehr geehrte Damen und Herren,\nvielen Dank'), [], 'ein Brief hat keine Artikel');
  gleich(H.artikelLesen('MARKT\nKAFFEE 6,49 B\nRABATT -1,00 B\nMILCH 1,19 A\nSUMME 6,68').map(x => x.c), [549, 119], 'Rabatt geht vom Artikel davor ab'); }
// Leergut (Klaus 29.12.2026): gezählt wird, was bezahlt wurde; die Artikelliste erklärt den Betrag, egal wie die Kasse das Minus druckt
{ const w1 = 'MILCH 1,19 B\nKAFFEE 6,49 B\n', zu = '\nSUMME EUR 4,43\nGeg. girocard EUR 4,43', bon = m => `MARKT BEISPIEL\nMusterweg 1\n${m}\nBon 12 Kasse 1\n24.12.2026 10:15`, les = m => { const b = H.bonAuswerten(bon(m), '2026-12-24'), l = H.artikelLesen(bon(m), b.cent); return [b.cent, H.bonKlar(b), l.filter(x => x.x).map(x => x.c), H.artikelRest(l, b.cent)]; };
  for (const z of ['LEERGUT -3,25 A', 'LEERGUT 3,25- A', 'LEERGUT - 3,25 A', 'LEERGUT 3,25 A', 'Leergutrücknahme -3,25', 'Leergut Rückgabe -3,25', 'PFANDRÜCKGABE 3,25-', 'EINWEG-LEERGUT\n13 x -0,25 -3,25 A', 'LEERGUT 13 x 0,25 3,25- A']) gleich(les(w1 + z + zu), [443, true, [-325], 0], `Leergut: ${z.replace('\n', ' / ')}`);
  gleich(les(`${w1}SUMME EUR 7,68\nLEERGUT -3,25\nZu zahlen 4,43\nBar 5,00\nRückgeld 0,57`).filter((_, i) => i !== 1), [443, [-325], 0], 'Leergut erst unter der Summe');
  gleich(les('MILCH 1,19 B\nLEERGUT -5,00 A\nSUMME EUR -3,81\nBar -3,81').slice(0, 2), [381, false], 'mehr Leergut als Einkauf: die App fragt');
  gleich(les('WASSER 0,79 B\nPFAND 0,25 B\nSUMME EUR 1,04\nBar 1,04'), [104, true, [25], 0], 'Pfand beim Kauf kommt dazu'); gleich(les(`${w1}LEERGUT 3,00 A${zu}`)[3], -625, 'geht es nicht auf, bleibt alles, wie es dasteht'); }
// langer Bon auf zwei Fotos (0.9.80)
{ const B = ['MARKT BEISPIEL', 'Musterweg 1', 'MILCH 1,19 B', 'KAFFEE 6,49 B', 'BUTTER 2,29 B', 'MILCH 1,19 B', 'MILCH 1,19 B', 'MILCH 1,19 B', 'SEIFE 0,95 A', 'BROT 2,79 B', 'SUMME EUR 17,28', 'Karte 17,28'], ganz = B.join('\n'), rund = t => { const b = H.bonAuswerten(t + '\nBon 1 Kasse 2\n24.12.2026 10:15', '2026-12-24'); return b.cent !== null && H.artikelRest(H.artikelLesen(t, b.cent), b.cent) === 0; };
  const zu = (a, b, r = rund) => { const f = H.fuegen(a, b, r); if (!f) return null; const [o, u] = f.gedreht ? [b, a] : [a, b]; return (f.naht ? [...o.slice(0, f.naht.a + 1), ...u.slice(f.naht.b + 1)] : [...o, ...u]).join('\n'); };
  gleich([zu(B.slice(0, 7), B.slice(4)), zu(B.slice(4), B.slice(0, 7)), zu(B.slice(0, 8), B.slice(5))], [ganz, ganz, ganz], 'doppelte Zeilen gefunden, auch andersherum und mitten in drei gleichen Artikeln');
  const o = B.slice(0, 8), u = B.slice(4); gleich(zu([...o.slice(0, 4), 'BUTIER 2,29 B', ...o.slice(5), '~|, ._'], ['.- =', ...u]).split('\n').length, 12, 'eine verlesene Zeile und Müll an der Schnittkante stören nicht');
  gleich(zu(B.slice(0, 6), B.slice(6)), ganz, 'ohne Überlappung nur, weil die Rechnung aufgeht'); gleich([zu(B.slice(0, 5), B.slice(8)), zu(B.slice(0, 5), ['ANDERER LADEN', 'ZEITUNG 2,20 A', 'KAUGUMMI 1,10 B', 'SUMME EUR 3,30'])], [null, null], 'fehlt ein Stück oder ist es ein anderer Bon, wird nichts zusammengesetzt'); }
// Privat oder Firma (0.9.80)
{ const a = (c, f, x) => ({ n: 'A' + c, a: 1, c, ...(f ? { f } : {}), ...(x ? { x: 1 } : {}) }), F = (cent, artikel, firma) => H.firmaCent({ cent, artikel, firma });
  gleich([F(-1000, [a(600), a(400)]), F(-1000, [a(600, 1), a(400)]), F(-1000, [a(600, 1), a(300, 2)]), F(-500, [], true), F(-500, []), F(500, [], true), F(-1000, [a(600, 1), a(300)])], [0, 600, 1000, 500, 0, 0, 600], 'Firmenteil: nur Angehaktes, nicht Gelesenes bleibt privat, alles angehakt ist der ganze Betrag');
  gleich([H.gelernteFirma([{ n: 'KAFFEE', a: 1, c: 1 }, { n: 'Tee', a: 1, c: 1 }], { an: '1', 'w:kaffee': '1' }, {}).map(x => x.f || 0), H.gelernteFirma([{ n: 'Kaffee', a: 1, c: 1 }], { 'w:kaffee': '1' }, {}).map(x => x.f || 0)], [[2, 0], [0]], 'gemerkt gilt nur, solange die Trennung an ist'); }
// Bon prüfen (0.9.80): welche Zeile, was ist verdächtig, was darf gemerkt werden
{ const w = (t, y, s = 0.9) => t.split(' ').map((q, i) => ({ t: q, x: i * 100 + (/\d,\d\d$/.test(q) ? 500 : 0), y: y * 40, b: 80, h: 20, s })), A = (n, c, x) => ({ n, a: 1, c, ...(x ? { x: 1 } : {}) }), z = H.bonZeilen([...w('MARKT BEISPIEL', 0), ...w('MILCH 1,19', 2), ...w('KAFFEE 6,19', 3), ...w('BROT 2,80', 4), ...w('SEIFE 0,95', 5), ...w('LEERGUT -1,50', 6), ...w('SUMME EUR 9,93', 8), ...w('Karte 9,93', 9)]);
  const l = H.bonLage(z, [A('Milch', 119), A('Kaffee', 619), A('Brot', 280), A('Leergut', -150, 1)], 993); gleich([l.posten.map(p => z[p.zeile].t), z[l.summe].t, l.frei.map(i => z[i].t), l.rest], [['MILCH 1,19', 'KAFFEE 6,19', 'BROT 2,80', 'LEERGUT -1,50'], 'SUMME EUR 9,93', ['SEIFE 0,95'], 125], 'jeder Artikel liegt auf seiner Zeile, Übersehenes wird genannt');
  const m = [A('Milch', 119), A('Kaffee', 619), A('Brot', 280), A('Seife', 95), A('Leergut', -150, 1)]; gleich(H.bonLage(z, m, 993).posten.map(p => [p.gelb, p.vorschlag]), [[true, 149], [true, 649], [false, null], [false, null], [true, -120]], 'gelb ist nur, was mit einer anderen Ziffer aufginge');
  gleich(H.bonLage(z, m, 993, n => (n === 'Kaffee' ? [649] : [])).posten.map(p => p.vorschlag), [null, 649, null, null, null], 'kostete es sonst genau das, ist es diese Zeile'); gleich(H.bonLage(z, m, 963).posten.some(p => p.gelb), false, 'geht der Bon auf, ist nichts gelb');
  gleich([H.verlesen('M1lch', 'Milch'), H.verlesen('Butter', 'Margarine'), H.verlesen('Milch', 'Milch')], [true, false, false], 'gemerkt wird nur, was dasselbe Wort sein kann'); }
// überladene Bons (0.9.80, Klaus: „Adresse, irgendeine ID, Stückzahlen, Einzelpreis, dann der 4-Stück-Preis“): jede Bauart mit Kopf, Steuerblock, Kassen- und Terminalnummern; Anzahl und Gesamtpreis je Artikel, Summe geht auf
{ const kopf='BEISPIELMARKT OHG\nInh. Erika Muster\nHauptstr. 12\n12345 Musterstadt\nTel. 01234/567890\nUST-ID: DE123456789\nSteuer-Nr. 12/345/67890\n', fuss='\nSteuer % Netto Steuer Brutto\nA= 19,0% 1,00 0,19 1,19\nB= 7,0% 9,35 0,65 10,00\nGesamtbetrag 10,35 0,84 11,19\nTSE-Signatur: 8Hk3jdU83kLs02\nTSE-Transaktion: 123456\nSeriennummer Kasse: REWE-0815-4711\nBon-Nr.:4711 Markt:0815 Kasse:3 Bed.:101010\nBeleg-Nr. 1234 Trace-Nr. 567890\nTerminal-ID 65432198\n24.12.2026 18:30\nVielen Dank für Ihren Einkauf\nHersteller: Muster GmbH, 54321 Beispielstadt';
const F={
 'Name+Gesamt, darunter 4 Stk x':[ 'EUR\nJOGHURT 3,96 B\n4 Stk x 0,99\nMILCH 1,19 B\nSUMME EUR 5,15\nGeg. girocard EUR 5,15',515,[['Joghurt',4,396],['Milch',1,119]]],
 'Mengenzeile VOR dem Namen':['4 x 0,99\nJOGHURT 3,96 B\nMILCH 1,19 B\nSUMME EUR 5,15\nKarte 5,15',515,[['Joghurt',4,396],['Milch',1,119]]],
 'Name 0,99 x 4 3,96 A':['Joghurt 0,99 x 4 3,96 A\nMilch 1,19 A\nzu zahlen 5,15\nKarte 5,15',515,[['Joghurt',4,396],['Milch',1,119]]],
 '4x 0,95 Seife 3,80 1':['4x 0,95 Seife 3,80 1\nCreme 2,00 1\nSUMME EUR 5,80\nBAR EUR 6,00\nRückgeld 0,20',580,[['Seife',4,380],['Creme',1,200]]],
 'Name, darunter 4 * 0,99 3,96':['JOGHURT NATUR\n4 * 0,99 3,96 B\nMILCH 1,19 B\nSumme 5,15\nKartenzahlung 5,15',515,[['Joghurt Natur',4,396],['Milch',1,119]]],
 'Name, darunter 4 Stk 0,99 EUR/Stk 3,96':['JOGHURT NATUR\n4 Stk 0,99 EUR/Stk 3,96 B\nMILCH 1,19 B\nSumme 5,15\nKartenzahlung 5,15',515,[['Joghurt Natur',4,396],['Milch',1,119]]],
 'Gewicht darunter':['BANANEN 1,07 B\n0,536 kg x 1,99 EUR/kg\nMILCH 1,19 B\nSUMME EUR 2,26\nBar 5,00\nRückgeld 2,74',226,[['Bananen',1,107],['Milch',1,119]]],
 'Gewicht zuerst, Name danach':['0,536 kg x 1,99 EUR/kg\nBANANEN 1,07 B\nMILCH 1,19 B\nSUMME EUR 2,26\nBar 5,00\nRückgeld 2,74',226,[['Bananen',1,107],['Milch',1,119]]],
 'EAN vor dem Namen':['4001234567890 JOGHURT 0,99 B\n4009876543210 MILCH 1,19 B\nSUMME EUR 2,18\nKarte 2,18',218,[['Joghurt',1,99],['Milch',1,119]]],
 'EAN auf eigener Zeile':['JOGHURT 0,99 B\n4001234567890\nMILCH 1,19 B\nArt.-Nr. 0815123\nSUMME EUR 2,18\nKarte 2,18',218,[['Joghurt',1,99],['Milch',1,119]]],
 'Einzelpreis und Gesamt in Spalten':['Artikel Menge Preis Gesamt\nJOGHURT 4 0,99 3,96\nMILCH 1 1,19 1,19\nSUMME 5,15\nEC-Karte 5,15',515,[['Joghurt',4,396],['Milch',1,119]]],
 'Zwischensumme und Preisvorteil':['JOGHURT 3,96 B\nPreisvorteil -0,50\nMILCH 1,19 B\nZwischensumme 4,65\nCoupon -0,65\nSUMME EUR 4,00\nKarte 4,00\nSie haben 1,15 EUR gespart',400,null],
 'Aktion 4 für 3':['4 x 0,99\nJOGHURT 3,96 B\nAktion 4 für 3 -0,99 B\nMILCH 1,19 B\nPosten: 5\nSUMME EUR 4,16\nKarte 4,16',416,null],
 'Pfand je Stück':['WASSER 6x1,5L 3,54 A\n6 x 0,59\nPFAND 1,50 A\n6 x 0,25\nSUMME EUR 5,04\nKarte 5,04',504,[['Wasser',6,354],['Pfand',6,150]]],
};
  for (const [n, [t, soll, art]] of Object.entries(F)) { const x = kopf + t + fuss, b = H.bonAuswerten(x, '2026-12-24'), l = H.artikelLesen(x, b.cent); gleich([b.cent, H.bonKlar(b), H.artikelRest(l, b.cent), art ? l.map(y => [y.n, y.a, y.c]) : null], [soll, true, 0, art], `Bauart: ${n}`); }
  gleich(H.artikelLesen('MARKT\nREGAL 80 2,00 19,99\nMILCH 1,19\nSUMME 21,18', 2118).map(y => [y.a, y.c]), [[1, 1999], [1, 119]], 'geht Anzahl mal Preis nicht auf, wird nichts umgestellt'); }
// mehrere Lesungen desselben Bons (0.9.80): die, die aufgeht, gewinnt; zwei bestätigte Summen heißen nachfragen
{ const bon = (milch, summe) => `MARKT BEISPIEL\nMusterweg 1\nMILCH ${milch} B\nKAFFEE 6,49 B\nSUMME EUR ${summe}\nGeg. girocard EUR ${summe}\nBon 12 Kasse 1\n24.12.2026 10:15`, l = t => H.bonAuswerten(t, '2026-12-24'), w = (...t) => { const b = H.besteLesung(t, l); return [b.bon.cent, b.bon.summeSicher, b.rund]; };
  gleich(w(bon('1,79', '7,68'), bon('1,19', '7,68')), [768, true, true], 'die Lesung, die aufgeht'); gleich(w(bon('1,79', '7,68')), [768, true, false], 'eine Ziffer falsch: der Betrag stimmt, der Rest steht da');
  gleich(w(bon('1,79', '7,68'), bon('1,79', '7,88')).slice(1), [false, false], 'zwei bestätigte Summen, keine geht auf: nachfragen'); gleich(H.besteLesung([], l), null, 'nichts gelesen'); const ohne = bon('1,19', '7,68').replace('MARKT BEISPIEL\nMusterweg 1\n', ''), x = H.besteLesung([bon('1,79', '7,68'), ohne], l);
  gleich([x.rund, x.bon.laden, l(x.text).laden, H.artikelLesen(x.text, 768).length], [true, 'Markt Beispiel', 'Markt Beispiel', 2], 'bessere Lesung ohne Kopfzeile: der Laden kommt aus der anderen');
  for (const name of ['VISA REISEN', 'RÜCKGABE SHOP']) { const b = t => t.replace('MARKT BEISPIEL', name).replaceAll('girocard', 'BAR'), y = H.besteLesung([b(bon('1,79', '7,68')), b(ohne)], l), z = l(y.text), o = l(b(ohne)); gleich([z.zahlart, z.rueckgabe, z.cent, y.bon.zahlart], [o.zahlart, o.rueckgabe, o.cent, o.zahlart], `der Ladenname „${name}“ ändert weder Zahlart noch Rückgabe`); } }
{ const q = (id, am, t) => { const a = H.artikelLesen(t); return { id, am, cent: -a.reduce((s, x) => s + x.c, 0), titel: 'Markt', gegen: '', artikel: a }; };
  const l = [q('1', '2026-12-03', 'M\nMILCH 3,5% 1,19\nBROT 2,00\nSUMME 3,19'), q('2', '2026-12-09', 'M\nMilch 3,5 % 1,29\nTRAGETASCHE 0,20\nSUMME 1,49'), q('3', '2026-11-09', 'M\nVOLLMILCH 1,09\nSUMME 1,09'), { id: '4', am: '2026-12-10', cent: -700, titel: 'Imbiss', gegen: '' }];
  const d = H.waren(l, {}, b => b.am.startsWith('2026-12')); gleich(d.waren.map(x => [x.k, x.a, x.c]).sort(), [['brot', 1, 200], ['milch 3 5%', 2, 248]], 'gleiche Ware in anderer Schreibweise ist eine'); gleich([d.bons, d.ohne, d.rest, d.neben], [2, 700, 0, 20], 'Tüte extra, ohne Artikel extra');
  const n = H.waren(l, { [H.artikelSchluessel('MILCH 3,5%')]: 'Milch', vollmilch: 'Milch' }, () => true); gleich(n.waren.find(x => x.name === 'Milch')?.kaeufe.map(x => x.am), ['2026-12-09', '2026-12-03', '2026-11-09'], 'eigener Name führt Sorten zusammen, neueste zuerst'); }

// ---------- mehrere Bons ----------
const teile = (...b) => H.blaetterTeilen(b.map(w => ({ breite: 2480, worte: w }))), B1 = setzen(A, 60, 40);
gleich(teile(B1).map(kurz), [SA], 'ein Bon bleibt einer');
gleich(teile(setzen(A, 60, 40, 1500)).map(kurz), [SA], 'breiter Bon: Name und Preis weit auseinander bleibt einer');
gleich(teile(B1, setzen(B, 60, 40), setzen(C, 60, 40)).map(t => [...kurz(t), t.seite]), [[...SA, 1], [...SB, 2], [...SC, 3]], 'Stapel: je Seite ein Bon');
gleich(teile([...B1, ...setzen(B, 900, 300), ...setzen(C, 1700, 90)]).map(kurz), [SA, SB, SC], 'drei nebeneinander, versetzt');
gleich(teile([...B1, ...setzen(B, 60, 1000), ...setzen(C, 60, 1900)]).map(kurz), [SA, SB, SC], 'drei untereinander');
gleich(teile([...B1, ...setzen(B, 60, 1000), ...setzen(C, 1200, 400)]).map(kurz), [SA, SB, SC], 'zwei links, einer rechts');
gleich(teile([...setzen(A, 60, 40, 700, 26, 25), ...setzen(B, 900, 60, 700, 26, -25)]).map(kurz), [SA, SB], 'schief aufgelegt');
{ let z = 7, richtig = 0, falsch = 0, alle = 0; const zittern = l => l.map(w => { z = (z * 16807) % 2147483647; return { ...w, y: w.y + (z % 9) - 4 }; }), soll3 = JSON.stringify([SA, SC, SB]);
  for (let r = 0; r < 20; r++) for (const s of [-30, -20, -10, -5, 0, 5, 10, 20, 30]) { const e = teile(zittern([...setzen(A, 60, 40, 700, 26, s), ...setzen(B, 900, 60, 700, 26, s), ...setzen(C, 60, 1100, 700, 26, s)])).map(kurz); alle++; if (JSON.stringify(e) === soll3) richtig++; if (e.some(x => x[3] && ![513, 520, 575].includes(x[0]))) falsch++; }
  soll(falsch === 0, `ungenaue Lage: nie ein falscher Betrag als sicher (${falsch} von ${alle})`); soll(richtig / alle > 0.95, `ungenaue Lage und schief: fast alle ganz richtig (${richtig} von ${alle}), der Rest wird gefragt`); }
gleich(teile(setzen(C, 60, 40)).map(kurz), [SC], 'Kartenbeleg unter dem Bon ist kein zweiter Einkauf');
gleich(teile(setzen(C.slice(0, 13), 60, 40), setzen(C.slice(14), 60, 40)).map(t => kurz(t)[0]), [575], 'Kartenbeleg auf eigener Seite auch nicht');
gleich(teile(setzen(A.slice(0, 5), 60, 40), setzen(A.slice(5), 60, 40)).map(kurz), [SA], 'langer Bon über zwei Seiten bleibt einer');
gleich(teile(setzen(B, 60, 40), setzen(B, 60, 40)).length, 2, 'zwei gleiche Bons bleiben zwei (gezählt wird erst nach der Frage)');
{ const l = Array.from({ length: 40 }, (_, i) => setzen(bon(`LADEN ${i}`, [['DING', 100 + i], ['SACHE', 200]], i % 2 ? 'bar' : 'karte'), 60, 40)); gleich(teile(...l).map(t => kurz(t)[0]), l.map((_, i) => 300 + i), 'vierzig Bons im Stapel, jeder für sich'); }
soll(H.stapelVerdacht(text(A) + '\n' + text(B)) && !H.stapelVerdacht(text(A)), 'Verdacht nur bei zwei Endsummen');

// ---------- Prüfcode ----------
const code = (z, v = 'Beleg^0.00_5.13_0.00_0.00_0.00^') => `V0;MUSTER-KASSE-1;Kassenbeleg-V1;${v}${z};123;456;2026-12-03T09:15:00.000Z;2026-12-03T09:15:02.000Z;ecdsa-plain-SHA256;unixTime;MUSTER==;MUSTERKEY==`;
gleich(H.codeLesen(code('5.13:Bar')), { cent: 513, zahlart: 'bar', tag: '2026-12-03' }, 'Prüfcode: bar'); gleich(H.codeLesen(code('10.00:Bar_7.50:Unbar'))?.zahlart, 'gemischt', 'Prüfcode: bar und Karte');
gleich(H.codeLesen(code('5.13:Unbar:EUR'))?.zahlart, 'karte', 'Prüfcode: Karte'); gleich([H.codeLesen(code('5.13:Bar:CHF')), H.codeLesen('https://example.test/'), H.codeLesen('BCD;002;1;SCT;;;;'), H.codeLesen(code('x'))], [null, null, null, null], 'fremde Codes zählen nicht');
{ const b = H.bonAuswerten('MARKT MUSTER\nSUMME ?,??\nTSE Signatur 12\nKasse 1', heute), c = H.codeLesen(code('5.13:Bar')); soll(c && H.bonKlar(H.bonMitCode(b, c, heute)), 'unlesbare Summe: der Prüfcode macht den Bon klar');
  const a = H.bonAuswerten(text(B), heute); soll(c && !H.bonKlar(H.bonMitCode(a, c, heute)), 'Bon und Code nennen verschiedene Beträge: Frage'); }

// ---------- Mitteilungen der Bank-App ----------
{ const zeit = new Date(2026, 11, 24, 18, 30).getTime(), M = (text, titel = 'Kartenzahlung autorisiert') => { const r = H.meldungLesen({ id: 'x', titel, text, zeit }); return r && [r.cent, r.laden, r.tag]; };
  for (const [t, s, k] of [['24.12.2026 18:30 129,00 EUR, MARKT BEISP', [12900, 'MARKT BEISP', '2026-12-24']], ['12,34 EUR, MARKT BEISP, Musterstadt, 24.12.2026, 18:29', [1234, 'MARKT BEISP', '2026-12-24']], ['1.234,56 EUR, H&M 123, Musterstadt, 23.12.2026', [123456, 'H&M 123', '2026-12-23']], ['Sie haben 7,99 € bei Bäckerei Muster bezahlt.', [799, 'Bäckerei Muster', '2026-12-24'], 'Bank'], ['Zahlung über 45.00 EUR an TANKE MUSTER am 24.12. autorisiert', [4500, 'TANKE MUSTER', '2026-12-24'], 'Kreditkarte'], ['€ 3,20 KIOSK MUSTER · 18:20', [320, 'KIOSK MUSTER', '2026-12-24']], ['5,00 EUR, dm, Musterstadt, 24.12.26', [500, 'dm', '2026-12-24']], ['EUR 8,50 Parkhaus Mitte 24.12.2026', [850, 'Parkhaus Mitte', '2026-12-24']], ['9,10 EUR', [910, '', '2026-12-24']]]) gleich(M(t, k), s, `Mitteilung „${t}“`);
  for (const [t, k] of [['12,34 EUR, MARKT', 'Kartenzahlung abgelehnt'], ['Ihre TAN 123456 für 12,34 EUR Kartenzahlung', 'TAN'], ['12,34 USD, SHOP'], ['12,34 EUR (13,50 EUR), SHOP'], ['Jetzt 50,00 EUR sichern mit Visa', 'Neuigkeiten'], ['1.200,00 EUR Gehalt', 'Geldeingang'], ['Storno Kartenzahlung 12,34 EUR'], ['Bargeldauszahlung 50,00 EUR mit Karte', 'Konto'], ['1 624,38 EUR, MARKT BEISP, Musterstadt, 24.12.2026'] /* Leerzeichen als Tausender: nie 624,38 (0.9.72) */]) gleich(M(t, k), null, `keine Zahlung: „${k || ''} ${t}“`);
  const k = (id, am, cent, name) => ({ id, am, cent, name }), z = { cent: 1234, laden: 'MARKT BEISP', tag: '2026-12-24' }; gleich(H.zurMeldung(z, [k('a', '2026-12-24', -1234, 'Supermarkt am Platz')]), { id: 'a', offen: null }, 'ein Einkauf mit dem Betrag: der ist es, auch mit anderem Namen'); gleich(H.zurMeldung(z, [k('a', '2026-12-24', -1234, 'Kiosk'), k('b', '2026-12-24', -1234, 'Markt Beispiel')]).id, 'b', 'zwei: der Name entscheidet');
  gleich(H.zurMeldung(z, [k('a', '2026-12-24', -1234, 'Kiosk'), k('b', '2026-12-23', -1234, 'Imbiss')]), { id: null, offen: 'a' }, 'zwei ohne passenden Namen: Frage'); gleich(H.zurMeldung(z, [k('a', '2026-12-20', -1234, 'Markt Beispiel')]).id, null, 'vier Tage daneben ist ein anderer Einkauf');
  // dieselbe Liste prüft BankMeldungenTest.java; hier zählt, was am Ende eine Buchung würde
  const les = s => s.replace(/\\u([0-9a-f]{4})/g, (_, x) => String.fromCharCode(parseInt(x, 16))), l = fs.readFileSync(new URL('./bank-mitteilungen.tsv', import.meta.url), 'utf8').split('\n').filter(x => x && !x.startsWith('#')).map(x => x.split('\t').map(les)); soll(l.filter(x => x[0] === 'nein').length > 200 && l.filter(x => x[0] === 'ja').length > 20, 'Liste der Mitteilungen ist da');
  const falsch = l.filter(([ja, titel, text, laden]) => { const p = GEGEN === '5' ? { titel, text } : H.pruefen(titel, text), r = H.meldungLesen({ id: 'x', titel, text, zeit }); return ja === 'nein' ? p || r : !p || (laden === '-' ? r : !r || (laden !== '*' && r.laden !== laden)) || /(?<!\d)\d{4,8}(?!\d)/.test(`${p.titel} ${p.text}`.replace(/\d{1,2}\.\d{1,2}\.\d{4}|\d{4}-\d\d-\d\d|\d+[.,]\d{2}(?!\d)/g, '')); });
  gleich(falsch.map(x => x.join(' | ').slice(0, 120)), [], 'Mitteilungen: nur abgeschlossene Kartenzahlungen, nie ein Code, nie eine lange Zahl');
  const n = (z, um, x) => H.nochmal({ cent: 500, laden: 'IMBISS', tag: '2026-12-24', genau: true, ...z }, um, [{ id: 'a', am: '2026-12-24', cent: -500, laden: 'IMBISS', zeit: 1000, ...x }]), T = 3600000;
  gleich([n({}, 9e8), n({ cent: 501 }, 1000), n({ laden: 'KIOSK' }, 1000), n({ laden: '' }, 1000), n({ tag: '2026-12-25' }, 1000), n({ tag: '2026-12-25', genau: false }, 1000 + 2 * T), n({ tag: '2026-12-25', genau: false }, 1000 + 20 * T)], ['a', null, null, 'a', null, 'a', null], 'noch einmal gemeldet: gleicher Laden, Betrag und Tag, über Mitternacht nur ohne eigenen Tag'); }

// ---------- Karte auf dem Bon (0.9.80): nur eine verdeckt gedruckte Nummer, nur die letzten vier Ziffern ----------
for (const [z, k, was] of [['Kartennr. ############1234', '1234', 'Rauten'], ['XXXX XXXX XXXX 5678', '5678', 'X mit Lücken'], ['VISA ****4321', '4321', 'Sterne'], ['Karte ............8765', '8765', 'Punkte'], ['672512######1234 gueltig bis 12/28', '1234', 'Anfang gedruckt'], ['Kundenkarte ########1111', undefined, 'Kundenkarte zählt nicht'], ['TA-Nr. 004711 BNr. 1234', undefined, 'andere Nummern zählen nicht'], ['IBAN DE** **** **** 1234', undefined, 'IBAN zählt nicht'], ['####1234\n####5678', undefined, 'zwei Karten: keine']]) gleich(H.karteVon(z.split('\n')), k, `Karte: ${was}`);
// ---------- Monat übergeben (0.9.80): Steuer nur, soweit sie auf dem Bon steht ----------
{ const art = [['Milch', 129, 'B'], ['Kaffee', 599, 'B'], ['Stifte', 499, 'A'], ['Tuecher', 129, 'A']], zu = (wahl, l = art) => l.map(([n, c]) => ({ n, a: 1, c, ...(wahl.includes(n) ? { f: 1 } : {}) })), summe = w => art.filter(x => w.includes(x[0])).reduce((a, x) => a + x[1], 0);
  const kopf = 'MARKT BEISPIEL\nMilch 1,29 B\nKaffee 5,99 B\nStifte 4,99 A\nTuecher 1,29 A\nSUMME EUR 13,56\n', block = 'A 19,00% 5,28 1,00 6,28\nB 7,00% 6,80 0,48 7,28\n', st = (t, w, l) => H.steuerVomBon(t, 1356, l || zu(w), summe(w));
  gleich(st(kopf + block, ['Milch', 'Kaffee', 'Stifte', 'Tuecher']), [{ satz: 19, bruttoCent: 628 }, { satz: 7, bruttoCent: 728 }], 'ganzer Bon: beide Sätze aus dem Steuerblock');
  gleich(st(kopf + block, ['Kaffee', 'Stifte']), [{ satz: 19, bruttoCent: 499 }, { satz: 7, bruttoCent: 599 }], 'ein Teil: je Artikel über das Zeichen am Betrag');
  gleich(st(kopf + block, ['Milch']), [{ satz: 7, bruttoCent: 129 }], 'gleicher Betrag, anderer Satz: der Name entscheidet');
  gleich(st(kopf + 'MwSt 19% 1,00 Netto 5,28 Brutto 6,28\nMwSt 7% 0,48 Netto 6,80 Brutto 7,28', ['Kaffee']), null, 'ohne Zeichen am Steuerblock lässt sich ein Teil nicht zuordnen');
  gleich(st(kopf + 'A 19,00% 5,28 1,00 6,28\n', ['Kaffee']), null, 'fehlt ein Satz im Block, gibt es keine Angabe');
  gleich(st(kopf, ['Kaffee']), null, 'kein Steuerblock, keine Angabe');
  gleich(st(kopf.replace('Kaffee 5,99 B', 'Kaffee 5,99 A') + block, ['Kaffee']), null, 'Zeichen und Block passen nicht zusammen: keine Angabe');
  gleich(H.steuerVomBon('KIOSK\nStifte 11,90\nSUMME 11,90\n19% MwSt 1,90', 1190, zu([], [['Stifte', 1190]]).map(x => ({ ...x, f: 1 })), 1190), [{ satz: 19, bruttoCent: 1190 }], 'ein Satz, nur die Steuer gedruckt');
  gleich(H.steuerVomBon('KIOSK\nStifte 11,90\nSUMME 11,90\n19% MwSt 1,30', 1190, [], 1190), null, 'verlesene Steuer: keine Angabe');
  const d = H.firmaDatei('2026-12', [{ gid: 'b', datum: '2026-12-09', cent: 5, gesamtCent: 9, text: 'x', wo: 'bank' }, { gid: 'a', datum: '2026-12-02', cent: 7, gesamtCent: 7, text: 'y', wo: 'bargeld' }], 'jetzt'); gleich([d.art, d.fassung, d.summeCent, d.posten.map(x => x.gid)], ['portemonnaie-firma', 1, 12, ['a', 'b']], 'Firmendatei: eigene Art, nach Tag, Summe'); }
console.log(`${rot.length ? '🔴' : '🟢'} einkauf-rechnen: ${gruen} grün, ${rot.length} rot`); process.exit(rot.length ? 1 : 0);
