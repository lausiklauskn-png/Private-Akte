// Probe „Auch bei n weiteren übernehmen?“ (0.4.57, HS5/Klaus 23.12.2026): Person einer Gehaltsabrechnung mit dem Stift berichtigt → die übrigen mit derselben
// „Pers.-Nr.“ folgen auf Tipp, umkehrbar; Haken bleiben gültig. Nur erfundene Daten.
//   node tests/vorbild-angebot-probe.mjs [--fotos]              → grün
//   node tests/vorbild-angebot-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const GEGEN = process.argv.includes("--wurzel");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };


const W = (wert, sicher, grund, quelle = "regel") => ({ wert, sicher, grund, quelle }), FP = ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"];
const T = (m0) => { const m = { April: "", Juni: "Mai" }[m0] ?? m0; return `Probhandel KG · Industriestraße 9 · 01234 Probstadt\nGehaltsabrechnung ${m}${m && " 2025"}\nPers.-Nr. 004711\nLohnsteuer 300,00 Krankenversicherung 200,00 Rentenversicherung 250,00\nGesamt-Brutto 3.100,00 EUR\nAuszahlung 2.051,17 EUR`; };
// April: weder Monat noch Datum lesbar; Mai und Juni tragen (falsch gelesen) denselben Monat
const DATUM = { Januar: "2025-01-31", Februar: "2025-02-28", "März": "2025-03-31", Mai: "2025-05-31", Juni: "2025-05-31" };
const brief = (n, haken) => { const d = { pfad: `Lohn/${n}.pdf`, name: `${n}.pdf`, art: "pdf", groesse: 2000, geaendert: 0, stufe: 5, kopfText: T(n), volltext: T(n), felder: { schriftstueck: W("Abrechnung", true, "Überschrift"), absender: W("Probhandel KG", true, "Briefkopf"), kategorie: W("Rente, Arbeit & Sozialversicherung", true, "von dir bestätigt", "du"), ...(DATUM[n] ? { datum: W(DATUM[n], true, "Abrechnungsmonat") } : {}), betrifft: W("Ole Falsch", true, "von dir bestätigt", "du"), nummern: [] }, bestaetigt: { kategorie: true, betrifft: true } };
  if (haken) { d.haken = true; d.hakenFp = FP.map((k) => d.felder[k]?.wert ?? "").join("\u241f"); } return d; };
const idb = (p, wert) => p.evaluate((w) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const s = r.result.transaction("kv", w ? "readwrite" : "readonly").objectStore("kv"), q = w ? s.put(w, "zustand") : s.get("zustand"); q.onsuccess = () => { const v = q.result; r.result.close(); ok(v); }; }; }), wert);
const browser = await chromium.launch(); const { kernStand } = await import("./_kern-stand.mjs");

const namen = ["Januar", "Februar", "März", "April", "Mai", "Juni"], person = async (p) => Object.fromEntries((await idb(p)).dateien.map((d) => [d.pfad.slice(5, -4), d.felder.betrifft?.wert]));
try { const k = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: process.argv.includes("--fotos") ? 2 : 1 }), stand = await kernStand(WURZEL); await k.addInitScript((s) => localStorage.setItem("do-kern-stand-v1", s), stand);
  const p = await k.newPage(); p.setDefaultTimeout(GEGEN ? 5000 : 15000); p.on("dialog", (d) => void d.accept()); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + "#ordner"); await p.waitForTimeout(700); await idb(p, { dateien: namen.map((n, i) => brief(n, i === 2 || i === 3)), stufe: 5, verlauf: [], regeln: [], ordnerName: "Lohn", quelle: "auswahl" }); await p.reload(); await p.waitForTimeout(2000);
  await p.evaluate(() => { location.hash = "finden"; }); await p.waitForTimeout(500);
  await p.locator('[data-datei="Januar.pdf"], [data-datei="Lohn/Januar.pdf"]').first().locator("xpath=ancestor-or-self::*[.//button[contains(@aria-label,'ndern') or contains(@title,'ndern') or contains(@title,'earbeiten')]][1]").locator("button[title*='ndern'], button[aria-label*='ndern'], button[title*='earbeiten']").first().click();
  await p.locator('[data-feld-chip="betrifft"]').first().click(); await p.locator("[data-wert]").first().fill("Mara Testfeld"); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  if ((await person(p)).Januar !== "Mara Testfeld") { await p.locator("[data-formular] button[type=submit], [data-aendern-ok], button:has-text('Übernehmen')").first().click().catch(() => {}); }
  await p.waitForTimeout(900); const vor = await person(p); soll(`Stift: Januar gehört jetzt Mara (${JSON.stringify(vor)})`, vor.Januar === "Mara Testfeld");
  const karte = p.locator("[data-vorbild-angebot]"), da = await karte.count(); soll("Karte „auch bei 5 weiteren übernehmen?“ mit Grund und alt → neu", da === 1 && /5 weiteren/.test(await karte.innerText()) && /Personalnummer/.test(await karte.innerText()) && /Ole Falsch → Mara Testfeld/.test(await karte.innerText()));
  { const t = p.locator("[data-titel-angebot]"), x = (await t.count()) ? await t.innerText() : ""; // HS5 23.12.: 12 Abrechnungen dürfen nie denselben Namen bekommen
    soll("Umbenennen: jeder Brief bekommt sein eigenes Datum", /Februar 2025/.test(x) && /März 2025/.test(x) && !/Januar 2025/.test(x), x.replace(/\n/g, " | ").slice(0, 300));
    soll("Umbenennen: ohne Datum bleibt der Name, und das steht da", /fehlt[^\n]*April\.pdf/.test(x)); soll("Umbenennen: zwei gleiche Namen werden nicht angeboten, sondern gemeldet", /denselben Namen[^\n]*Mai\.pdf, Juni\.pdf/.test(x) && !/Mai 2025/.test(x)); }
  soll("ohne Tipp ändert sich nichts Bestätigtes", vor.Februar === "Ole Falsch" && vor.April === "Ole Falsch");
  if (da) { if (process.argv.includes("--fotos")) for (const [w, h] of [[1280, 800], [360, 740]]) { await p.setViewportSize({ width: w, height: h }); await karte.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await p.screenshot({ path: join(WURZEL, `docs/vorschau/0.4.57/vorbild-angebot-${w}x${h}.png`) }); }
    await p.setViewportSize({ width: 360, height: 740 }); const breit = await p.evaluate(() => document.documentElement.scrollWidth); soll(`Handy: nichts ragt über den Rand (${breit})`, breit <= 360); await p.setViewportSize({ width: 1280, height: 800 });
    await p.locator('[data-vorbild-wahl="Lohn/Februar.pdf"]').uncheck(); await p.locator("[data-vorbild-ja]").click(); await p.waitForTimeout(900); const nach = await person(p);
    soll(`übernommen bei den angehakten, nicht beim abgewählten (${JSON.stringify(nach)})`, nach["März"] === "Mara Testfeld" && nach.April === "Mara Testfeld" && nach.Februar === "Ole Falsch");
    soll("gültige Haken bleiben gültig", (await idb(p)).dateien.filter((d) => d.haken && d.hakenFp === FP.map((f) => d.felder[f]?.wert ?? "").join("\u241f")).length === 2);
    await p.locator("[data-sammel-rueckgaengig]").first().click(); await p.waitForTimeout(900); const zur = await person(p); soll("„Rückgängig“ stellt die anderen wieder her, deine Korrektur bleibt", zur["März"] === "Ole Falsch" && zur.April === "Ole Falsch" && zur.Januar === "Mara Testfeld"); }
  // neun Dateien einer Gruppe in „Fertig sortiert“, acht angehakt – Bereich bei einer geändert (vorher änderte sich nur diese eine)
  { const V = "Beschäftigung · Arbeitgeber Betriebsnr. 99000011", M = (i, gruppe) => { const d = brief(`Meldung ${i}`, false), t = `Meldebescheinigung ${i}\nBeispieltext ohne Nummer`; Object.assign(d, { kopfText: t, volltext: t, vorgang: gruppe ? V : "Anderer Vorgang", haken: true }); d.felder = { ...d.felder, absender: W(`Amt ${i}`, true, "Briefkopf"), betrifft: W("Mara Testfeld", true, "von dir bestätigt", "du") }; d.hakenFp = FP.map((f) => d.felder[f]?.wert ?? "").join("\u241f"); return d; };
    const l = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => M(i, true)).concat([10, 11].map((i) => M(i, false))); l[4].haken = false; delete l[4].hakenFp;
    await p.evaluate(() => { location.hash = "sortieren"; localStorage.setItem("do-liste-offen-v1", JSON.stringify({ pruefen: true, fertig: true, arbeit: true })); }); await idb(p, { dateien: l, stufe: 5, verlauf: [], regeln: [], ordnerName: "Lohn", quelle: "auswahl" }); await p.reload(); await p.waitForTimeout(2200);
    const bereich = async () => (await idb(p)).dateien.filter((d) => d.felder.kategorie?.wert === "Finanzen & Konten").length;
    const zeile = p.locator("[data-absender-gruppe]").filter({ hasText: "99000011" }).first(); await zeile.locator("[data-stift]").first().click(); await p.locator('[data-feld-chip="kategorie"]').first().click(); await p.locator("[data-wert]").first().selectOption("Finanzen & Konten"); await p.locator("[data-feld-aendern] [data-uebernehmen]").first().click(); await p.waitForTimeout(900);
    const karte = p.locator("[data-vorbild-angebot]"), t = (await karte.count()) ? await karte.innerText() : ""; soll("Stift an einer angehakten: Rückfrage für die übrigen angehakten der Gruppe (7 – ohne die nicht angehakte und die andere Gruppe)", /7 weiteren/.test(t) && /mit angehakt/.test(t), t.replace(/\n/g, " | ").slice(0, 200));
    const fotos = async (name, wo) => { if (process.argv.includes("--fotos")) for (const [w, h] of [[1280, 800], [360, 740]]) { await p.setViewportSize({ width: w, height: h }); await wo.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await p.screenshot({ path: join(WURZEL, `docs/vorschau/0.4.57/${name}-${w}x${h}.png`) }); } await p.setViewportSize({ width: 1280, height: 800 }); };
    if (t) { await fotos("angehakt", karte); await p.locator("[data-vorbild-ja]").click(); await p.waitForTimeout(900); const n = await bereich(); soll(`nach „übernehmen“ haben alle acht den neuen Bereich (${n})`, n === 8); await p.locator("[data-sammel-rueckgaengig]").first().click(); await p.waitForTimeout(900); const z = await bereich(); soll(`Rückgängig: nur die eigene Änderung bleibt (${z})`, z === 1); }
    const k2 = p.locator(`[data-sammel-fertig="Anderer Vorgang"]`), da2 = await k2.count(); soll("„Diese 2 ändern“ an der Gruppe in „Fertig sortiert“", da2 === 1 && /Diese 2 ändern/.test(await k2.innerText()));
    if (da2) { await fotos("fertig-gemeinsam", k2); await k2.click(); await p.locator("[data-sammel-feld]").selectOption("betrifft"); await p.locator("[data-sammel-wert]").fill("Lina Probe"); await p.locator("[data-sammel-uebernehmen]").click(); await p.waitForTimeout(900);
      const g = (await idb(p)).dateien.filter((d) => d.vorgang === "Anderer Vorgang"); soll("beide geändert, ihre Haken gelten weiter", g.length === 2 && g.every((d) => d.felder.betrifft.wert === "Lina Probe" && d.haken && d.hakenFp === FP.map((f) => d.felder[f]?.wert ?? "").join("\u241f"))); } }
  soll("keine Fehler in der Seite", !fehler.length, fehler[0]); await k.close();
} catch (e) { rot++; console.log(`  ✗ ROT: abgebrochen – ${String(e.message || e).split("\n").slice(0, 3).join(" ")}`); }
await browser.close(); server.close(); console.log(`Vorbild-Angebot: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
