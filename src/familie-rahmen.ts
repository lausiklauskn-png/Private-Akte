/** Familientermine im Kalender-Rahmen (0.9.91): Anzeige und Haken sind hier, Server und Portemonnaie im Hauptfenster. Ohne Hülle geöffnet gibt es kein Heft; dann lässt sich keine Gruppe beginnen. */
import { heftAnbinden } from "./familie.ts";
import { FAMILIE_JETZT, FAMILIE_NEU } from "../klone/familienakte/app/familientermine.ts";
import { GERAETE_VERBINDEN } from "../klone/familienakte/app/server-abgleich-karte.tsx";
type Heft = Parameters<typeof heftAnbinden>[0];
const heft = (): Heft => { const a = (parent as unknown as { PrivateAkteTresor?: { abgleich?: Heft } }).PrivateAkteTresor?.abgleich; if (!a) throw new Error("Das Portemonnaie ist gerade nicht erreichbar."); return a; };
const anAkte = (typ: string) => parent.postMessage({ typ }, location.origin);
if (parent !== window) {
  heftAnbinden({ buchKennzeichen: async () => heft().buchKennzeichen(), familieLesen: async () => heft().familieLesen(), familieSetzen: async (w, buch) => heft().familieSetzen(w, buch) });
  window.addEventListener(FAMILIE_JETZT, () => anAkte("pa-familie-jetzt")); window.addEventListener(GERAETE_VERBINDEN, () => anAkte("pa-geraete-verbinden"));
  window.addEventListener("message", (ev) => { if (ev.origin === location.origin && ev.source === parent && ev.data?.typ === "pa-familie-neu") window.dispatchEvent(new Event(FAMILIE_NEU)); });
}
