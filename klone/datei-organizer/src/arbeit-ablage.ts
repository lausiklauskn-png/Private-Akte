// Arbeitsordner neben der Quelle (2.28.121, HS2 Block A, Klaus' Gerätetest 15.12.: 94 PDFs füllten die 500 MB des App-Speichers).
// Getrennte Briefe liegen in „<Quelle>/_Organizer-Arbeit/“, nicht als Kopie in der App; im App-Speicher steht nur dieser kleine Index
// (Pfad in der Liste → Name im Arbeitsordner, Quelle). Nach der Übergabe bzw. beim Leeren werden die Dateien dort entfernt, wo die App das
// darf; was sie (noch) nicht entfernen kann, bleibt hier gemerkt und wird beim nächsten Start erneut versucht.
// Ohne Schreibrecht im Ordner gilt weiter die Kopie in der App, aber in Häppchen (HAEPPCHEN_BYTES), danach Pause „Bitte prüfen und übergeben“.
import type { Quelle } from "./quellen.ts";

const MERKER = "do-arbeitsablage-v1";
export type ArbeitEintrag = { name: string; quelle: string; art: string; merkId?: string; groesse: number };
let karte: Record<string, ArbeitEintrag> = lesen();
function lesen(): Record<string, ArbeitEintrag> { try { const x = JSON.parse(localStorage.getItem(MERKER) || "{}"); return x && typeof x === "object" ? x : {}; } catch { return {}; } }
const schreiben = () => { try { localStorage.setItem(MERKER, JSON.stringify(karte)); } catch { /* nur diese Sitzung */ } };

/** Häppchen ohne Schreibrecht (HS2): höchstens so viel als Kopie in der App, dann Pause bis zur Übergabe. */
export const HAEPPCHEN_BYTES = 300 * 1024 * 1024;
/** Für die Probe (tests/speicher-probe.mjs) kleiner einstellbar; in der App immer HAEPPCHEN_BYTES. */
export const haeppchenBytes = () => Number((globalThis as { __doHaeppchen?: number }).__doHaeppchen) || HAEPPCHEN_BYTES;
/** Ab diesem Anteil des Gerätespeichers pausiert der automatische Lauf (HS2 A3). */
export const SPEICHER_PAUSE_AB = 0.85;

// 0.4.62 (HS-NEU 26.12.2026): was mit Absicht aus der Liste ging (übergeben, bestätigt, von dir entfernt, geleert). Nur das wird beim Start weggeräumt; ein Brief ohne Eintrag in
// der Liste, der hier nicht steht, ist vielleicht verloren gegangen (hartes Ende bis 0.4.61) – er bleibt liegen, und die Ordner-Seite nennt seinen Scan.
const WEG = "do-briefe-weg-v1";
const wegLesen = (): Set<string> => { try { return new Set(JSON.parse(localStorage.getItem(WEG) || "[]") as string[]); } catch { return new Set(); } };
const wegSchreiben = (s: Set<string>) => { try { if (s.size) localStorage.setItem(WEG, JSON.stringify([...s])); else localStorage.removeItem(WEG); } catch { /* dann bleibt er liegen und wird genannt */ } };
export function briefeWegMerken(pfade: Iterable<string>) { const s = wegLesen(), n = s.size; for (const p of pfade) if (/\.pdf$/i.test(p)) s.add(p); if (s.size !== n) wegSchreiben(s); }
/** Getrennte Briefe auf dem Gerät (Arbeitsordner oder Kopie), die weder in der Liste stehen noch mit Absicht gingen. */
export function briefeVerwaist(halten: Set<string>, kopien: string[]): string[] {
  const weg = wegLesen(), da = new Set([...Object.keys(karte), ...kopien.filter((p) => / – Brief \d+ von \d+(?:_\d+)?\.pdf$/i.test(p))]);
  return [...da].filter((p) => !halten.has(p) && !weg.has(p));
}
/** Nach dem Aufräumen: gemerkt bleibt nur, was noch liegt und nicht wieder in der Liste steht („Zurück“). */
export function briefeWegAufraeumen(halten: Set<string>) { wegSchreiben(new Set([...wegLesen()].filter((p) => karte[p] && !halten.has(p)))); }

/** Ordner, in denen das Schreiben in dieser Sitzung gescheitert ist (kein Schreibrecht): dort gleich Kopien nehmen. */
const ohneSchreibrecht = new Set<string>();
export const arbeitMoeglich = (q?: Quelle | null) => !!q?.arbeit && !ohneSchreibrecht.has(q.name);

/** Einen Brief in den Arbeitsordner der Quelle legen. null = geht hier nicht (kein Arbeitsordner, kein Schreibrecht) → Kopie in der App. */
export async function arbeitAblegen(q: Quelle | null | undefined, pfad: string, bytes: Uint8Array): Promise<string | null> {
  if (!q || !arbeitMoeglich(q)) return null;
  try {
    // liegt vom unterbrochenen Mal noch derselbe Brief da, ersetzt ihn der neue (sonst bliebe er als „…_2“ für immer liegen); in der Liste steht der Pfad nie schon
    const alt = karte[pfad]; if (alt && alt.quelle === q.name && q.arbeit!.kannEntfernen) await q.arbeit!.entfernen(alt.name).catch(() => false);
    const name = await q.arbeit!.schreiben(pfad.split("/").pop() || "Brief.pdf", bytes);
    karte[pfad] = { name, quelle: q.name, art: q.art, ...(q.merkId ? { merkId: q.merkId } : {}), groesse: bytes.length }; schreiben();
    { const s = wegLesen(); if (s.delete(pfad)) wegSchreiben(s); } // neu angelegt: nicht mehr „mit Absicht weg“
    return name;
  } catch { ohneSchreibrecht.add(q.name); return null; }
}
export const arbeitEintrag = (pfad: string): ArbeitEintrag | undefined => karte[pfad];
export const arbeitPfade = (): string[] => Object.keys(karte);
export const arbeitBytes = (): number => Object.values(karte).reduce((n, e) => n + (e.groesse || 0), 0);
/** Lesen über die (wieder geöffnete) Quelle. */
export async function arbeitLesen(q: Quelle, pfad: string): Promise<Uint8Array | null> {
  const e = karte[pfad]; if (!e || !q.arbeit || e.quelle !== q.name) return null;
  try { return await q.arbeit.lesen(e.name, e.groesse); } catch { return null; }
}
/** Nach Übergabe/Leeren/Freigeben: die Dateien im Arbeitsordner entfernen. `oeffnen` liefert die Quelle zu einem Eintrag (wieder geöffnet).
 *  Kann die App dort nicht entfernen (ältere Hülle), bleiben die Dateien liegen und werden vergessen; scheitert es nur, bleibt der Eintrag
 *  für den nächsten Versuch (Start). */
export async function arbeitRaeumen(pfade: string[], oeffnen: (e: ArbeitEintrag) => Promise<Quelle | null>): Promise<{ entfernt: number; bleibt: number; liegen: number }> {
  briefeWegMerken(pfade);
  let entfernt = 0, bleibt = 0, liegen = 0; const offen = new Map<string, Quelle | null>();
  for (const p of pfade) {
    const e = karte[p]; if (!e) continue;
    const k = `${e.art}|${e.quelle}|${e.merkId || ""}`;
    if (!offen.has(k)) offen.set(k, await oeffnen(e).catch(() => null));
    const q = offen.get(k);
    if (q?.arbeit && !q.arbeit.kannEntfernen) { delete karte[p]; liegen++; continue; }
    if (q?.arbeit && await q.arbeit.entfernen(e.name)) { delete karte[p]; entfernt++; } else bleibt++;
  }
  schreiben();
  return { entfernt, bleibt, liegen };
}
/** Aus dem Index nehmen, ohne die Datei anzufassen (z. B. nach dem Leeren, wenn die App nicht entfernen darf und der Ordner fremd ist). */
export function arbeitVergessen(pfade: string[]) { for (const p of pfade) delete karte[p]; schreiben(); }

/** Speicher des Geräts (navigator.storage.estimate): Anteil belegt, null = unbekannt. */
export async function speicherAnteil(): Promise<number | null> {
  try { const e = await navigator.storage?.estimate?.(); if (!e?.quota) return null; return (e.usage || 0) / e.quota; } catch { return null; }
}
