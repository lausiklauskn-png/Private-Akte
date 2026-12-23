/**
 * Rückfrage vor jedem Weg zu einer KI, wenn Text in einer anderen Sprache darin steht (0.4.55, HS5 22.12.2026, Datenschutz): die Maske kennt deutsche
 * Briefe, in anderen Sprachen bleiben Namen, Anschriften und Nummern teils lesbar. Erkennung und fester Satz byte-gleich aus der Familienakte
 * (lib/maske/fremdsprache.ts, Pin). Regel: was an eine KI geht (Kopieren, Datei, direkt, Co-Pilot), geht vorher durch `fremdFrage`.
 * Eigenes Fenster ohne React (auch für die Seite „Pseudonymisieren“), im obersten Rang des Browsers; Enter allein gibt nichts frei, Esc heißt Nein.
 */
import { fremdErlauben, fremdOffen, FREMD_FRAGE } from "../lib/maske/fremdsprache.ts";
import { rahmen } from "./rahmen.ts";

export { FREMD_NEIN } from "../lib/maske/fremdsprache.ts";

/** Fragt die Hülle selbst (Familienakte ab 2.28.139: `DO_RAHMEN.fremdFragt`)? Sie tut es nur in `leckPruefen` – ohne diese Prüfung fragt niemand. */
const huelleFragt = (): boolean => { const r = rahmen(); return !!r?.fremdFragt && !!r.leckPruefen; };
/** Steht darin Text in einer anderen Sprache, den noch niemand freigegeben hat? */
export const fremdDrin = (text: string): boolean => fremdOffen(text);

/** true = darf hinaus (deutsch, schon erlaubt oder jetzt bestätigt); false = bleibt hier. `nachLeck`: genau dieser Text ging eben durch `leckPruefen` der
 *  Hülle; fragt sie dort selbst, kommt keine zweite Frage. Wege ohne diese Prüfung (Pseudonymisieren, Co-Pilot) lassen es weg – dort fragt immer der Organizer. */
export async function fremdFrage(text: string | null | undefined, fragen: (text: string) => Promise<boolean> = fenster, nachLeck = false): Promise<boolean> {
  const t = String(text || "");
  if (!fremdDrin(t) || (nachLeck && huelleFragt())) return true;
  if (!await fragen(t)) return false;
  fremdErlauben(t); return true;
}

function fenster(text: string): Promise<boolean> {
  if (typeof document === "undefined" || typeof HTMLDialogElement === "undefined") return Promise.resolve(false); // ohne Fenster kein Ja
  const [titel, ...rest] = FREMD_FRAGE.split("\n\n");
  const teil = <K extends keyof HTMLElementTagNameMap>(k: K, klasse: string, inhalt = "") => { const e = document.createElement(k); if (klasse) e.className = klasse; if (inhalt) e.textContent = inhalt; return e; };
  const d = teil("dialog", "fremd-frage"); d.setAttribute("data-fremd-frage", ""); d.setAttribute("aria-labelledby", "fremd-frage-titel");
  const h = teil("h2", "", titel); h.id = "fremd-frage-titel";
  const mehr = teil("details", "leise"); mehr.append(teil("summary", "", "Text ansehen"), teil("pre", "", text)); mehr.setAttribute("data-fremd-text", "");
  const nein = teil("button", "button", "Nicht weitergeben"), ja = teil("button", "button danger", "Trotzdem weitergeben");
  nein.type = ja.type = "button"; nein.setAttribute("data-fremd-nein", ""); ja.setAttribute("data-fremd-ja", "");
  const reihe = teil("div", "button-row"); reihe.append(nein, ja);
  d.append(h, teil("p", "", rest.join("\n\n")), mehr, reihe);
  return new Promise((gut) => {
    let antwort = false;
    ja.onclick = () => { antwort = true; d.close(); }; nein.onclick = () => d.close();
    d.addEventListener("close", () => { d.remove(); gut(antwort); }, { once: true });
    document.body.append(d); d.showModal(); nein.focus();
  });
}
