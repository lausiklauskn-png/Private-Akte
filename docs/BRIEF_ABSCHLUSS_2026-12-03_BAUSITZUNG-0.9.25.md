# Abschluss Bausitzung 03.12.2026 – Private Akte 0.9.25 (Code 115)

Sitzung auf Zweig `ccr-9c318bd5-kltcn0`, PR #154. Grundlage: `docs/BRIEF_SITZUNG_2026-12-03_BAU-NACH-PLANSITZUNG.md`,
Entscheidungen in `docs/PLAN_2026-12-02_RUECKMELDUNG.md` (Abschnitt „Bausitzung 03.12.2026“). Nur Repo Private-Akte gebaut; Familienakte nur gelesen.
**Am Gerät ist nichts davon geprüft.**

## Gebaut

| Punkt | Was | Probe |
|---|---|---|
| P8 Mikrofon | In der Android-App unter ⋯ › Spracherkennung (und Co-Pilot › Einstellungen › Spracherkennung) die Zeile „Mikrofon“ (aus Private Brain Pro, gleiche Wahl). Gilt für „Android“ und „Auf dem Gerät“. Nicht verbunden → Meldung. | `tests/mikrofon.cjs` 19 (Gegenprobe 8 ROT) |
| P14 Sprache je Tool | Suche, Co-Pilot, Workflow PDF, Datei-Organizer („Finden“), Kalender-Notiz hören über „Android“ ohne Fenster. Portemonnaie hat kein eigenes Mikrofon (Tastatur). Private Brain im Rahmen: eigener Weg, nur in der APK. | `tests/tools-sprache.cjs` 6 (Gegenprobe 4 ROT) |
| P12 Gesundheit | Rückfrage je Auftrag ganz weg, nur Schalter „verdeckt / frei“. | `tests/copilot.cjs` 188 |
| P5 Tagebuch | Fenster „Erinnerung“ hat den Reiter „Tagebuch“; „Tagebucheintrag …“ gesagt → Tagebuch mit Stimmung, keine Erinnerung. | `tests/probe.cjs` |
| P7 Kalender | Kästen Notizen · Tagebuch · Kalender verbinden, ab Werk zu, nur Pfeil; Leiste oben: Notizen- und Tagebuch-Knopf; „letzter Eintrag: …“. | `tests/probe.cjs` |
| P1/P11 Backup | Warnung im Pro-Tresor-Ordner (am Inhalt erkannt), abgebrochenes Backup wird gemeldet, Pillen springen direkt; **Windows: beim Schließen „Backup machen?“** (zweites Schließen schließt immer). | `tests/einrichten.cjs` 48 |
| P4 E-Mails | Kachel „E-Mails“ zeigt „n neu“ (Posteingang aller Postfächer, nur Android-App). | `tests/mail-neu.cjs` 7 |
| P10 Leiste | Knöpfe oben lange drücken und verschieben; aus ⋯ herausnehmen (Drucker, Farbscheibe …), nach unten zurück; „Leiste zurücksetzen“. | `tests/leiste.cjs` 31 (Gegenprobe rot) |
| P6 Baum | Private Brain als Strichzeichen seines Logos. | – |
| Fehler auf main | Klick nach dem Ziehen eines Kastens ging 0,4 s verloren (Seitenleiste reagierte nicht); Esc im Rechtsklick-Menü der Akten schloss das Fenster nicht. | `tests/probe.cjs` 640/0 |

Weitere Proben grün: `sprache.cjs` 44, `android-diktat.cjs` 39, `copilot-mikro.cjs` 8, `copilot-lage.cjs` 20, `kikern.mjs` 233, `bau:pruefen`, Klone.

## Prüfliste für Klaus am Tablet (0.9.25)

1. **Spracheingabe:** Suche, Co-Pilot, Kalender-Notiz, Workflow PDF (Bibliothek-Suche), Datei-Organizer (Finden) – hört ohne Google-Fenster? Zweiter Tipp beendet?
2. **Mikrofon:** ⋯ › Spracherkennung › Mikrofon: Bluetooth über den Hub wählen, dann diktieren. Hub ab → Meldung „nicht verbunden“?
3. **Tagebuch:** Kalender › Erinnerung: oben „Tagebuch“; sagen „Tagebucheintrag heute war ich …“ → Gesichter erscheinen, speichern → Kasten „Tagebuch“ „letzter Eintrag: heute“.
4. **Kalender-Kästen:** Notizen/Tagebuch oben in der Leiste antippen → Kasten öffnet und springt hin, noch einmal → zu.
5. **Backup:** Pille „Backup“ → Passwort-Fenster; Ordner des Pro-Tresors wählen → Warnung; App während des Backups beenden → beim Neustart Meldung.
6. **E-Mails:** Kachel zeigt „n neu“ (nach ein paar Sekunden).
7. **Leiste:** Kalender-Knopf lange drücken und nach vorn ziehen; ⋯ › Drucken lange drücken → oben; nach unten herausziehen → zurück im Menü.
8. **Windows:** Fenster schließen nach einer Änderung → „Backup machen?“.

## Offen

- **BookLedger Pro – Spracheingabe:** Das Plugin `BlpSpeech` (Androids Sprachfenster) ist angemeldet, Manifest-Abfrage vorhanden; ohne Fehlermeldung vom Gerät keine Ursache gefunden. Vorschlag: dort wie in Familienakte, Private Brain und Akte „Android ohne Fenster“ (Plugin `AndroidDiktat` aus dem Familienbüro, Bauanleitung `Familienbuero-Pro/docs/BAUANLEITUNG_SPRACHEINGABE.md`) einbauen – eigene Sitzung im Repo BookLedgerPro. Für die Fehlersuche: am Tablet in BookLedger ein Mikrofon antippen und die Meldung notieren.
- **Buch-Zeichen am Tag im Kalender, Kalender-Ansichten P15b–e:** Ansicht des Klons → Familienakte (PR #286), danach Klon nachziehen.
- **Rote Kalender-Meldung „Browser-Datentresor nicht erreichbar“:** aus dem Klon (OPFS `removeEntry`), in der Familienakte zu untersuchen.
- **Bedeutungssuche an die gemeinsame Ablage**, **Familienbüro-Logo** (Repo nicht in der Sitzung).
- Mikrofonwahl unter Windows und im Browser: nicht gebaut (Windows-Hülle hat kein ProSpeech; Browser folgt seiner Wahl).

## Startauftrag für die nächste Sitzung

```
Private Akte nach der Bausitzung vom 03.12.2026 (0.9.25). Lies docs/BRIEF_ABSCHLUSS_2026-12-03_BAUSITZUNG-0.9.25.md und CLAUDE.md.
Erst Klaus' Rückmeldung aus dem Gerätetest (Prüfliste dort) einarbeiten, dann die offenen Punkte der Reihe nach. Veröffentlichen nur auf Klaus' Wort.
```
