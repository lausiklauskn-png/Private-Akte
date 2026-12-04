# Bauauftrag Private Akte – nach 0.9.35 (Stand 04.12.2026)

Freibrief Klaus 03.12.2026: Proben grün → zusammenführen und veröffentlichen (Android mit Update-Server, Windows, Web), Nachweis schreiben.
Klone nie von Hand ändern, nur `node tools/klon-nachziehen.mjs <name> --quelle … --stand <commit>`, `git add -f klone/`, `npm test`.
Nächste Fassung 0.9.36 (Code 126), an allen Stellen wie bei 0.9.35 (`sw.js`, `app.js`, `index.html`, `android/app/build.gradle`, `windows/…`,
`tests/probe.cjs`, `tests/copilot.cjs`).

## 1. Familienakte 2.28.101 nachziehen – auf `main` als `0380ecf988ddc3b11ae54a740e5f06f204acf4f1` (PR #303 dort, gemeldet 04.12. 16:42 UTC)
Auto-Backup-Meldung mit Knopf „Ordner neu wählen“ (`lib/ui-activity.ts`, `app/ui-activity.tsx`, `app/zweiter-ort-karte.tsx`). Klon `familienakte`
von `f65c3f2` auf `0380ecf` ziehen (`--stand 0380ecf988ddc3b11ae54a740e5f06f204acf4f1`; Kalender/Kennungen dort unverändert, neu: Meldungen mit Knopf `knopf {text, ereignis}` in `lib/ui-activity.ts`, „Anderen Ort wählen …“ neben „Jetzt sichern“), `npm run bau`, `npm test`, Proben `kalender-sprung` 15, `kalender-breit` 27, `kalender-eingabe` 19,
`kalender-tag-stift`, `akte-0926`, `ein-arbeitsplatz`, `probe.cjs`. Prüfen, ob die Meldung in der Akte erscheint (Kopie/Auto-Backup in
Tresor & Sicherung) und der Knopf dort die Ordnerwahl der Akte öffnet; wenn nicht, Hülle anschließen, Probe mit Gegenprobe.

## 2. Private Brain Pro nachziehen (sobald dessen Kalender-Knöpfe behoben sind)
Auftrag dort: `docs/BRIEF_PRIVATE-BRAIN-PRO_2026-12-04_KALENDER-KOPF.md`. Danach Klon `privat-brain-pro` (heute `a476511`) auf `main` ziehen,
`npm test`, `test-native`. Der neue Stand bringt den eigenen Kalender von Private Brain Pro mit: prüfen, dass er im Rahmen lesbar ist und
nicht mit dem Kalender der Akte verwechselt wird (Leiste, Glocke, `?notiz=1`).

## 3. Geparkt – nicht bauen, bis Klaus es sagt
Frage 5 (Tagesliste): erledigte bleiben blass in der Tagesliste, mehrtägige Einträge stehen an jedem Tag – so wie heute (Familienakte 2.28.100).

## 4. Ältere offene Punkte (aus `CLAUDE.md`)
- Ordnerfreigaben: `freigabeInGebrauch` in Private Brain Pro kennt die Orte der Akte nicht (`PaTresorPlugin`, `FamilienakteOrdnerPlugin`) –
  braucht dort eine Stelle, an der die Gast-App ihre Orte meldet (Bedarf an Privat-Brain-Pro).
- Klon `datei-organizer` → `143038d` (DO #136) nachziehen; prüfen, ob dessen Backup im Rahmen der Akte sichtbar sein soll.
- Postfach der Familienakte: Pin `40ec8b0`, ohne `native-vault.js` – Nachzug offen.
- Bedeutungssuche der Akte an die gemeinsame Ablage (`Family_Projekt_de`).
- Rote Meldung im Kalender „removeEntry … modifications are not allowed“ (OPFS) – im Klon der Familienakte untersuchen.
- Mikrofon-Wahl (Bluetooth) wird an „Android“ der Hülle nicht weitergereicht.

## 5. Gerätetest 0.9.35 (Klaus)
Kasten „Notizen“ ohne Glocke, nur Blatt; drei Kästen gleich hoch und auf einer Linie; Sprung aus Glocke/„Als Nächstes“ bringt den Eintrag in die Mitte
der Liste; Tag-Tipp zeigt Kopf und Einträge; Stift und Erledigt treffen den angetippten Termin (auch nach Backup einlesen); Ansichtswechsel behält den Tag.

## 6. Kalender verbinden: „Internet für die App ist aus“ – Fehler der Hülle (Klaus 04.12., Bild vom Tablet, Web-App 0.9.35)
- **Befund:** In „Kalender verbinden“ steht bei Google und Microsoft immer „Internet für die App ist aus. Oben im Kopf einschalten“, obwohl die Akte
  keinen solchen Schalter hat. Ursache: `internetAus` in `klone/familienakte/app/kalender-anbieter.ts` (Z. 20) gilt als „aus“, wenn
  `window.PBNetwork` **fehlt** (`!b || !b.ready || b.offline`). Die Familienakte stellt `PBNetwork` bereit, die Hülle der Akte nicht
  (`rahmen/kalender/index.html` lädt nur `sprache.js` und `kalender.js`). Damit ist Google/Microsoft in der Web-App (und unter Windows) gesperrt.
- **Bauen (Hülle, nicht im Klon):** in `rahmen/kalender/index.html` vor `kalender.js` ein kleines `PBNetwork` setzen – `ready:true`,
  `offline:!navigator.onLine`, bei `online`/`offline` nachführen und `pb:network` auslösen (die Karte hört darauf). Probe: Auswahl zeigt
  „Google Kalender“ ohne den Zusatz; Gegenprobe ohne die Zeile → rot. Ob die Familienakte `internetAus` ohne `PBNetwork` lieber als „an“ werten
  sollte (wie `browser-modelle.ts`), dort als Wunsch melden.
- **Samsung-Kalender (Gerätekalender):** gibt es nur in der **Android-App** („Kalender auf diesem Gerät“, `anbieterFuer('android')` = Gerät + .ics);
  der Browser kommt an den Kalender des Tablets nicht heran. In der APK am Gerät prüfen, dass „Kalender auf diesem Gerät“ in der Auswahl steht
  (die Seite im Rahmen nimmt `Capacitor` von oben, `plattform()` → `android`).
- **Google „Fehler 400: redirect_uri_mismatch“ (Klaus 04.12., Web-App 0.9.35, „Neu anmelden und abgleichen“):** die Anmeldung kehrt auf
  `https://lausiklauskn-png.github.io/Private-Akte/rahmen/kalender/` zurück (`rueckkehrAdresse()` im Klon). Diese Adresse fehlt beim
  OAuth-Client „Webanwendung“ der Familienakte (Google Cloud › APIs & Dienste › Anmeldedaten › autorisierte Weiterleitungs-URIs) – nur Klaus kann
  sie eintragen (Schritt im Klon: `docs/KALENDER-EINRICHTUNG.md`). Kein Code-Fehler; nachsehen, ob Klaus es eingetragen hat, sonst erinnern.
  Microsoft entsprechend (Entra › App „Familienakte“ › Authentifizierung › Single-Page-Anwendung).
- **Erledigt (Klaus 04.12., 18:07):** Weiterleitungs-URI `…/Private-Akte/rahmen/kalender/` beim Client „Webanwendung“ (`950014505144-jko3…`) eingetragen.
- **Windows-App: Google/Microsoft-Anmeldung fehlt ganz (Befund 04.12., nicht gebaut):** unter Windows ist `plattform()` = `windows`
  (`windows/bridge/capacitor-tauri.js` meldet `getPlatform: 'windows'`), dann meldet sich der Klon über `__TAURI__.core.invoke('fa_kalender', …)` an
  (Desktop-Client `950014505144-dvp3…`, Rückkehr über den Rechner selbst – bei Google nichts einzutragen). Die Hülle hat aber
  `withGlobalTauri: false` und **keinen** Befehl `fa_kalender` in `windows/src-tauri/src/`. Bauen: den Befehl aus der Windows-App der Familienakte
  (dort `fa_kalender`, Anmelden/Erneuern/Abmelden mit PKCE und Rückkehr auf 127.0.0.1) byte-nah übernehmen und für die Seite im Rahmen erreichbar
  machen; zusammen mit dem `PBNetwork` von oben. Probe: Tauri-Aufruf gestellt; am PC prüfen.

## Stand 04.12.2026 abends (Nebensitzung P, Fassung 0.9.36)
Erledigt: Punkt 1 (Klon `0380ecf`, Meldung mit „Ordner neu wählen“ in der Hülle) und Punkt 6 (PBNetwork im Kalender, `pa_kalender` unter Windows).
Offen: Geheimnis `FA_GOOGLE_DESKTOP_SECRET` in diesem Repo (Google unter Windows), Punkt 2 (Private Brain Pro), Punkt 4, Gerätetest.
