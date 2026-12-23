// Probe 0.4.48 (HS5/Klaus 20.12.): „Neu auswerten (n)“ in der Briefe-Liste – markierte Briefe (auch schon fertig bestätigte) mit den heutigen Regeln
// auf dem gespeicherten Text, Vorschau alt → neu je Feld mit Haken (Felder „von dir“ ab Werk ohne Haken), Übernehmen, Rückgängig. Erfundene Daten.
//   node tests/neu-auswerten-probe.mjs                        → grün
//   node tests/neu-auswerten-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { kernStand } from "./_kern-stand.mjs";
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
const W = (wert, sicher, grund, quelle = "regel") => ({ wert, sicher, grund, quelle });
const AUG = (m) => `Muster Logistik GmbH\nVerdienstabrechnung ${m} 2012\nGesamt-Brutto 3.000,00 EUR\nLohnsteuer 480,00 Krankenversicherung 232,50 Rentenversicherung 294,00\nNetto 1.993,50\nGesamtbrutto lfd. Jahr 9.000,00 EUR`;
const KOPF = `Muster Logistik GmbH\nGehaltsabrechnung September 2012\nPersonalnummer   Geburtsdatum   Steuerklasse\n00123            01.02.1970     1\nGesamt-Brutto 3.000,00\nLohnsteuer 480,00 Rentenversicherung 294,00\nÜberweisung 1.993,50`;
const basisFelder = (m) => ({ schriftstueck: W("Abrechnung", true, "Gehaltsabrechnung erkannt", "du"), kategorie: W("Rente, Arbeit & Sozialversicherung", true, "Gehaltsabrechnung", "du"),
  absender: W("Muster Logistik GmbH", true, "Briefkopf", "du"), betrifft: W("unbekannt", true, "von dir bestätigt", "du"), datum: W(`2012-${m}-31`, true, "Abrechnungsmonat", "du"), frist: W("keine Frist", true, "keine", "du") });
const dateien = [
  // 1) fertig bestätigt, alter Betrag 9.000,00 (Jahreswert) aus dem alten Lesen
  { pfad: "Lohn/aug.pdf", name: "aug.pdf", art: "pdf", groesse: 900, geaendert: 0, stufe: 5, kopfText: AUG("August"), volltext: AUG("August"),
    felder: { ...basisFelder("08"), betrag: W("9.000,00 €", true, "Gesamtbrutto lfd. Jahr", "regel"), nummern: [] }, bestaetigt: { schriftstueck: true, kategorie: true, absender: true, betrifft: true, datum: true, frist: true } },
  // 2) falsche Nummer aus dem Tabellenkopf; Absender per Stift von dir
  { pfad: "Lohn/sep.pdf", name: "sep.pdf", art: "pdf", groesse: 901, geaendert: 0, stufe: 5, kopfText: KOPF, volltext: KOPF,
    felder: { ...basisFelder("09"), absender: W("Muster Logistik (Lager)", true, "von dir korrigiert", "du"), betrag: W("3.000,00 €", true, "Gesamt-Brutto", "regel"), nummern: [{ art: "Personalnummer", wert: "Geburtsdatum" }] } },
];
const idb = (p, f, arg) => p.evaluate(({ f, arg }) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const t = r.result.transaction("kv", f === "put" ? "readwrite" : "readonly"); const s = t.objectStore("kv"); const q = f === "put" ? s.put(arg, "zustand") : s.get("zustand");
    q.onsuccess = () => { const v = q.result; r.result.close(); ok(v); }; q.onerror = () => ok(null); }; r.onerror = () => ok(null); }), { f, arg });
const holen = async (p, pfad) => ((await idb(p, "get"))?.dateien || []).find((d) => d.pfad === pfad);
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript((kernStand) => { try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); localStorage.setItem("do-kern-stand-v1", kernStand); } catch { /* */ } }, kernStand(WURZEL));
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(800);
  // fertig bestätigter Brief mit gültigem Haken
  const fp = (d) => ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"].map((x) => (d.felder[x]?.wert ?? "") + (/^bitte prüfen/.test(d.felder[x]?.grund || "") ? "\u2047" : "")).join("\u241f");
  dateien[0].haken = true; dateien[0].hakenFp = fp(dateien[0]);
  await idb(p, "put", { dateien, stufe: 5, verlauf: [], regeln: [], ordnerName: "Lohn", quelle: "auswahl" });
  await p.reload(); await p.waitForTimeout(2500);
  await p.locator("[data-ordner-alle]").first().click(); await p.waitForTimeout(200);
  const knopf = p.locator("[data-ordner-neu-auswerten]");
  soll("Knopf „Neu auswerten (2)“ in der Briefe-Liste neben „Mit KI bearbeiten“", (await knopf.count()) === 1 && /Neu auswerten \(2\)/.test(await knopf.getAttribute("aria-label").catch(() => "") || ""));
  await knopf.click(); await p.waitForTimeout(500);
  const karte = p.locator("[data-neu-auswerten-karte]");
  const txt = (await karte.count()) ? await karte.innerText() : "";
  soll(`Vorschau: Betrag 9.000,00 € → 1.993,50 € beim schon bestätigten Brief (${txt.replace(/\n/g, " | ").slice(0, 220)})`, /9\.000,00 €[\s\S]*→[\s\S]*1\.993,50 €/.test(txt));
  soll("Vorschau: Nummer „Personalnummer: Geburtsdatum“ → „Personalnummer: 00123“", /Personalnummer: Geburtsdatum[\s\S]*→[\s\S]*Personalnummer: 00123/.test(txt));
  const vonDir = p.locator('[data-neu-aus-datei="Lohn/sep.pdf"] [data-neu-aus-feld="absender"] input');
  soll("Absender „von dir“ steht in der Liste, ab Werk OHNE Haken", (await vonDir.count()) === 1 && !(await vonDir.isChecked()));
  const betragHaken = p.locator('[data-neu-aus-datei="Lohn/aug.pdf"] [data-neu-aus-feld="betrag"] input');
  soll("Betrag ab Werk MIT Haken", (await betragHaken.count()) === 1 && await betragHaken.isChecked());
  if (!G) await karte.screenshot({ path: fileURLToPath(new URL("../docs/vorschau/0.4.48/neu-auswerten-1280.png", import.meta.url)) }).catch(() => {});
  const ueb = p.locator("[data-neu-auswerten-uebernehmen]");
  if (await ueb.count()) { await ueb.click(); await p.waitForTimeout(900); }
  let a = await holen(p, "Lohn/aug.pdf"), s = await holen(p, "Lohn/sep.pdf");
  soll(`übernommen: Betrag 1.993,50 € (${a?.felder?.betrag?.wert})`, a?.felder?.betrag?.wert === "1.993,50 €");
  soll("unveränderte Felder des bestätigten Briefs bleiben bestätigt (Absender, Datum)", a?.bestaetigt?.absender === true && a?.bestaetigt?.datum === true && a?.felder?.absender?.quelle === "du");
  soll("der geänderte Betrag steht wieder zum Prüfen (Haken gilt nicht mehr für den neuen Wert)", a?.hakenFp !== fp(a || dateien[0]));
  soll(`falsche Nummer ersetzt (${JSON.stringify(s?.felder?.nummern)})`, (s?.felder?.nummern || []).some((n) => n.wert === "00123") && !(s?.felder?.nummern || []).some((n) => /geburt/i.test(n.wert)));
  soll("Absender „von dir“ unverändert (ohne Haken nicht übernommen)", s?.felder?.absender?.wert === "Muster Logistik (Lager)");
  const erg = await p.locator("[data-neu-auswerten-erledigt]").innerText().catch(() => "");
  soll(`Meldung „✓ n Felder in 2 Dateien neu ausgewertet“ mit Rückgängig (${erg.replace(/\n/g, " ")})`, /in 2 Dateien neu ausgewertet/.test(erg));
  if (await p.locator("[data-neu-auswerten-rueckgaengig]").count()) { await p.locator("[data-neu-auswerten-rueckgaengig]").click(); await p.waitForTimeout(900); }
  a = await holen(p, "Lohn/aug.pdf"); s = await holen(p, "Lohn/sep.pdf");
  soll("„Rückgängig“: alter Betrag und alte Nummer wieder da", a?.felder?.betrag?.wert === "9.000,00 €" && (s?.felder?.nummern || []).some((n) => /geburt/i.test(n.wert)));
  // Handy: Karte passt in 360 px (kein Überlauf)
  await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(300);
  await p.locator("[data-ordner-alle]").first().click({ force: true }).catch(() => {}); await p.waitForTimeout(200);
  if (!(await p.locator("[data-ordner-alle] input:checked, [data-ordner-alle][aria-checked=true]").count())) { /* schon gewählt oder Abwahl – noch ein Tipp */ }
  const k2 = p.locator("[data-ordner-neu-auswerten]");
  if (await k2.isDisabled().catch(() => true)) { await p.locator("[data-ordner-alle]").first().click({ force: true }).catch(() => {}); await p.waitForTimeout(200); }
  await k2.click().catch(() => {}); await p.waitForTimeout(400);
  const ueber = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  soll(`360 px: Karte „Neu auswerten“ ohne waagrechten Überlauf (${ueber} px)`, (await p.locator("[data-neu-auswerten-karte]").count()) === 1 && ueber <= 1);
  if (!G) await p.screenshot({ path: fileURLToPath(new URL("../docs/vorschau/0.4.48/neu-auswerten-360.png", import.meta.url)), fullPage: false }).catch(() => {});
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e?.message || e}`); }
finally { await browser.close(); server.close(); }
console.log(`Neu auswerten (App): ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
