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

/**
 * 0.4.52 (Tipp-Brücke, HS5 22.12.2026): angefangene Eingaben je Datei. Rückt die Zeile während des Tippens in eine andere Liste (automatischer Lauf,
 * Sieb, Neu einordnen) oder wechselst du die Seite, wird das Feld neu aufgebaut – was schon getippt war, war dann weg. Hier bleibt es bis zum
 * Übernehmen oder Abbrechen (nur im Speicher der Sitzung) und steht beim nächsten Öffnen wieder da.
 */
const entwuerfe = new Map<string, unknown>();
export const entwurfHolen = <T,>(id: string) => entwuerfe.get(id) as T | undefined;
export function entwurfMerken(id: string, wert: unknown) { if (wert === undefined || wert === null) entwuerfe.delete(id); else entwuerfe.set(id, wert); }
