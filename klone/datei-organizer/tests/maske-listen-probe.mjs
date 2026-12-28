// Probe 0.4.66 (Datenschutz): Namen in einer Klassenliste – abgefangen wird genau der Text, den die gebaute App (app/) an die KI gibt. Nur erfundene Daten.
//   node tests/maske-listen-probe.mjs         → grün
//   node tests/maske-listen-probe.mjs --alt   → Gegenprobe (Schalter `__strichListeAlt` = Stand 0.4.65): ROT (exit 1)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const ALT = process.argv.includes("--alt"), WURZEL = fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`  ✓ ${n}`); } else { rot++; console.log(`  ✗ ROT: ${n}${m ? ` – ${m}` : ""}`); } };
const LISTEN = [["klasse.txt", "Klassenliste 3a, Stand Montag\nName – Klasse\nZoraya Quendelin – 3a\nTjorven Ahlquist – 3a\nBitte bis Freitag zurück."], ["beitrag.txt", "Vereinsbeitrag 2026\nName – Beitrag\nOsterloh – 12,00\nDemirkök – 8,00\n\nNachname, Vorname, Klasse\nAhlquist, Tjorven, 3a\n\nName | bezahlt\n1. Osterloh | ja\n\nKlassenliste 3a\nZoraya Quendelin\n\nBitte bis Freitag zurück."]];
const DATEIEN = LISTEN.map(([name, t]) => ({ name, mimeType: "text/plain", buffer: Buffer.from(t) })), NAMEN = ["Zoraya", "Quendelin", "Tjorven", "Ahlquist", "Osterloh", "Demirkök"], noch = (t) => NAMEN.filter((n) => t.includes(n));
const browser = await chromium.launch(), basis = `http://127.0.0.1:${server.address().port}/app/`;
async function seite(ziel, direkt) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await k.addInitScript(([d, alt]) => { if (alt) globalThis.__strichListeAlt = true; window.__raus = []; try { localStorage.setItem("do-ki-rueckfragen", "aus"); } catch { /* */ }
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__raus.push(t); } } }); window.open = () => null;
    if (d) window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), haushalt: () => ({ name: "Probe", personen: [{ id: "p1", vorname: "Mara", name: "Testfeld", anrede: "Frau" }] }), kiDirekt: async () => ({ fragen: async (t) => { window.__raus.push(t); return ""; } }) }; }, [direkt, ALT]);
  const p = await k.newPage(); p.setDefaultTimeout(8000); p.on("dialog", (d) => void d.accept()); await p.goto(basis + ziel); return { k, p };
}
try {
  for (const [name, direkt] of [["Direkt mit Claude", true], ["Kopieren", false]]) {
    const { k, p } = await seite("#ordner", direkt); await p.locator("[data-dateien-eingabe]").setInputFiles(DATEIEN);
    await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /2 Dateien|2 im Eingang/.test(document.body.innerText)); await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600);
    await p.locator("[data-ki-handlung]").first().click();
    if (!direkt) { await p.waitForTimeout(1200); for (const s of ["[data-ki-claude]", "[data-ki-kopieren]", "[data-ki-ziel]"]) if (!(await p.evaluate(() => window.__raus.length)) && await p.locator(s).count()) { await p.locator(s).first().click(); await p.waitForTimeout(800); } }
    await p.waitForFunction(() => window.__raus.length > 0).catch(() => {}); const raus = (await p.evaluate(() => window.__raus)).join("\n");
    soll(`${name}: beide Listen gehen hinaus, der Rest bleibt lesbar`, /=== D01 ===/.test(raus) && /=== D02 ===/.test(raus) && (raus.match(/Bitte bis Freitag/g) || []).length === 2, `${raus.length} Zeichen`);
    soll(`${name}: kein Name aus der Liste`, raus.length > 0 && !noch(raus).length, noch(raus).join(", ")); await k.close();
  }
  const { k, p } = await seite("pseudonymisierer.html", false); await p.locator("[data-datei-eingabe]").setInputFiles(DATEIEN); await p.waitForSelector("[data-stueck=D02]"); await p.locator("[data-kopieren]").click(); await p.waitForFunction(() => window.__raus.length > 0);
  const t = (await p.evaluate(() => window.__raus)).join("\n"); soll("Pseudonymisierer, Kopieren: kein Name aus der Liste", /Bitte bis Freitag/.test(t) && !noch(t).length, noch(t).join(", "));
  const [d] = await Promise.all([p.waitForEvent("download"), p.locator("[data-eine-datei]").click()]), datei = await readFile(await d.path(), "utf8"); soll("Pseudonymisierer, Datei für die KI: kein Name aus der Liste", /Bitte bis Freitag/.test(datei) && !noch(datei).length, noch(datei).join(", ")); await k.close();
} catch (e) { soll(`abgebrochen: ${String(e.message || e).split("\n")[0]}`, false); }
await browser.close(); server.close(); console.log(`Namen in Listen, gebaute App: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
