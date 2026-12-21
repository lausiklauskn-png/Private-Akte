// Probe 0.4.50 (HS5 21.12.2026): drittes Ziel „Private Brain Pro“ über den Pro-Tresor (Fach eingang-private-brain, ziel „private-brain“).
// A Android-App (DoTresor gestellt): Karte „An die Akte übergeben“ hat „An Private Brain Pro“; jede freie Datei geht mit ziel „private-brain“, zuletzt
//   organizer-index.json mit genau diesen Namen. Ziel-Zeile über dem Abschluss: dritte Wahl „Private Brain Pro (über Pro-Tresor)“, Abschluss sendet dorthin.
// B Im Rahmen mit drei Zielen der Hülle (FA/PA): Haken „Private Brain Pro“ nebeneinander, Knopf „An die Familienakte und Private Brain Pro übergeben“,
//   je Ziel ein uebergeben({ ziel }).
// C Hülle: DoTresorPlugin.senden lässt „private-brain“ zu, das Tresor-Paket kennt das Fach eingang-private-brain.
// Nur erfundene Daten.
//   node tests/private-brain-probe.mjs                        → grün   (DO_FOTOS=<Ordner> → Fotos 360/1280)
//   node tests/private-brain-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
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
async function sieben(p) {
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
  await p.locator("[data-bestaetigen-alle]").click().catch(() => {}); await p.waitForTimeout(400);
}
try {
  console.log("A Android-App: Pro-Tresor an Private Brain Pro");
  { const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await k.addInitScript(() => {
      try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ }
      window.__tresor = [];
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {
        DoTresor: { zustand: async () => ({ status: "offen", ort: "SD/Family-Projekt" }), verbinden: async () => ({ status: "offen" }), entsperren: async () => ({ status: "offen" }),
          senden: async (a) => { window.__tresor.push({ ziel: a.ziel, name: a.name, text: a.name === "organizer-index.json" ? new TextDecoder().decode(Uint8Array.from(atob(a.data), (c) => c.charCodeAt(0))) : "" }); return { entryId: "e" + window.__tresor.length }; } } } };
    });
    const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
    await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
    await p.locator("[data-dateien-eingabe]").setInputFiles([brief(1), brief(2), brief(3)]); await p.waitForTimeout(1500);
    await p.evaluate(() => { location.hash = "akte"; }); await p.waitForSelector("[data-uebergeben-tresor]", { timeout: 5000 }).catch(() => {});
    const knopf = p.locator('[data-uebergeben-tresor="private-brain"]');
    const kt = await knopf.innerText().catch(() => "");
    soll(`Karte: drei Ziele, Knopf „An Private Brain Pro“ (${kt.trim()})`, (await p.locator("[data-uebergeben-tresor]").count()) === 3 && /^An Private Brain Pro$/.test(kt.trim()));
    await foto(p, "private-brain-karte", "[data-uebergabe-tresor]");
    await knopf.click().catch(() => {});
    await p.waitForFunction(() => /Private Brain Pro/.test(document.querySelector("[data-uebergabe-tresor] [data-meldung]")?.innerText || ""), null, { timeout: G ? 4000 : 20000 }).catch(() => {});
    const t = await p.evaluate(() => window.__tresor), letzte = t[t.length - 1] || {};
    const idx = JSON.parse(letzte.text || "{}"), namen = new Set(t.slice(0, -1).map((x) => x.name));
    soll(`jede Datei mit ziel „private-brain“, zuletzt organizer-index.json (${t.length} Übergaben)`, t.length === 4 && t.every((x) => x.ziel === "private-brain") && letzte.name === "organizer-index.json");
    soll("die Sortierung nennt genau die übergebenen Dateien", Array.isArray(idx.dateien) && idx.dateien.length === namen.size && idx.dateien.every((e) => namen.has(e.pfad)));
    const m = await p.locator("[data-uebergabe-tresor] [data-meldung]").innerText().catch(() => "");
    soll(`Meldung „… im Pro-Tresor für Private Brain Pro“ (${m.trim().slice(0, 90)})`, /Pro-Tresor für Private Brain Pro\. Es holt sie/.test(m));
    // Abschluss: Ziel-Zeile mit drei Wahlen
    await sieben(p); await p.evaluate(() => { window.__tresor = []; });
    await p.locator("[data-abschluss] [data-ziel-aendern]").click().catch(() => {}); await p.waitForTimeout(300);
    const wahl = await p.locator("[data-abschluss] [data-ziel-option]").allInnerTexts().catch(() => []);
    soll(`Ziel-Zeile: drei Wahlen, dritte „Private Brain Pro (über Pro-Tresor)“ (${wahl.join(" | ")})`, wahl.length === 3 && wahl.some((w) => /Private Brain Pro \(über Pro-Tresor\)/.test(w)));
    await foto(p, "private-brain-zielwahl", "[data-abschluss]");
    await p.locator('[data-abschluss] [data-ziel-option="tresor-private-brain"]').click().catch(() => {}); await p.waitForTimeout(200);
    await p.locator("[data-abschluss] [data-ziel-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(300);
    const ak = await p.locator("[data-abschluss-knopf]").getAttribute("aria-label").catch(() => "");
    await p.locator("[data-abschluss-knopf]").click().catch(() => {});
    await p.waitForFunction(() => window.__tresor.some((x) => x.name === "organizer-index.json"), null, { timeout: G ? 4000 : 20000 }).catch(() => {});
    const t2 = await p.evaluate(() => window.__tresor);
    soll(`Abschluss „${ak}“ sendet an private-brain`, /^An Private Brain Pro übergeben/.test(ak || "") && t2.length >= 2 && t2.every((x) => x.ziel === "private-brain"));
    soll("keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 2).join(" | "));
    await k.close(); }

  console.log("B Im Rahmen: drei Ziele der Hülle");
  { const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await k.addInitScript(() => {
      try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ }
      window.__aufrufe = [];
      window.DO_RAHMEN = { name: "Familienakte", ziel: { name: "Familienakte", art: "akte" },
        uebergeben: async (p) => { window.__aufrufe.push(p.ziel || "(ohne)"); return { ok: true, je: p.dateien.map((d) => ({ pfad: d.pfad, stand: "abgelegt" })) }; },
        ziele: [{ id: "familienakte", name: "Familienakte", art: "akte" }, { id: "private-akte", name: "Private Akte", art: "akte", ueber: "pro-tresor" }, { id: "private-brain", name: "Private Brain Pro", art: "app", ueber: "pro-tresor" }],
        zielBereit: async () => ({ ok: true }) };
    });
    const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
    await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
    await p.locator("[data-dateien-eingabe]").setInputFiles([brief(1), brief(2), brief(3)]); await p.waitForTimeout(1500);
    await sieben(p);
    await p.locator("[data-abschluss] [data-ziel-aendern]").click().catch(() => {}); await p.waitForTimeout(300);
    soll("Haken „Private Brain Pro (über Pro-Tresor)“ in der Zielwahl", /Private Brain Pro\s*\(über Pro-Tresor\)/.test(await p.locator('[data-abschluss] [data-ziel-haken="private-brain"]').innerText().catch(() => "")));
    await p.locator('[data-abschluss] [data-ziel-haken="private-brain"] input').check().catch(() => {}); await p.waitForTimeout(200);
    await foto(p, "private-brain-rahmen-haken", "[data-abschluss]");
    await p.locator("[data-abschluss] [data-ziel-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(300);
    const zu = (await p.locator("[data-abschluss] [data-ziel-zeile]").innerText().catch(() => "")).replace(/\s+/g, " ");
    soll(`zugeklappt nebeneinander „Familienakte · Private Brain Pro“ (${zu})`, /Familienakte/.test(zu) && /Private Brain Pro/.test(zu) && /bestätigt/.test(zu));
    await foto(p, "private-brain-rahmen", "[data-abschluss]");
    const ak = await p.locator("[data-abschluss-knopf]").getAttribute("aria-label").catch(() => "");
    soll(`Knopf ohne „die“ vor Private Brain Pro („${ak}“)`, /^An die Familienakte und Private Brain Pro übergeben/.test(ak || ""));
    await p.locator("[data-abschluss-knopf]").click().catch(() => {}); await p.waitForTimeout(1500);
    const auf = await p.evaluate(() => window.__aufrufe);
    soll(`je Ziel ein uebergeben (${auf.join(", ")})`, auf.length === 2 && auf.includes("familienakte") && auf.includes("private-brain"));
    await k.close(); }

  console.log("C Hülle: DoTresorPlugin und Tresor-Paket");
  { const j = await readFile(join(WURZEL, "android/app/src/main/java/de/familyprojekt/dateiorganizer/DoTresorPlugin.java"), "utf8").catch(() => "");
    const f = await readFile(join(WURZEL, "android/app/src/main/java/de/familyprojekt/tresor/Fach.java"), "utf8").catch(() => "");
    const u = await readFile(join(WURZEL, "android/app/src/main/java/de/familyprojekt/tresor/Uebergaben.java"), "utf8").catch(() => "");
    const s = j.slice(j.indexOf("public void senden"), j.indexOf("public void senden") + 600);
    soll("DoTresorPlugin.senden lässt „private-brain“ zu", s.includes("Fach.PRIVATE_BRAIN_APP.equals(ziel)"));
    soll("Tresor-Paket: Fach eingang-private-brain für private-brain, Vertrag familienakte-uebergabe/1", f.includes('new Fach("eingang-private-brain", "Eingang-Private-Brain", null, PRIVATE_BRAIN_APP)') && u.includes("return Fach.EINGANG_PRIVATE_BRAIN") && u.includes('VERTRAG = "familienakte-uebergabe/1"')); }
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 5)`); process.exit(rot >= 5 ? 1 : 0); }
console.log(`Private Brain Pro: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
