/**
 * Einstellungen als EINE Liste (0.4.54, HS5 22.12.2026 – Bedienung aus Workflow PDF Pro @ bfded5a `native-einstellungen.js`, Aussehen des Organizers):
 * je Abschnitt eine Zeile (36 px) mit Symbol, Name und kurzem Zustand rechts – rot „…?“ = offen, grün ✓ = erledigt, grau = Wahl/Angabe. Ein Tipp klappt
 * auf, es ist immer nur einer offen (gemerkt). Zugeklappte Abschnitte bleiben aufgebaut: halb Getipptes (z. B. ein Passwort) geht nicht verloren.
 */
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

const KEY = "do-einst-offen-v1";
let offen: string | null = null; // null = noch nie gewählt, "" = alle zu
const hoerer = new Set<() => void>();
const lesen = () => { if (offen === null) { try { offen = localStorage.getItem(KEY); } catch { /* nur diese Sitzung */ } } return offen; };
export function einstOeffnen(id: string) { offen = id; try { localStorage.setItem(KEY, id); } catch { /* nur diese Sitzung */ } hoerer.forEach((h) => h()); }
/** Abschnitt öffnen, in dem ein Element liegt (Sprung aus „Erste Schritte“). */
export function einstOeffnenUm(el: Element | null) { const id = el?.closest<HTMLElement>("[data-einst-zeile]")?.dataset.einstZeile; if (id) einstOeffnen(id); }

export type EinstStand = { text: string; art?: "offen" | "gut" };
export type Abschnitt = { id: string; titel: string; symbol: ReactNode; stand?: () => EinstStand | null; inhalt: ReactNode };
export function EinstListe({ abschnitte, vorgabe }: { abschnitte: Abschnitt[]; vorgabe: string }) {
  const wahl = useSyncExternalStore((f) => { hoerer.add(f); return () => { hoerer.delete(f); }; }, lesen), auf = wahl ?? vorgabe;
  // Zustände rechts nachziehen, wenn im Abschnitt etwas gewählt wurde (die Karten halten ihre Wahl selbst)
  const [, setTakt] = useState(0);
  useEffect(() => { const t = setInterval(() => setTakt((n) => n + 1), 1500); return () => clearInterval(t); }, []);
  const neu = () => setTimeout(() => setTakt((n) => n + 1), 30);
  return <section className="einst-liste" data-einst-liste onClick={neu} onChange={neu}>{abschnitte.map((a) => { const s = a.stand?.(), an = auf === a.id;
    return <div key={a.id} className="einst-abschnitt" data-einst-zeile={a.id}>
      <button type="button" className="einst-zeile" aria-expanded={an} aria-controls={`einst-${a.id}`} onClick={() => einstOeffnen(an ? "" : a.id)} data-einst-knopf={a.id}>
        {a.symbol}<strong>{a.titel}</strong>{s && <span className={`einst-stand ${s.art || ""}`} title={s.text} data-einst-stand={s.art || "wahl"}>{s.text}</span>}{an ? <ChevronDown size={16}/> : <ChevronRight size={16}/>}</button>
      <div id={`einst-${a.id}`} className="einst-inhalt" hidden={!an}>{a.inhalt}</div>
    </div>; })}</section>;
}
