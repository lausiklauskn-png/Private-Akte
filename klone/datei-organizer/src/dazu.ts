// 0.4.50 (HS5/Klaus 21.12.2026, Datenverlust): neu Gelesenes zur Liste legen, ohne je einen vorhandenen Eintrag zu ersetzen. Rein, ohne Oberfläche.
import type { Datei } from "../lib/typen.ts";

const klein = (s: string) => s.toLocaleLowerCase("de");
export const hauptPfad = (pfad: string) => pfad.split(" › ")[0];
/** Nächster freier Name „Name (2).ext“, „Name (3).ext“ …; `belegt` enthält Pfade klein geschrieben. */
export function freierPfad(pfad: string, belegt: Set<string>): string {
  if (!belegt.has(klein(pfad))) return pfad;
  const punkt = pfad.lastIndexOf("."), schnitt = punkt > pfad.lastIndexOf("/") + 1 ? punkt : pfad.length;
  for (let i = 2; ; i++) { const n = `${pfad.slice(0, schnitt)} (${i})${pfad.slice(schnitt)}`; if (!belegt.has(klein(n))) return n; }
}
/** Ist `pfad` der Eintrag `basis` oder eine Fassung davon („basis (n)“)? */
function istFassung(pfad: string, basis: string): boolean {
  if (klein(pfad) === klein(basis)) return true;
  const punkt = basis.lastIndexOf("."), schnitt = punkt > basis.lastIndexOf("/") + 1 ? punkt : basis.length;
  const a = klein(basis.slice(0, schnitt)), e = klein(basis.slice(schnitt)), p = klein(pfad);
  return p.startsWith(`${a} (`) && p.endsWith(`)${e}`) && /^\d+$/.test(p.slice(a.length + 2, p.length - e.length - 1));
}
const hatText = (d: Datei) => !!(d.volltext || d.kopfText || "").trim();
/** Enthält der Eintrag etwas, das verloren ginge? Nur ein leerer, nie gelesener Eintrag darf durch einen gelesenen ersetzt werden. */
const leer = (d: Datei) => !d.sha256 && !hatText(d) && !d.haken && !Object.values(d.bestaetigt || {}).some(Boolean);

export type Dazu = {
  /** Neue Einträge (Pfade frei). */ neu: Datei[];
  /** Vorhandene Einträge, die nur Text bekommen haben (vorher ohne). */ ergaenzt: Map<string, Datei>;
  /** Hauptpfad der Lieferung → Pfad, unter dem sie jetzt steht (umbenannt oder der vorhandene Eintrag mit gleichem Inhalt). */ ziel: Map<string, string>;
  /** Leere Einträge, die ein gelesener ablöst. */ weg: Set<string>;
};
/** `umbenannt`: schon vor dem Lesen vergebener neuer Pfad → gewünschter Pfad (einzeln gewählte Dateien, wegen der Gerätekopie). */
export function dazuLegen(alt: Datei[], frisch: Datei[], umbenannt: Map<string, string> = new Map()): Dazu {
  const belegt = new Set(alt.map((d) => klein(hauptPfad(d.pfad)))), nach = new Map(alt.map((d) => [d.pfad, d]));
  const aus: Dazu = { neu: [], ergaenzt: new Map(), ziel: new Map(), weg: new Set() };
  const gruppen = new Map<string, Datei[]>();
  for (const d of frisch) { const h = hauptPfad(d.pfad); gruppen.set(h, [...(gruppen.get(h) || []), d]); }
  for (const [h, teile] of gruppen) {
    const wunsch = umbenannt.get(h) || h, erst = teile.find((d) => d.pfad === h) || teile[0];
    const gleich = erst.sha256 ? alt.find((d) => d.sha256 === erst.sha256 && !d.pfad.includes(" › ") && istFassung(d.pfad, wunsch)) : undefined;
    if (gleich) { // derselbe Inhalt steht schon da: der vorhandene Eintrag bleibt; hatte er keinen Text, bekommt er den gelesenen
      aus.ziel.set(h, gleich.pfad);
      for (const t of teile) {
        const p = gleich.pfad + t.pfad.slice(h.length), a = nach.get(p);
        if (!a) { aus.neu.push({ ...t, pfad: p }); continue; }
        if (!hatText(a) && hatText(t)) aus.ergaenzt.set(p, { ...a, volltext: t.volltext, kopfText: t.kopfText, textQuelle: t.textQuelle, textGrund: undefined });
      }
      continue;
    }
    const da = nach.get(h);
    if (da && leer(da) && !umbenannt.has(h)) { aus.weg.add(h); aus.neu.push(...teile); aus.ziel.set(h, h); continue; }
    if (da && (leer(erst) || (!erst.sha256 && da.groesse === erst.groesse && da.geaendert === erst.geaendert))) { aus.ziel.set(h, h); continue; } // jetzt nicht lesbar: der gelesene Eintrag bleibt, nichts Neues
    const p = freierPfad(h, belegt); belegt.add(klein(p)); aus.ziel.set(h, p);
    aus.neu.push(...(p === h ? teile : teile.map((t) => ({ ...t, pfad: p + t.pfad.slice(h.length) }))));
  }
  return aus;
}
