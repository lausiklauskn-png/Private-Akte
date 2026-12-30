// Ordner je Firma, Bank oder Kennzeichen, die von selbst entstehen (0.9.82, Klaus 30.12.2026: Person › Gruppe › Firma, daneben seine „Eigenen Mappen“).
// Die Rechnung ist unverändert die der Familienakte (`lib/mappen.ts`): nichts davon wird gespeichert, es ergibt sich aus Bereich, Absender und Kennzeichen; nur eine andere Wahl des Menschen steht als
// „Mappe: …“ in der Notiz. ⛔ In der Oberfläche der Privaten Akte heißt nur das Selbstangelegte „Mappe“, damit nichts zu verwechseln ist (Klaus: „Aber es kommt nicht zu Verwechslungen, ne?“).
import { MAPPEN_GRUPPEN, OHNE_ABSENDER, OHNE_FAHRZEUG, OHNE_GRUPPE, bereichFuerGruppe, mappenFelder, mappenRechnen, weitereDesAbsenders, type MappenStand, type MappenUnterlage, type MappenZiel } from "../klone/familienakte/lib/mappen.ts";
import { notizFeldSetzen } from "./ordnen.ts";

export type FirmaDok = { id: string; category: string; titel?: string | null; documentDate?: string | null; notes?: string | null; textAuszug?: string | null; addedAt?: string | null };
/** Der Absender zählt, wie die Akte ihn zeigt (Verknüpfung vor Notiz). */
const alsUnterlage = (d: FirmaDok, area: string, absender: string, art = ""): MappenUnterlage => { const n = absender ? notizFeldSetzen(d.notes, "Absender", absender) : d.notes || null; return ({ id: d.id, area, title: d.titel || "", date: d.documentDate || null, source: { notes: art ? notizFeldSetzen(n, "Dokumentart", art) : n, textAuszug: d.textAuszug || null, addedAt: d.addedAt || null } }); };
const fest = new Set(MAPPEN_GRUPPEN.flatMap((g) => g.bereiche));

export const firmen = {
  OHNE_GRUPPE, ohneName: (n: string) => n === OHNE_ABSENDER || n === OHNE_FAHRZEUG,
  /** Einmal je Stand der Akte. `bereich`/`absender` kommen aus der Oberfläche, damit Baum, Liste und Steckbrief dasselbe sagen. */
  rechnen(liste: FirmaDok[], bereich: (d: FirmaDok) => string, absender: (d: FirmaDok) => string, art: (d: FirmaDok) => string): MappenStand {
    const l = liste.map((d) => alsUnterlage(d, bereich(d), absender(d), art(d)));
    return mappenRechnen(l, { eigene: [...new Set(l.map((x) => x.area))].filter((b) => b && !fest.has(b) && b !== "Sonstiges") });
  },
  /** Nach einer Korrektur an EINER Unterlage: die anderen desselben Absenders, die noch woanders liegen und nicht von Hand dorthin gelegt wurden. */
  weitere: (stand: MappenStand, id: string, ziel: string) => weitereDesAbsenders(stand, id, ziel),
};
/** Was sich an einer Unterlage ändert, wenn sie zu dieser Firma bzw. unter diese Gruppe gelegt wird. Datum, Betrag, Person und eigene Mappen nie. */
export function firmaFelder(d: { id: string; category: string; notes: string | null }, absender: string, z: { firma?: MappenZiel; gruppe?: string; marke?: string }): { bereich?: string; absender?: string; marke?: string } {
  const aus: { bereich?: string; absender?: string; marke?: string } = {};
  if (z.gruppe) { const b = bereichFuerGruppe(z.gruppe, d.category); if (b && b !== d.category) aus.bereich = b; }
  if (z.firma) for (const f of mappenFelder(alsUnterlage(d, d.category, absender), z.firma)) aus[f.feld === "mappe" ? "marke" : f.feld] = f.wert;
  if (z.marke) aus.marke = z.marke;
  return aus;
}
