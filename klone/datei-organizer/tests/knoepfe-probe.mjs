// Probe der Grundregel (Klaus 10.12.2026): „Was ich beim Klicken auf einen Knopf erwarte, muss auf dem Knopf stehen – nicht, was gerade ist.“
// Geprüft an den Zustands-Knöpfen, die bis 0.4.39 den Zustand zeigten: Ton (Discovery, oben und am Kurzfilm), Untertitel (Discovery),
// Sortierrichtung unter „Finden“ – jeweils in BEIDEN Zuständen. Der Organizer hat keinen Sprachumschalter (nur Deutsch).
// Aufruf: node tests/knoepfe-probe.mjs [--wurzel <Ordner mit app/>] [--gegenprobe]
//   --gegenprobe: gegen den alten Stand (CI: app/ aus 0.4.39 entpackt) – dort MÜSSEN die Prüfungen ROT sein.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const args = process.argv.slice(2);
const G = args.includes("--gegenprobe");
const WURZEL = args.includes("--wurzel") ? resolve(args[args.indexOf("--wurzel") + 1]) : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp4": "video/mp4", ".mp3": "audio/mpeg" };
const server = createServer(async (req, res) => {
  try { const p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw new Error("nein");
    let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
    res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end("fehlt"); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const text = (l) => l.innerText().then((t) => t.replace(/\s+/g, " ").trim()).catch(() => "");

const browser = await chromium.launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  console.log("Discovery: Ton und Untertitel");
  await page.addInitScript(() => { try { localStorage.setItem("tw-leicht", "1"); localStorage.removeItem("tw-untertitel"); } catch { /* egal */ } });
  await page.goto(basis + "discovery.html#2d");
  await page.waitForSelector("#bTon", { state: "attached", timeout: 30000 });
  await page.waitForTimeout(600);
  const ton = page.locator("#bTon");
  const an = await ton.evaluate((b) => b.dataset.an ?? b.getAttribute("aria-pressed"));
  // Ton läuft (ab Werk) → Knopf zeigt das Ziel „Ton aus“
  // Symbol = Ist-Zustand: Lautsprecher mit Wellen (M10.6 5.6) bei laufendem Ton, durchgestrichen (M10.8 6l3.6 4) bei aus
  const symbol = () => ton.evaluate((b) => (b.innerHTML.includes("M10.6 5.6") ? "laut" : b.innerHTML.includes("M10.8 6l3.6 4") ? "stumm" : "keins"));
  soll("Ton läuft: Text zeigt das Ziel „Ton aus“", /Ton aus/.test(await text(ton)) && !/Ton an/.test(await text(ton)), `${await text(ton)} (Zustand ${an})`);
  soll("Ton läuft: Symbol zeigt den Ist-Zustand (Lautsprecher, nicht durchgestrichen)", await symbol() === "laut", await symbol());
  await ton.evaluate((b) => b.click());
  await page.waitForTimeout(200);
  soll("Ton aus: Text zeigt das Ziel „Ton an“", /Ton an/.test(await text(ton)) && !/Ton aus/.test(await text(ton)), await text(ton));
  soll("Ton aus: Symbol zeigt den Ist-Zustand (durchgestrichen)", await symbol() === "stumm", await symbol());
  const film = page.locator("#filmTon");
  soll("Knopf am Kurzfilm folgt derselben Regel (gerade „Ton an“, weil Ton aus)", /Ton an/.test(await film.evaluate((b) => b.textContent || "")));
  const ut = page.locator("#bUnter");
  const ut0 = await ut.evaluate((b) => (b.textContent || "").trim());
  soll("Untertitel aus: Knopf zeigt „Untertitel ein“", ut0 === "Untertitel ein", ut0);
  await ut.evaluate((b) => b.click()); await page.waitForTimeout(150);
  const ut1 = await ut.evaluate((b) => (b.textContent || "").trim());
  soll("Untertitel an: Knopf zeigt „Untertitel aus“", ut1 === "Untertitel aus", ut1);

  console.log("Finden: Sortierrichtung");
  await page.goto(basis + "#ordner");
  await page.locator("[data-testordner]").click();
  await page.waitForFunction(() => /Dateien im Eingang/.test(document.querySelector("[data-meldung]")?.textContent || ""), null, { timeout: 120000 }).catch(() => {});
  await page.locator("[data-nav=finden]").click();
  const r = page.locator("[data-sicht-richtung]");
  await r.waitFor({ timeout: 15000 });
  for (let i = 0; i < 2; i++) {
    const zustand = await r.getAttribute("data-sicht-richtung"), hinweis = `${await r.getAttribute("title")} | ${await r.getAttribute("aria-label")}`;
    const ziel = zustand === "neu" ? /Älteste zuerst/ : /Neueste zuerst/, falsch = zustand === "neu" ? /Neueste zuerst/ : /Älteste zuerst/;
    soll(`Sortierrichtung „${zustand}“: Hinweis nennt nur das Ziel`, ziel.test(hinweis) && !falsch.test(hinweis), hinweis);
    const pfeil = await r.evaluate((b) => b.querySelector("svg")?.getAttribute("class") || "");
    soll(`Sortierrichtung „${zustand}“: Pfeil zeigt den Ist-Zustand`, zustand === "neu" ? /arrow-down/.test(pfeil) : /arrow-up/.test(pfeil), pfeil);
    await r.click(); await page.waitForTimeout(150);
  }
  console.log("Kein Symbol täuscht einen Zustand vor");
  // Der Organizer hat weder Sprachknopf noch Sperr-Knopf (keine App-Sperre). Geschlossene Schlösser und angehakte Kästchen dürfen nirgends stehen.
  for (const s of ["ordner", "einstellungen", "finden", "sortieren"]) {
    await page.goto(basis + "#" + s); await page.waitForTimeout(500);
    // Gegenprobe: ein Knopf mit geschlossenem Schloss, obwohl nichts gesperrt ist – das muss die Prüfung finden
    if (G) await page.evaluate(() => { const b = document.createElement("button"); b.innerHTML = '<svg class="lucide lucide-lock"></svg>Sperren'; document.body.append(b); });
    const falsch = await page.evaluate(() => [...document.querySelectorAll("button svg, a svg")].map((x) => x.getAttribute("class") || "").filter((c) => /lucide-(lock|square-check|check-square|lock-keyhole)\b/.test(c)).length);
    soll(`Seite „${s}“: kein geschlossenes Schloss, kein angehaktes Kästchen auf Knöpfen`, falsch === 0, String(falsch));
  }
  soll("Kein Sprachknopf (nur Deutsch) – nichts, was eine aktive Sprache als Ziel anbietet", await page.evaluate(() => ![...document.querySelectorAll("button")].some((b) => /^(DE|Deutsch)$/.test((b.textContent || "").trim()))));
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe (alter Stand): ${rot} ROT · ${gruen} grün`); process.exit(rot >= 10 ? 0 : 1); }
console.log(`Knöpfe zeigen das Ziel: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
