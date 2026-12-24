// Probe „Direkt mit Claude – nie still“ (2.28.124, HS5/Klaus 17.12.2026 am Tablet: „Direkt mit Claude (alle 27)“, Zeile „Claude sortiert … Teil 1 von 1“
// lief kurz, danach stand alles am Anfang – keine Meldung, kein Ergebnis). Gestellte Hülle (DO_RAHMEN.kiDirekt), nur erfundene Notizen.
//  T  27 Briefe gehen in Teilen zu höchstens 12 (3 Teile), nicht in einem
//  A  abgeschnittene Antwort → einmal nachgefordert; bleibt etwas ohne Plan, steht es in der Schlusszeile
//  L  Leck-Wächter der Akte hält einen ganzen Teil zurück → Grund in der Schlusszeile (wurde vorher von „… gesendet“ überschrieben)
//  F  Fehler 429/500 der Hülle → bleibende Zeile mit Grund und nächstem Schritt
//  E  leere bzw. ungültige Antwort → „Keine Vorschläge von Claude …“
//  N  Neuladen mitten im Lauf (Antwort kommt nie) → nach dem Laden „wurde unterbrochen … noch einmal tippen“
//  S  Seitenwechsel mitten im Lauf → Stand und Vorschläge bleiben
//   node tests/ki-direkt-probe.mjs                         → grün
//   node tests/ki-direkt-probe.mjs --wurzel <alter Stand>  → Gegenprobe: muss ROT werden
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
const FOTOS = process.env.DO_FOTOS;
async function foto(p, name, sel) { if (!FOTOS) return; for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: b === 360 ? 740 : 800 }); await p.waitForTimeout(250);
  await p.locator(sel).first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${FOTOS}/${name}-${b}.png` }); } await p.setViewportSize({ width: 1280, height: 900 }); }

const notizen = (n) => Array.from({ length: n }, (_, i) => ({ name: `Notiz_${String(i + 1).padStart(3, "0")}.txt`, mimeType: "text/plain",
  buffer: Buffer.from(`Notiz ${i + 1} zum Verein\nWir treffen uns am Dienstag im Vereinsheim, bitte Kuchen mitbringen. Thema ${i + 1}: Sommerfest und Kasse.\nGezeichnet der Vorstand`) }));
const NOTIZEN = notizen(27);

// Die Hülle: window.__fall steuert die Antwort. Jede Frage wird mitgezählt (Kennungen je Frage).
const HUELLE = () => {
  window.__fragen = []; window.__fall = window.__fall || "gut";
  const planAus = (text, nur) => { const id = text.match(/"auftrag"\s*:\s*"(S[^"]+)"/)?.[1]; const k = nur || [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
    return "```json\n" + JSON.stringify({ auftrag: id, plan: k.map((x) => ({ kennung: x, fach: "Reisen & Freizeit", sicher: "hoch", begruendung: "Vereinsnotiz." })) }) + "\n```"; };
  window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }),
    leckPruefen: (text) => (window.__fall === "leck" ? { leck: true, grund: "Name „Erika Beispiel“ aus der Akte steht noch im Text" } : null),
    kiDirekt: async () => ({ fragen: async (text) => {
      const nach = text.match(/WICHTIG: Schicke den Plan nur für diese \d+ Kennungen: ([^–]+)–/)?.[1]?.split(/,\s*/).map((x) => x.trim());
      const ks = nach || [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]); window.__fragen.push(ks.length);
      const f = window.__fall;
      if (f === "429") throw new Error("Claude: 429 – Tagesgrenze der Akte erreicht, morgen wieder");
      if (f === "500") throw new Error("Claude: 500 – Dienst nicht erreichbar");
      if (f === "leer") return "";
      if (f === "kaputt") return "Entschuldigung, dabei kann ich nicht helfen.";
      if (f === "haengt") return new Promise(() => {});
      // FA #419: abgeschnittene Antwort ist ein FEHLER mit Grund (kein Teiltext); mehr als 6 Briefe je Anfrage „passen nicht“
      if (f === "grenze" && ks.length > 6) throw new Error("Antwort von Claude abgeschnitten (Grenze 8000 Token) – nichts übernommen");
      if (f === "tages" && window.__fragen.length === 3) throw new Error("Claude: 429 – Tagesgrenze der Akte erreicht");
      if (f === "langsam") await new Promise((ok) => setTimeout(ok, 5000));
      if (f === "abgeschnitten") { const s = planAus(text, nach); return nach ? planAus(text, nach.slice(0, Math.max(0, nach.length - 2))) : s.slice(0, Math.floor(s.length * 0.55)); }
      if (f === "namen") { const id = text.match(/"auftrag"\s*:\s*"(S[^"]+)"/)?.[1];
        return "```json\n" + JSON.stringify({ auftrag: id, plan: ks.map((x) => ({ kennung: x, fach: "Reisen & Freizeit", sicher: "hoch", art: "Termin", absender: "B&R Spedition GmbH", vorgang: "Arbeitsvertrag mit Beginn am 16.08.1999", begruendung: "Einladung des Vereins." })) }) + "\n```"; }
      return planAus(text, nach);
    } }) };
};
const browser = await chromium.launch();
async function seite(fall, dateien = NOTIZEN) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript((f) => { window.__fall = sessionStorage.getItem("probe-fall") || f; try { localStorage.setItem("do-ki-rueckfragen", "aus"); } catch { /* */ } }, fall);
  await k.addInitScript(HUELLE);
  const p = await k.newPage(); p.setDefaultTimeout(GEGEN ? 5000 : 15000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles(dateien);
  await p.waitForFunction((n) => !document.querySelector("[data-ladeanzeige]") && new RegExp(`${n} Dateien|${n} im Eingang`).test(document.body.innerText), dateien.length, { timeout: 180000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600);
  return { k, p, fehler };
}
const info = (p) => p.locator("[data-ki-info]").innerText().catch(() => "");
async function direkt(p, warte = /Vorschläge|unterbrochen|Keine Vorschläge|Nicht gesendet/) {
  await p.locator("[data-ki-direkt]").first().click().catch(() => {});
  await p.waitForFunction((re) => !document.querySelector("[data-ki-direkt-lauf]") && new RegExp(re).test(document.querySelector("[data-ki-info]")?.textContent || ""), warte.source, { timeout: GEGEN ? 8000 : 60000 }).catch(() => {});
  await p.waitForTimeout(400);
  return info(p);
}
try {
  console.log("T/A: 27 Briefe – Teile zu höchstens 12, abgeschnittene Antwort");
  { const { k, p, fehler } = await seite("abgeschnitten");
    const t = await direkt(p);
    const fr = await p.evaluate(() => window.__fragen);
    const erste = fr.filter((n, i) => i === 0 || fr[i - 1] !== undefined).slice(0); // alle Fragen
    soll(`T: höchstens 12 Briefe je Anfrage (${fr.join(", ")})`, fr.length > 0 && Math.max(...fr) <= 12);
    soll(`A: abgeschnittene Antwort einmal je Teil nachgefordert, Rest ohne Plan steht in der Schlusszeile („${t.trim().slice(0, 120)}“)`, fr.length >= 6 && /ohne Plan/.test(t));
    await foto(p, "ki-direkt-abgeschnitten", "[data-ki-info]");
    soll("Keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 2).join(" | ")); void erste;
    await k.close(); }
  console.log("L: Leck-Wächter der Akte hält zurück");
  { const { k, p } = await seite("leck");
    const t = await direkt(p);
    soll(`L: Grund des Leck-Wächters steht in der bleibenden Schlusszeile („${t.trim().slice(0, 120)}“)`, /Erika Beispiel/.test(t) && /Keine Vorschläge|nicht gesendet|Nicht gesendet/.test(t));
    await k.close(); }
  for (const f of ["429", "500"]) {
    console.log(`F: Fehler ${f} der Hülle`);
    const { k, p } = await seite(f);
    const t = await direkt(p);
    soll(`F ${f}: bleibende Zeile mit Grund und nächstem Schritt („${t.trim().slice(0, 110)}“)`, new RegExp(f).test(t) && (f === "429" ? /weiter/ : /noch einmal|erneut/i).test(t));
    await p.waitForTimeout(1500);
    soll(`F ${f}: Zeile steht nach 1,5 s noch`, new RegExp(f).test(await info(p)));
    if (f === "429") await foto(p, "ki-direkt-fehler", "[data-ki-info]");
    await k.close();
  }
  for (const f of ["leer", "kaputt"]) {
    console.log(`E: Antwort ${f}`);
    const { k, p } = await seite(f);
    const t = await direkt(p);
    soll(`E ${f}: „Keine Vorschläge von Claude …“ mit Grund („${t.trim().slice(0, 110)}“)`, /Keine Vorschläge von Claude/.test(t) && /(nichts geantwortet|kein lesbarer Plan)/.test(t));
    await k.close();
  }
  console.log("N: Neuladen mitten im Lauf");
  { const { k, p } = await seite("haengt");
    await p.locator("[data-ki-direkt]").first().click().catch(() => {});
    await p.waitForSelector("[data-ki-direkt-lauf]", { timeout: GEGEN ? 8000 : 30000 }).catch(() => {});
    await p.evaluate(() => sessionStorage.setItem("probe-fall", "gut"));
    await p.reload(); await p.waitForTimeout(1500);
    await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(800);
    const t = await info(p);
    soll(`N: nach dem Neuladen „wurde unterbrochen … noch einmal“ („${t.trim().slice(0, 120)}“)`, /unterbrochen/.test(t) && /noch einmal/.test(t));
    await foto(p, "ki-direkt-unterbrochen", "[data-ki-info]");
    await k.close(); }
  console.log("H: abgeschnitten als Fehler (FA #419) → Teil halbiert und neu geschickt");
  { const { k, p } = await seite("grenze");
    const t = await direkt(p);
    const fr = await p.evaluate(() => window.__fragen); const zeilen = await p.locator("[data-ki-zeile]").count();
    soll(`H: Teile zu 12 abgeschnitten → halbiert (${fr.join(", ")}), alle 27 Vorschläge da (${zeilen}; „${t.trim().slice(0, 80)}“)`, fr.includes(6) && zeilen === 27);
    await k.close(); }
  console.log("Tagesgrenze nach 2 Teilen → anhalten, „weiter“ schickt nur den Rest");
  { const { k, p } = await seite("tages");
    const t = await direkt(p);
    const z1 = await p.locator("[data-ki-zeile]").count();
    soll(`Tagesgrenze: angehalten mit Grund und „weiter“, ${z1} Vorschläge bleiben („${t.trim().slice(0, 100)}“)`, /Tagesgrenze/.test(t) && /weiter/.test(t) && z1 === 24);
    await p.evaluate(() => { window.__fall = "gut"; window.__fragen = []; });
    const t2 = await direkt(p);
    const fr = await p.evaluate(() => window.__fragen); const z2 = await p.locator("[data-ki-zeile]").count();
    soll(`„weiter“: nur die übrigen ${fr.reduce((a, b) => a + b, 0)} gehen hinaus, zusammen ${z2} Vorschläge („${t2.trim().slice(0, 60)}“)`, fr.reduce((a, b) => a + b, 0) === 3 && z2 === 27);
    await k.close(); }
  console.log("W: Warten auf Claude (5 s) – Punkte, laufender Streifen, Zeit läuft");
  { const { k, p } = await seite("langsam", notizen(5));
    await p.locator("[data-ki-direkt]").first().click().catch(() => {});
    await p.waitForSelector("[data-ki-direkt-lauf]", { timeout: GEGEN ? 8000 : 20000 }).catch(() => {});
    await p.waitForTimeout(1200);
    const a = await p.locator("[data-ki-direkt-seit]").innerText().catch(() => "");
    await p.waitForTimeout(2200);
    const b = await p.locator("[data-ki-direkt-seit]").innerText().catch(() => "");
    const st = await p.locator("[data-ki-warte-streifen]").evaluate((e) => getComputedStyle(e).animationName).catch(() => "");
    const pkt = await p.locator("[data-ki-direkt-lauf] .stapel-aktiv").count();
    soll(`W: Punkte (${pkt}), laufender Streifen (${st}) und Zeit läuft („${a}“ → „${b}“)`, pkt >= 1 && /ki-warte/.test(st) && a && b && a !== b);
    await foto(p, "ki-direkt-wartet", "[data-ki-direkt-lauf]");
    await k.close(); }
  console.log("150 Briefe (abgeschnitten über 6 je Anfrage)");
  { const { k, p } = await seite("grenze", notizen(150));
    const kosten = await p.locator("[data-ki-kosten]").innerText().catch(() => "");
    soll(`Kosten vor dem Start geschätzt („${kosten}“)`, /150 Briefe in \d+ Teilen · ca\. .+ Token/.test(kosten));
    const t = await direkt(p);
    const zeilen = await p.locator("[data-ki-zeile]").count(); const fr = await p.evaluate(() => window.__fragen);
    soll(`150: alle Vorschläge da (${zeilen}), ${fr.length} Anfragen, keine über 12 („${t.trim().slice(0, 80)}“)`, zeilen === 150 && Math.max(...fr) <= 12);
    await k.close(); }
  console.log("Namen: „Brief k von n“ bekommt den Namen aus dem KI-Vorschlag (Siebe erst auf 1)");
  { const briefe = Array.from({ length: 3 }, (_, i) => ({ name: `Scan_20261217_0815 – Brief ${i + 1} von 3.txt`, mimeType: "text/plain",
      buffer: Buffer.from(`B&R Spedition GmbH\nEinladung zur Mitgliederversammlung ${i + 1}\nWir laden herzlich ein. Tagesordnung folgt.\nDer Vorstand`) }));
    const { k, p } = await seite("namen", briefe);
    await direkt(p);
    const n1 = await p.locator("[data-ki-zeile-name]").first().innerText().catch(() => "");
    soll(`Plan-Zeile zeigt „Termin · B&R Spedition“ statt des Zeitstempels, „&“ bleibt („${n1}“)`, /^Termin · B&R Spedition/.test(n1));
    await p.locator("[data-ki-bestaetigen]").first().click().catch(() => {}); await p.waitForTimeout(800);
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(600);
    const n2 = ((await p.locator("[data-ordner-name]").first().textContent().catch(() => "")) || "").replace(/\s+/g, " ").trim();
    const tip = await p.locator("[data-ordner-zeile] strong").first().getAttribute("title").catch(() => "");
    soll(`nach „Alles übernehmen“: Titel „Termin · B&R Spedition“ aus den Feldern – nie aus dem Vorgang (0.4.59), ohne Zeitraum, „&“ bleibt, alter Name im Hinweis (${JSON.stringify(n2)} / ${JSON.stringify(tip)})`, /^Termin · B&R Spedition/.test(n2) && !/Arbeitsvertrag|Beginn|16\.08\.1999/.test(n2) && /Brief 1 von 3|Brief \d von 3/.test(tip || ""));
    // HS5/FA: ohne Datum im Brief kein „heute“ (Moment des Einlesens/Trennens) im Namen – Klaus' Titel trugen den Übergabetag
    const heute = new Date().toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
    soll(`kein Heute-Datum im Namen ohne Briefdatum („${n2}“)`, !!n2 && !n2.includes(heute));
    await foto(p, "ki-namen", "[data-ordner-zeile]");
    await k.close(); }
  console.log("Weg und Handlung unterscheidbar (Klaus: „Direkt mit Claude“ oben und unten)");
  { const { k, p } = await seite("gut", notizen(5));
    const knopf = ((await p.locator("[data-ki-direkt]").first().textContent().catch(() => "")) || "").trim();
    const wegZeile = ((await p.locator("[data-ki-weg]").textContent().catch(() => "")) || "").trim();
    soll(`Handlungsknopf „▶ An Claude senden (5)“, Auswahl beginnt mit „Weg:“ („${knopf}“ / „${wegZeile.slice(0, 40)}“)`, /^▶ An Claude senden \(5\)$/.test(knopf) && /^Weg:/.test(wegZeile) && !/Direkt mit Claude/.test(knopf));
    await p.locator("[data-ki-weg-direkt]").click().catch(() => {});
    const puls = await p.waitForSelector("[data-ki-handlung].ki-puls", { timeout: 500 }).then(() => true, () => false);
    soll("Tipp auf die schon gewählte Wahl: Handlungsknopf pulsiert (nicht stumm)", puls);
    await foto(p, "ki-weg-handlung", "[data-ki-sortieren]");
    await k.close(); }
  console.log("Knopf antwortet sofort (Handlung künstlich 2 s verzögert)");
  { const { k, p } = await seite("langsam", notizen(27));
    const binnen = async (sel, klick) => { await p.evaluate(() => { window.__tippVerzoegerung = 2000; });
      const t0 = Date.now(); await p.locator(klick).first().click({ timeout: 3000 }).catch(() => {});
      const ok = await p.waitForSelector(sel, { timeout: 150 }).then(() => true, () => false); return { ok, ms: Date.now() - t0 }; };
    const a = await binnen("[data-naechstes] [data-tipp-punkte]", "[data-naechstes]");
    soll(`„Nächstes Sieb“: Punkte am Knopf binnen 150 ms (${a.ms} ms)`, a.ok);
    await p.waitForTimeout(2500);
    const sw = await p.locator("[data-schnellwahl]").count();
    const b = sw ? await binnen("[data-tipp-punkte]", "[data-schnellwahl]") : { ok: false, ms: -1 };
    soll(`„20“ (Schnellwahl): Punkte binnen 150 ms (${b.ms} ms)`, b.ok);
    await p.waitForTimeout(2500); await p.evaluate(() => { window.__tippVerzoegerung = 0; });
    const t0 = Date.now(); await p.locator("[data-ki-direkt]").first().click().catch(() => {});
    const c = await p.waitForSelector("[data-ki-bau] .stapel-aktiv, [data-ki-direkt-lauf] .stapel-aktiv", { timeout: 150 }).then(() => true, () => false);
    soll(`„Direkt mit Claude“: Punkte binnen 150 ms (${Date.now() - t0} ms)`, c);
    await k.close(); }
  console.log("S: Seitenwechsel mitten im Lauf (0.4.56) – die Briefe gingen hinaus, die Vorschläge gingen verloren");
  { const { k, p } = await seite("langsam");
    await p.locator("[data-ki-direkt]").first().click().catch(() => {}); await p.waitForFunction(() => window.__fragen.length >= 1, null, { timeout: 20000 }).catch(() => {});
    await p.evaluate(() => { location.hash = "finden"; }); await p.waitForTimeout(1500); await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
    soll("S: zurück auf der Seite steht der laufende Stand mit „Anhalten“, kein „unterbrochen“, kein zweiter Start möglich", (await p.locator("[data-ki-direkt-lauf]").count()) === 1 && (await p.locator("[data-ki-direkt-anhalten]").count()) === 1 && !/unterbrochen/.test(await info(p)));
    await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForFunction(() => window.__fragen.length >= 3, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(6000); // fertig, während eine andere Seite offen ist
    await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(700); const t = await info(p), zeilen = await p.locator("[data-ki-zeile]").count(), fr = await p.evaluate(() => window.__fragen.length);
    soll(`S: alle 27 Vorschläge da (${zeilen}), jeder Teil einmal gesendet (${fr}), Schlusszeile („${t.trim().slice(0, 70)}“)`, zeilen === 27 && fr === 3 && /27 Vorschläge aus 3 Aufträgen/.test(t));
    await k.close(); }
  console.log("Gut: alles kommt an");
  { const { k, p } = await seite("gut");
    const t = await direkt(p);
    const zeilen = await p.locator("[data-ki-zeile]").count();
    soll(`Gut: 27 Vorschläge aus 3 Aufträgen („${t.trim().slice(0, 90)}“)`, zeilen === 27 && /27 Vorschläge aus 3 Aufträgen/.test(t));
    await k.close(); }
} finally { await browser.close(); server.close(); }
console.log(`\nDirekt mit Claude – nie still: ${gruen} grün · ${rot} rot`);
process.exit(rot > 0 ? 1 : 0);
