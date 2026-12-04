# Veröffentlichung 0.9.33 (Code 123) – 04.12.2026

- **Freigabe:** Klaus 04.12.2026 in der Sitzung „Kalender einlesen, beide Repos“: „Hiermit gebe ich dir die Genehmigung für die Freigabe oder für die
  Veröffentlichung.“ (Reihenfolge: Familienakte 2.28.98, Private Brain Pro 1.0.68, dann die Private Akte; 0.9.32 gab „Ein Arbeitsplatz“ vorher aus.)
- **Inhalt (PR #182):** Klon `familienakte` @ `7ac283f` (2.28.98: keine doppelten Termine beim Holen und beim Backup-Zusammenführen, „Doppelte (n)“
  im Kalender, Farben aus Google und Gerätekalender, Laufanzeige, „Jetzt holen“ nach Löschen, Liste mit Tag-Tipp, Sprung und Ziehgriff, „Ein Arbeitsplatz“),
  Klon `privat-brain-pro` @ `a476511` (1.0.68: doppelte Mails nach Backup einlesen behoben und zusammenlegbar; ProSicherung stürzt nicht mehr ab),
  ⋯ › „Doppelte“ (Unterlagen, Termine, Verweis aufs Postfach), Papierkorb-Karte im Kalender, Laufanzeige beim Backup einlesen,
  `Freigaben.java` in `tools/native/klon-quellen.mjs`.
- **Proben:** `probe.cjs` 658/0, `doppelte` 7 (Gegenprobe rot), `ein-arbeitsplatz` 18, `kalender-breit` 27, `leiste` 116, `akte-0926` 74,
  `einrichten` 48, `copilot` 188, `android-diktat` 39, `test-native` 68; CI grün.
- **Android:** Lauf 47297189562 (Quelle main `c3bf052`): Release `v0.9.33`, Update-Datei unterschrieben und gegen den Schlüssel im Manifest geprüft,
  auf family-projekt.de hochgeladen und von außen geprüft. `Private-Akte-Pro-0.9.33.apk`, 227.412.870 Bytes, SHA-256
  `914d67a858c32b691b9c1e0137149d25e0aba8be1b38a50c1ee1b13aa050f763`.
- **Windows:** Lauf 47297815522. `Private-Akte-Pro-Windows-0.9.33-x64-setup.exe`, 103.763.240 Bytes, SHA-256
  `48f42bcdca26914a340c1206f2174c887dcab13e7976e714b706b1e8efcbfe0c`.
- **Download geprüft:** beide Dateien ohne Anmeldung geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`.
- Nicht erneut ausgeben; nächste Fassung 0.9.34 (Code 124). Am Gerät ungeprüft.
