import type { Datei, Korrektur, Lernregel } from "../lib/typen.ts";
import { LaufSchreiber, laufAusTeilen, laufTeilNamen, type Lauf, type LaufAblage } from "./lauf.ts";

/**
 * Was sich die App merkt – nur in diesem Browser (IndexedDB), nie auf einem Server:
 * die gesiebten Dateien (ohne die Originale), Korrekturen, gelernte Regeln, den gewählten Ordner (am PC).
 */
export type Gespeichert = { fassung: 1; ordnerName: string; quelle: string; stufe: number; dateien: Datei[]; verlauf: Korrektur[]; regeln: Lernregel[]; zeit: string };
const DB = "DateiOrganizer1", STORE = "kv";

// Eine Verbindung für die ganze Sitzung (vorher je Schreibvorgang eine neue, die nie geschlossen wurde – bei 1.000 Blöcken 1.000 offene).
let verbindung: Promise<IDBDatabase> | null = null;
function oeffnen(): Promise<IDBDatabase> {
  if (!verbindung) verbindung = oeffnenNeu().catch((e) => { verbindung = null; throw e; });
  return verbindung;
}
function oeffnenNeu(): Promise<IDBDatabase> {
  return new Promise((ok, nein) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error);
  });
}
async function mit<T>(modus: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await oeffnen();
  return new Promise((ok, nein) => { const t = db.transaction(STORE, modus); const r = f(t.objectStore(STORE)); r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); });
}
export async function laden(): Promise<Gespeichert | null> { try { return (await mit("readonly", (s) => s.get("zustand"))) as Gespeichert || null; } catch { return null; } }
/** false = nicht gespeichert (Speicher voll oder gesperrt) – die App sagt es dann, statt still zu verlieren (0.4.52). */
export async function speichern(z: Gespeichert): Promise<boolean> { try { await mit("readwrite", (s) => s.put(z, "zustand")); return true; } catch { return false; } }
export async function loeschen() { try { await mit("readwrite", (s) => s.delete("zustand")); await mit("readwrite", (s) => s.delete("ordner")); await mit("readwrite", (s) => s.delete(IDBKeyRange.bound(ordnerNamen, ordnerNamen + "\uffff"))); } catch { /* egal */ } await laufLoeschen(); }
// 0.4.50: in der Liste können Dateien aus mehreren Ordnern stehen – je Ordnername ein Handle („ordner:<Name>“), „ordner“ bleibt der zuletzt gewählte.
const ordnerNamen = "ordner:";
export async function ordnerMerken(h: unknown) { try { await mit("readwrite", (s) => s.put(h, "ordner")); const n = (h as { name?: unknown })?.name; if (typeof n === "string" && n) await mit("readwrite", (s) => s.put(h, ordnerNamen + n)); } catch { /* manche Browser speichern Ordner nicht */ } }
export async function ordnerHolen(name?: string): Promise<unknown> { try { return (name ? await mit("readonly", (s) => s.get(ordnerNamen + name)) : null) || await mit("readonly", (s) => s.get("ordner")); } catch { return null; } }
// Angefangenes Einlesen (große Mengen in Blöcken, src/lauf.ts): nach jedem Block gemerkt, nach dem Ende gelöscht.
// Seit Block 1 (14.11.2026) in Teilen: je Block nur der neue Teil (src/lauf.ts, LaufSchreiber); alter Stand unter „lauf“ wird weiter gelesen.
const idbAblage: LaufAblage = { schreiben: async (n, w) => { await mit("readwrite", (s) => s.put(w, n)); }, lesen: (n) => mit("readonly", (s) => s.get(n)) };
let schreiber: LaufSchreiber | null = null;
/** Vor jedem neuen Einlesen aufrufen: der nächste gemerkte Stand wird dann einmal ganz geschrieben, danach nur noch der neue Teil. */
export function laufNeuBeginnen() { schreiber = null; }
export async function laufLaden(): Promise<Lauf | null> { try { return await laufAusTeilen(idbAblage); } catch { return null; } }
export async function laufSpeichern(l: Lauf) { try { schreiber ??= new LaufSchreiber(idbAblage); await schreiber.merken(l); } catch { /* ohne Speicher: Weitermachen nur in dieser Sitzung nicht möglich */ } }
export async function laufLoeschen() { try { const kopf = await mit("readonly", (s) => s.get("lauf")) as { teile?: number; erledigtTeile?: number } | undefined; for (const n of laufTeilNamen(kopf)) await mit("readwrite", (s) => s.delete(n)); await mit("readwrite", (s) => s.delete("lauf")); } catch { /* egal */ } schreiber = null; }
/** Beliebiger Wert unter eigenem Schlüssel (Backup 0.4.36: der Ordner des Auto-Backups im Browser, ein Handle – geht nicht in localStorage). */
export async function wertMerken(schluessel: string, wert: unknown) { try { if (wert === undefined) await mit("readwrite", (s) => s.delete(schluessel)); else await mit("readwrite", (s) => s.put(wert, schluessel)); } catch { /* ohne Speicher: nur diese Sitzung */ } }
export async function wertHolen<T>(schluessel: string): Promise<T | null> { try { return (await mit("readonly", (s) => s.get(schluessel))) as T ?? null; } catch { return null; } }
