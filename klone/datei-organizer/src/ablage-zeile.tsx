// Eine kurze Zeile mit Balken je Ziel, auf jeder Seite im Kopf (0.4.61) – statt der Sätze „557 Dateien gehen an …“.
import { useEffect, useState } from "react";
import type { AppZustand } from "./app.tsx";
import { ablageLaeuft, ablageRest } from "./ablage.ts";
import { Aktiv } from "../stapel-werkzeug/aktiv.tsx";

/** So lange ohne Meldung (10 min; kürzer nur in der Probe), dann lässt sich das Warten beenden – sonst bliebe der Übergabe-Knopf bis zum Neustart gesperrt. */
const STILL_AB = () => (globalThis as { __doAblageStill?: number }).__doAblageStill ?? 600000;
export function AblageZeile({ z }: { z: AppZustand }) {
  const a = z.ablage, an = ablageLaeuft(a), [, takt] = useState(0);
  useEffect(() => { if (!an) return; const t = setInterval(() => takt((n) => n + 1), 2000); return () => clearInterval(t); }, [an]);
  if (!a || !an) return null;
  const jetzt = Date.now(), still = jetzt - a.letzte;
  return <div className="ladeanzeige oben ablage" role="status" data-ablage-stand>
    {a.ziele.map((x) => { const fertig = x.gesamt - x.offen.length, rest = ablageRest(x, jetzt);
      return <div key={x.id} className="ablage-ziel" data-ablage-ziel={x.id || "eins"}>
        <span className="ablage-text">{x.offen.length ? <Aktiv/> : <span className="ablage-ok" aria-hidden="true">✓</span>}<b>{x.name}</b> <span>{fertig} von {x.gesamt}{x.fehler ? ` · ${x.fehler} nicht` : ""}{rest ? ` · ${rest}` : ""}</span></span>
        <div className="fortschritt" role="progressbar" aria-label={`${x.name}: ablegen`} aria-valuemin={0} aria-valuemax={x.gesamt} aria-valuenow={fertig}><span style={{ width: `${Math.round((100 * fertig) / x.gesamt)}%` }}/></div>
      </div>; })}
    {still >= STILL_AB() && <p className="leise ablage-still" data-ablage-still><span>Seit {Math.max(1, Math.floor(still / 60000))} min keine Meldung.</span> <button type="button" className="text-link" onClick={z.ablageBeenden} title="Was noch nicht gemeldet ist, bleibt hier in der Liste und lässt sich noch einmal übergeben" data-ablage-beenden>Nicht mehr warten</button></p>}
  </div>;
}
