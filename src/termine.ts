// Termine und Fristen in der Hülle (0.9.69, Gerätetest 24.12.2026: „Frist · überfällig · 17.12.2026“ an lauter vergangenen Kalenderterminen).
// Ein TERMIN aus dem Kalender ist nach seinem letzten Tag vorbei; überfällig werden nur Fristen und Aufgaben. Der Kern der Familienakte legt jeden geholten Termin als Frist an –
// erkannt wird er hier an seiner Herkunft, das gilt darum auch für schon vorhandene. Reine Rechnung; gelöscht oder umgeschrieben wird hier nichts.
import type { FamilyRecordUnion, FamilyRelation } from "../klone/familienakte/lib/family-data-model.ts";
import { istTermin, kalenderFelder } from "../klone/familienakte/lib/kalender.ts";
import { recordSchluessel } from "../klone/familienakte/lib/kalender-doppelte.ts";

export const FERTIG = ["erledigt", "zurückgestellt", "archiviert"], TAG = /^\d{4}-\d{2}-\d{2}/;
const z = (n: number) => String(n).padStart(2, "0"), alt = () => !!(globalThis as { __termineAlt?: boolean }).__termineAlt;
export const heuteTag = (d = new Date()) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
/** Aus einem verbundenen Kalender geholt. Eine Frist der Akte, die dort nur wiedererkannt wurde, bleibt eine Frist (ihre Quelle nennt den Kalender nicht). */
export const ausKalender = (r: FamilyRecordUnion) => !alt() && r.recordType === "deadline" && !!kalenderFelder(r).kalenderQuelle && /^Kalender: /.test(String(r.source || ""));
export const terminTage = (r: FamilyRecordUnion) => { const d = r.data as { dueAt?: string; bisTag?: string }, von = String(d.dueAt || "").slice(0, 10), bis = String(d.bisTag || "").slice(0, 10); return { von, bis: TAG.test(bis) && bis > von ? bis : von }; };
export const vorbei = (r: FamilyRecordUnion, heute = heuteTag()) => ausKalender(r) && TAG.test(terminTage(r).bis) && terminTage(r).bis < heute;
export const offenerTermin = (r: FamilyRecordUnion) => istTermin(r) && !FERTIG.includes(r.status) && TAG.test(String((r.data as { dueAt?: string }).dueAt || ""));
/** Derselbe Termin aus zwei Kalendern (Titel, Tag, Uhrzeit): die Kennungen, die zusammen abgehakt werden. */
export function gleicheTermine(records: FamilyRecordUnion[], id: string): string[] {
  const r = records.find((x) => x.id === id), s = r && !alt() && ausKalender(r) ? recordSchluessel(r) : null;
  return s ? [id, ...records.filter((x) => x.id !== id && offenerTermin(x) && ausKalender(x) && recordSchluessel(x) === s).map((x) => x.id)] : [id];
}
/** Je Termin nur einmal anzeigen. */
export function ohneDoppelte<T extends FamilyRecordUnion>(records: T[]): T[] {
  const da = new Set<string>(); return records.filter((r) => { const s = !alt() && ausKalender(r) ? recordSchluessel(r) : null; if (!s) return true; if (da.has(s)) return false; da.add(s); return true; });
}
/** Mindestens drei offene, überfällige Fristen mit demselben Tag, die an keiner Unterlage hängen und nicht aus einem Kalender kommen. */
export function gleicherTag(records: FamilyRecordUnion[], relations: FamilyRelation[], heute = heuteTag()): { tag: string; eintraege: Array<{ id: string; titel: string }> } | null {
  const brief = new Set(relations.flatMap((x) => x.fromType === "document" ? [x.toId] : x.toType === "document" ? [x.fromId] : [])), je = new Map<string, FamilyRecordUnion[]>();
  for (const r of records) { if (r.recordType !== "deadline" || !offenerTermin(r) || ausKalender(r) || brief.has(r.id)) continue; const t = terminTage(r).von; if (t < heute) je.set(t, [...(je.get(t) || []), r]); }
  const [tag, l] = [...je].sort((a, b) => b[1].length - a[1].length)[0] || []; return tag && l!.length >= 3 ? { tag, eintraege: l!.map((r) => ({ id: r.id, titel: String((r.data as { title?: string }).title || "Frist") })) } : null;
}
/* Haken vor dem Schreiben merken: endet die App mittendrin, trägt der nächste Start ihn nach (sonst war der Termin wieder offen). */
const MERKER = "pa_haken_v1"; type Haken = { ids: string[]; am: string };
const lesen = (): Haken[] => { try { const x = JSON.parse(localStorage.getItem(MERKER) || "[]"); return Array.isArray(x) ? x.filter((h) => h && Array.isArray(h.ids)) : []; } catch { return []; } };
const setzen = (l: Haken[]) => { try { if (l.length) localStorage.setItem(MERKER, JSON.stringify(l.slice(-200))); else localStorage.removeItem(MERKER); } catch { /* dann ohne Merker */ } };
export const hakenMerken = (ids: string[]) => { if (!alt()) setzen([...lesen(), { ids, am: new Date().toISOString() }]); };
export const hakenWeg = (ids: string[]) => setzen(lesen().filter((h) => !h.ids.some((i) => ids.includes(i))));
export const hakenOffen = () => lesen();
/** Beim Einspielen eines Backups (gleiche Kennung, hier und dort verschieden): erledigt gewinnt gegen offen – außer der Eintrag wurde hier danach von Hand wieder geöffnet. Sonst zählt die jüngere Änderung. */
export function erledigtWahl(hier: Record<string, unknown> | undefined, dort: Record<string, unknown> | undefined, vorschlag: "hier" | "dort", geoeffnet?: string): "hier" | "dort" {
  const f = (x?: Record<string, unknown>) => String(x?.status || "") === "erledigt"; if (alt() || f(hier) === f(dort)) return vorschlag;
  return f(hier) ? "hier" : geoeffnet && geoeffnet > String(dort?.updatedAt || "") ? "hier" : "dort";
}
