# Gerätelauf mit echten Daten (Brief `BRIEF_SITZUNG_2026-11-29_PRO-AUSGABE-KI-SORTIEREN.md` Punkt 3)

Ein Durchgang am Gerät, kein Proben-Marathon. Klaus geht die Schritte durch und meldet, wo es hakt (Bild genügt).
Nur **Blocker** (der Weg geht nicht weiter) werden gleich behoben; alles andere kommt in die Liste unten.

Fassungen: Datei-Organizer Pro 0.4.26 · Private Akte Pro 0.9.13 · Familienakte Pro 2.28.80 · Private Brain Pro 1.0.61.

| # | Schritt | Woran man sieht, dass es geht | Stand |
|---|---|---|---|
| 1 | Organizer Pro: echten Ordner wählen, einlesen | Ladebalken läuft durch, Zahl der Dateien stimmt | offen |
| 2 | Sortieren › „Mit großer KI sortieren“, Haken „KI fragt erst nach“ an | „Was sieht die KI?“ zeigt keine echten Namen, Firmen lesbar | offen |
| 3 | An Claude/ChatGPT/Gemini, Fragen der KI unter „Wer ist wer?“ lesbar, mit Platzhaltern antworten | Fragen erscheinen mit echten Angaben | offen |
| 4 | Antwort einfügen → Plan lesen → „Alles übernehmen“ | Rückweg-Prüfung ohne Warnung, „niedrig“ bleibt gelb | offen |
| 5 | Seite „Familienakte“: an Familienakte (Pro) bzw. Private Akte übergeben | Meldung „übergeben“, keine Datei fehlt | offen |
| 6 | Familienakte/Private Akte: Eingang zeigt die Vorschläge, ablegen | Bereich/Absender wie im Organizer | offen |
| 7 | Tresor (SD/Gerät): Unterlage wiederfinden (Suche, Tresor-Leser) | Datei öffnet, Steckbrief stimmt | offen |
| 8 | Dasselbe einmal durch den Organizer **im Rahmen** der Privaten Akte | Übergabe bringt den Bereich mit | offen |

## Blocker (gleich behoben)

– noch keine –

## Liste für danach

- ✦ „Mit KI arbeiten“ (Familienakte): gemerkte KI-Sitzungen gibt es seit 2.28.80 nicht mehr – zurückholen oder so lassen? (Klaus' Wort)
- Mistral (Familienakte Pseudo-Fenster, Private Brain Pro): fragt nicht nach, ein Schuss über die Schnittstelle – bewusst so.

## Reste aus dem Nachtauftrag (29.11. erledigt, je PR, CI grün vor dem Merge)

- Familienakte Pseudo-Fenster: „KI fragt erst nach“, „Was sieht die KI?“, „Wer ist wer?“ (PR #248). Mail-Versand braucht keinen eigenen
  Schritt (✦ schreibt ins zuletzt benutzte Textfeld).
- Private Brain Pro: alle neuen Sätze von „KI beim Schreiben“ auf Russisch und Polnisch (PR #174).
- Private Akte: Web-Probe zeitfest (läuft in einer Zone, in der es Mittag ist), 551 grün (PR #114).
