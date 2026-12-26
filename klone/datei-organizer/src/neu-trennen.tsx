// Einen einzelnen Scan noch einmal trennen (0.4.62, HS-WPP 25.12.2026), ohne „Leeren“: der automatische Lauf überspringt, was er schon getrennt hat, und „Leeren“
// nimmt die ganze Liste heraus. Hier wird genau ein Scan aus dem Ordner neu gelesen und getrennt (derselbe Motor, ohne dessen Merker „erledigt“). Dazu kommt
// nur, was fehlt: Briefe mit denselben Seiten, die noch in der Liste stehen, bleiben wie sie sind; was ein Ziel schon abgelegt hat (src/abgelegt.ts), wird
// nicht noch einmal geholt – außer du willst es.
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { nachtlauf, type Nachtlauf } from "../stapel-werkzeug/nachtlauf.ts";
import type { StapelQuelle, StapelTeil } from "../stapel-werkzeug/anschluss";
import { laufText } from "../stapel-werkzeug/aktiv-text.ts";
import type { AppZustand } from "./app.tsx";
import { arbeitEintrag } from "./arbeit-ablage.ts";
import { mitGroesse, type Quelle, type QuellDatei } from "./quellen.ts";
import { abgelegteTeile } from "./abgelegt.ts";
import { leserWahl, leserWaehlen } from "./lesekern.ts";
import { briefeMerken, einzelnSetzen, fuerNacht, laufAktiv, ordnungPdf, pruefGruendeSetzen, schonGetrenntes } from "./nachtlauf.tsx";
import { rahmen } from "./rahmen.ts";
import { stapelDiensteDo, wachGeteilt } from "./stapel-anschluss.tsx";
import { alsQuellDatei, zAktuell } from "./stapel-fenster.tsx";
import { TEIL_ORDNER } from "./stapel-namen.ts";
import { TippPunkte } from "./ui.tsx";

const WIEDER = ["nativ", "ordner", "test"];
export const neuTrennenMoeglich = (z: AppZustand) => !!z.ordnerName && WIEDER.includes(z.quelleArt) && !z.arbeitFehlt && (schonGetrenntes() || z.dateien.some((d) => d.herkunft));

export type NeuTrennErgebnis = { neu: number; da: number; abgelegt: number; /** Briefe dieses Scans mit anderen Seiten, die noch in der Liste stehen */ andere?: number; angehalten?: boolean; fehler?: string };
let motor: Nachtlauf | null = null;
/** Genau diesen Scan neu trennen. `auchAbgelegte`: auch holen, was schon in einer Akte liegt. */
export async function scanNeuTrennen(z: AppZustand, q: Quelle, d: QuellDatei, o: { auchAbgelegte?: boolean; melde?: (t: string) => void } = {}): Promise<NeuTrennErgebnis> {
  const e: NeuTrennErgebnis = { neu: 0, da: 0, abgelegt: 0 }; if (laufAktiv()) return { ...e, fehler: "Es läuft schon ein Lauf." };
  einzelnSetzen(true);
  const jetzt = () => zAktuell() || z, fertigeTeile = o.auchAbgelegte ? new Set<string>() : abgelegteTeile(d.name, d.groesse), neuePfade: string[] = [], alle = new Set<string>();
  let getrennt = false;
  const uebergeben = async (_q: StapelQuelle, teile: StapelTeil[], aufgeteilt: boolean, teilFertig?: (k: number) => void): Promise<string[]> => {
    const ids: string[] = []; if (aufgeteilt) getrennt = true;
    for (const [i, t] of teile.entries()) {
      const seiten = aufgeteilt ? t.seiten.map((s) => s + 1).join(",") : "ganz", liste = jetzt().dateien;
      const steht = liste.find((x) => (aufgeteilt ? x.herkunft?.datei === d.name && (!x.herkunft.groesse || !d.groesse || x.herkunft.groesse === d.groesse) && x.herkunft.seiten.join(",") === seiten : x.pfad === d.pfad));
      if (steht) { e.da++; ids.push(steht.pfad); alle.add(steht.pfad); }
      else if (fertigeTeile.has(seiten)) e.abgelegt++;
      else {
        const neu: QuellDatei = aufgeteilt ? await alsQuellDatei(t, new Set(liste.map((x) => x.pfad)), TEIL_ORDNER, q, { datei: d.name, groesse: d.groesse }) : { ...d, ...(t.text.trim() ? { text: t.text } : {}) };
        await jetzt().einlesenAus({ ...q, dateien: async () => [neu] }, true, { direkt: true, still: true });
        if (t.pruefen?.length) pruefGruendeSetzen(neu.pfad, t.pruefen);
        e.neu++; ids.push(neu.pfad); neuePfade.push(neu.pfad); alle.add(neu.pfad); await new Promise((ok) => setTimeout(ok, 120)); // die Liste steht, bevor der nächste kommt
      }
      teilFertig?.(i + 1);
    }
    return ids;
  };
  const r = rahmen();
  motor = nachtlauf({
    dienste: stapelDiensteDo, uebergeben, uebergebenEinzeln: async (sq, t) => (await uebergeben(sq, [t], true))[0] ?? null,
    speicher: { lesen: () => null, schreiben: () => {} }, // ohne Merker: kennt nichts als „schon erledigt“
    name: "Scan neu trennen", leiste: `${r?.name || "Datei-Organizer"} trennt neu`,
    lesart: r?.lesart || { lesen: leserWahl, waehlen: leserWaehlen }, wach: r?.wach ? async () => wachGeteilt()! : undefined,
  });
  const ab = motor.hoeren((m) => { if (m?.aktuell) o.melde?.(laufText({ pdf: 1, pdfs: 1, seite: m.aktuell.seite, seiten: m.aktuell.seiten, speichern: m.aktuell.speichern, name: m.aktuell.name })); });
  try {
    await motor.starten([{ key: d.pfad, itemId: d.pfad, name: d.name, datei: async () => new File([await mitGroesse(d) as BlobPart], d.name, { type: "application/pdf", lastModified: d.geaendert }) }], q.name);
    const s = motor.stand(); if (s?.fehler.length) e.fehler = s.fehler[0].grund; if (s?.angehalten) e.angehalten = true;
    // stand der Scan ungetrennt in der Liste, ersetzen ihn seine Briefe (wie beim automatischen Lauf; „Zurück“ holt ihn wieder)
    if (getrennt && neuePfade.length && !e.fehler && !e.angehalten && jetzt().dateien.some((x) => x.pfad === d.pfad)) { jetzt().entfernen([d.pfad], "Der getrennte Scan wurde"); await new Promise((ok) => setTimeout(ok, 120)); }
    if (!e.fehler && !e.angehalten) e.andere = jetzt().dateien.filter((x) => x.herkunft?.datei === d.name && !alle.has(x.pfad)).length;
    if (neuePfade.length) { briefeMerken(d.pfad, neuePfade); jetzt().naechstes(5, { ohneHalt: true }); await new Promise((ok) => setTimeout(ok, 120)); }
    jetzt().setMeldung(null);
  } catch (x) { e.fehler = (x as Error)?.message || String(x); }
  finally { ab(); motor = null; einzelnSetzen(false); }
  return e;
}
export const neuTrennenAnhalten = () => motor?.sofortAnhalten();

type TrennStart = { scan: string; quelle?: Parameters<AppZustand["quelleWieder"]>[0] };
/** 0.4.62 (HS-NEU 26.12.2026): getrennte Briefe liegen noch auf dem Gerät, stehen aber nicht in der Liste (die App endete bis 0.4.61 im falschen Moment). Nichts wird von selbst gelöscht. */
export function VerwaisteBriefe({ z, trennen }: { z: AppZustand; trennen: (s: TrennStart) => void }) {
  const da = new Set(z.dateien.map((d) => d.pfad.split(" › ")[0])), je = new Map<string, number>();
  for (const p of z.verwaist) if (!da.has(p)) { const s = (p.split("/").pop() || p).replace(/ – Brief \d+ von \d+(?:_\d+)?\.pdf$|\.pdf$/i, ""); je.set(s, (je.get(s) || 0) + 1); }
  if (!je.size) return null;
  const scans = [...je.keys()], zahl = [...je.values()].reduce((a, b) => a + b, 0);
  // der Ordner, aus dem der Brief kam, steht an ihm selbst – die Liste kennt ihn nach so einem Ende oft nicht mehr
  const e = z.verwaist.filter((p) => !da.has(p)).map(arbeitEintrag).find(Boolean), quelle = e && { quelleName: e.quelle, quelleArt: e.art, ...(e.merkId ? { merkId: e.merkId } : {}) } as TrennStart["quelle"];
  return <p className="status-zeile verwaist" role="status" data-verwaist><span>{zahl} {zahl === 1 ? "getrennter Brief" : "getrennte Briefe"} aus „{scans[0]}“{scans.length > 1 ? ` und ${scans.length - 1} ${scans.length === 2 ? "anderen Scan" : "anderen Scans"}` : ""} {zahl === 1 ? "steht" : "stehen"} nicht in der Liste. Fehlt dir etwas?</span>
    {quelle || neuTrennenMoeglich(z) ? <button type="button" className="button klein" onClick={() => trennen({ scan: scans.length === 1 ? scans[0] : "", quelle })} title={scans.join(", ")} data-verwaist-trennen>Scan neu trennen</button> : <span className="leise">Wähle den Ordner des Scans, dann geht „Scan neu trennen“.</span>}
    <button type="button" className="text-link" onClick={() => { if (confirm(`${zahl} ${zahl === 1 ? "getrennten Brief" : "getrennte Briefe"} vom Gerät löschen? Die Original-Scans bleiben.\n\n${scans.slice(0, 12).join("\n")}${scans.length > 12 ? "\n…" : ""}`)) void z.verwaistWeg(); }} data-verwaist-weg>Nicht nötig</button></p>;
}

const n = (x: number, eins: string, viele: string) => `${x} ${x === 1 ? eins : viele}`;
/** Auswahl des Scans: Liste der PDFs im Ordner mit Suche, je Zeile ein Knopf. */
export function NeuTrennen({ z, zu, start }: { z: AppZustand; zu: () => void; /** gleich nach diesem Scan suchen, in dem Ordner, aus dem er kam */ start?: TrennStart | null }) {
  const [liste, setListe] = useState<{ q: Quelle; pdfs: QuellDatei[] } | null>(null), [fehler, setFehler] = useState(""), [suche, setSuche] = useState(start?.scan || ""), ordner = start?.quelle?.quelleName || z.ordnerName;
  const [lauf, setLauf] = useState<{ d: QuellDatei; text: string } | null>(null), [ergebnis, setErgebnis] = useState<{ d: QuellDatei; e: NeuTrennErgebnis } | null>(null);
  const da = useRef(true);
  useEffect(() => { da.current = true; void (async () => {
    try {
      // immer neu öffnen: nach einem Lauf nennt `z.quelle` nur noch die zuletzt gelieferten Briefe, nicht den Ordner
      const q = await z.quelleWieder(start?.quelle || { quelleName: z.ordnerName, quelleArt: z.quelleArt, ...(z.quelle?.name === z.ordnerName && z.quelle.merkId ? { merkId: z.quelle.merkId } : {}) }).catch(() => null);
      if (!q) { if (da.current) setFehler(`„${ordner}“ ist nicht erreichbar. Bitte den Ordner oben noch einmal wählen.`); return; }
      const pdfs = (await q.dateien()).filter(fuerNacht).sort(ordnungPdf); if (da.current) setListe({ q, pdfs });
    } catch (e) { if (da.current) setFehler(`Der Ordner ist nicht lesbar: ${(e as Error).message}`); }
  })(); return () => { da.current = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const los = async (d: QuellDatei, auchAbgelegte = false) => {
    if (!liste || laufAktiv()) return; setErgebnis(null); setLauf({ d, text: "öffnet die Datei …" });
    const e = await scanNeuTrennen(z, liste.q, d, { auchAbgelegte, melde: (text) => setLauf((l) => (l ? { ...l, text } : l)) });
    setLauf(null); setErgebnis({ d, e });
  };
  const w = suche.trim().toLocaleLowerCase("de"), treffer = (liste?.pdfs || []).filter((d) => !w || d.pfad.toLocaleLowerCase("de").includes(w)), e = ergebnis?.e;
  return <div className="neu-trennen" data-neu-trennen-box>
    <div className="neu-trennen-kopf"><b>Welchen Scan aus „{ordner}“ neu trennen?</b><button type="button" className="button klein nur-symbol" disabled={!!lauf} onClick={zu} aria-label="Schließen" title="Schließen"><X size={15}/></button></div>
    {fehler ? <p className="status-zeile zeile-fehler" role="alert">{fehler}</p> : !liste ? <p className="status-zeile" role="status"><TippPunkte an/>Ordner wird durchgesehen …</p> : null}
    {lauf && <p className="status-zeile" role="status" aria-live="polite" data-neu-trennen-lauf><TippPunkte an/>{lauf.text} <button type="button" className="text-link" onClick={neuTrennenAnhalten}>Abbrechen</button></p>}
    {ergebnis && e && <p className={`status-zeile${e.fehler ? " zeile-fehler" : ""}`} role="status" data-neu-trennen-ergebnis>
      „{ergebnis.d.name}“: {e.fehler ? `ging nicht – ${e.fehler}` : [`${n(e.neu, "Brief", "Briefe")} neu in der Liste`, e.da ? `${e.da} ${e.da === 1 ? "stand" : "standen"} schon da` : "", e.abgelegt ? `${e.abgelegt} schon in der Akte` : "", e.andere ? `${e.andere} mit anderer Trennung ${e.andere === 1 ? "steht" : "stehen"} noch in der Liste` : "", e.angehalten ? "abgebrochen" : ""].filter(Boolean).join(" · ")}
      {e.abgelegt > 0 && <> <button type="button" className="text-link" onClick={() => void los(ergebnis.d, true)} title="Auch die Briefe holen, die schon abgelegt sind" data-neu-trennen-trotzdem>{e.abgelegt === 1 ? "Trotzdem holen" : "Alle trotzdem holen"}</button></>}</p>}
    {liste && !lauf && <>
      {(liste.pdfs.length > 8 || suche) && <label className="neu-trennen-suche"><Search size={15} aria-hidden="true"/><input type="search" value={suche} onChange={(x) => setSuche(x.target.value)} placeholder="Name des Scans" aria-label="Scan suchen" data-neu-trennen-suche/></label>}
      {!liste.pdfs.length && <p className="leise">In diesem Ordner ist keine PDF.</p>}
      <div className="neu-trennen-liste">{treffer.slice(0, 50).map((d) => { const steht = z.dateien.filter((x) => x.herkunft?.datei === d.name || x.pfad === d.pfad).length, ab = abgelegteTeile(d.name, d.groesse).size;
        return <div key={d.pfad} className="pruef-zeile schon-zeile" data-neu-trennen-zeile={d.pfad}><div className="zeile-text"><strong title={d.pfad}>{d.name}</strong><span className="grund">{[steht ? `${steht} in der Liste` : "", ab ? `${ab} schon in der Akte` : ""].filter(Boolean).join(" · ") || "nichts davon in der Liste"}</span></div>
          <button type="button" className="button klein" onClick={() => void los(d)} aria-label={`${d.name} neu trennen`} data-neu-trennen-los>Neu trennen</button></div>; })}</div>
      {treffer.length > 50 && <p className="leise">{treffer.length - 50} weitere – bitte suchen.</p>}</>}
  </div>;
}
