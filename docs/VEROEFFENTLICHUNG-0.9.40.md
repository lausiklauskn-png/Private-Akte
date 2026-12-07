# Veröffentlichung 0.9.40 (Code 130) – 07.12.2026

- **Freigabe:** Freibrief Klaus 07.12.2026 (Bausitzung) und die feste Regel in `CLAUDE.md`; Nachzug Private Brain Pro von Klaus freigegeben (über die Hauptsitzung).
- **Inhalt (main `c83f3c4`, PR #209):** Klon `familienakte` @ `f346b19` (2.28.104: Kalender-Ende, fester Backup-Ordner je App, Notfallblatt-Name);
  Sicherung jetzt in `Private-Akte-Backup/` (Punkt 6 des Briefs); Klon `privat-brain-pro` @ `e52872b` (1.0.72: Postfach im Handyformat, Kalender-Rahmen).
  PBP #207 kam nicht binnen 30 Minuten auf `main` – nicht enthalten.
- **Proben:** `sicherung-0939` 18 (GEGEN=6 rot), `test-native` 68 und die übrigen laut PR #209; CI auf dem PR grün (klone, build, engine, windows, android, probe).
- **Android:** Lauf 47884818786: Release `v0.9.40`, Update-Server (laut Lauf: `…/updates/private-akte/Private-Akte-Pro-0.9.40.apk`). `Private-Akte-Pro-0.9.40.apk`,
  227.705.444 Bytes, SHA-256 `f2dee1aafd2838d28dc17ffc8a91317f20bcf6d17e19bf0f89d8734f3fa9e59c`.
- **Windows:** Lauf 47885681467. `Private-Akte-Pro-Windows-0.9.40-x64-setup.exe`, 104.536.826 Bytes, SHA-256
  `806ef5058ac802952758834feb0fc2043533e94ab04d1bba3a3ea494e73e035e` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Download geprüft:** beide Dateien ohne Anmeldung von GitHub geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`. Update-Server von hier nicht erreichbar – nur laut Lauf.
- Nicht erneut ausgeben; nächste Fassung 0.9.41 (Code 131). Am Gerät ungeprüft.
