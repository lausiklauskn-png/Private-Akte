// Erfundene Beispiel-Unterlagen für das Erklärvideo: Briefe als PDF (mit Textebene), ein Kassenbon als „Handyfoto“.
// Alles erfunden: Anna Beispiel, Musterweg 7, 12345 Musterstadt; Absender aus Musterstadt und Erfundenheim.
// Die Daten liegen fest um den 14.01.2027 (auf diesen Tag stellt aufnahme.mjs die Uhr der App).
//
//   node docs/erklaervideo/beispiel-bauen.mjs        → _roh/beispiel/*.pdf, bon-*.jpg, liste.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ZIEL = path.join(HIER, '_roh', 'beispiel');
const { chromium } = createRequire(import.meta.url)('playwright');

export const PERSON = { anrede: 'Frau', name: 'Anna Beispiel', strasse: 'Musterweg 7', ort: '12345 Musterstadt' };
const ABS = {
  stadtwerke: ['Stadtwerke Musterstadt', 'Kundenservice', 'Energieweg 2', '12345 Musterstadt'],
  lindenhof: ['Hausverwaltung Lindenhof GmbH', 'Ahornallee 12', '12345 Musterstadt'],
  autohaus: ['Autohaus Musterstadt GmbH', 'Werkstatt und Service', 'Am Ring 21', '12345 Musterstadt'],
  pruefstelle: ['Prüfstelle Musterstadt', 'Fahrzeugprüfung', 'Gewerbestraße 4', '12345 Musterstadt'],
  kfz: ['Beispiel Versicherung AG', 'Kraftfahrt', 'Postfach 40 50 60', '54321 Erfundenheim'],
  sonnenfeld: ['Sonnenfeld Versicherung AG', 'Postfach 10 20 30', '54321 Erfundenheim'],
  kasse: ['Krankenkasse Beispielland', 'Geschäftsstelle Musterstadt', 'Gesundweg 5', '12345 Musterstadt'],
  praxis: ['Praxis Dr. Mira Sonnberg', 'Allgemeinmedizin', 'Lindenstraße 40', '12345 Musterstadt'],
  zahnarzt: ['Zahnarztpraxis Dr. Hell', 'Marktplatz 8', '12345 Musterstadt'],
  finanzamt: ['Finanzamt Musterstadt', 'Am Steuerplatz 1', '12345 Musterstadt'],
  bank: ['Bank Erfundenheim eG', 'Marktstraße 3', '54321 Erfundenheim'],
  firma: ['Beispiel GmbH', 'Personalabteilung', 'Industrieweg 15', '12345 Musterstadt'],
  stadt: ['Stadt Musterstadt', 'Bürgeramt', 'Rathausplatz 1', '12345 Musterstadt'],
};

/* Jede Unterlage: Datei, Titel (wie ihn die Akte zeigt), Bereich, Art, Absender, Datum, Betreff, Absätze.
   frist/betrag stehen auch im Text; die Akte bekommt sie beim Vorbereiten in der Notiz mit (wie aus dem Datei-Organizer). */
export const BRIEFE = [
  { datei: 'Stadtwerke-Jahresabrechnung-Strom-2026.pdf', live: true, bereich: 'Haus & Wohnung', art: 'Rechnung', abs: 'stadtwerke', datum: '2027-01-11',
    betreff: 'Jahresabrechnung Strom 2026 – Kundennummer 40 117 225',
    text: ['Sehr geehrte Frau Beispiel,', 'für den Zeitraum 01.01.2026 bis 31.12.2026 haben wir Ihren Stromverbrauch abgerechnet. Zählernummer 1 EMH 00 7741 882, Zählerstand alt 18.412 kWh, Zählerstand neu 20.552 kWh.',
      'Verbrauch: 2.140 kWh. Kosten einschließlich Grundpreis: 812,40 Euro. Geleistete Abschläge: 726,00 Euro.', 'Es ergibt sich eine Nachzahlung von 86,40 Euro. Bitte überweisen Sie den Betrag bis zum 29.01.2027.',
      'Ihr neuer monatlicher Abschlag beträgt ab Februar 2027 74,00 Euro.'], betrag: '86,40', frist: '2027-01-29' },
  { datei: 'Nebenkostenabrechnung-2025.pdf', bereich: 'Haus & Wohnung', art: 'Rechnung', abs: 'lindenhof', datum: '2026-03-14',
    betreff: 'Nebenkostenabrechnung 2025 – Wohnung Musterweg 7, 2. OG links',
    text: ['Sehr geehrte Frau Beispiel,', 'anbei erhalten Sie die Abrechnung der Betriebskosten für den Zeitraum 01.01.2025 bis 31.12.2025. Die Kosten wurden nach Wohnfläche (62,5 m²) und nach Verbrauch verteilt.',
      'Heizung und Warmwasser: 912,60 Euro · Wasser und Abwasser: 286,15 Euro · Müllabfuhr: 171,40 Euro · Hausreinigung und Garten: 238,70 Euro.', 'Summe Ihres Anteils: 1.608,85 Euro. Geleistete Vorauszahlungen: 1.560,00 Euro. Es ergibt sich eine Nachzahlung von 48,85 Euro.'], betrag: '48,85' },
  // post: dieser Brief liegt nicht in der Akte, er hängt im Film an einer erfundenen Mail (postfach.mjs) und kommt von dort hinein
  { datei: 'Nebenkostenabrechnung-2026.pdf', post: true, bereich: 'Haus & Wohnung', art: 'Rechnung', abs: 'lindenhof', datum: '2027-01-12',
    betreff: 'Nebenkostenabrechnung 2026 – Wohnung Musterweg 7, 2. OG links',
    text: ['Sehr geehrte Frau Beispiel,', 'anbei erhalten Sie die Abrechnung der Betriebskosten für den Zeitraum 01.01.2026 bis 31.12.2026. Die Kosten wurden nach Wohnfläche (62,5 m²) und nach Verbrauch verteilt.',
      'Heizung und Warmwasser: 948,20 Euro · Wasser und Abwasser: 291,40 Euro · Müllabfuhr: 176,80 Euro · Hausreinigung und Garten: 241,10 Euro.', 'Summe Ihres Anteils: 1.657,50 Euro. Geleistete Vorauszahlungen: 1.620,00 Euro. Es ergibt sich eine Nachzahlung von 37,50 Euro. Bitte überweisen Sie den Betrag bis zum 12.02.2027.'], betrag: '37,50', frist: '2027-02-12' },
  { datei: 'Mietvertrag-Musterweg-7.pdf', bereich: 'Haus & Wohnung', art: 'Vertrag', abs: 'lindenhof', datum: '2021-06-01', betreff: 'Mietvertrag über Wohnraum – Musterweg 7, 2. OG links',
    seiten: [
      ['§ 1 Mietsache', 'Vermietet wird die Wohnung im 2. Obergeschoss links, Musterweg 7, 12345 Musterstadt, bestehend aus zwei Zimmern, Küche, Bad und Balkon, Wohnfläche 62,5 m². Mitvermietet sind ein Kellerabteil (Nr. 4) und ein Fahrradstellplatz.', '§ 2 Mietzeit', 'Das Mietverhältnis beginnt am 01.07.2021 und läuft auf unbestimmte Zeit. Die Kündigungsfristen richten sich nach dem Gesetz.'],
      ['§ 3 Miete und Nebenkosten', 'Die monatliche Grundmiete beträgt 540,00 Euro. Die Vorauszahlung auf die Betriebskosten beträgt 130,00 Euro. Die Gesamtmiete von 670,00 Euro ist bis zum dritten Werktag eines Monats zu zahlen.', '§ 4 Kaution', 'Die Mieterin leistet eine Kaution von 1.620,00 Euro. Sie wird getrennt vom Vermögen des Vermieters angelegt.'],
      ['§ 5 Schönheitsreparaturen und Hausordnung', 'Die Hausordnung ist Bestandteil dieses Vertrags. Änderungen und Ergänzungen bedürfen der Schriftform.', 'Musterstadt, 01.06.2021', 'Unterschriften: Hausverwaltung Lindenhof GmbH · Anna Beispiel'],
    ] },
  { datei: 'Autohaus-Rechnung-Inspektion.pdf', bereich: 'Auto & Mobilität', art: 'Rechnung', abs: 'autohaus', datum: '2026-11-03', betreff: 'Rechnung Nr. 2026-1184 – Inspektion, Kennzeichen MU-AB 2027',
    text: ['Sehr geehrte Frau Beispiel,', 'vielen Dank für Ihren Auftrag. Für die Inspektion Ihres Fahrzeugs mit dem amtlichen Kennzeichen MU-AB 2027 berechnen wir:',
      'Inspektion nach Herstellervorgabe: 189,00 Euro · Ölwechsel mit Filter: 94,50 Euro · Bremsflüssigkeit: 58,00 Euro · Kleinteile: 15,70 Euro.', 'Rechnungsbetrag einschließlich Mehrwertsteuer: 357,20 Euro. Der Betrag wurde am 03.11.2026 mit Karte bezahlt.', 'Nächste Inspektion: November 2027 oder bei 75.000 km.'], betrag: '357,20' },
  { datei: 'Hauptuntersuchung-Bericht.pdf', bereich: 'Auto & Mobilität', art: 'Bescheinigung', abs: 'pruefstelle', datum: '2026-11-10', betreff: 'Untersuchungsbericht Hauptuntersuchung – Kennzeichen MU-AB 2027',
    text: ['Sehr geehrte Frau Beispiel,', 'die Hauptuntersuchung einschließlich Abgasuntersuchung Ihres Fahrzeugs mit dem Kennzeichen MU-AB 2027 wurde am 10.11.2026 durchgeführt.', 'Ergebnis: ohne festgestellte Mängel. Die Prüfplakette wurde zugeteilt.', 'Nächste Hauptuntersuchung: November 2028. Gebühr: 149,00 Euro, bar bezahlt.'], betrag: '149,00' },
  { datei: 'Kfz-Versicherung-Beitrag-2027.pdf', bereich: 'Versicherungen', art: 'Rechnung', abs: 'kfz', ort: 'Erfundenheim', datum: '2026-12-02', betreff: 'Kraftfahrtversicherung KF-2210-5567: Beitrag 2027, Kennzeichen MU-AB 2027',
    text: ['Sehr geehrte Frau Beispiel,', 'für das Jahr 2027 beträgt Ihr Beitrag zur Kraftfahrtversicherung 412,80 Euro. Darin enthalten sind Haftpflicht und Teilkasko mit 150 Euro Selbstbeteiligung.', 'Wir buchen den Beitrag am 15.01.2027 von Ihrem Konto ab.', 'Ihre Schadenfreiheitsklasse ist SF 14.'], betrag: '412,80', frist: '2027-01-15' },
  { datei: 'Hausrat-Beitrag-2027.pdf', bereich: 'Versicherungen', art: 'Brief', abs: 'sonnenfeld', ort: 'Erfundenheim', datum: '2026-11-02', betreff: 'Ihre Hausratversicherung HR-2048-1177: Beitrag ab 01.01.2027',
    text: ['Sehr geehrte Frau Beispiel,', 'zum 01.01.2027 passen wir die Beiträge in der Hausratversicherung an. Ihr neuer Jahresbeitrag beträgt 98,20 Euro statt bisher 92,80 Euro.', 'Die Versicherungssumme bleibt bei 42.000 Euro, der Schutz gegen Fahrraddiebstahl ist weiter eingeschlossen.'], betrag: '98,20' },
  { datei: 'Haftpflicht-Versicherungsschein.pdf', bereich: 'Versicherungen', art: 'Vertrag', abs: 'sonnenfeld', ort: 'Erfundenheim', datum: '2025-04-01', betreff: 'Versicherungsschein Privathaftpflicht PH-3391-0420',
    text: ['Sehr geehrte Frau Beispiel,', 'wir bestätigen Ihren Versicherungsschutz in der Privathaftpflichtversicherung ab dem 01.04.2025.', 'Versicherungssumme: 20 Millionen Euro pauschal für Personen-, Sach- und Vermögensschäden. Jahresbeitrag: 64,90 Euro.', 'Mitversichert sind Schäden an gemieteten Räumen und der Verlust fremder Schlüssel.'], betrag: '64,90' },
  { datei: 'Krankenkasse-Bonusprogramm.pdf', bereich: 'Gesundheit & Pflege', art: 'Brief', abs: 'kasse', datum: '2026-11-26', betreff: 'Ihre Bonuskarte 2026',
    text: ['Sehr geehrte Frau Beispiel,', 'für Ihre Vorsorge erhalten Sie eine Bonuszahlung von 60,00 Euro. Der Betrag wird bis zum 31.12.2026 auf Ihr Konto überwiesen.', 'Die neue Bonuskarte für 2027 liegt diesem Schreiben bei.'] },
  { datei: 'Praxis-Terminbestaetigung.pdf', bereich: 'Gesundheit & Pflege', art: 'Brief', abs: 'praxis', datum: '2026-12-08', betreff: 'Terminbestätigung Vorsorgeuntersuchung',
    text: ['Liebe Frau Beispiel,', 'wir bestätigen Ihren Termin zur Vorsorgeuntersuchung am 21.01.2027 um 09:30 Uhr.', 'Bitte kommen Sie nüchtern und bringen Sie Ihre Versichertenkarte sowie den Impfpass mit.', 'Falls Sie den Termin nicht wahrnehmen können, sagen Sie bitte bis zum 19.01.2027 ab.'], frist: '2027-01-19' },
  { datei: 'Zahnarzt-Rechnung.pdf', bereich: 'Gesundheit & Pflege', art: 'Rechnung', abs: 'zahnarzt', datum: '2026-12-16', betreff: 'Rechnung Nr. 2026-0917 – Professionelle Zahnreinigung',
    text: ['Sehr geehrte Frau Beispiel,', 'für die Behandlung am 15.12.2026 berechnen wir: Professionelle Zahnreinigung 74,40 Euro, Kontrolluntersuchung und Beratung 15,00 Euro.', 'Rechnungsbetrag: 89,40 Euro. Bitte überweisen Sie den Betrag bis zum 18.01.2027.'], betrag: '89,40', frist: '2027-01-18' },
  { datei: 'Steuerbescheid-2025.pdf', bereich: 'Finanzen & Konten', art: 'Bescheid', abs: 'finanzamt', datum: '2026-12-21', betreff: 'Bescheid für 2025 über Einkommensteuer – Steuernummer 123/456/78901',
    text: ['Sehr geehrte Frau Beispiel,', 'die Einkommensteuer für das Jahr 2025 wird festgesetzt auf 4.412,00 Euro. Darauf angerechnet wird die einbehaltene Lohnsteuer von 4.896,00 Euro.', 'Es ergibt sich eine Erstattung von 484,00 Euro. Der Betrag wird auf Ihr Konto bei der Bank Erfundenheim eG überwiesen.', 'Rechtsbehelfsbelehrung: Gegen diesen Bescheid ist der Einspruch zulässig. Er ist bis zum 25.01.2027 beim Finanzamt Musterstadt schriftlich einzureichen.'], betrag: '484,00', frist: '2027-01-25' },
  { datei: 'Kontoauszug-Dezember-2026.pdf', bereich: 'Finanzen & Konten', art: 'Kontoauszug', abs: 'bank', ort: 'Erfundenheim', datum: '2027-01-04', betreff: 'Kontoauszug Nr. 12/2026 – Girokonto, IBAN endet auf 4821',
    text: ['Kontostand am 30.11.2026: 1.842,17 Euro.', '01.12. Gehalt Beispiel GmbH +2.184,60 · 01.12. Miete Hausverwaltung Lindenhof −670,00 · 01.12. Abschlag Stadtwerke Musterstadt −60,50 · 15.12. Sonnenfeld Versicherung −8,20 · 23.12. Markt Beispiel −41,36.', 'Kontostand am 31.12.2026: 3.246,71 Euro.'] },
  { datei: 'Gehaltsabrechnung-Dezember-2026.pdf', bereich: 'Finanzen & Konten', art: 'Gehaltsabrechnung', abs: 'firma', datum: '2026-12-22', betreff: 'Entgeltabrechnung Dezember 2026 – Personalnummer 00417',
    text: ['Anna Beispiel · Steuerklasse 1 · Eintritt 01.03.2019.', 'Bruttoentgelt: 3.280,00 Euro. Lohnsteuer: 421,50 Euro. Kranken-, Pflege-, Renten- und Arbeitslosenversicherung: 673,90 Euro.', 'Auszahlungsbetrag: 2.184,60 Euro. Überweisung am 04.01.2027.'], betrag: '2.184,60' },
  { datei: 'Meldebescheinigung.pdf', bereich: 'Familie & persönliche Dokumente', art: 'Bescheinigung', abs: 'stadt', datum: '2026-09-07', betreff: 'Meldebescheinigung',
    text: ['Hiermit wird bescheinigt, dass Frau Anna Beispiel seit dem 01.07.2021 mit alleiniger Wohnung unter der Anschrift Musterweg 7, 12345 Musterstadt gemeldet ist.', 'Diese Bescheinigung wurde maschinell erstellt und ist ohne Unterschrift gültig. Gebühr: 10,00 Euro.'] },
];

const tag = iso => iso.split('-').reverse().join('.');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const CSS = `@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Liberation Sans",Arial,sans-serif;color:#1a1a1a}
.seite{position:relative;width:210mm;height:297mm;page-break-after:always;overflow:hidden}
.abs{position:absolute;left:127mm;top:17mm;font-size:9.5pt;line-height:1.4;color:#555}.abs b{font-size:11pt;color:#1a1a1a}
.rueck{position:absolute;left:25mm;top:51mm;width:82mm;font-size:7pt;color:#666;border-bottom:.3pt solid #888;padding-bottom:1mm}
.empf{position:absolute;left:25mm;top:57mm;font-size:11pt;line-height:1.35}
.datum{position:absolute;left:127mm;top:88mm;font-size:10.5pt}
.inhalt{position:absolute;left:25mm;right:25mm;top:100mm}.folge{top:28mm}
h1{font-size:12.5pt;margin:0 0 7mm}h2{font-size:11pt;margin:6mm 0 2mm}p{font-size:10.8pt;line-height:1.5;margin:0 0 4mm}
.kopfzeile{position:absolute;left:25mm;top:15mm;font-size:8pt;color:#777}
.fuss{position:absolute;left:25mm;bottom:12mm;font-size:7.5pt;color:#8a8a8a}`;

function html(b) {
  const a = ABS[b.abs], n = b.seiten ? b.seiten.length : 1, ort = b.ort || 'Musterstadt';
  const kopf = `<div class="abs"><b>${esc(a[0])}</b><br>${a.slice(1).map(esc).join('<br>')}</div>
    <div class="rueck">${esc(a[0])} · ${esc(a[a.length - 1])}</div>
    <div class="empf">${PERSON.anrede}<br>${PERSON.name}<br>${PERSON.strasse}<br>${PERSON.ort}</div>
    <div class="datum">${ort}, ${tag(b.datum)}</div>`;
  const fuss = i => `<div class="fuss">Erfundenes Beispiel-Dokument · Seite ${i + 1} von ${n}</div>`;
  const gruss = `<p style="margin-top:8mm">Mit freundlichen Grüßen</p><p>${esc(a[0])}</p>`;
  let seiten;
  if (b.seiten) seiten = b.seiten.map((abs, i) => `<div class="seite">${i ? `<div class="kopfzeile">${esc(a[0])} · ${esc(b.betreff)} · Seite ${i + 1}</div>` : kopf}
    <div class="inhalt${i ? ' folge' : ''}">${i ? '' : `<h1>${esc(b.betreff)}</h1>`}${abs.map(t => /^§ /.test(t) ? `<h2>${esc(t)}</h2>` : `<p>${esc(t)}</p>`).join('')}</div>${fuss(i)}</div>`).join('');
  else seiten = `<div class="seite">${kopf}<div class="inhalt"><h1>${esc(b.betreff)}</h1>${b.text.map(t => `<p>${esc(t)}</p>`).join('')}${gruss}</div>${fuss(0)}</div>`;
  return `<!doctype html><html lang="de"><meta charset="utf-8"><title>${esc(b.betreff)}</title><style>${CSS}</style>${seiten}</html>`;
}

/* Kassenbons als „Handyfoto“: Papier leicht schräg auf dunklem Tisch. Erfundene Läden, Beträge gehen auf. */
export const BONS = [
  { datei: 'bon-markt.jpg', laden: ['MARKT BEISPIEL', 'Musterweg 1', '12345 Musterstadt'], datum: '13.01.2027 17:42', nr: 'Bon 2281', zahlung: 'girocard',
    artikel: [['VOLLKORNBROT', '2,49'], ['BUTTER', '2,29'], ['MILCH 3,5%', '1,19'], ['EIER 10ER', '2,99'], ['KAFFEE GEMAHLEN', '6,49'], ['ÄPFEL 1KG', '2,79'], ['TOMATEN', '1,89'], ['SPAGHETTI', '0,99'], ['SPÜLMITTEL', '0,95']] },
];
const cent = s => Math.round(parseFloat(s.replace(',', '.')) * 100), euro = c => (c / 100).toFixed(2).replace('.', ',');
function bonHtml(b) {
  const summe = b.artikel.reduce((s, [, p]) => s + cent(p), 0), zeile = (l, r) => `<div class="z"><span>${l}</span><span>${r}</span></div>`;
  return `<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0;width:1500px;height:2000px;overflow:hidden}
  body{background:radial-gradient(ellipse at 35% 20%,#5b5f66,#3a3d42 60%,#2c2e32);perspective:2600px}
  #bon{position:absolute;left:50%;top:50%;width:760px;padding:56px 46px 64px;background:linear-gradient(178deg,#fdfdfb,#f1f1ec);
    transform:translate(-50%,-50%) rotateX(9deg) rotateZ(-2.2deg);box-shadow:14px 26px 40px rgba(0,0,0,.5);
    font:500 38px/1.42 "DejaVu Sans Mono",monospace;color:#2b2b2b;letter-spacing:.01em}
  .z{display:flex;justify-content:space-between;white-space:pre}.m{text-align:left}.l{border-top:3px dashed #555;margin:14px 0}
  </style><div id="bon">${b.laden.map(l => `<div class="m">${l}</div>`).join('')}<div>&nbsp;</div>${zeile('', 'EUR')}
  ${b.artikel.map(([n, p]) => zeile(n, p + ' B')).join('')}<div class="l"></div>${zeile('SUMME EUR', euro(summe))}<div>&nbsp;</div>
  ${zeile('Geg. ' + b.zahlung + ' EUR', euro(summe))}<div>&nbsp;</div><div class="m">${b.datum}  ${b.nr}</div><div class="m">Vielen Dank</div></div>`;
}

export async function bauen() {
  fs.rmSync(ZIEL, { recursive: true, force: true }); fs.mkdirSync(ZIEL, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  for (const b of BRIEFE) {
    await page.setContent(html(b), { waitUntil: 'load' });
    await page.pdf({ path: path.join(ZIEL, b.datei), format: 'A4', printBackground: true });
  }
  const foto = await browser.newPage({ viewport: { width: 1500, height: 2000 }, deviceScaleFactor: 1 });
  for (const b of BONS) {
    await foto.setContent(bonHtml(b), { waitUntil: 'load' });
    await foto.screenshot({ path: path.join(ZIEL, b.datei), type: 'jpeg', quality: 86 });
    b.cent = b.artikel.reduce((s, [, p]) => s + cent(p), 0);
  }
  await browser.close();
  fs.writeFileSync(path.join(ZIEL, 'liste.json'), JSON.stringify({ person: PERSON, briefe: BRIEFE.map(b => ({ ...b, absender: ABS[b.abs][0], text: undefined, seiten: undefined })), bons: BONS }, null, 1));
  return ZIEL;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const z = await bauen();
  console.log(`${BRIEFE.length} Briefe, ${BONS.length} Bon → ${z}`);
}
