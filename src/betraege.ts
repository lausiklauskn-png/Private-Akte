// Beträge einer Unterlage von Hand berichtigen (0.9.71). Gespeichert werden sie wie bisher als `betraege` am Dokument (Format der Familienakte,
// lib/betraege.ts des Klons), dazu als „Betrag:“/„Beträge:“ in der Notiz – so lesen sie Suche, Sicherung, Steuermappe und die anderen Apps.
// Von Hand Geändertes trägt quelle "du". Weder KI noch Organizer noch Nachrechnen überschreiben es: `vonHand` fragt das Protokoll und die Quelle.
import { betraegeLesen, betragText, betragLesen, euro, rolleWort, BETRAG_ROLLEN, type Betrag } from "../klone/familienakte/lib/betraege.ts";
import { ROLLE_ANZEIGE, betragFunde, centAus, textFunde } from "../klone/datei-organizer/lib/betraege.ts";
import { BETRAEGE_HAND, BETRAEGE_NACHGERECHNET, BETRAEGE_ZURUECK, QUELLE_NACHGERECHNET, betraegeVonHand, braucheVollenText, nachgerechnet, unterlagePruefen, type BetragVorschlag } from "../klone/familienakte/lib/betraege-nachrechnen.ts";
import { browserVault, akteFuerAbgleich, dokumentVolltext, readLocalVaultData } from "../klone/familienakte/app/local-vault.ts";
import { akteNachAbgleichSchreiben } from "./einmal-schreiben.ts";
import { merkmalLesen } from "../klone/familienakte/lib/steuermappe.ts";

/** Dieselben Worte im Protokoll wie die Familienakte: eine Sicherung der einen Akte schützt auch in der anderen. */
export const HAND = BETRAEGE_HAND, NACH = BETRAEGE_NACHGERECHNET, ZURUECK = BETRAEGE_ZURUECK, DATUM_HAND = "Datum geändert";
export const QUELLE_HAND = "du", QUELLE_NACH = QUELLE_NACHGERECHNET;
type Eintrag = { id?: string; at?: string; action: string; recordId?: string | null; details?: string; zurueckIds?: string[] };
export type BetragDok = { id: string; notes?: string | null; betraege?: unknown; documentDate?: string | null; steuer?: unknown; updatedAt?: string };

/** Auswahl der Rollen: die der Akte, dazu die des Organizers (Kontoauszug, Lohnsteuer …). */
export const rollen: Array<[string, string]> = [...Object.entries(BETRAG_ROLLEN).map(([k]) => [k, k === "betrag" ? "Betrag" : rolleWort(k)] as [string, string]),
  ...Object.entries(ROLLE_ANZEIGE).filter(([k]) => !(k in BETRAG_ROLLEN))].sort((a, b) => Number(b[0] === "betrag") - Number(a[0] === "betrag") || Number(a[0] === "sonstiges") - Number(b[0] === "sonstiges") || a[1].localeCompare(b[1], "de"));
const rolleVon = (wort: string) => { const w = wort.trim().toLocaleLowerCase("de"); return w ? rollen.find(([k, a]) => a.toLocaleLowerCase("de") === w || k === w)?.[0] || Object.entries(ROLLE_ANZEIGE).find(([, a]) => a.toLocaleLowerCase("de") === w)?.[0] || w : "betrag"; };

/** Eingetippter Betrag: „1624,38“, „1.624,38“, „1624“, „1 624,38 €“, „50,-“ → Cent; sonst null. */
export const centVonHand = (t: string): number | null => { const c = Math.abs(centAus(t) || 0); return betragLesen({ rolle: "betrag", cent: c }) ? c : null; };
export const zahl = (cent: number) => euro(cent).replace(/\s?€$/, "");

const TEIL = /^(Betrag|Beträge):\s*/;
/** Nur in der Notiz genannte Beträge (ältere Übergaben, KI): „Betrag: Auszahlung 1.799,85 €“, „Beträge: a; b“. */
export function ausNotiz(notes: string | null | undefined): Betrag[] {
  const teile = String(notes || "").split(/\n| · /).map((t) => t.replace(/^Aus dem Datei-Organizer – /, "").trim());
  const l: Betrag[] = []; for (const marke of ["Betrag: ", "Beträge: "]) for (const t of teile.filter((x) => x.startsWith(marke)).slice(0, 1)) for (const s of t.slice(marke.length).split(";")) {
    const f = betragFunde(s.trim())[0]; if (f?.cent) l.push({ rolle: rolleVon(s.trim().slice(0, f.index)), cent: f.cent, quelle: "notiz" }); }
  return betraegeLesen(l);
}
export const vonDokument = (d: BetragDok): Betrag[] => { const l = betraegeLesen(d.betraege); return l.length ? l : ausNotiz(d.notes); };

/** Dieselbe Notiz mit diesen Beträgen: an der Stelle der alten Marke, jede weitere fällt weg; alles andere bleibt Zeichen für Zeichen. */
export function notizMit(notes: string | null | undefined, liste: Betrag[]): string | null {
  if ((globalThis as { __betragNotizAlt?: boolean }).__betragNotizAlt) return notes ?? null;
  const [h, ...rest] = liste, neu = h ? [`Betrag: ${betragText(h)}`, ...(rest.length ? [`Beträge: ${rest.map(betragText).join("; ")}`] : [])] : [];
  let da = false; const kopf = "Aus dem Datei-Organizer – ";
  const zeilen = String(notes || "").split("\n").map((z) => { const vor = z.startsWith(kopf) ? kopf : "", teile = (vor ? z.slice(kopf.length) : z).split(" · "), aus = teile.flatMap((t) => { if (!TEIL.test(t.trim())) return [t]; if (da) return []; da = true; return neu; });
    return aus.length || !z ? vor + aus.join(" · ") : null; }).filter((z): z is string => z !== null);
  if (!da && neu.length) { const i = zeilen.findIndex((z) => z.trim()); if (i < 0) return neu.join(" · "); zeilen[i] = `${zeilen[i]} · ${neu.join(" · ")}`; }
  return zeilen.join("\n") || null; // nie kürzen: dahinter steht vielleicht eigener Text
}
/** Die Betragsangaben einer Notiz in eine andere tragen (Rückgängig, erneute Übergabe). */
export const notizBetraegeAus = (ziel: string | null | undefined, dok: BetragDok) => notizMit(ziel, vonDokument(dok));

const handMerker = new WeakMap<object, Set<string>>();
/** Unterlagen, deren Beträge laut Protokoll von Hand geändert sind (Zurückgenommenes zählt nicht). */
const handAlt = () => !!(globalThis as { __betragHandAlt?: boolean }).__betragHandAlt; // Schalter: Gegenprobe
const handVon = (log: readonly Eintrag[]) => { if (handAlt()) return new Set<string>(); let m = handMerker.get(log); if (!m) handMerker.set(log, m = betraegeVonHand(log)); return m; };
/** Alle Beträge eines Textes mit ihrer Stelle – der Leser des Organizers, zum Antippen. */
export function funde(text: string) { const zeilen = text.split("\n"), ab: number[] = []; let i = 0; for (const z of zeilen) { ab.push(i); i += z.length + 1; } return textFunde(text).filter((f) => f.cent > 0).map((f) => ({ cent: f.cent, index: ab[f.zeile] + f.index, ende: ab[f.zeile] + f.ende })); }
/** Hat der Nutzer die Beträge selbst gesetzt (oder das Nachrechnen bestätigt)? `neu`: was der Organizer jetzt liefert – hat er sie dort selbst berichtigt und hier nie, gelten seine. */
export function vonHand(d: BetragDok, log: readonly Eintrag[], neu?: readonly Betrag[]): boolean {
  if (handAlt()) return false;
  if (handVon(log).has(d.id)) return true;
  const l = betraegeLesen(d.betraege); return l.some((b) => b.quelle === QUELLE_NACH) || (l.some((b) => b.quelle === QUELLE_HAND) && !neu?.some((b) => b.quelle === QUELLE_HAND));
}

export type BetragSetzen = { id: string; betraege?: Betrag[]; datum?: string | null; /** nur, wenn die Beträge noch so stehen (Nachrechnen: der Stand der Vorschau) */ nurWenn?: Betrag[] };
export type BetragRueck = { id: string; protokoll?: string; betraege: unknown; notes: string | null; notesNeu: string | null; neu: string; cent?: [number, number] };
const gleich = (a: readonly Betrag[], b: readonly Betrag[]) => JSON.stringify(a.map((x) => [x.rolle, x.cent, !!x.haupt])) === JSON.stringify(b.map((x) => [x.rolle, x.cent, !!x.haupt]));
export { gleich as betraegeGleich };

type Hilfen = { sperre: <T>(f: () => Promise<T>) => Promise<T>; registerErneut: <T>(f: () => Promise<T>) => Promise<T>; bearbeitetMerken: (ids: string[]) => void };
export function betraegeBauen({ sperre, registerErneut, bearbeitetMerken }: Hilfen) {
  type Akte = { documents: BetragDok[]; auditLog: Eintrag[] };
  const ohneSperre = <T>(f: () => Promise<T>) => f();
  const schreiben = <T>(tun: (akte: Akte, am: string) => { n: number; aus: T; satz: string }, sperren = sperre) => sperren(async () => { const h = await browserVault(); return registerErneut(async () => {
    const { akte, revision } = await akteFuerAbgleich(h), a = akte as unknown as Akte; a.auditLog ||= [];
    const r = tun(a, new Date().toISOString()); if (r.n) await akteNachAbgleichSchreiben(h, akte, revision, "Angaben geändert", r.satz); return r.aus; }); });
  const eintrag = (a: Akte, am: string, action: string, recordId: string, details: string, zurueckIds?: string[]) => { const id = crypto.randomUUID(); a.auditLog.unshift({ id, at: am, action, recordId, details: details.slice(0, 900), ...(zurueckIds ? { zurueckIds } : {}) }); return id; };
  const satz = (l: Betrag[]) => l.length ? l.map(betragText).join("; ") : "–";
  /** 0.9.81 (Hinweis HS-WPP): Zahlen in solchen Zeilen sind nicht der Betrag des Briefs, nie vorausgewählt. Zweites Netz: der Klon (`NICHT_DER_BETRAG`) kennt seit 2.28.154 die meisten, „erspart“, „offene Posten“ und „offener Betrag“ noch nicht. */
  const NEBENBEI = /erspar|gespart|schulden|offenen?\s+(?:forderung|posten|betr[äa]ge?)|forderungsstand/i;
  type Vorschlag = { id: string; titel: string; wort: string; alt: number; neu: number | null; textstelle: string; sicher: boolean; grund: string; stelle: number; liste: Betrag[] };
  return {
    funde,
    /** „Beträge nachrechnen“: gespeicherte Beträge gegen den gespeicherten Text (Kern des Organizers, Regeln der Familienakte). Nur Vorschläge; nach je 40 ms Arbeit kommt die Seite dran.
     *  Der volle Text wird nur geholt, wenn der Betrag im Auszug nicht steht. `neu: null` = nur ansehen (nichts Besseres gefunden, oder eine Zahl der Steuermappe). */
    async pruefen({ ids, abbruch, stand }: { ids?: string[] | null; abbruch?: () => boolean; stand?: (i: number, n: number) => void } = {}): Promise<Vorschlag[]> {
      const h = await browserVault(), { documents, auditLog } = await readLocalVaultData(h), nur = ids ? new Set(ids) : null, aus: Vorschlag[] = [];
      const l = documents.filter((d) => !d.aussortiert && (!nur || nur.has(d.id))); let seit = performance.now();
      for (const [i, d] of l.entries()) {
        if (abbruch?.()) return [];
        if (performance.now() - seit > 40 && !(globalThis as { __nachrechnenAmStueck?: boolean }).__nachrechnenAmStueck) { stand?.(i, l.length); await new Promise((r) => setTimeout(r, 0)); seit = performance.now(); }
        const liste = vonDokument(d), steuer = merkmalLesen(d.steuer); if (!liste.length && steuer?.cent == null) continue;
        const u = { id: d.id, titel: d.titel || d.originalName, notes: d.notes, betraege: liste, text: d.textAuszug || "", steuer, vonHand: handVon(auditLog).has(d.id) };
        if (d.volltext && braucheVollenText(u)) u.text = (await dokumentVolltext(h, d).catch(() => null))?.text || u.text;
        const v = unterlagePruefen(u);
        for (const x of v) { if (x.stelle < 0 && v.some((y) => y.stelle >= 0 && y.alt === x.alt)) continue; // zieht mit dem Betrag der Unterlage mit
          const nurSehen = !!x.nurHinweis || x.stelle < 0 || x.neu === null;
          aus.push({ id: d.id, titel: u.titel, wort: x.stelle < 0 ? `Steuermappe ${x.jahr || ""}`.trim() : rollen.find(([k]) => k === x.rolle)?.[1] || rolleWort(x.rolle), alt: x.alt, neu: nurSehen ? null : x.neu, textstelle: x.textstelle, sicher: x.sicher && !nurSehen && (!NEBENBEI.test(x.textstelle) || !!(globalThis as { __nebenbeiAlt?: boolean }).__nebenbeiAlt), grund: x.grund, stelle: x.stelle, liste }); }
      }
      return aus;
    },
    /** Nur die angehakten Vorschläge, und nur, wo noch der geprüfte Stand steht. */
    nachrechnen(wahl: Vorschlag[]) {
      const je = new Map<string, Vorschlag[]>(); for (const v of wahl) if (v.neu !== null) je.set(v.id, [...(je.get(v.id) || []), v]);
      return this.setzen([...je].map(([id, v]) => ({ id, nurWenn: v[0].liste, betraege: nachgerechnet(v[0].liste, v as unknown as BetragVorschlag[]) })), "nach");
    },
    /** Beträge (und Datum) setzen, alles in einem Schreiben: Dokument, Notiz, Protokoll. Steht der alte Hauptbetrag so in der Steuermappe, zieht er dort mit. */
    async setzen(liste: BetragSetzen[], wie: "hand" | "nach" = "hand") {
      const von = new Map(liste.map((x) => [x.id, x]));
      const r = await schreiben((a, am) => { const rueck: BetragRueck[] = [], anders: string[] = []; let n = 0, steuer = 0;
        for (const d of a.documents) { const x = von.get(d.id); if (!x) continue; let neu = false;
          if (x.betraege) { const alt = vonDokument(d), l = betraegeLesen(x.betraege);
            if (x.nurWenn && !gleich(alt, x.nurWenn)) { anders.push(d.id); continue; }
            if (!gleich(alt, l) || (wie === "hand" && JSON.stringify(alt) !== JSON.stringify(l))) {
              const z: BetragRueck = { id: d.id, betraege: d.betraege === undefined ? undefined : structuredClone(d.betraege), notes: d.notes ?? null, notesNeu: null, neu: "" };
              if (l.length) d.betraege = l; else delete d.betraege;
              d.notes = notizMit(d.notes, l); z.notesNeu = d.notes; z.neu = JSON.stringify(d.betraege ?? null);
              const m = merkmalLesen(d.steuer as never), hAlt = alt[0]?.cent, weg = alt.filter((b) => !l.some((y) => y.cent === b.cent)).map((b) => b.cent), dazu = l.filter((b) => !alt.some((y) => y.cent === b.cent)).map((b) => b.cent);
              // Aus genau EINEM Betrag wurde EIN anderer: dieselbe Zahl in der Steuermappe war eine Abschrift davon
              const ziel = m?.cent != null && weg.length === 1 && dazu.length === 1 && weg[0] === m.cent ? dazu[0] : m?.cent != null && m.cent === hAlt && !l.some((b) => b.cent === hAlt) && l[0] ? l[0].cent : null;
              if (m && ziel) { z.cent = [m.cent!, ziel]; d.steuer = { ...(d.steuer as object), cent: ziel }; steuer++; }
              z.protokoll = eintrag(a, am, wie === "hand" ? HAND : NACH, d.id, `Beträge: „${satz(alt)}“ → „${satz(l)}“`); rueck.push(z); neu = true; } }
          if (x.datum !== undefined && (x.datum || null) !== (d.documentDate || null)) { eintrag(a, am, DATUM_HAND, d.id, `Datum „${d.documentDate || "–"}“ → „${x.datum || "–"}“.`); d.documentDate = x.datum || null; neu = true; }
          if (neu) { d.updatedAt = am; n++; } }
        return { n, aus: { n, rueck, anders, steuer }, satz: `${n} ${n === 1 ? "Unterlage" : "Unterlagen"}` }; });
      if (r.n) bearbeitetMerken(liste.map((x) => x.id)); return r;
    },
    /** „Rückgängig“ – nur, wo seitdem niemand die Beträge geändert hat. */
    zurueck(rueck: BetragRueck[]) { return this.zurueckJetzt(rueck, true); },
    async zurueckJetzt(rueck: BetragRueck[], sperren = false) {
      const von = new Map(rueck.map((x) => [x.id, x]));
      return schreiben((a, am) => { let n = 0;
        for (const d of a.documents) { const x = von.get(d.id); if (!x || JSON.stringify(d.betraege ?? null) !== x.neu) continue;
          const alt = { ...d }; if (x.betraege === undefined) delete d.betraege; else d.betraege = x.betraege;
          d.notes = d.notes === x.notesNeu ? x.notes : notizMit(d.notes, vonDokument({ id: d.id, betraege: x.betraege, notes: x.notes }));
          const m = merkmalLesen(d.steuer as never); if (x.cent && m?.cent === x.cent[1]) d.steuer = { ...(d.steuer as object), cent: x.cent[0] };
          eintrag(a, am, ZURUECK, d.id, `Beträge: „${satz(vonDokument(alt))}“ → „${satz(vonDokument(d))}“`, x.protokoll ? [x.protokoll] : undefined); d.updatedAt = am; n++; }
        return { n, aus: n, satz: `${n} zurück` }; }, sperren ? sperre : ohneSperre);
    },
  };
}
