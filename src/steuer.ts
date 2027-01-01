// Steuermappe der Privaten Akte (08.12.2026, Bausitzung H; Vorbild Familienakte Bausitzung D, PR #333 dort).
// Der Kern kommt unverändert aus dem Klon der Familienakte (`lib/steuermappe.ts`: Kategorien, Vorschlag, Mappe, JSON, CSV, Belegnamen;
// `dokumentSteuerSetzen` am Register; `textAlsPdf`, `zipBauen`). Hier nur der Klebstoff der Akte:
//  - Quelle `private-akte` und Posten-Kennungen `pa-…` statt `fa-…` (dieselben Dokument-Nummern gibt es in beiden Akten),
//  - Speichern über „Speichern unter“ der Hülle, Übergabe über `PaTresor.senden` (nur ins Fach Eingang-BookLedgerPro),
//  - die Mappen-PDF fügt die PDF-Belege mit pdf-lib aus dem Klon von Workflow PDF zusammen.
import { ausgabeArt, hinaus } from "./dokument.ts";
import { listLocalDocuments, readLocalDocumentFile, dokumentSteuerSetzen, browserVault, type LocalDocument } from "../klone/familienakte/app/local-vault.ts";
import { STEUER_KATEGORIEN, SITUATION_START, eur, kategorieTipp, kategorieVon, mappeBauen, merkmalLesen, situationChips, situationLesen, steuerJahre, steuerOffen, steuerVorschlag,
  belegName, postenId, steuerCsv, steuermappeJson, uebersichtText,
  type SteuerDokument, type SteuerMappe, type SteuerMerkmal, type SteuerPerson, type SteuerSituation } from "../klone/familienakte/lib/steuermappe.ts";
import { vonDokument } from "./betraege.ts";
import { textAlsPdf } from "../klone/familienakte/lib/text-pdf.ts";
import { zipBauen } from "../klone/familienakte/lib/zip-schreiben.ts";

export const STEUER_QUELLE = "private-akte";
const SITUATION = "pa_steuer_situation_v1";
const PRO_GRENZE = 20 * 1024 * 1024;
const hex = async (d: Blob | Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", d instanceof Blob ? await d.arrayBuffer() : (d as Uint8Array<ArrayBuffer>)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const istPdf = (f: File) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
/** Posten-Kennung der Akte: der Kern vergibt `fa-<dokument>-<schlüssel>`; hier `pa-…`, sonst fielen Posten beider Akten in BookLedgerPro zusammen. */
export const paId = (id: string) => id.replace(/^fa-/, "pa-");

/** LocalDocument → Sicht der Steuermappe (wie `steuerDokument` der Familienakte, dort in der React-Seite). */
export function steuerDokument(d: LocalDocument): SteuerDokument {
  const betraege = vonDokument(d); // mit Rolle, auch von Hand Berichtigtes (0.9.71; die Familienakte gibt sie genauso mit)
  return { id: d.id, titel: (d.titel || d.originalName.replace(/\.[A-Za-z0-9]{1,6}$/, "").replace(/_/g, " ")).replace(/\s+/g, " ").trim(), name: d.originalName, datum: d.documentDate,
    hinzugefuegt: d.addedAt, bereich: d.category, text: d.textAuszug, mime: d.mimeType, groesse: d.sizeBytes, sha256: d.checksum || null, steuer: merkmalLesen(d.steuer), aussortiert: !!d.aussortiert, ...(betraege.length ? { betraege } : {}) };
}
function situationHolen(): SteuerSituation { try { return situationLesen(JSON.parse(localStorage.getItem(SITUATION) || "null")); } catch { return SITUATION_START; } }
/** Die offenen Vorschläge lesen den Text jeder Unterlage: einmal je gelesenem Bestand und Situation, nicht bei jedem Zeichnen. */
let offenGemerkt: { docs: SteuerDokument[]; situation: string; offen: ReturnType<typeof steuerOffen> } | null = null;
function offeneVon(docs: SteuerDokument[]) { const s = situationHolen(), k = JSON.stringify(s); if (offenGemerkt?.docs !== docs || offenGemerkt.situation !== k) offenGemerkt = { docs, situation: k, offen: steuerOffen(docs, s) }; return offenGemerkt.offen; }
function situationMerken(s: SteuerSituation) { try { localStorage.setItem(SITUATION, JSON.stringify(s)); } catch { /* gilt bis zum Neuladen */ } }
/** „Wem gehört dieses Handy?“ – derselbe Merker wie der Kalender der Familienakte im Rahmen (je Gerät). */
function ich(): string | null { try { return localStorage.getItem("familienakte-ich-v1") || null; } catch { return null; } }

/** JSON für BookLedgerPro: Format der Familienakte (Brief BOOKLEDGERPRO_2026-12-08_STEUERMAPPE-FORMAT), Quelle und Kennungen der Akte. */
export function mappeJson(mappe: SteuerMappe, personen: SteuerPerson[], wer: string | null, opt: Parameters<typeof steuermappeJson>[3] = {}) {
  const j = steuermappeJson(mappe, personen, wer, opt);
  return { ...j, quelle: STEUER_QUELLE, posten: j.posten.map((p) => ({ ...p, id: paId(p.id), ...(p.ersetzt ? { ersetzt: paId(p.ersetzt) } : {}) })) };
}

const ORDNER = (id: string) => STEUER_KATEGORIEN.findIndex((k) => k.id === id) + 1;
type Beleg = { name: string; ordner: string; file: File; dokumentId: string; sha256: string };
async function belegeLesen(mappe: SteuerMappe) {
  const h = await browserVault(); const belege: Beleg[] = []; const fehlend: string[] = [];
  for (const [i, b] of mappe.belege.entries()) {
    try {
      const ablage = await readLocalDocumentFile(h, b.dokument.id), roh = await hinaus(ablage, await ausgabeArt(b.dokument.id));
      const file = new File([roh], b.dokument.name, { type: b.dokument.mime || roh.type });
      const k = kategorieVon(b.merkmal.kategorie)!;
      belege.push({ name: belegName(b, i + 1), ordner: `${String(ORDNER(k.id)).padStart(2, "0")}_${k.wort.replace(/&/g, "und").replace(/[^\p{L}\p{N} ]+/gu, "").trim().replace(/\s+/g, "_")}`,
        file, dokumentId: b.dokument.id, sha256: (roh === ablage && b.dokument.sha256) || await hex(file) });
    } catch { fehlend.push(b.dokument.titel); }
  }
  return { belege, fehlend };
}
/** pdf-lib aus dem Klon von Workflow PDF (unverändert), erst wenn gebraucht – immer zusammen mit dem Baustein pro-pdf-rein.js, der beim Speichern
 *  weglässt, was entfernt wurde (0.9.60). Fehlt er, gibt es auch kein pdf-lib: lieber nicht bearbeiten als Entferntes unbemerkt weitergeben. */
let pdfLibLaeuft: Promise<any> | null = null;
export function pdfLib(): Promise<{ PDFDocument: { create: () => Promise<any>; load: (b: Uint8Array, o?: unknown) => Promise<any> } } | null> {
  const w = window as unknown as { PDFLib?: any; WFPPdfRein?: any };
  const skript = (pfad: string) => new Promise<void>((ja, nein) => { const s = document.createElement("script"); s.src = new URL(pfad, document.baseURI).href;
    s.onload = () => ja(); s.onerror = () => nein(new Error(pfad)); document.head.appendChild(s); });
  if (!pdfLibLaeuft) pdfLibLaeuft = (async () => {
    if (!w.PDFLib) await skript("klone/workflow-pdf/vendor/pdf-lib.min.js"); if (!w.WFPPdfRein) await skript("vendor/dokument/pro-pdf-rein.js");
    w.WFPPdfRein.melden = (grund: string) => window.dispatchEvent(new CustomEvent("pa-pdf-rest", { detail: grund }));
    return w.WFPPdfRein.speichernUmhuellen(w.PDFLib) ? w.PDFLib : null;
  })().catch(() => null).then((L) => { if (!L) pdfLibLaeuft = null; return L; });
  return pdfLibLaeuft;
}
async function mappePdf(mappe: SteuerMappe, situation: SteuerSituation, personen: SteuerPerson[], belege: Beleg[]) {
  const uebersicht = textAlsPdf(uebersichtText(mappe, situation, personen).replace("mit der Familienakte", "mit der Privaten Akte"), `Steuermappe ${mappe.jahr}`);
  const pdfs = belege.filter((b) => istPdf(b.file));
  if (!pdfs.length) return { bytes: uebersicht, nurUebersicht: false };
  try {
    const L = await pdfLib(); if (!L) throw new Error("pdf-lib fehlt");
    const ziel = await L.PDFDocument.create();
    for (const d of [uebersicht, ...await Promise.all(pdfs.map(async (b) => new Uint8Array(await b.file.arrayBuffer())))]) {
      const q = await L.PDFDocument.load(d, { ignoreEncryption: true });
      for (const s of await ziel.copyPages(q, q.getPageIndices())) ziel.addPage(s);
    }
    return { bytes: await ziel.save() as Uint8Array, nurUebersicht: false };
  } catch { return { bytes: uebersicht, nurUebersicht: true }; }
}
type PaTresor = { senden: (o: Record<string, string>) => Promise<{ entryId: string; sha256: string; size: number; stand: string }> };
// Über die Hülle (window.PATresor in app.js): sie zeigt, was der Tresor in seiner Antwort meldet (0.9.71).
const paTresor = (): PaTresor | null => { const huelle = (window as unknown as { PATresor?: () => PaTresor | null }).PATresor; if (huelle) { const t = huelle(); return t && t.senden ? t : null; } const c = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: { PaTresor?: PaTresor } } }).Capacitor;
  return c && c.isNativePlatform && c.isNativePlatform() && c.Plugins?.PaTresor?.senden ? c.Plugins.PaTresor : null; };
const b64 = async (f: Blob) => { const u = new Uint8Array(await f.arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
async function senden(t: PaTresor, file: File, dokumentId: string, bezug: string) {
  if (!file.size || file.size > PRO_GRENZE) throw new Error(`${file.name}: leer oder über 20 MB.`);
  const sha = await hex(file);
  const r = await t.senden({ ziel: "bookledgerpro", transferId: `pa-${sha.slice(0, 40)}`, documentId: dokumentId, bezug, name: file.name, mime: file.type || "application/octet-stream", data: await b64(file) });
  if (!r || r.sha256 !== sha || r.size !== file.size) throw new Error("Der Tresor hat die Weitergabe nicht passend bestätigt.");
}

export const steuer = {
  kategorien: STEUER_KATEGORIEN, eur, situationChips, kategorieTipp, paId,
  situation: situationHolen, situationSetzen: (s: unknown) => { const n = situationLesen(s); situationMerken(n); return n; },
  async dokumente() { return (await listLocalDocuments(await browserVault())).map(steuerDokument); },
  /** Auch Jahre, aus denen nur Vorschläge warten (0.9.88). */
  jahre: (docs: SteuerDokument[]) => steuerJahre(docs, offeneVon(docs)),
  mappe: (docs: SteuerDokument[], jahr: number) => mappeBauen(docs, jahr, situationHolen(), offeneVon(docs)),
  vorschlag: (d: SteuerDokument) => steuerVorschlag({ titel: d.titel, name: d.name, text: d.text, datum: d.datum, hinzugefuegt: d.hinzugefuegt, bereich: d.bereich, betraege: d.betraege }, situationHolen()),
  /** Merkmal setzen (ja mit Jahr/Kategorie/Person/Betrag, „nein“ = gehört nicht hinein, null = wieder offen). Kern des Klons. */
  async setzen(id: string, m: Partial<SteuerMerkmal> | null) {
    // Was zuletzt an BookLedgerPro ging, bleibt gemerkt – eine Korrektur trägt dann „ersetzt“ (wie der Dialog der Familienakte).
    const h = await browserVault(), alt = m && m.uebergeben === undefined ? merkmalLesen((await listLocalDocuments(h)).find((d) => d.id === id)?.steuer) : null;
    const steuer = m ? merkmalLesen({ am: new Date().toISOString(), ...(alt?.uebergeben ? { uebergeben: alt.uebergeben } : {}), ...m }) : null;
    if (m && !steuer) throw new Error("Jahr oder Kategorie fehlt.");
    return dokumentSteuerSetzen(h, [{ id, steuer }]);
  },
  kannWeitergeben: () => !!paTresor(),
  /** Die Daten für BookLedgerPro, wie sie im ZIP und im Tresor liegen (für Ansicht und Probe). */
  json: (mappe: SteuerMappe, personen: SteuerPerson[]) => mappeJson(mappe, personen, ich()),
  /** „Als PDF + Tabelle speichern“: ZIP mit Mappen-PDF, CSV, JSON und den Belegen einzeln (wie die Familienakte). */
  async zip(mappe: SteuerMappe, personen: SteuerPerson[]) {
    if (!mappe.belege.length) throw new Error(`In der Steuermappe ${mappe.jahr} liegt noch kein Beleg.`);
    const situation = situationHolen(), { belege, fehlend } = await belegeLesen(mappe), pdf = await mappePdf(mappe, situation, personen, belege);
    const csv = new TextEncoder().encode(steuerCsv(mappe, personen)), pdfName = `Steuermappe_${mappe.jahr}.pdf`, csvName = `Steuermappe_${mappe.jahr}.csv`;
    const json = mappeJson(mappe, personen, ich(), { sha256: Object.fromEntries(belege.map((b) => [b.dokumentId, b.sha256])), anlagen: { mappePdf: { name: pdfName, sha256: await hex(pdf.bytes) }, tabelle: { name: csvName, sha256: await hex(csv) } } });
    const inhalt = [{ name: pdfName, daten: pdf.bytes }, { name: csvName, daten: csv }, { name: `steuermappe-${mappe.jahr}.json`, daten: new TextEncoder().encode(JSON.stringify(json, null, 2)) }];
    for (const b of belege) inhalt.push({ name: `Belege/${b.ordner}/${b.name}`, daten: new Uint8Array(await b.file.arrayBuffer()) });
    const datei = new Blob([zipBauen(inhalt) as Uint8Array<ArrayBuffer>], { type: "application/zip" });
    return { datei, name: `Steuermappe_${mappe.jahr}.zip`, belege: belege.length, nurUebersicht: pdf.nurUebersicht, fehlend };
  },
  /** „An BookLedger geben“: je Beleg eine Übergabe (bezug steuermappe-<jahr>), dann Mappen-PDF, Tabelle und zuletzt steuermappe-<jahr>.json. */
  async anBookLedger(mappe: SteuerMappe, personen: SteuerPerson[]) {
    const t = paTresor(); if (!t) throw new Error("Das geht nur in der App mit offenem Pro-Tresor.");
    if (!mappe.belege.length) throw new Error(`In der Steuermappe ${mappe.jahr} liegt noch kein Beleg.`);
    const bezug = `steuermappe-${mappe.jahr}`, situation = situationHolen(), { belege, fehlend } = await belegeLesen(mappe);
    const aus: string[] = [...fehlend]; let n = 0;
    for (const b of belege) {
      if (!istPdf(b.file) && !/^image\//.test(b.file.type) && !/\.(jpe?g|png|webp|heic|eml)$/i.test(b.file.name)) { aus.push(b.file.name); continue; }
      try { await senden(t, b.file, b.dokumentId, bezug); n++; } catch (e) { if (/über 20 MB/.test(e instanceof Error ? e.message : "")) aus.push(b.file.name); else throw e; }
    }
    const pdf = await mappePdf(mappe, situation, personen, belege), pdfName = `Steuermappe_${mappe.jahr}.pdf`, csvName = `Steuermappe_${mappe.jahr}.csv`;
    const anlagen: Record<string, { name: string; sha256: string }> = {};
    if (pdf.bytes.length <= PRO_GRENZE) { const f = new File([pdf.bytes as Uint8Array<ArrayBuffer>], pdfName, { type: "application/pdf" }); await senden(t, f, `${bezug}-pdf`, bezug); anlagen.mappePdf = { name: pdfName, sha256: await hex(f) }; }
    else aus.push(`${pdfName} (über 20 MB)`);
    const csv = new File([steuerCsv(mappe, personen)], csvName, { type: "text/csv" }); await senden(t, csv, `${bezug}-csv`, bezug); anlagen.tabelle = { name: csvName, sha256: await hex(csv) };
    const json = mappeJson(mappe, personen, ich(), { sha256: Object.fromEntries(belege.map((b) => [b.dokumentId, b.sha256])), anlagen });
    await senden(t, new File([JSON.stringify(json, null, 2)], `${bezug}.json`, { type: "application/json" }), bezug, bezug);
    // Gemerkt: welcher Posten zuletzt hinausging – eine spätere Korrektur trägt dann „ersetzt“ (Kennung des Kerns; `pa-` erst im JSON).
    await dokumentSteuerSetzen(await browserVault(), mappe.belege.map((b) => ({ id: b.dokument.id, steuer: { ...b.merkmal, uebergeben: postenId(b) } })));
    return [`Steuermappe ${mappe.jahr} liegt im Tresor für BookLedger bereit: ${n} ${n === 1 ? "Beleg" : "Belege"}, Mappe als PDF, Tabelle und Daten.`,
      aus.length ? `Nicht weitergegeben: ${aus.join(", ")}.` : ""].filter(Boolean).join(" ");
  },
};
