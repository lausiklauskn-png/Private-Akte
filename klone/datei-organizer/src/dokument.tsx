/**
 * Dokumentansicht (0.4.54, HS5 22.12.2026 – Bedienung aus Workflow PDF Pro @ bfded5a, Aussehen des Organizers): ein PDF groß lesen, durchsuchen, markieren,
 * Notizen setzen, Seiten drehen, ordnen, entfernen und mit Seiten anderer PDFs zusammenführen.
 *  · Leser: der gemeinsame `PdfLeser` (stapel-werkzeug/, byte-gleich aus der Familienakte) – hier wird nur darübergelegt, nichts daran geändert.
 *  · Markieren, Radieren, Kopieren, Notizen, Filter: Baustein src/wpp/pro-markieren.js (byte-gleich aus Workflow PDF Pro) – echte PDF-Anmerkungen.
 *  · DAS ORIGINAL BLEIBT IMMER UNVERÄNDERT: die erste Änderung legt „Name – bearbeitet.pdf“ als eigene, verknüpfte Datei in die Liste (`Datei.fassungVon`),
 *    jede weitere geht in diese Fassung (`z.fassungAblegen`).
 *  · Werkzeugleiste schwebend: am Griff ziehen heftet sie links, rechts oder unten an, „›“ klappt sie ein; die Seite rückt zur Seite, nichts wird verdeckt.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ChevronDown, ChevronUp, Copy, Eraser, Filter, GripHorizontal, GripVertical, Highlighter, Layers, PanelRightClose, PanelRightOpen, Plus, Printer, RotateCw, ScanText, Share2, SquareStack, StickyNote, Trash2, Underline, Undo2, X } from "lucide-react";
import { PdfLeser, type LeserSeite, type LeserSteuerung } from "../stapel-werkzeug/pdf-leser";
import { ZusammenContainer, type ZfZug } from "../stapel-werkzeug/zusammen-container";
import { seitenZusammenfuegen, zfDazu, zfEntfernen, zfVerschieben, type ZfEintrag } from "../stapel-werkzeug/kern/zusammen.ts";
import "./wpp/pro-ziehen.js";
import { stricheNotstand, stricheOffen } from "./dokument-notstand.ts";
import "./wpp/pro-markieren.js";
import "./wpp/pro-markieren.css";
import "./dokument.css";
import type { AppZustand } from "./app.tsx";
import { drucken } from "./drucken.ts";
import { Info } from "./ui.tsx";
import { PdfWarnung } from "./pdf-warnung.tsx";
import { fuerDraussen } from "./weitergeben.ts";
import { pdfLibLaden } from "./stapel-anschluss.tsx";
import { STAPEL_PROGRAMM } from "./stapel-namen.ts";
import { ohneEndung } from "./namens-vorschlag.ts";
import { pdfOeffnen, seiteErkennen, seiteZeichnen, seitenOrdnen, textAus, textDerSeite, textOrdnen, zeilenAus, type PdfDok, type SeitenInfo, type SeitenPlan, type SeitenText, type Stueck } from "./dokument-pdf.ts";

// ---------- Bausteine aus Workflow PDF Pro ----------
type Modus = "markieren" | "radieren" | "kopieren" | "notiz" | null;
type Marker = {
  modus: (m: Modus) => void; farbe: (f?: string) => string; unterstreichen: (j?: boolean) => boolean; neu: () => Promise<void>; zeichnen: () => void; ruhe: () => Promise<void>;
  rueckgaengig: () => Promise<unknown>; filter: (k: string, an: boolean) => void; verborgen: () => string[]; zaehlen: () => Record<string, number>; springen: (k: string, r: number) => unknown;
  farbeLoeschen: (k: string) => Promise<unknown>; alleLoeschen: () => Promise<unknown>; KATEGORIEN: string[]; readonly marken: unknown[];
  nachtragen: () => Promise<Nachgetragen>; nochmal: (nr: number[]) => Promise<Nachgetragen>; verwerfen: (nr: number[]) => Promise<unknown>; sichern: () => Promise<void>;
};
/** Ein Schritt, der sich nicht speichern ließ (bleibt im App-Speicher vorgemerkt, bis er gespeichert oder verworfen ist). */
type Geblieben = { nr: number; k: string; seiten: number[]; grund: string; passt: boolean };
type Nachgetragen = { eingetragen: number; abgelehnt: Geblieben[] };
type Zieher = { anfangen: (e: PointerEvent, schild: string, ende: (ziel: HTMLElement | null, unter: HTMLElement | null, x: number, y: number) => void, o?: { quer?: boolean }) => void; ziehtGerade: () => boolean; zielVor: (u: HTMLElement | null, y: number, x?: number, quer?: boolean) => string | null };
const bausteine = window as unknown as { WFPMarkieren: { FARBEN: Array<{ name: string; css: string }>; binden: (o: Record<string, unknown>) => Marker }; WFPZiehen: Zieher };

// ---------- Welches Dokument ist offen ----------
let offen = "";
const hoerer = new Set<() => void>();
const abo = (f: () => void) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
export function dokumentOeffnen(pfad: string) { offen = pfad; hoerer.forEach((h) => h()); }
export function DokumentHuelle({ z }: { z: AppZustand }) {
  const p = useSyncExternalStore(abo, () => offen);
  wirt = z;
  // Nach dem Start, sobald die Liste da ist: Markierungen, die beim letzten Mal nicht mehr gespeichert wurden (0.4.54)
  const bereit = z.geladen && !z.arbeitFehlt;
  useEffect(() => { if (bereit) void nachtragen(); }, [bereit]);
  useEffect(() => { const h = () => { if (document.visibilityState === "hidden") void marker?.sichern().catch(() => {}); }, w = () => void marker?.sichern().catch(() => {});
    document.addEventListener("visibilitychange", h); window.addEventListener("pagehide", w); return () => { document.removeEventListener("visibilitychange", h); window.removeEventListener("pagehide", w); }; }, []);
  return <>{p ? createPortal(<DokumentAnsicht key={p} z={z} pfad={p}/>, document.body) : null}<GebliebenKasten/></>;
}

// ---------- Eine Sitzung = ein geöffnetes Dokument samt seinem Stand ----------
type Sitzung = { /** nur beim Nachtragen ohne geöffnete Ansicht */ pdf?: PdfDok; k: string; von: string; /** Eintrag der Fassung; null = noch keine Änderung */ ziel: string | null; bytes: Uint8Array; seiten: SeitenInfo[]; text: Array<SeitenText | null>; kette: Promise<unknown>; ablegen: (von: string, ziel: string | null, b: Uint8Array, text?: string) => Promise<string>; neu?: (b: Uint8Array) => Promise<void> };
/** Auch nach dem Schließen: ein Strich, der noch gerechnet wird, kommt in SEINE Fassung (Baustein: `geschlossen`). */
const sitzungen = new Map<string, Sitzung>();
let zaehler = 0;
/** Zustand der App (für das Nachtragen ohne geöffnetes Dokument) */
let wirt: AppZustand | null = null;
const NACH = "nach:";
/** Welches Dokument eine Kennung meint – auch wenn seine Ansicht schon zu ist (sonst hielte der Baustein es für gelöscht und verwürfe den Schritt). */
const gehoert = new Map<string, { von: string; ziel: string | null }>();
const dokumentZu = (k: string): { von: string; ziel: string | null } | null => { const s = sitzungen.get(k); return s ? { von: s.von, ziel: s.ziel } : k.startsWith(NACH) ? JSON.parse(k.slice(NACH.length)) : gehoert.get(k) || null; };
/** Dokument zum Nachtragen öffnen, ohne es zu zeigen. null = steht nicht mehr in der Liste (der Schritt entfällt); nicht lesbar = Fehler (der Schritt bleibt). */
async function nachSitzung(k: string): Promise<Sitzung | null> {
  const da = sitzungen.get(k); if (da) return da;
  const z = wirt; if (!z || z.arbeitFehlt) throw new Error("Die Liste ist noch nicht da.");
  const d = dokumentZu(k); if (!d) return null; const { von, ziel } = d;
  const fassungen = z.dateien.filter((d) => d.fassungVon === von), zeige = (ziel && z.dateien.some((d) => d.pfad === ziel) ? ziel : "") || fassungen[fassungen.length - 1]?.pfad || von;
  if (!z.dateien.some((d) => d.pfad === zeige)) return null;
  if (aktuell && (aktuell.s.ziel || aktuell.s.von) === zeige) { await aktuell.s.kette; return aktuell.s; } // gerade offen: derselbe Stand, nie ein zweiter daneben
  const b = await z.original(zeige); if (!b) throw new Error(z.warumNicht(zeige));
  const bytes = new Uint8Array(await b.arrayBuffer()), o = await pdfOeffnen(bytes);
  const s: Sitzung = { k, von, ziel: zeige === von ? null : zeige, bytes, seiten: o.seiten, text: o.seiten.map(() => null), kette: Promise.resolve(), pdf: o.pdf, ablegen: (...a) => wirt!.fassungAblegen(...a) };
  sitzungen.set(k, s); return s;
}
let nachtrag: Promise<void> | null = null;
/** Einmal je Start. Ein Dokument öffnet erst danach (sonst schrieben zwei Stände in dieselbe Fassung). */
function nachtragen(): Promise<void> {
  return nachtrag ??= (async () => {
    if (!(await stricheOffen().catch(() => [])).length) return;
    nachgetragen(await (await markerHolen()).nachtragen());
  })().catch((e) => console.warn("Markierungen nachtragen", e)).finally(nachAufraeumen);
}
function nachAufraeumen() { for (const [k, s] of sitzungen) if (s.pdf) { sitzungen.delete(k); void s.pdf.destroy().catch(() => {}); } }
function nachgetragen(r: Nachgetragen) {
  if (r.eingetragen) wirt?.setMeldung({ text: "Noch nicht gespeicherte Markierungen wurden nachgetragen." });
  if (r.abgelehnt.length) gebliebenZeigen(r.abgelehnt);
}
// Nie still verloren: was sich nicht speichern ließ, steht mit Dokument und Seite da, bis es gespeichert oder verworfen ist
let geblieben: Array<Geblieben & { name: string }> = []; const gebliebenHoerer = new Set<() => void>();
const gebliebenSetzen = (l: typeof geblieben) => { geblieben = l; gebliebenHoerer.forEach((h) => h()); };
function gebliebenZeigen(liste: Geblieben[]) {
  const name = (k: string) => { const von = dokumentZu(k)?.von; return wirt?.dateien.find((d) => d.pfad === von)?.name || von || "Dokument"; };
  gebliebenSetzen([...geblieben.filter((x) => !liste.some((y) => y.nr === x.nr)), ...liste.map((x) => ({ ...x, name: name(x.k) }))]);
}
function GebliebenKasten() {
  const l = useSyncExternalStore((f) => { gebliebenHoerer.add(f); return () => { gebliebenHoerer.delete(f); }; }, () => geblieben);
  if (!l.length) return null;
  const nr = l.map((x) => x.nr), zeilen = new Map<string, { titel: string; grund: string; n: number }>();
  for (const x of l) { const titel = `„${x.name}“${x.seiten.length ? ` · Seite ${[...new Set(x.seiten.map((i) => i + 1))].join(", ")}` : ""}`, k = titel + x.grund, da = zeilen.get(k); zeilen.set(k, { titel, grund: x.grund, n: (da?.n || 0) + 1 }); }
  return createPortal(<div className="dok-geblieben" role="alertdialog" aria-label="Nicht gespeicherte Markierungen" data-dok-geblieben>
    <b>Nicht gespeicherte Markierungen</b>
    <ul>{[...zeilen.values()].map((x) => <li key={x.titel + x.grund}><strong>{x.titel}{x.n > 1 ? ` (${x.n})` : ""}</strong> <span>{x.grund}</span></li>)}</ul>
    <p>Sie bleiben vorgemerkt, bis du sie verwirfst.</p>
    <div><button type="button" className="button klein haupt" onClick={() => { gebliebenSetzen([]); void marker?.nochmal(nr).then(nachgetragen).catch((e) => console.warn("Markierungen nachtragen", e)).finally(nachAufraeumen); }} data-dok-geblieben-nochmal>Noch einmal versuchen</button>
      <button type="button" className="button klein" onClick={() => { gebliebenSetzen([]); void marker?.verwerfen(nr).catch(() => {}); }} data-dok-geblieben-weg>Verwerfen</button>
      <button type="button" className="button klein" onClick={() => gebliebenSetzen([])} data-dok-geblieben-spaeter>Später</button></div>
  </div>, document.body);
}
/** Ablegen der Reihe nach; `quelle` = Bytes, auf denen die Änderung beruht – passt sie nicht mehr, wird nichts geschrieben. */
function ablegen(s: Sitzung, bytes: Uint8Array, quelle: Uint8Array, text?: string): Promise<void> {
  const lauf = s.kette.then(async () => {
    if (s.bytes !== quelle) throw new Error("Das Dokument wurde inzwischen geändert.");
    s.ziel = await s.ablegen(s.von, s.ziel, bytes, text); s.bytes = bytes;
    await s.neu?.(bytes);
  });
  s.kette = lauf.catch(() => {});
  return lauf;
}
/** Der Baustein hört dauerhaft am Dokument – darum genau einmal binden; er fragt jedes Mal nach dem gerade offenen. */
type Aktuell = { s: Sitzung; wurzel: () => HTMLElement | null; stuecke: (i: number) => Promise<Stueck[]>; meldung: (t: string, rueck?: () => void) => void; neuZeichnen: () => void; zuSeite: (i: number, y?: number) => void };
let aktuell: Aktuell | null = null, marker: Marker | null = null;
const elemente = () => [...(aktuell?.wurzel()?.querySelectorAll<HTMLElement>("[data-leser-seite]") || [])].map((e) => { e.dataset.i = e.dataset.leserSeite; return e; });
async function markerHolen(): Promise<Marker> {
  await pdfLibLaden();
  return marker ??= bausteine.WFPMarkieren.binden({
    programm: "Datei-Organizer", // steht als Verfasser an Markierungen und Notizen
    seitenElemente: elemente, seitenWurzel: "[data-dokument] .pl-band", kennung: () => aktuell?.s.k ?? null, seitenInfo: () => aktuell!.s.seiten, bytes: () => aktuell!.s.bytes,
    // Lesen muss bei einem Fehler werfen: der Baustein versucht es dann noch einmal, statt „kein Text“ zu melden
    stuecke: async (i: number, k?: string) => { if (aktuell && (!k || k === aktuell.s.k)) return aktuell.stuecke(i); const s = k ? sitzungen.get(k) : undefined; if (!s?.pdf) throw new Error("Das Dokument ist nicht mehr offen."); const st = await textDerSeite(s.pdf, i); return st.length ? st : seiteErkennen(s.pdf, i); },
    notstand: stricheNotstand(dokumentZu, (e) => NACH + JSON.stringify({ von: e.von, ziel: e.ziel })), geblieben: gebliebenZeigen,
    meldung: (t: string, r?: () => void) => aktuell?.meldung(t, r), neuZeichnen: () => aktuell?.neuZeichnen(), zuSeite: (i: number, y?: number) => aktuell?.zuSeite(i, y),
    speichern: (b: Uint8Array, _was: string, quelle: Uint8Array) => aktuell ? ablegen(aktuell.s, b, quelle) : Promise.reject(new Error("Kein Dokument offen.")),
    geschlossen: { lesen: async (k: string) => { const s = sitzungen.get(k) || await nachSitzung(k); await s?.kette; return s ? { bytes: s.bytes, seiten: s.seiten } : null; }, schreiben: async (k: string, b: Uint8Array) => { const s = sitzungen.get(k) || await nachSitzung(k); if (s) await ablegen(s, b, s.bytes); } },
  });
}

// ---------- Leiste ----------
type Lage = { seite: "l" | "r" | "u"; y: number; zu: boolean };
const LAGE_KEY = "do-dokument-leiste-v1", klasse = () => (window.innerWidth <= 600 ? "schmal" : "breit");
const lageLesen = (): Lage => { const ab: Lage = klasse() === "schmal" ? { seite: "u", y: 0, zu: false } : { seite: "r", y: 12, zu: false }; try { const l = JSON.parse(localStorage.getItem(LAGE_KEY) || "{}")[klasse()]; return l && /^[lru]$/.test(l.seite) ? { ...ab, ...l } : ab; } catch { return ab; } };
const lageMerken = (l: Lage) => { try { localStorage.setItem(LAGE_KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(LAGE_KEY) || "{}"), [klasse()]: l })); } catch { /* gilt bis zum Schließen */ } };

type Gruppe = "markieren" | "seiten" | "zusammen" | null;
const DIES = "dieses";

function DokumentAnsicht({ z, pfad }: { z: AppZustand; pfad: string }) {
  const start = z.dateien.find((d) => d.pfad === pfad);
  const von = start?.fassungVon || pfad;
  const fassungen = z.dateien.filter((d) => d.fassungVon === von), letzte = fassungen[fassungen.length - 1]?.pfad || "";
  /** Was gezeigt wird: ein geöffnetes Original springt gleich zu seiner Fassung, wenn es eine gibt. */
  const [zeige, setZeige] = useState(() => (start?.fassungVon ? pfad : letzte || pfad));
  const [stand, setStand] = useState<{ s: Sitzung; pdf: PdfDok; ziel: string | null } | null>(null);
  const [fehler, setFehler] = useState("");
  const [text, setText] = useState<Array<SeitenText | null>>([]);
  const [gruppe, setGruppe] = useState<Gruppe>(null);
  const [modus, setModusStand] = useState<Modus>(null);
  const [filterAuf, setFilterAuf] = useState(false);
  const [, setTakt] = useState(0); const neuMalen = useCallback(() => setTakt((n) => n + 1), []);
  const [ausgeblendet, setAusgeblendet] = useState(0);
  const [hinweis, setHinweis] = useState<{ text: string; rueck?: () => void } | null>(null);
  const [liest, setLiest] = useState<{ seite: number; n: number } | null>(null);
  const [arbeit, setArbeit] = useState(""), [gesehen, setGesehen] = useState(false);
  const wurzel = useRef<HTMLDivElement>(null), leser = useRef<LeserSteuerung | null>(null);
  const datei = z.dateien.find((d) => d.pfad === (stand?.ziel || zeige)) || start;
  const name = datei?.name || pfad;

  const melden = useCallback((t: string, rueck?: () => void) => setHinweis({ text: t, rueck }), []);
  useEffect(() => { if (!hinweis) return; const t = setTimeout(() => setHinweis(null), hinweis.rueck ? 8000 : 5000); return () => clearTimeout(t); }, [hinweis]);

  // ---------- Öffnen ----------
  const ablegenRef = useRef(z.fassungAblegen); ablegenRef.current = z.fassungAblegen;
  useEffect(() => {
    let weg = false; let pdf: PdfDok | null = null; const k = `dok-${++zaehler}`;
    setStand(null); setFehler(""); setText([]); setGruppe(null); setZf([]); setZfName(null); setSchritt(null); setGesehen(false);
    void (async () => {
      await nachtrag; if (weg) return;
      const b = await z.original(zeige); if (weg) return;
      if (!b) throw new Error(z.warumNicht(zeige));
      const bytes = new Uint8Array(await b.arrayBuffer()), o = await pdfOeffnen(bytes); pdf = o.pdf; if (weg) { void o.pdf.destroy(); return; }
      const s: Sitzung = { k, von, ziel: zeige === von ? null : zeige, bytes, seiten: o.seiten, text: o.seiten.map(() => null), kette: Promise.resolve(), ablegen: (...a) => ablegenRef.current(...a) };
      s.neu = async (nb) => { // nach jeder Änderung: neu öffnen, an derselben Stelle zeichnen
        const n = await pdfOeffnen(nb); if (weg) { void n.pdf.destroy(); return; }
        const alt = pdf; pdf = n.pdf; s.seiten = n.seiten; setStand({ s, pdf: n.pdf, ziel: s.ziel }); setTimeout(() => void alt?.destroy().catch(() => {}), 3000);
        setTimeout(() => void marker?.ruhe().then(neuMalen), 0);
      };
      sitzungen.set(k, s); aktuell = { s, wurzel: () => wurzel.current, stuecke: (i) => stueckeRef.current(i), meldung: melden, neuZeichnen: () => setAusgeblendet((n) => n + 1), zuSeite: (i, y) => { const el = elemente()[i]; leser.current?.zuSeite(i, el && y != null ? el.clientHeight * y / 100 - 160 : 0); } };
      setText(s.text); setStand({ s, pdf: o.pdf, ziel: s.ziel });
      void textLesen(s, () => pdf!, () => weg);
      // vorhandene Markierungen (auch aus anderen Programmen) gleich antippbar
      const m = await markerHolen(); if (!weg) { m.modus(null); await m.neu(); neuMalen(); }
    })().catch((e) => { if (!weg) setFehler(String((e as Error)?.message || e)); });
    return () => {
      weg = true; marker?.modus(null); // schließt auch das offene Notizblatt – die Notiz geht noch in diese Sitzung
      const s = sitzungen.get(k); if (s) s.neu = undefined;
      if (aktuell?.s.k === k) aktuell = null;
      setModusStand(null); document.documentElement.removeAttribute("data-pm-modus");
      void (marker?.ruhe() || Promise.resolve()).then(() => s?.kette).then(() => { if (s) gehoert.set(k, { von: s.von, ziel: s.ziel }); sitzungen.delete(k); return pdf?.destroy(); }).catch(() => {});
    };
  }, [zeige]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Textschicht aller Seiten nacheinander lesen (für die Suche) – ohne Texterkennung. */
  const textLesen = async (s: Sitzung, pdf: () => PdfDok, weg: () => boolean) => {
    for (let i = 0; i < s.seiten.length; i++) {
      if (weg()) return; if (s.text[i]) continue;
      const st = await textDerSeite(pdf(), i).catch(() => [] as Stueck[]); if (weg()) return;
      if (st.length && !s.text[i]) { s.text = s.text.map((t, j) => (j === i ? { stuecke: st, ocr: false } : t)); }
      if (i % 10 === 9 || i === s.seiten.length - 1) { setText(s.text); await new Promise((ok) => setTimeout(ok, 0)); }
    }
    setText(s.text); setGesehen(true); // erst jetzt steht fest, welche Seiten keinen Text haben
  };
  /** Text einer Seite: Textschicht, sonst wird sie jetzt gelesen (Scan). */
  const holend = useRef(new Map<string, Promise<Stueck[]>>());
  const seitenText = async (s: Sitzung, pdf: PdfDok, i: number, mitErkennung = true): Promise<Stueck[]> => {
    if (s.text[i]) return s.text[i]!.stuecke;
    const key = `${s.k}#${i}`; const da = holend.current.get(key); if (da) return da;
    const lauf = (async () => {
      let st = await textDerSeite(pdf, i), ocr = false;
      if (!st.length && mitErkennung) { setLiest((l) => l || { seite: i + 1, n: 0 }); try { st = await seiteErkennen(pdf, i); ocr = true; } finally { setLiest((l) => (l && l.n === 0 ? null : l)); } }
      if (st.length || ocr) { s.text = s.text.map((t, j) => (j === i ? { stuecke: st, ocr } : t)); setText(s.text); }
      return st;
    })().finally(() => holend.current.delete(key));
    holend.current.set(key, lauf); return lauf;
  };
  const standRef = useRef(stand); standRef.current = stand;
  const stueckeRef = useRef<(i: number) => Promise<Stueck[]>>(async () => []);
  stueckeRef.current = async (i) => { const x = standRef.current; if (!x) throw new Error("Das Dokument wird gerade geladen."); return seitenText(x.s, x.pdf, i); };
  const ohneText = !gesehen ? 0 : text.filter((t) => !t).length, halt = useRef(false);
  const allesErkennen = async () => {
    const x = standRef.current; if (!x || liest) return; halt.current = false; const s = x.s, n = s.seiten.length;
    try { for (let i = 0; i < n && !halt.current; i++) { if (s.text[i] || standRef.current?.s !== s) continue; setLiest({ seite: i + 1, n }); await seitenText(s, standRef.current!.pdf, i); } melden(halt.current ? "Texterkennung angehalten – Gelesenes bleibt." : "Text erkannt – jetzt durchsuchbar und markierbar."); }
    catch (e) { melden(`Texterkennung ging nicht: ${(e as Error).message}`); } finally { setLiest(null); }
  };

  // ---------- Schließen (Zurück-Taste, Esc, Pfeil) ----------
  const zu = useCallback(() => { if ((history.state as { dok?: boolean } | null)?.dok) history.back(); else dokumentOeffnen(""); }, []);
  useEffect(() => {
    history.pushState({ ...(history.state || {}), dok: true }, "");
    const h = () => { if (!(history.state as { dok?: boolean } | null)?.dok) dokumentOeffnen(""); };
    window.addEventListener("popstate", h); document.body.classList.add("dok-offen");
    return () => { window.removeEventListener("popstate", h); document.body.classList.remove("dok-offen"); };
  }, []);

  // ---------- Markieren ----------
  const setModus = async (m: Modus) => { const x = await markerHolen(); x.modus(m); setModusStand(m); if (m === "radieren") melden("Markierung antippen – sie wird entfernt."); neuMalen();
    if (m && standRef.current && m !== "radieren") void stueckeRef.current(jetzt.current).catch(() => {}); }; // Text der sichtbaren Seite schon einmal holen
  const jetzt = useRef(0);
  const gruppeWaehlen = (g: Gruppe) => { const neu = gruppe === g ? null : g; setGruppe(neu); setFilterAuf(false); setHinweis(null); if (neu === "markieren") void setModus("markieren"); else if (modus) void setModus(null); };
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key !== "Escape" || document.querySelector(".pm-blatt")) return; e.preventDefault(); if (filterAuf) setFilterAuf(false); else if (gruppe) gruppeWaehlen(null); else zu(); }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); });
  // Gesten des Lesers (Doppeltipp = Zoom) nicht auslösen, solange ein Werkzeug auf der Seite arbeitet
  useEffect(() => {
    const b = wurzel.current?.querySelector(".pl-band"); if (!b || !stand) return;
    const still = (e: Event) => { if (modus && (e.target as HTMLElement).closest?.(".pm-lage")) e.stopPropagation(); };
    const arten = ["pointerdown", "pointerup", "dblclick"]; arten.forEach((a) => b.addEventListener(a, still));
    marker?.zeichnen(); return () => arten.forEach((a) => b.removeEventListener(a, still));
  });

  // ---------- Leser ----------
  const pdf = stand?.pdf || null, verborgen = marker?.verborgen().length || 0;
  const zeichne = useCallback((i: number, c: HTMLCanvasElement, breite: number) => pdf ? seiteZeichnen(pdf, i, c, breite, verborgen > 0) : Promise.resolve(), [pdf, verborgen, ausgeblendet]); // eslint-disable-line react-hooks/exhaustive-deps
  const minis = useMinis(pdf, stand?.s.k || "", gruppe === "seiten" || gruppe === "zusammen" || window.innerWidth > 700);
  const leserSeiten: LeserSeite[] = useMemo(() => (stand?.s.seiten || []).map((s, i) => ({ verhaeltnis: s.h / s.w, miniatur: minis[i], zeilen: text[i] ? zeilenAus(text[i]!.stuecke) : null })), [stand, text, minis]);

  // ---------- Seiten ----------
  const [schritt, setSchritt] = useState<{ vor: Uint8Array; nach: Uint8Array; text: Array<SeitenText | null> } | null>(null);
  const seitenAendern = async (plan: SeitenPlan, was: string) => {
    const x = standRef.current; if (!x || arbeit) return; setArbeit(was);
    try {
      await marker?.ruhe(); const s = x.s, vor = s.bytes, tv = s.text, nach = await seitenOrdnen(vor, plan), tn = textOrdnen(tv, plan);
      s.text = tn; try { await ablegen(s, nach, vor, textAus(tn)); } catch (e) { s.text = tv; throw e; }
      setGesehen(false); setText(tn); setSchritt({ vor, nach, text: tv }); void textLesen(s, () => standRef.current!.pdf, () => standRef.current?.s !== s); await marker?.neu();
      melden(was, () => void zurueck({ vor, nach, text: tv }));
    } catch (e) { melden(`Nicht geändert: ${(e as Error).message}`); } finally { setArbeit(""); }
  };
  const zurueck = async (w: NonNullable<typeof schritt>) => {
    const x = standRef.current; if (!x) return; await marker?.ruhe();
    if (x.s.bytes !== w.nach) { melden("Seitdem wurde etwas geändert – „Rückgängig“ passt nicht mehr, nichts geändert."); setSchritt(null); return; }
    const tn = x.s.text; x.s.text = w.text;
    try { await ablegen(x.s, w.vor, w.nach, textAus(w.text)); setText(w.text); setSchritt(null); await marker?.neu(); melden("Seiten zurückgesetzt."); } catch (e) { x.s.text = tn; melden(`Nicht geändert: ${(e as Error).message}`); }
  };

  // ---------- Zusammenführen ----------
  const [zf, setZf] = useState<ZfEintrag[]>([]), [zfName, setZfName] = useState<{ name: string; datei: File } | null>(null);
  const [andere, setAndere] = useState<Record<string, { name: string; bytes: Uint8Array; seiten: number; bilder: string[] }>>({});
  const quelleDazu = async (p: string) => {
    const d = z.dateien.find((x) => x.pfad === p); if (!d) return; setArbeit("PDF wird geholt …");
    try {
      let q = andere[p];
      if (!q) { const b = await z.original(p); if (!b) throw new Error(z.warumNicht(p)); const bytes = new Uint8Array(await b.arrayBuffer()), o = await pdfOeffnen(bytes); q = { name: d.name, bytes, seiten: o.pdf.numPages, bilder: await miniBilder(o.pdf, 40) }; void o.pdf.destroy(); const neu = q; setAndere((a) => ({ ...a, [p]: neu })); }
      setZf((l) => zfDazu(l, Array.from({ length: q.seiten }, (_, i) => ({ qKey: p, seite: i, name: d.name }))));
    } catch (e) { melden(`„${d.name}“ ließ sich nicht dazulegen: ${(e as Error).message}`); } finally { setArbeit(""); }
  };
  const zfAblegen = (zug: ZfZug, vorId: string | null) => {
    if (zug.art === "eintrag") { setZf((l) => zfVerschieben(l, zug.id, vorId)); return; }
    const n = zug.qKey === DIES ? stand?.s.seiten.length || 0 : andere[zug.qKey]?.seiten || 0, wie = zug.qKey === DIES ? name : andere[zug.qKey]?.name || "";
    setZf((l) => zfDazu(l, (zug.art === "seite" ? [zug.seite] : Array.from({ length: n }, (_, i) => i)).map((seite) => ({ qKey: zug.qKey, seite, name: wie })), vorId));
  };
  const zusammenfuehren = async () => {
    if (!stand) return; setArbeit("Wird zusammengeführt …");
    try {
      await marker?.ruhe();
      const b = await seitenZusammenfuegen({ [DIES]: stand.s.bytes, ...Object.fromEntries(Object.entries(andere).map(([k, q]) => [k, q.bytes])) }, zf, await pdfLibLaden(), STAPEL_PROGRAMM);
      const wie = `${name.replace(/( – zusammengeführt)?\.pdf$/i, "")} – zusammengeführt.pdf`, f = new File([b as BlobPart], wie, { type: "application/pdf" });
      await z.einlesenAus({ art: "auswahl", name: "Zusammengeführt", dateien: async () => [{ pfad: wie, name: wie, geaendert: 0, groesse: b.length, lesen: async () => b }] }, true, { direkt: true, still: true });
      setZfName({ name: wie, datei: f }); setZf([]); melden(`„${wie}“ steht in der Liste.`);
    } catch (e) { melden(`Zusammenführen ging nicht: ${(e as Error).message}`); } finally { setArbeit(""); }
  };

  const teilen = async (f?: File) => {
    await marker?.ruhe(); const x = f || (stand && new File([datei ? await fuerDraussen(datei, new Blob([stand.s.bytes as BlobPart])) : stand.s.bytes as BlobPart], /\.pdf$/i.test(name) ? name : `${name}.pdf`, { type: "application/pdf" })); if (!x) return;
    const nav = navigator as Navigator & { canShare?: (o: { files: File[] }) => boolean };
    try { if (nav.canShare?.({ files: [x] })) { await nav.share({ files: [x], title: x.name }); return; } } catch (e) { if ((e as Error).name === "AbortError") return; }
    const u = URL.createObjectURL(x), a = document.createElement("a"); a.href = u; a.download = x.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  };
  const druckenJetzt = async () => { if (!stand) return; await marker?.ruhe(); const g = await drucken({ pfad: zeige, name, art: "pdf", holen: async () => new Blob([stand.s.bytes as BlobPart]) }); if (g) melden(g); };

  // ---------- Oberfläche ----------
  const istFassung = !!(stand?.ziel || zeige !== von), nSeiten = stand?.s.seiten.length || 0;
  const werkzeuge: Array<{ id: string; wort: string; symbol: ReactNode; an?: boolean; tun: () => void }> = [
    { id: "markieren", wort: "Markieren", symbol: <Highlighter size={16}/>, an: gruppe === "markieren", tun: () => gruppeWaehlen("markieren") },
    ...(ohneText && stand ? [{ id: "text", wort: "Text erkennen", symbol: <ScanText size={16}/>, an: !!liest?.n, tun: () => { if (liest?.n) halt.current = true; else void allesErkennen(); } }] : []),
    { id: "seiten", wort: "Seiten", symbol: <SquareStack size={16}/>, an: gruppe === "seiten", tun: () => gruppeWaehlen("seiten") },
    { id: "zusammen", wort: "Zusammenführen", symbol: <Layers size={16}/>, an: gruppe === "zusammen", tun: () => gruppeWaehlen("zusammen") },
    { id: "teilen", wort: "Teilen", symbol: <Share2 size={16}/>, tun: () => void teilen() },
    { id: "drucken", wort: "Drucken", symbol: <Printer size={16}/>, tun: () => void druckenJetzt() },
  ];
  const bildVon = (e: ZfEintrag) => (e.qKey === DIES ? minis[e.seite] : andere[e.qKey]?.bilder[e.seite]);
  const [lage, setLage] = useState<Lage>(lageLesen);
  useEffect(() => { let k = klasse(); const h = () => { if (klasse() !== k) { k = klasse(); setLage(lageLesen()); } }; window.addEventListener("resize", h); return () => window.removeEventListener("resize", h); }, []);

  return <div className="dok" ref={wurzel} role="dialog" aria-modal="true" aria-label={name} data-dokument={zeige} data-dok-ziel={stand?.ziel || undefined}>
    <header className="dok-kopf">
      <button type="button" className="icon-button" onClick={zu} aria-label="Zurück zur Liste" title="Zurück zur Liste" data-dok-zu><ArrowLeft size={18}/></button>
      <strong className="dok-name" title={name}>{name}</strong>
      {stand && <span className={`badge ${istFassung ? "du" : ""}`} data-dok-stand={istFassung ? "fassung" : "original"}>{istFassung ? "Fassung" : "Original"}</span>}
      {letzte && zeige === von && !stand?.ziel && <button type="button" className="text-link" onClick={() => setZeige(letzte)} data-dok-fassung>Fassung zeigen</button>}
      {istFassung && z.dateien.some((d) => d.pfad === von) && <button type="button" className="text-link" onClick={() => setZeige(von)} data-dok-original>Original zeigen</button>}
      <Info titel="Dokument" punkte={["Dein Original bleibt immer, wie es ist. Mit der ersten Änderung entsteht „… – bearbeitet“ als eigene Datei in der Liste; alles Weitere kommt dort hinein.", "Die Fassung liegt in der App, bis du sie übergibst oder teilst. In die Akte geht sie erst, wenn du sie in der Liste bestätigst.", "Markieren: Farbe wählen und mit Finger oder Maus über die Wörter ziehen. Eine Markierung antippen ändert Farbe, Notiz oder entfernt sie.", "Die Werkzeugleiste lässt sich am Griff nach links, rechts oder unten ziehen."]}/>
    </header>
    <PdfWarnung/>
    {fehler ? <p className="dok-fehler" role="alert" data-dok-fehler>{fehler}</p> : !stand ? <p className="dok-fehler leise" role="status" data-dok-laedt>Dokument wird geöffnet …</p> :
    <div className="dok-koerper" data-leiste={lage.seite} data-zusammen={gruppe === "zusammen" || undefined}>
      <div className="dok-mitte">
        <div className="dok-leser" hidden={gruppe === "seiten"}>
          <PdfLeser seiten={leserSeiten} zeichne={zeichne} steuerung={leser} onSeite={(i) => { jetzt.current = i; }}
            seitenZusatz={gruppe !== "zusammen" ? undefined : (i) => <span className="zf-seite-knoepfe">
              <span className="zf-griff" onPointerDown={(e) => bausteine.WFPZiehen.anfangen(e.nativeEvent, `Seite ${i + 1}`, (ziel, unter, _x, y) => { if (ziel?.dataset.zfZiel === "container") zfAblegen({ art: "seite", qKey: DIES, seite: i }, bausteine.WFPZiehen.zielVor(unter, y)); })} title="In den Container ziehen (Finger: lange drücken)" data-dok-seite-griff={i}><GripVertical size={16} aria-hidden="true"/></span>
              <button type="button" className="icon-button" onClick={() => zfAblegen({ art: "seite", qKey: DIES, seite: i }, null)} aria-label={`Seite ${i + 1} dazulegen`} title="Dazulegen" data-dok-seite-dazu={i}><Plus size={16}/></button></span>}/>
        </div>
        {gruppe === "seiten" && <SeitenRaster n={nSeiten} minis={minis} seiten={stand.s.seiten} arbeit={!!arbeit} aendern={seitenAendern} zurueck={schritt ? () => void zurueck(schritt) : undefined}/>}
        {gruppe === "markieren" && marker && <div className="dok-unter" role="toolbar" aria-label="Markieren" data-dok-unter>
          {bausteine.WFPMarkieren.FARBEN.map((f) => <button key={f.name} type="button" className="dok-farbe" style={{ background: f.css }} aria-label={f.name} title={f.name} aria-pressed={modus === "markieren" && marker!.farbe() === f.name} onClick={() => { marker!.farbe(f.name); void setModus("markieren"); }} data-dok-farbe={f.name}/>)}
          <Werkzeug wort="Unterstreichen" id="unterstreichen" an={modus === "markieren" && marker.unterstreichen()} tun={() => { marker!.unterstreichen(!marker!.unterstreichen()); void setModus("markieren"); }}><Underline size={16}/></Werkzeug>
          <Werkzeug wort="Radieren" id="radieren" an={modus === "radieren"} tun={() => void setModus(modus === "radieren" ? "markieren" : "radieren")}><Eraser size={16}/></Werkzeug>
          <Werkzeug wort="Notiz" id="notiz" an={modus === "notiz"} tun={() => void setModus(modus === "notiz" ? "markieren" : "notiz")}><StickyNote size={16}/></Werkzeug>
          <Werkzeug wort="Text kopieren" id="kopieren" an={modus === "kopieren"} tun={() => void setModus(modus === "kopieren" ? "markieren" : "kopieren")}><Copy size={16}/></Werkzeug>
          <Werkzeug wort="Filtern und springen" id="filter" an={filterAuf || verborgen > 0} tun={() => setFilterAuf(!filterAuf)}><Filter size={16}/></Werkzeug>
          <Werkzeug wort="Rückgängig" id="rueck" tun={() => void marker!.rueckgaengig()}><Undo2 size={16}/></Werkzeug>
        </div>}
        {filterAuf && marker && <FilterKasten m={marker} zu={() => setFilterAuf(false)} geaendert={neuMalen}/>}
        {(liest || arbeit) && <p className="dok-status" role="status" data-dok-status>{arbeit || (liest!.n ? `Text wird erkannt … Seite ${liest!.seite} von ${liest!.n}` : `Text der Seite ${liest!.seite} wird erkannt …`)}{liest?.n ? <button type="button" className="text-link" onClick={() => { halt.current = true; }}>Anhalten</button> : null}</p>}
        {hinweis && <p className="dok-hinweis" role="status" data-dok-hinweis><span>{hinweis.text}</span>{hinweis.rueck && <button type="button" onClick={() => { const r = hinweis.rueck!; setHinweis(null); r(); }} data-rueckgaengig>Rückgängig</button>}</p>}
      </div>
      {gruppe === "zusammen" && <div className="dok-zusammen">
        <PdfWahl z={z} ohne={[...Object.keys(andere), stand.ziel || zeige]} waehlen={(p) => void quelleDazu(p)}/>
        <ZusammenContainer eintraege={zf} bild={bildVon} quellen={[{ qKey: DIES, name, seiten: nSeiten }, ...Object.entries(andere).map(([qKey, q]) => ({ qKey, name: q.name, seiten: q.seiten }))]}
          onAblegen={zfAblegen} onVerschieben={(id, vor) => setZf((l) => zfVerschieben(l, id, vor))} onEntfernen={(id) => setZf((l) => zfEntfernen(l, id))}
          onAnsehen={(e) => { if (e.qKey === DIES) leser.current?.zuSeite(e.seite); }} onZusammenfuehren={() => void zusammenfuehren()} onSchliessen={() => gruppeWaehlen(null)}
          onTeilen={zfName ? () => void teilen(zfName.datei) : undefined} arbeit={!!arbeit} ergebnis={zfName?.name || null}/>
      </div>}
      <Leiste lage={lage} setLage={(l) => { setLage(l); lageMerken(l); }} werkzeuge={werkzeuge}/>
    </div>}
  </div>;
}

function Werkzeug({ wort, id, an, tun, children }: { wort: string; id: string; an?: boolean; tun: () => void; children: ReactNode }) {
  return <button type="button" className="icon-button dok-w" aria-label={wort} title={wort} aria-pressed={an} onClick={tun} data-dok-werkzeug={id}>{children}</button>;
}

/** Schwebende Werkzeugleiste: Griff ziehen (ab 6 px) heftet an, Doppeltipp = Platz ab Werk. */
function Leiste({ lage, setLage, werkzeuge }: { lage: Lage; setLage: (l: Lage) => void; werkzeuge: Array<{ id: string; wort: string; symbol: ReactNode; an?: boolean; tun: () => void }> }) {
  const el = useRef<HTMLDivElement>(null), [zieht, setZieht] = useState<{ x: number; y: number } | null>(null), tipp = useRef(0);
  const anfangen = (e: React.PointerEvent) => {
    if (e.button > 0) return; const L = el.current!.getBoundingClientRect(), K = el.current!.parentElement!.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; let an = false;
    const bewegt = (m: PointerEvent) => { if (!an && Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return; an = true; m.preventDefault(); setZieht({ x: L.left + m.clientX - x0, y: L.top + m.clientY - y0 }); };
    const los = (m: PointerEvent) => {
      weg(); setZieht(null);
      if (an && m.type === "pointerup") { const unten = m.clientY > K.bottom - Math.min(90, K.height / 5); setLage({ ...lage, seite: unten ? "u" : m.clientX < K.left + K.width / 2 ? "l" : "r", y: Math.max(0, Math.round(L.top + m.clientY - y0 - K.top)) }); }
      else if (!an) { const t = Date.now(); if (t - tipp.current < 350) { try { localStorage.removeItem(LAGE_KEY); } catch { /* gilt gleich */ } setLage(lageLesen()); } tipp.current = t; }
    };
    const weg = () => { window.removeEventListener("pointermove", bewegt); window.removeEventListener("pointerup", los); window.removeEventListener("pointercancel", los); };
    window.addEventListener("pointermove", bewegt, { passive: false }); window.addEventListener("pointerup", los); window.addEventListener("pointercancel", los);
  };
  return <div ref={el} className={`dok-leiste${lage.zu ? " zu" : ""}${zieht ? " zieht" : ""}`} role="toolbar" aria-label="Werkzeuge" data-dok-leiste={lage.seite} data-zu={lage.zu || undefined}
    style={zieht ? { position: "fixed", left: zieht.x, top: zieht.y, zIndex: 5 } : lage.seite === "u" ? undefined : { marginTop: `min(${lage.y}px, max(0px, 100% - 17rem))` }}>
    <span className="dok-griff" onPointerDown={anfangen} title="Ziehen: links, rechts oder unten anheften. Doppeltipp: Platz ab Werk" data-dok-griff>{lage.seite === "u" ? <GripVertical size={16} aria-hidden="true"/> : <GripHorizontal size={16} aria-hidden="true"/>}</span>
    {!lage.zu && werkzeuge.map((w) => <button key={w.id} type="button" className="dok-knopf" aria-pressed={w.an} aria-label={w.wort} title={w.wort} onClick={w.tun} data-dok-gruppe={w.id}>{w.symbol}<span>{w.wort}</span></button>)}
    <button type="button" className="dok-knopf dok-klapp" onClick={() => setLage({ ...lage, zu: !lage.zu })} aria-expanded={!lage.zu} aria-label={lage.zu ? "Werkzeuge zeigen" : "Werkzeuge einklappen"} title={lage.zu ? "Werkzeuge zeigen" : "Einklappen"} data-dok-klapp>{lage.zu ? <PanelRightOpen size={16}/> : <PanelRightClose size={16}/>}</button>
  </div>;
}

/** Je Farbe zeigen/ausblenden (nur Anzeige), Zahl, springen, alle dieser Art entfernen. */
function FilterKasten({ m, zu, geaendert }: { m: Marker; zu: () => void; geaendert: () => void }) {
  const n = m.zaehlen(), aus = m.verborgen(), farbe = (k: string) => bausteine.WFPMarkieren.FARBEN.find((f) => f.name === k)?.css;
  const loeschen = (p: Promise<unknown>) => void p.then(geaendert);
  return <div className="dok-filter" role="dialog" aria-label="Markierungen filtern" data-dok-filter>
    <div className="dok-filter-kopf"><b>Markierungen</b><button type="button" className="icon-button dok-w" onClick={zu} aria-label="Schließen" data-dok-filter-zu><X size={16}/></button></div>
    {m.KATEGORIEN.map((k) => <div key={k} className="dok-filter-zeile" data-dok-filter-kat={k}>
      <label><input type="checkbox" checked={!aus.includes(k)} onChange={(e) => { m.filter(k, e.target.checked); geaendert(); }}/><i style={{ background: farbe(k) || "#fff" }} aria-hidden="true"/><span>{k}</span><small data-dok-filter-n>{n[k]}</small></label>
      <button type="button" className="icon-button dok-w" disabled={!n[k]} onClick={() => m.springen(k, -1)} aria-label={`${k}: vorige`} title="Vorige"><ChevronUp size={16}/></button>
      <button type="button" className="icon-button dok-w" disabled={!n[k]} onClick={() => m.springen(k, 1)} aria-label={`${k}: nächste`} title="Nächste" data-dok-filter-runter><ChevronDown size={16}/></button>
      <button type="button" className="icon-button dok-w" disabled={!n[k]} onClick={() => loeschen(m.farbeLoeschen(k))} aria-label={`${k}: alle entfernen`} title="Alle dieser Art entfernen (mit Rückgängig)" data-dok-filter-weg><Trash2 size={16}/></button></div>)}
    <button type="button" className="text-link" disabled={!m.marken.length} onClick={() => loeschen(m.alleLoeschen())} data-dok-filter-alle>Alle Markierungen entfernen</button>
  </div>;
}

/** Seiten als Raster: halten und ziehen ordnet um, drehen, entfernen – jede Änderung mit „Rückgängig“. */
function SeitenRaster({ n, minis, seiten, arbeit, aendern, zurueck }: { n: number; minis: string[]; seiten: SeitenInfo[]; arbeit: boolean; aendern: (p: SeitenPlan, was: string) => Promise<void>; zurueck?: () => void }) {
  const Z = bausteine.WFPZiehen, plan = (): SeitenPlan => Array.from({ length: n }, (_, i) => ({ quelle: i }));
  const setze = (i: number, vor: number) => { const p = plan(), [x] = p.splice(i, 1), ziel = vor > i ? vor - 1 : vor; if (ziel === i || ziel < 0 || ziel > p.length) return; p.splice(ziel, 0, x); void aendern(p, `Seite ${i + 1} steht jetzt an Stelle ${ziel + 1}.`); };
  return <div className="dok-raster" data-dok-raster>
    <p className="leise dok-raster-kopf"><span>Halten und ziehen ordnet um.</span>{zurueck && <button type="button" className="text-link" onClick={zurueck} data-dok-seiten-rueck>Rückgängig</button>}</p>
    <ol data-zf-ziel="raster">{seiten.map((s, i) => <li key={i} data-zf-id={String(i)} data-dok-seite={i} tabIndex={0} aria-label={`Seite ${i + 1} von ${n}`}
      onPointerDown={(e) => { if (arbeit || (e.target as HTMLElement).closest("button")) return; Z.anfangen(e.nativeEvent, `Seite ${i + 1}`, (ziel, unter, x, y) => { if (ziel?.dataset.zfZiel !== "raster") return; const v = Z.zielVor(unter, y, x, true); setze(i, v === null ? n : Number(v)); }, { quer: true }); }}
      onKeyDown={(e) => { if (!e.altKey || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); setze(i, e.key === "ArrowLeft" ? i - 1 : i + 2); }}>
      <span className="dok-mini" style={{ aspectRatio: `${s.w} / ${s.h}` }}>{minis[i] && <img src={minis[i]} alt="" draggable={false}/>}</span>
      <span className="dok-seite-fuss"><b>{i + 1}</b>
        <button type="button" className="icon-button dok-w" disabled={arbeit} onClick={() => { const p = plan(); p[i].dreh = 90; void aendern(p, `Seite ${i + 1} gedreht.`); }} aria-label={`Seite ${i + 1} drehen`} title="Drehen" data-dok-drehen={i}><RotateCw size={15}/></button>
        <button type="button" className="icon-button dok-w" disabled={arbeit || n < 2} onClick={() => void aendern(plan().filter((x) => x.quelle !== i), `Seite ${i + 1} entfernt.`)} aria-label={`Seite ${i + 1} entfernen`} title={n < 2 ? "Eine Seite muss bleiben" : "Entfernen"} data-dok-seite-weg={i}><Trash2 size={15}/></button></span>
    </li>)}</ol>
  </div>;
}

/** Weiteres PDF aus der Liste des Organizers dazulegen. */
function PdfWahl({ z, ohne, waehlen }: { z: AppZustand; ohne: string[]; waehlen: (p: string) => void }) {
  const [auf, setAuf] = useState(false), [frage, setFrage] = useState("");
  const f = frage.trim().toLocaleLowerCase("de"), alle = z.dateien.filter((d) => d.art === "pdf" && !d.auffaellig && !ohne.includes(d.pfad) && !d.pfad.includes(" › ") && (!f || d.name.toLocaleLowerCase("de").includes(f)));
  return <div className="dok-pdfwahl">
    <button type="button" className="button klein" aria-expanded={auf} onClick={() => setAuf(!auf)} data-dok-pdf-waehlen><Plus size={15}/>PDF</button>
    {auf && <div className="dok-pdfliste" data-dok-pdfliste><input type="search" value={frage} onChange={(e) => setFrage(e.target.value)} placeholder="PDF suchen" aria-label="PDF suchen"/>
      {alle.length ? <ul>{alle.slice(0, 30).map((d) => <li key={d.pfad}><button type="button" title={d.name} onClick={() => { setAuf(false); setFrage(""); waehlen(d.pfad); }} data-dok-pdf={d.pfad}>{ohneEndung(d.name)}</button></li>)}</ul> : <p className="leise">Kein weiteres PDF in der Liste.</p>}</div>}
  </div>;
}

// ---------- Kleine Seitenbilder ----------
async function miniBilder(pdf: PdfDok, hoechstens: number, je?: (i: number, u: string) => boolean): Promise<string[]> {
  const aus: string[] = [], c = document.createElement("canvas");
  for (let i = 0; i < Math.min(pdf.numPages, hoechstens); i++) { try { await seiteZeichnen(pdf, i, c, 200); aus[i] = c.toDataURL("image/jpeg", 0.7); } catch { aus[i] = ""; } if (je && !je(i, aus[i])) break; await new Promise((ok) => setTimeout(ok, 0)); }
  return aus;
}
function useMinis(pdf: PdfDok | null, k: string, noetig: boolean): string[] {
  const [b, setB] = useState<{ k: string; l: string[] }>({ k: "", l: [] });
  useEffect(() => {
    if (!pdf || !noetig) return; let weg = false;
    const t = setTimeout(() => void miniBilder(pdf, 400, (i, u) => { if (weg) return false; setB((a) => { const l = a.k === k ? a.l.slice(0, pdf.numPages) : []; l[i] = u; return { k, l }; }); return true; }), b.k === k ? 400 : 0);
    return () => { weg = true; clearTimeout(t); };
  }, [pdf, noetig]); // eslint-disable-line react-hooks/exhaustive-deps
  return b.k === k ? b.l : [];
}
