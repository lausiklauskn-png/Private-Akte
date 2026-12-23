# Veröffentlichung 0.9.66 (Code 156) – 23.12.2026

- **Ausgelöst von der Hauptsitzung HS5.**
- **Inhalt (main `6891bf4`, PR #273):** „Text ändern“ und Markieren in voller Fassung, Kyrillisch von selbst; Rückfrage, bevor Text in einer anderen Sprache an die KI geht; zwei Personen nebeneinander, Suchtreffer und Tabellen im Co-Piloten
  verdeckt; in Private Brain gehen Dateien und Bilder nicht mehr unverdeckt an eine KI; Windows ohne die alte Pinnwand; Impressum und Datenschutz unter ⋯ statt in einer Fußzeile, Datenschutzerklärung berichtigt; Tastatur-Hilfe und Tasten-Streifen unter Android.
  Klone: `familienakte` @ `6fd61814`, `datei-organizer` @ `59fd747`, `workflow-pdf` @ `31bdc01`, `privat-brain-pro` @ `008a3d7`; Bausteine @ Workflow PDF Pro `66e0cf5`.
- **Android:** Lauf 51299222677 („Android-App signiert“, success im ersten Versuch, `6891bf4`). Release `v0.9.66`, Update-Server.
  `Private-Akte-Pro-0.9.66.apk`, 318.642.461 Bytes, SHA-256 `5a191dff67099caa49bfb06688275605ffd9e1262dd1514a38d6294c22576707`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.66 (Code 156), nach dem Hochladen von außen verglichen (Schritt success).
- **Windows:** Lauf 51300262396 („Windows-App“, success im ersten Versuch, `6891bf4`).
  `Private-Akte-Pro-Windows-0.9.66-x64-setup.exe`, 124.734.057 Bytes, SHA-256
  `14356d767996272430563dab5535f33bacf031e97d891a568459424e36f2a877` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
- **Web-App:** über Pages von `main` (Lauf 51299191427, success).
- **Geprüft:** HS5 hat beide Dateien ohne Anmeldung geprüft. Hier gegengelesen: beide Läufe auf `6891bf4`, Größen und Digests am Release gleich den Angaben oben.
- **Noch offen in dieser Fassung:**
  - „Direkt mit Claude“ im Datei-Organizer: wechselt man währenddessen die Seite oder schließt den Rahmen, gehen die Briefe hinaus, die Vorschläge sind danach aber weg; ein neuer Tipp schickt alles noch einmal (kein Leck, kostet doppelt).
  - Mails in der Trefferliste des Co-Piloten: die Maske sieht nur Betreff und Anriss, ein Name ohne Anrede kann lesbar bleiben. Ebenso verstümmelte Nummern („0 43 21) 98 76 54“).
  - Festnetznummer ganz ohne Trennung hinter Ziffer und Zeichen („Nr. 4711-0432198765“) bleibt lesbar; sie ist von einer Belegnummer nicht zu unterscheiden.
  - Android: Kopien geteilter Dateien bleiben im Zwischenspeicher der App liegen.
  - Windows nimmt weiter die Quellseite von Private Brain: ohne deren Sperrliste für Verbindungen und ohne Pinnwand.
  - Die Tastatur-Hilfe wirkt nur in der Akte selbst, nicht in den Tools im Rahmen.
  - Organizer und Private Brain rechnen im Rahmen mit ihrer eigenen Maske und haben die Regeln der Hülle nicht.
- **Grenzen:** am Gerät ungeprüft. Update-Server und Pages wurden aus dieser Sitzung nicht abgerufen; die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.67 (Code 157).
