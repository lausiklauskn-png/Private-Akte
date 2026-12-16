// Ordnerwahl mit Unterordnern (0.4.42, G: auf den Baustein der Familienakte umgestellt). Klaus' Test am Android-Tablet: „Ordner wählen …“ und
// „Ordner hochladen“ ließen nur einzelne Dateien zu. Der Baustein `stapel-werkzeug/ordner-waehlen.ts` (byte-gleich, Paket 119) wählt in jeder
// App gleich: nativ (hier: FamilyFolders der App), sonst showDirectoryPicker, sonst <input webkitdirectory>. Davor steht nur die Ordnerwahl
// der Hülle (DO_RAHMEN.ordnerWaehlen), wenn der Organizer in einer anderen App läuft.
import { ordnerWaehlen, type OrdnerEintrag, type OrdnerVerzeichnis } from "../stapel-werkzeug/ordner-waehlen.ts";
import { nativerOrdner, nativWaehlen, nativWieder, nativGemerkt, type Quelle } from "./quellen.ts";
import { rahmen } from "./rahmen.ts";

export type OrdnerInhalt = { name: string; dateien: File[] };
const abbruch = () => new DOMException("Ordnerwahl abgebrochen.", "AbortError");

/** Welcher Weg gilt hier? (Der Baustein findet im Browser immer einen: Picker oder Ordner-Eingabe.) */
export function ordnerWeg(): "rahmen" | "app" | "browser" {
  if (rahmen()?.ordnerWaehlen) return "rahmen";
  if (nativerOrdner()) return "app";
  return "browser";
}
/** Datei mit ihrem Weg im Ordner (Unterordner bleiben im Namen des Wegs erhalten – gleiche Dateinamen in zwei Unterordnern stoßen nicht zusammen). */
const mitWeg = (f: File, weg: string): File => { try { Object.defineProperty(f, "ordnerWeg", { value: weg, configurable: true }); } catch { /* ohne Weg: nur der Name */ } return f; };

/** Ordner der App (FamilyFolders) als Verzeichnis für den Baustein: Bäume aus den Pfaden der Quelle. */
function verzeichnisAus(q: Quelle, dateien: Awaited<ReturnType<Quelle["dateien"]>>): OrdnerVerzeichnis {
  type Knoten = { ordner: Map<string, Knoten>; dateien: OrdnerEintrag[] };
  const wurzel: Knoten = { ordner: new Map(), dateien: [] };
  for (const d of dateien) {
    const teile = d.pfad.split("/").filter(Boolean); teile.pop();
    let k = wurzel; for (const t of teile) { if (!k.ordner.has(t)) k.ordner.set(t, { ordner: new Map(), dateien: [] }); k = k.ordner.get(t)!; }
    k.dateien.push({ kind: "file", name: d.name, getFile: async () => new File([await d.lesen() as BlobPart], d.name, { lastModified: d.geaendert }) });
  }
  const werte = (k: Knoten) => async function* (): AsyncIterable<OrdnerEintrag> {
    for (const f of k.dateien) yield f;
    for (const [name, u] of k.ordner) yield { kind: "directory", name, values: werte(u) };
  };
  return { name: q.name, values: werte(wurzel) };
}
let merkId = "";
async function nativ(): Promise<OrdnerVerzeichnis | null> {
  const q = await nativWaehlen(); if (!q) throw abbruch();
  merkId = (await nativGemerkt().catch(() => [])).find((g) => g.name === q.name)?.id || "";
  return verzeichnisAus(q, await q.dateien());
}

/** Ordner wählen und alle (passenden) Dateien darin samt Unterordnern holen. null = abgebrochen. */
export async function ordnerInhaltWaehlen(o: { filter?: (name: string) => boolean } = {}): Promise<OrdnerInhalt | null> {
  const r = rahmen();
  if (r?.ordnerWaehlen) {
    const x = await r.ordnerWaehlen(); if (!x || !Array.isArray(x.dateien)) return null;
    return { name: String(x.name || "Ordner"), dateien: x.dateien.filter((f) => f instanceof File && (!o.filter || o.filter(f.name))) };
  }
  try {
    const e = await ordnerWaehlen({ titel: "Ordner wählen", filter: o.filter, nativ: nativerOrdner() ? nativ : undefined });
    return { name: e.name, dateien: e.dateien.map((d) => mitWeg(d.datei, d.pfad)) };
  } catch (e) { if ((e as DOMException)?.name === "AbortError") return null; throw e; }
}
/** Zuletzt gewählter Ordner der App (nur Android/Windows: dauerhafte Freigabe). */
export const ordnerGemerkt = (): { name: string } | null => null;
export async function ordnerWieder(): Promise<OrdnerInhalt | null> {
  if (!merkId) return null;
  const q = await nativWieder(merkId);
  const e = await ordnerWaehlen({ nativ: async () => verzeichnisAus(q, await q.dateien()) });
  return { name: e.name, dateien: e.dateien.map((d) => mitWeg(d.datei, d.pfad)) };
}
