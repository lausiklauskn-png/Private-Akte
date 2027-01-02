/** Eine Änderung wird nie zweimal geschrieben (0.9.90, Fund HS-WPP 2, 02.01.2027).
 *  Der Kern der Familienakte liest nach dem Speichern noch einmal nach. Scheitert nur dieses Nachlesen (langsames Gerät, ein zweites Fenster), meldet er einen Fehler, obwohl alles gespeichert ist;
 *  die Wiederholung in der Hülle (`registerErneut`) legte dieselbe Buchung dann ein zweites Mal an, ohne Meldung.
 *  ⛔ Darum schreibt die Hülle nur über diese Datei: nach jedem Fehler wird nachgesehen, ob das eigene Schreiben angekommen ist. Ja: fertig. Nein: der Fehler geht weiter, dann darf wiederholt werden.
 *  Lässt es sich nicht nachsehen, wird nicht wiederholt, sondern gesagt. */
import { akteFuerAbgleich, akteNachAbgleichSchreiben as schreiben } from "../klone/familienakte/app/local-vault.ts";

type Eintrag = { id: string; at: string; action: string; details?: string | null };
type Satz = { id: string; data?: { gid?: unknown } | null };
type Kern = { auditLog?: Eintrag[]; records: Satz[] };
const KONFLIKT = /während des Abgleichs verändert|zwischenzeitlich .*geändert/i;
export const UNGEWISS = "Ob das gespeichert ist, lässt sich gerade nicht nachsehen. Bitte sieh nach, bevor du es noch einmal eingibst.";

/** Steht dieses Schreiben in `dort`? Der Kern setzt seine Protokollzeile genau über die, die er vorgefunden hat. */
export function angekommen(dort: Kern, gewollt: Kern, was: string, satz: string, ab: string): boolean {
  const log = dort.auditLog || [], kopf = gewollt.auditLog?.[0]?.id, stelle = kopf === undefined ? log.length : log.findIndex((x) => x.id === kopf), z = stelle > 0 ? log[stelle - 1] : undefined;
  if (!z || z.action !== was || (z.details ?? "") !== satz || z.at < ab) return false;
  // dieselbe Zeile könnte von einem zweiten Fenster stammen: die Einträge müssen die eigenen sein
  const da = new Map(dort.records.map((r) => [r.id, r])); return gewollt.records.every((r) => { const x = da.get(r.id); return !!x && (x.data?.gid ?? null) === (r.data?.gid ?? null); });
}

export async function akteNachAbgleichSchreiben(h: FileSystemDirectoryHandle, akte: Parameters<typeof schreiben>[1], revision: number, was: string, satz: string): Promise<number> {
  const ab = new Date().toISOString();
  try { return await schreiben(h, akte, revision, was, satz); }
  catch (e) {
    if (KONFLIKT.test(e instanceof Error ? e.message : String(e)) || (globalThis as { __paDoppeltAlt?: boolean }).__paDoppeltAlt) throw e; // abgewiesen: nichts geschrieben
    for (let i = 0; ; i++) {
      try { const dort = await akteFuerAbgleich(h); if (dort.revision > revision && angekommen(dort.akte as unknown as Kern, akte as unknown as Kern, was, satz, ab)) return dort.revision; break; }
      catch { if (i >= 5) throw new Error(UNGEWISS); await new Promise((r) => setTimeout(r, 200 * 2 ** i)); }
    }
    throw e;
  }
}
