// Probe Listen (0.4.44 Punkt 6, Klaus 16.12.): lange Listen scrollen in ihrem Kasten, keine „Alle n zeigen“ ohne Rückweg, Kopfzeile bleibt;
//   node tests/listen-probe.mjs                      → grün
//   node tests/listen-probe.mjs --wurzel <alter Stand> → Gegenprobe (vor Punkt 6): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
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
// im Lauf keine Unterzeile „Noch nicht gesiebt.“ je Zeile und kein großer Überblick.
const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) { if (!FOTOS) return; for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(250);
  await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); } await p.setViewportSize({ width: 1280, height: 800 }); }
const kasten = (p, name) => p.evaluate((n) => { const k = document.querySelector(`[data-liste-kasten="${n}"]`); if (!k) return null; const r = k.getBoundingClientRect();
  return { scrollt: k.scrollHeight > k.clientHeight + 4, hoch: Math.round(r.height), fenster: innerHeight, zeilen: k.children.length, seite: document.scrollingElement.scrollHeight }; }, name);
// 0.4.45 (HS4/Klaus 17.12.): statt innen scrollender Kästen ist jede Liste ab Werk zu – höchstens 8 Zeilen, kein innerer Scroll, der Kasten bleibt kurz
const zu = (k) => !!k && !k.scrollt && k.zeilen >= 1 && k.zeilen <= 8 && k.hoch <= k.fenster;
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner");
  await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /Dateien im Eingang/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});

  console.log("Ordner-Seite: Liste im eigenen Kasten");
  const k1 = await kasten(p, "ordner");
  soll(`Dateiliste zu: höchstens 8 Zeilen im Kasten, kein innerer Scroll (${JSON.stringify(k1)})`, zu(k1));
  { await p.locator("[data-liste-mehr=ordner]").click().catch(() => {}); const rueck = await p.locator("[data-liste-mehr=ordner]").innerText().catch(() => ""); await p.locator("[data-liste-mehr=ordner]").click().catch(() => {});
    soll(`„Alle n zeigen“ hat einen Rückweg („${rueck.trim()}“)`, /Weniger zeigen/.test(rueck)); }
  soll("Ungesiebt: keine Unterzeile „Noch nicht gesiebt.“ je Zeile", await p.locator("[data-ordner-liste]").getByText("Noch nicht gesiebt.").count() === 0);
  soll("Kopfzeile mit Alle-Haken und „Weiter“ steht über der Liste", await p.locator("[data-ordner-alle]").isVisible() && await p.locator("[data-ordner-sortieren]").isVisible());
  await foto(p, "l1-ordner-kasten", "[data-ordner-liste]");

  console.log("Sortieren: „In Arbeit“ und nach dem Sieben „Fertig sortiert“ im Kasten");
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
  const k2 = await kasten(p, "arbeit");
  soll(`„In Arbeit“ zu: höchstens 8 Zeilen (${JSON.stringify(k2)})`, zu(k2));
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(700); }
  const k3 = await kasten(p, "fertig");
  soll(`„Fertig sortiert“ zu: höchstens 8 Zeilen, der Alle-Haken steht darüber (${JSON.stringify(k3)})`, zu(k3) && await p.locator("[data-bestaetigen-alle]").count() === 1);
  await foto(p, "l2-fertig-kasten", "[data-sicherliste]");

  console.log("Im Lauf: kein großer Überblick");
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
  soll("Ohne Lauf steht der Überblick", await p.locator("[data-ueberblick]").count() === 1);
  await p.locator("[data-nachtlauf-starten]:visible").first().click().catch(() => {});
  await p.waitForSelector('[data-nachtlauf="laeuft"]', { timeout: 60000 }).catch(() => {});
  soll("Während des Laufs ist der Überblick zu", await p.locator('[data-nachtlauf="laeuft"]').count() === 1 && await p.locator("[data-ueberblick]").count() === 0);
  await p.locator("[data-nacht-anhalten]").click().catch(() => {});
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await ctx.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
console.log(`\nListen: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
