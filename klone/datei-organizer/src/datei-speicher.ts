// Kopien geholter Dateien im Gerätespeicher der App (IndexedDB „DateiOrganizerDateien1“), 0.4.42.
// Ursache (Klaus' Test im Rahmen der Familienakte, Android): einzeln gewählte, hineingezogene und geteilte Dateien lagen nur als
// File-Objekt im Arbeitsspeicher. Nach einem Neuladen (Wechsel „‹ Akte“ und zurück, Neustart) stand die Liste noch da, die Datei aber
// war „nicht erreichbar“ und fehlte bei der Übergabe. Jetzt bleibt jede geholte Datei lesbar, bis sie übergeben oder entfernt ist:
//  - Ordner (PC, Gerät, Testordner) öffnet die App wie bisher still wieder – dafür braucht es keine Kopie.
//  - Alles andere (Dateiauswahl, Hineinziehen, Teilen, Scan ohne Ordner, getrennte und zusammengeführte Teile) wird hierher kopiert.
// Grenze: höchstens GRENZE_BYTES zusammen und nie mehr, als der Browser frei meldet. Was nicht mehr passt, bleibt in der Liste, ist aber
// nach einem Neustart nicht lesbar – die App sagt das beim Holen (Zahl und Grenze) und zeigt die Belegung auf der Ordner-Seite.
const DB = "DateiOrganizerDateien1", FACH = "dateien";
/** Obergrenze für alle Kopien zusammen (Android-WebView und Browser halten das aus; darüber besser einen Ordner wählen). */
export const GRENZE_BYTES = 500 * 1024 * 1024;
type Eintrag = { blob: Blob; groesse: number; zeit: number };

function db(): Promise<IDBDatabase | null> {
  return new Promise((ok) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(FACH); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
}
async function mit<T>(art: IDBTransactionMode, tun: (s: IDBObjectStore) => IDBRequest<T> | null, sonst: T): Promise<T> {
  const d = await db(); if (!d) return sonst;
  try {
    return await new Promise<T>((ok) => {
      const t = d.transaction(FACH, art); const r = tun(t.objectStore(FACH)); let wert = sonst;
      if (r) r.onsuccess = () => { wert = r.result; };
      t.oncomplete = () => ok(wert); t.onerror = () => ok(sonst); t.onabort = () => ok(sonst);
    });
  } finally { d.close(); }
}

/** Belegung: Zahl und Bytes aller Kopien. */
export async function kopienStand(): Promise<{ zahl: number; bytes: number; grenze: number }> {
  const alle = await mit<Eintrag[]>("readonly", (s) => s.getAll() as IDBRequest<Eintrag[]>, []);
  return { zahl: alle.length, bytes: alle.reduce((n, e) => n + (e?.groesse || 0), 0), grenze: GRENZE_BYTES };
}
/** Wie viel noch hineinpasst (eigene Grenze und, wo der Browser es meldet, sein freier Platz mit etwas Luft). */
async function frei(belegt: number): Promise<number> {
  let platz = GRENZE_BYTES - belegt;
  try { const e = await navigator.storage?.estimate?.(); if (e?.quota) platz = Math.min(platz, Math.max(0, e.quota - (e.usage || 0) - 20 * 1024 * 1024)); } catch { /* ohne Schätzung gilt die eigene Grenze */ }
  return platz;
}
/**
 * Dateien merken. Gibt zurück, was nicht mehr passte (Pfade) – die Liste zeigt sie trotzdem, nach einem Neustart sind sie nicht lesbar.
 * Schon gemerkte Pfade werden ersetzt.
 */
export async function kopienMerken(dateien: Array<{ pfad: string; bytes: Uint8Array | Blob }>): Promise<{ gemerkt: number; zuGross: string[]; bytes: number }> {
  if (!dateien.length) return { gemerkt: 0, zuGross: [], bytes: 0 };
  const stand = await kopienStand(); let platz = await frei(stand.bytes); const zuGross: string[] = []; let gemerkt = 0, bytes = 0;
  for (const d of dateien) {
    const blob = d.bytes instanceof Blob ? d.bytes : new Blob([d.bytes as BlobPart]);
    if (blob.size > platz) { zuGross.push(d.pfad); continue; }
    const ok = await mit<IDBValidKey | null>("readwrite", (s) => s.put({ blob, groesse: blob.size, zeit: Date.now() } satisfies Eintrag, d.pfad) as IDBRequest<IDBValidKey | null>, null);
    if (ok === null) { zuGross.push(d.pfad); continue; }
    platz -= blob.size; gemerkt++; bytes += blob.size;
  }
  return { gemerkt, zuGross, bytes };
}
/** Für viele Dateien hintereinander (Einlesen): der freie Platz wird einmal gemessen und mitgezählt. */
export async function kopienSchreiber(): Promise<{ zuGross: string[]; merken: (pfad: string, bytes: Uint8Array | Blob) => Promise<boolean> }> {
  const stand = await kopienStand(); let platz = await frei(stand.bytes); const zuGross: string[] = [];
  return { zuGross, merken: async (pfad, bytes) => {
    const blob = bytes instanceof Blob ? bytes : new Blob([bytes as BlobPart]);
    if (blob.size > platz) { zuGross.push(pfad); return false; }
    const ok = await mit<IDBValidKey | null>("readwrite", (s) => s.put({ blob, groesse: blob.size, zeit: Date.now() } satisfies Eintrag, pfad) as IDBRequest<IDBValidKey | null>, null);
    if (ok === null) { zuGross.push(pfad); return false; }
    platz -= blob.size; return true;
  } };
}
/** Pfade, deren Kopie nicht aufgeräumt werden darf, obwohl sie (noch) in keiner Liste stehen: Stapel, die im Hintergrund vorbereitet werden. */
export const kopienSchutz = new Set<string>();
export async function kopieHolen(pfad: string): Promise<Blob | null> {
  const e = await mit<Eintrag | undefined>("readonly", (s) => s.get(pfad) as IDBRequest<Eintrag | undefined>, undefined);
  return e?.blob || null;
}
export async function kopienPfade(): Promise<string[]> {
  return (await mit<IDBValidKey[]>("readonly", (s) => s.getAllKeys(), [])).map(String);
}
export async function kopienVergessen(pfade: string[]): Promise<void> {
  if (!pfade.length) return;
  const d = await db(); if (!d) return;
  try { await new Promise<void>((ok) => { const t = d.transaction(FACH, "readwrite"); for (const p of pfade) t.objectStore(FACH).delete(p); t.oncomplete = () => ok(); t.onerror = () => ok(); t.onabort = () => ok(); }); } finally { d.close(); }
}
export async function kopienLeeren(): Promise<void> { await mit<undefined>("readwrite", (s) => s.clear() as IDBRequest<undefined>, undefined); }
/** „1,4 MB“ – für die Anzeige der Belegung. */
export const mb = (n: number) => `${(n / 1048576).toLocaleString("de-DE", { maximumFractionDigits: n < 10485760 ? 1 : 0 })} MB`;
