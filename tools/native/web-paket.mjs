#!/usr/bin/env node
// Web-Paket der Pro-Akte (Android und Windows): dieselbe Seite wie die PWA, nur was die Seite lädt. Klone byte-gleich, aber nur
// ihre Laufzeit-Teile (keine Prüfstapel, Testdaten zum Lernen, docs, android/ und windows/ der Klone). Kein sw.js der Akte (in der
// App liegt alles im Paket). In index.html und manifest der App: Name „Private Akte Pro“, Pro-Zeichen als Symbol und Favicon.
// Android (--android): Private Brain Pro als App-Seite (deren prepare-web über tools/native/brain-web.mjs, Mail nativ) statt der
// Web-Seite; dazu an die Wurzel, was deren Java und Seite dort erwarten (public/*-model(s).json, /models/, /vendor/pdfjs/).
// Windows nimmt weiter die Web-Seite (dort gibt es die Plugins von Private Brain Pro nicht).
//   node tools/native/web-paket.mjs [--android] [ziel]   (Standard: www/)
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { brainWeb } from './brain-web.mjs';
import { zusammenlegen } from './gleiche-dateien.mjs';

export const WURZEL = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const OBEN = ['index.html', 'app.css', 'app.js', 'tresor.js', 'sprache.js', 'haushalt.css', 'haushalt.js', 'video-handbuch.js', 'bon-pruefen.css', 'bon-pruefen.js', 'verbinden-qr.js', 'akten.js', 'dokument.css', 'dokument.js', 'dokument-text.js', 'copilot.css', 'copilot.js', 'ki.js', 'vendor', 'rechtliches.html', 'was-kann.html', 'manifest.webmanifest', 'favicon.ico', 'icons', 'bilder', 'native', 'rahmen'];
/** Je Klon die Teile, die die Seite zur Laufzeit lädt. */
export const KLONE = {
  'datei-organizer': ['app', 'testdaten', 'README.md'],
  familienakte: ['public', 'README.md'],
  'workflow-pdf': ['index.html', 'manifest.webmanifest', 'sw.js', 'version.json', 'assets', 'vendor', 'icons', 'sbkim', 'beispiele', 'impressum.html', 'sicherheit.html', 'LICENSE', 'RECHTE.md', 'THIRD_PARTY.md'],
  bookledger: ['src', 'LICENSE'],
  rezeptbuch: ['LICENSE'],
  'sage-protokol': ['src', 'LICENSE'],
  // Private Brain Pro 1:1 (Klaus 18.11.): die Web-Seite läuft Datei für Datei aus dem Klon (geprüft: index.html, modules/, assets/ …).
  'privat-brain-pro': ['index.html', 'app-manifest.json', 'apps', 'artwork', 'assets', 'catalog-emblem.png', 'icon-192.png', 'icon-512.png', 'impressum.html',
    'models', 'modules', 'pb-caption.js', 'sbkim', 'sicherheit.html', 'sw.js', 'vendor', 'LICENSE', 'RECHTE.md'],
};
export const NAME = 'Private Akte Pro';
/** Seiten, die in der App im Rahmen der Akte laufen und Plugins rufen. */
export const RAHMEN_SEITEN = ['klone/privat-brain-pro/index.html', 'rahmen/datei-organizer/app/index.html', 'rahmen/workflow-pdf/index.html', 'rahmen/kalender/index.html', 'rahmen/stapel/index.html'];
export const RAHMEN_ZEILE = '<script src="/rahmen/capacitor-rahmen.js"></script>';
/* Private Brain ist die einzige Seite im Rahmen, die nicht über rahmen/ läuft: „weg ist weg“ (rahmen/pdf-rein.js) kommt hier dazu, vor ihrem pdf-lib. */
export const REIN_ZEILEN = '<script src="/vendor/dokument/pro-pdf-rein.js"></script>\n<script src="/rahmen/pdf-rein.js"></script>';
/** Diktat in der App (Klaus 24.11.2026, Galaxy Z Fold 7: Mikrofon „nicht erkannt“): die WebView hat keine eigene Spracherkennung.
 *  Der Klebstoff der Familienakte (unverändert aus dem Klon) setzt dafür Androids Sprachfenster (Plugin ProSpeech aus Private Brain
 *  Pro, schon angemeldet) an die Stelle von webkitSpeechRecognition – wie in Familienakte und Private Brain Pro. Die App nimmt nichts
 *  selbst auf und braucht kein Mikrofon-Recht. Ohne ProSpeech (Windows, Browser) tut die Datei nichts. Nur im Paket. */
export const DIKTAT = 'klone/familienakte/public/native/familienakte-android.js';
/** Seiten mit Diktat, die im Rahmen laufen (nach der Brücke des Hauptfensters). */
export const DIKTAT_RAHMEN = ['rahmen/kalender/index.html'];
/** Was die App-Seite von Private Brain Pro an der Wurzel erwartet (Java: getAssets() „public/…“; Seite: „/models/“, „/vendor/pdfjs/“). */
export const BRAIN_WURZEL = ['semantic-model.json', 'meaning-models.json', 'caption-model.json', 'translation-models.json', 'models', 'vendor/pdfjs'];

/** Android (0.9.63): keine Seite im Paket verlangt viewport-fit=cover – die Ränder hält FensterRaender.java, env(safe-area-inset-…) ist 0. Nur im
 *  Paket; Web-App (Browser mit Aussparung) und Klone im Repo behalten es. */
export const ohneCover = (html) => html.replace(/(<meta\b[^>]*\bname="viewport"[^>]*?),\s*viewport-fit=cover/gi, '$1');
export function coverHeraus(ordner) {
  let n = 0;
  for (const e of readdirSync(ordner, { withFileTypes: true })) { const p = join(ordner, e.name);
    if (e.isDirectory()) n += coverHeraus(p);
    else if (e.name.endsWith('.html')) { const h = readFileSync(p, 'latin1'), neu = ohneCover(h); if (neu !== h) { writeFileSync(p, neu, 'latin1'); n++; } /* latin1: alle übrigen Bytes bleiben */ } }
  return n;
}

/** Windows nimmt die Quellseite von Private Brain. Deren Bau (prepare-web) nimmt zwei Dinge heraus, die Quellseite trägt sie noch – hier genauso (0.9.66, HS5 23.12.2026):
 *  die alte schwebende Pinnwand (schickte jeden Zettel auch an vier fremde Relais) und den Service Worker (hielte nach einem Update die alte Seite fest).
 *  Nur im Paket; der Klon bleibt gleich. Ändert Private Brain die Stellen, bricht der Bau ab, statt still die alte Seite mitzunehmen. */
export const BRAIN_ALT = ['<script type="module" src="modules/pinnwand-widget.js"></script>', 'if("serviceWorker" in navigator){ try{ await navigator.serviceWorker.register("sw.js"); }catch{} }'];
export const BRAIN_ALT_DATEIEN = ['modules/pinnwand-widget.js', 'apps', 'sw.js'];
export function brainQuellseite(ort) {
  const datei = join(ort, 'index.html'); let h = readFileSync(datei, 'utf8');
  for (const s of BRAIN_ALT) { if (h.split(s).length !== 2) throw new Error('Private Brain, Quellseite: nicht genau einmal: ' + s.slice(0, 70)); h = h.replace(s, ''); }
  writeFileSync(datei, h); for (const d of BRAIN_ALT_DATEIEN) { if (!existsSync(join(ort, d))) throw new Error('Private Brain, Quellseite: fehlt ' + d); rmSync(join(ort, d), { recursive: true }); }
}

export function bauen(ziel = join(WURZEL, 'www'), { android = false, brain = null, zusammen = android } = {}) {
  rmSync(ziel, { recursive: true, force: true }); mkdirSync(ziel, { recursive: true });
  for (const t of OBEN) { if (!existsSync(join(WURZEL, t))) throw new Error('fehlt: ' + t); cpSync(join(WURZEL, t), join(ziel, t), { recursive: true }); }
  for (const [k, teile] of Object.entries(KLONE)) for (const t of teile) {
    const q = join(WURZEL, 'klone', k, t); if (!existsSync(q)) throw new Error(`Klon ${k}: fehlt ${t}`);
    cpSync(q, join(ziel, 'klone', k, t), { recursive: true });
  }
  if (android) {
    const pb = brain || brainWeb();
    rmSync(join(ziel, 'klone/privat-brain-pro'), { recursive: true, force: true });
    cpSync(pb, join(ziel, 'klone/privat-brain-pro'), { recursive: true });
    for (const t of BRAIN_WURZEL) {
      if (existsSync(join(ziel, t))) throw new Error('Wurzel der Akte hat schon ' + t);
      cpSync(join(pb, t), join(ziel, t), { recursive: true });
    }
    // Capacitor 8 nimmt Plugin-Aufrufe nur aus dem Hauptfenster an: jede Seite im Rahmen nimmt die Brücke des Hauptfensters
    // (rahmen/capacitor-rahmen.js). Nur im Paket, als erstes Skript nach <head> (nach Capacitors eigenem); Klon und rahmen/ im Repo bleiben.
    for (const seite of RAHMEN_SEITEN) {
      const datei = join(ziel, seite), h = readFileSync(datei, 'utf8');
      if (h.split('<head>').length !== 2) throw new Error(seite + ': <head> nicht genau einmal');
      writeFileSync(datei, h.replace('<head>', '<head>\n' + RAHMEN_ZEILE + (DIKTAT_RAHMEN.includes(seite) ? `\n<script src="/${DIKTAT}"></script>` : '') + (seite.startsWith('klone/') ? '\n' + REIN_ZEILEN : '')));
    }
  }
  if (!android) brainQuellseite(join(ziel, 'klone/privat-brain-pro'));
  if (android && !coverHeraus(ziel)) throw new Error('viewport-fit=cover: nichts gefunden – Schreibweise geändert?');
  // Pro-Zeichen: Kopf, Favicon, Symbole der Seite. Nur die Hülle wird angepasst, nie ein Klon.
  let html = readFileSync(join(ziel, 'index.html'), 'utf8');
  const vorher = html;
  html = html.replace('./bilder/logo-basic-120.webp', './bilder/logo-pro-120.webp')
    .replace('<link rel="icon" href="./favicon.ico" sizes="any">', '<link rel="icon" href="./bilder/logo-pro-rund.png" type="image/png" sizes="192x192">')
    .replace('href="./icons/favicon-32.png"', 'href="./bilder/logo-pro-rund.png"')
    .replace('href="./icons/apple-touch-icon.png"', 'href="./bilder/logo-pro-rund.png"')
    .replace(/<title>[^<]*<\/title>/, `<title>${NAME}</title>`)
    .replace('<head>', `<head>\n<script>window.PA_PRO=true</script>\n<script src="./${DIKTAT}"></script>`);
  if (html === vorher || !html.includes('logo-pro-rund.png') || !html.includes('class="logo" src="./bilder/logo-pro-120.webp"') || !html.includes('PA_PRO')) throw new Error('index.html: Pro-Zeichen nicht gesetzt');
  writeFileSync(join(ziel, 'index.html'), html);
  const m = JSON.parse(readFileSync(join(ziel, 'manifest.webmanifest'), 'utf8'));
  m.name = m.short_name = NAME; m.icons = [{ src: 'bilder/logo-pro-rund.png', sizes: '192x192', type: 'image/png', purpose: 'any' }];
  writeFileSync(join(ziel, 'manifest.webmanifest'), JSON.stringify(m, null, 2) + '\n');
  writeFileSync(join(ziel, 'favicon.ico'), ico(readFileSync(join(WURZEL, 'bilder/logo-pro-rund.png'))));
  let commit = ''; try { commit = execFileSync('git', ['-C', WURZEL, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* ohne Git */ }
  const fassung = (/app\.js\?v=([\d.]+)/.exec(html) || [])[1] || '';
  writeFileSync(join(ziel, 'native-bundle.json'), JSON.stringify({ app: NAME, fassung, commit, klone: KLONE, privatBrain: android ? 'App-Seite (prepare-web)' : 'Web-Seite' }, null, 2) + '\n');
  if (zusammen) { const l = zusammenlegen(ziel); console.log(`Gleiche Dateien: ${l.length} Pfade weniger, ${(l.reduce((s, x) => s + x.bytes, 0) / 1048576).toFixed(0)} MB gespart`); }
  const groesse = (p) => statSync(p).isDirectory() ? readdirSync(p).reduce((s, n) => s + groesse(join(p, n)), 0) : statSync(p).size;
  console.log(`Web-Paket ${NAME} ${fassung}: ${(groesse(ziel) / 1048576).toFixed(0)} MB nach ${ziel}`);
  return ziel;
}
/** ICO mit dem unveränderten PNG darin (192 px). */
export function ico(png) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  const k = Buffer.alloc(22); k.writeUInt16LE(1, 2); k.writeUInt16LE(1, 4); k[6] = w >= 256 ? 0 : w; k[7] = h >= 256 ? 0 : h;
  k.writeUInt16LE(1, 10); k.writeUInt16LE(32, 12); k.writeUInt32LE(png.length, 14); k.writeUInt32LE(22, 18);
  return Buffer.concat([k, png]);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), android = a.includes('--android'), z = a.find((x) => !x.startsWith('--'));
  bauen(z ? resolve(z) : undefined, { android });
}
