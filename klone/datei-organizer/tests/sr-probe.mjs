// Probe Spracherkennung (Nachtsitzung 01.12.2026; seit 03.12.2026 auf der Seite „Einstellungen“ mit „Android“ und Mikrofon-Wahl):
// Gruppe, Testfeld, Whisper am Mikrofon mit Rückfall, Erkennung „Android“ mit gestelltem Plugin.
// Echter Browser gegen die gebaute App (app/). Die Erkennung des Browsers ist gestellt (beide Namen: Chromium hat ein eigenes
// SpeechRecognition), das Mikrofon ist Chromiums Probe-Gerät (Piepton), transformers.js wird nicht geladen (die Adresse wird
// abgewiesen) – Whisper scheitert also beim Laden, und genau der Rückfall auf Google wird gemessen. Echtes Whisper: nicht hier.
// Aufruf: npm run build && node tests/sr-probe.mjs
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const WURZEL = fileURLToPath(new URL("..", import.meta.url));
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm" };
const server = createServer(async (req, res) => {
  try {
    let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
    if (p.includes("..")) throw new Error("nein");
    let f = join(WURZEL, p); if ((await stat(f)).isDirectory()) f = join(f, "index.html");
    res.writeHead(200, { "content-type": TYP[extname(f)] || "application/octet-stream" }); res.end(await readFile(f));
  } catch { res.writeHead(404); res.end("fehlt"); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const basis = `http://127.0.0.1:${server.address().port}/app/`;
let gruen = 0, rot = 0;
const soll = (name, bed, mehr = "") => { if (bed) { gruen++; console.log(`  ✓ ${name}`); } else { rot++; console.log(`  ✗ ROT: ${name}${mehr ? ` – ${mehr}` : ""}`); } };

/* Gestellte Erkennung des Browsers: liefert nach 300 ms einen Zwischenstand, nach 600 ms den Satz, endet auf stop() oder von selbst. */
const ERKENNUNG = () => {
  window.__gehoert = []; window.__denkt = [];
  /* Jede „Modell …“-Zeile mitschreiben (sie kann nach wenigen Millisekunden schon wieder weg sein). */
  new MutationObserver(() => { for (const d of document.querySelectorAll(".denkt")) { const t = d.textContent.replace(/\d+ s$/, "N s"); if (!window.__denkt.includes(t)) window.__denkt.push(t); } }).observe(document, { subtree: true, childList: true, characterData: true });
  class Stell { constructor() { this.lang = ""; this.onresult = this.onerror = this.onend = null; }
    start() { window.__gehoert.push(this.lang); const satz = window.__satz || "Für 4 Personen 250 Gramm Mehl";
      const erg = (t, f) => { const e = [{ transcript: t }]; e.isFinal = f; this.onresult?.({ results: [e] }); };
      this._a = setTimeout(() => erg(satz.split(" ").slice(0, 2).join(" "), false), 300); this._b = setTimeout(() => erg(satz, true), 600); this._c = setTimeout(() => this.stop(), 900); }
    stop() { clearTimeout(this._c); if (this._zu) return; this._zu = true; setTimeout(() => this.onend?.(), 700); } abort() { this.stop(); } }
  window.SpeechRecognition = Stell; window.webkitSpeechRecognition = Stell;
};
/* Eine „geladene“ Stufe vortäuschen: die beiden großen Dateien liegen (klein) im Zwischenspeicher von transformers.js. */
const STUFE_DA = async () => {
  const c = await caches.open("transformers-cache"), r = "https://huggingface.co/onnx-community/whisper-base/resolve/27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c/onnx/";
  for (const d of ["encoder_model_int8.onnx", "decoder_model_merged_int8.onnx"]) await c.put(r + d, new Response("x", { headers: { "content-length": "1" } }));
};
const kontrast = (vg, hg) => { const l = (c) => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const a = l(vg), b = l(hg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };

const browser = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.grantPermissions(["microphone"]);
  await ctx.route(/cdn\.jsdelivr\.net|huggingface\.co/, (r) => r.abort());   /* kein Modell aus dem Netz */
  await ctx.addInitScript(ERKENNUNG);
  await ctx.addInitScript(() => { try { if (localStorage.getItem("do-einst-offen-v1") === null) localStorage.setItem("do-einst-offen-v1", "sprache"); } catch { /* */ } }); // 0.4.52: Abschnitt der Einstellungsliste offen
  const page = await ctx.newPage(); const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.goto(basis + "#finden");

  console.log("Seite „Einstellungen“ und Gruppe (Basic, ohne Stufe)");
  await page.waitForSelector("[data-einstellungen-knopf]", { timeout: 15000 });
  soll("Spracherkennung nicht mehr unter „Finden“, Zahnrad oben führt zur Seite „Einstellungen“", (await page.locator("[data-sr-einstellungen]").count()) === 0 && (await page.locator("[data-spracherkennung]").count()) === 0 && (await page.locator("[data-einstellungen-knopf]").count()) === 1);
  await page.locator("[data-einstellungen-knopf]").click();
  await page.waitForSelector("[data-spracherkennung]");
  soll("Basic: kein Chip „Android“, Zeile „Mikrofon“ da", (await page.locator('[data-sr-weg="android"]').count()) === 0 && (await page.locator("[data-sr-mikrofon] select").count()) === 1 && (await page.evaluate(() => location.hash)) === "#einstellungen");
  soll("Google ist ab Werk gewählt", (await page.locator('[data-sr-weg="google"]').getAttribute("aria-checked")) === "true");
  soll("„Auf dem Gerät“ gesperrt, solange keine Stufe da ist", await page.locator('[data-sr-weg="geraet"]').isDisabled());
  soll("drei Stufen mit Herunterladen und Größe, Mittel empfohlen", (await page.locator("[data-sr-laden]").count()) === 3 && /249 MB/.test(await page.locator('[data-sr-stufe="mittel"]').innerText()) && /empfohlen/.test(await page.locator('[data-sr-stufe="mittel"]').innerText()));
  soll("„Dieses Gerät“ mit Speicher-Urteil", /Gerätespeicher/.test(await page.locator("[data-sr-geraet]").innerText()));
  soll("keine „Ablage wählen“ in der Web-App (nur Android)", (await page.locator("[data-sr-ablage]").count()) === 0);
  soll("Erklärung hinter dem Fragezeichen, anfangs zu", (await page.locator("[data-spracherkennung] .info-knopf").count()) >= 1 && (await page.locator("[data-info-fenster]").count()) === 0);

  console.log("Testfeld");
  await page.locator("[data-sr-test-knopf]").click();
  soll("Beispielsatz steht da", /Personen|Mehl/.test(await page.locator("[data-sr-satz-text]").innerText()));
  const satz1 = await page.locator("[data-sr-satz-text]").innerText();
  await page.locator('[data-sr-satz="anders"]').click();
  soll("„Anderer Satz“ wechselt den Satz", (await page.locator("[data-sr-satz-text]").innerText()) !== satz1);
  await page.locator('[data-sr-satz="bsp"]').click();
  soll("Whisper-Knopf gesperrt ohne Stufe", await page.locator('[data-sr-los-weg="geraet"]').isDisabled());
  await page.evaluate(() => { window.__satz = "Für 4 Personen 250 Gramm Mehl, 2 Eier und eine Prise Salz verrühren und 20 Minuten bei 180 Grad backen."; });
  await page.locator('[data-sr-los-weg="google"]').click();
  soll("Google hört zu, „Fertig“ steht da, kein zweiter Knopf gleichzeitig", (await page.locator("[data-sr-fertig]").count()) === 1 && (await page.locator('[data-sr-los-weg="geraet"]').count()) === 0);
  await page.waitForSelector('[data-sr-karte="google"] [data-sr-werte]', { timeout: 5000 }).catch(() => {});
  const werte = await page.locator('[data-sr-karte="google"]').innerText().catch(() => "");
  soll("Ergebnis-Karte Google mit Dauer und Trefferquote 100 %", /Trefferquote 100 %/.test(werte) && /Dauer 0,\d s/.test(werte), werte.replace(/\s+/g, " "));
  soll("„Google nehmen“ an der Karte", (await page.locator('[data-sr-test-nehmen="google"]').count()) === 1);
  soll("Google im Testfeld mit der Sprache des Satzes (de-DE)", (await page.evaluate(() => window.__gehoert)).includes("de-DE"));

  console.log("Handy 360 px, Kontrast");
  await page.setViewportSize({ width: 360, height: 780 });
  await page.waitForTimeout(200);
  const quer = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  soll("360 px: kein Querlaufen", quer <= 0, `${quer} px`);
  const schwach = await page.evaluate(() => {
    const aus = []; const farbe = (el) => { for (let e = el; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; } return "rgb(255, 255, 255)"; };
    for (const el of document.querySelectorAll("[data-spracherkennung] *")) { if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const s = getComputedStyle(el); if (s.visibility === "hidden" || s.display === "none") continue; aus.push([el.textContent.trim().slice(0, 30), s.color, farbe(el)]); }
    return aus; });
  const unter = schwach.map(([t, v, h]) => [t, kontrast(v, h)]).filter(([, k]) => k < 4.5);
  soll(`Kontrast jeder Textzeile der Gruppe ≥ 4,5 (${schwach.length} Zeilen)`, schwach.length > 10 && !unter.length, unter.map(([t, k]) => `${t}: ${k.toFixed(2)}`).join(" | "));
  await page.setViewportSize({ width: 1280, height: 900 });

  console.log("Stufe da → „Auf dem Gerät“; Mikrofon unter „Finden“ nimmt Whisper und fällt auf Google zurück");
  await page.evaluate(STUFE_DA);
  await page.reload(); await page.waitForSelector("[data-spracherkennung]");
  await page.waitForFunction(() => !document.querySelector('[data-sr-weg="geraet"]')?.disabled, null, { timeout: 5000 }).catch(() => {});
  soll("„Auf dem Gerät“ wird wählbar, Klein steht als geladen", !(await page.locator('[data-sr-weg="geraet"]').isDisabled()) && /geladen/.test(await page.locator('[data-sr-stufe="klein"]').innerText()));
  await page.locator('[data-sr-weg="geraet"]').click();
  soll("Wahl „Auf dem Gerät“ mit Klein gemerkt", await page.evaluate(() => { const w = JSON.parse(localStorage.getItem("do-erkennung") || "{}"); return w.weg === "geraet" && w.stufe === "klein"; }));
  // Mikrofon gibt es unter „Finden“ nur mit gelesenem Ordner.
  await page.goto(basis + "#ordner"); await page.locator("[data-testordner]").click();
  await page.waitForFunction(() => /· \d+/.test(document.querySelector("[data-ordner-pill]")?.textContent || ""), null, { timeout: 60000 });
  await page.evaluate(() => { location.hash = "finden"; window.__satz = "Rechnung"; window.__gehoert = []; });
  await page.waitForSelector("[data-diktat]");
  await page.locator("[data-diktat]").click();
  await page.waitForTimeout(1500);
  if (await page.locator('[data-diktat][aria-pressed="true"]').count()) await page.locator("[data-diktat]").click();   /* „Fertig“: Aufnahme endet */
  await page.waitForFunction(() => document.querySelector("[data-suche]")?.value === "Rechnung", null, { timeout: 15000 }).catch(() => {});
  const denkZeilen = await page.evaluate(() => window.__denkt);
  soll("Whisper zeigt „Modell lädt … N s“ mit drehenden Punkten", denkZeilen.some((t) => /^Modell lädt … N s$/.test(t.trim())), denkZeilen.join(" | "));
  soll("Laden scheitert → Rückfall: Google schreibt ins Suchfeld", (await page.locator("[data-suche]").inputValue()) === "Rechnung", await page.locator("[data-suche]").inputValue());
  await page.waitForFunction(() => !document.querySelector(".denkt"), null, { timeout: 5000 }).catch(() => {});
  soll("„Modell …“-Zeile ist danach weg, der Rückfall wurde angesagt", (await page.locator(".denkt").count()) === 0 && denkZeilen.some((t) => /Google hört zu/.test(t)));

  // 0.4.55 (Fund von Workflow PDF Pro): Stopp, bevor das Mikrofon offen ist – es blieb an und die Aufnahme wurde nie fertig
  console.log("Stopp vor dem Öffnen des Mikrofons");
  const spaet = () => page.evaluate(() => { window.__spuren = []; const m = navigator.mediaDevices, echt = (window.__gum ||= m.getUserMedia.bind(m));
    m.getUserMedia = async (c) => { await new Promise((ok) => setTimeout(ok, 1500)); const s = await echt(c); window.__spuren.push(...s.getTracks()); return s; }; });
  const zu = () => page.evaluate(() => ({ n: window.__spuren.length, an: window.__spuren.filter((t) => t.readyState === "live").length }));
  await spaet();
  await page.locator("[data-diktat]").click(); await page.waitForTimeout(400);
  await page.locator("[data-diktat]").click(); await page.waitForTimeout(600);
  soll("Diktat: früher Stopp beendet das Zuhören sofort", (await page.locator('[data-diktat][aria-pressed="true"]').count()) === 0);
  await page.waitForTimeout(2500); const d1 = await zu();
  soll("Diktat: das spät geöffnete Mikrofon ist wieder zu", d1.an === 0, JSON.stringify(d1));
  await page.evaluate(() => { location.hash = "einstellungen"; }); await page.waitForSelector("[data-spracherkennung]"); 
  if (!(await page.locator('[data-sr-los-weg="geraet"]').count())) await page.locator("[data-sr-test-knopf]").click();
  await spaet();
  await page.locator('[data-sr-los-weg="geraet"]').click(); await page.waitForSelector("[data-sr-fertig]"); await page.waitForTimeout(400);
  await page.locator("[data-sr-fertig]").click(); await page.waitForTimeout(600);
  soll("Testfeld: „Fertig“ vor dem Öffnen beendet die Aufnahme", (await page.locator("[data-sr-fertig]").count()) === 0);
  await page.waitForTimeout(2500); const d2 = await zu();
  soll("Testfeld: das spät geöffnete Mikrofon ist wieder zu", d2.n > 0 && d2.an === 0, JSON.stringify(d2));

  // 0.4.55 (Funde von Private Brain): Kern scheitert NACH dem Öffnen; fest gewähltes Mikrofon und Stopp, während der Browser öffnet
  console.log("Kern scheitert nach dem Öffnen, fest gewähltes Mikrofon");
  await page.evaluate(() => { window.__spuren = []; const m = navigator.mediaDevices, echt = window.__gum; m.getUserMedia = async (c) => { const s = await echt(c); window.__spuren.push(...s.getTracks()); return s; };
    window.__csp = AudioContext.prototype.createScriptProcessor; AudioContext.prototype.createScriptProcessor = () => { throw new Error("gestellt: kein Tonkanal"); }; });
  await page.locator('[data-sr-los-weg="geraet"]').click(); await page.waitForTimeout(1500); const e1 = await zu();
  soll("Testfeld: Kern scheitert nach dem Öffnen – Mikrofon wieder zu", e1.n > 0 && e1.an === 0 && (await page.locator("[data-sr-fertig]").count()) === 0, JSON.stringify(e1));
  await page.evaluate(() => { AudioContext.prototype.createScriptProcessor = window.__csp; });
  for (const [name, fest] of [["das gewählte ist da", true], ["das gewählte ist weg (zweiter Versuch mit dem des Geräts)", false]]) {
    const f = await ctx.newPage(); f.on("pageerror", (e) => fehler.push(String(e)));
    /* unter der Weiche der App: jede Anfrage an das echte Mikrofon dauert 1 s */
    await f.addInitScript(() => { window.__spuren = []; window.__anfragen = []; const m = navigator.mediaDevices, echt = m.getUserMedia.bind(m);
      m.getUserMedia = async (c) => { window.__anfragen.push(c?.audio?.deviceId?.exact || ""); await new Promise((ok) => setTimeout(ok, 1000)); const s = await echt(c); window.__spuren.push(...s.getTracks()); return s; }; });
    await f.goto(basis + "#einstellungen");
    const id = await f.evaluate(async (da) => { const g = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput" && !/^(default|communications|)$/.test(d.deviceId)); const id = da ? g[0]?.deviceId || "" : "gibt-es-nicht"; localStorage.setItem("fb-mikrofon", id); return id; }, fest);
    await f.evaluate(() => { location.hash = "finden"; });   /* ohne Neuladen: der Probe-Browser vergibt je Laden neue Kennungen */ await f.waitForSelector("[data-diktat]", { timeout: 20000 });
    await f.locator("[data-diktat]").click(); await f.waitForTimeout(fest ? 400 : 1300);
    await f.locator("[data-diktat]").click(); await f.waitForTimeout(300);
    const aus = (await f.locator('[data-diktat][aria-pressed="true"]').count()) === 0;
    await f.waitForTimeout(2500);
    const m = await f.evaluate(() => ({ anfragen: window.__anfragen, n: window.__spuren.length, an: window.__spuren.filter((t) => t.readyState === "live").length }));
    soll(`Fest gewähltes Mikrofon, ${name}: Stopp beim Öffnen beendet, Mikrofon zu`, !!id && m.anfragen[0] === id && m.anfragen.length === (fest ? 1 : 2) && aus && m.n > 0 && m.an === 0, JSON.stringify({ aus, ...m, id }));
    await f.evaluate(() => localStorage.removeItem("fb-mikrofon")); await f.close();
  }
  soll("keine Fehler in der Seite", !fehler.length, fehler.slice(0, 2).join(" | "));

  console.log("Im Rahmen einer anderen App: keine Gruppe");
  const r = await ctx.newPage();
  await r.addInitScript(() => { window.DO_RAHMEN = { name: "Private Akte", uebergeben: async () => ({ ok: true }) }; });
  await r.goto(basis + "#finden"); await r.waitForSelector("[data-app-name]", { timeout: 15000 }).catch(() => {});
  await r.waitForTimeout(500);
  soll("im Rahmen keine Einstellungen der Spracherkennung (kein Zahnrad oben)", (await r.locator("[data-einstellungen-knopf]").count()) === 0 && (await r.locator("[data-spracherkennung]").count()) === 0);

  console.log("Android-App: Erkennung „Android“ ohne Fenster (Plugin AndroidDiktat gestellt)");
  const actx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
  await actx.addInitScript(() => {
    window.__ad = { starts: [], stops: 0, an: false, geleitet: false }; const hoerer = {};
    const P = {
      verfuegbar: async () => ({ da: true }),
      mikrofone: async () => ({ mikrofone: [{ id: 7, art: "bluetooth", name: "Funkgerät" }], waehlbar: true }),
      start: async (o) => { window.__ad.starts.push(o); if (window.__adFehlt) throw Object.assign(new Error("x"), { code: "DIKTAT_UNAVAILABLE" });
        if (window.__adWarten) await new Promise((ok) => setTimeout(ok, window.__adWarten)); window.__ad.an = true;
        const t = (d) => (hoerer.teil || []).forEach((f) => f(d));
        setTimeout(() => t({ text: "Rech", fertig: false }), 100); setTimeout(() => t({ text: "Rechnung", fertig: true }), 200);
        setTimeout(() => t({ text: "Strom", fertig: false }), 400); setTimeout(() => t({ text: "Stromanbieter", fertig: true }), 500); setTimeout(() => t({ text: "halb", fertig: false }), 600); return {}; },
      stop: async () => { window.__ad.stops++; if (!window.__ad.an) return {};   /* wie AndroidDiktatPlugin.java: ohne laufende Sitzung kommt kein „ende“ */
        window.__ad.an = false; setTimeout(() => (hoerer.ende || []).forEach((f) => f({})), 50); return {}; },
      mikrofonSetzen: async () => { await new Promise((ok) => setTimeout(ok, 1000)); window.__ad.geleitet = true; return { ok: true }; },
      mikrofonLoesen: async () => { window.__ad.geleitet = false; return {}; },
      addListener: (e, f) => { (hoerer[e] = hoerer[e] || []).push(f); return { remove: () => { hoerer[e] = hoerer[e].filter((x) => x !== f); } }; },
    };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { AndroidDiktat: P } };
  });
  await actx.addInitScript(() => { try { if (localStorage.getItem("do-einst-offen-v1") === null) localStorage.setItem("do-einst-offen-v1", "sprache"); } catch { /* */ } }); // 0.4.52: Abschnitt der Einstellungsliste offen
  const ap = await actx.newPage(); const afehler = []; ap.on("pageerror", (e) => afehler.push(String(e)));
  await ap.goto(basis + "#einstellungen"); await ap.waitForSelector("[data-spracherkennung]", { timeout: 15000 });
  await ap.waitForFunction(() => document.querySelectorAll("[data-sr-mikrofon] option").length > 1, null, { timeout: 5000 }).catch(() => {});
  soll("Chips Google · Android · Auf dem Gerät, „Android“ ab Werk gewählt", (await ap.locator(".sr-wahl [data-sr-weg]").count()) === 3 && (await ap.locator('[data-sr-weg="android"]').getAttribute("aria-checked")) === "true");
  soll("Mikrofon-Liste vom Plugin (Bluetooth)", /Bluetooth: Funkgerät/.test(await ap.locator("[data-sr-mikrofon]").innerText()));
  await ap.locator("[data-sr-mikrofon] select").selectOption("android:7");
  await ap.goto(basis + "#ordner"); await ap.locator("[data-testordner]").click();
  await ap.waitForFunction(() => /\d+ (Dateien|sortiert)/.test(document.body.innerText) && !document.querySelector("[data-ladeanzeige]"), null, { timeout: 60000 }).catch(() => {});
  await ap.evaluate(() => { location.hash = "finden"; }); await ap.waitForSelector("[data-diktat]", { timeout: 10000 });
  await ap.locator("[data-diktat]").click(); await ap.waitForTimeout(800);
  const zwischen = await ap.locator("[data-suche]").inputValue();
  soll("„Android“ hört über Pausen weiter: zwei fertige Abschnitte aneinander, Halbes nicht im Feld", zwischen === "Rechnung Stromanbieter" && (await ap.locator('[data-diktat][aria-pressed="true"]').count()) === 1, zwischen);
  soll("das gewählte Mikrofon (Bluetooth) geht an das Plugin, Sprache de-DE", (await ap.evaluate(() => window.__ad.starts[0])).mikrofon === 7 && (await ap.evaluate(() => window.__ad.starts[0])).language === "de-DE");
  await ap.locator("[data-diktat]").click(); await ap.waitForTimeout(300);
  soll("zweiter Tipp beendet (stop), Knopf wieder aus", (await ap.evaluate(() => window.__ad.stops)) === 1 && (await ap.locator('[data-diktat][aria-pressed="true"]').count()) === 0);
  // 0.4.55 (Fund von Private Brain): Stopp, während das Plugin das gewählte Mikrofon noch öffnet
  await ap.evaluate(() => { window.__adWarten = 1000; }); await ap.locator("[data-suche]").fill("");
  await ap.locator("[data-diktat]").click(); await ap.waitForTimeout(300); await ap.locator("[data-diktat]").click(); await ap.waitForTimeout(200);
  soll("„Android“: Stopp vor dem Öffnen beendet das Zuhören sofort", (await ap.locator('[data-diktat][aria-pressed="true"]').count()) === 0);
  await ap.waitForTimeout(1800);
  soll("„Android“: das spät geöffnete Mikrofon ist wieder zu, nichts im Feld", !(await ap.evaluate(() => window.__ad.an)) && (await ap.locator("[data-suche]").inputValue()) === "");
  await ap.evaluate(() => { window.__adWarten = 0; });
  await ap.locator("[data-diktat]").click(); await ap.waitForTimeout(700); await ap.locator("[data-diktat]").click(); await ap.waitForTimeout(300);
  soll("„Android“: das nächste Diktat danach geht wie gewohnt", (await ap.locator("[data-suche]").inputValue()) === "Rechnung Stromanbieter" && !(await ap.evaluate(() => window.__ad.an)));
  await ap.evaluate(() => { window.__adFehlt = true; }); await ap.locator("[data-suche]").fill("");
  await ap.locator("[data-diktat]").click(); await ap.waitForTimeout(400);
  soll("kein Erkennungsdienst: Meldung statt stillem Sprachfenster", /keinen Erkennungsdienst/.test(await ap.locator(".denkt").innerText().catch(() => "")));
  await ap.waitForTimeout(300); await ap.evaluate(STUFE_DA);
  await ap.evaluate(() => { location.hash = "einstellungen"; }); await ap.reload(); await ap.waitForFunction(() => { const k = document.querySelector('[data-sr-weg="geraet"]'); return k && !k.disabled; }, null, { timeout: 15000 });
  await ap.locator('[data-sr-weg="geraet"]').click(); await ap.evaluate(() => { location.hash = "finden"; }); await ap.waitForSelector("[data-diktat]");
  await ap.locator("[data-diktat]").click(); await ap.waitForTimeout(300); await ap.locator("[data-diktat]").click(); await ap.waitForTimeout(200);
  const sofort = (await ap.locator('[data-diktat][aria-pressed="true"]').count()) === 0; await ap.waitForTimeout(1300);
  soll("„Auf dem Gerät“ mit gewähltem Mikrofon: Stopp während der Wahl beendet sofort, die Umleitung ist wieder gelöst", sofort && !(await ap.evaluate(() => window.__ad.geleitet)), String(sofort));
  soll("Android-App: keine Fehler in der Seite", !afehler.length, afehler.slice(0, 2).join(" | "));
} finally { await browser.close(); server.close(); }
console.log(`Spracherkennung: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
