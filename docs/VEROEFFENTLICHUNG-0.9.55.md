# Veröffentlichung 0.9.55 (Code 145) – 21.12.2026

- **Ausgelöst von der Hauptsitzung HS5** (nicht von der Bausitzung „PA-Organizer“).
- **Inhalt (main `e3491d9`, PR #249):**
  - Erneute Übergabe aus dem Organizer ohne Doppelte (wie FA #448): Erkennung über Prüfsumme, Name+Größe, Herkunft, Brief desselben Stapels mit ähnlichem Text;
    Treffer aktualisiert die Angaben, von Hand Geändertes bleibt; Meldung „✓ n von m in der Privaten Akte abgelegt. k schon in der Akte – Angaben aktualisiert.“
  - Klone `familienakte` @ `75a19fe` (FA 2.28.132), `datei-organizer` @ `ece7a3b` (DO 0.4.48: halber Stapel nach Neustart, Herkunft je Brief, Absender-Schnitt,
    Gehaltsabrechnungen, Vorschau 60 s, Lesen-Zeile, „Neu auswerten“).
- **Proben:** `npm test`, `organizer-herkunft-0955` 9 (GEGEN=1 → 5 rot), `probe.cjs` 658/0, `copilot` 188, `test-native` 73, `akte-0926` 74, `leiste` 116,
  `stapel-pruefen` KURZ 21, `akte-vorbild-0954` 23, Organizer-Proben, `person-im-text` 15, `stapel-ki` 10, `stift-halten` 5, `schreiben-sperre` 11;
  über den Klon `run-organizer-herkunft-tests` 13, `run-akte-vorbild-tests` 11; CI auf #249 (`bf88c60e`) grün.
- **Android:** Lauf 50698885901 („Android-App signiert“, `veroeffentlichen = ja`, success, `e3491d9`): Release `v0.9.55`, Update-Server.
  `Private-Akte-Pro-0.9.55.apk`, 314.331.332 Bytes, SHA-256 `bc3774525e00a942e6e997f4e096390fc8e49e01939930b9a26a342895aa7190`.
- **Windows:** Lauf 50698887868 („Windows-App“, success, `e3491d9`). `Private-Akte-Pro-Windows-0.9.55-x64-setup.exe`, 120.527.452 Bytes, SHA-256
  `2b080dc5064adb963c7c292c396d1fb4318803a7043bd4e4a2fc85444c251efa` (unsigniert).
- **Web-App:** über Pages von `main`.
- **Geprüft:** HS5 hat beide Dateien anonym geladen und die SHA-256 verglichen. Hier (Bausitzung „PA-Organizer“) gegengelesen: Größen am Release und beide Läufe auf `e3491d9`.
- **Grenzen:** am Gerät ungeprüft.
- Nicht erneut ausgeben; nächste Fassung 0.9.56 (Code 146).
