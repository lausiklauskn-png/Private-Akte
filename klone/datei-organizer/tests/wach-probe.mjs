// Probe Nachtlauf wach und große Dateien (0.4.44 Punkt 4/5, HS3/Klaus 16.12.) gegen die gebaute App. Nur erfundene Dateien (Testordner).
//  · EIN Motorlauf über den ganzen Ordner (Paket 122: Datei erst bei Bedarf, vorStapel/nachStapel)
//  · im Rahmen hält die Hülle das Gerät wach (DO_RAHMEN.wach wird gestartet) – die FA-Hülle hat keinen eigenen Dienst des Organizers
//  · Stillstand (kein Herzschlag) → Knopf „Keine Bewegung – diese Datei überspringen“; solange Herzschläge kommen, kein Knopf; danach lädt die Seite neu, der Lauf macht weiter, die Datei steht ungetrennt mit „später prüfen“ in der Liste
//  · eine Datei, die zweimal hing, wird beim nächsten Start nicht mehr gelesen („zweimal ohne Fortschritt – einzeln prüfen“)
//   node tests/wach-probe.mjs                      → grün
//   node tests/wach-probe.mjs --wurzel <alter Stand> → Gegenprobe (vor Punkt 4/5): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readdirSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0; const roteNamen = [];
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; roteNamen.push(name); console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };

const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) { if (!FOTOS) return; for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(250);
  await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); } await p.setViewportSize({ width: 1280, height: 860 }); }
const browser = await chromium.launch();
const stand = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "{}"));
async function testordner(p) {
  await p.goto(basis + "#ordner"); await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /Dateien im Eingang/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
}
try {
  console.log("Im Rahmen: die Hülle hält das Gerät wach");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await ctx.addInitScript(() => { window.__wach = { start: 0, update: 0, stop: 0 };
    window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), wach: async () => ({ start: async () => { window.__wach.start++; }, update: async () => { window.__wach.update++; }, stop: async () => { window.__wach.stop++; } }) }; });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await testordner(p);
  await p.locator("[data-nachtlauf-starten]:visible").first().click();
  // über den ersten Schub (6 PDF) hinaus: die Hülle bleibt EINMAL gestartet, kein Stopp dazwischen (vorher stoppte jeder Schub und jeder Stapel)
  await p.waitForFunction(() => Number((document.querySelector('[data-nachtlauf="laeuft"]')?.textContent || "").match(/PDF (\d+) von/)?.[1] || 0) >= 9, null, { timeout: 180000 }).catch(() => {});
  const w = await p.evaluate(() => ({ ...window.__wach }));
  // Paket 122 (HS4 16.12.): EIN Motorlauf über den ganzen Ordner – der Motor kennt alle offenen PDFs (vorher je Schub nur 1 bzw. 6)
  { const m = await p.evaluate(() => JSON.parse(localStorage.getItem("do-motor-v1") || "{}"));
    soll(`Ein Motorlauf über den ganzen Ordner (Motor zählt ${m.gesamt} Stapel, steht bei ${m.nr})`, (m.gesamt || 0) >= 9 && (m.nr || 0) >= 2); }
  soll(`DO_RAHMEN.wach einmal gestartet und über die Schübe gehalten, kein Stopp mitten im Lauf (bei PDF ≥ 9: ${JSON.stringify(w)})`, w.start === 1 && w.stop === 0);

  console.log("Eine Datei, die zweimal hing, und eine übersprungene werden nicht mehr gelesen");
  await p.locator("[data-nacht-anhalten]").click().catch(() => {});
  await p.waitForSelector('[data-nachtlauf="angehalten"], [data-nachtlauf="fertig"]', { timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(500);
  const w2 = await p.evaluate(() => ({ ...window.__wach }));
  soll(`Nach dem Anhalten gibt der Organizer das Wachhalten wieder frei (${JSON.stringify(w2)})`, w2.start === w2.stop && w2.stop >= 1);
  const s0 = await stand(p);
  const pdfs = (await p.evaluate(() => [...new Set([...document.querySelectorAll("[data-ordner-zeile], [title]")].map((x) => x.getAttribute("title") || ""))])).length; void pdfs;
  // zwei noch nicht erledigte PDF aus dem Testordner: Pfade wie die erledigten (gleiche Schreibweise)
  const muster = (s0.erledigt || [])[0] || "";
  const vorn = muster.includes("/") ? muster.slice(0, muster.indexOf("/") + 1) : "";
  const kandidaten = ["Durcheinander/Prospekt_2.pdf", "Durcheinander/Kuendigung_Fitness.pdf"].map((x) => (vorn && !x.startsWith(vorn) && muster.split("/").length > 2 ? vorn : "") + x);
  const [a, b] = kandidaten.filter((x) => !(s0.erledigt || []).includes(x));
  await p.evaluate(([a, b]) => { const x = JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "{}"); localStorage.setItem("do-nachtlauf-v1", JSON.stringify({ ...x, spaeter: [a], haengt: { [b]: 2 } })); }, [a, b]);
  await p.goto(basis + "version.json"); await p.evaluate(([v, a, b]) => localStorage.setItem("do-nachtlauf-v1", JSON.stringify({ ...v, spaeter: [a], haengt: { [b]: 2 } })), [s0, a, b]);
  await p.goto(basis + "#ordner"); await p.waitForTimeout(1500);
  await p.locator("[data-nachtlauf-starten]:visible").first().click().catch(() => {});
  await p.waitForFunction(([a, b]) => { const s = JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "{}"); return (s.erledigt || []).includes(a) && (s.erledigt || []).includes(b); }, [a, b], { timeout: 60000 }).catch(() => {});
  const s1 = await stand(p);
  const gr = await p.evaluate(() => JSON.parse(localStorage.getItem("do-pruefgruende-v1") || "{}"));
  soll(`Übersprungene Datei: erledigt, ungetrennt in der Liste, Grund „später prüfen“ (${a}: ${JSON.stringify(gr[a] || null)})`, (s1.erledigt || []).includes(a) && (s1.pfade || []).includes(a) && /später prüfen/.test((gr[a] || []).join(" ")));
  soll(`Zweimal gehangene Datei: nicht mehr gelesen, „zweimal ohne Fortschritt – einzeln prüfen“ (${b}: ${JSON.stringify(gr[b] || null)})`, (s1.erledigt || []).includes(b) && /zweimal ohne Fortschritt – einzeln prüfen/.test((gr[b] || []).join(" ")));
  await p.locator("[data-nacht-anhalten]").click().catch(() => {});
  await p.waitForSelector('[data-nachtlauf="angehalten"], [data-nachtlauf="fertig"]', { timeout: 90000 }).catch(() => {});
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await ctx.close();

  console.log("Stillstand → „Keine Bewegung – diese Datei überspringen“ → neu laden, weiter mit der nächsten Datei");
  const c2 = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await c2.addInitScript(() => { window.__stapelHaengtAb = 2500; window.__stapelLangAb = 1500; });
  const q = await c2.newPage(); q.setDefaultTimeout(8000); q.on("dialog", (d) => void d.accept());
  await testordner(q);
  // echter Stillstand: eine Datei antwortet erst nach 25 s (wie der große Scan am Tablet)
  let gestaut = 0; await q.route(/scan_0008\.pdf/, async (r) => { if (gestaut++ === 0) await new Promise((ok) => setTimeout(ok, 25000)); await r.continue().catch(() => {}); });
  await q.locator("[data-nachtlauf-starten]:visible").first().click();
  // Herzschlag statt neuer Seite (HS4 16.12.): solange die Arbeit sich meldet, ist es kein Stillstand – auch wenn keine neue Seite kommt
  await q.waitForFunction(() => /scan_0008\.pdf$/.test(JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "{}").aktuellPfad || ""), null, { timeout: 90000 }).catch(() => {});
  await q.evaluate(() => { window.__probeSchlag = setInterval(() => window.__doHerzschlag?.(), 800); });
  await q.waitForTimeout(7000);
  soll("Mit Herzschlag (7 s ohne neue Seite, Grenze 2,5 s): kein „Keine Bewegung“", await q.locator("[data-nacht-ueberspringen]").count() === 0);
  { const ph = (await q.locator('[data-nachtlauf="laeuft"] [data-stapel-phase]').first().textContent().catch(() => "")) || "";
    soll(`Langer Schritt mit Herzschlag: die Zeile sagt, was gerade passiert („${ph}“)`, /… \(seit \d+ (s|min)\)/.test(ph) && !/hängt/.test(ph)); }
  await q.evaluate(() => clearInterval(window.__probeSchlag));
  const knopf = await q.waitForSelector("[data-nacht-ueberspringen]", { timeout: 90000 }).catch(() => null);
  soll("Ohne Herzschlag steht „Keine Bewegung – diese Datei überspringen“ in der Laufzeile", !!knopf && ((await knopf.textContent()) || "").trim() === "Keine Bewegung – diese Datei überspringen");
  // HS4 16.12.: Knopf, Laufzeile und Nummer nennen dieselbe Datei (Foto w1: Zeile „PDF 60 · scan_0002.pdf“, Knopf „scan_0008.pdf“)
  { const zeile = await q.evaluate(() => [...document.querySelectorAll('[data-nachtlauf="laeuft"] > span')].map((x) => x.textContent || "").find((t) => /PDF \d+ von/.test(t)) || "").catch(() => "") || "";
    const knopfName = (await q.locator("[data-nacht-ueberspringen]").getAttribute("data-datei").catch(() => "")) || "";
    const nr = Number(zeile.match(/PDF (\d+) von/)?.[1] || 0), zeileName = zeile.split(" · ").pop()?.trim() || "";
    const alle = []; const lauf = (d, r) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name), rel = r ? `${r}/${e.name}` : e.name;
      if (e.isDirectory()) lauf(p, rel); else if (/\.pdf$/i.test(e.name)) alle.push(`Eingang/${rel}`); } };
    lauf(join(WURZEL, "testdaten", "Eingang"), ""); alle.sort((a, b) => a.localeCompare(b, "de", { numeric: true }));
    const soll_nr = alle.findIndex((p) => p.endsWith(`/${knopfName}`)) + 1;
    soll(`Knopf = Laufzeile = Nummer (Knopf „${knopfName}“, Zeile „${zeile.slice(0, 70)}“, Nummer ${nr}, erwartet ${soll_nr})`, !!knopfName && knopfName === zeileName && /scan_0008\.pdf$/.test(knopfName) && nr === soll_nr); }
  await foto(q, "w1-ueberspringen", "[data-nachtlauf]");
  const vorher = await stand(q);
  if (knopf) { await Promise.all([q.waitForEvent("load", { timeout: 20000 }).catch(() => {}), knopf.click()]); }
  await q.waitForSelector('[data-nachtlauf="laeuft"], [data-nachtlauf="startet"]', { timeout: 30000 }).catch(() => {});
  const nachher = await stand(q);
  soll(`Genau die hängende Datei steht unter „später“ (${vorher.aktuellPfad} → ${JSON.stringify(nachher.spaeter)})`, /scan_0008\.pdf$/.test(vorher.aktuellPfad || "") && (nachher.spaeter || []).includes(vorher.aktuellPfad));
  soll("Nach dem Neuladen läuft es von selbst weiter", await q.locator('[data-nachtlauf="laeuft"], [data-nachtlauf="startet"]').count() === 1);
  await q.waitForFunction((pf) => (JSON.parse(localStorage.getItem("do-nachtlauf-v1") || "{}").erledigt || []).includes(pf), vorher.aktuellPfad, { timeout: 60000 }).catch(() => {});
  soll("Die übersprungene Datei ist danach erledigt (ungetrennt in der Liste)", ((await stand(q)).erledigt || []).includes(vorher.aktuellPfad));
  soll(`„hängt?“ wird je Datei gezählt (${Object.keys(nachher.haengt || {}).length} Dateien gezählt)`, Object.values(nachher.haengt || {}).some((n) => n >= 1));
  await q.locator("[data-nacht-anhalten]").click().catch(() => {});
  await c2.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
console.log(`\nWach und große Dateien: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
