// Misst die beiden Betragsleser an den Prüfstapeln mit Soll-Beträgen (`pruefstapel*/ERWARTUNG.json`): Kern (durch alle Siebe) und zweiter Leser (lib/blp-betrag.ts).
//   node scripts/messen-betraege.mjs [--wurzel <alter Stand>]   je Stapel: richtig und sicher / falsch und sicher / nicht sicher, dazu einig und uneins
import { readFileSync, readdirSync, existsSync } from "node:fs"; import { join, resolve } from "node:path"; import { pathToFileURL, fileURLToPath } from "node:url";
const R = fileURLToPath(new URL("..", import.meta.url)), a = process.argv, W = a.includes("--wurzel") ? resolve(a[a.indexOf("--wurzel") + 1]) : R, lade = (w, n) => import(pathToFileURL(join(w, "lib", n)).href);
const S = await lade(W, "siebe.ts"), B = await lade(R, "betraege.ts"), Z = await lade(R, "blp-betrag.ts"), T = {}, neu = () => ({ Belege: 0, "Kern richtig": 0, "Kern falsch": 0, "Kern unsicher": 0, "Zweiter richtig": 0, "Zweiter falsch": 0, "Zweiter unsicher": 0, einig: 0, "einig falsch": 0, uneins: 0 });
const stapel = readdirSync(R).filter((d) => d.startsWith("pruefstapel")).flatMap((d) => [d, join(d, "belege")]).filter((d) => existsSync(join(R, d, "ERWARTUNG.json")));
for (const o of stapel) for (const x of [JSON.parse(readFileSync(join(R, o, "ERWARTUNG.json"), "utf8")).dateien].flat()) {
  const soll = x?.betrag == null ? null : Math.abs(B.centAus(String(x.betrag)) ?? 0), pfad = soll === null ? "" : join(R, o, x.datei); if (!pfad || !/\.txt$/.test(pfad) || !existsSync(pfad)) continue;
  const text = readFileSync(pfad, "utf8"), f = S.siebe({ pfad: x.datei, name: x.datei, art: "pdf", groesse: text.length, geaendert: 0, kopfText: text.slice(0, 1500), volltext: text, felder: {}, stufe: 1 }, 5).felder.betrag, z = Z.findeBrutto(text);
  const k = Math.abs(B.centAus(f?.wert) ?? -1), ks = !!f?.sicher, zs = z.cents !== null && !z.hinweis;
  for (const t of [T[o] ||= neu(), T["zusammen"] ||= neu()]) { t.Belege++; t[`Kern ${!ks ? "unsicher" : k === soll ? "richtig" : "falsch"}`]++; t[`Zweiter ${!zs ? "unsicher" : z.cents === soll ? "richtig" : "falsch"}`]++; if (ks && zs) { if (k === z.cents) { t.einig++; if (k !== soll) t["einig falsch"]++; } else t.uneins++; } }
}
const { zusammen, ...rest } = T; console.table({ ...rest, zusammen });
