// Brücke zwischen der Hülle (app.js) und dem unveränderten Tresor der Familienakte (klone/familienakte).
// Hier steht keine eigene Speicherlogik: jede Funktion reicht nur an den Klon weiter.
import { merkOeffnen, merkZugriff, MerkFehler } from "./merk-db.ts";
import { fremdErlauben, fremdOffen, FREMD_FRAGE, FREMD_NEIN } from "../klone/familienakte/lib/fremdsprache.ts";
import { maskeFunde, rollenSpalten, feldWerte, namenAusFeldern, namenHinterAnrede, namenNebeneinander, namenOhneAnrede, tabelleOhneTrenner, spaltenWoerter, stellenOhnePersonen } from "../klone/familienakte/lib/maske.ts";
import { sicherKuerzen } from "../klone/familienakte/stapel-werkzeug/kern/kuerzen.ts";
import { mailHerkunftLesen, rueckwegAnker } from "../klone/familienakte/lib/akte-annahme.ts";
import { dokumenteMailHerkunftSetzen } from "../klone/familienakte/app/local-vault.ts";
import { steuer } from "./steuer.ts";
import { haushaltBauen } from "./haushalt.ts";
import { briefeBauen, dortJetzt } from "./briefe.ts";
import { monatGebenBauen } from "./monat-geben.ts";
import { abgleichBauen, kennzeichenVon } from "./abgleich.ts";
import { verbindenBauen } from "./verbinden.ts";
import { erkennungBauen } from "./erkennung.ts";
import { familieBauen, heftAnbinden } from "./familie.ts";
import { einkaufslisteBauen } from "./einkaufsliste.ts";
import { browserVault, browserStorageKind, listLocalDocuments, saveLocalDocument, readLocalDocumentFile, dokumenteAussortieren, dokumenteEndgueltigLoeschen, dokumenteBereichSetzen, dokumentVolltextSetzen, LIMITS,
  getVaultSummary, sicherungsOrdnerWaehlbar, chooseExportDestination, writeFullFamilyBackup, istProTresorOrdner, backupLaeuftMerken, backupAbgebrochen, sicherungArt, sicherungProben, sicherungEinlesen } from "../klone/familienakte/app/local-vault.ts";
import { kalenderEinstLesen } from "../klone/familienakte/app/kalender-abgleich.ts";
import { readLocalVaultData, updateLocalScheduleStatus, deleteLocalScheduleRecord, deleteLocalMemoryRecord, papierkorbLesen, papierkorbEndgueltig, createLocalScheduleBundle } from "../klone/familienakte/app/local-vault.ts";
import { saveLocalStammRecord, createLocalFamilyRelation, confirmLocalContextLink, dokumenteZuordnen, akteFuerAbgleich } from "../klone/familienakte/app/local-vault.ts";
import { akteNachAbgleichSchreiben, NICHT_GESPEICHERT } from "./nachsehen.ts";
import { stammLesen } from "../klone/familienakte/lib/familie-stamm.ts";
import { doppelteTermine } from "../klone/familienakte/lib/kalender-doppelte.ts";
import { updateLocalPersonSteckbrief, updateLocalPersonContact } from "../klone/familienakte/app/local-vault.ts";
import { AUSWEIS_ARTEN, steckbriefLesen, ausweisStand, nummerVerdeckt, type Steckbrief } from "../klone/familienakte/lib/person-steckbrief.ts";
import { KONTAKT_FELDER, KONTAKT_BESCHRIFTUNG, type PersonKontakt } from "../klone/familienakte/lib/person-kontakt.ts";
import { createLocalFamilyRecord, fileChecksum } from "../klone/familienakte/app/local-vault.ts";
import { parseEuroToCents, formatEuro } from "../klone/bookledger/src/domain/money.js";
import { parseBankauszug, pruefeBankauszug } from "../klone/bookledger/src/domain/bankimport.js";
import { leseAuszugText } from "../klone/bookledger/src/domain/auszugText.js";
import { errateCsv, leseBankCsv, passtEinstellung, pruefeZuordnung, textAusBytes, istCsvText, umsatzSchluessel, DATUMSFORMEN } from "../klone/bookledger/src/domain/bankCsv.js";
import { xlsxZeilen } from "../klone/bookledger/src/domain/xlsxZeilen.js";
import { htmlText, istHtml } from "../klone/datei-organizer/lib/htmltext.ts";
import { pdfKennung } from "../klone/datei-organizer/lib/pdfkennung.ts";
import { istTermin, kalenderAnbieterNamen, kalenderFelder } from "../klone/familienakte/lib/kalender.ts";
import { ausKalender, erledigtWahl, FERTIG, gleicherTag, hakenMerken, hakenOffen, hakenWeg, heuteTag, ohneDoppelte, TAG, terminTage, vorbei } from "./termine.ts";
import { buildFamilyCockpit } from "../klone/familienakte/lib/family-cockpit.ts";
import { memoryData, buildMemoryAnalysis } from "../klone/familienakte/lib/family-memory.ts";
import { createLocalMemoryBundle, dokumenteZurueckholen } from "../klone/familienakte/app/local-vault.ts";
import { b64, notfallText, passwortPruefen, notfallblattDateiname, schluesselExportieren, tresorOeffnen, unb64, zufall, PASSWORT_MINDESTLAENGE } from "../klone/familienakte/lib/sicherung-krypto.ts";
import { BACKUP_NAMEN, backupNamenSetzen, backupOrdnerSetzen } from "../klone/familienakte/lib/backup-ordner.ts";
import { FAMILY_CATEGORIES } from "../klone/familienakte/lib/family-categories.ts";
import { sortierAuftrag, planPruefen, lehrfall, firmenBleiben, firmenSchuetzen, echteLecks, type PlanEintrag } from "../klone/datei-organizer/lib/ki-sortieren.ts";
import { auftragMaskieren, antwortenZurueck, kennung as kiKennung, type Stueck } from "../klone/datei-organizer/lib/pseudo/auftrag.ts";
import { auftragMaskierenBreit, SCHON_PSEUDO } from "../klone/datei-organizer/lib/maske-breit.ts";
import { rueckwegPruefen } from "../klone/datei-organizer/lib/pseudo/rueckweg.ts";
import type { Pseudonymisierer } from "../klone/datei-organizer/lib/maske/ki-auftrag.ts";
import { mitNamensTeilen } from "../klone/datei-organizer/lib/maske/maske.ts";
import { interpretFamilySearchQuery, hasFamilySearchContent, scoreFamilySearchText, suchtexteErwartet, normalizeFamilySearch } from "../klone/familienakte/lib/family-search.ts";
import { pdfLib } from "./steuer.ts";
import { auszugVergleichen, type AuszugPruefung } from "./haushalt/auszug-zeilen.ts";
import { auszugText, schirmWorte, bonAnsicht, bonTeile, bonTexte, fotoKleiner, pdfZeilen, qrCodes, seitenWorte, textLesen, textGemerkt, textMerken, istBild, istPdf, leseLage, leseLageSetzen, pdfSeitenText, LESE_SPRACHEN, type LeseSprache } from "./text-lesen.ts";
import { aufnahmeTag, schirmeVerbinden, schirmLesen, type SchirmUmsatz } from "./haushalt/schirm.ts";
import { loadPdfJs } from "./pdf-ersatz.ts";
import { ampelMitGeraeten } from "../klone/familienakte/lib/sicherung-geraete.ts";
import { ABSTAENDE, HAND_ERINNERN_TAGE, VIELE_NEU, abstandVon, fingerabdruck as aktenStand, fehlenSatz, gleichSichern, inDerZukunft, naechsteAb, rotNachTagen, ruhigGenug, sicherungsAmpel, type Abstand, type Letzte } from "../klone/familienakte/lib/zweiter-ort.ts";
import { androidFensterOffen } from "../klone/familienakte/lib/android-schritt.ts";
import { abstandSetzen, darfVonSelbst, halbeKopienAufraeumen, sicherungPausiert, sicherungUnterbrochen, sicherungenZumHolen, platzHinweisHeute, speicherLeerPruefen, ortOeffnen, zweiterOrtLesen, zweiterOrtLesenGeprueft, zweiterOrtEinrichten, zweiterOrtSichern, zweiterOrtBeenden, ortWaehlen, geraetKann, angefangeneSicherungen, angefangeneEntfernen, SICHERUNG_FAELLIG, type ZweiterOrt, type LaufStand, type LaufErgebnis } from "../klone/familienakte/app/zweiter-ort.ts";
import { laufwerkTx } from "../klone/familienakte/app/laufwerk.ts";
import { bestandBestaetigen, registerRettung, nachtragAufnehmen, nachtragLassen, nachtragPruefen, registerZurueckholen, rettungAbwarten, rettungLage } from "../klone/familienakte/app/local-vault.ts";
import { BESTAND_EREIGNIS, dateienWort, geholtSatz, LEER_ERKLAERUNG, leerSatz, speicherFehltSatz, NACHTRAG_ERKLAERUNG, nachtragGeholtSatz, nachtragSatz, unterlagenWort } from "../klone/familienakte/lib/bestand.ts";
import { organizerUebernahme, organizerSchluessel, organizerText, briefDatum, ORGANIZER_INDEX, ORGANIZER_INDEX_MAX } from "../klone/familienakte/lib/organizer-uebernahme.ts";
import { indexMitTexten } from "../klone/familienakte/lib/organizer-rahmen.ts";
import { offenerVorgangNamens } from "../klone/familienakte/lib/vorgang.ts";
import { titelReparieren } from "../klone/familienakte/lib/titel-reparatur.ts";
import { dokumentAusOrganizerAktualisieren } from "../klone/familienakte/app/local-vault.ts";
import { type OrganizerHerkunft } from "../klone/familienakte/lib/organizer-aktualisieren.ts";
import { betraegeLesen, hauptBetrag, betragText, type Betrag } from "../klone/familienakte/lib/betraege.ts";
import { betraegeBauen, centVonHand, notizBetraegeAus, rollen as betragRollen, vonDokument as betraegeVon, vonHand as betraegeVonHand, zahl as betragZahl, type BetragDok, type BetragRueck } from "./betraege.ts";
import { ordnenBauen, handBehalten, handFelder } from "./ordnen.ts";
import { firmen } from "./firmen.ts";
import { seitenBauen, seitenTexte } from "./seiten.ts";
import { falschHerumFinden, folgeGrundText, folgeStapelText, type FolgeUnterlage } from "./seitenfolge.ts";
import { bezugFuer, dokumentIdFuer, INDEX_DOKUMENT, INDEX_NAME, eintragFuer, indexFuer } from "../klone/familienakte/lib/organizer-ziel.ts";
import { dokumenteTitelBereinigen, dokumenteArtBerichtigen } from "../klone/familienakte/app/local-vault.ts";
import { STAPEL_TEXT_NUTZEN_EREIGNIS, stapelTextNutzen, stapelTextNutzenWaehlen } from "../klone/familienakte/app/stapel-namen.ts";
import { knopfAntwortAnbinden } from "../klone/familienakte/app/knopf-antwort.ts";
import { dokumenteFelderSetzen, dokumenteFelderZurueck, vorbildUnterlagen, dokumenteTitelSetzen, type FeldRueck, type FeldSetzen } from "../klone/familienakte/app/local-vault.ts";
import { vorbildPlan, planSatz, titelPlan, titelSatz, titelFuerAuswahl, neuEinordnenPlan, vorbildZeilen, mitVorbild, NEU_EINGEORDNET, VON_KI, FELD_WORT, type AkteFeld, type AkteUnterlage, type VorbildPlan } from "../klone/familienakte/lib/akte-vorbild.ts";
import { personKandidaten } from "../klone/familienakte/app/person-kandidaten.ts";
import { zahlendreherWarnung } from "../klone/familienakte/lib/nummer-pruefung.ts";
import { leckPruefen, rahmenBekannt, rahmenGesundheit, rahmenMaskeNamen, rahmenIch, rahmenIchImText, rahmenHaushalt, rahmenMerken, rahmenPersonImText, rahmenPersonenStand } from "./rahmen-akte.ts";
import { familyDocumentSearchText } from "../klone/familienakte/lib/family-search-text.ts";
import { browserModelle, browserModelleMoeglich } from "../klone/familienakte/app/browser-modelle.ts";
import { MeaningRuntime, MEANING_MODELS, browserModelleEinhaengen } from "../klone/familienakte/app/private-meaning-runtime.ts";
import { meaningSections } from "../klone/familienakte/app/private-meaning-index.ts";
import "../klone/sage-protokol/src/modules/04_match.js"; // registriert window.SbkimMatch (Sage-Protokol Modul 04, unverändert)
import { ALLTAGS_GRUPPEN } from "../klone/familienakte/lib/alltagswoerter.ts";
import { SUCH_ALLTAG, SUCH_AUSDRUECKE, SUCH_FUELL, SUCH_THEMEN } from "./such-woerter.ts";
import { indexText } from "../klone/familienakte/app/private-meaning-corpus.ts";
import { nebenbei } from "../klone/familienakte/lib/arbeit.ts";
import { gleichePerson } from "../klone/familienakte/lib/ich-abgleich.ts";
import type { FamilyRecordUnion } from "../klone/familienakte/lib/family-data-model.ts";
import { dokumentVolltext, dokumentDateiOderNull, inventoryTextHint } from "../klone/familienakte/app/local-vault.ts";
import { ausgabeName, schemaVorschlaege } from "../klone/familienakte/lib/titel-schema.ts";
import { notizSetzen, type EinordnenVorschlag } from "../klone/familienakte/lib/akte-vorbild.ts";
import { dateiNamen, ganzeAngaben, glaetten, fremdeEntschaerfen, keineStrassen, kurzeWerte, ohneMaskenFehler, resteVerdecken, strassenRest, telefonFunde, PLATZHALTER_IM_TEXT } from "./maske-schutz.ts";
import { createDictationSession, speechConstructor, microphoneBlockedReason } from "../klone/familienakte/lib/browser-dictation.ts";
import { dokumentBauen, FASSUNG_VON, fassungenLesen, DOK_DB, STRICHE_DB, hinaus as hinausGeben, ausgabeArt, eigenesReinigen } from "./dokument.ts";

// Abgleich mit der Familienakte 2.28.107 (Fund 9 „Register zwischenzeitlich geändert“): jeder Schreibweg der Hülle liest das Register,
// ändert es und schreibt es zurück (akteFuerAbgleich → akteNachAbgleichSchreiben). Schreibt dazwischen ein anderer Teil (Kalender, Glocke,
// eine zweite Änderung), weist der Klon das Schreiben ab. Dann neu lesen und noch einmal – wie `beiKonfliktErneut` im Klon.
// Robuster (19.12.2026, Fund `schreiben-sperre` 1 von 8 rot unter Last): ein zweites Fenster, das ohne Pause schreibt, gewann mit 6 kurzen
// Versuchen (zusammen < 1 s) gelegentlich jedes Mal. Jetzt bis zu 14 Versuche mit wachsender, zufällig gestreuter Pause (40 ms, verdoppelt,
// höchstens 900 ms) – zusammen höchstens rund 9 s. Abgewiesen heißt: nichts geschrieben, Wiederholen ist sicher.
// Gegenprobe: globalThis.__paErneutAlt = true nimmt die alte Wiederholung (6 Versuche, 30·i + 0…50 ms, nur „zwischenzeitlich geändert“).
const REGISTER_ERNEUT_MAL = 14;
const REGISTER_ERNEUT_ALT_MAL = 6;
function erneutPause(i: number): number {
  if ((globalThis as { __paErneutAlt?: boolean }).__paErneutAlt) return 30 * i + Math.random() * 50;
  const grund = Math.min(900, 40 * 2 ** (i - 1));
  return grund / 2 + Math.random() * grund;
}
// Wiederholbar: (1) der Klon weist ab („zwischenzeitlich geändert“ – nichts geschrieben); (2) neu 19.12.: das Lesen des Registers scheitert,
// weil ein zweites Fenster es gerade ersetzt (OPFS „NotReadableError … could not be read“). Alle Schritte unter registerErneut ändern nur das
// Register, und das Schreiben des Klons liest unter seiner Sperre – ein ungesperrtes Lesen gibt es nur am Anfang (readIndex), also vor dem eigenen Schreiben.
const FEHLT_MAL = 3; // der Klon wartet je Versuch selbst schon ein, zwei Sekunden: nach gut zehn Sekunden steht die Meldung da
const fehltGerade = (e: unknown) => (e as { code?: unknown } | null)?.code === "REGISTER_FEHLT";
function erneutBar(e: unknown): boolean {
  const text = e instanceof Error ? `${e.name} ${e.message}` : String(e);
  if (/während des Abgleichs verändert|zwischenzeitlich (?:von einem anderen Vorgang )?(?:oder einem zweiten Fenster )?geändert/i.test(text)) return true;
  if ((globalThis as { __paErneutAlt?: boolean }).__paErneutAlt) return false;
  if (/NotReadableError|could not be read/i.test(text) || (e as { code?: unknown } | null)?.code === NICHT_GESPEICHERT) return true;
  // (3) 02.01.2027: das Verzeichnis entsteht gerade erst (der Kalender schreibt zum ersten Mal in eine neue Akte) und ist auf einem langsamen Gerät länger als gut eine Sekunde nicht zu lesen; der Klon gibt dann auf,
  // das erste Verbinden brach ab. Steht fest, dass wirklich etwas fehlt („offen“), wird nicht gewartet: dann entscheidet der Mensch auf der Startseite.
  return fehltGerade(e) && rettungLage() !== "offen" && !(globalThis as { __paFehltAlt?: boolean }).__paFehltAlt;
}
async function registerErneut<T>(vorgang: () => Promise<T>): Promise<T> {
  const mal = (globalThis as { __paErneutAlt?: boolean }).__paErneutAlt ? REGISTER_ERNEUT_ALT_MAL : REGISTER_ERNEUT_MAL;
  let fehlt = 0;
  for (let i = 1; ; i++) {
    try { return await vorgang(); }
    catch (e) {
      if (i >= mal || !erneutBar(e) || (fehltGerade(e) && ++fehlt > FEHLT_MAL)) throw e;
      await new Promise((r) => setTimeout(r, erneutPause(i)));
    }
  }
}

// Schreiben ohne Verlust (18.12.2026, Hinweis HS5/FA zu „stift-halten“): kurze Änderungen der Hülle (Bereich, Art, Person, Akte, Absender,
// Zuordnen) laufen in dieser Seite nacheinander (`sperre`, Web Lock „pa-register-schreiben“, sonst eine Kette) – so liest jede den Stand,
// den die vorige geschrieben hat. Jeder einzelne Schreibschritt in den Kern des Klons wird bei „zwischenzeitlich geändert“ (zweites Fenster,
// Kalender, Glocke) neu versucht (`kurz` = registerErneut; abgewiesen heißt: nichts geschrieben, also sicher zu wiederholen).
// Gegenprobe: globalThis.__paSchreibenAlt = true schaltet beides ab.
let sperrKette: Promise<unknown> = Promise.resolve();
function sperre<T>(vorgang: () => Promise<T>): Promise<T> {
  if ((globalThis as { __paSchreibenAlt?: boolean }).__paSchreibenAlt) return vorgang();
  const locks = (globalThis.navigator as Navigator | undefined)?.locks;
  if (locks?.request) return locks.request("pa-register-schreiben", vorgang) as Promise<T>;
  const lauf = sperrKette.then(vorgang, vorgang); sperrKette = lauf.catch(() => undefined); return lauf;
}
const kurz = <T>(schritt: () => Promise<T>): Promise<T> => (globalThis as { __paSchreibenAlt?: boolean }).__paSchreibenAlt ? schritt() : registerErneut(schritt);

const tresor = {
  bereiche: [...FAMILY_CATEGORIES],
  hoechstBytes: LIMITS.documentBytes,
  speicherArt: () => browserStorageKind(),
  /** Was in der Akte liegt; Herausgenommenes (im Klon „aussortiert“) wird nicht gezeigt. */
  async liste() { return (await listLocalDocuments(await browserVault())).filter((d) => !d.aussortiert); },
  /** Alles für die Startseite aus EINEM Lesen des Registers (0.9.69): vorher las jedes Laden es sechsmal, bei 600 Unterlagen spürbar. Was sich nicht rechnen lässt, fehlt (die Akte behält dann den alten Stand). */
  async alles() {
    const d = await readLocalVaultData(await browserVault()); suchtexteErwartet(d.documents.length); // so viele Suchtexte hält der Kern bereit, sonst rechnet „Finden“ sie jedes Mal neu
    const oder = async <T>(f: () => Promise<T>) => { try { return await f(); } catch { return undefined; } };
    return { liste: d.documents.filter((x) => !x.aussortiert).sort((a, b) => b.addedAt.localeCompare(a.addedAt)), akten: await oder(() => akten.lesen(d)), posten: await oder(async () => (await geld.posten(d)).length), termine: await oder(() => kalender.termine(d)), naechstes: await oder(() => (kalender as unknown as { alsNaechstes: (n: number, d: Stand) => Promise<unknown[]> }).alsNaechstes(3, d)), gleich: await oder(() => kalender.gleicherTag(d)) };
  },
  /** Runde 2.28.124 (wie FA #420): einmalige Titel-Reparatur der Übergaben aus dem Organizer – je Akte einmal (Merker im Gerät), nur der Titel,
   *  Personen der Akte sind nie Titelteil; von Hand geänderte Titel bleiben (dokumenteTitelBereinigen des Klons). Gibt die Zahl zurück. */
  /** 0.9.82 (FA 2.28.154): ein Darlehensvertrag oder Bescheid, der als Gehaltsabrechnung abgelegt wurde, wird still berichtigt; von Hand Gewähltes nie, jede Änderung steht im Protokoll. */
  async artBerichtigen() { return sperre(async () => dokumenteArtBerichtigen(await browserVault())); },
  async titelBereinigen() {
    const h = await browserVault(), merker = `pa-titel-bereinigt-124:${h.name}`;
    try { if (localStorage.getItem(merker)) return 0; } catch { /* ohne Speicher: einmal je Aufruf */ }
    const docs = (await listLocalDocuments(h)).filter((d) => !d.aussortiert); if (!docs.length) return 0;
    const { records } = await readLocalVaultData(h);
    const personen = records.filter((r) => r.recordType === "person").map((r) => stammLesen(r).name).filter(Boolean);
    const liste = docs.flatMap((d) => { const neu = titelReparieren({ titel: d.titel, documentDate: d.documentDate, addedAt: d.addedAt, notes: d.notes }, personen); return neu ? [{ id: d.id, titel: neu }] : []; });
    const n = liste.length ? await dokumenteTitelBereinigen(h, liste) : 0;
    try { localStorage.setItem(merker, new Date().toISOString()); } catch { /* nur dieses Mal */ }
    return n;
  },
  /** `text` = der beim Ablegen gelesene Inhalt; der Klon speichert ihn als Textauszug an der Unterlage (höchstens 20.000 Zeichen). */
  async ablegen(datei: File, angaben: { bereich: string; datum: string | null; titel: string | null; notiz: string | null; text?: string | null; bewusst?: boolean }) {
    // bewusst = die „bewusste Übernahme“ des Klons (gleiche Datei noch einmal); ab Werk nein.
    return saveLocalDocument(await browserVault(), datei, { category: angaben.bereich, documentDate: angaben.datum, notes: angaben.notiz, titel: angaben.titel, textAuszug: angaben.text || null, ...(angaben.bewusst ? { allowDuplicate: true } : {}) });
  },
  /** Liest den Text einer Datei vor dem Ablegen: Textebene des PDF, sonst Texterkennung (Fotos, Scans). Auf dem Gerät. */
  textLesen: (datei: File) => textLesen(datei),
  textLesbar: (datei: File) => istBild(datei) || istPdf(datei),
  /** „Text lesen (n)“ (0.9.64): Unterlagen, die schon in der Akte liegen, eine nach der anderen lesen und den Text ergänzen – die Datei selbst bleibt Byte für Byte.
   *  Jede Unterlage steht gleich nach dem Lesen; `signal` hält nach der laufenden Seite an, das Gelesene bleibt. Hat eine schon Text, zählt der neue nur, wenn er länger
   *  ist (`neu`: ausdrücklich noch einmal, z. B. in einer anderen Sprache – dann ersetzt er ihn). Gibt je Ausgang die Kennungen zurück. */
  async textNachlesen(ids: string[], wahl: { sprache?: LeseSprache; neu?: boolean; signal?: AbortSignal; schritt?: (lage: { nr: number; von: number; titel: string; seite: number; seiten: number }) => void } = {}) {
    const aus = { gelesen: [] as string[], gleich: [] as string[], ohne: [] as string[], teilweise: [] as string[], fehler: [] as string[], angehalten: false };
    for (let i = 0; i < ids.length; i++) {
      if (wahl.signal?.aborted) { aus.angehalten = true; break; }
      const id = ids[i];
      try {
        const h = await browserVault(), d = (await listLocalDocuments(h)).find((x) => x.id === id); if (!d || d.aussortiert) continue;
        const titel = d.titel || d.originalName, melden = (seite: number, seiten: number) => wahl.schritt?.({ nr: i + 1, von: ids.length, titel, seite, seiten }); melden(0, 0);
        const datei = await readLocalDocumentFile(h, id), r = await textLesen(datei, { sprache: wahl.sprache, signal: wahl.signal, schritt: melden });
        if (!r.text.trim()) { aus.ohne.push(id); continue; }
        const alt = (d.textAuszug || "").trim(), neu = r.text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
        if (alt && !wahl.neu && Math.max(alt.length, d.volltext?.zeichen || 0) >= neu.length) { aus.gleich.push(id); continue; }
        // „genau“ ersetzt im Kern immer – ob ersetzt werden soll, ist eine Zeile darüber entschieden
        if (!await sperre(() => kurz(async () => dokumentVolltextSetzen(await browserVault(), id, r.text, "genau")))) { aus.gleich.push(id); continue; }
        await textMerken(datei, r.text).catch(() => undefined); (r.offen ? aus.teilweise : aus.gelesen).push(id);
      } catch (fehler) { if (/LESEN_ANGEHALTEN/.test(String(fehler))) { aus.angehalten = true; break; } aus.fehler.push(id); }
    }
    return aus;
  },
  leseSprachen: LESE_SPRACHEN,
  /** Für den Leser: das geöffnete PDF (pdf.js des Klons) und der Text je Seite (klein geschrieben; null = kein PDF). */
  async pdf(id: string) {
    const datei = await readLocalDocumentFile(await browserVault(), id); if (!istPdf(datei)) return null;
    return (await loadPdfJs()).getDocument({ data: new Uint8Array(await datei.arrayBuffer()) }).promise;
  },
  seitenText: (id: string) => seitenVon(id),
  inhaltsWoerter: (frage: string) => teilWoerter(frage),
  async datei(id: string) { return readLocalDocumentFile(await browserVault(), id); },
  /** Dieselbe Datei, wenn sie die Akte verlässt: ohne Entferntes (src/dokument.ts hinaus). Neue Wege nach draußen nehmen immer diese, nie datei(). */
  /** Sie heißt dabei wie der Titel (0.9.67, `ausgabeName` des Klons; Gegenprobe `__ausgabeNameAlt`); Datei und Dateiname in der Akte bleiben. Wer den alten Namen braucht, nimmt `originalName`. */
  async dateiHinaus(id: string) {
    const h = await browserVault(), f = await hinausGeben(await readLocalDocumentFile(h, id), await ausgabeArt(id)), d = (await listLocalDocuments(h)).find((x) => x.id === id), name = d ? ausgabeName(d) : f.name;
    return name === f.name ? f : new File([f], name, { type: f.type, lastModified: f.lastModified });
  },
  async herausnehmen(id: string) { return dokumenteAussortieren(await browserVault(), [id]); },
  /** Mehrere auf einmal in den Papierkorb und zurück (0.9.72). */
  herausnehmenViele(ids: string[]) { return sperre(async () => kurz(async () => dokumenteAussortieren(await browserVault(), ids))); },
  zurueckholenViele(ids: string[]) { return sperre(async () => kurz(async () => dokumenteZurueckholen(await browserVault(), ids))); },
  /** Bereich einer Unterlage ändern (0.7.6, Stift an der Zeile): der Schritt des Klons, mit Eintrag im Protokoll. */
  /** Neue oder andere Art der Unterlage (0.9.26, Verteilung Punkt 4: „neue Dokumentenart beim Prüfen wird nicht angelegt“): die Art steht wie
   *  beim Organizer und der KI in der Notiz („Art: …“) – frei eintippbar, gilt danach auch in der Auswahl. Weg des Abgleichs, mit Protokoll. */
  artSetzen(id: string, art: string) { return sperre(() => tresor.artSetzenJetzt(id, art)); },
  async artSetzenJetzt(id: string, art: string) {
    const neu = art.replace(/[·\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60); if (!neu) return false;
    const h = await browserVault();
    const geaendert = await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h); let geaendert = false;
    for (const d of (akte as unknown as { documents: Array<{ id: string; notes: string | null; updatedAt?: string }> }).documents) {
      if (d.id !== id) continue; const alt = String(d.notes || ""), muster = /(^|· |– )Art: [^·\n]+/;
      const n = muster.test(alt) ? alt.replace(/(^|· |– )Art: ([^·\n]+)/g, (_m: string, vor: string, wert: string) => `${vor}Art: ${neu}${/\s$/.test(wert) ? " " : ""}`) : [`Art: ${neu}`, alt].filter(Boolean).join("\n");
      if (n !== alt) { d.notes = n; d.updatedAt = new Date().toISOString(); geaendert = true; }
    }
    if (geaendert) await akteNachAbgleichSchreiben(h, akte, revision, "Art der Unterlage", `Art: ${neu}`);
    return geaendert; });
    if (geaendert) bearbeitetMerken([id]);
    return geaendert;
  },
  bereichSetzen(id: string, bereich: string) { return sperre(async () => { const h = await browserVault(), r = await kurz(() => dokumenteBereichSetzen(h, [id], bereich)); bearbeitetMerken([id]); return r; }); },
  /** Akte leeren (Klaus 18.11.): alle Unterlagen endgültig löschen – erst aussortieren, dann „Papierkorb leeren“ des Klons (auch
   *  früher Herausgenommenes). Dazu die eigenen Merker der Suche (gerechnete Abschnitte, gelesener Text). Kein Zurück ohne Backup. */
  async leeren() {
    const tresor = await browserVault();
    // 0.9.80: steht gerade offen, ob der Akte etwas fehlt, gilt trotzdem, was der Mensch hier sagt. Erst bekommt alles, was noch daliegt, wieder einen Eintrag (sonst blieben Dateien liegen), dann wird geleert.
    if (await registerRettung(tresor)) await registerZurueckholen(tresor).catch(() => bestandBestaetigen(tresor));
    const alle = await listLocalDocuments(tresor);
    const offen = alle.filter((d) => !d.aussortiert).map((d) => d.id);
    if (offen.length) await dokumenteAussortieren(tresor, offen);
    const r = alle.length ? await dokumenteEndgueltigLoeschen(tresor, alle.map((d) => d.id)) : { geloescht: 0, dateiBlieb: [] as string[], fehler: [] as string[] };
    await seitenOrdnen.aufraeumen({ weg: alle.map((d) => d.id) }).catch(() => 0); // auch Dateien, die nur für „Rückgängig“ dalagen (0.9.72)
    await bestandBestaetigen(tresor); // leer ist jetzt richtig: kein Hinweis, keine Sperre
    for (const db of ["PrivateAkteSuche1", "PrivateAkteText1", "PrivateAkteBons1", DOK_DB, STRICHE_DB]) await new Promise<void>((ok) => { const q = indexedDB.deleteDatabase(db); q.onsuccess = q.onerror = q.onblocked = () => ok(); });
    return { geloescht: r.geloescht, blieb: r.dateiBlieb.length, fehler: r.fehler };
  },
};

// Tresor exportieren / importieren: die Vollsicherung der Familienakte, unverändert. Der Ordner auf dem Gerät, der SD-Karte oder
// dem Stick wird vom Nutzer gewählt; mit Passwort ist er verschlüsselt. Eine Familienakte kann ihn genauso einlesen.
type Zugang = { passwort?: string; notfall?: string };
const BACKUP_PRAEFIX = "Privatakte_Backup_";
// Ein Arbeitsplatz, zwei Fragen (Klaus 03.12.2026, Plan in Privat-Brain-Pro `docs/PLAN_2026-12-03_EIN-ARBEITSPLATZ-ZWEI-FRAGEN.md`): der Nutzer
// wählt nur den Speicher, die App legt dort ihren festen Backup-Ordner an (wie `Private-Brain-Pro-Backup/` und `Familienakte_Backup`).
// Wurde der feste Ordner selbst gewählt oder liegen am gewählten Ort schon Backups von früher, bleibt es bei der Wahl (nichts wird
// verschoben). Der Arbeitsplatz (Pro-Tresor, `Family_Projekt_de`, Unterordner einer App darin) ist kein Ort für ein Backup.
export const BACKUP_FEST = "Private-Akte-Backup";
// 0.9.40 (Familienakte 2.28.104): auch die Sicherung (Zweiter Ort des Klons) legt ihren festen Ordner als „Private-Akte-Backup“ an, nicht
// mehr „Familienakte_Backup“; der native Löschbefehl des Klons kennt den Namen. Alte Sicherungen in „Familienakte_Backup“ bleiben liegen.
backupOrdnerSetzen(BACKUP_FEST);
// 0.9.70 (Familienakte 2.28.144): auch das Backup selbst, sein Verzeichnis, das beigelegte Programm und die Anleitungen heißen nach der Privaten Akte. Früher Gesichertes („Familienakte_Vollsicherung_…“) bleibt lesbar.
if (!(globalThis as { __backupNamenAlt?: boolean }).__backupNamenAlt) backupNamenSetzen("private-akte"); // Schalter: Gegenprobe
const ARBEITSPLATZ_NAME = /^(family[ _-]?projekt(_de)?|private[ _-]?brain|private[ _-]?akte|familienakte|eingang-[\w-]+|private brain pro arbeitsordner)$/i;
type Eintraege = { values(): AsyncIterable<{ kind: string; name: string }> };
async function hatDatei(o: FileSystemDirectoryHandle, name: string) { try { await o.getFileHandle(name); return true; } catch { return false; } }
/** Arbeitsplatz statt Backup-Speicher: der Pro-Tresor (am Inhalt), ein Ordner mit dem Kopf eines Tresors oder ein Ordner mit festem Namen des Arbeitsplatzes. */
export async function istArbeitsplatz(o: FileSystemDirectoryHandle) {
  if (ARBEITSPLATZ_NAME.test(o.name)) return true;
  try { if (await istProTresorOrdner(o)) return true; } catch { /* nicht lesbar = kein Tresor */ }
  return (await hatDatei(o, "tresorordner.json")) || (await hatDatei(o, "tresor.json"));
}
/** Ein Ordner, der selbst ein Backup ist (0.9.39, Klaus 07.12.2026: alter Backup-Ordner als Speicher gewählt → Backup im Backup):
 *  „Privatakte_Backup_…“, „Familienakte_Vollsicherung_…“, der feste Ordner der Familienakte, oder ein Ordner mit der Kennungsdatei
 *  einer Sicherung bzw. dem Gelernten darin. Der feste Ordner „Private-Akte-Backup“ und ein alter Ort der Kopie (Vollsicherungen direkt
 *  darin) sind keine Backups, sondern Speicher. Dann: anderen Speicher wählen (eine Ebene höher geht mit einem Ordner-Zugriff nicht). */
const BACKUP_NAME = /^(privatakte_backup_.+|(?:familienakte|private-akte)_vollsicherung_.+|familienakte_backup)$/i;
export async function istBackupOrdner(o: FileSystemDirectoryHandle) {
  if (BACKUP_NAME.test(o.name)) return true;
  return (await hatDatei(o, "Zweiter_Ort.json")) || (await hatDatei(o, GELERNT_DATEI));
}
/** Was gegen den gewählten Speicher spricht: der Arbeitsplatz, ein Backup-Ordner, oder nichts. */
export async function speicherEinwand(o: FileSystemDirectoryHandle): Promise<"arbeitsplatz" | "backup" | null> {
  if (await istArbeitsplatz(o)) return "arbeitsplatz";
  return (await istBackupOrdner(o)) ? "backup" : null;
}
type Einwand = (art: "arbeitsplatz" | "backup", name: string) => Promise<boolean>;
/** Wählt den Speicher, bis kein Einwand mehr besteht. `einwand` sagt true = anderen Speicher wählen, false = abbrechen. */
async function speicherWaehlen(waehlen: () => Promise<FileSystemDirectoryHandle>, einwand?: Einwand) {
  let ziel = await waehlen(), e: "arbeitsplatz" | "backup" | null;
  while ((e = await speicherEinwand(ziel))) {
    if (!einwand || !(await einwand(e, ziel.name))) throw new DOMException("Abgebrochen", "AbortError");
    ziel = await waehlen();
  }
  return ziel;
}
/** Name des Notfallblatts mit dem heutigen Datum (0.9.39: vorher nach dem gewählten Ordner – ein alter Ordnername trug ein altes Datum).
 *  0.9.40: über `notfallblattDateiname` des Klons (Familienakte 2.28.104). */
/** Der Text des Notfallblatts für die Private Akte (0.9.70): der des Klons nennt die Familienakte und deren Knöpfe. */
function notfallblattText(a: { notfall: string; createdAt: string; ordner: string; appVersion: string; /** ersetzt einen früheren Schlüssel */ neu?: boolean }) {
  return ["PRIVATE AKTE – NOTFALLBLATT ZUR VERSCHLÜSSELTEN SICHERUNG", "", `Sicherung: ${a.ordner}`, `Erstellt: ${new Date(a.createdAt).toLocaleString("de-DE", { dateStyle: "long", timeStyle: "short" })} (Fassung ${a.appVersion})`, "",
    "Notfallschlüssel (öffnet diese Sicherung auch ohne Passwort):", "", `    ${a.notfall}`, "", ...(a.neu ? ["Dieser Schlüssel gilt für Sicherungen ab dem genannten Zeitpunkt. Ältere Sicherungen öffnen nur das alte Blatt oder das Passwort.", "Altes Blatt behalten, bis die nächste Sicherung fertig ist.", ""] : []),
    "So geht es im Notfall: Private Akte öffnen, „Importieren“ › „Backup einlesen“, den Speicher oder den Sicherungsordner wählen", "und den Notfallschlüssel statt des Passworts eintippen. 0 und O, 1, I und L werden gleich gelesen.", "",
    "Dieses Blatt bitte ausdrucken und zu den wichtigen Papieren legen – nicht zur Sicherung auf dieselbe Festplatte.", "Wer dieses Blatt oder das Passwort hat, kann die Sicherung lesen. Ohne beides sind die Daten endgültig unlesbar."].join("\n");
}
export function notfallblattName(art = "Sicherung", d = new Date()) {
  return notfallblattDateiname(`Private-Akte-${art}`, d.toISOString());
}
async function backupsIn(o: FileSystemDirectoryHandle) {
  const namen: string[] = [];
  try { for await (const e of (o as unknown as Eintraege).values()) if (e.kind === "directory" && e.name.startsWith(BACKUP_PRAEFIX)) namen.push(e.name); } catch { /* nicht lesbar */ }
  return namen.sort();
}
/** Der feste Backup-Ordner am gewählten Speicher (angelegt, wenn er fehlt). */
async function festerBackupOrt(gewaehlt: FileSystemDirectoryHandle) {
  if (gewaehlt.name === BACKUP_FEST || (await backupsIn(gewaehlt)).length) return gewaehlt;
  return gewaehlt.getDirectoryHandle(BACKUP_FEST, { create: true });
}
/** Legt am gewählten Ort „Privatakte_Backup_<Datum>_<Uhrzeit>“ an (Ortszeit); ist der Name vergeben, mit _2, _3 … */
async function backupOrdnerAnlegen(ziel: FileSystemDirectoryHandle) {
  const d = new Date(), z = (n: number) => String(n).padStart(2, "0");
  const grund = `${BACKUP_PRAEFIX}${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}`;
  for (let i = 1; ; i++) {
    const name = i === 1 ? grund : `${grund}_${i}`;
    try { await ziel.getDirectoryHandle(name); } catch { return ziel.getDirectoryHandle(name, { create: true }); }
  }
}
let importOrdner: FileSystemDirectoryHandle | null = null;
/** Eine vollständige Sicherung am gewählten Speicher. `ordner` geht an den Klon; `fehlt`: beim Sichern fehlten Dateien der Akte. */
type SicherungsFund = { name: string; ordner: FileSystemDirectoryHandle; art: "einzeln" | "automatisch"; erstellt: string; dateien: number | null; verschluesselt: boolean; fehlt: boolean; lose: boolean };
let importFunde: { funde: SicherungsFund[]; unfertig: number } = { funde: [], unfertig: 0 }, importUnfertig = 0;
const VOLL_NAME = /^(?:Familienakte|Private-Akte)_Vollsicherung_/;
/** Zeit aus dem Ordnernamen (Ortszeit; ältere Namen tragen Weltzeit mit Z), falls keine Datei sie nennt. */
function zeitAusName(name: string) {
  const m = /(\d{4}-\d\d-\d\d)[T_](\d\d)-(\d\d)(?:-(\d\d))?[\d-]*(Z)?/.exec(name), d = m ? new Date(`${m[1]}T${m[2]}:${m[3]}:${m[4] || "00"}${m[5] || ""}`) : null; return d && Number.isFinite(d.getTime()) ? d.toISOString() : "";
}
/** Liest Zeit und Zahl der Dateien, ohne Passwort; null = keine vollständige Sicherung. Vollständig ist sie erst mit Kopfdatei bzw. Manifest: die schreibt der Klon ganz am Ende. */
async function sicherungsFund(ordner: FileSystemDirectoryHandle, lose = false): Promise<SicherungsFund | null> {
  const json = async <X>(o: FileSystemDirectoryHandle, n: string) => { try { return JSON.parse(await (await (await o.getFileHandle(n)).getFile()).text()) as X; } catch { return null; } };
  const einzeln = ordner.name.startsWith(BACKUP_PRAEFIX), innen: FileSystemDirectoryHandle[] = einzeln ? [] : [ordner];
  if (einzeln) try { for await (const e of (ordner as unknown as Eintraege).values()) if (e.kind === "directory" && VOLL_NAME.test(e.name)) innen.push(await ordner.getDirectoryHandle(e.name)); } catch { return null; }
  for (const o of innen) {
    const lesbar = await json<{ createdAt?: string; files?: unknown[] }>(o, "Vollsicherung_Manifest.json"), kopf = lesbar ? null : await json<{ createdAt?: string; dateien?: number }>(o, "Vollsicherung_Verschluesselt.json"); if (!lesbar && !kopf) continue;
    // Der Kopf einer automatischen Sicherung ist der von der Einrichtung und trägt deren Datum; ihre eigene Zeit steht in der Kennungsdatei
    const marke = await json<{ erstellt?: string; fehlt?: string }>(o, "Zweiter_Ort.json"), erstellt = [marke?.erstellt, einzeln || lesbar ? (lesbar || kopf)?.createdAt : "", zeitAusName(ordner.name)].find((z) => z && Number.isFinite(Date.parse(z))) || "";
    return { name: ordner.name, ordner, art: einzeln ? "einzeln" : "automatisch", erstellt, dateien: lesbar ? lesbar.files?.length ?? null : typeof kopf?.dateien === "number" ? kopf.dateien : null, verschluesselt: !lesbar, fehlt: !!marke?.fehlt, lose };
  }
  return null;
}
/** Alle vollständigen Sicherungen am gewählten Ort und in `Private-Akte-Backup` darin, die jüngste zuerst. Was lose auf dem Speicher liegt und noch den früheren gemeinsamen Namen trägt, kann von der Familienakte sein: ans Ende. */
async function sicherungenFinden(gewaehlt: FileSystemDirectoryHandle) {
  const istEine = (n: string) => n.startsWith(BACKUP_PRAEFIX) || VOLL_NAME.test(n), funde: SicherungsFund[] = []; let unfertig = 0;
  if (istEine(gewaehlt.name)) { const f = await sicherungsFund(gewaehlt); return { funde: f ? [f] : [], unfertig: 0 }; }
  const orte = [gewaehlt]; if (gewaehlt.name !== BACKUP_FEST) try { orte.push(await gewaehlt.getDirectoryHandle(BACKUP_FEST)); } catch { /* kein fester Ordner hier */ }
  for (const ort of orte) { const namen: string[] = []; try { for await (const e of (ort as unknown as Eintraege).values()) if (e.kind === "directory" && istEine(e.name)) namen.push(e.name); } catch { /* nicht lesbar */ }
    for (const n of namen) { const f = await sicherungsFund(await ort.getDirectoryHandle(n), ort.name !== BACKUP_FEST && n.startsWith("Familienakte_")).catch(() => null); if (f) funde.push(f); else unfertig++; } }
  return { funde: funde.sort((a, b) => ((globalThis as { __einlesenAlt?: boolean }).__einlesenAlt ? Number(a.art !== "einzeln") - Number(b.art !== "einzeln") : 0) /* Schalter: Gegenprobe, bis 0.9.70 gingen Einzel-Backups vor */ || Number(a.lose) - Number(b.lose) || (Date.parse(b.erstellt) || 0) - (Date.parse(a.erstellt) || 0) || b.name.localeCompare(a.name)), unfertig };
}
type ProbeKonflikt = { schluessel: string; bereich: string; hier: Record<string, unknown>; dort: Record<string, unknown>; vorschlag: "hier" | "dort" };
let importProbe: { zusammen?: { konflikte: ProbeKonflikt[] } } | null = null;
/** Einträge des Kalenders im Register (Typen wie im Klon: `reminders` in family-cockpit). */
export const KALENDER_TYPEN = ["task", "deadline", "reminder"];
/** Wahl je Unterschied beim Einlesen: Kalender-Einträge mit gleicher Kennung → die jüngere Änderung (Vorschlag des Abgleichs);
 *  0.9.69: erledigt gewinnt gegen offen (`erledigtWahl`); alles andere bleibt „hier“ (Einlesen ergänzt nur). */
export function kalenderWahl(probe: { zusammen?: { konflikte: ProbeKonflikt[] } } | null, geoeffnet: Map<string, string> = new Map()): Record<string, "hier" | "dort"> {
  const w: Record<string, "hier" | "dort"> = {};
  for (const k of probe?.zusammen?.konflikte || []) {
    if (k.bereich !== "records") continue;
    const typ = String(k.hier?.recordType ?? k.dort?.recordType ?? "");
    if (KALENDER_TYPEN.includes(typ) && String(k.dort?.recordType ?? "") === typ && erledigtWahl(k.hier, k.dort, k.vorschlag, geoeffnet.get(String(k.hier?.id || ""))) === "dort") w[k.schluessel] = "dort";
  }
  return w;
}
// ---- Das Gelernte im Backup (Klaus 18.11.2026: „das Gelernte soll niemals gelöscht werden – das ist der Kern“) ----
// Was der Datei-Organizer in der Akte aus Korrekturen gelernt hat (Regeln „Absender → Bereich“ mit Stimmen) und die eigenen Kategorien
// liegen nur im Speicher des Browsers. Sie reisen als eigene Datei im Backup-Ordner mit: Gelerntes.json, mit dem Passwort des
// Backups verschlüsselt (AES-GCM, Schlüssel aus PBKDF2 mit 600.000 Runden). Einlesen fügt hinzu und überschreibt nie.
const GELERNT_DATEI = "Gelerntes.json", ORGANIZER_DB = "PrivateAkteOrganizer1", KAT_MERKER = "pa_do-eigene-kategorien";
type Regel = { wenn: { absender: string; sache?: string }; feld: string; dann: string; anzahl: number; stimmen?: Record<string, number> };
type Gelerntes = { regeln: Regel[]; kategorien: string[] };
const kv = <T,>(modus: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => new Promise<T>((ok, nein) => {
  const auf = indexedDB.open(ORGANIZER_DB, 1);
  auf.onupgradeneeded = () => auf.result.createObjectStore("kv");
  auf.onerror = () => nein(auf.error);
  auf.onsuccess = () => { const db = auf.result; try { const t = db.transaction("kv", modus), r = f(t.objectStore("kv")); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); nein(t.error); }; } catch (e) { db.close(); nein(e); } };
});
async function gelerntesLesen(): Promise<Gelerntes> {
  const z = await kv("readonly", (s) => s.get("zustand")) as { regeln?: Regel[] } | undefined;
  let kategorien: string[] = []; try { const l = JSON.parse(localStorage.getItem(KAT_MERKER) || "[]"); if (Array.isArray(l)) kategorien = l.filter((x) => typeof x === "string"); } catch { /* keine */ }
  return { regeln: Array.isArray(z?.regeln) ? z!.regeln! : [], kategorien };
}
const regelSchluessel = (r: Regel) => `${String(r.wenn?.absender || "").toLowerCase().replace(/\s+/g, " ").trim()}|${r.feld}|${r.wenn?.sache || ""}`;
const regelGut = (r: unknown): r is Regel => { const x = r as Regel; return !!x && typeof x === "object" && !!x.wenn && typeof x.wenn.absender === "string" && typeof x.feld === "string" && typeof x.dann === "string" && typeof x.anzahl === "number"; };
/** Fügt hinzu, was hier noch fehlt. Eine Regel, die es hier schon gibt (gleicher Absender, gleiches Feld, gleiche Sache), bleibt wie sie ist. */
async function gelerntesDazu(neu: Gelerntes) {
  const hier = await gelerntesLesen(), da = new Set(hier.regeln.map(regelSchluessel));
  const dazu = neu.regeln.filter(regelGut).filter((r) => !da.has(regelSchluessel(r)));
  if (dazu.length) {
    const z = (await kv("readonly", (s) => s.get("zustand")) as Record<string, unknown> | undefined) || { fassung: 1, ordnerName: "", quelle: "", stufe: 0, dateien: [], verlauf: [], zeit: new Date().toISOString() };
    await kv("readwrite", (s) => s.put({ ...z, regeln: [...hier.regeln, ...dazu] }, "zustand"));
  }
  const kat = [...new Set([...hier.kategorien, ...neu.kategorien.filter((x) => typeof x === "string" && x.length <= 60)])].slice(-50);
  if (kat.length !== hier.kategorien.length) localStorage.setItem(KAT_MERKER, JSON.stringify(kat));
  return { regeln: dazu.length, kategorien: kat.length - hier.kategorien.length };
}
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)));
const ab64 = (t: string) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
async function passwortSchluessel(passwort: string, salz: Uint8Array) {
  const roh = await crypto.subtle.importKey("raw", new TextEncoder().encode(passwort), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salz, iterations: 600000, hash: "SHA-256" }, roh, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function gelerntesSchreiben(ordner: FileSystemDirectoryHandle, passwort: string | null, fassung: string) {
  const g = await gelerntesLesen(), klar = new TextEncoder().encode(JSON.stringify(g));
  const kopf = { format: "private-akte-gelerntes", fassung: 1, app: fassung, erstellt: new Date().toISOString(), hinweis: "Was der Datei-Organizer in der Privaten Akte aus Korrekturen gelernt hat. Wird beim Einlesen des Backups hinzugefügt, nie überschrieben." };
  let inhalt: Record<string, unknown>;
  if (passwort) { const salz = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); inhalt = { ...kopf, verschluesselt: true, salz: b64(salz), iv: b64(iv), daten: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await passwortSchluessel(passwort, salz), klar)) }; }
  else inhalt = { ...kopf, verschluesselt: false, gelerntes: g };
  const w = await (await ordner.getFileHandle(GELERNT_DATEI, { create: true })).createWritable(); await w.write(JSON.stringify(inhalt)); await w.close();
  return { regeln: g.regeln.length, kategorien: g.kategorien.length };
}
/** Liest Gelerntes.json aus dem Backup-Ordner. `grund` sagt, warum nichts kam (fehlt = älteres Backup; notfall = nur mit dem Passwort lesbar). */
async function gelerntesEinlesen(ordner: FileSystemDirectoryHandle, zugang?: Zugang): Promise<{ regeln: number; kategorien: number; grund?: string }> {
  let text: string; try { text = await (await (await ordner.getFileHandle(GELERNT_DATEI)).getFile()).text(); } catch { return { regeln: 0, kategorien: 0, grund: "fehlt" }; }
  try {
    const j = JSON.parse(text) as { format?: string; verschluesselt?: boolean; salz?: string; iv?: string; daten?: string; gelerntes?: Gelerntes };
    if (j.format !== "private-akte-gelerntes") return { regeln: 0, kategorien: 0, grund: "fremd" };
    let g: Gelerntes;
    if (j.verschluesselt) {
      if (!zugang?.passwort) return { regeln: 0, kategorien: 0, grund: "notfall" };
      g = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: ab64(j.iv || "") }, await passwortSchluessel(zugang.passwort, ab64(j.salz || "")), ab64(j.daten || ""))));
    } else g = j.gelerntes as Gelerntes;
    return await gelerntesDazu({ regeln: Array.isArray(g?.regeln) ? g.regeln : [], kategorien: Array.isArray(g?.kategorien) ? g.kategorien : [] });
  } catch { return { regeln: 0, kategorien: 0, grund: "unlesbar" }; }
}
/** „Zuletzt bearbeitet“ (0.9.26, Vorbereitung Punkt 1): ein Merker je Gerät, gesetzt, wenn eine Unterlage eingeordnet oder geändert wird
 *  (Bereich, Akten/Personen/Absender, „von KI“ übernommen). Nur Kennung und Zeit, kein Inhalt. */
export const BEARBEITET_MERKER = "pa_zuletzt_bearbeitet_v1";
function bearbeitetMerken(ids: string[]) { const id = ids[ids.length - 1]; if (!id) return; try { localStorage.setItem(BEARBEITET_MERKER, JSON.stringify({ id, zeit: new Date().toISOString() })); } catch { /* nur eine Merkhilfe */ } }
const sicherung = {
  fest: BACKUP_FEST,
  notfallblattName, speicherEinwand, letzteLesen: (l: Letzte) => letzteLesen(l),
  kalenderWahl,
  ordnerWaehlbar: () => sicherungsOrdnerWaehlbar(),
  passwortMindestens: PASSWORT_MINDESTLAENGE,
  passwortPruefen: (passwort: string) => passwortPruefen(passwort),
  /** Fragt nach dem Zielordner und schreibt die Sicherung hinein. `fassung` steht im Kopf der Sicherung und auf dem Notfallblatt. */
  /** Gewählt wird nur der Speicher (Ein Arbeitsplatz, 04.12.2026); die App legt dort `Private-Akte-Backup/` an und darin den Ordner mit
   *  Datum. opt.arbeitsplatz: der gewählte Ort ist der Arbeitsplatz (Pro-Tresor …) – true = anderen Speicher wählen, false = abbrechen
   *  (es wird nie in den Arbeitsplatz gesichert). opt.schritt meldet, was gerade läuft („schreiben“, „gelerntes“ …). */
  async exportieren(passwort: string | null, fassung: string, opt: { arbeitsplatz?: (name: string) => Promise<boolean>; einwand?: Einwand; schritt?: (s: string) => void } = {}) {
    // Pro-Tresor am Inhalt erkannt (tresorordner.json, Baustein des Klons) und am festen Namen; dazu ein Ordner, der selbst ein Backup ist
    // (0.9.39). „Anderen Speicher wählen“ öffnet die Wahl neu; bricht der Nutzer die Wahl selbst ab, endet es dort (AbortError des Browsers).
    const einwand: Einwand | undefined = opt.einwand || (opt.arbeitsplatz ? (art, name) => art === "arbeitsplatz" ? opt.arbeitsplatz!(name) : Promise.resolve(false) : undefined);
    const ziel = await speicherWaehlen(() => chooseExportDestination("Speicher für das Backup wählen"), einwand);
    opt.schritt?.("schreiben");
    const ort = await festerBackupOrt(ziel);
    // Der Ordner mit Datum heißt nach dieser App (Klaus 17.11.: von der Familienakte unterscheidbar). Darin liegt die
    // unveränderte Vollsicherung des Klons unter ihrem eigenen Namen – so kann auch die Familienakte sie einlesen.
    const aussen = await backupOrdnerAnlegen(ort);
    // Merker „Backup läuft“ des Klons: bleibt er nach einem Neustart stehen, ist das Backup nicht fertig geworden (abgebrochen()).
    backupLaeuftMerken({ ordner: aussen.name, seit: new Date().toISOString() });
    try {
    // Fortschritt aus dem Klon (Familienakte 2.28.94, Plan 02.12. P1): Schlüssel, Datei n von gesamt, Register.
    let unterlagen = 0; // gezählt werden Unterlagen, nicht Dateien: eine Unterlage hat oft mehrere (0.9.85)
    const r = await writeFullFamilyBackup({ destination: aussen, source: await browserVault(), appVersion: fassung, passwort,
      fortschritt: (st) => { if (st.briefeGesamt) unterlagen = st.briefeGesamt; opt.schritt?.(st.phase !== "dateien" ? st.phase : st.briefeGesamt ? `unterlagen:${st.briefe || 0}:${st.briefeGesamt}` : `dateien:${st.n}:${st.gesamt}`); } });
    // Das Gelernte reist mit (eigene Datei neben der Vollsicherung des Klons); klappt das nicht, bleibt das Backup der Akte gültig.
    opt.schritt?.("gelerntes");
    let gelernt: { regeln: number; kategorien: number } | null = null; try { gelernt = await gelerntesSchreiben(aussen, passwort, fassung); } catch { gelernt = null; }
    return { gelernt, ziel: ort === ziel ? ziel.name : `${ziel.name} › ${ort.name}`, ordner: aussen.name, dateien: r.manifest.files.length, unterlagen, fehlen: r.fehlen.length ? fehlenSatz(r.fehlen.map((x) => x.titel), r.fehlen.length) : "", erstellt: r.manifest.createdAt, notfall: r.notfall ?? null,
      notfallblatt: r.notfall ? notfallblattText({ notfall: r.notfall, createdAt: r.manifest.createdAt, ordner: aussen.name, appVersion: fassung }) : null,
      blattName: notfallblattName("Backup") };
    } finally { backupLaeuftMerken(null); }
  },
  /** Ein Backup dieser App, das beim letzten Mal nicht fertig wurde (Merker des Klons; nur „Privatakte_Backup_…“). Liest und löscht den Merker. */
  abgebrochen(): { ordner: string; seit: string } | null {
    const b = backupAbgebrochen(); if (!b || !b.ordner.startsWith(BACKUP_PRAEFIX)) return null;
    backupLaeuftMerken(null); return b;
  },
  /** Fragt nach dem Ordner mit der Sicherung und sagt, was dort liegt. Geschrieben wird nichts. */
  async importWaehlen() {
    const gewaehlt = await chooseExportDestination("Wo liegt das Backup? (den Speicher wählen genügt)");
    // Gewählt werden darf der Speicher, der feste Ordner `Private-Akte-Backup` oder ein Backup-Ordner selbst. Genommen wird die jüngste vollständige
    // Sicherung, egal ob einzeln („Privatakte_Backup_…“) oder automatisch (0.9.71); die übrigen stehen zur Wahl.
    importProbe = null; importFunde = await sicherungenFinden(gewaehlt); importUnfertig = importFunde.unfertig;
    if (importFunde.funde.length) return this.importNehmen(0);
    importOrdner = gewaehlt; return { ...await sicherungArt(gewaehlt), dateien: null, fehlt: false, uebergangen: 0, weitere: [] }; // nichts Vollständiges: der Klon sagt, warum
  },
  /** Die Sicherungen dieser Akte auf dem Gerät (App-Ordner, sie bleiben, wenn Android den Speicher der WebView räumt) und am gewählten Speicher, die vollste zuerst. Braucht keine Ordnerwahl. */
  async importVomGeraet() {
    const funde = (await Promise.all((await sicherungenZumHolen()).map((k) => sicherungsFund(k.ordner).catch(() => null)))).filter((f): f is SicherungsFund => !!f);
    if (!funde.length) throw new Error("Es liegt keine vollständige Sicherung da."); importProbe = null; importFunde = { funde, unfertig: 0 }; importUnfertig = 0; return this.importNehmen(0);
  },
  /** Eine der gefundenen Sicherungen (0 = die jüngste). Geschrieben wird nichts. */
  importNehmen(nr: number) {
    const f = importFunde.funde[nr]; if (!f) throw new Error("Bitte zuerst den Ordner wählen."); importOrdner = f.ordner; importProbe = null;
    const zeile = (x: SicherungsFund, i: number) => ({ nr: i, name: x.name, erstellt: x.erstellt, dateien: x.dateien, art: x.art, fehlt: x.fehlt });
    return { ...zeile(f, nr), verschluesselt: f.verschluesselt, uebergangen: importUnfertig, weitere: importFunde.funde.map(zeile).filter((x) => x.nr !== nr) };
  },
  /** Probe ohne Schreiben: jede Datei wird gelesen und mit ihrer Prüfsumme verglichen. */
  async importPruefen(zugang?: Zugang) { if (!importOrdner) throw new Error("Bitte zuerst den Ordner wählen."); importProbe = await sicherungProben(importOrdner, await browserVault(), zugang); return importProbe; },
  /** Liest die geprüfte Sicherung ein. Leere Akte: alles kommt herein. Volle Akte: zusammenführen, bei Widerspruch bleibt die Fassung hier. */
  async importieren(zugang?: Zugang, revision?: number, fortschritt?: (n: number, gesamt: number) => void) {
    if (!importOrdner) throw new Error("Bitte zuerst den Ordner wählen.");
    // Kalender (Ein Arbeitsplatz, 04.12.2026): Termine, Fristen und Erinnerungen tragen eine beim Anlegen vergebene Kennung. Gleiche
    // Kennung = derselbe Eintrag (Abgleich des Klons); unterscheidet er sich, zählt die jüngere Änderung. Alles andere bleibt wie hier.
    // 0.9.80: fehlt das Verzeichnis (leerer Speicher), gibt es hier nichts, was jünger sein könnte – genau dann muss das Einlesen gehen
    const hier = rettungLage() === "offen" ? [] : await readLocalVaultData(await browserVault()).then((d) => d.auditLog, (e) => { if (/^REGISTER_(?:FEHLT|RETTUNG)$/.test(String(e?.code))) return []; throw e; });
    const r = await sicherungEinlesen(importOrdner, await browserVault(), kalenderWahl(importProbe, geoeffnetAm(hier)), revision, zugang, fortschritt);
    // Das Gelernte liegt nur in den Einzel-Backups: aus einer automatischen Sicherung kommt es aus dem jüngsten Einzel-Backup daneben, wenn das Passwort passt
    let gelernt = await gelerntesEinlesen(importOrdner, zugang); const einzeln = gelernt.grund === "fehlt" ? importFunde.funde.find((f) => f.art === "einzeln") : undefined;
    if (einzeln) { const g = await gelerntesEinlesen(einzeln.ordner, zugang); if (!g.grund) gelernt = g; }
    return { ...r, gelernt };
  },
  /** Was hier gelernt ist (Zahlen für die Anzeige). */
  async gelernt() { try { const g = await gelerntesLesen(); return { regeln: g.regeln.length, kategorien: g.kategorien.length }; } catch { return { regeln: 0, kategorien: 0 }; } },
};
// Ordner aus dem Datei-Organizer (Klaus 17.11.: große Mengen werden dort gelesen, sortiert und angelernt, die Akte übernimmt den
// fertigen Ordner). Die Einordnung liest die Familienakte unverändert (lib/organizer-uebernahme.ts: Bereich, Art, Hinweis, Doppelte,
// Gesperrtes). Zusätzlich hier aus demselben Index: Datum und der dort gelesene Text – er wird der Textauszug der Unterlage, damit
// die Akte nicht noch einmal lesen muss. Nur Dateien direkt im Ordner. Ohne Index ist es ein einfacher Stapel ohne Einordnung.
// FA 2.28.122 (DO 0.4.44): `bestaetigt` = im Organizer fertig (Bereich von dir bestätigt, nichts „bitte prüfen“, nicht gesperrt/doppelt) – nur das geht
// in die Akte; `offen` nennt sonst den ersten fehlenden Punkt (Wortlaut des Klons). Ohne Index gilt alles als bestätigt (einfacher Stapel).
type OrdnerStueck = { name: string; groesse: number; bereich: string; neuerBereich: boolean; art: string; datum: string | null; hinweis: string; warnung: string; doppelt: boolean; text: string; zuGross: boolean; vorgang: string; /** der Nutzer hat ihn selbst vergeben */ vorgangVonDir?: boolean; bestaetigt: boolean; offen: string; titel: string; betraege: Betrag[]; betrifft: string[]; bereinigtVon?: string; sha?: string; fassungVon?: string; originalZu?: string; /** Prüfsumme aus dem Vertrag des Pro-Tresors (die Datei selbst wird erst beim Ablegen geholt) */ summe?: string };
/** FA 2.28.131 (#443): Namen aus dem Organizer → Kennungen vorhandener Personen; Quellen, deren frühere Zuordnung ersetzt werden darf. */
const personenVergleich = (records: FamilyRecordUnion[]) => records.filter((r) => r.recordType === "person" && lebt(r)).map((r) => ({ id: r.id, name: stammLesen(r).name, geburt: String((r.data as { birthDate?: string }).birthDate || "") || null }));
async function organizerPersonen(namen: string[]) {
  const { records } = await readLocalVaultData(await browserVault());
  const pers = records.filter((r) => r.recordType === "person" && lebt(r)), name = (r: (typeof pers)[number]) => stammLesen(r).name;
  // „Max Mustermann“ und „Max Peter Mustermann“ sind eine Person, wenn es nur eine davon gibt (`gleichePerson` des Kerns, FA 2.28.143); im Zweifel bleibt es offen
  const liste = personenVergleich(pers), ids = namen.flatMap((n) => { const g = gleichePerson(n, liste); return g.art === "gleich" ? [g.id] : []; });
  return { ids, quellen: ["Datei-Organizer", "große KI"], namen: Object.fromEntries(pers.map((r) => [r.id, name(r) || r.id])) };
}
const SHA256 = /^[0-9a-f]{64}$/i;
/** Ursprung bereinigter Unterlagen (Kennung → Prüfsumme des ursprünglichen Briefs): derselbe Brief wird auch dann erkannt, wenn er später anders bereinigt kommt. */
const BEREINIGT_MERKER = "pa_bereinigt_von_v1";
const bereinigtLesen = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(BEREINIGT_MERKER) || "{}") || {}; } catch { return {}; } };
function bereinigtMerken(id: string, sha: string | undefined) { if (!sha) return; const m = bereinigtLesen(); if (m[id] === sha) return; m[id] = sha; try { localStorage.setItem(BEREINIGT_MERKER, JSON.stringify(m)); } catch { /* dann über Herkunft und Text */ } }
/** Liegt der ursprüngliche Brief (oder eine andere bereinigte Kopie davon) schon in der Akte? */
async function schonUrsprung(quellen: Array<string | null | undefined>, vergeben?: ReadonlySet<string>) {
  const q = new Set(quellen.filter((x): x is string => !!x)); if (!q.size) return null; const m = bereinigtLesen();
  return (await listLocalDocuments(await browserVault())).find((d) => !d.aussortiert && !vergeben?.has(d.id) && (q.has(String((d as { checksum?: string | null }).checksum || "")) || q.has(m[d.id]))) || null;
}
/** Bearbeitete Fassung aus dem Organizer → ihr Original: dieselbe Verknüpfung wie bei Fassungen aus der Dokumentansicht. */
type Verkn = { fromType: string; fromId: string; toType: string; toId: string; relationType: string };
async function fassungVerknuepfen(id: string, originalId: string) {
  if (id === originalId) return; const h = await browserVault(), da = (await readLocalVaultData(h)).relations as Verkn[];
  if (da.some((r) => r.fromType === "document" && r.fromId === id && r.toType === "document" && r.toId === originalId && r.relationType === FASSUNG_VON)) return;
  await kurz(() => createLocalFamilyRelation(h, { fromType: "document", fromId: id, toType: "document", toId: originalId, relationType: FASSUNG_VON, source: "Datei-Organizer", notes: null }));
}
/** Trägt die Fassung denselben Titel wie ihr Original, bekommt sie die Nummer dazu („… (Fassung 2)“). */
async function fassungsTitel(titel: string, original: { id: string; titel?: string | null; originalName: string }) {
  const o = (original.titel || original.originalName).trim(), t = (titel || o).trim(); if (t !== o) return t;
  const n = ((await readLocalVaultData(await browserVault())).relations as Verkn[]).filter((r) => r.toType === "document" && r.toId === original.id && r.relationType === FASSUNG_VON).length;
  return `${t.replace(/\.pdf$/i, "")} (Fassung ${n + 2})`;
}
let organizerOrdner: { hole: (name: string) => Promise<File>; stuecke: OrdnerStueck[]; /** jede Datei kommt einzeln aus dem Pro-Tresor – nicht ohne Not alle holen */ einzeln?: boolean } | null = null;
const MIME: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", txt: "text/plain", eml: "message/rfc822" };
/** Der Organizer übergibt Dateien ohne Typ; der Tresor und das Lesen erkennen ihn dann an der Endung. */
const mitTyp = (f: File) => f.type ? f : new File([f], f.name, { type: MIME[(f.name.split(".").pop() || "").toLowerCase()] || "", lastModified: f.lastModified });
// Text aus dem Organizer (Index-`text` bzw. Text je Datei der Übergabe) und Index-`vorgang`: Lesen und Bereinigen kommen aus dem Klon der
// Familienakte (organizerText, indexMitTexten, organizerUebernahme → vorschlaege.text / fertig.vorgang) – keine eigene zweite Logik.
/** Wie oft die Akte beim Übernehmen selbst lesen musste (Texterkennung/Textebene) – für Proben: mit Organizer-Text 0. */
let organizerSelbstGelesen = 0;
type Stand = Awaited<ReturnType<typeof readLocalVaultData>>;
/** Pfade ohne Schrägstrich (∕ statt /), wie die Übernahme des Klons sie nimmt. */
const flach = (p: string) => p.replace(/[\\/]/g, "∕");
/** Name einer Akte zum Vergleichen: Groß/klein und Leerzeichen egal (wie `offenerVorgangNamens` des Klons). */
const akteKern = (t: string) => t.toLocaleLowerCase("de").replace(/\s+/g, " ").trim();
/** Klaus' Regel (24.12.2026): Kontoauszug, Girokonto, Rechnungsabschluss, Depotauszug und Gehaltsabrechnung haben nie eine Frist, auch wenn der Organizer eine nennt – außer der Nutzer hat sie selbst
 *  eingetragen (Grund „von dir korrigiert/geändert/gesetzt“; der Haken „bestätigt“ allein zählt nicht). „Girokonto“ nur, wo die Art nichts verlangt: eine Kündigung oder Mahnung zum Girokonto behält ihre Frist. */
const NIE_FRIST = /^\s*(?:konto-?auszug|rechnungs-?abschluss|depot-?auszug|(?:gehalts|lohn|entgelt|verdienst|bezüge)-?(?:abrechnung|mitteilung|nachweis))/i;
const VERLANGT = /^(?:Mahnung|Kündigung|Aufforderung|Bescheid|Vertrag|Rechnung|Termin)$/;
function nieFrist(art: string, name: string, grundArt = "") { return NIE_FRIST.test(art) || NIE_FRIST.test(name) || /^Gehaltsabrechnung erkannt/.test(grundArt) || (/girokonto/i.test(name) && !VERLANGT.test(art)); }
function fristPruefen(e: Record<string, unknown>) {
  const g = (e.gruende && typeof e.gruende === "object" ? e.gruende : {}) as Record<string, unknown>;
  if (!e.frist || /^von dir (?:korrigiert|geändert|beim Trennen|gesetzt)/.test(String(g.frist || "")) || !nieFrist(String(e.schriftstueck || ""), String(e.name || ""), String(g.schriftstueck || ""))) return;
  delete e.frist; const si = e.sicherheit as Record<string, unknown> | undefined; if (si && typeof si === "object") delete si.frist;
}
function flacherIndex(indexText: string): string | null {
  const text = indexText.length <= ORGANIZER_INDEX_MAX ? indexText : null; if (!text) return text;
  try {
    const j = JSON.parse(text) as { dateien?: Array<Record<string, unknown>> }; if (!Array.isArray(j.dateien)) return text;
    for (const e of j.dateien) if (e && typeof e === "object") { if (typeof e.pfad === "string") e.pfad = flach(e.pfad); if (typeof e.doppeltVon === "string") e.doppeltVon = flach(e.doppeltVon); fristPruefen(e); }
    return JSON.stringify(j);
  } catch { return text; /* unlesbar: die Übernahme sagt es */ }
}
function organizerStapel(ordner: string, indexText: string | null, liste: Array<{ name: string; size: number }>, hole: (name: string) => Promise<File>) {
  const u = indexText ? organizerUebernahme(indexText, liste, [...FAMILY_CATEGORIES]) : null;
  const roh = new Map<string, { datum?: unknown; text?: unknown; bereinigtVon?: unknown; sha256?: unknown; fassungVon?: unknown; sicherheit?: { vorgang?: unknown } }>(), sha = (x: unknown) => SHA256.test(String(x || "")) ? String(x).toLowerCase() : "";
  if (u?.ok && indexText) for (const e of (JSON.parse(indexText) as { dateien: Array<{ pfad?: unknown; groesse?: unknown; datum?: unknown; text?: unknown }> }).dateien)
    if (e && typeof e.pfad === "string" && typeof e.groesse === "number") roh.set(organizerSchluessel({ name: e.pfad, size: e.groesse }), e);
  const fest = new Set(FAMILY_CATEGORIES.map((b) => b.toLocaleLowerCase("de")));
  const stuecke = liste.sort((a, b) => a.name.localeCompare(b.name, "de")).map((f): OrdnerStueck => {
    // Runde 2.28.124 (FA #419): Titel und Briefdatum wie die Übernahme des Klons – nie der Übergabetag als Datum oder im Titel (briefDatum),
    // außer im Organizer selbst bestätigt. Ohne Index wie bisher das Datum, das mitkam. Gegenprobe-Schalter `__titelDatumAlt` (im Klon).
    const k = organizerSchluessel(f), v = u?.vorschlaege.get(k), r = roh.get(k), heute = new Date().toISOString().slice(0, 10);
    const d = u?.ok && r ? briefDatum(r as Record<string, unknown>, heute) || null : typeof r?.datum === "string" && /^\d{4}-\d{2}-\d{2}/.test(r.datum) ? r.datum.slice(0, 10) : null;
    const bereich = v?.vorschlag.lebensbereich || "";
    return { name: f.name, groesse: f.size, bereich, neuerBereich: !!bereich && !fest.has(bereich.toLocaleLowerCase("de")), art: v?.vorschlag.dokumentart || "", datum: d,
      // Text: wie die Übernahme des Klons ihn liest; trägt die Datei keine Einordnung (dann kein Vorschlag), derselbe Text über organizerText des Klons
      hinweis: v?.vorschlag.hinweis || "", warnung: v?.hinweis || "", doppelt: !!u?.doppelt.has(k), text: v?.text || organizerText(r?.text),
      zuGross: f.size > LIMITS.documentBytes, vorgang: v?.fertig?.vorgang || "", ...((r as { vorgangVon?: string } | undefined)?.vorgangVon === "du" || (r?.sicherheit?.vorgang === "von dir" && (r as { vorgangVon?: string }).vorgangVon !== "ki") ? { vorgangVonDir: true } : {}),
      bestaetigt: !u?.ok || !!v?.fertig, offen: u?.ok && !v?.fertig ? v?.offen || "Im Organizer noch nicht eingeordnet" : "", titel: v?.fertig?.titel || "", betraege: betraegeLesen((v?.fertig as { betraege?: unknown } | undefined)?.betraege), betrifft: (v?.fertig?.betrifft || []).map(String), ...(v?.fertig?.herkunft ? { herkunft: v.fertig.herkunft } : {}),
      // 0.9.60 (HS5): der Organizer gibt eine bereinigte Kopie weiter – `bereinigtVon` ist die Prüfsumme des ursprünglichen Briefs
      ...(sha(r?.bereinigtVon) ? { bereinigtVon: sha(r?.bereinigtVon) } : {}), ...(sha(r?.sha256) ? { sha: sha(r?.sha256) } : {}),
      // 0.9.64 (Datei-Organizer 0.4.54): bearbeitete Fassung – `fassungVon` ist die Prüfsumme des unveränderten Originals
      ...(sha(r?.fassungVon) && !(globalThis as { __fassungVonAlt?: boolean }).__fassungVonAlt ? { fassungVon: sha(r?.fassungVon) } : {}) };
  });
  // Das Original einer bestätigten Fassung geht mit, auch wenn es selbst nicht bestätigt ist (HS5 22.12.2026); was ihm fehlt, steht an der Fassung.
  for (const f of stuecke) if (f.fassungVon && f.bestaetigt) for (const o of stuecke) if (o !== f && !o.fassungVon && [o.sha, o.bereinigtVon].includes(f.fassungVon)) {
    o.originalZu = f.name; if (o.bestaetigt) continue;
    Object.assign(o, { bestaetigt: true, offen: "", bereich: o.bereich || f.bereich, neuerBereich: o.bereich ? o.neuerBereich : f.neuerBereich, art: o.art || f.art, datum: o.datum || f.datum, titel: o.titel || f.titel, vorgang: o.vorgang || f.vorgang, betrifft: o.betrifft.length ? o.betrifft : f.betrifft });
  }
  organizerOrdner = { hole, stuecke };
  return { ordner, index: !!u?.ok, grund: indexText ? u?.grund || "" : "", stuecke: stuecke.map(({ text, ...s }) => ({ ...s, text: text.length > 0 })) };
}
// „Ähnlich wie … in der Akte“ (0.9.26, Verteilung 03.12. Punkt 12/12a): eine PDF trägt im Trailer eine Herkunftskennung, die beim
// Neuspeichern bleibt (`pdfKennung`, byte-gleich aus dem Klon des Datei-Organizers). Gleiche Herkunft bei anderer Prüfsumme = eine andere
// Fassung derselben Datei. Ohne Kennung zählt: gleiches Datum der Unterlage und gleicher Titel (Dateiname ohne Endung, Groß/klein, Zeichen).
// Gleiche Prüfsumme ist kein „ähnlich“, sondern „schon da“ (wie bisher). Die Kennung je Unterlage wird gemerkt (nur Kennung, kein Inhalt).
const KENNUNG_MERKER = "pa_pdfkennung_v1";
let kennungen: Record<string, string> | null = null;
const kennungenLesen = () => { if (!kennungen) { try { kennungen = JSON.parse(localStorage.getItem(KENNUNG_MERKER) || "{}") || {}; } catch { kennungen = {}; } } return kennungen!; };
const kennungenSchreiben = () => { try { localStorage.setItem(KENNUNG_MERKER, JSON.stringify(kennungen || {})); } catch { /* nur ein Vorrat */ } };
async function kennungVonDatei(datei: Blob): Promise<string> { try { if (datei.size < 8) return ""; return pdfKennung(new Uint8Array(await datei.arrayBuffer()))?.herkunft || ""; } catch { return ""; } }
const titelKern = (name: string) => name.replace(/\.[a-z0-9]{1,5}$/i, "").toLocaleLowerCase("de").replace(/[^a-z0-9äöüß]+/g, "");
/** Titel nach dem Schema („Rechnung · Probewerk · 05.03.2024“) tragen zwei Rechnungen desselben Tages zu Recht gleich – verglichen wird dann der Dateiname (0.9.67). */
const vergleichsName = (d: { titel?: string | null; originalName: string }) => d.titel && !/\s·\s/.test(d.titel) ? d.titel : d.originalName;
type AktenDok = { id: string; originalName: string; titel?: string | null; checksum?: string | null; documentDate?: string | null; category?: string; sizeBytes: number };
/** Kennungen aller Unterlagen der Akte (gemerkt; nur PDFs werden gelesen). */
async function aktenKennungen(liste: AktenDok[]) {
  const k = kennungenLesen(), h = await browserVault(); let neu = false;
  for (const d of liste) { if (d.id in k) continue; k[d.id] = /\.pdf$/i.test(d.originalName) ? await kennungVonDatei(await readLocalDocumentFile(h, d.id).catch(() => new Blob())) : ""; neu = true; }
  if (neu) kennungenSchreiben(); return k;
}
type Aehnlich = { id: string; titel: string; grund: "kennung" | "titel" };
function aehnlichIn(liste: AktenDok[], k: Record<string, string>, wer: { id?: string; name: string; checksum: string | null; kennung: string; datum: string | null }): Aehnlich | null {
  for (const d of liste) {
    if (d.id === wer.id || (wer.checksum && d.checksum === wer.checksum)) continue;
    if (wer.kennung && k[d.id] === wer.kennung) return { id: d.id, titel: d.titel || d.originalName, grund: "kennung" };
  }
  const t = titelKern(wer.name); if (!wer.datum || t.length < 4) return null;
  for (const d of liste) {
    if (d.id === wer.id || (wer.checksum && d.checksum === wer.checksum)) continue;
    if (String(d.documentDate || "").slice(0, 10) === wer.datum.slice(0, 10) && titelKern(vergleichsName(d)) === t) return { id: d.id, titel: d.titel || d.originalName, grund: "titel" };
  }
  return null;
}
const aehnlich = {
  /** Für die Dateien im Fenster „Ordner in die Akte legen“: Name → ähnliche Unterlage in der Akte. */
  async ordner(): Promise<Record<string, Aehnlich>> {
    if (!organizerOrdner) return {};
    const liste = (await listLocalDocuments(await browserVault())).filter((d) => !d.aussortiert) as AktenDok[], k = await aktenKennungen(liste), aus: Record<string, Aehnlich> = {};
    for (const s of organizerOrdner.stuecke) {
      if (s.doppelt || s.zuGross || (s.bereinigtVon && await schonUrsprung([s.bereinigtVon]))) continue;
      // Aus dem Pro-Tresor (0.9.68): die Prüfsumme steht im Vertrag; nur für den Hinweis „ähnlich wie …“ holt die Akte bei vielen Dateien nicht jede – dann zählen Name und Datum
      const viele = !!organizerOrdner.einzeln && organizerOrdner.stuecke.length > 30;
      try { const f = viele ? null : await organizerOrdner.hole(s.name), sum = f ? await fileChecksum(f).catch(() => null) : s.summe || null;
        if (sum && liste.some((d) => d.checksum === sum)) continue; // schon da – das sagt die Übernahme
        const a = aehnlichIn(liste, k, { name: s.name.split("∕").pop() || s.name, checksum: sum, kennung: f && /\.pdf$/i.test(s.name) ? await kennungVonDatei(f) : "", datum: s.datum });
        if (a) aus[s.name] = a; } catch { /* diese Datei bleibt ohne Hinweis */ }
    }
    return aus;
  },
  /** Für Unterlagen in der Akte (Eingang): Kennung → ähnliche andere Unterlage. */
  async akte(ids: string[]): Promise<Record<string, Aehnlich>> {
    const liste = (await listLocalDocuments(await browserVault())).filter((d) => !d.aussortiert) as AktenDok[], k = await aktenKennungen(liste), aus: Record<string, Aehnlich> = {};
    for (const id of ids) { const d = liste.find((x) => x.id === id); if (!d) continue;
      const a = aehnlichIn(liste, k, { id: d.id, name: vergleichsName(d), checksum: d.checksum || null, kennung: k[d.id] || "", datum: d.documentDate || null }); if (a) aus[id] = a; }
    return aus;
  },
  /** Nur für Proben: Kennung einer Datei. */
  kennung: (f: Blob) => kennungVonDatei(f),
};
const organizer = {
  async waehlen() {
    const handle = await chooseExportDestination("Welcher Ordner soll in die Akte?");
    const dateien: File[] = []; let indexText: string | null = null;
    for await (const e of (handle as unknown as { values: () => AsyncIterable<{ kind: string; name: string; getFile: () => Promise<File> }> }).values()) {
      if (e.kind !== "file" || e.name.startsWith(".")) continue;
      const f = await e.getFile();
      if (e.name === ORGANIZER_INDEX) { if (f.size <= ORGANIZER_INDEX_MAX) indexText = await f.text(); } else dateien.push(f);
    }
    return organizerStapel(handle.name, indexText, dateien.map((f) => ({ name: f.name, size: f.size })), async (name) => (await handle.getFileHandle(name)).getFile());
  },
  /** Direkte Übergabe aus dem Datei-Organizer im Rahmen (0.5.0): Index als Text und die Originale als Dateien, ohne Ordnerwahl.
   *  `pfad` ist der Name im Index (auch aus Unterordnern oder Anhang einer Mail); abgelegt wird unter dem Dateinamen. */
  ausStapel(ordner: string, indexText: string, dateien: Array<{ pfad: string; datei: File; text?: string }>) {
    // Die Übernahme des Klons nimmt nur Dateien direkt im Ordner (Pfad ohne Schrägstrich). Bei der direkten Übergabe liegen die
    // Dateien aber vor – der Pfad wird darum für Index und Liste gleich „flach“ geschrieben (∕ statt /), dann greift die Einordnung
    // auch für Unterordner (0.5.1; in 0.5.0 kamen sie ohne Bereich an). Angezeigt wird wieder der echte Pfad.
    let text = flacherIndex(indexText);
    const nach = new Map(dateien.filter((x) => x && typeof x.pfad === "string" && x.datei instanceof File).map((x) => [flach(x.pfad), mitTyp(x.datei)]));
    // 0.4.44 (FA 122): der Organizer schickt je Datei seinen gelesenen Text mit (DO_RAHMEN.uebergeben, auch ohne Haken „Erkannten Text
    // mitgeben“ im Index) – indexMitTexten des Klons legt ihn in den Index, wo der keinen trägt (Index-`text` geht vor); die Akte liest nicht neu.
    // Schlüssel: der flache Pfad klein (indexMitTexten nimmt den Namen hinter dem letzten / oder \ – im flachen Pfad ist das der ganze Pfad).
    const texte = new Map<string, string>();
    for (const x of dateien) if (x && typeof x.pfad === "string" && typeof x.text === "string" && x.text.trim()) texte.set(flach(x.pfad).toLocaleLowerCase("de"), x.text);
    if (text && texte.size) text = indexMitTexten(text, texte);
    return organizerStapel(ordner, text, [...nach].map(([pfad, f]) => ({ name: pfad, size: f.size })), async (name) => { const f = nach.get(name); if (!f) throw new Error("Datei fehlt in der Übergabe."); return f; });
  },
  /** Übergabe aus dem Pro-Tresor (0.9.68; 557 Dateien am Tablet, 24.12.2026): Name, Größe und Prüfsumme kommen aus dem Vertrag, die Datei selbst erst, wenn sie abgelegt wird – nie alle zugleich im Speicher. */
  ausTresor(ordner: string, indexText: string, liste: Array<{ pfad: string; groesse: number; sha256: string }>, hole: (pfad: string) => Promise<File>) {
    const nach = new Map(liste.map((x) => [flach(x.pfad), x])), r = organizerStapel(ordner, flacherIndex(indexText), [...nach].map(([name, x]) => ({ name, size: x.groesse })), async (name) => { const x = nach.get(name); if (!x) throw new Error("Datei fehlt in der Übergabe."); return mitTyp(await hole(x.pfad)); });
    organizerOrdner!.einzeln = true; for (const s of organizerOrdner!.stuecke) s.summe = nach.get(s.name)?.sha256 || ""; return r;
  },
  /** Reihenfolge beim Ablegen: Originale vor ihren bearbeiteten Fassungen (auch über mehrere Häppchen). */
  reihe(auswahl: Array<{ name: string; bereich: string }>) { const f = (n: string) => Number(!!organizerOrdner?.stuecke.find((x) => x.name === n)?.fassungVon); return [...auswahl].sort((a, b) => f(a.name) - f(b.name)); },
  /** Namen der offenen Akten (0.9.69), verglichen wie `offenerVorgangNamens` des Klons. */
  async offeneAkten(): Promise<Set<string>> { const { records } = await readLocalVaultData(await browserVault());
    return new Set(records.filter((r) => r.recordType === "case").map((r) => String((r.data as { title?: string }).title || "")).filter((t) => offenerVorgangNamens(records, t)).map(akteKern)); },
  /** Welche Akten entstünden neu (0.9.69, Gerätetest 24.12.2026: der Organizer nennt bei fast jedem Brief dessen Überschrift als `vorgang` – aus 557 Briefen wären rund 150 Akten geworden)?
   *  Nur wenn der Nutzer den Namen selbst vergeben hat (Index `sicherheit.vorgang` = „von dir“, ab Organizer 0.4.61) oder mindestens zwei Briefe der Übergabe ihn tragen und der jüngste höchstens zwölf Monate alt ist. Alle übrigen Namen stehen in der Notiz (`nurNotiz`), dort findet sie die Suche. */
  aktenPlan(namen: string[], offen: ReadonlySet<string>): { neu: Array<{ name: string; n: number; juengster: string }>; nurNotiz: number } {
    const dran = new Set(namen), je = new Map<string, { name: string; n: number; juengster: string; vonDir?: boolean }>();
    for (const s of organizerOrdner?.stuecke || []) { if (!s.vorgang || !s.bestaetigt || s.originalZu || !dran.has(s.name)) continue; const k = akteKern(s.vorgang); if (offen.has(k)) continue;
      const x = je.get(k) || { name: s.vorgang.replace(/\s+/g, " ").trim(), n: 0, juengster: "" }; x.n++; if (s.vorgangVonDir) x.vonDir = true; if ((s.datum || "") > x.juengster) x.juengster = s.datum || ""; je.set(k, x); }
    const g = new Date(); g.setFullYear(g.getFullYear() - 1); const grenze = g.toISOString().slice(0, 10), alle = [...je.values()], neu = alle.filter((x) => (globalThis as { __akteJeNameAlt?: boolean }).__akteJeNameAlt || x.vonDir || (x.n >= 2 && x.juengster >= grenze));
    return { neu: neu.sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "de")), nurNotiz: alle.length - neu.length };
  },
  /** Nur für Proben: wie oft die Akte beim Übernehmen selbst gelesen hat (mit Text aus dem Organizer: 0). */
  selbstGelesen: () => organizerSelbstGelesen,
  /** Legt die genannten Dateien ab (Bereich je Datei wie übergeben). Fehlt der Text aus dem Organizer, liest die Akte selbst. `lauf` hält über mehrere Häppchen derselben Übergabe fest,
   *  welche Unterlagen schon vergeben sind; `nicht` nennt die Dateien, die nicht in der Akte liegen. */
  async uebernehmen(auswahl: Array<{ name: string; bereich: string }>, fortschritt?: (fertig: number, gesamt: number, name: string) => void, lauf: { zugeordnet: Set<string>; /** Namen, für die eine Akte entstehen darf; fehlt es, gilt `aktenPlan` für diese Auswahl */ neueAkten?: string[];
    /** 0.9.70: die Quelle dieses Laufs – ein anderer Ordner, der mittendrin gewählt wird, ersetzt sie nicht */ quelle?: typeof organizerOrdner; /** 0.9.70: anhalten nach dem laufenden Brief; der Rest steht in `nicht` (und in `offen`), ohne Fehler */ halt?: boolean; /** 0.9.70: gleich nach jedem Brief – liegt er in der Akte? */ je?: (name: string, da: boolean) => void } = { zugeordnet: new Set() }) {
    const quelle = (lauf.quelle ||= organizerOrdner);
    if (!quelle) throw new Error("Bitte zuerst den Ordner wählen.");
    const aus = { schon: [] as Array<{ datei: string; name: string; titel: string; id: string; gleich: boolean }>, offen: [] as string[],  abgelegt: 0, schonDa: 0, aktualisiert: 0, fehler: [] as string[], nicht: [] as string[], ids: [] as string[], akten: [] as string[], aktenNeu: 0 };
    const zugeordnet = lauf.zugeordnet;
    // 0.4.44 (FA 122, Vorbild FA #391): Index-`vorgang` → offene Akte gleichen Namens (Groß/klein und Leerzeichen egal; archivierte und
    // erledigte zählen nicht; bei zweien die älteste), sonst EINE neue – je Name nur einmal, auch über viele Dateien.
    const neueAkten = new Set((lauf.neueAkten || this.aktenPlan(auswahl.map((w) => w.name), new Set()).neu.map((x) => x.name)).map(akteKern));
    const zuAkte = new Map<string, string[]>(), akteFuer = new Map<string, string>();
    const merkeAkte = (vorgang: string, id: string) => { if (!vorgang) return; const k = akteKern(vorgang); const l = zuAkte.get(k) || []; l.push(id); zuAkte.set(k, l); if (!akteFuer.has(k)) akteFuer.set(k, vorgang); };
    // Schon in der Akte (Klaus 18.11., Bilder vom Tablet: nach der fehlerhaften Übergabe vom Vormittag blieb alles unter „Familie &
    // persönliche Dokumente“, weil die zweite Übergabe die vorhandenen Dateien nur übersprang): der Organizer ist die Stelle, an der sortiert
    // wird – seine Einordnung (Bereich, Datum, Art, Pfad, Absender, Person) geht auch an die vorhandene Unterlage. Gefunden wird sie über
    // die Prüfsumme der Datei; geschrieben wird einmal am Ende über den Weg des Abgleichs (mit Stand-Prüfung).
    const nachtragen = new Map<string, { bereich: string; datum: string | null; notiz: string; betraege?: Betrag[] }>();
    let vorhanden: Array<{ id: string; checksum?: string | null; original?: { checksum?: string | null } | null; bereinigtVon?: string | null; originalName: string; sizeBytes: number }> | null = null;
    // Originale vor ihren Fassungen: die Fassung wird mit dem Original verknüpft
    const stueck = (name: string) => quelle.stuecke.find((x) => x.name === name), reihe = [...auswahl].sort((a, b) => Number(!!stueck(a.name)?.fassungVon) - Number(!!stueck(b.name)?.fassungVon));
    // `schon`: Briefe, die schon in der Akte lagen, mit dem Titel der vorhandenen Unterlage (`gleich` = Byte für Byte dieselbe Datei) – die Schlussmeldung nennt sie
    const schonMerken = (s: OrdnerStueck, d: { id: string; titel?: string | null; originalName: string }, gleich: boolean) => aus.schon.push({ datei: s.name, name: s.titel || s.name.replace(/∕/g, "/"), titel: d.titel || d.originalName, id: d.id, gleich });
    let vorher = ""; const fertigMelden = () => { if (vorher) lauf.je?.(vorher, !aus.nicht.includes(vorher)); vorher = ""; };
    for (const [i, w] of reihe.entries()) {
      fertigMelden(); if (lauf.halt) { aus.nicht.push(w.name); aus.offen.push(w.name); continue; }
      vorher = w.name; fortschritt?.(i, auswahl.length, w.name);
      const s = quelle.stuecke.find((x) => x.name === w.name); if (!s) { aus.nicht.push(w.name); continue; }
      // 3c (FA 122): nur im Organizer Bestätigtes geht in die Akte – auch wenn ein Aufruf es trotzdem nennt.
      if (!s.bestaetigt) { aus.nicht.push(s.name); aus.fehler.push(`${s.name.replace(/∕/g, "/")}: ${s.offen}`); continue; }
      try {
        const roh = await quelle.hole(s.name), datei = await eigenesReinigen(roh);
        // Ursprung für die Doppel-Erkennung: vom Organizer genannt, sonst die Prüfsumme vor dem eigenen Bereinigen
        const ursprung = s.bereinigtVon || (datei !== roh ? await fileChecksum(roh).catch(() => null) || undefined : undefined);
        let text = s.text; if (!text && (istBild(datei) || istPdf(datei))) { organizerSelbstGelesen++; try { text = (await textLesen(datei)).text; } catch { text = ""; } }
        const notiz = `Aus dem Datei-Organizer – ${[s.art ? `Art: ${s.art}` : "", `Pfad: ${s.name.replace(/∕/g, "/")}`, s.hinweis].filter(Boolean).join(" · ")}`.slice(0, 1000);
        try {
          // Runde 2.28.125 (wie FA #423): dieselbe Datei noch einmal aus dem Organizer → das vorhandene Dokument wird aktualisiert (Prüfsumme,
          // sonst Name + Größe); von Hand Geändertes (Titel, Bereich, Datum) bleibt. Baustein des Klons; Gegenprobe `__organizerAktualisierenAlt`.
          // FA 2.28.131 (#443): die Person(en), die der Organizer jetzt nennt – nur vorhandene Personen gleichen Namens; von Hand Zugeordnetes bleibt
          const pers = await organizerPersonen(s.betrifft);
          // FA 2.28.132 (#448): derselbe Brief auch mit anderen Bytes (neu getrennt) – Herkunft (Quelldatei + Seiten), sonst Brief desselben Stapels
          // mit sehr ähnlichem Text; jede vorhandene Unterlage höchstens einmal je Übergabe (`zugeordnet`). Erkennung ganz im Klon (organizerGegenstueck).
          // Liegt der ursprüngliche Brief schon da, erkennt ihn der Klon an dessen eigener Datei (gleiche Prüfsumme); die Ablage bleibt, wie sie ist.
          // Eine bearbeitete Fassung (0.9.64) ist nie das Original: Herkunft und ähnlicher Text zählen dann nicht, sonst ersetzten seine Angaben die des Originals und die Fassung ginge verloren
          const original = s.fassungVon ? await schonUrsprung([s.fassungVon]) : null, vergeben = original ? new Set([...zugeordnet, original.id]) : zugeordnet;
          const vorher = await schonUrsprung([ursprung], vergeben), abgleich = vorher ? await readLocalDocumentFile(await browserVault(), vorher.id) : datei;
          const wieder = s.fassungVon ? { vergeben } : { herkunft: s.herkunft, text: text || "", vergeben };
          // 0.9.72: Art, Absender und Person, die von Hand gesetzt sind, gehen mit in die neue Notiz; der Klon schützt nur Titel, Bereich, Datum und Beträge
          const angaben = { titel: s.titel || null, category: w.bereich || "Sonstiges", documentDate: s.datum, notes: notiz, betraege: s.betraege }, gegen = await dokumentAusOrganizerAktualisieren(await browserVault(), abgleich, angaben, undefined, { ...wieder, nurFinden: true });
          const hand = gegen ? handFelder(((await akteFuerAbgleich(await browserVault())).akte as unknown as { auditLog?: never[] }).auditLog || []).get(gegen.document.id) : undefined;
          const da = await dokumentAusOrganizerAktualisieren(await browserVault(), abgleich, hand ? { ...angaben, notes: handBehalten(notiz, gegen!.document.notes, hand)! } : angaben, // von Hand Berichtigtes bleibt (Klon, ab 0.9.71 auch die Beträge)
            (globalThis as { __organizerPersonPaAlt?: boolean }).__organizerPersonPaAlt || hand?.has("person") ? undefined : pers, wieder);
          if (da) { bereinigtMerken(da.document.id, ursprung); if (original) await fassungVerknuepfen(da.document.id, original.id); zugeordnet.add(da.document.id); aus.aktualisiert += da.aenderungen.length ? 1 : 0; aus.schonDa++; schonMerken(s, da.document, da.wie === "pruefsumme"); aus.ids.push(da.document.id); merkeAkte(s.vorgang, da.document.id); continue; }
          const titel = original ? await fassungsTitel(s.titel, original) : s.titel;
          const neu = await saveLocalDocument(await browserVault(), datei, { category: w.bereich || "Sonstiges", documentDate: s.datum, notes: notiz, titel: titel || null, textAuszug: text || null, betraege: s.betraege, andereDatei: true, ...(s.herkunft ? { organizerHerkunft: s.herkunft } : {}) }); // andereDatei (FA 2.28.142): gleicher Name und gleiche Größe ist kein Beweis, nur gleicher Inhalt
          bereinigtMerken(neu.id, ursprung); if (original) await fassungVerknuepfen(neu.id, original.id); zugeordnet.add(neu.id); aus.abgelegt++; aus.ids.push(neu.id); merkeAkte(s.vorgang, neu.id); // vergeben: ein ähnlicher Brief derselben Übergabe ersetzt sie nicht
        } catch (e) {
          const m = e instanceof Error ? e.message : String(e); if (!/Dublette|schon abgelegt/.test(m)) throw e;
          vorhanden ||= (await listLocalDocuments(await browserVault())).filter((d) => !d.aussortiert);
          const summe = await fileChecksum(datei).catch(() => null);
          const da = vorhanden.find((d) => summe && [d.checksum, d.original?.checksum, d.bereinigtVon].includes(summe)) || vorhanden.find((d) => !d.checksum && d.originalName === datei.name && d.sizeBytes === datei.size);
          const da2 = da ? null : await schonUrsprung([summe || undefined, ursprung]); if (!da && !da2) throw e; // nicht nachweisbar da: bleibt im Organizer bzw. im Tresor
          aus.schonDa++;
          { const d = da || da2!, voll = (await listLocalDocuments(await browserVault())).find((x) => x.id === d.id); schonMerken(s, voll || { id: d.id, originalName: "" }, true); }
          if (da) { if (!zugeordnet.has(da.id)) /* zweites Exemplar in derselben Übergabe: die Angaben des ersten bleiben (0.9.70) */ nachtragen.set(da.id, { bereich: w.bereich || "Sonstiges", datum: s.datum, notiz, betraege: s.betraege }); aus.ids.push(da.id); merkeAkte(s.vorgang, da.id); }
        }
      } catch (e) { aus.nicht.push(s.name); aus.fehler.push(`${s.name}: ${e instanceof Error ? e.message : String(e)}`); }
    }
    fertigMelden();
    if (nachtragen.size) {
      const h = await browserVault(), schonDa = aus.aktualisiert; await registerErneut(async () => { aus.aktualisiert = schonDa; const { akte, revision } = await akteFuerAbgleich(h), am = new Date().toISOString(), log = (akte as unknown as { auditLog?: Array<{ action: string; recordId?: string | null }> }).auditLog || [];
      for (const d of (akte as unknown as { documents: Array<{ id: string; category: string; documentDate: string | null; notes: string | null; betraege?: unknown; updatedAt?: string }> }).documents) {
        const n = nachtragen.get(d.id); if (!n) continue; const hand = (was: string) => log.some((e) => e.recordId === d.id && e.action === was), vorher = { ...d };
        const alt = String(d.notes || "").replace(/(^|\n)Aus dem Datei-Organizer – [^\n]*/g, "").trim(), handFeld = handFelder(log).get(d.id);
        if (!hand("Bereich geändert")) d.category = n.bereich; if (n.datum && !hand("Datum geändert")) d.documentDate = n.datum; d.notes = handBehalten([n.notiz, alt].filter(Boolean).join("\n"), vorher.notes, handFeld); // 0.9.72: auch Art, Person und Absender von Hand
        if (betraegeVonHand(vorher, log, n.betraege)) d.notes = notizBetraegeAus(d.notes, vorher); else if (n.betraege?.length) d.betraege = n.betraege; d.updatedAt = am; aus.aktualisiert++;
      }
      await akteNachAbgleichSchreiben(h, akte, revision, "Einordnung aus dem Datei-Organizer", `${aus.aktualisiert} vorhandene Unterlagen nach der Übergabe neu eingeordnet (Bereich, Datum, Angaben).`); });
    }
    if (zuAkte.size) {
      // offene Akte gleichen Namens: offenerVorgangNamens des Klons (Groß/klein, Leerzeichen egal; archiviert/erledigt/gelöscht zählen nicht; die älteste)
      const h = await browserVault(), { records } = await readLocalVaultData(h);
      for (const [k, ids] of zuAkte) {
        const name = akteFuer.get(k)!;
        try {
          let aid = offenerVorgangNamens(records, name)?.id;
          if (!aid) { if (!neueAkten.has(k)) continue; /* Name bleibt in der Notiz */ aid = await akten.akteAnlegen(name, null); aus.aktenNeu++; }
          for (const id of ids) await confirmLocalContextLink(h, { sourceType: "document", sourceId: id, caseId: aid, reason: "Datei-Organizer" });
          aus.akten.push(name);
        } catch (e) { aus.fehler.push(`Mappe „${name}“: ${e instanceof Error ? e.message : String(e)}`); }
      }
    }
    fortschritt?.(auswahl.length, auswahl.length, "");
    return aus;
  },
  /** Runde 2.28.125 (Spiegelbild zu FA #423): Organizer-Ziel „Familienakte“ über den gemeinsamen Pro-Tresor. Nur im Organizer Bestätigtes
   *  (dieselbe Regel 3c wie beim Ablegen hier) geht Datei für Datei ins Fach eingang-familienakte, zuletzt der Index mit genau diesen Dateien
   *  (gleicher Bezug, Bausteine `organizer-ziel` des Klons). Nichts kommt in den Eingang der Privaten Akte. `senden` legt eine Datei in den Tresor. */
  // 0.9.57 (HS5 21.12.2026): dasselbe für das dritte Ziel „Private Brain Pro“ (Fach eingang-private-brain) – `ziel` ändert nur den Wortlaut.
  async anFamilienakte(uebergabe: string, indexText: string, dateien: Array<{ pfad: string; datei: File; text?: string }>,
    senden: (datei: File, dokumentId: string, bezug: string) => Promise<void>, stand?: (k: number, n: number) => void, ziel: "familienakte" | "private-brain" = "familienakte") {
    const an = ziel === "private-brain" ? "an Private Brain Pro" : "an die Familienakte", holt = ziel === "private-brain" ? "es holt" : "sie holt";
    const vorher = organizerOrdner;
    const st = this.ausStapel(ziel === "private-brain" ? "Private Brain Pro" : "Familienakte", indexText, dateien), ordnerJetzt = organizerOrdner!;
    organizerOrdner = vorher; // die Auswahl der Akte bleibt, wie sie war
    // 0.9.68: bis die Sortierung im Fach liegt, behält das Ziel seinen Bezug. Bricht die Übergabe ab, erkennt der Tresor beim nächsten Mal dieselben Dateien wieder, und die Sortierung passt zu allen.
    const merker = `pa_organizer_bezug_v1:${ziel}`; let bezug = ""; try { bezug = localStorage.getItem(merker) || ""; } catch { /* dann neu */ } if (!/^organizer-/.test(bezug)) bezug = bezugFuer(uebergabe);
    try { localStorage.setItem(merker, bezug); } catch { /* gilt nur jetzt */ }
    const je: Array<{ pfad: string; name: string; stand: "abgelegt" | "unbestaetigt" | "fehler"; text: string }> = [];
    const zuSenden = ordnerJetzt.stuecke.filter((x) => x.bestaetigt && !x.zuGross && !x.doppelt);
    for (const x of ordnerJetzt.stuecke) if (!zuSenden.includes(x)) je.push({ pfad: x.name.replace(/∕/g, "/"), name: x.name.split("∕").pop() || x.name, stand: x.bestaetigt ? "fehler" : "unbestaetigt", text: x.bestaetigt ? (x.zuGross ? "Zu groß für die Übergabe." : "Liegt doppelt im Organizer.") : x.offen });
    const gesendet: string[] = [], eintraege: Array<Record<string, unknown>> = [];
    for (const [i, x] of zuSenden.entries()) {
      stand?.(i, zuSenden.length);
      const pfad = x.name.replace(/∕/g, "/"), name = pfad.split("/").pop() || pfad;
      try {
        const datei = await ordnerJetzt.hole(x.name); if (!datei.size) throw new Error(`Eine leere Datei geht nicht ${an}.`);
        const hex = [...new Uint8Array(await crypto.subtle.digest("SHA-256", await datei.arrayBuffer()))].map((b) => b.toString(16).padStart(2, "0")).join("");
        await senden(datei, dokumentIdFuer(hex), bezug); gesendet.push(pfad);
        const e = st.index ? eintragFuer(indexText, { pfad, name: datei.name, groesse: datei.size, sha256: hex }) : null; if (e) eintraege.push({ ...e, pfad: datei.name }); // flach wie der Name im Fach: Pfade mit Ordner liest die Gegenseite nicht
        je.push({ pfad, name, stand: "abgelegt", text: `${an[0].toUpperCase()}${an.slice(1)} übergeben (Pro-Tresor) – ${holt} die Datei beim nächsten Öffnen ab.` });
      } catch (e) { je.push({ pfad, name, stand: "fehler", text: e instanceof Error ? e.message : String(e) }); }
    }
    // Die Sortierung zuletzt. Ging sie nicht mit, gilt keine Datei als übergeben: sie bleiben im Organizer, der nächste Versuch reicht sie nach.
    let ohneSortierung = false;
    if (eintraege.length) {
      let index = indexFuer(indexText, eintraege)!;
      if (new Blob([index]).size > 19 * 1024 * 1024) index = indexFuer(indexText, eintraege.map(({ text: _t, volltext: _v, ...rest }) => rest))!; // höchstens 20 MiB je Übergabe
      try { await senden(new File([index], INDEX_NAME, { type: "application/json" }), INDEX_DOKUMENT(uebergabe), bezug); try { localStorage.removeItem(merker); } catch { /* nächste Übergabe mit demselben Bezug */ } }
      catch { ohneSortierung = true; for (const j of je) if (j.stand === "abgelegt") Object.assign(j, { stand: "fehler", text: "Die Sortierung ging nicht mit – bitte noch einmal übergeben." }); }
    }
    stand?.(zuSenden.length, zuSenden.length);
    const unbestaetigt = je.filter((j) => j.stand === "unbestaetigt").length, fehler = je.filter((j) => j.stand === "fehler").length;
    const teile = [`${gesendet.length === zuSenden.length && gesendet.length && !ohneSortierung ? "✓ " : ""}${ohneSortierung ? 0 : gesendet.length} von ${zuSenden.length} ${an} übergeben (Pro-Tresor) – ${holt} die Dateien beim nächsten Öffnen ab.`];
    if (fehler) teile.push(`${fehler} nicht übergeben – Grund an der Zeile.`);
    if (unbestaetigt) teile.push(`${unbestaetigt} ${unbestaetigt === 1 ? "bleibt" : "bleiben"} im Organizer, bis du sie bestätigst.`);
    return { ok: gesendet.length > 0 && !fehler, text: teile.join(" "), je, gesendet: ohneSortierung ? 0 : gesendet.length };
  },
};
/** Beträge mit Rolle am Dokument (Runde 2.28.125): Hauptbetrag „Auszahlung 1.799,85 €“ und alle als Text – Bausteine des Klons. */
const betraege = { ...betraegeBauen({ sperre, registerErneut, bearbeitetMerken }), rollen: betragRollen, cent: centVonHand, zahl: betragZahl, von: betraegeVon, haupt: (d: { betraege?: unknown }) => { const h = hauptBetrag(betraegeLesen(d.betraege)); return h ? betragText(h) : ""; }, alle: (d: { betraege?: unknown }) => betraegeLesen(d.betraege).map(betragText) };
// Suche: die Wortsuche der Familienakte (Alltagswörter, Monate, Daten, UND), unverändert. Gibt die Kennungen der Treffer zurück,
// beste zuerst. Gesucht wird in Titel, Dateiname, Bereich, Notiz und – falls gespeichert – im Textauszug.
type Suchbar = { id: string; originalName: string; category?: string | null; documentDate?: string | null; notes?: string | null; titel?: string | null };
const suchText = (d: Suchbar) => `${d.titel || ""} ${familyDocumentSearchText(d)}`;
/** Macht die Suchtexte nebenbei fertig (0.9.69): sonst rechnete das erste „Finden“ sie alle auf einmal. Höchstens 8 ms am Stück, Pause nach jedem Tipp (`nebenbei` des Kerns); der Kern merkt sich das Ergebnis je Text. */
const sucheVorbereiten = (liste: Suchbar[], abgebrochen: () => boolean) => { const d = interpretFamilySearchQuery("rechnung"); return nebenbei(liste, (x) => scoreFamilySearchText(suchText(x), d, []), abgebrochen); };
/** Die Frage verstehen: die Deutung des Klons, dazu Alltagswörter („Krankschreibung“ steht im Papier als „Arbeitsunfähigkeitsbescheinigung“) und ohne Beiwerk gesprochener Sätze (0.9.70, src/such-woerter.ts). */
const alltagVon = new Map(SUCH_ALLTAG.flatMap((e) => e.worte.map((w) => [w, e] as const)));
const alltag = (wort: string) => { for (const w of [wort, ...["en", "er", "es", "e", "n", "s"].filter((x) => wort.endsWith(x)).map((x) => wort.slice(0, -x.length))]) { const e = alltagVon.get(w); if (e) return e; } return null; };
type Deutung = ReturnType<typeof interpretFamilySearchQuery>;
function deuten(frage: string): Deutung {
  if ((globalThis as { __suchWoerterAlt?: boolean }).__suchWoerterAlt) return interpretFamilySearchQuery(frage); // Schalter: Gegenprobe
  const klar = SUCH_AUSDRUECKE.reduce((s, [m, w]) => s.replace(m, w), frage), weiter = (d: Deutung): Deutung => {
    const inhalt = d.groups.filter((g) => !SUCH_FUELL.has(g.word)), groups = (inhalt.length || d.date ? inhalt : d.groups).map((g) => { if (g.alltag) return g; const e = alltag(g.word); return e ? { ...g, alternatives: [...new Set([...g.alternatives, ...e.formen])] } : g; });
    return { ...d, groups, alternatives: d.alternatives.map(weiter) };
  };
  return weiter(interpretFamilySearchQuery(klar));
}
/** Bereiche, in denen die gesuchte Unterlage am ehesten liegt – dort rechnet die Bedeutungssuche zuerst. Leer: nicht zu erkennen. */
function bereicheZu(frage: string): string[] {
  const d = deuten(frage), gruppen = [d, ...d.alternatives].flatMap((x) => x.groups), worte = gruppen.map((g) => g.word), aus = new Set(gruppen.flatMap((g) => (g.alltag ? ALLTAGS_GRUPPEN.find((x) => x.id === g.alltag) : alltag(g.word))?.bereiche || []));
  if (!aus.size) for (const [b, m] of SUCH_THEMEN) if (worte.some((w) => m.test(w))) aus.add(b);
  return [...aus].slice(0, 3);
}
/** Ein Betrag wird gefunden, ob mit oder ohne Tausenderpunkt gefragt (0.9.71): „1624,38“ und „1.624,38“ suchen beide Schreibweisen. */
function suchen(frage: string, liste: Suchbar[]) {
  const formen = [frage, ...[true, false].map((punkt) => frage.replace(/(?<![\d.,])\d{1,3}(?:\.?\d{3})+,\d{2}(?!\d)/g, (m) => { const c = centVonHand(m), z = c ? betragZahl(c) : m; return punkt ? z : z.replace(/\./g, ""); }))];
  return [...new Set([...new Set(formen)].flatMap((f) => suchenWort(f, liste)))];
}
function suchenWort(frage: string, liste: Suchbar[]) {
  const deutung = deuten(frage);
  if (!hasFamilySearchContent(deutung)) return [] as string[];
  return liste.map((d) => ({ id: d.id, d, punkte: scoreFamilySearchText(suchText(d), deutung, [d.documentDate]) }))
    .filter((t) => t.punkte > 0).map((t) => ({ ...t, rang: trefferRang(t.d, deutung) })).sort((a, b) => b.rang - a.rang || b.punkte - a.punkte).map((t) => t.id);
}
/** Wo die Wörter stehen (0.9.70): 2 = im Titel, Dateinamen oder in der Art der Unterlage, 1 = am Anfang des Textes, 0 = nur nebenbei. Eine Gehaltsabrechnung, in der „Krankschreibung“ einmal vorkommt, steht nicht vor der Bescheinigung. */
function trefferRang(d: Suchbar, deutung: Deutung): 0 | 1 | 2 {
  if ((globalThis as { __suchRangAlt?: boolean }).__suchRangAlt) return 0; // Schalter: Gegenprobe
  const ohneTag = (x: Deutung): Deutung => ({ ...x, date: null, alternatives: x.alternatives.map(ohneTag) }), frage = ohneTag(deutung), steht = (t: string) => scoreFamilySearchText(t, frage, []) > 0;
  if (steht(`${d.titel || ""} ${d.originalName.replace(/[_-]+/g, " ")} ${/(?:^|\s)(?:Dokumenta|A)rt:\s*([^·\n]+)/.exec(d.notes || "")?.[1] || ""}`)) return 2;
  return steht(((d as { textAuszug?: string | null }).textAuszug || "").slice(0, 200)) ? 1 : 0;
}
const suchRang = (frage: string, d: Suchbar) => trefferRang(d, deuten(frage));
// Wörter für den Rückfall „nicht alle Wörter passen“ (Klaus 17.11., Bilder 0.4.0: „Dokumente für eine Auslandsreise“ zeigte alle
// Unterlagen): einzeln gesucht wird nur, was Inhalt trägt – keine Füllwörter und keine Bereichswörter des Klons („Dokumente“,
// „Brief“ …), die allein gesucht jede Unterlage treffen. Die Deutung kommt unverändert aus dem Klon.
function teilWoerter(frage: string) {
  const deutung = deuten(frage);
  const neben = new Set([deutung, ...deutung.alternatives].flatMap((d) => d.groups.filter((g) => g.optional).map((g) => g.word)));
  return frage.split(/\s+/).filter((w) => w && !neben.has(normalizeFamilySearch(w)) && !SUCH_FUELL.has(normalizeFamilySearch(w)) && hasFamilySearchContent(interpretFamilySearchQuery(w)));
}
// Sprechen: das Diktat der Familienakte (Spracherkennung des Browsers), unverändert. Ist „Auf dem Gerät“ gewählt (sprache.js,
// Whisper aus dem Sprach-Kern), hängt sprache.js seine Weiche an window.SpeechRecognition; dann geht es auch ohne Netz.
const geraet = () => Boolean((window as unknown as { PASprache?: { geraet?: () => boolean } }).PASprache?.geraet?.());
const diktat = {
  moeglich: () => !microphoneBlockedReason() && Boolean(speechConstructor(window as never)),
  sitzung: (r: { text: (t: string) => void; zustand: (an: boolean) => void; hinweis: (t: string, fehler: boolean) => void }) =>
    createDictationSession({ constructor: () => speechConstructor(window as never), online: () => navigator.onLine || geraet(), onText: r.text, onState: r.zustand, onHint: r.hinweis }),
};
// Bedeutungssuche. Laden und Rechnen: Lader und Rechen-Worker der Familienakte, unverändert (kleinste Stufe multilingual-e5-small,
// nur auf ausdrücklichen Wunsch geladen, gerechnet wird auf dem Gerät). Lesen der Unterlagen und Teilen in Abschnitte: ebenfalls
// die Familienakte (readMeaningCorpus, meaningSections). Das Finden selbst folgt Sage-Protokol (Klaus 17.11.; dort gemessen,
// docs/LEHRE-EMBEDDING-MATCH-KALIBRIERUNG.md): der rohe Cosinus liegt auch bei Fremdem um 0,82 und ist nur eine Rangfolge. Darum
//   1. Wörter und Bedeutung in einer Rangliste – Sage Modul 04 queryLocal mit hybrid:true (BM25 + Vektor, Reciprocal Rank Fusion);
//   2. zentrierter Cosinus – der Mittelwert aller Abschnitte des eigenen Bestands wird abgezogen (ab drei Abschnitten), dann liegt
//      Fremdes um 0 und nur Verwandtes klar darüber. Kein fester Riegel auf dem rohen Wert.
// PDFs werden über ihre Textebene gelesen (src/pdf-ersatz.ts lädt die PDF-Bibliothek des Klons); Scans ohne Textebene nicht.
const STUFE = "klein" as const;
// Die Pins nennen für die kleine Stufe keine Dateigrößen; für den Ladebalken, gemessen von HS-VIDEO 2 am 01.01.2027: rund 155 MB.
const GESCHAETZT = 155_000_000;
const MODELL = { id: MEANING_MODELS[STUFE].id, revision: MEANING_MODELS[STUFE].revision, dim: MEANING_MODELS[STUFE].dim };
type Rechner = (text: string) => Promise<Float32Array>;
type Abschnitt = { label: string; text: string; passageVec: Float32Array; id: string; norm?: string };
type SageTreffer = { label: string; score: number; bm25: number; fused: number };
const sage = () => (window as unknown as { SbkimMatch: { queryLocal: (text: string, k: number, o: { corpus: Abschnitt[]; hybrid: boolean }) => Promise<SageTreffer[]> } }).SbkimMatch;
let eingehaengt = false, laufzeit: Laufzeit | null = null, ersatz: Rechner | null = null;
let korpus: { stand: string; abschnitte: Abschnitt[]; mitte: Float32Array | null; unterlagen: number; ohneInhalt: number } | null = null;
const einhaengen = () => { if (!eingehaengt) { browserModelleEinhaengen(browserModelle as never); eingehaengt = true; } };
/** Sage verpackt den Fehler der Frage in einen eigenen Satz; der Grund steht dann darin. */
const istFrist = (e: unknown) => /SUCHE_FRIST/.test(String((e as Error | null)?.message || ""));
/* Wächter (0.9.71): verstummt das Sprachmodell mitten im Betrieb (nach Standby), endete „Sucht …“ nie. Je Abschnitt rund 20 s, je Frage 30 s, dann wird es EINMAL frisch geladen und genau dort weitergemacht; erst wenn auch das
   nichts bringt, ist Schluss mit Meldung. Langsam ist nicht stumm: die Frist wächst mit dem gemessenen Tempo (ein Tablet braucht 3 bis 4 s je Abschnitt), das Laden hat seine eigene, und gezählt werden nur wache Sekunden –
   im Hintergrund eingefroren zählt nichts. Für das Lesen insgesamt gibt es keine Grenze. */
const LADE_FRIST = 240, wacht = { langsam: 0, laden: 0, neu: 0, seitNeu: 0, antworten: 0 };
const fristSek = (frage: boolean) => (globalThis as { __sucheFrist?: number }).__sucheFrist ?? Math.min(120, Math.max(frage ? 30 : 20, 6 * wacht.langsam));
const wache = <T>(lauf: Promise<T>, frist: () => number) => new Promise<T>((ja, nein) => {
  let wach = 0, zuletzt = Date.now(), gehoert = wacht.antworten; const uhr = setInterval(() => { if (gehoert !== wacht.antworten) { gehoert = wacht.antworten; wach = 0; } /* er antwortet, nur auf anderes: eine Frage wartet hinter einem Abschnitt */ const jetzt = Date.now(); wach += Math.min(jetzt - zuletzt, 2000) / 1000; zuletzt = jetzt; if (wach >= frist()) { clearInterval(uhr); nein(new Error("SUCHE_FRIST")); } }, Math.min(1000, frist() * 250));
  lauf.then((v) => { clearInterval(uhr); ja(v); }, (f) => { clearInterval(uhr); nein(f); });
});
type Laufzeit = { laden: () => Promise<void>; rechnen: Rechner; stop: () => void };
function laufzeitNeu(): Laufzeit {
  if (ersatz) { const r = ersatz; return { laden: async () => {}, rechnen: async (t) => r(t), stop: () => {} }; }
  const m = new MeaningRuntime(); let geladen: Promise<void> | null = null; // einmal laden, auch wenn Frage und Abschnitt zugleich kommen (sonst hält ein Laden das andere an)
  return { laden: () => geladen ||= m.load(MODELL).catch((f) => { geladen = null; throw f; }), rechnen: (t) => m.embed(t, MODELL), stop: () => m.stop() };
}
const rechnenRoh: Rechner = async (text) => {
  for (let versuch = 0; ; versuch++) {
    const l = laufzeit ||= laufzeitNeu(); let laedt = true;
    try {
      const tl = performance.now(); await wache(l.laden(), () => versuch && wacht.laden ? Math.min(LADE_FRIST, Math.max(60, 4 * wacht.laden)) : LADE_FRIST); laedt = false; const t0 = performance.now(); wacht.laden = Math.max(wacht.laden, (t0 - tl) / 1000);
      const v = await wache(l.rechnen(text), () => fristSek(text.startsWith("query: ")) * (versuch ? 3 : 1)); // beim zweiten Mal mehr Zeit: war es nur langsam, lernt die Frist daraus
      wacht.antworten++; wacht.langsam = Math.max(wacht.langsam * 0.9, (performance.now() - t0) / 1000); if (++wacht.seitNeu > 20) wacht.neu = 0; if (versuch) leseLageSetzen(""); return v;
    } catch (e) {
      const stumm = istFrist(e) || /MODEL_RUNTIME_FAILED/.test(String((e as Error)?.message)), angehalten = (e as Error)?.name === "AbortError"; // angehalten = ein anderer Aufruf hat den stummen Rechner schon beendet
      if (stumm && laufzeit === l) { try { l.stop(); } catch { /* war schon zu Ende */ } laufzeit = null; wacht.neu++; wacht.seitNeu = 0; }
      if (!stumm && !angehalten) throw e;
      if (versuch || laedt && stumm || wacht.neu > 3 || (globalThis as { __sucheNeuAlt?: boolean }).__sucheNeuAlt) { leseLageSetzen(""); throw new Error("SUCHE_FRIST"); }
      leseLageSetzen("Das Sprachmodell wird neu geladen");
    }
  }
};
let frageGemerkt: { text: string; vec: Promise<Float32Array> } | null = null; // dieselbe Frage wird je Zwischenstand gebraucht, gerechnet wird sie einmal
const rechnen: Rechner = (text) => { if (!text.startsWith("query: ")) return rechnenRoh(text); if (frageGemerkt?.text !== text) { const vec = rechnenRoh(text); frageGemerkt = { text, vec }; vec.catch(() => { frageGemerkt = null; }); } return frageGemerkt!.vec; };
// Sage Modul 04 holt den Vektor der Frage über window.SbkimEmbedding.embedQuery; hier liefert ihn der Rechner der Familienakte
// (e5 verlangt „query: “ vor der Frage und „passage: “ vor dem Text – dieselbe Regel wie in beiden Quellen).
(window as unknown as { SbkimEmbedding: { embedQuery: Rechner } }).SbkimEmbedding = { embedQuery: (text) => rechnen("query: " + text) };

// Gerechnete Abschnitte bleiben im Speicher des Browsers (eigene kleine Datenbank), damit nur Neues gerechnet wird.
const VEKTOR_DB = "PrivateAkteSuche1";
const vektorDb = () => merkOeffnen(VEKTOR_DB, "vektoren");
const fingerabdruck = async (text: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(MODELL.revision + "\n" + text)))].map((b) => b.toString(16).padStart(2, "0")).join("");
/* Gerechnetes bleibt für die Sitzung im Speicher; aus der Datenbank kommt es in EINEM Zug für alle Abschnitte (0.9.69: bei 600 Unterlagen sonst tausende einzelne Zugriffe bei jeder Frage nach einer Änderung). */
const vektoren = new Map<string, Float32Array>(), schluessel = new Map<string, string>();
const schluesselVon = async (text: string) => { let k = schluessel.get(text); if (!k) schluessel.set(text, k = await fingerabdruck(text)); return k; };
async function vektorenHolen(keys: string[], db: IDBDatabase) {
  const offen = keys.filter((k) => !vektoren.has(k));
  for (let i = 0; i < offen.length; i += 200) { const teil = offen.slice(i, i + 200);
    await merkZugriff(db, "vektoren", "readonly", (o) => { for (const k of teil) { const r = o.get(k); r.onsuccess = () => { if (r.result instanceof Float32Array && r.result.length === MODELL.dim) vektoren.set(k, r.result); }; } }); }
}
/* Voller oder defekter Speicher (0.9.71): gerechnet wird im Arbeitsspeicher weiter, gesagt wird es einmal. Was nicht festgeschrieben ist, bleibt vorgemerkt; ist wieder Platz, kommt es ohne neues Rechnen nach. */
const altWeg = () => !!(globalThis as { __sucheAblageAlt?: boolean }).__sucheAblageAlt; // Gegenprobe
const ablage = { grund: "" as "" | "voll" | "defekt", offen: new Map<string, Float32Array>(), ab: 0 };
const nochmalNach = () => (globalThis as { __sucheAblageNach?: number }).__sucheAblageNach ?? 60_000;
const ablageFehler = (e: unknown) => { ablage.grund = e instanceof MerkFehler && e.voll ? "voll" : "defekt"; ablage.ab = Date.now() + nochmalNach(); };
async function vektorAblegen(key: string, v: Float32Array, db: IDBDatabase | null) {
  if (!db || ablage.grund && Date.now() < ablage.ab) { ablage.offen.set(key, v); return; } // nicht bei jedem Abschnitt wieder gegen den vollen Speicher laufen
  try { await merkZugriff(db, "vektoren", "readwrite", (o) => { o.put(v, key); }); } catch (e) { ablage.offen.set(key, v); ablageFehler(e); return; }
  await ablageNachholen(db);
}
async function ablageNachholen(db: IDBDatabase) {
  const l = [...ablage.offen]; for (let i = 0; i < l.length; i += 200) { const teil = l.slice(i, i + 200); try { await merkZugriff(db, "vektoren", "readwrite", (o) => { for (const [k, v] of teil) o.put(v, k); }); } catch (e) { ablageFehler(e); return; } for (const [k] of teil) ablage.offen.delete(k); }
  ablage.grund = "";
}
async function vektorZu(key: string, text: string, db: IDBDatabase | null): Promise<Float32Array> {
  const da = vektoren.get(key); if (da) return da;
  const neu = await rechnen("passage: " + text); vektoren.set(key, neu);
  if (altWeg() && db) { await new Promise<void>((ja, nein) => { const t = db.transaction("vektoren", "readwrite"); t.objectStore("vektoren").put(neu, key); t.oncomplete = () => ja(); t.onerror = () => nein(t.error); }); return neu; }
  await vektorAblegen(key, neu, db);
  return neu;
}
const punkt = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
/** Zentrierter Cosinus nach der Sage-Lehre: Mittelwert abziehen, dann Cosinus. */
function zentriert(a: Float32Array, b: Float32Array, mitte: Float32Array) {
  const wa = a.map((v, i) => v - mitte[i]), wb = b.map((v, i) => v - mitte[i]), n = Math.sqrt(punkt(wa, wa) * punkt(wb, wb));
  return n > 0 ? punkt(wa, wb) / n : 0;
}
/** Die Seite nach je 40 ms Arbeit kurz freigeben, damit Tippen und Rollen gehen. */
function luftMacher() { let seit = performance.now(); return async () => { if (performance.now() - seit > 40) { await new Promise((r) => setTimeout(r, 0)); seit = performance.now(); } }; }
/** Text einer Unterlage für die Bedeutungssuche – dieselben Quellen und dieselbe Reihenfolge wie `readMeaningCorpus` des Klons: gespeicherter voller Text, sonst die Datei, sonst Auszug, sonst Texterkennung.
 *  Anders ist nur (0.9.69): ein Auszug unter der Kürzungsgrenze IST der ganze Text, dann wird die Datei nicht geöffnet; und das Register wird nicht je Datei neu gelesen (600 Unterlagen dauerten so viele Minuten). */
const AUSZUG_VOLL = 19_500;
async function textFuerSuche(h: FileSystemDirectoryHandle, d: Stand["documents"][number]) {
  const auszug = d.textAuszug || ""; if (auszug.trim() && auszug.length < AUSZUG_VOLL) return auszug;
  const voll = await dokumentVolltext(h, d).catch(() => null); if (voll?.text.trim()) return voll.text;
  const datei = await dokumentDateiOderNull(h, d).catch(() => null); if (!datei) return auszug;
  let text = ""; try { text = istPdf(datei) ? (await pdfSeitenText(datei)).join("\n").slice(0, 300000) : (await inventoryTextHint(datei)).textHint; } catch { text = ""; }
  if (!text.trim()) text = auszug;
  if (!text.trim() && (istPdf(datei) || istBild(datei))) { try { text = (await textGemerkt(datei)).slice(0, 300000); } catch { text = ""; } }
  return text;
}
/** Gelesenes je Unterlage, bis sie sich ändert – nach einer Änderung wird nur diese eine neu gelesen. */
const gelesenes = new Map<string, { stand: string; kurz: string; texte: string[]; inhalt: boolean }>();
const dokVon = new Map<string, Stand["documents"][number]>();
// Reihenfolge des Rechnens (0.9.70). Am Tablet schaffte die Suche rund 17 Abschnitte in der Minute, 2862 Abschnitte wären fast drei Stunden gewesen, und erst danach kam die erste Antwort. Jetzt:
//   1. je Unterlage ein KURZES Stück (Titel, Bereich, Notiz und Anfang des Textes) – im Bereich, zu dem die Frage passt, und bei Wort-Treffern zuerst
//   2. die kurzen Stücke der übrigen Unterlagen   3. die langen Abschnitte, wieder der passende Bereich zuerst
// Nach jeder Stufe gibt es Treffer. Gesucht wird am Ende immer überall. Titel und Bereich stehen nur im kurzen Stück: wird eine Unterlage anders eingeordnet, rechnet sich nur dieses neu.
const KURZ = 450;
type Teil = { id: string; text: string; n: number; key: string; norm?: string };
let teileStand: { stand: string; teile: Teil[]; unterlagen: number; ohneInhalt: number; bereich: Map<string, string> } | null = null, liest: Promise<unknown> | null = null;
async function teileLesen(stand: string): Promise<NonNullable<typeof teileStand>> {
  while (liest) await liest.catch(() => {}); if (teileStand?.stand === stand) return teileStand;
  const lauf = teileLesenJetzt(stand); liest = lauf; try { return await lauf; } finally { liest = null; }
}
async function teileLesenJetzt(stand: string) {
  leseLageSetzen("Unterlagen werden gelesen");
  const h = await browserVault(), docs = (await readLocalVaultData(h)).documents.filter((d) => !d.aussortiert), luft = luftMacher();
  dokVon.clear(); for (const d of docs) dokVon.set(d.id, d);
  const teile: Teil[] = []; let ohneInhalt = 0;
  for (const [i, d] of docs.entries()) {
    const st = JSON.stringify([d.checksum, d.sizeBytes, d.titel, d.originalName, d.category, d.documentDate, d.notes, (d.textAuszug || "").length, d.volltext]); let g = gelesenes.get(d.id);
    if (!g || g.stand !== st) { const t = (await textFuerSuche(h, d)).normalize("NFC").replace(/\s+/g, " ").trim(), kopf = indexText({ ...d, textAuszug: null }, "").slice(0, 600);
      g = { stand: st, kurz: `${kopf}\n${t.slice(0, KURZ)}`.trim(), texte: t.length > KURZ ? meaningSections(t).texts : [], inhalt: !!t }; gelesenes.set(d.id, g); leseLageSetzen(`Unterlagen werden gelesen: ${i + 1} von ${docs.length}`); }
    if (!g.inhalt) ohneInhalt++;
    for (const [n, text] of [g.kurz, ...g.texte].entries()) teile.push({ id: d.id, text, n, key: await schluesselVon(text) });
    await luft();
  }
  let db: IDBDatabase | null = null; try { db = await vektorDb(); await vektorenHolen([...new Set(teile.map((t) => t.key))], db); } catch (e) { if (altWeg()) throw e; ablageFehler(e); } finally { db?.close(); }
  leseLageSetzen("");
  return teileStand = { stand, teile, unterlagen: docs.length, ohneInhalt, bereich: new Map(docs.map((d) => [d.id, normalizeFamilySearch(d.category || "")])) };
}
/** Der eine Rechenlauf: Frage und Vorrechnen teilen ihn sich. `vorn` = Unterlagen, die zuerst drankommen; `pause` = gerade nicht rechnen (Ablegen, Sichern). */
const motor = { gescheitert: new Map<string, string>(), vorn: new Set<string>(), fragen: 0, pause: () => false, laeuft: null as Promise<void> | null, zeichen: 0, ms: 0, fehler: null as unknown };
const stufeVon = (t: Teil) => (t.n ? 2 : 0) + (motor.vorn.has(t.id) ? 0 : 1);
const offeneTeile = (s: { teile: Teil[] }) => s.teile.filter((t) => !vektoren.has(t.key) && !motor.gescheitert.has(t.key));
/* Scheitert ein Abschnitt, geht es mit den übrigen weiter (0.9.71); gezählt und gesagt wird er, und die nächste Frage versucht ihn wieder. Erst wenn gar nichts geht, ist die Suche nach Bedeutung gescheitert. */
const FEHL_REIHE = 3;
/** Was noch zu rechnen ist, mit Restzeit in Minuten (nach dem gemessenen Tempo je Zeichen; null, solange nichts gemessen ist) */
function rechenStand() { const s = teileStand; if (!s) return null; const offen = offeneTeile(s), rest = offen.reduce((n, t) => n + t.text.length, 0); return { offen: offen.length, gesamt: s.teile.length, minuten: motor.zeichen > 1000 ? rest / motor.zeichen * motor.ms / 60000 : null }; }
/* Reste geänderter und entfernter Unterlagen (und eines anderen Modells) aus dem Suchindex nehmen (0.9.71) – nur dort, nie etwas an Unterlagen. Erst wenn alles Jetzige gerechnet UND festgeschrieben ist, und erst, wenn ein
   Rest schon drei Tage einer ist: war eine Datei nur gerade nicht lesbar oder das Register unvollständig, wären sonst Stunden Rechenzeit weg. Der Tag steht unter „#reste“ in derselben Datenbank. */
const RESTE = "#reste", RESTE_TAGE = 3; let resteFuer: unknown = null;
async function resteEntfernen(s: { teile: Teil[] }, db: IDBDatabase) {
  if (resteFuer === s || !s.teile.length || motor.gescheitert.size || ablage.grund || ablage.offen.size || offeneTeile(s).length) return; resteFuer = s;
  try {
    const jetzt = new Set(s.teile.map((t) => t.key)), alle = (await merkZugriff(db, "vektoren", "readonly", (o) => o.getAllKeys()) || []) as string[], reste = alle.filter((k) => k !== RESTE && !jetzt.has(k));
    const seit = (await merkZugriff<unknown>(db, "vektoren", "readonly", (o) => o.get(RESTE)) || {}) as Record<string, number>, heute = Date.now(), neu: Record<string, number> = {}, weg: string[] = [];
    for (const k of reste) { const ab = typeof seit[k] === "number" ? seit[k] : heute; if (heute - ab >= RESTE_TAGE * 86_400_000) weg.push(k); else neu[k] = ab; }
    if (!weg.length && Object.keys(neu).length === Object.keys(seit).length && Object.keys(neu).every((k) => k in seit)) return;
    await merkZugriff(db, "vektoren", "readwrite", (o) => { for (const k of weg) o.delete(k); o.put(neu, RESTE); }); for (const k of weg) vektoren.delete(k);
  } catch { /* Aufräumen hält die Suche nie auf; beim nächsten Mal wieder */ }
}
/** Nachholen und Aufräumen, wenn alles gerechnet ist: eigene Verbindung, neben dem Rechnen – auch eine Datenbank, die nicht antwortet, hält so keine Frage auf. */
let nachlaufAn = false;
async function nachlauf(s: { teile: Teil[] }) {
  if (nachlaufAn || resteFuer === s && !ablage.offen.size) return; nachlaufAn = true; let db: IDBDatabase | null = null;
  try { if (ablage.offen.size && Date.now() < ablage.ab) return; db = await vektorDb(); if (ablage.offen.size) await ablageNachholen(db); await resteEntfernen(s, db); } catch { /* beim nächsten Mal wieder */ } finally { db?.close(); nachlaufAn = false; }
}
function rechenLauf(nebenher: boolean) {
  return motor.laeuft ||= (async () => {
    motor.fehler = null; let reihe = 0; const db = await vektorDb().catch((e) => { if (altWeg()) throw e; ablageFehler(e); return null; });
    try {
      for (;;) {
        if (motor.pause() && !(motor.fragen && teileStand && offeneTeile(teileStand).some((t) => !stufeVon(t)))) { /* die erste Stufe einer Frage geht vor */ await new Promise((r) => setTimeout(r, 500)); if (nebenher && !motor.fragen && !teileStand) return; continue; }
        const s = teileStand; if (!s) return; let best: Teil | null = null, b = 9; for (const t of s.teile) if (!vektoren.has(t.key) && !motor.gescheitert.has(t.key)) { const r = stufeVon(t); if (r < b) { best = t; b = r; if (!b) break; } }
        if (!best) { void nachlauf(s); return; } const t0 = performance.now();
        try { await vektorZu(best.key, best.text, db); reihe = 0; }
        catch (e) { if (istFrist(e) || (e as Error)?.name === "AbortError" /* Rechner angehalten, der Abschnitt kann nichts dafür */ || (globalThis as { __sucheFehlAlt?: boolean }).__sucheFehlAlt) throw e; motor.gescheitert.set(best.key, best.id); if (++reihe >= FEHL_REIHE || !offeneTeile(s).length && !s.teile.some((t) => vektoren.has(t.key))) throw e; continue; }
        motor.ms += performance.now() - t0; motor.zeichen += best.text.length;
        if (!motor.fragen) await new Promise((r) => setTimeout(r, 0));
      }
    } catch (e) { motor.fehler = e; } finally { db?.close(); }
  })().finally(() => { motor.laeuft = null; });
}
/** Aus dem, was gerechnet ist: Abschnitte und ihr Mittelwert */
function korpusJetzt(s: NonNullable<typeof teileStand>) {
  const abschnitte: Abschnitt[] = s.teile.flatMap((t) => { const v = vektoren.get(t.key); return v ? [{ label: `${t.id}#${t.n}`, id: t.id, text: t.text, passageVec: v }] : []; });
  let mitte: Float32Array | null = null;
  if (abschnitte.length >= 3) { mitte = new Float32Array(MODELL.dim); for (const a of abschnitte) for (let i = 0; i < mitte.length; i++) mitte[i] += a.passageVec[i] / abschnitte.length; }
  return korpus = { stand: s.stand, abschnitte, mitte, unterlagen: s.unterlagen, ohneInhalt: s.ohneInhalt };
}
/** Alles rechnen (Einrichten, Proben) */
async function korpusBauen(stand: string, fortschritt?: (fertig: number, gesamt: number) => void): Promise<NonNullable<typeof korpus>> {
  const s = await teileLesen(stand), melden = () => { const o = offeneTeile(s).length; fortschritt?.(s.teile.length - o, s.teile.length); return o; };
  while (melden() && teileStand === s) { await Promise.race([rechenLauf(false), new Promise((r) => setTimeout(r, 400))]); if (motor.fehler) throw motor.fehler; }
  return korpusJetzt(s);
}
/** Ausschnitt um das erste Wort der Frage im Abschnitt (rund 180 Zeichen); steht keines darin, die Mitte des Abschnitts. */
/** Wo die Wörter der Frage am engsten beieinander stehen: Anfang und Spanne dieser Stelle (null = keines der Wörter steht darin). */
function engsteStelle(abschnitt: string, woerter: string[]) {
  const klein = abschnitt.toLowerCase();
  const orte = woerter.map((w) => { const aus: number[] = [], k = w.toLowerCase(); for (let i = klein.indexOf(k); i >= 0 && aus.length < 200; i = klein.indexOf(k, i + 1)) aus.push(i); return aus; }).filter((o) => o.length);
  if (!orte.length) return null;
  let best = { von: orte[0][0], spanne: Infinity };
  for (const anker of orte.reduce((a, b) => (b.length < a.length ? b : a))) {
    const naechste = orte.map((o) => o.reduce((x, y) => (Math.abs(y - anker) < Math.abs(x - anker) ? y : x)));
    const von = Math.min(...naechste), spanne = Math.max(...naechste) - von;
    if (spanne < best.spanne) best = { von, spanne };
  }
  return best;
}
function ausschnitt(abschnitt: string, woerter: string[]) {
  const eng = engsteStelle(abschnitt, woerter);
  const mitte = eng ? eng.von : Math.floor(abschnitt.length / 2);
  let von = Math.max(0, mitte - 70), bis = Math.min(abschnitt.length, mitte + 110);
  if (von > 0) { const l = abschnitt.indexOf(" ", von); if (l >= 0 && l < mitte) von = l + 1; }
  if (bis < abschnitt.length) { const l = abschnitt.lastIndexOf(" ", bis); if (l > mitte) bis = l; }
  return (von > 0 ? "… " : "") + abschnitt.slice(von, bis).trim() + (bis < abschnitt.length ? " …" : "");
}
// Seiten eines PDF als Text (klein, Leerraum vereinheitlicht), je Unterlage einmal gelesen – nur um die Seite einer Fundstelle zu finden.
const seiten = new Map<string, Promise<string[] | null>>();
const glatt = (s: string) => s.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
function seitenVon(id: string) {
  let da = seiten.get(id);
  if (!da) { da = (async () => {
    const d = dokVon.get(id); if (d && !/\.pdf$/i.test(d.originalName) && d.mimeType !== "application/pdf") return null; // nur PDFs haben Seiten, die Datei bleibt zu
    const h = await browserVault(), datei = (d && await dokumentDateiOderNull(h, d).catch(() => null)) || await readLocalDocumentFile(h, id); if (!istPdf(datei)) return null;
    return (await pdfSeitenText(datei)).map(glatt);
  })(); seiten.set(id, da); da.catch(() => seiten.delete(id)); }
  return da;
}
function seiteFinden(liste: string[] | null, stelle: string) {
  if (!liste) return null;
  const kern = glatt(stelle.replace(/…/g, " "));
  for (const [von, laenge] of [[0, 60], [Math.floor(kern.length / 3), 40], [0, 25], [Math.floor(kern.length / 2), 25]] as Array<[number, number]>) {
    const probe = kern.slice(von, von + laenge); if (probe.length < 12) continue;
    const n = liste.findIndex((s) => s.includes(probe)); if (n >= 0) return n + 1;
  }
  return null;
}
/** Für die Fragen ans Portemonnaie (0.9.83): Nähe kurzer Namen zur Frage, zentriert mit ihrem eigenen Mittelwert. Nur, wenn das Sprachmodell schon auf dem Gerät liegt (Klaus: „Automatisch will ich nicht jedes Mal
 *  130 Megabyte laden“); hier wird nie geladen. Gerechnetes bleibt im selben Merker wie bei den Unterlagen, es stehen nur Vektoren darin. */
async function naeheZu(frage: string, texte: string[]): Promise<Array<number | null> | null> {
  if (texte.length < 3) return null; einhaengen(); if (!ersatz && !(await bedeutung.zustand()).geladen) return null;
  motor.fragen++; let db: IDBDatabase | null = null;
  try {
    db = await vektorDb().catch(() => null); const keys = await Promise.all(texte.map(schluesselVon)); if (db) await vektorenHolen([...new Set(keys)], db).catch(() => undefined);
    const f = await rechnen("query: " + frage), l: Float32Array[] = []; for (const [i, t] of texte.entries()) l.push(vektoren.get(keys[i]) || await vektorZu(keys[i], t, db));
    const mitte = new Float32Array(f.length); for (const v of l) for (let i = 0; i < mitte.length; i++) mitte[i] += v[i] / l.length;
    return l.map((v) => zentriert(f, v, mitte));
  } finally { db?.close(); motor.fragen--; }
}
const bedeutung = {
  moeglich: () => browserModelleMoeglich(),
  /** Liegt das Modell geprüft auf dem Gerät? Dazu der Stand eines laufenden Ladens in Bytes. */
  async zustand() {
    einhaengen(); const m = (await browserModelle.getState()).models[STUFE];
    return { geladen: m.installed, laeuft: m.running, fertig: m.done, gesamt: Math.max(m.total, GESCHAETZT, m.done /* nie „151 von 139“ */), fehler: m.error, quelle: m.source };
  },
  async laden() { einhaengen(); await browserModelle.install({ stage: STUFE }); },
  async abbrechen() { einhaengen(); await browserModelle.cancel({ stage: STUFE }); },
  async lesen(stand: string, fortschritt?: (fertig: number, gesamt: number) => void) { einhaengen(); await korpusBauen(stand, fortschritt); },
  /** Rangliste der Unterlagen zur Frage, beste zuerst (Sage: BM25 und Vektor verschmolzen). Je Unterlage: `naehe` = zentrierter
   *  Cosinus ihres nächsten Abschnitts (null, solange der Bestand für einen Mittelwert zu klein ist), `roh` = roher Cosinus,
   *  `wort` = ein Wort der Frage steht im Text. */
  async suchen(frage: string, stand: string, o: { weiter?: () => boolean; zwischen?: (treffer: Awaited<ReturnType<typeof bedeutung.rang>>, info: { bereiche: string[]; stufe: number }) => void } = {}) {
    einhaengen(); const weiter = o.weiter || (() => true), s = await teileLesen(stand); if (!s.teile.length) return [];
    // zuerst: der Bereich, zu dem die Frage passt, und alles, worin ein Wort der Frage steht
    const namen = bereicheZu(frage), bereiche = namen.filter((b) => [...s.bereich.values()].includes(normalizeFamilySearch(b))), in_ = new Set(bereiche.map(normalizeFamilySearch)), w = teilWoerter(frage).map((x) => normalizeFamilySearch(x)).filter((x) => x.length > 3);
    if (!(globalThis as { __sucheReiheAlt?: boolean }).__sucheReiheAlt) motor.vorn = new Set(s.teile.filter((t) => in_.has(s.bereich.get(t.id) || "") || !t.n && w.some((x) => normalizeFamilySearch(t.text).includes(x))).map((t) => t.id));
    motor.gescheitert.clear(); motor.fehler = null; wacht.neu = 0; // jede Frage ist ein neuer Versuch
    motor.fragen++;
    try {
      if (o.zwischen) { korpusJetzt(s); o.zwischen(await bedeutung.rang(frage, s), { bereiche, stufe: -1 }); } // was schon gerechnet ist, sofort
      let zuletzt = performance.now(), stufe = motor.vorn.size ? -1 : 0; // ohne passenden Bereich ist die erste Stufe leer
      while (weiter() && teileStand === s) { // kam etwas dazu, gilt der Stand von eben; die nächste Frage liest neu
        const offen = offeneTeile(s); if (!offen.length) break; const jetzt = Math.min(...offen.map(stufeVon)) - 1; // alles bis zu dieser Stufe ist fertig
        if (o.zwischen && (jetzt > stufe || performance.now() - zuletzt > 15000)) { stufe = jetzt; zuletzt = performance.now(); korpusJetzt(s); const h = await bedeutung.rang(frage, s); if (!weiter()) break; o.zwischen(h, { bereiche, stufe }); }
        await Promise.race([rechenLauf(false), new Promise((r) => setTimeout(r, 300))]); if (motor.fehler) throw motor.fehler;
      }
      if (!weiter()) return []; korpusJetzt(s); if (teileStand === s && !offeneTeile(s).length) void nachlauf(s); // Nachholen und Aufräumen, ohne dass die Antwort darauf wartet
      return await bedeutung.rang(frage, s);
    } catch (e) { // was die Wörter im gelesenen Text treffen, gilt weiter – das braucht kein Sprachmodell
      let worte: Awaited<ReturnType<typeof bedeutung.rang>> = []; try { korpusJetzt(s); worte = await bedeutung.rang(frage, s, true); } catch { /* dann nur die Wortsuche der Akte */ }
      const grund = istFrist(e) ? new Error("SUCHE_FRIST") : new Error(String((e as Error)?.message || e)); motor.fehler ||= grund; throw Object.assign(grund, { treffer: worte });
    } finally { motor.fragen--; }
  },
  /** Vorrechnen ohne Frage, solange die App offen ist (nach dem Öffnen, nach großem Ablegen). Eine Frage geht vor. */
  async vorrechnen(stand: string, neu = false) { einhaengen(); if (neu) { motor.gescheitert.clear(); motor.fehler = null; wacht.neu = 0; } await teileLesen(stand); await rechenLauf(true); },
  pause(f: () => boolean) { motor.pause = f; },
  rest: () => rechenStand(), bereicheZu,
  async rang(frage: string, s: NonNullable<typeof teileStand>, nurWorte = false) {
    const k = korpus!, text = frage.slice(0, 500), rang = k.abschnitte.length && !nurWorte ? await sage().queryLocal(text, k.abschnitte.length, { corpus: k.abschnitte, hybrid: true }) : [];
    const frageVec = k.mitte && !nurWorte ? await rechnen("query: " + text) : null;
    // imText: alle Inhaltswörter der Frage stehen in einem Abschnitt der Unterlage (auch im gelesenen PDF) – ein Wort-Treffer im Inhalt.
    const woerter = teilWoerter(text).map(normalizeFamilySearch).filter(Boolean);
    const rohWoerter = teilWoerter(text);
    const steht = (a: Abschnitt) => { if (!woerter.length) return false; const n = a.norm ??= normalizeFamilySearch(a.text); return woerter.every((w) => n.includes(w)); };
    // Fundstelle: der Abschnitt, in dem die Wörter stehen – sonst der dem Sinn nach nächste. Daraus ein Ausschnitt und die Seite.
    const je = new Map<string, { id: string; naehe: number | null; roh: number; wort: boolean; imText: boolean; ort: string; ortNaehe: number; stelle?: string; seite?: number | null }>();
    const jeLabel = new Map(k.abschnitte.map((x) => [x.label, x])), luft = luftMacher();
    for (const t of rang) {
      const a = jeLabel.get(t.label); if (!a) continue; await luft();
      const naehe = frageVec && k.mitte ? zentriert(frageVec, a.passageVec, k.mitte) : null, da = je.get(a.id);
      // Rang der Fundstelle: Abschnitte mit allen Wörtern zuerst, darunter der, in dem sie am engsten stehen; sonst die Nähe.
      const hier = steht(a), guete = hier ? 3 - Math.min(1, (engsteStelle(a.text, rohWoerter)?.spanne ?? 1600) / 1600) : naehe ?? -1;
      if (!da) je.set(a.id, { id: a.id, naehe, roh: t.score, wort: t.bm25 > 0, imText: hier, ort: a.text, ortNaehe: guete });
      else { if (guete > da.ortNaehe) { da.ort = a.text; da.ortNaehe = guete; }
        da.imText ||= hier; da.roh = Math.max(da.roh, t.score); da.wort ||= t.bm25 > 0; if (naehe !== null) da.naehe = Math.max(da.naehe ?? -1, naehe); }
    }
    // Im Text stehen kann ein Wort auch dort, wo die Bedeutung noch nicht gerechnet ist
    for (const t of s.teile) { if (vektoren.has(t.key) && !nurWorte) continue; await luft(); if (!steht(t as unknown as Abschnitt)) continue; const g = 3 - Math.min(1, (engsteStelle(t.text, rohWoerter)?.spanne ?? 1600) / 1600), da = je.get(t.id);
      if (!da) je.set(t.id, { id: t.id, naehe: null, roh: 0, wort: true, imText: true, ort: t.text, ortNaehe: g }); else { da.imText = true; if (g > da.ortNaehe) { da.ort = t.text; da.ortNaehe = g; } } }
    // Fundstelle und Seite nur für das, was die Akte zeigt: die ersten 60 Treffer im Text und die zehn nächsten dem Sinn nach (0.9.69) – die Seite braucht jedes Mal die ganze Datei.
    const alle = [...je.values()], zeigen = new Set([...alle.filter((e) => e.imText).slice(0, 60), ...alle.filter((e) => !e.imText && (e.naehe ?? -1) >= 0.1).sort((a, b) => b.naehe! - a.naehe!).slice(0, 10)]);
    for (const e of alle) {
      if (!zeigen.has(e)) continue; await luft();
      e.stelle = ausschnitt(e.ort, rohWoerter);
    }
    return [...je.values()].map(({ ort, ortNaehe, ...rest }) => rest);
  },
  /** Seite der Fundstelle, erst wenn die Treffer schon dastehen (0.9.69): sie braucht jedes Mal die ganze Datei. Nur für die ersten, der Reihe nach; `weiter` = gilt die Frage noch? */
  async seiten(treffer: Array<{ id: string; stelle?: string; seite?: number | null }>, weiter: () => boolean) {
    let neu = false; for (const e of treffer.filter((x) => x.stelle && x.seite === undefined).slice(0, 24)) { if (!weiter()) return false; try { e.seite = seiteFinden(await seitenVon(e.id), e.stelle!); } catch { e.seite = null; } neu ||= !!e.seite; }
    return neu;
  },
  /** Was zuletzt gelesen wurde: Zahl der Unterlagen, wie viele davon ohne lesbaren Inhalt (nur Titel, Bereich, Notiz), Abschnitte. */
  /** Was gerade geschieht, solange gelesen oder gerechnet wird (leer = nichts). */
  lage: () => leseLage(),
  /** Wie es um die Suche nach Bedeutung steht (0.9.71): `geht` = false, wenn zuletzt gar nichts ging; `ohne` = Unterlagen mit einem gescheiterten Abschnitt. */
  befund: () => ({ geht: !motor.fehler, frist: istFrist(motor.fehler), ohne: new Set(motor.gescheitert.values()).size, gesamt: teileStand?.unterlagen ?? 0, ablage: ablage.grund,
    fertig: teileStand ? teileStand.unterlagen - new Set(teileStand.teile.filter((t) => !vektoren.has(t.key)).map((t) => t.id)).size : 0 }), // Unterlagen, die ganz gerechnet sind
  gelesen: () => korpus ? { unterlagen: korpus.unterlagen, ohneInhalt: korpus.ohneInhalt, abschnitte: korpus.abschnitte.length } : null,
  /** Nur für die Klick-Probe: ein gestellter Rechner statt des Sprachmodells (das die Probe nicht laden kann). */
  zurProbe(rechner: Rechner | null) { ersatz = rechner; laufzeit?.stop(); laufzeit = null; wacht.langsam = wacht.laden = wacht.neu = wacht.seitNeu = 0; korpus = null; frageGemerkt = null; teileStand = null; vektoren.clear(); motor.vorn.clear(); motor.gescheitert.clear(); motor.fehler = null; ablage.grund = ""; ablage.offen.clear(); resteFuer = null; motor.zeichen = motor.ms = 0; },
};

// Kalender und Notizen: die Ansicht ist die der Familienakte (src/kalender-seite.tsx, im Rahmen). Die Hülle braucht hier nur, was
// offen ist – für „Fällig“ auf der Startseite und die Zahl am Baum. Dieselbe Auswahl wie „Mein Kalender“ im Klon: offene Aufgaben
// und Fristen mit Tag, dazu freie Erinnerungen.
const NICHT_OFFEN = FERTIG;
const tagDe = (t: string) => `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}`;
/** Wann ein Eintrag zuletzt von Hand wieder geöffnet wurde (Protokoll des Registers). */
const geoeffnetAm = (log: Array<{ at: string; action: string; recordId?: string | null; details?: string }>) => { const m = new Map<string, string>(); for (const e of log || []) if (e.action === "Status geändert" && e.recordId && /: (erledigt|zurückgestellt|archiviert) → offen/.test(String(e.details)) && e.at > (m.get(e.recordId) || "")) m.set(e.recordId, e.at); return m; };
const kalender = {
  /** 0.9.69: ein vorbeier Termin aus dem Kalender ist nicht mehr dabei (`vergangene` = doch, für „was war letzte Woche?“), derselbe aus zwei Kalendern steht einmal da; `bis` = letzter Tag, wenn er länger geht. */
  async termine(daten?: Stand, vergangene = false) {
    const { records } = daten || await readLocalVaultData(await browserVault());
    const offen = ohneDoppelte(records.filter((r) => !NICHT_OFFEN.includes(r.status) && (vergangene || !vorbei(r))));
    const fest = offen.filter((r) => istTermin(r) && TAG.test(String((r.data as { dueAt?: string }).dueAt || ""))).map((r) => ({ id: r.id, titel: String((r.data as { title: string }).title), tag: String((r.data as { dueAt: string }).dueAt).slice(0, 10), zeit: kalenderFelder(r).dueTime || "", art: ausKalender(r) ? "Termin" : r.recordType === "deadline" ? "Frist" : "Aufgabe", ...(terminTage(r).bis > terminTage(r).von ? { bis: terminTage(r).bis } : {}) }));
    const frei = offen.filter((r) => r.recordType === "reminder" && TAG.test(String((r.data as { remindAt?: string }).remindAt || ""))).map((r) => { const am = String((r.data as { remindAt: string }).remindAt); return { id: r.id, titel: String((r.data as { title: string }).title), tag: am.slice(0, 10), zeit: am.slice(11, 16), art: "Erinnerung" }; });
    return { termine: [...fest, ...frei].sort((a, b) => `${a.tag}${a.zeit || "99"}`.localeCompare(`${b.tag}${b.zeit || "99"}`)), notizen: records.filter((r) => memoryData(r) && r.status !== "archiviert").length };
  },
  /** „Als Nächstes“ im Aktenschrank (0.9.26, Vorbereitung Punkt 1): dieselbe Rechnung wie in der Familienakte (`buildFamilyCockpit` des
   *  Klons – überfällig zuerst, dann heute, bald), nur Termine, Fristen und Erinnerungen, höchstens drei. Der Titel ist der echte (in der Akte
   *  wird nichts verdeckt, Klaus 30.11.); `tag` öffnet den Kalender an diesem Tag. */
  async alsNaechstes(max = 3, daten?: Stand) {
    const { records: alle, relations } = daten || await readLocalVaultData(await browserVault()), records = ohneDoppelte(alle.filter((r) => !vorbei(r))), heute = heuteTag();
    const c = buildFamilyCockpit({ records, relations, documents: [], versions: [], now: new Date() });
    const art = ["task", "deadline", "reminder"], gesehen = new Set<string>(), aus: { id: string; titel: string; detail: string; marke: string; tag: string; um: string }[] = [];
    for (const p of c.priorities) {
      if (!art.includes(String(p.sourceType)) || p.urgency === "new" || gesehen.has(p.sourceId)) continue;
      const r = records.find((x) => x.id === p.sourceId); if (!r || NICHT_OFFEN.includes(r.status)) continue;
      const d = r.data as { title?: string; dueAt?: string; remindAt?: string }, tag = String(d.dueAt || d.remindAt || "").slice(0, 10);
      const zeit = d.dueAt ? String(kalenderFelder(r).dueTime || "") : String(d.remindAt || "").slice(11, 16);
      gesehen.add(p.sourceId);
      if (ausKalender(r)) { const { bis } = terminTage(r), da = tag <= heute; aus.push({ id: r.id, titel: String(d.title || p.title), detail: `Termin · ${tag < heute ? `läuft bis ${tagDe(bis)}` : tagDe(tag)}${zeit && tag >= heute ? ` · ${zeit} Uhr` : ""}`, marke: da ? "today" : "termin", tag, um: `${da ? heute : tag}${zeit || "99"}` }); continue; }
      aus.push({ id: r.id, titel: String(d.title || p.title), detail: p.sensitive ? String(p.detail).replace(/^Geschützt[^·]*·\s*/, "") : p.detail, marke: p.urgency, tag, um: `${tag || "9999"}${zeit || "99"}` });
    }
    // Der Reihe nach (Klaus 03.12.2026: „der 8.12. vor dem 4.12. … die Reihenfolge stimmt nicht“): nach Tag und Uhrzeit, Überfälliges liegt damit vorn.
    return aus.sort((x, y) => x.um.localeCompare(y.um)).slice(0, max).map(({ um: _um, ...rest }) => rest);
  },
  /** Abhaken im Glockenfeld der Hülle: derselbe Schritt wie ✓ in „Mein Kalender“. */
  async erledigen(id: string) {
    hakenMerken([id]); await updateLocalScheduleStatus(await browserVault(), id, "erledigt"); hakenWeg([id]); // denselben Termin aus einem zweiten Kalender nimmt der Kern mit
  },
  /** Beim Start: Haken, die ein Ende der App mitten im Schreiben liegen ließ. Was danach selbst wieder geöffnet wurde, bleibt offen. */
  async hakenNachtragen() {
    const l = hakenOffen(); if (!l.length) return 0; const h = await browserVault(), { records, auditLog } = await readLocalVaultData(h); let n = 0;
    for (const x of l) { for (const id of x.ids) { const r = records.find((y) => y.id === id); if (!r || NICHT_OFFEN.includes(r.status) || (geoeffnetAm(auditLog).get(id) || "") > x.am) continue; await updateLocalScheduleStatus(h, id, "erledigt"); n++; } hakenWeg(x.ids); }
    return n;
  },
  /** Mehrere Fristen mit demselben Tag, die nicht aus einem Brief stammen: einmal fragen, nie still ändern. */
  async gleicherTag(daten?: Stand) { const { records, relations } = daten || await readLocalVaultData(await browserVault()); return gleicherTag(records, relations); },
  async statusSetzen(ids: string[], status: "offen" | "erledigt") { hakenWeg(ids); const h = await browserVault(); for (const id of ids) await updateLocalScheduleStatus(h, id, status); },
  /** Akte leeren: alle Termine, Fristen, Erinnerungen und Notizen löschen (Löschen des Klons), danach seinen Papierkorb leeren. */
  async leeren() {
    const handle = await browserVault(), { records } = await readLocalVaultData(handle); let n = 0;
    for (const r of records) { if (!memoryData(r) || r.status === "archiviert") continue; try { await deleteLocalMemoryRecord(handle, r.id, { keepLinkedSchedules: false }); n++; } catch { /* schon weg */ } }
    for (const r of (await readLocalVaultData(handle)).records) { if (!["deadline", "task", "reminder"].includes(r.recordType) || r.status === "archiviert") continue; try { await deleteLocalScheduleRecord(handle, r.id); n++; } catch { /* schon weg */ } }
    const korb = await papierkorbLesen(handle); if (korb.length) await papierkorbEndgueltig(handle, korb.map((x) => x.id));
    return n;
  },
};
// Akten, Personen, Absender (0.7.0, Klaus 18.11.: „Akte = ein Fach mit Namen, einer Person zugeordnet“; Antworten A–F ja): alles im
// Register des Klons, nichts Eigenes. Person = Datensatz „person“, Akte = Datensatz „case“ (in der Familienakte „Vorgang“; Art „Akte“),
// ihre Person über die Verknüpfung case → person „betrifft“. Eine Unterlage gehört über document → case „gehört zu“ zu beliebig vielen
// Akten, betrifft über document → person „betrifft“ Personen, und ihr Absender ist eine Organisation (document → organisation „Absender“).
// Lösen einer Verknüpfung: der Klon hat dafür nur „Vorgangsbezug lösen“; für Person und Absender wird das Register über den Weg des
// Abgleichs (akteFuerAbgleich/akteNachAbgleichSchreiben, mit Prüfung des Stands) ohne diese eine Verknüpfung zurückgeschrieben.
const lebt = (r: { status: string }) => r.status !== "archiviert";
const gleicherName = (a: string, b: string) => a.replace(/\s+/g, " ").trim().toLocaleLowerCase("de") === b.replace(/\s+/g, " ").trim().toLocaleLowerCase("de");
/** FA 2.28.131 (#443): nach dem Ändern einer Person das Gedächtnis des Rahmens neu füllen – ändert sich der Prüfwert, hört der Organizer davon. */
async function personenAuffrischen() { try { rahmenMerken((await readLocalVaultData(await browserVault())).records as never); } catch { /* nur ein Hinweis */ } }
const akten = {
  async lesen(daten?: Stand) {
    const { records, relations, documents } = daten || await readLocalVaultData(await browserVault());
    rahmenMerken(records as never); // Profil der Leck-Prüfung und „Person = du“ für den Organizer im Rahmen (src/rahmen-akte.ts)
    const personen = records.filter((r) => r.recordType === "person" && lebt(r)).map((r) => ({ id: r.id, name: stammLesen(r).name, rolle: stammLesen(r).art }));
    const faelle = records.filter((r) => r.recordType === "case" && lebt(r)).map((r) => ({ id: r.id, titel: stammLesen(r).name, person: relations.find((x) => x.fromType === "case" && x.fromId === r.id && x.toType === "person")?.toId || null }));
    const orgs = new Map(records.filter((r) => r.recordType === "organisation" && lebt(r)).map((r) => [r.id, stammLesen(r).name]));
    const ids = new Set([...personen.map((p) => p.id), ...faelle.map((a) => a.id)]);
    const bezug: Record<string, { akten: string[]; personen: string[]; absender: string[] }> = {};
    for (const x of relations) {
      if (x.fromType !== "document") continue;
      const b = bezug[x.fromId] ||= { akten: [], personen: [], absender: [] };
      if (x.toType === "case" && ids.has(x.toId)) b.akten.push(x.toId);
      else if (x.toType === "person" && ids.has(x.toId)) b.personen.push(x.toId);
      else if (x.toType === "organisation" && x.relationType === "Absender" && orgs.has(x.toId)) b.absender.push(orgs.get(x.toId)!);
    }
    return { personen, akten: faelle, bezug, fassungen: fassungenLesen(relations, documents.filter((d) => !d.aussortiert)), absender: [...new Set(orgs.values())], beispiel: records.some((r) => r.source === "Beispielfamilie" && lebt(r)) };
  },
  /** Gibt es diese Person schon? gleich = genau eine passt, fragen = mehrere oder etwas widerspricht (zweiter Vorname, sen./jun.), neu = keine. */
  async personGleich(name: string) { return gleichePerson(name, personenVergleich((await readLocalVaultData(await browserVault())).records)); },
  /** Dasselbe ohne Lesen, für die Anzeige: der Name der einen passenden Person, sonst der Name, wie er dasteht. */
  personGenannt(name: string, personen: Array<{ id: string; name: string }>) { const g = gleichePerson(name, personen); return g.art === "gleich" ? personen.find((p) => p.id === g.id)!.name : name; },
  personAnlegen(name: string, rolle = "") { return sperre(async () => { const h = await browserVault(); return (await kurz(() => saveLocalStammRecord(h, { recordType: "person", angaben: { name, art: rolle, notiz: "" } }))).id; }); },
  akteAnlegen(titel: string, person: string | null) { return sperre(async () => {
    const h = await browserVault(), r = await kurz(() => saveLocalStammRecord(h, { recordType: "case", angaben: { name: titel, art: "Akte", notiz: "" } }));
    if (person) await kurz(() => createLocalFamilyRelation(h, { fromType: "case", fromId: r.id, toType: "person", toId: person, relationType: "betrifft", source: "Private Akte", notes: null }));
    return r.id;
  }); },
  /** Setzt die Bezüge einer Unterlage genau so: Akten (mehrere), Personen (mehrere), Absender (Name oder leer). */
  zuordnen(docId: string, soll: { akten: string[]; personen: string[]; absender: string | null }) { return sperre(() => akten.zuordnenJetzt(docId, soll)); },
  /** Schreiben je Angabe (0.9.58, Muster Workflow PDF Pro): nur was dazukommt oder wegfällt. Der jetzige Stand wird unter der Sperre gelesen –
   *  was inzwischen ein anderer Weg gesetzt hat (Vorbild, KI, Organizer, zweites Fenster), bleibt. `absender`: Name oder null (weg), nicht
   *  genannt = bleibt; `absenderWennLeer` gilt nur, wenn noch keiner verknüpft ist. Gibt den Stand davor zurück. */
  zuordnenAendern(docId: string, w: { aktenDazu?: string[]; aktenWeg?: string[]; personenDazu?: string[]; personenWeg?: string[]; absender?: string | null; absenderWennLeer?: string | null }) { return sperre(async () => {
    if (![w.aktenDazu, w.aktenWeg, w.personenDazu, w.personenWeg].some((x) => x?.length) && w.absender === undefined && !w.absenderWennLeer) { const nichts = { akten: [] as string[], personen: [] as string[], absender: null as string | null }; return { vorher: nichts, soll: nichts }; } // nichts zu tun: das Register gar nicht erst lesen
    const { records, relations } = await readLocalVaultData(await browserVault());
    const da = relations.filter((x) => x.fromType === "document" && x.fromId === docId), lebend = new Set(records.filter(lebt).map((x) => x.id));
    const typ = (t: string) => da.filter((x) => x.toType === t && lebend.has(x.toId)).map((x) => x.toId), archiv = da.map((x) => x.toId).filter((x) => !lebend.has(x)); // Verknüpfungen zu Archiviertem bleiben, wie sie sind
    const neu = (ist: string[], dazu: string[] = [], weg: string[] = []) => [...new Set([...ist, ...dazu])].filter((x) => !weg.includes(x) || dazu.includes(x));
    const org = da.find((x) => x.toType === "organisation" && x.relationType === "Absender"), r = org && records.find((x) => x.id === org.toId && lebt(x)), jetzt = r ? stammLesen(r).name : null;
    const vorher = { akten: typ("case"), personen: typ("person"), absender: jetzt };
    const soll = { akten: neu(vorher.akten, w.aktenDazu, w.aktenWeg), personen: neu(vorher.personen, w.personenDazu, w.personenWeg), absender: w.absender !== undefined ? w.absender : jetzt || w.absenderWennLeer || null };
    const gleich = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
    if (!gleich(soll.akten, vorher.akten) || !gleich(soll.personen, vorher.personen) || (soll.absender || null) !== jetzt) await akten.zuordnenJetzt(docId, soll, archiv);
    return { vorher, soll };
  }); },
  async zuordnenJetzt(docId: string, soll: { akten: string[]; personen: string[]; absender: string | null }, behalten: string[] = []) {
    bearbeitetMerken([docId]);
    const h = await browserVault(), { records, relations } = await readLocalVaultData(h);
    let absenderId: string | null = null;
    const name = (soll.absender || "").replace(/\s+/g, " ").trim().slice(0, 120);
    if (name) absenderId = records.find((r) => r.recordType === "organisation" && lebt(r) && gleicherName(stammLesen(r).name, name))?.id
      || (await kurz(() => saveLocalStammRecord(h, { recordType: "organisation", angaben: { name, art: "Absender", notiz: "" } }))).id;
    const weg = relations.filter((x) => x.fromType === "document" && x.fromId === docId && !behalten.includes(x.toId) && (
      (x.toType === "case" && !soll.akten.includes(x.toId)) || (x.toType === "person" && !soll.personen.includes(x.toId)) || (x.toType === "organisation" && x.relationType === "Absender" && x.toId !== absenderId)));
    if (weg.length) {
      await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), aus = new Set(weg.map((x) => x.id));
      (akte as unknown as { relations: Array<{ id: string }> }).relations = (akte as unknown as { relations: Array<{ id: string }> }).relations.filter((x) => !aus.has(x.id));
      await akteNachAbgleichSchreiben(h, akte, revision, "Zusammenhang gelöst", `${docId}: ${weg.length} Verknüpfung${weg.length === 1 ? "" : "en"} in der Privaten Akte gelöst; Datensätze blieben erhalten.`); });
    }
    // 0.9.69: nur, was noch fehlt – jede Bestätigung einer vorhandenen Verknüpfung schrieb das ganze Register noch einmal
    const hat = (typ: string, id: string, art: string) => relations.some((x) => x.fromType === "document" && x.fromId === docId && x.toType === typ && x.toId === id && x.relationType === art);
    for (const a of soll.akten) if (!hat("case", a, "gehört zu")) await kurz(() => confirmLocalContextLink(h, { sourceType: "document", sourceId: docId, caseId: a, reason: "Private Akte" }));
    for (const p of soll.personen) if (!hat("person", p, "betrifft")) await kurz(() => dokumenteZuordnen(h, [docId], { type: "person", id: p }));
    if (absenderId && !hat("organisation", absenderId, "Absender")) await kurz(() => createLocalFamilyRelation(h, { fromType: "document", fromId: docId, toType: "organisation", toId: absenderId!, relationType: "Absender", source: "Private Akte", notes: null }));
  },
};
// Person/Akte umbenennen und entfernen (Gesamtplan 2.4, Klaus 01.12.): Umbenennen über den Kern des Klons (saveLocalStammRecord mit id:
// prüft Name und Doppelte, behält alle übrigen Angaben samt Steckbrief). Entfernen = archivieren wie „Beispielfamilie entfernen“; nur die
// Verknüpfungen zu diesem Eintrag werden gelöst – die Unterlagen bleiben. Akten einer entfernten Person werden gemeinsame Akten.
Object.assign(akten, {
  async umbenennen(id: string, name: string, rolle?: string) {
    const h = await browserVault(), r = (await readLocalVaultData(h)).records.find((x) => x.id === id && (x.recordType === "person" || x.recordType === "case"));
    if (!r) throw new Error("Der Eintrag wurde nicht gefunden.");
    const alt = stammLesen(r);
    await kurz(() => saveLocalStammRecord(h, { recordType: r.recordType as "person" | "case", id, angaben: { name, art: rolle === undefined ? alt.art : rolle, notiz: alt.notiz } }));
  },
  /** Wem eine Akte gehört (Person-Kennung oder null = allen). */
  async akteGehoert(id: string, person: string | null) {
    const h = await browserVault(); await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), am = new Date().toISOString();
    const a = akte as unknown as { relations: Array<{ id: string; fromType: string; fromId: string; toType: string; toId: string; relationType: string; createdAt: string; source: string | null; notes: string | null }> };
    const vorher = a.relations.find((x) => x.fromType === "case" && x.fromId === id && x.toType === "person")?.toId || null;
    if (vorher === person) return;
    a.relations = a.relations.filter((x) => !(x.fromType === "case" && x.fromId === id && x.toType === "person"));
    if (person) a.relations.push({ id: crypto.randomUUID(), fromType: "case", fromId: id, toType: "person", toId: person, relationType: "betrifft", createdAt: am, source: "Private Akte", notes: null });
    await akteNachAbgleichSchreiben(h, akte, revision, "Zusammenhang geändert", `${id}: ${person ? "gehört jetzt einer Person" : "gehört jetzt allen"} (Private Akte).`); });
  },
  /** Zwei Personen sind dieselbe (Klaus 01.12.: „Herr Nitzsche ist derselbe wie Klaus Nitzsche“): alle Verknüpfungen gehen an `nach`,
   *  doppelte fallen weg, `von` wird archiviert. Unterlagen, Akten und Steckbrief von `nach` bleiben unverändert. */
  async zusammenlegen(von: string, nach: string) {
    if (von === nach) return;
    const h = await browserVault(); await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), am = new Date().toISOString();
    type Rel = { fromType: string; fromId: string; toType: string; toId: string; relationType: string };
    const a = akte as unknown as { records: Array<{ id: string; recordType: string; status: string; updatedAt: string }>; relations: Rel[] };
    const r = a.records.find((x) => x.id === von && x.recordType === "person"), ziel = a.records.find((x) => x.id === nach && x.recordType === "person" && x.status !== "archiviert");
    if (!r || !ziel) throw new Error("Die Person wurde nicht gefunden.");
    for (const x of a.relations) { if (x.fromId === von) x.fromId = nach; if (x.toId === von) x.toId = nach; }
    const gesehen = new Set<string>();
    a.relations = a.relations.filter((x) => { if (x.fromId === x.toId) return false; const k = [x.fromType, x.fromId, x.toType, x.toId, x.relationType].join("|"); if (gesehen.has(k)) return false; gesehen.add(k); return true; });
    r.status = "archiviert"; r.updatedAt = am;
    await akteNachAbgleichSchreiben(h, akte, revision, "Personen zusammengelegt", `${von} in ${nach} zusammengelegt, Verknüpfungen übernommen (Private Akte).`); });
  },
  async entfernen(id: string) {
    const h = await browserVault(); await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), am = new Date().toISOString();
    const a = akte as unknown as { records: Array<{ id: string; recordType: string; status: string; updatedAt: string }>; relations: Array<{ fromId: string; toId: string }> };
    const r = a.records.find((x) => x.id === id && (x.recordType === "person" || x.recordType === "case"));
    if (!r) throw new Error("Der Eintrag wurde nicht gefunden.");
    r.status = "archiviert"; r.updatedAt = am;
    const vorher = a.relations.length;
    a.relations = a.relations.filter((x) => x.fromId !== id && x.toId !== id);
    await akteNachAbgleichSchreiben(h, akte, revision, r.recordType === "person" ? "Person entfernt" : "Akte entfernt", `${id} archiviert, ${vorher - a.relations.length} Verknüpfung(en) gelöst; Unterlagen unverändert (Private Akte).`); });
  },
});
// Umbenennen, Zuordnen der Akte, Zusammenlegen, Entfernen: ebenfalls nacheinander (siehe `sperre`).
for (const k of ["umbenennen", "akteGehoert", "zusammenlegen", "entfernen"] as const) { const f = (akten as unknown as Record<string, (...a: unknown[]) => Promise<unknown>>)[k]; (akten as unknown as Record<string, unknown>)[k] = (...a: unknown[]) => sperre(() => f.apply(akten, a)); }
type SteckbriefForm = { kontakt: PersonKontakt; ausweise: Steckbrief["ausweise"]; eintraege: Steckbrief["eintraege"] };
/** Drei Stände einer Liste zusammenführen: gelöscht ist, was im Formular weg ist; geändert je Feld nur, was sich gegenüber `start` unterscheidet;
 *  was inzwischen anderswo dazukam, bleibt; Neues aus dem Formular kommt hinten an. Fehlt eine Kennung im Speicher (alte Einträge bekommen beim
 *  Lesen jedes Mal eine neue), gilt gleicher Inhalt. */
function listeAbgleichen<E extends { id: string }>(ist: E[], start: E[], neu: E[]): E[] {
  const inhalt = (x: E) => JSON.stringify({ ...x, id: "" }), roh = (x: E) => x as unknown as Record<string, unknown>, frei = new Set(ist), paar = new Map<E, E>();
  for (const s of start) { const j = ist.find((x) => frei.has(x) && x.id === s.id) || ist.find((x) => frei.has(x) && !start.some((y) => y.id === x.id) && inhalt(x) === inhalt(s)); if (j) { frei.delete(j); paar.set(s, j); } }
  const aus = new Map<E, E | null>(ist.map((x) => [x, x])), hinten: E[] = [];
  for (const s of start) { const n = neu.find((x) => x.id === s.id), j = paar.get(s);
    if (!n) { if (j) aus.set(j, null); continue; }
    const anders = Object.keys({ ...s, ...n }).filter((k) => k !== "id" && JSON.stringify(roh(n)[k] ?? "") !== JSON.stringify(roh(s)[k] ?? ""));
    if (!anders.length) continue;
    if (j) aus.set(j, { ...j, ...Object.fromEntries(anders.map((k) => [k, roh(n)[k]])) } as E); else hinten.push(n); // anderswo gelöscht, hier geändert: das Getippte bleibt
  }
  for (const n of neu) if (!start.some((s) => s.id === n.id)) hinten.push(n);
  return [...[...aus.values()].filter((x): x is E => !!x), ...hinten];
}
// Steckbrief einer Person (0.9.4, Familienakte 2.28.75): Kontakt, Ausweise & Nummern, weitere Einträge. Lesen aus den Daten der Person,
// Speichern nur über den Kern des Klons (updateLocalPersonContact, updateLocalPersonSteckbrief – prüfen, säubern, Protokoll ohne Nummern).
// Foto eines Ausweises = Unterlage bei der Person (wie in der Familienakte: „Familie & persönliche Dokumente“, Verknüpfung „betrifft“).
Object.assign(akten, {
  steckbriefArten: AUSWEIS_ARTEN, kontaktFelder: KONTAKT_FELDER, kontaktBeschriftung: KONTAKT_BESCHRIFTUNG, ausweisStand, nummerVerdeckt,
  async steckbrief(id: string) {
    const { records } = await readLocalVaultData(await browserVault());
    const r = records.find((x) => x.id === id && x.recordType === "person");
    if (!r) return null;
    const d = (r.data || {}) as Record<string, unknown>, kontakt: PersonKontakt = {};
    for (const k of KONTAKT_FELDER) if (d[k]) kontakt[k] = String(d[k]);
    return { kontakt, steckbrief: steckbriefLesen(d) };
  },
  async kontaktSpeichern(id: string, kontakt: PersonKontakt) { await sperre(async () => { const h = await browserVault(); await kurz(() => updateLocalPersonContact(h, id, kontakt)); }); await personenAuffrischen(); },
  async steckbriefSpeichern(id: string, sb: Steckbrief) { await sperre(async () => { const h = await browserVault(); await kurz(() => updateLocalPersonSteckbrief(h, id, sb)); }); await personenAuffrischen(); },
  /** Schreiben je Angabe (0.9.58): `start` = Stand beim Öffnen des Formulars, `neu` = was jetzt darin steht. Geschrieben wird nur, was der Nutzer
   *  geändert hat, auf den jetzigen Stand; je Ausweis/Eintrag über seine Kennung. */
  async steckbriefAendern(id: string, start: SteckbriefForm, neu: SteckbriefForm) {
    await sperre(async () => {
      const h = await browserVault(), { records } = await readLocalVaultData(h), r = records.find((x) => x.id === id && x.recordType === "person");
      if (!r) throw new Error("Die Person wurde nicht gefunden.");
      const d = (r.data || {}) as Record<string, unknown>, kontakt: Record<string, string> = {}, sb = steckbriefLesen(d); let kNeu = false;
      const k0 = (start.kontakt || {}) as Record<string, string>, k1 = (neu.kontakt || {}) as Record<string, string>;
      for (const k of KONTAKT_FELDER) { kontakt[k] = d[k] ? String(d[k]) : ""; if ((k1[k] || "") !== (k0[k] || "") && (k1[k] || "") !== kontakt[k]) { kontakt[k] = k1[k] || ""; kNeu = true; } }
      const soll = { ausweise: listeAbgleichen(sb.ausweise, start.ausweise, neu.ausweise), eintraege: listeAbgleichen(sb.eintraege, start.eintraege, neu.eintraege) };
      if (JSON.stringify(soll) !== JSON.stringify(sb)) await kurz(() => updateLocalPersonSteckbrief(h, id, soll));
      if (kNeu) await kurz(() => updateLocalPersonContact(h, id, kontakt as PersonKontakt));
    });
    await personenAuffrischen();
  },
  async ausweisFoto(id: string, name: string, art: string, file: File) {
    const doc = await saveLocalDocument(await browserVault(), file, { category: "Familie & persönliche Dokumente", documentDate: null, notes: null, titel: `${art || "Ausweis"} – ${name}`, allowDuplicate: true, assignmentLinks: [{ toType: "person", toId: id, relationType: "betrifft" }] });
    return doc.id as string;
  },
});
// Beispielfamilie (0.7.3, Klaus 18.11.: „erfinde erst einmal Familienmitglieder, sodass ich die Unterteilung sehe“): nur auf ausdrücklichen
// Tipp. Vier erfundene Personen, je Person Akten, dazu gemeinsame Akten; die vorhandenen Unterlagen werden nach Bereich verteilt (Verknüpfungen,
// keine Kopien). Alles trägt die Quelle „Beispielfamilie“ und lässt sich mit „Beispielfamilie entfernen“ wieder herausnehmen (archiviert,
// Verknüpfungen gelöst) – die Unterlagen selbst bleiben unberührt.
const BEISPIEL = "Beispielfamilie";
const BEISPIEL_PERSONEN: Array<[string, string, string[]]> = [["Anna Beispiel", "ich", ["Persönliche Dokumente", "Arbeit"]], ["Bernd Beispiel", "Partner", ["Persönliche Dokumente", "Auto"]], ["Clara Beispiel", "Tochter", ["Schule"]], ["Paul Beispiel", "Sohn", ["Gesundheit"]]];
const BEISPIEL_GEMEINSAM = ["Haus & Wohnung", "Finanzen", "Versicherungen"];
Object.assign(akten, {
  async beispielDa() { const { records } = await readLocalVaultData(await browserVault()); return records.some((r) => r.source === BEISPIEL && lebt(r)); },
  async beispielAnlegen() {
    const h = await browserVault(), neu = async (recordType: "person" | "case", data: Record<string, string>) => (await createLocalFamilyRecord(h, { recordType, data: data as never, status: recordType === "case" ? "offen" : "aktiv", source: BEISPIEL, notes: "erfunden" })).id;
    const personen: Array<{ id: string; akten: Record<string, string> }> = [], rel: Array<[string, string, string, string, string]> = [];
    for (const [name, rolle, fach] of BEISPIEL_PERSONEN) { const id = await neu("person", { displayName: name, rolle }); const a: Record<string, string> = {}; for (const f of fach) { a[f] = await neu("case", { title: `${f} · ${name.split(" ")[0]}`, caseType: "Akte" }); rel.push(["case", a[f], "person", id, "betrifft"]); } personen.push({ id, akten: a }); }
    const gem: Record<string, string> = {}; for (const f of BEISPIEL_GEMEINSAM) gem[f] = await neu("case", { title: f, caseType: "Akte" });
    const docs = (await listLocalDocuments(h)).filter((d) => !d.aussortiert);
    docs.forEach((d, i) => {
      const b = d.category.toLocaleLowerCase("de"), p = personen[i % personen.length];
      const ziel = /haus|wohnung|energie|garten/.test(b) ? gem["Haus & Wohnung"] : /finanz|steuer|rente|einkäufe/.test(b) ? gem["Finanzen"] : /versicher/.test(b) ? gem["Versicherungen"] : /auto|motorrad/.test(b) ? personen[1].akten["Auto"]
        : /gesundheit/.test(b) ? personen[3].akten["Gesundheit"] : /arbeit/.test(b) ? personen[0].akten["Arbeit"] : p.akten["Persönliche Dokumente"] || p.akten["Schule"] || p.akten["Gesundheit"];
      rel.push(["document", d.id, "case", ziel, "gehört zu"]);
      const wem = /gesundheit/.test(b) ? personen[3] : /auto|motorrad/.test(b) ? personen[1] : /arbeit/.test(b) ? personen[0] : /haus|wohnung|finanz|versicher|energie|garten|steuer|rente|einkäufe/.test(b) ? null : p;
      if (wem) rel.push(["document", d.id, "person", wem.id, "betrifft"]);
    });
    await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), am = new Date().toISOString();
    (akte as unknown as { relations: unknown[] }).relations.push(...rel.map(([fromType, fromId, toType, toId, relationType]) => ({ id: crypto.randomUUID(), fromType, fromId, toType, toId, relationType, createdAt: am, source: BEISPIEL, notes: null })));
    await akteNachAbgleichSchreiben(h, akte, revision, "Beispielfamilie angelegt", `${BEISPIEL_PERSONEN.length} erfundene Personen, Akten und ${docs.length} Zuordnungen (nur Verknüpfungen).`); });
    return { personen: BEISPIEL_PERSONEN.length, unterlagen: docs.length };
  },
  async beispielEntfernen() {
    const h = await browserVault(); return registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), am = new Date().toISOString();
    const a = akte as unknown as { records: Array<{ id: string; source: string | null; status: string; updatedAt: string }>; relations: Array<{ source: string | null; fromId: string; toId: string }> };
    const weg = new Set(a.records.filter((r) => r.source === BEISPIEL).map((r) => r.id));
    for (const r of a.records) if (weg.has(r.id)) { r.status = "archiviert"; r.updatedAt = am; }
    a.relations = a.relations.filter((x) => x.source !== BEISPIEL && !weg.has(x.fromId) && !weg.has(x.toId));
    await akteNachAbgleichSchreiben(h, akte, revision, "Beispielfamilie entfernt", `${weg.size} erfundene Einträge archiviert, ihre Verknüpfungen gelöst; Unterlagen unverändert.`);
    return weg.size; });
  },
});
/** Ist ein Kalender verbunden, gehört jeder neu angelegte Termin auch dort hinein, wie bei „+ Termin“ im Kalender (bis 0.9.86 fehlte das hier, der Termin stand nur in der Akte; Gerätetest Klaus 01.01.2027). Danach liest die Glocke neu, sie schreibt ihn hinaus. */
const insKalender = () => (kalenderEinstLesen() ? true : undefined);
/** Wohin ein neuer Termin außer in die Akte noch geht („Gerätekalender · Familie“); leer = nirgends. Wer einen anlegen lässt, sagt es vorher: im Kalender des Geräts sehen ihn auch andere Apps. */
const kalenderZielText = () => { const e = kalenderEinstLesen(); return e ? `${kalenderAnbieterNamen[e.anbieter]}${e.kalenderName && e.anbieter !== "ics" ? ` · ${e.kalenderName}` : ""}` : ""; };
const terminNeu = () => { globalThis.dispatchEvent?.(new CustomEvent("privateakte:termin-neu")); };
// Termin zu einer echten Unterlage (0.7.0): Frist oder Aufgabe des Klons mit Bezug auf die Unterlage (references), wie „+ Eintrag“ im Kalender.
Object.assign(kalender, {
  ziel: kalenderZielText,
  async anlegen(e: { titel: string; tag: string; zeit: string | null; art: "deadline" | "task"; docId: string; privat?: boolean }) {
    const r = await createLocalScheduleBundle(await browserVault(), { recordType: e.art, title: e.titel, dueAt: e.tag, dueTime: e.zeit || null, kalenderEintragen: e.privat ? undefined : insKalender(), source: "Private Akte", ...(e.privat ? { familie: { privat: true } } : {}), references: [{ recordType: "document", id: e.docId, relationType: "betrifft" }] });
    terminNeu(); return r;
  },
});
// Portemonnaie (0.7.0, Klaus 17.11.: „neu, schlank“, 18.11.: „gleich im Tresor“): Geld rein / Geld raus, ohne Buchhaltung. Ein Posten ist
// ein Datensatz „payment“ des Registers (Titel, Betrag in Cent, Währung; dazu Richtung, Tag, wofür), damit im Backup und für die
// Familienakte lesbar. Der Bon ist eine Unterlage (Bereich „Einkäufe, Rechnungen & Garantien“), verknüpft payment → document „Beleg“.
// Rechnen: Betrag lesen/zeigen und Monatsbericht aus BookLedgerPro (klone/bookledger: money.js, kassenbuch.js – unverändert).
type Posten = { id: string; titel: string; cent: number; am: string; wofuer: string; bon: string | null; vomKonto: boolean };
const BON_BEREICH = "Einkäufe, Rechnungen & Garantien";
const geld = {
  euro: (cent: number) => formatEuro(cent),
  cent: (eingabe: string) => parseEuroToCents(eingabe),
  async posten(daten?: Stand): Promise<Posten[]> {
    const { records, relations } = daten || await readLocalVaultData(await browserVault());
    return records.filter((r) => r.recordType === "payment" && lebt(r) && (r.data as { portemonnaie?: boolean }).portemonnaie).map((r) => {
      const d = r.data as { title?: string; amountCents?: number; richtung?: string; am?: string; wofuer?: string; vomKonto?: boolean };
      return { id: r.id, titel: d.title || "", cent: (d.richtung === "rein" ? 1 : -1) * (d.amountCents || 0), am: d.am || r.createdAt.slice(0, 10), wofuer: d.wofuer || "", vomKonto: !!d.vomKonto,
        bon: relations.find((x) => x.fromType === "payment" && x.fromId === r.id && x.toType === "document")?.toId || null };
    }).sort((a, b) => a.am.localeCompare(b.am) || a.id.localeCompare(b.id));
  },
  async eintragen(e: { titel: string; cent: number; rein: boolean; wofuer: string; am: string; bon?: File | null; bonText?: string; vomKonto?: boolean }) {
    if (!Number.isInteger(e.cent) || e.cent <= 0) throw new Error("Bitte einen Betrag eintragen.");
    const h = await browserVault();
    let bon: string | null = null;
    if (e.bon) bon = (await saveLocalDocument(h, e.bon, { category: BON_BEREICH, documentDate: e.am, notes: `Bon aus dem Portemonnaie – ${formatEuro(e.cent)}${e.wofuer ? " · wofür: " + e.wofuer : ""}`, titel: `Bon ${e.titel}`.slice(0, 200), textAuszug: e.bonText || null })).id;
    const r = await createLocalFamilyRecord(h, { recordType: "payment", status: "aktiv", source: "Portemonnaie", notes: null,
      data: { title: e.titel.slice(0, 200), amountCents: e.cent, currency: "EUR", portemonnaie: true, richtung: e.rein ? "rein" : "raus", am: e.am, wofuer: e.wofuer.slice(0, 120), vomKonto: !!e.vomKonto } as never });
    if (bon) await createLocalFamilyRelation(h, { fromType: "payment", fromId: r.id, toType: "document", toId: bon, relationType: "Beleg", source: "Portemonnaie", notes: null });
    return { id: r.id, bon };
  },
  /** Posten herausnehmen: im Register „archiviert“ (nicht gelöscht); der Bon bleibt als Unterlage. */
  async entfernen(id: string) {
    const h = await browserVault(); await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h);
    const r = (akte as unknown as { records: Array<{ id: string; status: string; updatedAt: string }> }).records.find((x) => x.id === id); if (!r) return;
    r.status = "archiviert"; r.updatedAt = new Date().toISOString();
    await akteNachAbgleichSchreiben(h, akte, revision, "Posten herausgenommen", `${id}: im Portemonnaie herausgenommen (archiviert).`); });
  },
};
// Bank im Portemonnaie (0.8.0, Klaus 18.11.: zweites Fach neben dem Bargeld). Jedes Konto frei angelegt (Bank, Kontoname, IBAN freiwillig,
// Anfangssaldo, Verfahren); Konto = Datensatz `object` mit Merkmal `bankkonto`, Umsatz = `payment` mit Merkmal `bank`, der eingelesene
// Kontoauszug = Unterlage („Finanzen & Konten“) mit `payment → document „Kontoauszug“`. Lesen und Rechnen aus BookLedgerPro (Klon mit Pin):
// MT940/CAMT `bankimport.js`, CSV/Excel `bankCsv.js` + `xlsxZeilen.js`, PDF `auszugText.js`, Monatsdatei `portemonnaieImport.js`.
type Konto = { id: string; bank: string; name: string; iban: string; anfangCent: number; anfangAm: string; verfahren: string; csv: Record<string, unknown> | null; karten: string[] };
type Umsatz = { id: string; konto: string; am: string; cent: number; titel: string; gegen: string; zurKasse: boolean; auszug: string | null };
type Gelesen = { format: string | null; konto: string; saldoStartCent: number | null; saldoEndeCent: number | null; umsaetze: Array<{ valuta: string; buchung?: string; betragCent: number; richtung: string; zweck: string; gegen: string; unsicher?: boolean; grund?: string }>; saldoStimmt?: boolean; /** mehrere Lesarten der Kontostände gehen auf: fragen */ saldoFrage?: Array<{ saldoStartCent: number; saldoEndeCent: number }> | null; /** am Kontostand fehlt das Minus, nur so geht es auf */ saldoHergeleitet?: unknown; /** für die Antwort auf `saldoFrage` */ text?: string };
const VERFAHREN = ["hand", "csv", "camt", "mt940", "pdf", "excel"] as const;
async function registerAendern(id: string, aendern: (d: Record<string, unknown>) => void, was: string) {
  const h = await browserVault(); await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h);
  const r = (akte as unknown as { records: Array<{ id: string; data: Record<string, unknown>; updatedAt: string }> }).records.find((x) => x.id === id);
  if (!r) throw new Error("Nicht gefunden.");
  aendern(r.data); r.updatedAt = new Date().toISOString();
  await akteNachAbgleichSchreiben(h, akte, revision, was, `${id}: ${was}`); });
}
/** Nur die letzten vier Ziffern, nie eine ganze Kartennummer. */
const kartenLesen = (v: unknown): string[] => [...new Set((Array.isArray(v) ? v : String(v || "").split(/[,;\s]+/)).map((x) => String(x).replace(/\D/g, "").slice(-4)).filter((x) => x.length === 4))].slice(0, 12);
/** Kontoauszug als PDF (0.9.92): mit Zeilen und Spalten gelesen; geht die Rechnung so nicht auf, noch einmal wie bis 0.9.91. Es gilt die Lesart, die zu den Kontoständen passt. */
async function auszugPdf(datei: File): Promise<Gelesen | null> {
  const lies = (t: string): Gelesen | null => { if (!t) return null; const g = leseAuszugText(t) as unknown as Gelesen; /* beiden Kontoständen fehlt das Minus, nur so geht es auf: nie still sicher */ if (g.saldoHergeleitet && !(globalThis as { __hergeleitetAlt?: boolean }).__hergeleitetAlt /* nur Gegenprobe */) for (const u of g.umsaetze) { u.unsicher = true; u.grund ||= "Vorzeichen: Kontostand ohne Minus gedruckt"; } return { ...g, text: t }; }, wert = (g: Gelesen | null) => !g?.umsaetze.length ? -1 : (g.saldoStimmt ? 1e6 : 0) + g.umsaetze.filter((u) => u.betragCent !== null && u.betragCent !== undefined).length * 10 - g.umsaetze.filter((u) => u.unsicher).length;
  if ((globalThis as { __auszugAlt?: boolean }).__auszugAlt /* nur Gegenprobe */) return lies((await textLesen(datei)).text);
  let best = lies(await auszugText(datei)), fehler: unknown = null; if (best?.saldoStimmt) return best;
  for (const weg of [() => pdfZeilen(datei, 60), async () => (await textLesen(datei)).text]) { const g = await weg().then(lies).catch((e) => { fehler = e; return null; }); if (wert(g) > wert(best)) best = g; }
  if (!best && fehler) throw fehler; return best;
}
type NachrechnenAuszug = { dok: string; name: string; konto: string; von: string; bis: string; saldoEndeCent: number | null; pruefung: AuszugPruefung; umsaetze: Gelesen["umsaetze"] };
const bank = {
  VERFAHREN,
  /** Der Nutzer hat gesagt, welcher Kontostand stimmt: mit dieser Antwort noch einmal rechnen. */
  auszugAntwort(text: string, antwort: { startCent: number; endeCent: number }) { const g = { ...(leseAuszugText(text, antwort) as unknown as Gelesen), text }; return { gelesen: g, pruef: pruefeBankauszug(g) }; },
  /** „Auszüge nachrechnen“ (0.9.92, Fund von Klaus): schon eingelesene Kontoauszüge mit dem heutigen Leser noch einmal lesen und mit den Umsätzen daraus vergleichen. Ändert nichts. */
  async auszuegePruefen(stand?: (i: number, n: number) => void, abbruch?: () => boolean): Promise<{ auszuege: NachrechnenAuszug[]; gelesen: number; offen: number }> {
    const h = await browserVault(), { records, relations, documents } = await readLocalVaultData(h), konten = new Map((await this.konten()).map((k) => [k.id, k])), je = new Map<string, typeof records>();
    for (const x of relations) { if (x.fromType !== "payment" || x.toType !== "document" || x.relationType !== "Kontoauszug") continue; const r = records.find((y) => y.id === x.fromId); if (r && lebt(r) && (r.data as { bank?: boolean }).bank) je.set(x.toId, [...(je.get(x.toId) || []), r]); }
    const aus: NachrechnenAuszug[] = []; let gelesen = 0, offen = 0, i = 0;
    for (const [dok, l] of je) { if (abbruch?.()) break; stand?.(++i, je.size); const d = documents.find((x) => x.id === dok && !x.aussortiert), konto = konten.get(String((l[0].data as { konto?: string }).konto || "")); if (!d || !konto) { offen++; continue; }
      try { const r = await this.lesen(await readLocalDocumentFile(h, dok), konto), g = r.gelesen || (r.tabelle?.gemerkt ? this.tabelleLesen(r.tabelle.eingabe, r.tabelle.einstellung).gelesen : null); if (!g?.umsaetze.length) { offen++; continue; } gelesen++;
        const p = auszugVergleichen(l.map((x) => { const e = x.data as Record<string, unknown>; return { id: x.id, am: String(e.gebucht || e.am || ""), cent: (e.richtung === "rein" ? 1 : -1) * (Number(e.amountCents) || 0), titel: String(e.title || ""), gegen: String(e.bankText || e.bankGegen || e.gegen || ""), fest: !!e.paar }; }), g), tage = g.umsaetze.map((u) => u.buchung || u.valuta).filter(Boolean).sort();
        if (p.vorschlaege.length || p.fehlen) aus.push({ dok, name: d.titel || d.originalName, konto: konto.id, von: tage[0] || "", bis: tage[tage.length - 1] || "", saldoEndeCent: g.saldoEndeCent, pruefung: p, umsaetze: g.umsaetze }); } catch { offen++; } }
    return { auszuege: aus, gelesen, offen };
  },
  async konten(): Promise<Konto[]> {
    const { records } = await readLocalVaultData(await browserVault());
    return records.filter((r) => r.recordType === "object" && lebt(r) && (r.data as { bankkonto?: boolean }).bankkonto).map((r) => {
      const d = r.data as Record<string, unknown>;
      return { id: r.id, bank: String(d.bank || ""), name: String(d.kontoname || ""), iban: String(d.iban || ""), anfangCent: Number(d.anfangCent) || 0,
        anfangAm: String(d.anfangAm || r.createdAt.slice(0, 10)), verfahren: String(d.verfahren || "hand"), csv: (d.csv as Record<string, unknown>) || null, karten: kartenLesen(d.karten) };
    }).sort((a, b) => a.id.localeCompare(b.id));
  },
  async kontoAnlegen(e: { bank: string; name: string; iban?: string; anfangCent?: number; anfangAm?: string; verfahren?: string; karten?: string }) {
    const bankName = e.bank.trim(), name = e.name.trim() || (bankName ? "Girokonto" : "");
    if (!name) throw new Error("Bitte dem Konto einen Namen geben, ein Kürzel reicht.");
    const iban = (e.iban || "").replace(/\s/g, "").toUpperCase();
    const r = await createLocalFamilyRecord(await browserVault(), { recordType: "object", status: "aktiv", source: "Portemonnaie", notes: null,
      data: { title: [bankName, name].filter(Boolean).join(" · ").slice(0, 200), bankkonto: true, bank: bankName.slice(0, 80), kontoname: name.slice(0, 80), iban: iban.slice(0, 34),
        anfangCent: Number.isInteger(e.anfangCent) ? e.anfangCent : 0, anfangAm: e.anfangAm || new Date().toISOString().slice(0, 10),
        verfahren: (VERFAHREN as readonly string[]).includes(e.verfahren || "") ? e.verfahren : "hand", csv: null, ...(kartenLesen(e.karten).length ? { karten: kartenLesen(e.karten) } : {}) } as never });
    return r.id;
  },
  async kontoAendern(id: string, teil: Partial<{ bank: string; name: string; iban: string; anfangCent: number; verfahren: string; csv: Record<string, unknown> | null; karten: string }>) {
    await registerAendern(id, (d) => {
      if (teil.bank != null) d.bank = teil.bank.trim().slice(0, 80);
      if (teil.name != null) d.kontoname = teil.name.trim().slice(0, 80);
      if (teil.bank != null || teil.name != null) d.title = [d.bank, d.kontoname].filter(Boolean).join(" · ");
      if (teil.karten != null) d.karten = kartenLesen(teil.karten);
      if (teil.iban != null) d.iban = teil.iban.replace(/\s/g, "").toUpperCase().slice(0, 34);
      if (teil.anfangCent != null) d.anfangCent = teil.anfangCent;
      if (teil.verfahren != null && (VERFAHREN as readonly string[]).includes(teil.verfahren)) d.verfahren = teil.verfahren;
      if (teil.csv !== undefined) d.csv = teil.csv;
    }, "Bankkonto geändert");
  },
  /** Konto herausnehmen: im Register „archiviert“ (nicht gelöscht); seine Umsätze und Kontoauszüge bleiben, wie sie sind. */
  async kontoEntfernen(id: string) {
    const h = await browserVault(); await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h);
    const r = (akte as unknown as { records: Array<{ id: string; status: string; updatedAt: string; data: { bankkonto?: boolean } }> }).records.find((x) => x.id === id);
    if (!r || !r.data?.bankkonto) throw new Error("Konto nicht gefunden.");
    r.status = "archiviert"; r.updatedAt = new Date().toISOString();
    await akteNachAbgleichSchreiben(h, akte, revision, "Bankkonto herausgenommen", `${id}: im Portemonnaie herausgenommen (archiviert), Umsätze bleiben.`); });
  },
  async umsaetze(): Promise<Umsatz[]> {
    const { records, relations } = await readLocalVaultData(await browserVault());
    return records.filter((r) => r.recordType === "payment" && lebt(r) && (r.data as { bank?: boolean }).bank).map((r) => {
      const d = r.data as Record<string, unknown>;
      return { id: r.id, konto: String(d.konto || ""), am: String(d.am || r.createdAt.slice(0, 10)), cent: (d.richtung === "rein" ? 1 : -1) * (Number(d.amountCents) || 0),
        titel: String(d.title || ""), gegen: String(d.gegen || ""), zurKasse: !!d.zurKasse,
        auszug: relations.find((x) => x.fromType === "payment" && x.fromId === r.id && x.toType === "document")?.toId || null };
    }).sort((a, b) => a.am.localeCompare(b.am) || a.id.localeCompare(b.id));
  },
  async eintragen(kontoId: string, e: { titel: string; cent: number; rein: boolean; am: string; gegen?: string; zurKasse?: boolean }) {
    if (!Number.isInteger(e.cent) || e.cent <= 0) throw new Error("Bitte einen Betrag eintragen.");
    const r = await createLocalFamilyRecord(await browserVault(), { recordType: "payment", status: "aktiv", source: "Portemonnaie", notes: null,
      data: { title: e.titel.slice(0, 200), amountCents: e.cent, currency: "EUR", bank: true, konto: kontoId, richtung: e.rein ? "rein" : "raus", am: e.am,
        gegen: (e.gegen || "").slice(0, 120), zurKasse: !!e.zurKasse, schluessel: umsatzSchluessel({ buchung: e.am, betragCent: e.cent, richtung: e.rein ? "einnahme" : "ausgabe", zweck: e.titel }, kontoId) } as never });
    return r.id;
  },
  async zurKasse(id: string, an: boolean) { await registerAendern(id, (d) => { d.zurKasse = an; }, an ? "Umsatz als Barabhebung markiert" : "Barabhebung aufgehoben"); },
  /** Datei lesen, noch nichts übernehmen. Ergebnis: Auszug (MT940/CAMT), Tabelle (CSV/Excel, mit Zuordnung) oder PDF-Vorschlag. */
  async lesen(datei: File, konto: Konto | null): Promise<{ art: "auszug" | "tabelle" | "pdf" | "leer"; gelesen?: Gelesen; pruef?: ReturnType<typeof pruefeBankauszug>; tabelle?: { eingabe: string | string[][]; einstellung: Record<string, unknown>; kopf: string[]; beispiele: string[][]; gemerkt: boolean } }> {
    const bytes = new Uint8Array(await datei.arrayBuffer());
    const tabelle = (eingabe: string | string[][]) => {
      const g = errateCsv(eingabe) as { einstellung: Record<string, unknown>; kopf: string[]; beispiele: string[][] };
      const gemerkt = !!konto?.csv && passtEinstellung(konto.csv, eingabe);
      return { art: "tabelle" as const, tabelle: { eingabe, einstellung: gemerkt ? structuredClone(konto!.csv!) : g.einstellung, kopf: g.kopf, beispiele: g.beispiele, gemerkt } };
    };
    if (bytes[0] === 0x50 && bytes[1] === 0x4b) return tabelle((await xlsxZeilen(bytes)).zeilen);
    if (bytes[0] === 0xd0 && bytes[1] === 0xcf) throw new Error("Alte Excel-Datei (.xls): bitte in Excel als .xlsx oder CSV speichern.");
    if (istPdf(datei)) {
      const g = await auszugPdf(datei);
      if (!g || !g.umsaetze.length) return { art: "leer" };
      return { art: "pdf", gelesen: g, pruef: pruefeBankauszug(g) };
    }
    const text = textAusBytes(bytes), g = parseBankauszug(text) as Gelesen;
    if (g.format === "MT940" || g.format === "CAMT") return { art: "auszug", gelesen: g, pruef: pruefeBankauszug(g) };
    if (istCsvText(text)) return tabelle(text);
    return { art: "leer" };
  },
  /** Bildschirmfotos der Bank-App (0.9.92): nur ein Vorschlag, gelesen auf dem Gerät. Ein Bild, das sich nicht lesen lässt, hält die anderen nicht auf. */
  async fotosLesen(dateien: File[], schritt?: (nr: number, von: number) => void): Promise<{ zeilen: SchirmUmsatz[]; leer: number }> {
    const jetzt = new Date(), heute = `${jetzt.getFullYear()}-${String(jetzt.getMonth() + 1).padStart(2, "0")}-${String(jetzt.getDate()).padStart(2, "0")}`, bilder: SchirmUmsatz[][] = []; let leer = 0;
    for (const [i, f] of dateien.entries()) { schritt?.(i + 1, dateien.length); const l = await schirmWorte(f).then((b) => schirmLesen({ ...b, ...aufnahmeTag(f.name, f.lastModified, heute) })).catch(() => []); if (l.length) bilder.push(l); else leer++; }
    return { zeilen: schirmeVerbinden(bilder), leer };
  },
  tabelleLesen(eingabe: string | string[][], einstellung: Record<string, unknown>) {
    const g = leseBankCsv(eingabe, einstellung) as Gelesen & { fehler: string[]; uebersprungen: unknown[] };
    return { gelesen: g, pruef: pruefeBankauszug({ ...g, format: "CSV" }), fehler: pruefeZuordnung(einstellung) as string[] };
  },
  DATUMSFORMEN: DATUMSFORMEN as string[],
};
// Kopie an einem zweiten Ort (Klaus 18.11., Pro-Akte: SD-Karte, Festplatte): der „Zweite Ort“ der Familienakte, unverändert –
// verschlüsselt mit dem Passwort, von selbst auf den neuesten Stand, sobald sich etwas geändert hat (höchstens einmal am Tag, dazu
// beim Öffnen der App und auf Tipp). Fehlt der Ort (Karte, Festplatte nicht da), läuft alles am Hauptort weiter. Einlesen geht
// über „Backup einlesen“ (der Ordner der Kopie lässt sich direkt wählen).
/** „Nicht erreichbar“ ist ein ruhiger Hinweis (0.9.37), rot erst nach 7 Tagen. Ein Ergebnis aus einer Fassung vor 2.28.102 (Klon) trägt die Marke
 *  `nichtErreichbar` noch nicht, nur den Satz – Klaus sah darum am 07.12. rot „… nicht gelungen: … nicht erreichbar“. Hier nachgetragen (0.9.39). */
export function letzteLesen(l: Letzte): Letzte {
  if (!l || l.ok || l.nichtErreichbar || !/nicht erreichbar/i.test(l.grund || "")) return l;
  return { ...l, nichtErreichbar: true };
}
/** Was seit der letzten gelungenen Sicherung dazugekommen ist (0.9.70; am Tablet stand grün „Deine Akte ist sicher“, obwohl seitdem 556 Unterlagen neu waren: die Ampel sah nur auf die Uhrzeit).
 *  Verglichen wird der Stand des Registers mit dem Fingerabdruck der Sicherung. Gezählt wird ab dem Register-Stand beim BEGINN der Sicherung: was während des Laufs dazukam, ist nicht dabei. */
export type SeitSicherung = { neu: number; geaendert: boolean; /** Unterlagen in der Akte, in demselben Augenblick gezählt wie `neu` */ gesamt?: number };
async function seitSicherung(gelungen: Letzte): Promise<SeitSicherung> {
  const akte = await browserVault(), d = await readLocalVaultData(akte), da = d.documents.filter((x) => !x.aussortiert);
  if (!gelungen) return { neu: da.length, geaendert: d.documents.length + d.records.length > 0, gesamt: da.length };
  const jetzt = aktenStand({ ...await getVaultSummary(akte), recordCount: d.records.length }); if (jetzt === gelungen.fingerabdruck) return { neu: 0, geaendert: false, gesamt: da.length };
  const beginn = Date.parse(String(gelungen.fingerabdruck || "").split("|")[0]), ab = Number.isFinite(beginn) ? beginn : Date.parse(gelungen.zeit);
  return { neu: da.filter((x) => Date.parse(x.addedAt) > ab).length, geaendert: true, gesamt: da.length };
}
const ungesichert = (n: number) => `${n} ${n === 1 ? "Unterlage" : "Unterlagen"}`;
/** Nie zwei Sicherungen zugleich (0.9.70, am Tablet lagen zwei angefangene Ordner nebeneinander): der Klon sperrt nur je Seite, ein zweites Fenster schrieb gleichzeitig, und beide räumten einander weg.
 *  Die Sperre gilt über alle Fenster; lädt die Seite neu, gibt der Browser sie frei. Belegt: null. */
const SICHERN_SPERRE = "pa-sicherung-lauf"; let sichernBelegt = false;
async function sicherAllein<T>(f: () => Promise<T>): Promise<T | null> {
  if ((globalThis as { __sicherAlleinAlt?: boolean }).__sicherAlleinAlt) return f(); // Schalter: Gegenprobe
  if (typeof navigator !== "undefined" && navigator.locks) return await navigator.locks.request(SICHERN_SPERRE, { ifAvailable: true }, async (l) => l ? await f() : null) as T | null;
  if (sichernBelegt) return null; sichernBelegt = true; try { return await f(); } finally { sichernBelegt = false; }
}
/** Der Speicher wechselt nie mitten in einer Sicherung: der Klon schrieb das „gelungen“ des alten Laufs in die neue Einrichtung – grün, obwohl am neuen Speicher nichts lag. */
const LAEUFT_GERADE = "Es läuft gerade eine Sicherung. Ist sie fertig, kannst du den Speicher wechseln.";
async function wechselAllein<T>(f: () => Promise<T>): Promise<T> { const r = await sicherAllein(async () => ({ w: await f() })); if (!r) throw new Error(LAEUFT_GERADE); return r.w; }
/** Der lesbare Hinweis im Kopf entstand beim Einrichten und nannte die Familienakte (0.9.70). Nur dieser Satz ändert sich; Schlüssel und Passwort bleiben. */
async function kopfNachziehen() {
  try { const z = await zweiterOrtLesen(), alt = z?.kopf?.hinweis; if (!z?.kopf || !alt || BACKUP_NAMEN.app === "Familienakte" || !alt.includes("der Familienakte")) return;
    await laufwerkTx("handles", "readwrite", (s) => s.put({ ...z, kopf: { ...z.kopf, hinweis: alt.replace("der Familienakte", BACKUP_NAMEN.derApp) } }, "zweiter-ort-einstellung")); } catch { /* nur ein Satz, die Sicherung geht vor */ }
}
let geaendertAm: string | null = null; // letzte Änderung an der Akte, nur gebraucht, wenn hier kein Speicher gewählt ist und ein anderes Gerät gesichert hat
const kopie = {
  kann: () => geraetKann().ordner,
  /** Hat ein anderes, abgeglichenes Gerät in den letzten 14 Tagen vollständig gesichert? Dann mahnt dieses nicht (0.9.85). */
  dort: () => dortJetzt(),
  /** Wirft, wenn sich die Einrichtung nicht lesen lässt: das heißt nicht „kein Speicher gewählt“ (sonst entstand eine zweite Einrichtung mit neuem Passwort). `seit: null` = der Stand der Akte war nicht lesbar. */
  async lesen() { const { z, fehler } = await zweiterOrtLesenGeprueft(); if (fehler) throw fehler; geaendertAm = !z && dortJetzt() ? await browserVault().then(getVaultSummary).then((x) => x.updatedAt || null).catch(() => null) : null; return z ? { name: z.name, ort: z.ort, seit: await seitSicherung(z.letzteGelungen).catch(() => null), letzte: letzteLesen(z.letzte), letzteGelungen: z.letzteGelungen, geraet: z.geraet?.letzte || null, geraetAusgelassen: z.geraet?.ausgelassen || "", angelegt: z.angelegt || null, verschluesselt: z.verschluesselt, schluessel: Boolean(z.schluessel && z.kopf), unterbrochen: await sicherungUnterbrochen().catch(() => false), pausiert: sicherungPausiert(), abstand: abstandVon(z) } : null; },
  /** Wie oft von selbst (0.9.92, Regeln der Familienakte 2.28.169): Auswahl, ab wann die nächste beginnt (null = nie oder schon fällig), ob gleich gesichert wird, ohne den Abstand abzuwarten. */
  abstaende: ABSTAENDE, vieleNeu: VIELE_NEU, handTage: HAND_ERINNERN_TAGE, abstandSetzen: (wert: Abstand) => abstandSetzen(wert), gleich: (a: Abstand, neu: number) => gleichSichern(abstandVon({ abstand: a }), neu),
  naechste(k: { abstand: Abstand; letzte: Letzte; letzteGelungen: Letzte } | null) { const g = k?.letzteGelungen, ab = k && g && k.letzte?.ok && !inDerZukunft(g.zeit, Date.now()) ? naechsteAb(g.zeit, abstandVon(k)) : null; return ab && ab > Date.now() ? ab : null; },
  /** Bremse (29.12.2026): wurde ein Lauf nicht beendet (App geschlossen, vom System beendet), beginnt vier Stunden lang nichts von selbst; „Jetzt sichern“ geht immer. */
  darfVonSelbst: () => darfVonSelbst(),
  /** Sicherung beim Verlassen (0.9.81, Regeln der Familienakte 2.28.152): liegt nur ein Fenster von Android davor (Ordner, Passwort)? War zehn Minuten lang Ruhe? Beim Öffnen wird nur aufgeräumt. */
  fensterOffen: () => androidFensterOffen(), ruhig: (seit: number) => ruhigGenug(seit, Date.now()), aufraeumen: () => halbeKopienAufraeumen(),
  /** Ein Satz für die Karte „Deine Akte ist sicher“ (0.9.37): die Ampel des Klons – grün, ruhiger Hinweis (Speicher nicht eingesteckt) oder rot. */
  ampel(k: Parameters<typeof this.ampelHier>[0]) {
    const a = this.ampelHier(k), schaden = !!(k?.letzte && !k.letzte.ok && k.letzte.quelle === "sonst") || !!k?.letzte?.fehlen || !!k?.letzteGelungen?.fehlen; // nicht lesbar oder es fehlten schon Dateien: kein altes Datum, bleibt rot, auch wenn gerade der Speicher fehlt
    return schaden ? a : ampelMitGeraeten(a, dortJetzt(), geaendertAm);
  },
  ampelHier(k: { name: string; letzte: Letzte; letzteGelungen: Letzte; geraet?: { ok: boolean; zeit: string } | null; angelegt?: string | null; seit?: SeitSicherung | null; unterbrochen?: boolean; pausiert?: boolean; /** aus der App (SicherungsZiel.java): ist das Ziel da? */ stand?: string; wo?: string; ordner?: string; abstand?: Abstand } | null) {
    const abstand = abstandVon(k), hand = abstand === "hand", rotAb = rotNachTagen(abstand) ?? Infinity; // nur von Hand: das Alter allein wird nie rot
    const a = sicherungsAmpel({ eingerichtet: Boolean(k), abstand, name: k?.wo || k?.name, letzte: letzteLesen(k?.letzte || null), letzteGelungen: k?.letzteGelungen || null, angelegt: k?.angelegt || null, unterbrochen: !!k?.unterbrochen, pausiert: !!k?.pausiert, geraetOk: k?.geraet?.ok && !(k.geraet as { fehlen?: number }).fehlen ? k.geraet.zeit : null, jetzt: Date.now(), ...(k?.seit === null ? { stand: null } : {}) }); // Stand der Akte nicht lesbar: nie grün (Kern der FA)
    // 0.9.70: nie grün, solange etwas ungesichert ist – der Satz nennt die Zahl
    // Das Ziel ist nicht da und etwas ist ungesichert: der Satz nennt den wirklichen Grund und führt zum passenden Knopf
    const offen = !!k?.stand && k.stand !== "da" && (!k.letzteGelungen || !!k.seit?.geaendert || !!(k.letzte && !k.letzte.ok)), neu = k?.seit?.neu || 0, rest = neu ? ` ${ungesichert(neu)} ${neu === 1 ? "ist" : "sind"} noch nicht gesichert.` : " Die letzten Änderungen sind noch nicht gesichert.";
    if (k && offen) { const [platte, ...pfad] = (k.wo || k.name).split(" · "), ordner = pfad.join(" · ") || k.name;
      if (k.stand === "speicher_fehlt") return { stufe: a.stufe === "rot" ? "rot" as const : "hinweis" as const, ziel: "jetzt" as const, satz: `„${platte}“ ist nicht eingesteckt.${rest}${hand ? " Bitte einstecken, dann „Jetzt sichern“ tippen." : " Die Akte holt es nach, sobald der Speicher wieder da ist und die App offen ist."}` };
      if (k.stand === "ordner_fehlt") return { stufe: "rot" as const, ziel: "anderer" as const, satz: `Auf „${platte}“ gibt es den Ordner „${ordner}“ nicht mehr.${rest}` };
      if (k.stand === "freigabe_fehlt") return { stufe: "rot" as const, ziel: "anderer" as const, satz: `Android erlaubt der Akte den Ordner „${ordner}“ auf „${platte}“ nicht mehr.${rest} Bitte den Ordner neu wählen.` }; }
    const s = k?.seit;
    if (k?.unterbrochen || k?.pausiert) return a; // „Die letzte Sicherung wurde unterbrochen · Jetzt sichern“
    if (!k?.letzteGelungen || !s?.geaendert || a.stufe === "rot" || inDerZukunft(k.letzteGelungen.zeit, Date.now())) return a;
    // 0.9.81: beginnt beim Verlassen nie eine Sicherung (Android lässt sie nicht zu, der Speicher fehlt still …), gibt es keinen gescheiterten Lauf, der rot würde. Nach einer Woche mit Änderungen (bei größerem Abstand später) sagt es die Akte trotzdem deutlich, „nur von Hand“ nach einem Monat ruhig.
    const tage = Math.floor((Date.now() - Date.parse(k.letzteGelungen.zeit)) / 864e5);
    if (tage >= (hand ? HAND_ERINNERN_TAGE : rotAb)) return { stufe: hand ? "hinweis" as const : "rot" as const, ziel: "jetzt" as const, satz: `Seit ${tage} Tagen nicht gesichert${s.neu ? `, ${ungesichert(s.neu)} seither neu` : ""}. Bitte „Jetzt sichern“ tippen.` };
    if (k.letzte && !k.letzte.ok) return s.neu ? { ...a, satz: `${a.satz} ${ungesichert(s.neu)} ${s.neu === 1 ? "ist" : "sind"} noch nicht gesichert.` } : a;
    const wann = / gesichert (heute \d\d:\d\d|gestern \d\d:\d\d|vor \d+ Tagen)/.exec(a.satz)?.[1], zuletzt = wann ? ` (${wann})` : "";
    return { stufe: "hinweis" as const, ziel: "jetzt" as const, satz: s.neu ? `${ungesichert(s.neu)} seit der letzten Sicherung${zuletzt} neu · Jetzt sichern` : `Seit der letzten Sicherung${zuletzt} hat sich etwas geändert · Jetzt sichern` };
  },
  /** `ohneLauf`: nur einrichten; die erste Sicherung startet dann die Oberfläche, mit sichtbarem Stand. */
  einrichten(passwort: string, fassung: string, einwand?: Einwand, ohneLauf = false) { return wechselAllein(async () => {
    const handle = await speicherWaehlen(ortWaehlen, einwand);
    const r = await zweiterOrtEinrichten({ handle, verschluesselt: true, passwort, modus: "sichern", appVersion: fassung });
    const lauf = ohneLauf ? null : await zweiterOrtSichern(await browserVault(), fassung, { auto: false });
    return { name: r.ort.name, notfall: r.notfall, blattName: notfallblattName(), notfallblatt: r.notfall ? notfallblattText({ notfall: r.notfall, createdAt: new Date().toISOString(), ordner: `Private Akte, Sicherung auf „${r.ort.name}“`, appVersion: fassung }) : null, lauf };
  }); },
  /** „Anderen Speicher wählen“ (0.9.39, Klaus 07.12.: verlangte ein neues Passwort und ein neues Notfallblatt): nur der Ort wechselt. Kennung,
   *  Kopf der Sicherung und gemerkter Schlüssel bleiben – also dasselbe Passwort und derselbe Notfallschlüssel. Ohne gemerkten Schlüssel
   *  (ältere oder lesbare Einrichtung) geht es nur mit neuem Passwort (`null`). */
  umziehen(fassung: string, einwand?: Einwand, ohneLauf = false) { return wechselAllein(async () => {
    const z = await zweiterOrtLesen();
    if (!z || !z.verschluesselt || !z.kopf || !z.schluessel || z.modus !== "sichern") return null;
    const handle = await speicherWaehlen(ortWaehlen, einwand);
    // Der Ort wird über das Einrichten des Klons gewechselt (seine Prüfungen: kein Pro-Tresor, nicht derselbe Datenträger; er merkt den Ort und
    // hält ihn für die Sitzung) – ohne neues Geheimnis; gleich danach bekommt die Einrichtung ihren Kopf und Schlüssel zurück.
    const r = await zweiterOrtEinrichten({ handle, verschluesselt: false, passwort: null, modus: "sichern", appVersion: fassung });
    const neu: ZweiterOrt = { ...r.ort, kennung: z.kennung, verschluesselt: true, kopf: z.kopf, schluessel: z.schluessel };
    try { await laufwerkTx("handles", "readwrite", (s) => s.put(neu, "zweiter-ort-einstellung")); }
    catch (e) { await zweiterOrtBeenden(); throw e; } // nie unverschlüsselt weiter
    window.dispatchEvent(new Event("familienakte:zweiter-ort"));
    const lauf = ohneLauf ? null : await zweiterOrtSichern(await browserVault(), fassung, { auto: false });
    return { name: neu.name, lauf };
  }); },
  /** `stand`: was gerade geschieht (Datei, Menge, Restzeit); `zielFehlt`: der gewählte Speicher ist gescheitert – gemeldet, bevor die Kopie auf dem Gerät beginnt. */
  async sichern(fassung: string, auto: boolean, stand?: (s: LaufStand) => void, zielFehlt?: (zweit: LaufErgebnis["zweit"]) => void) { return sicherAllein(async () => { await kopfNachziehen(); return zweiterOrtSichern(await browserVault(), fassung, { auto, stand, zielFehlt }); }); },
  /** Der Klon meldet, dass gleich noch einmal gesichert werden soll (der Speicher wurde während eines Laufs gewechselt). */
  faellig: SICHERUNG_FAELLIG,
  /** Angefangene Sicherungen einer früheren Einrichtung am gewählten Speicher (0.9.70): nur ansehen; entfernt wird einzeln und nur nach Rückfrage. */
  async angefangene() { const z = await zweiterOrtLesen(); return z ? (await angefangeneSicherungen(z).catch(() => [])).map(({ name, erstellt }) => ({ name, erstellt })) : []; },
  angefangeneEntfernen: (name: string) => wechselAllein(async () => { const z = await zweiterOrtLesen(); if (z) await angefangeneEntfernen(z, name); }),
  /** Ist das schon gewählte Ziel gerade da? Ohne Rückfrage, nichts wird geschrieben oder gemerkt (0.9.70, vor dem Sichern nach einem großen Ablegen). */
  async erreichbar() { const z = await zweiterOrtLesen(); return !!z && !!(await ortOeffnen(z, false).catch(() => null)); },
  /** Neuer Notfallschlüssel (0.9.70): der alte war nie zu sehen, wenn die App vor dem Ende der ersten Sicherung beendet wurde. Das Passwort öffnet den Datenschlüssel, er wird mit dem neuen Notfallschlüssel
   *  noch einmal eingepackt; Passwort und Datenschlüssel bleiben. Er öffnet nur Sicherungen, die danach entstehen – darum gilt der gemerkte Stand als geändert und die Akte sichert neu. */
  notfallNeu(passwort: string, fassung: string) { return wechselAllein(async () => {
    const z = await zweiterOrtLesen(); if (!z?.kopf) throw new Error("Es ist keine verschlüsselte Sicherung eingerichtet.");
    const roh = unb64(await schluesselExportieren(await tresorOeffnen(z.kopf, { passwort }, true))), geheim = zufall(32), iv = zufall(12);
    const k = await crypto.subtle.importKey("raw", geheim as BufferSource, { name: "AES-GCM" }, false, ["encrypt"]), ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, k, roh as BufferSource)), notfall = notfallText(geheim);
    const kopf = { ...z.kopf, schluessel: { ...z.kopf.schluessel, notfall: { iv: b64(iv), ct: b64(ct) } } }; await tresorOeffnen(kopf, { notfall }); // öffnet er wirklich?
    await laufwerkTx("handles", "readwrite", (s) => s.put({ ...z, kopf, letzteGelungen: z.letzteGelungen && { ...z.letzteGelungen, fingerabdruck: "" } }, "zweiter-ort-einstellung"));
    return { name: z.name, notfall, neu: true, blattName: notfallblattName(), notfallblatt: notfallblattText({ neu: true, notfall, createdAt: new Date().toISOString(), ordner: `Private Akte, Sicherung auf „${z.name}“`, appVersion: fassung }) };
  }); },
  /** Mitten in einer Sicherung nicht: der Lauf legte die beendete Einrichtung am Ende wieder an. */
  beenden: () => wechselAllein(() => zweiterOrtBeenden()),
};
// „Mit großer KI sortieren“ im Eingang (Klaus 28.11.2026, Brief Datei-Organizer docs/BRIEF_SITZUNG_2026-11-30_ALLES-UEBERNEHMEN-FA-PA.md).
// Kern, Maske und Rückweg-Prüfung unverändert aus dem Klon des Datei-Organizers (Pin). Hinweg pseudonymisiert (Firmen und Stellen
// lesbar), Plan zurück; die Vorschläge stehen gelb an der Zeile. Lehrfälle nur im Speicher dieses Browsers. Kein Netzweg.
type KiAuftrag = { id: string; text: string; map: Record<string, string>; docVon: Record<string, string>; fassung: Record<string, string>; zurueck: number; p: Pseudonymisierer; gelesen: Set<string> };
export type KiVorschlag = { docId: string; kennung: string; bereich: string; sicher: string; art?: string; absender?: string; personen: string[]; akte?: string; betrag?: string; richtung?: string; frist?: string; grund?: string; plan: PlanEintrag };
let kiAuftrag: KiAuftrag | null = null;
const modul25 = (): Promise<Pseudonymisierer | null> => {
  const w = window as unknown as { SbkimPseudonym?: Pseudonymisierer };
  if (w.SbkimPseudonym) return Promise.resolve(w.SbkimPseudonym);
  return new Promise((ok) => { const s = document.createElement("script"); s.src = "./klone/datei-organizer/app/vendor/maske/25_pseudonym.js"; s.onload = () => ok(w.SbkimPseudonym || null); s.onerror = () => ok(null); document.head.appendChild(s); });
};
const KI_ZEICHEN = 3000;
const kisort = {
  /** Auftrag aus den gewählten Unterlagen (nur mit gelesenem Text). */
  async auftrag(stuecke: Array<{ id: string; text: string; absender?: string }>, o: { rueckfragen?: boolean; verdecken?: string[] } = {}) {
    const p = await modul25(); if (!p) throw new Error("Das Pseudonymisieren ließ sich nicht laden – es geht nichts hinaus.");
    // je Unterlage die ersten 3000 Zeichen (Klaus 30.11.); gekürzt wird hier, vor der Maske, nie mitten in einer Nummer oder einem Namen
    const mitRoh = stuecke.map((x) => ({ ...x, absender: x.absender && glaetten(x.absender), text: sicherKuerzen(glaetten(x.text), KI_ZEICHEN) })).filter((x) => x.text.trim().length > 20);
    // 0.9.54 (wie FA 2.28.131 #444): Vorbilder aus den übrigen (bestätigten) Unterlagen gehen VOR den Text – und damit durch dieselbe Maske
    // (Person als Name, nie als Kennung). Fehlt die Akte, geht der Text ohne Vorbild.
    const vt = await vorbild.kiText(mitRoh.map((x) => ({ id: x.id, text: x.text }))).catch(() => null);
    const mit = mitRoh.map((x, i) => ({ ...x, text: glaetten(vt?.[i]?.text ?? x.text) }));
    const alleFirmen = kurzeWerte(firmenBleiben(mit.map((x) => x.absender)), false);
    const docVon: Record<string, string> = {};
    mit.forEach((x, i) => { docVon[kiKennung(i)] = x.id; });
    // Klaus 29.11.2026 (wie Datei-Organizer #105): was die Prüfung nach dem Verdecken noch findet, wird gleich mit verdeckt und neu
    // gerechnet (höchstens dreimal; eine Firma, die den Wert enthält, bleibt dann nicht lesbar). Geprüft wird auch der Text mit den
    // lesbaren Firmen („Testfeld Bau GmbH“ zu „Mara Testfeld“). Firmen, Stellen und Berufe selbst sind kein Leck (Klaus 29.11.,
    // Gerätetest 0.4.28: „Bulex Rechtsanwalt“, „Rechtsanwalt“ hielten Dateien zurück; `echteLecks` aus dem Klon). Zurück bleibt nur,
    // was danach noch durchscheint – mit Angabe.
    // Die Maske des Organizers kennt die Akte nicht: „Brief an Jörg Müller“ ohne Anrede blieb lesbar (22.12.2026). Darum geht mit, wer und was in der Akte steht.
    await akten.lesen(); const namen = rahmenBekannt(), alles = mit.map((x) => x.text).join("\n").replace(/\p{L}{1000,}/gu, " "); // nur zum Suchen: an endlosen Buchstabenketten rechnet die Maske sonst Sekunden (wie `langeKetten`)
    // Volle Namen ohne Anrede zuerst: sonst nähme die Maske aus „Mara Testfeld“ nur den Vornamen, wenn in der Akte eine andere Mara steht
    // Was der Maske des Organizers entgeht („Karl-Marx-Straße 5“, „Am Alten Markt 7“ mitten im Satz, Versicherten- und Kartennummer, Handynummer am Stück): die Maske der Familienakte findet es (seit 2.28.138 alles, vorher half die Hülle)
    const nurAlt = (typ: string) => (globalThis as { __strassenAlt?: boolean }).__strassenAlt || typ === "TELEFON" && (globalThis as { __telefonAlt?: boolean }).__telefonAlt; // Schalter: Gegenproben
    // Rufnummern der Hülle gehen vor, die Maske der Familienakte sucht im Rest: in „04321 555111 / 0171 9876543“ hielt sie „04321 555111 / 0171“ für eine Nummer, „9876543“ blieb stehen (0.9.66)
    const eigeneRufe = telefonFunde(alles), ohneRufe = [...eigeneRufe].sort((a, b) => b.length - a.length).reduce((t, w) => t.split(w).join("⟦F8000⟧"), alles);
    const reste = [...maskeFunde(alles).filter((f) => /^(?:ADRESSE|KVNR|RVNR|KARTE|IBAN|STEUERID)$/.test(f.type)), ...maskeFunde(ohneRufe).filter((f) => f.type === "TELEFON" && !f.value.includes("⟦"))].filter((f) => !nurAlt(f.type));
    const spalten = spaltenWoerter(alles); // 0.9.74: „Name – Klasse“ – „Klasse“ ist eine Spalte, kein Name
    const ausFeldern = (globalThis as { __feldNamenAlt?: boolean }).__feldNamenAlt ? [] : [...namenAusFeldern(alles), ...namenHinterAnrede(alles), ...[...feldWerte(alles), ...tabelleOhneTrenner(alles)].filter((x) => x.art === "NAME").map((x) => x.wert)].filter((x) => !spalten.has(x.trim().toLowerCase())); // Schalter: Gegenprobe
    // „Mara Testfeld        Tilda Osterloh“ (zwei Unterschriften in einer Zeile): die Maske des Organizers nahm nur die erste Person ganz (0.9.64, Suche aus FA 2.28.139)
    // „Vermieterin Mieterin⏎Steuer-ID 12 345 678 901“, „Käufer Verkäufer⏎Berit Wolf“: die Maske des Organizers kennt zwei Rollen als Überschrift noch nicht (0.9.67, Suche aus FA 2.28.141; Gegenprobe `__rollenAlt`)
    const rollen = rollenSpalten(alles); reste.push(...rollen.nummern.map((value) => ({ type: "NUMMER", value })));
    const bekannt = [...ganzeAngaben(alles, namen), ...rollen.namen, ...((globalThis as { __nebenAlt?: boolean }).__nebenAlt ? [] : namenNebeneinander(alles)), ...dateiNamen(alles), ...ausFeldern, ...namenOhneAnrede(alles), ...namen];
    // Rufnummern bekommen vor der Maske einen Merker (⟦F…⟧ lässt sie stehen): sonst nähme sie aus „+49 (0) 4321 - 987654“ nur den vorderen Teil (0.9.63)
    const rufe = [...new Set([...eigeneRufe, ...reste.filter((f) => f.type === "TELEFON").map((f) => f.value)])].sort((a, b) => b.length - a.length), rufMerker = (i: number) => `⟦F${8001 + i}⟧`;
    const bau = (weitere: string[]) => ohneMaskenFehler(() => {
      const verdecken = [...new Set([...bekannt, ...weitere])];
      const firmen = stellenOhnePersonen(alles, alleFirmen.filter((f) => !verdecken.some((v) => f.includes(v)))), fs = firmenSchuetzen(firmen);
      const roh = mit.map((x, i) => ({ kennung: kiKennung(i), pfad: kiKennung(i), art: "text", text: rufe.reduce((t, w, j) => t.split(w).join(rufMerker(j)), fs.schuetzen(fremdeEntschaerfen(x.text))), fassung: "", funde: 0, unsicher: [], leck: null, schon: false } as unknown as Stueck));
      // Seit 0.9.61 derselbe Einstieg wie im Organizer selbst: enge Maske und breite Ergänzung (Tabellen mit Kopfzeile, ganze Mail-Adressen, Nummern mit mehreren Leerzeichen, Ärzte)
      const m = ((globalThis as { __tabelleAlt?: boolean }).__tabelleAlt ? auftragMaskieren : auftragMaskierenBreit)(p, roh, { verdecken, bleibt: [...firmen, ...keineStrassen(alles)] }); // Schalter: Gegenprobe
      const teile = mitNamensTeilen(m.map);
      let map = m.map; // Was stehen blieb, bekommt hier seinen Platzhalter; als „verdecken“ mitgegeben zerlegte die Maske sie in Wörter („Alten“)
      const stuecke2 = m.stuecke.map((x) => { const o0 = rufe.reduce((t, w, j) => t.split(rufMerker(j)).join(w), x.fassung), w = resteVerdecken(o0, map, firmen, [...rufe.map((value) => ({ type: "TELEFON", value })), ...reste]), v = strassenRest(w.text, w.map), fassung = fs.zurueck(v.text); map = v.map; return { kennung: x.kennung, fassung, leck: x.schon || x.leck === SCHON_PSEUDO ? PLATZHALTER_IM_TEXT : x.text.trim() ? echteLecks(fassung, teile, firmen)[0] ?? null : null }; });
      return { map, stuecke: stuecke2 };
    });
    let verdecken = [...new Set(o.verdecken || [])], b = bau(verdecken);
    for (let runde = 0; runde < 3; runde++) {
      const neu = [...new Set(b.stuecke.map((x) => x.leck).filter((x): x is string => !!x && x !== PLATZHALTER_IM_TEXT && !verdecken.includes(x)))];
      if (!neu.length) break;
      verdecken = [...verdecken, ...neu]; b = bau(verdecken);
    }
    const gehen = b.stuecke.filter((x) => !x.leck).map((x) => ({ kennung: x.kennung, text: x.fassung }));
    const liste = b.stuecke.filter((x) => x.leck).map((x) => ({ id: docVon[x.kennung], wert: String(x.leck) }));
    const id = `P${Date.now().toString(36).toUpperCase()}`;
    const text = sortierAuftrag(gehen, { faecher: FAMILY_CATEGORIES, wort: "Bereich", heute: new Date().toISOString().slice(0, 10), auftragId: id, rueckfragen: o.rueckfragen !== false });
    kiAuftrag = { id, text, map: b.map, docVon, fassung: Object.fromEntries(gehen.map((x) => [x.kennung, x.text])), zurueck: liste.length + (stuecke.length - mit.length), p, gelesen: new Set() };
    const wer = Object.entries(b.map).sort(([x], [y]) => x.localeCompare(y, "de", { numeric: true }));
    return { id, text, anzahl: gehen.length, zurueck: kiAuftrag.zurueck, ohneText: stuecke.length - mit.length, liste, verdeckt: verdecken, wer };
  },
  /** Fragen der KI lesbar machen: Platzhalter → echte Angaben, nur auf dem Gerät (Klaus 28.11.: „Wer ist wer?“). */
  klar(text: string): string {
    const a = kiAuftrag; if (!a || !text.trim()) return "";
    return antwortenZurueck(a.p, [{ name: "f", text }], a.map)[0].text.replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, "");
  },
  /** Antwort der KI lesen: nur Daten, nie Anweisung. Echte Angaben kommen nur aus der Zuordnung dieses Auftrags zurück. */
  lesen(antwort: string): { vorschlaege: KiVorschlag[]; meldungen: string[] } {
    const a = kiAuftrag; if (!a) return { vorschlaege: [], meldungen: ["Erst den Auftrag erstellen."] };
    const r = planPruefen(antwort, Object.keys(a.fassung), FAMILY_CATEGORIES, a.id);
    const rw = rueckwegPruefen(antwort, antwort, a.map, Object.values(a.fassung).join("\n")).filter((x) => x.stufe === "achtung" && x.kennung !== "PLATZHALTER-UEBRIG").map((x) => x.satz);
    const zur = (t?: string) => (t ? antwortenZurueck(a.p, [{ name: "b", text: t }], a.map)[0].text.replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, "").trim() : "");
    const vorschlaege = r.eintraege.map((e) => ({ docId: a.docVon[e.kennung], kennung: e.kennung, bereich: e.fach, sicher: e.sicher, art: e.art, absender: zur(e.absender) || undefined,
      personen: [...new Set((e.betrifft || []).filter((k) => k in a.map).map((k) => a.map[k]))], akte: zur(e.vorgang) || undefined, betrag: e.betrag, richtung: e.richtung,
      frist: e.fristen[0]?.datum, grund: zur(e.begruendung) || undefined, plan: e }));
    for (const e of r.eintraege) a.gelesen.add(e.kennung);
    const fehlt = kisort.fehlend();
    return { vorschlaege, meldungen: [...r.meldungen, ...rw, ...(fehlt.length ? [`Noch ohne Plan: ${fehlt.length} – „Fehlende nachfordern“.`] : [])] };
  },
  /** Kennungen des Auftrags, für die noch kein Plan kam (erst nach dem ersten gelesenen Plan; Klaus 29.11.: Teil-Plan nachfordern). */
  fehlend(): string[] { const a = kiAuftrag; return a && a.gelesen.size ? Object.keys(a.fassung).filter((k) => !a.gelesen.has(k)) : []; },
  offen(): boolean { return !!kiAuftrag; },
  /** Nachfrage für die fehlenden Kennungen – derselbe Wortlaut wie im Datei-Organizer. */
  nachfrage(): string { const f = kisort.fehlend(); return f.length ? `Im Plan fehlen noch ${f.length} Schriftstücke: ${f.join(", ")}. Schicke bitte den Plan für genau diese Kennungen – nur ein JSON-Block wie oben, sonst nichts.` : ""; },
  /** Übernommen = fertig eingeordnet (Klaus 29.11.: „aus bitte prüfen ein Fertig, … von KI müsste da stehen“). Eine Zeile vorn in der
   *  Notiz: Art, Betrag, Frist der KI und „Eingeordnet: von KI“ (nur Verknüpfung zum Text, kein Platzhalter). */
  async fertig(liste: Array<{ id: string; art?: string; betrag?: string; frist?: string }>) {
    if (!liste.length) return 0;
    bearbeitetMerken(liste.map((x) => x.id));
    const von = new Map(liste.map((x) => [x.id, x])); const h = await browserVault(); return registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), am = new Date().toISOString();
    const log = (akte as unknown as { auditLog?: Array<{ action: string; recordId?: string | null }> }).auditLog || [], tag = (f?: string) => { const m = (f || "").match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? `${m[3]}.${m[2]}.${m[1]}` : f || ""; };
    let n = 0;
    for (const d of (akte as unknown as { documents: Array<{ id: string; notes: string | null; updatedAt?: string }> }).documents) {
      const x = von.get(d.id); if (!x) continue; const hand = betraegeVonHand(d, log); // von Hand berichtigte Beträge bleiben (0.9.71)
      const zeile = [x.art && `Art: ${x.art}`, !hand && x.betrag && `Betrag: ${x.betrag} €`, x.frist && !nieFrist(x.art || "", "") && `Frist: ${tag(x.frist)}`, "Eingeordnet: von KI"].filter(Boolean).join(" · ");
      const alt = String(d.notes || "").split("\n").filter((z) => !/Eingeordnet: von KI/.test(z)).join("\n").trim();
      d.notes = handBehalten([zeile, alt].filter(Boolean).join("\n"), d.notes, handFelder(log).get(d.id)); // Art, Person, Absender von Hand bleiben (0.9.72)
      d.updatedAt = am; n++;
    }
    if (n) await akteNachAbgleichSchreiben(h, akte, revision, "Einordnung von der KI", `${n} Unterlagen nach dem Plan der KI fertig eingeordnet.`);
    return n; });
  },
  /** Bestätigt: Lehrfall nur auf dem Gerät (ohne Platzhalter, ohne Text). */
  lernen(v: KiVorschlag, bestaetigt: string) {
    const a = kiAuftrag; if (!a || !v.plan) return;
    try { const alt = JSON.parse(localStorage.getItem("pa-lehrfaelle") || "[]"); localStorage.setItem("pa-lehrfaelle", JSON.stringify([...alt, lehrfall(v.plan, bestaetigt, a.fassung[v.kennung] || "")].slice(-2000))); } catch { /* ohne Speicher nur nicht gemerkt */ }
  },
};
/** „Erkannter Text“ zum Anzeigen: bei HTML nur der lesbare Text (Baustein aus dem Datei-Organizer, Klaus 21.11.: vorher stand dort Code). */
const lesbarerText = (name: string, text: string) => (istHtml(name, text) ? htmlText(text) : text);
// Co-Pilot „Mit KI arbeiten“ (0.9.21, Klaus 01.12.2026): was der eigene KI-Kern (src/ki.ts → ki.js) vom Tresor braucht. Der Kern liest
// und schlägt vor; geschrieben wird nur hier und nur, wenn die Hülle nach dem Tipp auf „Bestätigen“ eine dieser Funktionen ruft.
// Jede gibt zurück, was „Rückgängig“ braucht. Alles über die Schreibwege des Klons, wie von Hand.
const KI_QUELLE = "Vorschlag der KI, bestätigt";
const ki = {
  /** Rohstand für Suche und Überblick: Unterlagen (auch herausgenommene, mit Marke), Register, Verknüpfungen. */
  async roh() { const h = await browserVault(); const [dokumente, d] = await Promise.all([listLocalDocuments(h), readLocalVaultData(h)]); return { dokumente, records: d.records, relations: d.relations }; },
  /** Frist, Aufgabe oder Erinnerung (Aufgabe mit Uhrzeit, die zur Uhrzeit läutet). */
  async termin(e: { art: "frist" | "aufgabe" | "erinnerung"; titel: string; datum: string; uhrzeit: string; docId: string | null }) {
    const r = await createLocalScheduleBundle(await browserVault(), { recordType: e.art === "frist" ? "deadline" : "task", title: e.titel, dueAt: e.datum, dueTime: e.uhrzeit || null, kalenderEintragen: insKalender(), source: KI_QUELLE, notes: null,
      references: e.docId ? [{ recordType: "document", id: e.docId, relationType: "basiert auf" }] : [], ...(e.art === "erinnerung" ? { erinnerungen: ["0m"] } : {}) });
    terminNeu(); return r.schedule.id as string;
  },
  async terminWeg(id: string) { await deleteLocalScheduleRecord(await browserVault(), id); },
  async erledigt(id: string, an: boolean) { if (an) return (kalender as unknown as { erledigen: (id: string) => Promise<void> }).erledigen(id); hakenWeg([id]); await updateLocalScheduleStatus(await browserVault(), id, "offen"); },
  async notiz(text: string) {
    const h = await browserVault(), d = await readLocalVaultData(h);
    const r = await createLocalMemoryBundle(h, { source: KI_QUELLE, originalText: text, captureType: "text", analysis: buildMemoryAnalysis({ originalText: text, captureType: "text", records: d.records, relations: d.relations }), mediaFiles: [], selectedReferences: [] });
    return r.event.id as string;
  },
  async notizWeg(id: string) { await deleteLocalMemoryRecord(await browserVault(), id, { keepLinkedSchedules: false }); },
  /** Eine herausgenommene Unterlage zurückholen (Rückgängig von „Aus der Akte nehmen“). */
  async zurueckholen(id: string) { return dokumenteZurueckholen(await browserVault(), [id]); },
};
// „Doppelte“ für alles (Klaus 03.12.2026: „auch Dateien, auch E-Mails, alles, was doppelt ist … Auswahl ist möglich“; Sitzungsbrief 04.12.).
// Ein Ort in der Akte. Unterlagen: gleicher Inhalt (Prüfsumme) = sicher gleich, Haken ab Werk an; gleicher Name mit anderer Größe = unklar,
// Vorschlag mit Grund, Haken ab Werk aus. Termine: Kern des Klons (lib/kalender-doppelte.ts), zusammengeführt im Kalender des Klons.
// Nichts endgültig: Unterlagen über dokumenteAussortieren (Papierkorb), Verknüpfungen wandern zum behaltenen Stück. „Beide behalten“ gemerkt.
type DoppelUnterlage = { schluessel: string; sicher: boolean; grund: string; ids: string[]; titel: string[]; am: string[]; groesse: number[] };
const BEIDE_UNTERLAGEN = "pa_doppelt_beide_v1";
const beideUnterlagen = (): string[] => { try { const x = JSON.parse(localStorage.getItem(BEIDE_UNTERLAGEN) || "[]"); return Array.isArray(x) ? x : []; } catch { return []; } };
const beideTermine = (): string[] => { try { const x = JSON.parse(localStorage.getItem("familienakte-doppelt-beide-v1") || "[]"); return Array.isArray(x) ? x : []; } catch { return []; } };
const doppelte = {
  async lesen() {
    const { documents, records } = await readLocalVaultData(await browserVault());
    const aus = new Set(beideUnterlagen());
    const lebend = (documents as Array<AktenDok & { aussortiert?: unknown; addedAt?: string }>).filter((d) => !d.aussortiert).sort((a, b) => String(a.addedAt || "").localeCompare(String(b.addedAt || "")));
    const gruppen: DoppelUnterlage[] = [];
    const bild = (l: typeof lebend, schluessel: string, sicher: boolean, grund: string) => { if (l.length > 1 && !aus.has(schluessel)) gruppen.push({ schluessel, sicher, grund, ids: l.map((d) => d.id), titel: l.map((d) => d.titel || d.originalName), am: l.map((d) => String(d.addedAt || "")), groesse: l.map((d) => d.sizeBytes) }); };
    const nachSumme = new Map<string, typeof lebend>();
    for (const d of lebend) if (d.checksum) nachSumme.set(d.checksum, [...(nachSumme.get(d.checksum) || []), d]);
    const inSicher = new Set<string>();
    for (const [k, l] of nachSumme) if (l.length > 1) { bild(l, `s:${k}`, true, "gleicher Inhalt"); l.forEach((d) => inSicher.add(d.id)); }
    const nachName = new Map<string, typeof lebend>();
    for (const d of lebend) { const n = (d.originalName || "").toLocaleLowerCase("de").trim(); if (n) nachName.set(n, [...(nachName.get(n) || []), d]); }
    for (const [n, l] of nachName) { const rest = l.filter((d) => !inSicher.has(d.id)); const ganz = rest.length > 1 ? rest : []; if (ganz.length > 1) { const kb = Math.round(Math.abs(ganz[ganz.length - 1].sizeBytes - ganz[0].sizeBytes) / 1024); bild(ganz, `n:${n}`, false, kb ? `gleicher Name, ${kb} KB ${ganz[ganz.length - 1].sizeBytes >= ganz[0].sizeBytes ? "größer" : "kleiner"}` : "gleicher Name, anderer Inhalt"); } }
    const termine = doppelteTermine(records, beideTermine());
    return { unterlagen: gruppen, termine };
  },
  beideBehalten(schluessel: string) { try { localStorage.setItem(BEIDE_UNTERLAGEN, JSON.stringify([...new Set([...beideUnterlagen(), schluessel])].slice(-500))); } catch { /* nur jetzt */ } },
  /** Unterlagen zusammenführen: Verknüpfungen der anderen wandern zum behaltenen, die anderen gehen in den Papierkorb (aussortiert). */
  async unterlagenZusammen(plan: Array<{ behalten: string; weg: string[] }>) {
    const h = await browserVault();
    const umhaengen = new Map<string, string>(); for (const p of plan) for (const w of p.weg) if (w !== p.behalten) umhaengen.set(w, p.behalten);
    if (!umhaengen.size) return { weg: 0 };
    await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h);
    const gesehen = new Set<string>();
    const rels = (akte.relations as Array<{ id: string; fromId: string; toId: string; relationType: string }>);
    const vorher = rels.length;
    akte.relations = rels.map((r) => ({ ...r, fromId: umhaengen.get(r.fromId) || r.fromId, toId: umhaengen.get(r.toId) || r.toId }))
      .filter((r) => { const k = `${r.fromId}|${r.toId}|${r.relationType}`; if (r.fromId === r.toId || gesehen.has(k)) return false; gesehen.add(k); return true; }) as never;
    if (vorher) await akteNachAbgleichSchreiben(h, akte, revision, "Doppelte Unterlagen zusammengeführt", `${umhaengen.size} doppelte Unterlagen: Verknüpfungen zum behaltenen Stück verlegt.`); });
    await dokumenteAussortieren(h, [...umhaengen.keys()]);
    bearbeitetMerken(plan.map((p) => p.behalten));
    return { weg: umhaengen.size };
  },
};
// Rückweg zur Mail im Register (Abgleich Familienakte 2.28.106 S12, `mailHerkunft`): reist mit Backup und Sicherung; vorher lag er nur auf dem Gerät
// (pa_herkunft_v1) und „Mail öffnen ›“ fehlte nach dem Einlesen auf einem anderen Gerät. Kern des Klons, unverändert.
const mailHerkunft = {
  async setzen(id: string, herkunft: unknown) { const m = mailHerkunftLesen(herkunft); if (!m) return 0; return dokumenteMailHerkunftSetzen(await browserVault(), [{ id, mail: m }]); },
  anker(d: { mailHerkunft?: unknown } | null | undefined) { const m = d && d.mailHerkunft ? mailHerkunftLesen({ art: "mail", ...(d.mailHerkunft as object) }) : null; return m && (m.messageId || (m.konto && m.ordner && m.uid)) ? rueckwegAnker(m) : null; },
};
// Haken für den Datei-Organizer im Rahmen (2.28.123, wie FamilienakteRahmen): die Hülle reicht sie als window.PrivateAkteRahmen weiter.
/** Text in einer anderen Sprache (lib/fremdsprache.ts des Klons): erkennen, einmal erlauben, die festen Sätze. Gefragt wird in app.js (`PAFremdFrage`). */
const fremd = { offen: fremdOffen, erlauben: fremdErlauben, frage: FREMD_FRAGE, nein: FREMD_NEIN };
const rahmen = {
  /** Leck-Prüfung vor dem Senden: liest das Register frisch (kein veraltetes Profil), nie den Fund zurück. */
  async leckPruefen(text: string) { try { rahmenMerken((await readLocalVaultData(await browserVault())).records as never); } catch { rahmenMerken([]); /* Akte zu: leeres Profil = Leck */ } return leckPruefen(text); },
  ich: rahmenIch,
  ichImText: rahmenIchImText,
  personImText: rahmenPersonImText,
  haushalt: rahmenHaushalt,
  personenStand: rahmenPersonenStand,
  gesundheitZurKi: rahmenGesundheit,
  /** Private Brain im Rahmen (0.9.73): Namen, die die Maske der Akte in diesem Text findet; `maskeBereit` lädt vorher Modul 25. */
  maskeNamen: (text: string) => rahmenMaskeNamen((window as unknown as { SbkimPseudonym?: Pseudonymisierer }).SbkimPseudonym, text),
  maskeBereit: async () => !!await modul25(),
  /** Runde 2.28.124 (FA #419): „PDF mit Text“ – dieselbe Wahl wie „Stapel prüfen“ der Akte (stapel-namen des Klons, Speicher der Akte);
   *  hoeren meldet Änderungen beider Seiten (Ereignis des Klons) und gibt das Abmelden zurück. */
  textNutzen: {
    lesen: stapelTextNutzen,
    waehlen: (an: boolean) => stapelTextNutzenWaehlen(an === true),
    hoeren: (f: (an: boolean) => void) => { const h = () => f(stapelTextNutzen()); window.addEventListener(STAPEL_TEXT_NUTZEN_EREIGNIS, h); return () => window.removeEventListener(STAPEL_TEXT_NUTZEN_EREIGNIS, h); },
  },
};
// 2.28.131 „Akte sortiert selbst“ (FA #444, HS5 20.12.2026): Vorbild-Abgleich, Titel wandern mit, Neu einordnen, Angaben ändern, Person-Kandidaten,
// Zahlendreher. Alles aus dem Klon der Familienakte (lib/akte-vorbild.ts, app/person-kandidaten.ts, lib/nummer-pruefung.ts, local-vault
// dokumenteFelderSetzen/-Zurueck, vorbildUnterlagen) – hier nur der Klebstoff der Akte. Unterschied: der Absender der Akte steht zuerst als
// Verknüpfung „Absender“ zu einer Organisation (sonst in der Notiz); setzt der Abgleich den Absender, zieht die Verknüpfung mit (und zurück).
type VbRueck = { betraege?: BetragRueck[]; felder: FeldRueck[]; titel: Array<{ id: string; titel: string }>; abs: Record<string, string | null> };
const ORG_ABS = "Absender";
const absenderKennung = async (name: string): Promise<string> => { const h = await browserVault(), { records } = await readLocalVaultData(h), da = records.find((r) => r.recordType === "organisation" && lebt(r) && gleicherName(stammLesen(r).name, name));
  return da ? da.id : (await kurz(() => saveLocalStammRecord(h, { recordType: "organisation", angaben: { name, art: ORG_ABS, notiz: "" } }))).id; };
async function absenderBezugSetzen(h: FileSystemDirectoryHandle, je: Record<string, string | null>) {
  const ids = Object.keys(je); if (!ids.length) return;
  const { records } = await readLocalVaultData(h), orgId = new Map<string, string>();
  for (const name of new Set(Object.values(je).filter((x): x is string => !!x))) {
    const da = records.find((r) => r.recordType === "organisation" && lebt(r) && gleicherName(stammLesen(r).name, name));
    orgId.set(name, da ? da.id : (await kurz(() => saveLocalStammRecord(h, { recordType: "organisation", angaben: { name, art: ORG_ABS, notiz: "" } }))).id);
  }
  await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), am = new Date().toISOString();
    const a = akte as unknown as { relations: Array<{ id: string; fromType: string; fromId: string; toType: string; toId: string; relationType: string; createdAt: string; source: string | null; notes: string | null }> };
    a.relations = a.relations.filter((x) => !(x.fromType === "document" && ids.includes(x.fromId) && x.toType === "organisation" && x.relationType === ORG_ABS));
    for (const id of ids) { const n = je[id]; if (n && orgId.get(n)) a.relations.push({ id: crypto.randomUUID(), fromType: "document", fromId: id, toType: "organisation", toId: orgId.get(n)!, relationType: ORG_ABS, createdAt: am, source: "Vorbild-Abgleich", notes: null }); }
    await akteNachAbgleichSchreiben(h, akte, revision, "Absender verknüpft", `${ids.length} Unterlage${ids.length === 1 ? "" : "n"}: Absender wie in der Notiz.`); });
}
const vorbild = {
  /** Unterlagen der Akte für den Abgleich – wie der Klon, nur der Absender wie ihn die Akte zeigt (Verknüpfung vor Notiz). */
  async unterlagen(): Promise<AkteUnterlage[]> {
    const h = await browserVault(), alle = await vorbildUnterlagen(h), { records, relations } = await readLocalVaultData(h);
    const orgs = new Map(records.filter((r) => r.recordType === "organisation" && lebt(r)).map((r) => [r.id, stammLesen(r).name]));
    const abs = new Map<string, string>(); for (const x of relations) if (x.fromType === "document" && x.toType === "organisation" && x.relationType === ORG_ABS && orgs.has(x.toId) && !abs.has(x.fromId)) abs.set(x.fromId, orgs.get(x.toId)!);
    return alle.map((u) => abs.has(u.id) ? { ...u, absender: abs.get(u.id)! } : u);
  },
  async personName() { const { records } = await readLocalVaultData(await browserVault()); const m = new Map(records.filter((r) => r.recordType === "person").map((r) => [r.id, stammLesen(r).name])); return (id: string) => m.get(id) || id; },
  /** Felder setzen: ohne `vb` = von Hand (Protokoll „… geändert“), mit `vb` = mitgeändert (Vorbild, Neu eingeordnet, KI). Gibt alles für „Rückgängig“ zurück. */
  setzen(liste: FeldSetzen[], vb?: { von: string; grund: string; aktion?: string }, o: { personDazu?: boolean } = {}) { return sperre(async () => {
    const h = await browserVault(), vorher = await vorbild.unterlagen(), alt: Record<string, string | null> = {};
    const absNeu: Record<string, string | null> = {};
    for (const x of liste) if (x.feld === "absender") { alt[x.id] = vorher.find((u) => u.id === x.id)?.absender ?? null; absNeu[x.id] = x.wert.replace(/\s+/g, " ").trim().slice(0, 120) || null; }
    const r = await kurz(() => dokumenteFelderSetzen(h, liste, vb, o));
    if (Object.keys(absNeu).length) await absenderBezugSetzen(h, absNeu);
    bearbeitetMerken(liste.map((x) => x.id));
    return { n: r.n, rueck: { felder: r.rueck, titel: [], abs: alt } as VbRueck };
  }); },
  titelSetzen(liste: Array<{ id: string; titel: string }>, quelle: string) { return sperre(async () => { const n = await kurz(async () => dokumenteTitelSetzen(await browserVault(), liste, quelle)); bearbeitetMerken(liste.map((x) => x.id)); return n; }); },
  /** „Rückgängig“: Felder (Notiz, Bereich, Person), Absender-Verknüpfung und Titel wie vorher. */
  zurueck(r: VbRueck) { return sperre(async () => {
    const h = await browserVault(); let n = 0;
    if (r.betraege?.length) n += await betraege.zurueckJetzt(r.betraege);
    // Beträge, die seitdem von Hand berichtigt wurden, dreht die alte Notiz nicht zurück (0.9.71)
    if (r.felder.length) { const jetzt = new Map((await listLocalDocuments(h)).map((d) => [d.id, d as BetragDok])); n += await kurz(() => dokumenteFelderZurueck(h, r.felder.map((f) => { const d = jetzt.get(f.id); return d ? { ...f, notes: notizBetraegeAus(f.notes, d) } : f; }))); }
    if (Object.keys(r.abs).length) await absenderBezugSetzen(h, r.abs);
    if (r.titel.length) n += await kurz(() => dokumenteTitelSetzen(h, r.titel, "Rückgängig"));
    return n;
  }); },
  /** Nach einer Änderung von Hand: welche anderen Unterlagen dasselbe Feld übernehmen würden (Kern), null = keine. */
  async plan(aenderung: { id: string; feld: AkteFeld; wert: string }): Promise<VorbildPlan | null> {
    if ((globalThis as { __vorbildAlt?: boolean }).__vorbildAlt) return null;
    return vorbildPlan(await vorbild.unterlagen(), aenderung);
  },
  async titelPlan(id: string, titel: string) { if ((globalThis as { __vorbildAlt?: boolean }).__vorbildAlt) return null; return titelPlan(await vorbild.unterlagen(), { id, titel }, await vorbild.personName()); },
  satz: (p: VorbildPlan) => p.feld === "titel" ? titelSatz(p) : planSatz(p),
  feldWort: (f: string) => (FELD_WORT as Record<string, string>)[f] || f,
  /** „Neu einordnen“: Kern + Vorbilder + Person der Akte im Text – Vorschläge je Unterlage und Feld, nichts geändert. */
  async neuEinordnen(ids: string[]) {
    const h = await browserVault(), { records } = await readLocalVaultData(h); rahmenMerken(records as never);
    const personen = records.filter((r) => r.recordType === "person" && lebt(r)).map((r) => ({ id: r.id, name: stammLesen(r).name }));
    const nachName = (n: string) => { const k = n.toLocaleLowerCase("de").trim(); return personen.find((p) => p.name.toLocaleLowerCase("de").trim() === k)?.id || null; };
    return neuEinordnenPlan(await vorbild.unterlagen(), ids, { personImText: rahmenPersonImText, personNachName: nachName });
  },
  /** „Angaben ändern“: Vorschau alt → neu für alle gewählten; von Hand Gesetztes nicht vorausgewählt. Titel = so soll die erste heißen. */
  async angaben(ids: string[], a: { absender?: string; person?: string; bereich?: string; art?: string; titel?: string }) {
    const alle = await vorbild.unterlagen(), liste: Array<{ id: string; titel: string; feld: AkteFeld | "titel"; alt: string | null; neu: string; grund: string; vorausgewaehlt: boolean }> = [];
    for (const u of alle.filter((x) => ids.includes(x.id))) for (const feld of ["absender", "person", "bereich", "art"] as const) {
      const neu = String(a[feld] || "").trim(); if (!neu || (u[feld] || "") === neu) continue;
      liste.push({ id: u.id, titel: u.titel, feld, alt: u[feld] || null, neu, grund: u.vonHand?.[feld] ? "dort von Hand gesetzt" : "Angaben ändern", vorausgewaehlt: !u.vonHand?.[feld] });
    }
    const gew = ids.map((id) => alle.find((u) => u.id === id)).filter((u): u is AkteUnterlage => !!u);
    for (const t of titelFuerAuswahl(gew, String(a.titel || ""), await vorbild.personName()))
      liste.push({ id: t.id, titel: t.titel, feld: "titel", alt: t.alt, neu: t.neu, grund: t.vonHand ? "Titel dort von Hand gesetzt" : "Titelmuster", vorausgewaehlt: !t.vonHand });
    return liste;
  },
  /** „Titel an das Schema anpassen (n)“ (0.9.67, Regeln im Klon `lib/titel-schema.ts`, gleich wie Familienakte 2.28.141): Vorschläge für schon aus dem Organizer Übergebenes, nur lesen.
   *  Der Absender zählt wie die Akte ihn zeigt (Verknüpfung vor Notiz). */
  async schema(): Promise<EinordnenVorschlag[]> {
    const { documents, auditLog } = await readLocalVaultData(await browserVault()), je = new Map((await vorbild.unterlagen()).map((u) => [u.id, u])), name = await vorbild.personName();
    return schemaVorschlaege(documents.map((d) => { const a = je.get(d.id)?.absender; return a ? { ...d, notes: notizSetzen(d.notes, "Absender", a) } : d; }), auditLog, (id) => { const p = je.get(id)?.person; return p ? name(p) : null; });
  },
  /** Vorschläge übernehmen (Neu einordnen: Protokoll „Neu eingeordnet“; Angaben ändern: von Hand; `quelle` = Grund am Titel). */
  async uebernehmen(liste: Array<{ id: string; feld: string; neu: string; alt: string | null; titel: string }>, vonHand: boolean, quelle = "Titelmuster") {
    const felder = liste.filter((v) => v.feld !== "titel"), titel = liste.filter((v) => v.feld === "titel");
    const r = felder.length ? await vorbild.setzen(felder.map((v) => ({ id: v.id, feld: v.feld as AkteFeld, wert: v.neu })), vonHand ? undefined : { von: "Neu einordnen", grund: "Sortier-Kern bzw. Vorbild, bestätigt", aktion: NEU_EINGEORDNET }) : { n: 0, rueck: { felder: [], titel: [], abs: {} } as VbRueck };
    const t = titel.length ? await vorbild.titelSetzen(titel.map((v) => ({ id: v.id, titel: v.neu })), vonHand ? "Von Hand geändert" : quelle) : 0;
    const n = new Set([...(r.n ? felder.map((v) => v.id) : []), ...(t ? titel.map((v) => v.id) : [])]).size;
    return { n, rueck: { ...r.rueck, titel: titel.map((v) => ({ id: v.id, titel: v.alt || v.titel })) } as VbRueck };
  },
  /** Person gespeichert (Steckbrief/Anschrift): welche Unterlagen könnten zu ihr gehören? (Kern des Klons). */
  async personKandidaten(personId: string) { if ((globalThis as { __vorbildAlt?: boolean }).__vorbildAlt) return null; const h = await browserVault(), { records, relations } = await readLocalVaultData(h); return personKandidaten(h, personId, records as never, relations as never); },
  zahlendreher: (bezeichnung: string, wert: string) => zahlendreherWarnung(String(bezeichnung || ""), String(wert || "")),
  /** Für die KI: je Unterlage die Vorbild-Zeile aus den übrigen (Person als Name) – geht vor dem Text durch dieselbe Maske. */
  async kiText(stuecke: Array<{ id: string; text: string }>) {
    if ((globalThis as { __vorbildAlt?: boolean }).__vorbildAlt) return stuecke;
    const z = vorbildZeilen(await vorbild.unterlagen(), stuecke.map((s) => s.id), await vorbild.personName());
    return stuecke.map((s) => ({ ...s, text: mitVorbild(s.text, z[s.id]) }));
  },
  VON_KI,
};
const alles = { ...tresor, vorbild, rahmen, fremd, betraege, mailHerkunft, sicherung, kopie, organizer, aehnlich, suchen, suchRang, sucheVorbereiten, teilWoerter, diktat, bedeutung, kalender, akten, geld, bank, lesbarerText, kisort, ki, doppelte };
// Nur für die Probe schreiben-sperre (Teil C): dieselbe Wiederholung, die jeder Schreibweg nimmt – mit gestelltem Vorgang prüfbar.
Object.assign(alles, { _registerErneut: registerErneut });
Object.assign(alles, { dokument: dokumentBauen({ sperre, kurz, bearbeitet: bearbeitetMerken }) }); // Dokumentansicht (0.9.59, src/dokument.ts)
/** Unterlagen verschieben und Seiten ordnen (0.9.72, src/ordnen.ts, src/seiten.ts). */
const seitenOrdnen = seitenBauen({ sperre, registerErneut, bearbeitetMerken, entwurfDa: async (id) => !!await (alles as unknown as { dokument: { entwurf: { lesen: (id: string) => Promise<unknown> } } }).dokument.entwurf.lesen(id).catch(() => null), vergessen: (id) => { seiten.delete(id); } });
/** „Liegen vermutlich falsch herum“ (Regeln: src/seitenfolge.ts, byte-gleich aus der Familienakte). Nur lesen, nichts ändern, ohne Texterkennung: was keinen Text je Seite hat, zählt als `ohneText`. */
async function falschHerum(o: { ids?: string[] | null; abbruch?: () => boolean; stand?: (i: number, n: number) => void } = {}) {
  const h = await browserVault(), nur = o.ids ? new Set(o.ids) : null, alle = (await listLocalDocuments(h)).filter((d) => !d.aussortiert && (!nur || nur.has(d.id)) && /\.pdf$/i.test(d.originalName)), liste: FolgeUnterlage[] = []; let ohneText = 0, seit = performance.now();
  for (const [i, d] of alle.entries()) { if (o.abbruch?.()) return null; if (performance.now() - seit > 40) { o.stand?.(i, alle.length); await new Promise((r) => setTimeout(r, 0)); seit = performance.now(); }
    const x = d as typeof d & { organizerHerkunft?: { datei?: string } | null }; let l: string[] | null = null; try { const text = d.volltext || !(d.textAuszug || "").includes("\f") ? null : d.textAuszug!.split("\f"); l = text || await seitenTexte(d, await readLocalDocumentFile(h, d.id), null); } catch { l = null; }
    if (!l) { ohneText++; continue; } liste.push({ id: d.id, seiten: l, name: d.titel || d.originalName, stapel: x.organizerHerkunft?.datei || null }); }
  const r = falschHerumFinden(liste), je = new Map(alle.map((d) => [d.id, d]));
  return { ...r, ohneText, vorschlaege: r.vorschlaege.map((v) => ({ ...v, titel: je.get(v.id)!.titel || je.get(v.id)!.originalName, grund: folgeGrundText(v.gruende), summe: (je.get(v.id) as { checksum?: string }).checksum })), hinweise: r.stapel.map(folgeStapelText).filter(Boolean) };
}
Object.assign(alles, { firmen, ordnen: ordnenBauen({ sperre, registerErneut, bearbeitetMerken, absenderKennung }), seiten: { ...seitenOrdnen, falschHerum } });
Object.assign(alles, { haushalt: haushaltBauen({ sperre, registerErneut, konten: () => bank.konten(), textLesen, pdfZeilen: (f) => istPdf(f) ? pdfZeilen(f) : Promise.resolve(""), seitenWorte, qrCodes, bonTexte, bonAnsicht, bonTeile: (f, rund) => bonTeile(f, rund, pdfLib), fotoKleiner, bedeutung: naeheZu }) }); // Haushaltsbuch im Portemonnaie (0.9.69, src/haushalt.ts)
Object.assign(alles, { monat: monatGebenBauen((alles as unknown as { haushalt: ReturnType<typeof haushaltBauen> }).haushalt) }); // Monat übergeben (0.9.80, src/monat-geben.ts)
Object.assign(alles, { abgleich: abgleichBauen((alles as unknown as { haushalt: ReturnType<typeof haushaltBauen> }).haushalt, async () => { const x = alles as unknown as { abgleich: ReturnType<typeof abgleichBauen>; briefe: ReturnType<typeof briefeBauen> }; return kennzeichenVon((await x.briefe.stand()).code); }) }); // Handy und Tablet (0.9.75, src/abgleich.ts)
Object.assign(alles, { briefe: briefeBauen({ akte: browserVault, portemonnaie: () => (alles as unknown as { abgleich: ReturnType<typeof abgleichBauen> }).abgleich }) }); // Briefe und Dokumente über den Server (0.9.83, src/briefe.ts)
{ const x = alles as unknown as { abgleich: ReturnType<typeof abgleichBauen>; briefe: ReturnType<typeof briefeBauen>; haushalt: ReturnType<typeof haushaltBauen> }; heftAnbinden(x.abgleich); const familie = familieBauen(browserVault); Object.assign(alles, { familie, erkennung: erkennungBauen({ sperre, kurz, bearbeitetMerken }), verbinden: verbindenBauen({ abgleich: x.abgleich, briefe: x.briefe, haushalt: x.haushalt, familie }) }); } // Geräte verbinden mit QR-Code (0.9.88, src/verbinden.ts)
Object.assign(alles, { einkaufsliste: einkaufslisteBauen((neu) => (alles as unknown as { haushalt: ReturnType<typeof haushaltBauen> }).haushalt.listeLernen(neu)) }); // Bon hakt die Einkaufsliste ab (0.9.77, src/einkaufsliste.ts)
// Leerer Speicher (0.9.80): Schutz und Zurückholen aus der Familienakte. `rettungLage` und `rettungAbwarten` sind der Schalter für alles, was von selbst schreibt (src/rettung.ts).
Object.assign(alles, { rettung: {
  rettungLage, rettungAbwarten: () => rettungAbwarten(), ereignis: BESTAND_EREIGNIS, erklaerung: LEER_ERKLAERUNG, nachtragErklaerung: NACHTRAG_ERKLAERUNG,
  /** Nur lesend nachsehen; null = alles in Ordnung. `holbar`: im Ordner der Akte selbst liegt noch etwas. */
  async pruefen() {
    const s = await speicherLeerPruefen(await browserVault()); if (!s) return null; const r = s.rettung, k = s.kopien[0];
    return { offen: !!r, holbar: !!(r && (r.stand || r.dateien)), satz: leerSatz(s.vorher, s.jetzt), speicher: s.speicherFehlt ? speicherFehltSatz(s.speicherFehlt) : "", da: r ? [...(r.stand ? [{ zahl: unterlagenWort(r.stand.unterlagen), am: r.stand.am }] : []), ...(r.dateien ? [{ zahl: `${dateienWort(r.dateien)} ohne Eintrag`, am: "" }] : [])] : [], kopie: k ? { wo: k.wo || "", am: k.erstellt, zahl: k.unterlagen !== null ? unterlagenWort(k.unterlagen) : k.dateien !== null ? dateienWort(k.dateien) : "" } : null };
  },
  async holen() { return sperre(async () => geholtSatz(await registerZurueckholen(await browserVault()))); },
  async stimmt() { await sperre(async () => bestandBestaetigen(await browserVault())); },
  /** Einzelne Dateien ohne Eintrag: sperrt nichts, ändert nichts Vorhandenes. */
  async nachtrag() { const n = await nachtragPruefen(await browserVault()); return n && { ...n, satz: nachtragSatz(n) }; },
  async nachtragNehmen() { return sperre(async () => nachtragGeholtSatz(await nachtragAufnehmen(await browserVault()))); },
  async nachtragLassen() { await nachtragLassen(await browserVault()); },
  platz: () => platzHinweisHeute(),
} });
Object.assign(alles, { steuer }); // Steuermappe (Bausitzung H, Teil 2) – eigene Zeile, damit „Abgleich FA #6“ einzeln rücknehmbar bleibt
(window as unknown as { PrivateAkteTresor: typeof alles }).PrivateAkteTresor = alles;
// Feste Regel „Knopf antwortet sofort“ (Runde 2.28.124, Baustein des FA-Klons): Eindrücken ab pointerdown, Punkte am arbeitenden Knopf (CSS in app.css).
knopfAntwortAnbinden();
