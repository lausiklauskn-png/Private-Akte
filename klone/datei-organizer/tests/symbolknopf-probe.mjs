// Probe Knopfmaß-Zusatz (Klaus/HS2 10.12.2026): bis 600 px bekannte Aktionen nur als Symbolknopf 28×28 (seit 14.12., vorher 32×32) (aria-label + title, Wort nur für Vorleser),
// seltene Aktionen im Menü „⋯ Mehr“, Aktionen einer Karte in einer Zeile, Chips 12–13 px einzeilig, Pfade nicht Monospace und höchstens 2 Zeilen.
// Ab 601 px (1280×800) Symbol + Text wie bisher.
// Aufruf: node tests/symbolknopf-probe.mjs [--wurzel <Ordner mit app/ und testdaten/>] [--gegenprobe]
//   --gegenprobe: gegen app/ aus main 0a7afa9 (vor dem Zusatz) – MUSS rot sein (exit 0, wenn rot).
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
const bild = args.includes("--bilder") ? args[args.indexOf("--bilder") + 1] : null;
// Bekannte Aktionen, die es mit Testordner ohne Netz sicher gibt (Wort = aria-label)
const BEKANNT = [["ordner", "[data-ansehen-knopf]", "Ansehen"], ["sortieren", "[data-zurueck]", "Sieb zurück"], ["sortieren", "[data-fotos-entfernen]", "Alle aus dem Organizer nehmen"], ["akte", "[data-leeren-knopf]", null]];
const browser = await chromium.launch();
const laden = async (ctx) => { const p = await ctx.newPage(); p.on("dialog", (d) => d.dismiss()); await p.goto(basis + "#ordner"); await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }); await p.waitForTimeout(600); return p; };
const masse = (p, sel) => p.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); const w = e.querySelector(".knopf-wort"); const wr = w?.getBoundingClientRect();
  return { b: r.width, h: r.height, label: e.getAttribute("aria-label") || "", title: e.getAttribute("title") || "", wortSichtbar: !!wr && wr.width > 2, wort: w?.textContent || "" }; }).catch(() => null);
const zeile = (p, sel) => p.locator(sel).first().evaluate((r) => { const t = [...r.children].map((k) => k.getBoundingClientRect()).filter((b) => b.width > 0 && b.height > 0); const ein = Math.max(...t.map((b) => b.top)) < Math.min(...t.map((b) => b.bottom)); return { n: t.length, zeilen: ein ? 1 : 2, tops: t.map((b) => Math.round(b.top) + "/" + Math.round(b.width)).join(" "), rechts: Math.round(r.getBoundingClientRect().right), breit: Math.round(r.scrollWidth - r.clientWidth) }; }).catch(() => null);
try {
  { const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } }); const p = await laden(ctx);
    for (const [seite, sel, wort] of BEKANNT) {
      await p.evaluate((s) => { location.hash = s; }, seite); await p.waitForTimeout(500);
      if (seite === "sortieren") for (let i = 0; i < 5; i++) { const k = p.locator("[data-durchsieben]"); if (await k.count() && await k.isEnabled()) { await k.click(); await p.waitForTimeout(250); } }
      const m = await masse(p, sel);
      soll(`360 px: ${wort || sel} nur Symbol 28×28 (${m ? `${Math.round(m.b)}×${Math.round(m.h)}` : "fehlt"})`, !!m && Math.abs(m.b - 28) <= 1 && Math.abs(m.h - 28) <= 1 && !m.wortSichtbar);
      soll(`360 px: ${wort || sel} mit aria-label und title`, !!m && m.label.length > 2 && m.title.length > 2 && (!wort || m.label === wort));
    }
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(500);
    const neuSichtbar = await p.locator("[data-neu-beginnen]").isVisible().catch(() => false);
    const mk = await masse(p, "[data-ueberblick] [data-menue-knopf]");
    soll("360 px: Überblick – „Neu beginnen“/„Leeren“ stecken im Menü „⋯ Mehr“ (Knopf 28×28)", !neuSichtbar && !!mk && Math.abs(mk.b - 28) <= 1 && mk.label === "Mehr");
    await p.locator("[data-ueberblick] [data-menue-knopf]").click().catch(() => {}); await p.waitForTimeout(200);
    const menue = await p.locator("[data-ueberblick] [data-menue-liste]").evaluate((l) => [...l.children].map((k) => { const r = k.getBoundingClientRect(); return { t: k.textContent.trim(), h: r.height, sichtbar: r.width > 0 }; })).catch(() => []);
    soll(`360 px: Menü zeigt seltene Aktionen mit Text, je eine Zeile (${menue.map((x) => x.t).join(", ")})`, menue.length === 2 && menue.every((x) => x.sichtbar && x.t.length > 3 && x.h <= 40));
    await p.keyboard.press("Escape");
    const zu = await zeile(p, "[data-ueberblick] .button-row");
    soll(`360 px: Überblick – Aktionen in einer Zeile (${zu?.zeilen})`, zu?.zeilen === 1);
    const kopf = await zeile(p, "[data-ueberblick] .card-heading");
    soll(`360 px: Überblick – Kopf in einer Zeile, nichts über den Rand (${kopf?.tops}, ${kopf?.breit})`, kopf?.zeilen === 1 && kopf?.breit <= 0);
    const chips = await p.locator(".chip:visible").evaluateAll((l) => l.map((e) => { const s = getComputedStyle(e); return { f: parseFloat(s.fontSize), ein: e.getClientRects().length === 1 && e.getBoundingClientRect().height < parseFloat(s.fontSize) * 2.2 }; }));
    soll(`360 px: Chips 12–13 px, einzeilig (${chips.length}, ${[...new Set(chips.map((c) => c.f))].join("/")} px)`, chips.length > 2 && chips.every((c) => c.f >= 12 && c.f <= 13 && c.ein));
    if (bild) await p.screenshot({ path: `${bild}/symbolknopf-360-ordner.png`, fullPage: false });
    { const n = await p.evaluate(() => { location.hash = "ordner"; return new Promise((ok) => setTimeout(() => ok([...document.querySelectorAll("main *")].filter((e) => e.childElementCount === 0 || [...e.childNodes].some((k) => k.nodeType === 3 && k.textContent.trim())).filter((e) => /Stapel prüfen/.test([...e.childNodes].filter((k) => k.nodeType === 3).map((k) => k.textContent).join("")) && e.getBoundingClientRect().height > 0 && !e.closest("[role=dialog]")).length), 500)); });
      soll(`360 px: „Stapel prüfen“ steht außerhalb des Fensters genau einmal, als Link (${n})`, n === 1 && await p.locator(".ablage-wege [data-stapel-oeffnen]").count() === 1 && await p.locator("main section.card h2", { hasText: "Stapel prüfen" }).count() === 0);
      await p.locator("[data-stapel-oeffnen]").click(); await p.waitForTimeout(400);
      soll(`360 px: der Link öffnet das Stapel-Fenster`, await p.locator("[role=dialog]", { hasText: "Stapel prüfen" }).first().isVisible().catch(() => false));
      await p.keyboard.press("Escape"); await p.waitForTimeout(200); }

    await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
    const sieb = await zeile(p, "[data-naechstes] >> xpath=..");
    soll(`360 px: Sieb-Leiste in einer Zeile (${sieb?.tops})`, sieb?.zeilen === 1);
    await p.evaluate(() => { location.hash = "akte"; }); await p.waitForTimeout(500);
    const mld = await p.locator("main [data-meldung]:visible").count();
    soll(`360 px: Seite Familienakte – Meldung höchstens einmal (${mld})`, mld <= 1);
    // Ausnahme (docs/KNOPFMASS.md): Hauptknopf „Automatisch“ (data-nachtlauf-starten) bis 50 %.
    // Klaus „Handy kompakt“: kein Knopf breiter als 33 %, keine Aktionszeile höher als 40 px, Haken ohne eigene Spalte, ⓘ 22 px mit Tipprand
    const pruefe = () => p.evaluate(() => { const sicht = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
      const breit = [...document.querySelectorAll("main .button")].filter((e) => sicht(e) && e.getBoundingClientRect().width > innerWidth * (e.matches("[data-nachtlauf-starten]") ? 0.5 : 0.33)).map((e) => `${e.innerText.trim().slice(0, 30)} ${Math.round(e.getBoundingClientRect().width)}`);
      const hoch = [...document.querySelectorAll("main .button-row")].filter((e) => sicht(e) && e.getBoundingClientRect().height > 40).map((e) => `${e.innerText.trim().replace(/\s+/g, " ").slice(0, 30)} ${Math.round(e.getBoundingClientRect().height)}`);
      return { breit, hoch }; });
    const fehler = [];
    for (const s of ["ordner", "sortieren", "akte", "einstellungen"]) { await p.evaluate((x) => { location.hash = x; }, s); await p.waitForTimeout(500); const r = await pruefe(); fehler.push(...r.breit.map((x) => `${s}: Knopf ${x}`), ...r.hoch.map((x) => `${s}: Zeile ${x}`)); }
    soll(`360 px: kein Knopf breiter als 33 %, keine Aktionszeile höher als 40 px (${fehler.join("; ") || "alle"})`, fehler.length === 0);
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
    await p.evaluate(() => { const r = document.querySelector("main .button-row"); const k = document.createElement("button"); k.className = "button"; k.textContent = "Ein absichtlich sehr fetter Testknopf"; k.dataset.fettProbe = ""; r?.appendChild(k); });
    const fett = await pruefe(); await p.evaluate(() => document.querySelector("[data-fett-probe]")?.remove());
    soll(`360 px: Selbst-Gegenprobe – ein fetter Testknopf wird erkannt (${fett.breit.length} breit, ${fett.hoch.length} hoch)`, fett.breit.some((x) => x.startsWith("Ein absichtlich")) && fett.hoch.length > 0);
    const karte = await p.locator("[data-ueberblick]").evaluate((e) => e.getBoundingClientRect().height).catch(() => 9999);
    soll(`360 px: Überblick höchstens 40 % des Bildschirms (${Math.round(karte)} px)`, karte <= 740 * 0.4);
    const ablauf = await p.locator("[data-ueberblick] [data-ablaufbild]").evaluate((e) => e.getBoundingClientRect().height).catch(() => 999);
    soll(`360 px: Ablaufbild in einer Zeile (${Math.round(ablauf)} px)`, ablauf <= 32);
    const info = await p.locator("main .info > .info-knopf").first().evaluate((e) => { e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const rand = document.elementFromPoint(x + 15, y); return { b: r.width, h: r.height, rand: rand === e || e.contains(rand), wer: (rand ? rand.tagName + "." + rand.className : "null") + ` @${Math.round(x)},${Math.round(y)} vw${innerWidth}` }; }).catch(() => null);
    soll(`360 px: ⓘ 22 px mit unsichtbarem Tipprand (${info ? `${Math.round(info.b)}×${Math.round(info.h)}, Rand ${info.rand} ${info.wer}` : "fehlt"})`, !!info && Math.abs(info.b - 22) <= 1 && info.rand);
    await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
    const siebe = await p.locator("[data-siebe]").evaluate((e) => e.getBoundingClientRect().height).catch(() => 9999);
    soll(`360 px: Siebe-Karte höchstens 40 % des Bildschirms (${Math.round(siebe)} px)`, siebe <= 740 * 0.4);
    const haken = await p.locator(".pruef-zeile.mit-wahl").first().evaluate((z) => { const w = z.querySelector("[data-pruef-wahl]").getBoundingClientRect(), g = z.querySelector(".grund")?.getBoundingClientRect(); return g ? { grund: Math.round(g.left - z.getBoundingClientRect().left), wahlUnten: Math.round(w.bottom), grundOben: Math.round(g.top) } : null; }).catch(() => null);
    soll(`360 px: Haken ohne eigene Spalte – Grund beginnt links unter dem Haken (${haken ? haken.grund : "fehlt"} px)`, !!haken && haken.grund <= 14 && haken.grundOben >= haken.wahlUnten - 4);
    await p.evaluate(() => { location.hash = "finden"; }); await p.waitForTimeout(600);
    const pfade = await p.locator(".datei-zeile small").evaluateAll((l) => l.slice(0, 10).map((e) => { const s = getComputedStyle(e); return { mono: /mono|courier|consolas/i.test(s.fontFamily), zeilen: Math.round(e.getBoundingClientRect().height / parseFloat(s.lineHeight === "normal" ? parseFloat(s.fontSize) * 1.25 : s.lineHeight)) }; }));
    soll(`360 px: Pfade nicht Monospace, höchstens 2 Zeilen (${pfade.length})`, pfade.length > 3 && pfade.every((x) => !x.mono && x.zeilen <= 2));
    await p.locator(".datei-zeile").first().click(); await p.waitForTimeout(400);
    const teil = await masse(p, "[data-teilen]");
    soll(`360 px: Steckbrief „Teilen“ nur Symbol 28×28 (${teil ? Math.round(teil.b) : "fehlt"})`, !!teil && Math.abs(teil.b - 28) <= 1 && !teil.wortSichtbar && teil.label === "Teilen");
    const pz = await p.locator(".pfad-zeile").first().evaluate((e) => ({ h: e.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(e).lineHeight) || 22, ws: getComputedStyle(e).whiteSpace })).catch(() => null);
    soll(`360 px: Steckbrief-Pfad in einer Zeile mit „…“ (${pz ? Math.round(pz.h) : "fehlt"} px)`, !!pz && pz.ws === "nowrap" && pz.h <= pz.lh * 1.4);
    const steck = await zeile(p, "[data-teilen] >> xpath=..");
    soll(`360 px: Steckbrief-Aktionen in einer Zeile (${steck?.zeilen})`, steck?.zeilen === 1);
    if (bild) await p.screenshot({ path: `${bild}/symbolknopf-360-finden.png`, fullPage: false });
    await ctx.close(); }
  { const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const p = await laden(ctx);
    { const n = await p.evaluate(() => { location.hash = "ordner"; return new Promise((ok) => setTimeout(() => ok([...document.querySelectorAll("main *")].filter((e) => e.childElementCount === 0 || [...e.childNodes].some((k) => k.nodeType === 3 && k.textContent.trim())).filter((e) => /Stapel prüfen/.test([...e.childNodes].filter((k) => k.nodeType === 3).map((k) => k.textContent).join("")) && e.getBoundingClientRect().height > 0 && !e.closest("[role=dialog]")).length), 500)); });
      soll(`1280 px: „Stapel prüfen“ steht außerhalb des Fensters genau einmal, als Link (${n})`, n === 1 && await p.locator(".ablage-wege [data-stapel-oeffnen]").count() === 1 && await p.locator("main section.card h2", { hasText: "Stapel prüfen" }).count() === 0);
      await p.locator("[data-stapel-oeffnen]").click(); await p.waitForTimeout(400);
      soll(`1280 px: der Link öffnet das Stapel-Fenster`, await p.locator("[role=dialog]", { hasText: "Stapel prüfen" }).first().isVisible().catch(() => false));
      await p.keyboard.press("Escape"); await p.waitForTimeout(200); }
    const an = await masse(p, "[data-ansehen-knopf]");
    soll(`1280 px: „Ansehen“ mit Symbol + Text (${an ? Math.round(an.b) : "fehlt"} px)`, !!an && an.b > 60 && an.wortSichtbar !== false && /Ansehen/.test(await p.locator("[data-ansehen-knopf]").first().innerText().catch(() => "")));
    soll("1280 px: „Neu beginnen“ steht in der Zeile, kein Menüknopf", await p.locator("[data-neu-beginnen]").isVisible().catch(() => false) && !(await p.locator("[data-ueberblick] [data-menue-knopf]").isVisible().catch(() => false)));
    await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
    soll("1280 px: „Sieb zurück“ mit Text", /Sieb zurück/.test(await p.locator("[data-zurueck]").innerText().catch(() => "")));
    soll("1280 px: „Ganz durchsieben“ ausgeschrieben", (await p.locator("[data-durchsieben]").innerText().catch(() => "")).trim() === "Ganz durchsieben");
    if (bild) await p.screenshot({ path: `${bild}/symbolknopf-1280-sortieren.png`, fullPage: false });
    await ctx.close(); }
} finally { await browser.close(); server.close(); }
console.log(`Symbolknöpfe: ${gruen} grün · ${rot} ROT`);
if (G) { if (!rot) { console.log("Gegenprobe FEHLGESCHLAGEN: der alte Stand müsste rot sein"); process.exit(1); } process.exit(0); }
process.exit(rot ? 1 : 0);
