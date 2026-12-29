// Haushaltsbuch, Rechenteil (src/haushalt/): Stand, „nicht zugeordnet“, Regelmäßiges, Abgleich mit dem Auszug, Kassenbons. Ohne Browser, ohne Netz.
// Alle Läden, Beträge und Bons sind erfunden. Code 1 = etwas ist rot.
//   GEGEN=1  „gleicher Schlüssel = schon da“ wie bis 0.9.68 (zwei gleiche Einkäufe an einem Tag)   GEGEN=2  Betrag vom Bon wie bis 0.9.68
//   GEGEN=3  Kontostand ohne Starttag wie bis 0.9.68                                             GEGEN=4  Abgleich ohne Blick auf den Namen
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const GEGEN = process.env.GEGEN || '', w = fileURLToPath(new URL('..', import.meta.url));
const js = (await build({ stdin: { contents: `export * from './src/haushalt/rechnen.ts'; export * from './src/haushalt/regeln.ts'; export * from './src/haushalt/bon.ts'; export { parseEuroToCents } from './klone/bookledger/src/domain/money.js';`, resolveDir: w }, bundle: true, format: 'esm', write: false })).outputFiles[0].text;
const H = { ...(await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))) };
let gruen = 0; const rot = [];
const soll = (ok, was) => { if (ok) gruen++; else { rot.push(was); console.log('🔴', was); } };
const gleich = (a, b, was) => soll(JSON.stringify(a) === JSON.stringify(b), `${was} (${JSON.stringify(a)} statt ${JSON.stringify(b)})`);
if (GEGEN === '1') H.neueZeilen = (s, da) => { const m = new Set(da); return s.flatMap((x, i) => m.has(x) ? [] : (m.add(x), [i])); };
if (GEGEN === '3') H.standAm = (alle, wo, anker, bis, start = 0) => (anker[0]?.cent ?? start) + alle.filter(b => b.wo === wo && b.am <= bis).reduce((a, b) => a + b.cent, 0);
if (GEGEN === '4') { const alt = H.abgleichen; H.abgleichen = (u, o) => alt(u, o).map(p => ({ ...p, sicher: true })); }

// ---------- Stand ----------
let nr = 0; const B = (wo, am, cent, x = {}) => ({ id: 'b' + (++nr), wo, am, cent, titel: '', gegen: '', angelegt: `${am}T12:00:00.000Z`, stand: '', ...x });
{ const a = { cent: 100000, am: '2026-12-10', zeit: '2026-12-10T09:00:00.000Z', geschaetzt: true };
  const l = [B('k', '2026-12-05', -5000), B('k', '2026-12-10', -1000, { angelegt: '2026-12-10T08:00:00.000Z' }), B('k', '2026-12-10', -2000, { angelegt: '2026-12-10T18:00:00.000Z' }), B('k', '2026-12-12', -3000), B('bar', '2026-12-12', -700)];
  gleich(H.standAm(l, 'k', [a], '2026-12-31'), 95000, 'Start: nur was nach dem Eingeben kam, zählt');
  gleich(H.standAm(l, 'k', [a], '2026-12-09'), 101000, 'vor dem Start rückwärts gerechnet');
  gleich(H.standAm(l, 'k', [a], '2026-12-04'), 106000, 'noch weiter zurück');
  gleich(H.standAm(l, 'bar', [], '2026-12-31', 0), -700, 'ohne Start wie bisher: alles zusammen');
  gleich(H.nichtZugeordnet(l, 'k', [a]), [], 'der Start erklärt sich selbst');
  const n = { cent: 80000, am: '2026-12-20', zeit: '2026-12-20T09:00:00.000Z' };
  gleich(H.standAm(l, 'k', [a, n], '2026-12-31'), 80000, 'nachgetragener Stand gilt');
  gleich(H.nichtZugeordnet(l, 'k', [a, n]), [{ am: '2026-12-20', cent: -15000 }], 'der Rest steht als nicht zugeordnet da');
  const spaet = [...l, B('k', '2026-12-15', -10000, { angelegt: '2026-12-22T09:00:00.000Z' })];
  gleich(H.standAm(spaet, 'k', [a, n], '2026-12-31'), 80000, 'später nachgetragene Buchung ändert den Stand nicht noch einmal');
  gleich(H.nichtZugeordnet(spaet, 'k', [a, n]), [{ am: '2026-12-20', cent: -5000 }], 'sie macht den Rest kleiner');
  gleich(H.nichtZugeordnet([...spaet, B('k', '2026-12-16', -5000, { angelegt: '2026-12-22T09:00:00.000Z' })], 'k', [a, n]), [], 'alles erklärt: kein Rest');
  const z = { cent: 70000, am: '2026-12-20', zeit: '2026-12-24T09:00:00.000Z', auszug: true };
  gleich(H.standAm([B('k', '2026-12-19', -2500, { stand: 'vorgemerkt' }), B('k', '2026-12-18', -1000)], 'k', [z], '2026-12-31'), 67500, 'vorgemerkte Karte fehlt im Auszug und zählt weiter');
  // Summe über alle Monate geht auf: Anfang + Bewegung + Rest = Ende
  const alle = spaet, k = [a, n], anf = H.standAm(alle, 'k', k, '2026-11-30'), end = H.standAm(alle, 'k', k, '2026-12-31');
  gleich(end - anf, alle.filter(b => b.wo === 'k').reduce((s, b) => s + b.cent, 0) + H.nichtZugeordnet(alle, 'k', k).reduce((s, r) => s + r.cent, 0), 'Monat geht auf: Anfang + Buchungen + Rest = Ende'); }
// ---------- Regelmäßig ----------
{ const r = { id: 'r1', name: 'Miete Beispiel', cent: -50000, takt: 1, tag: 31, wo: 'k', fach: 'wohnen', ab: '2026-11-15' };
  gleich(H.faellig(r, r.ab, '2027-03-31'), ['2026-11-30', '2026-12-31', '2027-01-31', '2027-02-28', '2027-03-31'], 'der 31. in kurzen Monaten');
  gleich(H.faellig({ ...r, takt: 3, monat: 2, tag: 15 }, '2026-11-15', '2027-06-30'), ['2027-02-15', '2027-05-15'], 'vierteljährlich, der Tag des Eintragens zählt nicht');
  gleich(H.faellig({ ...r, takt: 12, monat: 1, tag: 1 }, '2026-11-15', '2028-02-01'), ['2027-01-01', '2028-01-01'], 'jährlich');
  gleich(H.faellig({ ...r, bis: '2026-12-31' }, r.ab, '2027-03-31').length, 2, 'beendet: danach nichts mehr');
  const e = H.erzeugen([r], [], new Set(), '2026-12-31'); gleich(e.map(x => [x.am, x.cent, x.stand]), [['2026-11-30', -50000, 'geschaetzt'], ['2026-12-31', -50000, 'geschaetzt']], 'bis heute als „geschätzt“ erzeugt');
  gleich(H.erzeugen([r], [B('k', '2026-12-30', -51000, { regel: 'r1:2026-12' })], new Set(['r1:2026-11']), '2026-12-31').length, 0, 'ersetzt oder weggenommen: nicht noch einmal');
  gleich(H.erwartet([r], [], new Set(), '2026-12-24', '2026-12').map(x => x.am), ['2026-12-31'], 'erwartet in diesem Monat');
  gleich(H.jeMonat({ cent: -14880, takt: 12 }), -1240, 'Jährliches auf zwölf Monate'); }
// ---------- Fächer ----------
{ const f = [...H.FAECHER_START.map(x => ({ ...x }))]; f.find(x => x.id === 'kleidung').ziel = 'anschaffungen';
  gleich(H.fachZiel(f, 'kleidung'), 'anschaffungen', 'zusammengelegtes Fach führt aufs Ziel'); gleich(H.fachZiel(f, 'weg'), 'sonstiges', 'unbekanntes Fach ist Sonstiges');
  const m = H.monatsBlick([B('k', '2026-12-02', -1000, { fach: 'kleidung' }), B('bar', '2026-12-03', -500, { fach: 'lebensmittel' }), B('k', '2026-12-04', -20000, { umbuchung: true }), B('bar', '2026-12-04', 20000, { umbuchung: true }), B('k', '2026-12-05', 150000), B('k', '2026-11-05', -9)], f, '2026-12', b => b.fach);
  gleich([m.ein, m.aus, m.uebrig, m.faecher.anschaffungen, m.faecher.lebensmittel.n], [150000, 1500, 148500, { cent: 1000, n: 1 }, 1], 'Monat: Geldabheben ist weder Ausgabe noch Einnahme');
  for (const [t, z] of [['EDEKA Beispiel, Musterort', 'lebensmittel'], ['JET-SB-Tankstel, Musterort', 'auto'], ['Muster Apothe, Musterstadt', 'gesundheit'], ['Beispiel Parkhaus GmbH', 'auto'], ['dm-drogerie markt', 'haushalt'], ['Stadtwerke Beispiel Strom', 'wohnen'], ['Haftpflicht Muster', 'vertraege'], ['Gasthaus Beispiel', 'freizeit'], ['Xyz Beispiel', 'sonstiges'], ['Handyvertrag Beispiel', 'vertraege'], ['Möbelhaus Muster', 'anschaffungen']]) gleich(H.fachFuer(t), z, `Fach für „${t}“`);
  gleich(H.fachFuer('Xyz Beispiel, Ort 2', { [H.ladenSchluessel('Xyz Beispiel, Ort 1')]: 'freizeit' }), 'freizeit', '„Immer so“ geht vor'); gleich(H.fachFuer('EDEKA Beispiel', { constructor: 'x' }), 'lebensmittel', 'fremde Schlüssel im Gelernten stören nicht'); }
// ---------- Auszug ----------
{ const s = ['k|2026-12-03|-250|baecker', 'k|2026-12-03|-250|baecker', 'k|2026-12-04|-100|kiosk'];
  gleich(H.neueZeilen(s, []), [0, 1, 2], 'zwei gleiche Einkäufe am selben Tag bleiben zwei'); gleich(H.neueZeilen(s, s), [], 'derselbe Auszug noch einmal: nichts neu'); gleich(H.neueZeilen(s, [s[0]]), [1, 2], 'einer war schon da');
  const U = (am, cent, gegen, titel = '') => ({ am, cent, gegen, titel });
  const o = [B('k', '2026-12-03', -4230, { id: 'markt', titel: 'Supermarkt Beispiel' }), B('k', '2026-12-05', -1000, { id: 'zehn', titel: 'Bäckerei Muster' }), B('k', '2026-12-06', -1500, { id: 'leer', titel: 'Ausgabe' }), { ...B('k', '2026-12-03', -50000, { id: 'miete', titel: 'Miete' }), erzeugt: true }, { ...B('k', '2026-12-02', -6500, { id: 'strom', titel: 'Stadtwerke' }), erzeugt: true }];
  const p = H.abgleichen([U('2026-12-05', -4230, 'SUPERMARKT BEISPIEL SAGT DANKE'), U('2026-12-06', -1000, 'Handyaufladung Xyz'), U('2026-12-08', -1500, 'Irgendwo Laden'), U('2026-12-01', -51250, 'Vermieter Muster', 'Miete Dezember'), U('2026-12-04', -7110, 'Stadtwerke Beispiel'), U('2026-12-05', 4230, 'Supermarkt Beispiel')], o);
  const f = i => p.find(x => x.umsatz === i);
  gleich([f(0)?.buchung, f(0)?.sicher], ['markt', true], 'gleicher Betrag, gleicher Name: eine Buchung'); gleich([f(1)?.buchung, f(1)?.sicher], ['zehn', false], 'gleicher Betrag, anderer Name: die App fragt, nie still');
  gleich([f(2)?.buchung, f(2)?.sicher], ['leer', true], '„Ausgabe“ ohne Namen passt zum Laden'); gleich([f(3)?.buchung, f(3)?.sicher], ['miete', true], 'geschätzte Miete durch die echte ersetzt'); gleich(f(4)?.buchung, 'strom', 'geschätzter Strom, anderer Betrag, gleicher Name'); gleich(f(5), undefined, 'eine Gutschrift ist nie der Einkauf');
  gleich(H.abgleichen([U('2026-12-05', -500, 'Kiosk Beispiel'), U('2026-12-05', -500, 'Kiosk Beispiel')], [B('k', '2026-12-05', -500, { titel: 'Kiosk Beispiel' })]).length, 1, 'eine Buchung nur für eine Zeile');
  gleich(H.abgleichen([U('2026-12-25', -500, 'Kiosk Beispiel')], [B('k', '2026-12-05', -500, { titel: 'Kiosk Beispiel' })]).length, 0, 'zwanzig Tage später ist ein anderer Einkauf'); }
{ const k = 'x|2026-12-24|-2000|kartenzahlung';
  gleich(H.neueZeilen([k, k], [k], ['Tankstelle Probe', 'dm Filiale'], ['dm Filiale']), [0], 'gleicher Zweck, gleicher Betrag, anderer Laden: der andere ist neu, gleich in welcher Reihenfolge');
  gleich(H.neueZeilen([k], [k], ['MARKT PROBE'], ['Markt Probe GmbH']), [], 'derselbe Laden, anders geschrieben: nicht noch einmal');
  gleich(H.neueZeilen([k], [k], ['Kiosk Musterstadt'], ['Drogerie Musterstadt']), [0], 'nur der Ort ist gleich: zwei Einkäufe');
  gleich(H.neueZeilen([k], [k], [''], ['Markt Probe']), [], 'Empfänger fehlt in einem Format: nicht noch einmal'); }
// ---------- Kassenbons ----------
const HEUTE = '2026-12-24';
const alt = text => { const z = t => H.parseEuroToCents(t), a = [...text.matchAll(/(\d{1,4}(?:\.\d{3})*,\d{2})/g)].map(m => ({ cent: z(m[1]), i: m.index })), wo = [...text.toLowerCase().matchAll(/summe|gesamt|zu zahlen|total|betrag/g)].map(m => m.index); for (const w2 of wo) { const x = a.find(y => y.i > w2 && y.i - w2 < 60); if (x && x.cent > 0) return x.cent; } return a.reduce((m, x) => x.cent > m ? x.cent : m, 0) || null; };
const lies = t => { const r = H.bonAuswerten(t, HEUTE); return GEGEN === '2' ? { ...r, cent: alt(t), summeSicher: true } : r; };
const de = c => (c / 100).toFixed(2).replace('.', ',');
const bons = []; // [Name, Text, Cent, Zahlart, Tag, soll ohne Frage gehen]
{ const laeden = ['MARKT BEISPIEL', 'Bäckerei Muster', 'DROGERIE BEISPIEL GMBH', 'Getränke Probe', 'KIOSK AM TEST', 'Hofladen Muster', 'BAUMARKT PROBE', 'Buchladen Beispiel', 'TANKSTELLE MUSTER', 'Imbiss Probe'];
  const zahl = [ // so enden Bons: Text je Zahlart
    ['karte', c => `Geg. girocard EUR ${de(c)}`], ['karte', c => `Kartenzahlung\nBetrag EUR ${de(c)}\nkontaktlos\nTA-Nr 004711`], ['karte', c => `VISA DEBIT\nBetrag: ${de(c)} EUR\nGenehmigungs-Nr. 123456`], ['karte', c => `EC-Karte ${de(c)}\nRückgeld 0,00`],
    ['bar', c => `Bar ${de(Math.ceil(c / 1000) * 1000 + 1000)}\nRückgeld ${de(Math.ceil(c / 1000) * 1000 + 1000 - c)}`], ['bar', c => `Gegeben BAR EUR ${de(c)}`], ['bar', c => `Geg. BAR EUR ${de(5000 + c)}\nZurück EUR ${de(5000)}`]];
  let i = 0; for (const [art, ende] of zahl) for (const summeWort of ['SUMME EUR', 'Zu zahlen', 'Gesamtbetrag', 'S U M M E', 'TOTAL €']) { const c1 = 119 + i * 37, c2 = 250 + i * 53, c = c1 + c2, l = laeden[i % laeden.length], tt = String(1 + i % 23).padStart(2, '0');
    bons.push([`${l} · ${summeWort} · ${art}`, `${l}\nMusterstraße 1\n12345 Musterort\nTel. 0123 456789\nArtikel A ${de(c1)} B\nArtikel B ${de(c2)} A\n${summeWort} ${de(c)}\n${ende(c)}\nMwSt B 7,0% ${de(c1)} ${de(Math.round(c1 * 0.065))}\nBon-Nr. 4711 Kasse 3\n${tt}.12.2026 14:3${i % 10}\nVielen Dank für Ihren Einkauf`, c, art, `2026-12-${tt}`, true]); i++; } }
bons.push(
  ['Zwischensumme und Rabatt', 'MARKT BEISPIEL\nBrot 3,50 B\nKaffee 20,00 B\nZwischensumme 23,50\nRabatt -3,50\nSUMME EUR 20,00\nBar gegeben 50,00\nRückgeld 30,00\nBon 12 Kasse 1\n03.12.2026 10:15', 2000, 'bar', '2026-12-03', true],
  ['Leergut und Gewicht', 'MARKT BEISPIEL\nH-MILCH 3,5% 1,19 B\nBANANEN\n0,842 kg x 1,79 EUR/kg 1,51 B\nLEERGUT -3,25 A\nKAFFEE 6,49 B\nSUMME EUR 5,94\nGeg. girocard EUR 5,94\nBeleg-Nr. 77\n04.12.26 09:01', 594, 'karte', '2026-12-04', true],
  ['Summe in der Zeile darunter', 'Bäckerei Muster\n2 x Brötchen 0,90\nBrot 3,40\nSUMME\n4,30 EUR\nBAR 5,00\nZurück 0,70\nKasse 2\n05.12.2026 07:40', 430, 'bar', '2026-12-05', true],
  ['Tanken', 'TANKSTELLE MUSTER\nSuper E10\n31,05 l x 1,749 EUR/l\nSumme EUR 54,31\nVISA EUR 54,31\nBeleg 881\n06.12.2026 18:22\nMwSt 19% 8,67', 5431, 'karte', '2026-12-06', true],
  ['nur Netto und Brutto', 'Laden Beispiel\nWare 100,00\nNettobetrag 100,00\nMwSt 19% 19,00\nGesamtbetrag 119,00\nBezahlt mit Karte 119,00\nQuittung\n07.12.2026', 11900, 'karte', '2026-12-07', true],
  ['Tausenderpunkt', 'MÖBEL PROBE\nSofa 1.299,00\nTisch 200,00\nSUMME 1.499,00\nEC-Karte 1.499,00\nBon 5\n08.12.2026 12:00', 149900, 'karte', '2026-12-08', true],
  ['Punkt statt Komma', 'KIOSK AM TEST\nZeitung 2.20\nKaugummi 1.10\nSUMME EUR 3.30\nBAR 5.00\nRUECKGELD 1.70\nKasse 1 Bon 9\n09.12.2026 08:00', 330, 'bar', '2026-12-09', true]);
// Unklare: hier MUSS gefragt werden (Tag, Zahlart, Summe fehlt oder widerspricht sich)
const fragen = [
  ['Endsumme ohne Bestätigung', 'MARKT BEISPIEL\nSUMME EUR 18,42\nBon 3 Kasse 1\n03.12.2026 10:15\nkontaktlos'], ['ohne Zahlart', 'MARKT BEISPIEL\nA 1,00\nB 2,00\nSUMME 3,00\nBon 3 Kasse 1\n03.12.2026 10:15'],
  ['ohne Datum', 'MARKT BEISPIEL\nA 1,00\nB 2,00\nSUMME 3,00\nBAR 3,00\nBon 3 Kasse 1'], ['bar und Karte gemischt', 'MARKT BEISPIEL\nA 10,00\nB 20,00\nSUMME 30,00\nBar 10,00\ngirocard 20,00\nBon 3\n03.12.2026 10:15'],
  ['Rückgabe', 'MARKT BEISPIEL\nRETOURE\nHose -29,90\nSUMME -29,90\nKartenzahlung -29,90\nBon 3\n03.12.2026'], ['Summe verlesen (8 statt 3)', 'MARKT BEISPIEL\nA 1,30\nB 2,00\nSUMME 8,30\nBAR 5,00\nRückgeld 1,70\nBon 3\n03.12.2026 10:15'],
  ['zwei Bons auf einem Blatt', 'MARKT BEISPIEL\nA 1,00\nB 2,00\nSUMME 3,00\nBAR 3,00\nBon 3\n03.12.2026 10:15\nBÄCKEREI MUSTER\nC 1,50\nD 1,00\nSUMME 2,50\nBAR 2,50\nBon 8\n03.12.2026 11:00'],
  ['altes Datum', 'MARKT BEISPIEL\nA 1,00\nB 2,00\nSUMME 3,00\nBAR 3,00\nBon 3\n03.12.2019 10:15'], ['Datum in der Zukunft', 'MARKT BEISPIEL\nA 1,00\nB 2,00\nSUMME 3,00\nBAR 3,00\nBon 3\n03.12.2028 10:15'], ['Kunden- statt Zahlkarte', 'MARKT BEISPIEL\nA 1,00\nB 2,00\nSUMME 3,00\nKundenkarte Nr. 1234\nBon 3 Kasse 2\n03.12.2026 10:15']];
gleich([H.bonAuswerten(bons[20][1].replace(/\n/g, ' '), HEUTE).cent, H.bonKlar(H.bonAuswerten(bons[20][1].replace(/\n/g, ' '), HEUTE))], [null, false], 'Text ohne Zeilen: kein Betrag statt eines falschen');
const keine = [['Rechnung', 'Firma Beispiel\nRechnung Nr. 12\nGesamtbetrag 119,00 EUR\nBitte überweisen Sie bis 31.12.2026\nMwSt 19%\n03.12.2026'], ['Angebot', 'Angebot\nGesamtsumme 500,00\nMwSt 19%\nKasse\n03.12.2026'], ['Kontoauszug', 'Kontoauszug\nKartenzahlung 12,00\nSumme 12,00\n03.12.2026'], ['Brief', 'Sehr geehrte Damen und Herren, die Summe von 12,00 EUR ist eingegangen.'], ['leer', ''], ['Gehalt', 'Gehaltsabrechnung\nGesamtbrutto 2.000,00\nSteuer\nZu zahlen 1.500,00\n03.12.2026 10:00']];
let ohneFrage = 0; const falsch = [];
for (const [name, text, cent, art, tag, klar] of bons) { const r = lies(text), k = H.bonKlar(r); if (k) { ohneFrage++; if (r.cent !== cent || r.zahlart !== art || r.tag !== tag) falsch.push(`${name}: ${r.cent}/${r.zahlart}/${r.tag} statt ${cent}/${art}/${tag}`); } else if (klar) rot.push(`${name}: hätte ohne Frage gehen sollen (${r.grund || r.zahlart + ' ' + r.tag + ' ' + r.istBon})`); if (r.cent !== cent) falsch.push(`${name}: vorgeschlagen ${r.cent} statt ${cent}`); }
for (const [name, text] of fragen) { const r = lies(text); if (H.bonKlar(r)) falsch.push(`${name}: ohne Frage gezählt (${r.cent}, ${r.zahlart}, ${r.tag})`); if (!r.istBon) rot.push(`${name}: nicht als Bon erkannt`); }
for (const [name, text] of keine) if (lies(text).istBon) falsch.push(`${name}: für einen Bon gehalten`);
falsch.concat(rot.slice()).forEach(x => console.log('🔴', x)); for (const f of falsch) rot.push(f);
soll(bons.length + fragen.length + keine.length >= 58, 'genug Bons');
soll(falsch.length === 0, `kein falscher Betrag ohne Nachfrage (${falsch.length} falsch)`); soll(ohneFrage >= bons.length * 0.95, `klare Bons gehen ohne Frage (${ohneFrage} von ${bons.length})`);
// Leerzeichen als Tausender (0.9.72): bis 0.9.71 wurden aus „1 624,38“ sichere 624,38
{ const k = (summe, karte) => H.bonAuswerten(`Markt Beispiel\nMusterweg 1\nKüche 1 500,00\nLampe 124,38\nSUMME EUR ${summe}\ngirocard EUR ${karte}\n24.12.2026 12:30\nBon-Nr. 4711\nVielen Dank`, HEUTE), a = k('1 624,38', '1 624,38'), b = k('1 624,38', '624,38'), c = k('1.624,38', '1 624,38');
  gleich([a.cent, a.summeSicher], [162438, true], '„1 624,38“ ist 1.624,38, bestätigt durch die Karte'); soll(!(b.summeSicher && b.cent === 62438) && !b.summeSicher, 'Summe „1 624,38“, Karte 624,38: nichts ist sicher'); gleich([c.cent, c.summeSicher], [162438, true], 'mit Punkt und mit Leerzeichen ist derselbe Betrag');
  const e = H.bonAuswerten('Stadtwerke Beispiel\nKasse 2\nVerbrauch gesamt 1.318,75 kWh\nSumme 45,00 EUR\nBar 50,00\nRückgeld 5,00\n24.12.2026 12:30', HEUTE); gleich([e.cent, e.summeSicher], [4500, true], '„Verbrauch gesamt 1.318,75 kWh“ ist kein Betrag'); gleich(H.bonAuswerten('Stadtwerke Beispiel\nKasse 2\nVerbrauch gesamt 1.318,75 kWh\nVielen Dank\n24.12.2026 12:30', HEUTE).cent, null, 'nur ein Verbrauch: kein Betrag'); }
{ const k = t => { const e = H.bonAuswerten(`Markt Beispiel\nMusterweg 1\nBrot 25,00\nKäse 25,00\n${t}\n24.12.2026 12:30`, HEUTE); return [e.cent, e.summeSicher]; }; // 0.9.74: nach der ersten Summe kommt noch ein Abzug
  gleich([k('Summe 50,00\nLeergut -2,50\nZu zahlen 47,50'), k('Summe 50,00\nRabatt 5,00-\nPfand -1,00\nGesamt 44,00'), k('Summe 50,00\nLeergut -2,50\nZu zahlen 41,50')[1], k('Summe 50,00\nGesamt 50,00')], [[4750, true], [4400, true], false, [5000, true]], 'Pfand oder Rabatt nach der Summe: die kleinere gilt, wenn es aufgeht, sonst wird gefragt'); }
gleich([H.bonAuswerten(bons[0][1], HEUTE).laden, H.bonAuswerten(bons[1][1], HEUTE).laden], ['Markt Beispiel', 'Bäckerei Muster'], 'Laden vom Kopf des Bons');
{ const t0 = Date.now(); H.bonAuswerten('A 1,00\n'.repeat(3000) + '9'.repeat(5000) + '-'.repeat(5000), HEUTE); H.bonAuswerten(('1.'.repeat(4000) + ' ').repeat(2), HEUTE); soll(Date.now() - t0 < 500, `lange Texte halten nichts auf (${Date.now() - t0} ms)`); }
console.log(`${rot.length ? '🔴' : '🟢'} Haushaltsbuch, Rechenteil: ${gruen} grün, ${rot.length} rot · ${bons.length + fragen.length + keine.length} Bons, ${ohneFrage} ohne Frage`); process.exit(rot.length ? 1 : 0);
