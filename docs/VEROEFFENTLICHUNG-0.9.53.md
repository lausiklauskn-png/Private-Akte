# Veröffentlichung 0.9.53 (Code 143) – 19.12.2026

- **Ausgelöst von der Hauptsitzung HS5** (nicht von der Bausitzung „PA-Organizer“).
- **Inhalt (main `ceda969`, PR #245):**
  - Organizer im Rahmen 0.4.46: Lesetempo Hybrid mit Restzeit („Rest ≈ …“), Abgleich mit bestätigten Dokumenten (gleiche starke Kennung übernimmt Absender, Person,
    Bereich, Art – nie Datum/Betrag), Bank aus der Bankleitzahl.
  - Klone `datei-organizer` @ `b71ac8a` (DO 0.4.46), `familienakte` @ `ae8ca65` (FA 2.28.130, Merge von #440). Hülle unverändert (der Vorbild-Abgleich läuft ganz im Organizer).
- **Proben:** `npm test`, `run-vorbild-tests` 30 und `run-stapel-tempo-tests` 12 (über den Klon), `probe.cjs` 658/0, `test-native` 73, `person-im-text` 14, `organizer-haken` 16,
  `-125` 19, `-124` 16, `-text` 11, `-vorgang` 9, `-bestaetigt` 10, `stapel-ki` 10, `copilot` 188, `stapel-pruefen` KURZ 21, `schreiben-sperre` 11; CI auf #245 (`a827426`) grün.
- **Android:** Lauf 50545985373 („Android-App signiert“, `veroeffentlichen = ja`, success, `ceda969`): Release `v0.9.53`, Update-Server.
  `Private-Akte-Pro-0.9.53.apk`, 313.909.444 Bytes, SHA-256 `2d3e02e2dcc8f242899d1fbc695c960bc6a67dd563da3bad523cd823a3407049`.
- **Windows:** Lauf 50545987049 („Windows-App“, success, `ceda969`). `Private-Akte-Pro-Windows-0.9.53-x64-setup.exe`, 120.159.228 Bytes, SHA-256
  `0dcb7ff3eebf1588282f165ce5782d02e9abec0a4ca3816475eb02f623a1ac14` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Geprüft:** HS5 hat beide Dateien anonym geladen und die SHA-256 verglichen. Hier (Bausitzung „PA-Organizer“) gegengelesen: Größen am Release und beide Läufe auf `ceda969`.
- **Grenzen:** am Gerät ungeprüft.
- Nicht erneut ausgeben; nächste Fassung 0.9.54 (Code 144).
