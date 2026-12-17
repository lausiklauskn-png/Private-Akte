// Probe Nachtlauf (2.28.120, Teil Organizer) gegen die gebaute App. Nur erfundene Dateien (Testordner).
// Grundsatz (Klaus): der Nachtlauf läuft ganz im Organizer; nichts geht an die Akte ohne den einen Klick.
//   node tests/nachtlauf-probe.mjs                     → grün
//   node tests/nachtlauf-probe.mjs --wurzel <alter Stand> → Gegenprobe (Stand vor dem Nachtlauf): muss ROT werden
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
let gruen = 0, rot = 0; const roteNamen = [];
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; roteNamen.push(name); console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const wert = (p) => p.evaluate(() => Number(document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow") || -1));

const browser = await chromium.launch();
try {
  // Im Rahmen der Familienakte (Hülle mit Zähler): so testet Klaus, und so lässt sich „nichts geht ohne Klick an die Akte“ zählen.
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  // 0.4.45: Listen ab Werk zu (8 Zeilen) – diese Probe zählt alle Zeilen, darum hier offen
  await ctx.addInitScript(() => { try { if (!localStorage.getItem("do-liste-offen-v1")) localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true, doppelt: true, aehnlich: true, finden: true })); } catch { /* */ } });
  await ctx.addInitScript(() => { window.__uebergeben = 0; window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => { window.__uebergeben++; return { ok: true }; } }; });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); const fehler = []; // kurze Wartezeit: gegen den alten Stand fehlen Knöpfe, die Gegenprobe soll schnell rot werden p.on("pageerror", (e) => fehler.push(String(e)));
  let waehler = 0; p.on("filechooser", () => { waehler++; });
  await p.goto(basis + "#ordner");

  console.log("Leiste im Rahmen schlank, Platz für den KI-Knopf");
  { const m = await p.evaluate(() => { const b = [...document.querySelectorAll(".main-navigation button")].filter((x) => x.offsetParent); const cs = b[0] && getComputedStyle(b[0]);
      return { n: b.length, hoch: Math.max(0, ...b.map((x) => x.getBoundingClientRect().height)), gross: cs?.textTransform, unten: parseFloat(getComputedStyle(document.querySelector("main")).paddingBottom) }; });
    soll(`Leiste oben: eine Zeile, normale Schrift, ≤ 32 px (${m.hoch.toFixed(0)} px, ${m.gross})`, m.n > 0 && m.hoch <= 32.5 && m.gross === "none", JSON.stringify(m));
    soll(`Unten Platz für den runden KI-Knopf der Hülle (${m.unten} px ≥ 60)`, m.unten >= 60); }

  console.log("Einlesen anhalten: sichtbare Zeile, Fortschritt nur einmal");
  await p.locator("[data-testordner]").click();
  await p.waitForFunction(() => Number(document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow") || 0) >= 30, null, { timeout: 120000 }).catch(() => {});
  const balken = await p.locator("[data-ladeanzeige]").count();
  soll(`Fortschritt auf der Ordner-Seite nur einmal (${balken})`, balken === 1);
  await p.locator("[data-anhalten]").click().catch(() => {});
  const zeile = await p.locator("[data-haelt-an]").innerText({ timeout: 3000 }).catch(() => "");
  soll("Nach „Anhalten“ steht eine sichtbare Zeile (nicht nur ein Hinweis beim Darüberfahren)", /Stand bleibt gemerkt/.test(zeile), zeile);
  await p.waitForSelector("[data-angefangen]", { timeout: 60000 }).catch(() => {});
  const stand = (await p.locator("[data-angefangen]").innerText().catch(() => "")) || "";
  const gelesen = Number(stand.match(/(\d+) von 101/)?.[1] || 0);

  console.log("Neustart (Seite neu geladen): Nachtlauf übernimmt den Stand, ohne den Ordner neu zu wählen");
  await p.reload(); await p.waitForSelector("[data-angefangen]", { timeout: 10000 }).catch(() => {});
  const auto = (await p.locator("[data-angefangen] [data-nachtlauf-starten]").innerText().catch(() => "")) || "";
  soll(`Nach dem Neustart: „Einlesen angefangen“ (${gelesen} von 101) mit „Automatisch weitermachen (k übrig)“ („${auto.trim()}“)`, gelesen > 0 && /Automatisch weitermachen \(\d+ übrig\)/.test(auto));
  // HS3 15.12.: der Erklärsatz steht hinter ⓘ neben dem Knopf, nicht als eigene Zeile
  await p.locator("[data-angefangen] .info-knopf").click().catch(() => {}); await p.waitForTimeout(200);
  soll("Erklärsatz hinter ⓘ (Einlesen, Trennen … mit einem Klick an die Akte), keine eigene Zeile", /ohne Rückfragen.*einem Klick an die Akte/.test(await p.locator("[data-info-fenster]").innerText().catch(() => "")) && await p.locator(".auto-erklaert").count() === 0);
  await p.keyboard.press("Escape");
  soll("Ein Weg (2.28.121 C10): im Kasten nur „Automatisch weitermachen“ und „Verwerfen“, kein zweites „Weitermachen“", await p.locator("[data-angefangen] [data-weitermachen]").count() === 0 && await p.locator("[data-angefangen] [data-lauf-verwerfen]").count() === 1);
  soll("Das Wort „Nachtlauf“ steht nirgends in der Oberfläche", !/Nachtlauf/i.test(await p.locator("body").innerText()));
  const t0 = Date.now();
  const geklickt = await p.locator("[data-nachtlauf-starten]").first().click({ timeout: 5000 }).then(() => true, () => false);
  await p.waitForFunction(() => /Seite \d+ von \d+/.test(document.querySelector("[data-nachtlauf]")?.textContent || ""), null, { timeout: geklickt ? 60000 : 500 }).catch(() => {});
  const laeuft = await p.locator("[data-nachtlauf]").innerText().catch(() => "");
  // 123 (FA #407): sichtbar kurz „PDF k/N · liest S. i/n“, der lange Wortlaut „PDF k von N · Seite i von n · Name“ hinter ▾ (und als Hinweis)
  const lang = await p.locator("[data-nachtlauf] [data-lauf-details]").textContent().catch(() => "") || "";
  soll("Läuft mit EINER kurzen Zeile „PDF k/N · liest S. i/n“ + „Anhalten“ + ▾; lang „PDF k von N · Seite i von n · Name“ hinter ▾", /PDF \d+\/\d+ · (liest|erkennt) S\. \d+\/\d+/.test(laeuft) && !/von \d+/.test(laeuft) && /PDF \d+ von \d+ · Seite \d+ von \d+ · \S/.test(lang) && await p.locator("[data-nacht-anhalten]").count() === 1 && await p.locator("[data-lauf-pfeil]").count() === 1, `${laeuft} | ${lang}`);
  if (process.env.DO_FOTOS) { const fs = await import("node:fs"); fs.mkdirSync(process.env.DO_FOTOS, { recursive: true });
    const vp = p.viewportSize(); for (const b of [360, 1280]) { await p.setViewportSize({ width: b, height: 800 }); await p.waitForTimeout(250);
      await p.locator("[data-nachtlauf]").screenshot({ path: `${process.env.DO_FOTOS}/laufzeile-kurz-${b}.png` }).catch(() => {});
      await p.locator("[data-lauf-pfeil]").click().catch(() => {}); await p.waitForTimeout(150);
      await p.locator("[data-nachtlauf]").screenshot({ path: `${process.env.DO_FOTOS}/laufzeile-auf-${b}.png` }).catch(() => {});
      await p.locator("[data-lauf-pfeil]").click().catch(() => {}); }
    if (vp) await p.setViewportSize(vp); }
  soll("Die Zeile steht fest oben (sticky)", await p.locator('[data-nachtlauf="laeuft"]').evaluate((e) => getComputedStyle(e).position).catch(() => "") === "sticky");
  let doppelt = 0; for (let i = 0; i < 15; i++) { if (await p.locator("[data-ladeanzeige]:visible").count()) doppelt++; await p.waitForTimeout(150); }
  soll(`Während des Laufs nur EINE Fortschrittsanzeige (zweiter Balken ${doppelt}× gesehen)`, doppelt === 0);
  const pkt = await p.evaluate(() => { const i = document.querySelector("[data-nachtlauf] .stapel-aktiv i"); return i ? i.getBoundingClientRect().width : 0; });
  soll(`Punkte gut sichtbar (${pkt} px ≥ 6)`, pkt >= 6);
  await p.waitForSelector("[data-nacht-ergebnis]", { timeout: geklickt ? 900000 : 1000 }).catch(() => {});
  const erg = (await p.locator("[data-nacht-ergebnis]").innerText().catch(() => "")) || "";
  console.log(`    (${Math.round((Date.now() - t0) / 1000)} s) ${erg.replace(/\s+/g, " ")}`);
  soll("Kein Auswahl-Fenster (Ordner nicht neu gewählt)", waehler === 0, `${waehler}`);
  soll("Ergebniszeile „N Dateien → n Briefe · k unsicher · u unlesbar“ (0.4.44 Wortlaut)", /\d+ Dateien → \d+ Briefe? · \d+ unsicher · \d+ unlesbar/.test(erg), erg);
  const nStapel = 77; // Testordner: 77 PDF-Stapel
  const nBriefe = Number(erg.match(/(\d+) Briefe?/)?.[1] || 0);
  soll(`Plausibel: Briefe ≥ Stapel (${nBriefe} ≥ ${nStapel})`, nBriefe >= nStapel);
  soll("EINE Ergebniszeile: keine zweite Meldung „Ganz durchgesiebt …“", !/durchgesiebt/i.test(await p.locator("[data-ordner-wahl]").innerText()));
  await p.locator("[data-nachtlauf=fertig] .info-knopf").click().catch(() => {});
  const unt = (await p.locator("[data-info-fenster]").innerText().catch(() => "")) || "";
  await p.keyboard.press("Escape");
  soll("ⓘ erklärt den Unterschied, Nicht-PDF nach Art („= … Stapel + n Bilder + m sonstige“, Anhänge aus Mails)", /= \d+ Stapel \+ \d+ Bilder? \+ \d+ sonstige/.test(unt) && /Anhänge aus Mails/.test(unt), unt);
  const nBild = Number(unt.match(/(\d+) Bilder?/)?.[1] || 0);
  const vorPdf = await p.evaluate(() => (window.__z = 0, 0));
  soll(`Angebot „Bilder als PDF (${nBild})“ in der Ergebniszeile`, nBild > 0 && new RegExp(`Bilder als PDF \\(${nBild}\\)`).test(erg), erg);
  await p.locator("[data-bilder-pdf]").click().catch(() => {});
  await p.waitForFunction(() => /holt die Bilder wieder/.test(document.querySelector("[data-meldung]")?.textContent || ""), null, { timeout: 120000 }).catch(() => {});
  const bm = (await p.locator("[data-meldung]").innerText().catch(() => "")) || "";
  const k = Number(bm.match(/(\d+) Bilder? als PDF/)?.[1] || 0);
  soll(`Bilder als PDF übernommen (${k} von ${nBild}), Angebot danach weg`, k > 0 && k >= nBild - 2 && await p.locator("[data-bilder-pdf]").count() === 0, bm); void vorPdf;
  const motorStand = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem("do-motor-v1") || "null"); } catch { return null; } });
  soll(`Läuft über den Motor des Stapel-Werkzeugs (${motorStand?.erledigt?.length ?? 0} Stapel per SHA-256 erledigt)`, (motorStand?.erledigt?.length || 0) > 0);
  soll("Nichts ist an die Akte gegangen (Hülle nie gerufen)", await p.evaluate(() => window.__uebergeben) === 0);
  let nPruefen = Number(erg.match(/(\d+) unsicher/)?.[1] ?? -1);

  console.log("Liste: Alle-Haken und Filter „nur bitte prüfen“");
  { const e2 = (await p.locator("[data-nacht-ergebnis]").innerText().catch(() => "")) || ""; nPruefen = Number(e2.match(/(\d+) unsicher/)?.[1] ?? -1); }
  soll("Liste hat den Alle-Haken", await p.locator("[data-ordner-alle]").count() === 1);
  if (nPruefen > 0) {
    // 0.4.44 (Klaus 16.12.): auf dem Knopf steht, was passiert – „Unsichere zeigen (n)“, aktiv „Alle zeigen“; Unterzeile „unsicher: …“
    const vorText = ((await p.locator("[data-nur-pruefen]").innerText().catch(() => "")) || "").trim();
    const unter = await p.evaluate(() => [...document.querySelectorAll("[data-ordner-liste] *")].some((e) => /^unsicher: /.test(e.textContent || "")));
    soll(`Filterknopf „Unsichere zeigen (${nPruefen})“, Unterzeile „unsicher: …“ („${vorText}“)`, vorText === `Unsichere zeigen (${nPruefen})` && unter);
    await p.locator("[data-nur-pruefen]").click().catch(() => {});
    await p.waitForTimeout(300);
    soll("Aktiv heißt der Knopf „Alle zeigen“", ((await p.locator("[data-nur-pruefen]").innerText().catch(() => "")) || "").trim() === "Alle zeigen");
    const zeilen = await p.locator("[data-ordner-liste] [data-ordner-zeile], [data-ordner-liste] .ordner-zeile").count();
    const alleText = (await p.locator("[data-ordner-alle-zeigen]").innerText().catch(() => "")) || "";
    const n = Number(alleText.match(/\d+/)?.[0] || zeilen);
    soll(`Filter zeigt nur die ${nPruefen} zu prüfenden`, n === nPruefen && await p.locator("[data-nur-pruefen]").getAttribute("aria-pressed") === "true", `${n} / ${zeilen}`);
  } else soll("Filter „nur bitte prüfen“ (kein Fall zu prüfen – Knopf entfällt)", await p.locator("[data-nur-pruefen]").count() === 0);

  console.log("Übersteht Neuladen; Übergabe erst nach Bestätigen");
  await p.reload(); await p.waitForTimeout(800);
  soll("Ergebniszeile steht nach dem Neuladen noch da", await p.locator("[data-nacht-ergebnis]").count() === 1);
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600);
  const ab = p.locator("[data-abschluss-knopf]");
  const gesperrt = (await ab.getAttribute("aria-disabled").catch(() => null)) === "true" || await ab.isDisabled().catch(() => false);
  soll("Abschluss-Knopf gesperrt, solange das Ziel nicht bestätigt ist („Bestätigen?“ rot)", await ab.count() === 1 && gesperrt && await p.locator("[data-abschluss] [data-ziel-bestaetigen]").count() === 1);
  await ab.click({ force: true }).catch(() => {}); await p.waitForTimeout(500);
  soll("Tipp auf den gesperrten Knopf übergibt nichts", await p.evaluate(() => window.__uebergeben) === 0);
  soll("keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 3).join(" | "));
  await ctx.close();
  console.log("Handy 360 (Android): Ordner auf dem Gerät, Wege in EINER Zeile");
  { const hc = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    await hc.addInitScript(() => { window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }) }; });
    const h = await hc.newPage(); h.setDefaultTimeout(8000); const hf = []; h.on("pageerror", (e) => hf.push(String(e)));
    await h.goto(basis + "#ordner"); await h.locator("[data-testordner]").click();
    await h.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 120000 }).catch(() => {}); await h.waitForTimeout(500);
    soll("Ablage-Fläche sagt „Ordner auf dem Gerät wählen“", /Ordner auf dem Gerät wählen/.test(await h.locator("[data-ablage]").innerText()));
    const r = await h.evaluate(() => { const w = document.querySelector("[data-ablage-wege]"); const k = [...w.children].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.getBoundingClientRect());
      const haupt = [...document.querySelectorAll("main .button.haupt")].filter((e) => e.getBoundingClientRect().width > 0);
      return { tops: Math.max(...k.map((b) => b.top)) < Math.min(...k.map((b) => b.bottom)) ? 1 : 2, n: k.length, rechts: Math.max(...k.map((b) => b.right)) <= w.getBoundingClientRect().right + 1, haupt: haupt.map((e) => e.textContent.trim()) }; });
    soll(`Wege in EINER Zeile (${r.n} Knöpfe, ${r.tops} Zeile[n]), nichts über den Rand`, r.tops === 1 && r.rechts, JSON.stringify(r));
    soll(`„Automatisch“ ist der einzige Hauptknopf (${r.haupt.join(" | ")})`, r.haupt.length === 1 && /Automatisch/.test(r.haupt[0]));
    const zahlen = [...(await h.locator("[data-ordner-wahl]").innerText()).matchAll(/(\d+) Dateien/g)].map((m) => m[1]);
    soll(`Überall dieselbe Dateizahl (${zahlen.join(", ")})`, zahlen.length > 0 && zahlen.every((x) => x === "101"));
    soll("Handy: keine Fehler", hf.length === 0, hf.join(" | "));
    await hc.close(); }
} finally { await browser.close(); server.close(); }
console.log(`\nNachtlauf-Probe: ${gruen} grün · ${rot} rot`);
if (rot) { console.log("ROT: " + roteNamen.join(" · ")); process.exit(1); }
