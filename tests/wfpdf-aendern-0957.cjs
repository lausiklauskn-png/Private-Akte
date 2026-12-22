// 0.9.57 (Kern Workflow PDF 1.2.5, HS5 21.12.2026, Datenverlust): der Klon im Rahmen der Akte ändert Datensätze in EINEM Schritt (DB.aendern),
// in seiner eigenen Datenbank – die Brücke (rahmen/wfpdf-bruecke.js) benennt nur die Datenbank um und reicht alles andere durch.
//   python3 -m http.server 8765   (im Repo), dann: node tests/wfpdf-aendern-0957.cjs
//   GEGEN=1 …  → ohne „aendern“ (Kern bis 1.2.2) geht eine von drei gleichzeitigen Änderungen verloren – ROT
// 0.9.58 (Kern 1.2.6): dazu WFP.dokSetzen (lange Arbeit schreibt nur ihre eigenen Angaben) und Weitertippen beim Drehen/geteilten Bildschirm; GEGEN=1 alter Weg/ohne Wache → ROT
const { chromium } = require("playwright");
const BASIS = process.env.BASIS || "http://127.0.0.1:8765/", GEGEN = process.env.GEGEN === "1";
let rot = 0, gruen = 0;
const soll = (n, ok, mehr = "") => { ok ? gruen++ : rot++; console.log(`${ok ? "  ✓" : "  ✗ ROT:"} ${n}${ok || !mehr ? "" : ` – ${mehr}`}`); };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ serviceWorkers: "block" })).newPage(), fehler = [];
  p.on("pageerror", (e) => fehler.push(e.message));
  await p.route("**/wfpdf-probe-rahmen.html", (r) => r.fulfill({ contentType: "text/html", body: '<!doctype html><iframe src="rahmen/workflow-pdf/index.html" style="width:1200px;height:700px"></iframe>' }));
  await p.goto(`${BASIS}wfpdf-probe-rahmen.html`);
  await p.waitForFunction(() => { const w = document.querySelector("iframe").contentWindow; return w.__wfpdf && w.WFP && w.WFP.dbAendern; }, null, { timeout: 30000 });
  const e = await (await (await p.$("iframe")).contentFrame()).evaluate(async (gegen) => {
    const DB = window.WFP.DB, eigen = typeof DB.aendern === "function"; if (gegen) delete DB.aendern;
    const andern = (id, fn) => window.WFP.dbAendern(DB, "docs", id, fn), doc = (id) => ({ id, name: "Erfundener Beleg", pages: [1], fields: [] });
    await DB.put("docs", doc("p1"));
    await Promise.all([andern("p1", (d) => { d.name = "Neuer Name"; }), andern("p1", (d) => { d.pages.push(2); }), andern("p1", (d) => { d.pruefung = "ok"; })]);
    const z = await DB.get("docs", "p1");
    await DB.put("docs", doc("p2")); await DB.del("docs", "p2"); const spaet = await andern("p2", (d) => { d.pruefung = "ok"; });
    return { eigen, z, spaet, da: !!(await DB.get("docs", "p2")), dbs: (await indexedDB.databases()).map((d) => d.name), eingebettet: document.documentElement.getAttribute("data-pa-eingebettet") };
  }, GEGEN);
  soll("Klon läuft über die Brücke der Akte und bietet DB.aendern", e.eingebettet === "1" && e.eigen);
  soll("drei gleichzeitige Änderungen (Name, Seite, Prüfung) bleiben alle erhalten", e.z.name === "Neuer Name" && e.z.pages.length === 2 && e.z.pruefung === "ok", JSON.stringify(e.z));
  soll("ein gelöschtes Dokument kommt nicht zurück", e.spaet === null && !e.da);
  soll("eigene Datenbank der Akte, nicht die der Workflow-PDF-App", !e.dbs.includes("WorkflohPDF1"), e.dbs.join(", "));
  // 0.9.58 (Kern 1.2.6): lange Arbeit schreibt nur ihre eigenen Angaben – WFP.dokSetzen über die Brücke, in der Datenbank der Akte
  const f = await (await p.$("iframe")).contentFrame();
  const s = await f.evaluate(async (gegen) => { const W = window.WFP, S = window.__wfpdf.S, DB = W.DB; await DB.put("docs", { id: "s1", name: "Erfunden", pages: [1], fields: [], folderId: "alt" });
    const lang = await DB.get("docs", "s1"); await W.dbAendern(DB, "docs", "s1", (d) => { d.name = "Inzwischen umbenannt"; }); // während der langen Arbeit
    if (gegen) { lang.stapelGeprueft = "ja"; await DB.put("docs", lang); } else await W.dokSetzen(S, DB, "s1", (d) => { d.stapelGeprueft = "ja"; });
    const z = await DB.get("docs", "s1"), weg = await W.dokSetzen(S, DB, "gibt-es-nicht", (d) => { d.x = 1; }).catch((e) => e.message); return { z, weg, da: !!(await DB.get("docs", "gibt-es-nicht")) }; }, GEGEN);
  soll("dokSetzen: die eigene Angabe steht, eine Änderung von zwischendurch bleibt", s.z.stapelGeprueft === "ja" && s.z.name === "Inzwischen umbenannt", JSON.stringify(s.z));
  soll("dokSetzen legt ein gelöschtes Dokument nicht wieder an", s.weg === null && !s.da, JSON.stringify(s.weg));
  // Weitertippen, während sich die Breite ändert (Drehen, geteilter Bildschirm)
  await f.evaluate(async (gegen) => { if (gegen) window.__paOhneWache = true; const bl = await (await fetch("./beispiele/Beispiel-Amtsformular-Bewohnerparkausweis.pdf")).blob(), n = await __wfpdf.importDateien([new File([bl], "Form.pdf", { type: "application/pdf" })], undefined, { still: true });
    await WFP.dbAendern(WFP.DB, "docs", n[0].id, (d) => { d.fields = [{ id: "probe1", page: 0, x: 10, y: 10, w: 40, h: 3, type: "text", label: "Name", value: "", geprueft: true }]; }); await __wfpdf.oeffneDok(n[0].id); window.__probeDok = n[0].id; }, GEGEN);
  await p.waitForTimeout(1200); const feld = f.locator('#seiten .feld[data-id="probe1"] input, #seiten .feld[data-id="probe1"] textarea').first(); await feld.click(); await p.keyboard.type("Mara Te");
  await p.evaluate(() => { document.querySelector("iframe").style.width = "620px"; }); await p.waitForTimeout(700); await p.keyboard.type("stfeld"); await p.waitForTimeout(600);
  const wert = await f.evaluate(async () => [(await WFP.DB.get("docs", window.__probeDok)).fields[0].value, document.activeElement.tagName]);
  soll("Weitertippen nach dem Drehen: kein Buchstabe fehlt", wert[0] === "Mara Testfeld", wert.join(" · "));
  soll("keine Seitenfehler", !fehler.length, fehler.join(" | "));
  await b.close(); console.log(`Workflow PDF Ändern: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
})().catch((e) => { console.log("  ✗ ROT: Abbruch –", e.message); process.exit(1); });
