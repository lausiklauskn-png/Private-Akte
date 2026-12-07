# Abschluss 07.12.2026 – Sicherung: Fehler aus Klaus' Bildern, Fassung 0.9.39 (Code 129)

Auftrag: Brief im Repo Meine-Familienakte `BRIEF_SITZUNG_2026-12-08_EINGANG-UEBERNOMMEN-FEHLER.md`, Teil 2, nur Punkte 4–9 (Private Akte).
Freibrief Klaus 07.12.2026 (bauen, prüfen, zusammenführen, veröffentlichen).

## Gebaut

| Punkt | Befund | Gebaut |
|---|---|---|
| 4 Notfallblatt mit altem Datum | Name war `Notfallblatt_<gewählter Ordner>.txt` | `notfallblattName()` – heutiges Datum und Uhrzeit (`Notfallblatt_Private-Akte-Sicherung_…`, `…-Backup_…`) |
| 5 alter Backup-Ordner als Speicher | nur der Arbeitsplatz wurde abgewiesen | `speicherEinwand` / `istBackupOrdner` bei Einzel-Backup, Sicherung einrichten, Umziehen; Frage „… ist selbst ein Backup“ |
| 6 Ordner „Familienakte_…“ | Sicherung (Zweiter Ort des Klons) legt `Familienakte_Backup/Familienakte_Vollsicherung_…` an | **nicht gebaut** – siehe Grenzen |
| 7 Karte bricht mit offenem ⓘ | Erklärung stand in der Beschriftungs-Spalte (`auto`), Werte bekamen 12 px | ⓘ in der Wert-Spalte, Raster `max-content minmax(0,1fr)` |
| 8 rot statt Hinweis | Ergebnis einer älteren Fassung ohne Marke `nichtErreichbar` (nur der Satz) → Ampel des Klons rot | `letzteLesen` trägt die Marke nach → Hinweis, rot erst nach 7 Tagen |
| 9 neues Passwort beim Ortswechsel | „Anderen Speicher wählen“ richtete die Sicherung ganz neu ein | `kopie.umziehen`: nur der Ort wechselt, Kennung/Kopf/Schlüssel bleiben – gleiches Passwort, gleicher Notfallschlüssel |

„Private-Akte-Kopie“ (Punkt 8) ist der Name, den Klaus seinem Ordner gegeben hat – die App zeigt ihn nur an.

## Grenzen

- **Punkt 6:** Ordnername fest im Klon (`lib/backup-ordner.ts`), und der native Löschbefehl (Android `FamilienakteOrdnerPlugin`, Windows `FamilyFolders`,
  Muster `SICHERUNG_NAME`) erlaubt nur `Familienakte_Backup/…`. Ein anderer Name hier ließe alte Sicherungen auf dem Speicher liegen. **Wunsch an die Familienakte:**
  fester Backup-Ordner je App einstellbar, `Private-Akte-Backup/` im Löschmuster; danach Klon nachziehen und hier umstellen. Das Einzel-Backup liegt schon in
  `Private-Akte-Backup/Privatakte_Backup_…` (die Vollsicherung darin heißt absichtlich wie in der Familienakte, damit sie es lesen kann).
- Klon `familienakte` nicht nachgezogen: das Kalender-Ende (Punkt 18) ist in der Familienakte noch nicht auf `main`.
- Am Gerät ungeprüft, vor allem das Umziehen mit Android-Ordnerfreigabe und die Datenträger-Prüfung dabei.

## Proben

`tests/sicherung-0939.cjs` 17 grün; Gegenproben GEGEN=1 (alter Blatt-Name) 1 rot, GEGEN=2 (Backup-Ordner nicht erkannt) 6 rot, GEGEN=3 (ⓘ in der Beschriftung) 2 rot,
GEGEN=4 (ohne Nachtrag „nicht erreichbar“) 1 rot, GEGEN=5 (Umziehen wie 0.9.38) 3 rot. Dazu `kopie-meldung` 24, `ein-arbeitsplatz` 18, `einrichten` 48, `akte-0926` 74,
`probe.cjs` 656/0, `copilot` 188, `leiste` 116, `test-native` 67, `npm test` grün.

## Startauftrag nächste Sitzung

```
Private Akte nach 0.9.39: CLAUDE.md lesen. Sobald die Familienakte das Kalender-Ende (Brief Teil 5, Punkt 18) und – falls gebaut – den festen
Backup-Ordner je App auf main hat: Klon familienakte nachziehen (tools/klon-nachziehen.mjs), Sicherung auf „Private-Akte-Backup“ umstellen (Punkt 6),
Proben sicherung-0939, kopie-meldung, kalender-*; nächste Fassung 0.9.40 (Code 130).
```
