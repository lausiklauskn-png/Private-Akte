// Probe zur Release-Probe der APK (tools/native/verify-signed-install.py, HS2 10.12.2026): der Emulator sieht die App über die
// Bedienhilfe-Ansicht (uiautomator). Dort muss am Handy (360 px) nach dem Einlesen UND nach einem Neustart „Testordner (erfunden) · N“
// stehen – dieselbe Zahl. Gemessen über den Bedienhilfe-Baum von Chromium (dieselbe Engine wie die Android-WebView).
// Aufruf: node tests/release-stand-probe.mjs [--wurzel <Ordner mit app/ und testdaten/>] [--gegenprobe]
//   --gegenprobe: gegen app/ aus main 3cede34 (Unterzeile schmal ganz entfernt) – MUSS rot sein (exit 0, wenn rot).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const args = process.argv.slice(2), G = args.includes("--gegenprobe");
const WURZEL = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
const STAND = /Testordner \(erfunden\) · (\d+)(?: Dateien)?(?!\d)/; // wie STAND in verify-signed-install.py
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  const p = await ctx.newPage();
  const zahl = async () => { const a = await p.locator("body").ariaSnapshot(); const m = a.match(STAND); return m ? Number(m[1]) : null; };
  await p.goto(basis + "#ordner"); await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }); await p.waitForTimeout(1500);
  const vorher = await zahl();
  soll(`360 px: nach dem Einlesen steht die Zahl im Bedienhilfe-Baum (${vorher})`, vorher !== null && vorher > 0);
  await p.reload(); await p.waitForFunction(() => document.querySelector("[data-ordner-pfad]")?.textContent.includes("Testordner"), null, { timeout: 60000 }); await p.waitForTimeout(800);
  const nachher = await zahl();
  soll(`360 px: nach dem Neustart dieselbe Zahl (${nachher})`, nachher !== null && nachher === vorher);
  const sichtbar = await p.locator("[data-ablage] small").evaluate((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }).catch(() => false);
  soll("360 px: die Unterzeile bleibt unsichtbar (Ablage klein, A4)", !sichtbar);
  await ctx.close();
} finally { await browser.close(); server.close(); }
console.log(`${G ? "Gegenprobe" : "Probe"}: ${gruen} grün · ${rot} rot`);
if (G) { if (!rot) { console.log("Gegenprobe FEHLGESCHLAGEN: der alte Stand müsste rot sein"); process.exit(1); } process.exit(0); }
process.exit(rot ? 1 : 0);
