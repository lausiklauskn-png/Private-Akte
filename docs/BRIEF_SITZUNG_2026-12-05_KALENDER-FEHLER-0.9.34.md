# Brief: Kalender der Privaten Akte – Fehler aus Klaus' Test von 0.9.34 (Notiz 04.12.2026)

Klaus 04.12.2026 nach 0.9.34 (Klon `familienakte` @ `61a3e85`, 2.28.99): „Dieser Kalender macht mich wahnsinnig.“ Laut Klaus lief in der
Familienakte-Fassung davor alles („97 … es könnte auch die 98 gewesen sein“). Zuerst klären, ob die Fehler aus dem Klon (Familienakte) oder aus der
Hülle (`src/kalender-seite.tsx`, `rahmen/kalender/seite.css`) kommen; Klon-Fehler nur in der Familienakte beheben und dann nachziehen, nie im Klon.

## Die Punkte (Klaus' Worte zusammengefasst)

1. **Kästen ungleich groß** – die Container im Kalender der Akte sind unterschiedlich groß, es sieht nicht aus wie in der Familienakte.
2. **Überfällig abhaken wirkt nicht** – Haken an einem überfälligen Eintrag meldet „erledigt“, der Eintrag bleibt aber unter „überfällig“.
3. **Tag antippen zeigt den ganzen Monat** – nach dem Tipp auf einen Tag stehen kurz die Einträge des Tages da, dann kommen wieder alle des Monats
   (z. B. 17.: 3 Einträge, angezeigt 17; 18.: 2 Einträge). Nicht beständig: manchmal erst beim zweiten Tipp, manchmal gar nicht. War schon einmal
   behoben (Punkt 7a, Klon 2.28.98: „der letzte Tipp auf einen Tag zeigt nur diesen Tag – ‚Zeitraum‘ zeigt wieder alle“; `nurTag`/`data-mk-umfang`
   in `app/mein-kalender.tsx`). Verdacht: etwas setzt `nurTag` nach dem Tipp zurück (Neuladen der Daten, `meinKalenderOeffnen`, Abgleich, das neue
   Eingabefenster?).
4. **Stift öffnet den falschen Termin** – Stift an einem Eintrag vom 17.12. öffnet einen vom 4.12., einer vom 14. öffnet den 1.12., Tag 18 → 7.12.
   Sieht aus wie ein Index in der falschen Liste (gefilterte Tagesliste gegen ganze Liste des Monats) – zusammen mit Punkt 3 ansehen.
5. **Doppelt im Kasten „Notizen“** – Glocke (Erinnerung) und Notizzettel stehen beide im Kopf der Notizen und tun fast dasselbe. Klaus will dort nur
   den **Notizzettel mit Stift**; die Glocke steht schon oben bei der Erinnerung und **kann im Kasten raus** (`notizKnopf` in `src/kalender-seite.tsx`,
   seit 0.9.34 `NotizKnopf` + `data-pa-eingabe=notiz`).
6. **Abgleich mit dem Kalender der Familienakte** – beide sollen gleich laufen; prüfen, ob Punkte 2–4 dort genauso auftreten (2.28.99) und ob sie in
   2.28.97/2.28.98 nicht da waren.

## Nachtrag Klaus 04.12. (Gegentest in der Familienakte 2.28.99)

- **Punkt 3 auch in der Familienakte:** Tag antippen zeigt dort ebenso den ganzen Monat statt nur der Einträge des Tages → Fehler im Kern des Kalenders
  (`app/mein-kalender.tsx`, Familienakte), dort beheben und nachziehen.
- **Punkt 4 dort nicht:** in der Familienakte stimmen Reihenfolge und Stift (der richtige Termin öffnet). Der falsche Termin ist also nur in der Akte →
  Hülle/Rahmen prüfen (`src/kalender-seite.tsx`, Liste nach freiem Platz `--mk-liste-rest` in `seite.css`, Sprung).
- **Neu – Sprung nicht in die Mitte (nur Akte):** 14.12. mit 2 Terminen – die Liste springt hin, bringt die Einträge aber nicht in die Mitte der Anzeige;
  mit dem Mausrad ist der Punkt nicht zu treffen. In der Familienakte stimmt es. Verdacht: die Liste rollt in sich (Block „Breiter Bildschirm“ in
  `rahmen/kalender/seite.css`), `scrollIntoView` des Klons rollt aber die Seite.

## Abgleich 04.12. mittags (Klaus' Bild 13:34, links Akte 0.9.34, rechts Familienakte 2.28.99, beide 17.12. angetippt)

- **Akte:** „Tag (3)“ greift. Die drei sind: „Krankschreibung Schnappfinger“ **26.08. bis 18.12.** (läuft über den 17., zählt darum mit), „Physiotherapie
  Schulter Sport 17.12. 14:00 · erledigt“ und dieselbe noch einmal offen. Mehr als erwartet heißt hier: **erledigte und mehrtägige Einträge zählen am Tag
  mit**, und der Physio-Termin steht doppelt (einmal erledigt, einmal offen → „Doppelte“ bzw. Holen aus Google prüfen). Zu entscheiden: am Tag nur Offene
  zeigen? Mehrtägige gesondert?
- **Familienakte:** 17 ist gewählt, die Liste bleibt aber „In diesem Zeitraum“ (15), **kein Chip „Tag“** – dort greift der Tag gar nicht (Seite „Fristen
  und Aufgaben › Dr.Drews“). Verdacht: `useEffect(() => setNurTag(null), [ansicht, von])` in `app/mein-kalender.tsx` oder ein Neuaufbau der Seite nach dem
  Tipp (Pfad/Sprung) setzt `nurTag` zurück. In der Familienakte nachstellen.
- **Richtigstellung Klaus (04.12.):** „In Privatakte funktioniert das richtig … 17.12. → Frist 17.12.“ meinte die **Familienakte**. Dort öffnet der Stift
  den richtigen Termin; **in der Akte funktioniert es nicht richtig** (falscher Termin, Monat statt Tag, nicht beständig). Dass das Bild links „Tag (3)“
  zeigt, ist ein Moment, in dem es gerade greift – der Fehler in der Akte kommt und geht.
- **Nachgestellt hier (Akte, erfundene Einträge 5./7./14.×2/17.×3/18.×2/25., 1280 und 1000 px):** Tag 17 → 3, Tag 18 → 2, Tag 14 → 2, auch nach 2,5 s; Stift
  öffnet in Tag und Zeitraum (10 Einträge) jedes Mal genau den Eintrag. Probe `tests/kalender-tag-stift.cjs`. Die Fehler „Monat statt Tag“ und „falscher
  Termin“ in der Akte traten mit diesen Daten nicht auf – nächster Versuch: geteilter Bildschirm (≈ 1000 px), viele Einträge mit langer Liste, Einträge
  aus Google, Kalender über die Glocke/`?tag=` geöffnet, nach Abgleich.

## Nachtrag Klaus 04.12. – Knopf „Tag“ verschwindet

- Tipp auf einen Tag in der Monatsansicht → unten erscheint der Knopf „Tag (n)“. Tipp auf „Zeitraum“ → der Knopf „Tag“ **verschwindet**; zurück zum Tag
  geht nur über einen neuen Tipp oben im Kalender. Klaus erwartet, dass „Tag“ stehen bleibt und man zwischen Tag und Zeitraum hin und her schalten kann.
- Ursache im Klon (`app/mein-kalender.tsx`, Zeile ~243): der Chip „Tag“ wird nur gezeigt, solange `nurTag` gesetzt ist, und „Zeitraum“ setzt
  `setNurTag(null)`. Vorschlag: den gewählten Tag (`tag`) behalten und den Chip „Tag (n)“ immer zeigen, wenn ein Tag gewählt ist; „Zeitraum“ schaltet nur die
  Liste um. Gilt für beide Kalender → in der Familienakte bauen, dann nachziehen.

- **Bild 13:39 (Familienakte 2.28.99, 10.12. angetippt):** dort greift „Tag (1)“ jetzt; der eine Eintrag ist „Krankschreibung Schnappfinger 26.08. bis 18.12.
  · zurückgestellt“. Mehrtägige und zurückgestellte/erledigte Einträge erscheinen also an jedem Tag ihrer Spanne – mit Klaus klären, ob das so bleiben soll.
## Stift in der Liste „Zeitraum“ – Verdacht doppelte Kennung (04.12., Klaus: „keine bloße Verschiebung, ein richtiger Bug“)

- Klaus' Fälle: Stift an 17.12. → Fenster zeigt 4.12., 14.12. → 1.12., 18.12. → 7.12. Auf dem Bild sind das Einträge einer Reihe
  („Physiotherapie Rücken/Schulter Sport“ an vielen Tagen), dazu derselbe Termin doppelt (einmal erledigt, einmal offen).
- Der Stift macht `setBearbeiten(e.record.id)`, das Fenster nimmt `records.find((r) => r.id === bearbeiten)` (`app/mein-kalender.tsx` Z. 162/191) –
  **gibt es mehrere Einträge mit derselben Kennung, öffnet immer der erste** (der früheste Tag). Dasselbe trifft `updateLocalScheduleStatus`
  (`local-vault.ts` Z. 4237: `find` nach Kennung) → **„erledigt“ trifft den falschen Eintrag, der überfällige bleibt** (Punkt 2). Doppelte React-Schlüssel
  in der Liste erklären auch das unbeständige Springen der Liste (Punkt 3).
- Mit frisch angelegten Einträgen (eigene Kennungen) tritt nichts davon auf (`tests/kalender-tag-stift.cjs`: 0 falsch).
- **Zuerst prüfen:** hat Klaus' Register doppelte Kennungen? Woher – Backup einlesen (0.9.32 `kalenderWahl`, „gleiche Kennung = derselbe Eintrag“),
  `termineEntdoppeln`, Holen einer Google-Serie (`singleEvents=true`, jede Wiederholung muss eine eigene Kennung bekommen)? Dann: Kennungen beim Einlesen
  eindeutig halten, vorhandene Doppel reparieren (neue Kennung für den zweiten), und Stift/Erledigt über Kennung **und** Tag. Probe: zwei Einträge mit
  gleicher Kennung an verschiedenen Tagen → Stift/Erledigt am zweiten trifft den zweiten (Gegenprobe heute rot).

## Vorgehen

- Probe nach dem Muster `tests/kalender-eingabe.cjs`/`kalender-breit.cjs`: Einträge an mehreren Tagen, Tag antippen → nur dieser Tag (auch nach
  Neuladen/Abgleich, mehrfach hin und her), Stift an jedem Eintrag öffnet genau diesen, überfällig abhaken → aus „überfällig“ heraus. Gegenprobe rot.
- Fehler im Klon → Brief/PR in der Familienakte, dann `node tools/klon-nachziehen.mjs familienakte --quelle …`; Fehler in der Hülle → hier.
- Danach Fassung 0.9.35 (Code 125), alle Stellen wie bei 0.9.34, ausgeben mit Nachweis.
