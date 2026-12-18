// 2.28.126 (HS5/FA-125 18.12.): Paket @ FA 785cdbc – im Fenster „Titel und Datum“ unverändert gespeichertes Vorschlagsdatum ist KEINE Vorgabe von Hand
// (vorher wurde es „von dir“, Neu einordnen ließ z. B. „17.12.2026“ im Titel stehen). Erfundene Daten.
//   node scripts/run-kopf-vorgabe-tests.mjs                        → grün
//   node scripts/run-kopf-vorgabe-tests.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const wurzel = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : resolve(new URL("..", import.meta.url).pathname);
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`🟢 ${name}`); } else { rot++; console.log(`🔴 ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const B = await import(pathToFileURL(`${wurzel}/stapel-werkzeug/kern/benennen.ts`).href);
const kv = B.kopfVorgabe;
soll("Paket kennt kopfVorgabe", typeof kv === "function");
if (typeof kv === "function") {
  const f = { titel: "Steuerrückstände", datum: "2026-12-17", vorschlag: "Steuerrückstände", vorschlagDatum: "2026-12-17" };
  const r1 = kv(f);
  soll("unverändert gespeichert → keine Vorgabe (weder Titel noch Datum)", !r1.titel && !r1.datum, JSON.stringify(r1));
  const r2 = kv({ ...f, datum: "2026-11-30" });
  soll("geändertes Datum → Vorgabe von Hand", r2.datum === "2026-11-30", JSON.stringify(r2));
  const r3 = kv({ ...f, titel: "Mahnung Finanzamt" });
  soll("geänderter Titel → Vorgabe von Hand, Datum nicht", r3.titel === "Mahnung Finanzamt" && !r3.datum, JSON.stringify(r3));
  const r4 = kv(f, { datum: "2026-12-17" });
  soll("schon vorher von Hand gesetztes Datum bleibt Vorgabe", r4.datum === "2026-12-17", JSON.stringify(r4));
  const r5 = kv({ ...f, datum: "17.12.2026" });
  soll("ungültiges Datumsformat → keine Vorgabe", !r5.datum, JSON.stringify(r5));
}
console.log(`\nKopf-Vorgabe: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
