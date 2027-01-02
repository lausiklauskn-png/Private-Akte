#!/usr/bin/env node
// Probe der Pro-Akte ohne Android und Windows: Web-Paket, Kennung, Fassung, Rechte, Gerätezugriffe aus den Klonen, Start im Browser.
//   node tools/native/test-native.mjs
import { cpSync, existsSync, readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { bauen, WURZEL, NAME, BRAIN_WURZEL, RAHMEN_SEITEN, coverHeraus, ohneCover } from './web-paket.mjs';
import { QUELLEN } from './klon-quellen.mjs';

let gruen = 0, rot = 0;
const soll = (n, b, m = '') => { if (b) { gruen++; console.log('  ✓ ' + n); } else { rot++; console.log('  ✗ ROT: ' + n + (m ? ' – ' + m : '')); } };
const lies = (p) => readFileSync(join(WURZEL, p), 'utf8');
const KENNUNG = 'de.familyprojekt.privateakte';

console.log('Web-Paket');
const www = bauen(mkdtempSync(join(tmpdir(), 'pa-www-')));
soll('index.html, Hülle und Rahmen im Paket', ['index.html', 'app.js', 'tresor.js', 'rahmen/kalender/index.html', 'rahmen/datei-organizer/app/index.html'].every((p) => existsSync(join(www, p))));
soll('kein sw.js der Akte im Paket', !existsSync(join(www, 'sw.js')));
soll('Eigene Seiten nennen Zeichensatz und Handy-Breite (sonst kaputte Umlaute in „Was kann die Private Akte?“)', ['index.html', 'was-kann.html', 'rechtliches.html'].every((n) => { const k = readFileSync(join(www, n), 'utf8').slice(0, 1024); return /<meta charset="?utf-8/i.test(k) && /name="viewport"/.test(k); }));
// Stapel prüfen (0.9.44): Rahmen mit dem Werkzeug der Familienakte; was es über <base> im Klon sucht, liegt im Paket.
soll('Stapel prüfen: Rahmen, Trennblatt, pdf-lib, pdf.js und Texterkennung des Klons im Paket', ['rahmen/stapel/index.html', 'rahmen/stapel/stapel.js', 'klone/familienakte/public/trennblatt-familienakte.pdf',
  'klone/familienakte/public/wfpdf/pdf-lib.min.js', 'klone/familienakte/public/vendor/pdfjs/pdf.min.js', 'klone/familienakte/public/apps/workflow-pdf/vendor/tesseract/tesseract.min.js'].every((p) => existsSync(join(www, p))));
soll('Klone ohne Prüfstapel, docs, android/, windows/', !['klone/datei-organizer/pruefstapel-rest', 'klone/datei-organizer/android', 'klone/familienakte/docs', 'klone/familienakte/windows'].some((p) => existsSync(join(www, p))));
soll('Organizer: Modul 25 für „Mit großer KI sortieren“ im Paket (vendor/maske)', existsSync(join(www, 'klone/datei-organizer/app/vendor/maske/25_pseudonym.js')));
const html = readFileSync(join(www, 'index.html'), 'utf8');
soll('Pro-Zeichen im Kopf und als Favicon, Titel „Private Akte Pro“', html.includes('class="logo" src="./bilder/logo-pro-120.webp"') && html.includes('rel="icon" href="./bilder/logo-pro-rund.png"') && html.includes(`<title>${NAME}</title>`));
soll('keine absoluten Pfade in index.html', ![...html.matchAll(/\s(?:src|href)="(\/[^"]*)"/g)].length);

console.log('Kennung, Name, Fassung');
const cap = JSON.parse(lies('capacitor.config.json')), gradle = lies('android/app/build.gradle'), strings = lies('android/app/src/main/res/values/strings.xml');
const tauri = JSON.parse(lies('windows/src-tauri/tauri.conf.json')), cargo = lies('windows/src-tauri/Cargo.toml'), wpkg = JSON.parse(lies('windows/package.json'));
soll('Kennung überall ' + KENNUNG, cap.appId === KENNUNG && gradle.includes(`applicationId "${KENNUNG}"`) && gradle.includes(`namespace = "${KENNUNG}"`) && tauri.identifier === KENNUNG);
soll('Name „Private Akte Pro“ überall', cap.appName === NAME && strings.includes(`<string name="app_name">${NAME}</string>`) && tauri.productName === NAME);
const vName = (/versionName "([^"]+)"/.exec(gradle) || [])[1], vCode = Number((/versionCode (\d+)/.exec(gradle) || [])[1]);
soll('Fassung gleich in Android, Windows, Cargo', vName === tauri.version && tauri.version === wpkg.version && cargo.includes(`version = "${vName}"`), [vName, tauri.version, wpkg.version].join(' / '));
{ const [a, b, c] = vName.split('.').map(Number); soll('versionCode = Haupt×1000 + Neben×10 + Flick', vCode === a * 1000 + b * 10 + c, String(vCode)); }
soll('webDir www, keine Fehlersuche in der WebView', cap.webDir === 'www' && cap.android?.webContentsDebuggingEnabled === false);

console.log('Rechte');
const manifest = lies('android/app/src/main/AndroidManifest.xml');
const rechte = [...manifest.matchAll(/uses-permission android:name="([^"]+)"/g)].map((m) => m[1]).sort();
const PB_RECHTE = ['android.permission.ACCESS_NETWORK_STATE', 'android.permission.FOREGROUND_SERVICE', 'android.permission.FOREGROUND_SERVICE_DATA_SYNC', 'android.permission.MODIFY_AUDIO_SETTINGS', 'android.permission.POST_NOTIFICATIONS', 'android.permission.READ_CALENDAR', 'android.permission.RECORD_AUDIO', 'android.permission.WAKE_LOCK', 'android.permission.WRITE_CALENDAR'];
soll('nur Internet, Kamera, Kalender, Updates und die von Private Brain Pro', JSON.stringify(rechte) === JSON.stringify([...new Set(['android.permission.CAMERA', 'android.permission.INTERNET', 'android.permission.READ_CALENDAR', 'android.permission.REQUEST_INSTALL_PACKAGES', 'android.permission.WRITE_CALENDAR', ...PB_RECHTE])].sort()), rechte.join());
{ const meta = (n) => (new RegExp(`android:name="de\\.familyprojekt\\.update\\.${n}" android:value="([^"]*)"`).exec(manifest) || [])[1];
  const k = Buffer.from(meta('schluessel') || '', 'base64');
  soll('Update-Ziel der Akte im Manifest (eigener Ordner, eigener Name, gültiger Ed25519-Schlüssel)', meta('basis') === 'https://family-projekt.de/updates/private-akte/'
    && meta('app') === 'private-akte' && meta('datei') === 'Private-Akte-Pro' && k.length === 44 && k.subarray(0, 12).toString('hex') === '302a300506032b6570032100');
  soll('Update-Schlüssel der Akte ist nicht der des Organizers', !lies('klone/datei-organizer/android/app/src/main/java/de/familyprojekt/dateiorganizer/UpdateFeed.java').includes(meta('schluessel')));
  soll('Update-APK liegt im Cache-Ordner update/ (FileProvider)', lies('android/app/src/main/res/xml/file_paths.xml').includes('<cache-path name="update" path="update/" />')); }
{ const pbm = readFileSync(join(WURZEL, 'klone/privat-brain-pro/android/app/src/main/AndroidManifest.xml'), 'utf8');
  const pbr = [...pbm.matchAll(/uses-permission android:name="([^"]+)"/g)].map((m) => m[1]).filter((r) => r !== 'android.permission.REQUEST_INSTALL_PACKAGES');
  soll('Rechte von Private Brain Pro stehen in dessen Manifest (keins erfunden)', JSON.stringify(PB_RECHTE) === JSON.stringify(pbr.filter((r) => r !== 'android.permission.INTERNET').sort()), pbr.join());
  soll('Hintergrunddienst von Private Brain Pro angemeldet', manifest.includes('android:name="de.familyprojekt.hintergrund.ProHintergrundDienst"')); }
soll('Stapel prüfen: läuft über die gemeinsame Hintergrundaufgabe weiter (Baustein in der Seite, kein zweiter Dienst), Meldung „fertig“ in der MainActivity', /<script src="\.\.\/\.\.\/\.\.\/native\/pro-hintergrund\.js"><\/script>[\s\S]*rahmen\/stapel\/stapel\.js/.test(lies('rahmen/stapel/index.html')) && !manifest.includes('ArbeitDienst') && lies('android/app/src/main/java/de/familyprojekt/privateakte/MainActivity.java').includes('registerPlugin(de.familyprojekt.familienakte.FamilienakteArbeitPlugin.class)'));
soll('keine Android-Sicherung des App-Speichers, kein Klartext-Netz', manifest.includes('android:allowBackup="false"') && manifest.includes('android:usesCleartextTraffic="false"'));

console.log('Gerätezugriffe aus den Klonen');
const main = lies('android/app/src/main/java/de/familyprojekt/privateakte/MainActivity.java');
const angemeldet = [...main.matchAll(/registerPlugin\(([\w.]+)\.class\)/g)].map((m) => m[1]);
const liste = Object.entries(QUELLEN.android.dateien).flatMap(([k, d]) => d.map((p) => ({ k, p })));
// Eigener Code der Hülle (kein Gegenstück in einem Klon): nur der Eingang aus dem Pro-Tresor (Klaus 30.11.2026); Paket tresor hat seinen eigenen Pin.
const EIGENE = ['PaTresorPlugin', 'PaBankPlugin', 'PaListePlugin'];
soll('Eigene Plugins der Hülle nur die benannten', angemeldet.filter((kl) => !kl.includes('.')).every((kl) => EIGENE.includes(kl)) && EIGENE.every((n) => existsSync('android/app/src/main/java/de/familyprojekt/privateakte/' + n + '.java')));
{ // 0.9.78 Einkaufsliste ohne Ziffern: nur Mein Rezeptbuch darf sie hereinreichen, geprüft vor dem Lesen; der Schlüssel liegt nirgends ab
  const j = lies('android/app/src/main/java/de/familyprojekt/privateakte/ListeAnnehmen.java'), m = lies('android/app/src/main/AndroidManifest.xml'), k = j.slice(j.indexOf('void onCreate')), zuerst = (x) => /!istRezeptbuch\(this, absender\(\)\) \? null : lesen\(/.test(x);
  soll('Einkaufsliste direkt: der Absender wird geprüft, bevor etwas gelesen wird', zuerst(k) && !zuerst(k.replace('|| !istRezeptbuch(this, absender()) ', '')) && /return von == null \? null : von\.getPackageName\(\)/.test(j) && /if \(paket == null\) return false;/.test(j) && /VON\.contains\(paket\) && ZEUGNIS\.equals\(z\)\) return true;/.test(j) && /return pruefbau && /.test(j));
  { const f = lies('android/app/src/main/java/de/familyprojekt/privateakte/PaListePlugin.java'), t = f.slice(f.indexOf('void fach('), f.length), vorher = (x) => x.includes('!ListeAnnehmen.istRezeptbuch(getContext(), p)') && x.indexOf('istRezeptbuch') < x.indexOf('getContentResolver');
    soll('Einkaufsliste auf demselben Handy (0.9.82): vor jedem Griff in den Briefkasten steht die Prüfung von Paketname und Signatur', vorher(t) && !vorher(t.replace('!ListeAnnehmen.istRezeptbuch(getContext(), p)', 'false')) && /server\.equals\("handy:" \+ von\)/.test(j)); }
  soll('Einkaufsliste direkt: kein Protokoll, keine Ablage, kein Netz', !/Log\.|SharedPreferences|File|openConnection/.test(j + lies('android/app/src/main/java/de/familyprojekt/privateakte/PaListePlugin.java')) && /android:name="\.ListeAnnehmen" android:exported="true" android:theme="@android:style\/Theme\.NoDisplay"/.test(m));
}
{ // 0.9.70 Kartenzahlungen aus den Mitteilungen EINER Bank-App: ab Werk aus, fremde Apps ungelesen verworfen, kein Protokoll, kein Netz
  const dienst = lies('android/app/src/main/java/de/familyprojekt/privateakte/BankMeldungDienst.java'), alle = ['BankMeldungDienst', 'BankAblage', 'BankMeldungen', 'PaBankPlugin'].map((n) => lies(`android/app/src/main/java/de/familyprojekt/privateakte/${n}.java`)).join('\n'), m = lies('android/app/src/main/AndroidManifest.xml');
  const aus = (x) => /<service android:name="\.BankMeldungDienst" android:enabled="false" android:exported="true"[^>]*android:permission="android\.permission\.BIND_NOTIFICATION_LISTENER_SERVICE"/.test(x), zuerst = (x) => { const k = x.slice(x.indexOf('onNotificationPosted'), x.indexOf('onListenerConnected')); return /!paket\.equals\(s\.getPackageName\(\)\)\) return;/.test(k) && !/getNotification\(\)|extras/.test(k); };
  soll('Bank-Mitteilungen: Dienst ab Werk abgeschaltet, nur Android darf ihn binden', aus(m) && !aus(m.replace('android:enabled="false" android:exported="true"', 'android:exported="true"')));
  soll('Bank-Mitteilungen: die App wird geprüft, bevor der Inhalt gelesen wird', zuerst(dienst) && !zuerst(dienst.replace('|| !paket.equals(s.getPackageName())', '')));
  const ablage = lies('android/app/src/main/java/de/familyprojekt/privateakte/BankAblage.java'), erneut = (x) => /synchronized \(SPERRE\) \{ if \(von == null \|\| von\.isEmpty\(\) \|\| !von\.equals\(paket\(c\)\)\) return;/.test(x) && /synchronized \(SPERRE\) \{[^\n]*\n\s*if \(!prefs\(c\)\.edit\(\)/.test(x);
  soll('Bank-Mitteilungen: beim Ausschalten bleibt nichts liegen, auch nicht im selben Augenblick Angekommenes', erneut(ablage) && !erneut(ablage.replace('!von.equals(paket(c))', 'false')) && /datei\(c\)\.exists\(\)\) throw/.test(ablage));
  const muster = (t) => [...t.matchAll(/(?:export const|static final String) (GEHEIM|SONST|KARTE|GELD|FREI|ZIFFERN|KENNUNG) = (".*");/g)].map((x) => x[1] + x[2]).sort().join('\n'), java = lies('android/app/src/main/java/de/familyprojekt/privateakte/BankMeldungen.java'), ts = muster(lies('src/haushalt/meldung-filter.ts'));
  soll('Bank-Mitteilungen: Android und App sieben mit denselben Mustern', ts.split('\n').length === 7 && ts === muster(java) && ts !== muster(java.replace('|passwor|', '|')));
  soll('Bank-Mitteilungen: auch Nebenzeilen und Knöpfe werden auf Codes und Freigaben geprüft', /for \(String k : TEILE\) if \(BankMeldungen\.heikel/.test(dienst) && /n\.actions\) if \(a != null && BankMeldungen\.heikel\(a\.title\)\) return;/.test(dienst) && dienst.indexOf('heikel') < dienst.indexOf('BankAblage.dazu('));
  soll('Bank-Mitteilungen: kein Protokoll, kein Netz, keine Mitteilung wird gelöscht oder beantwortet', !/\bLog\.|System\.out|java\.net|HttpURL|cancelNotification|snooze|PendingIntent|RemoteInput/.test(alle));
  soll('Android: nicht alle installierten Apps abfragbar', !m.includes('QUERY_ALL_PACKAGES')); }
// 0.9.63 Handy-Ränder, ein Weg für alle Pro-Apps: FensterRaender.java (byte-gleich, Pin) hält die Seite am Inhalt des Fensters neben Statusleiste, Tasten,
// Fensterleiste und Tastatur; Capacitors eigener Abstand ist aus, das Paket verlangt kein cover, die Akte misst nichts mehr selbst.
{ const fr = lies('android/app/src/main/java/de/familyprojekt/fenster/FensterRaender.java'), sb = cap.plugins?.SystemBars || {}, stile = lies('android/app/src/main/res/values/styles.xml'), farben = lies('android/app/src/main/res/values/colors.xml');
  const einWeg = (m, k, app) => /super\.onCreate\(state\);(\s*\/\/[^\n]*)*\s*de\.familyprojekt\.fenster\.FensterRaender\.anInhalt\(this\);/.test(m) && k.insetsHandling === 'disable' && !k.hidden && !/WindowInsets|--sicher-|pa_unten_frei/.test(m) && !app.includes('pa_unten_frei');
  soll('Handy-Ränder: FensterRaender nach super.onCreate, Capacitors Abstand aus, keine eigene Messung mehr', einWeg(main, sb, lies('app.js')));
  soll('Handy-Ränder: Gegenproben – ohne die Zeile, mit Capacitors Abstand, mit altem gemerktem Wert erkannt', !einWeg(main.replace('FensterRaender.anInhalt(this);', ''), sb, '') && !einWeg(main, { ...sb, insetsHandling: 'css' }, '') && !einWeg(main, sb, "localStorage.getItem('pa_unten_frei')"));
  // 0.9.66 Tastatur-Hilfe (byte-gleich, Pin wie FensterRaender): beide Stellen in der MainActivity, das Ereignis geht unverändert weiter
  const hilfe = (m) => /dispatchTouchEvent\(android\.view\.MotionEvent e\) \{ if \(tastaturHilfe != null\) tastaturHilfe\.beruehrt\(e\); return super\.dispatchTouchEvent\(e\); \}/.test(m) && /super\.onCreate\(state\)[\s\S]*tastaturHilfe = new de\.familyprojekt\.fenster\.TastaturHilfe\(this, bridge\.getWebView\(\)\);/.test(m);
  soll('Tastatur-Hilfe: an beiden Stellen der MainActivity angeschlossen', hilfe(main) && /package de\.familyprojekt\.fenster;/.test(lies('android/app/src/main/java/de/familyprojekt/fenster/TastaturHilfe.java')));
  soll('Tastatur-Hilfe: Gegenprobe – ohne eine der beiden Stellen erkannt', !hilfe(main.replace('tastaturHilfe.beruehrt(e);', '')) && !hilfe(main.replace(/tastaturHilfe = new[^;]+;/, '')));
  // 0.9.66 Tasten-Streifen: nach den Rändern und zuletzt bei jeder Umstellung; nichts davon steckt schon in der geerbten MainActivity von Private Brain
  const streifen = (m) => /FensterRaender\.anInhalt\(this\);\s*de\.familyprojekt\.fenster\.TastenStreifen\.anwenden\(this\);/.test(m) && /onConfigurationChanged\(Configuration neu\) \{[\s\S]*setTextZoom[^\n]*\n\s*de\.familyprojekt\.fenster\.TastenStreifen\.anwenden\(this\);[^\n]*\n\s*\}/.test(m);
  soll('Tasten-Streifen: nach den Rändern und am Ende jeder Umstellung', streifen(main) && !streifen(main.replace('TastenStreifen.anwenden(this);', '')));
  const eltern = lies('klone/privat-brain-pro/android/app/src/main/java/de/familyprojekt/privatebrain/pro/MainActivity.java');
  soll('Fenster-Helfer laufen nur einmal: die geerbte MainActivity hat keinen davon', !/familyprojekt\.fenster|dispatchTouchEvent|onConfigurationChanged/.test(eltern) && ['FensterRaender.anInhalt', 'new de.familyprojekt.fenster.TastaturHilfe'].every((x) => main.split(x).length === 2));
  soll('Manifest: das Fenster wird bei offener Tastatur kleiner, nicht verschoben (adjustResize)', /android:configChanges="[^"]*"\s+android:windowSoftInputMode="adjustResize"/.test(lies('android/app/src/main/AndroidManifest.xml')));
  soll('Handy-Ränder: Abstand am Inhalt, nie am ganzen Fenster (Fensterleiste), genullt weitergereicht', /inhalt\.setPadding\(a\.left, a\.top, a\.right, a\.bottom\)/.test(fr) && !/(fenster|v)\.setPadding/.test(fr) && fr.includes('setInsets(LEISTEN, Insets.NONE)'));
  const thema = (/<style name="AppTheme\.NoActionBar"[\s\S]*?<\/style>/.exec(stile) || [''])[0], grund = (/--bg:(#[0-9a-f]{6})/i.exec(lies('app.css')) || [])[1];
  soll('Handy-Ränder: Streifen hinter den Leisten hell wie der Grund der Seite, Symbole dunkel', ['windowBackground', 'statusBarColor', 'navigationBarColor'].every((n) => thema.includes(`<item name="android:${n}">@color/leisten_grund</item>`)) && (/name="leisten_grund">(#[0-9A-Fa-f]{6})</.exec(farben) || [])[1]?.toLowerCase() === grund?.toLowerCase() && sb.style === 'LIGHT');
  soll('Android-Ressourcen: kein „--“ in XML-Kommentaren (der Bau bräche ab)', [stile, farben].every((x) => (x.match(/<!--[\s\S]*?-->/g) || []).every((k) => !k.slice(4, -3).includes('--'))));
  const sysbars = join(WURZEL, 'node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/plugin/SystemBars.java');
  if (existsSync(sysbars)) soll('Capacitor: „disable“ schaltet den eigenen Abstand ganz ab (am installierten Paket)', /private void initWindowInsetsListener\(\) \{\s*if \(INSETS_HANDLING_DISABLE\.equals\(insetsHandling\)\) \{\s*return;/.test(readFileSync(sysbars, 'utf8')));
  const t = mkdtempSync(join(tmpdir(), 'pa-cover-')), mitCover = (o) => readdirSync(o, { recursive: true }).filter((n) => String(n).endsWith('.html') && /viewport-fit/.test(readFileSync(join(o, String(n)), 'latin1')));
  cpSync(join(www, 'index.html'), join(t, 'index.html')); cpSync(join(www, 'rahmen'), join(t, 'rahmen'), { recursive: true }); const vor = mitCover(t).length, n = coverHeraus(t);
  soll('Android-Paket: kein viewport-fit=cover mehr, sonst alles gleich; Web-App behält es', vor >= 5 && n === vor && !mitCover(t).length && /content="width=device-width, initial-scale=1"/.test(readFileSync(join(t, 'index.html'), 'utf8')) && ohneCover('<p>viewport-fit=cover</p>') === '<p>viewport-fit=cover</p>' && /viewport-fit=cover/.test(lies('index.html')), `${vor}/${n}`);
  rmSync(t, { recursive: true, force: true }); }
{ // 0.9.63 (Fund des Familienbüros): ältere WebViews (vor 108) übergehen eine Angabe mit svh und eine ganze Regel mit „width<=900px“
  const ohneErsatz = (css) => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([a-z-]+):([^;{}]*\dsvh[^;{}]*)/g)].filter((m) => !css.includes(`${m[1]}:${m[2].replace(/(\d)svh/g, '$1vh')};${m[1]}:${m[2]}`)).map((m) => m[0]);
  const f = ['app.css', 'dokument.css', 'copilot.css'].flatMap((d) => ohneErsatz(lies(d)));
  soll('Ältere WebViews: vor jeder Höhe in svh steht dieselbe in vh', !f.length, f.join(' | ')); soll('Ältere WebViews: Gegenprobe – svh ohne Ersatz erkannt', ohneErsatz('.x{max-height:92svh}').length === 1);
  const neu = ['app.css', 'dokument.css', 'copilot.css', 'rahmen/kalender/kalender.css', 'rahmen/stapel/stapel.css'].filter((d) => /@media[^{]*(?:width|height)\s*[<>]/.test(lies(d))); soll('Ältere WebViews: keine Bereichs-Schreibweise in @media (width<=…)', !neu.length, neu.join()); }
soll('Gradle: Googles Spiegel steht in jedem Unterprojekt vor Maven Central (429 in der CI)', /gradle\.beforeProject \{[^}]*buildscript\.repositories\.google\(\)[^}]*maven-central\.storage-download\.googleapis\.com/.test(lies('android/settings.gradle')));
{ // 0.9.58: kein Neuaufbau der Seite mitten in der Eingabe; die Schriftgröße zieht die Hülle selbst nach
  const keinNeuaufbau = (m) => { const c = ((m.match(/android:configChanges="([^"]*)"/) || [])[1] || '').split('|'); return ['orientation', 'screenSize', 'smallestScreenSize', 'screenLayout', 'density', 'uiMode', 'fontScale', 'fontWeightAdjustment', 'locale', 'layoutDirection', 'colorMode', 'touchscreen', 'keyboard', 'keyboardHidden', 'navigation', 'grammaticalGender', 'mcc', 'mnc'].filter((x) => !c.includes(x)); };
  soll('Manifest: Schrift, Sprache, Klappen, Monitor, Maus, Tastatur, SIM bauen die Seite nicht neu auf (configChanges, 18 Einträge wie Workflow PDF Pro)', !keinNeuaufbau(manifest).length, keinNeuaufbau(manifest).join());
  soll('Manifest: Gegenprobe – ohne fontScale erkannt', keinNeuaufbau(manifest.replace('|fontScale', '')).join() === 'fontScale');
  soll('MainActivity: die Schrift bleibt bei 100, auch nach dem Drehen oder am Monitor (0.9.86; größer und kleiner macht „A··A“)', /onConfigurationChanged\(Configuration neu\) \{\s*super\.onConfigurationChanged\(neu\);[^}]*setTextZoom\(100\)/.test(main) && !/neu\.fontScale/.test(main));
}
// Schutz für Browser und Rahmen (in der Android-App sind alle 0): alle vier Ränder, je das Größere aus env() und --safe-area-inset-…; sonst nirgends env() direkt (Drei-Tasten-Leiste quer).
const raender = (css) => { const w = (css.match(/:root\{(--sicher-oben:[^}]*)\}/) || [])[1] || '';
  return [['oben', 'top'], ['unten', 'bottom'], ['links', 'left'], ['rechts', 'right']].every(([n, e]) => w.split(';').includes(`--sicher-${n}:max(env(safe-area-inset-${e},0px),var(--safe-area-inset-${e},0px))`))
    && (css.replace(/\/\*[\s\S]*?\*\//g, '').match(/env\(safe-area-inset/g) || []).length === 4; };
soll('Seite: app.css kennt alle vier Ränder (--sicher-…), env() steht nur dort', raender(lies('app.css')));
soll('Seite: Gegenprobe – ohne den Wert von Capacitor und mit env() daneben erkannt', !raender(lies('app.css').replace('var(--safe-area-inset-left,0px)', '0px')) && !raender(lies('app.css') + '.x{bottom:env(safe-area-inset-bottom)}'));
for (const kl of angemeldet.filter((k) => !EIGENE.includes(k))) {
  const datei = liste.find(({ p }) => p.endsWith(kl.replace(/\./g, '/') + '.java'));
  soll(`${kl.split('.').pop()} kommt aus dem Klon ${datei?.k || '?'}`, !!datei);
}
soll('Hülle erbt von der MainActivity aus dem Klon Private Brain Pro', /class MainActivity extends de\.familyprojekt\.privatebrain\.pro\.MainActivity/.test(main)
  && liste.some(({ k, p }) => k === 'privat-brain-pro' && p.endsWith('privatebrain/pro/MainActivity.java')));
{ const pbMain = readFileSync(join(WURZEL, 'klone/privat-brain-pro/android/app/src/main/java/de/familyprojekt/privatebrain/pro/MainActivity.java'), 'utf8');
  const pbPlugins = [...pbMain.matchAll(/registerPlugin\(([\w.]+)\.class\)/g)].map((m) => m[1].split('.').pop());
  soll(`Alle ${pbPlugins.length} Plugins von Private Brain Pro (auch ProMail) kommen aus dem Klon`, pbPlugins.includes('ProMailPlugin')
    && pbPlugins.every((n) => liste.some(({ p }) => p.endsWith('/' + n + '.java')))); }
{ // Das Tresor-Paket gibt es genau einmal, mit eigenem Pin (0.9.71); kein Klon legt eine zweite Kopie dazu. Die Akte öffnet nur über TresorBefund (sonst bliebe ein halbes Inhaltsverzeichnis „beschädigt“) und zeigt jeden Hinweis.
  const pin = JSON.parse(lies('android/tresor-paket.herkunft.json')), haupt = Object.keys(pin.dateien).filter((p) => p.includes('/main/')), eigen = (n) => lies(`android/app/src/main/java/de/familyprojekt/privateakte/${n}.java`);
  soll(`Tresor-Paket genau einmal im Bau (${haupt.length} Dateien, eigener Pin)`, haupt.length >= 15 && haupt.every((p) => existsSync(join(WURZEL, p))) && !liste.some(({ p }) => p.includes('/familyprojekt/tresor/')));
  const pl = eigen('PaTresorPlugin'), alle = (x) => !/TresorOrdner\.oeffnen\(/.test(x) && (x.match(/TresorBefund\.oeffnen\(/g) || []).length === 2 && ['zustand', 'eingang', 'lesen', 'quittieren', 'senden', 'ohneEintrag'].every((m) => { const i = x.indexOf(`void ${m}(PluginCall`); return i > 0 && /call\.resolve\(mit\(/.test(x.slice(i, x.indexOf('@PluginMethod', i + 10))); });
  soll('Pro-Tresor: Heilen erlaubt, jede Antwort trägt die Hinweise', alle(pl) && !alle(pl.replace('call.resolve(mit(new JSObject(), tresor(call)))', 'call.resolve()')) && !alle(pl.replace('TresorBefund.oeffnen(', 'TresorOrdner.oeffnen(')) && /heilenErlauben\(\)/.test(eigen('TresorBefund')));
  { const dialog = (x) => (x.match(/\.setPositiveButton\("Entsperren"/g) || []).length === 1 && /String nochmal = TresorBefund\.nochmal\(e\); if \(nochmal != null\) passwort\(call, titel, nochmal, danach\);/.test(x) && x.includes('.setMessage(hinweis)');
    soll('Pro-Tresor: falsches Passwort fragt neu, mit Zusatz bei halbem Passwort-Platz', dialog(pl) && !dialog(pl.replace('.setMessage(hinweis)', '')) && /PasswortFalsch\.mitHalbemPlatz\(e\)/.test(eigen('TresorBefund'))); }
  // Eigenes Fach mit Inhalt (Private Brain, .pbv): nur fachEinziehen. fachAnlegen gäbe ihm still einen zweiten Schlüssel, auch über ablegen ins eigene Fach – das darf nur nach der Prüfung „eingezogen“.
  { const gebaut = [...liste.map(({ k, p }) => [p, readFileSync(join(WURZEL, 'klone', k, p), 'utf8')]), ...['PaTresorPlugin', 'TresorBefund', 'EingangLeser', 'EingangAblage', 'AndererTresor'].map((n) => [n, eigen(n)])], rein = (l) => l.length > 60 && l.every(([, t]) => !/\bfachAnlegen\s*\(/.test(t));
    const pb = gebaut.find(([p]) => p.endsWith('privatebrain/pro/ProTresorordner.java'))[1], vorher = (x) => { const i = x.indexOf('JSONObject kopieAblegen('), k = x.slice(i, x.indexOf('MailAufbewahrung.kopieAblegen(', i)); return i > 0 && /if \(!TresorEinzug\.eingezogen\(offen\)\) throw/.test(k); };
    const eigenesFach = gebaut.filter(([, t]) => /\.ablegen\(\s*(Fach\.PRIVATE_BRAIN\.slug|FACH)\b/.test(t)).map(([p]) => p.split('/').pop());
    soll('Pro-Tresor: nirgends fachAnlegen, ins eigene Fach von Private Brain nur nach dem Einziehen', rein(gebaut) && !rein([...gebaut, ['x', 't.fachAnlegen(FACH);']]) && vorher(pb) && !vorher(pb.replaceAll('if (!TresorEinzug.eingezogen(offen)) throw', 'if (false) throw')) && eigenesFach.join() === 'MailAufbewahrung.java', eigenesFach.join()); }
  { const pbDatei = (n) => readFileSync(join(WURZEL, 'klone/privat-brain-pro/android/app/src/main/java/de/familyprojekt/privatebrain/pro', n + '.java'), 'utf8'), bruecke = readFileSync(join(WURZEL, 'android/app/src/main/java/de/familyprojekt/privatebrain/pro/AkteTresorFaden.java'), 'utf8');
    const einer = (t) => /private static final ExecutorService worker = de\.familyprojekt\.privatebrain\.pro\.AkteTresorFaden\.dienst\(\);/.test(t) && (t.match(/Executors\./g) || []).length === 1 && (t.match(/nachsehen\./g) || []).length === 1 && /nachsehen\.execute\(\(\) -> call\.resolve\(new JSObject\(\)\.put\("name", ortName\(uri\)\)\.put\("stand", SicherungsZiel\.pruefen/.test(t) && !/new Thread\(/.test(t);
    soll('Pro-Tresor: Akte und Private Brain nehmen in der App denselben einen Arbeits-Thread', einer(pl) && !einer(pl.replace('de.familyprojekt.privatebrain.pro.AkteTresorFaden.dienst()', 'Executors.newSingleThreadExecutor()')) && /return TresorFaden\.DIENST;/.test(bruecke) && /static final ExecutorService DIENST = Executors\.newSingleThreadExecutor/.test(pbDatei('TresorFaden')) && /TresorFaden\.DIENST\.execute\(task\)/.test(pbDatei('ProVaultPlugin'))); }
  { const z = eigen('SicherungsZiel'), zuerst = (x) => /boolean lesbar = lesbar\(c, baum, ordner\);\s*return stand\(lesbar, freigabe\(c, baum\), lesbar \|\| eingesteckt\(c, baum, ordner\)\);/.test(x) && /bekannt\(kennung, gemeldet, STORAGE\.list\(\)\)/.test(x);
    soll('Sicherung: ein lesbarer Ordner zählt als da, auch wenn Android den USB-Datenträger nicht nennt; /storage zählt mit', zuerst(z) && !zuerst(z.replace('lesbar || eingesteckt(', 'eingesteckt(')) && !zuerst(z.replace(', STORAGE.list()', ', null')));
    soll('Datenträger ohne Namen heißt „USB-Speicher (Kennung)“', /return SicherungsZiel\.ohneNamen\(kennung\);/.test(pl) && /if \(!datentraeger\) return "SD\/USB";/.test(pl)); }
  soll('EingangAblage reicht Umbenennen und Vorgang durch (sonst wirkt der Schutz beim Schreiben nicht)', /umbenennen\(pfad, neuerName\)/.test(eigen('EingangAblage')) && /basis\.vorgang\(\)/.test(eigen('EingangAblage'))); }
{ const g = lies('android/app/build.gradle'), pg = readFileSync(join(WURZEL, 'klone/privat-brain-pro/android/app/build.gradle'), 'utf8');
  const dep = [...pg.matchAll(/implementation '([^']+)'/g)].map((m) => m[1]);
  soll('Mail-Bibliotheken in derselben Fassung wie Private Brain Pro', dep.length === 3 && dep.every((d) => g.includes(`implementation '${d}'`)), dep.join()); }
const java = Object.fromEntries(liste.map(({ k, p }) => { const t = readFileSync(join(WURZEL, 'klone', k, p), 'utf8'); return [(/@CapacitorPlugin\(name = "(\w+)"/.exec(t) || [])[1], t]; }).filter(([n]) => n));
const vertr = JSON.parse(lies('windows/bridge/contracts.json'));
for (const [plugin, methoden] of Object.entries(vertr)) for (const m of methoden)
  soll(`Windows-Vertrag ${plugin}.${m} gibt es auch unter Android`, (java[plugin] || '').includes('public void ' + m + '(PluginCall call)'));
soll('Windows-Brücke kennt genau die Plugins des Vertrags', JSON.stringify(Object.keys(vertr).sort()) === JSON.stringify([...lies('windows/bridge/capacitor-tauri.js').matchAll(/'(FamilyFolders|DoEingang|DoDateien|DoUpdates)'/g)].map((m) => m[1]).sort()));
// Eine neue Klasse im Klon, die eine übernommene Datei braucht, fiel erst beim Bauen der App auf (Datentraeger.java, 25.12.2026)
soll('Android: jede Klasse, die eine übernommene Datei aus ihrem eigenen Ordner braucht, ist auch übernommen', (() => { const fehlt = [];
  for (const [klon, liste] of Object.entries(QUELLEN.android.dateien)) { const da = new Set(liste.map((x) => x.split('/').pop()));
    for (const pfad of liste) { const ordner = join(WURZEL, 'klone', klon, dirname(pfad)), text = readFileSync(join(WURZEL, 'klone', klon, pfad), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"/g, ' ');
      for (const n of readdirSync(ordner).filter((x) => x.endsWith('.java') && !da.has(x))) if (new RegExp(`(?<![\\w.])${n.slice(0, -5)}\\b`).test(text)) fehlt.push(`${pfad.split('/').pop()} braucht ${n}`); } }
  if (fehlt.length) console.log('   ' + fehlt.join('\n   ')); return !fehlt.length; })());
soll('Android: Löschbefehl der Sicherung kennt „Private-Akte-Backup/“ (0.9.40, fester Ordner der Akte)', (() => { const t = java.FamilyFolders || ''; const m = /SICHERUNG_NAME = java\.util\.regex\.Pattern\.compile\("([^"]+)"\)/.exec(t);
  if (!m) return false; const r = new RegExp('^(?:' + m[1] + ')$'); return r.test('Private-Akte-Backup/Familienakte_Vollsicherung_2026-12-07T10-00-00Z_verschluesselt') && r.test('Private-Akte-Backup/Private-Akte_Vollsicherung_2026-12-25_10-00_verschluesselt') && !r.test('Anderes/Private-Akte_Vollsicherung_2026-12-25_10-00') && !r.test('Anderes/Familienakte_Vollsicherung_2026-12-07T10-00-00Z'); })());

console.log('Kalender verbinden unter Windows (0.9.36)');
{ const { runInNewContext } = await import('node:vm');
  const br = lies('windows/bridge/capacitor-tauri.js').replace('__DO_SESSION_TOKEN__', '"geheim"'), rs = lies('windows/src-tauri/src/main.rs');
  const fenster = (pfad, oben) => { const w = { location: { protocol: 'https:', hostname: 'tauri.localhost', origin: 'https://tauri.localhost', pathname: pfad }, addEventListener() {}, Object, Promise, Map, Set, Proxy };
    w.window = w; w.top = oben || w; return w; };
  const rufe = []; const haupt = fenster('/index.html'); haupt.__TAURI_INTERNALS__ = { invoke: async (b, a, o) => { rufe.push([b, a, o]); return { zugang: 'z' }; } };
  runInNewContext(br, haupt);
  const kal = fenster('/rahmen/kalender/index.html', haupt), org = fenster('/rahmen/datei-organizer/app/index.html', haupt);
  runInNewContext(br, kal); runInNewContext(br, org);
  const r = kal.__TAURI__ ? await kal.__TAURI__.core.invoke('fa_kalender', { anfrage: { aktion: 'abmelden', anbieter: 'google' } }) : null;
  soll('Kalenderseite im Rahmen: fa_kalender geht mit Sitzungsschlüssel als pa_kalender an die Hülle', r && r.zugang === 'z' && rufe.length === 1 && rufe[0][0] === 'pa_kalender' && rufe[0][1].anfrage.anbieter === 'google' && rufe[0][2].headers['x-do-session'] === 'geheim');
  let abgelehnt = false; if (kal.__TAURI__) await kal.__TAURI__.core.invoke('do_call', {}).catch(() => { abgelehnt = true; });
  soll('Kalenderseite: kein anderer Tauri-Befehl', abgelehnt && rufe.length === 1);
  soll('andere Seiten im Rahmen und das Hauptfenster bekommen kein __TAURI__', !('__TAURI__' in org) && !('__TAURI__' in haupt) && org.Capacitor === haupt.Capacitor);
  soll('Hülle: Befehl pa_kalender angemeldet, prüft Schlüssel und Fenster, Kern aus dem Klon der Familienakte', rs.includes('generate_handler![do_call,pa_kalender]') && rs.includes('#[path="../../../klone/familienakte/windows/src-tauri/src/kalender.rs"]')
    && /async fn pa_kalender[^\n]*\n[^\n]*\n\s*if !host\.authorized\(&request\)\|\|window\.label\(\)!="main"\|\|!eigene_seite\(&url\)\{return Err/.test(rs) && rs.includes('.manage(kalender::KalenderState::default())')
    && existsSync(join(WURZEL, 'klone/familienakte/windows/src-tauri/src/kalender.rs')) && cargo.includes('ureq = { version = "2", default-features = false, features = ["tls"] }'));
  soll('Kalender im Rahmen: PBNetwork der Hülle vor kalender.js', /window\.PBNetwork = \{ ready: true[\s\S]*<script src="\.\/kalender\.js(?:\?v=[\d.]+)?">/.test(lies('rahmen/kalender/index.html'))); }

console.log('Whisper und gemeinsame Ablage (Nachtsitzung 01.12.2026)');
{ const ablage = 'android/app/src/main/java/de/familyprojekt/modellablage/ModellAblagePlugin.java';
  soll('Plugin ModellAblage kommt aus dem Klon Private Brain Pro (eigenes Paket, über ModellAblageZugang angemeldet)', liste.some(({ k, p }) => k === 'privat-brain-pro' && p === ablage)
    && liste.some(({ p }) => p.endsWith('privatebrain/pro/ModellAblageZugang.java')));
  const g = lies('android/app/build.gradle');
  soll('androidx.webkit für den Schreibkanal der Ablage', g.includes('implementation "androidx.webkit:webkit:$androidxWebkitVersion"') && lies('android/variables.gradle').includes('androidxWebkitVersion'));
  soll('Aufnahme-Recht für Whisper (RECORD_AUDIO) im Manifest', manifest.includes('android.permission.RECORD_AUDIO'));
  soll('Hülle schaltet COOP/COEP vor dem Laden aus (Seiten im Rahmen bleiben offen)', /getSharedPreferences\("modellablage", MODE_PRIVATE\)\.edit\(\)\.putBoolean\("isolation", false\)\.commit\(\);\s*super\.onCreate/.test(main));
  soll('Sprach-Kern und sprache.js im Paket, Kern gleich mit dem von Private Brain Pro', ['sprache.js', 'vendor/sprachkern/spracherkennung.mjs', 'vendor/sprachkern/modellablage.mjs', 'vendor/sprachkern/sprache.mjs'].every((p) => existsSync(join(www, p)))
    && ['sprache', 'spracherkennung', 'modellablage'].every((n) => readFileSync(join(WURZEL, 'vendor/sprachkern', n + '.mjs')).equals(readFileSync(join(WURZEL, 'klone/privat-brain-pro/vendor/sprachkern', n + '.mjs')))));
  const kal = readFileSync(join(www, 'rahmen/kalender/index.html'), 'utf8');
  soll('Kalender-Notizen: Weiche vor den Ansichten', kal.indexOf('../../sprache.js') > 0 && kal.indexOf('../../sprache.js') < kal.indexOf('./kalender.js'));
  { const f = lies('android/app/build.gradle').match(/versionName "([^"]+)"/)[1], hs = ['index.html', 'rahmen/kalender/index.html'].map((d) => [...lies(d).matchAll(/\?v=([\d.]+)"/g)].map((m) => m[1]));
    soll('Startseite und Kalender-Rahmen nennen dieselbe Fassung (sonst zwei Stände von sprache.js nebeneinander)', hs[0].length >= 12 && hs[1].length === 6 /* mit schrift.js (0.9.86) */ && hs.flat().every((v) => v === f) && lies('index.html').includes(`>${f}</button>`)); }
  const h = readFileSync(join(www, 'index.html'), 'utf8');
  soll('index.html: sprache.js nach dem Klebstoff der Familienakte', h.indexOf('familienakte-android.js') > 0 && h.indexOf('familienakte-android.js') < h.indexOf('sprache.js')); }

console.log('Ordnerfreigaben (Ein Arbeitsplatz 04.12.2026, Lehre aus Private Brain Pro 1.0.67)');
{ // Jede Stelle im Android-Bau, die eine Ordnerfreigabe zurückgibt, prüft vorher, ob ein Teil der App den Ordner noch benutzt.
  // Die Hülle selbst gibt nie eine Freigabe zurück (PaTresorPlugin behält sie auch bei einer abgewiesenen Wahl).
  const stellen = [];
  for (const { k, p } of liste) { const t = readFileSync(join(WURZEL, 'klone', k, p), 'utf8').split('\n');
    t.forEach((z, i) => { if (z.includes('releasePersistableUriPermission')) stellen.push({ wo: `${k}:${p.split('/').pop()}:${i + 1}`, ok: /freigabeInGebrauch|inGebrauch\(/.test(t.slice(Math.max(0, i - 3), i + 1).join('\n')) }); }); }
  const eigen = readdirSync('android/app/src/main/java/de/familyprojekt/privateakte').filter((n) => n.endsWith('.java'))
    .filter((n) => readFileSync('android/app/src/main/java/de/familyprojekt/privateakte/' + n, 'utf8').includes('releasePersistableUriPermission'));
  soll('Hülle gibt keine Ordnerfreigabe zurück', !eigen.length, eigen.join());
  // Abgleich FA #10 (09.12.2026): die Akte meldet ihre Orte selbst in FremdeOrte – beim Start (load), nach dem Entsperren und bei jeder Abfrage,
  // nicht erst über „akte-hallo“ aus Private Brain im Rahmen. Gegenprobe: ohne load()-Meldung → rot.
  { const pa = readFileSync('android/app/src/main/java/de/familyprojekt/privateakte/PaTresorPlugin.java', 'utf8').replace(process.env.GEGEN_ORTE ? /@Override public void load\(\)[^\n]*/ : /$^/, '');
    const fo = liste.some(({ p }) => p.endsWith('privatebrain/pro/FremdeOrte.java'));
    soll('Akte meldet ihre Orte beim Start selbst (FremdeOrte.melden in load)', fo && /FremdeOrte\.melden\(getContext\(\), "private-akte"/.test(pa) && /public void load\(\)\s*\{[^}]*orteMelden\(alleOrte\(\)\)/.test(pa));
    soll('… und nach dem Entsperren', /offen = t; orteMelden\(alleOrte\(\)\)/.test(pa)); }
  soll(`jede Rückgabe im Android-Bau nur, wenn der Ordner ungebraucht ist (${stellen.length} Stellen)`, stellen.length > 0 && stellen.every((s) => s.ok), stellen.filter((s) => !s.ok).map((s) => s.wo).join());
}

console.log('Spracheingabe „Android“ ohne Fenster (02.12.2026, Plugin AndroidDiktat aus dem Klon Private Brain Pro)');
{ const pbMain = readFileSync(join(WURZEL, 'klone/privat-brain-pro/android/app/src/main/java/de/familyprojekt/privatebrain/pro/MainActivity.java'), 'utf8');
  soll('AndroidDiktatPlugin.java kommt aus dem Klon in den Android-Bau', liste.some(({ k, p }) => k === 'privat-brain-pro' && p.endsWith('privatebrain/pro/AndroidDiktatPlugin.java')));
  soll('AndroidDiktat wird von der geerbten MainActivity angemeldet (die Hülle meldet es nicht zweimal an)', pbMain.includes('registerPlugin(AndroidDiktatPlugin.class)') && !main.includes('AndroidDiktat'));
  soll('Manifest der Akte: Abfrage android.speech.RecognitionService (sonst ab Android 11 kein Erkennungsdienst sichtbar)', /<queries>[\s\S]*<action android:name="android\.speech\.RecognitionService" \/>[\s\S]*<\/queries>/.test(manifest));
  soll('pb-android-diktat.js liegt im Paket von Private Brain Pro an der Wurzel (dort lädt sprache.js es)', /'pb-android-diktat\.js'/.test(readFileSync(join(WURZEL, 'klone/privat-brain-pro/tools/native/prepare-web.mjs'), 'utf8'))
    && lies('sprache.js').includes("'klone/privat-brain-pro/pb-android-diktat.js'"));
  // Video-Handbuch (0.9.89): ohne diese Abfrage öffnete Android den Abspieler im Browser statt im kleinen Fenster; nur die Videoseite, nur im Rahmen, nie das Hauptfenster
  const vr = liste.find(({ k, p }) => k === 'privat-brain-pro' && p.endsWith('privatebrain/pro/VideoRahmen.java')), vj = vr ? readFileSync(join(WURZEL, 'klone/privat-brain-pro', vr.p), 'utf8') : '', basis = /BASIS = 'https:\/\/([^/]+)(\/[^']+)'/.exec(lies('vendor/video/pro-video-handbuch.js'));
  soll('die geerbte MainActivity lässt die Videoseite im Rahmen zu, und nur dort', /VideoRahmen\.erlaubt\([^;]*isForMainFrame\(\)\)\) return/.test(pbMain) && /return !hauptseite && "https"\.equals/.test(vj) && !!basis && vj.includes(`WIRT = "${basis[1]}", PFAD = "${basis[2]}"`));
  // … und die Sperrliste von Private Brain (seine Hauptseite steht im Rahmen der Akte) muss die Videoseite nennen, sonst bleibt der Film leer, obwohl die Liste lädt
  soll('Private Brain darf die Videoseite als Rahmen laden', (() => { const pw = lies('klone/privat-brain-pro/tools/native/prepare-web.mjs'), buch = /const HANDBUCH = '([^']*)'/.exec(pw)?.[1].trim(); return !!basis && buch === `https://${basis[1]}${basis[2]}` && /const csp = "[^\n]*frame-src 'self'" \+ HANDBUCH \+ "/.test(pw); })()); }

console.log('Start aus dem Paket (Wurzel wie https://localhost/, Capacitor gestellt)');
{
  let chromium = null;
  try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch { console.log('  · übersprungen: Playwright fehlt'); }
  if (chromium) {
    const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };
    const srv = createServer((q, r) => {
      try { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; if (p.includes('..')) throw 0;
        const b = readFileSync(join(www, p)); r.writeHead(200, { 'content-type': TYP[extname(p)] || 'application/octet-stream' }); r.end(b); }
      catch { r.writeHead(404); r.end(); }
    });
    await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
    const browser = await chromium.launch();
    try {
      const ctx = await browser.newContext({ viewport: { width: 400, height: 800 } });
      await ctx.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {} }; });
      const page = await ctx.newPage(); const fehler = []; page.on('pageerror', (e) => fehler.push(String(e)));
      await page.goto(`http://127.0.0.1:${srv.address().port}/`);
      await page.waitForTimeout(2500);
      soll('Startseite steht, Pro-Zeichen im Kopf', await page.evaluate(() => !!document.querySelector('img.logo[src*="logo-pro-120"]')?.naturalWidth && document.body.innerText.length > 50));
      soll('keine Fehler in der Seite', fehler.length === 0, fehler.slice(0, 2).join(' | '));
      // Co-Pilot „Mit KI arbeiten“ (0.9.21): im Paket da; der Schlüssel bleibt nach einem Neustart (verschlüsselt, nie lesbar im
      // Speicher – Befund Gerätetest Familienakte 01.12.: nach dem Update war er weg); Fenster über dem Vollbild; der eigene
      // ✦-Knopf von Private Brain ist im Rahmen aus (ein Co-Pilot, nicht zwei).
      { const SK = `sk-ant-api03-${'Probe_'.repeat(14)}`; // erfunden, hat nur die Form
        const auf = async () => { await page.evaluate(() => window.PACopilot && window.PACopilot.auf()); try { await page.waitForFunction(() => !!window.PrivateAkteKI, null, { timeout: 15000 }); } catch { /* unten gemeldet */ } };
        await auf(); // der Kern (ki.js) wird erst beim Öffnen geladen
        const da = await page.evaluate(() => !!window.PrivateAkteKI && !!window.PACopilot && !!document.getElementById('cp-stern'));
        soll('Co-Pilot im Paket: Kern, Fenster und ✦-Knopf sind da', da);
        const gesp = da ? await page.evaluate(async (sk) => { const r = await window.PrivateAkteKI.schluessel.speichern(sk); const st = await window.PrivateAkteKI.schluessel.stand(); return { r, st }; }, SK) : null;
        await page.reload(); await page.waitForTimeout(2500); await auf();
        const nach = da ? await page.evaluate(async (sk) => { const st = await window.PrivateAkteKI.schluessel.stand();
          const z = (e) => Number(getComputedStyle(e).zIndex) || 0; const cp = document.getElementById('cp'), vb = document.getElementById('vollbild');
          return { da: st.da, dauerhaft: st.dauerhaft, lesbar: JSON.stringify({ ...localStorage }).includes(sk.slice(0, 24)), ablage: !!localStorage.getItem('pa_ki_schluessel_v1'),
            pbAus: localStorage.getItem('pb_claude_knopf_aus'), vorn: !!cp && z(cp) > (vb ? z(vb) : 9000) && cp.parentElement === document.body }; }, SK) : {};
        soll('Co-Pilot in der App: der Schlüssel bleibt nach dem Neustart', !!gesp && gesp.st.da && nach.da === true && nach.dauerhaft === true, JSON.stringify([gesp, nach]));
        soll('Co-Pilot in der App: der Schlüssel liegt verschlüsselt, nie lesbar im Speicher', nach.ablage === true && nach.lesbar === false);
        soll('Co-Pilot: Fenster hängt am Körper der Seite und liegt über dem Vollbild', nach.vorn === true);
        soll('Co-Pilot: eigener ✦-Knopf von Private Brain ist in der Akte aus', nach.pbAus === '1');
      }
      // Diktat (Fold 7, 24.11.): die WebView hat keine eigene Spracherkennung – in der App hört Androids Sprachfenster (ProSpeech) zu.
      { const sp = await ctx.newPage(); const spFehler = []; sp.on('pageerror', (e) => spFehler.push(String(e)));
        await sp.addInitScript(() => { window.__gehoert = []; delete window.webkitSpeechRecognition; delete window.SpeechRecognition;
          window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { ProSpeech: { listen: async (o) => { window.__gehoert.push(o.language); return { cancelled: false, text: 'Rechnung Zahnarzt' }; } } } }; });
        await sp.goto(`http://127.0.0.1:${srv.address().port}/`); await sp.waitForTimeout(2500);
        const knopf = await sp.$('[data-a=suche-mikro]');
        soll('Mikrofon am Suchfeld auch ohne Spracherkennung der WebView', !!knopf);
        if (knopf) { await knopf.click(); await sp.waitForTimeout(600); }
        const wert = await sp.evaluate(() => document.querySelector('form.suche input[name=q]')?.value || '');
        soll('Tipp aufs Mikrofon öffnet Androids Sprachfenster, das Gehörte steht im Suchfeld', wert.includes('Rechnung Zahnarzt') && (await sp.evaluate(() => window.__gehoert.join())) === 'de-DE', wert);
        soll('keine Fehler beim Diktat', spFehler.length === 0, spFehler.slice(0, 2).join(' | '));
        // Workflow PDF im Rahmen: sein Mikrofon (sprechen.js, byte-gleich) hört über das Sprachfenster der Akte.
        await sp.evaluate(() => { window.__gehoert.length = 0; const f = document.createElement('iframe'); f.id = 'probe-wfpdf'; f.src = './rahmen/workflow-pdf/index.html'; document.body.append(f); });
        const wf = await (await sp.waitForSelector('#probe-wfpdf')).contentFrame();
        let wfWert = '';
        try { await wf.waitForSelector('#bibMic', { timeout: 30000 }); await wf.click('#bibMic', { force: true });
          await wf.waitForFunction(() => document.getElementById('bibSuche')?.value, null, { timeout: 5000 }); wfWert = await wf.evaluate(() => document.getElementById('bibSuche').value); } catch { /* unten rot */ }
        soll('Workflow PDF im Rahmen: Mikrofon hört über Androids Sprachfenster', wfWert === 'Rechnung Zahnarzt' && (await sp.evaluate(() => window.__gehoert.length)) === 1, wfWert);
        // Datei-Organizer im Rahmen (Klaus 29.11.): das Mikrofon unter „Finden“ sucht oben die Marke FamilienakteDiktat und hört über dasselbe Sprachfenster.
        await sp.evaluate(() => { window.__gehoert.length = 0; const f = document.createElement('iframe'); f.id = 'probe-do'; f.src = './rahmen/datei-organizer/app/index.html'; document.body.append(f); });
        const dof = await (await sp.waitForSelector('#probe-do')).contentFrame();
        let doWert = '';
        try { await dof.waitForSelector('input[type=file][multiple]:not([webkitdirectory])', { state: 'attached', timeout: 30000 });
          await dof.setInputFiles('input[type=file][multiple]:not([webkitdirectory])', { name: 'Brief.txt', mimeType: 'text/plain', buffer: Buffer.from('Stadtwerke Beispielstadt GmbH\nRechnung Strom, bitte zahlen bis 15.01.2027.') });
          await dof.waitForTimeout(1500); await dof.evaluate(() => { location.hash = '#finden'; });
          await dof.waitForSelector('[data-diktat]', { timeout: 30000 }); await dof.click('[data-diktat]', { force: true });
          await dof.waitForFunction(() => document.querySelector('[data-suche]')?.value, null, { timeout: 5000 }); doWert = await dof.evaluate(() => document.querySelector('[data-suche]').value); } catch { /* unten rot */ }
        soll('Datei-Organizer im Rahmen: Mikrofon unter „Finden“ hört über Androids Sprachfenster', doWert === 'Rechnung Zahnarzt' && (await sp.evaluate(() => window.__gehoert.length)) === 1, doWert); }
      const pb = await ctx.newPage(); const pbFehler = []; pb.on('pageerror', (e) => pbFehler.push(String(e)));
      await pb.goto(`http://127.0.0.1:${srv.address().port}/klone/privat-brain-pro/index.html`); await pb.waitForTimeout(3000);
      soll('Private Brain Pro (Klon 1:1) startet aus dem Paket', (await pb.evaluate(() => document.body.innerText)).includes('Private Brain') && !pbFehler.length, pbFehler.slice(0, 2).join(' | '));
    } finally { await browser.close(); srv.close(); }
  }
}
rmSync(www, { recursive: true, force: true });

console.log('Android: Private Brain Pro als App-Seite (Mail nativ)');
{
  const pb = process.env.PA_BRAIN_WEB || join(WURZEL, '.cache/privat-brain-pro-www');
  if (!existsSync(join(pb, 'index.html'))) console.log('  · übersprungen: erst node tools/native/brain-web.mjs (lädt Texterkennung und Film)');
  else {
    const a = bauen(mkdtempSync(join(tmpdir(), 'pa-www-a-')), { android: true, brain: pb });
    const pi = readFileSync(join(a, 'klone/privat-brain-pro/index.html'), 'utf8');
    soll('App-Seite mit der nativen Mail (native-mail.js) statt der Web-Seite', pi.includes('<script src="native-mail.js"></script>') && existsSync(join(a, 'klone/privat-brain-pro/native-mail.js')) && !existsSync(join(a, 'klone/privat-brain-pro/sw.js')));
    soll('Kalender im Rahmen: Diktat über Androids Sprachfenster nach der Brücke', readFileSync(join(a, 'rahmen/kalender/index.html'), 'utf8').includes('<script src="/rahmen/capacitor-rahmen.js"></script>\n<script src="/klone/familienakte/public/native/familienakte-android.js"></script>') && existsSync(join(a, 'klone/familienakte/public/native/familienakte-android.js')));
    soll('jede Seite im Rahmen nimmt als erstes Skript die Brücke des Hauptfensters',RAHMEN_SEITEN.every((p) => /<head>\s*<script src="\/rahmen\/capacitor-rahmen\.js"><\/script>/.test(readFileSync(join(a, p), 'utf8'))) && existsSync(join(a, 'rahmen/capacitor-rahmen.js')));
    soll('„Weg ist weg“ (0.9.63): jede Seite im Rahmen mit eigenem pdf-lib lädt Baustein und Weiche davor, auch Private Brain', RAHMEN_SEITEN.filter((p) => !p.includes('kalender')).every((p) => { const h = readFileSync(join(a, p), 'utf8'), b = h.search(/<script src="[^"]*vendor\/dokument\/pro-pdf-rein\.js/), w = h.search(/<script src="[^"]*rahmen\/pdf-rein\.js/), l = h.search(/<script[^>]*src="[^"]*pdf-lib(\.min)?\.js/); return b > 0 && w > b && (l < 0 || l > w); }) && existsSync(join(a, 'vendor/dokument/pro-pdf-rein.js')) && existsSync(join(a, 'rahmen/pdf-rein.js')));
    soll('Handy-Ränder: keine Seite im Android-Paket verlangt viewport-fit=cover', !readdirSync(a, { recursive: true }).some((n) => String(n).endsWith('.html') && /<meta\b[^>]*viewport-fit\s*=\s*cover/i.test(readFileSync(join(a, String(n)), 'latin1'))));
    soll('an der Wurzel, was Java und Seite dort erwarten', BRAIN_WURZEL.every((t) => existsSync(join(a, t))), BRAIN_WURZEL.filter((t) => !existsSync(join(a, t))).join());
    soll('Hülle der Akte unverändert im Paket', ['app.js', 'tresor.js', 'rahmen/kalender/kalender.js'].every((p) => readFileSync(join(a, p)).equals(readFileSync(join(WURZEL, p)))));
    // Wie Capacitor 8 am Gerät: im Rahmen gibt es eine eigene Brücke, die nie antwortet; nur das Hauptfenster antwortet.
    let chromium = null; try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch { /* oben schon gemeldet */ }
    if (chromium) {
      const srv = createServer((q, r) => { try { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; if (p.includes('..')) throw 0;
        const b = readFileSync(join(a, p)); r.writeHead(200, { 'content-type': ({ '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm' })[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
      await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
      const browser = await chromium.launch();
      try {
        const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
        await ctx.addInitScript(() => {
          const oben = window === window.top, calls = oben ? (window.__aufrufe = []) : null;
          const plugin = (n) => new Proxy({}, { get: (_, m) => m === 'then' ? undefined : (m === 'addListener' ? async () => ({ remove() {} })
            : (...x) => oben ? (calls.push(n + '.' + String(m)), Promise.resolve({})) : new Promise(() => {})) });
          window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: () => true, Plugins: new Proxy({}, { get: (_, n) => plugin(String(n)) }), registerPlugin: (n) => plugin(n) };
        });
        const page = await ctx.newPage(); const port = srv.address().port;
        await page.goto(`http://127.0.0.1:${port}/rechtliches.html`);
        await page.evaluate(() => { const f = document.createElement('iframe'); f.src = '/klone/privat-brain-pro/index.html'; document.body.append(f); });
        await page.waitForTimeout(5000);
        const aufrufe = await page.evaluate(() => [...new Set(window.__aufrufe)]);
        soll('Private Brain im Rahmen ruft die Plugins über das Hauptfenster (ProVault, ProMail …)', aufrufe.some((x) => x.startsWith('ProVault.')) && aufrufe.some((x) => x.startsWith('ProMail') || x.startsWith('ProFiles.')), aufrufe.slice(0, 8).join(' '));
      } finally { await browser.close(); srv.close(); }
    }
    rmSync(a, { recursive: true, force: true });
  }
}
console.log(`Native: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
