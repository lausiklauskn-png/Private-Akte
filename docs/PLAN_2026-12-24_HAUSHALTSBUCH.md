# Plan: Haushaltsbuch im Portemonnaie (Klaus 24.12.2026, Hauptsitzung HS-GELD)

Ziel: ein einfaches Haushaltsbuch, das sich selbst füllt. Jeder Einkauf zählt genau einmal. Die App zeigt nur an, sie löst nie eine Zahlung aus. Startzeichen für Runde 1 hat Klaus gegeben,
jede weitere Runde braucht ihr eigenes. Alle Beispiele und Prüfdaten sind erfunden, echte Bankangaben gehören in kein Repo.

## Entschieden (Klaus)

- Bons werden immer gescannt, bei Bar und bei Karte. Der Betrag wird sofort verarbeitet, die Meldung der Bank wird damit abgeglichen und zählt nicht noch einmal.
- Die Karte wird je Zahlung einzeln abgebucht. Die Bank meldet nur Kartenzahlungen; Lastschriften, Daueraufträge und Eingänge kommen aus „Regelmäßiges“ und dem Kontoauszug.
- Anfang mit geschätzten Beträgen, Stand jederzeit nachtragbar, Portemonnaie leerbar. Gelerntes bleibt.
- Das Handy muss allein reichen, das Tablet zieht nach. Abgleich über Klaus' eigenen Server, verschlüsselt.
- Portemonnaie: jeder für sich. Rezepte: alle, die eingeladen sind. Vier Ziffern zum Verbinden (kurz gültig, mit „Zulassen“), der lange Schlüssel liegt im Gerät hinter der Bildschirmsperre.
  Fragen eindeutig: „PIN für dein Portemonnaie, nicht die PIN des Handys“.
- Muster: Verbraucherzentrale, Finanzplaner der Sparkasse, Goodbudget. Wenige Fächer, wenig Einstellungen.

## Runden (je App höchstens eine Fassung je Runde)

1. **Haushaltsbuch und Bons** (Private Akte 0.9.69): Übersicht, Buchungen, Konto; Fächer; geschätzter Start; Regelmäßiges; Stand nachtragen; bar oder Karte; Bons aus allen Wegen innerhalb der Akte.
2. ✓ **Bankmeldungen, Handy und Tablet**: Mitteilungen der Bank-App mitlesen (0.9.70), Abgleich über den Briefkasten in Datei-Post (0.9.75).
3. **Rezepte und Einkaufsliste** (Rezeptbuch, Mixarium) über denselben Briefkasten, danach das „Geheimfach“ zum Teilen von Rezepten mit einer vertrauten Person.
4. **Was habe ich gekauft** (Artikel, Stapel, mehrere Bons je Seite, Prüfcode und Preisvergleich der eigenen Einkäufe sind gebaut, Zweig `claude/pa-haushaltsbuch-2`; Rest nach Runde 3): Artikel mit Anzahl und Preis, Stapel und mehrere Bons je Scanseite im Hintergrund, Prüfcode auf dem Bon, Bon hakt die Einkaufsliste ab, Preisvergleich nur wenn beide wollen.
5. **Kontoauszug:** Bildschirmfotos und PDF der Bank lesen, Geschätztes durch Echtes ersetzen.
6. **Andere Apps:** Ziel „Private Akte“ in Workflow PDF Pro, nur als geschäftlich Markiertes an BookLedgerPro.
7. **Familienakte** (vorgezogen, Klaus 29.12.2026, gleich nach 0.9.75, Fassung 2.28.149 dort): dasselbe Portemonnaie „in derselben Art und Weise wie in Privatakte, nur über Familienakte Design“, ganze Seite, × oder Zurück
   schließt. Strich-Symbol oben in der Menüleiste, frei verschiebbar in die Navi-Leiste oder die einklappbare Menüleiste (über das vorhandene Verschieben dort). Quelle des Rechenteils bleibt `src/haushalt/` hier,
   dort mit Pin. Dazu „Monat an BookLedgerPro geben“ über den vorhandenen Weg der Familienakte. Erst abzweigen, wenn HS-NEU den Stand nach 2.28.148 nennt. Offen bei Klaus: ob beide Portemonnaies verbunden werden sollen.

## Merkposten für die nächsten Runden

- **Briefkasten:** Grundlage Datei-Post (verschlüsselt im Gerät). Nur anfügende Päckchen je Gerät mit laufender Nummer und Quittung; Buchungen brauchen dafür weltweit eindeutige Kennungen, keine laufenden Nummern
  des Registers. Nicht das Mycel-Relais. Voller Neuabgleich, falls Päckchen abgelaufen sind. Datenschutzerklärung Abschnitt 6 und 7 ergänzen.
- **Zwei Geräte vor Runde 2:** Beim Einlesen eines Backups wird der Datensatz „Haushaltsbuch“ (Fächer, Gelerntes, Regelmäßiges, Stände) noch nicht zusammengeführt.
- **Meldungen (Android):** Paketname vor dem Text prüfen, Text nie ins Protokoll, Warteschlange verschlüsselt, leeren erst nach dem Schreiben ins Register. Ab Android 13 zusätzliche Freigabe für selbst installierte Apps.
- **Dieselbe Meldung auf zwei Geräten:** Schlüssel aus Betrag, Laden, Datum im Text, nicht aus der Ankunftszeit.
- **Kopplung:** vier Ziffern nur für einen geprüften, passwortgesicherten Schlüsseltausch, nie zum Verschlüsseln.
- **Bon-Leser für Artikel:** `kern/import/bon.mjs` aus Mein-Rezeptbuch mit Pin, Verbesserungen dort.
- **Offen bei Klaus:** Weg der Scans vom Scanner aufs Tablet (Runde 4), Dateiformat des Kontoauszugs (Runde 5), kommen die Bankmeldungen auch am Handy an (Runde 2).
