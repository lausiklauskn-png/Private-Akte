// 0.4.55 (Hinweis Workflow PDF Pro/BLP 23.12.2026): hängt „Genau“ (PaddleOCR), liest „Schnell“ dieselbe Seite, und bis zum Neustart wartet keine
// weitere Seite noch einmal. Vorher brach außerdem die Uhr der App (60 s je Foto) ab, bevor „Schnell“ einspringen konnte – die Seite blieb ohne Text.
// Das Hängen ist gestellt: der Worker des Lesekerns bekommt seine Nachrichten nie. Erfundenes Bild.
//   node tests/genau-ausfall-probe.mjs                          → grün
//   node tests/genau-ausfall-probe.mjs --gegenprobe             → Schutz aus (__genauAusfallAlt): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = process.argv.includes("--gegenprobe"), FOTOS = process.argv.includes("--fotos");
const WURZEL = fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { const p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const FRIST = 4000;
const browser = await chromium.launch();
const seite = async (art, groesse = { width: 1280, height: 800 }) => {
  const ctx = await browser.newContext({ viewport: groesse, deviceScaleFactor: FOTOS ? 2 : 1, serviceWorkers: "block" });
  await ctx.addInitScript(({ g, art, FRIST }) => {
    if (art !== "echt") window.__paddleFrist = FRIST; else { const st = window.setTimeout; window.setTimeout = (f, ms, ...r) => st(f, ms >= 50000 ? ms / 20 : ms, ...r); } // echte Fristen, 20-fach schneller
    if (g) window.__genauAusfallAlt = true; window.__auftraege = 0;
    try { localStorage.setItem("do-texterkennung", "genau"); localStorage.setItem("do-einst-offen-v1", "text"); } catch { /* */ }
    const senden = Worker.prototype.postMessage; // nur Aufträge an PaddleOCR (paddleLeser) treffen, Tesseract und Putzen unberührt
    Worker.prototype.postMessage = function (m, ...r) {
      if (!m || !m.paddleLeser) return senden.call(this, m, ...r);
      window.__auftraege++;
      if (art === "haengt" || art === "echt") return undefined;
      const einmal = art === "einmal" && window.__auftraege > 1;
      if (einmal) return senden.call(this, m, ...r);
      setTimeout(() => this.onmessage?.({ data: { paddleLeser: m.paddleLeser, id: m.id, fehler: "Seite nicht lesbar (gestellt)" } }), 20);
    };
  }, { g: G, art, FRIST });
  const p = await ctx.newPage(); p.fehler = []; p.on("pageerror", (e) => p.fehler.push(String(e)));
  await p.goto(basis + "#einstellungen"); await p.waitForFunction(() => window.__doLesen);
  p.lies = () => p.evaluate(async () => {
    const c = document.createElement("canvas"); c.width = 1100; c.height = 420; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 1100, 420); x.fillStyle = "#111"; x.font = "44px serif";
    ["Stadtwerke Beispielstadt", "Rechnung vom 12.03.2026", "Betrag 50,00 EUR"].forEach((t, i) => x.fillText(t, 60, 100 + i * 110));
    const b = new Uint8Array(await (await new Promise((ok) => c.toBlob(ok, "image/png"))).arrayBuffer()), t0 = performance.now();
    try { return { text: await window.__doLesen(b), ms: performance.now() - t0 }; } catch (e) { return { fehler: String(e.message), ms: performance.now() - t0 }; }
  });
  p.auftraege = () => p.evaluate(() => window.__auftraege);
  return p;
};
try {
  console.log("„Genau“ hängt");
  const p = await seite("haengt");
  const a = await p.lies(), b = await p.lies(), c = await p.lies();
  soll(`1. Seite: nach der Frist liest „Schnell“ dieselbe Seite (${Math.round(a.ms)} ms)`, /Beispielstadt/.test(a.text || "") && a.ms >= FRIST - 100, JSON.stringify(a));
  soll(`2. und 3. Seite warten nicht mehr (${Math.round(b.ms)} / ${Math.round(c.ms)} ms), „Genau“ wurde nur einmal gefragt (${await p.auftraege()}×)`, b.ms < FRIST && c.ms < FRIST && /Beispielstadt/.test(b.text || "") && /Beispielstadt/.test(c.text || "") && await p.auftraege() === 1, JSON.stringify([b, c]));
  soll("Einstellungen sagen es: „Genau“ ging nicht, bis zum Neustart liest „Schnell“", /ging nicht .*Bis zum Neustart der App liest „Schnell“/.test(await p.locator("[data-genau-ausfall]").first().innerText({ timeout: 3000 }).catch(() => "")));
  soll("Die Zeile „Texterkennung“ zeigt, was wirklich liest", await p.getByText("Schnell (Genau ging nicht)").count() === 1);
  soll("Die Wahl „Genau“ bleibt gespeichert", await p.evaluate(() => localStorage.getItem("do-texterkennung")) === "genau" && await p.locator("[data-ocr-wahl=genau]").isChecked());
  await p.reload(); await p.waitForFunction(() => window.__doLesen); await p.lies();
  soll("Nach dem Neustart wird „Genau“ wieder versucht", await p.auftraege() === 1);
  soll("Keine Fehler in der Seite", p.fehler.length === 0, p.fehler.join(" | "));
  await p.context().close();

  const u = await seite("echt"), t0 = await u.lies();
  soll("echte Fristen (Uhr 20-fach): die Uhr der App bricht ein Foto nicht ab, bevor „Schnell“ einspringt", /Beispielstadt/.test(t0.text || ""), JSON.stringify(t0));
  await u.context().close();

  console.log("Einzelne Fehler");
  const q = await seite("fehler"); const t1 = await q.lies(); await q.lies(); await q.lies();
  soll(`zwei Fehler hintereinander → danach „Schnell“ (${await q.auftraege()}× gefragt)`, await q.auftraege() === 2 && /Beispielstadt/.test(t1.text || ""), JSON.stringify(t1));
  await q.context().close();
  const e = await seite("einmal"); await e.lies(); const t2 = await e.lies(); const st = await e.evaluate(() => window.__lesekern);
  soll("ein einzelner Fehler schaltet „Genau“ nicht ab (die 2. Seite geht wieder an PaddleOCR)", await e.auftraege() === 2, JSON.stringify([t2, st]));
  await e.context().close();

  if (FOTOS) for (const [w, h] of [[1280, 800], [360, 740]]) { const f = await seite("haengt", { width: w, height: h }); await f.lies(); await f.waitForSelector("[data-genau-ausfall]"); await f.locator("[data-einst-texterkennung]").scrollIntoViewIfNeeded(); await f.screenshot({ path: join(WURZEL, `docs/vorschau/0.4.55/genau-ausfall-${w}x${h}.png`) }); await f.context().close(); }
} finally { await browser.close(); server.close(); }
console.log(`\n„Genau“ fällt aus: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
