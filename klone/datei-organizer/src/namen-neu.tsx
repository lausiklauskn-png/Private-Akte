/** 0.4.59 (HS5/Klaus 23.12.2026): „Namen neu bilden“ – für die Auswahl oder alles unter „Fertig sortiert“: Vorschau alt → neu mit Haken, Übernehmen, Rückgängig.
 *  Rechnet auf dem Gerät aus den Feldern (lib/namen.ts), ohne KI. Namen von Hand sind nicht angehakt. Dieselbe Karte bietet nach einer Änderung an einer
 *  Datei mit eigenem Namen die Anpassung an (`angebot`). */
import { useMemo, useState } from "react";
import type { AppZustand } from "./app.tsx";
import { ungenau } from "../lib/ungenau.ts";
import { AlleHaken } from "./ui.tsx";
import { ohneEndung } from "./namens-vorschlag.ts";
import { namenVorschau } from "./namen-ziehen.ts";

const ZU = 8, SCHRITT = 200;
export function NamenNeu({ z, pfade, fertig, angebot }: { z: AppZustand; pfade: string[]; fertig: () => void; angebot?: boolean }) {
  const v = useMemo(() => namenVorschau(z.dateien, pfade, (d) => ungenau(d, "Art · Name").filter((x) => x !== "Name unklar")),
    // nur beim Öffnen rechnen – die Vorschau bleibt, während du Haken setzt
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pfade]);
  const [aus, setAus] = useState<Set<string>>(() => new Set(v.zeilen.filter((x) => x.vonHand && !angebot).map((x) => x.pfad)));
  const [max, setMax] = useState(ZU), an = v.zeilen.filter((x) => !aus.has(x.pfad)), hand = v.zeilen.filter((x) => x.vonHand).length, fehlt = v.zeilen.filter((x) => x.fehlt.length).length;
  const teile = [v.gleich ? `${v.gleich} ${v.gleich === 1 ? "passt" : "passen"} schon` : "", !angebot && hand ? `${hand} von dir benannt, ohne Haken` : "", fehlt ? `bei ${fehlt} fehlt eine Angabe` : "", v.ohne.length ? `${v.ohne.length} ohne Angaben, ${v.ohne.length === 1 ? "bleibt" : "bleiben"}` : ""].filter(Boolean);
  return <section className="card" data-namen-neu={angebot ? "angebot" : ""}>
    <p style={{ margin: 0 }}><strong>{angebot ? (v.zeilen.length === 1 ? "Eigenen Namen anpassen?" : `${v.zeilen.length} eigene Namen anpassen?`) : `Namen neu bilden: ${v.zeilen.length} von ${pfade.length}`}</strong>{teile.length > 0 && <span className="leise" data-namen-zahlen> · {teile.join(" · ")}</span>}</p>
    {!v.zeilen.length ? <p className="leise" style={{ margin: "4px 0" }}>Nichts zu ändern.</p> : <>
      {v.zeilen.length > 1 && <AlleHaken gesamt={v.zeilen.length} gewaehlt={an.length} setzen={(x) => setAus(x ? new Set() : new Set(v.zeilen.map((y) => y.pfad)))} data="data-namen-alle"/>}
      <ul className="vorbild-liste" data-namen-liste>{v.zeilen.slice(0, max).map((x) => <li key={x.pfad}><label className="namen-zeile"><input type="checkbox" checked={!aus.has(x.pfad)} onChange={(e) => setAus((s) => { const n = new Set(s); if (e.target.checked) n.delete(x.pfad); else n.add(x.pfad); return n; })} data-namen-wahl={x.pfad}/>
        <span><span className="leise">{ohneEndung(x.alt)}{x.vonHand ? " (von dir)" : ""} →</span> <b>{ohneEndung(x.neu)}</b>{x.fehlt.length > 0 && <span className="leise" data-namen-fehlt> · {x.fehlt.join(" · ")}</span>}</span></label></li>)}</ul>
      {v.zeilen.length > max && <button type="button" className="text-link" onClick={() => setMax(max === ZU ? SCHRITT : max + SCHRITT)} data-namen-mehr>{Math.min(v.zeilen.length - max, max === ZU ? SCHRITT - ZU : SCHRITT)} weitere zeigen ▾</button>}</>}
    <div className="button-row" style={{ marginTop: 6 }}>
      {v.zeilen.length > 0 && <button type="button" className="button klein primary" disabled={!an.length} onClick={() => { z.namenSetzen(new Map(an.map((x) => [x.pfad, x.neu]))); fertig(); }} data-namen-ja>{an.length === 1 ? "Name ändern" : `${an.length} Namen ändern`}</button>}
      <button type="button" className="button klein" onClick={fertig} data-namen-nein>{angebot ? "Name bleibt" : "Abbrechen"}</button>
    </div>
  </section>;
}
export function NamenErgebnis({ z }: { z: AppZustand }) {
  const s = z.namenStand; if (!s) return null;
  return <p className="meldung" role="status" data-namen-erledigt>✓ {s.size} {s.size === 1 ? "Name" : "Namen"} geändert.{" "}
    <button type="button" className="text-link" onClick={z.namenZurueck} data-namen-rueckgaengig>Rückgängig</button>{" "}
    <button type="button" className="text-link" onClick={z.namenWeg}>Schließen</button></p>;
}
