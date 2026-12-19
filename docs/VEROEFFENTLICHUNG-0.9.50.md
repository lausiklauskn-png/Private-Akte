# Veröffentlichung 0.9.50 (Code 140) – 19.12.2026

- **Auf Klaus' Wort, ausgelöst von der Hauptsitzung HS5** (nicht von der Bausitzung „PA-Organizer“).
- **Inhalt (main `1fd2e5f`, PR #233–#237; enthält 0.9.46 bis 0.9.49, die nicht einzeln ausgegeben wurden):**
  - Organizer wie FA 2.28.124: Haken der Hülle, Titel-Reparatur, „Knopf antwortet sofort“.
  - Ziele Familienakte ↔ Private Akte: Annahme aus der FA, erneute Übergabe aktualisiert, Beträge mit Rolle, Ziel „Familienakte“ über den Pro-Tresor.
  - Eingetipptes im Stift bleibt.
  - Schreiben ohne Verlust: Sperre + Wiederholung je Schritt.
  - „Stapel prüfen“ mit dem KI-Anschluss der Akte: „Mit KI bearbeiten“, „Text mit KI prüfen“, „Trennstellen von Claude prüfen“.
  - Klone `familienakte` @ `1da7c4e` (2.28.127), `datei-organizer` @ `da998f5`.
- **Proben:** `stapel-ki` 10, `schreiben-sperre` 7, `stift-halten` 5, `organizer-125` 19, `-124` 16, `-haken` 16, `-text` 11, `-vorgang` 9, `-bestaetigt` 10, `probe.cjs` 658/0,
  `test-native` 73, `copilot` 188, `stapel-pruefen` KURZ 21, `rahmen-lesekern` 9, `akte-0926` 74, `leiste` 116, `einrichten` 48, Kalender-Proben, `steuermappe` 17, `tresor-holen` 4; CI auf allen PRs grün.
- **Android:** Lauf 50444324824 („Android-App signiert“, `veroeffentlichen = ja`, success, `1fd2e5f`): Release `v0.9.50`, Update-Server.
  `Private-Akte-Pro-0.9.50.apk`, 313.786.564 Bytes, SHA-256 `f3890a0c9499d18a9a897c5e1b1d6237e0538e4628a76f8f38f71816da1be057`.
- **Windows:** Lauf 50444326530 („Windows-App“, success, `1fd2e5f`). `Private-Akte-Pro-Windows-0.9.50-x64-setup.exe`, 120.124.283 Bytes, SHA-256
  `c256e53e97c69b56749665eac3d649a51ac4d644e788c373d6c6019d125df116` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Geprüft:** HS5 hat beide Dateien anonym geladen und die SHA-256 verglichen. Hier (Bausitzung „PA-Organizer“) gegengelesen: Größen am Release, `SHA256SUMS`/`SHA256SUMS-windows`
  und beide Läufe auf `1fd2e5f`. Danach auf main: #238 (Gradle-Spiegel, nur CI, keine neue Fassung).
- **Grenzen:** am Gerät und gegen die echte Claude-Schnittstelle ungeprüft (KI im Stapel, Ziel „Familienakte“ über den Pro-Tresor, Annahme aus der FA).
- Nicht erneut ausgeben; nächste Fassung 0.9.51 (Code 141).
