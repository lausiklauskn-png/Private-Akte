// „Mit großer KI sortieren“ (Klaus 28.11.2026): Hinweg pseudonymisiert (Pseudo-Kern aus PseudoDoc), Auftrag mit Fachliste und Fachregel
// (lib/ki-sortieren.ts), Plan zurück, Liste zum Ändern, Bestätigen. Kein Netzweg: Zwischenablage + Seite öffnet sich, oder Datei für eine
// Claude-Code-Sitzung. Der Plan ist Daten, nie Anweisung. Lehrfälle bleiben auf dem Gerät.
import { fuerKiKuerzen } from "./ki-kuerzen.ts";
import { fremdDrin, fremdFrage, FREMD_NEIN } from "./fremd-frage.ts";
import { zaehlen } from "./lernbericht.ts";
import { vorbildZeile, type VorbildSpeicher } from "../lib/vorbild.ts";
/** 2.28.130: gemerkte Vorbilder (Hash → Werte, von der App beim Abgleich geschrieben) */
const vorbildSpeicher = (): VorbildSpeicher => { try { return JSON.parse(localStorage.getItem("do-vorbilder-v1") || "{}") || {}; } catch { return {}; } };
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Bot, Check, Copy, Download, Sparkles, X } from "lucide-react";
import type { Datei } from "../lib/typen.ts";
import { gesperrt, offeneFelder, vonHandGeaendert } from "../lib/siebe.ts";
import { KATEGORIEN } from "../lib/kategorien.ts";
import { lehrModell, type LehrModell } from "../lib/lehrmodell.ts";
import { sortierAuftrag, planPruefen, lehrfall, firmenBleiben, firmenSchuetzen, echteLecks, type PlanEintrag, type Lehrfall } from "../lib/ki-sortieren.ts";
import { auftragMaskierenBreit, getipptVerdecken } from "../lib/maske-breit.ts";
import { antwortenZurueck, kennung as kennungAus, type Stueck } from "../lib/pseudo/auftrag.ts";
import { rueckwegPruefen } from "../lib/pseudo/rueckweg.ts";
import { herunterladen, nativSpeichern } from "./quellen.ts";
import { DateiAktionen, FeldAendern, Steckbrief } from "./seiten.tsx";
import type { Pseudonymisierer } from "../lib/maske/ki-auftrag.ts";
import { Info, KurzWort } from "./ui.tsx";
import { listenName as listenNameGanz, ohneEndung } from "./namens-vorschlag.ts";
const listenName = (...a: Parameters<typeof listenNameGanz>) => ohneEndung(listenNameGanz(...a));
import { Aktiv } from "../stapel-werkzeug/aktiv.tsx";
import type { AppZustand } from "./app.tsx";
import { formularSetzen, useFormularId } from "./formular.ts";
import { bekanntePersonen, personenBereit } from "./personen-bekannt.ts";
import { rahmen, rahmenLeck, rahmenLeckGenau } from "./rahmen.ts";
import { offenFuerKi } from "./ziel.tsx";
import { istGesundheit } from "./gesundheit.ts";

const KIS = [
  { name: "Claude", url: "https://claude.ai/new" },
  { name: "ChatGPT", url: "https://chatgpt.com/" },
  { name: "Gemini", url: "https://gemini.google.com/app" },
];
const LEHR = "do-lehrfaelle";

function modul25(): Promise<Pseudonymisierer | null> {
  const w = window as unknown as { SbkimPseudonym?: Pseudonymisierer };
  if (w.SbkimPseudonym) return Promise.resolve(w.SbkimPseudonym);
  return new Promise((ok) => {
    const s = document.createElement("script");
    s.src = "./vendor/maske/25_pseudonym.js";
    s.onload = () => ok(w.SbkimPseudonym || null);
    s.onerror = () => ok(null);
    document.head.appendChild(s);
  });
}

async function kopieren(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy"); t.remove(); return ok;
  }
}

/** Lehrfälle nur auf diesem Gerät (Speicher der App), höchstens 2000, nie in ein Repo und nie hinaus. */
export function lehrfaelleMerken(neu: Lehrfall[]) {
  try { const alt = JSON.parse(localStorage.getItem(LEHR) || "[]") as Lehrfall[]; localStorage.setItem(LEHR, JSON.stringify([...alt, ...neu].slice(-2000))); } catch { /* ohne Speicher: nur nicht gemerkt */ }
}
/** Das Wortmodell aus den Lehrfällen dieses Geräts (neu gerechnet, wenn Lehrfälle dazukommen). Wirkt still im Hintergrund. */
let lehrStand: { n: number; m: LehrModell | null } = { n: -1, m: null };
export function lehrModellGeraet(): LehrModell | null {
  try {
    const roh = localStorage.getItem(LEHR) || "[]";
    if (roh.length !== lehrStand.n) lehrStand = { n: roh.length, m: lehrModell(JSON.parse(roh) as Lehrfall[]) };
  } catch { lehrStand = { n: -1, m: null }; }
  return lehrStand.m;
}
export function lehrfaelleZahl(): number { try { return (JSON.parse(localStorage.getItem(LEHR) || "[]") as unknown[]).length; } catch { return 0; } }

type Auftrag = { id: string; text: string; map: Record<string, string>; pfad: Record<string, string>; fassung: Record<string, string>; p: Pseudonymisierer; /** Auswahl beim Bauen (HS4 17.12.: nie einen alten Auftrag kopieren) */ auswahl?: string; /** Kennung je Datei beim Bauen (Prüf-Sitzung Punkt 5) */ ident?: Record<string, string>; /** Zahl der Teile beim Bauen (Antwort ohne Auftragsnummer bei mehreren Teilen abweisen) */ teile?: number };
type Uebersicht = Array<{ kennung: string; datum?: string; art?: string; absender?: string }>;
type Zeile = PlanEintrag & { pfad: string; name: string; kern?: string; begruendungEcht: string; absenderEcht?: string; betrifftEcht?: string; vorgangEcht?: string; wahl: string; an: boolean; auge?: boolean; stift?: boolean; /** 0.4.58: was von dir ist und die KI anders sieht – alt → neu mit Haken */ wider?: Array<{ feld: Umstritten; alt: string; neu: string; an: boolean }> };
type Umstritten = "kategorie" | "schriftstueck" | "absender" | "betrifft";

const textVon = (d: Datei) => d.volltext || d.kopfText || "";
// Klaus 30.11. (Tablet stürzte ab 33 Dateien beim Pseudonymisieren ab): zum Sortieren reicht der Anfang jeder Datei, und ein Auftrag
// nimmt höchstens TEIL Dateien – offene zuerst; der Rest kommt mit dem nächsten Auftrag.
const KI_TEXT = 3000, TEIL = 20;
// 0.4.45 (Klaus 17.12.: „nicht 13× kopieren“): größere Teile – so viel Text je Auftrag wie bisher 20 × 3000 Zeichen (dieselbe Last für das
// Pseudonymisieren am Tablet), bei vielen Dateien aber je Datei nur der Anfang (1200 Zeichen, reicht zum Einordnen): bis zu 50 Dateien je Auftrag.
const TEIL_ZEICHEN = TEIL * KI_TEXT, TEIL_MAX = 50, KURZ_TEXT = 1200;
/** Zeichen je Datei und Dateien je Auftrag für n Dateien. */
export const teilGroesse = (n: number) => { const je = n > TEIL ? KURZ_TEXT : KI_TEXT; return { je, anzahl: Math.max(1, Math.min(TEIL_MAX, Math.floor(TEIL_ZEICHEN / je))) }; };
/** 0.4.45 (HS4/Klaus 17.12. 06:40): der Knopf verspricht nur, was ein Schritt erledigt – Kopierweg „· n in k Teilen“, Direkt-Weg alle n. */
export function kiKnopfText(n: number): { lang: string; kurz: string } {
  let weg = "";
  try { weg = localStorage.getItem("do-ki-weg") || ""; } catch { /* */ }
  const direkt = typeof rahmen()?.kiDirekt === "function" && weg !== "kopieren";
  const k = Math.max(1, Math.ceil(n / teilGroesse(n).anzahl));
  if (direkt || k <= 1) return { lang: `Mit KI bearbeiten (${n})`, kurz: `KI (${n})` };
  return { lang: `Mit KI bearbeiten · ${n} in ${k} Teilen`, kurz: `KI · ${k} Teile` };
}
/** Offen für die KI: noch nicht durch alle Siebe oder ein Feld offen. Fertig Sortiertes geht nicht noch einmal (Klaus 17.12.). */
/** Kennung einer Datei für Auftrag und Auswahl: Pfad + Größe + Prüfsumme (sonst Änderungszeit) – nach „Leeren“ hat eine neue Datei gleichen Namens eine andere. */
const identVon = (d: Datei) => `${d.pfad}|${d.groesse}|${d.geaendert}`; // ohne Prüfsumme: die kommt beim Einlesen oft erst später nach
// Gesundheitsriegel: eigene Datei `src/gesundheit.ts` (ohne Oberfläche), damit die Probe ihn ohne Browser prüft (HS4 17.12.)
export { istGesundheit };

// 0.4.45 (Klaus 17.12., Endlosschleife „wieder D01–D20“): der Stand der Karte (Aufträge, welcher Teil dran ist, gelesene Pläne, Antwort) bleibt
// erhalten, wenn die Karte neu gezeichnet wird (Seitenwechsel, Rahmen) – nur im Speicher dieser Sitzung, die Zuordnung der Platzhalter geht nie
// auf die Platte. Eine neue Auswahl beginnt neu.
const KI_STAND: Record<string, unknown> = {};
/** „0:42“ / „1:05:03“ – Zeit seit dem Start eines Teils. */
const uhrText = (ms: number) => { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`; };
/** 2.28.124 (HS5/Klaus 17.12.): Direkt mit Claude in Teilen zu höchstens 12 Briefen (vorher bis 50 in einer Anfrage). */
export const DIREKT_TEIL = 12;
const DIREKT_KEY = "do-ki-direkt-v1";
type DirektMerker = { laeuft: boolean; n?: number; j?: number; zeit: number; ende?: { text: string; halt?: boolean } };
function direktMerken(m: DirektMerker) { try { sessionStorage.setItem(DIREKT_KEY, JSON.stringify(m)); } catch { /* ohne Sitzungsspeicher: nur im Speicher */ } }
function direktGemerkt(): DirektMerker | null { try { return JSON.parse(sessionStorage.getItem(DIREKT_KEY) || "null"); } catch { return null; } }
function useStand<T>(k: string, anfang: T | (() => T)): [T, (v: T | ((a: T) => T)) => void] {
  // 0.4.56 (Fund beim Vergleich auf dem echten Weg): der Stand steht außerhalb der Karte und meldet sich bei der gerade gezeigten. Vorher schrieb ein laufender „Direkt mit
  // Claude“ nach einem Seitenwechsel in die abgebaute Karte – die Briefe gingen hinaus, die Vorschläge verloren, und es stand „wurde unterbrochen“ da.
  if (!(k in KI_STAND)) KI_STAND[k] = typeof anfang === "function" ? (anfang as () => T)() : anfang;
  const v = useSyncExternalStore(standHoeren, () => KI_STAND[k] as T);
  const set = useCallback((n: T | ((a: T) => T)) => { const a = KI_STAND[k] as T, w = typeof n === "function" ? (n as (a: T) => T)(a) : n; if (Object.is(a, w)) return; KI_STAND[k] = w; for (const f of [...KI_HOERER]) f(); }, [k]);
  return [v, set];
}
const KI_HOERER = new Set<() => void>(), standHoeren = (f: () => void) => { KI_HOERER.add(f); return () => { KI_HOERER.delete(f); }; };

// KI je Zeile (Strang A3): „Mit KI einordnen“ an einer Zeile in „Sortieren“ setzt die Auswahl auf genau diese Datei.
// Auswahl für die KI (0.4.42, Klaus: viele Dateien auf einmal, z. B. 100): Haken in „Bitte prüfen“ → „Mit KI bearbeiten (n)“.
// Eine einzelne Datei (Stift › „Mit KI einordnen“) ist dasselbe mit einem Eintrag.
let kiNur: string[] | null = null; const kiNurHoerer = new Set<() => void>();
export function kiNurSetzen(pfad: string | null) { kiWahlSetzen(pfad ? [pfad] : null); }
export function kiWahlSetzen(pfade: string[] | null) { kiNur = pfade && pfade.length ? [...pfade] : null; kiNurHoerer.forEach((h) => h()); const pfad = kiNur; if (pfad) karteHolen(); }
/** HS4/Klaus 17.12.: die Karte kann erst nach dem Seitenwechsel da sein – bis 3 s warten, dann ins Bild holen und kurz hervorheben. */
function karteHolen(start = Date.now()) {
  const k = document.querySelector<HTMLElement>("[data-ki-sortieren]");
  if (!k) { if (Date.now() - start < 3000) setTimeout(() => karteHolen(start), 80); return; }
  requestAnimationFrame(() => { k.scrollIntoView({ behavior: "smooth", block: "start" }); k.classList.add("ki-hervor"); setTimeout(() => k.classList.remove("ki-hervor"), 1800); });
}
const useKiNur = () => useSyncExternalStore((h) => { kiNurHoerer.add(h); return () => { kiNurHoerer.delete(h); }; }, () => kiNur);
// 0.4.57 (HS5/Klaus 23.12.2026: dieselbe Datei 3–4-mal an Claude geschickt, jedes Mal wieder offen): je Datei wird gezählt, wie oft Claude sie schon beantwortet hat.
// Nach zwei Mal geht sie nur noch nach Rückfrage hinaus, und es steht da, warum sie offen ist. Gemerkt wird nur ein Hash der Datei und die Zahl.
export const KI_VERSUCHE_MAX = 2;
const VERSUCHE_KEY = "do-ki-versuche-v1";
const versuche = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(VERSUCHE_KEY) || "{}") || {}; } catch { return {}; } };
const versucheVon = (d: Datei) => versuche()[kurzHash(identVon(d))] || 0;
function versuchMerken(l: Datei[]) { const v = versuche(); for (const d of l) { const h = kurzHash(identVon(d)), n = (v[h] || 0) + 1; delete v[h]; v[h] = n; } try { localStorage.setItem(VERSUCHE_KEY, JSON.stringify(Object.fromEntries(Object.entries(v).slice(-2000)))); } catch { /* nur zählen, nie blockieren */ } }
const FELD_WORT: Record<string, string> = { schriftstueck: "Art", kategorie: "Bereich", absender: "Absender", betrifft: "Person", datum: "Datum", frist: "Frist" };
/** Die KI widerspricht einem von dir bestätigten Dokument mit derselben Nummer – das kann sie nicht selbst entscheiden, noch einmal fragen hilft nie. */
const kiWiderspruch = (d: Datei) => (offeneFelder(d) as Array<keyof Datei["felder"]>).some((f) => /die KI sagt „/.test((d.felder[f] as { grund?: string } | undefined)?.grund || ""));
/** 0.4.58 (HS5/Klaus 23.12.): bestätigte oder mit dem Stift gesetzte Werte überschreibt die KI nie still. Vom Stift: ohne Haken, nur bestätigt: mit Haken. */
function widerVon(d: Datei, neu: Partial<Record<Umstritten, string | undefined>>): NonNullable<Zeile["wider"]> {
  return (Object.entries(neu) as Array<[Umstritten, string | undefined]>).flatMap(([feld, w]) => { const a = d.felder[feld];
    if (!w || !a?.wert || a.quelle !== "du" || a.wert.trim().toLocaleLowerCase("de") === w.trim().toLocaleLowerCase("de") || gleicherName(feld, a.wert, w)) return [];
    return [{ feld, alt: a.wert, neu: w, an: !vonHandGeaendert(a) }]; });
}
/** 0.4.58: Bereich, Absender und Person stehen schon von dir fest (Stift oder wandernde Korrektur) – für die KI ist hier nichts mehr offen */
const vonDirFest = (d: Datei) => (["kategorie", "absender", "betrifft"] as const).every((f) => { const w = d.felder[f]; return !!w?.wert && (vonHandGeaendert(w) || (w.sicher && (w.grund || "").startsWith("wie bestätigtes Dokument"))); });
/** Derselbe Name in anderer Schreibung? Absender: gleich bis auf die Rechtsform. Person: gleich bis auf die Anrede oder den fehlenden Vornamen. */
export function gleicherName(feld: string, a: string, b: string): boolean {
  if (feld !== "absender" && feld !== "betrifft") return false;
  const teile = (t: string) => t.toLocaleLowerCase("de").replace(/\b(?:gmbh|mbh|ag|kg|kgaa|ohg|gbr|ug|se|e\. ?v\.?|ev|eg|co|haftungsbeschränkt|herrn?|frau|dr)\b\.?/gu, " ").split(/[^\p{L}\d]+/u).filter(Boolean);
  const x = teile(a), y = teile(b); if (!x.length || !y.length) return false;
  if (x.join(" ") === y.join(" ")) return true;
  return feld === "betrifft" && (x.length === 1 || y.length === 1) && x[x.length - 1] === y[y.length - 1];
}
/** „Absender: bestätigtes Dokument sagt „X“ – die KI sagt „Y““ – warum die Datei noch offen ist */
export const warumOffen = (d: Datei) => (offeneFelder(d) as Array<keyof Datei["felder"]>).slice(0, 2).map((f) => { const g = ((d.felder[f] as { grund?: string } | undefined)?.grund || "").replace(/^wie bestätigtes Dokument:\s*/, "bestätigt ist ").replace(/,?\s*bitte prüfen$/, ""); return `${FELD_WORT[f] || f}${g ? ` (${g})` : " fehlt"}`; }).join(", ");
export function KiSortierenKarte({ z }: { z: AppZustand }) {
  const fid = useFormularId(); // 0.4.44: EIN Bearbeiten-Formular seitenweit
  const kandidaten = useMemo(() => z.dateien.filter((d) => !gesperrt(d) && !d.doppeltVon && textVon(d).trim().length > 20), [z.dateien]);
  const offenZahl = kandidaten.filter(offenFuerKi).length;
  const nur = useKiNur();
  const nurSet = useMemo(() => new Set(nur || []), [nur]);
  // Gewählt: alle gewählten mit Text gehen mit (in Teilen zu TEIL); gewählte ohne lesbaren Text stehen mit Namen da.
  const gewaehltMit = useMemo(() => (nur ? kandidaten.filter((d) => nurSet.has(d.pfad)) : []), [nur, kandidaten, nurSet]);
  const gewaehltOhne = useMemo(() => (nur ? z.dateien.filter((d) => nurSet.has(d.pfad) && !gesperrt(d) && !d.doppeltVon && textVon(d).trim().length <= 20) : []), [nur, z.dateien, nurSet]);
  const nurDatei = nur?.length === 1 ? gewaehltMit[0] || null : null;
  // Mehrere gewählt: nur, was noch offen ist (fertig Sortiertes und schon Übernommenes nie noch einmal); eine einzelne Datei geht immer.
  // 0.4.45 (HS4/Klaus 17.12. 06:40): Gesundheit geht ab Werk nicht an die KI – Wahl der Akte (DO_RAHMEN.gesundheitZurKi), sonst eigener Haken (ab Werk aus)
  const gesundHaken = typeof rahmen()?.gesundheitZurKi === "function";
  // HS4 17.12. (wie FA M5): der dauerhafte Schalter liegt in der Akte (✦) bzw. eigenständig unter Einstellungen; an der Karte gilt „mitsenden“ nur für diesen Lauf
  const gesundEigen = (() => { try { return localStorage.getItem("do-ki-gesundheit") === "frei"; } catch { return false; } })();
  const [gesundEinmal, setGesundEinmal] = useStand("gesundEinmal", false);
  const gesundFrei = (gesundHaken ? (() => { try { return rahmen()!.gesundheitZurKi!() === "frei"; } catch { return false; } })() : gesundEigen) || gesundEinmal;
  // 2.28.125 (HS5): „Mit KI bearbeiten“ auch für fertige Briefe – sind nur fertige gewählt, gehen sie mit; enthält die Auswahl Offenes, bleibt es bei 0.4.45
  // (nur Offenes, sonst Endlosschleife über schon Sortiertes), die fertigen kommen per Knopf „Auch die n fertigen mitsenden“ dazu
  const [auchFertige, setAuchFertige] = useState(false);
  useEffect(() => { setAuchFertige(false); }, [nur]);
  const nurOffen = useMemo(() => (nur ? gewaehltMit.filter(offenFuerKi) : []), [nur, gewaehltMit]);
  const mitFertigen = !!nur?.length && (nur.length === 1 || auchFertige || !nurOffen.length);
  const teilRoh = useMemo(() => { if (nur) return mitFertigen ? gewaehltMit : nurOffen; return kandidaten.filter(offenFuerKi); }, [kandidaten, nur, gewaehltMit, mitFertigen, nurOffen]); // Prüf-Sitzung 17.12. (Punkt 6): ohne Offenes kein Auftrag
  const gesundZurueck = gesundFrei ? 0 : teilRoh.filter(istGesundheit).length;
  const teil = useMemo(() => gesundFrei ? teilRoh : teilRoh.filter((d) => !istGesundheit(d)), [teilRoh, gesundFrei]);
  const teilAlle = teil;
  const groesse = teilGroesse(teil.length), teileZahl = Math.max(1, Math.ceil(teil.length / groesse.anzahl));
  // HS4 17.12. (Z): EINE Zahlenzeile „53 gewählt → 36 gehen an die KI (10 fertig, 3 ohne Text, 2 doppelt, …)“ – keine Gruppe ohne Hinweis
  const zahlen = useMemo(() => {
    const basis = nur ? z.dateien.filter((d) => nurSet.has(d.pfad)) : z.dateien;
    const doppelt = basis.filter((d) => gesperrt(d) || !!d.doppeltVon).length;
    const mitText = basis.filter((d) => !gesperrt(d) && !d.doppeltVon && textVon(d).trim().length > 20);
    const ohne = basis.length - doppelt - mitText.length;
    const fertig = mitFertigen ? 0 : mitText.filter((d) => !offenFuerKi(d)).length;
    return { basis: basis.length, doppelt, ohne, fertig };
  }, [nur, nurSet, z.dateien]);
  const ohneText = z.dateien.filter((d) => !gesperrt(d) && !d.doppeltVon).length - kandidaten.length;
  const [auftrag, setAuftrag] = useStand<Auftrag | null>("auftrag", null);
  // Große Mengen in Teilen (Klaus 14.12.: „Auftrag 2 von 8 kopiert“): alle Aufträge werden vorab gebaut; gelesen wird Teil für Teil.
  const [auftraege, setAuftraege] = useStand<Auftrag[]>("auftraege", []);
  const k = Math.max(0, auftraege.findIndex((a) => a.id === auftrag?.id));
  /** Der nächste Auftrag nach Teil `ab`, in dem noch etwas offen ist (schon Übernommenes zählt als erledigt). */
  const naechsterOffen = (ab: number, erledigt: Set<string> = new Set()) => {
    const nach = new Map(z.dateien.map((d) => [d.pfad, d]));
    return auftraege.slice(ab + 1).find((a) => Object.keys(a.fassung).some((kn) => { const d = nach.get(a.pfad[kn]); return !!d && !erledigt.has(d.pfad) && offenFuerKi(d); })) || null;
  };
  // Fortschritt über alle Aufträge: wie viele der gesendeten Dateien inzwischen sortiert sind
  const fortschritt = useMemo(() => {
    const pfade = auftraege.flatMap((a) => Object.keys(a.fassung).map((kn) => a.pfad[kn]));
    const nach = new Map(z.dateien.map((d) => [d.pfad, d]));
    return { gesamt: pfade.length, fertig: pfade.filter((p) => { const d = nach.get(p); return !d || !offenFuerKi(d); }).length };
  }, [auftraege, z.dateien]);
  const [erkennen, setErkennen] = useState<{ n: number; gesamt: number; seite?: number; seiten?: number } | null>(null);
  const nameVon = (pfad: string) => z.dateien.find((d) => d.pfad === pfad)?.name || pfad;
  // Klaus 29.11. (Gerätetest): 9 von 12 Dateien gingen nicht an die KI, weil die Prüfung darin noch echte Angaben fand – zu sehen war
  // nur eine Zahl. Jetzt steht da, welche Dateien und welche Angabe; ein Tipp verdeckt diese Angaben auch und erstellt den Auftrag neu.
  const [zurueck, setZurueck] = useStand<Array<{ name: string; wert: string; pfad?: string }>>("zurueck", []);
  const [zurueckAuge, setZurueckAuge] = useState("");
  const [verdeckenExtra, setVerdeckenExtra] = useStand<string[]>("verdeckenExtra", []);
  const [antwort, setAntwort] = useStand("antwort", "");
  const [zeilen, setZeilen] = useStand<Zeile[]>("zeilen", []);
  const [meldungen, setMeldungen] = useStand<string[]>("meldungen", []);
  // 2.28.124: lief „Direkt mit Claude“, als die Seite neu geladen wurde (z. B. von der Hülle), steht das hier – nie still auf dem Anfangszustand
  const [info, setInfo] = useStand<{ text: string; halt?: boolean } | null>("info", () => { // nur beim ersten Aufbauen in dieser Sitzung gelesen
    const m = direktGemerkt(); if (!m || Date.now() - m.zeit > 6 * 3600000) return null;
    if (m.laeuft) {
      const t = { text: `„Direkt mit Claude“ wurde unterbrochen${m.j && m.n ? ` (bei Teil ${m.j} von ${m.n})` : ""} – die Seite wurde neu geladen, die Antwort kam nicht mehr an. Nichts übernommen. „Direkt mit Claude“ noch einmal tippen.`, halt: true };
      direktMerken({ laeuft: false, zeit: Date.now(), ende: t }); return t;
    }
    return m.ende?.text ? m.ende : null;
  });
  // Klaus 29.11. (Gerätetest): die KI schickte nach den Rückfragen nur 2 von vielen – die übrigen blieben gelb, ohne Hinweis, wie es weitergeht.
  // Gemerkt wird, welche Kennungen schon einen Plan hatten; was fehlt, lässt sich mit einem Tipp nachfordern.
  const [gelesen, setGelesen] = useStand<Set<string>>("gelesen", new Set());
  // Eine neue Auswahl (andere Dateien) beginnt neu; dieselbe Auswahl (z. B. noch einmal „Mit KI bearbeiten“) macht beim nächsten Teil weiter.
  // 0.4.45 (HS4 17.12.): die ganze Auswahl zählt (vorher nur Zahl, erste und letzte – eine andere Auswahl gleicher Länge nahm den alten Auftrag)
  // Prüf-Sitzung 17.12. (Punkt 5): auch ohne Auswahl (alle Kandidaten) und mit Größe/Prüfsumme – ein neuer Stapel oder „Leeren“ + Dateien gleichen Namens beginnt neu
  const idents = useMemo(() => (nur ? z.dateien.filter((d) => nurSet.has(d.pfad)) : kandidaten).map(identVon), [nur, nurSet, z.dateien, kandidaten]);
  const auswahlKey = useMemo(() => kurzHash([...idents].sort().join("\n")), [idents]);
  useEffect(() => {
    if (KI_STAND.auswahl === auswahlKey) return;
    // 2.28.124 (HS5/Klaus 17.12.): während „Direkt mit Claude“ läuft, setzt eine geänderte Liste die Karte nicht zurück (vorher stand danach alles
    // wieder am Anfang – ohne Meldung, ohne Ergebnis)
    if (KI_STAND.direktLaeuft) { KI_STAND.auswahl = auswahlKey; return; }
    // Mit Auswahl: jede andere Auswahl beginnt neu. Ohne Auswahl: nur, wenn Dateien dazukommen (neuer Stapel, „Leeren“ + neue gleichen Namens) –
    // eine entfernte oder fertig sortierte Datei lässt den laufenden Auftrag stehen.
    const vorher = KI_STAND.idents as Set<string> | undefined, modus = nur ? "wahl" : "alle";
    const war = "auswahl" in KI_STAND;
    const neuBeginnen = war && (!!nur || KI_STAND.modus !== modus || !vorher || idents.some((i) => !vorher.has(i)));
    KI_STAND.auswahl = auswahlKey; KI_STAND.idents = new Set(idents); KI_STAND.modus = modus;
    if (neuBeginnen) { setGesundEinmal(false); setAuftrag(null); setAuftraege([]); setZurueck([]); setGelesen(new Set()); setZeilen([]); setAntwort(""); setMeldungen([]); setLeckAus({}); setInfo(null); }
  }, [auswahlKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const [laeuft, setLaeuft] = useStand("laeuft", false); // auch nach einem Seitenwechsel: sonst ließe sich ein zweiter Lauf daneben starten
  // 2.28.124 (G, HS5/Klaus 17.12.: „Wird pseudonymisiert … Teil 3 von 3“ ohne Bewegung): EINE Fortschrittszeile mit Punkten und Balken für alles, was
  // vor dem Kopieren/Senden rechnet (Übersicht, Pseudonymisieren je Teil, Neubau und Prüfung vor dem Kopieren, Schlüssel holen) – nie still.
  const [bau, setBau] = useStand<{ k: number; n: number; text: string } | null>("bau", null);
  const zeichnen = () => new Promise<void>((ok) => setTimeout(ok, (globalThis as { __kiBauPause?: number }).__kiBauPause ?? 40)); // Proben/Fotos dürfen verlängern // dem Browser Zeit geben, Zeile und Balken zu zeichnen, bevor gerechnet wird
  // keine Extra-Pause: was danach kommt, wartet ohnehin (Nachladen, Leck-Prüfung der Akte) – die Zeile ist beim nächsten Bild da
  async function mitBau<T>(text: string, f: () => Promise<T>): Promise<T> { setBau({ k: 0, n: 1, text }); try { return await f(); } finally { setBau(null); } }
  const [fragen, setFragen] = useState("");
  // Klaus 28.11.: die KI soll erst nachfragen, bevor der Plan zurückkommt. Ab Werk an, gemerkt.
  const [rueckfragen, setRueckfragen] = useState(() => { try { return localStorage.getItem("do-ki-rueckfragen") !== "aus"; } catch { return true; } });
  const rueckfragenSetzen = (b: boolean) => { setRueckfragen(b); try { localStorage.setItem("do-ki-rueckfragen", b ? "an" : "aus"); } catch { /* nur für diese Sitzung */ } };

  async function erstellen(extra: string[] = verdeckenExtra, o: { ohneRueckfragen?: boolean; anzahl?: number; ohnePfade?: Set<string> } = {}): Promise<Auftrag[] | null> { zaehlen("ki.gefragt"); setLeckAus({}); // neue Nummern: was früher zurückblieb, wird neu geprüft und gefragt
   
    // 2.28.124 (Direkt „weiter“ nach Tagesgrenze/Anhalten): was schon einen Vorschlag hat, geht nicht noch einmal hinaus; die Vorschläge bleiben stehen
    const teil = o.ohnePfade ? teilAlle.filter((d) => !o.ohnePfade!.has(d.pfad)) : teilAlle;
    // HS4 17.12. (Nachtrag c): nichts mehr offen → kein Auftrag, der Stand wird verworfen (nie „0 Aufträge“)
    if (!teil.length) { if (o.ohnePfade?.size) { setInfo({ text: "Alles hat schon einen Vorschlag – prüfen und „Alles übernehmen“." }); return null; } verwerfen(); setInfo({ text: "Nichts mehr offen – kein Auftrag nötig." }); return null; }
    setLaeuft(true); setInfo(null); if (!o.ohnePfade?.size) { setZeilen([]); setMeldungen([]); }
    let p: Awaited<ReturnType<typeof modul25>>, halt: Awaited<ReturnType<typeof personenBereit>>;
    try { p = await modul25(); halt = await personenBereit((t) => window.confirm(t)); } catch (e) { setLaeuft(false); setInfo({ text: `Vorbereiten ging nicht: ${(e as Error)?.message || e}. Es ist nichts hinausgegangen.`, halt: true }); return null; }
    if (halt) { setLaeuft(false); setInfo({ text: halt, halt: true }); return null; }
    if (!p) { setLaeuft(false); setInfo({ text: "Das Pseudonymisieren ließ sich nicht laden – es geht nichts hinaus.", halt: true }); return null; }
    const alle: Auftrag[] = [], allesZurueck: Array<{ name: string; wert: string; pfad?: string }> = []; let gingen = 0;
    const g0 = teilGroesse(teil.length), g = o.anzahl ? { je: g0.je, anzahl: Math.min(g0.anzahl, o.anzahl) } : g0, n = Math.max(1, Math.ceil(teil.length / g.anzahl));
    setBau({ k: 0, n: n + 1, text: `Übersicht wird vorbereitet … (${teil.length} ${teil.length === 1 ? "Datei" : "Dateien"})` }); await zeichnen();
    try {
    // „weiter“: Kennungen zählen hinter den schon vorhandenen Vorschlägen weiter (sonst überschrieb D01 neu den alten Vorschlag D01)
    const ab0 = o.ohnePfade?.size ? Math.max(0, ...zeilen.map((x) => Number(x.kennung.replace(/\D/g, "")) || 0)) : 0;
    const uebersicht = uebersichtVon(teil, p, ab0);
    let gemeinsam: Record<string, string> = {}; // dieselbe Nummer/derselbe Name in Teil 1 und Teil 2 = derselbe Platzhalter
    for (let t = 0; t < n; t++) {
      const ab = t * g.anzahl, bis = Math.min(teil.length, (t + 1) * g.anzahl);
      setBau({ k: t + 1, n: n + 1, text: `Wird pseudonymisiert … Teil ${t + 1} von ${n} · Datei ${ab + 1}–${bis} von ${teil.length}` });
      await zeichnen();
      const r = einTeil(p, teil.slice(t * g.anzahl, (t + 1) * g.anzahl), ab0 + t * g.anzahl, extra, g.je, t + 1, o.ohneRueckfragen ? false : rueckfragen, uebersicht, { vorher: gemeinsam });
      gemeinsam = r.auftrag.map;
      alle.push(r.auftrag); allesZurueck.push(...r.zurueck); gingen += Object.keys(r.auftrag.fassung).length;
    }
    for (const a of alle) a.teile = alle.length;
    } catch (e) { setLaeuft(false); setBau(null); setInfo({ text: `Pseudonymisieren ging nicht: ${(e as Error)?.message || e}. Es ist nichts hinausgegangen.`, halt: true }); return null; }
    setBau(null);
    setZurueck(allesZurueck); setGelesen(new Set());
    setAuftraege(alle); setAuftrag(alle[0]);
    setLaeuft(false);
    setInfo({ text: `${gingen} Dateien pseudonymisiert${n > 1 ? ` in ${n} Aufträgen` : ""}${allesZurueck.length ? ` · ${allesZurueck.length} nicht an die KI gegangen (noch echte Angaben darin, Liste unten)${extra.length ? " – auch nach dem Verdecken; die bitte selbst prüfen" : ""}` : ""}. Firmen und Behörden bleiben lesbar.${!nur && offenZahl > teil.length ? ` Noch ${offenZahl - teil.length} offen – die kommen mit dem nächsten Auftrag.` : ""}` });
    return alle;
  }
  /** Ausschlussverfahren (HS4 17.12.): eine Übersicht über ALLE Dateien des Auftrags (Kennung, Datum, Art, Absender nur als Firma) –
   *  gleich in jedem Teil, damit die KI auch über Teilgrenzen hinweg aus Zeiträumen schließen kann. Personen-Absender gehen nicht mit. */
  // HS4 17.12. (Warnung aus FA #415): die Übersicht nur aus personensicheren Angaben – Datum, Art (feste Liste) und ein Absender, der eine Firma
  // ohne Titel/Personennamen ist UND die Maske allein unverändert übersteht. Was die Maske darin ändert, fällt weg; Unterlagen mit Leck: „(ohne Angaben)“.
  function absenderSicher(p: Pseudonymisierer, firmen: Set<string>, a?: string): string | undefined {
    const t = a?.replace(/\s+/g, " ").trim(); if (!t || !firmen.has(t)) return undefined;
    const m = auftragMaskierenBreit(p, [{ kennung: "U01", pfad: "u", art: "text", text: t, fassung: "", funde: 0, unsicher: [], leck: null, schon: false } as Stueck], { verdecken: bekanntePersonen(z.dateien), bleibt: [] });
    const raus = (m.stuecke[0]?.fassung || "").replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, "").trim();
    return raus === t && !/⟦/.test(raus) ? t : undefined;
  }
  function uebersichtVon(dateien: Datei[], p: Pseudonymisierer, ab = 0): Uebersicht {
    const firmenAlle = new Set(firmenBleiben(dateien.map((d) => d.felder.absender?.wert)));
    return dateien.map((d, i) => ({ kennung: kennungAus(ab + i), datum: d.felder.datum?.wert || undefined, art: d.felder.schriftstueck?.wert || undefined, absender: absenderSicher(p, firmenAlle, d.felder.absender?.wert) }));
  }
  /** Ein Teil: pseudonymisieren, prüfen, Auftrag bauen. Kennungen laufen über alle Teile (D01 … D100), damit keine doppelt vorkommt. */
  function einTeil(p: Pseudonymisierer, stueckDateien: Datei[], ab: number, extra: string[], je = KI_TEXT, nr = 1, fragenErst = rueckfragen, uebersicht: Uebersicht = [], fest: { kennungen?: string[]; id?: string; vorher?: Record<string, string> } = {}): { auftrag: Auftrag; zurueck: Array<{ name: string; wert: string; pfad?: string }> } {
    const kennungBei = (i: number) => fest.kennungen?.[i] ?? kennungAus(ab + i);
    const teil = stueckDateien;
    const pfad: Record<string, string> = {};
    let firmen = firmenBleiben(teil.map((d) => d.felder.absender?.wert));
    const bauen = (verdecken: string[]) => {
      const fs = firmenSchuetzen(firmen);
      const roh: Stueck[] = teil.map((d, i) => { const k = kennungBei(i); pfad[k] = d.pfad; return { kennung: k, pfad: d.pfad, art: "text", text: fs.schuetzen(fuerKiKuerzen(vorbildZeile(d, vorbildSpeicher()) + fuerKiKuerzen(textVon(d), je), je)), fassung: "", funde: 0, unsicher: [], leck: null, schon: false } as Stueck; });
      // Enge Maske der Familienakte + breite Ergänzung des Organizers (lib/maske-breit.ts): mögliche Namen werden mit verdeckt.
      const m0 = auftragMaskierenBreit(p, roh, { verdecken, bleibt: firmen }, fest.vorher ?? {}); // HS4/Klaus 17.12.: EINE Platzhalter-Tabelle je Auftrag, über alle Teile
      // Geprüft wird der Text, wie er hinausgeht (Firmen wieder lesbar). Firmen, Stellen und Berufe sind kein Leck (Klaus 29.11.:
      // „Bulex Rechtsanwalt“, „Rechtsanwalt“, „Allgemeine Vers“ hielten 10 von 12 Dateien zurück).
      // Prüfregler für die Proben (wie __stapelHaengtAb): enthält der Text diese Marke, gilt die Datei als „noch echte Angabe darin“
      const probeLeck = (globalThis as { __kiLeckProbe?: string }).__kiLeckProbe;
      const stuecke = m0.stuecke.map((s) => { const fassung = fs.zurueck(s.fassung); const l = [...new Set([...(s.leck && !firmen.some((f) => f.includes(String(s.leck))) ? [String(s.leck)] : []), ...(s.text.trim() ? echteLecks(fassung, m0.map, firmen) : [])])]; /* Prüf-Sitzung 17.12. (3a): Fund der Maske nicht überschreiben, vereinigen */ if (probeLeck && s.text.includes(probeLeck)) l.unshift(probeLeck); return { ...s, fassung, leck: l[0] ?? null, lecks: l }; });
      return { map: m0.map, stuecke };
    };
    // Klaus 29.11.: was die Prüfung nach dem Verdecken noch findet, wird gleich mit verdeckt und neu gerechnet (höchstens dreimal);
    // steht es in einer lesbaren Firma, verliert diese Firma ihren Schutz. Zurück bleibt nur, was danach noch durchscheint.
    const personen = bekanntePersonen(z.dateien); // Personen der Akte (Rahmen) und bestätigte „betrifft“ – auch ohne Anrede
    let verdecken = [...new Set([...personen, ...extra])], m = bauen(verdecken);
    for (let runde = 0; runde < 3; runde++) {
      const neu = [...new Set(m.stuecke.flatMap((s) => s.lecks))].filter((x) => !verdecken.includes(x) || firmen.some((f) => f.includes(x)));
      if (!neu.length) break;
      verdecken = [...new Set([...verdecken, ...neu])];
      firmen = firmen.filter((f) => !neu.some((n) => f.includes(n)));
      m = bauen(verdecken);
    }
    const leck = m.stuecke.filter((s) => s.leck);
    const gehen = m.stuecke.filter((s) => !s.leck);
    const nachPfad = new Map(teil.map((d) => [d.pfad, d.name]));
    const id = fest.id ?? `S${Date.now().toString(36).toUpperCase()}${nr > 1 ? `-${nr}` : ""}`;
    // Übersicht nur mit Datum, Art und Firmen-Absender; was die Prüfung darin noch findet, verliert den Absender
    const leckK = new Set(leck.map((s) => s.kennung));
    const ueb = uebersicht.map((u) => leckK.has(u.kennung) ? { kennung: u.kennung } : u.absender && echteLecks(u.absender, m.map, firmen).length ? { ...u, absender: undefined } : u);
    const text = sortierAuftrag(gehen.map((s) => ({ kennung: s.kennung, text: s.fassung })), { heute: new Date().toISOString().slice(0, 10), auftragId: id, rueckfragen: fragenErst, uebersicht: ueb.length > 1 ? ueb : undefined });
    const ident = Object.fromEntries(teil.map((d, i) => [kennungBei(i), identVon(d)]));
    return { auftrag: { id, text, map: m.map, pfad, fassung: Object.fromEntries(gehen.map((s) => [s.kennung, s.fassung])), p, auswahl: auswahlKey, ident },
      zurueck: leck.map((s) => ({ name: nachPfad.get(s.pfad) || s.kennung, wert: String(s.leck), pfad: s.pfad })) };
  }

  /** Klaus 14.12. (Testpunkt 5b): gewählte Dateien ohne lesbaren Text erst lesen (Texterkennung), danach gehen sie von selbst mit. */
  async function textErkennen() {
    const liste = gewaehltOhne.map((d) => d.pfad); if (!liste.length) return;
    // HS4/Klaus 17.12. (32-MB-Scan, „Erst Text erkennen“ tat nichts): Seite für Seite genau lesen (keine 30-MB-Grenze, alle Seiten), sichtbar
    // „Datei i von n · Seite x von y“, Text danach gespeichert (textSetzen) – die Datei geht mit; scheitert es, steht der Grund da.
    let mitText = 0; const fehler: string[] = [];
    for (const [i, pfad] of liste.entries()) {
      setErkennen({ n: i, gesamt: liste.length });
      try {
        const e = await z.nochmalGenau(pfad, (seite, n) => setErkennen({ n: i, gesamt: liste.length, seite, seiten: n }));
        if (!e) fehler.push(`${nameVon(pfad)}: Original nicht erreichbar – Ordner neu wählen`);
        else if (e.text.trim().length > 20) mitText++; else fehler.push(`${nameVon(pfad)}: kein Text auf ${e.seiten} ${e.seiten === 1 ? "Seite" : "Seiten"} (Foto ohne Schrift?)`);
      } catch (x) { fehler.push(`${nameVon(pfad)}: ${(x as Error)?.message || x}`); }
    }
    setErkennen(null);
    setInfo(mitText ? { text: `Text erkannt bei ${mitText} von ${liste.length} – ${mitText === 1 ? "sie geht" : "sie gehen"} mit dem Auftrag mit.${fehler.length ? ` Nicht gelesen: ${fehler.join("; ")}.` : ""}` }
      : { text: `Kein Text gelesen: ${fehler.join("; ") || "unbekannter Grund"}. „Erneut versuchen“ liest noch einmal.`, halt: true });
  }

  // 0.4.45 (HS4 17.12., „immer dieselbe Kopie“): vor dem Kopieren prüfen, ob der Auftrag zur Auswahl und zum Stand passt – sonst neu bauen
  /** Stand der Karte ganz verwerfen. */
  function verwerfen() { setAuftrag(null); setAuftraege([]); setZurueck([]); setGelesen(new Set()); setZeilen([]); setAntwort(""); setMeldungen([]); setLeckAus({}); }
  // HS4 17.12. (Nachtrag a–c, Grundregel): der Auftragstext wird NIE aufbewahrt – bei jedem Kopieren/Senden neu gebaut aus den jetzt vorhandenen,
  // noch offenen Dateien und ihrem jetzigen Text (Kennungen und Auftragsnummer bleiben). Ist im Teil nichts mehr offen, geht es zum nächsten
  // offenen Teil; ist nirgends mehr etwas offen, wird der Stand verworfen.
  // HS4 17.12.: Dateien, die die Leck-Prüfung der Akte nennt, bleiben für diesen Auftrag zurück (Kennung → Grund)
  // 0.4.55: nach Pfad, nicht nach Kennung – sonst fehlte im nächsten Auftrag still ein anderer Brief mit derselben Nummer
  const [leckAus, setLeckAus] = useStand<Record<string, string>>("leckAus", {});
  const leckHinweis = useRef(""); // „n Dateien bleiben zurück (Grund)“ – hängt sich an die Bestätigung des Kopierens
  /** Offene Kennungen eines Teils: Datei da, Text da, offen, Gesundheit erlaubt, dieselbe Datei wie beim Bauen, nicht von der Akte zurückgehalten. */
  function offenIn(a: Auftrag, nach: Map<string, Datei>, ohne: Set<string>): string[] {
    const einzeln = mitFertigen; // 2.28.125: fertige Briefe nur, wenn sie mitgehen sollen
    return Object.keys(a.pfad).filter((kn) => { const d = nach.get(a.pfad[kn]);
      return !ohne.has(kn) && !ohne.has(a.pfad[kn]) && !!d && textVon(d).trim().length > 20 && (einzeln || offenFuerKi(d)) && (gesundFrei || !istGesundheit(d)) && (!a.ident?.[kn] || a.ident[kn] === identVon(d)); }).sort();
  }
  /** Einen Teil neu bauen (Grundregel: nie aufbewahren) – aus den jetzt offenen Dateien, ohne `ohne`, mit der Tabelle aller Teile. */
  async function teilNeu(ziel: Auftrag, liste: Auftrag[], ohne: Set<string>, fragen = rueckfragen): Promise<Auftrag | null> {
    const p = await modul25(); if (!p) return null;
    const halt = await personenBereit((t) => window.confirm(t)); if (halt) { nichtGesendet.current = halt; setInfo({ text: halt, halt: true }); return null; }
    const nach = new Map(z.dateien.map((d) => [d.pfad, d]));
    const kn = offenIn(ziel, nach, ohne);
    if (!kn.length) return null;
    // Übersicht über alle noch offenen Dateien aller Teile, mit ihren festen Kennungen
    const firmenAlle = new Set(firmenBleiben(liste.flatMap((a) => Object.values(a.pfad)).map((pf) => nach.get(pf)?.felder.absender?.wert)));
    const ueb: Uebersicht = liste.flatMap((a) => offenIn(a, nach, ohne).map((k2) => { const d = nach.get(a.pfad[k2])!; const ab2 = d.felder.absender?.wert?.replace(/\s+/g, " ").trim();
      return { kennung: k2, datum: d.felder.datum?.wert || undefined, art: d.felder.schriftstueck?.wert || undefined, absender: absenderSicher(p, firmenAlle, ab2) }; })).sort((x, y) => x.kennung.localeCompare(y.kennung));
    const r = einTeil(p, kn.map((k2) => nach.get(ziel.pfad[k2])!), 0, verdeckenExtra, teilGroesse(teil.length || kn.length).je, 1, fragen, ueb, { kennungen: kn, id: ziel.id, vorher: Object.assign({}, ...liste.map((a) => a.map)) });
    const neu: Auftrag = { ...r.auftrag, pfad: { ...ziel.pfad, ...r.auftrag.pfad }, ident: { ...(ziel.ident || {}), ...(r.auftrag.ident || {}) }, teile: ziel.teile, auswahl: ziel.auswahl };
    setAuftraege((l) => l.map((a) => (a.id === ziel.id ? neu : a)));
    setAuftrag(neu);
    const hier = new Set(kn.map((k2) => ziel.pfad[k2]));
    setZurueck((alt) => [...alt.filter((x) => !x.pfad || !hier.has(x.pfad)), ...r.zurueck]);
    return Object.keys(neu.fassung).length ? neu : (setInfo({ text: "Alle Dateien dieses Teils halten noch echte Angaben zurück (Liste unten) – nichts gesendet.", halt: true }), null);
  }
  async function aktuellerAuftrag(): Promise<Auftrag | null> {
    if (!auftrag) return null;
    if (!!nur && auftrag.auswahl !== auswahlKey) { const neu = await erstellen(); return neu?.[0] ?? null; }
    const nach = new Map(z.dateien.map((d) => [d.pfad, d]));
    const ohne = new Set(Object.keys(leckAus));
    const liste = auftraege.length ? auftraege : [auftrag];
    const start = Math.max(0, liste.findIndex((a) => a.id === auftrag.id));
    const ziel = [...liste.slice(start), ...liste.slice(0, start)].find((a) => offenIn(a, nach, ohne).length);
    if (!ziel) { verwerfen(); setInfo({ text: "Im Auftrag ist nichts mehr offen – verworfen. „Auftrag erstellen“ baut einen neuen aus dem, was jetzt offen ist." }); return null; }
    return teilNeu(ziel, liste, ohne);
  }
  /** HS4 17.12.: Leck-Prüfung der Akte vor dem Senden. Nennt sie Kennungen, bleiben nur diese Dateien zurück, der Rest wird neu gebaut und erneut
   *  geprüft; ohne Kennung bleibt der ganze Teil zurück. Ergebnis: der sendbare Auftrag oder null (Grund steht da). */
  const nichtGesendet = useRef(""); // 2.28.124: Grund, warum sendbar() einen Teil zurückhielt (der Direkt-Weg nennt ihn in der Schlusszeile)
  /** 0.4.55: danach die Rückfrage bei Text in einer anderen Sprache. Nein = nur diese Schriftstücke bleiben zurück, der Rest geht. */
  async function sendbar(a0: Auftrag, liste: Auftrag[] = auftraege.length ? auftraege : [a0], fragen = rueckfragen): Promise<Auftrag | null> {
    const a = await leckFrei(a0, liste, fragen); if (!a || await fremdFrage(a.text, undefined, true)) return a;
    const fremd = Object.keys(a.fassung).filter((x) => fremdDrin(a.fassung[x]));
    if (fremd.length) {
      setLeckAus((alt) => ({ ...alt, ...Object.fromEntries(fremd.map((x) => [a.pfad[x], FREMD_NEIN])) }));
      setZurueck((alt) => [...alt, ...fremd.map((x) => ({ name: z.dateien.find((d) => d.pfad === a.pfad[x])?.name || x, wert: FREMD_NEIN, pfad: a.pfad[x] }))]);
      const neu = fremd.length < Object.keys(a.fassung).length ? await teilNeu(a, liste, new Set([...Object.keys(leckAus), ...fremd]), fragen) : null, b = neu && await leckFrei(neu, liste, fragen, fremd);
      if (b && !fremdDrin(b.text)) { leckHinweis.current += ` ${fremd.length} ${fremd.length === 1 ? "Datei bleibt" : "Dateien bleiben"} zurück (andere Sprache).`; return b; }
    }
    nichtGesendet.current = FREMD_NEIN; setInfo({ text: FREMD_NEIN, halt: true }); return null;
  }
  async function leckFrei(a: Auftrag, liste: Auftrag[], fragen: boolean, schonAus: string[] = []): Promise<Auftrag | null> {
    const ohne = new Set([...Object.keys(leckAus), ...schonAus]); const neuAus: Record<string, string> = {};
    for (let runde = 0; runde < 3; runde++) { // höchstens dreimal neu bauen und prüfen
      const r = await rahmenLeckGenau(a.text);
      if (!r) { const n = Object.keys(neuAus).length; leckHinweis.current = n ? ` ${n} ${n === 1 ? "Datei bleibt" : "Dateien bleiben"} zurück (${[...new Set(Object.values(neuAus))].join("; ")}).` : ""; return a; }
      const k = r.kennungen.filter((x) => x in a.fassung);
      if (!k.length) { nichtGesendet.current = r.grund; setInfo({ text: `Nicht gesendet: ${r.grund}`, halt: true }); return null; }
      for (const x of k) { ohne.add(x); neuAus[x] = r.grund; }
      setLeckAus((alt) => ({ ...alt, ...Object.fromEntries(k.map((x) => [a.pfad[x], r.grund])) }));
      setZurueck((alt) => [...alt, ...k.map((x) => ({ name: z.dateien.find((d) => d.pfad === a.pfad[x])?.name || x, wert: `Akte: ${r.grund}`, pfad: a.pfad[x] }))]);
      const b = await teilNeu(a, liste, ohne, fragen);
      if (!b) { nichtGesendet.current = `alle Dateien bleiben zurück (${r.grund})`; setInfo({ text: `Nicht gesendet: alle Dateien dieses Teils bleiben zurück (${r.grund}).`, halt: true }); return null; }
      a = b;
    }
    nichtGesendet.current = "die Leck-Prüfung der Akte fand immer wieder etwas";
    setInfo({ text: "Nicht gesendet: die Leck-Prüfung der Akte fand immer wieder etwas.", halt: true }); return null;
  }
  async function zurKi(url?: string) {
    const auftrag = await mitBau("Auftrag wird frisch gebaut und geprüft …", async () => { const a0 = await aktuellerAuftrag(); return a0 ? sendbar(a0) : null; }); if (!auftrag) return;
    const ok = await kopieren(auftrag.text);
    // Kurze Bestätigung (Klaus 14.12., Testpunkt 5a): wohin einfügen, welcher Teil
    const ziel = KIS.find((x) => x.url === url)?.name;
    const kk = Math.max(0, auftraege.findIndex((a) => a.id === auftrag.id));
    const teilText = auftraege.length > 1 ? ` ${kk + 1} von ${auftraege.length}` : "";
    const zahl = Object.keys(auftrag.fassung).length;
    const zurueckText = leckHinweis.current; leckHinweis.current = "";
    setInfo(ok ? { text: `Auftrag${teilText} kopiert – ${zahl} ${zahl === 1 ? "Schriftstück" : "Schriftstücke"} – jetzt ${ziel ? `in ${ziel}` : "bei der KI"} einfügen und senden. Die Antwort unten einfügen.${zurueckText}` } : { text: "Kopieren ging nicht. „Als Datei“ nehmen.", halt: true });
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  }

  async function alsDatei() {
    const auftrag = await mitBau("Auftrag wird frisch gebaut und geprüft …", async () => { const a0 = await aktuellerAuftrag(); return a0 ? sendbar(a0) : null; }); if (!auftrag) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([auftrag.text], { type: "text/markdown;charset=utf-8" }));
    a.download = `Sortieren-${auftrag.id}.md`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setInfo({ text: "Datei gespeichert. In einer Claude-Code-Sitzung: „Sortiere nach dieser Datei und antworte nur mit dem JSON-Block.“" });
  }

  /** Eine Antwort der KI zu einem Auftrag lesen: Plan prüfen (Daten, nie Anweisung), Platzhalter zurück, Zeilen bauen. */
  /** Gehören die Dateien des Auftrags noch zu denselben Dateien (Pfad + Größe + Prüfsumme)? Nach „Leeren“ + neuen Dateien gleichen Namens nicht. */
  function identGleich(a: Auftrag): boolean {
    if (!a.ident) return true;
    const nach = new Map(z.dateien.map((d) => [d.pfad, d]));
    return Object.entries(a.ident).every(([kn, id]) => { const d = nach.get(a.pfad[kn]); return !d || identVon(d) === id; });
  }
  function planZeilen(auftrag: Auftrag, antwort: string): { neu: Zeile[]; meldungen: string[]; schonFertig?: number } {
    if (!identGleich(auftrag)) return { neu: [], meldungen: ["Die Dateien dieses Auftrags haben sich geändert (neu eingelesen oder ersetzt) – die Antwort passt nicht mehr. Bitte den Auftrag neu erstellen."] };
    const r = planPruefen(antwort, Object.keys(auftrag.fassung), undefined, auftrag.id, { idPflicht: (auftrag.teile || 1) > 1 });
    const gesendet = Object.values(auftrag.fassung).join("\n");
    const rw = rueckwegPruefen(antwort, antwort, auftrag.map, gesendet).filter((x) => x.stufe === "achtung" && x.kennung !== "PLATZHALTER-UEBRIG");
    const nachPfad = new Map(z.dateien.map((d) => [d.pfad, d]));
    let schonFertig = 0;
    const neu: Zeile[] = r.eintraege.flatMap((e) => {
      const d = nachPfad.get(auftrag.pfad[e.kennung]); if (!d) return [];
      // Prüf-Sitzung 17.12. (Punkt 6): keine Plan-Zeile für schon Bestätigtes/Fertiges (außer der einen gewählten Datei)
      if (!mitFertigen && !offenFuerKi(d)) { schonFertig++; return []; }
      const zur = (t?: string) => (t ? antwortenZurueck(auftrag.p, [{ name: "b", text: t }], auftrag.map)[0].text.replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, "").trim() : "");
      // Klaus 28.11.: die große KI übernimmt das Sortieren; nur was sie selbst „niedrig“ nennt, bleibt ab Werk zur Prüfung.
      return [{ ...e, pfad: d.pfad, name: d.name, kern: d.felder.kategorie?.wert, begruendungEcht: zur(e.begruendung), absenderEcht: zur(e.absender) || undefined,
        betrifftEcht: e.betrifft?.length ? zur(e.betrifft.join(", ")) : undefined, vorgangEcht: zur(e.vorgang) || undefined, wahl: e.fach, an: e.sicher !== "niedrig",
        wider: widerVon(d, { kategorie: e.fach, schriftstueck: e.artKern, absender: zur(e.absender) || undefined, betrifft: e.betrifft?.length ? zur(e.betrifft.join(", ")) : undefined }) }];
    });
    neu.sort((a, b) => (a.vorgangEcht || "\uffff").localeCompare(b.vorgangEcht || "\uffff") || a.kennung.localeCompare(b.kennung));
    return { neu, meldungen: [...r.meldungen, ...rw.map((x) => x.satz), ...(schonFertig ? [`${schonFertig} ${schonFertig === 1 ? "Datei ist" : "Dateien sind"} inzwischen fertig sortiert oder bestätigt – ohne Plan-Zeile.`] : [])], schonFertig };
  }

  function lesen() {
    if (!auftrag) return;
    const { neu, meldungen: mld, schonFertig: sf = 0 } = planZeilen(auftrag, antwort);
    // Ein Nachtrag ersetzt nur die Zeilen derselben Kennungen; schon gelesene, noch nicht übernommene bleiben stehen.
    const neuK = new Set(neu.map((x) => x.kennung));
    setZeilen((alt) => [...alt.filter((x) => !neuK.has(x.kennung)), ...neu]);
    // Schon fertig Sortiertes zählt als gelesen (es fehlt nicht – es braucht nur keinen Plan mehr)
    const fertigK = Object.keys(auftrag.fassung).filter((kn) => { const d = z.dateien.find((x) => x.pfad === auftrag.pfad[kn]); return !!d && !mitFertigen && !offenFuerKi(d); });
    const g = new Set([...gelesen, ...neuK, ...(sf ? fertigK : [])]); setGelesen(g);
    const fehlt = Object.keys(auftrag.fassung).filter((k) => !g.has(k));
    setMeldungen(mld);
    // Teil vollständig gelesen: weiter mit dem nächsten Auftrag (Antwortfeld leer)
    const naechster = !fehlt.length ? naechsterOffen(k) : null;
    if (naechster && neu.length) { const j = auftraege.indexOf(naechster); setAuftrag(naechster); setAntwort(""); setInfo({ text: `${neu.length} Vorschläge aus Teil ${k + 1} von ${auftraege.length} gelesen. Jetzt Auftrag ${j + 1} von ${auftraege.length} kopieren – oder erst „Alles übernehmen“.` }); return; }
    setInfo(neu.length ? { text: `${neu.length} Vorschläge gelesen${neu.some((x) => !x.an) ? `, ${neu.filter((x) => !x.an).length} davon unsicher (ohne Haken)` : ""}.${fehlt.length ? ` Noch ohne Plan: ${fehlt.length} – „Fehlende nachfordern“.` : ""}` } : sf ? { text: `Nichts Neues: ${sf} ${sf === 1 ? "Datei ist" : "Dateien sind"} inzwischen fertig sortiert.` } : { text: "Kein brauchbarer Sortierplan in der Antwort.", halt: true });
  }

  // 0.4.45 (Klaus 17.12., Lösung B): im Rahmen der Familienakte mit deren Claude-Schlüssel – alle Teile nacheinander, ohne Kopieren.
  // Hinaus geht nur der pseudonymisierte Auftragstext (dieselbe Maske wie beim Kopieren); die KI fragt hier nicht erst nach.
  const kiDirekt = rahmen()?.kiDirekt;
  const [direkt, setDirekt] = useStand<{ j: number; n: number; ctrl: AbortController; seit: number; briefe?: number } | null>("direkt", null);
  // 2.28.124 (Klaus' Foto: leerer grauer Balken, „hält es für abgestürzt“): während des Wartens läuft die Zeit sichtbar mit
  const [, setUhr] = useState(0);
  useEffect(() => { if (!direkt) return; const t = setInterval(() => setUhr((x) => x + 1), 1000); return () => clearInterval(t); }, [direkt]);
  // 0.4.45 (Klaus 17.12.): Wahl „Direkt mit Claude“ (Schlüssel der Akte) | „Kopieren“ (Abo/Chat) – ab Werk Direkt, wenn die Akte einen Schlüssel hat,
  // sonst Kopieren; gemerkt. Ohne Schlüssel ist Direkt gesperrt, ein Tipp nennt den Grund und den Weg zum Eintragen.
  const [direktGrund, setDirektGrund] = useState<string | null | undefined>(undefined); // undefined = wird geprüft, null = geht
  useEffect(() => {
    let weg = true;
    if (!kiDirekt) { setDirektGrund("„Direkt mit Claude“ geht im Rahmen der Familienakte mit ihrem Claude-Schlüssel (✦ › Direkt mit Claude). Hier: Kopieren."); return; }
    kiDirekt().then((r) => { if (weg) setDirektGrund("grund" in r ? r.grund : null); }, (e: unknown) => { if (weg) setDirektGrund(`Direkt ging nicht: ${(e as Error)?.message || e}`); });
    return () => { weg = false; };
  }, [kiDirekt]);
  const [wegWahl, setWegWahl] = useState<"direkt" | "kopieren" | null>(() => { try { const w = localStorage.getItem("do-ki-weg"); return w === "direkt" || w === "kopieren" ? w : null; } catch { return null; } });
  const weg: "direkt" | "kopieren" = direktGrund === null ? (wegWahl || "direkt") : "kopieren";
  const direktAn = weg === "direkt" && !!kiDirekt && !direktGrund;
  // 2.28.124 (Klaus: vor dem Start Kosten schätzen): Briefe → Teile zu höchstens DIREKT_TEIL, Text je Brief nach teilGroesse, Auftrag/Übersicht je Teil, Antwort je Brief
  const direktKosten = (n: number) => { if (n <= 0) return "Alles hat schon einen Vorschlag."; const g = teilGroesse(n), je = Math.min(g.anzahl, DIREKT_TEIL), teile = Math.ceil(n / je);
    const token = Math.round(n * (g.je / 3.5 + 90) + teile * 2500); return `Geschätzt: ${n} ${n === 1 ? "Brief" : "Briefe"} in ${teile} ${teile === 1 ? "Teil" : "Teilen"} · ca. ${token >= 1000 ? `${Math.round(token / 1000)} Tsd.` : token} Token`; };
  /** Tipp auf die schon gewählte Wahl ist nie stumm: der Handlungsknopf darunter pulsiert kurz. */
  const pulsHandlung = () => { const k = document.querySelector<HTMLElement>("[data-ki-sortieren] [data-ki-handlung]:not([disabled])") || document.querySelector<HTMLElement>("[data-ki-sortieren] [data-ki-ziel], [data-ki-sortieren] [data-ki-handlung]");
    if (!k) return; k.classList.remove("ki-puls"); void k.offsetWidth; k.classList.add("ki-puls"); k.scrollIntoView({ block: "nearest" }); setTimeout(() => k.classList.remove("ki-puls"), 1300); };
  const wegSetzen = (w: "direkt" | "kopieren") => {
    if (w === "direkt" && direktGrund) { setInfo({ text: direktGrund, halt: true }); return; }
    setWegWahl(w); try { localStorage.setItem("do-ki-weg", w); } catch { /* nur diese Sitzung */ }
  };
  async function direktAlle() {
    if (!kiDirekt || direkt || KI_STAND.direktLaeuft) return; zaehlen("ki.direkt");
    const weg = await mitBau("Direkt mit Claude: Verbindung der Akte wird geholt …", () => kiDirekt!().catch((e: unknown) => ({ grund: `Direkt ging nicht: ${(e as Error)?.message || e}` })));
    if ("grund" in weg) { direktEnde({ text: `${weg.grund} – der Kopierweg geht weiter.`, halt: true }); return; }
    // HS4 17.12. (Nachtrag a, c): immer frisch aus dem, was jetzt offen ist – nie alte Aufträge (sonst ging Entferntes doppelt hinaus)
    // 2.28.124 (HS5/Klaus 17.12.: 27 Briefe in EINEM Teil, danach nichts): Direkt in Teilen zu höchstens DIREKT_TEIL – die Antwort bleibt weit unter der
    // Grenze der Akte (max_tokens), eine abgeschnittene Antwort trifft nur wenige Briefe
    // 2.28.124 (Klaus: „27, 50 oder 1500 Briefe“): was schon einen Vorschlag hat, bleibt stehen und geht nicht noch einmal hinaus („weiter“)
    const schon = new Set(zeilen.map((x) => x.pfad));
    const neuDran = teilAlle.filter((d) => !schon.has(d.pfad)), oft = neuDran.filter((d) => vonDirFest(d) || kiWiderspruch(d) || versucheVon(d) >= KI_VERSUCHE_MAX);
    let bleibt = "";
    if (oft.length) {
      const liste3 = oft.slice(0, 3).map((d) => `${listenName(d)}: ${vonDirFest(d) ? "von dir festgelegt" : warumOffen(d) || "schon fertig sortiert"}`).join("; ") + (oft.length > 3 ? ` und ${oft.length - 3} weitere` : "");
      const eine = oft.length === 1;
      bleibt = `${eine ? "Nicht noch einmal gesendet" : `${oft.length} Dateien nicht noch einmal gesendet`} – ${liste3}. Schon beantwortet oder von dir festgelegt; Änderungen bitte mit dem Stift von Hand.`;
      if (!confirm(`${eine ? "Diese Datei ist" : `${oft.length} Dateien sind`} schon beantwortet oder von dir festgelegt: ${liste3}.\n\nTrotzdem noch einmal senden? Jeder Versuch kostet. „Abbrechen“ sendet ${neuDran.length > oft.length ? "nur die übrigen" : "nichts"}.`)) {
        for (const d of oft) schon.add(d.pfad);
        if (neuDran.length === oft.length) { direktEnde({ text: bleibt, halt: true }); return; }
      } else bleibt = "";
    }
    const liste = (await erstellen(verdeckenExtra, { ohneRueckfragen: true, anzahl: DIREKT_TEIL, ohnePfade: schon })) || [];
    if (!liste.length) return; // nichts offen – erstellen() hat es gesagt
    const nach = new Map(z.dateien.map((d) => [d.pfad, d]));
    const offen = liste.filter((a) => Object.keys(a.fassung).some((kn) => { const d = nach.get(a.pfad[kn]); return !!d && (mitFertigen || offenFuerKi(d)); })); // 0.4.57: gewählte Fertige gehen mit (vorher „0 Schriftstücke gesendet“)
    const ctrl = new AbortController(); let vorschlaege = 0, ohneHaken = 0, fehler = "", gesendet = 0, k = 0;
    const gruende: string[] = bleibt ? [bleibt] : []; // je Teil, was nicht geklappt hat – steht danach in der bleibenden Schlusszeile
    // Warteschlange: ein Fehler betrifft nur seinen Teil; „abgeschnitten“ (FA #419: Fehler statt Teiltext) → der Teil wird einmal halbiert und neu geschickt
    const schlange: Array<{ a: Auftrag; halb: boolean }> = offen.map((a) => ({ a, halb: false }));
    KI_STAND.direktLaeuft = true; direktMerken({ laeuft: true, n: offen.length, zeit: Date.now() });
    try {
      while (schlange.length) {
        if (ctrl.signal.aborted) break;
        const { a: a0, halb } = schlange.shift()!; let a = a0; k++;
        const n = k + schlange.length, briefe = Object.keys(a.fassung).length;
        setDirekt({ j: k, n, ctrl, seit: Date.now(), briefe }); setAuftrag(a); direktMerken({ laeuft: true, n, j: k, zeit: Date.now() });
        try {
          nichtGesendet.current = "";
          const a2 = await sendbar(a, liste, false);
          if (!a2) { gruende.push(`Teil ${k}: nicht gesendet – ${nichtGesendet.current || "Leck-Prüfung der Akte"}`); continue; } // Teil zurückgehalten: weiter mit dem nächsten
          a = a2;
          const t = await weg.fragen(a2.text, ctrl.signal); gesendet += Object.keys(a.fassung).length;
          versuchMerken(Object.keys(a.fassung).flatMap((kn) => { const d = nach.get(a.pfad[kn]); return d ? [d] : []; }));
          if (!String(t || "").trim()) { gruende.push(`Teil ${k}: Claude hat nichts geantwortet`); continue; }
          let { neu, meldungen: mld } = planZeilen(a, t);
          // abgeschnittene oder unlesbare Antwort als Text (ältere Hülle): einmal nachfordern – mit dem Auftrag, weil es kein Gespräch gibt
          const fehlt = Object.keys(a.fassung).filter((kn) => !neu.some((x) => x.kennung === kn));
          if (fehlt.length && !ctrl.signal.aborted) {
            const t2 = await weg.fragen(`${a.text}\n\nWICHTIG: Schicke den Plan nur für diese ${fehlt.length} Kennungen: ${fehlt.join(", ")} – nur ein JSON-Block, sonst nichts.`, ctrl.signal);
            const r2 = planZeilen(a, t2); const da = new Set(neu.map((x) => x.kennung));
            neu = [...neu, ...r2.neu.filter((x) => !da.has(x.kennung))]; mld = [...mld, ...r2.meldungen];
          }
          const ohnePlan = Object.keys(a.fassung).filter((kn) => !neu.some((x) => x.kennung === kn)).length;
          if (!neu.length) gruende.push(`Teil ${k}: kein lesbarer Plan in der Antwort${mld[0] ? ` (${mld[0]})` : ""}`);
          else if (ohnePlan) gruende.push(`Teil ${k}: ${ohnePlan} ohne Plan (Antwort abgeschnitten?)`);
          // jedes fertige Teil sofort in die Liste
          const neuK = new Set(neu.map((x) => x.kennung)); vorschlaege += neu.length; ohneHaken += neu.filter((x) => !x.an).length;
          setZeilen((alt) => [...alt.filter((x) => !neuK.has(x.kennung)), ...neu]);
          setGelesen((g) => new Set([...g, ...neuK]));
          if (mld.length) setMeldungen((m) => [...m, ...mld]);
        } catch (e) {
          if (ctrl.signal.aborted) break;
          const msg = (e as Error)?.message || String(e);
          // Tagesgrenze/Kontingent: anhalten, Fertiges bleibt, „Direkt mit Claude“ macht mit dem Rest weiter
          if (/tagesgrenze|kontingent|rate.?limit|\b429\b|limit erreicht/i.test(msg)) { fehler = msg; break; }
          const kn = Object.keys(a.fassung);
          if (/abgeschnitten|max_tokens|zu lang/i.test(msg) && !halb && kn.length > 1) {
            const mitte = Math.ceil(kn.length / 2), teile2: Auftrag[] = [];
            for (const [h, ks] of [kn.slice(0, mitte), kn.slice(mitte)].entries()) {
              const sub = await teilNeu({ ...a, id: `${a.id}${h ? "b" : "a"}`, pfad: Object.fromEntries(ks.map((x) => [x, a.pfad[x]])) }, liste, new Set(Object.keys(leckAus)), false);
              if (sub) teile2.push(sub);
            }
            schlange.unshift(...teile2.map((x) => ({ a: x, halb: true })));
            continue;
          }
          gruende.push(`Teil ${k}: ${msg}`); // nur dieser Teil – die übrigen laufen weiter
        }
      }
    } finally { KI_STAND.direktLaeuft = false; }
    const angehalten = ctrl.signal.aborted; setDirekt(null);
    const rest = gruende.length ? ` · ${gruende.join(" · ")}` : "";
    direktEnde(fehler ? { text: `Direkt mit Claude angehalten: ${fehler}. ${vorschlaege} Vorschläge sind da – „Direkt mit Claude“ macht später mit dem Rest weiter (Fertiges geht nicht noch einmal hinaus).${rest}`, halt: true }
      : !vorschlaege ? { text: `${angehalten ? "Angehalten – " : ""}Keine Vorschläge von Claude (${gesendet} Schriftstücke gesendet, ${offen.length} ${offen.length === 1 ? "Teil" : "Teile"})${rest}. Noch einmal versuchen oder „Kopieren (Abo/Chat)“ nehmen.`, halt: true }
      : { text: `${angehalten ? "Angehalten – " : ""}${gesendet} Schriftstücke gesendet, ${vorschlaege} Vorschläge aus ${offen.length} ${offen.length === 1 ? "Auftrag" : "Aufträgen"}. Prüfen und „Alles übernehmen“.${ohneHaken ? ` ${ohneHaken} ohne Haken: Claude ist sich nicht sicher – Haken selbst setzen, sonst ${ohneHaken === 1 ? "bleibt die Datei" : "bleiben sie"} offen.` : ""}${rest}`, halt: gruende.length > 0 || undefined });
  }
  /** 2.28.124: Schlusszeile des Direkt-Wegs – bleibt stehen und übersteht Neuzeichnen und Neuladen (Sitzungsspeicher). */
  function direktEnde(i: { text: string; halt?: boolean }) { setInfo(i); direktMerken({ laeuft: false, ende: i, zeit: Date.now() }); }

  // Prüf-Sitzung 17.12. (Punkt 4): „Fehlende nachfordern“ nur, wenn aus DIESEM Auftrag schon etwas gelesen wurde – nach dem Weiterschalten
  // ist der neue Auftrag noch nie gesendet; dann heißt es „Auftrag k von n kopieren“.
  const ausDiesem = !!auftrag && Object.keys(auftrag.fassung).some((kn) => gelesen.has(kn));
  const fehlend = auftrag && ausDiesem ? Object.keys(auftrag.fassung).filter((k) => !gelesen.has(k)) : [];
  async function nachfordern() {
    if (!fehlend.length) return;
    const t = `Im Plan fehlen noch ${fehlend.length} Schriftstücke: ${fehlend.join(", ")}. Schicke bitte den Plan für genau diese Kennungen – nur ein JSON-Block wie oben (mit "auftrag":"${auftrag!.id}"), sonst nichts.`;
    const ok = await kopieren(t); setAntwort("");
    setInfo(ok ? { text: `Nachfrage kopiert (${fehlend.length} fehlen). Bei der KI einfügen und senden, die Antwort wieder unten einfügen und „Plan lesen“.` } : { text: t, halt: true });
  }

  function bestaetigen() {
    const gewaehlt = zeilen.filter((x) => x.an);
    if (!gewaehlt.length) return;
    const n = z.planUebernehmen(gewaehlt.map((x) => ({ pfad: x.pfad, kategorie: x.wahl, frist: x.fristen[0]?.datum, schriftstueck: x.artKern, absender: x.absenderEcht, betrifft: x.betrifftEcht, betraege: x.betraege, vorgang: x.vorgangEcht,
      behalten: (x.wider || []).filter((w) => !w.an && !(w.feld === "kategorie" && x.wahl !== x.fach)).map((w) => w.feld), erlaubt: (x.wider || []).filter((w) => w.an || (w.feld === "kategorie" && x.wahl !== x.fach)).map((w) => w.feld) })));
    if (n && auftrag) lehrfaelleMerken(gewaehlt.map((x) => lehrfall(x, x.wahl, auftrag.fassung[x.kennung] || "", x.kern)));
    const rest = zeilen.filter((x) => !x.an);
    setZeilen(rest);
    setLehrN(lehrfaelleZahl());
    if (!n) return;
    // 0.4.57: was nach dem Übernehmen offen bleibt, sagt warum (vorher „1 Datei fertig sortiert“, obwohl sie wieder in „Bitte prüfen“ stand)
    const wieder = z.nochOffen(gewaehlt.map((x) => x.pfad));
    const offenText = wieder.length ? ` ${wieder.length} ${wieder.length === 1 ? "bleibt" : "bleiben"} offen – ${wieder.slice(0, 3).map((d) => `${listenName(d)}: ${warumOffen(d)}`).join("; ")}${wieder.length > 3 ? ` und ${wieder.length - 3} weitere` : ""}. Bitte mit dem Stift von Hand festlegen.` : "", ganz = n - wieder.length;
    // 0.4.45: ist der laufende Teil erledigt, springt die Karte selbst zum nächsten offenen Teil (nie derselbe Auftrag noch einmal)
    const erledigt = new Set(gewaehlt.map((x) => x.pfad));
    const teilOffen = auftrag ? Object.keys(auftrag.fassung).some((kn) => !erledigt.has(auftrag.pfad[kn]) && (!gelesen.has(kn) || rest.some((x) => x.kennung === kn))) : false;
    const naechster = !teilOffen ? naechsterOffen(k, erledigt) : null;
    if (naechster) { const j = auftraege.indexOf(naechster); setAuftrag(naechster); setAntwort(""); setInfo({ text: `${ganz} ${ganz === 1 ? "Datei" : "Dateien"} fertig sortiert.${offenText} Weiter: Auftrag ${j + 1} von ${auftraege.length} kopieren.`, halt: !!offenText || undefined }); return; }
    if (!teilOffen && !fehlend.length) setGesundEinmal(false); // „mitsenden“ galt nur für diesen Lauf
    setInfo({ halt: !!offenText || undefined, text: `${ganz} ${ganz === 1 ? "Datei" : "Dateien"} fertig sortiert.${offenText}${fehlend.length ? ` Noch ohne Plan: ${fehlend.length} – „Fehlende nachfordern“.` : !teilOffen && !offenText ? " Alle Aufträge erledigt." : ""}` });
  }

  // Lehrfälle als Datei (Klaus 28.11.: unten in der Karte, für scripts/fehlermuster.mjs). Die Datei bleibt bei Klaus, nie ins Repo.
  const [lehrN, setLehrN] = useState(lehrfaelleZahl);
  async function lehrSpeichern() {
    const name = `lehrfaelle-organizer-${new Date().toISOString().slice(0, 10)}.json`, text = localStorage.getItem(LEHR) || "[]";
    try {
      const g = await nativSpeichern(name, text);
      if (g === null) herunterladen(name, text);
      setInfo({ text: g === false ? "Nicht gespeichert." : `${name} gespeichert.` });
    } catch { setInfo({ text: "Nicht gespeichert.", halt: true }); }
  }

  const datei = (pfad: string) => z.dateien.find((d) => d.pfad === pfad);
  const setze = (k: string, teil: Partial<Zeile>) => setZeilen((l) => l.map((x) => (x.kennung === k ? { ...x, ...teil } : x)));
  const an = zeilen.filter((x) => x.an).length;
  const restZahl = (fortschritt.gesamt - fortschritt.fertig) || teil.length;
  const zurueckZahl = auftrag ? zurueck.length : 0;
  const zahlenText = `${zahlen.basis} ${nur ? "gewählt" : (zahlen.basis === 1 ? "Datei" : "Dateien")} → ${Math.max(0, teil.length - zurueckZahl)} ${teil.length - zurueckZahl === 1 ? "geht" : "gehen"} an die KI`
    + ((() => { const t = [zahlen.fertig && `${zahlen.fertig} fertig`, zahlen.ohne && `${zahlen.ohne} ohne Text`, zahlen.doppelt && `${zahlen.doppelt} doppelt/gesperrt`, gesundZurueck && `${gesundZurueck} Gesundheit`, zurueckZahl && `${zurueckZahl} zurückgehalten`].filter(Boolean); return t.length ? ` (${t.join(", ")})` : ""; })())
    + (teileZahl > 1 ? ` · ${teileZahl} Aufträge zu je höchstens ${groesse.anzahl}` : "");

  return <section className="card" data-ki-sortieren>
    {gesundZurueck > 0 && <p className="status-zeile leise" data-ki-gesundheit={gesundZurueck}>
      <span>{gesundZurueck} {gesundZurueck === 1 ? "Gesundheitsunterlage geht" : "Gesundheitsunterlagen gehen"} nicht mit · </span>
      <button type="button" className="text-link" onClick={() => { if (confirm(`${gesundZurueck === 1 ? "Diese Gesundheitsunterlage" : `Diese ${gesundZurueck} Gesundheitsunterlagen`} jetzt mitsenden? Gilt nur für diesen Auftrag (pseudonymisiert). Dauerhaft: ${gesundHaken ? "in der Akte (✦ › Gesundheit zur KI)" : "Einstellungen › Große KI"}.`)) { setGesundEinmal(true); if (auftrag) verwerfen(); } }} data-ki-gesundheit-frei>{`Diese ${gesundZurueck} jetzt mitsenden`}</button></p>}
    {!nur && zahlen.basis > 0 && <p className="status-zeile leise" data-ki-zahlen>{zahlenText}</p>}
    {nur && <p className="status-zeile ki-nur" data-ki-nur={nurDatei?.pfad || nur.length}>{nurDatei ? <>Nur diese Datei: <b>{ohneEndung(nurDatei.name)}</b></> : <>{zahlenText}</>} {!mitFertigen && gewaehltMit.length > nurOffen.length && <button type="button" className="text-link" onClick={() => setAuchFertige(true)} data-ki-auch-fertige>Auch die {gewaehltMit.length - nurOffen.length} fertigen mitsenden</button>} <button type="button" className="text-link" onClick={() => kiNurSetzen(null)} data-ki-nur-weg>Alle offenen nehmen</button></p>}
    {gewaehltOhne.length > 0 && <p className="status-zeile" data-ki-ohne-text={gewaehltOhne.length}>Ohne lesbaren Text: {gewaehltOhne.slice(0, 3).map((d) => ohneEndung(d.name)).join(", ")}{gewaehltOhne.length > 3 ? ` und ${gewaehltOhne.length - 3} weitere` : ""}
      <button type="button" className="text-link" disabled={!!erkennen} onClick={() => void textErkennen()} data-ki-text-erkennen>{erkennen && <Aktiv/>}{erkennen ? `Liest genau … Datei ${erkennen.n + 1} von ${erkennen.gesamt}${erkennen.seiten ? ` · Seite ${erkennen.seite} von ${erkennen.seiten}` : ""}` : (info?.halt && /Kein Text gelesen/.test(info.text) ? "Erneut versuchen" : "Erst Text erkennen")}</button></p>}
    {erkennen && <progress value={erkennen.n} max={erkennen.gesamt} aria-label="Text wird erkannt" data-ki-erkennen-balken/>}
    <div className="card-heading"><h2><Sparkles size={18}/> Mit großer KI sortieren</h2>
      <Info titel="Mit großer KI sortieren" punkte={[
        "Die Texte gehen pseudonymisiert hinaus: Namen, Anschriften, Nummern werden Platzhalter. Firmen und Behörden bleiben lesbar.",
        "Mit dabei: die Fächerliste und die Fachregel des Organizers.",
        "Hinaus geht nur Text, nie die Datei. Die App selbst sendet nichts – du fügst den Auftrag bei der KI ein.",
        "Zurück kommt ein Sortierplan. Er ist nur ein Vorschlag: erst „Alles übernehmen“ übernimmt ihn.",
        "„KI fragt erst nach“: die KI stellt bei Unklarem erst Fragen. Antworte dort ohne echte Namen oder Nummern – nimm die Platzhalter (z. B. ⟦NAME-1⟧). Den fertigen Plan hier einfügen.",
        "Aus Bestätigungen und Änderungen lernt der Organizer – nur auf diesem Gerät.",
        "Pseudonymisiert ist nicht anonym: der Zusammenhang kann eine Person verraten.",
      ]}/></div>
    {/* 2.28.124 (Klaus: „Direkt mit Claude“ oben und unten – hielt beides für denselben Knopf): oben die Auswahl „Weg:“, unten der Handlungsknopf mit eigenem Text */}
    <div className="weg-wahl" role="radiogroup" aria-label="Weg zur KI" data-ki-weg={weg}><span className="leise">Weg:</span>
      <button type="button" role="radio" aria-checked={weg === "direkt"} aria-disabled={!!direktGrund || undefined} className={`chip-knopf${weg === "direkt" ? " gewaehlt" : ""}`} title={direktGrund || "Mit dem Claude-Schlüssel der Akte – alle Teile ohne Kopieren"} onClick={() => { if (weg === "direkt") return pulsHandlung(); wegSetzen("direkt"); }} data-ki-weg-direkt>Direkt mit Claude</button>
      <button type="button" role="radio" aria-checked={weg === "kopieren"} className={`chip-knopf${weg === "kopieren" ? " gewaehlt" : ""}`} title="Auftrag kopieren und im Chat (Abo) einfügen" onClick={() => { if (weg === "kopieren") return pulsHandlung(); wegSetzen("kopieren"); }} data-ki-weg-kopieren>Kopieren (Abo/Chat)</button>
    </div>
    {direktAn && teil.length > 0 && !direkt && <p className="leise klein" data-ki-kosten title="Grobe Schätzung: Text der Briefe nach dem Verdecken plus Auftrag je Teil und Antwort – maßgeblich ist die Abrechnung der Akte">{direktKosten(teil.length - zeilen.filter((x) => teil.some((d) => d.pfad === x.pfad)).length)}</p>}
    {!auftrag ? <div className="button-row">
      {weg === "direkt" && <button type="button" className="button klein primary" disabled={!!direkt || laeuft || !teil.length} onClick={() => void direktAlle()} title="Mit dem Claude-Schlüssel der Akte, pseudonymisiert, alle Teile nacheinander – ohne Kopieren" data-ki-direkt data-ki-handlung><Sparkles size={15}/>{`▶ An Claude senden (${teil.length})`}</button>}
      {weg === "kopieren" && <><label className="alle-wahl" title="Die KI stellt bei Unklarem erst Fragen und schickt den Plan nach deinen Antworten."><input type="checkbox" checked={rueckfragen} onChange={(e) => rueckfragenSetzen(e.target.checked)} data-ki-rueckfragen/>KI fragt erst nach</label>
      <button type="button" className="button ohne-symbol-handy" disabled={!teil.length || laeuft} title={teil.length ? undefined : "Nichts offen – alles sortiert oder ohne lesbaren Text"} onClick={() => void erstellen()} data-ki-erstellen data-ki-handlung><Bot size={17}/>{laeuft ? "Wird pseudonymisiert …" : <KurzWort lang={`Auftrag vorbereiten (${teil.length}${kandidaten.length > teil.length ? ` von ${kandidaten.length}` : ""})`} kurz={`Auftrag (${teil.length})`}/>}</button></>}
    </div> : <>
      {auftraege.length > 1 && <p className="status-zeile" data-ki-teil={`${k + 1}/${auftraege.length}`}><b>Auftrag {k + 1} von {auftraege.length}</b> · {fortschritt.fertig} von {fortschritt.gesamt} sortiert
        <progress value={fortschritt.fertig} max={Math.max(1, fortschritt.gesamt)} aria-label="Sortiert" style={{ marginLeft: 8, verticalAlign: "middle", width: "6rem" }}/></p>}
      {direkt && <div className="ki-direkt-lauf" role="status" aria-live="polite" data-ki-direkt-lauf>
        <p className="status-zeile"><Aktiv/><span>Claude sortiert … Teil {direkt.j} von {direkt.n}{direkt.briefe ? ` (${direkt.briefe} ${direkt.briefe === 1 ? "Brief" : "Briefe"})` : ""} · <span data-ki-direkt-seit>seit {uhrText(Date.now() - direkt.seit)}</span></span>
          <button type="button" className="button klein" onClick={() => direkt.ctrl.abort()} title="Hält nach diesem Teil an – fertige Vorschläge bleiben" data-ki-direkt-anhalten>Anhalten</button></p>
        {/* 2.28.124: EIN Balken „Teil k von n“ (fertige Teile) und darunter ein laufender Streifen, solange auf Claude gewartet wird – nie ein leerer grauer Balken */}
        <div className="ki-teile-balken" data-ki-direkt-balken><i style={{ width: `${Math.round(((direkt.j - 1) / Math.max(1, direkt.n)) * 100)}%` }}/></div>
        <div className="ki-warte-streifen" aria-hidden="true" data-ki-warte-streifen/>
      </div>}
      <div className="button-row" data-ki-wege>
        {weg === "direkt" && <button type="button" className="button klein" disabled={!!direkt || laeuft || !restZahl} onClick={() => void direktAlle()} title="Mit dem Claude-Schlüssel der Akte, pseudonymisiert, alle Teile nacheinander – ohne Kopieren" data-ki-direkt data-ki-handlung><Sparkles size={15}/>{`▶ An Claude senden (${restZahl})`}</button>}
        {weg === "kopieren" && KIS.map((k) => <button key={k.name} type="button" className="button klein" onClick={() => void zurKi(k.url)} data-ki-ziel={k.name}><Copy size={15}/>{k.name}</button>)}
        {weg === "kopieren" && <button type="button" className="button klein symbol-handy" aria-label={auftraege.length > 1 ? `Auftrag ${k + 1} von ${auftraege.length} kopieren` : "Nur kopieren"} title={auftraege.length > 1 ? `Auftrag ${k + 1} von ${auftraege.length} kopieren` : "Nur kopieren"} onClick={() => void zurKi()} data-ki-kopieren><Copy size={15}/><span className="knopf-wort">{auftraege.length > 1 ? `Auftrag ${k + 1} von ${auftraege.length} kopieren` : "Nur kopieren"}</span></button>}
        {weg === "kopieren" && <button type="button" className="button klein symbol-handy" aria-label="Als Datei" title="Als Datei herunterladen" onClick={alsDatei} data-ki-datei><Download size={15}/><span className="knopf-wort">Als Datei</span></button>}
        <button type="button" className="button klein" onClick={() => { zaehlen("ki.verworfen"); setGesundEinmal(false); setAuftrag(null); setAuftraege([]); setZurueck([]); setGelesen(new Set()); setZeilen([]); setAntwort(""); setMeldungen([]); setLeckAus({}); setInfo(null); }} aria-label="Verwerfen" title="Auftrag verwerfen" data-ki-verwerfen><X size={15}/></button>
      </div>
      {/* Klaus 28.11.: sehen können, was die KI bekommt (Sicherheit), zum Durchscrollen und Kopieren. Genau der Text, der kopiert wird. */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start", marginTop: 10 }}>
      <details className="leise" style={{ flex: "1 1 260px", minWidth: 0 }} data-ki-sieht>
        <summary>Was sieht die KI?</summary>
        <textarea readOnly rows={10} value={auftrag.text} onFocus={(e) => e.currentTarget.select()} aria-label="Das sieht die KI" style={{ width: "100%", boxSizing: "border-box", fontFamily: "ui-monospace, monospace", fontSize: 12, marginTop: 6 }} data-ki-sieht-text/>
      </details>
      {/* Klaus 28.11.: wissen, wer hinter ⟦NAME-1⟧ steht, um Rückfragen der KI zu beantworten. Nur hier auf dem Gerät, geht nie hinaus. */}
      {Object.keys(auftrag.map).length > 0 && <details className="leise" style={{ flex: "1 1 260px", minWidth: 0 }} data-ki-wer>
        <summary>Wer ist wer? ({Object.keys(auftrag.map).length})</summary>
        <ul style={{ margin: "6px 0", paddingLeft: 18 }}>{Object.entries(auftrag.map).sort(([a], [b]) => a.localeCompare(b, "de", { numeric: true })).map(([t, w]) => <li key={t}><code>{t}</code> = {w}</li>)}</ul>
        <p>Bei der KI antwortest du mit den Platzhaltern, nicht mit den Namen.</p>
      </details>}
      </div>
      {/* 0.4.45 (HS4/Klaus 17.12.): „D12, D4, D01 …“ – welche Datei ist das? Zuordnung und Rückfragen je Datei, nur auf dem Gerät */}
      <KennungenListe z={z} auftrag={auftrag}/>
      <Rueckfragen z={z} auftrag={auftrag} fragen={fragen} setFragen={setFragen} melden={(t, halt) => setInfo({ text: t, halt })}/>
      {weg === "kopieren" && <label className="feld" style={{ marginTop: 10 }}>Antwort der KI<textarea rows={4} value={antwort} onChange={(e) => setAntwort(e.target.value)} placeholder="Antwort hier einfügen …" data-ki-antwort/></label>}
      <div className="button-row">{weg === "kopieren" && <button type="button" className="button primary" disabled={!antwort.trim()} onClick={lesen} data-ki-lesen>Plan lesen</button>}
        {fehlend.length > 0 && <button type="button" className="button" onClick={() => void nachfordern()} title={fehlend.join(", ")} data-ki-nachfordern><Copy size={15}/>Fehlende nachfordern ({fehlend.length})</button>}</div>
    </>}
    {bau && <div className="ki-bau" data-ki-bau={`${bau.k}/${bau.n}`}><p className="status-zeile" role="status" aria-live="polite"><Aktiv/><span>{bau.text}</span></p>
      <progress value={bau.k} max={Math.max(1, bau.n)} aria-label="Fortschritt" data-ki-bau-balken/></div>}
    {info && !bau && <p className={`status-zeile ${info.halt ? "halt" : ""}`} role="status" aria-live="polite" data-ki-info>{info.text}</p>}
    {auftrag && zurueck.length > 0 && <div className="meldung halt" data-ki-zurueck-liste>
      <strong>Nicht an die KI gegangen ({zurueck.length})</strong> – darin stand nach dem Verdecken noch eine echte Angabe. Die Liste bleibt auf diesem Gerät.
      {/* 0.4.45 (Klaus 17.12.: „Antippen/Kopieren geht nicht“): Zeile antippen = ansehen (Steckbrief), Text markierbar, ganze Liste kopierbar */}
      <ul style={{ margin: "6px 0", paddingLeft: 18, userSelect: "text", WebkitUserSelect: "text" }} data-ki-zurueck-zeilen>{zurueck.map((zz, i) => <li key={i}>
        {zz.pfad && datei(zz.pfad) ? <button type="button" className="text-link" aria-expanded={zurueckAuge === zz.pfad} onClick={() => setZurueckAuge(zurueckAuge === zz.pfad ? "" : zz.pfad!)} data-ki-zurueck-zeile={zz.pfad}>{ohneEndung(zz.name)}</button> : ohneEndung(zz.name)} – „{zz.wert}“
        {zurueckAuge === zz.pfad && datei(zz.pfad) && <div data-ki-zurueck-auge><Steckbrief z={z} d={datei(zz.pfad)!}/></div>}</li>)}</ul>
      <button type="button" className="button klein" onClick={() => void kopieren(zurueck.map((zz) => `${zz.name} – „${zz.wert}“`).join("\n")).then((ok) => setInfo(ok ? { text: `Liste kopiert (${zurueck.length}). Sie bleibt auf diesem Gerät – nicht an die KI geben.` } : { text: "Kopieren ging nicht – den Text oben markieren.", halt: true }))} data-ki-zurueck-kopieren><Copy size={15}/>Liste kopieren</button>
      <button type="button" className="button klein" disabled={laeuft} onClick={() => { const neu = [...new Set([...verdeckenExtra, ...zurueck.map((z) => z.wert)])]; setVerdeckenExtra(neu); void erstellen(neu); }} data-ki-auch-verdecken>Diese Angaben auch verdecken und neu erstellen</button>
    </div>}
    {meldungen.length > 0 && <ul className="leise" data-ki-meldungen>{meldungen.slice(0, 12).map((m, i) => <li key={i}>{m}</li>)}{meldungen.length > 12 && <li>… und {meldungen.length - 12} weitere</li>}</ul>}
    {zeilen.length > 0 && <div data-ki-plan>
      <div className="listen-leiste">
        <label className="alle-wahl"><input type="checkbox" checked={an === zeilen.length} onChange={(e) => setZeilen(zeilen.map((x) => ({ ...x, an: e.target.checked })))} data-ki-alle/>Alle</label>
        <button type="button" className="button klein primary" disabled={!an} onClick={bestaetigen} data-ki-bestaetigen><Check size={15}/>Alles übernehmen ({an})</button>
      </div>
      {zeilen.map((x, i) => <div key={x.kennung}>
        {x.vorgangEcht && x.vorgangEcht !== zeilen[i - 1]?.vorgangEcht && <p className="leise" style={{ margin: "8px 0 2px", fontWeight: 600 }} data-ki-vorgang>{x.vorgangEcht}</p>}
        <div className="datei-zeile" data-ki-zeile={x.kennung}>
        <input type="checkbox" checked={x.an} onChange={(e) => setze(x.kennung, { an: e.target.checked })} aria-label={`${x.name} übernehmen`}/>
        <div className="datei-haupt" style={{ minWidth: 0, flex: 1 }}>
          <strong className="datei-name" title={x.pfad} data-ki-zeile-name>{(() => { const d = datei(x.pfad); return d ? listenName(d, { art: x.artKern || x.art, absender: x.absenderEcht }) : ohneEndung(x.name); })()}</strong>
          <span className="leise" style={{ display: "block", fontSize: 12 }}>
            {[x.art, x.absenderEcht, x.betrifftEcht ? `für ${x.betrifftEcht}` : "", x.betrag ? `${x.betrag} € ${x.richtung === "rein" ? "rein" : x.richtung === "raus" ? "raus" : ""}`.trim() : ""].filter(Boolean).map((t) => `${t} · `).join("")}{x.kern && x.kern !== x.wahl ? `Kern: ${x.kern} · ` : ""}{x.fristen[0] ? `Frist ${x.fristen[0].datum.split("-").reverse().join(".")}${x.fristen[0].was ? ` (${x.fristen[0].was})` : ""} · ` : ""}{x.sicher}{x.begruendungEcht ? <span className="ki-grund-breit" title={x.begruendungEcht}> · {x.begruendungEcht}</span> : null}
          </span>
        </div>
        <select value={x.wahl} title={x.wahl} onChange={(e) => setze(x.kennung, { wahl: e.target.value })} aria-label="Fach" data-ki-fach>{KATEGORIEN.map((k) => <option key={k} value={k}>{k}</option>)}</select>
        {/* Auge, Stift, Papierkorb wie an jeder Datei (Klaus 28.11.: „auch wenn es direkt von der KI kommt“). */}
        {datei(x.pfad) && <DateiAktionen z={{ ...z, entfernen: (p) => { z.entfernen(p); setZeilen((l) => l.filter((y) => y.kennung !== x.kennung)); } }} d={datei(x.pfad)!} auge={!!x.auge} setAuge={(b) => setze(x.kennung, { auge: b })} stift={fid === `ki:${x.kennung}`} setStift={(b) => formularSetzen(`ki:${x.kennung}`, b)}/>}
        {/* HS4 17.12. (Fotos 360 px): schmal steht der Grund als eigene zweite Unterzeile über die ganze Breite (höchstens 2 Zeilen), voller Text im Hinweis */}
        {x.begruendungEcht && <span className="leise ki-grund-zeile" title={x.begruendungEcht} data-ki-grund>{x.begruendungEcht}</span>}
      </div>
      {/* 0.4.58: von dir Gesetztes nie still – alt → neu mit Haken, unter der Zeile */}
      {!!x.wider?.length && <div className="ki-wider" data-ki-wider={x.kennung}>{x.wider.map((w, wi) => { const neu = w.feld === "kategorie" ? x.wahl : w.neu; return neu === w.alt ? null : <label key={w.feld}><input type="checkbox" checked={w.an} onChange={(e) => setze(x.kennung, { wider: x.wider!.map((y, yi) => (yi === wi ? { ...y, an: e.target.checked } : y)) })} data-ki-wider-feld={w.feld}/><span className="leise">{FELD_WORT[w.feld]} von dir: {w.alt} → <b>{neu}</b></span></label>; })}</div>}
      {fid === `ki:${x.kennung}` && datei(x.pfad) && <div data-ki-stift><FeldAendern z={z} d={datei(x.pfad)!} fertig={() => formularSetzen(`ki:${x.kennung}`, false)}/></div>}
      {x.auge && datei(x.pfad) && <div data-ki-auge><Steckbrief z={z} d={datei(x.pfad)!} bearbeiten={() => { setze(x.kennung, { auge: false }); formularSetzen(`ki:${x.kennung}`, true); }}/></div>}
      </div>)}
    </div>}
    {lehrN > 0 && <p className="leise" style={{ fontSize: 12, margin: "10px 0 0" }} data-ki-lehr>{lehrN} Lehrfälle · <button type="button" className="link-knopf" onClick={() => void lehrSpeichern()} data-ki-lehr-speichern>Als Datei speichern</button></p>}
  </section>;
}

/** Kennungen des laufenden Auftrags: D01 = Dateiname (fetter Textlink öffnet den Steckbrief mit Vorschau). Bleibt, solange der Auftrag offen ist. */
function KennungenListe({ z, auftrag }: { z: AppZustand; auftrag: Auftrag }) {
  const [auf, setAuf] = useState<string | null>(null);
  const nach = useMemo(() => new Map(z.dateien.map((d) => [d.pfad, d])), [z.dateien]);
  const liste = Object.keys(auftrag.pfad).sort((a, b) => a.localeCompare(b, "de", { numeric: true }));
  if (!liste.length) return null;
  return <details className="leise ki-kennungen" data-ki-kennungen>
    <summary>Kennungen ({liste.length}) – welche Datei ist D01 …?</summary>
    <ul className="kennungen-liste">{liste.map((kn) => { const d = nach.get(auftrag.pfad[kn]); return <li key={kn} data-ki-kennung={kn}>
      <code>{kn}</code> = {d ? <button type="button" className="text-link fett" aria-pressed={auf === kn} title={d.name} onClick={() => setAuf(auf === kn ? null : kn)} data-ki-kennung-datei>{ohneEndung(d.name)}</button> : <span className="leise">nicht mehr in der Liste</span>}
      {d && auf === kn && <Steckbrief z={z} d={d}/>}
    </li>; })}</ul>
  </details>;
}

/** Rückfragen der KI hineinkopieren: jede Frage mit ihrer Datei (Auge) und einem Antwortfeld; die Antworten gehen gesammelt und verdeckt hinaus. */
function Rueckfragen({ z, auftrag, fragen, setFragen, melden }: { z: AppZustand; auftrag: Auftrag; fragen: string; setFragen: (t: string) => void; melden: (t: string, halt?: boolean) => void }) {
  const [antworten, setAntworten] = useState<Record<string, string>>({});
  const [auf, setAuf] = useState<string | null>(null);
  const nach = useMemo(() => new Map(z.dateien.map((d) => [d.pfad, d])), [z.dateien]);
  const klar = fragen.trim() ? antwortenZurueck(auftrag.p, [{ name: "f", text: fragen }], auftrag.map)[0].text.replace(/^⟦PSEUDONYMISIERT v1⟧\s*/, "") : "";
  // je Zeile mit einer Kennung eine Frage; Zeilen ohne Kennung hängen an der vorigen
  const eintraege: Array<{ id: string; kennungen: string[]; text: string }> = [];
  for (const z0 of klar.split("\n").map((x) => x.trim()).filter(Boolean)) {
    const kn = [...new Set((z0.match(/\bD\d{1,4}\b/g) || []).map((k) => k.replace(/^D(\d)$/, "D0$1")))].filter((k) => auftrag.pfad[k]);
    if (kn.length || !eintraege.length) eintraege.push({ id: `${eintraege.length}`, kennungen: kn, text: z0 }); else eintraege[eintraege.length - 1].text += ` ${z0}`;
  }
  const senden = async () => {
    const roh = eintraege.filter((e) => (antworten[e.id] || "").trim()).map((e) => `${e.kennungen.join(", ") || "Allgemein"}: ${antworten[e.id].trim()}`).join("\n");
    if (!roh) return;
    const halt = await personenBereit((t) => window.confirm(t)); if (halt) { melden(`Antworten nicht kopiert: ${halt}`, true); return; }
    // Antworten können echte Namen enthalten: dieselbe Maske wie der Auftrag, mit denselben Platzhaltern
    const { text: t, leck } = getipptVerdecken(auftrag.p, roh, auftrag.map, { verdecken: bekanntePersonen(z.dateien), bleibt: [] });
    if (!t || leck) { melden(`Antworten nicht kopiert: darin steht noch eine echte Angabe${leck ? ` („${leck}“)` : ""} – bitte umformulieren.`, true); return; }
    const lk = await rahmenLeck(t); if (lk) { melden(`Antworten nicht kopiert: ${lk}`, true); return; } // Prüf-Sitzung 17.12. (3b)
    if (!await fremdFrage(t, undefined, true)) { melden(FREMD_NEIN, true); return; }
    const ok = await kopieren(t);
    melden(ok ? `Antworten kopiert (${eintraege.filter((e) => antworten[e.id]?.trim()).length}) – bei der KI einfügen und senden.` : t, !ok);
  };
  return <details className="leise ki-rueckfragen" open data-ki-rueckfragen-box>
    <summary>Rückfragen der KI beantworten</summary>
    <label className="feld">Fragen der KI hier einfügen – sie erscheinen mit den echten Angaben und ihrer Datei<textarea rows={3} value={fragen} onChange={(e) => setFragen(e.target.value)} data-ki-fragen/></label>
    {eintraege.length > 0 && <ul className="rueckfragen-liste" data-ki-fragen-klar>{eintraege.map((e) => <li key={e.id} data-ki-frage={e.kennungen.join(",") || "allgemein"}>
      <p style={{ whiteSpace: "pre-wrap", margin: "4px 0" }}>{e.text}</p>
      {e.kennungen.map((kn) => { const d = nach.get(auftrag.pfad[kn]); return d ? <span key={kn} className="frage-datei"><code>{kn}</code> → <button type="button" className="text-link fett" aria-pressed={auf === `${e.id}:${kn}`} title={d.name} onClick={() => setAuf(auf === `${e.id}:${kn}` ? null : `${e.id}:${kn}`)} data-ki-frage-datei={kn}>{ohneEndung(d.name)}</button>
        {auf === `${e.id}:${kn}` && <Steckbrief z={z} d={d}/>}</span> : null; })}
      <input className="feld-eingabe" value={antworten[e.id] || ""} onChange={(x) => setAntworten((a) => ({ ...a, [e.id]: x.target.value }))} placeholder="Deine Antwort …" aria-label={`Antwort zu ${e.kennungen.join(", ") || "der Frage"}`} data-ki-frage-antwort/>
    </li>)}</ul>}
    {eintraege.length > 0 && <div className="button-row"><button type="button" className="button klein" disabled={!eintraege.some((e) => antworten[e.id]?.trim())} onClick={() => void senden()} data-ki-antworten-kopieren><Copy size={15}/>Antworten kopieren</button></div>}
    <p>Die Antworten gehen verdeckt hinaus (wie der Auftrag) – Namen werden zu den Platzhaltern.</p>
  </details>;
}

/** Kurzer, fester Fingerabdruck einer Auswahl (FNV-1a), nur zum Vergleichen im Speicher. */
function kurzHash(t: string): string { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return `${t.length}:${h.toString(36)}`; }
