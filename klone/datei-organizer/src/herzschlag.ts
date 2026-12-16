/** 0.4.44 (HS4/Klaus 16.12.): Herzschlag des Laufs. Jede echte Arbeit (Texterkennung einer Seite beginnt/endet, Teil geschrieben) meldet sich hier;
 *  die Stillstands-Grenze („Keine Bewegung“) zählt ab dem letzten Herzschlag, nicht ab der letzten neuen Seite – eine lange Seite ist kein Stillstand. */
let letzter = 0;
export function herzschlag(): void { letzter = Date.now(); }
export const letzterHerzschlag = (): number => letzter;
/** Grenze für „Keine Bewegung“ (5 min, wie die Familienakte); Proben setzen `__stapelHaengtAb`. */
export const STILLSTAND_AB = 5 * 60_000;
export const stillstandAb = (): number => (globalThis as { __stapelHaengtAb?: number }).__stapelHaengtAb ?? STILLSTAND_AB;
// nur für die Proben: Herzschlag von außen auslösen
(globalThis as { __doHerzschlag?: () => void }).__doHerzschlag = herzschlag;
