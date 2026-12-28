// Probe der Android-Hülle ohne Android (Datei-Organizer Pro): Web-Paket, Kennungen, Fassungen, Rechte, Update-Feed.
//   npm run build && node tools/native/test-native.mjs
import { readFile, readdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { prepareWeb, ohneCover, absolutePfade, istLaufzeit, root } from './prepare-web.mjs';
import { createHash } from 'node:crypto';

let gruen = 0, rot = 0;
const soll = (name, bed, mehr = '') => { if (bed) { gruen++; console.log('  ✓ ' + name); } else { rot++; console.log('  ✗ ROT: ' + name + (mehr ? ' – ' + mehr : '')); } };
const lies = (p) => readFile(join(root, p), 'utf8');
const JAVA = 'android/app/src/main/java/de/familyprojekt/dateiorganizer/';

console.log('Web-Paket');
const beleg = await prepareWeb();
const www = join(root, 'www');
soll('index.html im Paket', existsSync(join(www, 'index.html')));
soll('Service Worker nicht im Paket', !existsSync(join(www, 'sw.js')));
soll('Texterkennung und Prüfkern im Paket', existsSync(join(www, 'vendor/tesseract/tesseract.min.js')) && existsSync(join(www, 'vendor/pruefkern/pruefer-mail.js')));
{ // Lesekern (0.4.39): der ganze Ordner byte-gleich im Paket (PaddleOCR offline: Modelle und ONNX Runtime), dazu das Trennblatt und pdf-lib
  const pin = JSON.parse(await readFile(join(root, 'src/public/vendor/lesekern-herkunft.json'), 'utf8')); let alle = true;
  for (const [r, d] of Object.entries(pin.dateien)) { const p = join(www, 'vendor/lesekern', r); if (!existsSync(p) || createHash('sha256').update(await readFile(p)).digest('hex') !== d.sha256) alle = false; }
  soll('Lesekern (Seiten putzen, PaddleOCR, Modelle, ONNX Runtime) byte-gleich im Paket, Trennblatt und pdf-lib dabei', alle && existsSync(join(www, 'trennblatt-datei-organizer.pdf')) && existsSync(join(www, 'vendor/pdf-lib/pdf-lib.min.js')));
}
soll('Beleg nennt jede Datei mit Prüfsumme', beleg.dateien.length > 5 && beleg.dateien.every((d) => /^[a-f0-9]{64}$/.test(d.sha256)));
{
  const app = (await readdir(join(root, 'app'), { recursive: true, withFileTypes: true })).filter((e) => e.isFile()).length;
  let gleich = true;
  const web = beleg.dateien.filter((d) => !d.pfad.startsWith('testdaten/'));
  for (const d of web) { const q = await readFile(join(root, 'app', d.pfad)); if (!(d.pfad.endsWith('.html') ? Buffer.from(ohneCover(q.toString('utf8'))) : q).equals(await readFile(join(www, d.pfad)))) gleich = false; }
  soll('Paket = app/ ohne sw.js, byte-gleich (HTML nur ohne viewport-fit=cover)', gleich && web.length === app - 1, web.length + ' / ' + app);
  const liste = JSON.parse(await readFile(join(root, 'testdaten/dateien.json'), 'utf8'));
  soll('Testordner im Paket (dateien.json und alle genannten Dateien)', liste.every((p) => existsSync(join(www, 'testdaten', p))) && existsSync(join(www, 'testdaten/dateien.json')), liste.length + ' Dateien');
}
soll('absolute Pfade werden erkannt', absolutePfade('<script src="/assets/x.js"></script><link href="./a.css">').join() === '/assets/x.js');
soll('index.html im Paket nutzt nur relative Pfade', absolutePfade(await readFile(join(www, 'index.html'), 'utf8')).length === 0);
soll('Punktdateien und Quellkarten nie im Paket', !istLaufzeit('.env') && !istLaufzeit('assets/a.js.map') && !istLaufzeit('sw.js') && istLaufzeit('assets/a.js'));

console.log('Kennungen und Namen');
const cap = JSON.parse(await lies('capacitor.config.json'));
const gradle = await lies('android/app/build.gradle'), strings = await lies('android/app/src/main/res/values/strings.xml');
soll('Paket de.familyprojekt.dateiorganizer überall', cap.appId === 'de.familyprojekt.dateiorganizer' && gradle.includes('applicationId "de.familyprojekt.dateiorganizer"') && gradle.includes('namespace = "de.familyprojekt.dateiorganizer"'));
soll('App heißt „Datei-Organizer Pro“', cap.appName === 'Datei-Organizer Pro' && strings.includes('<string name="app_name">Datei-Organizer Pro</string>'));
soll('Web-App heißt „Datei-Organizer Basic“', JSON.parse(await lies('src/public/manifest.webmanifest')).name === 'Datei-Organizer Basic');
soll('webDir www, keine Fehlersuche in der WebView', cap.webDir === 'www' && cap.android?.webContentsDebuggingEnabled === false && cap.android?.allowMixedContent === false);

console.log('Fassung');
const pkg = JSON.parse(await lies('package.json')), ver = JSON.parse(await lies('src/public/version.json'));
const fassung = (/export const FASSUNG = "([^"]+)"/.exec(await lies('src/app.tsx')) || [])[1];
const vName = (/versionName "([^"]+)"/.exec(gradle) || [])[1], vCode = Number((/versionCode (\d+)/.exec(gradle) || [])[1]);
soll('package.json = version.json = FASSUNG = versionName', pkg.version === ver.fassung && ver.fassung === fassung && fassung === vName, [pkg.version, ver.fassung, fassung, vName].join(' / '));
{ const [a, b, c] = vName.split('.').map(Number); soll('versionCode passt zur Fassung (Haupt×1000 + Neben×10 + Flick)', vCode === a * 1000 + b * 10 + c, String(vCode)); }

console.log('Rechte und Freigaben');
const manifest = await lies('android/app/src/main/AndroidManifest.xml');
const rechte = [...manifest.matchAll(/uses-permission android:name="([^"]+)"/g)].map((m) => m[1]).sort();
// Seit 0.4.32 (Nachtsitzung 01.12.2026) dazu RECORD_AUDIO und MODIFY_AUDIO_SETTINGS: Whisper auf dem Gerät nimmt über die WebView auf.
// Tafel-Evolution, benannt (09.12.2026, 0.4.39): dazu POST_NOTIFICATIONS, FOREGROUND_SERVICE, FOREGROUND_SERVICE_DATA_SYNC – „Stapel prüfen“
// läuft mit dem gemeinsamen Hintergrund-Dienst der Pro-Apps weiter, wenn der Bildschirm ausgeht (Mitteilung mit Stand und „Abbrechen“).
soll('nur INTERNET, REQUEST_INSTALL_PACKAGES, das Mikrofon für Whisper und der Hintergrund-Dienst (Stapel prüfen)', JSON.stringify(rechte) === JSON.stringify(['android.permission.FOREGROUND_SERVICE', 'android.permission.FOREGROUND_SERVICE_DATA_SYNC', 'android.permission.INTERNET', 'android.permission.MODIFY_AUDIO_SETTINGS', 'android.permission.POST_NOTIFICATIONS', 'android.permission.RECORD_AUDIO', 'android.permission.REQUEST_INSTALL_PACKAGES']), rechte.join());
soll('Hintergrund-Dienst: eigener Dienst (nicht exportiert, dataSync), Plugin ProHintergrund angemeldet, byte-gleich aus Workflow PDF Pro',
  /<service android:name="de\.familyprojekt\.hintergrund\.ProHintergrundDienst" android:exported="false" android:foregroundServiceType="dataSync"/.test(manifest)
  && (await lies('android/app/src/main/java/de/familyprojekt/dateiorganizer/MainActivity.java')).includes('registerPlugin(de.familyprojekt.hintergrund.ProHintergrundPlugin.class)')
  && (await lies('android/app/src/main/java/de/familyprojekt/hintergrund/ProHintergrundPlugin.java')).includes('@CapacitorPlugin(name = "ProHintergrund"'));
soll('keine Android-Sicherung des App-Speichers, kein Klartext-Netz', manifest.includes('android:allowBackup="false"') && manifest.includes('android:usesCleartextTraffic="false"'));
const pfade = await lies('android/app/src/main/res/xml/file_paths.xml');
soll('FileProvider gibt nur update/ frei', [...pfade.matchAll(/<(\w+-path)/g)].length === 1 && pfade.includes('<cache-path name="update" path="update/" />'));

console.log('Plugins');
const main = await lies(JAVA + 'MainActivity.java'), ordner = await lies(JAVA + 'DoOrdnerPlugin.java'), upd = await lies(JAVA + 'DoUpdatesPlugin.java'), feed = await lies(JAVA + 'UpdateFeed.java');
soll('MainActivity meldet Ordner- und Update-Plugin an', main.includes('registerPlugin(DoOrdnerPlugin.class)') && main.includes('registerPlugin(DoUpdatesPlugin.class)'));
soll('Merkliste gibt die Freigabe des Arbeitsordners und des Tresor-Orts nie zurück (Klaus 03.12.2026: „Arbeitsordner nicht erreichbar“)', /freigeben\(String uri\) \{\s*if \(uri == null \|\| geschuetzt\(uri\)\) return;/.test(ordner) && ordner.includes('"fest_uri"') && ordner.includes('"datei-organizer-pro-tresor"') && /geschuetzt\(u\)\) continue;/.test(ordner) && (await lies('src/arbeit.ts')).includes('fest: true'));
soll('Ordner-Plugin heißt „FamilyFolders“ wie in src/quellen.ts', ordner.includes('@CapacitorPlugin(name = "FamilyFolders")') && (await lies('src/quellen.ts')).includes('?.FamilyFolders'));
for (const m of ['ordnerWaehlen', 'ordnerListe', 'dateiLesen', 'dateiBeginn', 'dateiAnhaengen', 'dateiFertig'])
  soll('Ordner-Plugin kann ' + m + ' (Aufruf in src/quellen.ts)', ordner.includes('public void ' + m + '(PluginCall call)'));
for (const m of ['gemerkt', 'wiederOeffnen', 'vergessen'])
  soll('Ordner-Plugin merkt dauerhaft: ' + m + ' (Aufruf in src/quellen.ts)', ordner.includes('public void ' + m + '(PluginCall call)') && new RegExp('\\.' + m + '\\??\\.?\\(').test(await lies('src/quellen.ts')));
soll('dauerhafte Ordnerfreigabe (takePersistableUriPermission, höchstens 5)', ordner.includes('takePersistableUriPermission') && ordner.includes('FLAG_GRANT_PERSISTABLE_URI_PERMISSION') && ordner.includes('releasePersistableUriPermission'));
const eing = await lies(JAVA + 'DoEingangPlugin.java'), dat = await lies(JAVA + 'DoDateienPlugin.java');
// 0.4.54 Maven-Spiegel: :capacitor-android hat ein eigenes buildscript mit mavenCentral() – der Spiegel muss vor jedem Projekt an erster Stelle stehen (HTTP 429 in der CI)
{
  const settings = await lies('android/settings.gradle'), eigen = await lies('node_modules/@capacitor/android/capacitor/build.gradle');
  const vorn = (q) => /gradle\.beforeProject \{ projekt ->[\s\S]*projekt\.buildscript\.repositories, projekt\.repositories[\s\S]*quellen\.addFirst\(spiegel\)/.test(q) && q.includes('https://maven-central.storage-download.googleapis.com/maven2/');
  soll('Maven: Googles Spiegel steht in jedem Projekt vorn, auch im eigenen buildscript von :capacitor-android (mit Gegenprobe)', /buildscript\s*\{[\s\S]*?mavenCentral\(\)/.test(eigen) && vorn(settings) && !vorn(settings.replace('projekt.buildscript.repositories, ', '')));
}
// 0.4.54 Handy-Ränder (HS5 22.12.2026, von Workflow PDF Pro gemessen): EIN Weg hält die Ränder – FensterRaender am Inhalt (byte-gleich gepinnt). Capacitors eigener
// Abstand ist aus, im Paket verlangt keine Seite cover, der eigene ältere Weg (--unten-frei aus der Hülle) ist weg. Die Lage selbst prüft nur ein Gerät oder Emulator.
{
  const raender = await lies('android/app/src/main/java/de/familyprojekt/fenster/FensterRaender.java');
  const system = await lies('node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/plugin/SystemBars.java');
  const seiten = []; for (const d of beleg.dateien) if (d.pfad.endsWith('.html') && !d.pfad.startsWith('testdaten/')) seiten.push([d.pfad, await readFile(join(www, d.pfad), 'utf8')]);
  const einWeg = ({ java = main, konfig = cap, html = seiten } = {}) => /super\.onCreate\(state\);\s*de\.familyprojekt\.fenster\.FensterRaender\.anInhalt\(this\);/.test(java) && !/unten-frei|setOnApplyWindowInsetsListener/.test(java)
    && konfig.plugins?.SystemBars?.insetsHandling === 'disable' && html.every(([, t]) => !/<meta[^>]+name="viewport"[^>]+viewport-fit=cover/.test(t));
  soll('Handy-Ränder: FensterRaender gleich nach super.onCreate, Capacitors Abstand aus, kein cover im Paket, kein zweiter Weg', einWeg() && seiten.length > 3);
  soll('Handy-Ränder: „disable“ schaltet Capacitors Abstand wirklich ab (Quelle im installierten Paket)', /initWindowInsetsListener\(\)\s*\{\s*if \(INSETS_HANDLING_DISABLE\.equals\(insetsHandling\)\)\s*\{\s*return;/.test(system));
  soll('Handy-Ränder: Abstand am Inhalt, nie am ganzen Fenster', raender.includes('inhalt.setPadding(a.left, a.top, a.right, a.bottom)') && !/fenster\.setPadding/.test(raender));
  const quelle = await lies('app/index.html');
  soll('Handy-Ränder: Gegenproben – fehlende Zeile, Capacitors Abstand an, cover im Paket und der alte Weg werden erkannt', !einWeg({ java: main.replace(/^.*FensterRaender\.anInhalt.*$/m, '') }) && !einWeg({ konfig: { plugins: {} } })
    && /viewport-fit=cover/.test(quelle) && !einWeg({ html: [['index.html', quelle]] }) && !einWeg({ java: main + "'--unten-frei'" }));
}
// 0.4.56 Tastatur (HS5 23.12.2026, von Workflow PDF Pro im Emulator gemessen): TastaturHilfe (byte-gleich gepinnt) sieht jede Berührung und hängt an der WebView
{
  const beide = (j) => /boolean dispatchTouchEvent\([\w.]*MotionEvent e\) \{ if \(tastaturHilfe != null\) tastaturHilfe\.beruehrt\(e\); return super\.dispatchTouchEvent\(e\); \}/.test(j)
    && /super\.onCreate\(state\);[\s\S]*if \(bridge == null\) return;[\s\S]*tastaturHilfe = new de\.familyprojekt\.fenster\.TastaturHilfe\(this, bridge\.getWebView\(\)\);/.test(j);
  soll('Tastatur: TastaturHilfe an beiden Stellen angeschlossen (mit Gegenproben)', beide(main) && !beide(main.replace(/^.*tastaturHilfe = new.*$/m, '')) && !beide(main.replace('tastaturHilfe.beruehrt(e);', '')));
}
{
  const streifen = (j) => /FensterRaender\.anInhalt\(this\);[^\n]*\n\s*de\.familyprojekt\.fenster\.TastenStreifen\.anwenden\(this\);/.test(j) && /super\.onConfigurationChanged\(neu\);[^\n]*\n\s*de\.familyprojekt\.fenster\.TastenStreifen\.anwenden\(this\);\s*\}/.test(j);
  soll('Tastenleiste: TastenStreifen nach FensterRaender und am Ende von onConfigurationChanged (mit Gegenproben)', streifen(main) && !streifen(main.replace(/^.*TastenStreifen\.anwenden\(this\); \/\/.*$/m, '')) && !streifen(main.replace(/(super\.onConfigurationChanged\(neu\);[^\n]*\n)[^\n]*\n/, '$1')));
  const passt = (x) => /<activity[^>]*android:windowSoftInputMode="adjustResize"[^>]*android:name="\.MainActivity"|<activity[^>]*android:name="\.MainActivity"[^>]*android:windowSoftInputMode="adjustResize"/.test(x);
  soll('Manifest: das Fenster wird mit der Tastatur kleiner (adjustResize, mit Gegenprobe)', passt(manifest) && !passt(manifest.replace('adjustResize', 'adjustPan')));
}
soll('MainActivity meldet Eingang (Teilen/Öffnen mit) und Speichern unter an', main.includes('registerPlugin(DoEingangPlugin.class)') && main.includes('registerPlugin(DoDateienPlugin.class)'));
soll('Eingang-Plugin „DoEingang“ mit abholen/lesen wie src/quellen.ts', eing.includes('@CapacitorPlugin(name = "DoEingang")') && ['abholen', 'lesen'].every((m) => eing.includes('public void ' + m + '(PluginCall call)')) && (await lies('src/quellen.ts')).includes('DoEingang'));
soll('Speichern-Plugin „DoDateien“ mit speichern (Zwischenspeicher vor dem Dialog)', dat.includes('@CapacitorPlugin(name = "DoDateien")') && dat.includes('public void speichern(PluginCall call)') && dat.includes('ACTION_CREATE_DOCUMENT') && dat.includes('getCacheDir()'));
soll('Manifest: Teilen (SEND/SEND_MULTIPLE) und „Öffnen mit“ (VIEW, nur content:)', manifest.includes('android.intent.action.SEND_MULTIPLE') && /action\.VIEW[\s\S]*?android:scheme="content"/.test(manifest));
soll('nie call.getLong (kleine Zahlen kommen als Integer)', ![ordner, upd, eing, dat].some((t) => /call\.getLong\(/.test(t)));
{
  // Spracheingabe (Klaus 29.11.2026): Androids Sprachfenster, Plugin „ProSpeech“ wie Familienakte/Private Brain Pro, ohne Mikrofon-Recht.
  const sp = await lies(JAVA + 'DoSpeechPlugin.java'), di = await lies('src/diktat.ts');
  soll('MainActivity meldet Sprachfenster an (DoSpeechPlugin)', main.includes('registerPlugin(DoSpeechPlugin.class)'));
  soll('Sprach-Plugin heißt „ProSpeech“ wie in src/diktat.ts, nur RecognizerIntent', sp.includes('@CapacitorPlugin(name = "ProSpeech")') && sp.includes('RecognizerIntent.ACTION_RECOGNIZE_SPEECH') && sp.includes('public void listen(PluginCall call)') && di.includes('ProSpeech'));
  // Tafel-Evolution, benannt (01.12.2026): bis 0.4.31 hieß es „kein RECORD_AUDIO im Manifest“. Seit Whisper auf dem Gerät nimmt die
  // WebView auf (RECORD_AUDIO im Manifest, Erlaubnis über ModellAblage); das Sprachfenster-Plugin selbst nimmt weiter nichts auf.
  soll('Sprach-Plugin nimmt nichts auf (kein AudioRecord, kein RECORD_AUDIO im Plugin)', !/AudioRecord|MediaRecorder|RECORD_AUDIO/.test(sp));
  soll('Spracheingabe „Android“: Plugin AndroidDiktat angemeldet, ohne Fenster, Manifest fragt nach RecognitionService (Klaus 03.12.2026)', (await lies(JAVA + 'MainActivity.java')).includes('registerPlugin(AndroidDiktatPlugin.class)') && (await lies(JAVA + 'AndroidDiktatPlugin.java')).includes('@CapacitorPlugin(name = "AndroidDiktat"') && !(await lies(JAVA + 'AndroidDiktatPlugin.java')).includes('startActivityForResult') && /<queries>[\s\S]*android\.speech\.RecognitionService[\s\S]*<\/queries>/.test(manifest));
  { // 0.4.52 (HS5 22.12.2026, Messung in Workflow PDF Pro auf API 36): fehlt eine Umstellung, startet Android die App neu und Getipptes ist weg
    const NOETIG = ['orientation', 'screenSize', 'smallestScreenSize', 'screenLayout', 'density', 'keyboard', 'keyboardHidden', 'navigation', 'touchscreen', 'uiMode', 'colorMode', 'locale', 'layoutDirection', 'grammaticalGender', 'fontScale', 'fontWeightAdjustment', 'mcc', 'mnc'];
    const fehlt = (m) => { const da = (m.match(/<activity\b[^>]*?android:configChanges="([^"]*)"[^>]*?android:name="\.MainActivity"/)?.[1] || '').split('|'); return NOETIG.filter((x) => !da.includes(x)); };
    const alt = manifest.replace(/android:configChanges="[^"]*"/, 'android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation|density"');
    soll('Manifest: kein Neustart bei Schriftgröße, fetter Schrift, Sprache, Klappen, Farbmodus, Tastatur, SIM (configChanges vollständig)', fehlt(manifest).length === 0, fehlt(manifest).join(', '));
    soll('Gegenprobe: mit der Zeile bis 0.4.51 fehlen Einträge', fehlt(alt).includes('fontScale') && fehlt(alt).includes('fontWeightAdjustment') && fehlt(alt).length === 8, fehlt(alt).join(', '));
  }
  soll('Manifest fragt nach dem Sprachfenster (queries RECOGNIZE_SPEECH)', /<queries>[\s\S]*android\.speech\.action\.RECOGNIZE_SPEECH[\s\S]*<\/queries>/.test(manifest));
}
{
  // Gemeinsame Ablage der Sprachmodelle (Nachtsitzung 01.12.2026): Plugin aus der Vorlage Mein-Mixarium @ 76326c5.
  const ma = await lies(JAVA + 'ModellAblagePlugin.java'), sk = await lies('lib/sprachkern/modellablage.mjs');
  soll('MainActivity meldet ModellAblage an', main.includes('registerPlugin(ModellAblagePlugin.class)'));
  soll('ModellAblage-Plugin heißt wie im Sprachkern, mit Erlaubnis „mikrofon“ (RECORD_AUDIO)', ma.includes('@CapacitorPlugin(name = "ModellAblage"') && sk.includes('Plugins.ModellAblage') && ma.includes('alias = "mikrofon"') && ma.includes('Manifest.permission.RECORD_AUDIO'));
  for (const m of ['stand', 'wahl', 'info', 'pruefsumme', 'schreibeText', 'loeschen', 'umbenennen']) soll('ModellAblage kann ' + m, ma.includes('public void ' + m + '(PluginCall call)'));
  soll('Schreibkanal MxAblageSchreiben (WebMessageListener) wie im Sprachkern', ma.includes('"MxAblageSchreiben"') && sk.includes('MxAblageSchreiben'));
  soll('Lese-Weg /_modellablage/ hängt im WebViewClient der MainActivity (der ersetzt den des Plugins)', ma.includes('"/_modellablage/"') && main.includes('m.liefereFuer(request)') && main.includes('ModellAblagePlugin.isoliert(request, super.shouldInterceptRequest(view, request))') && !ma.includes('setWebViewClient'));
  soll('COOP/COEP credentialless nur auf der Hauptseite', ma.includes('"Cross-Origin-Embedder-Policy", "credentialless"') && ma.includes('r.isForMainFrame()'));
  soll('androidx.webkit in der App (für den Schreibkanal)', gradle.includes('implementation "androidx.webkit:webkit:$androidxWebkitVersion"'));
  soll('ModellAblage: nie call.getLong', !/call\.getLong\(/.test(ma));
}
soll('Update-Plugin heißt „DoUpdates“ wie in src/nativ.ts', upd.includes('@CapacitorPlugin(name = "DoUpdates")') && (await lies('src/nativ.ts')).includes('DoUpdates'));
soll('Feed-Adresse family-projekt.de/updates/datei-organizer/', feed.includes('"https://family-projekt.de/updates/datei-organizer/"'));
const schluessel = (/static final String SCHLUESSEL = "([^"]*)"/.exec(feed) || [])[1];
soll('Update-Schlüssel: Platzhalter leer oder gültiger Ed25519-Schlüssel', schluessel === '' || /^MCowBQYDK2VwAyEA[A-Za-z0-9+/]{43}=$/.test(schluessel));
if (schluessel === '') console.log('  · Hinweis: öffentlicher Update-Schlüssel fehlt noch (Klaus, docs/ANDROID.md Schritt b) – Updates melden „nicht eingerichtet“.');

console.log('Backup (0.4.36)');
{
  const nu = await lies(JAVA + 'NativeUtil.java'), win = await lies('windows/engine/src/DesktopOrdner.java');
  const muster = 'Datei-Organizer_Sicherung_[0-9TZ_-]{10,40}(_[0-9]{1,3})?\\\\.json';
  soll('Löschen nur für eigene Backup-Namen, gleiches Muster Android/Windows/Seite', nu.includes(muster) && win.includes(muster) && (await lies('lib/organizer-sicherung.ts')).includes('[0-9TZ_-]{10,40}(_[0-9]{1,3})?\\.json'));
  const loe = ordner.slice(ordner.indexOf('public void sicherungLoeschen'), ordner.indexOf('// ---------- Große Ordner'));
  soll('sicherungLoeschen prüft den Namen vor allem anderen und nur direkt im Ordner', loe.indexOf('NativeUtil.sicherungsName(name)') > 0 && loe.indexOf('NativeUtil.sicherungsName(name)') < loe.indexOf('deleteDocument') && loe.includes('liste(b, "")') && loe.includes('istOrdner'));
  soll('sonst löscht das Ordner-Plugin nichts', (ordner.match(/deleteDocument/g) || []).length === 1);
  soll('Ort des Auto-Backups ist vor der Merkliste geschützt', ordner.includes('putString("sicherung_uri"') && /geschuetzt\(String uri\)[\s\S]{0,200}sicherung_uri/.test(ordner));
  soll('Zurück am Anfang fragt die Seite (Backup), sonst Hintergrund wie bisher', main.includes('window.__doAmAnfang') && main.includes('moveTaskToBack(true)'));
  const wl = win.slice(win.indexOf('private JSONObject sicherungLoeschen'));
  soll('Windows: nur Name nach Muster, nur direkt im Ordner, keine Verweise', wl.indexOf('sicherungsName(name)') < wl.indexOf('deleteIfExists') && wl.includes('w.equals(f.getParent())') && wl.includes('isSymbolicLink'));
}

console.log('Ein Arbeitsplatz (Klaus 03.12.2026): Freigaben, Arbeitsordner im Tresor, fester Backup-Ordner');
{
  const fg = await lies(JAVA + 'Freigaben.java'), ord = await lies(JAVA + 'DoOrdnerPlugin.java'), ma = await lies(JAVA + 'ModellAblagePlugin.java');
  const nu = await lies(JAVA + 'NativeUtil.java'), win = await lies('windows/engine/src/DesktopOrdner.java'), vertr = JSON.parse(await lies('windows/bridge/contracts.json'));
  // Fehler aus Private Brain Pro 1.0.67: jede Stelle, die eine Freigabe zurückgibt, fragt vorher, ob ein anderer Teil sie noch braucht.
  const rueckgaben = [];
  for (const f of (await readdir(join(root, JAVA))).filter((n) => n.endsWith('.java') && n !== 'Freigaben.java')) {
    const t = await lies(JAVA + f); let i = -1;
    while ((i = t.indexOf('releasePersistableUriPermission', i + 1)) >= 0) rueckgaben.push({ f, vor: t.slice(Math.max(0, i - 600), i) });
  }
  soll('jede Rückgabe einer Android-Freigabe prüft vorher Freigaben.inGebrauch', rueckgaben.length >= 2 && rueckgaben.every((r) => r.vor.includes('Freigaben.inGebrauch(')), rueckgaben.map((r) => r.f).join(', '));
  soll('inGebrauch kennt Arbeitsordner, Auto-Backup, Pro-Tresor, Modellablage und die Merkliste', ['"fest_uri"', '"sicherung_uri"', '"datei-organizer-pro-tresor"', '"modellablage"', '"baum"', '"uri_"'].every((k) => fg.includes(k)));
  soll('Modellablage gibt die alte Freigabe nur zurück, wenn sonst niemand sie braucht', ma.includes('Freigaben.inGebrauch(getContext(), alt, Freigaben.MODELLABLAGE)'));
  soll('Merkliste gibt nichts zurück, was die Modellablage nutzt', ord.includes('Freigaben.inGebrauch(getContext(), uri, Freigaben.MERKLISTE)'));
  const ao = ord.slice(ord.indexOf('public void arbeitsordner'), ord.indexOf('public void backupordner'));
  soll('Arbeitsordner: Speicher wählen, Tresor am Inhalt finden (Regel des Tresor-Pakets), sonst Family_Projekt_de', ao.includes('Hauptordner.suchen(new SafAblage(cr(), b.baum), name)') && ao.includes('NativeUtil.FAMILY') && ao.includes('"DO_TRESOR_UNTERORDNER"') && ao.includes('"DO_TRESOR_MEHRERE"') && nu.includes('FAMILY = "Family_Projekt_de"') && win.includes('FAMILY="Family_Projekt_de"'));
  soll('Backup: fester Ordner „Datei-Organizer-Backup“ gleich in Android, Windows und Seite', nu.includes('BACKUP = "Datei-Organizer-Backup"') && win.includes('BACKUP="Datei-Organizer-Backup"') && (await lies('lib/organizer-sicherung.ts')).includes('BACKUP_ORDNER = "Datei-Organizer-Backup"'));
  soll('Schreiben im Backup-Ordner nur für eigene Backup-Namen', /BACKUP\.equals\(t\[0\]\)\) return sicherungsName\(t\[1\]\)/.test(nu) && /BACKUP\.equals\(t\[0\]\)\)return sicherungsName\(t\[1\]\)/.test(win));
  soll('Vertrag: backupordner in Android und Windows', ord.includes('public void backupordner(PluginCall call)') && vertr.FamilyFolders.includes('backupordner'));
  soll('Datenträger-Kennung ohne Pfad (Android und Windows)', ord.includes('put("datentraeger", Freigaben.datentraeger(uri))') && win.includes('put("datentraeger",datentraeger(w))'));
}
console.log('Windows (gleiche Verträge wie Android)');
{
  const vertr = JSON.parse(await lies('windows/bridge/contracts.json'));
  const tauri = JSON.parse(await lies('windows/src-tauri/tauri.conf.json')), cargo = await lies('windows/src-tauri/Cargo.toml'), wpkg = JSON.parse(await lies('windows/package.json'));
  soll('Windows-Fassung = Fassung (tauri.conf, Cargo.toml, windows/package.json)', tauri.version === fassung && cargo.includes(`version = "${fassung}"`) && wpkg.version === fassung, [tauri.version, wpkg.version].join(' / '));
  soll('Windows heißt „Datei-Organizer Pro“, Kennung wie Android', tauri.productName === 'Datei-Organizer Pro' && tauri.identifier === 'de.familyprojekt.dateiorganizer');
  // Lesekern (0.4.39): PaddleOCR rechnet nur mit mehreren Fäden schnell genug – dafür muss die Hülle die Seite isolieren (wie Workflow PDF Pro).
  soll('Windows isoliert die Seite (COOP same-origin, COEP credentialless) für mehrere Rechenfäden der Texterkennung', tauri.app?.security?.headers?.['Cross-Origin-Opener-Policy'] === 'same-origin' && tauri.app?.security?.headers?.['Cross-Origin-Embedder-Policy'] === 'credentialless');
  const java = { FamilyFolders: ordner, DoUpdates: upd, DoEingang: eing, DoDateien: dat };
  for (const [plugin, methoden] of Object.entries(vertr)) for (const m of methoden)
    soll(`Windows-Vertrag ${plugin}.${m} gibt es auch unter Android`, (java[plugin] || '').includes('public void ' + m + '(PluginCall call)'));
  const wSchl = (/static final String SCHLUESSEL = "([^"]*)"/.exec(await lies('windows/engine/src/DesktopUpdates.java')) || [])[1];
  soll('Update-Schlüssel unter Windows = Android (ein Schlüssel für beide)', wSchl === schluessel);
  soll('Windows-Updates aus dem eigenen Ordner', (await lies('windows/engine/src/DesktopUpdates.java')).includes('"https://family-projekt.de/updates/datei-organizer/"'));
}

console.log('Update-Feed');
{
  const t = await mkdtemp(join(tmpdir(), 'do-feed-'));
  try {
    const apk = join(t, `Datei-Organizer-Pro-${vName}.apk`); await writeFile(apk, Buffer.from('probe'));
    execFileSync(process.execPath, [join(root, 'tools/native/update-feed-android.mjs'), apk, join(t, 'aktuell-android.json')], { stdio: 'pipe' });
    const f = JSON.parse(await readFile(join(t, 'aktuell-android.json'), 'utf8'));
    soll('Feed: app, Version, Dateiname, versionCode, Prüfsumme', f.format === 1 && f.app === 'datei-organizer' && f.version === vName && f.android.datei === `Datei-Organizer-Pro-${vName}.apk` && f.android.versionCode === vCode && f.android.groesse === 5 && /^[a-f0-9]{64}$/.test(f.android.sha256));
    const falsch = join(t, 'BookLedgerPro-' + vName + '.apk'); await writeFile(falsch, 'x');
    let ab = false; try { execFileSync(process.execPath, [join(root, 'tools/native/update-feed-android.mjs'), falsch, join(t, 'x.json')], { stdio: 'pipe' }); } catch { ab = true; }
    soll('Feed: fremder Dateiname wird abgewiesen', ab);
  } finally { await rm(t, { recursive: true, force: true }); }
}
console.log('App-Paket im Browser (Wurzel wie https://localhost/, Capacitor gestellt)');
{
  let chromium = null;
  try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch { console.log('  · übersprungen: Playwright fehlt'); }
  if (chromium) {
    const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm' };
    const srv = createServer(async (q, r) => {
      try { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; if (p.includes('..')) throw 0;
        const b = await readFile(join(www, p)); r.writeHead(200, { 'content-type': TYP[extname(p)] || 'application/octet-stream' }); r.end(b); }
      catch { r.writeHead(404); r.end(); }
    });
    await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
    const browser = await chromium.launch();
    try {
      const ctx = await browser.newContext({ viewport: { width: 400, height: 800 } });
      await ctx.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, Plugins: {} }; });
      const page = await ctx.newPage(); const fehler = []; page.on('pageerror', (e) => fehler.push(String(e)));
      await page.goto(`http://127.0.0.1:${srv.address().port}/`);
      await page.waitForSelector('[data-app-name]', { timeout: 15000 }).catch(() => {});
      soll('App startet aus dem Paket an der Wurzel und heißt „Datei-Organizer Pro“', (await page.locator('[data-app-name]').innerText().catch(() => '')).replace(/\s+/g, ' ') === 'Datei-Organizer Pro');
      await page.locator('[data-testordner]').click();
      await page.waitForFunction(() => /· \d+/.test(document.querySelector('[data-ordner-pill]')?.textContent || ''), null, { timeout: 60000 }).catch(() => {});
      const pill = await page.locator('[data-ordner-pill]').innerText().catch(() => '');
      soll('Knopf „Testordner“ liest den Testordner aus dem Paket', /Testordner.*· (\d+)/.test(pill) && Number(pill.match(/· (\d+)/)[1]) >= 101, pill);
      soll('keine Fehler in der Seite', fehler.length === 0, fehler.slice(0, 2).join(' | '));
    } finally { await browser.close(); srv.close(); }
  }
}
console.log('Fingerabdruck-Liste der Familienakte (Plan Private Akte 03.12.2026, S2)');
{
  const t = await lies(JAVA + 'DoTresorPlugin.java');
  const m = t.slice(t.indexOf('public void fingerabdruecke'), t.indexOf('@PluginMethod public void sperren'));
  { const v = t.slice(t.indexOf('public void verbinden'), t.indexOf('@ActivityCallback'));
    soll('DoTresor: vor der Ordnerwahl ein Hinweis, welcher Ordner (Tresorordner, „Diesen Ordner verwenden“, SD-Karte genügt)', t.includes('VERBINDEN_TEXT') && /Tresorordner/.test(t) && t.includes('Diesen Ordner verwenden') && v.indexOf('AlertDialog') >= 0 && v.indexOf('AlertDialog') < v.indexOf('ACTION_OPEN_DOCUMENT_TREE'));
    soll('DoTresor: Ordner im Tresor und mehrere Tresore mit eigenem Code', t.includes('"DO_TRESOR_UNTERORDNER"') && t.includes('"DO_TRESOR_MEHRERE"') && t.includes('Hauptordner.suchen(ablage(uri, ""), ordnerName(')); }
  soll('DoTresor liest nur „fingerabdruecke-familienakte.json“ im Fach familienakte, von der Familienakte geschrieben', t.includes('LISTE = "fingerabdruecke-familienakte.json"') && m.includes('offen.verzeichnis(Fach.FAMILIENAKTE.slug)') && m.includes('LISTE.equals(e.name)') && m.includes('Fach.FAMILIENAKTE_APP.equals(e.schreiber)'));
  soll('Lesen der Liste schreibt nichts, öffnet keinen Dialog und hat eine Grenze', !/ablegen|senden|dialog\(|verzeichnisSchreiben|markeSetzen/.test(m) && m.includes('LISTE_MAX') && m.includes('!anschluss.istOffen()'));
}
{ // 0.4.63 (HS-NEU 26.12.2026): halbes Inhaltsverzeichnis im Pro-Tresor – Hinweise in jeder Antwort, alles aus EINEM Arbeits-Thread
  const t = await lies(JAVA + 'DoTresorPlugin.java'), a = await lies(JAVA + 'TresorAnschluss.java');
  /** Quelltext ohne die Rümpfe von worker.execute(() -> …). */
  const ohneWorker = (q) => { let aus = '', i = 0; for (;;) { const j = q.indexOf('worker.execute(', i); if (j < 0) return aus + q.slice(i); aus += q.slice(i, j); let k = j + 14, tiefe = 0; do { if (q[k] === '(') tiefe++; else if (q[k] === ')') tiefe--; k++; } while (tiefe); i = k; } };
  const ausserhalb = (q) => ohneWorker(q).split('\n').filter((z) => /anschluss\.|TresorAnschluss\.oeffnen|TresorOrdner\.|Hauptordner\.suchen|\b(ja|nein)\(call/.test(z) && !/private (void|JSObject) (ja|nein|mitHinweisen)\(|^import |for \(Map<String, Object> h : anschluss\.hinweise|return r\.put\("tresorOffen"/.test(z));
  soll('Tresor nur im worker (ein Thread): kein Aufruf außerhalb', /worker = Executors\.newSingleThreadExecutor\(\)/.test(t) && ausserhalb(t).length === 0, ausserhalb(t).join(' | '));
  soll('Gegenprobe dazu: ein Aufruf im Oberflächen-Thread fällt auf', ausserhalb(t.replace('getActivity().runOnUiThread(() -> {', 'getActivity().runOnUiThread(() -> { anschluss.schliessen();')).length === 1);
  const roh = [...t.matchAll(/call\.(resolve|reject)\(([^;]*);/g)].map((x) => x[0]).filter((x) => !/mitHinweisen\(/.test(x) && !/DO_TRESOR_(ABGEBROCHEN|FREIGABE_FEHLT|ZIEL)"/.test(x));
  soll('jede Antwort aus dem Tresor trägt die Hinweise (ohne nur Abbruch, Freigabe, Ziel)', roh.length === 0 && t.includes('anschluss.hinweise()') && a.includes('offen.alleHinweise()'), roh.join(' | '));
  soll('Heilen ist nach jedem Öffnen erlaubt, geöffnet wird nur an einer Stelle', a.split('TresorOrdner.oeffnen(').length === 2 && a.includes('t.heilenErlauben();') && !/TresorOrdner\.(oeffnen|mitHauptschluessel)\(/.test(t));
  soll('falsches Passwort: der Dialog kommt wieder', /String neu = TresorAnschluss\.nochEinmal\(e\);\s*if \(neu != null\) dialog\(call, uri, pfad, neu\);/.test(t));
}
{ // 0.4.56 (HS5 23.12.2026): lesbare Zwischenkopien bleiben nach einem Absturz nicht liegen
  const d = await lies(JAVA + 'DoDateienPlugin.java'), u = await lies(JAVA + 'NativeUtil.java'), offen = [];
  for (const n of (await import('node:fs')).readdirSync(new URL('../../' + JAVA, import.meta.url)).filter((x) => x.endsWith('.java'))) for (const m of (await lies(JAVA + n)).matchAll(/get(?:External)?CacheDir\(\), ?"([^"]+)"/g)) offen.push(m[1]);
  soll('Zwischenkopien von „Speichern unter“ älter als ein Tag werden beim Start geräumt', /load\(\) \{ worker\.execute\(\(\) -> NativeUtil\.zwischenkopienRaeumen\(getContext\(\)\.getCacheDir\(\)/.test(d) && u.includes('"speichern"'));
  soll('kein weiterer Ort für lesbare Kopien im Zwischenspeicher (nur „speichern“ und „update“)', offen.length === 2 && offen.every((x) => ['speichern', 'update'].includes(x)), offen.join(', '));
}
console.log(`Native: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
