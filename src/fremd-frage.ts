// Rückfrage vor jedem Weg zu einer KI, wenn der Text nicht deutsch ist (0.9.64, HS5 22.12.2026): die Maske kennt deutsche Briefe, in anderen Sprachen bleiben Namen, Anschriften und
// Nummern großteils lesbar. Erkannt wird mit lib/fremdsprache.ts des Klons. Ersetzt beim Bau `app/fremd-frage.ts` des Klons (dessen Fenster gehört zur Oberfläche der Familienakte):
// gefragt wird an EINER Stelle, im Hauptfenster (`PAFremdFrage` in app.js) – auch aus den Rahmen, damit ein Ja überall gilt.
import { fremdOffen } from "../klone/familienakte/lib/fremdsprache.ts";

type Oben = { PAFremdFrage?: (text: string) => Promise<boolean> };
/** true = darf hinaus (deutsch, schon erlaubt oder jetzt bestätigt); false = bleibt hier. Fehlt das Fenster, geht Fremdsprachiges nicht hinaus. */
export async function fremdFrage(text: string | null | undefined): Promise<boolean> {
  const t = String(text || ""); let oben: Oben | null = null;
  try { oben = [window, window.parent, window.top].map((w) => w as unknown as Oben | null).find((w) => typeof w?.PAFremdFrage === "function") || null; } catch { oben = null; }
  return oben?.PAFremdFrage ? (await oben.PAFremdFrage(t)) === true : !fremdOffen(t);
}
