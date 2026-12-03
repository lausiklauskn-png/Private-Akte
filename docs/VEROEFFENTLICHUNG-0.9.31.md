# Veröffentlichung 0.9.31 (Code 121) – 03.12.2026

- **Freigabe:** `CLAUDE.md` (Klaus 03.12.2026): veröffentlichen ohne Klaus' Wort, wenn die Proben grün sind; Auftrag Klaus 03.12. spät
  (Bilder vom Tablet: „beim Klick auf den Button … die Funktion“, „das Verschieben findet nur durch Drag and Drop statt“).
- **Inhalt (PR #179):** Leiste neu – ein Tipp löst immer aus (⋯-Fenster und Leiste, der Tipp-Umschalter aus 0.9.30 ist heraus); hinein und heraus
  nur durch Ziehen; die runden Knöpfe rechts gehören zur Leiste (`pa_leiste_v1.rechts`, ab Werk alle sieben, ab 1000 px), ziehbar ohne langes
  Drücken; jeder Knopf höchstens einmal (Farbpalette nicht mehr doppelt, Tresor springt beim Tipp nicht mehr in die Mitte).
  Dazu auf `main` der Sitzungsbrief `docs/BRIEF_SITZUNG_2026-12-04_KALENDER-EINLESEN-BEIDE-REPOS.md` (PR #180, nur Doku).
- **Proben:** `leiste` 116 (GEGEN=1,3,4,5,6,7 rot), `probe.cjs` 656/0, `akte-0926` 74, `kalender-breit` 26, `copilot` 188, `einrichten` 48,
  `sprache` 44, `eingang-bereich` 5, `handy-dicht` 9, `mikrofon` 19, `android-diktat` 39, `tools-sprache` 6, `mail-neu` 7, `kikern` 233,
  `test-native` 60, `bau:pruefen` und Klone grün; CI grün.
- **Quelle:** Android `main` @ `8587fa8`, Windows `main` @ `84eea58` (gleiche App, dazu nur der Brief).
- **Android:** Lauf „Android-App signiert“ 47213607945 (veroeffentlichen = ja; erster Versuch: Gradle konnte `kotlin-stdlib` nicht laden, ein erneuter
  Lauf), Release `v0.9.31` und Update-Server. `Private-Akte-Pro-0.9.31.apk`, 227.350.488 Bytes, SHA-256
  `fa95059f1870484f069aff2fb7a93fd2fd08206bfb1e18ddf13a88b3c68dd38e` (in der APK nachgesehen: `app.js` trägt 0.9.31 und `leisteRechts`).
- **Windows:** Lauf „Windows-App“ 47217461362 (veroeffentlichen = ja; der erste, 47216968089, wurde vom Push des Briefs auf `main` abgebrochen),
  am Release `v0.9.31`. `Private-Akte-Pro-Windows-0.9.31-x64-setup.exe`, 103.734.000 Bytes, SHA-256
  `edd40fc726b6158284109c5ca19986014c6a4b1f51e7d455ebf9204c13fbe6f1`.
- **Download geprüft:** Beide Dateien ohne Anmeldung geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`.
- Nicht erneut ausgeben; nächste Fassung 0.9.32 (Code 122). Am Gerät ungeprüft.
