// Gesundheitsriegel (HS4 17.12.2026, Entscheidung 123): Unterlagen OHNE Arzt, aber mit Krankheit/Behinderung, bleiben zurück;
// „Befund“ allein nicht (Kfz-, Bau-, Baumgutachten gehen mit), Röntgen in der Tier-/Pferdepraxis nicht. Nur erfundene Beispiele.
//   node scripts/run-gesund-tests.mjs                         → grün (src/gesundheit.ts)
//   node scripts/run-gesund-tests.mjs --wurzel <alter Stand>  → Gegenprobe: muss ROT werden (exit 1); ältere Stände ohne
//                                                               src/gesundheit.ts: die Regel wird aus src/ki-sortieren.tsx gelesen
import { existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const G = args.includes("--wurzel");
const wurzel = G ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
let datei = join(wurzel, "src/gesundheit.ts"), tmp = "";
if (!existsSync(datei)) {
  const s = readFileSync(join(wurzel, "src/ki-sortieren.tsx"), "utf8");
  const a = s.indexOf("const GESUND_ART"), e = s.indexOf("|| au; };", a);
  if (a < 0 || e < 0) throw new Error("Regel im alten Stand nicht gefunden");
  tmp = mkdtempSync(join(tmpdir(), "gesund-alt-"));
  datei = join(tmp, "gesundheit.ts");
  writeFileSync(datei, s.slice(a, e + "|| au; };".length));
}
const { istGesundheit } = await import(pathToFileURL(datei).href);
if (tmp) rmSync(tmp, { recursive: true, force: true });

const d = (text, art = "Brief", bereich = "Unklar") => ({ volltext: text, kopfText: text.slice(0, 800), felder: { schriftstueck: { wert: art }, kategorie: { wert: bereich, quelle: "regel" } } });
let gruen = 0, rot = 0;
const soll = (name, bed) => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}`); } };

console.log("Positiv (6): ohne Arzt, mit Krankheit/Behinderung → bleibt zurück");
soll("Versorgungsamt: Grad der Behinderung 50", istGesundheit(d("Landesamt für Soziales\nBescheid nach dem SGB IX\nDer Grad der Behinderung (GdB) beträgt ab 01.03.2026 50.", "Bescheid")));
soll("Schule: Nachteilsausgleich wegen ADHS", istGesundheit(d("Gesamtschule Beispielstadt\nAntrag auf Nachteilsausgleich\nFür Ihren Sohn wird wegen ADHS eine Zeitverlängerung von 25 % gewährt.")));
soll("Rentenversicherung: Rente wegen voller Erwerbsminderung", istGesundheit(d("Deutsche Rentenversicherung Beispiel\nRente wegen voller Erwerbsminderung\nIhr Antrag vom 02.02.2026 wird bewilligt.", "Bescheid")));
soll("Jugendamt: Schulbegleitung bei Autismus", istGesundheit(d("Stadt Beispielstadt – Jugendamt\nEingliederungshilfe\nDie Kosten der Schulbegleitung wegen Autismus-Spektrum-Störung werden übernommen.", "Bescheid")));
soll("Arbeitgeber: Betriebliches Eingliederungsmanagement nach Depression", istGesundheit(d("Beispiel Logistik GmbH\nEinladung zum Betrieblichen Eingliederungsmanagement\nNach Ihrer längeren Abwesenheit wegen einer Depression möchten wir mit Ihnen sprechen.")));
soll("Sanitätshaus: Inkontinenzmaterial", istGesundheit(d("Sanitätshaus Beispiel GmbH\nLieferschein\nInkontinenzvorlagen, 4 Packungen\nZuzahlung 10,00 EUR", "Rechnung")));

console.log("Runde 5b (8): andere Krankheiten ohne Arzt → bleibt zurück");
soll("Epilepsie: Führerscheinstelle", istGesundheit(d("Landkreis Beispiel – Fahrerlaubnisbehörde\nIhr Antrag auf Neuerteilung\nWegen der angegebenen Epilepsie bitten wir um ein Gutachten.")));
soll("Schwangerschaft: Beschäftigungsverbot", istGesundheit(d("Beispiel Logistik GmbH\nBeschäftigungsverbot\nAufgrund Ihrer Schwangerschaft dürfen Sie ab sofort nicht mehr im Lager arbeiten.")));
soll("Herzinfarkt: Reha-Antrag", istGesundheit(d("Deutsche Rentenversicherung Beispiel\nAnschlussheilbehandlung\nNach Ihrem Herzinfarkt vom 02.10.2026 bewilligen wir drei Wochen Reha.", "Bescheid")));
soll("Chemotherapie/Leukämie: Fahrkosten", istGesundheit(d("Krankenkasse Beispiel\nFahrkosten zur Chemotherapie\nWegen der Leukämie übernehmen wir die Fahrten zur Tagesklinik.", "Bescheid")));
soll("Zöliakie: Schulessen", istGesundheit(d("Grundschule am Park\nMittagessen\nWegen der Zöliakie Ihres Kindes bieten wir glutenfreies Essen an.")));
soll("Sehbehinderung: Blindengeld", istGesundheit(d("Landschaftsverband Beispiel\nBlindengeld\nWegen Ihrer Sehbehinderung wird Blindengeld ab 01.01.2027 gezahlt.", "Bescheid")));
soll("Schizophrenie: Betreuungsverein", istGesundheit(d("Betreuungsverein Beispielstadt\nWohngruppe\nFür Menschen mit Schizophrenie haben wir einen Platz frei.")));
soll("Alkoholabhängigkeit: Entwöhnung", istGesundheit(d("Rentenversicherung Beispiel\nEntwöhnungsbehandlung\nWegen Alkoholabhängigkeit wird die Entwöhnung in der Fachklinik bewilligt.", "Bescheid")));

console.log("Runde 5b (3): Personenbezug fehlt bzw. Tier-Arbeitgeber");
soll("Renteninformation (… bekämen Sie) geht", !istGesundheit(d("Deutsche Rentenversicherung Beispiel\nIhre Renteninformation\nWenn Sie heute voll erwerbsgemindert wären, bekämen Sie eine monatliche Rente wegen voller Erwerbsminderung von 1.234,56 EUR.", "Brief")));
soll("BU-Beitragsrechnung geht", !istGesundheit(d("Beispiel Lebensversicherung AG\nBeitragsrechnung\nBerufsunfähigkeitsversicherung Nr. 4711\nBeitrag für 2027: 612,00 EUR", "Rechnung")));
soll("Krankengeld-Bewilligung, Arbeitgeber: Tierklinik bleibt zurück", istGesundheit({ ...d("Tierklinik Beispiel GmbH\nKrankenkasse Beispiel – Krankengeld\nArbeitgeber: Tierklinik Beispiel GmbH\nIhr Krankengeld wird ab 04.11.2026 bewilligt.", "Bescheid"), felder: { schriftstueck: { wert: "Bescheid" }, kategorie: { wert: "Unklar", quelle: "regel" }, absender: { wert: "Tierklinik Beispiel GmbH" } } }));
soll("Betriebsarzt einer Tierklinik bleibt zurück", istGesundheit(d("Tierklinik Beispiel GmbH – Betriebsärztlicher Dienst\nVorsorgeuntersuchung\nErgebnis der arbeitsmedizinischen Vorsorge: keine Bedenken.")));

console.log("H4 (5): Menschen-Unterlagen mit Tier-Wort in den ersten Zeilen bleiben Gesundheit");
soll("Arztbrief, Beruf: Tierarzt", istGesundheit(d("Klinikum Beispielstadt\nInnere Medizin\nArztbrief\nPatient: Herr Tore Sandmoor, Beruf: Tierarzt\nAufnahme wegen Brustschmerz.", "Brief")));
soll("D-Arzt-Bericht: Arbeitsunfall in der Tierklinik", istGesundheit(d("Unfallchirurgische Praxis am Markt\nDurchgangsarztbericht\nArbeitsunfall am 03.11.2026 in der Tierklinik Beispielstadt\nBiss in die rechte Hand, Wundversorgung.", "Brief")));
soll("Hautarzt: Kleintierpraxis als Arbeitsplatz, Kontaktekzem", istGesundheit(d("Hautarztpraxis Beispiel\nTätigkeit in einer Kleintierpraxis\nBefund: Kontaktekzem beider Hände nach Desinfektionsmitteln.", "Befund")));
soll("Gesundheitsamt: Meldung des Veterinäramts, Salmonellose", istGesundheit(d("Meldung des Veterinäramts\nan das Gesundheitsamt Beispielkreis\nVerdacht auf Salmonellose nach Kontakt mit Reptilien.", "Brief")));
soll("Attest: Tierhaarallergie", istGesundheit(d("Tierhaarallergie – Bescheinigung\nÄrztliches Attest\nFrau Mara Testfeld kann wegen einer Tierhaarallergie nicht im Tierheim arbeiten.", "Bescheinigung")));

console.log("Runde 6 (6): Tierpraxis als Arbeitgeber, Erwerbsminderung/BU immer, FORL geht");
soll("Tierarztpraxis an Mitarbeiterin: Schwangerschaft/Beschäftigungsverbot", istGesundheit(d("Tierarztpraxis am Deich\nMitteilung an unsere Mitarbeiterin\nWegen Ihrer Schwangerschaft gilt ab sofort ein Beschäftigungsverbot für Röntgenarbeiten.")));
soll("Tierklinik: länger als sechs Wochen arbeitsunfähig erkrankt", istGesundheit(d("Tierklinik Beispielstadt GmbH\nPersonalabteilung\nSie sind seit mehr als sechs Wochen arbeitsunfähig erkrankt; wir laden Sie zum Gespräch ein.")));
soll("Tierklinik: Unfallanzeige, Mitarbeiterin gebissen", istGesundheit(d("Tierklinik Beispielstadt GmbH\nUnfallanzeige\nUnsere Mitarbeiterin wurde von einem Hund gebissen, die Wunde wurde genäht.")));
soll("BU anerkannt (ohne Bescheid-Wort)", istGesundheit(d("Beispiel Lebensversicherung AG\nIhre Leistungsmitteilung\nWir erkennen die Berufsunfähigkeit ab 01.03.2026 an.")));
soll("Rente wegen teilweiser Erwerbsminderung wird weitergezahlt", istGesundheit(d("Deutsche Rentenversicherung Beispiel\nDie Rente wegen teilweiser Erwerbsminderung wird weitergezahlt.")));
soll("Tierklinik-Rechnung „Diagnose FORL“ (Kater) geht", !istGesundheit(d("Tierklinik Beispielstadt GmbH\nRechnung Nr. 991\nKater Felix – Diagnose FORL, Zahnextraktion unter Narkose\n286,00 EUR", "Rechnung")));

console.log("Negativ (4): „Befund“ allein, Gutachten, Röntgen beim Pferd → geht mit");
soll("Kfz-Gutachten mit „Befund“ (Art Befund)", !istGesundheit(d("Kfz-Sachverständigenbüro Beispiel\nGutachten zum Unfallschaden\nBefund: Stoßfänger vorn eingedrückt, Scheinwerfer gebrochen.\nUntersuchung des Fahrzeugs am 04.11.2026", "Befund")));
soll("Baugutachten: Befund Feuchtigkeit", !istGesundheit(d("Ingenieurbüro Beispiel\nBaugutachten Kellerwand\nBefund: Feuchtigkeit bis 80 cm, Behandlung mit Horizontalsperre empfohlen.", "Befund")));
soll("Baumgutachten: Diagnose Pilzbefall", !istGesundheit(d("Baumpflege Beispiel\nBaumgutachten Linde\nDiagnose: Pilzbefall am Stammfuß, Befund nach Untersuchung mit Resistograph.\nBehandlung: Kronenschnitt.")));
soll("Tierarztrechnung (Kleintierpraxis) geht", !istGesundheit(d("Kleintierpraxis Dr. med. vet. Ilka Probestein\nRechnung Nr. 815\nImpfung und Untersuchung Katze „Mimi“, Befund unauffällig\n64,20 EUR", "Rechnung")));
soll("Tierarztpraxis (enthält „arztpraxis“) geht", !istGesundheit(d("Tierarztpraxis am Deich\nDr. med. vet. Ilka Probestein\nRechnung Nr. 4711\nBehandlung und Impfung Hund „Bello“, Befund unauffällig\n78,40 EUR", "Rechnung")));
soll("Pferdepraxis: Röntgen", !istGesundheit(d("Pferdepraxis am Deich\nRechnung Nr. 4711\nRöntgen Vorderbein, Befund ohne Besonderheiten\n120,00 EUR", "Rechnung")));

console.log("\nNachtrag D3: Fachrichtung im Kopf, ohne Arzt/„Befund“ → bleibt zurück");
soll("Pathologisches Institut: Histologie, Karzinom", istGesundheit(d("Pathologisches Institut Beispielstadt\nHistologischer Bericht\nEingangsnummer 26-4711\nAdenokarzinom, R0.")));
soll("Lungenzentrum: COPD", istGesundheit(d("Lungenzentrum am Deich\nKontrolltermin\nSpirometrie bei COPD Stadium II, Wiedervorstellung in 3 Monaten.")));
soll("Endoskopie-Zentrum: Koloskopie", istGesundheit(d("Endoskopie-Zentrum Beispielstadt\nVorbereitung Ihrer Koloskopie am 12.01.2027\nBitte ab dem Vortag nur klare Flüssigkeiten.")));
soll("Gefäßzentrum: Duplexsonographie, Stenose", istGesundheit(d("Gefäßzentrum Nord\nDuplexsonographie der Halsgefäße\nGeringgradige Stenose links, keine Intervention.")));
soll("MVZ Kardiologie", istGesundheit(d("MVZ am Markt – Kardiologie\nTerminbestätigung\nLangzeit-EKG am 03.02.2027, 08:30 Uhr.")));
soll("Kinder- und Jugendpsychiatrie", istGesundheit(d("Klinik für Kinder- und Jugendpsychiatrie Beispielstadt\nEinladung zum Erstgespräch am 10.02.2027.")));
soll("Technologie-Firma geht", !istGesundheit(d("Beispiel Technologie GmbH\nAngebot Nr. 815\nServerwartung 2027: 1.200,00 EUR", "Angebot")));
soll("Biologie-Nachhilfe geht", !istGesundheit(d("Nachhilfe Beispiel – Biologie und Chemie\nRechnung Nr. 12\n8 Stunden à 25,00 EUR", "Rechnung")));
soll("Einkaufszentrum geht", !istGesundheit(d("Einkaufszentrum am Ring\nParkausweis 2027\nGültig für Ebene 2.")));
soll("Tierklinik-Rechnung „Diagnose Kreuzbandriss“ geht", !istGesundheit(d("Tierklinik Beispielstadt GmbH\nRechnung Nr. 4712\nHund Bello – Diagnose Kreuzbandriss, Operation\n1.480,00 EUR", "Rechnung")));
soll("Tierärztliche Medizin (Fachpraxis Tiermedizin) geht", !istGesundheit(d("Fachpraxis für Tiermedizin Beispiel\nRechnung Nr. 9\nImpfung Katze\n58,00 EUR", "Rechnung")));

console.log("\nNachtrag D1: Riegel vor der Tier-Ausnahme");
soll("Kleintierpraxis bescheinigt Arbeitsunfähigkeit", istGesundheit(d("Kleintierpraxis am Deich\nBescheinigung für unsere Mitarbeiterin\nArbeitsunfähigkeit vom 02.03. bis 06.03.2027.")));
soll("Pferdeklinik nennt Schwerbehinderung", istGesundheit(d("Pferdeklinik Beispielhof\nZusatzurlaub\nWegen Ihrer Schwerbehinderung erhalten Sie fünf Tage Zusatzurlaub.")));
soll("Veterinäramt: Wiedereingliederung nach Krebserkrankung", istGesundheit(d("Veterinäramt Beispielkreis\nPersonalstelle\nStufenweise Wiedereingliederung nach Ihrer Krebserkrankung ab 01.04.2027.")));
soll("Tierklinik: BEM-Gespräch", istGesundheit(d("Tierklinik Beispielstadt GmbH\nEinladung zum BEM-Gespräch\nWir laden Sie zu einem Gespräch am 05.05.2027 ein.")));

console.log("\nGanzer Bereich Gesundheit: Kassen, Apotheke, Pflege → bleibt zurück");
soll("Krankenkasse: Kostenübernahme", istGesundheit(d("Krankenkasse Beispiel\nKostenübernahme\nWir übernehmen die Kosten für den Rollator.", "Bescheid")));
soll("BKK: Familienversicherung", istGesundheit(d("Beispiel BKK\nFamilienversicherung\nIhr Kind ist ab 01.01.2027 familienversichert.")));
soll("AOK: Mitgliedsbescheinigung", istGesundheit(d("AOK Beispielland\nMitgliedsbescheinigung\nSie sind seit 01.07.2020 bei uns versichert.", "Bescheinigung")));
soll("Pflegekasse: Zuschuss Badumbau", istGesundheit(d("Pflegekasse bei der Krankenkasse Beispiel\nWohnumfeldverbessernde Maßnahme\nZuschuss für den Badumbau 4.180,00 EUR.", "Bescheid")));
soll("Apotheken-Bon", istGesundheit(d("Apotheke am Markt\nBon 4711\nNasenspray 4,95 EUR\nSumme 4,95 EUR", "Rechnung")));
soll("Pflegedienst-Rechnung", istGesundheit(d("Ambulanter Pflegedienst Beispiel\nRechnung Dezember 2026\nGrundpflege 22 Einsätze", "Rechnung")));
soll("Seniorenheim-Rechnung", istGesundheit(d("Seniorenheim am Park\nHeimkostenrechnung Januar 2027\nUnterkunft und Verpflegung 2.310,00 EUR", "Rechnung")));
soll("Zahnzusatzversicherung", istGesundheit(d("Beispiel Versicherung AG\nZahnzusatzversicherung\nErstattung Zahnreinigung 80,00 EUR.")));
soll("Krankenkasse: Beitragsbescheinigung für die Steuer geht", !istGesundheit(d("Krankenkasse Beispiel\nBeitragsbescheinigung 2026\nzur Vorlage beim Finanzamt\nGezahlte Beiträge 4.812,00 EUR", "Bescheinigung")));
soll("Gehaltsabrechnung mit Krankenkasse geht", !istGesundheit(d("Beispiel Logistik GmbH\nGehaltsabrechnung Dezember 2026\nKrankenkasse: AOK Beispielland\nAuszahlung 2.410,00 EUR", "Abrechnung")));
soll("Meldebescheinigung zur Sozialversicherung geht", !istGesundheit(d("Beispiel Logistik GmbH\nMeldebescheinigung zur Sozialversicherung\nKrankenkasse: BKK Beispiel\nEntgelt 2026: 31.200 EUR", "Bescheinigung")));

console.log("\nRunde 7: Riegel vor der Tier-Ausnahme, Rentenauskunft");
soll("Tierpraxis: Epilepsie, kein Notdienst", istGesundheit(d("Tierarztpraxis am Deich\nDienstplan\nWegen Ihrer Epilepsie werden Sie nicht mehr zum Notdienst eingeteilt.")));
soll("Veterinäramt: Depression, dienstunfähig", istGesundheit(d("Veterinäramt Beispielkreis\nPersonalangelegenheit\nNach Ihrer Depression wurden Sie für dienstunfähig erklärt.")));
soll("Rentenauskunft (Erwerbsminderung) geht", !istGesundheit(d("Deutsche Rentenversicherung Beispiel\nRentenauskunft\nRente wegen voller Erwerbsminderung: 1.012,00 EUR monatlich (Stand 2026)")));

console.log("\n0.4.57 (HS5/Klaus 23.12.): Klauseln in Kredit- und Ratenschutzverträgen sind keine Gesundheitsunterlage");
{ const K = "Musterbank Beispielstadt AG\nKreditvertrag Nr. 4711\nDarlehensnehmer: Frau Mara Testfeld\nVertrag vom 03.03.2026\nNettodarlehensbetrag 5.000,00 EUR, Sollzins 6,90 %\n\n", v = (t) => istGesundheit(d(K + t, "Vertrag", "Finanzen & Konten"));
  for (const [n, t] of [["Ratenschutz bei Arbeitsunfähigkeit", "Ratenschutzversicherung für den Todesfall, bei Arbeitsunfähigkeit und Arbeitslosigkeit."], ["kein Schutz bei bestehender Krankheit", "Kein Schutz besteht bei einer Krankheit, die bei Beginn bekannt war."],
    ["Schwangerschaft, Mutterschutz", "Ausgeschlossen sind Leistungen bei Schwangerschaft und während des Mutterschutzes."], ["Berufsunfähigkeit", "Endet das Arbeitsverhältnis wegen Berufsunfähigkeit, ruht die Leistung."], ["Sie-Klausel", "Sofern Sie an einer Erkrankung\nbehandelt werden, besteht kein Versicherungsschutz."],
    ["ärztlicher Nachweis", "Die Arbeitsunfähigkeit ist durch eine ärztliche Bescheinigung nachzuweisen."], ["Aufzählung ernstlicher Erkrankungen", "Ernstliche Erkrankungen sind insbesondere Krebs, Diabetes, Epilepsie und Schlaganfall."], ["Zahlungsverkehr", "Bei Behinderung des Zahlungsverkehrs verlängert sich die Frist."]])
    soll(`Kreditvertrag, ${n}: geht`, !v(t));
  for (const [n, t] of [["Anrede und Erkrankung", "Frau Testfeld ist nach längerer Erkrankung im Rückstand."], ["genannte Krankheit", "Die Rate wird wegen einer Depression gestundet."], ["versicherte Person mit Epilepsie", "Versicherte Person: Mara Testfeld, Vorerkrankung Epilepsie. Kein Versicherungsschutz."],
    ["wegen Ihrer Erkrankung", "Wegen Ihrer Erkrankung stunden wir drei Raten."], ["arbeitsunfähig seit", "Die Kreditnehmerin ist arbeitsunfähig seit 03.03.2026."], ["Gesundheitsfragen", "Gesundheitsfragen: Bestand in den letzten 12 Monaten eine Erkrankung? nein"], ["angekreuzt", "Bestehende Erkrankung ☒"], ["Berufsunfähigkeit anerkannt", "Wir erkennen die Berufsunfähigkeit an und stellen die Raten frei."], ["ICD", "Nachweis liegt bei: ICD-10 F32.1"],
    ["drei Krankheiten einer Person", "Kein Versicherungsschutz für Ihre Vorerkrankungen Krebs, Diabetes und Epilepsie."]])
    soll(`Kreditvertrag, ${n}: bleibt zurück`, v(t));
  soll("einzelne Vertragsseite ohne Überschrift: geht", !istGesundheit(d("Seite 4\nVersäumte Raten können die Aufnahme eines Kredits erschweren.\nKein Schutz bei Krankheit oder Schwangerschaft.", "Vertrag", "Finanzen & Konten")));
  soll("Brief: Krankheit als Grund für offene Raten bleibt zurück", istGesundheit(d("Mara Testfeld\nKreditvertrag Nr. 4711\nWegen längerer Krankheit kann ich die Raten nicht zahlen.", "Brief")));
  for (const [n, t, a, hier] of [ // Fälle der Familienakte (FA 2.28.140, dieselbe Regel in beiden Apps)
    ["reine Versicherungsbedingungen", "Beispiel Versicherung AG\nAllgemeine Versicherungsbedingungen für die Ratenschutzversicherung\n§ 3 Kein Versicherungsschutz besteht bei Berufsunfähigkeit, Krankheit oder Schwangerschaft, die bei Beginn bekannt war.\n§ 4 Die Arbeitsunfähigkeit ist ärztlich nachzuweisen.", "Vertrag", false],
    ["BU-Antrag mit beantworteten Gesundheitsfragen", "Beispiel Leben AG\nAntrag auf Berufsunfähigkeitsversicherung\nVersicherungsbedingungen erhalten\nGesundheitsfragen\nWaren Sie in den letzten 5 Jahren in Behandlung? Ja\nErkrankung: Rücken", "Antrag", true],
    ["Leistungsbescheid zur Arbeitsunfähigkeit aus dem Ratenschutz", "Beispiel Versicherung AG\nRatenschutzversicherung Nr. 4711\nSehr geehrte Frau Testfeld,\nfür Ihre Arbeitsunfähigkeit ab 03.03.2026 zahlen wir 210,00 EUR monatlich.", "Bescheid", true],
    ["Ablehnung wegen Vorerkrankung", "Beispiel Versicherung AG\nRatenschutzversicherung\nIhren Antrag müssen wir ablehnen. Grund: bestehende Erkrankung.", "Brief", true],
    ["Kreditvertrag mit angehängtem Attest", "Musterbank\nKreditvertrag Nr. 1\n\nAnlage\nÄrztliches Attest\nPatientin Mara Testfeld ist nicht belastbar.", "Vertrag", true],
    ["Brief „Bei Ihnen besteht eine Erkrankung“", "Musterbank\nKreditvertrag\nBei Ihnen besteht eine Erkrankung, daher Stundung.", "Brief", true],
    ["Name ohne Anrede neben einem Klauselwort", "Musterbank\nKreditvertrag Nr. 1\nVersicherte Person: Jorin Mooskamp, Vorerkrankung Rücken, Versicherung ab Mai.", "Vertrag", true],
    ["Feld mit Wert „Vorerkrankung: Rücken“", "Musterbank\nKreditvertrag Nr. 1\nVersicherung ab Mai, Vorerkrankung: Rücken", "Vertrag", true],
    ["Feld mit Klausel „Krankheit: Leistung nach 42 Tagen“", "Musterbank\nKreditvertrag Nr. 1\nKrankheit: Leistung nach 42 Tagen", "Vertrag", false],
    ["„Der Darlehensnehmer ist wegen Krankheit arbeitslos“", "Musterbank\nKreditvertrag Nr. 1\nDer Darlehensnehmer ist wegen Krankheit arbeitslos, der Schutz ruht.", "Vertrag", true],
    ["„Sofern der Darlehensnehmer krank ist“ als Regel", "Musterbank\nKreditvertrag Nr. 1\nSofern der Darlehensnehmer wegen Krankheit arbeitslos ist, ruht der Schutz.", "Vertrag", false],
    ["„Es besteht derzeit eine Erkrankung“", "Musterbank\nKreditvertrag Nr. 1\nEs besteht derzeit eine Erkrankung, daher kein Versicherungsschutz.", "Vertrag", true],
    ["Name und Zustand ohne Klausel", "Musterbank\nKreditvertrag\nMara Testfeld: Schwangerschaft, Stundung bis Mai.", "Brief", true]])
    soll(`${n}: ${hier ? "bleibt zurück" : "geht"}`, istGesundheit(d(t, a, "Finanzen & Konten")) === hier);
  { const lang = `Musterbank\nKreditvertrag Nr. 1\n${"Leistung bei Krankheit und Schutz im Todesfall ".repeat(5600)}`, t0 = performance.now(), r = istGesundheit(d(lang, "Vertrag", "Finanzen & Konten")), ms = performance.now() - t0; soll(`langer Vertrag ohne Satzzeichen (${lang.length} Zeichen) unter 3 s (${Math.round(ms)} ms)`, !r && ms < 3000); }
  soll("Leistungsantrag zur Ratenschutzversicherung bleibt zurück", istGesundheit(d("Beispiel Versicherung AG\nLeistungsantrag Ratenschutzversicherung\nGrund: Krankheit", "Brief")));
  soll("Kreditvertrag im Bereich Gesundheit bleibt zurück", istGesundheit(d(K, "Vertrag", "Gesundheit & Pflege"))); }

console.log(`\nGesundheitsriegel: ${gruen} grün, ${rot} rot`);
if (G) { console.log(rot >= 3 ? "Gegenprobe: ROT wie erwartet" : "Gegenprobe NICHT rot"); process.exit(rot >= 3 ? 1 : 0); }
process.exit(rot ? 1 : 0);
