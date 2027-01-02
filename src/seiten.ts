// Seiten einer PDF in der Akte selbst ordnen (0.9.72): neue Reihenfolge oder umkehren, auch für viele Unterlagen. Die Unterlage bleibt dieselbe (Kennung, Titel, Zuordnung, Verknüpfungen).
// Sicher geschrieben: 1. neue Datei daneben schreiben und zurücklesen, 2. EIN Schreiben des Registers stellt Datei, Prüfsumme und Text zusammen um, 3. erst danach der volle Text als eigene
// Datei – bis dahin steht er im Register (`textOffen`), beim nächsten Start wird er nachgeholt. Endet die App dazwischen hart, gilt der alte oder der neue Stand, nie eine Mischung.
// Die Datei von vorher bleibt: beim ersten Mal als Original der Unterlage (wie „Original bleibt“ der Familienakte, zurück mit `original`), sonst, solange ein Fenster noch „Rückgängig“ anbieten kann.
// Gelöscht wird hier beim Ordnen nichts: `aufraeumen` nimmt beim Start weg, worauf weder die Akte noch eine ihrer Registersicherungen zeigt. Unterschriebene und geschützte PDF bleiben, wie sie sind.
import { browserVault, akteFuerAbgleich, dokumentDateiAblegen, dokumentDateiOderNull, dokumentVolltext, fileChecksum, listLocalDocuments, originalDatei, readLocalDocumentFile, volltextNachAbgleich, TEXTAUSZUG_MAX, type LocalDocument } from "../klone/familienakte/app/local-vault.ts";
import { akteNachAbgleichSchreiben } from "./einmal-schreiben.ts";
import { originalFesthalten } from "../klone/familienakte/lib/original-fassung.ts";
import { volltextBauen, volltextNoetig, type VolltextQuelle } from "../klone/familienakte/lib/volltext.ts";
import { istProOriginal } from "../klone/familienakte/app/pro-tresor.ts";
import { istPdf, pdfSeitenText, textLesen, textMerken, SEITENWECHSEL } from "./text-lesen.ts";
import { pdfLib } from "./steuer.ts";

type Volltext = { am: string; quelle: VolltextQuelle; text: string };
/** Wie die Datei `summe` aus dem Original entstand: an Platz i steht dessen Seite `datei[i]`, im Text dessen Seite `text[i]`. `abdruck` erkennt, ob der Text seitdem neu gelesen wurde (dann gilt er in der Reihenfolge der Datei). */
type SeitenStand = { summe: string; datei: number[]; text: number[]; abdruck: string };
type Dok = LocalDocument & { titel?: string | null; textAuszug?: string | null; textOffen?: Volltext; seitenStand?: SeitenStand };
type Akte = { documents: Dok[]; auditLog: Array<Record<string, unknown>> };
export type SeitenAuftrag = { id: string; /** alte Seitennummern (ab 0) in neuer Reihenfolge; fehlt sie, wird umgekehrt */ reihe?: number[]; /** Prüfsumme der Datei, für die diese Reihenfolge gilt */ summe?: string };
/** Stand davor, genau so weit, wie das Ordnen ihn ändert. */
export type SeitenRueck = { id: string; pfad: string; summe: string; vorherSumme: string; vorher: Partial<Dok>; volltext: Volltext | null; protokoll: string };
export type SeitenZurueck = { n: number; ids: string[]; nicht: SeitenErgebnis["nicht"] };
export type SeitenErgebnis = { ids: string[]; rueck: SeitenRueck[]; nicht: Array<{ id: string; titel: string; grund: string }>; ohneText: string[]; angehalten: boolean };
type Hilfen = { sperre: <T>(f: () => Promise<T>) => Promise<T>; registerErneut: <T>(f: () => Promise<T>) => Promise<T>; bearbeitetMerken: (ids: string[]) => void; entwurfDa: (id: string) => Promise<boolean>; vergessen: (id: string) => void };

export const GRUND = { unterschrieben: "Unterschrieben: nicht geändert, sonst wäre die Unterschrift ungültig.", geschuetzt: "Geschützt (Passwort): die Seiten lassen sich nicht umstellen.", unlesbar: "Die PDF lässt sich nicht lesen.", eine: "Hat nur eine Seite.",
  keine: "Nur PDF haben Seiten.", offen: "Hat noch nicht gespeicherte Änderungen. Bitte erst öffnen und speichern.", tresor: "Liegt im gemeinsamen Tresor und bleibt dort unverändert.", anders: "Wurde inzwischen geändert.", weg: "Ist nicht mehr in der Akte.",
  altWeg: "Die Datei von vorher ist nicht mehr da. Es bleibt, wie es ist." };
class Nicht extends Error {}
const schalter = (n: string) => !!(globalThis as Record<string, unknown>)[n]; // Gegenproben

/** Seiten umhängen, nicht kopieren: Links, Formularfelder und Lesezeichen zeigen weiter auf ihre Seite. Geerbtes (Größe, Schriften) wird vorher an der Seite festgehalten. */
async function umhaengen(bytes: Uint8Array, reihe: number[] | undefined): Promise<{ bytes: Uint8Array; reihe: number[] } | null> {
  const L = (await pdfLib()) as any; if (!L) throw new Nicht(GRUND.unlesbar);
  let doc: any; try { doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false }); } catch { throw new Nicht(GRUND.unlesbar); }
  if (doc.isEncrypted) throw new Nicht(GRUND.geschuetzt);
  const N = (x: string) => L.PDFName.of(x), bereich = N("ByteRange"); // eine echte Unterschrift trägt /ByteRange (wie im Baustein pro-pdf-rein)
  if (!schalter("__seitenOhneUnterschrift") && doc.context.enumerateIndirectObjects().some(([, d]: [unknown, any]) => d instanceof L.PDFDict && (d.get(bereich) || d.values().some((v: any) => v instanceof L.PDFDict && v.get(bereich))))) throw new Nicht(GRUND.unterschrieben);
  const alle = doc.getPages(), n = alle.length, neu = reihe || alle.map((_: unknown, i: number) => n - 1 - i); if (n < 2) throw new Nicht(GRUND.eine);
  if (neu.length !== n || new Set(neu).size !== n || neu.some((i: number) => !Number.isInteger(i) || i < 0 || i >= n)) throw new Nicht(GRUND.anders); // Seiten gehen hier nie verloren
  if (neu.every((x: number, i: number) => x === i)) return null;
  for (const s of alle) for (const k of ["Resources", "MediaBox", "CropBox", "Rotate"].map(N)) if (!s.node.get(k)) { const v = s.node.getInheritableAttribute(k); if (v) s.node.set(k, v); }
  for (let i = n - 1; i >= 0; i--) doc.removePage(i);
  neu.forEach((von: number, i: number) => doc.insertPage(i, alle[von]));
  const aus: Uint8Array = await doc.save({ useObjectStreams: false }), probe = await L.PDFDocument.load(aus, { ignoreEncryption: true, updateMetadata: false }).catch(() => null);
  if (!probe || probe.getPageCount() !== n) throw new Nicht(GRUND.unlesbar);
  return { bytes: aus, reihe: neu };
}

const kern = (t: string) => { let k = ""; const ort: number[] = []; for (let i = 0; i < t.length; i++) if (/[\p{L}\p{N}]/u.test(t[i])) { k += t[i].toLocaleLowerCase("de").slice(0, 1); ort.push(i); } return { k, ort }; };
/** Den gespeicherten Text dort teilen, wo laut Textebene eine Seite beginnt – er ist oft besser gelesen als die Textebene. null = passt nicht sicher zusammen. */
export function nachSeitenTeilen(text: string, ebene: string[]): string[] | null {
  const t = kern(text), ab: number[] = [], laengen: number[] = []; let von = 0;
  for (const e of ebene) { const s = kern(e).k; if (s.length < 12) return null; let i = -1; for (const l of [60, 30, 16]) { i = t.k.indexOf(s.slice(0, l), von); if (i >= 0) break; } if (i < 0) return null; ab.push(i); laengen.push(s.length); von = i + 1; }
  // jedes Stück muss ungefähr so lang sein wie seine Seite – sonst stand derselbe Briefkopf zweimal da und es wäre falsch geteilt
  if (ab[0] > 40 || ab.some((i, n) => { const l = (ab[n + 1] ?? t.k.length) - i; return l < laengen[n] * 0.5 || l > laengen[n] * 2 + 60; })) return null; const stellen = ab.map((i, n) => (n ? t.ort[i] : 0)); return stellen.map((s, i) => text.slice(s, stellen[i + 1] ?? text.length).replace(/\s*\f\s*/g, "\n").trim());
}
const woerter = (t: string) => t.toLocaleLowerCase("de").match(/[\p{L}\p{N}]{3,}/gu) || [];
/** Darf `neu` den gespeicherten Text ersetzen? Nur, wenn nichts verloren geht: nicht kürzer, und (fast) jedes Wort steht wieder darin. */
export function nichtsVerloren(alt: string, neu: string): boolean {
  if (schalter("__seitenTextKuerzer")) return true; if (kern(neu).k.length < kern(alt).k.length) return false;
  const da = new Map<string, number>(), l = woerter(alt); for (const w of woerter(neu)) da.set(w, (da.get(w) || 0) + 1);
  let fehlt = 0; for (const w of l) { const n = da.get(w) || 0; if (n) da.set(w, n - 1); else fehlt++; } return fehlt <= l.length * 0.05;
}
/** Text je Seite, wie er gespeichert ist. Mit `seiten` (Zahl der Seiten) ist er zum Umstellen gedacht: dann gelten nur echte Seitengrenzen, und nie tritt ein kürzerer oder anderer Text an seine Stelle. Ohne `lesen` wird nichts erkannt
 *  (schnell, für viele). null = nicht nach Seiten zu trennen, der Text bleibt dann, wie er ist. Mit `seiten` = null nur zum Ansehen („Seitenfolge prüfen“): dort genügt die Textebene. */
export async function seitenTexte(d: Pick<Dok, "id" | "volltext" | "textAuszug">, datei: File | null, seiten: number | null, lesen?: (seite: number, von: number) => void): Promise<string[] | null> {
  const voll = d.volltext ? await dokumentVolltext(await browserVault(), d) : null, text = voll?.text || d.textAuszug || ""; if (seiten !== null && d.volltext && !voll) return null; // nur der Auszug ist da: nichts daraus bauen
  const wechsel = text.split(/\s*\f\s*/); if (text.includes("\f") && (seiten === null || wechsel.length === seiten)) return wechsel;
  const ebene = datei ? await pdfSeitenText(datei).catch(() => [] as string[]) : [], n = seiten ?? ebene.length; if (n < 2) return null;
  if (text && ebene.length === n) { const r = nachSeitenTeilen(text, ebene); if (r) return r; }
  if (schalter("__seitenAbsaetze")) { const l = text.split(/\n{2,}/); if (l.length === n) return l; } // Gegenprobe: gleich viele Absätze wie Seiten sind keine Seiten
  if (ebene.length === n && ebene.every((e) => kern(e).k.length >= 12) && (seiten === null || nichtsVerloren(text, ebene.join(" ")))) return ebene;
  if (!text || !lesen || !datei) return null;
  try { const r = await textLesen(datei, { schritt: lesen }); return r.seiten?.length === n && r.text ? nachSeitenTeilen(text, r.seiten) || (nichtsVerloren(text, r.text) ? r.seiten : null) : null; } catch { return null; }
}
const auszug = (t: string) => t.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, TEXTAUSZUG_MAX);

export function seitenBauen({ sperre, registerErneut, bearbeitetMerken, entwurfDa, vergessen }: Hilfen) {
  const FELDER = ["storedPath", "relativePath", "checksum", "sizeBytes", "storageLocations", "oneDrivePath", "original", "textAuszug", "volltext", "genau", "ausfuellen", "proUebergabe", "proBezug", "textOffen", "originalName", "mimeType", "pdfRueckgabe", "seitenStand"] as const;
  const eintrag = (a: Akte, am: string, action: string, recordId: string, details: string) => { const id = crypto.randomUUID(); a.auditLog.unshift({ id, at: am, action, recordId, details }); return id; };
  const vorherVon = (d: Dok): Partial<Dok> => structuredClone(Object.fromEntries(FELDER.filter((k) => k in d).map((k) => [k, (d as Record<string, unknown>)[k]])));
  const abdruck = (d: Dok) => `${(d.textAuszug || "").length}|${(d.textAuszug || "").slice(0, 60)}|${d.volltext?.am || ""}`;
  const neuerText = (d: Dok, text: string, quelle: VolltextQuelle, am: string) => { d.textAuszug = auszug(text);
    if (d.volltext || volltextNoetig(text, TEXTAUSZUG_MAX)) { const v = volltextBauen(d.id, text, quelle, am); d.textOffen = { am, quelle, text: v.text }; d.volltext = { pfad: d.volltext?.pfad || "", zeichen: v.text.length, seiten: v.seiten.length, quelle, am }; } };
  /** Der Datensatz zeigt danach auf diese Datei, überall, wo er auf die bisherige zeigte. */
  const dateiSetzen = (d: Dok, x: { pfad: string; summe: string; groesse: number }, am: string) => { const alt = d.storedPath, ort = d.storageLocations?.find((l) => l.path === alt);
    Object.assign(d, { storedPath: x.pfad, relativePath: x.pfad, checksum: x.summe, sizeBytes: x.groesse, updatedAt: am, ...(d.oneDrivePath === alt ? { oneDrivePath: x.pfad } : {}),
      storageLocations: [...(d.storageLocations || []).filter((l) => l.path !== alt), { ...(ort || { id: `LOC-${crypto.randomUUID()}`, storageType: d.storageType || "local", source: d.source || "Aktenordner" }), path: x.pfad, checksum: x.summe, fileSize: x.groesse, verifiedAt: am }] as Dok["storageLocations"] });
    if (d.proUebergabe) { d.proBezug ||= d.proUebergabe.id; delete d.proUebergabe; } };
  const kennung = (id: string) => id.replace(/[^\p{L}\p{N}-]/gu, "").slice(0, 8);
  // Solange dieses Fenster ein „Rückgängig“ anbieten kann (bis es zu ist), räumt keines auf
  let gehalten: Promise<void> | null = null; const HALT = "pa-seiten-rueckgaengig", locks = () => (globalThis.navigator as Navigator | undefined)?.locks;
  const halten = () => gehalten ||= new Promise<void>((ok) => { const l = locks(); if (!l?.request) return ok(); l.request(HALT, { mode: "shared" }, () => { ok(); return new Promise<void>(() => {}); }).catch(() => ok()); });
  /** Voller Text als eigene Datei: erst wenn das Register schon umgestellt ist. */
  async function volltexteNachholen(): Promise<number> {
    const h = await browserVault(), offen = ((await listLocalDocuments(h)) as Dok[]).filter((d) => d.textOffen); if (!offen.length) return 0;
    const fertig = new Map<string, NonNullable<Dok["volltext"]>>(); for (const d of offen) fertig.set(d.id, await volltextNachAbgleich(h, d, volltextBauen(d.id, d.textOffen!.text, d.textOffen!.quelle, d.textOffen!.am)));
    await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), a = akte as unknown as Akte; let n = 0; for (const d of a.documents) { const v = fertig.get(d.id); if (v && d.textOffen?.am === v.am) { d.volltext = v; delete d.textOffen; n++; } } if (n) await akteNachAbgleichSchreiben(h, akte, revision, "Seiten geordnet", "Voller Text in neuer Reihenfolge abgelegt."); });
    return offen.length;
  }
  /** Übrige PDF-Dateien von Bearbeitungen (auch nach einem harten Ende) wegnehmen: nur solche mit dem eigenen Namen, älter als ein Tag, auf die weder ein Datensatz noch eine der Registersicherungen zeigt, und nur, wenn kein
   *  Fenster mehr ein „Rückgängig“ anbieten kann. `weg`: Unterlagen, die eben endgültig gelöscht wurden – deren übrige Dateien gehen sofort mit. */
  async function aufraeumen(o: { weg?: string[] } = {}): Promise<number> {
    const l = locks(), weg = new Set((o.weg || []).map(kennung)), NAME = /^PDF_([^_]{1,8})_[0-9a-f]{24}(?: \(\d+\))?\.pdf$/, STAMM = "Me_Myself_and_I_Familienakte"; type Ordner = FileSystemDirectoryHandle & { values(): AsyncIterable<FileSystemHandle> };
    const lauf = async () => { const h = await browserVault(), basis = await h.getDirectoryHandle(STAMM).catch(() => null) as Ordner | null; if (!basis || await basis.getDirectoryHandle(STAMM).catch(() => null)) return 0; // ungewöhnlich verschachtelt: nichts anfassen
      const dokumente = await basis.getDirectoryHandle("01_Dokumente").catch(() => null) as Ordner | null, funde: Array<{ ordner: Ordner; name: string; kurz: string }> = []; if (!dokumente) return 0;
      for await (const e of dokumente.values()) if (e.kind === "directory" && !["Volltext", "Aussortiert"].includes(e.name)) for await (const f of (e as Ordner).values()) { const m = f.kind === "file" && f.name.match(NAME); if (m && (!weg.size || weg.has(m[1]))) funde.push({ ordner: e as Ordner, name: f.name, kurz: m[1] }); }
      if (!funde.length) return 0; const docs = await listLocalDocuments(h); if (!weg.size && !docs.length) return 0; const register = await basis.getDirectoryHandle("00_Register") as Ordner, stand = JSON.stringify(docs), alt: string[] = [];
      if (!weg.size) { const lies = async (x: Ordner) => { for await (const e of x.values()) if (e.kind === "file" && /\.json$/.test(e.name)) alt.push(await (await (e as FileSystemFileHandle).getFile()).text()); }; await lies(register); const s = await register.getDirectoryHandle("Sicherungen").catch(() => null); if (s) await lies(s as Ordner); if (docs.length && !alt.some((x) => x.includes(docs[0].id))) return 0; }
      // Liegt noch eine andere Datei da, die niemand kennt, fehlt im Register vielleicht ein ganzer Teil (29.12.2026): dann wird nichts gelöscht
      const bekannt = (name: string) => stand.includes(name) || alt.some((x) => x.includes(name)); if (!weg.size) for await (const e of dokumente.values()) if (e.kind === "directory" && !["Volltext", "Aussortiert"].includes(e.name)) for await (const f of (e as Ordner).values()) if (f.kind === "file" && !NAME.test(f.name) && !bekannt(f.name)) return 0;
      let n = 0; for (const f of funde) { if (stand.includes(f.name) || alt.some((x) => x.includes(f.name))) continue;
        if (!weg.size && !schalter("__seitenAlterEgal") && Date.now() - (await (await f.ordner.getFileHandle(f.name)).getFile()).lastModified < 864e5) continue; // vielleicht legt sie gerade jemand ab
        await f.ordner.removeEntry(f.name); n++; }
      return n; };
    const imRegister = () => sperre<number>(() => l?.request ? l.request("familienakte-register", lauf) as Promise<number> : lauf()); // niemand schreibt solange das Register
    if (o.weg) return weg.size ? imRegister() : 0; if (!l?.request) return 0;
    return l.request(HALT, { mode: "exclusive", ifAvailable: true }, (frei) => frei ? imRegister() : 0) as Promise<number>;
  }
  return {
    seitenTexte,
    /** Beim Start: was ein hartes Ende zwischen Register und vollem Text liegen ließ. */
    nachholen: async () => schalter("__seitenOhneNachholen") ? 0 : sperre(volltexteNachholen),
    async ordnen(auftraege: SeitenAuftrag[], o: { schritt?: (nr: number, von: number, titel: string, seite?: number, seiten?: number) => void; signal?: AbortSignal; /** die Dokumentansicht speichert ihren eigenen Entwurf */ eigenerEntwurf?: boolean } = {}): Promise<SeitenErgebnis> {
      await halten(); const h = await browserVault(), aus: SeitenErgebnis = { ids: [], rueck: [], nicht: [], ohneText: [], angehalten: false };
      type Fertig = { alt: Dok & { checksum: string }; abgelegt: LocalDocument; reihe: number[]; text: string | null; quelle: VolltextQuelle; hatteVoll: Volltext | null };
      const fertig = new Map<string, Fertig>(); let nr = 0;
      await sperre(volltexteNachholen); if (schalter("__seitenRaeumtSofort")) await aufraeumen({ weg: ((await listLocalDocuments(h)) as Dok[]).map((d) => d.id) }); // Gegenprobe: räumt weg, was ein „Rückgängig“ noch braucht
      for (const x of auftraege) {
        if (o.signal?.aborted) { aus.angehalten = true; break; } nr++;
        const d = ((await listLocalDocuments(h)) as Dok[]).find((y) => y.id === x.id), titel = d?.titel || d?.originalName || "";
        try {
          if (!d || d.aussortiert) throw new Nicht(GRUND.weg); o.schritt?.(nr, auftraege.length, titel);
          if (istProOriginal(d.storedPath)) throw new Nicht(GRUND.tresor);
          if (!o.eigenerEntwurf && await entwurfDa(d.id)) throw new Nicht(GRUND.offen);
          const datei = await readLocalDocumentFile(h, d.id); if (!istPdf(datei)) throw new Nicht(GRUND.keine);
          const summe = await fileChecksum(datei); if ((d.checksum && d.checksum !== summe) || (x.summe && x.summe !== summe)) throw new Nicht(GRUND.anders);
          const r = await umhaengen(new Uint8Array(await datei.arrayBuffer()), x.reihe); if (!r) continue;
          const hatText = !!(d.textAuszug || d.volltext), voll = d.volltext ? await dokumentVolltext(h, d) : null, texte = hatText && !schalter("__seitenTextBleibt") ? await seitenTexte(d, datei, r.reihe.length, (s, n) => o.schritt?.(nr, auftraege.length, titel, s, n)) : null;
          if (hatText && !texte) aus.ohneText.push(titel);
          const text = texte ? r.reihe.map((i) => texte[i] || "").join(SEITENWECHSEL) : null, neu = new File([r.bytes as BlobPart], d.originalName, { type: "application/pdf", lastModified: datei.lastModified });
          // neben die alte Datei, mit Zurücklesen (Baustein des Klons: überschreibt nie eine andere Datei). Der Name gehört nur dieser Unterlage und diesem Inhalt, wie beim Zurückspeichern in der Familienakte; daran erkennt ihn `aufraeumen`
          const neuSumme = await fileChecksum(neu), abgelegt = await dokumentDateiAblegen(h, { ...d, storedPath: `PDF_${kennung(d.id)}_${neuSumme.slice(0, 24)}.pdf`, checksum: neuSumme, sizeBytes: neu.size } as LocalDocument, neu);
          fertig.set(d.id, { alt: { ...d, checksum: summe }, abgelegt, reihe: r.reihe, text, quelle: voll?.quelle || "eingang", hatteVoll: voll ? { am: voll.am, quelle: voll.quelle, text: voll.text } : null });
        } catch (e) { aus.nicht.push({ id: x.id, titel, grund: e instanceof Nicht ? e.message : `Nicht geändert: ${e instanceof Error ? e.message : String(e)}` }); }
      }
      if (!fertig.size) return aus;
      if (schalter("__seitenHalt1")) throw new Error("HALT"); // Probe: hartes Ende vor dem Umstellen
      await sperre(async () => {
        await registerErneut(async () => { aus.rueck = []; aus.ids = []; const { akte, revision } = await akteFuerAbgleich(h), a = akte as unknown as Akte, am = new Date().toISOString(), anders: string[] = []; a.auditLog ||= [];
          for (const [id, f] of fertig) {
            const d = a.documents.find((x) => x.id === id); if (!d || d.aussortiert || d.storedPath !== f.alt.storedPath || (d.checksum || f.alt.checksum) !== f.alt.checksum) { anders.push(id); continue; }
            const vorher = vorherVon(d), s = f.abgelegt, nimm = <T,>(l: T[]) => f.reihe.map((i) => l[i]), gleich = f.reihe.map((_, i) => i);
            const st = d.seitenStand?.summe === f.alt.checksum ? { ...d.seitenStand, text: d.seitenStand.abdruck === abdruck(d) ? d.seitenStand.text : d.seitenStand.datei } : !d.original ? { datei: gleich, text: gleich } : null; // sonst anders bearbeitet: Reihenfolge des Originals unbekannt
            d.original = originalFesthalten(d as never, f.alt.checksum, am); dateiSetzen(d, { pfad: s.storedPath, summe: s.checksum!, groesse: s.sizeBytes }, am); if (d.pdfRueckgabe?.original) delete d.pdfRueckgabe;
            if (f.text !== null) neuerText(d, f.text, f.quelle, am);
            if (st) d.seitenStand = { summe: s.checksum!, datei: nimm(st.datei), text: f.text !== null ? nimm(st.text) : st.text, abdruck: abdruck(d) }; else delete d.seitenStand;
            if (d.genau?.s?.length === f.reihe.length) d.genau = { ...d.genau, s: nimm(d.genau.s) };
            if (d.ausfuellen && "felder" in d.ausfuellen) d.ausfuellen = { ...d.ausfuellen, seiten: d.ausfuellen.seiten.length === f.reihe.length ? nimm(d.ausfuellen.seiten) : d.ausfuellen.seiten, felder: d.ausfuellen.felder.map((x) => ({ ...x, page: Math.max(0, f.reihe.indexOf(x.page)) })) };
            aus.rueck.push({ id, pfad: s.storedPath, summe: s.checksum!, vorherSumme: f.alt.checksum, vorher, volltext: f.hatteVoll, protokoll: eintrag(a, am, "Seiten geordnet", id, `Neue Reihenfolge: ${f.reihe.map((i) => i + 1).join(", ")}. Das unveränderte Original bleibt an der Unterlage.`) }); aus.ids.push(id);
          }
          for (const id of anders) { const f = fertig.get(id)!; if (!aus.nicht.some((x) => x.id === id)) aus.nicht.push({ id, titel: f.alt.titel || f.alt.originalName, grund: GRUND.anders }); }
          if (aus.ids.length) await akteNachAbgleichSchreiben(h, akte, revision, "Seiten geordnet", `${aus.ids.length} ${aus.ids.length === 1 ? "Unterlage" : "Unterlagen"}.`); });
        if (schalter("__seitenHalt2")) throw new Error("HALT"); // Probe: hartes Ende nach dem Umstellen, vor dem vollen Text
        await volltexteNachholen().catch(() => undefined); // sonst beim nächsten Start
      });
      for (const id of aus.ids) { const t = fertig.get(id)!.text; if (t) await readLocalDocumentFile(h, id).then((f) => textMerken(f, t)).catch(() => undefined); } // sonst fände die Bedeutungssuche den alten Text
      aus.ids.forEach(vergessen); if (aus.ids.length) bearbeitetMerken(aus.ids); return aus;
    },
    /** „Original zurückholen“: die Datei von vor der ersten Bearbeitung ist wieder die gezeigte. EIN Schreiben, erst nach Lesen und Prüfen des Originals; die bearbeitete Datei bleibt für „Rückgängig“ liegen.
     *  War nur die Reihenfolge anders, geht der gelesene Text in die alte Reihenfolge mit. (`originalWiederherstellen` der Familienakte löscht die bearbeitete sofort und kennt den Text nicht.) */
    async original(id: string): Promise<SeitenErgebnis> {
      await halten(); return sperre(async () => {
        await volltexteNachholen(); const h = await browserVault(), d0 = ((await listLocalDocuments(h)) as Dok[]).find((x) => x.id === id), titel = d0?.titel || d0?.originalName || "", aus: SeitenErgebnis = { ids: [], rueck: [], nicht: [], ohneText: [], angehalten: false }, nein = (grund: string) => { aus.nicht.push({ id, titel, grund }); return aus; };
        if (!d0 || d0.aussortiert) return nein(GRUND.weg); if (!d0.original) return nein("Hier gibt es kein anderes Original."); if (await entwurfDa(id)) return nein(GRUND.offen);
        try { await originalDatei(h, d0.original); } catch (e) { return nein(e instanceof Error ? e.message : String(e)); }
        const datei = await dokumentDateiOderNull(h, d0).catch(() => null), vorherSumme = d0.checksum || (datei ? await fileChecksum(datei) : ""), st = d0.seitenStand && d0.seitenStand.summe === d0.checksum ? d0.seitenStand : null, voll = d0.volltext ? await dokumentVolltext(h, d0) : null;
        let text: string | null = null; const lage = st ? (st.abdruck === abdruck(d0) ? st.text : st.datei) : [];
        if ((d0.textAuszug || d0.volltext) && lage.some((x, i) => x !== i) && !schalter("__originalOhneText")) { const l = await seitenTexte(d0, datei, lage.length); if (l) text = l.map((_, k) => l[lage.indexOf(k)]).join(SEITENWECHSEL); else aus.ohneText.push(titel); }
        await registerErneut(async () => { aus.ids = []; aus.rueck = []; const { akte, revision } = await akteFuerAbgleich(h), a = akte as unknown as Akte, d = a.documents.find((x) => x.id === id), o = d?.original, am = new Date().toISOString(); a.auditLog ||= [];
          if (!d || !o || d.storedPath !== d0.storedPath || o.checksum !== d0.original!.checksum) return;
          const vorher = vorherVon(d), zurueck = <T,>(l: T[]) => l.map((_, k) => l[st!.datei.indexOf(k)]);
          dateiSetzen(d, { pfad: o.pfad, summe: o.checksum, groesse: o.sizeBytes }, am); d.originalName = o.name; d.mimeType = o.mimeType; delete d.original; delete d.seitenStand; d.pdfRueckgabe = { sitzung: crypto.randomUUID(), quelle: vorherSumme, ergebnis: o.checksum, original: true }; // daran holen andere Geräte die richtige Datei
          if (text !== null) neuerText(d, text, voll?.quelle || "eingang", am);
          if (st && d.genau?.s?.length === st.datei.length) d.genau = { ...d.genau, s: zurueck(d.genau.s) };
          if (d.ausfuellen && "felder" in d.ausfuellen) d.ausfuellen = st ? { ...d.ausfuellen, seiten: d.ausfuellen.seiten.length === st.datei.length ? zurueck(d.ausfuellen.seiten) : d.ausfuellen.seiten, felder: d.ausfuellen.felder.map((x) => ({ ...x, page: st.datei[x.page] ?? 0 })) } : { ...d.ausfuellen, felder: [] };
          const protokoll = eintrag(a, am, "Original zurückgeholt", id, "Gezeigt wird wieder die unveränderte Datei von vor der ersten Bearbeitung.");
          await akteNachAbgleichSchreiben(h, akte, revision, "Original zurückgeholt", titel); aus.ids = [id]; aus.rueck = [{ id, pfad: o.pfad, summe: o.checksum, vorherSumme, vorher, volltext: voll ? { am: voll.am, quelle: voll.quelle, text: voll.text } : null, protokoll }]; });
        if (!aus.ids.length) return nein(GRUND.anders); if (schalter("__seitenHalt2")) throw new Error("HALT");
        await volltexteNachholen().catch(() => undefined); if (text) await readLocalDocumentFile(h, id).then((f) => textMerken(f, text!)).catch(() => undefined); vergessen(id); bearbeitetMerken([id]); return aus; });
    },
    /** „Rückgängig“: Datei, Prüfsumme und Text genau wie vorher – nur, wenn seitdem niemand die Datei geändert hat und die von vorher noch da und unverändert ist. Sonst bleibt alles, wie es ist, mit Grund. */
    zurueck: (rueck: SeitenRueck[]): Promise<SeitenZurueck> => sperre(async () => {
      const h = await browserVault(), aus: SeitenZurueck = { n: 0, ids: [], nicht: [] }, je = new Map(((await listLocalDocuments(h)) as Dok[]).map((d) => [d.id, d])), von = new Map<string, SeitenRueck>(), passt = (d: Dok | undefined, z: SeitenRueck) => !!d && !d.aussortiert && d.storedPath === z.pfad && d.checksum === z.summe;
      const nein = (id: string, grund: string) => { const d = je.get(id); aus.nicht.push({ id, titel: d?.titel || d?.originalName || "", grund }); };
      for (const z of rueck) { const d = je.get(z.id); if (!d || d.aussortiert) { nein(z.id, GRUND.weg); continue; } if (!passt(d, z)) { nein(z.id, GRUND.anders); continue; } if (await entwurfDa(z.id)) { nein(z.id, GRUND.offen); continue; }
        const datei = schalter("__seitenBlindZurueck") ? undefined : await dokumentDateiOderNull(h, { ...d, ...z.vorher } as LocalDocument).catch(() => null); if (datei === null || (datei && await fileChecksum(datei) !== z.vorherSumme)) { nein(z.id, GRUND.altWeg); continue; }
        von.set(z.id, z); }
      if (!von.size) return aus;
      await registerErneut(async () => { aus.ids = []; const { akte, revision } = await akteFuerAbgleich(h), a = akte as unknown as Akte, am = new Date().toISOString(); a.auditLog ||= [];
        for (const d of a.documents) { const z = von.get(d.id); if (!z || !passt(d, z)) continue;
          for (const k of FELDER) if (k in z.vorher) (d as Record<string, unknown>)[k] = structuredClone((z.vorher as Record<string, unknown>)[k]); else delete (d as Record<string, unknown>)[k];
          if (z.volltext) d.textOffen = z.volltext; d.updatedAt = am; eintrag(a, am, "Seiten wie vorher", d.id, "Zurückgenommen, wie vorher."); aus.ids.push(d.id); }
        if (aus.ids.length) await akteNachAbgleichSchreiben(h, akte, revision, "Seiten wie vorher", `${aus.ids.length} zurück.`); });
      for (const id of von.keys()) if (!aus.ids.includes(id)) nein(id, GRUND.anders);
      await volltexteNachholen().catch(() => undefined); aus.n = aus.ids.length; aus.ids.forEach(vergessen); if (aus.n) bearbeitetMerken(aus.ids); return aus;
    }),
    aufraeumen,
  };
}
