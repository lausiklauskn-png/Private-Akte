// Probe 2.28.125 (HS5/Klaus 18.12., für BookLedger): Steckbrief zeigt den Hauptbetrag mit Rolle, aufgeklappt alle Beträge je mit Stift;
// eine Änderung gilt als „von dir“ und steht im gemerkten Stand. Erfundene Daten.
//   node tests/betraege-probe.mjs                        → grün   (DO_FOTOS=<Ordner> → Fotos 360/1280)
//   node tests/betraege-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import vm from "node:vm";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : HIER;
const G = process.argv.includes("--wurzel");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) { if (!FOTOS) return; for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(250);
  await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); } await p.setViewportSize({ width: 1280, height: 860 }); }
const ABR = `Muster Spedition GmbH · Hafenstraße 9 · 12345 Beispielstadt\nHerrn\nErik Beispiel\nAbrechnung der Brutto-Netto-Bezüge  November 2002
1000 Gehalt                         2.556,46 EUR\nGesamt-Brutto                       2.556,46 EUR\nLohnsteuer                            412,08 EUR
Aufgelaufene Jahreswerte   Netto-Verdienst                       1.692,54 EUR\nGesamt-Brutto 8.904,12 EUR   Netto-Bezüge / Netto-Abzüge
Auszahlung ** 5.703,73 EUR   Mehraufwendung für Verpflegung        107,31 EUR\nSumme Netto Be-/Abzüge                 107,31 EUR
Auszahlung   3.520,21 DM          Auszahlung   1.799,85 EUR`;
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles({ name: "Gehalt November 2002.txt", mimeType: "text/plain", buffer: Buffer.from(ABR) });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
  for (let i = 0; i < 6 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(500); }
  await p.locator("[data-auge]").first().click(); await p.waitForTimeout(400);
  const haupt = await p.locator("[data-betrag-haupt]").innerText().catch(() => "");
  soll(`Steckbrief: Hauptbetrag mit Rolle („${haupt}“)`, /^1\.799,85 € · Auszahlung/.test(haupt));
  await p.locator("[data-betraege] summary").click().catch(() => {}); await p.waitForTimeout(200);
  const rollen = await p.locator("[data-betrag-rolle]").evaluateAll((l) => l.map((e) => e.getAttribute("data-betrag-rolle")));
  soll(`aufgeklappt alle Beträge, je mit Stift (${rollen.join(", ")})`, ["auszahlung", "brutto", "netto", "verpflegung"].every((r) => rollen.includes(r)) && await p.locator("[data-betrag-stift]").count() === rollen.length);
  await foto(p, "betraege-steckbrief", "[data-betraege]");
  await p.locator('[data-betrag-rolle="netto"] [data-betrag-stift]').click().catch(() => {});
  await p.locator("[data-betrag-feld]").fill("1.700,00").catch(() => {});
  await p.locator("[data-betrag-speichern]").click().catch(() => {}); await p.waitForTimeout(1000);
  const netto = await p.locator('[data-betrag-rolle="netto"]').innerText().catch(() => "");
  soll(`Stift: Netto geändert, „von dir“ (${netto.replace(/\s+/g, " ")})`, /1\.700,00 €/.test(netto) && /von dir/.test(netto));
  const st = await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("zustand"); g.onsuccess = () => ok(g.result); }; r.onerror = () => ok(null); }));
  const b = (st?.dateien?.[0]?.betraege || []).find((x) => x.rolle === "netto");
  soll(`gemerkt: Netto 170000 Cent, Quelle „du“ (${JSON.stringify(b)})`, b?.cent === 170000 && b?.quelle === "du");
  // 0.4.64: von Hand ohne Tausenderpunkt – vorher wurde aus „1318,75“ still 318,75; ein Strich statt der Eins wird nicht angenommen
  await p.locator('[data-betrag-rolle="netto"] [data-betrag-stift]').click().catch(() => {});
  await p.locator("[data-betrag-feld]").fill("I 318,75").catch(() => {}); await p.locator("[data-betrag-speichern]").click().catch(() => {}); await p.waitForTimeout(300);
  soll("„I 318,75“ wird nicht angenommen, das Feld bleibt offen und sagt, wie es geht", /1\.234,56/.test(await p.locator("[data-betrag-feld]").evaluate((e) => e.validationMessage).catch(() => "")));
  await p.locator("[data-betrag-feld]").fill("1318,75").catch(() => {}); await p.locator("[data-betrag-speichern]").click().catch(() => {}); await p.waitForTimeout(400);
  const n2 = (await p.locator('[data-betrag-rolle="netto"]').innerText().catch(() => "")).replace(/\s+/g, " ");
  soll(`„1318,75“ von Hand → 1.318,75 € (${n2})`, /1\.318,75 €/.test(n2));
  await k.close();
  // 0.4.64: Plan der KI ohne Tausenderpunkt und mit einem Betrag, den es im Text nicht gibt
  const RG = (nr) => `Muster Glas GmbH\nGlasweg 3 · 12345 Beispielstadt\nRechnung Nr. 47${nr}\nDatum: 03.11.2026\nGlas und Arbeit\nEndsumme 1.318,75 EUR`;
  const k2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k2.addInitScript(() => { window.__kopiert = []; window.open = () => null;
    try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
    try { localStorage.setItem("do-ki-weg", "kopieren"); localStorage.setItem("do-ki-rueckfragen", "aus"); } catch { /* */ } });
  const q = await k2.newPage(); q.setDefaultTimeout(G ? 5000 : 15000); q.on("dialog", (d) => void d.accept());
  await q.goto(basis + "#ordner"); await q.waitForTimeout(500);
  await q.locator("[data-dateien-eingabe]").setInputFiles(["richtig", "falsch"].map((n, i) => ({ name: `${n}.txt`, mimeType: "text/plain", buffer: Buffer.from(RG(11 + i)) })));
  await q.waitForTimeout(1500); await q.evaluate(() => { location.hash = "sortieren"; }); await q.waitForTimeout(400);
  for (let i = 0; i < 8 && await q.locator("[data-durchsieben]:not([disabled])").count(); i++) { await q.locator("[data-durchsieben]").click(); await q.waitForTimeout(400); }
  await q.evaluate(() => { location.hash = "ordner"; }); await q.waitForTimeout(500);
  await q.locator("[data-ordner-alle]").click().catch(() => {}); await q.waitForTimeout(200); await q.locator("[data-ordner-ki]").click().catch(() => {}); await q.waitForTimeout(800);
  await q.locator("[data-ki-erstellen]").click().catch(() => {}); await q.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
  await q.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await q.waitForTimeout(500);
  const auf = (await q.evaluate(() => window.__kopiert.at(-1))) || "", nr = /⟦AUFTRAG ([^⟧]+)⟧/.exec(auf)?.[1], ken = [...auf.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
  const falschK = ken.find((x, i) => /4712/.test(auf.slice(auf.indexOf(`=== ${x} ===`), ken[i + 1] ? auf.indexOf(`=== ${ken[i + 1]} ===`) : undefined))) || ken[1];
  await q.locator("[data-ki-antwort]").fill("```json\n" + JSON.stringify({ ...(nr ? { auftrag: nr } : {}), plan: ken.map((x) => ({ kennung: x, bereich: "Verträge & Abonnements", fristen: [], sicher: "hoch", begruendung: "Glas.", betraege: [{ rolle: "zu-zahlen", betrag: x === falschK ? "2718,28" : "1318,75" }] })) }) + "\n```").catch(() => {});
  await q.locator("[data-ki-lesen]").click().catch(() => {}); await q.waitForTimeout(500); await q.locator("[data-ki-bestaetigen]").click().catch(() => {}); await q.waitForTimeout(1500);
  const st2 = await q.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("zustand"); g.onsuccess = () => ok(g.result); }; r.onerror = () => ok(null); }));
  const ds = (st2?.dateien || []).map((d) => ({ feld: d.felder?.betrag, b: (d.betraege || []).find((x) => x.rolle === "zu-zahlen"), t: d.volltext || "" })), gut = ds.filter((d) => d.b?.sicher), offen = ds.filter((d) => d.b && !d.b.sicher);
  soll(`Plan der KI „1318,75“ → 131875 Cent, sicher (${JSON.stringify(gut.map((d) => d.b))})`, ken.length === 2 && gut.length === 1 && gut[0].b.cent === 131875 && gut[0].b.quelle === "ki");
  soll(`Plan der KI „2718,28“ steht nicht im Text → 1.318,75 bleibt, „bitte prüfen“ (${JSON.stringify(offen.map((d) => [d.b?.cent, d.feld?.wert, d.feld?.grund?.slice(0, 60)]))})`, offen.length === 1 && offen[0].b.cent === 131875 && /^bitte prüfen/.test(offen[0].feld?.grund || "") && /1\.318,75/.test(offen[0].feld?.wert || ""));
  await k2.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); }
console.log(`Beträge (Oberfläche): ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
