# Abschlussbrief 02.12.2026 – Einrichten-Leiste, Co-Pilot-Mikrofon, Spracheingabe „Android“, KI-Kern mit Pin

## Erledigt

| Was | Wo | Stand |
| --- | --- | --- |
| Einrichten-Leiste über dem Suchfeld (rot/grün/grau, Tipp → Einstellungen) | Private Akte | **0.9.23 veröffentlicht** (Android, Windows), Nachweis `docs/VEROEFFENTLICHUNG-0.9.23.md` |
| Co-Pilot: Mikrofon hörte nie zu (`start()` ohne Text) · Eingabezeile nicht mehr abgeschnitten (geteilter Bildschirm) | Private Akte | auf `main` (#147), **nicht ausgegeben** |
| Whisper: Zeitgrenze 2 min beim Erkennen, dann hört das System | Private Brain Pro | #186 |
| Bedeutungsmodell Mittel/Groß aus der gemeinsamen Ablage | Private Brain Pro | #186 |
| Spracheingabe „Android“ ohne Fenster (Plugin AndroidDiktat byte-gleich aus dem Familienbüro, mit Pin), ein Mikrofon in der Leiste beim Mail-Schreiben, Wahl über das ✦-Fenster | Private Brain Pro | #186 |
| Plan „ein KI-Kern mit Pin“ (Quelle Familienakte, umziehbar), von der Sitzung Familienakte berichtigt | Private Akte `docs/PLAN_2026-12-02_KI-KERN-MIT-PIN.md` | auf `main` (#147) |
| Hinweis für das Familienbüro: Quelle des KI-Kerns, Startauftrag | Familienbüro `docs/HINWEIS_KI-KERN-QUELLE_2026-12-02.md` | #42 |

Geprüft: die Zeilen aus dem Familienbüro zu Maske und Sprachkern stimmen; der Klon `familienakte` in der Akte steht auf einem älteren
Stand als der Pin der Maske im Familienbüro (ohne enge Maske #279).

## Nicht am Gerät gemessen

Co-Pilot-Mikrofon und Fensterlage (0.9.24), „Android“ ohne Fenster in Private Brain Pro, Mikrofon in der Mail-Leiste, Bluetooth-Mikrofon.

## Offen (in dieser Reihenfolge)

1. **Klon `privat-brain-pro` in der Akte nachziehen** (`node tools/klon-nachziehen.mjs privat-brain-pro --quelle ../Privat-Brain-Pro`, danach
   `--pruefen`). Damit bekommt die Akte Whisper-Zeitgrenze, Mikrofon beim Mail-Schreiben und das Plugin AndroidDiktat (die MainActivity der
   Akte erbt es). `tools/native/klon-quellen.mjs` prüfen, ob `AndroidDiktatPlugin.java` mitkommt; Manifest der Akte: Abfrage
   `android.speech.RecognitionService` ergänzen (sonst sieht Android ab 11 keinen Erkennungsdienst).
2. **Hülle der Akte** (`sprache.js`): dieselbe Weiche wie in Private Brain Pro (`pb_sprache_v1.weg` = `android`), Suche, Kalender-Notizen und
   Co-Pilot. Eine Wahl für beide Apps (gleicher Schlüssel).
3. Familienbüro #41 (Fassung 0.1.7) zusammenführen lassen, danach in Private Brain Pro `node tools/native/diktat-nachziehen.mjs --quelle ../Familienbuero-Pro` (Inhalt gleich, neuer Commit).
4. Klon `familienakte` nachziehen (enge Maske #279).
5. KI-Kern mit Pin nach dem Plan (zuerst die Familienakte: `anbieter.ts`, Trennung gemeinsam/App-Teil).
6. Ausgabe Private Akte 0.9.24 (Code 114) und Private Brain Pro 1.0.66 – nur auf Klaus' Wort.

**Achtung Doppelname:** Die Familienakte meldet AndroidDiktat seit 2.28.93 selbst an und lässt aus der geerbten MainActivity von Private
Brain Pro nur ProMail/ProLinks zu. Ändert sich dieser Filter, wäre „AndroidDiktat“ zweimal angemeldet.

## Startauftrag

```
Repo Private-Akte. Lies CLAUDE.md und docs/BRIEF_ABSCHLUSS_2026-12-02_EINRICHTEN-COPILOT-SPRACHE.md.
Zieh den Klon privat-brain-pro nach (Stand main nach PR #186), prüfe, dass AndroidDiktatPlugin.java in den Android-Bau der Akte kommt,
ergänze im Manifest der Akte die Abfrage android.speech.RecognitionService. Gib sprache.js dieselbe Weiche Google · Android · Auf dem Gerät
(pb_sprache_v1, ab Werk Android in der App). Proben mit Gegenprobe (test-native, tests/sprache.cjs, tests/copilot-mikro.cjs).
Nichts ausgeben ohne Klaus' Wort.
```
