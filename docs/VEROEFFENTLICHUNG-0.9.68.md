# Veröffentlichung 0.9.68 (Code 158) – 24.12.2026

- **Ausgelöst von der Sitzung HS-WPP** (Workflow PDF Pro), nach deren Angabe auf Klaus' Wort vom 24.12.2026.
- **Inhalt (main `9bd13b0`, PR #279):** viele Dateien aus dem Pro-Tresor kommen einzeln und in Häppchen in die Akte („k von n“), nach einem Abbruch kommt genau der Rest wieder; eine Datei verlässt den Datei-Organizer erst, wenn sie in der Akte liegt
  (bis 0.9.67 waren Dateien nach „Abbrechen“ dort weg, ohne in der Akte zu liegen); verschiedene Dateien mit gleichem Namen und gleicher Größe kommen beide an; die Sortierung geht an Familienakte und Private Brain auch bei Dateien aus Unterordnern mit.
  Klone: `datei-organizer` @ `e748366` (0.4.60), `familienakte` @ `c1d6c9a` (2.28.142, Inhalt gleich deren main `f5ad0a6`, hier verglichen), `workflow-pdf` @ `31bdc01` (1.2.16), `privat-brain-pro` @ `008a3d7`.
- **Android:** Lauf 51599131899 („Android-App signiert“, success im ersten Versuch, `9bd13b0`). Release `v0.9.68`, Update-Server.
  `Private-Akte-Pro-0.9.68.apk`, 322.537.580 Bytes, SHA-256 `8bba694517ee47dc5fa1f9b2fa053d83c692c5acd4a0b2c6e0b49ff6ce485bd3`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.68 (Code 158), nach dem Hochladen von außen verglichen (im Lauf).
- **Windows:** Lauf 51599993726 („Windows-App“, success im ersten Versuch, `9bd13b0`).
  `Private-Akte-Pro-Windows-0.9.68-x64-setup.exe`, 123.978.061 Bytes, SHA-256
  `125d923a41d9032426a7c1ffa5ee36ab990e5032d7d88a9223d6d15f397d4ca5` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
  Der gewöhnliche Lauf nach dem Zusammenführen (51599125600) wurde durch den Ausgabelauf abgelöst und steht darum auf „abgebrochen“.
- **Web-App:** über Pages von `main` (Lauf 51599123832, success).
- **Marktplätze:** keine Fassung einzutragen (wie 0.9.60).
- **Geprüft:** HS-WPP hat beide Dateien ohne Anmeldung geladen und verglichen. Hier gegengelesen: beide Läufe auf `9bd13b0`, Größen und Digests am Release gleich den Angaben oben.
- **Noch offen in dieser Fassung:**
  - Wie lange 557 Dateien am Tablet dauern, ist nicht gemessen (im Browser gut zwei Minuten bei 300 KB je Datei).
  - Das Weitergeben AN Familienakte und Private Brain schreibt das Verzeichnis des Tresors weiter je Datei neu; bei sehr vielen Dateien bleibt das langsam.
  - Datei-Organizer als eigene Web-App: liest die Antwort je Datei noch nicht. Ist nicht alles abgelegt, bleibt dort alles in der Liste; nach 120 s im Fenster steht „hat nicht geantwortet“. Verloren geht nichts.
  - Private Brain Pro 1.0.78 ist nicht enthalten (106 Dateien).
  - Aus 0.9.67 weiter offen: zwei Rollen als Überschrift in den Masken im Rahmen, „Titel anpassen“ bei Titeln, die schon aus Teilen bestehen, sowie die dort genannten Punkte aus 0.9.66.
- **Grenzen:** am Gerät ungeprüft. Update-Server und Pages wurden aus dieser Sitzung nicht abgerufen; die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.69 (Code 159).
