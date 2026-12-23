// Probe „je Klon EIN Stapel-Werkzeug, EIN Lesekern“ (0.9.44, Leitsitzung M: Workflow PDF 1.2.0, Datei-Organizer 0.4.39 und die Familienakte
// bringen je ihr eigenes „Stapel prüfen“ und ihre eigene Texterkennung mit). In der Privaten Akte läuft jeder Klon in seinem eigenen Rahmen
// (eigenes Fenster) – gemessen wird je Rahmen:
//   · der Lesekern bindet Tesseract höchstens EINMAL an (fensterAnbinden ≤ 1; ein zugewiesenes Tesseract trägt die Marke __seitePutzen,
//     mit der der Kern ein zweites Umhüllen selbst abweist; createWorker reicht genau einmal durch)
//   · die Skripte des Lesekerns (seite-putzen, paddle-leser, lesekern-anschluss) stehen höchstens einmal in der Seite
//   · fremde Stapel-Werkzeuge kommen nicht hinein (das Gestell der Akte nur in rahmen/stapel, das von Workflow PDF nur in dessen Rahmen)
//   · Workflow PDF: ⚙️ Einstellungen öffnen ohne Absturz, Abschnitt „Texterkennung“ genau einmal (WFPLesekern.abschnittHtml)
// Vorher: python3 -m http.server 8765 im Repo; dann node tests/rahmen-lesekern.mjs.
// Gegenprobe GEGEN=1: der Anschluss des Lesekerns steht in Workflow PDF zweimal in der Seite → rot.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const GEGEN = process.env.GEGEN || "";
let gruen = 0; const rot = [];
const soll = (ok, was, info) => { if (ok) { gruen++; console.log(`🟢 ${was}`); } else { rot.push(was); console.log(`🔴 ${was}${info === undefined ? "" : " – " + JSON.stringify(info).slice(0, 500)}`); } return ok; };

// In jedem Fenster (auch Rahmen) vor allen Skripten: Zähler an den Lesekern hängen, sobald er sich als window.WFPSeitePutzen meldet.
const ZAEHLER = `(() => {
  const z = window.__lk = { fenster: 0, tesseract: 0, objekte: [] };
  let k;
  Object.defineProperty(window, 'WFPSeitePutzen', { configurable: true, get: () => k, set: (neu) => {
    k = neu; if (!neu || neu.__gezaehlt) return;
    const f = neu.fensterAnbinden, t = neu.tesseractAnbinden;
    neu.fensterAnbinden = function () { z.fenster++; return f.apply(this, arguments); };
    neu.tesseractAnbinden = function (T) { z.tesseract++; return t.apply(this, arguments); };
    neu.__gezaehlt = true;
  } });
})();`;

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addInitScript(ZAEHLER);
await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co|unpkg\.com/, (r) => r.abort());
if (GEGEN === "1") await ctx.route("**/klone/workflow-pdf/index.html*", async (r) => { const res = await r.fetch(); const h = await res.text(); const a = '<script defer src="assets/lesekern-anschluss.js?v=1"></script>'; if (!h.includes(a)) throw new Error("Gegenprobe greift nicht"); r.fulfill({ response: res, body: h.replace(a, a + "\n" + a.replace("?v=1", "?v=1&nochmal")) }); });
if (GEGEN === "1") await ctx.route("**/rahmen/workflow-pdf/index.html*", async (r) => { const res = await r.fetch(); const h = await res.text(); const a = '<script defer src="assets/lesekern-anschluss.js?v=1"></script>'; r.fulfill({ response: res, body: h.includes(a) ? h.replace(a, a + "\n" + a.replace("?v=1", "?v=1&nochmal")) : h }); });
const p = await ctx.newPage(); p.setDefaultTimeout(90000);
const fehler = []; p.on("pageerror", (e) => fehler.push("Akte: " + e.message));
await p.goto(process.env.BASIS || 'http://localhost:8765/'); await p.waitForFunction(() => document.querySelector("#echt")?.dataset.bereit === "1", null, { timeout: 60000 });

/** Misst im Fenster f: Skripte des Lesekerns, Zähler, und ob ein zugewiesenes Tesseract genau einmal umhüllt wird. */
const messen = (f) => f.evaluate(async () => {
  const skripte = (muster) => [...document.querySelectorAll("script[src]")].filter((s) => muster.test(s.src)).length;
  const vorher = window.__lk ? window.__lk.tesseract : 0;
  let umhuellt = null;
  if (window.WFPSeitePutzen) {
    let roh = 0; const fake = { createWorker: async () => { roh++; return { recognize: async () => ({ data: { text: "" } }), terminate: async () => {} }; } };
    const alt = Object.getOwnPropertyDescriptor(window, "Tesseract");
    window.Tesseract = fake;
    const T = window.Tesseract;
    await T.createWorker("deu", 1, {}).catch(() => null);
    umhuellt = { marke: !!(T && T.__seitePutzen), anbinden: (window.__lk.tesseract - vorher), roh };
    try { if (alt) Object.defineProperty(window, "Tesseract", alt); } catch { /* bleibt */ }
  }
  return { putzen: skripte(/seite-putzen\.js/), paddle: skripte(/paddle-leser\.js/), anschluss: skripte(/lesekern-anschluss\.js/),
    akteStapel: skripte(/rahmen\/stapel\/stapel\.js/), wfpStapel: skripte(/workflow-pdf\/assets\/stapel\.js|assets\/stapel\.js/),
    fenster: window.__lk ? window.__lk.fenster : 0, kern: !!window.WFPSeitePutzen, lesekern: !!window.WFPLesekern, umhuellt };
});

try {
  // ---------- Workflow PDF ----------
  await p.evaluate(() => fRahmen("wfpdf"));
  await p.waitForFunction(() => { const f = document.getElementById("rahmen"); try { return !!f?.contentWindow?.WFPLesekern && !!f.contentDocument.querySelector("#btnEinst"); } catch { return false; } }, null, { timeout: 90000 });
  const wf = p.frame({ url: /workflow-pdf/ });
  wf.on?.("pageerror", () => undefined);
  const mw = await messen(wf);
  soll(mw.kern && mw.lesekern && mw.putzen === 1 && mw.paddle === 1 && mw.anschluss === 1, `Workflow PDF: Lesekern einmal in der Seite (putzen ${mw.putzen}, paddle ${mw.paddle}, Anschluss ${mw.anschluss})`, mw);
  soll(mw.fenster === 1 && mw.umhuellt && mw.umhuellt.marke && mw.umhuellt.roh === 1, `Workflow PDF: Tesseract genau einmal angebunden (fensterAnbinden ${mw.fenster}, Marke __seitePutzen, createWorker 1× durchgereicht)`, mw);
  soll(mw.akteStapel === 0 && mw.wfpStapel === 1, "Workflow PDF: nur sein eigenes Stapel-Werkzeug, nicht das der Akte", mw);
  const seitenFehler = []; const sf = (e) => seitenFehler.push(e.message);
  p.on("pageerror", sf);
  await wf.click("#btnEinst");
  await wf.waitForSelector("[data-lesekern]", { timeout: 20000 }).catch(() => undefined);
  const abschnitt = await wf.locator("[data-lesekern]").count();
  soll(abschnitt === 1 && !seitenFehler.length, `Workflow PDF: ⚙️ Einstellungen ohne Absturz, „Texterkennung“ ${abschnitt}×`, { abschnitt, seitenFehler });
  await p.evaluate(() => rahmenZu());
  // ---------- Datei-Organizer ----------
  await p.evaluate(() => fRahmen("organizer"));
  await p.waitForFunction(() => { const f = document.getElementById("rahmen"); try { return f?.contentDocument?.readyState === "complete" && f.contentDocument.body.innerText.length > 50; } catch { return false; } }, null, { timeout: 90000 });
  await p.waitForTimeout(1500);
  const dof = p.frame({ url: /datei-organizer/ });
  const md = await messen(dof);
  soll(md.putzen <= 1 && md.anschluss <= 1 && md.fenster <= 1 && (!md.umhuellt || md.umhuellt.roh === 1), `Datei-Organizer: Lesekern höchstens einmal (putzen ${md.putzen}, fensterAnbinden ${md.fenster})`, md);
  soll(md.akteStapel === 0 && md.wfpStapel === 0, "Datei-Organizer: kein fremdes Stapel-Werkzeug (nur sein eigenes im Bündel)", md);
  await p.evaluate(() => rahmenZu());
  // ---------- Stapel prüfen der Akte (Familienakte) ----------
  await p.evaluate(() => A.stapel());
  await p.waitForFunction(() => !!document.getElementById("stapelrahmen")?.contentDocument?.querySelector('[data-stapel-pruefen="Wählen"]'), null, { timeout: 60000 });
  const st = p.frame({ url: /rahmen\/stapel/ });
  const ms = await messen(st);
  const titel = await st.locator("#stapel-pruefen-titel").count();
  soll(ms.akteStapel === 1 && ms.wfpStapel === 0 && titel === 1 && ms.putzen <= 1 && ms.fenster <= 1, `Akte: ein Werkzeug „Stapel prüfen“ (Familienakte), kein zweites; Lesekern ≤ 1 (${ms.putzen})`, { ...ms, titel });
  const imHaupt = await messen(p.mainFrame());
  soll(imHaupt.putzen === 0 && imHaupt.akteStapel === 0 && imHaupt.wfpStapel === 0, "Hauptfenster der Akte lädt keinen Lesekern und kein Stapel-Werkzeug selbst", imHaupt);
  soll(!fehler.length, "keine Seitenfehler der Akte", fehler);
} catch (e) { rot.push("Abbruch: " + (e?.message || e)); console.log("🔴 Abbruch: " + (e?.stack || e)); }
await b.close();
console.log(`${gruen} grün${rot.length ? ", " + rot.length + " ROT:\n - " + rot.join("\n - ") : ""}`); process.exit(rot.length ? 1 : 0);
