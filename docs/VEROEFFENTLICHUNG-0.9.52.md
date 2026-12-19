# Veröffentlichung 0.9.52 (Code 142) – 19.12.2026

- **Ausgelöst von der Hauptsitzung HS5** (nicht von der Bausitzung „PA-Organizer“).
- **Inhalt (main `ee2b6bf`, PR #242):**
  - Werkstattrechnungen (Bosch-Fund): Organizer im Rahmen erkennt „Nachname, Vorname“ im Anschriftfeld als Person, die Marke weicht dem Betrieb aus der Rücksendezeile,
    die Rücksendezeile ist kein Empfänger; Werkstattrechnung mit Fahrzeug → Bereich „Auto & Mobilität“ bzw. „Motorrad“.
  - „Stapel prüfen“: gleiche Rechnungsnummer wie die Vorseite = Folgeseite, kein Schnitt.
  - Klone `datei-organizer` @ `e8dac55` (DO #193, #194), `familienakte` @ `7af6c45` (2.28.129, #435, #436). Hülle unverändert.
  - Hinweis: der Titel des Squash-Commits nennt noch die Zwischenstände (DO `a8b91dd`, FA `f2a40f0`); die Pins auf `main` stehen auf `e8dac55`/`7af6c45`.
- **Proben:** `probe.cjs` 658/0, `test-native` 73, `person-im-text` 14, `organizer-haken` 16, `-125` 19, `-124` 16, `-text` 11, `-vorgang` 9, `-bestaetigt` 10,
  `eingang-bereich` 5, `stapel-ki` 10, `copilot` 188, `stapel-pruefen` KURZ 21; CI auf #242 (`bb82ea9`) grün.
- **Android:** Lauf 50500893454 („Android-App signiert“, `veroeffentlichen = ja`, success, `ee2b6bf`): Release `v0.9.52`, Update-Server.
  `Private-Akte-Pro-0.9.52.apk`, 313.798.852 Bytes, SHA-256 `d07fd36900087a2bd56344e801edbcc3dceeb059995d09f247b66e8b4ae7f173`.
- **Windows:** Lauf 50500895161 („Windows-App“, success, `ee2b6bf`). `Private-Akte-Pro-Windows-0.9.52-x64-setup.exe`, 120.168.808 Bytes, SHA-256
  `ae9aa507af28f5c8dedcdaa81a844d71a35f476a4fafea4cc2d1208a66bd8227` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Geprüft:** HS5 hat beide Dateien anonym geladen und die SHA-256 verglichen. Hier (Bausitzung „PA-Organizer“) gegengelesen: Größen am Release und beide Läufe auf `ee2b6bf`.
- **Grenzen:** am Gerät ungeprüft (Werkstattrechnungen nur mit erfundenem Nachbau geprüft).
- Nicht erneut ausgeben; nächste Fassung 0.9.53 (Code 143).
