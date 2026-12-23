// Probe 0.4.49 Unten frei (HS5 21.12.2026, wie Familienakte 2.28.133 #451 – Gerätefund Klaus: Tablet quer, Android-Navigationsleiste eingeblendet,
// Leisten unten lagen darunter). Simulierte Systemleiste 48 px: die Hülle setzt `--unten-frei: 48px` (wie MainActivity aus den WindowInsets), eine dunkle
// Fläche steht für die Leiste. Geprüft: Fuß am Seitenende, Knopfleiste im Stapel-Fenster, Griff der Seitenleiste (ganz nach unten gezogen) und das
// ⓘ-Fenster liegen mindestens 8 px darüber; ohne Leiste unverändert. Gegenprobe: alter Stand (0.4.48) rechnet die Leiste nicht ein → verdeckt.
//   node tests/unten-frei-probe.mjs                        → grün (Fotos docs/vorschau/0.4.49/unten-frei-{,seite-}{360,1280}.png)
//   node tests/unten-frei-probe.mjs --wurzel <alter Stand> → Gegenprobe: muss ROT werden (exit 1)
import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = process.argv.includes("--wurzel");
const WURZEL = G ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
  res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
const FOTO = fileURLToPath(new URL("../docs/vorschau/0.4.49/", import.meta.url));
if (!G) await mkdir(FOTO, { recursive: true });
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const LEISTE = 48;
const browser = await chromium.launch();
try {
  for (const [w, h] of [[360, 740], [1280, 800]]) {
    const k = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 600, isMobile: w < 600 });
    await k.addInitScript(() => { try { localStorage.setItem("do-seitenleiste-lage-v1", "9999"); } catch { /* */ } });
    const p = await k.newPage(); p.setDefaultTimeout(G ? 5000 : 15000); p.on("dialog", (d) => void d.accept());
    const fehler = []; p.on("pageerror", (e) => fehler.push(String(e.message || e)));
    await p.goto(basis + "#ordner"); await p.waitForTimeout(1200);
    const leiste = (px, frei = px) => p.evaluate(([px, frei]) => {
      document.getElementById("probe-systemleiste")?.remove();
      if (frei) document.documentElement.style.setProperty("--unten-frei", `${frei}px`); else document.documentElement.style.removeProperty("--unten-frei");
      if (px) { const d = document.createElement("div"); d.id = "probe-systemleiste"; d.textContent = "Systemleiste (simuliert)";
        d.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${px}px;z-index:2147483647;background:rgba(0,0,0,.82);color:#fff;font:12px sans-serif;display:grid;place-items:center;pointer-events:none`; document.body.append(d); }
    }, [px, frei]);
    // Abstand zum unteren Fensterrand (positiv = darüber)
    const unten = (sel) => p.locator(sel).first().evaluate((e) => Math.round(innerHeight - e.getBoundingClientRect().bottom)).catch(() => null);
    // Seit 0.4.56 gibt es keine Fußzeile: es zählt das Letzte auf einer langen Seite (Füller mit Knopf am Ende), im alten Stand der Fuß
    const fussEnde = async () => { await p.evaluate(() => { const m = document.querySelector(".site-main"); if (!document.querySelector(".site-footer") && m) { const d = document.createElement("div"); d.id = "probe-lang"; d.innerHTML = '<div style="height:2000px"></div><button style="display:block">Ende</button>'; m.append(d); } scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }); }); await p.waitForTimeout(150);
      return p.evaluate(() => { const f = document.querySelector(".site-footer") || document.getElementById("probe-lang"); if (!f) return null; const kinder = [...f.querySelectorAll("a,button,span")].filter((x) => x.getBoundingClientRect().height);
        const b = Math.max(...kinder.map((x) => x.getBoundingClientRect().bottom)), r = Math.round(innerHeight - b); document.getElementById("probe-lang")?.remove(); return r; }); };
    // Stapel-Fenster im Aufbau des Pakets (Knopfleiste klebt unten im Fenster), mit langem Inhalt
    const stapel = (an) => p.evaluate((an) => { document.getElementById("probe-stapel")?.remove(); if (!an) return;
      const d = document.createElement("div"); d.id = "probe-stapel"; d.className = "modal-backdrop";
      d.innerHTML = '<div class="modal stapel-pruefen" data-stapel-pruefen="Prüfen"><div class="stapel-teil"><div style="height:2400px">Briefe (erfunden)</div><div class="modal-actions" data-probe-leiste><button class="button">Zurück</button><button class="button primary">Trennung stimmt</button></div></div></div>';
      document.body.append(d); }, an);
    const griff = () => w < 1000 ? unten("[data-leiste-griff]") : Promise.resolve(null);

    // ohne Leiste: die Werte wie bisher (Bezug für unten)
    await leiste(0); const fussOhne = await fussEnde(); const griffOhne = await griff();
    await stapel(true); await p.waitForTimeout(100); const stapelOhne = await unten("[data-probe-leiste]"); await stapel(false);

    await leiste(LEISTE); await p.waitForTimeout(250);
    const fuss = await fussEnde();
    soll(`${w}×${h}: Systemleiste ${LEISTE} px → Seitenende ≥ 8 px darüber (${fuss} px; ohne Leiste ${fussOhne})`, fuss !== null && fuss >= LEISTE + 8);
    if (w < 1000) { const g = await griff();
      soll(`${w}×${h}: Griff der Seitenleiste ganz unten bleibt ≥ 8 px über der Leiste (${g} px; ohne Leiste ${griffOhne})`, g !== null && g >= LEISTE + 8); }
    if (!G) await p.screenshot({ path: `${FOTO}unten-frei-seite-${w}.png` });
    await stapel(true); await p.waitForTimeout(150);
    const st = await unten("[data-probe-leiste]");
    if (!G) await p.screenshot({ path: `${FOTO}unten-frei-${w}.png` });
    soll(`${w}×${h}: Knopfleiste im Stapel-Fenster ≥ 8 px über der Leiste (${st} px; ohne Leiste ${stapelOhne})`, st !== null && st >= LEISTE + 8);
    await stapel(false);

    // ⓘ-Fenster: Knopf knapp über der Leiste → das Fenster geht nach oben, nicht unter die Leiste
    // (der unterste ⓘ-Knopf, der über der Leiste noch zu sehen ist – einen verdeckten Knopf kann niemand tippen)
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(150);
    const nr = await p.evaluate((frei) => { const alle = [...document.querySelectorAll("span.info > .info-knopf")]; let best = -1, b = -1;
      alle.forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.height && r.width && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && r.bottom <= innerHeight - frei - 4 && r.bottom > b) { b = r.bottom; best = i; } }); return best; }, LEISTE);
    const info = p.locator("span.info > .info-knopf").nth(Math.max(0, nr));
    if (nr >= 0) {
      await info.click(); await p.waitForTimeout(250);
      const f = await unten("[data-info-fenster]");
      soll(`${w}×${h}: ⓘ-Fenster endet über der Leiste (${f} px)`, f !== null && f >= LEISTE);
      await p.keyboard.press("Escape").catch(() => {});
    } else soll(`${w}×${h}: ⓘ-Knopf auf der Seite gefunden`, false);

    // Gegenprobe im selben Stand: gibt die Hülle nichts weiter, liegt der Fuß unter der Leiste (die Probe misst also, was sie soll)
    await leiste(LEISTE, 0); await p.waitForTimeout(200);
    const fussVerdeckt = await fussEnde();
    if (fussOhne !== null && fussOhne < LEISTE) // nur wenn der Fuß ohne Leiste am Fensterrand steht (kurze Seite am Rechner: steht er weiter oben)
      soll(`${w}×${h}: ohne Weitergabe der Hülle läge der Fuß unter der Leiste (${fussVerdeckt} px < ${LEISTE})`, fussVerdeckt !== null && fussVerdeckt < LEISTE);

    // ohne Leiste unverändert: neue Werte = Werte ohne Variable
    await leiste(0); await p.waitForTimeout(200);
    const fussNach = await fussEnde(), griffNach = await griff();
    soll(`${w}×${h}: ohne Leiste unverändert (Fuß ${fussNach} px, Griff ${griffNach ?? "–"} px)`, fussNach === fussOhne && (w >= 1000 || (griffNach !== null && Math.abs(griffNach - griffOhne) <= 1 && griffNach < LEISTE)));
    soll(`${w}×${h}: keine Seitenfehler`, !fehler.length, fehler.join(" | "));
    await k.close();
  }
} catch (e) { soll("Abbruch", false, String(e?.message || e)); }
finally { await browser.close(); server.close(); }
console.log(`Unten frei (0.4.49): ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
