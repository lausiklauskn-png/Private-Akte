// Gesundheitsunterlagen gehen ab Werk nicht an die große KI (HS4/Klaus 17.12.2026). Ohne Oberfläche, nur `import type` –
// so liest die Probe `scripts/run-gesund-tests.mjs` dieselbe Regel ohne Browser.
import type { Datei } from "../lib/typen.ts";

// HS4 17.12. (G1): Bereich „Gesundheit & Pflege“, Art Arztbrief/Rezept/Verordnung/AU/Attest, ein Arzt im Kopf oder ein ICD-Fund.
// Runde 4 (Entscheidung 123): die Art „Befund“ allein reicht nicht (Kfz-, Bau-, Baumgutachten) – nur mit Gesundheits-Zusammenhang.
const GESUND_ART = /^(arztbrief|rezept|verordnung|attest|arbeitsunfähig|krankmeldung|entlassungsbericht|heil|überweisung)/i;
// HS4 17.12. (D2): weitere Fachrichtungen und Unterlagen; „Arbeitsunfähigkeit“ nur als Bescheinigung/Krankmeldung (eine Klausel im Arbeitsvertrag zählt nicht).
// HS4 17.12. (Nachtrag D3, wie FA gemessen): Fachrichtung im Kopf ohne Arzt/„Befund“ – Pathologisches Institut, Lungenzentrum, Endoskopie-Zentrum, Gefäßzentrum
const FACH_KOPF = /(\bdr\.?\s*med\b(?!\.?\s*vet)|\bmvz\b|heilkunde|(?<!tier)(?<!veterinär)(?<!tier-)medizin|patholog|radiolog|orthopäd|\p{L}*iatrie\b|(?<!techn)(?<!bi)(?<!baubi)(?<!öko)(?<!ök)(?<!ge)(?<!the)(?<!astr)(?<!sozi)(?<!archä)(?<!chron)(?<!myth)(?<!termin)(?<!ide)(?<!method)(?<!phil)(?<!anal)ologie\b|(?:haut|lungen|gefäß|augen|hör|herz|brust|darm|schmerz|schlaf|diagnostik|endoskopie)-?\s?zentrum)/iu;
// HS4 17.12. (Entscheidung 123): Gesundheit = ganzer Bereich – Kranken-/Pflegekasse, Apotheke, Pflegedienst/-heim, Sanitätshaus, Zahnzusatz als Absender/Kopf;
// nicht: reine Beitragsbescheinigung für die Steuer, Lohn-/Gehaltsabrechnung, Meldebescheinigung zur Sozialversicherung (Arbeitgeber-Absender)
const KASSE = /(krankenkasse|krankenversicherung|pflegekasse|pflegeversicherung|\baok\b|\bbkk\b|\bikk\b|\bhkk\b|\bkkh\b|\bdak\b|barmer|ersatzkasse|apotheke|pflegedienst|pflegeheim|seniorenheim|seniorenresidenz|altenheim|sanitätshaus|zahnzusatz)/i;
const KASSE_NICHT = /(beitragsbescheinigung|bescheinigung über (?:die )?(?:gezahlten|geleisteten) beiträge|§\s*10\s*(?:abs\.?\s*1\s*nr\.?\s*3\s*)?estg|vorlage beim finanzamt|steuererklärung|lohnabrechnung|gehaltsabrechnung|entgeltabrechnung|verdienstabrechnung|lohnsteuer|meldebescheinigung zur sozialversicherung)/i;
const GESUND_KOPF = /(\bdr\.\s*med\.|\bdres\.|\bpraxis\s+dr\b|arztbrief|befundbericht|arbeitsunfähigkeitsbescheinigung|krankmeldung|krankschreibung|entlassungsbericht|\bverordnung\s+(physio|heilmittel|krankengymnastik|ergo|logo)|\brezept\b|röntgen|radiolog|zahnarzt|hausarzt|facharzt|praxis für|klinikum|hautarzt|dermatolog|durchgangsarzt|\bd-arzt|unfallchirurg|krankenhaus|ärztlich|\battest\b|orthopäd|kardiolog|neurolog|psychotherap|physiotherap|mutterpass|medikation|medikamentenplan|pflegegrad|\bicd\b)/i;
// „Diagnose“/Art „Befund“ nur mit einem Menschen-Gesundheits-Zusammenhang („Befund“, „Untersuchung“, „Behandlung“ allein sind es nicht: Gutachten, Heizung, Baum)
const GESUND_ZUSAMMENHANG = /(patient|therap|ärzt|\barzt|arztpraxis|\bpraxis\s+dr|klinik|symptom|beschwerden|medikament|krankheit|erkrank)/i;
const ICD = /\bicd(?:-?10)?\b[^\n]{0,40}?\b[A-TV-Z]\d{2}(?:\.\d{1,2})?\b/i; // „Diagnose … E04“ allein reicht nicht (Heizung)
// Runde 4 (Entscheidung 123): Unterlagen OHNE Arzt, aber mit Krankheit/Behinderung bleiben zurück
const ZUSTAND = /(depressi|\bbem\b|wiedereingliederung|\badhs\b|autismus|autist|legasthen|schwerbehindert|(?<!verkehrs)(?<!bau)(?<!bahn)behinderung|\bgdb\b|grad der behinderung|seelische[rn]? behinderung|pflegegrad|arbeitsunfähig erkrankt|eingliederungsmanagement|nachteilsausgleich|schulbegleit|\binsulin|metformin|inkontinenz|sanitätshaus|allergi|salmonell|infektionsschutz|krankheit|erkrankung|epilepsi|\bkrebs|leukämie|tumor|infarkt|schlaganfall|schwangerschaft|beschäftigungsverbot|mutterschutz|demenz|alzheimer|parkinson|schizophren|psychose|zöliakie|diabet|schwerhörig|gehörlos|blindengeld|\bblind|sehbehind|\p{L}*therapie|(?:alkohol|drogen|spiel|kauf|mager|ess|nikotin|tabletten|medikamenten|internet)sucht|\bsucht(?:hilfe|beratung|klinik|kranke?|erkrank|mittel)|(?:alkohol|drogen|medikamenten|tabletten|nikotin|opioid|spiel)abhängig|entwöhnung|entzugsbehandlung|entgiftung|krankengeld|arbeitsunfall|unfallanzeige)/iu;
// HS4 17.12. (Runde 6, eine Regel mit der FA): Erwerbsminderung/Berufsunfähigkeit immer halten – nur die enge Ausnahmeliste geht mit
// (Renteninformation, Beitragsrechnung, Versicherungsschein, Nachtrag zum Vertrag); „Wir erkennen die Berufsunfähigkeit an“ bleibt zurück.
const ERWERB = /(erwerbsminderung|erwerbsgemindert|berufsunfähig)/i;
const ERWERB_NICHT = /(renteninformation|rentenauskunft|beitragsrechnung|versicherungsschein|\bnachtrag\b)/i;
// „Unterbringung“ nur als Maßnahme (Gericht/Beschluss/Psychiatrie/geschlossen), nicht im Hotel oder in der Jugendherberge
const UNTERBRINGUNG = /unterbringung[^\n]{0,80}(beschluss|gericht|psychiatr|geschlossen|§\s*1906|psychkg)|(beschluss|gericht|psychiatr|geschlossen|§\s*1906|psychkg)[^\n]{0,80}unterbringung/i;
// Tier: Tierarzt/Tierklinik/Pferdepraxis, „med. vet.“ – Röntgen und Befund dort sind keine Gesundheitsunterlage eines Menschen.
// HS4 17.12. (H4): nur, wenn der ABSENDER (erste Zeilen/Absenderfeld) die Tierpraxis ist UND kein Menschen-Riegel greift – „Beruf: Tierarzt“,
// „Arbeitsunfall in der Tierklinik“, „Tierhaarallergie“, „Meldung des Veterinäramts“ an das Gesundheitsamt bleiben Gesundheit.
const MENSCH = /(schwerbehind|wiedereingliederung|eingliederungsmanagement|\bbem\b|krebserkrank|\bkrebs|arbeitsunfähigkeit|\bpatient(?:in)?\b|arztbrief|\battest|durchgangsarzt|\bd-arzt|gesundheitsamt|\bicd\b|unfallversicherung|berufsgenossenschaft|krankenkasse|hautarzt|zahnarzt|hausarzt|facharzt|krankenhaus|(?<!tier)klinikum|(?<!tier)arztpraxis|krankengeld|betriebsarzt|betriebsärzt|arbeitsmedizin|(?<!tier)ärztlich|mitarbeiter(?:in)?\b|arbeitnehmer|beschäftigte|schwangerschaft|beschäftigungsverbot|mutterschutz|arbeitsunfähig|arbeitsunfall|unfallanzeige|pflegegrad|schwerbehindert|erwerbsminderung|erwerbsgemindert|berufsunfähig)/i;
const TIER = /tierarzt|tiermedizin|tierärzt|tierklinik|tierpraxis|tierheilprakt|veterinär|\bmed\.\s*vet\b|\bdr\.\s*vet\b|kleintierpraxis|pferdeklinik|pferdepraxis|pferdetierarzt/i;

// 0.4.57 (HS5/Klaus 23.12.2026: 20 Kreditverträge galten als Gesundheit): Klauseln in Verträgen („kein Schutz bei Krankheit“, Ratenschutzversicherung) sagen nichts über
// eine Person. Nur in solchen Verträgen und nur satzweise: der Satz zählt nicht, wenn er eine Regel ist UND keine Tatsache nennt. Im Zweifel bleibt der Brief zurück.
const KREDIT = /(kreditvertrag|darlehens?vertrag|verbraucherdarlehen|ratenkredit|nettodarlehensbetrag|darlehensnehmer|kreditnehmer|sollzins|ratenschutz|restschuldversicherung|restkreditversicherung|kreditlebensversicherung|versicherungsbedingungen)/i;
const VERTRAG_GESUND = /(betreuungsvertrag|pflegevertrag|heimvertrag|behandlungsvertrag|krankenversicherung|krankentagegeld|krankenzusatz|zahnzusatz|gesundheitsfrage|gesundheitserklärung|gesundheitsprüfung|gesundheitszustand|gesundheitsangaben)/i;
const LEISTUNGSBRIEF = /(leistungsantrag|leistungsmitteilung|leistungsprüfung|leistungsabrechnung|schaden(?:s)?(?:meldung|anzeige|nummer)|versicherungsfall vom|krankmeldung|attest|(?:ihr|ihre|ihren) (?:antrag auf leistung|meldung|leistungsfall|versicherungsfall))/i;
/** Allgemeine Wörter, die als Aufzählung im Vertrag stehen; eine genannte Krankheit (Depression, Krebs …) gehört nicht dazu. */
const KLAUSELWORT = /(?<![\p{L}])(?:(?:vor)?(?:krankheit|erkrankung)(?:en|s)?|schwangerschaft(?:en)?|mutterschutz(?:es|frist|fristen)?|berufsunfähig(?:keit)?|erwerbsminderung|arbeitsunfähig(?:keit)?|krankengeld|arbeitsunfall|ärztlich\p{L}*|behinderung(?:en)?)(?![\p{L}])/giu;
/** Ausschluss-Aufzählung („… insbesondere Krebs, HIV, Diabetes“): erst ab drei genannten Krankheiten im selben Satz */
const AUSSCHLUSS = /(ausgeschlossen|ausschluss|ausschlüsse|kein(?:e|en)? (?:anspruch|leistung|schutz|versicherungsschutz)|nicht versichert|insbesondere|\bz\.\s?b\.|ernstlich|ernsthaft)/i;
const BEDINGT = /(\bwenn\b|\bfalls\b|\bsofern\b|\bsoweit\b|im falle|im fall|im sinne|\bbei\b)/i;
/** Eine Tatsache über jemanden: Name mit Anrede in derselben Zeile, Beginn, Anerkennung, „wegen Ihrer …“, angekreuzt */
const TATSACHE = /(diagnos|bei ihnen\b|\bgrund:|\bablehn|\blehnen wir|\b(?:länger|schwer|chronisch|akut|langwierig)\p{L}* \p{L}*(?:krank|erkrank|behinder)|\bicd\b|arbeitsunfähig erkrankt|\b(?:derzeit|zurzeit|zur zeit|aktuell|momentan)\b|\bseit (?:dem )?\d|\b(?:vom|ab(?: dem)?) \d{1,2}\.|\b(?:wegen|aufgrund|auf grund|infolge) (?:ihr|sein|mein|dein|der|einer)\p{L}* (?:\p{L}+ )?\p{L}*(?:krank|unfähig|behinder|schwanger|minderung)|\bleide[tn]?\b|\banerkannt|\berkennen\b|bewillig|\bich (?:bin|war|habe|hatte)\b|\bmeine[rnms]? \p{L}*(?:krank|erkrank|unfähig|behinder|schwanger|minderung)|☒|☑|\[x\]|:\s*ja\b)/iu;
const TATSACHE_SIE = /(\bda sie\b|\bsie (?:sind|waren|haben|hatten)\b|\b(?:darlehensnehmer|kreditnehmer|versicherungsnehmer|versicherte|kunde|kundin)\p{L}*(?: person)? (?:ist|war|hat|hatte)\b|\bihre[rnms]?\s+(?:\p{L}+\s+)?\p{L}*(?:krankheit|erkrankung|behinderung|schwangerschaft|unfähig|minderung))/iu;
/** Woran eine Klausel zu erkennen ist – ohne so ein Wort im selben Satz zählt das Gesundheitswort (im Zweifel bleibt der Brief hier) */
const KLAUSEL = /(\bwenn\b|\bfalls\b|\bsofern\b|\bsoweit\b|im falle|im fall|versicher|leistung|anspruch|\bschutz|todesfall|\btod\b|arbeitslos|ausgeschlossen|ausschluss|ausschlüsse|nachzuweisen|nachweis|karenzzeit|wartezeit|bedingung|risik|prämie|zahlungsverkehr|\bz\.\s?b\.|insbesondere|\bruht\b)/i;
/** Name in derselben Zeile: „Frau X“ oder „Versicherte Person: Vorname Nachname“ (Fund der FA 23.12.) */
const ZEILE_PERSON = /(?<![\p{L}])(?:Herrn?|Frau)\s+\p{Lu}|(?:[Pp]erson|[Nn]ehmer(?:in)?|[Nn]ame|Kund(?:e|in)|Versicherte[rn]?)\s*:\s*\p{Lu}\p{L}+[ ,]+\p{Lu}/u;
/** „Vorerkrankung: Rücken“ – Feld mit einem Wert, der selbst keine Klausel ist */
const feldWert = (rest: string) => { const m = /^[ \t]*:[ \t]*(\S[^\n]*)/.exec(rest); return !!m && !KLAUSEL.test(m[1]); };
const tatsache = (t: string, zeile: string) => TATSACHE.test(t) || (TATSACHE_SIE.test(t) && !BEDINGT.test(t)) || ZEILE_PERSON.test(zeile);
/** Der Text ohne Vertragsklauseln; unverändert, wenn es kein solcher Vertrag ist. */
export function ohneKlauseln(d: Datei, text: string): string {
  const voll = d.volltext || text;
  const kredit = KREDIT.test(voll) || (/^(?:kredit|darlehens)?vertrag/i.test(d.felder.schriftstueck?.wert || "") && /\b(?:kredit|darlehen)/i.test(voll)); // einzelne Vertragsseite ohne Überschrift
  const vertragArt = /vertrag/i.test(d.felder.schriftstueck?.wert || ""), titel = voll.split("\n").map((z) => z.trim()).filter(Boolean).slice(0, 8).join("\n");
  if (!vertragArt && (/sehr geehrte/i.test(voll) || !KREDIT.test(titel))) return text; // ein Brief an jemanden ist kein Vertragstext
  if (!kredit || VERTRAG_GESUND.test(voll) || LEISTUNGSBRIEF.test(voll.slice(0, 800))) return text;
  return text.split(/(?<=[.;!?])\s+(?=[\p{Lu}\d(•–-])|\n\s*\n/u).map((satz) => {
    // höchstens 600 Zeichen Umgebung: ein Vertrag ohne Satzzeichen ist ein einziger „Satz“ (260 000 Zeichen dauerten 7 s)
    const nahe = (von: number, bis: number) => { const vor = satz.slice(Math.max(0, von - 600), von), nach = satz.slice(bis, bis + 600), mitte = satz.slice(von, bis);
      return tatsache(vor.slice(-90) + mitte + nach.slice(0, 60), vor.slice(vor.lastIndexOf("\n") + 1) + mitte + (nach.includes("\n") ? nach.slice(0, nach.indexOf("\n")) : nach)) || feldWert(nach); };
    const genannt = new Set([...satz.matchAll(new RegExp(ZUSTAND.source, "giu"))].map((m) => m[0].toLowerCase()));
    if (genannt.size >= 3 && AUSSCHLUSS.test(satz) && !nahe(0, satz.length)) return "";
    return satz.replace(KLAUSELWORT, (w, ...r) => { const p = r.find((x) => typeof x === "number") as number; return !KLAUSEL.test(satz.slice(Math.max(0, p - 600), p) + satz.slice(p + w.length, p + w.length + 600)) || nahe(p, p + w.length) ? w : " "; });
  }).join("\n");
}

/** Brief zu Kredit/Ratenschutz, der über die Person spricht („für Ihre Arbeitsunfähigkeit ab 03.03. zahlen wir …“) */
const leistungsfall = (d: Datei) => { const t = d.volltext || d.kopfText || ""; return KREDIT.test(t) && !/vertrag/i.test(d.felder.schriftstueck?.wert || "") && /\bihre[rnms]?\s+(?:\p{L}+\s+)?(?:arbeitsunfähig|krankschreib)/iu.test(t) && /(sehr geehrte|zahlen wir|leisten wir|erhalten sie)/i.test(t); };

export const istGesundheit = (d: Datei) => { const kopf = ohneKlauseln(d, (d.kopfText || d.volltext || "").slice(0, 800));
  const voll = ohneKlauseln(d, d.volltext || kopf), vertrag = /\barbeitsvertrag|\banstellungsvertrag/i.test(kopf);
  const zusammenhang = GESUND_ZUSAMMENHANG.test(voll);
  const diagnose = /\bdiagnose/i.test(voll) && zusammenhang;
  // HS4 17.12. (Runde 4): Betreuungsbeschluss/Betreuungsgericht immer Gesundheit (auch ohne „Diagnose“)
  const betreuung = /betreuungsbeschluss|betreuungsgericht/i.test(voll);
  const absenderKopf = [d.felder.absender?.wert || "", ...kopf.split(/\n/).map((z) => z.trim()).filter(Boolean).slice(0, 1)].join("\n");
  // HS4 17.12. (Runde 6, D1): erst die Menschen-Riegel, dann die Tier-Ausnahme – schreibt die Tierpraxis als Arbeitgeber über ihre Mitarbeiterin
  // (Schwangerschaft, arbeitsunfähig, Unfallanzeige), bleibt es Gesundheit; „Diagnose“ allein (Kater, FORL) hebt die Ausnahme nicht auf.
  // HS4 17.12. (Runde 7): vor der Tier-Ausnahme auch die Riegel (Krankheit/Behinderung, Erwerbsminderung, ICD) – wie die FA (gesundheit-ki.ts)
  const riegel = (ZUSTAND.test(voll) && !vertrag) || (ERWERB.test(voll) && !ERWERB_NICHT.test(voll)) || ICD.test(voll);
  if (TIER.test(absenderKopf) && !betreuung && !riegel && !MENSCH.test(voll) && !UNTERBRINGUNG.test(voll)) return d.felder.kategorie?.wert === "Gesundheit & Pflege" && d.felder.kategorie?.quelle === "du";
  const au = /\barbeitsunfähig/i.test(kopf) && !vertrag && /(bescheinigung|seit|voraussichtlich|erstbescheinigung|folgebescheinigung)/i.test(kopf);
  const befundArt = /^befund/i.test(d.felder.schriftstueck?.wert || "") && zusammenhang;
  const kopfZeilen = [d.felder.absender?.wert || "", ...kopf.split(/\n/).map((z) => z.trim()).filter(Boolean).slice(0, 3)].join("\n");
  const kasse = KASSE.test(kopfZeilen) && !KASSE_NICHT.test(voll);
  const fach = FACH_KOPF.test(kopf) && !vertrag;
  const erwerb = ERWERB.test(voll) && !ERWERB_NICHT.test(voll);
  const zustand = (ZUSTAND.test(voll) && !vertrag) || erwerb || UNTERBRINGUNG.test(voll); // Klauseln im Arbeitsvertrag (Zusatzurlaub, BEM) zählen nicht
  return d.felder.kategorie?.wert === "Gesundheit & Pflege" || GESUND_ART.test(d.felder.schriftstueck?.wert || "") || befundArt || (GESUND_KOPF.test(kopf) && !(vertrag && !/ärztlich|attest/i.test(kopf))) || ICD.test(voll) || diagnose || betreuung || au || zustand || kasse || fach || leistungsfall(d); };
