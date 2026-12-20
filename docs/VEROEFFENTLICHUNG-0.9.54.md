# Veröffentlichung 0.9.54 (Code 144) – 20.12.2026

- **Ausgelöst von der Hauptsitzung HS5** (nicht von der Bausitzung „PA-Organizer“).
- **Inhalt (main `d7bc3b6`, PR #247):**
  - Akte sortiert selbst (FA #443/#444/#445 übernommen): Vorbild-Zeile am Stift („Auch n weitere … ändern?“, Titelmuster), „Auswählen“ mit Angaben ändern und
    Neu einordnen, Person-Kandidaten und Zahlendreher-Warnung im Steckbrief, KI-Sortieren mit verdecktem Vorbild, personenStand für den Organizer im Rahmen,
    Griff der Seitenleiste greifbar.
  - Klone `familienakte` @ `fad4686`, `datei-organizer` @ `ccfd0ff` (DO 0.4.47 + Briefe speichern schnell).
- **Proben:** `npm test`, `akte-vorbild-0954` 23, `griffe-0954` 6, `probe.cjs` 658/0, `copilot` 188, `test-native` 73, `person-im-text` 15, `stift-halten` 5, `akte-0926` 74,
  Organizer-Proben, `stapel-ki` 10, `schreiben-sperre` 11, `leiste` 116, `einrichten` 48, `stapel-pruefen` KURZ 21; über den Klon `run-akte-vorbild-tests` 11,
  `run-personen-131-tests` 8, `run-stapel-speichern-tests` 14; CI auf #247 (`f1cf419d`) grün.
- **Android:** Lauf 50640665454 („Android-App signiert“, `veroeffentlichen = ja`, success, `d7bc3b6`): Release `v0.9.54`, Update-Server.
  `Private-Akte-Pro-0.9.54.apk`, 314.298.564 Bytes, SHA-256 `f80fa81fe375d6824544c7cc32b2f2a6af6d4d6981e70800b3413335b8778505`.
- **Windows:** Lauf 50640667348 („Windows-App“, success, `d7bc3b6`). `Private-Akte-Pro-Windows-0.9.54-x64-setup.exe`, 121.116.298 Bytes, SHA-256
  `3cb65960436d69872eb811f5edc5942809f4dd0ae728e56e34cf5644350e130d` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Geprüft:** HS5 hat beide Dateien anonym geladen und die SHA-256 verglichen. Hier (Bausitzung „PA-Organizer“) gegengelesen: Größen am Release und beide Läufe auf `d7bc3b6`.
- **Grenzen:** am Gerät ungeprüft.
- Nicht erneut ausgeben; nächste Fassung 0.9.55 (Code 145).
