# Abschluss „Ein Arbeitsplatz, zwei Fragen“ – Datei-Organizer (03.12.2026, Welle A)

Auftrag: Sitzungskette Klaus 03.12.2026 (`Privat-Brain-Pro/docs/KETTE_2026-12-03_EIN-ARBEITSPLATZ.md`). Keine Fassung erhöht, nichts veröffentlicht.

## Gebaut

| Punkt | Stand |
|---|---|
| Arbeitsplatz im Tresor | Speicher wählen → `Datei-Organizer-Arbeit/` im Pro-Tresor (am Inhalt gefunden) bzw. in `Family_Projekt_de/` (Android, Windows) |
| „In den Tresor umziehen“ | kopieren, jede Datei prüfen, erst dann umstellen; alter Ordner bleibt; belegtes Ziel wird nicht überschrieben |
| Backup | nur Speicher wählen → fester Ordner `Datei-Organizer-Backup/` (Android, Windows, Browser); Hinweis bei gleichem Datenträger |
| Einlesen ohne Doppelungen | `standZusammen`: feste Kennung (SHA-256/Pfad, Korrektur-Kennung), nur ergänzen |
| Fehler aus Private Brain Pro 1.0.67 | gefunden: `ModellAblagePlugin` gab die alte Ablage-Freigabe zurück, ohne zu prüfen, ob Arbeitsordner/Backup/Tresor/Merkliste dieselbe Adresse nutzen; die Merkliste prüfte die Modellablage nicht. Behoben mit `Freigaben.inGebrauch` |
| ⓘ | `Info` zeigt das i im Kreis; Erklärtexte hinter ⓘ |
| PWA (Basic) | Backup-Ordner, Einspielen ohne Doppelungen, ⓘ (Arbeitsplatz/Tresor gibt es in Basic nicht) |

## Bedarf an anderen Repos (byte-gleiche Bausteine, hier nicht geändert)

1. **Tresor-Paket (Quelle Workflow-PDF-Pro), `Hauptordner.suchen`:** ein Ordner `Family_Projekt_de` ohne `tresorordner.json`, in dem nur
   App-Ordner liegen (hier `Datei-Organizer-Arbeit`), ergibt heute `ANLEGEN_DARIN` – eine Tresor-App würde den Tresor darin verschachteln.
   Vorschlag: einen Ordner mit dem festen Namen (bzw. nur mit bekannten App-Ordnern) als `ANLEGEN_HIER` werten. Außerdem heißt der
   Vorschlag dort `Family-Projekt`, Klaus' Tresor `Family_Projekt_de`.
2. **ModellAblage-Vorlage (Quelle Mein-Mixarium `paket/android/ModellAblagePlugin.java.vorlage`):** gibt die alte Freigabe beim Ablagewechsel
   ohne Rückfrage zurück. Hier lokal ergänzt (`Freigaben.inGebrauch`); die Vorlage braucht eine Stelle dafür, sonst trägt jede App den Fehler.
3. **Sicherungskern (Quelle Meine-Familienakte):** nichts Neues; der Brief `docs/BRIEF_AN_FAMILIENAKTE_2026-12-03_SICHERUNG-PARAMETER.md` gilt weiter.

## Am Gerät ungeprüft

Android-Ordnerwahl mit Tresor-Suche über SAF, Anlegen von `Family_Projekt_de` auf der SD-Karte, Umzug mit echter Karte, `backupordner` auf USB.
