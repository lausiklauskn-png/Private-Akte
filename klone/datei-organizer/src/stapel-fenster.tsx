// Stapeltrennung im Datei-Organizer als Schritt ③ (A2', 0.4.42): sobald beim Holen eine PDF dabei ist, öffnet sich das Stapel-Werkzeug
// (stapel-werkzeug/, byte-gleich aus der Familienakte) im Modus „organizer“. Fotos, Word und Mails gehen direkt weiter.
//  - „Weiter ohne Trennen“ oder Schließen: jede PDF kommt ganz in die Liste – was geholt wurde, geht nie verloren.
//  - Trennen/Zusammenführen: die Teile kommen in die Liste (Text je Teil, keine zweite Texterkennung); sie liegen als Kopie im
//    Gerätespeicher der App (datei-speicher.ts), die Originale im Ordner bleiben unberührt.
//  - „Im Hintergrund vorbereiten“: Lesen und Trennen laufen ohne Fenster; die Teile landen in der Liste des Organizers (nicht in der
//    Akte), die Meldung „Im Organizer ansehen“ führt hin.
//  - „Später weitermachen“: der Stand liegt im Gerätespeicher; „Stapel prüfen“ (Link unter der Ablage) macht dort weiter.
// Eingeordnet wird danach unter „Sortieren“ (kein Einordnen im Werkzeug).
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { StapelWerkzeug } from "../stapel-werkzeug/stapel-pruefen.tsx";
import "./stapel-app.css";
import "../stapel-werkzeug/stapel-pruefen.css";
import "../stapel-werkzeug/pdf-leser.css";
import "../stapel-werkzeug/zusammen.css";
import type { StapelHintergrund, StapelQuelle, StapelTeil, VorhandenesPdf } from "../stapel-werkzeug/anschluss";
import { STAND_FASSUNG, type StapelStand } from "../stapel-werkzeug/kern/stand.ts";
import { teilName } from "../stapel-werkzeug/kern/erkennung.ts";
import { teilText } from "../stapel-werkzeug/kern/index.ts";
import { stapelAnschluss, stapelDiensteDo, standHolen } from "./stapel-anschluss.tsx";
import { kopieHolen, kopienMerken, kopienSchutz } from "./datei-speicher.ts";
import { arbeitAblegen, arbeitLesen } from "./arbeit-ablage.ts";
import { laufAktiv, nachtStarten } from "./nachtlauf.tsx";
import { TEIL_ORDNER } from "./stapel-namen.ts";
import { Aktiv } from "../stapel-werkzeug/aktiv.tsx";
import { mitGroesse, type QuellDatei, type Quelle } from "./quellen.ts";
import type { AppZustand, SeitenId } from "./app.tsx";
import { rahmenVorgang } from "./rahmen.ts";
import { pause } from "./pause.ts";

type Auftrag = { art: "eingang"; q: Quelle; liste: QuellDatei[]; dazu: boolean } | { art: "bestand" };
let auftrag: Auftrag | null = null;
const hoerer = new Set<() => void>();
const melden = () => hoerer.forEach((h) => h());
const abo = (h: () => void) => { hoerer.add(h); return () => { hoerer.delete(h); }; };
const istPdfName = (n: string) => /\.pdf$/i.test(n);
/** Sehr große PDFs (über der Text-Grenze, 0.4.3 „Stück für Stück“) gehen ungetrennt durch – sie würden sonst ganz geladen. */
const STAPEL_BIS = 30 * 1024 * 1024; // wie MAX_TEXT_BYTES in lib/einlesen.ts
const fuerStapel = (d: QuellDatei) => istPdfName(d.name) && !d.pfad.startsWith(`${TEIL_ORDNER}/`) && (d.groesse === undefined || d.groesse <= STAPEL_BIS);
/** Beim Holen: enthält die Auswahl eine PDF, übernimmt das Werkzeug (true); sonst liest der Organizer gleich (false). */
export function stapelBeimHolen(q: Quelle, liste: QuellDatei[], dazu: boolean): boolean {
  if (!liste.some(fuerStapel)) return false;
  auftrag = { art: "eingang", q, liste, dazu }; melden(); return true;
}
/** „Stapel prüfen“ (Link unter der Ablage): PDFs wählen oder solche, die schon in der Liste stehen; ein gemerkter Stand geht weiter. */
export function stapelPruefenOeffnen() { if (laufAktiv()) return; auftrag = { art: "bestand" }; melden(); }
const zu = () => { auftrag = null; melden(); };

// ---------- Was zuletzt aus dem Stapel in die Liste kam (Zeile „Weiter: Sortieren ›“, Marke an den Zeilen) ----------
type Bereit = { zahl: number; hintergrund: boolean; stapel?: { nr: number; briefe: number; rest: number } };
let bereit: Bereit | null = null;
const neuePfade = new Set<string>();
/** Pfade, die zuletzt aus dem Stapel kamen – „Sortieren“ hebt sie hervor. */
export const stapelNeu = (pfad: string) => neuePfade.has(pfad);
const bereitMelden = (pfade: string[], hintergrund: boolean) => { for (const p of pfade) neuePfade.add(p); bereit = { zahl: (bereit?.zahl || 0) + pfade.length, hintergrund: hintergrund || !!bereit?.hintergrund }; melden(); };

// ---------- Hintergrund-Lauf (ein Lauf zur Zeit) ----------
type Job = { laeuft: boolean; text: string; briefe: number; fehler?: string };
let job: Job | null = null;
const jobHoerer = new Set<(j: Job | null) => void>();
const jobMelden = () => { jobHoerer.forEach((h) => h(job)); melden(); };
/** PDFs, die auf den Hintergrund-Lauf warten (noch nicht in der Liste): gemerkt, damit sie einen Neustart überstehen. */
const WARTET = "do-stapel-wartet-v1";
type Wartend = { pfad: string; name: string; geaendert: number };
const wartetLesen = (): Wartend[] => { try { const l = JSON.parse(localStorage.getItem(WARTET) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
const wartetSchreiben = (l: Wartend[]) => { try { if (l.length) localStorage.setItem(WARTET, JSON.stringify(l)); else localStorage.removeItem(WARTET); } catch { /* nur diese Sitzung */ } };
/** Für das Aufräumen des Speichers (2.28.121): diese Kopien gehören zu Stapeln, die noch auf den Hintergrund warten. */
export const stapelWartetPfade = (): string[] => wartetLesen().map((w) => w.pfad);
export const stapelWartetLeeren = () => { wartetSchreiben([]); kopienSchutz.clear(); };
const wartetWeg = (pfad: string) => { kopienSchutz.delete(pfad); wartetSchreiben(wartetLesen().filter((w) => w.pfad !== pfad)); };

let zJetzt: AppZustand | null = null;
const tick = () => pause(90); // der Liste Zeit geben, den neuen Stand zu zeichnen
/** Eindeutiger Pfad (im Unterordner „Stapel“ für Teile). */
function freierPfad(name: string, belegt: Set<string>, ordner = TEIL_ORDNER) {
  const basis = ordner ? `${ordner}/` : ""; let p = `${basis}${name}`;
  for (let i = 2; belegt.has(p); i++) p = `${basis}${name.replace(/\.pdf$/i, "")}_${i}.pdf`;
  belegt.add(p); return p;
}
/** Ein Teil als Quelldatei, Text aus dem Werkzeug. 2.28.121 (HS2 A2): in den Arbeitsordner neben der Quelle („_Organizer-Arbeit“), gelesen wird
 *  von dort, wenn nötig (nichts bleibt im Arbeitsspeicher); nur wo der Ordner nicht beschreibbar ist, als Kopie im Gerätespeicher. */
const herkunftAlt = () => !!(globalThis as { __herkunftAlt?: boolean }).__herkunftAlt;
export async function alsQuellDatei(t: StapelTeil, belegt: Set<string>, ordner = TEIL_ORDNER, ziel: Quelle | null | undefined = zJetzt?.quelle, quelle?: { datei: string; groesse?: number }): Promise<QuellDatei> {
  const bytes = new Uint8Array(await t.datei.arrayBuffer());
  const pfad = freierPfad(t.datei.name, belegt, ordner);
  // 2.28.124: ein getrennter Brief hat kein eigenes Änderungsdatum (lastModified wäre der Moment des Trennens = „heute“ – die Siebe nahmen es als Datum)
  const geaendert = 0, name = pfad.split("/").pop()!;
  const imOrdner = await arbeitAblegen(ziel, pfad, bytes);
  // Von Hand an der Trennlinie gesetzt (Paket FA #384): Titel/Datum reisen mit und gelten als „von dir“
  // Titel/Datum von der Trennlinie, Kopfzeile (Paket 122) als Vorgang – nur was da ist
  const kz = t.kopfzeile?.replace(/\s+/g, " ").trim().slice(0, 120);
  const vg = { ...(t.titel?.trim() ? { titel: t.titel.trim() } : {}), ...(t.datum && /^\d{4}-\d{2}-\d{2}$/.test(t.datum) ? { datum: t.datum } : {}), ...(kz ? { kopfzeile: kz } : {}) };
  const vorgabe = { ...(Object.keys(vg).length ? { vorgabe: vg } : {}),
    // 0.4.48: Herkunft des getrennten Briefs (Quelldatei + Seiten, 1-basiert) – nur bei echten Teilen, nicht beim ganzen Original
    ...(quelle && ordner === TEIL_ORDNER && t.seiten?.length && !herkunftAlt() ? { herkunft: { datei: quelle.datei, ...(quelle.groesse ? { groesse: quelle.groesse } : {}), seiten: t.seiten.map((x) => x + 1) } } : {}) };
  // 2.28.131 (Klaus' Foto: „0 von 1 Dateien gelesen“ je gespeichertem Brief): das Einlesen gleich danach nimmt die Bytes, die schon im Speicher sind –
  // nicht noch einmal über die Brücke aus dem Arbeitsordner (einmalig; danach, z. B. für die Vorschau, wieder vom Ordner)
  if (imOrdner && ziel) { const q = ziel; let frisch: Uint8Array | null = (globalThis as { __teilZurueckLesenAlt?: boolean }).__teilZurueckLesenAlt ? null : bytes;
    return { pfad, name, geaendert, groesse: bytes.length, lesen: async () => { if (frisch) { const b = frisch; frisch = null; return b; } return (await arbeitLesen(q, pfad)) || new Uint8Array(); }, text: t.text, gemerkt: true, ...vorgabe }; }
  const r = await kopienMerken([{ pfad, bytes }]);
  return { pfad, name, geaendert, groesse: bytes.length, lesen: async () => bytes, text: t.text, gemerkt: r.gemerkt === 1, ...vorgabe };
}
/** Lernpaare „Vorschlag → von Hand“ für Brieftitel an der Trennlinie (Paket FA #384, `an.titelLernen`): nur auf dem Gerät, höchstens 200,
 *  gleiche Paare nur einmal. Grundlage für bessere Titelvorschläge (noch nicht ausgewertet). */
export const TITEL_LERNEN = "do-titel-lernpaare-v1";
export function titelLernen(alt: string, neu: string) {
  const a = alt.trim().slice(0, 200), n = neu.trim().slice(0, 200); if (!a || !n || a === n) return;
  try {
    const l: Array<{ alt: string; neu: string; zeit: number }> = JSON.parse(localStorage.getItem(TITEL_LERNEN) || "[]");
    const rest = l.filter((x) => !(x.alt === a && x.neu === n));
    localStorage.setItem(TITEL_LERNEN, JSON.stringify([...rest, { alt: a, neu: n, zeit: Date.now() }].slice(-200)));
  } catch { /* ohne Speicher wird nichts gemerkt */ }
}
const belegtJetzt = () => new Set((zJetzt?.dateien || []).map((d) => d.pfad));
/** Aktueller Zustand der App (für den Nachtlauf, der außerhalb des Fensters läuft). */
export const zAktuell = () => zJetzt;
export { fuerStapel, STAPEL_BIS };

/** Einen PDF-Stapel lesen, nach dem Vorschlag trennen und als Quelldateien liefern (Nachtlauf). Ganz = das Original mit seinem Text. */
export async function stapelZuBriefen(file: File, name: string, pfad: string, belegt: Set<string>, melde?: (t: string, st?: { seite: number; n: number }) => void, signal?: AbortSignal): Promise<{ neu: QuellDatei[]; ganz: boolean }> {
  const d = stapelDiensteDo;
  const analyse = await d.stapelLesen(file, (t, st) => melde?.(t, st), { signal });
  melde?.("", { seite: analyse.seiten.length, n: analyse.seiten.length }); // auch wenn die Seiten schon gelesen waren
  const teile = analyse.teile, ganz = teile.length === 1 && teile[0].length === analyse.seiten.length;
  const seitenJe = ganz ? [analyse.seiten.map((_, x) => x)] : teile;
  const neu: QuellDatei[] = [];
  if (ganz) { const text = teilText(analyse, seitenJe[0]); neu.push({ pfad, name, geaendert: file.lastModified || Date.now(), groesse: file.size, lesen: async () => new Uint8Array(await file.arrayBuffer()), ...(text.trim() ? { text } : {}) }); }
  else {
    const dateien = await d.stapelTeilen(file, analyse, teile, (nr, anz) => teilName(name, nr, anz));
    for (const [x, datei] of dateien.entries()) neu.push(await alsQuellDatei({ datei, text: teilText(analyse, seitenJe[x] || []), seiten: seitenJe[x] || [] }, belegt, TEIL_ORDNER, zJetzt?.quelle, { datei: name, groesse: file.size }));
  }
  void d.stapelVergessen(file);
  return { neu, ganz };
}

/** Teile sofort in die Liste (Fenster über „Stapel prüfen“, fortgesetzter Stand, Hintergrund): der getrennte Stapel verlässt die Liste. */
async function sofortInDieListe(pfad: string, neu: QuellDatei[], ersetzt: boolean, dazu = true, q?: Quelle): Promise<void> {
  const z = zJetzt; if (!z || !neu.length) return;
  await z.einlesenAus(q ? { ...q, dateien: async () => neu } : { art: "auswahl", name: TEIL_ORDNER, dateien: async () => neu }, dazu, { direkt: true });
  await tick();
  if (ersetzt && zJetzt?.dateien.some((d) => d.pfad === pfad)) { zJetzt.entfernen([pfad], "Der getrennte Stapel wurde"); await tick(); }
  await zJetzt?.listeSichern(); // erst sicher in der Liste, dann gilt der Stapel als fertig
}

/** Beim Start: PDFs, die beim letzten Mal noch auf den Hintergrund-Lauf warteten, kommen ungetrennt in die Liste. */
export async function stapelOffenNachholen(z: AppZustand): Promise<void> {
  zJetzt = z;
  if (z.arbeitFehlt) return; // 0.4.50: ohne geladene Liste nichts abholen – die Wartenden bleiben gemerkt
  const offen = wartetLesen(); if (!offen.length || job?.laeuft) return;
  wartetSchreiben([]);
  const neu: QuellDatei[] = [];
  for (const w of offen) { const b = (await kopieHolen(w.pfad)) || (await z.original(w.pfad).catch(() => null)); if (!b || z.dateien.some((d) => d.pfad === w.pfad)) continue; const bytes = new Uint8Array(await b.arrayBuffer()); neu.push({ pfad: w.pfad, name: w.name, geaendert: w.geaendert, groesse: bytes.length, lesen: async () => bytes, gemerkt: true }); }
  // Art des gewählten Ordners behalten (sonst ließe er sich nach dem nächsten Neustart nicht mehr still öffnen).
  const art = (["nativ", "ordner", "test"].includes(z.quelleArt) ? z.quelleArt : "auswahl") as Quelle["art"];
  if (neu.length) await z.einlesenAus({ art, name: z.ordnerName || TEIL_ORDNER, dateien: async () => neu }, z.dateien.length > 0, { direkt: true });
}

export function StapelFenster({ z }: { z: AppZustand }) {
  zJetzt = z;
  const a = useSyncExternalStore(abo, () => auftrag);
  if (!a) return null;
  return <StapelFensterOffen key={a.art === "eingang" ? `e|${a.q.name}|${a.liste.length}` : "bestand"} a={a}/>;
}

function StapelFensterOffen({ a }: { a: Auftrag }) {
  // undefined = wird geholt; null = kein Stand
  const [start, setStart] = useState<StapelStand<File> | null | undefined>(undefined);
  const [holen, setHolen] = useState({ i: 0, n: 0, name: "" });
  /** Eingang: was das Werkzeug übergeben hat, je Stapel (Pfad) – beim Schließen kommt alles zusammen in die Liste. */
  const [ergebnis] = useState(() => new Map<string, QuellDatei[]>());
  const [imHintergrund] = useState(() => new Set<string>());
  const [belegt] = useState(() => { const s = belegtJetzt(); if (a.art === "eingang") for (const d of a.liste) s.add(d.pfad); return s; });
  const nachPfad = useMemo(() => new Map(a.art === "eingang" ? a.liste.map((d) => [d.pfad, d]) : []), [a]);

  useEffect(() => {
    let aus = false;
    void (async () => {
      if (a.art === "bestand") { const s = await standHolen().catch(() => null); if (!aus) setStart(s); return; }
      const pdfs = a.liste.filter(fuerStapel), quellen: StapelStand<File>["quellen"] = [];
      for (const [i, d] of pdfs.entries()) {
        if (aus) return; setHolen({ i: i + 1, n: pdfs.length, name: d.name }); rahmenVorgang("do-stapel-holen", { text: `PDFs werden geholt · ${i + 1} von ${pdfs.length}`, wert: i + 1, max: pdfs.length });
        try { quellen.push({ key: d.pfad, name: d.name, datei: new File([await mitGroesse(d) as BlobPart], d.name, { type: "application/pdf", lastModified: d.geaendert }), source: "Datei" }); } catch { /* geht ungetrennt weiter */ }
      }
      rahmenVorgang("do-stapel-holen", null);
      const jetzt = new Date().toISOString();
      if (!aus) setStart({ fassung: STAND_FASSUNG, id: globalThis.crypto?.randomUUID?.() ?? `stand-${Date.now()}`, angelegt: jetzt, geaendert: jetzt, schritt: 0, quellen, k: 0, plaene: [], trennen: null, briefe: [], herkunft: {} });
    })();
    return () => { aus = true; };
  }, [a]);

  /** Arbeitsordner der Briefe: der Ordner, aus dem geholt wird (Eingang), sonst der zuletzt gewählte. */
  const zielQ = a.art === "eingang" ? a.q : zJetzt?.quelle;
  /** Teile eines Stapels: ganz = das Original (mit Text), sonst neue Dateien unter „Stapel/“. */
  const teileAls = async (q: StapelQuelle, teile: StapelTeil[], aufgeteilt: boolean): Promise<{ neu: QuellDatei[]; pfad: string; ersetzt: boolean; schonDa: boolean }> => {
    const pfad = q.itemId || q.key, qd = nachPfad.get(pfad), inListe = !!zJetzt?.dateien.some((d) => d.pfad === pfad);
    if (!aufgeteilt && teile.length === 1) {
      if (qd) return { neu: [teile[0].text.trim() ? { ...qd, text: teile[0].text } : qd], pfad, ersetzt: false, schonDa: false };
      if (inListe) return { neu: [], pfad, ersetzt: false, schonDa: true };
      return { neu: [await alsQuellDatei(teile[0], belegt, "", zielQ)], pfad, ersetzt: false, schonDa: false }; // im Fenster gewählte PDF
    }
    const neu: QuellDatei[] = []; for (const t of teile) neu.push(await alsQuellDatei(t, belegt, TEIL_ORDNER, zielQ, { datei: q.name, groesse: qd?.groesse ?? q.file?.size }));
    return { neu, pfad, ersetzt: true, schonDa: false };
  };
  const uebergeben = async (q: StapelQuelle, teile: StapelTeil[], aufgeteilt: boolean): Promise<string[]> => {
    const r = await teileAls(q, teile, aufgeteilt);
    if (r.schonDa) return [r.pfad];
    if (a.art === "eingang" && nachPfad.has(r.pfad)) {
      // Sofort in die Liste (Klaus 14.12.: „wusste nicht, wo meine Briefe gelandet sind“) – mit Zeile „Stapel n: k Briefe im Organizer · m weitere in Arbeit“.
      const dazu = a.dazu || ergebnis.size > 0 || wurdeGeliefert;
      await sofortInDieListe(r.pfad, r.neu, false, dazu, dazu ? undefined : a.q);
      ergebnis.set(r.pfad, []); wurdeGeliefert = true;
      const stapelZahl = a.liste.filter(fuerStapel).length;
      bereit = { ...(bereit || { zahl: 0, hintergrund: false }), stapel: { nr: ergebnis.size, briefe: r.neu.length, rest: Math.max(0, stapelZahl - ergebnis.size) } };
      bereitMelden(r.neu.map((d) => d.pfad), false);
      return r.neu.map((d) => d.pfad);
    }
    await sofortInDieListe(r.pfad, r.neu, r.ersetzt);
    bereitMelden(r.neu.map((d) => d.pfad), false);
    return r.neu.map((d) => d.pfad);
  };

  const hintergrund: StapelHintergrund = useMemo(() => ({
    fenster: () => undefined,
    hoeren: (f) => { jobHoerer.add(f); return () => { jobHoerer.delete(f); }; },
    stand: () => job,
    uebernehmen: () => null, // die Teile kommen von selbst in die Liste des Organizers
    // 2.28.121 (HS2 C13): „Im Hintergrund vorbereiten“ läuft über den Motor des automatischen Laufs (src/nachtlauf.tsx: Wachhalten, Fortsetzen,
    // „bitte prüfen“, Arbeitsordner) – kein eigener Lesekreis mehr, nie zwei Läufe zugleich, nichts wird doppelt gelesen.
    starten: (quellen) => {
      const z = zJetzt; if (!z || laufAktiv()) return false;
      const pfade = new Set(quellen.map((q) => q.itemId || q.key));
      const q: Quelle = a.art === "eingang"
        ? { ...a.q, dateien: async () => a.liste.filter((d) => !fuerStapel(d) || pfade.has(d.pfad)) }
        : { art: "auswahl", name: z.ordnerName || TEIL_ORDNER, dateien: async () => quellen.filter((x) => x.file).map((x) => ({ pfad: x.itemId || x.key, name: x.name, geaendert: x.file!.lastModified || Date.now(), groesse: x.file!.size, lesen: async () => new Uint8Array(await x.file!.arrayBuffer()), gemerkt: true })) };
      // 0.4.45: der Motor nimmt alles mit – beim Schließen nichts mehr selbst einlesen (vorher war imHintergrund nie gefüllt: dieselbe PDF wurde
      // zusätzlich gelesen, und dieses Einlesen ersetzte am Ende die Liste samt den Briefen des Laufs)
      if (a.art === "eingang") for (const d of a.liste) imHintergrund.add(d.pfad);
      zu(); void nachtStarten(z, q);
      return true;
    },
  }), [a]); // eslint-disable-line react-hooks/exhaustive-deps

  const an = useMemo(() => stapelAnschluss({
    dateiVon: async (id) => { const d = zJetzt?.dateien.find((x) => x.pfad === id); const b = await zJetzt?.original(id).catch(() => null); if (!b) throw new Error(`„${d?.name || id}“ ist nicht erreichbar.`); return new File([b], d?.name || id.split("/").pop() || id, { type: "application/pdf", lastModified: d?.geaendert || 0 }); },
    textVon: async (id) => zJetzt?.dateien.find((x) => x.pfad === id)?.volltext || "",
    uebergeben, hintergrund, titelLernen,
  }), [a]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Schließen (Fertig, ×, Später, Im Hintergrund): beim Eingang kommt jetzt alles in die Liste, was nicht auf den Hintergrund wartet. */
  const schliessen = () => {
    const z = zJetzt; zu();
    if (a.art !== "eingang" || !z) return;
    const neu: QuellDatei[] = []; const teile: string[] = [];
    for (const d of a.liste) {
      if (imHintergrund.has(d.pfad)) continue;
      if (!fuerStapel(d)) { neu.push(d); continue; }
      const e = ergebnis.get(d.pfad);
      if (e) { neu.push(...e); if (e.length !== 1 || e[0].pfad !== d.pfad) teile.push(...e.map((x) => x.pfad)); } else neu.push(d);
    }
    if (neu.length) { const dazu = a.dazu || ergebnis.size > 0; wurdeGeliefert = true; void z.einlesenAus({ ...a.q, dateien: async () => neu }, dazu, { direkt: true }).then(() => { if (teile.length) bereitMelden(teile, false); }); }
  };

  const vorhanden: VorhandenesPdf[] = useMemo(() => a.art === "bestand" ? (zJetzt?.dateien || []).filter((d) => d.art === "pdf" && !d.doppeltVon && !d.auffaellig && !d.pfad.includes(" › ") && !d.pfad.startsWith(`${TEIL_ORDNER}/`)).map((d) => ({ id: d.pfad, name: d.name, source: "Organizer" })) : [], [a]);
  if (start === undefined) return <div className="modal-backdrop" role="presentation"><div className="modal stapel-pruefen" role="dialog" aria-modal="true" aria-label="Stapel prüfen" data-stapel-holen>
    <p className="status-zeile" role="status"><Aktiv/><span>PDFs werden geholt{holen.n ? ` · ${holen.i} von ${holen.n}` : " …"}{holen.name ? ` · ${holen.name}` : ""}</span></p>{holen.n > 0 && <progress value={holen.i} max={holen.n} aria-label="PDFs werden geholt"/>}</div></div>;
  return <StapelWerkzeug a={an} vorhanden={vorhanden} bereit fortsetzen={start} onClose={schliessen}/>;
}
/** Ob in dieser Sitzung schon etwas aus einem Eingang in die Liste kam (für die erste Lieferung des Hintergrund-Laufs). */
let wurdeGeliefert = false;

/** Schmale Zeile über der Seite: Hintergrund-Lauf mit Fortschritt, danach „Im Organizer ansehen“ bzw. „Weiter: Sortieren ›“. */
export function StapelMeldung({ z, gehe }: { z: AppZustand; gehe: (s: SeitenId) => void }) {
  void z;
  const stand = useSyncExternalStore(abo, () => `${job?.laeuft ? `l|${job.text}` : ""}#${bereit ? `${bereit.zahl}|${bereit.hintergrund}|${bereit.stapel?.nr ?? ""}` : ""}`);
  if (!stand || stand === "#") return null;
  if (job?.laeuft) return <p className="status-zeile" role="status" data-stapel-laeuft>{/^Stapel \d+:/.test(job.text) ? job.text : `Stapel wird im Hintergrund vorbereitet · ${job.text}`}</p>;
  if (!bereit) return null;
  const n = bereit.zahl;
  const st = bereit.stapel;
  return <p className="status-zeile" role="status" data-stapel-bereit={n}>{st ? `✓ Stapel ${st.nr}: ${st.briefe} ${st.briefe === 1 ? "Brief" : "Briefe"} im Organizer${st.rest ? ` · ${st.rest} weitere in Arbeit` : ""} ·` : `✓ ${n} ${n === 1 ? "Teil" : "Teile"} aus dem Stapel in der Liste ·`}{" "}
    <button type="button" className="text-link" onClick={() => { bereit = null; melden(); gehe("sortieren"); }} data-stapel-ansehen>{bereit.hintergrund ? "Im Organizer ansehen ›" : "Weiter: Sortieren ›"}</button>
    <button type="button" className="text-link status-weg" aria-label="Meldung schließen" title="Meldung schließen" onClick={() => { bereit = null; melden(); }}>×</button></p>;
}
