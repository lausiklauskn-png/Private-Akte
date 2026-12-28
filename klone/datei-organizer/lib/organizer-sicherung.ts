/**
 * Backup des Organizers (Klaus 03.12.2026: „wenn ich den Organizer zumache, den nächsten Tag weiterarbeiten … im Prinzip derselbe Weg
 * wie Familienakte und Private Akte“). Hülle um die byte-gleich gepinnten Bausteine der Familienakte in lib/sicherung/
 * (einrichten.ts, sicherung-krypto.ts, zweiter-ort.ts, tools/sicherung-nachziehen.mjs). Hier steht nur, was dem Organizer gehört:
 * Dateiname „Datei-Organizer_Sicherung_…json“, fester Backup-Ordner, Format-Marke, Inhalt (der gemerkte Stand, nie die Originale),
 * Zusammenführen beim Einspielen (nur ergänzen, feste Kennungen), die Schritte der Leiste „Erste Schritte“. Rein, ohne DOM; Node 22 und Browser.
 *
 * Eine Sicherung ist EINE Datei (geht so auch über „Speichern unter“ und Herunterladen):
 *   {"format":"datei-organizer-sicherung","version":1,"appVersion":…,"erstellt":…,"marke":…|null,"kopf":SicherungsKopf,"daten":"…"}
 * `daten` ist der verschlüsselte Stand (AES-GCM-256 in Stücken, sicherung-krypto.ts), Base64url. `daten` steht immer zuletzt: so liest
 * das Aufräumen am zweiten Ort nur den Anfang einer Datei (kopfLesen), nie die ganze.
 */
import { b64, unb64, schluesselExportieren, schluesselImportieren, textEntschluesseln, textVerschluesseln, tresorAnlegen, tresorOeffnen, type SicherungsKopf } from "./sicherung/sicherung-krypto.ts";
import { aufraeumen, markeBauen, markeLesen, type Marke } from "./sicherung/zweiter-ort.ts";
import { zeigen, type Schritt, type Stand } from "./sicherung/einrichten.ts";
import type { Korrektur, Lernregel } from "./typen.ts";
import { hoechsteLesen } from "./archivnummer.ts";

export { backupNoetig, beimSchliessenFragen, BACKUP_TAGE } from "./sicherung/einrichten.ts";
export { jetztFaellig, zustandSatz, fingerabdruck, AUTO_ABSTAND_MS, type Letzte } from "./sicherung/zweiter-ort.ts";
export { passwortPruefen, PASSWORT_MINDESTLAENGE } from "./sicherung/sicherung-krypto.ts";

export const FORMAT = "datei-organizer-sicherung";
export const PRAEFIX = "Datei-Organizer_Sicherung_";
/** Wie viele eigene Sicherungen am zweiten Ort bleiben (die neueste zählt mit). Der Stand ist klein – drei geben Luft für einen Fehlgriff. */
export const BEHALTEN = 3;
/** So viel liest das Aufräumen vom Anfang jeder Datei (Marke und Schlüsselkopf sind wenige hundert Zeichen). */
export const KOPF_LESEN = 16 * 1024;
export const SICHERUNG_NAME = /^Datei-Organizer_Sicherung_[0-9TZ_-]{10,40}(_[0-9]{1,3})?\.json$/;
export const istSicherungsName = (name: string) => SICHERUNG_NAME.test(name);
/** Dateiname zur Zeit: Datei-Organizer_Sicherung_2026-12-03T10-15-00Z.json (Doppelpunkte gehen auf Windows und SD-Karten nicht). */
export const sicherungsName = (zeit: string, nr = 0) => `${PRAEFIX}${zeit.slice(0, 19).replace(/:/g, "-")}Z${nr > 1 ? `_${nr}` : ""}.json`;

/** Was der Organizer sich merkt (gleich wie src/zustand.ts Gespeichert) plus ausgewählte Merker des Geräts. Keine Originaldateien. */
export type OrganizerStand = {
  fassung: 1; ordnerName: string; quelle: string; stufe: number; dateien: unknown[]; verlauf: Korrektur[]; regeln: Lernregel[]; zeit: string;
  /** localStorage-Schlüssel → Text (eigene Kategorien, Lehrfälle, Wahl bei Doppelten, „beide behalten“). */
  speicher: Record<string, string>;
};
/** Diese Merker reisen im Backup mit. Nicht: Fenster-Merker, Schlüssel, der Backup-Zugang selbst. */
export const SPEICHER_SCHLUESSEL = ["do-eigene-kategorien", "do-lehrfaelle", "datei-organizer-doppelt-wahl", "datei-organizer-akte-behalten", "do-archivnummer-hoechste", "do-schreibweisen-v1"] as const;

export type SicherungsDatei = { format: typeof FORMAT; version: 1; appVersion: string; erstellt: string; marke: Marke | null; kopf: SicherungsKopf; daten: string };
export type Zugang = { kopf: SicherungsKopf; schluessel: string };

const KOPF_HINWEIS = "Verschlüsseltes Backup des Datei-Organizers (Liste, Sortierung, Verlauf, Gelerntes – keine Originaldateien). Öffnen nur im Datei-Organizer mit dem Backup-Passwort oder dem Notfallschlüssel vom Notfallblatt.";
const MARKE_HINWEIS = "Selbsttätiges Backup des Datei-Organizers. Die App räumt hier nur ihre eigenen älteren Backups auf (gleiche Kennung).";

/** Backup-Passwort einrichten: Schlüsselkopf (Passwort + Notfallschlüssel) und Datenschlüssel zum Merken auf dem Gerät. */
export async function zugangAnlegen(passwort: string, appVersion: string, jetzt: string): Promise<Zugang & { notfall: string }> {
  const t = await tresorAnlegen(passwort, { appVersion, createdAt: jetzt });
  const kopf = { ...t.kopf, hinweis: KOPF_HINWEIS };
  const daten = await tresorOeffnen(kopf, { passwort }, true);
  return { kopf, schluessel: await schluesselExportieren(daten), notfall: t.notfall };
}

/** Eine Sicherung als Text. marke nur für den zweiten Ort (Auto-Backup), sonst null. */
export async function sicherungSchreiben(stand: OrganizerStand, zugang: Zugang, a: { appVersion: string; erstellt: string; marke?: { kennung: string } }): Promise<string> {
  const geheim = await textVerschluesseln(await schluesselImportieren(zugang.schluessel), JSON.stringify(stand));
  const marke = a.marke ? { ...markeBauen({ kennung: a.marke.kennung, ziel: "zweit", erstellt: a.erstellt, appVersion: a.appVersion, verschluesselt: true }), hinweis: MARKE_HINWEIS } : null;
  const kopf: Omit<SicherungsDatei, "daten"> = { format: FORMAT, version: 1, appVersion: a.appVersion, erstellt: a.erstellt, marke, kopf: zugang.kopf };
  // `daten` von Hand zuletzt: kopfLesen verlässt sich darauf.
  return JSON.stringify(kopf).slice(0, -1) + `,"daten":"${b64(new Uint8Array(await geheim.arrayBuffer()))}"}`;
}

/** Nur der Anfang einer Datei → Kopf ohne `daten` (für das Aufräumen). null = keine Sicherung des Organizers. */
export function kopfLesen(anfang: string): Omit<SicherungsDatei, "daten"> | null {
  const i = anfang.indexOf(`,"daten":"`);
  if (i < 0) return null;
  try { const k = JSON.parse(anfang.slice(0, i) + "}") as Omit<SicherungsDatei, "daten">; return k?.format === FORMAT && k.version === 1 && k.kopf ? { ...k, marke: k.marke ? markeLesen(JSON.stringify(k.marke)) : null } : null; } catch { return null; }
}

export function sicherungLesen(text: string): SicherungsDatei {
  let d: Partial<SicherungsDatei>;
  try { d = JSON.parse(text); } catch { throw new Error("Diese Datei ist kein Backup des Datei-Organizers."); }
  if (d?.format !== FORMAT) throw new Error("Diese Datei ist kein Backup des Datei-Organizers.");
  if (d.version !== 1 || !d.kopf || typeof d.daten !== "string") throw new Error("Dieses Backup hat ein unbekanntes Format – bitte den Organizer aktualisieren.");
  return d as SicherungsDatei;
}

/** Öffnen mit Passwort, Notfallschlüssel oder dem gemerkten Schlüssel dieses Geräts. Falsch → Error("PASSWORT_FALSCH"). */
export async function sicherungOeffnen(text: string, zugang: { passwort?: string; notfall?: string; schluessel?: string }): Promise<{ stand: OrganizerStand; datei: SicherungsDatei; schluessel: string }> {
  const datei = sicherungLesen(text);
  const daten = zugang.schluessel && !zugang.passwort && !zugang.notfall ? await schluesselImportieren(zugang.schluessel) : await tresorOeffnen(datei.kopf, zugang, true);
  const nurGemerkt = !!zugang.schluessel && !zugang.passwort && !zugang.notfall;
  let roh: string;
  // Passwort/Notfallschlüssel waren richtig (tresorOeffnen prüft das), der Inhalt geht aber nicht auf: die Datei ist beschädigt.
  try { roh = await textEntschluesseln(daten, new Blob([unb64(datei.daten) as BlobPart])); } catch { throw new Error(nurGemerkt ? "PASSWORT_FALSCH" : "Das Backup ist beschädigt – ein Teil lässt sich nicht entschlüsseln. Bitte ein anderes Backup wählen."); }
  const stand = JSON.parse(roh) as OrganizerStand;
  if (stand?.fassung !== 1 || !Array.isArray(stand.dateien)) throw new Error("Das Backup ist unvollständig.");
  return { stand: { ...stand, speicher: stand.speicher || {} }, datei, schluessel: nurGemerkt ? zugang.schluessel! : await schluesselExportieren(daten) };
}

// ---------- Einspielen: nur ergänzen, nie doppelt (Ein Arbeitsplatz, Klaus 03.12.2026) ----------
/** Fester Backup-Ordner im gewählten Speicher (Klaus 03.12.2026: „nur den Speicher wählen“). Gleich in NativeUtil und DesktopOrdner. */
export const BACKUP_ORDNER = "Datei-Organizer-Backup";
type DateiKern = { pfad: string; sha256?: string; stufe?: number };
/** Feste Kennung einer Datei: ihr Inhalt (SHA-256), sonst ihr Pfad im Ordner. */
export const dateiKennung = (d: DateiKern) => (d.sha256 ? `sha:${d.sha256}` : `pfad:${d.pfad}`);
/** Feste Kennung einer Korrektur: beim Anlegen festgelegt (Zeit, Datei, Feld, neuer Wert) – gleich auf jedem Gerät. */
export const korrekturKennung = (k: Korrektur) => `${k.zeit}|${k.pfad}|${k.feld}|${k.zu}`;
export type Zusammen<D> = { dateien: D[]; verlauf: Korrektur[]; neuDateien: number; schonDa: number; neuVerlauf: number };
/**
 * Backup einspielen ergänzt nur (Plan „Ein Arbeitsplatz, zwei Fragen“): was hier ist, bleibt unverändert; aus dem Backup kommt nur dazu,
 * was hier fehlt. Gleiche Kennung = derselbe Eintrag – eine Datei mit gleichem Inhalt oder gleichem Pfad kommt nicht doppelt, eine Korrektur
 * mit gleicher Kennung auch nicht. Zweimal dasselbe Backup einspielen ändert beim zweiten Mal nichts.
 */
export function standZusammen<D extends DateiKern>(hier: { dateien: D[]; verlauf: Korrektur[] }, backup: { dateien: D[]; verlauf: Korrektur[] }): Zusammen<D> {
  // Abgeglichen wird gegen das, was HIER ist. Innerhalb des Backups bleiben auch inhaltsgleiche Dateien (sie sind dort als „doppelt“ markiert
  // und haben je einen eigenen Pfad) – sonst ginge beim Einspielen auf ein leeres Gerät etwas verloren.
  const kennungen = new Set(hier.dateien.map(dateiKennung)), pfade = new Set(hier.dateien.map((d) => d.pfad));
  const dateien = [...hier.dateien]; let neuDateien = 0, schonDa = 0;
  for (const d of backup.dateien) {
    if (!d || typeof d.pfad !== "string") continue;
    if (kennungen.has(dateiKennung(d)) || pfade.has(d.pfad)) { schonDa++; continue; }
    pfade.add(d.pfad); dateien.push(d); neuDateien++;
  }
  const kk = new Set(hier.verlauf.map(korrekturKennung)), verlauf = [...hier.verlauf]; let neuVerlauf = 0;
  for (const k of backup.verlauf) { if (!k || kk.has(korrekturKennung(k))) continue; kk.add(korrekturKennung(k)); verlauf.push(k); neuVerlauf++; }
  verlauf.sort((x, y) => (x.zeit < y.zeit ? -1 : x.zeit > y.zeit ? 1 : 0));
  return { dateien, verlauf, neuDateien, schonDa, neuVerlauf };
}

// ---------- Gelerntes nur ergänzen ----------
const regelKey = (r: Lernregel) => `${r.feld}|${r.wenn.absender}|${r.wenn.sache ?? ""}|${r.dann}`;
/** Gelerntes wird nie gelöscht: alles Vorhandene bleibt, aus dem Backup kommt dazu, was fehlt; bei gleicher Regel zählt die stärkere. */
export function regelnZusammen(hier: Lernregel[], backup: Lernregel[]): Lernregel[] {
  const m = new Map(hier.map((r) => [regelKey(r), r] as const));
  for (const r of backup) { const a = m.get(regelKey(r)); if (!a || (r.anzahl || 0) > (a.anzahl || 0)) m.set(regelKey(r), r); }
  return [...m.values()];
}
const liste = (t: string | null | undefined): unknown[] => { try { const l = JSON.parse(t || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
const vereinigt = (a: unknown[], b: unknown[], grenze: number) => { const s = new Set<string>(), aus: unknown[] = []; for (const x of [...a, ...b]) { const k = JSON.stringify(x); if (!s.has(k)) { s.add(k); aus.push(x); } } return aus.slice(-grenze); };
/** Merker des Geräts nach dem Einspielen: Listen vereinigt (eigene Kategorien, Lehrfälle, „beide behalten“), die Wahl bei Doppelten aus dem Backup. */
export function speicherZusammen(hier: Record<string, string | null>, backup: Record<string, string>): Record<string, string> {
  const aus: Record<string, string> = {};
  for (const k of SPEICHER_SCHLUESSEL) {
    const a = hier[k] ?? null, b = backup[k] ?? null;
    if (b === null) { if (a !== null) aus[k] = a; continue; }
    if (k === "do-archivnummer-hoechste") { // 0.4.60: je Jahr zählt die höhere Nummer – so wird nie eine zweimal vergeben
      const x = hoechsteLesen(a), y = hoechsteLesen(b); for (const [j, n] of Object.entries(y)) if (!(x[j] >= n)) x[j] = n;
      aus[k] = JSON.stringify(x); continue;
    }
    if (k === "datei-organizer-doppelt-wahl") { let x: Record<string, string> = {}, y: Record<string, string> = {}; try { x = JSON.parse(a || "{}"); } catch { /* leer */ } try { y = JSON.parse(b); } catch { /* leer */ } aus[k] = JSON.stringify({ ...x, ...y }); continue; }
    aus[k] = JSON.stringify(vereinigt(liste(a), liste(b), k === "do-eigene-kategorien" ? 50 : 2000));
  }
  return aus;
}

// ---------- Zweiter Ort: nur eigene ältere Backups aufräumen ----------
// Die Regel (nur eigene Marke + Kennung, die neue bleibt, die jüngsten bis zur Grenze) ist `aufraeumen` der Familienakte, byte-gleich.
// Sie erkennt Namen am Muster „Familienakte_Vollsicherung_…“; darum reichen wir unsere Namen in diesem Muster durch und zurück.
// Brief an die Familienakte (docs/BRIEF_AN_FAMILIENAKTE_2026-12-03_SICHERUNG-PARAMETER.md): Muster als Parameter, dann entfällt das.
const durch = (n: string) => (istSicherungsName(n) ? `Familienakte_Vollsicherung_${n.slice(PRAEFIX.length, -".json".length)}` : `\u0000${n}`);
export function aufzuraeumen(vorhanden: Array<{ name: string; anfang: string | null }>, kennung: string, neu: string, behalten = BEHALTEN): string[] {
  const zurueck = new Map(vorhanden.map((v) => [durch(v.name), v.name] as const));
  const liste = vorhanden.map((v) => ({ name: durch(v.name), marke: istSicherungsName(v.name) && v.anfang ? kopfLesen(v.anfang)?.marke ?? null : null }));
  return aufraeumen(liste, kennung, durch(neu), behalten).map((n) => zurueck.get(n)!).filter((n) => n && istSicherungsName(n));
}

// ---------- Leiste „Erste Schritte“ ----------
export type OrgSchrittId = "arbeit" | "backup" | "auto" | "tresor" | "sprache";
export type OrgSchritt = { id: OrgSchrittId; wort: string; stand: Stand; pflicht?: boolean };
/** arbeit/tresor: null = gibt es in dieser Fassung nicht (Basic, Windows ohne Tresor). Backup ist Pflicht (wie in der Familienakte). */
export function organizerSchritte(e: { arbeit: boolean | null; backupNoetig: boolean; autoMoeglich: boolean; auto: boolean; tresor: boolean | null; sprache: boolean; weg: Partial<Record<OrgSchrittId, boolean>> }): OrgSchritt[] {
  const s: OrgSchritt[] = [];
  if (e.arbeit !== null) s.push({ id: "arbeit", wort: "Arbeitsordner", stand: e.arbeit ? "gruen" : e.weg.arbeit ? "grau" : "rot" });
  s.push({ id: "backup", wort: "Backup", stand: e.backupNoetig ? "rot" : "gruen", pflicht: true });
  s.push({ id: "auto", wort: "Auto-Backup", stand: !e.autoMoeglich ? "grau" : e.auto ? "gruen" : e.weg.auto ? "grau" : "rot" });
  if (e.tresor !== null) s.push({ id: "tresor", wort: "Pro-Tresor", stand: e.tresor ? "gruen" : e.weg.tresor ? "grau" : "rot" });
  s.push({ id: "sprache", wort: "Spracherkennung", stand: e.sprache ? "gruen" : "grau" });
  return s;
}
/** Was die Leiste zeigt – Regel der Familienakte (`zeigen`): vor „fertig“ alle, danach nur, was als Pflicht wieder fehlt. */
export const organizerZeigen = (liste: OrgSchritt[], fertig: boolean, heuteNicht: boolean) =>
  zeigen(liste as unknown as Schritt[], fertig, heuteNicht) as unknown as { pillen: OrgSchritt[]; alleBereit: boolean };

/** Notfallblatt des Organizers (das der Familienakte nennt die Familienakte und ihre Wege). Ohne Passwort. */
export function notfallblattText(a: { notfall: string; erstellt: string; appVersion: string }) {
  const datum = new Date(a.erstellt).toLocaleString("de-DE", { dateStyle: "long", timeStyle: "short" });
  return [
    "DATEI-ORGANIZER – NOTFALLBLATT ZUM BACKUP",
    "",
    `Eingerichtet: ${datum} (Fassung ${a.appVersion})`,
    "",
    "Notfallschlüssel (öffnet jedes Backup dieses Organizers auch ohne Passwort):",
    "",
    `    ${a.notfall}`,
    "",
    "So geht es im Notfall: Datei-Organizer öffnen (Android, Windows oder im Browser), Einstellungen › Backup › „Backup einspielen“,",
    "die Datei „Datei-Organizer_Sicherung_…json“ wählen, bei „Passwort vergessen?“ den Notfallschlüssel eintippen. 0 und O, 1, I und L werden gleich gelesen.",
    "",
    "Im Backup stehen Liste, Sortierung, Verlauf und Gelerntes – keine Originaldateien. Die bleiben in deinem Ordner.",
    "Dieses Blatt bitte ausdrucken und zu den wichtigen Papieren legen. Wer dieses Blatt oder das Passwort hat, kann das Backup lesen.",
  ].join("\n");
}
