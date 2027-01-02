/** „Erkennung nachprüfen“ (0.9.92): schon Abgelegtes, das als Gehaltsabrechnung dasteht und keine ist (Bankbriefe zu einem Darlehen), und Abrechnungen, die den Eintritt oder den Geburtstag statt
 *  ihres Monats tragen. Regeln, Schreiben und Protokoll unverändert aus der Familienakte 2.28.169 (`lib/erkennung-nachpruefen.ts`, `erkennungUebernehmen`), hier nur der Anschluss.
 *  Nur Vorschläge; von Hand Gesetztes kommt nicht vor; keine Datei wird verschoben oder umbenannt. */
import { dokumentTitel } from "../klone/familienakte/lib/claude-akte.ts";
import { ERKENNUNG_WORT, erkennungPruefen, letzterLauf, type ErkennungVorschlag } from "../klone/familienakte/lib/erkennung-nachpruefen.ts";
import { browserVault, erkennungLetztenLaufZurueck, erkennungQuelle, erkennungUebernehmen, erkennungZurueck, readLocalVaultData, type ErkennungRueck } from "../klone/familienakte/app/local-vault.ts";

export type Vorschlag = ErkennungVorschlag & { titel: string };
export type Pruefung = { liste: Vorschlag[]; geprueft: number; /** steht als Abrechnung da, aber ohne lesbaren Text */ ohneText: number; /** das letzte Übernehmen, noch nicht zurückgenommen */ zuletzt: { am: string; n: number } | null };
/** Wer hat die Unterlage in die Mappe gelegt? „Private Akte“: ein Mensch, sie bleibt. Aus der Übergabe des Organizers: niemand von Hand (der Klon schreibt für beides „Bestätigte …“). */
const vonHand = (r: { source?: string | null; notes?: string | null } | undefined) => /^Private Akte/.test(r?.source || "") ? true : /^Bestätigte/.test(r?.source || "") && r?.notes === "Datei-Organizer" ? false : null;
type Hilfen = { sperre: <T>(f: () => Promise<T>) => Promise<T>; kurz: <T>(f: () => Promise<T>) => Promise<T>; bearbeitetMerken: (ids: string[]) => void };
export const erkennungBauen = ({ sperre, kurz, bearbeitetMerken }: Hilfen) => ({
  worte: { ...ERKENNUNG_WORT, vorgang: "Mappe" },
  /** nach je 40 ms Arbeit kommt die Seite dran; Sicheres zuerst */
  async pruefen(abbruch?: () => boolean): Promise<Pruefung> {
    const daten = await readLocalVaultData(await browserVault()), quelle = erkennungQuelle(daten), bezug = new Map(daten.relations.map((r) => [r.id, r])), l = letzterLauf(daten.auditLog), aus: Pruefung = { liste: [], geprueft: 0, ohneText: 0, zuletzt: l ? { am: l.am, n: l.eintraege.length } : null }; let seit = performance.now();
    for (const d of daten.documents) {
      if (d.aussortiert) continue; if (abbruch?.()) return { ...aus, liste: [] };
      if (performance.now() - seit > 40) { await new Promise((r) => setTimeout(r, 0)); seit = performance.now(); }
      const u = quelle(d), r = erkennungPruefen({ ...u, vorgaenge: u.vorgaenge?.map((v) => ({ ...v, hand: vonHand(bezug.get(v.ids[0])) ?? v.hand })) }); if (d.textAuszug) aus.geprueft++; if (r.ohneText) aus.ohneText++; if (r.vorschlag) aus.liste.push({ ...r.vorschlag, sicher: r.vorschlag.sicher && !r.vorschlag.organizer /* dort bestätigt: gezeigt, nie angehakt */, titel: dokumentTitel(d) });
    }
    aus.liste.sort((a, b) => Number(b.sicher) - Number(a.sicher) || a.sorte.localeCompare(b.sorte) || a.titel.localeCompare(b.titel, "de")); return aus;
  },
  async uebernehmen(wahl: Vorschlag[]): Promise<{ n: number; rueck: ErkennungRueck[] }> { const r = await sperre(async () => { const h = await browserVault(); return kurz(() => erkennungUebernehmen(h, wahl)); }); bearbeitetMerken(r.rueck.map((x) => x.id)); return r; },
  /** „Rückgängig“ für das letzte Übernehmen, auch nach einem Neustart (aus dem Protokoll) */
  async letztesZurueck(): Promise<{ n: number; offen: number }> { const r = await sperre(async () => { const h = await browserVault(); return kurz(() => erkennungLetztenLaufZurueck(h)); }); return { n: r.n, offen: r.geaendert }; },
  /** `offen`: daran blieb etwas, weil es inzwischen geändert wurde */
  async zurueck(rueck: ErkennungRueck[]): Promise<{ n: number; offen: number }> { const r = await sperre(async () => { const h = await browserVault(); return kurz(() => erkennungZurueck(h, rueck)); }); return { n: r.n, offen: r.geaendert }; },
});
