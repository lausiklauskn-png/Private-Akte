# Abschluss 02.12.2026 abends – Plansitzung Private Akte (Aktenschrank, Akten, Backup, Kalender)

Zweig `claude/privatakte-calendar-improvements-zvsxqb` in drei Repos. Plan mit allen Punkten und Stand: `docs/PLAN_2026-12-02_RUECKMELDUNG.md`
(Punkte 15–20 neu, Abschnitt „Stand am Ende der Sitzung“, Abgleich mit der Familienakte).

## Pull Requests (alle Entwurf, nichts ausgegeben)

| Repo | PR | Inhalt |
|---|---|---|
| Private-Akte | #152 | Plan P15–P20 und die gebauten Punkte (unten), Klon `familienakte` @ `fa5c607` (2.28.94) |
| Datei-Organizer | #126 | im Rahmen „Weiter zur Privaten Akte“, Leeren ohne Hinweis auf „Sortierung speichern“ (P13/P18); UI-Probe 244 grün |
| Meine-Familienakte | #286 | **geparkt, nicht zusammenführen:** Kalender-Ansichten, 20 Farben, von–bis (P15b–e) – Kern mit Probe, Oberfläche halb |

## Gebaut in der Privaten Akte (PR #152)

- **P15a** Termine im Aktenschrank: alle, rollt in sich.
- **P16** Aktenschrank: Kästen lange drücken und ziehen (gemerkt); „E-Mails“ → Private Brain direkt im Posteingang (`#mail`);
  „E-Mail schreiben“ → erst Postfach, dann Schreibfenster, sonst Meldung.
- **P17** Akten: Knopf „Zuordnung“ oben (wirkt auf das Gewählte), kein Stift im Pfad; Rechtsklick/langer Druck auf Person oder Akte = Menü;
  flache Knöpfe.
- **P19** Logo und Name → Startseite; Blöcke der Startseite (Aktenschrank, Bereiche) am Kopf greifen und ziehen. Kein „Zurücksetzen“ (Klaus).
- **P20** Seitenleiste enger (34 px je Zeile); Bereiche ordnen: A–Z (ab Werk), Nächste Frist, Meiste Unterlagen, Zuletzt abgelegt, Eigene
  (von Hand gezogen → „Eigene“).
- **P6** „Wo liegt was?“: kleine Knöpfe in der Überschrift von „Hinzufügen“, Sicherung mit Schild, „Portemonnaie → BookLedgerPro“ als
  Knöpfe, Tools mit Strich-Symbolen, „Dazu das Register …“ weg.
- **P1/P11** Backup: Pille öffnet direkt „Backup erstellen“; Laufanzeige (Punkte, Sekunden, „Datei n von N“ aus dem Klon); Warnung beim
  Ordner des Pro-Tresors; nicht fertig gewordenes Backup wird beim nächsten Öffnen gemeldet; „Nein, heute nicht“ blendet die Pille für die
  Sitzung aus; rot nur ohne Backup der letzten 30 Tage **und** mit Änderung; Android-App fragt beim Verlassen. „Kopie“ heißt „Auto-Backup“.
- **P13** Co-Pilot: Schalter „Gesundheit verdeckt / frei“ statt Rückfrage je Auftrag (derselbe Merker wie die Familienakte).
- **Klon** `datei-organizer` @ `963e354` (main: im Rahmen kein „Sortierung speichern“, P18).
- Menü am Baum (P17b) mit „Umbenennen“ und „Entfernen“.
- **Klon** `familienakte` @ `fa5c607` (2.28.94): Backup-Fortschritt, „Tagebucheintrag …“, Gesundheits-Schalter, enge Maske.
  Folge: die Maske verdeckt Personen der Akte jetzt mit festen Platzhaltern; die Co-Pilot-Probe nimmt den Platzhalter aus der Anfrage.

Proben (Stand bei Abschluss, siehe PR): `tests/probe.cjs`, `tests/copilot.cjs`, `tests/einrichten.cjs`, `tests/sprache.cjs`.
**Nicht gelaufen:** `tools/native/test-native.mjs` (braucht Brain-Web, Node 24) und Gradle – erst in der CI. Am Gerät: nichts geprüft.

## Offen – in die nächste Sitzung mitnehmen (nichts davon vergessen)

1. **P7 Kalender-Kästen** – Vorschau `docs/vorschau/kalender-kaesten-2026-12-02.html` (https://claude.ai/artifact/BLNmWWiuZxieMNv9xzq1hP)
   wartet auf Klaus' Ja; danach `src/kalender-seite.tsx` + Leiste des Rahmens (Notizen, Tagebuch), Reiter „Tagebuch“ (`onTagebuch`).
2. **P15b–e Kalender** (Ansichten Tag/Woche/2/3 Wochen/Monat/Jahr, Liste je Zeitraum, Vollbild, von–bis als Balken, 20 Farben) – in der
   **Familienakte** zu Ende bauen (PR #286, zuerst auf `main` 2.28.94 bringen: `git merge origin/main`), dann Klon hier nachziehen.
   Vorschau mit Klaus' Ja: `docs/vorschau/kalender-ansichten-2026-12-02.html` (https://claude.ai/artifact/ATc68bgRanpge5zYujXYEb).
3. **Klon `datei-organizer`** steht auf `963e354` (main, bringt P18). Nochmals nachziehen, sobald PR #126 dort auf `main` ist (bringt P13 „Weiter zur Privaten Akte“).
4. **P8/P14 Spracheingabe** – PR #149 der anderen Sitzung (Klon Private Brain Pro). #149 und #152 ändern beide `app.js`: wer zuerst
   zusammenführt, der andere führt `main` in seinen Zweig zusammen.
5. **Windows:** Frage „Backup machen?“ beim Fenster-Schließen fehlt (nur Android-App und Pille).
6. **Familienakte nachziehen (Abgleich im Plan):** Seitenleiste enger (P20a), Bereiche sortieren (P20b), Startseite verschieben (P16a/P19b)
   – als Vorschlag zu Klaus.
7. Gerätetest am Tablet für alles oben.

## Startauftrag für die nächste Sitzung

```
Repos Private-Akte, Meine-Familienakte, Datei-Organizer. Lies zuerst Private-Akte docs/BRIEF_ABSCHLUSS_2026-12-02_PLANSITZUNG-ABEND-AKTENSCHRANK-KALENDER.md
und docs/PLAN_2026-12-02_RUECKMELDUNG.md (Abschnitt „Stand am Ende der Sitzung“). Prüfe PR #152 (Private-Akte), #126 (Datei-Organizer),
#286 (Familienakte, geparkt) und #149 (Private-Akte, Spracheingabe). Arbeite die Liste „Offen“ der Reihe nach ab; frage Klaus zuerst nach
seinem Ja zur Vorschau P7. Nichts ausgeben ohne Klaus' Wort.
```
