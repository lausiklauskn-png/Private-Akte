# Veröffentlichung 0.9.89 (Code 179) – 02.01.2027

- **Gebaut von HS-GELD, unabhängig geprüft, zusammengeführt und ausgelöst von HS-WPP 2**, zusammen mit der Familienakte 2.28.166 und Private Brain Pro 1.0.88.
- **Inhalt (main und Tag `v0.9.89` auf `72c621f9`, PR #316, Baum gleich dem geprüften Stand `ad1debc7`):** geholte Termine werden im Kalender des Geräts nur noch geändert, wenn dort noch genau dieser Termin steht, im eigenen Kalender und im Kalender von Private Brain im Rahmen; Video-Handbuch, lädt erst auf Tipp, die Kamera weicht bei wenig Platz ins Einklappmenü aus;
  Web-Fassung ohne Internet öffnet die Seiten im Rahmen wieder; Ladeanzeige des Sprachmodells. Die Familientermine aus dem Titel des PR sind in der Privaten Akte **noch aus**, nur der Kern ist drin.
  Klone `familienakte` @ `58cffc9a` (2.28.166, Baum gleich deren main `addfb724`), `privat-brain-pro` @ `1d8d8a29` (1.0.88, Baum gleich deren main `501cb27`), Video-Baustein Fassung 2 @ Workflow PDF Pro `ee77dd67`. Datenschutztext Abschnitt 6 „Erklärvideos (auf Tipp)“, von Klaus freigegeben 01.01.2027.
- **Android:** Lauf 53225384639 („Android-App signiert“, success). Release `v0.9.89`, Update-Server. `Private-Akte-Pro-0.9.89.apk`, 114.836.910 Bytes, SHA-256 `b2af97e6beabe6835b29d2ccd61fea3754f1b3db0992f1cc76d12022aef4d96f`.
- **Windows:** Lauf 53225991247 („Windows-App“, success). `Private-Akte-Pro-Windows-0.9.89-x64-setup.exe`, 125.655.575 Bytes, SHA-256 `bcf46fe7344ac4164c43e3588e3319a6983fefced461ad17b3cd07ae6259b334` (unsigniert), nur am GitHub-Release.
- **42 MB kleiner als 0.9.88 auf Android, gewollt:** Inhalt beider Dateien verglichen; weg ist nur der eingebaute Film von Private Brain (`private-brain-pro-handbuch.mp4`, 42.109.427 Bytes) mit Vorschaubild und drei kleinen Dateien dazu, an seiner Stelle steht das Video-Handbuch.
- **Geprüft:** beide Dateien von HS-WPP 2 und von HS-GELD ohne Anmeldung vom Release geladen und nachgerechnet, gleich mit den Prüfsummen von GitHub; vor der Ausgabe alle 26 CI-Jobs auf `ad1debc7` grün, 2 übersprungen (Signieren und Veröffentlichen). Der Job `portemonnaie` war am Vorstand `994d3e51` zweimal rot:
  ein Fehler der Probe `frueheres-buch-0983`, die Anfragen beider Geräte zusammen zählte. Berichtigt mit eigener Gegenprobe, die App blieb dabei byte-gleich.
- **Update-Server:** `aktuell-android.json` nennt 0.9.89 (Code 179) mit derselben Größe und Prüfsumme, am 02.01.2027 abgerufen. Ob das Fähnchen am Gerät erscheint, ist nicht geprüft.
- **Erklärvideo:** im Android-Emulator (35 und 36) meldet die echte Videoseite im Rahmen „bereit“, gemessen mit Workflow PDF Pro (Lauf 53219310213), **nicht mit der Privaten Akte**; dort ist die Videoseite in den Proben gestellt.
- **Grenzen:** kein echtes Gerät, kein echter Kalender, nicht der echte Server.
- **Nach der Ausgabe:** am Nachweis war `briefe-0983` einmal rot („antwortet er nicht, steht nichts Grünes da“). Die App zeigte richtig „Der Server wird gefragt …“, weil gerade noch eine Runde lief; die Probe sah nur einmal hin. Sie wartet jetzt das Ende ab, Grünes dazwischen zählt als falsch (GEGEN=7 weiter rot).
- Nicht erneut ausgeben; nächste Fassung 0.9.90 (Code 180).
