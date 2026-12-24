// 0.4.59 (HS5/Klaus 23.12.2026): der Name zieht nach, sobald sich ein Feld ändert, aus dem er entsteht (Stift, „Gemeinsam ändern“, Neu auswerten, wandernde
// Korrektur). Namen von Hand bleiben; ändert sich dort etwas, wird die Anpassung nur angeboten. Sprechende Dateinamen ohne „ · “ bleiben ebenfalls.
import { eindeutigerName, heisstSchon, namensEndung } from "../lib/namen.ts";
import { titelBruchstueck } from "../lib/ungenau.ts";
import { titelSchlecht } from "../stapel-werkzeug/kern/lesbar.ts";
import type { Datei } from "../lib/typen.ts";
import { AUTO_BRIEF, namensVorschlag } from "./namens-vorschlag.ts";

const ohneEndung = (n: string) => n.slice(0, n.length - namensEndung(n).length);
/** Ein Name mit mindestens zwei Teilen – „Brief“ allein ist keiner. */
const taugt = (n: string) => / · /.test(n);
const NAMENS_FELDER = ["schriftstueck", "absender", "betrifft", "datum"] as const;
/** Hast du gerade eines der Namensfelder selbst gesetzt? */
const vonDir = (a: Datei, b: Datei) => NAMENS_FELDER.some((f) => b.felder[f]?.wert !== a.felder[f]?.wert && b.felder[f]?.quelle === "du") || (b.konto?.quelle === "du" && b.konto.wert !== a.konto?.wert) || (b.zeitraum?.quelle === "du" && b.zeitraum !== a.zeitraum);

/** Vergleicht die Liste mit der vorigen: wo sich der Name aus den Feldern ändert, zieht er nach. `angebot` = Namen von Hand, die nicht mehr passen. */
export function namenNachziehen(vorher: Datei[], jetzt: Datei[]): { dateien: Datei[]; angebot: string[] } {
  if (vorher === jetzt) return { dateien: jetzt, angebot: [] };
  const alt = new Map(vorher.map((d) => [d.pfad, d])), neu = new Map<string, Datei>(), angebot: string[] = [];
  let belegt: Set<string> | null = null;
  for (const d of jetzt) {
    const a = alt.get(d.pfad); if (!a || a === d || a.name !== d.name || (AUTO_BRIEF.test(d.name) && !d.titelVonHand)) continue;
    if (a.felder === d.felder && a.konto === d.konto && a.zeitraum === d.zeitraum) continue;
    const n = namensVorschlag(d); if (!taugt(n) || n === namensVorschlag(a) || heisstSchon(d.name, n)) continue;
    const selbst = vonDir(a, d);
    if (d.titelVonHand) { if (selbst) angebot.push(d.pfad); continue; }
    const roh = ohneEndung(d.name);
    if (!taugt(roh) && !(selbst && (titelBruchstueck(d.name) || titelSchlecht(roh)))) continue;
    if (!belegt) belegt = new Set(jetzt.map((x) => x.name.toLocaleLowerCase("de")));
    belegt.delete(d.name.toLocaleLowerCase("de"));
    neu.set(d.pfad, { ...d, name: eindeutigerName(n, namensEndung(d.name), belegt) });
  }
  return { dateien: neu.size ? jetzt.map((d) => neu.get(d.pfad) || d) : jetzt, angebot };
}

export type NameZeile = { pfad: string; alt: string; neu: string; vonHand: boolean; fehlt: string[] };
/** „Namen neu bilden“: Vorschau alt → neu für die gewählten Dateien. Ändert nur Namen – nie Bereich, Person oder Einordnung. */
export function namenVorschau(alle: Datei[], pfade: Iterable<string>, fehlt: (d: Datei) => string[]): { zeilen: NameZeile[]; gleich: number; ohne: string[] } {
  const wahl = new Set(pfade), belegt = new Set(alle.filter((d) => !wahl.has(d.pfad)).map((d) => d.name.toLocaleLowerCase("de")));
  const zeilen: NameZeile[] = [], ohne: string[] = []; let gleich = 0;
  const offen: Array<{ d: Datei; n: string }> = [];
  for (const d of alle) if (wahl.has(d.pfad)) {
    const n = namensVorschlag(d);
    if (!taugt(n)) { ohne.push(d.name); belegt.add(d.name.toLocaleLowerCase("de")); }
    else if (heisstSchon(d.name, n) && !belegt.has(d.name.toLocaleLowerCase("de"))) { gleich++; belegt.add(d.name.toLocaleLowerCase("de")); }
    else offen.push({ d, n });
  }
  for (const { d, n } of offen) zeilen.push({ pfad: d.pfad, alt: d.name, neu: eindeutigerName(n, namensEndung(d.name) || namensEndung(d.pfad), belegt), vonHand: !!d.titelVonHand, fehlt: fehlt(d) });
  zeilen.sort((a, b) => Number(a.vonHand) - Number(b.vonHand)); // was sich ändert zuerst, Namen von Hand (ohne Haken) am Ende
  return { zeilen, gleich, ohne };
}
