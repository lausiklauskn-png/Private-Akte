# Abschluss 07.12.2026 – Sicherung in „Private-Akte-Backup“, Fassung 0.9.40 (Code 130)

## Gebaut

- Klon `familienakte` @ `f346b19` (Familienakte 2.28.104, #308 dort): Kalender-Ende (Brief Teil 5, Punkt 18), `backupOrdnerSetzen`, `notfallblattDateiname`,
  `Private-Akte-Backup/` im nativen Löschmuster (Android).
- **Punkt 6:** `src/tresor.ts` ruft beim Laden `backupOrdnerSetzen("Private-Akte-Backup")` – Sicherung (Zweiter Ort) und Einzel-Backup liegen im selben festen Ordner.
- Notfallblatt-Name über den Klon (Name unverändert gegenüber 0.9.39).
- Klon `privat-brain-pro` @ `e52872b` (1.0.72, Wunsch der Hauptsitzung, Klaus' Freigabe). PBP #207 (Kalender-Rahmen auf FA 2.28.104) kam nicht rechtzeitig – beim nächsten Mal nachziehen.

## Grenzen

- Alte Sicherungen in `Familienakte_Backup/` bleiben liegen und werden dort nicht mehr aufgeräumt (von Hand löschen).
- Windows: die Akte nutzt den Ordnerweg des Organizers; ein natives Aufräumen alter Sicherungen gibt es dort nicht (wie bisher).
- Am Gerät ungeprüft.

## Startauftrag nächste Sitzung

```
Private Akte nach 0.9.40: CLAUDE.md lesen. Klon privat-brain-pro auf main nachziehen (mit PBP #207, Kalender-Rahmen auf FA 2.28.104),
test-native mit Brain-Web, Proben akte-hallo/mail-neu/android-diktat; nächste Fassung 0.9.41 (Code 131).
```
