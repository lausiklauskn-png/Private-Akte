// Was schon in einer Akte liegt (0.4.62, HS-WPP 25.12.2026): je Scan (Name und Größe) die Seiten der Briefe, die ein Ziel abgelegt hat. Damit holt „Scan noch
// einmal trennen“ einen schon abgelegten Brief nicht noch einmal. Gemerkt wird nur, was wirklich als neu abgelegt gemeldet oder von dir bestätigt wurde –
// „lag schon da“ allein ist kein Beweis (Familienakte 2.28.132 bis 2.28.143 verwechselte ähnliche Formularbriefe). Nur auf dem Gerät. Ohne Oberfläche.
import type { Datei } from "../lib/typen.ts";

const MERKER = "do-abgelegt-v1";
type Karte = Record<string, string[]>;
const lesen = (): Karte => { try { const x = JSON.parse(localStorage.getItem(MERKER) || "{}"); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } catch { return {}; } };
const scan = (datei: string, groesse?: number) => `${datei}|${groesse || ""}`;
/** Scan und Seiten einer Datei; ein nicht getrennter Scan zählt als „ganz“. null = weder getrennter Brief noch PDF. */
export function abgelegtKennung(d: Pick<Datei, "pfad" | "groesse" | "herkunft" | "art">): { scan: string; teil: string } | null {
  if (d.herkunft?.seiten.length) return { scan: scan(d.herkunft.datei, d.herkunft.groesse), teil: d.herkunft.seiten.join(",") };
  return d.art === "pdf" && !d.pfad.includes(" › ") && !/ – Brief \d+ von \d+/.test(d.pfad) ? { scan: scan(d.pfad.split("/").pop()!, d.groesse), teil: "ganz" } : null;
}
export function abgelegtMerken(dateien: Datei[]) {
  const k = lesen(); let neu = false;
  for (const d of dateien) { const x = d.fassungVon ? null : abgelegtKennung(d); if (!x) continue; const l = (k[x.scan] ||= []); if (!l.includes(x.teil)) { l.push(x.teil); neu = true; } }
  if (neu) try { localStorage.setItem(MERKER, JSON.stringify(k)); } catch { /* voll: dann erkennt es die Akte */ }
}
/** Die abgelegten Teile eines Scans („1,2“, „3“ … oder „ganz“). */
export function abgelegteTeile(datei: string, groesse?: number): Set<string> {
  const k = lesen(); // die Größe ist nicht immer bekannt (Testordner) – ohne sie zählt der Name
  return new Set(Object.entries(k).flatMap(([s, l]) => (s === scan(datei, groesse) || s === scan(datei) || (!groesse && s.startsWith(`${datei}|`)) ? l : [])));
}
