/** 0.4.54 (HS5 22.12.2026, Verhalten wie `stricheNotstand` in Workflow PDF Pro 1.0.32): angenommene, aber noch nicht gespeicherte Markierungen liegen sofort im App-Speicher
 *  und werden nach einem Abbruch beim nächsten Start in ihre Fassung nachgetragen. Der Baustein (src/wpp/pro-markieren.js) legt nur den Schritt ab, keinen Seitentext.
 *  Eine zweite, noch laufende Sitzung (zweites Fenster) behält ihre eigenen: sie hält eine Sperre (navigator.locks). */
const DB = "DateiOrganizerStriche1", STORE = "schritte", SPERRE = "do-striche-";
export type StrichEintrag = { nr: number; k: string; /** Dokument: Pfad des Originals */ von: string; /** gezeigte Fassung, falls es schon eine gab */ ziel: string | null; sitzung: string; op: unknown; wo: number[]; seiten: unknown; druck?: unknown };
const sitzung = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
let verbindung: Promise<IDBDatabase> | null = null;
const oeffnen = (): Promise<IDBDatabase> => verbindung ??= new Promise<IDBDatabase>((ok, nein) => {
  const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "nr", autoIncrement: true });
  r.onsuccess = () => { const db = r.result; db.onclose = () => { verbindung = null; }; db.onversionchange = () => { db.close(); verbindung = null; }; ok(db); }; r.onerror = () => { verbindung = null; nein(r.error); };
});
async function tx<T>(art: IDBTransactionMode, tun: (s: IDBObjectStore, aus: (w: T) => void) => void): Promise<T> {
  const db = await oeffnen(); return new Promise<T>((ok, nein) => { const t = db.transaction(STORE, art); let w: T; tun(t.objectStore(STORE), (x) => { w = x; }); t.oncomplete = () => ok(w); t.onerror = t.onabort = () => nein(t.error); });
}
if (typeof navigator !== "undefined" && navigator.locks) void navigator.locks.request(SPERRE + sitzung, () => new Promise(() => {})).catch(() => {});

/** Schritte früherer, nicht mehr laufender Sitzungen. */
export async function stricheOffen(): Promise<StrichEintrag[]> {
  const alle = await tx<StrichEintrag[]>("readonly", (s, aus) => { const r = s.getAll(); r.onsuccess = () => aus(r.result as StrichEintrag[]); });
  const laeuft = new Set(navigator.locks?.query ? ((await navigator.locks.query()).held || []).map((x) => x.name) : []);
  return alle.filter((e) => e.sitzung !== sitzung && !laeuft.has(SPERRE + e.sitzung));
}
/** Anschluss für `binden({ notstand })`. `wo`: zu welchem Dokument eine Kennung gehört; `lesen` gibt jedem Dokument die Kennung `kennungFuer`. */
export const stricheNotstand = (wozu: (k: string) => { von: string; ziel: string | null } | null, kennungFuer: (e: StrichEintrag) => string) => ({
  merken: (e: { k: string }) => { const d = wozu(e.k); if (!d) return Promise.resolve(null); return tx<number>("readwrite", (s, aus) => { const r = s.add({ ...e, von: d.von, ziel: d.ziel, sitzung }); r.onsuccess = () => aus(r.result as number); }); },
  druck: (nr: number, druck: unknown) => tx<void>("readwrite", (s) => { const r = s.get(nr); r.onsuccess = () => { if (r.result) s.put({ ...r.result, druck }); }; }),
  /** Notiz-Entwurf: derselbe Eintrag, neuer Text. Ist er schon weg (gespeichert), entsteht er nicht noch einmal. */
  ersetzen: (nr: number, neu: { op: unknown }) => tx<void>("readwrite", (s) => { const r = s.get(nr); r.onsuccess = () => { if (r.result) s.put({ ...r.result, op: neu.op }); }; }),
  weg: (nr: number[]) => tx<void>("readwrite", (s) => { for (const n of nr) s.delete(n); }),
  lesen: async () => (await stricheOffen()).map((e) => ({ ...e, k: kennungFuer(e) })),
});
