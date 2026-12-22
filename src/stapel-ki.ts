// „Mit KI bearbeiten“ und „Trennstellen von Claude prüfen“ in „Stapel prüfen“ der Privaten Akte (19.12.2026, HS5: „Private Akte 1:1 mit den
// Funktionen der Familienakte“). Ersetzt beim Bau (tools/bau.mjs, nur im Stapel-Bündel) den Import `./akte-ki` des Klons: alles wie in der
// Familienakte (app/akte-ki.ts) – dieselbe umkehrbare Maske (claudeTor, Modul 25), dieselben Arten, Lernzähler, Lernpaare und dieselbe
// Gesundheits-Regel (ab Werk nicht gesendet) –, nur der Direkt-Weg ist der der Akte: `PrivateAkteRahmen.kiDirekt` des Hauptfensters
// (src/ki.ts `rahmenDirekt`: eigener Schlüssel pa_ki_schluessel_v1, Leck-Prüfung vor dem Senden, Tagesgrenze, Kosten gebucht).
// Gegenprobe: globalThis.__stapelKiAlt = true → Direkt-Weg wie im Klon ohne Akte (kein Schlüssel der Akte, also Kopier-Weg mit Grund).
import type { MaskeProfil } from "../klone/familienakte/lib/maske.ts";
import type { StapelKi } from "../klone/familienakte/stapel-werkzeug/anschluss.ts";
import { ganzeAngaben, torSichern } from "./maske-schutz.ts";
import { endeSichern } from "./kuerzen.ts";
import { TRENN_ZEICHEN } from "../klone/familienakte/stapel-werkzeug/kern/trennstellen.ts";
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

/** Das Werkzeug des Klons schneidet Seiten (600) und Briefe (6000 Zeichen) hart ab, bevor es verdeckt. Ein Text von genau dieser Länge ist so ein Schnitt:
 *  eine halbe Nummer am Ende fällt weg. Schneidet der Klon selbst sicher (FA 2.28.137), trifft das nicht mehr zu. */
const SCHNITTE = [TRENN_ZEICHEN, 6000];
function geschnittenes<T extends { verdecken: (text: string, map: Record<string, string>) => unknown }>(tor: T): T {
  return { ...tor, verdecken: (text: string, map: Record<string, string>) => tor.verdecken(SCHNITTE.includes(text.length) ? endeSichern(text) : text, map) };
}

/** Das Tor des Klons, dazu E-Mail-Adressen und Doppelnamen ganz statt nur im bekannten Teil. */
function ganzVerdeckt(p: Pseudonymisierer, profil: MaskeProfil) {
  const tor = claudeTor(p, profil);
  return { ...tor, verdecken(text: string, map: Record<string, string>) {
    const ganz = ganzeAngaben(text, profil.personen);
    return ganz.length ? claudeTor(p, { ...profil, personen: [...ganz, ...profil.personen] }).verdecken(text, map) : tor.verdecken(text, map);
  } };
}

/** Wie `akteKi` der Familienakte – nur mit dem Direkt-Weg der Akte. */
export function akteKi(profil: MaskeProfil): StapelKi {
  return {
    tor: () => { const p = (window as unknown as { SbkimPseudonym?: Pseudonymisierer }).SbkimPseudonym; return p ? geschnittenes(torSichern(ganzVerdeckt(p, profil))) : null; },
    torFehlt: "Die Maske der Akte ist nicht geladen – bitte die App neu laden. Ohne Pseudonymisierung geht nichts an eine KI.",
    direkt: claudeDirekt,
    arten: ["Rechnung", "Bescheid", "Vertrag", "Mahnung", "Kündigung", "Abrechnung", "Befund", "Versicherungsschein", "Kontoauszug", "Brief"],
    lernen: { lesen: stapelLernenLesen, schreiben: stapelLernenSchreiben },
    lernpaare: { lesen: stapelLernpaareLesen, schreiben: stapelLernpaareSchreiben },
    gesundheit: (u) => gesundheitAufteilen([u], (x) => x, gesundheitVerdecktLesen()).zurueck.length > 0,
  };
}
