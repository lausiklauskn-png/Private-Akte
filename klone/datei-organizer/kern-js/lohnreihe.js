// Erzeugt aus Datei-Organizer lib/lohnreihe.ts (scripts/kern-js.mjs). Nicht von Hand ändern.
import { centAus } from "./betraege.js";
import { istGehaltsabrechnung } from "./gehalt.js";
const LOHN_REIHE_GRUND = "Auszahlung steigt Monat f\xFCr Monat wie eine Jahressumme \u2013 bitte pr\xFCfen (Jahresspalte statt Monatswert?)";
const ART = /gehalt|lohn|bez(?:ü|ue)ge|entgelt|abrechnung/i;
const monateZwischen = (a, b) => (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 + Number(b.slice(5, 7)) - Number(a.slice(5, 7));
function lohnReiheKumuliert(dateien) {
  const aus = /* @__PURE__ */ new Set();
  if (globalThis.__lohnReiheAlt) return aus;
  const gruppen = /* @__PURE__ */ new Map();
  for (const d of dateien) {
    const f = d.felder, abs = f.absender?.wert, datum = f.datum?.wert, b = f.betrag;
    if (!abs || abs === "unbekannt" || !datum || !/^\d{4}-\d{2}/.test(datum) || !b?.wert) continue;
    if (!ART.test(f.schriftstueck?.wert || "") || !istGehaltsabrechnung(d.volltext || d.kopfText || "")) continue;
    const cent = centAus(b.wert);
    if (cent === null || cent <= 0) continue;
    const k = abs.toLocaleLowerCase("de").replace(/[^\p{L}\d]+/gu, " ").trim();
    gruppen.set(k, [...gruppen.get(k) || [], { pfad: d.pfad, datum, cent }]);
  }
  for (const g of gruppen.values()) {
    if (g.length < 3) continue;
    g.sort((a, b) => a.datum.localeCompare(b.datum));
    let start = 0;
    for (let i = 1; i <= g.length; i++) {
      const monate = i < g.length ? monateZwischen(g[i - 1].datum, g[i].datum) : 0;
      const weiter = monate > 0 && (g[i].cent - g[i - 1].cent) / monate >= 0.2 * g[start].cent;
      if (weiter) continue;
      const lauf = g.slice(start, i);
      if (lauf.length >= 3 && lauf[lauf.length - 1].cent >= 1.5 * lauf[0].cent) lauf.forEach((x) => aus.add(x.pfad));
      start = i;
    }
  }
  return aus;
}
function lohnReihePruefen(dateien) {
  const treffer = lohnReiheKumuliert(dateien);
  if (!treffer.size) return { dateien, geaendert: false };
  let geaendert = false;
  const neu = dateien.map((d) => {
    const b = d.felder.betrag;
    if (!treffer.has(d.pfad) || !b || b.quelle === "du" || b.quelle === "ki" || !b.sicher && b.grund === LOHN_REIHE_GRUND) return d;
    geaendert = true;
    return { ...d, felder: { ...d.felder, betrag: { ...b, sicher: false, grund: LOHN_REIHE_GRUND } } };
  });
  return { dateien: neu, geaendert };
}
export {
  LOHN_REIHE_GRUND,
  lohnReiheKumuliert,
  lohnReihePruefen
};
