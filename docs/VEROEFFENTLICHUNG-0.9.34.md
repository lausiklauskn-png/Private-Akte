# Veröffentlichung 0.9.34 (Code 124) – 04.12.2026

- **Freigabe:** Klaus 04.12.2026 über die Hauptsitzung: „die Sitzungen sollen eigenständig mergen … zusammenführen und veröffentlichen“; dazu die feste
  Regel in `CLAUDE.md` (Proben grün → zusammenführen und veröffentlichen).
- **Inhalt (PR #188):** ein Eingabefenster am Kalender wie in der Familienakte 2.28.99 – Klon `familienakte` @ `61a3e85`, Kern `lib/kalender-eingabe.ts`
  byte-gleich mit Pin (`npm test` prüft), `src/kalender-seite.tsx` auf `NotizFensterHost`/`eingabeOeffnen` umgebaut (Glocke, Blatt, Buch; Knöpfe
  „Notizen“/„Tagebuch“ des Klons im Kalender sichtbar; Chips schalten nur die Art; Tagebuch ohne Schlüsselwort).
- **Proben:** `probe.cjs` 656/0, `kalender-eingabe` 18 (GEGEN=1 Bau von 0.9.33 → 10 rot), Pin-Gegenprobe (ein Byte im Kern → 🔴), `kalender-breit` 27,
  `akte-0926` 74, `leiste` 116, `einrichten` 48, `tools-sprache` 6, `copilot` 188, `doppelte` 7, `ein-arbeitsplatz` 18; CI grün (main `a4c0334`).
- **Android:** Lauf 47323561535: Release `v0.9.34`, Update-Datei unterschrieben und gegen den Schlüssel im Manifest geprüft, auf family-projekt.de
  hochgeladen und von außen geprüft. `Private-Akte-Pro-0.9.34.apk`, 227.412.870 Bytes, SHA-256
  `54b113b4531a82cdebe9d9a1beb08ca6ae866fc4dffb43d21926d51ba25b4776` (enthält `FASSUNG = '0.9.34'` und das neue Fenster).
- **Windows:** Lauf 47324344630. `Private-Akte-Pro-Windows-0.9.34-x64-setup.exe`, 103.759.050 Bytes, SHA-256
  `5ea083232057003017ae5472679635b889ac08d18e92adde8abf9e6535dfaf21`.
- **Web-App:** über Pages von `main`.
- **Download geprüft:** beide Dateien ohne Anmeldung geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`.
- Nicht erneut ausgeben; nächste Fassung 0.9.35 (Code 125). Am Gerät ungeprüft.
