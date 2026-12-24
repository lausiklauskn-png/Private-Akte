/** 0.4.58 (HS5/Klaus 23.12.2026: 500 fertige Dateien der Reihe nach nachsehen, „ungenau benannt zuerst“): was an einer sortierten Datei nichts sagt.
 *  Kern ohne Oberfläche; die Titelregel des Stapel-Pakets (`titelSchlecht`) gibt die App hinein. Nur Hinweise – hier wird nie etwas geändert. */
import { istTabellenkopf } from "./erkennen.ts";
import { absenderUngenau, namensFehlt } from "./namen.ts";
import type { Datei } from "./typen.ts";

const LEER = /^(?:unbekannt|unklar|keine?|ohne|n\/a|-+|—|\?+)$/i;
export { absenderUngenau };

/** Bruchstück im Titel: angefangene Klammer, Feldbeschriftung mit Wert, endet auf „und/der/für …“, drei gleiche Zeichen */
export function titelBruchstueck(titel: string): boolean {
  const t = titel.replace(/\.[a-z][a-z0-9]{1,4}$/i, "").trim(); if (!t) return true;
  if (/^\S*[_\d]\S*$/.test(t)) return true; // ein Wort mit Ziffern oder „_“ ist ein Dateiname („IMG_2031“)
  const klammern = (auf: string, zu: string) => t.split(auf).length !== t.split(zu).length;
  if (klammern("(", ")") || klammern("[", "]")) return true;
  const teile = t.split(/\s+[·–|]\s+/);
  // 0.4.59 (Klaus' Gruppe „SV-Tage KV“): ein Tabellenkopf ist kein Teil eines Namens
  return teile.some((x) => istTabellenkopf(x) || /^(?:vor|nach)?name\s*:|^(?:straße|anschrift|geburtsdatum|telefon|versicherungsnehmer|darlehensnehmer|kreditnehmer)\s*:/i.test(x) || /\s(?:und|oder|der|die|das|des|den|dem|für|von|vom|zur|zum|mit|im|in|an)$/i.test(x) || /^versicherungsnehmer$/i.test(x) || /^\d{4}-\d{2}-\d{2}[T _]\d{2}/.test(x));
}
/** Gründe, warum eine Datei „ungenau benannt“ ist – leer = in Ordnung. `titelSchlecht` = Regel des Stapel-Pakets (Dateiname, Zeitstempel, „Brief n von m“). */
export function ungenau(d: Datei, titel = d.name, titelSchlecht: (t: string) => boolean = () => false): string[] {
  const aus: string[] = [], person = d.felder.betrifft?.wert?.trim(), ohneEndung = titel.replace(/\.[a-z][a-z0-9]{1,4}$/i, "").trim();
  if (!d.felder.absender?.wert || LEER.test(d.felder.absender.wert.trim())) aus.push("ohne Absender"); else if (absenderUngenau(d.felder.absender.wert)) aus.push(`Absender „${d.felder.absender.wert.slice(0, 30)}“ sagt nichts`);
  if (!person || LEER.test(person)) aus.push("ohne Person");
  aus.push(...namensFehlt(d)); // je Art: Konto, Zeitraum, Abrechnungsmonat, Datum
  if (titelBruchstueck(titel) || titelSchlecht(ohneEndung)) aus.push("Name unklar");
  return aus;
}
