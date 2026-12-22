import type { Datei, InAkte } from "./typen.ts";
import { namensStamm } from "./aehnlich.ts";

/**
 * Abgleich mit der Fingerabdruck-Liste einer Akte (Plan Private Akte 03.12.2026 „Verteilung“, S2; Format „fingerabdruecke“, Fassung 1).
 * Die Familienakte legt `fingerabdruecke-familienakte.json` in ihr eigenes Fach `familienakte` im Pro-Tresor: je abgelegter Datei nur
 * Prüfsumme, PDF-Kennung, Absender, Datum, Titel, Größe – kein Text, kein Pfad, keine Person. Der Organizer liest nur diese Datei.
 *   gleich   – gleiche Prüfsumme: „schon in der Akte“, geht nicht mit (wie eine eigene Kopie).
 *              0.4.54: ebenso, wenn dort die bereinigte Kopie dieses Briefs liegt (`sauber` bzw. `bereinigtVon`).
 *   aehnlich – gleiche PDF-Kennung bei anderer Prüfsumme, sonst gleicher Absender + Datum + ähnlicher Titel: „ähnlich wie … in der Akte“,
 *              geht erst mit, wenn „Beide behalten“ gewählt ist (wie die eigenen Doppelten); „Weglassen“ nimmt sie aus dem Organizer.
 * Unbekannte Felder werden übergangen; `fassung` > 1 → Liste nicht benutzen (Hinweis). Rein, ohne Browser.
 */
export const LISTE_NAME = "fingerabdruecke-familienakte.json";
export const LISTE_FACH = "familienakte";

export type AkteEintrag = { sha256: string; pdfKennung: string | null; absender: string | null; datum: string | null; titel: string | null; groesse: number | null;
  /** 0.4.54: Prüfsumme des Briefs, wie er im Organizer liegt, wenn die Akte dessen bereinigte Kopie bekam (Index `bereinigtVon`). Fehlt meist. */
  bereinigtVon?: string };
export type AkteListe = { app: string; stand: string; eintraege: AkteEintrag[] };
export type ListeErgebnis = { ok: true; liste: AkteListe } | { ok: false; hinweis: string };

const text = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const HEX64 = /^[0-9a-f]{64}$/;

/** Liest eine Liste (Text der Datei). Einträge ohne gültige Prüfsumme werden übergangen, nicht die ganze Liste. */
export function listeLesen(roh: string): ListeErgebnis {
  let o: unknown;
  try { o = JSON.parse(roh.replace(/^﻿/, "")); } catch { return { ok: false, hinweis: "Die Liste der Akte ist nicht lesbar." }; }
  const r = o as Record<string, unknown> | null;
  if (!r || typeof r !== "object" || r.format !== "fingerabdruecke" || !Array.isArray(r.eintraege)) return { ok: false, hinweis: "Die Liste der Akte hat ein unbekanntes Format." };
  if (typeof r.fassung !== "number" || r.fassung < 1) return { ok: false, hinweis: "Die Liste der Akte hat keine gültige Fassung." };
  if (r.fassung > 1) return { ok: false, hinweis: "Die Liste der Akte ist neuer als dieser Organizer – bitte den Organizer aktualisieren. Bis dahin wird nicht mit der Akte abgeglichen." };
  const eintraege: AkteEintrag[] = [];
  for (const e of r.eintraege as Array<Record<string, unknown>>) {
    if (!e || typeof e !== "object") continue;
    const sha = text(e.sha256)?.toLowerCase();
    if (!sha || !HEX64.test(sha)) continue;
    const dat = text(e.datum), bv = text(e.bereinigtVon)?.toLowerCase();
    eintraege.push({
      sha256: sha, pdfKennung: text(e.pdfKennung)?.replace(/\s+/g, "").toLowerCase() || null, absender: text(e.absender),
      datum: dat && /^\d{4}-\d{2}-\d{2}$/.test(dat) ? dat : null, titel: text(e.titel),
      groesse: typeof e.groesse === "number" && e.groesse >= 0 ? e.groesse : null,
      ...(bv && HEX64.test(bv) ? { bereinigtVon: bv } : {}),
    });
  }
  return { ok: true, liste: { app: text(r.app) || "familienakte", stand: text(r.stand) || "", eintraege } };
}

/** Mehrere Listen (eine je Gerät) zu einer; gleiche Prüfsumme nur einmal. */
export function listenZusammen(listen: AkteListe[]): AkteListe | null {
  if (!listen.length) return null;
  const m = new Map<string, AkteEintrag>();
  for (const l of listen) for (const e of l.eintraege) if (!m.has(e.sha256)) m.set(e.sha256, e);
  return { app: listen[0].app, stand: listen.map((l) => l.stand).sort().pop() || "", eintraege: [...m.values()] };
}

const klein = (s: string) => s.toLocaleLowerCase("de").replace(/[^a-z0-9äöüß]+/g, " ").trim();
const woerter = (s: string) => new Set(klein(s).split(" ").filter((w) => w.length > 1));
/** Ähnlicher Titel: einer enthält den anderen, oder mindestens die Hälfte der Wörter gleich. */
export function titelAehnlich(a: string, b: string): boolean {
  const x = klein(a), y = klein(b);
  if (x.length < 3 || y.length < 3) return false;
  if (x === y || (Math.min(x.length, y.length) >= 6 && (x.includes(y) || y.includes(x)))) return true;
  const wa = woerter(a), wb = woerter(b);
  if (!wa.size || !wb.size) return false;
  let gleich = 0; for (const w of wa) if (wb.has(w)) gleich++;
  return gleich >= 2 && gleich / Math.min(wa.size, wb.size) >= 0.5;
}
const titelVon = (d: Datei) => [namensStamm(d.name), d.innen?.titel, d.email?.betreff].filter((t): t is string => !!t && t.trim().length >= 3);
const anzeige = (e: AkteEintrag) => e.titel || [e.absender, e.datum].filter(Boolean).join(", ") || "einer Datei";

/** Schlüssel für „Beide behalten“: Datei (Pfad + Prüfsumme), damit eine geänderte Datei neu abgeglichen wird. */
export const behaltenSchluessel = (d: Pick<Datei, "pfad" | "sha256">) => `${d.pfad}|${d.sha256 || ""}`;

/**
 * Markiert die Dateien gegen die Liste (`inAkte`). Ohne Liste werden alte Marken entfernt – wie heute. Gesperrte Dateien bleiben unberührt.
 * `behalten`: Dateien, bei denen „Beide behalten“ gewählt ist – sie tragen keine Marke „ähnlich“ mehr (gleich bleibt gleich).
 * `sauber`: Prüfsumme des gespeicherten Briefs → Prüfsumme seiner bereinigten Kopie (src/weitergeben.ts); die Akte kennt nur die Kopie.
 */
export function akteAbgleichen(dateien: Datei[], liste: AkteListe | null, behalten: Set<string> = new Set(), sauber: ReadonlyMap<string, string> = new Map()): Datei[] {
  if (!liste || !liste.eintraege.length) return dateien.map((d) => (d.inAkte ? { ...d, inAkte: undefined } : d));
  const nachSha = new Map(liste.eintraege.map((e) => [e.sha256, e]));
  const nachVorher = new Map(liste.eintraege.flatMap((e) => (e.bereinigtVon ? [[e.bereinigtVon, e] as const] : [])));
  // Eine PDF-Kennung, die mehr als 20 Dateien der Akte teilen, vergibt das Programm fest (Scanner, Druckertreiber) – übergangen wie in aehnlich.ts.
  const kennZahl = new Map<string, number>();
  for (const e of liste.eintraege) if (e.pdfKennung) kennZahl.set(e.pdfKennung, (kennZahl.get(e.pdfKennung) || 0) + 1);
  const nachKennung = new Map<string, AkteEintrag>();
  for (const e of liste.eintraege) if (e.pdfKennung && (kennZahl.get(e.pdfKennung) || 0) <= 20 && !nachKennung.has(e.pdfKennung)) nachKennung.set(e.pdfKennung, e);
  const nachAbsDatum = new Map<string, AkteEintrag[]>();
  for (const e of liste.eintraege) if (e.absender && e.datum && e.titel) { const k = `${klein(e.absender)}|${e.datum}`; const l = nachAbsDatum.get(k) || []; l.push(e); nachAbsDatum.set(k, l); }
  return dateien.map((d): Datei => {
    let marke: InAkte | undefined;
    const sha = d.sha256?.toLowerCase();
    const gleich = sha ? nachSha.get(sha) : undefined, kopie = sha && !gleich ? nachVorher.get(sha) || nachSha.get(sauber.get(sha) || "") : undefined;
    if (d.auffaellig) marke = undefined;
    else if (gleich) marke = { art: "gleich", titel: anzeige(gleich), grund: `gleicher Inhalt wie „${anzeige(gleich)}“ in der Familienakte (Byte für Byte)` };
    else if (kopie) marke = { art: "gleich", titel: anzeige(kopie), grund: `liegt als bereinigte Kopie „${anzeige(kopie)}“ schon in der Familienakte` };
    else if (!behalten.has(behaltenSchluessel(d))) {
      const k = d.innen?.pdfKennung?.herkunft?.toLowerCase();
      const ueberKennung = k ? nachKennung.get(k) : undefined;
      if (ueberKennung) marke = { art: "aehnlich", titel: anzeige(ueberKennung), grund: `gleiche PDF-Kennung wie „${anzeige(ueberKennung)}“ in der Familienakte – aus derselben Datei entstanden (andere Fassung)` };
      else {
        const abs = d.felder.absender?.wert, dat = d.felder.datum?.sicher !== false ? d.felder.datum?.wert?.slice(0, 10) : undefined;
        const kand = abs && dat ? nachAbsDatum.get(`${klein(abs)}|${dat}`) : undefined;
        const titel = kand ? titelVon(d) : [];
        const e = kand?.find((x) => titel.some((t) => titelAehnlich(t, x.titel!)));
        if (e) marke = { art: "aehnlich", titel: anzeige(e), grund: `gleicher Absender, gleiches Datum und ähnlicher Titel wie „${anzeige(e)}“ in der Familienakte` };
      }
    }
    if (!marke) return d.inAkte ? { ...d, inAkte: undefined } : d;
    return d.inAkte?.art === marke.art && d.inAkte.grund === marke.grund ? d : { ...d, inAkte: marke };
  });
}

/** Geht nicht mit an die Akte: schon dort, oder ähnlich und noch nicht entschieden. */
export const haeltAkteZurueck = (d: Pick<Datei, "inAkte">) => !!d.inAkte;
