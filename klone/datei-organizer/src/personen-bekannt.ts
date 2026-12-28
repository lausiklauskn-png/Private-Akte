// 0.4.52 (HS5 22.12.2026, Fund der Privaten Akte, Datenschutz): Personen, die der Organizer schon kennt, gibt er der Maske mit – die Maske allein erkennt einen
// Namen nur an Anrede, Feldwort oder als Wortpaar („jörg müller zahlt“, „Müller war da“ blieben lesbar). Quellen: Personen der Akte über den Rahmen
// (`DO_RAHMEN.haushalt`), du selbst (`DO_RAHMEN.ich`) und sichere volle Namen im Feld „betrifft“. Nur im Speicher, nichts davon geht hinaus.
import { ichJetzt, ichSetzen } from "../lib/ich.ts";
import { istStopp } from "../lib/maske/namensmuster.ts";
import { rahmen } from "./rahmen.ts";
import { haushaltSetzen } from "../lib/siebe.ts";
import { schreibweisen, schreibweisenEigene, type Haushalt } from "../lib/personen.ts";
import type { Datei } from "../lib/typen.ts";

let akteHaushalt: Haushalt | null = null;
/** Haushalt aus der Akte: für die Siebe (Kern) und für die Maske. */
export function haushaltMerken(h: Haushalt | null | undefined) { akteHaushalt = h && Array.isArray(h.personen) ? h : null; haushaltSetzen(h); }
/** Vor JEDEM Auftrag frisch aus der Akte: beim Start ist sie oft noch nicht geladen (`haushalt()` gibt dann null) und Personen kommen später dazu.
 *  Antwortet die Akte nicht (null, Fehler, 3 s), gilt der letzte bekannte Stand weiter. */
export async function personenHolen(): Promise<void> {
  const r = rahmen(); if (!r) return;
  try { const i = typeof r.ich === "function" && typeof r.ichImText === "function" ? r.ich() : null; if (i?.name) ichSetzen({ name: i.name, imText: r.ichImText! }); } catch { /* ohne Wahl in der Akte */ }
  if (typeof r.haushalt !== "function") return;
  try { const h = await Promise.race([Promise.resolve().then(() => r.haushalt!()), new Promise<null>((ok) => setTimeout(() => ok(null), 3000))]); if (h && Array.isArray(h.personen)) haushaltMerken(h); } catch { /* bleibt, wie er war */ }
}
export const AKTE_LAEDT = "Die Akte lädt noch – bitte gleich noch einmal.";
let ersterVersuch = 0, ohneAkte = false;
/** Vor jedem Auftrag: Personen holen. Ergebnis null = es kann losgehen, sonst der Grund zum Anhalten (HS5 22.12.: im Rahmen einer Akte, die noch nie Personen genannt
 *  hat, geht nichts hinaus). Die Akte sagt auch null, wenn sie keine Person mit Vor- und Nachnamen hat – dann wäre sie für immer gesperrt; darum fragt der Organizer
 *  beim nächsten Versuch nach frühestens 10 s (`fragen`), und erst ein ausdrückliches Ja lässt den Auftrag für diese Sitzung ohne sie zu. */
export async function personenBereit(fragen?: (text: string) => boolean): Promise<string | null> {
  await personenHolen();
  if (akteHaushalt || ohneAkte || typeof rahmen()?.haushalt !== "function") return null;
  if (!ersterVersuch) { ersterVersuch = Date.now(); return AKTE_LAEDT; }
  if (Date.now() - ersterVersuch < 10000 || !fragen) return AKTE_LAEDT;
  ohneAkte = fragen("Die Akte nennt noch keine Personen. Lädt sie noch? Dann bitte abbrechen und warten.\n\nHat sie keine Personen, kannst du trotzdem weitermachen. Namen ohne Anrede bleiben dann eher lesbar.");
  return ohneAkte ? null : AKTE_LAEDT;
}
/** Teile eines Namens, die auch allein verdeckt werden: jeder Teil eines Doppelnamens („Lüdtke“ aus „Müller-Lüdtke“) und der Nachname ab 6 Buchstaben (auch klein
 *  geschrieben). Gewöhnliche Wörter („Winter“) nicht – die verdeckt die Maske nur dort, wo sie als Name stehen. */
function teile(name: string): string[] {
  const w = name.split(" "), nach = w[w.length - 1];
  return [...w.filter((x) => x.includes("-")).flatMap((x) => [x, ...x.split("-")]).filter((x) => x.length >= 3), ...(w.length > 1 && nach.length >= 6 ? [nach] : [])]
    .filter((x) => /^\p{Lu}/u.test(x) && !istStopp(x) && !ALLTAG.test(x));
}
const ALLTAG = /^(?:winter|sommer|herbst|frühling|morgen|abend|sonntag|montag|samstag|freitag|kaiser|könig)$/i;
const VOLL = /^\p{Lu}\p{Ll}+(?:[ -]\p{Lu}\p{Ll}+)+$/u;
export function bekanntePersonen(dateien: readonly Datei[]): string[] {
  const akte = (akteHaushalt?.personen || []).map((p) => `${p?.vorname || ""} ${p?.name || ""}`), ich = ichJetzt()?.name || "";
  const anders = schreibweisen().flatMap((p) => [p.name, ...p.auchAls]); // 0.4.62: jede eingetragene Schreibweise wird verdeckt, nicht nur der Anzeigename
  const betrifft = dateien.map((d) => d.felder.betrifft?.sicher || d.bestaetigt?.betrifft ? (d.felder.betrifft?.wert || "").trim() : "").filter((b) => VOLL.test(b));
  const namen = [...new Set([...akte, ...anders, ich, ...betrifft].map((x) => x.replace(/\s+/g, " ").trim()).filter((x) => x.length >= 3 && !/^(?:unbekannt|du)$/i.test(x)))].slice(0, 600);
  return [...new Set([...namen, ...namen.flatMap(teile)])];
}

// ---------- Eigenständig (ohne Akte): „Mara Testfeld / Mara Testfeldt“ im Feld „Person“ (0.4.62) ----------
const EIGENE = "do-schreibweisen-v1";
type Eigene = Array<{ name: string; auchAls: string[] }>;
const eigeneLesen = (): Eigene => { try { const l = JSON.parse(localStorage.getItem(EIGENE) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
/** Beim Start. Im Rahmen einer Akte gelten nur deren Personen. */
export function eigeneSchreibweisenLaden() { schreibweisenEigene(rahmen() ? [] : eigeneLesen()); }
/** Eingabe mit „/“: die erste Schreibweise ist der Name, die übrigen werden gemerkt. Ohne „/“ (oder im Rahmen einer Akte) bleibt die Eingabe. */
export function schreibweiseEingeben(wert: string): string {
  const l = wert.split("/").map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (l.length < 2 || rahmen() || !l.every((x) => /^\p{Lu}[\p{L}.'’ -]{2,}$/u.test(x))) return wert;
  const alt = eigeneLesen(), da = alt.find((p) => p.name === l[0]), auchAls = [...new Set([...(da?.auchAls || []), ...l.slice(1)])].filter((x) => x !== l[0]).slice(0, 40);
  const neu = [...alt.filter((p) => p !== da), { name: l[0], auchAls }].slice(-300);
  try { localStorage.setItem(EIGENE, JSON.stringify(neu)); } catch { /* nur diese Sitzung */ }
  schreibweisenEigene(neu); return l[0];
}
