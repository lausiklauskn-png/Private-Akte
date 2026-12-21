import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, Folder, Info as KreisI, MoreHorizontal, X } from "lucide-react";
import type { BaumKnoten } from "../lib/sichten.ts";
import { Aktiv } from "../stapel-werkzeug/aktiv.tsx";
import { untenFrei } from "./unten-frei.ts";

/** 2.28.124 (Klaus' Dauerregel „Knopf antwortet sofort“): erst das Zeichen (laufende Punkte am Knopf), dann rechnen – eine Handlung, die den Browser
 *  blockiert (Sieben, viele Haken), zeigt so vorher sichtbar, dass sie läuft. `__tippVerzoegerung` (ms) verlängert sie nur für Proben. */
export function useTipp(): [boolean, (f: () => unknown) => void] {
  const [busy, setBusy] = useState(false);
  const laeuft = useRef(false);
  const run = (f: () => unknown) => {
    if (laeuft.current) return; laeuft.current = true; setBusy(true);
    requestAnimationFrame(() => setTimeout(async () => {
      try { const v = (globalThis as { __tippVerzoegerung?: number }).__tippVerzoegerung; if (v) await new Promise((ok) => setTimeout(ok, v)); await f(); }
      finally { laeuft.current = false; setBusy(false); }
    }, 0));
  };
  return [busy, run];
}
/** Die Punkte am Knopf, solange `an`. */
export const TippPunkte = ({ an }: { an: boolean }) => (an ? <span className="tipp-punkte" data-tipp-punkte><Aktiv/></span> : null);

/** EIN Haken oben an einer Liste wie im Mail-Programm (Klaus 14.12.2026): antippen = alle an, nochmal = alle aus; sind nur einige gewählt,
 *  zeigt er den Zwischenzustand (Strich, aria-checked „mixed“), der nächste Tipp wählt alle. Daneben „(n gewählt)“. */
export function AlleHaken({ gesamt, gewaehlt, setzen, data, text }: { gesamt: number; gewaehlt: number; setzen: (alle: boolean) => void; data?: string; text?: string }) {
  const alle = gesamt > 0 && gewaehlt === gesamt, teil = gewaehlt > 0 && !alle; // Haken springt sofort um (kein Aufschub – ein Haken ist selbst das Zeichen)
  return <label className="alle-wahl" title={alle ? "Alle abwählen" : "Alle auswählen"}>
    <input type="checkbox" checked={alle} aria-checked={teil ? "mixed" : alle} aria-label={alle ? "Alle abwählen" : "Alle auswählen"}
      ref={(e) => { if (e) e.indeterminate = teil; }} onChange={() => setzen(!alle)} {...(data ? { [data]: "" } : {})}/>
    <span className="alle-zahl" data-gewaehlt-zahl={gewaehlt}>{text ?? (gewaehlt ? `(${gewaehlt} gewählt)` : "Alle")}</span></label>;
}

/** 0.4.45 (Klaus 17.12., wie FA #414): Schnellwahl „20 · 30 · 50“ neben „Alle“ – hakt die ersten n der gezeigten Liste an, den Rest ab.
 *  Nur Stufen kleiner als die Gesamtzahl; die gewählte Stufe ist hervorgehoben (Auswahlreihe). */
export function Schnellwahl({ gesamt, gewaehlt, setzenN, data }: { gesamt: number; gewaehlt: number; setzenN: (n: number) => void; data?: string }) {
  const stufen = [20, 30, 50].filter((n) => n < gesamt);
  const [busy, tipp] = useTipp();
  if (!stufen.length) return null;
  return <span className="schnellwahl" role="group" aria-label="Die ersten … wählen" {...(data ? { [data]: "" } : {})}>
    {stufen.map((n, i) => <span key={n}>{i > 0 && <span className="leise" aria-hidden="true"> · </span>}<button type="button" className={`chip-knopf${gewaehlt === n ? " gewaehlt" : ""}`} aria-pressed={gewaehlt === n} title={`Die ersten ${n} wählen`} onClick={() => tipp(() => setzenN(n))} data-schnellwahl={n}>{n}</button></span>)}<TippPunkte an={busy}/>
  </span>;
}

/** Wort bis 600 px gekürzt (Knopf höchstens 33 % breit, Klaus „Handy kompakt“); der Knopf trägt das lange Wort als aria-label/title. */
export function KurzWort({ lang, kurz }: { lang: ReactNode; kurz: ReactNode }) {
  return <><span className="nur-breit">{lang}</span><span className="nur-schmal">{kurz}</span></>;
}

/** „⋯ Mehr“ (Knopfmaß-Zusatz, Klaus/HS2 10.12.2026): bis 600 px stehen seltene Aktionen mit Text in diesem Menü,
 *  ab 601 px wie bisher in der Zeile (der Menüknopf ist dort ausgeblendet, die Liste `display: contents`). */
export function Mehr({ children }: { children: ReactNode }) {
  const [offen, setOffen] = useState(false);
  const rahmen = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!offen) return;
    const weg = (e: PointerEvent) => { if (!rahmen.current?.contains(e.target as Node)) setOffen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOffen(false); };
    document.addEventListener("pointerdown", weg); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", weg); document.removeEventListener("keydown", esc); };
  }, [offen]);
  return <span className="menue" ref={rahmen} data-menue>
    <button type="button" className="button klein symbol-handy menue-knopf" aria-label="Mehr" title="Mehr" aria-expanded={offen} aria-haspopup="menu" onClick={() => setOffen(!offen)} data-menue-knopf><MoreHorizontal size={16}/></button>
    <span className={`menue-liste ${offen ? "offen" : ""}`} role={offen ? "menu" : undefined} onClick={() => setOffen(false)} data-menue-liste>{children}</span>
  </span>;
}

/** ⓘ (i im Kreis, Klaus 03.12.2026 – vorher ein Fragezeichen) mit Hinweisfenster wie in der Familienakte: Erklärungen nur hier, kurz, in Punkten. */
export function Info({ titel, punkte, mehr, label }: { titel: string; punkte?: string[]; mehr?: ReactNode; label?: string }) {
  const id = useId();
  const knopf = useRef<HTMLButtonElement>(null), fenster = useRef<HTMLSpanElement>(null);
  const [offen, setOffen] = useState(false);
  const [lage, setLage] = useState<CSSProperties>({ visibility: "hidden" });
  useEffect(() => {
    if (!offen) return;
    const aussen = (e: PointerEvent) => { const z = e.target as Node; if (!knopf.current?.contains(z) && !fenster.current?.contains(z)) setOffen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOffen(false); };
    const anderes = (e: Event) => { if ((e as CustomEvent<string>).detail !== id) setOffen(false); };
    document.addEventListener("pointerdown", aussen); document.addEventListener("keydown", esc); window.addEventListener("organizer-info", anderes);
    return () => { document.removeEventListener("pointerdown", aussen); document.removeEventListener("keydown", esc); window.removeEventListener("organizer-info", anderes); };
  }, [offen, id]);
  useLayoutEffect(() => {
    if (!offen) return;
    const setzen = () => {
      const k = knopf.current?.getBoundingClientRect(), f = fenster.current;
      if (!k || !f) return;
      const sicht = window.innerHeight - untenFrei(); // 0.4.49 Unten frei: das Fenster endet über der Systemleiste
      const breite = Math.min(480, window.innerWidth - 24), hoehe = Math.min(f.scrollHeight, sicht * 0.7);
      const links = Math.max(12, Math.min(k.right - breite, window.innerWidth - 12 - breite));
      const top = sicht - k.bottom >= hoehe + 20 ? k.bottom + 8 : Math.max(12, k.top - 8 - hoehe);
      setLage({ top, left: links, width: breite, maxHeight: `${Math.round(sicht * 0.7)}px`, visibility: "visible" });
    };
    setzen();
    window.addEventListener("scroll", setzen, true); window.addEventListener("resize", setzen);
    return () => { window.removeEventListener("scroll", setzen, true); window.removeEventListener("resize", setzen); };
  }, [offen]);
  const panel = offen ? <span ref={fenster} className="info-fenster" role="note" style={lage} data-info-fenster>
    <strong>{titel}</strong>
    {punkte && <ul>{punkte.map((p) => <li key={p}>{p}</li>)}</ul>}
    {mehr}
    <button type="button" className="info-zu" aria-label="Hinweis schließen" onClick={() => setOffen(false)}><X size={16}/></button>
  </span> : null;
  return <span className={`info ${offen ? "offen" : ""}`}>
    <button ref={knopf} type="button" className="info-knopf" aria-label={label || `${titel} erklären`} aria-expanded={offen} onClick={(e) => { e.stopPropagation(); if (!offen) window.dispatchEvent(new CustomEvent("organizer-info", { detail: id })); setOffen(!offen); }}><KreisI size={18} data-info-i/></button>
    {panel && createPortal(panel, document.body)}
  </span>;
}

export type Schritt = { titel: string; unter?: string; art?: "normal" | "hervor" | "gut" | "aus" };
export function Ablaufbild({ schritte, label }: { schritte: Schritt[]; label: string }) {
  return <ol className="ablaufbild" aria-label={label} data-ablaufbild>
    {schritte.map((s, i) => <li key={s.titel}><div className={`ablauf-knoten art-${s.art || "normal"}`} data-schritt={i + 1} aria-current={s.art === "hervor" ? "step" : undefined}>
      <span className="ablauf-nr" aria-hidden="true">{i + 1}</span><span className="ablauf-text"><strong>{s.titel}</strong>{s.unter && <small>{s.unter}</small>}</span>
    </div></li>)}
  </ol>;
}

/** Fester, nicht anklickbarer Ordnerbaum für Erklärungen (z. B. „Wo liegt der Ordner?“). */
export type FesterKnoten = { titel: string; unter?: string; kinder?: FesterKnoten[] };
export function FesterBaum({ wurzel, label }: { wurzel: FesterKnoten; label: string }) {
  const zweig = (k: FesterKnoten): ReactNode => <li key={k.titel}><span className="ast"><Folder size={16} className="ordner-ico"/><span className="name"><strong>{k.titel}</strong>{k.unter && <span className="leise"> – {k.unter}</span>}</span></span>{k.kinder?.length ? <ul>{k.kinder.map(zweig)}</ul> : null}</li>;
  return <ul className="ordnerbaum statisch-baum" aria-label={label}>{zweig(wurzel)}</ul>;
}

/** Aufklappbarer Ordnerbaum wie in einem Explorer. */
export function OrdnerBaum({ wurzel, gewaehlt, waehlen, label, wurzelTitel }: { wurzel: BaumKnoten; gewaehlt: string; waehlen: (k: BaumKnoten) => void; label: string; wurzelTitel?: string }) {
  const [offen, setOffen] = useState<Set<string>>(() => new Set(["alle"]));
  useEffect(() => { setOffen((o) => { const n = new Set(o); n.add("alle"); return n; }); }, [wurzel]);
  const zweig = (k: BaumKnoten, tiefe: number): ReactNode => {
    const auf = offen.has(k.id), hatKinder = k.kinder.length > 0, titel = tiefe === 0 && wurzelTitel ? wurzelTitel : k.titel;
    return <li key={k.id}>
      <button type="button" className={`ast ${k.ton ? `ton-${k.ton}` : ""}`} aria-current={gewaehlt === k.id} aria-expanded={hatKinder ? auf : undefined} data-ast={titel} data-wurzel={tiefe === 0 ? "" : undefined}
        onClick={() => { waehlen(k); if (hatKinder) setOffen((o) => { const n = new Set(o); if (n.has(k.id) && gewaehlt === k.id) n.delete(k.id); else n.add(k.id); return n; }); }}>
        {hatKinder ? <ChevronRight size={16} className="pfeil"/> : <span className="pfeil"/>}<Folder size={16} className="ordner-ico"/><span className="name">{titel}</span><span className="zahl" title={tiefe === 0 ? `${k.kinder.length} Ordner · ${k.anzahl} Dateien` : undefined} data-wurzel-zahl={tiefe === 0 ? "" : undefined}>{tiefe === 0 && titel !== "Alle Dateien" ? k.kinder.length : k.anzahl}</span>
      </button>
      {hatKinder && auf && <ul>{k.kinder.map((c) => zweig(c, tiefe + 1))}</ul>}
    </li>;
  };
  return <ul className="ordnerbaum" aria-label={label} data-ordnerbaum>{zweig(wurzel, 0)}</ul>;
}

export function Seitentitel({ symbol, titel, info }: { symbol: ReactNode; titel: string; info?: ReactNode }) {
  return <div className="page-title"><span className="page-title-icon">{symbol}</span><h1>{titel}</h1>{info}</div>;
}
