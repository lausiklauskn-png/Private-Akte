/** 2.28.131 (HS5/Klaus 20.12.): „Auch n weitere so benennen?“ – nach dem Umbenennen eines Briefs: dieselbe Gruppe (gleiche Art + Absender bzw. Konto)
 *  nach dem Muster benennen, wechselnde Teile aus den eigenen Angaben. Vorschau alt → neu, danach „Rückgängig“. */
import type { AppZustand } from "./app.tsx";
import { ohneEndung } from "./namens-vorschlag.ts";
import type { TitelMuster } from "../lib/titelmuster.ts";

const FELD: Record<string, string> = { art: "Art", absender: "Absender", person: "Person", datum: "Datum", zeitraum: "Zeitraum" };
/** Muster lesbar: „Kontoauszug · Santander · ‹Datum MM/JJJJ›“ */
export const musterText = (m: TitelMuster) => m.teile.map((t) => ("fest" in t ? t.fest : `‹${FELD[t.feld] || t.feld}${t.format ? ` ${t.format}` : ""}›`)).join("");

export function TitelAngebotKarte({ z, seite }: { z: AppZustand; seite: string }) {
  const a = z.titelAngebot; if (!a) return null;
  const n = a.liste.length;
  if (a.erledigt && a.seite !== seite) return null;
  if (a.erledigt) return <p className="meldung" role="status" data-titel-angebot-erledigt>
    ✓ {a.erledigt.size} {a.erledigt.size === 1 ? "Brief" : "Briefe"} nach „{a.vorlage}“ benannt.{" "}
    <button type="button" className="text-link" onClick={z.titelAngebotZurueck} data-titel-rueckgaengig>Rückgängig</button>{" "}
    <button type="button" className="text-link" onClick={z.titelAngebotWeg}>Schließen</button></p>;
  // 0.4.57 (HS5 23.12.): was dazugehört, aber seinen Namen behält, steht mit Grund da – nie still ausgelassen
  const kurz = (l: string[]) => `${l.slice(0, 3).map(ohneEndung).join(", ")}${l.length > 3 ? ` und ${l.length - 3} weitere` : ""}`;
  const bleibt = <>{!!a.ohneAngabe?.length && <p className="status-zeile" data-titel-ohne-angabe>Datum oder andere Angabe fehlt, Name bleibt: {kurz(a.ohneAngabe)}</p>}
    {!!a.doppelt?.length && <p className="status-zeile" data-titel-doppelt>Bekämen denselben Namen, darum bleibt er: {kurz(a.doppelt)}. Bitte das Datum prüfen.</p>}</>;
  if (!n) return <section className="card" data-titel-angebot>{bleibt}<div className="button-row"><button type="button" className="button" onClick={z.titelAngebotWeg} data-titel-angebot-nein>Schließen</button></div></section>;
  return <section className="card" data-titel-angebot>
    <p style={{ margin: 0 }}><strong>Auch {n} {n === 1 ? "weiteren Brief" : "weitere"} so benennen?</strong> {a.muster && <span className="leise">Muster: {musterText(a.muster)}</span>}</p>
    <ul className="leise" style={{ margin: "6px 0", paddingLeft: 18 }} data-titel-vorschau>
      {a.liste.slice(0, 5).map((x) => <li key={x.pfad}>{ohneEndung(x.alt)} → <strong>{ohneEndung(x.neu)}</strong></li>)}
      {n > 5 && <li>… und {n - 5} weitere</li>}
    </ul>
    {bleibt}
    <div className="button-row">
      <button type="button" className="button" onClick={z.titelAngebotAnnehmen} data-titel-angebot-ja>{n === 1 ? "1 umbenennen" : `${n} umbenennen`}</button>
      <button type="button" className="button" onClick={z.titelAngebotWeg} data-titel-angebot-nein>Nein</button>
    </div>
  </section>;
}
