// Maske für „Mit KI übersetzen“ in Workflow PDF im Rahmen (0.9.64, Klaus 22.12.2026: „natürlich mit Maske“; Schnittstelle `WFP.kiMaske` des Kerns ab 1.2.14). Der Kern gibt die Absätze
// einer Seite einzeln und erwartet sie einzeln zurück. Verdeckt wird mit dem Tor der Akte (src/ki.ts) in zwei Durchgängen: erst Seite und Dokument im Zusammenhang („Kundennummer:“ und
// darunter die Nummer), dann jeder Absatz für sich mit dem, was dabei gefunden wurde. So bleibt ein Name auch allein in einem Absatz, auf einer anderen Seite und im schon übersetzten
// Text der Gegenprobe verdeckt. Im Zweifel ist gesperrt, dann geht nichts hinaus. Gelerntes liegt nur im Speicher.
import type { Tor } from "./kikern/lauf.ts";

export type FeldInfo = { label?: string; typ?: string; teil?: "label" | "wert" };
export type MaskeInfo = { zweck?: "seite" | "gegenprobe" | "eintraege"; dok?: string | null; von?: string; nach?: string; felder?: FeldInfo[]; /** Text des ganzen Dokuments, von der Brücke */ dokText?: string };
export type MaskeErgebnis = { texte: string[]; sperre: string; zurueck: (antworten: string[]) => Promise<string[]> };
type Umgebung = { /** Tor der Akte; `text` = das Dokument, dessen Namen gelten */ tor: (text: string) => Promise<Tor | null> };
type Gelernt = { text: string; /** Tor zu diesem Text, höchstens TOR_MS alt: je Seite neu zu lernen, hielte ein langes Dokument auf */ tor?: { fuer: string; seit: number; tor: Tor }; map: Record<string, string>; geprueft: boolean };

const SATZ = {
  maske: "Die Maske ließ sich nicht laden. Es geht nichts hinaus.",
  leck: "Eine Angabe ließ sich nicht sicher verdecken. Es geht nichts hinaus.",
  felder: "Die Einträge ließen sich nicht zuordnen. Es geht nichts hinaus.",
  fremd: "Der Text ist nicht deutsch, darin verdeckt die Maske Namen und Nummern nicht sicher.",
  antwort: "Die Antwort enthält unbekannte Platzhalter.",
};
const MARKE = /⟦[^⟦⟧\n]*⟧/g, TEXT_MAX = 200_000, DOKS_MAX = 20, TOR_MS = 120_000, NAME = /^⟦(?:NAME|PERSON)-/;
const eng = (t: string) => t.replace(/\s+/g, " ").trim();
const reText = (t: string) => t.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
/** Beschriftungen, deren Wert etwas über eine Person sagt: der ganze Wert wird verdeckt, auch wenn man es ihm allein nicht ansieht („Mara“, „3“). */
const PERSOENLICH = /name|geb(?:oren|urt)|\bgeb\b|anschrift|adresse|stra(?:ß|ss)e|wohn|\bplz\b|postleit|\bort\b|telefon|\btel\b|handy|mobil|fax|mail|iban|\bbic\b|konto|nummer|\bnr\b|kennzeichen|ausweis|\bpass|versicher|steuer|unterschrift|antragsteller|empfänger|absender|kontoinhaber|kind|ehe|partner|vater|mutter|eltern|betreuer|arzt|staatsang|religion|konfession|diagnose/i;
/** Darf ein gefundener Wert auch an anderen Stellen verdeckt werden? Kurzes und einzelne gewöhnliche Wörter nicht (Namen erkennt das Tor selbst wieder). */
const ueberall = (k: string, w: string) => w.trim().length >= 4 && (/\d/.test(w) || /\S\s+\S/.test(w.trim()) || (/@/.test(w) && !NAME.test(k)));

/** Grob und im Zweifel streng: überwiegend andere Schrift, oder die kleinen Wörter einer anderen Sprache statt der deutschen. Nur bis zur Rückfrage der Familienakte (lib/fremdsprache.ts). */
const DE = /^(?:der|die|das|und|ist|nicht|mit|für|auf|von|den|dem|ein|eine|einen|zu|im|am|bei|bitte|sie|wir|ihre?n?|vom|zum|zur|oder|auch|wird|werden|sind|haben|bis|nach|über|sehr|geehrte[rn]?|damen|herren)$/, ANDERE = /^(?:the|of|to|you|your|for|please|we|are|this|with|dear|le|les|et|vous|votre|pour|est|une|du|el|los|las|y|su|por|con|il|per|di|che|non|na|nie|się|do|jest|pan[ia]?|ve|bir|için|het|een|van|niet|voor|och|att|som)$/;
export function nichtDeutsch(text: string): boolean {
  const buchst = text.match(/\p{L}/gu)?.length || 0, latein = text.match(/\p{Script=Latin}/gu)?.length || 0; if (buchst - latein > 5 && (buchst - latein) / buchst > 0.15) return true;
  const w = (text.toLocaleLowerCase("de").match(/\p{L}+/gu) || []), de = w.filter((x) => DE.test(x)).length, an = w.filter((x) => ANDERE.test(x)).length;
  return (an >= 2 && an > de) || (w.length >= 25 && de === 0);
}
export function maskeFuerUebersetzung(u: Umgebung) {
  const doks = new Map<string, Gelernt>();
  const stand = (dok: string | null | undefined): Gelernt => { const g = (dok && doks.get(dok)) || { text: "", map: {}, geprueft: false }; if (dok) { doks.delete(dok); doks.set(dok, g); while (doks.size > DOKS_MAX) doks.delete(doks.keys().next().value as string); } return g; };
  /** Schon Gefundenes gleich durch seinen Platzhalter ersetzen, die längsten zuerst. */
  const bekannt = (t: string, map: Record<string, string>) => { for (const [k, w] of Object.entries(map).filter(([k, w]) => ueberall(k, w)).sort((a, b) => b[1].length - a[1].length)) t = t.replace(new RegExp(`(?<![\\p{L}\\p{N}])${reText(w)}(?![\\p{L}\\p{N}])`, "giu"), () => k); return t; };
  async function verdecken(texte: string[], info: MaskeInfo = {}): Promise<MaskeErgebnis> {
    const zu = (k: keyof typeof SATZ): MaskeErgebnis => ({ texte: [], sperre: SATZ[k], zurueck: async () => { throw new Error(SATZ[k]); } });
    try {
      const ein = Array.from(texte, (t) => String(t ?? "")), felder = info.zweck === "eintraege" ? info.felder : undefined;
      if (info.zweck === "eintraege" && (!Array.isArray(felder) || felder.length !== ein.length)) return zu("felder");
      const g = stand(info.dok), seite = felder ? ein.map((t, i) => felder[i]?.teil === "wert" && felder[i]?.label ? `${felder[i].label}: ${t}` : t).join("\n") : ein.join("\n");
      if (info.zweck !== "gegenprobe") { // Übersetztes lehrt nichts über Namen
        for (const t of [info.dokText || "", seite]) { const da = eng(g.text), neu = t.split("\n").filter((z) => eng(z) && !da.includes(eng(z))).join("\n"); if (neu) g.text = `${g.text}\n${neu}`.slice(-TEXT_MAX); }
      }
      if (!g.tor || g.tor.fuer !== g.text || Date.now() - g.tor.seit > TOR_MS) { const t = await u.tor(g.text); if (!t) return zu("maske"); g.tor = { fuer: g.text, seit: Date.now(), tor: t }; }
      const tor = g.tor.tor;
      // 1. im Zusammenhang: was dabei verdeckt wird, ist ab hier bekannt
      const ganz = tor.verdecken(bekannt(seite, g.map), g.map); if (ganz.leck) return zu("leck"); g.map = ganz.map;
      // 2. jeder Absatz für sich
      const fest: Record<string, string> = {}, aus: string[] = []; let nr = 0;
      for (const [i, t] of ein.entries()) {
        if (!t.trim()) { aus.push(t); continue; }
        const f = felder?.[i]; if (f && f.teil !== "label") {
          const mitLabel = tor.verdecken(`${f.label || "Angabe"}: ${t}`, g.map); if (mitLabel.leck) return zu("leck");
          if (PERSOENLICH.test(`${f.label || ""} ${f.typ || ""}`) || !/\p{L}{3}/u.test(t) || mitLabel.text.search(MARKE) >= 0) { const k = `⟦FELD-${++nr}⟧`; fest[k] = t; aus.push(k); continue; }
        }
        const v = tor.verdecken(bekannt(t, g.map), g.map); if (v.leck) return zu("leck"); g.map = v.map; aus.push(v.text);
      }
      // 3. Steht etwas Gefundenes noch lesbar da, geht nichts hinaus
      const rest = aus.join("\n").replace(MARKE, "⟦⟧"); if (aus.length !== ein.length || bekannt(rest, g.map) !== rest) return zu("leck");
      // Andere Sprache: bis die Akte danach fragen kann (kommt mit der Familienakte 2.28.138, 0.9.65), geht nichts hinaus. Die Gegenprobe ist immer übersetzt; ihre Namen kamen eben erst aus den Platzhaltern zurück.
      if (!(info.zweck === "gegenprobe" && g.geprueft) && ((info.zweck !== "gegenprobe" && !!info.von && info.von !== "de") || nichtDeutsch(ein.join("\n")))) return zu("fremd");
      g.geprueft = true; const map = { ...g.map };
      return { texte: aus, sperre: "", zurueck: async (antworten) => Array.from(antworten, (a) => {
        const werte: string[] = [], t = String(a ?? "").replace(MARKE, (m) => Object.hasOwn(fest, m) ? `\uE020${werte.push(fest[m]) - 1}\uE021` : m), r = tor.zurueck(t, map);
        if (r.offen.length) throw new Error(SATZ.antwort);
        return r.text.replace(/\uE020(\d+)\uE021/g, (_, n) => werte[Number(n)]);
      }) };
    } catch (e) { console.warn("Maske", (e as Error)?.name); return zu("maske"); } // nur die Art des Fehlers: eine Meldung kann Text enthalten
  }
  return { verdecken, vergessen: () => doks.clear() };
}
