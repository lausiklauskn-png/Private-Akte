# Veröffentlichung 0.9.56 (Code 146) – 21.12.2026

- **Ausgelöst von der Hauptsitzung HS5** (nicht von der Bausitzung „PA-Organizer“).
- **Inhalt (main `8bfe503`, PR #251):**
  - Unten frei (wie FA 2.28.133 #451): die Android-Hülle meldet eine eingeblendete Navigationsleiste als `--unten-frei`; Meldungen, Stapel-Leiste, Vorbild-Zeile,
    Leiste, Fenster, ⋯-Menü, Seitenleiste unten, Rahmen der Tools, Seitenende, ✦ und Co-Pilot stehen darüber.
  - Klon `familienakte` @ `71398e0` (FA 2.28.133). Datei-Organizer bleibt @ `ece7a3b` (DO 0.4.49 für die Akte nicht nötig, HS5).
- **Proben:** `npm test`, `unten-frei-0956` 12 (GEGEN=1 → 6 rot), `test-native` 76, `probe.cjs` 658/0, `copilot` 188, `copilot-lage` 20, `griffe-0954` 6, `handy-dicht` 9,
  `kopie-meldung` 24, `organizer-herkunft-0955` 9, `einrichten` 48, `leiste` 116, `akte-0926` 74, `stapel-pruefen` KURZ 21; CI auf #251 (`a8ff9ae5`) grün.
  `kalender-breit` 26/1 rot – ebenso mit dem Kalender-Bau von 0.9.55, nicht von dieser Fassung.
- **Android:** Lauf 50787418827 („Android-App signiert“, `veroeffentlichen = ja`, success, `8bfe503`): Release `v0.9.56`, Update-Server.
  `Private-Akte-Pro-0.9.56.apk`, 314.331.332 Bytes, SHA-256 `9f520666b39f1ab644739fba763a0bd0afc7fd320d1711e937d467264de18432`.
- **Windows:** Lauf 50787422632 („Windows-App“, success, `8bfe503`). `Private-Akte-Pro-Windows-0.9.56-x64-setup.exe`, 120.523.974 Bytes, SHA-256
  `5faf7a7bc92459aed5e7faea1cb614a9fce975d7d10cdab4455c28e017b46138` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Geprüft:** HS5 hat beide Dateien anonym geladen und die SHA-256 verglichen. Hier (Bausitzung „PA-Organizer“) gegengelesen: Größen am Release und beide Läufe auf `8bfe503`.
- **Grenzen:** am Gerät ungeprüft.
- Nicht erneut ausgeben; nächste Fassung 0.9.57 (Code 147).
