# Veröffentlichung 0.9.35 (Code 125) – 04.12.2026

- **Freigabe:** Klaus 04.12.2026 über die Abgleich-Sitzung: „die Sitzungen sollen eigenständig mergen“; dazu die feste Regel in `CLAUDE.md`
  (Proben grün → zusammenführen und veröffentlichen).
- **Inhalt (PR #194, main `0ff39fa`):** Kalender-Fehler aus Klaus' Test von 0.9.34 – Glocke aus dem Kasten „Notizen“ (nur das Blatt), Kästen gleich
  groß und auf einer Linie (`seite.css`), Sprung in die Mitte der in sich rollenden Liste (`listeZumZiel` in `src/kalender-seite.tsx`), Stift/Erledigt
  treffen den angetippten Termin: Klon `familienakte` @ `f65c3f2` (Familienakte 2.28.100: Zähler der Kennungen nach Typ, vorhandene Doppel beim Lesen
  getrennt, Tag bleibt, Ansichtswechsel nimmt den Tag mit).
- **Proben:** `kalender-sprung` 15 (GEGEN=1 Stand 0.9.34 → 6 rot; B4 mit altem Kern rot), `kalender-breit` 27, `kalender-eingabe` 19,
  `kalender-tag-stift` 0 falsch, `akte-0926` 74, `ein-arbeitsplatz` 18, `probe.cjs` 656/0, `npm test` (Pin und Bau); CI grün (`55a9b38b`).
- **Android:** Lauf 47370967457: Release `v0.9.35`, Update-Datei unterschrieben und gegen den Schlüssel im Manifest geprüft, auf family-projekt.de
  hochgeladen und von außen geprüft. `Private-Akte-Pro-0.9.35.apk`, 227.412.870 Bytes, SHA-256
  `51e417bf5380f2df55e8665c4a1a95631bbf840c46e8304fd2e37800ec582fb6` (enthält `FASSUNG = '0.9.35'` und den Kalender-Bau @ `f65c3f2`).
- **Windows:** Lauf 47371879301. `Private-Akte-Pro-Windows-0.9.35-x64-setup.exe`, 103.764.053 Bytes, SHA-256
  `16d400d4c93f474f546d86611fe11affea83f37154058acb9477c055e31ac92e`.
- **Web-App:** über Pages von `main`.
- **Download geprüft:** beide Dateien ohne Anmeldung geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`.
- Nicht erneut ausgeben; nächste Fassung 0.9.36 (Code 126). Am Gerät ungeprüft.
