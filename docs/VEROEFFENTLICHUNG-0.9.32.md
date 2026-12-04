# Veröffentlichung 0.9.32 (Code 122) – 04.12.2026

- **Freigabe:** Klaus 04.12.2026 („Private Akte kann … online gestellt werden“). Die Sitzung „Kalender einlesen und Doppelte“ (#182) gibt danach 0.9.33 aus.
- **Inhalt (PR #183, #184):** Ein Arbeitsplatz, zwei Fragen – Backup nur mit Speicherwahl in den festen Ordner `Private-Akte-Backup/`, Arbeitsplatz
  (Pro-Tresor, `Family_Projekt_de`) als Backup-Ort abgewiesen, Einlesen vom Speicher (jüngstes Backup), Kalender beim Einlesen nach Kennung (die jüngere
  Änderung zählt), Erklärungen hinter ⓘ, Klon Private Brain Pro @ `8ce6166` (Freigaben nur ungebraucht zurück, Ablage in den Tresor umziehen).
- **Proben:** `ein-arbeitsplatz` 18 (Gegenproben rot), `probe.cjs` 656/0, `akte-0926` 74, `einrichten` 48, `copilot` 188, `test-native` 62; CI grün.
- **Android:** Lauf 47285407622 legte Release `v0.9.32` an, das Hochladen zum Update-Server scheiterte (rrsync: eine andere Übertragung lief gleichzeitig).
  Releases löschen darf die Sitzung nicht → PR #185: steht das Release, holt der Lauf nur den Update-Server mit der APK des Releases nach. Lauf
  47286715819 grün (Update-Server von außen geprüft). `Private-Akte-Pro-0.9.32.apk`, 227.396.486 Bytes, SHA-256
  `1caf7f32403da6a5345275b0e73d7aae436f1de44ce2cfa8a87778e65d88bf40`.
- **Windows:** Lauf 47287255075 (der erste, 47286022600, wurde vom Push auf `main` abgebrochen). `Private-Akte-Pro-Windows-0.9.32-x64-setup.exe`,
  103.752.190 Bytes, SHA-256 `930a2b110e084d47b1af37e07f5674650f1bd666907e7dbb822a37085d971027`.
- **Download geprüft:** beide Dateien ohne Anmeldung geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`.
- Nicht erneut ausgeben; nächste Fassung 0.9.33 (Code 123). Am Gerät ungeprüft.
