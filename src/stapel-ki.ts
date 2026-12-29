// „Mit KI bearbeiten“ und „Trennstellen von Claude prüfen“ in „Stapel prüfen“ der Privaten Akte (19.12.2026, HS5: „Private Akte 1:1 mit den
// Funktionen der Familienakte“). Ersetzt beim Bau (tools/bau.mjs, nur im Stapel-Bündel) den Import `./akte-ki` des Klons: alles wie in der
// Familienakte (app/akte-ki.ts) – dieselbe umkehrbare Maske (claudeTor, Modul 25), dieselben Arten, Lernzähler, Lernpaare und dieselbe
// Gesundheits-Regel (ab Werk nicht gesendet) –, nur der Direkt-Weg ist der der Akte: `PrivateAkteRahmen.kiDirekt` des Hauptfensters
// (src/ki.ts `rahmenDirekt`: eigener Schlüssel pa_ki_schluessel_v1, Leck-Prüfung vor dem Senden, Tagesgrenze, Kosten gebucht).
// Gegenprobe: globalThis.__stapelKiAlt = true → Direkt-Weg wie im Klon ohne Akte (kein Schlüssel der Akte, also Kopier-Weg mit Grund).
import type { MaskeProfil } from "../klone/familienakte/lib/maske.ts";
import type { StapelKi } from "../klone/familienakte/stapel-werkzeug/anschluss.ts";
import { ganzeAngaben, glaetten, kurzeWerte, mitDoppelnamen, torSichern } from "./maske-schutz.ts";
import { FREMD_NEIN } from "../klone/familienakte/lib/fremdsprache.ts";
import { fremdFrage } from "./fremd-frage.ts";
import { claudeTor } from "../klone/familienakte/lib/claude-tor.ts";
import type { Pseudonymisierer } from "../klone/familienakte/lib/ki-auftrag.ts";
import { gesundheitAufteilen, gesundheitVerdecktLesen } from "../klone/familienakte/lib/gesundheit-ki.ts";
import { stapelLernenLesen, stapelLernenSchreiben, stapelLernpaareLesen, stapelLernpaareSchreiben } from "../klone/familienakte/app/stapel-namen.ts";

type Direkt = Awaited<ReturnType<StapelKi["direkt"]>>;
type Rahmen = { kiDirekt?: () => Promise<Direkt> };

/** Der Direkt-Weg der Akte aus dem Hauptfenster (der Stapel läuft in einem Rahmen derselben Adresse). */
export const claudeDirekt: StapelKi["direkt"] = async () => {
  if ((globalThis as { __stapelKiAlt?: boolean }).__stapelKiAlt) return { grund: "Kein Claude-Schlüssel eingetragen." };
  let r: Rahmen | undefined;
  try { r = (window.parent as unknown as { PrivateAkteRahmen?: Rahmen }).PrivateAkteRahmen; } catch { r = undefined; }
  if (!r?.kiDirekt) return { grund: "Direkt mit Claude geht nur in der Privaten Akte (✦ › Einstellungen). Hier: Kopieren." };
  try {
    const w = await r.kiDirekt();
    if (!w || !("fragen" in w)) return w;
    // Fehler aus dem Hauptfenster sind dort Error, hier im Rahmen aber kein `instanceof Error` – der Grund (Leck, Tagesgrenze, abgeschnitten)
    // ginge sonst als „unbekannter Fehler“ verloren. Darum hier als Error dieses Fensters mit derselben Meldung weiterreichen.
    return { fragen: async (auftrag: string, signal?: AbortSignal) => {
      try { return await w.fragen(auftrag, signal); }
      catch (e) { const m = (e as { message?: unknown })?.message; throw new Error(typeof m === "string" && m ? m : String(e)); }
    } };
  }
  catch (e) { return { grund: `Direkt mit Claude ist gerade nicht bereit: ${e instanceof Error && e.message ? e.message : "unbekannter Fehler"}. Bitte den Kopier-Weg nehmen.` }; }
};

/** Das Tor des Klons, dazu E-Mail-Adressen und Doppelnamen ganz statt nur im bekannten Teil. */
function ganzVerdeckt(p: Pseudonymisierer, roh: MaskeProfil) {
  const profil: MaskeProfil = { ...roh, personen: kurzeWerte(roh.personen, true), stellen: kurzeWerte(roh.stellen, false), nieVerdecken: kurzeWerte(roh.nieVerdecken || [], false) };
  const personen = mitDoppelnamen(profil.personen), torMit = (weitere: string[]) => claudeTor(p, { ...profil, personen: [...weitere, ...personen] }), tor = torMit([]);
  return { ...tor, verdecken(text: string, map: Record<string, string>) {
    const ganz = ganzeAngaben(glaetten(text), personen);
    return (ganz.length ? torMit(ganz) : tor).verdecken(text, map);
  } };
}

/** Von langen Seiten zeigt „Trennstellen von Claude prüfen“ nur Anfang und Ende (`…` dazwischen). Fällt dabei die Überschrift einer Liste weg („Name – Beitrag“), blieben die Nachnamen
 *  darunter lesbar (0.9.73, eigener Fund). Die Maske bekommt darum die ganze Seite dazu (`kontext`, geht nie hinaus). Der volle Text kommt aus der Gesundheits-Frage, die das Werkzeug vor
 *  jedem Lauf mit allen Seiten stellt; gemerkt nur im Speicher dieses Rahmens. */
const gesehen: string[] = [];
const zeilen = (t: string) => t.split("\n").map((z) => z.trim()).filter(Boolean).join("\n");
const merken = (t: string) => { const z = zeilen(t); if (!z) return; const i = gesehen.indexOf(z); if (i >= 0) gesehen.splice(i, 1); gesehen.unshift(z); if (gesehen.length > 200) gesehen.pop(); };
function ganzeSeite(text: string): string | undefined {
  if ((globalThis as { __stapelKontextAlt?: boolean }).__stapelKontextAlt) return undefined; // Schalter: Gegenprobe
  const i = text.indexOf("\n…\n"); if (i < 1) return undefined;
  const kopf = text.slice(0, i), fuss = text.slice(i + 3), erste = fuss.split("\n")[0];
  for (const k of gesehen) for (let a = k.indexOf(kopf); a >= 0; a = k.indexOf(kopf, a + 1)) {
    const ab = a + kopf.length, ganz = k.indexOf(`\n${fuss}`, ab), e = ganz >= 0 ? ganz + fuss.length : k.indexOf(`\n${erste}`, ab); // das Ende kann gekürzt sein: dann bis zu seiner ersten Zeile
    if (e >= 0) return k.slice(a, ganz >= 0 ? e + 1 : e + 1 + erste.length);
  }
  return undefined;
}

/** Wie `akteKi` der Familienakte – nur mit dem Direkt-Weg der Akte. */
export function akteKi(profil: MaskeProfil): StapelKi {
  return {
    tor: () => { const p = (window as unknown as { SbkimPseudonym?: Pseudonymisierer }).SbkimPseudonym; if (!p) return null;
      const t = torSichern(ganzVerdeckt(p, profil)), v = t.verdecken as (text: string, map: Record<string, string>, kontext?: string) => ReturnType<typeof t.verdecken>;
      return { ...t, verdecken: (text: string, map: Record<string, string>) => v(text, map, ganzeSeite(text)) }; },
    torFehlt: "Die Maske der Akte ist nicht geladen – bitte die App neu laden. Ohne Pseudonymisierung geht nichts an eine KI.",
    direkt: claudeDirekt,
    darfHinaus: async (auftrag) => await fremdFrage(auftrag) ? null : FREMD_NEIN, // Text in einer anderen Sprache: erst fragen, auch vor dem Kopieren
    arten: ["Rechnung", "Bescheid", "Vertrag", "Mahnung", "Kündigung", "Abrechnung", "Befund", "Versicherungsschein", "Kontoauszug", "Brief"],
    lernen: { lesen: stapelLernenLesen, schreiben: stapelLernenSchreiben },
    lernpaare: { lesen: stapelLernpaareLesen, schreiben: stapelLernpaareSchreiben },
    gesundheit: (u) => { merken(u.text || ""); return gesundheitAufteilen([u], (x) => x, gesundheitVerdecktLesen()).zurueck.length > 0; },
  };
}
