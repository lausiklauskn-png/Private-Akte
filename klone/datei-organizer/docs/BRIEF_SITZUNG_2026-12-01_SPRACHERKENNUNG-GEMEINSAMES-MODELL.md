# Brief: eigene Spracherkennung auf dem Gerät, ein Modell für alle Pro-Apps

Klaus 30.11.2026: „Alle Apps greifen auf ein Sprachmodell zurück, das im Ordner gespeichert ist, z. B. auf der SD-Karte – nicht für jede App
ein einzelnes.“ Punkt 3 des Sammel-Briefs (`BRIEF_SITZUNG_2026-12-01_SAMMLUNG.md`). Nicht gebaut in der Sitzung vom 30.11.: der
Sitzungsbehälter erreicht weder GitHub-Releases fremder Projekte noch Hugging Face, ein Laufzeit-Baustein ließ sich weder laden noch prüfen.

## Entscheidungen (aus Klaus' Wort abgeleitet)

- **Ort:** im Tresor-Hauptordner (den alle Pro-Apps schon freigegeben haben), Ordner `Modelle/Sprache/<modell>/`, **unverschlüsselt**
  (ein Modell ist nichts Privates) mit `modell.json` (Name, Fassung, Dateien mit SHA-256, Größe, Lizenz). Wer zuerst lädt, legt ab; alle
  anderen prüfen die Prüfsummen und nehmen es. Keine App löscht ein Modell, das eine andere angelegt hat.
- **Laufzeit:** ein Baustein für Android und Windows – sherpa-onnx (Apache-2.0) mit Whisper (int8). Quelle des Bausteins wie beim Tresor:
  in **einer** App gepflegt (Vorschlag Workflow PDF Pro), byte-gleich mit Pin in die anderen.
- **Stufen nach Gerätecheck** (`pro-geraet.js`): klein = Whisper base (~80 MB), **mittel = Whisper small (~250 MB, Tab S6)**, groß = turbo/medium (PC).
  Zahlen geschätzt – im ersten Bau am Gerät messen.
- **Google bleibt wählbar.** Einstellung „Spracherkennung fürs Mikrofon: Google · Auf dem Gerät (Stufe)“. Fehlt das Modell oder ist zu wenig
  Speicher frei: Google, mit Satz.
- **Laden ins Gedächtnis:** beim Start im Hintergrund, wenn genug frei ist; freigeben im Hintergrund/bei Speichermangel.
  Lesen über die SAF-Freigabe ohne Kopie (Dateideskriptor, `/proc/self/fd/N`); geht das am Gerät nicht, einmal in den App-Speicher kopieren.

## Bauschritte

1. Workflow PDF Pro: Gradle-Abhängigkeit/AAR sherpa-onnx in der CI holen (Netz der CI, nicht der Sitzung), Plugin `ProSprache`
   (`erkennen(sprache)` → Text, `modellStand()`), Modellverwaltung im Tresor-Hauptordner, Probe mit einem kurzen erfundenen Tonbeispiel in der CI.
2. Windows: dieselbe Laufzeit als DLL in der Java-Engine.
3. Nachziehen: Datei-Organizer Pro, Private Akte Pro (über ihre Klone), Familienakte Pro; dann Private Brain Pro, BookLedgerPro.
4. Am Tab S6 messen: Ladezeit, Speicher, Erkennung an einem Testsatz.
