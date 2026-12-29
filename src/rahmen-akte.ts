// Haken der Privaten Akte für den Datei-Organizer im Rahmen (Runde 2.28.123, HS4 17.12.2026) – wie die Familienakte (dort app/organizer-seite.tsx
// `FamilienakteRahmen`, app/ich-person.ts, app/claude-direkt.ts). Die Bausteine kommen unverändert aus dem Klon der Familienakte:
//   profilAusAkte (lib/maske.ts)                  – Profil der Akte (Namen, Anschriften, Telefon, E-Mail, Vertragsnummern)
//   ichFuerRahmen + ichImText (lib/ich-abgleich.ts) – „Person = du“: Name und Teile; die Anschrift nur als Abgleich ja/nein
//   personImText + steckbriefLesen (FA 2.28.128)    – um welche Person der Akte geht es? nur Kennung, Name, Trefferarten, sicher
//   gesundheitVerdecken (lib/claude-akte.ts)       – derselbe Schalter wie im ✦ (ab Werk verdeckt)
//   workspaceStorage (lib/demo-workspace.ts)       – „Wem gehört dieses Handy?“ (familienakte-ich-v1, dieselbe Adresse wie der Kalender)
//   leckVorDemSenden (app/claude-direkt.ts)      – Grund ohne Namen, dazu die Kennungen der Teile mit Leck (D07, T3)
// Nichts davon geht an eine KI; die Leck-Prüfung nennt nie den Fund selbst.
import { diagnoseCodes, istFeldwort, istFormwort, listeMitTrenner, maskieren, profilAusAkte, type MaskeProfil } from "../klone/familienakte/lib/maske.ts";
import type { Pseudonymisierer } from "../klone/familienakte/lib/ki-auftrag.ts";
import { leckVorDemSenden } from "../klone/familienakte/app/claude-direkt.ts";
import { haushaltFuerRahmen, ichFuerRahmen, ichImText, personenStand, personImText, type HaushaltFuerRahmen, type HaushaltQuelle, type IchFuerRahmen, type IchImText, type IchPerson, type PersonAbgleich, type PersonTreffer } from "../klone/familienakte/lib/ich-abgleich.ts";
import { glaetten, MASKE_FEHLER, mitDoppelnamen, profilGlaetten } from "./maske-schutz.ts";
import { steckbriefLesen } from "../klone/familienakte/lib/person-steckbrief.ts";
import { gesundheitVerdecken } from "../klone/familienakte/lib/claude-akte.ts";
import { workspaceStorage } from "../klone/familienakte/lib/demo-workspace.ts";

type Satz = { recordType?: string; type?: string; status?: string; id?: string; data?: Record<string, unknown> };
export type LeckErgebnis = { leck: boolean; grund: string; kennung?: string; kennungen: string[] };

let profil: MaskeProfil = { personen: [], stellen: [] };
let personen = new Map<string, IchPerson>();
/** FA 2.28.128: alle Personen mit Anschrift, Geburtsdatum und Nummern des Steckbriefs – nur hier, nie an den Organizer. */
let abgleich: PersonAbgleich[] = [];
/** FA 2.28.128: Haushalt – Name, Rolle, Geburtsdatum nur hier; hinaus gehen Kennung, Vorname, Nachname, Anrede. */
let haushaltQuelle: HaushaltQuelle[] = [];
let geladen = false;

const s = (d: Record<string, unknown>, k: string) => (typeof d[k] === "string" ? (d[k] as string).trim() : "");

/** Aus dem Register der Akte: Profil für die Leck-Prüfung (profilAusAkte des Klons) und die Personen für „Person = du“. Nur im Speicher. */
export function rahmenMerken(records: ReadonlyArray<Satz>) {
  const lebend = records.filter((r) => r.status !== "archiviert");
  profil = profilGlaetten(profilAusAkte(lebend as Array<{ type?: string; recordType?: string; data?: Record<string, unknown> }>));
  personen = new Map(lebend.filter((r) => (r.type || r.recordType) === "person" && r.id).map((r) => {
    const d = r.data || {};
    return [r.id as string, { name: s(d, "displayName"), strasse: s(d, "street") || undefined, plz: s(d, "postalCode") || undefined, ort: s(d, "city") || undefined }];
  }));
  abgleich = lebend.filter((r) => (r.type || r.recordType) === "person" && r.id).map((r) => {
    const d = r.data || {}, sb = steckbriefLesen(d);
    return { id: r.id as string, name: s(d, "displayName"), strasse: s(d, "street") || undefined, plz: s(d, "postalCode") || undefined, ort: s(d, "city") || undefined,
      geburt: s(d, "birthDate") || undefined, nummern: [...sb.ausweise.map((a) => a.nummer), ...sb.eintraege.map((e) => e.wert)].filter(Boolean) };
  }).filter((p) => p.name);
  haushaltQuelle = lebend.filter((r) => (r.type || r.recordType) === "person" && r.id).map((r) => {
    const d = r.data || {};
    return { id: r.id as string, name: s(d, "displayName"), rolle: s(d, "rolle") || undefined, geburt: s(d, "birthDate") || undefined };
  }).filter((p) => p.name);
  geladen = true;
  // FA 2.28.131 (#443): Personen geändert (Name, Anschrift, Nummern …) → der Organizer im Rahmen ordnet neu ein (Brücke: „do-rahmen-personen“)
  const st = (globalThis as { __personenStandAlt?: boolean }).__personenStandAlt ? "" : personenStand(abgleich), vorher = stand; stand = st;
  if (vorher && st && vorher !== st && typeof window !== "undefined") window.dispatchEvent(new Event(PERSONEN_GEAENDERT));
}
/** Ereignis am Hauptfenster, wenn sich die Personen geändert haben (die Organizer-Brücke reicht es als „do-rahmen-personen“ weiter). */
export const PERSONEN_GEAENDERT = "privateakte:personen-geaendert";
let stand = "";
/** FA 2.28.131: Prüfwert der Personen für den Organizer (`DO_RAHMEN.personenStand`) – keine Angabe, nur der Prüfwert. */
export const rahmenPersonenStand = (): string => (globalThis as { __personenStandAlt?: boolean }).__personenStandAlt ? "" : (stand || personenStand(abgleich));

/** Private Brain im Rahmen trägt eine ältere Maske (0.9.73): die Akte nennt ihm die Namen, die ihre eigene im selben Text findet, etwa aus einer Klassenliste. `p` = Modul 25
 *  des Hauptfensters (nicht das des Rahmens: es prüft mit `instanceof`, das gilt nur im eigenen Fenster). null = nicht möglich, dann geht dort nichts hinaus. Sind Teile schon verdeckt, zählen nur noch die Listen. Derselbe Text wird beim Tippen oft gefragt: die letzten gemerkt, nur im Speicher. */
const gefragt = new Map<string, string[]>();
/** Überschrift einer Spalte, kein Name: „Name – Klasse“ gilt der Maske als Feld „Name“ mit dem Wert „Klasse“, die Nachprüfung in Private Brain hielte das in „Klassenliste“ für ein Leck und die Mail auf.
 *  Nur, wenn das Wort ausschließlich in solchen Überschriften steht („Frau Zimmer“ bleibt ein Name). */
const SPALTE = /^(?:klasse|gruppe|alter|kurs|beitrag|betrag|beruf|funktion|rolle|abteilung|station|zimmer|mannschaft|schule|note|unterschrift|anwesend|bezahlt)$/i;
const nurKopf = (x: string, text: string) => SPALTE.test(x) && text.split("\n").every((z) => !new RegExp(`(?<!\\p{L})${x}(?!\\p{L})`, "u").test(z) || /^[ \t>|]*(?:vor|nach|familien)?name[ \t]*[|;,/·•–—\t-]/iu.test(z));
export function rahmenMaskeNamen(p: Pseudonymisierer | null | undefined, text: string): string[] | null {
  if (!p) return null;
  try {
    const da = gefragt.get(text); if (da) return da;
    const namen = new Set([...listeMitTrenner(glaetten(text)), ...diagnoseCodes(text)]); // 0.9.74: dazu Diagnosen und Nummern aus Spalten, die ältere Maske dort sieht nur die erste
    if (!/[⟦⟧]/.test(text)) for (const [k, w] of Object.entries(maskieren(p, text, { personen: [], stellen: [] }).map)) if (/^⟦(?:NAME|PERSON|NUMMER)-/.test(k)) namen.add(w);
    const aus = [...namen].filter((x) => x.length > 1 && !istFeldwort(x) && !istFormwort(x) && !nurKopf(x, text));
    gefragt.set(text, aus); if (gefragt.size > 12) gefragt.delete(gefragt.keys().next().value as string);
    return aus;
  } catch { return null; }
}
/** Namen, Anschriften, Telefon, E-Mail und Vertragsnummern der Akte für „Mit großer KI sortieren“ – nur auf dem Gerät, zum Verdecken. */
export const rahmenBekannt = (): string[] => (globalThis as { __bekanntAlt?: boolean }).__bekanntAlt ? [] : mitDoppelnamen(profil.personen); // Schalter: Gegenprobe

/** HS4 3c: Text, der den Organizer Richtung KI verlässt, gegen das Profil der Akte prüfen. Nie den Fund zurückgeben.
 *  Leeres Profil (Akte nicht geladen, keine Personen) zählt als Leck – ungeprüft geht nichts hinaus. */
/** Wirft die Prüfung, gilt der Text als ungeprüft; ihr Fehlertext (kann die Angabe enthalten) kommt nie heraus. */
export function leckPruefen(text: string): LeckErgebnis { try { return leckSuchen(text); } catch { return { leck: true, grund: MASKE_FEHLER, kennungen: [] }; } }
function leckSuchen(text: string): LeckErgebnis {
  if ((globalThis as { __leckPruefenAlt?: boolean }).__leckPruefenAlt) return { leck: false, grund: "", kennungen: [] }; // nur Gegenprobe: alter Stand ohne Prüfung
  if (!geladen || !profil.personen.length) return { leck: true, grund: "Profil leer – nicht geprüft", kennungen: [] };
  // FA 2.28.123 (#416): Prüfung und Wortlaut unverändert aus dem Klon – Grund ohne Namen, `kennungen` = die Teile (D07, T3) mit Leck
  // Geglättet und noch einmal mit Leerzeichen statt Sonderstrich: seit FA 2.28.136 ebnet die Prüfung selbst, „Testfeld‑Probewald“ (U+2011) zählte dann als ein Wort
  const roh = String(text || ""), l = leckVorDemSenden(glaetten(roh), profil);
  if (l.leck) return l;
  // … und zusammengeklebte Namen („MaraTestfeld“, dazwischen stand nur ein unsichtbares Zeichen) auseinander: die Maske im Organizer nimmt solche Zeichen heraus
  const einzeln = glaetten(roh.replace(/(?<=\p{Ll})\u00ad(?=\p{Lu})/gu, " ").replace(/[\u2010-\u2015\u2212\ufe63\uff0d]/g, " "));
  return leckVorDemSenden((globalThis as { __grenzenAlt?: boolean }).__grenzenAlt ? einzeln : einzeln.replace(/(?<=\p{Ll})(?=\p{Lu}\p{Ll})/gu, " "), profil);
}

const ICH = "familienakte-ich-v1";
const ich = (): IchPerson | null => { let id: string | null = null; try { id = workspaceStorage.getItem(ICH) || null; } catch { /* kein Speicher */ } return (id && personen.get(id)) || null; };
export const rahmenIch = (): IchFuerRahmen | null => ichFuerRahmen(ich());
export const rahmenIchImText = (text: string): IchImText => ichImText(ich(), String(text || ""));
/** FA 2.28.128 (HS5/Klaus 19.12.): Person der Akte im Text – Abgleich und Gewichte des Klons; zurück nur Kennung, Name, Trefferarten, sicher. */
export const rahmenPersonImText = (text: string): PersonTreffer | null => {
  const r = personImText(abgleich, String(text || ""));
  return r ? { id: r.id, name: r.name, treffer: [...r.treffer], sicher: r.sicher } : null;
};
/** FA 2.28.128 (HS5 19.12.): alle Personen der Akte als Haushalt (haushaltFuerRahmen des Klons) – keine Anschrift, Nummern, Geburtsdatum. */
/** `null` heißt nur „die Akte lädt noch“ (der Organizer hält dann den KI-Auftrag an); ohne Personen kommt eine leere Liste (HS5 22.12.2026). */
export const rahmenHaushalt = (): HaushaltFuerRahmen | null => geladen ? haushaltFuerRahmen(haushaltQuelle) || { name: "", personen: [] } : null;
/** Wahl „Gesundheit verdeckt / frei“ des ✦ – im Zweifel „verdeckt“. */
export const rahmenGesundheit = (): "verdeckt" | "frei" => { try { return gesundheitVerdecken() ? "verdeckt" : "frei"; } catch { return "verdeckt"; } };
