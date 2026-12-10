# Veröffentlichung 0.9.44 (Code 134) – 10.12.2026

- **Ausgelöst von der Hauptsitzung** (nicht von Bausitzung M7).
- **Inhalt (main `cf3021f`, PR #220–#224):** „Stapel prüfen“ wie in der Familienakte (Werkzeug des Klons im Rahmen `rahmen/stapel/`, Hintergrund, lesbare Kopie,
  unsichere Wörter, Android-Dienst `ArbeitDienst`), Klone `familienakte` @ `bc05a59` (2.28.112, Lesekern Fassung 2), `bookledger` @ `42bdd15`, `datei-organizer` @ `e105116`
  (0.4.39), `workflow-pdf` @ `dff5a88` (1.2.2, Prüfung beim Öffnen; im FA-Klon steckt WP 1.2.1), `privat-brain-pro` @ `008a3d7` (1.0.76).
- **Proben:** `stapel-pruefen` 19 (KURZ; voll 18 vor Teil 5), `rahmen-lesekern` 9, `wfpdf-autopruefung` 9, `probe.cjs` 658/0, `test-native` 73, `tools-sprache` 6,
  `android-diktat` 39, Kalender-Proben, `akte-0926` 74, `steuermappe` 17, `akte-hallo` 18, `kikern` 233; CI auf allen PRs grün.
- **Android:** Lauf 48458099135 („Android-App signiert“, `veroeffentlichen = ja`, success im 2. Versuch – im ersten Maven HTTP 429): Release `v0.9.44`, Update-Server.
  `Private-Akte-Pro-0.9.44.apk`, 306.396.277 Bytes, SHA-256 `91e77f9e65526678b3699fdcd11c4dfb181a634f7f65226f7a078398f2c7a422`.
- **Windows:** Lauf 48465967631 („Windows-App“, success). `Private-Akte-Pro-Windows-0.9.44-x64-setup.exe`, 119.941.017 Bytes, SHA-256
  `324a741602b6d8b7e36f4cf143d2cd89a275020f3032074ea5d9b4ae1b0daea9` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Geprüft:** Downloads von der Hauptsitzung; hier (Bausitzung M7) Größen und `SHA256SUMS`/`SHA256SUMS-windows` am Release gegengelesen, beide Läufe auf
  `cf3021f300e56bc34b3e948fc6fbada94d08e5b0`.
- **Größe:** APK rund 300 MB – der Lesekern (~27 MB) liegt fünfmal darin (DO, WP, PBP, FA, WP in FA), nicht entdoppelt.
- **Grenzen:** am Gerät ungeprüft (Stapel mit Bildschirm aus, Lesekern auf dem Tablet, Prüfung großer PDFs ab 61 Seiten).
- Nicht erneut ausgeben; nächste Fassung 0.9.45 (Code 135) mit FA 2.28.113, WP 1.2.3, PBP 1.0.77.
