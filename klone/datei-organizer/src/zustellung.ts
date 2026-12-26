// Übergabe an mehrere Ziele (0.4.60, HS-WPP/Klaus 24.12.2026): eine Datei verlässt die Liste erst, wenn ALLE gewählten Ziele „abgelegt“ gemeldet haben.
// Lehnt eines ab, bleibt sie mit Grund; die nächste Übergabe geht nur noch an das fehlende Ziel. Der Stand steht an der Datei selbst
// (`Datei.zustellung`) und übersteht damit Neustart, Arbeitsordner und Backup. Gilt nur für das, was übergeben wurde (`stand`: Bytes, Name, Angaben) –
// änderst du danach etwas, bekommen es wieder alle. Rein, ohne Oberfläche.
import type { Datei } from "../lib/typen.ts";

export type Meldung = { pfad: string; ziel: string; stand: string; text?: string; /** das Ziel hat ihn als schon vorhanden erkannt, nicht neu abgelegt */ schonDa?: boolean };
/** 0.4.62: Meldet ein Ziel „lag schon da“? Kennzeichen `schonDa: true`, sonst der Satz der Akten („Lag schon in der Familienakte – dort aktualisiert.“), auch mit „<Ziel>: “ davor. */
export const lagSchonDa = (x: { schonDa?: unknown; text?: unknown }): boolean => x.schonDa === true || (typeof x.text === "string" && /^(?:[^:–]{1,40}: )?(?:lag|liegt|war) schon (?:in|im|dort|da)\b/i.test(x.text));
export const standVon = (d: Datei): string => JSON.stringify([d.sha256 || "", d.name, Object.entries(d.felder).map(([k, w]) => [k, (w as { wert?: string } | undefined)?.wert ?? ""]).filter(([, w]) => w).sort(), d.konto?.wert || "", d.zeitraum ? [d.zeitraum.von, d.zeitraum.bis] : "", (d.betraege || []).map((b) => [b.rolle, b.cent])]);
const gueltig = (d: Datei) => (d.zustellung && d.zustellung.stand === standVon(d) ? d.zustellung : null);
/** Welche der Ziele haben diese Datei noch nicht? */
export const fehltBei = (d: Datei, ids: string[]): string[] => { const da = gueltig(d)?.da || []; return ids.filter((i) => !da.includes(i)); };
/** Vor dem Hinausgeben: merken, an wen es noch geht; frühere Gründe sind damit erledigt. */
export function beginnen(liste: Datei[], pfade: Set<string>, ids: string[]): Datei[] {
  return liste.map((d) => (pfade.has(d.pfad) ? { ...d, zustellung: { stand: standVon(d), da: gueltig(d)?.da || [], offen: fehltBei(d, ids), ...(gueltig(d)?.schon ? { schon: gueltig(d)!.schon } : {}) } } : d));
}
/** Meldungen der Ziele eintragen. `weg` = haben jetzt alle; `schon` = haben jetzt alle, aber mindestens eines meldete „lag schon da“ (bleibt, bis du bestätigst); `ohne` = Meldungen zu Dateien ohne gemerkten Stand (nur ein Ziel, ältere Hülle). */
export function melden(liste: Datei[], post: Meldung[]): { liste: Datei[]; weg: string[]; schon: string[]; ohne: Meldung[] } {
  const je = new Map<string, Meldung[]>(); for (const m of post) if (m.stand && m.stand !== "angenommen") je.set(m.pfad, [...(je.get(m.pfad) || []), m]);
  const weg: string[] = [], bleibt: string[] = [], getroffen = new Set<string>();
  const neu = liste.flatMap((d) => {
    const l = je.get(d.pfad), z = l && d.zustellung; if (!l || !z) return [d];
    getroffen.add(d.pfad); const da = new Set(z.da), offen = new Set(z.offen), schon = new Set(z.schon), fehler = { ...z.fehler };
    for (const m of l) { if (m.stand === "abgelegt") { da.add(m.ziel); offen.delete(m.ziel); delete fehler[m.ziel]; if (m.schonDa) schon.add(m.ziel); } else if (!da.has(m.ziel)) fehler[m.ziel] = m.text || "nicht abgelegt"; }
    const s = schon.size ? { schon: [...schon] } : {};
    if (!offen.size && schon.size) { bleibt.push(d.pfad); return [{ ...d, schonDa: [...schon], zustellung: { stand: z.stand, da: [...da], offen: [], ...s } }]; }
    if (!offen.size) { weg.push(d.pfad); return []; }
    return [{ ...d, zustellung: { stand: z.stand, da: [...da], offen: [...offen], ...(Object.keys(fehler).length ? { fehler } : {}), ...s } }];
  });
  return { liste: neu, weg, schon: bleibt, ohne: post.filter((m) => !getroffen.has(m.pfad)) };
}
/** „Ist ein anderer“: das Ziel hat ihn doch nicht – er geht bei der nächsten Übergabe noch einmal dorthin (nur dorthin). */
export function dochNeu(d: Datei): Datei {
  const { schonDa, zustellung: z, ...rest } = d; if (!schonDa) return d;
  const da = (z?.da || []).filter((i) => !schonDa.includes(i)); return z && da.length ? { ...rest, zustellung: { stand: z.stand, da, offen: [] } } : rest;
}
export const inWort = (name: string) => (name === "Private Akte" ? "in der Privaten Akte" : /akte$/i.test(name) ? `in der ${name}` : `in ${name}`);
/** Satz an der Zeile: „in der Familienakte, nicht in der Privaten Akte: Tresor gesperrt“ – leer, wenn nichts abgelehnt wurde. */
export function zustellGrund(d: Datei, name: (id: string) => string): string {
  const z = d.zustellung, f = Object.entries(z?.fehler || {}); if (!z || !f.length) return "";
  return `${z.da.length ? `${z.da.map((i) => inWort(name(i))).join(" und ")}, ` : ""}nicht ${f.map(([i, t]) => `${inWort(name(i))}: ${t}`).join("; nicht ")}`;
}
