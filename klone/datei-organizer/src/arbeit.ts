import type { Datei } from "../lib/typen.ts";
import { LaufSchreiber, laufAusTeilen, type Lauf, type LaufAblage } from "./lauf.ts";
import { Notstand, notstandEinspielen, type Eingespielt } from "./notstand.ts";
import { nativerOrdner, nativGemerkt, nativPlattform } from "./quellen.ts";

/**
 * Große Ordner (Klaus 14.11.2026, Punkte A–D von docs/PLAN_GROSSE-ORDNER.md):
 * A Leistung des Geräts prüfen: starke Rechner laden große Dateien gleich ganz, sonst Stück für Stück (nur Kopf und Prüfsumme).
 * B Arbeitsordner: Klaus wählt nur das Laufwerk (SD-Karte, Festplatte, …), darin entsteht „Datei-Organizer-Arbeit“ von selbst.
 *   Seit 03.12.2026 (Plan „Ein Arbeitsplatz, zwei Fragen“): im gemeinsamen Pro-Tresor („Family_Projekt_de“), den die App am Inhalt
 *   findet oder – fehlt er – als Ordner anlegt. Ein älterer Arbeitsordner außerhalb zieht mit „In den Tresor umziehen“ um.
 *   Liste, Texte, Sortierung und der Stand der Blöcke liegen dann dort statt im App-Speicher (der beim Deinstallieren verschwindet).
 * C Schlanke Liste: im Arbeitsspeicher nur bis TEXT_IM_SPEICHER Zeichen Text je Datei; den ganzen Text langer Dokumente hält der Arbeitsordner.
 * D Speicherprüfung vor jedem Block.
 * Nur in Datei-Organizer Pro (App mit Ordnerzugriff); die Web-App (Basic) bleibt beim Speicher des Browsers.
 */
export const ARBEIT = "Datei-Organizer-Arbeit";
export const TEXT_IM_SPEICHER = 20_000;
const MB = 1024 * 1024;
/** Text wird nur bis 30 MB gelesen (lib/einlesen.ts MAX_TEXT_BYTES) – darunter muss jede Datei ganz geladen werden dürfen. */
const TEXT_GRENZE = 30 * MB;

// ---------- A Leistung ----------
/** gleichzeitig: wie viele Dateien zugleich gelesen werden (und wie viele Texterkennungen nebeneinander laufen) – Training 14.11.2026 */
export type Leistung = { stufe: "klein" | "mittel" | "stark"; block: number; vollBis: number; gleichzeitig: number; speicherGB?: number; kerne?: number };
/** Aus den Angaben des Geräts (Arbeitsspeicher in GB, Rechenkerne). Fehlt eine Angabe, gilt „mittel“. */
export function leistungAus(speicherGB?: number, kerne?: number): Leistung {
  const g = { speicherGB, kerne };
  if (speicherGB !== undefined && kerne !== undefined && speicherGB >= 8 && kerne >= 8) return { stufe: "stark", block: 100, vollBis: 256 * MB, gleichzeitig: Math.min(4, Math.max(2, Math.floor(kerne / 3))), ...g };
  if ((speicherGB !== undefined && speicherGB <= 3) || (kerne !== undefined && kerne <= 4)) return { stufe: "klein", block: 25, vollBis: TEXT_GRENZE, gleichzeitig: 1, ...g };
  return { stufe: "mittel", block: 50, vollBis: 64 * MB, gleichzeitig: 2, ...g };
}
export function leistungMessen(): Leistung {
  const n = typeof navigator !== "undefined" ? (navigator as Navigator & { deviceMemory?: number }) : undefined;
  return leistungAus(n?.deviceMemory, n?.hardwareConcurrency || undefined);
}
export const leistungText = (l: Leistung) =>
  `${l.stufe === "stark" ? "Starkes Gerät" : l.stufe === "klein" ? "Kleines Gerät" : "Gerät mittel"}: Blöcke zu ${l.block}, Dateien bis ${Math.round(l.vollBis / MB)} MB ganz laden, größere Stück für Stück, ${l.gleichzeitig === 1 ? "eine Datei" : `${l.gleichzeitig} Dateien`} zugleich lesen`;

// ---------- D Speicher ----------
export const RESERVE = 50 * MB;
/** Was ein Block ungefähr braucht: Texte und Liste sind viel kleiner als die Dateien; gerechnet mit höchstens 1 MB je Datei, doppelt, plus Reserve. */
export const blockBedarf = (groessen: number[]) => RESERVE + 2 * groessen.reduce((s, g) => s + Math.min(g || 0, MB), 0);
export type SpeicherStand = { frei: number | null; wo: string };
/** null = nicht gemessen (das Gerät sagt es nicht): dann wird weitergelesen, die Meldung sagt „nicht gemessen“. */
export const speicherReicht = (frei: number | null, noetig: number) => frei === null || frei < 0 || frei >= noetig;
export const mbText = (b: number) => b >= 10 * 1024 * MB ? `${Math.round(b / (1024 * MB))} GB` : b >= 1024 * MB ? `${(b / (1024 * MB)).toLocaleString("de-DE", { maximumFractionDigits: 1 })} GB` : `${Math.max(1, Math.round(b / MB))} MB`;

// ---------- B Arbeitsordner ----------
/** ort: tresor = im Pro-Tresor, family = in „Family_Projekt_de“ (noch ohne Tresor), frei/fehlt = woanders (älterer Stand). */
export type Arbeitsordner = { id: string; name: string; pfad: string; ort?: "tresor" | "family" | "frei"; datentraeger?: string };
export const FAMILY = "Family_Projekt_de";
/** Liegt der Arbeitsordner am festen Arbeitsplatz (im Pro-Tresor bzw. in „Family_Projekt_de“)? Ältere Stände ohne Angabe: nein. */
export const amArbeitsplatz = (a: Arbeitsordner | null) => !!a && (a.ort === "tresor" || a.ort === "family");
const MERKER = "do_arbeitsordner_v1";
export const arbeitMoeglich = () => { const p = nativerOrdner(); return !!(p?.arbeitsordner && p.wiederOeffnen); };
export function arbeitGemerkt(): Arbeitsordner | null {
  try { const a = JSON.parse(localStorage.getItem(MERKER) || "null"); return a && typeof a.id === "string" && typeof a.name === "string" ? a : null; } catch { return null; }
}
function arbeitMerken(a: Arbeitsordner | null) { try { if (a) localStorage.setItem(MERKER, JSON.stringify(a)); else localStorage.removeItem(MERKER); } catch { /* ohne Merker: nur diese Sitzung */ } }
export const arbeitAnzeige = (a: Arbeitsordner) => `${a.name}/${a.pfad || ARBEIT}`.replace(/\/\/+/g, "/");

const FEHLER: Record<string, string> = {
  DO_TRESOR_ORDNER: "Das ist der Pro-Tresor – das Backup gehört auf einen anderen Datenträger (USB-Stick, SSD, zweite Karte).",
  DO_TRESOR_UNTERORDNER: "Das ist ein Ordner im Pro-Tresor. Bitte den Speicher selbst wählen (z. B. die SD-Karte) – den Platz darin findet die App.",
  DO_TRESOR_MEHRERE: "Auf diesem Speicher liegen mehrere Pro-Tresore. Bitte den Ordner des gewünschten Tresors selbst wählen.",
  DO_UMZUG_ZIEL_BELEGT: "Am neuen Platz liegt schon ein anderer Stand. Nichts wurde überschrieben; der Arbeitsordner bleibt, wo er ist.",
  DO_UMZUG_PRUEFUNG: "Die Kopie am neuen Platz stimmt nicht mit dem Original überein (Speicher voll oder Karte gestört). Der Arbeitsordner bleibt, wo er ist.",
  DO_FREIGABE_FEHLT: "Der Arbeitsordner ist nicht erreichbar (Karte entfernt oder Freigabe weg). Bitte die Karte einstecken oder das Laufwerk neu wählen.",
  DO_SCHREIBEN_FEHLT: "In diesem Laufwerk darf die App nichts anlegen. Bitte ein anderes wählen.",
};
export const arbeitFehler = (e: unknown) => { const c = (e as { code?: string; message?: string })?.code || (e as Error)?.message || ""; return FEHLER[c] || `Arbeitsordner: ${c || "unbekannter Fehler"}`; };

/** Speicher wählen → den festen Arbeitsplatz darin finden oder anlegen (nichts merken). Abbrechen → null. */
async function platzWaehlen(): Promise<{ a: Arbeitsordner; token: string } | null> {
  const p = nativerOrdner();
  if (!p?.arbeitsordner) throw new Error("Diese Fassung kann keinen Arbeitsordner anlegen.");
  const titel = nativPlattform() === "windows" ? "Wo arbeitest du? Speicher wählen (z. B. D:\\)" : "Wo arbeitest du? Speicher wählen (SD-Karte oder Gerätespeicher)";
  const r = await p.ordnerWaehlen({ titel, fest: true });
  if (r.cancelled || !r.token) return null;
  const a = await p.arbeitsordner({ token: r.token });
  const id = r.id || (await nativGemerkt()).find((g) => g.name === r.name)?.id || "";
  if (!id) throw new Error("Das Laufwerk lässt sich nicht dauerhaft merken. Bitte ein anderes wählen.");
  return { a: { id, name: r.name || "Laufwerk", pfad: a.pfad, ort: a.ort || "frei", ...(r.datentraeger ? { datentraeger: r.datentraeger } : {}) }, token: r.token };
}
/** „Wo arbeitest du?“ – Speicher wählen → Arbeitsplatz im Pro-Tresor (bzw. „Family_Projekt_de“) anlegen oder den vorhandenen nehmen. */
export async function arbeitWaehlen(): Promise<{ a: Arbeitsordner; st: Awaited<ReturnType<ArbeitSpeicher["laden"]>>; speicher: ArbeitSpeicher } | null> {
  const w = await platzWaehlen(); if (!w) return null;
  const vorher = verbindung; verbindung = { id: w.a.id, token: w.token };
  // 0.4.50: erst lesen, dann umstellen. Lässt sich der dort liegende Stand nicht lesen, bleibt alles, wie es ist (vorher wurde er überschrieben).
  const speicher = new ArbeitSpeicher(w.a);
  let st; try { st = await speicher.laden(); } catch (e) { verbindung = vorher; throw e; }
  arbeitMerken(w.a);
  return { a: w.a, st, speicher };
}
// 0.4.50: Arbeitsordner, dessen Liste beim Start nicht zu lesen war. Solange er offen ist, räumt nichts Gerätekopien oder Briefe weg –
// auch nicht, wenn inzwischen ein anderer Arbeitsordner gewählt wurde. Erledigt, sobald er wieder gelesen ist, oder mit „Leeren“.
const GETRENNT = "do-arbeit-getrennt";
/** Speicher und Platz darin: nach „In den Tresor umziehen“ ist es dieselbe Karte, aber ein anderer Ordner. */
export const arbeitKennung = (a: Arbeitsordner) => `${a.id}|${a.pfad || ARBEIT}`;
export const arbeitGetrennt = (): string => { try { return JSON.parse(localStorage.getItem(GETRENNT) || "null")?.name || ""; } catch { return ""; } };
export function arbeitGetrenntMerken(a: Arbeitsordner) { try { if (!arbeitGetrennt()) localStorage.setItem(GETRENNT, JSON.stringify({ k: arbeitKennung(a), name: arbeitAnzeige(a) })); } catch { /* ohne Speicher nichts zu merken */ } }
/** `a` = wieder gelesen (nur dieser ist erledigt); ohne `a` = „Leeren“. */
export function arbeitGetrenntWeg(a?: Arbeitsordner) { try { if (!a || JSON.parse(localStorage.getItem(GETRENNT) || "null")?.k === arbeitKennung(a)) localStorage.removeItem(GETRENNT); } catch { /* nichts gemerkt */ } }

/**
 * „In den Tresor umziehen“ (Plan „Ein Arbeitsplatz“, Schritt 2): Speicher wählen, alles aus dem alten Arbeitsordner an den neuen Platz
 * kopieren, jede Datei prüfen (Prüfsumme bzw. zurücklesen) – erst dann umstellen. Der alte Ordner bleibt, bis der Nutzer ihn selbst löscht.
 * Liegt am neuen Platz schon ein anderer Stand, wird nichts überschrieben. Ergebnis: neuer Arbeitsordner und Zahl der Dateien; null = abgebrochen.
 */
export async function arbeitUmziehen(alt: Arbeitsordner): Promise<{ a: Arbeitsordner; dateien: number } | null> {
  const w = await platzWaehlen(); if (!w) return null;
  const neu = w.a;
  if (neu.id === alt.id && (neu.pfad || ARBEIT) === (alt.pfad || ARBEIT)) { arbeitMerken(neu); verbindung = { id: neu.id, token: w.token }; return { a: neu, dateien: 0 }; }
  const quelle = await inhalt(alt);
  const ziel = await inhalt(neu);
  if (ziel.has("stand.json")) {
    const gleich = ziel.get("stand.json") === quelle.get("stand.json") && (await pruefsummeVon(neu, "stand.json")) === (await pruefsummeVon(alt, "stand.json"));
    if (!gleich) throw Object.assign(new Error("DO_UMZUG_ZIEL_BELEGT"), { code: "DO_UMZUG_ZIEL_BELEGT" });
  }
  // stand.json zuletzt: ein abgebrochener Umzug hinterlässt am neuen Platz keinen gültigen Stand.
  const namen = [...quelle.keys()].sort((x, y) => (x === "stand.json" ? 1 : y === "stand.json" ? -1 : x.localeCompare(y)));
  for (const n of namen) {
    const b = await bytesLesen(alt, n, quelle.get(n)!);
    const sha = await bytesSchreiben(neu, n, b);
    if (sha !== (await shaHex(b)) || (await pruefsummeVon(neu, n)) !== sha) throw Object.assign(new Error("DO_UMZUG_PRUEFUNG"), { code: "DO_UMZUG_PRUEFUNG" });
  }
  arbeitMerken(neu);
  return { a: neu, dateien: namen.length };
}
/**
 * 0.4.52: bis 0.4.50 schrieb die App nach „In den Tresor umziehen“ auf derselben Karte bis zum Neustart weiter in den ALTEN Ordner. Liegt dort ein Stand,
 * wird er hier gelesen (nur gelesen). null = es gibt keinen anderen Ordner auf dieser Karte.
 */
export async function alterOrdnerLesen(a: Arbeitsordner): Promise<{ a: Arbeitsordner; st: ArbeitStand & { dateien: Datei[] } } | null> {
  for (const pfad of [ARBEIT, `${FAMILY}/${ARBEIT}`]) {
    if (pfad === (a.pfad || ARBEIT)) continue;
    try { const alt = { ...a, pfad }, st = await new ArbeitSpeicher(alt).vonDerKarte(); if (st) return { a: alt, st }; } catch { /* Ordner gibt es nicht oder er ist unvollständig */ }
  }
  return null;
}
/** Dateien mit langen Texten aus dem alten in den jetzigen Arbeitsordner kopieren (der alte bleibt). */
export async function texteUebernehmen(von: Arbeitsordner, nach: Arbeitsordner, namen: string[]): Promise<void> {
  const da = await inhalt(von), dort = await inhalt(nach);
  for (const n of new Set(namen)) if (da.has(n) && !dort.has(n)) await bytesSchreiben(nach, n, await bytesLesen(von, n, da.get(n)!));
}
export function arbeitVergessen() { arbeitMerken(null); verbindung = null; }

let verbindung: { id: string; token: string } | null = null;
async function token(a: Arbeitsordner): Promise<string> {
  if (verbindung?.id === a.id) return verbindung.token;
  const p = nativerOrdner();
  if (!p?.wiederOeffnen) throw Object.assign(new Error("DO_FREIGABE_FEHLT"), { code: "DO_FREIGABE_FEHLT" });
  const r = await p.wiederOeffnen({ id: a.id });
  verbindung = { id: a.id, token: r.token };
  return r.token;
}
const pfadIn = (a: Arbeitsordner, name: string) => (a.pfad ? `${a.pfad}/${name}` : name);
const STUECK = 1024 * 1024;
const b64 = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const ausB64 = (s: string) => { const bin = atob(s); const o = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i); return o; };

export async function arbeitFrei(a: Arbeitsordner): Promise<number | null> {
  const p = nativerOrdner();
  if (!p?.speicherFrei) return null;
  try { const f = (await p.speicherFrei({ token: await token(a) })).frei; return typeof f === "number" && f >= 0 ? f : null; } catch { return null; }
}
/** Schreibt Bytes in den Arbeitsordner; Antwort = SHA-256 dessen, was angekommen ist (von der App am Ort gerechnet). */
async function bytesSchreiben(a: Arbeitsordner, name: string, bytes: Uint8Array): Promise<string> {
  const p = nativerOrdner()!; const t = await token(a);
  const { id } = await p.dateiBeginn({ token: t, pfad: pfadIn(a, name) });
  for (let off = 0; off < bytes.length; off += STUECK) await p.dateiAnhaengen({ id, offset: off, data: b64(bytes.subarray(off, off + STUECK)) });
  return (await p.dateiFertig({ id, size: bytes.length })).sha256;
}
async function bytesLesen(a: Arbeitsordner, name: string, g: number): Promise<Uint8Array> {
  const p = nativerOrdner()!; const t = await token(a);
  const alles = new Uint8Array(g); let k = 0;
  for (let off = 0; off < g; off += STUECK) { const x = ausB64((await p.dateiLesen({ token: t, pfad: pfadIn(a, name), offset: off, laenge: Math.min(STUECK, g - off) })).data); alles.set(x.subarray(0, Math.min(x.length, g - k)), k); k += x.length; }
  return alles.subarray(0, Math.min(k, g));
}
const shaHex = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b as BufferSource))].map((x) => x.toString(16).padStart(2, "0")).join("");
/** Prüfsumme einer Datei im Arbeitsordner: am Ort (App), sonst über die gelesenen Bytes. */
async function pruefsummeVon(a: Arbeitsordner, name: string): Promise<string> {
  const p = nativerOrdner()!; const t = await token(a);
  if (p.pruefsumme) return (await p.pruefsumme({ token: t, pfad: pfadIn(a, name) })).sha256;
  return shaHex(await bytesLesen(a, name, (await inhalt(a)).get(name) ?? 0));
}
export async function jsonSchreiben(a: Arbeitsordner, name: string, wert: unknown) {
  await bytesSchreiben(a, name, new TextEncoder().encode(JSON.stringify(wert)));
}
/** Liste der Dateien im Arbeitsordner (Name → Größe). */
async function inhalt(a: Arbeitsordner): Promise<Map<string, number>> {
  const p = nativerOrdner()!; const t = await token(a);
  return new Map((await p.ordnerListe({ token: t, pfad: a.pfad })).eintraege.filter((e) => e.art === "datei").map((e) => [e.name, e.groesse]));
}
export async function jsonLesen<T>(a: Arbeitsordner, name: string, groesse?: number): Promise<T | null> {
  const g = groesse ?? (await inhalt(a)).get(name);
  if (g === undefined) return null;
  return JSON.parse(new TextDecoder().decode(await bytesLesen(a, name, g))) as T;
}

// ---------- Speichern in Teilen (stand.json + liste-NNNN.json + texte-NNNN.json) ----------
export const TEIL = 1000;
const nr = (i: number) => String(i + 1).padStart(4, "0");
export type ArbeitStand = { fassung: 1; ordnerName: string; quelle: string; stufe: number; verlauf: unknown[]; regeln: unknown[]; zeit: string; teile: number; anzahl: number;
  /** Pfad → Datei im Arbeitsordner mit dem ganzen Text (nur lange Dokumente, C). */
  langeTexte?: Record<string, string> };
export type ArbeitBild = Omit<ArbeitStand, "teile" | "anzahl" | "fassung"> & { dateien: Datei[] };
/** C: Text im Arbeitsspeicher kürzen; den ganzen Text eines langen Dokuments gibt diese Funktion zurück, damit er in den Arbeitsordner kommt. */
export function schlank(d: Datei): { d: Datei; lang?: string } {
  if (!d.volltext || d.volltext.length <= TEXT_IM_SPEICHER) return { d };
  return { d: { ...d, volltext: d.volltext.slice(0, TEXT_IM_SPEICHER) }, lang: d.volltext };
}
/** Schreibt nur die Teile, die sich seit dem letzten Mal geändert haben (Vergleich über einen Fingerabdruck des Textes). */
export class ArbeitSpeicher {
  private zuletzt = new Map<string, string>();
  private kette: Promise<unknown> = Promise.resolve();
  private wartend: ArbeitBild | null = null;
  /** Was noch nicht bestätigt auf der Karte steht, liegt sofort hier (src/notstand.ts). */
  private readonly notstand: Notstand;
  constructor(readonly a: Arbeitsordner) { this.notstand = new Notstand(arbeitKennung(a), TEIL); }
  private static abdruck(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return `${s.length}:${h >>> 0}`; }
  private async wennAnders(name: string, wert: unknown) {
    const text = JSON.stringify(wert), ab = ArbeitSpeicher.abdruck(text);
    if (this.zuletzt.get(name) === ab) return false;
    this.zuletzt.delete(name); // bricht das Schreiben ab, ist unbekannt, was dort liegt
    await jsonSchreiben(this.a, name, wert); this.zuletzt.set(name, ab); return true;
  }
  /** Änderung sofort im App-Speicher sichern, bevor sie auf die Karte geht. false = ging nicht, dann gleich `speichern`. */
  vormerken(z: ArbeitBild): Promise<boolean> { return this.notstand.merken(z); }
  /** Immer nur ein Schreiben zur Zeit, der neueste Stand zuletzt (bis 0.4.50 konnten sich zwei überholen – dann lag der ältere auf der Karte). */
  speichern(z: ArbeitBild): Promise<number> {
    this.wartend = z;
    const lauf = this.kette.then(async () => { const x = this.wartend; this.wartend = null; return x ? this.schreiben(x) : 0; });
    this.kette = lauf.catch(() => {});
    return lauf;
  }
  private async schreiben(z: ArbeitBild): Promise<number> {
    let geschrieben = 0;
    await this.notstand.beginnt(z);
    const teile = Math.ceil(z.dateien.length / TEIL);
    for (let i = 0; i < teile; i++) if (await this.wennAnders(`liste-${nr(i)}.json`, z.dateien.slice(i * TEIL, (i + 1) * TEIL))) geschrieben++;
    const { dateien, ...rest } = z;
    if (await this.wennAnders("stand.json", { ...rest, fassung: 1, teile, anzahl: dateien.length })) geschrieben++;
    await this.notstand.fertig(z);
    return geschrieben;
  }
  /** Stand der Karte samt dem, was beim letzten Mal nicht mehr dorthin kam. */
  async laden(): Promise<(ArbeitStand & { dateien: Datei[]; eingespielt?: Eingespielt }) | null> {
    const st = await this.vonDerKarte(); this.notstand.gelesen(st);
    const { st: neu, eingespielt } = notstandEinspielen(st, await this.notstand.lesen());
    return eingespielt ? { ...neu, eingespielt } as ArbeitStand & { dateien: Datei[]; eingespielt: Eingespielt } : st;
  }
  /** Nur was auf der Karte steht (ohne Notstand). */
  async vonDerKarte(): Promise<(ArbeitStand & { dateien: Datei[] }) | null> {
    const da = await inhalt(this.a);
    const st = da.has("stand.json") ? await jsonLesen<ArbeitStand>(this.a, "stand.json", da.get("stand.json")) : null;
    if (!st) return null;
    const dateien: Datei[] = [];
    for (let i = 0; i < st.teile; i++) {
      const n = `liste-${nr(i)}.json`;
      const t = da.has(n) ? await jsonLesen<Datei[]>(this.a, n, da.get(n)) : null;
      if (!t) throw new Error(`Arbeitsordner unvollständig: ${n} fehlt.`);
      this.zuletzt.set(n, ArbeitSpeicher.abdruck(JSON.stringify(t)));
      dateien.push(...t);
    }
    this.zuletzt.set("stand.json", ArbeitSpeicher.abdruck(JSON.stringify(st)));
    return { ...st, dateien };
  }
  /** Lange Texte eines Blocks ablegen (C). Gibt den Dateinamen zurück (eindeutig je Block, nichts wird überschrieben). */
  async texte(texte: Record<string, string>): Promise<string> {
    const name = `texte-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}.json`;
    await jsonSchreiben(this.a, name, texte);
    return name;
  }
  // Stand des Einlesens (Blöcke, Weitermachen): lauf.json (Kopf) + lauf-d-NNNN.json/lauf-e-NNNN.json (src/lauf.ts, LaufSchreiber).
  // Seit Block 1 (14.11.2026) wird je Block nur der neue Teil geschrieben; vorher wurde jeder Teil neu in Text verwandelt und verglichen.
  private schreiber: LaufSchreiber | null = null;
  private laufAblage(): LaufAblage {
    return { schreiben: (n, w) => jsonSchreiben(this.a, `${n}.json`, n === "lauf" ? { ...(w as object), aktiv: true } : w),
      lesen: async (n) => { const x = await jsonLesen<Record<string, unknown>>(this.a, `${n}.json`); return n === "lauf" && !x?.aktiv ? null : x; } };
  }
  laufNeuBeginnen() { this.schreiber = null; }
  async laufSpeichern(l: Lauf) { this.schreiber ??= new LaufSchreiber(this.laufAblage()); await this.schreiber.merken(l); }
  async laufLaden<L>(): Promise<L | null> {
    const da = await inhalt(this.a);
    const meta = da.has("lauf.json") ? await jsonLesen<Record<string, unknown> & { aktiv?: boolean; teile?: number; erledigtTeile?: number }>(this.a, "lauf.json", da.get("lauf.json")) : null;
    if (!meta?.aktiv) return null;
    if (typeof meta.erledigtTeile === "number") return await laufAusTeilen(this.laufAblage()) as L | null;
    // alter Stand (bis 0.4.3): erledigt im Kopf, Dateien in lauf-NNNN.json
    const dateien: Datei[] = [];
    for (let i = 0; i < (meta.teile || 0); i++) { const n = `lauf-${nr(i)}.json`; const t = da.has(n) ? await jsonLesen<Datei[]>(this.a, n, da.get(n)) : null; if (!t) return null; dateien.push(...t); }
    const { aktiv, teile, ...rest } = meta; void aktiv; void teile;
    return { ...rest, dateien } as L;
  }
  /** Nichts wird gelöscht: der Lauf wird nur als beendet markiert. */
  async laufEnde() { this.schreiber = null; await jsonSchreiben(this.a, "lauf.json", { aktiv: false }); }

  async langerText(datei: string, pfad: string): Promise<string | null> {
    const t = await jsonLesen<Record<string, string>>(this.a, datei);
    return t?.[pfad] ?? null;
  }
}
