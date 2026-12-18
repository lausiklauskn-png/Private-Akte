// 2.28.124 (F, HS5/Klaus 17.12.): „Genau/Schnell“ und „PDF mit Text: Vorhandenen Text nutzen / Immer selbst lesen“ auch im Organizer – bisher nur
// unter FA › Einstellungen. Im Rahmen der Akte gilt die Wahl der Hülle (DO_RAHMEN.lesart bzw. DO_RAHMEN.textNutzen), sonst die eigene (Gerätespeicher).
import { leserWaehlen, leserWahl, type LeserWahl } from "./lesekern.ts";
import { rahmen } from "./rahmen.ts";

const TEXT_NUTZEN = "do-text-nutzen-v1";
/** Ereignis der Akte, wenn sich „PDF mit Text“ dort ändert (FA #419). */
export const RAHMEN_TEXT_NUTZEN = "do-rahmen-text-nutzen";
const hoerer = new Set<() => void>();
const melden = () => hoerer.forEach((h) => h());

export function lesartJetzt(): LeserWahl { const l = rahmen()?.lesart; try { return l ? l.lesen() : leserWahl(); } catch { return leserWahl(); } }
export function lesartSetzen(w: LeserWahl) { const l = rahmen()?.lesart; try { if (l) l.waehlen(w); else leserWaehlen(w); } catch { leserWaehlen(w); } melden(); }
/** true = vorhandene Textschicht nutzen, wenn sie taugt (ab Werk); false = immer selbst lesen. */
export function textNutzenJetzt(): boolean {
  const t = rahmen()?.textNutzen; if (t) { try { return t.lesen() !== false; } catch { /* eigene Wahl */ } }
  try { return localStorage.getItem(TEXT_NUTZEN) !== "selbst"; } catch { return true; }
}
export function textNutzenSetzen(b: boolean) {
  const t = rahmen()?.textNutzen;
  if (t) { try { t.waehlen(b); melden(); return; } catch { /* eigene Wahl */ } }
  try { localStorage.setItem(TEXT_NUTZEN, b ? "nutzen" : "selbst"); } catch { /* nur diese Sitzung */ }
  melden();
}
/** Für useSyncExternalStore: eigene Änderungen und – wo die Hülle es anbietet – ihre. */
export function leseWahlAbo(f: () => void): () => void {
  hoerer.add(f);
  const r = rahmen(); const ab: Array<() => void> = [];
  try { if (r?.lesart?.hoeren) ab.push(r.lesart.hoeren(f)); } catch { /* ohne */ }
  try { if (r?.textNutzen?.hoeren) ab.push(r.textNutzen.hoeren(f)); } catch { /* ohne */ }
  // FA #419: Änderungen der Akte kommen als Ereignis „do-rahmen-text-nutzen“ (detail true/false) am Fenster des Organizers
  if (typeof window !== "undefined") { window.addEventListener(RAHMEN_TEXT_NUTZEN, f); ab.push(() => window.removeEventListener(RAHMEN_TEXT_NUTZEN, f)); }
  return () => { hoerer.delete(f); ab.forEach((x) => { try { x(); } catch { /* egal */ } }); };
}
