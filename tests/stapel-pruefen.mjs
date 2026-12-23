// Probe „Stapel prüfen“ in der Privaten Akte (0.9.44, Klaus 09.12.2026: „genau derselbe Ablauf wie in der Familienakte“, Ende „liegt an der
// richtigen Stelle mit Terminen“). Das Werkzeug ist der unveränderte Klon der Familienakte im Rahmen rahmen/stapel; geprüft wird der Anschluss:
//   A  Masse: ein Stapel-PDF mit 45 Briefen / 121 Seiten (Trennblätter), Abbrechen mitten im Lesen → Fortsetzen (nicht von vorn), Schnitte
//      und weggelassene Seiten wie erwartet; Seite weglassen und Rückgängig.
//   B  Nichts ohne Bestätigung: im Einordnen liegt noch nichts in der Akte; „Ablegen“ erst nach „Stimmt“.
//   C  Ablegen: alle Briefe in der Akte mit Bereich/Titel/Datum/Absender aus der Karte, Termine bestätigt (im Kalender der Akte).
//   D  Ordner mit 31 PDFs: „Alle übrigen übernehmen“, Abbrechen und Fortsetzen, alle 31 abgelegt.
//   E  Gescannter Stapel (echte Texterkennung): Trennblatt erkannt, fremder QR-Code auf einem Brief ist KEIN Trennblatt; unsicheres Wort
//      korrigieren (Suche findet es); lesbare Kopie ab Werk aus, Hinweis „nicht verschlüsselt“, Kopie enthält die Korrektur.
//   F  Im Hintergrund vorbereiten: Fenster zu, Leiste der Akte „4 Briefe bereit zum Prüfen“, „Prüfen“ öffnet sofort bei Schritt 2.
//   G  Schließen mit offenen Briefen fragt (In den Eingang / Verwerfen / Weiter prüfen); Verwerfen legt nichts ab.
// Vorher: python3 -m http.server 8765 im Repo; dann node tests/stapel-pruefen.mjs. Kleiner: KURZ=1 (12 Briefe, 8 PDFs).
// Gegenproben: GEGEN=3 Lesekern im Rahmen doppelt → E rot. GEGEN=1 Hülle schließt den Rahmen auch, wenn im Hintergrund gelesen wird → F rot. GEGEN=2 Bereich der Karte wird beim GEGEN=4 ✦ des Co-Piloten bleibt über dem Stapel-Fenster → rot (und D hängt am verdeckten „Anhalten“).
// Ablegen nicht übernommen → C rot.
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stapel } from "../klone/familienakte/tests/ui/_stapel-briefe.mjs";
import { directoryPickerStub } from "../klone/familienakte/tests/ui/_stubs.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = path.dirname(fileURLToPath(import.meta.url)), WURZEL = path.join(HIER, "..");
const GEGEN = process.env.GEGEN || "", KURZ = !!process.env.KURZ;
const BRIEFE = KURZ ? 12 : 45, ORDNER = KURZ ? 8 : 31;
const src = readFileSync(path.join(WURZEL, "klone/familienakte/tests/ui/stapel-trennen.test.mjs"), "utf8");
const scanPdf = new Function(`return (${src.slice(src.indexOf("async function scanPdf"), src.indexOf("const datei =")).replace("async function scanPdf", "async function")})`)();
let gruen = 0; const rot = [];
const soll = (ok, was, info) => { if (ok) { gruen++; console.log(`🟢 ${was}`); } else { rot.push(was); console.log(`🔴 ${was}${info === undefined ? "" : " – " + JSON.stringify(info).slice(0, 600)}`); } return ok; };

/** PDF mit Textschicht (pdf-lib), Trennblatt als echte Seite des Klons; `qr` = Seiten-Nummern, die einen fremden QR-Code tragen. */
const textPdf = (fr, seiten, qr = []) => fr.evaluate(async ({ seiten, qr }) => {
  const skript = (u) => new Promise((ok, nein) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = nein; document.head.appendChild(s); });
  if (!window.PDFLib) await skript(new URL("wfpdf/pdf-lib.min.js", document.baseURI).href);
  if (qr.length && !window.qrcode) await skript(new URL("apps/workflow-pdf/vendor/qrcode.js", document.baseURI).href);
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
  const doc = await PDFDocument.create(); const font = await doc.embedFont(StandardFonts.Helvetica);
  const tb = await PDFDocument.load(new Uint8Array(await (await fetch(new URL("trennblatt-familienakte.pdf", document.baseURI))).arrayBuffer()));
  for (const [nr, s] of seiten.entries()) {
    if (s.trennblatt) { const [p] = await doc.copyPages(tb, [0]); doc.addPage(p); continue; }
    const p = doc.addPage([595.28, 841.89]);
    for (const z of s.zeilen || []) { const gr = Math.round((z.gr || 1.6) / 100 * 595.28 * 0.75); p.drawText(z.text, { x: z.x / 100 * 595.28, y: 841.89 * (1 - z.y / 100) - gr, size: gr, font }); }
    if (qr.includes(nr)) { const q = window.qrcode(2, "Q"); q.addData("BCD 001 1 SCT ERF"); q.make(); const n = q.getModuleCount(), f = 4;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p.drawRectangle({ x: 440 + c * f, y: 120 - r * f, width: f, height: f, color: rgb(0, 0, 0) }); }
  }
  const b = await doc.save(); let t = ""; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t);
}, { seiten, qr });
/** Jeder Brief eigen (Zeichen je Nummer) – sonst wären gleiche Briefe dieselbe Datei. */
const eigen = (st, start) => { let nr = start; return { ...st, seiten: st.seiten.map((s) => s.zeilen ? { ...s, zeilen: [...s.zeilen, { text: `Unser Zeichen Probe-${nr++}-${s.zeilen.length}`, y: 92, x: 12, gr: 1.2 }] } : s) }; };
const folge = (n) => Array.from({ length: n }, (_, i) => i % 10);

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addInitScript(directoryPickerStub); await ctx.addInitScript("globalThis.__unsicherUnter = 93;");
await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, (r) => r.abort());
if (GEGEN === "1") await ctx.route("**/app.js*", async (r) => { const res = await r.fetch(); let js = await res.text(); const a = "if (stapel.laeuft || stapel.bereit) f.hidden = true; else f.remove();"; if (!js.includes(a)) throw new Error("Gegenprobe 1 greift nicht"); r.fulfill({ response: res, body: js.replace(a, "f.remove();") }); });
// GEGEN=3: der Lesekern steht im Rahmen „Stapel prüfen“ ein zweites Mal in der Seite → E (Lesekern einmal) rot
if (GEGEN === "3") await ctx.route("**/rahmen/stapel/index.html*", async (r) => { const res = await r.fetch(); const h = await res.text(); if (!h.includes("</head>")) throw new Error("Gegenprobe 3 greift nicht"); r.fulfill({ response: res, body: h.replace("</head>", '<script src="lesekern/seite-putzen.js?nochmal"></script></head>') }); });
if (GEGEN === "4") await ctx.route("**/copilot.css*", async (r) => { const res = await r.fetch(); const c = await res.text(); const a = ".cp-stern{display:none}"; if (!c.includes(a)) throw new Error("Gegenprobe 4 greift nicht"); r.fulfill({ response: res, body: c.replace(a, ".cp-stern{}") }); });
if (GEGEN === "2") await ctx.route("**/rahmen/stapel/stapel.js*", async (r) => { const res = await r.fetch(); const js = await res.text(); const a = /category:(\w+)\.bereich\|\|"Sonstiges"/; if (!a.test(js)) throw new Error("Gegenprobe 2 greift nicht"); r.fulfill({ response: res, body: js.replace(a, 'category:"Sonstiges"') }); });
const p = await ctx.newPage(); p.setDefaultTimeout(120000);
const fehler = []; p.on("pageerror", (e) => fehler.push(e.message));
p.on("frameattached", () => undefined);
ctx.on("page", () => undefined);
await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector("#echt")?.dataset.bereit === "1", null, { timeout: 60000 });
const unterlagen = () => p.evaluate(async () => (await window.PrivateAkteTresor.liste()).filter((d) => !d.aussortiert));
const termine = () => p.evaluate(async () => (await window.PrivateAkteTresor.kalender.termine()).termine.length);
const fr = () => p.frame({ url: /rahmen\/stapel\/index\.html/ });
async function oeffnen(ueber = "import") {
  if (ueber === "import") { await p.evaluate(() => fImportWahl()); await p.click('#fensterort [data-a="stapel"]'); }
  else { await p.evaluate(() => { s.ansicht = "eingang"; zeigen(); }); await p.click("[data-stapel-knopf]"); }
  await p.waitForFunction(() => { const f = document.getElementById("stapelrahmen"); return f && !f.hidden; });
  await p.waitForFunction(() => !!document.getElementById("stapelrahmen")?.contentDocument?.querySelector('[data-stapel-pruefen="Wählen"]'), null, { timeout: 60000 });
  return fr();
}
const einordnenFertig = (f, n, ms = 900000) => f.waitForFunction((n) => document.querySelectorAll("[data-stapel-karte] [data-feld=titel]").length === n && ![...document.querySelectorAll("[data-stapel-termine]")].some((e) => e.dataset.stapelTermine === "liest"), n, { timeout: ms, polling: 500 });

try {
  const vorher = (await unterlagen()).length, termVorher = await termine();
  // ---------- A Masse ----------
  const st = eigen(stapel(folge(BRIEFE), { mitTrennblatt: true }), 1);
  let f = await oeffnen("eingang");
  soll(!!f, "„Stapel prüfen“ im Eingang öffnet das Werkzeug der Familienakte im Rahmen");
  // 2.28.122: unten rechts im Fenster stehen „Anhalten“ und der Hauptknopf – der ✦ des Co-Piloten läge darauf; solange der Rahmen offen ist, ist er weg
  soll(await p.evaluate(() => { const b = document.getElementById("cp-stern"); return !b || getComputedStyle(b).display === "none"; }), "✦ des Co-Piloten verdeckt die Knöpfe des Stapel-Fensters nicht (weg, solange es offen ist)");
  await f.setInputFiles("[data-stapel-datei]", [{ name: "Altakte Stapel.pdf", mimeType: "application/pdf", buffer: Buffer.from(await textPdf(f, st.seiten), "base64") }]);
  await f.click('[data-stapel-schritt="waehlen"] [data-stapel-weiter]');
  const halt = Math.floor(st.seiten.length * 0.4);
  await f.waitForFunction((h) => { const m = (document.querySelector("[data-stapel-stand]")?.textContent || "").match(/Seite (\d+) von|S\. (\d+)\//); return m && Number(m[1] || m[2]) >= h; }, halt, { timeout: 300000, polling: 50 });
  const beimHalt = (await f.locator("[data-stapel-stand]").innerText()).replace(/\s*Abbrechen/, "");
  await f.click("[data-stapel-abbrechen]");
  await f.waitForSelector("[data-stapel-hinweis]", { timeout: 60000 });
  await f.click('[data-stapel-schritt="waehlen"] [data-stapel-weiter]');
  // 2.28.123 (FA #407): „fortgesetzt“ steht in der Kurzform der Laufzeile hinter ▾ – darum der volle Text (textContent), im Moment des Erscheinens gelesen
  const weiter = await (await f.waitForFunction(() => { const pf = document.querySelector('[data-stapel-stand] [data-laufzeile-pfeil="zu"]'); if (pf) pf.click(); // Einzelheiten (▾) zeigen
    const t = document.querySelector("[data-stapel-stand]")?.textContent || ""; if (/fortgesetzt/.test(t)) return t;
    const a = document.querySelector("[data-stapel-art]"); return a ? a.textContent : false; }, null, { timeout: 300000, polling: 50 })).jsonValue();
  await f.waitForSelector("[data-stapel-art]", { timeout: 600000 });
  const art = await f.locator("[data-stapel-art]").innerText();
  const schnitte = await f.$$eval("[data-schnitt]", (x) => x.filter((e) => e.dataset.schnittArt !== "aus").map((e) => Number(e.dataset.schnitt)));
  const weg = await f.$$eval("[data-stapel-weg]", (w) => w.map((e) => Number(e.closest("[data-stapel-seite]").dataset.stapelSeite)));
  soll(/fortgesetzt/.test(weiter), `A Abbrechen bei „${beimHalt.trim()}“ → geht dort weiter: „${weiter.replace(/\s*Abbrechen/, "").trim()}“`, weiter);
  soll(new RegExp(`${st.seiten.length} Seiten · ${BRIEFE} Briefe · Trennblatt erkannt`).test(art) && schnitte.join() === st.wahr.schnitte.join() && weg.join() === st.wahr.weg.join(), `A ${art} – Schnitte und weggelassene Trennblätter wie erwartet`, { art, schnitte: schnitte.length, weg: weg.length });
  const wegZahl = async () => Number(await f.locator("[data-stapel-weg-zahl]").getAttribute("data-stapel-weg-zahl").catch(() => 0));
  const w0 = await wegZahl(); await f.click("[data-seite-weglassen='0']"); const w1 = await wegZahl(); await f.click("[data-seite-zurueck='0']"); const w2 = await wegZahl();
  soll(w1 === w0 + 1 && w2 === w0, `A Seite 1 weglassen (${w0}→${w1}), Rückgängig (${w2})`);
  // ---------- B Nichts ohne Bestätigung ----------
  await f.click('[data-stapel-schritt="trennen"] [data-stapel-weiter]');
  await f.waitForSelector('[data-stapel-pruefen="Einordnen"]', { timeout: 300000 });
  await einordnenFertig(f, BRIEFE);
  const gesperrt = await f.locator("[data-stapel-ablegen]").isDisabled();
  soll(gesperrt && (await unterlagen()).length === vorher, `B Einordnen: ${BRIEFE} Karten, nichts in der Akte, „Ablegen“ gesperrt ohne „Stimmt“`, { gesperrt });
  // ---------- C Ablegen ----------
  await f.locator("[data-stapel-karte='1'] [data-feld=bereich]").selectOption("Versicherungen");
  await f.click("[data-stapel-alle-stimmen]"); await f.click("[data-stapel-ablegen]");
  await f.waitForSelector("[data-stapel-ergebnis]", { timeout: 900000 });
  const e = await f.locator("[data-stapel-ergebnis]").innerText();
  const nach = await unterlagen(), neu = nach.filter((d) => /Aus „Stapel prüfen“/.test(d.notes || ""));
  const bereiche = new Set(neu.map((d) => d.category)), mitAbsender = neu.filter((d) => /Absender: /.test(d.notes || "")).length;
  const anz = Number((e.match(/(\d+) Termine? eingetragen/) || [])[1] || 0), termNach = await termine();
  soll(new RegExp(`^${BRIEFE} Briefe abgelegt, [1-9]\\d* Termine? eingetragen`).test(e) && neu.length === BRIEFE, `C ${e} – ${neu.length} Unterlagen in der Akte`, { e, neu: neu.length });
  soll(bereiche.has("Versicherungen") && bereiche.size > 1 && mitAbsender >= BRIEFE / 2 && neu.every((d) => d.titel), `C an der richtigen Stelle: Bereiche ${[...bereiche].join(", ")}; ${mitAbsender} mit Absender; Titel je Brief`, { bereiche: [...bereiche], mitAbsender });
  soll(termNach >= termVorher + anz && anz > 0, `C Termine im Kalender der Akte: ${termVorher} → ${termNach} (${anz} bestätigt)`);
  await f.click("[data-stapel-fertig]");
  await p.waitForFunction(() => !document.getElementById("stapelrahmen"), null, { timeout: 10000 }).catch(() => undefined);
  soll(!(await p.$("#stapelrahmen")), "C „Fertig“ schließt den Rahmen (nichts läuft im Hintergrund)");
  soll(await p.evaluate(() => { const b = document.getElementById("cp-stern"); return !!b && !b.hidden && getComputedStyle(b).display !== "none"; }), "C nach dem Schließen ist der ✦ wieder da");
  // ---------- D Ordner mit vielen PDFs ----------
  f = await oeffnen();
  const dir = mkdtempSync(path.join(tmpdir(), "pa-stapel-ordner-"));
  for (let i = 0; i < ORDNER; i++) writeFileSync(path.join(dir, `Altakte ${String(i + 1).padStart(2, "0")}.pdf`), Buffer.from(await textPdf(f, eigen(stapel([i % 10, (i + 3) % 10, (i + 6) % 10], { mitTrennblatt: true }), 1000 + i * 10).seiten), "base64"));
  writeFileSync(path.join(dir, "notiz.txt"), "keine PDF");
  await f.setInputFiles("[data-stapel-ordner]", dir);
  const zahl = await f.locator('[data-stapel-schritt="waehlen"] .stapel-zwischen').last().innerText();
  await f.click('[data-stapel-schritt="waehlen"] [data-stapel-weiter]'); await f.waitForSelector("[data-stapel-art]");
  await f.click("[data-stapel-rest]");
  // 2.28.122: die Laufzeile hat EINEN Wortlaut („PDF 4 von 10 · Seite … · Name“, stapel-werkzeug/aktiv-text.ts laufText) statt „Stapel 4 von 10“;
  // 2.28.123 (FA #407): Kurzform „PDF 4/10 · liest S. 12/40“ (laufKurz) – beide Schreibweisen gelten
  await f.waitForFunction(() => /(Stapel|PDF) ([4-9]|\d\d)( von|\/)/.test(document.querySelector("[data-stapel-arbeit]")?.textContent || ""), null, { timeout: 300000, polling: 50 });
  // Abbrechen hält vor der nächsten Seite an; endet ein PDF gerade, noch einmal tippen
  for (let v = 0; v < 40; v++) {
    if (await f.evaluate(() => /Angehalten nach/.test(document.querySelector('[data-stapel-schritt="trennen"] .form-error')?.textContent || ""))) break;
    // 2.28.123 (FA #407): die kurze Laufzeile zeichnet sich ständig neu – Playwrights Warten auf „ruhig“ verpasste den Knopf, bis alle PDFs
    // gelesen waren. Ein direkter Tipp wie mit dem Finger.
    await f.evaluate(() => document.querySelector("[data-stapel-arbeit] [data-stapel-abbrechen]")?.click()); await f.waitForTimeout(150);
  }
  const angehalten = await f.locator('[data-stapel-schritt="trennen"] .form-error').innerText();
  await f.click("[data-stapel-rest]");
  await f.waitForSelector('[data-stapel-pruefen="Einordnen"]', { timeout: 900000 });
  await einordnenFertig(f, ORDNER * 3);
  await f.click("[data-stapel-alle-stimmen]"); await f.click("[data-stapel-ablegen]");
  await f.waitForSelector("[data-stapel-ergebnis]", { timeout: 900000 });
  const e2 = await f.locator("[data-stapel-ergebnis]").innerText();
  soll(new RegExp(`Gewählt \\(${ORDNER}\\)`).test(zahl) && /Angehalten nach/.test(angehalten) && new RegExp(`^${ORDNER * 3} Briefe abgelegt`).test(e2), `D Ordner mit ${ORDNER} PDFs (je 3 Briefe): ${zahl.replace(/\s+/g, " ")} · „${angehalten.slice(0, 60)}…“ → weiter → ${e2}`, { zahl, angehalten, e2 });
  await f.click("[data-stapel-fertig]");
  // ---------- E Scan mit Texterkennung, fremder QR, unsicheres Wort, lesbare Kopie ----------
  f = await oeffnen();
  const sc = stapel([2, 0], { mitTrennblatt: true });
  const qrSeite = sc.seiten.findIndex((x, i) => i >= sc.wahr.schnitte[0] && x.zeilen);
  const scanB64 = await scanPdf(f, sc.seiten);
  // fremden QR-Code (wie auf einer Rechnung) auf die erste Seite des zweiten Briefs stempeln
  const mitQr = await f.evaluate(async ({ b64, seite }) => {
    const { PDFDocument, rgb } = window.PDFLib; const roh = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    if (!window.qrcode) await new Promise((ok, nein) => { const s = document.createElement("script"); s.src = new URL("apps/workflow-pdf/vendor/qrcode.js", document.baseURI).href; s.onload = ok; s.onerror = nein; document.head.appendChild(s); });
    const doc = await PDFDocument.load(roh); const pg = doc.getPage(seite); const q = window.qrcode(2, "Q"); q.addData("BCD 001 1 SCT ERF"); q.make(); const n = q.getModuleCount(), w = 4;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) pg.drawRectangle({ x: 450 + c * w, y: 130 - r * w, width: w, height: w, color: rgb(0, 0, 0) });
    const b = await doc.save(); let t = ""; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t);
  }, { b64: scanB64, seite: qrSeite });
  await f.setInputFiles("[data-stapel-datei]", [{ name: "Scan mit QR.pdf", mimeType: "application/pdf", buffer: Buffer.from(mitQr, "base64") }]);
  await f.click('[data-stapel-schritt="waehlen"] [data-stapel-weiter]');
  await f.waitForSelector("[data-stapel-art]", { timeout: 600000 });
  const artE = await f.locator("[data-stapel-art]").innerText();
  const wegE = await f.$$eval("[data-stapel-weg]", (w) => w.map((e) => Number(e.closest("[data-stapel-seite]").dataset.stapelSeite)));
  soll(/· 2 Briefe · Trennblatt erkannt/.test(artE) && !wegE.includes(qrSeite) && wegE.join() === sc.wahr.weg.join(), `E Scan: ${artE} – fremder QR-Code auf Seite ${qrSeite + 1} ist kein Trennblatt`, { artE, wegE, qrSeite });
  // Familienakte 2.28.112: die Texterkennung des Klons putzt die Seiten mit dem Lesekern (public/lesekern/) – im Rahmen genau EINMAL geladen,
  // Tesseract nur einmal umhüllt (Marke __seitePutzen), und es wurde wirklich geputzt
  const lk = await f.evaluate(() => ({ putzen: document.querySelectorAll('script[src*="lesekern/seite-putzen.js"]').length, paddle: document.querySelectorAll('script[src*="lesekern/paddle-leser.js"]').length,
    kern: !!window.WFPSeitePutzen, marke: !!(window.Tesseract && window.Tesseract.__seitePutzen), stand: window.__lesekern ? { ...window.__lesekern } : null }));
  soll(lk.putzen === 1 && lk.paddle <= 1 && lk.kern && lk.stand && lk.stand.geputzt > 0 && lk.stand.fassung >= 2, `E Lesekern im Rahmen „Stapel prüfen“ einmal geladen (Fassung ${lk.stand && lk.stand.fassung}), ${lk.stand && lk.stand.geputzt} Seiten geputzt`, lk);
  const uz = async () => Number(await f.locator("[data-leser-unsicher-zahl]").getAttribute("data-leser-unsicher-zahl", { timeout: 3000 }).catch(() => 0));
  const n0 = await uz();
  await f.click("[data-leser-unsicher-naechstes]"); const altWort = await f.locator("[data-leser-wort]").inputValue();
  await f.fill("[data-leser-wort]", "Quittenmus"); await f.click("[data-leser-wort-stimmt]");
  await f.fill("[data-leser-suche]", "Quittenmus"); await f.waitForSelector('[data-leser-treffer="1"]', { timeout: 5000 }).catch(() => undefined);
  const treffer = await f.locator("[data-leser-treffer]").getAttribute("data-leser-treffer"); await f.fill("[data-leser-suche]", "");
  soll(n0 > 0 && (await uz()) === n0 - 1 && treffer === "1", `E ${n0} unsichere Wörter gelb; „${altWort}“ → „Quittenmus“, Suche findet es`, { n0, treffer });
  await f.click('[data-stapel-schritt="trennen"] [data-stapel-weiter]');
  await f.waitForSelector('[data-stapel-pruefen="Einordnen"]', { timeout: 120000 }); await einordnenFertig(f, 2);
  const kopieAus = !await f.locator("[data-stapel-kopie]").isChecked();
  await f.check("[data-stapel-kopie]");
  await f.click("[data-stapel-kopie-zeile] .start-info-trigger").catch(() => undefined);
  const hinweis = await f.locator(".start-info-panel").first().innerText({ timeout: 3000 }).catch(() => "");
  await f.click(".start-info-panel .info-close").catch(() => undefined);
  const hilfe = await f.locator("[data-stapel-kopie-zeile] .start-info-popover, [data-stapel-kopie-zeile] [aria-label='Lesbare Kopie']").count();
  await f.evaluate(() => { window.__naechsterOrdner = "PA-Kopie-Probe"; }); await f.click("[data-stapel-kopie-ordner]"); await f.waitForSelector("[data-stapel-kopie-ordnername]");
  await f.click("[data-stapel-alle-stimmen]"); await f.click("[data-stapel-ablegen]");
  await f.waitForSelector("[data-stapel-kopien]", { timeout: 300000 });
  const kopien = await f.locator("[data-stapel-kopien]").innerText();
  const imOrdner = await f.evaluate(async () => { const d = await (await navigator.storage.getDirectory()).getDirectoryHandle("PA-Kopie-Probe"); const out = [];
    for await (const [name, h] of d.entries()) { const t = new TextDecoder("latin1").decode(new Uint8Array(await (await h.getFile()).arrayBuffer())); out.push({ name, pdf: t.startsWith("%PDF"), verschl: /\/Encrypt/.test(t) }); } return out; });
  const doc = (await unterlagen()).find((d) => /Quittenmus/.test(d.textAuszug || ""));
  soll(kopieAus && hilfe > 0 && /nicht verschlüsselt/.test(hinweis), "E lesbare Kopie ab Werk aus, ⓘ mit Hinweis „nicht verschlüsselt“", { kopieAus, hilfe });
  soll(/^2 lesbare Kopien in „PA-Kopie-Probe“/.test(kopien) && imOrdner.length === 2 && imOrdner.every((x) => x.pdf && !x.verschl && /^\d{4}-\d{2}-\d{2}_/.test(x.name)), `E ${kopien.split("\n")[0]} – ${imOrdner.map((x) => x.name).join(", ")}`, imOrdner);
  soll(!!doc, "E die Korrektur steht im Text der abgelegten Unterlage (Suche der Akte)");
  await f.click("[data-stapel-fertig]");
  // ---------- F Im Hintergrund vorbereiten ----------
  f = await oeffnen();
  const hg = eigen(stapel([3, 7, 1, 9]), 5000);
  await f.setInputFiles("[data-stapel-datei]", [{ name: "Post Hintergrund.pdf", mimeType: "application/pdf", buffer: Buffer.from(await textPdf(f, hg.seiten), "base64") }]);
  await f.click("[data-stapel-hintergrund]");
  await p.waitForFunction(() => { const r = document.getElementById("stapelrahmen"); return !r || r.hidden; }, null, { timeout: 30000 });
  const knopf = await p.waitForSelector("[data-stapel-bereit]", { timeout: 300000 }).catch(() => null);
  const leiste = knopf ? await p.locator("#stapelleiste").innerText() : "";
  let artF = "", ms = 0;
  if (knopf) { const t0 = Date.now(); await knopf.click(); f = fr(); await f.waitForSelector('[data-stapel-schritt="trennen"] [data-stapel-art]', { timeout: 5000 }).catch(() => undefined); ms = Date.now() - t0; artF = await f.locator("[data-stapel-art]").innerText().catch(() => ""); }
  soll(/4 Briefe bereit zum Prüfen/.test(leiste) && /4 Briefe/.test(artF) && ms < 5000, `F Hintergrund: „${leiste.replace(/\s+/g, " ").trim()}“ → „Prüfen“ → ${artF} nach ${ms} ms`, { leiste, artF, ms });
  // ---------- G Schließen mit offenen Briefen ----------
  if (artF) {
    const v = (await unterlagen()).length;
    await f.click('[data-stapel-schritt="trennen"] [data-stapel-weiter]'); await f.waitForSelector('[data-stapel-pruefen="Einordnen"]'); await einordnenFertig(f, 4);
    await f.click("[data-stapel-schliessen]");
    const frage = await f.waitForSelector("[data-pa-stapel-offen]", { timeout: 5000 }).catch(() => null);
    const zahlOffen = frage ? await frage.getAttribute("data-pa-stapel-offen") : null;
    if (frage) await f.click("[data-pa-stapel-verwerfen]");
    await p.waitForFunction(() => !document.getElementById("stapelrahmen"), null, { timeout: 15000 }).catch(() => undefined);
    soll(zahlOffen === "4" && !(await p.$("#stapelrahmen")) && (await unterlagen()).length === v, `G Schließen fragt bei ${zahlOffen} offenen Briefen; „Verwerfen“ legt nichts ab`, { zahlOffen, v });
  }
  soll(!fehler.length, "keine Seitenfehler", fehler);
} catch (e) { rot.push("Abbruch: " + (e?.message || e)); console.log("🔴 Abbruch: " + (e?.stack || e)); }
await b.close();
console.log(`${gruen} grün${rot.length ? ", " + rot.length + " ROT:\n - " + rot.join("\n - ") : ""}`); process.exit(rot.length ? 1 : 0);
