// Probe 0.4.51 (HS5 22.12.2026, Datenschutz): Dokumente mit fremden Platzhaltern – abgefangen wird genau der Text, der an die KI ginge. Nur erfundene Daten.
//   node tests/ki-fremd-probe.mjs                         → grün
//   node tests/ki-fremd-probe.mjs --wurzel <alter Stand>  → Gegenprobe: ROT (exit 1)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = process.argv.includes("--wurzel"), WURZEL = G ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`  ✓ ${n}`); } else { rot++; console.log(`  ✗ ROT: ${n}${m ? ` – ${m}` : ""}`); } };
const BRIEF = "Sehr geehrte Frau Mara Testfeld,\nbitte überweisen Sie auf IBAN DE02 1203 0000 0000 2020 51, Rückruf 0170 1234567.\nMit freundlichen Grüßen Ole Brink", GEHEIM = ["Testfeld", "DE02", "0170 1234567", "Ole Brink"];
const DATEIEN = [["Vertrag Testfeld.txt", `⟦NAME-1⟧ und ⟦NAME-2⟧ in ⟦ORT-3⟧\n${BRIEF}`], ["b.txt", `⟦PSEUDONYMISIERT v1⟧\n${BRIEF}`]].map(([name, t]) => ({ name, mimeType: "text/plain", buffer: Buffer.from(t) }));
const noch = (t) => GEHEIM.filter((g) => t.includes(g));
const browser = await chromium.launch();
async function seite(direkt, dateien = DATEIEN) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript((d) => { window.__raus = []; try { localStorage.setItem("do-ki-rueckfragen", "aus"); } catch { /* */ }
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__raus.push(t); } } }); window.open = () => null;
    if (d) window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), haushalt: () => (window.__akteZu ? null : { name: "Müller", personen: [{ id: "p1", vorname: "Jörg", name: "Müller", anrede: "Herr" }, { id: "p2", vorname: "Mara", name: "Kranz-Lüdtke", anrede: "Frau" }] }), kiDirekt: async () => ({ fragen: async (t) => { window.__raus.push(t); return ""; } }) }; }, direkt);
  const p = await k.newPage(); p.setDefaultTimeout(8000); p.on("dialog", (d) => void d.accept()); if (dateien !== DATEIEN) await p.addInitScript(() => { window.__akteZu = true; }); await p.goto(`http://127.0.0.1:${server.address().port}/app/#ordner`); await p.locator("[data-dateien-eingabe]").setInputFiles(dateien);
  await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /2 Dateien|2 im Eingang/.test(document.body.innerText)); await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600); return { k, p };
}
try {
  for (const [name, direkt] of [["Direkt mit Claude", true], ["Kopieren", false]]) {
    const { k, p } = await seite(direkt); await p.locator("[data-ki-handlung]").first().click();
    if (!direkt) { await p.waitForTimeout(1200); for (const s of ["[data-ki-claude]", "[data-ki-kopieren]", "[data-ki-ziel]"]) if (!(await p.evaluate(() => window.__raus.length)) && await p.locator(s).count()) { await p.locator(s).first().click(); await p.waitForTimeout(800); } }
    await p.waitForFunction(() => window.__raus.length > 0).catch(() => {}); const raus = (await p.evaluate(() => window.__raus)).join("\n");
    soll(`${name}: beide Briefe gehen hinaus (${raus.length} Zeichen)`, /=== D01 ===/.test(raus) && /=== D02 ===/.test(raus)); soll(`${name}: kein Name, keine IBAN, keine Nummer im Klartext`, raus.length > 0 && !noch(raus).length, noch(raus).join(", ")); await k.close();
  }
  { // 0.4.52: Personen der Akte (Rahmen) ohne Anrede, Tabelle mit Kopfzeile
    const { k, p } = await seite(true, [["notiz.txt", "Notiz: jörg müller zahlt die Rechnung. Müller war gestern da, danach kam Jörg. Lüdtke bringt den Schlüssel."], ["liste.txt", "Hausliste\nName;Vorname;Geburtsdatum\nBrinkholm;Ole;04.05.1978"]].map(([name, t]) => ({ name, mimeType: "text/plain", buffer: Buffer.from(t) }))); await p.locator("[data-ki-handlung]").first().click(); await p.waitForFunction(() => /Die Akte lädt noch – bitte gleich noch einmal/.test(document.body.innerText)).catch(() => {});
    soll("Akte noch nicht geladen: der Auftrag hält an und sagt es, nichts geht hinaus", await p.evaluate(() => window.__raus.length === 0 && /Die Akte lädt noch – bitte gleich noch einmal/.test(document.body.innerText)));
    await p.evaluate(() => { window.__akteZu = false; }); await p.locator("[data-ki-handlung]").first().click();
    await p.waitForFunction(() => window.__raus.length > 0).catch(() => {}); const raus = (await p.evaluate(() => window.__raus)).join("\n"), da = /jörg|müller|lüdtke|Brinkholm|04\.05\.1978/i.exec(raus)?.[0];
    soll("Personen der Akte ohne Anrede (Akte erst nach dem Start geladen), Teil eines Doppelnamens und Tabelle mit Kopfzeile: nichts im Klartext", /=== D02 ===/.test(raus) && !da, da || "nicht beide gesendet"); await k.close();
  }
  { // 0.4.52: ein langer Brief wird gekürzt – der Schnitt (3000 Zeichen je Brief) liegt mitten in der IBAN bzw. in der Mail-Adresse
    const lang = "Der Betrag wird am Ende des Monats abgebucht und steht so auch im letzten Schreiben. ".repeat(40), bis = (n, t) => `Rechnung\n${lang}`.slice(0, 3000 - n) + t + `\n${lang}`;
    const { k, p } = await seite(true, [["lang1.txt", bis(16, " DE89 3704 0044 0532 0130 00 Danke.")], ["lang2.txt", bis(18, " jorin.distelkamp@beispiel.example Danke.")]].map(([name, t]) => ({ name, mimeType: "text/plain", buffer: Buffer.from(t) })));
    await p.evaluate(() => { window.__akteZu = false; }); await p.locator("[data-ki-handlung]").first().click();
    await p.waitForFunction(() => window.__raus.length > 0).catch(() => {}); const raus = (await p.evaluate(() => window.__raus)).join("\n"), da = /DE89|3704|jorin|distelk/i.exec(raus)?.[0];
    soll("Gekürzter Brief: kein halber Rest einer IBAN oder Mail-Adresse im Klartext", /=== D02 ===/.test(raus) && /abgebucht/.test(raus) && !da, da || "nicht beide gesendet"); await k.close();
  }
  { // Pseudonymisierer: der getippte „Eigene Auftrag“ geht mit hinaus (bis 0.4.50 im Klartext)
    const k = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true }); await k.addInitScript(() => { window.__raus = []; Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__raus.push(t); } } }); });
    const p = await k.newPage(); p.setDefaultTimeout(8000); await p.goto(`http://127.0.0.1:${server.address().port}/app/pseudonymisierer.html`); await p.locator("[data-datei-eingabe]").setInputFiles([{ name: "Brief.txt", mimeType: "text/plain", buffer: Buffer.from(BRIEF) }]); await p.waitForSelector("[data-stueck=D01]");
    await p.fill("[data-frei]", "Bitte Testfeld um Ratenzahlung, Rückruf 0170 1234567, Konto DE02 1203 0000 0000 2020 51"); await p.waitForTimeout(400); await p.locator("[data-kopieren]").click(); await p.waitForFunction(() => window.__raus.length > 0);
    const t = (await p.evaluate(() => window.__raus)).join("\n"), zeile = t.split("\n").find((x) => x.includes("Ratenzahlung")) || "";
    soll("Pseudonymisierer, eigener Auftrag: verdeckt wie die Dateien", /⟦[A-Z]+-\d+⟧ um Ratenzahlung/.test(zeile) && !noch(t).length, zeile);
    soll("Pseudonymisierer, eigener Auftrag: derselbe Platzhalter wie im Brief", t.split("## D01").pop().includes(/(⟦[A-Z]+-\d+⟧) um Raten/.exec(zeile)?.[1] || "-"), zeile);
    const [d] = await Promise.all([p.waitForEvent("download"), p.locator("[data-eine-datei]").click()]); soll("Pseudonymisierer: Datei für die KI ohne Klartext", !noch(await readFile(await d.path(), "utf8")).length); await k.close();
  }
} catch (e) { soll(`abgebrochen: ${String(e.message || e).split("\n")[0]}`, false); }
await browser.close(); server.close(); console.log(`Fremde Platzhalter in der App: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
