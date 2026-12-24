/** 2.28.131 (HS5/Klaus 20.12.): Sammel-Bearbeiten – Absender, Person, Bereich, Art oder Titelmuster für alle gewählten Dateien auf einmal;
 *  Vorschau alt → neu vor dem Übernehmen, danach „Rückgängig“. Titelmuster: wechselnde Teile (Datum, Absender …) aus den Angaben jeder Datei. */
import { useMemo, useState } from "react";
import { mitEndung, titelDaten, type AppZustand } from "./app.tsx";
import { titelAusMuster, titelMusterLernen } from "../lib/titelmuster.ts";
import { ohneEndung } from "./namens-vorschlag.ts";
import { KATEGORIEN } from "../lib/kategorien.ts";
import { SCHRIFTSTUECKE } from "../lib/erkennen.ts";

const FELDER = [["absender", "Absender"], ["betrifft", "Person"], ["kategorie", "Bereich"], ["schriftstueck", "Art"], ["konto", "Konto"], ["titel", "Titel (Muster)"]] as const;
type Feld = typeof FELDER[number][0];

export function SammelBearbeiten({ z, pfade, fertig, hakenBleibt, alle }: { z: AppZustand; pfade: string[]; fertig: () => void; hakenBleibt?: boolean; /** 0.4.59: gilt für die ganze Liste → vor dem Übernehmen fragen */ alle?: boolean }) {
  const [feld, setFeld] = useState<Feld>("absender"), [wert, setWert] = useState("");
  const dateien = useMemo(() => z.dateien.filter((d) => pfade.includes(d.pfad)), [z.dateien, pfade]);
  const vorschau = useMemo(() => {
    const w = wert.trim(); if (!w) return [];
    const m = feld === "titel" ? titelMusterLernen(w, titelDaten(dateien[0])) : null;
    return dateien.map((d) => feld === "titel"
      ? { pfad: d.pfad, alt: d.name, neu: (() => { const t = m ? titelAusMuster(m, titelDaten(d)) : w; return t ? mitEndung(d, t) : null; })() }
      : { pfad: d.pfad, alt: (feld === "konto" ? d.konto?.wert : d.felder[feld]?.wert) || "–", neu: w });
  }, [dateien, feld, wert]);
  const nimmt = vorschau.filter((x) => x.neu && x.neu !== x.alt).length;
  const liste = feld === "kategorie" ? KATEGORIEN : feld === "schriftstueck" ? SCHRIFTSTUECKE : [];
  return <section className="card" data-sammel>
    <p style={{ margin: 0 }}><strong>{dateien.length} Dateien gemeinsam ändern</strong></p>
    <div className="button-row" style={{ marginTop: 6 }}>
      <select value={feld} onChange={(e) => setFeld(e.target.value as Feld)} aria-label="Was ändern?" data-sammel-feld>{FELDER.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
      <input value={wert} onChange={(e) => setWert(e.target.value)} list={liste.length ? "sammel-liste" : undefined} aria-label="Neuer Wert" placeholder={feld === "titel" ? "z. B. Kontoauszug · Santander · 03/2015" : "neuer Wert"} data-sammel-wert style={{ minWidth: "14rem" }}/>
      {liste.length > 0 && <datalist id="sammel-liste">{liste.map((x) => <option key={x} value={x}/>)}</datalist>}
    </div>
    {vorschau.length > 0 && <ul className="leise" style={{ margin: "6px 0", paddingLeft: 18 }} data-sammel-vorschau>
      {vorschau.slice(0, 5).map((x) => <li key={x.pfad}>{feld === "titel" ? ohneEndung(x.alt) : x.alt} → <strong>{(x.neu && feld === "titel" ? ohneEndung(x.neu) : x.neu) ?? "(bleibt – Angabe fehlt)"}</strong></li>)}
      {vorschau.length > 5 && <li>… und {vorschau.length - 5} weitere</li>}
    </ul>}
    <div className="button-row">
      <button type="button" className="button" disabled={!nimmt} onClick={() => { if (alle && !confirm(`Wirklich bei allen ${pfade.length}? ${FELDER.find(([k]) => k === feld)![1]} wird überall „${wert.trim()}“.`)) return; z.sammelAendern(pfade, feld, wert, { hakenBleibt }); fertig(); }} data-sammel-uebernehmen>Übernehmen ({nimmt})</button>
      <button type="button" className="button" onClick={fertig} data-sammel-abbrechen>Abbrechen</button>
    </div>
  </section>;
}

/** 0.4.61 (Klaus 24.12.: „9 Dateien geändert“ stand auf jeder Seite, ohne zu sagen, was): Feld und Zahl, nur auf der Seite, wo es geschah, weg mit der Übergabe. */
export function SammelErgebnis({ z, seite }: { z: AppZustand; seite: string }) {
  const s = z.sammelStand; if (!s || s.seite !== seite) return null;
  return <p className="meldung" role="status" data-sammel-erledigt>✓ {s.was} bei {s.n} {s.n === 1 ? "Brief" : "Briefen"} geändert.{" "}
    <button type="button" className="text-link" onClick={z.sammelZurueck} data-sammel-rueckgaengig>Rückgängig</button>{" "}
    <button type="button" className="text-link" onClick={z.sammelWeg}>Schließen</button></p>;
}
