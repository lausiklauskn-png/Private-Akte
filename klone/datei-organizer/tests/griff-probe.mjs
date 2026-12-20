// 0.4.47 (HS5/Klaus 20.12.2026, wie FA #444 useNahGross): der Griff der Seitenleiste war am Tablet (geteilter Bildschirm) und am Handy kaum zu fassen.
// Jetzt (wie FA #444 @ 09a8856): Fangzone ≥ 44 px nur über Unbedienbarem (Knopf daneben bleibt tippbar, keine unsichtbare Fläche), nah (Maus/Stift ≈ 40 px)
// bzw. gefasst (Finger, CDP) über Breite/Höhe größer (nicht scale), senkrecht lösbar (ab 6 px, Tipp öffnet), dockt < 24 px an, Lage gemerkt, ganz im Fenster.
//   node tests/griff-probe.mjs                         → grün
//   node tests/griff-probe.mjs --wurzel <alter Stand>  → Gegenprobe: muss ROT werden
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.argv.includes("--wurzel") ? process.argv[process.argv.indexOf("--wurzel") + 1] : fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".wasm": "application/wasm" };
const server = createServer(async (req, res) => { try { let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""); if (p.includes("..")) throw 0; let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html"); res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 740 } });
  const p = await ctx.newPage();
  await p.goto(basis); await p.waitForSelector("[data-leiste-griff]");
  const griff = p.locator("[data-leiste-griff]");
  const r0 = await griff.boundingBox();
  await p.mouse.move(20, 20);
  soll("ohne Nähe so schmal wie bisher (18 × 76)", Math.round(r0.width) === 18 && Math.round(r0.height) === 76, JSON.stringify(r0));
  const ty = r0.y + r0.height / 2;
  // Fangzone statt unsichtbarer Fläche: 20 px links vom Griff liegt kein Element des Griffs …
  const fx = r0.x - 20;
  // freie Stelle neben dem Griff: schlichte Fläche (nichts Bedienbares), wie Text am Rand
  await p.evaluate(() => { const d = document.createElement("div"); d.id = "frei"; Object.assign(d.style, { position: "fixed", right: "0", top: "0", width: "80px", height: "100vh", zIndex: "1" }); document.body.appendChild(d); });
  const unterZone = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return { griff: !!e?.closest("[data-leiste-griff]"), bedienbar: !!e?.closest("button, a[href], input, select, textarea, label, summary, [role=button]") }; }, [fx, ty]);
  soll("keine unsichtbare Fläche über dem Inhalt", !unterZone.griff, JSON.stringify(unterZone));
  // … aber ein Tipp dort (nichts Bedienbares darunter) öffnet die Leiste
  if (!unterZone.bedienbar) {
    await p.mouse.click(fx, ty); await p.waitForTimeout(150);
    soll("Fangzone ≥ 44 px: Tipp neben dem Griff öffnet die Leiste", await p.locator("[data-seitenleiste=offen]").count() === 1);
    await p.keyboard.press("Escape"); await p.waitForTimeout(100);
  } else soll("Fangzone prüfbar (frei neben dem Griff)", false, "Stelle bedienbar");
  // Knopf direkt neben dem Griff bleibt tippbar
  await p.evaluate(([y]) => { const b = document.createElement("button"); b.id = "nachbar"; b.textContent = "x"; Object.assign(b.style, { position: "fixed", right: "22px", top: `${y - 10}px`, width: "16px", height: "20px", zIndex: "1", padding: "0" }); b.onclick = () => { window.__nachbar = (window.__nachbar || 0) + 1; }; document.body.appendChild(b); }, [ty]);
  const nb = await p.locator("#nachbar").boundingBox();
  await p.mouse.click(nb.x + nb.width / 2, nb.y + nb.height / 2); await p.waitForTimeout(150);
  soll("Knopf neben dem Griff bleibt tippbar (Fangzone weicht)", await p.evaluate(() => window.__nachbar) === 1 && await p.locator("[data-seitenleiste=zu]").count() === 1);
  await p.evaluate(() => document.getElementById("nachbar").remove());
  await p.mouse.move(r0.x - 30, ty); await p.waitForTimeout(200);
  const r1 = await griff.boundingBox();
  soll("Maus auf 30 px heran → sichtbar größer (data-nah)", await griff.getAttribute("data-nah") === "ja" && r1.width >= 26 && r1.height >= 110, JSON.stringify(r1));
  const groesse = await griff.evaluate((g) => { const c = getComputedStyle(g); return { w: c.width, scale: c.scale, t: c.transform }; });
  soll("wächst über Breite/Höhe, nicht über scale", groesse.w === "27px" && (groesse.scale === "none" || groesse.scale === "1") && groesse.t === "none", JSON.stringify(groesse));
  await p.mouse.move(20, 20); await p.waitForTimeout(200);
  soll("Maus weg → wieder schmal", await griff.getAttribute("data-nah") === null && Math.round((await griff.boundingBox()).width) === 18);
  // Finger (echte Berührung über CDP) fasst zu → größer, losgelassen → wieder klein
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  const gx = r0.x + 9;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: gx, y: ty }] }); await p.waitForTimeout(150);
  const an = await griff.getAttribute("data-fasst"), rF = await griff.boundingBox();
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await p.waitForTimeout(150);
  const offenNachTipp = await p.locator("[data-seitenleiste=offen]").count();
  await p.keyboard.press("Escape"); await p.waitForTimeout(150);
  soll("Finger fasst zu → größer (data-fasst), losgelassen → wieder klein (der Tipp öffnet)", an === "ja" && rF.width >= 26 && offenNachTipp === 1 && await griff.getAttribute("data-fasst") === null && Math.round((await griff.boundingBox()).width) === 18, JSON.stringify({ an, rF, offenNachTipp }));
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
  // Ziehen nach unten: verschiebt, öffnet nicht, gemerkt
  const m = { x: r0.x + 9, y: r0.y + 38 };
  await p.mouse.move(m.x, m.y); await p.mouse.down(); await p.mouse.move(m.x, m.y + 60, { steps: 6 }); await p.mouse.move(m.x, m.y + 120, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(150);
  const zu = await p.locator("[data-seitenleiste=zu]").count();
  const r2 = await griff.boundingBox();
  soll("senkrecht gezogen (120 px) → verschoben, nicht geöffnet", zu === 1 && Math.abs((r2.y + r2.height / 2) - (r0.y + r0.height / 2) - 120) <= 6, JSON.stringify(r2));
  soll("Lage gemerkt", Math.abs(Number(await p.evaluate(() => localStorage.getItem("do-seitenleiste-lage-v1"))) - 120) <= 6);
  await p.mouse.move(20, 20);
  await p.reload(); await p.waitForSelector("[data-leiste-griff]");
  await p.evaluate(() => { const d = document.createElement("div"); d.id = "frei"; Object.assign(d.style, { position: "fixed", right: "0", top: "0", width: "80px", height: "100vh", zIndex: "1" }); document.body.appendChild(d); });
  const r3 = await griff.boundingBox();
  soll("nach Neuladen an derselben Stelle", Math.abs((r3.y + r3.height / 2) - (r2.y + r2.height / 2)) <= 6, JSON.stringify(r3));
  // weit nach unten → bleibt ganz im Fenster
  await p.mouse.move(r3.x + 9, r3.y + 38); await p.mouse.down(); await p.mouse.move(r3.x + 9, 2000, { steps: 10 }); await p.mouse.up();
  await p.mouse.move(20, 20); await p.waitForTimeout(150);
  const r4 = await griff.boundingBox();
  soll("bleibt ganz im Fenster", r4.y >= 0 && r4.y + r4.height <= 740, JSON.stringify(r4));
  // aus der Fangzone ziehen (neben dem Griff angesetzt) und zurück zum Platz ab Werk → dockt an
  const r5 = await griff.boundingBox(), c5 = r5.y + r5.height / 2;
  await p.mouse.move(r5.x - 20, c5); await p.mouse.down(); await p.mouse.move(r5.x - 20, 370 + 10, { steps: 10 }); await p.mouse.up();
  await p.mouse.move(20, 20); await p.waitForTimeout(150);
  const r6 = await griff.boundingBox();
  soll("aus der Fangzone gezogen, nah am Platz ab Werk (< 24 px) losgelassen → dockt an (mittig, Lage vergessen)", Math.abs((r6.y + r6.height / 2) - (r0.y + r0.height / 2)) <= 2 && await p.evaluate(() => localStorage.getItem("do-seitenleiste-lage-v1")) === null, JSON.stringify(r6));
  // Tipp ohne Bewegung öffnet wie bisher
  await griff.click(); await p.waitForTimeout(100);
  soll("Tipp ohne Bewegung öffnet die Seitenleiste", await p.locator("[data-seitenleiste=offen]").count() === 1);
} finally { await browser.close(); server.close(); }
console.log(`\nGriff-Probe: ${gruen} grün, ${rot} rot`);
process.exit(rot ? 1 : 0);
