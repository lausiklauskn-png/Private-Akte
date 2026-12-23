// Probe gemeinsames Knopfmaß (HS2/Klaus 10.12., feste Maße 14.12.2026): Knopf 28 px, Hauptknopf 32 px, Felder 28, Suche 32, Chips 22, Zeilen ≤ 52 px, Text in einer Zeile, nichts über den
// Rand, Knöpfe + Leisten ≤ 25 % der Fensterhöhe (360×740, erster Bildschirm); CSS-Variablen --knopf-* wie in der Familienakte;
// Einstellungen und Hilfe: jede Karte ≤ 40 % der Handyhöhe (HS2 14.12.2026).
// Aufruf: node tests/knopfmass-probe.mjs [--wurzel <Ordner mit app/ und testdaten/>] [--gegenprobe]  (Gegenprobe: alter Stand → ROT)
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
// Feste Maße (Klaus/HS2 14.12.2026): Knopf 28 px (Text 13 px), EIN Hauptknopf je Ansicht 32 px (.haupt), Symbolknopf 28×28,
// Inline-Felder 28 px, Suchfeld 32 px, Chips 22 px, Listenzeile 36 bzw. 52 px; in Listen und Leisten kein Element höher als 32 px.
const MASS = { knopf: 28, haupt: 32, feld: 28, suche: 32, chip: 22, zeile: 52, innen: 32, breit: -1, polster: 12, abstand: 8 }, TOL = 1;
const messen = (p) => p.evaluate(() => {
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && !e.closest("[hidden], .nur-breit:not(:only-child) ~ x"); };
  const t = (e) => (e.innerText || e.getAttribute("aria-label") || e.getAttribute("placeholder") || e.className || "").toString().trim().slice(0, 40);
  const knoepfe = [...document.querySelectorAll(".button")].filter(sichtbar).map((e) => { const r = e.getBoundingClientRect(); const zeilen = Math.round((e.scrollHeight - 2) / (parseFloat(getComputedStyle(e).lineHeight) || 17));
    return { art: e.classList.contains("haupt") ? "haupt" : "knopf", t: t(e), h: r.height, ueber: e.scrollWidth > e.clientWidth + 1, rechts: r.right > innerWidth + 1, zeilen }; });
  const weitere = [
    ...[...document.querySelectorAll("main input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]), main select")].filter(sichtbar).map((e) => ({ art: e.closest(".suchfeld") ? "suche" : "feld", t: t(e), h: (e.closest(".suchfeld") || e).getBoundingClientRect().height })),
    ...[...document.querySelectorAll("main .chip, main .badge")].filter(sichtbar).map((e) => ({ art: "chip", t: t(e), h: e.getBoundingClientRect().height })),
    ...[...document.querySelectorAll("main .pruef-zeile, main .datei-zeile")].filter(sichtbar).map((e) => ({ art: "zeile", t: t(e), h: e.getBoundingClientRect().height })),
    ...[...document.querySelectorAll("main :is(.pruef-zeile, .datei-zeile, .button-row, .pruef-leiste, .status-zeile, .ordner-leiste) :is(button, a, input, select, label, .chip, .badge, img, svg)")].filter((e) => sichtbar(e) && !e.closest("details")).map((e) => ({ art: "innen", t: t(e), h: e.getBoundingClientRect().height })),
  ];
  const breit = [...document.querySelectorAll("main .button")].filter(sichtbar).filter((e) => { const p = e.parentElement.getBoundingClientRect(), r = e.getBoundingClientRect(); return p.width > 160 && r.width >= p.width * 0.95 && getComputedStyle(e.parentElement).display !== "inline-flex"; }).map((e) => ({ art: "breit", t: t(e), h: e.getBoundingClientRect().width }));
  const karten = [...document.querySelectorAll("main .card")].filter(sichtbar);
  const polster = karten.map((e) => ({ art: "polster", t: (e.querySelector("h2,h3,h4")?.textContent || "").slice(0, 30), h: Math.max(parseFloat(getComputedStyle(e).paddingTop), parseFloat(getComputedStyle(e).paddingLeft)) }));
  const abstand = karten.slice(1).map((e, i) => ({ e, v: karten[i] })).filter(({ e, v }) => e.previousElementSibling === v).map(({ e, v }) => ({ art: "abstand", t: (e.querySelector("h2,h3,h4")?.textContent || "").slice(0, 30), h: e.getBoundingClientRect().top - v.getBoundingClientRect().bottom }));
  return [...knoepfe, ...weitere, ...breit, ...polster, ...abstand];
});
const zuGross = (l, MASS, TOL) => l.filter((k) => k.h > (MASS[k.art] ?? 999) + TOL);
const SEITEN = ["ordner", "sortieren", "finden", "verlauf", "akte", "einstellungen"];
/** 0.4.52: Einstellungen sind eine Liste – jeden Abschnitt aufklappen und einzeln messen, damit nichts Zugeklapptes ungemessen bleibt. */
const jeAbschnitt = async (p, s, f) => { const ids = s === "einstellungen" ? await p.locator("[data-einst-knopf]").evaluateAll((l) => l.map((x) => x.dataset.einstKnopf)) : []; if (!ids.length) return f();
  const aus = []; for (const id of ids) { const k = p.locator(`[data-einst-knopf="${id}"]`); if ((await k.getAttribute("aria-expanded")) !== "true") await k.click(); await p.waitForTimeout(120); aus.push(...await f()); } return aus; };
const browser = await chromium.launch();
try {
  for (const [w, h] of [[360, 740], [1280, 800]]) {
    const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
    const v = await p.evaluate(() => ["--knopf-hoehe", "--knopf-pad", "--knopf-schrift", "--knopf-luecke", "--knopf-schritt-hoehe"].map((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim()));
    soll(`${w}: CSS-Variablen --knopf-* gesetzt (${v.join(" · ")})`, v.every(Boolean) && v[0] === "1.75rem" && v[2] === ".8125rem");
    if (w === 360) {
      const anteil = await p.evaluate(() => { const r = new Set(); for (const e of document.querySelectorAll(".button, header, .main-navigation, [data-einrichten]")) { const b = e.getBoundingClientRect(); if (b.height <= 0 || b.bottom <= 0 || b.top >= innerHeight) continue; for (let y = Math.max(0, Math.floor(b.top)); y < Math.min(innerHeight, Math.ceil(b.bottom)); y++) r.add(y); } return r.size / innerHeight; });
      soll(`360×740: Knöpfe + Leisten ${Math.round(anteil * 100)} % der Fensterhöhe (≤ 25 %)`, anteil <= 0.25);
    }
    await p.locator("[data-testordner]").click();
    await p.locator("[data-stapel-ohne-trennen]").click({ timeout: 5000 }).catch(() => {});
    await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }); await p.waitForTimeout(500);
    const alle = [];
    for (const s of SEITEN) { await p.evaluate((s) => { location.hash = s; }, s); await p.waitForTimeout(400); alle.push(...(await jeAbschnitt(p, s, () => messen(p))).map((k) => ({ ...k, s }))); }
    const kn = alle.filter((k) => k.art === "knopf" || k.art === "haupt"), haupt = alle.filter((k) => k.art === "haupt");
    const ueber = kn.filter((k) => k.ueber || k.rechts), mehrzeilig = kn.filter((k) => k.zeilen > 1 && k.h > MASS[k.art] + TOL);
    for (const art of ["knopf", "haupt", "feld", "suche", "chip", "zeile", "innen", "breit", "polster", "abstand"]) {
      const l = alle.filter((k) => k.art === art), zu = zuGross(l, MASS, TOL);
      soll(art === "breit" ? `${w}: kein Knopf über die volle Breite` : `${w}: ${art} – ${l.length} gemessen, keins über ${MASS[art]} px`, zu.length === 0 && (art !== "knopf" || l.length > 20), zu.slice(0, 4).map((k) => `${k.s}: „${k.t}“ ${Math.round(k.h)} px`).join(" | "));
    }
    soll(`${w}: höchstens ein Hauptknopf je Seite`, SEITEN.every((s) => new Set(haupt.filter((k) => k.s === s).map((k) => k.t)).size <= 1));
    // Selbst-Gegenprobe: ein 40-px-Knopf muss auffallen
    const fett = await p.evaluate(() => { const b = document.createElement("button"); b.className = "button"; b.textContent = "Fett"; b.style.cssText = "height:40px;min-height:40px"; document.querySelector("main").prepend(b); return true; });
    const mitFett = (await messen(p)).map((k) => ({ ...k, s: "probe" })); await p.evaluate(() => document.querySelector("main > .button")?.remove());
    soll(`${w}: Selbst-Gegenprobe – ein 40-px-Knopf wird rot`, fett && zuGross(mitFett, MASS, TOL).some((k) => k.t === "Fett"));
    await p.evaluate(() => { const d = document.createElement("div"); d.className = "button-row"; d.style.width = "300px"; const b = document.createElement("button"); b.className = "button"; b.textContent = "Ganz breit"; b.style.width = "100%"; d.append(b); document.querySelector("main").prepend(d); });
    const mitBreit = await messen(p); await p.evaluate(() => document.querySelector("main > .button-row")?.remove());
    soll(`${w}: Selbst-Gegenprobe – ein Knopf über die volle Breite wird rot`, zuGross(mitBreit, MASS, TOL).some((k) => k.art === "breit" && k.t === "Ganz breit"));
    if (w === 360) { // große Schrift (130 %): alles wächst mit, nichts abgeschnitten, kein Überlauf
      await p.evaluate(() => { document.documentElement.style.fontSize = "130%"; });
      const gross = [];
      for (const s of SEITEN) { await p.evaluate((s) => { location.hash = s; }, s); await p.waitForTimeout(300); gross.push(...(await jeAbschnitt(p, s, () => messen(p))).filter((k) => k.art === "knopf" || k.art === "haupt").map((k) => ({ ...k, s }))); }
      const knopfH = gross.filter((k) => k.art === "knopf").map((k) => k.h), ueb = gross.filter((k) => k.ueber || k.rechts);
      const quer = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
      soll(`360 bei 130 % Schrift: Knöpfe wachsen mit (${Math.round(Math.max(...knopfH))} px ≈ 36), nichts abgeschnitten, kein Überlauf`, Math.abs(Math.max(...knopfH) - 36.4) <= 1.5 && ueb.length === 0 && quer, ueb.slice(0, 4).map((k) => `${k.s}: „${k.t}“`).join(" | "));
      await p.evaluate(() => { document.documentElement.style.fontSize = ""; });
    }
    soll(`${w}: Text in einer Zeile, nichts abgeschnitten oder über den Rand`, ueber.length === 0 && mehrzeilig.length === 0, [...ueber, ...mehrzeilig].slice(0, 5).map((k) => `${k.s}: „${k.t}“ ${Math.round(k.h)}`).join(" | "));
    soll(`${w}: Seite ohne Querscrollen`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (w === 360) { // HS2 14.12.: Einstellungen und Hilfe – jede Karte höchstens 40 % der Handyhöhe (Rechtstexte: Ausnahme in docs/KNOPFMASS.md)
      for (const s of ["einstellungen", "hilfe"]) {
        await p.evaluate((s) => { location.hash = s; }, s); await p.waitForTimeout(500);
        const k = await jeAbschnitt(p, s, () => p.evaluate(() => [...document.querySelectorAll("main section.card:not([data-rechtstexte])")].map((e) => ({ h: e.getBoundingClientRect().height, t: (e.querySelector("h2,h3,h4")?.textContent || "").trim().slice(0, 30) })).filter((x) => x.h > 0)));
        const hoch = k.filter((x) => x.h > 0.4 * h);
        soll(`360×740: ${s} – ${k.length} Karten, jede ≤ 40 % (${Math.round(0.4 * h)} px)`, k.length >= 2 && hoch.length === 0, hoch.map((x) => `„${x.t}“ ${Math.round(x.h)} px`).join(" | "));
      }
      // HS2 14.12.: im Stapel-Fenster kleben die Knöpfe unten, auch bei langer Liste (das Paket rollt nur die Liste)
      await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
      const pdf = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF");
      await p.locator("[data-dateien-eingabe]").setInputFiles(Array.from({ length: 60 }, (_, i) => ({ name: `Brief_${i + 1}.pdf`, mimeType: "application/pdf", buffer: pdf })));
      await p.waitForSelector("[data-stapel-ohne-trennen]", { timeout: 20000 }); await p.getByText("alle zeigen").click().catch(() => {}); await p.waitForTimeout(400);
      const lage = await p.evaluate(() => { const el = [...document.querySelectorAll("[data-stapel-pruefen] *")].find((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (el) el.scrollTop = el.scrollHeight / 2;
        const a = document.querySelector("[data-stapel-pruefen] .modal-actions").getBoundingClientRect(); return { rollt: !!el, oben: a.top, unten: a.bottom, h: innerHeight }; });
      await p.waitForTimeout(200);
      const lage2 = await p.evaluate(() => { const a = document.querySelector("[data-stapel-pruefen] .modal-actions").getBoundingClientRect(); return { oben: a.top, unten: a.bottom }; });
      soll(`360×740: Stapel-Fenster mit 60 Dateien – Knöpfe bleiben unten sichtbar (${Math.round(lage2.oben)}–${Math.round(lage2.unten)} px)`, lage.rollt && lage2.oben >= 0 && lage2.unten <= lage.h && lage2.oben > lage.h * 0.6);
    }
  }
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT`); process.exit(rot >= 3 ? 0 : 1); }
console.log(`Knopfmaß: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
