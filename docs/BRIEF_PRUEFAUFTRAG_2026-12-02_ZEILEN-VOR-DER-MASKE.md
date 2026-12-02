# Prüfauftrag aus dem Familienbüro: „Ort: Text“ in einer Zeile vor der Maske

Klaus 02.12.2026 (Sitzung Familienbüro Pro): *„7 auch, soll geprüft werden von der Privaten Akte.“* Hier nur der Befund – nichts
gebaut, nichts geändert. Die Entscheidung und der Bau gehören der Sitzung der Privaten Akte.

## Der Fund (Familienbüro, 02.12.)

Die Regel für die Empfängerzeile greift nur am **Zeilenanfang** (`empfaengerNamen` in `src/ki.ts`: `^[ \t]*(?:An|…)`, Flag `m`).
Steht vor der Zeile ein Ort oder eine Marke in derselben Zeile, verliert sie ihr „An“, und ein Name, den die Akte nicht kennt,
geht lesbar an die KI:

```
notiz: An Mara Testfeld, Lindenweg 12      → „Mara Testfeld“ bleibt lesbar
An Mara Testfeld, Lindenweg 12             → verdeckt
```

Im Familienbüro behoben: der Ort steht auf eigener Zeile, eine Fundstelle beginnt an der Zeile
(`Familienbuero-Pro/lib/copilot/textsuche.ts`, `teileText`, `ausschnittGrenzen`; Probe `test/unit/copilot-maske.test.ts`).

## Stand der Privaten Akte (main @ `bee0fdf5`, nur gelesen)

- ✅ **Auszug:** `auszug:\n${kurzZeilen(d.textAuszug, 300)}` – die Zeilen bleiben, die Marke steht auf eigener Zeile (Fund 3 ist dort
  schon behoben).
- ⚠ **Notiz an einer Unterlage** (`src/ki.ts` ~Z. 331): `notiz: ${kurz(d.notes, 160)}` – `kurz()` zieht alle Zeilen zusammen, und
  „notiz: “ steht davor. Eine Notiz „An Mara Testfeld, …“ verliert damit ihr „An“.
- ⚠ **Liste der Notizen** (~Z. 348): `- ${datum}: ${kurzZeilen(…).replace(/\n/g, " / ")}` – Datum davor, Zeilen mit „ / “ verbunden.
  Eine zweite Zeile „An Mara Testfeld“ steht damit mitten in der Zeile.
- ⚠ **Termine** (~Z. 341): `T1 · Tag · art: Titel` – ein Titel „An Mara Testfeld …“ steht nicht am Zeilenanfang.
- Nicht nachgesehen: Mail-Zeilen (`mailTreffer`), Steckbrief, Überblick.

## Vorschlag (zu prüfen, nicht entschieden)

Den Ort jeweils auf eine eigene Zeile, den Inhalt mit `kurzZeilen` und ohne „ / “:

```
notiz:
An Mara Testfeld, Lindenweg 12
```

Dazu je Stelle eine Probe mit einem erfundenen Namen (verdeckt) und die Gegenprobe (Ort in derselben Zeile → lesbar, rot).

## Startauftrag

```
Repo Private-Akte. Lies CLAUDE.md und docs/BRIEF_PRUEFAUFTRAG_2026-12-02_ZEILEN-VOR-DER-MASKE.md.
Prüfe die drei Stellen in src/ki.ts (Notiz an der Unterlage, Liste der Notizen, Termine) und die nicht nachgesehenen
(Mail, Steckbrief, Überblick): geht ein Text mit Ort davor in EINER Zeile an die Maske? Wenn ja: Ort auf eigene Zeile,
Zeilen behalten, Probe mit erfundenem Namen und Gegenprobe. Fassung nach den Regeln dort; ausgeben nur mit Klaus' Wort.
```
