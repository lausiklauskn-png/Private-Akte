#!/usr/bin/env node
// Baut die Startseiten der Klone im Rahmen (Klaus 17.11.2026; Vorbild: Workflow PDF in der Familienakte, dort tools/wfpdf-app-patch.mjs).
// Die Klone unter klone/ bleiben byte-gleich. Die EINE erlaubte Abweichung je Klon ist seine Startseite – und die liegt nicht im
// Klon, sondern als eigene Datei unter rahmen/: aus der index.html des Klons erzeugt, mit
//   1. der Brücke der Privaten Akte als ERSTEM Skript (eigener Speicher, kein eigener Service Worker, Übergabe an die Akte),
//   2. die Brücke stellt die Adresse der Seite auf den Ordner des Klons um (history.replaceState auf „<Klon>/~rahmen“, ohne neu zu
//      laden) – alle Dateien der App kommen unverändert von dort, auch die, die der Klon über location.href sucht
//      (Scanner, Texterkennung, Prüfkern). Dazu <base href> auf denselben Ordner: der Browser lädt Skripte schon vorab,
//      bevor die Brücke läuft – ohne <base> von der alten Adresse (404). Eines allein reicht nicht (beides in der Probe gesehen).
//      Damit <base> vor und nach dem Umstellen auf denselben Ordner zeigt, liegt die Seite spiegelbildlich zum Klon:
//      rahmen/<Pfad im Klon>/index.html ↔ klone/<Pfad im Klon>/~rahmen.
//      Danach pro-pdf-rein.js und rahmen/pdf-rein.js (0.9.61): PDFs aus dem Klon tragen nichts Entferntes mehr in sich.
//   3. der Farbdatei der Privaten Akte als letztem Stylesheet,
//   4. Workflow PDF: ohne eigene Service-Worker-Anmeldung und ohne Mycel-Knoten (wie in der Familienakte).
// `--pruefen` vergleicht die eingecheckten Seiten mit einem frischen Bau (läuft in `npm run bau:pruefen`).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const wurzel = fileURLToPath(new URL("..", import.meta.url));
const V = "12"; // bei jeder Änderung an Brücke oder Farbdatei erhöhen
const einmal = (s, was, womit, name) => { const teile = typeof was === "string" ? s.split(was) : s.split(was); if (teile.length !== 2) throw new Error(`${name}: Stelle nicht genau einmal gefunden – der Klon ist anders gebaut, nicht raten.`); return teile.join(womit); };

// „Mit KI übersetzen“ nie ohne Maske (0.9.64, HS5): fehlt die Brücke, setzt niemand WFP.kiMaske. Dann bleibt der Klon stehen, statt ohne sie zu starten. `kiMaskePflicht` versteht der Kern ab 1.2.15.
const MASKE_PFLICHT = `<script>(window.WFP=window.WFP||{}).kiMaskePflicht=true;if(!WFP.kiMaske){window.stop();document.documentElement.setAttribute("data-pa-eingebettet","0");document.documentElement.innerHTML='<body data-pa-ohne-bruecke style="font:15px system-ui,sans-serif;padding:24px;color:#15283a">Workflow PDF ist nicht vollständig geladen. Bitte schließen und noch einmal öffnen.</body>';}</script>`;
const SEITEN = [
  { ziel: "rahmen/datei-organizer/app/index.html", hoch: "../../", basis: "../../../klone/datei-organizer/app/", quelle: "klone/datei-organizer/app/index.html", zurueck: "../../../rahmen/", bruecke: "organizer-bruecke.js", thema: "organizer-thema.css", charset: '<meta charset="utf-8" />',
    mehr: (s) => s },
  { ziel: "rahmen/workflow-pdf/index.html", hoch: "../", basis: "../../klone/workflow-pdf/", quelle: "klone/workflow-pdf/index.html", zurueck: "../../rahmen/", bruecke: "wfpdf-bruecke.js", danach: MASKE_PFLICHT, thema: "wfpdf-thema.css", charset: '<meta charset="utf-8">',
    mehr: (s) => {
      s = einmal(s, /<script>if\('serviceWorker' in navigator&&location\.protocol==='https:'\)navigator\.serviceWorker\.register\('sw\.js'\)\.catch\(function\(\)\{\}\);<\/script>/, "<!-- Private Akte: kein eigener Service Worker im Klon -->", "Service-Worker-Anmeldung");
      // Der Kern bringt seinen eigenen Aufräumer mit; zwei Fassungen auf einer Seite kennen die Meldungen der anderen nicht (Befund K1 über HS5, 23.12.2026). Es gilt die der Akte, sie ist nie älter.
      s = einmal(s, /<script defer src="assets\/pro-pdf-rein\.js\?v=\d+"><\/script>/, "<!-- Private Akte: pro-pdf-rein.js steht oben, eine Fassung je Seite -->", "pro-pdf-rein.js");
      return einmal(s, /<script defer src="assets\/sbkim-init\.js\?v=\d+"><\/script>/, "<!-- Private Akte: kein Mycel-Knoten im Klon -->", "sbkim-init.js");
    } },
];

let rot = 0;
const schreiben = async (ziel, s) => {
  if (process.argv.includes("--pruefen")) {
    const alt = await readFile(wurzel + ziel, "utf8").catch(() => "");
    if (alt !== s) { console.error(`🔴 ${ziel} passt nicht zum Klon. Bitte \`npm run bau\` und einchecken.`); rot++; } else console.log(`🟢 ${ziel} ist der frische Bau.`);
  } else { await mkdir(dirname(wurzel + ziel), { recursive: true }); await writeFile(wurzel + ziel, s); console.log(`${ziel} geschrieben`); }
};
for (const x of SEITEN) {
  let s = await readFile(wurzel + x.quelle, "utf8");
  s = einmal(s, x.charset, `${x.charset}\n<!-- Private Akte: erzeugt von tools/rahmen-bauen.mjs aus ${x.quelle}. Nicht von Hand ändern. -->\n<script src="${x.hoch}${x.bruecke}?v=${V}"></script>\n${x.danach ? `${x.danach}\n` : ""}<base href="${x.basis}">\n<script src="${x.zurueck.replace("rahmen/", "")}vendor/dokument/pro-pdf-rein.js?v=${V}"></script>\n<script src="${x.zurueck}pdf-rein.js?v=${V}"></script>`, "<meta charset>");
  s = x.mehr(s);
  s = einmal(s, "</head>", `<link rel="stylesheet" href="${x.zurueck}${x.thema}?v=${V}">\n</head>`, "</head>");
  await schreiben(x.ziel, s);
}
// „Impressum & Datenschutz“ von Workflow PDF: eine Seite ohne Brücke. Hier dieselbe Seite mit den Wegen, die es in der Akte gibt (WFP.wegeAus wie in rahmen/wfpdf-bruecke.js), ohne den Weg zurück in die eigene App.
{
  let s = await readFile(wurzel + "klone/workflow-pdf/impressum.html", "utf8"); const n = "impressum.html";
  s = einmal(s, '<meta charset="utf-8">', `<meta charset="utf-8">\n<!-- Private Akte: erzeugt von tools/rahmen-bauen.mjs aus klone/workflow-pdf/impressum.html. Nicht von Hand ändern. -->\n<base href="../../klone/workflow-pdf/">\n<script>window.WFP={wegeAus:["chrome","kiErkennen","chatgpt"]}</script>`, n);
  s = einmal(s, /<p><a href="\.\/">← zurück zu [^<]*<\/a><\/p>/, "<!-- Private Akte: kein Weg in die eigene App -->", n);
  await schreiben("rahmen/workflow-pdf/impressum.html", s);
}
process.exit(rot ? 1 : 0);
