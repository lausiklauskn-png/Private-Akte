// 2.28.130 / 0.4.46 (HS5/Klaus 19.12.2026, Tempo: in der Familienakte nach über 24 h erst 51 von 122 Scans): im Rahmen liest der Organizer
// „Schnell“ mit der Texterkennung der Hülle und eine schlecht gelesene Seite einmal mit „Genau“ der Hülle nach (DO_RAHMEN.ocrGenau) – bis 0.4.45
// gab er im Rahmen gar nicht nach (Genau las jede Seite, weil der Lauf „Genau“ erzwang). Die Lesezeit je Seite steht im Lernbericht.
// Erfundener Scan, gestellte Hülle (Schnell liefert absichtlich unsichere Wörter, Genau saubere Zeilen).
//   node tests/lesetempo-probe.mjs                         → grün
//   node tests/lesetempo-probe.mjs --wurzel <alter Stand>  → Gegenprobe (0.4.45): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".svg": "image/svg+xml", ".wasm": "application/wasm", ".onnx": "application/octet-stream", ".txt": "text/plain" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const scanPdf = (p) => p.evaluate(async () => {
  await new Promise((ok, nein) => { const t = document.createElement("script"); t.src = "vendor/pdf-lib/pdf-lib.min.js"; t.onload = ok; t.onerror = nein; document.head.appendChild(t); });
  const d = await window.PDFLib.PDFDocument.create();
  for (const [k, titel] of ["Stadtwerke Beispielstadt GmbH", "Probstädter Versicherung AG"].entries()) {
    const c = document.createElement("canvas"); c.width = 600; c.height = 840; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 600, 840); x.fillStyle = "#000"; x.font = "26px sans-serif";
    [titel, "Familie Beispiel", `Rechnung 2026-${k + 1}`, "Betrag 50,00 EUR"].forEach((t, i) => x.fillText(t, 40, 80 + i * 50));
    const png = await (await fetch(c.toDataURL("image/png"))).arrayBuffer(); const b = await d.embedPng(png); d.addPage([595, 842]).drawImage(b, { x: 0, y: 0, width: 595, height: 842 });
  }
  return [...await d.save()];
});

const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 850 } });
  await ctx.addInitScript(() => {
    window.__schnell = 0; window.__genau = 0; window.__wahl = []; window.__stapelNachlesen = true; // Messschalter des Pakets: Hybrid auch im Fenster „Stapel prüfen“
    // „Schnell“ der Hülle: 20 Zeilen, jedes Wort unsicher → die Seite gilt als schlecht gelesen; „Genau“: saubere Zeilen
    const unsicher = (t) => { const u = []; let i = 0; for (const w of t.split(" ")) { u.push({ s: i, l: w.length }); i += w.length + 1; } return u; };
    window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }),
      lesart: { lesen: () => "schnell", waehlen: (w) => window.__wahl.push(w) },
      ocr: async () => { window.__schnell++; await new Promise((r) => setTimeout(r, 30)); return Array.from({ length: 20 }, (_, i) => { const text = `Xqzv Brnkl Wqpt ${i}`; return { text, y: 5 + i * 4, x: 5, w: 60, h: 3, unsicher: unsicher(text) }; }); },
      ocrGenau: async () => { window.__genau++; await new Promise((r) => setTimeout(r, 60)); return [{ text: "Stadtwerke Beispielstadt GmbH", y: 8, x: 5, w: 60, h: 3 }, { text: "Rechnung 2026", y: 20, x: 5, w: 40, h: 3 }, { text: "Betrag 50,00 EUR", y: 30, x: 5, w: 40, h: 3 }]; } };
  });
  const p = await ctx.newPage(); const f = []; p.on("pageerror", (e) => f.push(String(e))); p.on("dialog", (d) => d.accept());
  await p.goto(basis + "#ordner");
  await p.locator("[data-dateien-eingabe]").setInputFiles({ name: "Scan.pdf", mimeType: "application/pdf", buffer: Buffer.from(await scanPdf(p)) });
  await p.waitForSelector("[data-stapel-pruefen=Wählen]", { timeout: 20000 });
  await p.locator("[data-stapel-weiter]").first().click();
  await p.waitForSelector("[data-stapel-pruefen=Trennen] [data-stapel-briefe]", { timeout: 90000 }).catch(() => {});
  const z = await p.evaluate(() => ({ schnell: window.__schnell, genau: window.__genau, probe: (window.__stapelProbe?.seiten || []).map((s) => ({ nach: !!s.nachgelesen, text: (s.zeilen || []).map((x) => x.text).join(" | ") })) }));
  soll(`Rahmen: jede Seite erst „Schnell“ der Hülle (${z.schnell}×)`, z.schnell >= 2, JSON.stringify(z));
  soll(`Rahmen: schlecht gelesene Seite einmal „Genau“ der Hülle (DO_RAHMEN.ocrGenau, ${z.genau}×) – der Text der Seite ist der genaue`, z.genau >= 1 && z.probe.some((s) => s.nach && /Stadtwerke Beispielstadt/.test(s.text)), JSON.stringify(z.probe));
  const lz = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem("do-lernzaehler-v1") || "{}").z || {}; } catch { return {}; } });
  soll(`Lernbericht-Zähler: Lesezeit je Seite „schnell“ und „genau“ gemessen (${lz["lesen.schnell.seiten"] || 0} / ${lz["lesen.genau.seiten"] || 0} Seiten)`, (lz["lesen.schnell.seiten"] || 0) >= 2 && (lz["lesen.genau.seiten"] || 0) >= 1 && (lz["lesen.schnell.ms"] || 0) > 0, JSON.stringify(lz));
  // Lernbericht: im Rahmen meldet der Organizer die Zähler an die Hülle; die Seite „Einstellungen“ mit dem Bericht hat er eigenständig –
  // dieselben Zähler dort einspielen und den Bericht erstellen
  const zaehler = await p.evaluate(() => localStorage.getItem("do-lernzaehler-v1"));
  const ctx2 = await browser.newContext({ viewport: { width: 1100, height: 850 } });
  await ctx2.addInitScript((z) => { try { if (!sessionStorage.getItem("gesetzt")) { localStorage.setItem("do-lernzaehler-v1", z); sessionStorage.setItem("gesetzt", "1"); } } catch { /* */ } }, zaehler);
  await ctx2.addInitScript(() => { try { if (localStorage.getItem("do-einst-offen-v1") === null) localStorage.setItem("do-einst-offen-v1", "lernbericht"); } catch { /* */ } }); // 0.4.52: Abschnitt der Einstellungsliste offen
  const p2 = await ctx2.newPage(); p2.on("pageerror", (e) => f.push(String(e)));
  await p2.goto(basis + "#einstellungen"); await p2.waitForSelector("[data-lernbericht-erstellen]", { timeout: 20000 }).catch(() => {});
  await p2.locator("[data-lernbericht-erstellen]").click().catch(() => {});
  await p2.waitForSelector("[data-lernbericht-text]", { timeout: 10000 }).catch(() => {});
  const text = await p2.locator("[data-lernbericht-text]").innerText().catch(() => "");
  await ctx2.close();
  let ber = null; try { ber = JSON.parse(text); } catch { /* */ }
  soll(`Lernbericht: Abschnitt „lesezeit“ mit ms je Seite (schnell ${ber?.lesezeit?.schnell?.ms_je_seite ?? "–"} ms, genau ${ber?.lesezeit?.genau?.ms_je_seite ?? "–"} ms), nicht unter den Klickwegen`, !!ber?.lesezeit?.schnell?.ms_je_seite && !!ber?.lesezeit?.genau && !Object.keys(ber?.klickwege || {}).some((k) => k.startsWith("lesen.")), `[${text.slice(0, 400)}]`);
  soll("Keine Seitenfehler", f.length === 0, f.join(" | "));
  await ctx.close();
} finally { await browser.close(); server.close(); }
console.log(`\nLesetempo im Organizer: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
