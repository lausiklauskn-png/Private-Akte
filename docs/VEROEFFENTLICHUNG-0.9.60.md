# Veröffentlichung 0.9.60 (Code 150) – 22.12.2026

- **Ausgelöst von der Hauptsitzung HS5.**
- **Inhalt (main `e8b2852`, PR #265):**
  - Masken-Korrekturen: unsichtbare Zeichen, besondere Leerzeichen und Striche, Doppelnamen, sicheres Kürzen, Personen beim Sortieren.
  - Prüfung auf versteckte Anweisungen; configChanges vollständig.
  - Klone `familienakte` @ `ca42808` (2.28.136), `datei-organizer` @ `a7eaa13` (0.4.51).
- **Android:** Lauf 51069704934 („Android-App signiert“, success, `e8b2852`): Release `v0.9.60`, Update-Server.
  `Private-Akte-Pro-0.9.60.apk`, 314.426.456 Bytes, SHA-256 `43ae924caed6ee86d5bc8d751541ad34800b7f7cf9413b5bab3025585c973bb9`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.60 (Code 150), Schritt „auf family-projekt.de hochladen und von außen prüfen“ success.
  Der Auftrag `probe` im Lauf wurde übersprungen.
- **Windows:** Lauf 51069708658 („Windows-App“, `e8b2852`). Erster Versuch rot (laut HS5 fehlte das Release `v0.9.60` noch, weil Windows vor Android fertig war),
  zweiter Versuch success. `Private-Akte-Pro-Windows-0.9.60-x64-setup.exe`, 121.444.746 Bytes, SHA-256
  `c87622a62e213465f170b86e1c0c97da990e265fef1ded7df0fd7ead68d4924b` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
- **Web-App:** über Pages von `main` (Lauf 51069637187, success).
- **Marktplätze:** keine Fassung einzutragen. Marktplatz Spezial spiegelt das Release selbst (family-project `server/spezial`), die Einträge in PWA Toolpoint und
  family-projekt.de tragen keine Nummer.
- **Geprüft:** HS5 hat beide Dateien anonym geladen und mit `SHA256SUMS` verglichen. Hier gegengelesen: Größen und Digests am Release, beide Läufe auf `e8b2852`.
- **Grenzen:** am Gerät ungeprüft. Update-Server, Marktplatz-Spiegel und Pages wurden aus dieser Sitzung nicht abgerufen (Netzsperre); die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.61 (Code 151).
