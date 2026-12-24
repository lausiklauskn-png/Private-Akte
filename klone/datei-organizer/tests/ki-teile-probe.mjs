// Probe „Mit KI bearbeiten“ mit vielen Dateien (0.4.45, Klaus 17.12.2026: „wieder derselbe Auftrag D01–D20“, 13× kopieren, Bestätigtes ging mit,
// Liste „Nicht an die KI gegangen“ nicht antippbar). Erfundene Dateien: 40 eindeutige Rechnungen (fertig sortiert) + 80 unklare Notizen (offen).
//  · alle gewählt → nur die offenen gehen mit („40 schon fertig sortiert – gehen nicht mit“), Teile bis zu 50 → 2 Aufträge statt 4
//  · Plan für Teil 1 → von selbst Auftrag 2; „Alles übernehmen“; Seitenwechsel (Karte neu gezeichnet) und erneutes „Mit KI bearbeiten“ → weiter Auftrag 2,
//    nie wieder D01; Knopf „Auftrag 2 von 2 kopieren“; Zähler „sortiert“ steigt
//  · Direkt mit Claude (Hülle mit kiDirekt, gestellt): alle Teile ohne Kopieren, Antworten → Vorschläge
//  · „Nicht an die KI gegangen“: Zeile antippen zeigt die Datei, „Liste kopieren“
//   node tests/ki-teile-probe.mjs                        → grün
//   node tests/ki-teile-probe.mjs --wurzel <alter Stand> → Gegenprobe (0.4.44): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) { if (!FOTOS) return; for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(250);
  await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); } await p.setViewportSize({ width: 1280, height: 900 }); }

const FERTIG = Array.from({ length: 40 }, (_, i) => ({ name: `Rechnung_${String(i + 1).padStart(3, "0")}.txt`, mimeType: "text/plain",
  buffer: Buffer.from(`Stadtwerke Beispielstadt GmbH\nMusterweg 1, 12345 Beispielstadt\n\nFamilie Beispiel\nLindenweg ${i + 1}\n12345 Beispielstadt\n\nRechnung Nr. R-${1000 + i}\nDatum: ${String(i % 28 + 1).padStart(2, "0")}.11.2026\n\nSehr geehrte Familie Beispiel,\nfür Strom berechnen wir 48,50 EUR, zahlbar bis zum 15.12.2026.\n\nMit freundlichen Grüßen\nStadtwerke Beispielstadt GmbH`) }));
const OFFEN = Array.from({ length: 80 }, (_, i) => ({ name: `Notiz_${String(i + 1).padStart(3, "0")}.txt`, mimeType: "text/plain",
  buffer: Buffer.from(`Notiz ${i + 1} zum Verein\nWir treffen uns am Dienstag im Vereinsheim, bitte Kuchen mitbringen. Thema ${i + 1}: Sommerfest und Kasse.\nGezeichnet der Vorstand`) }));
// Ein Zettel, den die Prüfung nach dem Verdecken zurückhält (Prüfregler __kiLeckProbe: die Marke gilt als „noch echte Angabe darin“ –
// mit erfundenen Texten verdeckt die Maske inzwischen alles, der echte Fall kam von Klaus' Unterlagen)
const LECK = { name: "Zettel_Leck.txt", mimeType: "text/plain", buffer: Buffer.from("Kleingartenverein Sonnenwiese\nLaube 17 steht leer, Schlüssel bei XQ-LECK-7.\nGezeichnet der Vorstand") };

const plan = (text) => JSON.stringify({ auftrag: text.match(/"auftrag"\s*:\s*"(S[^"]+)"/)?.[1] || text.match(/Auftrag[^\n]*?(S[0-9A-Z]+(?:-\d+)?)/)?.[1], plan: [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => ({ kennung: m[1], fach: "Reisen & Freizeit", sicher: "hoch", begruendung: "Vereinsnotiz." })) });
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript(() => { window.open = () => null; window.__kiLeckProbe = "XQ-LECK-7"; try { localStorage.setItem("do-ki-rueckfragen", "aus"); } catch { /* */ } });
  const p = await k.newPage(); p.setDefaultTimeout(10000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles([...FERTIG, ...OFFEN, LECK]);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /121 Dateien|121 im Eingang/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(400);
  for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(700); }

  console.log("Alle gewählt → nur offene gehen mit, größere Teile");
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(500);
  await p.locator("[data-ordner-alle]").check().catch(() => {});
  await p.locator("[data-ordner-liste] button:has-text('Mit KI bearbeiten')").click().catch(() => {});
  await p.waitForSelector("[data-ki-nur]", { timeout: 8000 }).catch(() => {});
  const nurText = await p.locator("[data-ki-nur]").innerText().catch(() => "");
  // Ohne Hülle mit Schlüssel: Wahl steht auf „Kopieren“, „Direkt“ ist gesperrt und nennt beim Tipp den Grund
  soll("Wahl ohne Schlüssel: „Kopieren“ aktiv, „Direkt mit Claude“ gesperrt", (await p.locator("[data-ki-weg]").getAttribute("data-ki-weg").catch(() => "")) === "kopieren" && (await p.locator("[data-ki-weg-direkt]").getAttribute("aria-disabled").catch(() => "")) === "true");
  await p.locator("[data-ki-weg-direkt]").evaluate((e) => e.click()).catch(() => {}); // die Seite rollt noch weich zur KI-Karte – ein Tipp nach Koordinaten träfe daneben
  soll("Tipp auf das gesperrte „Direkt“ nennt Grund und Weg (Schlüssel der Familienakte)", /Familienakte|Schlüssel/.test(await p.locator("[data-ki-info]").innerText().catch(() => "")));
  soll(`Bestätigtes geht nicht mit: „${nurText.replace(/\s+/g, " ").slice(0, 120)}“`, /→ \d+ gehen an die KI \(40 fertig/.test(nurText));
  // 2.28.125 (HS5): die fertigen können per Knopf dazukommen
  soll(`Knopf „Auch die 40 fertigen mitsenden“ (${await p.locator("[data-ki-auch-fertige]").innerText().catch(() => "fehlt")})`, /Auch die 40 fertigen mitsenden/.test(await p.locator("[data-ki-auch-fertige]").innerText().catch(() => "")));
  await p.locator("[data-ki-erstellen]").click().catch(() => {});
  await p.waitForSelector("[data-ki-wege]", { timeout: 120000 }).catch(() => {});
  const info = await p.locator("[data-ki-info]").innerText().catch(() => "");
  const sieht = async () => { await p.locator("[data-ki-sieht] summary").click().catch(() => {}); const t = await p.locator("[data-ki-sieht-text]").inputValue().catch(() => ""); await p.locator("[data-ki-sieht] summary").click().catch(() => {}); return t; };
  const t1 = await sieht(); const k1 = [...t1.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
  soll(`Teile bis zu 50: 2 Aufträge für 80 offene (${info.match(/in (\d+) Aufträgen/)?.[1]}), Teil 1 mit ${k1.length}`, /in 2 Aufträgen/.test(info) && k1.length === 50 && k1[0] === "D01");
  soll("Keine fertig sortierte Rechnung im Auftrag", !/Stadtwerke Beispielstadt|Rechnung Nr\. R-/.test(t1));
  soll(`Knopf „Auftrag 1 von 2 kopieren“, Zeile „Auftrag 1 von 2“`, /Auftrag 1 von 2 kopieren/.test(await p.locator("[data-ki-kopieren]").innerText().catch(() => "")) && (await p.locator("[data-ki-teil]").getAttribute("data-ki-teil").catch(() => "")) === "1/2");
  await foto(p, "ki-teile-auftrag", "[data-ki-sortieren]");

  console.log("Plan Teil 1 → von selbst Teil 2; übernehmen; Seitenwechsel → weiter Teil 2");
  await p.locator("[data-ki-antwort]").fill(plan(t1)); await p.locator("[data-ki-lesen]").click(); await p.waitForTimeout(400);
  soll(`Nach dem Plan von Teil 1 steht Auftrag 2 bereit (${await p.locator("[data-ki-teil]").getAttribute("data-ki-teil").catch(() => "")})`, (await p.locator("[data-ki-teil]").getAttribute("data-ki-teil").catch(() => "")) === "2/2");
  await p.locator("[data-ki-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(900);
  const zahl = await p.locator("[data-ki-teil]").innerText().catch(() => "");
  soll(`Zähler steigt nach „Alles übernehmen“ („${zahl.replace(/\s+/g, " ")}“)`, /50 von 80 sortiert/.test(zahl));
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(500);
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600);
  const t2 = await sieht(); const k2 = [...t2.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
  soll(`Nach Seitenwechsel: weiter Auftrag 2 (${k2[0]}…${k2[k2.length - 1]}), nie wieder D01`, k2.length > 0 && !k2.includes("D01") && (await p.locator("[data-ki-teil]").getAttribute("data-ki-teil").catch(() => "")) === "2/2");
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(400);
  await p.locator("[data-ordner-alle]").check().catch(() => {}); // wie Klaus: wieder „Alle“ und „Mit KI bearbeiten“
  await p.locator("[data-ordner-liste] button:has-text('Mit KI bearbeiten')").click().catch(() => {}); await p.waitForTimeout(600);
  const t3 = await sieht();
  soll("Noch einmal „Mit KI bearbeiten“ mit derselben Auswahl: weiter Auftrag 2", t3 === t2 && t3.length > 0);
  await p.locator("[data-ki-antwort]").fill(plan(t2)); await p.locator("[data-ki-lesen]").click(); await p.waitForTimeout(400);
  await p.locator("[data-ki-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(900);
  const offenNach = await p.locator("[data-zusammenfassung], [data-pruefliste]").first().innerText().catch(() => "");
  const ki = await p.locator("[data-ki-info]").innerText().catch(() => "");
  soll(`Alle Aufträge erledigt („${ki.slice(0, 80)}“)`, /Alle Aufträge erledigt/.test(ki), offenNach.slice(0, 80));

  console.log("„Nicht an die KI gegangen“: antippen und kopieren");
  const z = p.locator("[data-ki-zurueck-zeile]");
  if (await p.locator("[data-ki-zurueck-liste]").count()) {
    await z.first().click().catch(() => {});
    soll("Zeile antippen zeigt die Datei (Steckbrief)", await p.locator("[data-ki-zurueck-auge] [data-steckbrief]").count() === 1);
    await k.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
    await p.locator("[data-ki-zurueck-kopieren]").click().catch(() => {}); await p.waitForTimeout(300);
    soll("„Liste kopieren“ kopiert die Liste", /Liste kopiert/.test(await p.locator("[data-ki-info]").innerText().catch(() => "")));
  } else soll("Brief mit durchscheinendem Namen bleibt zurück und steht in der Liste", false, "keine Liste „Nicht an die KI gegangen“");
  soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await k.close();

  console.log("Direkt mit Claude (Hülle mit kiDirekt): alle Teile ohne Kopieren");
  const k2c = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k2c.addInitScript(() => { window.__fragen = 0;
    window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), kiDirekt: async () => ({ fragen: async (text) => { window.__fragen++; window.__gesendet = (window.__gesendet || "") + text;
      // erste Antwort je Teil abgeschnitten (nur 30 Einträge) – der Organizer muss den Rest von selbst nachfordern
      const nur = text.match(/WICHTIG: Schicke den Plan nur für diese \d+ Kennungen: ([^–]+)–/)?.[1]?.split(/,\s*/).map((x) => x.trim());
      const k = nur || [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]).slice(0, 30); const id = text.match(/"auftrag"\s*:\s*"(S[^"]+)"/)?.[1];
      return "```json\n" + JSON.stringify({ auftrag: id, plan: k.map((x) => ({ kennung: x, fach: "Reisen & Freizeit", sicher: "hoch", begruendung: "Vereinsnotiz." })) }) + "\n```"; } }) }; });
  const q = await k2c.newPage(); q.setDefaultTimeout(10000); q.on("dialog", (d) => void d.accept());
  await q.goto(basis + "#ordner"); await q.waitForTimeout(500);
  await q.locator("[data-dateien-eingabe]").setInputFiles([...OFFEN]);
  await q.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /80 Dateien|80 im Eingang/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
  await q.evaluate(() => { location.hash = "sortieren"; }); await q.waitForTimeout(500);
  soll("Mit Schlüssel der Akte: ab Werk „Direkt mit Claude“, keine Kopier-Knöpfe", (await q.locator("[data-ki-weg]").getAttribute("data-ki-weg").catch(() => "")) === "direkt" && await q.locator("[data-ki-erstellen]").count() === 0);
  await q.locator("[data-ki-direkt]").first().click().catch(() => {});
  await q.waitForFunction(() => /Vorschläge aus \d+ Aufträgen/.test(document.querySelector("[data-ki-info]")?.textContent || ""), null, { timeout: 60000 }).catch(() => {});
  const d = await q.evaluate(() => ({ fragen: window.__fragen, klar: /Notiz 1 zum Verein/.test(window.__gesendet || ""), zeilen: document.querySelectorAll("[data-ki-zeile]").length, info: document.querySelector("[data-ki-info]")?.textContent }));
  // 2.28.124 (HS5/Klaus 17.12.): Direkt in Teilen zu höchstens 12 – 80 Notizen = 7 Teile, keine Antwort abgeschnitten (die Hülle schickt 30 je Antwort)
  soll(`Direkt: ${d.fragen} Fragen an Claude (7 Teile zu höchstens 12, nichts abgeschnitten), ${d.zeilen} Vorschläge, ohne Kopieren („${(d.info || "").slice(0, 70)}“)`, d.fragen === 7 && d.zeilen === 80);
  await foto(q, "ki-teile-direkt", "[data-ki-sortieren]");
  await q.locator("[data-ki-weg-kopieren]").click().catch(() => {}); await q.waitForTimeout(200);
  soll("Wahl umschalten auf „Kopieren“: Kopier-Knöpfe da, Wahl gemerkt", await q.locator("[data-ki-ziel=Claude]").count() === 1 && await q.evaluate(() => localStorage.getItem("do-ki-weg")) === "kopieren");
  await k2c.close();
  // Hülle mit kiDirekt, aber ohne Schlüssel: Direkt gesperrt, Grund aus der Akte
  const k3 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k3.addInitScript(() => { window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), kiDirekt: async () => ({ grund: "Kein Claude-Schlüssel eingetragen (✦ › Direkt mit Claude)" }) }; });
  const r3 = await k3.newPage(); r3.setDefaultTimeout(10000);
  await r3.goto(basis + "#ordner"); await r3.locator("[data-dateien-eingabe]").setInputFiles(OFFEN.slice(0, 5)); await r3.waitForTimeout(2500);
  await r3.evaluate(() => { location.hash = "sortieren"; }); await r3.waitForTimeout(700);
  await r3.locator("[data-ki-weg-direkt]").click({ force: true }).catch(() => {});
  soll("Akte ohne Schlüssel: „Direkt“ gesperrt, Tipp nennt den Grund der Akte", (await r3.locator("[data-ki-weg]").getAttribute("data-ki-weg").catch(() => "")) === "kopieren" && /Kein Claude-Schlüssel/.test(await r3.locator("[data-ki-info]").innerText().catch(() => "")));
  await k3.close();
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
console.log(`KI in Teilen: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
