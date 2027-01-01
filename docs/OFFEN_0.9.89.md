# Für die Fassung nach 0.9.88 vorgemerkt (Stand 01.01.2027, HS-GELD)

1. (Kern gebaut, Oberfläche offen) **Familientermine (Klaus über HS-NEU: „Ja, bau es mit dem Haken Familie“).** An der Quelle `src/abgleich.ts`: `familieLesen()` und `familieSetzen(wert)`, Ding `x:familie` im Heft mit genau einem Feld `g` als `[wert, Zeit, Gerät]`.
   Der Schlüssel der Gruppe steht nur nach ausdrücklichem „Ja“ im Heft, denn das Heft bekommt jeder, der das Portemonnaie teilt. Proben: eine Runde auf beiden Geräten, ein älteres Gerät trägt es weiter, nach „Beenden“ ist es weg, es erscheint nie in Buchungen, Summen oder „Monat übergeben“. Rechenkern und Oberfläche kommen mit dem Klon (Zweig `claude/fa-165`). Neuer Datenschutztext.
2. **Erklärvideo (Auftrag von Klaus über HS-VIDEO 2):** ganzes Video mit Kapitelliste in der Hilfe; oben eine kleine Strich-Kamera, nur wenn es zur offenen Seite ein Kapitel gibt, lädt erst auf Tipp. Baustein aus Workflow PDF Pro 1.0.43 (nennt HS-WPP), Kennung und Startzeiten von HS-VIDEO 2 nach Klaus' Freigabe. **Nie auf die Kennung mit „-entwurf“ verlinken.**
3. **Klon `familienakte`** auf deren main ziehen.
4. Später: `sichernNachholen` (K2); `leer-0980` F und `nachrechnen` D unter Last; `tasten-leiste`; Kontoauszug aus Bildschirmfotos; SSD-Fehler im Klon Private Brain.
5. Kalender-Fehler (HS-NEU behebt ihn in der Familienakte, fester sha folgt): ein geholter Termin, in der App geändert, kann eine Änderung im Gerätekalender überschreiben, wenn „Holen“ aus ist oder er außerhalb des Zeitraums liegt. **Geht vor dem Video.**
6. Beim Filmen mit 0.9.87 aufgefallen (HS-VIDEO 2): Die Ladeanzeige ist behoben. Im Postfach (Private Brain im Rahmen) ist bei 1024 × 640 „Ordner einklappen“ unten links abgeschnitten, das gehört an die Quelle.

Veröffentlichen: HS-WPP 2 (session_01PwFFRzYTgeCsFYy33Buj4y, Nachfolge von HS-WPP seit 01.01.2027) löst alle Ausgaben aus, auch für Mein Rezeptbuch (dort wartet der Zweig `claude/weiter-knopf`). Übergeben wird EIN geprüfter sha samt Stand der CI.
