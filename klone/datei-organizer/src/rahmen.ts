/**
 * Betrieb im Rahmen einer anderen App (Klaus 17.11.2026: der Datei-Organizer läuft als Klon in der Privaten Akte).
 * Die Hülle setzt VOR dem Start der App `window.DO_RAHMEN` (ihre Brücke ist das erste Skript der Seite). Dann gilt:
 *  - kein eigener Service Worker (der Vorrat gehört der Hülle),
 *  - auf der Seite „Familienakte“ steht zuerst „An die <Name> übergeben“: der sortierte Stapel geht samt Index
 *    (organizer-index.json als Text) und den Originalen als Dateien direkt an die Hülle – ohne Ordnerwahl, ohne Download.
 * Ohne `DO_RAHMEN` (Web-App, Android, Windows) ändert sich nichts.
 */
import { lagSchonDa } from "./zustellung.ts";
export type RahmenPaket = { ordner: string; index: string;
  /** 2.28.125: gewähltes Ziel (id aus `DO_RAHMEN.ziele`); fehlt = wie bisher das eine Ziel der Hülle. */
  ziel?: string;
  /** 0.4.60, nur zwischen Organizer und `mehrfachZiel` (geht nicht an die Hülle): welches Ziel welche Datei schon hat. */
  schonBei?: Array<{ pfad: string; ziel: string }>;
  /** kennung = SHA-256 der Datei, sonst der Pfad; steht auch im Index je Eintrag */
  /** `text`: erkannter Text der Datei (0.4.44, FA 122), höchstens 20.000 Zeichen (TEXT_MAX) – freiwillig, ältere Hüllen übergehen ihn. */
  /** `original` (0.4.52): unverändertes Original einer mitgegebenen Fassung (Index-Feld `fassungVon` = seine SHA-256) – geht mit, auch wenn es selbst nicht bestätigt ist. */
  dateien: Array<{ kennung: string; pfad: string; datei: File; text?: string; original?: boolean }>;
  /** Kennungen der Dateien, die nicht mehr lesbar waren */
  fehlen: string[];
  /** Abschluss (E5): nur Fertiges (alle Felder sicher oder bestätigt, nicht gesperrt, nicht doppelt) */
  nurBestaetigt?: boolean };
export type RahmenZeile = { text: string; y: number; x: number; w: number; h: number; unsicher?: Array<{ s: number; l: number }> };
/** Antwort je Brief (R5): ok → verlässt den Organizer; Fehler → Grund an der Zeile. `fehler` ist die alte Form (übergangsweise gelesen). */
export type RahmenJe = { kennung: string; ok: true } | { kennung: string; ok: false; grund: string }
  /** Form der Familienakte (fa-organizer-angenommen.je): je Pfad ein Stand; „angenommen“ heißt unterwegs, „abgelegt“ oder „fehler“ kommt
   *  danach einzeln als Ereignis `do-rahmen-brief`. */
  | { pfad: string; name?: string; stand: BriefStand; text?: string;
    /** 0.4.62: „abgelegt“, aber als schon vorhanden erkannt und nicht neu angelegt – der Organizer behält ihn, bis du bestätigst. Ohne das Feld gilt der Satz „Lag schon …“. */ schonDa?: boolean };
export type BriefStand = "angenommen" | "abgelegt" | "unbestaetigt" | "fehlt" | "fehler";
/** Spätere Antwort je Brief (Brücke der Familienakte): Ereignis am Fenster des Organizers. */
export const RAHMEN_BRIEF = "do-rahmen-brief";
export type RahmenAntwort = { ok: boolean; text?: string; je?: RahmenJe[]; fehler?: Array<{ pfad: string; text: string }>;
  /** 0.4.60, von `mehrfachZiel`: die Antwort je Datei UND Ziel. */ jeZiel?: Array<{ pfad: string; ziel: string; stand: string; text?: string; schonDa?: boolean }> };
export type RahmenZiel = { name: string; art?: "eingang" | "akte" };
/** 2.28.125 (FA #423, HS5 08:15/08:40): ein wählbares Ziel der Hülle, z. B. { id: "familienakte" }, { id: "private-akte", ueber: "pro-tresor" }. */
export type RahmenZielEintrag = { id: string; name: string; art?: string; ueber?: string };
export type RahmenVorgang = { id: string; name: string; n: number; gesamt: number } | { id: string; ende: true };
export type LernWert = { abschnitt: "organizer"; schluessel: string; anzahl: number };
/** Vertrag mit der Hülle (abgestimmt mit dem Hauptstrang der Familienakte, 14.12.2026). Pflicht: name, uebergeben. */
export type Rahmen = { name: string; uebergeben: (p: RahmenPaket) => Promise<RahmenAntwort>;
  /** 0.4.60: gesetzt von `mehrfachZiel` – an diese Ziele geht die Übergabe. */ zielIds?: string[];
  // ---- optionale Haken (0.4.42); fehlen sie oder haben sie die falsche Art, verhält sich der Organizer wie eigenständig ----
  /** 1 Ziel (E4): wird gezeigt und einmal bestätigt (gemerkt je Name). Eine Zeichenkette wird als Name gelesen. */
  ziel?: RahmenZiel;
  /** 1b (2.28.125, FA #423): mehrere Ziele zur Wahl (Haken im Organizer); je gewähltem Ziel ein `uebergeben({ …, ziel: id })`. */
  ziele?: RahmenZielEintrag[];
  /** 1c (2.28.125): ist das Ziel gerade erreichbar? `grund` = fertiger Satz („Pro-Tresor ist gesperrt …“). */
  zielBereit?: (id: string) => Promise<{ ok: boolean; grund?: string }>;
  /** 1 Ziel ändern: öffnet die Wahl der Hülle. Ohne Haken gibt es im Organizer kein „ändern“. */
  zielAendern?: () => Promise<RahmenZiel | null>;
  /** 2 Fortschritt (R6): je Vorgang ein benannter Balken; gesamt 0 = unbestimmt; Ende mit `ende: true`. */
  fortschritt?: (v: RahmenVorgang) => void;
  /** 3 Texterkennung der Hülle (R9; Genau/Schnell wählt die Hülle). Dann entfällt die Karte „Texterkennung“ im Organizer. */
  ocr?: (c: HTMLCanvasElement) => Promise<RahmenZeile[]>;
  /** 2.28.130 (Tempo): dieselbe Seite einmal mit „Genau“ der Hülle – der automatische Lauf liest „Schnell“ und nur schlecht gelesene Seiten genau */
  ocrGenau?: (c: HTMLCanvasElement) => Promise<RahmenZeile[]>;
  /** 6 Lernbericht: ganzer Stand der Zählwerte, entprellt. Nur feste Schlüssel, keine Texte, Namen, Dateinamen. */
  lernen?: (werte: LernWert[]) => void;
  /** 7 Ordnerwahl der Hülle (Android): alle Dateien samt Unterordnern; null = abgebrochen. */
  ordnerWaehlen?: () => Promise<{ name: string; dateien: File[] } | null>;
  /** 8 Schriftstufe der Hülle als Faktor (1 = 100 %, 1.25 = 125 %; 0.75–2). Alle Maße sind in rem und wachsen mit. Änderungen später
   *  als Ereignis „do-rahmen-schrift“ (detail = Faktor) am Fenster des Organizers. */
  schrift?: number;
  /** 9 (2.28.120) Gerät wach halten, solange automatisch verarbeitet wird (Android-Hülle: Leiste „<App> verarbeitet n von m“). */
  wach?: () => Promise<{ start: (t: string) => Promise<void>; update: (t: string, n: number, m: number) => Promise<void>; stop: () => Promise<void> }>;
  /** 10 (2.28.120) Texterkennung Genau/Schnell der Hülle (nachts „Genau“, danach die Wahl von vorher). */
  lesart?: { lesen: () => "genau" | "schnell"; waehlen: (w: "genau" | "schnell") => void; hoeren: (f: () => void) => () => void; hilfe: string };
  /** 13 (2.28.124, Vorschlag an die FA-Bausitzung): „PDF mit Text“ der Hülle – true = „Vorhandenen Text nutzen“ (wenn er taugt), false = „Immer selbst
   *  lesen“. Dieselbe Wahl wie FA › Einstellungen (FA #419); der Organizer zeigt sie im Rahmen und ändert sie über `waehlen`. Änderungen der Akte
   *  kommen als Ereignis „do-rahmen-text-nutzen“ (detail true/false); `hoeren` freiwillig. */
  textNutzen?: { lesen: () => boolean; waehlen: (b: boolean) => void; hoeren?: (f: () => void) => () => void };
  /** 11 (2.28.120) gemerkter Ordner der Hülle (dauerhafte Freigabe): Fortsetzen ohne Neuwahl. */
  /** 9 (2.28.121, FA-Hauptstrang): nach „Freigeben“/Leeren gerufen – die Hülle gibt ihren Speicher mit frei. Ihr Knopf „Organizer leeren“
   *  schickt umgekehrt das Ereignis „do-rahmen-leeren“ an das Fenster des Organizers; der leert dann wie sein eigener Knopf. */
  speicherFrei?: () => unknown;
  /** 12 (0.4.45, Vorschlag an die FA): „Direkt mit Claude“ über den Schlüssel der Hülle – Vertrag wie `StapelKi.direkt` des Pakets. Der Organizer
   *  gibt nur bereits pseudonymisierten Auftragstext hinein und bekommt die Antwort als Text; `grund` = warum nicht (dann der Kopierweg). */
  /** 0.4.45 (HS4 17.12.): Haushalt aus dem Profil der Akte (Personen, Fahrzeuge, Nummern) – Person „du“ statt „unbekannt“. Freiwillig. */
  haushalt?: () => import("../lib/personen.ts").Haushalt | null | Promise<import("../lib/personen.ts").Haushalt | null>;
  /** 0.4.45 (FA #412): Handy-Besitzer und Abgleich in der Akte (Anschrift bleibt dort). Freiwillig, mit typeof prüfen. */
  /** 0.4.45 (HS4 17.12.): Wahl der Akte „Gesundheit zur KI verdeckt/frei“ (ab Werk verdeckt). Freiwillig. */
  gesundheitZurKi?: () => "verdeckt" | "frei";
  /** 0.4.45 (Prüf-Sitzung 17.12., Punkt 3b): Leck-Prüfung der Akte mit ihren Personen – vor JEDEM Kopieren/Senden. Antwort: ja/nein + Grund
   *  (boolean, { leck, grund } oder { ja, grund }; auch als Promise). Treffer = nicht senden, Grund zeigen. Freiwillig. */
  leckPruefen?: (text: string) => unknown;
  ich?: () => { name: string; teile: string[] } | null;
  ichImText?: (text: string) => { name: boolean; anschrift: boolean };
  /** 2.28.128: um welche Person der Akte geht es? Nur Kennung, Name, Trefferarten, sicher – null bei nichts oder Gleichstand */
  personImText?: (text: string) => import("../lib/ich.ts").PersonTreffer | null;
  /** 2.28.131: Stand der Personen der Akte (Kennwort/Hash, ändert sich mit Name, Anschrift, Nummern …); dazu Ereignis „do-rahmen-personen“ am Fenster. */
  personenStand?: () => string | Promise<string>;
  /** 0.4.55: die Hülle fragt vor dem Hinausgeben selbst nach Text in einer anderen Sprache (leckPruefen, kiDirekt) – dann fragt der Organizer nicht noch einmal. */
  fremdFragt?: boolean;
  kiDirekt?: () => Promise<{ fragen: (auftrag: string, signal?: AbortSignal) => Promise<string> } | { grund: string }>;
  stapelOrdner?: { gemerkt: () => { name: string } | null; waehlen: () => Promise<{ name: string; dateien: File[] } | null>; wieder: () => Promise<{ name: string; dateien: File[] } | null> };
};
const schriftOk = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x) && x >= 0.75 && x <= 2;
/** Schriftstufe der Hülle übernehmen (HS2/Klaus 14.12.2026: „im Rahmen gilt die Schriftstufe der Hülle“). Ohne Hülle: die des Browsers. */
export function schriftAnwenden() {
  if (typeof document === "undefined") return;
  const setze = (x: unknown) => { if (schriftOk(x)) document.documentElement.style.fontSize = `${Math.round(x * 1000) / 10}%`; };
  setze(rahmen()?.schrift);
  window.addEventListener("do-rahmen-schrift", (e) => setze((e as CustomEvent<unknown>).detail));
}

const zielLesen = (z: unknown): RahmenZiel | undefined => {
  if (typeof z === "string" && z.trim()) return { name: z.trim() };
  if (z && typeof z === "object" && typeof (z as RahmenZiel).name === "string" && (z as RahmenZiel).name.trim()) { const a = (z as RahmenZiel).art; return { name: (z as RahmenZiel).name.trim(), ...(a === "eingang" || a === "akte" ? { art: a } : {}) }; }
  return undefined;
};
export const RAHMEN_LEEREN = "do-rahmen-leeren";
/** Die Hülle gibt ihren Speicher mit frei (Haken 9), wenn sie das kann; Fehler der Hülle halten den Organizer nicht auf. */
export function rahmenSpeicherFrei() { try { void Promise.resolve(rahmen()?.speicherFrei?.()).catch(() => {}); } catch { /* Hülle ohne Haken */ } }
/** 2.28.125: `DO_RAHMEN.ziele` nur, wenn es eine Liste aus { id, name } ist (höchstens 6). */
function zieleLesen(v: unknown): RahmenZielEintrag[] | null {
  if (!Array.isArray(v)) return null;
  const l = v.slice(0, 6).flatMap((x) => (x && typeof x === "object" && typeof (x as { id?: unknown }).id === "string" && (x as { id: string }).id
    ? [{ id: (x as { id: string }).id, name: typeof (x as { name?: unknown }).name === "string" && (x as { name: string }).name ? (x as { name: string }).name : (x as { id: string }).id,
      ...(typeof (x as { art?: unknown }).art === "string" ? { art: (x as { art: string }).art } : {}), ...(typeof (x as { ueber?: unknown }).ueber === "string" ? { ueber: (x as { ueber: string }).ueber } : {}) }] : []));
  return l.length ? l : null;
}
/** 2.28.125 (FA #423): an mehrere Ziele der Hülle übergeben – nacheinander je Ziel ein `uebergeben({ …, ziel })`, die Antworten je Datei zusammengeführt
 *  (Fehler vor „unbestätigt/fehlt“ vor „angenommen“ vor „abgelegt“; ok nur, wenn alle ok). So verlässt eine Datei den Organizer erst, wenn alle Ziele sie haben. */
const indexOhne = (index: string, weg: Set<string>) => { try { const o = JSON.parse(index) as { dateien?: Array<{ pfad?: string }> }; if (Array.isArray(o.dateien)) o.dateien = o.dateien.filter((e) => !weg.has(e.pfad || "")); return JSON.stringify(o); } catch { return index; } };
export function mehrfachZiel(r: Rahmen, ids: string[]): Rahmen {
  const namen = new Map((r.ziele || []).map((z) => [z.id, z.name]));
  return { ...r, zielIds: ids, uebergeben: async (ganz) => {
    const { schonBei = [], ...p } = ganz, hat = new Set(schonBei.map((x) => `${x.ziel}\u0000${x.pfad}`));
    const antworten: Array<[string, RahmenAntwort]> = [], jeZiel: NonNullable<RahmenAntwort["jeZiel"]> = [];
    for (const id of ids) {
      // 0.4.60: was ein Ziel schon hat, geht nicht noch einmal dorthin – weder die Datei noch ihr Eintrag im Index
      const nur = p.dateien.filter((d) => !hat.has(`${id}\u0000${d.pfad}`)); if (!nur.length && p.dateien.length) continue;
      const teil = nur.length === p.dateien.length ? p : { ...p, dateien: nur, index: indexOhne(p.index, new Set(p.dateien.filter((d) => !nur.includes(d)).map((d) => d.pfad))) };
      antworten.push([id, await r.uebergeben({ ...teil, ziel: id }).catch((e) => ({ ok: false, text: String((e as Error)?.message || e) }))]);
      const a = antworten[antworten.length - 1][1], je = Array.isArray(a.je) ? a.je : null, f = new Map((a.fehler || []).map((x) => [x.pfad, x.text]));
      if (je) { for (const j of je) if (j && typeof j === "object" && "pfad" in j && typeof j.pfad === "string") jeZiel.push({ pfad: j.pfad, ziel: id, stand: "stand" in j ? String(j.stand) : (j as { ok?: boolean }).ok === false ? "fehler" : "abgelegt", text: (j as { text?: string }).text, ...(lagSchonDa(j as object) ? { schonDa: true } : {}) }); }
      else for (const d of nur) jeZiel.push({ pfad: d.pfad, ziel: id, stand: a.ok && !f.has(d.pfad) ? "abgelegt" : "fehler", text: f.get(d.pfad) || a.text });
    }
    if (antworten.length === 1) return { ...antworten[0][1], jeZiel };
    const rang = (s: string) => (s === "fehler" ? 0 : s === "unbestaetigt" || s === "fehlt" ? 1 : s === "angenommen" ? 2 : 3);
    const je = new Map<string, RahmenJe>();
    for (const [id, a] of antworten) for (const j of Array.isArray(a.je) ? a.je : []) {
      if (!j || typeof j !== "object" || !("pfad" in j) || typeof j.pfad !== "string") continue;
      const stand = "stand" in j ? String(j.stand) : ("ok" in j && (j as { ok?: boolean }).ok === false ? "fehler" : "abgelegt");
      const alt = je.get(j.pfad), altStand = alt && "stand" in alt ? String(alt.stand) : "abgelegt";
      if (!alt || rang(stand) < rang(altStand)) je.set(j.pfad, { ...(j as object), pfad: j.pfad, stand: stand as BriefStand, text: [namen.get(id) || id, (j as { text?: string }).text].filter(Boolean).join(": ") } as RahmenJe);
    }
    return { ok: antworten.every(([, a]) => a.ok), text: antworten.map(([id, a]) => (a.text ? `${namen.get(id) || id}: ${a.text}` : "")).filter(Boolean).join(" · ") || undefined, jeZiel,
      ...(je.size ? { je: [...je.values()] } : {}), fehler: antworten.flatMap(([, a]) => a.fehler || []) };
  } };
}
export function rahmen(): Rahmen | null {
  const r = typeof window !== "undefined" ? (window as Window & { DO_RAHMEN?: Record<string, unknown> }).DO_RAHMEN : undefined;
  if (!(r && typeof r.name === "string" && r.name && typeof r.uebergeben === "function")) return null;
  const f = (k: string) => (typeof r[k] === "function" ? { [k]: (r[k] as (...a: unknown[]) => unknown).bind(r) } : {});
  const ziel = zielLesen(r.ziel);
  const objekt = (k: string, fn: string[]) => { const o = r[k] as Record<string, unknown> | undefined; return o && typeof o === "object" && fn.every((x) => typeof o[x] === "function") ? { [k]: o } : {}; };
  // Haken nur, wenn sie die richtige Art haben – sonst so, als gäbe es sie nicht.
  return { name: r.name, ...(r.fremdFragt === true ? { fremdFragt: true } : {}), ...f("uebergeben"), ...(ziel ? { ziel } : {}), ...f("zielAendern"), ...f("zielBereit"), ...(zieleLesen(r.ziele) ? { ziele: zieleLesen(r.ziele)! } : {}), ...f("fortschritt"), ...f("ocr"), ...f("ocrGenau"), ...f("lernen"), ...f("ordnerWaehlen"), ...f("wach"), ...f("speicherFrei"), ...f("kiDirekt"), ...f("haushalt"), ...f("ich"), ...f("ichImText"), ...f("personImText"), ...f("personenStand"), ...f("gesundheitZurKi"), ...f("leckPruefen"), ...objekt("lesart", ["lesen", "waehlen"]), ...objekt("textNutzen", ["lesen", "waehlen"]), ...objekt("stapelOrdner", ["gemerkt", "wieder"]), ...(schriftOk(r.schrift) ? { schrift: r.schrift } : {}) } as Rahmen;
}
/** Fortschritt an die Hülle (R6), wenn sie ihn haben will. text/wert/max wie im Ladebalken; null = Ende. */
export function rahmenVorgang(id: string, v: { text: string; wert?: number; max?: number } | null) {
  const h = rahmen()?.fortschritt; if (!h) return;
  try { h(v ? { id, name: v.text, n: v.wert || 0, gesamt: v.max || 0 } : { id, ende: true }); } catch { /* die Hülle soll den Organizer nicht anhalten */ }
}
/** Antwort der Hülle je Datei: Pfad → Grund (nur Fehler). Liest `je` (Kennung/ok oder Pfad/Stand der Familienakte) und die alte `fehler`. */
export function antwortFehler(a: RahmenAntwort, pfadVon: (kennung: string) => string | undefined): Record<string, string> {
  const fz: Record<string, string> = {};
  for (const j of Array.isArray(a.je) ? a.je : []) {
    if (!j || typeof j !== "object") continue;
    if ("stand" in j) { if (typeof j.pfad === "string" && j.stand !== "angenommen" && j.stand !== "abgelegt") fz[j.pfad] = String(j.text || "nicht angenommen"); continue; }
    if (typeof j.kennung === "string" && j.ok === false) { const p = pfadVon(j.kennung); if (p) fz[p] = String((j as { grund?: unknown }).grund || "nicht angenommen"); }
  }
  for (const x of Array.isArray(a.fehler) ? a.fehler : []) if (x && typeof x.pfad === "string") fz[x.pfad] = String(x.text || "nicht angenommen");
  return fz;
}
/** Pfade, die die Hülle angenommen hat, aber erst später ablegt (Stand „angenommen“) – sie bleiben bis „abgelegt“ im Organizer. */
export function antwortUnterwegs(a: RahmenAntwort): string[] {
  return (Array.isArray(a.je) ? a.je : []).flatMap((j) => (j && typeof j === "object" && "stand" in j && j.stand === "angenommen" && typeof j.pfad === "string" ? [j.pfad] : []));
}

/**
 * Übergabe aus der eigenständigen Web-App (0.4.19, Klaus 18.11.2026: „oben fehlt der Knopf an die Familienakte übergeben“).
 * Die Private Akte liegt unter derselben Adresse (github.io) wie der Organizer. Der Knopf öffnet sie im selben Browser
 * (`/Private-Akte/?empfang=organizer`); sie meldet sich, sobald ihr Tresor offen ist („pa-empfang-bereit“), und bekommt dann
 * dasselbe Paket wie im Rahmen („pa-organizer-uebergabe“) – Nachrichten nur zwischen Fenstern derselben Adresse.
 */
export const AKTE_ADRESSE = "/Private-Akte/?empfang=organizer";
export const AKTE_WARTEN_MS = () => (globalThis as { __doAkteWarteMs?: number }).__doAkteWarteMs || 120000;
export function aktePartner(w: Window | null, o: { signal?: AbortSignal; /** die Akte hat das Paket und meldet sich, wenn sie fertig ist */ wartet?: () => void } = {}): Rahmen {
  return {
    name: "Private Akte",
    uebergeben: (p) => new Promise((fertig) => {
      if (!w) { fertig({ ok: false, text: "Die Private Akte ließ sich nicht öffnen (Pop-ups erlaubt?)." }); return; }
      const id = Math.random().toString(36).slice(2); let gesendet = false;
      const ende = (e: RahmenAntwort) => { removeEventListener("message", hoer); clearTimeout(uhr); clearInterval(zu); o.signal?.removeEventListener("abort", ab); fertig(e); };
      const ab = () => ende({ ok: false, text: "Übergabe abgebrochen – die Dateien bleiben im Organizer." });
      if (o.signal?.aborted) { fertig({ ok: false, text: "Übergabe abgebrochen – die Dateien bleiben im Organizer." }); return; }
      o.signal?.addEventListener("abort", ab);
      const hoer = (ev: MessageEvent) => {
        if (ev.origin !== location.origin || ev.source !== w) return;
        const d = (ev.data || {}) as { typ?: string; id?: string; ok?: boolean; text?: string; je?: unknown };
        if (d.typ === "pa-empfang-bereit" && !gesendet) { gesendet = true; w.postMessage({ typ: "pa-organizer-uebergabe", id, ordner: p.ordner, index: p.index, dateien: p.dateien, fehlen: p.fehlen }, location.origin); }
        // 0.4.61 (Fund PA 24.12.): sie prüft und legt ab – das dauert so lange wie du brauchst; ab jetzt keine Frist, nur noch „Abbrechen“ oder ihr Fenster zu
        if (d.typ === "pa-organizer-wartet" && d.id === id) { clearTimeout(uhr); o.wartet?.(); }
        // Stand je Datei durchreichen; dieses Fenster meldet nichts nach, „angenommen“ heißt hier darum: sie hat es
        if (d.typ === "pa-organizer-angenommen" && d.id === id) ende({ ok: !!d.ok, text: d.text, ...(Array.isArray(d.je) && d.je.length ? { je: (d.je as Array<{ stand?: string }>).map((x) => (x?.stand === "angenommen" ? { ...x, stand: "abgelegt" } : x)) as RahmenJe[] } : {}) });
      };
      const uhr = setTimeout(() => ende({ ok: false, text: "Die Private Akte hat nicht geantwortet – nochmal versuchen. Die Dateien bleiben im Organizer." }), AKTE_WARTEN_MS());
      const zu = setInterval(() => { if (w.closed) ende({ ok: false, text: "Das Fenster der Privaten Akte ist zu – die Dateien bleiben im Organizer." }); }, 1000);
      addEventListener("message", hoer);
    }),
  };
}

/** Leck-Prüfung der Hülle auswerten (Prüf-Sitzung 17.12., Punkt 3b): null = nichts gefunden (oder keine Hülle), sonst der Grund.
 *  Scheitert die Prüfung selbst, geht nichts hinaus (lieber nicht senden als ungeprüft). */
export async function rahmenLeck(text: string): Promise<string | null> { return (await rahmenLeckGenau(text))?.grund ?? null; }
/** Wie rahmenLeck, dazu die Kennungen der betroffenen Dateien (FA: `{ leck, grund, kennung?, kennungen? }`, „=== D07 ===“). Ohne Kennungen = ganzer Text. */
export async function rahmenLeckGenau(text: string): Promise<{ grund: string; kennungen: string[] } | null> {
  const f = rahmen()?.leckPruefen; if (!f) return null;
  const allg = "Die Akte hat darin noch eine echte Angabe gefunden.";
  try {
    const r = await Promise.resolve(f(text));
    if (r === true) return { grund: allg, kennungen: [] };
    if (r && typeof r === "object") {
      const o = r as { leck?: unknown; ja?: unknown; grund?: unknown; kennung?: unknown; kennungen?: unknown };
      if (o.leck === true || o.ja === true) {
        const k = [...(Array.isArray(o.kennungen) ? o.kennungen : []), o.kennung].filter((x): x is string => typeof x === "string" && /^[A-Z]\d{1,4}$/.test(x.trim())).map((x) => x.trim());
        return { grund: typeof o.grund === "string" && o.grund.trim() ? o.grund.trim().slice(0, 200) : allg, kennungen: [...new Set(k)] };
      }
    }
    return null;
  } catch (e) { return { grund: `Die Leck-Prüfung der Akte ging nicht (${(e as Error)?.message || e}) – nichts gesendet.`, kennungen: [] }; }
}
