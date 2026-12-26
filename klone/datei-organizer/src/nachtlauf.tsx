// Nachtlauf (HS2/Klaus 14.12.2026, 2.28.120): komplett IM Organizer. Ein Knopf übernimmt den angefangenen Einlese-Stand (oder den gewählten
// Ordner), öffnet die Quelle ohne neue Ordnerwahl und arbeitet alle Stapel durch: lesen, trennen, als Briefe in die Liste, danach alle Siebe
// ohne Halt. Ergebnis = getrennte, sortierte Briefe im Organizer, Unsicheres mit „bitte prüfen“. In eine Akte geht NICHTS von selbst – erst
// nach einem Klick (Alle-Haken → Übergeben, rotes „Bestätigen?“). Der Stand wird nach jedem Stapel gemerkt (übersteht Neustart und Update);
// schon erledigte Stapel werden übersprungen. Der Motor (seit 2.28.120: stapel-werkzeug/nachtlauf.ts – hält nie an, Fehlerzeilen, SHA-256-Erledigtes,
// nachts „Genau“, wach halten) und die Punkte (stapel-werkzeug/aktiv.tsx) kommen byte-gleich aus der Familienakte; hier nur der Anschluss:
// welche Dateien (alle PDFs in EINEM Motorlauf, Datei erst bei Bedarf geholt), wohin die Teile gehen (Liste des Organizers), Gründe für „bitte prüfen“ (StapelTeil.pruefen).
import { fortHinweis } from "./fortsetzen.ts";
import { useEffect, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { Info } from "./ui.tsx";
import { pause } from "./pause.ts";
import { herzschlag, letzterHerzschlag, stillstandAb } from "./herzschlag.ts";
import { fotoAufbereiten, pdfAusSeiten } from "./scan.ts";
import { unsicherKern, offeneFelder } from "../lib/siebe.ts";
import { alsQuellDatei, zAktuell } from "./stapel-fenster.tsx";
import { stapelDiensteDo, wachGeteilt } from "./stapel-anschluss.tsx";
import { STAPEL_SPEICHER, TEIL_ORDNER } from "./stapel-namen.ts";
import { rahmen, rahmenVorgang } from "./rahmen.ts";
import { leserWaehlen, leserWahl } from "./lesekern.ts";
import { ausAuswahl, mitGroesse, nativerOrdner, nativWaehlen } from "./quellen.ts";
import { ordnerInhaltWaehlen } from "./ordner-wahl.ts";
import { kopienStand, mb } from "./datei-speicher.ts";
import { arbeitMoeglich, haeppchenBytes, SPEICHER_PAUSE_AB, speicherAnteil } from "./arbeit-ablage.ts";
import { nachtlauf, restText, type Nachtlauf, type NachtlaufSpeicher, type NachtlaufStand } from "../stapel-werkzeug/nachtlauf.ts";
import type { StapelQuelle, StapelTeil } from "../stapel-werkzeug/anschluss";
import { Aktiv, kurzAus, laufText, phaseVon, useBewegung } from "../stapel-werkzeug/aktiv.tsx";
import { phaseText } from "../stapel-werkzeug/aktiv-text.ts";
import type { AppZustand } from "./app.tsx";
import type { Quelle, QuellDatei } from "./quellen.ts";
import { gesiebt, hakenGilt } from "./ziel.tsx";
import { ablageLaeuft } from "./ablage.ts";

const MERKER = "do-nachtlauf-v1";
export type NachtStand = {
  fassung: 1; quelleName: string; quelleArt: string; merkId?: string;
  /** Dateien im Ordner, davon PDFs (Stapel) */
  gesamt: number; stapel: number;
  /** erledigte Stapel (Pfad im Ordner) */
  erledigt: string[];
  /** Briefe, die dieser Lauf in die Liste gebracht hat (Pfad in der Liste) */
  pfade: string[];
  unlesbar: string[]; keinPdf: number; zuGross: number; ausTeilen: number;
  /** Nicht-PDF nach Art (HS2 15.12.: aufschlüsseln, Bilder als PDF anbieten); Bilder = Pfade in der Liste */
  bilder?: string[]; sonstige?: number;
  laeuft: boolean; fertig?: string; text?: string;
  /** Zeit der letzten Bewegung (für „hängt?“), „Anhalten“ getippt, beim letzten Schließen noch gelaufen (dann von selbst weiter) */
  bewegt?: number; haltWunsch?: boolean; unterbrochen?: boolean;
  /** 2.28.121 (HS2 A2/A3): Pause wegen Speicher – „haeppchen“ (ohne Schreibrecht ≥ 300 MB Kopien, geht nach der Übergabe von selbst
   *  weiter), „speicher“ (Gerät ≥ 85 % voll), „abbruch“ (z. B. es lief schon ein Lauf). */
  pause?: "haeppchen" | "speicher" | "abbruch";
  /** 0.4.44 (HS3/Klaus 16.12.): Datei in Arbeit (für „Diese Datei überspringen“), übersprungene Dateien („Später prüfen“), wie oft eine Datei hing
   *  (zweimal → beim nächsten Start von selbst übersprungen, „zweimal ohne Fortschritt – einzeln prüfen“). */
  aktuellPfad?: string; spaeter?: string[]; haengt?: Record<string, number>;
  /** 2.28.124 (C/E): Stapel, die schon getrennt in der Liste stehen (nicht noch einmal geholt) */
  schonGetrennt?: string[];
  /** … bzw. schon erledigt, aber ihre Briefe stehen nicht mehr in der Liste (übergeben oder entfernt) */
  schonErledigt?: string[];
  /** 0.4.61 (Klaus 24.12.): Ergebniszeile geschlossen – der Stand bleibt, sonst böte die Seite „Alles automatisch verarbeiten“ für gerade Fertiges an. */
  geschlossen?: boolean;
};
let stand: NachtStand | null = lesen();
const hoerer = new Set<() => void>();
const melden = () => { schreiben(); hoerer.forEach((h) => h()); };
// 0.4.44 (HS3/Klaus 16.12.): wer vor dem Schließen „Anhalten“ getippt hat, findet den Lauf angehalten vor – er läuft nicht von selbst weiter.
/** HS4 16.12.: nie „PDF 0 von 77“ – vor dem ersten PDF „noch nicht begonnen“. */
function angehaltenText(x: NachtStand) { return (x.erledigt || []).length ? `Angehalten bei PDF ${(x.erledigt || []).length} von ${x.stapel}.` : `Angehalten – noch nicht begonnen (${x.stapel} PDF).`; } // Funktion (nicht const): lesen() läuft schon beim Laden des Moduls
function lesen(): NachtStand | null { try { const x = JSON.parse(localStorage.getItem(MERKER) || "null"); if (!(x && x.fassung === 1)) return null;
  const halt = !!x.laeuft && !!x.haltWunsch && !x.fertig;
  return { ...x, laeuft: false, haltWunsch: false, unterbrochen: !!x.laeuft && !x.fertig && !halt, ...(halt ? { text: angehaltenText(x) } : {}) }; } catch { return null; } }
function schreiben() { try { if (stand) localStorage.setItem(MERKER, JSON.stringify(stand)); else localStorage.removeItem(MERKER); } catch { /* nur diese Sitzung */ } }
const abo = (f: () => void) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
export const nachtStand = () => stand;
export const useNacht = () => useSyncExternalStore(abo, () => stand);
/** Für die Sperren der Ordner-Seite: zeichnet neu, sobald ein Lauf beginnt oder endet. */
export const useLaufAktiv = () => useSyncExternalStore(abo, () => laufAktiv());
/** 0.4.44: startet gerade (Tipp oder Selbststart nach dem Öffnen) – die Seite zeigt sofort „Startet …“ statt eines Knopfs, der Tipps schluckt. */
export const useStartet = () => useSyncExternalStore(abo, () => startet || !!(stand?.unterbrochen && !stand.laeuft));
const tick = () => pause(120);

/** 0.4.45 (Klaus 17.12.: „PDF 71 von 93“, nach dem Öffnen „65 von 93 erledigt“): EINE Zählweise – die feste Nummer der Datei, bei der der Lauf
 *  stand (wie in der Laufzeile); erledigt kann kleiner sein (übersprungene, noch offene davor), darum nicht diese Zahl. */
export function weiterBei(s: { text?: string; erledigt: string[]; stapel: number }): string {
  const m = /PDF (\d+) von (\d+)/.exec(s.text || "");
  return m ? `bei PDF ${m[1]} von ${m[2]}` : `bei PDF ${Math.min(s.stapel, s.erledigt.length + 1)} von ${s.stapel}`;
}

// ---------- Gründe für „bitte prüfen“ aus dem Motor (StapelTeil.pruefen, z. B. „Seite 2 schlecht gelesen“) ----------
const GRUENDE = "do-pruefgruende-v1";
let gruende: Record<string, string[]> = (() => { try { const x = JSON.parse(localStorage.getItem(GRUENDE) || "{}"); return x && typeof x === "object" ? x : {}; } catch { return {}; } })();
const gruendeSchreiben = () => { try { localStorage.setItem(GRUENDE, JSON.stringify(gruende)); } catch { /* nur diese Sitzung */ } };
/** Gründe, warum diese Datei geprüft werden soll (leer = keine) – die Liste filtert danach mit. */
export const pruefGruende = (pfad: string): string[] => gruende[pfad] || [];
/** 0.4.45 („Nochmal genau lesen“): Gründe einer Datei ersetzen (leer = keine mehr); die Liste zeichnet über `abo` neu. */
export function pruefGruendeSetzen(pfad: string, neu: string[]) { if (neu.length) gruende[pfad] = neu; else delete gruende[pfad]; gruendeSchreiben(); hoerer.forEach((h) => h()); }
/** „bitte prüfen“: offene Felder der Siebe ODER ein Grund aus dem Motor. */
// 0.4.45 (Klaus 17.12.: „Unsichere zeigen (250)“ bei ~280 Dateien): „Seite n schlecht gelesen“ allein macht eine Datei nicht unsicher, wenn der Kern
// alle Felder sicher hat (bekannte Serie, gelernter Absender) – der Hinweis bleibt am Brief („Nochmal genau lesen“). Andere Gründe (übersprungen,
// zweimal ohne Fortschritt, „Seite passt evtl. zu Brief k“) zählen weiter.
// 0.4.45 (HS4/Klaus 17.12.): unsicher = Art oder Bereich offen (offener Absender/Person nur als Hinweis an der Zeile)
export const bittePruefen = (d: { pfad: string } & Parameters<typeof offeneFelder>[0]) => !hakenGilt(d) && (unsicherKern(d) || pruefGruende(d.pfad).some((g) => !/schlecht gelesen/.test(g)));

// ---------- Motor (stapel-werkzeug/nachtlauf.ts) ----------
// 0.4.44 (HS4 16.12.): eine PDF je Schub – die Datei wird erst geholt, wenn sie dran ist. Mit 6 holte der Lauf fünf Dateien im Voraus; hing das Holen,
// nannte die Zeile noch die vorige Datei, der Knopf „„Name“ überspringen“ aber die geholte (Foto w1). Zugleich liegt am Handy nur eine PDF im Speicher.
/** Haken des laufenden Laufs für den Motor (vor/nach jeder Datei) – gesetzt in nachtStartenInnen. */
let laufHaken: { vor: (i: number) => Promise<void | { anhalten: string }>; nach: (q: StapelQuelle, e: { teile: StapelTeil[]; fehler?: string; uebersprungen?: boolean }) => Promise<void> } | null = null;
const motorSpeicher: NachtlaufSpeicher = {
  lesen: () => { try { return JSON.parse(localStorage.getItem("do-motor-v1") || "null") as NachtlaufStand | null; } catch { return null; } },
  schreiben: (x) => { try { if (x) localStorage.setItem("do-motor-v1", JSON.stringify(x)); else localStorage.removeItem("do-motor-v1"); } catch { /* nur diese Sitzung */ } },
};
/** Was der laufende Schub braucht: die Quelle (für die Liste) und die Originale je Pfad. */
let schub: { q: Quelle; orig: Map<string, QuellDatei>; basis: number; erledigt: Set<string> } | null = null;
let motorObj: Nachtlauf | null = null;
function motor(): Nachtlauf {
  if (motorObj) return motorObj;
  const r = rahmen();
  motorObj = nachtlauf({
    dienste: stapelDiensteDo, uebergeben: motorUebergeben, speicher: motorSpeicher,
    vorStapel: async (i) => laufHaken?.vor(i), nachStapel: async (q, e) => { await laufHaken?.nach(q, e); },
    // Paket 122 (große Dateien): jeder Teil wird angelegt, in die Liste gelesen und freigegeben, bevor der nächste kommt
    uebergebenEinzeln: async (q, t, k, n) => (await motorUebergeben(q, [t], true, undefined, teilAlt() || k >= n))[0] ?? null, // 2.28.131: erledigt erst mit dem letzten Brief
    name: "Automatisch", leiste: `${r?.name || "Datei-Organizer"} verarbeitet`,
    lesart: r?.lesart || { lesen: leserWahl, waehlen: leserWaehlen }, wach: r?.wach ? async () => wachGeteilt()! : undefined,
    ...((STAPEL_SPEICHER as { kleingedruckt?: string }).kleingedruckt ? { kleingedruckt: (STAPEL_SPEICHER as { kleingedruckt?: string }).kleingedruckt } : {}),
  });
  motorObj.hoeren((m) => {
    if (!stand?.laeuft || !m || !schub || !m.aktuell?.name) return; // zwischen zwei Dateien bleibt die letzte Zeile stehen
    // EINE Zahl (HS2 C14): PDF k von N (N = Stapel im Ordner), dazu die Seite
    // 0.4.44 (HS3 16.12.): feste Nummer je Datei = ihre Stelle in der Ordnerliste (Erledigte mitgezählt) – bleibt über Neustarts gleich
    const pfadJetzt = [...schub.orig.values()].find((d) => d.name === m.aktuell!.name)?.pfad;
    const nr = Math.min(stand.stapel, nummerNach.get(m.aktuell.name) ?? schub.basis + Math.max(1, m.nr));
    // Neuansetzen derselben Datei: die gemerkten Seiten kommen sofort – sagen, dass es dort weitergeht
    if (m.aktuell.seiten && !ersteSeite.has(m.aktuell.name)) ersteSeite.set(m.aktuell.name, m.aktuell.seite);
    const fort = fortHinweis(ersteSeite.get(m.aktuell.name), m.aktuell.seite, m.aktuell.speichern);
    stand = { ...stand, bewegt: m.bewegt, aktuellPfad: pfadJetzt || stand.aktuellPfad, text: stand.haltWunsch ? "Hält nach der aktuellen Datei an …" : laufText({ pdf: nr, pdfs: stand.stapel, seite: m.aktuell.seite, seiten: m.aktuell.seiten, speichern: m.aktuell.speichern, name: m.aktuell.name, zusatz: [fort, m.restMs ? `Rest ≈ ${restText(m.restMs)}` : ""].filter(Boolean).join(" · ") || undefined }) }; // 2.28.130: geschätzte Restzeit
    melden(); rahmenVorgang("do-nachtlauf", { text: `Automatisch · ${stand.text}`, wert: nr, max: stand.stapel });
  });
  return motorObj;
}
/** 2.28.124 (G2, Klaus 17.12.: große Scans 31–45 MB wurden „zu groß zum Einlesen“ ungetrennt übersprungen): der automatische Lauf nimmt PDFs bis
 *  NACHT_BIS – der Motor holt jede Datei erst, wenn sie dran ist, und liest sie Seite für Seite (Herzschlag je Seite). Die 30-MB-Grenze bleibt fürs
 *  Einlesen in einem Zug und das Stapel-Fenster. */
export const NACHT_BIS = 200 * 1024 * 1024;
export const fuerNacht = (d: QuellDatei) => /\.pdf$/i.test(d.name) && !d.pfad.startsWith(`${TEIL_ORDNER}/`) && (d.groesse === undefined || d.groesse <= NACHT_BIS);
/** 2.28.124 (C, Klaus 17.12.): welcher Stapel welche Briefe ergab (Pfad → Brief-Pfade), auf dem Gerät gemerkt. Ein neuer Lauf über denselben Ordner
 *  legt einen schon getrennten Stapel nie noch einmal ungetrennt in die Liste, solange einer seiner Briefe dort steht. */
const BRIEFE_KEY = "do-stapel-briefe-v1";
const briefeLesen = (): Record<string, string[]> => { try { return JSON.parse(localStorage.getItem(BRIEFE_KEY) || "{}") || {}; } catch { return {}; } };
// 2.28.131: ergänzen statt ersetzen – der Lauf meldet die Briefe eines großen Stapels einzeln; vorher blieb nur der letzte gemerkt
export function briefeMerken(stapel: string, briefe: string[]) { try { const m = briefeLesen(); m[stapel] = teilAlt() ? briefe.slice(0, 400) : [...new Set([...(m[stapel] || []), ...briefe])].slice(0, 400); localStorage.setItem(BRIEFE_KEY, JSON.stringify(m)); } catch { /* voll: dann gilt die Schätzung */ } }
/** Nur die Gegenprobe: Stand bis 0.4.46 – ein teilweise gespeicherter Stapel gilt als ganz getrennt, schon gespeicherte Briefe werden noch einmal angelegt. */
const teilAlt = () => !!(globalThis as { __teilFortsetzenAlt?: boolean }).__teilFortsetzenAlt;
const halbAlt = () => !!(globalThis as { __halbeStapelAlt?: boolean }).__halbeStapelAlt;
/** 2.28.131 (Gerätefund 20.12.: Lauf mitten im Speichern eines Stapels mit 36 Briefen unterbrochen): welche Briefe dieses Stapels schon gespeichert
 *  sind – gemerkt oder in der Liste, Name „<Stapel> – Brief k von n.pdf“. `ganz` = alle n da (oder ein Brief ohne diese Form, wie bisher). */
export function briefeGespeichert(stapel: string, name: string, liste: { pfad: string }[]): { pfade: Set<string>; ganz: boolean } {
  const vor = `${TEIL_ORDNER}/${name.replace(/\.pdf$/i, "")} – Brief `;
  const pfade = new Set([...(briefeLesen()[stapel] || []), ...liste.map((d) => d.pfad)].filter((p) => p.startsWith(vor)));
  if (!pfade.size) return { pfade, ganz: false };
  const nr = new Set<number>(); let n = 0, fremd = false;
  for (const p of pfade) { const m = /^(\d+) von (\d+)(?:_\d+)?\.pdf$/i.exec(p.slice(vor.length)); if (!m) { fremd = true; continue; } nr.add(Number(m[1])); n = Math.max(n, Number(m[2])); }
  return { pfade, ganz: teilAlt() || fremd || (n > 0 && nr.size >= n) };
}
/** 0.4.62: wurde hier schon einmal ein Scan getrennt? Erst dann gibt es „Scan neu trennen“. */
export const schonGetrenntes = () => Object.keys(briefeLesen()).length > 0;
export function briefeVergessen() { try { localStorage.removeItem(BRIEFE_KEY); } catch { /* egal */ } }
/** Stehen Briefe dieses Stapels schon in der Liste? Ohne Merker (Lauf aus 0.4.44 oder älter): ja, sobald überhaupt getrennte Briefe da sind –
 *  der Motor kennt den Inhalt als erledigt, also wurde er schon getrennt. */
export function briefeInListe(stapel: string, liste: { pfad: string }[]): boolean {
  const b = briefeLesen()[stapel];
  if (b?.length) { const da = new Set(liste.map((d) => d.pfad)); return b.some((p) => da.has(p)); }
  return liste.some((d) => d.pfad.startsWith(`${TEIL_ORDNER}/`));
}
/** 0.4.44: Nummer je PDF (Name → Stelle in der sortierten Ordnerliste) und die erste gemeldete Seite je Datei (für „setzt bei Seite x fort“). */
const nummerNach = new Map<string, number>();
const ersteSeite = new Map<string, number>();
export const ordnungPdf = (a: QuellDatei, b: QuellDatei) => a.pfad.localeCompare(b.pfad, "de", { numeric: true });
/** Teile eines Stapels in die Liste des Organizers (nie in eine Akte): ganz = das Original, sonst neue Dateien unter „Stapel/“. */
async function motorUebergeben(q: StapelQuelle, teile: StapelTeil[], aufgeteilt: boolean, teilFertig?: (k: number) => void, letzter = true): Promise<string[]> {
  const z = zAktuell(); if (!z || !schub) return [];
  const pfad = q.itemId || q.key, d = schub.orig.get(pfad); schub.erledigt.add(pfad);
  const inListe = (p: string) => (zAktuell() || z).dateien.some((x) => x.pfad === p);
  const belegt = new Set((zAktuell() || z).dateien.map((x) => x.pfad));
  let neu: QuellDatei[] = []; const uebersprungen: string[] = [];
  if (!aufgeteilt && teile.length === 1) {
    // ganz: das Original – mit den Bytes, die der Motor schon hat (nicht noch einmal vom Ordner lesen)
    const f = teile[0].datei || q.file;
    if (!inListe(pfad)) neu = [d ? { ...d, ...(f ? { lesen: async () => new Uint8Array(await f.arrayBuffer()) } : {}), ...(teile[0].text.trim() ? { text: teile[0].text } : {}) } : await alsQuellDatei(teile[0], belegt, "", schub.q)];
    // 0.4.45: steht der Stapel schon in der Liste (z. B. aus „Einzelne Dateien“) und hat noch keinen Text, bekommt er den gelesenen Text des Laufs
    // (vorher blieb er leer – Absender „unbekannt“, nichts zu bearbeiten, „Nochmal genau lesen“ ohne Vergleich)
    else if (teile[0].text.trim() && !((zAktuell() || z).dateien.find((x) => x.pfad === pfad)?.volltext || "").trim()) (zAktuell() || z).textSetzen(pfad, teile[0].text);
  } else {
    // 2.28.131: nach einer Unterbrechung mitten im Speichern sind die ersten Briefe schon da – nicht noch einmal anlegen (gleicher Name, gleiche Trennung)
    const schon = teilAlt() ? new Set<string>() : briefeGespeichert(pfad, q.name, (zAktuell() || z).dateien).pfade;
    for (const t of teile) { const p = `${TEIL_ORDNER}/${t.datei.name}`; if (schon.has(p)) { uebersprungen.push(p); continue; } neu.push(await alsQuellDatei(t, belegt, TEIL_ORDNER, schub.q, { datei: q.name, groesse: d?.groesse })); }
  }
  // 0.4.44 (HS3 16.12., Punkt 5): Teile einzeln einlesen – bei einem großen Scan (41 Teile) hing das Einlesen aller Teile in einem Zug; so steht
  // nach jedem Teil ein Stand in der Zeile, und ein Stillstand trifft nur einen Teil.
  for (let i = 0; i < neu.length; i++) {
    herzschlag(); // jeder eingelesene Teil ist ein Lebenszeichen; „Briefe speichern k von n“ zählt der Motor über teilFertig
    await (zAktuell() || z).einlesenAus({ ...schub.q, dateien: async () => [neu[i]] }, true, { direkt: true, still: true }); teilFertig?.(i + 1); await tick();
  }
  if (neu.length) (zAktuell() || z).setMeldung(null);
  if (aufgeteilt && inListe(pfad)) { (zAktuell() || z).entfernen([pfad], "Der getrennte Stapel wurde"); await tick(); }
  // Erst steht die Liste sicher, dann gilt etwas als getrennt bzw. erledigt (Merker hier und im Motor): endete die App dazwischen hart, fehlten die Briefe, der
  // Scan galt als fertig, und das Aufräumen beim Start löschte ihre Dateien in „_Organizer-Arbeit“ (Fund 26.12.2026, mindestens seit 0.4.44). Schalter nur für die Gegenprobe.
  if (!(globalThis as { __ohneSichernAlt?: boolean }).__ohneSichernAlt) await (zAktuell() || z).listeSichern();
  if (aufgeteilt && neu.length) briefeMerken(pfad, neu.map((x) => x.pfad));
  if (uebersprungen.length && !neu.length) { // schon gespeichert: zählt, nichts Neues
    teilFertig?.(teile.length);
    if (stand && letzter && !stand.erledigt.includes(pfad)) { stand = { ...stand, erledigt: [...stand.erledigt, pfad] }; melden(); }
    return uebersprungen;
  }
  const ids = neu.length ? neu.map((x) => x.pfad) : [pfad];
  teile.forEach((t, i) => { if (t.pruefen?.length) gruende[ids[i] ?? ids[0]] = t.pruefen; }); gruendeSchreiben();
  // 0.4.44: erledigt je Datei sofort sichern (nicht erst nach dem Schub) – nach einem Neustart fehlt nichts, die Nummer bleibt
  if (stand) { stand = { ...stand, pfade: [...stand.pfade, ...ids], erledigt: stand.erledigt.includes(pfad) || !letzter ? stand.erledigt : [...stand.erledigt, pfad] }; melden(); }
  return ids;
}
let neuStarten = false;

const basis = (name: string) => name.replace(/\.pdf$/i, "");

/** Ob der Organizer einen Nachtlauf anbieten kann: angefangener Stand, unfertiger Nachtlauf oder ein gewählter Ordner mit PDFs. */
const WIEDER = ["nativ", "ordner", "test"];
export function nachtMoeglich(z: AppZustand): boolean {
  if (stand && !stand.fertig) return true;
  if (z.gewaehlt) return true;
  if (z.angefangen) return true;
  // auch nach einem Neustart (dann ist nur der Name des Ordners gemerkt – die App öffnet ihn wieder, HS2 C12)
  const ordner = !!z.quelle || (!!z.ordnerName && WIEDER.includes(z.quelleArt));
  // 0.4.61 (Klaus 24.12.: „Alles automatisch verarbeiten (271 Dateien)“ für fertige, gerade übergebene Briefe): nur, solange noch eine PDF weder gesiebt noch verarbeitet ist
  const meine = new Set([...(stand?.pfade || []), ...(stand?.erledigt || [])]);
  return ordner && z.dateien.some((d) => d.art === "pdf" && !d.pfad.startsWith(`${TEIL_ORDNER}/`) && !gesiebt(d) && !meine.has(d.pfad));
}

/** Nachtlauf starten bzw. fortsetzen. Kein erneutes Ordnerwählen, wo die App die Quelle still wieder öffnen kann. */
export async function nachtStarten(z: AppZustand, vorgabe?: Quelle): Promise<void> {
  if (stand?.laeuft || startet || einzeln) return; // nie zwei Läufe (HS2 C11)
  if (z.arbeitFehlt) { z.setMeldung({ text: "Automatisch geht gerade nicht: Der Arbeitsordner mit deiner Liste ist nicht erreichbar, die Briefe würden nicht gespeichert.", art: "fehler" }); return; } // 0.4.50
  startet = true; melden();
  const gew = !vorgabe ? z.gewaehlt?.q : undefined; // gewählt, noch nicht gelesen (HS2 C12)
  try { await nachtStartenInnen(z, vorgabe || gew); } finally { startet = false; if (gew) z.gewaehltWeg(); melden(); } // Sperren sofort wieder frei
}
let startet = false;
/** Ist gerade ein Lauf am Werk (automatisch oder der Hintergrund des Stapel-Fensters)? Dann sind Ordnerwahl, Chip und Stapel-Fenster gesperrt. */
export const laufAktiv = () => !!stand?.laeuft || startet || einzeln;
/** 0.4.62: ein einzelner Scan wird neu getrennt (src/neu-trennen.tsx) – sperrt wie ein Lauf. */
let einzeln = false;
export function einzelnSetzen(an: boolean) { einzeln = an; hoerer.forEach((h) => h()); }
/** Grund an gesperrten Knöpfen (Zustände-Regel: ein gesperrter Knopf nennt den Grund). */
export const LAUF_GESPERRT = "Läuft gerade automatisch – erst „Anhalten“, dann geht das wieder.";
/** Der Ordner war nicht erreichbar (Freigabe weg, Speicherkarte): roter Knopf „‚Name‘ neu wählen?“ in der Zeile (HS2 C10). */
let neuWaehlen: string | null = null;
export const ordnerNeuWaehlen = () => neuWaehlen;
async function nachtStartenInnen(z: AppZustand, vorgabe?: Quelle): Promise<void> {
  neuWaehlen = null; melden();
  // Angefangenes Einlesen (auch aus einer älteren Fassung): das schon Gelesene kommt so, wie es ist, in die Liste – nichts wird noch einmal
  // eingelesen; getrennte Stapel werden übersprungen, ungetrennte trennt der Lauf (HS2 C10: ein Weg, nichts doppelt).
  const lauf = z.angefangen ?? (await z.angefangenHolen().catch(() => null));
  if (lauf && !vorgabe) await z.angefangenUebernehmen(lauf).catch(() => {});
  const offen = stand && !stand.fertig && (!vorgabe || stand.quelleName === vorgabe.name) ? stand : null; // anderer Ordner gewählt: neuer Lauf
  const was = offen ? { quelleName: offen.quelleName, quelleArt: offen.quelleArt, merkId: offen.merkId }
    : lauf ? { quelleName: lauf.quelleName, quelleArt: lauf.quelleArt, merkId: lauf.merkId }
    : z.quelle ? { quelleName: z.quelle.name, quelleArt: z.quelle.art, merkId: z.quelle.merkId }
    : z.ordnerName && WIEDER.includes(z.quelleArt) ? { quelleName: z.ordnerName, quelleArt: z.quelleArt } : null;
  if (!was && !vorgabe) { z.setMeldung({ text: "Zum automatischen Verarbeiten erst einen Ordner wählen.", art: "halt" }); return; }
  let q: Quelle | null = vorgabe || await z.quelleWieder(was!).catch(() => null);
  const w = was || { quelleName: vorgabe!.name, quelleArt: vorgabe!.art, merkId: vorgabe!.merkId };
  if (!q && z.quelle && z.quelle.name === w.quelleName) q = z.quelle;
  if (!q) { const so = rahmen()?.stapelOrdner; if (so?.gemerkt()?.name === w.quelleName) { const r = await so.wieder().catch(() => null); if (r?.dateien?.length) q = ausAuswahl(r.dateien, r.name); } } // gemerkter Ordner der Hülle
  if (!q) { neuWaehlen = w.quelleName; melden(); return; } // nie still: roter Knopf „‚…‘ neu wählen?“ in der Zeile
  let liste: QuellDatei[];
  try { liste = await q.dateien(); } catch (e) { z.setMeldung({ text: `„${q.name}“ ist nicht lesbar: ${(e as Error).message}`, art: "fehler" }); return; }

  const pdfs = liste.filter(fuerNacht).sort(ordnungPdf), andere = liste.filter((d) => !fuerNacht(d));
  nummerNach.clear(); ersteSeite.clear(); pdfs.forEach((d, i) => { if (!nummerNach.has(d.name)) nummerNach.set(d.name, i + 1); });
  const zuGross = andere.filter((d) => /\.pdf$/i.test(d.name) && !d.pfad.startsWith(`${TEIL_ORDNER}/`)).length;
  const ausTeilen = andere.filter((d) => d.pfad.startsWith(`${TEIL_ORDNER}/`)).length;
  const keinPdfListe = andere.filter((d) => !/\.pdf$/i.test(d.name) && !d.pfad.startsWith(`${TEIL_ORDNER}/`));
  const bilder = keinPdfListe.filter((d) => BILD.test(d.name)).map((d) => d.pfad);
  stand = { fassung: 1, spaeter: offen?.spaeter || [], haengt: offen?.haengt || {}, quelleName: q.name, quelleArt: q.art, merkId: q.merkId || w.merkId, gesamt: liste.length, stapel: pdfs.length,
    erledigt: offen?.erledigt || [], pfade: offen?.pfade || [], unlesbar: offen?.unlesbar || [], keinPdf: andere.length - zuGross - ausTeilen, zuGross, ausTeilen,
    bilder: offen?.bilder || bilder, sonstige: keinPdfListe.length - bilder.length,
    laeuft: true, haltWunsch: false, pause: undefined, bewegt: Date.now(), text: pdfs.length ? `${pdfs.length} PDF werden vorbereitet …` : `${liste.length} Dateien werden gelesen …` };
  melden();
  const jetztZ = () => zAktuell() || z;
  const inListe = (p: string) => jetztZ().dateien.some((d) => d.pfad === p);
  // 2.28.131: nur ein GANZ gespeicherter Stapel gilt als getrennt; ein teilweise gespeicherter wird fortgesetzt (die fehlenden Briefe)
  // (übergebene/entfernte Briefe zählen für „ganz“ mit, „schon getrennt“ heißt es aber nur, solange Briefe in der Liste stehen – sonst „schon erledigt“ wie bisher)
  const schonGetrennt = (d: QuellDatei) => { const vor = `${TEIL_ORDNER}/${basis(d.name)} – Brief`; const da = jetztZ().dateien.some((x) => x.pfad.startsWith(vor)); return teilAlt() ? da : da && briefeGespeichert(d.pfad, d.name, jetztZ().dateien).ganz; };
  const dazuLegen = async (neu: QuellDatei[]) => { if (!neu.length) return; await jetztZ().einlesenAus({ ...q!, dateien: async () => neu }, true, { direkt: true, still: true }); await tick(); await jetztZ().listeSichern(); jetztZ().setMeldung(null); }; // die eine Zeile sagt den Stand, keine Meldung je Stapel
  let angehalten = false, pause: NachtStand["pause"];
  const wachLauf = wachGeteilt(); await wachLauf?.start(`${rahmen()?.name || "Datei-Organizer"} verarbeitet`); // EIN Wachhalten für den ganzen Lauf (über alle Schübe)
  try {
    // Alles, was kein Stapel ist (Fotos, Word, Mails …), kommt gleich dazu.
    await dazuLegen(andere.filter((d) => !inListe(d.pfad)));
    // 0.4.48 (HS5 20.12., Gerätefund FA 2.28.130 → 131): bis 0.4.46 kam ein Stapel schon nach dem ERSTEN gespeicherten Brief in die Erledigt-Liste –
    // nach einem Neustart mitten im Speichern blieb er so übersprungen und die übrigen Briefe fehlten still. Ein halber Stapel (Briefe dieses Stapels
    // gespeichert, aber nicht alle „Brief k von n“) wird beim Fortsetzen wieder geöffnet; der Motor liest ihn nur, wenn er ihn nicht selbst als
    // erledigt kennt (er merkt erst nach dem letzten Brief), angelegt werden nur die fehlenden Briefe (`motorUebergeben` überspringt die vorhandenen).
    if (!halbAlt()) {
      const halb = new Set(pdfs.filter((d) => stand!.erledigt.includes(d.pfad) && (() => { const b = briefeGespeichert(d.pfad, d.name, jetztZ().dateien); return b.pfade.size > 0 && !b.ganz; })()).map((d) => d.pfad));
      if (halb.size) stand = { ...stand!, erledigt: stand!.erledigt.filter((p) => !halb.has(p)) };
    }
    const erledigt = new Set(stand.erledigt);
    // 0.4.44: übersprungene und zweimal gehangene Dateien nicht noch einmal lesen – ungetrennt in die Liste, „Später prüfen“
    const zuGrossJetzt = new Set(Object.entries(stand!.haengt || {}).filter(([, n]) => n >= 2).map(([p]) => p));
    const auslassen = new Set([...(stand!.spaeter || []), ...zuGrossJetzt]);
    for (const d of pdfs.filter((x) => auslassen.has(x.pfad) && !erledigt.has(x.pfad))) {
      if (!inListe(d.pfad)) await dazuLegen([d]);
      gruende[d.pfad] = [zuGrossJetzt.has(d.pfad) ? "zweimal ohne Fortschritt – einzeln prüfen" : "übersprungen – später prüfen"]; gruendeSchreiben();
      erledigt.add(d.pfad); stand = { ...stand!, erledigt: [...stand!.erledigt, d.pfad], pfade: [...stand!.pfade, d.pfad] };
      if (zuGrossJetzt.has(d.pfad)) jetztZ().setMeldung({ text: `„${d.name}“: zweimal ohne Fortschritt – einzeln prüfen („Stapel prüfen“).`, art: "halt" });
    }
    const rest = pdfs.filter((d) => !erledigt.has(d.pfad) && !schonGetrennt(d));
    // 0.4.44: was schon getrennt in der Liste steht, wird übersprungen – und gesagt; die nächste Nummer ist die feste der Datei
    const schonDaListe = pdfs.filter((d) => !erledigt.has(d.pfad) && schonGetrennt(d)), schonDa = schonDaListe.length;
    if (schonDa) stand = { ...stand!, schonGetrennt: [...new Set([...(stand!.schonGetrennt || []), ...schonDaListe.map((d) => d.pfad)])] };
    if (rest.length) { stand = { ...stand!, text: `PDF ${pdfs.indexOf(rest[0]) + 1} von ${pdfs.length} wird geöffnet …${schonDa ? ` · ${schonDa} schon gespeichert – übersprungen` : ""}` }; melden(); }
    // Paket 122 (HS4 16.12.): EIN Motorlauf über den ganzen Ordner – keine Schübe mehr (zwischen den Schüben war der Dienst aus, die Leiste
    // zählte „n von 6“). Jede Datei wird erst geholt, wenn sie dran ist (`datei()`); Speicher prüft `vorStapel` vor jeder Datei, das Ergebnis je
    // Datei (Teile, unlesbar, übersprungen) kommt über `nachStapel`.
    schub = { q, orig: new Map(rest.map((d) => [d.pfad, d])), basis: stand!.erledigt.length, erledigt: new Set() };
    const quellen: StapelQuelle[] = rest.map((d) => ({ key: d.pfad, itemId: d.pfad, name: d.name,
      // die Datei, deren Bytes gerade geholt werden, ist „aktuell“ – Zeile, Nummer und Knopf nennen dieselbe Datei
      datei: async () => new File([await mitGroesse(d) as BlobPart], d.name, { type: "application/pdf", lastModified: d.geaendert }) }));
    const getrenntJetzt = new Set<string>(); // in diesem Lauf gelesen und getrennt (für „inhaltsgleich mit …“)
    laufHaken = {
      vor: async (i) => {
        const d = rest[i]; if (!d) return;
        stand = { ...stand!, aktuellPfad: d.pfad, bewegt: Date.now(), text: stand!.haltWunsch ? "Hält nach der aktuellen Datei an …" : `PDF ${nummerNach.get(d.name) || pdfs.indexOf(d) + 1} von ${stand!.stapel} · ${d.name}` }; melden();
        if (i === 0) return;
        // Speicher (HS2 A2/A3): ohne Arbeitsordner höchstens HAEPPCHEN_BYTES als Kopie, dann prüfen und übergeben; Gerät ab 85 % voll: Pause.
        if (!arbeitMoeglich(q!) && (await kopienStand()).bytes >= haeppchenBytes()) { pause = "haeppchen"; return { anhalten: "Häppchen voll – bitte prüfen und übergeben" }; }
        const anteil = await speicherAnteil(); if (anteil !== null && anteil >= SPEICHER_PAUSE_AB) { pause = "speicher"; return { anhalten: "Speicher fast voll" }; }
      },
      nach: async (sq, e) => {
        const d = rest.find((x) => x.pfad === (sq.itemId || sq.key)); if (!d) return;
        if (e.fehler) { stand = { ...stand!, unlesbar: [...stand!.unlesbar, d.name], pfade: [...stand!.pfade, d.pfad] }; if (!inListe(d.pfad)) await dazuLegen([d]); } // nicht lesbar: ungetrennt in die Liste, zählt als ein Brief
        else if (e.uebersprungen) {
          // 2.28.124 (C, Klaus 17.12.): der Motor kennt den Inhalt als erledigt. Inhaltsgleich mit einem Stapel, den DIESER Lauf gerade getrennt hat
          // (z. B. „Kopie von scan_0004.pdf“) → wie bisher ungetrennt dazu, die Siebe zeigen „doppelt von …“. Sonst wurde der Stapel in einem früheren
          // Lauf getrennt (Briefe in der Liste oder übergeben/entfernt): nie noch einmal ungetrennt dazu – neu getrennt wird erst nach „Leeren“/„Neu beginnen“.
          // Größe bekannt (Ordner der App, PC-Ordner): ein gleich großer Stapel aus diesem Lauf; sonst (Testordner): dieser Lauf hat schon getrennt und
          // für genau diesen Pfad gibt es keinen Merker aus einem früheren Lauf
          const doppel = !inListe(d.pfad) && !briefeLesen()[d.pfad] && (d.groesse !== undefined
            ? [...getrenntJetzt].some((x) => x !== d.pfad && rest.find((r) => r.pfad === x)?.groesse === d.groesse)
            : getrenntJetzt.size > 0);
          if (inListe(d.pfad)) { /* steht schon da */ }
          else if (doppel) { await dazuLegen([d]); stand = { ...stand!, pfade: [...stand!.pfade, d.pfad] }; }
          else stand = { ...stand!, ...(briefeInListe(d.pfad, jetztZ().dateien) ? { schonGetrennt: [...(stand!.schonGetrennt || []), d.pfad] } : { schonErledigt: [...(stand!.schonErledigt || []), d.pfad] }) };
        } else getrenntJetzt.add(d.pfad);
        stand = { ...stand!, erledigt: stand!.erledigt.includes(d.pfad) ? stand!.erledigt : [...stand!.erledigt, d.pfad] }; melden();
      },
    };
    if (rest.length && !stand!.haltWunsch) {
      const lauf = motor().starten(quellen, q.name);
      if (lauf === false) { pause = "abbruch"; angehalten = true; } // Motor belegt = Abbruch, nicht „fertig“ (HS2 C11)
      else { await lauf; if (motor().stand()?.angehalten) angehalten = true; }
    } else if (stand!.haltWunsch) angehalten = true;
    if (!angehalten) {
      // Alle Siebe ohne Halt: Unsicheres bleibt als „bitte prüfen“ stehen, nichts geht von selbst weiter.
      jetztZ().naechstes(5, { ohneHalt: true }); await tick(); jetztZ().setMeldung(null); // das Ergebnis steht in der einen Zeile
      stand = { ...stand!, laeuft: false, fertig: new Date().toISOString(), text: undefined };
      motor().quittieren();
      await jetztZ().angefangenWeg().catch(() => {});
    } else {
      const bei = stand!.erledigt.length ? `PDF ${stand!.erledigt.length} von ${stand!.stapel}` : "";
      const nochNicht = `noch nicht begonnen (${stand!.stapel} PDF)`;
      const text = !bei ? (pause === "haeppchen" ? `Pausiert – ${nochNicht}: ${mb((await kopienStand()).bytes)} in der App gemerkt.` : pause === "speicher" ? `Speicher fast voll – pausiert, ${nochNicht}.` : pause === "abbruch" ? "Abgebrochen: es lief schon ein Lauf." : `Angehalten – ${nochNicht}.`)
        : pause === "haeppchen" ? `Pausiert bei ${bei}: ${mb((await kopienStand()).bytes)} in der App gemerkt. Bitte prüfen und übergeben, dann geht es von selbst weiter.`
        : pause === "speicher" ? `Speicher fast voll – pausiert bei ${bei}.`
        : pause === "abbruch" ? `Abgebrochen bei ${bei}: es lief schon ein Lauf.`
        : `Angehalten bei ${bei}.`;
      stand = { ...stand!, laeuft: false, pause, text };
    }
  } finally {
    void wachLauf?.stop();
    rahmenVorgang("do-nachtlauf", null); schub = null; laufHaken = null;
    if (stand) stand = { ...stand, laeuft: false, haltWunsch: false, unterbrochen: false };
    melden();
  }
  if (neuStarten) { neuStarten = false; void nachtStarten(z); }
}
/** HS4/Klaus 17.12. (Liste ersetzt): nach einem Ersetzen bzw. „Neu beginnen“ gilt kein Stapel mehr als erledigt – sonst legte ein neuer
 *  automatischer Lauf über denselben Ordner die schon einmal getrennten Stapel ungetrennt in die Liste. */
export function erledigtVergessen() { if (laufAktiv()) return; motor().verwerfen(); if (stand?.fertig) { stand = null; melden(); } }
/** „Anhalten“: nach der aktuellen Datei (Motor), der Stand bleibt. */
export const nachtAnhalten = () => { if (!stand?.laeuft) return; stand = { ...stand, haltWunsch: true, text: "Hält nach der aktuellen Datei an …" }; melden(); motorObj?.anhalten(); };
/** „hängt? · Neu starten“: die aktuelle Datei bricht ab (gelesene Seiten bleiben gemerkt), danach geht es von dort weiter. */
/** 0.4.44 (HS3/Klaus 16.12.): „Diese Datei überspringen“ bei „hängt?“ – die Datei kommt nach „Später prüfen“, die Seite lädt neu (ein echter Stillstand,
 *  z. B. Speicherdruck bei einem großen Scan, löst sich so) und der Lauf macht von selbst mit der nächsten Datei weiter. */
export function nachtUeberspringen() {
  if (!stand?.laeuft || !stand.aktuellPfad) return;
  stand = { ...stand, spaeter: [...new Set([...(stand.spaeter || []), stand.aktuellPfad])], haltWunsch: false, text: "Überspringt die Datei …" }; schreiben();
  setTimeout(() => location.reload(), 50);
}
const gehangen = new Set<string>();
/** Zählt je Datei, wie oft sie „hängt?“ zeigte – zweimal → beim nächsten Start von selbst übersprungen. */
function hangZaehlen() {
  const p = stand?.aktuellPfad; if (!stand?.laeuft || !p || gehangen.has(p)) return; gehangen.add(p);
  stand = { ...stand, haengt: { ...(stand.haengt || {}), [p]: ((stand.haengt || {})[p] || 0) + 1 } }; schreiben();
}
const nachtNeu = () => { if (!stand?.laeuft) return; neuStarten = true; stand = { ...stand, haltWunsch: true }; melden(); motorObj?.sofortAnhalten(); };
/** Beim Start der App: ein Lauf, der beim Schließen noch lief (nicht angehalten), macht von selbst weiter. */
export function NachtlaufWeiter({ z }: { z: AppZustand }) {
  useEffect(() => { if (stand?.unterbrochen && !stand.laeuft && !z.arbeitFehlt) { stand = { ...stand, unterbrochen: false }; void nachtStarten(z); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Häppchen (HS2 A2): nach dem Prüfen und Übergeben (die Kopien sind wieder unter der Hälfte) geht es von selbst weiter.
  useEffect(() => {
    if (stand?.pause !== "haeppchen" || stand.laeuft || stand.fertig) return;
    let aus = false;
    void kopienStand().then((k) => { if (!aus && stand?.pause === "haeppchen" && !stand.laeuft && k.bytes < haeppchenBytes() / 2) void nachtStarten(z); });
    return () => { aus = true; };
  }, [z.dateien]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

const BILD = /\.(jpe?g|png|heic|heif|webp|gif|bmp|tiff?)$/i;
/** Wie viele Dateien der automatische Lauf noch vor sich hat (für „Automatisch weitermachen (k übrig)“). */
export function uebrig(z: AppZustand): number | null {
  if (stand && !stand.fertig) return Math.max(0, stand.stapel - stand.erledigt.length);
  if (z.gewaehlt) return z.gewaehlt.liste.length;
  if (z.angefangen) return Math.max(0, z.angefangen.gesamt - z.angefangen.erledigt.length);
  return null;
}
let bildLauf = false;
/** Bilder (Fotos, Scans als JPG …) aus diesem Lauf als PDF übernehmen: je Bild ein PDF in der Liste, das Bild selbst geht aus der Liste. */
export async function bilderAlsPdf(z: AppZustand): Promise<void> {
  if (!stand?.bilder?.length || bildLauf) return;
  bildLauf = true;
  const fehlt: string[] = [], neu: QuellDatei[] = [], alt: string[] = [];
  try {
    for (const pfad of stand.bilder) {
      if (!(zAktuell() || z).dateien.some((d) => d.pfad === pfad)) continue;
      try {
        const b = await (zAktuell() || z).original(pfad); if (!b) throw new Error("nicht erreichbar");
        const s = await fotoAufbereiten(b); URL.revokeObjectURL(s.url);
        const pdf = pdfAusSeiten([s]), ziel = pfad.replace(/\.[^./]+$/, "") + ".pdf";
        neu.push({ pfad: ziel, name: ziel.split("/").pop() || ziel, geaendert: Date.now(), groesse: pdf.length, lesen: async () => pdf }); alt.push(pfad);
      } catch { fehlt.push(pfad.split("/").pop() || pfad); }
    }
    // Erst das Bild weg, dann die PDFs dazu – je mit frischem Zustand (sonst überschreibt ein alter Stand die neuen Einträge).
    if (alt.length) { (zAktuell() || z).entfernen(alt, alt.length === 1 ? "Das Bild wurde als PDF übernommen und" : `${alt.length} Bilder wurden als PDF übernommen und`); await tick(); }
    if (neu.length) { await (zAktuell() || z).einlesenAus({ art: "auswahl", name: stand!.quelleName, dateien: async () => neu }, true, { direkt: true, still: true }); await tick(); }
    stand = { ...stand!, bilder: [], pfade: [...stand!.pfade, ...neu.map((x) => x.pfad)] }; melden();
    (zAktuell() || z).setMeldung({ text: `${neu.length} ${neu.length === 1 ? "Bild" : "Bilder"} als PDF übernommen${fehlt.length ? ` · nicht möglich: ${fehlt.join(", ")}` : ""}. „Zurück“ auf der Seite Sortieren holt die Bilder wieder.`, art: fehlt.length ? "halt" : undefined });
  } finally { bildLauf = false; }
}
/** Ergebniszeile schließen (× oder weil übergeben wird): nur die Zeile geht weg, „schon verarbeitet“ bleibt gemerkt. */
export const nachtSchliessen = () => { if (!stand?.fertig || stand.laeuft || stand.geschlossen) return; stand = { ...stand, geschlossen: true }; melden(); };
/** Läuft gerade eine Übergabe – vorbereiten oder ablegen? */
export const uebergabeLaeuft = (z: AppZustand) => z.fortschritt?.phase === "uebergeben" || ablageLaeuft(z.ablage);

/** Kurz erklärt, warum „Stapel von N“ und „von M Dateien“ verschieden sind (Klaus: „Stapel 2 von 94“ beim Einlesen „von 97 Dateien“). */
export function unterschied(s: NachtStand): string {
  const t: string[] = [];
  if (s.keinPdf) { const b = s.bilder?.length ?? 0, so = s.sonstige ?? 0;
    t.push(s.bilder ? [b ? `${b} ${b === 1 ? "Bild" : "Bilder"}` : "", so ? `${so} sonstige` : ""].filter(Boolean).join(" + ") || `${s.keinPdf} keine PDF` : `${s.keinPdf} keine PDF`); }
  if (s.zuGross) t.push(`${s.zuGross} PDF über ${Math.round(NACHT_BIS / 1048576)} MB (ungetrennt)`);
  if (s.ausTeilen) t.push(`${s.ausTeilen} schon getrennte Teile`);
  return t.length ? `${s.gesamt} Dateien = ${s.stapel} Stapel + ${t.join(" + ")}` : "";
}

/** 2.28.124 (E, Klaus 17.12.: „122 im Ordner, 119 im Lauf, 161 in der Liste“): was nicht getrennt mitlief, mit Grund – „119 von 122 · 3 übersprungen (…)“. */
export function ausgelassen(s: NachtStand, liste: { pfad: string; auffaellig?: string }[]): { n: number; gruende: string } {
  const meine = new Set(s.pfade);
  const teile: [number, string][] = [
    [s.zuGross, `zu groß, über ${Math.round(NACHT_BIS / 1048576)} MB`],
    [(s.schonGetrennt || []).length, "schon getrennt"],
    [(s.schonErledigt || []).length, "schon erledigt"],
    [(s.spaeter || []).length, "später prüfen"],
    [liste.filter((d) => meine.has(d.pfad) && d.auffaellig).length, "gesperrt"],
  ];
  const da = teile.filter(([n]) => n > 0);
  return { n: da.reduce((a, [n]) => a + n, 0), gruende: da.map(([n, g]) => (da.length > 1 ? `${n} ${g}` : g)).join(", ") };
}
/** EINE Zeile für den Nachtlauf (Fortschritt nur hier) bzw. das Ergebnis danach. */
export function NachtlaufZeile({ z, nurPruefen, zumPruefen }: { z: AppZustand; nurPruefen: () => void; zumPruefen?: () => void }) {
  const s = useNacht();
  const los = useStartet();
  // Stillstand auch hier erkennen (Takt 2 s): dann „Keine Bewegung – diese Datei überspringen“ anbieten und mitzählen
  const [, tick] = useState(0);
  useEffect(() => { if (!s?.laeuft) return; const t = setInterval(() => tick((x) => x + 1), 2000); return () => clearInterval(t); }, [s?.laeuft]);
  // Stillstand = kein Herzschlag (neue Seite, Seite erkannt, Teil geschrieben) seit 5 min – eine lange Seite ist kein Stillstand (HS4/Klaus 16.12.)
  const zuletzt = Math.max(s?.bewegt || 0, letzterHerzschlag());
  const steht = !!s?.laeuft && !!zuletzt && Date.now() - zuletzt > stillstandAb();
  // „(seit 2 min)“: dieselbe Zeile steht schon länger als eine Minute – sagt, dass es noch an diesem Schritt rechnet
  // Paket 122: dauert ein Schritt lange, steht dahinter, WAS gerade passiert („liest Seite 43 … (seit 2 min)“) – derselbe Wortlaut wie in der Akte
  const lauf = useBewegung(s?.laeuft ? s.bewegt : undefined);
  const [details, setDetails] = useState(false); // 123 (FA #407): kurze Laufzeile, Name und Zusatz hinter ▾
  const ma = s?.laeuft ? motorObj?.stand()?.aktuell : undefined;
  const phase = phaseVon({ seite: ma?.seite, seiten: ma?.seiten, speichern: ma?.speichern }) || "öffnet die Datei";
  useEffect(() => { if (steht) hangZaehlen(); }, [steht]);
  // Ordner nicht erreichbar (HS2 C10): roter Knopf, Tipp öffnet die Ordnerwahl; danach geht es ohne Rückfrage weiter
  const fehlt = useSyncExternalStore(abo, () => neuWaehlen);
  if (fehlt && !s?.laeuft) return <p className="status-zeile nacht-zeile" role="status" data-nachtlauf="ordner-fehlt">
    <span>„{fehlt}“ ist gerade nicht erreichbar (Speicherkarte, Freigabe). Schon Erledigtes wird übersprungen.</span>
    <button type="button" className="button klein frage-knopf" data-ordner-neu-waehlen onClick={() => void (async () => {
      const q = nativerOrdner() ? await nativWaehlen().catch(() => null) : await ordnerInhaltWaehlen().then((r) => r ? ausAuswahl(r.dateien, r.name) : null).catch(() => null);
      if (q) void nachtStarten(z, q);
    })()}>{`„${fehlt}“ neu wählen?`}</button></p>;
  // Sofort nach dem Tipp bzw. nach dem Öffnen: „Startet …“ / „Läuft weiter …“ mit Punkten – kein zweiter Knopf (HS3 16.12.: ein Weg)
  if (los && !s?.laeuft) return <p className="status-zeile nacht-zeile" role="status" aria-live="polite" data-nachtlauf="startet"><Aktiv/>
    <span>{s && !s.fertig && (s.unterbrochen || s.erledigt.length) ? `Läuft weiter … (${weiterBei(s)})` : "Startet …"}</span></p>;
  if (!s) return null;
  const haengt = !!s?.laeuft && !!s.aktuellPfad && (steht || gehangen.has(s.aktuellPfad));
  const haengtName = (s?.aktuellPfad || "").split("/").pop() || "";
  if (s.laeuft) return <p className={`status-zeile nacht-zeile${haengt ? " haengt" : ""}`} role="status" aria-live="polite" data-nachtlauf="laeuft"><Aktiv bewegt={zuletzt || s.bewegt} onNeu={nachtNeu}/>
    {kurzAus(s.text) ? <>
      {/* 123 (Klaus 17.12., FA #407): sichtbar nur „PDF 70/93 · liest S. 23/40“; Name, Phase und Zusatz hinter ▾ (ab Werk zu) */}
      {/* 2.28.130: „· Rest ≈ …“ bleibt am Handy sichtbar – gekürzt wird nur der Teil davor */}
      <span className="lauf-kurz-text" title={s.text} data-lauf-kurz>{(() => { const k = kurzAus(s.text) || "", i = k.indexOf(" · Rest ≈ ");
        return i < 0 ? <span className="lauf-kurz-vorn">{k}</span> : <><span className="lauf-kurz-vorn">{k.slice(0, i)}</span><span className="lauf-rest" data-lauf-rest>{k.slice(i)}</span></>; })()}</span>
      {!s.haltWunsch && <button type="button" className="text-link" onClick={nachtAnhalten} data-nacht-anhalten>Anhalten</button>}
      <button type="button" className="icon-button lauf-pfeil" aria-expanded={details} aria-label={details ? "Einzelheiten zuklappen" : "Einzelheiten zeigen"} title={details ? "Einzelheiten zuklappen" : "Einzelheiten zeigen"} onClick={() => setDetails((v) => !v)} data-lauf-pfeil={details ? "auf" : "zu"}>{details ? "▴" : "▾"}</button>
      <span className="lauf-details" hidden={!details} data-lauf-details>{lauf.dauert && !haengt ? <><span className="stapel-phase" data-stapel-phase>{phaseText(phase, lauf.seit)}</span> · </> : null}{s.text}</span>
    </> : <>
    <span>{lauf.dauert && !haengt ? <><span className="stapel-phase" data-stapel-phase>{phaseText(phase, lauf.seit)}</span> · {s.text}</> : s.text}</span>
    {!s.haltWunsch && <button type="button" className="text-link" onClick={nachtAnhalten} data-nacht-anhalten>Anhalten</button>}</>}
    {/* eigene Zeile darunter, mit dem Namen der Datei, die übersprungen wird (beim Holen der Bytes ist das nicht die Datei aus der Zeile darüber) */}
    {haengt && <button type="button" className="text-link ueberspringen-weg" onClick={nachtUeberspringen} title={s.aktuellPfad} aria-label={`Keine Bewegung – diese Datei überspringen („${haengtName}“)`} data-nacht-ueberspringen data-datei={haengtName}>Keine Bewegung – diese Datei überspringen</button>}</p>;
  const n = new Set(s.pfade).size; // 0.4.61: feste Zahl dieses Laufs – nicht, was davon noch in der Liste steht
  const pruefen = z.dateien.filter(bittePruefen).length; // wie der Filter „Nur bitte prüfen“: die ganze Liste
  if (!s.fertig) return <p className={`status-zeile nacht-zeile${s.pause ? " pausiert" : ""}`} role="status" data-nachtlauf="angehalten" data-nacht-pause={s.pause || undefined}><span>{s.text}</span></p>;{/* weiter geht es mit dem EINEN Hauptknopf „Automatisch weitermachen“ (HS3 16.12.) */}
  if (s.geschlossen || uebergabeLaeuft(z)) return null;
  const aus = ausgelassen(s, z.dateien);
  const u = unterschied(s), anh = z.dateien.filter((d) => d.pfad.includes(" › ")).length;
  const nb = (s.bilder || []).filter((p) => z.dateien.some((d) => d.pfad === p)).length;
  const punkte = [u ? `${u}.` : "", "Aus jedem Stapel werden ein oder mehrere Briefe; ein unlesbarer Stapel bleibt ungetrennt ein Brief.",
    anh ? `Dazu ${anh === 1 ? "steht 1 Anhang" : `stehen ${anh} Anhänge`} aus Mails in der Liste (${s.gesamt + anh} Einträge).` : "",
    aus.n ? `Übersprungen: „schon getrennt“ = seine Briefe stehen in der Liste; „schon erledigt“ = schon getrennt, die Briefe sind übergeben oder entfernt; „später prüfen“ = von dir übersprungen. Neu getrennt wird erst nach „Leeren“ oder „Neu beginnen“.` : "",
    "In die Akte geht erst etwas nach deinem Klick auf „Übergeben“."].filter(Boolean);
  return <p className="status-zeile nacht-zeile" role="status" data-nachtlauf="fertig">
    <span data-nacht-ergebnis>{s.gesamt} {s.gesamt === 1 ? "Datei" : "Dateien"} → {n} {n === 1 ? "Brief" : "Briefe"}{pruefen > 0 && <> · <button type="button" className="text-link" onClick={nurPruefen} data-nacht-pruefen>{pruefen} unsicher</button></>}{s.unlesbar.length > 0 && <> · {s.unlesbar.length} unlesbar</>}{aus.n > 0 && <> · <span data-nacht-ausgelassen>{s.gesamt - aus.n} von {s.gesamt} · {aus.n} übersprungen ({aus.gruende})</span></>}{nb > 0 && <> · <button type="button" className="text-link" onClick={() => void bilderAlsPdf(z)} data-bilder-pdf>Bilder als PDF ({nb})</button></>}</span>
    {zumPruefen && pruefen > 0 && <button type="button" className="button primary haupt" onClick={zumPruefen} data-nacht-weiter-pruefen>Prüfen ›</button>}
    <Info titel="So setzt sich das zusammen" punkte={punkte} label="Erklärung zum Ergebnis"/>
    <button type="button" className="text-link status-weg" aria-label="Ergebnis schließen" title="Ergebnis schließen" onClick={nachtSchliessen}><X size={14}/></button></p>;
}
