// Probe 2.28.125 Punkt 5 (HS5/FA #423): Zielwahl im Rahmen – „Ziel:“ zugeklappt mit den gewählten Zielen nebeneinander, Tipp klappt Haken auf
// (aus DO_RAHMEN.ziele), ein nicht bereites Ziel ist gesperrt mit Grund (DO_RAHMEN.zielBereit), Bestätigen; je Ziel ein uebergeben({ …, ziel }).
// Ohne ziele (eine Hülle wie bisher) bleibt alles, wie es war. Nur erfundene Daten.
//   node tests/ziele-probe.mjs                        → grün   (DO_FOTOS=<Ordner> → Fotos 360/1280)
//   node tests/ziele-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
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
const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) { if (!FOTOS) return; for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(250);
  await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); } await p.setViewportSize({ width: 1280, height: 900 }); }
const brief = (i) => txt(`notiz_${String(i).padStart(3, "0")}.txt`, `Stadtwerke Beispielstadt GmbH\nRechnung Nr. ${4000 + i}\nDatum: 0${i}.03.2026\nRechnungsbetrag 4${i},00 EUR`);
const browser = await chromium.launch();
async function lauf(mitZielen) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript((mz) => {
    try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ }
    window.__aufrufe = []; window.__bereit = false;
    window.DO_RAHMEN = { name: "Familienakte", ziel: { name: "Familienakte", art: "akte" },
      uebergeben: async (p) => { window.__aufrufe.push(p.ziel || "(ohne)"); return { ok: true, je: p.dateien.map((d) => ({ pfad: d.pfad, stand: "abgelegt" })) }; },
      ...(mz ? { ziele: [{ id: "familienakte", name: "Familienakte", art: "akte" }, { id: "private-akte", name: "Private Akte", art: "akte", ueber: "pro-tresor" }],
        zielBereit: async (id) => (id === "private-akte" && !window.__bereit ? { ok: false, grund: "Pro-Tresor ist gesperrt – erst in der App entsperren." } : { ok: true }) } : {}) };
  }, mitZielen);
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles([brief(1), brief(2), brief(3)]); await p.waitForTimeout(1500);
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
  await p.locator("[data-bestaetigen-alle]").click().catch(() => {}); await p.waitForTimeout(400);
  return { k, p };
}
try {
  console.log("Zwei Ziele der Hülle");
  { const { k, p } = await lauf(true);
    const zu = await p.locator("[data-abschluss] [data-ziel-zeile]").innerText().catch(() => "");
    soll(`zugeklappt eine Zeile „Ziel: Familienakte …“ (${zu.replace(/\s+/g, " ")})`, await p.locator("[data-abschluss] [data-ziele-wahl]").count() === 1 && /Ziel:\s*Familienakte/.test(zu));
    await p.locator("[data-abschluss] [data-ziel-aendern]").click().catch(() => {}); await p.waitForTimeout(400);
    const grund = await p.locator('[data-abschluss] [data-ziel-grund="private-akte"]').innerText().catch(() => "");
    const gesperrt = await p.locator('[data-abschluss] [data-ziel-haken="private-akte"] input').isDisabled().catch(() => false);
    soll(`nicht bereites Ziel gesperrt mit Grund („${grund.trim()}“)`, gesperrt && /Pro-Tresor ist gesperrt/.test(grund));
    await foto(p, "ziele-gesperrt", "[data-abschluss]");
    await p.evaluate(() => { window.__bereit = true; });
    await p.locator("[data-abschluss] [data-ziel-aendern]").click().catch(() => {}); await p.waitForTimeout(200);
    await p.locator("[data-abschluss] [data-ziel-aendern]").click().catch(() => {}); await p.waitForTimeout(400);
    await p.locator('[data-abschluss] [data-ziel-haken="private-akte"] input').check().catch(() => {}); await p.waitForTimeout(200);
    await p.locator("[data-abschluss] [data-ziel-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(300);
    const zu2 = await p.locator("[data-abschluss] [data-ziel-zeile]").innerText().catch(() => "");
    soll(`beide Ziele nebeneinander, bestätigt (${zu2.replace(/\s+/g, " ")})`, /Familienakte/.test(zu2) && /Private Akte/.test(zu2) && /bestätigt/.test(zu2));
    await foto(p, "ziele-bestaetigt", "[data-abschluss]");
    const knopf = await p.locator("[data-abschluss-knopf]").innerText().catch(() => "");
    await p.locator("[data-abschluss-knopf]").click().catch(() => {}); await p.waitForTimeout(1500);
    const aufrufe = await p.evaluate(() => window.__aufrufe);
    soll(`je Ziel ein uebergeben mit ziel (${aufrufe.join(", ")}; Knopf „${knopf.trim()}“)`, aufrufe.length === 2 && aufrufe.includes("familienakte") && aufrufe.includes("private-akte"));
    await k.close(); }
  console.log("Ohne ziele: wie bisher");
  { const { k, p } = await lauf(false);
    soll(`keine Zielwahl, ein Ziel wie bisher`, await p.locator("[data-abschluss] [data-ziele-wahl]").count() === 0 && /Familienakte/.test(await p.locator("[data-abschluss] [data-ziel-text]").innerText().catch(() => "")));
    await p.locator("[data-abschluss] [data-ziel-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(200);
    await p.locator("[data-abschluss-knopf]").click().catch(() => {}); await p.waitForTimeout(1500);
    const aufrufe = await p.evaluate(() => window.__aufrufe);
    soll(`ein uebergeben ohne ziel (${aufrufe.join(", ")})`, aufrufe.length === 1 && aufrufe[0] === "(ohne)");
    await k.close(); }
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); }
console.log(`Zielwahl: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
