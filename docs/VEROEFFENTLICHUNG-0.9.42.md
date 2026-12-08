# Veröffentlichung 0.9.42 (Code 132) – 08.12.2026

- **Freigabe:** Klaus über die Hauptsitzung der Familienakte („die Sitzungen sollen die Apps selbst hochladen“, Bausitzung H) und die feste Regel in `CLAUDE.md` (03.12.).
- **Inhalt (main `bc91eca`, PR #214 + #215):** Abgleich mit der Familienakte (`docs/ABGLEICH_2026-12-08_FAMILIENAKTE.md`, 8 Punkte gebaut, Rücknahme je Punkt unter
  `docs/abgleich-ruecknahme/`), Klon `familienakte` @ `ff7cf5b`, Klon `datei-organizer` @ `d52bb30` (0.4.38), **Steuermappe** (⋯ › Steuermappe, „Für die Steuer“, ZIP, „An BookLedger geben“).
- **Proben:** `probe.cjs` 658/0, `steuermappe` 17, `rahmen` 36, `register-konflikt` 3, `tresor-holen` 4, `kalender-aktualisieren` 3, `akte-hallo` 18, `leiste` 116, `copilot` 188,
  `test-native` 68, `kikern` 233; CI auf beiden PRs grün (klone, build, engine, probe, windows, android).
- **Android:** Lauf 48185943481: Release `v0.9.42`, Update-Server (hochgeladen und von außen geprüft laut Lauf). `Private-Akte-Pro-0.9.42.apk`, 227.754.710 Bytes, SHA-256
  `ca12e51b811ba697772a2aef0a252c7d39fdfd3df217e8c2d16deac07982369e`.
- **Windows:** Lauf 48186787887. `Private-Akte-Pro-Windows-0.9.42-x64-setup.exe`, 104.585.442 Bytes, SHA-256
  `bd1c29548d22bf1a8612bac0b0706ae55ba6ded518b2dbb6d53f695cc14c2ae0` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Download geprüft:** beide Dateien ohne Anmeldung von GitHub geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`.
- **Grenzen:** BookLedgerPro nimmt die Steuermappe der Akte über den Tresor-Eingang erst ab BLP 0.1.24 an (Quelle `private-akte` seit BLP #498/0.1.23, Tresor-Paket folgt) – bis dahin
  „Als PDF + Tabelle speichern“ und die Datei in BookLedgerPro einlesen. Am Gerät ungeprüft.
- Nicht erneut ausgeben; nächste Fassung 0.9.43 (Code 133).
