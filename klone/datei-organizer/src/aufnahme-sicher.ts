/**
 * Aufnahme mit sicherem Ende (0.4.55, HS5 22.12.2026, Fund von Workflow PDF Pro; Vorbild dort `aufnehmenSicher` in native/native-sprache.mjs).
 * Der gepinnte Sprachkern verschluckt einen Stopp, der kommt, bevor das Mikrofon offen ist: danach blieb das Mikrofon AN und die Aufnahme wurde nie fertig.
 * Hier beendet ein früher Stopp sofort (leerer Ton = nichts gehört), und ein Mikrofon, das danach noch aufgeht, wird im selben Augenblick geschlossen.
 * Dazu (Fund von Private Brain): scheitert der Kern NACH dem Öffnen (kein Tonkanal, Klangwerk voll), blieb das Mikrofon ebenfalls an – jetzt schließt es die Hülle.
 * Fällt weg, sobald der Sprachkern (Mein Rezeptbuch) es selbst kann. Regel: aufgenommen wird in der App nur hierüber, nie mit `aufnehmen` direkt.
 */
import { aufnehmen } from "../lib/sprachkern/spracherkennung.mjs";

type Optionen = NonNullable<Parameters<typeof aufnehmen>[0]>;
type Aufnahme = ReturnType<typeof aufnehmen>;
type Ton = Awaited<Aufnahme["fertig"]>;

const schliessen = (s: MediaStream): void => s.getTracks().forEach((t) => t.stop());

export function aufnehmenSicher(o: Optionen = {}): Aufnahme {
  const medien = navigator.mediaDevices as MediaDevices | undefined;
  let zu = false, offen: MediaStream | null = null, leer: () => void = () => {};
  const vorher = new Promise<Ton>((gut) => { leer = () => gut({ audio: new Float32Array(0), rate: 16000, sek: 0 }); });
  const kern = aufnehmen({ ...o, ...(medien ? { medien: { getUserMedia: async (c: MediaStreamConstraints) => {
    const strom = await medien.getUserMedia(c);
    if (zu) { schliessen(strom); throw new DOMException("beendet", "AbortError"); }
    offen = strom; return strom;
  } } } : {}) });
  kern.fertig.catch(() => { if (offen) schliessen(offen); });   /* auch: nach einem frühen Stopp wartet niemand mehr darauf */
  return { fertig: Promise.race([kern.fertig, vorher]), stopp: () => { zu = true; if (offen) kern.stopp(); else leer(); } };
}
