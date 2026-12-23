// Oberflächen-Probe: echter Browser gegen die gebaute App (app/) mit dem erfundenen Testordner.
// Aufruf: npm run build && node tests/ui-probe.mjs
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const FASSUNG = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
// Playwright liegt global (Behälter) oder als Entwicklungs-Abhängigkeit (CI).
/* Was der Kern gelernt hat, steht nicht mehr auf der Seite (0.4.17) – die Probe liest es aus dem gemerkten Zustand. */
const regelnText = async (pg) => { await pg.waitForTimeout(700); /* die App speichert 400 ms nach der letzten Änderung (src/app.tsx) – vorher gelesen = alter Stand, Ursache der seltenen roten Probe „aus den geänderten Bereichen ist gelernt“ */ return pg.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok(JSON.stringify((t.result && t.result.regeln) || [])); }; }; r.onerror = () => ok("?"); })); };
const regelnAnzahl = async (pg) => JSON.parse(await regelnText(pg)).length;
const { chromium } = createRequire(import.meta.url)("playwright");
// Lesekern (0.4.39): mit automatischer Seitenaufteilung (PSM 3) schreibt Tesseract seine Schätzung der Auflösung in die Konsole – nur eine
// Auskunft, kein Fehler. Jede andere Meldung zählt weiter.
const TESS_INFO = /^Estimating resolution as \d+$/;
import { indexLesen } from "../lib/index-format.ts";
// Der Arbeitsordner liegt seit 16.11. hinter dem Zahnrad der Ordner-Seite: erst aufklappen, wenn die Karte zu ist.
// Arbeitsordner steht seit 03.12.2026 auf der Seite „Einstellungen“ (Zahnrad oben), nicht mehr hinter dem Zahnrad der Ordner-Seite.
const zahnrad = async (pg) => { if (!(await pg.locator("[data-arbeit-waehlen]").count())) { await pg.locator("[data-einstellungen-knopf]").click(); await pg.waitForSelector("[data-arbeit-waehlen]", { timeout: 5000 }).catch(() => {}); } };
const zumOrdner = async (pg) => { await pg.locator("[data-nav=ordner]").click(); await pg.waitForSelector("[data-nativ-ordner]", { timeout: 5000 }).catch(() => {}); };

const WURZEL = fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".jpg": "image/jpeg", ".webmanifest": "application/manifest+json" };
const server = createServer(async (req, res) => {
  try {
    let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
    if (p.includes("..")) throw new Error("nein");
    let f = join(WURZEL, p);
    if ((await stat(f)).isDirectory()) f = join(f, "index.html");
    res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" });
    res.end(await readFile(f));
  } catch { res.writeHead(404); res.end("fehlt"); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;

let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };

const browser = await chromium.launch();
// 0.4.45 (HS4/Klaus 17.12.): Listen ab Werk zu (8 Zeilen) – diese Probe zählt Zeilen in ganzen Listen, darum in jedem Kontext offen (zu prüft erste-seite-probe)
{ const neu = browser.newContext.bind(browser); browser.newContext = async (...a) => { const c = await neu(...a); await c.addInitScript(() => { try { if (!localStorage.getItem("do-liste-offen-v1")) localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true, doppelt: true, aehnlich: true, finden: true })); } catch { /* */ } }); return c; }; }
try {
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  // 0.4.45 (HS4/Klaus 17.12.): Listen ab Werk zu (8 Zeilen) – diese Probe zählt Zeilen in ganzen Listen, darum hier offen (zu prüft erste-seite-probe)
  await page.addInitScript(() => { try { if (!localStorage.getItem("do-liste-offen-v1")) localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true, doppelt: true, aehnlich: true, finden: true })); } catch { /* */ } });
  await page.addInitScript(() => { addEventListener("DOMContentLoaded", () => new MutationObserver(() => { const e = document.querySelector("[data-ladeanzeige]"); if (e) sessionStorage.setItem("probe-lade", (sessionStorage.getItem("probe-lade") || "") + " " + e.getAttribute("data-ladeanzeige")); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true })); });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !TESS_INFO.test(m.text())) fehler.push(m.text()); });
  page.on("dialog", (d) => d.accept());

  console.log("Start");
  await page.goto(basis);
  soll("Kopf, Navigation und Fuß stehen da", await page.locator(".site-header .main-navigation [data-nav]").count() === 6 && await page.locator(".site-footer").isVisible());
  { const f = page.locator("[data-fuss]"), t = (await f.innerText()).replace(/\s+/g, " ");
    soll("Fuß ist eine schmale Zeile (Klaus 18.11.): Family-Projekt, Name, Fassung, Impressum, Datenschutz, Haftungsausschluss, Lizenz, Hilfe", /Family-Projekt/.test(t) && t.includes(FASSUNG) && ["Impressum", "Datenschutz", "Haftungsausschluss", "Lizenz", "Hilfe"].every((w) => t.includes(w)) && !/Arbeiten|Weitergeben/.test(t), t);
    soll("Fuß ohne dunkelblaue Fläche und flach (höchstens 60 px bei 1280 px Breite)", await f.evaluate((e) => getComputedStyle(e).backgroundColor === "rgba(0, 0, 0, 0)" && e.offsetHeight <= 60)); }
  soll("Ohne Ordner: keine Pille im Kopf, dafür der Drucker-Knopf", await page.locator("[data-ordner-pill]").count() === 0 && await page.locator(".header-actions [data-drucken]").count() === 1);
  { // Ohne offene Datei druckt der Knopf die Seite, wie sie ist (Klaus 17.11.: nicht ausgegraut).
    await page.evaluate(() => { window.__seite = 0; window.print = () => { window.__seite += document.querySelector("#druck-blatt") ? 100 : 1; }; });
    await page.locator(".header-actions [data-drucken]").click();
    soll("Drucker-Knopf druckt ohne offene Datei die Seite", await page.evaluate(() => window.__seite) === 1 && await page.locator(".header-actions [data-drucken]").isEnabled()); }
  soll("Knopf „Aktualisieren“ steht oben im Kopf", await page.locator(".site-header [data-aktualisieren]").isVisible());
  await page.locator(".page-title .info-knopf").click();
  soll("Fragezeichen öffnet den Hinweis mit dem SD-Baum", await page.locator("[data-info-fenster]").isVisible() && (await page.locator("[data-info-fenster]").innerText()).includes("Datei-Organizer"));
  await page.keyboard.press("Escape");
  soll("Esc schließt den Hinweis", await page.locator("[data-info-fenster]").count() === 0);

  console.log("Installierbar (PWA)");
  const man = await (await fetch(basis + "manifest.webmanifest")).json();
  soll("Manifest mit Symbolen 192 und 512", ["192x192", "512x512"].every((g) => man.icons?.some((i) => i.sizes === g && i.type === "image/png")) && man.display === "standalone");
  const sw = await page.evaluate(() => navigator.serviceWorker.ready.then((r) => !!r.active).catch(() => false));
  soll("Offline-Vorrat (Service Worker) aktiv", sw);
  await page.reload(); await page.waitForTimeout(500);
  await ctx.setOffline(true);
  await page.reload();
  soll("Startet ohne Netz", await page.locator(".site-header .main-navigation").isVisible().catch(() => false));
  await ctx.setOffline(false);
  await page.reload();

  console.log("Testordner einlesen");
  await page.locator("[data-testordner]").click();
  await page.waitForFunction(() => /Dateien im Eingang/.test(document.querySelector("[data-meldung]")?.textContent || ""), null, { timeout: 120000 });
  const meldung = await page.locator("[data-meldung]").innerText();
  const imOrdner = Number(meldung.match(/(\d+) Dateien im Eingang/)?.[1]); // Dateien im Ordner; Mail-Anhänge stehen eigens dahinter
  const gesamt = imOrdner + Number(meldung.match(/\(\+(\d+) Anh/)?.[1] || 0);
  soll("Alle Testdateien (mit Mail-Anhängen) im Eingang", gesamt >= 101, meldung);
  soll("Sieb 1 meldet 3 gesperrte und 3 doppelte (eine als Mail-Anhang)", /3 auffällig, 3 doppelt/.test(meldung), meldung);
  soll("Kopf nennt den Ordner", (await page.locator("[data-ordner-pill]").innerText()).includes("Testordner"));
  // Android liest am Feld nur die Beschriftung (sonst den Tooltip ohne Anzahl) – die Emulator-Probe der APK sucht „Testordner (erfunden) · N“.
  soll("Kopf: Beschriftung = sichtbarer Text mit Anzahl (für Vorleser und die APK-Probe)", await page.locator("[data-ordner-pill]").evaluate((e) => e.getAttribute("aria-label") === e.textContent && /Testordner \(erfunden\) · \d+/.test(e.getAttribute("aria-label") || "")));

  console.log("Sortieren");
  await page.locator("[data-nav=sortieren]").click();
  await page.locator("[data-naechstes]").click();
  // 2.28.124 (Knopf antwortet sofort): erst die Punkte am Knopf, dann wird gesiebt – auf den Schritt warten
  await page.waitForFunction(() => /Kopf/.test(document.querySelector("[data-siebe] [aria-current=step]")?.textContent || ""), null, { timeout: 5000 }).catch(() => {});
  soll("„Nächstes Sieb“ geht einen Schritt", (await page.locator("[data-siebe] [aria-current=step]").innerText()).includes("Kopf"));
  await page.locator("[data-zurueck]").click();
  soll("„Sieb zurück“ geht zurück", (await page.locator("[data-siebe] [aria-current=step]").innerText()).includes("Art"));
  let runden = 0, bestaetigt = 0, geaendert = 0;
  while (runden++ < 200) {
    if (await page.locator("[data-durchsieben]").isEnabled()) {
      await page.locator("[data-durchsieben]").click();
      // 2.28.124 (Knopf antwortet sofort): gesiebt wird erst nach den Punkten am Knopf – warten, bis er fertig ist
      await page.waitForFunction(() => !document.querySelector("[data-durchsieben][aria-busy], [data-naechstes][aria-busy]"), null, { timeout: 10000 }).catch(() => {});
    }
    const zeilen = page.locator("[data-pruef]");
    if (await zeilen.count() === 0) { if (!(await page.locator("[data-durchsieben]").isEnabled())) break; continue; }
    const z = zeilen.first();
    if (geaendert < 2) {
      await z.locator("[data-korrigieren]").click();
      const w = z.locator("[data-wert]");
      if (await w.evaluate((e) => e.tagName) === "SELECT") await w.selectOption({ index: 2 }); else await w.fill("Test-Wert");
      await z.locator("[data-uebernehmen]").click(); geaendert++;
    } else if (await z.locator("[data-stimmt]").count()) { await z.locator("[data-stimmt]").click(); bestaetigt++; }
    else { await z.locator("[data-korrigieren]").click(); const w = z.locator("[data-wert]"); if (await w.evaluate((e) => e.tagName) === "SELECT") await w.selectOption({ index: 1 }); else await w.fill("2026-11-01"); await z.locator("[data-uebernehmen]").click(); geaendert++; }
  }
  soll("Ganz durchgesiebt, nichts mehr zu prüfen", await page.locator("[data-nichts-offen]").count() === 1 && !(await page.locator("[data-durchsieben]").isEnabled()), `Runden ${runden}`);

  // Doppelte (Klaus 15.11.2026): je Paar Haken = behalten, Papierkorb-Menü „Alle: ältere/jüngere behalten“, Kopien herausnehmen
  { const karte = page.locator("[data-doppelte]");
    soll("Doppelte: Karte „welche behalten?“ mit Paaren", await karte.isVisible() && await page.locator("[data-doppelt-paar]").count() >= 2);
    const paar = page.locator("[data-doppelt-paar]").first(), sha = await paar.getAttribute("data-doppelt-paar");
    const kopie = paar.locator("input[type=radio]:not(:checked)").first(), kopiePfad = await kopie.getAttribute("data-doppelt-behalten");
    await kopie.check(); await page.waitForTimeout(150);
    soll("Doppelte: Haken bei der anderen Datei macht sie zur behaltenen", await page.locator(`[data-doppelt-paar="${sha}"] input[data-doppelt-behalten="${kopiePfad}"]`).isChecked());
    soll("Doppelte: Wahl wird gemerkt", await page.evaluate(([s, p]) => JSON.parse(localStorage.getItem("datei-organizer-doppelt-wahl") || "{}")[s] === p, [sha, kopiePfad]));
    await page.locator(`[data-doppelt-paar="${sha}"] [data-doppelt-auge]`).first().click(); await page.waitForTimeout(150);
    soll("Doppelte: Auge zeigt die Datei zum Vergleichen, Wahl bleibt", /Liegt in/.test(await page.locator(`[data-doppelt-paar="${sha}"] [data-doppelt-ansicht]`).innerText().catch(() => "")) && await page.locator(`[data-doppelt-paar="${sha}"] input[data-doppelt-behalten="${kopiePfad}"]`).isChecked());
    const paare0 = await page.locator("[data-doppelt-paar]").count();
    await page.locator(`[data-doppelt-paar="${sha}"] [data-doppelt-beide]`).click(); await page.waitForTimeout(200);
    soll("Doppelte: „Beide behalten“ nimmt das Paar aus der Karte, keine gilt als Kopie", await page.locator(`[data-doppelt-paar="${sha}"]`).count() === 0 && await page.locator("[data-doppelt-paar]").count() === paare0 - 1);
    await page.locator("[data-zurueck]").click(); await page.waitForTimeout(200);
    soll("Doppelte: „Zurück“ holt das Paar wieder", await page.locator(`[data-doppelt-paar="${sha}"]`).count() === 1);
    await page.locator("[data-doppelt-menue]").click();
    soll("Doppelte: Papierkorb öffnet das Menü mit drei Wegen", await page.locator("[data-doppelt-alle-aelter], [data-doppelt-alle-juenger], [data-doppelt-alle-raus]").count() === 3);
    await page.locator("[data-doppelt-alle-aelter]").click(); await page.waitForTimeout(150);
    soll("Doppelte: „Alle: ältere behalten“ setzt die Haken", (await page.locator("[data-meldung]").innerText().catch(() => "")).includes("ältere") || await page.locator("[data-doppelte]").isVisible());
    const vorher = await page.locator("[data-doppelt-paar]").count();
    await page.locator("[data-doppelt-menue]").click(); await page.locator("[data-doppelt-alle-raus]").click(); await page.waitForTimeout(200);
    soll("Doppelte: „Alle Kopien herausnehmen“ leert die Karte", vorher > 0 && await page.locator("[data-doppelte]").count() === 0);
    await page.locator("[data-zurueck]").click(); await page.waitForTimeout(200);
    soll("Doppelte: „Sieb zurück“ holt die Kopien wieder", await page.locator("[data-doppelt-paar]").count() === vorher);
  }  console.log(`    (${bestaetigt} bestätigt, ${geaendert} geändert)`);
  soll("Zähler in der Navigation ist weg", await page.locator("[data-nav=sortieren] .zahl").count() === 0);

  console.log("Verlauf");
  await page.locator("[data-nav=verlauf]").click();
  const korr = await page.locator("[data-verlauf] li").count();
  soll("Verlauf zeigt alle Korrekturen", korr === bestaetigt + geaendert, `${korr} statt ${bestaetigt + geaendert}`);
  { // 0.4.15 (Klaus 18.11.): sortieren, auswählen, aus dem Verlauf löschen – getrennt von „Rückgängig“.
    const erster = () => page.locator("[data-verlauf-eintrag]").first().getAttribute("data-verlauf-eintrag");
    const neuZuerst = await erster();
    await page.locator("[data-verlauf-sortieren]").selectOption("alt"); const altZuerst = await erster();
    soll("Verlauf: Sortierung neueste zuerst / älteste zuerst", neuZuerst === String(korr - 1) && altZuerst === "0", `${neuZuerst} / ${altZuerst}`);
    await page.locator("[data-verlauf-sortieren]").selectOption("art");
    const texte = await page.locator("[data-verlauf-eintrag]").allInnerTexts(), ersteBest = texte.findIndex((t) => t.includes("bestätigt:"));
    soll("Verlauf: Sortierung nach Art – Geändertes vor Bestätigtem", ersteBest >= geaendert - 0 && texte.slice(0, ersteBest).every((t) => t.includes("→")) && texte.slice(ersteBest).every((t) => t.includes("bestätigt:")), `erste Bestätigung an Stelle ${ersteBest}`);
    await page.locator("[data-verlauf-sortieren]").selectOption("neu");
    { const zl = await page.locator("[data-verlauf-leiste]").evaluate((e) => { const k = e.getBoundingClientRect(); return { hoch: k.height, text: e.innerText.replace(/\s+/g, " ") }; });
      soll("Verlauf: Haken „Alle“, Sortieren, Papierkorb und Rückgängig in einer Zeile, Knöpfe nur als Symbol", zl.hoch <= 48 && /^Alle Sortieren/.test(zl.text.trim()) && !/löschen|Rückgängig|gewählt|Erst Haken/.test(zl.text) && await page.locator("[data-verlauf-loeschen] svg").count() === 1 && await page.locator("[data-rueckgaengig] svg").count() === 1, JSON.stringify(zl));
      soll("Verlauf: „Korrekturen“ ist einklappbar (ab Werk offen), die Liste rollt innen mit fester Höhe", await page.locator("[data-verlauf]").evaluate((e) => e.tagName === "DETAILS" && e.open) && ["auto", "scroll"].includes(await page.locator("[data-verlauf-liste]").evaluate((e) => getComputedStyle(e).overflowY)) && (await page.locator("[data-verlauf-liste]").evaluate((e) => parseFloat(getComputedStyle(e).maxHeight))) <= 520);
      soll("Verlauf: keine Liste „Gelernt“ mehr, die Stichprobe ist eingeklappt", await page.locator("[data-regeln]").count() === 0 && !(await page.locator("[data-stichprobe]").evaluate((e) => e.open)) && await page.locator("[data-stichprobe] summary").isVisible()); }
    soll("Verlauf: an der Zeile steht kein Knopf, die Knöpfe oben sind ohne Haken aus", await page.locator("[data-verlauf] li button").count() === 0 && await page.locator("[data-verlauf-loeschen]").isDisabled() && await page.locator("[data-rueckgaengig]").isDisabled());
    await page.locator("[data-verlauf-eintrag]").nth(1).locator("span").first().click();
    soll("Verlauf: ein Tipp auf den Eintrag setzt nur den Haken – nichts wird zurücksortiert", await page.locator("[data-verlauf-eintrag]").nth(1).locator("[data-verlauf-wahl]").isChecked() && await page.locator("[data-verlauf] li").count() === korr);
    await page.locator("[data-verlauf-alle]").check();
    soll("Verlauf: „Alle auswählen“ setzt alle Haken", await page.locator("[data-verlauf-wahl]:checked").count() === korr);
    await page.locator("[data-verlauf-alle]").uncheck();
    soll("… und nimmt sie wieder weg", await page.locator("[data-verlauf-wahl]:checked").count() === 0);
    // Zwei Einträge löschen: die Liste wird kürzer, das Gelernte bleibt, nichts steht wieder bei „bitte prüfen“.
    const regelnVorher = await regelnText(page);
    await page.locator("[data-verlauf-eintrag]").nth(2).locator("[data-verlauf-wahl]").check(); await page.locator("[data-verlauf-eintrag]").nth(3).locator("[data-verlauf-wahl]").check();
    await page.locator("[data-verlauf-loeschen]").click(); await page.waitForTimeout(150);
    soll("Verlauf: „Aus Verlauf löschen“ nimmt nur die Einträge weg, das Gelernte bleibt", await page.locator("[data-verlauf] li").count() === korr - 2 && await regelnText(page) === regelnVorher && regelnVorher.length > 2);
    await page.locator("[data-nav=sortieren]").click();
    soll("… und keine Datei ist zurücksortiert (nichts zu prüfen)", await page.locator("[data-nichts-offen]").count() === 1 && await page.locator("[data-pruef]").count() === 0);
    await page.locator("[data-nav=verlauf]").click();
  }
  await page.locator("[data-verlauf-eintrag]").first().locator("[data-verlauf-wahl]").check();
  await page.locator("[data-rueckgaengig]").click();
  soll("Rückgängig (Haken, dann der beschriftete Knopf) nimmt eine zurück", await page.locator("[data-verlauf] li").count() === korr - 3);
  await page.locator("[data-nav=sortieren]").click();
  soll("… und die Datei ist wieder zu prüfen", await page.locator("[data-pruef]").count() >= 1);
  { // Klaus 16.11.: in der Prüfliste lässt sich jedes Feld wählen, auch der Bereich mit „Neue Kategorie“ – nicht nur das offene.
    const z0 = page.locator("[data-pruef]").first(); await z0.locator("[data-korrigieren]").click();
    const fw = z0.locator("[data-feld-wahl]");
    soll("Prüfliste: beim Ändern ist jedes Feld wählbar – sieben sichtbare Chips (mit Betrag, 0.4.44)", await fw.locator("[data-feld-chip]").count() === 7);
    await fw.locator('[data-feld-chip="kategorie"]').click();
    soll("… beim Bereich mit dem Knopf „Neue Kategorie“", await z0.locator("[data-neue-kategorie-knopf]").isVisible());
    await z0.getByText("Abbrechen").click();
  }
  while (await page.locator("[data-pruef]").count()) {
    const z = page.locator("[data-pruef]").first();
    if (await z.locator("[data-stimmt]").count()) await z.locator("[data-stimmt]").click();
    else { await z.locator("[data-korrigieren]").click(); const w = z.locator("[data-wert]"); if (await w.evaluate((e) => e.tagName) === "SELECT") await w.selectOption({ index: 1 }); else await w.fill("Test"); await z.locator("[data-uebernehmen]").click(); }
  }

  console.log("Finden");
  await page.locator("[data-nav=finden]").click();
  const sichten = await page.locator("[data-sicht] option").count();
  soll("Alle Sichten wählbar (nach Sieb 5)", sichten === 9, `${sichten}`);
  soll("Baum zeigt die Wurzel („Alle Kategorien“ usw.) mit der Zahl der Ordner (0.4.21)", (await page.locator("[data-ordnerbaum] [data-wurzel] .zahl").innerText()) === String(await page.locator("[data-ordnerbaum] > li > ul > li").count()) && (await page.locator("[data-ordnerbaum] [data-wurzel] .name").innerText()) !== "Alle Dateien");
  { const m = await page.evaluate(() => ({ h: document.querySelector("[data-liste]").getBoundingClientRect().height, fenster: innerHeight, rollt: (() => { const u = document.querySelector("[data-liste-rollen]"); return u.scrollHeight > u.clientHeight; })() }));
    soll("Liste rechts höchstens fensterhoch, rollt innen", m.h <= m.fenster && m.rollt, JSON.stringify(m)); }
  await page.locator("[data-liste-klapp]").click();
  { const n0 = await page.locator("[data-liste] [data-datei]").count(); // 0.4.45: zu = höchstens 8 Zeilen, nie leer
    soll(`Liste rechts lässt sich einklappen – auf höchstens 8 Zeilen, nie leer (${n0})`, n0 >= 1 && n0 <= 8); }
  await page.locator("[data-liste-klapp]").click();
  soll("Gesperrte stehen oben im Baum", (await page.locator("[data-ordnerbaum] > li > ul > li").first().innerText()).includes("Auffällig"));
  await page.locator("[data-sicht]").selectOption("absender");
  await page.locator("[data-ordnerbaum] > li > ul > li > .ast").nth(1).click();
  const n = await page.locator("[data-liste] [data-datei]").count();
  soll("Klick auf einen Ordner zeigt seine Dateien", n >= 1);
  await page.locator("[data-liste] [data-datei]").first().click();
  soll("Steckbrief öffnet sich", await page.locator("[data-steckbrief]").isVisible());
  soll("Steckbrief steht direkt unter seiner Zeile", await page.locator("[data-liste] li.datei-eintrag").first().locator("[data-steckbrief]").count() === 1);
  await page.locator("[data-liste] [data-datei]").first().click();
  soll("Zweiter Tipp schließt den Steckbrief", await page.locator("[data-steckbrief]").count() === 0);
  await page.locator("[data-liste] [data-datei]").first().click();
  await page.locator("[data-suche]").fill("BSP-FA 12");
  await page.waitForTimeout(100);
  soll("Suche findet das Kennzeichen", await page.locator("[data-liste] [data-datei]").count() >= 1);
  await page.locator("[data-suche]").fill("");
  // Reihenfolge nach Datum (0.4.18): der Pfeil neben „Sortieren“ dreht Jahre, Monate und die Liste um, die Unterordner bleiben
  { await page.locator("[data-sicht]").selectOption("datum");
    // erst wenn nach dem Leeren der Suche wieder die ganze Liste dasteht (in der CI langsamer als hier – dort las die Probe noch die Treffer)
    await page.waitForFunction(() => !document.querySelector("[data-suche]").value && document.querySelectorAll("[data-liste] [data-datei]").length > 20);
    const jahre = async () => (await page.locator("[data-ordnerbaum] > li > ul > li > .ast").allInnerTexts()).map((t) => t.split("\n")[0].trim()).filter((t) => /^\d{4}$/.test(t));
    const tage = async () => (await page.locator("[data-liste] [data-datei] small").allInnerTexts()).map((t) => (t.match(/(\d\d)\.(\d\d)\.(\d{4})/) || []).slice(1).reverse().join("-")).filter(Boolean);
    const vorher = await jahre(), tv = await tage(), richtung0 = await page.locator("[data-sicht-richtung]").getAttribute("data-sicht-richtung");
    await page.locator("[data-sicht-richtung]").click(); await page.waitForTimeout(100);
    const nachher = await jahre(), tn = await tage();
    soll("Pfeil dreht die Jahre um", vorher.length >= 2 && JSON.stringify([...vorher].reverse()) === JSON.stringify(nachher), `${vorher} → ${nachher}`);
    soll("Pfeil dreht die Liste nach Datum um", tv.length >= 2 && tv[0] <= tv[tv.length - 1] && tn[0] >= tn[tn.length - 1], `${tv[0]}…${tv[tv.length - 1]} → ${tn[0]}…${tn[tn.length - 1]}`);
    soll("Richtung wird gemerkt", richtung0 === "alt" && (await page.evaluate(() => localStorage.getItem("do-finden-neu"))) === "1");
    await page.locator("[data-ordnerbaum] > li > ul > li > .ast").filter({ hasText: nachher[0] }).first().click();
    const monate = (await page.locator("[data-ordnerbaum] [aria-expanded=true] + ul > li > .ast, [data-ordnerbaum] li li li > .ast").allInnerTexts()).map((t) => t.split("\n")[0].trim());
    const M = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"], idx = monate.map((m) => M.indexOf(m)).filter((i) => i >= 0);
    soll("Monate stehen nach dem Kalender (neueste zuerst)", idx.every((x, i) => !i || idx[i - 1] >= x), `${monate}`);
    await page.locator("[data-sicht-richtung]").click(); }
  await page.locator("[data-sicht]").selectOption("art");
  await page.locator("[data-ordnerbaum] [data-ast='Bild']").first().click();
  await page.locator("[data-liste] [data-datei]").first().click();
  // 0.4.45: das Auge zeigt das Foto gleich (kein zweiter Tipp); „Ansehen“ blendet es aus und wieder ein
  soll("Original eines Fotos wird angezeigt (gleich beim Öffnen)", await page.locator(".vorschau-bild").waitFor({ timeout: 5000 }).then(() => true, () => false));
  await page.locator("[data-original]").click(); await page.waitForTimeout(150);
  await page.locator("[data-original]").click();
  soll("„Ansehen“ blendet das Foto aus und wieder ein", await page.locator(".vorschau-bild").waitFor({ timeout: 5000 }).then(() => true, () => false));
  // Drucken, was gerade offen ist (Klaus 17.11.): der Drucker-Knopf im Kopf druckt die Datei des offenen Steckbriefs.
  const druckProbe = async () => {
    await page.evaluate(() => { window.__druck = null; window.print = () => { const b = document.querySelector("#druck-blatt"); window.__druck = { art: b?.getAttribute("data-druck-blatt"), bilder: [...(b?.querySelectorAll("img") || [])].filter((i) => i.naturalWidth > 50).length, klasse: document.body.classList.contains("druckt"), titel: document.title }; window.dispatchEvent(new Event("afterprint")); }; });
    await page.locator("[data-drucken]").click();
    await page.waitForFunction(() => window.__druck, null, { timeout: 30000 }).catch(() => {});
    return { ...(await page.evaluate(() => window.__druck) || {}), rest: await page.locator("#druck-blatt").count(), name: await page.locator("[data-steckbrief] h2").first().innerText() };
  };
  { const k = page.locator("[data-drucken]");
    soll("Drucken: mit offenem Foto ist der Knopf aktiv und nennt die Datei", await k.isEnabled() && (await k.getAttribute("title") || "").startsWith("Drucken: "), await k.getAttribute("title"));
    const d = await druckProbe();
    soll("Drucken: das offene Foto geht als ein Bild ins Druckfenster, danach ist aufgeräumt", d.art === "bild" && d.bilder === 1 && d.klasse && d.titel === d.name && d.rest === 0, JSON.stringify(d));
  }
  // Baum dicht (Klaus 21.11.: „der Leerraum zwischen den Ästen ist viel zu groß“): jede Zeile höchstens 36 px, höchstens 4 px dazwischen.
  { const m = await page.evaluate(() => { const r = [...document.querySelectorAll("[data-ordnerbaum] .ast")].map((x) => x.getBoundingClientRect()); return { hoch: Math.max(...r.map((x) => x.height)), luecke: Math.max(0, ...r.slice(1).map((x, i) => x.top - r[i].bottom)), n: r.length }; });
    soll("Baum dicht: Zeilen höchstens 36 px, Lücke höchstens 4 px", m.n > 2 && m.hoch <= 36 && m.luecke <= 4, JSON.stringify(m)); }
  // Vorschau der Original-PDF im Steckbrief (Klaus 16.11.): Seiten als Bild in der App, kein neues Fenster.
  { const ast = page.locator("[data-ordnerbaum] [data-ast='PDF']").first();
    if (await ast.count()) {
      await ast.click(); await page.locator("[data-liste] [data-datei]").first().click();
      await page.locator("[data-steckbrief] [data-original]").click();
      soll("Original einer PDF: Seite als Bild im Steckbrief", await page.locator("[data-pdf-vorschau] img").first().waitFor({ timeout: 15000 }).then(() => true, () => false));
      soll("… mit „Ganze PDF öffnen“", await page.locator("[data-pdf-ganz]").count() === 1);
      const d = await druckProbe();
      soll("Drucken: die offene PDF geht als gezeichnete Seiten ins Druckfenster", d.art === "pdf" && d.bilder >= 1 && d.rest === 0, JSON.stringify(d));
    } else soll("Testordner hat einen Ast „PDF“", false);
  }
  { // Nach dem Neuladen (Originale nicht mehr im Speicher): der gemerkte Ordner wird still wieder geöffnet.
    await page.reload(); await page.waitForTimeout(600);
    await page.locator("[data-nav=finden]").click(); await page.waitForTimeout(300);
    await page.locator("[data-sicht]").selectOption("art");
    await page.locator("[data-ordnerbaum] [data-ast='PDF']").first().click();
    await page.locator("[data-liste] [data-datei]").first().click();
    await page.locator("[data-steckbrief] [data-original]").click();
    soll("Nach dem Neuladen zeigt das Auge die Original-PDF wieder", await page.locator("[data-pdf-vorschau] img").first().waitFor({ timeout: 15000 }).then(() => true, () => false));
  }

  console.log("Familienakte");
  await page.locator("[data-nav=akte]").click();
  const bereit = Number((await page.locator("[data-bereit]").innerText()).match(/\d+/)[0]);
  soll("Dateien sind bereit für Archivnummern", bereit > 50, `${bereit}`);
  await page.locator("[data-nummern-vergeben]").click();
  soll("Nummern vergeben", (await page.locator("[data-meldung]").first().innerText()).includes(`${bereit} Archivnummern`));
  soll("Danach keine mehr bereit", await page.locator("[data-nummern-vergeben]").isDisabled());
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator("[data-index-sichern]").click()]);
  const text = await (await import("node:fs/promises")).readFile(await dl.path(), "utf8");
  const r = indexLesen(text);
  soll("organizer-index.json ist gültig", r.ok, r.ok ? "" : r.grund);
  if (r.ok) {
    soll("Index enthält alle Dateien", r.index.dateien.length === gesamt, `${r.index.dateien.length}`);
    const nr = r.index.dateien.filter((d) => d.archivnummer).map((d) => d.archivnummer).sort();
    soll("Archivnummern lückenlos ab 0001", nr.length === bereit && nr[0].endsWith("-0001") && nr.at(-1).endsWith(`-${String(bereit).padStart(4, "0")}`));
    soll("Gesperrte haben keine Nummer", r.index.dateien.filter((d) => /Gesperrt|Doppelt/.test(d.kurzfassung)).every((d) => !d.archivnummer));
    soll("Steckbriefe tragen Text und Abschnitte", r.index.dateien.some((d) => d.text && d.abschnitte?.length));
    soll("Index trägt Verlauf und Regeln", Array.isArray(r.index.verlauf) && r.index.verlauf.length > 0 && Array.isArray(r.index.lernregeln));
  }

  console.log("Gemerkt nach Neuladen");
  await page.waitForTimeout(800);
  await page.reload();
  // Der Bestand kommt nach dem Neuladen erst aus dem Gerätespeicher: auf die Anzeige warten (Bedingung, keine feste Zeit),
  // dann prüfen. Vorher las die Probe sofort und war in der CI rot, sobald das Laden etwas länger brauchte.
  await page.waitForFunction((n) => (document.querySelector("[data-ordner-pill]")?.textContent || "").includes(String(n)), gesamt, { timeout: 15000 }).catch(() => {});
  soll("Ordner und Dateien bleiben nach Neuladen", (await page.locator("[data-ordner-pill]").innerText()).includes(String(gesamt)));
  await page.goto(basis + "#akte");
  soll("Archivnummern bleiben", (await page.locator("[data-archivnummern] .chip").first().innerText()).startsWith(String(bereit)));

  console.log("Handy (360 px)");
  for (const s of ["ordner", "sortieren", "finden", "verlauf", "akte", "hilfe"]) {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(basis + "#" + s);
    await page.waitForTimeout(150);
    const breit = await page.evaluate(() => document.documentElement.scrollWidth);
    const zuBreit = breit > 361 ? await page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > 362).slice(-3).map((e) => `${e.tagName}.${e.className}`).join(", ")) : "";
    soll(`${s}: kein seitliches Scrollen`, breit <= 361, `${breit}px ${zuBreit}`);
    if (s === "ordner") {
      // Handy (Klaus 17.11.): Kopf höchstens zwei Zeilen – die runden Knöpfe stecken hinter dem Pfeil und klappen auf Tipp auf.
      const hoch = await page.evaluate(() => document.querySelector(".site-header").getBoundingClientRect().height);
      const zu = !(await page.locator("[data-kopf-knoepfe]").isVisible());
      await page.locator("[data-mehr-knopf]").click();
      const auf = await page.locator("[data-kopf-knoepfe] [data-drucken]").isVisible() && await page.locator("[data-kopf-knoepfe] [data-aktualisieren]").isVisible();
      await page.locator("[data-mehr-knopf]").click();
      soll("Handy: Kopf zwei Zeilen hoch, Knöpfe hinter dem Pfeil", hoch <= 125 && zu && auf && !(await page.locator("[data-kopf-knoepfe]").isVisible()), `${hoch}px zu=${zu} auf=${auf}`);
    }
  }
  await page.goto(basis + "datenschutz.html");
  soll("Impressum & Datenschutz erreichbar", (await page.locator("h1").innerText()).includes("Impressum"));
  for (const anker of ["impressum", "datenschutz", "haftung", "lizenz"]) soll(`Rechtsseite: Abschnitt #${anker} da`, await page.locator(`#${anker}`).count() === 1);

  await page.setViewportSize({ width: 1280, height: 900 }); await page.goto(basis + "#sortieren"); await page.waitForTimeout(400);
  soll("Sortieren: Liste der sicheren Dateien, die Zahl am Haken „Bestätigen (n)“", await page.locator("[data-sicherliste] [data-sicher]").count() > 0 && /Bestätigen \(\d+\)/.test(await page.locator("[data-sicherliste] [data-bestaetigen-leiste]").innerText()));
  { const o = await page.locator("[data-pruefliste] [data-pruef]").count(), n = await page.locator("[data-pruefliste] [data-neu-marke]").count(); soll("Prüfliste: neu hängen Gebliebenes steht markiert zuerst (oder es gibt nichts Älteres)", o === 0 || n === 0 || await page.locator("[data-pruefliste] [data-pruef]").first().locator("[data-neu-marke]").count() === 1, `${o} offen, ${n} neu`); }
  await page.setViewportSize({ width: 1280, height: 900 }); await page.goto(basis + "#ordner"); await page.waitForTimeout(400);
  { const zahl = async () => Number(((await page.locator("[data-ordner-pill]").innerText()).match(/· (\d+)/) || [])[1] || 0);
    const vorher = await zahl();
    await page.evaluate(() => { const dt = new DataTransfer(); dt.items.add(new File(["Stadtwerke Muster GmbH\nRechnung Nr. 77\nBetrag 50,00 EUR"], "hineingezogen-rechnung.txt", { type: "text/plain" })); dt.items.add(new File(["Notiz eins"], "hineingezogen-notiz.txt", { type: "text/plain" })); document.querySelector("[data-ablage]").dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true })); });
    await page.waitForFunction((v) => Number(((document.querySelector("[data-ordner-pill]")?.textContent || "").match(/· (\d+)/) || [])[1] || 0) === v + 2, vorher, { timeout: 15000 }).catch(() => {});
    soll("Drag and Drop fügt hinzu, der Bestand bleibt", vorher > 0 && await zahl() === vorher + 2, `${vorher} → ${await zahl()}`);
    // Texterkennung in der App (Klaus 13.11.): ein Foto mit Text wird gelesen – mit den gepinnten Sprachdaten aus src/public/vendor/.
    // Dazu „ältere Fassung“: dieselbe Notiz als „(2)“ mit anderem Inhalt wird markiert, nicht entfernt.
    const davor = await zahl();
    await page.evaluate(async () => {
      const c = document.createElement("canvas"); c.width = 1400; c.height = 600; const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000"; g.font = "bold 54px Arial";
      ["Stadtwerke Musterstadt GmbH", "Rechnung Nummer 4711", "Betrag zahlbar bis 15.12.2026"].forEach((z, i) => g.fillText(z, 60, 140 + i * 130));
      const png = await new Promise((ok) => c.toBlob(ok, "image/png"));
      const dt = new DataTransfer(); dt.items.add(new File([png], "hineingezogen-foto-rechnung.png", { type: "image/png" }));
      dt.items.add(new File(["Notiz eins, jetzt mit Nachtrag"], "hineingezogen-notiz (2).txt", { type: "text/plain" }));
      document.querySelector("[data-ablage]").dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
    });
    await page.waitForFunction((v) => Number(((document.querySelector("[data-ordner-pill]")?.textContent || "").match(/· (\d+)/) || [])[1] || 0) === v + 2, davor, { timeout: 120000 }).catch(() => {});
    await page.waitForTimeout(900);
    const gespeichert = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("zustand"); q.onsuccess = () => ok(q.result); }; r.onerror = () => ok(null); }));
    const foto = gespeichert?.dateien?.find((d) => d.name === "hineingezogen-foto-rechnung.png"), notiz = gespeichert?.dateien?.find((d) => /^hineingezogen-notiz( \(2\))?\.txt$/.test(d.name) && d.aehnlich);
    soll("Texterkennung in der App liest ein Foto mit Text", foto?.textQuelle === "ocr" && /Rechnung/i.test(foto?.volltext || ""), `${foto?.textQuelle} ${JSON.stringify((foto?.volltext || "").slice(0, 80))}`);
    soll("Ältere Fassung wird als „ähnlich“ markiert, nicht entfernt", !!notiz?.aehnlich && notiz.aehnlich.art === "fassung" && /hineingezogen-notiz/.test(notiz.aehnlich.zu) && await page.locator("[data-zahl=aehnlich]").count() === 1, JSON.stringify(notiz?.aehnlich));
    await page.goto(basis + "#finden"); await page.locator("[data-suche]").fill("hineingezogen-notiz"); await page.waitForTimeout(300);
    await page.locator("[data-datei]").first().click();
    soll("Steckbrief hat Ansehen, Teilen und Entfernen", await page.locator("[data-steckbrief] [data-original]").count() === 1 && await page.locator("[data-steckbrief] [data-teilen]").count() === 1 && await page.locator("[data-steckbrief] [data-entfernen]").count() === 1);
    await page.locator("[data-steckbrief] [data-entfernen]").click(); await page.waitForTimeout(300);
    soll("Entfernen nimmt genau diese eine Datei aus der Liste", await zahl() === vorher + 3, `${await zahl()}`);
    await page.locator("[data-suche]").fill("hineingezogen"); await page.waitForTimeout(300);
    await page.locator("[data-entfernen-liste]").click(); await page.waitForTimeout(300);
    soll("„Entfernen“ über der Liste nimmt alle Treffer heraus", await zahl() === vorher, `${await zahl()}`);
  }
  // ---------- Discovery (Klaus 15.11.): Knopf im Kopf öffnet die Seite „so wurde der Kern trainiert“, mit Rückweg ----------
  {
    await page.setViewportSize({ width: 1280, height: 900 }); await page.goto(basis + "#ordner"); await page.waitForTimeout(300);
    const knopf = page.locator("[data-discovery-knopf]");
    soll("Discovery-Knopf steht im Kopf", await knopf.count() === 1 && (await knopf.getAttribute("aria-label")) === "Discovery");
    await knopf.click(); await page.waitForLoadState("domcontentloaded"); await page.waitForTimeout(600);
    soll("Discovery-Seite öffnet sich mit Kreislauf und Sprechtexten", /discovery\.html$/.test(page.url()) && await page.locator("#schleifeBild").count() === 1 && await page.evaluate(() => Object.keys(SPRECHTEXTE).length) === 15, page.url());
    const ton = await page.evaluate(async () => (await fetch("discovery-ton/kreis_raten.mp3")).ok);
    soll("Discovery: Tonspur liegt neben der Seite", ton === true);
    await page.locator("[data-zurueck]").click(); await page.waitForLoadState("domcontentloaded"); await page.waitForTimeout(400);
    soll("Discovery: Rückweg führt in den Datei-Organizer", await page.locator("[data-discovery-knopf]").count() === 1, page.url());
  }
  // ---------- Landkarte und Dashboard (Klaus 13.11.): Kästen sind Links, an jeder Datei Auge, Stift, Papierkorb ----------
  {
    await page.setViewportSize({ width: 1280, height: 900 }); await page.goto(basis + "#ordner"); await page.waitForTimeout(300);
    await page.locator("[data-landkarte-knopf]").click(); await page.waitForTimeout(300);
    const gesamt = Number(await page.locator("[data-kachel=gesamt] b").innerText());
    soll("Landkarten-Knopf im Kopf öffnet das Dashboard mit allen Dateien", gesamt > 0 && await page.locator("[data-kachel]").count() === 6, String(gesamt));
    await page.locator("[data-kachel=offen]").click(); await page.waitForTimeout(200);
    soll("Kasten „von dir zu entscheiden“ führt zum Prüfen", (await page.evaluate(() => location.hash)) === "#sortieren");
    await page.goto(basis + "#landkarte"); await page.waitForTimeout(300);
    const bereich = page.locator("[data-bereich]").first(), name = await bereich.getAttribute("data-bereich"), n = Number(await bereich.locator(".n").innerText());
    await bereich.click(); await page.waitForTimeout(400);
    const titel = await page.locator("[data-liste] .card-heading h2").innerText(), inListe = Number(await page.locator("[data-liste] .card-heading .badge").innerText());
    soll("Bereich im Dashboard führt in genau diesen Ordner im Baum", (await page.evaluate(() => location.hash)) === "#finden" && titel === name && inListe === n, `${name} ${n} / ${titel} ${inListe}`);
    const eintrag = page.locator("[data-liste] .datei-eintrag").first();
    soll("Jede Datei in der Liste hat Auge, Stift und Papierkorb", await eintrag.locator("[data-auge]").count() === 1 && await eintrag.locator("[data-stift]").count() === 1 && await eintrag.locator("[data-papierkorb]").count() === 1);
    await eintrag.locator("[data-stift]").click();
    const wahl = eintrag.locator("[data-feld-aendern] [data-wert]");
    const neu = await wahl.evaluate((e, alt) => [...e.options].map((o) => o.value).find((v) => v && v !== alt), name);
    await wahl.selectOption(neu); await eintrag.locator("[data-feld-aendern] [data-uebernehmen]").click(); await page.waitForTimeout(400);
    soll("Stift: Bereich einer schon eingeordneten Datei von Hand ändern – sie verlässt diesen Ordner", Number(await page.locator("[data-liste] .card-heading .badge").innerText()) === n - 1, `${neu}`);
    await page.locator("[data-nav=verlauf]").click(); await page.waitForTimeout(200);
    soll("… und die Änderung steht im Verlauf", (await page.locator("main").innerText()).includes(neu));
    // Neue Kategorie erstellen (Klaus 16.11.): letzter Eintrag jeder Bereichs-Liste; der Name ist danach ein Bereich und steht in der Liste.
    await page.goto(basis + "#landkarte"); await page.waitForTimeout(300);
    await page.locator("[data-bereich]").first().click(); await page.waitForTimeout(400);
    const e2 = page.locator("[data-liste] .datei-eintrag").first(); await e2.locator("[data-stift]").click();
    const w2 = e2.locator("[data-feld-aendern] [data-wert]");
    soll("Bereichs-Liste endet mit „Neue Kategorie erstellen“", /Neue Kategorie erstellen/.test(await w2.evaluate((e) => [...e.options].at(-1).textContent)));
    const kn = e2.locator("[data-feld-aendern] [data-neue-kategorie-knopf]");
    soll("… und daneben steht sichtbar der Knopf „Neue Kategorie“", await kn.isVisible() && /Neue Kategorie/.test(await kn.innerText()));
    await kn.click();
    await e2.locator("[data-neue-kategorie]").fill("  Ehrenamt   Musterverein ");
    await e2.locator("[data-feld-aendern] [data-uebernehmen]").click(); await page.waitForTimeout(400);
    await page.goto(basis + "#landkarte"); await page.waitForTimeout(300);
    const neuB = page.locator('[data-bereich="Ehrenamt Musterverein"]');
    soll("Neue Kategorie ist ein eigener Bereich mit einer Datei", await neuB.count() === 1 && Number(await neuB.locator(".n").innerText().catch(() => "0")) === 1);
    await neuB.click(); await page.waitForTimeout(400);
    const e3 = page.locator("[data-liste] .datei-eintrag").first(); await e3.locator("[data-stift]").click();
    soll("… und steht danach in der Bereichs-Liste zur Wahl", await e3.locator("[data-feld-aendern] [data-wert]").evaluate((e) => [...e.options].some((o) => o.value === "Ehrenamt Musterverein")));
    soll("… und ist auf dem Gerät gemerkt", (await page.evaluate(() => JSON.parse(localStorage.getItem("do-eigene-kategorien") || "[]"))).includes("Ehrenamt Musterverein"));
    await page.goto(basis + "#landkarte"); await page.waitForTimeout(300);
    await page.locator("[data-kachel=sicher]").click(); await page.waitForTimeout(400);
    const vorP = Number(await page.locator("[data-liste] .card-heading .badge").innerText());
    soll("Kasten „eingeordnet – nachprüfen“ zeigt die eingeordneten Dateien", (await page.locator("[data-liste] .card-heading h2").innerText()) === "In Ordnung" && vorP > 0);
    await page.locator("[data-liste] .datei-eintrag").first().locator("[data-papierkorb]").click(); await page.waitForTimeout(400);
    soll("Papierkorb nimmt die Datei aus dem Organizer", Number(await page.locator("[data-liste] .card-heading .badge").innerText()) === vorP - 1);
    await page.goto(basis + "#landkarte"); await page.waitForTimeout(300);
    await page.locator("[data-reiter=organizer]").click();
    const rahmen = page.frameLocator("[data-karte=organizer]");
    await rahmen.locator(".kasten").first().waitFor({ timeout: 10000 }).catch(() => {});
    soll("Landkarte Organizer im Rahmen: Kästen da, eigener Titel und Reiter ausgeblendet", await rahmen.locator(".kasten").count() > 10 && !(await rahmen.locator(".kopf").isVisible()));
    await rahmen.locator("#o_index").click();
    soll("Kasten antippen zeigt, woher und wohin", /Kommt von:[\s\S]*Geht zu:/.test(await rahmen.locator("#tafel").innerText()));
    await page.locator("[data-reiter=familienakte]").click();
    await page.frameLocator("[data-karte=familienakte]").locator("#f_tresor").waitFor({ timeout: 10000 }).catch(() => {});
    soll("Landkarte Familienakte im Rahmen", await page.frameLocator("[data-karte=familienakte]").locator("#f_tresor").count() === 1);
  }
  await page.setViewportSize({ width: 1280, height: 900 }); await page.goto(basis + "#akte"); await page.waitForTimeout(300);
  soll("Kein Update-Fähnchen, solange die Fassung aktuell ist", await page.locator("[data-update-fahne]").count() === 0);
  { const v = JSON.parse(await (await page.request.get(basis + "version.json")).text()); const kopf = await page.locator("[data-fassung-knopf]").innerText(); soll("version.json nennt dieselbe Fassung wie der Kopf (Knopf „V …“)", kopf === "V " + v.fassung, `${v.fassung} / ${kopf}`); }
  await page.route("**/version.json*", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify({ fassung: "9.9.9" }) }));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await page.waitForSelector("[data-update-fahne]", { timeout: 5000 }).catch(() => {});
  soll("Neue Fassung auf dem Server: Fähnchen „Update 9.9.9“ erscheint von selbst neben der Fassung", ((await page.locator("[data-update-fahne]").innerText().catch(() => "")) || "").includes("9.9.9"));
  await page.unroute("**/version.json*");
  if (await page.locator("[data-leeren-knopf]").count()) {
    await page.locator("[data-leeren-knopf]").click();
    await page.waitForFunction(() => !document.querySelector("[data-ordner-pill]"), null, { timeout: 5000 }).catch(() => {});
    soll("„Organizer leeren“: Liste leer, Meldung nennt die unveränderten Originale", await page.locator("[data-ordner-pill]").count() === 0 && /Originale und der Ordner sind unverändert/.test(await page.locator("[data-ordner-wahl]").innerText()));
    await page.waitForTimeout(600); await page.reload();
    await page.waitForTimeout(600);
    soll("… und bleibt nach dem Neuladen leer", await page.locator("[data-ordner-pill]").count() === 0);
  } else soll("Knopf „Organizer leeren“ steht auf der Seite Familienakte", false);
  { const l = (await page.evaluate(() => sessionStorage.getItem("probe-lade") || "")).split(" "); soll("Ladebalken lief beim Einlesen (durchsehen, dann Datei für Datei; auf der Ordner-Seite nur einmal, in der Karte)", l.includes("suchen") && l.includes("lesen"), JSON.stringify([...new Set(l)])); }
  soll("Web-App heißt „Datei-Organizer Basic“ (Kopf, Seitentitel), kein langer Text unter dem Namen", (await page.locator("[data-app-name]").innerText()).replace(/\s+/g, " ") === "Datei-Organizer Basic" && (await page.title()) === "Datei-Organizer Basic" && await page.locator(".site-brand small").count() === 0);
  // Datei-Organizer Pro (Android-App) gestellt: Capacitor-Brücke mit Update-Plugin DoUpdates. Kein echtes Android, kein echter Server.
  {
    const nctx = await browser.newContext({ viewport: { width: 400, height: 800 } });
    await nctx.addInitScript(() => {
      const aufrufe = (window.__updAufrufe = []);
      const stand = (window.__updStand = { neu: "9.9.9", fehler: "" });
      window.Capacitor = { isNativePlatform: () => true, Plugins: { DoUpdates: {
        pruefen: async () => { aufrufe.push("pruefen"); if (stand.fehler) throw Object.assign(new Error(stand.fehler), { code: stand.fehler }); return stand.neu ? { neu: stand.neu, installiert: "0.4.0", groesse: 1000 } : { aktuell: true, version: "0.4.0", installiert: "0.4.0" }; },
        installieren: async () => { aufrufe.push("installieren"); return { gestartet: true }; },
        addListener: async (_n, f) => { setTimeout(() => f({ geladen: 500, groesse: 1000 })); return { remove: async () => {} }; },
      } } };
    });
    const np = await nctx.newPage();
    const nfehler = []; np.on("pageerror", (e) => nfehler.push(String(e)));
    await np.goto(basis + "#hilfe");
    soll("App heißt „Datei-Organizer Pro“ (Kopf, Seitentitel, Fuß)", (await np.locator("[data-app-name]").innerText()).replace(/\s+/g, " ") === "Datei-Organizer Pro" && (await np.title()) === "Datei-Organizer Pro" && (await np.locator("[data-fuss]").innerText()).includes("Datei-Organizer Pro"));
    soll("App: kein Service Worker angemeldet", await np.evaluate(async () => !(await navigator.serviceWorker?.getRegistration())));
    await np.waitForSelector("[data-update-fahne][data-nativ]", { timeout: 6000 }).catch(() => {});
    soll("App: still geprüft, Fähnchen „Update 9.9.9“ erscheint von selbst", ((await np.locator("[data-update-fahne]").innerText().catch(() => "")) || "").includes("9.9.9"));
    soll("App: version.json wird nicht gefragt (nur der eigene Update-Server)", !(await np.evaluate(() => performance.getEntriesByType("resource").some((e) => e.name.includes("version.json")))));
    await np.evaluate(() => { window.__updAufrufe.length = 0; });
    await np.locator("[data-update-fahne]").click(); await np.waitForTimeout(300);
    soll("App: Tipp auf das Fähnchen prüft und installiert direkt", JSON.stringify(await np.evaluate(() => window.__updAufrufe)) === JSON.stringify(["pruefen", "installieren"]));
    await np.evaluate(() => { window.__updStand.neu = ""; window.__updAufrufe.length = 0; });
    await np.locator("[data-fassung-knopf]").click();
    await np.waitForSelector("[data-update-meldung]", { timeout: 3000 }).catch(() => {});
    soll("App: Tipp auf die Fassung, aktuell → kurze Meldung, nichts installiert", ((await np.locator("[data-update-meldung]").innerText().catch(() => "")) || "").includes("Aktuelle Fassung 0.4.0") && !(await np.evaluate(() => window.__updAufrufe.includes("installieren"))));
    await np.evaluate(() => { window.__updStand.fehler = "UPDATE_NICHT_EINGERICHTET"; });
    await np.waitForTimeout(4800);
    await np.locator("[data-fassung-knopf]").click();
    await np.waitForSelector("[data-update-meldung]", { timeout: 3000 }).catch(() => {});
    soll("App ohne Update-Schlüssel: Tipp sagt „noch nicht eingerichtet“", ((await np.locator("[data-update-meldung]").innerText().catch(() => "")) || "").includes("noch nicht eingerichtet"));
    soll("App: keine Fehler in der Seite", nfehler.length === 0, nfehler.slice(0, 3).join(" | "));
    await nctx.close();
  }
  // Datei-Organizer Pro für Windows gestellt (0.4.1): Ordner am PC mit dauerhafter Freigabe, „Öffnen mit“, „Speichern unter“.
  // Die Brücke ist erfunden (Ordner im Speicher), keine echte Hülle – die echte prüft windows.yml installiert.
  {
    const wctx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
    await wctx.addInitScript(() => {
      const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t)));
      const ordner = { "Strom 2026.txt": "Stadtwerke Musterstadt\nAbschlag Strom Januar 2026", "Bank/Auszug 01.txt": "Musterbank eG\nKontoauszug 1/2026" };
      const log = (window.__winLog = JSON.parse(sessionStorage.getItem("winLog") || "[]"));
      const merk = () => sessionStorage.setItem("winLog", JSON.stringify(log));
      const eingang = (window.__eingang = { stapel: [], hoerer: [] });
      const gespeichert = (window.__gespeichert = []);
      const liste = (pfad) => { const aus = new Map(); for (const [p, t] of Object.entries(ordner)) { if (pfad && !p.startsWith(pfad + "/")) continue; const rest = pfad ? p.slice(pfad.length + 1) : p; const [kopf, ...weiter] = rest.split("/"); aus.set(kopf, weiter.length ? { name: kopf, art: "ordner", groesse: 0 } : { name: kopf, art: "datei", groesse: new TextEncoder().encode(t).length, geaendert: 1767225600000 }); } return [...aus.values()]; };
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "windows", Plugins: {
        FamilyFolders: {
          ordnerWaehlen: async () => { log.push("waehlen"); merk(); sessionStorage.setItem("winGemerkt", "1"); return { token: "t1", name: "Probeordner", id: "g1" }; },
          gemerkt: async () => ({ ordner: sessionStorage.getItem("winGemerkt") ? [{ id: "g1", name: "Probeordner", da: true }] : [] }),
          wiederOeffnen: async ({ id }) => { log.push("wieder:" + id); merk(); return { token: "t2", name: "Probeordner" }; },
          vergessen: async () => { sessionStorage.removeItem("winGemerkt"); return {}; },
          ordnerListe: async ({ pfad }) => ({ eintraege: liste(pfad) }),
          dateiLesen: async ({ pfad, offset, laenge }) => ({ data: b64(ordner[pfad].slice(offset, offset + laenge)) }),
          dateiBeginn: async () => { throw Object.assign(new Error("DO_NICHT_ERLAUBT"), { code: "DO_NICHT_ERLAUBT" }); },
        },
        DoEingang: {
          abholen: async () => { const s = eingang.stapel.shift(); return s ? { stapel: "1-abcdef12.abgeholt", dateien: s.map(([name, t]) => ({ name, groesse: new TextEncoder().encode(t).length })), weitere: eingang.stapel.length } : { stapel: "", dateien: [] }; },
          lesen: async ({ name, offset, laenge }) => ({ data: b64((window.__eingangText[name] || "").slice(offset, offset + laenge)) }),
          addListener: async (_n, f) => { eingang.hoerer.push(f); return { remove: () => {} }; },
        },
        DoDateien: { speichern: async (a) => { gespeichert.push(a); return { gespeichert: true }; } },
        DoUpdates: { pruefen: async () => { throw Object.assign(new Error("UPDATE_NICHT_EINGERICHTET"), { code: "UPDATE_NICHT_EINGERICHTET" }); }, installieren: async () => ({}) },
      } };
      window.__eingangText = {};
    });
    const wp = await wctx.newPage();
    const wfehler = []; wp.on("pageerror", (e) => wfehler.push(String(e)));
    await wp.goto(basis + "#ordner");
    await wp.waitForSelector("[data-nativ-ordner]", { timeout: 8000 }).catch(() => {});
    soll("Windows-App: Knopf heißt „Ordner am PC“, kein zweiter Browser-Ordnerknopf", (await wp.locator("[data-nativ-ordner]").innerText().catch(() => "")).includes("Ordner am PC") && await wp.locator("[data-pc-ordner]").count() === 0);
    await wp.locator("[data-nativ-ordner]").click();
    await wp.waitForFunction(() => /^2 /.test(document.querySelector('[data-zahl="gesamt"]')?.textContent || ""), null, { timeout: 20000 }).catch(() => {});
    soll("Windows-App: Ordner mit Unterordner eingelesen (2 Dateien)", ((await wp.locator('[data-zahl="gesamt"]').innerText().catch(() => "")) || "").startsWith("2 "));
    await wp.waitForSelector("[data-ordner-wieder]", { timeout: 5000 }).catch(() => {});
    soll("Gemerkter Ordner steht unter „Zuletzt“", ((await wp.locator("[data-ordner-wieder]").innerText().catch(() => "")) || "").includes("Probeordner"));
    await wp.evaluate(() => { location.hash = "akte"; });
    await wp.waitForSelector("[data-index-sichern]", { timeout: 5000 }).catch(() => {});
    soll("Ordner der App: der Index wird in den Ordner geschrieben (Knopf „In den Ordner schreiben“)", ((await wp.locator("[data-index-sichern]").innerText().catch(() => "")) || "").includes("In den Ordner schreiben"));
    // Neu laden wie nach einem Neustart: der gemerkte Ordner öffnet ohne Auswahl-Fenster.
    await wp.waitForTimeout(600); await wp.goto(basis + "#ordner"); await wp.reload();
    await wp.waitForSelector("[data-ordner-wieder]", { timeout: 8000 }).catch(() => {});
    await wp.locator("[data-ordner-wieder]").first().click().catch(() => {});
    await wp.waitForTimeout(800);
    soll("Nach Neustart: ein Tipp auf „Zuletzt“ öffnet den Ordner ohne Auswahl-Fenster", JSON.stringify(await wp.evaluate(() => JSON.parse(sessionStorage.getItem("winLog") || "[]"))) === JSON.stringify(["waehlen", "wieder:g1"]));
    // „Öffnen mit“: die App meldet „neu“, die Seite holt den Stapel und nimmt ihn zum Bestand dazu.
    await wp.evaluate(() => { window.__eingangText["Brief-Öffnen-mit.txt"] = "Muster Versicherung AG\nBeitragsrechnung 2026"; window.__eingang.stapel.push([["Brief-Öffnen-mit.txt", window.__eingangText["Brief-Öffnen-mit.txt"]]]); window.__eingang.hoerer.forEach((f) => f({ neu: 1 })); });
    await wp.waitForFunction(() => /^3 /.test(document.querySelector('[data-zahl="gesamt"]')?.textContent || ""), null, { timeout: 15000 }).catch(() => {});
    soll("„Öffnen mit“/Teilen: Datei kommt zum Bestand dazu (2 → 3)", ((await wp.locator('[data-zahl="gesamt"]').innerText().catch(() => "")) || "").startsWith("3 "));
    soll("Windows-App: keine Fehler in der Seite", wfehler.length === 0, wfehler.slice(0, 3).join(" | "));
    await wctx.close();
    // Nur geteilte Dateien, kein Ordner: der Index geht über „Speichern unter …“ der App, nie über einen Download.
    const actx = await browser.newContext({ viewport: { width: 400, height: 800 } });
    await actx.addInitScript(() => {
      const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t)));
      const text = "Stadtwerke Musterstadt\nAbschlag Strom 2026";
      let einmal = true;
      window.__gespeichert = [];
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {
        FamilyFolders: { ordnerWaehlen: async () => ({ cancelled: true }), gemerkt: async () => ({ ordner: [] }) },
        DoEingang: { abholen: async () => { if (!einmal) return { stapel: "", dateien: [] }; einmal = false; return { stapel: "1-abcdef12.abgeholt", dateien: [{ name: "Geteilt.txt", groesse: new TextEncoder().encode(text).length }] }; },
          lesen: async ({ offset, laenge }) => ({ data: b64(text.slice(offset, offset + laenge)) }) },
        DoDateien: { speichern: async (a) => { window.__gespeichert.push(a); return { gespeichert: true }; } },
      } };
    });
    const ap = await actx.newPage();
    const afehler = []; ap.on("pageerror", (e) => afehler.push(String(e)));
    await ap.goto(basis + "#ordner");
    await ap.waitForFunction(() => /^1 /.test(document.querySelector('[data-zahl="gesamt"]')?.textContent || ""), null, { timeout: 15000 }).catch(() => {});
    soll("Android-App: geteilte Datei kommt beim Start an (Teilen an die App)", ((await ap.locator('[data-zahl="gesamt"]').innerText().catch(() => "")) || "").startsWith("1 "));
    await ap.evaluate(() => { location.hash = "akte"; });
    await ap.waitForSelector("[data-index-sichern]", { timeout: 5000 }).catch(() => {});
    soll("Ohne Ordner heißt der Knopf „Speichern unter …“", ((await ap.locator("[data-index-sichern]").innerText().catch(() => "")) || "").includes("Speichern unter"));
    let download = false; ap.on("download", () => { download = true; });
    await ap.locator("[data-index-sichern]").click().catch(() => {});
    await ap.waitForTimeout(500);
    const g = await ap.evaluate(() => window.__gespeichert);
    soll("„Speichern unter …“: organizer-index.json als JSON an die App, kein Download", g.length === 1 && g[0].name === "organizer-index.json" && g[0].mime === "application/json" && atob(g[0].data).includes("Geteilt.txt") && !download);
    // 0.4.19: in der App oben „An die Familienakte übergeben“ (kein „An die Private Akte“ – die ist eine Web-App)
    soll("Android-App: oben „An die Familienakte übergeben“, kein „An die Private Akte“", (await ap.locator("[data-uebergeben-familienakte]").count()) === 1 && (await ap.locator("[data-uebergeben-akte]").count()) === 0);
    await ap.locator("[data-uebergeben-familienakte]").click().catch(() => {}); await ap.waitForTimeout(500);
    const g2 = await ap.evaluate(() => window.__gespeichert), mt = await ap.locator("[data-uebergabe-familienakte] [data-meldung]").innerText().catch(() => "");
    soll("„An die Familienakte“: Sortierung über „Speichern unter …“ an die App, Meldung nennt den Eingangsordner", g2.length === 2 && g2[1].name === "organizer-index.json" && /Eingangsordner/.test(mt), mt);
    soll("Android-App: keine Fehler in der Seite", afehler.length === 0, afehler.slice(0, 3).join(" | "));
    await actx.close();
  }
  { // Klaus 30.11.2026: direkter Weg über den Pro-Tresor (Android, Plugin DoTresor gestellt) an Familienakte und Private Akte
    console.log("Android-App: an die Akte über den Pro-Tresor");
    const tctx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
    await tctx.addInitScript(() => {
      window.__tresor = []; window.__tz = "getrennt";
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {
        DoTresor: { zustand: async () => ({ status: window.__tz, ...(window.__tz === "getrennt" ? {} : { ort: "SD/USB/Family-Projekt" }) }), verbinden: async () => { if (window.__falsch) { window.__falsch = false; throw Object.assign(new Error("Hier liegt kein Pro-Tresor."), { code: "DO_TRESOR_UNTERORDNER" }); } window.__tz = "offen"; return { status: "offen", ort: "SD/USB/Family-Projekt" }; }, entsperren: async () => ({ status: "offen" }),
          senden: async (a) => { window.__tresor.push({ ziel: a.ziel, id: a.id, name: a.name, mime: a.mime, laenge: a.data.length, text: a.name === "organizer-index.json" ? new TextDecoder().decode(Uint8Array.from(atob(a.data), (c) => c.charCodeAt(0))) : "" }); return { entryId: "e" + window.__tresor.length }; } },
      } };
    });
    const tp = await tctx.newPage(); const tf = []; tp.on("pageerror", (e) => tf.push(String(e)));
    await tp.goto(basis); await tp.locator("[data-testordner]").click();
    await tp.waitForFunction(() => /\d+ (Dateien|sortiert)/.test(document.body.innerText) && !document.querySelector("[data-ladebalken]"), null, { timeout: 60000 }).catch(() => {});
    await tp.waitForTimeout(800); await tp.evaluate(() => { location.hash = "akte"; });
    await tp.waitForSelector("[data-uebergeben-tresor]", { timeout: 5000 }).catch(() => {});
    await tp.waitForSelector("[data-tresor-verbindung=getrennt]", { timeout: 5000 }).catch(() => {});
    soll("Pro-Tresor verbinden sichtbar: Stand „noch nicht verbunden“, drei Schritte (Tresorordner, „Diesen Ordner verwenden“), Knopf", (await tp.locator("[data-tresor-stand]").innerText().catch(() => "")).includes("noch nicht verbunden") && (await tp.locator("[data-tresor-schritte] button").count()) === 1 && (await tp.locator("[data-tresor-schritte] button").click(), true) && /Diesen Ordner verwenden/.test(await tp.locator("[data-info-fenster]").last().innerText().catch(() => "")) && (await tp.keyboard.press("Escape"), true) && (await tp.locator("[data-tresor-verbinden]").count()) === 1);
    soll("Pro-Tresor: keine eigene Karte „Sortierung speichern“ (Klaus 30.11./03.12.), Haken „Erkannten Text“ an der Übergabe, Datei nur noch als kleiner Verweis", (await tp.locator("[data-index]").count()) === 0 && (await tp.locator("[data-uebergabe-tresor] [data-mit-text]").count()) === 1 && (await tp.locator("[data-uebergabe-tresor] [data-index-datei]").count()) === 1);
    soll("Pro-Tresor: Knöpfe „An die Familienakte“, „An die Private Akte“ und (0.4.50) „An Private Brain Pro“, kein Weg über den Eingangsordner", (await tp.locator("[data-uebergeben-tresor]").count()) === 3 && (await tp.locator("[data-uebergeben-familienakte]").count()) === 0);
    await tp.locator('[data-uebergeben-tresor="familienakte"]').click();
    await tp.waitForFunction(() => /Pro-Tresor für die Familienakte/.test(document.querySelector("[data-uebergabe-tresor] [data-meldung]")?.innerText || ""), null, { timeout: 60000 }).catch(() => {});
    const t = await tp.evaluate(() => window.__tresor);
    const idx = t.length ? JSON.parse(t[t.length - 1].text || "{}") : {}, namen = new Set(t.slice(0, -1).map((x) => x.name));
    soll("Pro-Tresor: jede freie Datei als Übergabe an die Familienakte, zuletzt die Sortierung", t.length > 50 && t.every((x) => x.ziel === "familienakte") && t[t.length - 1].name === "organizer-index.json" && namen.size === t.length - 1 && ![...namen].some((n) => /[\\/]/.test(n)), `${t.length} Übergaben`);
    soll("Pro-Tresor: die Sortierung nennt genau die übergebenen Namen ohne Ordner", idx.format === "datei-organizer-index" && idx.dateien.every((e) => !/[\\/]/.test(e.pfad)) && idx.dateien.filter((e) => namen.has(e.pfad)).length === namen.size, idx.dateien?.length);
    await tp.waitForSelector("[data-tresor-verbindung=offen]", { timeout: 5000 }).catch(() => {});
    soll("Pro-Tresor: nach dem Verbinden steht „verbunden und offen“ mit Ort, keine Schritte mehr", (await tp.locator("[data-tresor-stand]").innerText().catch(() => "")).includes("verbunden und offen · SD/USB/Family-Projekt") && (await tp.locator("[data-tresor-schritte]").count()) === 0);
    const vorher = t.length; await tp.locator('[data-uebergeben-tresor="familienakte"]').click();
    await tp.waitForFunction((n) => window.__tresor.length >= n, 2 * vorher, { timeout: 60000 }).catch(() => {});
    const t2 = await tp.evaluate(() => window.__tresor);
    soll("Pro-Tresor: noch einmal übergeben nimmt für jede Datei dieselbe Kennung (Tresor legt nichts doppelt ab); die Sortierung kommt neu", t2.length === 2 * vorher && t2.slice(vorher, -1).every((x, i) => x.id === t2[i].id) && t2[t2.length - 1].name === "organizer-index.json");
    // Klaus 03.12.2026: beim Verbinden einen Ordner im Tresor gewählt → klare Meldung, wohin statt „Übergabe nicht möglich: …“
    const vor3 = t2.length; await tp.evaluate(() => { window.__tz = "getrennt"; window.__falsch = true; });
    await tp.locator('[data-uebergeben-tresor="familienakte"]').click();
    await tp.waitForFunction(() => /Ebene höher/.test(document.querySelector("[data-uebergabe-tresor] [data-meldung]")?.innerText || ""), null, { timeout: 10000 }).catch(() => {});
    const m3 = await tp.locator("[data-uebergabe-tresor] [data-meldung]").innerText().catch(() => "");
    soll("Pro-Tresor: falscher Ordner beim Verbinden → Meldung nennt den richtigen („Tresorordner“, eine Ebene höher), nichts gesendet", /Ebene höher/.test(m3) && /Tresorordner/.test(m3) && (await tp.evaluate(() => window.__tresor.length)) === vor3, m3);
    await tp.evaluate(() => { location.hash = "sortieren"; }); await tp.waitForTimeout(300);
    soll("Pro-Tresor ohne Methode für die Liste (ältere Hülle): Seite Sortieren wie heute, keine Karte „In der Familienakte“", (await tp.locator("[data-akte-abgleich]").count()) === 0 && (await tp.locator("[data-in-akte]").count()) === 0);
    soll("Pro-Tresor: keine Fehler in der Seite", tf.length === 0, tf.slice(0, 2).join(" | "));
    await tctx.close();
  }
  { // Plan Private Akte 03.12.2026 S2: Fingerabdruck-Liste der Familienakte aus dem Pro-Tresor (gestellt), Format „fingerabdruecke“ Fassung 1
    console.log("Android-App: Abgleich mit der Fingerabdruck-Liste der Familienakte");
    const actx2 = await browser.newContext({ viewport: { width: 1100, height: 900 } });
    await actx2.addInitScript(() => {
      window.__tresor = []; window.__tz = "gesperrt"; window.__listen = []; window.__gelesen = 0;
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {
        DoTresor: { zustand: async () => ({ status: window.__tz }), verbinden: async () => { window.__tz = "offen"; return { status: "offen" }; }, entsperren: async () => { window.__tz = "offen"; return { status: "offen" }; },
          fingerabdruecke: async () => { window.__gelesen++; return window.__tz === "offen" ? { status: "offen", listen: window.__listen } : { status: "gesperrt", listen: [] }; },
          senden: async (a) => { window.__tresor.push({ ziel: a.ziel, name: a.name }); return { entryId: "e" + window.__tresor.length }; } },
      } };
    });
    const fp = await actx2.newPage(); const ff = []; fp.on("pageerror", (e) => ff.push(String(e)));
    await fp.goto(basis); await fp.locator("[data-testordner]").click();
    await fp.waitForFunction(() => /\d+ Dateien im Eingang/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
    await fp.evaluate(() => { location.hash = "sortieren"; });
    for (let i = 0; i < 8; i++) { const b = fp.locator("[data-durchsieben]"); if (await b.isDisabled().catch(() => true)) break; await b.click(); await fp.waitForTimeout(400); }
    await fp.waitForTimeout(800);
    soll("Liste: gesperrter Tresor – beim Einlesen kein Passwort-Dialog, nichts markiert, Knopf „Mit der Familienakte abgleichen“", (await fp.evaluate(() => window.__tz)) === "gesperrt" && (await fp.locator("[data-in-akte]").count()) === 0 && (await fp.locator("[data-akte-abgleichen]").count()) === 1);
    // Liste aus dem gemerkten Stand bauen: 2 gleiche Prüfsummen, 2 „ähnlich“ über Absender + Datum + Titel (andere Prüfsumme)
    const st = await fp.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("zustand"); g.onsuccess = () => ok(g.result); }; }));
    const frei = st.dateien.filter((d) => !d.auffaellig && !d.doppeltVon && d.sha256);
    const gleich = frei.slice(0, 2), aehnl = frei.filter((d) => d.felder?.absender?.wert && d.felder?.datum?.sicher !== false && d.felder?.datum?.wert && !gleich.includes(d)).slice(0, 2);
    const stamm = (n) => n.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ");
    const liste = { format: "fingerabdruecke", fassung: 1, app: "familienakte", geraet: "probe", stand: "2026-12-03T14:00:00Z", eintraege: [
      ...gleich.map((d) => ({ sha256: d.sha256, pdfKennung: null, absender: null, datum: null, titel: "Probe gleich", groesse: d.groesse })),
      ...aehnl.map((d, i) => ({ sha256: String(i + 1).repeat(64), pdfKennung: null, absender: d.felder.absender.wert, datum: d.felder.datum.wert.slice(0, 10), titel: stamm(d.name) + " Kopie", groesse: 1 })) ] };
    await fp.evaluate((t) => { window.__listen = [t]; }, JSON.stringify(liste));
    await fp.locator("[data-akte-abgleichen]").click();
    await fp.waitForFunction(() => document.querySelectorAll("[data-akte-aehnlich]").length > 0, null, { timeout: 10000 }).catch(() => {});
    const gZahl = await fp.locator("[data-akte-gleich] strong").innerText().catch(() => "");
    soll("Liste: Knopf entsperrt und gleicht ab – „schon in der Akte“ und „ähnlich wie … in der Akte“", aehnl.length === 2 && gZahl === "2" && (await fp.locator("[data-akte-aehnlich]").count()) === 2, `gleich ${gZahl}, ähnlich ${await fp.locator("[data-akte-aehnlich]").count()}`);
    const p1 = aehnl[0]?.pfad, p2 = aehnl[1]?.pfad;
    await fp.locator(`[data-akte-auge="${p1}"]`).click({ timeout: 3000 }).catch(() => {});
    soll("Liste: Auge zeigt den Steckbrief mit dem Grund", /in der Familienakte/.test(await fp.locator("[data-akte-ansicht] [data-in-akte-grund]").innerText().catch(() => "")));
    await fp.locator(`[data-akte-beide="${p1}"]`).click({ timeout: 3000 }).catch(() => {}); await fp.waitForTimeout(300);
    await fp.locator(`[data-akte-weglassen="${p2}"]`).click({ timeout: 3000 }).catch(() => {}); await fp.waitForTimeout(300);
    soll("Liste: „Beide behalten“ nimmt die Marke weg, „Weglassen“ nimmt die Datei aus dem Organizer", (await fp.locator("[data-akte-aehnlich]").count()) === 0 && (await fp.evaluate((p) => !!document.querySelector(`[data-akte-weglassen="${p}"]`), p2)) === false);
    await fp.evaluate(() => { location.hash = "akte"; });
    await fp.locator('[data-uebergeben-tresor="familienakte"]').click();
    await fp.waitForFunction(() => /nicht mitgegeben/.test(document.querySelector("[data-uebergabe-tresor] [data-meldung]")?.innerText || ""), null, { timeout: 60000 }).catch(() => {});
    const gesendet = new Set((await fp.evaluate(() => window.__tresor)).map((x) => x.name)), name = (d) => d.pfad.split("/").pop();
    const meldung = await fp.locator("[data-uebergabe-tresor] [data-meldung]").innerText().catch(() => "");
    soll("Liste: „schon in der Akte“ geht nicht an die Familienakte, „Beide behalten“ geht mit, Meldung nennt die Zahl", gesendet.size > 20 && gleich.every((d) => !gesendet.has(name(d))) && gesendet.has(name(aehnl[0])) && !gesendet.has(name(aehnl[1])) && /2 schon in der Familienakte/.test(meldung), meldung);
    // Beim Einlesen (Tresor offen): still abgeglichen, ohne Knopf
    await fp.evaluate(() => { location.hash = "ordner"; }); await fp.locator("[data-testordner]").click();
    await fp.waitForFunction(() => document.querySelectorAll("[data-zahl=in-akte]").length > 0, null, { timeout: 60000 }).catch(() => {});
    soll("Liste: beim Einlesen mit offenem Tresor gleich markiert (Überblick „in der Akte“)", /^2 in der Akte/.test(await fp.locator("[data-zahl=in-akte]").innerText().catch(() => "")));
    // Fassung 2: nicht benutzen, Hinweis, Marken weg
    await fp.evaluate((t) => { window.__listen = [t]; }, JSON.stringify({ ...liste, fassung: 2 }));
    await fp.evaluate(() => { location.hash = "sortieren"; }); await fp.locator("[data-akte-abgleichen]").click(); await fp.waitForTimeout(600);
    soll("Liste: Fassung 2 wird nicht benutzt – Hinweis, keine Marken", (await fp.locator("[data-in-akte]").count()) === 0 && /neuer als dieser Organizer/.test(await fp.locator("body").innerText()));
    soll("Liste: keine Fehler in der Seite", ff.length === 0, ff.slice(0, 2).join(" | "));
    await actx2.close();
  }
  // Große Mengen in Blöcken (0.4.2): Absturz mitten im Einlesen, Weitermachen, Anhalten. Der Testordner (101 Dateien) ist größer als ein Block (50).
  {
    console.log("Einlesen in Blöcken, Weitermachen nach Abbruch");
    const bctx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
    await bctx.addInitScript(() => { Object.defineProperty(navigator, "deviceMemory", { value: 4 }); Object.defineProperty(navigator, "hardwareConcurrency", { value: 6 }); });
    const bp = await bctx.newPage();
    const bfehler = []; bp.on("pageerror", (e) => bfehler.push(String(e)));
    const gelesen = []; bctx.on("request", (r) => { const u = new URL(r.url()); if (u.pathname.includes("/testdaten/") && !u.pathname.endsWith("dateien.json")) gelesen.push(decodeURIComponent(u.pathname)); });
    const wert = () => bp.evaluate(() => Number(document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow") || -1));
    await bp.goto(basis + "#ordner");
    await bp.locator("[data-testordner]").click();
    await bp.waitForFunction(() => Number(document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow") || 0) >= 62, null, { timeout: 120000 }).catch(() => {});
    const vorAbsturz = await wert();
    // Absturz: Seite weg mitten im zweiten Block, ohne „Anhalten“.
    await bp.reload();
    await bp.waitForSelector("[data-angefangen]", { timeout: 8000 }).catch(() => {});
    const k1 = (await bp.locator("[data-angefangen]").innerText().catch(() => "")) || "";
    soll("Nach Absturz mitten im 2. Block: „Einlesen angefangen“ mit 50 von 101 (erster Block gemerkt)", vorAbsturz >= 62 && /\b50 von 101 Dateien/.test(k1), `${vorAbsturz} · ${k1}`);
    // 2.28.121 (HS2 C10): EIN Weg weiter – „Automatisch weitermachen“. Das schon Gelesene kommt so in die Liste (nichts wird neu eingelesen);
    // nur PDFs öffnet der Lauf noch einmal, um sie zu trennen.
    const erste = new Set((await bp.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").getAllKeys(); t.onsuccess = () => ok(t.result.map(String)); }; }))));
    void erste; gelesen.length = 0;
    soll("Ein Weg: im Kasten kein zweites „Weitermachen“", await bp.locator("[data-angefangen] [data-weitermachen]").count() === 0);
    await bp.locator("[data-angefangen] [data-nachtlauf-starten]").click();
    await bp.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 600000 }).catch(() => {});
    const keinPdf = gelesen.filter((x) => !/\.pdf$/i.test(x));
    const n2 = 50;
    soll(`„Automatisch weitermachen“ liest keine schon gelesene Datei ohne PDF noch einmal (${keinPdf.length} Nicht-PDF geholt, höchstens ${101 - n2})`, keinPdf.length <= 101 - n2 && gelesen.length > 0, `${gelesen.length} geholt`);
    const erg = await bp.locator("[data-nachtlauf]").innerText().catch(() => "");
    soll(`Fortgesetzt fertig: Ergebniszeile „${erg.split("\n")[0].trim().slice(0, 50)}“`, /101 Dateien →/.test(erg), erg);
    soll("Nach dem Ende ist kein Lauf mehr angefangen", await bp.locator("[data-angefangen]").count() === 0);
    // Verwerfen: anhalten, verwerfen – der nächste Lauf beginnt von vorn.
    await bp.locator("[data-testordner]").click();
    await bp.waitForFunction(() => Number(document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow") || 0) >= 5, null, { timeout: 60000 }).catch(() => {});
    await bp.locator("[data-anhalten]").click().catch(() => {});
    await bp.waitForSelector("[data-lauf-verwerfen]", { timeout: 30000 }).catch(() => {});
    await bp.locator("[data-lauf-verwerfen]").click().catch(() => {});
    await bp.waitForTimeout(300);
    soll("„Verwerfen“ nimmt den angefangenen Lauf weg, die Liste bleibt", await bp.locator("[data-angefangen]").count() === 0 && (((await bp.locator('[data-zahl="gesamt"]').innerText().catch(() => "")) || "").startsWith(`${gesamt} `)));
    soll("Blöcke: keine Fehler in der Seite", bfehler.length === 0, bfehler.slice(0, 3).join(" | "));
    await bctx.close();
  }
  // Große Ordner (0.4.3, Klaus 14.11.: A Stück für Stück, B Arbeitsordner auf dem Laufwerk, C schlanke Liste, D Speicherprüfung).
  // Gestellte App mit einem Laufwerk im Speicher (überdauert Neuladen über sessionStorage); kein echtes Gerät.
  {
    console.log("Große Ordner: Stück für Stück, Arbeitsordner, schlank, Speicherprüfung");
    const { createHash } = await import("node:crypto");
    const GROSS = 35 * 1024 * 1024;
    const grossBytes = (() => { const b = Buffer.alloc(GROSS); b.write("%PDF-1.7\n"); for (let i = 9; i < GROSS; i++) b[i] = (i * 31 + (i >> 8)) & 255; return b; })();
    const grossSha = createHash("sha256").update(grossBytes).digest("hex");
    const stellen = (opt) => {
      const o = window.__opt = JSON.parse(sessionStorage.getItem("opt") || "null") || opt;
      sessionStorage.setItem("opt", JSON.stringify(o));
      Object.defineProperty(navigator, "deviceMemory", { value: o.mem }); Object.defineProperty(navigator, "hardwareConcurrency", { value: o.kerne });
      const enc = new TextEncoder(), b64 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
      const fs = JSON.parse(sessionStorage.getItem("fs") || "null") || { "Eingang/Brief.txt": "Stadtwerke Musterstadt\nAbschlag Strom Januar 2026", "Eingang/Lang.txt": "Musterbank eG\nKontoauszug " + "Umsatz Miete 850,00 EUR. ".repeat(1500) };
      const merk = () => sessionStorage.setItem("fs", JSON.stringify(fs));
      const hexSha = async (b) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const log = window.__log = { gelesen: 0, pruef: 0, grossGelesen: 0 };
      const GROSS = o.gross, gross = (off, n) => { const u = new Uint8Array(n); const kopf = enc.encode("%PDF-1.7\n"); for (let k = 0; k < n; k++) { const i = off + k; u[k] = i < 9 ? kopf[i] : (i * 31 + (i >> 8)) & 255; } return u; };
      const groessen = (p) => p === "Eingang/Gross.pdf" ? GROSS : enc.encode(fs[p] ?? "").length;
      const wurzel = (t) => (t === "e" ? "Eingang" : t === "l" ? "" : t === "t" ? "Family-Projekt" : t === "v" ? "Family-Projekt/Tresorordner" : "?");
      const voll = (t, p) => [wurzel(t), p].filter(Boolean).join("/");
      const kinder = (t, p) => { const basis = voll(t, p); const pre = basis ? basis + "/" : ""; const m = new Map();
        const alle = [...Object.keys(fs), ...(o.gross ? ["Eingang/Gross.pdf"] : []), ...(t === "t" ? ["Family-Projekt/tresorordner.json"] : []), ...(fs.__ordner || [])];
        for (const k of alle) { if (typeof k !== "string" || !k.startsWith(pre)) continue; const rest = k.slice(pre.length); if (!rest) continue; const [kopf, ...w] = rest.split("/");
          m.set(kopf, w.length || (fs.__ordner || []).includes(k) ? { name: kopf, art: "ordner", groesse: 0 } : { name: kopf, art: "datei", groesse: groessen(k), geaendert: 1767225600000 }); }
        return [...m.values()].filter((e) => e.name !== "__ordner"); };
      const offen = {};
      let wahl = 0;
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {
        FamilyFolders: {
          ordnerWaehlen: async () => { const z = (o.wahlen || [])[wahl++] || "e"; return { token: z, name: z === "e" ? "Eingang" : z === "t" ? "Family-Projekt" : z === "v" ? "Tresorordner" : "SD-Karte", id: "id-" + z }; },
          gemerkt: async () => ({ ordner: [{ id: "id-l", name: "SD-Karte", da: true }, { id: "id-e", name: "Eingang", da: true }] }),
          wiederOeffnen: async ({ id }) => { const z = id.slice(3); if (o.freigabeWeg && z === "l") throw Object.assign(new Error("DO_FREIGABE_FEHLT"), { code: "DO_FREIGABE_FEHLT" }); return { token: z, name: z === "e" ? "Eingang" : "SD-Karte" }; },
          ordnerListe: async ({ token, pfad }) => ({ eintraege: kinder(token, pfad) }),
          dateiLesen: async ({ token, pfad, offset, laenge }) => { const p = voll(token, pfad); log.gelesen += laenge;
            if (p === "Eingang/Gross.pdf") { log.grossGelesen += Math.min(laenge, GROSS - offset); return { data: b64(gross(offset, Math.max(0, Math.min(laenge, GROSS - offset)))) }; }
            return { data: b64(enc.encode(fs[p] ?? "").subarray(offset, offset + laenge)) }; },
          ...(o.ohnePruefsumme ? {} : { pruefsumme: async ({ token, pfad }) => { const p = voll(token, pfad); if (p !== "Eingang/Gross.pdf") { const b = enc.encode(fs[p] ?? ""); return { sha256: await hexSha(b), groesse: b.length }; }
            log.pruef++; const d = new Uint8Array(await crypto.subtle.digest("SHA-256", gross(0, GROSS))); return { sha256: [...d].map((x) => x.toString(16).padStart(2, "0")).join(""), groesse: GROSS }; } }),
          speicherFrei: async () => ({ frei: o.frei }),
          // Ein Arbeitsplatz (03.12.2026): Ordner im Tresor abgewiesen; Tresor gefunden → darin; sonst Family_Projekt_de. o.alt = ältere Hülle.
          arbeitsordner: async ({ token }) => { if (token === "v") throw Object.assign(new Error("DO_TRESOR_UNTERORDNER"), { code: "DO_TRESOR_UNTERORDNER" });
            const r = window.__opt.alt ? { pfad: "Datei-Organizer-Arbeit", neu: true } : token === "t" ? { pfad: "Datei-Organizer-Arbeit", neu: true, ort: "tresor" } : { pfad: "Family_Projekt_de/Datei-Organizer-Arbeit", neu: true, ort: "family" };
            const a = voll(token, r.pfad); fs.__ordner = [...new Set([...(fs.__ordner || []), a])]; merk(); return r; },
          dateiBeginn: async ({ token, pfad }) => { const id = Math.random().toString(36); offen[id] = { p: voll(token, pfad), t: "" }; return { id }; },
          dateiAnhaengen: async ({ id, data }) => { offen[id].t += new TextDecoder().decode(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)), { stream: true }); return { size: 0 }; },
          dateiFertig: async ({ id }) => { fs[offen[id].p] = offen[id].t; merk(); const b = enc.encode(offen[id].t); return { size: b.length, sha256: await hexSha(b) }; },
        },
        DoUpdates: { pruefen: async () => { throw Object.assign(new Error("UPDATE_NICHT_EINGERICHTET"), { code: "UPDATE_NICHT_EINGERICHTET" }); } },
      } };
    };
    const neueSeite = async (opt) => {
      const c = await browser.newContext({ viewport: { width: 1100, height: 900 } });
      await c.addInitScript(() => { try { if (localStorage.getItem("do-einst-offen-v1") === null) localStorage.setItem("do-einst-offen-v1", "arbeit"); } catch { /* */ } }); // 0.4.52: Abschnitt der Einstellungsliste offen
      await c.addInitScript(stellen, opt); const pg = await c.newPage(); const f = []; pg.on("pageerror", (e) => f.push(String(e)));
      await pg.goto(basis + "#ordner"); await pg.waitForSelector("[data-nativ-ordner]", { timeout: 8000 }).catch(() => {}); return { c, pg, f };
    };
    const meldungNach = async (pg, re, ms = 60000) => { await pg.waitForFunction((r) => new RegExp(r).test(document.querySelector("[data-meldung]")?.textContent || ""), re.source, { timeout: ms }).catch(() => {}); return (await pg.locator("[data-meldung]").innerText().catch(() => "")) || ""; };

    // A + B + C: kleines Gerät (vollBis 30 MB), große Datei 35 MB, Arbeitsordner auf der „SD-Karte“.
    { const { c, pg, f } = await neueSeite({ mem: 2, kerne: 4, gross: GROSS, frei: 8 * 1024 ** 3, wahlen: ["v", "l", "e"] });
      await zahnrad(pg); soll("A: Leistung des Geräts wird angezeigt (klein: Blöcke zu 25, bis 30 MB ganz)", /Kleines Gerät: Blöcke zu 25, Dateien bis 30 MB/.test(await pg.locator("[data-leistung]").innerText().catch(() => "")));
      await zahnrad(pg); await pg.locator("[data-arbeit-waehlen]").click();
      soll("B: Ordner im Pro-Tresor gewählt → abgewiesen mit Erklärung („Speicher selbst wählen“)", /Ordner im Pro-Tresor/.test(await meldungNach(pg, /Tresor/)) && await pg.locator("[data-arbeit-pfad]").count() === 0);
      await zahnrad(pg); await pg.locator("[data-arbeit-waehlen]").click();
      await pg.waitForSelector("[data-arbeit-pfad]", { timeout: 5000 }).catch(() => {});
      soll("B: Speicher gewählt → Arbeitsplatz SD-Karte/Family_Projekt_de/Datei-Organizer-Arbeit, freier Speicher genannt, kein Umzugs-Hinweis", await pg.locator("[data-arbeit-umziehen]").count() === 0 && /SD-Karte\/Family_Projekt_de\/Datei-Organizer-Arbeit/.test(await pg.locator("[data-arbeit-pfad]").innerText().catch(() => "")) && /frei 8 GB/.test(await pg.locator("[data-arbeit-pfad]").innerText().catch(() => "")));
      soll("B: Arbeitsordner auf der Seite „Einstellungen“, nicht hinter einem Zahnrad der Ordner-Seite", await pg.locator("[data-einst-arbeit] [data-arbeit-pfad]").count() === 1);
      await zumOrdner(pg);
      soll("B: Ordner-Seite nennt den Arbeitsordner in einer Zeile, ohne eigenes Zahnrad", /SD-Karte\/Family_Projekt_de\/Datei-Organizer-Arbeit/.test(await pg.locator("[data-arbeit-zeile]").innerText().catch(() => "")) && await pg.locator("[data-einstellungen]").count() === 0);
      soll("B: das Laufwerk erscheint nicht unter „Zuletzt“ als Quelle", !((await pg.locator("[data-gemerkt]").innerText().catch(() => "")) || "").includes("SD-Karte"));
      await pg.locator("[data-nativ-ordner]").click();
      const m = await meldungNach(pg, /Dateien im Eingang/);
      const log = await pg.evaluate(() => window.__log);
      soll("A: große Datei (35 MB) Stück für Stück: nur der Kopf über die Brücke, Prüfsumme am Ort", /1 große Datei Stück für Stück/.test(m) && log.grossGelesen <= 4096 && log.pruef === 1, `${m} · ${JSON.stringify(log)}`);
      await pg.waitForTimeout(2500);
      const fs = await pg.evaluate(() => JSON.parse(sessionStorage.getItem("fs")));
      const AP = "Family_Projekt_de/Datei-Organizer-Arbeit";
      const liste = JSON.parse(fs[AP + "/liste-0001.json"] || "[]"), gross = liste.find((d) => d.name === "Gross.pdf");
      soll("A: Fingerabdruck und Art der großen Datei stimmen (SHA-256 wie node:crypto, PDF)", gross?.sha256 === grossSha && gross?.art === "pdf" && gross?.groesse === GROSS, JSON.stringify(gross));
      soll("B: Liste und Stand liegen im Arbeitsplatz Family_Projekt_de/Datei-Organizer-Arbeit (stand.json, liste-0001.json)", !!fs[AP + "/stand.json"] && liste.length === 3 && !Object.keys(fs).some((k) => k.startsWith("Datei-Organizer-Arbeit/")));
      const lang = liste.find((d) => d.name === "Lang.txt"), texte = Object.keys(fs).filter((k) => /^Family_Projekt_de\/Datei-Organizer-Arbeit\/texte-.*\.json$/.test(k));
      soll("C: schlank – langer Text im Speicher gekürzt (20 000 Zeichen), ganzer Text im Arbeitsordner", lang?.volltext?.length === 20000 && texte.length === 1 && JSON.parse(fs[texte[0]])["Lang.txt"]?.length > 30000, `${lang?.volltext?.length} · ${texte.join(",")} · ${Object.keys(fs).join(",")}`);
      const idb = await pg.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1"); r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("zustand"); g.onsuccess = () => ok(g.result?.dateien?.length ?? -1); }; }));
      soll("B: im App-Speicher bleibt nur ein leerer Stand (die Liste liegt auf dem Laufwerk)", idb === 0, String(idb));
      // „Neuinstallation“: App-Speicher weg, Laufwerk bleibt → nach Wahl des Laufwerks ist der Stand wieder da.
      await pg.evaluate(() => new Promise((ok) => { localStorage.clear(); const r = indexedDB.deleteDatabase("DateiOrganizer1"); r.onsuccess = r.onerror = r.onblocked = () => ok(); }));
      await pg.evaluate(() => { const o = JSON.parse(sessionStorage.getItem("opt")); o.wahlen = ["l"]; sessionStorage.setItem("opt", JSON.stringify(o)); });
      await pg.reload(); await pg.waitForSelector("[data-einstellungen-knopf]", { timeout: 8000 }).catch(() => {});
      soll("B: nach „Neuinstallation“ ohne Arbeitsordner und leer", await pg.locator("[data-arbeit-pfad]").count() === 0 && await pg.locator("[data-ordner-pill]").count() === 0);
      await zahnrad(pg); await pg.locator("[data-arbeit-waehlen]").click();
      soll("B: Laufwerk wieder gewählt → Stand aus dem Arbeitsordner übernommen (3 Dateien)", /3 Dateien aus dem gespeicherten Stand übernommen/.test(await meldungNach(pg, /übernommen/, 8000)) && (await zumOrdner(pg), true) && (await pg.locator('[data-zahl="gesamt"]').innerText().catch(() => "")).startsWith("3 "));
      await zumOrdner(pg);
      await pg.reload(); await pg.waitForFunction(() => /^3 /.test(document.querySelector('[data-zahl="gesamt"]')?.textContent || ""), null, { timeout: 8000 }).catch(() => {});
      soll("B: beim nächsten Start kommt die Liste ohne Auswahl vom Laufwerk", (await pg.locator('[data-zahl="gesamt"]').innerText().catch(() => "")).startsWith("3 "));
      // Freigabe weg (Klaus 03.12.2026: „Arbeitsordner nicht erreichbar“ stand in jeder Karte der Seite Familienakte): eine Zeile über der Seite.
      await pg.evaluate(() => { const o = JSON.parse(sessionStorage.getItem("opt")); o.freigabeWeg = true; sessionStorage.setItem("opt", JSON.stringify(o)); });
      await pg.goto(basis + "#akte"); await pg.reload(); await pg.waitForSelector("[data-arbeit-fehlt-leiste]", { timeout: 8000 }).catch(() => {});
      soll("B: Arbeitsordner nicht erreichbar → eine Zeile über der Seite, nicht in den Karten", await pg.locator("[data-arbeit-fehlt-leiste]").count() === 1 && !/nicht erreichbar/.test((await pg.locator("[data-meldung]").allInnerTexts()).join(" ")));
      await pg.locator("[data-arbeit-fehlt-leiste] button").click();
      soll("B: … ihr Knopf führt zu „Einstellungen“ mit der Wahl des Arbeitsordners", /#einstellungen$/.test(pg.url()) && await pg.locator("[data-einst-arbeit] [data-arbeit-waehlen]").count() === 1 && await pg.locator("[data-arbeit-fehlt-leiste]").count() === 0);
      await pg.evaluate(() => { const o = JSON.parse(sessionStorage.getItem("opt")); o.freigabeWeg = false; sessionStorage.setItem("opt", JSON.stringify(o)); });
      soll("Große Ordner: keine Fehler in der Seite", f.length === 0, f.slice(0, 3).join(" | "));
      await c.close(); }

    // A ohne Prüfsummen-Aufruf (Familienakte): Rückfall über Stücke, gleiches Ergebnis. Starkes Gerät lädt die 35 MB dagegen ganz.
    { const { c, pg } = await neueSeite({ mem: 2, kerne: 4, gross: GROSS, frei: -1, ohnePruefsumme: true });
      await pg.locator("[data-nativ-ordner]").click(); await meldungNach(pg, /Dateien im Eingang/);
      await pg.locator("[data-nav=finden]").click().catch(() => {});
      const log = await pg.evaluate(() => window.__log);
      soll("A: ohne Prüfsummen-Aufruf der App (Familienakte) Stück für Stück über die Brücke, ohne Absturz", log.pruef === 0 && log.grossGelesen >= GROSS && log.grossGelesen <= GROSS + 4096, JSON.stringify(log));
      await c.close(); }
    { const { c, pg } = await neueSeite({ mem: 16, kerne: 12, gross: GROSS, frei: -1 });
      await zahnrad(pg); soll("A: starkes Gerät (16 GB, 12 Kerne) lädt bis 256 MB ganz", /Starkes Gerät: Blöcke zu 100, Dateien bis 256 MB/.test(await pg.locator("[data-leistung]").innerText().catch(() => "")));
      await zumOrdner(pg); await pg.locator("[data-nativ-ordner]").click(); const m = await meldungNach(pg, /Dateien im Eingang/);
      soll("A: starkes Gerät – die große Datei wird ganz geladen (kein Stück-für-Stück-Weg)", !/Stück für Stück/.test(m) && (await pg.evaluate(() => window.__log.pruef)) === 0, m);
      await c.close(); }
    // D: zu wenig frei im Arbeitsordner → anhalten mit Meldung, Stand bleibt, nichts gelesen.
    { const { c, pg } = await neueSeite({ mem: 4, kerne: 6, gross: 0, frei: 10 * 1024 * 1024, wahlen: ["l", "e"] });
      await zahnrad(pg); await pg.locator("[data-arbeit-waehlen]").click(); await pg.waitForSelector("[data-arbeit-pfad]", { timeout: 5000 }).catch(() => {});
      await zumOrdner(pg); await pg.locator("[data-nativ-ordner]").click();
      const m = await meldungNach(pg, /Zu wenig Speicher/, 20000);
      soll("D: zu wenig frei im Arbeitsordner → hält vor dem Block an, nennt frei und gebraucht", /Zu wenig Speicher im Arbeitsordner \(SD-Karte\/Family_Projekt_de\/Datei-Organizer-Arbeit\): frei 10 MB, für den nächsten Block gebraucht 50 MB\. 0 von 2/.test(m), m);
      await c.close(); }
    // Ein Arbeitsplatz (Klaus 03.12.2026): ein älterer Arbeitsordner außerhalb des Tresors → ruhiger Hinweis, „In den Tresor umziehen“:
    // kopieren, prüfen, erst dann umstellen; der alte Ordner bleibt.
    { const { c, pg, f } = await neueSeite({ mem: 4, kerne: 6, gross: 0, frei: 8 * 1024 ** 3, wahlen: ["l", "e", "t"], alt: true });
      await zahnrad(pg); await pg.locator("[data-arbeit-waehlen]").click(); await pg.waitForSelector("[data-arbeit-pfad]", { timeout: 5000 }).catch(() => {});
      soll("Umzug: älterer Arbeitsordner außerhalb → ruhiger Hinweis (keine rote Leiste) mit „In den Tresor umziehen“", await pg.locator("[data-arbeit-umziehen-hinweis]").count() === 1 && await pg.locator("[data-arbeit-umziehen]").count() === 1 && await pg.locator("[data-arbeit-fehlt-leiste]").count() === 0 && !(await pg.locator("[data-arbeit-umziehen-hinweis]").evaluate((e) => e.closest(".fehler, .warn, [role=alert]") !== null)));
      await zumOrdner(pg); await pg.locator("[data-nativ-ordner]").click(); await meldungNach(pg, /Dateien im Eingang/); await pg.waitForTimeout(2500);
      const alt = await pg.evaluate(() => JSON.parse(sessionStorage.getItem("fs")));
      const altNamen = Object.keys(alt).filter((k) => k.startsWith("Datei-Organizer-Arbeit/"));
      await pg.evaluate(() => { window.__opt.alt = false; });
      await zahnrad(pg); await pg.locator("[data-arbeit-umziehen]").click();
      const m = await meldungNach(pg, /Umgezogen|nicht|Kopie/, 15000);
      const neu = await pg.evaluate(() => JSON.parse(sessionStorage.getItem("fs")));
      // stand.json trägt die Zeit des letzten Speicherns (die App sichert vor dem Kopieren und danach am neuen Platz) – verglichen wird der Inhalt ohne Zeit.
      const ohneZeit = (t) => { try { const o = JSON.parse(t); if (o && typeof o === "object" && !Array.isArray(o)) delete o.zeit; return JSON.stringify(o); } catch { return t; } };
      soll("Umzug: alles in den Tresor kopiert und gleich (Family-Projekt/Datei-Organizer-Arbeit)", altNamen.length >= 3 && altNamen.every((k) => typeof neu["Family-Projekt/" + k] === "string" && ohneZeit(neu["Family-Projekt/" + k]) === ohneZeit(neu[k])), `${m} · ${altNamen.join(",")}`);
      soll("Umzug: der alte Ordner bleibt liegen (Liste unverändert)", altNamen.every((k) => typeof neu[k] === "string") && neu["Datei-Organizer-Arbeit/liste-0001.json"] === alt["Datei-Organizer-Arbeit/liste-0001.json"]);
      soll("Umzug: Meldung nennt geprüft und den alten Ordner, Arbeitsplatz zeigt den Tresor, Hinweis weg", /Umgezogen: \d+ Dateien kopiert und geprüft/.test(m) && /bleibt liegen/.test(m)
        && /Family-Projekt\/Datei-Organizer-Arbeit/.test(await pg.locator("[data-arbeit-pfad]").innerText().catch(() => "")) && await pg.locator("[data-arbeit-umziehen]").count() === 0, m);
      await pg.waitForTimeout(2500); await zumOrdner(pg); await pg.reload(); await pg.waitForFunction(() => /^2 /.test(document.querySelector('[data-zahl="gesamt"]')?.textContent || ""), null, { timeout: 8000 }).catch(() => {});
      soll("Umzug: nach Neustart kommt die Liste vom neuen Platz", (await pg.locator('[data-zahl="gesamt"]').innerText().catch(() => "")).startsWith("2 "), await pg.locator('[data-zahl="gesamt"]').innerText().catch((e) => e.message.slice(0, 80)));
      soll("Umzug: keine Fehler in der Seite", f.length === 0, f.slice(0, 3).join(" | "));
      await c.close(); }
  }
  // Foto / Scan (Klaus 17.11., nur Web-App): zwei Fotos über die Kamera-Eingabe → ein PDF, das die Texterkennung liest; Kopie in Downloads.
  { await page.setViewportSize({ width: 1280, height: 900 }); await page.goto(basis + "#ordner"); await page.waitForSelector("[data-scan-knopf]", { timeout: 5000 }).catch(() => {});
    const zahl = () => page.evaluate(() => Number(((document.querySelector("[data-ordner-pill]")?.textContent || "").match(/· (\d+)/) || [])[1] || 0));
    const davor = await zahl();
    const foto = async (zeilen) => Buffer.from(await page.evaluate(async (zeilen) => {
      const c = document.createElement("canvas"); c.width = 1400; c.height = 1900; const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000"; g.font = "bold 54px Arial";
      zeilen.forEach((z, i) => g.fillText(z, 60, 160 + i * 130));
      return (await new Promise((ok) => c.toBlob(ok, "image/png")).then((b) => b.arrayBuffer()).then((a) => btoa(String.fromCharCode(...new Uint8Array(a)))));
    }, zeilen), "base64");
    soll("Scan: Knopf „Foto / Scan“ mit Kamera-Eingabe (Bild, Rückkamera)", await page.locator("[data-scan-knopf]").count() === 1 && await page.locator("[data-kamera-eingabe]").getAttribute("capture") === "environment");
    await page.setInputFiles("[data-kamera-eingabe]", { name: "kamera1.png", mimeType: "image/png", buffer: await foto(["Stadtwerke Musterstadt GmbH", "Rechnung Nummer 5822", "Betrag zahlbar bis 20.12.2026"]) });
    await page.waitForSelector("[data-scan-seite]", { timeout: 10000 }).catch(() => {});
    await page.setInputFiles("[data-kamera-eingabe]", { name: "kamera2.png", mimeType: "image/png", buffer: await foto(["Seite zwei der Rechnung", "Zahlungsbedingungen und Hinweise"]) });
    await page.waitForFunction(() => document.querySelectorAll("[data-scan-seite]").length === 2, null, { timeout: 10000 }).catch(() => {});
    soll("Scan: zwei Seiten gesammelt, Bestand noch unverändert", await page.locator("[data-scan-seite]").count() === 2 && await zahl() === davor);
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 10000 }).catch(() => null), page.locator("[data-scan-fertig]").click()]);
    soll("Scan: Kopie als PDF auf das Gerät", /^Scan_\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d\.pdf$/.test(dl?.suggestedFilename() || ""), dl?.suggestedFilename());
    await page.waitForFunction((v) => Number(((document.querySelector("[data-ordner-pill]")?.textContent || "").match(/· (\d+)/) || [])[1] || 0) === v + 1, davor, { timeout: 120000 }).catch(() => {});
    await page.waitForTimeout(900);
    const st = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("zustand"); q.onsuccess = () => ok(q.result); }; r.onerror = () => ok(null); }));
    const sc = st?.dateien?.find((d) => /^Scan_.*\.pdf$/.test(d.name));
    soll("Scan: kommt als ein PDF zum Bestand dazu, Texterkennung liest beide Seiten", await zahl() === davor + 1 && /Rechnung/i.test(sc?.volltext || "") && /Seite zwei/i.test(sc?.volltext || "") && await page.locator("[data-scan]").count() === 0, `${davor} → ${await zahl()} · ${JSON.stringify((sc?.volltext || "").slice(0, 120))}`);
    // Eine Seite bleibt ein Bild; „Verwerfen“ nimmt nichts in den Bestand.
    await page.setInputFiles("[data-kamera-eingabe]", { name: "kamera3.png", mimeType: "image/png", buffer: await foto(["Kassenbon Markt Muster", "Summe 12,34 EUR"]) });
    await page.waitForSelector("[data-scan-seite]", { timeout: 10000 }).catch(() => {});
    await page.locator("[data-scan-verwerfen]").click();
    soll("Scan: Verwerfen lässt den Bestand, wie er ist", await page.locator("[data-scan]").count() === 0 && await zahl() === davor + 1);
    // Scans in den Unterordner „Scans“ (Klaus 17.11.): mit „Ordner am PC“ wird der Scan dorthin geschrieben, ohne Kopie in Downloads.
    await page.evaluate(async () => {
      const w = await navigator.storage.getDirectory(); try { await w.removeEntry("Belege", { recursive: true }); } catch { /* neu */ }
      const o = await w.getDirectoryHandle("Belege", { create: true });
      const f = await (await o.getFileHandle("notiz.txt", { create: true })).createWritable(); await f.write("Notiz zum Einkauf am 3.11.2026"); await f.close();
      window.showDirectoryPicker = async () => o;
    });
    await page.locator("[data-pc-ordner]").click();
    await page.waitForFunction(() => /Ordner: Belege/.test(document.querySelector("[data-ordner-pfad]")?.textContent || ""), null, { timeout: 20000 }).catch(() => {});
    await page.setInputFiles("[data-kamera-eingabe]", { name: "kamera4.png", mimeType: "image/png", buffer: await foto(["Kassenbon Markt Muster", "Summe 12,34 EUR"]) });
    await page.waitForSelector("[data-scan-seite]", { timeout: 10000 }).catch(() => {});
    soll("Scans-Ordner: der Kasten nennt das Ziel statt „Kopie speichern“", (await page.locator("[data-scan-ziel]").textContent().catch(() => "") || "").trim() === "Belege/Scans" && await page.locator("[data-scan-kopie]").count() === 0);
    const [dl2] = await Promise.all([page.waitForEvent("download", { timeout: 4000 }).catch(() => null), page.locator("[data-scan-fertig]").click()]);
    await page.waitForFunction(() => /Scan gespeichert/.test(document.querySelector("[data-meldung]")?.textContent || document.body.textContent || ""), null, { timeout: 120000 }).catch(() => {});
    await page.waitForTimeout(900);
    const imOrdner = await page.evaluate(async () => { const a = []; try { const d = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("Belege")).getDirectoryHandle("Scans"); for await (const e of d.values()) a.push(`${e.name}:${(await e.getFile()).size > 1000}`); } catch { /* fehlt */ } return a; });
    const st2 = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("zustand"); q.onsuccess = () => ok(q.result); }; r.onerror = () => ok(null); }));
    const sc2 = st2?.dateien?.find((d) => /^Scans\/Scan_.*\.jpg$/.test(d.pfad));
    soll("Scans-Ordner: der Scan liegt als JPG in „Belege/Scans“, ohne Download", imOrdner.length === 1 && /^Scan_\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d\.jpg:true$/.test(imOrdner[0]) && !dl2, `${JSON.stringify(imOrdner)} · Download ${dl2?.suggestedFilename() || "keiner"}`);
    soll("Scans-Ordner: steht mit dem Pfad „Scans/…“ im Bestand neben der Datei des Ordners, Text gelesen; der frühere Scan bleibt (0.4.50: ein Ordner legt dazu)", !!sc2 && st2.dateien.length === 3 && st2.dateien.some((d) => d.pfad === "notiz.txt") && st2.dateien.some((d) => /^Scan_.*\.pdf$/.test(d.pfad)) && /Kassenbon/i.test(sc2.volltext || ""), `${st2?.dateien?.map((d) => d.pfad).join(", ")} · ${JSON.stringify((sc2?.volltext || "").slice(0, 80))}`);
  }
  // Erstinstallation (Klaus 17.11.): bietet der Browser die Installation an, steht neben der Fassung der Knopf „Installieren“.
  { await page.setViewportSize({ width: 1280, height: 900 }); await page.goto(basis + "#ordner"); await page.waitForSelector("[data-fassung-knopf]");
    const ohne = await page.locator("[data-installieren]").count();
    await page.evaluate(() => { window.__inst = 0; const e = new Event("beforeinstallprompt", { cancelable: true }); e.prompt = async () => { window.__inst++; }; e.userChoice = Promise.resolve({ outcome: "accepted" }); window.dispatchEvent(e); });
    await page.waitForSelector("[data-installieren]", { timeout: 3000 }).catch(() => {});
    const da = await page.locator("[data-fassung-platz] [data-installieren]").isVisible().catch(() => false);
    if (da) await page.locator("[data-installieren]").click();
    await page.waitForFunction(() => !document.querySelector("[data-installieren]"), null, { timeout: 3000 }).catch(() => {});
    soll("Installieren: Knopf nur mit Angebot des Browsers, Tipp öffnet die Installation, danach ist er weg", ohne === 0 && da && await page.evaluate(() => window.__inst) === 1 && await page.locator("[data-installieren]").count() === 0, `ohne=${ohne} da=${da}`);
  }
  { // Im Rahmen einer anderen App (src/rahmen.ts): kein eigener Service Worker, direkte Übergabe von Index und Originalen.
    console.log("Im Rahmen (Übergabe an die Hülle)");
    const rctx = await browser.newContext({ viewport: { width: 1100, height: 800 } });
    await rctx.addInitScript(() => { window.__paket = null; window.DO_RAHMEN = { name: "Private Akte", uebergeben: async (p) => { window.__paket = { ordner: p.ordner, n: p.dateien.length, datei: p.dateien[0]?.datei instanceof File, groesse: p.dateien[0]?.datei.size, pfad: p.dateien[0]?.pfad, index: JSON.parse(p.index), fehlen: p.fehlen.length }; return { ok: true }; } }; });
    const rp = await rctx.newPage(); const rf = []; rp.on("pageerror", (e) => rf.push(String(e)));
    await rp.goto(basis);
    await rp.locator("[data-testordner]").click();
    await rp.waitForFunction(() => /\d+ (Dateien|sortiert)/.test(document.body.innerText) && !document.querySelector("[data-ladebalken]"), null, { timeout: 60000 }).catch(() => {});
    await rp.waitForTimeout(800);
    await rp.evaluate(() => { location.hash = "akte"; });
    await rp.waitForSelector("[data-uebergeben]", { timeout: 5000 }).catch(() => {});
    soll("Rahmen: Knopf „An die Private Akte übergeben“", ((await rp.locator("[data-uebergeben]").innerText().catch(() => "")) || "").includes("Private Akte"));
    soll("Rahmen: kein „Sortierung speichern“ (Klaus 30.11.: die direkte Übergabe genügt), Haken „Erkannten Text“ an der Übergabe", (await rp.locator("[data-index], [data-index-sichern]").count()) === 0 && (await rp.locator("[data-uebergabe] [data-mit-text]").count()) === 1);
    await rp.locator("[data-uebergeben]").click().catch(() => {});
    await rp.waitForFunction(() => window.__paket, null, { timeout: 30000 }).catch(() => {});
    const pk = await rp.evaluate(() => window.__paket);
    const frei = pk ? pk.index.dateien.filter((d) => d.pruefstand === "frei").length : -1;
    soll("Rahmen: Übergabe trägt Index und die freien Originale als Dateien", !!pk && pk.datei && pk.groesse > 0 && pk.index.format === "datei-organizer-index" && pk.n + pk.fehlen === frei && pk.n > 50, pk ? `n=${pk.n} frei=${frei} fehlen=${pk.fehlen}` : "kein Paket");
    soll("Rahmen: Meldung nach der Übergabe", ((await rp.locator("[data-uebergabe] [data-meldung]").innerText().catch(() => "")) || "").includes("übergeben"));
    soll("Rahmen: kein eigener Service Worker", (await rp.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)) === 0);
    await rp.evaluate(() => { location.hash = "ordner"; }); await rp.waitForTimeout(300);
    soll("Rahmen: keine Leiste „Erste Schritte“, keine Backup-Frage (die Hülle hat ihren eigenen Streifen)", (await rp.locator("[data-einrichten], [data-einst-backup]").count()) === 0 && await rp.evaluate(() => typeof window.__doAmAnfang) === "undefined");
    { // Klaus 02.12.2026 (Plan Private Akte P13): im Rahmen heißt der Knopf nach dem Sortieren wie die Akte
      rp.on("dialog", (d) => d.accept().catch(() => {}));
      await rp.evaluate(() => { location.hash = "sortieren"; });
      for (let i = 0; i < 8; i++) { if (await rp.locator("[data-alle-uebernehmen]").count()) { await rp.locator("[data-alle-uebernehmen]").click().catch(() => {}); await rp.waitForTimeout(300); } const ds = rp.locator("[data-durchsieben]"); if (await ds.count() && await ds.isEnabled()) { await ds.click().catch(() => {}); await rp.waitForTimeout(400); } else if (!(await rp.locator("[data-alle-uebernehmen]").count())) break; }
      // 0.4.42 (A2' ⑤): statt „Weiter zur …“ EIN Abschluss-Knopf, der die Akte beim Namen nennt
      const w = await rp.locator("[data-abschluss-knopf]").first().getAttribute("aria-label").catch(() => "") || "";
      soll("Rahmen: nach dem Sortieren nennt der Abschluss-Knopf die Private Akte, nicht die Familienakte", /Private Akte/.test(w) && !/Familienakte/.test(w), w || "kein Knopf");
    }
    soll("Rahmen: keine Fehler in der Konsole", rf.length === 0, rf.slice(0, 2).join(" | "));
    await rctx.close();
    soll("Ohne Rahmen: kein Übergabe-Knopf", await page.evaluate(() => { location.hash = "akte"; return new Promise((ok) => setTimeout(() => ok(!document.querySelector("[data-uebergeben]")), 300)); }));
  }
  { // 0.4.19 (Klaus 18.11.2026): eigenständige Web-App – „An die Private Akte“ (öffnet sie, Übergabe als Nachricht) und „An die Familienakte“ (Sortierung in den Ordner)
    console.log("Eigenständig: an die Private Akte, an die Familienakte");
    const ectx = await browser.newContext({ viewport: { width: 1100, height: 800 } });
    // Die Private Akte ist hier gestellt: sie meldet sich bereit und bestätigt, was ankommt (dieselben Nachrichten wie die echte).
    await ectx.route(/\/Private-Akte\//, (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><script>let n=0;const t=setInterval(()=>{opener&&opener.postMessage({typ:"pa-empfang-bereit"},location.origin)},300);addEventListener("message",e=>{if(e.source!==opener||e.data.typ!=="pa-organizer-uebergabe")return;clearInterval(t);n=e.data.dateien.filter(x=>x.datei instanceof File).length;document.title="erhalten "+n;opener.postMessage({typ:"pa-organizer-angenommen",id:e.data.id,ok:n>0,text:n+" Dateien liegen zur Auswahl in der Privaten Akte bereit."},location.origin)})</script>` }));
    const ep = await ectx.newPage(); const ef = []; ep.on("pageerror", (e) => ef.push(String(e)));
    await ep.goto(basis); await ep.locator("[data-testordner]").click();
    await ep.waitForFunction(() => /\d+ (Dateien|sortiert)/.test(document.body.innerText) && !document.querySelector("[data-ladebalken]"), null, { timeout: 60000 }).catch(() => {});
    await ep.waitForTimeout(800); await ep.evaluate(() => { location.hash = "akte"; }); await ep.waitForSelector("[data-uebergeben-akte]", { timeout: 5000 }).catch(() => {});
    soll("Web-App eigenständig: oben „An die Private Akte“, kein „An die Familienakte“ (gibt es nur in APK/Windows)", (await ep.locator("[data-uebergeben-akte]").count()) === 1 && (await ep.locator("[data-uebergeben-familienakte]").count()) === 0 && (await ep.locator("[data-uebergeben]").count()) === 0);
    const [akte] = await Promise.all([ectx.waitForEvent("page"), ep.locator("[data-uebergeben-akte]").click()]);
    await ep.waitForFunction(() => /bereit/.test(document.querySelector("[data-uebergabe-web] [data-meldung]")?.innerText || ""), null, { timeout: 60000 }).catch(() => {});
    soll("„An die Private Akte“ öffnet sie und übergibt die Dateien (Nachricht zwischen den Fenstern)", /\/Private-Akte\/\?empfang=organizer/.test(akte.url()) && /erhalten [1-9]\d+/.test(await akte.title()), `${akte.url()} · ${await akte.title()}`);
    await akte.close();
    soll("Eigenständig: keine Fehler in der Seite", ef.length === 0, ef.slice(0, 2).join(" | "));
    await ectx.close();
  }
  { // 0.4.15 (Klaus 18.11.2026, nach dem Test am Tablet): schmale Ansicht 390 px – alles übernehmen, flache Zeilen, Seitenleiste, Kopf.
    console.log("0.4.15: schmale Ansicht (390 px)");
    const sctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const sp = await sctx.newPage(); const sf = [], fragen = [];
    sp.on("pageerror", (e) => sf.push(String(e))); sp.on("console", (m) => { if (m.type() === "error" && !TESS_INFO.test(m.text())) sf.push(m.text()); });
    sp.on("dialog", (d) => { fragen.push(d.message()); void d.accept(); });
    await sp.goto(basis);
    await sp.locator("[data-testordner]").click();
    await sp.waitForFunction(() => /Dateien im Eingang/.test(document.querySelector("[data-meldung]")?.textContent || ""), null, { timeout: 120000 });
    const kopfHoch = await sp.evaluate(() => document.querySelector(".site-header").getBoundingClientRect().height);
    soll("Kopf schmal ohne Rahmen: höchstens zwei Zeilen", kopfHoch <= 125 && await sp.locator(".site-header .main-navigation").isVisible(), `${kopfHoch}px`);
    const hoehen = (sel) => sp.evaluate((q) => [...document.querySelectorAll(q)].map((e) => Math.round(e.getBoundingClientRect().height)), sel);
    const inZeile = (zeile, knopf) => sp.evaluate(([z, k]) => [...document.querySelectorAll(z)].every((e) => { const r = e.getBoundingClientRect(), b = e.querySelector(k)?.getBoundingClientRect(); return !!b && b.width > 0 && b.top >= r.top - 1 && b.bottom <= r.bottom + 1 && b.left > r.left + r.width / 2; }), [zeile, knopf]);
    const offenZahl = async () => Number(await sp.locator("[data-pruefliste] .card-heading .badge.pruefen").innerText());
    await sp.evaluate(() => { location.hash = "sortieren"; });
    await sp.locator("[data-durchsieben]").click(); await sp.waitForTimeout(200); await sp.waitForFunction(() => !document.querySelector("[data-durchsieben][aria-busy]"), null, { timeout: 10000 }).catch(() => {});
    const offen1 = await offenZahl();
    soll("Prüfliste: Haken „Alle auswählen“ und Knopf „Alle übernehmen“ stehen darüber", offen1 > 1 && await sp.locator("[data-pruef-leiste] [data-pruef-alle]").isVisible() && (await sp.locator("[data-alle-uebernehmen]").getAttribute("aria-label")) === "Alle übernehmen", `offen ${offen1}`);
    { const h = await hoehen("[data-pruef]"); soll("Prüfliste schmal: Zeilen höchstens 64 px hoch, Knöpfe rechts in der Zeile", h.length > 0 && Math.max(...h) <= 64 && await inZeile("[data-pruef]", "[data-auge]") && await inZeile("[data-pruef]", "[data-korrigieren]"), `höchste ${Math.max(...h)}px von ${h.length}`); }
    // eine einzelne Zeile über den Haken
    const pfad1 = await sp.locator("[data-pruef]").first().getAttribute("data-pruef"), feld1 = await sp.locator("[data-pruef]").first().locator(".grund").first().innerText();
    await sp.locator("[data-pruef]").first().locator("[data-pruef-wahl]").check();
    soll("Prüfliste: mit einem Haken heißt der Knopf „Auswahl übernehmen (1)“", (await sp.locator("[data-alle-uebernehmen]").getAttribute("aria-label")) === "Auswahl übernehmen (1)");
    await sp.locator("[data-alle-uebernehmen]").click(); await sp.waitForTimeout(150);
    const z1 = sp.locator(`[data-pruef="${pfad1}"]`);
    soll("… und übernimmt nur diese Datei (ohne Rückfrage)", fragen.length === 0 && await offenZahl() < offen1 && await offenZahl() >= offen1 - 12 && (await z1.count() === 0 || await z1.locator(".grund").first().innerText() !== feld1), `offen ${await offenZahl()} statt ${offen1}`);
    // Papierkorb an der Zeile (Klaus 20.11., Bild vom Tablet: „Löschfunktion einzelner Dateien“) – nimmt nur diese Datei aus dem Organizer
    { const z = sp.locator("[data-pruef]").first(), p = await z.getAttribute("data-pruef"), vorher = await offenZahl(), alle = await sp.evaluate(() => document.querySelectorAll("[data-pruef]").length);
      await z.locator("[data-pruef-papierkorb]").click(); await sp.waitForTimeout(150);
      soll("Prüfliste: Papierkorb an der Zeile nimmt nach Rückfrage nur diese Datei heraus", fragen.some((f) => f.includes("aus dem Organizer nehmen")) && await sp.locator(`[data-pruef="${p}"]`).count() === 0 && await offenZahl() === vorher - 1 && await sp.locator("[data-pruef]").count() === alle - 1, `offen ${await offenZahl()} statt ${vorher - 1}`); fragen.length = 0; }
    // Anderes Feld ändern (Klaus 20.11.: „Betrifft: Forschung“ übernommen, die Zeile blieb – offen war der Absender): Meldung sagt beides
    { const z = sp.locator("[data-pruef]").first(), offen = (await z.locator(".grund").first().innerText()).split(":")[0].trim();
      await z.locator("[data-korrigieren]").click(); const wahl = z.locator("[data-feld-wahl]");
      const ander = await wahl.evaluate((s, o) => { const c = [...s.querySelectorAll("[data-feld-chip]")]; return (c.find((x) => x.textContent !== o && x.dataset.feldChip === "betrifft") || c.find((x) => x.textContent !== o && !["datum", "frist"].includes(x.dataset.feldChip)))?.dataset.feldChip; }, offen);
      await wahl.locator(`[data-feld-chip="${ander}"]`).click(); const w = z.locator("[data-wert]"); if (await w.evaluate((e) => e.tagName) === "SELECT") await w.selectOption({ index: 1 }); else await w.fill("Forschung");
      await z.locator("[data-uebernehmen]").click(); await sp.waitForTimeout(150);
      const m = await sp.locator("[data-meldung]").first().innerText();
      soll("Prüfliste: anderes Feld übernommen – Meldung nennt den Wert und was noch offen ist", /übernommen\. Noch offen: /.test(m) && m.includes(offen), m); }
    await sp.locator("[data-pruef-alle]").check();
    soll("Prüfliste: „Alle auswählen“ setzt die Haken aller Zeilen", await sp.locator("[data-pruef-wahl]:not(:checked)").count() === 0 && (await sp.locator("[data-alle-uebernehmen]").getAttribute("aria-label")) === "Alle übernehmen");
    // alles übernehmen, Sieb für Sieb, bis nichts mehr offen ist
    let rundenA = 0, hand = 1; // 1: das andere Feld oben ist eine Änderung von Hand
    while (rundenA++ < 30) {
      if (await sp.locator("[data-pruef]").count()) {
        if (await sp.locator("[data-pruef] [data-stimmt]").count()) { await sp.locator("[data-alle-uebernehmen]").click(); await sp.waitForTimeout(150); }
        else { // ohne Vorschlag bleibt die Datei offen: von Hand
          const z = sp.locator("[data-pruef]").first(); await z.locator("[data-korrigieren]").click(); const w = z.locator("[data-wert]");
          if (await w.evaluate((e) => e.tagName) === "SELECT") await w.selectOption({ index: 1 }); else await w.fill("2026-11-01"); await z.locator("[data-uebernehmen]").click(); hand++; }
        continue;
      }
      if (await sp.locator("[data-durchsieben]").isEnabled()) { await sp.locator("[data-durchsieben]").click(); await sp.waitForTimeout(150); await sp.waitForFunction(() => !document.querySelector("[data-durchsieben][aria-busy]"), null, { timeout: 10000 }).catch(() => {}); } else break;
    }
    soll("„Alle übernehmen“ (mit Rückfrage) bringt den Ordner ganz durch die Siebe", await sp.locator("[data-nichts-offen]").count() === 1 && !(await sp.locator("[data-durchsieben]").isEnabled()) && fragen.some((f) => f.includes("den Vorschlag übernehmen")) && (await sp.locator("[data-meldung]").first().innerText()).length > 0, `Runden ${rundenA}, von Hand ${hand}, Fragen ${fragen.length}`);
    { const h = await hoehen("[data-sicher]"); soll("Grüne Liste schmal: Zeilen höchstens 64 px hoch, Auge/Stift/Papierkorb rechts in der Zeile", h.length > 0 && Math.max(...h) <= 64 && await inZeile("[data-sicher]", "[data-auge]") && await inZeile("[data-sicher]", "[data-papierkorb]"), `höchste ${Math.max(...h)}px`); }

    // Verlauf: alles Übernommene steht als Bestätigung da; löschen lässt das Gelernte stehen, auch bei einem späteren Rückgängig.
    await sp.evaluate(() => { location.hash = "verlauf"; }); await sp.waitForSelector("[data-verlauf-eintrag]");
    const vUeber = await sp.locator("[data-verlauf] li").count();
    soll("Verlauf: das auf einmal Übernommene steht als Bestätigung im Verlauf", vUeber > offen1 && (await sp.locator("[data-verlauf-eintrag]").allInnerTexts()).filter((t) => t.includes("bestätigt:")).length === vUeber - hand, `${vUeber} Einträge, von Hand ${hand}`);
    // Lernen: bei zwei Dateien mit Absender den Bereich ändern (daraus entstehen Regeln), danach bei einer dritten „Betrifft“ (keine Regel).
    await sp.evaluate(() => { location.hash = "finden"; }); await sp.waitForSelector("[data-datei]");
    const stiftAn = async (nr, feld, wert) => {
      const zeile = sp.locator(".dateiliste > li").filter({ has: sp.locator("[data-datei] strong", { hasText: " · " }) }).nth(nr);
      await zeile.locator("[data-stift]").click(); const f = zeile.locator("[data-feld-aendern]"); await f.locator(`[data-feld-chip="${feld}"]`).click();
      const w = f.locator("[data-wert]");
      if (wert) await w.fill(wert); else { await w.selectOption({ index: 4 }); if (await f.locator("[data-uebernehmen]").isDisabled()) await w.selectOption({ index: 5 }); }
      await f.locator("[data-uebernehmen]").click(); await sp.waitForTimeout(120);
    };
    await stiftAn(0, "kategorie"); await stiftAn(8, "kategorie"); await stiftAn(3, "betrifft", "Probe-Person");
    await sp.evaluate(() => { location.hash = "verlauf"; }); await sp.waitForSelector("[data-verlauf-eintrag]");
    const vAlle = await sp.locator("[data-verlauf] li").count(), regelZahl = await regelnAnzahl(sp), regelText = await regelnText(sp);
    soll("Verlauf: aus den geänderten Bereichen ist gelernt", vAlle === vUeber + 3 && regelZahl >= 1, `${vAlle} Einträge, ${regelZahl} Regeln`);
    fragen.length = 0;
    await sp.locator("[data-verlauf-alle]").check(); await sp.locator("[data-verlauf-eintrag]").first().locator("[data-verlauf-wahl]").uncheck();
    await sp.locator("[data-verlauf-loeschen]").click(); await sp.waitForTimeout(200);
    soll("Verlauf: alle bis auf einen gelöscht (mit Rückfrage) – das Gelernte unverändert", await sp.locator("[data-verlauf] li").count() === 1 && await regelnText(sp) === regelText && fragen.length === 1 && fragen[0].includes("aus dem Verlauf löschen") && fragen[0].includes("Gelernte bleibt"), `${await sp.locator("[data-verlauf] li").count()} Einträge, ${await regelnAnzahl(sp)} Regeln`);
    await sp.locator("[data-verlauf-eintrag]").first().locator("[data-verlauf-wahl]").check(); await sp.locator("[data-rueckgaengig]").click(); await sp.waitForTimeout(200);
    soll("Verlauf: Rückgängig des letzten Eintrags (ohne Rückfrage) – was aus den gelöschten Einträgen gelernt wurde, bleibt", fragen.length === 1 && await sp.locator("[data-verlauf] li").count() === 0 && await regelnText(sp) === regelText, `${await regelnAnzahl(sp)} von ${regelZahl} Regeln`);
    await sp.evaluate(() => { location.hash = "sortieren"; }); await sp.waitForTimeout(150);
    // 0.4.45 (HS4/Klaus 17.12.): eine offene Person macht die Datei nicht mehr „unsicher“ – sie steht mit „Person?“ an der Zeile
    soll("… die Person ist wieder offen: Hinweis „Person?“ an der Zeile, nicht bei „bitte prüfen“", await sp.locator('[data-offen-feld="betrifft"]').count() >= 1 && await sp.locator("[data-pruef]").count() === 0);
    // mehrere Schritte zurück: nur nach Rückfrage
    if (await sp.locator("[data-pruef-alle]").count()) { await sp.locator("[data-pruef-alle]").check(); await sp.locator("[data-alle-uebernehmen]").click(); await sp.waitForTimeout(150); }
    for (let i = 0; i < 2 && await sp.locator("[data-pruef] [data-stimmt]").count(); i++) { await sp.locator("[data-pruef] [data-stimmt]").first().click(); await sp.waitForTimeout(100); }
    await sp.evaluate(() => { location.hash = "finden"; }); await sp.waitForSelector("[data-datei]");
    const dz = sp.locator("[data-datei]").first(); await dz.locator("xpath=..").locator("[data-stift]").click();
    const fa = sp.locator("[data-feld-aendern]").first(); await fa.locator(`[data-feld-chip="betrifft"]`).click();
    soll("Stift: „Was ändern?“ steht sichtbar da, „Person (betrifft)“ ist wählbar", /Was ändern\?/.test(await fa.innerText()) && (await fa.locator("[data-feld-chip]").allInnerTexts()).some((t) => t.startsWith("Person (betrifft)"))); await fa.locator("[data-wert]").fill("Zweite Person"); await fa.locator("[data-uebernehmen]").click();
    await fa.waitFor({ state: "detached" }).catch(() => {});
    await dz.locator("xpath=..").locator("[data-stift]").click(); const fb = sp.locator("[data-feld-aendern]").first(); await fb.locator(`[data-feld-chip="absender"]`).click(); await fb.locator("[data-wert]").fill("Probe-Absender GmbH"); await fb.locator("[data-uebernehmen]").click();
    await sp.evaluate(() => { location.hash = "verlauf"; }); await sp.waitForSelector("[data-verlauf-eintrag]");
    const vVor = await sp.locator("[data-verlauf] li").count(); fragen.length = 0;
    await sp.locator("[data-verlauf-alle]").check(); await sp.locator("[data-rueckgaengig]").click(); await sp.waitForTimeout(200);
    soll("Verlauf: mehrere Schritte rückgängig nur nach Rückfrage, die den Unterschied zum Löschen nennt", vVor >= 2 && fragen.length === 1 && fragen[0].includes(`${vVor} Schritte rückgängig`) && fragen[0].includes("Aus Verlauf löschen") && await sp.locator("[data-verlauf] li").count() === 0, `${vVor} Einträge, Fragen: ${fragen.length}`);

    // Finden: „Sortieren“ statt „Sicht“, flache Zeilen
    await sp.evaluate(() => { location.hash = "finden"; }); await sp.waitForSelector("[data-datei]");
    const wahlText = await sp.locator(".sicht-wahl").innerText(), opt = await sp.locator("[data-sicht] option").allInnerTexts();
    soll("Finden: das Auswahlfeld heißt „Sortieren“, nicht mehr „Sicht“; Bereich, Absender und Nummern sind dabei", (await sp.locator("[data-sicht-wort]").innerText()).trim() === "Sortieren" && !/\bSicht\b/.test(wahlText) && opt.some((o) => o.includes("Bereich")) && opt.some((o) => o === "Absender") && opt.some((o) => o.startsWith("Nummern")), wahlText.slice(0, 40));
    { const h = await hoehen(".dateiliste > li"), sichtbar = await sp.evaluate(() => { const l = [...document.querySelectorAll(".dateiliste > li")], t0 = l[0].getBoundingClientRect().top; return l.filter((e) => e.getBoundingClientRect().bottom <= t0 + 600).length; });
      const eineZeile = await sp.evaluate(() => [...document.querySelectorAll("[data-datei] strong")].every((e) => e.getBoundingClientRect().height <= 24 && getComputedStyle(e).textOverflow === "ellipsis"));
      soll("Finden schmal: Zeilen höchstens 64 px hoch, Name einzeilig, Auge/Stift/Papierkorb rechts in der Zeile", h.length > 5 && Math.max(...h) <= 64 && eineZeile && await inZeile(".datei-zeile-mit", "[data-auge]") && await inZeile(".datei-zeile-mit", "[data-stift]") && await inZeile(".datei-zeile-mit", "[data-papierkorb]"), `höchste ${Math.max(...h)}px`);
      soll("Finden schmal: mindestens 10 Zeilen auf 600 px Höhe (vorher rund 5)", sichtbar >= 10, `${sichtbar} Zeilen`); }
    soll("Schmal: kein seitliches Scrollen in Finden", await sp.evaluate(() => document.documentElement.scrollWidth) <= 391);

    // Seitenleiste
    const griff = sp.locator("[data-leiste-griff]");
    const lage = async () => sp.evaluate(() => { const e = document.querySelector("[data-leiste-griff]"), r = e.getBoundingClientRect(); return { b: Math.round(r.width), h: Math.round(r.height), rechts: Math.round(innerWidth - r.right), mitte: Math.round(r.top + r.height / 2 - innerHeight / 2), fest: getComputedStyle(e.parentElement).position, links: getComputedStyle(e).borderTopLeftRadius, rr: getComputedStyle(e).borderTopRightRadius }; });
    // 0.4.47: der Griff wird bei Maus-Nähe (≈ 40 px) größer – die Ruhegröße erst messen, wenn die Maus weit weg steht (vorher lag sie vom letzten Tipp evtl. in der Nähe)
    await sp.mouse.move(10, 10); await sp.waitForTimeout(250);
    const l1 = await lage(); await sp.evaluate(() => window.scrollTo(0, 600)); await sp.waitForTimeout(500); const l2 = await lage();
    soll("Seitenleiste: Griff 18 × 76 px am rechten Rand, mittig, fest (wandert nicht mit), links abgerundet", l1.b === 18 && l1.h === 76 && l1.rechts === 0 && Math.abs(l1.mitte) <= 1 && l1.fest === "fixed" && l2.mitte === l1.mitte && l1.links === "12px" && l1.rr === "0px", JSON.stringify(l1));
    { const r = await griff.boundingBox(); await sp.mouse.move(r.x - 30, r.y + r.height / 2); await sp.waitForTimeout(250); const n = await lage();
      await sp.mouse.move(10, 10); await sp.waitForTimeout(250); const z = await lage();
      soll("Seitenleiste: Griff bei Maus-Nähe 27 × 114 px, danach wieder 18 × 76 px", n.b === 27 && n.h === 114 && n.rechts === 0 && z.b === 18 && z.h === 76, JSON.stringify({ n, z })); }
    await griff.click();
    const worte = await sp.locator(".seitenleiste-knoepfe [data-leiste]").allInnerTexts();
    soll("Seitenleiste: Knöpfe mit Symbol und Wort – nach oben, nach unten, zurück und die sechs Seiten", ["Nach oben", "Nach unten", "Zurück", "Ordner", "Sortieren", "Finden", "Verlauf", "Familienakte", "Hilfe"].every((w) => worte.map((x) => x.trim()).includes(w)) && await sp.locator(".seitenleiste-knoepfe [data-leiste] svg").count() === worte.length, worte.join(","));
    soll("Seitenleiste: nennt die Fassung", (await sp.locator("[data-leiste-fassung]").innerText()).trim() === `V ${FASSUNG}`);
    await sp.locator("[data-leiste=oben]").click(); await sp.waitForFunction(() => scrollY === 0, null, { timeout: 6000 }).catch(() => {});
    soll("Seitenleiste: „Nach oben“ rollt an den Anfang und klappt zu", await sp.evaluate(() => scrollY) === 0 && await sp.locator("[data-seitenleiste=zu]").count() === 1);
    await griff.click(); await sp.locator("[data-leiste=unten]").click(); await sp.waitForFunction(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2, null, { timeout: 6000 }).catch(() => {});
    soll("Seitenleiste: „Nach unten“ rollt ans Ende", await sp.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2));
    await griff.click(); await sp.locator("[data-leiste=hilfe]").click(); await sp.waitForTimeout(150);
    soll("Seitenleiste: Seite wählen wechselt die Seite und klappt zu", await sp.evaluate(() => location.hash) === "#hilfe" && await sp.locator("[data-seitenleiste=zu]").count() === 1 && await sp.locator("[data-nav=hilfe][aria-current=page]").count() === 1);
    await griff.click(); await sp.locator("[data-leiste=zurueck]").click(); await sp.waitForTimeout(300);
    soll("Seitenleiste: „Zurück“ geht eine Seite zurück", await sp.evaluate(() => location.hash) === "#finden" && await sp.locator("[data-nav=finden][aria-current=page]").count() === 1);
    await griff.click(); await sp.keyboard.press("Escape");
    const escZu = await sp.locator("[data-seitenleiste=zu]").count() === 1;
    await griff.click(); await sp.mouse.click(60, 400); await sp.waitForTimeout(100);
    soll("Seitenleiste: Esc und ein Tipp daneben schließen", escZu && await sp.locator("[data-seitenleiste=zu]").count() === 1);
    await sp.setViewportSize({ width: 1280, height: 900 }); await sp.waitForTimeout(100);
    soll("Seitenleiste: am breiten Monitor nicht zu sehen", !(await griff.isVisible()));
    soll("0.4.15 schmal: keine Fehler in der Konsole", sf.length === 0, sf.slice(0, 2).join(" | "));
    await sctx.close();

    // Kopf im Rahmen einer anderen App: eine Zeile (die Hülle hat schon ihre Titelzeile) – schmal und am Tablet.
    for (const breit of [390, 820]) {
      const kctx = await browser.newContext({ viewport: { width: breit, height: 800 } });
      await kctx.addInitScript(() => { window.DO_RAHMEN = { name: "Private Akte", uebergeben: async () => ({ ok: true }) }; });
      const kp = await kctx.newPage(); await kp.goto(basis); await kp.waitForSelector(breit === 390 ? "[data-nav-auf]" : "[data-nav=ordner]");
      if (breit === 390) { // 0.4.17: im Rahmen am Handy ist die Leiste oben ab Werk zu – nur der kleine Pfeil, die Seiten stehen in der Seitenleiste
        soll("Im Rahmen schmal: Leiste oben ab Werk eingeklappt, nur der Pfeil (kein Platz verschenkt)", !(await kp.locator(".main-navigation").isVisible()) && await kp.locator("[data-nav-auf]").isVisible() && (await kp.locator("[data-nav-auf]").evaluate((e) => getComputedStyle(e).backgroundColor)) === "rgba(0, 0, 0, 0)" && (await kp.locator(".site-header").evaluate((e) => e.getBoundingClientRect().height)) < 12);
        await kp.locator("[data-leiste-griff]").click(); await kp.locator("[data-leiste=finden]").click(); soll("Im Rahmen schmal: die Seiten gehen über die Seitenleiste", await kp.evaluate(() => location.hash === "#finden"));
        await kp.locator("[data-nav-auf]").click(); await kp.waitForSelector("[data-nav=ordner]"); soll("Pfeil holt die Leiste zurück", await kp.locator(".main-navigation").isVisible());
        await kp.locator("[data-nav=ordner]").click(); }
      const m = await kp.evaluate(() => { const k = document.querySelector(".site-header").getBoundingClientRect(), n = document.querySelector(".main-navigation").getBoundingClientRect(), p = document.querySelector("[data-mehr-knopf]").getBoundingClientRect(); return { hoch: Math.round(k.height), eineZeile: p.top >= n.top - 1 && p.bottom <= n.bottom + 1 && p.left >= n.right - 1, marke: !!document.querySelector(".marke")?.getClientRects().length }; });
      await kp.locator("[data-mehr-knopf]").click();
      const auf = await kp.locator("[data-kopf-knoepfe] [data-aktualisieren]").isVisible() && await kp.locator("[data-kopf-knoepfe] [data-drucken]").isVisible();
      await kp.locator("[data-kopf-knoepfe] [data-landkarte-knopf]").click(); await kp.waitForTimeout(100);
      soll(`Im Rahmen (${breit} px): Kopf eine Zeile – Leiste der Seiten, rechts der Pfeil mit den runden Knöpfen; kein Name`, m.hoch <= 52 && m.eineZeile && !m.marke && await kp.locator(".main-navigation [data-nav]").count() === 6 && auf && await kp.evaluate(() => location.hash) === "#landkarte" && !(await kp.locator("[data-kopf-knoepfe]").isVisible()), JSON.stringify(m) + ` auf=${auf}`);
      if (breit === 390) { await kp.locator("[data-leiste-griff]").click(); soll("Im Rahmen schmal: die Fassung steht in der Seitenleiste", (await kp.locator("[data-leiste-fassung]").innerText()).includes(FASSUNG)); }
      if (breit === 820) { await kp.keyboard.press("Escape"); await kp.locator("[data-nav-klapp]").click(); soll("Im Rahmen breit: Pfeil hoch klappt die Leiste ein, die Wahl wird gemerkt", !(await kp.locator(".main-navigation").isVisible()) && await kp.evaluate(() => localStorage.getItem("do-nav-zu") === "1"));
        await kp.reload(); await kp.waitForSelector("[data-nav-auf]"); soll("Eingeklappt bleibt es nach dem Neuladen", !(await kp.locator(".main-navigation").isVisible())); }
      await kctx.close();
    }
  }
  // Spracheingabe unter „Finden“ (Klaus 29.11.): Mikrofon im Suchfeld, Text landet im Feld. Spracherkennung gestellt, kein Mikrofon.
  {
    const dctx = await browser.newContext({ viewport: { width: 1100, height: 800 } });
    const lp = await dctx.newPage(); await lp.goto(basis + "#ordner"); await lp.locator("[data-testordner]").click();
    await lp.waitForFunction(() => /Dateien im Eingang/.test(document.querySelector("[data-meldung]")?.textContent || ""), null, { timeout: 120000 }); await lp.waitForTimeout(1500); await lp.close();
    const seite = async (stellen, arg) => { const pg = await dctx.newPage(); const f = []; pg.on("pageerror", (e) => f.push(String(e))); await pg.addInitScript(stellen, arg); await pg.goto(basis + "#finden"); await pg.waitForSelector("[data-suche]"); return { pg, f }; };
    // gestellte Web-Spracherkennung: liefert window.__srText (Fenster, in dem die Klasse entstand), bei "" hört sie bis stop()
    const web = (text) => { const K = class { constructor() { this.lang = ""; window.__srLang = null; } start() { window.__srLang = this.lang; window.__srLaeuft = true; const t = window.__srText ?? text; if (t) setTimeout(() => { this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] }); this.onend?.(); window.__srLaeuft = false; }, 80); } stop() { window.__srLaeuft = false; setTimeout(() => this.onend?.(), 10); } abort() { this.stop(); } }; window.SpeechRecognition = K; window.webkitSpeechRecognition = K; };
    { const { pg, f } = await seite(web, "Rechnung");
      const k = pg.locator("[data-diktat]");
      soll("Finden: Mikrofon im Suchfeld (nur Symbol, „Sprechen“)", await k.count() === 1 && await k.getAttribute("aria-label") === "Sprechen" && !(await k.innerText()).trim() && await pg.locator(".suchfeld [data-diktat]").count() === 1);
      await k.click(); await pg.waitForFunction(() => document.querySelector("[data-suche]").value === "Rechnung", null, { timeout: 3000 }).catch(() => {});
      soll("Gesprochenes landet im Suchfeld (de-DE), Treffer erscheinen", await pg.locator("[data-suche]").inputValue() === "Rechnung" && await pg.evaluate(() => window.__srLang) === "de-DE" && await pg.locator("[data-liste] [data-datei]").count() >= 1 && (await pg.locator("[data-liste-klapp]").innerText()).includes("Rechnung"));
      await pg.evaluate(() => { window.__srText = ""; }); await k.click(); await pg.waitForTimeout(50);
      const an = await k.getAttribute("aria-pressed") === "true" && await pg.evaluate(() => window.__srLaeuft);
      await k.click(); await pg.waitForTimeout(100);
      soll("Noch ein Tipp beendet das Zuhören", an && await k.getAttribute("aria-pressed") === "false" && !(await pg.evaluate(() => window.__srLaeuft)));
      soll("Spracheingabe: keine Fehler in der Seite", f.length === 0, f.join(" | ")); await pg.close(); }
    { const { pg } = await seite(() => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; });
      soll("Ohne Spracherkennung kein Mikrofon-Knopf", await pg.locator("[data-diktat]").count() === 0 && await pg.locator("[data-suche]").count() === 1); await pg.close(); }
    { const { pg } = await seite(() => { window.__gehoert = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { ProSpeech: { listen: async (o) => { window.__gehoert.push(o.language); return { text: "Rechnung", cancelled: false }; } } } }; });
      await pg.locator("[data-diktat]").click().catch(() => {}); await pg.waitForTimeout(200);
      soll("App (Android): Androids Sprachfenster (ProSpeech) füllt das Suchfeld", await pg.locator("[data-suche]").inputValue() === "Rechnung" && JSON.stringify(await pg.evaluate(() => window.__gehoert)) === '["de-DE"]'); await pg.close(); }
    { const pg = await dctx.newPage(); await pg.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "windows", Plugins: {} }; window.webkitSpeechRecognition = class {}; });
      await pg.goto(basis + "#finden"); await pg.waitForSelector("[data-suche]");
      soll("App ohne Sprachfenster (Windows): kein Mikrofon-Knopf, auch wenn die WebView eine Spracherkennung meldet", await pg.locator("[data-diktat]").count() === 0); await pg.close(); }
    { // Im Rahmen der Akte: oben steht FamilienakteDiktat mit Androids Sprachfenster – der Organizer nimmt das (wie Workflow PDF im Rahmen)
      const { pg } = await seite(web, "eigen");
      await pg.evaluate((b) => { window.__srText = "Mahnung"; window.FamilienakteDiktat = { art: "android-sprachfenster" }; document.body.innerHTML = `<iframe id="r" src="${b}#finden" style="width:1000px;height:700px"></iframe>`; }, basis);
      const fr = pg.frameLocator("#r"); await fr.locator("[data-suche]").waitFor(); await fr.locator("[data-diktat]").click(); await pg.waitForTimeout(250);
      soll("Im Rahmen: Spracherkennung des Fensters darüber (Marke FamilienakteDiktat) füllt das Suchfeld", await fr.locator("[data-suche]").inputValue() === "Mahnung"); await pg.close(); }
    await dctx.close();
  }

  { // Backup und „Erste Schritte“ (0.4.36, Klaus 03.12.2026: „den nächsten Tag weiterarbeiten, wenn ich da Backup mache“)
    console.log("Backup und Erste Schritte");
    const stellen = () => {
      window.__gespeichert = [];
      window.showSaveFilePicker = async (o) => ({ createWritable: async () => { let t = ""; return { write: async (d) => { t += d; }, close: async () => { window.__gespeichert.push({ name: o.suggestedName, text: t }); } }; } });
      // Ordner im privaten Browser-Speicher, als Hülle: das Handle selbst in IndexedDB abzulegen ließ in der CI den ganzen Browser abstürzen
      // (Lauf 47173824411, letzter Aufruf IDBObjectStore.put). Die Hülle lässt sich nicht ablegen – die App merkt den Ordner dann nur für die Sitzung.
      const huelle = (d) => ({ name: d.name, kind: "directory", values: () => d.values(), getFileHandle: (n, o) => d.getFileHandle(n, o), removeEntry: (n) => d.removeEntry(n), queryPermission: async () => "granted",
        getDirectoryHandle: async (n, o) => huelle(await d.getDirectoryHandle(n, o)) });
      window.showDirectoryPicker = async () => huelle(await (await navigator.storage.getDirectory()).getDirectoryHandle("Backup-Stick", { create: true }));
    };
    const zustandZahl = (pg) => pg.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); const z = t.result || {}; ok({ d: (z.dateien || []).length, v: (z.verlauf || []).length, r: (z.regeln || []).length }); }; }; r.onerror = () => ok({ d: -1, v: -1, r: -1 }); }));
    const meldungTeil = (pg, re) => pg.waitForFunction((q) => new RegExp(q).test(document.querySelector("[data-meldung]")?.textContent || ""), re, { timeout: 30000 }).then(() => true).catch(() => false);
    const pille = (pg, id) => pg.locator(`[data-einrichten-pille=${id}]`).getAttribute("data-stand").catch(() => null);
    const bc = await browser.newContext({ viewport: { width: 1100, height: 900 } }); bc.setDefaultTimeout(20000); await bc.addInitScript(stellen);
    const bp = await bc.newPage(); const bf = []; bp.on("pageerror", (e) => bf.push(String(e))); bp.on("dialog", (d) => d.accept());
    bp.on("crash", () => { bf.push("Seite abgestürzt"); console.log("  · Backup-Seite abgestürzt"); }); bp.on("console", (m) => { if (m.type() === "error") console.log("  · Konsole: " + m.text().slice(0, 200)); }); bp.on("close", () => console.log("  · Backup-Seite geschlossen"));
    browser.on("disconnected", () => console.log("  · Browser getrennt"));
    await bp.goto(basis); await bp.waitForSelector("[data-einrichten]", { timeout: 10000 }).catch(() => {});
    const ids = await bp.locator("[data-einrichten-pille]").evaluateAll((l) => l.map((e) => e.getAttribute("data-einrichten-pille")));
    soll("Erste Schritte oben auf der Startseite (Basic): Backup, Auto-Backup, Spracherkennung – kein Arbeitsordner, kein Pro-Tresor", ids.join() === "backup,auto,sprache", ids.join());
    soll("Frisch ohne Daten: Backup grün, Auto-Backup rot", await pille(bp, "backup") === "gruen" && await pille(bp, "auto") === "rot");
    await bp.locator("[data-testordner]").click();
    await bp.waitForFunction(() => /Dateien im Eingang/.test(document.querySelector("[data-meldung]")?.textContent || ""), null, { timeout: 120000 }).catch(() => {});
    await bp.waitForFunction(() => document.querySelector("[data-einrichten-pille=backup]")?.getAttribute("data-stand") === "rot", null, { timeout: 5000 }).catch(() => {});
    soll("Nach dem Einlesen ist Backup rot (geändert, nie gesichert)", await pille(bp, "backup") === "rot");
    soll("Zurück am Anfang (Android): fragt nach dem Backup", await bp.evaluate(() => window.__doAmAnfang?.()) === true && await bp.locator("[data-schliessen-frage]").isVisible());
    await bp.locator("[data-schliessen-nein]").click();
    soll("„Nein, heute nicht“: keine Frage mehr, Backup-Pille für heute weg", await bp.evaluate(() => window.__doAmAnfang?.()) === false && await bp.locator("[data-schliessen-frage]").count() === 0 && await bp.locator("[data-einrichten-pille=backup]").count() === 0);
    await bp.waitForTimeout(900); /* die App speichert 400 ms nach der letzten Änderung – vorher neu laden verliert den Stand */
    await bp.evaluate(() => sessionStorage.removeItem("do-backup-nein")); await bp.reload(); await bp.waitForSelector("[data-einrichten-pille=backup]", { timeout: 10000 }).catch(() => {});
    await bp.locator("[data-einrichten-pille=backup]").click(); await bp.waitForSelector("[data-backup-einrichten]", { timeout: 5000 }).catch(() => {});
    soll("Tipp auf „Backup“ führt zu Einstellungen › Backup", await bp.evaluate(() => location.hash) === "#einstellungen" && await bp.locator("[data-einst-backup] [data-backup-einrichten]").isVisible());
    await bp.locator("[data-backup-pw]").fill("kurz"); await bp.locator("[data-backup-pw2]").fill("kurz"); await bp.locator("[data-backup-pw-ok]").click();
    soll("Passwort unter 10 Zeichen wird abgelehnt", await meldungTeil(bp, "mindestens 10"));
    await bp.locator("[data-backup-pw]").fill("Probe-Passwort-123"); await bp.locator("[data-backup-pw2]").fill("Probe-Passwort-123"); await bp.locator("[data-backup-pw-ok]").click();
    await bp.waitForSelector("[data-notfall]", { timeout: 20000 }).catch(() => {});
    const notfall = (await bp.locator("[data-notfall]").innerText().catch(() => "")).trim();
    soll("Notfallschlüssel wird einmal gezeigt (52 Zeichen in Gruppen)", /^([0-9A-Z]{4}-){12}[0-9A-Z]{4}$/.test(notfall), notfall);
    await bp.locator("[data-notfall-speichern]").click(); await bp.waitForTimeout(200);
    const blatt = await bp.evaluate(() => window.__gespeichert.find((g) => g.name.endsWith(".txt")));
    soll("Notfallblatt als Datei: nennt den Organizer und den Schlüssel, nicht das Passwort", !!blatt && blatt.text.includes(notfall) && blatt.text.includes("DATEI-ORGANIZER") && !blatt.text.includes("Probe-Passwort-123"));
    await bp.locator("[data-notfall-ok]").click();
    const vorher = await zustandZahl(bp);
    await bp.locator("[data-backup-jetzt]").click(); await bp.waitForFunction(() => window.__gespeichert.some((g) => g.name.endsWith(".json")), null, { timeout: 30000 }).catch(() => {});
    const gesichert = await bp.evaluate(() => window.__gespeichert.find((g) => g.name.endsWith(".json")));
    const einName = await bp.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { r.result.close(); ok(t.result?.dateien?.[0]?.name || "?"); }; }; r.onerror = () => ok("?"); }));
    soll("Backup jetzt: verschlüsselte Datei „Datei-Organizer_Sicherung_….json“ ohne Klartext", !!gesichert && /^Datei-Organizer_Sicherung_[0-9TZ-]+\.json$/.test(gesichert.name) && JSON.parse(gesichert.text).format === "datei-organizer-sicherung" && !gesichert.text.includes(einName) && vorher.d > 50, gesichert?.name);
    await bp.waitForTimeout(300);
    soll("Nach dem Backup: Pille grün, „Letztes Backup: heute“", (await bp.locator("[data-backup-stand]").innerText()).includes("heute") && await bp.locator("[data-backup-noetig]").count() === 0);
    // Stand wegwerfen, dann einspielen (gleiches Gerät: gemerkter Schlüssel, kein Passwort nötig)
    await bp.locator("[data-nav=ordner]").click(); await bp.locator("[data-ueberblick] .text-link", { hasText: "Neu beginnen" }).click(); await bp.waitForTimeout(800);
    const leer = await zustandZahl(bp);
    await bp.locator("[data-einstellungen-knopf]").click();
    await bp.locator("[data-backup-datei]").setInputFiles({ name: gesichert.name, mimeType: "application/json", buffer: Buffer.from(gesichert.text) });
    await meldungTeil(bp, "Backup eingespielt"); await bp.waitForTimeout(900);
    const danach = await zustandZahl(bp);
    soll("Backup → einspielen → gleicher Stand (Liste, Verlauf, Gelerntes)", leer.d === 0 && leer.r === 0 && danach.d === vorher.d && danach.v === vorher.v && danach.r === vorher.r, `${JSON.stringify(vorher)} → ${JSON.stringify(leer)} → ${JSON.stringify(danach)}`);
    // Ein Arbeitsplatz (03.12.2026): noch einmal einspielen ergänzt nur – nichts doppelt, nichts überschrieben.
    await bp.evaluate(() => { const m = document.querySelector("[data-meldung]"); if (m) m.textContent = ""; });
    await bp.locator("[data-backup-datei]").setInputFiles({ name: gesichert.name, mimeType: "application/json", buffer: Buffer.from(gesichert.text) });
    const zweimal = await meldungTeil(bp, "Backup eingespielt: 0 Dateien und 0 Einträge im Verlauf dazu, \\d+ schon da"); await bp.waitForTimeout(900);
    const danach2 = await zustandZahl(bp);
    soll("Dasselbe Backup noch einmal einspielen: nichts doppelt (gleiche Zahl, Meldung „schon da“)", zweimal && danach2.d === danach.d && danach2.v === danach.v && danach2.r === danach.r, `${JSON.stringify(danach)} → ${JSON.stringify(danach2)} · ${await bp.locator("[data-meldung]").innerText().catch(() => "")}`);
    // Auto-Backup: Ort wählen (Ordner im privaten Browser-Speicher), fremde Dateien liegen dort schon
    await bp.evaluate(async () => { const d = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("Backup-Stick", { create: true })).getDirectoryHandle("Datei-Organizer-Backup", { create: true });
      for (const [n, t] of [["Steuer 2025.pdf", "%PDF fremd"], ["Datei-Organizer_Sicherung_2020-01-01T00-00-00Z.json", '{"format":"datei-organizer-sicherung","version":1,"marke":{"format":"familienakte-zweiter-ort","kennung":"fremdes-geraet-01","ziel":"zweit","erstellt":"2020-01-01T00:00:00Z"},"kopf":{},"daten":""}']]) { const w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write(t); await w.close(); } });
    await bp.locator("[data-auto-ort]").click(); console.log("  · Auto-Backup: Ort gewählt – " + (await meldungTeil(bp, "Auto-Backup eingerichtet") ? "eingerichtet" : (await bp.locator("[data-meldung]").innerText().catch((e) => "keine Meldung: " + e.message.slice(0, 80)))));
    for (let i = 0; i < 4; i++) { await bp.waitForTimeout(1100); await bp.locator("[data-auto-jetzt]").click(); await bp.waitForTimeout(100); await bp.waitForFunction(() => !document.querySelector("[data-auto-jetzt]")?.disabled, null, { timeout: 20000 }).catch(() => {}); }
    const stick = await bp.evaluate(async () => { const a = []; for await (const e of (await (await (await navigator.storage.getDirectory()).getDirectoryHandle("Backup-Stick")).getDirectoryHandle("Datei-Organizer-Backup")).values()) a.push(e.name); return a.sort(); });
    const stickOben = await bp.evaluate(async () => { const a = []; for await (const e of (await (await navigator.storage.getDirectory()).getDirectoryHandle("Backup-Stick")).values()) a.push(e.name); return a.sort(); });
    soll("Auto-Backup: nur den Speicher gewählt – Backups liegen im festen Ordner „Datei-Organizer-Backup“, Anzeige nennt ihn", stickOben.join() === "Datei-Organizer-Backup" && /Backup-Stick\/Datei-Organizer-Backup/.test(await bp.locator("[data-auto-satz]").innerText()), stickOben.join(", "));
    const eigene = stick.filter((n) => /^Datei-Organizer_Sicherung_/.test(n) && !n.includes("2020-01-01"));
    soll("Auto-Backup räumt auf: drei eigene bleiben, fremde Dateien und fremdes Backup unberührt", eigene.length === 3 && stick.includes("Steuer 2025.pdf") && stick.includes("Datei-Organizer_Sicherung_2020-01-01T00-00-00Z.json"), stick.join(", "));
    soll("Auto-Backup: Satz „zuletzt gesichert heute“", /zuletzt gesichert heute/.test(await bp.locator("[data-auto-satz]").innerText()));
    await bp.locator("[data-nav=ordner]").click(); await bp.waitForTimeout(300);
    soll("Alles eingerichtet: Leiste sagt „Alles bereit“ und geht dann weg", await bp.locator("[data-einrichten-bereit]").isVisible().catch(() => false) || (await bp.locator("[data-einrichten]").count()) === 0);
    soll("Auto-Backup eingerichtet: keine Frage beim Schließen", await bp.evaluate(() => window.__doAmAnfang?.()) === false);
    // Anderes Gerät: Passwort falsch, Notfallschlüssel, beschädigte Datei
    const ac = await browser.newContext({ viewport: { width: 1100, height: 900 } }); ac.setDefaultTimeout(20000); await ac.addInitScript(stellen);
    const ap2 = await ac.newPage(); ap2.on("pageerror", (e) => bf.push(String(e))); ap2.on("dialog", (d) => d.accept());
    await ap2.goto(basis + "#einstellungen"); await ap2.waitForSelector("[data-backup-datei]", { state: "attached" });
    await ap2.locator("[data-backup-datei]").setInputFiles({ name: gesichert.name, mimeType: "application/json", buffer: Buffer.from(gesichert.text) });
    await ap2.locator("[data-einspielen-passwort]").fill("Falsches-Passwort-1"); await ap2.locator("[data-einspielen-oeffnen]").click();
    soll("Anderes Gerät: falsches Passwort scheitert, nichts eingespielt", await meldungTeil(ap2, "Passwort passt nicht") && (await zustandZahl(ap2)).d === 0);
    await ap2.locator("[data-einspielen-notfall]").click(); await ap2.locator("[data-einspielen-passwort]").fill(notfall.toLowerCase()); await ap2.locator("[data-einspielen-oeffnen]").click();
    await meldungTeil(ap2, "Backup eingespielt"); await ap2.waitForTimeout(900);
    soll("Anderes Gerät: Notfallschlüssel öffnet, gleicher Stand, Passwort fürs nächste Backup übernommen", (await zustandZahl(ap2)).d === vorher.d && await ap2.locator("[data-backup-jetzt]").count() === 1);
    const kaputt = gesichert.text.replace(/("daten":"[A-Za-z0-9_-]{40})([A-Za-z0-9_-])/, (m, a, b) => a + (b === "A" ? "B" : "A"));
    await ap2.locator("[data-backup-datei]").setInputFiles({ name: "kaputt.json", mimeType: "application/json", buffer: Buffer.from(kaputt) });
    await ap2.waitForSelector("[data-einspielen-passwort]", { timeout: 10000 }).catch(() => {});
    await ap2.locator("[data-einspielen-passwort]").fill("Probe-Passwort-123"); await ap2.locator("[data-einspielen-oeffnen]").click();
    soll("Gegenprobe: ein verändertes Byte im Backup wird nicht eingespielt („beschädigt“), der Stand bleibt", await meldungTeil(ap2, "beschädigt") && (await zustandZahl(ap2)).d === vorher.d);
    soll("Backup: keine Fehler in der Seite", bf.length === 0, bf.slice(0, 2).join(" | "));
    await ac.close(); await bc.close();
  }
  soll("Keine Fehler in der Konsole", fehler.length === 0, fehler.slice(0, 3).join(" | "));
} finally {
  await browser.close(); server.close();
}
console.log(`UI: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
