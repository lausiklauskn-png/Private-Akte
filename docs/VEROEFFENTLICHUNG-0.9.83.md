# Veröffentlichung 0.9.83 (Code 173) – 30.12.2026

- **Ausgelöst von der Hauptsitzung HS-GELD** auf Klaus' Dauerauftrag („veröffentlichen, was fertig ist, wenn alle Proben grün sind“), unabhängig geprüft und freigegeben von HS-WPP, abgestimmt mit HS-NEU.
- **Inhalt (main `26eb8078`, PR #309; Inhalt gleich dem geprüften Stand `6def664d`):** Briefe und Dokumente über den Server (ab Werk aus); Fragen ans Portemonnaie; Verbinden ersetzt kein Haushaltsbuch ohne Frage, das alte lässt sich zurückholen;
  Einheiten auf der Einkaufsliste. Datenschutzerklärung ergänzt, von Klaus freigegeben. Klon `familienakte` @ `5987a11` (2.28.155, main).
- **Android:** Lauf 52853450601 („Android-App signiert“, success). Release `v0.9.83`, Update-Server. `Private-Akte-Pro-0.9.83.apk`, 156.684.887 Bytes, SHA-256 `ef2aab2687edd3a5bbdd2b4f02178c071347b6a7ca23483f52a4bfc583c58c95`.
- **Windows:** Lauf 52854281300 („Windows-App“, success). `Private-Akte-Pro-Windows-0.9.83-x64-setup.exe`, 125.438.204 Bytes, SHA-256 `e521f27beefe555170ba9f33c4017b24bf170d9dd05f621311aa3ae8cbbf4a3b` (unsigniert), nur am GitHub-Release.
- **Geprüft:** beide Dateien vom Release geladen und SHA-256 nachgerechnet; vor der Ausgabe alle 20 CI-Jobs grün. Ein Lauf davor war rot (`zurueckgeholt-0981`): die Probe wartete auf eine schon laufende Abgleichrunde; nachgestellt, nichts ging verloren, nur die Probe geändert.
- **Grenzen:** Briefe und Dokumente nicht am echten Gerät, nicht über den echten Server, große Mengen ungemessen. Eine Änderung, die noch in keiner Runde steckte, geht verloren, wenn das Register danach verloren geht und genau dieser Stand zurückgeholt wird.
- Nicht erneut ausgeben; nächste Fassung 0.9.84 (Code 174).
