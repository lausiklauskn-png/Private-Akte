/**
 * Werkzeug „Stapel prüfen“ im Datei-Organizer – Verhalten und Texte wie in der Familienakte (app/stapel-pruefen.tsx, Bausitzung L):
 *  1 Wählen (PDF, Ordner oder PDFs aus dem Bestand) · 2 Trennen (Scrollband wie ein PDF-Leser: Trennlinien – durchgezogen = Trennblatt,
 *  gestrichelt = Vorschlag –, Tipp in den Spalt = Schnitt, „nächste unsichere“, Seiten weglassen, unsichere Wörter prüfen) ·
 *  3 Einordnen (je Brief Bereich, Titel, Datum, Absender, Termin mit Textstelle; „Stimmt“) · 4 Ablegen (Briefe in den Bestand des
 *  Organizers, bestätigte Termine als Frist; optional lesbare Kopie je Brief). Nichts wird ohne Bestätigung geschnitten oder abgelegt.
 *  Lesen, Texterkennung, Trennen und Vorschläge laufen vorher im Hintergrund (src/stapel.ts) – Meldung „n Briefe bereit zum Prüfen“.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronLeft, ChevronRight, FileText, Folder, Printer, RefreshCw, RotateCw, Scissors, Trash2, Undo2, X } from "lucide-react";
import { teileAusSchnitten, teilName, unsichereZahl } from "../lib/stapel-kern/erkennung.ts";
import { eindeutigerName, lesbareKopie, lesbarName, nameSaeubern, type LesbarPdfLib } from "../lib/stapel-kern/lesbar.ts";
import { KATEGORIEN } from "../lib/kategorien.ts";
import { Info } from "./ui.tsx";
import type { AppZustand } from "./app.tsx";
import { drucken } from "./drucken.ts";
import { wertHolen, wertMerken } from "./zustand.ts";
import {
  auftragGemerkt, auftragVergessen, analyseVergessen, briefVorschlag, hintergrundAbbrechen, hintergrundHoeren, hintergrundStand, hintergrundStarten, hintergrundUebernehmen, hintergrundVerwerfen,
  pdfLibLaden, seitenZahl, stapelAbbrechen, stapelAlleRichtig, stapelKorrigieren, stapelLesen, stapelSeiteZeichnen, stapelVergessen, stapelZerlegen, teilText,
  type BriefVorschlag, type HintergrundStand, type StapelAnalyse, type StapelQuelle,
} from "./stapel.ts";

export const TRENNBLATT_PDF = "trennblatt-datei-organizer.pdf";
export const STAPEL_HILFE = [
  "1 Wählen: ein PDF vom Scanner (auch mehrere), einen ganzen Ordner (alle PDFs darin, auch 30 und mehr) oder PDFs, die schon im Organizer liegen.",
  "Masse: gelesen wird jede Seite, Seite für Seite, ohne Grenze. „Abbrechen“ hält an – gelesene Seiten bleiben gemerkt, beim nächsten Mal geht es dort weiter. „Alle übrigen übernehmen“ nimmt bei vielen PDFs den Vorschlag, ohne jedes einzeln anzusehen. Am Handy läuft es mit einer Meldung in der Leiste weiter, auch wenn der Bildschirm ausgeht.",
  "Im Hintergrund vorbereiten: Lesen, Texterkennung, Trennen und Vorschläge laufen ohne offenes Fenster weiter – du kannst im Organizer weiterarbeiten. Ist alles bereit, kommt die Meldung „n Briefe bereit zum Prüfen“; „Prüfen“ öffnet hier bei Schritt 2. Abgelegt wird erst nach deiner Bestätigung.",
  "2 Trennen: Mit Trennblatt (sicher): „Trennblatt drucken“, einseitig ausdrucken und beim Scannen zwischen zwei Briefe legen – der Organizer erkennt es am QR-Code, schneidet dort und lässt das Blatt weg. Ohne Trennblatt liest der Organizer jede Seite auf dem Gerät und schlägt Schnitte vor („Seite 1 von 2“, Anrede, Anschrift, Datum, Betreff, Gruß) – das kann irren, bitte prüfen. Ein Tipp zwischen zwei Seiten setzt oder entfernt einen Schnitt.",
  "Durchblättern wie in einem PDF-Leser: die Seiten stehen groß untereinander, zwischen den Briefen eine Linie mit „Brief 3 · Absender · Datum“ (durchgezogen = Trennblatt, gestrichelt = Vorschlag, Grund hinter ⓘ). „nächste unsichere“ springt zum nächsten Vorschlag.",
  "Seiten weglassen: der Mülleimer an einer Seite lässt sie weg (Rückgängig daneben). Leere und fast leere Seiten, Trennblätter und doppelt eingezogene Seiten sind schon grau vorgeschlagen. Weggelassenes kommt nicht in die Briefe; die Original-Datei bleibt unverändert. Drehen (↻) dreht die Seite auch in der Ablage.",
  "Unsichere Wörter: was die Texterkennung nicht sicher lesen konnte, ist gelb markiert. Tippen öffnet das Wort: ändern und ✓, oder „Stimmt“, × schließt. „nächstes“ springt weiter, „Alle als richtig“ nimmt alle Markierungen weg. Korrekturen gelten für Einordnung, Suche und die lesbare Kopie; das Bild der Seite bleibt.",
  "3 Einordnen: je Brief ein Vorschlag – Bereich, Titel, Datum, Absender und ein erkannter Termin mit Textstelle. Alles änderbar; „Stimmt“ je Brief oder „Alle bestätigen“; „nur unsichere“ zeigt, was genauer anzusehen ist.",
  "4 Ablegen: bestätigte Briefe kommen in den Organizer (bei einem Ordner am PC als Datei in den Unterordner „Stapel“), angehakte Termine als Frist. Nicht Bestätigtes wird nicht abgelegt.",
  "Lesbare Kopie: „Zusätzlich als lesbare Kopie speichern“ legt je Brief eine normale, durchsuchbare PDF in einen Ordner deiner Wahl (gemerkt), Name z. B. 2026-11-12_DRK_Gutachten.pdf – auf der Karte änderbar. Diese Kopien sind nicht verschlüsselt: nur eigenen Speicher wählen.",
  "Die Original-Datei bleibt unverändert. „Zurückholen“ nimmt die Briefe eines geteilten Stapels wieder aus dem Organizer. Nichts geht ins Netz.",
];
export const KOPIE_HINWEIS = "Diese Kopien sind nicht verschlüsselt – Ordner nur auf eigenem Speicher wählen (z. B. SD-Karte, SSD, USB-Stick), nicht in einer fremden Cloud.";
const SCHRITTE = ["Wählen", "Trennen", "Einordnen", "Ablegen"] as const;
const deutsch = (d: string | null | undefined) => { const m = String(d || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}.${m[2]}.${m[1]}` : "–"; };
const istPdf = (f: Pick<File, "name" | "type">) => /\.pdf$/i.test(f.name) || f.type === "application/pdf";
const ALLGEMEIN = ["Unklar", "Sonstiges"];

// ---------- Fenster öffnen (von der Ordner-Seite und aus der Meldung) ----------
let offen = false; const offenHoerer = new Set<() => void>();
export function stapelPruefenOeffnen() { offen = true; offenHoerer.forEach((h) => h()); }
const offenSetzen = (w: boolean) => { offen = w; offenHoerer.forEach((h) => h()); };
const offenHoeren = (h: () => void) => { offenHoerer.add(h); return () => { offenHoerer.delete(h); }; };

// ---------- Beim Öffnen eines Ordners gleich vorbereiten (ab Werk an) ----------
const AUTO = "do-stapel-auto";
export const stapelAutoAn = () => { try { return localStorage.getItem(AUTO) !== "aus"; } catch { return true; } };
export const stapelAutoSetzen = (an: boolean) => { try { localStorage.setItem(AUTO, an ? "an" : "aus"); } catch { /* nur diese Sitzung */ } };

// ---------- Lesbare Kopie: Wahl und Ordner gemerkt ----------
type KopieWahl = { an: boolean; uhrzeit: boolean; ordner: string | null };
const KOPIE = "do-lesbare-kopie-v1";
const kopieWahlLesen = (): KopieWahl => { try { return { an: false, uhrzeit: false, ordner: null, ...JSON.parse(localStorage.getItem(KOPIE) || "{}") }; } catch { return { an: false, uhrzeit: false, ordner: null }; } };
const kopieWahlSchreiben = (w: KopieWahl) => { try { localStorage.setItem(KOPIE, JSON.stringify(w)); } catch { /* nur diese Sitzung */ } };
type Ordner = { name: string; getFileHandle: (n: string, o?: { create?: boolean }) => Promise<{ createWritable: () => Promise<{ write: (d: Blob | Uint8Array) => Promise<void>; close: () => Promise<void> }> }>; values?: () => AsyncIterable<{ name: string }>;
  queryPermission?: (o: { mode: string }) => Promise<string>; requestPermission?: (o: { mode: string }) => Promise<string> };
type Waehler = { showDirectoryPicker?: (o?: { mode?: string; id?: string }) => Promise<Ordner> };
export const kopieMoeglich = () => typeof (window as unknown as Waehler).showDirectoryPicker === "function";
let kopieOrdner: Ordner | null = null;
async function kopieOrdnerWaehlen(): Promise<Ordner> { const h = await (window as unknown as Waehler).showDirectoryPicker!({ mode: "readwrite", id: "lesbare-kopie" }); kopieOrdner = h; await wertMerken("lesbare-kopie-ordner", h); return h; }
async function kopieOrdnerOeffnen(): Promise<Ordner | null> {
  if (kopieOrdner) return kopieOrdner;
  const h = await wertHolen<Ordner>("lesbare-kopie-ordner"); if (!h) return null;
  try { if ((await h.queryPermission?.({ mode: "readwrite" })) === "granted" || (await h.requestPermission?.({ mode: "readwrite" })) === "granted") return (kopieOrdner = h); } catch { /* nicht erreichbar */ }
  return null;
}
async function kopienSchreiben(ordner: Ordner, briefe: Array<{ bytes: Uint8Array; name: string; angaben: Parameters<typeof lesbareKopie>[1]; zeilen: Parameters<typeof lesbareKopie>[2] }>): Promise<{ namen: string[]; fehler: string[] }> {
  const lib = await pdfLibLaden() as unknown as LesbarPdfLib; const belegt = new Set<string>(); const namen: string[] = [], fehler: string[] = [];
  try { for await (const e of ordner.values?.() || []) belegt.add(e.name); } catch { /* nur in diesem Lauf eindeutig */ }
  for (const b of briefe) {
    try {
      const bytes = await lesbareKopie(b.bytes, b.angaben, b.zeilen, lib);
      const name = eindeutigerName(b.name, belegt); belegt.add(name);
      const w = await (await ordner.getFileHandle(name, { create: true })).createWritable(); await w.write(bytes); await w.close();
      namen.push(name);
    } catch (e) { fehler.push(`Lesbare Kopie „${b.name}“: ${e instanceof Error ? e.message : "nicht gespeichert"}`); }
  }
  (globalThis as { __lesbareKopien?: string[] }).__lesbareKopien = namen; // für die Probe
  return { namen, fehler };
}

// ---------- Zuletzt geteilte Stapel (für „Zurückholen“) ----------
const GETEILT = "do-stapel-geteilt";
type Geteilt = { stapel: string; zeit: string; pfade: string[] };
const geteiltLesen = (): Geteilt[] => { try { return JSON.parse(localStorage.getItem(GETEILT) || "[]"); } catch { return []; } };
const geteiltSchreiben = (l: Geteilt[]) => { try { localStorage.setItem(GETEILT, JSON.stringify(l.slice(-20))); } catch { /* nur diese Sitzung */ } };

/** Leiste über der Seite: „Im Hintergrund: Seite 37 von 120, Datei 4 von 31“ mit Abbrechen; danach „n Briefe bereit zum Prüfen“ mit „Prüfen“. */
export function StapelLeiste({ z }: { z: AppZustand }) {
  const job = useSyncExternalStore(hintergrundHoeren, hintergrundStand);
  const [, neu] = useState(0); useEffect(() => hintergrundHoeren(() => neu((n) => n + 1)), []);
  const gemerkt = !job ? auftragGemerkt() : null;
  if (!job) {
    if (!gemerkt || gemerkt.fertig >= gemerkt.quellen.length) return null;
    // Nach einem Neustart: angefangener Auftrag (nur Bestand-PDFs lassen sich ohne Auswahl wieder holen)
    const imBestand = gemerkt.quellen.filter((q) => q.pfad && z.dateien.some((d) => d.pfad === q.pfad));
    return <p className="meldung halt stapel-leiste" role="status" data-stapel-angefangen>Stapel prüfen angefangen: {gemerkt.fertig} von {gemerkt.quellen.length} Dateien gelesen. Gelesene Seiten sind gemerkt.
      {imBestand.length > 0 && <> <button type="button" className="text-link" data-stapel-weitermachen onClick={() => stapelStarten(z, gemerkt.quellen.filter((q) => q.pfad && z.dateien.some((d) => d.pfad === q.pfad)).map((q) => ({ ...q })))}>Weitermachen</button></>}
      {" "}<button type="button" className="text-link" data-stapel-verwerfen onClick={() => { auftragVergessen(); neu((n) => n + 1); }}>Verwerfen</button></p>;
  }
  if (job.laeuft) return <p className="meldung stapel-leiste" role="status" data-stapel-hintergrund><RefreshCw size={15} className="spin" aria-hidden="true"/> Stapel prüfen im Hintergrund: {job.text || "wird vorbereitet …"}
    {job.stand && <progress max={job.stand.n} value={job.stand.seite} aria-label="Fortschritt" data-stapel-balken/>}
    {" "}<button type="button" className="text-link" onClick={() => hintergrundAbbrechen()} data-stapel-hg-abbrechen>Abbrechen</button></p>;
  return <p className={`meldung ${job.fehler ? "halt" : ""} stapel-leiste`} role="status" data-stapel-bereit={job.briefe}>
    {job.briefe} {job.briefe === 1 ? "Brief" : "Briefe"} bereit zum Prüfen{job.fehler ? ` · ${job.fehler}` : ""}
    {" "}{job.briefe > 0 && <button type="button" className="button primary klein" onClick={() => stapelPruefenOeffnen()} data-stapel-pruefen-oeffnen>Prüfen</button>}
    {job.angehalten && <> <button type="button" className="text-link" data-stapel-weitermachen onClick={() => { const q = job.quellen; hintergrundVerwerfen(); stapelStarten(z, q); }}>Weitermachen</button></>}
    {" "}<button type="button" className="text-link" onClick={() => hintergrundVerwerfen()} aria-label="Meldung schließen" data-stapel-bereit-weg>Später</button></p>;
}

/** Datei einer Quelle holen (schon gewählt oder aus dem Bestand). */
const holenMit = (z: AppZustand) => async (q: StapelQuelle): Promise<File | null> => {
  if (q.file) return q.file;
  if (!q.pfad) return null;
  const b = await z.original(q.pfad); if (!b) return null;
  const d = z.dateien.find((x) => x.pfad === q.pfad);
  return new File([b], q.name, { type: "application/pdf", lastModified: d?.geaendert || 0 });
};
/** Im Hintergrund vorbereiten (per Tipp oder beim Öffnen eines Ordners). */
export function stapelStarten(z: AppZustand, quellen: StapelQuelle[]) {
  if (!quellen.length) return false;
  return hintergrundStarten(quellen, holenMit(z));
}
/** Beim Öffnen eines Ordners: mehrseitige PDFs gleich im Hintergrund vorbereiten (Einstellung ab Werk an). Einseitige werden übersprungen. */
export async function stapelBeimOeffnen(z: AppZustand, pdfs: Array<{ pfad: string; name: string; geaendert: number }>) {
  if (!stapelAutoAn() || !pdfs.length || hintergrundStand()?.laeuft) return;
  const holen = holenMit(z); const mehr: StapelQuelle[] = [];
  for (const p of pdfs) {
    const f = await holen({ key: `b|${p.pfad}`, name: p.name, pfad: p.pfad }).catch(() => null);
    // nur Pfad merken, nicht die Datei: bei großen Ordnern hielte die Liste sonst alles im Speicher (gelesen wird je Stapel neu)
    if (f && await seitenZahl(f) >= 2) mehr.push({ key: `b|${p.pfad}`, name: p.name, pfad: p.pfad });
  }
  if (mehr.length) stapelStarten(z, mehr);
}

type Plan = { q: StapelQuelle; file: File; analyse: StapelAnalyse; teile: number[][]; drehung: Record<number, number> };
type Karte = { titel: string; bereich: string; datum: string; absender: string; termin: { an: boolean; datum: string; grund: string } | null; stimmt: boolean; dateiname?: string; v: BriefVorschlag };
type Brief = { id: string; plan: number; teil: number; seiten: number[]; text: string; sicher: boolean };

/** Das Fenster selbst (einmal in der App eingehängt). */
export function StapelPruefenFenster({ z }: { z: AppZustand }) {
  const auf = useSyncExternalStore(offenHoeren, () => offen);
  if (!auf) return null;
  return <StapelPruefen z={z} onClose={() => offenSetzen(false)}/>;
}

function StapelPruefen({ z, onClose }: { z: AppZustand; onClose: () => void }) {
  const [vomHg] = useState<HintergrundStand | null>(() => hintergrundUebernehmen());
  const [schritt, setSchritt] = useState(vomHg && vomHg.analysen.size ? 1 : 0);
  const [gewaehlt, setGewaehlt] = useState<StapelQuelle[]>(() => vomHg ? vomHg.quellen.filter((q) => vomHg.analysen.has(q.key)).map((q) => ({ ...q, file: vomHg.dateien.get(q.key) || q.file })) : []);
  const bestandPdfs = useMemo(() => z.dateien.filter((d) => d.art === "pdf" && !d.doppeltVon && !d.pfad.includes(" › ")), [z.dateien]);
  const dateiRef = useRef<HTMLInputElement>(null), ordnerRef = useRef<HTMLInputElement>(null);
  const [hinweis, setHinweis] = useState("");
  const [arbeit, setArbeit] = useState("");
  const [fehler, setFehler] = useState("");
  const dazu = (files: File[]) => { const f = files.filter(istPdf).sort((a, b) => (a.webkitRelativePath || a.name).localeCompare(b.webkitRelativePath || b.name, "de", { numeric: true }));
    if (f.length) setGewaehlt((alt) => [...alt, ...f.filter((file) => !alt.some((g) => g.key === `d|${file.name}|${file.size}|${file.lastModified}`)).map((file) => ({ key: `d|${file.name}|${file.size}|${file.lastModified}`, name: file.name, file }))]); };
  const holen = useMemo(() => holenMit(z), [z]);
  useEffect(() => { const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !arbeit) onClose(); }; window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc); }, [onClose, arbeit]);
  const imHg = useSyncExternalStore(hintergrundHoeren, () => { const j = hintergrundStand(); return j?.laeuft ? j.text || "wird gelesen …" : ""; });

  // ---------- 2 Trennen ----------
  const [k, setK] = useState(0);
  const aktuell = gewaehlt[k];
  const [gelesen, setGelesen] = useState<{ key: string; a: StapelAnalyse; file: File } | null>(null);
  const [stand, setStand] = useState("");
  const [schnitte, setSchnitte] = useState<Map<number, "sicher" | "vorschlag" | "hand">>(new Map());
  const [wegWahl, setWegWahl] = useState<Map<number, string>>(new Map());
  const [drehung, setDrehung] = useState<Record<number, number>>({});
  const [plaene, setPlaene] = useState<Plan[]>([]);
  const [masse, setMasse] = useState(false);
  const laufend = useRef<File | null>(null);
  useEffect(() => {
    if (schritt !== 1 || !aktuell) return;
    let aus = false; setFehler(""); setStand("Stapel ansehen …");
    void (async () => {
      try {
        const file = await holen(aktuell); if (!file) throw new Error(`„${aktuell.name}“ ist nicht erreichbar.`);
        if (aus) return; laufend.current = file;
        const a = vomHg?.analysen.get(aktuell.key) || await stapelLesen(file, (t) => { if (!aus) setStand(t); });
        if (aus) return;
        setSchnitte(new Map(a.vorschlag.schnitte)); setWegWahl(new Map(Object.entries(a.wegGrund || {}).map(([i, g]) => [Number(i), g]))); setDrehung({});
        setGelesen({ key: aktuell.key, a, file });
      } catch (e) {
        if (aus) return;
        if ((e as Error)?.name === "StapelAbgebrochen") { setSchritt(0); setHinweis(`„${aktuell.name}“ angehalten – die gelesenen Seiten sind gemerkt. Beim nächsten Mal geht es dort weiter.`); return; }
        setFehler(e instanceof Error ? e.message : "Der Stapel ließ sich nicht lesen.");
      }
    })();
    return () => { aus = true; };
  }, [schritt, k]); // eslint-disable-line react-hooks/exhaustive-deps
  const analyse = schritt === 1 && gelesen && gelesen.key === aktuell?.key ? gelesen.a : null;
  const n = analyse?.seiten.length || 0;
  const weg = useMemo(() => new Set(wegWahl.keys()), [wegWahl]);
  const teile = useMemo(() => analyse ? teileAusSchnitten(n, schnitte.keys(), weg) : [], [analyse, n, schnitte, weg]);
  const teilVon = useMemo(() => { const m = new Map<number, number>(); teile.forEach((t, i) => t.forEach((s) => m.set(s, i))); return m; }, [teile]);
  const sicher = !!analyse?.vorschlag.mitTrennblatt;
  const [korr, setKorr] = useState(0);
  const kopf = useMemo(() => analyse ? teile.map((t) => { const v = briefVorschlag(teilText(analyse, t), aktuell?.name || "Brief.pdf", z.regeln); return [v.absender, v.datum ? deutsch(v.datum) : ""].filter(Boolean).join(" · "); }) : [], [analyse, teile, korr]); // eslint-disable-line react-hooks/exhaustive-deps

  const weiterTrennen = async () => {
    if (!analyse || !gelesen || !teile.length) return;
    const neu = [...plaene.slice(0, k), { q: aktuell, file: gelesen.file, analyse, teile, drehung }];
    setPlaene(neu);
    if (k + 1 < gewaehlt.length) { setK(k + 1); return; }
    einordnenBeginnen(neu);
  };
  const restUebernehmen = async () => {
    if (!analyse || !gelesen || !teile.length) return;
    const neu: Plan[] = [...plaene.slice(0, k), { q: aktuell, file: gelesen.file, analyse, teile, drehung }];
    setMasse(true);
    try {
      for (let j = k + 1; j < gewaehlt.length; j++) {
        const q = gewaehlt[j]; const file = await holen(q); if (!file) continue;
        laufend.current = file; setArbeit(`Stapel ${j + 1} von ${gewaehlt.length} · ${q.name}`);
        const a = vomHg?.analysen.get(q.key) || await stapelLesen(file, (t) => setArbeit(`${t}, Datei ${j + 1} von ${gewaehlt.length}`));
        neu.push({ q, file, analyse: a, teile: a.teile.length ? a.teile : [a.seiten.map((_, i) => i)], drehung: {} });
      }
      setArbeit(""); setPlaene(neu); einordnenBeginnen(neu);
    } catch (e) {
      setArbeit("");
      if ((e as Error)?.name === "StapelAbgebrochen") { setPlaene(neu); setFehler(`Angehalten nach ${neu.length} von ${gewaehlt.length} Stapeln. Gelesene Seiten sind gemerkt – „Alle übrigen übernehmen“ macht dort weiter.`); }
      else setFehler(e instanceof Error ? e.message : "Der Stapel ließ sich nicht lesen.");
    } finally { setMasse(false); }
  };

  // ---------- 3 Einordnen ----------
  const [briefe, setBriefe] = useState<Brief[]>([]);
  const [karten, setKarten] = useState<Record<string, Karte>>({});
  const [nurUnsicher, setNurUnsicher] = useState(false);
  const [kopie, setKopieRoh] = useState<KopieWahl>(() => kopieWahlLesen());
  const setKopie = (w: KopieWahl) => { setKopieRoh(w); kopieWahlSchreiben(w); };
  const [kopieFehler, setKopieFehler] = useState("");
  const einordnenBeginnen = (ps: Plan[]) => {
    const bs: Brief[] = []; const ks: Record<string, Karte> = {};
    ps.forEach((p, pi) => p.teile.forEach((t, ti) => {
      const id = `${pi}-${ti}`; const text = teilText(p.analyse, t);
      const v = briefVorschlag(text, teilName(p.q.name, ti + 1, p.teile.length), z.regeln, p.file.lastModified || Date.now());
      bs.push({ id, plan: pi, teil: ti, seiten: t, text, sicher: !!p.analyse.vorschlag.mitTrennblatt || p.teile.length === 1 });
      ks[id] = { titel: v.titel, bereich: v.bereich, datum: v.datum || "", absender: v.absender, termin: v.frist ? { an: true, datum: v.frist.datum, grund: v.frist.grund } : null, stimmt: false, v };
    }));
    setBriefe(bs); setKarten(ks); setSchritt(2);
  };
  const karteSetzen = (id: string, teil: Partial<Karte>) => setKarten((alt) => ({ ...alt, [id]: { ...alt[id], ...teil } }));
  const unsicher = (b: Brief) => { const c = karten[b.id]; return !c || !b.sicher || !c.datum || !c.absender.trim() || ALLGEMEIN.includes(c.bereich); };
  const kopieName = (b: Brief) => { const c = karten[b.id]; if (!c) return ""; return c.dateiname ?? lesbarName({ datum: c.datum || null, absender: c.absender, titel: c.titel, scan: new Date(plaene[b.plan]?.file.lastModified || Date.now()), uhrzeit: kopie.uhrzeit }); };
  const bestaetigte = briefe.filter((b) => karten[b.id]?.stimmt);

  // ---------- 4 Ablegen ----------
  const [ergebnis, setErgebnis] = useState<{ pfade: string[]; termine: number; fehler: string[]; kopien?: { ordner: string; namen: string[] }; ort: string } | null>(null);
  const ablegenLos = async () => {
    if (!bestaetigte.length) return;
    setSchritt(3); setArbeit("Briefe werden abgelegt …");
    try {
      const fehlerListe: string[] = []; const ablage: Parameters<AppZustand["stapelAblegen"]>[0] = []; const kopien: Parameters<typeof kopienSchreiben>[1] = [];
      for (const [pi, p] of plaene.entries()) {
        const meine = bestaetigte.filter((b) => b.plan === pi); if (!meine.length) continue;
        setArbeit(`Briefe werden geschnitten … Stapel ${pi + 1} von ${plaene.length}`);
        const bytes = await stapelZerlegen(new Uint8Array(await p.file.arrayBuffer()), meine.map((b) => b.seiten), p.drehung);
        meine.forEach((b, j) => {
          const c = karten[b.id];
          const name = nameSaeubern(lesbarName({ datum: c.datum || null, absender: c.absender, titel: c.titel, scan: new Date(p.file.lastModified || Date.now()) }));
          ablage.push({ datei: new File([bytes[j] as BlobPart], name, { type: "application/pdf", lastModified: p.file.lastModified || Date.now() }), text: b.text, stapel: p.q.name,
            felder: { kategorie: c.bereich, absender: c.absender.trim() || undefined, datum: c.datum || undefined, schriftstueck: c.v.art || undefined, frist: c.termin?.an && c.termin.datum ? c.termin.datum : undefined } });
          if (kopie.an) kopien.push({ bytes: bytes[j], name: nameSaeubern(kopieName(b)), zeilen: b.seiten.map((x) => p.analyse.seiten[x]?.ocr ? p.analyse.seiten[x].zeilen : null),
            angaben: { titel: c.titel, absender: c.absender, datum: c.datum || null, bereich: c.bereich, art: c.v.art, stichwoerter: c.termin?.an ? [`Termin ${deutsch(c.termin.datum)}`] : [], scan: new Date(p.file.lastModified || Date.now()) } });
        });
      }
      setArbeit("Briefe werden in den Organizer gelegt …");
      const r = await z.stapelAblegen(ablage);
      fehlerListe.push(...r.fehler);
      let k2: { ordner: string; namen: string[] } | undefined;
      if (kopie.an && kopien.length) {
        setArbeit("Lesbare Kopien werden gespeichert …");
        const ordner = await kopieOrdnerOeffnen();
        if (!ordner) fehlerListe.push(`Lesbare Kopien: der Ordner „${kopie.ordner || "?"}“ ist gerade nicht erreichbar – bitte neu wählen. Im Organizer ist alles abgelegt.`);
        else { const w = await kopienSchreiben(ordner, kopien); k2 = { ordner: ordner.name, namen: w.namen }; fehlerListe.push(...w.fehler); }
      }
      // Stapel, deren Briefe alle abgelegt sind: gemerkte Seiten freigeben; geteilte merken (Zurückholen)
      const neuGeteilt = geteiltLesen();
      for (const [pi, p] of plaene.entries()) {
        const alle = briefe.filter((b) => b.plan === pi); const ab = alle.filter((b) => karten[b.id]?.stimmt);
        if (ab.length && ab.length === alle.length) { void stapelVergessen(p.file); analyseVergessen(p.file); }
        const pfade = r.pfade.filter((_, i) => ablage[i]?.stapel === p.q.name);
        if (pfade.length) neuGeteilt.push({ stapel: p.q.name, zeit: new Date().toISOString(), pfade });
      }
      geteiltSchreiben(neuGeteilt); auftragVergessen();
      setErgebnis({ pfade: r.pfade, termine: ablage.filter((a) => a.felder.frist).length, fehler: fehlerListe, kopien: k2, ort: r.ort });
    } catch (e) { setErgebnis({ pfade: [], termine: 0, fehler: [e instanceof Error ? e.message : "Ablegen nicht möglich."], ort: "" }); }
    finally { setArbeit(""); }
  };

  const [geteilt, setGeteilt] = useState<Geteilt[]>(() => geteiltLesen());
  const zurueckholen = (g: Geteilt) => { z.entfernen(g.pfade.filter((p) => z.dateien.some((d) => d.pfad === p))); const rest = geteilt.filter((x) => x !== g); geteiltSchreiben(rest); setGeteilt(rest);
    setHinweis(`„${g.stapel}“: ${g.pfade.length} ${g.pfade.length === 1 ? "Brief" : "Briefe"} aus dem Organizer genommen. Der Stapel selbst ist unverändert.`); };

  return <div className="modal-backdrop" role="presentation">
    <div className="modal stapel-pruefen" role="dialog" aria-modal="true" aria-labelledby="stapel-pruefen-titel" data-stapel-pruefen={SCHRITTE[schritt]}>
      <div className="modal-head">
        <span className="card-heading"><h2 id="stapel-pruefen-titel">Stapel prüfen</h2><Info titel="Stapel prüfen" punkte={STAPEL_HILFE}/></span>
        <button type="button" className="info-knopf" onClick={onClose} disabled={!!arbeit} aria-label="Fenster schließen" data-stapel-schliessen><X size={18}/></button>
      </div>
      <ol className="stapel-schritte" aria-label="Schritte">{SCHRITTE.map((s, i) => <li key={s} className={i === schritt ? "jetzt" : i < schritt ? "fertig" : ""} aria-current={i === schritt ? "step" : undefined}><b>{i < schritt ? <Check size={13} aria-hidden="true"/> : i + 1}</b><span>{s}</span></li>)}</ol>

      {schritt === 0 && <section className="stapel-teil" data-stapel-schritt="waehlen">
        <input ref={dateiRef} className="sr-only" type="file" accept="application/pdf,.pdf" multiple data-stapel-datei onChange={(e) => { const f = Array.from(e.target.files || []); e.currentTarget.value = ""; dazu(f); }}/>
        <input ref={ordnerRef} className="sr-only" type="file" multiple data-stapel-ordner {...{ webkitdirectory: "" }} onChange={(e) => { const f = Array.from(e.target.files || []); e.currentTarget.value = ""; dazu(f); }}/>
        <div className="button-row">
          <button type="button" className="button secondary" onClick={() => dateiRef.current?.click()} data-stapel-pdf-waehlen><FileText size={16} aria-hidden="true"/>PDF wählen …</button>
          <button type="button" className="button secondary" onClick={() => ordnerRef.current?.click()} data-stapel-ordner-waehlen><Folder size={16} aria-hidden="true"/>Ordner wählen …</button>
          <button type="button" className="button secondary" onClick={() => void drucken({ pfad: TRENNBLATT_PDF, name: "Trennblatt Datei-Organizer.pdf", art: "pdf", holen: () => fetch(new URL(TRENNBLATT_PDF, document.baseURI)).then((r) => r.blob()) })} data-trennblatt-drucken><Printer size={16} aria-hidden="true"/>Trennblatt drucken</button>
        </div>
        {bestandPdfs.length > 0 && <><h3 className="stapel-zwischen">Aus dem Organizer</h3>
          <ul className="stapel-liste">{bestandPdfs.slice(0, 200).map((d) => { const key = `b|${d.pfad}`; const an = gewaehlt.some((g) => g.key === key);
            return <li key={d.pfad}><label className="check-row"><input type="checkbox" checked={an} onChange={() => setGewaehlt((alt) => an ? alt.filter((g) => g.key !== key) : [...alt, { key, name: d.name, pfad: d.pfad }])} data-stapel-bestand={d.pfad}/><span className="stapel-zeile-text">{d.pfad}</span></label></li>; })}</ul></>}
        {gewaehlt.filter((g) => g.file).length > 0 && <><h3 className="stapel-zwischen">Gewählt ({gewaehlt.filter((g) => g.file).length})</h3>
          <ul className="stapel-liste">{gewaehlt.filter((g) => g.file).slice(0, 12).map((g) => <li key={g.key}><label className="check-row"><input type="checkbox" checked onChange={() => setGewaehlt((alt) => alt.filter((x) => x.key !== g.key))}/><span className="stapel-zeile-text">{g.name}</span></label></li>)}
            {gewaehlt.filter((g) => g.file).length > 12 && <li className="leise">… und {gewaehlt.filter((g) => g.file).length - 12} weitere</li>}</ul></>}
        {geteilt.length > 0 && <><h3 className="stapel-zwischen">Zuletzt geteilt</h3><ul className="stapel-liste">{geteilt.slice(-5).reverse().map((g) => <li key={g.zeit + g.stapel}><span className="stapel-zeile-text">{g.stapel} · {g.pfade.length} {g.pfade.length === 1 ? "Brief" : "Briefe"}</span> <button type="button" className="text-link" onClick={() => zurueckholen(g)} data-stapel-zurueckholen>Zurückholen</button></li>)}</ul></>}
        <label className="check-row stapel-auto"><input type="checkbox" defaultChecked={stapelAutoAn()} onChange={(e) => stapelAutoSetzen(e.target.checked)} data-stapel-auto/><span>Beim Öffnen eines Ordners mehrseitige PDFs gleich vorbereiten</span></label>
        {imHg && <p className="stapel-stand" role="status" data-stapel-im-hintergrund><RefreshCw size={15} className="spin" aria-hidden="true"/> Im Hintergrund: {imHg} – die Meldung kommt, wenn alles bereit ist.</p>}
        {hinweis && <p className="leise" role="status" data-stapel-hinweis>{hinweis}</p>}
        <div className="modal-actions">
          <button type="button" className="button secondary" disabled={!gewaehlt.length || !!arbeit || !!imHg} onClick={() => { if (!stapelStarten(z, gewaehlt)) { setHinweis("Es wird schon ein Stapel im Hintergrund vorbereitet – bitte warten, bis die Meldung kommt."); return; } onClose(); }} title="Lesen, Texterkennung und Trennvorschläge laufen weiter, auch wenn dieses Fenster zu ist. Danach kommt eine Meldung." data-stapel-hintergrund>Im Hintergrund vorbereiten</button>
          <button type="button" className="button primary" disabled={!gewaehlt.length} onClick={() => { setPlaene([]); setK(0); setSchritt(1); }} data-stapel-weiter>Weiter ({gewaehlt.length}) <ChevronRight size={16} aria-hidden="true"/></button>
        </div>
      </section>}

      {schritt === 1 && <section className="stapel-teil" data-stapel-schritt="trennen">
        <p className="leise"><span className="stapel-name" title={aktuell?.name}>{gewaehlt.length > 1 ? `Stapel ${k + 1} von ${gewaehlt.length}: ` : ""}{aktuell?.name}</span></p>
        {!analyse && !fehler && <p className="stapel-stand" role="status" data-stapel-stand><RefreshCw size={15} className="spin" aria-hidden="true"/> {stand} <button type="button" className="text-link" onClick={() => laufend.current && stapelAbbrechen(laufend.current)} data-stapel-abbrechen>Abbrechen</button></p>}
        {fehler && <p className="meldung fehler">{fehler}</p>}
        {analyse && gelesen && <>
          <p className={`stapel-art ${sicher ? "sicher" : "vorschlag"}`} data-stapel-art={sicher ? "sicher" : "vorschlag"} data-stapel-briefe={teile.length}>{n} Seiten · {teile.length} {teile.length === 1 ? "Brief" : "Briefe"} · {sicher ? "Trennblatt erkannt" : teile.length > 1 ? "Vorschlag – bitte prüfen" : "kein Briefanfang erkannt"}</p>
          <SeitenBand file={gelesen.file} analyse={analyse} schnitte={schnitte} setSchnitte={setSchnitte} weg={weg} wegWahl={wegWahl} setWegWahl={setWegWahl} drehung={drehung} setDrehung={setDrehung}
            teile={teile} teilVon={teilVon} kopf={kopf} onKorrektur={() => setKorr((x) => x + 1)}/>
        </>}
        {arbeit && <p className="stapel-stand" role="status" data-stapel-arbeit><RefreshCw size={15} className="spin" aria-hidden="true"/> {arbeit}{masse && <> <button type="button" className="text-link" onClick={() => laufend.current && stapelAbbrechen(laufend.current)} data-stapel-abbrechen>Abbrechen</button></>}</p>}
        <div className="modal-actions">
          <button type="button" className="button secondary" disabled={!!arbeit} onClick={() => k > 0 ? setK(k - 1) : setSchritt(0)}><ChevronLeft size={16} aria-hidden="true"/>Zurück</button>
          {gewaehlt.length - k > 1 && <button type="button" className="button secondary" disabled={!analyse || !!arbeit} onClick={() => void restUebernehmen()} data-stapel-rest>Alle übrigen übernehmen ({gewaehlt.length - k - 1})</button>}
          <button type="button" className="button primary" disabled={!analyse || !!arbeit} onClick={() => void weiterTrennen()} data-stapel-trennung-stimmt>{k + 1 < gewaehlt.length ? "Trennung stimmt – nächster Stapel" : "Trennung stimmt – weiter zum Einordnen"} <ChevronRight size={16} aria-hidden="true"/></button>
        </div>
      </section>}

      {schritt === 2 && <section className="stapel-teil" data-stapel-schritt="einordnen">
        <div className="stapel-einordnen-kopf"><span data-stapel-zahl>{briefe.length} {briefe.length === 1 ? "Brief" : "Briefe"} · {bestaetigte.length} bestätigt</span>
          <label className="check-row"><input type="checkbox" checked={nurUnsicher} onChange={(e) => setNurUnsicher(e.target.checked)} data-stapel-nur-unsicher/><span>nur unsichere ({briefe.filter(unsicher).length})</span></label>
          <button type="button" className="text-link" onClick={() => setKarten((alt) => Object.fromEntries(Object.entries(alt).map(([id, c]) => [id, { ...c, stimmt: true }])))} data-stapel-alle-stimmen>Alle bestätigen</button></div>
        <div className="stapel-karten">{briefe.map((b, nr) => {
          if (nurUnsicher && !unsicher(b)) return null;
          const c = karten[b.id]; if (!c) return null;
          return <article key={b.id} className={`stapel-karte${c.stimmt ? " stimmt" : ""}`} data-stapel-karte={nr + 1}>
            <header><b>Brief {nr + 1}</b> <small className="leise">{plaene[b.plan]?.q.name} · {b.seiten.length} {b.seiten.length === 1 ? "Seite" : "Seiten"}</small></header>
            <div className="stapel-felder">
              <label><span>Titel</span><input value={c.titel} onChange={(e) => karteSetzen(b.id, { titel: e.target.value, stimmt: false })} data-feld="titel"/></label>
              <label><span>Bereich</span><select value={c.bereich} onChange={(e) => karteSetzen(b.id, { bereich: e.target.value, stimmt: false })} data-feld="bereich">{[...new Set([c.bereich, ...KATEGORIEN])].map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
              <label><span>Datum</span><input type="date" value={c.datum} onChange={(e) => karteSetzen(b.id, { datum: e.target.value, stimmt: false })} data-feld="datum"/></label>
              <label><span>Absender</span><input value={c.absender} onChange={(e) => karteSetzen(b.id, { absender: e.target.value, stimmt: false })} data-feld="absender"/></label>
              {kopie.an && <label><span>Kopie</span><input value={kopieName(b)} onChange={(e) => karteSetzen(b.id, { dateiname: e.target.value })} onBlur={(e) => karteSetzen(b.id, { dateiname: nameSaeubern(e.target.value) })} title="Name der lesbaren Kopie" data-feld="dateiname"/></label>}
            </div>
            <div className="stapel-termine" data-stapel-termine={c.termin ? 1 : 0}>
              {!c.termin ? <small className="leise">Kein Termin erkannt.</small>
                : <div className="stapel-termin" data-stapel-termin={c.termin.datum}>
                  <label className="check-row"><input type="checkbox" checked={c.termin.an} onChange={(e) => karteSetzen(b.id, { termin: { ...c.termin!, an: e.target.checked } })} data-stapel-termin-an/><span>Frist</span></label>
                  <input type="date" value={c.termin.datum} onChange={(e) => karteSetzen(b.id, { termin: { ...c.termin!, datum: e.target.value } })} aria-label="Tag des Termins"/>
                  {c.termin.grund && <q className="stapel-zitat">{c.termin.grund}</q>}
                </div>}
            </div>
            <footer><button type="button" className={`button ${c.stimmt ? "primary" : "secondary"} klein`} aria-pressed={c.stimmt} onClick={() => karteSetzen(b.id, { stimmt: !c.stimmt })} data-brief-stimmt={nr + 1}>{c.stimmt ? <><Check size={14} aria-hidden="true"/>Stimmt</> : "Stimmt"}</button></footer>
          </article>; })}</div>
        <div className="stapel-kopie" data-stapel-kopie-zeile>
          <label className="check-row"><input type="checkbox" checked={kopie.an} disabled={!kopieMoeglich()} onChange={(e) => setKopie({ ...kopie, an: e.target.checked })} data-stapel-kopie/><span>Zusätzlich als lesbare Kopie speichern</span></label>
          <Info titel="Lesbare Kopie" punkte={[`Je Brief zusätzlich eine normale PDF (durchsuchbar, Name aus der Einordnung, z. B. 2026-11-12_DRK_Gutachten.pdf) in einem Ordner deiner Wahl – zum Wiederfinden auch ohne App.`, KOPIE_HINWEIS, ...(kopieMoeglich() ? [] : ["Auf diesem Gerät lässt sich hier noch kein Ordner wählen (Android-App) – am PC geht es."])]}/>
          {kopie.an && <>{kopie.ordner ? <span className="stapel-kopie-ordner" data-stapel-kopie-ordnername>„{kopie.ordner}“</span> : <span className="leise">kein Ordner gewählt</span>}
            <button type="button" className="text-link" onClick={() => { setKopieFehler(""); void kopieOrdnerWaehlen().then((h) => setKopie({ ...kopie, an: true, ordner: h.name })).catch((e) => { if ((e as DOMException)?.name !== "AbortError") setKopieFehler(e instanceof Error ? e.message : "Ordner nicht gewählt."); }); }} data-stapel-kopie-ordner>{kopie.ordner ? "anderen Ordner …" : "Ordner wählen …"}</button>
            <label className="check-row"><input type="checkbox" checked={kopie.uhrzeit} onChange={(e) => setKopie({ ...kopie, uhrzeit: e.target.checked })} data-stapel-kopie-uhrzeit/><span>Uhrzeit anhängen</span></label></>}
          {kopie.an && <p className="leise klein">{KOPIE_HINWEIS}</p>}
          {kopieFehler && <p className="meldung fehler">{kopieFehler}</p>}
        </div>
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={() => { setSchritt(1); setK(Math.max(0, plaene.length - 1)); }}><ChevronLeft size={16} aria-hidden="true"/>Zurück</button>
          <button type="button" className="button primary" disabled={!bestaetigte.length || (kopie.an && !kopie.ordner)} onClick={() => void ablegenLos()} data-stapel-ablegen>Ablegen ({bestaetigte.length}) <ChevronRight size={16} aria-hidden="true"/></button>
        </div>
      </section>}

      {schritt === 3 && <section className="stapel-teil" data-stapel-schritt="ablegen">
        {arbeit && <p className="stapel-stand" role="status"><RefreshCw size={15} className="spin" aria-hidden="true"/> {arbeit}</p>}
        {ergebnis && <>
          <p className="stapel-ergebnis" data-stapel-ergebnis={ergebnis.pfade.length}>{ergebnis.pfade.length} {ergebnis.pfade.length === 1 ? "Brief" : "Briefe"} abgelegt, {ergebnis.termine} {ergebnis.termine === 1 ? "Termin" : "Termine"} eingetragen.{ergebnis.ort ? ` ${ergebnis.ort}` : ""}</p>
          {ergebnis.kopien && <p className="leise" data-stapel-kopien={ergebnis.kopien.namen.length}>{ergebnis.kopien.namen.length} lesbare {ergebnis.kopien.namen.length === 1 ? "Kopie" : "Kopien"} in „{ergebnis.kopien.ordner}“{ergebnis.kopien.namen.length ? `: ${ergebnis.kopien.namen.slice(0, 3).join(", ")}${ergebnis.kopien.namen.length > 3 ? " …" : ""}` : ""}</p>}
          {ergebnis.fehler.map((f) => <p className="meldung fehler" key={f}>{f}</p>)}
          {briefe.length > bestaetigte.length && <p className="leise">Nicht bestätigte Briefe sind nicht abgelegt – „Stapel prüfen“ holt sie wieder.</p>}
          <div className="modal-actions"><button type="button" className="button primary" onClick={onClose} data-stapel-fertig>Fertig</button></div>
        </>}
      </section>}
    </div>
  </div>;
}

// ---------- Scrollband wie ein PDF-Leser ----------
const BAND_BREITE = 900;
function bildVerhaeltnis(url: string): number {
  try { const b = atob(url.slice(url.indexOf(",") + 1, url.indexOf(",") + 1 + 4000)); for (let i = 2; i < b.length - 9; i++) if (b.charCodeAt(i) === 0xff && (b.charCodeAt(i + 1) & 0xf0) === 0xc0 && ![0xc4, 0xc8, 0xcc].includes(b.charCodeAt(i + 1))) { const h = (b.charCodeAt(i + 5) << 8) | b.charCodeAt(i + 6), w = (b.charCodeAt(i + 7) << 8) | b.charCodeAt(i + 8); if (w && h) return h / w; } } catch { /* A4 */ }
  return 1.414;
}
type Wort = { seite: number; zeile: number; s: number; l: number };
function SeitenBand({ file, analyse, schnitte, setSchnitte, weg, wegWahl, setWegWahl, drehung, setDrehung, teile, teilVon, kopf, onKorrektur }: {
  file: File; analyse: StapelAnalyse; schnitte: Map<number, "sicher" | "vorschlag" | "hand">; setSchnitte: (f: (m: Map<number, "sicher" | "vorschlag" | "hand">) => Map<number, "sicher" | "vorschlag" | "hand">) => void;
  weg: Set<number>; wegWahl: Map<number, string>; setWegWahl: (f: (m: Map<number, string>) => Map<number, string>) => void; drehung: Record<number, number>; setDrehung: (f: (d: Record<number, number>) => Record<number, number>) => void;
  teile: number[][]; teilVon: Map<number, number>; kopf: string[]; onKorrektur: () => void;
}) {
  const band = useRef<HTMLDivElement>(null);
  const [seiteJetzt, setSeiteJetzt] = useState(0);
  const [, neuZeichnen] = useState(0);
  const [wort, setWort] = useState<(Wort & { text: string }) | null>(null);
  const n = analyse.seiten.length;
  const umschalten = (i: number) => setSchnitte((alt) => { const m = new Map(alt); if (m.has(i)) m.delete(i); else m.set(i, "hand"); return m; });
  const weglassen = (i: number) => setWegWahl((alt) => { const m = new Map(alt); if (m.has(i)) m.delete(i); else m.set(i, "von dir"); return m; });
  const unsichereSchnitte = useMemo(() => [...schnitte.entries()].filter(([, a]) => a === "vorschlag").map(([i]) => i).sort((a, b) => a - b), [schnitte]);
  const woerter = useMemo(() => { const l: Wort[] = []; analyse.seiten.forEach((s, i) => (s.zeilen || []).forEach((z, j) => (z.unsicher || []).forEach((u) => l.push({ seite: i, zeile: j, s: u.s, l: u.l })))); return l; }, [analyse, analyse.seiten.map((s) => s.zeilen).flat().length, wort]); // eslint-disable-line react-hooks/exhaustive-deps
  const zuSeite = (i: number) => { const el = band.current?.querySelector<HTMLElement>(`[data-stapel-seite="${i}"]`); if (el && band.current) band.current.scrollTop = el.offsetTop - band.current.offsetTop - 60; };
  const briefJetzt = (() => { for (let j = seiteJetzt; j >= 0; j--) { const t = teilVon.get(j); if (t !== undefined) return t; } return 0; })();
  const naechsteUnsichere = () => { const z = unsichereSchnitte.find((i) => i > seiteJetzt) ?? unsichereSchnitte[0]; if (z !== undefined) { zuSeite(z); setSeiteJetzt(z); } };
  const wortOeffnen = (w: Wort) => { const z = analyse.seiten[w.seite]?.zeilen?.[w.zeile]; if (!z) return; setWort({ ...w, text: z.text.slice(w.s, w.s + w.l) }); zuSeite(w.seite); };
  const naechstesWort = () => { const ab = wort ? woerter.findIndex((x) => x.seite > wort.seite || (x.seite === wort.seite && (x.zeile > wort.zeile || (x.zeile === wort.zeile && x.s > wort.s)))) : 0; const w = woerter[ab >= 0 ? ab : 0]; if (w) wortOeffnen(w); else setWort(null); };
  const korrigieren = async (neu: string | null) => { if (!wort) return; await stapelKorrigieren(file, analyse, wort.seite, wort.zeile, wort.s, wort.l, neu); setWort(null); onKorrektur(); neuZeichnen((x) => x + 1); };
  useEffect(() => {
    const el = band.current; if (!el) return;
    const f = () => { const seiten = el.querySelectorAll<HTMLElement>("[data-stapel-seite]"); for (const s of seiten) if (s.offsetTop - el.offsetTop + s.offsetHeight / 2 > el.scrollTop) { setSeiteJetzt(Number(s.dataset.stapelSeite)); break; } };
    el.addEventListener("scroll", f, { passive: true }); return () => el.removeEventListener("scroll", f);
  }, []);
  const zahlWoerter = unsichereZahl(analyse.seiten);
  return <div className="stapel-leser">
    <div className="stapel-leser-kopf" data-stapel-leser-kopf>
      <b>Brief {Math.min(briefJetzt + 1, teile.length)} von {teile.length}</b>
      <span>Seite <input type="number" min={1} max={n} value={seiteJetzt + 1} onChange={(e) => { const i = Math.max(0, Math.min(n - 1, Number(e.target.value) - 1)); setSeiteJetzt(i); zuSeite(i); }} aria-label="Zu Seite springen" data-stapel-seite-nr/> von {n}</span>
      {teile.length > 1 && <select value="" onChange={(e) => { const i = Number(e.target.value); if (!isNaN(i)) zuSeite(i); }} aria-label="Springen …" data-stapel-springen><option value="">Springen …</option>{teile.map((t, j) => <option key={j} value={t[0]}>Brief {j + 1}{kopf[j] ? ` · ${kopf[j]}` : ""}</option>)}</select>}
      {unsichereSchnitte.length > 0 && <span><span data-stapel-unsicher-zahl={unsichereSchnitte.length}>{unsichereSchnitte.length} unsicher</span> <button type="button" className="text-link" onClick={naechsteUnsichere} data-stapel-naechste-unsicher>nächste unsichere</button></span>}
      {weg.size > 0 && <span data-stapel-weg-zahl={weg.size}>{weg.size} {weg.size === 1 ? "Seite" : "Seiten"} weggelassen</span>}
      {zahlWoerter > 0 && <span className="stapel-woerter" data-stapel-woerter-zahl={zahlWoerter}>{zahlWoerter} unsichere {zahlWoerter === 1 ? "Wort" : "Wörter"} <button type="button" className="text-link" onClick={naechstesWort} data-stapel-wort-naechstes>nächstes</button> <button type="button" className="text-link" onClick={() => { void stapelAlleRichtig(file, analyse).then(() => { setWort(null); onKorrektur(); neuZeichnen((x) => x + 1); }); }} data-stapel-alle-richtig>Alle als richtig</button></span>}
    </div>
    {wort && <div className="stapel-wort-fenster" role="dialog" aria-label="Unsicheres Wort" data-stapel-wort-fenster>
      <span className="leise">Seite {wort.seite + 1}:</span>
      <input autoFocus defaultValue={wort.text} onKeyDown={(e) => { if (e.key === "Enter") void korrigieren((e.target as HTMLInputElement).value === wort.text ? null : (e.target as HTMLInputElement).value); }} aria-label="Wort ändern" data-stapel-wort-eingabe/>
      <button type="button" className="info-knopf" aria-label="Übernehmen" title="Übernehmen" onClick={(e) => { const v = (e.currentTarget.parentElement!.querySelector("input") as HTMLInputElement).value; void korrigieren(v === wort.text ? null : v); }} data-stapel-wort-ok><Check size={16}/></button>
      <button type="button" className="button secondary klein" onClick={() => void korrigieren(null)} data-stapel-wort-stimmt>Stimmt</button>
      <button type="button" className="info-knopf" aria-label="Schließen" onClick={() => setWort(null)} data-stapel-wort-zu><X size={16}/></button>
    </div>}
    <div className="stapel-band" ref={band} data-stapel-band>
      {analyse.seiten.map((s, i) => {
        const art = schnitte.get(i); const t = teilVon.get(i); const anfang = t !== undefined && teile[t][0] === i;
        const briefKopf = anfang ? <span className="stapel-briefkopf"><b data-stapel-brief={t! + 1}>Brief {t! + 1}</b>{kopf[t!] ? ` · ${kopf[t!]}` : ""}</span> : null;
        return <div key={i} className="stapel-seite-block">
          {i === 0 ? (briefKopf && <div className="stapel-spalt erster">{briefKopf}</div>) : <div className={`stapel-spalt${art ? ` an ${art}` : ""}`}>
            <button type="button" className="stapel-schnitt" aria-pressed={!!art} disabled={weg.has(i) && !art} onClick={() => umschalten(i)} data-schnitt={i} data-schnitt-art={art || "aus"}
              aria-label={art ? `Schnitt vor Seite ${i + 1} entfernen` : `Vor Seite ${i + 1} trennen`} title={art ? "Tippen: Schnitt entfernen" : "Tippen: hier trennen"}>
              <Scissors size={14} aria-hidden="true"/>{art ? (briefKopf || <span className="stapel-briefkopf">Schnitt</span>) : <span className="stapel-spalt-text">hier trennen</span>}</button>
            {art === "vorschlag" && <Info label="Warum hier getrennt?" titel="Warum hier getrennt?" punkte={[`Vorgeschlagen, weil: ${(analyse.vorschlag.gruende.get(i) || ["Briefanfang erkannt"]).join(", ")}. Tippen auf die Linie entfernt den Schnitt.`]}/>}
            {art === "sicher" && <span className="stapel-spalt-art">Trennblatt</span>}
            {!art && briefKopf}
          </div>}
          <div className={`stapel-seite${weg.has(i) ? " weg" : ""}${t !== undefined ? ` teil-${t % 2}` : ""}`} data-stapel-seite={i}>
            <SeiteBild file={file} i={i} bild={s.bild} drehung={drehung[i] || 0}/>
            {!(drehung[i] || 0) && (s.zeilen || []).flatMap((z, j) => (z.unsicher || []).map((u) => {
              const len = Math.max(1, z.text.length), x = (z.x ?? 6) + (z.w ?? 88) * (u.s / len), w = (z.w ?? 88) * (u.l / len);
              return <button key={`${j}-${u.s}`} type="button" className="stapel-wort" style={{ left: `${x}%`, top: `${z.y}%`, width: `${Math.max(w, 2)}%`, height: `${Math.max(z.h ?? 2, 1.2)}%` }}
                aria-label={`Unsicher: ${z.text.slice(u.s, u.s + u.l)}`} title={z.text.slice(u.s, u.s + u.l)} onClick={() => wortOeffnen({ seite: i, zeile: j, s: u.s, l: u.l })} data-unsicher-wort={z.text.slice(u.s, u.s + u.l)}/>;
            }))}
            <span className="stapel-seite-knoepfe">
              <span className="leise">{i + 1}</span>
              {weg.has(i) ? <><span className="stapel-weg" data-stapel-weg>{wegWahl.get(i) === "von dir" ? "weggelassen" : `weggelassen · ${wegWahl.get(i)}`}</span>
                <button type="button" className="button secondary klein" onClick={() => weglassen(i)} data-seite-zurueck={i}><Undo2 size={14} aria-hidden="true"/>Rückgängig</button></>
                : <>{analyse.beilage?.includes(i) && <span className="stapel-beilage" data-stapel-beilage>Beilage/Werbung?</span>}
                  <button type="button" className="info-knopf" onClick={() => setDrehung((d) => ({ ...d, [i]: ((d[i] || 0) + 90) % 360 }))} aria-label={`Seite ${i + 1} drehen`} title="Drehen" data-seite-drehen={i}><RotateCw size={16}/></button>
                  <button type="button" className="info-knopf" onClick={() => weglassen(i)} aria-label={`Seite ${i + 1} weglassen`} title="Seite weglassen" data-seite-weglassen={i}><Trash2 size={16}/></button></>}
            </span>
          </div>
        </div>;
      })}
    </div>
  </div>;
}

/** Eine Seite: erst das Bildchen, sobald sie in Sicht kommt die volle Seite (nur sichtbare Seiten werden gezeichnet). */
function SeiteBild({ file, i, bild, drehung }: { file: File; i: number; bild: string; drehung: number }) {
  const c = useRef<HTMLCanvasElement>(null); const [da, setDa] = useState(false);
  const verh = useMemo(() => bildVerhaeltnis(bild), [bild]);
  const zeichnen = useCallback(async () => {
    const el = c.current; if (!el) return;
    const breite = Math.min(1400, Math.round((el.parentElement?.clientWidth || BAND_BREITE) * Math.min(2, window.devicePixelRatio || 1)));
    try { await stapelSeiteZeichnen(file, i, el, breite, drehung); setDa(true); } catch { /* Bildchen bleibt */ }
  }, [file, i, drehung]);
  useEffect(() => {
    const el = c.current; if (!el) return;
    if (!("IntersectionObserver" in window)) { void zeichnen(); return; }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); void zeichnen(); } }, { rootMargin: "400px" });
    io.observe(el); return () => io.disconnect();
  }, [zeichnen]);
  const quer = drehung % 180 !== 0;
  return <div className="stapel-seite-bild" style={{ aspectRatio: `1 / ${quer ? 1 / verh : verh}` }}>
    {!da && <img src={bild} alt="" aria-hidden="true" style={drehung ? { transform: `rotate(${drehung}deg)` } : undefined}/>}
    <canvas ref={c} className={da ? "da" : ""} aria-label={`Seite ${i + 1}`}/>
  </div>;
}
