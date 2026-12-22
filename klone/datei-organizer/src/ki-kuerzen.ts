// Text für die große KI kürzen, BEVOR die Maske ihn sieht (0.4.52, HS5 22.12.2026, Datenschutz): ein harter Schnitt ließ eine halbe IBAN,
// Mail-Adresse oder Straße stehen, die keine Maske mehr erkennt. Geschnitten wird mit dem Kern der Familienakte (stapel-werkzeug/kern/kuerzen.ts,
// byte-gleich). **Regel:** was an eine KI geht, nie mit `slice` kürzen, immer mit `fuerKiKuerzen`.
import { endeSichern, sicherKuerzen } from "../stapel-werkzeug/kern/kuerzen.ts";

/** So lang ist ein Text, den die App selbst schon hart gekürzt hat: Kopf (lib/einlesen.ts) und Text im Speicher (`TEXT_IM_SPEICHER`, src/arbeit.ts). */
export const SCHON_GEKUERZT = [1500, 20_000];

export function fuerKiKuerzen(text: string, max: number): string {
  return sicherKuerzen(SCHON_GEKUERZT.includes(text.length) ? endeSichern(text) : text, max);
}
