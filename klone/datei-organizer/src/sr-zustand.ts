/**
 * Spracherkennung auf dem Gerät (Whisper) neben der Erkennung, die das Mikrofon schon hat (Nachtsitzung 01.12.2026, Bauregel Sage
 * docs/BAUREGEL_WHISPER_ABLAGE.md, Vorbild Mein Mixarium neu/spracherkennung.mjs). Rechnungen, Laden und Ablage kommen byte-gleich aus
 * dem Sprachkern (lib/sprachkern/, Pin, tools/sprachkern-nachziehen.mjs); hier steht nur der Zustand der App:
 *  - Wahl (Google ab Werk oder „Auf dem Gerät“, Stufe, je Sprache) in localStorage `do-erkennung`,
 *  - welche Stufe da ist (gemessen beim Start und nach Laden/Löschen; als Merker, damit das Mikrofon schon beim ersten Zeichnen weiß, ob
 *    es einen Weg gibt),
 *  - die gemeinsame Ablage (nur Datei-Organizer Pro unter Android, Plugin „ModellAblage“).
 * „Google“ heißt hier: der Weg, den das Mikrofon der App schon hat (Basic: Spracherkennung des Browsers; Pro unter Android: Androids
 * Sprachfenster über ProSpeech).
 * Nicht da: im Rahmen einer anderen App (DO_RAHMEN bzw. FamilienakteDiktat – dort hört die Hülle) und unter Windows (kein Mikrofon,
 * benannte Grenze in CLAUDE.md).
 */
import { STUFEN_FOLGE, stufeDa, belegt, ABLAGE, wegFuer, type Stufe, type Wahl } from "../lib/sprachkern/spracherkennung.mjs";
import { nativAndroid, paket, vorhanden, geladenVon, paketGroesse, weiterNachStart, WHISPER_ORDNER, type Nativ } from "../lib/sprachkern/modellablage.mjs";
import { rahmen } from "./rahmen.ts";
import { androidMoeglich } from "../lib/sprache/android-diktat.ts";

/** Name der App in LIESMICH.txt der gemeinsamen Ablage. */
export const APP_ABLAGE_NAME = "Datei-Organizer Pro";
/** Merker „weiter nach der Mikrofon-Erlaubnis“ (modellablage.mjs mikroErlaubnis/weiterNachStart). */
export const WEITER_SCHLUESSEL = "do-sr-weiter";
const WAHL = "do-erkennung", DA = "do-erkennung-da";

/** Baut Android die App bei der Mikrofon-Erlaubnis neu auf, geht es danach an derselben Stelle weiter (Einstellungen, Testfeld offen). */
export const srWeiter: { wo: string } | null = (() => {
  try { const w = typeof localStorage !== "undefined" ? weiterNachStart({ schluessel: WEITER_SCHLUESSEL }) : null; if (w) location.hash = "einstellungen"; return w; } catch { return null; }
})();

export type SrWahl = Required<Pick<Wahl, "weg" | "stufe">> & { jeSprache: Record<string, "google" | "geraet"> };
export const sr = {
  da: { klein: false, mittel: false, gross: false } as Record<Stufe, boolean>,
  platz: {} as Partial<Record<Stufe, number>>,
  ablage: { gewaehlt: false, ort: "", von: {} as Partial<Record<Stufe, string>> },
  nativ: null as Nativ | null,
};
const hoerer = new Set<() => void>();
export const srAbo = (f: () => void) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
export const srMelden = () => { for (const f of hoerer) try { f(); } catch { /* Anzeige */ } };

export function srWahl(): SrWahl {
  let w: Partial<SrWahl> = {};
  try { w = JSON.parse(localStorage.getItem(WAHL) || "{}") || {}; } catch { /* ab Werk */ }
  return { weg: w.weg === "geraet" ? "geraet" : "google", stufe: STUFEN_FOLGE.includes(w.stufe as Stufe) ? (w.stufe as Stufe) : "mittel", jeSprache: w.jeSprache && typeof w.jeSprache === "object" ? w.jeSprache : {} };
}
export function srWahlSetzen(w: SrWahl) { try { localStorage.setItem(WAHL, JSON.stringify(w)); } catch { /* nur diese Sitzung */ } srMelden(); }
function daGemerkt(): Record<Stufe, boolean> { try { const d = JSON.parse(localStorage.getItem(DA) || "{}"); return { klein: !!d.klein, mittel: !!d.mittel, gross: !!d.gross }; } catch { return { klein: false, mittel: false, gross: false }; } }
sr.da = daGemerkt();

/** Gibt es die Gruppe „Spracherkennung“ hier? Nicht im Rahmen (dort hört die Hülle), nicht unter Windows (kein Mikrofon). */
export function srHier(w: Window & { FamilienakteDiktat?: unknown; Capacitor?: { getPlatform?: () => string } } = window): boolean {
  if (rahmen()) return false;
  try { const o = w.parent as typeof w; if (o && o !== w && o.FamilienakteDiktat) return false; } catch { /* fremder Rahmen */ }
  return (w.Capacitor?.getPlatform?.() || "web") !== "windows";
}
/* ---------- Erkennung „Android“ (Klaus 03.12.2026, Stand wie Familienakte; Bausteine lib/sprache/ aus dem Familienbüro, Pin) ----------
 * Androids Erkennung ohne Fenster: hört, bis noch einmal getippt wird, Pausen erlaubt, nimmt das gewählte Mikrofon (auch Bluetooth).
 * Nur in der Android-App. Die Wahl steht in einem eigenen Schlüssel neben der Wahl des Sprachkerns (der kennt nur google/geraet);
 * ab Werk an, sobald die App sie kann. „Auf dem Gerät“ geht vor. */
const ANDROID = "do-android-diktat";
export const srAndroidMoeglich = (w: Window = window) => srHier(w as Parameters<typeof srHier>[0]) && androidMoeglich(w);
export function srAndroidGewaehlt(): boolean { try { return localStorage.getItem(ANDROID) !== "aus"; } catch { return true; } }
export function srAndroidWaehlen(an: boolean) { try { localStorage.setItem(ANDROID, an ? "an" : "aus"); } catch { /* nur diese Sitzung */ } srMelden(); }
/** Hört das Mikrofon (ohne Whisper) über „Android“? */
export const srAndroidAktiv = (w: Window = window) => srAndroidMoeglich(w) && srAndroidGewaehlt();
/** Gewählte Erkennung, wie sie die Chips zeigen. */
export const srErkennung = (w: Window = window): "google" | "android" | "geraet" => (srWahl().weg === "geraet" ? "geraet" : srAndroidAktiv(w) ? "android" : "google");

export const srIrgendeine = () => STUFEN_FOLGE.some((x) => sr.da[x]);
/** Stufe, mit der das Mikrofon in Sprache `sprache` auf dem Gerät erkennt – oder null (dann der gewohnte Weg). */
export function srGeraetStufe(sprache: string): Stufe | null {
  if (!srHier()) return null;
  const w = srWahl();
  return wegFuer(sprache, w, !!sr.da[w.stufe]) === "geraet" ? w.stufe : null;
}

/** Stand lesen (beim Start und nach Laden/Löschen/Ablage): Ablage, welche Stufe da ist, Platz. */
export async function srStand(): Promise<void> {
  if (!srHier()) return;
  sr.nativ = nativAndroid();
  const nativ = sr.nativ;
  if (nativ) { try { const s = await nativ.stand(); sr.ablage.gewaehlt = !!s.gewaehlt; sr.ablage.ort = s.ort || ""; } catch { sr.ablage.gewaehlt = false; } }
  ABLAGE.basis = nativ && sr.ablage.gewaehlt ? nativ.url(WHISPER_ORDNER) + "/" : ""; ABLAGE.unter = {}; ABLAGE.groesse = {};
  if (nativ && sr.ablage.gewaehlt) for (const x of STUFEN_FOLGE) {
    const p = paket(x);
    try { if ((await vorhanden(nativ, p)) === "ja") { ABLAGE.unter[x] = p.unter; ABLAGE.groesse[x] = paketGroesse(p); sr.ablage.von[x] = await geladenVon(nativ, p); } } catch { /* Ordner nicht lesbar */ }
  }
  for (const x of STUFEN_FOLGE) { sr.da[x] = await stufeDa(x); sr.platz[x] = sr.da[x] ? await belegt(x) : 0; }
  try { localStorage.setItem(DA, JSON.stringify(sr.da)); } catch { /* Merker ist Kür */ }
  const w = srWahl();
  if (w.weg === "geraet" && !sr.da[w.stufe]) { const ers = STUFEN_FOLGE.find((x) => sr.da[x]); if (ers) w.stufe = ers; else w.weg = "google"; srWahlSetzen(w); }
  srMelden();
}

/* ---------- „Modell arbeitet“: drei drehende Punkte mit laufender Zeit, ohne Neuzeichnen (Vorbild Mixarium denkt()) ---------- */
const DENK = new Map<string, { text: string; seit: number }>();
let denkUhr: ReturnType<typeof setInterval> | null = null;
/** anker: CSS-Wahl des Felds, NACH dem die Zeile steht. Leerer Text nimmt sie weg. */
export function denkt(anker: string, text: string) {
  if (!text) DENK.delete(anker); else DENK.set(anker, { text, seit: DENK.get(anker)?.seit || Date.now() });
  denkTakt();
  if (DENK.size && !denkUhr) denkUhr = setInterval(denkTakt, 500);
  if (!DENK.size && denkUhr) { clearInterval(denkUhr); denkUhr = null; }
}
function denkTakt() {
  document.querySelectorAll<HTMLElement>(".denkt").forEach((el) => { if (!DENK.has(el.dataset.anker || "")) el.remove(); });
  for (const [anker, d] of DENK) {
    const ort = document.querySelector(anker); if (!ort) continue;
    let el = [...document.querySelectorAll<HTMLElement>(".denkt")].find((x) => x.dataset.anker === anker);
    if (!el || el.previousElementSibling !== ort) {
      el?.remove(); el = document.createElement("div"); el.className = "denkt"; el.dataset.anker = anker; el.setAttribute("role", "status");
      el.innerHTML = '<i class="punkte" aria-hidden="true"><b></b><b></b><b></b></i><span></span>'; ort.after(el);
    }
    (el.lastChild as HTMLElement).textContent = `${d.text} ${Math.floor((Date.now() - d.seit) / 1000)} s`;
  }
}
