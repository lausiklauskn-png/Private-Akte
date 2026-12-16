/** Namen und Texte des Datei-Organizers für das Stapel-Werkzeug (stapel-werkzeug/ trägt keinen App-Namen, keinen eigenen Speicher).
 *  Ohne Importe außer Typen – die Probe scripts/run-stapel-werkzeug-tests.mjs prüft damit den Anschluss. */
import type { StapelAnschluss } from "../stapel-werkzeug/anschluss";
export const STAPEL_PROGRAMM = "Datei-Organizer";
export const TRENNBLATT_PDF = "trennblatt-datei-organizer.pdf";
export const STAPEL_HILFE = [
  "Stapel prüfen",
  "• **1 Wählen:** ein PDF vom Scanner (auch mehrere), einen ganzen Ordner (alle PDFs darin, auch in Unterordnern) oder PDFs, die schon im Organizer liegen.",
  "• **Weiter ohne Trennen:** jede Datei geht ganz in den Organizer, ohne Lesen und Trennen.",
  "• **Im Hintergrund vorbereiten:** Lesen, Texterkennung und Trennen laufen ohne offenes Fenster weiter. Die Teile kommen in die Liste des Organizers; die Meldung „Im Organizer ansehen“ führt hin.",
  "• **2 Trennen:** mit Trennblatt (sicher) oder nach Vorschlag (Briefanfang, „Seite 1 von 2“). Schnitte, Weglassen und Drehen von Hand; zusammenführen per Ziehen.",
  "• **Unsichere Wörter** sind gelb markiert: antippen, ändern oder „Stimmt“.",
  "• **3 Übergeben:** die Teile kommen in die Liste des Organizers. Eingeordnet wird unter „Sortieren“ – dort „Stimmt“ je Datei, „Übernehmen“ für mehrere oder „Mit KI bearbeiten“.",
  "• Die Original-Datei bleibt unverändert. Nichts geht ins Netz.",
].join("\n");
/** Namen und Texte des Organizers (das Paket hat keine eigenen). */
export const STAPEL_TEXTE: StapelAnschluss["texte"] = {
  programm: STAPEL_PROGRAMM,
  titel: "Stapel prüfen",
  hilfe: STAPEL_HILFE,
  trennblatt: { pfad: TRENNBLATT_PDF, dateiname: "Trennblatt Datei-Organizer.pdf" },
  ohneSpeicher: "Der Gerätespeicher der App ist nicht erreichbar.",
  vorhanden: "Schon im Organizer",
  spaeter: "Den Stand merken und das Fenster schließen – „Stapel prüfen“ macht dort weiter, auch nach einem Neustart. Die Dateien stehen solange ungetrennt in der Liste.",
  ablageZiel: "", ablageInfo: "", nichtBestaetigt: "",
};
export const STAPEL_SPEICHER = { stelle: "do-stapel-stelle-v1" };
/** Name der IndexedDB für gelesene Seiten und für gemerkte Stände („Später weitermachen“). */
export const STAPEL_SEITEN_DB = "DateiOrganizerStapelLesen1";
export const STAPEL_STAND_DB = "DateiOrganizerStapelStand1";
/** Unterordner in der Liste für getrennte und zusammengeführte Teile (liegen im Gerätespeicher der App, die Originale bleiben unberührt). */
export const TEIL_ORDNER = "Stapel";
