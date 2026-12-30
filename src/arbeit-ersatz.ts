// Ersatz für klone/familienakte/app/arbeit-dienst.ts beim Bau von tresor.js: seit Familienakte 2.28.145 meldet ihr Sichern selbst eine Hintergrundaufgabe an
// („Familienakte sichert“). Hier tut das schon die Hülle (`hintergrund` in app.js: „Private Akte sichert“, eine Aufgabe je Arbeit; eine Sicherung läuft auch bei
// „Anhalten“ zu Ende). Beim Verlassen der App (0.9.81) fragt der Klon hier, ob Android den Dienst noch zulässt: `__paSicherungsDienst` beginnt ihn erst jetzt, wenn wirklich gesichert wird. Der Klon bleibt unverändert; „Stapel prüfen“ im Rahmen nimmt den echten Baustein.
export type Arbeit = { stand(text: string, n?: number, gesamt?: number, titel?: string): void; signal: AbortSignal; ende(): Promise<void>; verweigert(): boolean };
const still = (nein = false): Arbeit => ({ verweigert: () => nein, signal: new AbortController().signal, stand: () => undefined, ende: async () => undefined });
export const mitDienst = async <T>(o: { art?: string } | null, arbeit: (a: Arbeit) => Promise<T>): Promise<T> => {
  const dienst = o?.art === "sichern" ? (globalThis as { __paSicherungsDienst?: (() => Promise<boolean>) | null }).__paSicherungsDienst : null;
  return arbeit(still(dienst ? await dienst().catch(() => true) : false));
};
export const arbeitDienst = { moeglich: () => false, start: async () => undefined, update: async () => undefined, stop: async () => undefined, fertig: async () => undefined };
