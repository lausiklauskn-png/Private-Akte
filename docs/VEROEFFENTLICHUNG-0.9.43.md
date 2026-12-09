# Veröffentlichung 0.9.43 (Code 133) – 09.12.2026

- **Ausgelöst von der Hauptsitzung der Familienakte** (nicht von Bausitzung H), nachdem Private Brain Pro 1.0.75 auf dem Server war.
- **Inhalt (main `1c1993a`, PR #216, #217, #218):** Klon `privat-brain-pro` @ `dbc0cca` (1.0.75: Mail-Papierkorb 7 Tage, Stern = behalten, Newsletter, Sperre beim Aufräumen),
  Nachtrag Abgleich #9 (Glocke gleicht ab, wenn der Kalender zu ist; Web Lock `pa-kalender-abgleich`) und #10 (`PaTresorPlugin` meldet seine Orte an `FremdeOrte`),
  „Neu in 0.9.43“ in `was-kann.html`.
- **Proben:** `probe.cjs` 658/0, `akte-hallo` 18, `mail-neu` 7, `copilot` 188, `leiste` 116, `kalender-fuehrer` 6, `steuermappe` 17, `test-native` 70; CI auf den PRs grün.
- **Android:** Lauf 48284759630 („Android-App signiert“, `veroeffentlichen = ja`, success): Release `v0.9.43`, Update-Server. `Private-Akte-Pro-0.9.43.apk`, 227.775.300 Bytes, SHA-256
  `348219808f12ffc2a9f55b7240c072e333a1e787f590bf5e1b4bd395c34adcb5`.
- **Windows:** Lauf 48285522397 („Windows-App“, success). `Private-Akte-Pro-Windows-0.9.43-x64-setup.exe`, 104.620.532 Bytes, SHA-256
  `741c544c66986e66c7f0f7ad9b5205592ec0333242b7d35cd497f2632e74bf44` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Download geprüft (Bausitzung H, 09.12.):** beide Dateien ohne Anmeldung vom Release geladen, Größe und SHA-256 gleich `SHA256SUMS` und `SHA256SUMS-windows`;
  beide Läufe auf `1c1993ab7ec9ce3c7f2a7d48f3477ea86383e5fe`.
- **Grenzen:** am Gerät ungeprüft; Windows: Orte an Private Brain nicht gemeldet (nur Android).
- Nicht erneut ausgeben; nächste Fassung 0.9.44 (Code 134).
