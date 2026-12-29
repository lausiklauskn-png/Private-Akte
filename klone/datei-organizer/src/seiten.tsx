import { innenKurz } from "../lib/innen.ts";
import { NeuAuswerten, NeuAuswertenErgebnis } from "./neu-auswerten.tsx";
import { ausZiehen } from "./quellen.ts";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Archive, CaseSensitive, Scissors, Camera, Play, RefreshCw, Sparkles, Check, Circle, Download, File, FileImage, FileText, FolderOpen, FolderTree, Highlighter, HelpCircle, History, Scale, ListChecks, Mail, Lock, Pencil, Plus, Eye, RotateCcw, Search, Settings, Share2, Trash2, Upload, ShieldAlert, Smartphone, Monitor, Undo2, X, ArrowDown, ArrowUp, ChevronDown, ChevronUp, ChevronRight, Mic, ScanLine } from "lucide-react";
import { diktatWeg } from "./diktat";
import { SpracherkennungGruppe } from "./spracherkennung.tsx";
import { srErkennung, srHier, srWeiter } from "./sr-zustand.ts";
import type { Datei, FeldName } from "../lib/typen.ts";
import { STUFEN, offeneFelder, offeneNebenfelder, gesperrt, istUnsicher, unsicherKern } from "../lib/siebe.ts";
import { ALLE_BEHALTEN } from "../lib/einlesen.ts";
import { SICHTEN, baum, dateienUnter, suche, type BaumKnoten } from "../lib/sichten.ts";
import { KATEGORIEN, FOTOS, UNKLAR } from "../lib/kategorien.ts";
import { SCHRIFTSTUECKE, dringlichkeit } from "../lib/erkennen.ts";
import { offeneFuerNummer } from "../lib/archivnummer.ts";
import { stichprobe, anteilText } from "../lib/stichprobe.ts";
import { deutsch, kurzfassung, INDEX_DATEI } from "../lib/index-format.ts";
import { verlaufOrdnen, type VerlaufOrdnung } from "./verlauf.ts";
import { Ablaufbild, AlleHaken, Schnellwahl, TippPunkte, useTipp, FesterBaum, Info, KurzWort, Mehr, OrdnerBaum, Seitentitel, type Schritt } from "./ui.tsx";
import { testordnerDa, ausAuswahl, nativGemerkt, nativPlattform, nativVergessen, nativSpeichernMoeglich, nativWaehlen, nativWieder, nativerOrdner, ordnerWaehlen, ordnerWahlMoeglich, testOrdner, type GemerkterOrdner } from "./quellen.ts";
import { FASSUNG, heute, Ladebalken, type AppZustand, type FindenZiel, type SeitenId } from "./app.tsx";
import { SammelBearbeiten, SammelErgebnis } from "./sammel.tsx";
import { rahmen, aktePartner, AKTE_ADRESSE } from "./rahmen.ts";
import { fuerDraussen } from "./weitergeben.ts";
import { TresorZeile } from "./tresor-befund.tsx";
import { tresorPlugin, tresorStand, tresorVerbinden, tresorZiel, TRESOR_ZIELE, TRESOR_ZIEL_LISTE, mitArtikel, type TresorZustand } from "./pro-tresor.ts";
import { druckZielSetzen, druckZielWeg } from "./drucken.ts";
import { kiKnopfText, KiSortierenKarte, kiNurSetzen, kiWahlSetzen } from "./ki-sortieren.tsx";
import { lernberichtBauen, lernzaehlerZuruecksetzen, zaehlen } from "./lernbericht.ts";
import { Rechtstexte } from "./rechtstexte.tsx";
import { EinstListe, einstOeffnen, type Abschnitt, type EinstStand } from "./einstellungen-liste.tsx";
import { BackupKarte, backupStand, sicherungDa } from "./sicherung.tsx";
import { stapelPruefenOeffnen, stapelNeu } from "./stapel-fenster.tsx";
import { SCHLECHT } from "./text-neu.ts";
import { Aktiv } from "../stapel-werkzeug/aktiv.tsx";
import { bittePruefen, LAUF_GESPERRT, useLaufAktiv, useStartet, NachtlaufZeile, nachtMoeglich, nachtStarten, uebergabeLaeuft, pruefGruende, uebrig, useNacht } from "./nachtlauf.tsx";
const AUTO_ERKLAERT = "Einlesen, Trennen, Texterkennung, Benennen und Einordnen – ohne Rückfragen. Danach prüfst du hier und übergibst mit einem Klick an die Akte.";
import { kopienStand, mb as mbKopie } from "./datei-speicher.ts";
import { dokumentOeffnen } from "./dokument.tsx";
import { entwurfHolen, entwurfMerken, useFormular, useFormularId, formularSetzen } from "./formular.ts";
import { Abschluss, ZielZeile, fuerUebergabe, zielGrund, gesiebt, hakenGilt, istFertig, offenFuerKi, istUnsicherFeld, zuBestaetigen, rahmenName, type AkteFeld } from "./ziel.tsx";
import { anzeigeName } from "../lib/personen.ts";
import { inWort } from "./zustellung.ts";
import { NeuTrennen, neuTrennenMoeglich, VerwaisteBriefe } from "./neu-trennen.tsx";
import { ungenau } from "../lib/ungenau.ts";
import { istTabellenkopf, nieAbsender } from "../lib/erkennen.ts";
import { istKontoauszug, zeitraumLesen, zeitraumText } from "../lib/namen.ts";
import { NamenErgebnis, NamenNeu } from "./namen-neu.tsx";
import { titelSchlecht } from "../stapel-werkzeug/kern/lesbar.ts";
import { absenderKurz, listenName, mitDokumentEndung, nameHinweis, namensVorschlag, ohneEndung as anzeige } from "./namens-vorschlag.ts";
import { istEigenerName } from "../lib/ich.ts";
import { centAus, centText, hauptRolle, rolleAnzeige } from "../lib/betraege.ts";
import { ordnerInhaltWaehlen } from "./ordner-wahl.ts";
import { leseWahlAbo, lesartJetzt, lesartSetzen, textNutzenJetzt, textNutzenSetzen } from "./lese-wahl.ts";
import { genauAusfall, genauAusfallAbo, LESEKERN_LIZENZ, leserWaehlen, leserWahl, vorgabe as leserVorgabe, type LeserWahl } from "./lesekern.ts";
import { fotoAufbereiten, scanDatei, scanFreigeben, scanSpeichern, type ScanSeite } from "./scan.ts";
import { amArbeitsplatz, ARBEIT, arbeitAnzeige, arbeitFrei, arbeitMoeglich, FAMILY, leistungText, mbText, TEXT_IM_SPEICHER } from "./arbeit.ts";

export type P = { z: AppZustand; gehe: (s: SeitenId) => void; oeffne?: (sicht: string, knoten?: string) => void; ziel?: FindenZiel };

export const FELD_NAMEN: Record<FeldName, string> = { schriftstueck: "Art", kategorie: "Bereich", absender: "Absender", betrifft: "Person (betrifft)", datum: "Datum", frist: "Frist" };
/** Namen der sieben Felder, die die Familienakte prüft (mit Betrag). */
export const AKTE_NAMEN: Record<AkteFeld, string> = { ...FELD_NAMEN, betrag: "Betrag" };
export const AUSWAHL: Partial<Record<FeldName, string[]>> = { kategorie: [...KATEGORIEN, FOTOS, UNKLAR], schriftstueck: [...SCHRIFTSTUECKE] };

// Eigene Kategorien (Klaus 16.11.): überall, wo ein Bereich gewählt wird, steht am Ende „Neue Kategorie erstellen“. Der Name wird
// auf diesem Gerät gemerkt und steht danach in jeder Liste; im Index reist er als Bereich der Datei mit, die Familienakte schlägt
// ihn dort als neuen Lebensbereich vor (lib/organizer-uebernahme.ts dort).
const EIGENE_SCHLUESSEL = "do-eigene-kategorien", NEU = "\u0001neu";
export const kategorieName = (v: string) => v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
export function eigeneKategorien(): string[] {
  try { const l = JSON.parse(localStorage.getItem(EIGENE_SCHLUESSEL) || "[]"); return Array.isArray(l) ? l.filter((x): x is string => typeof x === "string" && !!x).slice(0, 50) : []; } catch { return []; }
}
function kategorieMerken(name: string) {
  const n = kategorieName(name); if (!n || (AUSWAHL.kategorie || []).includes(n)) return;
  const l = eigeneKategorien(); if (l.some((x) => x.toLocaleLowerCase("de") === n.toLocaleLowerCase("de"))) return;
  zaehlen("kategorie.neu");
  try { localStorage.setItem(EIGENE_SCHLUESSEL, JSON.stringify([...l, n].slice(-50))); } catch { /* ohne Speicher: gilt nur für diese Datei */ }
}
/** Übernehmen mit Merken: ein neuer Bereich steht danach in jeder Liste. */
function uebernimm(z: AppZustand, pfad: string, feld: FeldName, wert: string) {
  const w = feld === "kategorie" ? kategorieName(wert) : wert.trim();
  if (!w) return;
  if (feld === "kategorie") kategorieMerken(w);
  z.aendern(pfad, feld, w);
}
/** Auswahl eines Werts: Liste (Bereich, Art) oder freies Feld; beim Bereich als letzter Eintrag „Neue Kategorie erstellen“. */
/** Personen, die im Bestand schon vorkommen (Vorschläge beim Feld „Person“, Klaus 28.11.). */
function personen(z: AppZustand): string[] {
  return [...new Set(z.dateien.flatMap((d) => (d.felder.betrifft?.wert || "").split(/\s*[,;]\s*/)).map((n) => (n.trim() ? anzeigeName(n.trim()) : "")).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de")); // 0.4.62: jede Person einmal, mit ihrem Anzeigenamen
}
function WertWahl({ feld, wert, setWert, namen }: { feld: FeldName; wert: string; setWert: (w: string) => void; namen?: string[] }) {
  const fest = AUSWAHL[feld];
  const [neu, setNeu] = useState(false);
  useEffect(() => setNeu(false), [feld]);
  if (!fest) return <>
    <input value={wert} onChange={(e) => setWert(e.target.value)} aria-label={FELD_NAMEN[feld]} type={feld === "datum" || feld === "frist" ? "date" : "text"} placeholder={feld === "betrifft" ? "Name der Person" : undefined} title={feld === "betrifft" && !rahmen() ? "Andere Schreibweise in Briefen? Mit „/“ dahinter: Mara Testfeld / Mara Testfeldt" : undefined} list={namen?.length ? "personen-liste" : undefined} data-wert className="wert-feld"/>
    {namen?.length ? <datalist id="personen-liste">{namen.map((n) => <option key={n} value={n}/>)}</datalist> : null}
  </>;
  const liste = feld === "kategorie" ? [...fest, ...eigeneKategorien().filter((k) => !fest.includes(k))] : fest;
  if (neu) return <span className="neue-kategorie">
    <input autoFocus value={wert} maxLength={60} onChange={(e) => setWert(e.target.value)} aria-label="Name der neuen Kategorie" placeholder="Name der neuen Kategorie" data-neue-kategorie className="wert-feld"/>
    <button type="button" className="text-link" onClick={() => { setNeu(false); setWert(""); }}>Liste</button>
  </span>;
  const wahl = <select value={wert} onChange={(e) => { if (e.target.value === NEU) { setNeu(true); setWert(""); } else setWert(e.target.value); }} aria-label={FELD_NAMEN[feld]} data-wert>
    {!liste.includes(wert) && <option value={wert}>{wert || "–"}</option>}{liste.map((k) => <option key={k}>{k}</option>)}
    {feld === "kategorie" && <option value={NEU} data-neu-option>+ Neue Kategorie erstellen …</option>}
  </select>;
  // Klaus 16.11.: „Unklar“ in der Liste ist keine neue Kategorie – darum zusätzlich ein eigener, sichtbarer Knopf.
  return feld !== "kategorie" ? wahl : <>{wahl}<button type="button" className="button klein" onClick={() => { setNeu(true); setWert(""); }} title="Eigene Kategorie anlegen" data-neue-kategorie-knopf><Plus size={15}/>Neue Kategorie</button></>;
}
/** 0.4.45 (HS4/Klaus 17.12.): „unsicher“ = Art oder Bereich offen. Offener Absender/Person steht als Hinweis an der Zeile (`NebenOffen`). */
export const offenBei = (d: Datei) => offenFuerKi(d) && unsicherKern(d); // Bestätigtes (Haken) ist nie „unsicher“ (HS4/Klaus 17.12. 05:54)
const NEBEN_WORT: Record<string, string> = { absender: "Absender?", betrifft: "Person?" };
/** Kleine Hinweise „Absender?“/„Person?“ an der Zeile – offen, aber die Datei ist nicht „unsicher“. */
/** Kein lesbarer Text (HS4/Klaus 17.12.: 32-MB-Scan, still ohne Text) – an Zeile und Steckbrief mit „Jetzt lesen“. */
export const ohneTextDatei = (d: Datei) => !d.auffaellig && (d.volltext || d.kopfText || "").trim().length <= 20 && /^(pdf|bild)$/.test(d.art || "");
export function NebenOffen({ d }: { d: Datei }) {
  const f = hakenGilt(d) ? [] : offeneNebenfelder(d); const ohne = ohneTextDatei(d); if (!f.length && !ohne) return null; // Haken = alle Felder bestätigt
  return <span className="neben-offen">{ohne && <span className="chip leise-chip text-fehlt-chip" title={`Text nicht gelesen${d.textGrund ? ` – ${d.textGrund}` : ""}. Auge › „Jetzt lesen“`} data-text-fehlt-zeile>Text?</span>}{f.map((x) => <span key={x} className="chip leise-chip" title={`${x === "betrifft" ? "Person" : "Absender"} noch offen – Stift zum Bestätigen oder Ändern`} data-offen-feld={x}>{NEBEN_WORT[x] || `${x}?`}</span>)}</span>;
}

/** Belegung der Kopien im Gerätespeicher (0.4.42): Zahl, Größe, Grenze – eine kleine Zeile, Erklärung hinter ⓘ. */
function KopienStand({ z }: { z: AppZustand }) {
  const [s, setS] = useState<{ zahl: number; bytes: number; grenze: number } | null>(null);
  useEffect(() => { let aus = false; const t = setTimeout(() => void kopienStand().then((x) => { if (!aus) setS(x); }), 600); return () => { aus = true; clearTimeout(t); }; }, [z.dateien, z.kopienTakt]);
  const [frei, setFrei] = useState(false);
  if (!s?.zahl) return null;
  // 2.28.121 (HS2 A4): solange etwas gemerkt ist, steht hier „Freigeben“ – auch wenn die Liste schon leer ist (verwaiste Kopien).
  const freigeben = async () => {
    setFrei(true);
    try {
      const v = await z.speicherFreigeben(true);
      if (!v.bytes) return; // nichts frei zu geben bzw. abgelehnt (die Meldung sagt warum)
      const frage = v.verlieren.length ? `${mbKopie(v.bytes)} freigeben? ${v.verlieren.length} ${v.verlieren.length === 1 ? "Datei lag" : "Dateien lagen"} nur hier und ${v.verlieren.length === 1 ? "kommt" : "kommen"} dabei aus der Liste. Die Originale bleiben, wo sie waren.`
        : `${mbKopie(v.bytes)} freigeben? Alles in der Liste bleibt lesbar (aus dem gewählten Ordner).`;
      if (confirm(frage)) await z.speicherFreigeben(false);
    } finally { setFrei(false); }
  };
  return <p className="status-zeile" data-kopien-stand>In der App gemerkt: {s.zahl} {s.zahl === 1 ? "Datei" : "Dateien"} · {mbKopie(s.bytes)} von {mbKopie(s.grenze)}
    <button type="button" className="text-link" disabled={frei} onClick={() => void freigeben()} data-kopien-freigeben>{frei ? "Gibt frei …" : "Freigeben"}</button>
    <Info titel="In der App gemerkt" punkte={["Einzeln gewählte, hineingezogene und geteilte Dateien liegen als Kopie in der App – sie bleiben lesbar, auch nach einem Neustart, bis sie übergeben oder entfernt sind.", "Aus einem gewählten Ordner wird nichts kopiert: den öffnet die App wieder. Getrennte Briefe liegen dort im Unterordner „_Organizer-Arbeit“, wo der Ordner beschreibbar ist.", `Höchstens ${mbKopie(s.grenze)} zusammen. „Freigeben“ macht den Platz wieder frei.`]}/></p>;
}

function Meldung({ z }: P) {
  if (!z.meldung) return null;
  return <p className={`meldung ${z.meldung.art || ""}`} role="status" data-meldung>{z.meldung.text}</p>;
}

function DateiSymbol({ d }: { d: Datei }) {
  if (d.auffaellig) return <ShieldAlert size={18} className="ico" color="#b42318"/>;
  if (d.art === "bild") return <FileImage size={18} className="ico"/>;
  if (d.art === "email") return <Mail size={18} className="ico"/>;
  if (d.art === "pdf" || d.art === "text" || d.art === "office") return <FileText size={18} className="ico"/>;
  return <File size={18} className="ico"/>;
}

const AEHNLICH_WORT: Record<NonNullable<Datei["aehnlich"]>["art"], string> = { fassung: "ältere Fassung", inhalt: "gleicher Text", beleg: "gleicher Beleg", foto: "gleiches Foto", name: "gleicher Name" };

function Zustand({ d }: { d: Datei }) {
  if (d.auffaellig) return <span className="badge warn">gesperrt</span>;
  if (d.doppeltVon) return <span className="badge">doppelt</span>;
  if (d.inAkte) return <span className={`badge${d.inAkte.art === "aehnlich" ? " pruefen" : ""}`} title={d.inAkte.grund} data-in-akte={d.inAkte.art}>{d.inAkte.art === "gleich" ? "schon in der Akte" : "ähnlich wie in der Akte"}</span>;
  if (d.aehnlich) return <span className="badge pruefen" title={d.aehnlich.grund} data-aehnlich={d.aehnlich.art}>{AEHNLICH_WORT[d.aehnlich.art]}</span>;
  if (d.archivnummer) return <span className="badge gut">{d.archivnummer}</span>;
  if (offenBei(d)) return <span className="badge pruefen">unsicher</span>;
  if (d.stufe >= 5) return <span className="badge gut">fertig</span>;
  return <span className="badge">Sieb {d.stufe}</span>;
}

// ---------------- Ordner ----------------
const SD_BAUM = { titel: "SD-Karte", kinder: [
  { titel: FAMILY, unter: "dein Arbeitsplatz: Pro-Tresor aller Pro-Apps", kinder: [
    { titel: ARBEIT, unter: "Liste und Sortierung – legt der Organizer selbst an" },
    { titel: "Tresorordner, Fächer", unter: "verschlüsselt, gehört dem Tresor" },
  ] },
  { titel: "Datei-Organizer", unter: "deine Dateien zum Sortieren – diesen Ordner wählen", kinder: [
    { titel: "Eingang", unter: "Scanner, Handy, Mail-Anhänge – alles durcheinander" },
    { titel: INDEX_DATEI, unter: "schreibt der Organizer, sonst nichts" },
  ] },
] };

/**
 * Arbeitsplatz (Klaus 14.11.: „nur aufs Laufwerk gehen“; 03.12.2026 „Ein Arbeitsplatz, zwei Fragen“): der Nutzer wählt nur den Speicher,
 * der Arbeitsordner liegt im Pro-Tresor (bzw. „Family_Projekt_de“). Liegt er noch woanders: ruhiger Hinweis mit „In den Tresor umziehen“.
 */
function ArbeitKarte({ z, laeuft, los }: { z: AppZustand; laeuft: boolean; los: (f: () => Promise<unknown>) => Promise<void> }) {
  const [frei, setFrei] = useState<number | null>(null);
  useEffect(() => { let weg = false; if (z.arbeit && !z.arbeitFehlt) void arbeitFrei(z.arbeit).then((f) => { if (!weg) setFrei(f); }); else setFrei(null); return () => { weg = true; }; }, [z.arbeit, z.arbeitFehlt, z.dateien.length]);
  const amPc = nativPlattform() === "windows";
  const draussen = !!z.arbeit && !z.arbeitFehlt && !amArbeitsplatz(z.arbeit);
  return <section className="einstellungen" data-arbeitsordner>
    <div className="card-heading"><h3>Arbeitsplatz – wo arbeitest du?</h3>
      <Info titel="Arbeitsplatz" punkte={[
        `Ein Gerät, ein Arbeitsplatz. Du wählst nur den Speicher (${amPc ? "z. B. Laufwerk D:" : "SD-Karte oder Gerätespeicher"}) – nie einen Ordner.`,
        `Die App findet darin den Pro-Tresor („${FAMILY}“) oder legt ihn als Ordner an. Darin entsteht ihr eigener Ordner „${ARBEIT}“: nur der Organizer schreibt hinein, die Fächer des Tresors bleiben unberührt.`,
        "Liste, Texte und Sortierung liegen dort statt im App-Speicher. Deinstallieren oder neu installieren verliert nichts: Speicher wieder wählen, der Stand ist da.",
        "Kopien gehören auf einen anderen Datenträger: dafür ist das Backup da (Einstellungen › Backup). Von Gerät zu Gerät geht es über das Backup.",
        `Schlank: im Speicher nur die ersten ${TEXT_IM_SPEICHER.toLocaleString("de-DE")} Zeichen langer Texte, der ganze Text liegt im Arbeitsordner.`,
      ]}/></div>
    {z.arbeit
      ? <p data-arbeit-pfad>{z.arbeitFehlt ? <span className="badge warn">{z.arbeitFehlt}</span> : <>Arbeitsplatz: <b>{arbeitAnzeige(z.arbeit)}</b>{frei !== null && <span className="leise"> · frei {mbText(frei)}</span>}</>}</p>
      : <p className="leise">Noch keiner – die App speichert im App-Speicher.</p>}
    {draussen && <p className="leise" data-arbeit-umziehen-hinweis>Der Arbeitsordner liegt noch außerhalb des Pro-Tresors.{" "}
      <Info titel="In den Tresor umziehen" punkte={[
        "Du wählst den Speicher, auf dem dein Pro-Tresor liegt. Die App kopiert alles dorthin und prüft jede Datei – erst dann arbeitet sie am neuen Platz.",
        `Der alte Ordner „${arbeitAnzeige(z.arbeit!)}“ bleibt liegen, bis du ihn selbst löschst.`,
        "Liegt am neuen Platz schon ein anderer Stand, wird nichts überschrieben.",
      ]}/></p>}
    <div className="button-row">
      {draussen && <button type="button" className="button primary" disabled={laeuft} data-arbeit-umziehen onClick={() => los(() => z.arbeitInDenTresor())}>In den Tresor umziehen</button>}
      <button type="button" className={`button ${z.arbeit ? "" : "primary"}`} disabled={laeuft} data-arbeit-waehlen onClick={() => los(() => z.arbeitEinrichten())}>{amPc ? <Monitor size={18}/> : <Smartphone size={18}/>}{z.arbeit ? <KurzWort lang={"Anderer Speicher"} kurz={"Ändern"}/> : <KurzWort lang={"Speicher wählen"} kurz={"Wählen"}/>}</button>
      {z.arbeit && <button type="button" className="text-link" disabled={laeuft} data-arbeit-aus onClick={() => z.arbeitAus()}>Nicht mehr nutzen</button>}
    </div>
    <p className="leise" data-leistung>{leistungText(z.leistung)}.</p>
  </section>;
}

export function OrdnerSeite({ z, gehe }: P) {
  const [nurPruefen, setNurPruefen] = useState(false);
  const nacht = useNacht(), [neuTrennen, setNeuTrennen] = useState(false), [trennStart, setTrennStart] = useState<Parameters<typeof NeuTrennen>[0]["start"]>(null);
  const ordnerZahl = z.dateien.filter((d) => !d.pfad.includes(" › ")).length, dn = (n: number) => `${n} ${n === 1 ? "Datei" : "Dateien"}`; // Dateien im Ordner, ohne Mail-Anhänge (wie „101 Dateien“ danach)
  const startet = useStartet(); // 0.4.44: während des Starts kein Knopf, der Tipps schluckt – die Laufzeile zeigt „Startet …“
  const autoKnopf = !startet && !z.angefangen && !nacht?.laeuft && !z.fortschritt && !uebergabeLaeuft(z) && nachtMoeglich(z) && (!nacht || !nacht.fertig || !!nacht.geschlossen || !!z.gewaehlt);
  // Während eines Laufs: Ordnerwahl, Chip und Stapel-Fenster gesperrt, mit Grund (HS2 C11 – nie zwei Läufe, die Liste eines Laufs wird nie ersetzt)
  const aktiv = useLaufAktiv(), sperre = !!nacht?.laeuft || aktiv, sperrGrund = sperre ? LAUF_GESPERRT : undefined;
  const [sperrTipp, setSperrTipp] = useState(0); // HS4 16.12.: Tipp auf einen gesperrten Weg → kurze Zeile mit dem Grund (die Meldung leert der Lauf je Datei)
  useEffect(() => { if (!sperrTipp) return; const t = setTimeout(() => setSperrTipp(0), 4500); return () => clearTimeout(t); }, [sperrTipp]);
  // HS3 15.12.: „Testordner“ nicht, sobald ein echter Ordner gewählt ist oder läuft (dort sind keine Testdaten gemeint)
  const testDa = testordnerDa(!!rahmen()) && !z.gewaehlt && !nacht?.laeuft && !z.angefangen && z.quelleArt !== "nativ" && z.quelleArt !== "ordner";
  const dateiWahl = useRef<HTMLInputElement>(null);
  const [laeuft, setLaeuft] = useState(false);
  const los = async (f: () => Promise<unknown>) => { setLaeuft(true); try { await f(); } catch (e) { z.setMeldung({ text: (e as Error).message, art: "fehler" }); } finally { setLaeuft(false); } };
  // In der App (Android/Windows) der eigene Ordnerweg; der Browser-Ordnerweg nur ohne App (WebView2 hätte ihn auch – doppelt wäre verwirrend).
  const nativ = nativerOrdner(), pc = !nativ && ordnerWahlMoeglich(), amPc = nativPlattform() === "windows";
  // Gemerkte Ordner der App (dauerhafte Freigabe): ein Tipp liest wieder ein, ohne Auswahl-Fenster.
  const [gemerkt, setGemerkt] = useState<GemerkterOrdner[]>([]);
  useEffect(() => { if (nativ) void nativGemerkt().then(setGemerkt); }, [nativ, z.ordnerName]);
  const [ziehtDrueber, setZiehtDrueber] = useState(false);
  // Foto / Scan (Klaus 17.11.: zuerst nur in der Web-App „Basic“, nicht in der Android- und Windows-App): die Kamera des Geräts
  // macht das Bild, die Seiten sammeln sich im Scan-Kasten, „Fertig“ übernimmt sie als ein Dokument.
  const kamera = useRef<HTMLInputElement>(null);
  const nurWeb = !nativPlattform() || nativPlattform() === "web";
  // Handy/Tablet (auch im Rahmen der Familienakte-App): Ordner auf dem Gerät über den Baustein ordner-waehlen (Hülle → App → Auswahl)
  const handy = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
  const [scan, setScan] = useState<ScanSeite[]>([]);
  const [scanKopie, setScanKopie] = useState(() => { try { return localStorage.getItem("do-scan-kopie") !== "nein"; } catch { return true; } });
  const scanWeg = () => { scanFreigeben(scan); setScan([]); };
  const scanFertig = () => los(async () => {
    const f = scanDatei(scan);
    scanWeg();
    // Schreibbarer Ordner: der Scan liegt danach in dessen Unterordner „Scans“. Sonst (oder wenn das Schreiben scheitert) die Kopie.
    if (z.scanZiel && await z.scanAblegen(f)) return;
    if (scanKopie || z.scanZiel) scanSpeichern(f);
    await z.einlesenAus(ausAuswahl([f], "Scans"), z.dateien.length > 0, { direkt: true }); // ein Scan ist eine Fotoserie, kein Stapel
  });
  const zahlen = useMemo(() => ({
    gesamt: z.dateien.length, auff: z.dateien.filter((d) => d.auffaellig).length, dopp: z.dateien.filter((d) => d.doppeltVon).length, aehnl: z.dateien.filter((d) => d.aehnlich).length, akte: z.dateien.filter((d) => d.inAkte).length,
    offen: z.dateien.filter(offenBei).length, fertig: z.dateien.filter(istFertig).length,
  }), [z.dateien]);
  return <>
    <Seitentitel symbol={<FolderOpen size={24}/>} titel="Ordner" info={<Info titel="Ein Ordner für alles" punkte={[
      "Alles kommt in einen Ordner: Scans, Fotos, Mail-Anhänge, alte Dateien.",
      "Die Originale bleiben, wo sie sind. Der Organizer liest nur.",
      `Er schreibt nur eine Datei dazu: ${INDEX_DATEI} (die Sortierung).`,
      "Die Familienakte holt sich Kopien und ordnet sie nach dieser Datei zu.",
    ]} mehr={<FesterBaum wurzel={SD_BAUM} label="Wo der Ordner auf der SD-Karte liegt"/>}/>}/>
    <Zusammenfassung z={z} gehe={gehe}/>
    <ZielZeile/>
    {/* HS4 16.12.: gesperrte Wege sind antippbar und nennen den Grund (nie ein stummer grauer Knopf) */}
    <section className="card" data-ordner-wahl onClickCapture={(e) => { if (sperre && (e.target as HTMLElement).closest('[aria-disabled="true"]')) { e.preventDefault(); e.stopPropagation(); setSperrTipp(Date.now()); } }}>
      {sperre && sperrTipp > 0 && <p className="status-zeile halt" role="status" data-sperr-grund>{LAUF_GESPERRT}</p>}
      <div className="card-heading info-dicht"><h2 data-ordner-pfad>{nacht?.laeuft ? `Ordner: ${nacht.quelleName}` : z.gewaehlt ? `Ordner: ${z.gewaehlt.q.name}` : z.ordnerName ? `Ordner: ${z.ordnerName}` : "Ordner oder Dateien einfügen"}</h2>
        <Info titel="So kommen Dateien hinein" punkte={[
          "Antippen: einen Ordner auf dem Gerät wählen – auch SD-Karte. Am PC mit Chrome oder Edge: „Ordner am PC“.",
          "Oder Dateien und ganze Ordner auf die Fläche ziehen. Sie kommen zu dem dazu, was schon da ist; gleicher Inhalt wird als doppelt angezeigt.",
          "Darunter: einzelne Dateien wählen, einen Ordner hochladen oder den Testordner mit 101 erfundenen Dateien.",
          "Datei-Organizer Pro merkt sich den Ordner: beim nächsten Mal reicht ein Tipp unter „Zuletzt“.",
          "Die Originale bleiben, wo sie sind. Der Organizer liest nur.",
          `„Alles automatisch verarbeiten“: ${AUTO_ERKLAERT}`,
        ]}/></div>
      {z.arbeit && !z.arbeitFehlt && <p className="leise" data-arbeit-zeile>Arbeitsordner: {arbeitAnzeige(z.arbeit)} · <button type="button" className="text-link" onClick={() => { einstOeffnen("arbeit"); gehe("einstellungen"); }}>ändern</button></p>}
      <button type="button" className={`ablage-feld ablage ${ziehtDrueber ? "drueber" : ""}`} data-ablage disabled={laeuft} aria-disabled={sperre || undefined} title={sperrGrund} {...(nativ ? { "data-nativ-ordner": "" } : pc ? { "data-pc-ordner": "" } : {})}
        onClick={() => { if (nativ) void los(async () => { const q = await nativWaehlen(); if (q) await z.einlesenAus(q); }); else if (handy) void los(async () => { const r = await ordnerInhaltWaehlen(); if (r) await z.einlesenAus(ausAuswahl(r.dateien, r.name)); }); else if (pc) void los(async () => { const q = await ordnerWaehlen(); if (q) await z.einlesenAus(q); }); else dateiWahl.current?.click(); }}
        onDragOver={(e) => { e.preventDefault(); setZiehtDrueber(true); }} onDragLeave={() => setZiehtDrueber(false)}
        onDrop={(e) => { e.preventDefault(); setZiehtDrueber(false); const dt = e.dataTransfer; void los(async () => { const q = await ausZiehen(dt); if (q) await z.einlesenAus(q, z.dateien.length > 0); else z.setMeldung({ text: "Darin war keine Datei.", art: "halt" }); }); }}>
        <Upload size={24}/>
        <span><strong>{ziehtDrueber ? "Loslassen zum Einfügen" : nativ ? (amPc ? "Ordner am PC wählen oder hierher ziehen" : "Ordner auf dem Gerät wählen oder hierher ziehen") : handy ? "Ordner auf dem Gerät wählen" : pc ? "Ordner am PC wählen oder hierher ziehen" : "Dateien wählen oder hierher ziehen"}</strong>
          <small>{nacht?.laeuft ? `Jetzt: ${nacht.quelleName} · ${dn(nacht.gesamt)}` : z.gewaehlt ? `Jetzt: ${z.gewaehlt.q.name} · ${dn(z.gewaehlt.liste.length)}` : z.ordnerName ? `Jetzt: ${z.ordnerName} · ${dn(nacht && !nacht.fertig && nacht.quelleName === z.ordnerName ? nacht.gesamt : ordnerZahl)}` : "Dateien und ganze Ordner – die Originale bleiben, wo sie sind"}</small></span>
      </button>
      <div className="ablage-wege" data-ablage-wege>
        {autoKnopf && <button type="button" className="button primary haupt" disabled={laeuft} data-nachtlauf-starten onClick={() => void nachtStarten(z)} title={AUTO_ERKLAERT}><Play size={16}/>{nacht && !nacht.fertig
          ? <KurzWort lang={`Automatisch weitermachen (${uebrig(z) ?? 0} übrig)`} kurz={`Automatisch (${uebrig(z) ?? 0})`}/>
          : <KurzWort lang={`Alles automatisch verarbeiten (${dn(z.gewaehlt ? z.gewaehlt.liste.length : ordnerZahl)})`} kurz="Automatisch"/>}</button>}
        {nurWeb && <button type="button" className="text-link weg" disabled={laeuft} data-scan-knopf onClick={() => kamera.current?.click()}><Camera size={15}/><span className="knopf-wort">Foto / Scan</span></button>}
        <button type="button" className="text-link weg" disabled={laeuft} aria-disabled={sperre || undefined} title={sperrGrund} data-dateien-waehlen onClick={() => dateiWahl.current?.click()}><File size={15}/><span className="knopf-wort">Einzelne Dateien</span></button>
        <button type="button" className="text-link weg" disabled={laeuft} aria-disabled={sperre || undefined} title={sperrGrund} data-ordner-hochladen onClick={() => {
          // 0.4.42 (Klaus am Tablet: „Ordner hochladen“ ließ nur einzelne Dateien zu): echte Ordnerwahl mit Unterordnern über den Baustein
          // der Familienakte (ordner-waehlen.ts) – im Rahmen die der Hülle. In der App bleibt die Quelle der App (liest Datei für Datei nach Bedarf,
          // auch große Ordner ohne alles in den Speicher zu holen; Unterordner hat sie schon immer).
          // 2.28.121 (HS2 A1): mit Ordnerzugriff der App (auch im Rahmen der Familienakte) immer dieser Weg – dann wird nie kopiert, die App öffnet den Ordner wieder.
          if (nativ) void los(async () => { const q = await nativWaehlen(); if (q) await z.einlesenAus(q); });
          else void los(async () => { const r = await ordnerInhaltWaehlen(); if (r) await z.einlesenAus(ausAuswahl(r.dateien, r.name)); }); }}><FolderTree size={15}/><span className="knopf-wort">Ordner hochladen</span></button>
        {testDa && <button type="button" className="text-link weg" disabled={laeuft} aria-disabled={sperre || undefined} title={sperrGrund} onClick={() => los(() => z.einlesenAus(testOrdner()))} data-testordner><Archive size={15}/><span className="knopf-wort">Testordner</span></button>}
        <button type="button" className="text-link weg" aria-disabled={sperre || undefined} title={sperrGrund} onClick={() => stapelPruefenOeffnen()} data-stapel-oeffnen><ScanLine size={15}/><span className="knopf-wort">Stapel prüfen</span></button>
        {!z.gewaehlt && !z.angefangen && neuTrennenMoeglich(z) && <button type="button" className="text-link weg" aria-disabled={sperre || undefined} title={sperrGrund || "Einen einzelnen Scan noch einmal trennen – die übrige Liste bleibt"} aria-expanded={neuTrennen} onClick={() => { setTrennStart(null); setNeuTrennen(!neuTrennen); }} data-neu-trennen><Scissors size={15}/><span className="knopf-wort">Scan neu trennen</span></button>}
      </div>
      {!sperre && !z.gewaehlt && !z.angefangen && (!nacht || nacht.fertig) && !neuTrennen && <VerwaisteBriefe z={z} trennen={(s) => { setTrennStart(s); setNeuTrennen(true); }}/>}
      {neuTrennen && <NeuTrennen z={z} start={trennStart} zu={() => setNeuTrennen(false)}/>}
      <KopienStand z={z}/>
      <LeseWahlZeile/>
      {gemerkt.some((g) => g.da && g.id !== z.arbeit?.id) && <div className="chips" data-gemerkt style={{ marginTop: 10 }}>
        <span className="leise">Zuletzt:</span>
        {gemerkt.filter((g) => g.da && g.id !== z.arbeit?.id).slice(0, 3).map((g) => <span key={g.id} className="chip">
          <button type="button" className="text-link" disabled={laeuft} aria-disabled={sperre || undefined} title={sperrGrund} data-ordner-wieder onClick={() => los(async () => { await z.einlesenAus(await nativWieder(g.id)); })}><FolderOpen size={15}/>{g.name}</button>
          <button type="button" className="text-link" aria-label={`„${g.name}“ vergessen`} title="Vergessen (der Ordner selbst bleibt)" onClick={() => void nativVergessen(g.id).then(nativGemerkt).then(setGemerkt)}><X size={14}/></button>
        </span>)}
      </div>}
      <input ref={dateiWahl} type="file" multiple hidden data-dateien-eingabe onChange={(e) => { const l = e.target.files; if (l?.length) void los(() => z.einlesenAus(ausAuswahl(l, "Ausgewählte Dateien"))); else z.setMeldung({ text: `Der Browser hat keine Dateien übergeben${z.ordnerName ? ` – angezeigt wird weiter „${z.ordnerName}“` : ""}. Bitte „Ordner am PC“ oder „Dateien wählen“ nehmen.`, art: "halt" }); e.target.value = ""; }}/>
      {nurWeb && <input ref={kamera} type="file" accept="image/*" capture="environment" hidden data-kamera-eingabe onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void los(async () => { const s = await fotoAufbereiten(f); setScan((a) => [...a, s]); }); }}/>}
      {scan.length > 0 && <div className="weiter-kasten scan-kasten" data-scan role="status">
        <p><b>Scan: {scan.length === 1 ? "1 Seite" : `${scan.length} Seiten`}</b></p>
        <div className="scan-seiten">
          {scan.map((s, i) => <figure key={s.url} data-scan-seite>
            <img src={s.url} alt={`Seite ${i + 1}`}/>
            <figcaption>{i + 1}<button type="button" className="text-link" aria-label={`Seite ${i + 1} entfernen`} title="Seite entfernen" onClick={() => { URL.revokeObjectURL(s.url); setScan((a) => a.filter((x) => x !== s)); }}><X size={14}/></button></figcaption>
          </figure>)}
        </div>
        {z.scanZiel ? <p className="leise" data-scan-ziel><FolderOpen size={15}/> {z.scanZiel}</p> : <label className="scan-kopie"><input type="checkbox" checked={scanKopie} data-scan-kopie onChange={(e) => { setScanKopie(e.target.checked); try { localStorage.setItem("do-scan-kopie", e.target.checked ? "ja" : "nein"); } catch { /* egal */ } }}/> Kopie speichern</label>}
        <div className="button-row">
          <button type="button" className="button primary" disabled={laeuft} data-scan-fertig onClick={() => void scanFertig()}><Check size={18}/>Fertig – übernehmen</button>
          <button type="button" className="button" disabled={laeuft} data-scan-weitere onClick={() => kamera.current?.click()}><Camera size={18}/>Weitere Seite</button>
          <button type="button" className="button" disabled={laeuft} data-scan-verwerfen onClick={scanWeg}>Verwerfen</button>
        </div>
      </div>}
      {z.gewaehlt && !nacht?.laeuft && <p className="status-zeile" data-gewaehlt>
        <span>{z.gewaehlt.liste.length} {z.gewaehlt.liste.length === 1 ? "Datei" : "Dateien"} in „{z.gewaehlt.q.name}“ gewählt, noch nichts gelesen.{uebergabeLaeuft(z) ? " Automatisch geht es nach dem Ablegen." : ""}</span>
        <button type="button" className="text-link" disabled={laeuft} onClick={() => { const g = z.gewaehlt!; void los(() => z.einlesenAus(g.q, g.dazu, { stapel: true })); }} data-gewaehlt-selbst>Selbst prüfen</button>
        <button type="button" className="text-link" disabled={laeuft} onClick={() => { const g = z.gewaehlt!; void los(() => z.einlesenAus({ ...g.q, dateien: async () => g.liste }, g.dazu, { direkt: true })); }} data-gewaehlt-einlesen>Nur einlesen</button></p>}
      {!nacht?.laeuft && <Ladebalken f={z.fortschritt} anhalten={z.anhalten}/>}{/* während des automatischen Laufs zeigt nur dessen Zeile den Fortschritt */}
      <NachtlaufZeile z={z} nurPruefen={() => setNurPruefen(true)} zumPruefen={() => gehe("sortieren")}/>
      {z.angefangen && !z.fortschritt && !nacht?.laeuft && !startet && <div className="weiter-kasten" data-angefangen role="status">
        <p><b>Einlesen angefangen:</b> {z.angefangen.erledigt.length} von {z.angefangen.gesamt} Dateien aus „{z.angefangen.quelleName}“ gelesen ({new Date(z.angefangen.zeit).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}).</p>
        <div className="button-row">
          <button type="button" className="button primary haupt" disabled={laeuft || !!nacht?.laeuft} data-nachtlauf-starten onClick={() => void nachtStarten(z)} title={AUTO_ERKLAERT}><Play size={16}/><KurzWort lang={`Automatisch weitermachen (${uebrig(z) ?? 0} übrig)`} kurz={`Automatisch (${uebrig(z) ?? 0})`}/></button>
          <button type="button" className="button" disabled={laeuft} data-lauf-verwerfen onClick={() => los(() => z.laufVerwerfen())}>Verwerfen</button>
          <Info titel="Automatisch verarbeiten" punkte={[AUTO_ERKLAERT]} label="Was „automatisch“ macht"/>
        </div>
      </div>}
      {!nacht?.laeuft && <Meldung z={z} gehe={gehe}/>}
    </section>
    <OrdnerListe z={z} gehe={gehe} nurPruefen={nurPruefen} setNurPruefen={setNurPruefen}/>
    {zahlen.gesamt > 0 && !nacht?.laeuft && !startet && <section className="card" data-ueberblick>{/* 0.4.44: im Lauf zu – erste Bildschirmseite schlank */}
      <div className="card-heading"><h2>Überblick</h2></div>
      <Ablaufbild label="Stand der Siebe" schritte={STUFEN.map((s): Schritt => ({ titel: s.name, unter: s.kurz, art: s.nr < z.stufe ? "gut" : s.nr === z.stufe ? "hervor" : "aus" }))}/>
      <div className="chips" style={{ marginTop: 12 }}>
        <span className="chip" data-zahl="gesamt">{zahlen.gesamt} Dateien</span>
        <span className="chip" data-zahl="fertig">{zahlen.fertig} fertig</span>
        {zahlen.offen > 0 && <span className="chip" data-zahl="offen">{zahlen.offen} unsicher</span>}
        {zahlen.auff > 0 && <span className="chip" data-zahl="auffaellig">{zahlen.auff} gesperrt</span>}
        {zahlen.dopp > 0 && <span className="chip" data-zahl="doppelt">{zahlen.dopp} doppelt</span>}
        {zahlen.akte > 0 && <span className="chip" data-zahl="in-akte" title="schon in der Familienakte oder ähnlich wie dort">{zahlen.akte} in der Akte</span>}
        {zahlen.aehnl > 0 && <span className="chip" data-zahl="aehnlich" title="ältere Fassungen, gleicher Text, gleicher Beleg, gleiches Foto oder gleicher Name – markiert, nicht entfernt">{zahlen.aehnl} ähnlich</span>}
      </div>
      <div className="button-row" style={{ marginTop: 12 }}>
        <button type="button" className="button primary" onClick={() => gehe("sortieren")} aria-label="Weiter sortieren" title="Weiter sortieren"><ListChecks size={18}/><KurzWort lang={"Weiter sortieren"} kurz={"Sortieren"}/></button>
        <button type="button" className="button symbol-handy" aria-label="Ansehen" title="Ansehen" onClick={() => gehe("finden")} data-ansehen-knopf><FolderTree size={18}/><span className="knopf-wort">Ansehen</span></button>
        <Mehr><button type="button" className="text-link" onClick={() => { if (confirm("Sortierung in diesem Browser vergessen? Die Originale im Ordner bleiben.")) void z.neuBeginnen(); }} data-neu-beginnen><RotateCcw size={15}/>Neu beginnen</button><button type="button" className="text-link" onClick={() => { if (confirm(leerenFrage())) void z.leeren(); }} data-leeren-ordner><Trash2 size={15}/>Leeren</button></Mehr>
      </div>
    </section>}
  </>;
}

// ---------------- Sortieren ----------------
/** 0.4.58 (HS5/Klaus 23.12.): Reihenfolge und Filter für „Fertig sortiert“ – die gewohnte Ordnung (Gruppe) bleibt innerhalb der Teile. */
type FertigOrdnung = "gewohnt" | "unsicher" | "ungenau" | "ohne-absender";
const FERTIG_ORDNUNG: Array<[FertigOrdnung, string]> = [["gewohnt", "Gruppe"], ["unsicher", "Unsichere zuerst"], ["ungenau", "Ungenau benannt zuerst"], ["ohne-absender", "Nur ohne Absender"]];
const ORDNUNG_KEY = "do-fertig-ordnung-v1";
const uebergabeGrund = (z: AppZustand, d: Datei) => { const f = zielGrund(d) || z.uebergabeFehler[d.pfad]; return f && !/nicht von dir bestätigt/i.test(f) ? f : ""; };
const ungenauGruende = (d: Datei) => ungenau(d, listenName(d), titelSchlecht);
const istUnsicherFertig = (d: Datei) => !hakenGilt(d) && (istUnsicherFeld(d) || offeneNebenfelder(d).length > 0);
/** 0.4.57: „Gemeinsam ändern (n)“ für die angehakten unter „Fertig sortiert“ */
const SammelKnopf = ({ n, tun, data, wort }: { n: number; tun: () => void; data: string; /** „Diese“, „Gewählte“, „Alle“ – wofür der Knopf gilt (Klaus 23.12.: „Was gemeinsam ändern? Welche 5?“) */ wort: string }) => (n < 2 ? null
  : <button type="button" className="button klein symbol-handy" onClick={tun} title={`${wort} ${n} Dateien auf einmal ändern: Absender, Person, Bereich, Art, Konto oder Titel – mit Vorschau und Rückgängig`} aria-label={`${wort} ${n} ändern`} data-sammel-fertig={data}><Pencil size={15}/><span className="knopf-wort">{wort} {n} ändern</span></button>);
/** 0.4.44 Punkt 9 (HS4/Klaus 16.12.): „Fertig sortiert“ je Absender – Briefe desselben Absenders stehen zusammen unter einer schmalen Kopfzeile mit
 *  eigenem Haken (alles von der Pensionskasse auf einmal bestätigen). Absender mit nur einem Brief stehen danach ohne Kopfzeile; gibt es keine Gruppe
 *  mit mindestens zwei Briefen, bleibt die Liste flach. Reihenfolge der Gruppen nach dem Alphabet, darin wie bisher. */
/** 2.28.125 (HS5 08:04): Hinweis an der Zeile, wenn beim Neu-Einordnen bestätigte Werte ersetzt wurden – alt → neu im Hinweis. */
const FELD_KURZ: Record<string, string> = { absender: "Absender", datum: "Datum", betrag: "Betrag", schriftstueck: "Art", kategorie: "Bereich", betrifft: "Person", frist: "Frist" };
export const NeuEingeordnet = ({ d }: { d: Datei }) => (d.neuEingeordnet?.length
  ? <span className="badge gut" data-neu-eingeordnet title={d.neuEingeordnet.map((x) => `${FELD_KURZ[x.feld] || x.feld}: ${x.von} → ${x.zu}`).join("\n")}>neu eingeordnet</span> : null);

export function gruppenNachAbsender(liste: Datei[]): Array<{ name: string; dateien: Datei[] }> {
  // Paket 122: zuerst nach Vorgang (wiederkehrende Kopfzeile, „Jährliche Mitteilung 2024“; oder vom KI-Plan), dann nach Absender – je ab zwei Briefen
  const bilden = (rest: Datei[], schluessel: (d: Datei) => string) => {
    const nach = new Map<string, Datei[]>();
    for (const d of rest) { const k = schluessel(d); const l = nach.get(k) || []; l.push(d); nach.set(k, l); }
    return [...nach.entries()].filter(([k, l]) => k && l.length >= 2).sort(([a], [b]) => a.localeCompare(b, "de"));
  };
  const nachVorgang = bilden(liste, (d) => { const v = (d.vorgang || d.kopfzeile || "").replace(/\s+/g, " ").trim(); return istTabellenkopf(v) ? "" : v; }); // 0.4.59 (Klaus' Gruppe „SV-Tage KV“): ein Tabellenkopf ist kein Vorgang
  const inVorgang = new Set(nachVorgang.flatMap(([, l]) => l.map((d) => d.pfad)));
  // 2.28.125 (Klaus' Foto: Gruppe „<eigener Name> (35)“): nie eine Gruppe unter dem eigenen Namen bzw. dem Empfänger
  const nachAbsender = bilden(liste.filter((d) => !inVorgang.has(d.pfad)), (d) => nieAbsender(d.felder.absender?.wert || "") || istEigenerName(d.felder.absender?.wert, d.kopfText || d.volltext || "") ? "" : absenderKurz(d.felder.absender?.wert));
  const gruppen = [...nachVorgang, ...nachAbsender];
  if (!gruppen.length) return [{ name: "", dateien: liste }];
  const inGruppe = new Set(gruppen.flatMap(([, l]) => l.map((d) => d.pfad)));
  return [...gruppen.map(([name, dateien]) => ({ name, dateien })), { name: "", dateien: liste.filter((d) => !inGruppe.has(d.pfad)) }].filter((g) => g.dateien.length);
}

/** Langer Dateiname kompakt: Anfang … Ende, seit 0.4.61 ohne Endung, ganzer Name im Hinweis der Zeile (Klaus 10.12.2026). */
function MitteName({ name: ganz }: { name: string }) {
  const name = anzeige(ganz);
  if (name.length <= 18 || !mitDokumentEndung(ganz)) return <>{name}</>; // ohne Endung (Listenname „Art · Absender · Datum“): vorn lesen, hinten kürzt die Zeile
  // Leerzeichen an der Schnittstelle bleibt sichtbar (sonst „Brief 1von 3.pdf“, HS2 121 C13)
  const a = name.slice(0, -9), e = name.slice(-9);
  return <span className="mitte-name"><span className="mitte-anfang">{a.replace(/ $/, "\u00a0")}</span><span className="mitte-ende">{e.replace(/^ /, "\u00a0")}</span></span>;
}

/** Erst beim Bearbeiten (Stift) sichtbar – die Liste bleibt kompakt (Klaus 10.12.2026; Strang A3). Seit 2.28.121 steht der Name im selben
 *  Formular wie die Felder (FeldAendern, EIN Übernehmen); hier bleibt nur „Mit KI einordnen“ für diese Datei. */
// HS4/Klaus 17.12. („Mit KI einordnen“ tut nichts, mit und ohne Haken): der Link wählt GENAU diese Datei, wechselt nach „Sortieren“ und holt die
// KI-Karte ins Bild (auf „Ordner“/„Finden“ gab es keine Karte → stilles Nichtstun). Ohne lesbaren Text: gesperrt mit Grund, der Tipp liest den Text
// Seite für Seite („Genau“) und geht danach zur Karte; scheitert das Lesen, steht der Grund da.
function ZeileMehr({ z, d }: { z?: AppZustand; d: Datei }) {
  const [liest, setLiest] = useState<{ seite: number; n: number } | null>(null);
  const [grund, setGrund] = useState("");
  const ohne = (d.volltext || d.kopfText || "").trim().length <= 20;
  const zurKarte = () => { kiNurSetzen(d.pfad); if (location.hash.replace("#", "") !== "sortieren") location.hash = "sortieren"; };
  const tippen = async () => {
    if (!ohne) { zurKarte(); return; }
    if (liest || !z) return;
    setGrund(""); setLiest({ seite: 0, n: 0 });
    try {
      const e = await z.nochmalGenau(d.pfad, (seite, n) => setLiest({ seite, n }));
      if (!e) setGrund(z.warumNicht(d.pfad));
      else if (e.text.trim().length > 20) zurKarte();
      else setGrund(`Kein Text auf ${e.seiten} ${e.seiten === 1 ? "Seite" : "Seiten"} – Foto ohne Schrift? Selbst einordnen (Felder oben).`);
    } catch (x) { setGrund(`Lesen ging nicht: ${(x as Error)?.message || x}. Noch einmal tippen.`); }
    finally { setLiest(null); }
  };
  return <span className="zeile-mehr">
    <button type="button" className="text-link" aria-disabled={ohne || undefined} title={ohne ? `Erst Text lesen${d.textGrund ? ` (${d.textGrund})` : ""} – ein Tipp liest jetzt` : "Diese Datei mit der großen KI einordnen (pseudonymisiert)"}
      onClick={() => void tippen()} data-ki-je-zeile data-ohne-text={ohne || undefined}>
      <Sparkles size={13} aria-hidden="true"/>{liest ? (liest.n ? `Liest genau … Seite ${liest.seite} von ${liest.n}` : "Liest genau …") : ohne ? "Erst Text lesen" : "Mit KI einordnen"}</button>
    {grund && <span className="grund text-fehlt" role="status" data-ki-je-zeile-grund>{grund}</span>}
  </span>;
}

/** 0.4.44 (Klaus 16.12.): lange Listen stehen in einem eigenen Kasten, der innen scrollt (Höhe nach dem Fenster) – Kopfzeile mit Alle-Haken und „Weiter“
 *  bleibt sichtbar, die Seite wächst nicht endlos. Gezeichnet werden je Schritt LISTE_MAX Zeilen; „Weitere n zeigen“ holt die nächsten (0.4.59, Klaus' Frage
 *  zu „557“ und „Alle 400 zeigen“: jede Zeile ist erreichbar). */
const LISTE_MAX = 400;
const listenGrenze: Record<string, number> = {};
/** 0.4.45 (Klaus 17.12.): jede Liste ab Werk zu – der Kasten zeigt bis zu LISTE_ZU Zeilen, „Alle n zeigen ▾“ lässt ihn auf volle Länge wachsen,
 *  „Weniger zeigen ▴“ zurück; die Kopfzeile mit der Zahl klappt ebenso. Zustand je Liste gemerkt (`do-liste-offen-v1`). So stehen Zusammenfassung,
 *  Listenkopf und „Mit großer KI sortieren“ auf der ersten Bildschirmseite. */
export const LISTE_ZU = 8;
const LISTE_OFFEN = "do-liste-offen-v1";
const listeOffenLesen = (): Record<string, boolean> => { try { const x = JSON.parse(localStorage.getItem(LISTE_OFFEN) || "{}"); return x && typeof x === "object" ? x : {}; } catch { return {}; } };
const listeHoerer = new Set<() => void>();
export function listeOeffnen(id: string, an: boolean) {
  delete listenGrenze[id];
  const o = listeOffenLesen(); o[id] = an; try { localStorage.setItem(LISTE_OFFEN, JSON.stringify(o)); } catch { /* gilt bis zum Neuladen */ }
  listeHoerer.forEach((h) => h());
}
export function useListeOffen(id: string): [boolean, (an: boolean) => void] {
  const [offen, setOffen] = useState(() => !!listeOffenLesen()[id]), [, neu] = useState(0);
  useEffect(() => { const h = () => { setOffen(!!listeOffenLesen()[id]); neu((x) => x + 1); }; listeHoerer.add(h); return () => { listeHoerer.delete(h); }; }, [id]);
  return [offen, (an: boolean) => listeOeffnen(id, an)];
}
/** Zeilen, die der Kasten zeigt: zu = die ersten LISTE_ZU, offen = LISTE_MAX, je „Weitere zeigen“ LISTE_MAX mehr. */
export const listeSichtbar = <T,>(l: T[], offen: boolean, id: string) => l.slice(0, offen ? listenGrenze[id] || LISTE_MAX : LISTE_ZU);
/** Kopfzeile mit Zahl, Tipp klappt auf/zu (nur bei mehr als LISTE_ZU Zeilen). */
export function ListenKopf({ id, titel, n, offen, setOffen, badge = "" }: { id: string; titel: ReactNode; n: number; offen: boolean; setOffen: (b: boolean) => void; badge?: string }) {
  const klappbar = n > LISTE_ZU;
  const inhalt = <>{titel} <span className={`badge ${badge}`.trim()} data-liste-zahl={id}>{n}</span>{klappbar && (offen ? <ChevronUp size={16}/> : <ChevronDown size={16}/>)}</>;
  return klappbar ? <button type="button" className="liste-kopf" aria-expanded={offen} onClick={() => setOffen(!offen)} title={offen ? "Weniger zeigen" : `Alle ${n} zeigen`} data-liste-kopf={id}>{inhalt}</button> : <span data-liste-kopf={id}>{inhalt}</span>;
}
/** Unter dem Kasten: „Alle n zeigen ▾“ bzw. „400 von 557 zeigen ▾“, offen „Weitere 157 zeigen ▾“ und „Weniger zeigen ▴“. */
export function MehrZeigen({ id, n, offen, setOffen }: { id: string; n: number; offen: boolean; setOffen: (b: boolean) => void }) {
  if (n <= LISTE_ZU) return null;
  const grenze = listenGrenze[id] || LISTE_MAX, rest = Math.min(n - grenze, LISTE_MAX);
  const auf = n > LISTE_MAX ? `${LISTE_MAX} von ${n}` : `Alle ${n}`;
  return <div className="liste-mehr-zeile">
    {offen && rest > 0 && <button type="button" className="button klein" onClick={() => { listenGrenze[id] = grenze + LISTE_MAX; listeHoerer.forEach((h) => h()); }} data-liste-weitere={id}>Weitere {rest} zeigen <ChevronDown size={15}/></button>}
    <button type="button" className="button klein" aria-expanded={offen} aria-label={offen ? "Weniger zeigen" : `${auf} zeigen`} onClick={() => setOffen(!offen)} data-liste-mehr={id}>
    {offen ? <><span className="nur-breit">Weniger zeigen</span><span className="nur-schmal">Weniger</span> <ChevronUp size={15}/></> : <><span className="nur-breit">{auf} zeigen</span><span className="nur-schmal">{auf}</span> <ChevronDown size={15}/></>}</button>
    {offen && rest > 0 && <span className="leise" data-liste-rest>{grenze} von {n} gezeigt</span>}</div>;
}
/** 0.4.45 (Klaus 17.12., Rückschritt in 0.4.44): grüne Zusammenfassung ohne Scrollen – „✓ n fertig · m unsicher · k in Arbeit“; Tipp zeigt alle Fertigen. */
export function Zusammenfassung({ z, gehe }: { z: AppZustand; gehe: (s: SeitenId) => void }) {
  const zahl = useMemo(() => {
    let fertig = 0, unsicher = 0, arbeit = 0;
    for (const d of z.dateien) { if (gesperrt(d) || d.doppeltVon || d.schonDa) continue; if (offenBei(d)) unsicher++; else if (gesiebt(d)) fertig++; else arbeit++; }
    return { fertig, unsicher, arbeit };
  }, [z.dateien]);
  if (!z.dateien.length) return null;
  const zeigen = () => { listeOeffnen("fertig", true); gehe("sortieren"); setTimeout(() => document.querySelector("[data-sicherliste]")?.scrollIntoView({ block: "start", behavior: "smooth" }), 250); };
  return <button type="button" className="zusammenfassung" onClick={zeigen} title="Alle fertig sortierten Dateien zeigen" data-zusammenfassung>
    <span className="zf-fertig"><Check size={15}/>{zahl.fertig} fertig</span>
    {zahl.unsicher > 0 && <span className="zf-unsicher" data-zf-unsicher>· {zahl.unsicher} unsicher</span>}
    {zahl.arbeit > 0 && <span className="zf-arbeit" data-zf-arbeit>· {zahl.arbeit} in Arbeit</span>}
    <ChevronRight size={15}/></button>;
}
/** 0.4.48 (HS5/Klaus 20.12.): „Neu auswerten (n)“ – die gewählten Briefe mit den heutigen Regeln auf dem gespeicherten Text, Vorschau alt → neu je Feld. */
function NeuAuswertenKnopf({ n, tun, data }: { n: number; tun: () => void; data: string }) {
  return <button type="button" className="button klein ohne-symbol-handy" disabled={!n} onClick={tun} title="Die gewählten Briefe mit den heutigen Regeln neu auswerten (gespeicherter Text, keine neue Texterkennung) – Vorschau alt → neu je Feld, du wählst, was übernommen wird" aria-label={`Neu auswerten (${n})`} {...{ [data]: "" }}><RefreshCw size={15}/><KurzWort lang={`Neu auswerten (${n})`} kurz={`Neu (${n})`}/></button>;
}
/** 0.4.59: „Namen neu bilden (n)“ – aus den Feldern, mit Vorschau und Rückgängig, ohne KI */
const NamenKnopf = ({ n, tun }: { n: number; tun: () => void }) => <button type="button" className="button klein symbol-handy" disabled={!n} onClick={tun} title="Namen aus Art, Absender, Person und Datum neu bilden – Vorschau alt → neu, danach Rückgängig, ohne KI" aria-label={`Namen neu bilden (${n})`} data-namen-knopf><CaseSensitive size={16}/><span className="knopf-wort">Namen neu bilden ({n})</span></button>;
/** Klaus 14.12.2026 (Testpunkt 1): die Dateien stehen schon auf der Ordner-Seite, gleich nach dem Holen – je Zeile Haken, Name als
 *  fetter Textlink (eine Zeile, „…“), darunter klein der Stand (Unsicheres orange), rechts Ansehen/Bearbeiten/Papierkorb als Symbole.
 *  Oben EIN Haken wie im Mail-Programm und „Mit KI bearbeiten (n)“. Was zuletzt aus dem Stapel kam, ist markiert (Testpunkt 2). */
function OrdnerListe({ z, gehe, nurPruefen, setNurPruefen }: P & { nurPruefen: boolean; setNurPruefen: (b: boolean) => void }) {
  const zuPruefen = z.dateien.filter(bittePruefen).length;
  const liste = nurPruefen ? z.dateien.filter(bittePruefen) : z.dateien;
  const [offen, setOffen] = useListeOffen("ordner");
  const sichtbar = listeSichtbar(liste, offen, "ordner"); // 0.4.45 (Klaus 17.12.): zu = 8 Zeilen, „Alle n zeigen ▾“ = volle Länge
  const wahl = z.wahl, setWahl = (n: Set<string> | ((w: Set<string>) => Set<string>)) => z.wahlSetzen(z.dateien.map((d) => d.pfad), n);
  const gewaehlt = liste.filter((d) => wahl.has(d.pfad)).map((d) => d.pfad);
  const [neuAus, setNeuAus] = useState<string[] | null>(null);
  if (!z.dateien.length) return null;
  return <section className="card" data-ordner-liste>
    <div className="card-heading"><h2><ListenKopf id="ordner" titel="Briefe" n={liste.length} offen={offen} setOffen={setOffen}/></h2></div>
    <div className="listen-leiste">
      <AlleHaken gesamt={liste.length} gewaehlt={gewaehlt.length} setzen={(an) => setWahl(an ? new Set(liste.map((d) => d.pfad)) : new Set())} data="data-ordner-alle"/>
      <Schnellwahl gesamt={liste.length} gewaehlt={gewaehlt.length} setzenN={(n) => setWahl(new Set(liste.slice(0, n).map((d) => d.pfad)))} data="data-ordner-schnell"/>
      <button type="button" className="button klein ohne-symbol-handy" disabled={!gewaehlt.length} onClick={() => { kiWahlSetzen(gewaehlt); gehe("sortieren"); }} aria-label={kiKnopfText(gewaehlt.length).lang} title="Die gewählten Dateien pseudonymisiert an die große KI" data-ordner-ki><Sparkles size={15}/><KurzWort lang={kiKnopfText(gewaehlt.length).lang} kurz={kiKnopfText(gewaehlt.length).kurz}/></button>
      <NeuAuswertenKnopf n={gewaehlt.length} tun={() => setNeuAus(neuAus ? null : gewaehlt)} data="data-ordner-neu-auswerten"/>
      {(zuPruefen > 0 || nurPruefen) && <button type="button" className={`chip-knopf${nurPruefen ? " an" : ""}`} aria-pressed={nurPruefen} onClick={() => setNurPruefen(!nurPruefen)} data-nur-pruefen>{/* 0.4.44 (Klaus 16.12.): auf dem Knopf steht, was passiert */}{nurPruefen ? "Alle zeigen" : <KurzWort lang={`Unsichere zeigen (${zuPruefen})`} kurz={`Unsichere (${zuPruefen})`}/>}</button>}
      <button type="button" className="text-link" onClick={() => gehe("sortieren")} data-ordner-sortieren>Weiter: Sortieren ›</button>
    </div>
    <NeuAuswertenErgebnis z={z}/>
    {neuAus && <NeuAuswerten z={z} pfade={neuAus} fertig={() => { setNeuAus(null); setWahl(new Set()); }}/>}
    <div className="liste-kasten" data-liste-kasten="ordner">
      {sichtbar.map((d) => <OrdnerZeile key={d.pfad} z={z} d={d} gewaehlt={wahl.has(d.pfad)} waehlen={(an) => setWahl((w) => { const n = new Set(w); if (an) n.add(d.pfad); else n.delete(d.pfad); return n; })}/>)}
    </div>
    <MehrZeigen id="ordner" n={liste.length} offen={offen} setOffen={setOffen}/>
  </section>;
}
/** 2.28.124 (F, HS5/Klaus 17.12.): „Genau · Schnell“ und „PDF mit Text: Vorhandenen nutzen · Immer selbst lesen“ an der Ordner-Karte – im Rahmen die Wahl
 *  der Akte (dieselbe wie FA › Einstellungen), sonst die eigene. Auswahlreihen mit hervorgehobener aktiver Wahl (Knopf-Regel: bleibt so). */
export function LeseWahlZeile() {
  const lesart = useSyncExternalStore(leseWahlAbo, lesartJetzt), nutzen = useSyncExternalStore(leseWahlAbo, textNutzenJetzt);
  const ausfall = useSyncExternalStore(genauAusfallAbo, genauAusfall);
  const chip = (an: boolean, text: string, titel: string, tun: () => void, attr: Record<string, string>) =>
    <button type="button" role="radio" aria-checked={an} className={`chip-knopf${an ? " gewaehlt" : ""}`} title={titel} onClick={tun} {...attr}>{text}</button>;
  // eine Zeile (Klaus' erste Bildschirmseite: der Listenkopf muss bei 360 × 740 ohne Scrollen sichtbar bleiben); Tipp öffnet die beiden Auswahlreihen
  return <details className="lese-wahl" data-lese-wahl>
    {/* 0.4.48 (HS5/Klaus 20.12.: „schwer zu erkennen, am Handy noch schwerer“): kräftig in Textfarbe, deutlicher Pfeil, die Lesart als Wort hervorgehoben */}
    <summary data-lese-zusammen><span className="lese-pfeil" aria-hidden="true">▶</span>Lesen: <strong className="lese-wort" data-lese-wort>{lesart === "genau" && !ausfall ? "Genau" : "Schnell"}</strong> · <KurzWort lang={`PDF mit Text: ${nutzen ? "vorhandenen nutzen" : "immer selbst lesen"}`} kurz={`PDF-Text: ${nutzen ? "nutzen" : "selbst lesen"}`}/></summary>
    <div className="lese-wahl-reihen">
    <div className="weg-wahl" role="radiogroup" aria-label="Texterkennung" data-lese-lesart={lesart}><span className="leise">Lesen:</span>
      {chip(lesart === "genau", "Genau", "Weniger Lesefehler, braucht länger – der automatische Lauf liest immer „Genau“", () => lesartSetzen("genau"), { "data-lese-genau": "" })}
      {chip(lesart === "schnell", "Schnell", "Schneller, mehr Lesefehler", () => lesartSetzen("schnell"), { "data-lese-schnell": "" })}</div>
    {ausfall && lesart === "genau" && <GenauAusfall grund={ausfall}/>}
    <div className="weg-wahl" role="radiogroup" aria-label="PDF mit Text" data-lese-text={nutzen ? "nutzen" : "selbst"}><span className="leise">PDF mit Text:</span>
      {chip(nutzen, "Vorhandenen nutzen", "Text, der schon in der PDF steht, wird genommen, wenn er taugt – sonst liest die App selbst", () => textNutzenSetzen(true), { "data-lese-nutzen": "" })}
      {chip(!nutzen, "Immer selbst lesen", "Die App liest jede Seite selbst, auch wenn die PDF schon Text hat", () => textNutzenSetzen(false), { "data-lese-selbst": "" })}</div>
    <Info titel="Lesen" label="Erklärung zum Lesen" punkte={[
      "Genau: deutlich weniger Lesefehler, braucht länger. Schnell: der bisherige Leser. Der automatische Lauf liest immer „Genau“ und stellt danach deine Wahl wieder her.",
      "PDF mit Text: steht in einer PDF schon Text, nimmt die App ihn – aber nur, wenn er taugt (genug echte Wörter). Sonst liest sie die Seite selbst. „Immer selbst lesen“ liest jede Seite selbst.",
      ...(rahmen() ? ["Das ist dieselbe Wahl wie in den Einstellungen der Akte."] : []),
    ]}/>
  </div></details>;
}
/** 2.28.124 (E): zur Karte „Doppelte: welche behalten?“ auf „Sortieren“ – nach dem Seitenwechsel ins Bild holen und kurz hervorheben. */
function zuDoppelten() {
  if (location.hash.replace("#", "") !== "sortieren") location.hash = "sortieren";
  const start = Date.now();
  const holen = () => { const k = document.querySelector<HTMLElement>("[data-doppelte]"); if (!k) { if (Date.now() - start < 3000) setTimeout(holen, 80); return; }
    requestAnimationFrame(() => { k.scrollIntoView({ behavior: "smooth", block: "start" }); k.classList.add("ki-hervor"); setTimeout(() => k.classList.remove("ki-hervor"), 1800); }); };
  holen();
}
function OrdnerZeile({ z, d, gewaehlt, waehlen }: { z: AppZustand; d: Datei; gewaehlt: boolean; waehlen: (an: boolean) => void }) {
  const [auge, setAuge] = useState(false), [stift, setStift] = useFormular(`ordner:${d.pfad}`);
  const offen = offeneFelder(d), neu = stapelNeu(d.pfad);
  const grund = pruefGruende(d.pfad);
  // Derselbe Sortierstand wie auf „Sortieren“ (HS2 B8): bitte prüfen → zu bestätigen (wie die Familienakte es verlangt) → fertig ✓
  const fehlt = zuBestaetigen(d);
  // 2.28.124 (E, Klaus 17.12.: „914-960.pdf · gesperrt“ trotz erkannter Angaben): ein Doppel heißt „doppelt von …“, ein Tipp führt zur Karte „Doppelte“
  const stand = d.auffaellig ? "gesperrt" : d.doppeltVon ? `doppelt von ${d.doppeltVon.split("/").pop()}` : !hakenGilt(d) && (offen.length || grund.length) ? `unsicher: ${[...offen.map((f) => FELD_NAMEN[f as FeldName]), ...grund].join(", ")}`
    : istFertig(d) ? `✓ ${kurzfassung(d)}` : d.stufe <= 1 ? "" : kurzfassung(d); // 0.4.44: Ungesiebtes ohne Unterzeile („Noch nicht gesiebt.“ je Zeile war nur Lärm)
  return <div className={`pruef-zeile mit-wahl ordner-zeile${neu ? " neu-stapel" : ""}${stand ? "" : " ohne-unter"}`} data-ordner-zeile={d.pfad}>
    <input type="checkbox" className="zeilen-wahl" checked={gewaehlt} onChange={(e) => waehlen(e.target.checked)} aria-label={`${d.name} auswählen`}/>
    <div className="zeile-text"><strong title={nameHinweis(d)}><button type="button" className="text-link name-link" onClick={() => setAuge(!auge)} data-ordner-name><MitteName name={listenName(d)}/></button>{neu && <span className="badge gut" data-neu-stapel>neu aus Stapel</span>}<NeuEingeordnet d={d}/></strong>
      {stand && (d.doppeltVon && !d.auffaellig
        ? <button type="button" className="text-link grund" title={`${stand} – zur Karte „Doppelte: welche behalten?“`} onClick={zuDoppelten} data-ordner-stand data-ordner-doppelt>{stand}</button>
        : <span className={`grund${offen.length || gesperrt(d) ? " unsicher" : ""}`} title={stand} data-ordner-stand>{stand}</span>)}</div>
    <DateiAktionen z={z} d={d} auge={auge} setAuge={setAuge} stift={stift} setStift={setStift}/>
    {stift && <div style={{ gridColumn: "1 / -1" }}><FeldAendern z={z} d={d} fertig={() => setStift(false)}/></div>}
    {auge && <div style={{ gridColumn: "1 / -1" }}><Steckbrief z={z} d={d} bearbeiten={() => { setAuge(false); setStift(true); }}/></div>}
  </div>;
}

function SicherZeile({ z, d, wahl, grund }: { z: AppZustand; d: Datei; wahl?: { an: boolean; setze: (an: boolean) => void }; grund?: boolean }) {
  const [auge, setAuge] = useState(false);
  const [stift, setStift] = useFormular(`sicher:${d.pfad}`);
  // 2.28.121 (Klaus 15.12.): Haken · Name · Auge · Stift · Papierkorb – nichts Rotes, kein Text. Haken an = bestätigt = geht bei der Übergabe
  // in die Akte. Unsichere (ein Feld „bitte prüfen“) nur mit einem dezenten Strich links; was unsicher ist, steht hinter dem Stift.
  // Bewusste Ausnahme von der „?“-Regel (Zustände) für diese Liste – Klaus: „ein Fragezeichen statt eines Hakens gibt Rätsel auf“.
  const fertig = istFertig(d), unsicher = !fertig && istUnsicherFeld(d);
  const fehler = uebergabeGrund(z, d);
  const gruende = grund ? ungenauGruende(d) : [];
  return <div className={`pruef-zeile sicher mit-wahl haken-zeile${unsicher ? " unsicher-strich" : ""}${stapelNeu(d.pfad) ? " neu-stapel" : ""}`} data-sicher={d.pfad} data-fertig={fertig ? "ja" : "nein"}>
    {/* 0.4.58: im Auswahl-Modus heißt der Haken „gewählt“, das Bestätigte steht dann als ✓ daneben – nie zwei Bedeutungen zugleich */}
    {wahl ? <input type="checkbox" className="zeilen-wahl" checked={wahl.an} onChange={(e) => wahl.setze(e.target.checked)} aria-label={`${d.name} auswählen`} data-fertig-wahl={d.pfad}/>
      : <input type="checkbox" className="zeilen-wahl" checked={fertig} onChange={(e) => z.hakenSetzen([d.pfad], e.target.checked)} aria-label={`${d.name} bestätigen`} title={fertig ? "Bestätigt – geht bei der Übergabe in die Akte" : "Bestätigen"} data-sicher-haken/>}
    <div className="zeile-text"><strong title={nameHinweis(d)} className="mit-mitte"><button type="button" className="text-link name-link" onClick={() => setAuge(!auge)} data-sicher-name><MitteName name={listenName(d)}/></button><NebenOffen d={d}/><NeuEingeordnet d={d}/>{wahl && fertig && <span className="badge gut" title="Bestätigt – geht bei der Übergabe in die Akte" data-fertig-bestaetigt>✓</span>}</strong>
      {gruende.length > 0 && <span className="grund" data-ungenau-grund>{gruende.join(" · ")}</span>}
      {fehler ? <span className="grund" data-zeile-fehler title={fehler}>{fehler}</span> : z.unterwegs[d.pfad] ? <span className="grund" data-zeile-unterwegs>{z.unterwegs[d.pfad]}</span> : null}</div>
    <DateiAktionen z={z} d={d} auge={auge} setAuge={setAuge} stift={stift} setStift={setStift}/>
    {stift && <div style={{ gridColumn: "1 / -1" }}><FeldAendern z={z} d={d} fertig={() => setStift(false)}/></div>}
    {auge && <div style={{ gridColumn: "1 / -1" }}><Steckbrief z={z} d={d} bearbeiten={() => { setAuge(false); setStift(true); }}/></div>}
  </div>;
}

/** Auge (ansehen), Stift (von Hand ändern), Papierkorb (aus dem Organizer nehmen) – an jeder Datei gleich (Klaus 13.11.). */
export function DateiAktionen({ z, d, auge, setAuge, stift, setStift }: { z: AppZustand; d: Datei; auge: boolean; setAuge: (b: boolean) => void; stift: boolean; setStift: (b: boolean) => void }) {
  return <div className="pruef-aktionen">
    <button type="button" className="button klein nur-symbol" aria-pressed={auge} aria-label={`${d.name} ansehen`} title="Ansehen" onClick={() => setAuge(!auge)} data-auge><Eye size={15}/></button>
    <button type="button" className="button klein nur-symbol" aria-pressed={stift} aria-label={`${d.name} ändern`} title="Von Hand ändern: Art, Bereich, Absender, Person, Datum, Frist" onClick={() => setStift(!stift)} data-stift><Pencil size={15}/></button>
    <button type="button" className="button klein nur-symbol" aria-label={`${d.name} entfernen`} title="Aus dem Organizer nehmen (Original bleibt)" onClick={() => { if (confirm(`„${anzeige(d.name)}“ aus dem Organizer nehmen? Das Original bleibt unverändert.`)) z.entfernen([d.pfad]); }} data-papierkorb><Trash2 size={15}/></button>
  </div>;
}

const ALLE_FELDER: AkteFeld[] = ["kategorie", "schriftstueck", "absender", "betrifft", "datum", "frist", "betrag"];
const wertVon = (d: Datei, f: AkteFeld) => (d.felder as Record<string, { wert?: string } | undefined>)[f]?.wert || "";
const ohneEndung = (n: string) => n.replace(/\.[a-z0-9]{2,5}$/i, "");
/** Jedes Feld von Hand ändern oder bestätigen – auch was die App schon sicher eingeordnet hat. Geht durch z.aendern: Verlauf, Rückgängig, Lernen.
 *  2.28.121 (HS2 B7): Name und Feld in EINEM Formular mit EINEM Knopf; bei gleichem Wert heißt er „Bestätigen“ (Quelle „du“) und springt
 *  danach zum nächsten Feld, das die Familienakte noch als unbestätigt sähe. Oben bleibt die Infozeile (Absender, Datum, Betrag) stehen. */
type StiftFeld = AkteFeld | "konto" | "zeitraum";
const ZUSATZ = { konto: "Konto", zeitraum: "Zeitraum" } as const;
const stiftName = (f: StiftFeld) => (f === "konto" || f === "zeitraum" ? ZUSATZ[f] : AKTE_NAMEN[f]);
const istZusatz = (f: StiftFeld): f is "konto" | "zeitraum" => f === "konto" || f === "zeitraum";
const stiftWert = (d: Datei, f: StiftFeld) => (f === "konto" ? d.konto?.wert || "" : f === "zeitraum" ? zeitraumText(d.zeitraum) : wertVon(d, f));
export function FeldAendern({ z, d, fertig, start, nachher }: { z: AppZustand; d: Datei; fertig: () => void; start?: AkteFeld; nachher?: (feld: AkteFeld, wert: string) => void }) {
  const offen = zuBestaetigen(d);
  const eid = `feld:${d.pfad}`, alt = useRef(entwurfHolen<{ feld?: StiftFeld; wert?: string; name?: string }>(eid)).current;
  const entwurf = (x: { feld?: StiftFeld; wert?: string; name?: string } | null) => entwurfMerken(eid, x && { ...entwurfHolen<object>(eid), ...x });
  const [feld, setFeld] = useState<StiftFeld>(alt?.feld || start || offen[0] || "kategorie");
  const [wert, setWertJetzt] = useState(alt?.wert ?? stiftWert(d, alt?.feld || start || offen[0] || "kategorie"));
  const setWert = (w: string) => { setWertJetzt(w); entwurf({ feld, wert: w }); };
  // 0.4.59 (Klaus 23.12.: „wenn ich in Absender eintrage, bedeutet das noch nicht, dass der Dateiname entsprechend passt“): solange du den Namen nicht selbst
  // tippst, zeigt das Feld, wie die Datei mit dem neuen Wert heißt – vorher stand dort der Vorschlag mit dem ALTEN Absender und wurde mit gespeichert
  const [getippt, setGetippt] = useState<string | null>(alt?.name ?? null);
  const mitWert = (f: StiftFeld, w: string): Datei => { const x = w.trim(); if (!x || x === stiftWert(d, f)) return d; const neu = { wert: x, sicher: true, grund: "von dir", quelle: "du" as const };
    if (f === "zeitraum") { const zr = zeitraumLesen(x); return zr ? { ...d, zeitraum: zr } : d; }
    return f === "konto" ? { ...d, konto: neu } : { ...d, felder: { ...d.felder, [f]: neu } }; };
  const urspruenglich = ohneEndung(d.name) === ohneEndung(d.pfad.split("/").pop() || ""), vorher = namensVorschlag(d), vorschlag = namensVorschlag(mitWert(feld, wert));
  const folgt = !d.titelVonHand && !!vorschlag && (urspruenglich || (vorschlag !== vorher && / · /.test(d.name)));
  const name = getippt ?? (folgt ? vorschlag : ohneEndung(d.name));
  const setName = (n: string) => { setGetippt(n); entwurf({ name: n }); };
  const waehle = (f: StiftFeld) => { setFeld(f); setWertJetzt(stiftWert(d, f)); entwurf({ feld: undefined, wert: undefined }); };
  const zuEnde = () => { entwurf(null); fertig(); };
  const gleich = wert.trim() === stiftWert(d, feld), nameNeu = !!name.trim() && name.trim() !== ohneEndung(d.name);
  const falsch = feld === "zeitraum" && !!wert.trim() && !gleich && !zeitraumLesen(wert);
  // Der Knopf sagt, was mit dem Feld geschieht (der vorgeschlagene Name geht beim selben Tipp mit): gleicher Wert = bestätigen.
  const knopf = gleich && wert.trim() ? "Bestätigen" : "Übernehmen";
  const los = () => {
    // erst das Feld (rechnet mit der Datei, wie sie jetzt ist), dann der Name – sonst überschriebe das Feld den neuen Namen
    if (istZusatz(feld)) { if (wert.trim() && !gleich) z.zusatzSetzen(d.pfad, feld, wert); }
    else if (wert.trim()) { uebernimm(z, d.pfad, feld as FeldName, wert); nachher?.(feld, wert); }
    if (nameNeu) z.umbenennen(d.pfad, name, getippt === null);
    const rest = offen.filter((f) => f !== feld && wertVon(d, f));
    entwurf(null); setGetippt(null);
    if (rest.length) waehle(rest[0]); else fertig();
  };
  const info = [d.felder.absender?.wert && d.felder.absender.wert !== "unbekannt" ? d.felder.absender.wert : "", d.felder.datum?.wert ? deutsch(d.felder.datum.wert) : "", betragMitRolle(d)].filter(Boolean).join(" · ");
  // HS4/Klaus 17.12. (Tablet, Stapel mit 41 Briefen): das Formular öffnete außerhalb des Bildes – beim Öffnen ganz ins Bild holen, oberer Rand
  // sichtbar (unter der klebenden Leiste, `scroll-margin-top`), die Liste springt nicht (nur so weit wie nötig).
  const formRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = formRef.current; if (!el) return; const r = requestAnimationFrame(() => { const b = el.getBoundingClientRect(); const oben = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (b.top < oben || b.bottom > window.innerHeight) el.scrollIntoView({ block: b.height + oben > window.innerHeight ? "start" : "nearest", behavior: "auto" }); }); return () => cancelAnimationFrame(r); }, []);
  return <div className="feld-aendern" ref={formRef} data-feld-aendern={d.pfad}>
    {info && <span className="leise feld-info" data-feld-info>{info}</span>}
    <label className="feld-name"><span className="leise">Name</span><input value={name} onChange={(e) => setName(e.target.value)} aria-label="Name (Titel bei der Übergabe)" data-name-eingabe/></label>
    <span className="leise" style={{ fontWeight: 600 }}>Was ändern?</span>
    {/* 0.4.44 (Klaus 16.12.): die sieben Felder als sichtbare Chips – eine geschlossene Auswahlliste zeigte nur das aktuelle Feld */}
    <span className="chips feld-chips" role="radiogroup" aria-label="Welches Feld" data-feld-wahl>{([...ALLE_FELDER, ...(istKontoauszug(d) ? ["konto", "zeitraum"] as const : [])] as StiftFeld[]).map((f) => <button key={f} type="button" role="radio" aria-checked={feld === f}
      className={`chip-knopf${feld === f ? " an" : ""}${!istZusatz(f) && offen.includes(f) ? " offen" : ""}`} title={stiftWert(d, f) ? `${stiftName(f)}: ${stiftWert(d, f)}` : stiftName(f)} onClick={() => waehle(f)} data-feld-chip={f}>{stiftName(f)}</button>)}</span>
    {istZusatz(feld) ? <input value={wert} onChange={(e) => setWert(e.target.value)} aria-label={ZUSATZ[feld]} aria-invalid={falsch || undefined} placeholder={feld === "konto" ? "Kontonummer oder IBAN" : "z. B. 03/2015"} data-wert/>
      : feld === "betrag" ? <input value={wert} onChange={(e) => setWert(e.target.value)} aria-label="Betrag" placeholder="z. B. 12,50 €" data-wert/>
      : <WertWahl feld={feld as FeldName} wert={wert} setWert={setWert} namen={feld === "betrifft" ? personen(z) : undefined}/>}
    <button type="button" className="button klein primary" disabled={(!wert.trim() && !nameNeu) || falsch} title={falsch ? "Zeitraum so eingeben: 03/2015 oder 01.03.2015 – 31.03.2015" : undefined} onClick={los} data-uebernehmen data-name-ok>{knopf}</button>
    <button type="button" className="button klein" onClick={zuEnde}>Abbrechen</button>
    <ZeileMehr z={z} d={d}/>
  </div>;
}

function PruefZeile({ z, d, neu, gewaehlt, waehlen }: { z: AppZustand; d: Datei; neu?: number; gewaehlt: boolean; waehlen: (an: boolean) => void }) {
  const felder = offeneFelder(d) as FeldName[];
  const [feld, setFeld] = useState<FeldName>(felder[0]);
  const [aendern, setAendern] = useFormular(`pruef:${d.pfad}`);
  const [wert, setWert] = useState("");
  // Klaus 16.11.: in jedem Sieb jedes Feld von Hand ändern – nicht nur das gerade offene (vorher ging der Bereich erst im letzten Sieb).
  const [was, setWas] = useState<FeldName>(felder[0]);
  useEffect(() => { if (!felder.includes(feld)) setFeld(felder[0]); }, [felder.join(), feld]);
  const [auge, setAuge] = useState(false);
  if (!feld) return null;
  const w = d.felder[feld];
  return <div className={`pruef-zeile mit-wahl${aendern ? " aendert" : ""}`} data-pruef={d.pfad}>
    <input type="checkbox" className="zeilen-wahl" checked={gewaehlt} onChange={(e) => waehlen(e.target.checked)} aria-label={`${d.name} auswählen`} data-pruef-wahl/>
    <div className="zeile-text"><strong title={nameHinweis(d)}><span className="name"><MitteName name={listenName(d)}/></span>{neu ? <span className="badge pruefen" data-neu-marke>neu in Sieb {neu}</span> : null}{stapelNeu(d.pfad) && <span className="badge gut" data-neu-stapel>neu aus Stapel</span>}</strong>
      {(zielGrund(d) || z.uebergabeFehler[d.pfad]) && <button type="button" className="text-link zeile-fehler" data-zeile-fehler title={(zielGrund(d) || z.uebergabeFehler[d.pfad])} onClick={() => { setWas(feld); setAendern(true); }}>{(zielGrund(d) || z.uebergabeFehler[d.pfad])}</button>}{!(zielGrund(d) || z.uebergabeFehler[d.pfad]) && z.unterwegs[d.pfad] && <span className="grund" data-zeile-unterwegs>{z.unterwegs[d.pfad]}</span>}
      <span className="grund" title={[w?.grund, felder.length > 1 ? `Noch offen: ${felder.map((f) => FELD_NAMEN[f as FeldName]).join(", ")}` : ""].filter(Boolean).join(" · ")}>{FELD_NAMEN[feld]}: <b>{w?.wert || "–"}</b> · {w?.grund || "nicht erkannt"}</span>
      {felder.length > 1 && <span className="grund noch-offen">Noch offen: {felder.map((f) => FELD_NAMEN[f as FeldName]).join(", ")}</span>}
      
      
    </div>
    <div className="pruef-aktionen">
      <button type="button" className="button klein nur-symbol" aria-pressed={auge} aria-label={`${d.name} ansehen`} title="Ansehen, teilen oder entfernen" onClick={() => setAuge(!auge)} data-auge><Eye size={15}/></button>
      {!aendern ? <>
        {w?.wert && <button type="button" className="button klein" onClick={() => z.aendern(d.pfad, feld, w.wert)} aria-label="Stimmt" title="Stimmt – Vorschlag übernehmen" data-stimmt><Circle size={15}/><span className="stimmt-wort">Stimmt</span></button>}
        <button type="button" className="button klein nur-symbol" onClick={() => { setWas(feld); setWert(w?.wert || ""); setAendern(true); }} aria-label="Ändern" title="Von Hand ändern: Art, Bereich, Absender, Person, Datum, Frist" data-korrigieren><Pencil size={15}/></button>
        <button type="button" className="button klein nur-symbol" aria-label={`${d.name} entfernen`} title="Aus dem Organizer nehmen (Original bleibt)" onClick={() => { if (confirm(`„${anzeige(d.name)}“ aus dem Organizer nehmen? Das Original bleibt unverändert.`)) z.entfernen([d.pfad]); }} data-pruef-papierkorb><Trash2 size={15}/></button>
      </> : null}
    </div>
    {aendern && <div style={{ gridColumn: "1 / -1" }}><FeldAendern z={z} d={d} start={was as AkteFeld} fertig={() => setAendern(false)}
      nachher={(f, w) => { /* Klaus 20.11.: „Betrifft: Forschung“ übernommen, aber die Zeile blieb – offen war der Absender. Sagen, was gespeichert ist und was noch fehlt. */ if (f !== feld) z.setMeldung({ text: `${anzeige(d.name)}: ${AKTE_NAMEN[f]} „${w.trim()}“ übernommen. Noch offen: ${FELD_NAMEN[feld]} – „Stimmt“ oder Stift.` }); }}/></div>}
    {auge && <div style={{ gridColumn: "1 / -1" }}><Steckbrief z={z} d={d} bearbeiten={() => { setAuge(false); setWas(feld); setWert(w?.wert || ""); setAendern(true); }}/></div>}
  </div>;
}


// Doppelte (gleicher Inhalt, Byte für Byte): je Paar die Dateien nebeneinander, Haken = behalten (Muster wie in der Familienakte
// beim Einlesen einer Sicherung, Klaus 15.11.2026). Die Wahl merkt sich der Organizer.
function DoppelteKarte({ z }: { z: AppZustand }) {
  const [auge, setAuge] = useState<string | null>(null); // Klaus 28.11.: vergleichen können, bevor er entscheidet
  const gruppen = useMemo(() => {
    const m = new Map<string, Datei[]>();
    for (const d of z.dateien) if (d.sha256 && !d.auffaellig) { const l = m.get(d.sha256) || []; l.push(d); m.set(d.sha256, l); }
    return [...m.entries()].filter(([, l]) => l.length > 1 && l.some((d) => d.doppeltVon));
  }, [z.dateien]);
  const [alle, setAlle] = useState(false);
  const [menue, setMenue] = useState(false);
  const [lOffen, setLOffen] = useListeOffen("doppelt"); // vor dem frühen Ende (Reihenfolge der Hooks)
  if (!gruppen.length) return null;
  const kopien = (l: Datei[]) => l.filter((d) => d.doppeltVon).map((d) => d.pfad);
  const datum = (t: number) => t ? new Date(t).toLocaleDateString("de-DE") : "–";
  const alleNach = (juenger: boolean) => z.behalten(gruppen.map(([sha, l]) => ({ sha, pfad: [...l].sort((a, b) => juenger ? b.geaendert - a.geaendert : a.geaendert - b.geaendert)[0].pfad })), `Bei allen ${gruppen.length} Paaren die ${juenger ? "jüngere" : "ältere"} Datei behalten.`);
  void alle; void setAlle;
  const sichtbar = listeSichtbar(gruppen, lOffen, "doppelt");
  return <section className="card" data-doppelte>
    <div className="card-heading"><h2>Doppelte: welche behalten? <span className="badge">{gruppen.length}</span></h2>
      <Info titel="Doppelt" punkte={["Gleicher Inhalt, Byte für Byte.", "Vorgewählt ist die Datei ohne „Kopie“ im Namen, sonst die ältere – du entscheidest per Haken.", "Die andere wird nur nicht weitergegeben. Die Originale auf dem Gerät bleiben unberührt.", "„Beide behalten“: z. B. Download und derselbe Befund als Mail-Anhang – keine gilt dann als Kopie.", "Geänderte Fassungen sind nie „doppelt“, sondern „ähnlich“: beide bleiben."]}/></div>
    <div className="doppelt-menue-ort"><button type="button" className="button klein" aria-expanded={menue} aria-label="Alle Paare auf einmal" title="Alle Paare auf einmal: ältere oder jüngere behalten, Kopien herausnehmen" onClick={() => setMenue(!menue)} data-doppelt-menue><Trash2 size={15}/></button>
      {menue && <div className="doppelt-menue" role="menu">
        <button type="button" role="menuitem" onClick={() => { setMenue(false); alleNach(false); }} data-doppelt-alle-aelter>Alle: ältere behalten</button>
        <button type="button" role="menuitem" onClick={() => { setMenue(false); alleNach(true); }} data-doppelt-alle-juenger>Alle: jüngere behalten</button>
        <button type="button" role="menuitem" onClick={() => { setMenue(false); const k = kopien(gruppen.flatMap(([, l]) => l)); if (confirm(`${k.length} Kopien aus dem Organizer nehmen? Die Originale auf dem Gerät bleiben unverändert.`)) z.entfernen(k, `${k.length} Kopien`); }} data-doppelt-alle-raus>Alle Kopien aus dem Organizer nehmen</button>
      </div>}</div>
    <div className="liste-kasten" data-liste-kasten="doppelt">{sichtbar.map(([sha, l]) => <div key={sha} className="doppelt-paar" data-doppelt-paar={sha}>
      <div className="doppelt-name"><span>{anzeige((l.find((d) => !d.doppeltVon) || l[0]).name)}</span><span style={{ display: "flex", gap: 6 }}><button type="button" className="button klein" title="Beide behalten: keine gilt als Kopie (z. B. Download und Mail-Anhang)" onClick={() => z.behalten([{ sha, pfad: ALLE_BEHALTEN }], "Beide behalten – keine gilt mehr als Kopie. „Zurück“ auf der Seite Sortieren macht es rückgängig.")} data-doppelt-beide>Beide behalten</button><button type="button" className="button klein" aria-label="Kopie dieses Paars aus dem Organizer nehmen" title="Kopie aus dem Organizer nehmen (Original bleibt)" onClick={() => z.entfernen(kopien(l), "Kopie")} data-doppelt-paar-raus><Trash2 size={14}/></button></span></div>
      <div className="doppelt-seiten">{l.map((d) => <label key={d.pfad} className={`doppelt-seite${d.doppeltVon ? "" : " behalten"}`}>
        <input type="radio" name={`dp-${sha}`} checked={!d.doppeltVon} onChange={() => z.behalten([{ sha, pfad: d.pfad }])} data-doppelt-behalten={d.pfad}/>
        <span><strong className="leise" style={{ fontSize: 12 }}>{d.doppeltVon ? "Kopie" : "behalten"}</strong><br/><span className="doppelt-ort">{d.pfad}</span><br/><span className="leise" style={{ fontSize: 12 }}>geändert {datum(d.geaendert)}</span></span>
        <button type="button" className="button klein nur-symbol" style={{ marginLeft: "auto", alignSelf: "flex-start" }} aria-pressed={auge === d.pfad} aria-label={`${d.name} ansehen`} title="Ansehen" onClick={(e) => { e.preventDefault(); setAuge(auge === d.pfad ? null : d.pfad); }} data-doppelt-auge={d.pfad}><Eye size={15}/></button>
      </label>)}</div>
      {auge && l.some((d) => d.pfad === auge) && <div data-doppelt-ansicht><Steckbrief z={z} d={l.find((d) => d.pfad === auge)!}/></div>}
    </div>)}
    </div>
    <MehrZeigen id="doppelt" n={gruppen.length} offen={lOffen} setOffen={setLOffen}/>

  </section>;
}

/** 0.4.62 (HS-WPP 25.12.2026): eine Akte meldete „lag schon da“. Der Brief bleibt, bis du bestätigst, dass es derselbe ist; „Ist ein anderer“ schickt ihn bei der
 *  nächsten Übergabe noch einmal dorthin. */
function SchonDaListe({ z, dateien }: { z: AppZustand; dateien: Datei[] }) {
  const [auge, setAuge] = useState(""), [offen, setOffen] = useListeOffen("schon-da");
  if (!dateien.length) return null;
  const n = dateien.length, wo = (d: Datei) => `Lag schon ${d.schonDa!.map((i) => inWort(rahmenName(i))).join(" und ")}`;
  return <section className="card" data-schon-da-liste>
    <div className="card-heading"><h2><ListenKopf id="schon-da" titel="Lag schon da" n={n} offen={offen} setOffen={setOffen}/></h2>
      <Info titel="Lag schon da" punkte={["Die Akte hat diese Briefe wiedererkannt und nicht neu abgelegt. Sie bleiben hier, bis du bestätigst.", "„Bestätigen“: Es ist derselbe Brief – er geht aus der Liste, die Datei im Arbeitsordner auch.", "„Ist ein anderer“: Er bleibt hier und geht bei der nächsten Übergabe noch einmal mit."]}/></div>
    <div className="listen-leiste"><button type="button" className="button klein ziel-frage" onClick={() => { if (n < 2 || confirm(`Sind es bei allen ${n} dieselben Briefe wie in der Akte? Dann gehen sie aus der Liste.`)) z.schonBestaetigen(dateien.map((d) => d.pfad)); }} data-schon-alle>Alle bestätigen? ({n})</button></div>
    <div className="liste-kasten" data-liste-kasten="schon-da">{listeSichtbar(dateien, offen, "schon-da").map((d) => <div key={d.pfad} className="pruef-zeile schon-zeile" data-schon-da={d.pfad}>
      <div className="zeile-text"><strong title={nameHinweis(d)} className="mit-mitte"><button type="button" className="text-link name-link" onClick={() => setAuge(auge === d.pfad ? "" : d.pfad)}><MitteName name={listenName(d)}/></button></strong><span className="grund">{wo(d)}</span></div>
      <span className="schon-knoepfe"><button type="button" className="button klein symbol-handy" onClick={() => z.schonBestaetigen([d.pfad])} title="Derselbe Brief – aus der Liste nehmen" aria-label="Bestätigen: derselbe Brief" data-schon-ja><Check size={15}/><span className="knopf-wort">Bestätigen</span></button>
        <button type="button" className="button klein" onClick={() => z.schonAndere(d.pfad)} title="Bleibt hier und geht bei der nächsten Übergabe noch einmal mit" data-schon-nein><KurzWort lang="Ist ein anderer" kurz="Anderer"/></button></span>
      {auge === d.pfad && <div style={{ gridColumn: "1 / -1" }}><Steckbrief z={z} d={d}/></div>}
    </div>)}</div>
    <MehrZeigen id="schon-da" n={n} offen={offen} setOffen={setOffen}/>
  </section>;
}

// Abgleich mit der Fingerabdruck-Liste der Familienakte (nur Pro mit Pro-Tresor, Plan Private Akte 03.12.2026 S2): Bedienung wie bei den
// eigenen Doppelten. „Schon in der Akte“ geht nicht mit; „ähnlich wie … in der Akte“: Auge, Beide behalten, Weglassen.
function AkteKarte({ z }: { z: AppZustand }) {
  const [auge, setAuge] = useState<string | null>(null);
  const [alle, setAlle] = useState(false);
  const gleich = useMemo(() => z.dateien.filter((d) => d.inAkte?.art === "gleich"), [z.dateien]);
  const aehnlich = useMemo(() => z.dateien.filter((d) => d.inAkte?.art === "aehnlich"), [z.dateien]);
  const [lOffen, setLOffen] = useListeOffen("aehnlich"); // vor dem frühen Ende (Reihenfolge der Hooks)
  if (z.akte.status === "kein" && !gleich.length && !aehnlich.length) return null;
  void alle; void setAlle;
  const sichtbar = listeSichtbar(aehnlich, lOffen, "aehnlich");
  const knopf = z.akte.status === "offen" ? "Neu abgleichen" : "Mit der Familienakte abgleichen";
  return <section className="card" data-akte-abgleich={z.akte.status}>
    <div className="card-heading"><h2>In der Familienakte {(gleich.length + aehnlich.length) > 0 && <span className="badge">{gleich.length + aehnlich.length}</span>}</h2>
      <Info titel="Abgleich mit der Akte" punkte={["Die Familienakte legt eine Liste in den Pro-Tresor: je Datei nur Prüfsumme, PDF-Kennung, Absender, Datum, Titel und Größe – kein Text.", "„Schon in der Akte“: gleicher Inhalt, Byte für Byte. Geht nicht noch einmal mit.", "„Ähnlich wie … in der Akte“: gleiche PDF-Kennung oder gleicher Absender, gleiches Datum und ähnlicher Titel. Erst entscheiden: beide behalten oder weglassen.", "Weglassen nimmt die Datei nur aus dem Organizer. Das Original bleibt."]}/></div>
    <div className="button-row">
      <button type="button" className="button klein" onClick={() => void z.akteAbgleich(true)} data-akte-abgleichen>{knopf}</button>
      {z.akte.status === "offen" && <span className="leise" data-akte-stand>{z.akte.hinweis || `${z.akte.eintraege ?? 0} Dateien in der Liste der Akte`}</span>}
      {z.akte.status === "gesperrt" && <span className="leise">Der Pro-Tresor ist gesperrt.</span>}
      {z.akte.status === "fehler" && <span className="leise">{z.akte.hinweis}</span>}
    </div>
    {gleich.length > 0 && <div style={{ marginTop: 12 }} data-akte-gleich>
      <div className="doppelt-name"><span><strong>{gleich.length}</strong> schon in der Akte – gehen nicht mit</span>
        <button type="button" className="button klein" title="Aus dem Organizer nehmen (Originale bleiben)" onClick={() => { if (confirm(`${gleich.length} Dateien, die schon in der Familienakte liegen, aus dem Organizer nehmen? Die Originale bleiben unverändert.`)) z.entfernen(gleich.map((d) => d.pfad), `${gleich.length} schon in der Akte`); }} data-akte-gleich-raus><Trash2 size={14}/>Aus dem Organizer</button></div>
      <ul className="leise" style={{ margin: "6px 0 0", paddingLeft: 18 }}>{gleich.slice(0, 5).map((d) => <li key={d.pfad} title={d.inAkte!.grund}>{anzeige(d.name)}</li>)}{gleich.length > 5 && <li>…</li>}</ul>
    </div>}
    <div className="liste-kasten" data-liste-kasten="aehnlich">{sichtbar.map((d) => <div key={d.pfad} className="doppelt-paar" data-akte-aehnlich={d.pfad}>
      <div className="doppelt-name"><span>{anzeige(d.name)}</span><span style={{ display: "flex", gap: 6 }}>
        <button type="button" className="button klein nur-symbol" aria-pressed={auge === d.pfad} aria-label={`${d.name} ansehen`} title="Ansehen" onClick={() => setAuge(auge === d.pfad ? null : d.pfad)} data-akte-auge={d.pfad}><Eye size={15}/></button>
        <button type="button" className="button klein" title="Beide behalten: die Datei geht mit an die Akte" onClick={() => z.akteBeideBehalten([d.pfad])} data-akte-beide={d.pfad}>Beide behalten</button>
        <button type="button" className="button klein symbol-handy" aria-label="Weglassen" title="Weglassen: aus dem Organizer nehmen (Original bleibt)" onClick={() => z.entfernen([d.pfad], "Weggelassen: 1 Datei")} data-akte-weglassen={d.pfad}><Trash2 size={14}/><span className="knopf-wort">Weglassen</span></button>
      </span></div>
      <p className="leise" style={{ margin: "4px 0 0" }}>ähnlich wie „{d.inAkte!.titel}“ in der Akte – {d.inAkte!.grund.replace(/ wie „.*?“ in der Familienakte/, "")}</p>
      {auge === d.pfad && <div data-akte-ansicht><Steckbrief z={z} d={d}/></div>}
    </div>)}
    </div>
    <MehrZeigen id="aehnlich" n={aehnlich.length} offen={lOffen} setOffen={setLOffen}/>
  </section>;
}

// Fotos ohne lesbaren Text: selbst zuordnen oder gesammelt aus dem Organizer nehmen (Klaus 15.11.2026). Gelöscht wird nichts.
function FotosOhneTextKarte({ z }: { z: AppZustand }) {
  const fotos = useMemo(() => z.dateien.filter((d) => d.art === "bild" && !d.volltext && !d.doppeltVon && !d.auffaellig), [z.dateien]);
  if (!fotos.length) return null;
  return <section className="card" data-fotos-ohne-text>
    <div className="card-heading"><h2>Fotos ohne Text <span className="badge">{fotos.length}</span></h2>
      <Info titel="Fotos ohne Text" punkte={["Die Texterkennung hat darin keine Schrift gefunden (Urlaubsbild, Bildschirmfoto ohne Text, zu unscharf).", "Selbst zuordnen: Auge an der Datei, dann Stift.", "Oder alle aus dem Organizer nehmen – sie werden dann nicht sortiert und nicht weitergegeben.", "Gelöscht wird nichts: wer ein Bild nicht mehr braucht, löscht es selbst auf dem Gerät."]}/></div>
    <div className="button-row"><button type="button" className="button symbol-handy" aria-label="Alle aus dem Organizer nehmen" title="Alle aus dem Organizer nehmen (Originale bleiben)" onClick={() => { if (confirm(`${fotos.length} Fotos ohne Text aus dem Organizer nehmen? Die Originale bleiben unverändert.`)) z.entfernen(fotos.map((d) => d.pfad), `${fotos.length} Fotos ohne Text`); }} data-fotos-entfernen><Trash2 size={16}/><span className="knopf-wort">Alle aus dem Organizer nehmen</span></button></div>
  </section>;
}

export function SortierenSeite({ z, gehe }: P) {
  // 2.28.124 (Knopf antwortet sofort): Sieben blockiert den Browser – erst die Punkte am Knopf zeichnen, dann sieben
  const [siebt, siebenRun] = useTipp(); const [siebWas, setSiebWas] = useState(0);
  const sieben = (f: () => unknown, was = 1) => { setSiebWas(was); siebenRun(f); };
  // Zuerst, was im letzten Sieb neu hängen blieb (Marke „neu in Sieb N“), dann das Ältere.
  const neuOffen = (d: Datei) => istUnsicher(d, z.stufe);
  const schon = useMemo(() => z.dateien.filter((d) => d.schonDa), [z.dateien]); // 0.4.62: eigene Liste oben, bis du bestätigst
  const offen = useMemo(() => { const l = z.dateien.filter((d) => !d.schonDa && offenBei(d)); return [...l.filter(neuOffen), ...l.filter((d) => !neuOffen(d))]; }, [z.dateien, z.stufe]);
  const neuZahl = useMemo(() => offen.filter(neuOffen).length, [offen, z.stufe]);
  // 0.4.44 (HS3/Klaus 16.12.): bestätigen lässt sich nur, was ALLE Siebe durch hat („Fertig sortiert“); der Rest ist „In Arbeit“ – ohne Haken
  // (vorher stand Ungesiebtes unter „Sicher bis hierher“ und ließ sich mit leeren Feldern bestätigen).
  const sicher = useMemo(() => z.dateien.filter((d) => !d.schonDa && !offenBei(d) && !gesperrt(d) && gesiebt(d)), [z.dateien]);
  const inArbeit = useMemo(() => z.dateien.filter((d) => !d.schonDa && !offenBei(d) && !gesperrt(d) && !d.doppeltVon && !gesiebt(d)), [z.dateien]);
  const liegen = z.dateien.length - schon.length - offen.length - sicher.length - inArbeit.length;
  const [alle, setAlle] = useState(false);
  const [pOffen, setPOffen] = useListeOffen("pruefen"), [fOffen, setFOffen] = useListeOffen("fertig"), [aOffen, setAOffen] = useListeOffen("arbeit");
  // 2.28.121 (Klaus 15.12.): oben EIN Haken „Bestätigen (n)“ wie im Mail-Programm (Tipp = alle bestätigt, noch ein Tipp = alle zurück,
  // Teilauswahl = Strich), darunter nur Haken. Haken an = die Familienakte nimmt die Datei so an.
  const fertigZahl = useMemo(() => sicher.filter(istFertig).length, [sicher]);
  // Alles auf einmal (Klaus 18.11.): Haken je Zeile, „Alle auswählen“, ein Knopf übernimmt die Vorschläge – ohne Haken für alle offenen.
  const wahl = z.wahl, setWahl = (n: Set<string> | ((w: Set<string>) => Set<string>)) => z.wahlSetzen(offen.map((d) => d.pfad), n);
  const gewaehlt = useMemo(() => offen.filter((d) => wahl.has(d.pfad)).map((d) => d.pfad), [offen, wahl]);
  const [neuAusP, setNeuAusP] = useState<string[] | null>(null);
  const [sammelOffen, setSammelOffen] = useState(false);
  // 0.4.58: Auswahl-Modus und Reihenfolge für „Fertig sortiert“
  const [ordnung, setOrdnungJetzt] = useState<FertigOrdnung>(() => { try { const o = localStorage.getItem(ORDNUNG_KEY); return FERTIG_ORDNUNG.some(([k]) => k === o) ? o as FertigOrdnung : "gewohnt"; } catch { return "gewohnt"; } });
  const setOrdnung = (o: FertigOrdnung) => { setOrdnungJetzt(o); try { localStorage.setItem(ORDNUNG_KEY, o); } catch { /* nur diese Sitzung */ } };
  const [waehlt, setWaehlt] = useState(() => sicher.some((d) => z.wahl.has(d.pfad))), fWahl = z.wahl, setFWahl = (n: Set<string> | ((w: Set<string>) => Set<string>)) => z.wahlSetzen(sicher.map((d) => d.pfad), n);
  const [neuAusF, setNeuAusF] = useState<string[] | null>(null), [namenF, setNamenF] = useState<string[] | null>(null);
  // Teile in der gewählten Reihenfolge; innerhalb eines Teils ordnet die Liste wie gewohnt nach Gruppen
  const teile = useMemo((): Array<{ name: string; dateien: Datei[] }> => {
    // Was die Akte nicht angenommen hat, steht vorn – sonst läge der Grund bei zugeklappter Liste (8 Zeilen) im Verborgenen
    if (ordnung === "gewohnt") { const nicht = (d: Datei) => !!uebergabeGrund(z, d), vorn = sicher.filter(nicht); return vorn.length ? [{ name: "Nicht übergeben", dateien: vorn }, { name: "Übrige", dateien: sicher.filter((d) => !nicht(d)) }].filter((t) => t.dateien.length) : [{ name: "", dateien: sicher }]; }
    if (ordnung === "ohne-absender") return [{ name: "", dateien: sicher.filter((d) => ungenauGruende(d).includes("ohne Absender")) }];
    const p = ordnung === "unsicher" ? istUnsicherFertig : (d: Datei) => ungenauGruende(d).length > 0;
    const vorn = sicher.filter(p), rest = sicher.filter((d) => !p(d));
    return [{ name: ordnung === "unsicher" ? "Unsicher" : "Ungenau benannt", dateien: vorn }, { name: "Übrige", dateien: rest }].filter((t) => t.dateien.length);
  }, [sicher, ordnung, z.uebergabeFehler]);
  const teileMitGruppen = useMemo(() => teile.map((t) => ({ ...t, gruppen: gruppenNachAbsender(t.dateien) })), [teile]); // 0.4.59: Gruppen aus der ganzen Liste – Zahl und Haken gelten für die ganze Gruppe, auch wenn nur ein Teil der Zeilen zu sehen ist
  const reihe = useMemo(() => teileMitGruppen.flatMap((t) => t.gruppen.flatMap((g) => g.dateien)), [teileMitGruppen]); // so, wie die Liste steht – „20 · 30 · 50“ nimmt die ersten davon
  const fGewaehlt = useMemo(() => reihe.filter((d) => fWahl.has(d.pfad)).map((d) => d.pfad), [reihe, fWahl]);
  // 0.4.57 (HS5/Klaus 23.12.): „Gemeinsam ändern“ auch unter „Fertig sortiert“ – je Gruppe („g:Name“) oder für alle bestätigten („alle“)
  const [sammelFertig, setSammelFertig] = useState<string | null>(null);
  useEffect(() => { z.auswahlMerken(waehlt && fGewaehlt.length ? fGewaehlt : gewaehlt); return () => z.auswahlMerken([]); }, [gewaehlt, fGewaehlt, waehlt]); // eslint-disable-line react-hooks/exhaustive-deps
  const zuNehmen = gewaehlt.length ? gewaehlt : offen.map((d) => d.pfad);
  const alleNehmen = () => {
    const n = zuNehmen.length;
    if (n > 1 && !confirm(`Bei ${n} Dateien den Vorschlag übernehmen, ohne einzeln zu prüfen? Zurücknehmen geht unter „Verlauf“.`)) return;
    z.alleUebernehmen(zuNehmen); setWahl(new Set());
  };
  if (!z.dateien.length) return <><Seitentitel symbol={<ListChecks size={24}/>} titel="Sortieren"/><section className="card"><p>Noch kein Ordner gelesen.</p><button type="button" className="button primary" onClick={() => gehe("ordner")}><FolderOpen size={18}/>Ordner wählen</button></section></>;
  void alle; void setAlle;
  const sichtbar = listeSichtbar(offen, pOffen, "pruefen"), sicherSichtbar = listeSichtbar(reihe, fOffen, "fertig"), arbeitSichtbar = listeSichtbar(inArbeit, aOffen, "arbeit");
  return <>
    <Seitentitel symbol={<ListChecks size={24}/>} titel="Sortieren" info={<Info titel="Die Siebe" punkte={[
      "Jedes Sieb schaut genauer hin: erst die Art, dann der Briefkopf, dann Bereich und Nummern, dann der Absender, zuletzt der ganze Text.",
      "Was sicher ist, fällt durch. Was unsicher ist, bleibt hängen: „bitte prüfen“.",
      "Deine Korrektur gilt sofort für alle Dateien vom selben Absender.",
      "Gesperrte und doppelte Dateien bleiben liegen – sie werden nicht weitergegeben.",
      "„Ganz durchsieben“ läuft alle Siebe nacheinander und hält an, sobald etwas zu prüfen ist. Danach einfach noch einmal drücken.",
    ]}/>}/>
    <Zusammenfassung z={z} gehe={gehe}/>
    <section className="card" data-siebe>
      <Ablaufbild label="Siebe" schritte={STUFEN.map((s): Schritt => ({ titel: s.name, unter: s.kurz, art: s.nr < z.stufe ? "gut" : s.nr === z.stufe ? "hervor" : "aus" }))}/>
      <div className="button-row" style={{ marginTop: 14 }}>
        <button type="button" className="button primary" disabled={z.stufe >= 5} aria-busy={siebt || undefined} onClick={() => sieben(() => z.naechstes())} data-naechstes><TippPunkte an={siebt && siebWas === 1}/>Nächstes Sieb</button>
        <button type="button" className="button" disabled={z.stufe >= 5} aria-busy={siebt || undefined} onClick={() => sieben(() => z.naechstes(5), 5)} aria-label="Ganz durchsieben" title="Ganz durchsieben: alle Siebe nacheinander, hält an, wenn etwas zu prüfen ist" data-durchsieben><TippPunkte an={siebt && siebWas === 5}/><span className="nur-breit">Ganz durchsieben</span><span className="nur-schmal">Durchsieben</span></button>
        <button type="button" className="button symbol-handy" aria-label="Sieb zurück" title="Sieb zurück" disabled={!z.kannZurueck()} onClick={() => z.zurueck()} data-zurueck><Undo2 size={17}/><span className="knopf-wort">Sieb zurück</span></button>
        {/* 2.28.131 (HS5/Klaus 20.12.): von Hand neu einordnen – mit Haken in „Bitte prüfen“ nur die gewählten, sonst die ganze Liste; Bestätigtes und Stift bleiben */}
        <button type="button" className="button symbol-handy" aria-label={gewaehlt.length ? `Neu einordnen (${gewaehlt.length})` : "Neu einordnen"} title={gewaehlt.length ? `Die ${gewaehlt.length} gewählten Dateien mit den heutigen Regeln und Personen der Akte neu einordnen – Bestätigtes und von dir Geändertes bleiben, Widersprüche stehen auf „bitte prüfen“` : "Alle Dateien mit den heutigen Regeln und Personen der Akte neu einordnen – Bestätigtes und von dir Geändertes bleiben, Widersprüche stehen auf „bitte prüfen“"} disabled={!z.dateien.some((d) => d.stufe >= 2)} onClick={() => z.neuEinordnenHand(gewaehlt.length ? gewaehlt : undefined)} data-neu-einordnen><RefreshCw size={17}/><span className="knopf-wort">Neu einordnen{gewaehlt.length ? ` (${gewaehlt.length})` : ""}</span></button>
      </div>
      <Meldung z={z} gehe={gehe}/>
      <SammelErgebnis z={z} seite="sortieren"/>
    </section>
    <SchonDaListe z={z} dateien={schon}/>
    <Abschluss z={z}/>
    {/* 0.4.45 (Klaus 17.12., Erste Bildschirmseite): „Mit großer KI sortieren“ vor den Listen – auf einen Blick sichtbar */}
    <KiSortierenKarte z={z}/>
    {offen.length === 0 ? <p className="status-zeile" data-nichts-offen>Bitte prüfen: nichts{z.stufe >= 5 ? " – alles sortiert." : "."}</p>
    : <section className="card" data-pruefliste>
      <div className="card-heading"><h2><ListenKopf id="pruefen" titel="Bitte prüfen" n={offen.length} offen={pOffen} setOffen={setPOffen} badge="pruefen"/>{neuZahl > 0 && neuZahl < offen.length && <span className="leise" style={{ marginLeft: 8, fontWeight: 400 }} data-neu-zahl>davon {neuZahl} neu aus Sieb {z.stufe}</span>}</h2>
        <Info titel="Prüfen" punkte={["„Stimmt“ bestätigt den Vorschlag.", "Der Stift setzt einen eigenen Wert.", "Keine Zeit zum Prüfen? „Alle übernehmen“ bestätigt alle Vorschläge auf einmal – mit Haken nur die gewählten.", "Beides merkt sich der Organizer und lernt daraus.", "Rückgängig unter „Verlauf“."]}/></div>
      {<><div className="listen-leiste" data-pruef-leiste>
            <AlleHaken gesamt={offen.length} gewaehlt={gewaehlt.length} setzen={(an) => setWahl(an ? new Set(offen.map((d) => d.pfad)) : new Set())} data="data-pruef-alle"/>
            <Schnellwahl gesamt={offen.length} gewaehlt={gewaehlt.length} setzenN={(n) => setWahl(new Set(offen.slice(0, n).map((d) => d.pfad)))} data="data-pruef-schnell"/>
            <button type="button" className="button klein primary ohne-symbol-handy" onClick={alleNehmen} title="Die Vorschläge übernehmen, ohne einzeln zu prüfen" aria-label={gewaehlt.length && gewaehlt.length < offen.length ? `Auswahl übernehmen (${gewaehlt.length})` : "Alle übernehmen"} data-alle-uebernehmen><Check size={15}/>{gewaehlt.length && gewaehlt.length < offen.length ? <KurzWort lang={`Auswahl übernehmen (${gewaehlt.length})`} kurz={`Übernehmen (${gewaehlt.length})`}/> : <KurzWort lang={"Alle übernehmen"} kurz={"Übernehmen"}/>}</button>
            <button type="button" className="button klein ohne-symbol-handy" disabled={!gewaehlt.length} onClick={() => kiWahlSetzen(gewaehlt)} title="Die gewählten Dateien pseudonymisiert an die große KI – Text erkennen, wo er fehlt, dann sortieren und benennen" aria-label={kiKnopfText(gewaehlt.length).lang} data-ki-bearbeiten><Sparkles size={15}/><KurzWort lang={kiKnopfText(gewaehlt.length).lang} kurz={kiKnopfText(gewaehlt.length).kurz}/></button>
            <NeuAuswertenKnopf n={gewaehlt.length} tun={() => setNeuAusP(neuAusP ? null : gewaehlt)} data="data-neu-auswerten"/>
            {/* 2.28.131: mehrere gewählt → gemeinsam ändern (Absender, Person, Bereich, Art, Titelmuster) */}
            <button type="button" className="button klein symbol-handy" disabled={gewaehlt.length < 2} onClick={() => setSammelOffen((x) => !x)} title="Ein Feld oder das Titelmuster für alle gewählten Dateien auf einmal ändern – mit Vorschau und Rückgängig" aria-label={gewaehlt.length >= 2 ? `Gewählte ${gewaehlt.length} ändern` : "Gewählte ändern"} data-sammel-knopf><Pencil size={15}/><span className="knopf-wort">{gewaehlt.length >= 2 ? `Gewählte ${gewaehlt.length} ändern` : "Gewählte ändern"}</span></button>
          </div>
          <NeuAuswertenErgebnis z={z}/>
          {neuAusP && <NeuAuswerten z={z} pfade={neuAusP} fertig={() => { setNeuAusP(null); setWahl(new Set()); }}/>}
          {sammelOffen && gewaehlt.length >= 2 && <SammelBearbeiten z={z} pfade={gewaehlt} fertig={() => { setSammelOffen(false); setWahl(new Set()); }}/>}
          <div className="liste-kasten" data-liste-kasten="pruefen">{sichtbar.map((d) => <PruefZeile key={d.pfad} z={z} d={d} neu={neuOffen(d) && neuZahl < offen.length ? z.stufe : 0} gewaehlt={wahl.has(d.pfad)} waehlen={(an) => setWahl((w) => { const n = new Set(w); if (an) n.add(d.pfad); else n.delete(d.pfad); return n; })}/>)}</div>
          <MehrZeigen id="pruefen" n={offen.length} offen={pOffen} setOffen={setPOffen}/></>}
    </section>}
    {sicher.length > 0 && <section className="card" data-sicherliste>
      <div className="card-heading"><h2 data-fertig-titel><ListenKopf id="fertig" titel="Fertig sortiert" n={sicher.length} offen={fOffen} setOffen={setFOffen}/></h2>{/* HS3 15.12.: nur EINE Zahl – die steht am Haken „Bestätigen (n)“ */}
        <Info titel="Bestätigen" punkte={["Haken an = bestätigt: geht bei der Übergabe so in die Akte. Der Haken oben bestätigt alle, noch ein Tipp nimmt alle zurück.", "Ein Strich links: ein Feld ist unsicher – der Stift zeigt welches.", "Hier steht nur, was durch alle Siebe ist. Ändert sich danach ein Feld, ist der Haken wieder weg.", "Das Auge zeigt die Datei; dort lässt sie sich auch ändern, teilen oder entfernen."]}/></div>
      {sicher.length === 0 ? <p className="leise">Noch nichts.</p>
        : <><div className={`listen-leiste fertig-leiste${waehlt ? " waehlt" : ""}`} data-bestaetigen-leiste>
            {waehlt ? <>
              <AlleHaken gesamt={reihe.length} gewaehlt={fGewaehlt.length} setzen={(an) => setFWahl(an ? new Set(reihe.map((d) => d.pfad)) : new Set())} data="data-fertig-alle"/>
              <Schnellwahl gesamt={reihe.length} gewaehlt={fGewaehlt.length} setzenN={(n) => setFWahl(new Set(reihe.slice(0, n).map((d) => d.pfad)))} data="data-fertig-schnell"/>
              <button type="button" className="button klein nur-breit" disabled={!fGewaehlt.length} onClick={() => kiWahlSetzen(fGewaehlt)} title="Die gewählten noch einmal an die große KI – was von dir ist, wird nie still überschrieben" aria-label={kiKnopfText(fGewaehlt.length).lang} data-fertig-ki><Sparkles size={15}/>Mit KI ({fGewaehlt.length})</button>
              <SammelKnopf n={fGewaehlt.length} wort={fGewaehlt.length === reihe.length ? "Alle" : "Gewählte"} tun={() => setSammelFertig(sammelFertig === "gewaehlt" ? null : "gewaehlt")} data="gewaehlt"/>
              <NamenKnopf n={fGewaehlt.length} tun={() => setNamenF(namenF ? null : fGewaehlt)}/>
              <Mehr><button type="button" className="text-link nur-schmal" disabled={!fGewaehlt.length} onClick={() => kiWahlSetzen(fGewaehlt)} data-fertig-ki-menue>{kiKnopfText(fGewaehlt.length).lang}</button>
                <button type="button" className="text-link neu-auswerten-knopf" disabled={!fGewaehlt.length} onClick={() => setNeuAusF(neuAusF ? null : fGewaehlt)} data-fertig-neu-auswerten>Neu auswerten</button></Mehr>
            </> : <>
              <AlleHaken gesamt={sicher.length} gewaehlt={fertigZahl} setzen={(an) => z.hakenSetzen(sicher.map((d) => d.pfad), an)} data="data-bestaetigen-alle" text={`Bestätigen (${sicher.length})`}/>
              <NamenKnopf n={sicher.length} tun={() => setNamenF(namenF ? null : sicher.map((d) => d.pfad))}/>
            </>}
            {/* HS5 23.12.: ein Knopf mit zwei Zuständen an derselben Stelle, der Text sagt, was der Tipp tut */}
            {waehlt ? <button type="button" className="button klein symbol-handy" onClick={() => { setWaehlt(false); setFWahl(new Set()); setNeuAusF(null); setSammelFertig(null); setNamenF(null); }} title="Auswahl beenden" aria-label="Auswahl beenden" data-fertig-auswahl-aus><X size={15} aria-hidden="true"/><span className="knopf-wort">Auswahl beenden</span></button>
              : <button type="button" className="button klein" onClick={() => { setWaehlt(true); setSammelFertig(null); setNamenF(null); }} title="Dateien auswählen: noch einmal an die KI, neu auswerten oder gemeinsam ändern" data-fertig-auswahl>Auswählen</button>}
            {!waehlt && <label className="sicht-wahl"><span className="leise nur-breit">Ordnung</span><select value={ordnung} onChange={(e) => setOrdnung(e.target.value as FertigOrdnung)} aria-label="Ordnung der fertigen Dateien" data-fertig-ordnung>{FERTIG_ORDNUNG.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>}
          </div>
          {neuAusF && <NeuAuswerten z={z} pfade={neuAusF} fertig={() => setNeuAusF(null)}/>}
          <NamenErgebnis z={z}/>
          {namenF && namenF.length > 0 && <NamenNeu key={`${namenF.length}|${namenF[0]}|${namenF[namenF.length - 1]}`} z={z} pfade={namenF} fertig={() => setNamenF(null)}/>}
          {sammelFertig === "gewaehlt" && fGewaehlt.length > 1 && <SammelBearbeiten z={z} pfade={fGewaehlt} hakenBleibt alle={fGewaehlt.length === reihe.length} fertig={() => setSammelFertig(null)}/>}
          {!reihe.length && <p className="leise" data-fertig-leer>Nichts ohne Absender.</p>}
          <div className="liste-kasten" data-liste-kasten="fertig">{(() => { const da = new Set(sicherSichtbar.map((d) => d.pfad)); const zeile = (d: Datei) => <SicherZeile key={d.pfad} z={z} d={d} grund={ordnung === "ungenau" || ordnung === "ohne-absender"} wahl={waehlt ? { an: fWahl.has(d.pfad), setze: (an) => setFWahl((w) => { const n = new Set(w); if (an) n.add(d.pfad); else n.delete(d.pfad); return n; }) } : undefined}/>;
            return teileMitGruppen.map((t) => { const l = t.gruppen.map((g) => ({ ...g, zeigen: g.dateien.filter((d) => da.has(d.pfad)) })).filter((g) => g.zeigen.length); return !l.length ? null : <div key={`t:${t.name}`} data-fertig-teil={t.name || undefined}>
              {t.name && <p className="leise fertig-teil">{t.name} ({t.dateien.length})</p>}
              {l.map((g) => g.name
                ? <div key={`g:${g.name}`} className="absender-gruppe" data-absender-gruppe={g.name}>
                    <div className="gruppe-kopf">{waehlt ? <AlleHaken gesamt={g.dateien.length} gewaehlt={g.dateien.filter((d) => fWahl.has(d.pfad)).length} setzen={(an) => setFWahl((w) => { const n = new Set(w); for (const d of g.dateien) if (an) n.add(d.pfad); else n.delete(d.pfad); return n; })} data="data-gruppe-wahl" text={`${g.name} (${g.dateien.length})`}/>
                      : <><AlleHaken gesamt={g.dateien.length} gewaehlt={g.dateien.filter(istFertig).length} setzen={(an) => z.hakenSetzen(g.dateien.map((d) => d.pfad), an)} data="data-gruppe-haken" text={`${g.name} (${g.dateien.length})`}/><SammelKnopf n={g.dateien.length} wort="Diese" tun={() => setSammelFertig(sammelFertig === g.name ? null : g.name)} data={g.name}/></>}</div>
                    {sammelFertig === g.name && !waehlt && <SammelBearbeiten z={z} pfade={g.dateien.map((d) => d.pfad)} hakenBleibt fertig={() => setSammelFertig(null)}/>}
                    {g.zeigen.map(zeile)}</div>
                : g.zeigen.map(zeile))}</div>; }); })()}</div>
          <MehrZeigen id="fertig" n={reihe.length} offen={fOffen} setOffen={setFOffen}/></>}
      {liegen > 0 && <p className="leise" style={{ marginTop: 10 }}>{liegen} gesperrt oder doppelt – sie bleiben liegen und werden nicht weitergegeben.</p>}
    </section>}
    {inArbeit.length > 0 && <section className="card" data-in-arbeit-liste>
      <div className="card-heading"><h2><ListenKopf id="arbeit" titel="In Arbeit" n={inArbeit.length} offen={aOffen} setOffen={setAOffen}/><span hidden data-in-arbeit-zahl>{inArbeit.length}</span></h2>
        <Info titel="In Arbeit" punkte={["Diese Briefe sind noch nicht durch alle Siebe.", "Bestätigen geht erst danach – unter „Fertig sortiert“."]}/></div>
      <div className="liste-kasten" data-liste-kasten="arbeit">{arbeitSichtbar.map((d) => <div key={d.pfad} className={`pruef-zeile in-arbeit-zeile${stapelNeu(d.pfad) ? " neu-stapel" : ""}`} data-in-arbeit={d.pfad}>
        <div className="zeile-text"><strong title={nameHinweis(d)} className="mit-mitte"><MitteName name={listenName(d)}/></strong></div></div>)}</div>
      <MehrZeigen id="arbeit" n={inArbeit.length} offen={aOffen} setOffen={setAOffen}/>
    </section>}
    <DoppelteKarte z={z}/>
    <AkteKarte z={z}/>
    <FotosOhneTextKarte z={z}/>
  </>;
}

// ---------------- Finden ----------------
/** Steckbrief (Auge): nur Vorschau und Angaben – 0.4.44 (Klaus 16.12.) ohne eigenes Formular; „Bearbeiten“ öffnet das EINE Formular der Zeile. */
/** 2.28.125: Hauptbetrag mit Rolle („1.799,85 € · Auszahlung“), sonst das alte Feld `betrag`. */
const betragMitRolle = (d: Datei) => { const l = d.betraege || [], r = hauptRolle(d.felder.schriftstueck?.wert, l, !!d.gehalt), b = l.find((x) => x.rolle === r); return b ? `${centText(b.cent)} · ${rolleAnzeige(b.rolle)}` : d.felder.betrag?.wert || ""; };
/** 2.28.125 (für BookLedger): Hauptbetrag mit Rolle; aufgeklappt alle Beträge, je mit Stift (Änderung = „von dir“). */
function BetraegeZeile({ z, d }: { z: AppZustand; d: Datei }) {
  const liste = d.betraege || [];
  const haupt = hauptRolle(d.felder.schriftstueck?.wert, liste, !!d.gehalt), hb = liste.find((b) => b.rolle === haupt);
  const [bearb, setBearb] = useState<string | null>(null), [wert, setWert] = useState("");
  const quelle = (q: string) => (q === "du" ? "von dir" : q === "ki" ? "von KI" : "");
  return <><dt>Beträge</dt><dd data-betraege>
    <details>
      <summary data-betrag-haupt>{hb ? `${centText(hb.cent)} · ${rolleAnzeige(hb.rolle)}` : d.felder.betrag?.wert || `${liste.length} Beträge`}<span className="leise"> ({liste.length})</span></summary>
      {[...liste].sort((a, b) => (a.rolle === haupt ? -1 : b.rolle === haupt ? 1 : 0)).map((b) => <div key={b.rolle} className="betrag-zeile" data-betrag-rolle={b.rolle}>
        {bearb === b.rolle
          ? <form onSubmit={(e) => { e.preventDefault(); const c = centAus(wert); if (c) { z.betragSetzen(d.pfad, b.rolle, c); setBearb(null); } else { const el = e.currentTarget.querySelector("input"); el?.setCustomValidity("Bitte so eingeben: 1.234,56"); el?.reportValidity(); } }} style={{ display: "inline-flex", gap: 6 }}>
              <span>{rolleAnzeige(b.rolle)}</span><input className="feld-inline" value={wert} onChange={(e) => { e.target.setCustomValidity(""); setWert(e.target.value); }} aria-label={`${rolleAnzeige(b.rolle)} in Euro`} data-betrag-feld autoFocus/>
              <button type="submit" className="button klein" data-betrag-speichern>Übernehmen</button></form>
          : <><span>{rolleAnzeige(b.rolle)}: <b>{centText(b.cent)}</b>{quelle(b.quelle) && <span className="leise"> · {quelle(b.quelle)}</span>}{!b.sicher && <span className="leise" title={b.grund} data-betrag-pruefen> · bitte prüfen</span>}</span>
              <button type="button" className="button klein nur-symbol" aria-label={`${rolleAnzeige(b.rolle)} ändern`} title={`${rolleAnzeige(b.rolle)} ändern`} onClick={() => { setWert(centText(b.cent).replace(/\s*€$/, "")); setBearb(b.rolle); }} data-betrag-stift><Pencil size={14}/></button></>}
      </div>)}
    </details></dd></>;
}

export function Steckbrief({ z, d, bearbeiten }: { z: AppZustand; d: Datei; bearbeiten?: () => void }) {
  const [bild, setBild] = useState<string | null>(null);
  const [pdf, setPdf] = useState<{ bilder: string[]; seiten: number } | "laedt" | null>(null);
  // 0.4.45 (HS4/Klaus 17.12.): das Auge gibt sofort Rückmeldung – gedrückt und vier Punkte, bis die Vorschau da ist (das Holen des Originals dauert manchmal)
  const [holt, setHolt] = useState(false);
  const [gross, setGross] = useState(false);
  // 0.4.45 Punkt 7 Teil 2: „Nochmal genau lesen“ (Seite i von n) und „Text bearbeiten“ (Entwurf im Feld)
  const [genau, setGenau] = useState<{ seite: number; n: number } | null>(null);
  const [entwurf, setEntwurfJetzt] = useState<string | null>(() => entwurfHolen<string>(`text:${d.pfad}`) ?? null);
  const setEntwurf = (t: string | null) => { setEntwurfJetzt(t); entwurfMerken(`text:${d.pfad}`, t); };
  const laeuft = useLaufAktiv();
  useEffect(() => { setBild(null); setPdf(null); setGross(false); setEntwurfJetzt(entwurfHolen<string>(`text:${d.pfad}`) ?? null); }, [d.pfad]);
  // Auge = Vorschau: Foto und PDF werden beim Öffnen gleich gezeigt (vorher erst nach einem zweiten Tipp auf „Ansehen“)
  useEffect(() => { if (!d.auffaellig && (d.art === "pdf" || d.art === "bild")) void oeffnen(true); }, [d.pfad]); // eslint-disable-line react-hooks/exhaustive-deps
  const schlecht = pruefGruende(d.pfad).filter((g) => SCHLECHT.test(g));
  // G2 (2.28.124): während des automatischen Laufs nie still – ein Tipp merkt den Brief vor („Wartet – liest nach dem automatischen Lauf“),
  // danach liest er von selbst (solange die Karte offen ist)
  const [wartet, setWartet] = useState(false);
  useEffect(() => { if (wartet && !laeuft) { setWartet(false); void genauLesenJetzt(); } }, [wartet, laeuft]); // eslint-disable-line react-hooks/exhaustive-deps
  const lesenTippen = () => { if (laeuft) { setWartet(true); return; } if (!genau) void genauLesenJetzt(); };
  const lesenText = (ruhe: string) => genau ? (genau.n ? `Liest genau … Seite ${genau.seite} von ${genau.n}` : "Liest genau …") : wartet ? "Wartet – liest nach dem automatischen Lauf" : ruhe;
  const genauLesenJetzt = async () => {
    setGenau({ seite: 0, n: 0 }); setVorschauFehler("");
    try {
      const e = await z.nochmalGenau(d.pfad, (seite, n) => setGenau({ seite, n }));
      if (!e) { setVorschauFehler(`Lesen ging nicht: ${z.warumNicht(d.pfad)}`); z.setMeldung({ text: z.warumNicht(d.pfad), art: "halt" }); }
      else z.setMeldung({ text: e.schlecht.length ? `Genau gelesen (${e.seiten} ${e.seiten === 1 ? "Seite" : "Seiten"}) – noch unsicher: ${e.schlecht.join(", ")}. Text bearbeiten oder selbst prüfen.` : `Genau gelesen (${e.seiten} ${e.seiten === 1 ? "Seite" : "Seiten"}) – alle Seiten gut lesbar, Angaben neu vorgeschlagen.`, art: e.schlecht.length ? "halt" : undefined });
    } catch (x) { z.setMeldung({ text: `Genau lesen ging nicht: ${(x as Error).message || x}. Später noch einmal.`, art: "fehler" }); }
    finally { setGenau(null); }
  };
  const textSpeichern = () => {
    if (entwurf === null) return;
    if (entwurf === (d.volltext || "")) { setEntwurf(null); return; }
    const n = z.textBerichtigen(d.pfad, entwurf); setEntwurf(null);
    z.setMeldung({ text: `Text gespeichert, Angaben neu vorgeschlagen${n ? ` · ${n} ${n === 1 ? "Wort" : "Wörter"} gemerkt – die Texterkennung liest ${n === 1 ? "es" : "sie"} künftig so` : ""}.` });
  };
  // Drucken, was gerade offen ist: der zuletzt geöffnete Steckbrief ist das Ziel des Drucker-Knopfs im Kopf.
  const druckbar = !d.auffaellig && (d.art === "bild" || d.art === "pdf" || !!d.volltext);
  useEffect(() => {
    if (!druckbar) return;
    druckZielSetzen({ pfad: d.pfad, name: d.name, art: d.art === "bild" || d.art === "pdf" ? d.art : "text", holen: () => z.original(d.pfad), text: d.volltext });
    return () => druckZielWeg(d.pfad);
  }, [d.pfad, d.name, d.art, d.volltext, druckbar, z.original]);
  const f = d.felder;
  const zeile = (name: string, w?: { wert: string; sicher: boolean; grund: string; quelle: string }, anzeige?: string) => w ? <><dt>{name}</dt><dd><span className="feld-wert">{anzeige ?? w.wert}{w.quelle === "du" ? <span className="badge du">von dir</span> : w.quelle === "ki" ? <span className="badge du">von KI</span> : w.quelle === "gelernt" ? <span className="badge du">gelernt</span> : !w.sicher ? <span className="badge pruefen">unsicher</span> : null}</span><span className="grund">{w.grund}</span></dd></> : null;
  // HS4/Klaus 17.12. (Brief aus einem 107-Seiten-Stapel, Auge: „nichts passiert“): nie still – sofort „Brief wird vorbereitet …“, Zeitgrenze, und
  // scheitert Holen oder Zeichnen, eine Zeile mit Grund und „Erneut versuchen“ (vorher blieb ein Fehler ungefangen, die Vorschau kam nie).
  const [vorschauFehler, setVorschauFehler] = useState("");
  const [warteSeit, setWarteSeit] = useState(0), [, setTakt] = useState(0);
  useEffect(() => { if (!holt && pdf !== "laedt") return; const t = setInterval(() => setTakt((x) => x + 1), 1000); return () => clearInterval(t); }, [holt, pdf]);
  const oeffnen = async (anzeigen: boolean) => {
    if (anzeigen && d.art === "pdf" && pdf && pdf !== "laedt") { setPdf(null); return; }
    if (anzeigen && d.art === "bild" && bild) { setBild(null); return; }
    if (anzeigen) setHolt(true);
    setVorschauFehler("");
    // 0.4.48 (Klaus' Tablet, Lauf nebenher: „dauert länger als 20 s“): 60 s, während des Wartens zählen die Sekunden mit
    const frist = (globalThis as { __vorschauFrist?: number }).__vorschauFrist ?? ((globalThis as { __vorschau20Alt?: boolean }).__vorschau20Alt ? 20000 : 60000);
    setWarteSeit(Date.now());
    let uhr: ReturnType<typeof setTimeout> | undefined;
    // G3 (2.28.124): kommt die Vorschau nach der Frist doch noch, verschwindet die Zeile „dauert länger als 20 s“ wieder.
    const jetzt = oeffnenJetzt(anzeigen); void jetzt.then(() => setVorschauFehler(""), () => {});
    try { await Promise.race([jetzt, new Promise((_, nein) => { uhr = setTimeout(() => nein(new Error(`dauert länger als ${Math.round(frist / 1000)} s`)), frist); })]); }
    catch (x) { setPdf(null); setBild(null); setVorschauFehler(`Vorschau ging nicht: ${String((x as Error)?.message || x).replace(/\.$/, "")}.`); }
    finally { clearTimeout(uhr); setHolt(false); }
  };
  const oeffnenJetzt = async (anzeigen: boolean) => {
    if (anzeigen && d.art === "pdf") setPdf("laedt");
    const b = await z.original(d.pfad);
    if (!b) { if (pdf === "laedt" || anzeigen) setPdf(null); throw new Error(z.warumNicht(d.pfad)); } // 2.28.124: Grund in der Karte, nie still
    const url = URL.createObjectURL(d.art === "bild" ? new Blob([b], { type: "image/jpeg" }) : d.art === "pdf" ? new Blob([anzeigen ? b : await fuerDraussen(d, b)], { type: "application/pdf" }) : b);
    if (anzeigen && d.art === "bild") { setBild(url); return; }
    if (anzeigen && d.art === "pdf") {
      // Vorschau des Originals in der App (Klaus 16.11.) – ein neues Fenster geht am Handy oft nicht auf.
      URL.revokeObjectURL(url);
      try { const { pdfVorschau } = await import("./pdf.ts"); setPdf(await pdfVorschau(new Uint8Array(await b.arrayBuffer()))); }
      catch { setPdf(null); z.setMeldung({ text: "Die Vorschau dieser PDF ließ sich nicht zeichnen.", art: "halt" }); }
      return;
    }
    window.open(url, "_blank", "noopener"); setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  const teilen = async () => {
    const b = await z.original(d.pfad);
    if (!b) { z.setMeldung({ text: z.warumNicht(d.pfad), art: "halt" }); return; }
    const datei = new globalThis.File([await fuerDraussen(d, b)], d.name);
    const nav = navigator as Navigator & { canShare?: (x: { files: File[] }) => boolean };
    try { if (nav.canShare?.({ files: [datei] })) { await nav.share({ files: [datei], title: d.name }); return; } } catch (e) { if ((e as Error).name === "AbortError") return; }
    const url = URL.createObjectURL(datei), a = document.createElement("a"); a.href = url; a.download = d.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  return <section className="card steckbrief" data-steckbrief={d.pfad}>
    <div className="titel-zeile"><DateiSymbol d={d}/><h2 style={{ overflowWrap: "anywhere" }} title={d.name}>{anzeige(d.name)}</h2><Zustand d={d}/></div>
    <p className="leise">{kurzfassung(d)}</p>
    <dl>
      {d.fassungVon && <><dt>Fassung von</dt><dd data-fassung-von>{z.dateien.find((x) => x.pfad === d.fassungVon)?.name || d.fassungVon} <span className="leise">(Original unverändert)</span></dd></>}
      <dt>Liegt in</dt><dd className="pfad-zeile" title={d.pfad}>{d.pfad}</dd>
      <dt>Datei</dt><dd>{d.artText || "–"} · {Math.max(1, Math.round(d.groesse / 1024))} KB</dd>
      {d.auffaellig && <><dt>Gesperrt</dt><dd className="grund" style={{ color: "var(--red)" }}>{d.auffaellig}</dd></>}
      {d.doppeltVon && <><dt>Doppelt von</dt><dd>{d.doppeltVon}</dd></>}
      {d.inAkte && <><dt>{d.inAkte.art === "gleich" ? "Schon in der Akte" : "Ähnlich wie in der Akte"}</dt><dd className="grund" data-in-akte-grund>{d.inAkte.grund}</dd></>}
      {d.aehnlich && <><dt>Ähnlich</dt><dd className="grund" data-aehnlich-grund>{d.aehnlich.grund}</dd></>}
      {d.innen && innenKurz(d.innen) && <><dt>Aus der Datei</dt><dd data-innen>{innenKurz(d.innen)}</dd></>}
      {zeile("Art", f.schriftstueck)}{zeile("Bereich", f.kategorie)}{zeile("Absender", f.absender)}{zeile("Person", f.betrifft)}{zeile("Konto", d.konto)}{d.zeitraum && zeile("Zeitraum", { wert: zeitraumText(d.zeitraum), sicher: true, grund: d.zeitraum.grund || "", quelle: d.zeitraum.quelle || "regel" })}{d.fahrzeug && <><dt>Fahrzeug</dt><dd data-fahrzeug>{d.fahrzeug}</dd></>}
      {zeile("Datum", f.datum, f.datum && deutsch(f.datum.wert))}{zeile("Frist", f.frist, f.frist && `${deutsch(f.frist.wert)} · ${dringlichkeit(f.frist.wert, heute())}`)}{d.betraege?.length ? <BetraegeZeile z={z} d={d}/> : zeile("Betrag", f.betrag)}
      {f.nummern?.length ? <><dt>Nummern</dt><dd>{f.nummern.map((n) => <span key={n.art + n.wert} className="chip" style={{ marginRight: 4 }}>{n.art}: {n.wert}</span>)}</dd></> : null}
      {d.bild && <><dt>Foto</dt><dd>{[d.bild.aufnahme && deutsch(d.bild.aufnahme), [d.bild.hersteller, d.bild.modell].filter(Boolean).join(" "), d.bild.breite && `${d.bild.breite}×${d.bild.hoehe}`, d.bild.gps && "mit Ort"].filter(Boolean).join(" · ")}</dd></>}
      {d.email && <><dt>Mail</dt><dd>{d.email.betreff}{d.email.anhaenge.length ? ` · ${d.email.anhaenge.length} Anhang/Anhänge` : ""}</dd></>}
    </dl>
    <div className="button-row" style={{ marginTop: 12 }}>
      {!d.auffaellig && <button type="button" className="button klein" aria-label="Ansehen" title="Ansehen" aria-pressed={holt || !!pdf || !!bild} onClick={() => oeffnen(true)} data-original><Eye size={15}/></button>}
      {!d.auffaellig && d.art === "pdf" && <button type="button" className="button klein symbol-handy" aria-label="Lesen und markieren" title="Groß lesen, markieren, Notizen, Seiten ordnen, zusammenführen – das Original bleibt unverändert" onClick={() => dokumentOeffnen(d.pfad)} data-dokument-oeffnen><Highlighter size={15}/><span className="knopf-wort">Lesen und markieren</span></button>}
      {!d.auffaellig && <button type="button" className="button klein symbol-handy" aria-label="Teilen" title="Teilen" onClick={teilen} data-teilen><Share2 size={15}/><span className="knopf-wort">Teilen</span></button>}
      {bearbeiten && <button type="button" className="button klein" aria-label="Bearbeiten" title="Bearbeiten – öffnet das Formular an der Zeile" onClick={bearbeiten} data-steckbrief-bearbeiten><Pencil size={15}/></button>}
      <button type="button" className="button klein" onClick={() => { if (confirm(`„${anzeige(d.name)}“ aus dem Organizer nehmen? Das Original bleibt unverändert.`)) z.entfernen([d.pfad]); }} aria-label="Entfernen" title="Aus dem Organizer nehmen (Original bleibt)" data-entfernen><Trash2 size={15}/></button>
      <Info titel="Original" punkte={["Öffnet die Datei aus dem Ordner. Sie wird nicht verändert.", "Gesperrte Dateien öffnet der Organizer nicht."]}/>
    </div>
    {schlecht.length > 0 && !d.auffaellig && <div className="button-row" style={{ marginTop: 8 }} data-schlecht-gelesen>
      <span className="grund">{schlecht.join(" · ")}</span>
      <button type="button" className="button klein" aria-disabled={!!genau || wartet} title={laeuft ? "Läuft gerade automatisch – ein Tipp merkt den Brief vor, er wird danach gelesen" : "Liest diesen Brief mit der Texterkennung „Genau“ neu und schlägt die Angaben neu vor – was du bestätigt hast, bleibt"}
        onClick={lesenTippen} data-genau-lesen data-wartet={wartet || undefined}>
        {genau && <Aktiv/>}{lesenText("Nochmal genau lesen")}</button>
    </div>}
    {ohneTextDatei(d) && <div className="button-row" style={{ marginTop: 8 }} data-text-fehlt>
      <span className="grund text-fehlt">Text nicht gelesen? {d.textGrund || "Kein lesbarer Text – vielleicht ein Scan ohne Textebene."}</span>
      <button type="button" className="button klein" aria-disabled={!!genau || wartet} title={laeuft ? "Läuft gerade automatisch – ein Tipp merkt die Datei vor, sie wird danach gelesen" : "Liest die Datei Seite für Seite mit der Texterkennung „Genau“ und schlägt die Angaben neu vor"}
        onClick={lesenTippen} data-jetzt-lesen data-wartet={wartet || undefined}>
        {genau && <Aktiv/>}{lesenText("Jetzt lesen")}</button>
    </div>}
    {(holt || pdf === "laedt") && <p className="leise status-zeile" role="status" data-vorschau-laedt><Aktiv/><span>{pdf === "laedt" ? "Vorschau wird gezeichnet …" : "Brief wird vorbereitet …"}{warteSeit && Date.now() - warteSeit >= 1000 ? <span data-vorschau-sekunden> {Math.floor((Date.now() - warteSeit) / 1000)} s</span> : null}</span></p>}
    {vorschauFehler && !holt && !(pdf && pdf !== "laedt") && !bild && <p className="status-zeile" role="alert" data-vorschau-fehler><span className="grund text-fehlt">{vorschauFehler}</span> <button type="button" className="text-link" onClick={() => void oeffnen(true)} data-vorschau-nochmal>Erneut versuchen</button></p>}
    {pdf && pdf !== "laedt" && <div data-pdf-vorschau>
      {pdf.bilder.map((u, i) => <img key={u} src={u} alt={`${d.name}, Seite ${i + 1}`} className={`vorschau-bild ${gross ? "gross" : ""}`} onClick={() => setGross(!gross)} title={gross ? "Tippen: kleiner" : "Tippen: größer"}/>)}
      <p className="leise">{pdf.seiten > pdf.bilder.length ? `Seite 1–${pdf.bilder.length} von ${pdf.seiten}. ` : ""}<button type="button" className="text-link" onClick={() => dokumentOeffnen(d.pfad)} data-pdf-ganz>Ganze PDF öffnen</button></p>
    </div>}
    {bild && <img src={bild} alt={`Foto ${d.name}`} className={`vorschau-bild ${gross ? "gross" : ""}`} onClick={() => setGross(!gross)} title={gross ? "Tippen: kleiner" : "Tippen: größer"}/>}
    {d.volltext && <details style={{ marginTop: 10 }} open={entwurf !== null || undefined} data-erkannter-text><summary className="leise">Erkannter Text</summary>
      {entwurf === null
        ? <><pre style={{ whiteSpace: "pre-wrap", fontSize: ".8rem", maxHeight: 260, overflow: "auto" }}>{d.volltext.slice(0, 3000)}</pre>
          <button type="button" className="button klein" onClick={() => setEntwurf(d.volltext || "")} title="Lesefehler selbst berichtigen – berichtigte Wörter merkt sich die Texterkennung (nur auf diesem Gerät)" data-text-bearbeiten><Pencil size={15}/>Text bearbeiten</button></>
        : <><textarea className="text-feld" value={entwurf} onChange={(e) => setEntwurf(e.target.value)} rows={10} aria-label="Erkannter Text" data-text-feld
            style={{ width: "100%", boxSizing: "border-box", fontSize: ".8rem", fontFamily: "inherit", maxHeight: 320 }}/>
          <div className="button-row"><button type="button" className="button klein" onClick={textSpeichern} data-text-speichern>Speichern</button>
            <button type="button" className="button klein" onClick={() => setEntwurf(null)} data-text-abbrechen>Abbrechen</button></div></>}
    </details>}
  </section>;
}

const MONATE_NR = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
// Wurzel des Baums wie in der Privaten Akte (Klaus 18.11.2026: links nicht „Alle Dateien“ wie rechts, sondern „Alle Kategorien“ usw.).
const WURZEL_TITEL: Record<string, string> = { ordnung: "Alle Kategorien", absender: "Alle Absender", betrifft: "Alle Personen", datum: "Alle Jahre", dringlich: "Alle Fristen", nummern: "Alle Nummern", art: "Alle Dateiarten", pruefen: "Alle Dateien", ordner: "Alle Ordner" };
/** Finden ohne Dateien (Strang A4): nicht zurück zu „Ordner“ schicken – hier gleich Dateien hineinziehen oder wählen. */
function FindenLeer({ z }: { z: AppZustand }) {
  const wahl = useRef<HTMLInputElement>(null);
  const [drueber, setDrueber] = useState(false);
  return <section className="card finden-leer" data-finden-leer>
    <p>Noch keine Dateien im Organizer.</p>
    <button type="button" className={`ablage-feld ablage ${drueber ? "drueber" : ""}`} onClick={() => wahl.current?.click()} data-finden-ablage
      onDragOver={(e) => { e.preventDefault(); setDrueber(true); }} onDragLeave={() => setDrueber(false)}
      onDrop={(e) => { e.preventDefault(); setDrueber(false); const dt = e.dataTransfer; void ausZiehen(dt).then((q) => q && z.einlesenAus(q)); }}>
      <span><strong>Dateien hineinziehen oder antippen</strong><small>Mit PDFs öffnet sich zuerst das Trennen.</small></span></button>
    <input ref={wahl} type="file" multiple hidden data-finden-datei-wahl onChange={(e) => { const l = e.target.files; if (l?.length) void z.einlesenAus(ausAuswahl(l, "Ausgewählte Dateien")); e.currentTarget.value = ""; }}/>
  </section>;
}

export function FindenSeite({ z, gehe, ziel }: P) {
  const moeglich = SICHTEN.filter((s) => s.ab <= Math.max(z.stufe, 0));
  const [sichtId, setSichtId] = useState("ordnung");
  const sicht = moeglich.find((s) => s.id === sichtId) || [...moeglich].sort((a, b) => b.ab - a.ab)[0] || SICHTEN[SICHTEN.length - 1];
  const [frage, setFrage] = useState("");
  // Spracheingabe (Klaus 29.11.): Tipp = sprechen, erkannter Text kommt ins Suchfeld, noch ein Tipp beendet. Ohne Weg kein Knopf (src/diktat.ts).
  const diktat = useMemo(() => diktatWeg(), []);
  const [hoert, setHoert] = useState(false);
  const diktatStop = useRef<(() => void) | null>(null);
  useEffect(() => () => diktatStop.current?.(), []);
  const sprechen = () => {
    if (!diktat) return;
    if (diktatStop.current) { diktatStop.current(); return; }
    setHoert(true);
    diktatStop.current = diktat("de-DE", (t) => setFrage(t), () => { diktatStop.current = null; setHoert(false); });
  };
  const [knoten, setKnoten] = useState<BaumKnoten | null>(null);
  const [gewaehlt, setGewaehlt] = useState<string>("");
  // Reihenfolge nach Datum (0.4.18, Klaus 18.11.: „das zweite Mal draufklicken – Datum und Jahr in die andere Richtung“): der Pfeil neben
  // „Sortieren“ stellt um zwischen älteste und neueste zuerst. Er ordnet die Liste nach dem Datum der Datei und in „Datum (Jahr › Monat)“
  // die Jahre und Monate (Monate nach dem Kalender, nicht nach dem Alphabet). Die Unterordner bleiben stehen. Gemerkt `do-finden-neu`.
  const [neuZuerst, setNeuZuerst] = useState(() => { try { return localStorage.getItem("do-finden-neu") === "1"; } catch { return false; } });
  const richtung = () => setNeuZuerst((v) => { try { localStorage.setItem("do-finden-neu", v ? "0" : "1"); } catch { /* gilt bis zum Neuladen */ } return !v; });
  const wurzel = useMemo(() => {
    const w = baum(z.dateien, sicht, heute());
    if (sicht.id !== "datum") return w;
    const rang = (t: string) => /^\d{4}$/.test(t) ? Number(t) : MONATE_NR.indexOf(t) >= 0 ? MONATE_NR.indexOf(t) : null;
    const ordne = (k: BaumKnoten): BaumKnoten => {
      const mit = k.kinder.filter((c) => rang(c.titel) !== null).sort((a, b) => (neuZuerst ? -1 : 1) * (rang(a.titel)! - rang(b.titel)!));
      return { ...k, kinder: [...k.kinder.filter((c) => rang(c.titel) === null && c.titel.startsWith("⚠")), ...mit, ...k.kinder.filter((c) => rang(c.titel) === null && !c.titel.startsWith("⚠"))].map(ordne) };
    };
    return ordne(w);
  }, [z.dateien, sicht, neuZuerst]);
  useEffect(() => { setKnoten(null); }, [sicht.id]);
  const nachPfad = useMemo(() => new Map(z.dateien.map((d) => [d.pfad, d])), [z.dateien]);
  // Der gewählte Ordner wird bei jeder Änderung aus dem neuen Baum geholt (sonst zeigte die Liste nach „Stift“ noch den alten Stand).
  const aktuell = useMemo(() => {
    if (!knoten) return null;
    const finde = (k: BaumKnoten): BaumKnoten | null => { if (k.id === knoten.id) return k; for (const c of k.kinder) { const t = finde(c); if (t) return t; } return null; };
    return finde(wurzel) || { ...knoten, anzahl: 0, kinder: [], dateien: [] };
  }, [knoten, wurzel]);
  const liste = useMemo(() => {
    if (frage.trim()) return suche(z.dateien, frage);
    const k = aktuell || wurzel;
    const l = dateienUnter(k).map((p) => nachPfad.get(p)!).filter(Boolean);
    const tag = (d: Datei) => d.felder.datum?.wert || "";
    return [...l].sort((a, b) => !tag(a) === !tag(b) ? (neuZuerst ? tag(b).localeCompare(tag(a)) : tag(a).localeCompare(tag(b))) : tag(a) ? -1 : 1);
  }, [frage, aktuell, wurzel, z.dateien, nachPfad, neuZuerst]);
  const fid = useFormularId(), stiftBei = fid.startsWith("finden:") ? fid.slice(7) : ""; // 0.4.44: EIN Formular seitenweit
  const setStiftBei = (p: string) => p ? formularSetzen(`finden:${p}`, true) : formularSetzen(fid, false);
  // Rechte Karte einklappbar wie der Baum links (Klaus 18.11.2026), gemerkt.
  // 0.4.45 (Klaus 17.12.: „Alle Dateien 278“ zeigte aufgeklappt keine Zeilen – die Liste war zugeklappt und gemerkt): nie mehr leer,
  // zu = 8 Zeilen, „Alle n zeigen ▾“ = alle (höchstens 200), wie die übrigen Listen.
  const [listeOffen, setListeOffen] = useListeOffen("finden");
  const listeZu = !listeOffen;
  const listeKlappen = () => setListeOffen(!listeOffen);
  // Höhe der Karten (Klaus 18.11.2026): höchstens so hoch wie das Fenster, darin rollen. Gemessen, wo die Karten anfangen
  // (Seite ganz oben), bis zum unteren Fensterrand, mindestens 300 px; untereinander (schmal) der Baum höchstens die halbe Höhe.
  const explorer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const messen = () => { const e = explorer.current; if (!e) return;
      const oben = e.getBoundingClientRect().top + window.scrollY, kopf = (document.querySelector(".site-header") as HTMLElement | null)?.offsetHeight || 0;
      const h = Math.max(300, Math.round(window.innerHeight - Math.min(oben, kopf + 16) - 16));
      e.style.setProperty("--finden-hoehe", `${h}px`); e.style.setProperty("--finden-baum", `${window.innerWidth <= 900 ? Math.round(window.innerHeight / 2) : h}px`); };
    messen(); window.addEventListener("resize", messen); return () => window.removeEventListener("resize", messen);
  }, [z.dateien.length > 0]);
  // Sprung vom Dashboard: Sicht wählen, dann den Ordner im Baum (Titel, erste passende Ebene).
  const angewandt = useRef(0);
  useEffect(() => { if (ziel && ziel.nr !== angewandt.current && moeglich.some((s) => s.id === ziel.sicht)) setSichtId(ziel.sicht); }, [ziel]);
  useEffect(() => {
    if (!ziel || ziel.nr === angewandt.current || sicht.id !== ziel.sicht) return;
    angewandt.current = ziel.nr; setFrage("");
    if (!ziel.knoten) { setKnoten(null); return; }
    const suchen = (k: BaumKnoten): BaumKnoten | null => { for (const c of k.kinder) if (c.titel === ziel.knoten) return c; for (const c of k.kinder) { const t = suchen(c); if (t) return t; } return null; };
    setKnoten(suchen(wurzel));
  }, [ziel, sicht.id, wurzel]);
  if (!z.dateien.length) return <><Seitentitel symbol={<FolderTree size={24}/>} titel="Finden"/><FindenLeer z={z}/></>;
  return <>
    <Seitentitel symbol={<FolderTree size={24}/>} titel="Finden" info={<Info titel="Sortieren" punkte={["Ein Ordner, viele Bäume: sortiert nach Bereich, Absender, Person, Datum, Frist, Nummer …", "Die Dateien liegen dabei nicht doppelt – der Baum ist nur eine Ansicht.", "Weitere Arten zu sortieren erscheinen, sobald das passende Sieb gelaufen ist."]}/>}/>
    <div className="werkzeug-leiste">
      <label className="suchfeld" data-suchfeld><Search size={17}/><input type="search" placeholder="Suchen: Name, Absender, Nummer, Text …" value={frage} onChange={(e) => setFrage(e.target.value)} aria-label="Suchen" data-suche/>{diktat && <button type="button" className="diktat-knopf" onClick={sprechen} aria-label="Sprechen" aria-pressed={hoert} title={hoert ? "Zuhören beenden" : "Sprechen"} data-diktat><Mic size={17}/></button>}</label>
      <label className="sicht-wahl"><span className="leise" data-sicht-wort>Sortieren</span><select value={sicht.id} onChange={(e) => setSichtId(e.target.value)} data-sicht>{moeglich.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <button type="button" className="text-link nur-symbol" onClick={richtung} aria-label={neuZuerst ? "Älteste zuerst zeigen" : "Neueste zuerst zeigen"} title={neuZuerst ? "Älteste zuerst zeigen" : "Neueste zuerst zeigen"} data-sicht-richtung={neuZuerst ? "neu" : "alt"}>{neuZuerst ? <ArrowDown size={18}/> : <ArrowUp size={18}/>}</button>
    </div>
    <div className="explorer" ref={explorer} style={{ marginTop: 14 }} data-explorer>
      <section className="card baum-karte" data-baum-karte><OrdnerBaum wurzel={wurzel} gewaehlt={knoten?.id || "alle"} waehlen={(k) => { setKnoten(k); setFrage(""); }} label={`Baum: ${sicht.name}`} wurzelTitel={WURZEL_TITEL[sicht.id] || "Alle Dateien"}/></section>
      <div style={{ display: "grid", gap: 16, minWidth: 0 }}>
        <section className="card" data-liste>
          <div className="card-heading"><h2><button type="button" className="liste-kopf" onClick={listeKlappen} aria-expanded={!listeZu} title={listeZu ? `Alle ${liste.length} zeigen` : "Weniger zeigen"} data-liste-klapp>{liste.length <= LISTE_ZU ? null : listeZu ? <ChevronDown size={18}/> : <ChevronUp size={18}/>}{frage.trim() ? `Treffer für „${frage.trim()}“` : (knoten?.titel || "Alle Dateien")}</button></h2><span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>{liste.length > 0 && <button type="button" className="text-link" onClick={() => { const was = frage.trim() ? `${liste.length} Treffer` : knoten ? `„${knoten.titel}“ (${liste.length})` : `Alle ${liste.length} Dateien`; if (confirm(`${was} aus dem Organizer nehmen? Die Originale bleiben unverändert.`)) z.entfernen(liste.map((d) => d.pfad), was); }} aria-label="Alle in dieser Liste entfernen" title="Alle in dieser Liste aus dem Organizer nehmen (Originale bleiben)" data-entfernen-liste><Trash2 size={15}/></button>}<span className="badge">{liste.length}</span></span></div>
          {<><ul className="dateiliste" data-liste-rollen>{listeSichtbar(liste, !listeZu, "finden").map((d) => <li key={d.pfad} className="datei-eintrag"><div className="datei-zeile-mit"><button type="button" className="datei-zeile" aria-current={gewaehlt === d.pfad} onClick={() => setGewaehlt(gewaehlt === d.pfad ? "" : d.pfad)} data-datei={d.pfad}>
            <DateiSymbol d={d}/><span className="zeile-text"><strong>{d.felder.absender?.wert && d.felder.schriftstueck?.wert ? `${d.felder.schriftstueck.wert} · ${d.felder.absender.wert}` : anzeige(d.name)}</strong><small title={d.pfad}>{d.pfad}{d.felder.datum ? ` · ${deutsch(d.felder.datum.wert)}` : ""}</small></span><Zustand d={d}/>
          </button><DateiAktionen z={z} d={d} auge={gewaehlt === d.pfad} setAuge={(b) => setGewaehlt(b ? d.pfad : "")} stift={stiftBei === d.pfad} setStift={(b) => setStiftBei(b ? d.pfad : "")}/></div>
            {stiftBei === d.pfad && <FeldAendern z={z} d={d} fertig={() => setStiftBei("")}/>}
            {gewaehlt === d.pfad && <div className="steckbrief-unter" data-steckbrief-unter><Steckbrief z={z} d={d} bearbeiten={() => { setGewaehlt(""); setStiftBei(d.pfad); }}/></div>}</li>)}</ul>
          <MehrZeigen id="finden" n={liste.length} offen={listeOffen} setOffen={setListeOffen}/>
          {liste.length === 0 && <p className="leise">Nichts gefunden.</p>}</>}
        </section>
      </div>
    </div>
  </>;
}

// ---------------- Verlauf ----------------
export function VerlaufSeite({ z }: P) {
  // Klaus 18.11.: sortieren, auswählen, aus dem Verlauf löschen – getrennt von „Rückgängig“. An der Zeile selbst steht kein Knopf mehr:
  // ein Tipp setzt nur den Haken, erst die beschrifteten Knöpfe oben tun etwas (mehrere Schritte zurück nur nach Rückfrage).
  const [ordnung, setOrdnung] = useState<VerlaufOrdnung>("neu");
  const [wahl, setWahl] = useState<Set<number>>(() => new Set());
  useEffect(() => { setWahl(new Set()); }, [z.verlauf.length]);
  const liste = useMemo(() => verlaufOrdnen(z.verlauf, ordnung), [z.verlauf, ordnung]);
  const gewaehlt = [...wahl].filter((i) => i < z.verlauf.length), n = gewaehlt.length;
  const stueck = (eins: string, viele: string) => (n === 1 ? eins : `${n} ${viele}`);
  const loeschen = () => { if (n && confirm(`${stueck("Diesen Eintrag", "Einträge")} aus dem Verlauf löschen?\n\nNur die Liste wird kürzer. Die Dateien bleiben so sortiert, wie sie sind, und das Gelernte bleibt.`)) z.verlaufLoeschen(gewaehlt); };
  const zurueck = () => { if (n && (n === 1 || confirm(`${n} Schritte rückgängig machen?\n\nDie Dateien stehen danach wieder bei „bitte prüfen“. Wenn du nur die Liste kürzen willst: „Aus Verlauf löschen“.`))) z.rueckgaengig(gewaehlt); };
  return <>
    <Seitentitel symbol={<History size={24}/>} titel="Verlauf" info={<Info titel="Verlauf" punkte={["Jede Bestätigung und Korrektur steht hier.", "Haken setzen, dann oben wählen:", "Papierkorb: aus dem Verlauf löschen – kürzt nur die Liste – die Dateien bleiben sortiert, das Gelernte bleibt.", "Pfeil zurück: rückgängig machen – nimmt den Schritt zurück – die Datei landet wieder bei „bitte prüfen“.", "Aus den Korrekturen lernt der Organizer Regeln je Absender."]}/>}/>
    <Meldung z={z} gehe={() => {}}/>
    <div className="raster-2">
      {/* Einklappbar, die Liste rollt innen (Klaus 18.11.: „da werden Hunderte sein … der Container soll sich nicht weiter vergrößern“). */}
      <details className="card klapp-karte" data-verlauf open>
        <summary className="card-heading"><h2>Korrekturen</h2><span className="badge">{z.verlauf.length}</span></summary>
        {liste.length === 0 ? <p className="leise">Noch nichts korrigiert.</p> : <>
          {/* Eine Zeile (Klaus 18.11.): Haken „Alle“, Sortieren, Papierkorb und Rückgängig nur als Symbol. Ohne Haken sind beide aus. */}
          <div className="listen-leiste verlauf-zeile" data-verlauf-leiste data-verlauf-knoepfe>
            <label className="alle-wahl"><input type="checkbox" checked={n === z.verlauf.length} ref={(e) => { if (e) e.indeterminate = n > 0 && n < z.verlauf.length; }} onChange={(e) => setWahl(e.target.checked ? new Set(z.verlauf.keys()) : new Set())} data-verlauf-alle/>Alle</label>
            <label className="sicht-wahl"><span className="leise">Sortieren</span><select value={ordnung} onChange={(e) => setOrdnung(e.target.value as VerlaufOrdnung)} data-verlauf-sortieren><option value="neu">Neueste zuerst</option><option value="alt">Älteste zuerst</option><option value="art">Nach Art (Geändertes zuerst)</option></select></label>
            <span className="verlauf-symbole">
              <button type="button" className="info-knopf nur-symbol" disabled={!n} onClick={loeschen} aria-label={n ? `${n} aus dem Verlauf löschen` : "Aus dem Verlauf löschen"} title="Aus dem Verlauf löschen – die Dateien bleiben sortiert" data-verlauf-loeschen><Trash2 size={17}/></button>
              <button type="button" className="info-knopf nur-symbol" disabled={!n} onClick={zurueck} aria-label={n ? `${n} rückgängig machen` : "Rückgängig machen"} title="Rückgängig machen – die Datei steht wieder bei „bitte prüfen“" data-rueckgaengig><Undo2 size={17}/></button>
            </span>
          </div>
          <ul className="verlauf-liste rollt" data-verlauf-liste>{liste.map(([i, k]) => <li key={k.zeit + i}><label className="verlauf-eintrag" data-verlauf-eintrag={i}>
            <input type="checkbox" className="zeilen-wahl" checked={wahl.has(i)} onChange={(e) => setWahl((w) => { const s = new Set(w); if (e.target.checked) s.add(i); else s.delete(i); return s; })} data-verlauf-wahl/>
            <span><strong>{FELD_NAMEN[k.feld]}</strong> {k.bestaetigt ? <>bestätigt: „{k.zu}“</> : <>„{k.von || "–"}“ → „{k.zu}“</>}<span className="grund">{anzeige(k.pfad.split("/").pop() || "")} · {new Date(k.zeit).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}</span></span>
          </label></li>)}</ul></>}
      </details>
      {/* „Gelernt“ steht nicht mehr auf der Seite (Klaus 18.11.: „das läuft im Hintergrund“) – die Regeln bleiben, nur die Liste ist weg. */}
      <StichprobeKarte z={z}/>

    </div>
  </>;
}

// ---------------- Stichprobe (Punkt 9): nur Zahlen ----------------
function StichprobeKarte({ z }: { z: AppZustand }) {
  const sp = useMemo(() => stichprobe(z.verlauf), [z.verlauf]);
  const [kopiert, setKopiert] = useState(false);
  const felder = Object.entries(sp.felder);
  // Einklappbar (Klaus 18.11.: „zum Sehen erst einmal, aber einklappbar“), ab Werk zu.
  return <details className="card klapp-karte" data-stichprobe>
    <summary className="card-heading"><h2>Stichprobe – nur Zahlen</h2><span className="badge">{sp.dateien}</span></summary>
    <Info titel="Stichprobe eigener Unterlagen" punkte={["Lege 30 bis 50 eigene Unterlagen ein und bestätige oder berichtige bei jeder Datei Bereich, Art, Absender und Frist.", "Hier steht nur, wie oft der erste Vorschlag stimmte – keine Namen, keine Texte, keine Dateinamen.", "Nichts verlässt das Gerät. „Zahlen kopieren“ legt nur diese Zahlen in die Zwischenablage."]}/>
    {felder.length === 0 ? <p className="leise">Noch nichts bestätigt oder berichtigt.</p> : <ul className="verlauf-liste">{felder.map(([f, w]) => <li key={f}><span><strong>{FELD_NAMEN[f as FeldName] || f}</strong> {anteilText(w)}</span><span className="leise">{w.berichtigt} berichtigt</span></li>)}</ul>}
    {felder.length > 0 && <button type="button" className="button klein" data-stichprobe-kopieren onClick={() => { void navigator.clipboard?.writeText(JSON.stringify(sp)).then(() => setKopiert(true)); }}><Check size={15}/>{kopiert ? "Kopiert" : "Zahlen kopieren"}</button>}
  </details>;
}

// ---------------- Familienakte ----------------
export function AkteSeite({ z, gehe }: P) {
  const [mitText, setMitText] = useState(true), [webAb, setWebAb] = useState<AbortController | null>(null);
  const { bereit, wartet } = useMemo(() => offeneFuerNummer(z.dateien), [z.dateien]);
  const mitNummer = z.dateien.filter((d) => d.archivnummer).length;
  // Direkt an Pro-Tresor bzw. Private Akte im Browser: auch Unbestätigtes darf mit (es wartet dort im Eingang) – die Zeile sagt, was geht
  const { auswahl, alle } = fuerUebergabe(z.dateien.filter((d) => !gesperrt(d)), z.wahl), unfertig = alle.filter((d) => !istFertig(d)).length;
  const wasGeht = !!alle.length && <p className="status-zeile" data-was-geht>{auswahl ? (auswahl === 1 ? "Es geht die 1 ausgewählte Datei" : `Es gehen die ${auswahl} ausgewählten Dateien`) : alle.length === 1 ? "Es geht 1 Datei" : `Es gehen alle ${alle.length} Dateien`}{unfertig ? `, ${unfertig} davon noch nicht fertig` : ""}.{auswahl ? <> <button type="button" className="text-link" onClick={() => z.wahlSetzen(null, new Set())} data-auswahl-weg>Auswahl aufheben</button></> : null}</p>;
  const gesperrt_ = z.dateien.filter(gesperrt).length;
  return <>
    <Seitentitel symbol={<Archive size={24}/>} titel={`An die ${rahmen()?.name || "Familienakte"}`} info={<Info titel="Übergabe" punkte={[
      "Die Originale bleiben im Ordner.",
      `Die Sortierung steht in ${INDEX_DATEI} im selben Ordner.`,
      "Die Familienakte holt Kopien (Sicherheit › Cloud-Ordner hereinholen) und ordnet sie danach zu.",
      "Gesperrte und doppelte Dateien gibt der Organizer nicht weiter.",
    ]} mehr={<FesterBaum label="Weg der Dateien" wurzel={{ titel: "Datei-Organizer (Ordner)", unter: "Originale bleiben", kinder: [{ titel: INDEX_DATEI, unter: "Sortierung" }, { titel: "Familienakte", unter: "holt Kopien, ordnet zu" }] }}/>}/>}/>
    {rahmen() && <section className="card" data-uebergabe>
      <div className="card-heading"><h2>Übergeben</h2><Info titel="Direkte Übergabe" punkte={[
        "Der sortierte Stapel geht mit seiner Einordnung direkt hinüber – ohne Ordnerwahl.",
        "Sind in einer Liste Dateien angehakt, gehen nur diese – sonst alles, was fertig ist.",
        "Dort wählst du noch einmal, was hineinkommt, und kannst den Bereich je Datei ändern.",
        "Gesperrte und doppelte Dateien gibt der Organizer nicht weiter.",
        "Die Originale bleiben, wo sie sind.",
      ]}/></div>
      <label className="titel-zeile"><input type="checkbox" checked={mitText} onChange={(e) => setMitText(e.target.checked)} data-mit-text/>Erkannten Text mitgeben</label>
      {/* 0.4.60: derselbe Knopf wie auf „Sortieren“ – dieselben Dateien, dieselben Ziele */}
      <Abschluss z={z} mitText={mitText} akte/>
      <Meldung z={z} gehe={gehe}/>
    </section>}
    {!rahmen() && (!nativPlattform() || nativPlattform() === "web") && <section className="card" data-uebergabe-web>
      <div className="card-heading"><h2>An die Private Akte übergeben</h2><Info titel="Direkte Übergabe" punkte={[
        "Öffnet die Private Akte in diesem Browser und gibt ihr den sortierten Stapel mit seiner Einordnung.",
        "Dort wählst du noch einmal, was hineinkommt.",
        "Gesperrte und doppelte Dateien gibt der Organizer nicht weiter. Die Originale bleiben, wo sie sind.",
      ]}/></div>
      <div className="button-row" style={{ marginTop: 12 }}>
        <button type="button" className="button primary" disabled={!alle.length || z.fortschritt?.phase === "uebergeben"} onClick={() => { const w = window.open(AKTE_ADRESSE, "private-akte"), ab = new AbortController(); setWebAb(ab); void z.uebergeben(mitText, aktePartner(w, { signal: ab.signal }), { signal: ab.signal }).finally(() => setWebAb(null)); }} data-uebergeben-akte><Share2 size={18}/><KurzWort lang={"An die Private Akte übergeben"} kurz={"Übergeben"}/></button>
        {/* 0.4.61: hat die Akte das Paket, gilt keine Frist mehr – darum lässt sich das Warten hier beenden */}
        {webAb && z.fortschritt?.phase === "uebergeben" && !z.fortschritt.gesamt && <button type="button" className="text-link" onClick={() => webAb.abort()} data-akte-abbrechen>Abbrechen</button>}
      </div>
      {wasGeht}
      {z.fortschritt?.phase === "uebergeben" && <Ladebalken f={z.fortschritt} abbrechen={z.uebergabeAbbrechen}/>}
      <Meldung z={z} gehe={gehe}/>
    </section>}
    {!rahmen() && !!tresorPlugin() && <section className="card" data-uebergabe-tresor>
      <div className="card-heading"><h2>An die Akte übergeben</h2><Info titel="Über den Pro-Tresor" punkte={[
        "Dateien und Sortierung gehen in den gemeinsamen Pro-Tresor. Die Akte holt sie beim nächsten Öffnen von selbst ab.",
        "Was hier bestätigt ist, legt sie gleich ab. Unsicheres wartet dort im Eingang.",
        "Gesperrte und doppelte Dateien gibt der Organizer nicht weiter. Die Originale bleiben, wo sie sind.",
      ]}/></div>
      <TresorVerbindung neuLesen={z.fortschritt?.phase || ""}/>
      <label className="titel-zeile" style={{ marginTop: 10 }}><input type="checkbox" checked={mitText} onChange={(e) => setMitText(e.target.checked)} data-mit-text/>Erkannten Text mitgeben</label>
      <div className="button-row" style={{ marginTop: 12 }}>
        {TRESOR_ZIEL_LISTE.map((ziel) => <button key={ziel} type="button" className="button primary" disabled={!alle.length || z.fortschritt?.phase === "uebergeben"} onClick={() => void z.uebergeben(mitText, tresorZiel(ziel))} data-uebergeben-tresor={ziel}><Share2 size={18}/>An {mitArtikel(TRESOR_ZIELE[ziel])}</button>)}
      </div>
      {wasGeht}
      {z.fortschritt?.phase === "uebergeben" && <Ladebalken f={z.fortschritt} abbrechen={z.uebergabeAbbrechen}/>}
      <Meldung z={z} gehe={gehe}/>
      {/* Klaus 30.11./03.12.: mit dem direkten Weg braucht es „Sortierung speichern“ nicht mehr als eigene Karte – nur noch klein, für Sonderfälle. */}
      <button type="button" className="text-link" style={{ marginTop: 8 }} disabled={!z.dateien.length} onClick={() => z.indexSichern(mitText)} data-index-datei>Sortierung zusätzlich als Datei speichern …</button>
    </section>}
    {!rahmen() && !tresorPlugin() && !!nativPlattform() && nativPlattform() !== "web" && <section className="card" data-uebergabe-familienakte>
      <div className="card-heading"><h2>An die Familienakte übergeben</h2><Info titel="So kommt es in die Familienakte" punkte={[
        `Der Knopf legt die Sortierung (${INDEX_DATEI}) in den Ordner zu den Dateien.`,
        "In der Familienakte diesen Ordner als Eingangsordner wählen – sie übernimmt Bereich, Art, Absender und Datum als Vorschlag.",
        "Gesperrte und doppelte Dateien bleiben im Ordner. Die Originale werden nicht verändert.",
      ]}/></div>
      <div className="button-row" style={{ marginTop: 12 }}>
        <button type="button" className="button primary" disabled={!z.dateien.length} onClick={() => z.indexSichern(mitText, "In der Familienakte diesen Ordner als Eingangsordner wählen – sie übernimmt die Sortierung.")} data-uebergeben-familienakte><Share2 size={18}/><KurzWort lang={"An die Familienakte übergeben"} kurz={"Übergeben"}/></button>
      </div>
      <Meldung z={z} gehe={gehe}/>
    </section>}
    <section className="card" data-archivnummern>
      <div className="card-heading"><h2>Archivnummern</h2><Info titel="Archivnummer" punkte={[
        "Für Papier im Ordner: Nummer auf das Blatt schreiben, dann findet man es wieder.",
        "Vergeben wird erst, wenn eine Datei ganz gesiebt ist und nichts mehr zu prüfen ist.",
        "Reihenfolge: Datum, dann Bereich, dann Absender.",
        "Eine Nummer ändert sich nie. Neue Dateien bekommen die nächste.",
      ]}/></div>
      <div className="chips"><span className="chip">{mitNummer} mit Nummer</span><span className="chip" data-bereit>{bereit.length} bereit</span><span className="chip">{wartet.length} warten</span>{gesperrt_ > 0 && <span className="chip">{gesperrt_} gesperrt/doppelt</span>}</div>
      <div className="button-row" style={{ marginTop: 12 }}>
        <button type="button" className="button primary" disabled={!bereit.length} onClick={() => z.nummern()} data-nummern-vergeben>{bereit.length ? <KurzWort lang={`${bereit.length} Nummern vergeben`} kurz={`Vergeben (${bereit.length})`}/> : "Keine bereit"}</button>
        {wartet.length > 0 && <button type="button" className="text-link" onClick={() => gehe("sortieren")}><KurzWort lang={"Zuerst sortieren ›"} kurz={"Sortieren ›"}/></button>}
      </div>
    </section>
    {/* Klaus 30.11.2026: im Rahmen der Privaten Akte genügt die direkte Übergabe – kein „Speichern unter …“ der Sortierung. */}
    {!rahmen() && !tresorPlugin() && <section className="card" data-index>
      <div className="card-heading"><h2>Sortierung speichern</h2><Info titel={INDEX_DATEI} punkte={[
        "Steckbrief je Datei: Art, Bereich, Absender, Betrifft, Datum, Frist, Nummern, Archivnummer.",
        "Mit Text: der erkannte Text in Abschnitten – für Suche und KI.",
        "Ohne Text: kleiner, nur die Steckbriefe.",
        "Am PC und mit Familienakte Pro landet sie im Ordner, sonst als Download.",
      ]}/></div>
      <label className="titel-zeile"><input type="checkbox" checked={mitText} onChange={(e) => setMitText(e.target.checked)} data-mit-text/>Erkannten Text mitgeben</label>
      <div className="button-row" style={{ marginTop: 12 }}>
        <button type="button" className="button primary symbol-handy" disabled={!z.dateien.length} onClick={() => z.indexSichern(mitText)} aria-label={z.quelle?.schreiben ? "In den Ordner schreiben" : nativSpeichernMoeglich() ? "Speichern unter …" : "Herunterladen"} title={z.quelle?.schreiben ? "In den Ordner schreiben" : nativSpeichernMoeglich() ? "Speichern unter …" : "Herunterladen"} data-index-sichern><Download size={18}/><span className="knopf-wort">{z.quelle?.schreiben ? "In den Ordner schreiben" : nativSpeichernMoeglich() ? "Speichern unter …" : "Herunterladen"}</span></button>
      </div>
    </section>}
    <LeerenKarte z={z} gehe={gehe}/>
  </>;
}

// Nach dem Weitergeben: den Organizer leeren. Die Originale bleiben, wo sie sind.
const LEEREN_FRAGE_GRUND = "Organizer leeren? Die Liste der Dateien und der Verlauf in diesem Browser werden entfernt. Die Originale und der Ordner bleiben unverändert, nichts wird gelöscht.";
/** Im Rahmen einer Akte (Klaus 02.12.2026) gibt es „Sortierung speichern“ nicht – dort entfällt der Satz dazu. */
const leerenFrage = () => rahmen() || tresorPlugin() ? LEEREN_FRAGE_GRUND : `${LEEREN_FRAGE_GRUND} Vorher „Sortierung speichern“, falls die Familienakte sie noch braucht.`;
function LeerenKarte({ z, gehe }: { z: AppZustand; gehe: (s: SeitenId) => void }) {
  if (!z.dateien.length) return null;
  return <section className="card" data-leeren>
    <div className="card-heading"><h2>Organizer leeren</h2><Info titel="Was „Leeren“ tut" punkte={[
      "Nimmt alle Dateien aus der Liste dieses Organizers – für den nächsten Ordner.",
      "Die Originale werden nicht verändert und nicht gelöscht. Auch der Ordner und die gespeicherte Sortierung darin bleiben.",
      "Was der Organizer aus deinen Korrekturen gelernt hat, bleibt.",
      ...(rahmen() || tresorPlugin() ? [] : ["Vorher die Sortierung speichern, wenn die Familienakte sie noch braucht."]),
    ]}/></div>
    <p className="leise">Fertig sortiert und weitergegeben? Dann kann die Liste hier weg. Die Originale bleiben, wo sie sind.</p>
    <div className="button-row" style={{ marginTop: 12 }}>
      <button type="button" className="button symbol-handy" aria-label={`Organizer leeren (${z.dateien.length})`} title={`Organizer leeren (${z.dateien.length})`} onClick={() => { if (confirm(leerenFrage())) { void z.leeren(); gehe("ordner"); } }} data-leeren-knopf><Trash2 size={18}/><span className="knopf-wort">Organizer leeren ({z.dateien.length})</span></button>
    </div>
  </section>;
}

// ---------------- Hilfe ----------------
/** Einstellungen (Klaus 03.12.2026): Spracherkennung und Mikrofon (nicht im Rahmen, nicht unter Windows), der Pro-Tresor (Android) und der Arbeitsordner (Pro). */
/** Lernbericht (HS2 10.12.2026): eine schlanke Zeile; der Bericht entsteht erst auf Knopfdruck. Nur Zählwerte – keine Texte, Namen, Dateinamen. */
function LernberichtKarte({ z }: { z: AppZustand }) {
  const [text, setText] = useState<string | null>(null);
  const [kopiert, setKopiert] = useState(false);
  const bauen = () => { setKopiert(false); setText(lernberichtBauen({ app: `Datei-Organizer ${FASSUNG}`, dateien: z.dateien, verlauf: z.verlauf, fertig: (d) => d.stufe >= 2 && offeneFelder(d).length === 0 }).text); };
  const teilen = async () => {
    const f = new globalThis.File([text || ""], `lernbericht-${new Date().toISOString().slice(0, 10)}.json`, { type: "application/json" });
    const n = navigator as Navigator & { canShare?: (d: unknown) => boolean };
    if (n.share && n.canShare?.({ files: [f] })) { try { await n.share({ files: [f], title: f.name }); return; } catch (e) { if ((e as DOMException)?.name === "AbortError") return; } }
    const u = URL.createObjectURL(f); const a = document.createElement("a"); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  };
  return <section className="card lernbericht" data-lernbericht>
    <div className="lernbericht-zeile"><h2>Lernbericht</h2>
      <Info titel="Lernbericht" punkte={[
        "Zeigt, was der Organizer auf diesem Gerät gelernt hat und wo er danebenlag – nur Zahlen: Korrekturen je Feld, Sicherheit, Fehlerarten (Fach → Fach), welche Seiten du nutzt.",
        "Keine Texte, keine Namen, keine Dateinamen. Nichts geht von selbst hinaus – nur, wenn du kopierst oder teilst.",
        "„Zurücksetzen“ löscht die gezählten Klickwege; Sortierung und Gelerntes bleiben.",
      ]}/>
      <button type="button" className="button klein" onClick={bauen} data-lernbericht-erstellen aria-label="Lernbericht erstellen" title="Lernbericht erstellen"><KurzWort lang={"Lernbericht erstellen"} kurz={"Erstellen"}/></button></div>
    {text !== null && <>
      <pre className="lernbericht-text" data-lernbericht-text>{text}</pre>
      <div className="button-row">
        <button type="button" className="button klein" onClick={() => void navigator.clipboard?.writeText(text).then(() => setKopiert(true), () => setKopiert(false))} data-lernbericht-kopieren>{kopiert ? "Kopiert – noch einmal kopieren" : "Kopieren"}</button>
        <button type="button" className="button klein" onClick={() => void teilen()} data-lernbericht-teilen>Als Datei teilen</button>
        <button type="button" className="button klein" onClick={() => { if (confirm("Gezählte Klickwege löschen? Sortierung und Gelerntes bleiben.")) { lernzaehlerZuruecksetzen(); bauen(); } }} data-lernbericht-zuruecksetzen>Zurücksetzen</button>
        <button type="button" className="text-link" onClick={() => setText(null)} data-lernbericht-zu>Bericht schließen</button>
      </div></>}
  </section>;
}

export function EinstellungenSeite({ z, gehe }: P) {
  useSyncExternalStore(genauAusfallAbo, genauAusfall); // Zustand der Zeile „Texterkennung“ nachziehen
  const srDa = useMemo(() => srHier(), []);
  const tresor = !rahmen() && !!tresorPlugin();
  const [laeuft, setLaeuft] = useState(false);
  const [tz, setTz] = useState<TresorZustand | null>(null);
  useEffect(() => { if (!tresor) return; let weg = false; const h = () => void tresorStand().then((x) => { if (!weg) setTz(x); }); h(); const t = setInterval(h, 3000); return () => { weg = true; clearInterval(t); }; }, [tresor]);
  const los = async (f: () => Promise<unknown>) => { setLaeuft(true); try { await f(); } catch (e) { z.setMeldung({ text: (e as Error).message, art: "fehler" }); } finally { setLaeuft(false); } };
  // 0.4.52: EINE Liste mit Zustand je Zeile statt vieler Karten untereinander (src/einstellungen-liste.tsx)
  const liste: Abschnitt[] = [
    ...(arbeitMoeglich() ? [{ id: "arbeit", titel: "Arbeitsplatz", symbol: <FolderTree/>, inhalt: <div data-einst-arbeit><ArbeitKarte z={z} laeuft={laeuft} los={los}/></div>,
      stand: (): EinstStand => z.arbeitFehlt ? { text: "nicht erreichbar?", art: "offen" } : !z.arbeit ? { text: "App-Speicher" } : !amArbeitsplatz(z.arbeit) ? { text: "umziehen?", art: "offen" } : { text: `${z.arbeit.name} ✓`, art: "gut" } }] : []),
    ...(sicherungDa() ? [{ id: "backup", titel: "Backup", symbol: <Archive/>, inhalt: <div data-einst-backup><BackupKarte z={z}/></div>, stand: backupStand }] : []),
    ...(tresor ? [{ id: "tresor", titel: "Pro-Tresor", symbol: <Lock/>, stand: (): EinstStand | null => !tz ? null : tz.status === "offen" ? { text: "verbunden ✓", art: "gut" } : tz.status === "gesperrt" ? { text: "gesperrt" } : tz.status === "nicht_erreichbar" ? { text: "nicht erreichbar?", art: "offen" } : { text: "nicht verbunden" },
      inhalt: <section className="card" data-einst-tresor>
        <div className="card-heading"><h3>Pro-Tresor</h3><Info titel="Pro-Tresor" punkte={[
          "Der gemeinsame Tresor aller Pro-Apps. Über ihn gehen Dateien und Sortierung an die Familienakte und die Private Akte.",
          "Verbinden ist nur einmal nötig. Liegt der Tresor jetzt woanders (verschoben, neue Karte): „Anderen Ort wählen“ – derselbe Tresor, dasselbe Passwort.",
          "Der Organizer legt nie einen Tresor an und schreibt nur in die Übergabefächer.",
        ]}/></div>
        <TresorVerbindung neuLesen=""/>
      </section> }] : []),
    // R9: im Rahmen mit Texterkennung der Hülle wählt die Hülle Genau/Schnell – der Abschnitt entfällt hier.
    ...(!rahmen()?.ocr ? [{ id: "text", titel: "Texterkennung", symbol: <FileText/>, stand: (): EinstStand => ({ text: leserWahl() !== "genau" ? "Schnell" : genauAusfall() ? "Schnell (Genau ging nicht)" : "Genau" }), inhalt: <section className="card" data-einst-texterkennung><TexterkennungKarte/></section> }] : []),
    ...(srDa ? [{ id: "sprache", titel: "Spracherkennung", symbol: <Mic/>, stand: (): EinstStand => ({ text: { google: "Google", android: "Android", geraet: "Auf dem Gerät" }[srErkennung()] }), inhalt: <div data-sr-karte-einst><SpracherkennungGruppe setMeldung={z.setMeldung} testOffen={srWeiter?.wo === "testfeld"}/></div> }] : []),
    ...(!rahmen()?.gesundheitZurKi ? [{ id: "ki", titel: "Große KI", symbol: <Sparkles/>, stand: (): EinstStand => { let frei = false; try { frei = localStorage.getItem("do-ki-gesundheit") === "frei"; } catch { /* ab Werk */ } return { text: frei ? "Gesundheit geht mit" : "ohne Gesundheit" }; }, inhalt: <section className="card" data-einst-gesundheit><GesundKiKarte/></section> }] : []),
    { id: "lernbericht", titel: "Lernbericht", symbol: <History/>, inhalt: <LernberichtKarte z={z}/> },
    { id: "recht", titel: "Impressum & Recht", symbol: <Scale/>, inhalt: <Rechtstexte/> },
  ];
  // Beim ersten Mal offen: was noch fehlt, sonst nichts. Nach einem Neustart für die Mikrofon-Erlaubnis geht es bei der Spracherkennung weiter.
  const erst = useRef(srWeiter?.wo === "testfeld" ? "sprache" : arbeitMoeglich() && (!z.arbeit || z.arbeitFehlt) ? "arbeit" : sicherungDa() && backupStand().art === "offen" ? "backup" : "").current;
  useEffect(() => { if (srWeiter?.wo === "testfeld") einstOeffnen("sprache"); }, []);
  return <>
    <Seitentitel symbol={<Settings size={24}/>} titel="Einstellungen"/>
    <Meldung z={z} gehe={gehe}/>
    <EinstListe abschnitte={liste} vorgabe={erst}/>
  </>;
}

/** 0.4.45 (HS4 17.12., wie FA M5): dauerhafter Schalter „Gesundheitsunterlagen an die große KI“ – ab Werk aus; an der KI-Karte gilt „mitsenden“ nur für einen Lauf. */
function GesundKiKarte() {
  const [frei, setFrei] = useState(() => { try { return localStorage.getItem("do-ki-gesundheit") === "frei"; } catch { return false; } });
  return <><div className="card-heading"><h2>Große KI</h2><Info titel="Gesundheitsunterlagen" punkte={["Befunde, Arztbriefe, Rezepte, Verordnungen, Krankschreibungen gehen ab Werk nicht an die große KI.", "Ist der Haken an, gehen sie pseudonymisiert mit – wie alle anderen Unterlagen.", "Für einen einzelnen Auftrag geht es auch an der KI-Karte („Diese n jetzt mitsenden“)."]}/></div>
    <label className="alle-wahl"><input type="checkbox" checked={frei} onChange={(e) => { setFrei(e.target.checked); try { localStorage.setItem("do-ki-gesundheit", e.target.checked ? "frei" : "verdeckt"); } catch { /* nur diese Sitzung */ } }} data-einst-gesundheit-frei/>Gesundheitsunterlagen mitschicken (pseudonymisiert)</label></>;
}
/** 0.4.55: „Genau“ ist in dieser Sitzung ausgefallen – sagen, was jetzt gilt und was hilft. */
function GenauAusfall({ grund }: { grund: string }) {
  return <p className="leise klein" role="status" data-genau-ausfall>„Genau“ ging nicht ({grund}). Bis zum Neustart der App liest „Schnell“.</p>;
}
/** Kasten „Texterkennung“ (wie native/native-lesekern.js in Workflow PDF Pro): Genau (PaddleOCR) oder Schnell (Tesseract). Erklärung hinter ⓘ. */
function TexterkennungKarte() {
  const [w, setW] = useState<LeserWahl>(() => leserWahl());
  const ab = leserVorgabe(), ausfall = useSyncExternalStore(genauAusfallAbo, genauAusfall);
  const opt: Array<[LeserWahl, string]> = [["genau", "Genau (PaddleOCR)"], ["schnell", "Schnell (Tesseract)"]];
  return <>
    <div className="card-heading"><h3>Texterkennung</h3><Info titel="Texterkennung" punkte={[
      "Wie die App Text in Scans und Fotos liest, auf diesem Gerät, ohne Netz. Vorher werden die Seiten geputzt (Farbmuster weg, Papier ausgeglichen, gerade gezogen); dein gespeichertes Bild bleibt unverändert.",
      "Genau (PaddleOCR): deutlich weniger Lesefehler, braucht etwas länger und mehr Speicher. Schnell (Tesseract): der bisherige Leser.",
      "Klappt PaddleOCR einmal nicht, liest Tesseract dieselbe Seite. Fällt es ganz aus, liest „Schnell“ bis zum Neustart der App.",
    ]}/></div>
    <div className="ocr-wahl" role="radiogroup" aria-label="Texterkennung">{opt.map(([k, t]) =>
      <label key={k}><input type="radio" name="do-ocr" value={k} checked={w === k} onChange={() => { leserWaehlen(k); setW(k); }} data-ocr-wahl={k}/> {t}{k === ab && <em className="leise"> · ab Werk</em>}</label>)}</div>
    {ausfall && w === "genau" && <GenauAusfall grund={ausfall}/>}
    <p className="leise klein" data-ocr-lizenz>{LESEKERN_LIZENZ}</p>
  </>;
}

export function HilfeSeite({ gehe }: P) {
  return <>
    <Seitentitel symbol={<HelpCircle size={24}/>} titel="Hilfe"/>
    <section className="card" data-was-neu>
      <details><summary><b>Was ist neu in {FASSUNG}?</b></summary><ul className="was-neu">
        <li>Namen in Listen, zum Beispiel einer Klassenliste, werden jetzt auch dann verdeckt, wenn der Vorname selten ist.</li>
        <li>Fehler behoben: Beträge ab 1.000 € verloren die Tausender, wenn eine KI sie ohne Punkt schrieb. Jetzt liest überall derselbe Teil der App die Beträge. Steht vor einer Zahl ein Strich, der eine 1 sein könnte, steht „bitte prüfen“ dabei.</li>
        <li>Der Betrag eines Briefs ist jetzt die Endsumme: bei Rechnungen, was zu zahlen ist, bei Abrechnungen die Nachzahlung oder das Guthaben, bei Versicherungen der Beitrag. Eine Selbstbeteiligung zählt nie. Rechnet der Brief etwas vor und es geht nicht auf, sagt der Organizer es.</li>
        <li>Nennt eine KI einen Betrag, der nicht im Brief steht, wird er nicht mehr still übernommen.</li>
        <li>Pro-Tresor (Android): Endet eine App mitten im Schreiben, geht dort nichts mehr dauerhaft kaputt. Der Organizer nimmt das Inhaltsverzeichnis davor und sagt es dir in einem Fenster. Nach einem falschen Passwort kannst du es gleich noch einmal eingeben.</li>
        <li>Meldet die Familienakte „Lag schon da“, bleibt der Brief jetzt hier, bis du es unter „Sortieren“ bestätigst – einzeln oder alle auf einmal. Ist es doch ein anderer, geht er bei der nächsten Übergabe noch einmal mit.</li>
        <li>Fehler behoben: Endete die App mitten im automatischen Verarbeiten, konnten getrennte Briefe aus der Liste fehlen. Vermisst du einen, hol ihn mit „Scan neu trennen“ auf der Seite Ordner zurück – der Original-Scan ist noch da.</li>
        <li>„Scan neu trennen“ auf der Seite Ordner trennt einen einzelnen Scan noch einmal. Die übrige Liste bleibt, und was du ab 0.4.62 abgelegt hast, kommt nicht doppelt.</li>
        <li>Steht eine Person in Briefen mal anders geschrieben, zählt sie als eine: in der Auswahl, im Dateinamen und beim Verdecken für die KI. Die Schreibweisen kommen aus der Familienakte ab 2.28.144; ohne sie trägst du sie im Feld „Person“ mit „/“ ein.</li>
        <li>Übergabe: Solange abgelegt wird, zeigt oben auf jeder Seite eine Zeile je Ziel, wie weit es ist und wie lange es etwa noch dauert. So lange ist der Knopf gesperrt.</li>
        <li>„Alles automatisch verarbeiten“ erscheint nicht mehr für Briefe, die schon fertig sind. Die Ergebniszeile bleibt bei ihrer Zahl und verschwindet, sobald du übergibst.</li>
        <li>Werbesprüche und Satzstücke werden kein Absender mehr, „Festnetz-Kunde“ keine Person. Lieber bleibt das Feld leer.</li>
        <li>An die Akte gehen nur noch Vorgänge, die die KI erkannt hat – nicht mehr jede Überschrift. Namen stehen überall ohne „.pdf“.</li>
        <li>Übergabe: Hast du Dateien angehakt, gehen nur diese – sonst alles Fertige. Der Knopf nennt die Zahl und ist auf beiden Seiten derselbe. „Abbrechen“ wirkt sofort, und dauert etwas länger, steht da, worauf gewartet wird.</li>
        <li>Archivnummern zählen nach einer Übergabe weiter und beginnen nicht wieder bei 1.</li>
        <li>Namen: Änderst du Absender, Person, Art oder Datum, passt sich der Name sofort an. Eigene Namen bleiben, eine Anpassung wird nur angeboten. „Namen neu bilden“ unter „Fertig sortiert“ macht das für alle oder die gewählten – mit Vorschau und Rückgängig, ohne KI.</li>
        <li>Kontoauszüge haben jetzt Konto und Zeitraum. Im Namen stehen nur die letzten vier Stellen des Kontos.</li>
        <li>Lange Listen: Alle Zeilen sind erreichbar, Gruppen zeigen ihre ganze Zahl, und die Knöpfe sagen, wofür sie gelten („Diese 5 ändern“).</li>
        <li>„Fertig sortiert“: Mit „Auswählen“ gehen fertige Dateien noch einmal an die KI, lassen sich neu auswerten oder gemeinsam ändern. „Ordnung“ stellt Unsichere oder ungenau Benanntes nach vorn und nennt den Grund.</li>
        <li>Sieht die KI etwas anders als du, steht alt → neu mit Haken da. Was du mit dem Stift gesetzt hast, bleibt, bis du den Haken setzt.</li>
        <li>Berichtigst du Person, Absender, Bereich oder Art mit dem Stift, fragt der Organizer, ob es auch für andere gilt: gleiche Personalnummer, gleiches Konto oder mit angehakt. „Gemeinsam ändern“ gibt es jetzt auch unter „Fertig sortiert“. Danach geht „Rückgängig“.</li>
        <li>„Mit KI bearbeiten“: Kredit- und Versicherungsverträge gelten nicht mehr als Gesundheitsunterlage, nur weil in den Klauseln „Krankheit“ oder „Berufsunfähigkeit“ steht. Was etwas über eine Person sagt, bleibt weiter zurück.</li>
        <li>„An Claude senden“: Dieselbe Datei geht nicht mehr immer wieder hinaus. Bleibt sie offen, steht da, warum – dann hilft der Stift.</li>
        <li>Datenschutz: Steht Text in einer anderen Sprache darin, fragt der Organizer, bevor etwas an eine KI geht – Namen und Anschriften werden dort nicht sicher verdeckt. Bei „Nicht weitergeben“ bleiben nur diese Briefe zurück.</li>
        <li>Datenschutz: Namen und Nummern in Dateinamen, zwei Namen nebeneinander und Rufnummern am Satzende sind für die KI jetzt auch verdeckt.</li>
        <li>„Direkt mit Claude“: Wechselst du während des Sortierens die Seite, läuft es weiter und die Vorschläge bleiben da.</li>
        <li>Impressum, Datenschutz, Haftung und Lizenz stehen jetzt in den Einstellungen. Der Datenschutz nennt jede Verbindung ins Internet.</li>
        <li>Texterkennung „Genau“: hängt unter Windows nicht mehr. Fällt sie doch einmal aus, liest „Schnell“ die Seite und macht bis zum Neustart weiter.</li>
        <li>Spracheingabe: Ein Stopp gilt jetzt immer sofort – das Mikrofon bleibt nicht mehr an, wenn du tippst, bevor es richtig offen ist.</li>
        <li>Datenschutz: Hinter einer Straße sind für die KI jetzt auch Postleitzahl und Ort ganz verdeckt, auch „Bad …“ oder „… am …“.</li>
        <li>PDFs groß lesen: im Steckbrief „Lesen und markieren“ – suchen, in fünf Farben markieren, unterstreichen, Notizen am Rand, Text kopieren, Seiten drehen, ziehen, entfernen und mit anderen PDFs zusammenführen. Dein Original bleibt unverändert, Änderungen liegen in „… – bearbeitet“.</li>
        <li>Einstellungen sind eine Liste: je Zeile siehst du gleich den Zustand, ein Tipp klappt auf.</li>
        <li>Gehaltsabrechnungen: Der Tabellenkopf („SV-Tage KV RV …“) wird nicht mehr zum Absender, und der Betrag ist die Auszahlung – oder bleibt offen, nie das Brutto.</li>
        <li>Android: Kopf, Knöpfe und Fenster liegen auch quer und im freien Fenster nicht mehr unter den Leisten des Geräts.</li>
        <li>Datenschutz: Straßen wie „Karl-Marx-Straße 5“, „Alte Straße 12“ oder „Platz der Einheit 2“ sind für die KI jetzt auch mitten im Satz verdeckt.</li>
        <li>Datenschutz: Namen, Telefonnummern und IBAN sind für die KI auch dann verdeckt, wenn sie besondere Leerzeichen oder Striche enthalten (Word, PDF), in einer Tabelle stehen oder wenn die Akte die Person kennt.</li>
        <li>Änderungen im Arbeitsordner gehen auch dann nicht verloren, wenn die App mitten im Speichern beendet wird; beim nächsten Öffnen sind sie wieder da. Angefangene Eingaben bleiben beim Seitenwechsel stehen.</li>
        <li>Getrennte Briefe: Bilder und Stempel, die manche Programme in PDFs verschachteln, gehen beim Trennen nicht mehr verloren.</li>
        <li>Android: Änderst du Schriftgröße, Sprache oder klappst das Gerät auf, startet die App nicht mehr neu.</li>
        <li>Datenschutz: Was an eine KI geht, ist jetzt auch dann verdeckt, wenn ein Dokument schon fremde Platzhalter enthält – und auch dein eigener Auftragstext im Pseudonymisierer.</li>
        <li>Neue Dateien kommen immer zu dem dazu, was schon in der Liste steht – über jeden Weg, auch ein anderer Ordner. Eine Datei mit gleichem Namen überschreibt nichts mehr. Neu anfangen geht nur über „Neu beginnen“.</li>
        <li>Drittes Ziel „Private Brain Pro“: in der Android-App gehen Dateien und Sortierung über den Pro-Tresor auch an Private Brain Pro.</li>
        <li>Am Tablet und Handy mit eingeblendeter Navigationsleiste liegen Knöpfe, Fenster und Leisten unten nicht mehr darunter.</li>
        <li>„Neu auswerten“: markierte Briefe – auch schon bestätigte – mit den heutigen Regeln neu auswerten; du siehst je Feld alt → neu und wählst, was übernommen wird. Felder, die du selbst gesetzt hast, sind nicht angehakt.</li>
        <li>Gehaltsabrechnungen: der Betrag ist die Monats-Auszahlung – nie die Jahres-/kumulierte Spalte, nie Aufgelaufenes, auch ohne Netto-Abzüge-Block nie Brutto oder ein Jahreswert. Wächst die Auszahlung Monat für Monat wie eine Summe, steht sie unter „bitte prüfen“.</li>
        <li>Ein Tabellenkopf („SV-Tage KV RV …“) ist nie Absender, ein Feldwort („Geburtsdatum“) nie eine Nummer – bei einem Tabellenkopf gilt der Wert darunter.</li>
        <li>Jeder getrennte Brief merkt sich Quelldatei und Seiten: übergibst du denselben Scan noch einmal, erkennt die Akte die Briefe wieder und legt keine Doppelten an. Ein Titel besteht nie nur aus einem Datum.</li>
        <li>Wurde ein Stapel mitten im Speichern durch ein Update unterbrochen, holt der automatische Lauf die fehlenden Briefe nach.</li>
        <li>Die Zeile „Lesen: Schnell · PDF mit Text“ an der Ordner-Karte ist deutlich lesbar, auch am Handy.</li>
        <li>Die Vorschau wartet bis zu 60 Sekunden und zählt dabei mit.</li>
        <li>Briefe speichern viel schneller: aus einem großen Scan bekommt jeder Brief nur seine eigenen Seitenbilder (vorher trug jeder Brief alle Bilder des Stapels mit); „Rest ≈“ zählt das Speichern mit.</li>
        <li>Wird der automatische Lauf mitten im Speichern unterbrochen, holt er nach dem Neustart die fehlenden Briefe nach – keiner fehlt, keiner doppelt.</li>
        <li>Kontoauszüge: Absender ist die Bank, nie der Kontoinhaber; der Kontoinhaber ist die Person. Beträge mit Minus, „S/H“ oder „Soll/Haben“ werden mit Vorzeichen gelesen.</li>
        <li>Trägst du in der Akte Personen nach, ordnet der Organizer die Liste neu ein; ein Widerspruch zu Bestätigtem oder ein möglicher Zahlendreher steht unter „bitte prüfen“.</li>
        <li>Einen Titel umbenannt? Der Organizer bietet an, gleichartige Dateien genauso zu benennen. In „Bitte prüfen“ änderst du mit „Gemeinsam ändern“ ein Feld für alle gewählten Dateien.</li>
        <li>Der Griff der Seitenleiste wird größer, wenn Finger oder Maus nahe kommen, und lässt sich nach oben oder unten schieben.</li>
        <li>Schneller lesen: der automatische Lauf liest erst „Schnell“ und nur schlecht gelesene Seiten „Genau“; die Laufzeile zeigt, wie lange es noch etwa dauert („Rest ≈ …“).</li>
        <li>Was du bestätigt hast, hilft bei den übrigen: Unterlagen mit derselben Kennung (Konto, Personal-, Kunden-, Vertragsnummer …) übernehmen Absender, Person, Bereich und Art – nie Datum oder Betrag, nie etwas, das du selbst geändert hast; der Grund steht dabei.</li>
        <li>Kontoauszüge ohne Bank im Kopf: die Bank kommt aus der Bankleitzahl der IBAN (Verzeichnis der Bundesbank), wenn sie eindeutig ist.</li>
        <li>Person und Absender ohne Rückfrage, wenn beides auf der Seite steht: der Name im Anschriftfeld (auch „Nachname, Vorname“ oder mit Lesefehlern) ist die Person, ein Absender gilt als sicher, wenn er an zweiter Stelle steht (Rücksendezeile, Fußzeile, Gruß).</li>
        <li>Werkstattrechnungen: als Absender gilt der Betrieb, nicht nur die Marke im Logo; mit Kennzeichen oder Fahrgestellnummer kommen sie zu „Auto &amp; Mobilität“ (bzw. „Motorrad“). Folgeseiten mit derselben Rechnungsnummer bleiben beim Trennen am Brief.</li>
        <li>Nach dem Update ordnet der Organizer einmal alles mit den neuen Regeln neu ein; was du von Hand geändert hast, bleibt.</li>
        <li>„Mit großer KI sortieren“: die KI schließt erst aus den übrigen Unterlagen (Zeiträume, Kündigung, Absender) und fragt nur, wenn danach mehrere Möglichkeiten bleiben; so Zugeordnetes steht als „mittel · Ausschluss: …“ mit Grund.</li>
        <li>„Mit großer KI sortieren“: unter „Kennungen“ siehst du, welche Datei D01, D02 … ist; Rückfragen der KI fügst du ein und beantwortest sie je Datei – die Antworten gehen verdeckt hinaus.</li>
        <li>„Unsicher“ heißt nur noch: Art oder Bereich offen. Fehlt nur Absender oder Person, steht leise „Absender?“/„Person?“ an der Zeile. Ein Kfz-Kennzeichen ordnet in „Auto &amp; Mobilität“ ein; das Auge zeigt die Vorschau gleich und mit Punkten, bis sie da ist.</li>
        <li>„Mit KI bearbeiten“ bei vielen Dateien: bis zu 50 je Auftrag, nach „Alles übernehmen“ kommt von selbst der nächste Teil; schon fertig Sortiertes geht nicht noch einmal mit.</li>
        <li>Fachwörter wie „Lohnsteuer“ oder „Steuerklasse“ bleiben im Auftrag an die KI lesbar; Lohnsteuerbescheinigungen und Gehaltsabrechnungen erkennt der Organizer selbst.</li>
        <li>Oben steht wieder grün „✓ n fertig · m unsicher“ – ein Tipp zeigt alle fertig sortierten Dateien.</li>
        <li>Lange Listen zeigen erst 8 Zeilen; „Alle n zeigen“ klappt die ganze Liste auf, „Weniger zeigen“ wieder zu – das bleibt gemerkt. „Mit großer KI sortieren“ steht vor den Listen.</li>
        <li>Schlecht gelesene Briefe: im Auge „Nochmal genau lesen“ – liest den Brief mit „Genau“ neu und schlägt die Angaben neu vor; was du bestätigt hast, bleibt.</li>
        <li>„Erkannter Text“ lässt sich bearbeiten: berichtigte Wörter merkt sich die Texterkennung (nur auf diesem Gerät) und liest sie künftig richtig.</li>
        <li>Bestätigen geht erst, wenn ein Brief durch alle Siebe ist („Fertig sortiert“); alles andere steht unter „In Arbeit“.</li>
        <li>Ändert sich nach dem Haken ein Feld (Sieb, KI, Stift), ist der Haken wieder weg – nichts geht ungesehen in die Akte.</li>
        <li>Ein Bearbeiten-Ort: das Auge zeigt nur Vorschau und Angaben, „Bearbeiten“ öffnet das Formular an der Zeile; es ist nie mehr als eines offen. Die sieben Felder stehen als Chips da.</li>
        <li>Lange Listen scrollen in ihrem eigenen Kasten; Haken oben und „Weiter“ bleiben stehen. Im Lauf keine Unterzeile je Datei und kein Überblick.</li>
        <li>„Fertig sortiert“ je Absender: Briefe desselben Absenders stehen zusammen, ein Haken an der Kopfzeile bestätigt die ganze Gruppe.</li>
        <li>Getrennte Briefe heißen in den Listen „Art · Absender · Datum“ statt „Brief 3 von 12“; der Dateiname steht im Hinweis der Zeile.</li>
        <li>Automatisch verarbeiten bleibt wach: im Rahmen der Akte hält die App das Gerät einmal für den ganzen Lauf wach. Rechnet eine Seite länger, sagt die Zeile „(seit 2 min)“. Erst wenn sich 5 Minuten nichts bewegt, steht „Keine Bewegung – diese Datei überspringen“ darunter – die Datei kommt ungetrennt unter „später prüfen“, der Lauf macht weiter. Eine Datei, die zweimal stand, wird beim nächsten Start nicht mehr gelesen („zweimal ohne Fortschritt – einzeln prüfen“).</li>
        <li>Filter „Unsichere zeigen (n)“, aktiv „Alle zeigen“; unter den Briefen steht „unsicher: …“.</li>
        <li>Jede PDF behält ihre Nummer („PDF 23 von 94“), auch nach einem Neustart; schon Gespeichertes wird übersprungen und gesagt.</li>
        <li>„Alles automatisch verarbeiten“ zeigt sofort „Startet …“. Nach dem Öffnen gibt es einen Weg; wer angehalten hat, findet den Lauf angehalten vor.</li>
      </ul></details>
    </section>
    <section className="card">
      <h2>So geht es</h2>
      <Ablaufbild label="Ablauf" schritte={[
        { titel: "Ordner", unter: "alles hinein" }, { titel: "Sieben", unter: "Klick für Klick" }, { titel: "Prüfen", unter: "nur das Unsichere" },
        { titel: "Nummern", unter: "wenn alles steht" }, { titel: "Familienakte", unter: "holt Kopien", art: "gut" },
      ]}/>
      <div className="button-row" style={{ marginTop: 12 }}><button type="button" className="button primary" onClick={() => gehe("ordner")}><FolderOpen size={18}/><KurzWort lang={"Zum Ordner"} kurz={"Ordner"}/></button></div>
    </section>
    <section className="card">
      <div className="card-heading"><h2>Wo liegt was?</h2><Info titel="SD-Karte" punkte={["Den Ordner „Datei-Organizer“ neben den Tresor legen, nicht hinein.", "Der Tresor verschlüsselt – dort kann der Organizer nicht lesen."]}/></div>
      <details data-sd-baum><summary>Ordner auf der SD-Karte zeigen</summary><FesterBaum wurzel={SD_BAUM} label="Ordner auf der SD-Karte"/></details>
    </section>
    <section className="card">
      <h2>Häufige Fragen</h2>
      <details><summary>Werden meine Dateien verändert?</summary><p className="leise">Nein. Der Organizer liest nur. Er schreibt höchstens {INDEX_DATEI} dazu.</p></details>
      <details><summary>Kann ich morgen weitermachen – auch auf einem anderen Gerät?</summary><p className="leise">Ja. Einstellungen › Backup: einmal ein Backup-Passwort festlegen, dann „Backup jetzt“ – oder ein Auto-Backup an einen zweiten Ort (USB-Stick, SD-Karte). Im Backup stehen Liste, Sortierung, Verlauf und Gelerntes, verschlüsselt; die Originale bleiben in deinem Ordner. „Backup einspielen“ holt den Stand zurück.</p></details>
      <details><summary>Geht etwas ins Internet?</summary><p className="leise">Nein. Alles läuft in diesem Gerät. Die Sortierung merkt sich nur dieser Browser.</p></details>
      <details><summary>Was heißt „gesperrt“?</summary><p className="leise">Die Datei sieht anders aus, als ihr Name sagt (z. B. ein Programm mit „.pdf“). Nicht öffnen, löschen.</p></details>
      <details><summary>Was heißt „doppelt“?</summary><p className="leise">Gleicher Inhalt, Byte für Byte, wie eine andere Datei. Vorgewählt bleibt die ohne „Kopie“ im Namen, sonst die ältere – unter Sortieren › „Doppelte: welche behalten?“ entscheidest du per Haken, auch für alle auf einmal. Geänderte Fassungen sind nie „doppelt“, sondern „ähnlich“: beide bleiben.</p></details>
      <details><summary>Werden Fotos gelesen?</summary><p className="leise">Ja. Aufnahmedatum, Gerät und Ort aus den Foto-Daten, dazu der Text im Bild über die Texterkennung auf dem Gerät – nichts geht ins Internet. Fotos ohne Text kannst du selbst zuordnen oder unter Sortieren gesammelt aus dem Organizer nehmen; gelöscht wird nichts.</p></details>
    </section>
  </>;
}

/**
 * Pro-Tresor verbinden (Klaus 03.12.2026: „im Datei-Organizer noch gar kein Pro-Tresor verbinden gesehen – so wie in der Privaten Akte,
 * die ersten Schritte“). Zeigt den Stand und führt in drei Schritten durch die einmalige Ordnerwahl; danach nur noch das Passwort.
 */
function TresorVerbindung({ neuLesen }: { neuLesen: string }) {
  const [z, setZ] = useState<TresorZustand | null>(null);
  const [text, setText] = useState(""); const [laeuft, setLaeuft] = useState(false);
  useEffect(() => { let weg = false; void tresorStand().then((s) => { if (!weg) setZ(s); }); return () => { weg = true; }; }, [neuLesen]);
  const los = async (neu: boolean) => { setLaeuft(true); setText(""); const r = await tresorVerbinden(neu); setZ(r.z); setText(r.text || ""); setLaeuft(false); };
  const verbunden = z && (z.status === "offen" || z.status === "gesperrt");
  return <div className="tresor-verbindung" data-tresor-verbindung={z?.status || "unbekannt"}>
    <p style={{ margin: "8px 0 4px" }}><strong>Pro-Tresor: </strong>
      <span data-tresor-stand>{!z ? "…" : z.status === "offen" ? `verbunden und offen${z.ort ? ` · ${z.ort}` : ""}` : z.status === "gesperrt" ? `verbunden, gesperrt${z.ort ? ` · ${z.ort}` : ""}` : z.status === "nicht_erreichbar" ? "der gemerkte Ort ist nicht erreichbar" : "noch nicht verbunden"}</span></p>
    {!verbunden && <span data-tresor-schritte><Info titel="So verbindest du den Pro-Tresor" punkte={[
      "„Pro-Tresor verbinden“ tippen – die Ordnerwahl von Android öffnet sich.",
      "Den Speicher wählen, auf dem dein Pro-Tresor liegt (die ganze SD-Karte genügt) – oder den Ordner des Tresors selbst (meist „Family_Projekt_de“).",
      "Unten „Diesen Ordner verwenden“ tippen, dann „Zulassen“ und das Passwort des Tresors eingeben. Das ist nur einmal nötig.",
    ]}/></span>}
    <div className="button-row">
      {!verbunden && <button type="button" className="button" disabled={laeuft} onClick={() => void los(true)} data-tresor-verbinden>Pro-Tresor verbinden</button>}
      {z?.status === "gesperrt" && <button type="button" className="button" disabled={laeuft} onClick={() => void los(false)} data-tresor-entsperren>Entsperren</button>}
      {verbunden && <button type="button" className="text-link" disabled={laeuft} onClick={() => void los(true)} data-tresor-neu>Anderen Ort wählen</button>}
    </div>
    {text && <p className="hinweis" role="status" data-tresor-meldung style={{ margin: "6px 0 0" }}>{text}</p>}
    <TresorZeile/>
  </div>;
}
