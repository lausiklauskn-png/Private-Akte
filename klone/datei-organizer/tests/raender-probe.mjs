// Probe 0.4.54 Handy-Ränder im Browser (HS5 22.12.2026, --sicher-* wie Workflow PDF Pro): Statusleiste, Aussparung und Handy-Tasten an allen vier Seiten,
// gestellt über den Browser selbst (CDP setSafeAreaInsetsOverride, env() liefert die Werte). Geprüft: kein Bedienelement liegt darunter.
// In der Android-App hält die Hülle die Ränder (FensterRaender, tools/native/test-native.mjs); das prüft nur ein Gerät oder Emulator.
//   node tests/raender-probe.mjs                        → grün
//   node tests/raender-probe.mjs --wurzel <alter Stand> → Gegenprobe: ROT (exit 1)
import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = process.argv.includes("--wurzel"), W = G ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm" };
const srv = createServer(async (q, r) => { try { const p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(W, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); r.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); const B = `http://127.0.0.1:${srv.address().port}/app/`;
const FOTO = fileURLToPath(new URL("../docs/vorschau/0.4.54/", import.meta.url)); if (!G) await mkdir(FOTO, { recursive: true });
let gruen = 0, rot = 0; const soll = (n, b, m = "") => { if (b) { gruen++; console.log(`  ✓ ${n}`); } else { rot++; console.log(`  ✗ ROT: ${n}${m ? ` – ${m}` : ""}`); } };
const br = await chromium.launch(); const pp = await br.newPage(); await pp.setContent("<h1>Rechnung Probe</h1><p style='break-before:page'>Seite 2</p>"); const pdf = await pp.pdf(); await pp.close();
const FAELLE = [["hoch, drei Tasten", 360, 740, { top: 24, bottom: 48, left: 0, right: 0 }], ["quer, Tasten rechts", 740, 360, { top: 24, bottom: 0, left: 24, right: 48 }], ["quer, Tasten links", 740, 360, { top: 24, bottom: 0, left: 48, right: 24 }], ["Tablet quer", 1280, 800, { top: 24, bottom: 48, left: 0, right: 0 }], ["ohne Ränder", 360, 740, { top: 0, bottom: 0, left: 0, right: 0 }]];
for (const [n, w, h, ins] of FAELLE) { const k = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); try {
  const p = await k.newPage(); p.setDefaultTimeout(8000); p.on("dialog", (x) => void x.accept());
  const c = await k.newCDPSession(p); await c.send("Emulation.setSafeAreaInsetsOverride", { insets: { ...ins, topMax: ins.top, leftMax: ins.left, bottomMax: ins.bottom, rightMax: ins.right } });
  await p.goto(B + "#ordner"); await p.waitForSelector("[data-dateien-eingabe]", { state: "attached" }); await p.waitForTimeout(600);
  // verdeckt = ein sichtbares, zuoberst liegendes Bedienelement ragt in einen Rand; oben zählt nur Festes, seitlich alles, unten nur ganz Festes (Klebendes rollt mit)
  const verdeckt = () => p.evaluate((ins) => { const aus = [];
    const art = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const q = getComputedStyle(x).position; if (q === "fixed") return "fest"; if (q === "sticky") return "klebt"; } return ""; };
    for (const e of document.querySelectorAll("button,a[href],input,select,textarea,summary")) { const b = e.getBoundingClientRect(); if (b.width <= 4 || b.height <= 4 || b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const m = document.elementFromPoint(Math.max(0, Math.min(innerWidth - 1, (b.left + b.right) / 2)), Math.max(0, Math.min(innerHeight - 1, (b.top + b.bottom) / 2))); if (!m || !(m === e || e.contains(m) || m.contains(e))) continue;
      let roll = false; for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth + 1) roll = true; // seitlich rollende Leiste: rollt frei
      const a = art(e), s = [a === "fest" && ins.bottom && b.bottom > innerHeight - ins.bottom + 1 && "unten", a && ins.top && b.top < ins.top - 1 && "oben", !roll && ins.right && b.right > innerWidth - ins.right + 1 && "rechts", !roll && ins.left && b.left < ins.left - 1 && "links"].filter(Boolean);
      if (s.length) aus.push(`${s.join("+")}: ${(e.getAttribute("aria-label") || e.textContent || e.className).trim().slice(0, 24)}`); } return [...new Set(aus)]; }, ins);
  const pruefe = async (wo) => { const v = await verdeckt(); soll(`${n}: ${wo} frei`, !v.length, v.slice(0, 5).join(" | ")); };
  const env = await p.evaluate(() => { const d = document.createElement("div"); d.style.cssText = "position:fixed;height:env(safe-area-inset-top,0px);width:env(safe-area-inset-right,0px)"; document.body.append(d); const b = d.getBoundingClientRect(); d.remove(); return [b.height, b.width]; });
  soll(`${n}: der Browser meldet die gestellten Ränder`, env[0] === ins.top && env[1] === ins.right, env.join("/"));
  await pruefe("Ordner, leer"); if (!G && n !== "ohne Ränder") await p.screenshot({ path: `${FOTO}raender-${w}x${h}${n.includes("links") ? "-links" : ""}.png` });
  if (n === "ohne Ränder") soll("ohne Ränder: Kopf und Fenster stehen wie bisher", await p.evaluate(() => getComputedStyle(document.querySelector(".site-header")).paddingTop === "0px"));
  await p.locator("[data-dateien-eingabe]").setInputFiles([{ name: "brief.txt", mimeType: "text/plain", buffer: Buffer.from("Rechnung Probe GmbH 01.02.2026 Betrag 20,00 EUR ".repeat(4)) }, { name: "q.pdf", mimeType: "application/pdf", buffer: pdf }]);
  await p.waitForSelector(".stapel-pruefen"); await p.waitForTimeout(500); await pruefe("Stapel-Fenster"); if (!G && n !== "ohne Ränder") await p.screenshot({ path: `${FOTO}raender-stapel-${w}x${h}${n.includes("links") ? "-links" : ""}.png` });
  // frisch ohne Stapel-Fenster, damit die Seiten selbst geprüft werden
  await p.goto("about:blank"); await p.goto(B + "#ordner"); await p.waitForSelector("[data-dateien-eingabe]", { state: "attached" }); await p.waitForTimeout(600);
  if (!(await p.locator("[data-datei]").count())) await p.locator("[data-dateien-eingabe]").setInputFiles([{ name: "brief.txt", mimeType: "text/plain", buffer: Buffer.from("Rechnung Probe GmbH 01.02.2026 Betrag 20,00 EUR ".repeat(4)) }]);
  await p.waitForTimeout(900); soll(`${n}: kein Fenster mehr offen, die Seiten sind zu sehen`, (await p.locator(".stapel-pruefen").count()) === 0);
  for (const s of ["ordner", "sortieren", "finden", "verlauf", "familienakte", "hilfe", "einstellungen", "landkarte"]) { await p.evaluate((s) => { location.hash = s; }, s); await p.waitForTimeout(300); await pruefe(s); }
  await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(200); await pruefe("Seitenende");
  if (!G) { // Dokumentansicht (#220) deckt die ganze Fläche: Kopf und Werkzeuge frei
    await p.locator("[data-dateien-eingabe]").first().setInputFiles([]).catch(() => {}); await p.evaluate(() => { location.hash = "ordner"; }); await p.locator("[data-dateien-eingabe]").setInputFiles([{ name: "q.pdf", mimeType: "application/pdf", buffer: pdf }]); await p.waitForSelector(".stapel-pruefen");
    await p.locator("[data-stapel-ohne-trennen]").click(); await p.locator("[data-stapel-fertig]").click(); await p.waitForSelector(".stapel-pruefen", { state: "detached" }); await p.waitForTimeout(500); await p.evaluate(() => { location.hash = "finden"; });
    await p.locator('[data-datei*="q.pdf"]').first().click(); await p.locator("[data-dokument-oeffnen]").first().click(); await p.waitForSelector("[data-dokument] [data-leser-seite] canvas"); await p.waitForTimeout(600); await pruefe("Dokumentansicht");
    if (n !== "ohne Ränder") await p.screenshot({ path: `${FOTO}raender-dokument-${w}x${h}${n.includes("links") ? "-links" : ""}.png` }); await p.locator("[data-dok-zu]").click(); await p.evaluate(() => { location.hash = "ordner"; }); await p.waitForTimeout(300); }
  const g = p.locator("[data-leiste-griff]"); if (await g.count() && await g.isVisible()) { await g.click(); await p.waitForTimeout(300); await pruefe("Seitenleiste offen"); }
  await p.goto(B + "pseudonymisierer.html"); await p.waitForTimeout(800); await pruefe("Pseudonymisierer");
} catch (e) { soll(`${n}: abgebrochen – ${String(e.message || e).split("\n")[0]}`, false); } await k.close(); }
await br.close(); srv.close(); console.log(`Handy-Ränder: ${gruen} grün · ${rot} ROT`); process.exit(rot ? 1 : 0);
