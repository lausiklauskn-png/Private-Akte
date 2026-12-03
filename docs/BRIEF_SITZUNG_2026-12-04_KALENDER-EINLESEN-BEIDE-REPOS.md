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
     dazu ein Hinweis in der Meldung nach dem Einlesen („3 Termine waren doppelt – zusammenführen?“). Doppelte E-Mails: siehe unten (Postfach der Akte).
3. **Farben mitsichern:** „Die Farben der Termine sollen in die Sicherung und beim Einlesen zurückkommen.“
   - **Beobachtet (Klaus 03.12.):** nach dem Einlesen des Backups waren **alle Terminfarben rot**. Mit genau diesem Fall prüfen (Probe: Termine in
     mehreren Farben → Backup → leeren → einlesen → Farben wie vorher; Gegenprobe ohne die Änderung → alle rot).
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
  Liste des Postfachs der Akte (beim Anbieter bleibt alles). Verknüpfungen (Akten, Personen, Termine dazu) wandern zum behaltenen Stück.
- **Begriffe – nicht verwechseln (Klaus 03.12.2026):**
  - **Postfach der Akte** = das interne E-Mail-Postfach der Privaten Akte (öffnet über „E-Mails“, läuft im Rahmen der Akte). Das meint Klaus.
  - **Postfach der Familienakte** = dasselbe in der Familienakte.
  - **Private Brain Pro** = die eigene, außenliegende App. Sie kann Mails in die Akte geben und schicken, ist hier aber **nicht** gemeint.
  - Technisch kommt der Code des Postfachs der Akte aus dem Klon `klone/privat-brain-pro` (Klon nie von Hand ändern). Eine Änderung entsteht darum im
    Quell-Repo und wird nachgezogen; sie muss aber für das **Postfach in der Akte** wirken und dort geprüft werden. Verbesserungen sind
    wahrscheinlich in allen drei nötig (Postfach der Akte, Postfach der Familienakte, Private Brain Pro).
- **Die doppelten E-Mails bei Klaus (03.12.):** „über ein Backup eingeladen worden und deshalb doppelt erschienen, weil der Fehler ja noch drin war.“
  Sie stehen im **Postfach der Akte**. Die Seite „Doppelte“ der Akte muss sie dort finden und zusammenlegen (Message-ID, sonst Absender + Betreff
  + Datum). Die Karte „Mails, die doppelt sein könnten“ greift bei ihnen nicht, sie sind also nicht aussortierbar. Zuerst nachsehen, **wo**
  das Einlesen der Sicherung die Mails ablegt und **warum** doppelt (Mails mit gleicher Message-ID müssten zusammengelegt werden – offenbar
  nicht beim Einlesen aus der Sicherung). Den Fehler an der Wurzel beheben, dann aufräumen. Dasselbe in der Familienakte prüfen.
- **Bausteine, die es schon gibt:** Prüfsumme bei `organizer.uebernehmen` (`src/tresor.ts`), „ähnlich wie …“ im Eingang (`T().aehnlich`),
  „Doppelte“ für Mails im Postfach (Klon `privat-brain-pro`: `native/native-mail-index.js`, `mailDupeOf`, „Gleich – zusammenlegen“), „Doppelte Dateien“ im Postfach-Klon
  (`native/native-dupes.js`, Ordner auf dem Gerät) und im Datei-Organizer. Die Seite der Akte nutzt diese Kerne, schreibt sie nicht neu.
- Der Teil Unterlagen/Dateien ist Code der Akte (Hülle) und kann auch ohne die Familienakte gebaut werden; Termine brauchen den Kalender-Klon,
  E-Mails einen Zugang zum Postfach der Akte (Liste der doppelten abfragen, zusammenlegen); fehlt er, im Quell-Repo des Postfachs bauen und nachziehen.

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
