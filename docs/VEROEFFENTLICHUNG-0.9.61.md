# Veröffentlichung 0.9.61 (Code 151) – 22.12.2026

- **Ausgelöst von der Hauptsitzung HS5.**
- **Inhalt (main `8a83818`, PR #267):**
  - „Mit großer KI sortieren“ verdeckt Tabellen mit Namen und Geburtsdaten, IBAN mit doppelten Leerzeichen und Versichertennummern.
  - Maske der Hülle: einzelner Teil eines Doppelnamens, unsichtbares Zeichen zwischen zwei Namen, Rückweg mit den eigenen Zeichen des Textes.
  - Der Organizer im Rahmen kennt die Personen der Akte. „Was kann die Private Akte?“ zeigt Umlaute wieder richtig.
  - Klone `familienakte` @ `e86aa65` (2.28.136), `datei-organizer` @ `4a32b20` (0.4.52).
- **Android:** Lauf 51100099330 („Android-App signiert“, success, `8a83818`): Release `v0.9.61`, Update-Server.
  `Private-Akte-Pro-0.9.61.apk`, 314.463.320 Bytes, SHA-256 `9be6a74f858e9dbff6a583dd4959df0c65d6cb5ff5999d793cda1d12529e96d7`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.61 (Code 151), nach dem Hochladen von außen verglichen (Schritt success).
- **Windows:** Lauf 51101334929 („Windows-App“, success im ersten Versuch, `8a83818`).
  `Private-Akte-Pro-Windows-0.9.61-x64-setup.exe`, 121.433.781 Bytes, SHA-256
  `6e9e1545ec7543c43dc1b368185006d1b7d49a81fb731bc02f4084cf566ce86a` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
- **Web-App:** über Pages von `main` (Lauf 51100069808, success).
- **Marktplätze:** keine Fassung einzutragen (wie 0.9.60).
- **Geprüft:** HS5 hat beide Dateien anonym nachgeprüft. Hier gegengelesen: Tag und beide Läufe auf `8a83818`, Größen und Digests am Release gleich den Angaben oben.
- **Noch offen in dieser Fassung:** Der Organizer im Rahmen rechnet mit seiner eigenen Maske. Beim Kopieren kann ein Name lesbar bleiben, wenn von einem Doppelnamen nur ein Teil dasteht oder zwei Namen nur ein
  unsichtbares Zeichen trennt. Das steht so in „Was kann die Private Akte?“ und kommt mit 0.9.62.
- **Grenzen:** am Gerät ungeprüft. Update-Server, Marktplatz-Spiegel und Pages wurden aus dieser Sitzung nicht abgerufen (Netzsperre); die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.62 (Code 152).
