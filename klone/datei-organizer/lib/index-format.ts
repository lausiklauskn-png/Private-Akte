import { hauptRolle } from "./betraege.ts";
import type { Datei, Korrektur, Lernregel, Wert } from "./typen.ts";
import { dringlichkeit } from "./erkennen.ts";
import { STUFEN, vonHandGeaendert } from "./siebe.ts";
import { nieFrist } from "./konto.ts";

/**
 * organizer-index.json – liegt neben den Originalen im Ordner und ist für die Familienakte gemacht:
 * Steckbrief je Datei (feste Felder mit Sicherheit und Grund), Text für Sprachmodelle, Abschnitte für die
 * Vektorsuche. Feldnamen zusätzlich wie Paperless-ngx (correspondent, document_type, created, tags),
 * damit ein Export später möglich ist. Die Originale werden nie verändert.
 */
export const INDEX_FORMAT = "datei-organizer-index";
export const INDEX_FASSUNG = 1;
export const INDEX_DATEI = "organizer-index.json";
export const TEXT_MAX = 20000;

export type Steckbrief = {
  pfad: string; name: string; groesse: number; sha256?: string; art?: string; archivnummer?: string;
  pruefstand: "frei" | "auffällig" | "doppelt";
  auffaellig?: string; doppeltVon?: string;
  gesiebt_bis: string;
  schriftstueck?: string; datum?: string; kategorie?: string; absender?: string; betrifft?: string;
  /** 0.4.44 (FA 2.28.122): Vorgang (≤ 120 Zeichen); die Akte nutzt einen offenen Vorgang gleichen Namens oder legt EINEN an. */
  vorgang?: string;
  /** 0.4.61: „ki“ oder „du“ – steht immer neben `vorgang`; fehlt er, schrieb den Index ein Organizer bis 0.4.60 und es kann eine bloße Überschrift sein. */
  vorgangVon?: "ki" | "du";
  /** 0.4.45: Kfz-Kennzeichen aus dem Text (Bezug Fahrzeug, nicht die Person). */
  fahrzeug?: string;
  frist?: string; betrag?: string; dringlichkeit: string;
  /** 2.28.125 (für BookLedger, Schnittstelle HS5 08:15): alle Beträge mit Rolle (feste Kennwörter), Cent; genau einer `haupt: true` = `betrag`. */
  betraege?: Array<{ rolle: string; cent: number; quelle: string; sicher: boolean; haupt?: true }>;
  /** 2.28.125: „aus“ = von dir geschrieben (ausgehend). */
  richtung?: "aus";
  /** 2.28.131: gedruckter Zeitraum eines Kontoauszugs (von–bis, ISO). */
  zeitraum?: { von: string; bis: string };
  /** 0.4.59: Konto eines Kontoauszugs. */
  konto?: string;
  /** 0.4.59: der Name ist von Hand vergeben – die Akte behält ihn. false: aus den Feldern gebildet (lib/namen.ts) oder der Dateiname; immer geschrieben (fehlt nur bei älterem Organizer). */
  titelVonHand: boolean;
  /** 0.4.48: getrennter Brief – Quelldatei, deren Größe und Seiten (1-basiert); die Akte erkennt daran eine erneute Übergabe. */
  herkunft?: { datei: string; groesse?: number; seiten: number[] };
  /** 0.4.54: bearbeitete Fassung (Markierungen, Notizen, Seiten) – SHA-256 des unveränderten Originals. */
  fassungVon?: string;
  /** 0.4.54: bereinigte Kopie – SHA-256 des gespeicherten Briefs; `sha256` und `groesse` gelten für die Kopie. */
  bereinigtVon?: string;
  nummern: Array<{ art: string; wert: string }>;
  sicherheit: Record<string, "sicher" | "bitte prüfen" | "von dir" | "gelernt">;
  gruende: Record<string, string>;
  foto?: Datei["bild"]; email?: Datei["email"];
  kurzfassung: string;
  text?: string; text_gekuerzt?: boolean;
  abschnitte?: string[];
  paperless: { correspondent?: string; document_type?: string; created?: string; tags: string[]; archive_serial_number?: string };
};

export type OrganizerIndex = {
  format: typeof INDEX_FORMAT; fassung: number; erstellt: string; app: string;
  hinweis: string;
  dateien: Steckbrief[];
  lernregeln: Lernregel[];
  verlauf: Korrektur[];
};

// 2.28.131: ein Widerspruch („bitte prüfen: …“) geht als „bitte prüfen“ hinaus – auch wenn der Wert von dir stammt (die Akte nimmt ihn so nicht still an)
const sicherheit = (v?: Wert) => !v ? undefined : /^bitte prüfen/.test(v.grund || "") ? "bitte prüfen" : v.quelle === "du" || v.quelle === "ki" ? "von dir" : v.quelle === "gelernt" ? "gelernt" : v.sicher ? "sicher" : "bitte prüfen";

export function kurzfassung(d: Datei): string {
  const f = d.felder;
  if (d.auffaellig) return `Gesperrt: ${d.auffaellig}.`;
  if (d.doppeltVon) return `Doppelt (gleicher Inhalt wie ${d.doppeltVon}).`;
  const teile = [f.schriftstueck?.wert, f.absender && f.absender.wert !== "unbekannt" ? `von ${f.absender.wert}` : "", f.datum ? `vom ${deutsch(f.datum.wert)}` : "",
    f.betrifft && !["unbekannt", "allgemein"].includes(f.betrifft.wert) ? `für ${f.betrifft.wert}` : "", f.betrag ? `über ${f.betrag.wert}` : "", f.frist ? `Frist ${deutsch(f.frist.wert)}` : ""].filter(Boolean);
  return teile.length ? `${teile.join(", ")}.` : "Noch nicht gesiebt.";
}

export const deutsch = (iso: string) => /^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : iso;

/** Text in Abschnitte für Embedding-Modelle – jeder mit dem Steckbrief als Kopf, damit der Zusammenhang mitreist. */
export function abschnitte(d: Datei, text: string, max = 900): string[] {
  const kopf = [d.felder.schriftstueck?.wert, d.felder.absender?.wert, d.felder.kategorie?.wert, d.felder.datum ? deutsch(d.felder.datum.wert) : ""].filter(Boolean).join(" · ");
  const bloecke = text.split(/\n\s*\n/).map((b) => b.replace(/\s+/g, " ").trim()).filter(Boolean);
  const aus: string[] = [];
  let jetzt = "";
  for (const b of bloecke) {
    if ((jetzt + " " + b).length > max && jetzt) { aus.push(jetzt); jetzt = ""; }
    jetzt = jetzt ? `${jetzt} ${b}` : b;
    while (jetzt.length > max) { aus.push(jetzt.slice(0, max)); jetzt = jetzt.slice(max); }
  }
  if (jetzt) aus.push(jetzt);
  return aus.slice(0, 40).map((a) => `[${kopf}] ${a}`);
}

export function steckbrief(d0: Datei, heute: string, mitText = true): Steckbrief {
  // 0.4.61 (Klaus): Kontoauszug, Rechnungsabschluss, Gehaltsabrechnung gehen nie mit Frist hinaus – außer du hast sie selbst eingetragen
  const d = d0.felder.frist && !vonHandGeaendert(d0.felder.frist) && nieFrist(d0.felder.schriftstueck?.wert, d0.volltext || d0.kopfText || "") ? { ...d0, felder: { ...d0.felder, frist: undefined } } : d0;
  const f = d.felder;
  const s: Steckbrief = {
    pfad: d.pfad, name: d.name, groesse: d.groesse, sha256: d.sha256, art: d.artText, archivnummer: d.archivnummer,
    pruefstand: d.auffaellig ? "auffällig" : d.doppeltVon ? "doppelt" : "frei",
    auffaellig: d.auffaellig, doppeltVon: d.doppeltVon,
    gesiebt_bis: STUFEN[Math.min(d.stufe, 5)].name,
    schriftstueck: f.schriftstueck?.wert, datum: f.datum?.wert, kategorie: f.kategorie?.wert, absender: f.absender?.wert,
    betrifft: f.betrifft?.wert, frist: f.frist?.wert, betrag: f.betrag?.wert, ...(d.betraege?.length ? { betraege: betraegeIndex(d) } : {}), ...(d.vorgang && d.vorgangVon ? { vorgang: d.vorgang.slice(0, 120), vorgangVon: d.vorgangVon } : {}), ...(d.richtung ? { richtung: d.richtung } : {}), ...(d.zeitraum ? { zeitraum: { von: d.zeitraum.von, bis: d.zeitraum.bis } } : {}), ...(d.fahrzeug ? { fahrzeug: d.fahrzeug } : {}),
    ...(d.konto ? { konto: d.konto.wert } : {}), titelVonHand: !!d.titelVonHand,
    dringlichkeit: dringlichkeit(f.frist?.wert, heute),
    ...(d.herkunft?.seiten?.length ? { herkunft: { datei: d.herkunft.datei, ...(d.herkunft.groesse ? { groesse: d.herkunft.groesse } : {}), seiten: [...d.herkunft.seiten] } } : {}),
    ...(d.fassungVonSha ? { fassungVon: d.fassungVonSha } : {}),
    ...(d.bereinigtVon ? { bereinigtVon: d.bereinigtVon } : {}),
    nummern: f.nummern || [],
    sicherheit: {}, gruende: {},
    foto: d.bild, email: d.email,
    kurzfassung: kurzfassung(d),
    paperless: { correspondent: f.absender?.wert, document_type: f.schriftstueck?.wert, created: f.datum?.wert, tags: [f.kategorie?.wert, f.betrifft?.wert].filter((x): x is string => !!x && x !== "unbekannt"), archive_serial_number: d.archivnummer },
  };
  for (const feld of ["schriftstueck", "datum", "kategorie", "absender", "betrifft", "frist", "betrag"] as const) {
    const v = f[feld];
    const si = sicherheit(v);
    if (v && si) { s.sicherheit[feld] = si; s.gruende[feld] = v.grund; }
  }
  if (s.vorgang && d.vorgangVon === "du") s.sicherheit.vorgang = "von dir"; // für Akten, die wie bei den Feldern nach der Sicherheit gehen
  const text = d.volltext || d.kopfText;
  if (mitText && text) {
    s.text = text.slice(0, TEXT_MAX);
    if (text.length > TEXT_MAX) s.text_gekuerzt = true;
    s.abschnitte = abschnitte(d, text);
  }
  return s;
}

export function organizerIndex(dateien: Datei[], regeln: Lernregel[], verlauf: Korrektur[], heute: string, app: string, mitText = true): OrganizerIndex {
  return {
    format: INDEX_FORMAT, fassung: INDEX_FASSUNG, erstellt: new Date().toISOString(), app,
    hinweis: "Vom Datei-Organizer erzeugt. Die Originale liegen unverändert daneben. Werte mit „bitte prüfen“ sind Vorschläge.",
    dateien: dateien.map((d) => steckbrief(d, heute, mitText)), lernregeln: regeln, verlauf,
  };
}

/** Einen vorhandenen Index lesen (z. B. beim erneuten Öffnen des Ordners). Fremde oder spätere Fassungen werden abgewiesen. */
export function indexLesen(text: string): { ok: true; index: OrganizerIndex } | { ok: false; grund: string } {
  let j: unknown;
  try { j = JSON.parse(text); } catch { return { ok: false, grund: "keine gültige JSON-Datei" }; }
  const o = j as Partial<OrganizerIndex>;
  if (o.format !== INDEX_FORMAT) return { ok: false, grund: "kein Index des Datei-Organizers" };
  if (typeof o.fassung !== "number" || o.fassung > INDEX_FASSUNG) return { ok: false, grund: `Fassung ${o.fassung} ist neuer als diese App` };
  if (!Array.isArray(o.dateien)) return { ok: false, grund: "Dateiliste fehlt" };
  return { ok: true, index: o as OrganizerIndex };
}

/** 2.28.125: Beträge für den Index – Rolle als festes Kennwort, der Hauptbetrag (je Art) mit `haupt: true`. */
function betraegeIndex(d: Datei): NonNullable<Steckbrief["betraege"]> {
  const l = d.betraege || [], h = hauptRolle(d.felder.schriftstueck?.wert, l, !!d.gehalt);
  return l.map(({ rolle, cent, quelle, sicher }) => ({ rolle, cent, quelle, sicher, ...(rolle === h ? { haupt: true as const } : {}) }));
}
