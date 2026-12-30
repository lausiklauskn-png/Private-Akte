# Veröffentlichung 0.9.81 (Code 171) – 30.12.2026

- **Ausgelöst von der Hauptsitzung HS-GELD** auf Klaus' Dauerauftrag („veröffentlichen, was fertig ist, wenn alle Proben grün sind“), abgestimmt mit HS-WPP und HS-NEU.
- **Inhalt (main `b8be561`, PR #305 mit #307; Inhalt gleich dem geprüften Stand `7113bcf`):** gesichert wird beim Verlassen der App, nie beim Öffnen; Text ändern im Feld wie die Seite, kein falscher Betrag neben ungelesenen Ziffern; Schrift in jedem Zustand lesbar;
  ein zurückgeholter Stand nimmt dem anderen Gerät im Abgleich nichts weg; Einkaufsliste mit Preisen; zwei zugleich gewählte Bon-Fotos bekommen nie dieselbe Nummer (ging bis 0.9.80 selten verloren).
  Klon `familienakte` @ `cef58af` (2.28.152).
- **Android:** Lauf 52764799345 („Android-App signiert“, success). Release `v0.9.81`, Update-Server. `Private-Akte-Pro-0.9.81.apk`, 156.635.987 Bytes, SHA-256 `614c576178acd213e5518843f747812320d1dd7d75b59e337be6b9a032d0e3cb`.
- **Windows:** Lauf 52767654331 („Windows-App“, success). `Private-Akte-Pro-Windows-0.9.81-x64-setup.exe`, 125.402.667 Bytes, SHA-256 `cfe9409a6f224467be301ea54b4cca6ac632775a41dd191ec4d3c9fd31f15a1e` (unsigniert), nur am GitHub-Release.
- **Geprüft:** beide Dateien vom Release geladen und SHA-256 nachgerechnet; vor der Ausgabe alle CI-Jobs auf `7113bcf` grün.
- **Grenzen:** kein echtes Gerät, keine echten Bons. Bei Scans um 100 dpi in Serifenschrift kann neben einem geänderten Betrag selten ein ungelesener Rest stehen bleiben (2 von 108 nachgestellten Fällen).
- Nicht erneut ausgeben; nächste Fassung 0.9.82 (Code 172).
