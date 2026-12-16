// Probe Ziel ①, Abschluss ⑤ und Rahmen-Vertrag (0.4.42, abgestimmt mit dem Hauptstrang der Familienakte) gegen die gebaute App.
// Erfundene Dateien (Testordner, ein selbst gezeichneter Scan).
//   node tests/ziel-probe.mjs              → grün
//   node tests/ziel-probe.mjs --gegenprobe → Hülle OHNE die neuen Haken (nur name + uebergeben): die Haken-Prüfungen müssen ROT werden,
//                                            ohne Hülle bleibt alles wie zuvor.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = process.argv.includes("--gegenprobe");
// Lern-Zählwerte, die die Hülle annimmt (Festlegung der Familienakte 14.12.2026)
const ERLAUBT = ["dateien.gelesen", "dateien.sortiert", "dateien.uebergeben", "dateien.doppelt", "dateien.gesperrt", "dateien.unlesbar", "vorschlag.bestaetigt", "vorschlag.korrigiert", "vorschlag.unsicher",
  "korrektur.bereich", "korrektur.art", "korrektur.absender", "korrektur.datum", "korrektur.frist", "korrektur.betrag", "korrektur.titel", "ki.gefragt", "ki.uebernommen", "ki.verworfen", "kategorie.neu", "regel.gelernt", "rueckgaengig"];
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url)); // --wurzel <Ordner mit app/ und testdaten/>: alter Stand
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0; const roteNamen = [];
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; roteNamen.push(name); console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const laden = async (p) => { await p.locator("[data-testordner]").click(); await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }); await p.waitForTimeout(600); };
const bestand = (p) => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok((t.result?.dateien || []).length); }; }; }));
const siebe = async (p) => { await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(300); for (let i = 0; i < 5; i++) { const k = p.locator("[data-durchsieben]"); if (await k.count() && await k.isEnabled()) { await k.click(); await p.waitForTimeout(400); } }
  // 2.28.121 (HS2 B6): fertig = von dir bestätigt (Regel der Familienakte) – also alles einmal bestätigen, wie Klaus es tut
  // Klaus 15.12.: oben EIN Haken „Bestätigen (n)“ bestätigt alle
  const b = p.locator("[data-bestaetigen-alle]"); if (await b.count() && !(await b.isChecked())) { await b.click(); await p.waitForTimeout(500); } };
const scanPdf = (p) => p.evaluate(async () => {
  await new Promise((ok, nein) => { const t = document.createElement("script"); t.src = "vendor/pdf-lib/pdf-lib.min.js"; t.onload = ok; t.onerror = nein; document.head.appendChild(t); });
  const c = document.createElement("canvas"); c.width = 600; c.height = 840; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 600, 840); x.fillStyle = "#000"; x.font = "28px sans-serif";
  ["Stadtwerke Beispielstadt GmbH", "Familie Beispiel", "Rechnung 2026", "Betrag 50,00 EUR"].forEach((t, i) => x.fillText(t, 40, 80 + i * 50));
  const png = await (await fetch(c.toDataURL("image/png"))).arrayBuffer();
  const d = await window.PDFLib.PDFDocument.create(); const b = await d.embedPng(png); d.addPage([595, 842]).drawImage(b, { x: 0, y: 0, width: 595, height: 842 });
  return [...await d.save()];
});

const browser = await chromium.launch();
try {
  console.log("Ohne Hülle (eigenständig): unverändert, Ziel und ein Abschluss-Knopf");
  { const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage(); const f = []; p.on("pageerror", (e) => f.push(String(e)));
    await p.goto(basis + "#ordner");
    soll("Ziel-Zeile oben: „Ziel: Private Akte (in diesem Browser)“ mit „Bestätigen?“", /Ziel:\s*Private Akte \(in diesem Browser\)/.test(await p.locator("[data-ziel-zeile]").innerText()) && await p.locator("[data-ziel-bestaetigen]").count() === 1);
    await p.locator("[data-ziel-bestaetigen]").click();
    soll("Bestätigt: Haken + „bestätigt“ statt Knopf", await p.locator("[data-ziel-bestaetigt]").count() === 1 && await p.locator("[data-ziel-bestaetigen]").count() === 0);
    await p.reload(); await p.waitForTimeout(500);
    soll("E4: die Bestätigung gilt dauerhaft (nach dem Neuladen noch bestätigt)", await p.locator("[data-ziel-bestaetigt]").count() === 1);
    await p.evaluate(() => { location.hash = "einstellungen"; }); await p.waitForTimeout(400);
    soll("Einstellungen: Karte „Texterkennung“ da", await p.locator("[data-einst-texterkennung]").count() === 1);
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(300); await laden(p); await siebe(p);
    const knopf = await p.locator("[data-abschluss-knopf]").innerText().catch(() => "");
    soll(`Sortieren: EIN Abschluss-Knopf („${knopf.trim()}“)`, await p.locator("[data-abschluss-knopf]").count() === 1 && /Private Akte.*\(\d+\)/.test(knopf));
    soll("ohne Hülle keine Fehler", f.length === 0, f.join(" | "));
    await ctx.close(); }
  console.log("Neues Gerät, Seite Sortieren (Klaus 14.12.: „grün mit Haken, obwohl nicht bestätigt“)");
  { const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } }); const p = await ctx.newPage(); const f = []; p.on("pageerror", (e) => f.push(String(e)));
    await p.goto(basis + "#ordner"); await laden(p); await siebe(p); await p.waitForTimeout(400);
    const z = p.locator("[data-abschluss] [data-ziel-zeile]");
    const frage = await p.evaluate(() => { const b = document.querySelector("[data-abschluss] [data-ziel-bestaetigen]"); if (!b) return null;
      const rgb = (c) => c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number), lum = (c) => { const [r, g, bb] = rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bb; };
      const cs = getComputedStyle(b), a = lum(cs.color), h = lum(cs.backgroundColor), [r, g] = rgb(cs.backgroundColor); return { text: b.textContent, kontrast: (Math.max(a, h) + 0.05) / (Math.min(a, h) + 0.05), rot: r > g + 60, knopf: b.classList.contains("button") }; });
    soll(`Neu: roter Knopf „Bestätigen?“, Kontrast ≥ 4,5 (${frage ? frage.kontrast.toFixed(1) : "fehlt"}), kein ✓`, !!frage && frage.text === "Bestätigen?" && frage.kontrast >= 4.5 && frage.rot && frage.knopf && await z.locator("[data-ziel-bestaetigt]").count() === 0);
    const k = p.locator("[data-abschluss-knopf]");
    soll(`Neu: Übergeben gesperrt und nennt den Grund („${await k.getAttribute("title")}“)`, /Erst das Ziel bestätigen/.test(await k.getAttribute("data-gesperrt") || "") && /Erst das Ziel bestätigen/.test(await k.getAttribute("title") || ""));
    await k.click({ force: true }); await p.waitForTimeout(150); // aria-disabled: Playwright klickt sonst nicht, ein Finger schon
    soll("Tipp auf den gesperrten Knopf: Fokus springt zur Ziel-Zeile, die Zeile leuchtet kurz auf", await p.evaluate(() => document.activeElement?.hasAttribute("data-ziel-bestaetigen")) && await z.evaluate((e) => e.classList.contains("hervor")));
    await p.locator("[data-abschluss] [data-ziel-bestaetigen]").click(); await p.waitForTimeout(200);
    soll("Nach dem Bestätigen: grün ✓ „bestätigt“, Übergeben frei", await z.getAttribute("data-ziel-stand") === "bestaetigt" && /bestätigt/.test(await z.locator("[data-ziel-bestaetigt]").innerText()) && !(await k.getAttribute("data-gesperrt")));
    await p.reload(); await p.waitForTimeout(600); await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
    soll("Nach dem Neuladen bleibt es bestätigt", await p.locator("[data-abschluss] [data-ziel-zeile]").getAttribute("data-ziel-stand") === "bestaetigt");
    // Übergabe an die Private Akte im neuen Fenster: nie still warten (Klaus 14.12.)
    await p.evaluate(() => { window.open = () => null; });
    const t0 = Date.now(); await p.locator("[data-abschluss-knopf]").click();
    const gesperrt = await p.waitForSelector("[data-akte-gesperrt]", { timeout: 2000 }).then(() => true).catch(() => false);
    soll(`Pop-up gesperrt → Meldung mit Grund und Link innerhalb 2 s (${Date.now() - t0} ms)`, gesperrt && /Pop-up gesperrt/.test(await p.locator("[data-akte-gesperrt]").innerText()) && await p.locator("[data-akte-gesperrt] a").count() === 1);
    const vorher = await bestand(p);
    await p.evaluate(() => { window.__doAkteWarteMs = 3000; window.open = () => ({ postMessage() {}, closed: false }); });
    await p.locator("[data-abschluss-knopf]").click();
    const laeuft = await p.waitForSelector("[data-akte-warten]", { timeout: 2000 }).then(() => true).catch(() => false);
    soll(`Warten sichtbar am Knopf: „Private Akte wird geöffnet … (n s)“ mit Abbrechen`, laeuft && /Private Akte wird geöffnet … \(\d+ s\)/.test(await p.locator("[data-akte-warten]").innerText()) && await p.locator("[data-akte-abbrechen]").count() === 1);
    await p.waitForSelector("[data-akte-warten]", { state: "detached", timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500);
    const nachher = await bestand(p), mld = (await p.locator("[data-meldung]").allInnerTexts()).join(" ");
    soll(`Keine Antwort → „nicht geantwortet – nochmal versuchen“, Dateien bleiben (${vorher} → ${nachher})`, /nicht geantwortet – nochmal versuchen/.test(mld) && nachher === vorher, mld.slice(0, 120));
    await p.locator("[data-abschluss-knopf]").click(); await p.waitForSelector("[data-akte-abbrechen]", { timeout: 2000 }); await p.locator("[data-akte-abbrechen]").click(); await p.waitForTimeout(400);
    const nachAb = { w: await p.locator("[data-akte-warten]").count(), b: await bestand(p), m: (await p.locator("[data-meldung]").allInnerTexts()).join(" ").slice(0, 120) };
    soll("Abbrechen → sofort zu Ende, Dateien bleiben", nachAb.w === 0 && nachAb.b === vorher && /abgebrochen/.test(nachAb.m), JSON.stringify(nachAb));
    soll("Neues Gerät: keine Fehler", f.length === 0, f.join(" | "));
    await ctx.close(); }

  console.log(`Im Rahmen ${G ? "(Gegenprobe: ältere Hülle ohne neue Haken)" : "(mit allen Haken)"}`);
  { const ctx = await browser.newContext({ viewport: { width: 1100, height: 850 } });
    await ctx.addInitScript((alt) => {
      window.__vorgaenge = []; window.__ocr = 0; window.__paket = null; window.__lernen = null;
      window.DO_RAHMEN = { name: "Private Akte", uebergeben: async (p) => {
        window.__paket = { kennungen: p.dateien.map((d) => d.kennung), pfade: p.dateien.map((d) => d.pfad), nurBestaetigt: p.nurBestaetigt, index: JSON.parse(p.index).dateien.map((d) => d.name) };
        // die erste Datei nimmt die Hülle nicht an (R5)
        return alt ? { ok: true } : { ok: true, je: p.dateien.map((d, i) => i === 0 ? { kennung: d.kennung, ok: false, grund: "schon in der Akte" } : { kennung: d.kennung, ok: true }) }; } };
      if (!alt) Object.assign(window.DO_RAHMEN, { ziel: { name: "Private Akte · Eingang", art: "eingang" }, zielAendern: async () => null,
        fortschritt: (v) => window.__vorgaenge.push(v), ocr: async () => { window.__ocr++; return [{ text: "Hülle liest", y: 10, x: 5, w: 50, h: 3 }]; },
        lernen: (w) => { window.__lernen = w; }, schrift: 1.25 });
    }, G);
    const p = await ctx.newPage(); const f = []; p.on("pageerror", (e) => f.push(String(e))); p.on("dialog", (d) => d.accept());
    await p.goto(basis + "#ordner");
    const fs = await p.evaluate(() => [getComputedStyle(document.documentElement).fontSize, (() => { window.dispatchEvent(new CustomEvent("do-rahmen-schrift", { detail: 1.5 })); return getComputedStyle(document.documentElement).fontSize; })()]);
    soll(`Rahmen 8: Schriftstufe der Hülle gilt (${fs.join(" → ")})`, fs[0] === "20px" && fs[1] === "24px");
    await p.evaluate(() => window.dispatchEvent(new CustomEvent("do-rahmen-schrift", { detail: 1.25 })));
    soll("Rahmen 1: Ziel der Hülle wird gezeigt („Private Akte · Eingang“, mit „ändern“)", /Private Akte · Eingang/.test(await p.locator("[data-ziel-zeile]").innerText()) && await p.locator("[data-ziel-aendern]").count() === 1);
    // ③ Stapel-Schritt mit einem gescannten PDF (nur Bild): gelesen wird mit der Texterkennung der Hülle
    const scan = await scanPdf(p);
    await p.locator("[data-dateien-eingabe]").setInputFiles({ name: "Scan.pdf", mimeType: "application/pdf", buffer: Buffer.from(scan) });
    await p.waitForSelector("[data-stapel-pruefen=Wählen]", { timeout: 20000 });
    await p.locator("[data-stapel-weiter]").first().click();
    await p.waitForSelector("[data-stapel-pruefen=Trennen] [data-stapel-briefe]", { timeout: 90000 }).catch(() => {});
    soll(`Rahmen 3: die Hülle liest den Scan (${await p.evaluate(() => window.__ocr)}×)`, await p.evaluate(() => window.__ocr) >= 1);
    await p.locator("[data-stapel-weiter]").first().click({ timeout: 20000 }).catch(() => {});
    await p.locator("[data-stapel-fertig]").click({ timeout: 30000 }).catch(() => {});
    await p.waitForFunction(() => !document.querySelector("[data-stapel-pruefen]") && !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {});
    await laden(p);
    const vg = await p.evaluate(() => window.__vorgaenge);
    const ids = [...new Set(vg.map((v) => v.id))];
    soll(`Rahmen 2: Fortschritt je Vorgang benannt ({id, name, n, gesamt}), jeder endet (${ids.join(", ")})`, ids.length >= 2 && vg.some((v) => typeof v.name === "string" && "n" in v && "gesamt" in v) && ids.every((id) => vg.filter((v) => v.id === id).slice(-1)[0]?.ende === true));
    await siebe(p);
    await p.waitForTimeout(2600);
    const lern = await p.evaluate(() => window.__lernen);
    soll(`Rahmen 6: Lern-Zählwerte an die Hülle, nur Schlüssel und Zahlen (${lern ? lern.length : 0})`, Array.isArray(lern) && lern.length > 0 && lern.length <= 60 && lern.every((w) => w.abschnitt === "organizer" && ERLAUBT.includes(w.schluessel) && Number.isInteger(w.anzahl) && w.anzahl >= 1 && w.anzahl <= 1e6) && lern.some((w) => w.schluessel === "dateien.gelesen"), JSON.stringify(lern?.slice(0, 6)));
    const gesperrt = await p.locator("[data-abschluss-knopf]").getAttribute("title");
    soll(`Abschluss gesperrt, solange das Ziel nicht bestätigt ist – mit Grund („${gesperrt}“)`, /Erst das Ziel bestätigen/.test(gesperrt || "") && await p.locator("[data-abschluss].card, [data-abschluss] .card").count() === 0);
    await p.locator("[data-abschluss] [data-ziel-bestaetigen]").click(); await p.waitForTimeout(300);
    const fertigVorher = Number((await p.locator("[data-abschluss-knopf]").innerText()).match(/\((\d+)\)/)?.[1] || 0);
    await p.waitForTimeout(800); const alle = await bestand(p);
    await p.locator("[data-abschluss-knopf]").click();
    await p.waitForFunction(() => window.__paket, null, { timeout: 60000 });
    const pk = await p.evaluate(() => window.__paket); await p.waitForTimeout(900);
    soll(`Rahmen 4: Abschluss nur Bestätigtes: ${pk.pfade.length} von ${alle} (= ${fertigVorher} fertig), je mit Kennung`, pk.pfade.length === fertigVorher && pk.pfade.length > 0 && pk.pfade.length < alle && pk.kennungen.every((k) => typeof k === "string" && k.length > 5) && pk.nurBestaetigt === true);
    const fz = await p.locator("[data-zeile-fehler]").allInnerTexts();
    soll(`Rahmen 5: Antwort je Brief – die abgewiesene Zeile bleibt und zeigt den Grund (${fz.join(" | ")})`, fz.length === 1 && /schon in der Akte/.test(fz[0]) && /1× schon in der Akte/.test(await p.locator("[data-meldung]").first().innerText().catch(() => "")));
    const nachher = await bestand(p);
    soll(`Angenommenes verlässt den Organizer, Abgewiesenes und Unfertiges bleiben (vorher ${alle}, nachher ${nachher})`, nachher === alle - pk.pfade.length + (G ? 0 : 1));
    soll("Rahmen: keine Fehler in der Seite", f.length === 0, f.join(" | "));
    await ctx.close(); }
  if (!G) {
    console.log("Im Rahmen der Familienakte (Antwort je Pfad: angenommen → später abgelegt/fehler über „do-rahmen-brief“)");
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 850 } });
    await ctx.addInitScript(() => {
      window.__paket = null;
      window.DO_RAHMEN = { name: "Familienakte", uebergeben: async (p) => { window.__paket = p.dateien.map((d) => d.pfad);
        return { ok: true, text: "Angenommen.", je: p.dateien.map((d, i) => i === 0 ? { pfad: d.pfad, name: d.datei.name, stand: "fehlt", text: "ließ sich nicht lesen – bitte neu hinzufügen." } : { pfad: d.pfad, name: d.datei.name, stand: "angenommen", text: "Wird in die Familienakte abgelegt …" }) }; } };
    });
    const p = await ctx.newPage(); const f = []; p.on("pageerror", (e) => f.push(String(e))); p.on("dialog", (d) => d.accept());
    await p.goto(basis + "#ordner"); await laden(p); await siebe(p);
    await p.locator("[data-abschluss] [data-ziel-bestaetigen]").click(); await p.waitForTimeout(300);
    await p.waitForTimeout(800); const alle = await bestand(p);
    await p.locator("[data-abschluss-knopf]").click();
    await p.waitForFunction(() => window.__paket, null, { timeout: 60000 });
    const pk = await p.evaluate(() => window.__paket); await p.waitForTimeout(900);
    const unterwegs = await p.locator("[data-zeile-unterwegs]").count(), nach1 = await bestand(p);
    soll(`FA 1: „angenommen“ bleibt bis zur Ablage in der Liste mit Hinweis (${unterwegs} von ${pk.length} unterwegs, ${nach1} von ${alle} da)`, pk.length >= 3 && unterwegs >= 1 && nach1 === alle);
    soll("FA 2: „fehlt“ steht mit Grund an der Zeile", /bitte neu hinzufügen/.test((await p.locator("[data-zeile-fehler]").allInnerTexts()).join(" ")));
    await p.evaluate((pf) => { dispatchEvent(new CustomEvent("do-rahmen-brief", { detail: { uebergabe: "x", pfad: pf[1], name: "a", stand: "abgelegt", text: "" } }));
      dispatchEvent(new CustomEvent("do-rahmen-brief", { detail: { uebergabe: "x", pfad: pf[2], name: "b", stand: "fehler", text: "Tresor gesperrt – nicht abgelegt." } })); }, pk);
    await p.waitForTimeout(1200);
    const nach2 = await bestand(p), fz = (await p.locator("[data-zeile-fehler]").allInnerTexts()).join(" | ");
    soll(`FA 3: „abgelegt“ → verlässt den Organizer (${nach2} = ${alle} − 1)`, nach2 === alle - 1);
    soll(`FA 4: „fehler“ → Grund an der Zeile, Datei bleibt (${fz})`, /Tresor gesperrt/.test(fz));
    soll("FA: keine Fehler in der Seite", f.length === 0, f.join(" | "));
    // FA-Hauptstrang 15.12.: Haken „speicherFrei“ nach Freigeben/Leeren, Ereignis „do-rahmen-leeren“ vom Knopf der Akte
    await p.evaluate(() => { window.__frei = 0; window.DO_RAHMEN.speicherFrei = () => { window.__frei++; }; });
    await p.evaluate(() => dispatchEvent(new CustomEvent("do-rahmen-leeren"))); await p.waitForTimeout(1500);
    const nach3 = await bestand(p), frei = await p.evaluate(() => window.__frei);
    soll(`FA 5: „do-rahmen-leeren“ leert den Organizer (${nach3} übrig) und ruft „speicherFrei“ der Hülle (${frei}×)`, nach3 === 0 && frei >= 1);
    await ctx.close();
  }
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) {
  const haken = ["Rahmen 1", "Rahmen 2", "Rahmen 3", "Rahmen 5", "Rahmen 6", "Rahmen 8"];
  const ok = haken.every((h) => roteNamen.some((n) => n.startsWith(h))) && !roteNamen.some((n) => /^(Ziel-Zeile|Bestätigt|E4|Einstellungen|Sortieren|ohne Hülle)/.test(n));
  console.log(`Gegenprobe: ${rot} ROT – ${ok ? "die Haken-Prüfungen sind rot, ohne Hülle bleibt alles grün (wie erwartet)" : "NICHT wie erwartet"}`);
  process.exit(ok ? 0 : 1);
}
console.log(`Ziel und Rahmen-Vertrag: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
