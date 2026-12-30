/** Briefe und Dokumente über den Server von Gerät zu Gerät (0.9.83, Klaus 30.12.2026: „Es sollen auch die Dokumente synchronisiert werden“). Ablauf, Netz und Verschlüsselung kommen unverändert aus der Familienakte
 *  (`app/server-abgleich.ts`); hier stehen nur die Namen der Privaten Akte und was die Hülle braucht. Verbunden wird im Portemonnaie, die Briefe haben ihren eigenen Code (`lib/geraete-code.ts`), der nie auf den Server geht.
 *  Der Zweck steht im Schlüssel: Private Akte und Familienakte mischen sich nie, auch nicht mit derselben Verbindung. ⛔ `zweck` nie ändern, sonst findet kein Gerät mehr den Stand der anderen. */
import { abgleichFuer, abgleichen, beiAenderung, codeVorschlagen, einschalten, entscheiden, GEAENDERT, mitCodeEinschalten, neuereNehmen, stand, type Stand } from "../klone/familienakte/app/server-abgleich.ts";
import type { Unterschied } from "../klone/familienakte/lib/server-abgleich.ts";
import type { Seite } from "../klone/familienakte/lib/abgleich.ts";
import { geraetKennung, geraetUmbenennen } from "../klone/familienakte/app/laufwerk.ts";
import { istFrei } from "./rettung.ts";

abgleichFuer({ zweck: "akte-dokumente|private-akte", merk: "PrivateAkteServer1", verbindung: "PrivateAkteAbgleich1", eintrag: "jetzt", sperre: "pa-server-abgleich" });
type Dok = { id: string; addedAt: string };

export function briefeBauen(o: { akte: () => Promise<FileSystemDirectoryHandle>; dokumente: () => Promise<Dok[]>; portemonnaie: () => { jetzt: () => Promise<{ name?: string } | null | undefined> } }) {
  // Welche Unterlagen kamen vom anderen Gerät? Was seit dem letzten Blick neu ist und dort schon vorher abgelegt war. Bons darunter hat das Gerät gezählt (oder gefragt), das sie eingelesen hat – hier nie noch einmal.
  let bekannt: Set<string> | null = null, seit = ""; const fremd = new Set<string>();
  const blick = async (kam = false) => { const jetzt = new Date().toISOString(), l = await o.dokumente(), neu: string[] = []; if (kam && bekannt) for (const d of l) if (!bekannt.has(d.id) && d.addedAt < seit) { fremd.add(d.id); neu.push(d.id); } bekannt = new Set(l.map((d) => d.id)); seit = jetzt; return neu; };
  let kette: Promise<unknown> = Promise.resolve();
  globalThis.addEventListener?.(GEAENDERT, () => { kette = kette.then(() => blick(true)).then((neu) => { globalThis.dispatchEvent(new CustomEvent("privateakte:briefe", { detail: { neu } })); }, () => undefined); });
  /** Erst das Haushaltsbuch, dann die Briefe: kommt ein Bon an, steht seine Buchung schon da und beide finden zusammen. */
  const vorher = async () => { const l = await o.portemonnaie().jetzt().catch(() => undefined); if (l?.name && /^(Browser|Android-Gerät|Windows-PC)$/.test(geraetKennung().name)) geraetUmbenennen(l.name); /* derselbe Name wie im Portemonnaie („Handy“, „Tablet“) */ await blick(); return o.akte(); };
  return {
    fremd, beiAenderung,
    async stand(): Promise<Stand> { return stand(await o.akte()); },
    async jetzt(mobil = false): Promise<Stand> { const h = await o.akte(); if (istFrei() && (await stand(h)).an) await abgleichen(await vorher(), { mobil }); return stand(h); },
    codeNeu: codeVorschlagen,
    /** „falsch“: diesen Code hat keine App vergeben. Wirft, wenn er sich nicht merken lässt; eingeschaltet ist dann nichts. */
    async mitCode(code: string) { return mitCodeEinschalten(await vorher(), code); },
    async schalten(an: boolean) { await einschalten(an ? await vorher() : await o.akte(), an); },
    async gilt(u: Unterschied, wahl: Seite) { await entscheiden(await vorher(), [{ o: u, wahl }]); },
    async neuere(l: Unterschied[]) { await neuereNehmen(await vorher(), l); },
  };
}
