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
/** Briefe vom anderen Gerät holen (Familienakte 2.28.157): der Dienst beginnt erst, wenn wirklich etwas zu holen ist, und lässt sich in der Mitteilung anhalten. */
export function dienstOffen(o: { art: string; titel: string }) {
  let a: Arbeit | null = null;
  return { start(text = "") { if (a) return; a = o.art === "abgleich" ? abgleichDienst(o.titel) : null; if (text) a?.stand(text); }, stand(text: string, n?: number, gesamt?: number) { a?.stand(text, n, gesamt); },
    ende() { const x = a; a = null; void x?.ende(); }, angehalten: async () => !!a?.signal.aborted };
}
export const arbeitDienst = { moeglich: () => false, start: async () => undefined, update: async () => undefined, stop: async () => undefined, fertig: async () => undefined };
