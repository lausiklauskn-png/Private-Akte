/**
 * Android: lange Aufgaben (Stapel prüfen) laufen weiter, wenn der Bildschirm ausgeht. Der gemeinsame Baustein der Pro-Apps
 * (de.familyprojekt.hintergrund, byte-gleich aus Workflow PDF Pro, Pin android/hintergrund-herkunft.json) hält dafür einen
 * Vordergrund-Dienst mit Mitteilung („läuft“, Stand, „Abbrechen“). Gerechnet wird weiter in der Seite; der Dienst trägt keine Daten.
 * Ohne Plugin (Web-App, Windows) tun diese Aufrufe nichts.
 */
type Plugin = {
  beginnen: (o: { id: string; titel: string; text: string }) => Promise<{ geschuetzt?: boolean }>;
  stand: (o: { id: string; text: string; i: number; n: number }) => Promise<void>;
  ende: (o: { id: string }) => Promise<void>;
  erlauben?: () => Promise<{ mitteilung: boolean }>;
  aufraeumen?: () => Promise<void>;
  addListener?: (e: string, f: (x: { id: string; grund?: string }) => void) => Promise<{ remove: () => void }> | { remove: () => void };
};
const plugin = (): Plugin | null => {
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: Record<string, unknown> } }).Capacitor;
  const p = cap?.isNativePlatform?.() ? cap.Plugins?.ProHintergrund as Plugin | undefined : undefined;
  return p?.beginnen ? p : null;
};
const abbruch = new Map<string, () => void>();
let angemeldet = false;
function anmelden(p: Plugin) {
  if (angemeldet) return; angemeldet = true;
  void p.aufraeumen?.().catch(() => undefined); // nach einem Neuladen läuft nichts mehr von vorher
  try { void Promise.resolve(p.addListener?.("abbruch", (e) => abbruch.get(e.id)?.())).catch(() => undefined); } catch { /* ohne Abbrechen aus der Mitteilung */ }
}
let gefragt = false;
export async function dienstStart(id: string, titel: string, text: string, beimAbbruch?: () => void) {
  const p = plugin(); if (!p) return;
  anmelden(p); if (beimAbbruch) abbruch.set(id, beimAbbruch);
  if (!gefragt) { gefragt = true; await p.erlauben?.().catch(() => undefined); } // einmal je Installation fragt Android nach Mitteilungen
  await p.beginnen({ id, titel, text }).catch(() => undefined);
}
export async function dienstStand(id: string, text: string, i: number, n: number) { await plugin()?.stand({ id, text, i, n }).catch(() => undefined); }
export async function dienstEnde(id: string) { abbruch.delete(id); await plugin()?.ende({ id }).catch(() => undefined); }
