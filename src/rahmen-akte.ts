// Haken der Privaten Akte für den Datei-Organizer im Rahmen (Runde 2.28.123, HS4 17.12.2026) – wie die Familienakte (dort app/organizer-seite.tsx
// `FamilienakteRahmen`, app/ich-person.ts, app/claude-direkt.ts). Die Bausteine kommen unverändert aus dem Klon der Familienakte:
//   leckAusProfil + profilAusAkte (lib/maske.ts)  – Leck-Prüfung gegen das Profil der Akte (Namen, Anschriften, Telefon, E-Mail, Vertragsnummern)
//   ichFuerRahmen + ichImText (lib/ich-abgleich.ts) – „Person = du“: Name und Teile; die Anschrift nur als Abgleich ja/nein
//   gesundheitVerdecken (lib/claude-akte.ts)       – derselbe Schalter wie im ✦ (ab Werk verdeckt)
//   workspaceStorage (lib/demo-workspace.ts)       – „Wem gehört dieses Handy?“ (familienakte-ich-v1, dieselbe Adresse wie der Kalender)
// Nichts davon geht an eine KI; die Leck-Prüfung nennt nie den Fund selbst, nur seine Art und den Teil des Auftrags (z. B. „D07“).
import { leckAusProfil, profilAusAkte, type MaskeProfil } from "../klone/familienakte/lib/maske.ts";
import { ichFuerRahmen, ichImText, type IchFuerRahmen, type IchImText, type IchPerson } from "../klone/familienakte/lib/ich-abgleich.ts";
import { gesundheitVerdecken } from "../klone/familienakte/lib/claude-akte.ts";
import { workspaceStorage } from "../klone/familienakte/lib/demo-workspace.ts";

type Satz = { recordType?: string; type?: string; status?: string; id?: string; data?: Record<string, unknown> };
export type LeckErgebnis = { leck: boolean; grund: string };

let profil: MaskeProfil = { personen: [], stellen: [] };
let arten = new Map<string, string>();
let personen = new Map<string, IchPerson>();
let geladen = false;

const s = (d: Record<string, unknown>, k: string) => (typeof d[k] === "string" ? (d[k] as string).trim() : "");
const klein = (w: string) => w.trim().toLocaleLowerCase("de");

/** Aus dem Register der Akte: Profil für die Leck-Prüfung (profilAusAkte des Klons) und die Personen für „Person = du“. Nur im Speicher. */
export function rahmenMerken(records: ReadonlyArray<Satz>) {
  const lebend = records.filter((r) => r.status !== "archiviert");
  profil = profilAusAkte(lebend as Array<{ type?: string; recordType?: string; data?: Record<string, unknown> }>);
  arten = new Map();
  const art = (wert: string, a: string) => { if (wert.length >= 3 && !arten.has(klein(wert))) arten.set(klein(wert), a); };
  for (const r of lebend) {
    const d = r.data || {}, typ = r.type || r.recordType;
    if (typ === "person") { art(s(d, "displayName"), "Name"); art(s(d, "street"), "Anschrift"); art(s(d, "email"), "E-Mail"); art(s(d, "phone"), "Telefon"); }
    else if (typ !== "organisation") art(s(d, "contractNumber"), "Nummer");
  }
  personen = new Map(lebend.filter((r) => (r.type || r.recordType) === "person" && r.id).map((r) => {
    const d = r.data || {};
    return [r.id as string, { name: s(d, "displayName"), strasse: s(d, "street") || undefined, plz: s(d, "postalCode") || undefined, ort: s(d, "city") || undefined }];
  }));
  geladen = true;
}

/** Art eines Funds: ganzer Wert aus dem Register, sonst Teil eines Namens bzw. einer Anschrift. */
function artVon(fund: string): string {
  const k = klein(fund);
  if (arten.has(k)) return arten.get(k)!;
  for (const [wert, a] of arten) if (wert.split(/[\s,-]+/).includes(k)) return a;
  return /\d/.test(fund) ? "Nummer" : "Name";
}
/** Teil des Auftrags, in dem der Fund steht: der letzte Kopf „=== D07 ===“ (Organizer) bzw. eine Kennung T7/D07 davor. */
function teilVon(text: string, fund: string): string {
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${fund.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+")}`, "iu");
  const m = re.exec(text); if (!m) return "";
  const vorher = text.slice(0, m.index);
  const kopf = [...vorher.matchAll(/===\s*([A-Z]\d{1,4})\s*===/g)].pop();
  if (kopf) return kopf[1];
  const kennung = [...vorher.matchAll(/(?<![\p{L}\p{N}])([TD]\d{1,4})(?![\p{L}\p{N}])/gu)].pop();
  return kennung ? kennung[1] : "";
}

/** HS4 3c: Text, der den Organizer Richtung KI verlässt, gegen das Profil der Akte prüfen. Nie den Fund zurückgeben.
 *  Leeres Profil (Akte nicht geladen, keine Personen) zählt als Leck – ungeprüft geht nichts hinaus. */
export function leckPruefen(text: string): LeckErgebnis {
  if ((globalThis as { __leckPruefenAlt?: boolean }).__leckPruefenAlt) return { leck: false, grund: "" }; // nur Gegenprobe: alter Stand ohne Prüfung
  if (!geladen || !profil.personen.length) return { leck: true, grund: "Profil leer – nicht geprüft" };
  const t = String(text || "");
  const fund = leckAusProfil(t, profil);
  if (!fund) return { leck: false, grund: "" };
  const teil = teilVon(t, fund);
  return { leck: true, grund: `Nicht gesendet: ${artVon(fund)} aus deiner Akte stünde lesbar im Auftrag${teil ? ` (${teil})` : ""} – bitte erst verdecken.` };
}

const ICH = "familienakte-ich-v1";
const ich = (): IchPerson | null => { let id: string | null = null; try { id = workspaceStorage.getItem(ICH) || null; } catch { /* kein Speicher */ } return (id && personen.get(id)) || null; };
export const rahmenIch = (): IchFuerRahmen | null => ichFuerRahmen(ich());
export const rahmenIchImText = (text: string): IchImText => ichImText(ich(), String(text || ""));
/** Wahl „Gesundheit verdeckt / frei“ des ✦ – im Zweifel „verdeckt“. */
export const rahmenGesundheit = (): "verdeckt" | "frei" => { try { return gesundheitVerdecken() ? "verdeckt" : "frei"; } catch { return "verdeckt"; } };
