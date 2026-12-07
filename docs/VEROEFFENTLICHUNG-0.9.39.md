# Veröffentlichung 0.9.39 (Code 129) – 07.12.2026

- **Freigabe:** Freibrief Klaus 07.12.2026 (Bausitzung: bauen, prüfen, zusammenführen, veröffentlichen ohne Rückfrage) und die feste Regel in `CLAUDE.md`.
- **Inhalt (main `491be31`, PR #207):** Sicherung aus Klaus' Bildern (Brief Meine-Familienakte `BRIEF_SITZUNG_2026-12-08_EINGANG-UEBERNOMMEN-FEHLER.md`,
  Teil 2): Notfallblatt mit heutigem Datum, kein Backup im Backup, offenes ⓘ bricht die Karte nicht, „nicht erreichbar“ älterer Fassungen als Hinweis,
  „Anderen Speicher wählen“ ohne neues Passwort. Punkt 6 (Ordner `Familienakte_Backup`) nicht gebaut – Grenze im Klon.
- **Proben:** `tests/sicherung-0939.cjs` 17 (GEGEN=1…5 je rot) und die übrigen laut PR #207; CI auf dem PR grün (klone, build, engine, windows, android, probe).
- **Android:** Lauf 47847513857: Release `v0.9.39`, Update-Server (`aktuell-android.json` 0.9.39, Code 129, laut Lauf). `Private-Akte-Pro-0.9.39.apk`,
  227.676.321 Bytes, SHA-256 `73a26d205ec791db47ab46318a6e9cf66f5097e8134d9efa036665f6d2d48382`.
- **Windows:** Lauf 47848500001. `Private-Akte-Pro-Windows-0.9.39-x64-setup.exe`, 104.538.395 Bytes, SHA-256
  `7a790aa5d36b149f96a372fcd18d4a055e3f1d175b45fc9018bd78a030aea930` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Download geprüft:** beide Dateien ohne Anmeldung von GitHub geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`. Den Update-Server
  (family-projekt.de) erreicht diese Sitzung nicht – dort nur laut Lauf.
- Nicht erneut ausgeben; nächste Fassung 0.9.40 (Code 130). Am Gerät ungeprüft.
