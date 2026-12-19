// 2.28.127 (HS5 18.12., Vorschau H): Paket @ FA 181dc20 – „Trennstellen von Claude prüfen“ (stapel-werkzeug/kern/trennstellen.ts).
// Der Organizer schließt (noch) keine KI an das Stapel-Fenster an → dort kein Knopf; der Kern kommt byte-gleich mit. Erfundene Seiten,
// erfundene Maske („Erika Muster“ → ⟦NAME-n⟧, „GEHEIMSACHE“ bleibt lesbar = Leck).
//   node scripts/run-trennstellen-tests.mjs                        → grün
//   node scripts/run-trennstellen-tests.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const datei = `${wurzel}/stapel-werkzeug/kern/trennstellen.ts`;
soll("Paket hat kern/trennstellen.ts", existsSync(datei));
if (existsSync(datei)) {
  const k = await import(pathToFileURL(datei).href);
  const tor = {
    verdecken(t, map) { const m = { ...map }; let n = Object.keys(m).length;
      const text = t.replace(/Erika Muster/g, (w) => { const f = Object.entries(m).find(([, v]) => v === w); if (f) return f[0]; const p = `⟦NAME-${++n}⟧`; m[p] = w; return p; });
      return { text, map: m, leck: /GEHEIMSACHE/.test(text) ? "GEHEIMSACHE" : null }; },
    zurueck: (t, map) => ({ text: t.replace(/⟦[A-Z][A-Z0-9_]*-\d+⟧/g, (p) => map[p] ?? p) }),
  };
  const z = (...s) => ({ zeilen: s.map((text) => ({ text })) });
  const seiten = [z("Stadtwerke Beispielstadt", "Rechnung", "Frau Erika Muster", "Seite 1 von 2"), z("Seite 2 von 2", "Gesamt 12,00 €"),
    z("Finanzamt Beispielstadt", "Bescheid", "GEHEIMSACHE"), z("Kasse Beispiel", "Mitteilung"), z("Seite 2", "Gruß")];
  const teile = [[0], [1], [2, 3], [4]]; // Linien vor 2 (falsch), vor 3, vor 5 (falsch); vor 4 fehlt
  soll("sicherer Stapel → kein Knopf", !k.trennUnsicher({ seiten }, [[0, 1]], []).unsicher);
  soll("gestrichelter Vorschlag → angeboten", k.trennUnsicher({ seiten }, teile, [1]).unsicher);
  const a = k.trennAuftrag(tor, seiten, teile);
  soll("Auftrag pseudonymisiert, Leck-Seite 3 bleibt hier", !a.auftrag.includes("Erika") && !a.auftrag.includes("GEHEIMSACHE") && a.zurueck.join() === "3", a.auftrag.slice(0, 200));
  const v = k.trennAntwortLesen(tor, '[{"vor":2,"urteil":"weg","grund":"setzt die Rechnung an ⟦NAME-1⟧ fort"},{"vor":4,"urteil":"neu"},{"vor":3,"urteil":"weg"},{"vor":5,"urteil":"stimmt"},{"vor":1,"urteil":"neu"}]', a.map, teile, a.gesendet);
  soll("nur gültige Vorschläge (nicht an der zurückgehaltenen Seite 3, nicht an Seite 1)", v.map((x) => `${x.vor}${x.urteil}`).join() === "2weg,4neu,5stimmt", JSON.stringify(v));
  soll("Grund lokal zurückübersetzt", v[0]?.grund.includes("Erika Muster"));
  const schnitte = new Map([[1, "vorschlag"], [2, "vorschlag"], [4, "vorschlag"]]);
  const m = k.vorschlagAnwenden(k.vorschlagAnwenden(schnitte, v[0], "hand"), v[1], "hand");
  soll("nur Übernommenes ändert die Linien, alte bleiben unberührt", [...m.keys()].sort().join() === "2,3,4" && [...schnitte.keys()].join() === "1,2,4");
  soll("Zusammenfassung", k.trennZusammenfassung(v) === "Claude: 1 stimmt · 1 fehlt · 1 zu viel");
}
console.log(`\n${gruen} grün, ${rot} rot (Trennstellen, Paket @ FA 181dc20)`);
process.exit(rot ? 1 : 0);
