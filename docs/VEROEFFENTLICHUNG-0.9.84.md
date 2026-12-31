# Veröffentlichung 0.9.84 (Code 174) – 31.12.2026

- **Ausgelöst von der Hauptsitzung HS-GELD** auf Klaus' Dauerauftrag („veröffentlichen, was fertig ist, wenn alle Proben grün sind“), unabhängig geprüft und freigegeben von HS-WPP, abgestimmt mit HS-NEU.
- **Inhalt (main `c31b5065`, PR #310; Inhalt gleich dem geprüften Stand `172941cc`):** Nummern des Android-Gerätekalenders bleiben auf ihrem Gerät, Einträge der Familienakte im selben Kalender bleiben unberührt (Fehler in 0.9.83, vor der Ausgabe nachgestellt); Geräte einfach verbinden mit vier Ziffern und einem Code für alles;
  Briefe holen läuft als Hintergrundaufgabe, Haken „Auch über mobile Daten“; Bon: Laden aus der anderen Lesung. Datenschutzerklärung Abschnitt 6 ergänzt, von Klaus freigegeben 31.12.2026. Klon `familienakte` @ `c33521f` (2.28.157, main).
- **Android:** Lauf 52960227364 („Android-App signiert“, success). Release `v0.9.84`, Update-Server. `Private-Akte-Pro-0.9.84.apk`, 156.697.175 Bytes, SHA-256 `b434244b23bbafc968927f9fd66467e218973101cd33b7cfa45fa1b7fd2d86a4`.
- **Windows:** Lauf 52961010873 („Windows-App“, success). `Private-Akte-Pro-Windows-0.9.84-x64-setup.exe`, 125.444.661 Bytes, SHA-256 `254b0b5cab0cac3c5c03052d4df94257f9b37998d67ad768fa119ca368ec7f98` (unsigniert), nur am GitHub-Release.
- **Geprüft:** beide Dateien vom Release geladen und SHA-256 nachgerechnet; vor der Ausgabe alle 22 CI-Jobs grün.
- **Hinweis für Nutzer:** erst alle Geräte aktualisieren, dann Kalender und „Auch Briefe und Dokumente“ einschalten, Gerät für Gerät. Ein Gerät mit 0.9.83 neben einem neuen trägt Fristen doppelt in seinen eigenen Kalender ein.
- **Grenzen:** Kalender, vier Ziffern und Briefe nicht am echten Gerät geprüft, der Gerätekalender war gestellt, das Java-Plugin nur gelesen und gebaut; zwei Geräte am selben Google-Konto ungeprüft; nicht über den echten Server.
- Nicht erneut ausgeben; nächste Fassung 0.9.85 (Code 175).
