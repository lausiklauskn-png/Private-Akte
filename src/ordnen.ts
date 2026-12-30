// Unterlagen verschieben wie im Explorer (0.9.72): auf eine Person, einen Bereich, eine Art oder in eine eigene Mappe. Geändert wird genau diese Angabe, für alle Gewählten in EINEM
// Schreiben des Registers: Bereich/Art/Person an der Unterlage, in der Notiz (so lesen sie Suche, Sicherung und die anderen Apps) und im Protokoll. Absender, Datum, Titel und Datei bleiben.
// Was so gesetzt ist, gilt als von Hand: Neu einordnen, KI und Organizer überschreiben es nicht (`handFelder`, `handBehalten`). „Rückgängig“ dreht nur zurück, was noch so dasteht.
import { browserVault, akteFuerAbgleich, akteNachAbgleichSchreiben } from "../klone/familienakte/app/local-vault.ts";
import { FELD_WORT, HAND_AKTION, VORBILD_ZURUECK, artAusNotiz, type AkteFeld } from "../klone/familienakte/lib/akte-vorbild.ts";
import { stammLesen } from "../klone/familienakte/lib/familie-stamm.ts";
import { MAPPE_HAND, MAPPE_LABEL, type MappenZiel } from "../klone/familienakte/lib/mappen.ts";
import { firmaFelder } from "./firmen.ts";

const KOPF = "Aus dem Datei-Organizer – ";
type Eintrag = { id?: string; at?: string; action: string; recordId?: string | null; details?: string; zurueckIds?: string[] };
type Rel = { id: string; fromType: string; fromId: string; toType: string; toId: string; relationType: string; createdAt: string; source: string | null; notes: string | null };
export type OrdDok = { id: string; notes: string | null; category: string; updatedAt?: string; aussortiert?: unknown };
type Akte = { documents: OrdDok[]; relations: Rel[]; records: Array<{ id: string; recordType: string; status: string }>; auditLog: Eintrag[] };

/** Eine Angabe der Notiz lesen und setzen, Zeile für Zeile (was in einer anderen Zeile steht, bleibt Zeichen für Zeichen). `null` = Angabe weg. */
const TEIL = (label: string) => new RegExp(`^${label}:\\s*(.*)$`, "i");
export function notizFeld(notes: string | null | undefined, label: string): string | null {
  for (const z of String(notes || "").split("\n")) for (const t of (z.startsWith(KOPF) ? z.slice(KOPF.length) : z).split(" · ")) { const m = t.trim().match(TEIL(label)); if (m && m[1].trim()) return m[1].trim(); }
  return null;
}
export function notizFeldSetzen(notes: string | null | undefined, label: string, wert: string | null): string | null {
  let da = false; const re = TEIL(label), zeilen = String(notes || "").split("\n").map((z) => {
    const vor = z.startsWith(KOPF) ? KOPF : "", teile = (vor ? z.slice(KOPF.length) : z).split(" · ");
    if (!teile.some((t) => re.test(t.trim()))) return z;
    const aus = teile.flatMap((t) => { if (!re.test(t.trim())) return [t]; if (da || !wert) return []; da = true; return [`${label}: ${wert}`]; });
    return aus.length ? vor + aus.join(" · ") : null; }).filter((z): z is string => z !== null);
  if (!da && wert) { const i = Math.max(0, zeilen.findIndex((z) => z.startsWith(KOPF))), neu = `${label}: ${wert}`; // ans Ende der Organizer-Zeile, sonst vor die erste: so liest jede App sie
    if (!zeilen[i]?.trim()) zeilen[i] = neu; else zeilen[i] = zeilen[i].startsWith(KOPF) ? `${zeilen[i]} · ${neu}` : `${neu} · ${zeilen[i]}`; }
  return zeilen.join("\n").slice(0, (globalThis as { __notizKuerzen?: boolean }).__notizKuerzen ? 2000 : undefined) || null; // eigener Text in der Notiz wird nie gekürzt
}
/** Die Notizmarken je Angabe. Art: „Dokumentart:“ ist maßgeblich, ein „Art:“ des Organizers zieht mit; „FaWoGa:“ ist der Bereich in der Familienakte. */
function notizMit(notes: string | null, feld: AkteFeld, wert: string | null): string | null {
  if (feld === "bereich") return notizFeldSetzen(notes, "FaWoGa", wert);
  if (feld === "person") return notizFeldSetzen(notes, "Person", wert);
  if (feld === "absender") return notizFeldSetzen(notes, "Absender", wert);
  return notizFeldSetzen(wert && notizFeld(notes, "Art") ? notizFeldSetzen(notes, "Art", wert) : notes, "Dokumentart", wert);
}

const ohneSchutz = () => !!(globalThis as { __ordnenOhneSchutz?: boolean }).__ordnenOhneSchutz; // Schalter: Gegenprobe
const merker = new WeakMap<object, Map<string, Set<AkteFeld>>>();
/** Je Unterlage, welche Angaben laut Protokoll von Hand gesetzt sind (Zurückgenommenes zählt nicht). */
export function handFelder(log: readonly Eintrag[]): Map<string, Set<AkteFeld>> {
  let m = merker.get(log); if (m) return m; m = new Map(); merker.set(log, m); if (ohneSchutz()) return m;
  const weg = new Set(log.flatMap((e) => e.zurueckIds || [])), feld = new Map(Object.entries(HAND_AKTION).map(([f, a]) => [a, f as AkteFeld]));
  for (const e of log) { const f = feld.get(e.action); if (f && e.recordId && !(e.id && weg.has(e.id))) m.set(e.recordId, (m.get(e.recordId) || new Set()).add(f)); }
  return m;
}
/** Neue Notiz von Organizer oder KI: was von Hand gesetzt ist, steht darin weiter so wie vorher. */
export function handBehalten(neu: string | null, alt: string | null | undefined, hand: ReadonlySet<AkteFeld> | undefined): string | null {
  let n = neu; const m = notizFeld(alt, MAPPE_LABEL); if (m && !ohneSchutz() && !notizFeld(n, MAPPE_LABEL)) n = notizFeldSetzen(n, MAPPE_LABEL, m); // wohin jemand sie gelegt hat
  if (!hand) return n;
  if (hand.has("art")) { const a = artLesen(alt); if (a) n = notizMit(n, "art", a); }
  for (const [f, l] of [["bereich", "FaWoGa"], ["absender", "Absender"], ["person", "Person"]] as const) if (hand.has(f)) { const w = notizFeld(alt, l); if (w) n = notizMit(n, f, w); }
  return n;
}
const artLesen = (notes: string | null | undefined) => notizFeld(notes, "Dokumentart") || notizFeld(notes, "Art") || artAusNotiz(notes) || null;

/** Ziel: nur genannte Angaben ändern sich. `vonPerson`: aus deren Ordner gezogen – nur sie wird ersetzt, weitere Personen bleiben. */
export type Ziel = { person?: string; bereich?: string; art?: string; mappe?: string; mappeWeg?: string; /** von selbst entstandener Ordner (src/firmen.ts): was sich ändert, hängt von der Unterlage ab */ firma?: MappenZiel; gruppe?: string; /** Firma umbenannt */ marke?: string };
export type OrdRueck = { id: string; notes: string | null; notesNeu: string | null; category: string; categoryNeu: string; felder: Partial<Record<AkteFeld, string | null>>; personen: Rel[] | null; personenNeu: string[]; mappeDazu?: string; mappeWeg?: Rel[]; /** Absender-Verknüpfung vorher und die neue */ abs?: { alt: Rel[]; neu: string }; marke?: { alt: string | null; neu: string | null }; protokoll: string[]; echt?: boolean };
type Hilfen = { sperre: <T>(f: () => Promise<T>) => Promise<T>; registerErneut: <T>(f: () => Promise<T>) => Promise<T>; bearbeitetMerken: (ids: string[]) => void; /** Absender in der Akte: vorhandene Kennung, sonst neu angelegt */ absenderKennung: (name: string) => Promise<string> };
const ABS = "Absender";

export function ordnenBauen({ sperre, registerErneut, bearbeitetMerken, absenderKennung }: Hilfen) {
  const schreiben = <T>(tun: (a: Akte, am: string) => { n: number; aus: T; was: string; satz: string }) => sperre(async () => { const h = await browserVault(); return registerErneut(async () => {
    const { akte, revision } = await akteFuerAbgleich(h), a = akte as unknown as Akte; a.auditLog ||= [];
    const r = tun(a, new Date().toISOString()); if (r.n) await akteNachAbgleichSchreiben(h, akte, revision, r.was, r.satz); return r.aus; }); });
  const eintrag = (a: Akte, am: string, action: string, recordId: string, details: string, zurueckIds?: string[]) => { const id = crypto.randomUUID(); a.auditLog.unshift({ id, at: am, action, recordId, details: details.slice(0, 900), ...(zurueckIds?.length ? { zurueckIds } : {}) }); return id; };
  const betrifft = (r: Rel, id: string) => r.fromType === "document" && r.fromId === id && r.toType === "person" && (!r.relationType || r.relationType === "betrifft");
  const vonAbs = (r: Rel, id: string) => r.fromType === "document" && r.fromId === id && r.toType === "organisation" && r.relationType === ABS;
  const satzN = (n: number) => `${n} ${n === 1 ? "Unterlage" : "Unterlagen"}`;
  return {
    /** Von Hand gesetzte Angaben, z. B. { bereich: true } – für die Vorschläge der KI. */
    async hand(ids: string[]): Promise<Record<string, AkteFeld[]>> { const { akte } = await akteFuerAbgleich(await browserVault()), m = handFelder((akte as unknown as Akte).auditLog || []); return Object.fromEntries(ids.map((id) => [id, [...(m.get(id) || [])]])); },
    /** `nurOhnePerson`: wer inzwischen eine Person hat, bleibt unberührt (Angebot „gehören niemandem“). */
    async verschieben(ids: string[], ziel: Ziel, o: { vonPerson?: string | null; nurOhnePerson?: boolean } = {}): Promise<{ n: number; rueck: OrdRueck[]; ids: string[] }> {
      const wert = (t?: string) => (t || "").replace(/[·\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 160), zielBereich = wert(ziel.bereich), absId = ziel.firma?.mappenArt === "firma" ? await absenderKennung(ziel.firma.name) : "", art = wert(ziel.art), dran = new Set(ids);
      const r = await schreiben((a, am) => {
        const hand = new Map(handFelder(a.auditLog)), name = (id: string) => { const p = a.records.find((x) => x.id === id); return p ? stammLesen(p as never).name : id; }, rueck: OrdRueck[] = [];
        const lebt = (id: string | undefined, typ: string) => !!id && a.records.some((x) => x.id === id && x.recordType === typ && x.status !== "archiviert");
        if (ziel.person && !lebt(ziel.person, "person")) throw new Error("Diese Person gibt es nicht mehr.");
        if (ziel.mappe && !lebt(ziel.mappe, "case")) throw new Error("Diese Mappe gibt es nicht mehr.");
        for (const d of a.documents) {
          if (!dran.has(d.id) || d.aussortiert) continue;
          const z: OrdRueck = { id: d.id, notes: d.notes ?? null, notesNeu: null, category: d.category, categoryNeu: d.category, felder: {}, personen: null, personenNeu: [], protokoll: [] };
          const setze = (feld: AkteFeld, alt: string | null, neu: string) => { z.echt = true; z.protokoll.push(eintrag(a, am, HAND_AKTION[feld], d.id, `${FELD_WORT[feld]} „${alt || "–"}“ → „${neu}“.`)); };
          // steht schon so da: der Wert bleibt, gilt aber ab jetzt als von Hand – die KI verschiebt ihn nicht wieder
          const bestaetigt = (feld: AkteFeld, w: string) => { if (!hand.get(d.id)?.has(feld)) z.protokoll.push(eintrag(a, am, HAND_AKTION[feld], d.id, `${FELD_WORT[feld]} „${w}“ bestätigt.`)); };
          const absAlt = a.relations.filter((x) => vonAbs(x, d.id)), absName = (absAlt[0] && name(absAlt[0].toId)) || notizFeld(d.notes, "Absender") || "", f = ziel.firma || ziel.gruppe || ziel.marke ? firmaFelder(d, absName, { ...ziel, marke: wert(ziel.marke) || undefined }) : {}, bereich = zielBereich || f.bereich;
          if (bereich && d.category !== bereich) { z.felder.bereich = notizFeld(d.notes, "FaWoGa"); setze("bereich", d.category, bereich); d.notes = notizMit(d.notes, "bereich", bereich); d.category = z.categoryNeu = bereich; } else if (bereich) bestaetigt("bereich", bereich);
          if (art && artLesen(d.notes) !== art) { z.felder.art = artLesen(d.notes); setze("art", z.felder.art, art); d.notes = notizMit(d.notes, "art", art); } else if (art) bestaetigt("art", art);
          if (ziel.person) { const da = a.relations.filter((x) => betrifft(x, d.id)), ist = da.map((x) => x.toId), genannt = notizFeld(d.notes, "Person");
            // ersetzt wird die Person, aus deren Ordner gezogen wurde, sonst die einzige; stehen mehrere da, kommt die neue dazu
            const weg = o.vonPerson && ist.includes(o.vonPerson) ? [o.vonPerson] : ist.length === 1 ? ist : [];
            const neu = [...new Set([...ist.filter((x) => !weg.includes(x)), ziel.person])];
            if (!(o.nurOhnePerson && ist.length) && !(neu.length === ist.length && neu.every((x) => ist.includes(x)))) {
              z.personen = da.map((x) => ({ ...x })); z.personenNeu = neu; z.felder.person = genannt;
              setze("person", ist.map(name).join(", ") || genannt, neu.map(name).join(", "));
              a.relations = a.relations.filter((x) => !betrifft(x, d.id) || neu.includes(x.toId));
              if (!ist.includes(ziel.person)) a.relations.push({ id: crypto.randomUUID(), fromType: "document", fromId: d.id, toType: "person", toId: ziel.person, relationType: "betrifft", createdAt: am, source: "Private Akte", notes: null });
              d.notes = notizMit(d.notes, "person", neu.map(name).join(", ")); } else if (!o.nurOhnePerson) bestaetigt("person", neu.map(name).join(", ")); }
          if (f.absender) { z.felder.absender = notizFeld(d.notes, "Absender"); z.abs = { alt: absAlt.map((x) => ({ ...x })), neu: absId }; setze("absender", absName, f.absender); d.notes = notizMit(d.notes, "absender", f.absender);
            a.relations = a.relations.filter((x) => !vonAbs(x, d.id)); a.relations.push({ id: crypto.randomUUID(), fromType: "document", fromId: d.id, toType: "organisation", toId: absId, relationType: ABS, createdAt: am, source: "Private Akte", notes: null }); }
          if (f.marke !== undefined && (notizFeld(d.notes, MAPPE_LABEL) || "") !== f.marke) { z.echt = true; z.marke = { alt: notizFeld(d.notes, MAPPE_LABEL), neu: f.marke || null }; d.notes = notizFeldSetzen(d.notes, MAPPE_LABEL, f.marke || null); z.protokoll.push(eintrag(a, am, MAPPE_HAND, d.id, `Gehört zu „${z.marke.alt || "–"}“ → „${f.marke || "–"}“.`)); }
          const inMappe = (m: string) => a.relations.filter((x) => x.fromType === "document" && x.fromId === d.id && x.toType === "case" && x.toId === m);
          if (ziel.mappe && !inMappe(ziel.mappe).length) { z.echt = true; z.mappeDazu = ziel.mappe; a.relations.push({ id: crypto.randomUUID(), fromType: "document", fromId: d.id, toType: "case", toId: ziel.mappe, relationType: "gehört zu", createdAt: am, source: "Private Akte", notes: null }); }
          if (ziel.mappeWeg) { const l = inMappe(ziel.mappeWeg); if (l.length) { z.echt = true; z.mappeWeg = l.map((x) => ({ ...x })); a.relations = a.relations.filter((x) => !l.includes(x)); } }
          if (z.protokoll.length || z.mappeDazu || z.mappeWeg) { z.notesNeu = d.notes; d.updatedAt = am; rueck.push(z); }
        }
        const was = [zielBereich && `Bereich „${zielBereich}“`, ziel.gruppe && `unter „${ziel.gruppe}“`, ziel.firma && `gehört zu „${ziel.firma.name}“`, ziel.marke && `heißt jetzt „${ziel.marke}“`, art && `Art „${art}“`, ziel.person && `Person „${name(ziel.person)}“`, ziel.mappe && `Mappe „${name(ziel.mappe)}“`, ziel.mappeWeg && `aus Mappe „${name(ziel.mappeWeg)}“`].filter(Boolean).join(", ");
        const n = rueck.filter((x) => x.echt).length;
        return { n: rueck.length, aus: { n, rueck, ids: rueck.map((x) => x.id) }, was: "Verschoben", satz: `${satzN(n)}: ${was}.` }; });
      if (r.n) bearbeitetMerken(r.ids); return r;
    },
    /** „Rückgängig“: nur die Angaben dieses Schritts, und nur, wo sie noch so stehen. Alles, was seitdem dazukam, bleibt. `offen` = Unterlagen, bei denen (auch) etwas nicht zurückging. */
    zurueck(rueck: OrdRueck[]): Promise<{ n: number; offen: number }> { const von = new Map(rueck.map((x) => [x.id, x]));
      return schreiben((a, am) => { let n = 0, offen = rueck.filter((x) => x.echt).length;
        for (const d of a.documents) { const z = von.get(d.id); if (!z) continue; const ganz = d.notes === z.notesNeu; let neu = false, soll = 0, ist = 0; const teil = (da: boolean, ja: boolean) => { if (da) soll++; if (da && ja) ist++; };
          const jetzt = a.relations.filter((x) => betrifft(x, d.id)).map((x) => x.toId), personGleich = !!z.personen && jetzt.length === z.personenNeu.length && jetzt.every((x) => z.personenNeu.includes(x));
          const bereichGleich = z.category !== z.categoryNeu && d.category === z.categoryNeu, artGleich = "art" in z.felder && artLesen(d.notes) === artLesen(z.notesNeu);
          const absJetzt = a.relations.filter((x) => vonAbs(x, d.id)), absGleich = !!z.abs && absJetzt.length === 1 && absJetzt[0].toId === z.abs.neu, markeGleich = !!z.marke && notizFeld(d.notes, MAPPE_LABEL) === z.marke.neu; teil(!!z.abs, absGleich); teil(!!z.marke, markeGleich);
          teil(z.category !== z.categoryNeu, bereichGleich); teil("art" in z.felder, artGleich); teil(!!z.personen, personGleich);
          if (bereichGleich) { d.category = z.category; neu = true; if (!ganz) d.notes = notizMit(d.notes, "bereich", z.felder.bereich ?? null); }
          if (artGleich) { neu = true; if (!ganz) d.notes = z.felder.art ? notizMit(d.notes, "art", z.felder.art) : notizFeldSetzen(d.notes, "Dokumentart", null); }
          if (personGleich) { neu = true; a.relations = [...a.relations.filter((x) => !betrifft(x, d.id)), ...z.personen!]; if (!ganz) d.notes = notizMit(d.notes, "person", z.felder.person ?? null); }
          if (absGleich) { neu = true; a.relations = [...a.relations.filter((x) => !vonAbs(x, d.id)), ...z.abs!.alt]; if (!ganz) d.notes = notizMit(d.notes, "absender", z.felder.absender ?? null); }
          if (markeGleich) { neu = true; if (!ganz) d.notes = notizFeldSetzen(d.notes, MAPPE_LABEL, z.marke!.alt); }
          if (ganz && neu) d.notes = z.notes;
          const inMappe = (x: Rel, m: string) => x.fromType === "document" && x.fromId === d.id && x.toType === "case" && x.toId === m;
          if (z.mappeDazu) teil(true, a.relations.some((x) => inMappe(x, z.mappeDazu!)));
          if (z.mappeDazu && a.relations.some((x) => inMappe(x, z.mappeDazu!))) { a.relations = a.relations.filter((x) => !inMappe(x, z.mappeDazu!)); neu = true; }
          if (z.mappeWeg) teil(true, true); // danach liegt sie wieder darin
          for (const m of z.mappeWeg || []) if (!a.relations.some((x) => inMappe(x, m.toId))) { a.relations.push(m); neu = true; }
          if (neu) { eintrag(a, am, VORBILD_ZURUECK, d.id, "Verschieben zurückgenommen.", z.protokoll); d.updatedAt = am; n++; } if (z.echt && ist === soll) offen--; }
        return { n, aus: { n, offen }, was: "Verschieben zurückgenommen", satz: `${satzN(n)} wie vorher.` }; });
    },
  };
}
