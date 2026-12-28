// Anzeige des Ablegens (0.4.61, HS-WPP/Klaus 24.12.2026: „557 Dateien gehen an …“, danach eine Stunde lang nichts): die Hülle nimmt die Dateien an und meldet
// danach je Datei und Ziel, wenn sie liegt. Hier wird je Ziel mitgezählt – für die Zeile „Familienakte 270 von 557 · noch etwa 30 min“ und die Sperre des
// Übergabe-Knopfs. Nur im Speicher der Sitzung: nach einem Neustart steht der Stand je Datei an der Datei selbst (src/zustellung.ts). Rein, ohne Oberfläche.
export type AblageZiel = { id: string; name: string; gesamt: number; abgelegt: number; /** davon „lag schon da“ (0.4.62) */ schon?: number; fehler: number; offen: string[]; /** erste Meldung nach der Antwort: Zeit und wie viele bis dahin fertig waren */ erste?: { zeit: number; n: number } };
export type Ablage = { letzte: number; ziele: AblageZiel[] };
type Eintrag = { pfad: string; ziel: string; stand?: string; schonDa?: boolean };

/** Aus der Antwort der Hülle; null, wenn nichts mehr unterwegs ist. */
export function ablageBeginnen(antwort: Eintrag[], name: (id: string) => string, jetzt: number): Ablage | null {
  const je = new Map<string, AblageZiel>();
  for (const x of antwort) {
    const z = je.get(x.ziel) || { id: x.ziel, name: name(x.ziel), gesamt: 0, abgelegt: 0, fehler: 0, offen: [] }; je.set(x.ziel, z);
    z.gesamt++; if (x.stand === "angenommen") z.offen.push(x.pfad); else if (x.stand === "abgelegt") { z.abgelegt++; if (x.schonDa) z.schon = (z.schon || 0) + 1; } else z.fehler++;
  }
  const a = { letzte: jetzt, ziele: [...je.values()] }; return ablageLaeuft(a) ? a : null;
}
export const ablageLaeuft = (a: Ablage | null): boolean => !!a?.ziele.some((z) => z.offen.length);
/** Meldungen eintragen; doppelte zählen nicht noch einmal. Ein Ziel ohne Kennung (Hülle mit nur einem Ziel) nimmt jede Meldung. */
export function ablageMelden(a: Ablage, post: Eintrag[], jetzt: number): Ablage {
  let neu = false;
  const ziele = a.ziele.map((z) => {
    const offen = new Set(z.offen); let { abgelegt, fehler, schon = 0 } = z;
    for (const m of post) if (m.stand && m.stand !== "angenommen" && (!z.id || m.ziel === z.id) && offen.delete(m.pfad)) { if (m.stand === "abgelegt") { abgelegt++; if (m.schonDa) schon++; } else fehler++; }
    if (offen.size === z.offen.length) return z;
    neu = true; return { ...z, abgelegt, ...(schon ? { schon } : {}), fehler, offen: [...offen], erste: z.erste || { zeit: jetzt, n: z.gesamt - offen.size } };
  });
  return neu ? { letzte: jetzt, ziele } : a;
}
/** „noch etwa 30 min“ aus dem Tempo seit der ersten Meldung dieses Ziels; leer, solange es noch nichts sagt. */
export function ablageRest(z: AblageZiel, jetzt: number): string {
  const n = z.erste ? z.gesamt - z.offen.length - z.erste.n : 0, ms = z.erste ? jetzt - z.erste.zeit : 0; if (!z.offen.length || n < 3 || ms < 10000) return "";
  const min = Math.ceil((z.offen.length * ms) / n / 60000);
  return min < 90 ? `noch etwa ${min} min` : `noch etwa ${Math.round(min / 60)} h`;
}
/** Satz am Ende. */
export function ablageErgebnis(a: Ablage): { text: string; art?: "halt" } {
  const teil = (z: AblageZiel) => `${z.name} ${z.abgelegt}${z.fehler ? ` von ${z.gesamt}` : ""}${z.schon ? ` (${z.schon} ${z.schon === 1 ? "lag" : "lagen"} schon dort)` : ""}`;
  const fehler = a.ziele.some((z) => z.fehler), schon = a.ziele.some((z) => z.schon), alle = a.ziele.map(teil).join(" · ");
  if (!fehler && !schon) return { text: `✓ Abgelegt: ${alle}.` };
  return { text: `Abgelegt: ${alle}.${fehler ? " Was nicht angekommen ist, bleibt hier – der Grund steht an der Zeile." : ""}${schon ? " Was schon dort lag, bleibt hier, bis du es unter „Sortieren“ bestätigst." : ""}`, art: "halt" };
}
