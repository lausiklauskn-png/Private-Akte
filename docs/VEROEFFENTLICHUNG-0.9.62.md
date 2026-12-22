# Veröffentlichung 0.9.62 (Code 152) – 22.12.2026

- **Ausgelöst von der Hauptsitzung HS5.**
- **Inhalt (main `ced8754`, PR #269):**
  - Straßen wie „Karl-Marx-Straße 5“, „Alte Straße 5“, „Platz der Republik 1“ gehen auch mitten im Satz nur verdeckt an die KI (Kopieren, Co-Pilot, „Mit großer KI sortieren“, „Stapel prüfen“).
  - „Mit großer KI sortieren“ verdeckt auch Versichertennummern in Gruppen und Kartennummern.
  - Lange Ketten unsichtbarer Zeichen und sehr lange Bindestrich-Wörter halten die App nicht mehr an.
  - Klone unverändert gegenüber 0.9.61.
- **Android:** Lauf 51119841803 („Android-App signiert“, `ced8754`): erster Versuch abgebrochen mit HTTP 429 von Maven Central, einmal neu gestartet, success. Release `v0.9.62`, Update-Server.
  `Private-Akte-Pro-0.9.62.apk`, 314.475.608 Bytes, SHA-256 `b3c5c780ff9797a19d19661a6c462d408e6b7ce90cb522463481b1d0549570d1`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.62 (Code 152), nach dem Hochladen von außen verglichen (Schritt success).
- **Windows:** Lauf 51125362600 („Windows-App“, success im ersten Versuch, `ced8754`).
  `Private-Akte-Pro-Windows-0.9.62-x64-setup.exe`, 121.443.343 Bytes, SHA-256
  `41acac24d518db3093277c82d495e9f00731283a244067a81d40cac7f2b070dd` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
- **Web-App:** über Pages von `main` (Lauf 51119753397, success).
- **Marktplätze:** keine Fassung einzutragen (wie 0.9.61).
- **Geprüft:** HS5 hat beide Dateien anonym nachgeprüft. Hier gegengelesen: Tag und beide Läufe auf `ced8754`, Größen und Digests am Release gleich den Angaben oben.
- **Noch offen in dieser Fassung:**
  - Rufnummern mit Klammern oder Ländervorwahl gehen ohne „Tel.“ davor oft lesbar hinaus („+49 (0) 4321 987654“, 14 von 30 geprüften Schreibweisen), ebenso Straßen und Rufnummern mit Sonder-Leerzeichen
    oder unsichtbaren Zeichen. Behoben in PR #264, kommt mit 0.9.63.
  - Organizer und Private Brain im Rahmen rechnen mit ihrer eigenen Maske: Straßen mitten im Satz bleiben dort lesbar, eine Trennlinie aus 40 Strichen hält „KI beim Schreiben“ in Private Brain rund 10 s an (gemessen an der Maske allein).
- **Grenzen:** am Gerät ungeprüft. Update-Server, Marktplatz-Spiegel und Pages wurden aus dieser Sitzung nicht abgerufen (Netzsperre); die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.63 (Code 153).
