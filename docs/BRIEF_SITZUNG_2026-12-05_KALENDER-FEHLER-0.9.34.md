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

## Vorgehen

- Probe nach dem Muster `tests/kalender-eingabe.cjs`/`kalender-breit.cjs`: Einträge an mehreren Tagen, Tag antippen → nur dieser Tag (auch nach
  Neuladen/Abgleich, mehrfach hin und her), Stift an jedem Eintrag öffnet genau diesen, überfällig abhaken → aus „überfällig“ heraus. Gegenprobe rot.
- Fehler im Klon → Brief/PR in der Familienakte, dann `node tools/klon-nachziehen.mjs familienakte --quelle …`; Fehler in der Hülle → hier.
- Danach Fassung 0.9.35 (Code 125), alle Stellen wie bei 0.9.34, ausgeben mit Nachweis.
