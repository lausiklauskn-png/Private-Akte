// Ziel und Abschluss (Strang A2', 10.12.2026): ① oben auf „Ordner“ steht, wohin es am Ende geht („Ziel: … ▾“), einmal bestätigt;
// ⑤ unten auf „Sortieren“ EIN Knopf, der das Fertige dorthin übergibt. Nur Fertiges geht (alle Felder sicher oder bestätigt) –
// Unbestätigtes bleibt im Organizer. Im Rahmen nennt die Hülle das Ziel (DO_RAHMEN.ziel); eigenständig gilt ab Werk
// „Familienakte (über Pro-Tresor)“, wo es den Pro-Tresor gibt.
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Share2 } from "lucide-react";
import { rahmen, aktePartner, mehrfachZiel, AKTE_ADRESSE, type Rahmen, type RahmenZielEintrag } from "./rahmen.ts";
import { KurzWort } from "./ui.tsx";
import { zustellGrund } from "./zustellung.ts";
import { mitArtikel, tresorPlugin, tresorZiel } from "./pro-tresor.ts";
import { nativPlattform } from "./quellen.ts";
import { gesperrt, offeneFelder } from "../lib/siebe.ts";
import type { Datei } from "../lib/typen.ts";
import { Ladebalken, type AppZustand } from "./app.tsx";
import { ablageLaeuft } from "./ablage.ts";

export type Ziel = { id: string; text: string; knopf: string; weg: () => Rahmen | "index" };
/** 2.28.125 (FA #423): bietet die Hülle mehrere Ziele (`DO_RAHMEN.ziele`), wählt man sie mit Haken – gemerkt sind die ids und der bestätigte Stand. */
const MEHR_MERKER = "do-ziele-v1";
type MehrWahl = { ids: string[]; bestaetigt: string };
const mehrLesen = (): MehrWahl | null => { try { return JSON.parse(localStorage.getItem(MEHR_MERKER) || "null"); } catch { return null; } };
const mehrSchreiben = (w: MehrWahl) => { try { localStorage.setItem(MEHR_MERKER, JSON.stringify(w)); } catch { /* nur diese Sitzung */ } };
export const rahmenZiele = (): RahmenZielEintrag[] => { const l = rahmen()?.ziele; return l && l.length >= 2 ? l : []; };
/** Gewählte Ziele (gültige ids, sonst das erste) – nur mit mehreren Zielen der Hülle. */
function mehrGewaehlt(): string[] { const l = rahmenZiele(), w = mehrLesen(); const ids = (w?.ids || []).filter((i) => l.some((z) => z.id === i)); return ids.length ? ids : l.length ? [l[0].id] : []; }
/** 0.4.60: Grund an der Zeile, wenn ein Ziel die Datei abgelehnt hat (mit Namen, wer sie schon hat). */
/** Name eines Ziels; leer = das eine Ziel der Hülle. */
export const rahmenName = (id: string): string => rahmenZiele().find((z) => z.id === id)?.name || rahmen()?.ziele?.find((z) => z.id === id)?.name || ({ "private-akte": "Private Akte", "private-brain": "Private Brain Pro" } as Record<string, string>)[id] || rahmen()?.name || (id ? "Familienakte" : "Private Akte");
export const zielGrund = (d: Datei) => zustellGrund(d, (id) => rahmenZiele().find((z) => z.id === id)?.name || rahmen()?.ziele?.find((z) => z.id === id)?.name || id);
const mehrText = (ids: string[]) => ids.map((i) => rahmenZiele().find((z) => z.id === i)?.name || i).join(" · ");
export function ziele(): Ziel[] {
  const r = rahmen();
  if (r && rahmenZiele().length) { const ids = mehrGewaehlt(), namen = ids.map((i) => rahmenZiele().find((z) => z.id === i)?.name || i);
    return [{ id: "rahmen-ziele", text: mehrText(ids), knopf: `An ${namen.map(mitArtikel).join(" und ")} übergeben`, weg: () => mehrfachZiel(r, ids) }]; }
  if (r) return [{ id: "rahmen", text: r.ziel?.name || r.name, knopf: `An die ${r.name} übergeben`, weg: () => r }];
  const l: Ziel[] = [];
  if (tresorPlugin()) {
    l.push({ id: "tresor-familienakte", text: "Familienakte (über Pro-Tresor)", knopf: "An die Familienakte übergeben", weg: () => tresorZiel("familienakte") });
    l.push({ id: "tresor-private-akte", text: "Private Akte (über Pro-Tresor)", knopf: "An die Private Akte übergeben", weg: () => tresorZiel("private-akte") });
    l.push({ id: "tresor-private-brain", text: "Private Brain Pro (über Pro-Tresor)", knopf: "An Private Brain Pro übergeben", weg: () => tresorZiel("private-brain") });
  } else if (nativPlattform() && nativPlattform() !== "web") {
    l.push({ id: "index-familienakte", text: "Familienakte (Sortierung im Ordner)", knopf: "Sortierung für die Familienakte speichern", weg: () => "index" });
  } else {
    l.push({ id: "web-private-akte", text: "Private Akte (in diesem Browser)", knopf: "An die Private Akte übergeben", weg: () => aktePartner(window.open(AKTE_ADRESSE, "private-akte")) });
  }
  return l;
}
const MERKER = "do-ziel-v1";
type Wahl = { id: string; bestaetigt: string };
const wahlLesen = (): Wahl | null => { try { return JSON.parse(localStorage.getItem(MERKER) || "null"); } catch { return null; } };
const wahlSchreiben = (w: Wahl) => { try { localStorage.setItem(MERKER, JSON.stringify(w)); } catch { /* nur diese Sitzung */ } };
/** Gewähltes Ziel (sonst das erste) und ob es – mit genau diesem Text – bestätigt ist. */
export function zielJetzt(): { ziel: Ziel; bestaetigt: boolean } {
  if (rahmenZiele().length) { const ziel = ziele()[0], w = mehrLesen(); return { ziel, bestaetigt: !!w && w.bestaetigt === mehrGewaehlt().join("|") }; }
  const l = ziele(), w = wahlLesen();
  const ziel = l.find((z) => z.id === w?.id) || l[0];
  return { ziel, bestaetigt: !!w && w.id === ziel.id && w.bestaetigt === ziel.text };
}
export const zielBestaetigen = (z: Ziel) => wahlSchreiben({ id: z.id, bestaetigt: z.text });
/** Die sieben Felder, die die Familienakte vor dem Ablegen prüft (FA lib/organizer-uebernahme.ts, FELD_NAME), in dieser Reihenfolge. */
export const AKTE_FELDER = ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"] as const;
export type AkteFeld = (typeof AKTE_FELDER)[number];
type W = { wert?: string; quelle?: string; sicher?: boolean; grund?: string } | undefined;
/** Wie der Index die Sicherheit eines Felds nennt (lib/index-format.ts) – die Familienakte entscheidet danach. */
const sicherheitWie = (v: W) => !v ? undefined : /^bitte prüfen/.test(v.grund || "") ? "bitte prüfen" : v.quelle === "du" || v.quelle === "ki" ? "von dir" : v.quelle === "gelernt" ? "gelernt" : v.sicher ? "sicher" : "bitte prüfen";
/** 2.28.121 (HS2 B6): was vor der Übergabe noch zu bestätigen ist – genau die Regel der Familienakte: Bereich „von dir“ (oder von der
 *  großen KI), kein Feld „bitte prüfen“, nicht gesperrt, nicht doppelt. Leer = fertig. */
export function zuBestaetigen(d: Datei): AkteFeld[] {
  if (gesperrt(d) || d.doppeltVon) return [];
  const f = d.felder as Record<string, W>, aus: AkteFeld[] = [];
  if (!f.kategorie?.wert || sicherheitWie(f.kategorie) !== "von dir") aus.push("kategorie");
  for (const k of AKTE_FELDER.slice(1)) if (sicherheitWie(f[k]) === "bitte prüfen") aus.push(k);
  return aus;
}
/** 0.4.44 (HS3/Klaus 16.12.): erst nach ALLEN Sieben lässt sich ein Brief bestätigen – vorher ist er „in Arbeit“ (auch während des Automatiklaufs). */
export const gesiebt = (d: Datei) => d.stufe >= 5;
/** Stand der sieben Felder, den ein Haken bestätigt. */
// 2.28.131: ein Widerspruch („bitte prüfen: …“, z. B. die Akte ordnet über eine Nummer eine andere Person zu) lässt den Haken verfallen, auch bei gleichem Wert
export const hakenFp = (d: Datei) => AKTE_FELDER.map((k) => { const w = (d.felder as Record<string, W>)[k]; return (w?.wert ?? "") + (/^bitte prüfen/.test(w?.grund || "") ? "\u2047" : ""); }).join("\u241f");
/** Gilt der Haken noch? Nur an fertig gesiebten Briefen und nur, solange sich seither kein Feld geändert hat. */
export const hakenGilt = (d: Datei) => d.haken === true && gesiebt(d) && d.hakenFp === hakenFp(d);
/** Prüf-Sitzung 17.12. (Punkt 6): EINE Regel „noch offen“ für die KI und die Listen – Bestätigtes (gültiger Haken) ist nie offen. */
export const offenFuerKi = (d: Datei) => !hakenGilt(d) && (d.stufe < 5 || offeneFelder(d).length > 0);
/** Beim Laden (einmalig je Stand): Haken an ungesiebten Briefen verwerfen; Haken aus 0.4.43 ohne Stand an gesiebten Briefen behalten den jetzigen Stand. */
export const hakenBereinigen = (l: Datei[]): Datei[] => l.map((d) => {
  if (d.haken !== true) return d;
  if (!gesiebt(d)) { const { haken: _h, hakenFp: _f, ...rest } = d; void _h; void _f; return rest as Datei; }
  return d.hakenFp ? d : { ...d, hakenFp: hakenFp(d) };
});
/** Fertig = so, wie die Familienakte es annimmt. Nur das geht beim Abschluss hinaus. Der Haken in der Liste (Klaus 15.12.) bestätigt alle
 *  Felder auf einmal (`haken: true`); ohne ausdrücklichen Haken entscheiden die Felder; `haken: false` = ausdrücklich nicht bestätigt. */
export const istFertig = (d: Datei) => gesiebt(d) && !gesperrt(d) && !d.doppeltVon && !!d.felder.kategorie?.wert && d.haken !== false && (hakenGilt(d) || zuBestaetigen(d).length === 0);
/** 0.4.60 (Klaus 24.12.: 19 angehakt, alle 557 gingen): EINE Regel für jeden Übergabe-Knopf. Ist etwas angehakt, geht nur das – sonst alles Fertige.
 *  Fertig bleibt Bedingung: Unbestätigtes nimmt die Akte nicht an, es bleibt hier (`offen`). */
export function fuerUebergabe(dateien: Datei[], wahl: Set<string>): { auswahl: number; alle: Datei[]; geht: Datei[]; offen: number } {
  // 0.4.62: „lag schon da“ wartet auf deine Bestätigung und geht bis dahin nicht noch einmal
  const frei = dateien.filter((d) => !d.schonDa), an = frei.filter((d) => wahl.has(d.pfad)), l = an.length ? an : frei;
  return { auswahl: an.length, alle: l, geht: l.filter(istFertig), offen: l.filter((d) => !istFertig(d) && !gesperrt(d) && !d.doppeltVon).length };
}
/** Unsicher = ein Feld steht noch auf „bitte prüfen“ (nur ein dezenter Strich in der Liste, Einzelheiten hinter dem Stift). */
export const istUnsicherFeld = (d: Datei) => zuBestaetigen(d).some((f) => f !== "kategorie" || !d.felder.kategorie?.wert);
/** Für den Index: mit Haken gelten alle Felder als von dir bestätigt (so nimmt die Familienakte die Datei an). */
export const mitHaken = (d: Datei): Datei => !hakenGilt(d) ? d : { ...d, felder: Object.fromEntries(Object.entries(d.felder).map(([k, v]) => [k, v && typeof v === "object" && "wert" in v && (v as { quelle?: string }).quelle !== "du" && (v as { quelle?: string }).quelle !== "ki" ? { ...v, sicher: true, quelle: "du" } : v])) as Datei["felder"] };


/** ① Ziel zeigen und bestätigen: eine schmale Zeile „Ziel: … ▾ · Bestätigen“ (auf „Ordner“ und über dem Abschluss auf „Sortieren“).
 *  ▾ ändert das Ziel (Liste, wenn es mehrere gibt; im Rahmen fragt die Hülle). Nach „Bestätigen“ ✓, dauerhaft gemerkt (E4). */
/** 2.28.125 (FA #423): Ziel-Zeile mit mehreren Zielen – zugeklappt die gewählten nebeneinander, Tipp klappt die Haken auf; ein Ziel, das gerade
 *  nicht bereit ist (`DO_RAHMEN.zielBereit`), steht gesperrt mit Grund. „Bestätigen?“ wie bei einem Ziel. */
function ZieleWahl({ neu }: { neu: () => void }) {
  const l = rahmenZiele(), [auf, setAuf] = useState(false), [ids, setIds] = useState<string[]>(mehrGewaehlt());
  const [bereit, setBereit] = useState<Record<string, { ok: boolean; grund?: string }>>({});
  const { bestaetigt } = zielJetzt();
  useEffect(() => { if (!auf) return; const f = rahmen()?.zielBereit; if (!f) return;
    for (const z of l) void Promise.resolve(f(z.id)).then((b) => setBereit((alt) => ({ ...alt, [z.id]: b && typeof b === "object" ? { ok: !!b.ok, grund: typeof b.grund === "string" ? b.grund : undefined } : { ok: true } })), () => setBereit((alt) => ({ ...alt, [z.id]: { ok: false, grund: "Ziel antwortet nicht." } })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auf]);
  const sperre = (id: string) => bereit[id] && !bereit[id].ok;
  const umschalten = (id: string, an: boolean) => { const n = an ? [...new Set([...ids, id])] : ids.filter((x) => x !== id); if (n.length) { setIds(n); mehrSchreiben({ ids: n, bestaetigt: "" }); neu(); } };
  return <div className={`ziel-zeile${bestaetigt ? " ok" : " offen"}`} data-ziel-zeile data-ziel="rahmen-ziele" data-ziel-stand={bestaetigt ? "bestaetigt" : "offen"} data-ziele-wahl>
    <span className="ziel-wort">Ziel:</span>
    <button type="button" className="text-link ziel-namen" aria-expanded={auf} onClick={() => setAuf(!auf)} data-ziel-aendern title="Ziele wählen">
      {ids.map((i) => <b key={i} className="ziel-name" data-ziel-text={i}>{l.find((z) => z.id === i)?.name || i}</b>)}<ChevronDown size={16} aria-hidden="true"/></button>
    <span className="ziel-punkt" aria-hidden="true">·</span>
    {bestaetigt ? <span className="ziel-ok" data-ziel-bestaetigt><Check size={15} aria-hidden="true"/>bestätigt</span>
      : <button type="button" className="button ziel-frage" onClick={() => { mehrSchreiben({ ids, bestaetigt: ids.join("|") }); setAuf(false); neu(); }} aria-label={`Ziel ${mehrText(ids)} bestätigen`} data-ziel-bestaetigen>Bestätigen?</button>}
    {auf && <div className="ziel-liste" role="group" aria-label="Ziele wählen" data-ziel-wahl>
      {l.map((z) => <label key={z.id} className={`ziel-haken${sperre(z.id) ? " gesperrt" : ""}`} title={sperre(z.id) ? bereit[z.id].grund : z.name} data-ziel-haken={z.id}>
        <input type="checkbox" checked={ids.includes(z.id)} disabled={!!sperre(z.id) && !ids.includes(z.id)} onChange={(e) => umschalten(z.id, e.target.checked)}/>
        {z.name}{z.ueber === "pro-tresor" && <span className="leise"> (über Pro-Tresor)</span>}
        {sperre(z.id) && <span className="grund" data-ziel-grund={z.id}> – {bereit[z.id].grund}</span>}</label>)}
    </div>}
  </div>;
}

export function ZielZeile({ neu: aussen }: { neu?: () => void } = {}) {
  const [, setN] = useState(0); const neu = () => { setN((n) => n + 1); aussen?.(); };
  const [wahl, setWahl] = useState(false);
  if (rahmenZiele().length) return <ZieleWahl neu={neu}/>;
  const l = ziele(); const { ziel, bestaetigt } = zielJetzt();
  const huelle = ziel.id === "rahmen" ? rahmen()?.zielAendern : undefined;
  const aendern = l.length > 1 ? () => setWahl(!wahl) : huelle ? () => void huelle().then((n) => { if (n) { wahlSchreiben({ id: ziel.id, bestaetigt: "" }); neu(); } }) : null;
  return <div className={`ziel-zeile${bestaetigt ? " ok" : " offen"}`} data-ziel-zeile data-ziel={ziel.id} data-ziel-stand={bestaetigt ? "bestaetigt" : "offen"}>
    <span className="ziel-wort">Ziel:</span>
    <b data-ziel-text>{ziel.text}</b>
    {aendern && <button type="button" className="text-link ziel-pfeil" aria-label="Ziel ändern" title="Ziel ändern" aria-expanded={l.length > 1 ? wahl : undefined} data-ziel-aendern onClick={aendern}><ChevronDown size={16} aria-hidden="true"/></button>}
    <span className="ziel-punkt" aria-hidden="true">·</span>
    {bestaetigt ? <span className="ziel-ok" data-ziel-bestaetigt><Check size={15} aria-hidden="true"/>bestätigt</span>
      : <button type="button" className="button ziel-frage" onClick={() => { zielBestaetigen(ziel); neu(); }} aria-label={`Ziel ${ziel.text} bestätigen`} data-ziel-bestaetigen>Bestätigen?</button>}
    {wahl && <div className="ziel-liste" role="listbox" aria-label="Ziel wählen" data-ziel-wahl>
      {l.map((x) => <button key={x.id} type="button" role="option" aria-selected={x.id === ziel.id} className="text-link" data-ziel-option={x.id}
        onClick={() => { wahlSchreiben({ id: x.id, bestaetigt: "" }); setWahl(false); neu(); }}>{x.id === ziel.id ? <Check size={14} aria-hidden="true"/> : null}{x.text}</button>)}
    </div>}
  </div>;
}

/** ⑤ Ein Abschluss-Knopf: Fertiges an das Ziel – keine Karte, eine Zeile mit kleinem Hinweis. Gesperrt nennt er den Grund. */
export function Abschluss({ z, mitText = true, akte }: { z: AppZustand; mitText?: boolean; akte?: boolean }) {
  const [, setN] = useState(0);
  const [warten, setWarten] = useState<{ seit: number; ab: AbortController; dort?: boolean } | { gesperrt: true } | null>(null);
  const [sek, setSek] = useState(0); const uhr = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => { clearInterval(uhr.current); if (warten && "seit" in warten) { setSek(0); uhr.current = setInterval(() => setSek(Math.round((Date.now() - warten.seit) / 1000)), 1000); } return () => clearInterval(uhr.current); }, [warten]);
  const { ziel, bestaetigt } = zielJetzt();
  const { auswahl, geht, offen } = fuerUebergabe(z.dateien, z.wahl), fertig = geht.length;
  const laeuft = z.fortschritt?.phase === "uebergeben", legtAb = ablageLaeuft(z.ablage); // 0.4.61: gesperrt, bis jede Datei an jedem Ziel gemeldet ist
  const grund = legtAb ? "Wird noch abgelegt" : !bestaetigt ? "Erst das Ziel bestätigen" : !fertig ? (auswahl ? "Von den ausgewählten ist noch keine bestätigt" : z.dateien.some((d) => d.schonDa) && !offen ? "Erst „Lag schon da“ unter Sortieren bestätigen" : "Noch nichts fertig – erst sortieren") : laeuft ? "Wird übergeben …" : "";
  const los = (e: { currentTarget: HTMLElement }) => {
    if (!bestaetigt && !legtAb) { // Gesperrt, weil das Ziel fehlt: Fokus zur Ziel-Zeile, kurz hervorheben (Klaus 14.12.: „lange gesucht“)
      const zeile = e.currentTarget.closest("[data-abschluss]")?.querySelector<HTMLElement>("[data-ziel-zeile]");
      zeile?.querySelector<HTMLElement>("[data-ziel-bestaetigen]")?.focus();
      if (zeile) { zeile.classList.remove("hervor"); void zeile.offsetWidth; zeile.classList.add("hervor"); setTimeout(() => zeile.classList.remove("hervor"), 1600); }
      return;
    }
    if (grund) return;
    if (ziel.id === "web-private-akte") { // neues Fenster: nie still warten (Klaus 14.12.)
      const fenster = window.open(AKTE_ADRESSE, "private-akte");
      if (!fenster) { setWarten({ gesperrt: true }); return; }
      const ab = new AbortController(); setWarten({ seit: Date.now(), ab });
      void z.uebergeben(mitText, aktePartner(fenster, { signal: ab.signal, wartet: () => setWarten((x) => (x && "seit" in x ? { ...x, dort: true } : x)) }), { nurFertig: true, signal: ab.signal }).finally(() => setWarten(null));
      return;
    }
    const w = ziel.weg();
    if (w === "index") void z.indexSichern(true, "In der Familienakte diesen Ordner als Eingangsordner wählen – sie übernimmt die Sortierung.");
    else void z.uebergeben(mitText, w, { nurFertig: true });
  };
  if (!z.dateien.length) return null;
  const lang = auswahl ? `${fertig} ausgewählte übergeben` : `${ziel.knopf} (${fertig})`;
  return <div className="abschluss" data-abschluss>
    <ZielZeile neu={() => setN((n) => n + 1)}/>
    <div className="abschluss-zeile">
      <button type="button" className="button primary haupt ohne-symbol-handy abschluss-knopf" aria-disabled={!!grund} disabled={laeuft || !!(warten && "seit" in warten)} onClick={los} aria-label={grund ? `${lang} – ${grund}` : lang} title={grund || lang} data-abschluss-knopf {...(akte ? { "data-uebergeben": "" } : {})} data-gesperrt={grund || undefined}><Share2 size={18}/><KurzWort lang={lang} kurz={<>Übergeben <span className="knopf-zahl">{fertig}</span></>}/></button>
      {warten && "seit" in warten && <span className="status-zeile akte-warten" role="status" aria-live="polite" data-akte-warten>{warten.dort ? "Weiter in der Privaten Akte: dort prüfen und ablegen." : `Private Akte wird geöffnet … (${sek} s)`} <button type="button" className="text-link" onClick={() => { warten.ab.abort(); setWarten(null); }} data-akte-abbrechen>Abbrechen</button></span>}
      {warten && "gesperrt" in warten && <span className="status-zeile zeile-fehler" role="alert" data-akte-gesperrt>Pop-up gesperrt: für diese Seite erlauben oder <a href={AKTE_ADRESSE} target="private-akte" onClick={() => setWarten(null)}>Private Akte öffnen</a>, dann noch einmal „Übergeben“.</span>}
      <span className="status-zeile" data-abschluss-hinweis>{grund && grund !== "Wird übergeben …" ? `${grund}. ` : ""}{legtAb ? "" : offen ? `${offen} ${auswahl ? "der ausgewählten " : ""}noch nicht fertig – ${offen === 1 ? "bleibt" : "bleiben"} hier` : auswahl ? "nur die ausgewählten" : fertig ? "Alles fertig" : ""}</span>
      {auswahl > 0 && !laeuft && <button type="button" className="text-link" onClick={() => z.wahlSetzen(null, new Set())} title="Alle Haken wegnehmen – dann geht wieder alles Fertige" data-auswahl-weg>Auswahl aufheben</button>}
    </div>
    {/* Im Rahmen zeigt die Hülle den Balken – Grund und „Abbrechen“ stehen darum hier; sonst steht er schon oben im Kopf */}
    {laeuft && (akte || !!rahmen()?.fortschritt) && <Ladebalken f={z.fortschritt} abbrechen={z.uebergabeAbbrechen}/>}
  </div>;
}
