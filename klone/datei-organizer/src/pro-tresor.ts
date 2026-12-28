// Direkter Weg an Familienakte Pro, Private Akte Pro und Private Brain Pro über den gemeinsamen Pro-Tresor (Klaus 30.11.2026): jede freie Datei und die
// Sortierung (organizer-index.json) gehen als Übergabe in das Eingangsfach der Akte. Die Akte holt sie von selbst ab; was hier bestätigt
// ist, legt sie gleich ab. Nur in der Android-App (Plugin DoTresor); sonst gibt es den Weg nicht.
import type { Rahmen, RahmenPaket } from "./rahmen.ts";
import { melden } from "./tresor-befund.tsx";

// 0.4.50 (HS5 21.12.2026): drittes Ziel „Private Brain Pro“ – Fach `eingang-private-brain`, Vertrag familienakte-uebergabe/1, ziel „private-brain“.
export type TresorZiel = "familienakte" | "private-akte" | "private-brain";
export const TRESOR_ZIELE: Record<TresorZiel, string> = { familienakte: "Familienakte", "private-akte": "Private Akte", "private-brain": "Private Brain Pro" };
export const TRESOR_ZIEL_LISTE = Object.keys(TRESOR_ZIELE) as TresorZiel[];
/** „die Familienakte“, aber „Private Brain Pro“ (ein App-Name ohne Artikel). */
export const mitArtikel = (name: string) => (/^Private Brain/.test(name) ? name : `die ${name}`);
export type TresorZustand = { status: "getrennt" | "gesperrt" | "offen" | "nicht_erreichbar"; ort?: string; code?: string };
type TresorPlugin = {
  zustand(): Promise<TresorZustand>; verbinden(): Promise<TresorZustand>; entsperren(): Promise<TresorZustand>;
  senden(a: { ziel: TresorZiel; id: string; dokumentId: string; name: string; mime: string; data: string }): Promise<{ entryId: string }>;
  /** Fingerabdruck-Liste der Familienakte (nur lesen, Fach „familienakte“); ältere Hüllen haben die Methode nicht. */
  fingerabdruecke?(): Promise<{ status: "offen" | "gesperrt"; listen: string[] }>;
};
type CapFenster = Window & { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: { DoTresor?: TresorPlugin } } };
export function tresorPlugin(): TresorPlugin | null {
  const c = typeof window !== "undefined" ? (window as CapFenster).Capacitor : undefined;
  return c?.isNativePlatform?.() && typeof c.Plugins?.DoTresor?.senden === "function" ? mitMeldung(c.Plugins.DoTresor) : null;
}
/** 0.4.63: jede Antwort, auch eine Ablehnung, läuft durch `melden` – kein Aufrufer kann einen Hinweis auf ein unlesbares Inhaltsverzeichnis verwerfen. */
const umhuellt = new WeakMap<object, TresorPlugin>();
function mitMeldung(p: TresorPlugin): TresorPlugin {
  let u = umhuellt.get(p);
  if (!u) {
    const h = <A extends unknown[], R>(f: (...a: A) => Promise<R>) => (...a: A) => f.apply(p, a).then((r) => { melden(r); return r; }, (e: unknown) => { melden((e as { data?: unknown } | null)?.data); throw e; });
    u = { zustand: h(p.zustand), verbinden: h(p.verbinden), entsperren: h(p.entsperren), senden: h(p.senden), ...(typeof p.fingerabdruecke === "function" ? { fingerabdruecke: h(p.fingerabdruecke) } : {}) };
    umhuellt.set(p, u);
  }
  return u;
}
export const MAX_UEBERGABE = 20 * 1024 * 1024;

/** Meldungen zu den Codes des Plugins (Klaus 03.12.2026: beim Verbinden wusste er nicht, welchen Ordner er wählen soll). */
export const TRESOR_TEXTE: Record<string, string> = {
  DO_TRESOR_ABGEBROCHEN: "Abgebrochen – nichts übergeben.",
  DO_TRESOR_UNTERORDNER: "Das ist ein Ordner im Pro-Tresor. Bitte eine Ebene höher wählen: den Ordner, in dem „Tresorordner“ liegt (oder die ganze SD-Karte).",
  DO_TRESOR_MEHRERE: "Hier liegen mehrere Pro-Tresore. Bitte den gewünschten Tresor-Ordner selbst wählen – den, in dem „Tresorordner“ liegt.",
  DO_TRESOR_KEINER_GEFUNDEN: "Hier liegt kein Pro-Tresor. Bitte den Ordner wählen, in dem „Tresorordner“ liegt (oder die ganze SD-Karte). Anlegen kann ihn die Familienakte oder die Private Akte.",
  DO_TRESOR_FREIGABE_FEHLT: "Android hat den Ordner nicht freigegeben. Bitte noch einmal wählen.",
  DO_TRESOR_FREMDE_KENNUNG: "Am gemerkten Ort liegt ein anderer Tresor. Bitte noch einmal übergeben und den richtigen Ordner wählen.",
  TRESOR_PASSWORT_FALSCH: "Das Passwort passt nicht zum Pro-Tresor. Bitte noch einmal versuchen.",
  TRESOR_FACH_SCHLUESSEL_FEHLT: "Im Tresor fehlt die Schlüsseldatei eines Fachs, in dem schon etwas liegt. Es wurde nichts geschrieben. Bitte die Datei fach-….json im Ordner „Tresorordner“ aus einer Kopie des Tresors zurückholen.",
  TRESOR_FACH_SCHLUESSEL_ANDERS: "Die Schlüsseldatei eines Fachs im Tresor wurde ausgetauscht. Es wurde nichts geschrieben. Bitte noch einmal übergeben; der Tresor wird dann neu geöffnet.",
};
export const tresorText = (e: unknown) => TRESOR_TEXTE[(e as { code?: string })?.code || ""] || "Der Pro-Tresor ist nicht erreichbar. Bitte den Speicher prüfen und noch einmal versuchen.";

const base64 = async (f: Blob) => { const b = new Uint8Array(await f.arrayBuffer()); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const kennung = (t: string) => t.replace(/[^A-Za-z0-9_.-]/g, "-").slice(0, 120);
async function hash(text: string) { const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))); return [...d].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join(""); }

/** Eindeutige Namen ohne Ordner (die Akte ordnet nach Name und Größe zu); die Sortierung wird passend umgeschrieben. */
export function flachePaket(p: RahmenPaket): { dateien: Array<{ name: string; datei: File; pfad: string }>; index: string } {
  const belegt = new Set<string>(), name = new Map<string, string>();
  const dateien = p.dateien.map(({ pfad, datei }) => {
    const roh = pfad.split(/[\\/]/).pop() || datei.name, punkt = roh.lastIndexOf(".");
    let n = roh, i = 2;
    while (belegt.has(n.toLocaleLowerCase("de"))) n = punkt > 0 ? `${roh.slice(0, punkt)} (${i++})${roh.slice(punkt)}` : `${roh} (${i++})`;
    belegt.add(n.toLocaleLowerCase("de")); name.set(pfad, n);
    return { name: n, datei, pfad };
  });
  const o = JSON.parse(p.index) as { dateien?: Array<Record<string, unknown>> };
  o.dateien = (o.dateien || []).flatMap((e) => (typeof e.pfad === "string" && name.has(e.pfad) ? [{ ...e, pfad: name.get(e.pfad), name: name.get(e.pfad) }] : []));
  return { dateien, index: JSON.stringify(o) };
}

/** Stand für die Zeile „Pro-Tresor“ (ohne Dialog). */
export async function tresorStand(): Promise<TresorZustand | null> {
  const t = tresorPlugin(); if (!t) return null;
  try { return await t.zustand(); } catch { return { status: "nicht_erreichbar" }; }
}
/** Knopf „Pro-Tresor verbinden“ (Hinweis, Ordnerwahl, Passwort) bzw. „Entsperren“. */
export async function tresorVerbinden(neu: boolean): Promise<{ z: TresorZustand | null; text?: string }> {
  const t = tresorPlugin(); if (!t) return { z: null };
  try {
    const vorher = await t.zustand();
    const z = !neu && vorher.status === "gesperrt" ? await t.entsperren() : await t.verbinden();
    return { z, text: z.status === "offen" ? `Pro-Tresor verbunden${z.ort ? `: ${z.ort}` : ""}. Übergaben gehen jetzt direkt in die Akte.` : TRESOR_TEXTE[z.code || ""] };
  } catch (e) { return { z: await tresorStand(), text: tresorText(e) }; }
}

/** Ziel für `uebergeben`: legt alles im Tresor ab. Wiederholen ist sicher (gleiche Kennung, gleicher Inhalt = nichts Neues). */
export function tresorZiel(ziel: TresorZiel): Rahmen {
  return {
    name: TRESOR_ZIELE[ziel],
    uebergeben: async (p) => {
      const t = tresorPlugin(); if (!t) return { ok: false, text: "Der Pro-Tresor ist nur in der Android-App erreichbar." };
      let z: TresorZustand;
      try {
        z = await t.zustand();
        // Gemerkter Ort weg oder fremd: neu verbinden (mit Hinweis vor der Ordnerwahl).
        if (z.status === "getrennt" || (z.status === "nicht_erreichbar" && z.code === "DO_TRESOR_FREMDE_KENNUNG")) z = await t.verbinden();
        else if (z.status === "gesperrt") z = await t.entsperren();
      } catch (e) { return { ok: false, text: tresorText(e) }; }
      if (z.status !== "offen") return { ok: false, text: TRESOR_TEXTE[z.code || ""] || "Der Pro-Tresor ist nicht erreichbar. Bitte den Speicher prüfen und noch einmal versuchen." };
      const { dateien, index } = flachePaket(p);
      if (index.length > MAX_UEBERGABE) return { ok: false, text: "Die Sortierung ist zu groß. Bitte ohne „Erkannten Text mitgeben“ übergeben." };
      const senden = (a: Parameters<typeof t.senden>[0]) => t.senden(a).catch((e: unknown) => { const x = TRESOR_TEXTE[(e as { code?: string })?.code || ""]; throw x ? new Error(x) : e; });
      let gesendet = 0; const zuGross: string[] = [], fehler: Array<{ pfad: string; text: string }> = [];
      for (const { name, datei, pfad } of dateien) {
        if (datei.size > MAX_UEBERGABE) { zuGross.push(name); fehler.push({ pfad, text: "zu groß für den Tresor (über 20 MB)" }); continue; } // 0.4.60: als Fehler je Datei – sonst verließe sie die Liste, ohne angekommen zu sein
        const id = kennung(`do-${await hash(`${name}|${datei.size}|${datei.lastModified}`)}`);
        await senden({ ziel, id, dokumentId: kennung(`organizer:${name}`), name, mime: datei.type || "application/octet-stream", data: await base64(datei) }); gesendet++;
      }
      await senden({ ziel, id: kennung(`do-index-${await hash(index)}`), dokumentId: "organizer:index", name: "organizer-index.json", mime: "application/json", data: await base64(new Blob([index])) });
      const rest = [zuGross.length ? `${zuGross.length} zu groß für den Tresor (über 20 MB): ${zuGross.slice(0, 3).join(", ")}` : "", p.fehlen.length ? `${p.fehlen.length} nicht mehr erreichbar` : ""].filter(Boolean).join("; ");
      return { ok: gesendet > 0, ...(fehler.length ? { fehler } : {}), text: `${gesendet} Dateien und die Sortierung liegen im Pro-Tresor für ${mitArtikel(TRESOR_ZIELE[ziel])}. ${ziel === "private-brain" ? "Es holt" : "Sie holt"} sie beim nächsten Öffnen von selbst ab.${rest ? ` ${rest}.` : ""}` };
    },
  };
}

/**
 * Fingerabdruck-Liste der Familienakte holen (Plan Private Akte 03.12.2026, S2). `fragen` = false: nur, wenn der Tresor schon offen ist
 * (beim Einlesen, ohne Passwort-Dialog). `fragen` = true (Knopf „Mit der Familienakte abgleichen“): verbinden oder entsperren wie beim Übergeben.
 * Ergebnis „kein“ = kein Tresor (Basic, Windows, ältere Hülle, nicht verbunden): dann bleibt alles wie heute.
 */
export type AkteHolen = { status: "kein" } | { status: "gesperrt" } | { status: "offen"; listen: string[] } | { status: "fehler"; text: string };
export async function akteListeHolen(fragen: boolean): Promise<AkteHolen> {
  const t = tresorPlugin(); if (!t || typeof t.fingerabdruecke !== "function") return { status: "kein" };
  try {
    let z = await t.zustand();
    if (fragen && z.status === "getrennt") z = await t.verbinden();
    else if (fragen && z.status === "gesperrt") z = await t.entsperren();
    if (z.status === "getrennt") return { status: "kein" };
    if (z.status !== "offen") return z.status === "gesperrt" ? { status: "gesperrt" } : { status: "fehler", text: "Der Pro-Tresor ist nicht erreichbar." };
    const r = await t.fingerabdruecke();
    return r.status === "offen" ? { status: "offen", listen: Array.isArray(r.listen) ? r.listen : [] } : { status: "gesperrt" };
  } catch (e) { return { status: "fehler", text: (e as Error).message || "Die Liste der Akte ist nicht lesbar." }; }
}
