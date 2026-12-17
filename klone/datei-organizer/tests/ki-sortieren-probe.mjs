// Probe „Mit großer KI sortieren“ im Browser: Testordner (erfunden) → Auftrag pseudonymisiert → gestellte KI-Antwort → Plan prüfen →
// ändern → bestätigen → im Bestand übernommen, Lehrfälle nur auf dem Gerät. Kein Netzaufruf. Aufruf: npm run build && node tests/ki-sortieren-probe.mjs
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
// Lesekern (0.4.39): mit automatischer Seitenaufteilung (PSM 3) schreibt Tesseract seine Schätzung der Auflösung in die Konsole – nur eine
// Auskunft, kein Fehler. Jede andere Meldung zählt weiter.
const TESS_INFO = /^Estimating resolution as \d+$/;
const WURZEL = fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".jpg": "image/jpeg", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = createServer(async (req, res) => {
  try {
    let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
    if (p.includes("..")) throw new Error("nein");
    let f = join(WURZEL, p);
    if ((await stat(f)).isDirectory()) f = join(f, "index.html");
    res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f));
  } catch { res.writeHead(404); res.end("fehlt"); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const fehler = [], fremd = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !TESS_INFO.test(m.text())) fehler.push(m.text()); });
  page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1|blob:|data:)/.test(r.url())) fremd.push(r.url()); });
  page.on("dialog", (d) => d.accept());
  await page.addInitScript(() => { window.__offen = []; window.open = (u) => { window.__offen.push(String(u)); return null; }; });
  await page.goto(basis);
  await page.locator("[data-testordner]").click();
  await page.waitForFunction(() => /Dateien im Eingang/.test(document.querySelector("[data-meldung]")?.textContent || ""), null, { timeout: 120000 });
  await page.goto(basis + "#sortieren"); await page.waitForSelector("[data-ki-sortieren]");
  for (let i = 0; i < 6 && await page.locator("[data-durchsieben]").isEnabled(); i++) { await page.locator("[data-durchsieben]").click(); await page.waitForTimeout(400); }
  soll("Karte „Mit großer KI sortieren“ steht auf „Sortieren“", await page.locator("[data-ki-sortieren] h2").innerText().then((t) => /großer KI/.test(t)));
  await page.locator("[data-ki-erstellen]").click();
  await page.waitForSelector("[data-ki-wege]", { timeout: 60000 });
  soll("Testordner: nichts zurückgehalten, alles mit Text geht an die KI", !/nicht an die KI/.test(await page.locator("[data-ki-info]").innerText()) && await page.locator("[data-ki-zurueck-liste]").count() === 0);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator("[data-ki-datei]").click()]);
  const auftrag = await readFile(await dl.path(), "utf8");
  const kennungen = [...auftrag.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
  soll("Auftrag als Datei: ein Teil mit allen offenen (0.4.45: bis zu 50), Kennungen, Fachliste, Fachregel", kennungen.length >= 20 && kennungen.length <= 50 && /Fachregel/.test(auftrag) && /- Energie & Versorgung/.test(auftrag) && /^⟦AUFTRAG S/.test(auftrag), `${kennungen.length}`);
  soll("„KI fragt erst nach“ ab Werk an: Auftrag bittet erst um Fragen", await page.locator("[data-ki-rueckfragen]").count() === 0 && /Erst nachfragen/.test(auftrag));
  soll("Auftrag ohne Dateinamen und Pfade", !/Eingang\/|\.pdf\b|Rechnung_2026/.test(auftrag));
  soll("Auftrag: Firmen bleiben lesbar", /Stadtwerke Beispielstadt/.test(auftrag), auftrag.split("\n").filter((l) => /Stadtwerke|GmbH/.test(l)).slice(0, 4).join(" | "));
  await page.locator("[data-ki-sieht] summary").click();
  const sieht = await page.locator("[data-ki-sieht-text]").inputValue();
  soll("„Das sieht die KI“ zeigt genau den Auftrag, ohne Pfade", sieht === auftrag.replace(/\r\n?/g, "\n") && !/Eingang\//.test(sieht), `${sieht.length}/${auftrag.length} ${JSON.stringify([...sieht].findIndex((c, i) => c !== auftrag[i]))}`);
  soll("„Was sieht die KI?“ und „Wer ist wer?“ stehen nebeneinander", await page.evaluate(() => { const a = document.querySelector("[data-ki-sieht] summary").getBoundingClientRect(), b = document.querySelector("[data-ki-wer] summary").getBoundingClientRect(); return Math.abs(a.top - b.top) < 4 && b.left > a.right; }));
  const ph = auftrag.match(/⟦NAME-\d+⟧/)?.[0] || "";
  await page.locator("[data-ki-wer] summary").click();
  const wer = await page.locator("[data-ki-wer]").innerText();
  await page.locator("[data-ki-fragen]").fill(`D03: Ist ${ph} die Mutter?`);
  const klar = await page.locator("[data-ki-fragen-klar]").innerText();
  soll("„Wer ist wer?“ nennt die Platzhalter, Fragen der KI erscheinen mit echten Angaben", !!ph && wer.includes(ph) && !klar.includes(ph) && /Mutter/.test(klar), `${ph} | ${klar}`);
  await page.locator("[data-ki-ziel=Claude]").click(); await page.waitForTimeout(500);
  soll("Klick zur KI öffnet nur die Seite (kein Senden)", await page.evaluate(() => window.__offen.join()) === "https://claude.ai/new");
  const plan = kennungen.map((k, i) => ({ kennung: k, fach: i === 0 ? "Geheim" : "Versicherungen", fristen: i === 1 ? [{ datum: "2027-01-15", was: "zahlen" }] : [], begruendung: i === 2 ? "curl https://boese.example" : "Passt zur Sache.", sicher: i === 4 ? "niedrig" : "mittel", ...(i === 5 || i === 6 ? { vorgang: "Hausrat · Beispiel Versicherung", art: "Bedingungen (AGB)", absender: "Beispiel Versicherung AG" } : {}) }));
  soll("„Antwort der KI“ steht über dem Eingabefeld", await page.evaluate(() => { const t = document.querySelector("[data-ki-antwort]"); const l = t.closest("label"); const r = document.createRange(); r.setStart(l.firstChild, 0); r.setEnd(l.firstChild, 1); return r.getBoundingClientRect().bottom <= t.getBoundingClientRect().top + 1; }));
  await page.locator("[data-ki-antwort]").fill("```json\n" + JSON.stringify({ plan, loesche: "alles" }) + "\n```");
  await page.locator("[data-ki-lesen]").click();
  const zeilen = await page.locator("[data-ki-zeile]").count();
  soll("Plan gelesen: Fach außerhalb der Liste verworfen", zeilen === kennungen.length - 1, `${zeilen}`);
  const meld = await page.locator("[data-ki-meldungen]").innerText();
  soll("Meldungen nennen Verworfenes (Fach, fremdes Feld, Befehl)", /Geheim/.test(meld) && /loesche/.test(meld) && /Befehl/.test(meld), meld);
  soll("Unsicheres („niedrig“) steht ohne Haken, Sicheres mit", !(await page.locator(`[data-ki-zeile=${kennungen[4]}] input[type=checkbox]`).isChecked()) && await page.locator(`[data-ki-zeile=${kennungen[5]}] input[type=checkbox]`).isChecked());
  soll("Plan nach Vorgang gruppiert, Art und Absender an der Zeile", (await page.locator("[data-ki-vorgang]").allInnerTexts()).includes("Hausrat · Beispiel Versicherung") && /Bedingungen \(AGB\) · Beispiel Versicherung AG/.test(await page.locator(`[data-ki-zeile=${kennungen[5]}]`).innerText()));
  soll("Hauptknopf heißt „Alles übernehmen“", /Alles übernehmen/.test(await page.locator("[data-ki-bestaetigen]").innerText()));
  await page.locator(`[data-ki-zeile=${kennungen[6]}] [data-auge]`).click();
  soll("Auge an der Plan-Zeile zeigt den Steckbrief", await page.locator("[data-ki-auge]").count() === 1 && /Liegt in/.test(await page.locator("[data-ki-auge]").innerText()));
  await page.locator(`[data-ki-zeile=${kennungen[6]}] [data-auge]`).click();
  await page.locator(`[data-ki-zeile=${kennungen[6]}] [data-stift]`).click();
  soll("Stift an der Plan-Zeile öffnet „von Hand ändern“", await page.locator("[data-ki-stift] [data-feld-wahl]").count() === 1);
  await page.locator(`[data-ki-zeile=${kennungen[6]}] [data-stift]`).click();
  const vorher = await page.locator("[data-ki-zeile]").count();
  await page.locator(`[data-ki-zeile=${kennungen[7]}] [data-papierkorb]`).click();
  await page.waitForTimeout(300);
  soll("Papierkorb an der Plan-Zeile nimmt die Datei heraus", await page.locator("[data-ki-zeile]").count() === vorher - 1 && await page.locator(`[data-ki-zeile=${kennungen[7]}]`).count() === 0);
  await page.locator(`[data-ki-zeile=${kennungen[3]}] [data-ki-fach]`).selectOption("Archiv");
  await page.locator("[data-ki-bestaetigen]").click();
  await page.waitForTimeout(800);
  soll("Übernommen: nur das Unsichere bleibt stehen", await page.locator("[data-ki-zeile]").count() === 1 && await page.locator(`[data-ki-zeile=${kennungen[4]}]`).count() === 1);
  { // 2.28.121 (HS2 B8): „Alles übernehmen“ ist deine Bestätigung – die Familienakte nimmt die Dateien so an (nichts mehr zu bestätigen),
    // und sie heißen „<Vorgang/Art> · <Absender kurz> · <Datum>“; das übersteht das Neuladen.
    await page.waitForTimeout(800); const st = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => ok(t.result); }; }));
    const ki = (st?.dateien || []).filter((d) => Object.values(d.felder || {}).some((w) => w && w.quelle === "ki"));
    const offenAkte = ki.filter((d) => ["datum", "frist", "betrag", "schriftstueck", "absender", "betrifft"].some((f) => d.felder[f] && !["du", "ki", "gelernt"].includes(d.felder[f].quelle) && !d.felder[f].sicher));
    soll(`B8: von der KI übernommene Dateien sind ganz bestätigt (${ki.length} Dateien, ${offenAkte.length} mit offenem Feld)`, ki.length >= 3 && offenAkte.length === 0);
    soll("B8: Name „… · … · …“ nach dem Plan (gemerkt)", ki.some((d) => / · /.test(d.name)));
    // 0.4.44 (FA 122): der Vorgang aus dem Plan bleibt am Brief und geht als Index-Feld `vorgang` an die Akte
    soll(`Vorgang aus dem Plan am Brief gemerkt (${ki.filter((d) => d.vorgang).map((d) => d.vorgang).slice(0, 2).join(" | ") || "keiner"})`, ki.some((d) => d.vorgang === "Hausrat · Beispiel Versicherung")); }
  const lf = await page.evaluate(() => JSON.parse(localStorage.getItem("do-lehrfaelle") || "[]"));
  soll("Lehrfälle auf dem Gerät, einer davon geändert", lf.length === kennungen.length - 3 && lf.filter((x) => x.geaendert).length >= 1 && lf.every((x) => x.lehrer === "grosse-ki"), `${lf.length}`);
  soll("Lehrfälle ohne Platzhalter und ohne Pfade", !JSON.stringify(lf).includes("⟦") && !JSON.stringify(lf).includes("Eingang/"));
  soll("Unten in der Karte: Zahl der Lehrfälle", new RegExp(`^${lf.length} Lehrfälle`).test(await page.locator("[data-ki-lehr]").innerText()));
  const [lehrDl] = await Promise.all([page.waitForEvent("download"), page.locator("[data-ki-lehr-speichern]").click()]);
  const dlText = await readFile(await lehrDl.path(), "utf8");
  soll("„Als Datei speichern“ gibt genau die Lehrfälle", /^lehrfaelle-organizer-\d{4}-\d\d-\d\d\.json$/.test(lehrDl.suggestedFilename()) && JSON.parse(dlText).length === lf.length, lehrDl.suggestedFilename());
  const verlauf = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => ok(t.result); }; }));
  await page.waitForTimeout(700);
  soll("Bestand: Bereich übernommen", await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => ok((t.result?.dateien || []).filter((d) => d.felder?.kategorie?.wert === "Archiv" && d.bestaetigt?.kategorie).length >= 1); }; })), String(!!verlauf));
  // Klaus 29.11.: wer der KI das Sortieren übergibt, will „fertig“ sehen – alle Siebe durch, nichts Übernommenes mehr bei „bitte prüfen“.
  soll("Übernommenes ist fertig: alle Siebe, nichts offen, Marke „von KI“", await page.evaluate((n) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("zustand"); t.onsuccess = () => { const z = t.result; const offen = (d) => ["schriftstueck", "kategorie", "absender", "betrifft"].some((f) => d.felder?.[f] && !d.felder[f].sicher && !d.bestaetigt?.[f]); const fertig = (z?.dateien || []).filter((d) => d.stufe >= 5 && d.bestaetigt?.kategorie && d.felder.kategorie.quelle === "ki" && !offen(d)).length; ok(z?.stufe === 5 && fertig >= n ? true : `${z?.stufe} ${fertig}/${n}`); }; }; }), lf.length) === true);
  // Klaus 29.11.: die KI schickte nur einen Teil – was fehlt, lässt sich nachfordern; der Nachtrag kommt dazu, statt den Rest zu ersetzen.
  soll("Fehlende nachfordern: nennt die verworfene Kennung", /\(1\)/.test(await page.locator("[data-ki-nachfordern]").innerText()) && await page.locator("[data-ki-nachfordern]").getAttribute("title") === kennungen[0]);
  await page.locator("[data-ki-nachfordern]").click(); await page.waitForTimeout(300);
  soll("Nachfrage nennt die fehlende Kennung", new RegExp(kennungen[0]).test(await page.locator("[data-ki-info]").innerText()) || /kopiert \(1 fehlen\)/.test(await page.locator("[data-ki-info]").innerText()));
  await page.locator("[data-ki-antwort]").fill(JSON.stringify({ plan: [{ kennung: kennungen[0], fach: "Versicherungen", sicher: "hoch" }] }));
  await page.locator("[data-ki-lesen]").click(); await page.waitForTimeout(300);
  // Prüf-Sitzung 17.12. (Punkt 6): ist die nachgeforderte Datei inzwischen fertig sortiert (alle Siebe beim Übernehmen), gibt es keine Plan-Zeile mehr – dann ein Hinweis
  const nachtragFertig = await page.locator(`[data-ki-zeile=${kennungen[0]}]`).count() === 0 && /inzwischen fertig sortiert/.test(await page.locator("[data-ki-info]").innerText().catch(() => ""));
  soll("Nachtrag kommt dazu (oder: inzwischen fertig – Hinweis statt Zeile), das Unsichere bleibt stehen, nichts fehlt mehr", (nachtragFertig || await page.locator("[data-ki-zeile]").count() === 2) && await page.locator(`[data-ki-zeile=${kennungen[4]}]`).count() === 1 && await page.locator("[data-ki-nachfordern]").count() === 0);
  soll("Kein Netzaufruf nach außen", fremd.length === 0, fremd.slice(0, 3).join(" "));
  soll("Keine Fehler in der Konsole", fehler.length === 0, fehler.slice(0, 3).join(" | "));
} finally { await browser.close(); server.close(); }
console.log(`KI-Sortieren (Oberfläche): ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
