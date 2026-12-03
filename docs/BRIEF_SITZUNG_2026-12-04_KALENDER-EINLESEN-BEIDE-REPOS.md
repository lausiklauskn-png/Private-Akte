# Sitzungsbrief 04.12.2026 – Kalender einlesen und „Doppelte“ für alles, in beiden Repos in einem Schlag

Klaus 03.12.2026: „Dann machen wir noch eine Sitzung, wo wir das in beiden Repos machen. Ich ziehe dann beide Repos in die Sitzung.“
In der Sitzung sind **Familienakte** (`meine-familienakte`) und **Private Akte** (`Private-Akte`). Die Arbeit entsteht in der Familienakte.
Die Private Akte zieht danach nur den Klon nach (`tools/klon-nachziehen.mjs`). Den Klon nie von Hand ändern.

## Die drei Punkte (Klaus' Worte, 03.12.2026)

1. **Laufanzeige beim Einlesen:** „drehende Punkte sofort nach dem Tipp, dazu ‚Datei n von N‘ und ein Balken.“
   - Gilt für das Einlesen von Kalenderdaten: Kalenderdatei (.ics), Abgleich Google/Microsoft/Gerätekalender, Einlesen aus einer Sicherung.
   - Die Punkte erscheinen sofort nach dem Tipp, noch bevor gelesen wird. Am Tablet stand vorher eine Weile nichts.
2. **Keine doppelten Termine:**
   - „gleiche Termine beim Einlesen erkennen“.
   - Für die schon doppelten einen Schritt **„Doppelte zusammenführen“**, „den du vorher bestätigst“: erst die Liste der Paare zeigen, dann ein Tipp führt zusammen.
   - Nichts wird ohne Bestätigung gelöscht. Was zusammengeführt wird, landet im Papierkorb des Klons, nicht endgültig.
   - Als gleich gelten vermutlich: gleicher Titel (ohne Groß-/Kleinschreibung und Leerzeichen), gleicher Tag und gleiche Uhrzeit bzw. dieselbe UID aus der .ics oder dem Anbieter.
   - Behalten wird der ältere Eintrag; er bekommt Notiz, Farbe und Erinnerung des anderen, wenn er selbst keine hat.
   - **Wo der Knopf steht (Klaus 03.12.: „Ich finde den Punkt in der privaten Akte nicht“):** in der Akte selbst gut auffindbar, nicht nur im Datei-Organizer
     (dort gibt es „Doppelte“ nur für Dateien). Vorschlag: im Kalender neben „Ton und Dauer“ und als Kachel im ⋯-Menü der Akte („Doppelte zusammenführen“),
     dazu ein Hinweis in der Meldung nach dem Einlesen („3 Termine waren doppelt – zusammenführen?“). Doppelte E-Mails bleiben in Private Brain
     (Seite „Doppelte“); prüfen, ob dessen Leiste im Rahmen der Akte zu sehen ist, sonst von der Akte aus dorthin führen.
3. **Farben mitsichern:** „Die Farben der Termine sollen in die Sicherung und beim Einlesen zurückkommen.“
   - Erst nachsehen, wo die Farbe heute liegt: im Register (`records`) oder nur in einem Browser-Merker. Wenn nur im Merker, gehört sie ins Register oder als eigene Datei in die Vollsicherung (`writeFullFamilyBackup`).
   - Beim Einlesen gilt dieselbe Regel wie beim Gelernten: was hier fehlt, kommt dazu, nichts wird überschrieben.

## Eine Seite „Doppelte“ in der Akte – für alles (Klaus 03.12.2026 spät)

> „Ja, aber auch Dateien, auch E-Mails, alles, was doppelt ist. Auch Bilder, alle Dateien. Und wo es Unklarheiten gibt, soll diese Vorschläge machen …
> Oder die älteren rausnehmen, die neueren behalten. Ich weiß es nicht. Müsste man gucken. Auswahl ist möglich.“

- **Ein Ort in der Akte:** Kachel „Doppelte“ im ⋯-Menü (und Seitenleiste), Seite mit Reitern bzw. Gruppen **Unterlagen & Dateien (auch Bilder)** ·
  **E-Mails** · **Termine**. Am Kopf die Zahl je Gruppe. Kein Umweg über den Datei-Organizer.
- **Sicher gleich** (gleicher Inhalt: Prüfsumme der Datei; Mail mit gleicher Message-ID; Termin mit gleicher UID oder gleichem Titel+Tag+Uhrzeit):
  als Gruppe gezeigt, ein Haken „zusammenführen“ ab Werk an.
- **Unklar** (nur ähnlich: „ähnlich wie …“ aus `pdfkennung.ts` des Organizer-Klons, gleicher Name und andere Größe, Fotos fast gleich,
  Mail ohne Kennung mit gleichem Absender und Betreff am selben Tag): Vorschlag mit Begründung („gleicher Name, 2 KB größer“), Haken ab Werk aus.
- **Auswahl je Gruppe und für alle:** „Neuere behalten“ (ab Werk) · „Ältere behalten“ · „Beide behalten“ (gemerkt, kommt nicht wieder;
  wie `pa_aehnlich_beide_v1`) · einzeln anhaken. Vor dem Ausführen eine Bestätigung mit der Zahl.
- **Nichts endgültig:** Unterlagen gehen über `dokumenteAussortieren` des Klons (Papierkorb), Termine in den Papierkorb des Klons, Mails nur aus der
  Liste von Private Brain (im Postfach beim Anbieter bleibt alles). Verknüpfungen (Akten, Personen, Termine dazu) wandern zum behaltenen Stück.
- **Wichtig – die doppelten E-Mails bei Klaus (03.12.):** „die sind über ein Backup eingeladen worden und deshalb doppelt erschienen, weil der Fehler
  ja noch drin war. Das heißt, sie gehen gar nicht über Private Brain.“ Sie liegen also **im Tresor der Akte** (als Unterlagen/Einträge aus der
  Sicherung), nicht in der Mail-Liste von Private Brain – dort lassen sie sich nicht aussortieren. Die Seite „Doppelte“ der Akte muss sie darum selbst
  finden: Mails in der Akte (`.eml`, Quelle „Mail in die Akte“ bzw. aus der Sicherung) nach Message-ID, sonst nach Absender + Betreff + Datum, sonst nach
  Prüfsumme. Zuerst nachsehen, **wo** sie genau liegen (Unterlagen? eigene Datensätze des Klons?) und **warum** das Einlesen der Sicherung doppelt
  anlegt (`sicherungEinlesen` des Klons führt „zusammen, nichts überschrieben“ – vermutlich erkennt es Gleiches nicht). Diesen Fehler an der Wurzel
  beheben (Familienakte), dann aufräumen.
- **Bausteine, die es schon gibt:** Prüfsumme bei `organizer.uebernehmen` (`src/tresor.ts`), „ähnlich wie …“ im Eingang (`T().aehnlich`),
  „Doppelte“ für Mails in Private Brain (`native/native-mail-index.js`, `mailDupeOf`, „Gleich – zusammenlegen“), „Doppelte Dateien“ in Private Brain
  (`native/native-dupes.js`, Ordner auf dem Gerät) und im Datei-Organizer. Die Seite der Akte nutzt diese Kerne, schreibt sie nicht neu.
- Der Teil Unterlagen/Dateien ist Code der Akte (Hülle) und kann auch ohne die Familienakte gebaut werden; Termine brauchen den Kalender-Klon,
  E-Mails eine Schnittstelle von Private Brain (Liste der unsicheren Paare abfragen, zusammenlegen) – falls es die nicht gibt, Wunsch an Private Brain Pro.

## Ablauf

1. Familienakte: CLAUDE.md lesen. Die Stellen suchen: Einlesen im Kalender (`app/kalender-karte.tsx`, `kalender-abgleich.ts`, `kalender-anbieter.ts`), Sicherung (`local-vault.ts`), Farben der Termine.
2. Die drei Punkte dort bauen, mit Proben und Gegenproben nach den Regeln der Familienakte. Fassung der Familienakte erhöhen und ausgeben, wie es dort gilt.
3. Private Akte:
   - `node tools/klon-nachziehen.mjs familienakte --quelle ../meine-familienakte --stand <neuer Stand>`, dann `git add -f klone/` und `--pruefen`.
   - `npm run bau` (Kalender im Rahmen wird neu gebündelt), `npm run bau:pruefen`.
   - Proben: `tests/kalender-breit.cjs`, `tests/akte-0926.cjs`, `tests/probe.cjs`, `node tools/native/test-native.mjs`.
   - Als nächste Fassung der Akte ausgeben (steht oben in der `CLAUDE.md` der Akte), Nachweis schreiben.
4. Prüfen, ob „Backup einlesen“ der **Akte** (`src/tresor.ts`, `sicherungEinlesen` des Klons) die Laufanzeige bekommt. Klaus' Punkt 1 gilt auch dort, falls es dort genauso stumm ist.

## Stand vorher

- Private Akte 0.9.31 (Code 121): Leiste neu (Tipp löst aus, rein und raus nur durch Ziehen, runde Knöpfe rechts gehören zur Leiste, jeder Knopf höchstens einmal).
- Klon `familienakte` in der Akte: siehe `klone/familienakte/` und den Abschnitt in der `CLAUDE.md` der Akte.
