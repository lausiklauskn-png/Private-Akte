// Probe 2.28.131 (HS5/Klaus 20.12.): Personen werden in der Akte nachgetragen – ändert sich `DO_RAHMEN.personenStand` (Ereignis „do-rahmen-personen“),
// ordnet die App neu ein: offene Felder bekommen die Person aus der Akte, Bestätigtes und Stift bleiben, ein Widerspruch über eine Nummer steht auf
// „bitte prüfen“ (Haken verfällt); der Knopf „Neu einordnen“ macht dasselbe von Hand. Erfundene Daten.
//   node tests/personen-neu-probe.mjs                        → grün
//   node tests/personen-neu-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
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
const BRIEF = (nr) => `Beispiel BKK · Postfach 1 · 01234 Probstadt\nFamilie Probe\nLindenweg 4\n12345 Beispielstadt\n\nIhre Versicherung – Mitgliedsnummer ${nr}\nSehr geehrte Damen und Herren,\nanbei Ihre Bescheinigung.`;
const FP = ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"];
const fp = (d) => FP.map((k) => d.felder[k]?.wert ?? "").join("\u241f");
const fpNeu = (d) => FP.map((k) => (d.felder[k]?.wert ?? "") + (/^bitte prüfen/.test(d.felder[k]?.grund || "") ? "\u2047" : "")).join("\u241f");
const basisFelder = (i) => ({ schriftstueck: W("Bescheinigung", true, "Überschrift"), datum: W(`2026-03-0${i}`, true, "Datum"), absender: W("Beispiel BKK", true, "Briefkopf"),
  kategorie: W("Gesundheit & Pflege", true, "von dir bestätigt", "du"), frist: W("keine", true, "keine Frist"), betrag: undefined, nummern: [{ art: "Mitgliedsnummer", wert: `A${String(i).repeat(9)}` }] });
const dateien = [1, 2, 3].map((i) => ({ pfad: `BKK/brief_${i}.pdf`, name: `brief_${i}.pdf`, art: "pdf", groesse: 1000 + i, geaendert: 0, stufe: 5, kopfText: BRIEF(`A${String(i).repeat(9)}`), volltext: BRIEF(`A${String(i).repeat(9)}`), felder: basisFelder(i) }));
dateien[0].felder.betrifft = W("Ole Probe", true, "von dir bestätigt", "du"); dateien[0].bestaetigt = { betrifft: true, kategorie: true }; dateien[0].haken = true; dateien[0].hakenFp = fp(dateien[0]);
dateien[1].felder.betrifft = W("unbekannt", false, "keine Anrede");
dateien[2].felder.betrifft = W("Ole Probe", true, "von dir korrigiert (vorher „Familie Probe“)", "du");
const idb = (p, f, arg) => p.evaluate(({ f, arg }) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const t = r.result.transaction("kv", f === "put" ? "readwrite" : "readonly"); const s = t.objectStore("kv"); const q = f === "put" ? s.put(arg, "zustand") : s.get("zustand");
    q.onsuccess = () => { const v = q.result; r.result.close(); ok(v); }; q.onerror = () => ok(null); }; r.onerror = () => ok(null); }), { f, arg });
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await k.addInitScript(() => {
    if (sessionStorage.getItem("__stand") == null) sessionStorage.setItem("__stand", "1");
    window.DO_RAHMEN = { name: "Familienakte", uebergeben: async (p) => ({ ok: true, je: p.dateien.map((d) => ({ pfad: d.pfad, stand: "angenommen" })) }),
      personenStand: () => sessionStorage.getItem("__stand"),
      personImText: (t) => { const a = sessionStorage.getItem("__akte"); return a && /Mitgliedsnummer A\d{9}/.test(t) ? { id: "p", name: a, treffer: ["nummer"], sicher: true } : null; },
      haushalt: () => ({ name: "Probe", personen: [] }) };
  });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#sortieren"); await p.waitForTimeout(800);
  await idb(p, "put", { dateien, stufe: 5, verlauf: [], regeln: [], ordnerName: "BKK", quelle: "auswahl" });
  await p.reload(); await p.waitForTimeout(3000);
  let L = (await idb(p, "get"))?.dateien || [];
  soll(`Ausgang: Brief 1 bestätigt (Ole), Brief 2 offen (${L[1]?.felder?.betrifft?.wert})`, L[0]?.felder?.betrifft?.wert === "Ole Probe" && L[0]?.haken === true && L[1]?.felder?.betrifft?.wert === "unbekannt");
  // Klaus trägt in der Akte die Person mit der Mitgliedsnummer nach – Stand ändert sich, Ereignis kommt
  await p.evaluate(() => { sessionStorage.setItem("__akte", "Mara Probe"); sessionStorage.setItem("__stand", "2"); dispatchEvent(new Event("do-rahmen-personen")); });
  await p.waitForTimeout(3000);
  L = (await idb(p, "get"))?.dateien || [];
  const b = (i) => L[i]?.felder?.betrifft;
  soll(`offener Brief 2 bekommt die Person aus der Akte (${b(1)?.wert}, ${b(1)?.grund})`, b(1)?.wert === "Mara Probe" && b(1)?.sicher === true);
  soll(`bestätigter Brief 1: Wert bleibt, „bitte prüfen“ mit beiden Namen (${b(0)?.grund})`, b(0)?.wert === "Ole Probe" && /^bitte prüfen/.test(b(0)?.grund || "") && /Mara Probe/.test(b(0)?.grund || ""));
  soll("…und sein Haken verfällt (geht nicht still in die Akte)", !(L[0]?.haken === true && L[0]?.hakenFp === fpNeu(L[0])));
  soll(`per Stift gesetzter Brief 3: Wert bleibt, „bitte prüfen“ (${b(2)?.grund})`, b(2)?.wert === "Ole Probe" && /^bitte prüfen/.test(b(2)?.grund || ""));
  soll("Meldung nennt den Grund (Personen in der Akte geändert)", /Personen in der Akte geändert/.test(await p.locator("body").innerText()));
  // von Hand: die Akte sagt jetzt etwas anderes – „Neu einordnen“ rechnet die automatisch gesetzte Person neu
  await p.evaluate(() => { sessionStorage.setItem("__akte", "Lina Probe"); });
  const knopf = p.locator("[data-neu-einordnen]");
  soll("Knopf „Neu einordnen“ ist da", await knopf.count() === 1);
  if (await knopf.count()) { await knopf.click(); await p.waitForTimeout(2500); }
  L = (await idb(p, "get"))?.dateien || [];
  soll(`„Neu einordnen“ von Hand: Brief 2 jetzt „Lina Probe“ (${b(1)?.wert})`, b(1)?.wert === "Lina Probe");
  soll("Stift-Wert von Brief 3 bleibt", b(2)?.wert === "Ole Probe" && b(2)?.quelle === "du");
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e?.message || e}`); }
finally { await browser.close(); server.close(); }
console.log(`Personen neu einordnen (App): ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
