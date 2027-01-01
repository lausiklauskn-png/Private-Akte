# Veröffentlichung 0.9.86 (Code 176) – 31.12.2026

- **Ausgelöst von der Hauptsitzung HS-GELD** auf Klaus' Auftrag („Ich warte auf eine neue Veröffentlichung“, über HS-NEU) und Dauerauftrag („veröffentlichen, was fertig ist, wenn alle Proben grün sind“), unabhängig geprüft und freigegeben von HS-WPP.
- **Inhalt (main `41a431bc`, PR #312, Baum gleich dem geprüften Stand `dc7fad43`):** Schriftgröße „A··A“ 85 bis 150 Prozent, die Schrift folgt nicht mehr der Systemschrift; Kalender mit vier flachen Zeilen über die volle Breite; Abgleich der Briefe hält ohne WLAN an, „Alles hingelegt, das andere Gerät holt es noch.“
  Klon `familienakte` @ `4530dab` (2.28.161, Zweigstand, von HS-WPP geprüft; main unterscheidet sich danach nur in `lib/fassungen.ts` und einem Prüfskript, beides benutzt die Akte nicht). Kein neuer Datenschutztext.
- **Android:** Lauf 53037374213 („Android-App signiert“, success im zweiten Versuch; der erste scheiterte beim Anlegen des Release an HTTP 500 von GitHub). Release `v0.9.86`, Update-Server. `Private-Akte-Pro-0.9.86.apk`, 156.713.719 Bytes, SHA-256 `442dd3ba9d6d98eea0cf87121d7b7afcf3a0cd47307fe5300f200e9e9396f1aa`.
- **Windows:** Lauf 53038570700 („Windows-App“, success). `Private-Akte-Pro-Windows-0.9.86-x64-setup.exe`, 125.400.023 Bytes, SHA-256 `ee2d4dfd1393f6fa6be2f2dd581b44c6cd61f100c07bd63141aa3eee33d1b21e` (unsigniert), nur am GitHub-Release.
- **Geprüft:** beide Dateien vom Release geladen und SHA-256 nachgerechnet; vor der Ausgabe alle CI-Jobs grün.
- **Grenzen:** kein echtes Gerät; ab 125 Prozent am schmalen Handy vier enge Stellen (behoben für 0.9.87).
- Nicht erneut ausgeben; nächste Fassung 0.9.87 (Code 177).
