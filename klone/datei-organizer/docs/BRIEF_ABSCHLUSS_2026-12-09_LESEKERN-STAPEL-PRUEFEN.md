# Abschluss 09.12.2026 – Lesekern und „Stapel prüfen“ im Datei-Organizer (0.4.39, Code 79, Vorrat v60)

Auftrag: Leitsitzung M im Auftrag der Hauptsitzung Familienakte (Klaus: „los“). Nicht veröffentlicht.

## Was Klaus davon hat (kurz)

- Gescannte Stapel (ein PDF, viele Briefe) teilt der Organizer jetzt selbst in Briefe – Seite für Seite, im Hintergrund, auch bei
  30+ PDFs und 100+ Seiten. Erst wenn Klaus „Stimmt“ sagt, wird etwas abgelegt.
- Die Texterkennung liest Scans und Fotos besser: Seiten werden vorher „geputzt“ (Farbmuster weg, Papier ausgeglichen, gerade gezogen),
  auf Wunsch liest PaddleOCR („Genau“).

## Teil A – Lesekern

- Byte-gleich aus Workflow PDF Pro @ `b21607e8f43a8fc27781f921a0fc1b61cf815aaf`, ganzer Ordner `native/lesekern/` (11 Dateien, 26,3 MB:
  seite-putzen.js, paddle-leser.js, Modelle, ONNX Runtime, HERKUNFT.json) → `src/public/vendor/lesekern/`. Pin mit Quelle, Commit,
  SHA-256 und Größe je Datei: `src/public/vendor/lesekern-herkunft.json`. Nur über `node tools/lesekern-nachziehen.mjs`; `--pruefen` im Bau
  (prüft gegen den Pin UND gegen die HERKUNFT.json der Quelle). Nie in der Kopie ändern.
- Anschluss `src/lesekern.ts` (wie `native/native-lesekern.js`): seite-putzen.js und paddle-leser.js vor tesseract.min.js,
  `WFPSeitePutzen.fensterAnbinden(window, { leser, paddle, auslassen: Prüfkern })`. Sichtbarer Name „Seiten putzen“ (Hilfe ⓘ).
- `src/vendor.ts`: Bild-Bytes gehen jetzt als Leinwand in die Erkennung (nur so wird geputzt), höchstens 3000 px; `ocrZeilen` liefert Zeilen
  mit Lage und unsicheren Wörtern (wie die Familienakte). `src/pseudo/bild.ts` (Pseudonymisierer): Bytes, nicht geputzt (die Lage der Wörter bleibt die des
  Originals); gelesen mit PSM 3 UND zusätzlich PSM 6, Wörter vereinigt – mit nur PSM 3 rutschte das Kennzeichen im Beispielfoto durch. `scripts/ocr-stapel.mjs`: in Node PSM 3, geputzt nur mit einem Leinwand-Modul
  (`@napi-rs/canvas`, nicht installiert) – `LESEKERN=aus` für alte Vergleiche.
- Kasten „Texterkennung“ unter Einstellungen (`[data-einst-texterkennung]`): Genau (PaddleOCR) / Schnell (Tesseract), Lizenzzeile.
  Ab Werk: Windows „Genau“ (Plattform, wie WPP #105), Android „Schnell“ (WebView ohne SharedArrayBuffer), Web-App „Schnell“ (1 Faden).
- Hüllen: Windows `tauri.conf.json` → `app.security.headers` COOP same-origin + COEP credentialless (Tauri 2.12.5). Android isoliert die
  Hauptseite schon seit Whisper (`ModellAblagePlugin.isoliert`). CSP: keine der Hüllen setzt eine (Tauri `csp: null`, kein Meta-Tag) –
  nichts zu erweitern. Isolieren geprüft: Landkarte/Discovery sind eigene Seiten derselben Herkunft, keine fremden Bilder, keine Blob-Skripte
  gegen eine CSP. Am Windows-Gerät ungeprüft.
- Unsichere Wörter (Wortebene): in der Prüfansicht gelb, Tipp → ändern ✓ / „Stimmt“ / ×, Zähler, „nächstes“, „Alle als richtig“;
  die Korrektur geht in den gespeicherten Text (Bestand, Index, Textschicht der lesbaren Kopie).
- Proben-Hinweis: mit PSM 3 schreibt Tesseract „Estimating resolution as N“ in die Konsole – die Browser-Proben lassen genau diese Auskunft
  zu (`TESS_INFO`), jede andere Konsolen-Meldung zählt weiter.

## Teil B – Stapel prüfen

- Kern byte-gleich aus der Familienakte: `lib/stapel-kern/erkennung.ts`, `lib/stapel-kern/lesbar.ts` und pdf-lib (`public/wfpdf/pdf-lib.min.js`
  → `src/public/vendor/pdf-lib/`). Pin `lib/stapel-kern/stapel-herkunft.json` (Quelle, Zweig, Commit, SHA-256). Nur über
  `node tools/stapel-nachziehen.mjs`; `--pruefen` im Bau. TypeScript wie dort – nicht übersetzt (kein Ergebnis-SHA nötig).
  **Pin:** Familienakte main @ `880a9dd8b6f328d18f922ad489e216815db91221` (#345, Fassung 2.28.111); erkennung.ts `98e7a396…`, lesbar.ts
  `096230aa…` (vorher vom Zweig `claude/l-stapel-trennen` @ cc240f3 vorbereitet – Bytes gleich).
- `lib/stapel-kern/index.ts` der Familienakte ist nur Vorlage: der Anschluss steht in `src/stapel.ts` (Lesen Seite für Seite, Merken je Seite in
  IndexedDB `DateiOrganizerStapel1`, Zerlegen mit pdf-lib, Vorschlag je Brief aus dem Sortier-Kern des Organizers – dieselben Siebe).
- Oberfläche `src/stapel-pruefen.tsx`, Texte wie in der Akte: Karte „Stapel prüfen“ auf der Ordner-Seite, Fenster mit 1 Wählen (PDF, Ordner,
  PDFs aus dem Organizer, „Trennblatt drucken“) · 2 Trennen (Scrollband wie ein PDF-Leser, Linien durchgezogen = Trennblatt, gestrichelt =
  Vorschlag mit ⓘ-Grund, Tipp in den Spalt = Schnitt, „nächste unsichere“, Seite springen, „Springen …“ zu einem Brief, Mülleimer mit
  Rückgängig, Drehen) · 3 Einordnen (Bereich, Titel, Datum, Absender, Termin mit Textstelle, „Stimmt“, „Alle bestätigen“, „nur unsichere“) ·
  4 Ablegen. „Zurückholen“ nimmt die Briefe eines geteilten Stapels wieder aus dem Organizer.
- Ablage = Zielordner-Vorschlag des Organizers: bestätigte Briefe kommen in den Bestand mit bestätigten Feldern (Bereich = Ordner im Baum),
  Termin → Frist. Bei „Ordner am PC“ zusätzlich als Datei in `<Ordner>/Stapel/` (Name JJJJ-MM-TT_Absender_Titel.pdf), sonst nur in der App.
- Hintergrund: „Im Hintergrund vorbereiten“ (per Tipp) und beim Öffnen eines Ordners (mehrseitige PDFs; abschaltbar, ab Werk an; nicht beim
  Testordner). Leiste oben: „Stapel prüfen im Hintergrund: Seite 37 von 120, Datei 4 von 31“ mit Abbrechen; danach „n Briefe bereit zum
  Prüfen“ → „Prüfen“ öffnet bei Schritt 2. Kein Beobachten von Ordnern.
- Trennblatt: `src/public/trennblatt-datei-organizer.pdf` aus `tools/trennblatt-erzeugen.mjs` (QR-Muster aus dem gepinnten Kern, Inhalt
  `FA-TRENNBLATT-1` unverändert, Aufschrift „Datei-Organizer“, Kennung lesbar unter dem kleinen QR für die Texterkennung); `--pruefen` im Bau.
- Lesbare Kopie: Schalter ab Werk aus, Hinweis „nicht verschlüsselt“, Ordner gemerkt, Name auf der Karte änderbar, Metadaten + unsichtbare
  Textschicht (lesbar.ts der Akte).

## Teil C – Masse

- Jede Seite wird einzeln gelesen und gleich gemerkt (keine Seitengrenze, Leinwände nach jeder Seite frei); „Abbrechen“ hält vor der nächsten
  Seite; „Weitermachen“/„Weiter“ liest nur den Rest („fortgesetzt“). Angefangener Auftrag nach Neustart: Leiste „Stapel prüfen angefangen …
  Weitermachen“ (Bestand-PDFs ohne neue Auswahl; gewählte Dateien noch einmal wählen – gelesene Seiten sind gemerkt).
- Android: gemeinsamer Hintergrund-Dienst der Pro-Apps byte-gleich aus Workflow PDF Pro (`de/familyprojekt/hintergrund/ProHintergrund*.java`,
  Pin `tools/wpp-herkunft.json`, `node tools/wpp-nachziehen.mjs`, `--pruefen` im Bau), Mitteilung mit Stand und „Abbrechen“, Manifest:
  Dienst dataSync + POST_NOTIFICATIONS, FOREGROUND_SERVICE, FOREGROUND_SERVICE_DATA_SYNC (Tafel in test-native benannt). JS: `src/hintergrund-dienst.ts`.

## Teil D – Android-CI

- `tools/ci/gradle-mit-wiederholung.sh` byte-gleich aus Workflow PDF Pro (PR #100, Pin wie oben); `android.yml` mit `cache: gradle` und dem
  Skript, `android-release.yml` baut ebenfalls über das Skript (nicht gestartet).

## Proben

- Im Bau: `scripts/run-stapel-tests.mjs` 19 grün (Herkunft: je ein Byte geändert → rot für Lesekern, Modell, Stapel-Kern, pdf-lib,
  Gradle-Skript; Trennblatt erkannt, auch gedreht; fremder QR nicht; 3-Brief-Stapel → Vorschlag; abgewählter Schnitt → weniger Teile;
  Weglassen; Wort-Korrektur; Name der lesbaren Kopie) und `--gegenprobe` (8 von 14 ROT).
- CI: `tests/stapel-probe.mjs` 42 grün (Kasten Texterkennung; Putzen wirkt: Zeichenfehler mit Lesekern 0,0 % gegen 100 % ohne am Musterbild
  mit Sicherheitsmuster und Schräglage; PaddleOCR liest; Trennblatt/fremder QR im echten PDF; 3 Briefe → Vorschlag, Schnitt ab → 2;
  NICHTS ohne Bestätigung; Scan-Stapel mit unsicheren Wörtern → Korrektur im Bestand und in der Textschicht der lesbaren Kopie;
  Schalter aus = keine Datei; 120 Seiten mit Abbruch → zusammen genau 120 gelesen, 40 Briefe; 31 PDFs im Hintergrund mit Abbruch und
  Weitermachen → genau 62 Seiten, „31 Briefe bereit zum Prüfen“, nichts abgelegt) und `--gegenprobe` (Putzen aus, gemerkte Seiten gelöscht → ROT).
- `tools/native/test-native.mjs` 110 grün (neu: Lesekern byte-gleich im Paket, Hintergrund-Dienst, Isolation unter Windows).
- UI-Probe (bestehend) grün.

## Benannte Grenzen / am Gerät ungeprüft

- Alles am Gerät ungeprüft (Android-Dienst bei Bildschirm aus, Windows-Isolation und „Genau“ ab Werk, echte Scanner-Stapel).
- Lesbare Kopie und Ablage als Datei in `Stapel/` nur, wo die App einen Ordner beschreiben darf (Web-App am PC, vermutlich Windows/WebView2).
  In der Android-App ist der Schalter gesperrt (ⓘ sagt es): die Ordner-Brücke schreibt dort nur eigene .json-Dateien – das zu öffnen braucht
  eine eigene, geprüfte Änderung an `DoOrdnerPlugin`/`DesktopOrdner`.
- Nicht gebaut aus dem PDF-Leser der Akte: Suche im erkannten Text, Zoom mit zwei Fingern, Miniaturen am Rand.
- Mehrere Termine je Brief: der Organizer kennt eine Frist je Datei – vorgeschlagen wird die des Sortier-Kerns.
- Größe: +26,8 MB (Lesekern 26,3 MB, pdf-lib 0,5 MB) in Web-App, APK und Windows.

## Was Klaus am Gerät testet

1. Einstellungen › Texterkennung: steht „Schnell“ (Android) bzw. „Genau“ (Windows) auf „ab Werk“?
2. Trennblatt drucken (Ordner › Stapel prüfen), zwischen zwei Briefe legen, Stapel scannen, PDF in den Ordner legen.
3. Ordner öffnen: oben erscheint „Stapel prüfen im Hintergrund: Seite … von …, Datei … von …“ – Bildschirm aus, nach einer Weile wieder an:
   lief es weiter (Mitteilung in der Leiste)?
4. „n Briefe bereit zum Prüfen“ → „Prüfen“: stimmen die Linien (durchgezogen am Trennblatt)? Gelbe Wörter antippen und eins verbessern.
5. „Trennung stimmt“ → Karten prüfen → „Stimmt“ → „Ablegen“: liegen die Briefe danach unter „Finden“ im richtigen Bereich, mit Frist?
