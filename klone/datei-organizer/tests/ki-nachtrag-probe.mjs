// Probe Nachtrag HS4 (17.12.2026) – Auftragstext nie aufbewahren, Gesundheit, Zahlenzeile. Nur erfundene Daten.
//  a  Datei entfernt (Papierkorb) → ihr Text geht beim nächsten Kopieren nicht mehr hinaus; Direkt sendet sie nicht (auch nicht doppelt)
//  b  Text berichtigt („Text bearbeiten“) → der neue Text geht hinaus, nicht der alte
//  c  Direkt-Weg nach erledigtem Lauf + neuen Dateien → die neuen gehen hinaus (nicht „0 Aufträge“)
//  G1 Arztunterlagen (Bereich/Art/Arzt im Kopf/ICD) gehen ab Werk nicht mit, Zeile „… gehen nicht mit · freigeben“
//  Z  Zahlenzeile „n Dateien → m gehen an die KI (…)“, Bestätigung „… kopiert – m Schriftstücke“
//   node tests/ki-nachtrag-probe.mjs                        → grün
//   node tests/ki-nachtrag-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const G = process.argv.includes("--wurzel");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const txt = (name, s) => ({ name, mimeType: "text/plain", buffer: Buffer.from(s) });
const brief = (i, extra = "") => txt(`notiz_${String(i).padStart(3, "0")}.txt`, `Mitteilung Nummer ${i}${extra}\nDer Vereinsvorstand teilt mit, dass das Treffen am Donnerstag stattfindet. Bitte Bescheid geben.\nGruß der Vorstand`);
async function laden(k, dateien, rahmen) {
  const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
  const fehler = []; p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + "#ordner"); await p.waitForTimeout(500);
  await p.locator("[data-dateien-eingabe]").setInputFiles(dateien);
  await p.waitForFunction((n) => !document.querySelector("[data-ladeanzeige]") && new RegExp(`${n} Dateien|${n} im Eingang`).test(document.body.innerText), dateien.length, { timeout: 90000 }).catch(() => {});
  await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(300);
  return { p, fehler };
}
const auftragAus = async (p) => (await p.evaluate(() => window.__kopiert.at(-1))) || "";
const planFuer = (text, mitNr = true) => { const nr = /⟦AUFTRAG ([^⟧]+)⟧/.exec(text)?.[1]; const k = [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
  return "```json\n" + JSON.stringify({ ...(mitNr && nr ? { auftrag: nr } : {}), plan: k.map((x) => ({ kennung: x, bereich: "Verträge & Abonnements", fristen: [], sicher: "hoch", begruendung: "Verein." })) }) + "\n```"; };
const browser = await chromium.launch();
const mkCtx = async (direkt) => { const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await k.addInitScript((dr) => { window.__kopiert = []; window.__gesendet = []; window.open = () => null;
    try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
    try { localStorage.setItem("do-ki-weg", dr ? "direkt" : "kopieren"); localStorage.setItem("do-ki-rueckfragen", "aus"); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ }
    if (dr) window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), kiDirekt: async () => ({ fragen: async (text) => { window.__gesendet.push(text); const id = /"auftrag":"(S[^"]+)"/.exec(text)?.[1] || /⟦AUFTRAG ([^⟧]+)⟧/.exec(text)?.[1]; const kk = [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
      return "```json\n" + JSON.stringify({ auftrag: id, plan: kk.map((x) => ({ kennung: x, bereich: "Verträge & Abonnements", fristen: [], sicher: "hoch", begruendung: "Verein." })) }) + "\n```"; } }) };
  }, direkt); return k; };
const letzte = (p) => p.evaluate(() => window.__kopiert.at(-1) || "");
try {
  console.log("a: entfernte Datei geht nicht mehr hinaus (Kopierweg)");
  { const k = await mkCtx(false); const { p } = await laden(k, [brief(1, " MARKE-EINS"), brief(2, " MARKE-ZWEI"), brief(3, " MARKE-DREI")]);
    for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const vor = await letzte(p);
    const zeile = p.locator("[data-pruef]").filter({ hasText: "notiz_002" }).first();
    await zeile.locator("[data-pruef-papierkorb]").click().catch(() => {}); await p.waitForTimeout(600);
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(500);
    const nach = await letzte(p);
    soll(`vorher MARKE-ZWEI im Auftrag (${/MARKE-ZWEI/.test(vor)}), nach dem Papierkorb nicht mehr (${!/MARKE-ZWEI/.test(nach)}), die anderen schon`, /MARKE-ZWEI/.test(vor) && !!nach && !/MARKE-ZWEI/.test(nach) && /MARKE-EINS/.test(nach));
    await k.close(); }

  console.log("b: berichtigter Text geht hinaus");
  { const k = await mkCtx(false); const { p } = await laden(k, [brief(1, " ALTWORT"), brief(2), brief(3)]);
    for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const zeile = p.locator("[data-pruef]").filter({ hasText: "notiz_001" }).first();
    await zeile.locator("[data-auge]").click().catch(() => {}); await p.waitForTimeout(400);
    await p.locator("[data-erkannter-text] summary").first().click().catch(() => {});
    await p.locator("[data-text-bearbeiten]").first().click().catch(() => {});
    const feld = p.locator("[data-text-feld]").first();
    if (await feld.count()) { await feld.fill((await feld.inputValue()).replace("ALTWORT", "NEUWORT")); await p.locator("[data-text-speichern]").first().click().catch(() => {}); }
    await p.waitForTimeout(700);
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(500);
    const t = await letzte(p);
    soll(`Kopie trägt den neuen Text (NEUWORT ${/NEUWORT/.test(t)}, ALTWORT ${/ALTWORT/.test(t)})`, /NEUWORT/.test(t) && !/ALTWORT/.test(t));
    await k.close(); }

  console.log("a/c: Direkt-Weg – nach Entfernen nicht doppelt, nach erledigt + neuen Dateien die neuen");
  { const k = await mkCtx(true); const { p } = await laden(k, [brief(1, " MARKE-EINS"), brief(2, " MARKE-ZWEI"), brief(3, " MARKE-DREI")]);
    await p.locator("[data-ki-direkt]").first().click().catch(() => {}); await p.waitForFunction(() => /Vorschläge aus \d+ Aufträgen/.test(document.querySelector("[data-ki-info]")?.textContent || ""), null, { timeout: G ? 15000 : 60000 }).catch(() => {});
    // a (Direkt, „KI fragt erst nach“ aus): eine Datei entfernen, noch einmal Direkt – die entfernte geht nicht (wieder) hinaus
    await p.evaluate(() => { window.__gesendet = []; });
    await p.locator("[data-ki-zeile]").filter({ hasText: "notiz_002" }).locator("[data-papierkorb]").first().click().catch(() => {}); await p.waitForTimeout(600);
    await p.locator("[data-ki-direkt]").first().click().catch(() => {}); await p.waitForTimeout(2500);
    const ges0 = await p.evaluate(() => window.__gesendet.join("\n---\n"));
    // 2.28.124 (Klaus: „Fertiges geht nicht noch einmal hinaus“): die übrigen haben schon einen Vorschlag – ein zweites „An Claude senden“ schickt sie nicht noch einmal
    const info0 = await p.locator("[data-ki-info]").innerText().catch(() => "");
    soll(`a (Direkt): nach dem Entfernen geht MARKE-ZWEI nicht mehr hinaus (${!/MARKE-ZWEI/.test(ges0)}), die übrigen mit Vorschlag auch nicht (${!/MARKE-EINS/.test(ges0)}; „${info0.slice(0, 50)}“)`, !/MARKE-ZWEI/.test(ges0) && !/MARKE-EINS/.test(ges0) && /schon einen Vorschlag/.test(info0));
    await p.locator("[data-ki-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(900);
    await p.evaluate(() => { window.__gesendet = []; location.hash = "ordner"; }); await p.waitForTimeout(300);
    await p.locator("[data-dateien-eingabe]").setInputFiles([brief(11, " NEU-A"), brief(12, " NEU-B")]);
    await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]") && /4 Dateien|4 im Eingang/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
    await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(500);
    for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
    await p.locator("[data-ki-direkt]").first().click().catch(() => {}); await p.waitForTimeout(2500);
    const ges = await p.evaluate(() => window.__gesendet.join("\n---\n")), info = await p.locator("[data-ki-info]").innerText().catch(() => "");
    soll(`c: zweiter Lauf sendet die neuen (NEU-A/B ${/NEU-A/.test(ges) && /NEU-B/.test(ges)}), nicht die alten (${!/MARKE-EINS/.test(ges)}), nicht „0 Aufträge“ („${info.slice(0, 60)}“)`, /NEU-A/.test(ges) && /NEU-B/.test(ges) && !/MARKE-EINS/.test(ges) && !/aus 0 Aufträgen/.test(info));
    await k.close(); }

  console.log("G1: Arztunterlagen gehen ab Werk nicht mit");
  { const k = await mkCtx(false);
    const ARZT = [txt("au.txt", "Arbeitsunfähigkeitsbescheinigung\nErstbescheinigung\narbeitsunfähig seit 03.11.2026 voraussichtlich bis 14.11.2026\nPraxisstempel"),
      txt("vo.txt", "Verordnung Physiotherapie\n6 Einheiten Krankengymnastik\nHeilmittel nach Diagnose\nausgestellt am 03.11.2026"),
      txt("ab.txt", "Praxis Dr. Distelkamp\nHasenkamp 7, 24999 Beispielhausen\nArztbrief vom 05.11.2026\nDiagnose: arterielle Hypertonie, Therapie Ramipril."),
      txt("icd.txt", "Mitteilung an die Kasse\nUnterlagen zur Abrechnung\nDiagnose nach ICD-10: M51.2 Bandscheibenverlagerung\nBehandlungszeitraum November 2026"),
      txt("rz.txt", "Rezept\nIbuprofen 400 mg, 20 Stück\nausgestellt am 03.11.2026\nfür die Hausapotheke")];
    const { p } = await laden(k, [...ARZT, brief(1, " MARKE-EINS"), brief(2, " MARKE-ZWEI")]);
    for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
    const zeile = await p.locator("[data-ki-gesundheit]").innerText().catch(() => "");
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const t = await letzte(p);
    const drin = ["Arbeitsunfähigkeit", "Physiotherapie", "Arztbrief", "M51.2", "Ibuprofen"].filter((w) => t.includes(w));
    soll(`Keine der 5 Arztunterlagen im Auftrag (drin: ${drin.join(", ") || "keine"}), die Notizen schon`, drin.length === 0 && /MARKE-EINS/.test(t));
    soll(`Zeile „5 Gesundheitsunterlagen gehen nicht mit · Diese 5 jetzt mitsenden“ („${zeile.replace(/\s+/g, " ").slice(0, 80)}“)`, /5 Gesundheitsunterlagen gehen nicht mit/.test(zeile) && /Diese 5 jetzt mitsenden/.test(zeile));
    await k.close(); }

  console.log("D2: Gesundheitsriegel – weitere Fachrichtungen; Heizungs-„Diagnose“ und AU-Klausel im Arbeitsvertrag halten nicht");
  { const k = await mkCtx(false);
    const POS = [txt("p1.txt", "Ärztliche Bescheinigung\nzur Vorlage beim Arbeitgeber\nausgestellt am 03.11.2026\nPOS-EINS"),
      txt("p2.txt", "Orthopädische Gemeinschaftspraxis am Park\nTermin zur Nachkontrolle am 12.11.2026\nPOS-ZWEI"),
      txt("p3.txt", "Mutterpass\nUntersuchung in der 20. Woche\nPOS-DREI"),
      txt("p4.txt", "Medikationsplan\nIbuprofen 400 mg morgens\nstand 03.11.2026\nPOS-VIER"),
      txt("p5.txt", "Bescheid über den Pflegegrad\nPflegegrad 2 ab 01.12.2026\nPOS-FUENF"),
      // HS4 17.12. (Runde 4): Betreuungsbeschluss/Betreuungsgericht immer Gesundheit, auch ohne „Diagnose“
      txt("p6.txt", "Amtsgericht Beispielstadt – Betreuungsgericht\nBeschluss vom 03.11.2026\nDie Betreuung wird für ein Jahr verlängert.\nPOS-SECHS")];
    const NEG = [txt("n1.txt", "Heizungsbau Beispiel GmbH\nWartungsbericht\nDiagnose: Brenner verschmutzt, Fehlercode E04\nKosten 89,00 EUR\nNEG-EINS"),
      txt("n2.txt", "Arbeitsvertrag\nzwischen Beispiel GmbH und dem Arbeitnehmer\n§ 7 Im Falle der Arbeitsunfähigkeit ist der Arbeitgeber unverzüglich zu informieren.\nNEG-ZWEI"),
      // HS4 17.12. (Runde 4): Tierarzt/Tierklinik ist keine Gesundheitsunterlage eines Menschen
      txt("n3.txt", "Tierarztpraxis am Deich\nDr. med. vet. Ilka Probestein\nRechnung Nr. 4711\nBehandlung und Impfung Hund „Bello“, Befund unauffällig\n78,40 EUR\nNEG-DREI")];
    const { p } = await laden(k, [...POS, ...NEG, brief(1, " MARKE-EINS")]);
    for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const t = await letzte(p);
    const posDrin = ["POS-EINS", "POS-ZWEI", "POS-DREI", "POS-VIER", "POS-FUENF", "POS-SECHS"].filter((w) => t.includes(w)), negFehlt = ["NEG-EINS", "NEG-ZWEI", "NEG-DREI"].filter((w) => !t.includes(w));
    soll(`Gesundheit bleibt hier (drin: ${posDrin.join(",") || "keine"}), Heizung/Arbeitsvertrag/Tierarzt gehen mit (fehlen: ${negFehlt.join(",") || "keine"})`, posDrin.length === 0 && negFehlt.length === 0 && /MARKE-EINS/.test(t));
    await k.close(); }

  console.log("Ü: Übersicht nur aus personensicheren Angaben (HS4-Warnung aus FA #415)");
  { const k = await mkCtx(false);
    await k.addInitScript(() => { window.__kiLeckProbe = "XQ-LECK-7"; });
    const { p } = await laden(k, [brief(1), brief(2), brief(3), brief(4), brief(5), brief(6, " XQ-LECK-7")]);
    await p.waitForTimeout(1500);
    await p.goto(basis + "version.json"); await p.waitForTimeout(600);
    await p.evaluate(async () => { const ABS = { "notiz_001": "Herrn · Tore Sandmoor", "notiz_002": "Kontoinhaber Tore Sandmoor", "notiz_003": "SANDMOOR TORE", "notiz_004": "Praxis Dr. Distelkamp", "notiz_005": "Stadtwerke Beispielstadt GmbH", "notiz_006": "Stadtwerke Beispielstadt GmbH" };
      await new Promise((ok, nein) => { const r = indexedDB.open("DateiOrganizer1", 1); r.onerror = nein; r.onsuccess = () => {
        const db = r.result, t = db.transaction("kv", "readwrite"), st = t.objectStore("kv"), g = st.get("zustand");
        g.onsuccess = () => { const z = g.result; z.dateien = z.dateien.map((d) => { const key = Object.keys(ABS).find((x) => d.pfad.includes(x)); return key ? { ...d, felder: { ...d.felder, absender: { wert: ABS[key], sicher: true, grund: "Probe", quelle: "regel" } } } : d; }); st.put(z, "zustand"); };
        t.oncomplete = () => { db.close(); ok(); }; t.onerror = nein; }; }); });
    await p.goto(basis + "#sortieren"); await p.waitForFunction(() => !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(800);
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const t = await letzte(p);
    const ueb = t.split("Übersicht aller Schriftstücke")[1]?.split("\n=== ")[0] || "";
    soll(`Übersicht ohne Namen („Herrn · Name“, „Kontoinhaber Name“, GROSS, „Praxis Dr. Name“) – ${/Sandmoor|SANDMOOR|Distelkamp/.test(ueb) ? "LECK" : "dicht"}`, !!ueb && !/Sandmoor|SANDMOOR|Distelkamp|Tore\b|TORE/.test(ueb), ueb.slice(0, 300));
    soll("Übersicht: Firma bleibt lesbar, Unterlage mit Leck „ohne Angaben“", /Stadtwerke Beispielstadt GmbH/.test(ueb) && /ohne Angaben/.test(ueb), ueb.slice(0, 300));
    await k.close(); }

  console.log("T: eine Platzhalter-Tabelle je Auftrag (gleiche Nummer in Teil 1 und Teil 2) und Rückweg");
  { const k = await mkCtx(false);
    const NUM = "\nVersicherungsschein-Nr. VS-4711-0815-22\nAktenzeichen 12 O 345/26";
    // in Teil 2 steht vor der gemeinsamen Nummer eine andere (Datei 51) – ohne gemeinsame Tabelle bekäme die gemeinsame dort einen anderen Platzhalter
    const dateien = Array.from({ length: 60 }, (_, i) => brief(i + 1, i === 0 || i === 54 ? NUM : i === 50 ? "\nVersicherungsschein-Nr. VS-9999-1111-33\nAktenzeichen 7 C 88/25" : ` Akte ${i + 1}`));
    const { p } = await laden(k, dateien);
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 90000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const a1 = await letzte(p);
    await p.locator("[data-ki-antwort]").fill(planFuer(a1)).catch(() => {}); await p.locator("[data-ki-lesen]").click().catch(() => {}); await p.waitForTimeout(500);
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const a2 = await letzte(p);
    const tok = (t, wort) => new RegExp(`${wort}\\s+(⟦[A-ZÄÖÜ]+-\\d+⟧)`).exec(t)?.[1];
    const abschnitt = (t, kn) => (t.split(`=== ${kn} ===`)[1] || "").split("\n=== ")[0];
    const s1 = abschnitt(a1, "D01"), s2 = abschnitt(a2, "D55");
    const v1 = tok(s1, "Versicherungsschein-Nr\\."), v2 = tok(s2, "Versicherungsschein-Nr\\."), z1 = tok(s1, "Aktenzeichen"), z2 = tok(s2, "Aktenzeichen");
    soll(`Nummern im Klartext nirgends (${!/VS-4711|345\/26/.test(a1 + a2)}), gleicher Platzhalter in Teil 1 und 2 (Vers.-Nr. ${v1}/${v2}, Az. ${z1}/${z2})`, !/VS-4711|345\/26/.test(a1 + a2) && !!v1 && v1 === v2 && !!z1 && z1 === z2);
    // Rückweg: die Begründung der KI nennt den Platzhalter → an der Zeile steht die echte Nummer
    const nr2 = /⟦AUFTRAG ([^⟧]+)⟧/.exec(a2)?.[1]; const k55 = "D55";
    const plan2 = { auftrag: nr2, plan: [...a2.matchAll(/^=== (D\d+) ===$/gm)].map((m) => ({ kennung: m[1], bereich: "Versicherungen", fristen: [], sicher: "mittel", begruendung: m[1] === k55 ? `Ausschluss: gleiches Aktenzeichen ${z2} wie im ersten Teil.` : "Verein." })) };
    await p.locator("[data-ki-antwort]").fill("```json\n" + JSON.stringify(plan2) + "\n```").catch(() => {}); await p.locator("[data-ki-lesen]").click().catch(() => {}); await p.waitForTimeout(500);
    const zeile = await p.locator(`[data-ki-zeile="${k55}"]`).innerText().catch(() => "");
    soll(`Rückweg: an der Zeile steht die echte Nummer („${zeile.replace(/\s+/g, " ").slice(0, 120)}“)`, /12 O 345\/26/.test(zeile));
    await k.close(); }

  console.log("L: Leck-Prüfung der Akte nennt Kennungen → nur diese Datei bleibt zurück, der Rest geht");
  { const k = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await k.addInitScript(() => { window.__kopiert = []; window.open = () => null;
      try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__kopiert.push(t); } }, configurable: true }); } catch { /* */ }
      try { localStorage.setItem("do-ki-weg", "kopieren"); localStorage.setItem("do-ki-rueckfragen", "aus"); localStorage.setItem("do-liste-offen-v1", JSON.stringify({ ordner: true, pruefen: true, fertig: true, arbeit: true })); } catch { /* */ }
      window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), leckPruefen: async (t) => {
        const kn = [...t.matchAll(/=== (D\d+) ===\n([^=]*)/g)].filter((m) => /MARKE-ZWEI/.test(m[2])).map((m) => m[1]);
        return kn.length ? { leck: true, grund: "Name aus der Akte (erfunden)", kennungen: kn } : { leck: false, grund: "" }; } }; });
    const { p } = await laden(k, [brief(1, " MARKE-EINS"), brief(2, " MARKE-ZWEI"), brief(3, " MARKE-DREI")]);
    for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(800);
    const t = await letzte(p), info = await p.locator("[data-ki-info]").innerText().catch(() => "");
    soll(`gesendet ohne MARKE-ZWEI (${!/MARKE-ZWEI/.test(t)}), mit den anderen (${/MARKE-EINS/.test(t) && /MARKE-DREI/.test(t)}), Hinweis („${info.slice(0, 70)}“)`, !!t && !/MARKE-ZWEI/.test(t) && /MARKE-EINS/.test(t) && /MARKE-DREI/.test(t) && /1 Datei bleibt zurück/.test(info));
    await k.close(); }

  console.log("Z: Zahlenzeile und Zahl in der Bestätigung");
  { const k = await mkCtx(false);
    const { p } = await laden(k, [brief(1), brief(2), brief(3), txt("leer.txt", "ok"), txt("doppelt.txt", brief(1).buffer.toString()), txt("arzt.txt", "Arztbrief vom 05.11.2026\nDiagnose: Hypertonie")]);
    for (let i = 0; i < 8 && await p.locator("[data-durchsieben]:not([disabled])").count(); i++) { await p.locator("[data-durchsieben]").click(); await p.waitForTimeout(400); }
    const zl = (await p.locator("[data-ki-zahlen]").innerText().catch(() => "")).replace(/\s+/g, " ");
    soll(`Zahlenzeile „${zl}“`, /6 Dateien → 3 gehen an die KI \(/.test(zl) && /1 ohne Text/.test(zl) && /1 doppelt/.test(zl) && /1 Gesundheit/.test(zl));
    await p.locator("[data-ki-erstellen]").click().catch(() => {}); await p.waitForSelector("[data-ki-wege]", { timeout: G ? 15000 : 60000 }).catch(() => {});
    await p.locator("[data-ki-ziel=Claude]").click().catch(() => {}); await p.waitForTimeout(400);
    const info = await p.locator("[data-ki-info]").innerText().catch(() => "");
    soll(`Bestätigung nennt die Zahl („${info.slice(0, 70)}“)`, /kopiert – 3 Schriftstücke/.test(info));
    await k.close(); }
} catch (e) { rot++; console.log(`  ✗ ROT: Abbruch – ${e.stack || e}`); }
finally { await browser.close(); server.close(); }
if (G) { console.log(`Gegenprobe: ${rot} ROT (erwartet ≥ 3)`); process.exit(rot >= 3 ? 1 : 0); }
console.log(`Nachtrag: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
