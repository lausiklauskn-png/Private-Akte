// Breite Ergänzung zur Maske – nur im Datei-Organizer (nicht gepinnt, gehört nicht zur Maske der Familienakte).
// Seit Familienakte 2.28.115 ist die Maske „eng“ (Klaus 01.12.2026): ein Name wird nur verdeckt, wenn die Akte ihn kennt oder er an
// einer Namensstelle steht (Anrede, Titel, Grußformel am Zeilenende, Empfängerzeile „An Vorname Nachname“, „Familie …“). Zwei
// großgeschriebene Wörter allein meldet sie nur noch als „möglich“. Die Akte hat ihr Profil (Personen der Akte) – der Organizer hat
// keins. Ohne diese Ergänzung gingen hier Namen lesbar an die KI, die bis 0.4.40 verdeckt waren („Mit freundlichen Grüßen Ole Brink,
// Hausverwaltung …“, „An: Mara Testfeld, Lindenweg 12“, „Vereinbarung zwischen Ole Brink und …“).
// Darum verdeckt der Organizer nach der Maske alles „Mögliche“ – so wie die Maske bis 0.4.40: das ganze Wortpaar wird ein Platzhalter
// ⟦NAME-n⟧ (kein Namensteil einzeln, kein Nachname allein – sonst würde „Beispielstadt“ verdeckt, nur weil „Lea Beispiel“ vorkommt).
// Was irgendwo mit Rechtsform steht („Stadtwerke Nordheim“ neben „Stadtwerke Nordheim GmbH“) und was bleiben soll, bleibt lesbar.
import { maskieren, type MaskeProfil } from "./maske/maske.ts";
import type { Pseudonymisierer } from "./maske/ki-auftrag.ts";
import { auftragMaskieren, type Korrektur, type Stueck } from "./pseudo/auftrag.ts";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RECHTSFORM = "(?:GmbH|AG|KG|OHG|UG|SE|mbH|e\\.\\s?V)";

/** Mögliche Namen über alle Texte – ohne Firmen/Stellen, die lesbar bleiben sollen, und ohne Wortpaare, die irgendwo mit
 *  Rechtsform stehen. */
export function moeglicheNamen(p: Pseudonymisierer, texte: string[], profil: MaskeProfil): string[] {
  const bleibt = [...(profil.stellen || []), ...(profil.nieVerdecken || [])].map((s) => s.trim().toLowerCase()).filter((s) => s.length >= 3);
  const alles = texte.join("\n");
  const aus = new Set<string>();
  for (const t of texte) {
    if (!t || !t.trim()) continue;
    for (const w of maskieren(p, t, profil).moeglich || []) {
      const v = w.trim(), k = v.toLowerCase();
      if (k.length < 3 || bleibt.some((b) => b.includes(k) || k.includes(b))) continue;
      if (new RegExp(`${esc(v)}[ \\t]+${RECHTSFORM}(?![\\p{L}])`, "u").test(alles)) continue;
      aus.add(v);
    }
  }
  return [...aus];
}

/** Jeden Wert als ganzes Wort durch einen Platzhalter ersetzen (gleicher Wert = gleicher Platzhalter, neue zählen weiter). */
export function breitVerdecken(text: string, werte: string[], map: Record<string, string>): { text: string; map: Record<string, string>; neu: number } {
  const ganz = { ...map };
  let nr = Math.max(0, ...Object.keys(ganz).map((k) => Number(/^⟦NAME-(\d+)⟧$/.exec(k)?.[1] || 0)), ...[...text.matchAll(/⟦NAME-(\d+)⟧/g)].map((m) => Number(m[1])));
  let neu = 0;
  for (const w of [...werte].sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${esc(w)}(?![\\p{L}\\p{N}])`, "gu");
    if (!re.test(text)) continue;
    let tok = Object.keys(ganz).find((k) => ganz[k] === w);
    if (!tok) { tok = `⟦NAME-${++nr}⟧`; ganz[tok] = w; }
    re.lastIndex = 0;
    text = text.replace(re, () => { neu++; return tok!; });
  }
  return { text, map: ganz, neu };
}

/** auftragMaskieren (PseudoDoc, gepinnt) mit der breiten Ergänzung. So rufen „Mit großer KI sortieren“ und der Pseudonymisierer
 *  die Maske auf. */
export function auftragMaskierenBreit(p: Pseudonymisierer, stuecke: Stueck[], korr: Korrektur, vorher: Record<string, string> = {}): { stuecke: Stueck[]; map: Record<string, string> } {
  const r = auftragMaskieren(p, stuecke, korr, vorher);
  const werte = moeglicheNamen(p, stuecke.map((s) => s.text || ""), { personen: korr.verdecken, stellen: [], nieVerdecken: korr.bleibt });
  if (!werte.length) return r;
  let map = r.map;
  const fertig = r.stuecke.map((s) => {
    if (!s.fassung) return s;
    const b = breitVerdecken(s.fassung, werte, map);
    map = b.map;
    return { ...s, fassung: b.text, funde: s.funde + b.neu };
  });
  return { stuecke: fertig, map };
}
