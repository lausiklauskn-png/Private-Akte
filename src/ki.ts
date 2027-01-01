// Co-Pilot „Mit KI arbeiten“ der Privaten Akte (0.9.21, Klaus 01.12.2026): Anschluss des eigenen KI-Kerns (src/kikern/) an die Akte.
// Gebaut zu ki.js (npm run bau), geladen erst beim ersten Öffnen des Fensters (copilot.js). Hier steht:
//   - Tor: die Maske der Familienakte (Klon, unverändert) – verdeckt Angaben zu Personen; Bereiche, Akten, Firmen und Behörden bleiben.
//   - Prüfliste und Prüfkern aus dem Klon von Workflow PDF: was nach einer Anweisung an eine KI aussieht, eine Warnung trägt oder
//     ungeprüft ist, geht nicht hinaus.
//   - Ausführer: die acht lesenden Werkzeuge (Akte, Eingang, Kalender, Portemonnaie, Mail über Private Brain in der Android-App).
//   - Vorschläge: werden nur geprüft und als Karte vorbereitet. Geändert wird an genau einer Stelle: `bestaetigen()`, gerufen vom
//     Tipp auf „Bestätigen“ im Fenster. Gesendet wird nie. Gelöscht wird nur eine ausdrücklich genannte Mail nach Bestätigen.
//   - Bote: der einzige Netzweg (SDK von Anthropic, aus dem Klon der Familienakte). Der Schlüssel steht in keiner Meldung.
// Gelesen und geschrieben wird über window.PrivateAkteTresor (tresor.js) – hier steht keine eigene Speicherlogik für die Akte.
import { fremdeEntschaerfen, ganzeAngaben, glaetten, mitDoppelnamen, profilGlaetten, torSichern, PLATZHALTER_IM_TEXT } from "./maske-schutz.ts";
import { endeSichern, sicherKuerzen } from "../klone/familienakte/stapel-werkzeug/kern/kuerzen.ts";
import { auftragFahren, spur, VERBESSERUNG_WOERTER, type Bild, type Ausfuehrer, type Ergebnis, type Nachricht, type Schritt, type Sperre, type Stueck, type Tor, type Vorschlag, type VorschlagUrteil, type WerkzeugErgebnis } from "./kikern/lauf.ts";
import { ANBIETER, anbieterVon } from "./kikern/anbieter.ts";
import { GRENZEN_VORGABE, eurGenau, eurText, eurVon, grenzenLesen, kostenAusAntwort, tagVon, tagesStandLesen, tagesStandPlus, type Grenzen, type ModellId } from "./kikern/kosten.ts";
/** Antwortlänge je Anfrage des Organizers (ein Teil hat bis zu 50 Dateien; wie DIREKT_MAX_TOKENS der Familienakte). */
import { direktAntwortText, direktMaxTokens } from "../klone/familienakte/app/claude-direkt.ts";
import { auf, istPaket, schluesselEnde, zu } from "./kikern/schluessel.ts";
import { istAdressen, WERKZEUG_TAFEL, GRUPPEN_TITEL, MIT_GO, werkzeugAn, werkzeugeAn } from "./kikern/werkzeuge.ts";
import { anweisungPruefer, type Pruefliste } from "../klone/familienakte/lib/claude-tor.ts";
import { maskieren, stellenOhnePersonen, zurueckfuehren, type MaskeProfil } from "../klone/familienakte/lib/maske.ts";
import { firmenSchuetzen } from "../klone/datei-organizer/lib/ki-sortieren.ts"; // 0.9.74: aus der Quelle (nur ganze Wörter), der Klon der Familienakte trägt noch den alten Stand
import { rueckwegPruefen } from "../klone/familienakte/lib/pseudokern/rueckweg.ts";
import type { Pseudonymisierer } from "../klone/familienakte/lib/ki-auftrag.ts";
import { claudeBote } from "../klone/familienakte/app/claude-bote.ts";
import { fremdOffen, FREMD_NEIN } from "../klone/familienakte/lib/fremdsprache.ts";
import { fremdFrage } from "./fremd-frage.ts";
import { maskeFuerUebersetzung } from "./uebersetzen-maske.ts";
import { Kennungen, MailMerker, akteSuchen, dokumentTitel, gesundheitVerdecken, gesundheitVerdeckenSetzen, istGesundheit, mailAdresse, mailGesundheit, mailStueck, mailTreffer, pruefSperre, GESUNDHEIT_GRUND, type AkteDokument, type MailZeile } from "../klone/familienakte/lib/claude-akte.ts";
import { mailFehler, mailGeraet, mailTextHolen, mailZeilenHolen } from "../klone/familienakte/app/claude-mail.ts";
import { memoryData } from "../klone/familienakte/lib/family-memory.ts";
import { FAMILY_CATEGORIES } from "../klone/familienakte/lib/family-categories.ts";
import type { FamilyRecordUnion } from "../klone/familienakte/lib/family-data-model.ts";

// ── Was die Brücke tresor.js bereitstellt (nur das, was hier gebraucht wird) ─────────────────────────────────────────────────
type Dok = AkteDokument & { id: string; aussortiert?: unknown };
type Bezug = { akten: string[]; personen: string[]; absender: string[] };
type AktenStand = { personen: Array<{ id: string; name: string; rolle?: string }>; akten: Array<{ id: string; titel: string; person: string | null }>; bezug: Record<string, Bezug>; absender: string[] };
type Termin = { id: string; titel: string; tag: string; zeit: string; art: string; bis?: string };
type Posten = { id: string; titel: string; cent: number; am: string; wofuer: string };
type Konto = { id: string; bank: string; name: string };
type Umsatz = { id: string; konto?: string; titel: string; cent: number; am: string };
type TresorApi = {
  bereiche: string[];
  datei: (id: string) => Promise<File>;
  textLesen: (f: File) => Promise<{ text?: string }>;
  ablegen: (f: File, a: { bereich: string; datum: string | null; titel: string | null; notiz: string | null; text?: string | null }) => Promise<{ id: string }>;
  bereichSetzen: (id: string, bereich: string) => Promise<unknown>;
  herausnehmen: (id: string) => Promise<unknown>;
  kalender: { termine: () => Promise<{ termine: Termin[]; notizen: number }>; ziel: () => string };
  akten: { lesen: () => Promise<AktenStand>; zuordnenAendern: (id: string, w: { aktenDazu?: string[]; aktenWeg?: string[]; personenDazu?: string[]; personenWeg?: string[]; absender?: string | null; absenderWennLeer?: string | null }) => Promise<{ vorher: { akten: string[]; personen: string[]; absender: string | null } }>; akteAnlegen: (titel: string, person: string | null) => Promise<string> };
  geld: { posten: () => Promise<Posten[]>; euro: (cent: number) => string; eintragen: (e: { titel: string; cent: number; rein: boolean; wofuer: string; am: string }) => Promise<{ id: string }>; entfernen: (id: string) => Promise<void> };
  bank: { konten: () => Promise<Konto[]>; umsaetze: () => Promise<Umsatz[]> };
  rahmen: { leckPruefen: (text: string) => Promise<{ leck: boolean; grund: string; kennungen: string[] }> };
  ki: {
    roh: () => Promise<{ dokumente: Dok[]; records: FamilyRecordUnion[] }>;
    termin: (e: { art: "frist" | "aufgabe" | "erinnerung"; titel: string; datum: string; uhrzeit: string; docId: string | null }) => Promise<string>;
    terminWeg: (id: string) => Promise<void>; erledigt: (id: string, an: boolean) => Promise<void>;
    notiz: (text: string) => Promise<string>; notizWeg: (id: string) => Promise<void>; zurueckholen: (id: string) => Promise<unknown>;
  };
};
const T = () => (window as unknown as { PrivateAkteTresor: TresorApi }).PrivateAkteTresor;
const PRO = () => Boolean((window as unknown as { PA_PRO?: boolean }).PA_PRO);

// ── Kleiner Speicher auf dem Gerät (nur Zahlen, Namen, Wahlen; der Schlüssel nur verschlüsselt) ───────────────────────────────
const lesen = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
const schreiben = (k: string, w: unknown) => { try { localStorage.setItem(k, JSON.stringify(w)); return true; } catch { return false; } };
const EINST = "pa_ki_einst_v1", MODUS = "pa_ki_modus_v1", TAG = "pa_ki_tag_v1", FREI = "pa_ki_frei_v1", GERAET = "pa_ki_geraet_v1", SCHLUESSEL = "pa_ki_schluessel_v1";

export type Einstellungen = { anbieter: string; modell: string; grenzen: Grenzen; euOk: boolean; knopfAus: boolean; werkzeuge: Record<string, boolean> };
function einstLesen(): Einstellungen {
  const r = (lesen(EINST) || {}) as Partial<Einstellungen>, a = anbieterVon(String(r.anbieter || ""));
  return { anbieter: a.id, modell: a.modelle.some((m) => m.id === r.modell) ? String(r.modell) : a.vorgabe, grenzen: r.grenzen ? grenzenLesen(r.grenzen) : { ...GRENZEN_VORGABE }, euOk: r.euOk === true, knopfAus: r.knopfAus === true, werkzeuge: Object.fromEntries(Object.entries((r.werkzeuge && typeof r.werkzeuge === "object" ? r.werkzeuge : {}) as Record<string, unknown>).filter(([, v]) => typeof v === "boolean")) as Record<string, boolean> };
}
const einstSchreiben = (teil: Partial<Einstellungen>) => { const e = { ...einstLesen(), ...teil }; schreiben(EINST, { ...e, grenzen: grenzenLesen(e.grenzen) }); return einstLesen(); };
/** Die Wahl „durch die Maske“ / „offen“ bleibt, bis man sie umstellt (Klaus am Tablet 01.12.). Ohne gemerkte Wahl gilt die Maske. */
const modusLesen = (): "maske" | "offen" => (lesen(MODUS) === "offen" ? "offen" : "maske");
const VERB = "pa_ki_verbesserungen_v1";
type Verbesserung = { id: string; zeit: number; text: string; ort: string; fassung: string; bilder: number };
const verbesserungen = (): Verbesserung[] => { const l = lesen(VERB); return Array.isArray(l) ? (l as Verbesserung[]).filter((x) => x && typeof x.text === "string") : []; };
const fassung = () => String((window as unknown as { FASSUNG?: string }).FASSUNG || (document.getElementById("fassung")?.textContent || "").trim() || "");
function verbesserungMerken(v: { text: string; ort: string; bilder: number }) { const id = `VB${Date.now().toString(36).toUpperCase()}`; schreiben(VERB, [...verbesserungen(), { id, zeit: Date.now(), text: v.text, ort: v.ort, fassung: fassung(), bilder: v.bilder }].slice(-200)); return id; }
function verbesserungWeg(id: string) { schreiben(VERB, verbesserungen().filter((x) => x.id !== id)); }
const tagLesen = () => tagesStandLesen(lesen(TAG), tagVon(new Date()));
/** „darf Claude sehen“: Angaben, die die Maske dauerhaft stehen lässt (etwa der eigene Name zum Ausfüllen). Nur auf dem Gerät. */
const freiLesen = (): string[] => { const l = lesen(FREI); return Array.isArray(l) ? l.filter((x): x is string => typeof x === "string" && x.trim().length >= 2).slice(0, 200) : []; };
const gleich = (a: string, b: string) => a.replace(/\s+/g, " ").trim().toLocaleLowerCase("de") === b.replace(/\s+/g, " ").trim().toLocaleLowerCase("de");
function freiSetzen(wert: string, an: boolean) { const l = freiLesen().filter((x) => !gleich(x, wert)); if (an && wert.trim().length >= 2) l.push(wert.trim()); schreiben(FREI, l); return l; }

// Schlüssel: je Anbieter, AES-GCM mit einem Geheimnis dieses Geräts (wie Familienakte 2.28.91: bleibt über Neustart und Update,
// auch ohne offenen Tresor). In der Web-App (geteilte Adresse mit anderen Apps) wird er nie abgelegt: dort gilt er bis zum Schließen.
const sitzung: Record<string, string> = {};
function geheimnis(anlegen: boolean): string | null {
  const v = lesen(GERAET);
  if (typeof v === "string" && /^[0-9a-f]{64}$/.test(v)) return v;
  if (!anlegen || !globalThis.crypto?.getRandomValues) return null;
  const hex = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  return schreiben(GERAET, hex) ? hex : null;
}
const NICHT_OFFEN = "Der gespeicherte Schlüssel ließ sich nicht öffnen. Bitte neu eintragen.";
async function schluesselHolen(anbieter: string): Promise<{ wert: string | null; dauerhaft: boolean; fehler?: string }> {
  if (sitzung[anbieter]) return { wert: sitzung[anbieter], dauerhaft: PRO() };
  if (!PRO()) return { wert: null, dauerhaft: false };
  const alle = (lesen(SCHLUESSEL) || {}) as Record<string, unknown>, paket = alle[anbieter];
  if (!istPaket(paket)) return { wert: null, dauerhaft: true };
  const hex = geheimnis(false);
  if (!hex) return { wert: null, dauerhaft: true, fehler: NICHT_OFFEN };
  try { sitzung[anbieter] = await auf(hex, `schluessel-${anbieter}`, paket); return { wert: sitzung[anbieter], dauerhaft: true }; }
  catch { return { wert: null, dauerhaft: true, fehler: NICHT_OFFEN }; }
}
const schluessel = {
  /** Für die Anzeige: ob einer da ist und seine letzten vier Zeichen – nie der Schlüssel selbst. */
  async stand(anbieter = einstLesen().anbieter) { const s = await schluesselHolen(anbieter); return { da: Boolean(s.wert), ende: s.wert ? schluesselEnde(s.wert) : "", dauerhaft: s.dauerhaft, ...(s.fehler ? { fehler: s.fehler } : {}) }; },
  async speichern(roh: string, anbieter = einstLesen().anbieter): Promise<{ ok: true; dauerhaft: boolean } | { ok: false; grund: string }> {
    const f = anbieterVon(anbieter).schluesselForm(roh);
    if (!f.ok) return f;
    sitzung[anbieter] = f.wert;
    if (!PRO()) return { ok: true, dauerhaft: false };
    try {
      const hex = geheimnis(true); if (!hex) return { ok: true, dauerhaft: false };
      const alle = (lesen(SCHLUESSEL) || {}) as Record<string, unknown>;
      alle[anbieter] = await zu(hex, "geraet", `schluessel-${anbieter}`, f.wert);
      return { ok: true, dauerhaft: schreiben(SCHLUESSEL, alle) };
    } catch { return { ok: true, dauerhaft: false }; }
  },
  loeschen(anbieter = einstLesen().anbieter) { delete sitzung[anbieter]; const alle = (lesen(SCHLUESSEL) || {}) as Record<string, unknown>; delete alle[anbieter]; schreiben(SCHLUESSEL, alle); },
};

// ── Bausteine aus den Klonen, erst beim Gebrauch geladen ──────────────────────────────────────────────────────────────────────
const skripte = new Map<string, Promise<void>>();
const skript = (src: string) => { let p = skripte.get(src); if (!p) { p = new Promise<void>((ok, nein) => { const s = document.createElement("script"); s.src = src; s.onload = () => ok(); s.onerror = () => { skripte.delete(src); nein(new Error("nicht geladen")); }; document.head.appendChild(s); }); skripte.set(src, p); } return p; };
const WFPDF = () => new URL("klone/workflow-pdf/", document.baseURI).href;
async function modul25(): Promise<Pseudonymisierer | null> {
  const w = window as unknown as { SbkimPseudonym?: Pseudonymisierer };
  if (!w.SbkimPseudonym) try { await skript(new URL("klone/datei-organizer/app/vendor/maske/25_pseudonym.js", document.baseURI).href); } catch { return null; }
  return w.SbkimPseudonym || null;
}
async function pruefliste(): Promise<Pruefliste | null> {
  try { await skript(`${WFPDF()}assets/pruefer-mail.js`); return (window as unknown as { PrueferMail?: Pruefliste }).PrueferMail || null; } catch { return null; }
}
/** Prüfkern von Workflow PDF (Klon, unverändert), angeschlossen wie in der Familienakte (app/wfpdf-kern.ts `dateiPruefen`):
 *  ein Befund aus WARN = Warnung, sonst sauber; was nicht lief, heißt „ungeprüft“ mit Grund. */
async function dateiPruefen(name: string, daten: Blob): Promise<{ stand: string; funde: Array<{ name?: string }>; hinweise: string[] }> {
  try {
    const k = WFPDF();
    type Kern = { pruefe: (n: string, b: Uint8Array) => Promise<{ befunde: Array<{ kennung: string }>; hinweise: string[]; bildUngeprueft?: boolean }>; pfade: (p: Record<string, string>) => unknown };
    const fw = window as unknown as { PrueferAnhang?: Kern; WFP?: { Eingang?: { WARN: string[]; NAME: Record<string, string> } } };
    for (const d of ["assets/pruefer-formate.js", "assets/pruefer-mail.js", "assets/pruefer-anhang.js", "assets/eingang.js"]) await skript(k + d);
    const A = fw.PrueferAnhang, E = fw.WFP?.Eingang;
    if (!A?.pruefe || !E) throw new Error("der Prüfkern meldet sich nicht");
    A.pfade({ pdfjs: `${k}vendor/pdfjs/`, tesseract: `${k}vendor/tesseract/` });
    const r = await A.pruefe(name, new Uint8Array(await daten.arrayBuffer()));
    const funde = r.befunde.filter((x) => E.WARN.includes(x.kennung)).map((x) => ({ name: E.NAME[x.kennung] || x.kennung }));
    return { stand: funde.length ? "warnung" : r.bildUngeprueft ? "ungeprueft" : "sauber", funde, hinweise: r.hinweise || [] };
  } catch (e) { return { stand: "ungeprueft", funde: [], hinweise: [`Die Prüfung lief nicht: ${e instanceof Error ? e.message : String(e)}`] }; }
}

// ── Stand der Akte für einen Auftrag ──────────────────────────────────────────────────────────────────────────────────────────
type Lage = { dokumente: Dok[]; records: FamilyRecordUnion[]; ak: AktenStand; bereiche: string[] };
async function lageLesen(): Promise<Lage> {
  const [roh, ak] = await Promise.all([T().ki.roh(), T().akten.lesen()]);
  const dokumente = roh.dokumente.filter((d) => !d.aussortiert);
  const bereiche = [...new Set([...T().bereiche, ...FAMILY_CATEGORIES, ...dokumente.map((d) => d.category || "")])].filter(Boolean);
  return { dokumente, records: roh.records, ak, bereiche };
}
/** Die Maske für diese Akte (Klaus 01.12.: verdeckt werden nur Angaben zu Personen). Immer verdeckt: die Namen der Personen der Akte.
 *  Lesbar bleiben: Absender und Stellen, Bereiche, Titel der Akten und alles, was unter „darf Claude sehen“ freigegeben ist. */
function profilBauen(l: Lage, mitFrei = true): MaskeProfil {
  const frei = mitFrei ? freiLesen() : [];
  const stellen = [...new Set([...l.ak.absender, ...l.records.filter((r) => r.recordType === "organisation" && r.status !== "archiviert").map((r) => String((r.data as { name?: string }).name || "").trim())])].filter((s) => s.length >= 3);
  const bereichWoerter = l.bereiche.flatMap((b) => [b, ...b.split(/\s*[&,/]\s*|\s+und\s+/)]).map((x) => x.trim()).filter((x) => x.length >= 3);
  return profilGlaetten({
    personen: mitDoppelnamen(l.ak.personen.map((p) => p.name.trim()).filter((n) => n.length >= 3 && !frei.some((f) => gleich(f, n)))),
    stellen,
    nieVerdecken: [...new Set([...bereichWoerter, ...l.ak.akten.map((a) => a.titel.trim()).filter((t) => t.length >= 3), ...frei])],
  });
}
/** Das Tor der Privaten Akte: dieselbe Maske, dieselbe Rückweg-Prüfung und derselbe Firmen-Schutz wie `claudeTor` der Familienakte
 *  (klone/familienakte/lib/claude-tor.ts) – mit einem Unterschied (Klaus 01.12.2026, Brief F1): zwei großgeschriebene Wörter gelten
 *  nicht von selbst als Name. Die Maske meldet solche Funde als „unsicher“; sie bleiben hier lesbar („Rabattwoche Möbelhaus“,
 *  „Zahnarzt Termin“), außer ein Wort davon gehört zum Namen einer Person der Akte. Verdeckt bleibt, was sicher zu einer Person
 *  gehört: Namen aus der Akte, Namen nach Anrede oder Feldwort, Anschrift, Telefon, E-Mail, Konto und Nummern.
 *  Benannte Grenze (von Klaus angenommen): ein fremder Name ohne Anrede, den die Akte nicht kennt, bleibt lesbar. */
const FIRMA_WORT = /(?<![\p{L}])(gmbh|ag|kg|ohg|e\.\s?v\.?|stadtwerke|verwaltung|hausverwaltung|kasse|krankenkasse|bank|sparkasse|versicherung|amt|finanzamt|gemeinde|stadt|behörde|firma|praxis|kanzlei|schule|verein|team|kundenservice)(?![\p{L}])/iu;
/** Namen in einer Empfängerzeile: Zeilenanfang „An“, „z. Hd.“ oder „Empfänger:“, dann 2–3 großgeschriebene Wörter bis Komma oder Zeilenende. Firmen fallen weg. */
export function empfaengerNamen(text: string, stellen: string[] = []): string[] {
  const aus: string[] = [], re = /^[ \t]*(?:An|AN|[Zz]\.\s?[Hh]d\.?|[Zz]u [Hh]änden|Empfänger:?)\s+((?:[A-ZÄÖÜ][\p{L}'-]+\s+){1,2}[A-ZÄÖÜ][\p{L}'-]+)[ \t]*(?:,|$)/gmu;
  for (const m of text.matchAll(re)) { const n = m[1].replace(/\s+/g, " ").trim();
    if (!FIRMA_WORT.test(n) && !stellen.some((s) => s.toLocaleLowerCase("de").includes(n.toLocaleLowerCase("de")))) aus.push(n); }
  return [...new Set(aus)];
}
const ohneMarke = (t: string) => t.replace(/^⟦PSEUDONYMISIERT[^⟧]*⟧\n?/, "");
/** Namen, die erst eine Unterlage der Akte verrät (22.12.2026): steht in Frage, Titel oder Treffer ein Name ohne Anrede, den die Akte nicht als Person kennt,
 *  sagt oft der Text einer Unterlage, dass es einer ist („Frau Mara Testfeld“). `offen` = die gerade offene Unterlage: ihre Namen gelten auch einzeln
 *  (Nachname allein). Sonst werden nur Paare großgeschriebener Wörter nachgeschlagen, die lesbar geblieben sind. Alles nur auf dem Gerät. */
type Quellen = { texte: string[]; offen: string };
const NAME_PAAR = /(?<![\p{L}\p{N}⟦-])(?=(\p{Lu}\p{Ll}+(?:-\p{Lu}\p{Ll}+)?)[ \t]+(\p{Lu}\p{Ll}+(?:-\p{Lu}\p{Ll}+)?)(?![\p{L}\p{N}⟧]))/gu, PAARE_MAX = 80, STELLEN_MAX = 12;
const wortTeile = (t: string) => t.toLocaleLowerCase("de").split(/[\s,-]+/).filter(Boolean);
const reText = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function namenLernen(p: Pseudonymisierer, basis: MaskeProfil, q: Quellen) {
  const aus = (text: string) => { const r = maskieren(p, fremdeEntschaerfen(text), basis, {}); return [...new Set([...empfaengerNamen(text, basis.stellen), ...Object.entries(r.map).filter(([k]) => /^⟦(?:NAME|PERSON)-\d+⟧$/.test(k)).map(([, w]) => w.trim())])].filter((w) => w.length >= 3); };
  let offen: string[] | null = null; const bekannt = new Map<string, string[]>();
  return {
    /** Namen der offenen Unterlage, von denen ein Wort in `text` steht. */
    offene(text: string): string[] { if (!q.offen.trim()) return []; offen ||= aus(q.offen); const da = new Set(text.match(/[\p{L}\p{N}]+/gu) || []); return offen.filter((n) => n.split(/[\s,-]+/).some((w) => w.length >= 3 && da.has(w))); },
    /** Namen zu den Wortpaaren, die im verdeckten `text` lesbar geblieben sind. */
    paare(text: string): string[] {
      const paare = [...new Set([...text.matchAll(NAME_PAAR)].map((m) => `${m[1]} ${m[2]}`))].slice(0, PAARE_MAX), neu = paare.filter((x) => !bekannt.has(x));
      if (neu.length) { for (const x of neu) bekannt.set(x, []); const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${neu.map((x) => x.split(" ").map(reText).join("\\s+")).join("|")})(?![\\p{L}\\p{N}])`, "gu"), zahl = new Map<string, number>();
        for (const d of q.texte) for (const m of d.matchAll(re)) { const x = m[0].replace(/\s+/g, " "), n = zahl.get(x) || 0; if (n >= STELLEN_MAX || bekannt.get(x)?.length) continue; zahl.set(x, n + 1);
          const von = d.lastIndexOf("\n", Math.max(0, m.index - 300)) + 1, ende = d.indexOf("\n", m.index + m[0].length + 200), w = wortTeile(x);
          const treffer = aus(d.slice(Math.max(von, m.index - 1500), ende < 0 ? m.index + 1500 : Math.min(ende, m.index + 1500))).filter((n2) => { const k = wortTeile(n2); return k.every((y) => w.includes(y)) || w.every((y) => k.includes(y)); });
          if (treffer.length) bekannt.set(x, treffer.some((n2) => wortTeile(n2).length > 1) ? treffer : [x]); } }
      return [...new Set(paare.flatMap((x) => bekannt.get(x) || []))];
    },
  };
}
function torDerAkte(p: Pseudonymisierer, profil: MaskeProfil, quellen: Quellen = { texte: [], offen: "" }): Tor {
  const alleFirmen = [...new Set(profil.stellen)], alleSchuetzen = firmenSchuetzen(alleFirmen);
  const ganz: MaskeProfil = { ...profil, nieVerdecken: [...(profil.nieVerdecken || []), ...alleFirmen] };
  const lernen = namenLernen(p, ganz, quellen);
  return {
    verdecken(text, map) {
      // 0.9.74: steht „Herr Otto …“ im Text, ist „Otto“ hier ein Mensch und keine Firma, die lesbar bleibt
      const firmen = stellenOhnePersonen(text, alleFirmen), alle = firmen.length === alleFirmen.length;
      const fs = alle ? alleSchuetzen : firmenSchuetzen(firmen), basis: MaskeProfil = alle ? ganz : { ...profil, stellen: firmen, nieVerdecken: [...(profil.nieVerdecken || []), ...firmen] };
      const geschuetzt = fs.schuetzen(text);
      // Empfängerzeile (Brief Familienakte 01.12., Fund 2): „An Mara Testfeld, Lindenweg 12“ – der Name gilt als Name, auch wenn die Akte ihn nicht kennt.
      const glatt = glaetten(geschuetzt); // Namen im geglätteten Text suchen; verdeckt wird der Text mit seinen eigenen Zeichen
      const adressNamen = [...ganzeAngaben(glatt, basis.personen), ...empfaengerNamen(glatt, firmen), ...lernen.offene(glatt)];
      const einmal = (namen: string[]) => {
        const profilHier: MaskeProfil = namen.length ? { ...basis, personen: [...basis.personen, ...namen] } : basis;
        const personWoerter = new Set(profilHier.personen.flatMap((n) => n.toLocaleLowerCase("de").split(/\s+/)).filter((w) => w.length >= 3));
        const e = maskieren(p, geschuetzt, profilHier, map, { firmen: true });
        const lesbar = e.unsicher.filter((u) => !u.toLocaleLowerCase("de").split(/\s+/).some((w) => personWoerter.has(w)));
        return lesbar.length ? maskieren(p, geschuetzt, { ...profilHier, nieVerdecken: [...(profilHier.nieVerdecken || []), ...lesbar] }, map, { firmen: true }) : e;
      };
      let r = einmal(adressNamen);
      const gelernt = r.schonPseudonymisiert ? [] : lernen.paare(glaetten(r.text)); // blieb ein Name lesbar, den eine Unterlage verrät: noch einmal mit ihm
      if (gelernt.length) r = einmal([...adressNamen, ...gelernt]);
      return { text: fs.zurueck(ohneMarke(r.text)), map: r.map, leck: r.schonPseudonymisiert ? PLATZHALTER_IM_TEXT : r.leck }; // nicht verarbeitet = nicht hinaus
    },
    zurueck(text, map) { const r = zurueckfuehren(p, text, map); return { text: ohneMarke(r.text), offen: r.offen }; },
    pruefen: (antwort, klar, map, gesendet) => rueckwegPruefen(antwort, klar, map, gesendet).filter((x) => x.stufe !== "ok" && x.kennung !== "PLATZHALTER-UEBRIG" && x.kennung !== "PLATZHALTER-FEHLT").map((x) => x.satz),
  };
}
/** „darf Claude sehen“ gilt für genau die freigegebene Angabe, auch wenn die Maske einen Teil davon sonst verdecken würde (der
 *  Nachname der Familie gehört auch zu den anderen Personen): die freigegebene Angabe wird vor dem Verdecken beiseitegelegt und
 *  danach wieder eingesetzt. Wo derselbe Nachname allein oder bei einer anderen Person steht, bleibt er verdeckt. */
const FREI_AB = 5000; // Firmen zählen ab 1
function mitFreigabe(tor: Tor, frei: string[]): Tor {
  const liste = frei.map((f) => f.trim()).filter((f) => f.length >= 2).sort((a, b) => b.length - a.length);
  if (!liste.length) return tor;
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${liste.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+")).join("|")})(?![\\p{L}\\p{N}])`, "giu");
  return { ...tor, verdecken(text, map) {
    const werte: string[] = [];
    const r = tor.verdecken(text.replace(re, (m) => { werte.push(m); return `⟦F${FREI_AB + werte.length}⟧`; }), map); // Form der Firmen-Merker: die einzige, die die Maske stehen lässt
    return { ...r, text: r.text.replace(/⟦F(\d{4})⟧/g, (m, n) => werte[Number(n) - FREI_AB - 1] ?? m) };
  } };
}
const dokText = (d: Dok | null | undefined) => d ? glaetten([dokumentTitel(d), d.notes || "", String(d.textAuszug || "")].filter(Boolean).join("\n")) : "";
async function torBauen(l: Lage, mitFrei = true, offen: Dok | null = null): Promise<Tor | null> { const p = await modul25(); return p ? torSichern(mitFreigabe(torDerAkte(p, profilBauen(l, mitFrei), { texte: l.dokumente.map(dokText), offen: dokText(offen) }), mitFrei ? freiLesen() : []), mitFrei ? freiLesen() : []) : null; }

/** „Mit KI übersetzen“ (Workflow PDF im Rahmen): immer mit Maske, ohne „darf die KI sehen“ – der Anbieter ist dort frei gewählt. Das Dokument ist die Quelle für Namen ohne Anrede. */
const uebersetzen = maskeFuerUebersetzung({
  async tor(text) { const l = await lageLesen(), p = await modul25(); return p ? torSichern(torDerAkte(p, profilBauen(l, false), { texte: l.dokumente.map(dokText), offen: glaetten(text) })) : null; },
  fremd: fremdFrage, istFremd: (t) => fremdOffen(t),
});

const datumDe = (iso?: string | null) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const wochentag = (iso: string) => { const d = new Date(`${iso}T12:00:00`); return Number.isNaN(d.getTime()) ? "" : ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."][d.getDay()]; };
const tagText = (iso: string, zeit = "") => `${wochentag(iso)}, ${datumDe(iso)}${zeit ? ` · ${zeit}` : ""}`;
/** Wie kurz(), aber die Zeilen bleiben (Brief Familienakte 01.12., Fund 3): Regeln der Maske am Zeilenanfang (Empfängerzeile, Feldwörter)
 *  greifen nur, wenn der Text vor dem Verdecken nicht zu einer Zeile gemacht wird. */
/** Postfach-Werkzeuge über ProMail (Private Brain, nur Android-App): Ordner, Verschieben, Senden – wie in der Familienakte
 *  (app/claude-mail.ts auf dem Zweig von PR #279). Aufgerufen nur aus bestaetigen(), nach dem Tipp der Person. */
type Ordner = { path: string; name?: string; specialUse?: string; collection?: boolean; noSelect?: boolean };
type PostGeraet = { folders?: (o: { account: string }) => Promise<{ items?: Ordner[] }>; accounts?: () => Promise<{ items?: Array<{ id: string; email?: string }> }>;
  actions?: (o: { account: string; folder: string; validity: string; action: "move"; uids: number[]; target: string }) => Promise<{ done?: number }>;
  send?: (o: { account: string; draft: { submission: string; to: string; cc: string; bcc: string; subject: string; text: string; attachments: Array<{ name: string; type: string; data: string }> } }) => Promise<{ status?: string }> };
const ordnerKern = (s: string) => s.toLocaleLowerCase("de").replace(/^inbox[./]/, "").replace(/[^a-z0-9äöüß]+/g, " ").trim();
const waehlbar = (l: Ordner[]) => l.filter((f) => !f.collection && !f.noSelect);
const ordnerFinden = (l: Ordner[], name: string) => { const k = ordnerKern(name); return waehlbar(l).find((f) => ordnerKern(f.name || f.path) === k || ordnerKern(f.path) === k) || null; };
const papierkorbFinden = (l: Ordner[]) => waehlbar(l).find((f) => f.specialUse === "\\Trash" || /^(papierkorb|trash|gelöscht( elemente)?|deleted( items| messages)?|bin)$/.test(ordnerKern(f.name || f.path))) || null;
const bytesB64 = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export const MAIL_ANLAGE_MAX = 5 * 1024 * 1024;
const kurzZeilen = (t: string, n: number) => { const s = t.split(/\r?\n/).map((z) => z.replace(/[ \t]+/g, " ").trim()).filter(Boolean).join("\n"); return s.length > n ? `${sicherKuerzen(s, n)} …` : s; };
const kurz = (t: string, n: number) => { const s = t.replace(/\s+/g, " ").trim(); return s.length > n ? `${sicherKuerzen(s, n)} …` : s; };
const bereichKern = (b: string) => b.toLocaleLowerCase("de").replace(/&/g, " und ").replace(/[^a-z0-9äöüß]+/g, " ").trim();
export const LESE_ZEICHEN = 40_000, EINGANG_ZEIGEN = 20, KALENDER_ZEIGEN = 40, GELD_ZEIGEN = 40;
const KEIN_POSTFACH = "E-Mail gibt es hier nur in der Android-App der Privaten Akte (Private Brain in der Akte). In dieser Fassung ist kein Postfach erreichbar.";
const KEIN_KONTO = "In Private Brain ist noch kein Mailkonto verbunden.";

export type Offen = { tool: string; toolName: string; docId?: string | null };
export type FrageWahl = {
  offen: Offen;
  /** Kennungen der Unterlagen, die im Eingang liegen (die Hülle kennt die Regel), und was im Pro-Tresor wartet (null = nicht lesbar). */
  eingang: () => string[]; fach?: () => Promise<number | null>;
  /** Fragt die Person: über die Grenze hinaus weiter? Ohne Antwort: nein. (Gesundheit: Schalter „verdeckt / frei“, keine Rückfrage.) */
  weiter: (grund: "auftrag" | "tag", eur: number) => Promise<boolean>;
  aufSchritt?: (s: { werkzeug: string }) => void; signal?: AbortSignal;
  /** Sichtbarer Text der offenen Seite (die Hülle kennt sie); null = nicht lesbar. */
  seite?: () => { name: string; text: string } | null;
  /** Bilder zu dieser Frage (F6), schon verkleinert und neu gezeichnet. */
  bilder?: Bild[];
};
export type Karte = { nr: string; art: Vorschlag["art"]; farbe: "" | "oeffnen" | "mail" | "geld" | "rot"; kopf: string; zeilen: Array<[string, string]>; knopf: string; stand: "offen" | "erledigt" | "verworfen"; rueck: boolean; eingang: boolean };
export type Sprung = { ziel: string; docId?: string | null; an?: string; betreff?: string; text?: string; anlage?: string | null; mails?: Array<{ account: string; folder: string; validity: string; uid: number }> };
type Bereit = { v: Vorschlag; karte: Karte; tun: () => Promise<{ rueck: (() => Promise<void>) | null; sprung?: Sprung; text: string }>; rueck: (() => Promise<void>) | null; auftrag: string };
type ProtokollZeile = { id: string; zeit: number; frage: string; modus: string; modell: string; ende: string; eur: number; schritte: Array<{ werkzeug: string; eingabe: string; hinaus: string }>; geaendert: string[] };

const ZIEL_NAME: Record<string, string> = { workflow_pdf: "Workflow PDF", scannen: "Workflow PDF · Scannen", datei_organizer: "Datei-Organizer", kalender: "Kalender", portemonnaie: "Portemonnaie", private_brain: "Private Brain", familienbuero: "Familienbüro" };

function gespraech() {
  const k = { unterlagen: new Kennungen("U"), mail: new MailMerker(), termine: new Map<string, Termin>() };
  let recht = { offen: false, frei: [] as string[], ges: false }; // unter welchen Freigaben der Verlauf entstand
  let verlauf: Nachricht[] = [], map: Record<string, string> = {}, vorschlagZahl = 0, laeuft = false, ortJetzt = "", bilderJetzt = 0;
  const bereit = new Map<string, Bereit>(), protokoll: ProtokollZeile[] = [];
  const freigegeben = new Set<string>();
  const nichts = (leer: string): WerkzeugErgebnis => ({ stuecke: [], gesperrt: [], leer });
  const fehltU = (kennung: string) => `Die Kennung ${kennung} gibt es in diesem Gespräch nicht. Erst mit suchen oder eingang_nachsehen nachsehen.`;

  function ausfuehrerBauen(l: Lage, w: FrageWahl): Ausfuehrer {
    const finde = (kennung: string) => { const id = k.unterlagen.id(kennung); return id ? l.dokumente.find((d) => d.id === id) || null : null; };
    const dokZeile = (d: Dok) => {
      const b = l.ak.bezug[d.id] || { akten: [], personen: [], absender: [] };
      const akten = b.akten.map((id) => l.ak.akten.find((a) => a.id === id)?.titel).filter(Boolean), personen = b.personen.map((id) => l.ak.personen.find((p) => p.id === id)?.name).filter(Boolean);
      return [d.category ? `bereich: ${d.category}` : "", datumDe(d.documentDate) ? `datum: ${datumDe(d.documentDate)}` : "", akten.length ? `akte: ${akten.join(", ")}` : "", personen.length ? `betrifft: ${personen.join(", ")}` : "", b.absender.length ? `absender: ${b.absender.join(", ")}` : ""].filter(Boolean).join(" · ");
    };
    const lesenU = async (kennung: string): Promise<WerkzeugErgebnis> => {
      const d = finde(kennung);
      if (!d) return nichts(fehltU(kennung));
      const titel = dokumentTitel(d), sperre = (grund: string): WerkzeugErgebnis => ({ stuecke: [], gesperrt: [{ kennung, titel, grund }] });
      // Plan 02.12. P13 (wie Familienakte 2.28.94): keine Rückfrage je Auftrag – der Schalter „Gesundheit verdeckt / frei“ entscheidet.
      if (istGesundheit(d) && !freigegeben.has(d.id)) return sperre(GESUNDHEIT_GRUND);
      let datei: File;
      try { datei = await T().datei(d.id); } catch { return sperre("Datei nicht erreichbar"); } // ohne Fehlertext: der kann den Dateinamen nennen
      const nichtSauber = pruefSperre(await dateiPruefen(datei.name || d.originalName, datei));
      if (nichtSauber) return sperre(nichtSauber);
      // Der beim Ablegen gelesene Text (höchstens 20.000 Zeichen); fehlt er, liest die Akte jetzt (Textebene oder Texterkennung).
      let text = String(d.textAuszug || ""), hinweis = "";
      if (!text.trim()) { try { text = String((await T().textLesen(datei)).text || ""); } catch { text = ""; } }
      if (!text.trim()) return nichts(`${kennung} hat keinen lesbaren Text (Scan oder Foto ohne erkannten Text).`);
      if (text.length > LESE_ZEICHEN) { text = sicherKuerzen(text, LESE_ZEICHEN); hinweis = `gekürzt auf ${LESE_ZEICHEN.toLocaleString("de-DE")} Zeichen`; }
      else if (d.textAuszug && d.textAuszug.length >= 19_900) { text = endeSichern(text); hinweis = "nur der Anfang (die ersten 20.000 Zeichen)"; } // beim Ablegen hart geschnitten
      return { stuecke: [{ kennung, art: "unterlage", titel, text: [dokZeile(d), text].filter(Boolean).join("\n\n"), ...(hinweis ? { hinweis } : {}) }], gesperrt: [] };
    };
    return {
      // Der Ausschnitt ist eine Zeile ohne Zusammenhang: die Maske bekommt die ganze Unterlage dazu (0.9.66)
      suchen: async ({ frage }) => { const e = akteSuchen(frage, l.dokumente, l.records, k.unterlagen) as unknown as WerkzeugErgebnis; return { ...e, stuecke: e.stuecke.map((s) => { const d = finde(s.kennung); return d ? { ...s, kontext: dokText(d) } : s; }) }; },
      unterlage_lesen: ({ kennung }) => lesenU(kennung),
      seite_lesen: async () => {
        const s = w.seite ? w.seite() : null;
        if (!s || !s.text.trim()) return { stuecke: [{ kennung: "Seite", art: "seite", titel: s ? s.name : "Seite", text: "Die offene Seite ließ sich nicht lesen (leer oder ein fremdes Fenster)." }], gesperrt: [] };
        const t = s.text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
        return { stuecke: [{ kennung: "Seite", art: "seite", titel: s.name, text: sicherKuerzen(t, 8000), ...(t.length > 8000 ? { hinweis: "gekürzt auf 8.000 Zeichen" } : {}) }], gesperrt: [] };
      },
      uebersicht: async () => {
        const zahl = new Map<string, number>();
        for (const d of l.dokumente) zahl.set(d.category || "ohne Bereich", (zahl.get(d.category || "ohne Bereich") || 0) + 1);
        const termine = (await T().kalender.termine()).termine;
        const zeilen = [
          `unterlagen: ${l.dokumente.length} · im Eingang: ${w.eingang().length}`,
          `bereiche: ${[...zahl.entries()].sort((a, b) => b[1] - a[1]).map(([b, n]) => `${b} (${n})`).join(", ") || "keine"}`,
          `personen: ${l.ak.personen.map((p) => p.name).join(", ") || "keine"}`,
          `akten: ${l.ak.akten.map((a) => { const p = l.ak.personen.find((x) => x.id === a.person); return p ? `${a.titel} (${p.name})` : `${a.titel} (gemeinsam)`; }).join(", ") || "keine"}`,
          `absender: ${l.ak.absender.slice(0, 40).join(", ") || "keine"}`,
          `offen im Kalender: ${termine.length}`,
        ];
        return { stuecke: [{ kennung: "Akte", art: "uebersicht", titel: "Überblick", text: zeilen.join("\n") }], gesperrt: [] };
      },
      eingang_nachsehen: async () => {
        const ids = new Set(w.eingang()), wartend = l.dokumente.filter((d) => ids.has(d.id));
        let fach: number | null = null;
        try { fach = w.fach ? await w.fach() : null; } catch { fach = null; }
        const stuecke: Stueck[] = [], gesperrt: Sperre[] = [];
        stuecke.push({ kennung: "Eingang", art: "eingang", titel: "Eingang", text: [`wartet im Eingang: ${wartend.length}`, fach === null ? "im Pro-Tresor: nicht lesbar (kein Tresor offen oder nur in der App)" : `im Pro-Tresor (noch nicht abgeholt): ${fach}`, `bereiche: ${l.bereiche.join(", ")}`,
          l.ak.akten.length ? `akten: ${l.ak.akten.map((a) => a.titel).join(", ")}` : ""].filter(Boolean).join("\n") });
        for (const d of wartend.slice(0, EINGANG_ZEIGEN)) {
          const kennung = k.unterlagen.fuer(d.id);
          if (istGesundheit(d)) { gesperrt.push({ kennung, titel: dokumentTitel(d), grund: GESUNDHEIT_GRUND }); continue; }
          stuecke.push({ kennung, art: "eingang", titel: dokumentTitel(d), text: [dokZeile(d), d.notes ? `notiz: ${kurz(d.notes, 160)}` : "", d.textAuszug ? `auszug:\n${kurzZeilen(d.textAuszug, 300)}` : "text nicht gelesen"].filter(Boolean).join("\n"), kontext: dokText(d) });
        }
        if (wartend.length > EINGANG_ZEIGEN) stuecke[stuecke.length - 1] = { ...stuecke[stuecke.length - 1], hinweis: `${wartend.length - EINGANG_ZEIGEN} weitere sind nicht gezeigt.` };
        return { stuecke, gesperrt };
      },
      kalender_nachsehen: async ({ ab, tage }) => {
        const von = ab || tagVon(new Date()), d0 = new Date(`${von}T00:00:00`); d0.setDate(d0.getDate() + tage);
        const bis = tagVon(d0), alle = (await T().kalender.termine(undefined, !!ab)).termine;
        const laeuft = (t: Termin) => t.tag < von && t.art === "Termin" && (t.bis || t.tag) >= von, im = alle.filter((t) => (t.tag >= von || laeuft(t)) && t.tag < bis), ueber = ab ? [] : alle.filter((t) => t.tag < von && !laeuft(t));
        k.termine.clear();
        const zeile = (t: Termin, i: number) => { const kennung = `T${i + 1}`; k.termine.set(kennung, t); return `${kennung} · ${tagText(t.tag, t.zeit)} · ${t.art}: ${t.titel}`; };
        const liste = [...ueber, ...im].slice(0, KALENDER_ZEIGEN), notizen = l.records.filter((r) => r.status !== "archiviert" && memoryData(r)).slice(-5).reverse();
        const text = [
          `zeitraum: ${datumDe(von)} bis ${datumDe(bis)} · offen: ${im.length}${ueber.length ? ` · überfällig: ${ueber.length}` : ""}`,
          ...liste.map(zeile),
          im.length + ueber.length > KALENDER_ZEIGEN ? `und ${im.length + ueber.length - KALENDER_ZEIGEN} weitere` : "",
          notizen.length ? "notizen (die neuesten):" : "notizen: keine",
          ...notizen.map((r) => `- ${datumDe(r.createdAt)}: ${kurzZeilen(String((memoryData(r) as unknown as { originalText?: string })?.originalText || (r.data as { title?: string }).title || ""), 200).replace(/\n/g, " / ")}`),
        ].filter(Boolean).join("\n");
        return { stuecke: [{ kennung: "Kalender", art: "kalender", titel: "Kalender", text, kontext: notizen.map((r) => String((memoryData(r) as unknown as { originalText?: string })?.originalText || "")).join("\n\n") }], gesperrt: [] };
      },
      geld_nachsehen: async ({ monat }) => {
        const m = monat || tagVon(new Date()).slice(0, 7), euro = T().geld.euro;
        const [posten, konten, umsaetze] = await Promise.all([T().geld.posten(), T().bank.konten().catch(() => [] as Konto[]), T().bank.umsaetze().catch(() => [] as Umsatz[])]);
        const bar = posten.filter((p) => p.am.slice(0, 7) === m), bank = umsaetze.filter((u) => u.am.slice(0, 7) === m);
        const summe = (l2: Array<{ cent: number }>, rein: boolean) => l2.filter((x) => (rein ? x.cent > 0 : x.cent < 0)).reduce((a, x) => a + Math.abs(x.cent), 0);
        const text = [
          `monat: ${m.slice(5)}.${m.slice(0, 4)}`,
          `bargeld: rein ${euro(summe(bar, true))} · raus ${euro(summe(bar, false))} · posten: ${bar.length}`,
          konten.length ? `bank (${konten.map((x) => x.name || x.bank).join(", ")}): rein ${euro(summe(bank, true))} · raus ${euro(summe(bank, false))} · umsätze: ${bank.length}` : "bank: kein Konto angelegt",
          ...bar.slice(-GELD_ZEIGEN).map((p) => `- ${datumDe(p.am)} · bargeld · ${p.cent > 0 ? "+" : "−"}${euro(Math.abs(p.cent))} · ${p.titel}${p.wofuer ? ` (${p.wofuer})` : ""}`),
          ...bank.slice(-GELD_ZEIGEN).map((u) => `- ${datumDe(u.am)} · bank · ${u.cent > 0 ? "+" : "−"}${euro(Math.abs(u.cent))} · ${u.titel}`),
        ].join("\n");
        return { stuecke: [{ kennung: "Portemonnaie", art: "geld", titel: "Portemonnaie", text }], gesperrt: [] };
      },
      mail_suchen: async ({ frage, tage }) => {
        const g = mailGeraet();
        if (!g) return nichts(KEIN_POSTFACH);
        const r = await mailZeilenHolen(g, tage);
        if (!r.konten) return nichts(KEIN_KONTO);
        const e = mailTreffer(r.zeilen, frage, k.mail) as unknown as WerkzeugErgebnis;
        return r.fehler.length ? { ...e, leer: `${e.leer} (${r.fehler.join(" ")})` } : e;
      },
      mail_lesen: async ({ kennung }) => {
        const z = k.mail.zeile(kennung);
        if (!z) return nichts(`Die Kennung ${kennung} gibt es in diesem Gespräch nicht. Erst mit mail_suchen nachsehen.`);
        const g = mailGeraet();
        if (!g) return nichts(KEIN_POSTFACH);
        const titel = z.betreff || "(ohne Betreff)", merk = `mail:${kennung}`;
        if (mailGesundheit(z) && !freigegeben.has(merk)) return { stuecke: [], gesperrt: [{ kennung, titel, grund: GESUNDHEIT_GRUND }] };
        const m = await mailTextHolen(g, z);
        return { stuecke: [mailStueck(kennung, z, m.text.length >= 19_900 ? endeSichern(m.text) : m.text, m.anhaenge) as unknown as Stueck], gesperrt: [] };
      },
    } as Ausfuehrer;
  }

  /** Prüft einen Vorschlag gegen die Akte und bereitet Karte und Tat vor. Geändert wird hier nichts. */
  function vorschlagPruefen(l: Lage, auftragId: () => string) {
    const finde = (kennung: string) => { const id = k.unterlagen.id(kennung); return id ? l.dokumente.find((d) => d.id === id) || null : null; };
    const person = (name: string) => l.ak.personen.find((p) => gleich(p.name, name)) || null;
    const akte = (titel: string) => l.ak.akten.find((a) => gleich(a.titel, titel)) || null;
    const bereich = (b: string) => l.bereiche.find((x) => bereichKern(x) === bereichKern(b)) || null;
    const nein = (grund: string, daten?: string): VorschlagUrteil => ({ ok: false, grund, ...(daten ? { daten } : {}) });
    const merke = (v: Vorschlag, karte: Omit<Karte, "nr" | "art" | "stand" | "rueck" | "eingang"> & { rueck?: boolean; eingang?: boolean }, tun: Bereit["tun"]): VorschlagUrteil => {
      bereit.set(v.nr, { v, karte: { nr: v.nr, art: v.art, stand: "offen", rueck: karte.rueck !== false, eingang: Boolean(karte.eingang), farbe: karte.farbe, kopf: karte.kopf, zeilen: karte.zeilen.filter((z) => z[1]), knopf: karte.knopf }, tun, rueck: null, auftrag: auftragId() });
      return { ok: true };
    };
    const zuordnung = async (docId: string, soll: { person: string; akte: string; absender: string }) => {
      const p = soll.person ? person(soll.person) : null;
      let a = soll.akte ? akte(soll.akte)?.id || null : null;
      if (soll.akte && !a) a = await T().akten.akteAnlegen(soll.akte, p ? p.id : null);
      if (!p && !a && !soll.absender) return null;
      // je Angabe (0.9.58): „Rückgängig“ nimmt nur zurück, was diese Karte gesetzt hat
      const { vorher } = await T().akten.zuordnenAendern(docId, { aktenDazu: a ? [a] : [], personenDazu: p ? [p.id] : [], ...(soll.absender ? { absender: soll.absender } : {}) });
      return async () => { await T().akten.zuordnenAendern(docId, { aktenWeg: a && !vorher.akten.includes(a) ? [a] : [], personenWeg: p && !vorher.personen.includes(p.id) ? [p.id] : [], ...(soll.absender ? { absender: vorher.absender } : {}) }); };
    };
    return async (v: Vorschlag): Promise<VorschlagUrteil> => {
      if (v.art === "verbesserung") { const ort = ortJetzt || "Private Akte", bilder = bilderJetzt;
        return merke(v, { farbe: "", kopf: "Vorschlag · Verbesserung für die App", zeilen: [["Wo", ort], ["Was", v.text], ...(bilder ? [["Bilder", `${bilder} zur Frage (gibst du der Bausitzung selbst)`] as [string, string]] : [])], knopf: "Merken" },
          async () => { const id = verbesserungMerken({ text: v.text, ort, bilder }); return { rueck: async () => { verbesserungWeg(id); }, text: "Verbesserung gemerkt" }; }); }
      if (v.art === "notiz") return merke(v, { farbe: "", kopf: "Vorschlag · Notiz", zeilen: [["Text", v.text]], knopf: "Bestätigen" }, async () => { const id = await T().ki.notiz(v.text); return { rueck: () => T().ki.notizWeg(id), text: "Notiz gespeichert" }; });
      if (v.art === "termin") {
        const d = v.kennung ? finde(v.kennung) : null;
        if (v.kennung && !d) return nein(fehltU(v.kennung));
        const name = v.wie === "frist" ? "Frist" : v.wie === "erinnerung" ? "Erinnerung" : "Aufgabe";
        return merke(v, { farbe: "", kopf: `Vorschlag · ${name}`, zeilen: [["Was", v.titel], ["Tag", tagText(v.datum, v.uhrzeit)], ["Geht auch in", T().kalender.ziel()], ["Erinnern", v.wie === "erinnerung" ? "zur Uhrzeit, Glocke" : ""], ["Unterlage", d ? dokumentTitel(d) : ""]], knopf: "Bestätigen" },
          async () => { const id = await T().ki.termin({ art: v.wie, titel: v.titel, datum: v.datum, uhrzeit: v.uhrzeit, docId: d ? d.id : null }); return { rueck: () => T().ki.terminWeg(id), text: `${name} eingetragen` }; });
      }
      if (v.art === "erledigt") {
        const t = k.termine.get(v.kennung);
        if (!t) return nein(`Die Kennung ${v.kennung} gibt es nicht. Erst mit kalender_nachsehen nachsehen.`);
        return merke(v, { farbe: "", kopf: "Vorschlag · Erledigt", zeilen: [["Eintrag", t.titel], ["Tag", tagText(t.tag, t.zeit)]], knopf: "Als erledigt abhaken" }, async () => { await T().ki.erledigt(t.id, true); return { rueck: () => T().ki.erledigt(t.id, false), text: "Abgehakt" }; });
      }
      if (v.art === "einordnen") {
        const d = finde(v.kennung);
        if (!d) return nein(fehltU(v.kennung));
        if (istGesundheit(d)) return nein("Gesundheit: solche Unterlagen ordnet die App auf Vorschlag nicht um.");
        const ziel = v.bereich ? bereich(v.bereich) : null;
        if (v.bereich && !ziel) return nein("Diesen Bereich gibt es nicht. Vorhanden sind:", l.bereiche.join(", "));
        if (v.person && !person(v.person)) return nein("Diese Person gibt es in der Akte nicht. Lass das Feld person leer oder nimm einen Namen aus uebersicht.");
        const neuAkte = Boolean(v.akte && !akte(v.akte)), alt = d.category || "", wechsel = Boolean(ziel && bereichKern(ziel) !== bereichKern(alt));
        if (!wechsel && !v.person && !v.akte && !v.absender) return nein("Die Unterlage liegt schon in diesem Bereich.");
        return merke(v, { farbe: "", kopf: "Vorschlag · Einordnen", eingang: true, zeilen: [["Unterlage", dokumentTitel(d)], ["Bereich", wechsel ? String(ziel) : ""], ["Akte", v.akte ? `${akte(v.akte)?.titel || v.akte}${neuAkte ? " (neu)" : ""}` : ""], ["Person", v.person ? person(v.person)!.name : ""], ["Absender", v.absender]], knopf: "Bestätigen" },
          async () => {
            if (wechsel) await T().bereichSetzen(d.id, String(ziel));
            const z = await zuordnung(d.id, { person: v.person, akte: v.akte, absender: v.absender });
            return { rueck: async () => { if (z) await z(); if (wechsel && alt) await T().bereichSetzen(d.id, alt); }, text: "Eingeordnet" };
          });
      }
      if (v.art === "herausnehmen") {
        const d = finde(v.kennung);
        if (!d) return nein(fehltU(v.kennung));
        return merke(v, { farbe: "", kopf: "Vorschlag · Aus der Akte nehmen", eingang: true, zeilen: [["Unterlage", dokumentTitel(d)], ["Hinweis", "Verlässt die Akte. Die Datei wird nicht gelöscht."]], knopf: "Bestätigen" },
          async () => { await T().herausnehmen(d.id); return { rueck: async () => { await T().ki.zurueckholen(d.id); }, text: "Aus der Akte genommen" }; });
      }
      if (v.art === "geld") {
        return merke(v, { farbe: "geld", kopf: "Vorschlag · Posten im Portemonnaie", zeilen: [["Richtung", v.rein ? "Geld rein · Bargeld" : "Geld raus · Bargeld"], ["Betrag", T().geld.euro(v.cent)], ["Tag", tagText(v.datum)], ["Was", v.titel], ["Wofür", v.wofuer]], knopf: "Bestätigen" },
          async () => { const r = await T().geld.eintragen({ titel: v.titel, cent: v.cent, rein: v.rein, wofuer: v.wofuer, am: v.datum }); return { rueck: () => T().geld.entfernen(r.id), text: "Im Portemonnaie eingetragen" }; });
      }
      if (v.art === "oeffnen") {
        const d = /^U/.test(v.kennung) ? finde(v.kennung) : null;
        if (/^U/.test(v.kennung) && !d) return nein(fehltU(v.kennung));
        if ((v.ziel === "workflow_pdf" || v.ziel === "familienbuero") && v.kennung && !d) return nein("Dorthin kann nur eine Unterlage (Kennung U…) mitgehen.");
        const buero = v.ziel === "familienbuero";
        return merke(v, { farbe: "oeffnen", rueck: false, kopf: buero ? "Übergeben · Familienbüro" : `Öffnen · ${ZIEL_NAME[v.ziel] || v.ziel}`, zeilen: [[buero ? "Geht mit" : "Unterlage", d ? dokumentTitel(d) : ""], ["Hinweis", buero ? "Eigene App, wird aufgerufen." : "Öffnet nur. Geändert wird nichts."]], knopf: buero ? "Ans Familienbüro geben" : `${ZIEL_NAME[v.ziel] || "Tool"} öffnen` },
          async () => ({ rueck: null, sprung: { ziel: v.ziel, docId: d ? d.id : null }, text: "Geöffnet" }));
      }
      if (v.art === "mail") {
        let an = v.an, bezug = "";
        if (v.kennung) { const z = k.mail.zeile(v.kennung); if (!z) return nein(`Die Kennung ${v.kennung} gibt es in diesem Gespräch nicht. Erst mit mail_suchen nachsehen.`); bezug = z.betreff || "(ohne Betreff)"; if (!an) an = mailAdresse(z.von); }
        if (an && !istAdressen(an)) return nein("Der Empfänger ist keine gültige E-Mail-Adresse. Lass das Feld leer, wenn du sie nicht kennst; die Person trägt sie dann selbst ein.");
        const anl = v.anlage ? l.dokumente.find((d) => d.id === k.unterlagen.id(v.anlage)) : null;
        if (v.anlage && !anl) return nein(`Die Unterlage ${v.anlage} gibt es nicht. Erst mit suchen nachsehen.`);
        if (anl && istGesundheit(anl) && !freigegeben.has(anl.id)) return nein("Gesundheit: diese Unterlage legt die Person selbst an.");
        if (anl && Number((anl as unknown as { sizeBytes?: number }).sizeBytes || 0) > MAIL_ANLAGE_MAX) return nein("Die Anlage ist größer als 5 MB.");
        const fertig = { ...v, an };
        merke(fertig, { farbe: "mail", rueck: false, kopf: "Vorschlag · E-Mail-Entwurf", zeilen: [["An", an], ["Betreff", v.betreff], ["Antwort auf", bezug], ["Anlage", anl ? dokumentTitel(anl) : ""], ["Text", v.text]], knopf: "Im Schreibfenster öffnen" },
          async () => ({ rueck: null, sprung: { ziel: "entwurf", an, betreff: v.betreff, text: v.text, anlage: anl ? anl.id : null }, text: "Im Schreibfenster geöffnet" }));
        return { ok: true, vorschlag: fertig };
      }
      if (v.art === "mailsenden") {
        // Zwei Stufen (Klaus 01.12. abends): Haken in der Liste UND der Tipp auf „Jetzt senden“; genau ein Versuch, nie „Alle bestätigen“.
        let an = v.an, bezug = "", konto = "";
        if (v.kennung) { const z = k.mail.zeile(v.kennung); if (!z) return nein(`Die Kennung ${v.kennung} gibt es in diesem Gespräch nicht. Erst mit mail_suchen nachsehen.`); bezug = z.betreff || "(ohne Betreff)"; konto = z.konto; if (!an) an = mailAdresse(z.von); }
        if (!an || !istAdressen(an)) return nein("Für das Senden braucht es eine gültige E-Mail-Adresse. Frag die Person danach.");
        const anl = v.anlage ? l.dokumente.find((d) => d.id === k.unterlagen.id(v.anlage)) : null;
        if (v.anlage && !anl) return nein(`Die Unterlage ${v.anlage} gibt es nicht. Erst mit suchen nachsehen.`);
        if (anl && istGesundheit(anl) && !freigegeben.has(anl.id)) return nein("Gesundheit: diese Unterlage legt die Person selbst an.");
        if (anl && Number((anl as unknown as { sizeBytes?: number }).sizeBytes || 0) > MAIL_ANLAGE_MAX) return nein("Die Anlage ist größer als 5 MB.");
        const g = mailGeraet() as unknown as PostGeraet | null;
        if (!g?.send) return nein(KEIN_POSTFACH);
        const fertig = { ...v, an };
        merke(fertig, { farbe: "rot", rueck: false, eingang: false, kopf: "Bitte um dein Go · E-Mail senden", zeilen: [["An", an], ["Betreff", v.betreff], ["Antwort auf", bezug], ["Anlage", anl ? dokumentTitel(anl) : ""], ["Text", v.text], ["Hinweis", "Gesendet wird genau dieser Text, erst nach deinem Tipp auf „Jetzt senden“."]], knopf: "Jetzt senden" },
          async () => {
            if (!werkzeugAn("mail_senden_vorschlagen", einstLesen().werkzeuge)) throw new Error("„E-Mail senden“ ist unter Einstellungen › Werkzeuge ausgeschaltet.");
            if (!konto) { const ks = (await g.accounts?.())?.items || []; konto = ks[0]?.id || ""; }
            if (!konto) throw new Error(KEIN_KONTO);
            const attachments = anl ? [await (async () => { const f = await T().dateiHinaus(anl.id); return { name: f.name, type: f.type || "application/octet-stream", data: bytesB64(new Uint8Array(await f.arrayBuffer())) }; })()] : [];
            let r: { status?: string } | undefined;
            try { r = await g.send!({ account: konto, draft: { submission: crypto.randomUUID(), to: an, cc: "", bcc: "", subject: v.betreff, text: v.text, attachments } }); }
            catch (e) { const code = String((e as { code?: string })?.code || ""); if (code === "SEND_UNCERTAIN" || code === "SENT_COPY_UNCONFIRMED") return { rueck: null, text: "Ob sie angekommen ist, ist unklar – bitte im Postfach unter „Gesendet“ nachsehen. Nicht noch einmal gesendet." }; throw new Error(mailFehler(e)); }
            return { rueck: null, text: r?.status === "sent" ? "Gesendet" : "Ob sie angekommen ist, ist unklar – bitte im Postfach unter „Gesendet“ nachsehen. Nicht noch einmal gesendet." };
          });
        return { ok: true, vorschlag: fertig };
      }
      if (v.art === "mailverschieben" || v.art === "mailpapierkorb") {
        const zeilen = v.kennungen.map((x) => ({ x, z: k.mail.zeile(x) }));
        const fehlt = zeilen.find((e) => !e.z);
        if (fehlt) return nein(`Die Kennung ${fehlt.x} gibt es in diesem Gespräch nicht. Erst mit mail_suchen nachsehen.`);
        const mails = zeilen.map((e) => e.z as MailZeile);
        const g = mailGeraet() as unknown as PostGeraet | null;
        if (!g?.folders || !g?.actions) return nein(KEIN_POSTFACH);
        const ziele: Record<string, string> = {};
        for (const konto of new Set(mails.map((m) => m.konto))) {
          let liste: Ordner[] = []; try { liste = (await g.folders({ account: konto })).items || []; } catch { liste = []; }
          const ziel = v.art === "mailpapierkorb" ? papierkorbFinden(liste) : ordnerFinden(liste, v.ordner);
          if (!ziel) return v.art === "mailpapierkorb" ? nein("Bei einem der Konten hat die App keinen Papierkorb gefunden.") : nein("Diesen Ordner gibt es im Postfach nicht (die KI legt keinen an). Vorhanden sind:", waehlbar(liste).map((f) => f.name || f.path).slice(0, 40).join(", "));
          ziele[konto] = ziel.path;
        }
        const pk = v.art === "mailpapierkorb";
        return merke(v, { farbe: pk ? "rot" : "mail", rueck: false, eingang: false, kopf: pk ? `Bitte um dein Go · ${mails.length} ${mails.length === 1 ? "Mail" : "Mails"} in den Papierkorb` : `Vorschlag · ${mails.length} ${mails.length === 1 ? "Mail" : "Mails"} verschieben nach „${v.ordner}“`,
          zeilen: [...mails.map((z, i): [string, string] => [`Mail ${i + 1}`, `${z.betreff || "(ohne Betreff)"} · ${z.von}`]), ["Hinweis", pk ? "Papierkorb beim Anbieter. Endgültig gelöscht wird nichts." : "Im Ordner, den es schon gibt; zurücklegen geht im Postfach."]], knopf: pk ? "In den Papierkorb" : "Verschieben" },
          async () => {
            if (pk && !werkzeugAn("mail_papierkorb_vorschlagen", einstLesen().werkzeuge)) throw new Error("„Mails in den Papierkorb legen“ ist unter Einstellungen › Werkzeuge ausgeschaltet.");
            const gruppen = new Map<string, MailZeile[]>(); for (const m of mails) { const key = `${m.konto}\n${m.ordner}\n${m.validity}`; gruppen.set(key, [...(gruppen.get(key) || []), m]); }
            let n = 0;
            for (const gr of gruppen.values()) { try { const r = await g.actions!({ account: gr[0].konto, folder: gr[0].ordner, validity: gr[0].validity, action: "move", uids: gr.map((m) => m.uid), target: ziele[gr[0].konto] }); n += typeof r?.done === "number" ? r.done : gr.length; } catch (e) { throw new Error(mailFehler(e)); } }
            return { rueck: null, sprung: { ziel: "postfach-neu" }, text: pk ? `${n} im Papierkorb beim Anbieter` : `${n} verschoben` };
          });
      }
      if (v.art === "mailablage") {
        const z = k.mail.zeile(v.kennung);
        if (!z) return nein(`Die Kennung ${v.kennung} gibt es in diesem Gespräch nicht. Erst mit mail_suchen nachsehen.`);
        if (mailGesundheit(z)) return nein("Gesundheit: solche Mails legt die Person selbst ab.");
        const ziel = v.bereich ? bereich(v.bereich) : "Sonstiges";
        if (!ziel) return nein("Diesen Bereich gibt es nicht. Vorhanden sind:", l.bereiche.join(", "));
        if (v.person && !person(v.person)) return nein("Diese Person gibt es in der Akte nicht. Lass das Feld person leer oder nimm einen Namen aus uebersicht.");
        const neuAkte = Boolean(v.akte && !akte(v.akte)), titel = z.betreff || "E-Mail";
        return merke(v, { farbe: "", kopf: "Vorschlag · Mail in die Akte", zeilen: [["Mail", `${titel} (.eml mit Anhängen)`], ["Von", z.von], ["Bereich", ziel], ["Akte", v.akte ? `${v.akte}${neuAkte ? " (neu)" : ""}` : ""], ["Person", v.person ? person(v.person)!.name : ""]], knopf: "Bestätigen" },
          async () => {
            const g = mailGeraet() as unknown as { original?: (o: Record<string, unknown>) => Promise<{ sourceBase64?: string }> } | null;
            if (!g?.original) throw new Error(KEIN_POSTFACH);
            let b64 = ""; try { b64 = String((await g.original({ account: z.konto, folder: z.ordner, validity: z.validity, uid: z.uid })).sourceBase64 || ""); } catch (e) { throw new Error(mailFehler(e)); }
            if (!b64) throw new Error("Die Mail ließ sich nicht holen.");
            const roh = atob(b64), bytes = new Uint8Array(roh.length); for (let i = 0; i < roh.length; i++) bytes[i] = roh.charCodeAt(i);
            const name = `${titel.replace(/[\\/:*?"<>|\n\r]+/g, " ").trim().slice(0, 80) || "E-Mail"}.eml`;
            let text = ""; try { text = (await mailTextHolen(mailGeraet()!, z)).text; } catch { text = ""; }
            const tag = z.datum > 0 ? tagVon(new Date(z.datum)) : null;
            const neu = await T().ablegen(new File([bytes], name, { type: "message/rfc822" }), { bereich: ziel, datum: tag, titel: titel.slice(0, 200), notiz: `E-Mail von ${z.von}`.slice(0, 300), text: text.slice(0, 20_000) || null });
            await zuordnung(neu.id, { person: v.person, akte: v.akte, absender: "" });
            return { rueck: async () => { await T().herausnehmen(neu.id); }, text: "Mail liegt in der Akte" };
          });
      }
      if (v.art === "mailmarkieren") {
        // Klaus 01.12. abends (Brief F9): die KI löscht nie, auch nicht nach „Bestätigen“. Die Karte öffnet nur das Postfach und
        // setzt dort – wo Private Brain das anbietet – die Haken; auf den Mülleimer tippt die Person selbst.
        const zeilen = v.kennungen.map((x) => ({ x, z: k.mail.zeile(x) }));
        const fehlt = zeilen.find((e) => !e.z);
        if (fehlt) return nein(`Die Kennung ${fehlt.x} gibt es in diesem Gespräch nicht. Erst mit mail_suchen nachsehen.`);
        const mails = zeilen.map((e) => e.z as MailZeile);
        return merke(v, { farbe: "mail", rueck: false, kopf: `Zum Löschen markieren · ${mails.length} ${mails.length === 1 ? "Mail" : "Mails"}`, zeilen: [...mails.map((z, i): [string, string] => [`Mail ${i + 1}`, `${z.betreff || "(ohne Betreff)"} · ${z.von}`]), ["Hinweis", "Gelöscht wird hier nichts. Im Postfach tippst du selbst auf den Mülleimer."]], knopf: "Im Postfach zeigen" },
          async () => ({ rueck: null, sprung: { ziel: "markieren", mails: mails.map((z) => ({ account: z.konto, folder: z.ordner, validity: z.validity, uid: z.uid })) }, text: "Im Postfach geöffnet" }));
      }
      return nein("Diesen Vorschlag kennt die App nicht.");
    };
  }

  return {
    get laeuft() { return laeuft; },
    /** Ein Auftrag: eine Frage, bis die Antwort da ist. Wirft nicht; jedes Ende steht im Ergebnis. */
    async fragen(frage: string, w: FrageWahl) {
      const e = einstLesen(), modus = modusLesen(), heute = tagVon(new Date());
      const fehler = (meldung: string) => ({ ende: "fehler" as const, antwort: "", meldung, hinweise: [] as string[], gelesen: [] as string[], gesperrt: [] as Sperre[], karten: [] as Karte[], eur: 0, eurText: eurGenau(0), tagText: eurGenau(tagLesen().eur) });
      if (laeuft) return fehler("Ein Auftrag läuft noch.");
      const s = await schluesselHolen(e.anbieter);
      if (!s.wert) return fehler(s.fehler || "Es ist noch kein Schlüssel eingetragen.");
      if (!anbieterVon(e.anbieter).eu && !e.euOk) return fehler("Der Anbieter ist noch nicht bestätigt (Einstellungen).");
      laeuft = true;
      try {
        const l = await lageLesen(), offenDoc = w.offen.docId ? l.dokumente.find((d) => d.id === w.offen.docId) || null : null, tor = await torBauen(l, true, offenDoc);
        if (!tor) return fehler("Die Maske ließ sich nicht laden. So geht nichts hinaus.");
        freigegeben.clear();
        // Was unter weiteren Freigaben ins Gespräch kam, geht nach dem Zurücknehmen nicht noch einmal mit: „offen“ → Maske, Freigabe weg, Gesundheit wieder verdeckt.
        const frei = freiLesen(), gesFrei = !gesundheitVerdecken(), enger = verlauf.length > 0 && modus === "maske" && (recht.offen || recht.frei.some((x) => !frei.some((f) => gleich(f, x)))) || verlauf.length > 0 && recht.ges && !gesFrei;
        if (enger) { verlauf = []; recht = { offen: false, frei: [], ges: false }; }
        let offenText = "";
        if (offenDoc && !istGesundheit(offenDoc)) {
          // Titel und Bereich der offenen Unterlage: mit Maske nur verdeckt – und gar nicht, wenn danach noch etwas im Klartext stünde.
          const klar = `titel: ${dokumentTitel(offenDoc)}${offenDoc.category ? ` · bereich: ${offenDoc.category}` : ""}`;
          if (modus === "maske") { const v = tor.verdecken(klar, map); if (!v.leck) { offenText = v.text; map = v.map; } } else offenText = klar;
        }
        ortJetzt = w.offen.toolName || "Startseite"; bilderJetzt = (w.bilder || []).length;
        const aus = WERKZEUG_TAFEL.filter((x) => !werkzeugAn(x.name, e.werkzeuge)).map((x) => x.titel);
        const lage = [`Datum heute: ${heute} (${wochentag(heute)})`, `geöffnet: ${w.offen.toolName}`, offenDoc ? `offene Unterlage: ${k.unterlagen.fuer(offenDoc.id)}${offenText ? ` (${offenText})` : ""}` : "", aus.length ? `ausgeschaltet (Haken unter Einstellungen › Werkzeuge): ${aus.join(", ")}` : ""].filter(Boolean).join(" · ");
        const tag = tagLesen();
        let id = "";
        const r: Ergebnis = await auftragFahren({
          bote: claudeBote(s.wert, { offen: modus === "offen" }) as never, modell: e.modell as ModellId, modus, verlauf, map, frage, lage, bilder: w.bilder || [],
          ausfuehrer: ausfuehrerBauen(l, w), tor, anweisung: anweisungPruefer(await pruefliste()),
          zuschnitt: { werkzeuge: werkzeugeAn(e.werkzeuge) }, // F12: nur Angehaktes geht an die KI
          grenzeAuftragEur: e.grenzen.jeAuftragEur, tagRestEur: Math.max(0, e.grenzen.jeTagEur - tag.eur),
          weiter: w.weiter, aufSchritt: (x: Schritt) => w.aufSchritt?.({ werkzeug: x.werkzeug }), signal: w.signal,
          vorschlagPruefen: vorschlagPruefen(l, () => id), vorschlagZahl, id: (id = `K${Date.now().toString(36).toUpperCase()}`),
        });
        if (r.ende === "fertig") recht = { offen: recht.offen || modus === "offen", frei: [...new Set([...recht.frei, ...frei])], ges: recht.ges || gesFrei };
        verlauf = r.verlauf; map = r.map; vorschlagZahl += r.vorschlaege.length;
        // Karten nur für Vorschläge, die im Ergebnis stehen (ein abgebrochener Auftrag hinterlässt keine).
        const nummern = new Set(r.vorschlaege.map((v) => v.nr));
        for (const [nr, b] of bereit) if (b.auftrag === id && !nummern.has(nr)) bereit.delete(nr);
        schreiben(TAG, tagesStandPlus(tag, r.protokoll.eur));
        protokoll.unshift({ id, zeit: Date.now(), frage, modus, modell: e.modell, ende: r.ende, eur: r.protokoll.eur, geaendert: [], schritte: r.protokoll.schritte.map((x) => ({ werkzeug: x.werkzeug, eingabe: x.eingabe, hinaus: x.hinaus })) });
        if (protokoll.length > 30) protokoll.length = 30;
        const sp = spur(r.protokoll.schritte);
        return { ende: r.ende, antwort: r.antwort, meldung: r.meldung, hinweise: enger ? ["Neu begonnen: Der frühere Teil des Gesprächs geht nicht mehr mit, weil du weniger freigegeben hast.", ...r.hinweise] : r.hinweise, gelesen: [...sp.gelesen, ...sp.mails, ...(sp.eingang ? [`Eingang (${sp.eingang})`] : []), ...(sp.kalender ? ["Kalender"] : []), ...(sp.geld ? ["Portemonnaie"] : [])], gesperrt: sp.gesperrt,
          karten: r.vorschlaege.map((v) => bereit.get(v.nr)?.karte).filter((x): x is Karte => Boolean(x)), eur: r.protokoll.eur, eurText: eurGenau(r.protokoll.eur), tagText: eurGenau(tagLesen().eur) };
      } catch (err) { return fehler(err instanceof Error ? err.message : String(err)); }
      finally { laeuft = false; }
    },
    /** Die EINE Stelle, an der sich etwas ändert – gerufen vom Tipp auf den Knopf der Karte. */
    async bestaetigen(nr: string): Promise<{ ok: true; text: string; sprung?: Sprung; karte: Karte } | { ok: false; grund: string }> {
      const b = bereit.get(nr);
      if (!b || b.karte.stand !== "offen") return { ok: false, grund: "Diesen Vorschlag gibt es nicht mehr." };
      try {
        const r = await b.tun();
        b.rueck = r.rueck; b.karte.stand = "erledigt"; b.karte.rueck = Boolean(r.rueck);
        const p = protokoll.find((x) => x.id === b.auftrag); if (p) p.geaendert.push(`${nr} bestätigt`);
        return { ok: true, text: r.text, ...(r.sprung ? { sprung: r.sprung } : {}), karte: b.karte };
      } catch (e) { return { ok: false, grund: e instanceof Error ? e.message : String(e) }; }
    },
    async zurueck(nr: string): Promise<{ ok: boolean; grund?: string }> {
      const b = bereit.get(nr);
      if (!b || b.karte.stand !== "erledigt" || !b.rueck) return { ok: false, grund: "Das lässt sich hier nicht zurücknehmen." };
      try { await b.rueck(); b.rueck = null; b.karte.stand = "offen"; b.karte.rueck = true; const p = protokoll.find((x) => x.id === b.auftrag); if (p) p.geaendert.push(`${nr} zurückgenommen`); return { ok: true }; }
      catch (e) { return { ok: false, grund: e instanceof Error ? e.message : String(e) }; }
    },
    verwerfen(nr: string) { const b = bereit.get(nr); if (b && b.karte.stand === "offen") { b.karte.stand = "verworfen"; const p = protokoll.find((x) => x.id === b.auftrag); if (p) p.geaendert.push(`${nr} verworfen`); } return b?.karte || null; },
    karte: (nr: string) => bereit.get(nr)?.karte || null,
    /** „Wer ist wer?“ – die Zuordnung dieses Gesprächs. Geht nie hinaus. */
    werIstWer() { const frei = freiLesen(); return Object.entries(map).sort(([a], [b]) => a.localeCompare(b, "de", { numeric: true })).map(([token, wert]) => ({ token, wert, frei: frei.some((f) => gleich(f, wert)) })); },
    /** „Was hat Claude gesehen?“ – genau der Text, der hinausging, je Auftrag (nur in dieser Sitzung). */
    gesehen: () => protokoll,
    /** Was hinter einem Platzhalter steht – nur für die Anzeige auf dem Gerät (Tipp auf Gelb). */
    hinter: (token: string) => map[token] || "",
    leer: () => verlauf.length === 0,
  };
}

// ── Profil: was die Maske von sich aus kennt (Personen der Akte) und was dauerhaft freigegeben ist ───────────────────────────────
async function profil() {
  const ak = await T().akten.lesen(), frei = freiLesen();
  return { personen: ak.personen.map((p, i) => ({ token: `Person ${i + 1}`, wert: p.name, frei: frei.some((f) => gleich(f, p.name)) })), frei };
}

// ── „Kopieren und einfügen“: für jede KI, ohne Netz. Derselbe Weg durch die Maske; Antwort zurück mit Rückweg-Prüfung. ─────────────
let kopieMap: Record<string, string> = {}, kopieGesendet = "";
const kopie = {
  async auftrag(text: string, mitMaske: boolean, docId: string | null = null): Promise<{ ok: true; text: string; wer: Array<[string, string]> } | { ok: false; grund: string }> {
    const klar = text.trim();
    if (!klar) return { ok: false, grund: "Der Auftrag ist leer." };
    if (!mitMaske) { kopieMap = {}; kopieGesendet = klar; return { ok: true, text: klar, wer: [] }; }
    const l = await lageLesen(), tor = await torBauen(l, false, docId ? l.dokumente.find((d) => d.id === docId) || null : null);
    if (!tor) return { ok: false, grund: "Die Maske ließ sich nicht laden. So wird nichts kopiert." };
    const v = tor.verdecken(klar, {});
    if (v.leck) return { ok: false, grund: `„${v.leck}“ ließ sich nicht verdecken. So wird nichts kopiert.` };
    if (!await fremdFrage(v.text)) return { ok: false, grund: FREMD_NEIN };
    kopieMap = v.map; kopieGesendet = v.text;
    const kopf = Object.keys(v.map).length ? "Hinweis: Namen und Nummern sind durch Platzhalter wie ⟦NAME-1⟧ ersetzt. Schreibe sie genau so wieder hin und erfinde keine neuen.\n\n" : "";
    return { ok: true, text: kopf + v.text, wer: Object.entries(v.map) };
  },
  async zurueck(antwort: string): Promise<{ text: string; hinweise: string[] }> {
    if (!Object.keys(kopieMap).length) return { text: antwort, hinweise: [] };
    const tor = await torBauen(await lageLesen(), false);
    if (!tor) return { text: antwort, hinweise: ["Die Maske ließ sich nicht laden."] };
    const r = tor.zurueck(antwort, kopieMap);
    return { text: r.text, hinweise: tor.pruefen(antwort, r.text, kopieMap, kopieGesendet) };
  },
};

const api = {
  anbieter: ANBIETER.map((a) => ({ id: a.id, name: a.name, firma: a.firma, eu: a.eu, schluesselSeite: a.schluesselSeite, modelle: a.modelle, vorgabe: a.vorgabe })),
  einst: { lesen: einstLesen, schreiben: einstSchreiben },
  /** Verbesserungen für die App: worauf der Co-Pilot reagiert, die Liste (nur auf dem Gerät) und der gebündelte Auftrag für die Bausitzung. */
  verbesserungen: { woerter: [...VERBESSERUNG_WOERTER], liste: () => verbesserungen(), loeschen: (id: string) => verbesserungWeg(id),
    async buendeln(): Promise<{ ok: true; text: string } | { ok: false; grund: string }> {
      const l = verbesserungen(); if (!l.length) return { ok: false, grund: "Es sind noch keine Verbesserungen gemerkt." };
      const tor = await torBauen(await lageLesen(), false); if (!tor) return { ok: false, grund: "Die Maske ließ sich nicht laden. So geht nichts hinaus." };
      let m: Record<string, string> = {}; const zeilen: string[] = []; let bild = 0;
      for (const [i, x] of l.entries()) { const v = tor.verdecken(x.text, m); if (v.leck) return { ok: false, grund: `„${v.leck}“ ließ sich nicht verdecken. So geht nichts hinaus.` }; m = v.map;
        const b = x.bilder ? ` (Bild ${Array.from({ length: x.bilder }, () => ++bild).join(", ")})` : "";
        zeilen.push(`${i + 1}. [${x.ort} · Fassung ${x.fassung || "?"} · ${new Date(x.zeit).toLocaleDateString("de-DE")}]${b}\n   ${v.text.replace(/\n/g, "\n   ")}`); }
      if (!await fremdFrage(zeilen.join("\n"))) return { ok: false, grund: FREMD_NEIN };
      return { ok: true, text: [`Repo Private-Akte. Verbesserungen aus der App (Co-Pilot „Mit KI arbeiten“, ${l.length} Stück). Angaben zu Personen sind verdeckt (⟦…⟧).`,
        bild ? `Die Bilder (${bild}) gebe ich dir getrennt.` : "", "", ...zeilen, "",
        "Bitte: je Punkt prüfen, Vorschau zeigen, nach meinem Ja bauen; Proben mit erfundenen Daten; nichts ausgeben ohne mein Wort."].filter((z, i) => z || i > 1).join("\n") };
    } },
  /** Werkzeugliste zum Abhaken (F12): was an ist, und der Schalter je Werkzeug. */
  werkzeuge: { liste: () => { const w = einstLesen().werkzeuge; return WERKZEUG_TAFEL.map((x) => ({ name: x.name, titel: x.titel, gruppe: x.gruppe, gruppeTitel: GRUPPEN_TITEL[x.gruppe], go: MIT_GO.has(x.name), an: werkzeugAn(x.name, w) })); },
    setzen(name: string, an: boolean) { if (WERKZEUG_TAFEL.some((x) => x.name === name)) einstSchreiben({ werkzeuge: { ...einstLesen().werkzeuge, [name]: an === true } }); } },
  /** P13: „Gesundheit verdeckt“ (ab Werk) oder „frei“ (dann durch die Maske) – derselbe Schalter wie in der Familienakte. */
  gesundheit: { verdeckt: () => gesundheitVerdecken(), setzen: (an: boolean) => gesundheitVerdeckenSetzen(an) },
  modus: { lesen: modusLesen, schreiben: (m: "maske" | "offen") => { schreiben(MODUS, m === "offen" ? "offen" : "maske"); } },
  schluessel, tag: () => tagLesen(), euro: (eur: number) => eurGenau(eur), euroGrenze: (eur: number) => eurText(eur),
  frei: { lesen: freiLesen, setzen: freiSetzen },
  profil, gespraech, kopie, uebersetzen, zielName: ZIEL_NAME,
  /** 2.28.123 (wie Familienakte app/akte-ki.ts claudeDirekt, Vorschlag DO #177): „Direkt mit Claude“ für den Datei-Organizer im Rahmen.
   *  Derselbe Schlüssel, Anbieter und dieselben Grenzen wie im ✦ (Tagesgrenze vor jeder Anfrage, Kosten danach gebucht). Der Organizer gibt nur
   *  pseudonymisierten Text hinein; VOR dem Senden prüft die Akte trotzdem selbst gegen ihr Profil (leckPruefen) – steht etwas lesbar da, oder
   *  ist das Profil leer, geht nichts hinaus. Ohne Schlüssel kommt der Grund zurück (dann nimmt der Organizer den Kopier-Weg). */
  async rahmenDirekt(): Promise<{ fragen: (auftrag: string, signal?: AbortSignal) => Promise<string> } | { grund: string }> {
    const e = einstLesen(), s = await schluesselHolen(e.anbieter);
    if (!s.wert) return { grund: s.fehler || "Kein Claude-Schlüssel eingetragen (✦ › Einstellungen)." };
    if (!anbieterVon(e.anbieter).eu && !e.euOk) return { grund: "Der Anbieter ist noch nicht bestätigt (✦ › Einstellungen)." };
    const bote = claudeBote(s.wert);
    return { fragen: async (auftrag, signal) => {
      const text = glaetten(String(auftrag || "")); // geprüft und gesendet wird derselbe Text
      const l = await T().rahmen.leckPruefen(text); if (l.leck) throw new Error(l.grund || "Nicht gesendet: die Prüfung der Akte hat etwas gefunden.");
      const g = einstLesen().grenzen, tag = tagLesen();
      if (tag.eur >= g.jeTagEur) throw new Error(`Die Tagesgrenze für Claude ist erreicht (${eurText(tag.eur)} von ${eurText(g.jeTagEur)} heute). Morgen geht es weiter – oder die Grenze unter ✦ › Einstellungen anheben.`);
      // Runde 2.28.124 (wie FA #419): Antwortgrenze 64 000, gedeckelt durch den Rest der Tagesgrenze; abgeschnitten/abgelehnt/leer → lesbarer Fehler
      const modell = einstLesen().modell, grenze = direktMaxTokens(modell, tag, g);
      const a = await bote.sende({ model: modell, max_tokens: grenze, messages: [{ role: "user", content: text }] } as never, signal) as { content?: Array<{ type: string; text?: string }>; stop_reason?: string | null; model?: string; usage?: Parameters<typeof kostenAusAntwort>[0]["usage"] };
      try { schreiben(TAG, tagesStandPlus(tagLesen(), eurVon(kostenAusAntwort(a).usd))); } catch { /* Buchen ist Beiwerk – die Antwort zählt */ }
      return direktAntwortText(a, grenze);
    } };
  },
};
export type PrivateAkteKI = typeof api;
(window as unknown as { PrivateAkteKI: PrivateAkteKI }).PrivateAkteKI = api;
