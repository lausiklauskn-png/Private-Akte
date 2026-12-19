# Veröffentlichung 0.9.51 (Code 141) – 19.12.2026

- **Ausgelöst von der Hauptsitzung HS5** (nicht von der Bausitzung „PA-Organizer“).
- **Inhalt (main `d4c83a2`, PR #240):**
  - Organizer im Rahmen der Akte fragt bei Gehaltsabrechnungen und Rechnungen nicht mehr nach „Person?“, wenn der Empfänger im Anschriftfeld steht
    (`DO_RAHMEN.personImText` mit Abgleich und Gewichten aus der Familienakte).
  - Brief an die Eltern über ein Kind geht an das Kind (`DO_RAHMEN.haushalt`, Anrede aus der Rolle).
  - Anschrift, Nummern und Geburtsdatum verlassen das Hauptfenster nie.
  - Klone `familienakte` @ `e518aee` (2.28.128), `datei-organizer` @ `a3c56f3`.
- **Proben:** `person-im-text` 14, `probe.cjs` 658/0, `test-native` 73, `copilot` 188, `organizer-haken` 16, `-125` 19, `-124` 16, `-text` 11, `-vorgang` 9, `-bestaetigt` 10,
  `eingang-bereich` 5, `stapel-ki` 10, `stapel-pruefen` KURZ 21, `schreiben-sperre` 7; CI auf #240 grün.
- **Android:** Lauf 50472507228 („Android-App signiert“, `veroeffentlichen = ja`, success, `d4c83a2`): Release `v0.9.51`, Update-Server.
  `Private-Akte-Pro-0.9.51.apk`, 313.794.756 Bytes, SHA-256 `cd6869203cb07c840ef5a5250bba8fdfe64a4246226f694be96bdcbfd59c5182`.
- **Windows:** Lauf 50472508665 („Windows-App“, success, `d4c83a2`). `Private-Akte-Pro-Windows-0.9.51-x64-setup.exe`, 120.136.753 Bytes, SHA-256
  `339dd81d498bb375c5254c096b9425e77337399a30e09a2740a4443f04fed726` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Geprüft:** HS5 hat beide Dateien anonym geladen und die SHA-256 verglichen. Hier (Bausitzung „PA-Organizer“) gegengelesen: Größen am Release, `SHA256SUMS`/`SHA256SUMS-windows`
  und beide Läufe auf `d4c83a2`.
- **Grenzen:** am Gerät ungeprüft (Erkennung von Person und Haushalt nur mit erfundenen Briefen geprüft).
- Nicht erneut ausgeben; nächste Fassung 0.9.52 (Code 142).
