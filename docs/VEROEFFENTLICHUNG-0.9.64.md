# Veröffentlichung 0.9.64 (Code 154) – 23.12.2026

- **Ausgelöst von der Hauptsitzung HS5.**
- **Inhalt (main `a89922d`, PR #271):**
  - „Mit KI übersetzen“ in Workflow PDF schickt nur Verdecktes hinaus; fremdsprachige Texte sind vorerst gesperrt. Ohne die Maske startet Workflow PDF in der Akte nicht. „Mit Chrome übersetzen“, „Mit KI erkennen“ und ChatGPT gibt es dort nicht.
  - PDFs mit geschriebenen und eingescannten Seiten werden Seite für Seite gelesen; „Text lesen (n)“ für Unterlagen, die schon in der Akte liegen; Sprache von Hand (Deutsch, Englisch, Russisch); Frist von 90 s je Seite.
  - Namen hinter „Absender:“, „Von:“, „Name:“, Namen in Dateinamen und Rufnummern hinter einem Datum oder vor einem Betrag gehen nur verdeckt an die KI.
  - Mikrofon: ein früher Stopp gilt. Datei-Organizer 0.4.54: bearbeitete Fassung und Original kommen beide in die Akte.
  - Klone: `familienakte` @ `dba6a8c`, `datei-organizer` @ `cce30a9`, `workflow-pdf` @ `d5f6c62`, `privat-brain-pro` @ `008a3d7`, `sage-protokol` @ `3dd85dd`; Bausteine aus Workflow PDF Pro @ `6f9e518`.
- **Android:** Lauf 51242081043 („Android-App signiert“, success im ersten Versuch, `a89922d`). Release `v0.9.64`, Update-Server.
  `Private-Akte-Pro-0.9.64.apk`, 314.672.795 Bytes, SHA-256 `0f0a4406a64b269a82a6d3ab8f1b70e65e1ee20eed58356851ca746949ec21db`,
  Zertifikat `836dea06…bf30`. `aktuell-android.json` im Lauf: 0.9.64 (Code 154), nach dem Hochladen von außen verglichen (Schritt success).
- **Windows:** Lauf 51243862186 („Windows-App“, success im ersten Versuch, `a89922d`).
  `Private-Akte-Pro-Windows-0.9.64-x64-setup.exe`, 121.935.546 Bytes, SHA-256
  `890b58ee12609723e5c5eb5f788dd42e5567e31f6180aa8106744a063292e23f` (unsigniert), nur am GitHub-Release (kein Server-Schritt).
- **Web-App:** über Pages von `main` (Lauf 51242070792, success).
- **Geprüft:** beide Läufe auf `a89922d`; Digests am Release gleich den Einträgen in `SHA256SUMS` und `SHA256SUMS-windows`. HS5 hat beide Dateien ohne Anmeldung heruntergeladen und nachgerechnet: Größe und SHA-256 stimmen mit den Angaben oben überein.
- **Noch offen in dieser Fassung:**
  - Rufnummern ohne „Tel.“ davor bleiben in manchen Umgebungen lesbar, vor allem am Satzende hinter Komma, Strich, Zahl oder Datum („Anna, 0171 9876543.“) und ohne Leerzeichen („Handy-0171 …“, „melden,0431 …“). Behoben mit 0.9.65.
  - Fremdsprachen: Die Maske ist für Deutsch gemacht; im Co-Piloten, beim Kopieren und Sortieren fremdsprachiger Texte können Angaben lesbar bleiben. Die Rückfrage davor kommt später.
  - Organizer und „KI beim Schreiben“ in Private Brain rechnen im Rahmen mit ihrer eigenen Maske und haben die Regeln der Hülle nicht.
- **Grenzen:** am Gerät ungeprüft. Update-Server und Pages wurden aus dieser Sitzung nicht abgerufen; die Angaben dazu stammen aus den Läufen.
- Nicht erneut ausgeben; nächste Fassung 0.9.65 (Code 155).
