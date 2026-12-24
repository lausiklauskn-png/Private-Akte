// Probe „Bestätigen“ (2.28.121, HS2 Block B, Klaus 15.12.: Haken-Liste): „fertig“ im Organizer heißt genau, was die Familienakte annimmt. Gegen die gebaute App und die
// ECHTE Regel der Familienakte (tests/fa/, byte-gleich mit Pin: node tools/fa-regel-nachziehen.mjs). Nur erfundene Dateien (Testordner).
//   node tests/bestaetigen-probe.mjs                      → grün
//   node tests/bestaetigen-probe.mjs --wurzel <alter Stand> → Gegenprobe (vor Block B): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { pruefen as pinPruefen } from "../tools/fa-regel-nachziehen.mjs";
import { organizerRahmenPlan } from "./fa/organizer-rahmen.ts";
import { organizerUebernahme, organizerSchluessel } from "./fa/organizer-uebernahme.ts";
import { KATEGORIEN } from "../lib/kategorien.ts";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : HIER;
const GEGEN = WURZEL !== HIER;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".traineddata": "application/octet-stream", ".gz": "application/gzip" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0; const roteNamen = [];
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; roteNamen.push(name); console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };

const FOTOS = process.env.DO_FOTOS;
let STAND = "abgelegt";
async function foto(p, name, sel) {
  if (!FOTOS) return;
  for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(400);
    await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); }
  await p.setViewportSize({ width: 1280, height: 900 });
}
const pin = pinPruefen();
soll("Regel der Familienakte byte-gleich mit Pin (tests/fa/)", pin.length === 0, pin.join(" · "));

// Die Familienakte im Rahmen: prüft jede Übergabe mit ihrer echten Regel und antwortet je Datei wie app/organizer-seite.tsx
const uebergaben = [];
function familienakte(index, dateien) {
  const plan = organizerRahmenPlan(index, dateien);
  const s = plan.index ? organizerUebernahme(plan.index, dateien.map((d) => ({ name: d.name, size: d.size })), KATEGORIEN) : null;
  const fertig = dateien.filter((d) => !plan.mehrdeutig.includes(d.name.toLocaleLowerCase("de")) && !!s?.vorschlaege.get(organizerSchluessel(d))?.fertig);
  uebergaben.push({ gesendet: dateien.length, fertig: fertig.length });
  if (process.env.DO_DEBUG) { const idx = JSON.parse(index); for (const d of dateien) if (!fertig.includes(d)) { const e = idx.dateien.find((x) => x.pfad === d.pfad); if (e?.sicherheit?.kategorie === "von dir") console.log("abgelehnt trotz von dir:", d.name, d.pfad, d.size, JSON.stringify(e.sicherheit), e.kategorie, e.pruefstand, e.doppeltVon, plan.mehrdeutig.includes(d.name.toLocaleLowerCase("de")), JSON.stringify(s?.vorschlaege.get(organizerSchluessel(d))?.vorschlag)); } }
  const je = dateien.map((d) => fertig.includes(d) ? { pfad: d.pfad, name: d.name, stand: STAND } : { pfad: d.pfad, name: d.name, stand: "unbestaetigt", text: "Noch nicht von dir bestätigt – bleibt im Organizer." });
  return { ok: fertig.length > 0, text: `${fertig.length} von ${dateien.length} angenommen.`, je };
}


// 0.4.44: den gemerkten Stand außerhalb der App ändern (die App ist dabei geschlossen, damit sie ihn nicht überschreibt)
async function standAendern(p, fn) {
  await p.goto(basis + "version.json"); await p.waitForTimeout(600);
  await p.evaluate(async (code) => { const f = new Function("d", code); await new Promise((ok, nein) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onerror = nein; r.onsuccess = () => {
    const db = r.result, t = db.transaction("kv", "readwrite"), st = t.objectStore("kv"), g = st.get("zustand");
    g.onsuccess = () => { const z = g.result; z.dateien = z.dateien.map((d) => f(d) || d); st.put(z, "zustand"); }; t.oncomplete = () => { db.close(); ok(); }; t.onerror = nein; }; }); }, fn);
  await p.goto(basis + "#sortieren"); await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(800);
}
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.exposeFunction("__fa", (index, dateien) => familienakte(index, dateien));
  // 0.4.45: Listen ab Werk zu (8 Zeilen) – diese Probe zählt alle Zeilen, darum hier offen
  await ctx.addInitScript(() => { try { if (!localStorage.getItem("do-liste-offen-v1")) localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true, doppelt: true, aehnlich: true, finden: true })); } catch { /* */ } });
  await ctx.addInitScript(() => { window.DO_RAHMEN = { name: "Familienakte", uebergeben: (paket) => window.__fa(paket.index, paket.dateien.map((x) => ({ pfad: x.pfad, name: x.datei.name, size: x.datei.size }))) }; });
  const p = await ctx.newPage(); p.setDefaultTimeout(GEGEN ? 4000 : 10000);
  const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner");
  await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => /Dateien im Eingang/.test(document.body.innerText) && !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
  console.log("0.4.44 (Klaus 16.12.): vor dem Sieben nichts zu bestätigen – „In Arbeit“ ohne Haken; alte Haken an Ungesiebtem werden verworfen");
  { const v = await p.evaluate(() => ({ arbeit: document.querySelectorAll("[data-in-arbeit]").length, zahl: document.querySelector("[data-in-arbeit-zahl]")?.textContent || "", haken: document.querySelectorAll("[data-sicher-haken]").length, fertig: document.querySelectorAll("[data-sicherliste]").length }));
    soll(`Ungesiebt: „In Arbeit (${v.zahl})“, kein Bestätigen-Haken, keine Liste „Fertig sortiert“`, v.arbeit > 0 && v.haken === 0 && v.fertig === 0, JSON.stringify(v)); }
  await foto(p, "h0-in-arbeit", "[data-in-arbeit-liste]");
  await standAendern(p, "if (d.stufe < 5) return { ...d, haken: true };"); // gestellt: Haken aus 0.4.43 an ungesiebten Briefen
  soll("Nach dem Neuladen mit alten Haken: weiterhin „In Arbeit“, kein Haken", await p.locator("[data-in-arbeit]").count() > 0 && await p.locator("[data-sicher-haken]").count() === 0);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(700); }
  await p.locator("[data-sicherliste] button:has-text('Alle'):has-text('zeigen')").click().catch(() => {}); await p.waitForTimeout(400);

  const rotes = () => p.evaluate(() => [...document.querySelectorAll("[data-sicherliste] *")].filter((e) => { const c = getComputedStyle(e); return e.offsetParent && /rgb\(1[6-9]\d, 3\d, 2\d\)|rgb\(180, 35, 24\)/.test(`${c.color} ${c.backgroundColor}`); }).length);
  const stand = () => p.evaluate(() => ({ fertig: document.querySelectorAll('[data-sicher][data-fertig="ja"]').length, zahlen: document.querySelectorAll("[data-fertig-zahl]").length, an: document.querySelectorAll('[data-sicher-haken]:checked').length,
    zeilen: document.querySelectorAll("[data-sicher]").length, fragen: document.querySelectorAll("[data-sicherliste] [data-bestaetigen-frage]").length,
    oben: document.querySelector("[data-bestaetigen-leiste] .alle-zahl")?.textContent || "", text: document.querySelectorAll("[data-sicher] .grund").length,
    hoch: [...document.querySelectorAll("[data-sicher]")].map((e) => Math.round(e.getBoundingClientRect().height)).reduce((m, x) => Math.max(m, x), 0) }));

  console.log("Klaus 15.12.: oben ein Haken „Bestätigen (n)“, darunter nur Haken – nichts Rotes, kein „?“");
  const z0 = await stand();
  await foto(p, "h1-fertig-sortiert", "[data-bestaetigen-leiste]");
  soll(`Nach dem Sieben: „Fertig“ 0, kein Haken gesetzt (${z0.zeilen} Kern-sichere Zeilen)`, z0.fertig === 0 && z0.an === 0 && z0.zeilen >= 10, JSON.stringify(z0));
  soll(`Oben EIN Haken „Bestätigen (n)“ („${z0.oben}“)`, /^Bestätigen \(\d+\)$/.test(z0.oben) && await p.locator("[data-bestaetigen-alle]").count() === 1);
  soll("Keine roten Knöpfe, kein „?“, keine Unterzeile in den Zeilen", z0.fragen === 0 && z0.zahlen === 0 && z0.text === 0 && z0.hoch <= 40 && await rotes() === 0, JSON.stringify(z0));
  // Gegen die echte Regel: alles an die Akte → sie nimmt keine einzige an (nichts bestätigt)
  await p.evaluate(() => { location.hash = "akte"; }); await p.waitForTimeout(400);
  await p.locator("[data-uebergeben]").click().catch(() => {}); await p.waitForTimeout(1500);
  const u0 = uebergaben.at(-1);
  soll(`Ohne Haken geht nichts an die Akte – der Knopf ist gesperrt mit Grund (0.4.60; vorher ging alles hin, und die echte Regel nahm nichts)`, !u0 && /Erst das Ziel bestätigen|Noch nichts fertig/.test(await p.locator("[data-uebergeben]").getAttribute("data-gesperrt") || ""), JSON.stringify(u0 || {}));
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
  await p.locator("[data-sicherliste] button:has-text('Alle'):has-text('zeigen')").click().catch(() => {}); await p.waitForTimeout(300);
  soll("Auch nach der Ablehnung durch die Akte: nichts Rotes in der Liste", await rotes() === 0);

  console.log("10 Haken → 10 bestätigt → die Akte nimmt genau diese 10");
  const haken = p.locator("[data-sicher-haken]");
  for (let i = 0; i < 10; i++) await haken.nth(i).check().catch(() => {});
  const z1 = await stand();
  soll(`10 Haken gesetzt → „Fertig“ 10, oben ein Strich (teils) („${z1.oben}“)`, z1.fertig === 10 && z1.an === 10 && await p.locator("[data-bestaetigen-alle]").evaluate((e) => e.indeterminate).catch(() => false), JSON.stringify(z1));
  await p.locator("[data-ziel-bestaetigen]").first().click().catch(() => {});
  await p.locator("[data-abschluss-knopf]").click().catch(() => {}); for (let i = 0, n = uebergaben.length; i < 60 && uebergaben.length === n; i++) await p.waitForTimeout(250); await p.waitForTimeout(800); // unter Last dauert die Vorbereitung länger als eine feste Frist
  const u1 = uebergaben.at(-1);
  soll(`Abschluss: genau die 10 gehen hinaus, die Familienakte nimmt alle 10 (${u1?.fertig ?? "?"} von ${u1?.gesendet ?? "?"})`, !!u1 && u1 !== u0 && u1.gesendet === 10 && u1.fertig === 10);

  console.log("Oben-Haken: Tipp = alle bestätigt, noch ein Tipp = alle zurück");
  await p.waitForTimeout(500); await p.locator("[data-sicherliste] button:has-text('Alle'):has-text('zeigen')").click().catch(() => {}); await p.waitForTimeout(300);
  await p.locator("[data-bestaetigen-alle]").click().catch(() => {}); await p.waitForTimeout(400);
  const z2 = await stand();
  await foto(p, "h2-haken-alle", "[data-bestaetigen-leiste]");
  soll(`Ein Tipp oben: alle bestätigt (${z2.an} von ${z2.zeilen})`, z2.zeilen > 0 && z2.an === z2.zeilen && z2.fertig === z2.zeilen, JSON.stringify(z2));
  await p.locator("[data-bestaetigen-alle]").click().catch(() => {}); await p.waitForTimeout(400);
  const z3 = await stand();
  soll(`Noch ein Tipp: alle zurück (${z3.an} gesetzt)`, z3.an === 0 && z3.fertig === 0, JSON.stringify(z3));
  await p.locator("[data-bestaetigen-alle]").click().catch(() => {}); await p.waitForTimeout(400);
  const z4 = await stand(); STAND = "angenommen"; // 0.4.60: angenommen, noch nicht abgelegt – so bleiben die Briefe für die folgenden Teile in der Liste
  await p.evaluate(() => { location.hash = "akte"; }); await p.waitForTimeout(400);
  await p.locator("[data-uebergeben]").click().catch(() => {}); for (let i = 0, n = uebergaben.length; i < 60 && uebergaben.length === n; i++) await p.waitForTimeout(250); await p.waitForTimeout(800); // unter Last dauert die Vorbereitung länger als eine feste Frist
  const u2 = uebergaben.at(-1); STAND = "abgelegt";
  soll(`Alle per Haken bestätigt → die Familienakte nimmt jede mit Haken (${u2?.fertig ?? "?"} von ${z4.fertig} mit Haken; ${u2?.gesendet ?? "?"} gesendet samt „Bitte prüfen“)`, !!u2 && u2 !== u1 && z4.fertig > 0 && z4.an === z4.fertig && u2.fertig === z4.fertig);
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);

  console.log("0.4.44: ein Haken verfällt, sobald sich danach ein Feld ändert (Siebe, KI, Stift)");
  { await p.locator("[data-bestaetigen-alle]").click().catch(() => {}); await p.waitForTimeout(300); // alle zurück
    if (await p.locator("[data-sicher-haken]:checked").count()) { await p.locator("[data-bestaetigen-alle]").click().catch(() => {}); await p.waitForTimeout(300); }
    const zw = p.locator("[data-sicher]").last(), pf = await zw.getAttribute("data-sicher").catch(() => null);
    await zw.locator("[data-sicher-haken]").check().catch(() => {}); await p.waitForTimeout(800);
    const vorher = await zw.locator("[data-sicher-haken]").isChecked().catch(() => false);
    await standAendern(p, `if (d.pfad === ${JSON.stringify(pf)}) return { ...d, felder: { ...d.felder, absender: { wert: "Erfundene Kasse Neustadt", sicher: true, grund: "Sieb", quelle: "regel" } } };`);
    await p.locator("[data-sicherliste] button:has-text('Alle'):has-text('zeigen')").click().catch(() => {}); await p.waitForTimeout(300);
    const nach = await p.locator(`[data-sicher="${pf}"] [data-sicher-haken]`).isChecked().catch(() => true);
    soll(`Haken gesetzt (${vorher}), dann ändert ein Sieb den Absender → Haken verfallen (${!nach})`, vorher && !nach);
    await p.locator(`[data-sicher="${pf}"] [data-sicher-haken]`).check().catch(() => {}); await p.waitForTimeout(300);
    await p.locator(`[data-sicher="${pf}"] [data-stift]`).click().catch(() => {});
    const fm = p.locator(`[data-feld-aendern="${pf}"]`);
    await fm.locator('[data-feld-chip="betrifft"]').click().catch(() => {});
    await fm.locator("input[data-wert]").fill("Testperson Zwei").catch(() => {});
    await fm.locator("[data-uebernehmen]").click().catch(() => {}); await p.waitForTimeout(500);
    const nachStift = await p.locator(`[data-sicher="${pf}"] [data-sicher-haken]`).isChecked().catch(() => true);
    soll(`Haken, dann ein Feld per Stift geändert → Haken verfallen (${!nachStift})`, !nachStift);
    if (await fm.isVisible().catch(() => false)) await p.locator(`[data-sicher="${pf}"] [data-stift]`).click().catch(() => {}); }

  console.log("Stift: gleicher Wert = „Bestätigen“ (aktiv, ohne „?“); Betrag wählbar; Name vorbefüllt");
  const zeile = p.locator("[data-sicher]").first();
  const pfad = await zeile.getAttribute("data-sicher").catch(() => "");
  await zeile.locator("[data-stift]").click().catch(() => {});
  const form = p.locator(`[data-feld-aendern="${pfad}"]`);
  const k1 = await form.locator("[data-uebernehmen]").innerText().catch(() => "");
  soll(`Gleicher Wert: Knopf heißt „Bestätigen“ und ist aktiv („${k1}“)`, k1 === "Bestätigen" && await form.locator("[data-uebernehmen]").isEnabled().catch(() => false));
  await foto(p, "e1-formular-chips", `[data-feld-aendern="${pfad}"]`);
  const optionen = await form.locator("[data-feld-chip]").allInnerTexts().catch(() => []);
  soll(`„Was ändern?“: alle sieben Felder als sichtbare Chips, mit Betrag, ohne „?“ (${optionen.join(" · ")})`, optionen.length === 7 && optionen.some((o) => /Betrag/.test(o)) && !optionen.some((o) => /^\?/.test(o)) && (await form.locator("[data-feld-chip]").evaluateAll((l) => l.every((e) => e.offsetParent))));
  const name = await form.locator("[data-name-eingabe]").inputValue().catch(() => "");
  soll(`Namensfeld vorbefüllt mit Vorschlag „<Art> · <Absender> · <Datum>“ („${name}“)`, / · /.test(name));
  soll("Infozeile (Absender, Datum, Betrag) bleibt beim Bearbeiten sichtbar", await form.locator("[data-feld-info]").isVisible().catch(() => false));
  // 0.4.44: EIN Bearbeiten-Ort – das Auge hat kein zweites Formular, „Bearbeiten“ öffnet das der Zeile; nie zwei offen
  await zeile.locator("[data-auge]").click().catch(() => {}); await p.waitForTimeout(300);
  soll("Im Steckbrief (Auge) kein eigenes Formular", await zeile.locator("[data-steckbrief-stift]").count() === 0 && await p.locator("[data-feld-aendern]").count() <= 1);
  await zeile.locator("[data-steckbrief-bearbeiten]").click().catch(() => {}); await p.waitForTimeout(300);
  soll("„Bearbeiten“ im Steckbrief öffnet das Formular der Zeile", await p.locator(`[data-feld-aendern="${pfad}"]`).count() === 1);
  await p.locator("[data-sicher]").nth(1).locator("[data-stift]").click().catch(() => {}); await p.waitForTimeout(300);
  soll(`Stift einer anderen Zeile: es bleibt EIN offenes Formular (${await p.locator("[data-feld-aendern]").count()})`, await p.locator("[data-feld-aendern]").count() === 1);
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await ctx.close();
} finally { await browser.close(); server.close(); }
console.log(`\nBestätigen-Probe: ${gruen} grün · ${rot} rot`);
if (rot) { console.log("ROT: " + roteNamen.join(" · ")); process.exit(1); }
