/**
 * Notstand des Arbeitsordners (0.4.52, HS5 22.12.2026; Verhalten wie `vault-notstand.js` in Workflow PDF Pro @ bfded5a, für die Liste des Organizers neu gebaut).
 * Mit Arbeitsordner wird die Liste erst nach kurzer Ruhe auf die Karte geschrieben. Endet die App vorher (beendet, abgestürzt, Karte gezogen), war das
 * Letzte weg. Darum liegt jede Änderung sofort zusätzlich hier im App-Speicher – je Datei ein Eintrag, nur was sich vom Arbeitsordner unterscheidet. Sie
 * verschwindet, sobald sie dort bestätigt steht, und wird beim nächsten Öffnen DESSELBEN Arbeitsordners eingespielt – auf den Stand, auf dem sie beruht.
 * Hat inzwischen ein anderes Gerät dorthin geschrieben, wird dort nichts überschrieben: nur neue Dateien kommen dazu.
 */
import type { Datei } from "../lib/typen.ts";
import { dazuLegen } from "./dazu.ts";

const DB = "DateiOrganizerNotstand1", STORE = "kv";
export type NotstandKopf = { /** Zeit der Stände, auf denen die Einträge beruhen; "*" = jeder */ basis: string[]; entfernt: string[]; stufe: number; ordnerName: string; quelle: string; verlauf: unknown[]; regeln: unknown[]; langeTexte?: Record<string, string> };
type Bild = Omit<NotstandKopf, "basis" | "entfernt"> & { dateien: Datei[]; zeit: string };

let verbindung: Promise<IDBDatabase> | null = null;
function oeffnen(): Promise<IDBDatabase> {
  return verbindung ??= new Promise<IDBDatabase>((ok, nein) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => { r.result.onclose = () => { verbindung = null; }; ok(r.result); }; r.onerror = () => nein(r.error);
  }).catch((e) => { verbindung = null; throw e; });
}
async function tx(tun: (s: IDBObjectStore) => void): Promise<void> {
  const db = await oeffnen();
  await new Promise<void>((ok, nein) => { const t = db.transaction(STORE, "readwrite"); tun(t.objectStore(STORE)); t.oncomplete = () => ok(); t.onerror = t.onabort = () => nein(t.error); });
}

/** Was vom Arbeitsordner sicher bekannt ist, und der Unterschied dazu im App-Speicher. */
export class Notstand {
  /** Dateien, die in jedem möglichen Stand auf der Karte gleich und im selben Teil stehen. */
  private sicher = new Map<string, { d: Datei; teil: number }>();
  /** Pfade, die auf der Karte stehen können (auch aus einem halb geschriebenen Stand). */
  private bekannt = new Set<string>();
  private basis: string[] = ["*"];
  private gemerkt = new Map<string, Datei>();
  private kette: Promise<unknown> = Promise.resolve();
  private wartend: Bild | null = null;
  private zuletzt: Bild | null = null;
  private readonly ordner: string; private readonly teil: number;
  constructor(ordner: string, teil: number) { this.ordner = ordner; this.teil = teil; }
  private schluessel = (pfad?: string) => (pfad === undefined ? `${this.ordner}|kopf` : `${this.ordner}|d|${pfad}`);

  /** Der Stand auf der Karte, wie er gelesen wurde (null = noch keiner). */
  gelesen(st: { zeit: string; dateien: Datei[] } | null) {
    this.basis = [st?.zeit ?? ""]; this.sicher = this.lage(st?.dateien || []); this.bekannt = new Set(this.sicher.keys());
  }
  private lage(l: Datei[]) { return new Map(l.map((d, i) => [d.pfad, { d, teil: Math.floor(i / this.teil) }])); }

  /** Änderung sofort merken. false = ging nicht (kein App-Speicher) – dann gleich auf die Karte schreiben. */
  merken(b: Bild): Promise<boolean> {
    this.zuletzt = b; this.wartend = b;
    const lauf = this.kette.then(async () => { const x = this.wartend; this.wartend = null; if (x) await this.ablegen(x); });
    this.kette = lauf.catch(() => {});
    return lauf.then(() => true, () => false);
  }
  private async ablegen(b: Bild) {
    const da = this.lage(b.dateien), offen = new Map<string, Datei>();
    for (const [p, x] of da) { const s = this.sicher.get(p); if (!s || s.d !== x.d) offen.set(p, x.d); }
    const entfernt = [...this.bekannt].filter((p) => !da.has(p)), { dateien: _d, zeit: _z, ...rest } = b; void _d; void _z;
    const kopf: NotstandKopf = { ...rest, basis: this.basis, entfernt };
    await tx((s) => {
      s.put(kopf, this.schluessel());
      for (const p of this.gemerkt.keys()) if (!offen.has(p)) s.delete(this.schluessel(p));
      for (const [p, d] of offen) if (this.gemerkt.get(p) !== d) s.put(d, this.schluessel(p));
    });
    this.gemerkt = offen;
  }
  /** Vor dem Schreiben auf die Karte: ab jetzt kann dort der alte, der neue oder ein halber Stand liegen. */
  async beginnt(b: Bild) {
    const neu = this.lage(b.dateien);
    // auch ein Wechsel des Teils zählt (davor kam etwas dazu oder ging weg): bei einem halb geschriebenen Stand fehlt die Datei sonst vielleicht in beiden
    for (const [p, s] of this.sicher) { const n = neu.get(p); if (!n || n.d !== s.d || n.teil !== s.teil) this.sicher.delete(p); }
    for (const p of neu.keys()) this.bekannt.add(p);
    this.basis = [...this.basis, b.zeit];
    await this.merken(this.zuletzt || b);
  }
  /** Bestätigt auf der Karte: nur was seitdem dazukam, bleibt gemerkt. */
  async fertig(b: Bild) {
    this.gelesen(b);
    const z = this.zuletzt;
    if (z && !(z.dateien === b.dateien && z.verlauf === b.verlauf && z.regeln === b.regeln && z.stufe === b.stufe && z.ordnerName === b.ordnerName)) { await this.merken(z); return; }
    this.zuletzt = null;
    const lauf = this.kette.then(async () => { if (this.zuletzt) return; await this.weg(); });
    this.kette = lauf.catch(() => {}); await this.kette;
  }
  private async weg() { await tx((s) => { s.delete(this.schluessel()); s.delete(IDBKeyRange.bound(this.schluessel(""), this.schluessel("\uffff"))); }); this.gemerkt = new Map(); }

  async lesen(): Promise<{ kopf: NotstandKopf; dateien: Datei[] } | null> {
    try {
      const db = await oeffnen();
      return await new Promise((ok, nein) => {
        const t = db.transaction(STORE, "readonly"), s = t.objectStore(STORE), k = s.get(this.schluessel()), d = s.getAll(IDBKeyRange.bound(this.schluessel(""), this.schluessel("\uffff")));
        t.oncomplete = () => ok(k.result ? { kopf: k.result as NotstandKopf, dateien: d.result as Datei[] } : null); t.onerror = t.onabort = () => nein(t.error);
      });
    } catch { return null; }
  }
}

type Stand = { zeit: string; stufe: number; ordnerName: string; quelle: string; verlauf: unknown[]; regeln: unknown[]; langeTexte?: Record<string, string>; dateien: Datei[] };
export type Eingespielt = { n: number; /** anderes Gerät hat inzwischen geschrieben: Änderungen, die nicht übernommen wurden */ nicht: number };
/** Rein: Gemerktes auf den Stand der Karte legen. */
export function notstandEinspielen<S extends Stand>(st: S | null, n: { kopf: NotstandKopf; dateien: Datei[] } | null): { st: (S | Stand) | null; eingespielt: Eingespielt | null } {
  if (!n) return { st, eingespielt: null };
  const { basis, entfernt, ...kopf } = n.kopf;
  if (!basis.includes("*") && !basis.includes(st?.zeit ?? "") && st) {
    const dazu = dazuLegen(st.dateien, n.dateien.filter((d) => !st.dateien.some((x) => x.pfad === d.pfad)));
    const lang = { ...(st.langeTexte || {}) }; for (const d of dazu.neu) { const l = kopf.langeTexte?.[d.pfad]; if (l) lang[d.pfad] ??= l; }
    const nicht = n.dateien.length - dazu.neu.length;
    return { st: { ...st, dateien: [...st.dateien, ...dazu.neu], langeTexte: lang }, eingespielt: { n: dazu.neu.length, nicht } };
  }
  const liste = new Map((st?.dateien || []).map((d) => [d.pfad, d])); // halb geschriebener Stand: derselbe Pfad kann in zwei Teilen stehen
  for (const p of entfernt) liste.delete(p);
  for (const d of n.dateien) liste.set(d.pfad, d);
  return { st: { ...(st || { zeit: "" }), ...kopf, dateien: [...liste.values()] } as Stand, eingespielt: { n: n.dateien.length + entfernt.length, nicht: 0 } };
}
