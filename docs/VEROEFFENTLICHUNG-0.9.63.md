# Veröffentlichung 0.9.63 (Code 153) – 22.12.2026

- **Ausgelöst von der Hauptsitzung HS5.**
- **Inhalt (main `7604711`, PR #264):**
  - „Weg ist weg“: entfernte Seiten, ausradierte Notizen und alte Formularinhalte stehen nicht mehr unsichtbar in gespeicherten PDFs; früher Gespeichertes geht beim Hinausgeben als gereinigte Kopie, nie Geändertes Byte für Byte.
  - Rufnummern ohne „Tel.“ davor, Angaben mit Sonder-Leerzeichen und Nachnamen in Großbuchstaben hinter dem Vornamen gehen nur verdeckt an die KI (Kopieren, Co-Pilot, „Mit großer KI sortieren“, „Stapel prüfen“).
  - Kalender: Abgehaktes kommt nach dem Holen nicht wieder, jede Folge einer Serie ist ein eigener Termin, „Jetzt entscheiden“ bei beidseitig geänderten Terminen; Google behält Ort und Beschreibung.
  - Markierungen werden nach einem Abbruch der App nachgetragen. Handy-Ränder über den gemeinsamen Weg aller Pro-Apps. KI-Richter im Mycel-Netz aus.
  - Klone: `familienakte` @ `dba6a8c`, `datei-organizer` @ `b547ab3`, `workflow-pdf` @ `39dc2de`, `privat-brain-pro` @ `008a3d7`, `sage-protokol` @ `3dd85dd`; Bausteine aus Workflow PDF Pro @ `6f9e518`.
- **Android:** Lauf 51165213422 („Android-App signiert“, success im ersten Versuch, `7604711`). Release `v0.9.63`, Update-Server.
  `Private-Akte-Pro-0.9.63.apk`, 314.549.505 Bytes, SHA-256 `85fe6dcad9f631a41cfe19a795416119acb64557edd0998b1eb3fd05b4e4f4d2`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.63 (Code 153), nach dem Hochladen von außen verglichen (Schritt success).
- **Windows:** Lauf 51166581487 („Windows-App“, success im ersten Versuch, `7604711`).
  `Private-Akte-Pro-Windows-0.9.63-x64-setup.exe`, 121.567.040 Bytes, SHA-256
  `f3b31ac6aea8ab56e1e223a67d1e646aaba3f722988efed26a6474a4af59542e` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
- **Web-App:** über Pages von `main` (Lauf 51165214731, success).
- **Marktplätze:** keine Fassung einzutragen (wie 0.9.62).
- **Geprüft:** HS5 hat beide Dateien anonym nachgeprüft. Hier gegengelesen: beide Läufe auf `7604711`, Größen und Digests am Release gleich den Angaben oben.
- **Noch offen in dieser Fassung:**
  - Fremdsprachen: Die Maske ist für Deutsch gemacht. Von je 15 erfundenen Sätzen blieben Angaben lesbar: russisch 13 (Co-Pilot, Kopieren) und 6 („Mit großer KI sortieren“), englisch je 5. Rückfrage vor der KI geplant mit 0.9.64.
  - Organizer im Rahmen (eigene Maske): Rufnummern wie „04321 / 98 76 54“ und Nachnamen in Großbuchstaben können lesbar bleiben, 25-mal „Ab-“ hält ihn rund 14 s an.
  - „KI beim Schreiben“ in Private Brain (eigene Maske): Straßen mitten im Satz, Rufnummern ohne „Tel.“ und Nachnamen in Großbuchstaben bleiben lesbar, eine Linie aus 40 Strichen hält rund 10 s an (gemessen an der Maske allein).
- **Grenzen:** am Gerät ungeprüft. Update-Server und Pages wurden aus dieser Sitzung nicht abgerufen (Netzsperre); die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.64 (Code 154).
