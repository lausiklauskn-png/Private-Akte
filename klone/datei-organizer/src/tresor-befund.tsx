/** Unlesbares Inhaltsverzeichnis im gemeinsamen Pro-Tresor (0.4.63, Vorlage native/native-tresor-befund.js aus Workflow PDF Pro): Endete eine App mitten im
 *  Schreiben, nimmt der Tresor den Stand davor und legt einen Hinweis in JEDE Antwort (DoTresorPlugin, `tresorHinweise`). Hier wird er gezeigt, nie still: das
 *  Fenster je Gerät einmal für jeden Stand, danach eine ruhige Zeile, solange der Stand einer anderen App unlesbar ist. Alles läuft durch `melden`
 *  (src/pro-tresor.ts umhüllt das Plugin); eine eigene Anfrage dafür stellt diese Datei nie. */
import { useSyncExternalStore } from "react";

export type TresorHinweis = { schluessel: string; fach?: string; ordner?: string; schreiber: string; art: string; beiseite?: boolean };
const MERK = "do-tresor-befund-v1", ICH = "datei-organizer";
const APPS: Record<string, string> = { "workflow-pdf-pro": "Workflow PDF Pro", familienakte: "Familienakte", "private-brain": "Private Brain Pro", "private-brain-v3": "Private Brain V3", bookledgerpro: "BookLedgerPro", "private-akte": "Private Akte", "datei-organizer": "Datei-Organizer" };
const app = (h: TresorHinweis) => APPS[h.schreiber] || h.schreiber, wo = (h: TresorHinweis) => h.ordner || h.fach || "Pro-Tresor";
const gelesen = (): string[] => { try { const l: unknown = JSON.parse(localStorage.getItem(MERK) || "[]"); return Array.isArray(l) ? l.map(String) : []; } catch { return []; } };

type Stand = { fenster: TresorHinweis[]; offen: TresorHinweis[] };
let stand: Stand = { fenster: [], offen: [] };
const zu = new Set<string>(), hoerer = new Set<() => void>();
const setzen = (s: Stand) => { stand = s; hoerer.forEach((h) => h()); };
const abo = (h: () => void) => { hoerer.add(h); return () => { hoerer.delete(h); }; };

/** Jede Antwort des Tresor-Plugins, auch eine Ablehnung (`fehler.data`), geht hier durch. */
export function melden(r: unknown): void {
  const a = r as { tresorHinweise?: unknown; tresorOffen?: boolean } | null | undefined;
  if (!a || !Array.isArray(a.tresorHinweise)) return; // ältere Hülle oder Abbruch im Dialog: sagt darüber nichts
  const alle = (a.tresorHinweise as TresorHinweis[]).filter((h) => h && typeof h.schluessel === "string" && typeof h.schreiber === "string");
  const da = new Set([...stand.fenster.map((h) => h.schluessel), ...zu, ...gelesen()]);
  const neu = alle.filter((h) => !da.has(h.schluessel));
  // Gesperrt: die Zeile sagt nichts mehr; ein offenes Fenster bleibt, bis es jemand gelesen hat.
  const offen = a.tresorOffen === false ? [] : alle.filter((h) => !h.beiseite && h.schreiber !== ICH);
  if (neu.length || JSON.stringify(offen) !== JSON.stringify(stand.offen)) setzen({ fenster: [...stand.fenster, ...neu], offen });
}
/** Nur was im Fenster stand, gilt als gelesen; ein Hinweis, der gerade erst eintrifft, öffnet es wieder. */
function schliessen(gezeigt: TresorHinweis[]) {
  const k = gezeigt.map((h) => h.schluessel); k.forEach((x) => zu.add(x));
  try { localStorage.setItem(MERK, JSON.stringify([...new Set([...gelesen(), ...k])].slice(-200))); } catch { /* ohne Merker kommt es beim nächsten Start noch einmal */ }
  setzen({ ...stand, fenster: stand.fenster.filter((h) => !k.includes(h.schluessel)) });
}

export function TresorBefund() {
  const { fenster } = useSyncExternalStore(abo, () => stand);
  if (!fenster.length) return null;
  return <div className="modal-backdrop" role="presentation"><div className="modal tresor-befund" role="alertdialog" aria-modal="true" aria-label="Pro-Tresor: Inhaltsverzeichnis" data-tresor-befund>
    <h2>Pro-Tresor: Inhaltsverzeichnis</h2>
    {fenster.map((h) => <p key={h.schluessel} data-tresor-hinweis={h.art}>„{wo(h)}“, geschrieben von {app(h)}: {h.art === "veraendert" ? "Das neueste Inhaltsverzeichnis wurde nachträglich verändert oder ist beschädigt." : "Das neueste Inhaltsverzeichnis ist abgeschnitten. Die App wurde wohl beim Schreiben beendet."}</p>)}
    <p>Benutzt wird der Stand davor. Die letzte Änderung kann darin fehlen. Es wurde nichts gelöscht.</p>
    {fenster.some((h) => h.schreiber === ICH) && <p data-tresor-noch-einmal>Bitte die letzte Übergabe noch einmal senden. Was schon angekommen ist, kommt nicht doppelt.</p>}
    <div className="button-row"><button type="button" className="button primary haupt" autoFocus onClick={() => schliessen(fenster)} data-tresor-befund-zu>Schließen</button></div>
  </div></div>;
}
/** Ruhige Zeile an der Tresor-Verbindung, bis die andere App ein neues Inhaltsverzeichnis geschrieben hat. */
export function TresorZeile() {
  const { offen } = useSyncExternalStore(abo, () => stand);
  return <>{offen.map((h) => <p key={h.schluessel} className="leise klein" data-tresor-zeile>„{wo(h)}“: Ein Inhaltsverzeichnis von {app(h)} ist unlesbar, benutzt wird das davor. Bitte {app(h)} aktualisieren, öffnen und dort einmal etwas weitergeben; dann schreibt sie es neu.</p>)}</>;
}
