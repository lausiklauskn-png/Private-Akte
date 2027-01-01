# Für die Fassung nach 0.9.88 vorgemerkt (Stand 01.01.2027, HS-GELD)

1. (Kern gebaut, Oberfläche offen) **Familientermine (Klaus über HS-NEU: „Ja, bau es mit dem Haken Familie“).** An der Quelle `src/abgleich.ts`: `familieLesen()` und `familieSetzen(wert, kennzeichen)` (Kennzeichen seit 0.9.90), Ding `x:familie` im Heft mit genau einem Feld `g` als `[wert, Zeit, Gerät]`.
   Der Schlüssel der Gruppe steht nur nach ausdrücklichem „Ja“ im Heft, denn das Heft bekommt jeder, der das Portemonnaie teilt. Proben: eine Runde auf beiden Geräten, ein älteres Gerät trägt es weiter, nach „Beenden“ ist es weg, es erscheint nie in Buchungen, Summen oder „Monat übergeben“. Rechenkern und Oberfläche liegen seit 2.28.166 im Klon, hier noch aus. Einschalten: `klone/familienakte/docs/FAMILIENTERMINE.md`, „Einschalten“ (`familieFuer`, Zugang, Ereignis `familienakte:familie-jetzt`, feste Reihenfolge jeder Runde). Neuer Datenschutztext.
2. (gebaut) **Erklärvideo** mit 0.9.89, Abschnitt „Video-Handbuch“ in `CLAUDE.md`.
3. **Klon `familienakte`** auf deren main ziehen.
4. Später: `sichernNachholen` (K2); `leer-0980` F und `nachrechnen` D unter Last; `tasten-leiste`; Kontoauszug aus Bildschirmfotos; SSD-Fehler im Klon Private Brain.
5. (gebaut) **Kalender-Fehler** mit dem Klon 2.28.166 und Private Brain 1.0.88 (trägt im Rahmen einen eigenen Kalender), Probe `kalender-fremd-0989`. Geht vor dem Video hinaus.
6. Beim Filmen mit 0.9.87 aufgefallen (HS-VIDEO 2): Die Ladeanzeige ist behoben. Im Postfach (Private Brain im Rahmen) ist bei 1024 × 640 „Ordner einklappen“ unten links abgeschnitten, das gehört an die Quelle.

Veröffentlichen: HS-WPP 2 (session_01PwFFRzYTgeCsFYy33Buj4y, Nachfolge von HS-WPP seit 01.01.2027) löst alle Ausgaben aus, auch für Mein Rezeptbuch (dort wartet der Zweig `claude/weiter-knopf`). Übergeben wird EIN geprüfter sha samt Stand der CI.
