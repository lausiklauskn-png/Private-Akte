// Dokumentansicht der Privaten Akte (0.9.59, Bedienung nach Workflow PDF Pro): was die Ansicht (dokument.js) vom Tresor braucht.
// Grundsatz (Klaus 22.12.2026): das Original bleibt Byte für Byte, wie es ist. Markierungen, Notizen, gedrehte oder umsortierte Seiten ergeben eine
// neue Unterlage – „Titel (Fassung 2)“ – mit denselben Personen, Akten, Bereich, Datum und der Verknüpfung „Fassung von“ zur Vorlage.
// Gespeichert wird über den unveränderten Kern des Klons (saveLocalDocument, createLocalFamilyRelation).
import { browserVault, createLocalFamilyRelation, listLocalDocuments, readLocalDocumentFile, readLocalVaultData, saveLocalDocument } from "../klone/familienakte/app/local-vault.ts";
import { loadPdfJs } from "./pdf-ersatz.ts";
import { direktDahinter, istBild, istPdf, textLesen, woerterLesen } from "./text-lesen.ts";
import { pdfLib } from "./steuer.ts";

type Hilfe = { sperre: <T>(v: () => Promise<T>) => Promise<T>; kurz: <T>(v: () => Promise<T>) => Promise<T>; bearbeitet: (ids: string[]) => void };
type Rel = { fromType: string; fromId: string; toType: string; toId: string; relationType: string; source?: string | null };
type Dok = Awaited<ReturnType<typeof listLocalDocuments>>[number] & { titel?: string; textAuszug?: string; betraege?: never };
export const FASSUNG_VON = "Fassung von", ZUSAMMEN_AUS = "Zusammengeführt aus";
const OHNE_NR = / \(Fassung \d+\)$/;

/** Fassungen je Unterlage: `von` = Vorlage, `nr` = Nummer in der Reihe (Original = 1), `neueste` = Kennung der jüngsten Fassung derselben Reihe. */
export function fassungenLesen(relations: Rel[], docs: Array<{ id: string; addedAt?: string | null }>) {
  const zeit = new Map(docs.map((d) => [d.id, String(d.addedAt || "")])), von = new Map<string, string>();
  for (const r of relations) if (r.fromType === "document" && r.toType === "document" && r.relationType === FASSUNG_VON) von.set(r.fromId, r.toId);
  const wurzel = (id: string) => { let x = id; for (let i = 0; i < 200 && von.has(x) && von.get(x) !== id; i++) x = von.get(x)!; return x; };
  const reihen = new Map<string, string[]>();
  for (const id of new Set([...von.keys(), ...von.values()])) { const w = wurzel(id); reihen.set(w, [...(reihen.get(w) || []), id]); }
  const aus: Record<string, { von: string | null; wurzel: string; neueste: string; reihe: string[] }> = {};
  for (const [w, ids] of reihen) {
    const da = ids.filter((x) => zeit.has(x)).sort((a, b) => (a === w ? -1 : b === w ? 1 : zeit.get(a)!.localeCompare(zeit.get(b)!)));
    if (da.length > 1) for (const id of da) aus[id] = { von: von.get(id) || null, wurzel: w, neueste: da[da.length - 1], reihe: da };
  }
  return aus;
}

/** Ein Foto als einseitiges PDF (die Drehung aus der Kamera ist schon angewendet). */
async function bildAlsPdf(datei: File): Promise<Uint8Array> {
  const L = await pdfLib(); if (!L) throw new Error("Das Bild lässt sich hier nicht bearbeiten.");
  const bild = await createImageBitmap(datei), f = Math.min(1, 3000 / Math.max(bild.width, bild.height)), c = document.createElement("canvas");
  c.width = Math.round(bild.width * f); c.height = Math.round(bild.height * f); const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bild, 0, 0, c.width, c.height); bild.close();
  const jpg = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92)); if (!jpg) throw new Error("Das Bild lässt sich nicht lesen.");
  const doc = await L.PDFDocument.create(), e = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer())), m = 842 / Math.max(e.width, e.height), s = doc.addPage([e.width * m, e.height * m]);
  s.drawImage(e, { x: 0, y: 0, width: e.width * m, height: e.height * m }); return doc.save();
}
/** Der gemeinsame Markier-Baustein schreibt „Workflow PDF Pro“ als Verfasser. In der Akte entstandene Anmerkungen tragen ihren eigenen Namen. */
async function eigenerName(bytes: Uint8Array, herausgenommen = false): Promise<Uint8Array> {
  const L = (await pdfLib()) as any; if (!L) return bytes;
  const doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false }), N = (x: string) => L.PDFName.of(x); let n = 0;
  const wort = (d: any, k: string) => { try { return d.lookup(N(k))?.decodeText?.() || ""; } catch { return ""; } };
  for (const s of doc.getPages()) { const a = s.node.Annots(); if (!a) continue; for (let i = 0; i < a.size(); i++) { const d = a.lookup(i); if (d?.lookup && wort(d, "NM").startsWith("wpp-mark-") && wort(d, "T") === "Workflow PDF Pro") { d.set(N("T"), L.PDFString.of("Private Akte")); n++; } } }
  if (n) return doc.save({ useObjectStreams: false });
  const r = await (window as any).WFPPdfRein.bytes(bytes, L, { geaendert: true, herausgenommen }); // Entwurf aus 0.9.59: entfernte Seiten stecken noch darin
  if (r.grund && r.verdacht) window.dispatchEvent(new CustomEvent("pa-pdf-rest", { detail: r.grund }));
  return r.bytes;
}
/** Was die Akte über eine Datei weiß, bevor sie hinausgeht: Fassungen und Zusammengeführtes hat sie selbst geschrieben. Alles andere liegt so da, wie es
 *  eingelesen wurde (`unberuehrt`) – daran wird nur etwas geändert, wenn wirklich eine entfernte Seite, Notiz oder ein alter Feldwert darin steckt, sonst
 *  geht das Original Byte für Byte hinaus (Pflicht aus docs/PDF-REIN.md, Workflow PDF Pro). */
export type AusgabeArt = { unberuehrt?: boolean; geaendert?: boolean; herausgenommen?: boolean };
export async function ausgabeArt(id: string): Promise<AusgabeArt> {
  if ((globalThis as { __unberuehrtAlt?: boolean }).__unberuehrtAlt) return {}; // Schalter: Gegenprobe
  const { relations } = await readLocalVaultData(await browserVault()), arten = new Set((relations as Rel[]).filter((r) => r.fromType === "document" && r.fromId === id && r.toType === "document").map((r) => r.relationType));
  return arten.has(ZUSAMMEN_AUS) ? { geaendert: true, herausgenommen: true } : arten.has(FASSUNG_VON) ? { geaendert: true } : { unberuehrt: true };
}
/** „Weg ist weg“ (0.9.63): eine Datei, die die Akte verlässt – Teilen, Öffnen, Herunterladen, Mail-Anlage, Steuermappe, Workflow PDF. Trägt eine PDF noch
 *  Entferntes in sich (vor 0.9.60 gespeichert), geht eine gereinigte Kopie hinaus; das Gespeicherte bleibt unverändert (HS5 22.12.2026). Was nichts
 *  Entferntes enthält, unterschrieben oder verschlüsselt ist, geht Byte für Byte hinaus. Scheitert das Prüfen, warnt die Akte. */
export async function hinaus(f: File, art: AusgabeArt = { unberuehrt: true }): Promise<File> {
  if (!istPdf(f)) return f;
  try {
    const L = await pdfLib(); if (!L) throw new Error("pdf-lib fehlt");
    const r = await (window as any).WFPPdfRein.bytes(new Uint8Array(await f.arrayBuffer()), L, art);
    if (r.grund && r.verdacht) window.dispatchEvent(new CustomEvent("pa-pdf-hinweis", { detail: r.grund })); // nicht (ganz) zu reinigen: kurzer Hinweis
    return r.geaendert ? new File([r.bytes as BlobPart], f.name, { type: f.type, lastModified: f.lastModified }) : f;
  } catch (e) { console.error("PDF aufräumen", e); window.dispatchEvent(new CustomEvent("pa-pdf-rest")); return f; }
}
/** Beim Einlesen aus einem Ordner bzw. aus dem Organizer (HS5 22.12.2026): nur PDFs, die eine unserer Apps geschrieben hat, werden ohne Entferntes abgelegt.
 *  Fremde Originale bleiben Byte für Byte, ebenso alles, was nichts Entferntes enthält. Klappt das Prüfen nicht, wird die Datei abgelegt, wie sie ist. */
const UNSERE_APPS = /^(Familienakte|Datei-Organizer|Private Akte|Private Brain|Workflow PDF|Workfloh PDF)/;
export async function eigenesReinigen(f: File): Promise<File> {
  if (!istPdf(f)) return f;
  try {
    const L = await pdfLib(); if (!L) return f; const b = new Uint8Array(await f.arrayBuffer()), doc = await L.PDFDocument.load(b, { ignoreEncryption: true, updateMetadata: false });
    if (![doc.getProducer(), doc.getCreator()].some((x: unknown) => UNSERE_APPS.test(String(x || "")))) return f;
    const r = await (window as any).WFPPdfRein.bytes(b, L, { unberuehrt: true });
    return r.geaendert ? new File([r.bytes as BlobPart], f.name, { type: f.type, lastModified: f.lastModified }) : f;
  } catch { return f; }
}
/* Entwurf: jede Änderung liegt sofort im eigenen Speicher der App, bis sie als Fassung in der Akte steht – auch wenn Android die App beendet. */
export const DOK_DB = "PrivateAkteDokument1";
export type Entwurf = { id: string; bytes: Uint8Array; seitenNeu: boolean; zeit: string };
function db() { return new Promise<IDBDatabase>((ja, nein) => { const r = indexedDB.open(DOK_DB, 1); r.onupgradeneeded = () => r.result.createObjectStore("entwurf", { keyPath: "id" }); r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); }); }
async function tx<T>(art: IDBTransactionMode, tun: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db(); try { return await new Promise<T>((ja, nein) => { const t = d.transaction("entwurf", art), r = tun(t.objectStore("entwurf")); t.oncomplete = () => ja(r.result); t.onerror = t.onabort = () => nein(t.error); }); } finally { d.close(); }
}

/* Striche in Arbeit (0.9.63, Markier-Baustein 4.1): jeder angenommene Schritt liegt hier, bis er im Entwurf steht. Bricht die App mittendrin ab, trägt sie ihn beim
   nächsten Start nach. Gespeichert wird nur Lage, Art, Farbe und ein selbst geschriebener Notiztext, kein Seitentext. `fenster`: Einträge eines Fensters, das noch
   läuft (Web-Sperre), gehören ihm und werden nicht angefasst. */
export const STRICHE_DB = "PrivateAkteStriche1";
export type Strich = { nr?: number; k: string; op: unknown; wo: number[]; seiten: unknown[]; druck?: unknown; fenster: string };
const FENSTER = globalThis.crypto?.randomUUID?.() || String(Math.random()), SPERRE = "pa-striche-";
let strichDb: Promise<IDBDatabase> | null = null;
function striche<T>(art: IDBTransactionMode, tun: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  strichDb ||= new Promise<IDBDatabase>((ja, nein) => { const r = indexedDB.open(STRICHE_DB, 1); r.onupgradeneeded = () => r.result.createObjectStore("striche", { keyPath: "nr", autoIncrement: true }); r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); strichDb = null; }; ja(r.result); }; r.onerror = () => { strichDb = null; nein(r.error); }; });
  return strichDb.then((d) => new Promise<T>((ja, nein) => { const t = d.transaction("striche", art), r = tun(t.objectStore("striche")); t.oncomplete = () => ja((r ? r.result : undefined) as T); t.onerror = t.onabort = () => nein(t.error); }));
}
let gesperrt = false;
function fensterSperren() { const l = globalThis.navigator?.locks; if (gesperrt || !l) return; gesperrt = true; void l.request(SPERRE + FENSTER, () => new Promise(() => { /* bis das Fenster zu ist */ })).catch(() => { gesperrt = false; }); }
async function fremdeFenster(): Promise<Set<string>> { try { return new Set(((await navigator.locks.query()).held || []).map((x) => String(x.name)).filter((n) => n.startsWith(SPERRE)).map((n) => n.slice(SPERRE.length))); } catch { return new Set(); } }

export function dokumentBauen({ sperre, kurz, bearbeitet }: Hilfe) {
  async function ablegen(quellen: string[], datei: File, a: { titel: string; notiz: string; datum: string | null; bereich: string; text: string; betraege?: never; art: string }) {
    const h = await browserVault(), { relations } = await readLocalVaultData(h), links = new Map<string, { toType: never; toId: string; relationType: string }>();
    for (const r of relations as Rel[]) if (r.fromType === "document" && quellen.includes(r.fromId) && r.toType !== "document") links.set(`${r.toType}|${r.toId}|${r.relationType}`, { toType: r.toType as never, toId: r.toId, relationType: r.relationType });
    const neu = await kurz(() => saveLocalDocument(h, datei, { category: a.bereich, documentDate: a.datum, notes: a.notiz || null, titel: a.titel, textAuszug: a.text || null, betraege: a.betraege, assignmentLinks: [...links.values()] }));
    for (const q of quellen) await kurz(() => createLocalFamilyRelation(h, { fromType: "document", fromId: neu.id, toType: "document", toId: q, relationType: a.art, source: "Private Akte", notes: null }));
    bearbeitet([neu.id]); return neu.id as string;
  }
  return {
    direktDahinter, pdfjs: () => loadPdfJs(), pdfLib: () => pdfLib(), hinaus: async (f: File, id: string, geaendert: boolean) => hinaus(f, geaendert ? { geaendert } : await ausgabeArt(id)), woerter: (c: HTMLCanvasElement) => woerterLesen(c),
    /** Bytes zum Anzeigen und Bearbeiten; ein Foto wird dafür zu einem einseitigen PDF. null = weder PDF noch Bild. */
    async laden(id: string): Promise<{ bytes: Uint8Array; vonBild: boolean } | null> {
      const f = await readLocalDocumentFile(await browserVault(), id);
      if (istPdf(f)) return { bytes: new Uint8Array(await f.arrayBuffer()), vonBild: false };
      return istBild(f) ? { bytes: await bildAlsPdf(f), vonBild: true } : null;
    },
    /** Neue Fassung neben der Vorlage; die Vorlage bleibt unverändert. */
    fassung(vonId: string, bytes: Uint8Array, o: { seitenNeu: boolean }) { return sperre(async () => {
      const { relations, documents } = await readLocalVaultData(await browserVault()), docs = documents as Dok[], d = docs.find((x) => x.id === vonId); if (!d) throw new Error("Die Unterlage ist nicht mehr in der Akte.");
      const reihe = fassungenLesen(relations as Rel[], docs)[vonId];
      // Nummer: eins mehr als die höchste vergebene, auch wenn eine Fassung inzwischen herausgenommen ist
      const hoechste = Math.max(1, reihe ? reihe.reihe.length : 1, ...(reihe ? reihe.reihe : [vonId]).map((id) => Number((String(docs.find((x) => x.id === id)?.titel || "").match(/\(Fassung (\d+)\)$/) || [])[1]) || 1)), nr = hoechste + 1;
      const fertig = await eigenerName(bytes), stamm = d.originalName.replace(/\.[^.]+$/, "").replace(OHNE_NR, ""), datei = new File([fertig as BlobPart], `${stamm} (Fassung ${nr}).pdf`, { type: "application/pdf" });
      let text = d.textAuszug || ""; if (o.seitenNeu || !text) { try { text = (await textLesen(datei)).text; } catch { /* dann ohne neuen Text */ } }
      const id = await ablegen([vonId], datei, { titel: `${(d.titel || stamm).replace(OHNE_NR, "")} (Fassung ${nr})`.slice(0, 200), notiz: d.notes || "", datum: d.documentDate, bereich: d.category, text, betraege: d.betraege, art: FASSUNG_VON });
      return { id, nr };
    }); },
    /** Zusammengeführtes PDF als neue Unterlage; Personen und Akten aller Quellen kommen mit, die Quellen bleiben. */
    zusammen(bytes: Uint8Array, quellen: string[], titel: string) { return sperre(async () => {
      const docs = (await listLocalDocuments(await browserVault())) as Dok[], d = docs.find((x) => x.id === quellen[0]), t = titel.replace(/\s+/g, " ").trim().slice(0, 180);
      const datei = new File([await eigenerName(bytes, true) as BlobPart], `${t.replace(/[\\/:*?"<>|]+/g, "_")}.pdf`, { type: "application/pdf" }); let text = ""; try { text = (await textLesen(datei)).text; } catch { /* ohne Text */ }
      return ablegen([...new Set(quellen)].filter((q) => docs.some((x) => x.id === q)), datei, { titel: t, notiz: "", datum: d?.documentDate || null, bereich: d?.category || "Sonstiges", text, art: ZUSAMMEN_AUS });
    }); },
    /** Was in der Akte liegt (Entwurf vor Datei), auch wenn es nicht offen ist; null = die Unterlage gibt es nicht mehr. Ein Lesefehler bleibt ein Fehler. */
    async stand(id: string): Promise<{ bytes: Uint8Array; seitenNeu: boolean } | null> {
      const e = await tx<Entwurf | undefined>("readonly", (s) => s.get(id)), d = ((await listLocalDocuments(await browserVault())) as Array<Dok & { aussortiert?: boolean }>).find((x) => x.id === id);
      if (!d || d.aussortiert) return null; if (e) return { bytes: e.bytes, seitenNeu: e.seitenNeu };
      const f = await readLocalDocumentFile(await browserVault(), id); if (!istPdf(f) && !istBild(f)) return null;
      return { bytes: istPdf(f) ? new Uint8Array(await f.arrayBuffer()) : await bildAlsPdf(f), seitenNeu: false };
    },
    striche: {
      merken: (e: Omit<Strich, "nr" | "fenster">) => { fensterSperren(); return striche<IDBValidKey>("readwrite", (s) => s.add({ ...e, fenster: FENSTER })) as Promise<number>; },
      druck: (nr: number, druck: unknown) => striche("readwrite", (s) => { const r = s.get(nr); r.onsuccess = () => { if (r.result) s.put({ ...r.result, druck }); }; }),
      weg: (nrn: number[]) => striche("readwrite", (s) => { for (const n of nrn) s.delete(n); }),
      /** Übrig gebliebenes früherer Fenster. */
      lesen: async (): Promise<Strich[]> => { const n = await indexedDB.databases?.(); if (n && !n.some((x) => x.name === STRICHE_DB)) return []; const alle = (await striche<Strich[]>("readonly", (s) => s.getAll())).filter((e) => e.fenster !== FENSTER);
        for (let i = 0; ; i++) { const da = await fremdeFenster(), l = alle.filter((e) => !da.has(e.fenster)); if (l.length === alle.length || i >= 4) return l; await new Promise((r) => setTimeout(r, 300)); } }, // nach einem Neuladen gibt der Browser die Sperre des alten Fensters etwas später frei
      /** Das Dokument heißt nach dem Speichern anders: die neue Fassung. */
      umziehen: (von: string, nach: string) => striche("readwrite", (s) => { const r = s.openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return; if (c.value.k === von && c.value.fenster === FENSTER) c.update({ ...c.value, k: nach }); c.continue(); }; }),
      /** Nur ein Fenster trägt nach. */
      allein: <T>(tun: () => Promise<T>): Promise<T> => globalThis.navigator?.locks ? navigator.locks.request("pa-striche-nachtragen", tun) as Promise<T> : tun(),
    },
    entwurf: {
      lesen: (id: string) => tx<Entwurf | undefined>("readonly", (s) => s.get(id)),
      schreiben: (e: Entwurf) => tx("readwrite", (s) => s.put(e)),
      weg: (id: string) => tx("readwrite", (s) => s.delete(id)),
      alle: async () => { const n = await indexedDB.databases?.(); if (n && !n.some((x) => x.name === DOK_DB)) return []; return (await tx<Entwurf[]>("readonly", (s) => s.getAll())).map((e) => ({ id: e.id, zeit: e.zeit })); },
    },
  };
}
