/** 0.4.48 (HS5/Klaus 20.12.2026): „Neu auswerten (n)“ – markierte Briefe mit den heutigen Regeln auf dem gespeicherten Text neu auswerten (keine neue
 *  Texterkennung). Vorschau je Datei und Feld alt → neu mit Haken: ab Werk an, außer bei Feldern „von dir“ (abwählbar/wählbar). Übernehmen setzt nur die
 *  angehakten Felder; unveränderte Felder bleiben bestätigt, geänderte stehen wieder zum Prüfen. Danach „Rückgängig“. */
import { useMemo, useState } from "react";
import { ohneEndung } from "./namens-vorschlag.ts";
import type { AppZustand } from "./app.tsx";
import { NEU_FELD_NAME, neuAuswertenVorschau, type NeuFeld, type NeuUnterschied } from "../lib/neu-auswerten.ts";

const ZEIGEN = 30;

export function NeuAuswerten({ z, pfade, fertig }: { z: AppZustand; pfade: string[]; fertig: () => void }) {
  const vorschau = useMemo(() => {
    const set = new Set(pfade);
    return z.dateien.filter((d) => set.has(d.pfad)).map((d) => ({ d, u: neuAuswertenVorschau(d, z.regeln) }));
    // nur beim Öffnen rechnen – die Vorschau bleibt, während du Haken setzt
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pfade]);
  const mit = vorschau.filter((x) => x.u.length), ohneText = vorschau.filter((x) => !(x.d.volltext || x.d.kopfText)).length;
  const [wahl, setWahl] = useState<Record<string, Set<NeuFeld>>>(() => Object.fromEntries(mit.map((x) => [x.d.pfad, new Set(x.u.filter((u) => u.vorgabe).map((u) => u.feld))])));
  const [alle, setAlle] = useState(false);
  const zahl = Object.values(wahl).reduce((n, s) => n + s.size, 0);
  const umschalten = (pfad: string, f: NeuFeld, an: boolean) => setWahl((w) => { const s = new Set(w[pfad] || []); if (an) s.add(f); else s.delete(f); return { ...w, [pfad]: s }; });
  const uebernehmen = () => { z.neuAuswerten(Object.fromEntries(Object.entries(wahl).map(([p, s]) => [p, [...s]]))); fertig(); };
  return <section className="card" data-neu-auswerten-karte>
    <p style={{ margin: 0 }}><strong>Neu auswerten: {vorschau.length} {vorschau.length === 1 ? "Datei" : "Dateien"}</strong>
      <span className="leise" data-neu-auswerten-zahlen> · {mit.length} mit Änderungen · {vorschau.length - mit.length - ohneText} unverändert{ohneText ? ` · ${ohneText} ohne Text` : ""}</span></p>
    <p className="leise" style={{ margin: "2px 0 6px" }}>Heutige Regeln auf den gespeicherten Text – keine neue Texterkennung. Felder „von dir“ sind nicht angehakt.</p>
    {mit.length > 0 && <div data-neu-auswerten-liste>
      {(alle ? mit : mit.slice(0, ZEIGEN)).map(({ d, u }) => <div key={d.pfad} className="neu-aus-datei" data-neu-aus-datei={d.pfad}>
        <div className="neu-aus-name" title={d.pfad}>{ohneEndung(d.name)}</div>
        {u.map((x: NeuUnterschied) => <label key={x.feld} className="neu-aus-zeile" data-neu-aus-feld={x.feld} data-von-dir={x.vonDir || undefined}>
          <input type="checkbox" checked={!!wahl[d.pfad]?.has(x.feld)} onChange={(e) => umschalten(d.pfad, x.feld, e.target.checked)} aria-label={`${NEU_FELD_NAME[x.feld]} übernehmen`}/>
          <span className="neu-aus-feld">{NEU_FELD_NAME[x.feld]}</span>
          <span className="neu-aus-alt">{x.alt || "leer"}{x.vonDir && <em className="leise"> (von dir)</em>}</span>
          <span aria-hidden="true">→</span>
          <strong className="neu-aus-neu">{x.neu || "leer"}</strong>{!x.neuSicher && <span className="leise"> · bitte prüfen</span>}
        </label>)}
      </div>)}
      {mit.length > ZEIGEN && <button type="button" className="text-link" onClick={() => setAlle(!alle)} data-neu-aus-alle>{alle ? "Weniger zeigen ▴" : `Alle ${mit.length} zeigen ▾`}</button>}
    </div>}
    <div className="button-row" style={{ marginTop: 6 }}>
      <button type="button" className="button primary" disabled={!zahl} onClick={uebernehmen} data-neu-auswerten-uebernehmen>Übernehmen ({zahl})</button>
      <button type="button" className="button" onClick={fertig} data-neu-auswerten-abbrechen>Abbrechen</button>
    </div>
  </section>;
}

export function NeuAuswertenErgebnis({ z }: { z: AppZustand }) {
  const s = z.neuAusStand; if (!s) return null;
  return <p className="meldung" role="status" data-neu-auswerten-erledigt>✓ {s.felder} {s.felder === 1 ? "Feld" : "Felder"} in {s.n} {s.n === 1 ? "Datei" : "Dateien"} neu ausgewertet – Geändertes steht wieder zum Prüfen.{" "}
    <button type="button" className="text-link" onClick={z.neuAuswertenZurueck} data-neu-auswerten-rueckgaengig>Rückgängig</button>{" "}
    <button type="button" className="text-link" onClick={z.neuAusWeg}>Schließen</button></p>;
}
