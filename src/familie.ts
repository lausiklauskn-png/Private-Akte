/** Familientermine (0.9.91, Klaus 01.01.2027: „bau es mit dem Haken Familie“). Rechnung, Schlüssel, Speicher und Anzeige kommen unverändert aus der Familienakte (`lib/familientermine.ts`, `lib/familiengruppe.ts`, `app/familientermine.ts`,
 *  `app/familie-teil.tsx`; Regeln: `docs/FAMILIENTERMINE.md` dort). Hier steht nur der Anschluss: eigene Datenbank, der Weg zum Heft des Portemonnaies und die Runde.
 *  Der Kalender läuft im Rahmen und ist ein eigenes Bündel: Haken und Antworten schreibt er, die Runden über den Server laufen nur im Hauptfenster.
 *  ⛔ Ein Termin geht nur mit dem Haken hinaus, ein privater nie. ⛔ Feste Reihenfolge jeder Runde: Zettel der Gruppe holen, eigener Abgleich ganz, dann erst der eigene Zettel. */
import { familieAllesZurueck, familieFach, familieFuer, familieGeben, familieHinlegen, familieHolen, familieNehmen, familieWechselt } from "../klone/familienakte/app/familientermine.ts";
import { zugang, type Zugang } from "../klone/familienakte/app/portemonnaie-ziel.ts";
import { abgleichen, letzteRunde, stand } from "../klone/familienakte/app/server-abgleich.ts";
import "./kalender-app.ts";
import "./server-namen.ts";

const DB = "PrivateAkteFamilie1"; familieFuer(DB);
type Heft = { buchKennzeichen: () => Promise<string>; familieLesen: () => Promise<string>; familieSetzen: (w: string, buch: string) => Promise<boolean> };
/** Das gemeinsame Heft des Portemonnaies. Mehr als diese drei Wege benutzt der Kern hier nicht. */
export function heftAnbinden(a: Heft): void { zugang.jetzt = { kennung: "private-akte", buch: () => a.buchKennzeichen(), familieLesen: () => a.familieLesen(), familieSetzen: (w: string, buch: string) => a.familieSetzen(w, buch) } as unknown as Zugang; }

/** Eine Runde für Familientermine und Briefe, wie in `app/server-abgleich-karte.tsx`. `vorher`: erst das Portemonnaie, damit ein Bon seine Buchung findet. */
export async function runde(h: FileSystemDirectoryHandle, vorher: () => Promise<unknown>, o: { mobil?: boolean; hand?: boolean }, mal = 0): Promise<void> {
  const an = (await stand(h)).an; if (an) await vorher();
  const da = await familieHolen(h).catch(() => false); if (an) await abgleichen(h, o); if (!da) return;
  const wie = an ? letzteRunde() : "fertig"; if (wie === "gestoert" || (an && wie === "aus")) return;
  if (await familieHinlegen(h, wie === "fertig", an).catch(() => "fertig") === "nochmal" && mal < 2) await runde(h, vorher, o, mal + 1);
}

/** Fehlt der Akte gerade ihr Verzeichnis, weiß der Kern nicht, welche Gruppe es war. Wie viele eigene Termine noch draußen stehen, sagt dann der Merker dieses Geräts selbst. */
const nochDraussen = () => new Promise<number>((ja) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => { r.result.createObjectStore("f"); }; r.onerror = () => ja(0); r.onsuccess = () => { const d = r.result, q = d.transaction("f").objectStore("f").getAll(); q.onerror = () => { d.close(); ja(0); };
  q.onsuccess = () => { d.close(); ja((q.result as { buch?: { ich?: { termine?: Record<string, { weg?: unknown }> } } | null }[]).reduce((n, x) => n + Object.values(x?.buch?.ich?.termine || {}).filter((t) => !t.weg).length, 0)); }; }; });
/** Für „Geräte verbinden“ mit QR-Code. */
export const familieBauen = (akte: () => Promise<FileSystemDirectoryHandle>) => ({
  /** Gruppe zum Weitergeben, leer = keine (oder noch nicht gesagt, wer man ist) */ geben: async () => familieGeben(await akte()), fach: async () => familieFach(await akte()),
  nehmen: async (text: string) => familieNehmen(await akte(), text), /** Namen der bisherigen Gruppe, null = kein Wechsel */ wechselt: async (text: string) => familieWechselt(await akte(), text),
  /** „Akte leeren“, vorher (0.9.92): die eigenen Termine bei den anderen zurücknehmen. `fertig: false` = ging nicht (kein Netz), `zahl` Termine blieben dort stehen */ allesZurueck: async (): Promise<{ zahl: number; fertig: boolean; lesbar: boolean }> => { try { return { ...await familieAllesZurueck(await akte()), lesbar: true }; } catch { const zahl = await nochDraussen(); return { zahl, fertig: !zahl, lesbar: false }; } },
  /** „Akte leeren“: dieses Gerät weiß danach nichts mehr von einer Gruppe */
  vergessen: () => new Promise<void>((ja) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => { r.result.createObjectStore("f"); }; r.onerror = () => ja(); r.onsuccess = () => { const d = r.result, t = d.transaction("f", "readwrite"); t.objectStore("f").clear(); t.oncomplete = t.onabort = t.onerror = () => { d.close(); ja(); }; }; }),
});
