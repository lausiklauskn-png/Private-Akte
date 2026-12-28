import { PdfWarnung } from "./pdf-warnung.tsx";
import { TresorBefund } from "./tresor-befund.tsx";
import { fuerDraussen, saubereKopie, vielleichtBereinigt } from "./weitergeben.ts";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { neuAuswertenAnwenden, type NeuFeld } from "../lib/neu-auswerten.ts";
import { drucken, druckZiel, druckZielHoeren } from "./drucken.ts";
import { Archive, ChevronDown, ChevronUp, FolderOpen, FolderTree, HelpCircle, History, ListChecks, Download, Map as KarteSymbol, Printer, RefreshCw, Search, Settings, Telescope } from "lucide-react";
import type { Datei, FeldName, Korrektur, Lernregel } from "../lib/typen.ts";
import { einlesen, doppelteMarkieren } from "../lib/einlesen.ts";
import { aehnlicheFinden } from "../lib/aehnlich.ts";
import { akteAbgleichen, behaltenSchluessel, haeltAkteZurueck, listeLesen, listenZusammen, type AkteListe } from "../lib/akte-abgleich.ts";
import { akteListeHolen, tresorPlugin } from "./pro-tresor.ts";
import { srHier } from "./sr-zustand.ts";
import { bildLeser, kernLeser, ocrGleichzeitig } from "./vendor.ts";
import { leseEml } from "../lib/eml.ts";
import { personAbgleichSetzen } from "../lib/ich.ts";
import { eigeneSchreibweisenLaden, haushaltMerken, personenHolen, schreibweiseEingeben } from "./personen-bekannt.ts";
import { gesperrt, ichSetzen, siebe, istUnsicher, offeneFelder, unsicherKern, neuEinordnen, KERN_STAND, vonHandGeaendert } from "../lib/siebe.ts";
import { absenderVereinheitlichen } from "../lib/abgleich.ts";
const DOPPELT_SCHLUESSEL = "datei-organizer-doppelt-wahl";
const AKTE_BEHALTEN_SCHLUESSEL = "datei-organizer-akte-behalten";
import { korrigieren as korrigiereDatei, lernen, regelnAufAlle, regelnOhneEigene } from "../lib/lernen.ts";
import { lehrAnwenden } from "../lib/lehrmodell.ts";
import { betraegeMitKi, centAus, centText, hauptRolle, rolleAnzeige, type Betrag, type BetragRolle } from "../lib/betraege.ts";
import { gleicherName, istGesundheit, lehrModellGeraet } from "./ki-sortieren.tsx";
import { archivnummernVergeben, hoechsteLesen, hoechsteNummern } from "../lib/archivnummer.ts";
import { indexLesen, organizerIndex, INDEX_DATEI, TEXT_MAX as TEXT_JE_DATEI } from "../lib/index-format.ts";
import { pdfLeser } from "./pdf.ts";
import { ausHandle, eingangAbholen, erlaubnisPruefen, herunterladen, nativerEingang, ordnerWahlMoeglich, SCAN_ORDNER, ARBEIT_ORDNER, nativGemerkt, nativSpeichern, nativWieder, testOrdner, type Quelle, type QuellDatei } from "./quellen.ts";
import { laden, laufLaden, laufLoeschen, laufNeuBeginnen, laufSpeichern, loeschen, ordnerHolen, ordnerMerken, speichern, wertHolen, wertMerken } from "./zustand.ts";
/** Sicherung des Stands vor einem Ersetzen/„Neu beginnen“, je Ordnername (HS4/Klaus 17.12.) */
const SICHERUNG_KEY = "sicherung-vor-ersetzen:";
/** 2.28.125: Stand der Sieb-Regeln, mit dem die Liste zuletzt eingeordnet wurde (`KERN_STAND` in lib/siebe.ts). */
const ALTER_ORDNER_KEY = "do-alter-ordner-v1";
const KERN_STAND_KEY = "do-kern-stand-v1";
/** 2.28.131: zuletzt gesehener Stand der Personen der Akte (`DO_RAHMEN.personenStand`). */
const PERSONEN_KEY = "do-personen-stand-v1";
import { fortsetzen, passt, schluessel, type Lauf } from "./lauf.ts";
import { erkenneArt, sha256Hex } from "../lib/dateiart.ts";
import { ArbeitSpeicher, arbeitAnzeige, arbeitFehler, arbeitFrei, alterOrdnerLesen, texteUebernehmen, arbeitGemerkt, arbeitKennung, arbeitGetrennt, arbeitGetrenntMerken, arbeitGetrenntWeg, arbeitMoeglich, arbeitUmziehen, arbeitVergessen, arbeitWaehlen, blockBedarf, leistungMessen, leistungText, mbText, schlank, speicherReicht, type Arbeitsordner, type Leistung, TEXT_IM_SPEICHER } from "./arbeit.ts";
import { OrdnerSeite, gruppenNachAbsender, SortierenSeite, FindenSeite, VerlaufSeite, AkteSeite, HilfeSeite, EinstellungenSeite } from "./seiten.tsx";
import { LandkarteSeite } from "./landkarte.tsx";
import { installHoeren, installMoeglich, installieren } from "./installieren.ts";
import { ablageBeginnen, ablageErgebnis, ablageLaeuft, ablageMelden, type Ablage } from "./ablage.ts";
import { AblageZeile } from "./ablage-zeile.tsx";
import { rahmen, rahmenVorgang, rahmenSpeicherFrei, RAHMEN_LEEREN, antwortFehler, antwortUnterwegs, RAHMEN_BRIEF, type Rahmen, type BriefStand } from "./rahmen.ts";
import { zaehlen, feldZaehlen, eingelesenZaehlen } from "./lernbericht.ts";
import { verlernen } from "./verlauf.ts";
import { einstOeffnen } from "./einstellungen-liste.tsx";
import { DokumentHuelle } from "./dokument.tsx";
import { Info } from "./ui.tsx";
import { Seitenleiste } from "./seitenleiste.tsx";
import { APP_NAME, APP_VARIANTE, direktLaden, istNativ, nativeUpdates, stillPruefen } from "./nativ.ts";
import { EinrichtenLeiste, geaendertMerken, regelnZusammen, SchliessenFrage, sicherungDa, speicherEinspielen, useAutoBackup } from "./sicherung.tsx";
import { standZusammen, type OrganizerStand } from "../lib/organizer-sicherung.ts";
import { TitelAngebotKarte } from "./titel-angebot.tsx";
import { SammelErgebnis } from "./sammel.tsx";
import { VorbildAngebotKarte } from "./vorbild-angebot.tsx";
import { StapelFenster, StapelMeldung, fuerStapel, stapelBeimHolen, stapelOffenNachholen, stapelWartetLeeren, stapelWartetPfade } from "./stapel-fenster.tsx";
import { NachtlaufWeiter, briefeVergessen, erledigtVergessen, nachtSchliessen, pruefGruende, pruefGruendeSetzen } from "./nachtlauf.tsx";
import { STAPEL_SPEICHER } from "./stapel-namen.ts";
import { genauLesen, gruendeNeu, lernpaareAusBerichtigung, mitNeuemText } from "./text-neu.ts";
import { stapelDiensteDo, standAlleVergessen } from "./stapel-anschluss.tsx";
import { Aktiv } from "../stapel-werkzeug/aktiv.tsx";
import { leserWahl, leserWaehlen } from "./lesekern.ts";
import { kopieHolen, kopienLeeren, kopienMerken, kopienPfade, kopienSchreiber, kopienSchutz, kopienStand, kopienVergessen, GRENZE_BYTES, mb } from "./datei-speicher.ts";
import { arbeitEintrag, arbeitLesen, arbeitPfade, arbeitRaeumen, briefeVerwaist, briefeWegAufraeumen, briefeWegMerken, type ArbeitEintrag } from "./arbeit-ablage.ts";
import { pause } from "./pause.ts";
import { beginnen, dochNeu, fehltBei, lagSchonDa, melden, type Meldung as ZielMeldung } from "./zustellung.ts";
import { abgelegtMerken } from "./abgelegt.ts";
import { gesiebt, hakenBereinigen, hakenFp, hakenGilt, fuerUebergabe, istFertig, mitHaken, offenFuerKi, zuBestaetigen } from "./ziel.tsx";
import { lohnReihePruefen } from "../lib/lohnreihe.ts";
import { VORBILD_FELDER, VORBILD_GRUND, gleicheFuerFeld, type VorbildFeld, kennungenVon, kennungHash, vorbildAbgleich, type VorbildSpeicher } from "../lib/vorbild.ts";
import { absenderFuerKontoauszug } from "../lib/konto.ts";
import { dazuLegen, freierPfad, hauptPfad } from "./dazu.ts";
import { gleicheGruppe, titelAusMuster, titelMusterLernen, type TitelDaten, type TitelMuster } from "../lib/titelmuster.ts";
const VORBILD_KEY = "do-vorbilder-v1";
import { AUTO_BRIEF, briefDatum, namensVorschlag } from "./namens-vorschlag.ts";
import { nieFrist } from "../lib/konto.ts";
import { eindeutigerName, kontoErgaenzen, namensEndung, namensFehlt, zeitraumLesen } from "../lib/namen.ts";
import { namenNachziehen } from "./namen-ziehen.ts";
import { NamenNeu } from "./namen-neu.tsx";

export const FASSUNG = "0.4.66";
// Ladeanzeige: „suchen“ = Ordner wird durchgesehen (Zahl noch unbekannt), „lesen“ = Datei für Datei, „stand“ = gemerkter Stand beim Start.
export type Fortschritt = { phase: "stand" | "suchen" | "lesen" | "uebergeben" | "neu"; fertig: number; gesamt: number; name?: string; haelt?: boolean;
  /** 0.4.60: dauert eine Datei (oder die Antwort) länger als 10 s, steht hier, worauf gewartet wird – nie minutenlang stumm. */
  wartet?: string };
// Mail-Anhänge für die Familienakte: „Mail.eml › Anhang.pdf“ ↔ „Mail.eml/Anhang.pdf“ (die Akte liest den Namen nach dem letzten „/“).
const akteRueck = new Map<string, string>();
const zuAkte = (p: string) => { if (!p.includes(" › ")) return p; const n = p.split(" › ").join("/"); akteRueck.set(n, p); return n; };
const vonAkte = (p: string) => akteRueck.get(p) || p;
const indexFuerAkte = (text: string) => { try { const o = JSON.parse(text) as { dateien?: Array<Record<string, unknown>> };
  if (!Array.isArray(o.dateien) || !o.dateien.some((e) => typeof e.pfad === "string" && e.pfad.includes(" › "))) return text;
  o.dateien = o.dateien.map((e) => ({ ...e, ...(typeof e.pfad === "string" ? { pfad: zuAkte(e.pfad) } : {}), ...(typeof e.doppeltVon === "string" ? { doppeltVon: zuAkte(e.doppeltVon) } : {}) }));
  return JSON.stringify(o, null, 1); } catch { return text; } };
/** Gemerkte Prüfsummen bereinigter Kopien – nur für die Fassung des Bausteins, die sie geschrieben hat (eine andere schreibt andere Bytes). */
const SAUBER_KEY = "do-bereinigt-v1", reinFassung = () => (window as unknown as { WFPPdfRein: { FASSUNG: number } }).WFPPdfRein.FASSUNG;
const sauberLesen = (): Map<string, string> => { try { const o = JSON.parse(localStorage.getItem(SAUBER_KEY) || "null") as { fassung: number; m: Array<[string, string]> } | null; return new Map(o?.fassung === reinFassung() ? o.m : []); } catch { return new Map(); } };
const sauberMerken = (m: Map<string, string>) => { try { localStorage.setItem(SAUBER_KEY, JSON.stringify({ fassung: reinFassung(), m: [...m].slice(-3000) })); } catch { /* wird beim nächsten Mal neu gerechnet */ } };
/** Titel/Datum, die an der Trennlinie von Hand gesetzt wurden (Paket FA #384): Name = Titel (Endung bleibt), Datum „von dir“ und vor den Sieben geschützt. */
function mitVorgabe(d0: Datei, v: { titel?: string; datum?: string; kopfzeile?: string }): Datei {
  // Paket 122: die große Überschrift der ersten Seite („Jährliche Mitteilung 2024“) – seit 0.4.61 nur noch für die Gruppe in „Fertig sortiert“, nie mehr als
  // Vorgang an die Akte (Klaus 24.12.: 147 neue Vorgänge aus lauter Überschriften)
  const d = v.kopfzeile ? { ...d0, kopfzeile: v.kopfzeile.slice(0, 120) } : d0;
  const roh = (v.titel || "").replace(/[/\\:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim();
  const endung = /\.[a-z0-9]{2,5}$/i.exec(d.name)?.[0] || "";
  const name = roh ? (endung && !roh.toLowerCase().endsWith(endung.toLowerCase()) ? roh + endung : roh) : d.name;
  if (!v.datum) return { ...d, name };
  return { ...d, name, felder: { ...d.felder, datum: { wert: v.datum, sicher: true, grund: "von dir beim Trennen gesetzt", quelle: "du" } }, bestaetigt: { ...(d.bestaetigt || {}), datum: true } };
}
/** Höchste vergebene Archivnummer je Jahr (0.4.60), auf dem Gerät gemerkt und im Backup (SPEICHER_SCHLUESSEL). */
const NUMMERN_KEY = "do-archivnummer-hoechste";
const nummernMerken = (l: Datei[]) => { try { const alt = localStorage.getItem(NUMMERN_KEY), neu = hoechsteNummern(l, hoechsteLesen(alt)), t = JSON.stringify(neu); if (Object.keys(neu).length && t !== alt) localStorage.setItem(NUMMERN_KEY, t); return neu; } catch { return hoechsteNummern(l); } };
/** Was `original` während EINER Übergabe nur einmal tut (0.4.60): Quellen öffnen und auflisten. `melde` sagt, worauf gerade gewartet wird. */
type UebergabeLauf = { quellen: Map<string, Promise<Quelle | null>>; listen: Map<string, Promise<Map<string, QuellDatei>>>; gesucht?: Promise<void>; melde: (text: string) => void };
class Abgebrochen extends Error {}
const WARTEN_AB = () => (globalThis as { __doWartenAb?: number }).__doWartenAb ?? 10; // Sekunden; kleiner nur in der Probe
const luft = () => pause(); // dem Browser Zeit zum Zeichnen geben
export type SeitenId = "ordner" | "sortieren" | "finden" | "verlauf" | "akte" | "hilfe" | "landkarte" | "einstellungen";
/** Sprungziel für „Finden“: eine Sicht und darin ein Ordner (Titel im Baum). Kommt vom Dashboard. */
export type FindenZiel = { sicht: string; knoten?: string; nr: number } | null;
export type Meldung = { text: string; art?: "halt" | "fehler" } | null;
/** 2.28.131: Angebot nach dem Umbenennen – dieselbe Gruppe nach dem Muster benennen (Vorschau alt → neu); `erledigt` = alte Namen für „Rückgängig“. */
export type VorbildAngebot = { pfad: string; feld: VorbildFeld; wert: string; liste: Array<{ pfad: string; alt: string; grund: string; /** von Hand gesetzt: ab Werk ohne Haken */ aus?: boolean }> };
/** 0.4.57 (HS5/Klaus 23.12.): was mit dieser Datei zusammen angehakt ist – in „Bitte prüfen“ die gewählten, in „Fertig sortiert“ die bestätigten derselben Gruppe
 *  (dort heißt der Haken „bestätigt“; über die Gruppe hinaus träfe es jede fertige Datei). */
const mitAngehakt = (d: Datei, alle: Datei[], wahl: Set<string>): Datei[] => {
  if (wahl.has(d.pfad)) return alle.filter((x) => x.pfad !== d.pfad && wahl.has(x.pfad));
  if (!hakenGilt(d)) return [];
  const g = gruppenNachAbsender(alle.filter((x) => !gesperrt(x) && gesiebt(x))).find((y) => y.name && y.dateien.some((x) => x.pfad === d.pfad));
  return (g?.dateien || []).filter((x) => x.pfad !== d.pfad && hakenGilt(x));
};
export type TitelAngebot = { vorlage: string; /** fehlt: Namen aus den Feldern (0.4.59) */ muster?: TitelMuster; liste: Array<{ pfad: string; alt: string; neu: string }>; /** 0.4.57: gehören dazu, bleiben aber: Angabe fehlt bzw. der Name käme doppelt vor */ ohneAngabe?: string[]; doppelt?: string[]; erledigt?: Map<string, string>; /** 0.4.61: auf dieser Seite angenommen – nur dort steht das Ergebnis */ seite?: SeitenId };
/** Neuer Name mit der Endung der Datei. */
/** 0.4.59: Höhe des klebenden Kopfs als `--kopf-hoehe` – die Leiste über langen Listen klebt darunter statt dahinter. */
let kopfWaechter: ResizeObserver | null = null;
const kopfMessen = (el: HTMLElement | null) => { kopfWaechter?.disconnect(); if (!el || typeof ResizeObserver === "undefined") return; kopfWaechter = new ResizeObserver(() => document.documentElement.style.setProperty("--kopf-hoehe", `${Math.round(el.getBoundingClientRect().height)}px`)); kopfWaechter.observe(el); };
/** Feld in der Meldung „✓ Absender bei 9 Briefen geändert“ */
const SAMMEL_WORT: Record<string, string> = { absender: "Absender", betrifft: "Person", kategorie: "Bereich", schriftstueck: "Art", datum: "Datum", frist: "Frist", konto: "Konto", titel: "Titel" };
export const mitEndung = (d: Datei, t: string) => { const endung = /\.[a-z0-9]{2,5}$/i.exec(d.name)?.[0] || ""; return endung && !t.toLowerCase().endsWith(endung.toLowerCase()) ? t + endung : t; };
export const titelDaten = (d: Datei): TitelDaten => ({ art: d.felder.schriftstueck?.wert, absender: d.felder.absender?.wert, person: d.felder.betrifft?.wert, datum: d.felder.datum?.wert, zeitraum: d.zeitraum });
export const heute = () => new Date().toISOString().slice(0, 10);

const SEITEN: Array<{ id: SeitenId; name: string; symbol: typeof FolderOpen }> = [
  { id: "ordner", name: "Ordner", symbol: FolderOpen }, { id: "sortieren", name: "Sortieren", symbol: ListChecks },
  { id: "finden", name: "Finden", symbol: FolderTree }, { id: "verlauf", name: "Verlauf", symbol: History },
  { id: "akte", name: rahmen()?.name || "Familienakte", symbol: Archive }, { id: "hilfe", name: "Hilfe", symbol: HelpCircle },
];
const seiteAusHash = (): SeitenId => { const h = location.hash.replace("#", ""); return (SEITEN.some((s) => s.id === h) || h === "landkarte" || (h === "einstellungen" && EINSTELLUNGEN_DA) ? h : "ordner") as SeitenId; };
/** Seite „Einstellungen“ (Klaus 03.12.2026: Spracherkennung unter „Finden“ „nicht gerade intelligent“): Spracherkennung und Pro-Tresor an einer Stelle.
 *  Seit 0.4.36 dort auch das Backup – darum ohne Rahmen immer. */
const EINSTELLUNGEN_DA = (() => { try { return !rahmen() || srHier() || arbeitMoeglich(); } catch { return false; } })();

export type AppZustand = ReturnType<typeof useOrganizer>;

function useOrganizer() {
  const [dateien, setDateien] = useState<Datei[]>([]);
  const dateienRef = useRef<Datei[]>([]); dateienRef.current = dateien;
  const stufeRef = useRef(0);
  const [stufe, setStufe] = useState(0);
  stufeRef.current = stufe;
  const [verlauf, setVerlauf] = useState<Korrektur[]>([]);
  const [regeln, setRegeln] = useState<Lernregel[]>([]);
  /** 0.4.57: „Auch bei n weiteren übernehmen?“ nach einer Korrektur von Hand */
  const [vorbildAngebote, setVorbildAngebote] = useState<VorbildAngebot[]>([]); const vorbildAngebot = vorbildAngebote[0] || null;
  /** 0.4.60: EINE Auswahl für alle Listen (Briefe, Bitte prüfen, Fertig sortiert) – sie bleibt beim Seitenwechsel und bestimmt, was übergeben wird. */
  const [wahl, setWahl] = useState<Set<string>>(() => new Set()); const wahlRef = useRef(wahl); wahlRef.current = wahl;
  /** Haken einer Liste setzen: `bereich` = die Pfade dieser Liste, alles andere bleibt, wie es ist. */
  const wahlSetzen = useCallback((bereich: string[] | null, neu: Set<string> | ((w: Set<string>) => Set<string>)) => setWahl((w) => { const n = typeof neu === "function" ? neu(w) : neu; if (!bereich) return n; const b = new Set(bereich); return new Set([...[...w].filter((p) => !b.has(p)), ...[...n].filter((p) => b.has(p))]); }), []);
  useEffect(() => { nummernMerken(dateien); setWahl((w) => { if (!w.size) return w; const da = new Set(dateien.map((d) => d.pfad)), n = [...w].filter((p) => da.has(p)); return n.length === w.size ? w : new Set(n); }); }, [dateien]);
  const auswahlRef = useRef<Set<string>>(new Set()); // Haken in „Bitte prüfen“ (SortierenSeite meldet sie)
  const [titelAngebot, setTitelAngebot] = useState<TitelAngebot | null>(null);
  const regelnRef = useRef<Lernregel[]>([]); regelnRef.current = regeln;
  const [ordnerName, setOrdnerName] = useState("");
  const ordnerRef = useRef(""); ordnerRef.current = ordnerName;
  const quelleArtRef = useRef(""); // gesetzt nach quelleArt (unten)
  const [quelleArt, setQuelleArt] = useState("");
  const [quelle, setQuelle] = useState<Quelle | null>(null);
  quelleArtRef.current = quelleArt;
  /** 2.28.124 (B): ein echter Ordner (nativ/ordner/test) übernimmt Namen und Quelle, solange die Liste nur aus „Einzelnen Dateien“ stammt; umgekehrt
   *  wechselt „Einzelne Dateien“ dazuholen nie Quelle oder Namen (sonst fanden Vorschau, „Jetzt lesen“ und Übergabe die Briefe im Arbeitsordner nicht). */
  const ordnerUebernimmt = (q: Quelle) => q.art !== "auswahl" && (!ordnerRef.current || quelleArtRef.current === "auswahl" || !quelleArtRef.current);
  const [meldung, setMeldung] = useState<Meldung>(null);
  const [fortschritt, setFortschritt] = useState<Fortschritt | null>({ phase: "stand", fertig: 0, gesamt: 0 });
  const [geladen, setGeladen] = useState(false);
  /** 2.28.124 (HS5): eine Ordnerwahl („Zuletzt“, Ablage, Auswahl) vor dem Laden des gemerkten Stands wartet, bis er da ist – sonst sah sie eine
   *  leere Liste und ersetzte den gemerkten Stand still. Danach gilt die Regel „ergänzen, nie still ersetzen“. */
  const geladenRef = useRef(false); const geladenWarte = useRef<Array<() => void>>([]);
  // Angefangenes Einlesen (große Mengen in Blöcken): gemerkt nach jedem Block, „Weitermachen“ liest den Rest.
  const [angefangen, setAngefangen] = useState<Lauf | null>(null);
  /** Gewählter Ordner, noch nicht gelesen (HS2 121 C12): dann steht gleich „▶ Alles automatisch verarbeiten“ da, ohne Umweg über das Stapel-Fenster. */
  const [gewaehlt, setGewaehlt] = useState<{ q: Quelle; liste: QuellDatei[]; dazu: boolean } | null>(null);
  const anhaltenRef = useRef(false);
  // Große Ordner (0.4.3): Leistung des Geräts, Arbeitsordner (nur App), lange Texte dort.
  const [leistung] = useState<Leistung>(() => leistungMessen());
  const [arbeit, setArbeit] = useState<Arbeitsordner | null>(() => (arbeitMoeglich() ? arbeitGemerkt() : null));
  const [arbeitFehlt, setArbeitFehlt] = useState(""), [speicherVoll, setSpeicherVoll] = useState(false);
  const arbeitFehltRef = useRef(""); arbeitFehltRef.current = arbeitFehlt;
  const arbeitRef = useRef<ArbeitSpeicher | null>(null);
  // 0.4.52: auch der Platz auf der Karte zählt – nach „In den Tresor umziehen“ auf derselben Karte schrieb die App sonst weiter in den alten Ordner
  if (arbeit && (!arbeitRef.current || arbeitKennung(arbeitRef.current.a) !== arbeitKennung(arbeit))) arbeitRef.current = new ArbeitSpeicher(arbeit);
  if (!arbeit) arbeitRef.current = null;
  const langeTexte = useRef<Record<string, string>>({});
  // Stand des Einlesens: im Arbeitsordner, wenn es einen gibt, sonst im App-Speicher.
  const laufHolen = useCallback(async (): Promise<Lauf | null> => (arbeitRef.current ? arbeitRef.current.laufLaden<Lauf>() : laufLaden()), []);
  const laufMerken = useCallback(async (l: Lauf) => { if (arbeitRef.current) await arbeitRef.current.laufSpeichern(l); else await laufSpeichern(l); }, []);
  const laufWeg = useCallback(async () => { if (arbeitRef.current) await arbeitRef.current.laufEnde().catch(() => {}); await laufLoeschen(); }, []);
  // Jeder Eintrag merkt die Stufe, zu der er gehört: „Zurück“ nach Entfernen oder Behalten bleibt im selben Sieb.
  const stapel = useRef<Array<Datei[] & { stufe?: number }>>([]);
  const doppeltWahl = useRef<Record<string, string>>((() => { try { return JSON.parse(localStorage.getItem(DOPPELT_SCHLUESSEL) || "{}"); } catch { return {}; } })());
  const originale = useRef(new Map<string, QuellDatei | { blob: Uint8Array }>());
  // Fingerabdruck-Liste der Familienakte (nur Pro mit Tresor, Plan Private Akte 03.12. S2): nur im Speicher, beim Einlesen neu gelesen.
  const akteListe = useRef<AkteListe | null>(null);
  const [akte, setAkte] = useState<{ status: "kein" | "gesperrt" | "offen" | "fehler"; eintraege?: number; hinweis?: string }>({ status: "kein" });
  const akteBehalten = useRef<Set<string>>((() => { try { return new Set<string>(JSON.parse(localStorage.getItem(AKTE_BEHALTEN_SCHLUESSEL) || "[]")); } catch { return new Set<string>(); } })());
  /** Doppelte, Ähnliche und den Abgleich mit der Akte in einem Zug markieren. */
  /** Gespeicherter Brief → bereinigte Kopie (SHA-256), für den Abgleich mit der Akte; leer = nichts zu bereinigen. */
  const sauberSha = useRef<Map<string, string>>(null!); sauberSha.current ??= sauberLesen();
  const markieren = useCallback((l: Datei[]) => akteAbgleichen(doppelteMarkieren(l, doppeltWahl.current), akteListe.current, akteBehalten.current, sauberSha.current), []);

  // 0.4.52: Änderungen, die beim letzten Mal nicht mehr in den Arbeitsordner kamen, sind aus dem App-Speicher wieder da
  const eingespieltMelden = (e: { n: number; nicht: number }) => { if (e.n || e.nicht) setMeldung({ text: `${e.n ? `${e.n} ${e.n === 1 ? "Änderung" : "Änderungen"} vom letzten Mal wiederhergestellt.` : ""}${e.nicht ? ` ${e.nicht} nicht übernommen – im Arbeitsordner liegt inzwischen ein neuerer Stand von einem anderen Gerät.` : ""}`.trim(), art: e.nicht ? "halt" : undefined }); };
  // gemerkten Stand holen
  // 0.4.45 (HS4 17.12.): Haushalt der Hülle (Profil der Akte) – Person aus dem Haushalt statt „unbekannt“
  useEffect(() => { eigeneSchreibweisenLaden(); void personenHolen(); }, []);
  // FA #412: „Person = du“, wenn dein Name oder deine Anschrift im Text steht (Abgleich in der Akte)
  useEffect(() => { const r = rahmen(); if (typeof r?.ich !== "function" || typeof r?.ichImText !== "function") return;
    try { const i = r.ich(); if (i?.name) ichSetzen({ name: i.name, imText: r.ichImText }); } catch { /* ohne Wahl in der Akte */ } }, []);
  // 2.28.128: Person aus allen Personen der Akte (auch ohne gewählten Handy-Besitzer)
  useEffect(() => { const r = rahmen(); if (typeof r?.personImText === "function") personAbgleichSetzen(r.personImText); }, []);
  useEffect(() => { (async () => {
    const z = await laden();
    if (arbeitRef.current) {
      // Arbeitsordner: Liste und Stand kommen von dort (Karte, Festplatte), nicht aus dem App-Speicher.
      try {
        const st = await arbeitRef.current.laden();
        const quelle = st || z;
        if (quelle) { dateienRef.current = hakenBereinigen(quelle.dateien); ordnerRef.current = quelle.ordnerName || ""; setDateien(dateienRef.current); setStufe(quelle.stufe); setVerlauf(quelle.verlauf as Korrektur[]); setRegeln(quelle.regeln as Lernregel[]); setOrdnerName(quelle.ordnerName); setQuelleArt(quelle.quelle); }
        langeTexte.current = (st?.langeTexte as Record<string, string>) || {};
        if (st?.eingespielt) eingespieltMelden(st.eingespielt);
        setAngefangen(await arbeitRef.current.laufLaden<Lauf>());
        const g = arbeitGemerkt(); if (g) arbeitGetrenntWeg(g);
      } catch (e) {
        const g = arbeitGemerkt(); if (g) arbeitGetrenntMerken(g);
        // Nicht erreichbar: nichts überschreiben, bis er wieder da ist.
        arbeitFehltRef.current = arbeitFehler(e); setArbeitFehlt(arbeitFehltRef.current); // steht als eine Zeile über der Seite (Klaus 03.12.: nicht in jeder Karte)
      }
    } else {
      setAngefangen(await laufLaden());
      if (z) { dateienRef.current = hakenBereinigen(z.dateien); ordnerRef.current = z.ordnerName || ""; setDateien(dateienRef.current); setStufe(z.stufe); setVerlauf(z.verlauf); setRegeln(z.regeln); setOrdnerName(z.ordnerName); setQuelleArt(z.quelle); }
    }
    setGeladen(true); setFortschritt((f) => (f?.phase === "stand" ? null : f));
    geladenRef.current = true; for (const f of geladenWarte.current.splice(0)) f();
  })(); }, []);
  // 2.28.130 (HS5/Klaus 19.12.): Abgleich mit schon Ausgefülltem – bestätigte Dokumente sind Vorbilder; andere mit derselben starken Kennung
  // (Konto, Personal-/Kunden-/Vertragsnummer …) übernehmen Absender, Person, Bereich, Art (lib/vorbild.ts). Läuft nach jeder Änderung der Liste,
  // ändert nur, was sich ändert (konvergiert); von dir Angefasstes und Dokumente mit gültigem Haken bleiben. Gemerkt wird je Kennung nur ein Hash.
  const vorbildSelbst = useRef<{ von: Datei[] | null; mal: number }>({ von: null, mal: 0 });
  useEffect(() => { if (!geladen || !dateien.length) return;
    // Schutz: kommt die Liste aus dem eigenen Abgleich zurück und ändert er sie wieder, höchstens zweimal in Folge (nie eine Endlosschleife)
    const sv = vorbildSelbst.current; if (dateien === sv.von) { if (++sv.mal > 2) return; } else sv.mal = 0;
    let speicher: VorbildSpeicher = {}; try { speicher = JSON.parse(localStorage.getItem(VORBILD_KEY) || "{}") || {}; } catch { /* neu */ }
    const r = vorbildAbgleich(dateien, { speicher, bestaetigt: (d, f) => hakenGilt(d) || (!!d.felder[f]?.wert && (!!d.bestaetigt?.[f] || d.felder[f]!.quelle === "du" || d.felder[f]!.quelle === "ki")) });
    try { localStorage.setItem(VORBILD_KEY, JSON.stringify(r.speicher)); } catch { /* nur für diese Sitzung */ }
    // 0.4.48: Auszahlung, die über die Abrechnungen eines Arbeitgebers wie eine Jahressumme wächst → unsicher (lib/lohnreihe.ts)
    const lr = lohnReihePruefen(r.dateien);
    if (r.geaendert || lr.geaendert) { sv.von = lr.dateien; dateienRef.current = lr.dateien; setDateien(lr.dateien); }
  }, [dateien, geladen]);
  // 0.4.59 (HS5/Klaus 23.12.): der Name zieht nach, sobald sich ein Feld ändert, aus dem er entsteht; Namen von Hand bekommen nur ein Angebot.
  // Hat der Vorbild-Abgleich darüber die Liste gerade ersetzt, wartet dieser Schritt auf die neue Liste (sonst ginge eine der beiden Änderungen verloren).
  const namenVor = useRef<Datei[] | null>(null);
  const [namenAngebot, setNamenAngebot] = useState<string[] | null>(null);
  useEffect(() => { if (!geladen || (namenVor.current && dateienRef.current !== dateien)) return;
    const vor = namenVor.current; namenVor.current = dateien; if (!vor?.length) return;
    const r = namenNachziehen(vor, dateien);
    if (r.angebot.length) setNamenAngebot(r.angebot);
    if (r.dateien !== dateien) { namenVor.current = r.dateien; dateienRef.current = r.dateien; setDateien(r.dateien); }
  }, [dateien, geladen]);
  // 2.28.125 (HS5/Klaus 18.12.: Briefe aus dem Nachtlauf behielten nach dem Update die alten Werte): nach einem Wechsel der Sieb-Regeln (KERN_STAND)
  // einmal alles neu einordnen, was nicht von dir bzw. der KI stammt – im Hintergrund, EINE Laufzeile; Bestätigtes und gültige Haken bleiben.
  // Lernregeln auf den eigenen Namen (fälschlich als Absender bestätigt) werden beim Start verworfen.
  // 2.28.131 (HS5/Klaus 20.12.): derselbe Lauf auch, wenn sich die Personen der Akte ändern (`DO_RAHMEN.personenStand`), und von Hand („Neu einordnen“,
  // ganze Liste oder Auswahl). Liefert die Zahl der Dateien, die neu eingeordnet werden.
  const neuLaufRef = useRef<{ aus: boolean; fertig: Array<() => void> } | null>(null);
  const neuEinordnenLauf = useCallback((o: { pfade?: Set<string>; regeln?: Lernregel[]; fertig?: () => void } = {}): number => {
    // ein laufender Lauf wird abgelöst; deckt der neue die ganze Liste, erledigt er auch dessen Abschluss (z. B. KERN_STAND merken)
    const vorig = neuLaufRef.current; if (vorig) vorig.aus = true;
    const lauf = { aus: false, fertig: [...(vorig && !o.pfade ? vorig.fertig : []), ...(o.fertig ? [o.fertig] : [])] }; neuLaufRef.current = lauf;
    const r = o.regeln || regelnRef.current;
    const vorher = dateienRef.current, liste = vorher.filter((d) => d.stufe >= 2 && !gesperrt(d) && (!o.pfade || o.pfade.has(d.pfad)));
    if (!liste.length) { lauf.fertig.forEach((f) => f()); neuLaufRef.current = null; return 0; }
    void (async () => {
      const neu = new Map<string, Datei>();
      for (let i = 0; i < liste.length && !lauf.aus; i++) {
        if (i % 10 === 0) { setFortschritt({ phase: "neu", fertig: i, gesamt: liste.length, name: liste[i].name }); await luft(); }
        try {
          const d0 = liste[i]; let n = lehrAnwenden(neuEinordnen(d0, r), lehrModellGeraet());
          // 2.28.125 (HS5 08:04): ein bestätigter Brief bleibt bestätigt – der Haken gilt für die neuen Werte; der Titel aus Teilen („… · …“) entsteht neu
          // 2.28.131: ein Widerspruch („bitte prüfen: …“) lässt den Haken verfallen
          const widerspruch = Object.values(n.felder).some((w) => !!w && !Array.isArray(w) && /^bitte prüfen/.test((w as { grund?: string }).grund || ""));
          if (d0.haken && hakenGilt(d0) && !widerspruch) n = { ...n, haken: true, hakenFp: hakenFp(n) };
          neu.set(d0.pfad, n);
        } catch { /* diese Datei bleibt wie sie war */ }
      }
      if (lauf.aus) return;
      // was sich währenddessen geändert hat (Stift, Haken, Lauf), bleibt – nur unveränderte Einträge bekommen die neuen Werte
      const alt0 = new Map(vorher.map((d) => [d.pfad, d]));
      let alle = dateienRef.current.map((d) => (neu.has(d.pfad) && alt0.get(d.pfad) === d ? neu.get(d.pfad)! : d));
      if (alle.some((d) => d.stufe >= 4)) alle = absenderVereinheitlichen(alle);
      dateienRef.current = alle; setDateien(alle); lauf.fertig.forEach((f) => f());
      if (neuLaufRef.current === lauf) neuLaufRef.current = null;
      setFortschritt((f) => (f?.phase === "neu" ? null : f));
    })();
    return liste.length;
  }, []);
  useEffect(() => () => { if (neuLaufRef.current) neuLaufRef.current.aus = true; }, []);
  useEffect(() => { if (!geladen) return;
    const r = regelnOhneEigene(regeln, dateienRef.current.map((d) => (d.kopfText || d.volltext || "").slice(0, 2500))); if (r.length !== regeln.length) setRegeln(r);
    let alt = ""; try { alt = localStorage.getItem(KERN_STAND_KEY) || ""; } catch { /* ohne Speicher: einmal je Start */ }
    if (alt === KERN_STAND) return;
    neuEinordnenLauf({ regeln: r, fertig: () => { try { localStorage.setItem(KERN_STAND_KEY, KERN_STAND); } catch { /* */ } } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geladen]);
  // 2.28.131: Personen der Akte geändert (Name, Anschrift, Konto, SV-/Personalnummer …) → Haushalt neu lesen und die Liste neu einordnen; offene und
  // automatisch gesetzte Felder werden neu berechnet, Bestätigtes/Stift bleibt (Widerspruch über eine Nummer → „bitte prüfen“ mit beiden Werten).
  useEffect(() => { if (!geladen) return;
    const rh = rahmen(); if (typeof rh?.personenStand !== "function") return;
    let weg = false;
    const pruefen = async () => {
      let st = ""; try { st = String((await rh.personenStand!()) ?? ""); } catch { return; }
      if (!st || weg) return;
      let alt: string | null = null; try { alt = localStorage.getItem(PERSONEN_KEY); } catch { /* */ }
      if (alt === st) return;
      try { localStorage.setItem(PERSONEN_KEY, st); } catch { /* */ }
      try { if (rh.haushalt) haushaltMerken(await rh.haushalt()); } catch { /* Haushalt bleibt wie er war */ }
      const n = neuEinordnenLauf();
      if (n && alt !== null) setMeldung({ text: `Personen in der Akte geändert – ${n} ${n === 1 ? "Datei wird" : "Dateien werden"} neu eingeordnet. Bestätigtes bleibt; Widersprüche stehen auf „bitte prüfen“.` });
    };
    void pruefen();
    const h = () => { void pruefen(); };
    window.addEventListener("do-rahmen-personen", h); window.addEventListener("focus", h);
    return () => { weg = true; window.removeEventListener("do-rahmen-personen", h); window.removeEventListener("focus", h); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geladen]);
  /** Von Hand: ganze Liste (ohne Auswahl) oder die gewählten Dateien neu einordnen. */
  const neuEinordnenHand = useCallback((pfade?: string[]) => {
    const n = neuEinordnenLauf(pfade?.length ? { pfade: new Set(pfade) } : {});
    setMeldung({ text: n ? `${n} ${n === 1 ? "Datei wird" : "Dateien werden"} neu eingeordnet – Bestätigtes und von dir Geändertes bleiben; Widersprüche stehen auf „bitte prüfen“.` : "Nichts neu einzuordnen (erst sieben)." });
    return n;
  }, [neuEinordnenLauf]);
  // Backup (0.4.36): „seit dem Backup geändert“ – jede Änderung nach dem Laden zählt, das Laden selbst nicht.
  const wartetSeit = useRef(0);
  const ersterStand = useRef(true);
  useEffect(() => { if (!geladen) return; if (ersterStand.current) { ersterStand.current = false; return; } geaendertMerken(); }, [geladen, dateien, stufe, verlauf, regeln, ordnerName]);
  useEffect(() => {
    if (!geladen || arbeitFehlt) return;
    const zeit = new Date().toISOString(), ar = arbeitRef.current;
    // 0.4.52: kommen Änderungen ohne Pause (automatischer Lauf), wird trotzdem spätestens nach 10 s bzw. 5 s geschrieben
    const seit = (wartetSeit.current ||= Date.now()), frist = (ruhe: number, hoechstens: number) => Math.max(0, Math.min(ruhe, seit + hoechstens - Date.now()));
    if (ar) {
      // Im Arbeitsordner: nur geänderte Teile schreiben; der App-Speicher behält nur einen leeren Stand (schlank, übersteht nichts Wichtiges).
      const bild = { ordnerName, quelle: quelleArt, stufe, dateien, verlauf, regeln, zeit, langeTexte: langeTexte.current };
      const schreiben = () => { wartetSeit.current = 0;
        ar.speichern(bild).then(() => speichern({ fassung: 1, ordnerName, quelle: quelleArt, stufe, dateien: [], verlauf: [], regeln, zeit }))
          .catch((e) => setMeldung({ text: `Speichern im Arbeitsordner fehlgeschlagen: ${arbeitFehler(e)} Deine Änderungen sind in der App gemerkt.`, art: "fehler" })); };
      const t = setTimeout(schreiben, frist(1500, 10000));
      // Sofort im App-Speicher sichern (src/notstand.ts); geht das nicht, gleich auf die Karte
      void ar.vormerken(bild).then((ja) => { if (!ja) { clearTimeout(t); schreiben(); } });
      return () => clearTimeout(t);
    }
    const jetzt = () => { wartetSeit.current = 0; void speichern({ fassung: 1, ordnerName, quelle: quelleArt, stufe, dateien, verlauf, regeln, zeit }).then((ja) => {
      setSpeicherVoll(!ja); }); }; // bleibende Zeile über der Seite – eine Meldung wäre mit der nächsten schon wieder weg
    const t = setTimeout(jetzt, frist(400, 5000));
    // 0.4.42: wird die Seite vorher verlassen (im Rahmen: „‹ Akte“ und zurück lädt neu), sofort sichern – sonst fehlte die letzte Änderung.
    const weg = () => { clearTimeout(t); jetzt(); };
    window.addEventListener("pagehide", weg); const sicht = () => { if (document.visibilityState === "hidden") weg(); }; document.addEventListener("visibilitychange", sicht);
    return () => { clearTimeout(t); window.removeEventListener("pagehide", weg); document.removeEventListener("visibilitychange", sicht); };
  }, [geladen, arbeitFehlt, arbeit, dateien, stufe, verlauf, regeln, ordnerName, quelleArt]);

  /** Die Liste JETZT sichern, nicht erst nach der kurzen Ruhe oben. Wer danach etwas als erledigt merkt (automatischer Lauf: „Scan getrennt“), wartet vorher darauf – sonst fehlen nach
   *  einem harten Ende der App die Briefe, und der Scan gilt trotzdem als fertig (Fund 26.12.2026). false = ließ sich nicht sichern. */
  const listeSichernRef = useRef<() => Promise<boolean>>(async () => false);
  listeSichernRef.current = async () => {
    if (!geladenRef.current || arbeitFehltRef.current) return false;
    const ar = arbeitRef.current, st = { ordnerName: ordnerRef.current || ordnerName, quelle: quelleArt, stufe, dateien: dateienRef.current, verlauf, regeln: regelnRef.current, zeit: new Date().toISOString() };
    if (ar) return await ar.vormerken({ ...st, langeTexte: langeTexte.current }) || ar.speichern({ ...st, langeTexte: langeTexte.current }).then(() => true, () => false);
    const ja = await speichern({ fassung: 1, ...st }); setSpeicherVoll(!ja); return ja;
  };
  const listeSichern = useCallback(() => listeSichernRef.current(), []);

  const einlesenAus = useCallback(async (q: Quelle, dazu = false, o: { direkt?: boolean; stapel?: boolean; still?: boolean } = {}) => {
    // 2.28.131 (Klaus' Foto: „0 von 1 Dateien gelesen“ als zweite Zeile je gespeichertem Brief): Lieferungen des automatischen Laufs (`still`) zeigen
    // keinen eigenen Fortschritt und keine Hinweis-Meldung – die Laufzeile sagt „speichert k/n“; Fehler und Halt bleiben sichtbar
    const zeigeFortschritt: typeof setFortschritt = o.still ? (x) => { if (x === null) setFortschritt(null); } : setFortschritt;
    const zeigeMeldung: typeof setMeldung = o.still ? (x) => { if (x && typeof x === "object" && "art" in x && (x.art === "fehler" || x.art === "halt")) setMeldung(x); } : setMeldung;
    if (!geladenRef.current) {
      setMeldung({ text: `Lädt die gemerkte Liste … danach kommt „${q.name}“ dazu.` });
      await new Promise<void>((ok) => geladenWarte.current.push(ok));
    }
    // 0.4.50: Arbeitsordner beim Start nicht erreichbar → die gemerkte Liste ist nicht geladen und es wird nichts gespeichert. Jetzt Hinzugefügtes
    // wäre nach dem nächsten Start still weg – darum erst den Arbeitsordner wieder erreichen, nichts wird angenommen oder gelöscht.
    if (arbeitFehltRef.current) { setMeldung({ text: `„${q.name}“ nicht hinzugefügt: Der Arbeitsordner mit deiner Liste ist gerade nicht erreichbar, hier würde nichts gespeichert. Speicher einstecken und die App neu öffnen oder oben „Arbeitsordner wählen“. Deine Liste ist nicht verloren.`, art: "fehler" }); return; }
    // HS4/Klaus 17.12. (0.4.44 im Rahmen: eine PDF über „Einzelne Dateien“ ersetzte 415 sortierte Dateien): steht schon etwas in der Liste,
    // kommt Neues immer DAZU. Derselbe Ordner noch einmal (z. B. „Zuletzt“) ergänzt ebenso; ein ANDERER Ordner ersetzt nur nach Rückfrage
    // (Abbrechen = dazu), und vorher wird der Stand gesichert (organizer-index.json im Ordner bzw. im Gerätespeicher).
    // 0.4.50 (HS5/Klaus 21.12.: „eine PDF importiert, alle anderen waren weg“): JEDER Einstieg legt dazu, sobald die Liste nicht leer ist –
    // auch ein anderer Ordner (vorher Rückfrage „OK = ersetzen“). Ersetzen gibt es nur noch über „Neu beginnen“/„Leeren“ (leeren zuerst).
    // Schalter `__ersetzenAlt` nur für die Gegenprobe.
    if (!dazu && dateienRef.current.length) {
      const anderer = q.art !== "auswahl" && q.name !== ordnerRef.current;
      const n = dateienRef.current.length;
      if ((window as unknown as { __ersetzenAlt?: boolean }).__ersetzenAlt && anderer && window.confirm(`„${q.name}“ statt der ${n} Dateien in der Liste öffnen?`)) {
        zeigeMeldung({ text: `Sichere den Stand von „${ordnerRef.current}“ …` }); zeigeFortschritt({ phase: "suchen", fertig: 0, gesamt: 0, name: q.name });
        await standSichernRef.current("vor dem Ersetzen");
      } else dazu = true;
    }
    setGewaehlt(null);
    zeigeMeldung({ text: `Lese „${q.name}“ …` });
    zeigeFortschritt({ phase: "suchen", fertig: 0, gesamt: 0, name: q.name }); await luft();
    let liste: QuellDatei[];
    try { liste = await q.dateien(); } catch (e) { zeigeFortschritt(null); zeigeMeldung({ text: `Ordner „${q.name}“ nicht lesbar: ${(e as Error).message}. Die Anzeige ist unverändert.`, art: "fehler" }); return; }
    if (!liste.length) { zeigeFortschritt(null); zeigeMeldung({ text: `In „${q.name}“ liegen keine lesbaren Dateien. Die Anzeige ist unverändert.`, art: "halt" }); return; }
    // 0.4.50: eine einzeln gewählte/geteilte/gescannte Datei mit demselben Namen wie ein Eintrag der Liste überschreibt ihn nicht (vorher ersetzte sie ihn
    // samt Text, Stapel-Stand und Gerätekopie) – sie bekommt einen eigenen Pfad „Name (2).pdf“; ist der Inhalt gleich, bleibt nur der alte Eintrag.
    const umbenannt = new Map<string, string>(); // neuer Pfad → vorhandener Pfad
    const getrennt = !!arbeitGetrennt(); // die Liste einer nicht lesbaren Karte hat hier noch Kopien: auch deren Namen sind belegt
    if ((dazu || getrennt) && q.art === "auswahl" && !(window as unknown as { __ersetzenAlt?: boolean }).__ersetzenAlt) {
      const belegt = new Set(dateienRef.current.map((d) => hauptPfad(d.pfad).toLocaleLowerCase("de")));
      if (getrennt) for (const n of [...await kopienPfade(), ...arbeitPfade()]) belegt.add(n.toLocaleLowerCase("de"));
      liste = liste.map((qd) => {
        const n = freierPfad(qd.pfad, belegt); belegt.add(n.toLocaleLowerCase("de"));
        if (n === qd.pfad) return qd;
        umbenannt.set(n, qd.pfad); return { ...qd, pfad: n };
      });
    }
    // Stapeltrennung als Schritt ③ (0.4.42): ist eine PDF dabei, kommt erst das Stapel-Werkzeug; es ruft danach mit `direkt` wieder
    // hierher. Nicht beim erfundenen Testordner (Vorführung, kein Eingang).
    // 2.28.121 (HS2 C12): ein Ordner, den die App wieder öffnen kann, mit PDFs → erst nur gewählt; vorn steht „▶ Alles automatisch verarbeiten“,
    // daneben „Selbst prüfen“ (Stapel-Fenster) und „Nur einlesen“. Nichts wird gelesen oder kopiert, bevor du wählst.
    if (!o.direkt && !o.stapel && (q.art === "nativ" || q.art === "ordner") && liste.some(fuerStapel)) {
      if (dazu && ordnerUebernimmt(q)) { setOrdnerName(q.name); setQuelleArt(q.art); }
      setGewaehlt({ q, liste, dazu }); setQuelle(q); zeigeFortschritt(null); zeigeMeldung(null); return;
    }
    if (!o.direkt && q.art !== "test" && stapelBeimHolen(q, liste, dazu)) { zeigeFortschritt(null); zeigeMeldung(null); return; }
    const lesePdf = await pdfLeser(bildLeser);
    let neu: Datei[] = [];
    if (!dazu) originale.current.clear();
    const langeVorher = { ...langeTexte.current };
    const originaleVorher = new Map(liste.map((qd) => [qd.pfad, originale.current.get(qd.pfad)] as const)); // 0.4.50: das Original des alten Eintrags bleibt seins
    // Kopien im Gerätespeicher (0.4.42): was nicht aus einem Ordner kommt, den die App still wieder öffnen kann, bleibt als Kopie lesbar.
    const kopien = q.art === "auswahl" ? await kopienSchreiber() : null;
    // Große Mengen in Blöcken: ein passender angefangener Lauf wird fortgesetzt, schon Gelesenes übersprungen.
    const alt = await laufHolen().catch(() => null);
    laufNeuBeginnen(); arbeitRef.current?.laufNeuBeginnen();
    let erledigt = new Set<string>(), fortgesetzt = 0;
    if (alt && passt(alt, q, liste, dazu)) { const f = fortsetzen(alt, liste); neu = [...f.fertig]; erledigt = f.erledigt; fortgesetzt = erledigt.size; }
    if (q.handle) void ordnerMerken(q.handle);
    const jetzt = () => new Date().toISOString();
    const laufStand = (): Lauf => ({ fassung: 1, quelleName: q.name, quelleArt: q.art, merkId: q.merkId || (fortgesetzt ? alt?.merkId : undefined), dazu, gesamt: liste.length,
      erledigt: [...erledigt], dateien: neu, begonnen: fortgesetzt && alt ? alt.begonnen : jetzt(), zeit: jetzt() });
    anhaltenRef.current = false;
    zeigeFortschritt({ phase: "lesen", fertig: erledigt.size, gesamt: liste.length });
    let gezeichnet = performance.now(), seitBlock = 0, ganzGeladen = 0, stueckweise = 0, speicherHalt = "";
    const ar = arbeitRef.current;
    let blockTexte: Record<string, string> = {};
    const texteAblegen = async () => {
      if (!ar || !Object.keys(blockTexte).length) return;
      const datei = await ar.texte(blockTexte);
      for (const p of Object.keys(blockTexte)) langeTexte.current[p] = datei;
      blockTexte = {};
    };
    const offen = liste.filter((qd) => !erledigt.has(schluessel(qd)));
    // Eine Datei lesen (Bytes, Text, Texterkennung). Mehrere laufen nebeneinander (leistung.gleichzeitig), Ergebnis in Listen-Reihenfolge.
    const leseEine = async (qd: QuellDatei): Promise<Datei[]> => {
      try {
        let teile: Datei[];
        // A: große Dateien nicht ganz laden – nur Kopf (für die Art) und Prüfsumme Stück für Stück (in der App am Ort).
        // Starke Geräte laden bis leistung.vollBis ganz. Text wird ohnehin nur bis 30 MB gelesen (lib/einlesen.ts); vollBis ist nie kleiner.
        if (qd.groesse !== undefined && qd.groesse > leistung.vollBis && qd.kopf && qd.pruefsumme) {
          const kopf = await qd.kopf(600), art = erkenneArt(qd.name, kopf);
          teile = [{ pfad: qd.pfad, name: qd.name, groesse: qd.groesse, geaendert: qd.geaendert, art: art.art, artText: art.artText, auffaellig: art.auffaellig,
            stufe: 1, felder: {}, sha256: await qd.pruefsumme(), textQuelle: "keiner",
            ...(art.auffaellig ? {} : { textGrund: `zu groß zum Einlesen (${Math.round(qd.groesse / 1048576)} MB) – „Jetzt lesen“ liest Seite für Seite` }) }];
          stueckweise++;
          if (kopien && !qd.gemerkt) kopien.zuGross.push(qd.pfad); // zu groß zum Kopieren: nach einem Neustart neu wählen
        } else {
          const bytes = await qd.lesen();
          // Text aus der Stapeltrennung: keine zweite Texterkennung
          const bekannt = qd.text?.trim() ? qd.text : null;
          teile = await einlesen({ pfad: qd.pfad, name: qd.name, geaendert: qd.geaendert, bytes }, bekannt ? async () => ({ kopf: bekannt.slice(0, 1500), voll: bekannt }) : lesePdf, 0, bildLeser, kernLeser);
          if (kopien && !qd.gemerkt) await kopien.merken(qd.pfad, bytes);
          ganzGeladen++;
        }
        // 2.28.124 (G2): Text, den der automatische Lauf Seite für Seite gelesen hat, gilt auch für große Dateien (über 30 MB nicht in einem Zug lesbar)
        const bek = qd.text?.trim() ? qd.text : "";
        if (bek) teile = teile.map((t, k) => (k === 0 && !t.auffaellig && !(t.volltext || "").trim() ? { ...t, volltext: bek, kopfText: bek.slice(0, 1500), textQuelle: "ocr" as const, textGrund: undefined } : t));
        if (qd.vorgabe) teile = teile.map((t) => mitVorgabe(t, qd.vorgabe!));
        if (qd.herkunft) teile = teile.map((t, k) => (k === 0 ? { ...t, herkunft: qd.herkunft } : t)); // 0.4.48: Quelldatei + Seiten eines getrennten Briefs
        if (q.art !== "auswahl" && !qd.gemerkt && !qd.herkunft && !arbeitEintrag(qd.pfad)) teile = teile.map((t) => ({ ...t, quelle: { art: q.art, name: q.name, ...(q.merkId ? { merkId: q.merkId } : {}), pfad: qd.pfad } }));
        originale.current.set(qd.pfad, qd);
        // C: mit Arbeitsordner bleibt im Speicher nur der Anfang langer Texte; der ganze Text kommt in den Arbeitsordner.
        if (ar) teile = teile.map((t) => { const s = schlank(t); if (s.lang) blockTexte[t.pfad] = s.lang; return s.d; });
        return teile;
      } catch (e) {
        return [{ pfad: qd.pfad, name: qd.name, groesse: 0, geaendert: qd.geaendert, stufe: 1, felder: { schriftstueck: { wert: "Unklar", sicher: false, grund: `nicht lesbar: ${(e as Error).message}`, quelle: "regel" } } }];
      }
    };
    ocrGleichzeitig(leistung.gleichzeitig);
    for (let i = 0; i < offen.length;) {
      if (anhaltenRef.current) break;
      // D: vor jedem Block prüfen, ob der Speicher reicht (Arbeitsordner bzw. App-Speicher). Unbekannt → weiter, aber gesagt.
      // Lieferungen des Stapel-Werkzeugs bzw. des automatischen Laufs (direkt, dazu) sind schon fertige Briefe: nie hier anhalten – sonst
      // fehlten sie still in der Liste (2.28.121; der automatische Lauf pausiert selbst ab 85 % Speicher).
      if (seitBlock === 0 && !(o.direkt && dazu)) {
        const noetig = blockBedarf(offen.slice(i, i + leistung.block).map((x) => x.groesse || 0));
        const frei = ar ? await arbeitFrei(ar.a) : await navigator.storage?.estimate?.().then((e) => (e.quota !== undefined && e.usage !== undefined ? e.quota - e.usage : null)).catch(() => null) ?? null;
        if (!speicherReicht(frei, noetig)) { speicherHalt = `Zu wenig Speicher ${ar ? `im Arbeitsordner (${arbeitAnzeige(ar.a)})` : "in der App"}: frei ${mbText(frei!)}, für den nächsten Block gebraucht ${mbText(noetig)}.`; break; }
      }
      // Ein Schub geht nie über das Ende eines Blocks hinaus: Merken und Speicherprüfung bleiben je Block wie bisher.
      const schub = offen.slice(i, i + Math.max(1, Math.min(leistung.gleichzeitig, leistung.block - seitBlock)));
      if (performance.now() - gezeichnet > 80) { zeigeFortschritt({ phase: "lesen", fertig: erledigt.size, gesamt: liste.length, name: schub[0].name, haelt: anhaltenRef.current }); await luft(); gezeichnet = performance.now(); }
      const ergebnisse = await Promise.all(schub.map(leseEine));
      for (const [k, qd] of schub.entries()) {
        neu.push(...ergebnisse[k]);
        erledigt.add(schluessel(qd));
        // Nach jedem Block merken: bricht es danach ab, ist höchstens ein Block verloren.
        if (++seitBlock >= leistung.block) {
          seitBlock = 0;
          await texteAblegen();
          if (liste.length > leistung.block && erledigt.size < liste.length) await laufMerken(laufStand());
        }
      }
      i += schub.length;
    }
    await texteAblegen().catch((e) => zeigeMeldung({ text: `Lange Texte nicht abgelegt: ${arbeitFehler(e)}`, art: "fehler" }));
    if (erledigt.size < liste.length) {
      const l = laufStand(); await laufMerken(l); setAngefangen(l); zeigeFortschritt(null);
      zeigeMeldung({ text: `${speicherHalt || "Angehalten:"} ${erledigt.size} von ${liste.length} Dateien aus „${q.name}“ gelesen. „Weitermachen“ liest nur den Rest – auch nach dem Schließen der App.`, art: "halt" });
      return;
    }
    await laufWeg(); setAngefangen(null);
    void ganzGeladen;
    const grossText = stueckweise ? ` · ${stueckweise} große Datei${stueckweise === 1 ? "" : "en"} Stück für Stück geprüft` : "";
    zeigeFortschritt({ phase: "lesen", fertig: liste.length, gesamt: liste.length }); await luft();
    const weiter = (fortgesetzt ? ` · fortgesetzt: ${fortgesetzt} schon gelesen, ${liste.length - fortgesetzt} neu gelesen` : "") + grossText
      + (kopien?.zuGross.length ? ` · ${kopien.zuGross.length} zu groß zum Merken in der App (Grenze ${mb(GRENZE_BYTES)} zusammen) – nach einem Neustart bitte neu wählen` : "");
    if (dazu) {
      // Hinzufügen (Drag and Drop): Vorhandenes bleibt; gleiche Pfade werden ersetzt, gleiche Inhalte als doppelt markiert.
      // Neue Stücke laufen durch dieselben Siebe wie der Bestand.
      let frisch = neu;
      for (let s = 2; s <= stufe; s++) frisch = frisch.map((x) => lehrAnwenden(siebe(x, s, regeln), lehrModellGeraet()));
      // 2.28.121: immer vom neuesten Stand ausgehen (dateienRef) – kommen mehrere Lieferungen kurz hintereinander (automatischer Lauf),
      // überschrieb sonst eine spätere die frühere, und Briefe fielen aus der Liste (16 von 271 in der Speicher-Probe).
      let jetzt0 = dateienRef.current;
      const kopienUm: Array<[string, string]> = []; // ab hier bis setDateien ohne Warten: eine andere Lieferung darf nicht dazwischenkommen
      if (!(window as unknown as { __ersetzenAlt?: boolean }).__ersetzenAlt) {
        // 0.4.50 (HS5/Klaus 21.12.): nie einen vorhandenen Eintrag ersetzen (src/dazu.ts) – gleicher Inhalt: der alte bleibt; geändert: „Name (2)“ dazu
        const r = dazuLegen(jetzt0, frisch, umbenannt);
        for (const [h, ziel] of r.ziel) {
          const qd = originale.current.get(h), vorher = originaleVorher.get(h);
          if (ziel === h) continue;
          if (vorher) originale.current.set(h, vorher); else originale.current.delete(h);
          if (qd && !originale.current.has(ziel)) originale.current.set(ziel, qd);
          if (umbenannt.has(h)) kopienUm.push([h, ziel]);
          if (langeVorher[h] !== langeTexte.current[h]) { langeTexte.current[ziel] ??= langeTexte.current[h]; if (langeVorher[h]) langeTexte.current[h] = langeVorher[h]; else delete langeTexte.current[h]; }
        }
        jetzt0 = jetzt0.filter((d) => !r.weg.has(hauptPfad(d.pfad))).map((d) => r.ergaenzt.get(d.pfad) || d); frisch = r.neu;
      }
      const pfade = new Set(frisch.map((d) => d.pfad));
      let alle = markieren([...jetzt0.filter((d) => !pfade.has(d.pfad)).map((d) => ({ ...d, doppeltVon: undefined })), ...frisch]);
      if (stufe >= 4) alle = absenderVereinheitlichen(alle);
      stapel.current = [];
      eingelesenZaehlen(alle.filter((d) => pfade.has(d.pfad)));
      dateienRef.current = alle; setDateien(alle); zeigeFortschritt(null); if (!ordnerRef.current || ordnerUebernimmt(q)) { setOrdnerName(q.name); setQuelleArt(q.art); if (q.art !== "auswahl") setQuelle(q); if (!stufe) setStufe(1); }
      // dieselbe Datei noch einmal einzeln gewählt: fehlte dem alten Eintrag die Gerätekopie (zu groß, freigegeben), bekommt er sie jetzt
      for (const [von, nach] of kopienUm) { const k = await kopieHolen(von); if (k && !(await kopieHolen(nach))) await kopienMerken([{ pfad: nach, bytes: k }]); await kopienVergessen([von]); }
      const schonDa = neu.filter((d) => !d.pfad.includes(" › ")).length - frisch.filter((d) => !d.pfad.includes(" › ")).length;
      const dopp = alle.filter((d) => pfade.has(d.pfad) && d.doppeltVon).length;
      zeigeMeldung({ text: `${frisch.length} ${frisch.length === 1 ? "Datei" : "Dateien"} hinzugefügt – jetzt ${alle.length} im Eingang${dopp ? ` · ${dopp} davon doppelt (gleicher Inhalt liegt schon da)` : ""}${schonDa > 0 ? ` · ${schonDa} schon in der Liste, unverändert` : ""}${weiter}.`, art: dopp ? "halt" : undefined });
      return;
    }
    let fertig = markieren(neu);
    // Vorhandenen Index übernehmen: Archivnummern, Bestätigtes, Regeln, Verlauf (Nummern ändern sich nie)
    let ausIndex = 0;
    let roh = await q.indexLesen?.().catch(() => null);
    if (!roh) { const g = await wertHolen<{ ordner: string; text: string }>(SICHERUNG_KEY + q.name); if (g && g.ordner === q.name) roh = g.text; } // Rückweg nach einem Ersetzen
    let alteRegeln: Lernregel[] = [], alterVerlauf: Korrektur[] = [];
    if (roh) {
      const r = indexLesen(roh);
      if (r.ok) {
        alteRegeln = r.index.lernregeln || []; alterVerlauf = r.index.verlauf || [];
        const nachSha = new Map(r.index.dateien.filter((s) => s.sha256).map((s) => [s.sha256!, s]));
        fertig = fertig.map((d) => {
          const s = (d.sha256 && nachSha.get(d.sha256)) || r.index.dateien.find((x) => x.pfad === d.pfad);
          if (!s) return d;
          ausIndex++;
          const n: Datei = { ...d, archivnummer: s.archivnummer, bestaetigt: {}, felder: { ...d.felder } };
          for (const [feld, si] of Object.entries(s.sicherheit || {})) if (si === "von dir") {
            const wert = (s as unknown as Record<string, string>)[feld];
            if (wert) { n.felder[feld as FeldName] = { wert, sicher: true, grund: "von dir (aus dem gespeicherten Index)", quelle: "du" }; n.bestaetigt![feld as FeldName] = true; }
          }
          return n;
        });
      }
    }
    stapel.current = [];
    if (dateienRef.current.length) erledigtVergessen();
    eingelesenZaehlen(fertig);
    setQuelle(q); setOrdnerName(q.name); setQuelleArt(q.art); setDateien(fertig); setStufe(1); setRegeln(alteRegeln); setVerlauf(alterVerlauf); setFortschritt(null);
    const auff = fertig.filter((d) => d.auffaellig).length, dopp = fertig.filter((d) => d.doppeltVon).length;
    { const anh = fertig.filter((d) => d.pfad.includes(" › ")).length; // eine Zahl überall: Dateien im Ordner, Mail-Anhänge eigens (HS2 15.12.)
    setMeldung({ text: `${fertig.length - anh} Dateien im Eingang${anh ? ` (+${anh} ${anh === 1 ? "Anhang" : "Anhänge"} aus Mails)` : ""} · Sieb 1 fertig: ${auff} auffällig, ${dopp} doppelt${ausIndex ? ` · ${ausIndex} aus dem gespeicherten Index wiedererkannt` : ""}${weiter}.`, art: auff ? "halt" : undefined }); }
    // 0.4.50: hier wird nichts mehr weggeräumt – die Liste war leer (Ersetzen gibt es nur über „Neu beginnen“/„Leeren“, die selbst freigeben).
    // Eine leere Liste kann auch heißen „noch nicht geladen“ bzw. Arbeitsordner nicht erreichbar: dann löschte das Aufräumen Gerätekopien und
    // Briefe, die zum gemerkten Stand gehören (HS5 21.12.). Der alte Weg nur für die Gegenprobe.
    if ((window as unknown as { __ersetzenAlt?: boolean }).__ersetzenAlt) {
      void kopienPfade().then((alle) => kopienVergessen(alle.filter((k) => !kopienSchutz.has(k) && !fertig.some((d) => d.pfad === k || d.pfad.startsWith(`${k} › `)))));
      const halten = new Set(fertig.map((d) => d.pfad.split(" › ")[0])); const weg = arbeitPfade().filter((p) => !halten.has(p)); if (weg.length) void arbeitRaeumen(weg, (e) => arbeitOeffnenRef.current(e));
    }
  }, [dateien, stufe, regeln, ordnerName, leistung, laufHolen, laufMerken, laufWeg]);

  // Geteilt an die App (Android) bzw. „Öffnen mit“ (Windows): Kopien kommen zum Bestand dazu, wie beim Hineinziehen.
  // Abgeholt beim Start, wenn die App meldet, dass etwas kam, und beim Zurückholen der App.
  const einlesenRef = useRef(einlesenAus); einlesenRef.current = einlesenAus;
  const anzahlRef = useRef(0); anzahlRef.current = dateien.length;
  useEffect(() => {
    const p = nativerEingang();
    if (!geladen || !p || arbeitFehlt) return; // Geteiltes bleibt liegen, bis die Liste wieder gespeichert werden kann
    let weg = false, laeuft = false;
    const holen = async () => {
      if (laeuft) return; laeuft = true;
      try { for (let i = 0; i < 20 && !weg; i++) { const q = await eingangAbholen(); if (!q) break; await einlesenRef.current(q, anzahlRef.current > 0); await new Promise((r) => setTimeout(r, 60)); /* neu zeichnen lassen: der nächste Stapel braucht den neuen Bestand */ } }
      catch { /* nichts geteilt oder App ohne Eingang */ } finally { laeuft = false; }
    };
    void holen();
    const sicht = () => { if (document.visibilityState === "visible") void holen(); };
    document.addEventListener("visibilitychange", sicht);
    let hoerer: { remove?: () => unknown } | null = null;
    void Promise.resolve(p.addListener?.("neu", () => void holen())).then((h) => { if (weg) h?.remove?.(); else hoerer = h || null; });
    return () => { weg = true; document.removeEventListener("visibilitychange", sicht); hoerer?.remove?.(); };
  }, [geladen, arbeitFehlt]);

  /** Laufendes Einlesen nach der aktuellen Datei anhalten; der Stand bleibt gemerkt. */
  const anhalten = useCallback(() => { anhaltenRef.current = true; setFortschritt((f) => (f ? { ...f, haelt: true } : f)); }, []);
  /** Angefangenes Einlesen fortsetzen: dieselbe Quelle ohne Auswahl-Fenster, wo das geht – sonst die Bitte, sie noch einmal zu wählen. */
  /** Quelle eines gemerkten Laufs ohne Auswahl-Fenster wieder öffnen, wo das geht (Testordner, PC-Ordner mit Erlaubnis, App-Ordner). */
  const quelleWieder = useCallback(async (l: Pick<Lauf, "quelleArt" | "quelleName" | "merkId">): Promise<Quelle | null> => {
    let q: Quelle | null = null;
    if (l.quelleArt === "test") q = testOrdner();
    else if (l.quelleArt === "ordner") { const h = await ordnerHolen(l.quelleName); if (h && (await erlaubnisPruefen(h as never))) { const k = ausHandle(h as never); if (k.name === l.quelleName) q = k; } }
    else if (l.quelleArt === "nativ") {
      const id = l.merkId || (await nativGemerkt()).find((g) => g.da && g.name === l.quelleName)?.id;
      if (id) q = await nativWieder(id).catch(() => null);
    }
    return q;
  }, []);
  const weitermachen = useCallback(async () => {
    const l = angefangen ?? (await laufHolen());
    if (!l) return;
    let q: Quelle | null = null;
    if (l.quelleArt === "test") q = testOrdner();
    else if (l.quelleArt === "ordner") { const h = await ordnerHolen(l.quelleName); if (h && (await erlaubnisPruefen(h as never))) { const k = ausHandle(h as never); if (k.name === l.quelleName) q = k; } }
    else if (l.quelleArt === "nativ") {
      const id = l.merkId || (await nativGemerkt()).find((g) => g.da && g.name === l.quelleName)?.id;
      if (id) q = await nativWieder(id).catch(() => null);
    }
    if (!q) { setMeldung({ text: `Bitte „${l.quelleName}“ noch einmal wählen, wie beim ersten Mal. Die ${l.erledigt.length} schon gelesenen Dateien werden übersprungen.`, art: "halt" }); return; }
    await einlesenAus(q, l.dazu, { direkt: true });
  }, [angefangen, einlesenAus]);
  /** Angefangenes Einlesen verwerfen (das bisher Gelesene wird nicht übernommen). */
  /** Angefangenes Einlesen übernehmen (2.28.121, HS2 C10): was schon gelesen ist, kommt so in die Liste (nichts wird neu gelesen), der
   *  Stand ist danach erledigt. Der automatische Lauf macht von dort weiter – auch mit einem Stand aus einer älteren Fassung. */
  const angefangenUebernehmen = useCallback(async (l: Lauf) => {
    const da = new Set(dateienRef.current.map((d) => d.pfad));
    let neu = (l.dateien || []).filter((d) => !da.has(d.pfad));
    if (neu.length) {
      for (let s2 = 2; s2 <= stufeRef.current; s2++) neu = neu.map((x) => lehrAnwenden(siebe(x, s2, regeln), lehrModellGeraet()));
      const alle = markieren([...dateienRef.current, ...neu]); dateienRef.current = alle; setDateien(alle);
      if (!ordnerName) { setOrdnerName(l.quelleName); setQuelleArt(l.quelleArt); }
      if (!stufeRef.current) { stufeRef.current = 1; setStufe(1); }
    }
    await laufWeg(); setAngefangen(null);
  }, [regeln, ordnerName, laufWeg, markieren]);
  /** Speicher aufräumen (2.28.121, HS2 A4): Kopien in der App und Briefe im Arbeitsordner, die zu keiner Datei der Liste (oder eines
   *  angefangenen Einlesens) mehr gehören. Gibt die im App-Speicher freigegebenen Bytes zurück. */
  const [kopienTakt, setKopienTakt] = useState(0);
  const arbeitOeffnen = useCallback((e: ArbeitEintrag) => quelleWieder({ quelleArt: e.art as Lauf["quelleArt"], quelleName: e.quelle, merkId: e.merkId }), [quelleWieder]);
  const arbeitOeffnenRef = useRef(arbeitOeffnen); arbeitOeffnenRef.current = arbeitOeffnen;
  /** Getrennte Briefe ohne Eintrag in der Liste (0.4.62) – die Ordner-Seite nennt ihren Scan; „Nicht nötig“ räumt sie weg. */
  const [verwaist, setVerwaist] = useState<string[]>([]);
  const speicherAufraeumen = useCallback(async (behalten: Datei[], lauf?: Lauf | null): Promise<number> => {
    if (arbeitGetrennt()) return 0; // die Kopien gehören zu einer Liste, die gerade nicht zu lesen ist
    const halten = new Set<string>([...stapelWartetPfade()]);
    for (const d of [...behalten, ...(lauf?.dateien || [])]) halten.add(d.pfad.split(" › ")[0]);
    const vorher = (await kopienStand()).bytes;
    const kopien = await kopienPfade(), offen = new Set(briefeVerwaist(halten, kopien)); setVerwaist([...offen]); // vielleicht verloren gegangen: bleibt liegen
    await kopienVergessen(kopien.filter((p) => !halten.has(p) && !kopienSchutz.has(p) && !offen.has(p)));
    const a = arbeitPfade().filter((p) => !halten.has(p) && !offen.has(p));
    if (a.length) await arbeitRaeumen(a, arbeitOeffnen);
    briefeWegAufraeumen(halten);
    setKopienTakt((t) => t + 1);
    return Math.max(0, vorher - (await kopienStand()).bytes);
  }, [arbeitOeffnen]);
  // Beim Start einmal: verwaiste Kopien (z. B. nach einem abgebrochenen Hintergrundlauf) und liegengebliebene Briefe im Arbeitsordner.
  const aufgeraeumt = useRef(false);
  // 0.4.50: nie mit leerer Liste oder nicht erreichbarem Arbeitsordner – dann ist der gemerkte Stand nicht geladen, und das Aufräumen löschte alles.
  useEffect(() => { if (!geladen || aufgeraeumt.current) return; aufgeraeumt.current = true; if (arbeitFehlt) return;
    if (!dateienRef.current.length) { if (!arbeitGetrennt()) void kopienPfade().then((k) => setVerwaist(briefeVerwaist(new Set([...stapelWartetPfade()]), k))).catch(() => {}); return; }
    void speicherAufraeumen(dateienRef.current, angefangen).catch(() => {}); }, [geladen]); // eslint-disable-line react-hooks/exhaustive-deps
  const verwaistWeg = useCallback(async () => {
    const da = new Set(dateienRef.current.map((d) => d.pfad.split(" › ")[0])), weg = verwaist.filter((p) => !da.has(p)); setVerwaist([]);
    briefeWegMerken(weg); await kopienVergessen(weg).catch(() => {}); await arbeitRaeumen(weg, arbeitOeffnen); setKopienTakt((t) => t + 1);
  }, [verwaist, arbeitOeffnen]);
  /** „Freigeben“ an der Zeile „In der App gemerkt“ (HS2 A4). pruefen = nur zählen, was dabei aus der Liste müsste (lag nur als Kopie hier). */
  const speicherFreigeben = useCallback(async (pruefen: boolean): Promise<{ bytes: number; verlieren: string[] }> => {
    const zu = arbeitGetrennt();
    if (zu) { setMeldung({ text: `Nicht freigegeben: Die Kopien gehören zur Liste in ${zu}, die gerade nicht zu lesen ist. Bitte erst diesen Speicher einstecken oder die Liste leeren.`, art: "halt" }); return { bytes: 0, verlieren: [] }; }
    const kopien = new Set(await kopienPfade()), vorher = (await kopienStand()).bytes;
    // Was der gewählte Ordner selbst wieder liefert, braucht keine Kopie; alles andere lag nur hier.
    const w = quelleArt && ordnerName ? await quelleWieder({ quelleArt: quelleArt as Lauf["quelleArt"], quelleName: ordnerName }).catch(() => null) : null;
    const imOrdner = new Set((w ? await w.dateien().catch(() => []) : []).map((x) => x.pfad));
    const verlieren = dateien.filter((d) => { const h = d.pfad.split(" › ")[0]; return kopien.has(h) && !imOrdner.has(h) && !arbeitEintrag(h); }).map((d) => d.pfad);
    if (pruefen) return { bytes: vorher, verlieren };
    await kopienLeeren(); stapelWartetLeeren();
    if (verlieren.length) { const weg = new Set(verlieren); setDateien((alt) => alt.filter((d) => !weg.has(d.pfad))); }
    const nachher = (await kopienStand()).bytes; setKopienTakt((t) => t + 1); rahmenSpeicherFrei();
    setMeldung({ text: `Speicher freigegeben: ${mb(vorher)} → ${mb(nachher)}${verlieren.length ? ` · ${verlieren.length} ${verlieren.length === 1 ? "Datei, die nur hier lag, ist" : "Dateien, die nur hier lagen, sind"} aus der Liste genommen` : ""}.` });
    return { bytes: vorher - nachher, verlieren };
  }, [dateien, quelleArt, ordnerName, quelleWieder]);
  const laufVerwerfen = useCallback(async () => {
    await laufWeg(); setAngefangen(null);
    const frei = await speicherAufraeumen(dateienRef.current, null).catch(() => 0); // „Verwerfen“ räumt die Kopien des Laufs mit (HS2 A4)
    setMeldung({ text: `Angefangenes Einlesen verworfen.${frei ? ` Speicher freigegeben: ${mb(frei)}.` : ""}` });
  }, [laufWeg, speicherAufraeumen]);
  /** B: Laufwerk wählen → Arbeitsordner anlegen; die aktuelle Liste wird dorthin geschrieben (nächstes Speichern). */
  const arbeitEinrichten = useCallback(async () => {
    try {
      const w = await arbeitWaehlen();
      if (!w) return;
      const { a, st, speicher } = w, da = dateienRef.current;
      arbeitGetrenntWeg(a);
      if (st && st.dateien.length) {
        // Dort liegt schon eine Liste (Neuinstallation, Karte wieder da): leer hier → übernehmen; sonst beide zusammenlegen, nie überschreiben (0.4.50).
        const zusammen = dazuLegen(da, hakenBereinigen(st.dateien)), lang = (st.langeTexte as Record<string, string>) || {};
        const neu = da.length ? markieren([...da.filter((d) => !zusammen.weg.has(d.pfad)).map((d) => zusammen.ergaenzt.get(d.pfad) || d), ...zusammen.neu]) : hakenBereinigen(st.dateien);
        for (const [p, t] of Object.entries(lang)) langeTexte.current[zusammen.ziel.get(p) || p] ??= t;
        if (!da.length) { setStufe(st.stufe); setOrdnerName(st.ordnerName); ordnerRef.current = st.ordnerName || ""; setQuelleArt(st.quelle); }
        dateienRef.current = neu; setDateien(neu);
        setVerlauf(standZusammen({ dateien: [], verlauf }, { dateien: [], verlauf: st.verlauf as Korrektur[] }).verlauf); setRegeln((r) => regelnZusammen(r, st.regeln as Lernregel[]));
        setMeldung({ text: da.length ? `Arbeitsordner ${arbeitAnzeige(a)}: ${neu.length - da.length} Dateien aus der dortigen Liste kamen dazu, deine ${da.length} hier bleiben.` : `Arbeitsordner ${arbeitAnzeige(a)}: ${st.dateien.length} Dateien aus dem gespeicherten Stand übernommen.` });
      } else setMeldung({ text: `Arbeitsordner ist jetzt ${arbeitAnzeige(a)}. Liste, Texte und Sortierung liegen ab jetzt dort.` });
      arbeitRef.current = speicher; arbeitFehltRef.current = ""; setArbeitFehlt(""); setArbeit(a);
    } catch (e) { setMeldung({ text: arbeitFehler(e), art: "fehler" }); }
  }, [verlauf, markieren]);
  /** „In den Tresor umziehen“: aktuellen Stand sichern, kopieren und prüfen (arbeitUmziehen), erst dann umstellen. Der alte Ordner bleibt. */
  const arbeitInDenTresor = useCallback(async () => {
    const alt = arbeit, ar = arbeitRef.current;
    if (!alt || !ar) return;
    if (arbeitFehltRef.current) { setMeldung({ text: arbeitFehltRef.current, art: "fehler" }); return; } // die Liste ist nicht geladen – nie den leeren Stand dorthin schreiben
    try {
      await ar.speichern({ ordnerName, quelle: quelleArt, stufe, dateien, verlauf, regeln, zeit: new Date().toISOString(), langeTexte: langeTexte.current });
      const r = await arbeitUmziehen(alt);
      if (!r) return;
      setArbeitFehlt(""); setArbeit(r.a);
      setMeldung({ text: `Umgezogen: ${r.dateien} Dateien kopiert und geprüft. Arbeitsplatz ist jetzt ${arbeitAnzeige(r.a)}. Der alte Ordner ${arbeitAnzeige(alt)} bleibt liegen, bis du ihn selbst löschst.` });
    } catch (e) { setMeldung({ text: arbeitFehler(e), art: "fehler" }); }
  }, [arbeit, ordnerName, quelleArt, stufe, dateien, verlauf, regeln]);
  // 0.4.52 (HS5 22.12.): einmal nachsehen, ob im alten Arbeitsordner derselben Karte Dateien stehen, die hier fehlen (Fehler bis 0.4.50, siehe
  // alterOrdnerLesen). Von selbst kommt nichts dazu: dort steht auch, was du inzwischen übergeben oder entfernt hast – du entscheidest.
  const [alterOrdner, setAlterOrdner] = useState<{ a: Arbeitsordner; merk: string; neu: Datei[]; st: NonNullable<Awaited<ReturnType<typeof alterOrdnerLesen>>>["st"] } | null>(null);
  useEffect(() => { if (!geladen || !arbeit || arbeitFehlt) { setAlterOrdner(null); return; } let weg = false;
    const t = setTimeout(async () => {
      const alt = await alterOrdnerLesen(arbeit).catch(() => null); if (weg || !alt) return;
      const merk = `${arbeitKennung(alt.a)}|${alt.st.zeit}`; try { if (localStorage.getItem(ALTER_ORDNER_KEY) === merk) return; } catch { /* fragt wieder */ }
      const l = dateienRef.current, sha = new Set(l.map((d) => d.sha256).filter(Boolean)), neu = dazuLegen(l, hakenBereinigen(alt.st.dateien)).neu.filter((d) => !d.sha256 || !sha.has(d.sha256));
      if (neu.length) setAlterOrdner({ a: alt.a, merk, neu, st: alt.st });
    }, 1200);
    return () => { weg = true; clearTimeout(t); }; }, [geladen, arbeit, arbeitFehlt]);
  const alterOrdnerFertig = useCallback(async (ja: boolean) => {
    const x = alterOrdner; if (!x || !arbeit) return;
    try {
      if (ja) {
        const lang = x.st.langeTexte || {}; await texteUebernehmen(x.a, arbeit, x.neu.map((d) => lang[d.pfad]).filter(Boolean));
        const l = dateienRef.current, d = dazuLegen(l, x.neu), liste = markieren([...l, ...d.neu]);
        for (const [p, n] of d.ziel) if (lang[p]) langeTexte.current[n] ??= lang[p];
        dateienRef.current = liste; setDateien(liste); setRegeln((r) => regelnZusammen(r, x.st.regeln as Lernregel[]));
        setVerlauf((v) => standZusammen({ dateien: [], verlauf: v }, { dateien: [], verlauf: x.st.verlauf as Korrektur[] }).verlauf);
        setMeldung({ text: `${d.neu.length} ${d.neu.length === 1 ? "Datei" : "Dateien"} aus dem alten Ordner zurückgeholt. Der alte Ordner bleibt unverändert.` });
      }
      try { localStorage.setItem(ALTER_ORDNER_KEY, x.merk); } catch { /* fragt beim nächsten Start wieder */ }
      setAlterOrdner(null);
    } catch (e) { setMeldung({ text: `Nicht zurückgeholt: ${arbeitFehler(e)}`, art: "fehler" }); }
  }, [alterOrdner, arbeit, markieren]);
  const arbeitAus = useCallback(() => {
    arbeitVergessen(); setArbeit(null); setArbeitFehlt("");
    setMeldung({ text: "Arbeitsordner nicht mehr genutzt. Was dort liegt, bleibt; ab jetzt speichert die App wieder im App-Speicher." });
  }, []);

  const pcOrdnerWieder = useCallback(async () => {
    const h = await ordnerHolen();
    if (!h || !(await erlaubnisPruefen(h as never))) return false;
    await einlesenAus(ausHandle(h as never), false, { direkt: true }); // gemerkter Ordner wieder geöffnet: kein neuer Stapel-Schritt
    return true;
  }, [einlesenAus]);

  // Foto / Scan: der fertige Scan kommt als gewöhnliche Datei in den Unterordner „Scans“ des gewählten Ordners (Klaus 17.11.) und
  // zum Bestand dazu. Geht nur, wo der Ordner schreibbar ist (bisher „Ordner am PC“); sonst false – dann bleibt es bei der Kopie.
  const scanZiel = quelle?.ablegen ? `${quelle.name}/${SCAN_ORDNER}` : !quelle && quelleArt === "ordner" && ordnerName && ordnerWahlMoeglich() ? `${ordnerName}/${SCAN_ORDNER}` : "";
  const scanAblegen = useCallback(async (f: File): Promise<boolean> => {
    let q = quelle?.ablegen ? quelle : null;
    if (!q && !quelle && quelleArt === "ordner") {
      // Nach einem Neustart: den gemerkten Ordner still wieder öffnen (wie beim Ansehen des Originals).
      const h = await ordnerHolen();
      if (h && (await erlaubnisPruefen(h as never))) { const k = ausHandle(h as never); if (k.name === ordnerName) q = k; }
    }
    if (!q?.ablegen) return false;
    let qd: QuellDatei;
    try { qd = await q.ablegen(SCAN_ORDNER, f); } catch { return false; }
    await einlesenAus({ art: "auswahl", name: SCAN_ORDNER, dateien: async () => [qd] }, true, { direkt: true });
    setMeldung({ text: `Scan gespeichert: ${q.name}/${qd.pfad}` });
    return true;
  }, [quelle, quelleArt, ordnerName, einlesenAus]);

  const naechstes = useCallback((bis?: number, o: { ohneHalt?: boolean } = {}) => { zaehlen("sieb.weiter");
    // neuester Stand (dateienRef/stufeRef): der automatische Lauf ruft das über einen gemerkten Zustand auf – mit einer alten Liste
    // fielen sonst Briefe heraus, die seitdem dazukamen (Speicher-Probe: der erste Schub vor einer Pause).
    let s = stufeRef.current, d = dateienRef.current;
    const ziel = bis ?? Math.min(5, s + 1);
    while (s < ziel) {
      stapel.current.push(Object.assign([...d], { stufe: s }));
      s++;
      d = d.map((x) => lehrAnwenden(siebe(x, s, regeln), lehrModellGeraet()));
      if (s >= 4) d = absenderVereinheitlichen(d);
      // Nach jedem Sieb neu: gleicher Beleg wird erst mit Absender und Nummer sichtbar.
      d = aehnlicheFinden(d);
      const offen = d.filter((x) => istUnsicher(x, s)).length;
      if (bis !== undefined && offen && !o.ohneHalt) { dateienRef.current = d; setDateien(d); setStufe(s); setMeldung({ text: `Halt bei Sieb ${s}: ${offen} ${offen === 1 ? "Datei" : "Dateien"} bitte prüfen. Danach geht es weiter.`, art: "halt" }); return; }
      if (bis === undefined) { const gesamt = d.filter((x) => offeneFelder(x).length > 0).length; setMeldung(offen ? { text: `Sieb Nr. ${s} ist durchgelaufen: ${offen} neu zu prüfen${gesamt > offen ? `, zusammen mit den früheren ${gesamt} offen` : ""}. Die neuen stehen unten zuerst.`, art: "halt" } : gesamt ? { text: `Sieb Nr. ${s} ist durchgelaufen: nichts Neues zu prüfen, ${gesamt} von früher noch offen.`, art: "halt" } : { text: `Sieb Nr. ${s} ist durchgelaufen: alles sicher.` }); }
    }
    dateienRef.current = d; stufeRef.current = s; setDateien(d); setStufe(s);
    if (bis !== undefined) { const rest = d.filter((x) => offeneFelder(x).length > 0).length;
      setMeldung(rest ? { text: `Ganz durchgesiebt: ${rest} ${rest === 1 ? "Datei" : "Dateien"} bitte prüfen, der Rest ist sicher.`, art: "halt" } : { text: "Ganz durchgesiebt. Alles sicher oder von dir bestätigt." }); }
  }, [stufe, dateien, regeln]);

  const zurueck = useCallback(() => {
    const vorher = stapel.current.pop();
    if (!vorher) return;
    setDateien(vorher); setStufe((s) => vorher.stufe ?? Math.max(1, s - 1));
    setMeldung({ text: "Ein Sieb zurück. Korrekturen aus diesem Sieb sind zurückgenommen." });
  }, []);

  /** Für jedes geänderte Feld: wer trägt noch einen anderen Wert – gleiche Nummer/Arbeitgeber oder mit angehakt? */
  const angebotMachen = (paare: Array<[Datei, Datei]>, felder: readonly string[]) => {
    const l: VorbildAngebot[] = [], basis = dateienRef.current.filter((x) => !gesperrt(x) && !x.doppeltVon && x.stufe >= 2);
    const best = (x: Datei, g: VorbildFeld) => hakenGilt(x) || (!!x.felder[g]?.wert && (!!x.bestaetigt?.[g] || x.felder[g]!.quelle === "du" || x.felder[g]!.quelle === "ki"));
    for (const [alt, neu] of paare) for (const f of VORBILD_FELDER) {
      const zu = neu.felder[f]?.wert, von = alt.felder[f]?.wert ?? ""; if (!felder.includes(f) || !zu || zu === von) continue;
      const liste: VorbildAngebot["liste"] = gleicheFuerFeld(neu, f, von, basis, best), da = new Set(liste.map((x) => x.pfad));
      for (const x of mitAngehakt(alt, basis, auswahlRef.current)) if (!da.has(x.pfad) && x.felder[f]?.wert !== zu) liste.push({ pfad: x.pfad, alt: x.felder[f]?.wert || "", grund: "mit angehakt", ...(x.felder[f]?.quelle === "du" && /^von dir (?:korrigiert|geändert)/.test(x.felder[f]?.grund || "") ? { aus: true } : {}) });
      if (liste.length) l.push({ pfad: neu.pfad, feld: f, wert: zu, liste });
    }
    setVorbildAngebote(l);
  };
  const aendern = useCallback((pfad: string, feld: FeldName, zu: string) => {
    if (feld === "betrifft") zu = schreibweiseEingeben(zu); // 0.4.62: „Mara Testfeld / Mara Testfeldt“
    const d = dateien.find((x) => x.pfad === pfad);
    if (!d) return;
    const von = d.felder[feld]?.wert ?? "";
    const k: Korrektur = { zeit: new Date().toISOString(), pfad, feld, von, zu, bestaetigt: von === zu || undefined };
    const neu = feld === "schriftstueck" ? kontoErgaenzen(korrigiereDatei(d, feld, zu)) : korrigiereDatei(d, feld, zu);
    const neueRegeln = lernen(regeln, neu, k);
    feldZaehlen(feld, von !== zu); if (neueRegeln.length > regeln.length) zaehlen("regel.gelernt"); if (istFertig(neu) && !istFertig(d)) zaehlen("dateien.sortiert");
    setRegeln(neueRegeln);
    setVerlauf((v) => [...v, k]);
    setDateien((alle) => regelnAufAlle(alle.map((x) => x.pfad === pfad ? neu : x), neueRegeln));
    // 0.4.57 (HS5/Klaus 23.12.): die Korrektur wandert mit – was offen ist, folgt von selbst (Vorbild), bei schon Bestätigtem fragt die Karte
    if (von !== zu) angebotMachen([[d, neu]], [feld]);
    setUebergabeFehler((f) => { if (!(pfad in f)) return f; const n = { ...f }; delete n[pfad]; return n; }); // geändert/bestätigt: der alte Grund der Akte gilt nicht mehr
  }, [dateien, regeln]);

  // Alles auf einmal übernehmen (Klaus 18.11.: „Was ist, wenn man keine Zeit hat zum Prüfen?“): für jede gewählte Datei wird in jedem
  // offenen Feld der Vorschlag bestätigt – wie „Stimmt“ an der einzelnen Zeile (Verlauf, Lernen). Felder ohne Vorschlag bleiben offen.
  /** 2.28.124 (HS5/FA: Klaus' Titel trugen den Übergabetag): das Ersatz-Datum der Siebe (Änderungsdatum der Datei, „kein Datum im Text“) wird nie
   *  bestätigt – vor jedem Bestätigen fällt es weg, das Feld bleibt leer („keine Angabe“), Index und Titel bleiben ohne Datum. */
  const ohneErsatzDatum = (d: Datei): Datei => { if (!d.felder.datum || briefDatum(d)) return d; const { datum: _weg, ...rest } = d.felder; void _weg; return { ...d, felder: rest }; };
  const alleUebernehmen = useCallback((pfade: string[]) => { zaehlen("pruef.alle-uebernehmen");
    const wahl = new Set(pfade), zeit = new Date().toISOString();
    const neuV: Korrektur[] = [];
    let r = regeln, ohne = 0, stueck = 0;
    const alle = dateien.map((d) => {
      if (!wahl.has(d.pfad)) return d;
      const d0 = ohneErsatzDatum(d); let n = d0, etwas = d0 !== d;
      for (const feld of offeneFelder(d0) as FeldName[]) {
        const wert = d0.felder[feld]?.wert;
        if (!wert) { ohne++; continue; }
        const k: Korrektur = { zeit, pfad: d.pfad, feld, von: wert, zu: wert, bestaetigt: true };
        n = korrigiereDatei(n, feld, wert); r = lernen(r, n, k); neuV.push(k); etwas = true; feldZaehlen(feld, false);
      }
      if (etwas) stueck++; if (etwas && istFertig(n) && !istFertig(d)) zaehlen("dateien.sortiert");
      return n;
    });
    if (!neuV.length) { setMeldung({ text: "Nichts zu übernehmen: es gibt keinen Vorschlag.", art: "halt" }); return; }
    setRegeln(r); setVerlauf((v) => [...v, ...neuV]); setDateien(regelnAufAlle(alle, r));
    setMeldung({ text: `Vorschlag übernommen bei ${stueck === 1 ? "1 Datei" : `${stueck} Dateien`}${ohne ? ` · ${ohne} ohne Vorschlag ${ohne === 1 ? "bleibt" : "bleiben"} offen` : ""}. Zurücknehmen geht unter „Verlauf“.` });
  }, [dateien, regeln]);

  // Sortierplan einer großen KI übernehmen (Klaus 28.11.2026): erst nach Bestätigung, je Datei wie „Stimmt“ bzw. Stift – mit Verlauf und
  // Lernen. Originale bleiben unberührt. Klaus 29.11.: wer der KI das Sortieren übergibt, will danach „fertig“ sehen, nicht „bitte prüfen“ –
  // darum laufen vorher alle Siebe durch, und was die KI nicht genannt hat, gilt mit dem Vorschlag des Kerns als bestätigt.
  const vonKi = (n: Datei, feld: FeldName, grund: string): Datei => ({ ...n, felder: { ...n.felder, [feld]: { ...n.felder[feld]!, quelle: "ki", grund } } });
  /** Haken „bestätigt“ setzen/abnehmen (Klaus 15.12.: ein Kasten oben, darunter nur Kästen) – ändert keine Felder, nur den Haken. */
  const hakenSetzen = useCallback((pfade: string[], an: boolean) => {
    const wahl = new Set(pfade); if (!wahl.size) return;
    // 0.4.44: nur fertig gesiebte Briefe lassen sich bestätigen; der Haken merkt den Stand der Felder (ändert sich ein Feld, verfällt er)
    setDateien((alt) => { const n = alt.map((d) => !wahl.has(d.pfad) ? d : an ? (gesiebt(d) ? (() => { const e = ohneErsatzDatum(d); return { ...e, haken: true, hakenFp: hakenFp(e) }; })() : d) : { ...d, haken: false, hakenFp: undefined }); dateienRef.current = n; return n; });
    if (an) setUebergabeFehler((f) => { const n = { ...f }; for (const x of pfade) delete n[x]; return n; });
    zaehlen(an ? "pruef.haken-an" : "pruef.haken-aus");
  }, []);
  /** „Alle bestätigen (n)“ (2.28.121, HS2 B7): bei jeder gewählten Datei jedes Feld, das die Familienakte noch als unbestätigt sähe, mit
   *  seinem jetzigen Wert bestätigen (Quelle „du“, „von dir bestätigt“). Felder ohne Wert bleiben offen und werden gezählt. */
  const alleBestaetigen = useCallback((pfade: string[]) => { zaehlen("pruef.alle-bestaetigen");
    const wahl = new Set(pfade), zeit = new Date().toISOString(), neuV: Korrektur[] = [];
    let r = regeln, stueck = 0, ohne = 0;
    const alle = dateien.map((d) => {
      if (!wahl.has(d.pfad)) return d;
      const d0 = ohneErsatzDatum(d); let n = d0, etwas = d0 !== d;
      for (const feld of zuBestaetigen(d0)) {
        const wert = (d0.felder as Record<string, { wert?: string } | undefined>)[feld]?.wert;
        if (!wert) { ohne++; continue; }
        const k: Korrektur = { zeit, pfad: d.pfad, feld: feld as FeldName, von: wert, zu: wert, bestaetigt: true };
        n = korrigiereDatei(n, feld as FeldName, wert); r = lernen(r, n, k); neuV.push(k); etwas = true;
      }
      if (etwas) { stueck++; if (istFertig(n) && !istFertig(d)) zaehlen("dateien.sortiert"); }
      return n;
    });
    if (!neuV.length) { setMeldung({ text: ohne ? `Nichts zu bestätigen: ${ohne} ${ohne === 1 ? "Feld hat" : "Felder haben"} noch keinen Wert – Stift.` : "Schon alles bestätigt.", art: "halt" }); return 0; }
    setRegeln(r); setVerlauf((v) => [...v, ...neuV]); setDateien(regelnAufAlle(alle, r));
    setUebergabeFehler((f) => { const n = { ...f }; for (const x of pfade) delete n[x]; return n; });
    setMeldung({ text: `Bestätigt bei ${stueck === 1 ? "1 Datei" : `${stueck} Dateien`}${ohne ? ` · ${ohne} ${ohne === 1 ? "Feld ohne Wert bleibt" : "Felder ohne Wert bleiben"} offen` : ""}. Zurücknehmen geht unter „Verlauf“.` });
    return stueck;
  }, [dateien, regeln]);

  const planUebernehmen = useCallback((liste: Array<{ pfad: string; kategorie: string; frist?: string; schriftstueck?: string; absender?: string; betrifft?: string; vorgang?: string; betraege?: Array<{ rolle: string; betrag: string }>; /** 0.4.58: von dir Gesetztes – bleibt bzw. ausdrücklich angehakt */ behalten?: string[]; erlaubt?: string[] }>) => { zaehlen("ki.plan-uebernommen"); zaehlen("ki.uebernommen", liste.length);
    const nach = new Map(liste.map((x) => [x.pfad, x])), zeit = new Date().toISOString();
    const neuV: Korrektur[] = [];
    // 0.4.45 (Klaus' Frage 17.12.): vom neuesten Stand ausgehen – liefert der automatische Lauf gerade einen Brief, ginge sonst eine der beiden Änderungen verloren
    let r = regeln, stueck = 0, basis = dateienRef.current;
    if (stufe < 5) {
      stapel.current.push(Object.assign([...basis], { stufe }));
      for (let s2 = Math.max(2, stufe + 1); s2 <= 5; s2++) {
        basis = basis.map((x) => lehrAnwenden(siebe(x, s2, regeln), lehrModellGeraet()));
        if (s2 >= 4) basis = absenderVereinheitlichen(basis);
      }
      basis = aehnlicheFinden(basis);
    }
    const belegt = new Set(basis.filter((d) => !nach.has(d.pfad)).map((d) => d.name.toLocaleLowerCase("de"))); // 0.4.59: zwei Dokumente heißen nie gleich
    const alle = basis.map((d) => {
      const x = nach.get(d.pfad);
      if (!x) return d;
      // 2.28.125 (HS5/Klaus 18.12.): „Alles übernehmen“ überschreibt alles außer von Hand Geändertem (Stift, Trennlinie) – auch „Stimmt“, Felder unter einem
      // Haken und Werte eines früheren KI-Plans (HS5: einheitlich wie beim Neu-Einordnen); ein gültiger Haken bleibt gültig für die neuen Werte. (Vorher: Bestätigtes blieb, Haken-Briefe gar nicht.)
      const hatteHaken = hakenGilt(d);
      let n = ohneErsatzDatum(d);
      // 2.28.130 (HS5/Klaus 19.12.): ein Wert aus einem bestätigten Vorbild (gleiche Kennung) wird nie still überschrieben – sagt die KI etwas anderes,
      // bleibt der Wert des Vorbilds und das Feld steht auf „bitte prüfen“ (Grund nennt beide)
      const widerspruch: Array<[FeldName, string, string]> = [];
      const gleich = (a: string, b: string) => a.toLocaleLowerCase("de").replace(/\s+/g, " ").trim() === b.toLocaleLowerCase("de").replace(/\s+/g, " ").trim();
      const nur = (f: FeldName, w?: string) => {
        if (x.behalten?.includes(f)) return undefined;
        if (vonHandGeaendert(d.felder[f]) && !x.erlaubt?.includes(f)) return undefined; // HS5 18.12.: nur von Hand Geändertes (Stift, Trennlinie) bleibt
        const alt = d.felder[f];
        if (w && alt?.wert && (alt.grund || "").startsWith(VORBILD_GRUND) && !gleich(w, alt.wert) && gleicherName(f, w, alt.wert)) return undefined; // 0.4.57: „Probhandel“ ist „Probhandel KG“, „Herr Probemann“ ist „Erik Probemann“ – kein Widerspruch, der bestätigte Wert bleibt
        if (w && alt?.wert && (alt.grund || "").startsWith(VORBILD_GRUND) && !gleich(w, alt.wert)) { widerspruch.push([f, alt.wert, w]); return undefined; }
        return w;
      };
      // 2.28.131 (Gerätefund Kontoauszüge): beim Kontoauszug ist der Absender die Bank – nennt die KI den Kontoinhaber, gilt die Bank aus dem Text (sonst bleibt der bisherige Wert)
      const kiAbsender = (w?: string) => { const k = absenderFuerKontoauszug(w, d.volltext || d.kopfText || "", x.schriftstueck || d.felder.schriftstueck?.wert); return k === undefined ? w : k ? k.wert : undefined; };
      const felder: Array<[FeldName, string | undefined]> = [["kategorie", nur("kategorie", x.kategorie)], ["frist", nieFrist(x.schriftstueck || d.felder.schriftstueck?.wert, d.volltext || d.kopfText || "") ? undefined : nur("frist", x.frist)], ["schriftstueck", nur("schriftstueck", x.schriftstueck)], ["absender", kiAbsender(nur("absender", x.absender))], ["betrifft", nur("betrifft", x.betrifft)]];
      for (const [feld, wert] of felder) {
        if (!wert) continue;
        const von = n.felder[feld]?.wert ?? "";
        const k: Korrektur = { zeit, pfad: d.pfad, feld, von, zu: wert, bestaetigt: von === wert || undefined };
        n = vonKi(korrigiereDatei(n, feld, wert), feld, von === wert ? "von der KI bestätigt" : `von der KI eingeordnet (vorher „${von || "–"}“)`); r = lernen(r, n, k); neuV.push(k);
      }
      for (const feld of offeneFelder(n) as FeldName[]) {
        const wert = n.felder[feld]?.wert;
        if (!wert) continue;
        const k: Korrektur = { zeit, pfad: d.pfad, feld, von: wert, zu: wert, bestaetigt: true };
        n = vonKi(korrigiereDatei(n, feld, wert), feld, "Vorschlag des Kerns, mit dem Plan der KI übernommen"); r = lernen(r, n, k); neuV.push(k);
      }
      // Klaus 14.12. (Testpunkt 5c: nach „Alles übernehmen“ hielt das Sieb noch einmal an, „Halt bei Sieb 4“): Felder ohne Wert – weder
      // die KI noch der Kern kennen einen – gelten als „keine Angabe“ und fragen nicht noch einmal. Nur ein Widerspruch (gelernte Regel)
      // öffnet ein Feld wieder, dann mit Grund.
      const leer = offeneFelder(n) as FeldName[];
      if (leer.length) n = { ...n, bestaetigt: { ...(n.bestaetigt || {}), ...Object.fromEntries(leer.map((f) => [f, true])) } };
      // 2.28.121 (HS2 B8): „Alles übernehmen“ mit Haken ist deine Bestätigung – auch Datum, Frist, Betrag, die der Kern unsicher fand,
      // gehen als bestätigt hinaus (sonst nähme die Familienakte die Datei nicht an). Name „<Vorgang> · <Absender kurz> · <Datum>“.
      for (const feld of zuBestaetigen(n)) {
        const wert = (n.felder as Record<string, { wert?: string } | undefined>)[feld]?.wert; if (!wert) continue;
        const k: Korrektur = { zeit, pfad: d.pfad, feld: feld as FeldName, von: wert, zu: wert, bestaetigt: true };
        n = vonKi(korrigiereDatei(n, feld as FeldName, wert), feld as FeldName, "mit dem Plan der KI von dir übernommen"); r = lernen(r, n, k); neuV.push(k);
      }
      for (const [f, vorbild, ki] of widerspruch) {
        const best = { ...(n.bestaetigt || {}) }; delete best[f];
        n = { ...n, bestaetigt: best, felder: { ...n.felder, [f]: { wert: vorbild, sicher: false, quelle: "gelernt", grund: `${VORBILD_GRUND}: „${vorbild}“ – die KI sagt „${ki}“, bitte prüfen` } } };
      }
      if (hatteHaken && !widerspruch.length) n = { ...n, haken: true, hakenFp: hakenFp(n) };
      // 2.28.125: Beträge mit Rolle aus dem Plan (Quelle „ki“) ersetzen die gelesenen derselben Rolle; von dir geänderte bleiben
      // 0.4.64: steht der Betrag der KI nicht im Text, ist er nicht sicher (lib/betraege.ts); das Feld `betrag` zieht mit dem Hauptbetrag mit
      if (x.betraege?.length) { const betraege = betraegeMitKi(n.volltext || n.kopfText || "", n.betraege, x.betraege), hr = hauptRolle(n.felder.schriftstueck?.wert, betraege, !!n.gehalt), hb = betraege.find((b) => b.rolle === hr), f = n.felder.betrag;
        n = { ...n, betraege, ...(hb && hb.quelle !== "du" && f?.quelle !== "du" && (centAus(f?.wert) !== hb.cent || !hb.sicher) ? { felder: { ...n.felder, betrag: { wert: centText(hb.cent), sicher: hb.sicher, grund: `${hb.sicher ? "" : "bitte prüfen: "}${rolleAnzeige(hb.rolle)}: ${hb.grund || ""}`, quelle: hb.quelle } } } : {}) }; }
      // 0.4.59: der Name entsteht aus den Feldern, nie aus dem Vorgang der KI; ein Name von Hand bleibt
      if (x.schriftstueck) n = kontoErgaenzen(n);
      const nv = n.titelVonHand ? "" : namensVorschlag(n);
      if (nv) n = { ...n, name: eindeutigerName(nv, namensEndung(n.name), belegt) };
      // 0.4.44 (FA 122): Vorgang aus dem KI-Plan geht als Index-Feld `vorgang` an die Akte (≤ 120 Zeichen)
      const vg = (x.vorgang || "").replace(/\s+/g, " ").trim().slice(0, 120); if (vg) n = { ...n, vorgang: vg, vorgangVon: "ki" };
      stueck++;
      return n;
    });
    if (!neuV.length) { setMeldung({ text: "Nichts übernommen.", art: "halt" }); return 0; }
    const fertig = regelnAufAlle(alle, r);
    const offenL = fertig.filter((d) => !gesperrt(d) && !d.doppeltVon && offenFuerKi(d)), offen = offenL.length;
    const gesund = offenL.filter(istGesundheit).length; // HS4 17.12.: zurückgehaltene Gesundheitsunterlagen beim Namen nennen
    // 0.4.57: „Mit KI einordnen“ an EINER Datei – dieselbe Rückfrage wie nach dem Stift
    if (liste.length === 1) { const alt = dateienRef.current.find((x) => x.pfad === liste[0].pfad), n1 = fertig.find((x) => x.pfad === liste[0].pfad); if (alt && n1) angebotMachen([[alt, n1]], VORBILD_FELDER); }
    setRegeln(r); setVerlauf((v) => [...v, ...neuV]); dateienRef.current = fertig; stufeRef.current = 5; setDateien(fertig); setStufe(5);
    const gText = gesund ? `${gesund} ${gesund === 1 ? "Gesundheitsunterlage" : "Gesundheitsunterlagen"} nicht gesendet` : "";
    setMeldung(offen ? { text: `Sortierplan übernommen bei ${stueck === 1 ? "1 Datei" : `${stueck} Dateien`}. ${gesund === offen ? `${gText} (gehen ab Werk nicht an die KI) – bitte selbst einordnen.` : `Noch ${offen} offen${gesund ? `, davon ${gText}` : ""} – weiter mit dem nächsten Auftrag unten bei „Mit großer KI sortieren“ (oder sie waren nicht dabei).`}`, art: "halt" }
      : { text: `Sortierplan übernommen bei ${stueck === 1 ? "1 Datei" : `${stueck} Dateien`}. Alles fertig sortiert. Zurücknehmen geht unter „Verlauf“.` });
    return stueck;
  }, [dateien, regeln, stufe]);

  // Rückgängig: ein Schritt oder mehrere gewählte. Die Datei steht danach wieder bei „bitte prüfen“; von den gelernten Regeln wird nur
  // die Stimme dieses Schritts zurückgenommen (src/verlauf.ts) – was aus anderen, auch aus gelöschten Einträgen gelernt wurde, bleibt.
  const rueckgaengig = useCallback((welche: number | number[]) => { zaehlen("verlauf.rueckgaengig"); zaehlen("rueckgaengig");
    const idx = new Set(typeof welche === "number" ? [welche] : welche);
    const weg = verlauf.filter((_, j) => idx.has(j));
    if (!weg.length) return;
    let r = regeln;
    for (const k of weg) { const d = dateien.find((y) => y.pfad === k.pfad); if (d) r = verlernen(r, d, k); }
    // Mehrere Schritte am selben Feld: der Wert vor dem ältesten gilt.
    const zurueckAuf = new Map<string, Korrektur>();
    for (const k of weg) { const s = `${k.pfad}\u0000${k.feld}`; if (!zurueckAuf.has(s)) zurueckAuf.set(s, k); }
    const neu = dateien.map((d) => {
      const hier = [...zurueckAuf.values()].filter((k) => k.pfad === d.pfad);
      if (!hier.length) return d;
      const n: Datei = { ...d, felder: { ...d.felder }, bestaetigt: { ...d.bestaetigt } };
      for (const k of hier) { delete n.bestaetigt![k.feld]; n.felder[k.feld] = { wert: k.von, sicher: false, grund: "zurückgenommen – bitte prüfen", quelle: "regel" }; }
      return n;
    });
    setVerlauf(verlauf.filter((_, j) => !idx.has(j))); setRegeln(r); setDateien(regelnAufAlle(neu, r));
    setMeldung({ text: `${weg.length === 1 ? "1 Schritt" : `${weg.length} Schritte`} rückgängig gemacht. Unter „Sortieren“ ${weg.length === 1 ? "steht die Datei" : "stehen die Dateien"} wieder bei „bitte prüfen“.` });
  }, [verlauf, regeln, dateien]);

  // Aus dem Verlauf löschen (Klaus 18.11.): nur der Eintrag verschwindet. Die Sortierung der Dateien und alles Gelernte bleiben.
  const verlaufLoeschen = useCallback((welche: number[]) => {
    const idx = new Set(welche), n = verlauf.filter((_, j) => idx.has(j)).length;
    if (!n) return;
    setVerlauf(verlauf.filter((_, j) => !idx.has(j)));
    setMeldung({ text: `${n === 1 ? "1 Eintrag" : `${n} Einträge`} aus dem Verlauf gelöscht. Die Dateien bleiben sortiert, das Gelernte bleibt.` });
  }, [verlauf]);

  const nummern = useCallback(() => {
    const r = archivnummernVergeben(dateien, new Date().getFullYear(), nummernMerken(dateien));
    nummernMerken(r.dateien);
    setDateien(r.dateien);
    setMeldung({ text: r.neu ? `${r.neu} Archivnummern vergeben.` : "Keine neue Datei bereit." });
  }, [dateien]);

  /** `sauber`: Prüfsumme und Größe der bereinigten Kopien (src/weitergeben.ts) samt Prüfsumme des gespeicherten Briefs – nur für die Übergabe. */
  const indexText = useCallback((mitText: boolean, sauber?: Map<string, Pick<Datei, "sha256" | "groesse" | "bereinigtVon">>, nur?: Set<string>) => JSON.stringify(organizerIndex((nur ? dateien.filter((d) => nur.has(d.pfad)) : dateien).map((d) => ({ ...mitHaken(d), ...sauber?.get(d.pfad) })), regeln, verlauf, heute(), `Datei-Organizer ${FASSUNG}`, mitText), null, 1), [dateien, regeln, verlauf]);
  // HS4/Klaus 17.12.: vor jedem Ersetzen bzw. „Neu beginnen“ den Stand sichern – im Gerätespeicher (immer) und als organizer-index.json im Ordner
  // (wenn er schreibbar ist). Öffnest du den Ordner wieder, erkennt das Einlesen Bestätigtes daran (Index im Ordner, sonst diese Sicherung).
  const standSichern = useCallback(async (grund: string) => {
    const liste = dateienRef.current; if (!liste.length) return;
    const text = JSON.stringify(organizerIndex(liste.map(mitHaken), regeln, verlauf, heute(), `Datei-Organizer ${FASSUNG}`, false), null, 1);
    await wertMerken(SICHERUNG_KEY + ordnerRef.current, { ordner: ordnerRef.current, text, grund, zeit: new Date().toISOString() });
    try { if (quelle?.schreiben && quelle.name === ordnerRef.current) await quelle.schreiben(INDEX_DATEI, text); } catch { /* Ordner nicht schreibbar: die Sicherung im Gerätespeicher reicht */ }
  }, [regeln, verlauf, quelle]);
  const standSichernRef = useRef(standSichern); standSichernRef.current = standSichern;
  // `dazu`: ein Satz, der nach dem Speichern angehängt wird (Knopf „An die Familienakte übergeben“, 0.4.19).
  const indexSichern = useCallback(async (mitText: boolean, dazu = "") => { zaehlen("uebergabe.index");
    const text = indexText(mitText), d = dazu ? " " + dazu : "";
    try {
      if (quelle?.schreiben) { await quelle.schreiben(INDEX_DATEI, text); setMeldung({ text: `${INDEX_DATEI} liegt jetzt im Ordner „${quelle.name}“.${d}` }); }
      else {
        // In der App gibt es kein Herunterladen (WebView): „Speichern unter …“ des Systems.
        const gespeichert = await nativSpeichern(INDEX_DATEI, text);
        if (gespeichert === null) { herunterladen(INDEX_DATEI, text); setMeldung({ text: `${INDEX_DATEI} heruntergeladen. Lege sie in den Ordner neben die Dateien.${d}` }); }
        else setMeldung({ text: gespeichert ? `${INDEX_DATEI} gespeichert. Lege sie in den Ordner neben die Dateien.${d}` : "Nicht gespeichert." });
      }
    } catch (e) { setMeldung({ text: `Speichern nicht möglich: ${(e as Error).message}`, art: "fehler" }); }
  }, [indexText, quelle]);

  /** Warum `original` null gab (2.28.124: nie still – die Karte zeigt den Grund). */
  const originalGrund = useRef(new Map<string, string>());
  const warumNicht = useCallback((pfad: string) => originalGrund.current.get(pfad) || "Original nicht erreichbar. Ordner neu wählen.", []);
  const original = useCallback(async (pfad: string, lauf?: UebergabeLauf): Promise<Blob | null> => {
    const einmal = (k: string, f: () => Promise<Quelle | null>) => { const m = lauf?.quellen; if (!m) return f(); if (!m.has(k)) m.set(k, f()); return m.get(k)!; };
    const ordnerWort = (n: string) => `wartet auf den Ordner „${n}“`;
    originalGrund.current.delete(pfad);
    // Anhang einer Mail: aus der Mail neu lesen
    const haupt = pfad.split(" › ")[0];
    let q = originale.current.get(haupt) as QuellDatei | undefined;
    // Kopie im Gerätespeicher (0.4.42): einzeln geholte Dateien und Teile aus der Stapeltrennung überstehen das Neuladen.
    if (!q) { const k = await kopieHolen(haupt); if (k) { const bytes = new Uint8Array(await k.arrayBuffer()); q = { pfad: haupt, name: haupt.split("/").pop() || haupt, geaendert: 0, groesse: bytes.length, lesen: async () => bytes, gemerkt: true }; } }
    // Nach einem Neustart (Klaus 16.11.: das Original soll sich ansehen lassen): den gemerkten Ordner ohne Auswahl-Fenster wieder öffnen.
    const oeffne = async (schnell = false): Promise<Quelle | null> => {
      if (schnell && quelle?.arbeit && quelle.name === ordnerName) return quelle; // nur für den Arbeitsordner: dateien() ist hier evtl. nur ein Ausschnitt
      try {
        if (quelleArt === "test") return testOrdner();
        if (quelleArt === "ordner") { const h = await ordnerHolen(ordnerName); if (h && (await erlaubnisPruefen(h as never))) { const k = ausHandle(h as never); if (k.name === ordnerName) return k; } }
        if (quelleArt === "nativ") { const id = (await nativGemerkt()).find((g) => g.da && g.name === ordnerName)?.id; if (id) return await nativWieder(id); }
      } catch { /* bleibt unerreichbar */ }
      return null;
    };
    // Brief im Arbeitsordner neben der Quelle (2.28.121): über die wieder geöffnete Quelle lesen. 2.28.124 (HS5/Klaus 17.12.): die Quelle steht im
    // Eintrag selbst (Art, Name, merkId) – nicht über `ordnerName`, der nach „Einzelne Dateien“ „Ausgewählte Dateien“ hieß und den Arbeitsordner nie fand.
    const ae = arbeitEintrag(haupt);
    if (!q && ae) {
      lauf?.melde(ordnerWort(`${ae.quelle}/${ARBEIT_ORDNER}`));
      const w = quelle?.arbeit && quelle.name === ae.quelle ? quelle : await einmal(`${ae.art}|${ae.quelle}|${ae.merkId || ""}`, () => arbeitOeffnenRef.current(ae).catch(() => null));
      const b = w ? await arbeitLesen(w, haupt) : null;
      if (b) q = { pfad: haupt, name: haupt.split("/").pop() || haupt, geaendert: 0, groesse: b.length, lesen: async () => b, gemerkt: true };
      else originalGrund.current.set(pfad, w ? `„${ae.name}“ fehlt im Arbeitsordner „${ae.quelle}/${ARBEIT_ORDNER}“.` : `Ordner „${ae.quelle}“ ist gerade nicht erreichbar – der Brief liegt dort in „${ARBEIT_ORDNER}“. Ordner „${ae.quelle}“ neu wählen.`);
    }
    // 0.4.50: die Datei weiß, aus welchem Ordner sie kam (mehrere Ordner in einer Liste) – den öffnen, nicht den zuletzt gewählten.
    const eintrag = dateienRef.current.find((d) => d.pfad === haupt), herk = eintrag?.quelle || dateienRef.current.find((d) => d.pfad === pfad)?.quelle;
    if (!q && herk) {
      lauf?.melde(ordnerWort(herk.name));
      const k = `${herk.art}|${herk.name}|${herk.merkId || ""}`, w = await einmal(k, () => quelleWieder({ quelleArt: herk.art as Lauf["quelleArt"], quelleName: herk.name, merkId: herk.merkId }).catch(() => null));
      const auflisten = async () => new Map((w ? await w.dateien().catch(() => []) : []).map((x) => [x.pfad, x] as const));
      if (lauf && !lauf.listen.has(k)) lauf.listen.set(k, auflisten());
      q = (await (lauf?.listen.get(k) ?? auflisten())).get(herk.pfad);
      if (q) originale.current.set(haupt, q);
      else originalGrund.current.set(pfad, w ? `„${herk.pfad}“ liegt nicht mehr im Ordner „${herk.name}“.` : `Ordner „${herk.name}“ ist gerade nicht erreichbar. Ordner neu wählen.`);
    }
    if (!q && !herk && !ae) {
      lauf?.melde(ordnerWort(ordnerName));
      const suchen = async () => { try { const wieder = await oeffne(); if (wieder) for (const qd of await wieder.dateien()) if (!originale.current.has(qd.pfad)) originale.current.set(qd.pfad, qd); } catch { /* bleibt unerreichbar */ } };
      await (lauf ? (lauf.gesucht ??= suchen()) : suchen());
      q = originale.current.get(haupt) as QuellDatei | undefined;
    }
    if (!q) { if (!originalGrund.current.has(pfad)) originalGrund.current.set(pfad, `Original nicht erreichbar – „${ordnerName || "der Ordner"}“ ist gerade nicht geöffnet. Ordner neu wählen.`); return null; }
    originalGrund.current.delete(pfad);
    const bytes = await q.lesen();
    // 0.4.50: nie ein anderes Dokument als das eingelesene – wurde die Datei im Ordner inzwischen geändert, steht sie als neue Fassung in der Liste.
    if (eintrag?.sha256 && !q.gemerkt && (await sha256Hex(bytes)) !== eintrag.sha256) {
      originale.current.delete(haupt);
      originalGrund.current.set(pfad, `„${eintrag.name}“ wurde ${herk ? `im Ordner „${herk.name}“ ` : ""}inzwischen geändert – den alten Inhalt gibt es dort nicht mehr. Text und Angaben bleiben hier; lies den Ordner neu ein, dann kommt die neue Fassung dazu.`);
      return null;
    }
    if (haupt === pfad) return new Blob([bytes as BlobPart]);
    const teile = await einlesenTeile(bytes, haupt);
    const a = teile.find((t) => t.pfad === pfad);
    return a ? new Blob([a.daten as BlobPart]) : null;
  }, [quelleArt, ordnerName, quelle]);
  /** 0.4.52 Dokumentansicht: bearbeitetes PDF ablegen. Das Original (`von`) bleibt unberührt; ohne `ziel` entsteht „Name – bearbeitet.pdf“ daneben
   *  in der Liste (verknüpft über `fassungVon`, Angaben übernommen, noch nicht bestätigt), sonst wird diese Fassung ersetzt. Gibt ihren Pfad zurück. */
  const fassungAblegen = useCallback(async (von: string, ziel: string | null, bytes: Uint8Array, text?: string): Promise<string> => {
    if (arbeitFehltRef.current) throw new Error("Der Arbeitsordner mit deiner Liste ist gerade nicht erreichbar.");
    const vorlage = dateienRef.current.find((d) => d.pfad === (ziel || von));
    if (!vorlage) throw new Error("Das Dokument steht nicht mehr in der Liste.");
    let pfad = ziel || "";
    if (!pfad) {
      const h = hauptPfad(von), ordner = h.includes("/") ? h.slice(0, h.lastIndexOf("/") + 1) : "";
      const belegt = new Set([...dateienRef.current.map((d) => hauptPfad(d.pfad)), ...(await kopienPfade())].map((p) => p.toLocaleLowerCase("de")));
      pfad = freierPfad(`${ordner}${vorlage.name.replace(/\.pdf$/i, "").replace(/\//g, "-")} – bearbeitet.pdf`, belegt);
    }
    // erst die Datei sicher ablegen, dann der Eintrag
    if ((await kopienMerken([{ pfad, bytes }])).zuGross.length) throw new Error(`Kein Platz mehr in der App (Grenze ${mb(GRENZE_BYTES)}). Unter „Ordner“ Speicher freigeben.`);
    originale.current.delete(pfad);
    const neu: Partial<Datei> = { groesse: bytes.length, sha256: await sha256Hex(bytes), ...(text?.trim() ? { volltext: text.slice(0, TEXT_IM_SPEICHER), kopfText: text.slice(0, 1500) } : {}) };
    const l = dateienRef.current, i = l.findIndex((d) => d.pfad === (ziel || von)); if (i < 0) throw new Error("Das Dokument steht nicht mehr in der Liste.");
    // Herkunft bleibt weg: daran erkennt die Akte denselben Brief und würde ihr Original durch die Fassung ersetzen
    const { herkunft: _h, quelle: _q, haken: _k, hakenFp: _f, doppeltVon: _d, aehnlich: _a, inAkte: _i, ...rest } = l[i]; void _h; void _q; void _k; void _f; void _d; void _a; void _i;
    const eintrag: Datei = ziel ? { ...l[i], ...neu } : { ...rest, ...neu, pfad, name: pfad.split("/").pop()!, fassungVon: von, ...(l[i].sha256 ? { fassungVonSha: l[i].sha256 } : {}), haken: false };
    const liste = markieren(ziel ? l.map((d, j) => (j === i ? eintrag : d)) : [...l.slice(0, i + 1), eintrag, ...l.slice(i + 1)]);
    dateienRef.current = liste; setDateien(liste); setKopienTakt((n) => n + 1);
    return pfad;
  }, [markieren]);
  /** Text neu erkennen (Klaus 14.12., „Mit KI bearbeiten“: Dateien ohne lesbaren Text erst lesen). Gibt zurück, bei wie vielen danach Text da ist. */
  const textNeuErkennen = useCallback(async (pfade: string[], fortschritt: (n: number) => void): Promise<{ mitText: number }> => {
    const neu: QuellDatei[] = [];
    for (const [i, p] of pfade.entries()) {
      const d = dateienRef.current.find((x) => x.pfad === p); const b = d ? await original(p).catch(() => null) : null;
      if (d && b) { const bytes = new Uint8Array(await b.arrayBuffer()); neu.push({ pfad: p, name: d.name, geaendert: d.geaendert, groesse: bytes.length, lesen: async () => bytes, gemerkt: true }); }
      fortschritt(i + 1);
    }
    if (neu.length) await einlesenAus({ art: "auswahl", name: ordnerName || "Ausgewählte Dateien", dateien: async () => neu }, true, { direkt: true });
    await new Promise((ok) => setTimeout(ok, 120));
    return { mitText: pfade.filter((p) => ((dateienRef.current.find((x) => x.pfad === p)?.volltext || dateienRef.current.find((x) => x.pfad === p)?.kopfText || "").trim().length > 20)).length };
  }, [original, einlesenAus, ordnerName]);

  // 0.4.45 Punkt 7 Teil 2 (HS4/Klaus 17.12.): erkannten Text verbessern – genau neu lesen bzw. von Hand berichtigen (src/text-neu.ts);
  // danach neu gesiebt, was du bestätigt hast, bleibt; der Haken verfällt von selbst, sobald sich ein Feld ändert (hakenGilt).
  const textSetzen = useCallback((pfad: string, text: string) => {
    const alle = dateienRef.current.map((d) => (d.pfad === pfad ? mitNeuemText(d, text, stufeRef.current, regeln, lehrModellGeraet()) : d));
    dateienRef.current = alle; setDateien(alle);
  }, [regeln]);
  const textBerichtigen = useCallback((pfad: string, text: string): number => {
    const d = dateienRef.current.find((x) => x.pfad === pfad); if (!d) return 0;
    const n = lernpaareAusBerichtigung(d.volltext || "", text); textSetzen(pfad, text); zaehlen("text.berichtigt"); return n;
  }, [textSetzen]);
  const nochmalGenau = useCallback(async (pfad: string, fortschritt?: (seite: number, n: number) => void) => {
    const d = dateienRef.current.find((x) => x.pfad === pfad); const b = d ? await original(pfad).catch(() => null) : null;
    if (!d || !b) return null;
    const r = rahmen();
    const e = await genauLesen(new globalThis.File([b], d.name, { type: "application/pdf" }), stapelDiensteDo, r?.lesart || { lesen: leserWahl, waehlen: leserWaehlen }, fortschritt);
    if (e.text.trim()) textSetzen(pfad, e.text);
    pruefGruendeSetzen(pfad, gruendeNeu(pruefGruende(pfad), e.schlecht));
    zaehlen("text.genau");
    return e;
  }, [original, textSetzen]);

  // Mail-Anhänge („Mail.eml › Anhang.pdf“): die Familienakte nimmt als Namen das Stück nach dem letzten „/“ und fände den Anhang
  // sonst nie (121 B, am Gerät wäre jeder Anhang abgelehnt worden) – darum reisen sie als „Mail.eml/Anhang.pdf“, die Antwort kommt zurück.
  // Im Rahmen einer anderen App (src/rahmen.ts): der sortierte Stapel geht samt Index und Originalen direkt an die Hülle.
  // Gesperrtes und Doppeltes gibt der Organizer nicht weiter; Anhänge aus Mails reisen als eigene Dateien mit.
  // Fehler je Datei aus der letzten Übergabe (Hülle oder Tresor), angezeigt an der Zeile (R5).
  const [uebergabeFehler, setUebergabeFehler] = useState<Record<string, string>>({});
  const [unterwegs, setUnterwegs] = useState<Record<string, string>>({});
  // 0.4.61: was die Ziele noch ablegen (je Ziel gezählt) – Zeile mit Balken im Kopf, solange bleibt der Übergabe-Knopf gesperrt
  const [ablage, setAblageRoh] = useState<Ablage | null>(null), ablageRef = useRef<Ablage | null>(null);
  const setAblage = useCallback((a: Ablage | null) => { ablageRef.current = a; setAblageRoh(a); }, []);
  const ablagePost = useCallback((post: Array<{ pfad: string; ziel: string; stand?: string; schonDa?: boolean }>) => {
    const a = ablageRef.current; if (!a) return; const n = ablageMelden(a, post, Date.now()); if (n === a) return;
    if (ablageLaeuft(n)) setAblage(n); else { setAblage(null); setMeldung(ablageErgebnis(n)); }
  }, [setAblage]);
  const ablageBeenden = useCallback(() => { setAblage(null); setUnterwegs({}); setMeldung({ text: "Was noch nicht gemeldet ist, bleibt hier in der Liste. Du kannst es noch einmal übergeben." }); }, [setAblage]);
  // Spätere Antwort je Brief (Brücke der Familienakte, „do-rahmen-brief“): abgelegt → verlässt den Organizer; sonst Grund an die Zeile.
  const uebergabeAb = useRef<AbortController | null>(null); // läuft gerade eine Übergabe?
  // 0.4.60: die Familienakte meldet jede Datei sofort (auch vor ihrer Antwort) und für jedes Ziel einzeln. Gesammelt wird kurz – bei 557
  // Dateien sonst 557-mal Liste, Speicher und Ordner. Bei mehreren Zielen verlässt eine Datei die Liste erst, wenn ALLE sie haben.
  /** Meldungen der Ziele in die Liste eintragen; was alle haben, verlässt sie samt Kopie und Brief im Arbeitsordner. */
  const zustellen = useCallback((post: ZielMeldung[]) => {
    const vorher = dateienRef.current, r = melden(vorher, post); dateienRef.current = r.liste; setDateien((alt) => melden(alt, post).liste);
    if (r.weg.length) { const w = new Set(r.weg); abgelegtMerken(vorher.filter((d) => w.has(d.pfad))); zaehlen("dateien.uebergeben", r.weg.length); void kopienVergessen(r.weg); void arbeitRaeumen(r.weg, arbeitOeffnenRef.current); }
    return r;
  }, []);
  // 0.4.62 (HS-WPP 25.12.2026): „lag schon da“ ist kein Beweis, dass dieser Brief abgelegt ist (die Familienakte verwechselte bis 2.28.143 ähnliche Formularbriefe).
  // Er bleibt in der Liste und im Arbeitsordner, bis du bestätigst – oder sagst, dass es ein anderer ist; dann geht er noch einmal an dieses Ziel.
  const schonSetzen = (je: Map<string, string[]>) => { if (!je.size) return; const f = (alt: Datei[]) => alt.map((d) => (je.has(d.pfad) ? { ...d, schonDa: je.get(d.pfad)! } : d)); dateienRef.current = f(dateienRef.current); setDateien(f); };
  const schonBestaetigen = useCallback((pfade: string[]) => {
    const w = new Set(pfade), l = dateienRef.current.filter((d) => w.has(d.pfad) && d.schonDa); if (!l.length) return; const weg = new Set(l.map((d) => d.pfad));
    abgelegtMerken(l); zaehlen("dateien.uebergeben", l.length);
    const f = (alt: Datei[]) => alt.filter((d) => !weg.has(d.pfad) && !weg.has(d.pfad.split(" › ")[0])); dateienRef.current = f(dateienRef.current); setDateien(f);
    void kopienVergessen([...weg]); void arbeitRaeumen([...weg], arbeitOeffnenRef.current);
    setMeldung({ text: `✓ ${l.length} ${l.length === 1 ? "Brief" : "Briefe"} bestätigt und aus der Liste genommen.` });
  }, []);
  const schonAndere = useCallback((pfad: string) => {
    const f = (alt: Datei[]) => alt.map((d) => (d.pfad === pfad ? dochNeu(d) : d)); dateienRef.current = f(dateienRef.current); setDateien(f);
    setMeldung({ text: "Bleibt hier und geht bei der nächsten Übergabe noch einmal mit." });
  }, []);
  useEffect(() => {
    let post: Array<{ pfad: string; stand?: BriefStand; text: string; ziel: string; schonDa?: boolean }> = [], uhr: ReturnType<typeof setTimeout> | undefined;
    const leeren = (ende = false) => {
      if (!ende && uebergabeAb.current) { uhr = setTimeout(() => leeren(), 300); return; } // erst die Antwort der Hülle, dann die Meldungen je Datei
      uhr = undefined; const { weg: alleHaben, ohne: l } = zustellen(post.map((x) => ({ ...x, stand: x.stand || "" }))), gemeldet = post.filter((x) => x.stand && x.stand !== "angenommen").map((x) => x.pfad); ablagePost(post); post = []; const weg = new Set<string>(), schon = new Map<string, string[]>(), fehler: Record<string, string> = {}, fertig = new Set<string>([...gemeldet, ...alleHaben]);
      for (const a of l) {
        if (a.stand === "abgelegt") { if (a.schonDa) schon.set(a.pfad, [a.ziel]); else weg.add(a.pfad); }
        else if (a.stand && a.stand !== "angenommen") fehler[a.pfad] = a.text || "nicht abgelegt";
      }
      for (const p of [...weg, ...schon.keys()]) delete fehler[p];
      schonSetzen(schon);
      setUnterwegs((u) => { const n = Object.fromEntries(Object.entries(u).filter(([p]) => !fertig.has(p))); return Object.keys(n).length === Object.keys(u).length ? u : n; });
      if (weg.size || schon.size || Object.keys(fehler).length) setUebergabeFehler((f) => ({ ...Object.fromEntries(Object.entries(f).filter(([p]) => !weg.has(p) && !schon.has(p))), ...fehler }));
      if (!weg.size) return;
      abgelegtMerken(dateienRef.current.filter((d) => weg.has(d.pfad)));
      zaehlen("dateien.uebergeben", weg.size); setDateien((alt) => alt.filter((d) => !weg.has(d.pfad) && !weg.has(d.pfad.split(" › ")[0])));
      void kopienVergessen([...weg]); void arbeitRaeumen([...weg], arbeitOeffnenRef.current);
    };
    const brief = (e: Event) => {
      const a = (e as CustomEvent<{ pfad?: unknown; stand?: BriefStand; text?: unknown; ziel?: unknown; schonDa?: unknown }>).detail; if (!a || typeof a.pfad !== "string") return;
      post.push({ pfad: vonAkte(a.pfad), stand: a.stand, text: String(a.text || ""), ziel: typeof a.ziel === "string" ? a.ziel : "familienakte", ...(lagSchonDa(a) ? { schonDa: true } : {}) }); // ältere Hülle ohne `ziel`: nur die Familienakte meldete nach
      uhr ??= setTimeout(() => leeren(), 300);
    };
    window.addEventListener(RAHMEN_BRIEF, brief);
    return () => { window.removeEventListener(RAHMEN_BRIEF, brief); if (uhr) { clearTimeout(uhr); leeren(true); } };
  }, []);
  const ergebnisseWegRef = useRef<() => void>(() => {}), ergebnisseWeg = () => ergebnisseWegRef.current();
  const uebergeben = useCallback(async (mitText: boolean, ziel?: Rahmen, o: { nurFertig?: boolean; signal?: AbortSignal } = {}) => { zaehlen("uebergabe.direkt");
    const r = ziel || rahmen(); if (!r || uebergabeAb.current) return;
    if (ablageLaeuft(ablageRef.current)) { setMeldung({ text: "Die letzte Übergabe wird noch abgelegt – danach geht die nächste.", art: "halt" }); return; }
    // 0.4.60: „Abbrechen“ wirkt sofort, auch wenn der Ordner gerade nicht antwortet; nach 10 s an derselben Datei sagt die Zeile, worauf gewartet wird.
    const ab = new AbortController(); uebergabeAb.current = ab; const weiter = () => ab.abort(); if (o.signal?.aborted) weiter(); o.signal?.addEventListener("abort", weiter);
    const abbruch = new Promise<never>((_, nein) => { const f = () => nein(new Abgebrochen()); if (ab.signal.aborted) f(); else ab.signal.addEventListener("abort", f); }); abbruch.catch(() => {});
    const mitAbbruch = <T,>(p: Promise<T>): Promise<T> => Promise.race([p, abbruch]);
    let schritt = "", seit = Date.now();
    const lauf: UebergabeLauf = { quellen: new Map(), listen: new Map(), melde: (t) => { schritt = t; } };
    const uhr = setInterval(() => { const s = Math.round((Date.now() - seit) / 1000); if (s >= WARTEN_AB() && schritt) setFortschritt((f) => (f?.phase === "uebergeben" ? { ...f, wartet: `${schritt} (seit ${s < 120 ? `${s} s` : `${Math.floor(s / 60)} min`})` } : f)); }, 1000);
    try {
      // Ladeanzeige (0.4.18, Klaus 18.11.: „hat lange gedauert, kein Ladebalken zu sehen“): Datei für Datei, dann das Übergeben selbst.
      // Abgleich mit der Familienakte (S2): „schon in der Akte“ und noch nicht entschiedenes „ähnlich“ gehen nicht an die Familienakte.
      const nachFa = r.name === "Familienakte", akteZurueck = nachFa ? dateien.filter((d) => !d.auffaellig && !d.doppeltVon && haeltAkteZurueck(d)).length : 0;
      const paket: Array<{ kennung: string; pfad: string; datei: File; text?: string; original?: boolean }> = [], fehlen: string[] = [], sauber = new Map<string, { sha256: string; groesse: number; bereinigtVon: string }>();
      // 0.4.54 (HS5 22.12.): mit einer bearbeiteten Fassung geht ihr Original mit, sofern es noch da ist – auch wenn es selbst keinen Haken hat (`original`)
      const waehlbar = dateien.filter((d) => !d.auffaellig && !d.doppeltVon && !d.schonDa && !(nachFa && haeltAkteZurueck(d))), { geht, alle } = fuerUebergabe(waehlbar, wahlRef.current), gewaehlt = o.nurFertig ? geht : alle; // 0.4.60: ist etwas angehakt, geht nur das
      const originaleDazu = new Set(gewaehlt.map((d) => d.fassungVon).filter(Boolean)), alleMit = waehlbar.filter((d) => gewaehlt.includes(d) || originaleDazu.has(d.pfad));
      // 0.4.60: was alle gewählten Ziele schon haben, geht nicht noch einmal hinaus – es verlässt nur noch die Liste
      const ids = r.zielIds, mit = ids ? alleMit.filter((d) => fehltBei(d, ids).length) : alleMit, schonDort = alleMit.filter((d) => !mit.includes(d)).map((d) => d.pfad);
      const schonWeg = () => { if (!schonDort.length || !ids) return; const w = new Set(schonDort); const post = schonDort.flatMap((pfad) => ids.map((ziel) => ({ pfad, ziel, stand: "abgelegt" }))); dateienRef.current = beginnen(dateienRef.current, w, ids); setDateien((alt) => beginnen(alt, w, ids)); zustellen(post); };
      setFortschritt({ phase: "uebergeben", fertig: 0, gesamt: mit.length });
      for (const [i, d] of mit.entries()) {
        setFortschritt({ phase: "uebergeben", fertig: i, gesamt: mit.length, name: d.name }); if (i % 5 === 0) await luft(); // 2.28.124: jede Datei mit Namen in der Zeile
        if (ab.signal.aborted) throw new Abgebrochen();
        seit = Date.now(); schritt = "holt die Datei";
        const roh = await mitAbbruch(original(d.pfad, lauf).catch(() => null)); schritt = "prüft die Datei";
        const b = roh && await mitAbbruch(fuerDraussen(d, roh));
        // 0.4.52: ein alter Brief mit Resten geht als saubere Kopie hinaus – Kennung, Prüfsumme und Größe im Index gelten dann für diese Kopie
        if (b && b !== roh) sauber.set(d.pfad, { sha256: await sha256Hex(new Uint8Array(await b.arrayBuffer())), groesse: b.size, bereinigtVon: d.sha256 || await sha256Hex(new Uint8Array(await roh!.arrayBuffer())) });
        // 0.4.44 (FA 122): der erkannte Text reist je Datei mit (auch ohne Haken „Erkannten Text mitgeben“ im Index) – die Akte muss nicht neu lesen
        const tx = (d.volltext || d.kopfText || "").slice(0, TEXT_JE_DATEI);
        if (b) paket.push({ kennung: sauber.get(d.pfad)?.sha256 || d.sha256 || d.pfad, pfad: zuAkte(d.pfad), datei: new File([b], d.name, { lastModified: d.geaendert || Date.now() }), ...(tx ? { text: tx } : {}), ...(gewaehlt.includes(d) ? {} : { original: true }) }); else fehlen.push(d.sha256 || d.pfad);
      }
      if (!paket.length && !fehlen.length && schonDort.length) { schonWeg(); setMeldung({ text: `${schonDort.length} ${schonDort.length === 1 ? "Datei liegt" : "Dateien liegen"} schon am gewählten Ziel – aus der Liste genommen.` }); return; }
      if (!paket.length) { setMeldung({ text: akteZurueck && !fehlen.length ? `Nichts Neues für die Familienakte: ${akteZurueck} ${akteZurueck === 1 ? "Datei liegt" : "Dateien liegen"} schon dort oder ähnlich – siehe „In der Familienakte“ auf der Seite Sortieren.` : fehlen.length ? "Die Originale sind nicht mehr erreichbar. Bitte den Ordner noch einmal wählen." : "Nichts zum Übergeben.", art: "fehler" }); return; }
      setFortschritt({ phase: "uebergeben", fertig: 0, gesamt: 0, name: r.name }); await luft();
      if (ab.signal.aborted) throw new Abgebrochen();
      seit = Date.now(); schritt = "wartet auf die Antwort";
      ergebnisseWeg(); // 0.4.61: „… geändert · Rückgängig“ und das Ergebnis des Laufs sind mit der Übergabe erledigt
      const vorher = new Map(dateienRef.current.map((d) => [d.pfad, d] as const)), schonBei = ids ? paket.flatMap((x) => { const d = vorher.get(vonAkte(x.pfad)), offen = d ? fehltBei(d, ids) : ids; return ids.filter((z) => !offen.includes(z)).map((ziel) => ({ pfad: x.pfad, ziel })); }) : [];
      if (ids) { const w = new Set(paket.map((x) => vonAkte(x.pfad))); dateienRef.current = beginnen(dateienRef.current, w, ids); setDateien((alt) => beginnen(alt, w, ids)); }
      const a = await r.uebergeben({ ordner: ordnerName || "Datei-Organizer", index: indexFuerAkte(indexText(mitText, sauber, new Set(mit.map((d) => d.pfad)))), dateien: paket, fehlen, ...(o.nurFertig ? { nurBestaetigt: true } : {}), ...(schonBei.length ? { schonBei } : {}) });
      setFortschritt(null); schonWeg();
      // Abschluss (E5/R5): Fehler je Zeile zurück; was angenommen ist, verlässt den Organizer, Unfertiges und Fehlerhaftes bleibt.
      const fz0 = antwortFehler(a, (k) => paket.find((x) => x.kennung === k)?.pfad), angenommen = antwortUnterwegs(a).map(vonAkte);
      // Mehrere Ziele: zählen, wer die Datei schon hat – die Ereignisse der Hülle können früher dagewesen sein als diese Antwort
      const haben = ids ? new Set(zustellen((a.jeZiel || []).map((x) => ({ ...x, pfad: vonAkte(x.pfad) }))).weg) : new Set<string>();
      const nochDa = new Set(dateienRef.current.map((d) => d.pfad)), unterwegs = angenommen.filter((p) => nochDa.has(p) && !haben.has(p));
      const fz = Object.fromEntries(Object.entries(fz0).map(([k, v]) => [vonAkte(k), v]));
      setUebergabeFehler(ids ? {} : fz); // mit Zielen steht der Grund an der Datei selbst (Datei.zustellung)
      // Familienakte: „angenommen“ = unterwegs, die Zeile bleibt mit Hinweis, bis „abgelegt“ oder „fehler“ als Ereignis kommt.
      if (unterwegs.length) setUnterwegs((u) => { const n = { ...u }; for (const x of unterwegs) n[x] = ids && ids.length > 1 ? "Wird abgelegt …" : "Wird in die Familienakte abgelegt …"; return n; });
      const nochOffen = ablageBeginnen((ids ? a.jeZiel || [] : (Array.isArray(a.je) ? a.je : []).flatMap((x) => (x && typeof x === "object" && "stand" in x && typeof x.pfad === "string" ? [{ pfad: x.pfad, ziel: "", stand: String(x.stand), schonDa: lagSchonDa(x) }] : []))).map((x) => ({ ...x, pfad: vonAkte(x.pfad) })),
        (id) => r.ziele?.find((x) => x.id === id)?.name || r.ziel?.name || r.name, Date.now());
      setAblage(nochOffen);
      // 0.4.61: meldet die Akte je Datei, zählt das auch dann, wenn nicht alles angekommen ist („12 von 14 abgelegt“) – die 12 gehen, die 2 bleiben mit Grund
      const schonDirekt = new Set(ids ? [] : (Array.isArray(a.je) ? a.je : []).flatMap((x) => (x && typeof x === "object" && "stand" in x && x.stand === "abgelegt" && typeof x.pfad === "string" && lagSchonDa(x) ? [vonAkte(x.pfad)] : [])));
      if (o.nurFertig) schonSetzen(new Map([...schonDirekt].map((p) => [p, [""]])));
      const liegt = new Set((Array.isArray(a.je) ? a.je : []).flatMap((x) => (x && typeof x === "object" && "stand" in x && x.stand === "abgelegt" && typeof x.pfad === "string" ? [vonAkte(x.pfad)] : [])));
      if ((a.ok || liegt.size) && o.nurFertig && !ids) { const weg = paket.map((x) => vonAkte(x.pfad)).filter((x) => !fz[x] && !unterwegs.includes(x) && !schonDirekt.has(x) && (a.ok || liegt.has(x))); if (weg.length) { abgelegtMerken(dateienRef.current.filter((d) => weg.includes(d.pfad))); zaehlen("dateien.uebergeben", weg.length); setDateien((alt) => alt.filter((d) => !weg.includes(d.pfad) && !weg.includes(d.pfad.split(" › ")[0]))); void kopienVergessen(weg); void arbeitRaeumen(weg, arbeitOeffnen); } }
      const schonZahl = o.nurFertig ? dateienRef.current.filter((d) => d.schonDa && paket.some((x) => vonAkte(x.pfad) === d.pfad)).length : 0;
      const zurueckText = `${akteZurueck ? ` ${akteZurueck} schon in der Familienakte oder ähnlich wie dort – nicht mitgegeben.` : ""}${schonZahl ? ` ${schonZahl} ${schonZahl === 1 ? "lag" : "lagen"} schon dort – unter „Sortieren“ bestätigen.` : ""}`;
      const gruende = Object.values(fz).reduce<Record<string, number>>((m, g) => { m[g] = (m[g] || 0) + 1; return m; }, {});
      const fehlerText = Object.entries(gruende).map(([g, n]) => `${n}× ${g}`).join(" · ");
      if (fehlerText) setMeldung({ text: `${paket.length - Object.keys(fz).length} von ${paket.length} angenommen. Nicht angenommen: ${fehlerText} – steht an der Zeile.`, art: "halt" });
      else if (a.ok && nochOffen) setMeldung(zurueckText || fehlen.length ? { text: `${fehlen.length ? `${fehlen.length} nicht erreichbar.` : ""}${zurueckText}`.trim(), art: "halt" } : null); // der Stand steht in der Zeile je Ziel
      else setMeldung(a.ok ? { text: (a.text || `${paket.length} ${paket.length === 1 ? "Datei" : "Dateien"} an die ${r.name} übergeben.${fehlen.length ? ` ${fehlen.length} nicht erreichbar.` : ""}`) + zurueckText } : { text: a.text || "Die Übergabe wurde nicht angenommen.", art: "fehler" });
    } catch (e) { setMeldung(e instanceof Abgebrochen ? { text: "Übergabe abgebrochen – die Dateien bleiben im Organizer." } : { text: `Übergabe nicht möglich: ${(e as Error).message}`, art: "fehler" }); }
    finally { clearInterval(uhr); o.signal?.removeEventListener("abort", weiter); uebergabeAb.current = null; setFortschritt((f) => (f?.phase === "uebergeben" ? null : f)); }
  }, [dateien, indexText, original, ordnerName, arbeitOeffnen, zustellen, setAblage]);

  /** Leeren/Neu beginnen: alle Kopien und die eigenen Briefe im Arbeitsordner weg; Text „Speicher freigegeben: X MB → 0 MB“. */
  const allesFreigeben = useCallback(async (): Promise<string> => {
    const vorher = (await kopienStand()).bytes;
    await kopienLeeren(); stapelWartetLeeren(); arbeitGetrenntWeg();
    const a = arbeitPfade(); const r = a.length ? await arbeitRaeumen(a, arbeitOeffnen).catch(() => null) : null;
    const nachher = (await kopienStand()).bytes; setKopienTakt((t) => t + 1); rahmenSpeicherFrei();
    return (vorher || nachher ? ` Speicher freigegeben: ${mb(vorher)} → ${mb(nachher)}.` : "")
      + (r?.entfernt ? ` Arbeitsordner geräumt: ${r.entfernt} ${r.entfernt === 1 ? "Brief" : "Briefe"} entfernt.` : "");
  }, [arbeitOeffnen]);
  const stapelVergessenAlle = () => {
    erledigtVergessen(); briefeVergessen(); stapelWartetLeeren(); void standAlleVergessen().catch(() => {});
    try { localStorage.removeItem(STAPEL_SPEICHER.stelle); } catch { /* egal */ }
  };
  const neuBeginnen = useCallback(async () => {
    await standSichern("vor „Neu beginnen“"); stapelVergessenAlle();
    const frei = await allesFreigeben();
    await loeschen(); stapel.current = []; originale.current.clear(); setAngefangen(null);
    setDateien([]); setStufe(0); setVerlauf([]); setRegeln([]); setOrdnerName(""); setQuelleArt(""); setQuelle(null); setMeldung({ text: `Alles zurückgesetzt. Die Originale im Ordner sind unverändert.${frei}` });
  }, [allesFreigeben, standSichern]);

  // Leeren nach dem Weitergeben: Dateiliste, Verlauf und gemerkter Ordner weg; Gelerntes (Regeln) bleibt. Der Organizer liest nur –
  // an den Originalen und am Ordner selbst wird nichts geändert oder gelöscht (auch die Index-Datei im Ordner bleibt).
  const leeren = useCallback(async () => {
    const n = dateien.length;
    // 2.28.124 (D, Klaus 17.12.): wie „Neu beginnen“ – erledigte Stapel und die Zuordnung Stapel → Briefe vergessen (sonst legte der nächste Lauf
    // jeden Stapel ungetrennt dazu bzw. übersprang ihn), „Stapel prüfen“ vergisst den gemerkten Stapel samt Stelle.
    stapelVergessenAlle();
    const frei = await allesFreigeben();
    await loeschen(); stapel.current = []; originale.current.clear(); setAngefangen(null);
    setDateien([]); setStufe(0); setVerlauf([]); setOrdnerName(""); setQuelleArt(""); setQuelle(null);
    setMeldung({ text: `Organizer geleert: ${n} Dateien aus der Liste genommen. Die Originale und der Ordner sind unverändert${regeln.length ? `; ${regeln.length} gelernte Regeln bleiben` : ""}.${frei}` });
  }, [dateien.length, regeln.length, allesFreigeben]);
  // Knopf „Organizer leeren“ der Hülle (FA-Hauptstrang 15.12.): Ereignis „do-rahmen-leeren“ → wie der eigene Knopf.
  const leerenRef = useRef(leeren); leerenRef.current = leeren;
  useEffect(() => { const l = () => { void leerenRef.current(); }; window.addEventListener(RAHMEN_LEEREN, l); return () => window.removeEventListener(RAHMEN_LEEREN, l); }, []);

  // Doppelte: welche Datei bleibt, entscheidet der Nutzer (Haken je Paar, „Alle: ältere/jüngere“); die Wahl wird gemerkt.
  const behalten = useCallback((auswahl: Array<{ sha: string; pfad: string }>, was?: string) => {
    for (const a of auswahl) doppeltWahl.current[a.sha] = a.pfad;
    try { localStorage.setItem(DOPPELT_SCHLUESSEL, JSON.stringify(doppeltWahl.current)); } catch { /* ohne Speicher gilt die Wahl bis zum Schließen */ }
    stapel.current.push(Object.assign([...dateien], { stufe }));
    let d = markieren(dateien.map((x) => ({ ...x, doppeltVon: undefined })));
    // die jetzt behaltene Datei war gesperrt und hat die Siebe noch nicht gesehen: bis zum heutigen Stand nachholen
    d = d.map((x) => !x.doppeltVon && x.stufe < stufe ? lehrAnwenden(siebe(x, stufe, regeln), lehrModellGeraet()) : x);
    if (stufe >= 4) d = absenderVereinheitlichen(d);
    setDateien(d);
    setMeldung({ text: was || "Gemerkt: diese Datei wird behalten, die andere gilt als Kopie. „Zurück“ auf der Seite Sortieren macht es rückgängig." });
  }, [dateien, stufe, regeln]);

  // Einzelne Dateien oder einen ganzen Ordner aus dem Organizer nehmen. Nur die Liste ändert sich – die Originale bleiben, wo sie sind.
  /** Name ändern (Strang A3): der neue Name ist der Titel bei der Übergabe (Dateiname und `name` im Index). Endung bleibt. */
  /** 2.28.125: einen Betrag mit Rolle von Hand setzen (Quelle „du“); der Hauptbetrag ist zugleich `betrag`. `cent` null = Betrag entfernen. */
  const betragSetzen = useCallback((pfad: string, rolle: BetragRolle, cent: number | null) => {
    setDateien((alt) => { const n = alt.map((d) => {
      if (d.pfad !== pfad) return d;
      const rest = (d.betraege || []).filter((b) => b.rolle !== rolle);
      const betraege: Betrag[] = cent == null ? rest : [...rest, { rolle, cent, quelle: "du", sicher: true, grund: "von dir" }];
      const haupt = hauptRolle(d.felder.schriftstueck?.wert, betraege, !!d.gehalt);
      const hb = betraege.find((b) => b.rolle === haupt);
      return { ...d, betraege, felder: hb && (haupt === rolle) ? { ...d.felder, betrag: { wert: centText(hb.cent), sicher: true, grund: `${rolleAnzeige(rolle)}: von dir`, quelle: "du" as const } } : d.felder };
    }); dateienRef.current = n; return n; });
  }, []);
  /** `ausFeldern` (0.4.59): der Name ist der Vorschlag aus den Feldern – er zieht weiter nach und gilt nicht als von Hand vergeben. */
  const umbenennen = useCallback((pfad: string, neu: string, ausFeldern = false) => {
    const roh = neu.replace(/[/\\:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim(); if (!roh) return;
    // funktional: der Stift setzt gleich davor ein Feld (z.aendern) – das darf hier nicht überschrieben werden
    const mit = (d: Datei): Datei => (d.pfad !== pfad ? d : { ...d, name: mitEndung(d, roh), titelVonHand: ausFeldern ? undefined : true });
    setDateien((alt) => alt.map(mit));
    const alle = dateienRef.current.map(mit);
    // 2.28.131 (HS5/Klaus 20.12.): Titel wandert mit – Muster aus dem neuen Titel (feste und wechselnde Teile), Angebot für dieselbe Gruppe
    const d = alle.find((x) => x.pfad === pfad); if (!d || (globalThis as { __titelmusterAlt?: boolean }).__titelmusterAlt) return;
    const m = ausFeldern ? null : titelMusterLernen(roh, titelDaten(d)); if (!m && !ausFeldern) { setTitelAngebot(null); return; }
    const ich = { ...titelDaten(d), kennungen: kennungenVon(d).map(kennungHash) };
    const gruppe = alle.filter((x) => x.pfad !== pfad && !x.titelVonHand && x.stufe >= 2 && !(ausFeldern && AUTO_BRIEF.test(x.name)) && gleicheGruppe(ich, { ...titelDaten(x), kennungen: kennungenVon(x).map(kennungHash) }));
    // 0.4.57 (HS5 23.12.): Datum, Zeitraum … kommen immer aus dem eigenen Brief. Fehlt etwas, bleibt der Name und die Karte sagt es; nie mehrere Briefe mit demselben Namen
    const roheListe = gruppe.map((x) => { const t = m ? titelAusMuster(m, { ...titelDaten(x), datum: briefDatum(x) }) : namensFehlt(x).length ? "" : namensVorschlag(x); return { pfad: x.pfad, alt: x.name, neu: t ? mitEndung(x, t) : "" }; });
    const zahl = new Map<string, number>([[mitEndung(d, roh), 1]]); for (const x of roheListe) if (x.neu) zahl.set(x.neu, (zahl.get(x.neu) || 0) + 1);
    const ohneAngabe = roheListe.filter((x) => !x.neu).map((x) => x.alt), doppelt = roheListe.filter((x) => x.neu && zahl.get(x.neu)! > 1 && x.neu !== x.alt).map((x) => x.alt);
    const liste = roheListe.filter((x) => x.neu && x.neu !== x.alt && zahl.get(x.neu) === 1);
    setTitelAngebot(liste.length || ohneAngabe.length || doppelt.length ? { vorlage: roh, muster: m || undefined, liste, ohneAngabe, doppelt } : null);
  }, []);
  // 2.28.131 (HS5/Klaus 20.12.): Sammel-Bearbeiten – ein Feld (oder das Titelmuster) für alle gewählten Dateien auf einmal, wie der Stift je Datei
  // (Verlauf, Lernen); „Rückgängig“ stellt die Dateien, den Verlauf und das Gelernte von vorher wieder her.
  const [sammelStand, setSammelStand] = useState<{ vorher: Datei[]; regeln: Lernregel[]; korrekturen: number; n: number; was: string; seite: SeitenId } | null>(null);
  const sammelAendern = useCallback((pfade: string[], feld: FeldName | "titel" | "konto", wert: string, o: { hakenBleibt?: boolean } = {}): number => {
    const set = new Set(pfade), vorher = dateienRef.current.filter((d) => set.has(d.pfad)), w = feld === "betrifft" ? schreibweiseEingeben(wert.trim()) : wert.trim();
    if (!vorher.length || !w) return 0;
    let r = regeln; const ks: Korrektur[] = [], neu = new Map<string, Datei>(), zeit = new Date().toISOString();
    const m = feld === "titel" ? titelMusterLernen(w, titelDaten(vorher[0])) : null;
    for (const d of vorher) {
      if (feld === "titel") { const t = m ? titelAusMuster(m, titelDaten(d)) : w; if (t) neu.set(d.pfad, { ...d, name: mitEndung(d, t), titelVonHand: true }); continue; }
      if (feld === "konto") { neu.set(d.pfad, { ...d, konto: { wert: w, sicher: true, grund: "von dir gesetzt", quelle: "du" } }); continue; }
      const von = d.felder[feld]?.wert ?? "";
      const k: Korrektur = { zeit, pfad: d.pfad, feld, von, zu: w, bestaetigt: von === w || undefined };
      const n = feld === "schriftstueck" ? kontoErgaenzen(korrigiereDatei(d, feld, w)) : korrigiereDatei(d, feld, w); r = lernen(r, n, k); ks.push(k); neu.set(d.pfad, o.hakenBleibt && hakenGilt(d) ? { ...n, haken: true, hakenFp: hakenFp(n) } : n);
    }
    const regelnVorher = regeln;
    setRegeln(r); if (ks.length) setVerlauf((v) => [...v, ...ks]);
    const alle = regelnAufAlle(dateienRef.current.map((x) => neu.get(x.pfad) || x), r); dateienRef.current = alle; setDateien(alle);
    zaehlen("sammel.aendern", neu.size);
    setSammelStand({ vorher: vorher.filter((d) => neu.has(d.pfad)), regeln: regelnVorher, korrekturen: ks.length, n: neu.size, was: SAMMEL_WORT[feld] || feld, seite: seiteAusHash() });
    return neu.size;
  }, [regeln]);
  /** 0.4.59: Konto bzw. Zeitraum eines Kontoauszugs von Hand („03/2015“, „01.03.2015 – 31.03.2015“); false = nicht lesbar. */
  const zusatzSetzen = useCallback((pfad: string, feld: "konto" | "zeitraum", wert: string): boolean => {
    const w = wert.trim(), zr = feld === "zeitraum" ? zeitraumLesen(w) : null; if (!w || (feld === "zeitraum" && !zr)) return false;
    setDateien((alt) => alt.map((d) => (d.pfad !== pfad ? d : feld === "konto" ? { ...d, konto: { wert: w, sicher: true, grund: "von dir gesetzt", quelle: "du" as const } } : { ...d, zeitraum: { ...zr!, grund: "von dir gesetzt", quelle: "du" as const } })));
    return true;
  }, []);
  // 0.4.59: „Namen neu bilden“ – ändert nur Namen; Felder, Haken, Herkunft und Prüfsumme bleiben. Rückgängig stellt die alten Namen wieder her.
  const [namenStand, setNamenStand] = useState<Map<string, { name: string; hand?: boolean }> | null>(null);
  const namenSetzen = useCallback((neu: Map<string, string>) => {
    const vorher = new Map<string, { name: string; hand?: boolean }>();
    const alle = dateienRef.current.map((d) => { const n = neu.get(d.pfad); if (!n || n === d.name) return d; vorher.set(d.pfad, { name: d.name, hand: d.titelVonHand }); return { ...d, name: n, titelVonHand: undefined }; });
    if (!vorher.size) return; dateienRef.current = alle; setDateien(alle); setNamenStand(vorher); zaehlen("namen.neu", vorher.size);
  }, []);
  const namenZurueck = useCallback(() => {
    const v = namenStand; if (!v) return;
    const alle = dateienRef.current.map((d) => { const a = v.get(d.pfad); return a ? { ...d, name: a.name, titelVonHand: a.hand } : d; }); dateienRef.current = alle; setDateien(alle); setNamenStand(null);
  }, [namenStand]);
  const sammelZurueck = useCallback(() => {
    const st = sammelStand; if (!st) return;
    const alt = new Map(st.vorher.map((d) => [d.pfad, d]));
    const alle = dateienRef.current.map((d) => alt.get(d.pfad) || d); dateienRef.current = alle; setDateien(alle);
    setRegeln(st.regeln); if (st.korrekturen) setVerlauf((v) => v.slice(0, Math.max(0, v.length - st.korrekturen)));
    setSammelStand(null);
  }, [sammelStand]);
  // 0.4.48 (HS5/Klaus 20.12.): „Neu auswerten“ – die heutigen Regeln auf den gespeicherten Text, je Feld gewählt (lib/neu-auswerten.ts); Rückgängig stellt die Dateien wieder her
  const [neuAusStand, setNeuAusStand] = useState<{ vorher: Datei[]; felder: number; n: number } | null>(null);
  const neuAuswerten = useCallback((wahl: Record<string, NeuFeld[]>): number => {
    const neu = new Map<string, Datei>(), vorher: Datei[] = []; let felder = 0;
    for (const d of dateienRef.current) {
      const fs = wahl[d.pfad]; if (!fs?.length) continue;
      let n = neuAuswertenAnwenden(d, fs, regelnRef.current); if (n === d) continue;
      felder += n.neuEingeordnet?.length || 0;
      neu.set(d.pfad, n); vorher.push(d);
    }
    if (!neu.size) { setMeldung({ text: "Nichts übernommen – kein Feld gewählt." }); return 0; }
    const alle = dateienRef.current.map((d) => neu.get(d.pfad) || d); dateienRef.current = alle; setDateien(alle);
    zaehlen("neu.auswerten", neu.size);
    setNeuAusStand({ vorher, felder, n: neu.size });
    return neu.size;
  }, []);
  const neuAuswertenZurueck = useCallback(() => {
    const st = neuAusStand; if (!st) return;
    const alt = new Map(st.vorher.map((d) => [d.pfad, d]));
    const alle = dateienRef.current.map((d) => alt.get(d.pfad) || d); dateienRef.current = alle; setDateien(alle); setNeuAusStand(null);
  }, [neuAusStand]);
  ergebnisseWegRef.current = () => { setSammelStand(null); setNamenStand(null); setNamenAngebot(null); setNeuAusStand(null); setTitelAngebot((a) => (a?.erledigt ? null : a)); nachtSchliessen(); };
  /** Angebot „Auch n weitere so benennen?“ annehmen; Rückgängig stellt die alten Namen wieder her. */
  const titelAngebotAnnehmen = useCallback(() => {
    const a = titelAngebot; if (!a) return;
    const neu = new Map(a.liste.map((x) => [x.pfad, x.neu])), vorher = new Map<string, string>();
    const alle = dateienRef.current.map((d) => { const n = neu.get(d.pfad); if (!n) return d; vorher.set(d.pfad, d.name); return { ...d, name: n }; });
    dateienRef.current = alle; setDateien(alle);
    setTitelAngebot({ ...a, erledigt: vorher, seite: seiteAusHash() });
  }, [titelAngebot]);
  const titelAngebotZurueck = useCallback(() => {
    const v = titelAngebot?.erledigt; if (!v) return;
    const alle = dateienRef.current.map((d) => (v.has(d.pfad) ? { ...d, name: v.get(d.pfad)! } : d));
    dateienRef.current = alle; setDateien(alle); setTitelAngebot(null);
  }, [titelAngebot]);
  const entfernen = useCallback((pfade: string[], was?: string) => {
    const weg = new Set(pfade), jetzt0 = dateienRef.current; // neuester Stand (siehe einlesenAus)
    const bleibt = jetzt0.filter((d) => !weg.has(d.pfad) && !weg.has(d.pfad.split(" › ")[0]));
    const n = jetzt0.length - bleibt.length;
    if (!n) return;
    stapel.current.push(Object.assign([...jetzt0], { stufe })); briefeWegMerken(weg);
    const neuL = markieren(bleibt.map((d) => ({ ...d, doppeltVon: undefined }))); dateienRef.current = neuL; setDateien(neuL);
    setMeldung({ text: `${was || (n === 1 ? "1 Datei" : `${n} Dateien`)} aus dem Organizer genommen. ${n === 1 ? "Das Original ist" : "Die Originale sind"} unverändert. „Zurück“ auf der Seite Sortieren holt sie wieder.` });
  }, [dateien, stufe]);

  /**
   * Liste der Familienakte lesen und alle Dateien neu abgleichen. `fragen`: Knopf (darf entsperren); sonst still beim Einlesen.
   * Ohne Tresor oder ohne Liste bleibt alles wie heute (alte Marken fallen weg).
   */
  const akteZahl = useRef(0);
  /** 0.4.52: Die Liste der Akte trägt die Prüfsumme der bereinigten Kopie. Für Briefe, die beim Weitergeben bereinigt werden, wird sie hier einmal
   *  ausgerechnet und gemerkt – sonst gälte ein schon abgelegter Brief als neu. Was gerade nicht erreichbar ist, kommt beim nächsten Abgleich dran. */
  const sauberErgaenzen = useCallback(async () => {
    const m = sauberSha.current, dort = new Set(akteListe.current?.eintraege.map((e) => e.sha256)); let neu = 0;
    for (const d of dateienRef.current) {
      const sha = d.sha256; if (!sha || d.auffaellig || m.has(sha) || dort.has(sha) || !vielleichtBereinigt(d)) continue;
      const roh = await original(d.pfad).catch(() => null); if (!roh) continue;
      const { blob: b, unsicher } = await saubereKopie(d, roh); if (unsicher) continue; m.set(sha, b === roh ? "" : await sha256Hex(new Uint8Array(await b.arrayBuffer()))); neu++; await luft();
    }
    if (neu) sauberMerken(m);
  }, [original]);
  const akteAbgleich = useCallback(async (fragen: boolean) => {
    const r = await akteListeHolen(fragen);
    if (r.status === "kein") { if (akteListe.current) { akteListe.current = null; setDateien((l) => akteAbgleichen(l, null)); } setAkte({ status: "kein" }); return; }
    if (r.status === "gesperrt" || r.status === "fehler") { setAkte({ status: r.status, hinweis: r.status === "fehler" ? r.text : undefined }); if (fragen && r.status === "fehler") setMeldung({ text: `Abgleich mit der Familienakte nicht möglich: ${r.text}`, art: "fehler" }); return; }
    const gelesen = r.listen.map(listeLesen), gut = gelesen.flatMap((g) => (g.ok ? [g.liste] : [])), hinweis = gelesen.find((g) => !g.ok);
    const liste = hinweis ? null : listenZusammen(gut);
    akteListe.current = liste; if (liste?.eintraege.length) await sauberErgaenzen();
    let zahl = { gleich: 0, aehnlich: 0 };
    const vorher = akteZahl.current;
    setDateien((l) => { const n = akteAbgleichen(l, liste, akteBehalten.current, sauberSha.current); zahl = { gleich: n.filter((d) => d.inAkte?.art === "gleich").length, aehnlich: n.filter((d) => d.inAkte?.art === "aehnlich").length }; return n; });
    setAkte({ status: "offen", eintraege: liste?.eintraege.length ?? 0, hinweis: hinweis && !hinweis.ok ? hinweis.hinweis : r.listen.length ? undefined : "Die Familienakte hat noch keine Liste in den Tresor gelegt." });
    await luft();
    akteZahl.current = zahl.gleich + zahl.aehnlich;
    if (hinweis && !hinweis.ok) setMeldung({ text: hinweis.hinweis, art: "halt" });
    else if (fragen || zahl.gleich + zahl.aehnlich > vorher) setMeldung({ text: liste ? `Mit der Familienakte abgeglichen (${liste.eintraege.length} Dateien dort): ${zahl.gleich} schon in der Akte, ${zahl.aehnlich} ähnlich wie dort.` : "Die Familienakte hat noch keine Liste in den Tresor gelegt – nichts abgeglichen.", art: zahl.gleich || zahl.aehnlich ? "halt" : undefined });
  }, [sauberErgaenzen]);
  // Beim Start und nach jedem Einlesen still nachsehen (nur, wenn der Tresor schon offen ist – kein Passwort-Dialog mitten im Einlesen).
  const anzahlAkte = dateien.length;
  useEffect(() => { if (geladen && anzahlAkte) void akteAbgleich(false); }, [geladen, anzahlAkte, ordnerName, akteAbgleich]);
  /** „Ähnlich wie … in der Akte“: beide behalten – die Datei geht mit. */
  const akteBeideBehalten = useCallback((pfade: string[]) => {
    const weg = new Set(pfade);
    for (const d of dateien) if (weg.has(d.pfad)) akteBehalten.current.add(behaltenSchluessel(d));
    try { localStorage.setItem(AKTE_BEHALTEN_SCHLUESSEL, JSON.stringify([...akteBehalten.current].slice(-2000))); } catch { /* gilt bis zum Schließen */ }
    stapel.current.push(Object.assign([...dateien], { stufe }));
    setDateien(akteAbgleichen(dateien, akteListe.current, akteBehalten.current, sauberSha.current));
    setMeldung({ text: `${pfade.length === 1 ? "Beide behalten – die Datei geht" : `Bei ${pfade.length} Dateien beide behalten – sie gehen`} mit an die Akte.` });
  }, [dateien, stufe]);

  /**
   * Backup einspielen: nur ergänzen, nie doppelt (Ein Arbeitsplatz, Klaus 03.12.2026; bis 0.4.36 ersetzte es die Liste). Was hier ist, bleibt;
   * aus dem Backup kommt dazu, was fehlt (feste Kennung: Inhalt bzw. Pfad; Korrektur: Zeit, Datei, Feld, Wert). Gelerntes nur ergänzen,
   * Merker vereinigen. Originale sind nicht im Backup.
   */
  const einspielen = useCallback((s: OrganizerStand) => {
    const zus = standZusammen({ dateien, verlauf }, { dateien: s.dateien as Datei[], verlauf: s.verlauf });
    if (zus.neuDateien) { stapel.current.push(Object.assign([...dateien], { stufe })); setDateien(markieren(zus.dateien)); }
    if (zus.neuVerlauf) setVerlauf(zus.verlauf);
    if (!dateien.length) { setStufe(s.stufe); setOrdnerName(s.ordnerName); setQuelleArt(s.quelle); setQuelle(null); }
    setRegeln((r) => regelnZusammen(r, s.regeln));
    speicherEinspielen(s.speicher); eigeneSchreibweisenLaden();
    return { neuDateien: zus.neuDateien, schonDa: zus.schonDa, neuVerlauf: zus.neuVerlauf };
  }, [dateien, verlauf, stufe, markieren]);
  return { verwaist, verwaistWeg, listeSichern, schonBestaetigen, schonAndere, ablage, ablageBeenden, namenAngebot, namenAngebotWeg: () => setNamenAngebot(null), zusatzSetzen, namenStand, namenSetzen, namenZurueck, namenWeg: () => setNamenStand(null), vorbildAngebot, vorbildAngebotWeg: () => setVorbildAngebote((l) => l.slice(1)), auswahlMerken: (l: string[]) => { auswahlRef.current = new Set(l); }, wahl, wahlSetzen, uebergabeAbbrechen: () => uebergabeAb.current?.abort(), alterOrdner, alterOrdnerFertig, speicherVoll, fassungAblegen, quelleWieder, speicherFreigeben, kopienTakt, alleBestaetigen, hakenSetzen, angefangenUebernehmen, gewaehlt, gewaehltWeg: () => setGewaehlt(null), angefangenHolen: laufHolen, angefangenWeg: async () => { await laufWeg(); setAngefangen(null); }, textNeuErkennen, textSetzen, textBerichtigen, nochmalGenau, umbenennen, betragSetzen, uebergabeFehler, unterwegs, geladen, einspielen, akte, akteAbgleich, akteBeideBehalten, dateien, stufe, verlauf, regeln, ordnerName, quelleArt, quelle, meldung, setMeldung, fortschritt, einlesenAus, scanZiel, scanAblegen, angefangen, anhalten, weitermachen, laufVerwerfen, leistung, arbeit, arbeitFehlt, arbeitEinrichten, arbeitInDenTresor, arbeitAus, pcOrdnerWieder, naechstes, zurueck, aendern, alleUebernehmen, planUebernehmen, nochOffen: (pfade: string[]) => { const s = new Set(pfade); return dateienRef.current.filter((d) => s.has(d.pfad) && !gesperrt(d) && offenFuerKi(d)); }, rueckgaengig, verlaufLoeschen, nummern, indexSichern, indexText, uebergeben, original, warumNicht, neuBeginnen, neuEinordnenHand, titelAngebot, titelAngebotAnnehmen, titelAngebotZurueck, titelAngebotWeg: () => setTitelAngebot(null), sammelAendern, sammelZurueck, sammelStand, sammelWeg: () => setSammelStand(null), neuAuswerten, neuAuswertenZurueck, neuAusStand, neuAusWeg: () => setNeuAusStand(null), leeren, entfernen, behalten, ordnerMerken, kannZurueck: () => stapel.current.length > 0 };
}

async function einlesenTeile(bytes: Uint8Array, pfad: string) {
  const m = leseEml(new TextDecoder().decode(bytes));
  return m.anhaenge.map((a) => ({ pfad: `${pfad} › ${a.name}`, daten: a.daten }));
}

// Ladebalken: oben im Kopf (auf jeder Seite sichtbar) und in der Ordner-Karte. Ohne bekannte Zahl läuft ein Streifen.
/** Ein Satz je Vorgang – auch für die Hülle (DO_RAHMEN.fortschritt, R6). */
export function ladeText(f: Fortschritt): string {
  const pz = f.gesamt ? Math.round((100 * f.fertig) / f.gesamt) : 0;
  return f.phase === "neu" ? `Mit neuen Regeln neu einordnen · ${f.fertig} von ${f.gesamt}` : f.phase === "stand" ? "Gemerkte Sortierung wird geladen …" : f.phase === "suchen" ? `Ordner${f.name ? ` „${f.name}“` : ""} wird durchgesehen …` : f.phase === "uebergeben" ? (f.gesamt ? `${f.fertig} von ${f.gesamt} Dateien für die Übergabe vorbereitet · ${pz} %` : `Wird an die ${f.name || "App"} übergeben …`) : `${f.fertig} von ${f.gesamt} Dateien gelesen · ${pz} %`;
}

export function Ladebalken({ f, oben, anhalten, abbrechen }: { f: Fortschritt | null; oben?: boolean; anhalten?: () => void; abbrechen?: () => void }) {
  if (!f) return null;
  const offen = (f.phase !== "lesen" && f.phase !== "uebergeben") || !f.gesamt, pz = offen ? 0 : Math.round((100 * f.fertig) / f.gesamt);
  const text = ladeText(f);
  return <div className={`ladeanzeige ${oben ? "oben" : ""}`} data-ladeanzeige={f.phase}>
    <div className={`fortschritt ${offen ? "offen" : ""}`} role="progressbar" aria-label="Laden" {...(offen ? {} : { "aria-valuemin": 0, "aria-valuemax": f.gesamt, "aria-valuenow": f.fertig })}><span style={offen ? undefined : { width: `${pz}%` }}/></div>
    {/* 2.28.124 (Regel FA 2.28.121 C, Klaus' Foto „0 von 36 … 0 %“ ohne Bewegung): in jeder Fortschrittszeile die Punkte und der Name der Datei */}
    <p className="leise lade-zeile" aria-live="polite">{f.phase !== "stand" && <Aktiv/>}<span>{text}</span>{f.name && f.phase !== "suchen" && <span className="lade-name" data-lade-name>{f.name}</span>}{f.wartet && <span className="lade-wartet" data-lade-wartet>{f.wartet}</span>}{abbrechen && f.phase === "uebergeben" && !!f.gesamt && <button type="button" className="text-link" onClick={abbrechen} data-uebergabe-abbrechen>Abbrechen</button>}</p>
    {anhalten && f.phase === "lesen" && (f.haelt
      ? <p className="status-zeile" role="status" data-haelt-an>Hält nach dieser Datei an. Der Stand bleibt gemerkt – auch nach einem Neustart oder Update. „Automatisch weitermachen“ liest nur den Rest, ohne den Ordner neu zu wählen.</p>
      : <button type="button" className="button" data-anhalten title="Nach der aktuellen Datei anhalten. Der Stand bleibt gemerkt." onClick={anhalten}>Anhalten</button>)}
  </div>;
}

// Aktualisieren: neueste Fassung holen (Service-Worker fragen), dann neu laden. Die Sortierung liegt gemerkt im Browser.
async function aktualisieren(laeuft: boolean) {
  if (laeuft && !confirm("Das Einlesen läuft noch. Trotzdem neu laden? Der Ordner muss danach noch einmal gewählt werden.")) return;
  await new Promise((r) => setTimeout(r, 450)); // gemerkten Stand noch wegschreiben lassen
  try { const r = await navigator.serviceWorker?.getRegistration(); await r?.update(); } catch { /* ohne Netz: nur neu laden */ }
  location.reload();
}

// Update-Fähnchen: fragt beim Start, beim Zurückholen der App und stündlich nach version.json (liegt neben der Seite, nie aus dem Vorrat).
// Steht dort eine andere Fassung als diese, erscheint das Fähnchen neben der Fassungsnummer – ein Tipp aktualisiert.
// In der App (Datei-Organizer Pro) fragt stattdessen useNativesUpdate den eigenen Update-Server.
function useNeueFassung() {
  const [neu, setNeu] = useState("");
  useEffect(() => {
    if (istNativ()) return;
    let weg = false;
    const pruefen = async () => {
      if (navigator.onLine === false) return;
      try {
        const r = await fetch(`./version.json?t=${Date.now()}`, { cache: "no-store" });
        const f = r.ok ? String((await r.json()).fassung || "") : "";
        if (!weg && /^\d+\.\d+\.\d+$/.test(f)) setNeu(f !== FASSUNG ? f : "");
      } catch { /* ohne Netz: kein Fähnchen */ }
    };
    void pruefen();
    const sicht = () => { if (document.visibilityState === "visible") void pruefen(); };
    document.addEventListener("visibilitychange", sicht);
    const takt = setInterval(pruefen, 60 * 60 * 1000);
    return () => { weg = true; document.removeEventListener("visibilitychange", sicht); clearInterval(takt); };
  }, []);
  return neu;
}

// Update-Fähnchen der App (Datei-Organizer Pro): still beim Start, beim Zurückholen, höchstens stündlich (src/nativ.ts).
// Tipp auf Fähnchen oder Fassung lädt direkt und öffnet Androids Installieren-Fenster; aktuell → kurze Meldung; ohne Netz → still.
function useNativesUpdate() {
  const api = useMemo(() => nativeUpdates(), []);
  const [neu, setNeu] = useState("");
  const [prozent, setProzent] = useState<number | null>(null);
  const [hinweis, setHinweis] = useState("");
  useEffect(() => {
    if (!api) return;
    let weg = false;
    const still = async () => { const v = await stillPruefen(api, FASSUNG); if (!weg && v !== null) setNeu(v); };
    const start = setTimeout(() => void still(), 2500);
    const sicht = () => { if (document.visibilityState === "visible") void still(); };
    document.addEventListener("visibilitychange", sicht);
    const takt = setInterval(still, 15 * 60 * 1000);
    return () => { weg = true; clearTimeout(start); document.removeEventListener("visibilitychange", sicht); clearInterval(takt); };
  }, [api]);
  useEffect(() => { if (!hinweis) return; const t = setTimeout(() => setHinweis(""), 4500); return () => clearTimeout(t); }, [hinweis]);
  const laden = useCallback(async () => {
    if (!api || prozent !== null) return;
    setProzent(0);
    try { const satz = await direktLaden(api, FASSUNG, setProzent); if (satz) setHinweis(satz); if (/^Aktuelle Fassung/.test(satz)) setNeu(""); }
    finally { setProzent(null); }
  }, [api, prozent]);
  return { nativ: !!api, neu, prozent, hinweis, laden };
}

export function App() {
  const z = useOrganizer();
  const neueFassung = useNeueFassung();
  const upd = useNativesUpdate();
  useAutoBackup(z, z.geladen);
  const [seite, setSeite] = useState<SeitenId>(seiteAusHash);
  // Eigener Weg durch die Seiten: „Zurück“ in der Seitenleiste gibt es nur, wenn es in der App eine Seite davor gibt (verlässt die App nie).
  // Ein Wechsel auf die Seite davor – auch über die Zurück-Taste des Geräts – nimmt den letzten Schritt wieder weg.
  const weg = useRef<string[]>([seiteAusHash()]);
  const [schritte, setSchritte] = useState(0);
  useEffect(() => { const f = () => {
    const s = seiteAusHash(), w = weg.current;
    if (w.length > 1 && w[w.length - 2] === s) w.pop(); else if (w[w.length - 1] !== s) w.push(s);
    setSchritte(w.length - 1); setSeite(s);
  }; window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  useEffect(() => { zaehlen(`seite.${seite}`); }, [seite]); // Lernbericht: welche Seiten genutzt werden (nur Zähler)
  const gehe = useCallback((s: SeitenId) => { location.hash = s; setSeite(s); window.scrollTo({ top: 0 }); }, []);
  const imRahmen = !!rahmen();
  const offen = useMemo(() => z.dateien.filter((d) => unsicherKern(d)).length, [z.dateien]); // 0.4.45: wie „unsicher“ (Art/Bereich)
  const [ziel, setZiel] = useState<FindenZiel>(null);
  // Handy (Klaus 17.11.): die runden Knöpfe des Kopfs stecken hinter einem Pfeil, damit der Kopf zwei Zeilen hoch bleibt.
  const [mehr, setMehr] = useState(false);
  const installBar = useSyncExternalStore(installHoeren, installMoeglich);
  const offenZumDruck = useSyncExternalStore(druckZielHoeren, druckZiel), [drucktGerade, setDrucktGerade] = useState(false);
  const oeffne = useCallback((sicht: string, knoten?: string) => { setZiel({ sicht, knoten, nr: Date.now() }); gehe("finden"); }, [gehe]);
  const props = { z, gehe, oeffne, ziel };
  // Stapel, die beim letzten Mal im Hintergrund warteten (App geschlossen): ihre PDFs kommen ungetrennt in die Liste – nichts geht verloren.
  const zRef = useRef(z); zRef.current = z;
  useEffect(() => { if (z.geladen) void stapelOffenNachholen(zRef.current); }, [z.geladen]);
  // Im Rahmen: Fortschritt an die Hülle (R6: je Vorgang ein benannter Balken); ohne Haken passiert nichts.
  // Ein Vorgang je Art: Einlesen, Übergeben, gemerkter Stand – jeder mit eigenem Namen (R6).
  const vorgang = useRef("");
  useEffect(() => { const f = z.fortschritt, id = f ? `do-${f.phase}` : "";
    if (vorgang.current && vorgang.current !== id) rahmenVorgang(vorgang.current, null);
    vorgang.current = id; if (f) rahmenVorgang(id, { text: ladeText(f) + (f.wartet ? ` · ${f.wartet}` : ""), wert: f.fertig, max: f.gesamt || undefined }); }, [z.fortschritt]);
  // Leiste oben einklappbar (Klaus 18.11.2026, Organizer in der Privaten Akte: „die Navi-Leiste mit einem Klick einklappbar; im Handyformat
  // nur das Flying Widget“). Nur im Rahmen einer anderen App: ab Werk am Handy (unter 700 px) zu – die Seiten stehen in der Seitenleiste –,
  // am breiten Bildschirm offen; die eigene Wahl wird gemerkt (`do-nav-zu`). Zu: nur ein kleiner Pfeil oben rechts holt die Leiste zurück.
  const [navZu, setNavZuRoh] = useState(() => { if (!imRahmen) return false; try { const w = localStorage.getItem("do-nav-zu"); if (w === "1" || w === "0") return w === "1"; } catch { /* Werkseinstellung */ } return window.innerWidth < 700; });
  const setNavZu = (zu: boolean) => { setNavZuRoh(zu); setMehr(false); try { localStorage.setItem("do-nav-zu", zu ? "1" : "0"); } catch { /* gilt bis zum Neuladen */ } };
  return <div className={`app-shell${imRahmen ? " im-rahmen" : ""}${navZu ? " nav-zu" : ""}`} data-im-rahmen={imRahmen || undefined}>
    {navZu && <button type="button" className="nav-auf" aria-label="Leiste oben zeigen" title="Leiste oben zeigen" data-nav-auf onClick={() => setNavZu(false)}><ChevronDown size={18}/></button>}
    <header className="site-header" ref={kopfMessen}>
      <div className="masthead">
        <div className="marke" data-variante={APP_VARIANTE}>
        <button type="button" className="site-brand" onClick={() => gehe("ordner")} aria-label={`${APP_NAME} – zum Ordner`}>
          <span className={`brand-symbol ${APP_VARIANTE === "Basic" ? "basic" : ""}`} data-kopf-symbol={APP_VARIANTE}><FolderTree size={24}/></span>
          <span><strong data-app-name>Datei-Organizer <span className="variante">{APP_VARIANTE}</span></strong></span>
        </button>
        {/* Klaus 16.11.: Fassung (Link fürs Update) und Fähnchen beim Namen; seit 17.11. flach unter dem Namen (`.marke`). */}
        <div className="fassung-platz" data-fassung-platz>
          {upd.nativ && upd.neu && <button type="button" className="update-fahne" data-update-fahne data-nativ title={`Update ${upd.neu} steht bereit. Antippen lädt und installiert.`} onClick={() => void upd.laden()}><Download size={14}/>{upd.prozent !== null ? `Lädt ${upd.prozent} %` : `Update ${upd.neu}`}</button>}
          {upd.nativ && <button type="button" className="fassung-knopf" data-fassung-knopf title="Fassung – antippen sucht ein Update und installiert es" onClick={() => void upd.laden()}>{upd.prozent !== null && !upd.neu ? `${upd.prozent} %` : `V ${FASSUNG}`}</button>}
          {/* Web-App (Klaus 17.11.: unter dem Namen kein langer Text, nur die Nummer als Knopf): antippen holt die neueste Fassung. */}
          {!upd.nativ && <button type="button" className="fassung-knopf" data-fassung-knopf title="Aktualisieren" onClick={() => void aktualisieren(!!z.fortschritt && z.fortschritt.phase !== "stand")}>V {FASSUNG}</button>}
          {!upd.nativ && installBar && <button type="button" className="fassung-knopf install-knopf" data-installieren title="Als App installieren" onClick={() => void installieren()}><Download size={12}/>Installieren</button>}
          {neueFassung && <button type="button" className="update-fahne" data-update-fahne title={`Fassung ${neueFassung} steht bereit. Tippen aktualisiert; die Sortierung bleibt gemerkt.`} onClick={() => void aktualisieren(!!z.fortschritt && z.fortschritt.phase !== "stand")}><RefreshCw size={14}/>Update {neueFassung}</button>}
        </div>
        </div>
        <div className={`header-actions ${mehr ? "offen" : ""}`} data-kopf-knoepfe onClick={() => setMehr(false)}>
          {(() => { const pille = z.fortschritt && z.fortschritt.phase !== "stand" ? "Wird geladen …" : z.ordnerName ? `${z.ordnerName} · ${z.dateien.length}` : "Kein Ordner";
            // aria-label = sichtbarer Text: Android liest sonst nur den Tooltip (Name ohne Anzahl) – Vorleser und Emulator-Probe der APK.
            // Ohne Ordner keine Pille (Klaus 17.11.: „man merkt ja, ob man keinen Ordner drin hat“).
            return pille === "Kein Ordner" ? null : <span className={`ordner-pill ${z.ordnerName ? "verbunden" : ""}`} data-ordner-pill title={z.ordnerName} aria-label={pille}>{pille}</span>; })()}
          {/* Drucker (Klaus 17.11., zuerst nur Web-App): druckt die gerade geöffnete Datei über das Druckfenster des Geräts; ohne offene Datei ausgegraut. */}
          {!istNativ() && <button type="button" className="info-knopf" aria-label={offenZumDruck ? `Drucken: ${offenZumDruck.name}` : "Drucken"} title={offenZumDruck ? `Drucken: ${offenZumDruck.name}` : "Drucken"} data-drucken disabled={drucktGerade}
            onClick={() => { const zi = offenZumDruck; if (!zi) { window.print(); return; } /* ohne offene Datei: die Seite, wie sie ist (Klaus 17.11.) */ setDrucktGerade(true); void drucken(zi).then((f) => { if (f) z.setMeldung({ text: f, art: "halt" }); }).finally(() => setDrucktGerade(false)); }}><Printer size={18}/></button>}
          <button type="button" className="info-knopf" aria-label="Aktualisieren" title="Aktualisieren: App neu laden (neueste Fassung). Die Sortierung bleibt gemerkt." data-aktualisieren onClick={() => void aktualisieren(!!z.fortschritt && z.fortschritt.phase !== "stand")}><RefreshCw size={18}/></button>
          {EINSTELLUNGEN_DA && <button type="button" className={`info-knopf ${seite === "einstellungen" ? "aktiv" : ""}`} aria-label="Einstellungen" title="Einstellungen: Backup, Spracherkennung, Mikrofon, Pro-Tresor, Arbeitsordner" onClick={() => gehe("einstellungen")} data-einstellungen-knopf><Settings size={18}/></button>}
          <button type="button" className={`info-knopf ${seite === "landkarte" ? "aktiv" : ""}`} aria-label="Landkarte und Dashboard" title="Landkarte und Dashboard: was sortiert wurde, wohin es geht, wie die App arbeitet" onClick={() => gehe("landkarte")} data-landkarte-knopf><KarteSymbol size={18}/></button>
          <a className="info-knopf" href="discovery.html" aria-label="Discovery" title="Discovery: so wurde der Sortier-Kern trainiert – Test-Welten, Kugeln, Filme mit Ton" data-discovery-knopf><Telescope size={18}/></a>
          <button type="button" className="info-knopf" aria-label="Suchen" onClick={() => gehe("finden")}><Search size={18}/></button>
        </div>
        <button type="button" className={`info-knopf mehr-knopf ${mehr ? "aktiv" : ""}`} aria-label="Weitere Knöpfe" aria-expanded={mehr} title="Weitere Knöpfe" data-mehr-knopf onClick={() => setMehr(!mehr)}><ChevronDown size={18}/></button>
        {imRahmen && <button type="button" className="info-knopf nav-zu-knopf" aria-label="Leiste einklappen" title="Leiste einklappen" data-nav-klapp onClick={() => setNavZu(true)}><ChevronUp size={18}/></button>}
      </div>
      <nav className="main-navigation" aria-label="Bereiche">
        {SEITEN.map((s) => <button key={s.id} type="button" className={seite === s.id ? "active" : ""} aria-current={seite === s.id ? "page" : undefined} onClick={() => gehe(s.id)} data-nav={s.id}>
          <s.symbol size={16}/>{s.name}{s.id === "sortieren" && offen > 0 && <span className="zahl" aria-label={`${offen} bitte prüfen`}>{offen}</span>}
        </button>)}
      </nav>
      {seite !== "ordner" && !rahmen()?.fortschritt && (seite !== "akte" || z.fortschritt?.phase !== "uebergeben") && <Ladebalken f={z.fortschritt} oben abbrechen={z.uebergabeAbbrechen}/>}
      <AblageZeile z={z}/>
    </header>
    {upd.hinweis && <div className="update-meldung" role="status" data-update-meldung>{upd.hinweis}</div>}
    <main className="site-main" id="inhalt">
      {z.alterOrdner && <p className="meldung alter-ordner" role="status" data-alter-ordner>Im alten Arbeitsordner „{arbeitAnzeige(z.alterOrdner.a)}“ {z.alterOrdner.neu.length === 1 ? "steht 1 Datei, die" : `stehen ${z.alterOrdner.neu.length} Dateien, die`} hier {z.alterOrdner.neu.length === 1 ? "fehlt" : "fehlen"}. <button type="button" className="button klein" onClick={() => void z.alterOrdnerFertig(true)} data-alter-ordner-ja>Dazulegen</button> <button type="button" className="text-link" onClick={() => void z.alterOrdnerFertig(false)} data-alter-ordner-nein>Nicht nötig</button>{" "}
        <Info titel="Alter Arbeitsordner" punkte={["Nach „In den Tresor umziehen“ schrieb die App bis 0.4.50 manchmal noch in den alten Ordner. Was dort steht und hier fehlt, kannst du jetzt dazulegen.", "Darunter kann auch sein, was du inzwischen übergeben oder selbst entfernt hast.", "Nichts wird überschrieben oder gelöscht. Das Original liest du bei Bedarf über seinen Ordner neu ein."]}/></p>}
      <PdfWarnung/>
      <TresorBefund/>
      {z.speicherVoll && <p className="meldung fehler" role="alert" data-speicher-voll>Die Liste ließ sich nicht speichern (Speicher voll?). Nicht schließen: unter „Ordner“ Speicher freigeben oder ein Backup machen – sonst fehlt danach das Letzte.</p>}
      {z.arbeitFehlt && seite !== "einstellungen" && <p className="meldung fehler arbeit-fehlt" role="alert" data-arbeit-fehlt-leiste>{z.arbeitFehlt} <button type="button" className="text-link" onClick={() => { einstOeffnen("arbeit"); gehe("einstellungen"); }}>Arbeitsordner wählen ›</button></p>}
      {/* Erste Schritte (0.4.36, wie Familienakte und Private Akte): oben auf der Startseite, nur ohne Rahmen. */}
      {seite === "ordner" && sicherungDa() && z.geladen && <EinrichtenLeiste z={z} gehe={gehe}/>}
      <StapelMeldung z={z} gehe={gehe}/>
      <TitelAngebotKarte z={z} seite={seite}/>
      <VorbildAngebotKarte z={z}/>
      {z.namenAngebot && <NamenNeu key={z.namenAngebot.join("|")} z={z} pfade={z.namenAngebot} angebot fertig={z.namenAngebotWeg}/>}
      {seite !== "sortieren" && <SammelErgebnis z={z} seite={seite}/>}
      {seite === "ordner" && <OrdnerSeite {...props}/>}
      {seite === "sortieren" && <SortierenSeite {...props}/>}
      {seite === "finden" && <FindenSeite {...props}/>}
      {seite === "verlauf" && <VerlaufSeite {...props}/>}
      {seite === "akte" && <AkteSeite {...props}/>}
      {seite === "hilfe" && <HilfeSeite {...props}/>}
      {seite === "landkarte" && <LandkarteSeite {...props}/>}
      {seite === "einstellungen" && <EinstellungenSeite {...props}/>}
    </main>
    {sicherungDa() && <SchliessenFrage z={z} gehe={gehe}/>}
    <StapelFenster z={z}/>
    <NachtlaufWeiter z={z}/>
    <Seitenleiste seite={seite} seiten={SEITEN} gehe={gehe} fassung={FASSUNG} zurueck={schritte > 0 ? () => history.back() : undefined} recht={() => { einstOeffnen("recht"); gehe("einstellungen"); }}/>
    <DokumentHuelle z={z}/>
  </div>;
}
