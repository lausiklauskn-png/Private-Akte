// Termine und Fristen in der Hülle (0.9.69, Gerätetest 24.12.2026: „Frist · überfällig · 17.12.2026“ an lauter vergangenen Kalenderterminen).
// Ein TERMIN aus dem Kalender ist nach seinem letzten Tag vorbei; überfällig werden nur Fristen und Aufgaben. Was geholt ist und wann es vorbei ist,
// sagt der Kern (lib/kalender.ts); das gilt auch für schon vorhandene. Reine Rechnung; gelöscht oder umgeschrieben wird hier nichts.
import type { FamilyRecordUnion, FamilyRelation } from "../klone/familienakte/lib/family-data-model.ts";
import { geholterTermin, istTermin, letzterTag, terminVorbei } from "../klone/familienakte/lib/kalender.ts";
import { recordSchluessel } from "../klone/familienakte/lib/kalender-doppelte.ts";

export const FERTIG = ["erledigt", "zurückgestellt", "archiviert"], TAG = /^\d{4}-\d{2}-\d{2}/;
const z = (n: number) => String(n).padStart(2, "0"), alt = () => !!(globalThis as { __termineAlt?: boolean }).__termineAlt;
export const heuteTag = (d = new Date()) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
/** Aus einem verbundenen Kalender geholt (`geholterTermin` des Kerns, seit FA 2.28.143); eine eigene Frist, die dort nur wiedererkannt wurde, bleibt eine Frist. */
export const ausKalender = (r: FamilyRecordUnion) => !alt() && geholterTermin(r);
export const terminTage = (r: FamilyRecordUnion) => ({ von: String((r.data as { dueAt?: string }).dueAt || "").slice(0, 10), bis: letzterTag(r) });
export const vorbei = (r: FamilyRecordUnion, heute = heuteTag()) => !alt() && terminVorbei(r, heute);
export const offenerTermin = (r: FamilyRecordUnion) => istTermin(r) && !FERTIG.includes(r.status) && TAG.test(String((r.data as { dueAt?: string }).dueAt || ""));
/** Derselbe Termin aus zwei Kalendern (Titel, Tag, Uhrzeit) steht einmal da; der Kern hakt beide zusammen ab. */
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
