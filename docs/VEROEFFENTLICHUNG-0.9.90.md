# Veröffentlichung 0.9.90 (Code 180) – 02.01.2027

- **Gebaut von HS-GELD, unabhängig geprüft, zusammengeführt und ausgelöst von HS-WPP 2**, nach der Familienakte 2.28.167.
- **Inhalt (main und Tag `v0.9.90` auf `9bdaabb3`, PR #318, Baum gleich dem geprüften Stand `ee414aa3`):** auf einem langsamen Gerät wartet die App, statt das erste Verbinden oder einen Eintrag abzubrechen; Gespeichertes steht nie doppelt da, und die Datei einer neuen Unterlage geht dabei nicht verloren;
  eine im Kalender des Geräts kopierte Eintragung wird nicht überschrieben. Klon `familienakte` @ `bb4112bf` (2.28.167, Baum gleich deren main `0749ab98`). Familientermine bleiben aus, sie kommen mit 0.9.91. Der Datenschutztext ist unverändert.
- **Android:** Lauf 53254440157 („Android-App signiert“, success). Release `v0.9.90`. `Private-Akte-Pro-0.9.90.apk`, 114.836.910 Bytes, SHA-256 `25a8c4747ad28f04742dc007d98eb021343fe6cfd55ecf354a856cd1e193e7f1`.
- **Windows:** Lauf 53255282905 („Windows-App“, success). `Private-Akte-Pro-Windows-0.9.90-x64-setup.exe`, 125.657.835 Bytes, SHA-256 `9bb89cc8a036c959dea036ae424e9d0f8f6340ba7a3a89b22cbccfc31eb87884` (unsigniert), nur am GitHub-Release.
- **Geprüft:** beide Dateien von HS-WPP 2 und von HS-GELD vom Release geladen und nachgerechnet, gleich mit den Prüfsummen von GitHub; vor der Ausgabe alle 26 CI-Jobs auf `ee414aa3` grün, 2 übersprungen (Signieren und Veröffentlichen). HS-WPP 2: 46-mal hartes Ende beim Buchen und Ablegen ohne Schaden, Update mit Daten heil.
- **Unterwegs gefunden:** am Stand `36ac8548` konnte dieselbe Buchung zweimal entstehen, wenn nur das Nachlesen nach dem Speichern scheiterte (Fund HS-WPP 2, nie ausgegeben), und im selben Augenblick wurde die Datei einer neuen Unterlage gelöscht, obwohl sie schon im Verzeichnis stand (Fund HS-GELD, nach dem Code auch in 0.9.89, dort nicht nachgestellt).
  Beides im Kern der Familienakte behoben. Am Stand `eeeda792` war ein Job rot: die Gegenprobe hatte den Fehler bemerkt, `gegenprobe.mjs` hielt aber ein Wort im zitierten Satz der App für einen Absturz der Probe. Zitat gekürzt, die App blieb gleich.
- **Update-Server:** `aktuell-android.json` nennt 0.9.90 (Code 180) mit derselben Größe und Prüfsumme, am 02.01.2027 abgerufen. Ob das Fähnchen am Gerät erscheint, ist nicht geprüft.
- **Grenzen:** kein echtes Gerät, kein echter Kalender, nicht der echte Server.
- **Bekannt, für 0.9.91:** lässt sich nach dem Speichern lange nicht nachsehen, ob es angekommen ist, fordert die App zum Nachsehen auf, das Portemonnaie zeigt aber noch den alten Stand.
- Nicht erneut ausgeben; nächste Fassung 0.9.91 (Code 181).
