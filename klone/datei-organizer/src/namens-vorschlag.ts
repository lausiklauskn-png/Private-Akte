import { empfaengerImText } from "../lib/ich.ts";
// Namensvorschlag für einen Brief (2.28.121, HS2 B7/B8): „<Vorgang> · <Absender kurz> · <Datum>“, z. B. „HU 2024 · DEKRA · 02.04.2024“.
// Ohne Vorgang steht die Art vorn. Wird zum Titel bei der Übergabe (wie „Name ändern“).
import type { Datei } from "../lib/typen.ts";
import { rahmen } from "./rahmen.ts";

const RECHTSFORM = /\b(gmbh|mbh|ag|kg|ohg|gbr|ug|e\.?\s?v\.?|se|co\.?|& co\.?|kgaa|haftungsbeschränkt)\b\.?/gi;
/** Absender kurz: ohne Rechtsform, höchstens zwei Wörter und 24 Zeichen. */
export function absenderKurz(a?: string): string {
  if (!a || a === "unbekannt") return "";
  // 2.28.124 (HS5): eine Kennung („99010190X999“) oder eine Überschrift („Meldung zur Sozialversicherung“) ist kein Absender – nie zu „Meldung zur“ kappen
  if (ISTKENNUNG(a) || /^(meldung|bescheinigung|abrechnung|mitteilung|bescheid|nachweis)\s+(zur|zum|der|über|für|des)\b/i.test(a.trim())) return "";
  // 2.28.124 (HS5/FA: „B&R …“ wurde „B R“): „&“ bleibt im Namen; ein freistehendes „&“ zählt nicht als Wort („Müller & Söhne“ = zwei Wörter)
  // 0.4.57 (Klaus' Titel „Beschäftigung · Arbeitgeber (Betriebsnr. · 01.01.2007“): ohne Namen steht die Betriebsnummer ganz da, sonst fällt eine angefangene Klammer weg
  const bn = /^arbeitgeber\b[^\d]{0,20}betriebs[ -]{0,2}(?:nr\.?|nummer)[^\d]{0,4}(\d{8})/i.exec(a.trim()); if (bn) return `Arbeitgeber ${bn[1]}`;
  a = a.replace(/\s*\([^)]*(?:\)|$)/g, " ").trim() || a;
  const toks = a.replace(RECHTSFORM, " ").replace(/,+/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const aus: string[] = []; let woerter = 0;
  for (const t of toks) { if (t === "&") { if (woerter && woerter < 2) aus.push(t); continue; } if (woerter >= 2) break; aus.push(t); woerter++; }
  while (aus[aus.length - 1] === "&") aus.pop();
  const w = aus.join(" ");
  return w.length > 24 ? `${w.slice(0, 23)}…` : w;
}
/** 2.28.124 (HS5/FA): ein Zeitraum („ab 01.02.1997“, „vom … bis …“, „seit …“, „mit Beginn am …“) gehört nicht in den Titel – das Datum steht hinten. */
const DATUM_TXT = String.raw`\d{1,2}\.\s?\d{1,2}\.\s?(?:\d{4}|\d{2})`;
const ZEITRAUM = new RegExp(String.raw`\s*(?:mit\s+beginn\s+(?:am|zum)|beginnend\s+(?:am|zum)|gültig\s+ab|ab|seit|vom|von|bis|zum)\s+${DATUM_TXT}(?:\s*(?:bis(?:\s+zum)?|–|-)\s*${DATUM_TXT})?`, "gi");
export const ohneZeitraum = (t: string) => t.replace(ZEITRAUM, " ").replace(/\s+([,.;:])/g, "$1").replace(/\s+/g, " ").replace(/[\s,;:–-]+$/, "").trim();
const datumKurz = (iso?: string) => iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "";
// 0.4.45 (Klaus 17.12.: „Arbeitsverhältnis · Kunstwerk Werbetechnik GmbH · Pers.-Nr. · Kunstwerk Werbetechnik · 15.01.2025“): Absender nur einmal,
// Feldnamen ohne Wert („Pers.-Nr.“) raus; Lohnsteuerbescheinigung/-karte heißt „Lohnsteuerbescheinigung 2024 · Arbeitgeber · Datum“.
// 2.28.124 (HS5, Klaus' Bibliothek): auch Feldbeschriftungen wie „Name Vorname“, „Anschrift“, „Geburtsdatum“ sind nie ein Titelteil
const NUR_FELDNAME = /^(pers\.?\s*-?\s*nr\.?|personal-?nr\.?|personalnummer|kd\.?\s*-?\s*nr\.?|kunden-?nr\.?|kundennummer|nr\.?|az\.?|aktenzeichen|vertrags-?nr\.?|steuer-?nr\.?|id-?nr\.?|(?:name|nachname|vorname|familienname)(?:[\s,/]+(?:name|nachname|vorname|familienname))*|anschrift|adresse|straße|strasse|wohnort|plz\s*(?:\/\s*)?ort|geburtsdatum|geb\.?\s*datum|versicherungs-?nr\.?|versicherungsnummer|sv-?nummer|rv-?nummer)\s*:?$/i;
/** Kennung/Nummer statt Wort („99010190X999“): mindestens 4 Ziffern, kein Leerzeichen */
// 2.28.125 (Klaus' Foto: „Steuerrückstände · 47 172 00107 · Finanzamt …“): auch Ziffergruppen mit Leerzeichen/Schrägstrich („47 172 00107“, „47/172/00107“) sind eine Kennung
const ISTKENNUNG = (t: string) => (!/\s/.test(t.trim()) && (t.match(/\d/g) || []).length >= 4) || /^[\d\s/.\-]+$/.test(t.trim()) && (t.match(/\d/g) || []).length >= 6;
/** Ein Ereignis mit Datum („Anmeldung 29.01.1996“) gehört nicht nach vorn – das Datum steht hinten. */
const MIT_DATUM = /\d{1,2}\.\s?\d{1,2}\.\s?\d{2,4}/;
/** Empfänger/Person (eigener Name) aus dem Text: „Herrn/Frau ⏎ Vorname Nachname“ bzw. die Person der Datei – nie Titelteil. */
function personen(d: Datei): string[] {
  const t = (d.volltext || d.kopfText || "").split("\n").map((z) => z.trim()).filter(Boolean).slice(0, 15);
  const aus = [d.felder.betrifft?.wert || "", ...ichNamen()];
  t.forEach((z, i) => { const m = /^(?:herrn?|frau)\b\s*(.*)$/i.exec(z); if (m) aus.push(m[1] || t[i + 1] || ""); });
  return aus.map(formKurzNamen).filter((x) => x.length >= 4);
}
const formKurzNamen = (x: string) => x.toLowerCase().replace(/[^a-zäöüß]/g, "");
/** 2.28.124 (HS5, FA #412): Name und Namensteile des Handy-Besitzers aus der Akte (DO_RAHMEN.ich), wenn es sie gibt – nie in Titel oder Absender. */
function ichNamen(): string[] { try { const i = rahmen()?.ich?.(); return i?.name ? [i.name, ...(i.teile || [])] : []; } catch { return []; } }
const istIch = (a?: string) => { const k = formKurzNamen(a || ""); return k.length >= 4 && ichNamen().map(formKurzNamen).filter((x) => x.length >= 4).some((p) => p === k || (k.includes(p) && p.length >= 5)); };
const formKurz = (x: string) => x.toLowerCase().replace(RECHTSFORM, " ").replace(/[^a-zäöüß0-9]/g, "");
function vornSauber(vorn: string, absender?: string, d?: Datei): string {
  const abs = formKurz(absender || ""), leute = d ? personen(d) : [];
  // eigener Name auch mit Lesefehler-Leerzeichen („Nit zsche“): Vergleich ohne Leerzeichen, Teil des Namens genügt (Nachname)
  // nur kurze Teile (höchstens drei Wörter) – „Kündigung bei Beispiel Verlag“ bleibt, auch wenn ein Namensteil darin vorkommt
  const istPerson = (t: string) => { const k = formKurzNamen(t); return k.length >= 4 && t.trim().split(/\s+/).length <= 3 && leute.some((p) => p.includes(k) || k.includes(p)); };
  return vorn.split(/\s*·\s*/).map((t) => t.trim()).filter((t) => t && !NUR_FELDNAME.test(t) && !ISTKENNUNG(t) && !MIT_DATUM.test(t) && !istPerson(t)
    && !(abs && formKurz(t) && (abs.includes(formKurz(t)) || formKurz(t).includes(abs)))).join(" · ");
}
function lohnsteuerTitel(d: Datei): string {
  const t = d.volltext || d.kopfText || "";
  const m = /lohnsteuer\s*-?\s*(bescheinigung|karte)\b[^\n]{0,40}?\b((?:19|20)\d{2})\b/i.exec(t.split("\n").slice(0, 8).join("\n"));
  return m ? `Lohnsteuer${m[1].toLowerCase()} ${m[2]}` : "";
}
/** 2.28.124 (HS5/FA, Klaus' Titel „… · 17.12.2026“ = Übergabetag): ohne Datum im Text setzen die Siebe das Änderungsdatum der Datei (unsicher) –
 *  bei getrennten Briefen ist das der Moment des Trennens. Das gehört in keinen Namen: nur ein Datum aus dem Brief zählt. */
export const briefDatum = (d: Datei): string | undefined => { const w = d.felder.datum; return w && !(w.quelle === "regel" && !w.sicher && /kein Datum im Text|Änderungsdatum/.test(w.grund)) ? w.wert : undefined; };
/** 2.28.124 (Klaus): bei Gehaltsabrechnungen steht im Namen der Abrechnungsmonat ausgeschrieben („November 2002“), kein erfundener Tag. */
const datumText = (d: Datei, iso?: string) => { const g = d.felder.datum?.grund || ""; return iso && iso === d.felder.datum?.wert && g.startsWith("Abrechnungsmonat ") ? g.slice(17) : datumKurz(iso); };
const gehaltTitel = (d: Datei) => (d.gehalt || /^Abrechnungsmonat /.test(d.felder.datum?.grund || "") ? "Gehaltsabrechnung" : "");
export function namensVorschlag(d: Datei, vorgang?: string): string {
  const roh = lohnsteuerTitel(d) || gehaltTitel(d) || vornSauber(ohneZeitraum((vorgang || "").replace(/[/\\:*?"<>|]/g, " ").replace(/\s+/g, " ").trim()), d.felder.absender?.wert, d) || d.felder.schriftstueck?.wert || "";
  const vorn = (/^(unbekannt|unklar)$/i.test(roh.trim()) ? "" : roh).slice(0, 60), abs = absenderTeil(d, d.felder.absender?.wert);
  const abs2 = abs && abs !== "unbekannt" ? abs : "";
  // 0.4.48 (HS5 20.12., Klaus' Bild: ein Titel bestand nur aus dem Datum): ohne Art und Absender steht „Unterlage“ davor – nie nur ein Datum
  const kopf = vorn || abs2 || ((globalThis as { __titelNurDatumAlt?: boolean }).__titelNurDatumAlt ? "" : "Unterlage");
  return [kopf === abs2 ? "" : kopf, abs2, datumText(d, briefDatum(d))].filter(Boolean).join(" · ");
}
/** 2.28.125 (HS5 08:30): dein Name steht im Titel nur bei ausgehenden Briefen (`richtung: "aus"`) – dann „<dein Name> an <Empfänger>“. */
function absenderTeil(d: Datei, absender?: string): string {
  if (d.richtung === "aus") { const an = empfaengerImText(d.volltext || d.kopfText || "")[0]; return [absenderKurz(absender), an ? `an ${an.replace(/\s+/g, " ").trim().slice(0, 40)}` : ""].filter(Boolean).join(" "); }
  return istIch(absender) ? "" : absenderKurz(absender);
}

/** 0.4.44 Punkt 9 (HS4/Klaus 16.12.): in den Listen steht statt „Stapel – Brief 3 von 12.pdf“ der Name „Art · Absender · Datum“, sobald die Siebe
 *  ihn kennen; der Dateiname bleibt im Hinweis der Zeile. Selbst umbenannte Dateien und alles ohne „Brief k von n“ behalten ihren Namen. */
export const AUTO_BRIEF = /Brief \d+ von \d+/;
/** 2.28.124 (HS5/Klaus 17.12.: „Brief 14 von 15.pdf“, obwohl die KI Art, Absender und Datum genannt hatte): KI-Vorschläge zählen wie stufe ≥ 3 –
 *  übernommene (Quelle „ki“/„du“) und, an der Plan-Zeile der KI-Karte, angezeigte (`vorschlag`). Vor dem 3. Sieb gilt nur, was sicher ist (kein Raten). */
export function listenName(d: Datei, vorschlag?: { art?: string; absender?: string; datum?: string }): string {
  if (!AUTO_BRIEF.test(d.name)) return d.name;
  const f = d.felder, vonKi = (w?: { quelle: string }) => !!w && (w.quelle === "ki" || w.quelle === "du");
  const frueh = d.stufe < 3;
  if (frueh && !vorschlag && !vonKi(f.schriftstueck) && !vonKi(f.absender)) return d.name;
  const nimm = (w?: { wert: string; sicher: boolean; quelle: string }) => (w && (!frueh || vonKi(w) || w.sicher) ? w.wert : "");
  const artRoh = lohnsteuerTitel(d) || gehaltTitel(d) || vorschlag?.art || nimm(f.schriftstueck);
  const art = artRoh && artRoh !== "unbekannt" ? artRoh : "";
  const teile = [art.replace(/\s+/g, " ").trim().slice(0, 40), absenderTeil(d, vorschlag?.absender || nimm(f.absender)), (vorschlag?.datum ? datumKurz(vorschlag.datum) : datumText(d, briefDatum(d) ? nimm(f.datum) : ""))].filter(Boolean);
  return teile.length >= 2 ? teile.join(" · ") : d.name;
}

/** 2.28.124: Hinweis an der Listenzeile – der Name und, wenn anders, der Dateiname (alter Name „… – Brief k von n.pdf“ bleibt so auffindbar). */
export function nameHinweis(d: Datei): string {
  const datei = d.pfad.split(" › ").pop()!.split("/").pop() || d.name;
  return datei !== d.name ? `${d.name} · Datei: ${datei}` : d.name;
}
