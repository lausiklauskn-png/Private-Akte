'use strict';
/* Private Akte – Vorschau. Die Beispiele sind erfunden und werden nicht gespeichert, kein echtes Programm wird geöffnet.
   Echt ist nur der Abschnitt „Deine Unterlagen“: er speichert über tresor.js im unveränderten Tresor der Familienakte. */
const FASSUNG = '0.9.92', NAME = 'Private Akte', HEUTE = new Date(2026, 10, 17);
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const euro = n => new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(n);
const datumForm = new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}), datum = d => { try { return datumForm.format(d); } catch { return 'Invalid Date'; } };
const P = {
 vollbild:'<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
 steuer:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 17l6-6"/><circle cx="9.5" cy="11.5" r="1"/><circle cx="14.5" cy="16.5" r="1"/>',
 umkehren:'<path d="M7 4v16m-4-4 4 4 4-4M17 20V4m-4 4 4-4 4 4"/>',
 doppelt:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 start:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 akten:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
 eingang:'<path d="M4 4h16l2 11v5H2v-5ZM2 15h6l2 3h4l2-3h6M12 5v7m-3-3 3 3 3-3"/>',
 baum:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', lupe:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 zu:'<path d="m6 6 12 12M6 18 18 6"/>', pfeil:'<path d="M4 12h16m-6-6 6 6-6 6"/>', weiter:'<path d="m9 5 7 7-7 7"/>',
 herz:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 koffer:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 13h18"/>',
 haus:'<path d="m2 10 10-8 10 8M5 8v13h14V8M9 21v-8h6v8"/>',
 kiste:'<path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10"/>',
 geld:'<path d="M20 7V4H5a3 3 0 0 0 0 6h16v10H5a3 3 0 0 1-3-3V7M21 11h-6v6h6"/>',
 kamera:'<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
 datei:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',
 pdf:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 17v-4h1.2a1.2 1.2 0 0 1 0 2.400H8m4.500 1.600v-4h.8a2 2 0 0 1 0 4Zm4 0v-4h2m-2 2h1.500"/>',
 scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M3 12h18"/>',
 stift:'<path d="M4 20h4L20 8l-4-4L4 16Z"/>',
 /* Farbpalette als Strichzeichen, aus Private Brain Pro (native/native-palette.js; Klaus 03.12.2026) */
 palette:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.6-3.2l-.3-.4a1.5 1.5 0 0 1 1.2-2.4H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z M7 9h.1M10 6h.1M15 7h.1M17 11h.1"/>', auge:'<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>', muell:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>', teilen:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.600 13.500 6.800 4M15.400 6.500l-6.800 4"/>', sort:'<path d="M4 6h16M7 12h10M10 18h4"/>',
 firma:'<path d="M4 21V5l8-2v18M12 9h8v12M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>', auto:'<path d="M3 16v-4l2-6h14l2 6v4M3 12h18M3 16h18v3h-3v-3M6 16v3H3v-3"/>',
 ordner:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M12 11v6m-3-3 3 3 3-3"/>',
 importpfeil:'<path d="M12 4v11m-4-4 4 4 4-4M5 19h14"/>', exportpfeil:'<path d="M12 15V4m-4 4 4-4 4 4M5 19h14"/>',
 haken:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 aufab:'<path d="M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4"/>', hoch:'<path d="M12 19V5M5 12l7-7 7 7"/>', runter:'<path d="M12 5v14M5 12l7 7 7-7"/>', zurueck:'<path d="M19 12H5M12 5l-7 7 7 7"/>',
 glocke:'<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 notiz:'<path d="M5 3h14v14l-4 4H5Z"/><path d="M15 21v-4h4M8 8h8M8 12h6"/>',
 netz:'<circle cx="12" cy="12" r="3"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="20" cy="15" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="15" cy="20" r="1.6"/><path d="m6.6 7.300 3.200 2.700M17.300 6.200l-3.200 3.700M17.900 14.400l-3-1.400M7.500 17.700l2.500-3.400M14.500 18.500l-1.300-3.600"/>',
 buch:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
 kalender:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4M8 14h3v3H8Z"/>',
 tabelle:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>',
 folie:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4m-4 0h8M8 12l3-3 2 2 3-3"/>',
 drucker:'<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
 karte:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15"/>',
 schild:'<path d="M12 2 4 5v6c0 5 3.400 9.300 8 11 4.600-1.700 8-6 8-11V5Z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>',
 schrift:'<path d="M2.5 19 8 5l5.500 14M4.500 14h7M14 19l3.500-8.500L21 19M15.200 16h4.600"/>',
 regler:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>',
 mehr:'<circle cx="5" cy="12" r="1.400"/><circle cx="12" cy="12" r="1.400"/><circle cx="19" cy="12" r="1.400"/>',
 maske:'<path d="M3 6c3 0 5-1 9-1s6 1 9 1c0 7-3 12-9 12S3 13 3 6Z"/><path d="M7 10h3m4 0h3"/>',
 mikro:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 ki:'<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 hinaus:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
};
const ic = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${P[n]||P.datei}</svg>`;

/* ---------- Farben: Wasserfarben des Familienbüros (lib/onlyoffice/farbpalette.ts) ---------- */
const FARBEN = {
 blau:{de:'Wasserblau',k:['#a9cff2','#c9e2f7','#dcedf5'],schrift:'#0b3154',akz:'#2f6ea8',fl:'#e4eef7'},
 gruen:{de:'Wassergrün',k:['#aee2cc','#cdeede','#e4f3d6'],schrift:'#0f4a43',akz:'#087f7a',fl:'#e4f1eb'},
 gelb:{de:'Helles Gelb',k:['#f7e3a0','#fbeec4','#fdf5dc'],schrift:'#5a4310',akz:'#916612',fl:'#f5efdc'},
 koralle:{de:'Koralle',k:['#f9c9ad','#fbdcc8','#fdebd9'],schrift:'#6b2a12',akz:'#c2562b',fl:'#f6e9e1'},
 /* nur über „Wie die Kachel“: eigene Farbe der Akte und des Kalenders */
 see:{k:['#a8dde0','#c8ebec','#e0f3f0'],schrift:'#0b3154',akz:'#0b6f7a',fl:'#e2f1f1'},
 flieder:{k:['#cfc4f0','#e0d8f6','#eee9fa'],schrift:'#35215f',akz:'#6a45a8',fl:'#ece7f8'},
 kraeftig:{de:'Kräftig',k:['#0b3154','#164f7d','#087f7a'],schrift:'#ffffff',akz:'#0b3154',fl:'#dfeaf3'}
};
const WAHL = [['auto','Wie die Kachel'],['blau','Wasserblau'],['gruen','Wassergrün'],['gelb','Helles Gelb'],['koralle','Koralle'],['kraeftig','Kräftig']];
const KACHEL = {akte:'see',buero:'blau',geld:'gelb',sort:'gruen',mail:'koralle',kal:'flieder',pdf:'koralle'};
const FARBMERK = 'pa_farben_v1', TIPPMERK = 'pa_tipps_aus_v1';
const farbwahl = {};                                   // je Programm gemerkt, seit 0.9.59 auch über den Neustart (vorher nur für die Sitzung)
try { const m = JSON.parse(localStorage.getItem(FARBMERK) || '{}'); for (const [k, v] of Object.entries(m || {})) if (Object.hasOwn(KACHEL, k) && WAHL.some(w => w[0] === v)) farbwahl[k] = v; } catch { /* ohne Speicher gilt die Farbe ab Werk */ }
const farbe = ort => FARBEN[(farbwahl[ort] && farbwahl[ort] !== 'auto') ? farbwahl[ort] : KACHEL[ort]];
const farbStil = ort => { const f = farbe(ort); return `--k1:${f.k[0]};--k2:${f.k[1]};--k3:${f.k[2]};--schrift:${f.schrift};--akz:${f.akz};--fl:${f.fl}`; };
/* Einzeln setzen, nie cssText: der löschte --sicher-unten mit (Fund 22.12.2026), nach Start und Farbwechsel lag Fixiertes wieder unter der Navigationsleiste. */
function farbeAkte(){ for (const x of farbStil('akte').split(';')) { const i = x.indexOf(':'); if (i > 0) document.documentElement.style.setProperty(x.slice(0, i), x.slice(i + 1)); } document.querySelector('meta[name=theme-color]').content = farbe('akte').k[1]; }

/* ---------- Beispieldaten (alles erfunden) ---------- */
const BEREICHE = [
 {id:'ich',name:'Persönliches',icon:'person',a:'#6f8fe0',b:'#33519c'},
 {id:'gesund',name:'Gesundheit',icon:'herz',a:'#e2596b',b:'#9b1f38'},
 {id:'arbeit',name:'Arbeit',icon:'koffer',a:'#3f8fe0',b:'#185abd'},
 {id:'wohnen',name:'Wohnen',icon:'haus',a:'#f0b93a',b:'#b77a0c'},
 {id:'kauf',name:'Käufe & Fahrzeug',icon:'kiste',a:'#2bb673',b:'#107c41'},
 {id:'geld',name:'Geld & Belege',icon:'geld',a:'#9a7bd6',b:'#5b3aa6'}
];
const bereich = id => BEREICHE.find(b => b.id === id);
const bereichWahl = (wert, attr, vorschlag=true) => `<select class="feld" ${attr} aria-label="Bereich" style="flex:1 1 120px">${wert?'':'<option value="">Bereich wählen …</option>'}${BEREICHE.map(b => `<option value="${b.id}" ${b.id===wert?'selected':''}>${b.name}${vorschlag&&b.id===wert?' (Vorschlag)':''}</option>`).join('')}</select>`;
/* Städte am Baum = Programme in derselben App */
const STAEDTE = [
 {id:'buero',name:'Familienbüro',tut:'Schreiben, Tabellen, Folien – eigene App',icon:'stift',a:'#3f8fe0',b:'#185abd',ort:[84,23]},
 {id:'geld',name:'Portemonnaie',tut:'Bon fotografieren, Einnahmen, Ausgaben, was bleibt übrig',icon:'geld',a:'#f0b93a',b:'#b77a0c',ort:[13,84]},
 {id:'sort',name:'Datei-Organizer',tut:'Viele Dateien auf einmal vorsortieren',icon:'sort',a:'#2bb673',b:'#107c41',ort:[16,36]},
 {id:'mail',name:'Private Brain',tut:'E-Mails mit Anlagen hereinholen',icon:'mail',a:'#f08a4b',b:'#c43e1c',ort:[80,84]},
 {id:'kal',name:'Kalender',tut:'Termine und Fristen',icon:'kalender',a:'#9a7bd6',b:'#5b3aa6',ort:[64,47]},
 /* Workflow PDF ist ein eigenes Tool mit eigener Stadt (Klaus 18.11.: der Datei-Organizer hat eine, das Scannen fehlte im Baum) – echter Klon im Rahmen. */
 {id:'pdf',name:'Workflow PDF',tut:'Scannen, PDF ausfüllen und bearbeiten',icon:'pdf',a:'#e2596b',b:'#9b1f38',ort:[60,19]}
];
const stadt = id => STAEDTE.find(w => w.id === id);
const TEILE = [
 {id:'text',name:'Schreiben',icon:'stift',a:'#3f8fe0',b:'#185abd',tut:'Briefe und Texte'},
 {id:'tab',name:'Tabellen',icon:'tabelle',a:'#2bb673',b:'#107c41',tut:'Listen und Rechnen'},
 {id:'folie',name:'Folien',icon:'folie',a:'#f08a4b',b:'#c43e1c',tut:'Zeigen und Vortragen'},
 {id:'pdf',name:'Workflow PDF',icon:'pdf',a:'#e2596b',b:'#9b1f38',tut:'Scannen, PDF bearbeiten, ausfüllen'}
];
const teil = id => TEILE.find(t => t.id === id);
const inArbeit = d => d.bei === 'buero' ? teil(d.teil).name : stadt(d.bei).name;
let nr = 100;
const docs = [
 {id:1,titel:'Nebenkostenabrechnung 2025',art:'PDF',bereich:'wohnen',vorgang:'Nebenkosten 2025',datum:'12.11.2026',herkunft:'Workflow PDF',text:'Hausverwaltung Beispiel. Abrechnungszeitraum 01.01.–31.12.2025. Nachzahlung 184,20 €. Widerspruch bis 12.12.2026 möglich.'},
 {id:2,titel:'Zählerstände zur Abrechnung',art:'JPG',bereich:'wohnen',vorgang:'Nebenkosten 2025',datum:'03.01.2026',herkunft:'Foto',text:'Foto der Zähler Strom, Wasser, Heizung am 31.12.2025.'},
 {id:3,titel:'Anfrage zur Belegeinsicht',art:'DOCX',bereich:'wohnen',vorgang:'Nebenkosten 2025',datum:'14.11.2026',herkunft:'Familienbüro · Schreiben',text:'Brief an die Hausverwaltung Beispiel: Bitte um Einsicht in die Belege der Nebenkostenabrechnung.'},
 {id:4,titel:'Mietvertrag',art:'PDF',bereich:'wohnen',vorgang:'Mietvertrag',datum:'01.04.2019',herkunft:'Datei',text:'Mietvertrag Wohnung, Beginn 01.04.2019, Kaltmiete und Nebenkostenvorauszahlung.'},
 {id:5,titel:'Garantie Waschmaschine',art:'PDF',bereich:'kauf',vorgang:'Waschmaschine',datum:'20.03.2025',herkunft:'Datei',text:'Garantieurkunde Waschmaschine, Kauf 20.03.2025, Garantie zwei Jahre bis 20.03.2027.'},
 {id:6,titel:'Kaufbeleg Waschmaschine',art:'BELEG',bereich:'kauf',vorgang:'Waschmaschine',datum:'20.03.2025',herkunft:'Foto',text:'Kassenbon Elektromarkt Beispiel, Waschmaschine 499,00 €.'},
 {id:7,titel:'Fahrzeugschein',art:'JPG',bereich:'kauf',vorgang:'Auto',datum:'02.06.2022',herkunft:'Foto',text:'Zulassungsbescheinigung Teil I, Hauptuntersuchung fällig 06/2027.'},
 {id:8,titel:'Arztbrief Hausarzt',art:'PDF',bereich:'gesund',vorgang:'Vorsorge 2026',datum:'18.09.2026',herkunft:'Datei',text:'Hausarztpraxis Beispiel. Arztbrief zur Vorsorgeuntersuchung, Versichertennummer A123456789, Befund unauffällig, Kontrolle in zwölf Monaten.'},
 {id:9,titel:'Impfpass',art:'JPG',bereich:'gesund',vorgang:'Impfungen',datum:'05.02.2024',herkunft:'Foto',text:'Impfausweis, letzte Auffrischung 02/2024.'},
 {id:10,titel:'Gehaltsabrechnung Oktober 2026',art:'PDF',bereich:'arbeit',vorgang:'Gehalt 2026',datum:'30.10.2026',herkunft:'Datei',text:'Entgeltabrechnung Oktober 2026, Brutto, Netto, Auszahlung.'},
 {id:11,titel:'Personalausweis (Kopie)',art:'JPG',bereich:'ich',vorgang:'Ausweise',datum:'11.08.2023',herkunft:'Foto',text:'Kopie Personalausweis, gültig bis 08/2033.'},
 {id:12,titel:'Steuerbescheid 2025',art:'PDF',bereich:'geld',vorgang:'Steuer 2025',datum:'22.10.2026',herkunft:'Datei',text:'Finanzamt Beispiel. Einkommensteuerbescheid 2025, Steuer-ID 12 345 678 901, Erstattung 312,00 €. Einspruch bis 25.11.2026.'}
].map(d => ({fassung:1,bei:null,teil:null,...d}));
const eingang = { neu:[
 {id:201,titel:'Brief der Krankenkasse',art:'PDF',vorschlag:'gesund',vorgang:'Krankenkasse',quelle:'Datei-Organizer',text:'Krankenkasse Beispiel. Schreiben zum Beitrag ab Januar, Versichertennummer A123456789.'},
 {id:202,titel:'Rechnung Autowerkstatt',art:'PDF',vorschlag:'kauf',vorgang:'Auto',quelle:'Workflow PDF',text:'Autowerkstatt Beispiel. Rechnung Inspektion, 268,40 €.'}
], zurueck:[] };
const ORGANIZER_NEU = () => [
 {titel:'Stromabrechnung 2025',art:'PDF',vorschlag:'wohnen',vorgang:'Strom',sicher:true},
 {titel:'Lohnsteuerbescheinigung 2025',art:'PDF',vorschlag:'arbeit',vorgang:'Gehalt 2025',sicher:true},
 {titel:'Rezept Apotheke',art:'JPG',vorschlag:'gesund',vorgang:'Vorsorge 2026',sicher:true},
 {titel:'Unbekanntes Schreiben',art:'PDF',vorschlag:'ich',vorgang:'Sonstiges',sicher:false}
];
let organizer = ORGANIZER_NEU();
const mails = [
 {von:'Hausverwaltung Beispiel',betreff:'Termin zur Zählerablesung',anlage:'Ablesetermin.pdf',vorschlag:'wohnen',vorgang:'Nebenkosten 2025'},
 {von:'Krankenkasse Beispiel',betreff:'Ihr Beitrag ab Januar',anlage:'Beitragsbescheid.pdf',vorschlag:'gesund',vorgang:'Krankenkasse'},
 {von:'Autowerkstatt Beispiel',betreff:'Kostenvoranschlag',anlage:'Kostenvoranschlag.pdf',vorschlag:'kauf',vorgang:'Auto'}
];
const geld = { start:600, posten:[{t:'Monatsgeld November',b:600,w:'Haushalt'},{t:'Wochenmarkt',b:-18.50,w:'Lebensmittel'}], bonNr:0, docId:null, gegeben:false, vor:'' };
const s = { tipps: (() => { try { return localStorage.getItem(TIPPMERK) !== '1'; } catch { return true; } })(), ansicht:'start', bereich:null, frage:'', wahl:new Set(), reisen:0, offen:null, teil:'start', scan:false, zuDoc:null };
const sprech = { sitzung:null, an:false, startet:false };
/* Bedeutungssuche: geladen = Modell liegt geprüft auf dem Gerät; frage = ob die Zeile „Ja/Nein“ nach diesem „Finden“ zu sehen ist. */
const bed = { geladen:null, frage:false, phase:'', fertig:0, gesamt:0, fehler:'', sucht:false, treffer:[], zu:'', nr:0, stufe:-1, bereiche:[], akkuLeer:false, halt:false, fest:false, wartet:0, y0:0 };

/* ---------- Helfer ---------- */
let toastZeit;
/* Arbeitszeichen (0.9.69): dauert etwas länger als 0,3 s, wird der Mauszeiger zum Rechenrad dreht sich ein Ring ums Logo und auf der Versionszeile steht ein kurzes Wort. Aufruf: const fertig = arbeitet('Speichert …'); … fertig();
   Das Zeichen dreht sich über eine reine Verschiebe-Animation weiter, auch wenn die Seite gerade rechnet. Beim Start steht es schon in index.html. */
/* Wie in der Familienakte 2.28.143: viele kurze Arbeiten hintereinander gelten als eine (NACHLAUF) – jedes An und Aus lässt den Browser die ganze Seite neu rechnen –, und neben der
   Zeile „k von n“ beim Übernehmen schweigt das Zeichen: nie zwei Anzeigen für denselben Vorgang. */
const arbeit = { offen:new Map(), nr:0, aus:0 }, NACHLAUF = 240;
function arbeitZeigen(){ const o = $('pa-arbeitet'); if (!o) return; const l = ord.laeuft ? [] : [...arbeit.offen.values()].filter(x => x.an), an = l.length > 0, t = o.querySelector('span'); clearTimeout(arbeit.aus);
  if (!an) { if (o.classList.contains('an')) arbeit.aus = setTimeout(() => { o.classList.remove('an'); arbeit.wort = ''; arbeitSpiegeln(); document.documentElement.classList.remove('pa-arbeitet'); }, NACHLAUF); return; }
  const w = l[l.length - 1].text; arbeit.wort = w; arbeitSpiegeln(); if (t.textContent !== w) t.textContent = w; if (!o.classList.contains('an')) o.classList.add('an'); const h = document.documentElement; if (!h.classList.contains('pa-arbeitet')) h.classList.add('pa-arbeitet'); }
/* Ein offenes Fenster verdeckt den Kopf der Akte. Dort steht dasselbe Zeichen in der Kopfzeile des Fensters: drei Punkte, die sich drehen, und ein kurzes Wort (0.9.80, Klaus 29.12.2026: „3 kleine Punkte, die sich drehen … sodass man sieht, die App arbeitet“). Es nimmt keine Zeile weg. */
const arbeitZeichen = () => `<span class="fk-arbeit" aria-hidden="true" ${arbeit.wort ? '' : 'hidden'}><i class="drei"><b></b><b></b><b></b></i><span>${esc(arbeit.wort || '')}</span></span>`;
function arbeitSpiegeln(){ for (const e of document.querySelectorAll('.fk-arbeit')) { const t = e.lastElementChild; if (t.textContent !== (arbeit.wort || '')) t.textContent = arbeit.wort || ''; if (e.hidden === !!arbeit.wort) e.hidden = !arbeit.wort; } }
/* Lange Arbeit läuft weiter, auch wenn der Bildschirm ausgeht oder eine andere App vorn ist (0.9.70; gemeinsamer Baustein aus Private Brain Pro, native/pro-hintergrund.js: Mitteilung mit Stand und „Anhalten“, Prozessor bleibt
   wach, die Seite friert nicht ein). Ohne Android tut er nichts. `halt` = „Anhalten“ in der Mitteilung; es gilt für alles, was gerade läuft. Scheitert der Baustein, läuft die Arbeit wie bisher. */
function hintergrund(art, titel, halt){ let a = null, aus = false, letzter = null; const P = window.ProHintergrund;
  const kommt = P ? P.beginnen({art, titel}) : null; if (kommt) kommt.then(x => { a = x; if (aus) return x.ende(); if (letzter) x.stand(...letzter); x.signal.addEventListener('abort', () => { try { halt && halt(); } catch { /* die Arbeit läuft zu Ende */ } }); }).catch(() => {});
  /* Hat Android den Dienst verweigert (App schon zu lange verlassen)? Ohne Android nie; antwortet er drei Sekunden nicht, gilt er als da. */
  const verweigert = async () => !!kommt && P.verfuegbar() && Promise.race([kommt.then(x => x.geschuetzt === false, () => true), new Promise(r => setTimeout(() => r(false), 3000))]);
  return { verweigert, stand(t, i, n){ letzter = [t, i, n]; if (a) a.stand(t, i, n); }, ende(){ if (aus) return; aus = true; if (a) a.ende(); } }; }
function arbeitet(text, ab = 300){ const nr = ++arbeit.nr, x = { text, an:!ab || $('pa-arbeitet')?.classList.contains('an') }; arbeit.offen.set(nr, x); if (x.an) arbeitZeigen(); else x.uhr = setTimeout(() => { x.an = true; arbeitZeigen(); }, ab); const los = () => { clearTimeout(x.uhr); if (arbeit.offen.delete(nr) && x.an) arbeitZeigen(); }; los.stand = t => { if (x.text === t) return; x.text = t; if (x.an && arbeit.offen.has(nr)) arbeitZeigen(); }; return los; }
function toast(t){ $('toast').textContent = t; clearTimeout(toastZeit); toastZeit = setTimeout(() => $('toast').textContent = '', 5200); }
const ort = d => `${bereich(d.bereich).name} / ${d.vorgang}`;
const SYN = {auf:'',aus:'',mit:'',von:'',vom:'',bei:'',nach:'',den:'',dem:'',des:'',einer:'',einem:'',oder:'',wann:'',welche:'',gibt:'',ist:'',sind:'',habe:'',hat:'',finde:'',was:'',wie:'',wo:'',und:'',für:'',fürs:'',ein:'',eine:'',einen:'',dokumente:'',unterlagen:'',alles:'',zur:'',zum:'',der:'',die:'',das:'',meine:'',mein:'',ich:'',brauche:'',nebenkostenabrechnung:'nebenkosten',gesundheitsunterlagen:'gesundheit',arzt:'gesundheit',wohnung:'wohnen',miete:'miet',auto:'auto',steuern:'steuer',notizen:'notiz'};
const suchWoerter = frage => frage.toLowerCase().split(/[^a-zäöüß0-9]+/).map(x => x in SYN ? SYN[x] : x).filter(x => x.length > 2);
/* Beispiele: erst alle Wörter; findet das nichts, zählt, wer die meisten Wörter trifft (Klaus 17.11.: „Gehaltsabrechnung September“
   soll wenigstens die Gehaltsabrechnung finden). Rückgabe: Treffer und ob nur ein Teil der Wörter passte. */
function suche(frage){
  const w = suchWoerter(frage); if (!w.length) return [];
  const heu = d => (d.titel+' '+ort(d)+' '+d.text+' '+d.art).toLowerCase(), alle = docs.filter(d => w.every(x => heu(d).includes(x)));
  if (alle.length || w.length < 2) return alle;
  const teil = docs.map(d => ({d, n:w.filter(x => heu(d).includes(x)).length})).filter(t => t.n), best = Math.max(0, ...teil.map(t => t.n));
  const aus = teil.filter(t => t.n === best).map(t => t.d); aus.teil = true; return aus;
}
/* Echte Unterlagen: die Wortsuche des Klons verlangt alle Wörter. Findet sie nichts, wird Wort für Wort gesucht. */
const suchStand = () => (echt.liste || []).map(d => `${d.id}:${d.updatedAt || d.addedAt || ''}:${(d.notes || '').length}:${d.category}:${d.titel || ''}`).join('|');
const suchMerker = { frage:null, stand:null, r:null }; // je Frage und Stand der Unterlagen einmal: ein neues Laden ohne Änderung sucht nicht noch einmal
function echtSuche(frage){ const stand = suchStand(); if (suchMerker.r && suchMerker.frage === frage && suchMerker.stand === stand) return suchMerker.r; const r = echtSuche1(frage); if (T() && echt.liste) Object.assign(suchMerker, { frage, stand, r }); return r; }
function echtSuche1(frage){
  if (!T() || !echt.liste) return {ids:[], teil:false};
  const alle = T().suchen(frage, echt.liste); if (alle.length) return {ids:alle, teil:false};
  const w = T().teilWoerter(frage); if (w.length < 2) return {ids:[], teil:false};
  const zahl = new Map(); for (const wort of w) for (const id of T().suchen(wort, echt.liste)) zahl.set(id, (zahl.get(id) || 0) + 1);
  const best = Math.max(0, ...zahl.values());
  return {ids:[...zahl].filter(([, n]) => n === best).map(([id]) => id), teil:zahl.size > 0};
}
function neuesDoc(a){ const d = {id:++nr,datum:datum(HEUTE),fassung:1,bei:null,teil:null,...a}; docs.push(d); return d; }
function docZeile(d, {haken=false}={}){
  const m = d.bei ? `<span class="marke2 m-arbeit">in Arbeit: ${esc(inArbeit(d))}</span>` : d.fassung > 1 ? `<span class="marke2 m-ok">Fassung ${d.fassung}</span>` : '';
  return `<div class="zeile">${haken?`<input type="checkbox" class="haken" data-wahl="${d.id}" ${s.wahl.has(d.id)?'checked':''} aria-label="${esc(d.titel)} auswählen">`:''}
   <button class="zeile" style="padding:0;border:0" data-a="doc" data-id="${d.id}"><span class="art ${d.art}">${d.art}</span><span class="mitte"><strong>${esc(d.titel)}</strong><small>${esc(ort(d))} · ${d.datum}</small></span>${m}${ic('weiter')}</button></div>`;
}
/* Maske für die Vorschau: Stellen und Nummern werden zu Platzhaltern, Beträge und Daten bleiben lesbar. */
function maske(text){
  const z = new Map(), n = {};
  const neu = (art, w) => { if (!z.has(w)) { n[art] = (n[art]||0) + 1; z.set(w, `⟦${art}-${n[art]}⟧`); } return z.get(w); };
  const aus = text.replace(/[A-ZÄÖÜ][a-zäöüß]+ Beispiel/g, w => neu('STELLE', w)).replace(/\b[A-Z]\d{9}\b|\b\d{2} \d{3} \d{3} \d{3}\b/g, w => neu('NUMMER', w));
  return {text:aus, zahl:z.size};
}

/* ---------- Kopf und Navigation ---------- */
const WERK = [
 ['bon-start','geld','Portemonnaie','geld','Geld rein, Geld raus – Bon fotografieren'],
 ['scan','scan','PDF scannen','pdf','Foto zu PDF – öffnet den Scanner von Workflow PDF'],
 ['viele','ordner','Dateien hineingeben','sort','ganze Dateien oder Ordner – öffnet den Datei-Organizer'],
 ['notiz','notiz','Notiz','akte','schreiben oder sprechen, von Hand zuordnen'],
 ['kalender','kalender','Kalender','kal','Termine und Fristen']
];
const WERKFARBE = {geld:['#f0b93a','#b77a0c'],pdf:['#e2596b','#9b1f38'],sort:['#2bb673','#107c41'],akte:['#1aa59d','#0b5a66'],kal:['#9a7bd6','#5b3aa6']};
const MEHR = [['ki','ki','Mit KI arbeiten','Fragen, suchen, vorschlagen lassen – der Co-Pilot'],['import','importpfeil','Importieren','Datei in die Akte legen oder Backup einlesen'],['export','schild','Tresor & Sicherung','Wo die Akte liegt, Pro-Tresor, Kopie, Backup'],['drucken','drucker','Drucken'],['farbe','palette','Farbpalette'],['schrift','','Schriftgröße','Größer oder kleiner, nur die Schrift'],['sprache','mikro','Spracherkennung'],['doppelte','doppelt','Doppelte','Gleiches finden und zusammenführen'],['betraege','geld','Beträge nachrechnen','Beträge gegen den erkannten Text prüfen'],['steuer','steuer','Steuermappe','Belege eines Steuerjahres sammeln und weitergeben'],['hilfe','','Hilfe']];
/* P10 Leiste oben selbst einrichten (Klaus 02.12., Vorschau docs/vorschau/leiste-einrichten-2026-12-03.html): die Knöpfe der Leiste lassen
   sich lange gedrückt verschieben; ein Eintrag aus ⋯ kommt lange gedrückt oben in die Leiste (mit eigener Farbe), nach unten aus der Leiste
   gezogen geht er zurück ins Menü. Reihenfolge und Auswahl je Gerät in pa_leiste_v1; „Leiste zurücksetzen“ ganz unten im ⋯-Menü.
   Passt die Leiste nicht in die Breite, stehen die letzten herausgezogenen Knöpfe wieder hinter ⋯ (nichts geht verloren). */
const LEISTE = 'pa_leiste_v1';
const MEHRFARBE = {ki:['#2bb3a8','#0e6e68'], import:['#2bb673','#107c41'], export:['#3c5a8a','#1d3557'], drucken:['#7b8794','#3e4c59'], farbe:['#9a7bd6','#5b3aa6'], schrift:['#2a7c9b','#174f68'], sprache:['#e08a3c','#a3520f'], doppelte:['#d0458f','#9c2f5e'], betraege:['#f0b93a','#b77a0c'], steuer:['#c9a227','#8a6d0b'], hilfe:['#5b8def','#2b54b8']};
const istWerk = a => WERK.some(w => w[0] === a), istMehr = a => MEHR.some(m => m[0] === a), istKnopf = a => istWerk(a) || istMehr(a);
/* Leiste wie in der Familienakte (0.9.26, Vorbereitung Punkt 3, Klaus 03.12.: „mach es bitte genauso wie bei Familienakte“): jeder Knopf –
   Werkzeug oder aus dem Menü – lässt sich hineinziehen und wieder herausnehmen. Ab Werk die fünf Werkzeuge. Ab 700 px steht unter jedem
   Zeichen sein Wort (nie abgeschnitten), am Handy nur das Zeichen mit Tooltip. Das Menü (⋯) zeigt alle Knöpfe als Kacheln mit Wort:
   in der Leiste = in ihrer Farbe, nicht in der Leiste = grau; lange drücken und nach oben in die Leiste ziehen = hinein, aus der Leiste nach
   unten ins offene Menü ziehen = heraus. Am Handy rollt das Menü am Griff unter der Leiste über den ganzen Bildschirm aus (4 Spalten). */
const WORT = {'bon-start':'Portemonnaie', scan:'Scannen', viele:'Organizer', notiz:'Notiz', kalender:'Kalender', ki:'KI', import:'Import', export:'Tresor', drucken:'Drucken', farbe:'Farbe', schrift:'Schrift', sprache:'Sprache', doppelte:'Doppelte', betraege:'Beträge', steuer:'Steuer', hilfe:'Hilfe'};
function leisteReihe(){ const v = merkLesen(LEISTE, null);
  if (v && Array.isArray(v.reihe)) return [...new Set(v.reihe.filter(istKnopf))];
  return WERK.map(w => w[0]); }
const leisteEigen = () => { const v = merkLesen(LEISTE, null); return !!(v && Array.isArray(v.reihe)); };
const angeheftet = () => leisteReihe().filter(istMehr);
/* Die runden Knöpfe rechts gehören zur Leiste (Klaus 03.12.2026: „die Vorauswahl der rechten Button bleibt … nur durch Drag and Drop in die
   Menüleiste“). Ab Werk alle sieben; jeder Knopf steht höchstens einmal da – mitten in der Leiste, rechts oder draußen. Zu sehen ab 1000 px. */
function leisteRechts(){ const v = merkLesen(LEISTE, null), mitte = new Set(leisteReihe());
  const r = v && Array.isArray(v.rechts) ? v.rechts : MEHR.map(m => m[0]).filter(a => a !== 'doppelte' && a !== 'betraege' && a !== 'steuer'); return [...new Set(r.filter(a => istMehr(a) && !mitte.has(a)))]; }
const rechtsZuSehen = () => matchMedia('(min-width:1000px)').matches;
const inLeiste = a => leisteReihe().includes(a) || (rechtsZuSehen() && leisteRechts().includes(a));
const leisteUeber = new Set(); /* in der Leiste, aber gerade nicht zu sehen (passt nicht in die Breite) – steht vorn im Menü */
const knopfDaten = a => { const w = WERK.find(x => x[0] === a); if (w) return {i:w[1], t:w[2], u:w[4], f:WERKFARBE[w[3]]}; const m = MEHR.find(x => x[0] === a); return m ? {i:m[1], t:m[2], u:m[3], f:MEHRFARBE[a]} : null; };
function leisteSetzen(r, re = leisteRechts()){ r = [...new Set(r.filter(istKnopf))]; merkSchreiben(LEISTE, {reihe: r, rechts: re.filter(a => istMehr(a) && !r.includes(a))}); kopfZeigen(); if ($('menueort').querySelector('.leistenmenue')) fMehr(); }
function leisteAnheften(a, vor){ if (!istKnopf(a)) return; const r = leisteReihe().filter(x => x !== a), i = vor ? r.indexOf(vor) : -1; if (i >= 0) r.splice(i, 0, a); else r.push(a); leisteSetzen(r);
  toast(`„${knopfDaten(a).t}“ liegt jetzt oben in der Leiste.`); }
function leisteLoesen(a){ if (!istKnopf(a)) return; leisteSetzen(leisteReihe().filter(x => x !== a), leisteRechts().filter(x => x !== a)); toast(`„${knopfDaten(a).t}“ ist wieder im Menü.`); }
/* Zwei Knöpfe tragen Zeichen statt eines Bildes: ? und A··A (0.9.86, Klaus 31.12.2026, wie in der Familienakte) */
const zeichen = a => a === 'schrift' ? '<b class="laa" aria-hidden="true">A··A</b>' : '<b class="lfrage">?</b>', kreisInnen = (a, d) => d.i ? ic(d.i) : zeichen(a);
function knopfLeiste(a){ const d = knopfDaten(a);
  return `<button class="werk${istMehr(a) ? ' werk-mehr' : ''}${a === 'farbe' ? ' werk-farbe' : ''}" data-a="${a}" data-ort="akte" data-zieh="${a}" aria-label="${d.t}" data-tipp="${d.t}" ${d.u ? `data-tipp2="${d.u}"` : ''} ${d.f ? `style="--a:${d.f[0]};--b:${d.f[1]}"` : ''}><span class="werk-kreis">${kreisInnen(a, d)}</span><span class="werk-wort">${WORT[a] || d.t}</span></button>`; }
/* Passt die Leiste nicht, die letzten angehefteten hinter ⋯ – erst alle zeigen, dann von hinten ausblenden, bis nichts übersteht. */
function leistePassen(){ const l = $('werkleiste'); if (!l) return; leisteUeber.clear(); l.querySelectorAll('.werk').forEach(b => { b.hidden = false; });
  /* Gemessen an den Rändern des ersten und letzten Knopfs: die Leiste ist zentriert, was links übersteht, zählt scrollWidth nicht mit. */
  const passt = () => { const k = [...l.children].filter(e => !e.hidden), r = l.getBoundingClientRect(); if (!k.length) return true;
    return k[0].getBoundingClientRect().left >= r.left - 1 && k[k.length - 1].getBoundingClientRect().right <= r.right + 1; };
  const an = [...l.querySelectorAll('.werk')].reverse(); for (const b of an) { if (passt()) break; b.hidden = true; leisteUeber.add(b.dataset.a); }
  document.querySelectorAll('#kopfknoepfe [data-a=mehr]').forEach(b => b.classList.toggle('hat-ueber', leisteUeber.size > 0));
  const k = document.querySelector('.kopf'); if (k) document.documentElement.style.setProperty('--kopfh', k.offsetHeight + 'px'); }
addEventListener('resize', () => { clearTimeout(leistePassen.t); leistePassen.t = setTimeout(leistePassen, 120); });
/* Die Glocke (Klaus 18.11.): nur das Symbol, ohne Text und ohne sichtbare Fläche – die erscheint erst beim Darauf-Gehen (wie die
   Leiste unten am Galaxy Tab). Drei Farben: rot = etwas ist fällig (heute oder überfällig), nachsehen; grün = Einträge sind
   gespeichert; grau = keine. An der roten Glocke steht die Zahl der fälligen. Ein Tipp klappt das Glockenfeld auf (wie das
   Benachrichtigungsfeld am Tablet): alle offenen Einträge untereinander, jeder einzeln zu öffnen (Pfeil) oder abzuhaken.
   Nichts schiebt sich von selbst über die Seite; läutet es, wackelt die Glocke kurz. */
const glocke = { laeutet:false, auf:null };
const istFaellig = t => { if (t.art === 'Termin' && t.tag < tagHeute()) return false; /* ein Termin aus dem Kalender wird nie überfällig (0.9.69); hier steht er nur noch, wenn er mehrere Tage geht */ const d = new Date(), z = n => String(n).padStart(2, '0'), h = tagHeute(); return t.tag < h || (t.tag === h && (!t.zeit || t.zeit <= `${z(d.getHours())}:${z(d.getMinutes())}`)); };
const glockeStand = () => { const alle = echt.termine || [], n = alle.filter(istFaellig).length; return n ? ['rot', `${n} fällig`, n] : alle.length ? ['gruen', `${alle.length} ${alle.length === 1 ? 'Eintrag' : 'Einträge'} im Kalender`, 0] : ['grau', 'Keine Erinnerung gespeichert', 0]; };
const glockeInnen = n => ic('glocke') + (n ? `<span class="gzahl">${n > 99 ? '99+' : n}</span>` : '');
function glockeKnopf(){ const [st, t, n] = glockeStand(); return `<button class="geist glockenknopf${glocke.laeutet ? ' laeutet' : ''}" data-a="glocke" data-stand="${st}" aria-label="Glocke: ${t}" aria-haspopup="menu">${glockeInnen(n)}</button>`; }
function glockeNeu(){ const [st, t, n] = glockeStand(); document.querySelectorAll('.glockenknopf').forEach(k => { if (k.dataset.stand !== st || k.dataset.zahl !== String(n)) k.innerHTML = glockeInnen(n); k.dataset.stand = st; k.dataset.zahl = n; k.classList.toggle('laeutet', glocke.laeutet); k.setAttribute('aria-label', 'Glocke: ' + t); }); }
setInterval(() => glockeNeu(), 30000); /* „fällig“ hängt an der Uhr */
function glockenFeld(){
  /* Wie das Benachrichtigungsfeld am Tablet (Klaus' Bilder 18.11.): eine Zeile je Eintrag, ein Tipp darauf öffnet ihn im Kalender;
     der kleine Pfeil klappt die Zeile auf – ganzer Text, darunter die Handlungen als Wörter. */
  const alle = echt.termine || [], zeile = t => { const f = istFaellig(t), auf = glocke.auf === t.id, wann = `${f ? (t.tag < tagHeute() ? 'überfällig · ' : 'heute · ') : ''}${tagText(t.tag)}${t.zeit ? ' · ' + t.zeit + ' Uhr' : ''}`;
    return `<div class="gzeile${f ? ' rot' : ''}${auf ? ' auf' : ''}"><div class="gkopf"><button class="gtext" data-a="kal-tag" data-tag="${t.tag}" data-id="${esc(t.id)}"><span><strong>${esc(t.titel)}</strong><small>${t.art} · ${wann}</small></span></button><button class="geist gpfeil" data-a="glocke-auf" data-id="${esc(t.id)}" aria-expanded="${auf}" aria-label="„${esc(t.titel)}“ ${auf ? 'zuklappen' : 'aufklappen'}">${ic('weiter')}</button></div>${auf ? `<div class="gtun"><button data-a="kal-tag" data-tag="${t.tag}" data-id="${esc(t.id)}">Öffnen</button><button data-a="glocke-erledigt" data-id="${esc(t.id)}">Erledigt</button></div>` : ''}</div>`; };
  menue(`${alle.length ? alle.map(zeile).join('') : '<p class="leer" style="padding:10px">Keine Erinnerung gespeichert.</p>'}<hr><button data-a="kalender-alle">${ic('kalender')} Kalender öffnen</button><button data-a="notiz">${ic('notiz')} Neue Notiz</button>`, 'glockenfeld');
}
function kopfZeigen(){
  /* Klaus 01.12.2026: „Private Akte Pro“ ist der Name; darunter steht nur die Versionsnummer (am Handy war beides nicht zu sehen). */
  $('fassung').textContent = FASSUNG; { const v = $('variante'); if (v) v.textContent = window.PA_PRO ? 'Pro' : 'Basic'; }
  /* ⟳ nur in der Web-App (Klaus 20.11.: „Aktualisierungsbutton, da ich nicht immer Hard Reload machen kann“); in der App prüft die Fassung/das Fähnchen. */
  { const k = $('pwa-neu'); if (k) k.hidden = !!window.PA_PRO; }
  const wl = $('werkleiste'); wl.dataset.ziehGruppe = 'leiste';
  wl.innerHTML = leisteReihe().map(knopfLeiste).join('');
  $('kopfknoepfe').innerHTML = glockeKnopf() + leisteRechts().map(a => MEHR.find(m => m[0] === a)).map(([a,i,t,u]) => `<button class="rund nurbreit ${a==='farbe'?'farbknopf':''} ${a==='import'?'hinein':a==='export'?'tresorknopf':''}" data-a="${a}" data-ort="akte" aria-label="${t}" data-tipp="${t}" ${u?`data-tipp2="${u}"`:''}>${a==='farbe'?'':i?ic(i):a==='schrift'?zeichen(a):'?'}</button>`).join('')
    + `<button class="rund mehrknopf" data-a="mehr" aria-label="Alle Knöpfe: Leiste einrichten, Importieren, Tresor &amp; Sicherung, Drucken, Farbpalette, Spracherkennung, Hilfe" data-tipp="Alle Knöpfe" aria-haspopup="menu">${ic('mehr')}</button>`;
  $('kopfknoepfe').dataset.ziehGruppe = 'kopf'; $('kopfknoepfe').querySelectorAll('.nurbreit[data-a]').forEach(k => { if (istMehr(k.dataset.a)) k.dataset.zieh = k.dataset.a; });
  if (!kopfZeigen.mq) { kopfZeigen.mq = matchMedia('(min-width:1000px)'); kopfZeigen.mq.addEventListener?.('change', () => { if ($('menueort').querySelector('.leistenmenue')) fMehr(); }); }
  requestAnimationFrame(leistePassen);
}
/* Navi-Leiste (0.6.5, Klaus 18.11.: „das Flying Widget ist unsere Navigationsleiste“): am Handy gibt es die untere Leiste nicht mehr –
   Start, Akten, Eingang, Baum stehen in der Seitenleiste. Am breiten Bildschirm steht sie links und lässt sich mit dem Pfeil zu einer
   schmalen Spalte nur mit Symbolen einklappen (gemerkt `pa_nav_zu`). */
const navZu = () => { try { return localStorage.getItem('pa_nav_zu') === '1'; } catch { return false; } };
function navZeigen(){
  const NAV = [['start','Start'],['akten','Akten'],['eingang','Eingang'],['baum','Baum']];
  document.body.classList.toggle('nav-zu', navZu());
  $('nav').innerHTML = `<button class="navklapp" data-a="nav-klapp" aria-label="${navZu() ? 'Leiste aufklappen' : 'Leiste einklappen'}" data-tipp="${navZu() ? 'Aufklappen' : 'Einklappen'}">${ic(navZu() ? 'weiter' : 'zurueck')}</button>` + NAV.map(([id,t]) => `<button data-a="geh" data-zu="${id}" ${s.ansicht===id?'aria-current="page"':''}>${ic(id)}<span>${t}</span>${id==='eingang'&&einordnenZahl()?`<span class="zahl">${einordnenZahl()}</span>`:''}</button>`).join('');
}
/* Keine Fußzeile (Klaus 23.12.2026: „in den Einstellungen, da es sich nicht um eine Internetseite handelt … es geht um Platz“): Impressum, Datenschutz, Haftung und Lizenz stehen in
   rechtliches.html, erreichbar unter ⋯ (zwei Tipps), in den Einstellungen und in der Hilfe. */

/* ---------- Ansichten ---------- */
function sucheFeld(){
  return `<form class="suche" data-form="suche">${ic('lupe')}<input name="q" value="${esc(s.frage)}" placeholder="Welche Unterlage brauchst du?" aria-label="Suchen" autocomplete="off"><button type="button" class="suchknopf" data-a="suche-leer" aria-label="Eingabe löschen" data-tipp="Eingabe löschen" ${s.frage ? '' : 'hidden'}>${ic('zu')}</button>${T() && T().diktat.moeglich() ? `<button type="button" class="suchknopf" data-a="suche-mikro" aria-label="Sprechen" data-tipp="Sprechen" data-tipp2="Sag, was du suchst. Noch einmal tippen beendet und sucht.">${ic('mikro')}</button>` : ''}<button class="knopf" type="submit">Finden</button></form><div id="suchvor" aria-live="polite"></div>`;
}
/* Gezeigt werden die ersten 60 Treffer, der Rest auf Tipp (0.9.69): 600 Zeilen auf einmal hielten das Tablet an. Die Zahl nennt weiter alle. */
/* Treffer sortieren (0.9.87, Klaus 01.01.2027: „Pfeil nach oben und unten … Da muss nicht stehen sortieren, sondern einfach nur draufklicken … nach Datum oder nach Name“): ein Knopf ↑↓ neben der Zahl der Treffer öffnet Datum · Name; noch ein Tipp auf dieselbe
   Wahl dreht die Richtung. Jede neue Suche beginnt wieder mit den besten Treffern. Unterlagen ohne Datum stehen immer am Ende. */
const tSort = () => s.tsort && s.tsort.frage === s.frage ? s.tsort : { frage:s.frage, nach:'', ab:false, auf:false };
const tVergleich = (a, b) => { const x = tSort(), text = (p, q) => String(p).localeCompare(String(q), 'de', {numeric:true, sensitivity:'base'}), name = text(echtTitel(a), echtTitel(b)); if (x.nach === 'name') return x.ab ? -name : name;
  const p = a.documentDate || '', q = b.documentDate || ''; return !p !== !q ? (p ? -1 : 1) : (x.ab ? text(p, q) : text(q, p)) || name; };
const tsKnopf = () => `<button class="rund klein geist" data-a="tsort" aria-label="Treffer sortieren" aria-expanded="${tSort().auf}" data-tipp="Treffer sortieren">${ic('aufab')}</button>`;
const tsLeiste = () => { const x = tSort(); if (!x.auf) return ''; const k = (n, w, ab, auf) => `<button class="knopf hell klein" data-a="tsort-nach" data-n="${n}" aria-pressed="${x.nach === n}"${x.nach === n ? ` aria-label="${w}, ${x.ab ? ab : auf}"` : ''}>${w}${x.nach === n ? ic((n === 'datum') !== x.ab ? 'runter' : 'hoch') : ''}</button>`;
  return `<div class="tsleiste" role="group" aria-label="Treffer sortieren">${k('datum', 'Datum', 'älteste zuerst', 'neueste zuerst')}${k('name', 'Name', 'Z bis A', 'A bis Z')}${x.nach ? '<button class="knopf hell klein" data-a="tsort-nach" data-n="">Beste zuerst</button>' : ''}</div>`; };
const trefferZeig = () => s.trefferFrage === s.frage ? s.trefferZeig : 60;
const trefferMehr = () => { s.trefferZeig = trefferZeig() + 60; s.trefferFrage = s.frage; const o = $('trefferort'); if (o) o.innerHTML = treffer(); };
const sinnTeil = (l, ende) => `<div class="abschnitt" id="sinn-treffer"><h2>Passt vielleicht dem Sinn nach <span>deine Unterlagen · die Zahl ist die Nähe zur Frage, 0 heißt fremd</span>${ende}<div class="liste">${l.map(x => echtZeile(x.d, x.h.naehe === null ? 'dem Sinn nach' : 'dem Sinn nach · ' + x.h.naehe.toFixed(2).replace('.', ','), x.h)).join('')}</div></div>`;
function treffer(){
  // Klaus 02.12.2026: die erfundenen Beispiele der ersten Vorschau stehen nicht mehr unter den Treffern („Mappe öffnen“ und „Bearbeiten
  // mit“ öffneten dort nur das Tool, ohne Datei). Gezeigt werden nur echte Unterlagen.
  const t = [], es = echtSuche(s.frage), ids = es.ids, dok = new Map((echt.liste || []).map(d => [d.id, d])), hat = new Set(ids), e = ids.map(id => dok.get(id)).filter(Boolean);
  // Dem Sinn nach (eigener Abschnitt ganz unten, was die Wörter treffen steht oben): die Rangliste kommt verschmolzen aus Wörtern und
  // Bedeutung (Sage-Protokol). Gezeigt wird, was die Wortsuche oben nicht schon hat – mit der zentrierten Nähe: Fremdes liegt dort
  // um 0, darum zählt erst, was klar darüber liegt und mindestens halb so nah ist wie das Beste. Untere Grenze 0,2: am Tablet
  // (0.4.0, drei Unterlagen) kam Fremdes auf 0,11 und 0,16. Die zweite Grenze ist weiter geschätzt, die Zahl steht an der Zeile. Ist der Bestand für einen Mittelwert zu
  // klein, gibt es keine Nähe; dann die ersten drei der Rangliste, ohne Zahl.
  // Im Text gefunden: alle Inhaltswörter der Frage stehen im gelesenen Inhalt (auch im PDF) – das ist ein Wort-Treffer und steht oben.
  const imText = bed.zu === s.frage && echt.liste ? bed.treffer.filter(h => h.imText && !hat.has(h.id)).map(h => ({d:dok.get(h.id), h})).filter(x => x.d) : [];
  const rang = bed.zu === s.frage && echt.liste ? bed.treffer.filter(h => !hat.has(h.id) && !h.imText) : [];
  const roh = rang.some(h => h.naehe !== null) ? (n => n.filter(h => h.naehe >= 0.2 && h.naehe >= n[0].naehe / 2).slice(0, 5))(rang.filter(h => h.naehe !== null).sort((a, b) => b.naehe - a.naehe)) : rang.slice(0, 3);
  const sinn = roh.map(h => ({d:echt.liste.find(d => d.id === h.id), h})).filter(x => x.d);
  // Was die Suche gelesen hat (Klaus 17.11.: nicht zu sehen, ob der Inhalt der PDFs gelesen wurde)
  const g = bed.zu === s.frage && T() && T().bedeutung.gelesen ? T().bedeutung.gelesen() : null;
  const stand = g ? `<p class="lesestand" id="lesestand">Inhalt gelesen bei ${g.unterlagen - g.ohneInhalt} von ${g.unterlagen} Unterlagen${g.ohneInhalt ? ' – bei den übrigen zählen nur Titel, Bereich und Notiz' : ''}.</p>` : '';
  if (!t.length && !e.length && !imText.length && !sinn.length) return `<div class="abschnitt"><div class="liste"><p class="leer">${bed.sucht ? 'Die Wörter finden nichts. Die Suche nach Bedeutung läuft noch …' + (bed.lage ? ' ' + esc(bed.lage) + '.' : '') : `Nichts gefunden zu „${esc(s.frage)}“. Versuch ein anderes Wort.`}</p></div></div>${stand}`;
  // Steht das Gesuchte bei den Wort-Treffern nur nebenbei im Text und passt etwas dem Sinn nach klar besser, kommt das zuerst (0.9.70)
  const naeheVon = new Map(bed.zu === s.frage ? bed.treffer.map(h => [h.id, h.naehe]) : []), neben = e.length + imText.length && sinn.length && T().suchRang ? [...e.filter(d => es.teil || !T().suchRang(s.frage, d)), ...imText.map(x => x.d)] : [];
  const vorn = neben.length && sinn[0].h.naehe !== null && sinn[0].h.naehe > Math.max(0, ...neben.map(d => naeheVon.get(d.id) || 0)) + 0.1 ? new Set(neben.map(d => d.id)) : null;
  const ts = tSort(), viele = e.length + imText.length + sinn.length > 1, erster = { frei:viele }, kopfEnde = () => erster.frei ? (erster.frei = false, `${tsKnopf()}</h2>${tsLeiste()}`) : '</h2>';
  if (ts.nach) { const l = [...e.map(d => ({d})), ...imText.map(x => ({d:x.d, m:'im Text gefunden', h:x.h}))].sort((a, b) => tVergleich(a.d, b.d)), z = trefferZeig(), nah = [...sinn].sort((a, b) => tVergleich(a.d, b.d));
    return `${l.length ? `<div class="abschnitt" id="echt-treffer"><h2>Deine Unterlagen <span>${l.length} Treffer</span>${es.teil && e.length ? '<span>nicht alle Wörter passen</span>' : ''}${kopfEnde()}<div class="liste">${l.slice(0, z).map(x => echtZeile(x.d, x.m, x.h)).join('')}${l.length > z ? '<button class="zeile emehr" data-a="treffer-mehr"><span class="mitte"><strong>Weitere zeigen</strong></span></button>' : ''}</div></div>` : ''}
   ${nah.length ? sinnTeil(nah, kopfEnde()) : ''}${stand}`; }
  const wortTeil = (e, imText, kopf, id) => !e.length && !imText.length ? '' : `<div class="abschnitt" id="${id}"><h2>${kopf} <span>${e.length + imText.length} Treffer</span>${es.teil && e.length ? teil : ''}${kopfEnde()}<div class="liste">${e.slice(0, trefferZeig()).map(d => echtZeile(d)).join('')}${imText.slice(0, trefferZeig()).map(x => echtZeile(x.d, 'im Text gefunden', x.h)).join('')}${Math.max(e.length, imText.length) > trefferZeig() ? '<button class="zeile emehr" data-a="treffer-mehr"><span class="mitte"><strong>Weitere zeigen</strong></span></button>' : ''}</div></div>`;
  const b = new Set(t.map(d=>d.bereich)).size, teil = '<span>nicht alle Wörter passen</span>';
  return `${vorn ? wortTeil(e.filter(d => !vorn.has(d.id)), [], 'Deine Unterlagen', 'echt-treffer') : wortTeil(e, imText, 'Deine Unterlagen', 'echt-treffer')}
   ${t.length ? `<div class="abschnitt" id="beispiel-treffer"><h2>${t.length} ${t.length===1?'Beispiel':'Beispiele'} <span>aus ${b} ${b===1?'Bereich':'Bereichen'} · anhaken zum Sammeln</span>${t.teil ? teil : ''}</h2>
   <div class="liste">${t.map(d => docZeile(d,{haken:true})).join('')}</div>${s.wahl.size?`<div class="leiste"><span>${s.wahl.size} gesammelt</span><button class="knopf" data-a="mappe">Mappe öffnen ${ic('pfeil')}</button></div>`:''}</div>` : ''}
   ${sinn.length ? sinnTeil(sinn, kopfEnde()) : ''}
   ${vorn ? wortTeil(e.filter(d => vorn.has(d.id)), imText, 'Kommt im Text vor', 'neben-treffer') : ''}
   ${stand}`;
}
/* Abschnitte der Startseite als Knopf, eingeklappt (Klaus 18.11.: bei 100 Unterlagen wird die Seite sonst endlos). Offen/zu wird gemerkt. */
const klapp = (() => { try { return JSON.parse(localStorage.getItem('pa_klapp') || '{}') || {}; } catch { return {}; } })();
const klappTeil = (id, titel, unter, innen, attr = '') => `<details class="abschnitt klapp" ${attr} data-klapp="${id}" ${klapp[id] ? 'open' : ''}><summary><b>${titel}</b><span>${unter}</span>${ic('weiter')}</summary><div class="liste">${innen}</div></details>`;
document.addEventListener('toggle', ev => { const d = ev.target; if (!d.dataset || !d.dataset.klapp) return; kartenHoehe(); klapp[d.dataset.klapp] = d.open ? 1 : 0; try { localStorage.setItem('pa_klapp', JSON.stringify(klapp)); } catch { /* gilt dann bis zum Neuladen */ } }, true);
/* Fällig, echt (0.6.0): offene Termine, Fristen und Erinnerungen aus dem Tresor – dieselben wie in „Mein Kalender“. Ein Tipp öffnet den Kalender an dem Tag. */
const tagHeute = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
const tagText = t => `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}`;
function echtTerminZeile(t){
  const n = Math.round((new Date(t.tag + 'T00:00') - new Date(tagHeute() + 'T00:00')) / 864e5);
  return `<button class="zeile" data-a="kal-tag" data-tag="${t.tag}" data-id="${esc(t.id)}"><span class="art" style="background:#ece7f8;color:#5b3aa6">${ic('kalender')}</span><span class="mitte"><strong>${esc(t.titel)}</strong><small>${t.art} · ${tagText(t.tag)}${t.bis ? ' – ' + tagText(t.bis) : ''}${t.zeit ? ' · ' + t.zeit + ' Uhr' : ''}</small></span><span class="marke2 ${n < 14 && t.art !== 'Termin' ? 'm-rot' : 'm-grau'}">${n < 0 && t.art === 'Termin' ? 'läuft' : n < 0 ? 'überfällig' : n === 0 ? 'heute' : n === 1 ? 'morgen' : 'in ' + n + ' Tagen'}</span></button>`;
}
function faelligTeil(){
  const t = echt.termine || [];
  return klappTeil('faellig', 'Fällig', t.length ? `${t.length} ${t.length === 1 ? 'Eintrag' : 'Einträge'} im Kalender` : 'nichts offen', t.length ? t.slice(0, 5).map(echtTerminZeile).join('') + (t.length > 5 ? `<button class="zeile" data-a="kalender-alle"><span class="mitte"><strong>Alle im Kalender ansehen</strong></span></button>` : '') : `<p class="leer">Nichts offen. <button class="knopf hell klein" data-a="kalender">Kalender öffnen</button></p>`, 'id="faellig"');
}
/* P19b (Klaus 02.12.): die großen Blöcke der Startseite lange drücken und ziehen; gemerkt pa_start_reihe_v1. Kein „Zurücksetzen“ (Klaus). */
const startReihe = () => { const r = merkLesen('pa_start_reihe_v1', []); const alle = ['ak', 'bereiche']; return [...r.filter(x => alle.includes(x)), ...alle.filter(x => !r.includes(x))]; };
/* Mehrere überfällige Fristen mit demselben Tag, die an keinem Brief hängen (0.9.69): einmal fragen. „Alle: keine Frist“ hakt sie ab, mit Rückgängig; × lässt sie, wie sie sind. Gemerkt sind die gefragten Einträge. */
const GLEICH = 'pa_gleicher_tag_v1', gleichGefragt = g => { const w = new Set(merkLesen(GLEICH, [])); return g.eintraege.every(x => w.has(x.id)); };
const gleichMerken = g => { try { localStorage.setItem(GLEICH, JSON.stringify([...new Set([...merkLesen(GLEICH, []), ...g.eintraege.map(x => x.id)])].slice(-2000))); } catch { /* dann fragt es noch einmal */ } };
function gleicherTagZeile(){ const g = echt.gleich; if (echt.gleichWeg) return `<div class="gleicher-tag" id="gleicher-tag" role="status"><span>${echt.gleichWeg.length} Einträge abgehakt</span><button class="knopf hell klein" data-a="gleich-zurueck">Rückgängig</button><button class="rund klein" data-a="gleich-zu" aria-label="Ausblenden">${ic('zu')}</button></div>`;
  if (!g || gleichGefragt(g)) return ''; const n = g.eintraege.length;
  return `<div class="gleicher-tag" id="gleicher-tag"><span><b>${n} Fristen</b> haben alle denselben Tag (${tagText(g.tag)}), der nicht aus einem Brief stammt.</span><button class="knopf hell klein" data-a="gleich-ansehen" aria-expanded="${!!echt.gleichAuf}">Ansehen</button><button class="knopf hell klein" data-a="gleich-keine">Alle: keine Frist</button><button class="rund klein" data-a="gleich-zu" aria-label="So lassen">${ic('zu')}</button>${echt.gleichAuf ? `<ul>${g.eintraege.map(x => `<li>${esc(x.titel)}</li>`).join('')}</ul>` : ''}</div>`; }
function vStart(){
  return `${s.frage ? '' : leerZeile() + angefangenZeile() + betraegeZeile() + erkZeile() + gleicherTagZeile() + dokEntwurfZeile() + einrichtenLeiste()}<h1 class="titel nurpc">Was möchtest du finden?</h1>${sucheFeld()}
  ${s.frage ? `<div id="bedort">${bedZeile()}</div><div id="trefferort">${treffer()}</div>` : `<div class="startbloecke" data-zieh-gruppe="start">${startReihe().map(b => b === 'ak' ? aktenschrank() : bereicheKacheln()).join('')}</div>`}`;
}
/* ---------- Aktenschrank (Plan 02.12.2026 P4, Klaus' Vorschau-Ja): „Alles Wichtige an einem Ort“ unter dem Suchfeld – der Vordereingang.
   Dieselben fünf Dinge wie „Wo liegt was? › 2 · Der Tresor“ (der Baum bleibt der Hintereingang). Reihenfolge nach Klaus: Termine, E-Mails,
   Eingang, Portemonnaie, Unterlagen. Termine und Unterlagen klappen darunter auf (immer nur eins, gemerkt in pa_klapp.ak); E-Mails,
   Eingang und Portemonnaie springen direkt hin. „Deine Unterlagen“ und „Fällig“ stehen nicht mehr extra da. Keine Erklärsätze. */
/* P16a (Klaus 02.12.): Kästen lange drücken und ziehen; Reihenfolge gemerkt (pa_ak_reihe_v1). Ab Werk Klaus' Reihenfolge. */
const akReihe = () => { const alle = ['kal', 'mail', 'eingang', 'geld', 'unt'], r = merkLesen('pa_ak_reihe_v1', []); return [...r.filter(x => alle.includes(x)), ...alle.filter(x => !r.includes(x))]; };
function aktenschrank(){
  const l = echt.liste, t = echt.termine || [], faellig = t.filter(istFaellig).length;
  const pmN = pm.liste ? pm.liste.length : echt.pmZahl ?? null;
  // Termine und Unterlagen klappen darunter auf (beide dürfen offen sein); gemerkt in pa_klapp unter „faellig“ und „echt“ wie bisher.
  const offen = {kal:!!klapp.faellig, unt:!!klapp.echt};
  const kachel = (k, titel, unter, zahl, klappt) => `<button class="ak-z${offen[k] ? ' auf' : ''}" data-a="ak" data-k="${k}" data-zieh="${k}" ${klappt ? `aria-expanded="${!!offen[k]}"` : ''}><b>${titel}</b><small>${unter}</small><em>${zahl}</em><i class="ak-pfeil" aria-hidden="true">${klappt ? (offen[k] ? '▾' : '▸') : '›'}</i></button>`;
  const fl = t.length ? `${t.length} ${t.length === 1 ? 'Eintrag' : 'Einträge'} im Kalender` : 'nichts offen';
  return `<section class="ak" id="aktenschrank" data-block="ak" data-bereit="${l === null ? 0 : 1}">
   <div class="ak-kopf zieh-kopf"><div class="ak-t"><small>PRIVATER AKTENSCHRANK</small><strong>Alles Wichtige an einem Ort</strong></div><button class="rund klein geist" data-a="export" aria-label="Tresor & Sicherung" data-tipp="Tresor & Sicherung">${ic('schild')}</button></div>
   <div class="ak-reihe" data-zieh-gruppe="ak">${akReihe().map(k => ({
    kal: () => kachel('kal', 'Termine & Fristen', faellig ? `<span class="rot">${faellig} fällig</span>` : 'nichts fällig', t.length, true),
    mail: () => kachel('mail', 'E-Mails', 'alle Postfächer', mailNeu.zahl === null ? '' : mailNeu.zahl + ' neu', false),
    eingang: () => kachel('eingang', 'Eingang', 'noch in keiner Akte', l === null ? '' : einordnenZahl(), false),
    geld: () => kachel('geld', 'Portemonnaie', 'Posten und Bons', pmN === null ? '' : pmN, false),
    unt: () => kachel('unt', 'Unterlagen', 'in Akten, je Person', l === null ? '' : (echt.leer || echt.fehler) && !l.length ? '–' : l.length, true) })[k]()).join('')}
   </div>
   <details class="ak-auf klapp" id="faellig" data-klapp="faellig" ${offen.kal ? 'open' : ''}><summary class="ak-sum">Fällig · ${fl}</summary><div class="liste ak-termine">${t.length ? t.map(echtTerminZeile).join('') + `<button class="zeile" data-a="kalender-alle"><span class="mitte"><strong>${t.length > 5 ? `Alle ${t.length} im Kalender ansehen` : 'Kalender öffnen'}</strong></span>${ic('weiter')}</button>` : ''}</div></details>
   <details class="ak-auf ak-unterlagen klapp" id="echt" data-klapp="echt" data-bereit="${l === null ? 0 : 1}" ${offen.unt ? 'open' : ''}><summary class="ak-sum">Deine Unterlagen · ${l && !echt.fehler ? l.length : ''}</summary>${echtInnen()}</details>
   ${akFelder()}
   <div class="ak-wege"><button class="knopf hell" data-a="mail-schreiben">${ic('mail')} E-Mail schreiben</button></div>
  </section>`;
}
/* Aktenschrank, drei flache Felder (0.9.26, Vorbereitung Punkt 1, Klaus 03.12.: „nicht Neues, sondern Aktuelles“; „nicht zu hoch, nicht zu fett“).
   Ersetzt die Zeile „Neues“ (die zeigte immer die zuletzt abgelegte Unterlage, auch längst eingeordnet).
   · Als Nächstes – bis zu drei Termine/Fristen nebeneinander, Rechnung der Familienakte (`buildFamilyCockpit` im Klon, T().kalender.alsNaechstes);
     Tipp → Kalender an dem Tag, „alle“ → Kalender „Alle offenen“.
   · Zuletzt bearbeitet – die Unterlage, die zuletzt eingeordnet oder geändert wurde (Merker pa_zuletzt_bearbeitet_v1 in src/tresor.ts).
   · Neu – nur, was neu und noch nicht bearbeitet ist: im Eingang (keine Akte, keine Person, nicht vom Organizer/von KI eingeordnet) und
     höchstens 30 Tage alt (wie „neu“ im Cockpit der Familienakte). Eingeordnet → fällt heraus. Tipp → Eingang. Leer = grau. */
const AK_MARKE = { overdue:'überfällig', today:'heute', dueSoon:'bald fällig', attention:'Achtung', open:'offen', new:'neu', termin:'Termin' };
const NEU_TAGE = 30;
function zuletztBearbeitet(){ try { const m = JSON.parse(localStorage.getItem('pa_zuletzt_bearbeitet_v1') || 'null'); const d = m && (echt.liste || []).find(x => x.id === m.id); return d ? { d, zeit: m.zeit } : null; } catch { return null; } }
function neuUnbearbeitet(){ const grenze = Date.now() - NEU_TAGE * 864e5, zb = zuletztBearbeitet();
  return offenEinordnen().filter(d => (!d.addedAt || Date.parse(d.addedAt) >= grenze) && (!zb || zb.d.id !== d.id)).sort((a, b) => String(b.addedAt || '').localeCompare(String(a.addedAt || ''))); }
/* Frisch Abgelegtes (0.9.70: nach 556 abgelegten Unterlagen stand hier „nichts Neues“, weil sie schon eingeordnet waren): die Unterlagen des jüngsten Tages, höchstens eine Woche alt. */
function frischAbgelegt(){ const l = echt.liste || []; let j = ''; for (const d of l) if ((d.addedAt || '') > j) j = d.addedAt; if (!j || Date.now() - Date.parse(j) > 7 * 864e5) return null; const tag = tagVon(j), dran = l.filter(d => d.addedAt && tagVon(d.addedAt) === tag), h = tagHeute();
  return { n:dran.length, d:dran.reduce((a, b) => (b.addedAt > a.addedAt ? b : a)), wann:tag === h ? 'heute' : tag === tagVon(new Date(Date.now() - 864e5).toISOString()) ? 'gestern' : echtDatum(tag) }; }
const tagVon = iso => { const d = new Date(iso), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
function akFelder(){
  if (echt.liste === null || echt.fehler) return '<div id="ak-felder"></div>';
  const n = echt.naechstes || [], zb = zuletztBearbeitet(), neu = neuUnbearbeitet(), fr = frischAbgelegt();
  const termin = x => `<button class="ak-jetzt-k" data-a="kal-tag" data-tag="${esc(x.tag)}" data-id="${esc(x.id)}" data-jetzt-art="${esc(x.marke)}"><span class="ak-marke m-${esc(x.marke)}">${AK_MARKE[x.marke] || 'offen'}</span><b>${esc(x.titel)}</b><small>${esc(x.detail || '')}</small></button>`;
  return `<div id="ak-felder">
   <div class="ak-jetzt" data-als-naechstes><span class="ak-feld-kopf">Als Nächstes</span>${n.length ? `<div class="ak-jetzt-reihe">${n.map(termin).join('')}</div><button class="ak-alle" data-a="kalender-alle">alle ansehen ${ic('weiter')}</button>` : '<span class="ak-leer">nichts offen</span>'}</div>
   ${zb ? `<button class="ak-feld" data-a="echt-auf" data-id="${esc(zb.d.id)}" data-zuletzt-bearbeitet><span class="ak-feld-kopf">Zuletzt bearbeitet</span><span class="t"><b>${esc(echtTitel(zb.d))}</b> · ${esc(zb.d.category || 'Sonstiges')} · ${echtDatum(zb.zeit)}</span>${ic('weiter')}</button>`
        : fr ? `<button class="ak-feld" data-a="echt-auf" data-id="${esc(fr.d.id)}" data-zuletzt-bearbeitet><span class="ak-feld-kopf">Zuletzt abgelegt</span><span class="t"><b>${esc(echtTitel(fr.d))}</b> · ${esc(fr.d.category || 'Sonstiges')} · ${fr.wann}</span>${ic('weiter')}</button>`
        : `<div class="ak-feld leer" data-zuletzt-bearbeitet><span class="ak-feld-kopf">Zuletzt bearbeitet</span><span class="ak-leer">noch nichts</span></div>`}
   ${fr && fr.n > neu.length ? `<button class="ak-feld" data-a="echt-neueste" data-neu-feld><span class="ak-feld-kopf neu">Neu</span><span class="t"><b>${fr.n} neue ${fr.n === 1 ? 'Unterlage' : 'Unterlagen'}</b> · ${fr.wann}${neu.length ? ` · ${neu.length} im Eingang` : ''}</span>${ic('weiter')}</button>`
    : neu.length ? `<button class="ak-feld" data-a="geh" data-zu="eingang" data-neu-feld><span class="ak-feld-kopf neu">Neu</span><span class="t"><b>${neu.length}</b> · ${esc(echtTitel(neu[0]))}${neu.length > 1 ? ' …' : ''}</span>${ic('weiter')}</button>`
        : `<div class="ak-feld leer" data-neu-feld><span class="ak-feld-kopf">Neu</span><span class="ak-leer">nichts Neues</span></div>`}
  </div>`;
}
function akFelderNeu(){ const e = $('ak-felder'); if (e) e.outerHTML = akFelder(); }
/* Neue E-Mails aller Postfächer – nur, wo die App es kann (Android-App mit dem Postfach von Private Brain); sonst ohne Zahl. */
const mailNeu = { zahl:null, zeit:0, laeuft:false };
/* P4/P7 (Klaus 02.12.): einmal im Hintergrund alle Postfächer fragen – Posteingang, ungelesen (IMAP STATUS über ProMail von Private Brain,
   dessen Plugin die geerbte MainActivity anmeldet). Nur in der Android-App, höchstens alle 15 Minuten. Ist das Internet der App aus,
   lehnt ProMail selbst ab (APP_OFFLINE) – dann bleibt die Kachel ohne Zahl. Nie eine Meldung, nichts wird geändert. */
async function mailNeuHolen(){
  const c = window.Capacitor, P = c && c.Plugins && c.Plugins.ProMail;
  if (!(c && c.isNativePlatform && c.isNativePlatform()) || !P || typeof P.accounts !== 'function' || typeof P.folders !== 'function') return;
  if (mailNeu.laeuft || Date.now() - mailNeu.zeit < 15 * 60e3) return; mailNeu.laeuft = true; mailNeu.zeit = Date.now();
  try { const konten = ((await P.accounts()) || {}).items || []; let n = 0, gelesen = 0;
    for (const k of konten) { try { const f = ((await P.folders({account:k.id})) || {}).items || [];
      const ein = f.find(x => String(x.path || '').toUpperCase() === 'INBOX'); if (ein && Number.isFinite(ein.unread)) { n += ein.unread; gelesen++; } } catch { /* dieses Postfach zählt nicht */ } }
    mailNeu.zahl = gelesen ? n : null;
  } catch { mailNeu.zahl = null; } finally { mailNeu.laeuft = false; }
  const em = document.querySelector('.ak-z[data-k=mail] em'); if (em) em.textContent = mailNeu.zahl === null ? '' : mailNeu.zahl + ' neu'; }

/* Bereiche der Startseite, echt (0.7.0, Klaus 18.11. zu E: „echt machen“): die Bereiche, in denen Unterlagen liegen, mit ihrer Zahl.
   Ein Tipp zeigt den Bereich im Baum über „Deine Unterlagen“ (Sortieren: Bereich). */
const KFARBE = [['#61b4ef','#2c79c5'],['#77d48a','#27945c'],['#ffd75a','#d79a16'],['#ff8f7d','#d34a4a'],['#b69be6','#7550c2'],['#5fd0c6','#16867f']];
/* 0.9.4 (Klaus 20.11., Bild der Pro-App mit leerer Akte: „nur leere Container sieht hässlich aus, ich will was fürs Auge“): sechs
   Grundbereiche stehen immer da, auch bei leerer Akte („noch leer“); dazu jeder weitere Bereich, in dem Unterlagen liegen. */
const GRUNDBEREICHE = ['Familie & persönliche Dokumente', 'Finanzen & Konten', 'Gesundheit & Pflege', 'Haus & Wohnung', 'Versicherungen', 'Auto & Mobilität'];
/* P20b (Klaus 02.12.): Bereiche ordnen – Nächste Frist · Meiste Unterlagen · Zuletzt abgelegt · A–Z · Eigene (von Hand gezogen). */
const BEREICHE_SORT = [['az', 'A–Z'], ['frist', 'Nächste Frist'], ['meiste', 'Meiste Unterlagen'], ['zuletzt', 'Zuletzt abgelegt'], ['eigene', 'Eigene Reihenfolge']];
const merkLesen = (k, vorgabe) => { try { const v = localStorage.getItem(k); return v === null ? vorgabe : JSON.parse(v); } catch { return vorgabe; } };
const merkSchreiben = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gilt dann nur jetzt */ } };
const bereicheSort = () => { const a = merkLesen('pa_bereiche_sort_v1', 'az'); return BEREICHE_SORT.some(x => x[0] === a) ? a : 'az'; };
/** Frist einer Unterlage als JJJJ-MM-TT (aus der Notiz des Organizers: „Frist: 14.09.2026“ oder „2026-09-14“), sonst null. */
function fristTag(d){ const f = String(notizAngabe(d, 'Frist') || ''); let m = f.match(/(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0]; m = f.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; }
function bereicheOrdnen(g, l){
  const art = bereicheSort(), name = (a, b) => String(a[0]).localeCompare(String(b[0]), 'de');
  const von = b => l.filter(d => bereichKern(kanonBereich(d.category)) === bereichKern(b));
  if (art === 'meiste') return g.slice().sort((a, b) => b[1] - a[1] || name(a, b));
  if (art === 'zuletzt') { const z = b => von(b).reduce((m, d) => String(d.addedAt || '') > m ? String(d.addedAt || '') : m, ''); return g.slice().sort((a, b) => z(b[0]).localeCompare(z(a[0])) || name(a, b)); }
  if (art === 'frist') { const h = tagHeute(), f = b => von(b).map(fristTag).filter(t => t && t >= h).sort()[0] || '9999'; return g.slice().sort((a, b) => f(a[0]).localeCompare(f(b[0])) || name(a, b)); }
  if (art === 'eigene') { const r = merkLesen('pa_bereiche_reihe_v1', []), pos = b => { const i = r.indexOf(b); return i < 0 ? 1e6 : i; }; return g.slice().sort((a, b) => pos(a[0]) - pos(b[0]) || name(a, b)); }
  return g.slice().sort(name);
}
document.addEventListener('change', ev => { if (ev.target && ev.target.id === 'bereiche-sort') { merkSchreiben('pa_bereiche_sort_v1', ev.target.value); mainZeigen(); } });
/* Alle Kacheln gleich groß (0.9.70, Klaus 25.12.2026: „Hauptsache, die Button haben alle dieselbe Größe“). Der Name hat höchstens zwei Zeilen aus ganzen Wörtern: erst kleinere Schrift, dann der
   feste Kurzname; nur wenn auch der nicht passt, Trennung an der Silbe (`TRENNEN`); der volle Name steht im title und im aria-label. */
/* Zwei Stufen: auf Geräten mit breiter Schrift reicht der erste Kurzname nicht (im Prüflauf mit anderer Schrift aufgefallen). */
const BEREICH_KURZ = { 'Familie & persönliche Dokumente':['Familie & pers. Dokumente', 'Familie & Persönliches'], 'Einkäufe, Rechnungen & Garantien':['Einkäufe, Rechn. & Garantien', 'Einkäufe & Garantien'], 'Rente, Arbeit & Sozialversicherung':['Rente, Arbeit & Sozialvers.', 'Rente & Arbeit'], 'Erbschaft, Vollmachten & Vorsorge':['Erbschaft, Vollm. & Vorsorge', 'Erbschaft & Vorsorge'], 'Technik, Geräte & Reparaturen':['Technik, Geräte & Rep.', 'Technik & Geräte'] };
const TRENNEN = [['Sozialversicherung','Sozial\u00adversicherung'], ['Versicherungen','Versiche\u00adrungen'], ['persönliche','persön\u00adliche'], ['Reparaturen','Repara\u00adturen'], ['Abonnements','Abonne\u00adments'], ['Rechnungen','Rech\u00adnungen'], ['Versorgung','Versor\u00adgung'], ['Grundstück','Grund\u00adstück'], ['Vollmachten','Voll\u00admachten']];
const bereichName = b => esc(TRENNEN.reduce((s, [w, x]) => s.split(w).join(x), b));
function bereicheKacheln(){
  const l = echt.liste || [];
  const zahl = new Map(); for (const d of l) { const k = kanonBereich(d.category); zahl.set(k, (zahl.get(k) || 0) + 1); }
  const voll = [...zahl].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'de'));
  const leer = GRUNDBEREICHE.filter(b => ![...zahl.keys()].some(k => bereichKern(k) === bereichKern(b))).map(b => [b, 0]);
  const g = bereicheOrdnen([...voll, ...leer], l); // Klaus 23.11.: ab Werk nach dem Alphabet; 02.12.: wählbar (P20b)
  const art = bereicheSort();
  return `<div class="abschnitt" id="bereiche" data-block="bereiche"><h2 class="zieh-kopf">Bereiche <span>${g.length}</span><select class="bsort" id="bereiche-sort" aria-label="Bereiche ordnen" data-tipp="Bereiche ordnen – oder lange drücken und ziehen">${BEREICHE_SORT.map(([k, t]) => `<option value="${k}" ${k === art ? 'selected' : ''}>${t}</option>`).join('')}</select></h2><div class="kacheln bereichsraster" data-zieh-gruppe="bereiche">${g.map(([b, n], i) => `<button class="kachel${n ? '' : ' leer'}" style="--a:${KFARBE[i % 6][0]};--b:${KFARBE[i % 6][1]}" data-a="echt-bereich" data-k="${esc(b)}" data-zieh="${esc(b)}" title="${esc(b)}" aria-label="${esc(b)}, ${n ? `${n} ${n === 1 ? 'Unterlage' : 'Unterlagen'}` : 'noch leer'}"><span class="tupfer eckig">${ic('akten')}</span><span><strong data-name="${esc(b)}">${esc(b)}</strong><small>${n ? `${n} ${n === 1 ? 'Unterlage' : 'Unterlagen'}` : 'noch leer'}</small></span></button>`).join('')}</div></div>`;
}
function vAkten(){ return window.PAAkten ? PAAkten.ansicht() : '<h1 class="titel">Akten</h1>'; } /* Baum, Ziehen, Menü an der Datei, Verschieben, Seiten ordnen: akten.js (0.9.72) */
/* Steckbrief der Person (0.9.4, Familienakte 2.28.75): Kontakt, Ausweise & Nummern (Nummer verdeckt, gültig bis, Foto), weitere Einträge.
   Rechts über den Unterlagen der Person, einklappbar (pa_klapp.stb, ab Werk zu), Zahl daneben. Lesen und Speichern über T().akten –
   gespeichert wird nur über den Kern des Klons (updateLocalPersonContact, updateLocalPersonSteckbrief). */
const stb = { daten:{}, laedt:{}, bearb:null, entwurf:null, start:null, offen:new Set() };
async function stbLaden(id){ stb.laedt[id] = 1; try { stb.daten[id] = await T().akten.steckbrief(id) || {kontakt:{}, steckbrief:{ausweise:[], eintraege:[]}}; } catch (err) { toast(fehlerText(err)); } stb.laedt[id] = 0; if (s.ansicht === 'akten') mainZeigen(); }
const stbZahl = x => Object.values(x.kontakt).filter(Boolean).length + x.steckbrief.ausweise.length + x.steckbrief.eintraege.length;
const datumDe = t => /^\d{4}-\d{2}-\d{2}$/.test(t || '') ? tagText(t) : '';
function steckbriefTeil(p){
  const x = stb.daten[p.id];
  if (!x) { if (!stb.laedt[p.id] && T()) stbLaden(p.id); return ''; }
  const ak = T().akten, k = x.kontakt, sb = x.steckbrief, bearb = stb.bearb === p.id;
  let innen;
  if (bearb) {
    const e = stb.entwurf, arten = [...ak.steckbriefArten];
    const kf = ak.kontaktFelder.map(f => `<label>${esc(ak.kontaktBeschriftung[f])}<input class="feld" name="k_${f}" value="${esc(e.kontakt[f] || '')}" autocomplete="off"></label>`).join('');
    const aw = e.ausweise.map((w, i) => `<div class="stbzeile" data-i="${i}" data-eid="${esc(w.id)}"><select class="feld" name="a_art">${[...(w.art && !arten.includes(w.art) ? [w.art] : []), ...arten].map(o => `<option${o === w.art ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select><input class="feld" name="a_nr" value="${esc(w.nummer)}" placeholder="Nummer" autocomplete="off" spellcheck="false"><input class="feld" type="date" name="a_bis" value="${esc(w.gueltigBis)}" aria-label="gültig bis"><button class="rund klein" type="button" data-a="stb-foto" data-i="${i}" aria-label="Foto" data-tipp="Foto">${ic('kamera')}${(w.dokumentIds || []).length ? `<b>${w.dokumentIds.length}</b>` : ''}</button><button class="rund klein" type="button" data-a="stb-weg" data-art="a" data-i="${i}" aria-label="Entfernen">${ic('muell')}</button></div>`).join('');
    const ew = e.eintraege.map((w, i) => `<div class="stbzeile" data-i="${i}" data-eid="${esc(w.id)}"><input class="feld" name="e_name" value="${esc(w.name)}" placeholder="Name" autocomplete="off"><input class="feld" name="e_wert" value="${esc(w.wert)}" placeholder="Wert" autocomplete="off"><button class="rund klein" type="button" data-a="stb-weg" data-art="e" data-i="${i}" aria-label="Entfernen">${ic('muell')}</button></div>`).join('');
    innen = `<form class="stbform" data-form="steckbrief" data-id="${esc(p.id)}"><h4>Kontakt</h4><div class="felder stbkontakt">${kf}</div>
      <h4>Ausweise &amp; Nummern</h4><div id="stb-ausweise">${aw}</div><button class="chip" type="button" data-a="stb-plus" data-art="a">${ic('plus')} Ausweis</button>
      <h4>Weitere Einträge</h4><div id="stb-eintraege">${ew}</div><button class="chip" type="button" data-a="stb-plus" data-art="e">${ic('plus')} Eintrag</button>
      <div class="reihe"><button class="knopf gruen" type="submit">Übernehmen</button><button class="knopf hell" type="button" data-a="stb-stift" data-id="${esc(p.id)}">Abbrechen</button></div></form>`;
  } else {
    const ort = [k.street, [k.postalCode, k.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    const kz = [ort, k.phone, k.email].filter(Boolean).map(t => `<div class="stbwert">${esc(t)}</div>`).join('');
    const az = sb.ausweise.map(w => { const st = ak.ausweisStand(w.gueltigBis); // keine Abdeckung in der App (Klaus 30.11.2026)
      return `<div class="stbwert stbausweis"><b>${esc(w.art)}</b>${w.nummer ? `<span class="stbnr">${esc(w.nummer)}</span>` : ''}${w.gueltigBis ? `<span class="stbbis ${st}">bis ${datumDe(w.gueltigBis)}</span>` : ''}${(w.dokumentIds || []).map(d => `<button class="chip klein" data-a="echt-oeffnen" data-id="${esc(d)}">${ic('kamera')} Foto</button>`).join('')}</div>`; }).join('');
    const ez = sb.eintraege.map(w => `<div class="stbwert"><b>${esc(w.name)}</b> ${esc(w.wert)}</div>`).join('');
    innen = `${kz ? `<h4>Kontakt</h4>${kz}` : ''}${az ? `<h4>Ausweise &amp; Nummern</h4>${az}` : ''}${ez ? `<h4>Weitere Einträge</h4>${ez}` : ''}<div class="reihe"><button class="knopf hell klein" data-a="stb-stift" data-id="${esc(p.id)}">${ic('stift')} Ändern</button></div>`;
  }
  return `<details class="stb" id="steckbrief" data-klapp="stb" ${klapp.stb || bearb ? 'open' : ''}><summary><b>Steckbrief</b><b class="stbzahl">${stbZahl(x)}</b>${ic('weiter')}</summary><div class="stbinnen">${innen}</div></details>`;
}
function stbAusForm(){ const f = document.querySelector('form.stbform'), e = stb.entwurf; if (!f || !e || f.dataset.id !== stb.bearb) return;
  for (const k of T().akten.kontaktFelder) e.kontakt[k] = f.elements['k_' + k].value;
  f.querySelectorAll('#stb-ausweise .stbzeile').forEach(z => { const w = e.ausweise.find(x => x.id === z.dataset.eid); if (!w) return; w.art = z.querySelector('[name=a_art]').value; w.nummer = z.querySelector('[name=a_nr]').value; w.gueltigBis = z.querySelector('[name=a_bis]').value; });
  f.querySelectorAll('#stb-eintraege .stbzeile').forEach(z => { const w = e.eintraege.find(x => x.id === z.dataset.eid); if (!w) return; w.name = z.querySelector('[name=e_name]').value; w.wert = z.querySelector('[name=e_wert]').value; }); }
const stbNeuId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2));
document.addEventListener('submit', async ev => { const f = ev.target; if (f.dataset.form !== 'steckbrief') return; ev.preventDefault(); stbAusForm();
  const id = f.dataset.id, e = stb.entwurf, knopf = f.querySelector('[type=submit]'); knopf.disabled = true;
  try { await T().akten.steckbriefAendern(id, stb.start, e); stb.bearb = null; stb.entwurf = null; angefangenWeg(); await stbLaden(id); toast('Steckbrief gespeichert.'); kandidatenZeigen(id); }
  catch (err) { knopf.disabled = false; toast(fehlerText(err)); } });
/* 0.9.54 (wie FA 2.28.131): nach dem Speichern des Steckbriefs – „n Unterlagen könnten zu NAME gehören – prüfen?“ (Kern des Klons,
   Person im Text über alle Textauszüge, noch nicht verknüpfte). „Alle zuordnen“ fügt die Person hinzu, die bisherige bleibt; Rückgängig. */
async function kandidatenZeigen(id){
  try { const V = T().vorbild, pl = V && await V.personKandidaten(id); if (!pl || !pl.vorschlaege.length) return; const n = pl.vorschlaege.length, name = personName(id) || 'dieser Person';
    vbz.plaene = [{plan:pl, von:name, dazu:true, satz:`${n} ${n === 1 ? 'Unterlage könnte' : 'Unterlagen könnten'} zu ${name} gehören – prüfen?`}]; vbz.fertig = null; vbz.einzeln = false; vorbildZeigen();
  } catch { /* nur ein Vorschlag */ } }
/* Zahlendreher-Warnung beim Eintragen (Prüfziffer IBAN/Steuer-ID/SV-Nr., erst ab voller Länge; nennt die Nummer nie). */
function zahlendreherPruefen(z){
  const nr = z.querySelector('[name=a_nr], [name=e_wert]'); if (!nr || !T() || !T().vorbild) return;
  const bez = (z.querySelector('[name=a_art], [name=e_name]') || {}).value || '', w = T().vorbild.zahlendreher(bez, nr.value);
  let em = z.querySelector('[data-zahlendreher]');
  if (!w) { if (em) em.remove(); return; }
  if (!em) { em = document.createElement('em'); em.className = 'zahlendreher'; em.setAttribute('role', 'alert'); em.setAttribute('data-zahlendreher', ''); z.appendChild(em); }
  em.textContent = w;
}
document.addEventListener('input', ev => { const z = ev.target.closest && ev.target.closest('form.stbform .stbzeile'); if (z) zahlendreherPruefen(z); });
document.addEventListener('change', ev => { const z = ev.target.closest && ev.target.closest('form.stbform .stbzeile'); if (z) zahlendreherPruefen(z); });
/* Eingang, echt (0.7.0): was in der Akte liegt, aber noch keiner Akte und keiner Person zugeordnet ist – bis du es einordnest. */
/* „Mit großer KI sortieren“ (Klaus 28.11.2026, Brief Datei-Organizer docs/BRIEF_SITZUNG_2026-11-30_ALLES-UEBERNEHMEN-FA-PA.md): Vorschläge
   der KI stehen gelb an der Zeile; „Alles übernehmen“ setzt Bereich und Person (nur vorhandene Personen); was die KI „niedrig“ nennt,
   bleibt stehen. Die Akte ist nur Vorschlag – angelegt erst auf Tipp. Kern, Maske und Prüfung aus dem Klon (T().kisort). */
const kiv = (() => { try { return new Map(JSON.parse(localStorage.getItem('pa_ki_vor') || '[]')); } catch { return new Map(); } })();
const kivMerken = () => { try { localStorage.setItem('pa_ki_vor', JSON.stringify([...kiv])); } catch { /* gilt bis zum Neuladen */ } };
const kivOffen = () => offenEinordnen().filter(d => kiv.has(d.id));
const kivAn = v => v.an ?? v.sicher !== 'niedrig';
const kivZeile = d => { const v = kiv.get(d.id); if (!v) return ''; const id = esc(d.id), nied = v.sicher === 'niedrig';
  const t = [v.bereich, v.art, v.personen.length && 'für ' + v.personen.join(', '), v.absender && 'von ' + v.absender, v.betrag && v.betrag + ' €', v.frist && 'Frist ' + echtDatum(v.frist)].filter(Boolean).join(' · ');
  return `<div class="kivor${nied ? ' unsicher' : ''}" data-kivor="${id}"><input type="checkbox" class="haken" data-kihaken="${id}" ${kivAn(v) ? 'checked' : ''} aria-label="Bei „Alles übernehmen“ mitnehmen"><span><b>KI${nied ? ' · prüfen' : ''}:</b> ${esc(t)}</span>
   ${v.akte ? `<button class="knopf klein" data-a="ki-akte" data-id="${id}" data-tipp="Mappe anlegen und die Unterlage hineinlegen">Mappe „${esc(v.akte)}“</button>` : ''}
   <button class="knopf klein" data-a="ki-eins" data-id="${id}">Übernehmen</button><button class="rund klein geist" data-a="ki-weg" data-id="${id}" aria-label="Vorschlag verwerfen" data-tipp="Vorschlag verwerfen">${ic('zu')}</button></div>`; };
async function kiUebernehmen(d, v){
  const hand = new Set((await T().ordnen.hand([d.id]))[d.id] || []); /* von Hand Gesetztes überschreibt die KI nie (0.9.72) */
  const b = echtBezug(d), ps = v.personen.map(n => (AK().personen.find(p => gleichName(p.name, n)) || {}).id).filter(Boolean);
  if (v.bereich && v.bereich !== d.category && !hand.has('bereich')) await T().bereichSetzen(d.id, v.bereich);
  if ((ps.length && !hand.has('person')) || (v.absender && !b.absender.length)) await T().akten.zuordnenAendern(d.id, { personenDazu: hand.has('person') ? [] : ps, absenderWennLeer: v.absender || null });
  T().kisort.lernen(v, v.bereich); kiv.delete(d.id);
}
/* Übernommen = fertig eingeordnet (Klaus 29.11.): keine gelbe Zeile mehr, raus aus dem Eingang, an der Zeile „von KI“. */
const vonKi = d => notizAngabe(d, 'Eingeordnet') === 'von KI';
const kiFertig = vs => T().kisort.fertig(vs.map(v => ({ id: v.docId, art: v.art, betrag: v.betrag, frist: v.frist })));
/* Lehrfälle als Datei (Klaus 28.11.: unten im Fenster, für fehlermuster.mjs im Datei-Organizer). Die Datei bleibt beim Nutzer. */
const lehrZahl = () => { try { return JSON.parse(localStorage.getItem('pa-lehrfaelle') || '[]').length; } catch { return 0; } };
function fKiSort(){
  const n = offenEinordnen().filter(d => (d.textAuszug || '').trim().length > 20);
  fenster(`${fk('Mit großer KI sortieren', n.length + ' im Eingang mit Text')}
   <div class="kiliste">${n.map(d => `<label class="zeile"><input type="checkbox" data-kiwahl="${esc(d.id)}" checked> <span class="mitte"><strong>${esc(echtTitel(d))}</strong></span></label>`).join('') || '<p class="leer">Nichts mit gelesenem Text im Eingang.</p>'}</div>
   <div class="knopfreihe"><label class="kirueck" data-tipp="Die KI stellt bei Unklarem erst Fragen und schickt den Plan nach deinen Antworten"><input type="checkbox" id="ki-rueckfragen" data-ki-rueckfragen ${kiRueck() ? 'checked' : ''}> KI fragt erst nach</label><button class="knopf" data-a="ki-auftrag" ${n.length ? '' : 'disabled'}>Auftrag erstellen</button></div>
   <div id="ki-weiter" ${T().kisort.offen() ? '' : 'hidden'}><div class="knopfreihe">${[['Claude','https://claude.ai/new'],['ChatGPT','https://chatgpt.com/'],['Gemini','https://gemini.google.com/app']].map(([t,u]) => `<button class="knopf" data-a="ki-ziel" data-url="${u}">${t}</button>`).join('')}<button class="knopf" data-a="ki-ziel">Nur kopieren</button><button class="knopf" data-a="ki-datei">Als Datei</button></div>
   <div class="kiklapp"><details data-ki-sieht><summary>Was sieht die KI?</summary><textarea id="ki-sieht" readonly rows="10" aria-label="Das sieht die KI" data-ki-sieht-text></textarea></details>
   <details id="ki-wer" data-ki-wer hidden><summary>Wer ist wer? <span id="ki-wer-zahl"></span></summary><ul id="ki-wer-liste"></ul><textarea id="ki-fragen" rows="3" placeholder="Fragen der KI hier einfügen – mit echten Angaben, nur auf diesem Gerät" data-ki-fragen></textarea><p id="ki-fragen-klar" class="kiklar" data-ki-fragen-klar></p></details></div>
   <textarea id="ki-antwort" rows="4" placeholder="Antwort der KI hier einfügen …"></textarea><div class="knopfreihe"><button class="knopf voll" data-a="ki-lesen">Plan lesen</button>${kiNachKnopf()}</div></div>
   <p id="ki-info" role="status"></p><div id="ki-zurueck" data-ki-zurueck-liste hidden></div><ul id="ki-meldungen" class="kimeld"></ul>${lehrZahl() ? `<p class="kilehr" data-ki-lehr>${lehrZahl()} Lehrfälle · <button class="textknopf" data-a="ki-lehr">Als Datei speichern</button></p>` : ''}`, 'kisort');
  if (T().kisort.offen()) $('ki-sieht').value = kiText;
}
document.addEventListener('change', ev => { const id = ev.target.dataset?.kihaken; if (!id) return; const v = kiv.get(id); if (!v) return; v.an = ev.target.checked; kivMerken();
  const k = document.querySelector('[data-a=ki-alles]'), n = kivOffen().filter(d => kivAn(kiv.get(d.id))).length; if (k) { k.textContent = `Alles übernehmen (${n})`; k.disabled = !n; } });
let kiText = '';
/* Klaus 29.11.: was nach dem Verdecken noch durchscheint, steht mit Unterlage und Angabe da; ein Tipp verdeckt es auch und baut neu. */
let kiVerdecken = [];
function kiListe(liste){
  const b = $('ki-zurueck'); if (!b) return; b.hidden = !liste.length; if (!liste.length) { b.innerHTML = ''; return; }
  const titel = id => { const d = (echt.liste || []).find(x => x.id === id); return d ? echtTitel(d) : id; };
  b.innerHTML = `<p><strong>Nicht an die KI gegangen (${liste.length})</strong> – darin stand nach dem Verdecken noch eine echte Angabe. Die Liste bleibt auf diesem Gerät.</p><ul>${liste.map(z => `<li>${esc(titel(z.id))} – „${esc(z.wert)}“</li>`).join('')}</ul><button class="knopf" data-a="ki-auch-verdecken" data-ki-auch-verdecken>Diese Angaben auch verdecken und neu erstellen</button>`;
  b.dataset.werte = JSON.stringify(liste.map(z => z.wert));
}
/* Teil-Plan (Klaus 29.11.): schickt die KI nicht für alle Kennungen einen Plan, fragt ein Tipp genau die fehlenden nach. */
const kiNachKnopf = () => { const f = window.PrivateAkteTresor?.kisort?.fehlend?.() || []; return f.length ? `<button class="knopf" data-a="ki-nach" data-ki-nachfordern data-tipp="${esc(f.join(', '))}">Fehlende nachfordern (${f.length})</button>` : ''; };
const kiRueck = () => { try { return localStorage.getItem('pa_ki_rueckfragen') !== 'aus'; } catch { return true; } };
function vEingang(){
  const n = echtSortiert(offenEinordnen()), kn = kivOffen(), sicher = kn.filter(d => kivAn(kiv.get(d.id))).length;
  return `<h1 class="titel mitki">Eingang <span class="zahlklein">${n.length}</span><span class="kileiste">${kn.length ? `<button class="knopf" data-a="ki-alles" ${sicher ? '' : 'disabled'} data-tipp="Angehakte Vorschläge der KI übernehmen – danach fertig eingeordnet">Alles übernehmen (${sicher})</button>` : ''}${kiNachKnopf()}<button class="knopf" data-a="ki-sort" ${n.length ? '' : 'disabled'} data-tipp="Pseudonymisiert an eine große KI, zurück kommen Vorschläge">Große KI</button><button class="knopf" data-a="stapel" ${T() ? '' : 'disabled'} data-stapel-knopf data-tipp="Viele Seiten auf einmal: trennen, lesen, einordnen – du bestätigst">Stapel prüfen</button></span></h1>
  ${briefeHolenTeil()}<div class="abschnitt" id="eingang-liste"><div class="liste">${n.length ? n.slice(0, echt.zeig || ECHT_SEITE).map(echtReihe).join('') + (n.length > (echt.zeig || ECHT_SEITE) ? `<button class="zeile emehr" data-a="echt-mehr"><span class="mitte"><strong>Weitere zeigen</strong></span></button>` : '') : '<p class="leer">Alles eingeordnet.</p>'}</div></div>`;
}
/* Der Baum (Bild und Film aus der Discovery-Seite des Datei-Organizers) */
function blaetter(id){ return id==='mail' ? 0 : id==='geld' ? (pm.liste || []).length : id==='sort' ? organizer.length : id==='kal' ? (echt.termine || []).length : docs.filter(d => d.bei===id).length; }
function schild(w){ const [x,y] = w.ort, n = blaetter(w.id), was = w.id==='kal' ? (n===1?' Termin':' Termine') : w.id==='geld' ? ' Posten' : w.id==='mail' ? (n===1?' Mail':' Mails') : (n===1?' Datei':' Dateien');
  return `<button class="schild" style="left:${x}%;top:${y}%;--farbe:${w.a}" data-a="stadt" data-id="${w.id}"><b>${w.name}</b><small>${n ? n+was : 'bereit'}</small></button>`; }
/* „Wo liegt was?“ (Plan 02.12. P6, Klaus: „genauso richtig … so machen“): eine leichte Gebrauchsanweisung – überall antippen, es geht auf.
   Hinzufügen: die farbigen Knöpfe der Leiste klein in der Überschriften-Reihe · Tresor und Sicherung mit dem Schild · Nach außen:
   Portemonnaie → BookLedgerPro als Knöpfe direkt hinter dem Text · Tools mit Strich-Symbolen statt Farbpunkt. Keine Erklärsätze dazu. */
const STADT_IC = {buero:'stift', geld:'geld', sort:'ordner', mail:'netz', kal:'kalender', pdf:'pdf'}; /* P6: Private Brain als Strichgrafik seines Logos (Kugeln im Netz) */
function woLiegtWas(){
  const zl = (a, attr, t, u, n) => `<button class="wozeile" data-a="${a}" ${attr}><span><b>${t}</b><small>${u}</small></span><em>${n}</em></button>`;
  const st = STAEDTE.map(w => `<button class="wostadt" style="--farbe:${w.a}" data-a="stadt" data-id="${w.id}">${ic(STADT_IC[w.id] || 'datei')}${w.name}</button>`).join('');
  const werk = WERK.map(([a, i, t, f]) => `<button class="wominiknopf" style="--a:${WERKFARBE[f][0]};--b:${WERKFARBE[f][1]}" data-a="${a}" aria-label="${t}" data-tipp="${t}">${ic(i)}</button>`).join('')
    + `<button class="wominiknopf hell" data-a="import" aria-label="Importieren" data-tipp="Importieren">${ic('importpfeil')}</button>`;
  return `<div class="abschnitt" id="wo-liegt-was"><h2>Wo liegt was? <span>ein Speicher für alles – der Tresor</span></h2>
  <div class="wo">
   <div class="wokasten" data-wo="hinzu"><h3>1 · Hinzufügen <span class="wominis">${werk}</span></h3><p class="wonotiz">Was noch in keiner Akte liegt, steht im Eingang.</p></div>
   <i class="wopfeil" aria-hidden="true"></i>
   <div class="wokasten tresor"><h3>2 · Der Tresor <small>der einzige Speicher</small><button class="rund klein geist woeinst" data-a="sicherung" aria-label="Tresor & Sicherung" data-tipp="Tresor & Sicherung">${ic('schild')}</button></h3>
    ${zl('geh','data-zu="akten"','Unterlagen','in Akten, je Person',(echt.liste || []).length)}
    ${zl('geh','data-zu="eingang"','Eingang','Neues, bis es in einer Akte liegt',einordnenZahl())}
    ${zl('stadt','data-id="kal"','Termine, Fristen und Notizen','der Kalender der Akte',(echt.termine || []).length)}
    ${zl('stadt','data-id="geld"','Portemonnaie','Posten und die Bons dazu',(pm.liste || []).length)}
    ${zl('stadt','data-id="mail"','E-Mails','in Private Brain, eigene App','›')}</div>
   <i class="wopfeil beide" aria-hidden="true"></i>
   <div class="wokasten"><h3>3 · Tools <small>die Werkzeugstätten im Bild · kein eigener Speicher</small></h3><div class="wostaedte">${st}</div><p class="wonotiz">Ein Werkzeug holt eine Kopie, du arbeitest, „Zur Akte“ legt das Ergebnis als neue Fassung in den Tresor. Die Helfer lesen und schlagen vor, sie behalten nichts.</p></div>
  </div>
  <div class="wo unten">
   <div class="wokasten klein" data-wo="sicherung"><h3><button class="wotitel" data-a="sicherung">Sicherung</button><button class="wominiknopf hell" data-a="sicherung" aria-label="Tresor & Sicherung" data-tipp="Tresor & Sicherung">${ic('schild')}</button></h3><p>Eine Kopie des ganzen Tresors an einem zweiten Ort. Ein Speicher heißt: eine Sicherung reicht.</p></div>
   <div class="wokasten klein aussen" data-wo="aussen"><h3>Nach außen</h3><p>Das Portemonnaie gibt den Monat an BookLedgerPro oder die Familienakte, nur auf deinen Tipp. <span class="woweg"><button class="wominiknopf" style="--a:${WERKFARBE.geld[0]};--b:${WERKFARBE.geld[1]}" data-a="stadt" data-id="geld" aria-label="Portemonnaie" data-tipp="Portemonnaie">${ic('geld')}</button><i aria-hidden="true">→</i><button class="woziel" data-a="hinaus-info">BookLedgerPro</button></span> Sonst verlässt nichts den Tresor.</p></div>
  </div></div>`;
}
function vBaum(){
  const film = s.reisen ? `<video class="baumfilm" src="./bilder/zur-akte.mp4" autoplay muted playsinline onended="this.remove()" onerror="this.remove()"></video>` : '';
  s.reisen = 0;
  return `<h1 class="titel">Der Baum</h1>
  <div class="abschnitt"><div class="baumbild"><img src="./bilder/baum.jpg" width="1280" height="716" alt="Ein großer Baum am Abend. In der Mitte eine leuchtende Halle, an den Ästen kleine Städte. An einem neuen Ast entsteht gerade eine weitere Stadt mit Kränen, bunte Helfer schauen zu.">
   <svg class="wege" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M13 84 C9 90 5 93 0 95" fill="none" stroke="#ffe7ad" stroke-width="2.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/></svg>
   <button class="schild akte" style="left:37%;top:58%" data-a="geh" data-zu="start"><b>${NAME}</b><small>die Akte · ${(echt.liste || []).length} Unterlagen</small></button>
   ${STAEDTE.map(schild).join('')}
   <button class="schild aussen" style="left:0;top:93%" data-a="hinaus-info"><b>→ BookLedgerPro</b><small>Weg nach außen</small></button>${film}</div></div>
  ${woLiegtWas()}`;
}

/* ---------- Fenster ---------- */
function fenster(html, klasse='', stil=''){ $('fensterort').innerHTML = `<div class="schleier" data-a="zu-aussen"><div class="fenster ${klasse}" ${stil?`style="${stil}"`:''} role="dialog" aria-modal="true">${s.ausEinst ? `<button class="einst-zur" data-a="einst">${ic('zurueck')} Einstellungen</button>` : ''}${html}</div></div>`; }
function zu(){ $('fensterort').innerHTML = ''; if (s.offen === 'geld') hbZusammen(); s.offen = null; s.ausEinst = false; }
function menueZu(){ $('menueort').innerHTML = ''; }
const fk = (t, u='', extra='') => `<div class="fkopf"><h2>${t}${u?`<small>${u}</small>`:''}</h2>${arbeitZeichen()}${extra}<button class="rund" data-a="zu" aria-label="Schließen">${ic('zu')}</button></div>`;
function fDoc(id){
  const d = docs.find(x => x.id == id); if (!d) return;
  const knopf = d.bei
    ? `<button class="knopf gruen voll" data-a="stadt" data-id="${d.bei}" data-teil="${d.teil||''}">Weiter in ${esc(inArbeit(d))} ${ic('pfeil')}</button>`
    : `<button class="knopf voll" data-a="mit" data-doc="${d.id}">${ic('stift')} Bearbeiten mit …</button>`;
  fenster(`${fk(esc(d.titel), esc(ort(d)))}
   <div class="blatt"><small>${d.art} · Vorschau</small><b>${esc(d.titel)}</b>${esc(d.text)}${d.fassung>1?'<p style="margin-top:8px"><span class="mark">Markierung aus der Bearbeitung</span></p>':''}</div>
   <dl class="angaben"><dt>Abgelegt</dt><dd>${d.datum}</dd><dt>Herkunft</dt><dd>${esc(d.herkunft)}</dd><dt>Fassung</dt><dd>${d.fassung}${d.fassung>1?' (ältere bleiben erhalten)':''}</dd>${d.bei?`<dt>Zustand</dt><dd><span class="marke2 m-arbeit">Kopie in Arbeit: ${esc(inArbeit(d))}</span></dd>`:''}</dl>
   ${knopf}<div class="reihe"><button class="knopf hell" data-a="kopie">Kopie herausholen</button><button class="knopf hell" data-a="teilen">Teilen</button><button class="knopf hell" data-a="druck-doc" data-id="${d.id}">${ic('drucker')} Drucken</button></div>`);
}
/* „Bearbeiten mit“: an jeder Unterlage, jedem Foto, jeder Notiz – auch an dem, was gerade hereinkommt */
const MIT = [
 ['text','stift','Familienbüro · Schreiben','einen Brief oder Text dazu schreiben',['#3f8fe0','#185abd']],
 ['pdf','pdf','Workflow PDF','markieren, ausfüllen, zusammenfügen (im Familienbüro)',['#e2596b','#9b1f38']],
 ['geld','geld','Portemonnaie','als Ausgabe oder Einnahme eintragen',['#f0b93a','#b77a0c']],
 ['sort','sort','Datei-Organizer','neu zuordnen lassen',['#2bb673','#107c41']],
 ['pseudo','maske','Pseudonymisieren · An KI','Namen und Nummern verdecken, dann erst weitergeben',['#1aa59d','#0b5a66']]
];
function fMit(e){
  const was = e.dataset.neu ? eingang.neu.find(x => x.id == e.dataset.neu) : docs.find(x => x.id == e.dataset.doc);
  const wo = e.dataset.neu ? `data-neu="${was.id}"` : `data-doc="${was.id}"`;
  fenster(`${fk('Bearbeiten mit', esc(was.titel))}
   <p class="unter" style="margin-bottom:10px">${e.dataset.neu ? 'Die Sache gilt als in der Akte angekommen (mit dem gewählten Bereich).' : 'Das Original bleibt in der Akte.'} Bearbeitet wird eine Kopie im Tool.</p>
   <div class="liste">${MIT.map(([id,i,t,u,f]) => `<button class="zeile" data-a="mit-wahl" data-womit="${id}" ${wo}><span class="tupfer eckig" style="--a:${f[0]};--b:${f[1]}">${ic(i)}</span><span class="mitte"><strong>${t}</strong><small>${u}</small></span>${ic('weiter')}</button>`).join('')}</div>`);
}
function ablegenAusEingang(id){
  const i = eingang.neu.findIndex(x => x.id == id), x = eingang.neu[i]; eingang.neu.splice(i,1);
  return neuesDoc({id:x.id,titel:x.titel,art:x.art,bereich:x.vorschlag,vorgang:x.vorgang,herkunft:x.quelle,text:x.text||x.titel});
}
function fPseudo(d, original=false){
  s.pseudo = d;
  const m = maske(d.text), sicht = original ? esc(d.text) : esc(m.text).replace(/⟦[^⟧]+⟧/g, p => `<span class="platz">${p}</span>`);
  fenster(`${fk('Pseudonymisieren', esc(d.titel))}
   <div class="schritte"><span>1 Zur KI</span><span>2 Zurück</span></div>
   <div class="blatt"><small>${original ? 'Original' : 'Das sieht die KI · ⟦PSEUDONYMISIERT v1⟧'}</small><b>${esc(d.titel)}</b>${sicht}</div>
   <p class="hinweis" style="text-align:left;margin-top:8px">${m.zahl} ${m.zahl===1?'Stelle':'Stellen'} verdeckt. Beträge und Daten bleiben lesbar. Die Zuordnung bleibt auf dem Gerät.</p>
   <div class="reihe"><button class="knopf" data-a="pseudo-kopie">Fassung kopieren</button><button class="knopf hell" data-a="pseudo-sicht" data-original="${original?'':'1'}">${original?'KI sieht':'Original'} zeigen</button><button class="knopf hell" data-a="pseudo-zurueck">Antwort zurückführen</button></div>
   <p class="hinweis">Beispiel. In der echten App arbeitet hier die Maske aus der Familienakte; eine KI ist nicht angeschlossen.</p>`);
}

/* ---------- Die Städte ---------- */
function fStadt(wid, ids=[], teilId){
  const w = stadt(wid);
  ids = ids.map(Number).filter(Boolean);
  if (wid === 'buero') { if (teilId) s.teil = teilId; else if (!ids.length && s.offen !== 'buero') s.teil = 'start'; }
  ids.forEach(i => { const d = docs.find(x => x.id === i); if (d) { d.bei = wid; d.teil = wid === 'buero' ? s.teil : null; } });
  if (wid === 'geld' && s.offen !== 'geld') { pm.liste = null; hb.meldung = null; hb.form = null; hb.offen = null; }
  s.offen = wid;
  const inhalt = ({buero, geld:portemonnaie, sort:sortierer, mail:post, })[wid]();
  const astnav = `<div class="astnav" aria-label="Zwischen den Programmen wechseln"><button data-a="geh" data-zu="start">‹ Akte</button><button data-a="geh" data-zu="baum">Baum</button>${STAEDTE.map(x => `<button data-a="stadt" data-id="${x.id}" ${x.id===wid?'aria-current="true"':''}>${x.name}</button>`).join('')}</div>`;
  fenster(fk(esc(w.name), '', `<button class="rund farbknopf" data-a="farbe" data-ort="${wid}" aria-label="Farbpalette für ${esc(w.name)}" title="Farbpalette"></button>`) + astnav + `<div id="astinhalt">${inhalt}</div>`, 'ast', farbStil(wid));
  navZeigen(); mainZeigen();
}
const stadtNeu = () => { if (!s.offen) return; const m = tippMerken($('fensterort')); fStadt(s.offen); tippSetzen($('fensterort'), m); };
function buero(){
  const t = s.teil, da = id => docs.filter(d => d.bei === 'buero' && d.teil === id);
  const leiste = `<div class="astnav teil" aria-label="Programme im Familienbüro"><button data-a="teil" data-teil="start" ${t==='start'?'aria-current="true"':''}>Übersicht</button>${TEILE.map(x => `<button data-a="teil" data-teil="${x.id}" ${t===x.id?'aria-current="true"':''}>${x.name}</button>`).join('')}</div>`;
  if (t === 'start') return leiste + `<div class="kacheln" style="grid-template-columns:repeat(2,1fr)">${TEILE.map(x => { const n = da(x.id).length; return `<button class="kachel gross" style="--a:${x.a};--b:${x.b}" data-a="teil" data-teil="${x.id}"><span class="tupfer">${ic(x.icon)}</span><span><strong>${x.name}</strong><small>${n ? n+' in Arbeit' : x.tut}</small></span></button>`; }).join('')}</div>
    <p class="hinweis">Vier Kacheln wie im Familienbüro. Die PDF-Kachel heißt hier „Workflow PDF“, damit klar ist, was sich öffnet.</p>`;
  const x = teil(t), ds = da(t);
  const blaetter = ds.map(d => `<div class="blatt" style="margin-bottom:8px"><small>Kopie · Fassung ${d.fassung} · ${esc(ort(d))}</small><b>${esc(d.titel)}</b>${esc(d.text)}<p style="margin-top:8px"><span class="mark">${t==='pdf'?'Hier wurde etwas markiert (Beispiel)':'Hier wurde weitergeschrieben (Beispiel)'}</span></p></div>`).join('');
  const zurAkte = ds.length ? `<button class="knopf gruen voll" data-a="zurueck" data-docs="${ds.map(d => d.id).join(',')}">Zur Akte ${ic('pfeil')}</button>` : '';
  let eigen = '';
  if (t === 'pdf') eigen = (s.scan ? `<div class="blatt" style="margin-bottom:8px"><small>Neuer Scan · 1 Seite · Foto zu PDF</small><b>Scan vom ${datum(HEUTE)}</b>Die Kamera hat die Seite aufgenommen, gerade gerückt und als PDF gespeichert (Beispiel).<div class="reihe"><button class="knopf gruen klein" data-a="scan-zur-akte">Zur Akte ${ic('pfeil')}</button><button class="knopf hell klein" data-a="scan">Noch eine Seite</button></div></div>` : '') + blaetter
    + (!s.scan && !ds.length ? `<p class="leer">Gerade liegt hier nichts. „Workflow PDF öffnen“ zeigt das echte Programm, „PDF scannen“ macht aus einem Foto ein PDF.</p>` : '') + zurAkte + `<div class="reihe"><button class="knopf rot" data-a="wfpdf">${ic('pdf')} Workflow PDF öffnen</button><button class="knopf hell" data-a="scan">${ic('scan')} PDF scannen</button></div>`;
  else if (t === 'text') eigen = blaetter + (ds.length ? '' : '<p class="leer">Gerade liegt hier kein Text.</p>') + zurAkte + `<div class="reihe"><button class="knopf" data-a="neu-buero" data-titel="Neuer Brief" data-art="DOCX">${ic('plus')} Neuer Brief</button></div>`;
  else if (t === 'tab') eigen = `<div class="mock">${['Monat','Strom','Wasser','Heizung','Januar','62,00','18,40','95,00','Februar','58,50','17,90','91,20','März','55,10','18,10','74,60'].map(z => `<span>${z}</span>`).join('')}</div><div class="reihe"><button class="knopf" data-a="neu-buero" data-titel="Verbrauch 2026" data-art="XLSX">Zur Akte ${ic('pfeil')}</button></div>`;
  else eigen = `<div class="folie"><div><b style="font-size:18px">Unser Umzug</b><br><small>Folie 1 von 3 · Beispiel</small></div></div><div class="reihe"><button class="knopf" data-a="neu-buero" data-titel="Folien Umzug" data-art="PPTX">Zur Akte ${ic('pfeil')}</button></div>`;
  return leiste + `<div class="reihe" style="margin:0 0 10px"><span class="tupfer eckig" style="--a:${x.a};--b:${x.b}">${ic(x.icon)}</span><b>${x.name}</b><small style="color:var(--muted)">${x.tut}</small></div>${eigen}<p class="hinweis">Nur eine Beispielansicht. Hier wird nichts wirklich bearbeitet.</p>`;
}
/* Portemonnaie, echt (0.7.0): Geld rein / Geld raus, im Tresor (`T().geld`). Rechnen mit den Bausteinen aus BookLedgerPro (Klon mit Pin).
   Bon fotografieren: das Foto wird eine Unterlage, der Betrag wird vom Bon gelesen und nur vorgeschlagen. */
const pm = { liste:null, monat:(d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)(new Date()), konten:null, konto:'', lesen:null, kontoNeu:false };
const MONATE = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const monatName = m => `${MONATE[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
const monatPlus = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
async function pmLaden(neu = true){ /* liest das ganze Haushaltsbuch (haushalt.js); Zeichnen und danach die Bons, die inzwischen in die Akte kamen */
  try { await hbLaden(); pm.liste = hb.l.echte; pm.konten = hb.l.konten; echt.pmZahl = pm.liste.length; } catch (e) { pm.liste = pm.liste || []; pm.konten = pm.konten || []; pm.fehler = fehlerText(e); toast(pm.fehler); return; }
  if (!pm.konten.some(k => k.id === pm.konto)) pm.konto = pm.konten[0]?.id || '';
  if (neu) { stadtNeu(); hbBons(); }
}
const VERFAHREN_NAME = { hand:'von Hand', csv:'CSV', camt:'CAMT', mt940:'MT940', pdf:'PDF', excel:'Excel' };
const VERFAHREN_ANNEHMEN = { csv:'.csv,text/csv,text/plain', camt:'.xml,application/xml,text/xml', mt940:'.sta,.940,.mt940,.txt', pdf:'.pdf,application/pdf', excel:'.xlsx' };
const ibanKurz = i => i ? '… ' + i.slice(-4) : '';
function portemonnaie(){
  if (!T()) return '<p class="leer">Der Tresor ist in diesem Browser nicht geladen.</p>';
  if (!hb.l || pm.liste === null || pm.konten === null) { if (pm.liste === null) pmLaden(); return '<p class="leer">Wird geöffnet …</p>'; }
  return hbAnsicht();
}
const pmKontoName = k => [k.bank, k.name].filter(Boolean).join(' · ');
function pmKontoForm(k){
  const v = k?.verfahren || 'hand';
  const mehr = !!k && !!(k.iban || k.karten?.length || v !== 'hand');
  return `<form class="felder pm-form karte" data-form="pm-konto" ${k ? `data-id="${esc(k.id)}"` : ''} style="margin:8px 0">
    <div class="reihe" style="margin:0"><input class="feld" name="name" placeholder="Name oder Kürzel, z. B. Visa" aria-label="Name oder Kürzel des Kontos" maxlength="80" value="${esc(k?.name || '')}" autocomplete="off" style="flex:2 1 150px"><input class="feld" name="anfang" inputmode="decimal" placeholder="Stand, ungefähr" aria-label="Kontostand jetzt" ${k ? 'hidden' : ''} style="flex:1 1 100px"></div>
    <details class="pm-mehr" ${mehr ? 'open' : ''}><summary>Bank, Karten, Kontonummer</summary><div class="felder" style="margin-top:6px"><input class="feld" name="bank" placeholder="Bank (freiwillig)" aria-label="Name der Bank, freiwillig" maxlength="80" value="${esc(k?.bank || '')}">
    <input class="feld" name="karten" inputmode="numeric" placeholder="Karten: letzte 4 Ziffern, z. B. 1234, 5678" aria-label="Karten dieses Kontos, je die letzten vier Ziffern" maxlength="80" value="${esc((k?.karten || []).join(', '))}" autocomplete="off">
    <input class="feld" name="iban" placeholder="IBAN (freiwillig)" aria-label="IBAN, freiwillig" maxlength="42" value="${esc(k?.iban || '')}" autocomplete="off">
    <select class="feld" name="verfahren" aria-label="Kontoauszug als">${T().bank.VERFAHREN.map(x => `<option value="${x}" ${x === v ? 'selected' : ''}>${VERFAHREN_NAME[x]}</option>`).join('')}</select></div></details>
    <div class="reihe" style="margin:0"><button class="knopf pm-knopf" type="submit" style="flex:1">${k ? 'Speichern' : 'Konto anlegen'}</button>${pm.konten.length ? `<button class="knopf hell" type="button" data-a="pm-konto-zu">Abbrechen</button>` : ''}${k ? `<button class="rund klein geist" type="button" data-a="pm-konto-weg" data-id="${esc(k.id)}" aria-label="Konto herausnehmen" title="Konto herausnehmen">${ic('muell')}</button>` : ''}</div></form>`;
}
/* Warum eine Zeile gelb ist (0.9.92), in einem kurzen Wort; der lange Grund des Lesers bleibt im Hintergrund. */
const pmGrund = x => { const t = String(x.grund || ''); return !x.unsicher ? '' : ` · <b>${x.betragCent == null || /unleserlich|kein Betrag/.test(t) ? 'Betrag prüfen' : /Vorzeichen|Plus nur angenommen/.test(t) ? '+/− prüfen' : /Datum/.test(t) ? 'Tag prüfen' : 'prüfen'}</b>`; };
/* Zeilen einer Tabelle, deren Betrag sich nicht lesen ließ: bis 0.9.91 fielen sie still weg. */
const pmOhne = l => { const n = (l || []).filter(x => x.grund === 'kein-betrag').length; return n ? ` <b data-pm-ohne>${n} ${n === 1 ? 'Zeile' : 'Zeilen'} ohne lesbaren Betrag</b>` : ''; };
/* Passen zwei Lesarten zu den Kontoständen, entscheidet der Mensch, nie die App. */
const pmSaldoFrage = (l, g) => { const f = l.gelesen?.saldoFrage; return f && f.length > 1 && l.gelesen.text ? `<div class="reihe pm-saldofrage" data-pm-saldofrage><span>Kontostand am Anfang?</span>${f.slice(0, 3).map((x, i) => `<button class="knopf hell klein" data-a="pm-saldo-antwort" data-i="${i}">${g.euro(x.saldoStartCent)}</button>`).join('')}</div>` : ''; };
function pmLesenAnsicht(k){
  const l = pm.lesen, g = T().geld; if (l.art === 'foto') return pmFotoAnsicht(k);
  if (l.art === 'tabelle' && !l.zeilen) {
    const t = l.tabelle, kopf = t.kopf.length ? t.kopf : (t.beispiele[0] || []).map((_, i) => `Spalte ${i + 1}`), z = t.einstellung.zuordnung;
    const r = T().bank.tabelleLesen(t.eingabe, t.einstellung), u = r.gelesen.umsaetze[0];
    const wahl = (feld, name) => `<label class="pm-wahl">${name} <select class="feld" data-pm-feld="${feld}"><option value="-1">—</option>${kopf.map((x, i) => `<option value="${i}" ${z[feld] === i ? 'selected' : ''}>${esc(x || 'Spalte ' + (i + 1))}</option>`).join('')}</select></label>`;
    return `<div class="karte pm-lesen" data-pm-lesen="tabelle" style="margin:8px 0"><b>${esc(l.datei.name)}</b> <span class="marke2 ${t.gemerkt ? 'm-ok' : 'm-arbeit'}">${t.gemerkt ? 'Spalten gemerkt' : 'Spalten prüfen'}</span>
      <div class="reihe pm-wahlen">${wahl('datum', 'Datum')}${wahl('betrag', 'Betrag')}${wahl('soll', 'Soll')}${wahl('haben', 'Haben')}${wahl('sh', 'S/H')}${wahl('text', 'Text')}${wahl('gegen', 'Gegenseite')}${wahl('saldo', 'Saldo')}
      <label class="pm-wahl">Datum als <select class="feld" data-pm-feld="datumsform">${T().bank.DATUMSFORMEN.map(x => `<option ${x === t.einstellung.datumsform ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="pm-wahl">Komma <select class="feld" data-pm-feld="dezimal"><option ${t.einstellung.dezimal === ',' ? 'selected' : ''}>,</option><option ${t.einstellung.dezimal === '.' ? 'selected' : ''}>.</option></select></label></div>
      <p class="lesestand">${u ? `${tagText(u.buchung || u.valuta)} · ${u.richtung === 'einnahme' ? '+' : '−'} ${g.euro(u.betragCent)} · ${esc((u.gegen || u.zweck || '').slice(0, 50))} · ${r.gelesen.umsaetze.length} Umsätze` : 'Keine Umsätze erkannt.'}${pmOhne(r.gelesen.uebersprungen)}</p>
      ${r.fehler.length ? `<p class="rot">${r.fehler.includes('datum-fehlt') ? 'Spalte für das Datum fehlt.' : ''} ${r.fehler.includes('betrag-fehlt') ? 'Spalte für den Betrag fehlt.' : ''}</p>` : ''}
      <div class="reihe" style="margin:0"><button class="knopf pm-knopf" style="flex:1" data-a="pm-tabelle-weiter" ${r.fehler.length || !u ? 'disabled' : ''}>Weiter</button><button class="knopf hell" data-a="pm-lesen-zu">Abbrechen</button></div></div>`;
  }
  const an = l.zeilen.filter(x => x.an).length, p = l.pruef, diff = p?.warnungen.find(w => w.code === 'saldo-differenz');
  return `<div class="karte pm-lesen" data-pm-lesen="${l.art}" style="margin:8px 0"><b>${esc(l.datei.name)}</b> <span class="marke2 m-grau">${l.art === 'pdf' ? 'PDF' : l.art === 'tabelle' ? 'Tabelle' : esc(l.gelesen.format || '')}</span>
    ${l.art === 'pdf' ? pmSaldoFrage(l, g) : ''}${diff ? `<p class="rot" data-pm-saldo="falsch">Saldo geht nicht auf: ${g.euro(Math.abs(diff.differenzCent))} Unterschied.</p>` : p && p.saldoEndeCent != null ? `<p class="lesestand" data-pm-saldo="ok">Saldo stimmt: ${g.euro(p.saldoEndeCent)}</p>` : ''}
    <div class="liste pm-vorschlag">${l.zeilen.map((x, i) => `<label class="zeile ${x.unsicher ? 'pm-unsicher' : ''}"><input type="checkbox" class="haken" data-pm-zeile="${i}" ${x.an ? 'checked' : ''}><span class="mitte">${l.art === 'pdf'
      ? `<input class="feld" data-pm-text="${i}" value="${esc(x.textNeu ?? (x.zweck || x.gegen || ''))}" aria-label="Text"><small>${tagText(x.buchung || x.valuta)}${pmGrund(x)}</small>`
      : `<strong>${esc((x.zweck || x.gegen || '').slice(0, 80))}</strong><small>${tagText(x.buchung || x.valuta)}${x.gegen && x.zweck ? ' · ' + esc(x.gegen.slice(0, 40)) : ''}</small>`}</span>${l.art === 'pdf'
      ? `<input class="feld pm-betrag" data-pm-betrag="${i}" inputmode="decimal" value="${esc(x.betragNeu ?? (x.betragCent == null ? '' : (x.richtung === 'einnahme' ? '' : '-') + g.euro(x.betragCent).replace(/\s?€/, '')))}" aria-label="Betrag">`
      : `<span class="${x.richtung === 'einnahme' ? 'plus' : 'minus'}">${x.richtung === 'einnahme' ? '+' : '−'} ${g.euro(x.betragCent)}</span>`}</label>`).join('')}</div>
    <div class="reihe" style="margin:0"><button class="knopf pm-knopf" style="flex:1" data-a="pm-uebernehmen" ${an ? '' : 'disabled'}>Übernehmen (${an})</button><button class="knopf hell" data-a="pm-lesen-zu">Abbrechen</button></div></div>`;
}
function pmBank(){
  const g = T().geld;
  if (!pm.konten.length || pm.kontoNeu === true) return pmKontoForm(null);
  const k = pm.konten.find(x => x.id === pm.konto) || pm.konten[0];
  if (pm.kontoNeu === 'aendern') return pmKontoForm(k);
  const b = H().blick(hb.l, pm.monat).staende.find(x => x.id === k.id);
  return `<div class="reiter pm-konten">${pm.konten.map(x => `<button class="chip ${x.id === k.id ? 'an' : ''}" data-a="pm-konto" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}<button class="chip" data-a="pm-konto-neu">${ic('plus')} Konto</button></div>
   <div class="karte" style="margin:8px 0"><small style="color:var(--muted)">${esc(pmKontoName(k))} ${ibanKurz(k.iban)}${k.karten?.length ? ` Karte ${k.karten.map(x => '…' + x).join(', ')}` : ''}</small><div class="geld" id="pm-kontostand">${T().geld.euro(b?.cent || 0)}</div>
    <button class="rund klein geist" style="float:right;margin-top:-28px" data-a="pm-konto-aendern" aria-label="Konto ändern">${ic('stift')}</button></div>
   ${pm.nachr ? pmNachrAnsicht() : pm.lesen ? pmLesenAnsicht(k) : `<label class="knopf pm-knopf voll" for="pm-auszug" data-annehmen="${VERFAHREN_ANNEHMEN[k.verfahren] ? VERFAHREN_ANNEHMEN[k.verfahren] + ',' : ''}.csv,.xml,.sta,.940,.txt,.pdf,.xlsx,image/*">${ic('runter')} Kontoauszug oder Bildschirmfoto${k.verfahren !== 'hand' ? ' · ' + VERFAHREN_NAME[k.verfahren] : ''}</label>${hb.l?.echte.some(b => b.auszug) ? '<button class="knopf hell klein nra-knopf" data-a="pm-nachrechnen">Auszüge nachrechnen</button>' : ''}`}`;
}
/* ---------- „Auszüge nachrechnen“ (0.9.92) ----------
   Klaus 02.01.2027: das Minus hinter der Zahl war nicht erkannt worden, obwohl es sich aus altem und neuem Kontostand ergibt. Schon Eingelesenes wird mit dem heutigen Leser noch einmal gelesen und verglichen.
   Nur Vorschläge; angehakt nur, wenn der Auszug jetzt genau aufgeht und vorher nicht. */
function pmNachrAnsicht(){ const r = pm.nachr, g = T().geld, geld = c => `<span class="${c > 0 ? 'plus' : 'minus'}">${c > 0 ? '+' : '−'} ${g.euro(Math.abs(c))}</span>`, kopf = `<div class="nra-kopf"><b>Auszüge nachrechnen</b><button class="rund klein geist" data-a="pm-nachr-zu" aria-label="Schließen">${ic('zu')}</button></div>`;
  if (r.laeuft) return `<div class="karte pm-nachr" data-nra="laeuft">${kopf}<p class="lesestand">Auszug ${r.i || 1}${r.n ? ` von ${r.n}` : ''} …</p></div>`;
  const mit = r.auszuege.map((a, i) => ({ a, i })).filter(x => x.a.pruefung.vorschlaege.length), fehlen = r.auszuege.reduce((n, a) => n + a.pruefung.fehlen, 0);
  return `<div class="karte pm-nachr" data-nra="fertig">${kopf}${mit.length ? `<form data-form="auszuege">${mit.map(({ a, i }) => `<div class="nra-auszug" data-nra-auszug="${i}"><strong>${esc(a.name)}</strong><small class="${a.pruefung.geht ? 'nra-ok' : 'nra-offen'}">${a.pruefung.geht ? `Kontostand geht jetzt auf: ${g.euro(a.saldoEndeCent)}` : 'Kontostand geht nicht auf, bitte mit dem Papier vergleichen'}</small>
      ${a.pruefung.vorschlaege.map((v, n) => `<label class="ordzeile nachr"><input type="checkbox" class="haken" name="v" value="${i}|${n}" ${a.pruefung.sicher ? 'checked' : ''}><span class="mitte"><strong>${esc(v.titel)}</strong><small>${tagText(v.am)} · ${geld(v.alt)} → <b>${geld(v.neu)}</b></small></span></label>`).join('')}</div>`).join('')}
      <button class="knopf pm-knopf voll" type="submit">Übernehmen</button></form>` : `<p class="lesestand" data-nra-leer>${r.gelesen ? 'Alle Umsätze stimmen mit den Auszügen überein.' : 'Kein Auszug ließ sich lesen.'}</p>`}
    ${fehlen ? `<p class="lesestand" data-nra-fehlen>${fehlen} ${fehlen === 1 ? 'Umsatz fehlt' : 'Umsätze fehlen'} noch. Lies den Auszug danach noch einmal ein, Vorhandenes zählt nicht doppelt.</p>` : ''}${r.offen ? `<p class="lesestand" data-nra-offen>${r.offen} ${r.offen === 1 ? 'Auszug ließ' : 'Auszüge ließen'} sich nicht lesen.</p>` : ''}</div>`; }
async function pmNachrechnen(){ if (pm.nachr?.laeuft) return; const r = pm.nachr = { laeuft:true }, da = () => pm.nachr === r; stadtNeu(); const los = hbArbeit('Kontoauszüge werden nachgerechnet', 'Rechnet nach');
  try { const e = await T().bank.auszuegePruefen((i, n) => { Object.assign(r, { i, n }); los.stand(`${i} von ${n}`); if (da() && s.offen === 'geld') stadtNeu(); }, () => !da()); if (da()) { pm.nachr = e; if (s.offen === 'geld') stadtNeu(); } } catch (e) { if (da()) { pm.nachr = null; stadtNeu(); } toast(fehlerText(e)); } finally { los.ende(); } }
document.addEventListener('submit', ev => { const f = ev.target; if (f.dataset.form !== 'auszuege') return; ev.preventDefault(); const wahl = new Map(), r0 = pm.nachr;
  for (const x of f.querySelectorAll('input[name=v]:checked')) { const [i, n] = x.value.split('|').map(Number), a = r0.auszuege[i], v = a.pruefung.vorschlaege[n]; if (!wahl.has(i)) wahl.set(i, { konto:a.konto, bis:a.bis, saldoEndeCent:a.saldoEndeCent, a, wahl:[] }); wahl.get(i).wahl.push({ id:v.id, alt:v.alt, neu:v.neu, umsatz:a.umsaetze[v.zeile] }); }
  if (!wahl.size) return toast('Nichts angehakt.'); const gegeben = m => { try { return !!(JSON.parse(localStorage.getItem('pa_pm_gegeben') || '{}') || {})[m]; } catch { return false; } };
  void hbTun(async () => { const r = await H().auszugBerichtigen([...wahl.values()].map(({ a, ...x }) => ({ ...x, ganz:a.pruefung.geht && !a.pruefung.fehlen && x.wahl.length === a.pruefung.vorschlaege.length }))); pm.nachr = null; return r; },
    r => { const schon = r.monate.filter(gegeben); return `${r.n} ${r.n === 1 ? 'Umsatz' : 'Umsätze'} berichtigt.${r.fragen ? ` ${r.fragen} bitte noch ansehen.` : ''}${schon.length ? ` Schon übergeben war ${schon.map(m => `${m.slice(5)}/${m.slice(0, 4)}`).join(', ')}: bitte noch einmal übergeben.` : ''}`; },
    r => r.n ? [{ wort:'Rückgängig', tun:() => hbTun(() => H().auszugZurueck(r.rueck), n => n === r.n ? 'Wie vorher.' : `${n} von ${r.n} wie vorher, der Rest wurde inzwischen geändert.`) }] : []); });
async function pmKontoSpeichern(f){
  const roh = f.anfang.value.trim(), stand = roh ? H().cent(roh) : null, id = f.dataset.id;
  if (roh && stand === null) return toast('Den Kontostand bitte als Betrag, z. B. 1.250,00 oder -80,00.');
  const e = { bank:f.bank.value, name:f.name.value, iban:f.iban.value, verfahren:f.verfahren.value, karten:f.karten.value };
  try { if (id) await T().bank.kontoAendern(id, e); else { pm.konto = await T().bank.kontoAnlegen(e); if (stand !== null) await H().standSetzen(pm.konto, stand, false); }
    f.dataset.fertig = '1'; pm.kontoNeu = false; await pmLaden(); toast(id ? 'Konto gespeichert.' : 'Konto angelegt.'); } catch (err) { toast(fehlerText(err)); }
}
async function pmAuszugWahl(datei){
  const k = pm.konten.find(x => x.id === pm.konto); if (!k || !datei) return; const los = hbArbeit('Kontoauszug wird gelesen', 'Liest den Auszug');
  try { const r = await T().bank.lesen(datei, k);
    if (r.art === 'leer') { pm.lesen = null; stadtNeu(); return toast('In dieser Datei wurden keine Umsätze erkannt.'); }
    pm.lesen = { datei, ...r, zeilen: r.gelesen ? r.gelesen.umsaetze.map(u => ({ ...u, an:true })) : null }; stadtNeu();
  } catch (e) { toast(fehlerText(e)); } finally { los.ende(); }
}
/* Bildschirmfotos der Bank-App (0.9.92): ein Vorschlag je Umsatz, nichts zählt ohne „Übernehmen“. Die Fotos selbst kommen nicht in die Akte. */
async function pmFotosWahl(l){
  const k = pm.konten.find(x => x.id === pm.konto) || pm.konten[0]; if (!k) return; const los = hbArbeit('Bildschirmfotos werden gelesen', 'Liest');
  try { const r = await T().bank.fotosLesen(l, (i, n) => los.stand(n > 1 ? `${i} von ${n}` : 'Liest')); if (!r.zeilen.length) { pm.lesen = null; stadtNeu(); return toast('Auf diesen Bildern wurden keine Umsätze erkannt.'); }
    pm.lesen = { art:'foto', konto:k.id, datei:{ name:l.length === 1 ? 'Bildschirmfoto' : `${l.length} Bildschirmfotos` }, leer:r.leer, zeilen:r.zeilen.map(z => ({ ...z, an:!z.aus })) }; stadtNeu();
  } catch (e) { toast(fehlerText(e)); } finally { los.ende(); }
}
const PM_GRUND = { vorzeichen:'rein oder raus?', tag:'Tag?', betrag:'Betrag?', name:'Name?', doppelt:'auf zwei Bildern', offen:'noch nicht gebucht' };
function pmFotoAnsicht(k){ const l = pm.lesen, g = T().geld, an = l.zeilen.filter(x => x.an).length, gelb = l.zeilen.filter(x => x.unsicher).length;
  return `<div class="karte pm-lesen" data-pm-lesen="foto" style="margin:8px 0"><b>${esc(l.datei.name)}</b> ${infoI('Gelesen wird auf deinem Gerät. Gelb ist nicht sicher gelesen, bitte ansehen. Ein Tipp auf + oder − tauscht rein und raus. Übernommen wird nur, was angehakt ist. Kommt später der Kontoauszug, zählt nichts doppelt.', 'foto')}${gelb ? ` <span class="marke2 m-arbeit">${gelb} prüfen</span>` : ''}${l.leer ? ` <small>${l.leer === 1 ? 'Ein Bild war' : `${l.leer} Bilder waren`} nicht zu lesen.</small>` : ''}
    <div class="liste pm-vorschlag">${l.zeilen.map((x, i) => `<div class="zeile pm-foto ${x.unsicher ? 'pm-unsicher' : ''}"><input type="checkbox" class="haken" data-pm-zeile="${i}" ${x.an ? 'checked' : ''} aria-label="Übernehmen"><span class="mitte"><input class="feld" data-pm-text="${i}" value="${esc(x.textNeu ?? x.titel)}" aria-label="Name"><small>${!x.am || x.gruende.includes('tag') ? `<input type="date" class="feld" data-pm-tag="${i}" value="${esc(x.am)}" aria-label="Tag">` : tagText(x.am)}${x.gruende.length ? ` <b>${x.gruende.map(y => PM_GRUND[y]).join(' · ')}</b>` : x.zusatz ? ` · ${esc(x.zusatz.slice(0, 40))}` : ''}</small></span>
      <button type="button" class="knopf hell pm-vz ${(x.rein ?? x.cent > 0) ? 'plus' : 'minus'}" data-a="pm-vz" data-i="${i}" aria-label="${(x.rein ?? x.cent > 0) ? 'Geld rein' : 'Geld raus'}, tauschen">${(x.rein ?? x.cent > 0) ? '+' : '−'}</button><input class="feld pm-betrag" data-pm-betrag="${i}" inputmode="decimal" value="${esc(x.betragNeu ?? (x.cent === null ? '' : g.euro(Math.abs(x.cent)).replace(/\s?€/, '')))}" aria-label="Betrag"></div>`).join('')}</div>
    <div class="reihe" style="margin:0"><button class="knopf pm-knopf" style="flex:1" data-a="pm-uebernehmen" ${an ? '' : 'disabled'}>Übernehmen (${an})</button><button class="knopf hell" data-a="pm-lesen-zu">Abbrechen</button></div></div>`; }
async function pmFotosUebernehmen(){ const l = pm.lesen, zeilen = []; for (const [i, x] of l.zeilen.entries()) { if (!x.an) continue; const c = x.betragNeu !== undefined ? H().cent(x.betragNeu) : x.cent === null ? null : Math.abs(x.cent), zeig = was => { document.querySelector(`[data-pm-${was}="${i}"]`)?.focus(); }; if (!(c > 0)) { zeig('betrag'); return toast(`„${x.textNeu ?? x.titel}“: bitte den Betrag eintragen.`); } if (!x.am) { zeig('tag'); return toast(`„${x.textNeu ?? x.titel}“: an welchem Tag?`); } if (x.am > H().heute()) { zeig('tag'); return toast('Der Tag liegt in der Zukunft.'); }
    zeilen.push({ am:x.am, cent:(x.rein ?? x.cent > 0) ? c : -c, titel:(x.textNeu ?? x.titel).trim(), gelesen:x.titel }); }
  await hbTun(() => H().fotosUebernehmen(l.konto, zeilen), r => { pm.lesen = null; return `${r.neu.length ? `${hbZahlWort(r.neu.length, 'Umsatz', 'Umsätze')} übernommen` : 'Nichts Neues'}${r.schon + r.gehoert ? `, ${r.schon + r.gehoert} ${r.schon + r.gehoert === 1 ? 'war' : 'waren'} schon da` : ''}.${r.fragen ? ` ${r.fragen === 1 ? 'Einer braucht' : `${r.fragen} brauchen`} noch eine Antwort.` : ''}`; }, r => r.neu.length ? [hbRueck(r.neu)] : []); }
async function pmUebernehmen(){
  if (pm.lesen?.art === 'foto') return pmFotosUebernehmen();
  const k = pm.konten.find(x => x.id === pm.konto), l = pm.lesen; if (!k || !l) return;
  const g = T().geld, zeilen = [];
  for (const [i, x] of l.zeilen.entries()) {
    if (!x.an) continue;
    if (l.art === 'pdf') { const tx = document.querySelector(`[data-pm-text="${i}"]`), bx = document.querySelector(`[data-pm-betrag="${i}"]`);
      const c = bx ? g.cent(bx.value.replace(/^[-−]/, '')) : x.betragCent, neg = bx ? /^\s*[-−]/.test(bx.value) : x.richtung === 'ausgabe';
      if (!(c > 0)) return toast(`Zeile ${i + 1}: bitte einen Betrag eintragen.`);
      zeilen.push({ ...x, zweck:tx ? tx.value.trim() : x.zweck, betragCent:c, richtung:neg ? 'ausgabe' : 'einnahme' }); }
    else zeilen.push(x);
  }
  const los = arbeitet('Speichert'); try { const r = await H().uebernehmen(k, l.datei, zeilen, { einstellung: l.art === 'tabelle' ? l.tabelle.einstellung : undefined, saldoEndeCent: l.pruef?.saldoEndeCent ?? null, saldoStimmt: zeilen.length === l.zeilen.length && !l.pruef?.warnungen.some(w => w.code === 'saldo-differenz') });
    pm.lesen = null; await pmLaden(); if (r.auszug) echtLaden();
    toast(`${r.neu} ${r.neu === 1 ? 'Umsatz' : 'Umsätze'} übernommen${r.schon ? `, ${r.schon} ${r.schon === 1 ? 'war' : 'waren'} schon da` : ''}${r.bestaetigt ? `, ${r.bestaetigt} davon ${r.bestaetigt === 1 ? 'gehört' : 'gehören'} zu vorhandenen Buchungen` : ''}.${r.drin ? ` ${r.drin === 1 ? 'Einer' : r.drin} vom Tag deines Stands ${r.drin === 1 ? 'steckt' : 'stecken'} schon darin.` : ''}${r.anders ? ` ${r.anders === 1 ? 'Einer steht' : `${r.anders} stehen`} hier anders als auf dem Auszug: bitte „Auszüge nachrechnen“.` : ''}`); } catch (e) { toast(fehlerText(e)); } finally { los(); }
}
document.addEventListener('click', ev => { const l = ev.target.closest && ev.target.closest('label[data-annehmen]'); if (l) $('pm-auszug').accept = l.dataset.annehmen; }, true);
document.addEventListener('change', ev => { const t = ev.target;
  if (t.id === 'pm-auszug' && t.files[0]) { const l = [...t.files], bilder = l.filter(f => /^image\//.test(f.type)); t.value = ''; if (bilder.length === l.length) pmFotosWahl(l); else if (l.length > 1) toast('Bitte einen Kontoauszug nach dem anderen. Bildschirmfotos gehen mehrere auf einmal.'); else pmAuszugWahl(l[0]); }
  if (t.dataset.pmFeld && pm.lesen?.tabelle) { const e = pm.lesen.tabelle.einstellung; if (['datumsform', 'dezimal'].includes(t.dataset.pmFeld)) e[t.dataset.pmFeld] = t.value; else e.zuordnung[t.dataset.pmFeld] = +t.value; stadtNeu(); }
  if ((t.dataset.pmText || t.dataset.pmBetrag) && pm.lesen?.zeilen) pmZeileMerken(t);
  if (t.dataset.pmTag && pm.lesen?.zeilen) { const x = pm.lesen.zeilen[+t.dataset.pmTag]; x.am = t.value; }
  if (t.dataset.pmZeile && pm.lesen?.zeilen) { pm.lesen.zeilen[+t.dataset.pmZeile].an = t.checked; const k = document.querySelector('[data-a="pm-uebernehmen"]'); if (k) { const n = pm.lesen.zeilen.filter(x => x.an).length; k.textContent = `Übernehmen (${n})`; k.disabled = !n; } }
});
/* Auszug aus einem PDF: was der Nutzer an einer Zeile berichtigt, steht gleich in pm.lesen (0.9.58) – sonst war es beim nächsten Zeichnen weg. */
function pmZeileMerken(t){ const i = +(t.dataset.pmText ?? t.dataset.pmBetrag), x = pm.lesen.zeilen[i]; if (!x) return; if (t.dataset.pmText !== undefined) x.textNeu = t.value; else x.betragNeu = t.value; }
document.addEventListener('input', ev => { const t = ev.target; if (t.dataset && (t.dataset.pmText || t.dataset.pmBetrag) && pm.lesen?.zeilen) pmZeileMerken(t); });
function sortierer(){
  return `<p class="unter">Du gibst Dateien oder ganze Ordner hinein. Die Zuordnung passiert hier: ein Helfer rät, du berichtigst, er lernt daraus. In die Akte kommt nur das Ergebnis.</p>
   <div class="schritte"><span>raten</span><span>berichtigen</span><span>lernen</span></div>
   <div class="liste" style="margin-top:10px">${organizer.length ? organizer.map((o,i) => `<div class="zeile" style="flex-wrap:wrap"><span class="art ${o.art}">${o.art}</span><span class="mitte"><strong>${esc(o.titel)}</strong><small>→ ${bereich(o.vorschlag).name} / ${esc(o.vorgang)}</small></span>${o.sicher?'<span class="marke2 m-ok">bestätigt</span>':`<span class="unten">${bereichWahl(o.vorschlag, `data-osort="${i}"`, false)}<button class="knopf gruen klein" data-a="osort" data-i="${i}">Stimmt</button></span>`}</div>`).join('') : '<p class="leer">Alles ist in der Akte.</p>'}</div>
   <div class="reihe"><button class="knopf gruen" style="flex:1" data-a="sort-zur-akte" ${organizer.length?'':'disabled'}>Zur Akte ${ic('pfeil')}</button><button class="knopf hell" data-a="sort-mehr">${ic('ordner')} Dateien hineingeben</button></div>`;
}
function post(){
  return `<p class="unter">Holt E-Mails mit Anlagen. Der Helfer schlägt vor, wohin die Anlage gehört. Du schickst sie zur Akte – oder gibst sie verdeckt an eine KI.</p>
   <div class="liste" style="margin-top:10px">${mails.length ? mails.map((m,i) => `<div class="zeile" style="flex-wrap:wrap"><span class="art PDF">PDF</span><span class="mitte"><strong>${esc(m.betreff)}</strong><small>von ${esc(m.von)} · Anlage: ${esc(m.anlage)}</small></span>
     <span class="unten">${bereichWahl(m.vorschlag, `data-mail="${i}"`)}<button class="knopf gruen klein" data-a="mail-zur-akte" data-i="${i}">Zur Akte</button><button class="knopf hell klein" data-a="mail-ki" data-i="${i}">${ic('maske')} An KI</button></span></div>`).join('') : '<p class="leer">Alle Anlagen sind in der Akte.</p>'}</div>
   <p class="hinweis">Beispiel. Es ist kein Postfach angeschlossen.</p>`;
}

/* ---------- Menüs: Mehr, Farbpalette, Drucken ---------- */
function menue(html, klasse=''){ $('menueort').innerHTML = `<div class="menue ${klasse}" data-a="menue-aussen"><div role="menu">${html}</div></div>`; }
function fMehr(){
  /* Menü = alle Knöpfe als Kacheln (0.9.26, Punkt 3): vorn auf grauem Feld, was in der Leiste steht, aber nicht in die Breite passt; dann die
     übrigen. Bunt = in der Leiste, grau = nicht. Ein Tipp löst aus; lange drücken und nach oben ziehen = in die Leiste. Bleibt offen, bis ✕,
     Zurück, Esc oder ein Tipp daneben. Darunter Einrichten und – nur nach einer eigenen Änderung – „Leiste zurücksetzen“. */
  const r = leisteReihe(), drin = new Set([...r, ...(rechtsZuSehen() ? leisteRechts() : [])]), alle = [...WERK.map(w => w[0]), ...MEHR.map(m => m[0])];
  const ueber = r.filter(a => leisteUeber.has(a)), rest = alle.filter(a => !leisteUeber.has(a));
  const kachel = a => { const d = knopfDaten(a), an = drin.has(a) && !leisteUeber.has(a);
    return `<button role="menuitem" class="lm-k ${drin.has(a) ? 'an' : 'aus'}" data-a="${a}" data-ort="akte" data-zieh="${a}" data-in-leiste="${drin.has(a) ? 1 : 0}" aria-label="${d.t}${drin.has(a) ? ' (in der Leiste)' : ''}" ${d.f ? `style="--a:${d.f[0]};--b:${d.f[1]}"` : ''}><span class="lm-kreis${a === 'farbe' ? ' farbe' : ''}">${kreisInnen(a, d)}</span><span class="lm-wort">${d.t}</span></button>`; };
  menue(`<div class="lm-kopf"><span>Alle Knöpfe</span><button class="geist lm-zu" data-a="lm-zu" aria-label="Schließen">${ic('zu')}</button></div>
   ${ueber.length ? `<div class="lm-raster lm-ueber" data-zieh-gruppe="lm">${ueber.map(kachel).join('')}</div>` : ''}
   <div class="lm-raster" data-zieh-gruppe="lm">${rest.map(kachel).join('')}</div>
   <div class="lm-unten"><button data-a="einst" data-ort="akte">${ic('regler')} Einstellungen</button><button data-a="einrichten" data-ort="akte">${ic('haken')} Einrichten</button><button data-a="recht">${ic('karte')} Impressum & Datenschutz</button>${leisteEigen() ? `<button data-a="kopfleiste-reset">${ic('zurueck')} Leiste zurücksetzen</button>` : ''}</div>`, 'leistenmenue');
  lmPassen();
}
/* Wörter der Kacheln nie mitten im Wort umbrechen (Klaus' Regel „Texte nie über den Rand“; Abgleich Familienakte 2.28.107 `akPassen`):
   passt ein Wort nicht, erst kleiner (nicht unter 11px), dann das kurze Wort der Leiste (WORT), zuletzt „…“. Rahmen-Probe tests/rahmen.cjs. */
function lmPassen(){
  const passt = el => el.scrollWidth <= el.clientWidth + 0.5;
  for (const w of document.querySelectorAll('.leistenmenue .lm-wort')) {
    w.style.fontSize = ''; w.classList.remove('lm-eng');
    if (passt(w)) continue;
    w.style.fontSize = '11px'; if (passt(w)) continue;
    const a = w.closest('[data-a]')?.dataset.a, kurz = a && WORT[a];
    if (kurz && kurz.length < w.textContent.length) { w.textContent = kurz; w.style.fontSize = ''; if (passt(w)) continue; w.style.fontSize = '11px'; if (passt(w)) continue; }
    w.classList.add('lm-eng');
  }
}
addEventListener('resize', () => { if (document.querySelector('.leistenmenue .lm-wort')) lmPassen(); });
function fFarbe(wo){
  const aktuell = farbwahl[wo] || 'auto', name = wo === 'akte' ? 'die Akte' : stadt(wo).name;
  menue(`<h3>Farbe für ${esc(name)}</h3>` + WAHL.map(([id,t]) => { const f = FARBEN[id === 'auto' ? KACHEL[wo] : id]; return `<button role="menuitemradio" aria-checked="${aktuell===id}" data-a="farbe-wahl" data-ort="${wo}" data-farbe="${id}"><span class="fleck" style="background:linear-gradient(135deg,${f.k[0]},${f.k[2]})"></span>${t}</button>`; }).join('')
   + `<h3>Jedes Programm merkt sich seine eigene Farbe.</h3>`);
}
/* „Doppelte“ für alles (Klaus 03.12.2026: „Dateien, E-Mails, alles, was doppelt ist … Auswahl ist möglich“; Brief 04.12.): ein Ort in der Akte.
   Unterlagen & Dateien: sicher gleich (gleicher Inhalt) mit Haken, unklar (gleicher Name, andere Größe) als Vorschlag ohne Haken; je Gruppe
   „Neuere behalten“ (ab Werk) / „Ältere behalten“ / „Beide behalten“ (gemerkt). Termine: Liste und Zusammenführen im Kalender des Klons.
   E-Mails: im Postfach der Akte (Private Brain im Rahmen) – dort „Gleich – zusammenlegen“. Vor dem Ausführen eine Frage mit der Zahl. */
function doppeltPlan(){ return [...document.querySelectorAll('[data-doppelt-u]')].filter(g => g.querySelector('[data-doppelt-haken]').checked).map(g => { const b = g.querySelector('input[type=radio]:checked').value; return {behalten: b, weg: g.dataset.ids.split(',').filter(x => x !== b)}; }); }
async function fDoppelte(){
  fenster(`${fk('Doppelte')}<p class="leer"><span class="denkt"><i class="punkte"><b></b><b></b><b></b></i> Wird gesucht …</span></p>`, 'doppelte');
  let d; try { d = await T().doppelte.lesen(); } catch (e) { fenster(`${fk('Doppelte')}<p class="leer">Der Tresor ist gerade nicht offen.</p>`, 'doppelte'); return; }
  const tag = x => x ? new Date(x).toLocaleDateString('de-DE') : '';
  const gruppe = g => `<div class="doppelt-gruppe" data-doppelt-u data-ids="${g.ids.join(',')}" data-sicher="${g.sicher ? 'ja' : 'nein'}">
     <label class="zeile"><input type="checkbox" data-doppelt-haken ${g.sicher ? 'checked' : ''}> <span class="mitte"><strong>${esc(g.titel[0])}</strong><small>${g.ids.length}× · ${esc(g.grund)}${g.sicher ? '' : ' · Vorschlag, bitte prüfen'}</small></span></label>
     ${g.ids.map((id, i) => `<label class="doppelt-wahl"><input type="radio" name="b-${esc(g.schluessel)}" value="${id}" ${i === g.ids.length - 1 ? 'checked' : ''}> behalten: ${i === 0 ? 'älter' : i === g.ids.length - 1 ? 'neuer' : 'dazwischen'} <small>${esc(g.titel[i])} · ${tag(g.am[i])} · ${Math.round(g.groesse[i] / 1024)} KB</small></label>`).join('')}
     <button class="knopf hell klein" data-a="doppelt-beide" data-schluessel="${esc(g.schluessel)}">Beide behalten</button></div>`;
  const u = d.unterlagen, t = d.termine;
  fenster(`${fk('Doppelte')}
   <div class="doppelt-kopf" data-doppelt-zahlen>Unterlagen & Dateien <b>${u.length}</b> · Termine <b>${t.length}</b> · E-Mails <b>im Postfach</b></div>
   <div class="abschnitt"><h2>Unterlagen & Dateien (auch Bilder)</h2>${u.length ? `<p class="knopfreihe"><button class="knopf hell klein" data-a="doppelt-alle" data-welche="neuer">Neuere behalten</button><button class="knopf hell klein" data-a="doppelt-alle" data-welche="aelter">Ältere behalten</button></p>${u.map(gruppe).join('')}
     <p id="doppelt-frage" class="hinweis" hidden>Wirklich <b></b> doppelte Unterlagen herausnehmen? Sie lassen sich zurückholen. <button class="knopf" data-a="doppelt-ja">Ja, zusammenführen</button> <button class="knopf hell" data-a="doppelt-nein">Nein</button></p>
     <p><button class="knopf" data-a="doppelt-los">Angehakte zusammenführen</button></p>` : '<p class="leer">Keine doppelten Unterlagen.</p>'}</div>
   <div class="abschnitt"><h2>Termine</h2>${t.length ? `<div class="liste">${t.slice(0, 8).map(g => `<div class="zeile"><span class="mitte"><strong>${esc(g.titel)}</strong><small>${g.ids.length}× · ${tag(g.tag)}${g.zeit ? ' ' + g.zeit : ''} · ${esc(g.grund)}</small></span></div>`).join('')}</div><p><button class="knopf" data-a="doppelt-kalender">Im Kalender ansehen und zusammenführen</button></p>` : '<p class="leer">Keine doppelten Termine.</p>'}</div>
   <div class="abschnitt"><h2>E-Mails</h2><p class="leer">Doppelte Mails legt das Postfach der Akte selbst zusammen („Gleich – zusammenlegen“). <button class="knopf hell klein" data-a="doppelt-mail">Postfach öffnen</button></p></div>`, 'doppelte');
}
/* Steuermappe (08.12.2026, Bausitzung H; wie Familienakte Bausitzung D): Kern unverändert aus dem Klon (T().steuer, src/steuer.ts).
   Jahr (ab Werk Vorjahr), Situation als Chips, Kacheln je Kategorie (Tipp öffnet nur diese), „Zum Bestätigen“ (Vorschläge aus Titel und Text),
   „Fehlt noch“. Jede Zeile einzeilig mit „…“, Erklärungen nur hinter ⓘ. „Keine Steuerberatung“ steht im Haftungsausschluss. */
const sm = { jahr: new Date().getFullYear() - 1, offen: null, docs: null, situation: false };
const SITUATION_WAHL = [['arbeitnehmer','Arbeitnehmer'],['rente','Rente'],['verheiratet','verheiratet'],['kinder','Kinder'],['homeoffice','Homeoffice'],['geldanlage','Geldanlage'],['vermietung','Vermietung']];
async function smPersonen(){ try { return ((await T().akten.lesen()).personen || []).map(p => ({ id:p.id, name:p.name })); } catch { return []; } }
async function fSteuer(neuLesen = true){
  if (neuLesen || !sm.docs) { fenster(`${fk('Steuermappe')}<p class="leer"><span class="denkt"><i class="punkte"><b></b><b></b><b></b></i> Wird gelesen …</span></p>`, 'steuermappe');
    try { sm.docs = await T().steuer.dokumente(); } catch { fenster(`${fk('Steuermappe')}<p class="leer">Der Tresor ist gerade nicht offen.</p>`, 'steuermappe'); return; } }
  const st = T().steuer, m = st.mappe(sm.docs, sm.jahr), sit = st.situation(), eur = st.eur;
  const jahre = [...new Set([...st.jahre(sm.docs), sm.jahr])].sort((a, b) => b - a);
  const flach = (t, kl = '') => `<span class="sm-flach ${kl}">${esc(t)}</span>`;
  const beleg = b => `<div class="zeile sm-zeile" data-sm-beleg="${esc(b.dokument.id)}"><span class="mitte">${flach(b.dokument.titel, 'sm-t')}<small class="sm-flach">${esc((b.dokument.datum || b.dokument.hinzugefuegt).slice(0, 10).split('-').reverse().join('.'))}${b.merkmal.cent ? ' · ' + eur(b.merkmal.cent) : ''}${b.merkmal.absender ? ' · ' + esc(b.merkmal.absender) : ''}</small></span><button class="rund klein geist" data-a="sm-stift" data-id="${esc(b.dokument.id)}" aria-label="Ändern" data-tipp="Ändern">${ic('stift')}</button></div>`;
  const kachel = k => { const auf = sm.offen === k.kategorie.id;
    return `<button class="sm-kachel ${k.status}${auf ? ' auf' : ''}" data-a="sm-kachel" data-k="${k.kategorie.id}" aria-expanded="${auf}"><b class="sm-flach">${esc(k.kategorie.wort)}</b><small class="sm-flach">${esc(k.kategorie.fach)}</small><span class="sm-zahl">${k.status === 'elster' && !k.belege.length ? 'ELSTER' : k.belege.length}${k.cent ? ' · ' + eur(k.cent) : ''}</span></button>`; };
  const offen = m.kacheln.find(k => k.kategorie.id === sm.offen);
  const fragen = m.bestaetigen.slice(0, 30).map(z => `<div class="zeile sm-zeile" data-sm-frage="${esc(z.dokument.id)}"><span class="mitte">${flach(z.dokument.titel, 'sm-t')}<small class="sm-flach">${esc(st.kategorien.find(k => k.id === z.vorschlag.kategorie).wort)}${z.vorschlag.cent ? ' · ' + eur(z.vorschlag.cent) : ''}${z.vorschlag.jahrPruefen ? ' · Jahr prüfen' : ''}</small></span>
     <button class="knopf hell klein" data-a="sm-ja" data-id="${esc(z.dokument.id)}">Ja</button><button class="knopf hell klein" data-a="sm-nein" data-id="${esc(z.dokument.id)}">Nein</button><button class="rund klein geist" data-a="sm-stift" data-id="${esc(z.dokument.id)}" aria-label="Andere Kategorie" data-tipp="Andere Kategorie">${ic('stift')}</button></div>`).join('');
  fenster(`${fk('Steuermappe ' + sm.jahr)}
   <div class="sm-kopf"><label class="sm-jahr">Jahr <select data-sm-jahr>${jahre.map(j => `<option ${j === sm.jahr ? 'selected' : ''}>${j}</option>`).join('')}</select></label>
     <span class="sm-stand" data-sm-stand>${m.da} von ${m.soll} · ${m.prozent} %</span>${infoI('Die Steuermappe sammelt die Belege eines Jahres: Lohn, Werbungskosten, Versicherungen, Handwerker, Spenden und mehr. Ein Beleg kommt hinein, wenn du an der Unterlage „Für die Steuer“ bestätigst. Das Steuerjahr richtet sich nach dem Zahlungstag. Lohnsteuerbescheinigung und Kranken-/Pflegeversicherung kommen über den Belegabruf in ELSTER. Belege aufbewahren – das Finanzamt fordert sie nur bei Bedarf an.', 'steuer')}</div>
   <div class="sm-chips" data-sm-situation>${SITUATION_WAHL.map(([k, t]) => { const an = k === 'kinder' ? sit.kinder > 0 : !!sit[k]; return `<button class="chip${an ? ' an' : ''}" data-a="sm-sit" data-k="${k}" aria-pressed="${an}">${esc(k === 'kinder' && sit.kinder > 1 ? sit.kinder + ' Kinder' : t)}</button>`; }).join('')}</div>
   <div class="sm-kacheln" data-sm-kacheln>${m.kacheln.map(kachel).join('')}</div>
   ${offen ? `<div class="abschnitt sm-offen" data-sm-offen="${offen.kategorie.id}"><h2 class="sm-flach">${esc(offen.kategorie.wort)}${infoI(st.kategorieTipp(offen.kategorie.id, sm.jahr, sit, offen.cent), 'tipp')}</h2>${offen.belege.length ? `<div class="liste">${offen.belege.map(beleg).join('')}</div>` : `<p class="leer">Noch kein Beleg.</p>`}</div>` : ''}
   ${m.bestaetigen.length ? `<div class="abschnitt"><h2>Zum Bestätigen <small>${m.bestaetigen.length}</small></h2><div class="liste" data-sm-fragen>${fragen}</div></div>` : ''}
   ${m.fehlt.length ? `<div class="abschnitt"><h2>Fehlt noch</h2><div class="liste" data-sm-fehlt>${m.fehlt.map(f => `<div class="zeile sm-zeile"><span class="mitte">${flach(f.titel, 'sm-t')}<small class="sm-flach">${esc(f.kurz)}</small></span></div>`).join('')}</div></div>` : ''}
   <p class="knopfreihe sm-aus"><button class="knopf" data-a="sm-zip" ${m.belege.length ? '' : 'disabled'}>Als PDF + Tabelle speichern</button>${st.kannWeitergeben() ? `<button class="knopf hell" data-a="sm-blp" ${m.belege.length ? '' : 'disabled'}>An BookLedger geben</button>` : ''}</p>`, 'steuermappe');
}
/* „Für die Steuer“ an einer Unterlage: Jahr, Kategorie, Person, Betrag; Ja / Gehört nicht hinein. Vorschlag des Kerns vorausgefüllt. */
async function fSteuerBeleg(id, zurueck){
  const st = T().steuer; if (!sm.docs || !sm.docs.some(d => d.id === id)) sm.docs = await st.dokumente();
  const d = sm.docs.find(x => x.id === id); if (!d) return;
  const ja = d.steuer && d.steuer.stand === 'ja' ? d.steuer : null, v = ja ? null : st.vorschlag(d), personen = await smPersonen();
  const jahr = ja ? ja.jahr : v ? v.jahr : sm.jahr, kat = ja ? ja.kategorie : v ? v.kategorie : 'arbeit', cent = ja ? ja.cent : v ? v.cent : null;
  const h = new Date().getFullYear(), jahre = [...new Set([h + 1, h, h - 1, h - 2, h - 3, jahr])].sort((a, b) => b - a);
  fenster(`${fk('Für die Steuer')}<form data-form="steuer" data-id="${esc(id)}" data-zurueck="${zurueck ? 1 : ''}">
    <p class="sm-flach"><b>${esc(d.titel)}</b></p>
    <label>Jahr <select name="jahr">${jahre.map(j => `<option ${j === jahr ? 'selected' : ''}>${j}</option>`).join('')}</select></label>
    <label>Kategorie <select name="kategorie">${st.kategorien.map(k => `<option value="${k.id}" ${k.id === kat ? 'selected' : ''}>${esc(k.wort)}</option>`).join('')}</select></label>
    <label>Person <select name="person"><option value="">Familie</option>${personen.map(p => `<option value="${esc(p.id)}" ${ja && ja.person === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
    <label>Betrag (€) <input name="betrag" inputmode="decimal" value="${cent != null ? (cent / 100).toFixed(2).replace('.', ',') : ''}"></label>
    <p class="knopfreihe"><button class="knopf" type="submit">Ja, in die Steuermappe</button><button class="knopf hell" type="button" data-a="sm-nein" data-id="${esc(id)}">Gehört nicht hinein</button>${d.steuer ? `<button class="knopf hell" type="button" data-a="sm-offen-lassen" data-id="${esc(id)}">Zurücksetzen</button>` : ''}</p></form>`, 'steuermappe');
}
const smCent = t => { const x = String(t || '').replace(/[€\s]/g, ''); if (!x) return null; const z = Number(x.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(z) && z >= 0 ? Math.round(z * 100) : null; };
async function smSetzen(id, m, text){ try { await T().steuer.setzen(id, m); sm.docs = null; toast(text);
  if (sm.vonSteckbrief) { sm.vonSteckbrief = false; zu(); await echtLaden(); } else await fSteuer(true); } catch (err) { toast(fehlerText(err)); } }
document.addEventListener('submit', ev => { const f = ev.target; if (f.dataset.form !== 'steuer') return; ev.preventDefault();
  const id = f.dataset.id; smSetzen(id, { stand:'ja', jahr:+f.jahr.value, kategorie:f.kategorie.value, person:f.person.value || null, cent:smCent(f.betrag.value) }, `In der Steuermappe ${f.jahr.value}.`).then(() => { sm.jahr = +f.jahr.value; }); });
document.addEventListener('change', ev => { const e = ev.target; if (e.matches && e.matches('[data-sm-jahr]')) { sm.jahr = +e.value; sm.offen = null; fSteuer(false); } });
function fDrucken(){
  fenster(`${fk('Drucken')}<div class="liste"><button class="zeile" data-a="druck-seite"><span class="art">${ic('drucker')}</span><span class="mitte"><strong>Diese Seite</strong><small>so, wie sie gerade zu sehen ist</small></span>${ic('weiter')}</button></div>
   <div class="abschnitt"><h2>Einzelne Unterlage</h2><div class="liste">${[...docs].sort((a,b) => b.id - a.id).map(d => `<button class="zeile" data-a="druck-doc" data-id="${d.id}"><span class="art ${d.art}">${d.art}</span><span class="mitte"><strong>${esc(d.titel)}</strong><small>${esc(ort(d))}</small></span>${ic('drucker')}</button>`).join('')}</div></div>`);
}
function drucken(d){
  document.body.classList.toggle('druck-einzel', !!d);
  $('druck').innerHTML = d ? `<h1>${esc(d.titel)}</h1><p>${esc(d.text)}</p><dl><dt>Ablage</dt><dd>${esc(ort(d))}</dd><dt>Abgelegt</dt><dd>${d.datum}</dd><dt>Fassung</dt><dd>${d.fassung}</dd><dt>Herkunft</dt><dd>${esc(d.herkunft)}</dd></dl><p><small>${NAME} ${FASSUNG} · Beispielunterlage, erfunden</small></p>` : '';
  zu(); menueZu(); setTimeout(() => window.print(), 50);
}
addEventListener('afterprint', () => document.body.classList.remove('druck-einzel'));
function neuInEingang(titel, art, vorschlag, vorgang, quelle){
  eingang.neu.unshift({id:++nr,titel,art,vorschlag,vorgang,quelle,text:'Neu hereingekommen (Beispiel).'});
  zu(); s.ansicht = 'eingang'; zeigen(); toast('Liegt im Eingang. Der Vorschlag wartet auf dein „Stimmt“.');
}
function zurAkteFilm(n){ s.reisen = n; zu(); s.ansicht = 'baum'; s.frage = ''; zeigen(); scrollTo(0,0); }

/* ---------- Aktionen ---------- */
const A = {
 geh: e => { stbAusForm(); tippFertig($('main')); s.ansicht = e.dataset.zu; s.bereich = null; s.frage = ''; s.wahl.clear(); zu(); menueZu(); zeigen(); scrollTo(0,0); },
 bereich: e => { s.ansicht = 'akten'; s.bereich = e.dataset.id || null; zeigen(); scrollTo(0,0); },
 frage: e => { s.frage = e.dataset.q; s.ansicht = 'start'; s.wahl.clear(); zeigen(); },
 doc: e => fDoc(e.dataset.id),
 zu, 'zu-aussen': (e, ev) => { if (ev.target === e) zu(); }, 'menue-aussen': (e, ev) => { if (ev.target === e) menueZu(); },
 mehr: fMehr, leistengriff: e => fMehr(e), 'lm-zu': () => menueZu(),
 /* Spracherkennung (Whisper auf dem Gerät neben Google, sprache.js): im ⋯-Menü und am breiten Bildschirm im Kopf (nicht in der Seitenleiste: die wäre sonst höher als der Schirm, wenn sie unten angedockt ist). */
 sprache: () => { menueZu(); if (!window.PASprache) { toast('Die Spracherkennung ist noch nicht geladen.'); return; } fenster(fk('Spracherkennung') + '<div id="pa-sr"></div>', 'sprache'); window.PASprache.zeichneIn($('pa-sr')); },
 wo: (e, ev) => { ev.preventDefault(); document.getElementById('wo-liegt-was').scrollIntoView({behavior:'smooth'}); },
 farbe: e => fFarbe(e.dataset.ort || 'akte'),
 'farbe-wahl': e => { const wo = e.dataset.ort; farbwahl[wo] = e.dataset.farbe; merkSchreiben(FARBMERK, farbwahl); menueZu(); if (wo === 'akte') farbeAkte(); else fStadt(wo); },
 drucken: () => { menueZu(); fDrucken(); },
 doppelte: () => { menueZu(); fDoppelte(); }, betraege: () => { menueZu(); fBetraege(); },
 steuer: () => { menueZu(); fSteuer(); },
 'doppelt-mail': () => { zu(); fRahmen('brain', '#mail'); },
 'doppelt-kalender': () => { zu(); fRahmen('kalender', 'doppelte=1'); },
 'doppelt-beide': (el) => { T().doppelte.beideBehalten(el.dataset.schluessel); fDoppelte(); },
 'doppelt-alle': (el) => { const neuer = el.dataset.welche === 'neuer'; document.querySelectorAll('[data-doppelt-u]').forEach(g => { const r = [...g.querySelectorAll('input[type=radio]')]; (neuer ? r[r.length - 1] : r[0]).checked = true; }); },
 'doppelt-los': () => { const n = doppeltPlan().reduce((x, p) => x + p.weg.length, 0); if (!n) { toast('Nichts angehakt.'); return; } const f = $('doppelt-frage'); f.hidden = false; f.querySelector('b').textContent = n; },
 'doppelt-nein': () => { $('doppelt-frage').hidden = true; },
 'doppelt-ja': async () => { const plan = doppeltPlan(); $('doppelt-frage').innerHTML = '<span class="denkt"><i class="punkte"><b></b><b></b><b></b></i> Wird zusammengeführt …</span>';
   try { const r = await T().doppelte.unterlagenZusammen(plan); toast(`${r.weg} doppelte Unterlagen zusammengeführt – sie liegen unter „Herausgenommen“ und lassen sich zurückholen.`); await echtLaden(); fDoppelte(); }
   catch (e) { toast('Zusammenführen ging nicht: ' + (e && e.message || e)); fDoppelte(); } },
 'druck-seite': () => drucken(null),
 'druck-doc': e => drucken(docs.find(d => d.id == e.dataset.id)),
 hilfe: () => { menueZu(); fenster(`${fk('So funktioniert die Private Akte')}<p style="margin:0 0 10px"><a class="knopf" href="./was-kann.html" data-was-kann>Was kann die Private Akte?</a></p><div id="hilfe-video"></div><ul style="padding-left:18px;margin:0;display:grid;gap:8px">
   <li><b>Hereinbringen:</b> die Leiste oben – Bon fotografieren, PDF scannen, Dateien hineingeben, Notiz, Kalender.</li>
   <li><b>Importieren</b> (grüner Pfeil nach unten): eine Datei in die Akte legen oder ein Backup einlesen.</li>
   <li><b>Exportieren</b> (roter Pfeil nach oben): ein Backup erstellen – die ganze Akte als verschlüsselter Ordner.</li>
   <li><b>Finden:</b> die Suche oder die sechs Bereiche.</li>
   <li><b>Bearbeiten mit:</b> an jeder Unterlage, jedem Foto, jeder Notiz. Du wählst das Tool; bearbeitet wird eine Kopie.</li>
   <li><b>Zur Akte:</b> das Ergebnis liegt als neue Fassung am alten Platz. Das Original bleibt.</li>
   <li><b>Der Baum:</b> die Landkarte der App – in der Mitte die Akte, an den Ästen die Tools. Darunter „Wo liegt was?“: ein Tresor für alles.</li>
   <li><b>Farbpalette:</b> der bunte runde Knopf. Jedes Programm merkt sich seine eigene Farbe.</li></ul>
   <div class="logos"><figure><img src="./bilder/logo-basic-rund.png" alt="Zeichen der Basic-Fassung auf Weiß">Basic<br>diese Web-App</figure><figure><img src="./bilder/logo-pro-rund.png" alt="Zeichen der Pro-Fassung mit buntem Rand">Pro<br>bunter Rand</figure></div>
   <label class="schalter"><input type="checkbox" data-tippwahl ${s.tipps?'checked':''}> Tooltips an den Knöpfen anzeigen</label>
   <p style="font-size:13.5px"><a href="./rechtliches.html">Impressum, Datenschutz, Haftungsausschluss, Lizenz &amp; Copyright</a></p>
   <p class="hinweis" data-privat>Für die private Nutzung gedacht: für deine eigenen Unterlagen und die deiner Familie. Für Kunden- oder Personaldaten ist diese App nicht gemacht.</p>
   <p class="hinweis">Fassung ${FASSUNG}</p>`); if (window.PAVideo) PAVideo.liste($('hilfe-video')); },
 sicherung: async () => { menueZu(); await Promise.all([kopieLaden(), tresorZustand()]); fSicherung(); angefangenLaden().catch(() => {}); },
 viele: () => { menueZu(); fRahmen('organizer'); },
 wfpdf: () => { menueZu(); fRahmen('wfpdf'); },
 'rahmen-zu': () => rahmenZu(),
 schrift: () => fSchrift(), 'schrift-100': () => schriftSetzen(100),
 'kal-kasten': e => { const f = $('rahmen'); if (f && rahmen.was === 'kalender' && f.contentWindow) f.contentWindow.postMessage({typ:'pa-kasten', k:e.dataset.k}, location.origin); },
 'knoten-menue-auf': e => knotenMenue(e.dataset.k),
 'knoten-umbenennen': e => { menueZu(); fAkteStift(e.dataset.id); const f = document.querySelector('[data-form=akte-stift] [name=name]'); if (f) { f.focus(); f.select(); } },
 'knoten-akte-neu': e => { menueZu(); s.person = e.dataset.p || null; fAkteNeu(); },
 heim: () => { if ($('rahmenort').innerHTML) rahmenZu(); A.geh({dataset:{zu:'start'}}); },
 'sort-mehr': () => fRahmen('organizer'),
 notiz: () => { menueZu(); fRahmen('kalender', 'notiz=1'); },
 glocke: () => { if (document.querySelector('.glockenfeld')) return menueZu(); glockenFeld(); },
 'glocke-auf': e => { glocke.auf = glocke.auf === e.dataset.id ? null : e.dataset.id; glockenFeld(); },
 'glocke-erledigt': async e => { try { await T().kalender.erledigen(e.dataset.id); await termineLaden(); { const n = (echt.termine || []).length; toast(n ? `✓ erledigt, ${n} ${n === 1 ? 'weiterer' : 'weitere'}` : '✓ erledigt'); } /* Nachrückendes soll nicht wie Wiederkommen aussehen (0.9.69) */ glockeLesen(); if (rahmen.was === 'kalender') neuLesen($('rahmen')); glockenFeld(); if (s.ansicht === 'start' && !$('rahmenort').innerHTML) mainZeigen(); glockenFeld(); } catch (err) { toast(fehlerText(err)); } },
 'kal-tag': e => { menueZu(); fRahmen('kalender', `tag=${encodeURIComponent(e.dataset.tag)}&id=${encodeURIComponent(e.dataset.id)}`); },
 kalender: () => { menueZu(); fRahmen('kalender'); },
 /* Kalender der Familienakte 2.28.96: „Alle offenen“ (meinKalenderOeffnen(…, true)) – Glockenfeld, „Alle … ansehen“, „Als Nächstes“. */
 'kalender-alle': () => { menueZu(); fRahmen('kalender', 'alle=1'); },
 /* Familienbüro (0.7.0, Klaus 18.11.: „nur aufrufen“): eigene App (AGPL-3.0 wegen ONLYOFFICE), öffnet sich unter ihrer Adresse daneben. */
 'buero-auf': () => { const w = window.open(FAMILIENBUERO, 'familienbuero'); if (!w) location.href = FAMILIENBUERO; },
 stadt: e => { if (e.dataset.id === 'buero') return A['buero-auf'](); if (e.dataset.id === 'sort') return fRahmen('organizer'); if (e.dataset.id === 'pdf') return fRahmen('wfpdf'); if (e.dataset.id === 'kal') return fRahmen('kalender'); if (e.dataset.id === 'mail') return fRahmen('brain'); fStadt(e.dataset.id, [], e.dataset.teil || undefined); },
 teil: e => { s.teil = e.dataset.teil; if (s.teil !== 'pdf') s.scan = false; stadtNeu(); },
 mit: fMit,
 'mit-wahl': e => {
   const neu = !!e.dataset.neu, d = neu ? ablegenAusEingang(e.dataset.neu) : docs.find(x => x.id == e.dataset.doc), womit = e.dataset.womit;
   if (neu) { zeigen(); }
   if (womit === 'text' || womit === 'pdf') fStadt('buero', [d.id], womit);
   else if (womit === 'geld') { geld.vor = d.titel; fStadt('geld'); geld.vor = ''; }
   else if (womit === 'sort') { organizer.unshift({titel:d.titel,art:d.art,vorschlag:d.bereich,vorgang:d.vorgang,sicher:false,doc:d.id}); fStadt('sort'); }
   else fPseudo(d);
   toast(neu ? `In der Akte angekommen: ${ort(d)}. Bearbeitet wird eine Kopie.` : 'Das Original bleibt in der Akte. Bearbeitet wird eine Kopie.');
 },
 'pseudo-sicht': e => fPseudo(s.pseudo, !!e.dataset.original),
 'pseudo-kopie': async () => { const t = '⟦PSEUDONYMISIERT v1⟧\n' + maske(s.pseudo.text).text; try { await navigator.clipboard.writeText(t); toast('Die verdeckte Fassung liegt in der Zwischenablage.'); } catch { toast('Kopieren ist hier nicht erlaubt. Die Fassung steht oben zum Markieren.'); } },
 'pseudo-zurueck': () => toast('Die Antwort der KI bekäme hier ihre echten Namen und Nummern zurück (Beispiel).'),
 'mail-ki': e => { const m = mails[+e.dataset.i]; fPseudo({id:0,titel:m.betreff,text:`E-Mail von ${m.von}. Betreff: ${m.betreff}. Anlage: ${m.anlage}. Kundennummer K123456789.`}); },
 bestaetigen: e => { const d = ablegenAusEingang(e.dataset.id); zeigen(); toast(`Abgelegt in ${ort(d)}.`); },
 mappe: () => fStadt('buero', [...s.wahl], 'pdf'),
 zurueck: e => { const ids = e.dataset.docs.split(',').map(Number);
   ids.forEach(i => { const d = docs.find(x => x.id === i), wo = inArbeit(d); d.bei = null; d.teil = null; d.fassung++; eingang.zurueck.unshift({doc:d.id,titel:d.titel,text:`Fassung ${d.fassung} aus ${wo} · liegt in ${ort(d)}`}); });
   s.wahl.clear(); zurAkteFilm(ids.length);
   toast(ids.length === 1 ? `Liegt als Fassung ${docs.find(x => x.id === ids[0]).fassung} am alten Platz. Ohne Rückfrage.` : `${ids.length} Unterlagen liegen als neue Fassung an ihrem Platz.`); },
 'sort-zur-akte': () => { const offen = organizer.filter(o => !o.sicher); if (offen.length) return toast(`Noch ${offen.length} unsicher. Bitte erst „Stimmt“ oder berichtigen.`);
   const n = organizer.length; organizer.forEach(o => { const alt = o.doc && docs.find(d => d.id === o.doc); if (alt) { alt.bereich = o.vorschlag; alt.vorgang = o.vorgang; } else neuesDoc({titel:o.titel,art:o.art,bereich:o.vorschlag,vorgang:o.vorgang,herkunft:'Datei-Organizer',text:o.titel}); });
   organizer = []; zurAkteFilm(n); toast(`${n} Dateien sind in der Akte, jede an ihrem Platz.`); },
 'mail-zur-akte': e => { const m = mails.splice(+e.dataset.i,1)[0]; neuesDoc({titel:m.anlage.replace('.pdf',''),art:'PDF',bereich:m.vorschlag,vorgang:m.vorgang,herkunft:'Private Brain',text:`Anlage aus der E-Mail „${m.betreff}“ von ${m.von}.`}); stadtNeu(); toast(`Liegt in ${bereich(m.vorschlag).name} / ${m.vorgang}.`); },
 osort: e => { organizer[+e.dataset.i].sicher = true; stadtNeu(); toast('Gemerkt. Der Helfer lernt aus deiner Berichtigung.'); },
 'pm-monat': e => { pm.monat = monatPlus(pm.monat, +e.dataset.n); hb.offen = null; stadtNeu(); },
 'pm-bon-weg': () => { hbBonWeg(); stadtNeu(); },
 'pm-weg': e => { const id = e.dataset.id; hb.offen = null; hbTun(() => H().entfernen([id]), 'Buchung herausgenommen.', ids => [{ wort:'Rückgängig', tun:() => hbTun(() => H().zurueck(ids), 'Wieder da.') }]); },
 'pm-fach': e => { hb.tab = hb.tab === e.dataset.f ? '' : e.dataset.f; hb.offen = null; hb.menue = null; if (e.dataset.f !== 'konto') try { localStorage.setItem('pa_pm_fach', hb.tab); } catch { /* nur gemerkt, wenn möglich */ } stadtNeu(); },
 'pm-konto': e => { pm.konto = e.dataset.id; pm.lesen = null; stadtNeu(); },
 'pm-konto-neu': () => { pm.kontoNeu = true; pm.lesen = null; stadtNeu(); },
 'pm-konto-aendern': () => { pm.kontoNeu = 'aendern'; stadtNeu(); },
 'pm-konto-zu': () => { tippFertig($('fensterort')); pm.kontoNeu = false; stadtNeu(); },
 'pm-konto-weg': async e => { const k = pm.konten.find(x => x.id === e.dataset.id); if (!k || !confirm(`„${pmKontoName(k)}“ herausnehmen? Umsätze und Kontoauszüge bleiben in der Akte.`)) return;
   try { await T().bank.kontoEntfernen(k.id); pm.konto = null; pm.kontoNeu = false; pm.lesen = null; await pmLaden(); toast('Konto herausgenommen.'); } catch (err) { toast(fehlerText(err)); } },
 'pm-lesen-zu': () => { pm.lesen = null; stadtNeu(); },
 'pm-tabelle-weiter': () => { const l = pm.lesen, r = T().bank.tabelleLesen(l.tabelle.eingabe, l.tabelle.einstellung); l.gelesen = r.gelesen; l.pruef = r.pruef; l.zeilen = r.gelesen.umsaetze.map(u => ({ ...u, an:true })); stadtNeu(); },
 'pm-vz': e => { const x = pm.lesen.zeilen[+e.dataset.i]; x.rein = !(x.rein ?? x.cent > 0); const y = document.querySelector('.pm-vorschlag')?.scrollTop || 0; stadtNeu(); const n = document.querySelector('.pm-vorschlag'); if (n) n.scrollTop = y; },
 'pm-uebernehmen': () => pmUebernehmen(), 'pm-nachrechnen': () => pmNachrechnen(), 'pm-nachr-zu': () => { pm.nachr = null; stadtNeu(); },
 'pm-saldo-antwort': b => { const l = pm.lesen, f = l?.gelesen?.saldoFrage?.[+b.dataset.i]; if (!f) return; const r = T().bank.auszugAntwort(l.gelesen.text, { startCent:f.saldoStartCent, endeCent:f.saldoEndeCent }); Object.assign(l, r, { zeilen:r.gelesen.umsaetze.map((u, i) => ({ ...u, an:l.zeilen[i]?.an ?? true })) }); stadtNeu(); },
 'pm-tabelle': () => {
   const zeilen = H().csv(hb.l, pm.monat); geben(new Blob(['\ufeff' + zeilen], {type:'text/csv'}), `portemonnaie-${pm.monat}.csv`).catch(err => toast(fehlerText(err))); },
 'bon-start': () => { menueZu(); fStadt('geld'); },
 'hinaus-info': () => { fStadt('geld'); toast('Der Weg nach außen: im Portemonnaie hinter ☰ › „Monat übergeben“.'); },
 scan: () => { menueZu(); fRahmen('wfpdf', 'scan=1&von=PrivateAkte'); },
 'scan-zur-akte': () => { s.scan = false; neuInEingang('Scan vom '+datum(HEUTE),'PDF','ich','Sonstiges','Workflow PDF'); },
 'neu-buero': e => neuInEingang(e.dataset.titel, e.dataset.art, 'ich', 'Sonstiges', 'Familienbüro'),
 kopie: () => toast('Eine Kopie liegt in deinen Downloads (Beispiel). Das Original bleibt in der Akte.'),
 teilen: () => toast('Hier öffnet sich das Teilen-Fenster des Geräts (Beispiel).')
};
document.addEventListener('click', ev => { const e = ev.target.closest('[data-a]'); if (e && A[e.dataset.a]) A[e.dataset.a](e, ev); });
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('strong[data-a="heim"]')) return A.heim(); if (ev.key === 'Escape') { if ($('menueort').innerHTML) menueZu(); else if (s.ausEinst) fEinst(); else zu(); } });
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.wahl) { const i = +t.dataset.wahl; t.checked ? s.wahl.add(i) : s.wahl.delete(i); zeigen(); }
  if (t.dataset.mail) mails[+t.dataset.mail].vorschlag = t.value;
  if (t.dataset.osort) organizer[+t.dataset.osort].vorschlag = t.value;
  if (t.dataset.vorschlag) eingang.neu.find(x => x.id == t.dataset.vorschlag).vorschlag = t.value;
});
document.addEventListener('submit', ev => {
  ev.preventDefault(); const f = ev.target, art = ev.submitter?.value;
  if (f.dataset.form === 'suche') { f.dataset.fertig = '1'; if (sprech.sitzung) sprech.sitzung.stop(); sprech.an = false; s.frage = f.q.value.trim(); s.wahl.clear(); bed.frage = true; bed.fehler = ''; if ((echt.liste || []).length < 150) { zeigen(); bedSuchen(); } else { const fertig = arbeitet('Sucht …', 0); requestAnimationFrame(() => setTimeout(() => { try { zeigen(); bedSuchen(); } finally { fertig(); } }, 0)); } } // bei vielen Unterlagen steht erst das Zeichen da, dann wird gerechnet
  if (f.dataset.form === 'pm-konto') { if (!T().haushalt.istFrei()) toast(T().haushalt.RUHE); else pmKontoSpeichern(f); }

});

/* ---------- Deine Unterlagen: echt, im Tresor der Familienakte (tresor.js = Brücke zum Klon) ---------- */
const T = () => window.PrivateAkteTresor;
const echt = { liste:null, fehler:'', datei:null, laeuft:false, termine:[], notizen:0, knoten:null, zeig:30 };
const echtTitel = d => d.titel || d.originalName;
const echtArt = d => { const e = (d.originalName.split('.').pop() || '').toUpperCase().slice(0,4); return e === 'JPEG' ? 'JPG' : e || 'DAT'; };
const echtGroesse = n => n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n/1024) + ' KB' : (n/1048576).toFixed(1).replace('.',',') + ' MB';
const echtDatum = iso => iso ? datum(new Date(iso.length === 10 ? iso + 'T12:00:00' : iso)) : '';
const fehlerText = e => (e && ['REGISTER_RETTUNG', 'REGISTER_FEHLT'].includes(e.code) && T()?.haushalt?.RUHE) || (e && e.message) || 'Das hat nicht geklappt.';
/* Bereiche wie in der Familienakte: die festen, dazu eigene. Ein eigener Bereich ist ein frei eingetragener Name und entsteht mit der
   ersten Unterlage, die ihn trägt. Gleicher Name in anderer Schreibweise = der vorhandene Bereich, kein zweiter. */
/* Merker je Stand der Liste (0.9.69, 600 Unterlagen): gerechnet wird einmal je Laden, nicht je Zeile. `echt.liste` und `echt.ak` sind nach jedem Laden neue Objekte. */
const jeStand = rechne => { let l, ak, r; return () => { if (!r || l !== echt.liste || ak !== echt.ak) { l = echt.liste; ak = echt.ak; r = rechne(); } return r; }; };
const bereicheMerker = jeStand(() => { const alle = [...new Set([...T().bereiche, ...(echt.liste || []).map(d => d.category)])], kern = new Map(); for (const b of alle) { const k = bereichKern(b); if (!kern.has(k)) kern.set(k, b); } return { alle, kern, roh:new Map() }; });
const echtBereiche = () => [...bereicheMerker().alle];
const bereichKern = b => b.toLowerCase().replace(/&/g, ' und ').replace(/\s+/g, ' ').trim();
function echtBereich(eingabe){ const b = eingabe.replace(/\s+/g, ' ').trim().slice(0, 60), k = bereichKern(b); return echtBereiche().find(x => bereichKern(x) === k) || b; }
async function termineLaden(){ try { const k = await T().kalender.termine(); echt.termine = k.termine; echt.notizen = k.notizen; } catch { echt.termine = echt.termine || []; }
  try { echt.naechstes = await T().kalender.alsNaechstes(3); } catch { echt.naechstes = echt.naechstes || []; } akFelderNeu(); glockeNeu(); }
/* Laufen zwei Ladevorgänge zugleich (Rahmen zu, Speichern), gilt nur der jüngste – sonst zeigt ein älterer einen überholten Stand. */
let echtLauf = 0;
async function echtLaden(){ const fertig = arbeitet(echt.liste === null ? 'Öffnet die Akte …' : 'Aktualisiert …'); try { return await echtLaden1(); } finally { fertig(); } }
/* Ist geklärt, dass der Akte nichts fehlt? Schalter aus der Familienakte (`PrivateAkteTresor.rettung`): „ungeklaert“ bis nachgesehen ist, „offen“ bis zur Entscheidung, dann „frei“. */
const rettungFrei = () => !T() || !T().rettung || T().rettung.rettungLage() === 'frei';
const wennRettungFrei = tun => !T() || !T().rettung ? tun() : T().rettung.rettungAbwarten().then(tun, () => {});
/* Hinweis statt „0“ (0.9.80): was fehlt, was noch da ist, ein Knopf. Geschrieben wird erst nach einem Tipp. */
const leerWann = am => am ? ' vom ' + new Date(am).toLocaleString('de-DE', {dateStyle:'short', timeStyle:'short'}) : '';
function leerZeile(){ const l = echt.leer, n = echt.nachtrag;
  const platz = echt.platz ? `<section class="leer-hinweis leer-kurz" role="status" data-platz-hinweis><span>${esc(echt.platz)}</span><button class="rund klein" data-a="platz-zu" aria-label="Ausblenden">${ic('zu')}</button></section>` : '';
  if (!l) return platz + (n ? `<section class="leer-hinweis" role="status" data-nachtrag-hinweis><p><b>${esc(n.satz)}</b>${infoI(T().rettung.nachtragErklaerung, 'nachtrag')}</p><div class="reihe"><button class="knopf gruen klein" data-a="nachtrag-nehmen">Aufnehmen</button><button class="knopf hell klein" data-a="nachtrag-lassen">So lassen</button></div></section>` : '');
  return `${platz}<section class="leer-hinweis" role="status" data-leer-hinweis="${l.holbar ? 'rettung' : 'leer'}"><p><b>${esc(l.satz)}</b>${infoI(T().rettung.erklaerung, 'leer')}</p>${l.speicher ? `<p data-leer-speicher>${esc(l.speicher)}</p>` : ''}${l.da.length ? `<p data-leer-da>Auf dem Gerät liegen noch: ${l.da.map(x => esc(x.zahl + leerWann(x.am))).join(' und ')}.</p>` : ''}
   <div class="reihe">${l.holbar ? `<button class="knopf gruen klein" data-a="leer-holen">Zurückholen</button>` : ''}${l.kopie ? `<button class="knopf ${l.holbar ? 'hell' : 'gruen'} klein" data-a="leer-kopie">Sicherung ${l.kopie.wo ? `auf „${esc(l.kopie.wo)}“` : 'auf diesem Gerät'}${esc(leerWann(l.kopie.am))}${l.kopie.zahl ? ' · ' + esc(l.kopie.zahl) : ''}</button>` : ''}<button class="knopf ${l.holbar || l.kopie ? 'hell' : 'gruen'} klein" data-a="sich-import">${l.kopie ? 'Andere Sicherung' : 'Backup einlesen'}</button><button class="knopf hell klein" data-a="leer-stimmt">Das stimmt so</button></div></section>`; }
/* Einzelne Dateien ohne Eintrag und wenig Platz: ein paar Sekunden nach dem Start, einmal je Sitzung. */
function nachtragSpaeter(){ if (echt.nachtragGeprueft || !T() || !T().rettung || !T().rettung.nachtrag) return; echt.nachtragGeprueft = true; setTimeout(async () => { const n = await T().rettung.nachtrag().catch(() => null); if (n) { echt.nachtrag = n; if (s.ansicht === 'start' && !s.frage) mainZeigen(); } }, 5000); }
const leerTun = was => async e => { if (echt.laeuft) return; echt.laeuft = true; const k = e && e.closest && e.closest('button'); if (k) k.disabled = true; const los = arbeitet('Holt zurück …', 0); try { const t = await was(); echt.laeuft = false; await echtLaden(); if (t) toast(t); } catch (err) { toast(fehlerText(err)); if (k) k.disabled = false; } finally { echt.laeuft = false; los(); } };
async function echtLaden1(){
  const lauf = ++echtLauf; let liste = [], fehler = '', ak = echt.ak;
  // 0.9.80: zuerst nur lesend nachsehen, ob der Akte etwas fehlt. Solange das offen ist, schreibt nichts von selbst; danach lädt die Akte neu und holt alles nach.
  if (T() && T().rettung) { if (T().rettung.pruefen) echt.leer = await T().rettung.pruefen().catch(() => null); if (!rettungFrei() && !echt.wartet) { echt.wartet = true; T().rettung.rettungAbwarten().then(() => { echt.wartet = false; echtLaden(); }, () => { echt.wartet = false; }); } }
  // Runde 2.28.124: einmalige Titel-Reparatur der Organizer-Übergaben (je Akte einmal, Merker im Gerät)
  if (T() && rettungFrei() && T().titelBereinigen && !echt.titelGeprueft) { echt.titelGeprueft = true; try { const n = await T().titelBereinigen(); if (n) toast(`${n} Titel aus der Organizer-Übergabe bereinigt.`); } catch { /* beim nächsten Start wieder */ echt.titelGeprueft = false; } }
  if (T() && rettungFrei() && T().artBerichtigen && !echt.artGeprueft) { echt.artGeprueft = true; try { await T().artBerichtigen(); } catch { echt.artGeprueft = false; } }
  if (!T()) fehler = 'Der Tresor ist in diesem Browser nicht geladen.';
  if (T() && rettungFrei() && !echt.hakenGeprueft) { echt.hakenGeprueft = true; try { await T().kalender.hakenNachtragen(); } catch { echt.hakenGeprueft = false; } }
  let stand = null; if (T()) { try { stand = await T().alles(); liste = stand.liste; ak = stand.akten || ak; if (rettungFrei() && liste.some(d => d.textOffen)) await T().seiten.nachholen().catch(() => {}); /* hartes Ende beim Ordnen der Seiten (0.9.72) */ if (!echt.aufgeraeumt) { echt.aufgeraeumt = true; T().haushalt.wennFrei('aufraeumen', () => setTimeout(() => { T().seiten.aufraeumen().catch(() => {}); }, 8000)); } } catch (e) { fehler = fehlerText(e); } }
  if (T() && T().dokument) { try { dokEntwuerfe = await T().dokument.entwurf.alle(); } catch { dokEntwuerfe = []; } }
  const pmZahl = stand?.posten ?? echt.pmZahl ?? null;
  if (lauf !== echtLauf) return;
  echt.liste = liste; echt.fehler = fehler; echt.ak = ak; echt.pmZahl = pmZahl;
  vor.heu.clear();
  if (stand) { if (stand.termine) { echt.termine = stand.termine.termine; echt.notizen = stand.termine.notizen; } echt.naechstes = stand.naechstes || echt.naechstes || []; echt.gleich = stand.gleich || null; akFelderNeu(); glockeNeu(); } else await termineLaden();
  navZeigen(); if (s.ansicht !== 'baum' && !sprech.an) mainZeigen();
  if (echt.vomServer) echt.vomServer = false; else if (br.an) brBald(); /* eine eigene Änderung geht bald zu den anderen Geräten */
  if (window.PADok && !fehler && rettungFrei()) PADok.nachtragen(); /* Striche, die ein Abbruch der App liegen ließ (0.9.63) */
  if (T() && liste.length) setTimeout(() => { if (lauf === echtLauf) T().sucheVorbereiten(liste, () => lauf !== echtLauf); }, 1200); /* damit auch das erste „Finden“ gleich antwortet */
  aehnlichRechnen(); if (rettungFrei()) { betraegeEinmal(); erkEinmal(); nachtragSpaeter(); } if (window.hbBons) hbBons(); /* lädt nach app.js: ist sie noch nicht da, holt haushalt.js es selbst nach */
}
/* Fundstelle am Treffer (Klaus 17.11.): der Satz, in dem es gefunden wurde, mit der Seite. */
const fundstelle = h => h && h.stelle ? `<small class="stelle">${h.seite ? 'Seite ' + h.seite + ' · ' : ''}${esc(h.stelle)}</small>` : '';
// Klaus 02.12.2026 (Tablet, 0.9.21): ein Treffer mit Fundseite („dem Sinn nach“, „im Text gefunden“) sprang sofort in den Leser – das Fenster
// blitzte nur kurz auf. Jetzt kommt zuerst das Fenster wie bei jedem Treffer; „Lesen und darin suchen“ öffnet dort auf der Fundseite.
const echtZeile = (d, marke = '', h = null) => `<button class="zeile" data-a="echt-auf" data-id="${esc(d.id)}" ${h && h.seite ? `data-seite="${h.seite}"` : ''}><span class="art ${echtArt(d)}">${esc(echtArt(d))}</span><span class="mitte"><strong>${esc(echtTitel(d))}</strong><small>${esc(d.category)}${d.documentDate ? ' · ' + echtDatum(d.documentDate) : ''}${echtSort() === 'groesse' ? ' · ' + echtGroesse(d.sizeBytes) : ''} · <span class="epfad" data-tipp="Pfad" data-tipp2="${esc(echtPfad(d))}" data-immer="1">${esc(kurzPfad(echtPfad(d)))}</span></small>${fundstelle(h)}</span>${marke ? `<span class="marke2 m-arbeit">${marke}</span>` : ''}${ic('weiter')}</button>`;
/* Zeilen wie „Finden“ im Datei-Organizer (0.7.6, Klaus 18.11., Bilder vom Tablet): an jeder Unterlage Auge, Stift, Papierkorb. Auge (oder
   Tipp auf die Zeile) klappt den Steckbrief direkt unter der Zeile auf, ein zweiter Tipp schließt ihn; der Stift klappt darunter das
   Einordnen auf (Bereich samt neuer Kategorie, Person, Akten, Absender). Kein eigenes Fenster mehr; in den Suchtreffern bleibt das Fenster. */
const echtArchiv = d => notizAngabe(d, 'Archivnummer');
/* „Ähnlich wie … in der Akte“ (0.9.26, Verteilung 03.12. Punkt 12/12a): gleiche PDF-Herkunftskennung (pdfkennung.ts aus dem Klon des
   Datei-Organizers) bei anderer Prüfsumme, sonst gleiches Datum und gleicher Titel. Nur im Eingang gerechnet (Unbearbeitetes).
   Auge = die andere ansehen · Beide behalten (gemerkt, kommt nicht wieder) · Löschen = diese aus der Akte nehmen (Papierkorb des Klons). */
const BEIDE = 'pa_aehnlich_beide_v1';
const beideLesen = () => { try { return JSON.parse(localStorage.getItem(BEIDE) || '[]') || []; } catch { return []; } };
function aehnlichZeile(d){ const a = (echt.aehnlich || {})[d.id]; if (!a || beideLesen().includes(d.id) || beideLesen().includes(a.id) || !(echt.liste || []).some(x => x.id === a.id)) return '';
  return `<div class="eaehnlich" data-aehnlich="${esc(d.id)}"><span class="mitte">ähnlich wie <b>„${esc(a.titel)}“</b> in der Akte</span><button class="rund klein geist" data-a="aehnlich-auge" data-id="${esc(a.id)}" aria-label="Die Unterlage in der Akte ansehen" data-tipp="Ansehen">${ic('auge')}</button><button class="knopf hell klein" data-a="aehnlich-beide" data-id="${esc(d.id)}">Beide behalten</button><button class="knopf hell klein rot" data-a="aehnlich-loeschen" data-id="${esc(d.id)}">Löschen</button></div>`; }
async function aehnlichRechnen(){ if (!T() || !T().aehnlich) return; const ids = offenEinordnen().map(d => d.id); if (!ids.length) { echt.aehnlich = {}; return; }
  try { const a = await T().aehnlich.akte(ids), alt = JSON.stringify(echt.aehnlich || {}); echt.aehnlich = a; if (JSON.stringify(a) !== alt && s.ansicht === 'eingang' && !sprech.an) mainZeigen(); } catch { /* ohne Hinweis */ } }
/* Abgleich Punkt 2 (03.12.): was unter der Zeile aufklappt (Steckbrief, Stift), steht danach ganz im Bild – auch bei großer Schrift.
   Ragt es unten heraus, rollt die Seite (bzw. die Karte) so weit, dass die Zeile oben steht; passt es ganz hinein, nur so weit wie nötig. */
function reiheInsBild(id){ requestAnimationFrame(() => { const r = document.querySelector(`[data-reihe="${CSS.escape(id)}"]`); if (!r) return;
  const b = r.getBoundingClientRect(), kopf = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kopfh')) || 0;
  if (b.bottom > innerHeight - 4 || b.top < kopf) r.scrollIntoView({block: b.height > innerHeight - kopf - 16 ? 'start' : 'nearest'}); }); }
const echtReihe = d => { const id = esc(d.id), sb = echt.sb === d.id, st = echt.stift === d.id, nr = echtArchiv(d);
  return `<div class="ereihe${sb || st ? ' offen' : ''}" data-reihe="${id}"><div class="ezeilemit"><button class="zeile ezeile" data-a="echt-auf" data-id="${id}" aria-expanded="${sb}"><span class="art ${echtArt(d)}">${esc(echtArt(d))}</span><span class="mitte"><strong>${esc(echtTitel(d))}</strong><small>${esc(d.category)}${d.documentDate ? ' · ' + echtDatum(d.documentDate) : ''}${echtSort() === 'groesse' ? ' · ' + echtGroesse(d.sizeBytes) : ''} · <span class="epfad" data-tipp="Pfad" data-tipp2="${esc(echtPfad(d))}" data-immer="1">${esc(kurzPfad(echtPfad(d)))}</span></small></span>${vonKi(d) ? '<span class="marke2 m-ki" data-vonki>von KI</span>' : ''}${nr ? `<span class="marke2 m-ok enr">${esc(nr)}</span>` : ''}</button>
   <button class="rund klein geist" data-a="echt-auge" data-id="${id}" aria-pressed="${sb}" aria-label="Ansehen" data-tipp="Ansehen">${ic('auge')}</button><button class="rund klein geist" data-a="echt-stift" data-id="${id}" aria-pressed="${st}" aria-label="Einordnen" data-tipp="Einordnen">${ic('stift')}</button><button class="rund klein geist" data-a="echt-muell" data-id="${id}" aria-label="Aus der Akte nehmen" data-tipp="Aus der Akte nehmen">${ic('muell')}</button></div>
   ${kivZeile(d)}${aehnlichZeile(d)}${st ? echtStift(d) : ''}${sb ? echtSteckbrief(d) : ''}</div>`; };
function echtKurzsatz(d){ const art = notizAngabe(d, 'Art'), abs = echtAbsender(d), p = echtPersonen(d), betrag = notizAngabe(d, 'Betrag'), frist = notizAngabe(d, 'Frist');
  const t = [art || 'Unterlage', abs && 'von ' + abs, d.documentDate && 'vom ' + echtDatum(d.documentDate), p.length && 'für ' + p.join(', '), betrag && 'über ' + betrag, frist && 'Frist ' + frist].filter(Boolean);
  return t.length > 1 ? t.join(', ') + '.' : ''; }
const fristVorbei = f => { const m = String(f).match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1], 23, 59) < new Date() : false; };
function echtSteckbrief(d){
  const id = esc(d.id), nr = echtArchiv(d), art = notizAngabe(d, 'Art'), frist = notizAngabe(d, 'Frist'), betrag = notizAngabe(d, 'Betrag'), satz = echtKurzsatz(d);
  const pdf = /\.pdf$/i.test(d.originalName), bild = /\.(png|jpe?g|webp)$/i.test(d.originalName), akten = echtBezug(d).akten.map(a => (akteVon(a) || {}).titel).filter(Boolean);
  const z = (dt, dd) => dd ? `<dt>${dt}</dt><dd>${dd}</dd>` : '';
  return `<section class="esteckbrief" data-steckbrief="${id}"><h4>${esc(echtTitel(d))}${nr ? `<span class="marke2 m-ok enr">${esc(nr)}</span>` : ''}</h4>${satz ? `<p class="ekurz">${esc(satz)}</p>` : ''}
   <dl class="angaben">${z('Liegt in', esc(echtPfad(d)))}${z('Datei', esc(echtArt(d)) + ' · ' + echtGroesse(d.sizeBytes))}${z('Art', esc(art))}${z('Bereich', esc(d.category) + (vonKi(d) ? ' · von KI' : ''))}${z('Gehört zu', window.PAAkten && PAAkten.gehoertZu ? PAAkten.gehoertZu(d) : '')}${z('Absender', esc(echtAbsender(d)))}${z('Betrifft', esc(echtPersonen(d).join(', ') || 'alle'))}${z('Eigene Mappen', esc(akten.join(', ')))}${fassungZeile(d)}${z('Datum', d.documentDate ? echtDatum(d.documentDate) : '')}${z('Frist', frist ? esc(frist) + (fristVorbei(frist) ? ' · <span class="rot">Frist überschritten</span>' : '') : '')}${z('Betrag', esc(T().betraege ? (T().betraege.haupt(d) || betrag) : betrag))}${(() => { const alle = T().betraege ? T().betraege.alle(d) : []; return alle.length > 1 ? z('Beträge', esc(alle.slice(1).join(' · '))) : ''; })()}${z('Abgelegt', echtDatum(d.addedAt))}${z('Gespeichert', 'in der Akte auf diesem Gerät')}</dl>
   <div class="reihe esbknoepfe">${pdf || bild ? `<button class="rund klein" data-a="echt-vorschau" data-id="${id}" aria-pressed="${echt.vor === d.id}" aria-label="Vorschau" data-tipp="Vorschau">${ic('auge')}</button>` : ''}<button class="knopf hell" data-a="echt-teilen" data-id="${id}">${ic('teilen')} Teilen</button><button class="rund klein" data-a="echt-stift" data-id="${id}" aria-label="Einordnen" data-tipp="Einordnen">${ic('stift')}</button><button class="knopf hell" data-a="echt-termin" data-id="${id}">${ic('kalender')} Termin dazu</button>
    <button class="knopf hell" data-a="sm-steuer" data-id="${id}" data-steuer="${d.steuer && d.steuer.stand === 'ja' ? d.steuer.jahr : ''}">${d.steuer && d.steuer.stand === 'ja' ? 'Steuermappe ' + d.steuer.jahr : 'Für die Steuer'}</button>
    ${pdf || bild ? `<button class="knopf hell" data-a="leser" data-id="${id}">${pdf ? 'Lesen, suchen, markieren' : 'Ansehen, markieren'}</button>` : ''}<button class="knopf hell" data-a="echt-oeffnen" data-id="${id}">${pdf ? 'Im Browser öffnen' : 'Öffnen'}</button>${mailWeg(d.id) ? `<button class="knopf hell" data-a="echt-mail" data-id="${id}">Mail öffnen ›</button>` : ''}${pdf || bild ? `<button class="knopf hell" data-a="echt-wfpdf" data-id="${id}">${ic('pdf')} Mit Workflow PDF bearbeiten</button>` : ''}${pdf ? `<button class="knopf hell" data-a="datei-seiten" data-id="${id}">Seiten ordnen</button>` : ''}<button class="rund klein" data-a="echt-raus" data-id="${id}" aria-label="Aus der Akte nehmen" data-tipp="Aus der Akte nehmen">${ic('muell')}</button></div>
   ${echt.vor === d.id ? `<div class="evorschau-rahmen"><button class="rund klein evoll" data-a="echt-vollbild" data-id="${id}" aria-label="Vollbild" data-tipp="Vollbild">${ic('vollbild')}</button><div class="evorschau" id="evorschau"><p class="leer">Vorschau wird geladen …</p></div></div>` : ''}
   ${d.textAuszug ? `<details class="etext"><summary>Erkannter Text</summary><pre>${esc(T().lesbarerText(d.originalName || '', d.textAuszug))}</pre></details>` : ''}${lesbar(d) ? `<button class="knopf hell klein" data-a="text-lesen" data-id="${esc(d.id)}" data-text-lesen>${d.textAuszug ? 'Text neu lesen' : 'Text lesen'}</button>` : ''}</section>`;
}
/* Fassungen (0.9.59): Original und bearbeitete Fassungen derselben Unterlage, ein Tipp öffnet sie. */
function fassungZeile(d){ const f = (AK().fassungen || {})[d.id]; if (!f) return ''; const nr = id => { const x = (echt.liste || []).find(y => y.id === id); const m = x && String(x.titel || '').match(/\(Fassung (\d+)\)$/); return id === f.wurzel ? 'Original' : m ? 'Fassung ' + m[1] : 'Fassung'; };
  return `<dt>Fassungen</dt><dd class="efassungen">${f.reihe.map(id => id === d.id ? `<b>${nr(id)}</b>` : `<button class="chip klein" data-a="leser" data-id="${esc(id)}">${nr(id)}</button>`).join(' ')}</dd>`; }
/* Arten der Unterlagen (0.9.26, Verteilung Punkt 4): die üblichen und jede, die in der Akte schon vorkommt – eine neu eingetippte gilt danach auch. */
const GRUNDARTEN = ['Rechnung', 'Brief', 'Bescheid', 'Vertrag', 'Befund', 'Rezept', 'Kontoauszug', 'Versicherungsschein', 'Quittung', 'Urkunde', 'Ausweis', 'Zeugnis', 'Mahnung', 'Angebot/Werbung', 'Foto', 'Unklar'];
function echtArten(){ const da = new Map(GRUNDARTEN.map(a => [a.toLocaleLowerCase('de'), a])); for (const d of echt.liste || []) { const a = notizAngabe(d, 'Art'); if (a && !da.has(a.toLocaleLowerCase('de'))) da.set(a.toLocaleLowerCase('de'), a); } return [...da.values()].sort((x, y) => x.localeCompare(y, 'de')); }
function echtStift(d){
  return `<form class="felder estift" data-form="zuordnen" data-id="${esc(d.id)}"><label>Titel <input class="feld" name="titel" value="${esc(echtTitel(d))}" maxlength="200" autocomplete="off" data-stift-titel></label><label>Bereich – auswählen oder neue Kategorie eintippen <input class="feld" name="bereich" list="estift-bereiche" value="${esc(d.category)}" required maxlength="60" autocomplete="off"></label><datalist id="estift-bereiche">${echtBereiche().map(b => `<option value="${esc(b)}">`).join('')}</datalist>
   <label>Art – auswählen oder neue eintippen <input class="feld" name="art" list="estift-arten" value="${esc(notizAngabe(d, 'Art'))}" maxlength="60" autocomplete="off" placeholder="z. B. Rechnung, Brief, Befund"></label><datalist id="estift-arten">${echtArten().map(x => `<option value="${esc(x)}">`).join('')}</datalist>
   <label>Datum <input class="feld" type="date" name="datum" value="${esc(String(d.documentDate || '').slice(0, 10))}"></label>${betragFelder(d)}
   ${zuordnenFelder(d)}<div class="reihe"><button class="knopf gruen" type="submit">Übernehmen</button><button class="knopf hell" type="button" data-a="echt-stift" data-id="${esc(d.id)}">Abbrechen</button></div></form>`;
}
/* Vollbild der Vorschau (Klaus 22.11., Bild vom Tablet: „Möglichkeit machen, den Vollbildschirm anzugucken“): eigene Fläche über allem,
   Foto ganz eingepasst, PDF alle Seiten in voller Breite (höchstens 40) zum Rollen; Zurück, Esc oder × schließt. Der Bildschirm wird – wo der
   Browser es erlaubt – ganz belegt; sonst füllt die Fläche das Fenster. */
async function vollbildAuf(id){
  const d = (echt.liste || []).find(x => x.id === id); if (!d) return; vollbildZu();
  document.body.insertAdjacentHTML('beforeend', `<div id="vollbild" class="vollbild" data-id="${esc(d.id)}" role="dialog" aria-label="${esc(echtTitel(d))}"><button class="rund vbzu" data-a="vollbild-zu" aria-label="Schließen" data-tipp="Schließen">${ic('zu')}</button><div class="vbinhalt"><p class="leer">Wird geladen …</p></div></div>`);
  const v = $('vollbild'), o = v.querySelector('.vbinhalt'); /* Ganzer Bildschirm für die SEITE, nicht für das Vollbild-Element: ein Element im Vollbildmodus legt der Browser über alles – auch über den Co-Piloten (0.9.21, von der Probe gefunden). So bleiben ✦-Fenster und ✦-Knopf darüber. */
  try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch { /* nur Fläche */ }
  try {
    if (/\.pdf$/i.test(d.originalName)) { const pdf = await T().pdf(id); if (!pdf || !$('vollbild')) return; o.innerHTML = ''; o.classList.add('seiten');
      const breit = Math.min(o.clientWidth - 16, 1400), punkt = Math.min(2, devicePixelRatio || 1);
      for (let n = 1; n <= Math.min(40, pdf.numPages); n++) { const seite = await pdf.getPage(n), grund = seite.getViewport({scale:1}), sicht = seite.getViewport({scale:breit / grund.width * punkt}), c = document.createElement('canvas');
        c.width = Math.round(sicht.width); c.height = Math.round(sicht.height); c.style.width = breit + 'px'; await seite.render({canvasContext:c.getContext('2d'), viewport:sicht}).promise; if (!$('vollbild')) return; o.append(c); }
      if (pdf.numPages > 40) o.insertAdjacentHTML('beforeend', `<p class="leer">Seite 1–40 von ${pdf.numPages} · ganz über „Lesen, suchen, markieren“</p>`);
    } else { const f = await T().datei(id), url = URL.createObjectURL(f); o.innerHTML = `<img alt="" src="${url}">`; setTimeout(() => URL.revokeObjectURL(url), 120000); }
  } catch (err) { if ($('vollbild')) o.innerHTML = `<p class="leer">${esc(fehlerText(err))}</p>`; }
}
function vollbildZu(){ const v = $('vollbild'); if (!v) return; v.remove(); try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch { /* schon zu */ } }
/* Nur das Vollbild schließen, das selbst ganz war: das Ende des vorigen kommt vom Browser verspätet und schloss sonst ein gleich danach geöffnetes. */
document.addEventListener('fullscreenchange', () => { const v = $('vollbild'); if (!v) return; if (document.fullscreenElement) v.dataset.ganz = '1'; else if (v.dataset.ganz) vollbildZu(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && $('vollbild')) vollbildZu(); });
/* Vorschau im Steckbrief (wie das Auge im Steckbrief des Organizers): bei PDFs die ersten drei Seiten, bei Fotos das Bild. */
async function echtVorschau(id){
  const o = $('evorschau'); if (!o) return; const d = (echt.liste || []).find(x => x.id === id); if (!d) return;
  try {
    if (/\.pdf$/i.test(d.originalName)) { const pdf = await T().pdf(id); if (!pdf || !$('evorschau')) return; const breit = Math.max(240, o.clientWidth - 8), punkt = Math.min(2, devicePixelRatio || 1); o.innerHTML = '';
      for (let n = 1; n <= Math.min(3, pdf.numPages); n++) { const seite = await pdf.getPage(n), grund = seite.getViewport({scale:1}), sicht = seite.getViewport({scale:breit / grund.width * punkt}), c = document.createElement('canvas');
        c.width = Math.round(sicht.width); c.height = Math.round(sicht.height); await seite.render({canvasContext:c.getContext('2d'), viewport:sicht}).promise; if (echt.vor !== id) return; o.append(c); }
      if (pdf.numPages > 3) o.insertAdjacentHTML('beforeend', `<p class="leer">Seite 1–3 von ${pdf.numPages} · ganz über „Lesen, suchen, markieren“</p>`);
    } else { const f = await T().datei(id), url = URL.createObjectURL(f); o.innerHTML = `<img alt="" src="${url}">`; setTimeout(() => URL.revokeObjectURL(url), 60000); }
  } catch (err) { if ($('evorschau')) $('evorschau').innerHTML = `<p class="leer">${esc(fehlerText(err))}</p>`; }
}
/* Sortierung von „Deine Unterlagen“ (Klaus 18.11.: der neue Scan war zwischen 100 Unterlagen nicht zu finden). Ab Werk: zuletzt abgelegt oben. */
const ECHT_SORT = [['neu','zuletzt abgelegt'],['datum','Datum der Unterlage'],['name','Name'],['groesse','Größe'],['bereich','Bereich'],['art','Art der Datei'],['person','Wen es betrifft'],['absender','Absender']];
const echtSort = () => { try { const w = localStorage.getItem('pa_sort'); return ECHT_SORT.some(x => x[0] === w) ? w : 'neu'; } catch { return 'neu'; } };
/* Richtung (0.7.2, Klaus 18.11.: „Pfeil nach oben, Pfeil nach unten – oder das zweite Mal draufklicken in die andere Richtung, da spart
   man Platz“): der Pfeil neben „Sortieren“ dreht die Reihenfolge um, für Liste und Gruppen (Jahre). Gemerkt `pa_sort_ab`. */
const echtUmgekehrt = () => { try { return localStorage.getItem('pa_sort_ab') === '1'; } catch { return false; } };
function echtSortiert(l){
  const w = echtSort(), text = (a, b) => String(a).localeCompare(String(b), 'de', {numeric:true, sensitivity:'base'}), neu = (a, b) => text(b.addedAt || '', a.addedAt || '');
  const f = {neu, datum:(a, b) => text(b.documentDate || '', a.documentDate || '') || neu(a, b), name:(a, b) => text(echtTitel(a), echtTitel(b)), groesse:(a, b) => (b.sizeBytes || 0) - (a.sizeBytes || 0), bereich:(a, b) => text(a.category, b.category) || neu(a, b), art:(a, b) => text(echtArt(a), echtArt(b)) || neu(a, b), person:(a, b) => text(echtAngabe(a, 'Person'), echtAngabe(b, 'Person')) || neu(a, b), absender:(a, b) => text(echtAngabe(a, 'Absender'), echtAngabe(b, 'Absender')) || neu(a, b)}[w];
  const r = [...l].sort(f); return echtUmgekehrt() ? r.reverse() : r;
}
A['echt-richtung'] = () => { try { localStorage.setItem('pa_sort_ab', echtUmgekehrt() ? '0' : '1'); } catch { /* gilt dann nicht */ } echt.zeig = ECHT_SEITE; mainZeigen(); };
document.addEventListener('change', ev => { if (ev.target.id !== 'echt-sort') return; try { localStorage.setItem('pa_sort', ev.target.value); } catch { /* gilt dann nicht */ } echt.knoten = null; echt.zeig = ECHT_SEITE; mainZeigen(); });
/* Der Baum über „Deine Unterlagen“ (0.6.2, Klaus 18.11.: „die Sicht aus dem Finden des Datei-Organizers, mit dem einklappbaren
   Alle-Dateien-Knopf – da sehe ich, wie viele es insgesamt sind“): oben „Alle Unterlagen“ mit der Zahl, aufgeklappt darunter die
   Gruppen mit ihren Zahlen. Ein Tipp auf eine Gruppe zeigt nur sie. Gruppiert wird nach dem, was unter „Sortieren“ gewählt ist:
   Art der Datei, Jahr (bei „Datum der Unterlage“), sonst der Bereich. Die Liste zeigt je 30 Stück, „Weitere zeigen“ holt mehr. */
const ECHT_SEITE = 30;
/* „Wen es betrifft“ und „Absender“ (Klaus 18.11.: wie die Sicht im Finden des Datei-Organizers – ein Ordner je Familienangehörigem):
   der Organizer gibt beides bei der Übergabe mit, es steht in der Notiz der Unterlage („… · Absender: X · Person: Y · …“,
   so schreibt es `lib/organizer-uebernahme.ts` des Klons). Ohne Angabe: „ohne Angabe“. */
/* Seit 0.7.0 zuerst aus dem Register (Person über „betrifft“, Absender als Organisation, von Hand gesetzt), sonst aus der Notiz. */
/* 2.28.131 (FA #444): die Art steht als „Dokumentart:“ (Akte, KI, Vorbild-Abgleich) vor „Art:“ (Organizer). */
const notizAngabe = (d, feld) => feld === 'Art' ? (notizAngabe1(d, 'Dokumentart') || notizAngabe1(d, 'Art')) : notizAngabe1(d, feld);
const NOTIZ_RE = new Map(), notizRe = feld => { let r = NOTIZ_RE.get(feld); if (!r) NOTIZ_RE.set(feld, r = new RegExp('(?:^|· |– )' + feld + ': ([^·\n]+)')); return r; };
const notizAngabe1 = (d, feld) => { const m = String(d.notes || '').match(notizRe(feld)); return m ? m[1].trim() : ''; };
const AK = () => echt.ak || {personen:[], akten:[], bezug:{}, absender:[]};
const echtBezug = d => AK().bezug[d.id] || {akten:[], personen:[], absender:[]};
const personName = id => (AK().personen.find(p => p.id === id) || {}).name || '';
const akteVon = id => AK().akten.find(a => a.id === id);
const nameKern = a => String(a).replace(/\s+/g, ' ').trim().toLocaleLowerCase('de'), gleichName = (a, b) => nameKern(a) === nameKern(b);
const personenGenannt = jeStand(() => new Map());
const personAusNotiz = d => { const n = notizAngabe(d, 'Person'); if (!n) return []; const m = personenGenannt(); if (!m.has(n)) { const nenne = x => T().akten.personGenannt(x, AK().personen), da = x => AK().personen.some(p => gleichName(p.name, x)), ganz = nenne(n), teile = da(ganz) ? [] : n.split(/\s*[,;&]\s*|\s+und\s+/).filter(Boolean).map(nenne);
  m.set(n, teile.length > 1 && teile.some(da) ? [...new Set(teile)] : [ganz]); } return m.get(n); }; /* „Mara, Jorin“ sind zwei, wenn eine davon in der Akte steht (0.9.72) */
const echtPersonen = d => { const b = echtBezug(d).personen.map(personName).filter(Boolean); return b.length ? b : personAusNotiz(d); }; // „Max Mustermann“ aus der Notiz steht bei „Max Peter Mustermann“ (0.9.69)
/* Absender, die nur Reste einer HTML-Datei sind („doctype html>“ – so las der Organizer vor 0.4.24 HTML-Dateien), nicht zeigen (Klaus 21.11.). */
const keinMarkup = v => v && !/doctype|[<>]/i.test(v) ? v : '';
const echtAbsender = d => keinMarkup(echtBezug(d).absender[0]) || keinMarkup(notizAngabe(d, 'Absender'));
const echtAngabe = (d, feld) => (feld === 'Person' ? echtPersonen(d)[0] : echtAbsender(d)) || 'ohne Angabe';
/* Welche Unterlage gehört wem (0.9.69): einmal je Stand für alle Personen und Akten. Bis 0.9.68 wurde es je Person und je Unterlage neu gerechnet; bei 600 Unterlagen stand die App nach einem Tipp auf eine Person mehrere Sekunden. */
const zuordnung = jeStand(() => { const ak = AK(), akte = new Map(), person = new Map(), namen = new Map(), dazu = (m, k, d) => { const x = m.get(k); if (!x) m.set(k, [d]); else if (x[x.length - 1] !== d) x.push(d); };
  for (const p of ak.personen) dazu(namen, nameKern(p.name), p.id);
  for (const d of echt.liste || []) { const b = echtBezug(d); for (const a of b.akten) dazu(akte, a, d); for (const p of b.personen) dazu(person, p, d);
    if (!b.personen.length) for (const n of personAusNotiz(d)) for (const p of namen.get(nameKern(n)) || []) dazu(person, p, d); }
  return { akte, person }; });
const docsInAkte = id => zuordnung().akte.get(id) || [];
const docsZuPerson = p => zuordnung().person.get(p.id) || [];
/* Klaus 30.11.: was der Datei-Organizer schon sortiert übergeben hat, ist eingeordnet und gehört nicht in den Eingang. */
const vomOrganizer = d => /(^|\n)Aus dem Datei-Organizer – /.test(String(d.notes || ''));
/* Eingeordnet = hat einen Bereich (außer „Sonstiges“), eine Person oder eine Akte (Klaus 03.12.2026: „sobald sie eingeordnet ist, soll sie da verschwinden“). */
const hatBereich = d => { const k = bereichKern(String(d.category || '')); return !!k && k !== bereichKern('Sonstiges'); };
const offenEinordnen = () => (echt.liste || []).filter(d => !hatBereich(d) && !echtBezug(d).akten.length && !echtPersonen(d).length && !vonKi(d) && !vomOrganizer(d));
const einordnenZahl = () => offenEinordnen().length;
/* Ordnerbaum wie im Finden des Datei-Organizers (0.7.2, Klaus 18.11., Bild vom Tablet): unter jeder Gruppe die Unterordner mit Zahl –
   unter einem Bereich die Art der Unterlage (Rechnung, Brief, Befund … aus dem Organizer, sonst die Art der Datei), unter einem Jahr die
   Monate, unter Person oder Absender der Bereich. Tipp auf eine Gruppe wählt sie und klappt ihre Unterordner auf. */
const echtPfad = d => notizAngabe(d, 'Pfad') || d.originalName;
/* Langer Pfad (Klaus 18.11.: „abgekürzt – Anfang, Punkt, Punkt, Punkt und Ende“): Anfang … Ende, der ganze Pfad steht im Hinweis. */
const kurzPfad = (t, max = 38) => t.length <= max ? t : t.slice(0, Math.ceil(max * 0.4)) + '…' + t.slice(-Math.floor(max * 0.6));
/* Ein Bereich, auch in anderer Schreibweise („Haus und Wohnung“ = „Haus & Wohnung“, Klaus' Bild 18.11.: zwei Ordner im Baum). */
const kanonBereich = b => { const m = bereicheMerker(); if (!m.roh.has(b)) m.roh.set(b, m.kern.get(bereichKern(String(b || ''))) || b); return m.roh.get(b); };
const echtGruppe = d => { const w = echtSort(); return w === 'person' ? echtAngabe(d, 'Person') : w === 'absender' ? echtAngabe(d, 'Absender') : w === 'art' ? echtArt(d) : w === 'datum' ? (d.documentDate ? String(d.documentDate).slice(0, 4) : 'ohne Datum') : kanonBereich(d.category); };
const echtUnter = d => { const w = echtSort(); return w === 'datum' ? (d.documentDate ? MONATE[+String(d.documentDate).slice(5, 7) - 1] || 'ohne Monat' : 'ohne Datum') : ['person', 'absender', 'art'].includes(w) ? kanonBereich(d.category) : notizAngabe(d, 'Art') || echtArt(d); };
const WURZEL = {person:'Alle Personen', absender:'Alle Absender', art:'Alle Dateiarten', datum:'Alle Jahre'};
const SEP = '\u0001';
const echtImKnoten = d => echt.knoten === null || (echt.knoten.includes(SEP) ? echtGruppe(d) + SEP + echtUnter(d) === echt.knoten : echtGruppe(d) === echt.knoten);
echt.auf = new Set();
/* Zwei Karten nebeneinander wie „Finden“ im Datei-Organizer (0.7.3, Klaus 18.11., Bilder vom Tablet: „links der Baum, rechts die
   dazugehörigen Dateien – nicht alles untereinander, sonst wird die Liste ewig lang“). Links „Alle Kategorien“ (beim Sortieren nach
   Datum „Alle Jahre“ usw.) mit Baumlinien, zusammenklappbar; rechts der gewählte Ordner mit Überschrift und Zahl. Schmal untereinander. */
function echtBaum(l){
  const zahl = new Map(), unter = new Map();
  for (const d of l) { const g = echtGruppe(d), u = echtUnter(d); zahl.set(g, (zahl.get(g) || 0) + 1); if (!unter.has(g)) unter.set(g, new Map()); unter.get(g).set(u, (unter.get(g).get(u) || 0) + 1); }
  const vgl = (a, b) => String(a).localeCompare(String(b), 'de', {numeric:true, sensitivity:'base'}), ab = echtUmgekehrt() ? -1 : 1;
  const gruppen = [...zahl].sort((a, b) => echtSort() === 'datum' ? -ab * vgl(a[0], b[0]) : vgl(a[0], b[0]));
  if (echt.knoten !== null && !l.some(echtImKnoten)) echt.knoten = null;
  const auf = klapp.ebaum !== 0, mon = u => MONATE.indexOf(u), ast = 'data-a="echt-knoten"';
  const ordner = `<svg class="icon eordner" viewBox="0 0 24 24" aria-hidden="true">${P.akten}</svg>`;
  const kinder = g => `<ul>${[...unter.get(g)].sort((a, b) => echtSort() === 'datum' ? -ab * (mon(a[0]) - mon(b[0])) : vgl(a[0], b[0])).map(([u, n]) => `<li><button class="eknoten unter${echt.knoten === g + SEP + u ? ' an' : ''}" ${ast} data-k="${esc(g + SEP + u)}"><span class="epfeil leer"></span>${ordner}<span class="ename">${esc(u)}</span><b>${n}</b></button></li>`).join('')}</ul>`;
  return `<div class="ebaum" data-ebaum="${auf ? 'auf' : 'zu'}"><ul class="ebaumliste"><li><button class="eknoten alle${echt.knoten === null ? ' an' : ''}" ${ast} data-k="" aria-expanded="${auf}"><span class="epfeil">${ic('weiter')}</span>${ordner}<span class="ename">${WURZEL[echtSort()] || 'Alle Kategorien'}</span><b data-tipp="${gruppen.length === 1 ? 'eine Gruppe' : gruppen.length + ' Gruppen'} · ${l.length} Unterlagen">${gruppen.length}</b></button>
    ${auf ? `<ul>${gruppen.map(([g, n]) => `<li><button class="eknoten${echt.knoten === g || String(echt.knoten).startsWith(g + SEP) ? ' an' : ''}${echt.auf.has(g) ? ' offen' : ''}" ${ast} data-k="${esc(g)}" aria-expanded="${echt.auf.has(g)}"><span class="epfeil">${ic('weiter')}</span>${ordner}<span class="ename">${esc(g)}</span><b>${n}</b></button>${echt.auf.has(g) ? kinder(g) : ''}</li>`).join('')}</ul>` : ''}</li></ul></div>`;
}
const echtSortZeile = () => `<div class="ekopf"><label class="sortzeile">Sortieren <select class="feld schmal" id="echt-sort" aria-label="Deine Unterlagen sortieren">${ECHT_SORT.map(([id, t]) => `<option value="${id}" ${id === echtSort() ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <button class="rund klein geist" id="echt-richtung" data-a="echt-richtung" aria-label="Reihenfolge umkehren" data-tipp="Reihenfolge umkehren">${ic(echtUmgekehrt() ? 'hoch' : 'runter')}</button>
    <button class="knopf hell klein" data-a="echt-wahl" data-echt-wahl-knopf aria-pressed="${echt.wahl ? 'true' : 'false'}">${echt.wahl ? 'Fertig' : 'Auswählen'}</button></div>`;
A['echt-knoten'] = e => { const k = e.dataset.k;
  if (k === '') { if (echt.knoten === null) { klapp.ebaum = klapp.ebaum !== 0 ? 0 : 1; try { localStorage.setItem('pa_klapp', JSON.stringify(klapp)); } catch { /* gilt bis zum Neuladen */ } } echt.knoten = null; }
  else if (k.includes(SEP)) echt.knoten = echt.knoten === k ? k.split(SEP)[0] : k;
  else { if (echt.knoten === k) { echt.auf.delete(k); echt.knoten = null; } else { echt.knoten = k; echt.auf.add(k); } }
  echt.zeig = ECHT_SEITE; mainZeigen(); };
A['echt-mehr'] = () => { echt.zeig = (echt.zeig || ECHT_SEITE) + ECHT_SEITE; mainZeigen(); };
/* „Alle Unterlagen“ als Knopf zum Einklappen wie „Alle Kategorien“ links (Klaus 18.11.: „beide Container als Button“); gemerkt in pa_klapp. */
const listeKopf = (t, n) => `<h3 class="egewaehlt"><button class="elistekopf" data-a="echt-liste-klapp" aria-expanded="${klapp.eliste !== 0}"><span class="epfeil">${ic('weiter')}</span><span>${esc(t)}</span></button><b>${n}</b></h3>`;
A['echt-liste-klapp'] = () => { klapp.eliste = klapp.eliste === 0 ? 1 : 0; try { localStorage.setItem('pa_klapp', JSON.stringify(klapp)); } catch { /* gilt bis zum Neuladen */ } mainZeigen(); };
function echtAbschnitt(){
  const l = echt.liste;
  return klappTeil('echt', 'Deine Unterlagen', l && !echt.fehler ? String(l.length) : '', echtInnen(), `id="echt" data-bereit="${l === null ? 0 : 1}"`);
}
function echtInnen(){
  const l = echt.liste; let innen;
  if (l === null) innen = '<p class="leer">Die Akte wird geöffnet …</p>';
  else if (echt.fehler) innen = `<p class="leer">${esc(echt.fehler)}</p>`;
  else if (!l.length) innen = '<p class="leer">Noch nichts hineingelegt. Oben „Importieren“ (grüner Pfeil) legt eine Datei in die Akte – sie bleibt auf diesem Gerät.</p>';
  else { const alle = echtSortiert(l.filter(echtImKnoten)), n = echt.zeig || ECHT_SEITE;
    innen = `${echtSortZeile()}<div class="eexplorer"><section class="ekarte ebaumkarte">${echtBaum(l)}</section>
     <section class="ekarte elistekarte">${listeKopf(echt.knoten === null ? 'Alle Unterlagen' : echt.knoten.split(SEP).pop(), alle.length)}${klapp.eliste === 0 ? '' : `${echt.wahl ? wahlLeiste(alle) : ''}<div class="eliste">${alle.slice(0, n).map(d => echt.wahl ? wahlReihe(d) : echtReihe(d)).join('')}
      ${alle.length > n ? `<button class="zeile emehr" data-a="echt-mehr"><span class="mitte"><strong>Weitere zeigen</strong><small>${n} von ${alle.length}</small></span></button>` : ''}</div>`}</section></div>`; }
  return innen;
}
/* ---------- Auswahl, Angaben ändern, Neu einordnen (0.9.54, wie Familienakte 2.28.131 #444) ----------
   „Auswählen“ in „Deine Unterlagen“: Haken je Zeile, oben EIN Haken „Alle“ (Zwischenstand bei Teilauswahl), dazu 20 · 30 · 50 (die ersten n
   der gezeigten Liste). „Angaben ändern“ = Absender, Person, Bereich, Art, Titel für alle Gewählten → Vorschau alt → neu mit Haken (dort von
   Hand Gesetztes nicht vorausgewählt) → Übernehmen (von Hand) → Rückgängig. „Neu einordnen (n)“ = Sortier-Kern frisch aus dem Text +
   Vorbilder aus den übrigen + Person der Akte im Text; vorausgewählt nur Vorbild oder sicheres Füllen eines leeren Felds. Logik ganz im Klon. */
echt.wahl = null;
const AUSWAHL_STUFEN = [20, 30, 50];
function wahlLeiste(alle){
  /* Die Auswahl gehört zu der Liste, in der sie entstand (wie im Explorer): anderer Ordner oder andere Ansicht = nichts gewählt. Gezählt wird, was hier steht – genau das, was die Knöpfe ändern (0.9.72). */
  const ort = s.ansicht + '|' + (s.ansicht === 'akten' ? s.bereich || '' : echt.knoten || ''); if (echt.wahl.ort === undefined) echt.wahl.ort = ort; else if (echt.wahl.ort !== ort) { echt.wahl = new Set(); echt.wahl.ort = ort; }
  const ges = alle.length, gew = alle.filter(d => echt.wahl.has(d.id)).length, n = gew;
  const stand = gew === 0 ? 'false' : gew === ges ? 'true' : 'mixed';
  return `<div class="ewahl" data-echt-auswahl><button class="ewahl-alle" role="checkbox" aria-checked="${stand}" data-a="echt-wahl-alle" data-echt-wahl-alle><span class="ewahl-box" aria-hidden="true">${stand === 'true' ? '✓' : stand === 'mixed' ? '–' : ''}</span>Alle (${ges})</button>
    ${AUSWAHL_STUFEN.filter(k => k < ges).map(k => `<button class="knopf hell klein" data-a="echt-wahl-erste" data-n="${k}">${k}</button>`).join('')}
    <small data-echt-wahl-zahl>${n} gewählt</small>
    <button class="knopf hell klein" data-a="datei-verschieben" data-echt-verschieben ${n ? '' : 'aria-disabled="true" data-tipp="Erst Unterlagen anhaken"'}>Verschieben nach …</button>
    <button class="knopf hell klein" data-a="datei-mehr" data-echt-mehr aria-haspopup="menu" ${n ? '' : 'aria-disabled="true" data-tipp="Erst Unterlagen anhaken"'}>Mehr …</button>
    <button class="knopf hell klein" data-a="echt-angaben" data-echt-angaben ${n ? '' : 'aria-disabled="true" data-tipp="Erst Unterlagen anhaken"'}>Angaben ändern</button>
    <button class="knopf gruen klein" data-a="echt-neu-einordnen" data-echt-neu ${n ? '' : 'aria-disabled="true" data-tipp="Erst Unterlagen anhaken"'}>Neu einordnen (${n})</button>${schemaKnopf()}
    <button class="knopf hell klein" data-a="echt-betraege" data-echt-betraege ${n ? '' : 'aria-disabled="true" data-tipp="Erst Unterlagen anhaken"'}>Beträge prüfen (${n})</button>
    <button class="knopf hell klein" data-a="text-lesen" data-echt-lesen ${n && !lesen.laeuft ? '' : `aria-disabled="true" data-tipp="${lesen.laeuft ? 'Es wird gerade gelesen' : 'Erst Unterlagen anhaken'}"`}>Text lesen (${n})</button></div>`;
}
/* ---------- „Titel an das Schema anpassen (n)“ (0.9.67, wie Familienakte 2.28.141) ----------
   Nur Unterlagen aus dem Datei-Organizer, deren Titel noch nicht „Art · Absender · Datum“ heißt. Nichts angehakt = alle, sonst die gewählten. Nie von selbst: Vorschau alt → neu, Haken, Rückgängig. */
const SCHEMA_FENSTER = 'Titel an das Schema anpassen', schema = {fuer:null, liste:[]};
const schemaWahl = () => { const ids = echt.wahl && echt.wahl.size ? new Set(wahlIds()) : null; return ids ? schema.liste.filter(v => ids.has(v.id)) : schema.liste; };
function schemaKnopf(){
  if (schema.fuer !== echt.liste && T() && T().vorbild && T().vorbild.schema) { const fuer = schema.fuer = echt.liste; schema.liste = [];
    T().vorbild.schema().then(l => { if (schema.fuer === fuer) { schema.liste = l; if (l.length && echt.wahl) mainZeigen(); } }).catch(() => {}); }
  const n = schemaWahl().length; return n ? `<button class="knopf hell klein" data-a="echt-schema" data-echt-schema>Titel anpassen (${n})</button>` : '';
}
A['echt-schema'] = () => fVorschau(SCHEMA_FENSTER, schemaWahl(), false);
/* ---------- „Beträge nachrechnen“ (0.9.71) ----------
   Bis 0.9.70 wurde aus „1624,38“ ohne Tausenderpunkt 624,38. Geprüft wird auf dem Gerät, ohne KI: gespeicherte Beträge gegen den schon gespeicherten Text (Kern des Organizers).
   Liste vorher → nachher mit der Textstelle, Sicheres angehakt, Übernehmen, Rückgängig; von Hand Geändertes kommt nicht vor. Nach dem Update sagt es eine Zeile auf der Startseite,
   nur wenn es etwas zu berichtigen gibt; nach dem Ansehen oder × kommt sie nicht wieder. Ebenso nach „Text lesen“: ein Knopf in der Leiste, nie still. */
const NACHR = 'pa_betraege_geprueft_v1', nachr = {liste:[], gelesen:[], einmal:0, lauf:0, gestartet:false};
const nachrSicher = l => l.filter(v => v.neu !== null && v.sicher);
const eur = c => T().betraege.zahl(c) + ' €';
function nachrFenster(l, stand = ''){
  const vor = l.filter(v => v.neu !== null).sort((a, b) => Number(b.sicher) - Number(a.sicher)), offen = l.filter(v => v.neu === null); nachr.liste = vor;
  const stelle = v => { const t = String(v.textstelle || ''), z = v.neu === null ? '' : T().betraege.funde(t).find(f => f.cent === v.neu); return z ? esc(t.slice(0, z.index)) + `<b>${esc(t.slice(z.index, z.ende))}</b>` + esc(t.slice(z.ende)) : esc(t); };
  const zeile = (v, i) => `<label class="ordzeile nachr" data-nachr-zeile="${esc(v.id)}"><input type="checkbox" class="haken" name="v" value="${i}" ${v.sicher ? 'checked' : ''}><span class="mitte"><strong>${esc(v.titel)}</strong><small>${esc(v.wort)}: ${eur(v.alt)} → <b class="nachr-neu">${eur(v.neu)}</b></small><small class="nachr-stelle">${v.textstelle ? '„' + stelle(v) + '“' : esc(v.grund)}${v.sicher || !v.textstelle ? '' : ` · <span class="grau">${esc(v.grund)}</span>`}</small></span></label>`;
  fenster(`${fk('Beträge nachrechnen', stand || (vor.length ? `${vor.length} ${vor.length === 1 ? 'Vorschlag' : 'Vorschläge'}` : ''))}${vor.length ? `<form data-form="nachrechnen"><div class="liste ordliste">${vor.length > 1 ? `<label class="ordzeile"><input type="checkbox" class="haken" data-vorschau-alle ${vor.every(v => v.sicher) ? 'checked' : ''}><span class="mitte"><strong>Alle</strong></span></label>` : ''}${vor.map(zeile).join('')}</div>
    <div class="reihe"><button class="knopf gruen" type="submit" data-nachr-ok>Übernehmen</button><button class="knopf hell" type="button" data-a="zu">Abbrechen</button></div></form>` : stand ? '' : `<p class="leer" data-nachr-leer>${offen.length ? 'Nichts sicher zu berichtigen.' : 'Alle Beträge passen zum Text.'}</p>`}
   ${offen.length && !stand ? `<details class="etext" data-nachr-offen ${vor.length ? '' : 'open'}><summary>Bitte selbst ansehen (${offen.length})</summary><div class="liste ordliste">${offen.map(v => `<div class="ordzeile nachr"><span class="mitte"><strong>${esc(v.titel)}</strong><small>${esc(v.wort)}: ${eur(v.alt)}</small><small class="nachr-stelle">${esc(v.grund)}</small></span><button class="rund klein geist" type="button" data-a="echt-zuordnen" data-id="${esc(v.id)}" aria-label="Berichtigen" data-tipp="Berichtigen">${ic('stift')}</button></div>`).join('')}</div></details>` : ''}
   <div class="reihe"><button class="knopf hell klein" type="button" data-a="erkennung">Erkennung nachprüfen</button></div>`, 'leser');
}
async function fBetraege(ids = null){
  const lauf = ++nachr.lauf, gilt = () => lauf === nachr.lauf && !!document.querySelector('[data-nachr-lauf]');
  fenster(`${fk('Beträge nachrechnen')}<p class="leer" data-nachr-lauf><span class="denkt"><i class="punkte"><b></b><b></b><b></b></i> <span>Wird geprüft …</span></span></p>`, 'leser');
  try { const l = await T().betraege.pruefen({ids, abbruch:() => !gilt(), stand:(i, n) => { const o = document.querySelector('[data-nachr-lauf] .denkt>span'); if (o) o.textContent = `Wird geprüft: ${i} von ${n}`; }}); if (gilt()) { betraegeGesehen(); nachrFenster(l); } }
  catch (e) { if (gilt()) { zu(); toast(fehlerText(e)); } }
}
const betraegeGesehen = () => { merkSchreiben(NACHR, 1); nachr.einmal = 0; const o = $('nachrechnen'); if (o) o.remove(); };
function betraegeZeile(){ const n = nachr.einmal; return n ? `<div class="karte angefangen" id="nachrechnen"><span>Bei <b>${n} ${n === 1 ? 'Unterlage' : 'Unterlagen'}</b> stimmt der Betrag nicht</span><button class="knopf gruen klein" data-a="betraege">Ansehen</button><button class="rund klein geist" data-a="betraege-weg" aria-label="Ausblenden" data-tipp="Ausblenden">${ic('zu')}</button></div>` : ''; }
/* einmal nach dem Update, wenn die Seite ruht; nichts zu berichtigen = nichts zu sehen */
function betraegeEinmal(){
  if (nachr.gestartet || !T() || !T().betraege.pruefen || !(echt.liste || []).length || merkLesen(NACHR, 0)) return; nachr.gestartet = true;
  const los = async () => { if (ord.laeuft || sichLauf.an || lesen.laeuft) return void setTimeout(los, 15000);
    try { const l = nachrSicher(await T().betraege.pruefen({ids:null})); if (merkLesen(NACHR, 0)) return; nachr.einmal = new Set(l.map(v => v.id)).size; if (!nachr.einmal) return merkSchreiben(NACHR, 1); if (s.ansicht === 'start' && !s.frage && !sprech.an) mainZeigen(); } catch { nachr.gestartet = false; } }; setTimeout(los, 5000);
}
async function betraegeNachLesen(ids){ try { nachr.gelesen = (await T().betraege.pruefen({ids})).filter(v => v.neu !== null); leseLeiste(); } catch { /* die Prüfung lässt sich jederzeit selbst starten */ } }
Object.assign(A, {'betraege-weg':betraegeGesehen, 'betraege-gelesen':() => { const l = nachr.gelesen; A['lesen-weg'](); nachrFenster(l); },
 'echt-betraege':() => { const ids = wahlIds(); if (!ids.length) { toast('Erst Unterlagen anhaken.'); return; } fBetraege(ids); }});
document.addEventListener('submit', async ev => {
  const f = ev.target; if (f.dataset.form !== 'nachrechnen') return; ev.preventDefault(); const k = f.querySelector('button[type=submit]'); if (k.disabled) return;
  const wahl = [...f.querySelectorAll('input[name=v]:checked')].map(i => nachr.liste[+i.value]).filter(Boolean); if (!wahl.length) { toast('Nichts angehakt.'); return; } k.disabled = true; const fertig = arbeitet('Speichert …');
  try { const r = await T().betraege.nachrechnen(wahl); zu(); vbz.plaene = []; vbz.einzeln = false; vbz.fertig = {n:r.n, rueck:{felder:[], titel:[], abs:{}, betraege:r.rueck}, wort:'berichtigt'}; await echtLaden(); vorbildZeigen();
    if (r.anders.length) toast(`${r.anders.length} inzwischen anders – nicht geändert.`); else if (r.steuer) toast('Auch in der Steuermappe berichtigt.'); }
  catch (e) { k.disabled = false; toast(fehlerText(e)); } finally { fertig(); }
});
/* ---------- „Erkennung nachprüfen“ (0.9.92, aus der Familienakte 2.28.169) ----------
   Manche Briefe stehen als „Gehaltsabrechnung“ da, nur weil das Wort darin vorkam (Bankbriefe zu einem Darlehen), und auf echten Abrechnungen nahm die App manchmal den Eintritt als Datum. Wie
   „Beträge nachrechnen“: einmal nach dem Update eine Zeile auf der Startseite, nur wenn es etwas gibt; danach im Fenster „Beträge nachrechnen“ ganz unten. Geändert wird nur Angehaktes. */
const ERK = 'pa_erkennung_geprueft_v1', erk = {liste:[], einmal:[], gestartet:false}, tagDe = iso => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const erkGesehen = () => { merkSchreiben(ERK, 1); erk.einmal = []; $('erkennung')?.remove(); };
const erkSatz = l => { const f = l.filter(v => v.sorte === 'falsch').length, m = l.length - f; return [f && `<b>${f}</b> ${f === 1 ? 'Brief ist' : 'Briefe sind'} wohl keine Gehaltsabrechnung`, m && `<b>${m}</b> ${m === 1 ? 'Abrechnung hat' : 'Abrechnungen haben'} vielleicht ein falsches Datum`].filter(Boolean).join(' · '); };
const erkZeile = () => erk.einmal.length ? `<div class="karte angefangen" id="erkennung"><span>${erkSatz(erk.einmal)}</span><button class="knopf gruen klein" data-a="erkennung">Ansehen</button><button class="rund klein geist" data-a="erkennung-weg" aria-label="Ausblenden" data-tipp="Ausblenden">${ic('zu')}</button></div>` : '';
function erkEinmal(){ if (erk.gestartet || !T() || !T().erkennung || !(echt.liste || []).length || merkLesen(ERK, 0)) return; erk.gestartet = true;
  const los = async () => { if (ord.laeuft || sichLauf.an || lesen.laeuft) return void setTimeout(los, 15000);
    try { const r = await T().erkennung.pruefen(); if (merkLesen(ERK, 0)) return; erk.einmal = r.liste; if (!r.liste.length) { if (r.geprueft) merkSchreiben(ERK, 1); return; } if (s.ansicht === 'start' && !s.frage && !sprech.an) mainZeigen(); } catch { erk.gestartet = false; } }; setTimeout(los, 7000); }
async function fErkennung(){
  const kopf = fk('Erkennung nachprüfen'); fenster(`${kopf}<p class="leer" data-erk-lauf><span class="denkt"><i class="punkte"><b></b><b></b><b></b></i> <span>Wird geprüft …</span></span></p>`, 'leser'); const da = () => !!document.querySelector('[data-erk-lauf]');
  const wert = (a, w) => w ? a.feld === 'datum' ? tagDe(w) : esc(w) : a.feld === 'datum' ? 'ohne' : 'keine', worte = T().erkennung.worte, aendern = v => v.aenderungen.map(a => `<small>${worte[a.feld]}: ${a.feld === 'titel' ? '' : `${wert(a, a.alt)} → `}<b class="nachr-neu">${wert(a, a.neu)}</b></small>`).join('');
  try { const r = await T().erkennung.pruefen(() => !da()), l = r.liste; if (!da()) return; erkGesehen(); erk.liste = l;
    const letzt = r.zuletzt ? `<p class="leer" data-erk-zuletzt>Zuletzt berichtigt: ${r.zuletzt.n} ${r.zuletzt.n === 1 ? 'Unterlage' : 'Unterlagen'} (${tagDe(r.zuletzt.am)}) <button class="knopf hell klein" type="button" data-a="erkennung-zurueck">Rückgängig</button></p>` : '', ohne = r.ohneText ? `<p class="leer" data-erk-ohne>${r.ohneText === 1 ? 'Eine Gehaltsabrechnung hat' : `${r.ohneText} Gehaltsabrechnungen haben`} keinen oder zu wenig gelesenen Text. Erst „Text lesen“, dann noch einmal prüfen.</p>` : '';
    fenster(`${kopf}${l.length ? `<form data-form="erkennung"><div class="liste ordliste">${l.length > 1 ? `<label class="ordzeile"><input type="checkbox" class="haken" data-vorschau-alle ${l.every(v => v.sicher) ? 'checked' : ''}><span class="mitte"><strong>Alle</strong></span></label>` : ''}${l.map((v, i) => `<label class="ordzeile nachr" data-erk-zeile="${esc(v.id)}"><input type="checkbox" class="haken" name="v" value="${i}" ${v.sicher ? 'checked' : ''}><span class="mitte"><strong>${esc(v.titel)}</strong>${v.organizer ? '<small>Im Datei-Organizer bestätigt</small>' : ''}${aendern(v)}${v.stelle ? `<small class="nachr-stelle">„${esc(v.stelle)}“</small>` : ''}</span></label>`).join('')}</div>
    <div class="reihe"><button class="knopf gruen" type="submit">Übernehmen</button><button class="knopf hell" type="button" data-a="zu">Abbrechen</button>${infoI('Früher hielt die App manchen Brief für eine Gehaltsabrechnung, nur weil das Wort darin vorkam, zum Beispiel Briefe der Bank zu einem Darlehen. Auf echten Abrechnungen nahm sie manchmal den Eintritt als Datum. Angehakt ist nur, was eindeutig ist. Was du im Datei-Organizer bestätigt hast, steht hier ohne Haken. Was du selbst geändert hast, bleibt. Die Dateien selbst bleiben, wo und wie sie sind.', 'erkennung')}</div></form>` : `<p class="leer" data-erk-leer>${r.geprueft ? 'Nichts zu berichtigen.' : 'Noch keine Unterlage mit gelesenem Text.'}</p>`}${letzt}${ohne}`, 'leser'); }
  catch (e) { if (da()) { zu(); toast(fehlerText(e)); } } }
Object.assign(A, {erkennung:() => fErkennung(), 'erkennung-weg':erkGesehen, 'erkennung-zurueck':async k => { if (k.disabled) return; k.disabled = true; const los = arbeitet('Speichert …'); try { const r = await T().erkennung.letztesZurueck(); zu(); toast(rueckWort(r)); await echtLaden(); } catch (x) { k.disabled = false; toast(fehlerText(x)); } finally { los(); } }});
document.addEventListener('submit', async ev => { const f = ev.target; if (f.dataset.form !== 'erkennung') return; ev.preventDefault(); const k = f.querySelector('button[type=submit]'); if (k.disabled) return;
  const wahl = [...f.querySelectorAll('input[name=v]:checked')].map(i => erk.liste[+i.value]).filter(Boolean); if (!wahl.length) { toast('Nichts angehakt.'); return; } k.disabled = true; const fertig = arbeitet('Speichert …');
  try { const r = await T().erkennung.uebernehmen(wahl); zu(); vbz.plaene = []; vbz.einzeln = false; vbz.fertig = {n:r.n, rueck:{felder:[], titel:[], abs:{}}, zurueck:() => T().erkennung.zurueck(r.rueck), wort:'berichtigt'}; await echtLaden(); vorbildZeigen(); if (r.n < wahl.length) toast(`${wahl.length - r.n} inzwischen anders – nicht geändert.`); }
  catch (e) { k.disabled = false; toast(fehlerText(e)); } finally { fertig(); } });
/* ---------- „Text lesen (n)“ (0.9.64): Text für Unterlagen, die schon in der Akte liegen ----------
   Läuft weiter, während man in der Akte arbeitet; die Leiste unten zeigt, wo es steht, und hält an. Die Datei selbst bleibt unverändert. */
const lesen = {laeuft:false, halt:null, text:'', fertig:''};
const lesbar = d => /^application\/pdf|^image\/(png|jpe?g|webp)/.test(d.mimeType || '') || /\.(pdf|png|jpe?g|webp)$/i.test(d.originalName || '');
function fTextLesen(ids){
  const l = ids.map(id => (echt.liste || []).find(d => d.id === id)).filter(d => d && lesbar(d)), ohne = l.filter(d => !(d.textAuszug || '').trim()).length, mit = l.length - ohne;
  if (!l.length) return toast('Lesen geht nur bei PDF und Foto.'); if (lesen.laeuft) return toast('Es wird gerade gelesen.');
  fenster(`${fk('Text lesen', l.length === 1 ? echtTitel(l[0]) : `${l.length} Unterlagen`)}<form class="felder" data-form="text-lesen" data-ids="${esc(l.map(d => d.id).join(' '))}">
   <label>Sprache <select class="feld" name="sprache">${Object.entries(T().leseSprachen).map(([k, w]) => `<option value="${k}">${esc(w)}</option>`).join('')}</select></label>
   ${mit ? `<label class="lesewahl"><input type="checkbox" class="haken" name="neu" ${ohne ? '' : 'checked'}> ${l.length === 1 ? 'Vorhandenen Text ersetzen' : `Vorhandenen Text ersetzen (${mit})`}</label>` : ''}
   <button class="knopf gruen voll" type="submit" data-lesen-los>Lesen</button></form>`);
}
A['text-lesen'] = e => { const ids = e.dataset.id ? [e.dataset.id] : wahlIds(); if (!ids.length) { toast('Erst Unterlagen anhaken.'); return; } fTextLesen(ids); };
A['lesen-halt'] = () => { if (lesen.halt) lesen.halt.abort(); lesen.text = 'Wird angehalten …'; leseLeiste(); };
A['lesen-weg'] = () => { lesen.fertig = ''; nachr.gelesen = []; leseLeiste(); };
function leseLeiste(){
  let l = $('leseleiste'); const t = lesen.laeuft ? lesen.text : lesen.fertig;
  if (!t) { if (l) l.remove(); return; }
  if (!l) { l = document.createElement('div'); l.id = 'leseleiste'; l.className = 'stapelleiste'; l.setAttribute('role', 'status'); l.innerHTML = '<span></span><button class="knopf hell klein"></button>'; document.body.appendChild(l); }
  l.firstChild.textContent = t; l.classList.toggle('fertig', !lesen.laeuft); { const n = lesen.laeuft ? 0 : new Set(nachr.gelesen.map(v => v.id)).size, b = l.querySelector('[data-a=betraege-gelesen]'); if (b) b.remove(); if (n) l.lastChild.insertAdjacentHTML('beforebegin', `<button class="knopf gruen klein" data-a="betraege-gelesen">${n === 1 ? 'Betrag prüfen' : `Beträge prüfen (${n})`}</button>`); } const k = l.lastChild, w = lesen.laeuft ? 'Anhalten' : 'Schließen'; if (k.textContent !== w) { k.textContent = w; k.dataset.a = lesen.laeuft ? 'lesen-halt' : 'lesen-weg'; }
}
document.addEventListener('submit', async ev => {
  const f = ev.target; if (f.dataset.form !== 'text-lesen') return; ev.preventDefault(); if (lesen.laeuft) return;
  const ids = f.dataset.ids.split(' '), sprache = f.sprache.value, neu = !!(f.neu && f.neu.checked); f.dataset.fertig = '1'; zu();
  lesen.laeuft = true; nachr.gelesen = []; lesen.halt = new AbortController(); lesen.fertig = ''; lesen.text = `Text lesen · 1 von ${ids.length}`; leseLeiste(); mainZeigen(); let r = null; const hg = hintergrund('lesen', 'Private Akte liest Text', () => A['lesen-halt']());
  try { r = await T().textNachlesen(ids, {sprache, neu, signal:lesen.halt.signal, schritt:s => { if (lesen.halt.signal.aborted) return; lesen.text = `Text lesen · ${s.nr} von ${s.von} · ${s.titel}${s.seiten > 1 && s.seite ? ` · Seite ${s.seite} von ${s.seiten}` : ''}`; leseLeiste(); hg.stand(`${s.nr} von ${s.von}`, s.nr - 1, s.von); }}); }
  catch { /* unten gemeldet */ } finally { hg.ende(); }
  const n = r ? r.gelesen.length + r.teilweise.length : 0; lesen.laeuft = false; lesen.halt = null;
  lesen.fertig = !r ? 'Das Lesen ging nicht. Bitte noch einmal versuchen.' : [`${r.angehalten ? 'Angehalten' : '✓ Fertig'} · Text bei ${n} von ${ids.length} gelesen`, r.gleich.length && `${r.gleich.length} ${r.gleich.length === 1 ? 'hatte' : 'hatten'} schon Text`, r.teilweise.length && `${r.teilweise.length} nur zum Teil`, r.ohne.length && `${r.ohne.length} ohne lesbaren Text`, r.fehler.length && `${r.fehler.length} nicht lesbar`].filter(Boolean).join(' · ');
  leseLeiste(); await echtLaden().catch(() => {}); if (s.ansicht === 'start') mainZeigen(); if (n) await betraegeNachLesen([...r.gelesen, ...r.teilweise]);
});
const wahlReihe = d => `<div class="ewahl-zeile"><input type="checkbox" class="haken" data-echt-wahl value="${esc(d.id)}" ${echt.wahl.has(d.id) ? 'checked' : ''} aria-label="${esc(echtTitel(d))} wählen">${echtReihe(d)}</div>`;
const wahlListe = () => s.ansicht === 'akten' && window.PAAkten ? PAAkten.liste() : echtSortiert((echt.liste || []).filter(echtImKnoten));
A['echt-wahl'] = () => { echt.wahl = echt.wahl ? null : new Set(); if (echt.wahl && klapp.eliste === 0) klapp.eliste = 1; mainZeigen(); };
A['echt-wahl-alle'] = () => { const l = wahlListe(), alle = l.length && l.every(d => echt.wahl.has(d.id)); echt.wahl = alle ? new Set() : new Set(l.map(d => d.id)); echt.zeig = Math.max(echt.zeig || ECHT_SEITE, alle ? 0 : l.length); mainZeigen(); };
A['echt-wahl-erste'] = e => { const k = +e.dataset.n; echt.wahl = new Set(wahlListe().slice(0, k).map(d => d.id)); echt.zeig = Math.max(echt.zeig || ECHT_SEITE, k); mainZeigen(); };
document.addEventListener('change', ev => { const h = ev.target.closest && ev.target.closest('[data-echt-wahl]'); if (!h || !echt.wahl) return; if (h.checked) echt.wahl.add(h.value); else echt.wahl.delete(h.value); mainZeigen(); });
const wahlIds = () => wahlListe().map(d => d.id).filter(id => echt.wahl && echt.wahl.has(id));
/* Vorschau-Fenster (Neu einordnen und Angaben ändern): je Unterlage und Feld ein Haken, Marke „Vorbild“, Übernehmen, danach Rückgängig. */
const vorschau = {liste:[], vonHand:false, titel:''};
function fVorschau(titel, liste, vonHand){
  vorschau.liste = liste; vorschau.vonHand = vonHand; vorschau.titel = titel; const V = T().vorbild, sch = titel === SCHEMA_FENSTER;
  const zeilen = liste.map((v, i) => `<label class="ordzeile" data-vorschau-zeile><input type="checkbox" class="haken" name="v" value="${i}" ${v.vorausgewaehlt ? 'checked' : ''}><span class="mitte">${sch ? `<small>${esc(v.alt)} →</small><strong class="ganz">${esc(v.neu)}</strong><small>` : `<strong>${esc(v.titel)}</strong><small>${esc(V.feldWort(v.feld))}: ${esc(vbzWert(v.feld, v.alt) || '–')} → ${esc(vbzWert(v.feld, v.neu))}`}${/^Vorbild|wie bestätigt|gleiche/i.test(v.grund || '') ? ' <span class="marke" data-vorschau-vorbild>Vorbild</span>' : ''}<span class="grau">${sch ? '' : ' · '}${esc(sch && v.vorausgewaehlt ? '' : v.grund || '')}</span></small></span></label>`).join('');
  fenster(`${fk(titel, liste.length ? `${liste.length} Vorschläge` : '')}${liste.length ? `<form data-form="vorschau"><div class="liste ordliste"><label class="ordzeile"><input type="checkbox" class="haken" data-vorschau-alle ${liste.every(v => v.vorausgewaehlt) ? 'checked' : ''}><span class="mitte"><strong>Alle</strong></span></label>${zeilen}</div>
    <div class="reihe"><button class="knopf gruen" type="submit" data-vorschau-ok>Übernehmen</button><button class="knopf hell" type="button" data-a="zu">Abbrechen</button></div></form>` : '<p class="leer" data-vorschau-leer>Keine Vorschläge – die Unterlagen stehen schon so, oder es fehlt gelesener Text.</p>'}`, 'leser');
}
document.addEventListener('change', ev => { const a = ev.target.closest && ev.target.closest('[data-vorschau-alle]'); if (!a) return; a.closest('form').querySelectorAll('input[name=v]').forEach(i => { i.checked = a.checked; }); });
document.addEventListener('submit', async ev => {
  const f = ev.target; if (f.dataset.form !== 'vorschau') return; ev.preventDefault();
  const k = f.querySelector('button[type=submit]'); if (k.disabled) return; k.disabled = true;
  const wahl = [...f.querySelectorAll('input[name=v]:checked')].map(i => vorschau.liste[+i.value]).filter(Boolean), sch = vorschau.titel === SCHEMA_FENSTER;
  try {
    if (!wahl.length) { toast('Nichts angehakt.'); return; }
    const r = await T().vorbild.uebernehmen(wahl, vorschau.vonHand, sch ? 'An das Schema angepasst' : undefined);
    zu(); vbz.plaene = []; vbz.einzeln = false; vbz.fertig = {n:r.n, rueck:r.rueck, wort:sch ? 'angepasst' : vorschau.vonHand ? 'geändert' : 'neu eingeordnet'};
    echt.wahl = null; await echtLaden(); vorbildZeigen();
  } catch (e) { toast(e && e.message ? e.message : 'Das ging nicht.'); }
  finally { k.disabled = false; }
});
A['echt-neu-einordnen'] = async () => { const ids = wahlIds(); if (!ids.length) { toast('Erst Unterlagen anhaken.'); return; }
  try { fVorschau('Neu einordnen', await T().vorbild.neuEinordnen(ids), false); } catch (e) { toast(e && e.message ? e.message : 'Das ging nicht.'); } };
A['echt-angaben'] = () => { const ids = wahlIds(); if (!ids.length) { toast('Erst Unterlagen anhaken.'); return; } const ak = AK();
  fenster(`${fk('Angaben ändern', `${ids.length} gewählt`)}<form class="felder" data-form="echt-angaben"><label>Absender <input class="feld" name="absender" maxlength="120" autocomplete="off" placeholder="unverändert"></label>
   <label>Person <select class="feld" name="person"><option value="">unverändert</option>${ak.personen.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label>
   <label>Bereich <input class="feld" name="bereich" list="ea-bereiche" maxlength="60" autocomplete="off" placeholder="unverändert"></label><datalist id="ea-bereiche">${echtBereiche().map(b => `<option value="${esc(b)}">`).join('')}</datalist>
   <label>Art <input class="feld" name="art" maxlength="80" autocomplete="off" placeholder="unverändert"></label>
   <label>Titel wie bei der ersten <input class="feld" name="titel" maxlength="200" autocomplete="off" placeholder="unverändert"></label>
   <button class="knopf gruen voll" type="submit">Vorschau (${ids.length})</button></form>`); };
document.addEventListener('submit', async ev => {
  const f = ev.target; if (f.dataset.form !== 'echt-angaben') return; ev.preventDefault();
  const a = {absender:f.absender.value.trim(), person:f.person.value, bereich:f.bereich.value.trim() ? echtBereich(f.bereich.value) : '', art:f.art.value.trim(), titel:f.titel.value.trim()};
  if (!Object.values(a).some(Boolean)) { toast('Nichts eingetragen.'); return; }
  try { fVorschau('Angaben ändern', await T().vorbild.angaben(wahlIds(), a), true); } catch (e) { toast(e && e.message ? e.message : 'Das ging nicht.'); }
});
function fEchtNeu(datei){
  echt.datei = datei;
  const zuGross = datei.size > T().hoechstBytes;
  fenster(`${fk('In die Akte legen', esc(datei.name) + ' · ' + echtGroesse(datei.size))}
   ${zuGross ? `<p class="leer">Die Datei ist größer als ${echtGroesse(T().hoechstBytes)}. So große Dateien nimmt der Tresor nicht.</p>` : `<form class="felder" data-form="echt">
    <label>Was ist es? <input class="feld" name="titel" value="${esc(datei.name.replace(/\.[^.]+$/, ''))}" required maxlength="200"></label>
    <label>Bereich – auswählen oder einen eigenen eintippen <input class="feld" name="bereich" list="echt-bereiche" required maxlength="60" autocomplete="off" placeholder="zum Beispiel: Haus &amp; Wohnung"></label>
    <datalist id="echt-bereiche">${echtBereiche().map(b => `<option value="${esc(b)}">`).join('')}</datalist>
    <label>Datum der Unterlage <input class="feld" type="date" name="datum"></label>
    ${zuordnenFelder()}
    <button class="knopf gruen voll" type="submit">In die Akte legen ${ic('pfeil')}</button>
   </form>
   `}`);
}
function fEcht(id, seite){
  const d = (echt.liste || []).find(x => x.id === id); if (!d) return;
  const ab = seite ? ` data-seite="${esc(seite)}"` : '';
  fenster(`${fk(esc(echtTitel(d)), esc(d.category))}
   <dl class="angaben"><dt>Datei</dt><dd>${esc(d.originalName)} · ${echtGroesse(d.sizeBytes)}</dd>${d.documentDate ? `<dt>Datum</dt><dd>${echtDatum(d.documentDate)}</dd>` : ''}<dt>Abgelegt</dt><dd>${echtDatum(d.addedAt)}</dd><dt>Liegt</dt><dd>in der Akte auf diesem Gerät</dd>
    <dt>Betrifft</dt><dd>${esc(echtPersonen(d).join(', ') || 'alle')}</dd><dt>Eigene Mappen</dt><dd>${esc(echtBezug(d).akten.map(a => (akteVon(a) || {}).titel).filter(Boolean).join(', ') || '–')}</dd>${echtAbsender(d) ? `<dt>Absender</dt><dd>${esc(echtAbsender(d))}</dd>` : ''}</dl>
   <div class="reihe"><button class="knopf hell" data-a="echt-zuordnen" data-id="${esc(d.id)}">${ic('akten')} Einordnen</button><button class="knopf hell" data-a="echt-termin" data-id="${esc(d.id)}">${ic('kalender')} Termin dazu</button></div>
   ${/\.pdf$/i.test(d.originalName) ? `<button class="knopf voll" data-a="leser" data-id="${esc(d.id)}"${ab}>${seite ? 'Lesen ab Seite ' + esc(seite) : 'Lesen, suchen, markieren'}</button><div class="reihe"><button class="knopf hell" data-a="echt-oeffnen" data-id="${esc(d.id)}">Im Browser öffnen</button></div>` : `<button class="knopf voll" data-a="echt-oeffnen" data-id="${esc(d.id)}">Öffnen</button>`}
   ${/\.(pdf|png|jpe?g|webp)$/i.test(d.originalName) ? `<div class="reihe"><button class="knopf hell" data-a="echt-wfpdf" data-id="${esc(d.id)}">${ic('pdf')} Mit Workflow PDF bearbeiten</button></div>` : ''}
   <div class="reihe"><button class="knopf hell" data-a="echt-raus" data-id="${esc(d.id)}">Aus der Akte nehmen</button></div>`);
}
/* Einordnen (0.7.0): wen es betrifft, in welche Akten, Absender – beim Ablegen und an jeder Unterlage. Neue Person oder Akte entsteht
   mit dem Speichern (die Akte gehört dann der ersten gewählten Person, sonst allen). Leer lassen geht. */
/* Klaus 01.12. (Bild: „Familie der“, „Versicherung/Rechtsanwalt“ als Personen): die Person aus der Notiz des Organizers steht nur als
   grauer Vorschlag im Feld „weitere Person“; vorher war sie eingetragen und jedes „Speichern“ legte daraus still eine Person an. */
function zuordnenFelder(d = null){
  const ak = AK(), b = d ? echtBezug(d) : {akten:[], personen:[]}, abs = d ? echtAbsender(d) : '';
  const notizP = d && !b.personen.length ? echtPersonen(d)[0] : '', vor = id => b.personen.includes(id) || (notizP && gleichName(notizP, personName(id)));
  const haken = (name, id, t, an, ist = an) => `<label class="wahlchip"><input type="checkbox" name="${name}" value="${esc(id)}" ${an ? 'checked' : ''}${an && !ist ? ' data-vor="1"' : ''}> ${esc(t)}</label>`; /* data-vor: nur vorgeschlagen (Notiz), noch nicht verknüpft */
  return `<fieldset class="zuordnen"><legend>Wen betrifft es?</legend><div class="chips">${ak.personen.map(p => haken('zp', p.id, p.name, vor(p.id), b.personen.includes(p.id))).join('')}<input class="feld schmal" name="zp_neu" placeholder="${notizP && !ak.personen.some(p => gleichName(p.name, notizP)) ? esc('Vorschlag: ' + notizP) : ak.personen.length ? 'weitere Person' : 'Name, leer = alle'}" maxlength="120" autocomplete="off"></div></fieldset>
   <fieldset class="zuordnen"><legend>Eigene Mappen</legend><div class="chips">${ak.akten.map(a => haken('za', a.id, a.titel + (a.person ? ' · ' + personName(a.person) : ''), b.akten.includes(a.id))).join('')}<input class="feld schmal" name="za_neu" placeholder="neue Mappe, darf leer bleiben" maxlength="120" autocomplete="off"></div></fieldset>
   <label>Absender <input class="feld" name="zabs" list="za-absender" value="${esc(abs)}" maxlength="120" autocomplete="off" placeholder="darf leer bleiben"></label><datalist id="za-absender">${ak.absender.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`;
}
/* Beträge im Stift (0.9.71): je Betrag Rolle und Zahl, der Punkt links sagt, welcher der Hauptbetrag ist; daneben der erkannte Text, ein Tipp auf einen Betrag darin
   setzt ihn ins gewählte Feld. Das verborgene Feld „zb“ trägt den ganzen Stand – so überstehen auch dazugelegte Zeilen ein Neuzeichnen und das Weglegen der App. */
const zbStand = l => JSON.stringify(l.map(b => ({r:b.rolle, t:T().betraege.zahl(b.cent), h:!!b.haupt})));
const zbReihe = (x, i) => `<div class="zb-reihe" data-zb-reihe${x.fremd ? ' data-fremd' : ''}><label class="zb-haupt" data-tipp="Hauptbetrag"><input type="radio" name="zb_h" value="${i}" ${x.h ? 'checked' : ''} aria-label="Das ist der Hauptbetrag"></label>
   <select class="feld" name="zb_r" aria-label="Wofür">${T().betraege.rollen.map(([k, w]) => `<option value="${esc(k)}" ${k === x.r ? 'selected' : ''}>${esc(w)}</option>`).join('')}${T().betraege.rollen.some(([k]) => k === x.r) ? '' : `<option value="${esc(x.r)}" selected>${esc(x.r)}</option>`}</select>
   <span class="zb-zahl"><input class="feld" name="zb_t" inputmode="decimal" value="${esc(x.t)}" maxlength="20" autocomplete="off" placeholder="0,00" aria-label="Betrag in Euro">€</span>
   <button class="rund klein geist" type="button" data-a="zb-weg" aria-label="Betrag entfernen" data-tipp="Betrag entfernen">${ic('muell')}</button></div>`;
const zbText = t => { let aus = '', i = 0; for (const f of T().betraege.funde(t)) { if (f.index < i) continue; aus += esc(t.slice(i, f.index)) + `<button type="button" class="zb-tipp" data-a="zb-tipp" data-cent="${f.cent}">${esc(t.slice(f.index, f.ende))}</button>`; i = f.ende; } return aus + esc(t.slice(i)); };
function betragFelder(d){
  const B = T() && T().betraege; if (!B || !B.rollen) return ''; const stand = zbStand(B.von(d)), t = d.textAuszug ? T().lesbarerText(d.originalName || '', d.textAuszug).replace(/\r/g, '') : '', l = JSON.parse(stand), an = new Set(B.von(d).map(b => String(b.cent))), im = new Set(B.funde(t).map(f => f.cent)); if (im.size) l.forEach(x => { x.fremd = !im.has(B.cent(x.t)); });
  return `<fieldset class="zuordnen zbetraege" data-zb><legend>Beträge</legend><input type="text" name="zb" value="${esc(stand)}" hidden><div class="zb-spalten"><div><div class="zb-reihen">${l.map(zbReihe).join('')}</div><button class="knopf hell klein" type="button" data-a="zb-dazu">${ic('plus')} Betrag</button></div>
   ${t ? `<details class="etext" ${innerWidth >= 900 ? 'open' : ''}><summary>Erkannter Text</summary><div class="zb-lesen">${zbText(t).replace(/data-cent="(\d+)"/g, (m, c) => an.has(c) ? m + ' data-an="1"' : m)}</div></details>` : ''}</div></fieldset>`;
}
const zbLage = f => [...f.querySelectorAll('[data-zb-reihe]')].map(z => ({r:z.querySelector('[name=zb_r]').value, t:z.querySelector('[name=zb_t]').value, h:z.querySelector('[name=zb_h]').checked}));
function zbMerken(f){ const l = zbLage(f), an = new Set(l.map(x => String(T().betraege.cent(x.t)))); f.zb.value = JSON.stringify(l); f.querySelectorAll('.zb-tipp').forEach(b => { if (an.has(b.dataset.cent)) b.dataset.an = '1'; else delete b.dataset.an; });
  const im = new Set([...f.querySelectorAll('.zb-tipp')].map(b => b.dataset.cent)); f.querySelectorAll('[data-zb-reihe]').forEach((z, i) => { const c = T().betraege.cent(l[i].t); z.toggleAttribute('data-fremd', !!im.size && !!c && !im.has(String(c))); }); /* steht so nicht im Text: gelb */
  const dazu = f.querySelector('[data-a=zb-dazu]'); if (dazu) dazu.hidden = l.length >= 12; }
function zbAufbauen(f, l){ if (!l) { try { l = JSON.parse(f.zb.value); } catch { return; } } if (l.length && !l.some(x => x.h)) l[0].h = true; f.querySelector('.zb-reihen').innerHTML = l.map(zbReihe).join(''); zbMerken(f); }
const zbWaehlen = z => { z.parentElement.querySelectorAll('[data-zb-an]').forEach(x => x.removeAttribute('data-zb-an')); z.setAttribute('data-zb-an', ''); };
document.addEventListener('focusin', ev => { const z = ev.target.closest && ev.target.closest('[data-zb-reihe]'); if (z) zbWaehlen(z); });
for (const was of ['input', 'change']) document.addEventListener(was, ev => { const f = ev.target.closest && ev.target.closest('[data-zb]') && ev.target.form; if (f && ev.target.name !== 'zb') zbMerken(f); });
A['zb-dazu'] = e => { const f = e.closest('form'), l = zbLage(f); l.push({r:l.length ? 'sonstiges' : 'betrag', t:'', h:!l.length}); zbAufbauen(f, l); const z = [...f.querySelectorAll('[data-zb-reihe]')].pop(); zbWaehlen(z); z.querySelector('[name=zb_t]').focus({preventScroll:true}); };
A['zb-weg'] = e => { const f = e.closest('form'), i = [...f.querySelectorAll('[data-zb-reihe]')].indexOf(e.closest('[data-zb-reihe]')); zbAufbauen(f, zbLage(f).filter((_, j) => j !== i)); };
A['zb-tipp'] = e => { const f = e.closest('form'); if (!f.querySelector('[data-zb-reihe]')) zbAufbauen(f, [{r:'betrag', t:'', h:true}]); const z = f.querySelector('[data-zb-an]') || f.querySelector('[name=zb_h]:checked')?.closest('[data-zb-reihe]') || f.querySelector('[data-zb-reihe]');
  zbWaehlen(z); z.querySelector('[name=zb_t]').value = T().betraege.zahl(+e.dataset.cent); zbMerken(f); };
/* null = nichts geändert. Nur was sich ändert, gilt als von Hand (quelle „du“). */
function zbLesen(f, d){
  if (!f.zb || f.zb.value === f.zb.defaultValue) return null; const B = T().betraege, alt = B.von(d), l = [];
  for (const x of zbLage(f)) { if (!x.t.trim()) continue; const cent = B.cent(x.t); if (!cent) throw new Error(`„${x.t.trim()}“ ist kein Betrag. So geht es: 1.624,38`);
    const war = alt.find(b => b.rolle === x.r && b.cent === cent && !!b.haupt === x.h); l.push(war || {rolle:x.r, cent, quelle:'du', sicher:true, ...(x.h ? {haupt:true} : {})}); }
  return l;
}
/* Eine neue Person nur, wenn es sie noch nicht gibt (0.9.69): passt der Name zu genau einer („Max Mustermann“ / „Max Peter Mustermann“), ist sie es; ist es nicht eindeutig, wird gefragt. null = neu anlegen. */
async function personKlaeren(name, f){
  const g = await T().akten.personGleich(name); if (g.art === 'neu') return null;
  if (g.art === 'gleich') { const n = personName(g.id); if (!gleichName(n, name)) toast(`„${name}“ ist „${n}“, die es schon gibt.`); return g.id; }
  return new Promise(ok => { const b = document.createElement('div'); b.className = 'frage-box'; b.dataset.personFrage = '1'; b.setAttribute('role', 'alertdialog');
    b.innerHTML = `<p>Ist „${esc(name)}“ eine dieser Personen?</p><div class="reihe">${g.ids.map(id => `<button type="button" class="knopf hell" data-p="${esc(id)}">${esc(personName(id))}</button>`).join('')}<button type="button" class="knopf hell" data-p="">Neue Person</button></div>`;
    f.appendChild(b); b.scrollIntoView({block:'nearest'}); document.documentElement.classList.add('pa-fragt');
    b.addEventListener('click', ev => { const k = ev.target.closest('[data-p]'); if (!k) return; ev.stopPropagation(); b.remove(); document.documentElement.classList.remove('pa-fragt'); ok(k.dataset.p || null); }); });
}
async function zuordnenLesen(f){
  const ak = AK(), personen = [...f.querySelectorAll('input[name=zp]:checked')].map(i => i.value), akten = [...f.querySelectorAll('input[name=za]:checked')].map(i => i.value);
  const pNeu = (f.zp_neu && f.zp_neu.value || '').replace(/\s+/g, ' ').trim(), aNeu = (f.za_neu && f.za_neu.value || '').replace(/\s+/g, ' ').trim();
  if (pNeu) personen.push(await personKlaeren(pNeu, f) || await T().akten.personAnlegen(pNeu));
  if (aNeu) { const da = ak.akten.find(a => gleichName(a.titel, aNeu)); akten.push(da ? da.id : await T().akten.akteAnlegen(aNeu, personen[0] || null)); }
  const abs = f.zabs ? f.zabs.value : '';
  return {akten:[...new Set(akten)], personen:[...new Set(personen)], absender:abs.replace(/\s+/g, ' ').trim() || null};
}
async function zuordnenSpeichern(f, docId){ const soll = await zuordnenLesen(f); await T().akten.zuordnenAendern(docId, {aktenDazu:soll.akten, personenDazu:soll.personen, absenderWennLeer:soll.absender}); }
/* Schreiben je Angabe (0.9.58, Muster Workflow PDF Pro: Schutz vor Verlust): das Formular merkt sich in den Vorgaben seiner Felder (defaultValue,
   defaultChecked), was beim Öffnen dastand. Geschrieben wird nur, was davon abweicht – sonst drehte „Übernehmen“ zurück, was inzwischen ein anderer
   Weg gesetzt hat (Vorbild-Abgleich, KI, Organizer, Kalender, zweites Fenster). */
const eins = t => String(t || '').replace(/\s+/g, ' ').trim();
const feldNeu = e => !!e && eins(e.value) !== eins(e.defaultValue);
function zuordnenDiff(f, soll){
  const alt = n => [...f.querySelectorAll(`input[name=${n}]`)].filter(i => i.defaultChecked && !i.dataset.vor).map(i => i.value), ap = alt('zp'), aa = alt('za');
  return {aktenDazu:soll.akten.filter(x => !aa.includes(x)), aktenWeg:aa.filter(x => !soll.akten.includes(x)), personenDazu:soll.personen.filter(x => !ap.includes(x)), personenWeg:ap.filter(x => !soll.personen.includes(x)),
    ...(feldNeu(f.zabs) ? {absender:soll.absender} : {absenderWennLeer:soll.absender})};
}
/* Stift an einer Unterlage (2.28.131, FA #444): Titel, Bereich, Art, Absender, Person. Was sich ändert, gilt als von Hand (Protokoll des Klons);
   danach fragt die Akte EINMAL je geändertem Feld, ob Unterlagen mit derselben starken Kennung mitgehen sollen (Vorbild-Abgleich des Kerns),
   und nach einem neuen Titel, ob dieselbe Gruppe so benannt werden soll (Titelmuster). Nie still. */
async function stiftSpeichern(f){
  const id = f.dataset.id, d = (echt.liste || []).find(x => x.id === id);
  if (!d || !T().vorbild) { await zuordnenSpeichern(f, id); return; }
  const betr = zbLesen(f, d), tag = f.datum && f.datum.value !== f.datum.defaultValue ? f.datum.value || null : undefined; /* zuerst: ein unlesbarer Betrag hält alles an */
  const V = T().vorbild, soll = await zuordnenLesen(f), hand = [];
  const titelNeu = feldNeu(f.titel) ? eins(f.titel.value) : '', titelAlt = echtTitel(d), diff = zuordnenDiff(f, soll);
  const absNeu = diff.absender || '', artNeu = feldNeu(f.art) ? eins(f.art.value) : '', bNeu = feldNeu(f.bereich) ? echtBereich(f.bereich.value) : '';
  if (absNeu) hand.push({id, feld:'absender', wert:absNeu});
  if (artNeu) hand.push({id, feld:'art', wert:artNeu});
  if (diff.personenDazu.length && soll.personen.length === 1) hand.push({id, feld:'person', wert:soll.personen[0]});
  if (betr || tag !== undefined) { const r = await T().betraege.setzen([{id, ...(betr ? {betraege:betr} : {}), ...(tag !== undefined ? {datum:tag} : {})}]); if (r.steuer) toast('Auch in der Steuermappe berichtigt.'); }
  if (hand.length) await V.setzen(hand, undefined, {personDazu:true}); // die anderen Personen regelt zuordnenDiff
  if (bNeu) { await T().bereichSetzen(id, bNeu); hand.push({id, feld:'bereich', wert:bNeu}); }
  await T().akten.zuordnenAendern(id, diff);
  if (titelNeu) await V.titelSetzen([{id, titel:titelNeu}], 'Von Hand geändert');
  /* Die Suche nach ähnlichen Unterlagen läuft erst, wenn die Änderung zu sehen ist (0.9.69). */
  return async () => { const plaene = [];
  for (const h of hand) { const p = await V.plan(h); if (p) plaene.push({plan:p, von:titelNeu || titelAlt}); }
  if (titelNeu) { const tp = await V.titelPlan(id, titelNeu); if (tp) plaene.push({plan:tp, von:titelNeu}); }
  vbz.plaene = plaene; vbz.fertig = null; vbz.einzeln = false; vorbildZeigen(); if (!plaene.length) toast('Eingeordnet.'); /* sonst ist die Vorbild-Zeile die Antwort */ };
}
function fZuordnen(id){
  const d = (echt.liste || []).find(x => x.id === id); if (!d) return;
  fenster(`${fk('Einordnen', esc(echtTitel(d)))}${echtStift(d)}`, 'leser');
}
function fPersonNeu(){ fenster(`${fk('Person anlegen')}<form class="felder" data-form="person-neu"><label>Name <input class="feld" name="name" required maxlength="120" autocomplete="off"></label><label>Rolle <input class="feld" name="rolle" maxlength="80" placeholder="z. B. ich, Partnerin, Kind" autocomplete="off"></label><button class="knopf gruen voll" type="submit">Anlegen</button></form>`); }
function fAkteNeu(){
  const ak = AK();
  fenster(`${fk('Neue Mappe')}<form class="felder" data-form="akte-neu"><label>Name der Mappe <input class="feld" name="titel" required maxlength="120" placeholder="z. B. Auto, Nebenkosten 2025" autocomplete="off"></label>
   <label>Wem gehört sie? <select class="feld" name="person"><option value="">allen</option>${ak.personen.map(p => `<option value="${esc(p.id)}" ${s.person === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label><button class="knopf gruen voll" type="submit">Anlegen</button></form>`);
}
function fAkteFuellen(id){
  const a = akteVon(id); if (!a) return; const l = echtSortiert(echt.liste || []);
  fenster(`${fk('Unterlagen hineinlegen', esc(a.titel))}<form data-form="akte-fuellen" data-id="${esc(id)}"><div class="liste ordliste">${l.map(d => `<label class="ordzeile"><input type="checkbox" class="haken" name="d" value="${esc(d.id)}" ${echtBezug(d).akten.includes(id) ? 'checked' : ''}><span class="mitte"><strong>${esc(echtTitel(d))}</strong><small>${esc(d.category)}${d.documentDate ? ' · ' + echtDatum(d.documentDate) : ''}</small></span></label>`).join('') || '<p class="leer">Noch nichts in der Akte.</p>'}</div>
   <div class="reihe"><button class="knopf gruen" type="submit">Speichern</button><button class="knopf hell" type="button" data-a="zu">Abbrechen</button></div></form>`, 'leser');
}
/* Person/Akte ändern (Gesamtplan 2.4, Klaus 01.12.): Name (bei der Person die Rolle, bei der Akte wem sie gehört) und Entfernen.
   Entfernen nimmt nur den Eintrag heraus; die Unterlagen bleiben, die Akten einer Person gehören danach allen. */
function fAkteStift(id){
  const ak = AK(), p = ak.personen.find(x => x.id === id), a = p ? null : akteVon(id); if (!p && !a) return;
  const weg = p ? `Person „${p.name}“ entfernen` : `Mappe „${a.titel}“ entfernen`;
  fenster(`${fk(p ? 'Person ändern' : 'Mappe ändern')}<form class="felder" data-form="akte-stift" data-id="${esc(id)}"><label>Name <input class="feld" name="name" required maxlength="120" value="${esc(p ? p.name : a.titel)}" autocomplete="off"></label>
   ${p ? `<label>Rolle <input class="feld" name="rolle" maxlength="80" value="${esc(p.rolle || '')}" placeholder="z. B. ich, Partnerin, Kind" autocomplete="off"></label>`
       : `<label>Wem gehört sie? <select class="feld" name="person"><option value="">allen</option>${ak.personen.map(x => `<option value="${esc(x.id)}" ${a.person === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`}
   <button class="knopf gruen voll" type="submit">Speichern</button>
   ${p && ak.personen.length > 1 ? `<div class="reihe"><select class="feld" name="mit" style="flex:1"><option value="">Dieselbe Person wie …</option>${ak.personen.filter(x => x.id !== id).map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select><button class="knopf hell" type="button" data-a="person-zusammen" data-id="${esc(id)}">Zusammenlegen</button></div>` : ''}
   <button class="knopf hell voll rot-text" type="button" data-a="akte-entfernen" data-id="${esc(id)}">${ic('muell')} ${esc(weg)}</button></form>`);
}
/* Termin zu einer echten Unterlage (0.7.0): Frist oder Aufgabe im Kalender der Familienakte, mit Bezug auf die Unterlage. */
/* Der Titel ist oft der Name des Briefs: vorher sagen, dass er auch im Kalender des Geräts steht, und einen Weg daran vorbei geben (Sätze wie „+ Termin“ im Kalender) */
const terminZiel = (ziel, privat) => privat ? 'Privat: bleibt in der App' : ziel ? `Geht auch in: ${ziel}` : 'Nur in der App (kein Kalender verbunden)';
document.addEventListener('change', ev => { const f = ev.target.closest?.('[data-form=termin-echt]'); if (f && ev.target.name === 'privat') f.querySelector('[data-termin-ziel]').textContent = terminZiel(T().kalender.ziel(), ev.target.checked); });
function fTermin(id){
  const d = (echt.liste || []).find(x => x.id === id); if (!d) return; const ziel = T().kalender.ziel();
  fenster(`${fk('Termin dazu', esc(echtTitel(d)))}<form class="felder" data-form="termin-echt" data-id="${esc(d.id)}"><label>Was? <input class="feld" name="titel" required maxlength="200" value="${esc(echtTitel(d))}"></label>
   <div class="reihe"><label style="flex:1">Tag <input class="feld" type="date" name="tag" required value="${tagHeute()}"></label><label style="flex:1">Uhrzeit <input class="feld" type="time" name="zeit"></label></div>
   <label>Art <select class="feld" name="art"><option value="deadline">Frist</option><option value="task">Aufgabe</option></select></label><div class="br-kopf termin-ziel">${ziel ? `<label class="br-an"><input type="checkbox" class="haken" name="privat"> Privat</label>` : ''}<p class="br-satz" role="status" data-termin-ziel>${esc(terminZiel(ziel, false))}</p></div><button class="knopf gruen voll" type="submit">In den Kalender</button></form>`);
}
document.addEventListener('submit', async ev => {
  const f = ev.target, art = f.dataset.form; if (!['zuordnen', 'person-neu', 'akte-neu', 'akte-fuellen', 'termin-echt', 'akte-stift'].includes(art)) return; ev.preventDefault();
  const knopf = f.querySelector('button[type=submit]'); if (knopf.disabled) return; knopf.disabled = true;
  const fertig = arbeitet('Speichert …'); let danach = null;
  try {
    if (art === 'zuordnen') { danach = await stiftSpeichern(f); f.dataset.fertig = '1'; angefangenWeg(); if (echt.stift === f.dataset.id) { echt.stift = null; echt.sb = f.dataset.id; } if (!danach) toast('Eingeordnet.'); }
    if (art === 'person-neu') { const da = await personKlaeren(f.name.value.trim(), f); s.person = da || await T().akten.personAnlegen(f.name.value.trim(), f.rolle.value.trim()); if (!da) toast('Person angelegt.'); }
    if (art === 'akte-stift') { const id = f.dataset.id;
      if (f.rolle) { if (feldNeu(f.name) || feldNeu(f.rolle)) await T().akten.umbenennen(id, f.name.value.trim(), feldNeu(f.rolle) ? f.rolle.value.trim() : undefined); }
      else { if (feldNeu(f.name)) await T().akten.umbenennen(id, f.name.value.trim()); if (![...f.person.options].find(o => o.selected)?.defaultSelected && !(f.person.value === '' && ![...f.person.options].some(o => o.defaultSelected))) await T().akten.akteGehoert(id, f.person.value || null); s.bereich = (f.person.value ? 'p:' + f.person.value : 'g') + '|a:' + id; }
      toast('Gespeichert.'); }
    if (art === 'akte-neu') { await T().akten.akteAnlegen(f.titel.value.trim(), f.person.value || null); toast('Mappe angelegt.'); }
    if (art === 'akte-fuellen') { const haken = [...f.querySelectorAll('input[name=d]')], an = new Set(haken.filter(i => i.checked).map(i => i.value)), war = new Set(haken.filter(i => i.defaultChecked).map(i => i.value)); let n = 0;
      for (const d of echt.liste || []) { if (war.has(d.id) === an.has(d.id)) continue;
        await T().akten.zuordnenAendern(d.id, an.has(d.id) ? {aktenDazu:[f.dataset.id]} : {aktenWeg:[f.dataset.id]}); n++; }
      toast(n ? `${n} ${n === 1 ? 'Unterlage' : 'Unterlagen'} geändert.` : 'Nichts geändert.'); }
    if (art === 'termin-echt') { await T().kalender.anlegen({titel:f.titel.value.trim(), tag:f.tag.value, zeit:f.zeit.value || null, art:f.art.value, docId:f.dataset.id, privat:!!f.privat?.checked}); toast('Im Kalender eingetragen.'); }
    zu(); await echtLaden(); if (danach) await danach();
  } catch (err) { knopf.disabled = false; toast(fehlerText(err)); } finally { fertig(); }
});
A['treffer-mehr'] = trefferMehr;
const tsSetzen = (x, fokus) => { s.tsort = { ...tSort(), ...x, frage:s.frage }; bed.wartet = 0; const o = $('trefferort'); if (!o) return; o.innerHTML = treffer(); const k = o.querySelector(fokus); if (k) k.focus({preventScroll:true}); };
A['tsort'] = () => tsSetzen({ auf:!tSort().auf }, '[data-a=tsort]');
A['tsort-nach'] = e => { const n = e.dataset.n, x = tSort(); tsSetzen({ nach:n, ab:!!n && x.nach === n ? !x.ab : false }, n ? `[data-a=tsort-nach][data-n=${n}]` : '[data-a=tsort]'); };
Object.assign(A, {
 'echt-zuordnen': e => fZuordnen(e.dataset.id), 'echt-termin': e => fTermin(e.dataset.id),
 'person-reiter': e => { s.person = e.dataset.id || null; mainZeigen(); }, 'person-neu': () => fPersonNeu(), 'akte-neu': () => fAkteNeu(), 'akte-stift': e => fAkteStift(e.dataset.id),
 'person-zusammen': async e => { const id = e.dataset.id, ak = AK(), mit = e.closest('form').mit.value, von = ak.personen.find(x => x.id === id), nach = ak.personen.find(x => x.id === mit);
   if (!von || !nach) { toast('Bitte erst wählen, mit wem.'); return; }
   if (!confirm(`„${von.name}“ und „${nach.name}“ sind dieselbe Person? Alles von „${von.name}“ geht zu „${nach.name}“.`)) return;
   e.disabled = true; try { await T().akten.zusammenlegen(id, mit); s.bereich = 'p:' + mit; zu(); await echtLaden(); toast(`Zusammengelegt: jetzt alles bei „${nach.name}“.`); } catch (err) { e.disabled = false; toast(fehlerText(err)); } },
 'akte-entfernen': async e => { const id = e.dataset.id, ak = AK(), p = ak.personen.find(x => x.id === id), a = p ? null : akteVon(id); if (!p && !a) return;
   if (!confirm(p ? `„${p.name}“ herausnehmen? Die Unterlagen bleiben, die eigenen Mappen gehören danach allen.` : `Mappe „${a.titel}“ herausnehmen? Die Unterlagen bleiben.`)) return;
   e.disabled = true; try { await T().akten.entfernen(id); s.bereich = null; zu(); await echtLaden(); toast(p ? 'Person entfernt. Die Unterlagen bleiben.' : 'Mappe entfernt. Die Unterlagen bleiben.'); } catch (err) { e.disabled = false; toast(fehlerText(err)); } },
 'akte-auf': e => { s.ansicht = 'akten'; const k = e.dataset.id || null; s.bereich = s.bereich === k && k && !k.includes('|') ? null : k; echt.zeig = ECHT_SEITE; zeigen(); },
 'beispiel-an': async e => { e.disabled = true; try { const r = await T().akten.beispielAnlegen(); await echtLaden(); toast(`Beispielfamilie angelegt: ${r.personen} erfundene Personen, ${r.unterlagen} Unterlagen zugeordnet.`); } catch (err) { toast(fehlerText(err)); } },
 'beispiel-weg': async e => { if (!confirm('Die erfundene Beispielfamilie und ihre Mappen herausnehmen? Die Unterlagen bleiben.')) return; e.disabled = true; try { await T().akten.beispielEntfernen(); s.bereich = null; await echtLaden(); toast('Beispielfamilie entfernt. Die Unterlagen sind unverändert.'); } catch (err) { toast(fehlerText(err)); } }, 'akte-fuellen': e => fAkteFuellen(e.dataset.id),
 'echt-neueste': () => { try { localStorage.setItem('pa_sort', 'neu'); localStorage.setItem('pa_sort_ab', '0'); } catch { /* gilt dann nicht */ } klapp.echt = 1; echt.knoten = null; echt.zeig = ECHT_SEITE; mainZeigen(); const o = $('echt'); if (o) o.scrollIntoView({block:'start'}); },
 'echt-bereich': e => { try { localStorage.setItem('pa_sort', 'bereich'); } catch { /* gilt dann nicht */ } klapp.echt = 1; klapp.ebaum = 1; echt.knoten = e.dataset.k; echt.auf.add(e.dataset.k); echt.zeig = ECHT_SEITE; mainZeigen(); const o = $('aktenschrank') || $('echt'); if (o) o.scrollIntoView({block:'start'}); },
});
/* ---------- Ordner in die Akte legen (Klaus 17.11.): ein im Datei-Organizer sortierter Ordner kommt mit seiner Einordnung herein ---------- */
const ord = { ordner:'', index:false, grund:'', stuecke:[], laeuft:false };
const NUR_DATEI = ['Angebot/Werbung', 'Foto', 'Unklar'];
/* Kurzer Grund für die Zeile („Betrag?“, „Bereich?“) aus dem Satz der Übernahme des Klons; der volle Satz steht im title. */
function ordKurz(t){ const s = String(t || ''); const f = /Felde?r? (.+?): bitte prüfen/.exec(s); if (f) return f[1] + '?';
  return /Bereich/.test(s) ? 'Bereich?' : /gesperrt/i.test(s) ? 'Gesperrt?' : /doppelt/i.test(s) ? 'Doppelt?' : /eingeordnet/.test(s) ? 'Nicht eingeordnet?' : 'Bestätigen?'; }
/* Auf dem Knopf steht, was passiert: die Zahl der angehakten Dateien (3c: Gesperrtes zählt nicht), neu bei jedem Haken. */
const ordLegenText = n => `${n} ${n === 1 ? 'Datei' : 'Dateien'} in die Akte legen`;
function ordLegenZaehlen(f){ if (!f) return; const n = f.querySelectorAll('input[name=d]:checked').length, frei = f.querySelectorAll('input[name=d]:not(:disabled)').length;
  const k = f.querySelector('[data-ord-legen]'); if (k) k.textContent = ordLegenText(n); const z = f.querySelector('[data-ord-zahl]'); if (z) z.textContent = `${n} angehakt`;
  const w = f.querySelector('[data-ord-weg]'), weg = tresorEing.fuer && tresorEing.fuer === ord.stuecke ? [...f.querySelectorAll('.ordzeile')].filter(x => { const h = x.querySelector('input[name=d]'); return h && !h.checked && !x.querySelector('[data-ord-offen]'); }).length : 0;
  if (w) { w.hidden = !weg || !n; w.querySelector('b').textContent = `${weg} nicht angehakt`; w.querySelector('span').textContent = `${weg === 1 ? 'Diese Datei kommt' : 'Diese Dateien kommen'} nach dem Ablegen nicht wieder. ${tresorEing.quelle === 'familienakte' ? (weg === 1 ? 'Sie bleibt in der Familienakte und ist' : 'Sie bleiben in der Familienakte und sind') : weg === 1 ? 'Sie ist' : 'Sie sind'} über „Noch einmal holen“ erreichbar.`; }
  { const o = f.querySelector('[data-ord-offene]'), rest = frei - n; if (o) { o.hidden = !rest || !n; o.textContent = f.classList.contains('nur-offene') ? 'Alle zeigen' : `${rest} nicht angehakt · Ansehen`; if (o.hidden && f.classList.contains('nur-offene')) f.classList.remove('nur-offene'); } }
  const a = f.querySelector('[data-ord-alle]'); if (a) { a.checked = frei > 0 && n === frei; a.indeterminate = n > 0 && n < frei; } ordAktenZeigen(f); }
/* Neue Akten vorher nennen (0.9.69): „n Akten werden neu angelegt: … · Ansehen“, je Akte abwählbar. Gerechnet wird für das Angehakte (`aktenPlan`); vorhandene Akten gleichen Namens werden wie bisher genommen. */
const ordNeueAkten = f => { const t = T().organizer; return ord.offeneAkten ? t.aktenPlan([...f.querySelectorAll('input[name=d]:checked')].map(i => i.value), ord.offeneAkten).neu : []; };
function ordAktenZeigen(f){ const o = f.querySelector('[data-ord-akten]'); if (!o) return; const neu = ordNeueAkten(f), an = neu.filter(x => !ord.aktenAus.has(x.name)); o.hidden = !neu.length; if (!neu.length) return;
  o.querySelector('span').textContent = an.length ? `${an.length} ${an.length === 1 ? 'Mappe wird' : 'Mappen werden'} neu angelegt: ${an.slice(0, 3).map(x => x.name).join(' · ')}${an.length > 3 ? ' …' : ''}` : 'Keine neue Mappe wird angelegt';
  const l = o.querySelector('[data-ord-aktenliste]'); if (!l.hidden) l.innerHTML = neu.map(x => `<label><input type="checkbox" class="haken" data-ord-akte="${esc(x.name)}" ${ord.aktenAus.has(x.name) ? '' : 'checked'}><span class="mitte"><strong>${esc(x.name)}</strong><small>${x.n} Dateien · bis ${esc(echtDatum(x.juengster))}</small></span></label>`).join(''); }
A['ord-akten'] = e => { const f = e.closest('form'), l = f.querySelector('[data-ord-aktenliste]'); l.hidden = !l.hidden; e.setAttribute('aria-expanded', String(!l.hidden)); e.textContent = l.hidden ? 'Ansehen' : 'Zuklappen'; ordAktenZeigen(f); };
document.addEventListener('change', ev => { const f = ev.target.closest && ev.target.closest('form[data-form=ordner]'); if (!f) return;
  if (ev.target.matches('[data-ord-alle]')) f.querySelectorAll('input[name=d]:not(:disabled)').forEach(i => { i.checked = ev.target.checked; });
  if (ev.target.matches('[data-ord-akte]')) { const n = ev.target.dataset.ordAkte; if (ev.target.checked) ord.aktenAus.delete(n); else ord.aktenAus.add(n); ordAktenZeigen(f); const neu = f.querySelector(`[data-ord-akte="${CSS.escape(n)}"]`); if (neu) neu.focus(); }
  if (ev.target.name === 'd' || ev.target.matches('[data-ord-alle]')) ordLegenZaehlen(f); });
A['ord-offene'] = e => { const f = e.closest('form'); f.classList.toggle('nur-offene'); f.querySelector('.ordliste').scrollTop = 0; ordLegenZaehlen(f); };
A['ord-alle'] = e => { const f = e.closest('form'); f.querySelectorAll('input[name=d]:not(:disabled)').forEach(i => { i.checked = true; }); ordLegenZaehlen(f); };
/* Fenster „Ordner in die Akte legen“ (Organizer-Übergabe, Pro-Tresor, Ordner): „ähnlich wie … in der Akte“ an der Zeile (0.9.26, Punkt 12/12a) –
   Auge (die in der Akte ansehen) · Beide behalten · Weglassen (Haken ab). Zu große Dateien (Punkt 3): ohne Haken, mit „Löschen“ – die Datei
   verlässt die Liste; kam sie aus dem Pro-Tresor, wird sie dort quittiert und kommt nicht wieder. */
function ordAehnlich(x){ const a = (ord.aehnlich || {})[x.name]; if (!a || (ord.beide || []).includes(x.name)) return '';
  return `<span class="ordaehnlich" data-ord-aehnlich="${esc(x.name)}"><br>ähnlich wie <b>„${esc(a.titel)}“</b> in der Akte <button type="button" class="rund klein geist" data-a="aehnlich-auge" data-id="${esc(a.id)}" aria-label="Die Unterlage in der Akte ansehen" data-tipp="Ansehen">${ic('auge')}</button><button type="button" class="knopf hell klein" data-a="ord-beide" data-name="${esc(x.name)}">Beide behalten</button><button type="button" class="knopf hell klein" data-a="ord-weglassen" data-name="${esc(x.name)}">Weglassen</button></span>`; }
async function ordAehnlichRechnen(){ if (!T() || !T().aehnlich) return; const lauf = ord.stuecke;
  try { const a = await T().aehnlich.ordner(); if (lauf !== ord.stuecke) return; ord.aehnlich = a;
    for (const [name] of Object.entries(a)) { const z = document.querySelector(`.ordzeile[data-ord="${CSS.escape(name)}"] small`), x = ord.stuecke.find(y => y.name === name); if (z && x && !z.querySelector('[data-ord-aehnlich]')) z.insertAdjacentHTML('beforeend', ordAehnlich(x)); }
  } catch { /* ohne Hinweis */ } }
function fOrdner(){
  if (!ord.aehnlichFuer || ord.aehnlichFuer !== ord.stuecke) { ord.aehnlichFuer = ord.stuecke; ord.aehnlich = {}; ord.beide = []; ord.aktenAus = new Set(); ord.offeneAkten = null;
    { const lauf = ord.stuecke; T().organizer.offeneAkten().then(x => { if (lauf !== ord.stuecke) return; ord.offeneAkten = x; const f = document.querySelector('form[data-form=ordner]'); if (f) ordAktenZeigen(f); }).catch(() => {}); } setTimeout(ordAehnlichRechnen, 0); }
  const holen = ord.stuecke.filter(x => !x.doppelt), doppelt = ord.stuecke.length - holen.length, wahl = echtBereiche();
  // Übergabe nimmt ab Werk nur Unterlagen mit (0.7.0, Klaus 18.11. zu D: ja): Fotos, Werbung, Unklares und Gesperrtes bleiben Dateien
  // und kommen nur auf ausdrücklichen Haken mit. Ohne Einordnung aus dem Organizer ist alles angehakt (wie bisher).
  // 3c (FA 2.28.122, DO 0.4.44): nur im Organizer Bestätigtes geht in die Akte – Unbestätigtes ohne Haken, gesperrt, mit dem ersten offenen Punkt (rot, „?“).
  const an = x => !x.zuGross && x.bestaetigt !== false && (!ord.index || (!!x.art && !NUR_DATEI.includes(x.art) && !x.warnung)), angehakt = holen.filter(an).length;
  const offenN = holen.filter(x => x.bestaetigt === false).length;
  // Dauerregeln (HS4 17.12.): Name + EINE Unterzeile (Stand · Art · Datum · Größe), alles Weitere hinter ⓘ; Grund kurz („Betrag?“), der volle Satz im title.
  const zeile = x => { const offen = x.bestaetigt === false, mehr = [x.text ? 'Text gelesen' : '', x.vorgang ? 'Mappe: ' + x.vorgang : '', ord.index ? (offen ? `${x.offen} – im Organizer bestätigen` : 'Im Organizer bestätigt') : ''].filter(Boolean).join(' · ');
    const stand = offen ? `<b class="ord-offen" data-ord-offen title="${esc(x.offen)} – im Organizer bestätigen"><span class="ord-frage" aria-hidden="true">?</span> ${esc(ordKurz(x.offen))}</b> · `
      : ord.index ? '<b class="ord-ok" data-ord-ok title="Im Organizer bestätigt" aria-label="bestätigt">✓</b> ' : '';
    return `<label class="ordzeile" data-ord="${esc(x.name)}"><input type="checkbox" class="haken" name="d" value="${esc(x.name)}" ${an(x) ? 'checked' : ''} ${x.zuGross || offen ? 'disabled' : ''} aria-label="${esc(x.name)} übernehmen">
    <span class="mitte"><strong title="${esc(x.name.replace(/∕/g, '/'))}">${esc(x.titel || x.name.replace(/∕/g, '/'))}</strong><small class="ord-unter">${stand}${(x.titel ? [x.name.replace(/∕/g, '/'), echtGroesse(x.groesse)] : [x.art, x.datum ? echtDatum(x.datum) : '', echtGroesse(x.groesse)]).filter(Boolean).map(esc).join(' · ')}</small>${x.originalZu ? '<small data-ord-original>Original der bearbeiteten Fassung</small>' : x.fassungVon ? '<small data-ord-fassung>Bearbeitete Fassung</small>' : ''}${x.warnung ? `<small class="warn">${esc(x.warnung)}</small>` : ''}${x.zuGross ? `<small><b class="warn" data-zu-gross>Zu groß für den Tresor (höchstens ${echtGroesse(T().hoechstBytes)})</b> <button type="button" class="knopf hell klein rot" data-a="ord-loeschen" data-name="${esc(x.name)}">Löschen</button></small>` : ''}${ordAehnlich(x) ? `<small>${ordAehnlich(x)}</small>` : ''}</span>
    ${mehr ? `<span class="ord-mehr" data-ord-mehr="${esc(mehr)}">${infoI(mehr)}</span>` : ''}<select class="feld schmal" name="b" data-name="${esc(x.name)}" aria-label="Bereich für ${esc(x.name)}">${[...new Set([x.bereich || 'Sonstiges', ...wahl].filter(Boolean))].map(b => `<option ${b === (x.bereich || 'Sonstiges') ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`; };
  const frei = holen.filter(x => !x.zuGross && x.bestaetigt !== false).length;
  const erkl = ord.index ? 'Die Einordnung kommt aus dem Datei-Organizer. Du kannst den Bereich je Datei ändern oder Dateien abwählen. In die Akte geht nur, was im Organizer bestätigt ist; Fotos, Werbung und Unklares sind ab Werk nicht angehakt.'
    : `In diesem Ordner liegt keine Einordnung aus dem Datei-Organizer${ord.grund ? ' (' + ord.grund + ')' : ''}. Die Dateien kommen nach „Sonstiges“, wenn du nichts anderes wählst.`;
  fenster(`${fk('Ordner in die Akte legen', esc(ord.ordner))}
   ${holen.length ? `<form data-form="ordner"><div class="ord-kopf" id="ord-wahl"><label class="ord-alle"><input type="checkbox" class="haken" data-ord-alle ${frei && angehakt === frei ? 'checked' : ''} ${frei ? '' : 'disabled'} aria-label="Alle freien Dateien anhaken"> Alle</label>
      <span data-ord-zahl>${angehakt} angehakt</span><button type="button" class="ord-link" data-a="ord-offene" data-ord-offene hidden></button>${offenN ? ` · <b class="ord-offen" data-ord-offen-zahl title="Im Organizer bestätigen, dann neu übergeben">${offenN} im Organizer noch nicht bestätigt</b>` : ''}${doppelt ? ` · ${doppelt} doppelt` : ''}${infoI(erkl + (doppelt ? ` ${doppelt} doppelte ${doppelt === 1 ? 'Datei bleibt' : 'Dateien bleiben'} im Ordner.` : ''))}</div>
    <label class="ordakte">Mappe für alle <input class="feld schmal" name="akte" list="ord-akten" maxlength="120" placeholder="darf leer bleiben" autocomplete="off"></label><datalist id="ord-akten">${AK().akten.map(a => `<option value="${esc(a.titel)}">`).join('')}</datalist>
    <div class="ord-akten" data-ord-akten hidden><span></span> · <button type="button" class="ord-link" data-a="ord-akten" aria-expanded="false">Ansehen</button><div data-ord-aktenliste hidden></div></div>
    <div class="liste ordliste">${holen.map(zeile).join('')}</div>
    ${tresorEing.fuer === ord.stuecke && tresorEing.stoerung ? `<p class="ord-weg" data-ord-unlesbar><b>${esc(tresorEing.stoerung)}</b> · bleibt im Pro-Tresor</p>` : ''}
    <p class="ord-weg" data-ord-weg hidden><b></b> · <span></span></p>
    <div class="ord-fuss"><div class="ord-lauf" data-ord-lauf hidden><div class="ord-balken" role="progressbar" aria-valuemin="0"><i></i></div><p data-ord-rest></p></div><p class="lesestand" id="ord-stand"></p>
    <div class="reihe"><button class="knopf gruen" type="submit" data-ord-legen>${ordLegenText(angehakt)}</button><button class="knopf hell" type="button" data-a="zu" data-ord-ab>Abbrechen</button></div></div></form>`
   : '<p class="leer">In diesem Ordner liegt nichts zum Übernehmen.</p>'}`, 'leser');
  ordLegenZaehlen(document.querySelector('form[data-form=ordner]'));
}
/* ---------- Pro-Tresor (Klaus 30.11.2026): Datei-Organizer Pro legt Dateien und Sortierung in „Eingang-Private-Akte“. Die Akte holt sie
   von selbst, sobald der Tresor offen ist, und zeigt sie im Fenster „Ordner in die Akte legen“ (wie die Übergabe aus dem Rahmen).
   Quittiert wird erst nach dem Ablegen, in Häppchen; nicht Gewähltes gilt damit als entschieden und kommt nicht wieder – das Fenster sagt vorher, wie viele es sind. Nur in der Android-App. */
/* Jede Antwort des Tresors läuft durch tresorMelden (0.9.71), damit kein Aufrufer einen Hinweis verwirft; auch src/steuer.ts nimmt diesen Weg (window.PATresor). */
const tresorHuelle = new WeakMap();
const paTresor = () => { const c = window.Capacitor, p = c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.PaTresor || null; if (!p) return null;
  let h = tresorHuelle.get(p); if (!h) { h = new Proxy({}, { get:(_, k) => { const f = p[k]; return typeof f !== 'function' ? f : (...a) => { if (k === 'verbinden' || k === 'entsperren' || k === 'einmalOeffnen') sichRuhe.davor = true; /* ein Fenster von Android legt sich davor, die App ist nicht verlassen */ const r = f.apply(p, a); return r && typeof r.then === 'function' ? r.then(x => tresorMelden(x, a[0]), err => { throw tresorFehler(err); }) : r; }; } }); tresorHuelle.set(p, h); } return h; };
window.PATresor = paTresor;
/* Sätze für Fehler, bei denen der Mensch etwas tun muss (Tresor-Paket 0.9.71); der Code bleibt am Fehler. */
const TRESOR_SATZ = { TRESOR_FACH_SCHLUESSEL_FEHLT:'Im Tresor fehlt die Schlüsseldatei eines Fachs, in dem schon etwas liegt. Es wurde nichts geschrieben. Bitte die Datei „fach-….json“ im Ordner „Tresorordner“ aus einer Kopie des Tresors zurückholen.',
  TRESOR_FACH_SCHLUESSEL_ANDERS:'Die Schlüsseldatei eines Fachs im Tresor wurde ausgetauscht. Es wurde nichts geschrieben. Bitte die App beenden und den Tresor neu öffnen.' };
const tresorFehler = err => { const satz = TRESOR_SATZ[err && err.code] || TRESOR_SATZ[err && err.message]; return satz ? Object.assign(new Error(satz), { code:err.code || err.message }) : err; };
/* Unlesbares Inhaltsverzeichnis im Pro-Tresor (0.9.71): endete eine App mitten im Schreiben, nimmt der Tresor den Stand davor und sagt es in jeder Antwort (`tresorHinweise`, TresorBefund.java). Die Akte zeigt jeden Stand einmal je Gerät,
   bleibend, nie als Fenster (ein offenes „In die Akte legen“ ginge verloren). Von selbst fragt sie nie nach; „Fehlende suchen“ nennt Dateien ohne Eintrag, eingetragen werden sie nur durch erneutes Weitergeben. */
const TRESOR_GESEHEN = 'pa_tresor_befund_v1', befund = { gezeigt:new Set(), liste:[], auf:false, ohne:null, sucht:false, einmal:false, offen:[] }; // offen: was noch gilt, für die ruhige Zeile
const befundGesehen = () => { const l = merkLesen(TRESOR_GESEHEN, []); return Array.isArray(l) ? l : []; };
function tresorMelden(r, o){ try { const neu = (r && Array.isArray(r.tresorHinweise) ? r.tresorHinweise : []).filter(h => h && h.schluessel && !befund.gezeigt.has(h.schluessel) && !befundGesehen().includes(h.schluessel));
    if (r && typeof r === 'object' && !(o && o.einmal) && (Array.isArray(r.tresorHinweise) || r.items || r.status)) befund.offen = (r.tresorHinweise || []).filter(h => h && !h.beiseite && h.schreiber !== 'private-akte');
    if (neu.length) { for (const h of neu) { befund.gezeigt.add(h.schluessel); befund.liste.push(h); } befund.einmal = !!(o && o.einmal); befundZeigen(); } } catch (err) { console.error(err); } return r; }
const befundSatz = h => `Die Liste in „${h.ordner || h.fach}“, geschrieben von ${tresorApp(h.schreiber)}, ${h.art === 'veraendert' ? 'wurde nachträglich verändert oder ist beschädigt' : 'ist abgeschnitten. Die App wurde wohl beim Schreiben beendet'}.`;
/* Ruhige Zeile, solange der Stand einer anderen App unlesbar ist: neu schreiben kann ihn nur sie selbst. */
const befundZeile = () => [...new Set(befund.offen.map(h => h.schreiber))].map(q => { const n = tresorApp(q).replace(/^de[rm] /, ''); return `<p class="ord-weg" data-pro-befund>Eine Liste von ${esc(tresorApp(q))} ist unlesbar, benutzt wird die davor. Bitte ${esc(n)} aktualisieren, öffnen und dort einmal etwas weitergeben.</p>`; }).join('');
const befundOhne = () => { const l = befund.ohne; if (!l) return ''; if (l.fehler) return `<p data-befund-ohne>${esc(l.fehler)}</p>`; if (!l.length) return '<p data-befund-ohne>Es fehlt nichts: Keine Datei ohne Eintrag gefunden.</p>';
  const kb = n => `${Math.max(1, Math.round((n || 0) / 1024))} KB`, z = m => `<li>${esc(m.ordner)} · ${esc(String(m.verweis || '').split('/')[1] || m.id)} · ${m.lesbar === false ? 'nicht lesbar' : kb(m.groesse) + (m.quittiert ? ' · schon übernommen' : '')}</li>`, ein = l.some(m => m.eingang && !m.quittiert), aus = l.some(m => !m.eingang && !m.quittiert);
  return `<div data-befund-ohne><p><b>${l.length === 1 ? 'Eine Datei liegt' : `${l.length} Dateien liegen`} im Tresor, ${l.length === 1 ? 'steht' : 'stehen'} aber in keiner Liste:</b></p><ul>${l.map(z).join('')}</ul>${ein ? '<p>Für die Akte Bestimmtes gibst du in der anderen App noch einmal weiter.</p>' : ''}${aus ? '<p>Was von hier kam, gibst du hier noch einmal weiter. Doppelt wird dabei nichts.</p>' : ''}</div>`; };
function befundZeigen(){ let m = $('tresor-befund'); if (!befund.liste.length) { if (m) m.remove(); return; } if (!m) { m = document.createElement('div'); m.id = 'tresor-befund'; m.className = 'kopie-meldung'; m.setAttribute('role', 'alert'); document.body.append(m); }
  const n = befund.liste.length, von = tresorApp(befund.liste[0].schreiber); m.classList.toggle('auf', befund.auf);
  m.innerHTML = `<span class="befund-satz"><b>Pro-Tresor:</b> ${n === 1 ? `Eine Liste von ${von} war nicht lesbar.` : `${n} Listen waren nicht lesbar.`} Benutzt wird der Stand davor.</span><button class="knopf hell klein" data-a="befund-auf" aria-expanded="${befund.auf}">${befund.auf ? 'Weniger' : 'Ansehen'}</button><button class="rund" data-a="befund-zu" aria-label="Meldung schließen">${ic('zu')}</button>`
    + (befund.auf ? `<div class="befund-mehr">${befund.liste.map(h => `<p data-befund="${esc(h.art || '')}">${esc(befundSatz(h))}</p>`).join('')}<p>Die letzte Änderung kann fehlen. Gelöscht wurde nichts.</p>${befund.ohne && !befund.ohne.fehler ? '' : `<button class="knopf klein" data-a="befund-suchen" ${befund.sucht ? 'disabled' : ''}>${befund.sucht ? 'Sucht …' : 'Fehlende Dateien suchen'}</button>`}${befundOhne()}</div>` : ''); }
A['befund-auf'] = () => { befund.auf = !befund.auf; befundZeigen(); };
A['befund-zu'] = () => { try { localStorage.setItem(TRESOR_GESEHEN, JSON.stringify([...new Set([...befundGesehen(), ...befund.liste.map(h => h.schluessel)])].slice(-200))); } catch { /* dann steht sie beim nächsten Öffnen noch einmal da */ } Object.assign(befund, { liste:[], auf:false, ohne:null }); befundZeigen(); };
A['befund-suchen'] = async () => { const t = paTresor(); if (!t || befund.sucht) return; if (befund.einmal && !tresorEing.einmal) { befund.ohne = { fehler:'Der andere Tresor ist wieder zu. Hol noch einmal daraus, dann lässt sich nachsehen.' }; return befundZeigen(); } befund.sucht = true; befund.ohne = null; befundZeigen();
  try { befund.ohne = (await t.ohneEintrag(befund.einmal && tresorEing.einmal ? {einmal:true} : {})).items || []; } catch (err) { befund.ohne = { fehler:`Nicht nachgesehen: ${tresorGrund(err && (err.code || err.message))}.` }; } finally { befund.sucht = false; befundZeigen(); } };
const tresorEing = { laeuft: false, da: null, index: [], fuer: null }, TRESOR_HAPPEN = 25; // da: Name → Übergaben, fuer: das Fenster dazu (ein Ordner von anderswo quittiert nichts im Tresor)
const ausB64 = (b64, name, typ) => { const s = atob(b64), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new File([b], name, { type: typ || '' }); };
/* Was im Pro-Tresor liegt, ehrlich gesagt (0.9.69; am Tablet stand „Im Pro-Tresor liegt nichts“, die Familienakte hatte 557 Dateien übergeben, 24.12.2026): mit welchem Tresor die Akte verbunden ist, was sie schon
   übernommen hat (die Marken liegen im Tresor und bleiben auch nach „Akte leeren“ oder neuer Installation) und was sie nicht lesen kann. „Noch einmal holen“ übergeht nur die eigenen Marken; Bekanntes erkennt das Ablegen
   an der Prüfsumme und legt es nicht doppelt ab. */
const TRESOR_APPS = { familienakte:'der Familienakte', 'datei-organizer':'dem Datei-Organizer', 'workflow-pdf-pro':'Workflow PDF Pro', 'private-brain':'Private Brain Pro', bookledgerpro:'BookLedgerPro', 'private-akte':'der Privaten Akte' }, tresorApp = q => TRESOR_APPS[q] || String(q || 'einer anderen App');
const tresorGrund = c => { c = String(c || ''); return /FACH_SCHLUESSEL/.test(c) ? 'die Schlüsseldatei des Fachs fehlt oder wurde ausgetauscht' : /ZU_GROSS/.test(c) ? 'größer als 20 MB' : /BESCHAEDIGT|PRUEFSUMME|JSON/.test(c) ? 'beschädigt oder nicht fertig geschrieben' : /VERTRAG|KENNUNG|EINTRAG/.test(c) ? 'unbekanntes Format' : /NICHT_ERREICHBAR|FREIGABE|FEHLT/.test(c) ? 'der Speicher ist nicht erreichbar' : /GESPERRT/.test(c) ? 'der Tresor ist gesperrt' : 'unbekannter Grund'; };
const tresorUnlesbar = l => { const je = new Map(), aus = []; for (const e of l.unlesbar) { const g = tresorGrund(e.fehler); je.set(g, (je.get(g) || 0) + 1); } for (const [g, n] of je) aus.push(`${n} ${n === 1 ? 'Übergabe' : 'Übergaben'} nicht lesbar: ${g}`); for (const b of l.beschaedigt) aus.push(`Übergaben aus ${tresorApp(b.quelle)} nicht lesbar: ${tresorGrund(b.grund)}`); return aus; };
const EINMAL_TEXT = 'Einmal aus einem anderen Tresor holen …', tresorKennung = k => k ? ` · Kennung ${esc(String(k).slice(0, 8))}` : '';
function fTresorLage(l){ tresorEing.lage = l; const am = t => t ? ` am ${datum(new Date(t))}, ${new Date(t).toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'})} Uhr` : '', z = (was, unter, mehr = '', k = '') => `<div class="zeile ${k}"><span class="mitte"><strong>${was}</strong>${unter ? `<small>${unter}</small>` : ''}</span>${mehr}</div>`;
  fenster(`${fk(l.einmal ? 'Anderer Tresor' : 'Pro-Tresor')}<div class="liste tresor-lage" data-tresor-lage>
   ${l.fehler ? z('<b class="warn">Nicht lesbar</b>', esc(l.fehler)) : l.fachDa === false ? z('In diesem Tresor hat noch keine App etwas für die Private Akte abgelegt', 'Benutzt die Familienakte einen anderen?') : z('Nichts Neues für die Private Akte', '')}
   ${z(l.einmal ? 'Geöffnet, nur für dieses Mal' : 'Verbunden mit', `<span data-tresor-ort>${esc(l.ort || 'unbekannt')}</span>${tresorKennung(l.kennung)}`, `${infoI('Fehlt etwas? Dann steht in der anderen App vielleicht ein anderer Pro-Tresor. Daraus kannst du einmal holen; die Verbindung hier bleibt, wie sie ist.')}<button class="knopf hell klein" data-a="tresor-einmal">${EINMAL_TEXT}</button>`)}
   ${l.uebernommen.map((u, i) => z(`${u.n} ${u.n === 1 ? 'Datei' : 'Dateien'} schon übernommen`, `aus ${esc(tresorApp(u.quelle))}${am(u.am)}`, `<button class="knopf hell klein" data-a="tresor-nochmal" data-k="${i}">Noch einmal holen</button>`, 'tl-schon')).join('')}
   ${tresorUnlesbar(l).map(t => z(`<b class="warn" data-tresor-unlesbar>${esc(t)}</b>`, 'Bleibt im Pro-Tresor, nichts wird gelöscht.')).join('')}</div>${l.einmal ? '' : befundZeile()}`); }
A['tresor-nochmal'] = e => { const u = tresorEing.lage && tresorEing.lage.uebernommen[+e.dataset.k]; if (!u) return; const einmal = !!tresorEing.lage.einmal; tresorEing.halten = einmal; zu(); return tresorEingangHolen(true, u, einmal); };
/* „Einmal aus einem anderen Tresor holen“ (0.9.69; die Familienakte hatte 557 Briefe in einen zweiten Tresor auf derselben Karte gelegt): Ordner wählen, sein Passwort, dann wie gewohnt ansehen und ablegen; abgehakt wird dort.
   Die feste Verbindung bleibt. Geschlossen wird der andere, sobald weder das Ablegen-Fenster noch die Übersicht offen ist – Ort, Passwort und Freigabe werden nicht gemerkt. */
A['tresor-einmal'] = async () => { const t = paTresor(); if (!t || !t.einmalOeffnen) return; if (tresorEing.laeuft || ord.laeuft) return toast('Holt gerade aus dem Pro-Tresor …');
  let x; try { x = await t.einmalOeffnen(); } catch (err) { const c = err && err.code || ''; if (!/ABGEBROCHEN/.test(c)) fEinmal(einmalGrund(c, err && err.data)); return; }
  tresorEing.einmal = x; tresorEing.halten = true; zu(); return tresorEingangHolen(true, null, true); };
/* Falscher Ordner oder falsches Passwort: ruhig sagen, was fehlt, und noch einmal wählen lassen. */
const EINMAL_SATZ = 'Wähle den Ordner, in dem deine Familienakte liegt.';
const einmalGrund = (c, d) => { const o = d && d.ordner ? `„${d.ordner}“` : 'diesem Ordner'; return /PASSWORT|SCHLUESSEL|FALSCH/.test(c) ? 'Das Passwort passt nicht zu diesem Tresor.' : /_DARIN/.test(c) ? `${o} liegt schon im Tresor. Bitte den Ordner darüber wählen.` : /_KEINER/.test(c) ? `In ${o} liegt keine Familienakte.`
  : /_DERSELBE/.test(c) ? `${d && d.ordner ? o : 'Das'} ist der Tresor, mit dem die Private Akte schon verbunden ist. Darin liegt nichts Neues.` : /_MEHRERE/.test(c) ? `Hier liegen mehrere: ${(d && d.namen || []).join(', ')}. Bitte den richtigen Ordner selbst wählen.` : 'Der Ordner ließ sich nicht lesen.'; };
function fEinmal(grund){ fenster(`${fk('Briefe aus der Familienakte holen')}<div data-einmal><p class="ord-weg" data-einmal-grund><b>${esc(grund)}</b></p><p>${EINMAL_SATZ}</p><div class="reihe"><button class="knopf gruen" data-a="tresor-einmal">Noch einmal wählen</button><button class="knopf hell" data-a="zu">Abbrechen</button></div></div>`); }
/* Im Eingang, sobald im eigenen Tresor nichts Neues liegt (Klaus über HS-WPP 24.12.2026: für andere muss es einfacher sein). */
const briefeHolenTeil = () => { const t = paTresor(), st = (tz.zustand || {}).status; return t && t.einmalOeffnen && (tresorEing.leer || st === 'getrennt') ? `<div class="briefe-holen" data-briefe-holen><button class="knopf gruen" data-a="tresor-einmal">${ic('ordner')} Briefe aus der Familienakte holen</button><small>${EINMAL_SATZ}</small></div>` : ''; };
function tresorEinmalZu(){ const t = paTresor(); if (!tresorEing.einmal || tresorEing.halten || tresorEing.laeuft || ord.laeuft || document.querySelector('form[data-form=ordner], [data-tresor-lage]')) return;
  if (tresorEing.da && tresorEing.daEinmal) Object.assign(tresorEing, {da:null, index:[], fuer:null}); tresorEing.einmal = null; tresorEing.daEinmal = false; if (t) t.einmalSchliessen().catch(() => {}); }
new MutationObserver(tresorEinmalZu).observe($('fensterort'), {childList:true});
async function tresorEingangHolen(fragen, nochmal, einmal){
  if (!fragen && !rettungFrei()) return; // von selbst erst, wenn geklärt ist, ob der Akte etwas fehlt; danach holt der Start es nach
  const t = paTresor(); if (!t || echt.liste === null) return;
  // Abgleich Familienakte 2.28.107 (Fund 7): ein Tipp während eines Laufs bekommt eine Antwort statt Stille.
  if (tresorEing.laeuft || ord.laeuft) { if (fragen) toast('Holt gerade aus dem Pro-Tresor …'); return; }
  tresorEing.laeuft = true; tresorEing.zuletzt = Date.now(); let z = null; const mit = einmal ? {einmal:true} : {};
  try {
    z = einmal ? {...tresorEing.einmal, status:'offen'} : await t.zustand();
    if (fragen && z.status === 'getrennt') z = await t.verbinden(); else if (fragen && z.status === 'gesperrt') z = await t.entsperren();
    if (z.status !== 'offen') { if (fragen) toast('Der Pro-Tresor ist nicht erreichbar.'); return; }
    const los = fragen ? arbeitet('Sieht im Pro-Tresor nach …') : () => {}; let roh; try { roh = await t.eingang({...mit, ...(nochmal ? {nochmal:nochmal.bezug} : {})}); } finally { los(); }
    const alle = roh.items || [], lesbar = e => e.vertrag && !e.fehler, lage = {ort:z.ort || '', kennung:z.kennung, einmal:!!einmal, fachDa:roh.fachDa, uebernommen:roh.uebernommen || [], beschaedigt:roh.beschaedigt || [], unlesbar:alle.filter(e => !lesbar(e))}, items = alle.filter(e => lesbar(e) && (!nochmal || (e.vertrag.bezug || '') === nochmal.bezug && e.vertrag.quelle === nochmal.quelle));
    tresorEing.stoerung = tresorUnlesbar(lage).join(' · '); if (!einmal) tresorEing.fachFehlt = roh.fachDa === false;
    if (!einmal) { const leer = !items.length; if (leer !== !!tresorEing.leer) { tresorEing.leer = leer; if (s.ansicht === 'eingang' && !document.querySelector('#main form')) mainZeigen(); } }
    if (!items.length) { if (fragen) fTresorLage(lage); return; }
    // Runde 2.28.125: den Index (organizer-index.json) schicken der Datei-Organizer Pro und die Familienakte (Organizer-Ziel „Private Akte“, FA #423).
    // Dateien mit gleichem Bezug gehören zu einem Index; liegt ein Index da, wird nur seine Übergabe geholt – alles andere kommt beim nächsten Mal.
    const istIndex = v => (v.quelle === 'datei-organizer' || v.quelle === 'familienakte') && v.name === 'organizer-index.json';
    const idx = items.find(e => istIndex(e.vertrag)), bezug = idx ? (idx.vertrag.bezug || '') : null;
    const dran = idx ? items.filter(e => (e.vertrag.bezug || '') === bezug) : items;
    // 0.9.68 (557 Übergaben am Tablet, 24.12.2026): geholt wird jetzt nur die Sortierung. Name, Größe und Prüfsumme stehen im Vertrag, jede Datei kommt erst beim Ablegen einzeln (nie alle zugleich im Speicher).
    const hol = async e => ausB64((await t.lesen({...mit, entryId:e.entryId})).data, e.vertrag.name, e.vertrag.mime), flach = n => String(n).replace(/[\\/]/g, '∕');
    let index = ''; const da = new Map(), idxE = [];
    for (const e of dran) {
      if (istIndex(e.vertrag)) { const txt = await (await hol(e)).text(); idxE.push(e); try { if (JSON.parse(txt).format === 'datei-organizer-index') index = txt; } catch { /* keine Sortierung */ } }
      else { const n = flach(e.vertrag.name), l = da.get(n); if (l) l.push(e); else da.set(n, [e]); }
    }
    Object.assign(tresorEing, { da, index:idxE, fuer:null, daEinmal:!!einmal, quelle:(idx || dran[0]).vertrag.quelle });
    if (!da.size) { await tresorQuittieren([]); return; }
    Object.assign(ord, T().organizer.ausTresor(`${einmal ? `${da.size} ${da.size === 1 ? 'Brief' : 'Briefe'} gefunden · ` : ''}${idx && idx.vertrag.quelle === 'familienakte' ? 'Familienakte' : 'Datei-Organizer'} (${einmal ? 'aus ' + (z.ort || 'einem anderen Tresor') : 'Pro-Tresor'})`, index,
      [...da.values()].map(([e]) => ({ pfad:e.vertrag.name, groesse:e.vertrag.groesse, sha256:e.vertrag.sha256 })), n => hol(da.get(flach(n))[0])));
    tresorEing.fuer = ord.stuecke; fOrdner();
  } catch (err) { const g = err && err.code ? tresorGrund(err.code) : ''; if (g && !/ABGEBROCHEN/.test(err.code)) tresorEing.stoerung = `Eingang nicht lesbar: ${g}`;
    if (fragen) { if (g && z && z.status === 'offen') fTresorLage({ort:z.ort || '', kennung:z.kennung, einmal:!!einmal, uebernommen:[], beschaedigt:[], unlesbar:[], fehler:g}); else toast(fehlerText(err)); } } finally { tresorEing.laeuft = false; tresorEing.halten = false; tresorEinmalZu(); }
}
/* Marke „übernommen“ im Pro-Tresor, nur für die genannten Dateien (in der Akte abgelegt oder bewusst nicht gewählt). Was nicht genannt ist, bleibt im Tresor und kommt wieder –
   die Sortierung darum zuletzt, wenn von ihrer Übergabe nichts mehr offen ist. Liegen zwei verschiedene Dateien gleichen Namens da, gilt die Marke der geholten; die andere kommt beim nächsten Mal. */
async function tresorQuittieren(namen, alleGleichen, stand){
  const t = paTresor(), { da, index } = tresorEing, mit = tresorEing.daEinmal ? {einmal:true} : {}; if (!t || !da) return;
  const marke = async e => { try { await t.quittieren({...mit, entryId:e.entryId, sha256:e.vertrag.sha256}); return true; } catch { return false; /* bleibt im Tresor und kommt beim nächsten Mal wieder */ } };
  for (const [i, n] of namen.entries()) { const l = da.get(n); if (!l) continue; if (stand) stand(i + 1, namen.length); const rest = [];
    for (const e of l) if (!(alleGleichen || e.vertrag.sha256 === l[0].vertrag.sha256) || !await marke(e)) rest.push(e);
    if (rest.length) da.set(n, rest); else da.delete(n); }
  if (!da.size) { for (const e of index) await marke(e); tresorEing.index = []; }
}
A['gleich-ansehen'] = () => { echt.gleichAuf = !echt.gleichAuf; mainZeigen(); };
A['gleich-zu'] = () => { if (echt.gleichWeg) echt.gleichWeg = null; else if (echt.gleich) gleichMerken(echt.gleich); mainZeigen(); };
A['gleich-keine'] = async () => { const g = echt.gleich; if (!g) return; const ids = g.eintraege.map(x => x.id), los = arbeitet('Hakt ab …'); try { await T().kalender.statusSetzen(ids, 'erledigt'); echt.gleichWeg = ids; } catch (err) { toast(fehlerText(err)); } finally { los(); } await echtLaden(); };
A['gleich-zurueck'] = async () => { const ids = echt.gleichWeg; if (!ids) return; const los = arbeitet('Holt zurück …'); try { await T().kalender.statusSetzen(ids, 'offen'); gleichMerken({eintraege:ids.map(id => ({id}))}); echt.gleichWeg = null; } catch (err) { toast(fehlerText(err)); } finally { los(); } await echtLaden(); };
A['tresor-holen'] = () => { zu(); return tresorEingangHolen(true); };
A['ordner-import'] = async () => {
  if (ord.laeuft) { toast('Die Akte legt gerade noch ab. Danach geht der nächste Ordner.'); return; } /* 0.9.70: ein zweiter Ordner ersetzte sonst die Quelle des laufenden Ablegens */
  try { const r = await T().organizer.waehlen(); Object.assign(ord, r); fOrdner(); }
  catch (err) { if (!(err && err.name === 'AbortError')) toast(fehlerText(err)); }
};
/* Nach dem Ablegen (0.9.69): wo liegen sie? Bleibt stehen, bis man hinspringt, schließt oder anderswo weitermacht; ein Tipp auf den Bereich öffnet ihn unter „Deine Unterlagen“. */
function ordFertig(r, o = {}){ ordFertigZu(); const ids = new Set(r.ids), je = new Map(); for (const d of echt.liste || []) if (ids.has(d.id)) { const b = kanonBereich(d.category); je.set(b, (je.get(b) || 0) + 1); }
  // 0.9.70: bleibt stehen, bis man sie schließt oder in einen Bereich springt, und nennt schon Vorhandenes mit Namen, Gescheitertes mit Grund und Angehaltenes
  const mehr = [], liste = (kopf, l) => l.length > 2 ? `<details><summary>${kopf}</summary><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></details>` : `<p>${kopf}: ${l.join(' · ')}</p>`, gleich = r.schon.filter(x => x.gleich), wieder = r.schon.filter(x => !x.gleich);
  if (o.angehalten) mehr.push(`<p data-ordf-halt><b>Angehalten.</b> ${esc(o.angehalten)}</p>`);
  if (gleich.length) mehr.push(`<div data-ordf-gleich>${liste(gleich.length === 1 ? '1 Datei war doppelt (gleicher Inhalt) und liegt nur einmal in der Akte' : `${gleich.length} Dateien waren doppelt (gleicher Inhalt) und liegen nur einmal in der Akte`, gleich.map(x => x.name === x.titel ? `„${esc(x.name)}“` : `„${esc(x.name)}“ = „${esc(x.titel)}“`))}</div>`);
  if (wieder.length) mehr.push(`<div data-ordf-wieder>${liste(wieder.length === 1 ? '1 Brief lag schon in der Akte, seine Angaben sind aktualisiert' : `${wieder.length} Briefe lagen schon in der Akte, ihre Angaben sind aktualisiert`, wieder.map(x => `„${esc(x.titel)}“`))}</div>`);
  if (r.fehler.length) mehr.push(`<div data-ordf-fehler>${liste(`<b>Nicht geklappt: ${r.fehler.length}</b>`, r.fehler.map(esc))}</div>`);
  { const nie = window.PAAkten && PAAkten.niemandNachImport(r.ids); if (nie) mehr.push(nie); }
  if (!je.size && !mehr.length) return;
  const m = document.createElement('div'); m.id = 'ord-fertig'; m.className = 'kopie-meldung'; m.setAttribute('role', 'status'); const n = [...je.values()].reduce((a, x) => a + x, 0);
  m.innerHTML = `<b data-kurz="${o.angehalten ? 'Angehalten' : n ? `✓ ${n} abgelegt` : 'Nichts abgelegt'}${r.fehler.length ? ` · ${r.fehler.length} nicht` : ''}">${n ? `${n} ${n === 1 ? 'Datei liegt' : 'Dateien liegen'} in` : 'Nichts abgelegt'}</b><span class="ordf-wo">${[...je].sort((a, b) => b[1] - a[1]).map(([b, z]) => `<button class="knopf hell klein" data-a="ord-wo" data-k="${esc(b)}">${esc(b)} <small>${z}</small></button>`).join('')}</span><button class="rund" data-a="ord-wo-zu" aria-label="Schließen">${ic('zu')}</button><button class="ord-link ordf-auf" data-a="ordf-auf">Ansehen</button>${mehr.length ? `<div class="ordf-mehr">${mehr.join('')}</div>` : ''}`; document.body.append(m);
  ordf.hoehe = new ResizeObserver(() => document.documentElement.style.setProperty('--ordf-h', m.offsetHeight + 'px')); ordf.hoehe.observe(m); }
const ordf = { hoehe:null };
/* Läuft die Sicherung noch, wandert ihre Zeile beim Schließen aus der Schlussmeldung heraus und bleibt zu sehen. */
function ordFertigZu(){ const m = $('ord-fertig'); if (!m) return; const s2 = m.querySelector('#sich-lauf'); m.remove(); if (ordf.hoehe) ordf.hoehe.disconnect(); if (s2 && sichLauf.an) { s2.className = 'kopie-meldung'; document.body.append(s2); } }
A['ord-wo-zu'] = ordFertigZu;
/* Wer anderswo tippt, behält die Meldung als schmalen Streifen: sie verdeckt nichts mehr und lässt sich wieder öffnen (0.9.70). */
A['ordf-auf'] = () => { const m = $('ord-fertig'); if (m) m.classList.remove('klein'); };
document.addEventListener('click', ev => { const m = $('ord-fertig'); if (m && !m.contains(ev.target) && ev.isTrusted) m.classList.add('klein'); }, true);
/* Fortschritt beim Ablegen (0.9.70, Gerätetest 25.12.2026: 557 Briefe, die Zeile stand klein und grau unter der Liste, der Knopf nannte weiter 557, Haken ließen sich umstellen, „Abbrechen“ schloss nur das Fenster).
   Im Fenster: Balken, „noch 498 von 557 · etwa 25 min“, der Knopf zählt mit, alles andere ist gesperrt, Abgelegtes bekommt ✓ und verlässt die Liste. Ist das Fenster zu, steht dasselbe in einer Zeile unten. „Anhalten“ wirkt nach dem laufenden Brief. */
const ordLauf = { an:false, n:0, gefunden:0, weg:0, da:0, zeiten:[], uhr:0, steuer:null };
const ordDauer = () => { const z = ordLauf.zeiten, l = z.slice(-21); if (l.length < 6 || l[l.length - 1] - z[0] < 5000) return ''; const s1 = (l[l.length - 1] - l[0]) / (l.length - 1) * (ordLauf.n - ordLauf.weg) / 1000; return s1 < 60 ? ' · gleich fertig' : ` · etwa ${s1 < 5400 ? Math.round(s1 / 60) + ' min' : Math.floor(s1 / 3600) + ' h ' + Math.round(s1 % 3600 / 60) + ' min'}`; };
function ordLaufZeigen(){ const l = ordLauf, f = document.querySelector('form[data-form=ordner].laeuft'), rest = l.n - l.weg, halt = !!(l.steuer && l.steuer.halt), steht = Math.floor((Date.now() - (l.zeiten[l.zeiten.length - 1] || Date.now())) / 1000); let m = $('ord-lauf');
  if (!l.an) { if (m) m.remove(); return; }
  const satz = (halt ? 'Hält nach diesem Brief an' : `noch ${rest} von ${l.n}`) + (halt ? '' : steht > 20 ? ` · dieser Brief dauert schon ${steht} s` : ordDauer());
  if (!f) { if (!m) { m = document.createElement('div'); m.id = 'ord-lauf'; m.className = 'kopie-meldung'; m.setAttribute('role', 'status'); document.body.append(m); } m.innerHTML = `<span><b>Legt ab</b> · ${satz}</span>${halt ? '' : '<button class="knopf hell klein" data-a="ord-halt">Anhalten</button>'}`; return; }
  if (m) m.remove(); const o = f.querySelector('[data-ord-lauf]'); o.hidden = false; f.querySelector('[data-ord-rest]').textContent = satz; const b = o.querySelector('.ord-balken'); b.setAttribute('aria-valuemax', l.n); b.setAttribute('aria-valuenow', l.weg); b.firstChild.style.width = (l.weg / l.n * 100).toFixed(1) + '%';
  f.querySelector('[data-ord-legen]').textContent = halt ? 'Hält an …' : `Legt ab … noch ${rest}`; f.querySelector('[data-ord-zahl]').textContent = `${l.gefunden} gefunden · ${l.da} abgelegt`; }
/* Nach jedem Brief: ✓ an der Zeile, dann verlässt sie die Liste. Gescheitertes bleibt stehen. */
function ordBriefFertig(name, da){ const l = ordLauf; l.weg++; if (da) l.da++; l.zeiten.push(Date.now()); if (l.hg) l.hg.stand(`noch ${l.n - l.weg} von ${l.n}`, l.weg, l.n); const z = document.querySelector(`form[data-form=ordner].laeuft .ordzeile[data-ord="${CSS.escape(name)}"]`);
  if (z && da) { z.classList.add('liegt'); setTimeout(() => z.remove(), 700); } else if (z) z.classList.add('blieb'); ordLaufZeigen(); }
function ordLaufAn(f, n, steuer){ Object.assign(ordLauf, { an:true, n, gefunden:f.querySelectorAll('.ordzeile').length, weg:0, da:0, zeiten:[Date.now()], steuer }); f.classList.remove('nur-offene'); f.classList.add('laeuft');
  f.querySelectorAll('input,select,button').forEach(x => { x.disabled = true; }); f.querySelectorAll('[data-ord-weg],[data-ord-offene],[data-ord-akten]').forEach(x => { x.hidden = true; });
  const ab = f.querySelector('[data-ord-ab]'); ab.disabled = false; ab.dataset.a = 'ord-halt'; ab.textContent = 'Anhalten'; clearInterval(ordLauf.uhr); ordLauf.uhr = setInterval(ordLaufZeigen, 1000); ordLauf.hg = hintergrund('ablegen', 'Private Akte legt ab', () => { steuer.halt = true; ordLaufZeigen(); }); ordLaufZeigen(); }
function ordLaufAus(){ if (ordLauf.hg) { ordLauf.hg.ende(); ordLauf.hg = null; } clearInterval(ordLauf.uhr); ordLauf.an = false; ordLauf.steuer = null; ordLaufZeigen(); }
A['ord-halt'] = e => { if (!ordLauf.steuer) return; ordLauf.steuer.halt = true; e.disabled = true; ordLaufZeigen(); };
new MutationObserver(() => { if (ordLauf.an) ordLaufZeigen(); }).observe($('fensterort'), {childList:true}); // Fenster zu: die Zeile unten übernimmt sofort
document.addEventListener('visibilitychange', () => { if (!document.hidden && ordLauf.an) ordLaufZeigen(); }); // zurück aus dem Standby: der Stand stimmt gleich
A['ord-wo'] = e => { ordFertigZu(); zu(); if ($('rahmenort').innerHTML) rahmenZu(); s.frage = ''; s.bereich = null; s.ansicht = 'start'; zeigen(); A['echt-bereich'](e); };
/* Antwort an den Datei-Organizer (0.9.68, sein Stand 0.4.60): er nimmt aus seiner Liste, was die Akte als „abgelegt“ meldet – samt eigener Kopie und getrenntem Brief. Darum antwortet die Akte
   erst, wenn das Fenster zu ist, und je Datei: abgelegt, nicht angehakt oder gescheitert. Bis 0.9.67 kam „angenommen“ schon beim Öffnen des Fensters. */
const ordAntwort = { offen:null };
function ordAntworten(){
  const o = ordAntwort.offen; if (!o || ord.laeuft || document.querySelector('form[data-form=ordner]')) return; ordAntwort.offen = null;
  const lage = new Map(o.stuecke.map(x => [x.name, x])), je = o.dateien.map(x => { const n = String(x.pfad).replace(/\//g, '∕'), t = lage.get(n), da = o.da.has(n), schon = da && o.schon.has(n); /* 0.9.70: „lag schon da“ ist nicht „neu abgelegt“ – der Organizer (ab 0.4.62) behält den Brief dann, bis man es bestätigt */
    return { pfad:x.pfad, name:String(x.pfad).split('/').pop(), stand:da ? 'abgelegt' : t && t.bestaetigt === false ? 'unbestaetigt' : 'fehler',
      ...(schon ? { schonDa:true } : {}), text:schon ? 'Lag schon in der Privaten Akte.' : da ? '' : o.nicht.has(n) ? 'ließ sich nicht ablegen' : !t ? 'nicht angekommen' : t.bestaetigt === false ? t.offen : t.doppelt ? 'liegt doppelt im Stapel' : t.zuGross ? 'zu groß' : o.gelegt ? 'nicht angehakt' : 'abgebrochen' }; });
  const n = je.filter(x => x.stand === 'abgelegt').length, alle = n === je.length;
  o.senden(!!n && (alle || !o.nurGanz), `${n} von ${je.length} in der Privaten Akte abgelegt.${alle ? '' : ' Die übrigen bleiben im Organizer.'}`, je);
}
new MutationObserver(ordAntworten).observe($('fensterort'), {childList:true});
document.addEventListener('submit', async ev => { const f = ev.target; if (f.dataset.form !== 'ordner') return; ev.preventDefault();
  if (ord.laeuft) return; const an = new Set([...f.querySelectorAll('input[name=d]:checked')].map(i => i.value));
  const auswahl = [...f.querySelectorAll('select[name=b]')].filter(sel => an.has(sel.dataset.name)).map(sel => ({name:sel.dataset.name, bereich:echtBereich(sel.value)}));
  if (!auswahl.length) { toast('Keine Datei gewählt.'); return; }
  ord.laeuft = true; const knopf = f.querySelector('button[type=submit]'); knopf.disabled = true;
  try {
    // Runde 2.28.124 (wie FA #419): die Annahme ist EINE benannte Zeile „Aus dem Organizer übernehmen · k von n“ (Punkte sofort am Knopf).
    const zeile = t => { const o = $('ord-stand'); if (o) o.textContent = t; };
    zeile(`Aus dem Organizer übernehmen · 0 von ${auswahl.length}`);
    // Aus dem Pro-Tresor in Häppchen (0.9.68): jedes liegt fertig in der Akte (samt „Akte für alle“), bevor seine Marken gesetzt werden. Endet die App mittendrin, kommt genau der Rest beim nächsten Mal wieder.
    const tr = !!tresorEing.fuer && tresorEing.fuer === ord.stuecke, n = auswahl.length, happen = tr ? TRESOR_HAPPEN : n, reihe = T().organizer.reihe(auswahl);
    if (!ord.offeneAkten) ord.offeneAkten = await T().organizer.offeneAkten();
    const lauf = {zugeordnet:new Set(), neueAkten:ordNeueAkten(f).map(x => x.name).filter(x => !ord.aktenAus.has(x)), halt:false, je:ordBriefFertig}; // für die ganze Übergabe, nicht je Häppchen
    const r = {abgelegt:0, schonDa:0, aktualisiert:0, fehler:[], nicht:[], ids:[], akten:[], schon:[], offen:[], aktenNeu:0}; let aid = null, halt = false;
    const akteName = (f.akte && f.akte.value || '').replace(/\s+/g, ' ').trim(), stuecke = ord.stuecke; ordLaufAn(f, n, lauf);
    for (let i = 0; i < n && !halt; i += happen) { const teil = reihe.slice(i, i + happen);
      const x = await T().organizer.uebernehmen(teil, fertig => zeile(`Aus dem Organizer übernehmen · ${Math.min(i + fertig + 1, i + teil.length)} von ${n}`), lauf);
      const oa = ordAntwort.offen; if (oa) { oa.gelegt = true; for (const y of teil) (x.nicht.includes(y.name) ? oa.nicht : oa.da).add(y.name); for (const y of x.schon || []) oa.schon.add(y.datei); }
      for (const k of Object.keys(r)) if (Array.isArray(r[k])) r[k].push(...(x[k] || []).filter(y => k !== 'akten' || !r.akten.includes(y))); else r[k] += x[k] || 0;
      if (akteName && x.ids.length) { if (!aid) { await echtLaden(); const da = AK().akten.find(a => gleichName(a.titel, akteName)); aid = da ? da.id : await T().akten.akteAnlegen(akteName, null); }
        for (const id of x.ids) await T().akten.zuordnenAendern(id, {aktenDazu:[aid]}); } /* 0.9.58: nur dazu – vorher löste „Akte für alle“ die Akte des Vorgangs, Personen und Absender */
      if (tr) { await tresorQuittieren(teil.map(y => y.name).filter(y => !x.nicht.includes(y))); halt = x.nicht.length === teil.length && i + happen < n; } if (lauf.halt && (x.offen.length || i + happen < n)) halt = true; } // ging gar nichts (Tresor gesperrt, SD-Karte weg): anhalten, der Rest bleibt im Tresor
    // Nicht Angehaktes ist damit entschieden. Im Organizer noch nicht Bestätigtes (3c) und Gescheitertes bleibt samt Sortierung im Fach und kommt beim nächsten Holen wieder.
    if (tr && !halt) { const gewaehlt = new Set(auswahl.map(x => x.name)), offen = new Set(stuecke.filter(x => x.bestaetigt === false).map(x => x.name));
      await tresorQuittieren([...tresorEing.da.keys()].filter(x => !gewaehlt.has(x) && !offen.has(x)), true, (k, von) => zeile(`Nicht Angehaktes im Pro-Tresor abhaken · ${k} von ${von}`)); }
    const da = r.abgelegt + r.schonDa, rest = n - da, angehalten = halt && lauf.halt ? `${da} von ${n} abgelegt. ${rest === 1 ? 'Der letzte bleibt' : `Die übrigen ${rest} bleiben`} ${!tr ? 'im Ordner bzw. im Organizer.' : tresorEing.daEinmal ? 'im anderen Tresor – „Einmal aus einem anderen Tresor holen“ bringt sie.' : 'im Pro-Tresor und kommen beim nächsten Holen.'}` : '';
    ordLaufAus(); if (document.querySelector('form[data-form=ordner].laeuft')) zu(); await echtLaden(); ordFertig(r, {angehalten}); sichernNachAblegen().catch(() => {}); bedVorrechnen();
    if (angehalten) toast(`Angehalten. ${da} von ${n} abgelegt.`); else toast(`${r.schonDa ? '✓ ' + (r.abgelegt + r.schonDa) + ' von ' + auswahl.length + ' in der Privaten Akte abgelegt.' : r.abgelegt + ' ' + (r.abgelegt === 1 ? 'Datei liegt' : 'Dateien liegen') + ' in der Akte.'}${r.schonDa ? ` ${r.schonDa} schon in der Akte – Angaben aktualisiert.` : ''}${r.aktenNeu ? ` ${r.aktenNeu} ${r.aktenNeu === 1 ? 'Mappe' : 'Mappen'} neu angelegt.` : ''}${r.fehler.length ? ` Nicht geklappt: ${r.fehler[0]}${r.fehler.length > 1 ? ' und ' + (r.fehler.length - 1) + ' weitere' : ''}.${tr ? ` ${n - r.abgelegt - r.schonDa} ${n - r.abgelegt - r.schonDa === 1 ? 'bleibt' : 'bleiben'} ${tresorEing.daEinmal ? 'im anderen Tresor. „Einmal aus einem anderen Tresor holen“ bringt den Rest.' : `im Pro-Tresor und ${n - r.abgelegt - r.schonDa === 1 ? 'kommt' : 'kommen'} wieder.`}` : ''}` : ''}`);
  } catch (err) { ordLaufAus(); if (f.isConnected) { if (f.classList.contains('laeuft')) fOrdner(); else knopf.disabled = false; } toast(fehlerText(err)); } finally { ordLaufAus(); ord.laeuft = false; ordAntworten(); tresorEinmalZu(); }
});
/* ---------- Lesen, darin suchen, markieren (0.9.59): die Dokumentansicht (dokument.js) ersetzt das frühere Lese-Fenster (0.4.7) ---------- */
const lesWoerter = q => (T().inhaltsWoerter(q).length ? T().inhaltsWoerter(q) : q.split(/\s+/).filter(Boolean)).map(w => w.toLowerCase());
const fLeser = (id, seite, frage) => window.PADok ? window.PADok.auf(id, seite, frage) : Promise.resolve();
Object.assign(A, { leser: e => fLeser(e.dataset.id, e.dataset.seite, e.dataset.seite ? s.frage : '') });
Object.assign(A, {
 'echt-neu': () => { zu(); $('echt-datei').click(); },
 'echt-auf': e => { if (!e.closest('.ereihe')) return fEcht(e.dataset.id, e.dataset.seite); A['echt-auge'](e); },
 'echt-auge': e => { const id = e.dataset.id; echt.sb = echt.sb === id ? null : id; echt.vor = null; echt.stift = null; mainZeigen(); if (echt.sb) reiheInsBild(id); },
 'echt-stift': e => { const id = e.dataset.id; if (e.closest('form[data-form=zuordnen]')) { e.closest('form').dataset.fertig = '1'; angefangenWeg(); if (e.closest('.fenster')) return zu(); } echt.stift = echt.stift === id ? null : id; if (echt.stift) echt.sb = null; mainZeigen(); if (echt.stift) reiheInsBild(id); },
 'echt-vollbild': e => vollbildAuf(e.dataset.id),
 'vollbild-zu': () => vollbildZu(),
 'echt-vorschau': e => { const id = e.dataset.id; echt.vor = echt.vor === id ? null : id; mainZeigen(); if (echt.vor) echtVorschau(id); },
 'ki-sort': () => { kiVerdecken = []; fKiSort(); },
 'ki-lehr': async () => { const name = `lehrfaelle-private-akte-${new Date().toISOString().slice(0, 10)}.json`;
   try { const ok = await geben(new Blob([localStorage.getItem('pa-lehrfaelle') || '[]'], { type: 'application/json' }), name); $('ki-info').textContent = ok ? `${name} gespeichert.` : 'Nicht gespeichert.'; } catch { $('ki-info').textContent = 'Nicht gespeichert.'; } },
 'ki-auftrag': async e => { e.disabled = true; const ids = [...document.querySelectorAll('[data-kiwahl]:checked')].map(x => x.dataset.kiwahl);
   // Klaus 30.11. (Tablet stürzte ab 33 Dateien ab): höchstens 20 je Auftrag, je Unterlage die ersten 3000 Zeichen; der Rest kommt mit dem nächsten Auftrag.
   const alle = (echt.liste || []).filter(d => ids.includes(d.id)), rest = Math.max(0, alle.length - 20);
   const st = alle.slice(0, 20).map(d => ({ id: d.id, text: d.textAuszug || '', absender: echtAbsender(d) || undefined }));
   const rf = !!$('ki-rueckfragen')?.checked; try { localStorage.setItem('pa_ki_rueckfragen', rf ? 'an' : 'aus'); } catch { /* nur jetzt */ }
   try { const r = await T().kisort.auftrag(st, { rueckfragen: rf, verdecken: kiVerdecken }); kiText = r.text; kiVerdecken = r.verdeckt; kiListe(r.liste); $('ki-weiter').hidden = false; $('ki-sieht').value = r.text;
     $('ki-wer').hidden = !r.wer.length; $('ki-wer-zahl').textContent = r.wer.length ? `(${r.wer.length})` : ''; $('ki-wer-liste').innerHTML = r.wer.map(([t, w]) => `<li><code>${esc(t)}</code> = ${esc(w)}</li>`).join(''); $('ki-info').textContent = `${rest ? `Teil: ${st.length} von ${alle.length} · ` : ''}${r.anzahl} pseudonymisiert${r.liste.length ? ` · ${r.liste.length} nicht an die KI gegangen (Liste unten)` : ''}${r.ohneText ? ` · ${r.ohneText} ohne lesbaren Text` : ''}. Namen, Anschriften und Nummern sind Platzhalter, Firmen bleiben lesbar.`; e.disabled = false; }
   catch (err) { $('ki-info').textContent = fehlerText(err); e.disabled = false; } },
 'ki-auch-verdecken': () => { try { kiVerdecken = [...new Set([...kiVerdecken, ...JSON.parse($('ki-zurueck').dataset.werte || '[]')])]; } catch { /* Liste fehlt */ } document.querySelector('[data-a=ki-auftrag]')?.click(); },
 'ki-ziel': async e => { if (!await window.PAFremdFrage(kiText)) { $('ki-info').textContent = T().fremd.nein; return; } let ok = true; try { await navigator.clipboard.writeText(kiText); } catch { ok = false; } $('ki-info').textContent = ok ? 'Auftrag kopiert – bei der KI einfügen und senden, dann die Antwort hier einfügen.' : 'Kopieren ging nicht – „Als Datei“ nehmen.'; if (e.dataset.url) window.open(e.dataset.url, '_blank', 'noopener,noreferrer'); },
 'ki-datei': async () => { if (!await window.PAFremdFrage(kiText)) { $('ki-info').textContent = T().fremd.nein; return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([kiText], { type: 'text/markdown;charset=utf-8' })); a.download = 'Sortieren-Private-Akte.md'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); },
 'ki-lesen': () => { const r = T().kisort.lesen($('ki-antwort').value || ''); for (const v of r.vorschlaege) if (v.docId) kiv.set(v.docId, v); kivMerken();
   $('ki-meldungen').innerHTML = r.meldungen.slice(0, 12).map(m => `<li>${esc(m)}</li>`).join('');
   const fehlt = T().kisort.fehlend().length;
   if (r.vorschlaege.length && !fehlt) { zu(); toast(`${r.vorschlaege.length} Vorschläge der KI stehen gelb im Eingang.${r.meldungen.length ? ` Hinweis: ${r.meldungen[0]}${r.meldungen.length > 1 ? ` (+${r.meldungen.length - 1})` : ''}` : ''}`); zeigen(); }
   else if (r.vorschlaege.length) { $('ki-antwort').value = ''; const k = document.querySelector('.fenster [data-ki-nachfordern]'); if (k) k.outerHTML = kiNachKnopf(); else $('ki-antwort').nextElementSibling.insertAdjacentHTML('beforeend', kiNachKnopf());
     $('ki-info').textContent = `${r.vorschlaege.length} Vorschläge gelesen. Noch ohne Plan: ${fehlt} – „Fehlende nachfordern“.`; zeigen(); }
   else $('ki-info').textContent = 'Kein brauchbarer Sortierplan in der Antwort.'; },
 'ki-nach': async () => { const t = T().kisort.nachfrage(); if (!t) return; let ok = true; try { await navigator.clipboard.writeText(t); } catch { ok = false; }
   const n = T().kisort.fehlend().length, i = $('ki-info'), satz = ok ? `Nachfrage kopiert (${n} fehlen). Bei der KI einfügen und senden, die Antwort hier einfügen und „Plan lesen“.` : t;
   if (i && document.querySelector('.fenster.kisort, .kisort')) i.textContent = satz; else { fKiSort(); $('ki-info').textContent = satz; } },
 'ki-alles': async e => { e.disabled = true; let n = 0; const fehl = [];
   const fertig = [];
   for (const d of kivOffen()) { const v = kiv.get(d.id); if (!kivAn(v)) continue; try { await kiUebernehmen(d, v); fertig.push(v); n++; } catch (err) { fehl.push(fehlerText(err)); } }
   try { await kiFertig(fertig); } catch (err) { fehl.push(fehlerText(err)); }
   kivMerken(); await echtLaden(); toast(`${n} übernommen${fehl.length ? ` · ${fehl.length} nicht: ${fehl[0]}` : ''}.`); },
 'ki-eins': async e => { const d = (echt.liste || []).find(x => x.id === e.dataset.id), v = kiv.get(e.dataset.id); if (!d || !v) return; e.disabled = true;
   try { await kiUebernehmen(d, v); await kiFertig([v]); kivMerken(); await echtLaden(); toast('Übernommen – fertig eingeordnet.'); } catch (err) { toast(fehlerText(err)); e.disabled = false; } },
 'ki-weg': e => { kiv.delete(e.dataset.id); kivMerken(); zeigen(); },
 'ki-akte': async e => { const d = (echt.liste || []).find(x => x.id === e.dataset.id), v = kiv.get(e.dataset.id); if (!d || !v?.akte) return; e.disabled = true;
   try { const p = (AK().personen.find(x => v.personen.some(n => gleichName(n, x.name))) || {}).id || null;
     const akte = AK().akten.find(a => gleichName(a.titel, v.akte))?.id || await T().akten.akteAnlegen(v.akte, p);
     await T().akten.zuordnenAendern(d.id, { aktenDazu: [akte] });
     await kiUebernehmen(d, v); await kiFertig([v]); kivMerken(); await echtLaden(); toast(`In der Mappe „${v.akte}“.`); } catch (err) { toast(fehlerText(err)); e.disabled = false; } },
 'ord-beide': e => { (ord.beide ||= []).push(e.dataset.name); const z = document.querySelector(`[data-ord-aehnlich="${CSS.escape(e.dataset.name)}"]`); if (z) z.remove(); },
 'ord-weglassen': e => { const h = document.querySelector(`.ordzeile[data-ord="${CSS.escape(e.dataset.name)}"] input[name=d]`); if (h) { h.checked = false; h.dispatchEvent(new Event('change', {bubbles:true})); } const z = document.querySelector(`[data-ord-aehnlich="${CSS.escape(e.dataset.name)}"]`); if (z) z.remove(); },
 'ord-loeschen': async e => { const name = e.dataset.name; const tr = !!tresorEing.fuer && tresorEing.fuer === ord.stuecke; ord.stuecke = ord.stuecke.filter(x => x.name !== name); ord.aehnlichFuer = ord.stuecke; if (tr) tresorEing.fuer = ord.stuecke;
   const z = document.querySelector(`.ordzeile[data-ord="${CSS.escape(name)}"]`); if (z) z.remove();
   if (tr) { await tresorQuittieren([name], true); ordLegenZaehlen(document.querySelector('form[data-form=ordner]')); }
   toast(`„${name.replace(/∕/g, '/')}“ gelöscht – kommt nicht in die Akte.`); },
 'aehnlich-auge': e => vollbildAuf(e.dataset.id),
 'aehnlich-beide': e => { const l = beideLesen(); if (!l.includes(e.dataset.id)) l.push(e.dataset.id); try { localStorage.setItem(BEIDE, JSON.stringify(l.slice(-2000))); } catch { /* gilt bis zum Neuladen */ } const id = e.dataset.id; document.querySelectorAll('.eaehnlich[data-aehnlich]').forEach(z => { if (z.dataset.aehnlich === id || ((echt.aehnlich || {})[z.dataset.aehnlich] || {}).id === id) z.remove(); }); toast('Beide bleiben in der Akte.'); },
 'aehnlich-loeschen': e => A['echt-muell'](e),
 'echt-muell': e => { const d = (echt.liste || []).find(x => x.id === e.dataset.id); if (d && confirm(`„${echtTitel(d)}“ aus der Akte nehmen?`)) A['echt-raus'](e); },
 'echt-teilen': async e => {
   try { const f = await T().dateiHinaus(e.dataset.id); if (await nativUebergeben(f, true)) return;
     if (navigator.canShare && navigator.canShare({files:[f]})) { await navigator.share({files:[f], title:f.name}); return; }
     await geben(f, f.name);
   } catch (err) { if (err && err.name !== 'AbortError') toast(fehlerText(err)); } },
 'echt-oeffnen': async e => {
   try { const f = await T().dateiHinaus(e.dataset.id); if (await nativUebergeben(f, false)) return; if (nativSpeichern()) { await geben(f, f.name); return; } const url = URL.createObjectURL(f), a = document.createElement('a');
     a.href = url; a.target = '_blank'; a.rel = 'noopener'; if (!/^(application\/pdf|image\/|text\/plain)/.test(f.type)) a.download = f.name;
     document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
   } catch (err) { toast(fehlerText(err)); } },
 'echt-raus': async e => {
   if (echt.laeuft) return; echt.laeuft = true;
   try { const erg = await T().herausnehmen(e.dataset.id); zu(); await echtLaden(); toast(erg.fehler.length ? erg.fehler[0] : 'Aus der Akte genommen.'); }
   catch (err) { toast(fehlerText(err)); } finally { echt.laeuft = false; } }
});
/* Klaus 30.11.2026: die Sortierung des Datei-Organizers (organizer-index.json, auch „… (1).json“) ist nie eine Unterlage – erkannt am Inhalt. */
async function istOrganizerSortierung(f){
  if (!/\.json$/i.test(f.name) || f.size > 64 * 1024 * 1024) return false;
  try { return JSON.parse(await f.text())?.format === 'datei-organizer-index'; } catch { return false; }
}
const SORTIERUNG_HINWEIS = 'Das ist die Sortierung aus dem Datei-Organizer, keine Unterlage. Leg den ganzen Ordner über Importieren › „Ordner in die Akte legen“ hinein – die Sortierung kommt dann mit.';
document.addEventListener('change', async ev => { if (ev.target.id === 'echt-datei' && ev.target.files[0]) { const f = ev.target.files[0]; ev.target.value = ''; if (await istOrganizerSortierung(f)) { toast(SORTIERUNG_HINWEIS); return; } fEchtNeu(f); } });
document.addEventListener('submit', async ev => {
  const f = ev.target; if (f.dataset.form !== 'echt') return; ev.preventDefault();
  if (echt.laeuft || !echt.datei) return; echt.laeuft = true;
  const knopf = f.querySelector('button[type=submit]'); knopf.disabled = true;
  try {
    // Text lesen, bevor abgelegt wird (PDF: Textebene, Foto und Scan: Texterkennung auf dem Gerät) – der Auszug liegt dann an der
    // Unterlage und die Suche findet sie über ihren Inhalt. Klappt das Lesen nicht, wird trotzdem abgelegt.
    let gelesen = {text:'', art:''};
    if (T().textLesbar(echt.datei)) { const alt = knopf.textContent; knopf.textContent = 'Text wird gelesen …'; try { gelesen = await T().textLesen(echt.datei); } catch (e) { gelesen = {text:'', art:'fehler'}; } knopf.textContent = alt; }
    const d = await T().ablegen(echt.datei, {bereich:echtBereich(f.bereich.value), datum:f.datum.value || null, titel:f.titel.value.trim(), notiz:null, text:gelesen.text});
    const lesbar = T().textLesbar(echt.datei);
    try { await zuordnenSpeichern(f, d.id); } catch (err) { toast(fehlerText(err)); }
    echt.datei = null; zu(); await echtLaden(); toast(`„${echtTitel(d)}“ liegt in ${d.category}.${gelesen.text ? ' Text gelesen – die Suche findet auch den Inhalt.' : lesbar ? ' Kein Text erkannt.' : ''}`);
  } catch (err) { knopf.disabled = false; toast(fehlerText(err)); } finally { echt.laeuft = false; }
});

/* Datei hinausgeben: im Browser als Download; in der Pro-App (Android/Windows) über „Speichern unter …“ des Geräts (DoDateien aus dem
   Klon des Datei-Organizers) – die WebView der App kennt keinen Download. */
/* Öffnen und Teilen in der Android-App (Klaus 21.11., Bilder vom Tablet: bei einer HTML-Datei boten „Öffnen“ und „Teilen“ nur „Speichern“ an):
   über ProFiles aus dem Klon Private Brain Pro – „Öffnen“ = Androids „Öffnen mit“ (z. B. Chrome), „Teilen“ = Teilen-Fenster des Geräts.
   Bis 16 MB (Grenze des Klons); größer oder ohne die App: wie bisher. */
const nativDateien = () => { const c = window.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.ProFiles && c.Plugins.ProFiles.open ? c.Plugins.ProFiles : null; };
async function nativUebergeben(f, teilen){
  const p = nativDateien(); if (!p || f.size > 16 * 1024 * 1024) return false;
  const data = await new Promise((ok, nein) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => nein(r.error); r.readAsDataURL(f); });
  try { await p[teilen ? 'share' : 'open']({data, name:f.name}); return true; } catch { return false; }
}
const nativSpeichern = () => { const c = window.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.DoDateien && c.Plugins.DoDateien.speichern ? c.Plugins.DoDateien : null; };
async function geben(blob, name){
  const n = nativSpeichern();
  if (n) {
    const b = new Uint8Array(await blob.arrayBuffer()); let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
    const r = await n.speichern({ name, mime: blob.type || 'application/octet-stream', data: btoa(t) }); return !!(r && r.gespeichert);
  }
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); return true;
}
/* ---------- Tresor exportieren / importieren: die Vollsicherung der Familienakte (verschlüsselter Ordner an einem gewählten Ort) ---------- */
const sich = { art:null, notfallblatt:'', ordner:'', blattName:'' };
/* Wohin zuletzt exportiert wurde – nur zum Wiederfinden gemerkt (der Browser nennt den Namen des gewählten Ordners, nicht den ganzen Pfad). */
const EXPORT_MERKER = 'private-akte-letzter-export';
/* Gezählt werden Unterlagen (0.9.85): eine Unterlage hat oft mehrere Dateien, die größere Zahl sah nach Doppelten aus. */
const inhaltZahl = x => x.unterlagen ? `${x.unterlagen} ${x.unterlagen === 1 ? 'Unterlage' : 'Unterlagen'}` : `${x.dateien} ${x.dateien === 1 ? 'Datei' : 'Dateien'}`;
const letzterExport = () => { try { return JSON.parse(localStorage.getItem(EXPORT_MERKER) || 'null'); } catch { return null; } };
/* P1/P11 (Klaus 02.12.): ein Backup ist nötig, wenn es keins der letzten 30 Tage gibt UND sich seitdem etwas geändert hat. „Nein, heute
   nicht“ blendet die Pille für diese Sitzung aus; beim nächsten Start ist sie wieder rot. Ein angefangenes Backup wird gemerkt
   (pa_backup_laeuft) – kommt es nicht zu Ende, sagt die App es beim nächsten Öffnen. */
const BACKUP_LAEUFT = 'pa_backup_laeuft';
const akteStand = () => { const l = echt.liste || []; return {n: l.length, neu: l.reduce((m, d) => String(d.addedAt || '') > m ? String(d.addedAt || '') : m, '')}; };
function backupNoetig(){ const l = letzterExport(); if (!l) return true;
  const frisch = (Date.now() - new Date(l.erstellt).getTime()) < 30 * 864e5, st = akteStand();
  const geaendert = l.stand ? (l.stand.n !== st.n || l.stand.neu !== st.neu) : st.neu > String(l.erstellt);
  return !frisch && geaendert || (!frisch && !l.stand); }
const backupHeuteNicht = () => { try { return sessionStorage.getItem('pa_backup_nein') === '1'; } catch { return false; } };
const uhr = iso => new Date(iso).toLocaleString('de-DE', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'});
const zugangFehler = e => /PASSWORT_FALSCH/.test(e && e.message) ? 'Das Passwort oder der Notfallschlüssel passt nicht zu dieser Sicherung.' : /PASSWORT_FEHLT/.test(e && e.message) ? 'Diese Sicherung ist verschlüsselt. Bitte das Passwort eintragen.' : e && e.name === 'AbortError' ? '' : fehlerText(e);
/* Tresor & Sicherung an einem Ort (Klaus 01.12.: „alle Punkte, die mit Einstellungen zu tun haben … Tresoreinrichtung in Import ist irritierend“;
   „App-Tresor oder Pro-Tresor – ich wüsste nicht, welchen ich wählen sollte“). Ein Fenster, von oben nach unten: wo die Akte liegt (fest, keine
   Wahl), der Pro-Tresor (nur App: Briefkasten der anderen Pro-Apps, verbinden/entsperren/holen), die Kopie, das Backup. Erreichbar über den Schild-Knopf,
   „Der Tresor“ und „Sicherung“ in „Wo liegt was?“. */
const tz = { zustand:null };
async function tresorZustand(){ const t = paTresor(); if (!t) { tz.zustand = null; return; } try { tz.zustand = await t.zustand(); } catch { tz.zustand = {status:'nicht_erreichbar'}; } }
function proTeil(){
  if (!paTresor()) return '';
  const z = tz.zustand || {status:'getrennt'}, ort = z.ort ? esc(z.ort) : 'Family_Projekt_de';
  const [stand, knopf] = z.status === 'offen' ? [`verbunden · ${ort}<span class="tr-kennung">${tresorKennung(z.kennung)}</span>`, `<button class="knopf hell" data-a="tresor-holen">Jetzt holen</button>`]
    : z.status === 'gesperrt' ? [`gesperrt · ${ort}`, `<button class="knopf gruen" data-a="pro-entsperren">Entsperren</button>`]
    : z.status === 'nicht_erreichbar' ? [`<b class="warn">nicht erreichbar</b> · ${ort} (SD-Karte drin?)`, `<button class="knopf hell" data-a="pro-verbinden">Neu verbinden</button>`]
    : ['noch nicht verbunden', `<button class="knopf gruen" data-a="pro-verbinden">Verbinden</button>`];
  return `<h3 class="tr-h">Pro-Tresor <small>Briefkasten der anderen Pro-Apps</small></h3><div class="liste"><div class="zeile" id="pro-tresor"><span class="art">${ic('ordner')}</span><span class="mitte"><strong>${stand}</strong><small style="white-space:normal">Datei-Organizer Pro und andere legen hier ab, die Akte holt es in den Eingang. Die Akte selbst liegt nicht dort. <b data-pro-sichern>Zum Sichern nicht nötig.</b></small></span></div></div>
   ${tresorEing.stoerung && z.status === 'offen' ? `<p class="ord-weg" data-pro-stoerung><b>${esc(tresorEing.stoerung)}</b></p>` : ''}${tresorEing.fachFehlt && z.status === 'offen' ? '<p class="ord-weg" data-pro-fach>In diesem Tresor hat noch keine App etwas für die Private Akte abgelegt.</p>' : ''}${z.status === 'offen' ? befundZeile() : ''}<div class="reihe">${knopf}<button class="knopf hell" data-a="tresor-einmal">${EINMAL_TEXT}</button></div>`;
}
/* ⓘ (i im Kreis, Ein Arbeitsplatz 04.12.2026): Erklärungen nur hinter diesem Zeichen, kein Kasten im Kasten. */
const infoI = (t, wo) => `<details class="pa-info" data-info${wo ? `="${wo}"` : ''}><summary aria-label="Erklärung">ⓘ</summary><p>${esc(t)}</p></details>`;
const BACKUP_INFO = 'Du wählst nur den Speicher – SD-Karte, Stick oder Festplatte. Die App legt dort den Ordner „Private-Akte-Backup“ an und darin je Backup einen Ordner mit Datum. Am besten ein anderer Datenträger als der, auf dem die App arbeitet: fällt einer aus, ist der andere noch da. Von Gerät zu Gerät geht es über das Backup.';
/* „Tresor & Sicherung“ einfach (0.9.37, Klaus 04.12.2026, wie Familienakte 2.28.102): EINE Karte – Ampel-Satz, hier arbeitest du, hierhin wird
   gesichert, zwei Knöpfe. Backup und Auto-Backup sind eine Sicherung (der „Zweite Ort“ des Klons: verschlüsselt, von selbst aktuell). Alles
   andere unter „Mehr Möglichkeiten“ (zu). `beheben` = der nächste Klick wird hervorgehoben (aus der roten Meldung oder der Pille). */
const sichDort = () => T() && T().kopie && T().kopie.dort ? T().kopie.dort() : null; /* ein anderes, abgeglichenes Gerät hat frisch gesichert (0.9.85) */
function sichAmpel(){
  const k = sich.kopie; if (sich.unlesbar) return { stufe:'hinweis', satz:'Die Einrichtung der Sicherung lässt sich gerade nicht lesen. Deine Sicherungen sind davon nicht betroffen.', ziel:'lesen' };
  if (T() && T().kopie && T().kopie.ampel) { try { return T().kopie.ampel(k); } catch { /* unten */ } }
  return !k ? {stufe:'leer', satz:'Noch kein Speicher für die Sicherung gewählt.', ziel:'waehlen'} : k.letzte && !k.letzte.ok ? {stufe:'rot', satz:`Sicherung auf „${k.name}“ nicht gelungen.`, ziel:'anderer'} : {stufe:'hinweis', satz:'Ob alles gesichert ist, ließ sich nicht nachsehen · Jetzt sichern', ziel:'jetzt'};
}
/* Wo liegt die Sicherung (0.9.70)? Datenträger zuerst, wie Android ihn nennt („Extreme SSD · Sicherung“); Windows den Pfad, der Browser verrät nur den Ordner. */
const sichWo = k => k ? k.wo || (/^[A-Za-z]:[\\/]/.test(k.ort || '') ? k.ort : k.name) : '';
/* Wie oft von selbst (0.9.92, Klaus: jeden Tag bis nur von Hand, ab Werk alle 3 Tage). Regeln und Wörter aus der Familienakte. */
const ABSTAND_INFO = () => { const K = T().kopie, rot = [...new Set(K.abstaende.map(a => a.rot).filter(Boolean))].map(t => `nach ${t} Tagen (${K.abstaende.filter(a => a.rot === t).map(a => a.text).join(', ')})`).join(', ');
  return `Gesichert wird nur, wenn sich etwas geändert hat, und nicht beim Öffnen, sondern wenn du die App verlässt. Kommen ${K.vieleNeu} oder mehr Unterlagen neu dazu, sichert sie gleich. Hat es nicht geklappt, versucht sie es spätestens am nächsten Tag wieder. Erst wird die neue Sicherung geschrieben und geprüft, dann die alte gelöscht. Rot wird es ${rot}. „Nur von Hand“: die App beginnt nie von selbst und erinnert nach ${K.handTage} Tagen ruhig daran. „Jetzt sichern“ geht immer.`; };
function abstandZeile(k){ const K = T().kopie, ab = K.naechste(k); return `<dt><label for="sich-abstand">Von selbst sichern</label></dt><dd data-sich-abstand="${esc(k.abstand)}"><select class="feld" id="sich-abstand" ${sichLauf.an ? 'disabled' : ''}>${K.abstaende.map(a => `<option value="${a.wert}" ${a.wert === k.abstand ? 'selected' : ''}>${esc(a.text)}</option>`).join('')}</select>${ab ? ` <small data-sich-naechste>nächste ab ${new Date(ab).toLocaleDateString('de-DE', { day:'2-digit', month:'2-digit' })}</small>` : ''}${infoI(ABSTAND_INFO(), 'abstand')}</dd>`; }
document.addEventListener('change', async e => { if (e.target.id !== 'sich-abstand') return; try { await T().kopie.abstandSetzen(e.target.value); } catch (err) { toast(`Die Wahl konnte nicht gespeichert werden. ${fehlerText(err)}`); } await kopieLaden(); einrNeu(); sichKarteNeu(); if (sichAmpel().stufe !== 'rot') kopieMeldung(null); });
function fSicherung(beheben){
  const kann = T() && T().sicherung.ordnerWaehlbar(), n = (echt.liste || []).length, app = !!paTresor() || (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const k = sich.kopie, am = sichAmpel(), l = letzterExport(), ziel = beheben ? am.ziel : '';
  const hin = (z, t) => ziel === z ? `<span class="beheben-satz" data-beheben-satz>${t}</span>` : '';
  const knoepfe = !kann ? '<p class="hinweis">Sichern geht in Chrome oder Edge und in der App.</p>'
    : sich.unlesbar ? '<div class="reihe"><button class="knopf gruen" data-a="export" data-sich-lesen>Noch einmal lesen</button></div>'
    : !k ? `<div class="reihe"><button class="knopf gruen${ziel === 'waehlen' ? ' beheben' : ''}" data-a="kopie-neu" data-sich-waehlen ${ziel === 'waehlen' ? 'data-beheben' : ''}>Speicher wählen</button>${hin('waehlen', 'Hier einen Speicher wählen – USB, Festplatte oder Tabletspeicher.')}</div>`
    : `<div class="reihe"><button class="knopf ${am.ziel === 'anderer' ? 'hell' : 'gruen'}${ziel === 'jetzt' ? ' beheben' : ''}" data-a="kopie-jetzt" data-sich-jetzt ${sichLauf.an ? 'disabled aria-busy="true"' : ''} ${ziel === 'jetzt' ? 'data-beheben' : ''}>${sichLauf.an ? '<span class="sich-rad" aria-hidden="true"></span> Sichert …' : 'Jetzt sichern'}</button><button class="knopf ${am.ziel === 'anderer' ? 'gruen' : 'hell'}${ziel === 'anderer' ? ' beheben' : ''}" data-a="kopie-ort-neu" data-kopie-anderer ${sichLauf.an ? 'disabled' : ''} ${ziel === 'anderer' ? 'data-beheben' : ''}>${am.ziel === 'anderer' && /^(ordner|freigabe)_fehlt$/.test(k.stand || '') ? 'Ordner neu wählen' : 'Anderen Speicher wählen'}</button>${hin('jetzt', 'Speicher einstecken, dann hier tippen.')}${hin('anderer', 'Hier einen anderen Speicher wählen.')}</div>`;
  fenster(`${fk('Tresor & Sicherung')}
   <section class="sich-karte" id="kopie" data-sich-karte data-stufe="${am.stufe}">
    <p class="sich-ampel s-${am.stufe}" data-sich-ampel role="status">${esc(am.satz)}</p>
    <dl class="sich-orte"><dt>Hier arbeitest du</dt><dd data-sich-hier>${app ? 'in der App auf diesem Gerät' : 'im Browser auf diesem Gerät'} · ${n} ${n===1?'Unterlage':'Unterlagen'}${infoI('Schalte am Gerät eine Bildschirmsperre mit PIN ein. Die Unterlagen liegen auf dem Gerät ohne eigenes Passwort der App.', 'sperre')}</dd>
     <dt>Hierhin wird gesichert</dt><dd><span data-sich-dort>${sich.unlesbar ? 'gerade nicht lesbar' : k ? esc(sichWo(k)) : 'noch kein Speicher gewählt'}</span>${infoI(KOPIE_WOHIN + ' Verschlüsselt mit deinem Passwort. Wischst du die App während einer Sicherung ganz weg, bricht sie ab; die alte bleibt.', 'kopie')}</dd>${k && !sich.unlesbar ? abstandZeile(k) : ''}</dl>
    ${am.ziel === 'fehlen' ? `<p class="sich-geraet" data-sich-fehlen>${SICH_FEHLEN}</p>` : ''}
    ${knoepfe}
    ${k && am.stufe !== 'gut' && k.geraet && k.geraet.ok ? `<p class="sich-geraet" data-sich-geraet>Auf dem Gerät liegt eine Kopie vom ${uhr(k.geraet.zeit)}. ${GERAET_NUR}</p>` : ''}
    ${k && (notfallOffen() || sich.notfall) ? '<div class="reihe" data-notfall-offen><span class="warn">Notfallschlüssel noch nicht bestätigt</span><button class="knopf hell klein" data-a="notfall-zeigen">Anzeigen</button></div>' : ''}
    ${k && sich.angefangen && sich.angefangen.length ? `<div class="reihe" data-sich-angefangen><span>${sich.angefangen.length === 1 ? 'Eine angefangene Sicherung' : `${sich.angefangen.length} angefangene Sicherungen`} von früher, unvollständig</span><button class="knopf hell klein" data-a="sich-reste-weg" ${sichLauf.an ? 'disabled' : ''}>Entfernen …</button></div>` : ''}
   </section>
   ${T() && T().briefe ? '<section class="sich-karte" id="briefe-karte">' + brTeil() + '</section>' : ''}
   ${proTeil()}
   <details class="sich-mehr" data-sich-mehr><summary>Mehr Möglichkeiten</summary>
    <h3 class="tr-h">Einzelnes Backup <small>die ganze Akte als Ordner, auf einem anderen Speicher</small>${infoI(BACKUP_INFO, 'backup')}</h3>
    <div class="liste">${l ? `<div class="zeile" id="letzter-export"><span class="mitte"><strong>Letztes Backup: ${uhr(l.erstellt)}</strong><small style="white-space:normal;overflow-wrap:anywhere">auf „${esc(l.ziel)}“ als „${esc(l.ordner)}“</small></span><span class="marke2 m-ok">${inhaltZahl(l)}</span></div>` : `<div class="zeile" id="letzter-export"><span class="mitte"><strong>Noch kein Backup</strong><small>Speicher wählen – SD-Karte, Stick oder Festplatte</small></span></div>`}</div>
    ${kann ? `<div class="reihe"><button class="knopf hell" data-a="sich-export">Backup erstellen</button><button class="knopf hell" data-a="sich-import">Backup einlesen</button>${k && k.verschluesselt ? '<button class="knopf hell" data-a="notfall-neu">Neuer Notfallschlüssel …</button>' : ''}${k ? '<button class="knopf hell" data-a="kopie-weg">Sicherung beenden</button>' : ''}<button class="knopf hell" data-a="akte-leeren">Akte leeren …</button></div>`
    : `<p class="hinweis">Dieser Browser kann keinen Ordner wählen. Ein Backup geht in Chrome oder Edge.</p>`}
   </details>`, 'tresorfenster');
  void brLesen(); void brFragen();
  const b = document.querySelector('#fensterort [data-beheben]'); if (b) { b.scrollIntoView({block:'center'}); try { b.focus({preventScroll:true}); } catch { /* ohne Fokus */ } }
}
/* ---------- Handy, Tablet und PC abgleichen (0.9.83) ----------
   Klaus 30.12.2026: „Es sollen auch die Dokumente synchronisiert werden.“ Ablauf und Schlüssel aus der Familienakte (src/briefe.ts), ab Werk aus, auf jedem Gerät eigens einzuschalten. Hier nur die Karte in „Tresor & Sicherung“ und wann
   nachgesehen wird. ⛔ Ohne den Code der App geht kein Brief hinaus; das prüft der Kern. */
const br = { s:null, form:'', neu:'', falsch:'', dabei:false, an:null }, B = () => T() && T().briefe;
const BR_INFO = 'Die Geräte verbindest du einmal: eines zeigt einen QR-Code, das andere scannt ihn. Ist es dein eigenes Gerät, wählst du „Mein Gerät: alles“. Ohne Kamera geht es mit einem Code zum Eintippen, dann schaltest du auf jedem Gerät noch „Auch Briefe und Dokumente“ ein. Beim ersten Mal gehen alle hinüber, danach nur Neues. Für die Briefe gibt dir die App einen eigenen Code. Lesbar steht er nur auf deinen Geräten; schreib ihn auf. Alles ist verschlüsselt, der Server löscht jeden Teil nach höchstens sieben Tagen. Gelöscht wird auf dem anderen Gerät nie etwas. Größere Mengen warten auf WLAN, außer du setzt „Auch über mobile Daten“. Fällt das WLAN mittendrin weg, hält der Abgleich an. Holen und Schicken laufen weiter, wenn der Bildschirm ausgeht. Ein Backup ersetzt das nicht.';
/* Gerätetest 01.01.2027: die Geräte waren verbunden, die Briefe aus; niemand sah, dass Termine so nie hinübergehen (Satz wie Familienakte 2.28.162) */
const BR_AUS = 'Ausgeschaltet: Briefe, Termine und Notizen bleiben auf diesem Gerät. Nur das Portemonnaie gleicht sich ab.';
const BR_JEDER = 'Alle Geräte mit diesem Code bekommen alle deine Briefe und Einträge, auch Geräte anderer Personen.', brZahl = n => `${n} ${n === 1 ? 'Brief' : 'Briefe'}`, brMB = b => b < 1e6 ? '1 MB' : `${Math.round(b / 1e6)} MB`, brTag = z => { const d = z ? new Date(z) : null; return d && !isNaN(d) ? ` · ${d.toLocaleDateString('de-DE', {day:'2-digit', month:'2-digit'})}` : ''; };
const brZeile = x => x.laeuft && x.text ? x.text : x.fehler ? `${x.fehler.replace(/([^.!?…])$/, '$1.')} Wird von selbst nachgeholt.` : !x.zuletzt || (x.andererCode && !x.andererLeise) ? '' : !x.geraete.length ? 'Wartet auf das andere Gerät: dort auch einschalten, mit demselben Code.'
  : x.holen || x.geben ? [x.holen ? `${brZahl(x.holen)} ${x.holen === 1 ? 'kommt' : 'kommen'} noch` : '', x.geben ? `${brZahl(x.geben)} ${x.geben === 1 ? 'geht' : 'gehen'} noch hinüber` : ''].filter(Boolean).join(' · ') : x.unvollstaendig ? `„${x.unvollstaendig}“ legt gerade seinen Stand hin.` : x.liegt ? 'Alles hingelegt, das andere Gerät holt es noch.' : `Abgeglichen ${uhr(new Date(x.zuletzt).toISOString())} mit ${x.geraete.join(', ')}`,
  /* 0.9.85, Sätze der Familienakte (2.28.158): in der Mitteilung angehalten; läuft weiter, wenn der Bildschirm ausgeht */ brSatz = x => x.angehalten && !x.laeuft ? 'Angehalten. „Jetzt abgleichen“ macht weiter.' : brZeile(x);
function brCode(){ const nicht = br.falsch === 'merken' ? '<p class="br-satz rot" role="alert" data-br-nicht>Der Code ließ sich auf diesem Gerät nicht speichern. Es ist noch nichts eingeschaltet. Bitte noch einmal versuchen.</p>' : '', zu = w => `<button class="knopf hell" type="button" data-a="br-code-zu">${w}</button>`, aus = br.dabei ? 'disabled aria-busy="true"' : '';
  if (br.form === 'neu') return `<div data-br-code="neu"><p class="br-satz">Schreib diesen Code auf. Auf deinen anderen Geräten tippst du ihn ein.</p><output class="br-code" data-br-text>${esc(br.neu)}</output>${nicht || (br.unklar ? '<p class="br-satz rot" role="alert" data-br-unklar>Der Server antwortet gerade nicht. Hat ein anderes Gerät schon einen Code? Dann nimm den.</p>' : `<p class="br-satz">${BR_JEDER}</p>`)}<div class="reihe"><button class="knopf gruen" data-a="br-code-an" ${aus}>${br.unklar ? 'Nein, einschalten' : 'Aufgeschrieben, einschalten'}</button>${zu('Abbrechen')}</div><button class="br-anders" type="button" data-a="br-code-eingeben">Ich habe schon einen Code</button></div>`;
  if (br.form === 'da') return `<div data-br-code="da"><p class="br-satz">Dein Code für die Briefe</p><output class="br-code" data-br-text>${esc(br.s.code)}</output><div class="reihe"><button class="knopf hell" data-a="br-code-eingeben">Anderen eingeben</button><button class="knopf hell" data-a="br-code-neu">Neuen geben</button>${zu('Schließen')}</div></div>`;
  return `<form data-form="br-code" data-br-code="eingeben"><label class="br-satz">${br.s.codeBei ? `Code von „${esc(br.s.codeBei)}“ (dort unter „Code“)` : 'Code von deinem anderen Gerät (dort unter „Code“)'}<input class="feld" name="c" placeholder="xxxx-xxxx-xxxx-xxxx" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></label>${nicht || (br.falsch ? '<p class="br-satz rot" role="alert" data-br-falsch>Der Code stimmt so nicht. Er hat 16 Zeichen und steht am anderen Gerät unter „Code“.</p>' : `<p class="br-satz">${BR_JEDER}</p>`)}<div class="reihe"><button class="knopf gruen" type="submit" ${aus}>Einschalten</button>${zu('Abbrechen')}</div><button class="br-anders" type="button" data-a="br-code-neu">${br.s.code || br.s.codeBei ? 'Code unbekannt? Neuen geben' : 'Neuen Code geben'}</button></form>`; }
/* Klaus 01.01.2027: „mit einem grünen Pfeil oder grüner Haken, Verbindung steht … Das ist nicht eindeutig gewesen“. Grün nur, wenn der Server in den letzten fünf Minuten wirklich geantwortet hat; gefragt wird beim Öffnen der Karte. */
const serverDa = l => !!l && l.an && !l.fehler && Math.abs(Date.now() - l.zuletzt) < 300000, serverUhr = z => { const d = new Date(z), h = new Date(); return `${d.toDateString() === h.toDateString() ? 'heute' : `am ${d.getDate()}.${d.getMonth() + 1}.`} um ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
const serverSteht = l => `<span class="server-da" data-server="da">✓ Verbindung zum Server steht</span> · ${serverUhr(l.zuletzt)}`;
function brServer(){ const l = br.p, x = br.s; if (!l || !l.an || !x || !x.verbunden || (x.an && x.andererCode && !x.andererLeise)) return ''; /* zwei Codes: nichts kommt an, dann steht auch nichts Grünes da. Hat ein anderes Gerät denselben Code, kommt alles an und Grün bleibt */ if (serverDa(l)) return serverSteht(l); if (!l.fehler || l.laeuft || br.fragt) return '<span data-server="fragt">Der Server wird gefragt …</span>';
  const netz = /nicht zu erreichen/.test(l.fehler); if (netz && x.an && x.fehler && !x.laeuft) return ''; /* dann steht es schon in der Zeile darunter */
  return `<span class="rot" data-server="weg">${netz ? 'Keine Verbindung zum Server.' : esc(l.fehler)}</span>${l.zuletzt ? ` Zuletzt ${serverUhr(l.zuletzt)}.` : ''}`; }
function brServerNeu(){ const p = document.querySelector('#briefe-karte [data-br-server]'), t = brServer(); if (p && br.server !== t) { p.innerHTML = t; p.hidden = !t; br.server = t; } }
async function brFragen(){ const G = T() && T().abgleich; if (!G || br.fragt) return; const l = await G.lage(); if (!l.an || serverDa(l) && Date.now() - l.zuletzt < 20000) return; br.fragt = true; brServerNeu(); try { await G.jetzt(); } catch { /* der Grund steht in der Lage */ } br.fragt = false; await brLesen(); }
function brTeil(){ const x = br.s, kopf = `<div class="br-kopf"><b><span>Handy, Tablet und PC abgleichen</span>${infoI(BR_INFO, 'briefe')}</b>`; if (!x) return kopf + '</div>';
  if (!x.verbunden) return `${kopf}<button class="knopf hell klein" data-a="br-verbinden">Geräte verbinden</button></div>`;
  const zeile = x.an ? brSatz(x) : br.form ? '' : x.codeBei ? `„${x.codeBei}“ gleicht Briefe schon ab. Hier auch einschalten.` : BR_AUS, l = x.offen.slice(0, 20);
  return `${kopf}${x.an ? `<button class="knopf hell klein" data-a="br-jetzt" ${x.laeuft || br.tut ? 'disabled aria-busy="true"' : ''}>Jetzt abgleichen</button>` : ''}<button class="knopf hell klein" data-a="verbinden-qr">Gerät hinzufügen</button></div><p class="br-satz" role="status" data-br-server hidden></p>
   <div class="br-kopf">${x.code && !br.form ? `<label class="br-an"><input type="checkbox" class="haken" data-br-an ${x.an ? 'checked' : ''}> Auch Briefe und Dokumente</label><button class="knopf hell klein" data-a="br-code-zeigen">Code</button>` : `<span class="br-an">Auch Briefe und Dokumente</span>${br.form ? '' : `<button class="knopf gruen klein" data-a="br-ein"${br.dabei ? ' disabled aria-busy="true"' : ''}>Einschalten</button>`}`}</div>${br.form ? brCode() : ''}
   ${zeile ? `<p class="br-satz ${x.an && x.fehler && !x.laeuft ? 'rot' : ''}" role="status" data-br-stand>${esc(zeile)}</p>` : ''}${x.an && x.andererCode && !x.laeuft && !br.form ? `<p class="br-satz" role="status" data-br-anderer>„${esc(x.andererCode)}“ hat einen anderen Code${x.andererLeise ? ' und gleicht darum nicht mit ab. <button class="knopf hell klein" data-a="br-code-eingeben">Hier eingeben</button>' : `, darum kommt nichts an. ${x.codeHier === false /* nur EIN Gerät gibt ein, sonst tauschen beide ihre Codes und stehen wieder verschieden da */ ? `Gib dort den Code von hier ein. <button class="knopf hell klein" data-a="br-code-zeigen">Code zeigen</button>` : 'Er steht dort unter „Code“. <button class="knopf hell klein" data-a="br-code-eingeben">Hier eingeben</button>'}`} <button class="br-anders" type="button" data-a="br-fremd">Das ist nicht mein Gerät</button></p>` : ''}${x.an && x.wartetWlan > 0 && !x.laeuft ? `<p class="br-satz" data-br-wlan>${brMB(x.wartetWlan)} warten auf WLAN. <button class="knopf hell klein" data-a="br-trotzdem">Über mobile Daten abgleichen</button></p>` : ''}
   ${x.an && x.dranbleiben ? `<p class="br-satz" data-br-weglegen>${br.eng ? 'Android bremst die App, wenn der Bildschirm aus ist. <button class="knopf hell klein" data-a="br-akku">Akku › „Nicht eingeschränkt“ wählen</button>' : 'Du kannst das Gerät weglegen. In der Mitteilung siehst du, wie viel noch fehlt.'}</p>` : ''}
   ${x.an && (B().mobil() || 'connection' in navigator) ? `<label class="br-an"><input type="checkbox" class="haken" data-br-mobil ${B().mobil() ? 'checked' : ''}> Auch über mobile Daten</label>` : ''}
   ${x.an && l.length ? `<p class="br-satz"><b>${x.offen.length === 1 ? 'Ein Eintrag ist' : `${x.offen.length} Einträge sind`} auf den Geräten verschieden. Welche Fassung gilt?</b>${x.offen.length > 1 ? ' <button class="knopf hell klein" data-a="br-neuere">Überall die neuere</button>' : ''}</p><ul class="br-offen" data-br-offen="${x.offen.length}">${l.map((o, i) => `<li><span>${esc(o.titel)}</span><span class="reihe"><button class="knopf hell klein" data-a="br-gilt" data-i="${i}" data-wahl="hier">Von hier${brTag(o.hierZeit)}</button><button class="knopf hell klein" data-a="br-gilt" data-i="${i}" data-wahl="dort">Von „${esc(o.name)}“${brTag(o.dortZeit)}</button></span></li>`).join('')}</ul>` : ''}`; }
/** Nur die Karte neu zeichnen; was gerade eingetippt wird, bleibt stehen. */
function brNeu(){ const k = $('briefe-karte'); if (!k) return; const f = k.querySelector('[data-form=br-code] input'), t = f ? f.value : '', fokus = f && document.activeElement === f, info = !!k.querySelector('details[open]'), bild = brTeil(); if (bild === br.bild && br.ort === k && k.firstChild) { const h = k.querySelector('[data-br-an]'); if (h) h.checked = !!br.s.an; return brServerNeu(); } /* steht dasselbe da, bleibt es stehen: sonst ging ein Tipp verloren, der gerade unterwegs war */ br.bild = bild; br.ort = k; k.innerHTML = bild; br.server = null; brServerNeu(); if (info) k.querySelector('details')?.setAttribute('open', ''); const n = k.querySelector('[data-form=br-code] input'); if (n && f) { n.value = t; if (fokus) n.focus({ preventScroll:true }); } }
async function brLesen(){ if (!B()) return null; try { br.p = T().abgleich ? await T().abgleich.lage() : null; br.s = await B().stand(); if (br.s.dranbleiben) br.eng = await B().gebremst(); } catch { return br.s; } brNeu(); return br.s; }
const brTun = async tun => { try { await tun(); } catch (e) { toast(fehlerText(e)); } await brLesen(); };
const brZu = () => { br.form = ''; br.falsch = ''; br.unklar = false; }; /* br.neu bleibt: wer ihn schon aufgeschrieben hat und abbricht, sieht beim nächsten Mal denselben Code */
async function brEin(code, selbst = false){ if (br.dabei) return; br.dabei = true; br.falsch = ''; brNeu(); const r = await B().mitCode(code, selbst).catch(() => 'merken'); br.dabei = false; if (r === 'ok') { brZu(); br.neu = ''; br.trotz = ''; } else br.falsch = r === 'merken' ? 'merken' : 'code'; await brLesen(); }
A['br-verbinden'] = () => fVerbinden(); /* seit 0.9.88 mit QR-Code; „Ohne Kamera“ führt ins Portemonnaie (verbinden-qr.js) */
A['br-weiter'] = async () => { zu(); await brLesen(); fSicherung(); if (br.s && !br.s.an && !br.s.code) await A['br-ein'](); $('briefe-karte')?.scrollIntoView({ block:'center' }); };
A['br-jetzt'] = async () => { if (br.tut) return; br.tut = true; brNeu(); await brTun(() => B().jetzt(false, true).finally(() => { br.tut = false; })); }; /* arbeitet sichtbar, auch solange erst das Portemonnaie dran ist */ A['br-akku'] = () => B().akkuOeffnen(); A['br-trotzdem'] = () => { B().mobilSetzen(true); return brTun(() => B().jetzt(true, true)); }; A['br-neuere'] = () => brTun(() => B().neuere(br.s.offen)); A['br-gilt'] = e => { const o = br.s.offen[+e.dataset.i]; if (o) return brTun(() => B().gilt(o, e.dataset.wahl)); };
A['br-code-zeigen'] = () => { brZu(); br.form = 'da'; brNeu(); }; A['br-code-eingeben'] = () => { br.falsch = ''; br.form = 'eingeben'; brNeu(); $('briefe-karte').querySelector('input[name=c]')?.focus(); }; A['br-code-zu'] = () => { brZu(); brNeu(); };
/* Gibt es hier oder dort schon einen Code, den niemand mehr weiß (altes Gerät weg), soll der neue gelten: dafür muss er nach dem Blick auf den alten gewürfelt sein (`trotz`), und beim Einschalten wird nicht wieder nach dem alten gefragt. */
A['br-code-neu'] = () => brTun(async () => { const da = br.s && (br.s.code || br.s.codeBei) || ''; if (!br.neu || br.trotz !== da) br.neu = await B().codeNeu(); br.trotz = da; br.falsch = ''; br.unklar = false; br.form = 'neu'; }); A['br-fremd'] = async () => { const x = br.s; if (x && x.andererKennzeichen && await PAFrage('Nicht dein Gerät?', `„${x.andererCode}“ wird hier dann nicht mehr genannt. Deine anderen Geräte gleichen sich weiter ab.`)) await brTun(() => B().fremd(x.andererKennzeichen)); }; /* seit 0.9.88 mit Rückfrage: ein Fehltipp ließe sich sonst nicht zurücknehmen */
/* Gerätetest Klaus 01.01.2027: „Der Haken lässt sich nicht setzen … selbst mit dem größten Geschick nicht.“ Ohne Code nahm das Kästchen den Haken gleich wieder weg, ein zweiter Tipp warf sogar den angezeigten Code weg.
   ⛔ Ein Kästchen steht nur da, wo es wirklich schaltet; vorher ein Knopf, der gleich den richtigen Schritt öffnet. */
/* erst das Portemonnaie fragen: hat ein anderes Gerät schon einen Code, steht gleich das Feld dafür da, sonst entstünden zwei */
A['br-ein'] = async () => { if (br.dabei) return; br.dabei = true; brNeu(); await T().abgleich?.jetzt().catch(() => {}); br.dabei = false; await brLesen(); return br.s && br.s.codeBei ? A['br-code-eingeben']() : A['br-code-neu'](); }; A['br-code-an'] = async () => { if (br.dabei) return; br.dabei = true; brNeu(); const l = br.trotz ? null : await T().abgleich?.jetzt().catch(() => null); br.dabei = false; await brLesen(); if (!br.trotz && br.s && br.s.codeBei) return A['br-code-eingeben'](); /* inzwischen hat ein anderes Gerät eingeschaltet: dessen Code gilt, sonst hätte jedes seinen eigenen und nichts käme an */ if (!br.trotz && (!l || l.fehler) && !br.unklar) { br.unklar = true; return brNeu(); } return brEin(br.neu, !!br.trotz); };
document.addEventListener('submit', ev => { if (ev.target.dataset.form !== 'br-code') return; ev.preventDefault(); void brEin(ev.target.c.value); });
document.addEventListener('change', async ev => { if (ev.target.matches?.('[data-br-mobil]')) { B().mobilSetzen(ev.target.checked); return brTun(() => B().jetzt(false, true)); } if (!ev.target.matches?.('[data-br-an]')) return; const an = ev.target.checked; if (an && !await PAFrage('Auch Briefe und Dokumente?', BR_JEDER)) return brNeu(); await brTun(() => B().schalten(an)); });
/* Wann nachgesehen wird: kurz nach dem Öffnen, beim Zurückkommen, wenn das Netz da ist, 15 Sekunden nach einer Änderung, sonst alle zwei Minuten. Ist nichts neu, ist es ein einziger kleiner Aufruf. */
const brRunde = () => { if (B() && !document.hidden && !br.leert) void B().jetzt().catch(() => { /* der Grund steht in der Karte */ }); }; let brUhr = 0; const brBald = () => { clearTimeout(brUhr); brUhr = setTimeout(brRunde, 15000); };
function brStarten(){ if (!B() || br.an) return; br.an = true; void brLesen(); B().beiAenderung(() => { void brLesen(); }); addEventListener('privateakte:abgeglichen', () => { if ($('briefe-karte')) void brLesen(); }); setTimeout(brRunde, 6000); setInterval(brRunde, 120000); document.addEventListener('visibilitychange', brRunde); addEventListener('online', brRunde);
  addEventListener('privateakte:gesichert-dort', () => { void kopieLaden().then(() => { einrNeu(); einstNeu(); if (!br.form) sichKarteNeu(); if (sichAmpel().stufe !== 'rot') kopieMeldung(null); }); }); /* ein anderes Gerät hat gesichert: hier wird nicht mehr gemahnt */
  /* Familientermine (src/familie.ts): gerechnet und geschickt wird hier, gezeigt im Kalender */
  addEventListener('familienakte:familie-jetzt', () => setTimeout(brRunde, 500)); for (const art of ['familienakte:familie', 'privateakte:abgeglichen']) addEventListener(art, () => { if (rahmen.was === 'kalender') $('rahmen')?.contentWindow?.postMessage({ typ:'pa-familie-neu' }, location.origin); });
  addEventListener('privateakte:briefe', () => { if (rahmen.was === 'kalender') neuLesen($('rahmen')); echt.vomServer = true; void echtLaden().then(() => { if (!br.form) sichKarteNeu(); }, () => {}); }); /* auch „n Unterlagen“ im offenen Fenster */
  globalThis.__paAbgleichDienst = (titel = 'Briefe gehen zum anderen Gerät') => { const ende = new AbortController(), h = hintergrund('abgleich', titel, () => ende.abort()); return { verweigert:() => false, signal:ende.signal, stand:(t, i, n) => h.stand(t, i, n), ende:async () => h.ende() }; }; }
/* Auto-Backup ging nicht (Familienakte 2.28.101, Klaus 04.12.: „wie sollen andere drauf kommen?“): EINE Meldung mit dem Ort und dem Knopf
   „Ordner neu wählen“ – bleibt stehen, bis sie weggetippt oder der Ort neu gewählt ist; eine neue Meldung ersetzt die alte. */
const KOPIE_WOHIN = 'Neuer Ort: ein anderer Datenträger als der Pro-Tresor – USB-Stick oder Tabletspeicher, keine Cloud.';
function kopieMeldung(r, name){
  let m = $('kopie-meldung'); const am = r && (!r.zweit.ok || r.zweit.fehlen) ? sichAmpel() : null;
  // Speicher nur nicht eingesteckt = ruhiger Hinweis auf der Karte, keine Meldung; rot erst, wenn es wirklich fehlt (7 Tage) oder nicht gelang.
  if (!am || am.stufe !== 'rot' || (am.ziel === 'fehlen' && document.querySelector('.tresorfenster'))) { if (m) m.remove(); return; } // die offene Karte sagt es schon
  if (!m) { m = document.createElement('div'); m.id = 'kopie-meldung'; m.className = 'kopie-meldung'; m.setAttribute('role', 'alert'); document.body.append(m); }
  m.innerHTML = `<span>${esc(am.satz)}</span>
   <button class="knopf gruen" data-a="sich-beheben" data-meldung-knopf>Beheben</button><button class="rund" data-a="kopie-meldung-zu" aria-label="Meldung ausblenden">${ic('zu')}</button>`;
}
/* „Passwort anzeigen“ (0.9.26, aus der Familienakte 2.28.96, `PasswortZeigen` in ui-controls.tsx): an jedem Passwortfeld der Akte ein Kästchen
   direkt am Wort; schaltet alle Passwortfelder des Formulars zwischen verdeckt und lesbar. Gilt auch für den Schlüssel im Co-Piloten. */
const PWZ = '<label class="passwort-zeigen" data-passwort-zeigen><input type="checkbox" data-pwzeigen><span>Passwort anzeigen</span></label>';
document.addEventListener('change', e => { const k = e.target; if (!k || !k.matches || !k.matches('[data-pwzeigen]')) return;
  (k.closest('form') || document).querySelectorAll('input[type=password], input[data-pw]').forEach(i => { i.dataset.pw = '1'; i.type = k.checked ? 'text' : 'password'; }); });
/* Der Notfallschlüssel steht da, BEVOR die erste Sicherung läuft, und die Akte merkt ihn, bis man ihn bestätigt (0.9.70: er kam erst nach der ersten Sicherung; wer die App vorher schloss, bekam ihn nie zu sehen).
   Gemerkt nur auf diesem Gerät, neben dem Schlüssel, mit dem die Akte von selbst sichert; mit der Bestätigung oder „Sicherung beenden“ ist er weg. */
const NOTFALL_OFFEN = 'pa_notfall_offen_v1', notfallOffen = () => { try { const x = JSON.parse(localStorage.getItem(NOTFALL_OFFEN) || 'null'); return x && x.notfall ? x : null; } catch { return null; } };
function notfallMerken(r){ sich.notfall = { notfall:r.notfall, blatt:r.notfallblatt, blattName:r.blattName, name:r.name, neu:!!r.neu }; try { localStorage.setItem(NOTFALL_OFFEN, JSON.stringify(sich.notfall)); } catch { /* dann gilt er, solange die App offen ist */ } }
const ALTES_BLATT = 'Altes Blatt behalten, bis die nächste Sicherung fertig ist.';
function fNotfall(){ const x = notfallOffen() || sich.notfall; if (!x) return; sich.notfallblatt = x.blatt; sich.blattName = x.blattName; sich.ordner = x.name;
  fenster(`${fk('Dein Notfallschlüssel', `für die Sicherung auf „${esc(x.name)}“`)}
   <p class="hinweis">Er öffnet die Sicherung, wenn du das Passwort vergisst. Bitte speichern oder abschreiben.</p>${x.neu ? `<p class="hinweis" data-altes-blatt><b>${ALTES_BLATT}</b> Was schon gesichert ist, geht nur mit dem alten Schlüssel oder dem Passwort auf.</p>` : ''}
   <div class="blatt"><small>Notfallschlüssel</small><b id="notfall">${esc(x.notfall)}</b></div>
   <div class="reihe"><button class="knopf hell" data-a="sich-blatt">Notfallblatt speichern</button><button class="knopf gruen" data-a="notfall-sicher">Ich habe ihn</button></div>
   <div class="sich-karte" data-sich-platz></div>`); if (sichLauf.html) sichZeile(sichLauf.html, sichLauf.stand); }
function fNotfallNeu(){ fenster(`${fk('Neuer Notfallschlüssel', 'Das Passwort bleibt.')}
   <p class="hinweis">Er gilt für jede Sicherung ab jetzt. Die Akte sichert danach gleich neu. ${ALTES_BLATT}</p>
   <form class="felder" data-form="notfall"><label>Passwort der Sicherung <input class="feld" type="password" name="p1" required autocomplete="current-password"></label>${PWZ}
    <button class="knopf gruen voll" type="submit">Neuen Notfallschlüssel erstellen ${ic('pfeil')}</button></form>`); }
function fKopie(neu){
  const m = T().sicherung.passwortMindestens;
  fenster(`${neu ? fk('Anderen Speicher wählen', 'Für die Sicherung, verschlüsselt.') + `<p class="hinweis" data-kopie-wohin>${KOPIE_WOHIN}</p>` : fk('Speicher für die Sicherung','Verschlüsselt mit deinem Passwort.') + `<p class="hinweis" data-kopie-wohin>${KOPIE_WOHIN}</p>`}
   <form class="felder" data-form="kopie">
    <label>Passwort (mindestens ${m} Zeichen) <input class="feld" type="password" name="p1" required minlength="${m}" autocomplete="new-password"></label>
    <label>Passwort wiederholen <input class="feld" type="password" name="p2" required minlength="${m}" autocomplete="new-password"></label>
    ${PWZ}
    <button class="knopf gruen voll" type="submit">Speicher wählen ${ic('pfeil')}</button>
   </form>`);
}
/* Die Einrichtung samt Ort und Stand des Ziels (0.9.70, SicherungsZiel.java). Steckt der Datenträger nicht, kennt Android seinen Namen nicht mehr – dann gilt der zuletzt gesehene. */
async function kopieLaden(){ try { const k = T() && T().kopie ? await T().kopie.lesen() : null, t = paTresor();
    if (k && k.ort && t && t.ziel) { try { const z = await t.ziel({uri:k.ort}), kennung = (/\/tree\/([^/%:]+)(?:%3A|:)/i.exec(k.ort) || [])[1] || '', name = String(z.name || '').replace(/^SD\/USB(?=\/|$)/, 'SD-Karte oder USB').replace(/\/+$/, ''), p = name.indexOf('/'), ordner = p < 0 ? '' : name.slice(p + 1); let platte = p < 0 ? name : name.slice(0, p), m = {};
        try { m = JSON.parse(localStorage.getItem('pa_traeger_v1') || '{}') || {}; } catch { /* leer */ } if (z.stand === 'speicher_fehlt') platte = m[kennung] || platte; else if (kennung && platte && m[kennung] !== platte) { m[kennung] = platte; try { localStorage.setItem('pa_traeger_v1', JSON.stringify(m)); } catch { /* dann nur jetzt */ } }
        k.wo = [platte, ordner].filter(Boolean).join(' · '); k.stand = z.stand || ''; } catch { /* dann der Ordnername */ } } sich.kopie = k; sich.unlesbar = false; } catch { sich.kopie = null; sich.unlesbar = true; } }
/* Sichern mit sichtbarem Stand (0.9.70, Gerätetest 25.12.2026: „Sicherung läuft …“ verschwand nach fünf Sekunden, danach war nicht zu sehen, ob und wohin gesichert wird, und erst nach fünf Minuten kam „nicht eingesteckt“).
   Eine Zeile, die mitgeht: in der Karte „Tresor & Sicherung“, sonst in der Schlussmeldung, sonst unten. Sie bleibt, bis man sie schließt oder neu gesichert wird. */
const sichViele = k => !!(k && k.seit && T().kopie.gleich(k.abstand, k.seit.neu)) /* 20 neue: gleich sichern, nicht bei „nur von Hand“ */, sichLauf = { an:false, uhr:0, seit:0, lage:null, html:'', stand:'' };
const sichWirt = () => document.querySelector('.tresorfenster [data-sich-karte]') || document.querySelector('#fensterort [data-sich-platz]') || $('ord-fertig');
function sichZeile(html, stand){ sichLauf.html = html; sichLauf.stand = stand || ''; let m = $('sich-lauf'); const inKarte = document.querySelector('.tresorfenster [data-sich-karte]'), k = sich.kopie; if (!html || (inKarte && stand === 'offen' && k && k.stand && k.stand !== 'da')) { if (m) m.remove(); return; } /* in der Karte steht derselbe Grund schon oben */
  if (!m) { m = document.createElement('div'); m.id = 'sich-lauf'; m.setAttribute('role', 'status'); } const wirt = sichWirt(); if (m.parentNode !== (wirt || document.body)) (wirt || document.body).append(m);
  m.className = wirt ? '' : 'kopie-meldung'; m.dataset.stand = sichLauf.stand; const zuKnopf = !wirt && stand !== 'laeuft' ? `<button class="rund" data-a="sich-lauf-zu" aria-label="Ausblenden">${ic('zu')}</button>` : ''; if (m.dataset.html !== html + !!wirt) { m.dataset.html = html + !!wirt; m.innerHTML = html + zuKnopf; } }
/* Fenster auf oder zu: die Zeile zieht um. Fertiges und Gescheitertes bleibt nur in der Karte stehen, nicht zusätzlich unten, wenn man das Fenster schließt. */
new MutationObserver(() => { if (!sichLauf.html) return; if (sichLauf.an || sichWirt()) sichZeile(sichLauf.html, sichLauf.stand); }).observe($('fensterort'), {childList:true});
/* Was gerade geschieht, in den Worten des Kerns („312 von 640 Dateien · 1,2 von 2,4 GB · noch etwa 6 min“, 0.9.70); bis die erste Meldung kommt, nur die Laufzeit. */
const sichRest = () => { const l = sichLauf.lage, s1 = (Date.now() - sichLauf.seit) / 1000; return ` · ${l && l.text ? esc(l.text) : `läuft seit ${Math.floor(s1 / 60)}:${String(Math.floor(s1 % 60)).padStart(2, '0')} min`}`; };
/* Angefangene Sicherungen einer früheren Einrichtung (0.9.70, am Tablet lagen zwei solche Ordner auf der SSD): von selbst räumt die Akte nur eigene weg, diese nennt sie und fragt. */
async function angefangenLaden(neu){ const l = sich.kopie && T().kopie.angefangene ? await T().kopie.angefangene().catch(() => []) : [], vor = (sich.angefangen || []).length; sich.angefangen = l; if (l.length !== vor || neu) sichKarteNeu(); }
const SICH_FEHLEN = 'Diese Dateien liegen nicht mehr in der Akte, darum fehlen sie auch in der neuen Sicherung. Vielleicht stecken sie noch in einer älteren. Bitte keine Sicherung von Hand löschen.';
const GERAET_NUR = 'Diese Kopie geht verloren, wenn die App gelöscht wird oder das Gerät fehlt.', uhrzeit = iso => new Date(iso).toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'});
const sichZielDa = async () => { const k = sich.kopie; return !!k && (!k.stand || k.stand === 'da') && (!T().kopie.erreichbar || await T().kopie.erreichbar()); };
/* Eine Sicherung: von Hand („Jetzt sichern“), nach dem Ablegen oder nachgeholt. Das Ziel wird vorher geprüft; fehlt es, steht der Grund sofort da und es entsteht nur die Kopie auf dem Gerät. */
/* Ist „Tresor & Sicherung“ offen, wenn eine Sicherung von selbst beginnt oder endet, zieht die Karte nach – sonst bliebe der Knopf auf „Sichert …“ gesperrt. Aufgeklapptes und Rollstand bleiben. */
function sichKarteNeu(){ const f = document.querySelector('.tresorfenster'); if (!f) return; const auf = !!f.querySelector('details[data-sich-mehr][open]'), y = f.scrollTop; fSicherung(); const n = document.querySelector('.tresorfenster'); if (!n) return; if (auf) n.querySelector('details[data-sich-mehr]')?.setAttribute('open', ''); n.scrollTop = y; }
/* `leise` (nach zehn Minuten Ruhe): die Zeile erscheint erst, wenn wirklich gesichert wird (nach 1,5 s); `weg` (beim Verlassen): sobald der Kern beginnt; vorher war von dieser Sicherung nichts zu sehen, und wer währenddessen den Speicher wechselte
   oder die App neu öffnete, hatte zwei angefangene Ordner (am Tablet 25.12.2026). Sie sperrt die übrige App nicht: wer währenddessen ablegt, darf das. */
async function sichernZeigen(leise = false, weg = false){ if (sichLauf.an) return null; sichLauf.an = true; try { return await sichernLauf(leise, weg); } finally { globalThis.__paSicherungsDienst = null; clearInterval(sichLauf.uhr); if (sichLauf.an) { sichLauf.an = false; sichKarteNeu(); } } }
async function sichernLauf(leise, weg){ if (!weg || !sich.kopie) await kopieLaden(); /* beim Verlassen zählt jede Zehntelsekunde: Android lässt den Dienst nur kurz danach zu */ const k = sich.kopie; if (!k) return null; const wo = sichWo(k), platte = wo.split(' · ')[0]; let da = weg || await sichZielDa(), grund = da ? '' : sichGrund(k, platte), gescheitert = false;
  const zeig = () => { const l = sichLauf.lage, geraet = l && l.ziel === 'geraet'; if (l && l.ziel === 'zweit' && !gescheitert) da = true; /* der Kern schreibt wirklich dorthin – es gilt der Schritt, nicht die Frage davor */ sichZeile(da ? `<span><b>${geraet ? `Auf „${esc(platte)}“ gesichert. Jetzt noch die Kopie auf dem Gerät` : `Sichert auf „${esc(wo)}“`}</b>${sichRest()}</span> <small>${window.ProHintergrund && ProHintergrund.verfuegbar() ? 'Läuft weiter, auch wenn der Bildschirm ausgeht.' : 'Lass die App offen, bis sie fertig ist.'}</small>` : `<span><b>${esc(grund)}</b> ${geraet || gescheitert ? 'Solange entsteht nur eine Kopie auf dem Gerät' : 'Es wird trotzdem versucht'}${sichRest()}.</span>`, 'laeuft'); };
  Object.assign(sichLauf, { seit:Date.now(), lage:null }); let sichtbar = !leise, los = () => {}; let hg = null; const an = () => { sichtbar = true; los = arbeitet('Sichert …', 0); hg = hintergrund('sichern', 'Private Akte sichert', () => { if (hg) hg.ende(); toast('Eine Sicherung wird immer zu Ende geschrieben. Lass die App dafür offen.'); }); sichKarteNeu(); zeig(); sichLauf.uhr = setInterval(() => { zeig(); const l = sichLauf.lage; hg.stand(l && l.text || 'läuft', l && l.prozent || 0, l && l.prozent !== null ? 100 : 0); }, 1000); }, spaeter = weg ? 0 : leise ? setTimeout(an, 1500) : (an(), 0); let r = null, fehler = null;
  /* Der gewählte Speicher ist gescheitert: sofort sagen, nicht erst nach der Kopie auf dem Gerät. */
  const zielFehlt = z => { da = false; gescheitert = true; grund = sichWarum(z, k, platte); if (sichtbar) zeig(); };
  if (weg) globalThis.__paSicherungsDienst = async () => { an(); return hg.verweigert(); }; /* der Kern ruft das erst, wenn wirklich eine Sicherung fällig ist */
  try { r = await T().kopie.sichern(`Private Akte ${FASSUNG}`, leise, x => { sichLauf.lage = x; }, zielFehlt); } catch (err) { fehler = err; } finally { clearTimeout(spaeter); clearInterval(sichLauf.uhr); los(); if (hg) hg.ende(); }
  await kopieLaden(); sichLauf.an = false; /* erst jetzt: Zahl und Karte stimmen */ if (!sichtbar) { einrNeu(); sichKarteNeu(); if (fehler) throw fehler; if (r && (!r.zweit.ok || r.zweit.fehlen)) kopieMeldung(r, k.name); return r; }
  const ohne = r && r.geraet && r.geraet.ausgelassen && r.geraet.grund ? ` <small data-sich-ausgelassen>${esc(r.geraet.grund)}</small>` : '';
  if (fehler) sichZeile(`<span><b>Nicht gesichert.</b> ${esc(fehlerText(fehler))}</span>`, 'offen'); else if (!r) sichZeile('');
  else if (r.zweit.ok && r.zweit.fehlen) { sichZeile(`<span><b>Gesichert, aber nicht vollständig.</b> In der Akte fehlen Dateien.</span>${ohne}`, 'offen'); kopieMeldung(r, k.name); }
  else if (r.zweit.ok) { kopieMeldung(null); const f = sichFertig(sich.kopie && sich.kopie.seit, wo); sichZeile(f.html + ohne + (f.stand === 'gut' && r.geraet && r.geraet.unveraendert ? ' <small data-sich-aktuell>Die Kopie auf dem Gerät ist schon aktuell.</small>' : ''), f.stand); }
  else { const g = r.geraet && r.geraet.ok ? ` <small>${r.geraet.unveraendert ? 'Die Kopie auf dem Gerät ist schon aktuell.' : `Nur auf dem Gerät gesichert um ${uhrzeit(Date.now())}.`} ${GERAET_NUR}</small>` : ohne; sichZeile(`<span><b>Nicht auf „${esc(platte)}“ gesichert.</b> ${esc(grund || sichWarum(r.zweit, k, platte))}</span>${g}`, 'offen'); kopieMeldung(r, k.name); }
  einrNeu(); sichKarteNeu(); if (fehler) throw fehler; return r; }
/* Die Schlusszeile zählt, was wirklich in der Sicherung liegt: alles in der Akte ohne das, was seit ihrem Beginn dazukam (unabhängige Prüfung 25.12.2026: „✓ 14 gesichert“, obwohl 10 davon erst während der Sicherung abgelegt wurden). */
function sichFertig(s, wo){ const w = `um ${uhrzeit(Date.now())} auf „${esc(wo)}“`, jetzt = ' <button class="knopf hell klein" data-a="kopie-jetzt" data-sich-nochmal>Jetzt sichern</button>', un = n => `${n} ${n === 1 ? 'Unterlage' : 'Unterlagen'}`;
  if (!s || s.gesamt == null) return { stand:'neu', html:`<span>Gesichert ${w}. Ob seitdem etwas neu ist, konnte nicht geprüft werden.</span>${jetzt}` };
  if (s.neu) return { stand:'neu', html:`<span>${un(s.gesamt - s.neu)} gesichert ${w}, <b>${s.neu} seither neu</b></span>${jetzt}` };
  if (s.geaendert) return { stand:'neu', html:`<span>${un(s.gesamt)} gesichert ${w}. <b>Seither hat sich etwas geändert</b></span>${jetzt}` };
  return { stand:'gut', html:`<span>✓ ${un(s.gesamt)} gesichert ${w}</span>` }; }
/* Warum der gewählte Speicher nicht ging: mitten in der Sicherung weg, gar nicht da, oder der Grund des Kerns (voll, schreibgeschützt …). */
const sichWarum = (z, k, platte) => z.ausgefallen ? `Die Verbindung zu „${platte}“ ist während der Sicherung abgebrochen. Bitte neu einstecken.${z.weiter ? ' Es geht dort weiter, wo sie stehen blieb.' : ''}` : z.nichtErreichbar ? sichGrund(k, platte) : z.grund || 'Der Speicher hat nicht geantwortet.';
const sichGrund = (k, platte) => k.stand === 'ordner_fehlt' ? `Den Ordner auf „${platte}“ gibt es nicht mehr.` : k.stand === 'freigabe_fehlt' ? `Android erlaubt den Ordner auf „${platte}“ nicht mehr.` : k.stand === 'speicher_fehlt' ? `„${platte}“ ist nicht eingesteckt.` : `„${platte}“ lässt sich gerade nicht lesen.`;
/* Nach einem großen Ablegen: ab 20 ungesicherten Unterlagen sichert die Akte gleich, nur an das schon gewählte Ziel und ohne Rückfrage. Ist es nicht da, sagt sie es und schreibt nichts. */
async function sichernNachAblegen(){ if (!T() || !T().kopie) return; await kopieLaden(); const k = sich.kopie; einrNeu(); if (!sichViele(k) || sichLauf.an) return;
  if (!await selbstErlaubt()) return sichZeile(`<span><b>Noch nicht gesichert.</b> Die letzte Sicherung wurde unterbrochen.</span> <button class="knopf hell klein" data-a="kopie-jetzt" data-sich-nochmal>Jetzt sichern</button>`, 'offen');
  if (!await sichZielDa()) return sichZeile(`<span><b>Noch nicht gesichert.</b> ${esc(sichGrund(k, sichWo(k).split(' · ')[0]))} ${!k.stand || k.stand === 'speicher_fehlt' ? 'Die Akte holt es nach, sobald der Speicher wieder da ist und die App offen ist.' : '„Tresor & Sicherung“ zeigt, wie es weitergeht.'}</span>`, 'offen');
  await sichernZeigen().catch(() => { /* steht in der Zeile */ }); }
/* Wurde die App mitten in einer Sicherung beendet, beginnt sie nicht jede Minute und bei jedem Öffnen von vorn (29.12.2026); die Regel steht im Kern. */
const selbstErlaubt = async () => !T().kopie.darfVonSelbst || await T().kopie.darfVonSelbst().catch(() => true);
/* Sicherung beim Verlassen (0.9.81, Klaus 30.12.2026: „nicht wenn ich sie öffne und arbeiten will, sondern wenn ich sie schließe“; Regeln der Familienakte 2.28.152): von selbst gesichert wird, wenn die App
   verlassen wird, sonst nach zehn Minuten ohne Eingabe oder wenn ein vorher fehlender Speicher eingesteckt wird. Beim Öffnen und Zurückkommen beginnt nichts. Kamera, Datei- und Ordnerwahl verdecken die App nur. */
const sichRuhe = { eingabe:Date.now(), gesehen:0, fehlte:false, davor:false };
function sichHoeren(w){ let d; try { d = w.document; if (!d || d.__paHoert) return; d.__paHoert = true; } catch { return; } // fremde Adresse
  for (const e of ['pointerdown', 'keydown', 'wheel', 'touchmove']) d.addEventListener(e, () => { sichRuhe.eingabe = Date.now(); if (e === 'pointerdown' || e === 'keydown') sichRuhe.davor = false; }, {passive:true, capture:true});
  d.addEventListener('click', e => { const z = e.target; if (z && z.matches && z.matches('input[type=file]')) sichRuhe.davor = true; }, true); for (const e of ['change', 'cancel']) d.addEventListener(e, () => { sichRuhe.davor = false; }, true); }
const sichFrei = () => !!(T() && T().kopie && sich.kopie && sich.kopie.abstand !== 'hand' && rettungFrei() && !echt.laeuft && !ord.laeuft && !sichLauf.an);
async function sichernBeimVerlassen(){ if (!sichFrei() || sichRuhe.davor || (T().kopie.fensterOffen && T().kopie.fensterOffen())) return; await sichernZeigen(true, true).catch(() => { /* steht in der Zeile */ }); }
/* Jede Minute, solange die App offen ist. Fehlte der Speicher in dieser Sitzung und ist er jetzt da, wurde er eben eingesteckt. War er beim Öffnen schon da, wartet es bis zum Verlassen. */
async function sichernNachholen(){ if (document.hidden || !sichFrei() || !T().kopie.erreichbar) return; const k = sich.kopie, s1 = k.seit, viele = !!s1 && s1.geaendert && sichViele(k), offen = !!s1 && s1.geaendert && ((k.letzte && !k.letzte.ok && k.letzte.nichtErreichbar) || viele);
  if (offen) { const da = await T().kopie.erreichbar(), eben = da && sichRuhe.fehlte; sichRuhe.fehlte = !da; if (eben) { if (await selbstErlaubt()) await sichernZeigen().catch(() => { /* steht in der Zeile */ }); return; } if (!da) return; } else sichRuhe.fehlte = false;
  if (!T().kopie.ruhig || !T().kopie.ruhig(sichRuhe.eingabe) || !T().kopie.ruhig(sichRuhe.gesehen)) return; sichRuhe.gesehen = Date.now(); if (viele && !await selbstErlaubt()) return; await sichernZeigen(!viele).catch(() => { /* steht in der Zeile */ }); }
sichHoeren(window);
document.addEventListener('visibilitychange', () => { if (document.hidden) { sichernBeimVerlassen(); return; } sichRuhe.eingabe = Date.now(); sichRuhe.davor = false; if (echt.leer && echt.leer.speicher) echtLaden(); /* der Speicher ist vielleicht inzwischen angesteckt */ }); setInterval(() => sichernNachholen().catch(() => {}), 60000);
if (T() && T().kopie && T().kopie.faellig) window.addEventListener(T().kopie.faellig, () => { const los = m => { if (sichLauf.an) { if (m) setTimeout(() => los(m - 1), 1000); return; } sichernZeigen().catch(() => { /* steht in der Zeile */ }); }; los(10); });
/* Beim Öffnen wird nur aufgeräumt, was ein abgebrochener Lauf auf dem Gerät liegen ließ; gesichert wird nichts (bis 0.9.80 begann hier die Sicherung). */
function kopieAufraeumen(){ setTimeout(() => { if (T() && T().kopie && T().kopie.aufraeumen && rettungFrei() && !sichLauf.an) T().kopie.aufraeumen().catch(() => {}); if (sich.kopie && sich.kopie.seit && sich.kopie.seit.geaendert && !sichLauf.an) kopieMeldung({zweit:{ok:false}}); /* rot nur, wenn es seit einer Woche nicht gelang; sonst zeigt sie nichts */ }, 20000); }
function fImportWahl(){
  const kann = T() && T().sicherung.ordnerWaehlbar(), bereit = echt.liste !== null && !echt.fehler;
  const z = (a, i, t, u, aus) => `<button class="zeile" data-a="${a}" ${aus ? 'disabled' : ''}><span class="art">${ic(i)}</span><span class="mitte"><strong>${t}</strong><small style="white-space:normal">${u}</small></span>${ic('weiter')}</button>`;
  fenster(`${fk('Importieren','Etwas in die Akte holen.')}<div class="liste">
   ${z('echt-neu','datei','Datei in die Akte legen','eine Datei vom Gerät – sie liegt danach unter „Deine Unterlagen“', !bereit)}
   ${paTresor() ? z('tresor-holen','ordner','Aus dem Pro-Tresor holen','Dateien und Sortierung, die Datei-Organizer Pro hierher gegeben hat', !bereit) : ''}
   ${z('stapel','pdf','Stapel prüfen','gescannte PDFs (auch 30 und mehr) – in Briefe trennen, lesen, einordnen; abgelegt wird erst nach deiner Bestätigung', !bereit)}
   ${z('ordner-import','ordner','Ordner in die Akte legen', kann ? 'viele Dateien auf einmal – mit der Einordnung aus dem Datei-Organizer, wenn sie im Ordner liegt' : 'geht in Chrome oder Edge', !kann || !bereit)}
   ${z('sich-import','schild','Backup einlesen', kann ? 'den Speicher wählen – das jüngste Backup wird gefunden, nichts überschrieben' : 'geht in Chrome oder Edge', !kann)}
  </div>`);
}
/** Eine Ja/Nein-Frage im offenen Fenster (die Seite kann kein confirm() zeigen, das Fenster bleibt stehen). */
/* Einwand gegen den gewählten Speicher (Ein Arbeitsplatz 04.12.2026; 0.9.40: ein Ordner, der selbst ein Backup ist – Klaus 07.12. hatte den
   Ordner „Privatakte_Backup_2026-12-03_…“ gewählt, danach lag ein Backup im Backup). true = anderen Speicher wählen, false = abbrechen. */
const speicherEinwand = async (art, name) => !(await frageImFenster(art === 'backup'
  ? `„${name}“ ist selbst ein Backup. Bitte den Speicher wählen, auf dem es liegt (z. B. die SSD oder den Stick selbst).`
  : `„${name}“ ist der Arbeitsplatz. Das Backup gehört auf einen anderen Speicher.`, 'Abbrechen', 'Anderen Speicher wählen'));
function frageImFenster(text, ja, nein){ return new Promise(ok => { const f = document.querySelector('#fensterort .fenster'); if (!f) return ok(true);
  const b = document.createElement('div'); b.className = 'frage-box'; b.setAttribute('role', 'alertdialog');
  b.innerHTML = `<p>${esc(text)}</p><div class="reihe"><button class="knopf hell" data-ja>${esc(ja)}</button><button class="knopf gruen" data-nein>${esc(nein)}</button></div>`;
  f.appendChild(b); b.scrollIntoView({block: 'nearest'});
  b.addEventListener('click', ev => { const j = ev.target.closest('[data-ja]'), n = ev.target.closest('[data-nein]'); if (!j && !n) return; ev.stopPropagation(); b.remove(); ok(!!j); }); }); }
function fExport(){
  const m = T().sicherung.passwortMindestens;
  fenster(`${fk('Backup erstellen','Mit deinem Passwort verschlüsselt.')}
   <form class="felder" data-form="export">
    <label>Passwort (mindestens ${m} Zeichen) <input class="feld" type="password" name="p1" required minlength="${m}" autocomplete="new-password"></label>
    <label>Passwort wiederholen <input class="feld" type="password" name="p2" required minlength="${m}" autocomplete="new-password"></label>
    ${PWZ}
    <button class="knopf gruen voll" type="submit">Speicher wählen und Backup erstellen ${ic('pfeil')}</button>
   </form>
   <div id="backup-lauf"></div>
   ${backupNoetig() ? `<div class="reihe"><button class="knopf hell" data-a="backup-nein" data-backup-nein>Nein, heute nicht</button></div>` : ''}
   ${infoI(BACKUP_INFO + ' Ohne Passwort kommt niemand hinein – auch du nicht. Danach bekommst du einen Notfallschlüssel für den Fall, dass du es vergisst.', 'export')}`);
}
const fundArt = x => x.art === 'einzeln' ? 'Einzel-Backup' : 'automatische Sicherung', fundZahl = x => x.dateien == null ? '' : `${x.dateien} ${x.dateien === 1 ? 'Datei' : 'Dateien'}`;
/* Was hereinkommt, steht vor dem Passwort da (0.9.71; bis dahin nahm die Akte ein altes Einzel-Backup, auch wenn eine neuere automatische Sicherung daneben lag). Ein anderes Backup hat ein eigenes Passwort und Notfallblatt, darum lässt es sich wählen. */
function fImport(){
  const a = sich.art, w = a.weitere || [], alle = a.nr == null ? [] : [a, ...w].sort((x, y) => x.nr - y.nr);
  fenster(`${fk('Backup einlesen', a.nr === 0 && w.length ? 'Die neueste vollständige Sicherung' : '')}
   <dl class="angaben" data-import-stand><dt>Vom</dt><dd>${a.erstellt ? esc(uhr(a.erstellt)) : 'unbekannt'}</dd>${fundZahl(a) ? `<dt>Inhalt</dt><dd>${fundZahl(a)}</dd>` : ''}${a.art ? `<dt>Art</dt><dd>${fundArt(a)}</dd>` : ''}<dt>Ordner</dt><dd style="overflow-wrap:anywhere">${esc(a.name)}</dd></dl>
   ${a.fehlt ? `<p class="hinweis" data-import-fehlt><b class="warn">In dieser Sicherung fehlen Dateien, die schon beim Sichern nicht mehr in der Akte lagen.</b>${w.length ? ' Lies danach auch eine ältere ein, sie ergänzt nur.' : ''}</p>` : ''}
   ${a.uebergangen ? `<p class="hinweis" data-import-unfertig>${a.uebergangen === 1 ? 'Eine unvollständige Sicherung wurde' : `${a.uebergangen} unvollständige Sicherungen wurden`} übergangen.</p>` : ''}
   ${alle.length > 1 ? `<label class="felder">Andere Sicherung <select class="feld" data-import-wahl>${alle.map(x => `<option value="${x.nr}" ${x.nr === a.nr ? 'selected' : ''}>${x.erstellt ? esc(uhr(x.erstellt)) : esc(x.name)} · ${[fundZahl(x), fundArt(x)].filter(Boolean).join(' · ')}</option>`).join('')}</select></label>` : ''}
   <form class="felder" data-form="import">
    ${a.verschluesselt ? `<label>Passwort <input class="feld" type="password" name="passwort" autocomplete="current-password"></label>
    ${PWZ}
    <label>oder Notfallschlüssel <input class="feld" name="notfall" autocomplete="off" placeholder="nur wenn das Passwort fehlt"></label>` : '<p class="hinweis">Diese Sicherung ist nicht verschlüsselt.</p>'}
    <button class="knopf gruen voll" type="submit">Prüfen und hereinholen ${ic('pfeil')}</button>
   </form>
   ${infoI('Erst wird jede Datei geprüft, dann hereingeholt. Einlesen ergänzt nur: was schon in der Akte liegt, wird nicht überschrieben und nicht doppelt angelegt. Termine, Fristen und Erinnerungen erkennt die App an ihrer Kennung; hat sich einer geändert, gilt die jüngere Änderung.', 'import')}`);
}
/* ---------- Einrichten (Klaus 02.12.2026) ----------
   Eine Leiste über dem Suchfeld: rot = noch nicht eingerichtet, grün = läuft, grau = nicht nötig (lange drücken) oder geht hier nicht.
   Was schon eingerichtet ist, steht gleich grün da. Sind alle grün oder grau, kommt kurz „✓ Alles bereit“, dann ist die Leiste weg;
   ⋯ › Einrichten holt sie zurück. Später kommt nur zurück, was wieder fehlt: Tresor gesperrt oder Backup älter als 30 Tage. Keine Erklärtexte. */
const EINR = 'pa_einrichten_v1', BACKUP_TAGE = 30;
const einrLesen = () => { try { return JSON.parse(localStorage.getItem(EINR) || '{}') || {}; } catch { return {}; } };
const einrSchreiben = (m) => { try { localStorage.setItem(EINR, JSON.stringify(m)); } catch { /* gilt bis zum Neuladen */ } };
const einr = { bereitBis:0, zeit:null };
function kiSchluesselDa(){ try { const o = JSON.parse(localStorage.getItem('pa_ki_schluessel_v1') || '{}'); return !!o && Object.keys(o).length > 0; } catch { return false; } }
function spracheDa(){ return !!(window.SpeechRecognition || window.webkitSpeechRecognition) || !!(window.PASprache && window.PASprache.geraet && window.PASprache.geraet()); }
/* Die Schritte mit ihrem Stand: 'gruen' | 'rot' | 'grau'. pflicht = lässt sich nicht grau schalten und kommt zurück, wenn es fehlt. */
document.addEventListener('change', e => { if (!e.target.matches || !e.target.matches('[data-import-wahl]')) return; try { sich.art = T().sicherung.importNehmen(+e.target.value); fImport(); } catch (err) { toast(fehlerText(err)); } });
function einrSchritte(){
  const m = einrLesen(), weg = m.weg || {}, kann = !!(T() && T().sicherung && T().sicherung.ordnerWaehlbar()), l = letzterExport();
  const liste = [];
  if (paTresor()) { const z = (tz.zustand || {}).status; liste.push({id:'tresor', t: z === 'gesperrt' ? 'Tresor entsperren' : 'Tresor', a:'einr-tresor', pflicht:true, st: z === 'offen' ? 'gruen' : 'rot'}); }
  // P11: rot nur, wenn kein Backup der letzten 30 Tage da ist UND sich seitdem etwas geändert hat; „Nein, heute nicht“ = für diese Sitzung grün.
  // 0.9.37: Backup und Auto-Backup sind eine Sicherung – läuft sie (Ampel gut oder nur „nicht eingesteckt“), braucht es kein einzelnes Backup.
  const am = sichAmpel(), laeuft = !!sich.kopie && am.stufe !== 'rot', lange = laeuft && sich.kopie.abstand === 'hand' && !!(sich.kopie.seit && sich.kopie.seit.geaendert) && !!sich.kopie.letzteGelungen && Date.now() - Date.parse(sich.kopie.letzteGelungen.zeit) >= T().kopie.handTage * 864e5 /* nur von Hand und lange nichts: die Pille erinnert */, dort = am.stufe === 'rot' ? null : sichDort() /* fehlt etwas oder ist etwas beschädigt, beruhigt keine Pille */, noetig = kann && !dort && (lange || !laeuft && backupNoetig());
  liste.push({id:'backup', t:'Backup', a: sich.kopie ? 'einr-kopie' : 'sich-export', pflicht:true, st: !kann ? 'grau' : noetig ? 'rot' : 'gruen', heuteNicht: noetig && backupHeuteNicht()});
  liste.push({id:'sprache', t:'Spracherkennung', a:'sprache', st: spracheDa() ? 'gruen' : 'grau'});
  liste.push({id:'ki', t:'KI-Schlüssel', a:'einr-ki', st: kiSchluesselDa() ? 'gruen' : weg.ki ? 'grau' : 'rot'});
  liste.push({id:'kopie', t:'Auto-Backup', a: sich.kopie || sich.unlesbar ? 'einr-kopie' : 'kopie-neu', st: !kann ? 'grau' : sich.unlesbar ? 'rot' : sich.kopie ? (am.stufe === 'rot' || (!dort && sich.kopie.letzteGelungen && sichViele(sich.kopie)) ? 'rot' : 'gruen') : dort ? 'gruen' : weg.kopie ? 'grau' : 'rot'});
  return liste;
}
function einrichtenLeiste(){
  if (echt.liste === null || echt.fehler) return '<div id="einrichten"></div>';
  // „Nein, heute nicht“ (P11): die Backup-Pille verschwindet für diese Sitzung – das zählt nicht als erledigt.
  const m = einrLesen(), sch = einrSchritte().filter(x => !x.heuteNicht), alleOk = sch.every(x => x.st !== 'rot') && !einrSchritte().some(x => x.heuteNicht);
  let zeig = sch;
  if (Date.now() < einr.bereitBis) return `<div id="einrichten"><div class="einr-bereit">✓ Alles bereit</div></div>`; // nicht gleich wieder überschreiben
  if (m.fertig) zeig = sch.filter(x => x.pflicht && x.st === 'rot'); // erledigt: nur noch, was wieder fehlt
  else if (alleOk) { m.fertig = true; einrSchreiben(m); einr.bereitBis = Date.now() + 1800;
    clearTimeout(einr.zeit); einr.zeit = setTimeout(() => { const e = $('einrichten'); if (e) e.innerHTML = ''; }, 1850);
    return `<div id="einrichten"><div class="einr-bereit">✓ Alles bereit</div></div>`; }
  if (!zeig.length) return '<div id="einrichten"></div>';
  return `<div id="einrichten"><div class="einr" role="group" aria-label="Einrichten">${zeig.map(x => `<button class="einr-k" data-a="einr-tipp" data-id="${x.id}" data-ziel="${x.a}" data-stand="${x.st}" ${x.st === 'grau' && !(m.weg || {})[x.id] ? 'disabled' : ''}>${x.st === 'gruen' ? '✓ ' : ''}${x.t}</button>`).join('')}</div></div>`;
}
/* ---------- Einstellungen als eine Liste mit Zustand (0.9.59, Übernahme aus Workflow PDF Pro) ----------
   Je Zeile Symbol · Titel · Zustand: rot „…?“ = offener Schritt, der sein muss; grün „… ✓“ = erledigt; grau = Wahl oder Angabe, nie grün für
   Offenes. Ein Tipp öffnet, was es schon gibt (kein zweiter Ort für dieselbe Einstellung); „‹ Einstellungen“, Zurück und Esc führen zur Liste. */
function einstZeilen(){
  const l = [], z = (id, icon, t, art, st, aus) => l.push({id, icon, t, art, st, aus}), t = T();
  const am = sichAmpel(), kann = !!(t && t.sicherung && t.sicherung.ordnerWaehlbar()), letzt = letzterExport();
  const dort = sichDort();
  if (sich.unlesbar) z('sicherung', 'schild', 'Tresor & Sicherung', 'grau', 'nicht lesbar'); else if (dort && am.stufe !== 'gut' && am.stufe !== 'rot') z('sicherung', 'schild', 'Tresor & Sicherung', 'grau', `auf „${dort.name}“`); else if (sich.kopie) z('sicherung', 'schild', 'Tresor & Sicherung', am.stufe === 'rot' ? 'rot' : am.stufe === 'gut' ? 'gruen' : 'grau', am.stufe === 'rot' ? 'Sicherung?' : am.stufe === 'gut' ? 'gesichert ✓' : sich.kopie.seit && sich.kopie.seit.neu && sich.kopie.letzteGelungen ? `${sich.kopie.seit.neu} ungesichert` : 'wartet');
  else z('sicherung', 'schild', 'Tresor & Sicherung', kann && backupNoetig() && (echt.liste || []).length ? 'rot' : letzt && !backupNoetig() ? 'gruen' : 'grau', kann && backupNoetig() && (echt.liste || []).length ? 'Sicherung?' : letzt && !backupNoetig() ? 'gesichert ✓' : kann ? 'nichts zu sichern' : 'geht hier nicht');
  if (paTresor()) { const st = (tz.zustand || {}).status; z('protresor', 'ordner', 'Pro-Tresor', st === 'offen' ? 'gruen' : 'rot', st === 'offen' ? 'verbunden ✓' : st === 'gesperrt' ? 'gesperrt?' : st === 'nicht_erreichbar' ? 'nicht erreichbar?' : 'verbinden?'); }
  const n = AK().personen.length; z('personen', 'person', 'Personen', n ? 'gruen' : 'grau', n ? `${n} ${n === 1 ? 'Person' : 'Personen'} ✓` : 'keine');
  z('copilot', 'ki', 'Co-Pilot ✦', 'grau', kiSchluesselDa() ? 'Direkt' : 'Kopieren');
  z('sprache', 'mikro', 'Spracherkennung', 'grau', spracheDa() ? (window.PASprache ? window.PASprache.beschreibung() : 'an') : 'geht hier nicht');
  if (t && t.bedeutung.moeglich() && bed.geladen !== null) z('bedeutung', 'lupe', 'Suche nach Bedeutung', bed.geladen && !bedBefund().geht ? 'rot' : bed.geladen && bedGanz() ? 'gruen' : 'grau', bedStandText());
  z('farbe', 'palette', 'Farbe der Akte', 'grau', (WAHL.find(w => w[0] === (farbwahl.akte || 'auto')) || WAHL[0])[1]);
  z('schrift', 'schrift', 'Schriftgröße', 'grau', `${schriftJetzt()} %`);
  z('leiste', 'mehr', 'Knöpfe der Leiste', 'grau', leisteEigen() ? 'eigene' : 'ab Werk');
  z('tipps', 'notiz', 'Tooltips an den Knöpfen', 'grau', s.tipps ? 'an' : 'aus', s.tipps);
  z('fassung', 'pfeil', nativUpdates() ? 'Updates' : 'Fassung', upd.neu ? 'rot' : 'grau', upd.neu ? `${upd.neu} da?` : FASSUNG);
  z('hilfe', 'buch', 'Hilfe', 'grau', '');
  z('recht', 'karte', 'Impressum, Datenschutz, Haftung', 'grau', '');
  return l;
}
const einstListe = () => einstZeilen().map(x => `<button class="ez" data-a="einst-auf" data-id="${x.id}" ${x.aus === undefined ? '' : `role="switch" aria-checked="${!!x.aus}"`}>${ic(x.icon)}<span class="ez-t">${esc(x.t)}</span><span class="ez-z" data-stand="${x.art}">${esc(x.st)}</span>${x.aus === undefined ? ic('weiter') : ''}</button>`).join('');
function einstNeu(){ const o = $('einst-liste'); if (!o) return; const h = einstListe(); if (o.innerHTML === h) return; const f = document.activeElement && document.activeElement.closest('.ez'), id = f && f.dataset.id; o.innerHTML = h; if (id) { const b = o.querySelector(`[data-id="${id}"]`); if (b) b.focus({preventScroll:true}); } }
function fEinst(){
  s.ausEinst = false; menueZu(); fenster(`${fk('Einstellungen')}<div class="einst-liste" id="einst-liste">${einstListe()}</div>`, 'einst');
  Promise.all([kopieLaden(), tresorZustand(), bed.phase ? null : bedPruefen()]).then(einstNeu, einstNeu);
}
function einstBedZeigen(){ einstNeu(); const o = $('einst-bed'); if (!o) return;
  o.innerHTML = bed.phase || bed.fehler ? bedZeile() : bed.geladen ? !bedBefund().geht ? `<p class="hinweis" data-bed-geht-nicht>${bedBefund().frist ? 'Das Sprachmodell antwortet gerade nicht.' : 'Die Suche nach Bedeutung geht gerade nicht.'} „Finden“ sucht weiter nach den Wörtern.</p><div class="reihe"><button class="knopf gruen" data-a="bed-nochmal">Noch einmal versuchen</button></div>` : bedBefund().ohne ? `<p class="hinweis">Eingerichtet, gelesen sind ${bedBefund().gesamt - bedBefund().ohne} von ${bedBefund().gesamt} Unterlagen. Bei den übrigen zählen nur die Wörter.</p><div class="reihe"><button class="knopf hell" data-a="bed-nochmal">Noch einmal versuchen</button></div>` : `<p class="hinweis">Eingerichtet. „Finden“ findet auch, was nur dem Sinn nach passt.${bedBefund().gesamt ? ` Gelesen: ${bedBefund().fertig} von ${bedBefund().gesamt} Unterlagen.` : ''}${bedBefund().ablage ? ' ' + ABLAGE_SATZ[bedBefund().ablage] : ''}</p>`
    : `<div class="reihe"><button class="knopf gruen" data-a="bed-ja">Sprachmodell laden</button>${infoI('„Finden“ findet dann auch, was nur dem Sinn nach passt. Dafür wird einmal ein Sprachmodell auf dieses Gerät geladen (rund 140 MB).')}</div>`; }
const EINST_ZIEL = {
  sicherung: () => A.export(), protresor: () => A['einr-tresor'](), sprache: () => A.sprache(), hilfe: () => A.hilfe(),
  bedeutung: () => { fenster(`${fk('Suche nach Bedeutung')}<div id="einst-bed"></div>`); einstBedZeigen(); },
};
Object.assign(A, {
 einst: () => fEinst(),
 'einst-auf': async (e) => { const id = e.dataset.id;
   if (id === 'tipps') { s.tipps = !s.tipps; merkSchreiben(TIPPMERK, s.tipps ? 0 : 1); einstNeu(); return; }
   if (id === 'recht') return A.recht(); // vor zu(): das geht im Verlauf einen Schritt zurück und bräche den Seitenwechsel ab (so bis 0.9.65: der Tipp tat nichts)
   if (EINST_ZIEL[id]) { s.ausEinst = true; await EINST_ZIEL[id](); return; }
   zu();
   if (id === 'personen') A.geh({dataset:{zu:'akten'}}); else if (id === 'copilot') A['einr-ki'](); else if (id === 'farbe') fFarbe('akte'); else if (id === 'schrift') fSchrift(); else if (id === 'leiste') fMehr();
   else if (id === 'fassung') A['neu-laden'](); },
 recht: () => { location.href = './rechtliches.html'; },
});
function einrNeu(){ const e = $('einrichten'); if (!e || s.ansicht !== 'start' || s.frage) return; const h = einrichtenLeiste(); if (h !== e.outerHTML) e.outerHTML = h; }
/* Der Co-Pilot ist kein Fenster: ob ein Schlüssel dazugekommen ist, sieht die Leiste alle paar Sekunden nach (nur solange sie rote Knöpfe trägt). */
setInterval(() => { if (document.querySelector('#einrichten .einr-k[data-stand=rot]')) einrNeu(); }, 3000);
let einrDruck = null, einrLang = false;
document.addEventListener('pointerdown', ev => { const b = ev.target.closest('.einr-k'); if (!b) return; einrLang = false; clearTimeout(einrDruck);
  einrDruck = setTimeout(() => { einrLang = true; const x = einrSchritte().find(y => y.id === b.dataset.id); if (!x || x.pflicht || x.st === 'gruen') return;
    const m = einrLesen(); m.weg = m.weg || {}; if (m.weg[x.id]) delete m.weg[x.id]; else m.weg[x.id] = true; einrSchreiben(m); einrNeu(); }, 550); });
['pointerup', 'pointercancel', 'pointerleave'].forEach(n => document.addEventListener(n, () => clearTimeout(einrDruck), true));
document.addEventListener('contextmenu', ev => { if (ev.target.closest('.einr-k')) ev.preventDefault(); });
Object.assign(A, {
 'backup-nein': () => { try { sessionStorage.setItem('pa_backup_nein', '1'); } catch {} zu(); einrNeu(); if (zur.backupFrage) { zur.backupFrage = false; zur.wache = false; history.back(); } },
 'einr-tipp': (e) => { if (einrLang) { einrLang = false; return; } const z = e.dataset.ziel; if (A[z]) A[z](e); },
 /* Jeder Knopf führt zu seinen Einstellungen (Klaus 02.12.): Tresor, Backup, Kopie → Tresor & Sicherung; KI → Einstellungen des Co-Piloten. */
 'einr-ki': () => { A.ki(); let n = 0; const t = setInterval(() => { const b = document.querySelector('#cp [data-c=t-einst]'); if (b || ++n > 20) { clearInterval(t); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); } }, 100); },
 einrichten: () => { menueZu(); const m = einrLesen(); delete m.fertig; einrSchreiben(m); if (s.ansicht !== 'start' || s.frage) { s.ansicht = 'start'; s.frage = ''; } mainZeigen(); scrollTo({top:0}); },
});
/* Nach jedem geschlossenen Fenster und Menü steht die Leiste wieder auf dem neuesten Stand. */
new MutationObserver(() => { if (!$('fensterort').innerHTML) einrNeu(); }).observe(document.getElementById('fensterort'), {childList:true});
Object.assign(A, {
 'sich-export': fExport, import: () => { menueZu(); fImportWahl(); }, export: async () => { menueZu(); await Promise.all([kopieLaden(), tresorZustand()]); fSicherung(); angefangenLaden().catch(() => {}); },
 'pro-verbinden': async () => { try { tz.zustand = await paTresor().verbinden(); } catch (err) { toast(fehlerText(err)); } fSicherung(); if (tz.zustand && tz.zustand.status === 'offen') tresorEingangHolen(false); },
 'pro-entsperren': async () => { try { tz.zustand = await paTresor().entsperren(); } catch (err) { toast(fehlerText(err)); } fSicherung(); if (tz.zustand && tz.zustand.status === 'offen') tresorEingangHolen(false); },
 'kopie-neu': () => { if (sich.unlesbar) return A.export(); fKopie(); }, // nie eine zweite Einrichtung, nur weil die erste gerade nicht lesbar ist
 // 0.9.40 (Klaus 07.12.: „Anderen Speicher wählen“ verlangte zweimal ein neues Passwort und gab ein neues Notfallblatt): nur der Ort wechselt,
 // Passwort und Notfallschlüssel bleiben. Nur ohne gemerkten Schlüssel (alte Einrichtung, anderes Gerät) wie beim Einrichten mit Passwort.
 'kopie-ort-neu': async () => { kopieMeldung(null); menueZu();
   if (!(sich.kopie && sich.kopie.schluessel && T().kopie.umziehen)) { fKopie(true); return; }
   if (sichLauf.an) { toast('Es läuft gerade eine Sicherung. Ist sie fertig, kannst du den Speicher wechseln.'); return; } if (echt.laeuft) return; echt.laeuft = true; let r;
   try { r = await T().kopie.umziehen(`Private Akte ${FASSUNG}`, speicherEinwand, true); }
   catch (err) { const m = zugangFehler(err); if (m) toast(m); }
   finally { echt.laeuft = false; }
   if (r === null) { fKopie(true); return; }
   await kopieLaden(); fSicherung();
   if (r) { toast(`„${r.name}“ gewählt – mit deinem bisherigen Passwort.`); sichernZeigen().catch(() => { /* steht in der Zeile */ }); } },
 'kopie-meldung-zu': () => kopieMeldung(null),
 'pdf-rest-zu': () => { const m = $('pdf-rest'); if (m) m.remove(); },
 'sich-beheben': async () => { kopieMeldung(null); menueZu(); await Promise.all([kopieLaden(), tresorZustand()]); fSicherung(true); },
 /* P11 unter Windows (Klaus 02.12.): beim Schließen des Fensters fragen, wenn ein Backup fällig ist und kein Auto-Backup läuft. Die Hülle
    hält das Fenster beim ersten Schließen an und meldet es (PaFenster: schliessenAngefragt); „Nein, schließen“ gibt es frei. */
 'win-schliessen': () => { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.PaFenster; if (P) P.schliessen().catch(() => {}); },
 'win-backup': () => fExport(),
 'kopfleiste-reset': () => { menueZu(); try { localStorage.removeItem(LEISTE); } catch { /* gilt bis zum Neuladen */ } kopfZeigen(); toast('Die Leiste steht wieder wie ab Werk.'); },
 /* P1: jede Pille springt direkt an ihr Ziel – „Tresor“ an den Pro-Tresor, „Auto-Backup“ an die Kopie im Fenster „Tresor & Sicherung“. */
 'einr-tresor': async () => { await A.export(); const z = $('pro-tresor'); if (z) { z.scrollIntoView({block:'center'}); z.classList.add('blink'); } },
 'einr-kopie': async () => { menueZu(); await Promise.all([kopieLaden(), tresorZustand()]); fSicherung(true); const z = $('kopie'); if (z) z.classList.add('blink'); },
 'kopie-jetzt': async () => { if (sichLauf.an) return; try { const l = sichernZeigen(); sichKarteNeu(); if (!await l) toast('Es läuft schon eine Sicherung.'); } catch { /* steht in der Zeile */ } }, // wer das Fenster schließt, bekommt es nicht wieder auf
 'sich-lauf-zu': () => sichZeile(''),
 'notfall-sicher': () => { try { localStorage.removeItem(NOTFALL_OFFEN); } catch { /* nichts gemerkt */ } sich.notfall = null; sich.notfallblatt = ''; zu(); },
 'notfall-zeigen': () => fNotfall(),
 'notfall-neu': () => { if (sichLauf.an) { toast('Es läuft gerade eine Sicherung. Bitte warten, bis sie fertig ist.'); return; } fNotfallNeu(); },
 'sich-reste-weg': async () => { const l = sich.angefangen || []; if (!l.length || sichLauf.an) return;
  if (!confirm(`${l.length === 1 ? 'Diese unvollständige Sicherung' : 'Diese unvollständigen Sicherungen'} auf „${sichWo(sich.kopie)}“ entfernen?\n\n${l.map(x => `${x.name} (${uhr(x.erstellt)})`).join('\n')}\n\nFertige Sicherungen bleiben.`)) return;
  try { for (const x of l) await T().kopie.angefangeneEntfernen(x.name); toast('Entfernt.'); } catch (err) { toast(fehlerText(err)); } await angefangenLaden(true); },
 'kopie-weg': async () => { if (!confirm('Sicherung beenden? Was dort schon liegt, bleibt liegen.')) return; try { await T().kopie.beenden(); localStorage.removeItem(NOTFALL_OFFEN); sich.notfall = null; } catch (err) { toast(fehlerText(err)); return; } await kopieLaden(); fSicherung(); },
 'leer-holen': leerTun(() => T().rettung.holen()),
 'leer-stimmt': leerTun(async () => { await T().rettung.stimmt(); return 'Gemerkt: So ist die Akte richtig.'; }),
 'leer-kopie': async () => { try { sich.art = await T().sicherung.importVomGeraet(); fImport(); } catch (err) { toast(fehlerText(err)); } },
 'nachtrag-nehmen': leerTun(async () => { const t = await T().rettung.nachtragNehmen(); echt.nachtrag = null; return t; }),
 'nachtrag-lassen': () => { echt.nachtrag = null; T().rettung.nachtragLassen().catch(() => {}); mainZeigen(); },
 'platz-zu': () => { echt.platz = ''; mainZeigen(); },
 'sich-import': async () => { try { sich.art = await T().sicherung.importWaehlen(); fImport(); } catch (err) { const m = zugangFehler(err); if (m) toast(m); } },
 'sich-blatt': () => geben(new Blob([sich.notfallblatt], {type:'text/plain'}), sich.blattName || `Notfallblatt_${sich.ordner}.txt`).catch(err => toast(fehlerText(err)))
});
document.addEventListener('submit', async ev => {
  const f = ev.target, art = f.dataset.form; if (art !== 'export' && art !== 'import' && art !== 'kopie' && art !== 'notfall') return; ev.preventDefault();
  if (echt.laeuft) return; const knopf = f.querySelector('button[type=submit]');
  if (art === 'kopie') {
    const p = f.p1.value, falsch = p !== f.p2.value ? 'Die beiden Passwörter sind nicht gleich.' : T().sicherung.passwortPruefen(p);
    if (falsch) { toast(falsch); return; }
    echt.laeuft = true; knopf.disabled = true;
    try {
      const r = await T().kopie.einrichten(p, `Private Akte ${FASSUNG}`, speicherEinwand, true); if (r.notfall) notfallMerken(r);
      await kopieLaden(); if (r.notfall) fNotfall(); else fSicherung(); sichernZeigen().catch(() => { /* steht in der Zeile */ });
    } catch (err) { const m = zugangFehler(err); if (m) toast(m); } finally { echt.laeuft = false; knopf.disabled = false; }
    return;
  }
  if (art === 'notfall') {
    echt.laeuft = true; knopf.disabled = true;
    try { notfallMerken(await T().kopie.notfallNeu(f.p1.value, `Private Akte ${FASSUNG}`)); await kopieLaden(); fNotfall(); sichernZeigen().catch(() => { /* steht in der Zeile */ }); }
    catch (err) { const m = /PASSWORT_FALSCH/.test(err && err.message) ? 'Das Passwort passt nicht zu dieser Sicherung.' : zugangFehler(err); if (m) toast(m); } finally { echt.laeuft = false; knopf.disabled = false; }
    return;
  }
  if (art === 'export') {
    const p = f.p1.value, falsch = p !== f.p2.value ? 'Die beiden Passwörter sind nicht gleich.' : T().sicherung.passwortPruefen(p);
    if (falsch) { toast(falsch); return; }
    echt.laeuft = true; knopf.disabled = true; const hg = hintergrund('backup', 'Backup wird erstellt', () => toast('Ein Backup wird immer zu Ende geschrieben.'));
    const lauf = $('backup-lauf'), t0 = Date.now(); let uhrT = null;
    const zeigeLauf = (was) => { if (!lauf) return; clearInterval(uhrT); const male = () => { lauf.innerHTML = `<div class="backup-lauf" role="status"><span class="drei-punkte" aria-hidden="true"><i></i><i></i><i></i></span><span><b>${was}</b><small>Läuft – bitte die App offen lassen · ${Math.round((Date.now() - t0) / 1000)} s</small></span></div>`; }; male(); uhrT = setInterval(male, 1000); };
    try {
      const r = await T().sicherung.exportieren(p, `Private Akte ${FASSUNG}`, {
        // Ein Arbeitsplatz (04.12.2026): der Arbeitsplatz (Pro-Tresor) ist kein Backup – anderen Speicher wählen oder abbrechen.
        einwand: speicherEinwand,
        schritt: was => { if (was === 'schreiben') zeigeLauf('Backup wird geschrieben …');
          else if (was === 'schluessel') zeigeLauf('Schlüssel wird aus dem Passwort gerechnet …');
          else if (String(was).startsWith('dateien:')) { const [, n, g] = String(was).split(':'); zeigeLauf(`Datei ${n} von ${g}`); hg.stand(`Datei ${n} von ${g}`, +n, +g); }
          else if (String(was).startsWith('unterlagen:')) { const [, n, g] = String(was).split(':'), t = `${n} von ${g} ${g === '1' ? 'Unterlage' : 'Unterlagen'}`; zeigeLauf(t); hg.stand(t, +n, +g); }
          else if (was === 'register') zeigeLauf('Das Register wird gesichert …');
          else if (was === 'gelerntes') zeigeLauf('Das Gelernte kommt dazu …'); },
      }); clearInterval(uhrT); sich.notfallblatt = r.notfallblatt || ''; sich.ordner = r.ordner; sich.blattName = r.blattName || '';
      try { localStorage.setItem(EXPORT_MERKER, JSON.stringify({ziel:r.ziel, ordner:r.ordner, erstellt:r.erstellt, dateien:r.dateien, unterlagen:r.unterlagen, stand:akteStand()})); } catch { /* nur eine Merkhilfe */ }
      fenster(`${fk('Backup erstellt','verschlüsselt · ' + inhaltZahl(r))}
       <p class="hinweis" id="backup-gelernt">${r.gelernt ? `Mit dabei: das Gelernte des Datei-Organizers (${r.gelernt.regeln} ${r.gelernt.regeln===1?'Regel':'Regeln'}, ${r.gelernt.kategorien} eigene ${r.gelernt.kategorien===1?'Kategorie':'Kategorien'}).` : '<b class="warn">Das Gelernte des Datei-Organizers konnte nicht mitgesichert werden.</b>'}</p>
       ${r.fehlen ? `<p class="hinweis" data-backup-fehlen><b class="warn">${esc(r.fehlen)}</b> ${SICH_FEHLEN}</p>` : ''}
       <dl class="angaben"><dt>Speicher</dt><dd>${esc(r.ziel)}</dd><dt>Darin neu</dt><dd style="overflow-wrap:anywhere">${esc(r.ordner)}</dd><dt>Stand</dt><dd>${echtDatum(r.erstellt)}</dd></dl>
       <div class="blatt"><small>Notfallschlüssel · öffnet diese Sicherung auch ohne Passwort</small><b id="notfall">${esc(r.notfall || '')}</b></div>
       <div class="reihe"><button class="knopf" data-a="sich-blatt">Notfallblatt speichern</button><button class="knopf hell" data-a="zu">Fertig</button></div>
       ${infoI(`Du findest die Sicherung in der Dateien-App unter „${r.ziel}“. Das Notfallblatt ausdrucken und zu den wichtigen Papieren legen – nicht zur Sicherung.`, 'fertig')}`);
    } catch (err) { clearInterval(uhrT); if (lauf) lauf.innerHTML = ''; knopf.disabled = false; const m = zugangFehler(err); if (m) toast(m); } finally { hg.ende(); echt.laeuft = false; einrNeu(); }
  } else {
    const zugang = f.passwort && f.passwort.value ? {passwort:f.passwort.value} : f.notfall && f.notfall.value.trim() ? {notfall:f.notfall.value.trim()} : undefined;
    echt.laeuft = true; knopf.disabled = true;
    /* Laufanzeige (Klaus 03.12.2026: „drehende Punkte sofort nach dem Tipp, dazu ‚Datei n von N‘ und ein Balken“) – vorher stand hier nichts. */
    let anz = f.querySelector('[data-einlesen-lauf]'); if (!anz) { anz = document.createElement('div'); anz.setAttribute('data-einlesen-lauf', ''); anz.className = 'einlesen-lauf'; knopf.after(anz); }
    const zeig = (text, n, g) => { anz.innerHTML = `<span class="denkt" role="status"><i class="punkte" aria-hidden="true"><b></b><b></b><b></b></i> ${esc(text)}${g ? ` ${n} von ${g}` : ' …'}</span>${g ? `<progress max="${g}" value="${n}"></progress>` : ''}`; };
    zeig('Backup wird geprüft: jede Datei per Prüfsumme'); const hg = hintergrund('einlesen', 'Backup wird eingelesen', () => toast('Das Einlesen läuft zu Ende.'));
    try {
      const probe = await T().sicherung.importPruefen(zugang);
      if (!probe.ok) { anz.innerHTML = ''; knopf.disabled = false; toast('Die Sicherung ist nicht in Ordnung: ' + probe.fehler.slice(0,2).join(' · ')); return; }
      zeig('Backup wird eingelesen');
      const r = await T().sicherung.importieren(zugang, probe.zusammen ? probe.zusammen.revision : undefined, (n, g) => { zeig('Backup wird eingelesen: Datei', n, g); hg.stand(`Datei ${n} von ${g}`, n, g); });
      zu(); await echtLaden();
      const g = r.gelernt || {}, gText = g.grund === 'notfall' ? ' Das Gelernte des Datei-Organizers lässt sich nur mit dem Passwort einlesen, nicht mit dem Notfallschlüssel.' : g.grund === 'unlesbar' ? ' Das Gelernte im Backup war nicht lesbar.' : (g.regeln || g.kategorien) ? ` Gelerntes dazu: ${g.regeln} ${g.regeln===1?'Regel':'Regeln'}${g.kategorien ? `, ${g.kategorien} eigene ${g.kategorien===1?'Kategorie':'Kategorien'}` : ''}.` : '';
      toast((r.zusammengefuehrt ? `Zusammengeführt: ${r.zusammengefuehrt.neu} neu${r.zusammengefuehrt.schonHier ? `, ${r.zusammengefuehrt.schonHier} Termine waren schon da (nicht doppelt)` : ''}, ${r.kopiert} ${r.kopiert===1?'Datei':'Dateien'} hereingeholt.` : `Hereingeholt: ${r.kopiert} ${r.kopiert===1?'Datei':'Dateien'}.`) + gText);
    } catch (err) { anz.innerHTML = ''; knopf.disabled = false; const m = zugangFehler(err); if (m) toast(m); } finally { hg.ende(); echt.laeuft = false; }
  }
});
/* Wird die Ansicht neu gezeichnet (Finden, Wechsel, Zurück), endet ein laufendes Diktat – sonst hört das Mikrofon unsichtbar weiter. */
/* Tipp-Brücke (0.9.58, Muster `WPPCursorMerken` aus Workflow PDF Pro; vorher nur für den Stift, Runde 2.28.125): zeichnet die App neu, während
   jemand tippt (spätes Laden, Bon gelesen, Monat gewechselt), bleiben eingetippte Werte, Haken, Fokus und Schreibmarke stehen. Übernommen wird nur,
   was von der Vorgabe des Feldes abweicht – unberührte Felder zeigen den neuen Stand. Abgeschickte Formulare (data-fertig) kommen leer zurück. */
const tippKey = f => `${f.dataset.form}|${f.dataset.id || ''}`;
const tippFelder = f => [...f.elements].filter(e => e.name && !['submit', 'button', 'file'].includes(e.type));
function tippMerken(wo){
  const m = [], akt = document.activeElement; if (!wo) return m;
  for (const f of wo.querySelectorAll('form[data-form]')) { if (f.dataset.fertig) continue; const zahl = {}, felder = [];
    for (const e of tippFelder(f)) { const nr = zahl[e.name] = (zahl[e.name] ?? -1) + 1, hak = e.type === 'checkbox' || e.type === 'radio', wahl = e.tagName === 'SELECT';
      const neu = f.dataset.form === 'steckbrief' ? false /* steht schon in stb.entwurf */ : hak ? e.checked !== e.defaultChecked : wahl ? [...e.options].some(o => o.selected !== o.defaultSelected) && e.selectedIndex !== Math.max(0, [...e.options].findIndex(o => o.defaultSelected)) : e.value !== e.defaultValue;
      let marke = null; if (e === akt) { try { marke = [e.selectionStart, e.selectionEnd]; } catch { marke = [null, null]; } }
      if (neu || marke) felder.push({n:e.name, nr, wert:e.value, hak, an:e.checked, neu, marke}); }
    if (felder.length) m.push({k:tippKey(f), felder}); }
  return m;
}
function tippSetzen(wo, m){
  if (!wo) return; const formen = new Map([...wo.querySelectorAll('form[data-form]')].map(f => [tippKey(f), f]));
  for (const {k, felder} of m) { const f = formen.get(k); if (!f) continue;
    for (const x of felder) { const gleich = tippFelder(f).filter(e => e.name === x.n), e = x.hak ? gleich.find(y => y.value === x.wert) : gleich[x.nr]; if (!e) continue;
      if (x.neu) { if (x.hak) e.checked = x.an; else e.value = x.wert; if (x.n === 'zb') zbAufbauen(f); }
      if (x.marke) { e.focus({preventScroll:true}); try { if (x.marke[0] !== null) e.setSelectionRange(x.marke[0], x.marke[1]); } catch { /* Feld ohne Schreibmarke */ } } } }
}
const tippFertig = wo => { for (const f of (wo || document).querySelectorAll('form[data-form]')) f.dataset.fertig = '1'; };
/* Angefangenes bleibt (0.9.58, Muster Tresor-Notstand aus Workflow PDF Pro): Android beendet Apps im Hintergrund. Was im Stift einer Unterlage oder im
   Steckbrief einer Person getippt, aber noch nicht übernommen ist, liegt beim Weglegen im eigenen Speicher der App (wie das Register selbst) und wird
   beim nächsten Start angeboten: „Weiter“ oder „Verwerfen“. Nie still übernommen. Übernehmen, Abbrechen und „Akte leeren“ räumen es weg. */
const ANGEF = 'pa_angefangen_v1'; let angefHier = false;
const angefangenLesen = () => { const x = merkLesen(ANGEF, null); return x && x.id && (x.art === 'stift' || x.art === 'steckbrief') ? x : null; };
let dokEntwuerfe = []; /* Bearbeitetes aus der Dokumentansicht, das noch keine Fassung ist (App wurde vorher beendet) */
function angefangenWeg(){ angefHier = false; try { localStorage.removeItem(ANGEF); } catch { /* nichts gemerkt */ } const z = $('angefangen'); if (z) z.remove(); }
function angefangenMerken(){
  let x = null; const f = document.querySelector('form[data-form=zuordnen][data-id]');
  if (f && !f.dataset.fertig) { const felder = tippMerken(f.parentElement).filter(m => m.k === tippKey(f)).flatMap(m => m.felder).filter(e => e.neu); if (felder.length) x = {art:'stift', id:f.dataset.id, felder}; }
  if (!x && stb.bearb && stb.entwurf) { stbAusForm(); if (JSON.stringify(stb.entwurf) !== JSON.stringify(stb.start)) x = {art:'steckbrief', id:stb.bearb, start:stb.start, entwurf:stb.entwurf}; }
  if (x) { x.zeit = new Date().toISOString(); merkSchreiben(ANGEF, x); angefHier = true; }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) angefangenMerken(); else if (angefHier) angefangenWeg(); /* noch da: das Formular steht ja offen */ });
addEventListener('pagehide', angefangenMerken);
function dokEntwurfZeile(){ const e = dokEntwuerfe.map(x => (echt.liste || []).find(d => d.id === x.id)).find(Boolean); return e && !(window.PADok && PADok.offen) ? `<div class="karte angefangen" id="angefangen-dok"><span>Noch nicht gespeichert: <b>${esc(echtTitel(e))}</b></span><button class="knopf gruen klein" data-a="leser" data-id="${esc(e.id)}">Weiter</button></div>` : ''; }
function angefangenZeile(){ const x = angefHier ? null : angefangenLesen(); if (!x || !echt.liste) return '';
  const name = x.art === 'stift' ? (d => d && echtTitel(d))(echt.liste.find(d => d.id === x.id)) : personName(x.id); if (!name) return '';
  return `<div class="karte angefangen" id="angefangen" data-angefangen="${x.art}"><span>Angefangen: <b>${esc(name)}</b></span><button class="knopf gruen klein" data-a="angefangen-weiter">Weiter</button><button class="rund klein geist" data-a="angefangen-weg" aria-label="Verwerfen" data-tipp="Verwerfen">${ic('zu')}</button></div>`; }
A['angefangen-weg'] = () => angefangenWeg();
A['angefangen-weiter'] = () => { const x = angefangenLesen(); if (!x) return angefangenWeg();
  if (x.art === 'stift') { const d = (echt.liste || []).find(y => y.id === x.id); if (!d) return angefangenWeg(); fenster(`${fk('Einordnen', esc(echtTitel(d)))}${echtStift(d)}`); tippSetzen($('fensterort'), [{k:'zuordnen|' + x.id, felder:x.felder}]); const z = $('angefangen'); if (z) z.remove(); return; }
  stb.bearb = x.id; stb.start = x.start; stb.entwurf = x.entwurf; s.ansicht = 'akten'; s.bereich = 'p:' + x.id; const z = $('angefangen'); if (z) z.remove(); zeigen(); scrollTo(0, 0); };
/* Neu zeichnen ohne Sprung: Rollstand der Listen in den Karten bleibt (Auge, Stift unter der Zeile). */
function mainZeigen(){ if (sprech.an && sprech.sitzung) { sprech.sitzung.stop(); sprech.an = false; }
  const roll = [...document.querySelectorAll('main .eliste, main .ebaumkarte')].map(e => [e.id || e.className, e.scrollTop]);
  stbAusForm(); const getippt = tippMerken($('main'));
  $('main').innerHTML = ({start:vStart, akten:vAkten, eingang:vEingang, baum:vBaum})[s.ansicht](); kachelRaster(); kartenHoehe();
  tippSetzen($('main'), getippt);
  for (const [k, t] of roll) { const e = [...document.querySelectorAll('main .eliste, main .ebaumkarte')].find(x => (x.id || x.className) === k); if (e) e.scrollTop = t; }
  if (echt.vor && $('evorschau')) echtVorschau(echt.vor); }
/* Höhe der zwei Karten (Klaus 18.11.): keine Karte höher als der Bildschirm, die rechte höchstens so hoch wie die linke (aber nie
   niedriger als 300 px); was nicht hineinpasst, rollt in der Karte – die Seite selbst bleibt kurz, „Fällig“ und „Bereiche“ bleiben
   sichtbar. Untereinander (schmal) zählt nur die Bildschirmhöhe. */
function kartenHoehe(){
  /* Nebeneinander (Klaus 18.11.: „an die Fensterhöhe anpassen, unten ist noch zu viel Platz“): die Karten reichen genau bis zum
     unteren Fensterrand – gemessen wird, wo sie anfangen und wie viel Platz das darunter („Fällig“, „Bereiche“) braucht; mindestens
     300 px. Untereinander (Handy): der Baum höchstens halb so hoch wie das Fenster, die Liste so hoch wie das Fenster. */
  for (const ex of document.querySelectorAll('.eexplorer')) {
    const l = ex.querySelector('.ebaumkarte'), r = ex.querySelector('.elistekarte'); if (!l || !r) continue;
    /* Rollstand merken: ohne Höhe wäre er sonst weg (der Browser kürzt ihn beim Messen auf 0). */
    const li = r.querySelector('.eliste'), stand = [l.scrollTop, li ? li.scrollTop : 0];
    const zurueck = () => { l.scrollTop = stand[0]; if (li) li.scrollTop = stand[1]; };
    const nebeneinander = getComputedStyle(ex).gridTemplateColumns.split(' ').length > 1;
    l.style.height = r.style.height = l.style.maxHeight = r.style.maxHeight = '';
    /* Beide zugeklappt (Klaus 18.11.): die Karten so niedrig wie ihr Inhalt – alles darunter rutscht hoch. */
    const listeZu = !r.querySelector('.eliste'), baumZu = !!l.querySelector('[data-ebaum=zu]');
    if (listeZu && baumZu) { ex.classList.add('beidezu'); continue; } ex.classList.remove('beidezu');
    if (nebeneinander) {
      const oben = ex.getBoundingClientRect().top + scrollY, huelle = ex.closest('#echt') || ex;
      let darunter = 0; for (let n = huelle.nextElementSibling; n && !n.matches('footer'); n = n.nextElementSibling) { const m = getComputedStyle(n); darunter += n.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); }
      const h = Math.max(300, Math.floor(innerHeight - oben - darunter - 18)) + 'px'; l.style.height = r.style.height = h;
    } else { l.style.maxHeight = Math.max(200, Math.floor(innerHeight * 0.5)) + 'px'; r.style.maxHeight = Math.max(320, innerHeight - 70) + 'px'; }
    zurueck();
  }
}
addEventListener('resize', () => kartenHoehe());
/* Bereichs-Knöpfe (Klaus 18.11.): erst eine Reihe ganz füllen, dann die nächste – höchstens drei Reihen; sind es mehr, stehen sie in
   drei Reihen und lassen sich seitlich schieben. Die Knöpfe behalten ihre Größe (so breit wie ihr Text, Klaus: „nicht größer ziehen“). */
function kachelRaster(){ for (const n of document.querySelectorAll('.bereichsraster strong[data-name]')) { const voll = n.dataset.name, zuLang = () => n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1; n.classList.remove('eng', 'enger', 'silbe'); n.innerHTML = esc(voll);
    if (zuLang()) n.classList.add('eng'); for (const kurz of BEREICH_KURZ[voll] || []) { if (!zuLang()) break; n.innerHTML = esc(kurz); n.classList.remove('eng'); if (zuLang()) n.classList.add('eng'); } n.classList.toggle('enger', zuLang()); if (zuLang()) { n.innerHTML = bereichName(n.textContent); n.classList.add('silbe'); } /* erst wenn nichts anderes passt, an der Silbe */ } }
addEventListener('resize', () => kachelRaster());
function zeigen(){ navZeigen(); mainZeigen(); }
/* Abgebrochenes Backup (P1): Merker des Klons (backupAbgebrochen, über T().sicherung.abgebrochen); der alte eigene Merker zählt einmal mit. */
(() => { let seit = null; try { const b = JSON.parse(localStorage.getItem(BACKUP_LAEUFT) || 'null'); if (b && b.start) { localStorage.removeItem(BACKUP_LAEUFT); seit = b.start; } } catch {}
  try { const k = T() && T().sicherung.abgebrochen && T().sicherung.abgebrochen(); if (k) seit = k.seit; } catch {}
  if (seit) setTimeout(() => toast(`Ein Backup vom ${uhr(seit)} ist nicht fertig geworden – bitte noch einmal „Backup“.`), 1200); })();
(() => { const c = window.Capacitor, P = c && c.getPlatform && c.getPlatform() === 'windows' && c.Plugins && c.Plugins.PaFenster; if (!P) return;
  P.addListener('schliessenAngefragt', () => { if (!(backupNoetig() && !sichDort() && !backupHeuteNicht() && !sich.kopie && T() && T().sicherung.ordnerWaehlbar())) return A['win-schliessen']();
    fenster(`${fk('Backup machen?')}<p class="hinweis">Seit dem letzten Backup hat sich etwas geändert.</p>
     <div class="reihe"><button class="knopf gruen" data-a="win-backup">Ja, Backup machen</button><button class="knopf hell" data-a="win-schliessen">Nein, schließen</button></div>`); }); })();
farbeAkte(); kopfZeigen(); zeigen(); echtLaden().finally(() => { nachDemBild(glockeStarten); empfangStarten(); wennRettungFrei(() => { kopieAufraeumen(); brStarten(); tresorEingangHolen(false); setTimeout(mailNeuHolen, 4000); }); if (T() && T().rettung) (T().rettung.platz ? T().rettung.platz() : Promise.resolve(null)).then(x => { if (x) { echt.platz = x; if (s.ansicht === 'start' && !s.frage) mainZeigen(); } }).catch(() => {}); Promise.all([kopieLaden(), tresorZustand()]).finally(() => { einrNeu(); if (sich.kopie && notfallOffen() && !$('fensterort').innerHTML && !$('rahmenort').innerHTML) fNotfall(); }); }); bedPruefen(); /* die Glocke erst, wenn die Akte den Tresor geöffnet hat – nie zwei zugleich beim ersten Anlegen */
/* Neue Fassung: der Browser fragt sw.js immer beim Server (updateViaCache none), beim Start und beim Zurückkommen.
   Übernimmt ein neuer Worker, zeigt die Fassungsmarke „neu“; neu geladen wird erst auf Tipp, damit keine Eingabe verloren geht. */
let swReg = null;
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hatte = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'}).then(r => { swReg = r; r.update().catch(() => {}); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hatte) { const f = $('fassung'); f.classList.add('neu'); f.textContent = 'Neue Fassung · antippen'; } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && swReg) swReg.update().catch(() => {}); });
}
/* Updates mit Fähnchen (Klaus 19.11.2026, nur in der Android-App): DoUpdates aus dem Klon Datei-Organizer fragt beim Server der Akte
   (Ziel im Manifest), prüft Unterschrift, Größe, SHA-256, Paket, Zertifikat und versionCode und öffnet Androids Installieren-Fenster.
   Still geprüft beim Start, beim Zurückholen der App und höchstens alle 15 Minuten (nach einem Fehler 2 Minuten). */
const nativUpdates = () => { const c = window.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.DoUpdates || null; };
const upd = { neu: '', ruhe: 0, laeuft: false };
async function updatePruefen(laut){
  const u = nativUpdates(); if (!u || upd.laeuft || (!laut && Date.now() < upd.ruhe)) return null;
  upd.laeuft = true;
  try {
    const r = await u.pruefen(); upd.ruhe = Date.now() + 15 * 60000; upd.neu = r && r.neu || '';
    const f = $('update-fahne'); f.hidden = !upd.neu; f.textContent = upd.neu ? 'Update ' + upd.neu : '';
    if (laut && !upd.neu) toast(`${FASSUNG} ist aktuell.`);
    return r;
  } catch (e) { upd.ruhe = Date.now() + 2 * 60000; if (laut) toast(String(e && (e.code || e.message) || e) === 'UPDATE_NICHT_EINGERICHTET' ? 'Updates sind noch nicht eingerichtet.' : 'Update-Server gerade nicht erreichbar.'); return null; }
  finally { upd.laeuft = false; }
}
A['update-laden'] = async () => {
  const u = nativUpdates(); if (!u) return;
  if (!upd.neu) { await updatePruefen(true); if (!upd.neu) return; }
  const f = $('update-fahne'); f.textContent = 'Lädt …';
  const h = u.addListener ? await u.addListener('stand', s => { if (s && s.groesse) f.textContent = Math.round(s.geladen * 100 / s.groesse) + ' %'; }) : null;
  try { const r = await u.installieren(); if (r && r.erlaubnis) toast('Bitte „Apps installieren“ erlauben, dann noch einmal auf das Fähnchen tippen.', 8000); }
  catch (e) { upd.neu = ''; upd.ruhe = 0; toast('Update nicht geladen – die Datei bestand die Prüfung nicht oder der Server war nicht erreichbar.', 8000); }
  finally { if (h && h.remove) h.remove(); f.textContent = upd.neu ? 'Update ' + upd.neu : ''; f.hidden = !upd.neu; }
};
if (nativUpdates()) {
  setTimeout(() => updatePruefen(false), 4000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updatePruefen(false); });
}
A['neu-laden'] = async () => {
  if (nativUpdates()) { await updatePruefen(true); if (upd.neu) A['update-laden'](); return; }
  toast('Sehe nach einer neuen Fassung …');
  try { if (swReg) await swReg.update(); await fetch('./index.html', {cache:'reload'}); } catch (e) {}
  location.reload();
};

/* ---------- Tooltips: Maus oder Stift über einem Knopf, ohne Klick; abschaltbar in der Hilfe ---------- */
let tippZeit;
function tippWeg(){ clearTimeout(tippZeit); $('tipp').hidden = true; }
function tippZeigen(e){
  const el = $('tipp'); el.innerHTML = `<b>${esc(e.dataset.tipp)}</b>${e.dataset.tipp2 ? `<small>${esc(e.dataset.tipp2)}</small>` : ''}`; el.hidden = false;
  const r = e.getBoundingClientRect(), b = el.getBoundingClientRect();
  el.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, r.left + r.width/2 - b.width/2)) + 'px';
  el.style.top = (r.bottom + 8 + b.height > innerHeight ? r.top - b.height - 8 : r.bottom + 8) + 'px';
}
document.addEventListener('pointerover', ev => { if (ev.pointerType === 'touch') return; const e = ev.target.closest('[data-tipp]'); if (!e || (!s.tipps && !e.dataset.immer)) return; clearTimeout(tippZeit); tippZeit = setTimeout(() => tippZeigen(e), 400); });
document.addEventListener('pointerout', ev => { if (ev.target.closest('[data-tipp]')) tippWeg(); });
document.addEventListener('focusin', ev => { const e = ev.target.closest('[data-tipp]'); if (s.tipps && e && e.matches(':focus-visible')) tippZeigen(e); });
document.addEventListener('focusout', tippWeg);
/* Textfelder wachsen mit dem Text (getippt oder gesprochen); der Griff unten rechts zum Ziehen bleibt. */
function feldWachsen(f){ if (CSS.supports('field-sizing','content')) return; f.style.height = 'auto'; f.style.height = Math.min(f.scrollHeight + 2, innerHeight * .6) + 'px'; }
document.addEventListener('input', ev => { if (ev.target.matches('textarea.feld')) feldWachsen(ev.target); });
document.addEventListener('input', ev => { if (ev.target.id === 'ki-fragen') { const p = $('ki-fragen-klar'); if (p) p.textContent = T().kisort.klar(ev.target.value); } });
document.addEventListener('pointerdown', tippWeg);
addEventListener('scroll', tippWeg, true);
document.addEventListener('change', ev => { if (ev.target.matches('[data-tippwahl]')) { s.tipps = ev.target.checked; merkSchreiben(TIPPMERK, s.tipps ? 0 : 1); toast(s.tipps ? 'Tooltips sind an.' : 'Tooltips sind aus.'); } });

/* ---------- Suchfeld: X löscht die Eingabe, Mikrofon spricht sie ein (Diktat der Familienakte über tresor.js) ---------- */
const suchFeld = () => document.querySelector('.suche input[name=q]');
function sprechEnde(suchen){ if (sprech.sitzung) sprech.sitzung.stop(); sprech.an = false; const k = document.querySelector('[data-a=suche-mikro]'); if (k) k.classList.remove('an');
  const f = suchFeld(); if (suchen && f && f.value.trim()) { s.frage = f.value.trim(); s.wahl.clear(); zeigen(); } }
A['suche-leer'] = () => { sprechEnde(false); tippFertig($('main')); s.frage = ''; s.wahl.clear(); zeigen(); const f = suchFeld(); if (f) f.focus(); };
A['suche-mikro'] = e => {
  /* Hört Whisper (sprache.js) noch zu, beendet ein zweiter Tipp nur das Zuhören – das Ergebnis kommt danach. */
  if (sprech.an && window.PASprache && window.PASprache.hoert()) { window.PASprache.stopp(); return; }
  if (sprech.an) { sprechEnde(true); return; }
  if (window.PASprache) window.PASprache.anker(e);
  if (!sprech.sitzung) sprech.sitzung = T().diktat.sitzung({
    text: t => { const f = suchFeld(); if (f) { f.value = t; const x = document.querySelector('[data-a=suche-leer]'); if (x) x.hidden = !t; vorBald(); } },
    zustand: an => { const k = document.querySelector('[data-a=suche-mikro]'); if (k) k.classList.toggle('an', an); if (!an && sprech.an && !sprech.startet && !sprech.sitzung.active) sprech.an = false; },
    hinweis: (t, fehler) => { if (t && (fehler || /bitte tippen/.test(t))) { sprech.an = false; toast(t); } }
  });
  /* Der Start ruft im Diktat zuerst stop() (Zustand „aus“): das darf sprech.an nicht zurücksetzen, sonst startet der zweite Tipp neu,
     statt zu beenden (fiel erst mit „Android“ auf, das fortlaufend hört; Androids Sprachfenster endete von selbst). */
  sprech.an = true; sprech.startet = true; try { sprech.sitzung.start(suchFeld() ? suchFeld().value : '', false); } finally { sprech.startet = false; }
};
document.addEventListener('input', ev => { if (ev.target.matches('.suche input[name=q]')) { const x = document.querySelector('[data-a=suche-leer]'); if (x) x.hidden = !ev.target.value; vorBald(); } });
/* Vorschläge schon beim Tippen oder Sprechen (0.6.2, Klaus 18.11.: „wie bei den E-Mails von Microsoft – die ersten Buchstaben, und er
   zeigt schon, was es sein könnte“). Ab zwei Zeichen stehen unter dem Suchfeld bis zu sechs Unterlagen: jedes getippte Wort muss
   ein Wortanfang im Titel, Dateinamen, Bereich, in der Notiz oder im gelesenen Text sein (Titel zählt doppelt); dazu, was die
   Wortsuche des Klons findet. Das ist nur eine schnelle Vorschau in der Hülle – „Finden“ sucht unverändert (Wortsuche und
   Bedeutungssuche des Kerns), am Kern ändert sich nichts. Ein Tipp auf einen Vorschlag öffnet die Unterlage. */
const vor = { zeit:0, heu:new Map() };
const vorNorm = t => String(t || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ');
function vorHeu(d){ let h = vor.heu.get(d.id); if (!h) { h = {titel:' ' + vorNorm(echtTitel(d) + ' ' + (d.originalName || '')), rest:' ' + vorNorm((d.category || '') + ' ' + (d.notes || '') + ' ' + (d.textAuszug || ''))}; vor.heu.set(d.id, h); } return h; }
function suchVorschlaege(frage){
  const w = vorNorm(frage).trim().split(' ').filter(Boolean); if (w.join('').length < 2 || !echt.liste) return [];
  const treffer = [];
  for (const d of echt.liste) { const h = vorHeu(d); let p = 0; for (const x of w) { if (h.titel.includes(' ' + x)) p += 2; else if (h.rest.includes(' ' + x)) p += 1; else { p = -1; break; } } if (p > 0) treffer.push([p, d]); }
  if (treffer.length < 6) try { const da = new Set(treffer.map(t => t[1].id)), dok = new Map(echt.liste.map(d => [d.id, d])); for (const id of T().suchen(frage, echt.liste)) if (!da.has(id) && dok.has(id)) treffer.push([0.5, dok.get(id)]); } catch { /* die Vorschau kommt dann nur aus den Wortanfängen */ }
  return treffer.sort((a, b) => b[0] - a[0] || String(b[1].addedAt || '').localeCompare(String(a[1].addedAt || ''))).slice(0, 6).map(t => t[1]);
}
function vorZeigen(){ const f = suchFeld(), o = $('suchvor'); if (!o) return; const t = f ? f.value.trim() : ''; const l = t && t !== s.frage ? suchVorschlaege(t) : []; o.innerHTML = l.length ? `<div class="liste vorliste">${l.map(d => echtZeile(d, '')).join('')}</div>` : ''; }
function vorBald(){ clearTimeout(vor.zeit); vor.zeit = setTimeout(vorZeigen, 120); }

/* ---------- Bedeutungssuche hinter „Finden“ (Klaus 17.11.): kein eigener Knopf. Nach jedem „Finden“ fragt eine Zeile unter der
   Suchleiste „Ja / Nein“, solange das Sprachmodell nicht geladen ist; „Nein“ blendet sie bis zum nächsten „Finden“ aus.
   Geladen und gerechnet wird über tresor.js mit den Teilen der Familienakte. ---------- */
const mb = n => Math.round(n / 1e6).toLocaleString('de-DE') + ' MB';
const bedStand = () => (echt.liste || []).map(d => d.id + ':' + (d.updatedAt || d.addedAt || '')).join('|');
/* Nur „an ✓“, wenn die Suche nach Bedeutung zuletzt auch ging (0.9.71). */
const bedBefund = () => (T() && T().bedeutung.befund ? T().bedeutung.befund() : { geht:true, frist:false, ohne:0, gesamt:0, fertig:0 });
const bedStandText = () => { const b = bedBefund(); return bed.phase ? 'lädt …' : !bed.geladen ? 'aus' : !b.geht ? 'geht gerade nicht?' : !b.gesamt ? 'an' : b.fertig < b.gesamt ? `${b.fertig} von ${b.gesamt}` : b.ablage ? (b.ablage === 'voll' ? 'Speicher voll' : 'speichert nicht') : `alle ${b.gesamt} ✓`; }; // „bereit“ nur mit Zahl
const bedGanz = () => { const b = bedBefund(); return b.geht && b.gesamt > 0 && b.fertig === b.gesamt && !b.ablage; };
A['bed-nochmal'] = async () => { const z = await T().bedeutung.zustand().catch(() => null); if (z && !z.geladen) { bed.geladen = false; return A['bed-ja'](); } /* nur wenn das Modell wirklich fehlt, wird geladen – sonst geht es auch ohne Netz */ bed.fehler = ''; if (s.frage) bedSuchen(); else bedVorrechnen(0, true); if ($('einst-bed')) toast('Versucht es noch einmal …'); };
const BED_FEHLER = { APP_OFFLINE:'Das Internet ist ausgeschaltet.', MODEL_CHECKSUM:'Eine geladene Datei war beschädigt. Bitte noch einmal.', CANCELLED:'' };
/* Warum das Sprachmodell nicht kam (Gerätetest 01.01.2027: „Besteht eine Internetverbindung?“, obwohl sie da war) */
const bedGrund = k => { k = String(k || ''); return k in BED_FEHLER ? BED_FEHLER[k] : /^http-\d/.test(k) ? `Der Server mit dem Sprachmodell hat abgelehnt (Fehler ${k.slice(5)}). An deinem Internet liegt es nicht.` : /quota|not enough|no space/i.test(k) ? 'Auf dem Gerät ist zu wenig Platz. Das Sprachmodell braucht rund 140 MB.' : navigator.onLine === false ? 'Keine Internetverbindung.' : /failed to fetch|network|load failed/i.test(k) ? 'Der Server mit dem Sprachmodell ist gerade nicht zu erreichen. Bitte später noch einmal.' : 'Das Laden hat nicht geklappt. Bitte noch einmal versuchen.'; };
/* Lässt sich das Gelesene nicht speichern (Speicher voll oder defekt), rechnet die Suche im Arbeitsspeicher weiter; gesagt wird es einmal je Start, in den Einstellungen steht es, solange es gilt (0.9.71). */
const ABLAGE_SATZ = { voll:'Der Speicher ist voll. Die Suche geht trotzdem, das Gelesene bleibt aber nur, bis du die App schließt.', defekt:'Das Gelesene lässt sich gerade nicht speichern. Die Suche geht trotzdem, nach dem Schließen der App liest sie neu.' };
const ablageZeile = () => { const g = bedBefund().ablage; return g && !bed.ablageGesagt ? `<div class="bedzeile" role="status" data-bed-ablage="${g}"><span>${ABLAGE_SATZ[g]}</span><button class="knopf hell klein" data-a="bed-ablage-zu">Schließen</button></div>` : ''; };
A['bed-ablage-zu'] = () => { bed.ablageGesagt = true; bedZeigen(); };
const bedZeile = () => bedZeileOhne() + ablageZeile();
function bedZeileOhne(){
  if (!T() || !T().bedeutung.moeglich() || bed.geladen === null) return '';
  if (bed.phase === 'laden') { const p = Math.min(100, Math.round(100 * bed.fertig / (bed.gesamt || 1)));
    return `<div class="bedzeile" role="status"><span>Lädt das Sprachmodell … ${mb(bed.fertig)} von rund ${mb(bed.gesamt)}${bed.quelle ? ` · von ${esc(bed.quelle)}` : ''}</span><progress max="100" value="${p}"></progress><button class="knopf hell klein" data-a="bed-stopp">Abbrechen</button></div>`; }
  if (bed.phase === 'lesen') return `<div class="bedzeile" role="status"><span>Liest deine Unterlagen …${bed.gesamt ? ` ${bed.fertig} von ${bed.gesamt}` : ''}</span><progress ${bed.gesamt ? `max="${bed.gesamt}" value="${bed.fertig}"` : ''}></progress></div>`;
  if (bed.fehler) return `<div class="bedzeile fehler" role="status"><span>${esc(bed.fehler)}</span><button class="knopf hell klein" data-a="${bed.geladen ? 'bed-nochmal' : 'bed-ja'}">Noch einmal</button><button class="knopf hell klein" data-a="bed-nein">Schließen</button></div>`;
  if (bed.geladen && !bed.sucht && !bed.wartet && bed.frage && s.frage) { const b = bedBefund(); if (b.ohne) return `<div class="bedzeile" role="status" data-bed-ohne><span>Nach Bedeutung durchsucht: ${b.gesamt - b.ohne} von ${b.gesamt} Unterlagen. Bei ${b.ohne === 1 ? 'einer' : b.ohne} ging es nicht, dort zählen nur die Wörter.</span><button class="knopf hell klein" data-a="bed-nochmal">Noch einmal</button></div>`; }
  if (bed.geladen) return bed.sucht || bed.wartet ? `<div class="bedzeile still" role="status"><span>${bed.sucht ? bedSatz() : ''}</span>${bed.wartet ? `<button class="knopf klein" data-a="treffer-zeigen">${bed.wartet} ${bed.wartet === 1 ? 'weiterer' : 'weitere'} Treffer · zeigen</button>` : ''}</div>` : '';
  if (!bed.frage) return '';
  return `<div class="bedzeile" id="bed-frage"><span><b>Auch nach Bedeutung suchen?</b> Dann findet „Finden“ auch, was nur dem Sinn nach passt. Dafür wird einmal ein Sprachmodell auf dieses Gerät geladen (rund 140 MB).</span><button class="knopf klein" data-a="bed-ja">Ja</button><button class="knopf hell klein" data-a="bed-nein">Nein</button></div>`;
}
/* Was die Bedeutungssuche gerade tut (0.9.70): erst der passende Bereich, dann der Rest, mit Restzeit. Vorher stand „Abschnitt 10 von 2862“ da, und bis zum Ende kam nichts. */
const bedRest = () => { const r = T().bedeutung.rest && T().bedeutung.rest(); if (!r || !r.offen) return ''; const m = r.minuten; return m === null ? '' : m < 1 ? ', gleich fertig' : m < 90 ? `, etwa ${Math.round(m)} min` : `, etwa ${Math.round(m / 60)} Stunden`; };
function bedSatz(){ const b = bed.bereiche.map(esc).join(' und '); if (bed.lage) return `Sucht auch nach Bedeutung … ${esc(bed.lage)}`;
  if (bed.stufe < (b ? 0 : 1)) return b ? `Sucht nach Bedeutung, zuerst in ${b} …` : `Sucht auch nach Bedeutung${bedRest()} …`;
  return `${b ? `Zuerst in ${b} gesucht` : 'Erste Treffer stehen da'} · Rest läuft${bedRest()}. Du kannst weiterarbeiten.`; }
/* Vorrechnen ohne Frage (0.9.70): nach dem Öffnen und nach dem Ablegen, damit die erste Suche nicht warten muss. Nie während Ablegen oder Sichern, nicht im Akkubetrieb unter 30 %. */
const bedPause = () => ord.laeuft || sichLauf.an || echt.laeuft || bed.akkuLeer || bed.halt;
let bedVorUhr = 0; function bedVorrechnen(ab = 20000, neu = false){ clearTimeout(bedVorUhr); bedVorUhr = setTimeout(async () => { if (!bed.geladen || bed.phase || bed.sucht || !T() || !echt.liste || !echt.liste.length || !T().bedeutung.vorrechnen) return;
  if (bedPause()) return bedVorrechnen(ab); try { const a = navigator.getBattery && await navigator.getBattery(); bed.akkuLeer = !!a && !a.charging && a.level < 0.3; if (bed.akkuLeer) return bedVorrechnen(600000);
    const hg = a && a.charging ? hintergrund('suchen', 'Private Akte bereitet die Suche vor', () => { bed.halt = true; hg.ende(); }) : null, u = hg && setInterval(() => { const r = T().bedeutung.rest(); if (r) hg.stand(`noch ${r.offen} von ${r.gesamt}`, r.gesamt - r.offen, r.gesamt); }, 5000); // bei dunklem Bildschirm nur am Ladegerät
    try { await T().bedeutung.vorrechnen(bedStand(), neu); einstBedZeigen(); } finally { if (hg) { clearInterval(u); hg.ende(); } } } catch { /* die nächste Frage rechnet weiter */ } }, ab); }
function bedZeigen(){ const o = $('bedort'); if (o) o.innerHTML = bedZeile(); einstBedZeigen(); trefferSetzen(); }
/* Die Liste springt nicht (0.9.70): wer schon gerollt oder in die Treffer getippt hat, behält sie; was dazukam, steht als „n weitere Treffer · zeigen“ da. */
function trefferSetzen(jetzt){ const t = $('trefferort'); if (!t || !s.frage) return; const neu = treffer(), ids = h => [...h.matchAll(/data-a="echt-auf" data-id="([^"]+)"/g)].map(m => m[1]);
  if (!jetzt && bed.fest && t.querySelector('[data-id]')) { const da = new Set([...t.querySelectorAll('[data-a=echt-auf]')].map(x => x.dataset.id)), n = ids(neu).filter(i => !da.has(i)).length; if (n !== bed.wartet) { bed.wartet = n; const o = $('bedort'); if (o) o.innerHTML = bedZeile(); } return; }
  bed.wartet = 0; t.innerHTML = neu; }
A['treffer-zeigen'] = () => { bed.fest = false; bed.y0 = scrollY; trefferSetzen(true); const o = $('bedort'); if (o) o.innerHTML = bedZeile(); };
addEventListener('scroll', () => { if (s.frage && !bed.fest && Math.abs(scrollY - bed.y0) > 60) bed.fest = true; }, {passive:true});
document.addEventListener('pointerdown', ev => { if (s.frage && ev.target.closest && ev.target.closest('#trefferort')) bed.fest = true; }, true);
async function bedPruefen(){ try { if (T() && T().bedeutung.moeglich()) bed.geladen = (await T().bedeutung.zustand()).geladen; if (bed.geladen) { T().bedeutung.pause && T().bedeutung.pause(bedPause); bedVorrechnen(); } } catch (e) { bed.geladen = null; } bedZeigen(); }
async function bedSuchen(){
  const frage = s.frage; bed.fest = false; bed.wartet = 0; bed.y0 = scrollY; if (!frage || !bed.geladen || !T() || echt.liste === null || !/\p{L}{3}/u.test(frage)) return; // reine Nummern und Daten haben keinen Sinn, nur Zeichen
  const nr = ++bed.nr, gilt = () => bed.nr === nr && s.frage === frage && !bed.halt; bed.sucht = true; bed.stufe = -1; bed.bereiche = T().bedeutung.bereicheZu ? T().bedeutung.bereicheZu(frage) : []; bedZeigen(); T().bedeutung.pause && T().bedeutung.pause(bedPause); let gezeigt = '';
  bed.halt = false; const hg = hintergrund('suchen', 'Private Akte sucht', () => { bed.halt = true; }), hgUhr = setInterval(() => { const r = T().bedeutung.rest && T().bedeutung.rest(); if (r) hg.stand(`noch ${r.offen} von ${r.gesamt}`, r.gesamt - r.offen, r.gesamt); }, 3000);
  const zwischen = (h, info) => { if (!gilt()) return; bed.treffer = h; bed.zu = frage; bed.bereiche = info.bereiche; bed.stufe = info.stufe; const bild = $('trefferort') ? treffer() : ''; if (bild !== gezeigt) { gezeigt = bild; bedZeigen(); } else { const o = $('bedort'); if (o) o.innerHTML = bedZeile(); } }; // steht dasselbe da, bleibt die Liste, wie sie ist
  const takt = setInterval(() => { const l = T().bedeutung.lage ? T().bedeutung.lage() : ''; if (!gilt()) return; bed.lage = l; const o = $('bedort'), z = bedZeile(); if (o && o.dataset.z !== z) { o.dataset.z = z; o.innerHTML = z; } }, 700); // nur die Zeile, nicht die ganze Trefferliste
  try { const h = await T().bedeutung.suchen(frage, bedStand(), { weiter:gilt, zwischen }); if (!gilt()) return; bed.treffer = h; bed.zu = frage; }
  catch (e) { if (!gilt()) return; bed.treffer = e && e.treffer || []; bed.zu = frage; bed.fehler = e && e.message === 'SUCHE_FRIST' ? 'Das Sprachmodell antwortet nicht. Die Wörter gelten.' : 'Die Suche nach Bedeutung hat nicht geklappt. Die Wörter gelten.'; }
  finally { clearInterval(takt); clearInterval(hgUhr); hg.ende(); if (bed.nr === nr) { bed.lage = ''; bed.sucht = false; einstBedZeigen(); if (s.frage === frage || !s.frage) bedZeigen(); else bedVorrechnen(3000); } }
  const l = bed.treffer; if (bed.zu === frage && T().bedeutung.seiten && await T().bedeutung.seiten([...l.filter(h => h.imText), ...l.filter(h => !h.imText && h.naehe !== null).sort((a, b) => b.naehe - a.naehe)], () => bed.zu === frage && s.frage === frage) && bed.zu === frage) bedZeigen(); // die Seiten kommen nach
}
A['bed-nein'] = () => { bed.frage = false; bed.fehler = ''; bedZeigen(); };
A['bed-stopp'] = async () => { try { await T().bedeutung.abbrechen(); } catch (e) {} };
A['bed-ja'] = async () => {
  if (bed.phase) return; bed.fehler = ''; bed.phase = 'laden'; bed.fertig = 0; bed.gesamt = 155e6; bedZeigen();
  try {
    await T().bedeutung.laden();
    for (;;) { const z = await T().bedeutung.zustand(); bed.fertig = z.fertig; bed.gesamt = z.gesamt; bed.quelle = z.quelle || ''; bedZeigen();
      if (z.geladen) break; if (z.fehler || !z.laeuft) throw new Error(z.fehler || 'MODEL_DOWNLOAD');
      await new Promise(r => setTimeout(r, 400)); }
    bed.geladen = true; bed.phase = 'lesen'; bed.fertig = 0; bed.gesamt = 0; bedZeigen();
    bed.phase = ''; bed.frage = false; bedZeigen(); toast('Die Suche nach Bedeutung ist eingerichtet.'); if (s.frage) bedSuchen(); else bedVorrechnen(1000);
  } catch (e) {
    const k = e && e.message; bed.phase = '';
    bed.fehler = bed.geladen && !(k in BED_FEHLER) ? 'Das Lesen der Unterlagen hat nicht geklappt.' : bedGrund(k);
    bedZeigen();
  }
};

/* ---------- Zurück (Klaus 17.11.): der Zurück-Knopf von Android, Browser oder Maus geht in der App einen Schritt zurück –
   erst das offene Fenster, dann das Menü, die Suche, der Bereich, die Ansicht. Erst am Anfang und beim zweiten Zurück
   kurz hintereinander verlässt man die App. Die App legt dafür je Schritt einen Eintrag in den Verlauf des Browsers. ---------- */
/* ---------- Klone im Rahmen (0.5.0, Klaus 17.11.): Datei-Organizer und Workflow PDF laufen unverändert in einem Rahmen ----------
   Die Seiten liegen unter rahmen/ (tools/rahmen-bauen.mjs): Brücke der Akte als erstes Skript, <base> auf den Klon, Farbdatei.
   Der Rahmen hat einen eigenen Ort (#rahmenort), damit ein Fenster der Akte (z. B. „Ordner in die Akte legen“) darüber aufgehen
   kann, ohne dass der Klon neu lädt. Nachrichten nur vom eigenen Ursprung und nur aus dem offenen Rahmen. */
const RAHMEN = {
 organizer:{name:'Datei-Organizer', unter:'Dateien sortieren, dann an die Akte übergeben', seite:'datei-organizer/app/index.html', stil:farbStilFest(['#aee2cc','#cdeede','#e4f3d6'],'#0f4a43','#107c41','#e4f1eb')},
 kalender:{name:'Kalender', unter:'Termine, Fristen und Notizen', seite:'kalender/index.html', stil:farbStilFest(['#d9cdf3','#e8e0f8','#f3effb'],'#3b2372','#5b3aa6','#efeaf9')},
 /* Private Brain (0.7.0): die echte, veröffentlichte Web-App unter ihrer eigenen Adresse (dieselbe Seite wie Pages von Privat-Brain-Pro),
    unverändert und mit eigenem Speicher. Ein Klon Datei für Datei liefe nicht: die Web-Seite entsteht dort erst beim Bauen (`build:web`). */
 brain:{name:'Private Brain', unter:'Mails und Dateien – die eigene App', url:window.PA_PRO ? './klone/privat-brain-pro/index.html' : '../Privat-Brain-Pro/', stil:farbStilFest(['#f9c9ad','#fcdcc8','#fdeee4'],'#6b2a12','#c2552c','#fbece4')},
 wfpdf:{name:'Workflow PDF', unter:'Scannen, ausfüllen, bearbeiten – „Teilen“: in die Akte oder an ein anderes Programm', seite:'workflow-pdf/index.html', stil:farbStilFest(['#f6c3cb','#fbdde1','#fdeef0'],'#6b1226','#9b1f38','#f8e6e9')}
};
function farbStilFest(k, schrift, akz, fl){ return `--k1:${k[0]};--k2:${k[1]};--k3:${k[2]};--schrift:${schrift};--akz:${akz};--fl:${fl}`; }
const rahmen = { was:null, wartet:null };
/* Schriftgröße „A··A“ (0.9.86, Klaus 31.12.2026: „Schrift ist viel zu groß … keine Möglichkeit, die anzupassen“): der gemeinsame Baustein der Pro-Apps (native/pro-bedienung.js, byte-gleich aus Private Brain Pro) setzt und merkt 85 bis 150 %
   je Gerät, hier steht nur das Fenster dazu. Es wächst nur die Schrift (rem). Kalender und „Stapel prüfen“ ziehen über „storage“ mit, Private Brain liest denselben Merker beim Öffnen. */
const schriftJetzt = () => +document.documentElement.dataset.proSchrift || 100;
function fSchrift(){ const p = schriftJetzt(); menueZu();
  fenster(`${fk('Schriftgröße')}<div class="schrift-feld" data-schrift><b style="font-size:13px" aria-hidden="true">A</b><input type="range" min="85" max="150" step="5" value="${p}" aria-label="Schriftgröße" data-schrift-regler><b style="font-size:22px" aria-hidden="true">A</b><output data-schrift-zahl>${p} %</output></div>
   <div class="reihe"><button class="knopf hell" data-a="schrift-100" ${p === 100 ? 'disabled' : ''}>Zurück auf 100 %</button><button class="knopf gruen" data-a="zu">Fertig</button></div>`, 'schriftfenster'); }
function schriftSetzen(v){ if (window.ProBedienung) ProBedienung.schriftSetzen(v); const p = schriftJetzt(), f = document.querySelector('[data-schrift]'); if (f) { f.querySelector('input').value = p; f.querySelector('output').textContent = `${p} %`; document.querySelector('[data-a=schrift-100]').disabled = p === 100; }
  dispatchEvent(new Event('resize')); /* Leisten und Kacheln messen neu */ }
addEventListener('storage', e => { if (e.key === 'pro_schrift_v1' && window.ProBedienung) { ProBedienung.schriftSetzen(e.newValue, { merken:false }); dispatchEvent(new Event('resize')); } }); /* in Private Brain geändert */
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('[data-schrift-regler]')) schriftSetzen(e.target.value); });
/* Kalender (Plan 02.12. P7): Notizen und Tagebuch als Knöpfe in der Leiste – ein Tipp öffnet den Kasten im Kalender und springt hin,
   noch einer klappt ihn zu. Welche Kästen offen sind, meldet der Kalender („pa-kaesten“); dann leuchtet der Knopf. */
const kalKaesten = {};
const kalKastenKnoepfe = () => [['notizen', 'notiz', 'Notizen'], ['tagebuch', 'buch', 'Tagebuch']].map(([k, i, t]) =>
  `<button class="geist kalkasten${kalKaesten[k] ? ' an' : ''}" data-a="kal-kasten" data-k="${k}" aria-label="${t}" title="${t}" aria-pressed="${!!kalKaesten[k]}">${ic(i)}</button>`).join('');
/* In der Pro-App gibt es kein ../ neben der Akte: dort die veröffentlichte Adresse (Android/Windows öffnen sie im Browser bzw. der installierten App). */
const FAMILIENBUERO = window.PA_PRO ? 'https://lausiklauskn-png.github.io/Familienbuero-Pro/' : '../Familienbuero-Pro/';
/* KI-Richter im Mycel-Netz aus (0.9.63, Befund HS-WPP 22.12.2026): Mycel-Fenster, Pinnwand und Such-Tool von Private Brain können Frage und Treffer-Titel im Klartext
   an einen KI-Anbieter schicken (ab Werk aus, eigener Schlüssel). In der Akte ist das ausgeblendet und gesperrt, bis Sage-Protokol es an der Quelle behebt.
   Die Hülle greift von außen in den Rahmen derselben Adresse – die Klone bleiben gleich, auch Fenster im Rahmen (Werkzeuge von Private Brain) sind dabei.
   Die Suche nach Bedeutung bleibt. */
window.SAGE_KI_RICHTER_AUS = true;
const RICHTER_ORTE = '.pbpin-judgectl,.judge-ctl,.sbkim-sw-richterrow,label[for="sbkim-sw-richter"],label[for="sbkim-sw-view-ki"]', RICHTER_WORT = /^\s*(?:🧠|⚖️)\s*(?:KI-Richter|AI judge)/;
function richterAus(w){ let d; try { d = w.document; if (!d || !d.documentElement || d.__paRichterAus) return; d.__paRichterAus = true; w.SAGE_KI_RICHTER_AUS = true; } catch { return; } // fremde Adresse; die Marke kennt Sage-Protokol selbst seit 3dd85dd
  const nein = () => Promise.reject(new w.Error('Der KI-Richter ist in der Privaten Akte aus.')), zu = m => { if (!m || m.__paRichterAus) return m;
    /* eine flache Kopie, nie eine über dem Original: Private Brain sperrt seit 1.0.79 selbst und löscht die Funktionen, darunter käme sonst das Original wieder hervor */
    try { const aus = { value:nein, enumerable:true, configurable:true, writable:true }, neu = Object.create(Object.getPrototypeOf(m), { ...Object.getOwnPropertyDescriptors(m), __paRichterAus:{ value:true, configurable:true }, hybridMatch:aus, queryLocalJudged:aus }); return neu; } catch { return m; } };
  let match = zu(w.SbkimMatch); try { Object.defineProperty(w, 'SbkimMatch', { configurable:true, enumerable:true, get:() => match, set:v => { match = zu(v); } }); } catch { /* Private Brain ab 1.0.79 hält die Stelle selbst fest, ohne diese Funktionen; sonst ersetzen */ if (w.SbkimMatch && w.SbkimMatch.hybridMatch) try { w.SbkimMatch = match; } catch { /* der Versand unten ist trotzdem zu */ } }
  const holen = w.fetch; w.fetch = function (u, o) { if (o && typeof o.body === 'string' && /ABSICHT der Frage erfüllt/.test(o.body)) return nein(); return holen.apply(this, arguments); }; // Pinnwand: eigener Weg ohne Modul 04
  const weg = e => { if (e && e.style) e.style.setProperty('display', 'none', 'important'); }, sehen = () => { d.querySelectorAll(RICHTER_ORTE).forEach(weg); d.querySelectorAll('button').forEach(b => { if (RICHTER_WORT.test(b.textContent)) weg(b.parentElement && b.parentElement.querySelector('select,input[type=password]') ? b.parentElement : b); });
    d.querySelectorAll('iframe').forEach(f => { if (f.__paRichter) return; f.__paRichter = true; const hin = () => { try { richterAus(f.contentWindow); } catch { /* fremd */ } }; f.addEventListener('load', hin); hin(); }); };
  let dran = false; new w.MutationObserver(() => { if (dran) return; dran = true; w.setTimeout(() => { dran = false; sehen(); }, 60); }).observe(d.documentElement, { childList:true, subtree:true }); sehen(); }
/* Private Brain im Rahmen: KI nur mit Maske (0.9.66, HS5 23.12.2026). Mit eigenem Schlüssel gingen Dateitext („KI zu …“) und Bilder (Texterkennung über Mistral und Google Vision,
   Bildbeschreibung) unverdeckt hinaus. Hier zu; offen bleiben nur die Mail-Wege, die vorher verdecken. Gesperrt ist der Versand selbst: Texte an Mistral gehen nur, wenn der Aufruf aus einem
   der Mail-Skripte kommt – ein neuer Weg im Klon ist damit von selbst zu. Der Klon bleibt gleich; ohne Cloud nimmt er, was auf dem Gerät da ist. */
const KI_ZU = 'In der Privaten Akte gesperrt: Der Inhalt ginge unverdeckt an die KI.', KI_MAIL_WEGE = /\/(?:mail-workspace|native-mail-ai|native-mail-translation)\.js/;
/* Private Brain trägt eine ältere Maske (0.9.73, Datenschutz: Namen in Listen mit Überschrift und Trennzeichen). Jeder KI-Weg dort (Mail beantworten, „KI beim Schreiben“, Mail übersetzen, ✦) verdeckt über
   Modul 25 (`SbkimPseudonym`): die Akte liest mit ihrer eigenen, neueren Maske mit und nennt die Namen, die dort fehlen. Geht das nicht, gibt es keinen verdeckten Text, also geht auch nichts hinaus.
   Muster aus der Familienakte 2.28.147 (public/apps/fa-pbmail-bruecke.js). `__paMaskeMitAus` nur für die Gegenprobe. */
function maskeMitlesen(w){ const mit = p => { if (!p || typeof p.pseudonymize !== 'function' || p.__paMaske || window.__paMaskeMitAus) return p;
    return Object.assign(Object.create(Object.getPrototypeOf(p)), p, { __paMaske:true, pseudonymize(text, wahl) { const namen = T() ? T().rahmen.maskeNamen(String(text || '')) : null;
      if (!namen) throw new w.Error('Die Angaben ließen sich nicht sicher verdecken. Es geht nichts hinaus.');
      return p.pseudonymize(text, { ...(wahl || {}), values:[...((wahl && wahl.values) || []), ...namen] }); } }); };
  let modul = mit(w.SbkimPseudonym); try { Object.defineProperty(w, 'SbkimPseudonym', { configurable:true, enumerable:true, get:() => modul, set:p => { modul = mit(p); } }); } catch { w.SbkimPseudonym = modul; } }
function kiNurMitMaske(w){ let d; try { d = w.document; if (!d || !d.documentElement || !/^https?:$/.test(w.location.protocol)) return; } catch { return; } // fremde oder leere Seite
  if (!w.__paKiZu) { w.__paKiZu = { mail:false }; maskeMitlesen(w); const holen = w.fetch;
    w.fetch = function (u, o) { let ziel = ''; try { ziel = new w.URL(String((u && u.url) || u), d.baseURI).href; } catch { /* der Browser meldet es */ }
      const bild = /^https:\/\/([a-z0-9-]*vision\.googleapis\.com|api\.mistral\.ai\/v1\/ocr)/i.test(ziel) || (/^https:\/\/api\.mistral\.ai\//i.test(ziel) && (typeof (o && o.body) !== 'string' || /"image_url"/.test(o.body)));
      if (bild || (/^https:\/\/api\.mistral\.ai\//i.test(ziel) && !w.__paKiZu.mail)) return Promise.reject(new w.Error(KI_ZU));
      return holen.apply(this, arguments); };
    new w.MutationObserver(() => { if (!w.__paKiZu.dran) { w.__paKiZu.dran = true; w.setTimeout(() => { w.__paKiZu.dran = false; kiNurMitMaske(w); }, 60); } }).observe(d.documentElement, { childList:true, subtree:true }); }
  const setzen = (n, f) => { const alt = w[n]; if (typeof alt !== 'function' || alt.__paKiZu) return; const neu = f(alt); neu.__paKiZu = true; w[n] = neu; };
  setzen('mistralChat', alt => function () { if (!KI_MAIL_WEGE.test(new w.Error().stack || '')) return Promise.reject(new w.Error(KI_ZU)); w.__paKiZu.mail = true; try { return alt.apply(this, arguments); } finally { w.__paKiZu.mail = false; } });
  for (const n of ['mistralOcr', 'mistralOcrPdf', 'googleVisionEU', 'mistralDescribe']) setzen(n, () => () => Promise.reject(new w.Error(KI_ZU)));
  setzen('euCaptionOn', () => () => false); // sonst startete das Modell auf dem Gerät nicht
  const satz = (nach, id, text) => { if (!nach || d.getElementById(id)) return; const e = d.createElement('p'); e.id = id; e.className = 'hint'; e.setAttribute('role', 'note'); e.textContent = text; nach.after(e); };
  setzen('openKiModal', alt => function () { const r = alt.apply(this, arguments); for (const i of ['kiQ', 'kiSum', 'kiAsk']) { const e = d.getElementById(i); if (e) e.disabled = true; }
    const zeile = d.getElementById('kiQ')?.previousElementSibling; if (zeile) { zeile.id = 'pa-ki-grund'; zeile.textContent = `${KI_ZU} Fragen zu Unterlagen beantwortet der Co-Pilot der Akte, dort werden Namen und Nummern vorher verdeckt.`; } return r; });
  const wahl = d.getElementById('aiProvider'), eu = d.getElementById('capEU');
  if (wahl) { const g = wahl.querySelector('option[value="google"]'); if (g) g.disabled = true; satz(wahl.closest('label') || wahl, 'pa-ki-ocr-grund', 'In der Privaten Akte gilt der Schlüssel nur für Mails (Schreiben und Übersetzen, vorher verdeckt). Texterkennung über Mistral und Google ist gesperrt: Bilder lassen sich nicht verdecken.'); }
  if (eu) { eu.disabled = true; satz(eu.closest('.switch') || eu, 'pa-ki-bild-grund', 'In der Privaten Akte gesperrt: Bilder lassen sich nicht verdecken. Die Beschreibung auf dem Gerät bleibt.'); }
  d.querySelectorAll('iframe').forEach(f => { if (f.__paKiZu) return; f.__paKiZu = true; const hin = () => kiNurMitMaske(f.contentWindow); f.addEventListener('load', hin); hin(); }); }
/* So früh wie möglich, nicht erst bei „load“: Private Brain beschreibt vorgemerkte Fotos schon beim Start. Nach jedem Neuladen im Rahmen von vorn (die alte Seite zählt nicht). */
function kiWache(f){ let uhr = 0, alt = null; const los = () => { clearInterval(uhr); const ende = Date.now() + 120000; uhr = setInterval(() => { if (!f.isConnected || Date.now() > ende) return clearInterval(uhr); nach(); }, 10); };
  const nach = () => { try { const w = f.contentWindow; kiNurMitMaske(w); const z = w.__paKiZu; if (!z || z === alt) return; if (!z.gehoert) { z.gehoert = true; w.addEventListener('pagehide', () => { alt = z; los(); }); } if (w.document.readyState === 'complete') clearInterval(uhr); } catch { clearInterval(uhr); } };
  f.addEventListener('load', nach); los(); }
/* Windows bis 0.9.65: die Quellseite von Private Brain meldete im Paket ihren eigenen Service Worker an, der zuerst aus seinem Vorrat antwortet – nach dem Update käme die alte Seite
   (mit der alten Pinnwand) wieder. In der App gleich beim Start abmelden, nur diesen einen; ist das beim Öffnen noch nicht fertig, wartet der Rahmen höchstens 1,5 s. Im Browser gehört er der eigenen App, dort nie. */
let brainVorrat = null, brainVorratFertig = false;
function brainVorratWeg(){ return brainVorrat || (brainVorrat = Promise.race([(async () => { try { for (const r of await navigator.serviceWorker.getRegistrations()) if (/\/klone\/privat-brain-pro\/$/.test(new URL(r.scope).pathname)) await r.unregister(); for (const k of await caches.keys()) if (k.startsWith('private-brain-')) await caches.delete(k); } catch { /* ohne Service Worker nichts zu tun */ } })(), new Promise(o => setTimeout(o, 1500))]).then(() => { brainVorratFertig = true; })); }
if (window.PA_PRO && !window.__paVorratAlt) brainVorratWeg();
function fRahmen(was, frage = '', dateien = null){
  const r = RAHMEN[was]; zu(); rahmen.was = was; if (was === 'kalender' && $('kalender-frage')) $('kalender-frage').remove(); rahmen.wartet = dateien;
  $('rahmenort').innerHTML = `<div class="rahmenfenster" style="${r.stil}" role="dialog" aria-modal="true" aria-label="${r.name}">
   <div class="fkopf"><h2>${r.name}<small>${r.unter}</small></h2><span class="rahmenmeldung" id="rahmen-meldung" role="status" aria-live="polite"></span>${was === 'kalender' ? `<button class="geist" data-a="schrift" aria-label="Schriftgröße" title="Schriftgröße">${zeichen('schrift')}</button>` + kalKastenKnoepfe() : ''}${glockeKnopf()}<button class="knopf hell klein" data-a="rahmen-zu">‹ Akte</button></div>
   <iframe id="rahmen" title="${r.name}" allow="camera; microphone; clipboard-write; web-share; fullscreen"></iframe></div>`;
  const adresse = `./rahmen/${r.seite}?v=${FASSUNG}${frage ? '&' + frage : ''}`;
  /* Lädt im Rahmen je die ungepatchte Startseite des Klons (Neuladen, Link „zurück zur App“), kommt gleich wieder die Seite mit Brücke. */
  const f = $('rahmen');
  if (rahmenAlt && !r.url) { const alt = rahmenAlt; alt.then(() => { if ($('rahmen') === f) f.src = adresse; }); } // der alte schreibt noch: erst danach laden, sonst sieht der neue den Stand davor
  f.addEventListener('load', () => { richterAus(f.contentWindow); sichHoeren(f.contentWindow); });
  if (was === 'brain') kiWache(f);
  if (r.url) { const hin = () => { if ($('rahmen') === f) f.src = r.url + (frage.startsWith('#') ? frage : ''); }; const maske = was === 'brain' && T() ? T().rahmen.maskeBereit().catch(() => false) : null; /* erst die Maske der Akte, dann die Seite (maskeMitlesen) */ if (window.PA_PRO && was === 'brain' && !brainVorratFertig && !window.__paVorratAlt) brainVorratWeg().then(() => maske).then(hin); else if (maske) maske.then(hin); else hin(); return; } // #mail: Private Brain gleich im Postfach (P16b)
  f.addEventListener('load', () => { try { const w = f.contentWindow; if (!w.document.documentElement.dataset.paEingebettet && /(~rahmen|\/|\/index\.html)$/.test(w.location.pathname)) f.src = `./rahmen/${r.seite}?v=${FASSUNG}`; } catch { /* fremde Seite: bleibt */ } });
  if (!rahmenAlt) f.src = adresse;
}
/* Bestätigung in der Leiste des Rahmens (Klaus 18.11.: nach „PDF erstellen“ war nicht zu sehen, dass der Scan schon in der Akte liegt –
   die Meldung der Akte lag unter dem Rahmen, die im Klon wurde von dessen eigener überschrieben). Bleibt 12 s stehen. */
let rahmenMeldZeit = 0;
function rahmenMelden(t, gut = true){ const o = $('rahmen-meldung'); if (!o) return; o.textContent = (gut ? '✓ ' : '') + t; o.className = 'rahmenmeldung an' + (gut ? '' : ' schlecht'); clearTimeout(rahmenMeldZeit); rahmenMeldZeit = setTimeout(() => { o.textContent = ''; o.className = 'rahmenmeldung'; }, 12000); }
/* Rahmen schließen ohne Verlust (0.9.58, gemessen: ein Datensatz, den der Klon beim Tipp auf „‹ Akte“ gerade schreibt, war weg – das Entfernen des
   Rahmens bricht seine Schreibvorgänge ab). Der Rahmen verschwindet sofort, bleibt aber unsichtbar stehen, bis der Klon fertig geschrieben hat
   (paFertig in seiner Brücke: Eingabe abschließen, sichern, Schreibvorgang der Datenbank abwarten), höchstens 2 s. Der Ort wird dafür nur
   umbenannt, nicht verschoben – ein verschobener Rahmen lädt neu. */
let rahmenAlt = null;
function rahmenAbraeumen(){
  const ort = $('rahmenort'), f = $('rahmen'); let fertig = null; try { fertig = f && f.contentWindow.paFertig; } catch { /* fremde Seite */ }
  if (!fertig) { ort.innerHTML = ''; return; }
  const neu = ort.cloneNode(false); ort.removeAttribute('id'); f.removeAttribute('id'); const m = ort.querySelector('#rahmen-meldung'); if (m) m.removeAttribute('id'); ort.hidden = true; ort.setAttribute('aria-hidden', 'true'); ort.dataset.rahmenAlt = '1'; ort.style.display = 'none'; ort.after(neu);
  const lauf = Promise.race([Promise.resolve().then(() => fertig()), new Promise(r => setTimeout(r, 2000))]).catch(() => {}).then(() => { ort.remove(); if (rahmenAlt === lauf) rahmenAlt = null; }); rahmenAlt = lauf;
}
function rahmenZu(){ if (window.PASprache) window.PASprache.isolationAus(); rahmenAbraeumen(); rahmen.was = null; rahmen.wartet = null; echtLaden().then(() => { if (s.ansicht === 'start') mainZeigen(); }).catch(() => {}); }
/* Kalender und Notizen (0.6.0): die Ansicht der Familienakte läuft im Rahmen (rahmen/kalender). Sie meldet, was gespeichert wurde
   (steht dann in der Leiste des Rahmens), und dass sich etwas geändert hat (dann stimmen „Fällig“, der Baum und die Glocke wieder).
   Die Glocke ist dieselbe Seite noch einmal, unsichtbar, nur mit der App-Glocke des Klons: sie läutet, solange die Akte offen ist;
   zu sehen ist sie nie – die Akte zeigt das Glockensymbol und das Glockenfeld. */
/* Erst wenn die Startseite steht (0.9.71): der Rahmen lädt rund 1 MB und bremste sonst das erste Bild. Im Hintergrund zeichnet der Browser nicht – dann nach der Frist. */
function nachDemBild(tun){ let da = false; const los = () => { if (da) return; da = true; tun(); }; setTimeout(los, 3000);
  requestAnimationFrame(() => setTimeout(() => window.requestIdleCallback ? requestIdleCallback(los, { timeout:2000 }) : setTimeout(los, 300), 0)); }
/* ⛔ Die Glocke schreibt in den verbundenen Kalender: nie neu laden, nur neu lesen lassen. Ein Neuladen mitten im Schreiben ließ denselben Termin zweimal entstehen (eigener Fund 01.01.2027). */
const neuLesen = f => { if (f && f.contentWindow) f.contentWindow.postMessage({ typ:'pa-neu-lesen' }, location.origin); }, glockeLesen = () => neuLesen($('glocke'));
addEventListener('privateakte:termin-neu', glockeLesen);
function glockeStarten(){ if ($('glocke') || !T()) return; const f = document.createElement('iframe'); f.id = 'glocke'; f.title = 'Erinnerung'; f.hidden = true; f.src = `./rahmen/kalender/index.html?v=${FASSUNG}&nur=glocke`; document.body.appendChild(f); }
/* Beim Holen im Hintergrund sind Termine hier und im Kalender geändert: die Meldung bleibt stehen und führt zur Frage (0.9.63). */
function kalenderFrage(t){ let m = $('kalender-frage'); if (!m) { m = document.createElement('div'); m.id = 'kalender-frage'; m.className = 'kopie-meldung'; m.setAttribute('role', 'alert'); document.body.append(m); }
  m.innerHTML = `<span>${esc(t)}</span><button class="knopf gruen" data-a="kalender-entscheiden">Jetzt entscheiden</button><button class="rund" data-a="kalender-frage-zu" aria-label="Meldung ausblenden">${ic('zu')}</button>`; }
A['kalender-frage-zu'] = () => { const m = $('kalender-frage'); if (m) m.remove(); };
A['kalender-entscheiden'] = () => { A['kalender-frage-zu'](); menueZu(); fRahmen('kalender', 'fragen=1'); };
addEventListener('message', async ev => {
  if (ev.origin !== location.origin) return; const d = ev.data || {}, k = $('rahmen'), g = $('glocke');
  const ausKalender = k && rahmen.was === 'kalender' && ev.source === k.contentWindow, ausGlocke = g && ev.source === g.contentWindow;
  if (!ausKalender && !ausGlocke) return;
  if (d.typ === 'pa-kaesten' && ausKalender) { Object.assign(kalKaesten, d.offen || {}); document.querySelectorAll('.kalkasten').forEach(b => { const an = !!kalKaesten[b.dataset.k]; b.classList.toggle('an', an); b.setAttribute('aria-pressed', String(an)); }); }
  if (d.typ === 'pa-familie-jetzt') setTimeout(brRunde, 500); if (d.typ === 'pa-geraete-verbinden' && ausKalender) A['verbinden-qr']();
  if (d.typ === 'pa-kalender-meldung' && ausKalender) rahmenMelden(String(d.text || ''), d.gut !== false);
  if (d.typ === 'pa-kalender-meldung' && ausGlocke && !(k && rahmen.was === 'kalender')) d.fragen ? kalenderFrage(String(d.text || '')) : toast(String(d.text || '')); /* Abgleich FA #9: die Glocke holt, wenn der Kalender zu ist */
  if (d.typ === 'pa-kalender-geaendert') { const vorher = JSON.stringify(echt.termine); await termineLaden(); if (ausKalender && g) glockeLesen(); /* neu zeichnen nur, wenn sich wirklich etwas geändert hat – sonst klappt zu, was gerade aufgeklappt wurde */ if (ausGlocke && vorher !== JSON.stringify(echt.termine) && s.ansicht === 'start' && !$('rahmenort').innerHTML && !$('fensterort').innerHTML && !s.frage && !sprech.an) mainZeigen(); }
  if (d.typ === 'pa-glocke' && ausGlocke) { glocke.laeutet = !!d.an; glockeNeu(); } /* läutet es, wackelt nur die Glocke; der Rahmen der Glocke bleibt unsichtbar (Ton und Meldung des Geräts kommen von dort) */
  /* Seitenleiste der Familienakte im Kalender: Zurück und Startseite schließen den Kalender, „Seite wählen“ zeigt den Baum, Hilfe die Hilfe der Akte. */
  if (d.typ === 'pa-kalender-geh' && ausKalender) { rahmenZu(); if (d.wohin === 'start' || d.wohin === 'baum') { s.ansicht = d.wohin; s.bereich = null; s.frage = ''; zu(); zeigen(); scrollTo(0, 0); } if (d.wohin === 'hilfe') A.hilfe(); }
  if (d.typ === 'pa-kalender-oeffnen' && ausGlocke) fRahmen('kalender', `tag=${encodeURIComponent(String(d.tag || ''))}&id=${encodeURIComponent(String(d.id || ''))}`);
});
/* ---------- Vorbild-Zeile (2.28.131, FA #444 `app/vorbild-zeile.tsx` im Aussehen der Akte) ----------
   Nach einer Korrektur am Stift (Absender, Art, Bereich, Person, Titel) oder einer neuen Angabe zur Person: EINE Zeile unten
   „Auch 11 weitere Unterlagen mit derselben Kontonummer …3000 ändern? [Alle ändern] [Einzeln ansehen] [×]“, danach „✓ n Unterlagen geändert ·
   Rückgängig“. Mehrere Vorschläge kommen nacheinander. Nie still; nichts ohne Tipp. */
const vbz = {plaene:[], fertig:null, einzeln:false, laeuft:false};
const vbzWert = (feld, w) => !w ? '' : feld === 'person' ? (personName(w) || w) : w;
function vorbildZeigen(){
  let el = $('vorbild-zeile'); const p = vbz.plaene[0], V = T() && T().vorbild;
  if ((!p && !vbz.fertig) || !V) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'vorbild-zeile'; el.className = 'vbz'; el.setAttribute('role', 'status'); el.setAttribute('data-vorbild-zeile', ''); document.body.appendChild(el); }
  if (vbz.fertig) { const n = vbz.fertig.n;
    el.innerHTML = `<div class="vbz-kopf"><span>${vbz.fertig.satz ? '✓ ' + esc(vbz.fertig.satz) : `✓ ${n} ${n === 1 ? 'Unterlage' : 'Unterlagen'} ${vbz.fertig.wort || 'geändert'}`}</span>${vbz.fertig.dazu ? `<button class="knopf hell klein" data-a="vbz-dazu" ${vbz.laeuft ? 'disabled' : ''}>${esc(vbz.fertig.dazu.text)}</button>` : ''}<button class="knopf hell klein" data-a="vbz-zurueck" ${vbz.laeuft ? 'disabled' : ''}>Rückgängig</button><button class="rund klein geist" data-a="vbz-zu" aria-label="Schließen" data-tipp="Schließen">${ic('zu')}</button></div>`; return; }
  const alleText = p.plan.feld === 'titel' ? 'Alle so benennen' : p.plan.feld === 'person' ? 'Alle zuordnen' : 'Alle ändern';
  const satz = p.satz || V.satz(p.plan);
  el.innerHTML = `<div class="vbz-kopf"><span class="vbz-satz"><b>${esc(satz)}</b>${p.plan.feld !== 'titel' ? ` <small>${esc(V.feldWort(p.plan.feld))}: ${esc(vbzWert(p.plan.feld, p.plan.wert))}</small>` : ''}</span>
    <button class="knopf gruen klein" data-a="vbz-alle" ${vbz.laeuft ? 'disabled' : ''}>${alleText}</button><button class="knopf hell klein" data-a="vbz-einzeln" aria-expanded="${vbz.einzeln}"><span class="vbz-lang">Einzeln ansehen</span><span class="vbz-kurz">Einzeln</span></button><button class="rund klein geist" data-a="vbz-zu" aria-label="Nicht ändern" data-tipp="Nicht ändern">${ic('zu')}</button></div>
   ${vbz.einzeln ? `<form class="vbz-liste" data-form="vbz-einzeln"><label class="ordzeile"><input type="checkbox" class="haken" data-vbz-alle checked><span class="mitte"><strong>Alle</strong></span></label>
    ${p.plan.vorschlaege.map(v => `<label class="ordzeile"><input type="checkbox" class="haken" name="v" value="${esc(v.id)}" checked><span class="mitte"><strong>${esc(v.titel)}</strong><small>${esc(vbzWert(p.plan.feld, v.alt) || '–')} → ${esc(vbzWert(p.plan.feld, v.neu))}${v.grund && p.plan.feld === 'person' ? ' · ' + esc(v.grund) : ''}</small></span></label>`).join('')}
    <div class="reihe"><button class="knopf gruen" type="submit" ${vbz.laeuft ? 'disabled' : ''}>Übernehmen</button></div></form>` : ''}`;
}
async function vbzUebernehmen(ids){
  const p = vbz.plaene[0], V = T().vorbild; if (!p || !ids.length || vbz.laeuft) return;
  vbz.laeuft = true; vorbildZeigen();
  try {
    let n, rueck;
    if (p.plan.feld === 'titel') { const wahl = p.plan.vorschlaege.filter(v => ids.includes(v.id)); n = await V.titelSetzen(wahl.map(v => ({id:v.id, titel:v.neu})), `Titelmuster wie „${p.von}“`); rueck = {felder:[], titel:wahl.map(v => ({id:v.id, titel:v.alt || v.titel})), abs:{}}; }
    else { const r = await V.setzen(ids.map(id => ({id, feld:p.plan.feld, wert:p.plan.wert})), {von:p.von, grund:p.plan.kennung || p.grund || 'Vorbild'}, p.dazu ? {personDazu:true} : {}); n = r.n; rueck = r.rueck; }
    vbz.plaene.shift(); vbz.einzeln = false; vbz.fertig = {n, rueck, wort:p.plan.feld === 'titel' ? 'umbenannt' : p.plan.feld === 'person' ? 'zugeordnet' : 'geändert'};
    await echtLaden();
  } catch (e) { toast(e && e.message ? e.message : 'Das ging nicht.'); }
  finally { vbz.laeuft = false; vorbildZeigen(); }
}
A['vbz-alle'] = () => { const p = vbz.plaene[0]; if (p) vbzUebernehmen(p.plan.vorschlaege.map(v => v.id)); };
A['vbz-einzeln'] = () => { vbz.einzeln = !vbz.einzeln; vorbildZeigen(); };
A['vbz-zu'] = () => { if (vbz.fertig) vbz.fertig = null; else vbz.plaene.shift(); vbz.einzeln = false; vorbildZeigen(); };
/* „Wie vorher.“ nur, wenn alles zurückgenommen ist; sonst, was wirklich war (0.9.72). r: { n zurückgenommen, offen nicht (ganz), grund } */
function rueckWort(r){ if (!r || !r.offen) return 'Wie vorher.'; const g = r.grund || 'Wurde inzwischen geändert.'; return r.n ? `Teilweise zurückgenommen, bei ${r.offen} ${r.offen === 1 ? 'Unterlage' : 'Unterlagen'} nicht: ${g}` : `Nichts zurückgenommen: ${g}`; }
A['vbz-zurueck'] = async () => { const f = vbz.fertig; if (!f || vbz.laeuft) return; vbz.laeuft = true; vorbildZeigen();
  try { let r; if (f.zurueck) r = await f.zurueck(); else { const soll = ['betraege', 'felder', 'titel'].reduce((n, k) => n + (f.rueck[k] || []).length, 0), n = await T().vorbild.zurueck(f.rueck); r = soll ? { n, offen:Math.max(0, soll - n) } : null; } vbz.fertig = null; toast(rueckWort(r)); await echtLaden(); } catch (e) { toast(e && e.message ? e.message : 'Das ging nicht.'); } finally { vbz.laeuft = false; vorbildZeigen(); } };
A['vbz-dazu'] = async () => { const f = vbz.fertig; if (!f || !f.dazu || vbz.laeuft) return; vbz.laeuft = true; vorbildZeigen(); try { await f.dazu.tun(); } catch (e) { toast(fehlerText(e)); } finally { vbz.laeuft = false; vorbildZeigen(); } };
document.addEventListener('change', ev => { const a = ev.target.closest && ev.target.closest('[data-vbz-alle]'); if (!a) return; a.closest('form').querySelectorAll('input[name=v]').forEach(i => { i.checked = a.checked; }); });
document.addEventListener('submit', ev => { const f = ev.target; if (f.dataset.form !== 'vbz-einzeln') return; ev.preventDefault(); vbzUebernehmen([...f.querySelectorAll('input[name=v]:checked')].map(i => i.value)); });
/* „Weg ist weg“ (0.9.63): konnte eine PDF beim Speichern nicht aufgeräumt werden, ist sie trotzdem gespeichert – und die Akte sagt es. Kommt aus dem
   Hauptfenster (src/steuer.ts pdfLib) oder aus einem Rahmen (rahmen/pdf-rein.js). Bleibt stehen, bis sie weggetippt wird. */
function pdfRest(){ if ($('pdf-rest')) return; const m = document.createElement('div'); m.id = 'pdf-rest'; m.className = 'kopie-meldung'; m.setAttribute('role', 'alert');
  m.innerHTML = `<span>In der gespeicherten PDF kann noch stehen, was du entfernt hast. Bitte nicht weitergeben.</span><button class="rund" data-a="pdf-rest-zu" aria-label="Meldung ausblenden">${ic('zu')}</button>`; document.body.append(m); }
addEventListener('pa-pdf-rest', pdfRest);
const PDF_GRUND = { unterschrieben:'Unterschriebene PDF: unverändert weitergegeben, sonst wäre die Unterschrift ungültig.', verschluesselt:'Geschützte PDF: unverändert weitergegeben, nicht auf Entferntes geprüft.',
  gemeinsam:'Diese PDF konnte nicht vollständig bereinigt werden – Entferntes kann noch darin stehen.', angehaengt:'Diese PDF konnte nicht bereinigt werden – frühere Stände können noch darin stehen.' };
addEventListener('pa-pdf-hinweis', ev => toast(PDF_GRUND[ev.detail] || 'Diese PDF konnte nicht vollständig bereinigt werden – Entferntes kann noch darin stehen.'));
addEventListener('message', ev => { if (ev.origin === location.origin && ev.data && ev.data.typ === 'pa-pdf-rest') pdfRest(); });
/* ---------- Stapel prüfen (0.9.44, Klaus 09.12.2026: „genau derselbe Ablauf wie in der Familienakte“) ----------
   Das Werkzeug der Familienakte läuft unverändert in einem eigenen Rahmen (rahmen/stapel, Gestell src/stapel-seite.tsx). Der Rahmen bleibt
   unsichtbar stehen, solange im Hintergrund gelesen wird (Lesen, Texterkennung, Trennen, Vorschläge); am Ende „n Briefe bereit zum Prüfen“
   mit „Prüfen“. Abgelegt wird erst nach „Stimmt“ und „Ablegen“ – dann liegen die Briefe in der Akte und die Termine im Kalender. */
const stapel = { laeuft:false, text:'', bereit:null };
function stapelRahmen(){ return $('stapelrahmen'); }
A.stapel = () => {
  zu(); const f = stapelRahmen();
  if (f) { f.hidden = false; f.contentWindow.postMessage({typ:'pa-stapel-pruefen'}, location.origin); stapel.bereit = null; stapelLeiste(); return; }
  const n = document.createElement('iframe'); n.id = 'stapelrahmen'; n.title = 'Stapel prüfen'; n.className = 'stapelrahmen';
  n.setAttribute('allow', 'clipboard-write; fullscreen'); n.src = `./rahmen/stapel/index.html?v=${FASSUNG}`; document.body.appendChild(n);
};
A['stapel-pruefen'] = () => A.stapel();
function stapelLeiste(){
  let l = $('stapelleiste'); const t = stapel.bereit ? stapel.bereit : stapel.laeuft ? `Stapel wird vorbereitet … ${stapel.text}` : '';
  if (!t) { if (l) l.remove(); return; }
  if (!l) { l = document.createElement('div'); l.id = 'stapelleiste'; l.className = 'stapelleiste'; l.setAttribute('role', 'status'); document.body.appendChild(l); }
  l.innerHTML = `<span>${esc(t)}</span>${stapel.bereit ? '<button class="knopf gruen klein" data-a="stapel-pruefen" data-stapel-bereit>Prüfen</button>' : ''}`;
}
addEventListener('message', ev => {
  const f = stapelRahmen(); if (!f || ev.origin !== location.origin || ev.source !== f.contentWindow) return; const d = ev.data || {};
  if (d.typ === 'pa-stapel-stand') { stapel.laeuft = !!d.laeuft; stapel.text = String(d.text || ''); stapelLeiste(); }
  if (d.typ === 'pa-stapel-bereit') { const b = Number(d.briefe) || 0; stapel.laeuft = false;
    stapel.bereit = d.fehler && !b ? String(d.fehler) : `${b} ${b === 1 ? 'Brief' : 'Briefe'} bereit zum Prüfen`; stapelLeiste(); }
  if (d.typ === 'pa-stapel-abgelegt' || d.typ === 'pa-kalender-geaendert') { glockeLesen(); /* die Glocke schreibt Bestätigtes in den verbundenen Kalender, sonst erst beim nächsten Start */ echtLaden().then(() => termineLaden()).then(() => { if (f.hidden && s.ansicht !== 'start') zeigen(); }).catch(() => {}); }
  const schliessen = () => { glockeLesen(); if (stapel.laeuft || stapel.bereit) f.hidden = true; else f.remove(); stapelLeiste(); echtLaden().then(() => termineLaden()).then(() => zeigen()).catch(() => {}); };
  if (d.typ === 'pa-stapel-zu') { stapel.laeuft = stapel.laeuft || !!d.laeuft; schliessen(); }
  if (d.typ === 'pa-stapel-dokument') { schliessen(); echtLaden().then(() => fEcht(String(d.id || ''))).catch(() => {}); }
  if (d.typ === 'pa-stapel-termine') { schliessen(); fRahmen('kalender', 'alle=1'); }
});
/* Private Brain Pro im Rahmen: Bereich der Akte zu dem, was Private Brain nennt (andere Schreibweise = derselbe; unbekannt bleibt als eigener Bereich,
   leer → „Sonstiges“); Ordnerfreigaben der Akte; Rückweg zur Mail je Unterlage (nur auf diesem Gerät gemerkt, pa_herkunft_v1). */
const brainBereich = b => { const w = String(b || '').replace(/\s+/g, ' ').trim().slice(0, 80); if (!w) return 'Sonstiges'; return echtBereiche().find(x => bereichKern(x) === bereichKern(w)) || w; };
async function akteOrte(){ const p = paTresor(); if (!p || !p.orte) return []; try { const r = await p.orte(); return (r && Array.isArray(r.orte) ? r.orte : []).filter(o => typeof o === 'string' && o.startsWith('content://')); } catch { return []; } }
const HERKUNFT = 'pa_herkunft_v1';
const herkunftLesen = () => { try { return JSON.parse(localStorage.getItem(HERKUNFT) || '{}') || {}; } catch { return {}; } };
function herkunftMerken(id, rueckweg){ const i = rueckweg.indexOf('#pb-mail='); if (i < 0 || rueckweg.length > 4000) return; const m = herkunftLesen(); m[id] = rueckweg.slice(i); try { localStorage.setItem(HERKUNFT, JSON.stringify(m)); } catch { /* gilt dann nur jetzt */ } }
// Rückweg: auf dem Gerät gemerkt, sonst aus dem Register (reist mit dem Backup; Abgleich Familienakte 2.28.106).
const mailWeg = id => herkunftLesen()[id] || T().mailHerkunft.anker((echt.liste || []).find(x => x.id === id)) || '';
A['echt-mail'] = e => { const h = mailWeg(e.dataset.id); if (h) fRahmen('brain', h); };
A['echt-wfpdf'] = async e => {
  try { const d = (echt.liste || []).find(x => x.id === e.dataset.id), datei = await T().dateiHinaus(e.dataset.id); fRahmen('wfpdf', '', [new File([datei], (d && d.originalName) || datei.name, {type:datei.type, lastModified:datei.lastModified})]); }
  catch (err) { toast(fehlerText(err)); }
};
/* Übergabe aus dem eigenständigen Datei-Organizer (0.7.4, Organizer 0.4.19, Klaus 18.11.): er öffnet `?empfang=organizer` im selben
   Browser; sobald der Tresor offen ist, meldet die Akte „pa-empfang-bereit“ an das öffnende Fenster und nimmt dasselbe Paket an wie
   aus dem Rahmen. Nur Fenster derselben Adresse. */
/* Haken für den Datei-Organizer im Rahmen (2.28.123, wie window.FamilienakteRahmen der Familienakte; Brücke rahmen/organizer-bruecke.js):
   Leck-Prüfung, „Person = du“ und Gesundheit aus tresor.js (src/rahmen-akte.ts), „Direkt mit Claude“ aus ki.js (erst bei Bedarf geladen). */
const kiFuerRahmen = async () => { if (!window.PrivateAkteKI) { if (!window.PAKiLaden) throw new Error('Der Co-Pilot ist nicht geladen.'); await window.PAKiLaden(); } return window.PrivateAkteKI; };
/* Text in einer anderen Sprache geht nur nach einem ausdrücklichen Ja an eine KI (0.9.64, HS5 22.12.2026): die Maske verdeckt darin nicht sicher. EIN Fenster für alle Wege, auch aus den
   Rahmen (src/fremd-frage.ts): Co-Pilot, Kopieren, „Mit großer KI sortieren“, Stapel prüfen, Datei-Organizer. Gezeigt wird genau der verdeckte Text; Enter, Esc und Zurück heißen Nein. */
const fremd = { reihe: Promise.resolve(), antwort: null };
function fremdZu(ja){ const n = $('fremdfrage'), a = fremd.antwort; if (!n || !a) return; fremd.antwort = null; n.remove(); a(ja === true); }
/* Die fremden Zeilen sind markiert, das Feld steht gleich an der ersten – davor kommt sonst nur die feste Anleitung des Auftrags. */
function fremdText(text){ const z = text.split('\n').map(t => ({t, m:T().fremd.offen(t)}));
  if (!z.some(x => x.m)) { let a = 0, b = z.length; while (a < b) { const m = (a + b) >> 1; if (T().fremd.offen(z.slice(0, m + 1).map(x => x.t).join('\n'))) b = m; else a = m + 1; } if (z[a]) z[a].m = true; }
  const ab = Math.max(0, z.findIndex(x => x.m)); let n = 0; const teil = z.filter((x, i) => i < ab || (n += x.t.length) < 20000);
  return teil.map(x => x.m ? `<mark>${esc(x.t)}</mark>` : esc(x.t)).join('\n') + (teil.length < z.length ? ' …' : ''); }
function frageFenster(titel, satz, was, nein, ja, fokus){ return new Promise(ok => {
  const vor = document.activeElement, n = document.createElement('div');
  fremd.antwort = ja => { try { if (vor && vor.isConnected) vor.focus({preventScroll:true}); } catch { /* war im Rahmen */ } ok(ja); };
  n.id = 'fremdfrage'; n.className = 'schleier'; n.innerHTML = `<div class="fenster" role="alertdialog" aria-modal="true" aria-labelledby="ff-titel" aria-describedby="ff-satz"><div class="fkopf"><h2 id="ff-titel">${esc(titel)}</h2></div>
    <p id="ff-satz">${esc(satz)}</p>${was}
    <div class="reihe"><button class="knopf ${fokus === 'ja' ? 'hell' : ''}" type="button" data-ff="nein">${esc(nein)}</button><button class="knopf ${fokus === 'ja' ? '' : 'hell'}" type="button" data-ff="ja">${esc(ja)}</button></div></div>`;
  n.addEventListener('click', ev => { ev.stopPropagation(); const k = ev.target.closest('[data-ff]'); if (k) fremdZu(k.dataset.ff === 'ja'); else if (ev.target === n) fremdZu(false); });
  n.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Escape') { ev.preventDefault(); fremdZu(false); }
    if (ev.key === 'Tab') { const l = [...n.querySelectorAll('pre,button')], i = l.indexOf(document.activeElement); ev.preventDefault(); l[(i + (ev.shiftKey ? -1 : 1) + l.length) % l.length].focus(); } });
  document.body.appendChild(n); n.querySelector(`[data-ff=${fokus}]`).focus({preventScroll:true});
  const feld = n.querySelector('pre'), marke = feld?.querySelector('mark'); if (marke) feld.scrollTop = Math.max(0, marke.offsetTop - feld.offsetTop - 10); }); }
const fremdFenster = text => { const [titel, satz] = T().fremd.frage.split('\n\n'); return frageFenster(titel, satz, `<b class="ff-was">Das ginge hinaus:</b><pre tabindex="0">${fremdText(text)}</pre>`, 'Nicht weitergeben', 'Trotzdem weitergeben', 'nein'); };
/* Eine einfache Ja-Nein-Frage über allem, nacheinander mit der Sprachfrage (0.9.78). Esc, Zurück und daneben tippen heißen Nein. */
window.PAFrage = (titel, satz) => { const lauf = fremd.reihe.then(() => frageFenster(titel, satz, '', 'Nein', 'Ja', 'ja')); fremd.reihe = lauf.catch(() => {}); return lauf; };
window.PAFremdFrage = text => { const t = String(text || ''), lauf = fremd.reihe.then(async () => { if (!T()) return false; if (!T().fremd.offen(t)) return true; if (!await fremdFenster(t)) return false; T().fremd.erlauben(t); return true; });
  fremd.reihe = lauf.catch(() => {}); return lauf; };
window.PrivateAkteRahmen = {
  // Der Organizer ruft diese Prüfung vor dem Kopieren und vor dem Senden: hier gehört auch die Frage nach der Sprache hin (wie Familienakte 2.28.138)
  fremdFragt: true, // die Akte fragt bei anderer Sprache selbst (leckPruefen), der Organizer nicht noch einmal
  leckPruefen: async text => { const t = String(text || ''), l = await T().rahmen.leckPruefen(t); return l.leck || await window.PAFremdFrage(t) ? l : { leck: true, grund: T().fremd.nein, kennungen: [] }; },
  kiDirekt: async () => { try { return await (await kiFuerRahmen()).rahmenDirekt(); } catch (e) { return { grund: fehlerText(e) }; } },
  // „Mit KI übersetzen“ in Workflow PDF (0.9.64): nur Verdecktes geht hinaus; lädt die Maske nicht, geht nichts hinaus
  uebersetzenMaske: async (texte, info) => { try { return await (await kiFuerRahmen()).uebersetzen.verdecken(texte, info); } catch { const s = 'Die Maske ließ sich nicht laden. Es geht nichts hinaus.'; return { texte: [], sperre: s, zurueck: async () => { throw new Error(s); } }; } },
  ich: () => T().rahmen.ich(),
  ichImText: text => T().rahmen.ichImText(String(text || '')),
  // FA 2.28.128: Person der Akte im Text – nur Kennung, Name, Trefferarten, sicher (Anschrift/Nummern bleiben im Hauptfenster)
  personImText: text => T().rahmen.personImText(String(text || '')),
  haushalt: () => T().rahmen.haushalt(),
  personenStand: () => T().rahmen.personenStand(),
  gesundheitZurKi: () => { try { return T().rahmen.gesundheitZurKi(); } catch { return 'verdeckt'; } },
  // Runde 2.28.124: „PDF mit Text“ – dieselbe Wahl wie „Stapel prüfen“ der Akte; hoeren meldet Änderungen beider Seiten.
  textNutzen: { lesen: () => T().rahmen.textNutzen.lesen(), waehlen: an => T().rahmen.textNutzen.waehlen(an === true), hoeren: f => T().rahmen.textNutzen.hoeren(f) },
  // Runde 2.28.125 (Spiegelbild zu FA #423): zweites Ziel „Familienakte“ über den gemeinsamen Pro-Tresor (Fach eingang-familienakte).
  // 0.9.57 (HS5 21.12.2026): drittes Ziel „Private Brain Pro“ – derselbe Weg, Fach eingang-private-brain (ziel „private-brain“).
  ziele: [{ id:'private-akte', name:'Private Akte', art:'akte' }, { id:'familienakte', name:'Familienakte', art:'akte', ueber:'pro-tresor' },
    { id:'private-brain', name:'Private Brain Pro', art:'app', ueber:'pro-tresor' }],
  zielBereit: async id => {
    if (id !== 'familienakte' && id !== 'private-brain') return { ok:true };
    const t = paTresor(); let z = null; try { z = t ? await t.zustand() : null; } catch { /* nicht erreichbar */ }
    return z && z.status === 'offen' ? { ok:true } : { ok:false, grund:id === 'private-brain' ? PB_NICHT_BEREIT : FA_NICHT_BEREIT };
  },
};
const FA_NICHT_BEREIT = 'Für die Familienakte den gemeinsamen Pro-Tresor in der Android- oder Windows-App verbinden und entsperren – dann noch einmal übergeben.';
const PB_NICHT_BEREIT = 'Für Private Brain Pro den gemeinsamen Pro-Tresor in der Android- oder Windows-App verbinden und entsperren – dann noch einmal übergeben.';
/* Tresor-Ziele aus dem Organizer: Fach, Wortlaut der Zeile. */
const TRESOR_ZIELE = { familienakte:{ an:'An die Familienakte', grund:() => FA_NICHT_BEREIT }, 'private-brain':{ an:'An Private Brain Pro', grund:() => PB_NICHT_BEREIT } };
/* Ein Stück in den Tresor für die Familienakte (Vertrag des Klons, Kennung aus der Prüfsumme wie bei der Steuermappe). */
async function anFaSenden(datei, dokumentId, bezug, ziel = 'familienakte'){
  const t = paTresor(); if (!t) throw new Error(ziel === 'private-brain' ? PB_NICHT_BEREIT : FA_NICHT_BEREIT);
  if (datei.size > 20 * 1024 * 1024) throw new Error(`${datei.name}: über 20 MB.`);
  const u = new Uint8Array(await datei.arrayBuffer()), sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', u))].map(b => b.toString(16).padStart(2, '0')).join('');
  let b = ''; for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode(...u.subarray(i, i + 0x8000));
  // Kennung aus Inhalt, Name und Übergabe (0.9.68): dieselbe Übergabe noch einmal erkennt der Tresor wieder, eine neue mit geänderten Angaben weist er nicht mehr als Konflikt ab
  const kenn = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode([sha, datei.name, dokumentId, bezug].join('|'))))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
  const r = await t.senden({ ziel, transferId:`pa-${kenn}`, documentId:dokumentId, bezug, name:datei.name, mime:datei.type || 'application/octet-stream', data:btoa(b) });
  if (!r || r.sha256 !== sha || r.size !== datei.size) throw new Error('Der Tresor hat die Weitergabe nicht passend bestätigt.');
}
const empfang = { an:new URLSearchParams(location.search).get('empfang') === 'organizer' && !!window.opener, uhr:0 };
function empfangStarten(){ if (!empfang.an || empfang.uhr) return; const sag = () => { try { window.opener.postMessage({typ:'pa-empfang-bereit'}, location.origin); } catch { clearInterval(empfang.uhr); } }; sag(); empfang.uhr = setInterval(sag, 500); setTimeout(() => clearInterval(empfang.uhr), 120000); }
addEventListener('message', async ev => {
  const f = $('rahmen'), ausRahmen = !!f && ev.source === f.contentWindow, ausOpener = empfang.an && ev.source === window.opener;
  if (ev.origin !== location.origin || (!ausRahmen && !ausOpener)) return;
  if (ausOpener && (ev.data || {}).typ !== 'pa-organizer-uebergabe') return;
  if (ausOpener) clearInterval(empfang.uhr);
  const d = ev.data || {}, antwort = m => { try { ev.source.postMessage(m, location.origin); } catch { /* Fenster ist schon zu */ } };
  if (d.typ === 'pa-wfpdf-bereit' && rahmen.wartet) { const dateien = rahmen.wartet; rahmen.wartet = null; antwort({typ:'pa-wfpdf-oeffnen', id:'akte', dateien}); return; }
  if (d.typ === 'pa-organizer-uebergabe' && (d.ziel === 'familienakte' || d.ziel === 'private-brain') && ausRahmen) {
    const tz = TRESOR_ZIELE[d.ziel];
    try {
      if (typeof d.index !== 'string' || !Array.isArray(d.dateien) || !d.dateien.length) throw new Error('Die Übergabe ist leer.');
      antwort({typ:'pa-organizer-wartet', id:d.id}); // viele Dateien brauchen im Pro-Tresor länger als die Frist der Brücke
      const b = await window.PrivateAkteRahmen.zielBereit(d.ziel);
      if (!b.ok) { antwort({typ:'pa-organizer-angenommen', id:d.id, ok:false, text:b.grund, je:d.dateien.map(x => ({ pfad:x.pfad, name:String(x.pfad).split('/').pop(), stand:'fehler', text:b.grund }))}); return; }
      // EINE Zeile „An die Familienakte übergeben · k von n“ (bzw. „An Private Brain Pro …“) in der Leiste des Rahmens, am Ende das Ergebnis
      const zeile = t => { const o = $('rahmen-meldung'); if (o) { o.textContent = t; o.className = 'rahmenmeldung an'; } };
      let halt = false; const hg = hintergrund('uebergeben', tz.an + ' übergeben', () => { halt = true; }); let r; // „Anhalten“: was noch nicht drüben ist, bleibt mit Grund im Organizer; die Sortierung zu den übergebenen geht noch mit
      try { r = await T().organizer.anFamilienakte(String(d.id || Date.now()), d.index, d.dateien, (f, dok, bez) => halt && f.name !== 'organizer-index.json' ? Promise.reject(new Error('Angehalten – bleibt im Organizer.')) : anFaSenden(f, dok, bez, d.ziel), (k, n) => { zeile(`${tz.an} übergeben · ${k} von ${n}`); hg.stand(`${k} von ${n}`, k, n); }, d.ziel); } finally { hg.ende(); }
      antwort({typ:'pa-organizer-angenommen', id:d.id, ok:r.ok, text:r.text, je:r.je});
      rahmenMelden(r.text.replace(/^✓ /, ''), r.ok);
    } catch (err) { antwort({typ:'pa-organizer-angenommen', id:d.id, ok:false, text:fehlerText(err)}); toast(fehlerText(err)); }
    return;
  }
  if (d.typ === 'pa-organizer-uebergabe') {
    try {
      if (typeof d.index !== 'string' || !Array.isArray(d.dateien) || !d.dateien.length) throw new Error('Die Übergabe ist leer.');
      if (ord.laeuft) throw new Error('Die Private Akte legt gerade noch ab. Bitte gleich noch einmal übergeben.');
      if (ordAntwort.offen) { zu(); ordAntworten(); }
      const r = T().organizer.ausStapel(String(d.ordner || 'Datei-Organizer'), d.index, d.dateien);
      Object.assign(ord, r); antwort({typ:'pa-organizer-wartet', id:d.id}); // die Brücke wartet dann ohne Frist auf die Antwort
      ordAntwort.offen = { stuecke:r.stuecke, dateien:d.dateien, da:new Set(), schon:new Set(), nicht:new Set(), gelegt:false, nurGanz:ausOpener, senden:(ok, text, je) => antwort({typ:'pa-organizer-angenommen', id:d.id, ok, text, je}) };
      fOrdner();
    } catch (err) { antwort({typ:'pa-organizer-angenommen', id:d.id, ok:false, text:fehlerText(err)}); toast(fehlerText(err)); }
    return;
  }
  /* „In die Akte“ aus Private Brain Pro im Rahmen (0.9.37, Protokoll 1 – dort docs/ARBEITSTISCH.md): „akte-bereit“ → „akte-hallo“ (Name, Bereiche,
     Ordnerfreigaben der Akte) → „akte-ablegen“ (Dateien mit Bereich) → „akte-abgelegt“. Nur aus dem Rahmen „brain“, nur dieselbe Adresse. */
  if ((d.typ === 'akte-bereit' || d.typ === 'akte-ablegen' || d.typ === 'akte-zurueck') && !(ausRahmen && rahmen.was === 'brain')) return;
  /* „‹“ auf der obersten Ebene des Postfachs (Private Brain Pro 1.0.74): zurück in die Akte – Rahmen zu, die Navigation der Akte bleibt. */
  if (d.typ === 'akte-zurueck') { rahmenZu(); return; }
  if (d.typ === 'akte-bereit') { antwort({typ:'akte-hallo', akte:'private-akte', name:'Private Akte', protokoll:1, bereiche:[...new Set([...echtBereiche(), 'Sonstiges'])], orte:await akteOrte()}); return; }
  if (d.typ === 'akte-ablegen') {
    try {
      const st = (Array.isArray(d.dateien) ? d.dateien : []).filter(x => x && x.datei instanceof File); if (!st.length) throw new Error('Keine Datei angekommen.');
      let neu = 0, da = 0; const wohin = new Set();
      for (const x of st) {
        const bereich = brainBereich(x.bereich), h = x.herkunft && typeof x.herkunft === 'object' ? x.herkunft : null;
        let text = typeof x.text === 'string' ? x.text : ''; if (!text && T().textLesbar(x.datei)) { try { text = (await T().textLesen(x.datei)).text; } catch { text = ''; } }
        const zeile = t => String(t || '').replace(/[·\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
        const notiz = [x.absender ? 'Absender: ' + zeile(x.absender) : '', h && h.art === 'mail' ? 'Mail: ' + zeile(h.betreff || h.von) : '', zeile(x.notiz), 'Aus Private Brain'].filter(Boolean).join(' · ');
        try { const r = await T().ablegen(x.datei, {bereich, datum:/^\d{4}-\d{2}-\d{2}$/.test(x.datum || '') ? x.datum : null, titel:zeile(x.titel) || null, notiz, text}); neu++; wohin.add(bereich);
          const id = r && (r.id || (r.document && r.document.id)); if (id && h && typeof h.rueckweg === 'string') herkunftMerken(id, h.rueckweg); if (id && h) await T().mailHerkunft.setzen(id, h).catch(() => 0); }
        catch (err) { if (/Dublette|schon abgelegt/.test(fehlerText(err) + (err && err.message || ''))) da++; else throw err; }
      }
      await echtLaden();
      const t = neu ? `${neu === 1 ? '„' + st[0].datei.name + '“ liegt' : neu + ' Dateien liegen'} jetzt in der Privaten Akte (${[...wohin].join(', ')}).${da ? ` ${da} ${da === 1 ? 'lag' : 'lagen'} schon dort.` : ''}` : 'Lag schon in der Privaten Akte.';
      antwort({typ:'akte-abgelegt', id:d.id, ok:true, text:t}); rahmenMelden(t);
    } catch (err) { antwort({typ:'akte-abgelegt', id:d.id, ok:false, text:fehlerText(err)}); rahmenMelden(fehlerText(err), false); }
    return;
  }
  if (d.typ === 'pa-wfpdf-ablegen') {
    /* Aus Workflow PDF („Teilen“ oder fertiger Scan): gleich ablegen, Text vorher lesen; Bereich „Sonstiges“, später änderbar ist er nicht – steht in CLAUDE.md. */
    try {
      const dateien = (Array.isArray(d.dateien) ? d.dateien : []).filter(x => x instanceof File); if (!dateien.length) throw new Error('Keine Datei angekommen.');
      let neu = 0, da = 0;
      for (const datei of dateien) {
        let text = ''; if (T().textLesbar(datei)) { try { text = (await T().textLesen(datei)).text; } catch { text = ''; } }
        try { await T().ablegen(datei, {bereich:'Sonstiges', datum:null, titel:null, notiz:d.quelle === 'scan' ? 'Scan aus Workflow PDF' : 'Aus Workflow PDF', text}); neu++; }
        catch (err) { if (/Dublette|schon abgelegt/.test(fehlerText(err) + (err && err.message || ''))) da++; else throw err; }
      }
      await echtLaden();
      const t = neu ? `${neu === 1 ? '„' + dateien[0].name + '“ liegt' : neu + ' Dateien liegen'} jetzt in der Privaten Akte (Sonstiges).` : 'Lag schon in der Privaten Akte.';
      antwort({typ:'pa-wfpdf-abgelegt', id:d.id, ok:true, text:t}); toast(t); rahmenMelden(neu ? t.replace(' (Sonstiges)', '') + ' Zurück mit „‹ Akte“.' : t);
    } catch (err) { antwort({typ:'pa-wfpdf-abgelegt', id:d.id, ok:false, text:fehlerText(err)}); toast(fehlerText(err)); rahmenMelden(fehlerText(err), false); }
  }
});
/* ---------- Akte leeren (Klaus 18.11.: Backup anlegen, beiseite legen, dann alles leeren – auch die Tools) ---------- */
function fLeeren(){
  const n = (echt.liste || []).length, l = letzterExport();
  fenster(`${fk('Akte leeren', 'Endgültig – zurück geht es nur über ein Backup')}
   <p class="hinweis">${l ? `Letztes Backup: ${uhr(l.erstellt)} in „${esc(l.ziel)}“. Was danach dazukam, ist nicht gesichert.` : '<b class="warn">Es gibt noch kein Backup.</b> Was du jetzt leerst, ist weg.'}${br.s?.an ? ' <span data-leeren-geraete>Der Abgleich der Briefe endet auf diesem Gerät, auf den anderen bleibt alles.</span>' : ''}</p>
   <form data-form="leeren"><div class="liste">
    <label class="ordzeile"><input type="checkbox" class="haken" name="akte" checked><span class="mitte"><strong>Unterlagen in der Akte</strong><small>${n} ${n === 1 ? 'Unterlage' : 'Unterlagen'}, auch früher Herausgenommenes</small></span></label>
    <label class="ordzeile"><input type="checkbox" class="haken" name="kalender" checked><span class="mitte"><strong>Termine und Notizen</strong><small>${(echt.termine || []).length} offene Einträge im Kalender, ${echt.notizen || 0} ${echt.notizen === 1 ? 'Notiz' : 'Notizen'}</small></span></label>
    <label class="ordzeile"><input type="checkbox" class="haken" name="wfpdf" checked><span class="mitte"><strong>Bibliothek von Workflow PDF</strong><small>Scans und Arbeitskopien im Tool, samt seinen Einstellungen</small></span></label>
    <label class="ordzeile"><input type="checkbox" class="haken" name="organizer" checked><span class="mitte"><strong>Liste im Datei-Organizer</strong><small style="white-space:normal">nur die sortierte Liste und der Verlauf; die Originale im Ordner bleiben. <b>Was er aus deinen Korrekturen gelernt hat und deine eigenen Kategorien bleiben.</b></small></span></label></div>
    <label style="display:block;margin:10px 0">Zur Sicherheit das Wort <b>leeren</b> eintippen <input class="feld" name="wort" autocomplete="off" autocapitalize="off"></label>
    <div class="reihe"><button class="knopf rot" type="submit">Endgültig leeren</button><button class="knopf hell" type="button" data-a="zu">Abbrechen</button></div></form>`);
}
A['akte-leeren'] = () => fLeeren();
/* Der Kern bleibt (Klaus 18.11.: „das Gelernte soll niemals gelöscht werden – das ist der Kern“): im Datei-Organizer verschwinden nur die
   Liste der Dateien, der Verlauf, der gemerkte Ordner und ein angefangenes Einlesen. Die gelernten Regeln (im gemerkten Stand unter
   „regeln“) werden zurückgeschrieben, die Merker im Browser (eigene Kategorien u. a.) nicht angefasst. Wie „Organizer leeren“ dort. */
/* 0.9.71 (Organizer 0.4.62): der räumt beim Start nur weg, was mit Absicht aus der Liste ging, und fragt sonst „Fehlt dir etwas?“. Wer hier leert, tut es mit Absicht: die getrennten Briefe werden so gemerkt.
   Dazu vergisst er, welche Scans schon getrennt sind (wie sein eigenes „leeren“), sonst ließe sich derselbe Ordner danach nicht noch einmal trennen. Die Briefe sind Kopien, die Originale bleiben. */
async function organizerBriefeWeg(){
  const lies = (db, fach, f) => new Promise(ok => { const q = indexedDB.open(db, 1); q.onupgradeneeded = () => q.transaction.abort(); q.onerror = () => ok(null); q.onsuccess = () => { const d = q.result; try { const r = f(d.transaction(fach).objectStore(fach)); r.onsuccess = () => { d.close(); ok(r.result); }; r.onerror = () => { d.close(); ok(null); }; } catch { d.close(); ok(null); } }; });
  const json = (k, sonst) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || sonst; } catch { return sonst; } };
  const z = await lies('PrivateAkteOrganizer1', 'kv', s1 => s1.get('zustand')), kopien = await lies('PrivateAkteDateiOrganizerDateien1', 'dateien', s1 => s1.getAllKeys());
  const alle = [...((z && z.dateien) || []).map(d => String(d.pfad).split(' › ')[0]), ...Object.keys(json('pa_do-arbeitsablage-v1', {})), ...(kopien || []).map(String)].filter(x => /\.pdf$/i.test(x));
  try { if (alle.length) localStorage.setItem('pa_do-briefe-weg-v1', JSON.stringify([...new Set([...json('pa_do-briefe-weg-v1', []), ...alle])])); } catch { /* voll: dann nennt sie der Organizer, verloren geht nichts */ }
  for (const k of ['motor', 'stapel-briefe', 'stapel-wartet', 'stapel-stelle']) localStorage.removeItem(`pa_do-${k}-v1`);
}
function organizerListeLeeren(){
  return new Promise((ok, nein) => {
    const auf = indexedDB.open('PrivateAkteOrganizer1', 1);
    auf.onupgradeneeded = () => auf.result.createObjectStore('kv');
    auf.onerror = () => nein(auf.error);
    auf.onsuccess = () => { const db = auf.result;
      try {
        const t = db.transaction('kv', 'readwrite'), kv = t.objectStore('kv'), lies = kv.get('zustand'); let regeln = [];
        lies.onsuccess = () => { const z = lies.result; regeln = z && Array.isArray(z.regeln) ? z.regeln : [];
          kv.clear().onsuccess = () => { if (regeln.length) kv.put({fassung:1, ordnerName:'', quelle:'', stufe:0, dateien:[], verlauf:[], regeln, zeit:new Date().toISOString()}, 'zustand'); }; };
        t.oncomplete = () => { db.close(); ok(regeln.length); }; t.onerror = t.onabort = () => { db.close(); nein(t.error); };
      } catch (e) { db.close(); nein(e); }
    };
  });
}
const dbWeg = name => new Promise(ok => { const q = indexedDB.deleteDatabase(name); q.onsuccess = q.onerror = q.onblocked = () => ok(); });
document.addEventListener('submit', async ev => { const f = ev.target; if (f.dataset.form !== 'leeren') return; ev.preventDefault();
  if (f.wort.value.trim().toLowerCase() !== 'leeren') { toast('Bitte das Wort „leeren“ eintippen.'); return; }
  if (sichLauf.an) { toast('Es läuft gerade eine Sicherung. Bitte warten, bis sie fertig ist.'); return; }
  if (!f.akte.checked && !f.kalender.checked && !f.wfpdf.checked && !f.organizer.checked) { toast('Nichts gewählt.'); return; }
  const knopf = f.querySelector('button[type=submit]'); knopf.disabled = true; knopf.textContent = 'Wird geleert …';
  br.leert = true; /* keine Runde dazwischen: sie legte die Familientermine noch einmal hin */
  try {
    rahmenAbraeumen(); if (rahmenAlt) await rahmenAlt; rahmen.was = null; const teile = [];
    /* 0.9.92: zuerst die eigenen Familientermine bei den anderen zurücknehmen; danach wüsste hier niemand mehr davon. Geht es nicht, entscheidet der Mensch, bevor etwas geleert ist. */
    if (f.kalender.checked) { const r = await T().familie.allesZurueck(), wort = r.zahl === 1 ? 'Familientermin' : 'Familientermine';
      if (!r.fertig && !await PAFrage('Trotzdem leeren?', `${r.lesbar === false ? 'Der Akte fehlt gerade ein Teil' : 'Keine Verbindung'}: ${r.zahl} ${wort} ${r.zahl === 1 ? 'bleibt' : 'bleiben'} bei den anderen stehen. ${r.lesbar === false ? 'Hol zuerst zurück, was fehlt, dann' : 'Mit Internet'} nimmt die App sie vorher zurück.`)) { knopf.disabled = false; knopf.textContent = 'Endgültig leeren'; return; }
      if (r.zahl && (r.lesbar !== false || !r.fertig)) teile.push(r.fertig ? `${r.zahl} ${wort} bei den anderen zurückgenommen` : `${r.zahl} ${wort} ${r.zahl === 1 ? 'steht' : 'stehen'} noch bei den anderen`); }
    if (f.akte.checked) { angefangenWeg(); localStorage.removeItem('pa_pm_gegeben'); if (br.s?.an) await B().schalten(false); const r = await T().leeren(); teile.push(`${r.geloescht} ${r.geloescht === 1 ? 'Unterlage' : 'Unterlagen'} gelöscht${r.blieb ? `, ${r.blieb} Dateien blieben liegen` : ''}`); bed.treffer = []; }
    if (f.kalender.checked) { const n = await T().kalender.leeren(); await T().familie.vergessen(); teile.push(`${n} ${n === 1 ? 'Termin oder Notiz' : 'Termine und Notizen'} gelöscht`); glockeLesen(); }
    if (f.wfpdf.checked) { await dbWeg('PrivateAkteWFPDF1'); for (const k of Object.keys(localStorage)) if (k.startsWith('pa_wfpdf_')) localStorage.removeItem(k); teile.push('Workflow PDF geleert'); }
    if (f.organizer.checked) { await organizerBriefeWeg(); const g = await organizerListeLeeren(); for (const db of ['StapelLesen1', 'StapelStand1', 'Striche1']) await dbWeg('PrivateAkteDateiOrganizer' + db); teile.push(`Liste im Datei-Organizer geleert${g ? `, ${g} gelernte ${g === 1 ? 'Regel bleibt' : 'Regeln bleiben'}` : ''}`); }
    zu(); s.frage = ''; await echtLaden(); zeigen(); toast(teile.join(' · ') + '.');
  } catch (err) { knopf.disabled = false; knopf.textContent = 'Endgültig leeren'; toast(fehlerText(err)); } finally { br.leert = false; }
});
const zur = { tiefe:0, still:0, wache:false, zuletzt:0 };
/* ---------- Seitenleiste am Handy (0.6.1, Klaus 18.11.: „am Handy auf jeden Fall, da können die anderen Funktionen hinein“) ----------
   Wie die Seitenleiste der Familienakte (dort app/seitenleiste.tsx, im Kalender läuft sie selbst): ein schmaler Griff am rechten Rand,
   wandert mit; ein Tipp zeigt nach oben, nach unten, Zurück, Startseite, Baum – und was sonst hinter „⋯“ liegt. Bis 1400 px Breite
   (Handy, geteilter Bildschirm, Tablet); am großen Monitor stehen die Knöpfe ohnehin oben. Aussehen und Maße wie im Klon, hier für die Hülle ohne React geschrieben. */
const leiste = { auf:false, gezogen:0 };
/* Verschieben (Klaus 18.11.: für Linkshänder – „anpacken, vier Pfeile, verschieben: nach links, nach unten, nach oben“): den Griff
   lange drücken oder ziehen; er wird dabei rund mit vier Pfeilen, folgt dem Finger und verankert sich, wo man loslässt – am linken
   oder rechten Rand (Höhe frei, 8–92 %) oder unten (Stelle von links frei). Gemerkt im Browser (`pa_leiste`). Ab Werk rechts,
   unterhalb der Mitte. Ein kurzer Tipp öffnet wie bisher; aufgeklappt richten sich die Knöpfe nach der Lage. */
const leistePos = (() => { try { const p = JSON.parse(localStorage.getItem('pa_leiste') || 'null'); if (p && ['l', 'r', 'u'].includes(p.seite) && p.oben >= 8 && p.oben <= 92) return p; } catch { /* Werkseinstellung */ } return {seite:'r', oben:64}; })();
/* Lage: 'l'/'r' = am linken/rechten Rand, `oben` = Höhe in Prozent; 'u' = unten angedockt, `oben` ist dann die Stelle von links in
   Prozent. Unten angedockt ersetzt die Leiste am Handy die untere Leiste der Akte (Klaus 18.11.: „dann kann ich komplett auf die
   untere Navi-Leiste verzichten“) – die tritt dann zurück (`body.leiste-unten`). */
function leisteLage(){ const o = $('seitenleiste'); if (!o) return; const u = leistePos.seite === 'u';
  o.classList.toggle('links', leistePos.seite === 'l'); o.classList.toggle('unten', u); document.body.classList.toggle('leiste-unten', u);
  o.style.top = u ? 'auto' : (leiste.auf ? Math.min(70, Math.max(30, leistePos.oben)) : leistePos.oben) + '%';
  o.style.left = u ? (leiste.auf ? 50 : leistePos.oben) + '%' : ''; }
/* Griff greifbar, ohne zu verdecken (0.9.54, wie FA 2.28.131 #444, Gerätefund Klaus: Tablet geteilt und Handy): um den schmalen Griff eine
   Fangzone von mindestens 44 px (wächst mit der Schrift) – sie greift NUR, wo darunter nichts Bedienbares liegt (Knopf, Link, Feld bleiben
   tippbar); dort scrollt der Finger die Seite nicht, ein Tipp ohne Bewegung öffnet. Keine unsichtbare Fläche über dem Inhalt.
   Maus/Stift in ≈ 40 px Nähe oder Berühren macht den Griff größer (data-nah/data-fasst). Gegenprobe-Schalter __fangzoneAlt, __griffNahAlt. */
const BEDIENBAR = 'a,button,input,select,textarea,label,summary,[role=button],[role=checkbox],[data-a],[contenteditable=""],[contenteditable=true]';
function griffZone(g){ const r = g.getBoundingClientRect(), z = 44 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
  const dx = Math.max(0, (z - r.width) / 2), dy = Math.max(0, (z - r.height) / 2); return {l:r.left - dx, r:r.right + dx, t:r.top - dy, b:r.bottom + dy}; }
function inFangzone(x, y){
  if (globalThis.__fangzoneAlt || leiste.auf) return null; const g = document.querySelector('.seitenleiste-griff'); if (!g || !g.offsetParent) return null;
  const z = griffZone(g); if (x < z.l || x > z.r || y < z.t || y > z.b) return null;
  const unter = document.elementFromPoint(x, y); if (!unter || g.contains(unter)) return null;
  return unter.closest(BEDIENBAR) ? null : g;
}
document.addEventListener('pointerdown', ev => { if (ev.target.closest && ev.target.closest('.seitenleiste-griff')) return; const g = inFangzone(ev.clientX, ev.clientY); if (!g) return;
  ev.preventDefault(); ev.stopPropagation(); g.dataset.fasst = '1';
  leisteZug = {x:ev.clientX, y:ev.clientY, weit:false, fang:true, uhr:setTimeout(leisteZieht, 450)}; }, true);
document.addEventListener('touchstart', ev => { const t = ev.touches[0]; if (t && inFangzone(t.clientX, t.clientY)) ev.preventDefault(); }, {capture:true, passive:false});
document.addEventListener('pointermove', ev => { if (globalThis.__griffNahAlt || ev.pointerType === 'touch') return; const g = document.querySelector('.seitenleiste-griff'); if (!g) return;
  const r = g.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - ev.clientX, 0, ev.clientX - r.right), Math.max(r.top - ev.clientY, 0, ev.clientY - r.bottom));
  if (d <= 40) g.dataset.nah = '1'; else delete g.dataset.nah; }, {passive:true});
document.addEventListener('pointerdown', ev => { const g = ev.target.closest && ev.target.closest('.seitenleiste-griff'); if (g) g.dataset.fasst = '1'; }, true);
let leisteZug = null;
const leisteZieht = () => { if (!leisteZug) return; leisteZug.weit = true; const o = $('seitenleiste'); if (o) o.classList.add('zieht'); };
document.addEventListener('pointerdown', ev => { const g = ev.target.closest && ev.target.closest('.seitenleiste-griff'); if (!g) return; leisteZug = {x:ev.clientX, y:ev.clientY, weit:false, uhr:setTimeout(leisteZieht, 450)}; try { g.setPointerCapture(ev.pointerId); } catch { /* geht auch ohne */ } });
document.addEventListener('pointermove', ev => { if (!leisteZug) return; if (!leisteZug.weit && Math.hypot(ev.clientX - leisteZug.x, ev.clientY - leisteZug.y) < 10) return;
  leisteZieht(); const o = $('seitenleiste');
  /* beim Ziehen folgt der runde Knopf dem Finger; verankert wird beim Loslassen */
  o.classList.remove('links', 'unten'); o.style.top = ev.clientY + 'px'; o.style.left = ev.clientX + 'px'; o.classList.add('frei');
  if (ev.clientY > innerHeight * .86) { leistePos.seite = 'u'; leistePos.oben = Math.round(Math.min(92, Math.max(8, ev.clientX / innerWidth * 100))); }
  else { leistePos.seite = ev.clientX < innerWidth / 2 ? 'l' : 'r'; leistePos.oben = Math.round(Math.min(92, Math.max(8, ev.clientY / innerHeight * 100))); } });
const leisteLos = () => { const gf = document.querySelector('.seitenleiste-griff[data-fasst]'); if (gf) delete gf.dataset.fasst; if (!leisteZug) return; const weit = leisteZug.weit, fang = leisteZug.fang; clearTimeout(leisteZug.uhr); leisteZug = null; if (fang && !weit) { leiste.fangAuf = Date.now(); A['leiste-auf'](); return; } const o = $('seitenleiste'); if (o) o.classList.remove('zieht', 'frei');
  if (weit) { leiste.gezogen = Date.now(); try { localStorage.setItem('pa_leiste', JSON.stringify(leistePos)); } catch { /* gilt bis zum Neuladen */ } leisteLage(); } };
document.addEventListener('pointerup', leisteLos); document.addEventListener('pointercancel', leisteLos);
document.addEventListener('contextmenu', ev => { if (ev.target.closest && ev.target.closest('.seitenleiste-griff')) ev.preventDefault(); }); /* langer Druck soll kein Menü des Browsers öffnen */
function seitenleisteZeigen(){
  let o = $('seitenleiste'); if (!o) { o = document.createElement('aside'); o.id = 'seitenleiste'; o.className = 'seitenleiste'; o.setAttribute('aria-label', 'Seitenleiste'); document.body.appendChild(o); }
  o.dataset.seitenleiste = leiste.auf ? 'offen' : 'zu'; leisteLage();
  if (!leiste.auf) { o.innerHTML = `<button class="seitenleiste-griff" data-a="leiste-auf" aria-label="Seitenleiste öffnen: nach oben, nach unten, zurück … Ziehen verschiebt sie."><span aria-hidden="true"></span></button>`; return; }
  const k = (a, i, t, attr = '') => `<button role="menuitem" data-a="${a}" ${attr}>${i}<span>${t}</span></button>`;
  o.innerHTML = `<div class="seitenleiste-knoepfe" role="menu"><button class="seitenleiste-zu" data-a="leiste-zu" aria-label="Seitenleiste schließen">${ic('zu')}</button>`
    + k('leiste-oben', ic('hoch'), 'Nach oben') + k('leiste-unten', ic('runter'), 'Nach unten')
    + (zurTiefe() ? k('leiste-zurueck', ic('zurueck'), 'Zurück') : '')
    + (s.ansicht !== 'start' || s.frage || s.bereich ? k('geh', ic('start'), 'Startseite', 'data-zu="start"') : '')
    + [['akten', 'Akten'], ['eingang', 'Eingang'], ['baum', 'Baum']].filter(([id]) => s.ansicht !== id).map(([id, t]) => k('geh', ic(id), t + (id === 'eingang' && einordnenZahl() ? ` <span class="zahl">${einordnenZahl()}</span>` : ''), `data-zu="${id}"`)).join('') + '<hr>'
    + MEHR.map(([a, i, t]) => k(a, i ? ic(i) : zeichen(a), t, 'data-ort="akte"')).join('') + '</div>';
  /* Aufgeklappt bleibt die Leiste ganz im Bild (0.9.21: mit „Mit KI arbeiten“ ist sie eine Zeile höher – weit oben oder unten
     verankert lag sonst ihr Schließen-Knopf außerhalb). */
  if (leistePos.seite !== 'u') { const r = o.getBoundingClientRect(), d = r.top < 6 ? 6 - r.top : r.bottom > innerHeight - 6 ? innerHeight - 6 - r.bottom : 0; if (d) o.style.top = `calc(${o.style.top} + ${Math.round(d)}px)`; }
}
A['nav-klapp'] = () => { const zu = !navZu(); try { localStorage.setItem('pa_nav_zu', zu ? '1' : '0'); } catch { /* gilt bis zum Neuladen */ } navZeigen(); };
A['leiste-auf'] = () => { if (Date.now() - leiste.gezogen < 500) return; /* das war ein Ziehen, kein Tipp */ leiste.auf = true; seitenleisteZeigen(); };
A['leiste-zu'] = () => { leiste.auf = false; seitenleisteZeigen(); };
A['leiste-oben'] = () => scrollTo({top:0, behavior:'smooth'});
A['leiste-unten'] = () => scrollTo({top:document.documentElement.scrollHeight, behavior:'smooth'});
A['leiste-zurueck'] = () => history.back();
/* Nach jedem Tipp (auch auf einen Knopf der Leiste, dessen Handlung oben schon gelaufen ist) klappt die Leiste wieder zu. */
document.addEventListener('click', ev => { if (Date.now() - (leiste.fangAuf || 0) < 600) return; /* der Tipp in der Fangzone hat gerade geöffnet */ if (leiste.auf && !ev.target.closest('.seitenleiste-griff')) { leiste.auf = false; seitenleisteZeigen(); } });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && leiste.auf) { leiste.auf = false; seitenleisteZeigen(); } });
seitenleisteZeigen();
const zurTiefe = () => ($('fremdfrage') ? 1 : 0) + (window.PAVideo && PAVideo.offen ? 1 : 0) + ($('verbinden') ? 1 : 0) + ($('dok-frage') ? 1 : 0) + ($('vollbild') ? 1 : 0) + (window.PADok && PADok.offen ? 1 : 0) + ($('rahmenort').innerHTML ? 1 : 0) + ($('fensterort').innerHTML ? 1 : 0) + ($('menueort').innerHTML ? 1 : 0) + (s.frage ? 1 : 0) + (s.bereich ? 1 : 0) + (s.ansicht !== 'start' ? 1 : 0);
function zurAbgleich(){
  /* 0.9.70: history.go wirkt erst einen Augenblick später. Ging in dieser Lücke ein neues Fenster auf, landete der Sprung auf dem falschen Eintrag, und beim übernächsten Schließen verließ
     der Browser die Seite. Darum wartet der Abgleich, bis der Sprung angekommen ist (popstate), und rechnet dann neu. */
  if (!zur.wache || zur.still) return; const t = zurTiefe();
  if (t > zur.tiefe) { for (; zur.tiefe < t; zur.tiefe++) history.pushState({pa:zur.tiefe + 1}, ''); }
  else if (t < zur.tiefe) { const d = zur.tiefe - t; zur.tiefe = t; zur.still = 1; history.go(-d); clearTimeout(zur.warte); zur.warte = setTimeout(() => { if (zur.still) { zur.still = 0; zurAbgleich(); } }, 3000); /* Rückfall, falls kein popstate kommt */ }
}
/* Die Wache entsteht mit der ersten Berührung: Einträge ohne Zutun des Nutzers überspringt der Browser beim Zurück. */
function zurWache(){ if (zur.wache) return; zur.wache = true; history.pushState({pa:0}, ''); zurAbgleich(); }
addEventListener('pointerdown', zurWache, true); addEventListener('keydown', zurWache, true);
addEventListener('popstate', () => {
  if (zur.still) { zur.still = 0; clearTimeout(zur.warte); zurAbgleich(); return; }
  if (!zur.wache) return;
  if (zur.tiefe === 0) {
    if (Date.now() - zur.zuletzt < 2500) {
      // P11 (Klaus 02.12.): beim Schließen fragen, wenn ein Backup fällig ist und kein Auto-Backup eingerichtet ist.
      if (window.PA_PRO && backupNoetig() && !backupHeuteNicht() && !sich.kopie && T() && T().sicherung.ordnerWaehlbar()) { zur.backupFrage = true; history.pushState({pa:0}, ''); fExport(); const f = document.querySelector('#fensterort .fenster'); if (f) f.insertAdjacentHTML('afterbegin', '<p class="hinweis" data-backup-schliessen><b>Backup machen, bevor du gehst?</b></p>'); return; }
      zur.wache = false; history.back(); return; }
    zur.zuletzt = Date.now(); history.pushState({pa:0}, ''); toast('Du bist am Anfang. Noch einmal zurück verlässt die App.'); return;
  }
  zur.tiefe--;
  if ($('fremdfrage')) fremdZu(false);
  else if (window.PAVideo && PAVideo.offen) PAVideo.zu(); // das kleine Video zuerst
  else if ($('verbinden')) vqZu();
  else if ($('dok-frage')) PADok.frageZu();
  else if ($('vollbild')) vollbildZu();
  else if ($('fensterort').innerHTML) { if (s.ausEinst) fEinst(); else zu(); }
  else if ($('menueort').innerHTML) menueZu();
  else if (window.PADok && PADok.offen) PADok.zu().then(zu => { if (!zu) zurAbgleich(); });
  else if ($('rahmenort').innerHTML) rahmenZu();
  else if (s.frage) { sprechEnde(false); tippFertig($('main')); s.frage = ''; s.wahl.clear(); zeigen(); }
  else if (s.bereich) { s.bereich = null; zeigen(); }
  else { s.ansicht = 'start'; zeigen(); scrollTo(0,0); }
});
new MutationObserver(() => queueMicrotask(zurAbgleich)).observe(document.body, {childList:true, subtree:true});
document.addEventListener('visibilitychange', () => { if (document.hidden && sprech.an) sprechEnde(false); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) mailNeuHolen(); });
// Abgleich Familienakte 2.28.107 (Fund 7): zurück in der App leise im Pro-Tresor nachsehen (höchstens jede Minute, nie über ein offenes Fenster).
document.addEventListener('visibilitychange', () => { if (document.hidden || s.offen || $('fensterort').innerHTML || Date.now() - (tresorEing.zuletzt || 0) < 60000) return; tresorEingangHolen(false); });
/* Steckbrief der Person: Knöpfe (0.9.4) */
Object.assign(A, {
  'stb-stift': e => { const id = e.dataset.id; if (stb.bearb === id) { stb.bearb = null; stb.entwurf = null; angefangenWeg(); } else { const x = stb.daten[id], stand = () => JSON.parse(JSON.stringify({kontakt:x.kontakt, ausweise:x.steckbrief.ausweise, eintraege:x.steckbrief.eintraege})); stb.bearb = id; stb.start = stand(); stb.entwurf = stand(); } mainZeigen(); },
  'stb-plus': e => { stbAusForm(); if (e.dataset.art === 'a') stb.entwurf.ausweise.push({id:stbNeuId(), art:T().akten.steckbriefArten[0], nummer:'', gueltigBis:''}); else stb.entwurf.eintraege.push({id:stbNeuId(), name:'', wert:''}); mainZeigen(); },
  'stb-weg': e => { stbAusForm(); (e.dataset.art === 'a' ? stb.entwurf.ausweise : stb.entwurf.eintraege).splice(+e.dataset.i, 1); mainZeigen(); },
  'stb-foto': e => { stbAusForm(); const i = +e.dataset.i, inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,application/pdf';
    inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; const id = stb.bearb, w = stb.entwurf.ausweise[i], p = AK().personen.find(x => x.id === id);
      try { const doc = await T().akten.ausweisFoto(id, p ? p.name : '', w.art, f); w.dokumentIds = [...(w.dokumentIds || []), doc]; toast('Foto liegt bei der Person.'); await echtLaden(); } catch (err) { toast(fehlerText(err)); } };
    inp.click(); },
});
/* Aktenschrank (Plan 02.12.2026 P4) – die Knöpfe. */
A['ak'] = e => { const k = e.dataset.k;
  if (k === 'mail') { menueZu(); return fRahmen('brain', '#mail'); }
  if (k === 'eingang') return A.geh({dataset:{zu:'eingang'}});
  if (k === 'geld') return A.stadt({dataset:{id:'geld'}});
  const d = $(k === 'kal' ? 'faellig' : 'echt'); if (d) d.open = !d.open; // das toggle-Ereignis merkt es in pa_klapp
  e.classList.toggle('auf', !!(d && d.open)); e.setAttribute('aria-expanded', String(!!(d && d.open))); const pf = e.querySelector('.ak-pfeil'); if (pf) pf.textContent = d && d.open ? '▾' : '▸'; };
/* „E-Mail schreiben“: Private Brain im Rahmen öffnen und gleich das Schreibfenster (PBLiveMail.entwurf, wie der Co-Pilot). Geht das nicht,
   bleibt das Postfach offen. */
A['mail-schreiben'] = async () => {
  fRahmen('brain', '#mail'); // erst ins Postfach (P16c): auf der Startseite von Private Brain ist das Postfach verborgen, entwurf() gibt dann false
  for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 500)); if (rahmen.was !== 'brain') return;
    try { const w = $('rahmen') && $('rahmen').contentWindow; if (w && w.PBLiveMail && w.PBLiveMail.entwurf && w.PBLiveMail.entwurf({to:'', subject:'', text:''}) === true) return; } catch { /* Seite lädt noch */ } }
  if (rahmen.was === 'brain') rahmenMelden('Das Schreibfenster ging nicht von selbst auf – bitte oben den Stift „Neue E-Mail“ antippen. Ist noch kein Postfach verbunden, zuerst ein Konto einrichten.', false);
};

/* P17b (Klaus 02.12.): Rechtsklick oder langer Druck (Finger still) auf Person oder Akte im Baum unter „Akten“ – kleines Menü mit
   „+ Person“, „+ Neue Akte hier“, „Zuordnung ändern …“. Ziehen von Unterlagen (eigener Weg an den Zeilen) bleibt unberührt. */
function knotenMenue(k){
  if (!k) return; const teile = k.split('|'), pid = teile[0].startsWith('p:') ? teile[0].slice(2) : '', aid = (teile.find(x => x.startsWith('a:')) || '').slice(2);
  const ziel = aid || pid;
  menue(`<button data-a="person-neu">${ic('plus')} Person</button><button data-a="knoten-akte-neu" data-p="${esc(pid)}">${ic('plus')} Neue Mappe${pid ? ' hier' : ''}</button>${ziel ? `<button data-a="akte-stift" data-id="${esc(ziel)}">${ic('stift')} Zuordnung ändern …</button><button data-a="knoten-umbenennen" data-id="${esc(ziel)}">${ic('stift')} Umbenennen</button><button data-a="akte-entfernen" data-id="${esc(ziel)}">${ic('muell')} Entfernen</button>` : ''}${aid ? `<button data-a="akte-fuellen" data-id="${esc(aid)}">${ic('plus')} Unterlagen hineinlegen</button>` : ''}`, 'knotenmenue');
}
document.addEventListener('contextmenu', ev => { const n = ev.target.closest && ev.target.closest('#akten-ansicht .eknoten[data-id]'); if (!n || !n.dataset.id) return; ev.preventDefault(); knotenMenue(n.dataset.id); if (window.PAAkten) PAAkten.menueAn(ev.clientX, ev.clientY, n); });
(() => { let zeit = null, start = null, knoten = null;
  document.addEventListener('touchstart', ev => { const n = ev.target.closest && ev.target.closest('#akten-ansicht .eknoten[data-id]'); if (!n || !n.dataset.id || ev.touches.length !== 1) return;
    knoten = n; start = [ev.touches[0].clientX, ev.touches[0].clientY]; clearTimeout(zeit);
    zeit = setTimeout(() => { zeit = null; if (knoten) { const k = knoten.dataset.id; knoten = null; knotenMenue(k); const weg = e => { e.preventDefault(); e.stopPropagation(); }; document.addEventListener('click', weg, {capture:true, once:true}); setTimeout(() => document.removeEventListener('click', weg, true), 800); } }, 550); }, {passive:true});
  document.addEventListener('touchmove', ev => { if (!knoten || !start) return; const t = ev.touches[0]; if (Math.hypot(t.clientX - start[0], t.clientY - start[1]) > 10) { clearTimeout(zeit); knoten = null; } }, {passive:true});
  const ende = () => { clearTimeout(zeit); knoten = null; }; document.addEventListener('touchend', ende); document.addEventListener('touchcancel', ende);
})();
/* Das Menü geht nach dem Tipp sofort zu (nicht über einen Zeitgeber: war die Seite beschäftigt, kam ein Esc vorher an und schloss nur
   das Menü statt des eben geöffneten Fensters). Dieser Hörer steht nach dem der Knöpfe – die Handlung ist schon angestoßen. */
document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('.knotenmenue [data-a]') && !ev.target.closest('[data-a="knoten-akte-neu"]') && $('menueort').querySelector('.knotenmenue')) menueZu(); });

/* Am Handy wie das Schnellmenü (0.9.26, Klaus 03.12. mit Bildern seines Samsung-Handys): am Griff unter der Leiste nach unten wischen
   (oder antippen) rollt das Menü über den ganzen Bildschirm aus; im offenen Menü nach oben wischen (nicht auf einer Kachel) rollt es ein. */
(() => {
  let g = null, schlucken = 0;
  document.addEventListener('pointerdown', ev => { const griff = ev.target.closest && ev.target.closest('#leistengriff'), feld = !griff && ev.target.closest && ev.target.closest('.leistenmenue>div');
    g = griff ? {art:'griff', x:ev.clientX, y:ev.clientY} : feld && !ev.target.closest('.lm-k,button') ? {art:'feld', x:ev.clientX, y:ev.clientY} : null; });
  document.addEventListener('pointermove', ev => { if (!g) return; const dy = ev.clientY - g.y;
    if (g.art === 'griff' && dy > 24) { g = null; schlucken = Date.now(); if (!$('menueort').querySelector('.leistenmenue')) fMehr(); }
    else if (g.art === 'feld' && dy < -48 && Math.abs(ev.clientX - g.x) < 60) { g = null; schlucken = Date.now(); menueZu(); } });
  document.addEventListener('pointerup', () => { g = null; }); document.addEventListener('pointercancel', () => { g = null; });
  document.addEventListener('click', ev => { if (Date.now() - schlucken < 500 && ev.target.closest && ev.target.closest('#leistengriff,.leistenmenue')) { schlucken = 0; ev.stopPropagation(); ev.preventDefault(); } }, true);
  window.paWischen = (art, dy) => { if (art === 'griff' && dy > 24) fMehr(); else if (art === 'feld' && dy < -48) menueZu(); }; // für die Probe
})();
/* Ordnen durch Ziehen (P16a, P19b, P20b): in einer Gruppe [data-zieh-gruppe] ein Element [data-zieh] lange drücken (0,45 s, Finger
   still) – es hebt sich ab; über einem anderen Element zeigt eine Markierung, wohin es kommt; Loslassen merkt die Reihenfolge. Bei
   Blöcken der Startseite greift man den Kopf (.zieh-kopf). Gerechnet wird mit den Kennungen, nicht mit den Elementen – zeichnet die
   Seite während des Ziehens neu (Daten kommen an), geht nichts verloren. Kurzer Tipp, Rollen und Rechtsklick bleiben. */
(() => {
  const MERK = {ak: 'pa_ak_reihe_v1', start: 'pa_start_reihe_v1', bereiche: 'pa_bereiche_reihe_v1'};
  let warte = null, zug = null, schluck = false, x0 = 0, y0 = 0, warteT = null, kopie = null;
  /* Kopie, die unter dem Finger mitwandert (Klaus 03.12.2026: „wenn ich sehe, dass es mitwandert“) – nur für Knöpfe der Leiste und Kacheln des Menüs. */
  const kopieZeigen = (x, y) => { if (!zug || !['leiste', 'kopf', 'lm'].includes(zug.art)) return; if (!kopie) { const e = elVon(zug.art, zug.key), k = e && (e.querySelector('.werk-kreis,.lm-kreis') || e); if (!k) return;
    const r = k.getBoundingClientRect(); kopie = k.cloneNode(true); kopie.classList.add('zieh-kopie'); Object.assign(kopie.style, {position: 'fixed', left: '0', top: '0', width: r.width + 'px', height: r.height + 'px', margin: '0', zIndex: '20000', pointerEvents: 'none'}); document.body.append(kopie); }
    kopie.style.transform = `translate(${x - kopie.offsetWidth / 2}px, ${y - kopie.offsetHeight / 2}px) scale(1.12)`; };
  const teil = t => { const g = t && t.closest && t.closest('[data-zieh-gruppe]'); if (!g) return null; const art = g.dataset.ziehGruppe;
    if (art === 'start') { const kopf = t.closest('.zieh-kopf'); if (!kopf || t.closest('button,select,input,a')) return null; const b = kopf.closest('[data-block]'); return b ? {art, key: b.dataset.block} : null; }
    const el = t.closest('[data-zieh]'); return el && g.contains(el) ? {art, key: el.dataset.zieh} : null; };
  const elVon = (art, key) => { const g = document.querySelector(`[data-zieh-gruppe="${art}"]`); if (!g) return null; return art === 'start' ? g.querySelector(`:scope > [data-block="${CSS.escape(key)}"]`) : g.querySelector(`[data-zieh="${CSS.escape(key)}"]`); };
  const reiheVon = art => { const g = document.querySelector(`[data-zieh-gruppe="${art}"]`); if (!g) return []; return art === 'start' ? [...g.querySelectorAll(':scope > [data-block]')].map(e => e.dataset.block) : [...g.querySelectorAll('[data-zieh]')].map(e => e.dataset.zieh); };
  const markieren = () => { document.querySelectorAll('.gezogen-ord,.ziel-ord-vor,.ziel-ord-nach').forEach(e => e.classList.remove('gezogen-ord', 'ziel-ord-vor', 'ziel-ord-nach')); if (!zug) return;
    const e = elVon(zug.art, zug.key); if (e) e.classList.add('gezogen-ord'); if (zug.ziel) { const z = elVon(zug.ziel.art || zug.art, zug.ziel.key); if (z) z.classList.add(zug.ziel.nachher ? 'ziel-ord-nach' : 'ziel-ord-vor'); } };
  const ende = () => { clearTimeout(warte); warte = null; warteT = null; zug = null; markieren(); document.body.classList.remove('ordnet'); if (kopie) { kopie.remove(); kopie = null; } };
  document.addEventListener('pointerdown', ev => { if (ev.button > 0) return; const t = teil(ev.target); if (!t) return; x0 = ev.clientX; y0 = ev.clientY; warteT = t;
    clearTimeout(warte); warte = setTimeout(() => { warte = null;
      zug = {...t, ziel: null, x: x0, y: y0}; markieren(); kopieZeigen(x0, y0); document.body.classList.add('ordnet'); if (navigator.vibrate) try { navigator.vibrate(20); } catch {} }, 450); });
  const LEISTEN = ['leiste', 'kopf', 'lm'], passtZiel = (z) => z.art === zug.art || (LEISTEN.includes(zug.art) && (z.art === 'leiste' || z.art === 'kopf'));
  const bewegen = (x, y) => { if (!zug) return; zug.x = x; zug.y = y; kopieZeigen(x, y); zug.weit = zug.weit || Math.hypot(x - x0, y - y0) > 12; const ziel = teil(document.elementFromPoint(x, y)); if (!ziel || !passtZiel(ziel) || ziel.key === zug.key) { zug.ziel = null; markieren(); return; }
    const r = elVon(ziel.art, ziel.key).getBoundingClientRect(); const reihe = reiheVon(zug.art); // große Blöcke: die Richtung zählt (nach unten gezogen = dahinter), kleine Kästen: die Hälfte unter dem Finger
    zug.ziel = {art: ziel.art, key: ziel.key, nachher: zug.art === 'start' ? reihe.indexOf(ziel.key) > reihe.indexOf(zug.key) : (x > r.left + r.width / 2 || y > r.bottom - 4)}; markieren(); };
  document.addEventListener('pointermove', ev => { if (warte && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) { clearTimeout(warte); warte = null;
      // In der Leiste oben: antippen und schieben ordnet gleich, ohne langes Drücken (Klaus 03.12.2026); anderswo bleibt es beim langen Drücken.
      if (warteT && (warteT.art === 'leiste' || warteT.art === 'kopf')) { zug = {...warteT, ziel: null, x: x0, y: y0}; markieren(); document.body.classList.add('ordnet'); bewegen(ev.clientX, ev.clientY); ev.preventDefault(); }
      return; } if (zug) { ev.preventDefault(); bewegen(ev.clientX, ev.clientY); } }, {passive: false});
  document.addEventListener('touchmove', ev => { if (!zug) return; ev.preventDefault(); const t = ev.touches[0]; if (t) bewegen(t.clientX, t.clientY); }, {passive: false});
  const loslassen = () => { if (!zug) return ende(); const {art, key, ziel, x, y, weit} = zug; schluck = art; setTimeout(() => { schluck = false; }, 400); ende();
    // Leiste = Knöpfe in der Mitte und runde Knöpfe rechts (Klaus 03.12.2026). Hinein und heraus nur durch Ziehen; jeder Knopf steht höchstens einmal da.
    const platz = (z) => { const r = leisteReihe().filter(k => k !== key), re = leisteRechts().filter(k => k !== key), rechts = (z.art === 'kopf' || (z.art === 'lm' && re.includes(z.key))) && istMehr(key);
      const liste = rechts ? re : r, i = liste.indexOf(z.key); liste.splice(i < 0 ? liste.length : z.nachher ? i + 1 : i, 0, key); leisteSetzen(r, re); };
    const ueberMenue = () => { const m = document.querySelector('.leistenmenue>div'), mr = m && m.getBoundingClientRect(); return !!mr && y >= mr.top && y <= mr.bottom && x >= mr.left && x <= mr.right; };
    // Aus der Leiste (Mitte oder rechts) ins offene Menü gezogen – oder bei zugeklapptem Menü weit nach unten – = heraus.
    if (art === 'leiste' || art === 'kopf') { if (ziel && (ziel.art === 'leiste' || ziel.art === 'kopf')) return platz(ziel);
      const r = $(art === 'leiste' ? 'werkleiste' : 'kopfknoepfe')?.getBoundingClientRect();
      if (ueberMenue()) return leisteLoesen(key);
      if (r && (y > r.bottom + 24 || y < r.top - 24)) leisteLoesen(key); return; }
    // Kachel aus dem Menü: auf einen Knopf der Leiste (Mitte oder rechts) gezogen = dort hinein; über die Leiste = hinten an (rechts, wenn über den runden
    // Knöpfen); im Menü eine bunte Kachel zu den grauen = heraus. Ohne Ziehen geschieht nichts (das Menü bleibt offen).
    if (art === 'lm') { const drin = inLeiste(key), zDrin = ziel && ziel.art === 'lm' && inLeiste(ziel.key);
      if (ziel && (ziel.art === 'leiste' || ziel.art === 'kopf' || zDrin)) { platz(ziel); if (!drin) toast(`„${knopfDaten(key).t}“ liegt jetzt oben in der Leiste.`); return; }
      const lr = $('werkleiste')?.getBoundingClientRect(), kr = $('kopfknoepfe')?.getBoundingClientRect(), oben = Math.max(lr ? lr.bottom : 0, kr ? kr.bottom : 0);
      if (!drin && y <= oben + 8) { if (istMehr(key) && rechtsZuSehen() && kr && x >= kr.left - 8) { const re = leisteRechts().filter(k => k !== key); re.push(key); leisteSetzen(leisteReihe().filter(k => k !== key), re); toast(`„${knopfDaten(key).t}“ liegt jetzt oben in der Leiste.`); return; }
        return leisteAnheften(key); }
      const anUnten = Math.max(0, ...[...document.querySelectorAll('.leistenmenue .lm-k.an')].map(e => e.getBoundingClientRect().bottom));
      if (drin && weit && ueberMenue() && ((ziel && !inLeiste(ziel.key)) || y > anUnten + 4)) return leisteLoesen(key);
      return; }
    if (!ziel) return;
    const r = reiheVon(art).filter(k => k !== key), i = r.indexOf(ziel.key); if (i < 0) return; r.splice(ziel.nachher ? i + 1 : i, 0, key);
    if (art === 'leiste') return leisteSetzen(r);
    if (MERK[art]) merkSchreiben(MERK[art], r); if (art === 'bereiche') merkSchreiben('pa_bereiche_sort_v1', 'eigene'); mainZeigen(); };
  document.addEventListener('pointerup', loslassen); document.addEventListener('touchend', () => { if (zug) loslassen(); });
  document.addEventListener('pointercancel', () => { if (warte) ende(); });
  document.addEventListener('contextmenu', ev => { if (zug || warte) ev.preventDefault(); });
  /* Nur den Klick schlucken, der zum Ziehen gehört (in derselben Gruppe) – ein Tipp anderswo (Griff der Seitenleiste) gilt sofort.
     Nach dem Herausnehmen aus ⋯ (Menü geschlossen) jeden, sonst träfe er, was unter dem Menü lag. */
  document.addEventListener('click', ev => { if (!schluck) return;
    if (schluck === true || (ev.target.closest && ev.target.closest(`[data-zieh-gruppe="${schluck}"]`))) { schluck = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
  window.paOrdnenZug = () => zug; // für die Probe
})();
/* Steuermappe: Knöpfe (nach A, siehe fSteuer). */
Object.assign(A, {
  'sm-kachel': e => { sm.offen = sm.offen === e.dataset.k ? null : e.dataset.k; fSteuer(false); },
  'sm-sit': e => { const st = T().steuer, s = st.situation(), k = e.dataset.k; if (k === 'kinder') s.kinder = (s.kinder + 1) % 4; else s[k] = !s[k]; st.situationSetzen(s); fSteuer(false); },
  'sm-stift': e => { sm.vonSteckbrief = false; fSteuerBeleg(e.dataset.id, true); },
  'sm-steuer': e => { sm.vonSteckbrief = true; fSteuerBeleg(e.dataset.id, false); },
  'sm-ja': e => { const st = T().steuer, d = (sm.docs || []).find(x => x.id === e.dataset.id), v = d && st.vorschlag(d); if (!v) return fSteuerBeleg(e.dataset.id, true);
    smSetzen(d.id, { stand:'ja', jahr:v.jahr, kategorie:v.kategorie, cent:v.cent, absender:v.absender }, `In der Steuermappe ${v.jahr}.`); },
  'sm-nein': e => { const st = T().steuer, d = (sm.docs || []).find(x => x.id === e.dataset.id), v = d && st.vorschlag(d);
    smSetzen(e.dataset.id, { stand:'nein', jahr:(v && v.jahr) || sm.jahr, kategorie:(v && v.kategorie) || 'arbeit' }, 'Gehört nicht in die Steuermappe.'); },
  'sm-offen-lassen': e => smSetzen(e.dataset.id, null, 'Zurückgesetzt.'),
  'sm-zip': async e => { e.disabled = true; try { const st = T().steuer, m = st.mappe(sm.docs, sm.jahr), z = await st.zip(m, await smPersonen()); await geben(z.datei, z.name);
      toast([`Gespeichert ✓ ${z.name} – Mappe als PDF, Tabelle, ${z.belege} ${z.belege === 1 ? 'Beleg' : 'Belege'} einzeln.`, z.nurUebersicht ? 'Die PDF enthält nur die Übersicht.' : '', z.fehlend.length ? `Nicht lesbar: ${z.fehlend.join(', ')}.` : ''].filter(Boolean).join(' ')); }
    catch (err) { toast(fehlerText(err)); } finally { e.disabled = false; } },
  'sm-blp': async e => { e.disabled = true; try { const st = T().steuer; toast(await st.anBookLedger(st.mappe(sm.docs, sm.jahr), await smPersonen())); sm.docs = null; }
    catch (err) { toast(fehlerText(err)); } finally { e.disabled = false; } },
});
