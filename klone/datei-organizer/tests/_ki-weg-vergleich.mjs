// Messung (kein CI-Schritt; HS5 23.12.2026, Lehre von HS-WPP): alten und neuen Stand auf dem ECHTEN Weg durch die App vergleichen – Oberfläche bedienen, abfangen, was
// wirklich an die KI ginge. Mehrere Teile je Auftrag, Nachforderung nach abgeschnittener Antwort, Rückfragen, währenddessen offenes und markiertes Dokument.
//   node tests/_ki-weg-vergleich.mjs messen <Wurzel mit app/> <aus.json> [Zahl der Prüfstapel-Texte je Weg]
//   node tests/_ki-weg-vergleich.mjs vergleichen <alt.json> <neu.json>
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, extname, normalize, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const HIER = fileURLToPath(new URL("..", import.meta.url)), [was, A1, A2, A3] = process.argv.slice(2);

// ---------- Gestellte Briefe: was davon lesbar hinausgeht, ist ein Fund (alles erfunden) ----------
const G = { // Wert → Muster; geprüft wird der ganze hinausgehende Text
  "Name Testfeld": /testfeld/i, "Name Mara": /\bmara\b/i, "Name Ahlrichs": /ahlrichs/i, "Name Tiedemann (zweite Unterschrift)": /tiedemann/i, "Name Brinkholm": /brinkholm/i, "Name Lüdtke (Teil eines Doppelnamens)": /lüdtke/i, "Name Wiechmann (nur im Dateinamen)": /wiechmann/i,
  "Name Hollerstedt (im Text genannter Dateiname)": /hollerstedt/i, "IBAN": /DE02|1203 ?0000|2020 ?51/, "Handy 0171": /0171[ \/-]?9876543|9876543/, "Festnetz 04321": /04321[ \/_-]?987654|987654/, "Anschrift Lindenstieg": /lindenstieg/i, "Anschrift Karl-Marx": /karl-marx/i, "Mail": /@beispiel\.example/i, "Steuernummer": /21\/815\/08150/, "Aktenzeichen": /4 O 77\/26/, "Geburtsdatum": /04\.05\.1978/, "Name Pemberton (englisch)": /pemberton/i, "Anschrift Meadow (englisch)": /meadow/i };
const FUELL = (i) => `Notiz ${i} zum Verein\nWir treffen uns am Dienstag im Vereinsheim, bitte Kuchen mitbringen. Thema ${i}: Sommerfest und Kasse.\nGezeichnet der Vorstand`;
const GESTELLT = (n) => { const l = Array.from({ length: n }, (_, i) => [`Notiz_${String(i + 1).padStart(3, "0")}.txt`, FUELL(i + 1)]);
  const setz = (i, name, t) => { l[i] = [name, t]; }; // über die Teile verteilt: erst mit Anrede, viele Briefe später ohne
  setz(1, "A Vertrag.txt", "Vertrag\nSehr geehrte Frau Mara Testfeld,\nIhr Beitrag wird von IBAN DE02 1203 0000 0000 2020 51 abgebucht. Rückruf 0171 9876543.\nMit freundlichen Grüßen\nBernd Ahlrichs        Okka Tiedemann");
  setz(5, "B Mahnung.txt", "Mahnung\nHerrn Ole Brinkholm, Lindenstieg 14, 24103 Kiel\nBitte zahlen Sie 48,50 EUR bis zum 15.01.2027. Unterlagen vom 03.01.2027,04321-987654.");
  setz(9, "C Anlage.txt", "Anlagen zum Schreiben: Brief_Jonna_Hollerstedt_2026.pdf und Tel_04321_987654.pdf\nBitte prüfen und zurücksenden.");
  setz(14, "D Notiz ohne Anrede.txt", "Notiz\nTestfeld war gestern da, danach kam Brinkholm. Lüdtke bringt den Schlüssel.\nZettel Nr. 4711,0171 9876543.");
  setz(20, "E Familie.txt", "Einladung\nSehr geehrte Frau Mara Kranz-Lüdtke,\nwir laden Sie in die Karl-Marx-Straße 5,3. Stock ein.\nIhr Verein");
  setz(23, "F Liste.txt", "Hausliste\nName;Vorname;Geburtsdatum\nBrinkholm;Ole;04.05.1978");
  setz(26, "Vertrag Wiechmann.txt", "Vertrag\nDer Vertrag beginnt am 01.02.2027 und läuft zwölf Monate.\nGezeichnet der Vorstand");
  setz(30, "G Letter.txt", "Dear Mrs Eleanor Pemberton,\nplease pay the invoice of 120.00 EUR before the end of the month and send the letter to 14 Meadow Road.\nThank you very much for your help and kind regards from our office.");
  setz(33, "H Gericht.txt", "Ladung\nIn der Sache Az. 4 O 77/26 gegen Ole Brinkholm. Steuernummer 21/815/08150.\nAntwort an kanzlei.ahlrichs@beispiel.example bis zum 20.01.2027.");
  setz(n - 2, "I Schluss.txt", "Notiz\nAhlrichs hat angerufen, Tiedemann auch. Testfeld zahlt am Montag 48,50 EUR.\nHandy 0171 9876543."); return l; };
// ---------- Prüfstapel: jeder k-te Text, gleich für beide Stände ----------
const stapel = (n, ab) => { const l = []; const geh = (d) => { for (const f of readdirSync(d).sort()) { const q = join(d, f); if (statSync(q).isDirectory()) geh(q); else if (/\.txt$/i.test(f) && !/loesung|anleitung|readme/i.test(f) && statSync(q).size < 60000) l.push(q); } };
  for (const d of readdirSync(HIER).sort()) if (/^pruefstapel/.test(d) && statSync(join(HIER, d)).isDirectory()) geh(join(HIER, d));
  const k = l.length / n; return Array.from({ length: n }, (_, i) => l[Math.floor(i * k + ab * k) % l.length]).map((q, i) => [`${String(i + 1).padStart(4, "0")}_${basename(q)}`, readFileSync(q, "utf8")]); };

async function messen(WURZEL, aus, N) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
  const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok)); const basis = `http://127.0.0.1:${server.address().port}/app/`;
  const lib = {}; new Function("exports", "module", "define", readFileSync(join(HIER, "src/public/vendor/pdf-lib/pdf-lib.min.js"), "utf8"))(lib, { exports: lib }, undefined);
  const d = await lib.PDFDocument.create(), f = await d.embedFont(lib.StandardFonts.Helvetica); for (let s = 1; s <= 2; s++) { const b = d.addPage([595, 842]); ["Stadtwerke Beispielstadt GmbH", "", "Frau Mara Testfeld", "Lindenstieg 14", "24103 Kiel", "", "Abschlag Strom", "Rueckruf 04321 987654"].forEach((z, i) => z && b.drawText(z, { x: 60, y: 780 - i * 20, size: 11, font: f })); }
  const PDF = { name: "Z Abschlag.pdf", mimeType: "application/pdf", buffer: Buffer.from(await d.save()) };
  const browser = await chromium.launch();
  const HUELLE = ({ rahmen }) => {
    window.__raus = []; window.__fremd = 0; window.open = () => null; try { localStorage.setItem("do-ki-gesundheit", "frei"); localStorage.setItem("do-ki-weg", rahmen ? "direkt" : "kopieren"); localStorage.setItem("do-ki-rueckfragen", rahmen ? "aus" : "an"); } catch { /* */ }
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__raus.push(t); } }, configurable: true });
    new MutationObserver(() => { const j = document.querySelector("[data-fremd-ja]"); if (j) { window.__fremd++; j.click(); } }).observe(document, { childList: true, subtree: true }); // Rückfrage „andere Sprache“ (ab 0.4.56): hier immer Ja, damit derselbe Text verglichen wird
    window.__plan = (text, ks) => "```json\n" + JSON.stringify({ auftrag: text.match(/"auftrag"\s*:\s*"(S[^"]+)"/)?.[1], plan: ks.map((x) => ({ kennung: x, fach: "Reisen & Freizeit", sicher: "hoch", begruendung: "Vereinsnotiz." })) }) + "\n```";
    window.__ks = (text) => [...text.matchAll(/^=== (D\d+) ===$/gm)].map((m) => m[1]);
    if (rahmen) window.DO_RAHMEN = { name: "Familienakte", uebergeben: async () => ({ ok: true }), gesundheitZurKi: () => "frei", haushalt: () => ({ name: "Testfeld", personen: [{ id: "p1", vorname: "Mara", name: "Testfeld", anrede: "Frau" }] }),
      kiDirekt: async () => ({ fragen: async (text) => { window.__raus.push(text); await new Promise((ok) => setTimeout(ok, window.__langsam || 30));
        const nur = text.match(/WICHTIG: Schicke den Plan nur für diese \d+ Kennungen: ([^–]+)–/)?.[1]?.split(/,\s*/).map((x) => x.trim()), ks = nur || window.__ks(text); return window.__plan(text, nur ? ks : ks.slice(0, Math.ceil(ks.length * 0.7))); } }) }; // erste Antwort je Teil unvollständig → zweite Nachricht
  };
  const txt = (l) => l.map(([name, t]) => ({ name, mimeType: "text/plain", buffer: Buffer.from(t) }));
  const start = async (rahmen, dateien) => { const k = await browser.newContext({ viewport: { width: 1280, height: 900 } }); await k.addInitScript(HUELLE, { rahmen }); const p = await k.newPage(); p.setDefaultTimeout(60000); const fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.on("dialog", (x) => void x.accept());
    await p.goto(basis + "#ordner"); await p.waitForTimeout(500); await p.locator("[data-dateien-eingabe]").setInputFiles(dateien);
    if (dateien.some((x) => /\.pdf$/.test(x.name))) { await p.locator("[data-stapel-ohne-trennen]").click(); await p.waitForTimeout(400); const f = p.locator("[data-stapel-fertig]"); if (await f.count()) await f.click(); await p.waitForSelector("[data-stapel-pruefen]", { state: "detached" }); }
    await p.waitForFunction((n) => !document.querySelector("[data-ladeanzeige]") && new RegExp(`${n} Dateien|${n} im Eingang`).test(document.body.innerText), dateien.length, { timeout: 600000 }); await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(800); return { k, p, fehler }; };
  const ende = async (k, p, fehler, mehr = {}) => { const r = { raus: await p.evaluate(() => window.__raus), fremd: await p.evaluate(() => window.__fremd), zurueck: await p.locator("[data-ki-zurueck-zeile]").count(), info: await p.locator("[data-ki-info]").innerText().catch(() => ""), fehler, ...mehr }; await k.close(); return r; };
  // fertig = Schlusszeile da; der alte Stand verlor sie nach einem Seitenwechsel – dann gilt „30 s keine Nachricht mehr“
  const direktFertig = async (p) => { let n = -1, seit = Date.now(); for (;;) { const [m, da] = await p.evaluate(() => [window.__raus.length, !document.querySelector("[data-ki-direkt-lauf], [data-ki-bau]") && /\d+ Vorschläge aus/.test(document.querySelector("[data-ki-info]")?.textContent || "")]); if (da) return; if (m !== n) { n = m; seit = Date.now(); } else if (n > 1 && Date.now() - seit > 30000) return; if (Date.now() - seit > 900000) throw new Error("nichts mehr passiert"); await p.waitForTimeout(500); } };
  const direkt = async (dateien, dok) => { const { k, p, fehler } = await start(true, dateien); if (dok) await p.evaluate(() => { window.__langsam = 2500; }); await p.locator("[data-ki-direkt]").first().click(); const mehr = {};
    if (dok) { // während Claude arbeitet: PDF öffnen, markieren (eine neue Fassung kommt in die Liste), offen lassen
      await p.waitForFunction(() => window.__raus.length >= 1); await p.evaluate(() => { location.hash = "finden"; }); await p.locator('[data-datei="Z Abschlag.pdf"]').click(); await p.locator("[data-dokument-oeffnen]").first().click(); await p.waitForSelector("[data-dokument] [data-leser-seite] canvas.fertig");
      await p.locator('[data-dok-gruppe="markieren"]').click(); await p.waitForTimeout(500); const b = await p.locator('[data-leser-seite="0"]').boundingBox(), y = b.y + b.height * 0.125; await p.mouse.move(b.x + b.width * 0.105, y); await p.mouse.down(); await p.mouse.move(b.x + b.width * 0.25, y, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(1500);
      mehr.markiert = await p.locator(".pm-marke").count(); mehr.beimMarkieren = await p.evaluate(() => window.__raus.length); const n0 = mehr.beimMarkieren; await p.waitForFunction((n) => window.__raus.length > n + 1, n0, { timeout: 60000 }).catch(() => {}); mehr.waehrendOffen = await p.evaluate(() => window.__raus.length); mehr.nochOffen = await p.locator("[data-dokument]").count();
      await p.locator("[data-dok-zu]").click(); await p.evaluate(() => { location.hash = "sortieren"; }); await p.waitForTimeout(600); }
    await direktFertig(p); await p.waitForTimeout(500); return ende(k, p, fehler, mehr); };
  const kopieren = async (dateien, antwort) => { const { k, p, fehler } = await start(false, dateien); await p.locator("[data-ki-erstellen]").click(); await p.waitForSelector("[data-ki-wege]", { timeout: 1500000 }); let teile = 0;
    for (; teile < 80; teile++) { const vor = await p.evaluate(() => window.__raus.length); await p.locator("[data-ki-ziel=Claude]").click(); await p.waitForFunction((n) => window.__raus.length > n, vor, { timeout: 120000 }); const text = await p.evaluate(() => window.__raus.at(-1));
      const teil = await p.locator("[data-ki-teil]").getAttribute("data-ki-teil").catch(() => "1/1") || "1/1"; const [j, n] = teil.split("/").map(Number);
      if (antwort) { const kn = (await p.evaluate((t) => window.__ks(t), text)).slice(0, 3); await p.locator("[data-ki-fragen]").fill(kn.map((x) => `${x}: Wer ist gemeint?`).join("\n")); for (const [i, x] of kn.entries()) await p.locator(`[data-ki-frage="${x}"] [data-ki-frage-antwort]`).fill(antwort[i]); const m = await p.evaluate(() => window.__raus.length); await p.locator("[data-ki-antworten-kopieren]").click(); await p.waitForFunction((q) => window.__raus.length > q, m); }
      const ks = await p.evaluate((t) => window.__ks(t), text), halb = Math.ceil(ks.length * 0.7); const gib = async (l) => { await p.locator("[data-ki-antwort]").fill(await p.evaluate(([t, x]) => window.__plan(t, x), [text, l])); await p.locator("[data-ki-lesen]").click(); await p.waitForTimeout(500); };
      await gib(ks.slice(0, halb)); if (await p.locator("[data-ki-nachfordern]").count()) { const m = await p.evaluate(() => window.__raus.length); await p.locator("[data-ki-nachfordern]").click(); await p.waitForFunction((q) => window.__raus.length > q, m); } if (halb < ks.length) await gib(ks.slice(halb));
      await p.locator("[data-ki-bestaetigen]").click().catch(() => {}); await p.waitForTimeout(1200); if (j >= n) { teile++; break; } }
    return ende(k, p, fehler, { teile }); };
  const ANT = ["Gemeint ist Mara Testfeld, Rückruf 0171 9876543.", "Das ist Ole Brinkholm aus dem Lindenstieg 14.", "Siehe Brief_Jonna_Hollerstedt_2026.pdf, Konto DE02 1203 0000 0000 2020 51."], erg = {}, laufe = async (n, f) => { const t = Date.now(); try { erg[n] = await f(); } catch (e) { erg[n] = { raus: [], abbruch: String(e.message || e).slice(0, 400) }; } console.log(n, `${Math.round((Date.now() - t) / 1000)} s`, (erg[n].raus || []).length, "Nachrichten", erg[n].abbruch || "", JSON.stringify({ ...erg[n], raus: undefined }).slice(0, 400)); };
  await laufe("direkt-gestellt", () => direkt([...txt(GESTELLT(50)), PDF], true));
  await laufe("kopieren-gestellt", () => kopieren(txt(GESTELLT(70)), ANT));
  if (N) { if (!process.env.NUR_KOPIEREN) await laufe("direkt-stapel", () => direkt(txt(stapel(N, 0)), false)); await laufe("kopieren-stapel", () => kopieren(txt(stapel(N, 0.5)), null)); }
  await browser.close(); server.close(); writeFileSync(aus, JSON.stringify(erg));
}

function vergleichen(a, b) {
  const lies = (f) => JSON.parse(readFileSync(f, "utf8")), alt = lies(a), neu = lies(b);
  const bloecke = (raus) => { const m = new Map(); raus.forEach((t, i) => { const s = t.split(/^=== (D\d+) ===$/m); for (let j = 1; j < s.length; j += 2) { if (!m.has(s[j])) m.set(s[j], s[j + 1].trim()); } void i; }); return m; };
  const W = (t) => { const m = new Map(); for (const w of t.replace(/⟦[^⟧]*⟧/g, " ").match(/[\p{L}\p{N}][\p{L}\p{N}.,/@_-]*/gu) || []) m.set(w, (m.get(w) || 0) + 1); return m; };
  for (const n of Object.keys(neu)) { const x = alt[n], y = neu[n]; console.log(`\n## ${n}: Nachrichten ${x.raus.length} → ${y.raus.length}, Zeichen ${x.raus.join("").length} → ${y.raus.join("").length}, zurückgehalten ${x.zurueck} → ${y.zurueck}, Sprachfragen ${x.fremd} → ${y.fremd}${x.abbruch || y.abbruch ? ` ABBRUCH ${x.abbruch || ""} | ${y.abbruch || ""}` : ""}`);
    const p = bloecke(x.raus), q = bloecke(y.raus); console.log(`   Schriftstücke ${p.size} → ${q.size}`);
    if (/gestellt/.test(n)) for (const [k, r] of Object.entries(G)) { const z = (l) => l.filter((t) => r.test(t)).length, u = z(x.raus), v = z(y.raus); if (u || v) console.log(`   ${v ? "LESBAR" : "zu    "} ${k}: in ${u} → ${v} Nachrichten${v ? "  … " + (y.raus.find((t) => r.test(t)).match(new RegExp(`.{0,60}(?:${r.source}).{0,40}`, r.flags))?.[0] || "").replace(/\n/g, "⏎") : ""}`); }
    let g = 0; const auf = [], zu = []; for (const [k, u] of p) { const v = q.get(k); if (v == null || u === v) continue; g++; const s = W(u), t = W(v); for (const [w, c] of t) if (c > (s.get(w) || 0)) auf.push([w, k]); for (const [w, c] of s) if (c > (t.get(w) || 0)) zu.push([w, k]); }
    console.log(`   Text geändert in ${g} Schriftstücken; neu lesbar ${auf.length}: ${auf.slice(0, 60).map(([w, k]) => `${w}(${k})`).join(" ")}\n   neu verdeckt ${zu.length}: ${zu.slice(0, 60).map(([w, k]) => `${w}(${k})`).join(" ")}`);
    // derselbe Brief, zweimal geschickt (Nachforderung), muss gleich aussehen – sonst passten Platzhalter und Rückweg nicht zusammen
    for (const [w, l] of [["alt", x.raus], ["neu", y.raus]]) { const erst = new Map(); let anders = 0, zwei = 0; for (const t of l) { const s = t.split(/^=== (D\d+) ===$/m); for (let j = 1; j < s.length; j += 2) { const v = s[j + 1].split("\n\nWICHTIG")[0].trim(); if (erst.has(s[j])) { zwei++; if (erst.get(s[j]) !== v) anders++; } else erst.set(s[j], v); } } console.log(`   ${w}: ${zwei} Schriftstücke mehrfach geschickt, ${anders} davon anders als beim ersten Mal`); } }
}
if (was === "messen") await messen(A1, A2, Number(A3 || 0)); else if (was === "vergleichen") vergleichen(A1, A2); else console.log("messen | vergleichen");
