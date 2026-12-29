# Bon prüfen, sortieren, im Hintergrund lesen (0.9.80, HS-GELD)

Klaus, 29.12.2026, seine Worte gekürzt: Bon einlesen „sehr leicht zugänglich“ · Texterkennung „automatisch, ohne irgendwas anzuklicken“, im Hintergrund · „Text, der über den Kassenbon gesetzt wurde, auf das Foto … Doppelklick, um den Text zu ändern“, sonst „stimmt, stimmt, stimmt“ ·
„da wurde was geändert, habe ich falsch gelesen, muss ich das nächste Mal besser machen“ · „gleich automatisch sortieren und sehr leicht zu korrigieren … verschieben oder anderen Namen“ · „Kaffee für Privat oder für Firma“ · „wenn es auf der Einkaufsliste im Rezeptbuch steht, ist es kein Geschäftsessen, sondern privat“ · „nicht viel Arbeit“.

Beginnt, wenn 0.9.79 (HS-NEU) ausgegeben ist; dann gehören `haushalt.js`/`.css` wieder dieser Sitzung.

1. **Lesen** – fertig (`src/bon-bild.ts`): Papier finden, gerade ziehen, putzen, lesen.
2. **Im Hintergrund, mehrere nacheinander.** Heute verdrängt ein zweites Foto das erste, solange es gelesen wird (`hb.bon`). Neu: eine Schlange; jedes Foto liegt sofort in der Akte und wird dann gelesen. Über `hintergrund(…)`. Geht alles auf, wird ohne Frage gezählt.
3. **Bon prüfen** – fertig (`bon-pruefen.js`, `src/haushalt/lage.ts`). Das gerade gezogene Foto, darüber der gelesene Text an seiner Stelle. Unsichere Zeilen gelb. „Stimmt“ für den ganzen Bon, Doppeltipp auf eine Zeile ändert Name, Anzahl oder Preis; die Summe rechnet mit, ob es aufgeht. Das Foto in der Akte bleibt unverändert.
4. **Daraus lernen** – fertig für Namen; der frühere Preis dient als Hinweis auf eine verlesene Ziffer. Gemerkt wird je Laden: so gelesen → so heißt es, dazu der übliche Preis. Beim nächsten Bon wird der Name gleich richtig gesetzt; weicht ein Preis stark ab und geht der Bon nicht auf, wird die Zeile gelb. Ziffern werden nie still „verbessert“. Das Gelernte wird nie gelöscht. Die Texterkennung selbst lernt nicht, das tut die Akte dahinter.
5. **Privat oder Firma, je Artikel.** Ab Werk privat. Was auf der Einkaufsliste stand, ist privat. Ein Tipp auf das Zeichen an der Zeile schaltet um, gemerkt für das nächste Mal; für den ganzen Bon ein Knopf („alles Firma“, „Geschäftsessen“). Ein Bon darf gemischt sein, die Summen werden getrennt gerechnet. Einsortieren in Fächer ebenso je Artikel, auch durch Ziehen.
   An BookLedgerPro ginge nur der Firmenteil: das Format mit HS-NEU absprechen, sie baut den Abgleich dort.
