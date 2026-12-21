// Probe 0.4.50 (HS5/Klaus 21.12.2026, Datenverlust „eine PDF importiert, alle anderen waren weg“): JEDER Einstieg legt dazu – nichts Altes geht verloren.
// Ausgangslage (erfunden, direkt in den Speicher der App gelegt): ein fertig gelesener, getrennter Stapel (2 Briefe mit Herkunft und Text), ein Scan,
// ein einzeln gewählter Brief – je mit Gerätekopie. Dann über jeden Einstieg eine neue Datei: Einzelne Dateien, dieselbe Datei-Name mit anderem Inhalt,
// Hineinziehen auf die Fläche (so legen auch FA/PA „Im Organizer ansehen“ hinein), Foto/Scan, Testordner, Tipp auf die Fläche (Ordner am PC),
// „Ordner hochladen“. Nach jedem Schritt: alle alten Einträge da, Text, Herkunft, Stufe unverändert, Gerätekopien da.
// Danach die Fälle (a) schließen/öffnen, (b) Update alte Fassung → neue, (c) im Rahmen Seite weg und zurück, (d) Seitenwechsel, (e) Neuladen.
//   node tests/dazu-probe.mjs                            → grün
//   node tests/dazu-probe.mjs --app <alter Stand>        → Gegenprobe Einstiege (alter Organizer): muss ROT werden
//   node tests/dazu-probe.mjs --sabotage                 → Selbst-Gegenprobe a–e: der gemerkte Stand wird vor jeder Prüfung gelöscht → ROT
//   --alt <Stand 0.4.49>  liefert die alte Fassung für (b) (sonst wird (b) übersprungen)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null);
const NEU = fileURLToPath(new URL("..", import.meta.url));
const APP = arg("--app") || NEU, ALT = arg("--alt"), SAB = process.argv.includes("--sabotage"), G = !!arg("--app") || SAB;
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try {
  let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0;
  let wurzel = APP; if (p.startsWith("alt/")) { if (!ALT) throw 0; wurzel = ALT; p = p.slice(4); }
  let f = join(wurzel, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end("leer"); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const ORIGIN = `http://127.0.0.1:${server.address().port}`, basis = `${ORIGIN}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const txt = (name, s, mimeType = "text/plain") => ({ name, mimeType, buffer: Buffer.from(s) });
const browser = await chromium.launch();

// ── Speicher der App lesen/schreiben (von einer leeren Seite derselben Herkunft aus, damit die App nicht dazwischen speichert)
const IDB = `
  const idb = (db, store, modus, f) => new Promise((ok, nein) => { const r = indexedDB.open(db, 1); r.onupgradeneeded = () => r.result.createObjectStore(store);
    r.onsuccess = () => { const t = r.result.transaction(store, modus); const q = f(t.objectStore(store)); let w; if (q) q.onsuccess = () => { w = q.result; }; t.oncomplete = () => { r.result.close(); ok(w); }; t.onerror = () => nein(t.error); }; r.onerror = () => nein(r.error); });`;
const stand = (p) => p.evaluate(`(async () => { ${IDB}
  const z = await idb("DateiOrganizer1", "kv", "readonly", (s) => s.get("zustand"));
  const k = await idb("DateiOrganizerDateien1", "dateien", "readonly", (s) => s.getAllKeys());
  return { dateien: (z && z.dateien) || [], kopien: (k || []).map(String) }; })()`);
const STAPEL = "Stapel_2026.pdf";
const ALTE = [
  { pfad: `${STAPEL} – Brief 1 von 2.pdf`, name: `${STAPEL} – Brief 1 von 2.pdf`, groesse: 41, geaendert: 0, stufe: 5, sha256: "a1".repeat(32), textQuelle: "ocr",
    volltext: "Stadtwerke Beispielstadt GmbH\nRechnung Nr. 7001\nDatum: 03.03.2026\nRechnungsbetrag 81,00 EUR", herkunft: { datei: STAPEL, groesse: 9000, seiten: [1] },
    felder: { kategorie: { wert: "Wohnen", sicher: true, grund: "erfunden", quelle: "du" }, schriftstueck: { wert: "Rechnung", sicher: true, grund: "erfunden", quelle: "regel" } }, bestaetigt: { kategorie: true } },
  { pfad: `${STAPEL} – Brief 2 von 2.pdf`, name: `${STAPEL} – Brief 2 von 2.pdf`, groesse: 42, geaendert: 0, stufe: 5, sha256: "a2".repeat(32), textQuelle: "ocr",
    volltext: "Muster Versicherung AG\nBeitragsrechnung 2026\nBeitrag 214,50 EUR", herkunft: { datei: STAPEL, groesse: 9000, seiten: [2, 3] },
    felder: { kategorie: { wert: "Versicherungen", sicher: true, grund: "erfunden", quelle: "du" } }, bestaetigt: { kategorie: true } },
  { pfad: "Scans/Scan_2026-12-21_10-00-00.jpg", name: "Scan_2026-12-21_10-00-00.jpg", groesse: 43, geaendert: 0, stufe: 5, sha256: "a3".repeat(32), textQuelle: "ocr",
    volltext: "Erfundener Kassenbon Bäckerei Probe 4,20 EUR", felder: { kategorie: { wert: "Haushalt", sicher: true, grund: "erfunden", quelle: "du" } }, bestaetigt: { kategorie: true } },
  { pfad: "Brief.txt", name: "Brief.txt", groesse: 44, geaendert: 0, stufe: 5, sha256: "a4".repeat(32), textQuelle: "text",
    volltext: "Erfundener Brief des Amtes Probstadt vom 01.12.2026", felder: { kategorie: { wert: "Behörden", sicher: true, grund: "erfunden", quelle: "du" } }, bestaetigt: { kategorie: true } },
];
async function seed(p) {
  await p.goto(`${ORIGIN}/leer.html`);
  await p.evaluate(`(async () => { ${IDB}
    const alte = ${JSON.stringify(ALTE)};
    await idb("DateiOrganizer1", "kv", "readwrite", (s) => s.put({ fassung: 1, ordnerName: "Ausgewählte Dateien", quelle: "auswahl", stufe: 5, dateien: alte, verlauf: [], regeln: [], zeit: new Date().toISOString() }, "zustand"));
    for (const d of alte) await idb("DateiOrganizerDateien1", "dateien", "readwrite", (s) => s.put({ blob: new Blob([d.volltext]), groesse: d.volltext.length, zeit: Date.now() }, d.pfad.split(" › ")[0]));
  })()`);
}
/** Alles Alte noch da (Eintrag, Text, Herkunft, Stufe, Felder, Gerätekopie)? */
async function altDa(p, was) {
  await p.waitForTimeout(1200);
  const st = await stand(p), fehlt = [];
  for (const a of ALTE) {
    const d = st.dateien.find((x) => x.pfad === a.pfad);
    if (!d) { fehlt.push(`${a.pfad}: weg`); continue; }
    if ((d.volltext || "") !== a.volltext) fehlt.push(`${a.pfad}: Text anders`);
    if (JSON.stringify(d.herkunft || null) !== JSON.stringify(a.herkunft || null)) fehlt.push(`${a.pfad}: Herkunft anders`);
    if (d.stufe < a.stufe) fehlt.push(`${a.pfad}: Stufe ${d.stufe}`);
    if (d.felder?.kategorie?.wert !== a.felder.kategorie.wert) fehlt.push(`${a.pfad}: Bereich anders`);
    if (!st.kopien.includes(a.pfad)) fehlt.push(`${a.pfad}: Gerätekopie weg`);
  }
  soll(`${was}: alle 4 alten Einträge mit Text, Stapel-Herkunft, Stand und Gerätekopie da (${st.dateien.length} in der Liste)`, !fehlt.length, fehlt.slice(0, 4).join(" · "));
  return st;
}
const warteLesen = (p, n) => p.waitForFunction((n) => { const s = document.querySelector('[data-zahl="gesamt"]')?.textContent || ""; return parseInt(s, 10) >= n && !document.querySelector("[data-ladebalken]"); }, n, { timeout: 120000 }).catch(() => {});
const neuDa = async (p, pfad) => (await stand(p)).dateien.some((d) => d.pfad === pfad);

async function opfsOrdner(p, name, dateien) {
  await p.evaluate(async ([name, dateien]) => {
    const w = await navigator.storage.getDirectory(); try { await w.removeEntry(name, { recursive: true }); } catch { /* neu */ }
    const o = await w.getDirectoryHandle(name, { create: true });
    for (const [n, t] of dateien) { const f = await o.getFileHandle(n, { create: true }); const s = await f.createWritable(); await s.write(t); await s.close(); }
    window.showDirectoryPicker = async () => o;
  }, [name, dateien]);
}

try {
  console.log(`Einstiege legen dazu${G && !SAB ? " (Gegenprobe: alter Organizer)" : ""}`);
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript(() => { try { localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ } });
  const p = await k.newPage(); p.setDefaultTimeout(G ? 8000 : 20000);
  const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  p.on("dialog", (d) => void d.accept()); // schlimmster Fall: wer „OK“ tippt
  await seed(p);
  await p.goto(basis + "#ordner"); await warteLesen(p, 4);
  soll("Ausgangslage geladen (Stapel mit 2 Briefen, Scan, Brief)", parseInt(await p.locator('[data-zahl="gesamt"]').textContent().catch(() => "0"), 10) === 4);

  // 1 Einzelne Dateien
  await p.locator("[data-dateien-eingabe]").setInputFiles([txt("Neu-Einzeln.txt", "Erfundene Notiz eins")]); await warteLesen(p, 5);
  await altDa(p, "Einzelne Dateien"); soll("Einzelne Dateien: neue Datei dazu", await neuDa(p, "Neu-Einzeln.txt"));
  // 2 gleicher Name, anderer Inhalt
  await p.locator("[data-dateien-eingabe]").setInputFiles([txt("Brief.txt", "Erfundener anderer Brief mit demselben Namen")]); await warteLesen(p, 6);
  await altDa(p, "gleicher Name „Brief.txt“, anderer Inhalt"); soll("gleicher Name: neue Datei als „Brief (2).txt“ dazu", await neuDa(p, "Brief (2).txt"));
  // 3 Hineinziehen auf die Fläche (so legen FA/PA „Im Organizer ansehen“ hinein)
  await p.evaluate(() => { const dt = new DataTransfer(); dt.items.add(new File(["Erfundene Notiz gezogen"], "Neu-Gezogen.txt", { type: "text/plain" }));
    const z = document.querySelector("[data-ablage]"); z.dispatchEvent(new DragEvent("dragover", { dataTransfer: dt, bubbles: true, cancelable: true })); z.dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true })); });
  await warteLesen(p, 7); await altDa(p, "Hineinziehen auf die Fläche"); soll("Hineinziehen: neue Datei dazu", await neuDa(p, "Neu-Gezogen.txt"));
  // 4 Foto / Scan
  const png = Buffer.from(await p.evaluate(() => { const c = document.createElement("canvas"); c.width = 120; c.height = 80; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 120, 80); g.fillStyle = "#000"; g.fillText("Bon 4,20", 10, 40); return c.toDataURL("image/png").split(",")[1]; }), "base64");
  if (await p.locator("[data-kamera-eingabe]").count()) {
    await p.locator("[data-kamera-eingabe]").setInputFiles([{ name: "foto.png", mimeType: "image/png", buffer: png }]);
    await p.locator("[data-scan-fertig]").click({ timeout: 15000 }).catch((e) => console.log("    (Scan-Knopf: " + String(e).slice(0, 120) + ")")); await warteLesen(p, 8);
    if (process.env.DO_DEBUG) console.log("    Meldung:", await p.locator("[data-meldung]").first().innerText().catch(() => "-"));
    await altDa(p, "Foto / Scan"); soll("Scan: neue Datei dazu", (await stand(p)).dateien.some((d) => /^Scan_/.test(d.name) && d.pfad !== ALTE[2].pfad));
  } else soll("Foto / Scan: Knopf da", false);
  const vorTest = (await stand(p)).dateien.length;
  // 5 Testordner (ein anderer Ordner: vorher Rückfrage „OK = ersetzen“)
  await p.locator("[data-testordner]").click(); await warteLesen(p, vorTest + 100);
  await altDa(p, "Testordner (anderer Ordner, Rückfrage mit OK beantwortet)");
  // 6 Tipp auf die Fläche (Ordner am PC)
  const vorPc = (await stand(p)).dateien.length;
  await opfsOrdner(p, "Belege-PC", [["PC-Notiz.txt", "Erfundene Notiz am PC"]]);
  await p.locator("[data-ablage]").click(); await warteLesen(p, vorPc + 1);
  await altDa(p, "Tipp auf die Fläche (Ordner am PC)"); soll("Ordner am PC: neue Datei dazu", (await stand(p)).dateien.some((d) => /PC-Notiz\.txt$/.test(d.pfad)));
  // 7 „Ordner hochladen“
  const vorOh = (await stand(p)).dateien.length;
  await opfsOrdner(p, "Belege-Hoch", [["Hoch-Notiz.txt", "Erfundene Notiz hochgeladen"]]);
  await p.locator("[data-ordner-hochladen]").click(); await warteLesen(p, vorOh + 1);
  await altDa(p, "„Ordner hochladen“"); soll("Ordner hochladen: neue Datei dazu", (await stand(p)).dateien.some((d) => /Hoch-Notiz\.txt$/.test(d.pfad)));
  soll("keine Fehler in der Seite", fehler.length === 0, fehler.slice(0, 2).join(" | "));
  const n0 = (await stand(p)).dateien.length;

  console.log(`Liste übersteht a–e${SAB ? " (Selbst-Gegenprobe: gemerkter Stand gelöscht)" : ""}`);
  const sabotage = async (ctx = k) => { if (!SAB) return; const q = await ctx.newPage(); await q.goto(`${ORIGIN}/leer.html`); await q.evaluate(`(async () => { ${IDB} await idb("DateiOrganizer1", "kv", "readwrite", (s) => s.delete("zustand")); await idb("DateiOrganizerDateien1", "dateien", "readwrite", (s) => s.clear()); })()`); await q.close(); };
  const zahl = async (pg) => (await stand(pg)).dateien.length;
  // (d) Seitenwechsel
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500); await p.evaluate(() => { location.hash = "finden"; }); await p.waitForTimeout(500); await p.evaluate(() => { location.hash = "ordner"; });
  await sabotage(); await altDa(p, "(d) Seitenwechsel"); soll(`(d) Seitenwechsel: ${n0} Einträge gemerkt`, (await zahl(p)) === n0);
  // (e) Neuladen
  await sabotage(); await p.reload(); await warteLesen(p, n0); await altDa(p, "(e) Neuladen"); soll(`(e) Neuladen: ${n0} Einträge`, parseInt(await p.locator('[data-zahl="gesamt"]').textContent().catch(() => "0"), 10) === n0);
  // (a) schließen und wieder öffnen
  await p.close(); await sabotage();
  const p2 = await k.newPage(); await p2.goto(basis + "#ordner"); await warteLesen(p2, n0);
  await altDa(p2, "(a) schließen und wieder öffnen"); soll(`(a) wieder geöffnet: ${n0} Einträge`, parseInt(await p2.locator('[data-zahl="gesamt"]').textContent().catch(() => "0"), 10) === n0);
  // (c) im Rahmen einer Akte: „‹ Akte“ (Seite weg) und zurück
  await p2.close();
  const p3 = await k.newPage(); await p3.addInitScript(() => { window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }) }; });
  await p3.goto(basis + "#ordner"); await warteLesen(p3, n0); await p3.goto(`${ORIGIN}/leer.html`); await sabotage(); await p3.goto(basis + "#ordner"); await warteLesen(p3, n0);
  await altDa(p3, "(c) im Rahmen weg und zurück"); soll(`(c) im Rahmen zurück: ${n0} Einträge`, parseInt(await p3.locator('[data-zahl="gesamt"]').textContent().catch(() => "0"), 10) === n0);
  await p3.close(); await k.close();
  // (b) Update: die alte Fassung legt die Liste an, die neue öffnet sie
  if (ALT) {
    const kb = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const pb = await kb.newPage(); pb.on("dialog", (d) => void d.accept());
    await seed(pb); await pb.goto(`${ORIGIN}/alt/app/#ordner`); await warteLesen(pb, 4);
    await pb.locator("[data-dateien-eingabe]").setInputFiles([txt("Alt-Notiz.txt", "Erfundene Notiz der alten Fassung")]); await warteLesen(pb, 5); await pb.waitForTimeout(1200);
    await pb.goto(`${ORIGIN}/leer.html`); await sabotage(kb);
    const pn = await kb.newPage(); await pn.goto(basis + "#ordner"); await warteLesen(pn, 5);
    await altDa(pn, "(b) Update 0.4.49 → neu"); soll("(b) Update: auch die in der alten Fassung gewählte Datei samt Kopie da", (await stand(pn)).dateien.some((d) => d.pfad === "Alt-Notiz.txt") && (await stand(pn)).kopien.includes("Alt-Notiz.txt"));
    await kb.close();
  } else console.log("  · (b) übersprungen: --alt <Stand 0.4.49> fehlt");
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT`); process.exit(rot >= 1 ? 1 : 0); }
console.log(`Dazu legen: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
