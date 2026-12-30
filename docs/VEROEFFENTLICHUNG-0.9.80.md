# Veröffentlichung 0.9.80 (Code 170) – 30.12.2026

- **Ausgelöst von der Hauptsitzung HS-GELD** auf Klaus' Dauerauftrag („veröffentlichen, was fertig ist, wenn alle Proben grün sind“), abgestimmt mit HS-WPP und HS-NEU.
- **Inhalt (main `d48e730`, PR #304, enthält #302; Baum gleich dem geprüften Stand `595a5c6`, hier verglichen):** Bons als Foto lesen (Papier finden, gerade ziehen, putzen), langer Bon aus mehreren Fotos, Foto wird kleines PDF mit Text,
  Bon auf dem Foto prüfen, mehrere Bons am Stück, Arbeitszeichen in der Kopfzeile, Privat und Firma trennen (ab Werk aus), mehrere Konten und Karten, Monat übergeben, Leergut in der Artikelliste. Fehlt der Akte ein Teil, sagt sie es und holt es auf Tipp zurück;
  eine Sicherung mit weniger Unterlagen ersetzt nie die vollere; „nicht eingesteckt“ nur noch, wenn der Speicher fehlt; ein leeres Gerät nimmt dem anderen im Abgleich nichts mehr weg.
  Klone: `familienakte` @ `233baa7` (2.28.151), `privat-brain-pro` @ `f44ecef`, `datei-organizer` @ `9b1d3be`, `workflow-pdf` @ `31bdc01`.
- **Android:** Lauf 52652742787 („Android-App signiert“, success im ersten Versuch, `d48e730`). Release `v0.9.80`, Update-Server.
  `Private-Akte-Pro-0.9.80.apk`, 156.467.148 Bytes, SHA-256 `6b07b20d5909960206f956c938430503ab13c91af80811bb8ee7c4ed2cf18fd1`.
  `aktuell-android.json` im Lauf: 0.9.80 (Code 170), nach dem Hochladen von außen verglichen (im Lauf).
- **Windows:** Lauf 52653462548 („Windows-App“, success im ersten Versuch, `d48e730`).
  `Private-Akte-Pro-Windows-0.9.80-x64-setup.exe`, 125.191.272 Bytes, SHA-256 `878b06bf9b236222a2b0ebc9ac43b465d7ab1e348b80c0b30acd9f876c19eb84` (unsigniert), nur am GitHub-Release.
- **Web-App:** über Pages von `main` (Lauf 52652732893, success).
- **Geprüft:** beide Dateien hier vom Release geladen, Größe und SHA-256 nachgerechnet. Vor der Ausgabe alle CI-Jobs auf `595a5c6` grün. Die letzten beiden Änderungen davor betrafen nur `tests/` (zu wenig freier Platz auf dem CI-Rechner, gemerkter Ordner, eine unzuverlässige Gegenprobe).
- **Noch offen in dieser Fassung:** wird ein älterer Stand zurückgeholt, der direkt vor der letzten Änderung im Portemonnaie liegt, nimmt der nächste Abgleich diese Änderung auch dem anderen Gerät weg. Behoben für 0.9.81 (PR #305).
- **Grenzen:** kein echtes Gerät, keine echten Bons, nicht über den echten Server geprüft. Der Update-Server wurde aus dieser Sitzung nicht abgerufen; die Angabe stammt aus dem Lauf.
- Nicht erneut ausgeben; nächste Fassung 0.9.81 (Code 171).
