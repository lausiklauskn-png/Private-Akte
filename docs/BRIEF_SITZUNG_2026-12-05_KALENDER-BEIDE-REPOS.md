# Brief: Kalender-Fehler beheben – zwei Sitzungen, Familienakte und Private Akte (04.12.2026)

**Freibrief Klaus (04.12.2026, wörtlich weitergegeben):** beide Sitzungen führen selbst zusammen und veröffentlichen, sobald CI und Proben grün sind
(Familienakte: wie dort üblich; Private Akte: Android mit Update-Server, Windows, Web), Nachweis wie üblich. Codex ist raus (Kommentare nicht beachten).
Nicht auf Nicht-Laufendes warten. Am Ende kurz an die Abgleich-Sitzung melden: `session_01PwFFS4xBZGo1hWeB8Kqj2j` (gleicht beide ab), dazu die
Hauptsitzung `session_01PwFFS4Ke7YrLctcY6zBbRY`.

**Grundlage:** Klaus' Test nach Private Akte 0.9.34 / Familienakte 2.28.99, ausführlich in Private-Akte `docs/BRIEF_SITZUNG_2026-12-05_KALENDER-FEHLER-0.9.34.md`
(mit Bildern beschrieben). Laut Klaus lief es mit Familienakte 2.28.97/98 noch. Der Kalender der Akte ist der Kalender der Familienakte (Klon mit Pin,
`klone/familienakte`, nie im Klon ändern); die Akte hat nur die Hülle `src/kalender-seite.tsx`, `rahmen/kalender/seite.css`.

## Sitzung A – Familienakte (`meine-familienakte`, main `61a3e85`, 2.28.99 → 2.28.100)

1. **Knopf „Tag“ bleibt.** Heute: Tag im Kalender antippen → „Tag (n)“ erscheint; „Zeitraum“ → „Tag“ verschwindet, zurück nur über neuen Tipp oben.
   Gewünscht: solange ein Tag gewählt ist, steht „Tag (n)“ immer da, „Zeitraum“/„Alle offenen“ schalten nur die Liste (`app/mein-kalender.tsx` ~Z. 243,
   `nurTag`).
2. **Tag greift nicht beständig.** Bild Klaus (Familienakte): 17. gewählt, Liste blieb „Zeitraum (15)“, kein Chip „Tag“; mal kurz der Tag, dann wieder der
   Monat. Ursache suchen, was `nurTag` zurücksetzt (`useEffect(() => setNurTag(null), [ansicht, von])`, Neuaufbau nach Sprung/Abgleich/Neuladen,
   Seite „Fristen und Aufgaben › …“).
3. **Doppelte Kennungen (Hauptverdacht für „Stift öffnet falschen Termin“ und „Erledigt wirkt nicht“).** Stift: `setBearbeiten(e.record.id)` →
   `records.find(r => r.id === …)`; Erledigt: `updateLocalScheduleStatus` → `index.records.find(item => item.id === id …)`. Gibt es mehrere Einträge mit
   derselben Kennung, trifft beides immer den ersten (Klaus: 17.12. → 4.12., 14.12. → 1.12., 18.12. → 7.12. – eine Physio-Reihe; derselbe Termin doppelt,
   einmal erledigt, einmal offen; überfällig abgehakt bleibt überfällig). Zu tun: (a) Quelle finden – Backup einlesen/Abgleich (`abgleichAnwenden`,
   `termineEntdoppeln`, Kennung = derselbe Eintrag), Holen einer Google-Serie (`singleEvents=true`: jede Wiederholung braucht eine eigene Kennung);
   (b) nie zwei Einträge mit gleicher Kennung entstehen lassen; (c) vorhandene reparieren (beim Laden oder über „Doppelte“: zweiter bekommt neue Kennung,
   Verknüpfungen mit); (d) React-Schlüssel der Liste eindeutig. Probe: zwei Einträge gleicher Kennung an verschiedenen Tagen → Stift/Erledigt am zweiten
   treffen den zweiten; Gegenprobe heute rot.
4. **Überfällig abhaken nimmt ihn aus „Überfällig“** (vermutlich Punkt 3) – eigene Probe.
5. **Nicht bauen, nur Klaus fragen (Meldung am Ende):** sollen am Tag auch erledigte/zurückgestellte und mehrtägige Einträge stehen (heute ja, z. B.
   „Krankschreibung 26.08.–18.12.“ an jedem Tag)?
6. Ausgabe 2.28.100 mit Nachweis; dann der Sitzung B den Commit auf `main` melden (send_message, Sitzungs-Kennung steht in der Meldung der Abgleich-Sitzung).

## Sitzung B – Private Akte (`Private-Akte`, ab `main`, 0.9.34 → 0.9.35, Code 125)

1. **Glocke aus dem Kasten „Notizen“** – dort nur der Notizzettel (`data-pa-eingabe=notiz`); die Erinnerung bleibt oben (Leiste der Akte, `?notiz=1`).
   `notizKnopf` in `src/kalender-seite.tsx`; Proben `tests/kalender-eingabe.cjs` und `probe.cjs` (Z. ~308 erwartet die Glocke im Kopf der Notizen) anpassen.
2. **Kästen gleich groß wie in der Familienakte** (Klaus: „Container unterschiedlich groß, sieht nicht genauso aus“) – `rahmen/kalender/seite.css`.
3. **Sprung in die Mitte:** Tag antippen springt in der Akte zur Stelle, bringt die Einträge aber nicht in die Mitte; mit dem Mausrad nicht zu treffen
   (Familienakte richtig). Verdacht: Liste rollt in sich (Block „Breiter Bildschirm“ in `seite.css`), der Sprung rollt die Seite.
4. **Stift öffnet falschen Termin – nur in der Akte** (Klaus: in der Familienakte richtig). Darum besonders prüfen, ob die **Akte** doppelte Kennungen
   erzeugt: Backup einlesen der Akte (`kalenderWahl` seit 0.9.32, `sicherung.importieren` in `src/tresor.ts`), Kalender über `?tag=`/Glocke, Abgleich.
   `tests/kalender-tag-stift.cjs` (heute ohne Fehler mit frischen Einträgen) um den Fall „gleiche Kennung“ erweitern.
5. Sobald Sitzung A auf `main` ist: Klon `familienakte` nachziehen (`node tools/klon-nachziehen.mjs familienakte --quelle <Klon> --stand <commit>`,
   `git add -f klone/`, `npm test`), Bau neu, alle Kalender-Proben (`kalender-eingabe`, `kalender-breit`, `kalender-tag-stift`, `probe.cjs`, `akte-0926`,
   `ein-arbeitsplatz`), Fassung 0.9.35 an allen Stellen wie bei 0.9.34 (`sw.js`, `app.js`, `index.html`, `android/app/build.gradle`, `windows/…`,
   `tests/probe.cjs`, `tests/copilot.cjs`), ausgeben, Nachweis `docs/VEROEFFENTLICHUNG-0.9.35.md`, `CLAUDE.md`. Bis A fertig ist, B1–B4 bauen.
