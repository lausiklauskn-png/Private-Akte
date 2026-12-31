// Ersatz für klone/familienakte/app/arbeit-dienst.ts beim Bau von tresor.js: seit Familienakte 2.28.145 meldet ihr Sichern selbst eine Hintergrundaufgabe an
// („Familienakte sichert“). Hier tut das schon die Hülle (`hintergrund` in app.js: „Private Akte sichert“, eine Aufgabe je Arbeit; eine Sicherung läuft auch bei
// „Anhalten“ zu Ende). Beim Verlassen der App (0.9.81) fragt der Klon hier, ob Android den Dienst noch zulässt: `__paSicherungsDienst` beginnt ihn erst jetzt, wenn wirklich gesichert wird. Der Klon bleibt unverändert; „Stapel prüfen“ im Rahmen nimmt den echten Baustein.
export type Arbeit = { stand(text: string, n?: number, gesamt?: number, titel?: string): void; signal: AbortSignal; ende(): Promise<void>; verweigert(): boolean };
const still = (nein = false): Arbeit => ({ verweigert: () => nein, signal: new AbortController().signal, stand: () => undefined, ende: async () => undefined });
export const mitDienst = async <T>(o: { art?: string } | null, arbeit: (a: Arbeit) => Promise<T>): Promise<T> => {
  const dienst = o?.art === "sichern" ? (globalThis as { __paSicherungsDienst?: (() => Promise<boolean>) | null }).__paSicherungsDienst : null;
  /* Briefe zum anderen Gerät (0.9.83): die Hülle meldet sie an und kann sie anhalten */
  const senden = o?.art === "abgleich" ? abgleichDienst() : null; if (senden) try { return await arbeit(senden); } finally { await senden.ende(); }
  return arbeit(still(dienst ? await dienst().catch(() => true) : false));
};
const abgleichDienst = (titel?: string) => (globalThis as { __paAbgleichDienst?: (titel?: string) => Arbeit }).__paAbgleichDienst?.(titel) ?? null;
/** EIN Dienst für den ganzen Umzug der Briefe (Familienakte 2.28.158, dort `app/arbeit-dienst.ts`; dieselben Regeln, nur die Aufgabe ist die der Hülle): er bleibt stehen, während auf das andere Gerät gewartet wird.
 *  `nurFortschritt`: nur `bewegt()` verlängert die Frist. Lief sie ab, beginnt er erst wieder nach `bewegt()` oder `wecken()` (ein Tipp): Warten allein hält das Gerät nie wach. */
const OHNE_STAND_MS = 15 * 60_000;
export function dienstOffen(o: { art: string; titel: string; nurFortschritt?: boolean; fristMs?: () => number; abgelaufen?: () => void }) {
  let a: Arbeit | null = null, uhr: ReturnType<typeof setTimeout> | undefined, muede = false;
  const ende = () => { clearTimeout(uhr); const x = a; a = null; void x?.ende(); }, streng = () => !!o.nurFortschritt;
  const weiter = () => { clearTimeout(uhr); uhr = setTimeout(() => { muede = streng(); ende(); o.abgelaufen?.(); }, o.fristMs?.() ?? OHNE_STAND_MS); };
  return { start(text = "") { if (muede) return; const neu = !a; a ??= o.art === "abgleich" ? abgleichDienst(o.titel) : null; if (!a) return; if (neu && text) a.stand(text); if (neu || !streng()) weiter(); },
    stand(text: string, n?: number, gesamt?: number) { if (!a) return; if (!streng()) weiter(); a.stand(text, n, gesamt); },
    bewegt() { muede = false; if (a) weiter(); }, wecken() { muede = false; },
    ende, angehalten: async () => !!a?.signal.aborted, aktiv: () => !!a };
}
type Plugin = { fertig?(a: { titel: string; text: string }): Promise<unknown>; akku?(): Promise<{ eingeschraenkt?: boolean }>; akkuOeffnen?(): Promise<unknown> };
const plugin = (): Plugin | null => { const c = (globalThis as { Capacitor?: { isNativePlatform?(): boolean; getPlatform?(): string; Plugins?: { FamilienakteArbeit?: Plugin } } }).Capacitor; return c?.isNativePlatform?.() && c.getPlatform?.() === "android" ? c.Plugins?.FamilienakteArbeit || null : null; };
export const arbeitDienst = { moeglich: () => !!plugin(), start: async () => undefined, update: async () => undefined, stop: async () => undefined,
  /** „Briefe sind abgeglichen“ als Mitteilung */ fertig: async (titel: string, text: string) => { await plugin()?.fertig?.({ titel, text }).catch(() => undefined); },
  /** Bremst Android die App bei dunklem Bildschirm? Geändert wird nur, was der Mensch auf der Android-Seite selbst tippt. */
  eingeschraenkt: async () => !!(await plugin()?.akku?.().catch(() => null))?.eingeschraenkt, akkuOeffnen: async () => { await plugin()?.akkuOeffnen?.().catch(() => undefined); } };
