# Plan: Portemonnaie gibt den Monat über den Pro-Tresor an BookLedgerPro (Klaus 01.12.2026)

Klaus: *„Ja, als Plan festhalten.“* **Nichts davon ist gebaut.** Vor dem Bau: Vorschau an Klaus, Ja je Punkt.

## Heute

- Portemonnaie › „An BookLedgerPro geben“ erzeugt die Monatsdatei `portemonnaie-JJJJ-MM.json` (Fassung 1, `baueMonatsdatei` aus dem
  Klon `klone/bookledger`). Klaus muss sie speichern und in BookLedgerPro unter Belege › „Bankauszug einlesen“ öffnen
  (`src/domain/portemonnaieImport.js` dort, Fächerwahl, Entwürfe, festgeschrieben nur auf Tipp).
- Beide Apps hängen am gemeinsamen Tresor `SD-Karte/Family_Projekt_de` (Klaus' Tablet, 01.12.). BookLedgerPro hat dort das Fach
  `Eingang-BookLedgerPro`; Private Brain legt Rechnungsmails schon so ab. Das Plugin der Akte (`PaTresorPlugin`) liest bisher nur
  `Eingang-Private-Akte` und kann nichts senden.

## Ziel

„An BookLedgerPro geben“ legt die Monatsdatei – in der Android-App, wenn der Tresor offen ist – direkt ins Fach `Eingang-BookLedgerPro`.
BookLedgerPro zeigt sie unter „Tresorordner › Neu“ und öffnet sie mit einem Tipp im vorhandenen Einlese-Fenster (Fächerwahl, Entwürfe).
Ohne Tresor (Web-App, Windows) bleibt der Weg über die Datei.

## Weg in Schritten

1. **Private Akte:** `PaTresorPlugin.senden` nur für das Ziel `eingang-bookledgerpro` (Quelle `private-akte`, Vertrag wie die Übergaben der
   anderen Apps: Name, MIME `application/json`, SHA-256, Kennung je Monat und Inhalt – zweimal geben = nichts Neues). Tresor-Paket bleibt
   byte-gleich aus Workflow PDF Pro; sollte das Fach dort fehlen, wird es **dort** ergänzt und nachgezogen.
2. **Private Akte, Oberfläche:** derselbe Knopf; danach die Meldung „Monat liegt im Pro-Tresor für BookLedgerPro“. Ist der Tresor gesperrt
   oder getrennt: einmal fragen, sonst wie heute die Datei.
3. **BookLedgerPro:** im Tresorordner eine Übergabe mit `portemonnaie-JJJJ-MM.json` erkennen (Format über `portemonnaieImport.js`, nicht am
   Namen allein) und „Einlesen“ anbieten → vorhandenes Fenster. Quittiert wird erst, wenn die Entwürfe angelegt sind; doppelte Posten
   erkennt der vorhandene Doppelten-Schlüssel.
4. **Basic** (PWA) und Windows: unverändert, Datei-Weg.

## Herkunft und Ziel wählbar (Klaus 01.12.2026)

Klaus: *„Ich möchte dann wählen in BookLedgerPro oder im Portemonnaie, wo die Daten hingehen … vielleicht stampfe ich die Familienakte
ein oder lege sie auf Eis.“*

- **Heute gibt es das Portemonnaie nur in der Private Akte.** Die Familienakte hat keines; es kommt dort höchstens später als Klon.
- **Im Portemonnaie:** beim Geben die Ziel-**Buchhaltung** in BookLedgerPro wählen (Laden, Haushalt …), gemerkt je Konto/Fach.
  Die Übergabe trägt den gewählten Namen mit.
- **In BookLedgerPro:** jede Übergabe zeigt ihre **Herkunft** („Private Akte“, später ggf. „Familienakte“) und die vorgeschlagene
  Buchhaltung; Klaus kann vor dem Einlesen eine andere wählen oder eine Herkunft ganz ausblenden („von hier nichts annehmen“).
- **Keine Abhängigkeit von der Familienakte:** der Weg funktioniert allein mit Private Akte + BookLedgerPro. Ruht die Familienakte oder
  fällt sie weg, ändert sich am Portemonnaie-Weg nichts.

## Proben

- Akte: Plugin gestellt – senden, zweimal senden (eine Übergabe), gesperrt → fragen, ohne Tresor → Datei.
- BookLedgerPro: gestellte Tresor-Übergabe → Einlese-Fenster mit den Fächern; Gegenprobe: ohne Quittung kommt sie wieder; fremdes JSON wird
  nicht als Monat gelesen.
- Rundweg mit erfundenen Posten (Bargeld, Bank, Barabhebung), Summe in BookLedgerPro = Summe im Portemonnaie.

## Was nicht passieren darf

- Nichts festschreiben ohne Tipp; nichts im Tresor löschen.
- Keine echten Daten in Proben oder im Repo; nichts veröffentlichen ohne Klaus' Wort.
