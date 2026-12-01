# Brief an die Sitzung Familienbüro Pro: eigener Co-Pilot „Mit KI arbeiten“

Von der Sitzung Private Akte, 01.12.2026 nachts. Klaus hat entschieden (01.12.2026):

> Jede der vier Apps – Familienakte, Private Akte, Private Brain, Familienbüro – hat ihren **eigenen KI-Kern, fest eingebaut**, und
> arbeitet unabhängig über API. Das Familienbüro ist nicht in der Privaten Akte eingebaut, darum bekommt es einen eigenen Kern.
> Später sollen auch andere Anbieter als Claude angebunden werden können.

Die Private Akte ruft das Familienbüro weiter nur auf und gibt eine Unterlage oder einen Text hinüber (Teilen). Im Familienbüro selbst
soll derselbe kleine Co-Pilot stehen.

## Was es schon gibt (Vorlage, nicht abschreiben ohne hinzusehen)

- **Private Akte** `src/kikern/` (TypeScript, ohne DOM, ohne Netz): `lauf.ts` (ein Auftrag: Frage durch das Tor, Werkzeuge, jedes Stück
  durch Prüfliste und Maske, Grenzen je Auftrag und Tag mit Rückfrage, Protokoll), `werkzeuge.ts` (feste Liste, Vorschläge werden nie
  ausgeführt), `kosten.ts`, `schluessel.ts`, `anbieter.ts` (die Stelle für weitere Anbieter). Probe `tests/kikern.mjs` (195).
  Herkunft und Unterschiede: `src/kikern/HERKUNFT.md`.
- **Private Akte** Fenster `copilot.js` / `copilot.css` (ohne Rahmenwerk): ✦-Knopf, Stufen klein · normal · voll, verschiebbar, immer
  vorn, Wahl Maske/offen bleibt, „Wer ist wer?“, „Was hat die KI gesehen?“, Karten mit Bestätigen. Probe `tests/copilot.cjs` mit
  gestellter Schnittstelle.
- **Familienakte** `lib/claudekern/` ist der Ursprung; dort stehen auch die Entscheidungen F1–F11 (Brief der Sitzung Familienakte vom
  01.12.2026, PR #279 dort).

## Was im Familienbüro zu klären ist (erst fragen und Vorschau, dann bauen)

1. Das Familienbüro steht unter AGPL-3.0 (ONLYOFFICE). Der Kern der Privaten Akte darf dorthin kopiert werden (eigener Code); umgekehrt
   kommt nichts aus dem Familienbüro in die anderen Apps.
2. Welche Werkzeuge braucht der Co-Pilot dort? Vorschlag: das offene Dokument lesen (Text, Tabelle), einen Textvorschlag als Karte
   („einfügen“ erst nach dem Tipp), Vorlagen suchen. Kein Werkzeug, das von selbst schreibt, speichert, sendet oder löscht.
3. Maske: dieselbe wie in der Akte (nur Angaben zu Personen; Profil „Wer ist wer?“). Woher kommt sie dort – eigener Pin auf die Maske
   der Familienakte?
4. Schlüssel: je App ein eigener Eintrag (jede App für sich), verschlüsselt auf dem Gerät. Soll ein gemeinsamer Schlüssel über den
   Pro-Tresor möglich sein? (Klaus fragen.)
5. Wo liegt das Fenster über dem Editor von ONLYOFFICE (eigener Rahmen)? Am Gerät prüfen: immer vorn.

## Feste Regeln (gelten auch dort)

- Die KI schlägt nur vor; geändert wird an genau einer Stelle nach dem Tipp an der Karte. Die KI löscht nie und sendet nie.
- Was Warnungen trägt oder nicht geprüft ist, geht nicht hinaus. Der Schlüssel steht in keiner Meldung und in keinem Protokoll.
- Keine Daten und kein Schlüssel in ein Repo oder in den Chat. Proben mit erfundenen Daten und gestellter Schnittstelle, je
  Zusicherung eine Gegenprobe. Nichts ausgeben ohne Klaus' Wort. Sitzungseintrag nach KimHub.

## Startauftrag

```
Repo Familienbuero-Pro. Lies CLAUDE.md dort und in Private-Akte docs/BRIEF_FAMILIENBUERO_2026-12-02_EIGENER-COPILOT.md,
src/kikern/HERKUNFT.md sowie CLAUDE.md (Abschnitt „Mit KI arbeiten – ein Co-Pilot“).
Auftrag (Klaus 01.12.2026): das Familienbüro bekommt einen eigenen, fest eingebauten KI-Kern und denselben kleinen Co-Piloten wie
die Private Akte (klein nur die Eingabe mit Sprache, größer das ganze Fenster, immer vorn). Unabhängig über API; die Stelle für
weitere Anbieter gleich mit anlegen. Die KI schlägt nur vor, löscht nie, sendet nie.
Zuerst die fünf Fragen aus dem Brief mit Klaus klären und eine Vorschau zeigen (Handy und Tablet); erst nach seinem Ja bauen.
Keine Daten und kein Schlüssel in ein Repo. Proben mit erfundenen Daten; nichts ausgeben ohne Klaus' Wort.
Am Ende: Eintrag in KimHub, Abschlussbrief mit Stundennachweis und Startauftrag.
```
