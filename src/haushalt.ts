// Haushaltsbuch im Portemonnaie (Runde 1, 0.9.69, Klaus 24.12.2026): Anbindung an den Tresor. Gerechnet wird in src/haushalt/ (rein, ohne App-Namen).
//  - Buchungen bleiben, was sie seit 0.7.0/0.8.0 sind: Datensätze `payment` (Merkmal `portemonnaie` = Bargeld, `bank` = Konto). Neu und freiwillig am Datensatz:
//    `fach`, `stand` (vorgemerkt/bestaetigt), `regel`, `vielleicht`, `gebucht` (Buchungstag der Bank), `paar` (beide Hälften einer Abhebung). Alles aus älteren Fassungen gilt unverändert weiter.
//  - Fächer, Gelerntes, Regelmäßiges, eingegebene Stände: EIN Datensatz `object` mit Merkmal `haushaltsbuch` – damit im Backup.
//  - Jede Änderung ist ein einziges Schreiben des Registers (ganz oder gar nicht), nacheinander unter der Sperre der Hülle.
import { akteFuerAbgleich, akteNachAbgleichSchreiben, browserVault, listLocalDocuments, readLocalDocumentFile, readLocalVaultData, saveLocalDocument } from "../klone/familienakte/app/local-vault.ts";
import { createFamilyRecord, nextFamilyRecordId, type FamilyRecordType } from "../klone/familienakte/lib/family-data-model.ts";
import { formatEuro } from "../klone/bookledger/src/domain/money.js";
import { baueMonatsdatei, monatsdateiName } from "../klone/bookledger/src/domain/portemonnaieImport.js";
import { umsatzSchluessel } from "../klone/bookledger/src/domain/bankCsv.js";
import { BAR, FAECHER_START, abgleichen, erwartet, erzeugen, fachZiel, istTag, jeMonat, letzterTag, monatPlus, monatVon, monatsBlick, neueZeilen, nichtZugeordnet, regelAb, standAm, tageZwischen, tagPlus, type Anker, type Buchung, type Fach, type Regel, type Stand, type Takt } from "./haushalt/rechnen.ts";
import { fachFuer, ladenSchluessel } from "./haushalt/regeln.ts";
import { bonAuswerten, bonKlar, bonVerdacht, type Bon } from "./haushalt/bon.ts";

type Satz = { id: string; recordType: string; status: string; createdAt: string; updatedAt: string; source?: string | null; data: Record<string, unknown> };
type Bezug = { id: string; fromType: string; fromId: string; toType: string; toId: string; relationType: string; source: string | null; notes: string | null; createdAt: string };
type Akte = { records: Satz[]; relations: Bezug[]; sequences: never };
export type Buch = { id: string | null; faecher: Fach[]; gelernt: Record<string, string>; regelmaessig: Regel[]; weg: string[]; anker: Record<string, Anker[]>; start: { am: string; zeit: string } | null; gesehen: Record<string, string> };
type KontoKurz = { id: string; bank: string; name: string; iban: string; anfangCent: number; anfangAm: string };
type Zeile = { valuta: string; buchung?: string; betragCent: number; richtung: string; zweck: string; gegen: string };
export type Frage = { art: "bon"; id: string; titel: string; bon: Bon; grund: string } | { art: "doppelt"; id: string; andere: string; titel: string; anderer: string; cent: number; am: string };

const BON_BEREICH = "Einkäufe, Rechnungen & Garantien", KONTO_BEREICH = "Finanzen & Konten";
const BAR_WORT = /bargeld|barauszahlung|bargeldauszahlung|geldautomat|barabhebung|auszahlung ga|^ga |\bga\b/i;
const text = (v: unknown, n = 200) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
/** Heute nach der Uhr des Geräts, nicht nach Weltzeit (nachts um halb eins ist schon der neue Tag). */
export const heuteTag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** „1.250,00“, „-80“, „−80,00 €“, „1250“ → Cent mit Vorzeichen, sonst null. */
export function centLesen(eingabe: string): number | null {
  const t = String(eingabe || "").replace(/€|eur(?:o)?/gi, "").replace(/[−–]/g, "-").replace(/\s/g, ""), neg = t.startsWith("-"), z = t.replace(/^[-+]/, "");
  if (!/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(z) && !/^\d{1,9}(?:[.,]\d{1,2})?$/.test(z)) return null;
  // „1.200“ sind zwölfhundert, „12.50“ sind zwölf fünfzig (parseEuroToCents läse „1.200“ als 1,20)
  const c = Math.round(Number(/^\d+\.\d{1,2}$/.test(z) ? z : z.replace(/\./g, "").replace(",", ".")) * 100); return Number.isSafeInteger(c) ? (neg ? -c : c) : null;
}

const leeresBuch = (): Buch => ({ id: null, faecher: FAECHER_START.map((f) => ({ ...f })), gelernt: {}, regelmaessig: [], weg: [], anker: {}, start: null, gesehen: {} });
const lebt = (r: Satz) => r.status !== "archiviert";
function buchAus(records: Satz[]): Buch {
  const r = records.find((x) => x.recordType === "object" && lebt(x) && x.data.haushaltsbuch), b = leeresBuch(); if (!r) return b;
  const d = structuredClone(r.data) as Partial<Buch>;
  return { id: r.id, faecher: Array.isArray(d.faecher) && d.faecher.length ? d.faecher : b.faecher, gelernt: d.gelernt || {}, regelmaessig: d.regelmaessig || [], weg: d.weg || [], anker: d.anker || {}, start: d.start || null, gesehen: d.gesehen || {} };
}
const buchDaten = (b: Buch) => ({ title: "Haushaltsbuch", haushaltsbuch: true, faecher: b.faecher, gelernt: b.gelernt, regelmaessig: b.regelmaessig, weg: b.weg, anker: b.anker, start: b.start, gesehen: b.gesehen });
function buchungenAus(records: Satz[], relations: Bezug[], konten: ReadonlySet<string>): Buchung[] {
  const beleg = new Map<string, string>(), auszug = new Map<string, string>();
  for (const x of relations) if (x.fromType === "payment" && x.toType === "document") (x.relationType === "Kontoauszug" ? auszug : beleg).set(x.fromId, x.toId);
  return records.filter((r) => r.recordType === "payment" && lebt(r) && (r.data.portemonnaie || (r.data.bank && konten.has(String(r.data.konto || ""))))).map((r) => {
    const d = r.data, bank = !!d.bank;
    return { id: r.id, wo: bank ? String(d.konto) : BAR, am: String(d.am || r.createdAt.slice(0, 10)), cent: (d.richtung === "rein" ? 1 : -1) * (Number(d.amountCents) || 0), titel: String(d.title || ""), gegen: String(d.gegen || ""),
      angelegt: String(d.eingang || r.createdAt), stand: ((d.stand as Stand) || (r.source === "Kontoauszug" ? "bestaetigt" : "")) as Stand, umbuchung: bank ? !!d.zurKasse : !!d.vomKonto, fach: (d.fach as string) || undefined, wofuer: String(d.wofuer || ""),
      bon: beleg.get(r.id) || null, auszug: auszug.get(r.id) || null, gebucht: (d.gebucht as string) || undefined, regel: (d.regel as string) || undefined, vielleicht: (d.vielleicht as string) || undefined };
  }).sort((a, b) => a.am.localeCompare(b.am) || a.angelegt.localeCompare(b.angelegt));
}
export const fachVon = (buch: Buch) => (b: Buchung) => b.fach || fachFuer(`${b.gegen} ${b.titel} ${b.wofuer || ""}`, buch.gelernt);

export function haushaltBauen(o: { sperre: <T>(v: () => Promise<T>) => Promise<T>; registerErneut: <T>(v: () => Promise<T>) => Promise<T>; konten: () => Promise<KontoKurz[]>; textLesen: (f: File) => Promise<{ text?: string | null }>; /** Textebene eines PDF in Zeilen, sonst leer */ pdfZeilen: (f: File) => Promise<string> }) {
  const zeilenGemerkt = new Map<string, string>(), keinBon = new Set<string>(); // je Unterlage einmal je Sitzung
  type Hilfe = { akte: Akte; buch: Buch; jetzt: string; neu: (art: FamilyRecordType, data: Record<string, unknown>, source: string) => Satz; satz: (id: string) => Satz; verknuepfen: (von: string, dok: string, wort: string) => void; buchungen: () => Buchung[] };
  /** Ein Schreiben für die ganze Änderung: gelingt es nicht, ist nichts geändert. */
  const schreiben = <T>(was: string, tun: (h: Hilfe) => T): Promise<T> => o.sperre(async () => {
    const h = await browserVault();
    return o.registerErneut(async () => {
      const { akte: roh, revision } = await akteFuerAbgleich(h), akte = roh as unknown as Akte, buch = buchAus(akte.records), vorher = JSON.stringify(buchDaten(buch)), jetzt = new Date().toISOString();
      const neu: Hilfe["neu"] = (art, data, source) => { const n = nextFamilyRecordId(art, akte.sequences as never); akte.sequences = n.sequences as never; const r = createFamilyRecord({ id: n.id, recordType: art, status: "aktiv" as never, source, notes: null, data: data as never, now: jetzt }) as unknown as Satz; akte.records.push(r); return r; };
      const satz = (id: string) => { const r = akte.records.find((x) => x.id === id && lebt(x)); if (!r) throw new Error("Diese Buchung gibt es nicht mehr."); r.updatedAt = jetzt; return r; };
      const verknuepfen = (von: string, dok: string, wort: string) => { if (akte.relations.some((x) => x.fromId === von && x.toId === dok && x.relationType === wort)) return; akte.relations.push({ id: crypto.randomUUID(), fromType: "payment", fromId: von, toType: "document", toId: dok, relationType: wort, source: "Portemonnaie", notes: null, createdAt: jetzt }); };
      const buchungen = () => buchungenAus(akte.records, akte.relations, new Set(akte.records.filter((r) => r.recordType === "object" && lebt(r) && r.data.bankkonto).map((r) => r.id)));
      const erg = tun({ akte, buch, jetzt, neu, satz, verknuepfen, buchungen });
      if (JSON.stringify(buchDaten(buch)) !== vorher) { const r = buch.id ? akte.records.find((x) => x.id === buch.id) : null; if (r) { r.data = buchDaten(buch); r.updatedAt = jetzt; } else neu("object", buchDaten(buch), "Portemonnaie"); }
      await akteNachAbgleichSchreiben(h, roh, revision, was, `Portemonnaie: ${was}.`);
      return erg;
    });
  });
  const kontoDaten = (e: { bank: string; name: string }) => ({ title: `${e.bank} · ${e.name}`, bankkonto: true, bank: e.bank, kontoname: e.name, iban: "", anfangCent: 0, anfangAm: heuteTag(), verfahren: "hand", csv: null });
  const zahlung = (e: { wo: string; cent: number; titel: string; am: string; fach?: string; wofuer?: string; stand?: Stand; gegen?: string; umbuchung?: boolean; regel?: string; paar?: string }) => {
    if (!Number.isInteger(e.cent) || !e.cent) throw new Error("Bitte einen Betrag eintragen."); if (!istTag(e.am)) throw new Error("Bitte einen gültigen Tag eintragen.");
    const d: Record<string, unknown> = { title: text(e.titel) || (e.cent > 0 ? "Einnahme" : "Ausgabe"), amountCents: Math.abs(e.cent), currency: "EUR", richtung: e.cent > 0 ? "rein" : "raus", am: e.am };
    if (e.wo === BAR) Object.assign(d, { portemonnaie: true, wofuer: text(e.wofuer, 120), vomKonto: !!e.umbuchung }); else Object.assign(d, { bank: true, konto: e.wo, gegen: text(e.gegen, 120), wofuer: text(e.wofuer, 120), zurKasse: !!e.umbuchung });
    if (e.fach) d.fach = e.fach; if (e.stand) d.stand = e.stand; if (e.regel) d.regel = e.regel; if (e.paar) d.paar = e.paar; return d;
  };
  /** Von Hand oder per Bon eingetragen, was „Regelmäßig“ schon (oder gleich) rechnet: ersetzt die geschätzte Buchung, statt dazuzukommen. */
  const regelZu = (h: Pick<Hilfe, "buch" | "buchungen">, e: { wo: string; cent: number; titel: string; am: string }) => {
    const p = abgleichen([{ am: e.am, cent: e.cent, titel: e.titel, gegen: "" }], erzeugen(h.buch.regelmaessig.filter((r) => r.wo === e.wo), h.buchungen(), new Set(h.buch.weg), tagPlus(heuteTag(), 10)))[0]; return p?.sicher ? p.buchung.slice(6) : undefined;
  };
  /** Die andere Hälfte einer Abhebung (Konto ↔ Bargeld). */
  const haelfte = (akte: Akte, r: Satz) => (r.data.paar ? akte.records.find((x) => x !== r && lebt(x) && x.data.paar === r.data.paar) : undefined);
  const vomAuszug = (r: Satz) => r.source === "Kontoauszug" || r.data.stand === "bestaetigt";

  const H = {
    BAR, euro: (c: number) => formatEuro(c), cent: centLesen, heute: heuteTag, monatPlus, jeMonat, schluessel: ladenSchluessel,
    async lesen(heute = heuteTag()) {
      const konten = await o.konten(), { records, relations } = await readLocalVaultData(await browserVault());
      const buch = buchAus(records as unknown as Satz[]), echte = buchungenAus(records as unknown as Satz[], relations as unknown as Bezug[], new Set(konten.map((k) => k.id)));
      const orte = new Set([BAR, ...konten.map((k) => k.id)]), regeln = buch.regelmaessig.filter((r) => orte.has(r.wo));
      return { buch, konten, echte, alle: [...echte, ...erzeugen(regeln, echte, new Set(buch.weg), heute)].sort((a, b) => a.am.localeCompare(b.am) || a.angelegt.localeCompare(b.angelegt)), heute };
    },
    /** Alles für einen Monat: Zahlen oben, Fächer, Stände, Rest, was noch kommt. */
    blick(l: Awaited<ReturnType<typeof H.lesen>>, monat: string) {
      const ende = letzterTag(monat), vor = letzterTag(monatPlus(monat, -1)), orte = [{ id: BAR, name: "Bargeld", start: 0 }, ...l.konten.map((k) => ({ id: k.id, name: l.konten.length > 1 ? k.name : "Konto", start: k.anfangCent }))];
      const staende = orte.map((x) => { const a = l.buch.anker[x.id] || [], letzter = [...a].sort((p, q) => p.am.localeCompare(q.am) || p.zeit.localeCompare(q.zeit)).pop();
        return { ...x, cent: standAm(l.alle, x.id, a, ende, x.start), geschaetzt: !!letzter?.geschaetzt, bestaetigtAm: letzter?.auszug ? letzter.am : null, hatStart: a.length > 0,
          vorgemerkt: l.alle.filter((b) => b.wo === x.id && b.stand === "vorgemerkt" && b.am <= ende).reduce((s, b) => s + b.cent, 0) }; });
      const rest = orte.flatMap((x) => nichtZugeordnet(l.alle, x.id, l.buch.anker[x.id] || []).filter((r) => monatVon(r.am) === monat).map((r) => ({ ...r, wo: x.id, name: x.name })));
      return { ...monatsBlick(l.alle, l.buch.faecher, monat, fachVon(l.buch)), staende, rest, vorgaenger: monatsBlick(l.alle, l.buch.faecher, monatVon(vor), fachVon(l.buch)).faecher, kommt: erwartet(l.buch.regelmaessig, l.echte, new Set(l.buch.weg), l.heute, monat) };
    },
    fach: (l: { buch: Buch }, b: Buchung) => fachZiel(l.buch.faecher, fachVon(l.buch)(b)),
    /** Start: geschätzt reicht. Ohne Konto wird eines angelegt; vorhandene Buchungen bleiben und stecken im eingegebenen Stand. */
    start: (e: { barCent: number | null; konten: Array<{ id: string | null; cent: number }>; geschaetzt: boolean }) => schreiben("Anfangsstand eingegeben", ({ akte, buch, jetzt, neu }) => {
      const am = heuteTag(); let konto = akte.records.find((r) => r.recordType === "object" && lebt(r) && r.data.bankkonto)?.id;
      if (!konto) konto = neu("object", kontoDaten({ bank: "Konto", name: "Girokonto" }), "Portemonnaie").id;
      if (e.barCent !== null) (buch.anker[BAR] = buch.anker[BAR] || []).push({ cent: e.barCent, am, zeit: jetzt, geschaetzt: e.geschaetzt });
      for (const k of e.konten) (buch.anker[k.id || konto] = buch.anker[k.id || konto] || []).push({ cent: k.cent, am, zeit: jetzt, geschaetzt: e.geschaetzt });
      buch.start = buch.start || { am, zeit: jetzt }; return konto;
    }),
    /** Stand nachtragen: die Buchungen bleiben, der Unterschied steht als „nicht zugeordnet“ da. */
    standSetzen: (wo: string, cent: number, geschaetzt: boolean) => schreiben("Stand nachgetragen", ({ buch, jetzt }) => {
      const am = heuteTag(); (buch.anker[wo] = buch.anker[wo] || []).push({ cent, am, zeit: jetzt, ...(geschaetzt ? { geschaetzt: true } : {}) }); buch.start = buch.start || { am, zeit: jetzt };
    }),
    eintragen: async (e: { wo: string; cent: number; titel: string; am: string; fach?: string; wofuer?: string; stand?: Stand; bon?: File | null; bonText?: string; bonId?: string | null; regel?: string }) => {
      zahlung(e); let dok = e.bonId || null; // erst prüfen, dann den Bon ablegen
      if (e.bon) dok = (await saveLocalDocument(await browserVault(), e.bon, { category: BON_BEREICH, documentDate: e.am, notes: `Bon aus dem Portemonnaie – ${formatEuro(Math.abs(e.cent))}`, titel: `Bon ${text(e.titel) || "Einkauf"}`.slice(0, 200), textAuszug: e.bonText || null })).id;
      return schreiben(e.cent > 0 ? "Einnahme eingetragen" : "Ausgabe eingetragen", ({ neu, verknuepfen, buch, buchungen }) => { const r = neu("payment", zahlung({ ...e, regel: e.regel || regelZu({ buch, buchungen }, e) }), "Portemonnaie"); if (dok) { verknuepfen(r.id, dok, "Beleg"); buch.gesehen[dok] = "ja"; } return { id: r.id, bon: dok }; });
    },
    /** Geld abgehoben: Konto runter, Bargeld rauf – ein Schreiben, keine Ausgabe. */
    abheben: (cent: number, am: string, konto: string | null) => schreiben("Geld abgehoben", ({ neu }) => {
      const c = Math.abs(cent), paar = crypto.randomUUID(), ids = [neu("payment", zahlung({ wo: BAR, cent: c, titel: "Geld abgehoben", am, umbuchung: true, paar }), "Portemonnaie").id];
      if (konto) ids.push(neu("payment", zahlung({ wo: konto, cent: -c, titel: "Geld abgehoben", am, umbuchung: true, stand: "vorgemerkt", paar }), "Portemonnaie").id); return ids;
    }),
    /** Buchung ändern: nur, was genannt ist. `immer` merkt sich das Fach für diesen Laden. */
    aendern: (id: string, e: { titel?: string; cent?: number; am?: string; fach?: string; wo?: string }, immer = false) => schreiben("Buchung geändert", ({ akte, satz, buch, buchungen }) => {
      const r = satz(id), d = r.data, h2 = haelfte(akte, r); // beide Hälften einer Abhebung bleiben gleich, sonst verschwindet Geld
      if (h2 && vomAuszug(h2) && e.cent !== undefined) throw new Error("Dieser Betrag steht so im Kontoauszug. Stimmt er nicht, nimm die Buchung heraus.");
      if (h2) { const o = satz(h2.id).data; if (e.cent !== undefined) o.amountCents = Math.abs(e.cent); if (e.am !== undefined && istTag(e.am) && !vomAuszug(h2)) o.am = e.am; }
      if (e.titel !== undefined) d.title = text(e.titel) || d.title;
      if (e.cent !== undefined) { if (!Number.isInteger(e.cent) || !e.cent) throw new Error("Bitte einen Betrag eintragen."); d.amountCents = Math.abs(e.cent); d.richtung = e.cent > 0 ? "rein" : "raus"; }
      if (e.am !== undefined) { if (!istTag(e.am)) throw new Error("Bitte einen gültigen Tag eintragen."); d.am = e.am; }
      if (e.fach !== undefined) d.fach = e.fach;
      if (e.wo !== undefined && r.source !== "Kontoauszug") { const bank = e.wo !== BAR, um = !!(d.zurKasse || d.vomKonto); for (const k of ["portemonnaie", "bank", "konto", "zurKasse", "vomKonto", "stand", "gebucht"]) delete d[k]; Object.assign(d, bank ? { bank: true, konto: e.wo, zurKasse: um, stand: "vorgemerkt" } : { portemonnaie: true, vomKonto: um }); }
      if (immer && e.fach) { const b = buchungen().find((x) => x.id === id), k = b && ladenSchluessel(`${b.gegen} ${b.titel}`); if (k) buch.gelernt[k] = e.fach; }
    }),
    /** „Immer so?“ – Ja: für diesen Laden gemerkt; andere Buchungen ohne eigenes Fach folgen von selbst. */
    lernen: (laden: string, fach: string) => schreiben("Fach gemerkt", ({ buch }) => { const k = ladenSchluessel(laden); if (k) buch.gelernt[k] = fach; return !!k; }),
    /** Die Buchung steckte schon im zuletzt eingegebenen Stand (am selben Tag vergessen und danach eingetragen): sie ändert ihn nicht noch einmal. */
    schonImStand: (id: string) => schreiben("Buchung lag schon im Stand", ({ buch, satz, buchungen }) => { const b = buchungen().find((x) => x.id === id), a = b && (buch.anker[b.wo] || []).filter((x) => x.am === b.am).pop(); if (a) satz(id).data.eingang = new Date(Date.parse(a.zeit) - 1).toISOString(); return !!a; }),
    entfernen: (ids: string[]) => schreiben("Buchung herausgenommen", ({ akte, satz }) => {
      const alle = new Set(ids); for (const id of ids) { const h2 = haelfte(akte, satz(id)); if (h2 && !vomAuszug(h2)) alle.add(h2.id); } // was der Auszug belegt, bleibt
      for (const id of alle) satz(id).status = "archiviert"; return [...alle];
    }),
    zurueck: (ids: string[]) => schreiben("Buchung zurückgeholt", ({ akte, jetzt }) => { for (const r of akte.records) if (ids.includes(r.id)) { r.status = "aktiv"; r.updatedAt = jetzt; } }),
    // ---------- Fächer ----------
    faecherReihe: (ids: string[]) => schreiben("Fächer geordnet", ({ buch }) => { const p = new Map(ids.map((x, i) => [x, i])); buch.faecher = buch.faecher.map((f, i) => ({ f, i })).sort((a, b) => (p.get(a.f.id) ?? 1000 + a.i) - (p.get(b.f.id) ?? 1000 + b.i)).map((x) => x.f); }),
    fachSpeichern: (e: { id?: string; name: string; grenzeCent: number | null; ziel?: string }) => schreiben(e.id ? "Fach geändert" : "Fach angelegt", ({ buch }) => {
      const name = text(e.name, 40); if (!name) throw new Error("Bitte einen Namen eintragen.");
      if (buch.faecher.some((f) => f.id !== e.id && !f.ziel && f.name.toLocaleLowerCase("de") === name.toLocaleLowerCase("de"))) throw new Error(`Das Fach „${name}“ gibt es schon.`);
      if (!e.id) { const f: Fach = { id: `f-${crypto.randomUUID().slice(0, 8)}`, name, ...(e.grenzeCent ? { grenzeCent: e.grenzeCent } : {}) }; buch.faecher.push(f); return f.id; }
      const f = buch.faecher.find((x) => x.id === e.id); if (!f) throw new Error("Dieses Fach gibt es nicht mehr.");
      f.name = name; if (e.grenzeCent) f.grenzeCent = e.grenzeCent; else delete f.grenzeCent;
      if (e.ziel && e.ziel !== f.id && f.id !== "sonstiges" && fachZiel(buch.faecher, e.ziel) !== f.id) f.ziel = e.ziel; return f.id;
    }),
    // ---------- Regelmäßig ----------
    regelSpeichern: (e: { id?: string; name: string; cent: number; takt: number; tag: number; monat?: number; wo: string; fach?: string }) => schreiben("Regelmäßiges eingetragen", ({ buch, buchungen }) => {
      const name = text(e.name, 80); if (!name) throw new Error("Bitte eintragen, was es ist."); if (!Number.isInteger(e.cent) || !e.cent) throw new Error("Bitte einen Betrag eintragen, ungefähr reicht.");
      const tag = Math.round(Number(e.tag)), takt = Number(e.takt) as Takt; if (!(tag >= 1 && tag <= 31)) throw new Error("Bitte den Tag im Monat eintragen, 1 bis 31."); if (![1, 3, 6, 12].includes(takt)) throw new Error("Bitte wählen, wie oft.");
      const alt = e.id ? buch.regelmaessig.find((r) => r.id === e.id) : undefined, monat = takt > 1 ? Math.min(12, Math.max(1, Math.round(Number(e.monat) || 1))) : undefined, heute = heuteTag();
      const r: Regel = { id: `r-${crypto.randomUUID().slice(0, 8)}`, name, cent: e.cent, takt, tag, ...(monat ? { monat } : {}), wo: e.wo, ...(e.fach ? { fach: e.fach } : {}), ab: heute };
      // Was schon gerechnet wurde, bleibt; der laufende Monat zählt genau einmal, auch wenn der Tag sich ändert.
      if (alt && alt.ab !== heute) r.ab = regelAb(alt, buchungen(), buch.weg, heute);
      if (alt) { if (alt.ab === heute) buch.regelmaessig = buch.regelmaessig.filter((x) => x !== alt); else alt.bis = heute; }
      buch.regelmaessig.push(r); return r.id;
    }),
    regelBeenden: (id: string) => schreiben("Regelmäßiges beendet", ({ buch }) => { const r = buch.regelmaessig.find((x) => x.id === id), heute = heuteTag(); if (!r) return; if (r.ab === heute) buch.regelmaessig = buch.regelmaessig.filter((x) => x !== r); else r.bis = heute; }),
    regelLebt: (r: Regel, heute = heuteTag()) => !r.bis || r.bis > heute,
    /** Diesmal nicht: die geschätzte Buchung dieses Monats entfällt. */
    regelAuslassen: (schluessel: string, an = true) => schreiben(an ? "Geschätzte Buchung ausgelassen" : "Geschätzte Buchung zurückgeholt", ({ buch }) => { buch.weg = buch.weg.filter((x) => x !== schluessel); if (an) buch.weg.push(schluessel); }),
    // ---------- Kontoauszug ----------
    /** Übernehmen: gleiche Zeilen werden gezählt statt weggeworfen, Vorhandenes (Bon, von Hand, geschätzt) wird bestätigt statt verdoppelt. */
    async uebernehmen(konto: KontoKurz, datei: File | null, umsaetze: Zeile[], x: { einstellung?: Record<string, unknown> | null; saldoEndeCent?: number | null; saldoStimmt?: boolean } = {}) {
      const h = await browserVault(), schl = umsaetze.map((u) => umsatzSchluessel(u, konto.id) as string), gegen = umsaetze.map((u) => u.gegen || "");
      const vorhanden = (records: Satz[]) => records.filter((r) => r.recordType === "payment" && lebt(r) && r.data.bank && r.data.konto === konto.id && (r.source === "Kontoauszug" || r.data.stand === "bestaetigt")).map((r) => ({ s: String(r.data.schluessel || ""), g: String(r.data.bankGegen ?? r.data.gegen ?? "") }));
      const neueNr = (d: Array<{ s: string; g: string }>) => neueZeilen(schl, d.map((y) => y.s), gegen, d.map((y) => y.g));
      const da = vorhanden((await readLocalVaultData(h)).records as unknown as Satz[]), nr = neueNr(da), tage = umsaetze.map((u) => u.buchung || u.valuta).filter(Boolean).sort();
      let auszug: string | null = null;
      if (nr.length && datei) auszug = (await saveLocalDocument(h, datei, { category: KONTO_BEREICH, documentDate: tage[tage.length - 1], titel: `Kontoauszug ${konto.bank} ${konto.name} ${tage[0]} – ${tage[tage.length - 1]}`.slice(0, 200), notes: `Kontoauszug, eingelesen im Portemonnaie – ${nr.length} Umsätze`, textAuszug: null })).id;
      return schreiben("Kontoauszug eingelesen", ({ akte, buch, jetzt, neu, satz, verknuepfen, buchungen }) => {
        const neuNr = neueNr(vorhanden(akte.records)), alle = buchungen(), orte = buch.regelmaessig.filter((r) => r.wo === konto.id), bis = tage[tage.length - 1] || heuteTag();
        const offen = [...alle.filter((b) => b.wo === konto.id && b.stand !== "bestaetigt" && !b.auszug), ...erzeugen(orte, alle, new Set(buch.weg), tagPlus(bis > heuteTag() ? bis : heuteTag(), 10))]; // zehn Tage voraus: Gehalt kommt oft vor dem Ersten
        const zeilen = neuNr.map((i) => { const u = umsaetze[i]; return { am: u.buchung || u.valuta, cent: (u.richtung === "einnahme" ? 1 : -1) * u.betragCent, titel: u.zweck || "", gegen: u.gegen || "", umbuchung: u.richtung !== "einnahme" && BAR_WORT.test(`${u.zweck} ${u.gegen}`) }; });
        // Stand heute eingegeben und die Bank hat heute gebucht: das stand schon auf dem Konto, sonst zählte es doppelt. Ein Endsaldo im Auszug berichtigt es ohnehin.
        const imStand = (wo: string, am: string) => { const a = (buch.anker[wo] || []).filter((y) => y.am === am).pop(); return a && !a.auszug ? { eingang: new Date(Date.parse(a.zeit) - 1).toISOString() } : {}; }; let drin = 0;
        const paare = new Map(abgleichen(zeilen, offen).map((p) => [p.umsatz, p])); let bestaetigt = 0, fragen = 0;
        zeilen.forEach((u, i) => {
          const p = paare.get(i), b = p && offen.find((y) => y.id === p.buchung), s = schl[neuNr[i]];
          if (p?.sicher && b && !b.erzeugt) { const r = satz(b.id); Object.assign(r.data, { stand: "bestaetigt", gebucht: u.am, schluessel: s, gegen: r.data.gegen || text(u.gegen, 120), bankGegen: text(u.gegen, 120), bankText: text(`${u.gegen} ${u.titel}`) }); if (auszug) verknuepfen(b.id, auszug, "Kontoauszug"); bestaetigt++; return; }
          const umb = u.umbuchung, da2 = imStand(konto.id, u.am); if (da2.eingang) drin++;
          const r = neu("payment", { title: text(u.titel || u.gegen) || (u.cent > 0 ? "Gutschrift" : "Lastschrift"), amountCents: Math.abs(u.cent), currency: "EUR", bank: true, konto: konto.id, richtung: u.cent > 0 ? "rein" : "raus", am: u.am, gegen: text(u.gegen, 120), zurKasse: umb, schluessel: s, stand: "bestaetigt", ...da2,
            ...(p?.sicher && b?.erzeugt ? { regel: b.regel, ...(b.fach ? { fach: b.fach } : {}) } : {}), ...(p && !p.sicher && b ? { vielleicht: b.id } : {}) }, "Kontoauszug");
          if (p?.sicher) bestaetigt++; else if (p) fragen++;
          if (auszug) verknuepfen(r.id, auszug, "Kontoauszug");
          // Abgehoben und im Bargeld noch nicht eingetragen: dort dazu – nur wer mit einem Anfangsstand rechnet; ältere Bestände bleiben, wie sie sind
          // Jede Abhebung bekommt ihre eigene Hälfte: zwei gleiche in einer Woche bleiben zwei.
          if (umb && buch.anker[BAR]?.length) { const paar = crypto.randomUUID(); r.data.paar = paar;
            const da = akte.records.find((y) => y.recordType === "payment" && lebt(y) && y.data.portemonnaie && y.data.vomKonto && !y.data.paar && y.data.richtung === "rein" && y.data.amountCents === -u.cent && Math.abs(tageZwischen(String(y.data.am), u.am)) <= 4);
            if (da) satz(da.id).data.paar = paar; else Object.assign(neu("payment", zahlung({ wo: BAR, cent: -u.cent, titel: "Geld abgehoben", am: u.am, umbuchung: true, paar }), "Portemonnaie").data, imStand(BAR, u.am)); }
        });
        const k = satz(konto.id); if (x.einstellung) k.data.csv = x.einstellung;
        if (x.saldoEndeCent != null && tage.length) { k.data.saldoAuszug = { cent: x.saldoEndeCent, am: bis }; const a = (buch.anker[konto.id] = buch.anker[konto.id] || []);
          if (x.saldoStimmt !== false && bis <= heuteTag() && (!a.length || bis >= a[a.length - 1].am) && !a.some((y) => y.auszug && y.am === bis && y.cent === x.saldoEndeCent)) a.push({ cent: x.saldoEndeCent, am: bis, zeit: jetzt, auszug: true }); }
        return { neu: neuNr.length, schon: umsaetze.length - neuNr.length, bestaetigt, fragen, auszug, drin: x.saldoEndeCent == null ? drin : 0 };
      });
    },
    /** „Gehört das zusammen?“ – Ja: eine Buchung (die vom Auszug bleibt, Bon und Fach wandern mit). Nein: beide bleiben. */
    zusammen: (id: string, andere: string, ja: boolean) => schreiben(ja ? "Zwei Buchungen zusammengeführt" : "Zwei verschiedene Buchungen", ({ akte, satz, verknuepfen }) => {
      let a = satz(id); delete a.data.vielleicht; if (!ja) return;
      if (andere.startsWith("regel:")) { a.data.regel = andere.slice(6); return; }
      let b = satz(andere); if (b.source === "Kontoauszug" && a.source !== "Kontoauszug") [a, b] = [b, a]; // die Zeile vom Auszug bleibt, sonst käme sie beim nächsten Einlesen wieder
      if (b.source !== "Kontoauszug" && a.source === "Kontoauszug") { a.data.gebucht = a.data.am; a.data.am = b.data.am; } // Tag des Einkaufs
      if (b.data.zurKasse && !a.data.zurKasse) { a.data.zurKasse = true; a.data.paar = b.data.paar; }
      if (b.data.regel && !a.data.regel) a.data.regel = b.data.regel;
      if (b.data.fach && !a.data.fach) a.data.fach = b.data.fach; if (b.data.title && !/^(?:ausgabe|einkauf|einnahme)$/i.test(String(b.data.title))) { a.data.bankText = a.data.title; a.data.title = b.data.title; }
      for (const r of akte.relations.filter((y) => y.fromId === b.id && y.toType === "document")) verknuepfen(a.id, r.toId, r.relationType); b.status = "archiviert";
    }),
    // ---------- Bons ----------
    async bonLesen(f: File) { let t = /^text\//.test(f.type) ? await f.text() : ""; if (!t) { t = await o.pdfZeilen(f).catch(() => ""); if (t.replace(/\s/g, "").length < 20) t = (await o.textLesen(f)).text || ""; } return { text: t, bon: bonAuswerten(t, heuteTag()) }; },
    bonAuswerten: (t: string) => bonAuswerten(t, heuteTag()), bonKlar,
    /** Bons, die seit dem Start auf irgendeinem Weg in die Akte kamen (Scan, Organizer, Datei hineingelegt): Klares zählen, der Rest wird gefragt. */
    async bonsPruefen(): Promise<{ gezaehlt: Array<{ id: string; titel: string; cent: number }>; fragen: Frage[] }> {
      const l = await H.lesen(), fragen: Frage[] = [], gezaehlt: Array<{ id: string; titel: string; cent: number }> = [];
      for (const b of l.echte) if (b.vielleicht) { const a = l.alle.find((y) => y.id === b.vielleicht); if (a) fragen.push({ art: "doppelt", id: b.id, andere: a.id, titel: b.gegen || b.titel, anderer: a.titel, cent: b.cent, am: a.am }); }
      if (!l.buch.start) return { gezaehlt, fragen };
      const { relations } = await readLocalVaultData(await browserVault()), verbunden = new Set((relations as unknown as Bezug[]).filter((r) => r.fromType === "payment" && r.toType === "document").map((r) => r.toId));
      const offen = (await listLocalDocuments(await browserVault())).filter((d) => !d.aussortiert && d.textAuszug && d.addedAt >= l.buch.start!.zeit && !verbunden.has(d.id) && !l.buch.gesehen[d.id] && d.category !== KONTO_BEREICH && !keinBon.has(`${d.id}:${d.textAuszug!.length}`));
      for (const d of offen) {
        let t = d.textAuszug || ""; if (/pdf/i.test(d.mimeType || "") && bonVerdacht(t)) { // der gespeicherte Text eines PDF hat keine Zeilen
          if (!zeilenGemerkt.has(d.id)) zeilenGemerkt.set(d.id, await readLocalDocumentFile(await browserVault(), d.id).then((x) => o.pdfZeilen((x as unknown as { file?: File }).file || (x as unknown as File))).catch(() => ""));
          const z = zeilenGemerkt.get(d.id)!; if (z.replace(/\s/g, "").length >= 20) t = z; }
        const bon = bonAuswerten(t, l.heute); if (!bon.istBon) { keinBon.add(`${d.id}:${d.textAuszug!.length}`); continue; }
        const titel = bon.laden || "Einkauf", tag = bon.tag; if (tag && tag < l.buch.start.am) { await schreiben("Alter Bon nur abgelegt", ({ buch }) => { buch.gesehen[d.id] = "alt"; }); continue; }
        const bekannt = bon.cent !== null && l.echte.some((b) => b.bon && Math.abs(b.cent) === bon.cent && (!tag || b.am === tag)) || gezaehlt.some((g) => Math.abs(g.cent) === bon.cent);
        const konto = l.konten.length === 1 ? l.konten[0].id : null /* mehrere: welches, weiß nur der Nutzer */, klar = bonKlar(bon) && !bekannt && (bon.zahlart === "bar" || !!konto);
        if (!klar) { fragen.push({ art: "bon", id: d.id, titel, bon, grund: bekannt ? "Diesen Betrag gab es an dem Tag schon einmal." : bon.rueckgabe ? "Das sieht nach einer Rückgabe aus." : bon.zahlart === "gemischt" ? "Bar und Karte stehen beide darauf." : !bon.zahlart ? "Wie bezahlt?" : bon.grund === "bezahlt wurde ein anderer Betrag" ? "Bezahlt wurde ein anderer Betrag als die Summe." : bon.zahlart === "karte" && l.konten.length > 1 ? "Mit welchem Konto bezahlt?" : !tag ? "Der Tag war nicht zu lesen." : "Stimmt der Betrag?" }); continue; }
        const r = await H.bonZaehlen(d.id, { cent: -bon.cent!, wo: bon.zahlart === "bar" ? BAR : konto!, titel, am: tag! }); gezaehlt.push({ id: r.id, titel, cent: -bon.cent! });
      }
      return { gezaehlt, fragen };
    },
    /** Bon aus dem Portemonnaie ablegen; dieselbe Datei liegt nur einmal in der Akte. */
    async bonAblegen(f: File, t: string, b: Bon) { return (await saveLocalDocument(await browserVault(), f, { category: BON_BEREICH, documentDate: b.tag, notes: `Bon aus dem Portemonnaie${b.cent ? ` – ${formatEuro(b.cent)}` : ""}`, titel: `Bon ${b.laden || "Einkauf"}`.slice(0, 200), textAuszug: t || null })).id; },
    /** Bon zählen. Steht die Kartenzahlung schon da (Auszug, von Hand), hängt er sich an – gezählt wird einmal. */
    bonZaehlen: (dok: string, e: { cent: number; wo: string; titel: string; am: string; fach?: string }) => schreiben("Bon gezählt", ({ akte, buch, neu, verknuepfen, buchungen, satz }) => {
      buch.gesehen[dok] = "ja"; const schon = akte.relations.find((r) => r.toId === dok && r.fromType === "payment" && akte.records.some((x) => x.id === r.fromId && lebt(x))); if (schon) return { id: schon.fromId, angehaengt: true };
      // Bar: von Hand Eingetragenes höchstens zwei Tage daneben; Karte: der Auszug bucht oft später
      const p = abgleichen([{ am: e.am, cent: e.cent, titel: e.titel, gegen: "" }], buchungen().filter((b) => b.wo === e.wo && !b.bon && !b.umbuchung && (e.wo !== BAR || Math.abs(tageZwischen(b.am, e.am)) <= 2)).map((b) => ({ ...b, am: b.am > e.am && Date.parse(b.am) - Date.parse(e.am) <= 10 * 86400000 ? e.am : b.am })));
      if (p[0]?.sicher) { const r = satz(p[0].buchung); if (e.fach) r.data.fach = e.fach; verknuepfen(r.id, dok, "Beleg"); return { id: r.id, angehaengt: true }; }
      const r = neu("payment", { ...zahlung({ ...e, stand: e.wo === BAR ? "" : "vorgemerkt", regel: regelZu({ buch, buchungen }, e) }), ...(p[0] ? { vielleicht: p[0].buchung } : {}) }, "Portemonnaie"); verknuepfen(r.id, dok, "Beleg"); return { id: r.id, angehaengt: false };
    }),
    bonNicht: (dok: string, an = true) => schreiben(an ? "Bon nur abgelegt" : "Bon wieder offen", ({ buch }) => { if (an) buch.gesehen[dok] = "nein"; else delete buch.gesehen[dok]; }),
    // ---------- Neu anfangen, hinaus ----------
    /** Leert Buchungen, Stände und Regelmäßiges. Fächer und Gelerntes bleiben, Bons und Auszüge bleiben in der Akte. Gibt zurück, was für „Rückgängig“ nötig ist. */
    neuAnfangen: () => schreiben("Portemonnaie neu angefangen", ({ akte, buch, jetzt }) => {
      const ids = akte.records.filter((r) => lebt(r) && ((r.recordType === "payment" && (r.data.portemonnaie || r.data.bank)) || (r.recordType === "object" && r.data.bankkonto))).map((r) => r.id);
      for (const r of akte.records) if (ids.includes(r.id)) { r.status = "archiviert"; r.updatedAt = jetzt; }
      const alt = { regelmaessig: buch.regelmaessig, weg: buch.weg, anker: buch.anker, start: buch.start, gesehen: buch.gesehen };
      Object.assign(buch, { regelmaessig: [], weg: [], anker: {}, start: null, gesehen: {} }); return { ids, alt };
    }),
    neuAnfangenZurueck: (z: { ids: string[]; alt: Pick<Buch, "regelmaessig" | "weg" | "anker" | "start" | "gesehen"> }) => schreiben("Neuanfang zurückgenommen", ({ akte, buch, jetzt }) => { for (const r of akte.records) if (z.ids.includes(r.id)) { r.status = "aktiv"; r.updatedAt = jetzt; } Object.assign(buch, z.alt); }),
    /** Monatsdatei für BookLedgerPro (Fassung 1). Geschätztes geht nie hinaus; ein nachgetragener Stand steht als eigener Posten darin, damit Anfang und Ende aufgehen. */
    monatsdatei(l: Awaited<ReturnType<typeof H.lesen>>, monat: string) {
      const vor = letzterTag(monatPlus(monat, -1)), fach = (wo: string, start: number) => { const a = l.buch.anker[wo] || [];
        return { anfangCent: standAm(l.echte, wo, a, vor, start), posten: [...l.echte.filter((b) => b.wo === wo && monatVon(b.am) === monat).map((b) => ({ id: b.id, datum: b.am, cent: Math.abs(b.cent), richtung: b.cent > 0 ? "ein" : "aus", text: b.titel, gegen: b.gegen, wofuer: b.wofuer, beleg: b.bon ? "Bon in der Akte" : "", ...(wo === BAR ? { vomKonto: b.umbuchung } : { zurKasse: b.umbuchung }) })),
          ...nichtZugeordnet(l.echte, wo, a).filter((r) => monatVon(r.am) === monat).map((r) => ({ id: `rest-${r.am}`, datum: r.am, cent: Math.abs(r.cent), richtung: r.cent > 0 ? "ein" : "aus", text: "Nicht zugeordnet (Stand nachgetragen)" }))] }; };
      return baueMonatsdatei({ monat, quelle: "private-akte", faecher: [{ fach: "bargeld", name: "Bargeld", ...fach(BAR, 0) }, ...l.konten.map((k) => ({ fach: "bank", name: k.name, bank: k.bank, iban: k.iban, ...fach(k.id, k.anfangCent) }))] });
    },
    monatsdateiName,
    /** Der Monat als Tabelle. Text, der wie eine Formel beginnt, bekommt ein Hochkomma (sonst rechnet Excel ihn aus). */
    csv(l: Awaited<ReturnType<typeof H.lesen>>, monat: string) {
      const z = (t: string) => `"${(/^[=+\-@\t]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`, name = new Map<string, string>(l.buch.faecher.map((f) => [f.id, f.name])), ort = new Map<string, string>([[BAR, "Bargeld"], ...l.konten.map((k) => [k.id, k.name] as [string, string])]), geld = (c: number) => formatEuro(Math.abs(c)).replace(/\s?€/, "");
      return ["Datum;Was;Fach;Bargeld oder Konto;Einnahme;Ausgabe;Stand", ...l.alle.filter((b) => monatVon(b.am) === monat).map((b) => [b.am, z(b.titel), z(b.umbuchung ? "Umbuchung" : b.cent > 0 ? "" : name.get(H.fach(l, b)) || ""), z(ort.get(b.wo) || ""), b.cent > 0 ? geld(b.cent) : "", b.cent < 0 ? geld(b.cent) : "", b.stand === "geschaetzt" ? "geschätzt" : b.stand === "bestaetigt" ? "bestätigt" : b.stand].join(";"))].join("\r\n");
    },
  };
  return H;
}
