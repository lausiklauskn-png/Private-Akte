# Veröffentlichung 0.9.65 (Code 155) – 23.12.2026

- **Ausgelöst von der Hauptsitzung HS5.**
- **Inhalt (main `b31f5c9`, PR #274):** Rufnummern ohne „Tel.“ davor gehen auch am Satzende, hinter Komma, Strich, Zahl oder Datum und ohne Leerzeichen („Anna, 0171 9876543.“, „Handy-0171 …“, „melden,0431 …“; alles erfunden) nur verdeckt an die KI: Co-Pilot, Kopieren, „Mit großer KI sortieren“, „Stapel prüfen“. Klone und Bausteine wie 0.9.64.
- **Android:** Lauf 51252984091 („Android-App signiert“, success im ersten Versuch, `b31f5c9`). Release `v0.9.65`, Update-Server.
  `Private-Akte-Pro-0.9.65.apk`, 314.672.795 Bytes (gleich groß wie 0.9.64, anderer Inhalt), SHA-256 `43fabe5c65d99e1c68bf535eae505a19dc0f5a05766220e9579ceb80fb8af768`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.65 (Code 155), nach dem Hochladen von außen verglichen (Schritt success).
- **Windows:** Lauf 51254513555 („Windows-App“, success im ersten Versuch, `b31f5c9`).
  `Private-Akte-Pro-Windows-0.9.65-x64-setup.exe`, 121.935.854 Bytes, SHA-256
  `27faaea148ef6cebab9670881f315b6999def78c509b32f60a5ded37eaebf89f` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
- **Web-App:** über Pages von `main` (Lauf 51252967883, success).
- **Geprüft:** HS5 hat beide Dateien ohne Anmeldung heruntergeladen und nachgerechnet. Hier gegengelesen: beide Läufe auf `b31f5c9`, Größen und Digests am Release gleich den Angaben oben.
- **Noch offen in dieser Fassung:**
  - Rufnummer mit Schrägstrich, 00-Vorwahl oder Punkt hinter einer einzelnen Zahl mit drei bis fünf Ziffern („3. Januar 2027 04321 / 98 76 54“) kann lesbar bleiben. Behoben mit 0.9.66.
  - Festnetznummer ganz ohne Trennung hinter Ziffer und Zeichen („Nr. 4711-0432198765“) bleibt lesbar; sie ist von einer Belegnummer nicht zu unterscheiden.
  - Fremdsprachen: im Co-Piloten, beim Kopieren und Sortieren können Angaben lesbar bleiben; die Rückfrage davor kommt mit 0.9.66.
  - Organizer und „KI beim Schreiben“ in Private Brain rechnen im Rahmen mit ihrer eigenen Maske und haben die Regeln der Hülle nicht.
- **Grenzen:** am Gerät ungeprüft. Update-Server und Pages wurden aus dieser Sitzung nicht abgerufen; die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.66 (Code 156).
