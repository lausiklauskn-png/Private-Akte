/** 0.4.57 (HS5/Klaus 23.12.2026): „Auch bei n weiteren übernehmen?“ – nach einer Korrektur von Hand (Person, Absender, Bereich, Art) für Dokumente mit derselben
 *  Personalnummer, demselben Konto … bzw. Gehaltsabrechnungen desselben Arbeitgebers, die schon einen anderen Wert tragen. Alt → neu mit Haken, danach „Rückgängig“. */
import { useEffect, useState } from "react";
import type { AppZustand } from "./app.tsx";
import { listenName, ohneEndung } from "./namens-vorschlag.ts";

const FELD = { absender: "Absender", betrifft: "Person", kategorie: "Bereich", schriftstueck: "Art" } as const;
const ZEIGEN = 8;

export function VorbildAngebotKarte({ z }: { z: AppZustand }) {
  const a = z.vorbildAngebot;
  const [aus, setAus] = useState<Set<string>>(new Set()), [alle, setAlle] = useState(false);
  useEffect(() => { setAus(new Set(a?.liste.filter((x) => x.aus).map((x) => x.pfad))); setAlle(false); }, [a]);
  if (!a) return null;
  const nach = new Map(z.dateien.map((d) => [d.pfad, d])), liste = a.liste.filter((x) => nach.has(x.pfad)); if (!liste.length) return null;
  const an = liste.filter((x) => !aus.has(x.pfad)), gruende = [...new Set(liste.map((x) => x.grund))];
  const setze = (pfad: string) => setAus((s) => { const n = new Set(s); if (n.has(pfad)) n.delete(pfad); else n.add(pfad); return n; });
  return <section className="card" role="status" data-vorbild-angebot>
    <p style={{ margin: 0 }}><strong>{FELD[a.feld]} „{a.wert}“ auch bei {liste.length === 1 ? "1 weiteren Datei" : `${liste.length} weiteren`} übernehmen?</strong> <span className="leise">{gruende.slice(0, 2).join(" · ")}{gruende.length > 2 ? " …" : ""}</span></p>
    <ul style={{ margin: "6px 0", padding: 0, listStyle: "none" }}>
      {(alle ? liste : liste.slice(0, ZEIGEN)).map((x) => <li key={x.pfad}><label className="vorbild-zeile"><input type="checkbox" checked={!aus.has(x.pfad)} onChange={() => setze(x.pfad)} data-vorbild-wahl={x.pfad}/>
        <span className="vorbild-name">{ohneEndung(listenName(nach.get(x.pfad)!))}</span><span className="leise">{x.alt || "leer"} → <b>{a.wert}</b></span></label></li>)}
    </ul>
    {liste.length > ZEIGEN && <button type="button" className="text-link" onClick={() => setAlle(!alle)}>{alle ? "Weniger zeigen" : `Alle ${liste.length} zeigen`}</button>}
    <div className="button-row">
      <button type="button" className="button klein primary" disabled={!an.length} onClick={() => { z.sammelAendern(an.map((x) => x.pfad), a.feld, a.wert, { hakenBleibt: true }); z.vorbildAngebotWeg(); }} data-vorbild-ja>Bei {an.length} übernehmen</button>
      <button type="button" className="button klein" onClick={z.vorbildAngebotWeg} data-vorbild-nein>Nein</button>
    </div>
  </section>;
}
