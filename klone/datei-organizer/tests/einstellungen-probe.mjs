// Probe 0.4.54 (HS5 22.12.2026): Einstellungen als eine Liste mit Zustand. Nur erfundene Daten.
//   node tests/einstellungen-probe.mjs [--fotos] → grün · --app <alter Stand> → Gegenprobe ROT (exit 1)
import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url)), arg = (n) => process.argv.includes(n), APP = arg("--app") ? process.argv[process.argv.indexOf("--app") + 1] : HIER, FOTOS = arg("--fotos") && join(HIER, "docs/vorschau/0.4.54");
if (FOTOS) await mkdir(FOTOS, { recursive: true });
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(APP, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end("leer"); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok)); const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`  ✓ ${n}`); } else { rot++; console.log(`  ✗ ROT: ${n}${m ? ` – ${m}` : ""}`); } };
const browser = await chromium.launch();
/** App mit Ordner und Tresor (Android nachgestellt) */
const HUELLE = () => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: { gemerkt: async () => ({ ordner: [] }), wiederOeffnen: async () => ({ token: "t", name: "SD-Karte" }), arbeitsordner: async () => ({ pfad: "x" }), ordnerWaehlen: async () => ({ cancelled: true }) }, DoTresor: { senden: async () => ({ entryId: "x" }), zustand: async () => ({ status: "gesperrt", ort: "SD-Karte" }) } } }; };
try {
  for (const [breite, hoehe] of [[1280, 800], [360, 740]]) {
    const k = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: FOTOS ? 2 : 1 }); await k.addInitScript(HUELLE); const p = await k.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => soll(`Fehler: ${String(e).slice(0, 120)}`, false));
    await p.goto(basis + "#einstellungen"); await p.waitForSelector("[data-einst-texterkennung]", { state: "attached" }); await p.waitForTimeout(500); const w = `${breite}×${hoehe}: `;
    const namen = await p.locator("[data-einst-knopf]").evaluateAll((l) => l.map((x) => x.dataset.einstKnopf)); soll(`${w}eine Liste, sieben Abschnitte (${namen.join(", ")})`, namen.length === 7);
    soll(`${w}offen ist nur, was fehlt: Arbeitsplatz`, (await p.locator('[data-einst-knopf][aria-expanded="true"]').count()) === 1 && await p.locator("[data-arbeit-waehlen]").isVisible());
    const hoch = await p.locator("[data-einst-knopf]").evaluateAll((l) => l.map((x) => x.getBoundingClientRect().height)); soll(`${w}jede Zeile 36 px, ganze Liste ohne Scrollen`, hoch.every((h) => Math.abs(h - 36) < 1) && await p.evaluate((h) => [...document.querySelectorAll("[data-einst-knopf]")].at(-1).getBoundingClientRect().bottom <= h, hoehe) && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (FOTOS) await p.screenshot({ path: `${FOTOS}/einstellungen-${breite}x${hoehe}.png` });
    const st = (id) => p.locator(`[data-einst-knopf="${id}"] [data-einst-stand]`).innerText(); soll(`${w}Zustand je Zeile (Backup „${await st("backup")}“, Tresor „${await st("tresor")}“, Texterkennung „${await st("text")}“)`, (await st("backup")) === "einrichten?" && (await st("tresor")) === "gesperrt" && (await st("text")) === "Schnell");
    soll(`${w}Offenes rot, eine Wahl nie grün`, (await p.locator('[data-einst-knopf="backup"] [data-einst-stand="offen"]').count()) === 1 && (await p.locator('[data-einst-knopf="text"] [data-einst-stand="wahl"]').count()) === 1);
    await p.locator('[data-einst-knopf="text"]').click(); soll(`${w}Tipp öffnet einen und schließt den anderen`, await p.locator("[data-ocr-wahl=genau]").isVisible() && !(await p.locator("[data-arbeit-waehlen]").isVisible()));
    await p.locator("[data-ocr-wahl=genau]").check(); await p.waitForTimeout(200); soll(`${w}Zustand zieht gleich nach („${await st("text")}“)`, (await st("text")) === "Genau"); if (FOTOS) await p.screenshot({ path: `${FOTOS}/einstellungen-offen-${breite}x${hoehe}.png` });
    await p.locator('[data-einst-knopf="backup"]').click(); await p.locator("[data-backup-einrichten]").click().catch(() => {}); await p.locator("[data-backup-pw]").fill("Halb getippt"); await p.locator('[data-einst-knopf="ki"]').click(); await p.locator('[data-einst-knopf="backup"]').click(); soll(`${w}halb Getipptes übersteht Zu- und Aufklappen`, (await p.locator("[data-backup-pw]").inputValue()) === "Halb getippt");
    if (FOTOS) await p.screenshot({ path: `${FOTOS}/einstellungen-backup-${breite}x${hoehe}.png` });
    await p.reload(); await p.waitForSelector("[data-einst-knopf]"); soll(`${w}der offene Abschnitt ist gemerkt`, (await p.locator('[data-einst-knopf="backup"]').getAttribute("aria-expanded")) === "true");
    await k.close();
  }
} catch (e) { soll(`abgebrochen: ${String(e.message || e).split("\n")[0]}`, false); }
await browser.close(); server.close(); console.log(`Einstellungen: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
