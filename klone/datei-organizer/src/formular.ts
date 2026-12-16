/**
 * 0.4.44 (Klaus 16.12.: „nie zwei offene Formulare“): EIN Bearbeiten-Formular auf der ganzen Seite. Jede Stelle mit einem Stift (Zeilen, KI-Plan, Finden)
 * fragt hier an; öffnet eine Stelle ihr Formular, schließt sich jedes andere. Der Steckbrief (Auge) hat kein eigenes Formular mehr.
 */
import { useSyncExternalStore } from "react";

let offen = "";
const hoerer = new Set<() => void>();
const abo = (f: () => void) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
const melden = () => hoerer.forEach((h) => h());
/** Offenes Formular setzen (id) oder schließen (""). Nur eines zur Zeit. */
export function formularSetzen(id: string, an: boolean) { const neu = an ? id : offen === id ? "" : offen; if (neu !== offen) { offen = neu; melden(); } }
export const formularOffen = () => offen;
/** [offen?, setzen] für eine Stelle – wie useState, aber seitenweit höchstens eines offen. */
export function useFormular(id: string): [boolean, (an: boolean) => void] {
  const ist = useSyncExternalStore(abo, () => offen === id);
  return [ist, (an: boolean) => formularSetzen(id, an)];
}
/** Für Stellen mit wechselnder id (Finden): welche id ist offen? */
export const useFormularId = () => useSyncExternalStore(abo, () => offen);
