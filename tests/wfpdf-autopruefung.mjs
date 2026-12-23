// Probe „Prüfung beim Öffnen läuft im Rahmen der Akte nicht doppelt“ (0.9.44, Workflow PDF 1.2.2: autoPruefen prüft beim Öffnen
// eines Dokuments bis 60 Seiten von selbst auf versteckte Anweisungen). In der Akte öffnet „Mit Workflow PDF bearbeiten“ die Unterlage
// über die Brücke (rahmen/wfpdf-bruecke.js: importDateien still, dann oeffneDok) – gemessen wird im Rahmen, wie oft der Prüfkern
// (WFP.Eingang.pruefen) läuft:
//   · Öffnen aus der Akte → genau eine Prüfung, das Ergebnis steht am Dokument (d.pruefung)
//   · dasselbe Dokument im Rahmen noch einmal öffnen → keine zweite Prüfung
//   · das Hauptfenster der Akte prüft nichts selbst
// Vorher: python3 -m http.server 8765 im Repo; dann node tests/wfpdf-autopruefung.mjs.
// Gegenprobe GEGEN=1: im Rahmen wird nach dem Öffnen noch einmal geprüft (wie ein doppelter Anstoß) → rot.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const GEGEN = process.env.GEGEN || "";
let gruen = 0; const rot = [];
const soll = (ok, was, info) => { if (ok) { gruen++; console.log(`🟢 ${was}`); } else { rot.push(was); console.log(`🔴 ${was}${info === undefined ? "" : " – " + JSON.stringify(info).slice(0, 500)}`); } return ok; };

// In jedem Fenster vor allen Skripten: sobald WFP.Eingang da ist, die Aufrufe von pruefen zählen.
const ZAEHLER = `(() => {
  window.__pz = 0;
  const t = setInterval(() => {
    const E = window.WFP && window.WFP.Eingang;
    if (!E || !E.pruefen || E.pruefen.__gezaehlt) return;
    const f = E.pruefen; E.pruefen = function () { window.__pz++; return f.apply(this, arguments); }; E.pruefen.__gezaehlt = true;
    clearInterval(t);
  }, 5);
})();`;

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addInitScript(ZAEHLER);
await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, (r) => r.abort());
const p = await ctx.newPage(); p.setDefaultTimeout(90000);
const fehler = []; p.on("pageerror", (e) => fehler.push("Akte: " + e.message));
await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector("#echt")?.dataset.bereit === "1", null, { timeout: 60000 });

try {
  // Eine Unterlage mit Textschicht (3 Seiten, erfundener Inhalt) in die Akte legen
  const id = await p.evaluate(async () => {
    await new Promise((ok, nein) => { const s = document.createElement("script"); s.src = "klone/workflow-pdf/vendor/pdf-lib.min.js"; s.onload = ok; s.onerror = nein; document.head.appendChild(s); });
    const { PDFDocument, StandardFonts } = window.PDFLib; const doc = await PDFDocument.create(); const font = await doc.embedFont(StandardFonts.Helvetica);
    for (let i = 1; i <= 3; i++) doc.addPage([595, 842]).drawText(`Probebrief Seite ${i} - Rechnung Nummer 4711-${i}`, { x: 60, y: 760, size: 14, font });
    const d = await window.PrivateAkteTresor.ablegen(new File([await doc.save()], "Autopruefung-Probe.pdf", { type: "application/pdf" }), { bereich: "Sonstiges", datum: null, titel: null, notiz: null });
    return d.id;
  });
  soll(!!id, "Unterlage liegt in der Akte");

  await p.evaluate(async (i) => { await echtLaden(); fEcht(i); }, id); await p.click(".fenster [data-a=echt-wfpdf]"); await p.waitForSelector("#rahmen");
  let w = null; for (let i = 0; i < 150 && !w; i++) { w = p.frames().find((f) => /rahmen\/workflow-pdf|workflow-pdf\/~rahmen/.test(f.url())); if (!w) await p.waitForTimeout(100); }
  soll(!!w, "Workflow PDF läuft im Rahmen");
  const offen = await w.waitForFunction(() => window.__wfpdf && __wfpdf.S && __wfpdf.S.doc && __wfpdf.S.doc.name === "Autopruefung-Probe", null, { timeout: 60000 }).then(() => true, () => false);
  soll(offen, "die Unterlage ist im Editor von Workflow PDF offen");
  // warten, bis die Prüfung am Dokument steht (Texterkennung und Prüfung laufen in derselben Kette nacheinander)
  // (selbst nachfragen: waitForFunction mit async gilt in dieser Fassung von Playwright sofort als erfüllt)
  let geprueft = false; for (let i = 0; i < 360 && !geprueft; i++) { geprueft = await w.evaluate(async () => { const d = await WFP.DB.get("docs", __wfpdf.S.doc.id); return !!(d && d.pruefung); }); if (!geprueft) await p.waitForTimeout(250); }
  await p.waitForTimeout(3000);   // ein zweiter Anstoß hätte hier Zeit gehabt
  if (GEGEN === "1") await w.evaluate(async () => { const d = await WFP.DB.get("docs", __wfpdf.S.doc.id); await WFP.Eingang.pruefen(d.name + ".pdf", await WFP.DB.getFile(d.id)); });
  const stand1 = await w.evaluate(async () => { const d = await WFP.DB.get("docs", __wfpdf.S.doc.id); return { zahl: window.__pz, stand: d && d.pruefung && d.pruefung.stand, docs: (await WFP.DB.all("docs")).length }; });
  soll(geprueft && stand1.stand === "sauber", "Prüfung beim Öffnen ist gelaufen, Ergebnis „sauber“ steht am Dokument", stand1);
  soll(stand1.zahl === 1, "Öffnen aus der Akte: genau EINE Prüfung im Rahmen", stand1);
  soll(stand1.docs === 1, "die Unterlage liegt einmal in der Bibliothek von Workflow PDF", stand1);

  // dasselbe Dokument noch einmal öffnen → keine zweite Prüfung
  await w.evaluate(async () => { const id = __wfpdf.S.doc.id; await __wfpdf.oeffneDok(id); });
  await p.waitForTimeout(3000);
  const zahl2 = await w.evaluate(() => window.__pz);
  soll(zahl2 === stand1.zahl, "noch einmal öffnen prüft nicht noch einmal", { vorher: stand1.zahl, nachher: zahl2 });
  soll((await p.evaluate(() => window.__pz)) === 0, "das Hauptfenster der Akte prüft nichts selbst");
  soll(fehler.length === 0, "keine Seitenfehler der Akte", fehler);

  await w.evaluate(async () => { for (const d of await WFP.DB.all("docs")) { await WFP.DB.del("files", d.id); await WFP.DB.del("docs", d.id); } }).catch(() => {});
  await p.click("[data-a=rahmen-zu]").catch(() => {});
  await p.evaluate((i) => window.PrivateAkteTresor.herausnehmen(i), id).catch(() => {});
} catch (e) { soll(false, "Probe lief durch", String(e && e.stack || e)); }
await b.close();
console.log(`${gruen} grün, ${rot.length} rot`);
process.exit(rot.length ? 1 : 0);
