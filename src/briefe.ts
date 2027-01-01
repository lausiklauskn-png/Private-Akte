/** Briefe und Dokumente über den Server von Gerät zu Gerät (0.9.83, Klaus 30.12.2026: „Es sollen auch die Dokumente synchronisiert werden“). Ablauf, Netz und Verschlüsselung kommen unverändert aus der Familienakte
 *  (`app/server-abgleich.ts`); hier stehen nur die Namen der Privaten Akte und was die Hülle braucht. Verbunden wird im Portemonnaie, die Briefe haben ihren eigenen Code (`lib/geraete-code.ts`), der nie auf den Server geht.
 *  Der Zweck steht im Schlüssel: Private Akte und Familienakte mischen sich nie, auch nicht mit derselben Verbindung. ⛔ `zweck` nie ändern, sonst findet kein Gerät mehr den Stand der anderen. */
import { abgleichFuer, abgleichen, beiAenderung, codeVorschlagen, DORT_NEU, dortStandLesen, einschalten, entscheiden, GEAENDERT, mitCodeEinschalten, mobilGemerkt, mobilMerken, neuereNehmen, nichtMeinGeraet, sicherungszeitAus, stand, vomServer, type Stand } from "../klone/familienakte/app/server-abgleich.ts";
import type { Unterschied } from "../klone/familienakte/lib/server-abgleich.ts";
import type { Seite } from "../klone/familienakte/lib/abgleich.ts";
import { geraetKennung, geraetUmbenennen } from "../klone/familienakte/app/laufwerk.ts";
import { kalenderGeraetSetzen } from "../klone/familienakte/lib/kalender-geraet.ts";
import { dortGesichert, type Dort } from "../klone/familienakte/lib/sicherung-geraete.ts";
import { zweiterOrtLesen } from "../klone/familienakte/app/zweiter-ort.ts";
import { arbeitDienst } from "./arbeit-ersatz.ts";
import { istFrei } from "./rettung.ts";
import "./kalender-app.ts";

abgleichFuer({ zweck: "akte-dokumente|private-akte", merk: "PrivateAkteServer1", verbindung: "PrivateAkteAbgleich1", eintrag: "jetzt", sperre: "pa-server-abgleich", merker: "private-akte" });
// Bis 0.9.84 lag der Haken „Auch über mobile Daten“ unter dem Namen der Familienakte (im Browser dieselbe Adresse): einmal übernehmen, dort nichts anrühren
if (typeof window !== "undefined") try { if (!localStorage.getItem("pa_mobil_uebernommen")) { if (localStorage.getItem("familienakte-server-mobil-v1") === "an") localStorage.setItem("private-akte-server-mobil-v1", "an"); localStorage.setItem("pa_mobil_uebernommen", "1"); } } catch { /* dann gilt „aus“ */ }
/** Gesichert am anderen Gerät (0.9.85, Familienakte 2.28.159): beim Abgleich reist das Datum der letzten vollständigen Sicherung auf den gewählten Speicher mit, nie das der Kopie auf dem Gerät. */
sicherungszeitAus(async () => { const l = (await zweiterOrtLesen())?.letzteGelungen; return l?.ok && !l.fehlen ? l.zeit : null; });
let an: boolean | null = null; // sind die Briefe hier noch eingeschaltet? Nach dem Trennen gilt die Sicherung dort nicht mehr für diese Akte
export const dortJetzt = (): Dort | null => an === false || (globalThis as { __dortAlt?: boolean }).__dortAlt ? null : dortGesichert(dortStandLesen());
// Nummern des Gerätekalenders gelten nur auf dem Gerät, das sie vergab (Familienakte 2.28.157): auch in der Hülle muss klar sein, welches dieses ist
if (typeof window !== "undefined") kalenderGeraetSetzen(geraetKennung().id);

export function briefeBauen(o: { akte: () => Promise<FileSystemDirectoryHandle>; portemonnaie: () => { jetzt: () => Promise<{ name?: string } | null | undefined> } }) {
  globalThis.addEventListener?.(DORT_NEU, () => { globalThis.dispatchEvent(new CustomEvent("privateakte:gesichert-dort")); });
  globalThis.addEventListener?.(GEAENDERT, () => { globalThis.dispatchEvent(new CustomEvent("privateakte:briefe")); });
  /** Erst das Haushaltsbuch, dann die Briefe: kommt ein Bon an, steht seine Buchung schon da und beide finden zusammen. */
  const vorher = async () => { const l = await o.portemonnaie().jetzt().catch(() => undefined); if (l?.name && /^(Browser|Android-Gerät|Windows-PC)$/.test(geraetKennung().name)) geraetUmbenennen(l.name); /* derselbe Name wie im Portemonnaie („Handy“, „Tablet“) */ return o.akte(); };
  /** Jeder gelesene Stand sagt, ob die Briefe hier noch an sind: nach dem Abmelden gilt „Gesichert auf …“ sofort nicht mehr. */
  const gelesen = (s: Stand): Stand => { const vorher = dortJetzt()?.am; an = s.an; if (vorher !== dortJetzt()?.am) globalThis.dispatchEvent(new CustomEvent("privateakte:gesichert-dort")); return s; };
  return {
    beiAenderung,
    /** Kennungen der Unterlagen, die vom anderen Gerät kamen. Bons darunter hat das Gerät gezählt (oder gefragt), das sie eingelesen hat – hier nie noch einmal. Gemerkt werden sie, bevor die Unterlage in der Akte steht: erst nach der Liste der Unterlagen fragen, dann fehlt keine. */
    vomServer: async (): Promise<ReadonlySet<string>> => new Set(await vomServer(await o.akte())),
    async stand(): Promise<Stand> { return gelesen(await stand(await o.akte())); },
    /** Läuft in Android weiter, wenn der Bildschirm ausgeht; bremst Android die App, führt ein Tipp zur Akku-Seite */
    gebremst: arbeitDienst.eingeschraenkt, akkuOeffnen: arbeitDienst.akkuOeffnen,
    /** `hand`: der Mensch hat getippt – das hebt „Anhalten“ in der Mitteilung wieder auf */
    async jetzt(mobil = false, hand = false): Promise<Stand> { const h = await o.akte(); if (istFrei() && (await stand(h)).an) await abgleichen(await vorher(), { mobil, hand }); return gelesen(await stand(h)); },
    /** „Auch über mobile Daten“, je Gerät gemerkt; ab Werk aus */
    mobil: mobilGemerkt, mobilSetzen: mobilMerken,
    /** Gibt es schon einen Code (hier oder auf einem anderen Gerät), wird der neue der gültige: die anderen Geräte tippen dann ihn ein */
    async codeNeu() { return codeVorschlagen(await o.akte()); },
    /** „falsch“: diesen Code hat keine App vergeben. Wirft, wenn er sich nicht merken lässt; eingeschaltet ist dann nichts. */
    async mitCode(code: string, /** hier von Hand neu gegeben: dann soll dieses Gerät nicht wieder den alten eingeben */ selbstNeu = false) { const r = await mitCodeEinschalten(await vorher(), code, selbstNeu); if (r === "ok") void o.portemonnaie().jetzt().catch(() => undefined); /* damit die anderen Geräte erfahren, dass es hier einen Code gibt */ return r; },
    /** „Das ist nicht mein Gerät“: der abweichende Code eines alten oder fremden Geräts wird nicht mehr genannt */
    async fremd(kennzeichen: string) { await nichtMeinGeraet(await o.akte(), kennzeichen); },
    async schalten(an: boolean) { await einschalten(an ? await vorher() : await o.akte(), an); },
    async gilt(u: Unterschied, wahl: Seite) { await entscheiden(await vorher(), [{ o: u, wahl }]); },
    async neuere(l: Unterschied[]) { await neuereNehmen(await vorher(), l); },
  };
}
