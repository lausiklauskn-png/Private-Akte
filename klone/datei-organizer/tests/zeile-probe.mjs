// Probe Sortieren-Zeile (A3) und Finden (A4), Klaus 10.12.2026: Liste kompakt (keine Extrazeilen), Namen „Anfang…Ende“, „Name ändern“
// und „Mit KI einordnen“ erst im Stift-Bereich, geänderter Name = Titel bei der Übergabe; „Finden“ ohne Rücksprung, Ablage klein.
// Aufruf: node tests/zeile-probe.mjs [--wurzel <Ordner mit app/ und testdaten/>] [--gegenprobe]
//   --gegenprobe: gegen den alten Stand (CI: app/ aus main 79f3e8a) – die A3/A4-Prüfungen MÜSSEN rot sein (exit 0, wenn rot).
import { fertigUndZurAkte } from "./_fertig.mjs";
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
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const versuch = async (f) => { try { return await f(); } catch { return null; } };
const browser = await chromium.launch();
try {
  { const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } });
    await ctx.addInitScript(() => { window.__paket = null; window.DO_RAHMEN = { name: "Private Akte", uebergeben: async (p) => { window.__paket = { namen: p.dateien.map((d) => d.datei.name), index: JSON.parse(p.index).dateien.map((d) => d.name) }; return { ok: true }; } }; });
    const p = await ctx.newPage(); const f = []; p.on("pageerror", (e) => f.push(String(e))); p.on("dialog", (d) => d.accept());
    await p.goto(basis + "#ordner"); await p.locator("[data-testordner]").click();
    await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }); await p.waitForTimeout(600);
    await p.evaluate(() => { location.hash = "sortieren"; });
    for (let i = 0; i < 4; i++) { const k = p.locator("[data-naechstes]"); if (await k.count() && await k.isEnabled()) { await k.click(); await p.waitForTimeout(300); } }
    const hoehen = await p.locator("[data-pruef]").evaluateAll((l) => l.map((e) => e.getBoundingClientRect().height));
    soll(`A3: Liste kompakt bei 360 px – jede Zeile höchstens 64 px (höchste ${Math.round(Math.max(...hoehen))})`, hoehen.length > 5 && Math.max(...hoehen) <= 64);
    soll("A3: in der Liste keine Extrazeilen „Name ändern“/„Mit KI“", await p.locator("[data-name-aendern], [data-ki-je-zeile]").count() === 0);
    const enden = await p.locator("[data-pruef] .mitte-ende, [data-sicher] .mitte-ende").allInnerTexts(); soll(`A3: lange Namen als Anfang…Ende, seit 0.4.61 ohne Endung (${enden.length})`, enden.length > 0 && !enden.some((x) => /\.(?:pdf|jpg|txt|docx|eml)$/i.test(x)));
    const s1 = p.locator("[data-sicher]").first(); const pfad = await s1.getAttribute("data-sicher");
    await versuch(() => s1.locator("[data-stift]").click({ timeout: 5000 }));
    // 2.28.121 (HS2 B7): Name und Feld in EINEM Formular mit EINEM Knopf
    soll("A3: Stift öffnet Name (Titel) und „Mit KI einordnen“", await s1.locator("[data-name-eingabe]").count() === 1 && await s1.locator("[data-ki-je-zeile]").count() === 1);
    await versuch(async () => { await s1.locator("[data-name-eingabe]").fill("Probe-Titel Mietvertrag"); await s1.locator("[data-name-ok]").click(); });
    soll("A3: neuer Name steht an der Zeile", /Probe-Titel Mietvertrag/.test(await p.locator(`[data-sicher="${pfad}"] strong`).getAttribute("title").catch(() => "") || ""));
    const p1 = p.locator("[data-pruef]").first();
    await versuch(async () => { await p1.locator("[aria-label='Ändern']").click({ timeout: 5000 }); await p1.locator("[data-ki-je-zeile]").click({ timeout: 5000 }); });
    soll("A3: „Mit KI einordnen“ wählt genau diese Datei in der KI-Karte", await p.locator("[data-ki-nur]").count() === 1);
    await fertigUndZurAkte(p); await p.waitForSelector("[data-uebergeben]");
    await p.locator("[data-uebergeben]").click(); await p.waitForFunction(() => window.__paket, null, { timeout: 60000 }).catch(() => {});
    const pk = await p.evaluate(() => window.__paket);
    soll("A3: geänderter Name = Titel bei der Übergabe (Dateiname und Index)", !!pk && pk.namen.some((n) => /^Probe-Titel Mietvertrag\.\w+$/.test(n)) && pk.index.some((n) => /^Probe-Titel Mietvertrag/.test(n)));
    soll("keine Fehler in der Seite", f.length === 0, f.join(" | "));
    await ctx.close(); }
  { const ctx = await browser.newContext({ viewport: { width: 360, height: 780 } }); const p = await ctx.newPage();
    await p.goto(basis + "#finden"); await p.waitForTimeout(500);
    soll("A4: Finden leer – Ablage gleich hier, kein Knopf zurück zu „Ordner“", await p.locator("[data-finden-leer] [data-finden-ablage]").count() === 1 && !/Ordner wählen/.test(await p.locator("main").innerText()));
    const h = await p.locator("[data-finden-ablage]").boundingBox().catch(() => null);
    soll(`A4: leerer Ablage-Kasten klein (${h ? Math.round(h.height) : "–"} px), nichts über den Rand`, !!h && h.height <= 90 && await p.evaluate(() => document.documentElement.scrollWidth <= 360));
    await versuch(() => p.locator("[data-finden-datei-wahl]").setInputFiles({ name: "Brief.txt", mimeType: "text/plain", buffer: Buffer.from("Stadtwerke Beispielstadt GmbH\nRechnung 2026\nBetrag 50,00 EUR") }, { timeout: 5000 }));
    await p.waitForFunction(() => !document.querySelector("[data-finden-leer]"), null, { timeout: 30000 }).catch(() => {});
    soll("A4: Datei geholt, man bleibt auf „Finden“", await p.evaluate(() => location.hash) === "#finden" && await p.locator("[data-finden-leer]").count() === 0 && await p.locator(".datei-zeile, [data-datei]").count() > 0);
    await p.goto(basis + "#ordner"); const o = await p.locator("[data-ablage]").boundingBox();
    soll(`A4: Ablage auf „Ordner“ leer klein (${Math.round(o.height)} px)`, o.height <= 90);
    await ctx.close(); }
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT`); process.exit(rot >= 6 ? 0 : 1); }
console.log(`Sortieren-Zeile und Finden: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
