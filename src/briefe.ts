/** Briefe und Dokumente über den Server von Gerät zu Gerät (0.9.83, Klaus 30.12.2026: „Es sollen auch die Dokumente synchronisiert werden“). Ablauf, Netz und Verschlüsselung kommen unverändert aus der Familienakte
 *  (`app/server-abgleich.ts`); hier stehen nur die Namen der Privaten Akte und was die Hülle braucht. Verbunden wird im Portemonnaie, die Briefe haben ihren eigenen Code (`lib/geraete-code.ts`), der nie auf den Server geht.
 *  Der Zweck steht im Schlüssel: Private Akte und Familienakte mischen sich nie, auch nicht mit derselben Verbindung. ⛔ `zweck` nie ändern, sonst findet kein Gerät mehr den Stand der anderen. */
import { abgleichFuer, abgleichen, beiAenderung, codeVorschlagen, einschalten, entscheiden, GEAENDERT, mitCodeEinschalten, mobilGemerkt, mobilMerken, neuereNehmen, stand, vomServer, type Stand } from "../klone/familienakte/app/server-abgleich.ts";
import type { Unterschied } from "../klone/familienakte/lib/server-abgleich.ts";
import type { Seite } from "../klone/familienakte/lib/abgleich.ts";
import { geraetKennung, geraetUmbenennen } from "../klone/familienakte/app/laufwerk.ts";
import { kalenderGeraetSetzen } from "../klone/familienakte/lib/kalender-geraet.ts";
import { istFrei } from "./rettung.ts";
import "./kalender-app.ts";

abgleichFuer({ zweck: "akte-dokumente|private-akte", merk: "PrivateAkteServer1", verbindung: "PrivateAkteAbgleich1", eintrag: "jetzt", sperre: "pa-server-abgleich" });
// Nummern des Gerätekalenders gelten nur auf dem Gerät, das sie vergab (Familienakte 2.28.157): auch in der Hülle muss klar sein, welches dieses ist
if (typeof window !== "undefined") kalenderGeraetSetzen(geraetKennung().id);

export function briefeBauen(o: { akte: () => Promise<FileSystemDirectoryHandle>; portemonnaie: () => { jetzt: () => Promise<{ name?: string } | null | undefined> } }) {
  globalThis.addEventListener?.(GEAENDERT, () => { globalThis.dispatchEvent(new CustomEvent("privateakte:briefe")); });
  /** Erst das Haushaltsbuch, dann die Briefe: kommt ein Bon an, steht seine Buchung schon da und beide finden zusammen. */
  const vorher = async () => { const l = await o.portemonnaie().jetzt().catch(() => undefined); if (l?.name && /^(Browser|Android-Gerät|Windows-PC)$/.test(geraetKennung().name)) geraetUmbenennen(l.name); /* derselbe Name wie im Portemonnaie („Handy“, „Tablet“) */ return o.akte(); };
  return {
    beiAenderung,
    /** Kennungen der Unterlagen, die vom anderen Gerät kamen. Bons darunter hat das Gerät gezählt (oder gefragt), das sie eingelesen hat – hier nie noch einmal. Gemerkt werden sie, bevor die Unterlage in der Akte steht: erst nach der Liste der Unterlagen fragen, dann fehlt keine. */
    vomServer: async (): Promise<ReadonlySet<string>> => new Set(await vomServer(await o.akte())),
    async stand(): Promise<Stand> { return stand(await o.akte()); },
    async jetzt(mobil = false): Promise<Stand> { const h = await o.akte(); if (istFrei() && (await stand(h)).an) await abgleichen(await vorher(), { mobil }); return stand(h); },
    /** „Auch über mobile Daten“, je Gerät gemerkt; ab Werk aus */
    mobil: mobilGemerkt, mobilSetzen: mobilMerken,
    codeNeu: codeVorschlagen,
    /** „falsch“: diesen Code hat keine App vergeben. Wirft, wenn er sich nicht merken lässt; eingeschaltet ist dann nichts. */
    async mitCode(code: string) { return mitCodeEinschalten(await vorher(), code); },
    async schalten(an: boolean) { await einschalten(an ? await vorher() : await o.akte(), an); },
    async gilt(u: Unterschied, wahl: Seite) { await entscheiden(await vorher(), [{ o: u, wahl }]); },
    async neuere(l: Unterschied[]) { await neuereNehmen(await vorher(), l); },
  };
}
