// Probe 0.4.55 (HS5 22.12.2026, Datenschutz): Text in einer anderen Sprache geht auf keinem Weg ohne ausdrückliches Ja an eine KI (src/fremd-frage.ts). Alles erfunden.
//   node tests/fremdsprache-probe.mjs [--fotos]    → grün
//   node tests/fremdsprache-probe.mjs --gegenprobe → __fremdAlt = ohne Erkennung: ROT (exit 1)
import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = process.argv.includes("--gegenprobe"), FOTOS = process.argv.includes("--fotos"), WURZEL = fileURLToPath(new URL("..", import.meta.url)), BILD = join(WURZEL, "docs/vorschau/0.4.55");
if (FOTOS) mkdirSync(BILD, { recursive: true });
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok)); const BASIS = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`  ✓ ${n}`); } else { rot++; console.log(`  ✗ ROT: ${n}${m ? ` – ${m}` : ""}`); } };
const DE = "Sehr geehrte Frau Testfeld,\nbitte zahlen Sie die Rechnung der Stadtwerke Nordheim GmbH bis zum 12.03.2027. Der Abschlag ändert sich nicht.";
const EN = "Dear Mrs Testfield,\nplease pay the invoice by 12 March. You live at 14 Meadow Road, Leeds LS1 4AP. Your passport number is 533401372.";
const datei = (name, t) => ({ name, mimeType: "text/plain", buffer: Buffer.from(t) });
const browser = await chromium.launch();
const kontext = async (rahmen, viewport = { width: 1280, height: 800 }) => {
  const k = await browser.newContext({ viewport, acceptDownloads: true, deviceScaleFactor: FOTOS ? 2 : 1 });
  await k.addInitScript(([r, alt]) => { if (alt) window.__fremdAlt = true; window.__raus = []; try { localStorage.setItem("do-ki-rueckfragen", "aus"); } catch { /* */ }
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__raus.push(t); } } }); window.open = () => null;
    if (r) window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), haushalt: () => ({ name: "Probe", personen: [{ id: "p1", vorname: "Mara", name: "Testfeld", anrede: "Frau" }] }), ...(/^fragt/.test(r) ? { fremdFragt: true } : {}),
      // wie die Familienakte ab 2.28.139: sie fragt in leckPruefen selbst; hier „Nein“ mit der Kennung des fremdsprachigen Briefs
      ...(r === "fragt" ? { leckPruefen: async (t) => { const i = t.indexOf("please pay"); if (i < 0) return { leck: false, grund: "", kennungen: [] }; window.__huelle = (window.__huelle || 0) + 1; const k = (t.slice(0, i).match(/\bD\d\d\b/g) || []).pop(); return { leck: true, grund: "andere Sprache", kennung: k, kennungen: [k] }; } } : {}), kiDirekt: async () => ({ fragen: async (t) => { window.__raus.push(t); return ""; } }) }; }, [rahmen, G]);
  const p = await k.newPage(); p.setDefaultTimeout(G ? 3000 : 9000); p.on("dialog", (d) => void d.accept()); return { k, p };
};
const raus = (p) => p.evaluate(() => window.__raus.join("\n"));
const frage = (p) => p.locator("[data-fremd-frage]");
const da = async (p) => { await frage(p).waitFor({ timeout: G ? 2500 : 9000 }).catch(() => {}); return frage(p).count(); };
const kein = async (p) => { await p.waitForTimeout(900); return !(await frage(p).count()); };
const sortieren = async (rahmen, dateien, viewport) => { const { k, p } = await kontext(rahmen, viewport); await p.goto(BASIS + "#ordner"); await p.locator("[data-dateien-eingabe]").setInputFiles(dateien);
  await p.waitForFunction((n) => !document.querySelector("[data-ladeanzeige]") && new RegExp(`${n} Datei|${n} im Eingang`).test(document.body.innerText), dateien.length); await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600); return { k, p }; };
const teil = async (name, f) => { console.log(name); try { await f(); } catch (e) { soll(`${name}: abgebrochen – ${String(e.message || e).split("\n")[0]}`, false); } };

await teil("Mit großer KI sortieren, Kopieren", async () => {
  const { k, p } = await sortieren(false, [datei("brief.txt", DE), datei("letter.txt", EN)]); await p.locator("[data-ki-handlung]").first().click(); await p.locator("[data-ki-ziel]").first().waitFor();
  await p.locator("[data-ki-ziel]").first().click(); const gefragt = await da(p), vorher = await raus(p);
  soll("englischer Brief dabei: Rückfrage, vorher geht nichts hinaus", gefragt === 1 && !vorher, `${gefragt} ${vorher.length}`);
  const stand = await p.evaluate(() => { const d = document.querySelector("[data-fremd-frage]"); if (!d) return {}; const b = [...d.querySelectorAll("button")].map((x) => x.getBoundingClientRect()), o = d.cloneNode(true); o.querySelector("[data-fremd-text]").remove();
    return { fokus: document.activeElement?.hasAttribute("data-fremd-nein"), text: o.textContent, frei: b.every((r) => { const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!e?.closest("[data-fremd-frage]"); }), hoch: b.map((r) => r.height) }; });
  soll("Fenster liegt obenauf, Enter allein gibt nichts frei, der Satz nennt nichts aus dem Brief", stand.fokus && stand.frei && !/Testfield|Meadow|533401372/.test(stand.text), JSON.stringify(stand));
  if (FOTOS) await p.screenshot({ path: join(BILD, "fremdsprache-1280x800.png") });
  await p.keyboard.press("Enter"); await p.waitForFunction(() => window.__raus.length > 0); const a = await raus(p);
  soll("Nein: nur der englische Brief bleibt zurück, der deutsche geht", /Abschlag/.test(a) && !/Meadow|please pay/.test(a), a.length);
  soll("… und steht mit Grund in der Liste „Nicht an die KI gegangen“", /letter(?:\.txt)?[\s\S]*anderen Sprache/.test(await p.evaluate(() => document.body.innerText)));
  // verworfen und neu erstellt: die Dateien stehen jetzt in anderer Folge – ein anderer Brief mit derselben Nummer darf nicht still fehlen, und das Nein ist nicht für immer
  await p.locator("[data-ki-verwerfen]").click(); await p.evaluate(() => { window.__raus = []; }); await p.locator("[data-ki-handlung]").first().click(); await p.locator("[data-ki-ziel]").first().waitFor(); await p.locator("[data-ki-ziel]").first().click(); const wieder = await da(p);
  await p.locator("[data-fremd-ja]").click(); await p.waitForFunction(() => window.__raus.length > 0); const b = await raus(p); soll("Nach „Verwerfen“ wird neu gefragt, Ja nimmt beide mit", wieder === 1 && /Abschlag/.test(b) && /please pay/.test(b)); await k.close();
});
await teil("Antworten auf Rückfragen der KI", async () => {
  const { k, p } = await sortieren(false, [datei("brief.txt", DE)]); await p.evaluate(() => localStorage.setItem("do-ki-rueckfragen", "an")); await p.reload(); await p.waitForTimeout(1200); await p.locator("[data-ki-handlung]").first().click(); await p.locator("[data-ki-fragen]").fill("D01: Worum geht es?");
  await p.locator("[data-ki-frage-antwort]").first().fill("Dear team, please check the invoice and send it to John at 14 Meadow Road."); await p.locator("[data-ki-antworten-kopieren]").click(); const n = await da(p); await p.locator("[data-fremd-nein]").click(); await p.waitForTimeout(400); const nein = await raus(p);
  await p.locator("[data-ki-antworten-kopieren]").click(); await da(p); await p.locator("[data-fremd-ja]").click(); await p.waitForFunction(() => window.__raus.length > 0); soll("englische Antwort: erst nach Ja kopiert", n === 1 && !nein && /please check/.test(await raus(p))); await k.close();
});
await teil("Mit großer KI sortieren, Ja und Datei", async () => {
  const { k, p } = await sortieren(false, [datei("brief.txt", DE), datei("letter.txt", EN)]); await p.locator("[data-ki-handlung]").first().click(); await p.locator("[data-ki-ziel]").first().waitFor();
  await p.locator("[data-ki-datei]").click(); const n = await da(p); const [d] = await Promise.all([p.waitForEvent("download"), p.locator("[data-fremd-ja]").click()]);
  soll("Als Datei: erst nach Ja, dann mit beiden Briefen", n === 1 && /please pay/.test(await readFile(await d.path(), "utf8")));
  await p.locator("[data-ki-ziel]").first().click(); await p.waitForFunction(() => window.__raus.length > 0); soll("Derselbe Auftrag fragt danach nicht noch einmal", await kein(p) && /please pay/.test(await raus(p))); await k.close();
});
await teil("Nur englisch, Handy", async () => {
  const { k, p } = await sortieren(false, [datei("letter.txt", EN)], { width: 360, height: 740 }); await p.locator("[data-ki-handlung]").first().click(); await p.locator("[data-ki-ziel]").first().waitFor(); await p.locator("[data-ki-ziel]").first().click(); const n = await da(p);
  soll("360 px: Fenster ganz im Bild, kein Querlaufen", n === 1 && await p.evaluate(() => { const r = document.querySelector("[data-fremd-frage]")?.getBoundingClientRect(); return !!r && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth; }));
  if (FOTOS) await p.screenshot({ path: join(BILD, "fremdsprache-360x740.png") });
  await p.keyboard.press("Escape"); await p.waitForTimeout(700); soll("Esc heißt Nein: nichts geht hinaus, der Grund steht da", !(await raus(p)) && /Nicht weitergegeben: Text in einer anderen Sprache/.test(await p.evaluate(() => document.body.innerText))); await k.close();
});
await teil("Deutsch", async () => {
  const { k, p } = await sortieren(false, [datei("brief.txt", DE)]); await p.locator("[data-ki-handlung]").first().click(); await p.locator("[data-ki-ziel]").first().waitFor(); await p.locator("[data-ki-ziel]").first().click(); await p.waitForFunction(() => window.__raus.length > 0);
  soll("nur Deutsch: keine Rückfrage", await kein(p) && /Abschlag/.test(await raus(p))); await k.close();
});
await teil("Direkt mit Claude im Rahmen", async () => {
  { const { k, p } = await sortieren("alt", [datei("brief.txt", DE), datei("letter.txt", EN)]); await p.locator("[data-ki-handlung]").first().click(); const n = await da(p), vorher = await raus(p); await p.locator("[data-fremd-nein]").click(); await p.waitForFunction(() => window.__raus.length > 0); const a = await raus(p);
    soll("Hülle fragt nicht selbst: der Organizer fragt, Nein lässt nur den deutschen Brief hinaus", n === 1 && !vorher && /Abschlag/.test(a) && !/please pay/.test(a)); await k.close(); }
  { const { k, p } = await sortieren("fragt", [datei("brief.txt", DE), datei("letter.txt", EN)]); await p.locator("[data-ki-handlung]").first().click(); await p.waitForFunction(() => window.__raus.length > 0);
    const a = await raus(p); soll("Hülle fragt selbst (leckPruefen): keine zweite Frage, nach ihrem Nein geht nur der deutsche Brief hinaus", await kein(p) && await p.evaluate(() => window.__huelle) === 1 && /Abschlag/.test(a) && !/please pay/.test(a), a.slice(0, 200)); await k.close(); }
  { const { k, p } = await sortieren("fragt-ohne", [datei("letter.txt", EN)]); await p.locator("[data-ki-handlung]").first().click(); const n = await da(p);
    soll("Hülle ohne Leck-Prüfung: dann fragt der Organizer, vorher geht nichts hinaus", n === 1 && !(await raus(p))); await k.close(); }
  { const { k, p } = await kontext("fragt"); await p.goto(BASIS + "pseudonymisierer.html"); await p.locator("[data-datei-eingabe]").setInputFiles([datei("letter.txt", EN)]); await p.waitForSelector("[data-stueck=D01]"); await p.locator("[data-kopieren]").click(); const n = await da(p);
    soll("Pseudonymisierer im Rahmen: geht nicht durch die Hülle, also fragt der Organizer", n === 1 && !(await raus(p))); await k.close(); }
});
await teil("Pseudonymisierer", async () => {
  const { k, p } = await kontext(false); await p.goto(BASIS + "pseudonymisierer.html"); await p.locator("[data-datei-eingabe]").setInputFiles([datei("letter.txt", EN)]); await p.waitForSelector("[data-stueck=D01]");
  const laedt = async (knopf) => { let d = false; const h = () => { d = true; }; p.on("download", h); await p.locator(knopf).click(); const n = await da(p); await p.locator("[data-fremd-nein]").click(); await p.waitForTimeout(500); p.off("download", h); return n === 1 && !d && !(await raus(p)); };
  for (const [name, knopf] of [["Kopieren", "[data-kopieren]"], ["Eine Datei", "[data-eine-datei]"], ["Zip", "[data-zip]"]]) soll(`${name}: Rückfrage, Nein gibt nichts heraus`, await laedt(knopf));
  await p.locator("[data-kopieren]").click(); await da(p); await p.locator("[data-fremd-ja]").click(); await p.waitForFunction(() => window.__raus.length > 0); soll("Ja kopiert", /please pay/.test(await raus(p)));
  await p.locator("[data-neu]").click(); await p.evaluate(() => { window.__raus = []; }); await p.locator("[data-datei-eingabe]").setInputFiles([datei("list.txt", EN.replace("12 March", "20 April and call the landlord"))]); await p.waitForSelector("[data-stueck=D01]");
  await p.locator("[data-stueck=D01] [data-auge]").click(); await p.locator("[data-fassung]").waitFor(); await p.locator("[data-fassung] ~ .button-row button").first().click(); const e = await da(p); await p.locator("[data-fremd-nein]").click(); await p.waitForTimeout(400); soll("Kopieren einer einzelnen Fassung: Rückfrage, Nein gibt nichts heraus", e === 1 && !(await raus(p)));
  await p.keyboard.press("Escape"); if (await p.locator("[data-fenster-zu]").count()) await p.locator("[data-fenster-zu]").click();
  await p.evaluate(() => { window.__wahl = 0; window.showDirectoryPicker = async () => { window.__wahl++; throw new DOMException("x", "AbortError"); }; }); await p.locator("[data-in-ordner]").click(); const o = await da(p); await p.locator("[data-fremd-nein]").click(); await p.waitForTimeout(300); soll("Arbeitsordner: Rückfrage, Nein schreibt nichts", o === 1 && await p.evaluate(() => window.__wahl === 0));
  await p.fill("[data-frei]", "Dear team, please check the invoice and send it to John."); await p.waitForTimeout(400); await p.locator("[data-kopieren]").click(); soll("Neuer englischer Text im eigenen Auftrag fragt neu", (await da(p)) === 1); await k.close();
});
await browser.close(); server.close(); console.log(`Text in einer anderen Sprache: ${gruen} grün · ${rot} ROT${G ? " (Gegenprobe)" : ""}`); process.exit(rot ? 1 : 0);
