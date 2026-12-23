// Probe „dieselbe Datei nicht immer wieder an Claude“ (0.4.57, HS5/Klaus 23.12.2026: eine Datei 3–4-mal geschickt, jedes Mal wieder offen). Gestellte Hülle, nur erfundene Daten.
//  W  die KI widerspricht einem bestätigten Dokument mit derselben Nummer → bleibt offen MIT Grund, geht nicht noch einmal hinaus
//  K  unlesbare Antwort → nach zwei Versuchen Rückfrage und Grund statt still weiter
//  N  Claude unsicher („niedrig“) → die Schlusszeile sagt, dass der Haken fehlt
//  J  „Trotzdem senden“ (Rückfrage bestätigt) sendet wirklich
//   node tests/ki-schleife-probe.mjs                         → grün
//   node tests/ki-schleife-probe.mjs --wurzel <alter Stand>  → Gegenprobe: muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const GEGEN = process.argv.includes("--wurzel");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };

const W = (wert, sicher, grund, quelle = "regel") => ({ wert, sicher, grund, quelle });
const T = (m) => `Probhandel KG · Industriestraße 9 · 01234 Probstadt\nHerrn\nErik Probemann\nLindenweg 4\n12345 Beispielstadt\nEntgeltabrechnung ${m} 2025\nPersonalnummer: 004711\nGesamt-Brutto 3.100,00 EUR\nAuszahlung 2.051,17 EUR`;
const FP = ["kategorie", "schriftstueck", "absender", "datum", "frist", "betrag", "betrifft"];
const brief = (n, m, felder) => ({ pfad: `Lohn/${n}.pdf`, name: `${n}.pdf`, art: "pdf", groesse: 2000 + m.length, geaendert: 0, stufe: 5, kopfText: T(m), volltext: T(m), felder: { schriftstueck: W("Abrechnung", true, "Überschrift"), datum: W("2025-01-31", true, "Abrechnungsmonat"), nummern: [{ art: "Personalnummer", wert: "004711" }], ...felder } });
const jan = brief("januar", "Januar", { absender: W("Probhandel KG", true, "von dir bestätigt", "du"), kategorie: W("Rente, Arbeit & Sozialversicherung", true, "von dir bestätigt", "du") });
jan.bestaetigt = { absender: true, kategorie: true, schriftstueck: true, datum: true }; jan.haken = true; jan.hakenFp = FP.map((k) => jan.felder[k]?.wert ?? "").join("\u241f");
const feb = brief("februar", "Februar", { absender: W("Probhandel", false, "Briefkopf (unsicher)"), kategorie: W("Einkäufe, Rechnungen & Garantien", false, "Wortmodell (unsicher)"), schriftstueck: W("Rechnung", false, "unsicher"), betrifft: W("Erik Probemann", false, "nur ein Vorschlag") });
const HUELLE = () => { window.__fragen = 0; const f = window.__fall;
  window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), kiDirekt: async () => ({ fragen: async (text) => { window.__fragen++;
    if (f === "kaputt") return "Entschuldigung, dabei kann ich nicht helfen.";
    const id = text.match(/"auftrag"\s*:\s*"(S[^"]+)"/)?.[1], ks = [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
    return "```json\n" + JSON.stringify({ auftrag: id, plan: ks.map((x) => ({ kennung: x, fach: "Rente, Arbeit & Sozialversicherung", art: "Gehaltsabrechnung", absender: f === "schreibung" ? "Probhandel" : "Fremdfirma Beispiel GmbH", sicher: f === "niedrig" ? "niedrig" : "hoch", begruendung: "Lohn." })) }) + "\n```"; } }) }; };
const idb = (p, wert) => p.evaluate((w) => new Promise((ok) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const s = r.result.transaction("kv", w ? "readwrite" : "readonly").objectStore("kv"), q = w ? s.put(w, "zustand") : s.get("zustand"); q.onsuccess = () => { const v = q.result; r.result.close(); ok(v); }; }; }), wert);
const browser = await chromium.launch(); const { kernStand } = await import("./_kern-stand.mjs");
async function seite(fall, liste = [jan, feb]) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 } }), stand = await kernStand(WURZEL);
  await k.addInitScript(([f, s]) => { window.__fall = f; localStorage.setItem("do-ki-rueckfragen", "aus"); localStorage.setItem("do-kern-stand-v1", s); }, [fall, stand]); await k.addInitScript(HUELLE);
  const p = await k.newPage(); p.setDefaultTimeout(GEGEN ? 6000 : 15000); p.dialoge = []; p.ja = false; p.on("dialog", (d) => { p.dialoge.push(d.message()); void (p.ja ? d.accept() : d.dismiss()); });
  await p.goto(basis + "#ordner"); await p.waitForTimeout(700); await idb(p, { dateien: liste, stufe: 5, verlauf: [], regeln: [], ordnerName: "Lohn", quelle: "auswahl" });
  await p.reload(); await p.waitForTimeout(2500); await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForSelector("[data-ki-sortieren]"); await p.waitForTimeout(500); return { k, p };
}
const info = (p) => p.locator("[data-ki-info]").first().innerText().catch(() => ""), fragen = (p) => p.evaluate(() => window.__fragen);
/** Eine Runde: die Datei wählen und an Claude senden, danach (wenn es geht) alles übernehmen. */
async function runde(p, uebernehmen = true) {
  const b = p.locator("[data-ki-direkt]").first(); if (!(await b.count()) || !(await b.isEnabled())) return "gesperrt";
  await b.click(); await p.waitForTimeout(1200); await p.waitForFunction(() => !document.querySelector("[data-ki-direkt-lauf]")).catch(() => {});
  const t = await info(p), u = p.locator("[data-ki-bestaetigen]"); if (uebernehmen && await u.count() && await u.isEnabled()) { await u.click(); await p.waitForTimeout(900); return `${t} || ${await info(p)}`; } return t; }
try {
  { console.log("W: Widerspruch zu einem bestätigten Dokument"); const { k, p } = await seite("wider");
    const vorher = (await idb(p)).dateien.find((d) => d.name.startsWith("februar") || d.pfad.endsWith("februar.pdf")).felder.absender; console.log(`    Ausgangslage Absender: ${vorher?.wert} (${vorher?.grund})`);
    // eine einzelne Datei wählen – wie „Mit KI bearbeiten“ an der Zeile
    const texte = []; for (let i = 0; i < 4; i++) texte.push(await runde(p)); texte.forEach((t, i) => console.log(`    Runde ${i + 1}: ${t.slice(0, 330)}`));
    const d = (await idb(p)).dateien.find((x) => x.pfad.endsWith("februar.pdf"));
    soll(`bestätigter Wert bleibt (${d.felder.absender?.wert})`, d.felder.absender?.wert === "Probhandel KG");
    soll("nach dem Übernehmen steht da, was offen ist und warum", /Absender/.test(texte[0]) && /Fremdfirma Beispiel GmbH/.test(texte[0]) && /von Hand/.test(texte[0]));
    const n = await fragen(p); soll(`vier Runden, höchstens zwei Anfragen an Claude (${n})`, n >= 1 && n <= 2); await k.close(); }
  { console.log("K: unlesbare Antwort"); const { k, p } = await seite("kaputt"); const texte = []; for (let i = 0; i < 4; i++) texte.push(await runde(p)); texte.forEach((t, i) => console.log(`    Runde ${i + 1}: ${t.slice(0, 260)}`));
    const n = await fragen(p); soll(`vier Tipps, höchstens zwei Versuche mit je einer Nachforderung (${n} Anfragen)`, n >= 2 && n <= 4);
    soll("danach steht der Grund da und was zu tun ist", /Nicht noch einmal gesendet/.test(texte[3]) && /von Hand/.test(texte[3]));
    soll("die Rückfrage nennt die Kosten", p.dialoge.some((x) => /kostet/.test(x)));
    p.ja = true; await runde(p); const m = await fragen(p); soll(`J: „Trotzdem senden“ sendet wirklich (${n} → ${m})`, m > n);
    soll("gemerkt werden nur Hash und Zahl, kein Name", await p.evaluate(() => { const v = localStorage.getItem("do-ki-versuche-v1") || ""; return v.length > 4 && !/februar|Lohn|Prob/i.test(v); })); await k.close(); }
  { console.log("G: nur andere Schreibung („Probhandel“ statt „Probhandel KG“)"); const { k, p } = await seite("schreibung"); const t = await runde(p); console.log(`    ${t.slice(0, 300)}`); const d = (await idb(p)).dateien.find((x) => x.pfad.endsWith("februar.pdf"));
    soll(`kein Widerspruch: Datei fertig, bestätigter Name bleibt (${d.felder.absender?.wert}, sicher ${d.felder.absender?.sicher})`, d.felder.absender?.wert === "Probhandel KG" && d.felder.absender?.sicher === true && /1 Datei fertig sortiert/.test(t)); await k.close(); }
  { console.log("A: „Mit KI einordnen“ an einer angehakten Datei – die übrigen angehakten der Gruppe");
    const drei = ["a", "b", "c"].map((n) => { const d = brief(n, n, { absender: W(`Amt ${n}`, true, "von dir bestätigt", "du"), kategorie: W("Finanzen & Konten", true, "von dir bestätigt", "du") }); d.felder.nummern = []; d.volltext = d.kopfText = `Schreiben ${n} vom Amt\nWir teilen Ihnen den Stand Ihres Vorgangs mit, bitte aufbewahren.`; d.vorgang = "Gemeinsamer Vorgang"; d.bestaetigt = { absender: true, kategorie: true }; d.haken = true; d.hakenFp = FP.map((k) => d.felder[k]?.wert ?? "").join("\u241f"); return d; });
    const { k, p } = await seite("gut", drei); await p.locator("[data-sicherliste] [data-stift]").first().click(); await p.locator("button:has-text(\"Mit KI einordnen\")").first().click(); await p.waitForTimeout(500); console.log(`    ${(await runde(p)).slice(0, 260)}`); const t = await p.locator("[data-vorbild-angebot]").innerText().catch(() => ""); console.log(`    ${t.replace(/\n/g, " | ").slice(0, 200)}`);
    soll("Rückfrage „auch bei 2 weiteren …?“ nach der KI", /2 weiteren/.test(t) && /mit angehakt/.test(t)); await k.close(); }
  { console.log("N: Claude unsicher"); const { k, p } = await seite("niedrig"); const t = await runde(p, false); console.log(`    ${t.slice(0, 260)}`); soll("die Schlusszeile sagt, dass der Haken fehlt und die Datei sonst offen bleibt", /ohne Haken/.test(t) && /offen/.test(t)); await k.close(); }
} catch (e) { rot++; console.log(`  ✗ ROT: abgebrochen – ${String(e.message || e).split("\n")[0]}`); }
await browser.close(); server.close(); console.log(`KI-Schleife: ${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0);
