// Probe Funde der unabhängigen Prüfung (17.12.2026), KI-Karte – nur erfundene Daten.
//  3b: DO_RAHMEN.leckPruefen meldet ein Leck → nichts kopiert, Grund steht da
//  4:  zwei Teile, Teil 1 ganz gelesen → kein „Fehlende nachfordern“ für den nie gesendeten Teil 2; Antwort ohne Auftragsnummer wird abgewiesen
//  5:  „Leeren“ + neue Dateien gleichen Namens → der alte Auftrag gilt nicht mehr (die alte Antwort ordnet nichts zu)
//  6:  ein von Hand (Stift) geänderter Bereich bleibt beim „Alles übernehmen“ (seit 2.28.125: nur von Hand Geändertes ist geschützt)
//   node tests/ki-funde-probe.mjs                        → grün
//   node tests/ki-funde-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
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
const txt = (name, s) => ({ name, mimeType: "text/plain", buffer: Buffer.from(s) });
const brief = (i, extra = "") => txt(`notiz_${String(i).padStart(3, "0")}.txt`, `Mitteilung Nummer ${i}${extra}\nDer Vereinsvorstand teilt mit, dass das Treffen am Donnerstag stattfindet. Bitte Bescheid geben.\nGruß der Vorstand`);
async function laden(k, dateien, rahmen) {
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles(dateien);
  await p.waitForFunction((n) => !document.querySelector("[data-ladeanzeige]") && new RegExp(`${n} Dateien|${n} im Eingang`).test(document.body.innerText), dateien.length, { timeout: 90000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(300);
  return { p, fehler };
}
const auftragAus = async (p) => (await p.evaluate(() => window.__kopiert.at(-1))) || "";
const planFuer = (text, mitNr = true) => { const nr = /⟦AUFTRAG ([^⟧]+)⟧/.exec(text)?.[1]; const k = [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
  return "```json\n" + JSON.stringify({ ...(mitNr && nr ? { auftrag: nr } : {}), plan: k.map((x) => ({ kennung: x, bereich: "Verträge & Abonnements", fristen: [], sicher: "hoch", begruendung: "Verein." })) }) + "\n```"; };
const browser = await chromium.launch();
try {
  const mkCtx = async (mitRahmen) => { const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await k.addInitScript((mr) => { window.__kopiert = []; window.open = () => null;
      try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
      try { localStorage.setItem("do-ki-weg", "kopieren"); localStorage.setItem("do-ki-rueckfragen", "aus"); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ }
      if (mr) window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), leckPruefen: (t) => /Vereinsvorstand/.test(t) ? { leck: true, grund: "Name aus der Akte gefunden (Erfundene Person)" } : { leck: false } };
    }, mitRahmen); return k; };

  console.log("3b: Leck-Prüfung der Akte vor dem Kopieren");
  { const k = await mkCtx(true); const { p } = await laden(k, [brief(1), brief(2), brief(3)]);
    for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(500);
    const n = await p.evaluate(() => window.__kopiert.length), info = await p.locator("[data-ki-info]").innerText().catch(() => "");
    soll(`Akte meldet Leck → nichts kopiert, Grund steht da („${info.slice(0, 70)}“)`, n === 0 && /Nicht gesendet: Name aus der Akte/.test(info));
    await k.close(); }

  console.log("4: zwei Teile – Nachfordern nur für den gelesenen Teil, Antwort ohne Auftragsnummer abgewiesen");
  { const k = await mkCtx(false); const { p, fehler } = await laden(k, Array.from({ length: 60 }, (_, i) => brief(i + 1, ` Akte ${i + 1}`)));
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 90000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const a1 = await auftragAus(p);
    await p.locator("[data-ki-antwort]").fill(planFuer(a1)).catch(() => {}); await p.locator("[data-ki-lesen]").click().catch(() => {}); await p.waitForTimeout(500);
    const teil = await p.locator("[data-ki-teil]").innerText().catch(() => "");
    soll(`Nach Teil 1 steht Teil 2 an („${teil.slice(0, 40)}“), kein „Fehlende nachfordern“`, /Auftrag 2 von 2/.test(teil) && await p.locator("[data-ki-nachfordern]").count() === 0);
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const a2 = await auftragAus(p);
    await p.locator("[data-ki-antwort]").fill(planFuer(a2, false)).catch(() => {}); await p.locator("[data-ki-lesen]").click().catch(() => {}); await p.waitForTimeout(500);
    const txt2 = await p.locator("[data-ki-sortieren]").innerText().catch(() => "");
    soll("Antwort ohne Auftragsnummer (mehrere Teile) wird abgewiesen", /fehlt die Auftragsnummer/.test(txt2));
    soll("keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 2).join(" | "));
    await k.close(); }

  console.log("5: Leeren + neue Dateien gleichen Namens → alter Auftrag gilt nicht");
  { const k = await mkCtx(false); const { p } = await laden(k, [brief(1), brief(2), brief(3)]);
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const alt = await auftragAus(p);
    await p.evaluate(() => { location.hash = "akte"; }); await p.waitForSelector("[data-leeren-knopf]", { timeout: 8000 }).catch(() => {});
    await p.locator("[data-leeren-knopf]").click().catch(() => {}); await p.waitForTimeout(800);
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
    await p.locator("[data-dateien-eingabe]").setInputFiles([brief(1, " – neue Fassung mit deutlich mehr Text"), brief(2, " – neue Fassung mit deutlich mehr Text"), brief(3, " – neue Fassung mit deutlich mehr Text")]);
    await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /3 Dateien|3 im Eingang/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
    await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
    const feld = p.locator("[data-ki-antwort]");
    let zeilen = 0;
    if (await feld.count()) { await feld.fill(planFuer(alt)); await p.locator("[data-ki-lesen]").click().catch(() => {}); await p.waitForTimeout(500); zeilen = await p.locator("[data-ki-zeile]").count(); }
    soll(`Die alte Antwort ordnet den neuen Dateien nichts zu (${zeilen} Zeilen)`, zeilen === 0);
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForTimeout(800);
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const neuT = await auftragAus(p);
    soll("Neuer Auftrag hat eine neue Nummer", !!neuT && /⟦AUFTRAG/.test(neuT) && /⟦AUFTRAG ([^⟧]+)⟧/.exec(neuT)?.[1] !== /⟦AUFTRAG ([^⟧]+)⟧/.exec(alt)?.[1]);
    await k.close(); }

  console.log("6: von dir bestätigter Bereich bleibt beim Übernehmen");
  { const k = await mkCtx(false); const { p } = await laden(k, [brief(1), brief(2), brief(3)]);
    await p.waitForTimeout(1500); // gemerkter Stand ist geschrieben (die App speichert verzögert)
    await p.goto(basis + "version.json"); await p.waitForTimeout(600);
    await p.evaluate(async () => { await new Promise((ok, nein) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onerror = nein; r.onsuccess = () => {
      const db = r.result, t = db.transaction("kv", "readwrite"), st = t.objectStore("kv"), g = st.get("zustand");
      g.onsuccess = () => { const z = g.result; z.dateien = z.dateien.map((d) => /notiz_001/.test(d.pfad) ? { ...d, felder: { ...d.felder, kategorie: { wert: "Haus & Wohnung", sicher: true, grund: "von dir korrigiert (vorher „Unklar“)", quelle: "du" } }, bestaetigt: { ...(d.bestaetigt || {}), kategorie: true } } : d); st.put(z, "zustand"); };
      t.oncomplete = () => { db.close(); ok(); }; t.onerror = nein; }; }); });
    await p.goto(basis + "#sortieren"); await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(800);
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const a = await auftragAus(p);
    await p.locator("[data-ki-antwort]").fill(planFuer(a)).catch(() => {}); await p.locator("[data-ki-lesen]").click().catch(() => {}); await p.waitForTimeout(400);
    await p.locator("[data-ki-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(900);
    await p.waitForTimeout(800);
    const kat2 = await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const g = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); g.onsuccess = () => ok((g.result.dateien.find((d) => /notiz_001/.test(d.pfad)) || {}).felder?.kategorie || null); }; }));
    soll(`Bereich „Haus & Wohnung“ (von dir) bleibt (${kat2?.wert} · ${kat2?.quelle}; Zeilen im Plan: ${await p.locator("[data-ki-zeile]").count()})`, kat2?.wert === "Haus & Wohnung");
    await k.close(); }
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); }
console.log(`KI-Funde: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
