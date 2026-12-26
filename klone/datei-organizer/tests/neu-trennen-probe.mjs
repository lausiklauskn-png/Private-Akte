// Probe „Scan neu trennen“ (0.4.62, HS-WPP 25.12.2026): ein einzelner Scan lässt sich noch einmal trennen, ohne „Leeren“. Bis 0.4.61 übersprang der automatische
// Lauf ihn als „schon erledigt“. Dazu kommt nur, was fehlt; Abgelegtes kommt nicht doppelt. Erfundene Stapel aus den Testbriefen, Ordner der App nachgestellt.
//   node tests/neu-trennen-probe.mjs                        → grün   (DO_FOTOS=<Ordner> legt Fotos ab)
//   node tests/neu-trennen-probe.mjs --wurzel <alter Stand> → Gegenprobe (0.4.61): muss ROT werden
import { createServer } from "node:http";
import { readFile, stat, readdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const HIER = fileURLToPath(new URL("..", import.meta.url));
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : HIER;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".traineddata": "application/octet-stream" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
const { PDFDocument, PDFName } = lib;
async function pdfsIn(d) { const aus = []; for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) aus.push(...await pdfsIn(p)); else if (/\.pdf$/i.test(e.name)) aus.push(p); } return aus; }
const briefe = [];
for (const f of (await pdfsIn(join(HIER, "testdaten/Eingang"))).sort()) { try { const d = await PDFDocument.load(readFileSync(f)); if (d.getPageCount() === 1) briefe.push(d); } catch { /* */ } }
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const N = 6;
const d = await PDFDocument.create();
for (let i = 0; i < N; i++) { const [s] = await d.copyPages(briefe[(i * 5) % briefe.length], [0]); d.addPage(s); }
const scan = Buffer.from(await d.save({ useObjectStreams: false }));
const d2 = await PDFDocument.create(); for (let i = 0; i < 4; i++) { const [s] = await d2.copyPages(briefe[(i * 7 + 2) % briefe.length], [0]); d2.addPage(s); }
const scan2 = Buffer.from(await d2.save({ useObjectStreams: false }));
const st = { phase: new Map([["Scan_007.pdf", scan], ["Scan_008.pdf", scan2]]), arbeit: new Map(), offen: new Map(), id: 0, angelegt: 0 };
const liste = (pfad) => pfad === "_Organizer-Arbeit" ? [...st.arbeit].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1 })) : pfad ? [] : [...[...st.phase].map(([n, b]) => ({ name: n, art: "datei", groesse: b.length, geaendert: 1765000000000 })), ...(st.arbeit.size ? [{ name: "_Organizer-Arbeit", art: "ordner", groesse: 0 }] : [])];
const datei = (pfad) => pfad.startsWith("_Organizer-Arbeit/") ? st.arbeit.get(pfad.slice(18)) : st.phase.get(pfad);
async function rufen(op, a = {}) {
  switch (op) {
    case "waehlen": return { token: "t", name: "Scans", id: "g1" };
    case "gemerkt": return { ordner: [{ id: "g1", name: "Scans", da: true }] };
    case "wieder": return { token: "t", name: "Scans" };
    case "liste": return { eintraege: liste(a.pfad || "") };
    case "lesen": { const b = datei(a.pfad); if (!b) { const e = new Error("DO_NICHT_GEFUNDEN"); e.code = "DO_NICHT_GEFUNDEN"; throw e; } return { data: b.subarray(a.offset, a.offset + a.laenge).toString("base64") }; }
    case "beginn": { st.angelegt++; const n = String(a.pfad).slice(18); if (st.arbeit.has(n)) { const e = new Error("TRESOR_DATEI_DA"); e.code = "TRESOR_DATEI_DA"; throw e; } const id = `w${++st.id}`; st.offen.set(id, { n, teile: [] }); return { id }; }
    case "anhaengen": { st.offen.get(a.id).teile.push(Buffer.from(a.data, "base64")); return { size: 0 }; }
    case "fertig": { const w = st.offen.get(a.id); const b = Buffer.concat(w.teile); st.arbeit.set(w.n, b); st.offen.delete(a.id); return { size: b.length, sha256: "" }; }
    case "entfernen": { st.arbeit.delete(String(a.pfad).slice(18)); return { ok: true }; }
  }
  throw new Error("DO_UNBEKANNT");
}

const GEGEN = WURZEL !== HIER, FOTOS = process.env.DO_FOTOS;
const browser = await chromium.launch();
try {
  const c = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: FOTOS ? 2 : 1 });
  await c.exposeBinding("__ff", (_q, op, a) => rufen(op, a));
  await c.addInitScript(() => {
    const r = (op) => (a) => window.__ff(op, a); localStorage.setItem("do-ziele-v1", JSON.stringify({ ids: ["familienakte"], bestaetigt: "familienakte" })); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, fertig: true, pruefen: true }));
    window.DO_RAHMEN = { name: "Familienakte", ziele: [{ id: "familienakte", name: "Familienakte" }, { id: "private-akte", name: "Private Akte" }], zielBereit: async () => ({ ok: true }), uebergeben: async (p) => ({ ok: true, je: p.dateien.map((d) => ({ pfad: d.pfad, stand: "abgelegt" })) }) };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { FamilyFolders: { ordnerWaehlen: r("waehlen"), gemerkt: r("gemerkt"), wiederOeffnen: r("wieder"), ordnerListe: r("liste"), dateiLesen: r("lesen"), dateiBeginn: r("beginn"), dateiAnhaengen: r("anhaengen"), dateiFertig: r("fertig"), arbeitEntfernen: r("entfernen") } } };
  });
  const p = await c.newPage(); p.setDefaultTimeout(GEGEN ? 5000 : 15000); p.on("dialog", (x) => void x.accept()); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  const liste1 = async () => { await p.waitForTimeout(900); return p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("zustand"); q.onsuccess = () => { r.result.close(); ok((q.result?.dateien || []).map((d) => ({ pfad: d.pfad, teil: (d.herkunft?.seiten || []).join(","), scan: d.herkunft?.datei || "", stufe: d.stufe, text: (d.volltext || "").length }))); }; }; })); };
  const von = (l, s) => l.filter((x) => x.scan === s), zeile = (s) => p.locator(`[data-neu-trennen-zeile="${s}"]`), ergebnis = async () => { await p.waitForSelector("[data-neu-trennen-ergebnis]", { timeout: GEGEN ? 5000 : 90000 }); await p.waitForTimeout(600); return (await p.locator("[data-neu-trennen-ergebnis]").innerText()).replace(/\s+/g, " "); };
  const foto = async (name) => { if (!FOTOS) return; for (const [w, h] of [[1280, 800], [360, 740]]) { await p.setViewportSize({ width: w, height: h }); await p.locator("[data-neu-trennen-box]").scrollIntoViewIfNeeded(); await p.waitForTimeout(250); await p.screenshot({ path: `${FOTOS}/${name}-${w}.png` }); } await p.setViewportSize({ width: 1280, height: 860 }); };
  await p.goto(basis + "#ordner"); await p.locator("[data-ablage]").click();
  await p.locator("[data-nachtlauf-starten]").first().click({ timeout: 30000 });
  await p.waitForSelector('[data-nachtlauf="fertig"]', { timeout: 120000 }); await p.waitForTimeout(1200);
  const l0 = await liste1(), a0 = von(l0, "Scan_007.pdf"), b0 = von(l0, "Scan_008.pdf");
  soll(`Ausgangslage: beide Scans getrennt (${a0.length} und ${b0.length} Briefe)`, a0.length >= 3 && b0.length >= 2);
  // 1. ein Brief fehlt (aus der Liste genommen): nur der kommt wieder, der Rest bleibt unberührt
  const weg = a0[1]; await p.evaluate((x) => { location.hash = "sortieren"; void x; }, 0); await p.waitForTimeout(600);
  await p.locator(`[data-pruef="${weg.pfad}"] [data-papierkorb], [data-pruef="${weg.pfad}"] [data-pruef-papierkorb], [data-sicher="${weg.pfad}"] [data-papierkorb], [data-sicher="${weg.pfad}"] [data-entfernen]`).first().click();
  soll("ein Brief ist aus der Liste", !(await liste1()).some((x) => x.pfad === weg.pfad));
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(600);
  soll("„Scan neu trennen“ steht auf der Seite Ordner", await p.locator("[data-neu-trennen]").count() === 1);
  await p.locator("[data-neu-trennen]").click(); await zeile("Scan_007.pdf").waitFor(); await foto("scan-neu-trennen");
  const t0 = Date.now(); await zeile("Scan_007.pdf").locator("[data-neu-trennen-los]").click();
  soll("währenddessen sind die übrigen Wege gesperrt", await p.locator("[data-dateien-waehlen]").getAttribute("aria-disabled") === "true");
  const e1 = await ergebnis(), l1 = await liste1(), a1 = von(l1, "Scan_007.pdf");
  soll(`nur der fehlende Brief kommt dazu („${e1}“, ${Math.round((Date.now() - t0) / 1000)} s)`, /1 Brief neu in der Liste/.test(e1) && new RegExp(`${a0.length - 1} standen? schon da`).test(e1) && a1.length === a0.length && a1.map((x) => x.teil).sort().join("|") === a0.map((x) => x.teil).sort().join("|"));
  soll("er ist gelesen und durch alle Siebe", a1.every((x) => x.stufe === 5 && x.text > 20)); soll("der andere Scan ist unverändert", JSON.stringify(von(l1, "Scan_008.pdf")) === JSON.stringify(b0)); await foto("scan-neu-trennen-ergebnis");
  // 2. alles übergeben und abgelegt: nichts kommt doppelt, „Trotzdem holen“ holt alles
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600); if (await p.locator("[data-alle-uebernehmen]").count()) await p.locator("[data-alle-uebernehmen]").click(); await p.waitForTimeout(600);
  const alle = p.locator("[data-bestaetigen-alle]").first(); await alle.click(); await p.waitForTimeout(500);
  await p.locator("[data-abschluss-knopf]").first().click(); await p.waitForTimeout(3000);
  const rest = von(await liste1(), "Scan_007.pdf").length; soll(`abgelegt: kein Brief dieses Scans mehr in der Liste (${rest})`, rest === 0);
  await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(600); if (!await p.locator("[data-neu-trennen-box]").count()) await p.locator("[data-neu-trennen]").click();
  await zeile("Scan_007.pdf").waitFor(); soll("die Zeile sagt, was schon in der Akte ist", new RegExp(`${a0.length} schon in der Akte`).test(await zeile("Scan_007.pdf").innerText()));
  await zeile("Scan_007.pdf").locator("[data-neu-trennen-los]").click(); const e2 = await ergebnis(), l2 = von(await liste1(), "Scan_007.pdf");
  soll(`nichts Abgelegtes kommt noch einmal („${e2}“)`, l2.length === 0 && new RegExp(`${a0.length} schon in der Akte`).test(e2));
  await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(300); soll("360 px: nichts ragt hinaus", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await p.setViewportSize({ width: 1280, height: 860 });
  await p.locator("[data-neu-trennen-trotzdem]").click(); await p.waitForTimeout(500); await p.waitForFunction(() => !document.querySelector("[data-neu-trennen-lauf]"), null, { timeout: 90000 }); const e3 = await ergebnis(), l3 = von(await liste1(), "Scan_007.pdf");
  soll(`„Trotzdem holen“ holt alle (${l3.length}, „${e3}“)`, l3.length === a0.length);
  soll("Keine Seitenfehler", fehler.length === 0, fehler.join(" | "));
} catch (e) { rot++; console.log(`  ✗ ROT: abgebrochen – ${String(e.message || e).split("\n").slice(0, 5).join(" ").slice(0, 400)}`); } finally { await browser.close(); server.close(); }
console.log(`\nScan neu trennen: ${gruen} grün · ${rot} rot`);
process.exit(rot ? 1 : 0);
