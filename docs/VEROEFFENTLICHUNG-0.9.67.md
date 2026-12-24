# Veröffentlichung 0.9.67 (Code 157) – 24.12.2026

- **Ausgelöst von der Sitzung HS-WPP** (Workflow PDF Pro), nach deren Angabe auf Klaus' Wort vom 23.12.2026.
- **Inhalt (main `37a0dc7`, PR #277, dazu der Klon-Nachzug PR #276):** Unterlagen aus dem Datei-Organizer heißen „Art · Absender · Datum“, von Hand Benanntes bleibt; „Titel anpassen (n)“ für schon Übergebenes mit Vorschau, Haken und Rückgängig;
  beim Teilen heißt die Datei wie der Titel; Namen und Nummern unter zwei Rollen als Überschrift („Vermieterin Mieterin“) gehen nur verdeckt an die KI.
  Klone: `datei-organizer` @ `7c64dc4` (0.4.59), `familienakte` @ `77ef4f5` (2.28.141), `workflow-pdf` @ `31bdc01` (1.2.16), `privat-brain-pro` @ `008a3d7`.
- **Android:** Lauf 51477107343 („Android-App signiert“, success im ersten Versuch, `37a0dc7`). Release `v0.9.67`, Update-Server.
  `Private-Akte-Pro-0.9.67.apk`, 322.521.196 Bytes, SHA-256 `1dbed8ad7b795a9084d5b86bb6c47ba037060b777e60e185773c23bd0dbb3f94`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.67 (Code 157), nach dem Hochladen von außen verglichen (im Lauf).
- **Windows:** Lauf 51478031257 („Windows-App“, success im ersten Versuch, `37a0dc7`).
  `Private-Akte-Pro-Windows-0.9.67-x64-setup.exe`, 123.999.105 Bytes, SHA-256
  `f0b3b657ab30ec7b42c45248c9c87081f4ce22fb174830c6e322a42ae87e6697` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
- **Web-App:** über Pages von `main` (Lauf 51477074677, success).
- **Marktplätze:** keine Fassung einzutragen (wie 0.9.60).
- **Geprüft:** HS-WPP hat beide Dateien ohne Anmeldung geprüft. Hier gegengelesen: beide Läufe auf `37a0dc7`, Größen und Digests am Release gleich den Angaben oben.
- **Noch offen in dieser Fassung:**
  - Die Masken im Rahmen (Datei-Organizer „Direkt mit Claude“, Private Brain) kennen zwei Rollen als Überschrift nicht; für den nächsten Datei-Organizer vorgemerkt.
  - Titel, die schon aus Teilen bestehen („… · …“), bietet „Titel anpassen“ nicht an, auch wenn später der Absender geändert wird (gleich wie Familienakte).
  - Private Brain Pro 1.0.78 ist nicht enthalten (106 Dateien).
  - Aus 0.9.66 weiter offen: Trefferliste der Mails im Co-Piloten, Festnetznummer ohne Trennung hinter einer Belegnummer, Kopien geteilter Dateien im Zwischenspeicher unter Android, Windows mit der Quellseite von Private Brain, Tastatur-Hilfe nur in der Akte selbst.
- **Grenzen:** am Gerät ungeprüft. Update-Server und Pages wurden aus dieser Sitzung nicht abgerufen; die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.68 (Code 158).
