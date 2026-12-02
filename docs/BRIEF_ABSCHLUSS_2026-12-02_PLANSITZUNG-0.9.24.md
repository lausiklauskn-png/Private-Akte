# Abschlussbrief 02.12.2026 – Plansitzung Private Akte + Familienakte (Private Akte 0.9.24, Familienakte 2.28.94)

## Was in der Sitzung geschah

Klaus hat die beiden Apps am Tablet geöffnet und Punkt für Punkt gesagt, was stört. Alles steht mit Befund, Vorschlag und
Entscheidung in `docs/PLAN_2026-12-02_RUECKMELDUNG.md` (Punkte 1–14); für die Familienakte zusätzlich die Liste
`Meine-Familienakte/docs/PLAN_2026-12-02_VEREINFACHEN.md` (Regeln: kurze Wege, ein Wort je Sache, direkter Sprung, nichts doppelt).
Vorschau: `docs/vorschau/startseite-aktenschrank-2026-12-02.html` (Klaus: „ansonsten ist es gut“, Reihenfolge geändert).

**Richtung (Klaus 02.12.):** In der Bauphase arbeiten Familienakte und Private Akte zusammen, die Pins bleiben. Später muss die Private
Akte ganz ohne Familienakte gehen; die Familienakte wird dann geschlossen. Die Einfachheit der Privaten Akte soll in die Familienakte.

## Gebaut und ausgegeben

**Familienakte 2.28.94** (PR #285 + Fassung):
- Backup mit Fortschritt („Datei n von N … bitte die App offen lassen“), Warnung im Ordner des Pro-Tresors, abgebrochenes Backup wird gemeldet.
- Abgleich-Karten (Meine Geräte, Festplatte, Netz, Paket) nur noch, wo schon eingerichtet; Cloud-Ordner in der Eingangszentrale.
- „Tagebucheintrag …“ im Erinnerungs-Fenster → Tagebucheintrag mit Stimmung, ohne Erinnerung.
- Gesundheit: in der App kein Sonderweg (auch Workflow PDF); im ✦-Fenster Schalter „Gesundheit verdeckt / frei“ statt Rückfrage je Auftrag
  (ab Werk verdeckt; frei = durch die Maske; gilt auch für „Mit KI benennen“).
- Proben: `run-pro-tresor-dokumente-tests` 16, `run-kalender-tests` 23, `run-claude-akte-tests` 57, UI `vereinfachen-0212` 5 (neu), `claude-chat` 15,
  `claude-post` 9, `claude-vorschlag` 10, `ki-fenster-fliegend` 13, `claude-mail` 7, `ausfuellen-gesundheit` 5, `rueckmeldung-b` 12, `cloud-ordner` 9,
  `laufwerk` 8, `netz-abgleich` 6, `paket` 8, `meine-geraete` 6, `geraete-ehrlich` 13, `geraetetest-0212` 16, `notiz` 17; `check:herkunft` grün
  (Sortier-Kern unverändert). Gegenproben: Fortschritt ohne Meldung → rot; Schalter falsch herum → rot.

**Private Akte 0.9.24** (PR #150 + Fassung):
- Aktenschrank „Alles Wichtige an einem Ort“ unter dem Suchfeld: Termine & Fristen · E-Mails · Eingang · Portemonnaie · Unterlagen. Termine und
  Unterlagen klappen auf, die anderen springen; „Neues“, „E-Mail schreiben“, Schild für Tresor & Sicherung. „Deine Unterlagen“/„Fällig“ nicht mehr extra.
- Dazu von `main` (noch nicht ausgegeben gewesen): Mikrofon im Co-Piloten hört wieder (#147), Eingabe des Co-Piloten nicht abgeschnitten.
- Probe `tests/probe.cjs` 596 grün (3 neu).

Nachweise: `docs/VEROEFFENTLICHUNG-0.9.24.md` (hier) und `Meine-Familienakte/docs/VEROEFFENTLICHUNG-2.28.94.json`.

## Nicht gebaut (für die nächste Bausitzung, Reihenfolge)

1. **Spracheingabe in der Privaten Akte** (Klaus' größter Punkt): Google-Fenster statt „Android“ ohne Fenster. Klon `familienakte` auf den neuen
   `main` nachziehen, Plugin `AndroidDiktat` + Klebstoff `app/android-erkennung.ts` in die APK, Wege „Android“/„Windows“ und Mikrofonwahl in
   `sprache.js`; danach jedes Tool prüfen (Punkt 14: Suche, Co-Pilot, Kalender/Notiz, Portemonnaie, Organizer, Workflow PDF, Private Brain im Rahmen).
2. Punkt 6 „Wo liegt was?“ bildlich (kleine Knöpfe in der Überschriften-Reihe, Strichgrafik-Logos, Weg nach außen als Knöpfe).
3. Punkt 7 Kalender: Notizen/Tagebuch als Knöpfe oben, Kästen einklappbar, „letzter Eintrag“, zu = nur Pfeil.
4. Punkt 11 Einrichten: „Auto-Backup“ als Pille, Backup-Frage beim Schließen (Android/Windows).
5. Punkt 5 Tagebuch in der Privaten Akte (Reiter im Erinnerungs-Fenster anschließen, `onTagebuch`).
6. Punkt 12 Co-Pilot: Knopf „Gesundheit verdeckt / frei“ statt Rückfrage (`src/ki.ts`, `copilot.js`).
7. Punkt 10 Leiste oben selbst einrichten (Vorschau zuerst).
8. Punkt 13 Datei-Organizer: „Weiter zur Familienakte“ → Name der Akte aus `rahmen()` (Repo Datei-Organizer).
9. Familienakte: Einrichten-Leiste wie in der Privaten Akte, Startseite kürzen, ein Wort je Sache, Fehler „Schreibfenster ließ sich nicht öffnen“.
10. BookLedger Pro: Spracheingabe geht laut Klaus nicht – eigenes Repo, Brief dort.

## Grenzen

Alles nur in Proben geprüft, nichts am Gerät. Die Spracheingabe der Privaten Akte ist in 0.9.24 unverändert (Google-Fenster).

## Stundennachweis

Sitzung 02.12.2026 nachmittags: Plan mit 14 Punkten, Vorschau, Bau Familienakte (Backup, Abgleich, Tagebuch, Gesundheit), Bau Private Akte
(Aktenschrank), Proben, Ausgabe beider Apps.

## Startauftrag für die nächste Sitzung

```
Plansitzung wie am 02.12.: Repos Private-Akte und Meine-Familienakte. Zuerst CLAUDE.md beider Repos und
docs/BRIEF_ABSCHLUSS_2026-12-02_PLANSITZUNG-0.9.24.md (Private-Akte) lesen, dazu docs/PLAN_2026-12-02_RUECKMELDUNG.md und
Meine-Familienakte/docs/PLAN_2026-12-02_VEREINFACHEN.md. Klaus öffnet Private Akte 0.9.24 und Familienakte 2.28.94 am Tablet und sagt Punkt für
Punkt, was verbessert werden muss. Jeden Punkt im Code nachsehen (Datei, Stelle), Vorschlag machen, in eine neue Plan-Datei
docs/PLAN_<Datum>_RUECKMELDUNG.md eintragen (Klaus' Worte, Befund, Vorschlag, Entscheidung) und nach jedem Punkt pushen. Sichtbares erst als
Vorschau. Erst nach der Planrunde bauen – zuerst die offenen Punkte aus dem Abschlussbrief (Spracheingabe der Privaten Akte zuerst). Einfachheit
der Privaten Akte bewahren, nicht zu viel aus der Familienakte übernehmen. Sortier-Kern und Klone nie von Hand ändern. Veröffentlichen nur auf
Klaus' Wort.
```
