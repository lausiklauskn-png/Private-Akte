// Seiten einer PDF in der Akte selbst ordnen (0.9.72): neue Reihenfolge oder umkehren, auch für viele Unterlagen. Die Unterlage bleibt dieselbe (Kennung, Titel, Zuordnung, Verknüpfungen).
// Sicher geschrieben: 1. neue Datei daneben schreiben und zurücklesen, 2. EIN Schreiben des Registers stellt Datei, Prüfsumme und Text zusammen um, 3. erst danach der volle Text als eigene
// Datei – bis dahin steht er im Register (`textOffen`), beim nächsten Start wird er nachgeholt. Endet die App dazwischen hart, gilt der alte oder der neue Stand, nie eine Mischung.
// Die Datei von vorher bleibt: beim ersten Mal als Original der Unterlage (wie „Original bleibt“ der Familienakte), sonst bis zum nächsten Ordnen. Unterschriebene und geschützte PDF bleiben, wie sie sind.
import { browserVault, akteFuerAbgleich, akteNachAbgleichSchreiben, beginLocalPdfEdit, dokumentDateiAblegen, dokumentVolltext, fileChecksum, listLocalDocuments, readLocalDocumentFile, vaultInternalsForTests, volltextNachAbgleich, TEXTAUSZUG_MAX, type LocalDocument } from "../klone/familienakte/app/local-vault.ts";
import { originalFesthalten } from "../klone/familienakte/lib/original-fassung.ts";
import { volltextBauen, volltextNoetig, type VolltextQuelle } from "../klone/familienakte/lib/volltext.ts";
import { istProOriginal } from "../klone/familienakte/app/pro-tresor.ts";
import { istPdf, pdfSeitenText, textLesen, textMerken, SEITENWECHSEL } from "./text-lesen.ts";
import { pdfLib } from "./steuer.ts";

type Volltext = { am: string; quelle: VolltextQuelle; text: string };
type Dok = LocalDocument & { titel?: string | null; textAuszug?: string | null; textOffen?: Volltext };
type Altdatei = { dokumentId: string; pfad: string; checksum: string };
type Akte = { documents: Dok[]; auditLog: Array<Record<string, unknown>>; pdfAltdateien?: Altdatei[] };
export type SeitenAuftrag = { id: string; /** alte Seitennummern (ab 0) in neuer Reihenfolge; fehlt sie, wird umgekehrt */ reihe?: number[] };
/** Stand davor, genau so weit, wie das Ordnen ihn ändert. */
export type SeitenRueck = { id: string; pfad: string; summe: string; vorher: Partial<Dok>; volltext: Volltext | null; protokoll: string };
export type SeitenErgebnis = { ids: string[]; rueck: SeitenRueck[]; nicht: Array<{ id: string; titel: string; grund: string }>; ohneText: string[]; angehalten: boolean };
type Hilfen = { sperre: <T>(f: () => Promise<T>) => Promise<T>; registerErneut: <T>(f: () => Promise<T>) => Promise<T>; bearbeitetMerken: (ids: string[]) => void; entwurfDa: (id: string) => Promise<boolean>; vergessen: (id: string) => void };

export const GRUND = { unterschrieben: "Unterschrieben: nicht geändert, sonst wäre die Unterschrift ungültig.", geschuetzt: "Geschützt (Passwort): die Seiten lassen sich nicht umstellen.", unlesbar: "Die PDF lässt sich nicht lesen.", eine: "Hat nur eine Seite.",
  keine: "Nur PDF haben Seiten.", offen: "Hat noch nicht gespeicherte Änderungen. Bitte erst öffnen und speichern.", tresor: "Liegt im gemeinsamen Tresor und bleibt dort unverändert.", anders: "Wurde inzwischen geändert.", weg: "Ist nicht mehr in der Akte." };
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
  if (ab[0] > 40 || ab.some((i, n) => { const l = (ab[n + 1] ?? t.k.length) - i; return l < laengen[n] * 0.5 || l > laengen[n] * 2 + 60; })) return null; const stellen = ab.map((i, n) => (n ? t.ort[i] : 0)); return stellen.map((s, i) => text.slice(s, stellen[i + 1] ?? text.length).trim());
}
/** Text je Seite, wie er gespeichert ist. Ohne `lesen` wird nichts erkannt (schnell, für viele); null = nicht nach Seiten zu trennen. */
export async function seitenTexte(d: Pick<Dok, "id" | "volltext" | "textAuszug">, datei: File, seiten: number | null, lesen?: (seite: number, von: number) => void): Promise<string[] | null> {
  const voll = d.volltext ? await dokumentVolltext(await browserVault(), d) : null, text = voll?.text || d.textAuszug || "";
  const wechsel = text.split(/\s*\f\s*/); if (text.includes("\f") && (seiten === null || wechsel.length === seiten)) return wechsel;
  const ebene = await pdfSeitenText(datei).catch(() => [] as string[]), n = seiten ?? ebene.length; if (n < 2) return null;
  if (text && ebene.length === n) { const r = nachSeitenTeilen(text, ebene); if (r) return r; }
  const absaetze = text.split(/\n{2,}/); if (absaetze.length === n) return absaetze;
  if (ebene.length === n && ebene.every((e) => kern(e).k.length >= 12)) return ebene;
  if (!text || !lesen) return null;
  try { const r = await textLesen(datei, { schritt: lesen }); return r.seiten?.length === n && r.text ? r.seiten : null; } catch { return null; }
}
const auszug = (t: string) => t.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, TEXTAUSZUG_MAX);

export function seitenBauen({ sperre, registerErneut, bearbeitetMerken, entwurfDa, vergessen }: Hilfen) {
  const FELDER = ["storedPath", "relativePath", "checksum", "sizeBytes", "storageLocations", "oneDrivePath", "original", "textAuszug", "volltext", "genau", "ausfuellen", "proUebergabe", "proBezug", "textOffen"] as const;
  const eintrag = (a: Akte, am: string, action: string, recordId: string, details: string) => { const id = crypto.randomUUID(); a.auditLog.unshift({ id, at: am, action, recordId, details }); return id; };
  /** Dateien, auf die nichts mehr zeigt, räumt der Kern beim nächsten Ordnen weg (`pdfAltdateien`, mit Prüfung der Prüfsumme). */
  const altdateien = async (h: FileSystemDirectoryHandle, a: Akte, neu: Altdatei[]) => { const index = (await vaultInternalsForTests.readIndex(h)) as unknown as Akte, gebraucht = new Set(a.documents.flatMap((d) => [d.storedPath, d.original?.pfad]));
    const alle = new Map([...(index.pdfAltdateien || []), ...neu].map((x) => [x.pfad, x])); a.pdfAltdateien = [...alle.values()].filter((x) => !gebraucht.has(x.pfad)); };
  /** Voller Text als eigene Datei: erst wenn das Register schon umgestellt ist. */
  async function volltexteNachholen(): Promise<number> {
    const h = await browserVault(), offen = ((await listLocalDocuments(h)) as Dok[]).filter((d) => d.textOffen); if (!offen.length) return 0;
    const fertig = new Map<string, NonNullable<Dok["volltext"]>>(); for (const d of offen) fertig.set(d.id, await volltextNachAbgleich(h, d, volltextBauen(d.id, d.textOffen!.text, d.textOffen!.quelle, d.textOffen!.am)));
    await registerErneut(async () => { const { akte, revision } = await akteFuerAbgleich(h), a = akte as unknown as Akte; let n = 0; for (const d of a.documents) { const v = fertig.get(d.id); if (v && d.textOffen?.am === v.am) { d.volltext = v; delete d.textOffen; n++; } } if (n) await akteNachAbgleichSchreiben(h, akte, revision, "Seiten geordnet", "Voller Text in neuer Reihenfolge abgelegt."); });
    return offen.length;
  }
  return {
    seitenTexte,
    /** Beim Start: was ein hartes Ende zwischen Register und vollem Text liegen ließ. */
    nachholen: async () => schalter("__seitenOhneNachholen") ? 0 : sperre(volltexteNachholen),
    async ordnen(auftraege: SeitenAuftrag[], o: { schritt?: (nr: number, von: number, titel: string, seite?: number, seiten?: number) => void; signal?: AbortSignal; /** die Dokumentansicht speichert ihren eigenen Entwurf */ eigenerEntwurf?: boolean } = {}): Promise<SeitenErgebnis> {
      const h = await browserVault(), aus: SeitenErgebnis = { ids: [], rueck: [], nicht: [], ohneText: [], angehalten: false };
      type Fertig = { alt: Dok; abgelegt: LocalDocument; reihe: number[]; text: string | null; quelle: VolltextQuelle; hatteVoll: Volltext | null };
      const fertig = new Map<string, Fertig>(); let nr = 0;
      await sperre(async () => { await volltexteNachholen(); const erstes = auftraege[0]; if (erstes) await beginLocalPdfEdit(h, erstes.id).catch(() => undefined); }); // räumt nebenbei die nicht mehr gebrauchten Dateien früherer Schritte weg
      for (const x of auftraege) {
        if (o.signal?.aborted) { aus.angehalten = true; break; } nr++;
        const d = ((await listLocalDocuments(h)) as Dok[]).find((y) => y.id === x.id), titel = d?.titel || d?.originalName || "";
        try {
          if (!d || d.aussortiert) throw new Nicht(GRUND.weg); o.schritt?.(nr, auftraege.length, titel);
          if (istProOriginal(d.storedPath)) throw new Nicht(GRUND.tresor);
          if (!o.eigenerEntwurf && await entwurfDa(d.id)) throw new Nicht(GRUND.offen);
          const datei = await readLocalDocumentFile(h, d.id); if (!istPdf(datei)) throw new Nicht(GRUND.keine);
          const summe = await fileChecksum(datei); if (d.checksum && d.checksum !== summe) throw new Nicht(GRUND.anders);
          const r = await umhaengen(new Uint8Array(await datei.arrayBuffer()), x.reihe); if (!r) continue;
          const hatText = !!(d.textAuszug || d.volltext), voll = d.volltext ? await dokumentVolltext(h, d) : null, texte = hatText && !schalter("__seitenTextBleibt") ? await seitenTexte(d, datei, r.reihe.length, (s, n) => o.schritt?.(nr, auftraege.length, titel, s, n)) : null;
          if (hatText && !texte) aus.ohneText.push(titel);
          const text = texte ? r.reihe.map((i) => texte[i] || "").join(SEITENWECHSEL) : null, neu = new File([r.bytes as BlobPart], d.originalName, { type: "application/pdf", lastModified: datei.lastModified });
          // neben die alte Datei, mit Zurücklesen (Baustein des Klons: überschreibt nie eine andere Datei)
          const abgelegt = await dokumentDateiAblegen(h, { ...d, checksum: await fileChecksum(neu), sizeBytes: neu.size } as LocalDocument, neu);
          fertig.set(d.id, { alt: { ...d, checksum: summe }, abgelegt, reihe: r.reihe, text, quelle: voll?.quelle || "eingang", hatteVoll: voll ? { am: voll.am, quelle: voll.quelle, text: voll.text } : null });
        } catch (e) { aus.nicht.push({ id: x.id, titel, grund: e instanceof Nicht ? e.message : `Nicht geändert: ${e instanceof Error ? e.message : String(e)}` }); }
      }
      if (!fertig.size) return aus;
      if (schalter("__seitenHalt1")) throw new Error("HALT"); // Probe: hartes Ende vor dem Umstellen
      await sperre(async () => {
        await registerErneut(async () => { aus.rueck = []; aus.ids = []; const { akte, revision } = await akteFuerAbgleich(h), a = akte as unknown as Akte, am = new Date().toISOString(), alt: Altdatei[] = [], anders: string[] = []; a.auditLog ||= [];
          for (const [id, f] of fertig) {
            const d = a.documents.find((x) => x.id === id); if (!d || d.aussortiert || d.storedPath !== f.alt.storedPath || (d.checksum || f.alt.checksum) !== f.alt.checksum) { anders.push(id); alt.push({ dokumentId: id, pfad: f.abgelegt.storedPath, checksum: f.abgelegt.checksum! }); continue; }
            const vorher: Partial<Dok> = structuredClone(Object.fromEntries(FELDER.filter((k) => k in d).map((k) => [k, (d as Record<string, unknown>)[k]]))), s = f.abgelegt, nimm = <T,>(l: T[]) => f.reihe.map((i) => l[i]);
            const original = originalFesthalten(d as never, f.alt.checksum!, am); if (original.pfad !== d.storedPath) alt.push({ dokumentId: id, pfad: d.storedPath, checksum: f.alt.checksum! });
            const ort = d.storageLocations?.find((l) => l.path === d.storedPath);
            Object.assign(d, { original, storedPath: s.storedPath, relativePath: s.storedPath, checksum: s.checksum, sizeBytes: s.sizeBytes, updatedAt: am, ...(d.oneDrivePath === d.storedPath ? { oneDrivePath: s.storedPath } : {}),
              storageLocations: [...(d.storageLocations || []).filter((l) => l !== ort), { ...(ort || s.storageLocations![0]), path: s.storedPath, checksum: s.checksum, fileSize: s.sizeBytes, verifiedAt: am }] });
            if (d.proUebergabe) { d.proBezug ||= d.proUebergabe.id; delete d.proUebergabe; }
            if (f.text !== null) { d.textAuszug = auszug(f.text);
              if (d.volltext || volltextNoetig(f.text, TEXTAUSZUG_MAX)) { const v = volltextBauen(id, f.text, f.quelle, am); d.textOffen = { am, quelle: f.quelle, text: v.text }; d.volltext = { pfad: d.volltext?.pfad || "", zeichen: v.text.length, seiten: v.seiten.length, quelle: f.quelle, am }; } }
            if (d.genau?.s?.length === f.reihe.length) d.genau = { ...d.genau, s: nimm(d.genau.s) };
            if (d.ausfuellen && "felder" in d.ausfuellen) d.ausfuellen = { ...d.ausfuellen, seiten: d.ausfuellen.seiten.length === f.reihe.length ? nimm(d.ausfuellen.seiten) : d.ausfuellen.seiten, felder: d.ausfuellen.felder.map((x) => ({ ...x, page: Math.max(0, f.reihe.indexOf(x.page)) })) };
            aus.rueck.push({ id, pfad: s.storedPath, summe: s.checksum!, vorher, volltext: f.hatteVoll, protokoll: eintrag(a, am, "Seiten geordnet", id, `Neue Reihenfolge: ${f.reihe.map((i) => i + 1).join(", ")}. Das unveränderte Original bleibt an der Unterlage.`) }); aus.ids.push(id);
          }
          await altdateien(h, a, alt);
          for (const id of anders) { const f = fertig.get(id)!; if (!aus.nicht.some((x) => x.id === id)) aus.nicht.push({ id, titel: f.alt.titel || f.alt.originalName, grund: GRUND.anders }); }
          if (aus.ids.length || alt.length) await akteNachAbgleichSchreiben(h, akte, revision, "Seiten geordnet", `${aus.ids.length} ${aus.ids.length === 1 ? "Unterlage" : "Unterlagen"}.`); });
        if (schalter("__seitenHalt2")) throw new Error("HALT"); // Probe: hartes Ende nach dem Umstellen, vor dem vollen Text
        await volltexteNachholen().catch(() => undefined); // sonst beim nächsten Start
      });
      for (const id of aus.ids) { const t = fertig.get(id)!.text; if (t) await readLocalDocumentFile(h, id).then((f) => textMerken(f, t)).catch(() => undefined); } // sonst fände die Bedeutungssuche den alten Text
      aus.ids.forEach(vergessen); if (aus.ids.length) bearbeitetMerken(aus.ids); return aus;
    },
    /** „Rückgängig“: Datei, Prüfsumme und Text genau wie vorher – nur, wenn seitdem niemand die Datei geändert hat. */
    zurueck: (rueck: SeitenRueck[]) => sperre(async () => {
      const h = await browserVault(), von = new Map(rueck.map((x) => [x.id, x])); let ids: string[] = [];
      await registerErneut(async () => { ids = []; const { akte, revision } = await akteFuerAbgleich(h), a = akte as unknown as Akte, am = new Date().toISOString(), alt: Altdatei[] = []; a.auditLog ||= [];
        for (const d of a.documents) { const z = von.get(d.id); if (!z || d.storedPath !== z.pfad || d.checksum !== z.summe) continue;
          alt.push({ dokumentId: d.id, pfad: d.storedPath, checksum: d.checksum! });
          for (const k of FELDER) if (k in z.vorher) (d as Record<string, unknown>)[k] = structuredClone((z.vorher as Record<string, unknown>)[k]); else delete (d as Record<string, unknown>)[k];
          if (z.volltext) d.textOffen = z.volltext; d.updatedAt = am; eintrag(a, am, "Seiten wie vorher", d.id, "Das Ordnen der Seiten ist zurückgenommen."); ids.push(d.id); }
        await altdateien(h, a, alt); if (ids.length) await akteNachAbgleichSchreiben(h, akte, revision, "Seiten wie vorher", `${ids.length} zurück.`); });
      await volltexteNachholen().catch(() => undefined); ids.forEach(vergessen); if (ids.length) bearbeitetMerken(ids); return ids.length;
    }),
  };
}
