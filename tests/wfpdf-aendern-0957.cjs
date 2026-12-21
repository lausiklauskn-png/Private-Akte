// 0.9.57 (Kern Workflow PDF 1.2.5, HS5 21.12.2026, Datenverlust): der Klon im Rahmen der Akte ändert Datensätze in EINEM Schritt (DB.aendern),
// in seiner eigenen Datenbank – die Brücke (rahmen/wfpdf-bruecke.js) benennt nur die Datenbank um und reicht alles andere durch.
//   python3 -m http.server 8765   (im Repo), dann: node tests/wfpdf-aendern-0957.cjs
//   GEGEN=1 …  → ohne „aendern“ (Kern bis 1.2.2) geht eine von drei gleichzeitigen Änderungen verloren – ROT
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
    const andern = (id, fn) => window.WFP.dbAendern(DB, "docs", id, fn), doc = (id) => ({ id, name: "Erfundener Beleg", pages: [1] });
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
  soll("keine Seitenfehler", !fehler.length, fehler.join(" | "));
  await b.close(); console.log(`Workflow PDF Ändern: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
})().catch((e) => { console.log("  ✗ ROT: Abbruch –", e.message); process.exit(1); });
