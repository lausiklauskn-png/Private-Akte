# Veröffentlichung 0.9.70 (Code 160) – 26.12.2026

- **Ausgelöst von der Hauptsitzung HS-NEU**, nach deren Angabe auf Klaus' Freigabe vom 25.12.2026, auch für das Portemonnaie.
- **Inhalt (main `2331401`, PR #286, enthält #283, #284 und #287; Baum gleich dem geprüften Stand `5ec50aa`, hier verglichen):** Sicherung nie falsch grün, mit Ziel, Fortschritt und Restzeit, benannt nach der Privaten Akte, fehlende Dateien
  beim Namen; nie zwei Sicherungen zugleich; Notfallschlüssel sofort sichtbar und erneuerbar. Ähnlicher Text allein ist nie mehr „schon da“ (Formularbriefe). Ablegen mit Titel, Balken und „Anhalten“. Suche mit Alltagswörtern, zuerst im passenden
  Bereich. Lange Arbeiten laufen unter Android bei dunklem Bildschirm weiter. Portemonnaie: Einkäufe aus Bons, Kartenzahlungen aus den Mitteilungen der Bank-App (ab Werk aus). Startseite mit gleich großen Bereichen. Android-Paket halbiert.
  Klone: `familienakte` @ `f899907` (2.28.144), `privat-brain-pro` @ `2e4a509` (1.0.81), `datei-organizer` @ `207ffbd` (0.4.61), `workflow-pdf` @ `31bdc01` (1.2.16).
- **Android:** Lauf 51867908383 („Android-App signiert“, success im ersten Versuch, `2331401`). Release `v0.9.70`, Update-Server.
  `Private-Akte-Pro-0.9.70.apk`, 155.522.849 Bytes, SHA-256 `fd9dd2581d127cc176b8eec451755c359d846df3b133ca2294d3577cbaac51d1`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.70 (Code 160), nach dem Hochladen von außen verglichen (im Lauf).
- **Windows:** Lauf 51870456744 („Windows-App“, success im ersten Versuch, `2331401`).
  `Private-Akte-Pro-Windows-0.9.70-x64-setup.exe`, 124.460.935 Bytes, SHA-256
  `58b27d5a6d90d4a952ae86b6e5e8530a87b618e8b8313e0cf4feec9d97eb2e58` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
- **Web-App:** über Pages von `main` (Lauf 51866100561, success).
- **Geprüft:** HS-NEU hat beide Dateien ohne Anmeldung geladen und verglichen und den Stand vor der Ausgabe unabhängig prüfen lassen. Hier gegengelesen: beide Läufe auf `2331401`, Größen und Digests am Release gleich den Angaben oben.
  Vor der Ausgabe alle CI-Jobs auf `5ec50aa` grün (auch Paket, Hintergrund und Handy-Ränder im Emulator), voller Lauf hier 105 von 105; nach dem Zusammenführen die Läufe auf `main` grün.
- **Noch offen in dieser Fassung:**
  - Kartenzahlungen: manche Rückzahlungen, abgelehnten Zahlungen, Freigabefragen und Monatssummen werden noch als Ausgabe gebucht; „Du hast … ausgegeben“ wird nicht erkannt.
  - „Backup einlesen“ nimmt ein vorhandenes Einzel-Backup, auch wenn daneben eine neuere automatische Sicherung liegt. Deren Ordner lässt sich direkt wählen.
  - Ist auf dem Gerät zu wenig Platz, entfällt die neue Kopie dort, die alte bleibt liegen.
  - Datei-Organizer 0.4.61: endet die App kurz nach dem Trennen hart, können Briefe in seiner Liste fehlen. Die Originale bleiben. Behoben in 0.4.62.
- **Grenzen:** am Gerät ungeprüft: Sicherung auf echte Speicher, dunkler Bildschirm, echte Bank-Mitteilungen, Tempo der Suche. Update-Server und Pages wurden aus dieser Sitzung nicht abgerufen; die Angaben dazu stammen aus den Läufen.
- **Für 0.9.71 vorgemerkt, in dieser Reihenfolge:** Klon `datei-organizer` auf 0.4.62; „Backup einlesen“ nimmt die jüngste Sicherung; Filter der Bank-Mitteilungen (`SONST` in `BankMeldungen.java` und `src/haushalt/meldung-filter.ts`, HS-GELD);
  alte Gerätekopie bei vollem Gerät (Kern der Familienakte).
- Nicht erneut ausgeben; nächste Fassung 0.9.71 (Code 161).
