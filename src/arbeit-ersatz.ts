// Ersatz für klone/familienakte/app/arbeit-dienst.ts beim Bau von tresor.js: seit Familienakte 2.28.145 meldet ihr Sichern selbst eine Hintergrundaufgabe an
// („Familienakte sichert“). Hier tut das schon die Hülle (`hintergrund` in app.js: „Private Akte sichert“, eine Aufgabe je Arbeit; eine Sicherung läuft auch bei
// „Anhalten“ zu Ende). Der Klon bleibt unverändert; „Stapel prüfen“ im Rahmen nimmt den echten Baustein.
export type Arbeit = { stand(text: string, n?: number, gesamt?: number, titel?: string): void; signal: AbortSignal; ende(): Promise<void> };
const still = (): Arbeit => ({ signal: new AbortController().signal, stand: () => undefined, ende: async () => undefined });
export const mitDienst = <T>(_o: unknown, arbeit: (a: Arbeit) => Promise<T>): Promise<T> => arbeit(still());
export const arbeitDienst = { moeglich: () => false, start: async () => undefined, update: async () => undefined, stop: async () => undefined, fertig: async () => undefined };
