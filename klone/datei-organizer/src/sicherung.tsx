/**
 * Backup, Auto-Backup und die Leiste „Erste Schritte“ (Klaus 03.12.2026: „wenn ich den Organizer zumache, den nächsten Tag weiterarbeiten,
 * wenn ich da Backup mache … im Prinzip derselbe Weg“ wie Familienakte und Private Akte). Regeln und Verschlüsselung: lib/organizer-sicherung.ts
 * um die gepinnten Bausteine der Familienakte (lib/sicherung/). Hier: Merker des Geräts, Schreiben an den Ort (Speichern unter, Ordner der
 * App, Ordner im Browser), die Karte „Backup“ auf der Seite „Einstellungen“, die Leiste oben auf der Startseite und die Frage beim Schließen
 * (Android: Zurück am Anfang). Nur ohne Rahmen – im Organizer der Privaten Akte hat die Hülle ihren eigenen Streifen.
 */
import { einstOeffnenUm } from "./einstellungen-liste.tsx";
import { useEffect, useRef, useState } from "react";
import { Check, DatabaseBackup, Download, FolderOpen, KeyRound, Upload, X } from "lucide-react";
import {
  aufzuraeumen, backupNoetig, beimSchliessenFragen, fingerabdruck, istSicherungsName, jetztFaellig, KOPF_LESEN, kopfLesen, notfallblattText, organizerSchritte, organizerZeigen,
  passwortPruefen, regelnZusammen, sicherungOeffnen, sicherungSchreiben, sicherungsName, SPEICHER_SCHLUESSEL, speicherZusammen, zugangAnlegen, zustandSatz,
  BACKUP_ORDNER, BACKUP_TAGE, PASSWORT_MINDESTLAENGE, type Letzte, type OrganizerStand, type OrgSchrittId, type Zugang,
} from "../lib/organizer-sicherung.ts";
import { herunterladen, nativerOrdner, nativGemerkt, nativPlattform, nativSpeichern, ordnerWahlMoeglich } from "./quellen.ts";
import { wertHolen, wertMerken } from "./zustand.ts";
import { arbeitGemerkt, arbeitMoeglich } from "./arbeit.ts";
import { tresorPlugin, tresorStand } from "./pro-tresor.ts";
import { srHier } from "./sr-zustand.ts";
import { rahmen } from "./rahmen.ts";
import { Info, KurzWort } from "./ui.tsx";
import { FASSUNG, type AppZustand, type SeitenId } from "./app.tsx";

// ---------- Merker des Geräts ----------
const MERKER = "do-sicherung-v1", LEISTE = "do-einrichten-v1", GEAENDERT = "do-geaendert", NEIN = "do-backup-nein", ORT_HANDLE = "sicherung-ort";
export const SICHERUNG_NEU = "datei-organizer:sicherung-neu";
/** pfad: der feste Backup-Ordner im gewählten Speicher („Datei-Organizer-Backup“; leer/fehlt = älterer Stand direkt im Ordner).
 *  datentraeger: Kennung des Datenträgers (App), um zu warnen, wenn Backup und Arbeitsplatz auf demselben liegen. */
type Ort = { art: "nativ"; id: string; name: string; pfad?: string; datentraeger?: string } | { art: "browser"; name: string; pfad?: string };
export type Merker = { zugang?: Zugang; eingerichtet?: string; letzte?: string | null; kennung?: string; ort?: Ort; autoLetzte?: Letzte; autoGelungen?: Letzte };
type Leiste = { fertig?: boolean; weg?: Partial<Record<OrgSchrittId, boolean>> };
const lesen = <T,>(k: string): T => { try { return (JSON.parse(localStorage.getItem(k) || "{}") || {}) as T; } catch { return {} as T; } };
const schreiben = (k: string, w: unknown) => { try { localStorage.setItem(k, JSON.stringify(w)); } catch { /* ohne Speicher: nur diese Sitzung */ } window.dispatchEvent(new Event(SICHERUNG_NEU)); };
export const merkerLesen = () => lesen<Merker>(MERKER);
const merkerAendern = (f: (m: Merker) => Merker) => schreiben(MERKER, f(merkerLesen()));
export const geaendertLesen = (): string | null => { try { return localStorage.getItem(GEAENDERT); } catch { return null; } };
/** Vom Speichern des Stands aufgerufen (src/app.tsx), sobald sich nach dem Laden etwas ändert. */
export function geaendertMerken() { try { localStorage.setItem(GEAENDERT, new Date().toISOString()); } catch { /* egal */ } window.dispatchEvent(new Event(SICHERUNG_NEU)); }
export const heuteNicht = () => { try { return sessionStorage.getItem(NEIN) === "1"; } catch { return false; } };
const heuteNichtSetzen = () => { try { sessionStorage.setItem(NEIN, "1"); } catch { /* nur jetzt */ } window.dispatchEvent(new Event(SICHERUNG_NEU)); };
export const sicherungDa = () => !rahmen();
export const autoMoeglich = () => !!nativerOrdner() || ordnerWahlMoeglich();
export const backupJetztNoetig = (m = merkerLesen()) => backupNoetig(m.letzte, geaendertLesen());
/** Zustand für die Liste der Einstellungen: rot „…?“ solange offen, sonst grün mit Zeitpunkt. */
export const backupStand = (): { text: string; art: "offen" | "gut" } => { const m = merkerLesen(); return !m.zugang ? { text: "einrichten?", art: "offen" } : backupJetztNoetig(m) ? { text: "Backup machen?", art: "offen" } : { text: `${zeitText(m.letzte)} ✓`, art: "gut" }; };
const zeitText = (iso: string | null | undefined) => { if (!iso) return "noch nie"; const t = Math.floor((Date.now() - Date.parse(iso)) / 864e5); return t <= 0 ? "heute" : t === 1 ? "gestern" : `vor ${t} Tagen`; };

/** Den Stand für ein Backup einsammeln: Liste, Felder, Verlauf, Gelerntes und die Merker des Geräts (eigene Kategorien, Lehrfälle …). */
export function standAus(z: AppZustand): OrganizerStand {
  const speicher: Record<string, string> = {};
  for (const k of SPEICHER_SCHLUESSEL) { try { const v = localStorage.getItem(k); if (v !== null) speicher[k] = v; } catch { /* egal */ } }
  return { fassung: 1, ordnerName: z.ordnerName, quelle: z.quelleArt, stufe: z.stufe, dateien: z.dateien, verlauf: z.verlauf, regeln: z.regeln, zeit: new Date().toISOString(), speicher };
}
/** Merker nach dem Einspielen (Listen vereinigt). */
export function speicherEinspielen(backup: Record<string, string>) {
  const hier: Record<string, string | null> = {};
  for (const k of SPEICHER_SCHLUESSEL) { try { hier[k] = localStorage.getItem(k); } catch { hier[k] = null; } }
  for (const [k, v] of Object.entries(speicherZusammen(hier, backup))) { try { localStorage.setItem(k, v); } catch { /* egal */ } }
}
export { regelnZusammen };

// ---------- Schreiben: Speichern unter ----------
type SaveFenster = Window & { showSaveFilePicker?: (o: { suggestedName: string; types?: Array<{ description: string; accept: Record<string, string[]> }> }) => Promise<{ createWritable: () => Promise<{ write: (d: string) => Promise<void>; close: () => Promise<void> }> }> };
/** true = gespeichert, false = abgebrochen. App: „Speichern unter …“ des Geräts; Browser: Speichern-Dialog, sonst Herunterladen. */
async function speichernUnter(name: string, text: string, mime = "application/json"): Promise<boolean> {
  const n = await nativSpeichern(name, text, mime);
  if (n !== null) return n;
  const w = window as SaveFenster;
  if (typeof w.showSaveFilePicker === "function") {
    try { const h = await w.showSaveFilePicker({ suggestedName: name, types: [{ description: mime === "text/plain" ? "Text" : "Backup", accept: { [mime]: [mime === "text/plain" ? ".txt" : ".json"] } }] }); const s = await h.createWritable(); await s.write(text); await s.close(); return true; }
    catch (e) { if ((e as Error).name === "AbortError") return false; throw e; }
  }
  if (mime === "application/json") herunterladen(name, text);
  else { const url = URL.createObjectURL(new Blob([text], { type: mime })); const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000); }
  return true;
}

export async function backupJetzt(stand: OrganizerStand): Promise<string> {
  const m = merkerLesen();
  if (!m.zugang) throw new Error("Erst das Backup-Passwort einrichten (Einstellungen › Backup).");
  const jetzt = new Date().toISOString();
  const text = await sicherungSchreiben(stand, m.zugang, { appVersion: FASSUNG, erstellt: jetzt });
  const name = sicherungsName(jetzt);
  if (!(await speichernUnter(name, text))) return "Abgebrochen – kein Backup gespeichert.";
  merkerAendern((x) => ({ ...x, letzte: jetzt }));
  return `Backup gespeichert: ${name}. Es ist verschlüsselt; zum Einspielen braucht es das Backup-Passwort oder den Notfallschlüssel.`;
}

// ---------- Zweiter Ort (Auto-Backup) ----------
type DirHandle = { name: string; kind: "directory"; getDirectoryHandle: (n: string, o?: { create?: boolean }) => Promise<DirHandle>; values: () => AsyncIterable<{ kind: string; name: string; getFile?: () => Promise<File> }>; getFileHandle: (n: string, o?: { create?: boolean }) => Promise<{ getFile: () => Promise<File>; createWritable: () => Promise<{ write: (d: string) => Promise<void>; close: () => Promise<void> }> }>; removeEntry: (n: string) => Promise<void>; queryPermission?: (o: { mode: string }) => Promise<string>; requestPermission?: (o: { mode: string }) => Promise<string> };
type OrtZugriff = { schreiben: (name: string, text: string) => Promise<string | null>; liste: () => Promise<string[]>; anfang: (name: string) => Promise<string | null>; loeschen: ((name: string) => Promise<void>) | null };
const enc = new TextEncoder(), dec = new TextDecoder();
const hex = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b as BufferSource))].map((x) => x.toString(16).padStart(2, "0")).join("");
const zuB64 = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const ausB64 = (s: string) => { const bin = atob(s); const o = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i); return o; };

/** Der gewählte Ordner im Browser, auch im Speicher der Sitzung (lässt der Browser das Handle nicht in IndexedDB, gilt es bis zum Schließen). */
let ortHandle: DirHandle | null = null;
async function zugriff(ort: Ort, fragen: boolean): Promise<OrtZugriff> {
  if (ort.art === "nativ") {
    const p = nativerOrdner();
    if (!p?.wiederOeffnen) throw new Error("Der Ort ist in dieser Fassung nicht erreichbar.");
    let token: string;
    try { token = (await p.wiederOeffnen({ id: ort.id })).token; } catch { throw new Error(`„${ort.name}“ ist nicht erreichbar (Karte entfernt oder Freigabe weg). Bitte den Ort neu wählen.`); }
    const dir = ort.pfad || "", in_ = (n: string) => (dir ? `${dir}/${n}` : n);
    return {
      async schreiben(name, text) {
        const b = enc.encode(text); const { id } = await p.dateiBeginn({ token, pfad: in_(name) });
        for (let off = 0; off < b.length; off += 1024 * 1024) await p.dateiAnhaengen({ id, offset: off, data: zuB64(b.subarray(off, off + 1024 * 1024)) });
        const f = await p.dateiFertig({ id, size: b.length });
        return f.sha256 === (await hex(b)) ? f.sha256 : null;
      },
      liste: async () => (await p.ordnerListe({ token, pfad: dir })).eintraege.filter((e) => e.art === "datei").map((e) => e.name),
      anfang: async (name) => { try { return dec.decode(ausB64((await p.dateiLesen({ token, pfad: in_(name), offset: 0, laenge: KOPF_LESEN })).data)); } catch { return null; } },
      loeschen: p.sicherungLoeschen ? async (name) => { await p.sicherungLoeschen!({ token, name, ...(dir ? { ordner: dir } : {}) }); } : null,
    };
  }
  const h = ortHandle ?? await wertHolen<DirHandle>(ORT_HANDLE);
  if (!h) throw new Error("Der Ordner für das Auto-Backup ist in diesem Browser nicht mehr gemerkt. Bitte neu wählen.");
  let recht = (await h.queryPermission?.({ mode: "readwrite" })) ?? "granted";
  if (recht !== "granted" && fragen) recht = (await h.requestPermission?.({ mode: "readwrite" })) ?? "denied";
  if (recht !== "granted") throw new Error(`Der Browser braucht wieder die Erlaubnis für „${h.name}“ – Einstellungen › Backup › „Jetzt sichern“ antippen.`);
  return {
    async schreiben(name, text) { const f = await h.getFileHandle(name, { create: true }); const w = await f.createWritable(); await w.write(text); await w.close(); const zur = await (await f.getFile()).text(); return zur === text ? await hex(enc.encode(text)) : null; },
    async liste() { const a: string[] = []; for await (const e of h.values()) if (e.kind === "file") a.push(e.name); return a; },
    async anfang(name) { try { return await (await (await h.getFileHandle(name)).getFile()).slice(0, KOPF_LESEN).text(); } catch { return null; } },
    loeschen: async (name) => { await h.removeEntry(name); },
  };
}

/** Schreiben → prüfen → eigene alte aufräumen. Ergebnis kommt in den Merker (zuletzt gesichert / nicht gelungen). */
export async function autoSichern(stand: OrganizerStand, fragen = false): Promise<Letzte> {
  const m = merkerLesen();
  if (!m.ort || !m.zugang) throw new Error("Erst Backup-Passwort und Ort einrichten.");
  const kennung = m.kennung || crypto.randomUUID();
  const zeit = new Date().toISOString(), name = sicherungsName(zeit), abdruck = fingerabdruck({ updatedAt: geaendertLesen() || "", documentCount: stand.dateien.length, recordCount: stand.verlauf.length });
  let letzte: NonNullable<Letzte>;
  try {
    const z = await zugriff(m.ort, fragen);
    const text = await sicherungSchreiben(stand, m.zugang, { appVersion: FASSUNG, erstellt: zeit, marke: { kennung } });
    if (!(await z.schreiben(name, text))) throw new Error("Das Geschriebene stimmt nicht mit dem Backup überein (Speicher voll oder Karte gestört).");
    const k = kopfLesen((await z.anfang(name)) || "");
    if (k?.marke?.kennung !== kennung) throw new Error("Das Backup ließ sich nach dem Schreiben nicht wieder lesen.");
    if (z.loeschen) {
      const namen = (await z.liste()).filter(istSicherungsName);
      const vorhanden = await Promise.all(namen.map(async (n) => ({ name: n, anfang: await z.anfang(n) })));
      for (const alt of aufzuraeumen(vorhanden, kennung, name)) { try { await z.loeschen(alt); } catch { /* bleibt liegen, nächstes Mal */ } }
    }
    letzte = { zeit, ordner: name, ok: true, fingerabdruck: abdruck };
  } catch (e) { letzte = { zeit, ordner: name, ok: false, grund: (e as Error).message, fingerabdruck: abdruck }; }
  merkerAendern((x) => ({ ...x, kennung, autoLetzte: letzte, ...(letzte.ok ? { autoGelungen: letzte, letzte: zeit } : {}) }));
  return letzte;
}

/**
 * „Wohin sicherst du?“ (Plan „Ein Arbeitsplatz, zwei Fragen“): nur den Speicher wählen – der feste Ordner „Datei-Organizer-Backup“ entsteht
 * darin von selbst (heißt der gewählte Ordner schon so, gilt er selbst). Ältere Hüllen ohne `backupordner`: direkt im gewählten Ordner.
 */
async function ortWaehlen(): Promise<Ort | null> {
  const p = nativerOrdner();
  if (p) {
    const titel = nativPlattform() === "windows" ? "Wohin sicherst du? Speicher wählen (USB-Stick, SSD, zweite Festplatte)" : "Wohin sicherst du? Speicher wählen (USB-Stick, SSD, zweite Karte)";
    const r = await p.ordnerWaehlen({ titel, sicherung: true });
    if (r.cancelled || !r.token) return null;
    const id = r.id || (await nativGemerkt()).find((g) => g.name === r.name)?.id || "";
    if (!id) throw new Error("Dieser Ort lässt sich nicht dauerhaft merken. Bitte einen anderen wählen.");
    let pfad = "";
    if (p.backupordner) {
      try { pfad = (await p.backupordner({ token: r.token })).pfad; }
      catch (e) { const c = (e as { code?: string; message?: string }).code || (e as Error).message; throw new Error(c === "DO_TRESOR_ORDNER" ? "Das ist der Pro-Tresor – das Backup gehört auf einen anderen Datenträger (USB-Stick, SSD, zweite Karte)." : c === "DO_SCHREIBEN_FEHLT" ? "Auf diesem Speicher darf die App nichts anlegen. Bitte einen anderen wählen." : `Backup-Ordner nicht angelegt: ${c}`); }
    }
    return { art: "nativ", id, name: r.name || "Speicher", pfad, ...(r.datentraeger ? { datentraeger: r.datentraeger } : {}) };
  }
  const w = window as Window & { showDirectoryPicker?: (o: { mode: string; id: string }) => Promise<DirHandle> };
  try {
    const h = await w.showDirectoryPicker!({ mode: "readwrite", id: "do-backup" });
    const ordner = h.name === BACKUP_ORDNER ? h : await h.getDirectoryHandle(BACKUP_ORDNER, { create: true });
    ortHandle = ordner; await wertMerken(ORT_HANDLE, ordner);
    return { art: "browser", name: h.name, pfad: h.name === BACKUP_ORDNER ? "" : BACKUP_ORDNER };
  }
  catch (e) { if ((e as Error).name === "AbortError") return null; throw e; }
}
/** Anzeige des Backup-Orts: „USB/Datei-Organizer-Backup“. */
export const ortAnzeige = (o: Ort) => (o.pfad ? `${o.name}/${o.pfad}` : o.name);
/** Backup und Arbeitsplatz auf demselben Datenträger? (nur in der App bekannt) */
export const gleicherDatentraeger = (o: Ort | undefined) => { const a = arbeitGemerkt(); return !!(o && o.art === "nativ" && o.datentraeger && a?.datentraeger && o.datentraeger === a.datentraeger); };

/** Auto-Backup im Hintergrund: höchstens einmal am Tag, nur bei Änderung (jetztFaellig der Familienakte). */
export function useAutoBackup(z: AppZustand, geladen: boolean) {
  const stand = useRef(z); stand.current = z;
  useEffect(() => {
    if (!geladen || !sicherungDa()) return;
    let laeuft = false;
    const pruefen = () => {
      const m = merkerLesen(), zz = stand.current;
      if (laeuft || !m.ort || !m.zugang || document.visibilityState === "hidden") return;
      const abdruck = fingerabdruck({ updatedAt: geaendertLesen() || "", documentCount: zz.dateien.length, recordCount: zz.verlauf.length });
      if (!jetztFaellig({ letzte: m.autoLetzte ?? null, letzteGelungen: m.autoGelungen ?? null, fingerabdruck: abdruck, hatDaten: !!geaendertLesen() && (zz.dateien.length > 0 || zz.regeln.length > 0), jetzt: Date.now() })) return;
      laeuft = true; void autoSichern(standAus(zz)).finally(() => { laeuft = false; });
    };
    const t0 = window.setTimeout(pruefen, 20000), t = window.setInterval(pruefen, 10 * 60 * 1000);
    window.addEventListener(SICHERUNG_NEU, pruefen);
    return () => { window.clearTimeout(t0); window.clearInterval(t); window.removeEventListener(SICHERUNG_NEU, pruefen); };
  }, [geladen]);
}

// ---------- Leiste „Erste Schritte“ ----------
function useMerker() {
  const [, neu] = useState(0);
  useEffect(() => { const h = () => neu((x) => x + 1); window.addEventListener(SICHERUNG_NEU, h); window.addEventListener("focus", h); const t = window.setInterval(h, 30000);
    return () => { window.removeEventListener(SICHERUNG_NEU, h); window.removeEventListener("focus", h); window.clearInterval(t); }; }, []);
  return merkerLesen();
}
export const springen = (gehe: (s: SeitenId) => void, seite: SeitenId, ziel: string) => { gehe(seite); window.setTimeout(() => { const el = document.querySelector(ziel); einstOeffnenUm(el); window.requestAnimationFrame(() => el?.scrollIntoView({ block: "start", behavior: "smooth" })); }, 120); };

export function EinrichtenLeiste({ z, gehe }: { z: AppZustand; gehe: (s: SeitenId) => void }) {
  const m = useMerker();
  const [leiste, setLeiste] = useState<Leiste>(() => lesen<Leiste>(LEISTE));
  const [tresor, setTresor] = useState<boolean | null>(() => (tresorPlugin() ? false : null));
  const [bereit, setBereit] = useState(false);
  useEffect(() => { if (!tresorPlugin()) return; let lebt = true;
    const holen = () => void tresorStand().then((s) => { if (lebt) setTresor(!!s && s.status !== "getrennt" && s.status !== "nicht_erreichbar"); });
    holen(); const t = window.setInterval(holen, 15000); return () => { lebt = false; window.clearInterval(t); }; }, []);
  const liste = organizerSchritte({ arbeit: arbeitMoeglich() ? !!z.arbeit && !z.arbeitFehlt : null, backupNoetig: backupJetztNoetig(m), autoMoeglich: autoMoeglich(), auto: !!(m.ort && m.zugang),
    tresor, sprache: srHier(), weg: leiste.weg || {} });
  const { pillen, alleBereit } = organizerZeigen(liste, !!leiste.fertig, heuteNicht());
  useEffect(() => { if (leiste.fertig || !alleBereit) return; const n = { ...leiste, fertig: true }; schreiben(LEISTE, n); setLeiste(n); setBereit(true); const t = window.setTimeout(() => setBereit(false), 1800); return () => window.clearTimeout(t); }, [alleBereit, leiste]);
  const druck = useRef<number | null>(null), lang = useRef(false);
  if (bereit) return <div className="einr-bereit" role="status" data-einrichten-bereit>✓ Alles bereit</div>;
  if (!pillen.length) return null;
  const ziele: Record<OrgSchrittId, () => void> = {
    arbeit: () => springen(gehe, "einstellungen", "[data-einst-arbeit]"), backup: () => springen(gehe, "einstellungen", "[data-einst-backup]"),
    auto: () => springen(gehe, "einstellungen", "[data-auto-backup]"), tresor: () => springen(gehe, "akte", "[data-tresor-verbindung]"),
    sprache: () => springen(gehe, "einstellungen", "[data-sr-karte-einst]"),
  };
  const langDruck = (id: OrgSchrittId) => { const s = liste.find((x) => x.id === id); if (!s || s.pflicht || s.stand === "gruen") return; const n = { ...leiste, weg: { ...(leiste.weg || {}) } }; if (n.weg![id]) delete n.weg![id]; else n.weg![id] = true; schreiben(LEISTE, n); setLeiste(n); };
  const backupRot = pillen.some((p) => p.id === "backup" && p.stand === "rot");
  return <div className="einr" role="group" aria-label="Erste Schritte" data-einrichten>
    <span className="einr-titel">Erste Schritte</span>
    {pillen.map((s) => <button type="button" key={s.id} className="einr-k" data-stand={s.stand} data-einrichten-pille={s.id}
      title={s.stand === "rot" ? (s.pflicht ? "Fehlt noch – antippen" : "Fehlt noch – antippen; lange drücken = nicht nötig") : s.stand === "grau" ? "Nicht nötig – lange drücken holt es zurück" : "Eingerichtet"}
      onPointerDown={() => { lang.current = false; if (druck.current) window.clearTimeout(druck.current); druck.current = window.setTimeout(() => { lang.current = true; langDruck(s.id); }, 550); }}
      onPointerUp={() => { if (druck.current) window.clearTimeout(druck.current); }} onPointerLeave={() => { if (druck.current) window.clearTimeout(druck.current); }}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => { if (lang.current) { lang.current = false; return; } ziele[s.id](); }}>{s.stand === "gruen" ? "✓ " : ""}{s.wort}</button>)}
    {backupRot && <button type="button" className="text-link einr-nein" data-backup-heute-nicht onClick={heuteNichtSetzen}>heute nicht</button>}
  </div>;
}

/** Zurück am Anfang (Android): nach dem Backup fragen, wenn eins nötig ist und kein Auto-Backup läuft (beimSchliessenFragen der Familienakte). */
export function SchliessenFrage({ z, gehe }: { z: AppZustand; gehe: (s: SeitenId) => void }) {
  const [offen, setOffen] = useState(false), [laeuft, setLaeuft] = useState(false);
  useEffect(() => {
    if (!sicherungDa()) return;
    const w = window as Window & { __doAmAnfang?: () => boolean };
    w.__doAmAnfang = () => { const m = merkerLesen(); if (!beimSchliessenFragen({ backupNoetig: backupJetztNoetig(m), auto: !!(m.ort && m.zugang), heuteNicht: heuteNicht() })) return false; setOffen(true); return true; };
    return () => { delete w.__doAmAnfang; };
  }, []);
  if (!offen) return null;
  const jetzt = async () => { if (!merkerLesen().zugang) { setOffen(false); springen(gehe, "einstellungen", "[data-einst-backup]"); return; }
    setLaeuft(true); try { z.setMeldung({ text: await backupJetzt(standAus(z)) }); setOffen(false); } catch (e) { z.setMeldung({ text: (e as Error).message, art: "fehler" }); } finally { setLaeuft(false); } };
  return <div className="frage-hinter" role="dialog" aria-modal="true" aria-label="Backup vor dem Schließen" data-schliessen-frage>
    <div className="frage-kasten card">
      <h3>Vor dem Schließen ein Backup?</h3>
      <p>Seit dem letzten Backup hat sich etwas geändert. Mit einem Backup kannst du morgen – auch auf einem anderen Gerät – genau hier weitermachen.</p>
      <div className="button-row">
        <button type="button" className="button primary" disabled={laeuft} data-schliessen-backup onClick={() => void jetzt()}><DatabaseBackup size={18}/>Backup jetzt</button>
        <button type="button" className="button" data-schliessen-nein onClick={() => { heuteNichtSetzen(); setOffen(false); }}>Nein, heute nicht</button>
      </div>
    </div>
  </div>;
}

// ---------- Karte „Backup“ (Seite „Einstellungen“) ----------
export function BackupKarte({ z }: { z: AppZustand }) {
  const m = useMerker();
  const [laeuft, setLaeuft] = useState(false);
  const [pw, setPw] = useState(""), [pw2, setPw2] = useState("");
  const [notfall, setNotfall] = useState<{ text: string; erstellt: string } | null>(null);
  const [datei, setDatei] = useState<{ name: string; text: string } | null>(null);
  const [zugangPw, setZugangPw] = useState(""), [mitNotfall, setMitNotfall] = useState(false);
  const wahl = useRef<HTMLInputElement>(null);
  const melde = (text: string, art?: "fehler" | "halt") => z.setMeldung({ text, art });
  const los = async (f: () => Promise<void>) => { setLaeuft(true); try { await f(); } catch (e) { melde((e as Error).message === "PASSWORT_FALSCH" ? (mitNotfall ? "Der Notfallschlüssel passt nicht zu diesem Backup." : "Das Passwort passt nicht zu diesem Backup.") : (e as Error).message, "fehler"); } finally { setLaeuft(false); } };
  const noetig = backupJetztNoetig(m);

  const einrichten = () => los(async () => {
    const f = passwortPruefen(pw); if (f) throw new Error(f);
    if (pw !== pw2) throw new Error("Die beiden Passwörter sind nicht gleich.");
    const jetzt = new Date().toISOString();
    const zg = await zugangAnlegen(pw, FASSUNG, jetzt);
    merkerAendern((x) => ({ ...x, zugang: { kopf: zg.kopf, schluessel: zg.schluessel }, eingerichtet: jetzt, kennung: x.kennung || crypto.randomUUID() }));
    setPw(""); setPw2(""); setNotfall({ text: zg.notfall, erstellt: jetzt });
  });
  const einspielen = (text: string, zugang: { passwort?: string; notfall?: string; schluessel?: string }) => los(async () => {
    const r = await sicherungOeffnen(text, zugang);
    const s = r.stand, wann = new Date(r.datei.erstellt).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
    if (!confirm(`Backup vom ${wann} einspielen?\n\n${s.dateien.length} Dateien, ${s.verlauf.length} Einträge im Verlauf${s.ordnerName ? ` (Ordner „${s.ordnerName}“)` : ""}.\nEs kommt nur dazu, was hier fehlt – nichts wird überschrieben, nichts doppelt. Die Originaldateien sind nicht im Backup – sie bleiben in deinem Ordner.`)) { setDatei(null); return; }
    const zahl = z.einspielen(s);
    // Neues Gerät: Passwort und Notfallschlüssel des Backups übernehmen, damit weitere Backups dieselben sind.
    if (!merkerLesen().zugang) merkerAendern((x) => ({ ...x, zugang: { kopf: r.datei.kopf, schluessel: r.schluessel }, eingerichtet: new Date().toISOString(), kennung: x.kennung || crypto.randomUUID() }));
    merkerAendern((x) => ({ ...x, letzte: r.datei.erstellt > (x.letzte || "") ? r.datei.erstellt : x.letzte }));
    setDatei(null); setZugangPw("");
    melde(`Backup eingespielt: ${zahl.neuDateien} Dateien und ${zahl.neuVerlauf} Einträge im Verlauf dazu${zahl.schonDa ? `, ${zahl.schonDa} schon da (nicht doppelt)` : ""}. Weiter geht es, wo du aufgehört hast.`);
  });
  const dateiGewaehlt = async (f: File | undefined) => {
    if (!f) return;
    const text = await f.text();
    const eigen = merkerLesen().zugang?.schluessel;
    if (eigen) { try { await sicherungOeffnen(text, { schluessel: eigen }); await einspielen(text, { schluessel: eigen }); return; } catch { /* anderes Passwort: fragen */ } }
    setDatei({ name: f.name, text }); setMitNotfall(false); setZugangPw("");
  };

  return <><section className="card einstellungen backup-karte" data-backup>
    <div className="card-heading"><h3>Backup</h3><Info titel="Backup" punkte={[
      "Das Backup hält deinen Stand fest: Liste, Sortierung, Verlauf, Gelerntes, eigene Kategorien und Lehrfälle. So kannst du morgen – auch auf einem anderen Gerät – weitermachen.",
      "Die Originaldateien sind nicht im Backup. Sie bleiben in deinem Ordner; nach dem Einspielen den Ordner wieder wählen, wenn du sie öffnen willst.",
      `Verschlüsselt wie in der Familienakte (AES-256). Passwort mindestens ${PASSWORT_MINDESTLAENGE} Zeichen. Der Notfallschlüssel öffnet das Backup auch ohne Passwort – bitte ausdrucken und zu den Papieren legen.`,
      `Rot wird „Backup“, wenn seit ${BACKUP_TAGE} Tagen keins gemacht wurde und sich seitdem etwas geändert hat.`,
      "„Backup einspielen“ ergänzt nur: was hier ist, bleibt; aus dem Backup kommt dazu, was fehlt. Gleicher Inhalt kommt nie doppelt – auch nicht, wenn du dasselbe Backup zweimal einspielst.",
      "Von Gerät zu Gerät: Backup auf den USB-Stick oder die SSD, am anderen Gerät „Backup einspielen“ mit demselben Passwort.",
    ]}/></div>
    <p data-backup-stand>Letztes Backup: <b>{zeitText(m.letzte)}</b>{noetig ? <span className="badge warn" data-backup-noetig> Backup fällig</span> : null}</p>

    {notfall && <div className="notfall" data-notfallblatt>
      <p><b>Dein Notfallschlüssel</b> – öffnet jedes Backup auch ohne Passwort. Jetzt ausdrucken oder abschreiben; er wird nicht noch einmal gezeigt.</p>
      <p className="notfall-schluessel" data-notfall>{notfall.text}</p>
      <div className="button-row">
        <button type="button" className="button symbol-handy" aria-label="Notfallblatt speichern" title="Notfallblatt speichern" data-notfall-speichern onClick={() => void speichernUnter("Datei-Organizer_Notfallblatt.txt", notfallblattText({ notfall: notfall.text, erstellt: notfall.erstellt, appVersion: FASSUNG }), "text/plain")}><Download size={18}/><span className="knopf-wort">Notfallblatt speichern</span></button>
        <button type="button" className="button primary" data-notfall-ok onClick={() => setNotfall(null)}><Check size={18}/>Aufgeschrieben</button>
      </div>
    </div>}

    {!m.zugang && !notfall && <form className="backup-pw" data-backup-einrichten onSubmit={(e) => { e.preventDefault(); void einrichten(); }}>
      <label>Backup-Passwort<input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} data-backup-pw/></label>
      <label>Noch einmal<input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} data-backup-pw2/></label>
      <div className="button-row"><button type="submit" className="button primary" disabled={laeuft} data-backup-pw-ok><KeyRound size={18}/><KurzWort lang={"Backup-Passwort einrichten"} kurz={"Einrichten"}/></button></div>
    </form>}

    <div className="button-row">
      {m.zugang && <button type="button" className={`button ${noetig ? "primary" : ""}`} disabled={laeuft} data-backup-jetzt onClick={() => los(async () => { melde(await backupJetzt(standAus(z))); })}><DatabaseBackup size={18}/>Backup jetzt</button>}
      <button type="button" className="button" disabled={laeuft} data-backup-einspielen onClick={() => wahl.current?.click()}><Upload size={18}/><KurzWort lang={"Backup einspielen"} kurz={"Einspielen"}/></button>
      <input ref={wahl} type="file" accept=".json,application/json" hidden data-backup-datei onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; void dateiGewaehlt(f); }}/>
    </div>

    {datei && <form className="backup-pw" data-einspielen-zugang onSubmit={(e) => { e.preventDefault(); void einspielen(datei.text, mitNotfall ? { notfall: zugangPw } : { passwort: zugangPw }); }}>
      <p>„{datei.name}“ öffnen:</p>
      <label>{mitNotfall ? "Notfallschlüssel (vom Notfallblatt)" : "Backup-Passwort"}<input type={mitNotfall ? "text" : "password"} autoComplete="off" value={zugangPw} onChange={(e) => setZugangPw(e.target.value)} data-einspielen-passwort/></label>
      <div className="button-row">
        <button type="submit" className="button primary" disabled={laeuft || !zugangPw} data-einspielen-oeffnen>Öffnen und einspielen</button>
        <button type="button" className="text-link" data-einspielen-notfall onClick={() => { setMitNotfall(!mitNotfall); setZugangPw(""); }}>{mitNotfall ? "Doch mit Passwort" : "Passwort vergessen? Notfallschlüssel"}</button>
        <button type="button" className="text-link" onClick={() => setDatei(null)}><X size={15}/>Abbrechen</button>
      </div>
    </form>}

    </section>
    <section className="card einstellungen backup-karte auto-backup" data-auto-backup>
      <div className="card-heading"><h4>Auto-Backup – wohin sicherst du?</h4><Info titel="Auto-Backup" punkte={[
        `Du wählst nur den Speicher (USB-Stick, SSD, zweite Karte). Der Ordner „${BACKUP_ORDNER}“ entsteht darin von selbst – dort und nur dort liegen die Backups des Organizers.`,
        "Ein Gerät, ein Arbeitsplatz – jede Kopie auf einem anderen Datenträger. Ein Backup auf derselben Karte wie der Arbeitsplatz hilft nicht, wenn die Karte kaputtgeht.",
        "Höchstens einmal am Tag und nur nach einer Änderung, wenn der Speicher steckt. Dort bleiben die drei neuesten; nur eigene ältere Backups werden aufgeräumt.",
        "In der App (Android, Windows) und am PC in Chrome oder Edge. Andere Browser lassen keinen Ordner beschreiben – dort speichert „Backup jetzt“ eine Datei.",
      ]}/></div>
      {!autoMoeglich() ? <p data-auto-nicht>In diesem Browser nur „Backup jetzt“.</p> : <>
        <p data-auto-satz>{m.ort ? <>Ort: <b data-auto-ort-name>{ortAnzeige(m.ort)}</b>. </> : null}{zustandSatz({ eingerichtet: !!m.ort, name: m.ort?.name, letzte: m.autoLetzte ?? null, letzteGelungen: m.autoGelungen ?? null, jetzt: Date.now() })}</p>
        {gleicherDatentraeger(m.ort) && <p className="leise" data-auto-gleicher-traeger>Dieser Speicher ist derselbe wie dein Arbeitsplatz – besser einen anderen Datenträger wählen.</p>}
        {!m.zugang && <p className="leise">Erst das Backup-Passwort einrichten.</p>}
        <div className="button-row">
          <button type="button" className={`button ${m.ort ? "" : "primary"}`} disabled={laeuft || !m.zugang} data-auto-ort onClick={() => los(async () => {
            const o = await ortWaehlen(); if (!o) return;
            merkerAendern((x) => ({ ...x, ort: o, autoLetzte: null, autoGelungen: null, kennung: x.kennung || crypto.randomUUID() }));
            const r = await autoSichern(standAus(z), true);
            const warn = gleicherDatentraeger(o) ? " Achtung: derselbe Datenträger wie dein Arbeitsplatz – besser einen anderen wählen." : "";
            melde(r?.ok ? `Auto-Backup eingerichtet: „${ortAnzeige(o)}“. Ab jetzt höchstens einmal am Tag nach einer Änderung.${warn}` : `„${ortAnzeige(o)}“ gewählt, das erste Backup dort ging nicht: ${r?.grund}`, r?.ok && !warn ? undefined : r?.ok ? "halt" : "fehler");
          })}><FolderOpen size={18}/>{m.ort ? <KurzWort lang={"Anderen Speicher wählen"} kurz={"Ändern"}/> : <KurzWort lang={"Speicher wählen"} kurz={"Wählen"}/>}</button>
          {m.ort && m.zugang && <button type="button" className="button" disabled={laeuft} data-auto-jetzt onClick={() => los(async () => { const r = await autoSichern(standAus(z), true); melde(r?.ok ? `Gesichert in „${ortAnzeige(m.ort!)}“.` : `Nicht gelungen: ${r?.grund}`, r?.ok ? undefined : "fehler"); })}><DatabaseBackup size={18}/>Jetzt sichern</button>}
          {m.ort && <button type="button" className="text-link" data-auto-aus onClick={() => { merkerAendern((x) => ({ ...x, ort: undefined, autoLetzte: null, autoGelungen: null })); if (m.ort?.art === "browser") { ortHandle = null; void wertMerken(ORT_HANDLE, undefined); } }}>Nicht mehr</button>}
        </div>
      </>}
    </section></>;
}
