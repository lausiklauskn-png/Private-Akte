/** „Abrechnungsmonat prüfen“ (0.9.92): schon abgelegte Gehalts-, Lohn- und Rentenabrechnungen, die den Eintritt oder den Geburtstag statt ihres Monats tragen. Regeln, Schreiben und Protokoll
 *  unverändert aus der Familienakte 2.28.169 (`lib/lohn-datum-berichtigen.ts`, `dokumenteDatumBerichtigen`), hier nur der Anschluss. Nur Vorschläge; von Hand Gesetztes kommt nicht vor. */
import { dokumentTitel } from "../klone/familienakte/lib/claude-akte.ts";
import { datumVonHand, datumVorschlaege, type DatumVorschlag } from "../klone/familienakte/lib/lohn-datum-berichtigen.ts";
import { browserVault, dokumenteDatumBerichtigen, dokumenteDatumZurueck, readLocalVaultData, type DatumRueck } from "../klone/familienakte/app/local-vault.ts";

export type Monat = DatumVorschlag & { titel: string };
type Hilfen = { sperre: <T>(f: () => Promise<T>) => Promise<T>; kurz: <T>(f: () => Promise<T>) => Promise<T>; bearbeitetMerken: (ids: string[]) => void };
export const lohnmonatBauen = ({ sperre, kurz, bearbeitetMerken }: Hilfen) => ({
  /** nach je 40 ms Arbeit kommt die Seite dran; Sicheres zuerst */
  async pruefen(abbruch?: () => boolean): Promise<Monat[]> {
    const { documents, auditLog } = await readLocalVaultData(await browserVault()), datum = datumVonHand(auditLog), titel = new Set(auditLog.filter((e) => e.action === "Titel geändert").map((e) => e.recordId)), aus: Monat[] = []; let seit = performance.now();
    for (const d of documents) {
      if (d.aussortiert || !d.textAuszug) continue; if (abbruch?.()) return [];
      if (performance.now() - seit > 40) { await new Promise((r) => setTimeout(r, 0)); seit = performance.now(); }
      for (const v of datumVorschlaege([{ id: d.id, titel: d.titel, notes: d.notes, documentDate: d.documentDate, text: d.textAuszug, hand: { datum: datum.has(d.id), titel: titel.has(d.id) } }])) aus.push({ ...v, titel: dokumentTitel(d) });
    }
    return aus.sort((a, b) => Number(b.sicher) - Number(a.sicher) || a.neu.localeCompare(b.neu));
  },
  async uebernehmen(wahl: Monat[]): Promise<{ n: number; rueck: DatumRueck[] }> { const r = await sperre(async () => { const h = await browserVault(); return kurz(() => dokumenteDatumBerichtigen(h, wahl)); }); bearbeitetMerken(r.rueck.map((x) => x.id)); return r; },
  async zurueck(rueck: DatumRueck[]): Promise<{ n: number; offen: number }> { const n = await sperre(async () => { const h = await browserVault(); return kurz(() => dokumenteDatumZurueck(h, rueck)); }); return { n, offen: rueck.length - n }; },
});
