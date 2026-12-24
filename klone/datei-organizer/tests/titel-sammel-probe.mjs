// Probe 2.28.131 (HS5/Klaus 20.12.): Titel wandert mit („Auch n weitere so benennen?“ nach dem Umbenennen, Vorschau, Rückgängig) und Sammel-Bearbeiten
// bei Auswahl (ein Feld für alle gewählten, Vorschau alt → neu, Rückgängig). Erfundene Daten.
//   node tests/titel-sammel-probe.mjs                        → grün
//   node tests/titel-sammel-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { kernStand } from "./_kern-stand.mjs";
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
const T = (m) => `Probebank Musterstadt eG\nKontoauszug Nr. ${m}\nKontoinhaber: Erik Probemann\nIBAN DE00 0000 0000 0000 0000 00\nNeuer Saldo 1.000,00`;
const dateien = [3, 4, 5, 6].map((m) => ({ pfad: `Bank/auszug_${m}.pdf`, name: `auszug_${m}.pdf`, art: "pdf", groesse: 900 + m, geaendert: 0, stufe: 5, kopfText: T(m), volltext: T(m),
  felder: { schriftstueck: W("Kontoauszug", true, "Überschrift"), absender: W("Probebank Musterstadt eG", true, "Bank im Kopf"), datum: W(`2015-0${m}-${m === 4 || m === 6 ? "30" : "31"}`, true, "Datum"),
    kategorie: W("Finanzen & Konten", false, "Wortmodell (unsicher)"), betrifft: W("Erik Probemann", true, "Kontoinhaber"), nummern: [] } }));
const idb = (p, f, arg) => p.evaluate(({ f, arg }) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const t = r.result.transaction("kv", f === "put" ? "readwrite" : "readonly"); const s = t.objectStore("kv"); const q = f === "put" ? s.put(arg, "zustand") : s.get("zustand");
    q.onsuccess = () => { const v = q.result; r.result.close(); ok(v); }; q.onerror = () => ok(null); }; r.onerror = () => ok(null); }), { f, arg });
const namen = async (p) => ((await idb(p, "get"))?.dateien || []).map((d) => d.name);
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript((kernStand) => { try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ pruefen: true, fertig: true, arbeit: true })); localStorage.setItem("do-kern-stand-v1", kernStand); } catch { /* */ } }, kernStand(WURZEL));
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#sortieren"); await p.waitForTimeout(800);
  await idb(p, "put", { dateien, stufe: 5, verlauf: [], regeln: [], ordnerName: "Bank", quelle: "auswahl" });
  await p.reload(); await p.waitForTimeout(2500);
  // 1) Umbenennen per Stift
  await p.locator('[data-pruefliste] [data-korrigieren]').first().click();
  await p.locator("[data-name-eingabe]").fill("Kontoauszug · Santander · 03/2015");
  await p.locator("[data-feld-aendern] [data-uebernehmen]").first().click(); await p.waitForTimeout(800);
  const angebot = p.locator("[data-titel-angebot]");
  const txt = (await angebot.count()) ? await angebot.innerText() : "";
  soll(`Angebot „Auch 3 weitere so benennen?“ mit Vorschau aus deren eigenem Datum („03/2015“ → im Dateinamen „03 2015“) (${txt.replace(/\n/g, " | ").slice(0, 160)})`, /Auch 3 weitere/.test(txt) && /Kontoauszug · Santander · 04 2015/.test(txt) && /06 2015/.test(txt));
  if (await angebot.count()) { await p.locator("[data-titel-angebot-ja]").click(); await p.waitForTimeout(800); }
  let n = await namen(p);
  soll(`nach „3 umbenennen“: alle vier nach dem Muster (${n.join(" | ")})`, ["03", "04", "05", "06"].every((m) => n.includes(`Kontoauszug · Santander · ${m} 2015.pdf`)));
  if (await p.locator("[data-titel-rueckgaengig]").count()) { await p.locator("[data-titel-rueckgaengig]").click(); await p.waitForTimeout(800); }
  n = await namen(p);
  soll(`„Rückgängig“: die drei anderen heißen wieder wie vorher, der selbst umbenannte bleibt (${n.join(" | ")})`, n.includes("auszug_4.pdf") && n.includes("auszug_6.pdf") && n.includes("Kontoauszug · Santander · 03 2015.pdf"));
  // 2) Sammel-Bearbeiten: zwei wählen, Absender gemeinsam ändern
  const haken = p.locator('[data-pruefliste] [data-pruef-wahl]');
  await haken.nth(0).click(); await haken.nth(1).click();
  const knopf = p.locator("[data-sammel-knopf]");
  soll("Knopf „Gewählte 2 ändern“ bei zwei gewählten", (await knopf.count()) === 1 && /Gewählte 2 ändern/.test(await knopf.innerText().catch(() => "")));
  if (await knopf.count()) {
    await knopf.click(); await p.locator("[data-sammel-feld]").selectOption("absender"); await p.locator("[data-sammel-wert]").fill("Santander Consumer Bank AG"); await p.waitForTimeout(300);
    const vs = await p.locator("[data-sammel-vorschau]").innerText().catch(() => "");
    soll(`Vorschau alt → neu (${vs.replace(/\n/g, " | ")})`, /Probebank Musterstadt eG → Santander Consumer Bank AG/.test(vs));
    await p.locator("[data-sammel-uebernehmen]").click(); await p.waitForTimeout(800);
  }
  let L = (await idb(p, "get"))?.dateien || [];
  const santander = L.filter((d) => d.felder.absender?.wert === "Santander Consumer Bank AG");
  soll(`zwei Dateien bekommen den Absender „von dir“ (${santander.length})`, santander.length === 2 && santander.every((d) => d.felder.absender.quelle === "du"));
  if (await p.locator("[data-sammel-rueckgaengig]").count()) { await p.locator("[data-sammel-rueckgaengig]").click(); await p.waitForTimeout(800); }
  L = (await idb(p, "get"))?.dateien || [];
  soll("„Rückgängig“: alle wieder „Probebank Musterstadt eG“", L.every((d) => d.felder.absender?.wert === "Probebank Musterstadt eG"));
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e?.message || e}`); }
finally { await browser.close(); server.close(); }
console.log(`Titel wandert mit + Sammel-Bearbeiten (App): ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
