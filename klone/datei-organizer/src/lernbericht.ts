// Lernbericht (HS2 10.12.2026, Vorbereitung): was der Organizer auf diesem Gerät gelernt hat und wo er danebenlag – NUR Zählwerte,
// Fehlerarten (Fach → Fach), Sicherheitswerte und Klickwege. Keine Texte, keine Namen, keine Dateinamen, keine Pfade, keine Absender.
// Der Bericht entsteht erst auf Knopfdruck; nichts geht von selbst hinaus (Kopieren / als Datei teilen macht die Person).
import type { Datei, FeldName, Korrektur, Quelle } from "../lib/typen.ts";
import { KATEGORIEN } from "../lib/kategorien.ts";
import { fehlermuster } from "../lib/lehrmodell.ts";
import { rahmen } from "./rahmen.ts";

const MERKER = "do-lernzaehler-v1";
export const BERICHT_HOECHST = 16 * 1024; // Bytes – Größenbegrenzung
const SCHLUESSEL = /^[a-z][a-z0-9.-]{0,39}$/; // nur feste, sprechende Kurzwörter – nie Werte aus Dateien
const HOECHST_SCHLUESSEL = 120;
const FELDER: FeldName[] = ["schriftstueck", "kategorie", "absender", "betrifft", "datum", "frist"];
const QUELLEN: Quelle[] = ["regel", "gelernt", "du", "ki"];

type Zaehler = { seit: string; z: Record<string, number> };
function lesen(): Zaehler { try { const x = JSON.parse(localStorage.getItem(MERKER) || "null"); if (x && typeof x.seit === "string" && x.z && typeof x.z === "object") return x; } catch { /* neu */ } return { seit: new Date().toISOString(), z: {} }; }
/** Einen Klickweg/Vorgang zählen. Nur feste Kurzwörter (z. B. „seite.sortieren“, „sieb.weiter“); alles andere wird verworfen. */
export function zaehlen(schluessel: string, n = 1) {
  if (!SCHLUESSEL.test(schluessel) || !Number.isFinite(n) || n <= 0) return;
  try { const x = lesen(); if (!(schluessel in x.z) && Object.keys(x.z).length >= HOECHST_SCHLUESSEL) return; x.z[schluessel] = (x.z[schluessel] || 0) + Math.round(n); localStorage.setItem(MERKER, JSON.stringify(x)); huelleMelden(); } catch { /* ohne Speicher: nicht gezählt */ }
}
/** Im Rahmen (Vertrag Punkt 6): der ganze Stand der Zählwerte an die Hülle, 2 s nach der letzten Änderung. Nur Schlüssel und Zahlen. */
let anHuelle: ReturnType<typeof setTimeout> | undefined;
function huelleMelden() {
  const h = rahmen()?.lernen; if (!h) return;
  clearTimeout(anHuelle);
  anHuelle = setTimeout(() => { try { const w = Object.entries(lesen().z).filter(([k, n]) => HUELLE_SCHLUESSEL.has(k) && n >= 1).slice(0, 60).map(([schluessel, anzahl]) => ({ abschnitt: "organizer" as const, schluessel, anzahl: Math.min(1_000_000, zahl(anzahl)) })); if (w.length) h(w); } catch { /* die Hülle soll nichts anhalten */ } }, 2000);
}
/** Was die Hülle annimmt (Festlegung der Familienakte, 14.12.2026); alles andere bleibt nur im Lernbericht auf dem Gerät. */
export const HUELLE_SCHLUESSEL = new Set([
  "dateien.gelesen", "dateien.sortiert", "dateien.uebergeben", "dateien.doppelt", "dateien.gesperrt", "dateien.unlesbar",
  "vorschlag.bestaetigt", "vorschlag.korrigiert", "vorschlag.unsicher",
  "korrektur.bereich", "korrektur.art", "korrektur.absender", "korrektur.datum", "korrektur.frist", "korrektur.betrag", "korrektur.titel",
  "ki.gefragt", "ki.uebernommen", "ki.verworfen", "kategorie.neu", "regel.gelernt", "rueckgaengig",
]);
const FELD_SCHLUESSEL: Partial<Record<FeldName, string>> = { kategorie: "bereich", schriftstueck: "art", absender: "absender", datum: "datum", frist: "frist" };
/** Eine bestätigte oder geänderte Angabe zählen (nur Feldname und ob geändert – nie der Wert). */
export function feldZaehlen(feld: FeldName, geaendert: boolean) {
  zaehlen(geaendert ? "vorschlag.korrigiert" : "vorschlag.bestaetigt");
  const k = FELD_SCHLUESSEL[feld]; if (geaendert && k) zaehlen(`korrektur.${k}`);
}
/** Neu eingelesene Dateien zählen. */
export function eingelesenZaehlen(l: Array<{ auffaellig?: unknown; doppeltVon?: unknown; volltext?: string; text?: string }>) {
  if (!l.length) return;
  zaehlen("dateien.gelesen", l.length);
  const d = l.filter((x) => x.doppeltVon).length, g = l.filter((x) => x.auffaellig).length, u = l.filter((x) => !x.auffaellig && !(x.volltext || "").trim()).length;
  if (d) zaehlen("dateien.doppelt", d); if (g) zaehlen("dateien.gesperrt", g); if (u) zaehlen("dateien.unlesbar", u);
}
/** 2.28.130 (Tempo, HS5): Lesezeit je Seite messen – „schnell“/„genau“ (Erkennen samt Putzen) und „putzen“ allein (nur der eigene Lesekern).
 *  Nur Summen und Zahl der Seiten, keine Inhalte. */
export function lesezeitMerken(art: "schnell" | "genau" | "putzen", ms: number) {
  if (!Number.isFinite(ms) || ms <= 0 || ms > 30 * 60000) return;
  zaehlen(`lesen.${art}.seiten`); zaehlen(`lesen.${art}.ms`, ms);
}
function lesezeit(z: Record<string, number>): Record<string, { seiten: number; ms_je_seite: number }> {
  const r: Record<string, { seiten: number; ms_je_seite: number }> = {};
  for (const a of ["schnell", "genau", "putzen"]) { const n = z[`lesen.${a}.seiten`] || 0; if (n) r[a] = { seiten: zahl(n), ms_je_seite: Math.round((z[`lesen.${a}.ms`] || 0) / n) }; }
  return r;
}
export function lernzaehlerZuruecksetzen() { try { localStorage.removeItem(MERKER); } catch { /* nichts */ } }
const zahl = (n: number) => Math.max(0, Math.round(n));

/** Lehrfälle der großen KI (nur Fächer, die Liste ist fest): Fehlerarten „Kern/KI X → bestätigt Y“. */
function lehrfaelle(): Array<{ kern?: string; vorschlag?: string; bestaetigt: string }> {
  try { return (JSON.parse(localStorage.getItem("do-lehrfaelle") || "[]") as Array<{ kern?: string; vorschlag?: string; bestaetigt?: string }>).filter((f) => typeof f.bestaetigt === "string").map((f) => ({ kern: f.kern, vorschlag: f.vorschlag, bestaetigt: f.bestaetigt! })); } catch { return []; }
}
const nurFach = (s: string | undefined) => (s && (KATEGORIEN as readonly string[]).includes(s) ? s : "anderes");

export type Lernbericht = { format: "datei-organizer-lernbericht"; fassung: 1; app: string; seit: string; bis: string;
  dateien: { gesamt: number; fertig: number; gesperrt: number; doppelt: number; je_art: Record<string, number> };
  sicherheit: Record<string, { sicher: number; unsicher: number; leer: number; quelle: Record<string, number> }>;
  korrekturen: Record<string, { bestaetigt: number; geaendert: number }>;
  fehlerarten: Array<{ wer: string; vorschlag: string; bestaetigt: string; n: number }>;
  /** 2.28.130: Lesezeit je Seite (Mittel) nach Lesart, dazu Putzen allein */
  lesezeit: Record<string, { seiten: number; ms_je_seite: number }>;
  klickwege: Record<string, number> };

/** Bericht aus dem Stand dieses Geräts. Gekürzt, wenn er über BERICHT_HOECHST hinausginge. */
export function lernberichtBauen(o: { app: string; dateien: Datei[]; verlauf: Korrektur[]; fertig: (d: Datei) => boolean }): { bericht: Lernbericht; text: string } {
  const x = lesen();
  const sicherheit: Lernbericht["sicherheit"] = {}, korrekturen: Lernbericht["korrekturen"] = {};
  for (const f of FELDER) {
    const s = { sicher: 0, unsicher: 0, leer: 0, quelle: Object.fromEntries(QUELLEN.map((q) => [q, 0])) as Record<string, number> };
    for (const d of o.dateien) { const w = d.felder[f]; if (!w?.wert) s.leer++; else { if (w.sicher) s.sicher++; else s.unsicher++; if (QUELLEN.includes(w.quelle)) s.quelle[w.quelle]++; } }
    sicherheit[f] = s;
    const k = o.verlauf.filter((v) => v.feld === f);
    korrekturen[f] = { bestaetigt: k.filter((v) => v.bestaetigt || v.von === v.zu).length, geaendert: k.filter((v) => !v.bestaetigt && v.von !== v.zu).length };
  }
  const je_art: Record<string, number> = {};
  for (const d of o.dateien) { const a = /^[a-z0-9]{1,8}$/.test(String(d.art || "")) ? String(d.art) : "andere"; je_art[a] = (je_art[a] || 0) + 1; }
  const fehlerarten = fehlermuster(lehrfaelle().map((f) => ({ kern: f.kern && nurFach(f.kern), vorschlag: f.vorschlag && nurFach(f.vorschlag), bestaetigt: nurFach(f.bestaetigt) }))).slice(0, 30)
    .map((m) => ({ wer: m.wer, vorschlag: m.vorschlag, bestaetigt: m.bestaetigt, n: zahl(m.n) }));
  const klickwege = Object.fromEntries(Object.entries(x.z).filter(([k]) => SCHLUESSEL.test(k) && !k.startsWith("lesen.")).map(([k, v]) => [k, zahl(Number(v) || 0)]));
  const bericht: Lernbericht = { format: "datei-organizer-lernbericht", fassung: 1, app: o.app, seit: x.seit.slice(0, 10), bis: new Date().toISOString().slice(0, 10),
    dateien: { gesamt: o.dateien.length, fertig: o.dateien.filter(o.fertig).length, gesperrt: o.dateien.filter((d) => !!d.auffaellig).length, doppelt: o.dateien.filter((d) => !!d.doppeltVon).length, je_art },
    sicherheit, korrekturen, fehlerarten, lesezeit: lesezeit(x.z), klickwege };
  let text = JSON.stringify(bericht, null, 1);
  // Größenbegrenzung: erst Fehlerarten, dann Klickwege kürzen
  while (new TextEncoder().encode(text).length > BERICHT_HOECHST && (bericht.fehlerarten.length || Object.keys(bericht.klickwege).length)) {
    if (bericht.fehlerarten.length) bericht.fehlerarten.pop(); else delete bericht.klickwege[Object.keys(bericht.klickwege).pop()!];
    text = JSON.stringify(bericht, null, 1);
  }
  return { bericht, text };
}
