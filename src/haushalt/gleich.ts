/** Abgleich zweier Geräte, Rechenteil (0.9.75, Klaus 29.12.2026: „Mach mit dem Abgleich Handy und Tablet weiter“). Rein: ohne Netz, ohne Tresor, ohne App-Namen.
 *
 *  Beide Geräte führen dasselbe Buch als „Dinge“ (eine Buchung, ein Konto, ein Fach …) mit Feldern. Zu jedem Feld gehört, wann und auf welchem Gerät es zuletzt gesetzt wurde. Zusammengeführt
 *  wird Feld für Feld, das jüngere gewinnt – so bleibt das Fach vom Tablet und der Bon vom Handy an derselben Buchung. Die Reihenfolge ist egal, zweimal schadet nie: am Ende steht auf beiden
 *  Geräten dasselbe. Es gibt keine Päckchen, die verloren gehen könnten: jedes Gerät hat immer das ganze Buch. */
export type Feld = [wert: unknown, zeit: number, geraet: string];
export type Ding = Record<string, Feld>;
export type Heft = Record<string, Ding>;
/** Wie die Dinge auf diesem Gerät gerade aussehen. */
export type Flach = Record<string, Record<string, unknown>>;

/** Gleicher Inhalt ergibt immer denselben Text, egal in welcher Reihenfolge die Felder entstanden. */
export const fest = (w: unknown): string => w === undefined || w === null ? "null" : Array.isArray(w) ? `[${w.map(fest).join(",")}]` : typeof w === "object" ? `{${Object.keys(w as object).filter((k) => (w as Record<string, unknown>)[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${fest((w as Record<string, unknown>)[k])}`).join(",")}}` : JSON.stringify(w);
const leer = (w: unknown) => w === undefined || w === null;

/** Was hier seit dem letzten Mal geändert wurde, bekommt einen Zeitstempel. Wer eine Änderung schon gesehen hat und danach etwas anderes einträgt, ist immer der Jüngere – auch wenn seine Uhr nachgeht.
 *  `ganz(ding)`: fehlende Felder gelten als gelöscht. Dinge, die ganz fehlen, sagen nichts aus (ein geleerter Speicher löscht nie das andere Gerät). */
export function merken(heft: Heft, flach: Flach, geraet: string, zeit: (ding: string) => number): number {
  let n = 0;
  for (const [id, neu] of Object.entries(flach)) { const alt = (heft[id] = heft[id] || {});
    for (const f of new Set([...Object.keys(alt), ...Object.keys(neu)])) { const a = alt[f], w = leer(neu[f]) ? null : neu[f]; if (fest(a ? a[0] : null) === fest(w)) continue; alt[f] = [structuredClone(w), Math.max(zeit(id), a ? a[1] + 1 : 0), geraet]; n++; } }
  return n;
}
const juenger = (a: Feld, b: Feld) => a[1] !== b[1] ? a[1] > b[1] : a[2] !== b[2] ? a[2] > b[2] : fest(a[0]) > fest(b[0]);
/** Das Heft des anderen Geräts dazunehmen. */
export function mischen(heft: Heft, fern: Heft): number {
  let n = 0;
  for (const [id, d] of Object.entries(fern)) { if (!d || typeof d !== "object") continue; const hier = (heft[id] = heft[id] || {}); for (const [f, x] of Object.entries(d)) if (Array.isArray(x) && Number.isFinite(x[1]) && typeof x[2] === "string" && (!hier[f] || juenger(x, hier[f]))) { hier[f] = [x[0] ?? null, x[1], x[2]]; n++; } }
  return n;
}
export const wert = (d: Ding | undefined, f: string): unknown => d?.[f]?.[0] ?? undefined;
export const offenAus = (d: Ding): Record<string, unknown> => Object.fromEntries(Object.entries(d).filter(([, x]) => !leer(x[0])).map(([f, x]) => [f, x[0]]));

// ---------- Buchungen, die beide Geräte für sich angelegt haben ----------
type Zahlung = { id: string; d: Ding; v: Record<string, unknown> };
const tageZw = (a: unknown, b: unknown) => Math.abs(Math.round((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${b}T12:00:00Z`)) / 86400000));
const laden = (t: unknown) => String(t ?? "").toLocaleLowerCase("de").replace(/[^\p{L}\d]+/gu, " ").trim();
/** Dieselbe Zahlung von beiden Geräten: die Bank meldet sie auf Handy und Tablet, derselbe Auszug wird zweimal eingelesen, der Bon liegt hier und die Mitteilung dort. Eindeutiges wird eine Buchung, Fragliches
 *  eine Frage (`vielleicht`). Zwei gleiche Zahlungen, die EIN Gerät gezählt hat, bleiben zwei: verglichen wird der wievielte Fall. Was der Nutzer getrennt hat (`zwei`), bleibt getrennt.
 *  Beide Geräte rechnen dasselbe aus denselben Dingen, darum ist es egal, welches zuerst kommt. */
export function zwillinge(heft: Heft, geraet: string, jetzt: number): number {
  const alle: Zahlung[] = Object.entries(heft).filter(([id, d]) => id.startsWith("z:") && !wert(d, "_weg")).map(([id, d]) => ({ id, d, v: offenAus(d) })).sort((a, b) => (a.id < b.id ? -1 : 1)), weg = new Set<string>(); let n = 0;
  const setzen = (d: Ding, f: string, w: unknown) => { if (fest(wert(d, f)) === fest(w)) return; d[f] = [w ?? null, Math.max(jetzt, (d[f]?.[1] || 0) + 1), geraet]; n++; };
  /** b geht in a auf: a behält, was es hat, und bekommt, was ihm fehlt. */
  const eine = (a: Zahlung, b: Zahlung) => {
    const bonNeu = !a.v._bon && b.v._bon; for (const [f, w] of Object.entries(b.v)) if (!f.startsWith("_") && f !== "vielleicht" && f !== "zwei" && leer(a.v[f])) { setzen(a.d, f, w); a.v[f] = w; }
    if (bonNeu) { setzen(a.d, "_bon", true); a.v._bon = true; if (laden(a.v.title) === laden(a.v.gegen) && b.v.title) { setzen(a.d, "title", b.v.title); a.v.title = b.v.title; } }
    if (a.v.vielleicht === b.id) setzen(a.d, "vielleicht", null); setzen(b.d, "_weg", 1); setzen(b.d, "_in", a.id); weg.add(b.id);
  };
  const gruppen = (schl: (z: Zahlung) => string | null) => { const m = new Map<string, Map<string, Zahlung[]>>(); for (const z of alle) { if (weg.has(z.id) || z.v.zwei) continue; const k = schl(z); if (!k) continue; const g = m.get(k) || new Map<string, Zahlung[]>(), von = String(z.v._geraet || ""); g.set(von, [...(g.get(von) || []), z]); m.set(k, g); } return [...m.values()].filter((g) => g.size > 1); };
  const betrag = (z: Zahlung) => `${z.v.richtung}|${z.v.amountCents}`;
  for (const schl of [
    (z: Zahlung) => z.v.schluessel && z.v._quelle === "Kontoauszug" ? `a|${z.v.konto}|${z.v.schluessel}|${laden(z.v.bankGegen ?? z.v.gegen)}` : null,
    (z: Zahlung) => z.v.gemeldet !== undefined ? `m|${z.v.konto}|${betrag(z)}|${z.v.am}|${laden(z.v.gemeldet)}` : null,
  ]) for (const g of gruppen(schl)) { const listen = [...g.values()].map((l) => l.sort((a, b) => (Number(a.v.gemeldetUm) || 0) - (Number(b.v.gemeldetUm) || 0) || (a.id < b.id ? -1 : 1))); for (let i = 0; i < Math.max(...listen.map((l) => l.length)); i++) { const p = listen.map((l) => l[i]).filter(Boolean).sort((a, b) => (a.id < b.id ? -1 : 1)); for (const b of p.slice(1)) eine(p[0], b); } }
  const da = alle.filter((z) => !weg.has(z.id)), fremd = (a: Zahlung, b: Zahlung) => a.v._geraet !== b.v._geraet, ort = (z: Zahlung) => (z.v.portemonnaie ? "bar" : String(z.v.konto || "")), nach = new Map<string, Zahlung[]>();
  for (const z of da) { const k = `${ort(z)}|${betrag(z)}`; nach.set(k, [...(nach.get(k) || []), z]); }
  for (const l of nach.values()) { if (l.length < 2) continue;
    // Mitteilung hier, Bon dort: gleicher Betrag, höchstens ein Tag, auf beiden Seiten nur eine Möglichkeit
    const m = l.filter((z) => z.v.gemeldet !== undefined && !z.v._bon && !z.v.zwei), b = l.filter((z) => z.v._bon && z.v.gemeldet === undefined && !z.v.portemonnaie && z.v._quelle !== "Kontoauszug" && !z.v.zwei), passt = (x: Zahlung, y: Zahlung) => fremd(x, y) && tageZw(x.v.am, y.v.am) <= 1;
    for (const x of m) { const y = b.filter((q) => !weg.has(q.id) && passt(x, q)); if (y.length === 1 && m.filter((q) => !weg.has(q.id) && passt(q, y[0])).length === 1) eine(x, y[0]); }
    // Sieht nach derselben aus, sicher ist es nicht: die App fragt
    for (const [i, x] of l.entries()) for (const y of l.slice(i + 1)) { if (weg.has(x.id) || weg.has(y.id) || !fremd(x, y) || x.v.zwei || y.v.zwei || x.v.vielleicht || y.v.vielleicht || x.v.zurKasse || x.v.vomKonto || y.v.zurKasse || y.v.vomKonto) continue; const bank = [x, y].filter((q) => q.v._quelle === "Kontoauszug" || q.v.stand === "bestaetigt").length;
      const frage = bank === 2 ? false : bank === 1 ? tageZw(x.v.am, y.v.am) <= 10 : (x.v._bon && y.v._bon && x.v.am === y.v.am) || (tageZw(x.v.am, y.v.am) <= 1 && (x.v._bon || y.v._bon || x.v.gemeldet !== undefined || y.v.gemeldet !== undefined)) || (x.v.am === y.v.am && laden(x.v.title) === laden(y.v.title));
      if (frage) { setzen(y.d, "vielleicht", x.id); y.v.vielleicht = x.id; } } }
  return n;
}
