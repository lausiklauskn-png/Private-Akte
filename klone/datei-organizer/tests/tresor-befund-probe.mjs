// Probe 0.4.63 (HS-NEU 26.12.2026): unlesbares Inhaltsverzeichnis im Pro-Tresor – der Hinweis aus den Antworten des Plugins wird gezeigt, nie still.
// Das Plugin ist gestellt (echtes Paket: TresorAnschlussTest, am Emulator: TresorAnschlussGeraetTest). Nur erfundene Daten.
//   node tests/tresor-befund-probe.mjs                        → grün   (DO_FOTOS=<Ordner> → Fotos 360/1280)
//   node tests/tresor-befund-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden
//   node tests/tresor-befund-probe.mjs --ohne-hinweise        → Gegenprobe: Antworten ohne alleHinweise(), muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = process.argv.includes("--wurzel"), OHNE = process.argv.includes("--ohne-hinweise");
const WURZEL = G ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`, FOTOS = process.env.DO_FOTOS;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const hinweis = (schreiber, nr, mehr = {}) => ({ schluessel: `eingang-familienakte|${schreiber}|v-${String(nr).padStart(20, "0")}-11111111-1111-1111-1111-111111111111.fpt`, fach: "eingang-familienakte", ordner: "Eingang-Familienakte", schreiber, art: "abgeschnitten", revision: nr, ...mehr });
const browser = await chromium.launch();
try {
  const k = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await k.addInitScript((ohne) => {
    window.__h = []; window.__status = "gesperrt"; window.__rufe = []; window.__ablehnen = false;
    const mit = (r) => ({ ...r, ...(ohne ? {} : { tresorOffen: window.__status === "offen", tresorHinweise: window.__status === "offen" ? window.__h : [] }) });
    const ruf = (n, f) => async (a) => { window.__rufe.push(n); return mit(f(a)); };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { DoTresor: {
      zustand: ruf("zustand", () => ({ status: window.__status, ort: "SD/Family_Projekt_de" })), verbinden: ruf("verbinden", () => ({ status: "offen" })),
      entsperren: ruf("entsperren", () => { window.__status = "offen"; return { status: "offen", ort: "SD/Family_Projekt_de" }; }),
      senden: async (a) => { window.__rufe.push("senden"); if (a.name !== "organizer-index.json") localStorage.setItem("probe-ids", JSON.stringify([...JSON.parse(localStorage.getItem("probe-ids") || "[]"), a.id])); if (window.__ablehnen) window.__h.push(window.__ablehnen); if (window.__ablehnen) throw Object.assign(new Error("Übergabe nicht abgelegt."), { code: window.__code || "TRESOR_BESCHAEDIGT", data: mit({}) }); return mit({ entryId: a.id }); },
      fingerabdruecke: ruf("fingerabdruecke", () => ({ status: window.__status, listen: [] })) } } };
  }, OHNE);
  const p = await k.newPage(); p.setDefaultTimeout(G || OHNE ? 3000 : 15000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (d) => void d.accept());
  const F = p.locator("[data-tresor-befund]"), Z = p.locator("[data-tresor-zeile]"), da = () => F.waitFor({ timeout: G || OHNE ? 2000 : 8000 }).then(() => true, () => false);
  const zu = () => p.locator("[data-tresor-befund-zu]").click().catch(() => {});
  const foto = async (n) => { if (!FOTOS) return; for (const [w, h] of [[360, 740], [1280, 800]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250); await p.screenshot({ path: `${FOTOS}/${n}-${w}.png` }); } };
  await p.goto(basis + "#ordner"); await p.waitForTimeout(600);
  await p.locator("[data-dateien-eingabe]").setInputFiles([{ name: "notiz_001.txt", mimeType: "text/plain", buffer: Buffer.from("Stadtwerke Beispielstadt GmbH\nRechnung Nr. 4001\nDatum: 01.03.2026") }]); await p.waitForTimeout(1200);
  await p.evaluate(() => { location.hash = "akte"; }); await p.waitForSelector("[data-tresor-entsperren]").catch(() => {});
  soll("ohne Schaden: kein Fenster, keine Zeile", (await F.count()) === 0 && (await Z.count()) === 0);

  console.log("Eigener Stand");
  await p.evaluate((h) => { window.__h = [h]; }, hinweis("datei-organizer", 7));
  await p.locator("[data-tresor-entsperren]").click().catch(() => {});
  soll("schon die Antwort auf „Entsperren“ öffnet das Fenster", await da());
  const t = await F.innerText().catch(() => "");
  soll("nennt Ordner, App, Grund, Stand davor und dass nichts gelöscht wurde", /„Eingang-Familienakte“, geschrieben von Datei-Organizer/.test(t) && /abgeschnitten/.test(t) && /Stand davor/.test(t) && /nichts gelöscht/.test(t), t.slice(0, 200));
  soll("eigener Stand: letzte Übergabe noch einmal senden, nichts doppelt", /letzte Übergabe noch einmal senden/.test(t) && /nicht doppelt/.test(t));
  await foto("tresor-befund"); await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(200);
  soll("360 px: Fenster und Knopf ganz im Bild, eigener Hintergrund, liegt über allem", await p.evaluate(() => { const r = document.querySelector(".tresor-befund")?.getBoundingClientRect(), b = document.querySelector("[data-tresor-befund-zu]")?.getBoundingClientRect(); return !!r && !!b && r.left >= 0 && r.right <= innerWidth && b.bottom <= innerHeight && b.height >= 28 && b.height <= 34 && getComputedStyle(document.querySelector(".tresor-befund")).backgroundColor === "rgb(255, 255, 255)" && !!document.elementFromPoint(r.left + 20, r.top + 20)?.closest(".tresor-befund"); }));
  await p.setViewportSize({ width: 1280, height: 800 }); await zu(); await p.waitForTimeout(200);
  const vorher = await p.evaluate(() => window.__rufe.length); await p.waitForTimeout(2500);
  soll("geschlossen; von selbst fragt es den Tresor nie", (await F.count()) === 0 && (await p.evaluate(() => window.__rufe.length)) === vorher && !!t);
  await p.locator('[data-uebergeben-tresor="familienakte"]').click().catch(() => {}); await p.waitForFunction(() => window.__rufe.filter((x) => x === "senden").length >= 2, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(400);
  soll("derselbe Stand in den nächsten Antworten: kein zweites Fenster, für den eigenen keine Zeile", (await F.count()) === 0 && (await Z.count()) === 0 && !!t);

  console.log("Stand einer anderen App, abgelehnte Antwort");
  await p.evaluate((h) => { window.__ablehnen = h; /* der neue Hinweis steht nur in der Ablehnung */ }, hinweis("private-akte", 9, { art: "veraendert" }));
  await p.locator('[data-uebergeben-tresor="familienakte"]').click().catch(() => {});
  soll("ein Hinweis, der nur in einer Ablehnung steht, wird auch gezeigt", await da());
  const u = await F.innerText().catch(() => "");
  soll("andere App: beschädigt, ohne „noch einmal senden“", /geschrieben von Private Akte/.test(u) && /verändert oder ist beschädigt/.test(u) && !/noch einmal senden/.test(u), u.slice(0, 200));
  await zu(); await p.waitForTimeout(300);
  soll("danach eine ruhige Zeile: Private Akte aktualisieren und etwas weitergeben", /Private Akte aktualisieren/.test(await Z.first().innerText().catch(() => "")));
  await p.evaluate(() => { window.__code = "TRESOR_FACH_SCHLUESSEL_FEHLT"; }); await p.locator('[data-uebergeben-tresor="familienakte"]').click().catch(() => {});
  soll("fehlt die Schlüsseldatei eines Fachs, sagt die Meldung, was zu tun ist", await p.getByText(/Es wurde nichts geschrieben.*aus einer Kopie des Tresors zurückholen/).first().waitFor({ timeout: G || OHNE ? 2000 : 8000 }).then(() => true, () => false));
  if (FOTOS) { await Z.first().scrollIntoViewIfNeeded().catch(() => {}); await foto("tresor-zeile"); await p.setViewportSize({ width: 1280, height: 800 }); }

  console.log("Neustart, neuer Stand, erledigt");
  await k.addInitScript((h) => { window.__h = h; window.__status = "offen"; }, [hinweis("datei-organizer", 7, { beiseite: true }), hinweis("private-akte", 9, { art: "veraendert" })]);
  await p.reload(); await p.waitForSelector("[data-tresor-verbindung=offen]").catch(() => {}); await p.waitForTimeout(500);
  soll("nach dem Neustart kein Fenster für Gelesenes, die Zeile steht", (await F.count()) === 0 && (await Z.count()) === 1);
  await p.locator('[data-uebergeben-tresor="familienakte"]').click().catch(() => {}); await p.waitForFunction(() => window.__rufe.filter((x) => x === "senden").length >= 2, null, { timeout: 8000 }).catch(() => {});
  const ids = await p.evaluate(() => JSON.parse(localStorage.getItem("probe-ids") || "[]"));
  soll("noch einmal übergeben, auch nach dem Neustart: dieselbe Kennung, also kein Doppel", ids.length === 4 && new Set(ids).size === 1, ids.join(" "));
  await p.evaluate((h) => { window.__h = [h]; }, hinweis("private-akte", 12));
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(300); await p.evaluate(() => { location.hash = "akte"; });
  soll("ein neuer unlesbarer Stand öffnet es wieder", await da());
  await p.evaluate((h) => { window.__h = [h]; document.querySelector("[data-tresor-befund-zu]")?.click(); document.querySelector('[data-uebergeben-tresor="familienakte"]')?.click(); }, hinweis("private-akte", 13)); // schließen und im selben Augenblick neu melden
  const n13 = await p.locator('[data-tresor-hinweis]').first().waitFor({ timeout: 3000 }).then(() => p.locator('[data-tresor-hinweis]').count(), () => 0);
  soll("schließen und sofort neu melden: der neue Hinweis steht da, der alte nicht mehr", n13 === 1, `${n13}`); await zu(); await p.waitForTimeout(200);
  const gemerkt = await p.evaluate(() => localStorage.getItem("do-tresor-befund-v1") || "");
  soll("beide sind erst nach ihrem Schließen gemerkt", /0012-/.test(gemerkt) && /0013-/.test(gemerkt) && (await F.count()) === 0);
  await p.evaluate(() => { window.__h = []; location.hash = "ordner"; }); await p.waitForTimeout(300); await p.evaluate(() => { location.hash = "akte"; }); await p.waitForTimeout(700);
  soll("hat die andere App neu geschrieben, geht die Zeile weg", (await Z.count()) === 0 && !!u);
  soll("keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 2).join(" | "));
} catch (e) { rot++; console.log(`  ✗ ROT: abgebrochen – ${String(e).slice(0, 300)}`); }
await browser.close(); server.close();
console.log(`\nTresor-Befund: ${gruen} grün, ${rot} ROT`);
process.exit(rot ? 1 : 0);
