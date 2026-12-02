// Direkter Weg an Familienakte Pro und Private Akte Pro über den gemeinsamen Pro-Tresor (Klaus 30.11.2026): jede freie Datei und die
// Sortierung (organizer-index.json) gehen als Übergabe in das Eingangsfach der Akte. Die Akte holt sie von selbst ab; was hier bestätigt
// ist, legt sie gleich ab. Nur in der Android-App (Plugin DoTresor); sonst gibt es den Weg nicht.
import type { Rahmen, RahmenPaket } from "./rahmen.ts";

export type TresorZiel = "familienakte" | "private-akte";
export const TRESOR_ZIELE: Record<TresorZiel, string> = { familienakte: "Familienakte", "private-akte": "Private Akte" };
type TresorZustand = { status: "getrennt" | "gesperrt" | "offen" | "nicht_erreichbar"; ort?: string; code?: string };
type TresorPlugin = {
  zustand(): Promise<TresorZustand>; verbinden(): Promise<TresorZustand>; entsperren(): Promise<TresorZustand>;
  senden(a: { ziel: TresorZiel; id: string; dokumentId: string; name: string; mime: string; data: string }): Promise<{ entryId: string }>;
};
type CapFenster = Window & { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: { DoTresor?: TresorPlugin } } };
export function tresorPlugin(): TresorPlugin | null {
  const c = typeof window !== "undefined" ? (window as CapFenster).Capacitor : undefined;
  return c?.isNativePlatform?.() && typeof c.Plugins?.DoTresor?.senden === "function" ? c.Plugins.DoTresor : null;
}
export const MAX_UEBERGABE = 20 * 1024 * 1024;

const base64 = async (f: Blob) => { const b = new Uint8Array(await f.arrayBuffer()); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const kennung = (t: string) => t.replace(/[^A-Za-z0-9_.-]/g, "-").slice(0, 120);
async function hash(text: string) { const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))); return [...d].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join(""); }

/** Eindeutige Namen ohne Ordner (die Akte ordnet nach Name und Größe zu); die Sortierung wird passend umgeschrieben. */
export function flachePaket(p: RahmenPaket): { dateien: Array<{ name: string; datei: File }>; index: string } {
  const belegt = new Set<string>(), name = new Map<string, string>();
  const dateien = p.dateien.map(({ pfad, datei }) => {
    const roh = pfad.split(/[\\/]/).pop() || datei.name, punkt = roh.lastIndexOf(".");
    let n = roh, i = 2;
    while (belegt.has(n.toLocaleLowerCase("de"))) n = punkt > 0 ? `${roh.slice(0, punkt)} (${i++})${roh.slice(punkt)}` : `${roh} (${i++})`;
    belegt.add(n.toLocaleLowerCase("de")); name.set(pfad, n);
    return { name: n, datei };
  });
  const o = JSON.parse(p.index) as { dateien?: Array<Record<string, unknown>> };
  o.dateien = (o.dateien || []).flatMap((e) => (typeof e.pfad === "string" && name.has(e.pfad) ? [{ ...e, pfad: name.get(e.pfad), name: name.get(e.pfad) }] : []));
  return { dateien, index: JSON.stringify(o) };
}

/** Ziel für `uebergeben`: legt alles im Tresor ab. Wiederholen ist sicher (gleiche Kennung, gleicher Inhalt = nichts Neues). */
export function tresorZiel(ziel: TresorZiel): Rahmen {
  return {
    name: TRESOR_ZIELE[ziel],
    uebergeben: async (p) => {
      const t = tresorPlugin(); if (!t) return { ok: false, text: "Der Pro-Tresor ist nur in der Android-App erreichbar." };
      let z = await t.zustand();
      if (z.status === "getrennt") z = await t.verbinden();
      else if (z.status === "gesperrt") z = await t.entsperren();
      if (z.status !== "offen") return { ok: false, text: "Der Pro-Tresor ist nicht erreichbar. Bitte den Speicher prüfen und noch einmal versuchen." };
      const { dateien, index } = flachePaket(p);
      if (index.length > MAX_UEBERGABE) return { ok: false, text: "Die Sortierung ist zu groß. Bitte ohne „Erkannten Text mitgeben“ übergeben." };
      let gesendet = 0; const zuGross: string[] = [];
      for (const { name, datei } of dateien) {
        if (datei.size > MAX_UEBERGABE) { zuGross.push(name); continue; }
        const id = kennung(`do-${await hash(`${name}|${datei.size}|${datei.lastModified}`)}`);
        await t.senden({ ziel, id, dokumentId: kennung(`organizer:${name}`), name, mime: datei.type || "application/octet-stream", data: await base64(datei) }); gesendet++;
      }
      await t.senden({ ziel, id: kennung(`do-index-${await hash(index)}`), dokumentId: "organizer:index", name: "organizer-index.json", mime: "application/json", data: await base64(new Blob([index])) });
      const rest = [zuGross.length ? `${zuGross.length} zu groß für den Tresor (über 20 MB): ${zuGross.slice(0, 3).join(", ")}` : "", p.fehlen.length ? `${p.fehlen.length} nicht mehr erreichbar` : ""].filter(Boolean).join("; ");
      return { ok: gesendet > 0, text: `${gesendet} Dateien und die Sortierung liegen im Pro-Tresor für die ${TRESOR_ZIELE[ziel]}. Sie holt sie beim nächsten Öffnen von selbst ab.${rest ? ` ${rest}.` : ""}` };
    },
  };
}
