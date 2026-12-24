// Probe 2.28.125 (HS5/Klaus 18.12.): Briefe, die vor einem Update gesiebt wurden, behielten die alten Werte. Nach einem Wechsel der Sieb-Regeln
// ordnet die App einmal alles neu ein, was nicht von dir stammt (EINE Laufzeile „Mit neuen Regeln neu einordnen · k von n“); Bestätigtes bleibt;
// Lernregeln auf den eigenen Namen verschwinden. Erfundene Daten, Aufbau wie Klaus' Gehaltsabrechnung 2002.
//   node tests/neu-einordnen-probe.mjs                        → grün
//   node tests/neu-einordnen-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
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
const ABR = `Herrn\nErik Beispiel\nLindenweg 4\n12345 Beispielstadt\nAbrechnung der Brutto-Netto-Bezüge  November 2002
Pers.-Nr. 0815   Eintritt 19.08.2002   Steuerklasse 1   Betriebsstätte Muster Spedition GmbH Beispielstadt\nVertragsnummer: Pers.-Nr. siehe oben
Lohnart Bezeichnung                Betrag\n1000 Gehalt                         2.556,46 EUR\nGesamt-Brutto                       2.556,46 EUR
Lohnsteuer                            412,08 EUR\nKrankenversicherung                   185,34 EUR\nRentenversicherung                    243,86 EUR
Aufgelaufene Jahreswerte   Netto-Verdienst                       1.692,54 EUR\nGesamt-Brutto 8.904,12 EUR   Netto-Bezüge / Netto-Abzüge
Auszahlung ** 5.703,73 EUR   Mehraufwendung für Verpflegung        107,31 EUR\nSumme Netto Be-/Abzüge                 107,31 EUR
Auszahlung   3.520,21 DM          Auszahlung   1.799,85 EUR\nBeispielstadt, 26.11.2002`;
const W = (wert, sicher, grund, quelle = "regel") => ({ wert, sicher, grund, quelle });
const N = 25;
const dateien = Array.from({ length: N }, (_, i) => ({ pfad: `Scans/_Organizer-Arbeit/scan_${String(i).padStart(4, "0")} – Brief 2 von 5.pdf`, name: `scan_${String(i).padStart(4, "0")} – Brief 2 von 5.pdf`,
  art: "pdf", groesse: 1000 + i, geaendert: 0, stufe: 5, kopfText: ABR.slice(0, 1500), volltext: ABR,
  // HS5 08:04: Klaus' Briefe sind ✓ bestätigt (Haken, „Alles übernehmen“) – mit den falschen Altwerten
  bestaetigt: { kategorie: true, schriftstueck: true, absender: true, datum: true, betrag: true, betrifft: true },
  felder: { schriftstueck: W("Abrechnung", true, "von dir bestätigt", "du"), kategorie: W("Rente, Arbeit & Sozialversicherung", true, "von dir bestätigt", "du"),
    absender: W("Erik Beispiel", true, "von dir bestätigt", "du"), datum: W("2002-08-19", true, "von dir bestätigt", "du"),
    betrag: W("107,31 €", true, "von dir bestätigt", "du"), betrifft: W("Herr Erik Beispiel", true, "von dir bestätigt", "du"), nummern: [{ art: "Vertragsnummer", wert: "Pers" }] } }));
const FP = ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"];
const fp = (d) => FP.map((k) => d.felder[k]?.wert ?? "").join("\u241f");
for (const d of dateien) { d.haken = true; d.hakenFp = fp(d); }
// ein Brief, dessen Absender per Stift geändert wurde – bleibt
dateien.push({ ...dateien[0], pfad: "Hand/stift.pdf", name: "stift.pdf", groesse: 9000, felder: { ...dateien[0].felder, absender: W("Muster Sonderweg AG", true, "von dir korrigiert (vorher „Erik Beispiel“)", "du") } });
dateien[dateien.length - 1].hakenFp = fp(dateien[dateien.length - 1]);
// drei Briefe, bei denen der eigene Name als Absender von Hand bestätigt ist (bleibt) – dürfen keine Gruppe „Erik Beispiel“ bilden
for (let i = 0; i < 3; i++) dateien.push({ ...dateien[0], pfad: `Bestaetigt/eigen_${i}.pdf`, name: `eigen_${i}.pdf`, groesse: 5000 + i, bestaetigt: { kategorie: true, absender: true },
  felder: { ...dateien[0].felder, absender: W("Erik Beispiel", true, "von dir korrigiert (vorher „unbekannt“)", "du") } });
const regeln = [{ wenn: { absender: "Erik Beispiel" }, feld: "kategorie", dann: "Rente, Arbeit & Sozialversicherung", anzahl: 3, stimmen: { "Rente, Arbeit & Sozialversicherung": 3 } },
  { wenn: { absender: "Muster Spedition GmbH Beispielstadt" }, feld: "kategorie", dann: "Rente, Arbeit & Sozialversicherung", anzahl: 2, stimmen: { "Rente, Arbeit & Sozialversicherung": 2 } }];
const idb = (p, f, arg) => p.evaluate(({ f, arg }) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const t = r.result.transaction("kv", f === "put" ? "readwrite" : "readonly"); const s = t.objectStore("kv"); const q = f === "put" ? s.put(arg, "zustand") : s.get("zustand");
    q.onsuccess = () => { const v = q.result; r.result.close(); ok(v); }; q.onerror = () => ok(null); }; r.onerror = () => ok(null); }), { f, arg });
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await k.addInitScript(() => { try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ }
    window.__laufzeilen = []; new MutationObserver(() => { const t = document.body?.innerText || ""; const m = t.match(/Mit neuen Regeln neu einordnen · \d+ von \d+/g); if (m) for (const x of m) if (!window.__laufzeilen.includes(x)) window.__laufzeilen.push(x); })
      .observe(document, { childList: true, subtree: true, characterData: true }); });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000);
  await p.goto(basis + "#ordner"); await p.waitForTimeout(800);
  // Stand wie nach dem Nachtlauf mit dem alten Kern (kein gemerkter Kern-Stand)
  await idb(p, "put", { dateien, stufe: 5, verlauf: [], regeln, ordnerName: "Scans", quelle: "auswahl" });
  await p.evaluate(() => { try { localStorage.removeItem("do-kern-stand-v1"); } catch { /* */ } });
  await p.reload(); await p.waitForTimeout(3000);
  const z = await p.evaluate(() => window.__laufzeilen);
  soll(`EINE Laufzeile „Mit neuen Regeln neu einordnen · k von ${N + 4}“ (${z.join(" | ") || "keine"})`, z.length >= 1 && z.every((x) => x.endsWith(`von ${N + 4}`)));
  await p.waitForTimeout(800);
  const st = await idb(p, "get");
  const d = st?.dateien?.[0] || {}, f = d.felder || {};
  soll(`Absender = Arbeitgeber, nie der eigene Name (${f.absender?.wert} · ${f.absender?.grund})`, /Muster Spedition/.test(f.absender?.wert || "") && !/Erik/.test(f.absender?.wert || ""));
  soll(`Datum = Abrechnungsmonat (${f.datum?.wert})`, f.datum?.wert === "2002-11-30");
  soll(`Betrag = Auszahlung (${f.betrag?.wert})`, f.betrag?.wert === "1.799,85 €");
  soll(`keine Nummer „Pers“ (${JSON.stringify(f.nummern)})`, !(f.nummern || []).some((x) => !/\d/.test(x.wert)));
  soll(`Bestätigtes bleibt (Bereich ${f.kategorie?.quelle}, bestätigt ${d.bestaetigt?.kategorie})`, f.kategorie?.quelle === "du" && d.bestaetigt?.kategorie === true);
  soll(`alle ${N} neu eingeordnet (${(st?.dateien || []).filter((x) => x.felder?.datum?.wert === "2002-11-30").length})`, (st?.dateien || []).filter((x) => x.felder?.datum?.wert === "2002-11-30").length >= N);
  soll(`Lernregel auf den eigenen Namen weg, die andere bleibt (${(st?.regeln || []).map((r) => r.wenn.absender).join(", ")})`, !(st?.regeln || []).some((r) => /Erik/.test(r.wenn.absender)) && (st?.regeln || []).some((r) => /Muster/.test(r.wenn.absender)));
  const namen = (await p.locator("[data-ordner-name]").allInnerTexts()).slice(0, 3).join(" | ");
  soll(`Listenname „Gehaltsabrechnung · Arbeitgeber · Person · November 2002“ (0.4.59), eigener Name nie als Absender (${namen})`, namen.split(" | ").every((n) => /^Gehaltsabrechnung · Muster Spedition · Erik Beispiel · November 2002/.test(n)) && !/19\.08\.2002/.test(namen));
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(800);
  const koepfe = (await p.locator(".gruppe-kopf").allInnerTexts()).join(" | ");
  soll(`keine Gruppe unter dem eigenen Namen (${koepfe || "keine Gruppen"})`, !/Erik/.test(koepfe));
  await p.evaluate(() => { location.hash = "ordner"; });
  const hand = (st?.dateien || []).find((x) => x.pfad === "Hand/stift.pdf");
  soll(`Gegenprobe: per Stift geänderter Absender bleibt (${hand?.felder?.absender?.wert})`, hand?.felder?.absender?.wert === "Muster Sonderweg AG");
  const fp2 = (x) => ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"].map((k) => x.felder?.[k]?.wert ?? "").join("\u241f");
  soll(`Haken bleibt gültig (✓ für die neuen Werte) bei ${(st?.dateien || []).filter((x) => x.haken && x.hakenFp === fp2(x)).length} Briefen`, (st?.dateien || []).filter((x) => x.pfad.startsWith("Scans/") && x.haken && x.hakenFp === fp2(x)).length === N);
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(500);
  const hinweis = await p.locator("[data-neu-eingeordnet]").first().getAttribute("title").catch(() => "");
  soll(`Zeile zeigt „neu eingeordnet“, Hinweis alt → neu (${(hinweis || "").replace(/\n/g, " | ")})`, /Absender: Erik Beispiel → Muster Spedition/.test(hinweis || "") && /Datum: 2002-08-19 → 2002-11-30/.test(hinweis || ""));
  // zweiter Start: nichts mehr neu einzuordnen
  await p.evaluate(() => { window.__laufzeilen.length = 0; }); await p.reload(); await p.waitForTimeout(2500);
  soll(`beim nächsten Start keine Laufzeile mehr (${(await p.evaluate(() => window.__laufzeilen)).length})`, (await p.evaluate(() => window.__laufzeilen)).length === 0);
  await k.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 4)`); process.exit(rot >= 4 ? 1 : 0); }
console.log(`Neu einordnen: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
