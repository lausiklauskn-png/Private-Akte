// Probe 2.28.130 (HS5/Klaus 19.12.): Abgleich mit schon Ausgefülltem in der App – ein bestätigtes Dokument ist Vorbild, andere mit derselben
// Personalnummer übernehmen Absender, Person, Bereich; Stift und Widerspruch bleiben; die Liste kommt zur Ruhe. Erfundene Daten.
//   node tests/vorbild-probe.mjs                        → grün
//   node tests/vorbild-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const G = process.argv.includes("--wurzel");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const W = (wert, sicher, grund, quelle = "regel") => ({ wert, sicher, grund, quelle });
const ABR = (m) => `Probhandel KG · Industriestraße 9 · 01234 Probstadt\nHerrn\nErik Probemann\nLindenweg 4\n12345 Beispielstadt\nEntgeltabrechnung ${m} 2025\nPersonalnummer: 004711\nGesamt-Brutto 3.100,00 EUR\nAuszahlung 2.051,17 EUR`;
const MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const FP = ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"];
const fp = (d) => FP.map((k) => d.felder[k]?.wert ?? "").join("\u241f");
const dateien = MON.map((m, i) => ({ pfad: `Lohn/abrechnung_${String(i + 1).padStart(2, "0")}.pdf`, name: `abrechnung_${String(i + 1).padStart(2, "0")}.pdf`, art: "pdf", groesse: 2000 + i, geaendert: 0, stufe: 5,
  kopfText: ABR(m), volltext: ABR(m),
  felder: { schriftstueck: W("Gehaltsabrechnung", true, "Überschrift"), datum: W(`2025-${String(i + 1).padStart(2, "0")}-28`, true, "Abrechnungsmonat"),
    absender: W("Probhandel", false, "Briefkopf (unsicher)"), kategorie: W("Einkäufe, Rechnungen & Garantien", false, "Wortmodell (unsicher)"), betrifft: undefined,
    nummern: [{ art: "Personalnummer", wert: "004711" }] } }));
// Januar: von dir bestätigt (Haken) – das Vorbild
dateien[0].felder = { ...dateien[0].felder, absender: W("Probhandel KG", true, "von dir bestätigt", "du"), betrifft: W("Erik Probemann", true, "von dir bestätigt", "du"), kategorie: W("Rente, Arbeit & Sozialversicherung", true, "von dir bestätigt", "du") };
dateien[0].bestaetigt = { absender: true, betrifft: true, kategorie: true, schriftstueck: true, datum: true }; dateien[0].haken = true; dateien[0].hakenFp = fp(dateien[0]);
// Februar: Absender per Stift geändert – bleibt
dateien[1].felder.absender = W("Probhandel KG", true, "von dir korrigiert (vorher „Probhandel“)", "du");
// März: anderer sicherer Name im Anschriftfeld – Widerspruch, bleibt
dateien[2].felder.betrifft = W("Lina Probemann", true, "Anschriftfeld „Frau Lina Probemann“");
const idb = (p, f, arg) => p.evaluate(({ f, arg }) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const t = r.result.transaction("kv", f === "put" ? "readwrite" : "readonly"); const s = t.objectStore("kv"); const q = f === "put" ? s.put(arg, "zustand") : s.get("zustand");
    q.onsuccess = () => { const v = q.result; r.result.close(); ok(v); }; q.onerror = () => ok(null); }; r.onerror = () => ok(null); }), { f, arg });
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000);
  await p.goto(basis + "#ordner"); await p.waitForTimeout(800);
  await idb(p, "put", { dateien, stufe: 5, verlauf: [], regeln: [], ordnerName: "Lohn", quelle: "auswahl" });
  await p.reload(); await p.waitForTimeout(3000);
  const st = await idb(p, "get"); const L = st?.dateien || [];
  const vb = (d, f) => /^wie bestätigtes Dokument/.test(d?.felder?.[f]?.grund || "");
  const rest = L.slice(3);
  soll(`9 Abrechnungen mit gleicher Personalnummer übernehmen Absender, Person, Bereich vom bestätigten Januar (${rest.filter((d) => vb(d, "absender") && vb(d, "betrifft") && vb(d, "kategorie")).length})`,
    rest.length === 9 && rest.every((d) => d.felder.absender?.wert === "Probhandel KG" && d.felder.betrifft?.wert === "Erik Probemann" && d.felder.kategorie?.wert === "Rente, Arbeit & Sozialversicherung" && vb(d, "absender") && vb(d, "betrifft") && vb(d, "kategorie")));
  soll(`Grund nennt das Vorbild und die Kennung (nur das Ende der Nummer) (${rest[0]?.felder?.absender?.grund})`, /abrechnung_01\.pdf/.test(rest[0]?.felder?.absender?.grund || "") && /Personalnummer/.test(rest[0]?.felder?.absender?.grund || ""));
  soll(`Datum bleibt je Monat (${rest.map((d) => d.felder.datum?.wert?.slice(5, 7)).join(",")})`, rest.every((d, i) => d.felder.datum?.wert === `2025-${String(i + 4).padStart(2, "0")}-28`));
  soll(`per Stift geänderter Absender bleibt „von dir“ (${L[1]?.felder?.absender?.grund})`, L[1]?.felder?.absender?.quelle === "du" && /^von dir korrigiert/.test(L[1]?.felder?.absender?.grund || ""));
  soll(`Widerspruch: anderer sicherer Name bleibt, Grund nennt das Vorbild (${L[2]?.felder?.betrifft?.grund})`, L[2]?.felder?.betrifft?.wert === "Lina Probemann" && /nicht übernommen$/.test(L[2]?.felder?.betrifft?.grund || ""));
  const merk = await p.evaluate(() => localStorage.getItem("do-vorbilder-v1") || "");
  soll(`gemerkt wird nur ein Hash, nie die Nummer (${merk.length} Zeichen)`, merk.length > 0 && !/004711|4711/.test(merk));
  // kommt zur Ruhe: nach weiteren 2 s und nach einem Neustart ist alles gleich (vorher wuchs der Widerspruchs-Hinweis endlos)
  await p.waitForTimeout(2000); const st2 = await idb(p, "get");
  soll("Liste kommt zur Ruhe (nach 2 s unverändert)", JSON.stringify(st2?.dateien) === JSON.stringify(L));
  await p.reload(); await p.waitForTimeout(2500); const st3 = await idb(p, "get");
  soll(`nach dem Neustart unverändert, Hinweis genau einmal (${(st3?.dateien?.[2]?.felder?.betrifft?.grund.match(/nicht übernommen/g) || []).length})`, JSON.stringify(st3?.dateien) === JSON.stringify(L));
  // 0.4.57 (Klaus 23.12.): dein Stift geht vor bloß Bestätigtem – sagt der Februar (Stift) etwas anderes als der Januar (Haken), folgen die übrigen dem Stift
  const setzen = async (januar) => { const neu = st3.dateien.map((d) => d.pfad.endsWith("_02.pdf") ? { ...d, felder: { ...d.felder, absender: W("Probhandel Lohnbüro", true, "von dir korrigiert (vorher „Probhandel KG“)", "du") } } : januar && d.pfad.endsWith("_01.pdf") ? { ...d, felder: { ...d.felder, absender: W("Probhandel KG", true, "von dir korrigiert (vorher „Probhandel“)", "du") } } : d);
    await idb(p, "put", { ...st3, dateien: neu }); await p.evaluate(() => localStorage.removeItem("do-vorbilder-v1")); await p.reload(); await p.waitForTimeout(3000); return ((await idb(p, "get"))?.dateien || []); };
  const l5 = await setzen(false), r5 = l5.slice(3);
  soll(`Stift gegen bloß Bestätigtes: die übrigen folgen dem Stift, der Januar bleibt (${r5[0]?.felder?.absender?.wert} · ${r5[0]?.felder?.absender?.grund})`, r5.length === 9 && r5.every((d) => d.felder.absender?.wert === "Probhandel Lohnbüro" && /abrechnung_02\.pdf/.test(d.felder.absender?.grund || "")) && l5[0].felder.absender.wert === "Probhandel KG");
  // zwei verschiedene Korrekturen von Hand zur selben Personalnummer → keine gilt (nie raten)
  const r4 = (await setzen(true)).slice(3);
  soll(`zwei verschiedene Vorbilder von Hand: Absender nicht mehr sicher, Person/Bereich bleiben (${r4[0]?.felder?.absender?.grund})`, r4.length === 9 && r4.every((d) => !d.felder.absender?.sicher && /sagen Verschiedenes/.test(d.felder.absender?.grund || "") && vb(d, "betrifft") && vb(d, "kategorie")));
  await k.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); }
console.log(`Vorbild-Abgleich in der App: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
