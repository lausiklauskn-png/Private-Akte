# Veröffentlichung 0.9.69 (Code 159) – 24.12.2026

- **Ausgelöst von der Sitzung HS-WPP** (Workflow PDF Pro), nach deren Angabe auf Klaus' Wort vom 24.12.2026.
- **Inhalt (main `60a45a8`, PR #282, enthält #281; Inhalt gleich dem geprüften Stand `6cac149`, hier verglichen):** Haushaltsbuch im Portemonnaie; Übergabe aus dem Organizer legt nicht mehr aus jeder Überschrift eine Akte an; schneller bei vielen
  Unterlagen, Arbeitszeichen; Pro-Tresor nennt Ort, schon Übernommenes und Unlesbares, „Briefe aus der Familienakte holen“ einmal aus einem zweiten Tresor; Termine aus dem Kalender sind vorbei statt überfällig, ein unterbrochener Haken wird
  nachgetragen; eine Person mit und ohne zweiten Vornamen bleibt eine Person.
  Klone: `datei-organizer` @ `207ffbd` (0.4.61), `familienakte` @ `f28efe3` (2.28.143, Inhalt gleich deren main `53deae6`, hier verglichen; der Pin nennt ab diesem Nachweis den main-Stand), `workflow-pdf` @ `31bdc01` (1.2.16), `privat-brain-pro` @ `008a3d7`.
- **Android:** Lauf 51682795417 („Android-App signiert“, success im ersten Versuch, `60a45a8`). Release `v0.9.69`, Update-Server.
  `Private-Akte-Pro-0.9.69.apk`, 322.599.163 Bytes, SHA-256 `cccf132b8e84c1499102daffa0c4aaacafd333e51d4b73337cb4cd85adaad857`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.69 (Code 159), nach dem Hochladen von außen verglichen (im Lauf).
- **Windows:** Lauf 51683449921 („Windows-App“, success im ersten Versuch, `60a45a8`).
  `Private-Akte-Pro-Windows-0.9.69-x64-setup.exe`, 123.998.602 Bytes, SHA-256
  `0bc30dfd4627727df5e7af6600dd24984bf7760aac026e3754431edf93cf6317` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
  Der gewöhnliche Lauf nach dem Zusammenführen (51682788827) steht auf „abgebrochen“, abgelöst durch den Ausgabelauf.
- **Web-App:** über Pages von `main` (Lauf 51682787078, success).
- **Marktplätze:** keine Fassung einzutragen (wie 0.9.60).
- **Geprüft:** HS-WPP hat beide Dateien ohne Anmeldung geladen und verglichen. Hier gegengelesen: beide Läufe auf `60a45a8`, Größen und Digests am Release gleich den Angaben oben. Vor der Ausgabe alle CI-Jobs auf `6cac149` grün, voller Lauf hier 92 von 93.
- **Noch offen in dieser Fassung:**
  - `sicherung-0939` brach im vollen Lauf einmal ab, weil sich die Seite neu lud; 78 Wiederholungen grün, Ursache nicht gefunden (für 0.9.70 vorgemerkt).
  - Der Weg zum zweiten Tresor (Ordnerwahl, Passwort) ist mit dem echten Tresor-Paket in Java und mit gestelltem Gerätezugriff geprüft, der Android-Dialog selbst nie bedient.
  - Speichern dauert bei 600 Unterlagen gebremst gut 4 s (sicheres Schreiben und Zurücklesen im Kern), die Seite bleibt bedienbar.
  - Eine schon bestehende doppelte Person legt die Akte nicht von selbst zusammen; das geht am Stift der Person.
  - Private Brain Pro 1.0.78 ist nicht enthalten. Aus 0.9.68 weiter offen: Weitergeben AN Familienakte und Private Brain schreibt das Verzeichnis je Datei neu.
- **Grenzen:** am Gerät ungeprüft, Tempo am Tablet ungemessen. Update-Server und Pages wurden aus dieser Sitzung nicht abgerufen; die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.70 (Code 160).
