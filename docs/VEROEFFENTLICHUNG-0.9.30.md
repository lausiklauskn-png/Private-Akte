# Veröffentlichung 0.9.30 (Code 120) – 03.12.2026

- **Freigabe:** `CLAUDE.md` (Klaus 03.12.2026): veröffentlichen ohne Klaus' Wort, wenn die Proben grün sind; Auftrag Klaus 03.12. abends
  (Bilder vom Tablet: Kalender, „Als Nächstes“, Farbpalette, Leiste; „passe das bitte an und bring das raus“).
- **Inhalt (PR #176):** Kalender breit und im Vollbild (volle Breite, Ansichten links, App-Glocke lesbar, Kästen nebeneinander; im Vollbild steht der
  Kalender ganz, nur die Termine rollen, wenige bleiben flach); „Als Nächstes“ nach Tag und Uhrzeit; Farbpalette als Strichzeichen aus Private Brain Pro;
  ⋯-Fenster: Tipp schaltet in die Leiste und heraus; Leiste: Schieben ohne langes Drücken, Kopie wandert mit; Seitenleiste mit Spracherkennung.
  Enthält den Nachzug des Datei-Organizers aus 0.9.29 (PR #175, zeitgleich in einer anderen Sitzung ausgegeben – darum diese Fassung 0.9.30).
- **Proben:** `probe.cjs` 656/0, `kalender-breit` 26 (GEGEN=1 15 ROT), `akte-0926` 74 (alter Stand: Reihenfolge 2 ROT), `leiste` 113 (GEGEN=4/5/6 rot),
  `copilot` 188, `einrichten` 48, `sprache` 44, `eingang-bereich` 5, `handy-dicht` 9, `test-native` 60; CI grün.
- **Quelle:** `main` @ `755dda0`.
- **Android:** Lauf „Android-App signiert“ 47161834559 (veroeffentlichen = ja; erster Versuch Maven Central 429, ein erneuter Lauf), Release `v0.9.30`
  und Update-Server. `Private-Akte-Pro-0.9.30.apk`, 227.350.488 Bytes, SHA-256 `601ac18cb386968180f445cba48de4a43f8d1296aa49ad29634b4419fb8f8caa`
  (in der APK nachgesehen: `app.js` trägt 0.9.30 und „Antippen: in die Leiste oder heraus“).
- **Windows:** Lauf „Windows-App“ 47166038354 (veroeffentlichen = ja), am Release `v0.9.30`.
  `Private-Akte-Pro-Windows-0.9.30-x64-setup.exe`, 103.737.023 Bytes, SHA-256 `db0886dc36b3d3ab8bfa6527ca1cc9a2c8a0b185eceba83498fdfd307c693b94`.
- **Download geprüft:** Beide Dateien ohne Anmeldung geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`.
- Nicht erneut ausgeben; nächste Fassung 0.9.31 (Code 121). Am Gerät ungeprüft.
