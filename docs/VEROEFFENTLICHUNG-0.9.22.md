# Veröffentlichung 0.9.22 (Code 112) – 02.12.2026

- **Freigabe:** Klaus 02.12.2026: „Du kannst zusammenführen, die Beispiele … sollen weg, kannst veröffentlichen und auf Family Project und
  PWA Toolpoint setzen ins Studio, da wo die Pro-Apps liegen.“
- **Inhalt (Gerätetest 0.9.21 am Tablet):** „Passt vielleicht dem Sinn nach“ öffnet zuerst das Fenster der Unterlage, dort „Lesen ab Seite N“;
  „Modell erkennt …“ endet nach 2 Minuten, dann hört Google; die erfundenen Beispiele hinter „Finden“ (mit „Mappe öffnen“ und „Bearbeiten mit“
  ohne Datei) sind weg (#141).
- **Quelle:** `main` @ `5532784`.
- **Android:** Lauf „Android-App signiert“ 46826739608 (veroeffentlichen = ja; erster Versuch an Maven Central „429 Too Many Requests“
  gescheitert, ein Neustart des Baus grün), Release `v0.9.22` und Update-Server.
  `Private-Akte-Pro-0.9.22.apk`, 227.251.959 Bytes, SHA-256 `b73444cb5ff501a181601adbc07d1d1bf6801a6cdcc0e91d24a1a6fef30d66f7`
  (in der APK nachgesehen: `app.js` trägt 0.9.22).
- **Windows:** Lauf „windows“ 46829377796 (veroeffentlichen = ja), am Release `v0.9.22`.
  `Private-Akte-Pro-Windows-0.9.22-x64-setup.exe`, 103.672.959 Bytes, SHA-256 `28cd65fed9600f3fbd75197eb93fb533aef608afa6569351cf43824be663de21`.
- **Download geprüft:** Beide Dateien ohne Anmeldung geladen, gleich `SHA256SUMS` und `SHA256SUMS-windows`.
- **Märkte:** family-projekt.de und PWA Toolpoint führen „Private Akte Pro“ im Marktplatz Spezial schon (`server/spezial/quellen.json` in
  family-project, Repo `Private-Akte`); der Spiegel holt die neueste Freigabe stündlich von selbst. Die Web-App steht dort als
  `eigen-private-akte` und kommt über Pages mit `main`. In beiden Märkten wurde nichts geändert.
- Nicht erneut ausgeben; nächste Fassung 0.9.23 (Code 113). Am Gerät ungeprüft.
