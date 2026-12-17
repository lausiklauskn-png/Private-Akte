/** 0.4.44 (HS4/Klaus 16.12.): Herzschlag des Laufs – seit Paket 122 die EINE Uhr des Stapel-Werkzeugs (`stapel-werkzeug/herzschlag.ts`, an
 *  `globalThis`): neue Seite, Fortschritt der Texterkennung, Rechnung innerhalb ihrer Frist, Teil geschrieben. Die Stillstands-Grenze
 *  („Keine Bewegung“) zählt ab dem letzten Herzschlag, nicht ab der letzten neuen Seite – eine lange Seite ist kein Stillstand. */
export { herzschlag, letzterHerzschlag } from "../stapel-werkzeug/herzschlag.ts";
import { herzschlag } from "../stapel-werkzeug/herzschlag.ts";
/** Grenze für „Keine Bewegung – diese Datei überspringen“ (5 min, wie die Familienakte); Proben setzen `__stapelHaengtAb`. */
export const STILLSTAND_AB = 5 * 60_000;
export const stillstandAb = (): number => (globalThis as { __stapelHaengtAb?: number }).__stapelHaengtAb ?? STILLSTAND_AB;
// nur für die Proben: Herzschlag von außen auslösen
(globalThis as { __doHerzschlag?: () => void }).__doHerzschlag = herzschlag;
