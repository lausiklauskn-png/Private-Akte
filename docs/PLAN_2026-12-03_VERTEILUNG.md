# Verteilung 03.12.2026 – drei Bausitzungen parallel (Familienakte · Datei-Organizer · Private Akte)

Grundlage: Brief der Familienakte `docs/BRIEF_SITZUNG_2026-12-03_AN-PRIVATE-AKTE-VERTEILEN.md` (Kopie hier, Quelle Meine-Familienakte
PR #291 @ `779626e`), dort Plan `docs/PLAN_2026-12-02_VEREINFACHEN.md` › „Gerätetest 03.12. mittags“ (Punkte 1–12c) und
`BRIEF_ABSCHLUSS_2026-12-03_GERAETETEST-2.28.96.md`; hier `docs/PLAN_2026-12-03_VORBEREITUNG.md` (Punkte 1–3, 2a), CLAUDE.md, Gesamtplan.

**Klaus 03.12.:** mehrere Sitzungen parallel, **keine wartet auf eine andere**, jede arbeitet bis alles fertig ist. **Freibrief für alle:**
selbstständig zusammenführen und veröffentlichen (APK und Windows), damit Klaus danach Private Akte und Familienakte nebeneinander prüfen kann.

**Fest:** Familienakte 2.28.96 ist veröffentlicht (`main` @ `1a116f1`), nächste 2.28.97. Der Kalender der Privaten Akte kommt aus der
Familienakte @ `1a116f1`. „Bestand prüfen“ wird in der Akte nicht nachgebaut.

## Repos je Sitzung (zum Hereinholen)

| Sitzung | baut in (schreiben) | liest nur |
|---|---|---|
| **S1 Familienakte 2.28.97** | `lausiklauskn-png/Meine-Familienakte` | `lausiklauskn-png/Datei-Organizer` (Quelle für `lib/pdfkennung.ts` mit Pin), `lausiklauskn-png/Private-Akte` (diese Datei) |
| **S2 Datei-Organizer** | `lausiklauskn-png/Datei-Organizer` | `lausiklauskn-png/Private-Akte` (diese Datei); bei Bedarf `lausiklauskn-png/Meine-Familienakte` (Tresor-Paket nachsehen) |
| **S3 Private Akte 0.9.26** | `lausiklauskn-png/Private-Akte` | `lausiklauskn-png/Meine-Familienakte` (Stand `1a116f1` für den Klon), `lausiklauskn-png/Datei-Organizer` (nur falls der Klon nachgezogen wird) |

Nicht in dieser Runde (geprüft, keine Änderung nötig): **BookLedgerPro** nimmt vom Organizer nur `kern-js/erkennen.js`/`kategorien.js`
(Sortier-Kern) – Fingerabdruck-Liste und Fassungs-Erkennung berühren das nicht. **Private Brain Pro** sortiert nicht über den Organizer und
liest kein Akten-Fach; die Liste kommt dort erst mit einem eigenen Auftrag. **Workflow PDF Pro** (Quelle des Tresor-Pakets): bleibt unberührt,
weil die Liste in ein **vorhandenes** Fach geht (siehe Format) – kein neues Fach, also kein Nachziehen des Tresor-Pakets in allen Apps.

## Warum niemand warten muss

Der Brief der Familienakte nennt die Reihenfolge Familienakte (Format) → Organizer → Private Akte. Damit keine Sitzung wartet, ist das
**Format der Fingerabdruck-Liste hier schon festgelegt** (Abschnitt „Format“). S1 schreibt danach, S2 liest danach und probt mit einer
gestellten Liste, S3 braucht die Liste in dieser Runde nicht. Ändert S1 am Format etwas, gilt: nur Felder **hinzufügen** (nie umbenennen,
nie entfernen), `fassung` bleibt 1; S2 übergeht unbekannte Felder. Die Fassungs-Erkennung `lib/pdfkennung.ts` pinnt S1 vom heutigen
`main` des Organizers; ändert S2 sie, zieht die Familienakte später nach (wie im Brief vorgesehen). Die Private Akte hat `pdfkennung.ts`
schon im Klon `klone/datei-organizer/lib/` und braucht dafür nicht auf S2 zu warten.

## Format der Fingerabdruck-Liste (Fassung 1, festgelegt 03.12.)

- **Wo:** Tresorordner, im **eigenen Fach der Akte**: Familienakte → Fach `familienakte` (Ordner „Familienakte“, schreiben darf nur die
  Familienakte; lesen dürfen alle Apps – das Tresor-Paket prüft beim Lesen kein Fach, nur beim Schreiben, `TresorOrdner.java`).
  Name des Eintrags: `fingerabdruecke-familienakte.json`. Verschlüsselt wie jeder Eintrag des Fachs (Fach-Schlüssel, Tresor-Paket).
  Wird ersetzt, nicht angehängt (eine Datei je App und Gerät).
- **Wann:** nach jedem Ablegen, Herausnehmen und nach „Geräte abgleichen“ neu (gebündelt, höchstens alle 30 s). Fehlt der Tresor: nichts.
- **Inhalt (JSON, UTF-8):**

```json
{
  "format": "fingerabdruecke",
  "fassung": 1,
  "app": "familienakte",
  "geraet": "<zufällige Kennung dieses Geräts, kein Name>",
  "stand": "2026-12-03T14:00:00Z",
  "eintraege": [
    {
      "sha256": "<64 Hex-Zeichen, Prüfsumme der Datei>",
      "pdfKennung": "<Herkunftskennung aus lib/pdfkennung.ts oder null>",
      "absender": "<Absender oder null>",
      "datum": "<JJJJ-MM-TT oder null>",
      "titel": "<Titel oder null>",
      "groesse": 12345
    }
  ]
}
```

- **Kein Inhalt:** kein Text, keine Notiz, keine Person, kein Pfad, keine Akte. Nur, was zum Wiedererkennen nötig ist.
- **Lesen (Organizer):** gleiche `sha256` → „schon in der Akte“ (geht nicht mit); gleiche `pdfKennung` bei anderer Prüfsumme, sonst
  gleicher Absender + Datum + ähnlicher Titel → „ähnlich wie … in der Akte“ (Beide behalten / Weglassen). Unbekannte Felder übergehen;
  `fassung` > 1 → Liste nicht benutzen, Hinweis.
- **Private Akte:** schreibt die Liste erst mit dem Geräteabgleich (später, eigener Auftrag). Sie hat heute **kein eigenes Fach** im Tresor
  (nur das Übergabefach `Eingang-Private-Akte`); ein Fach `private-akte` kommt dann über das Tresor-Paket (Workflow PDF Pro) dazu.

## Abgleich: Punkte der Familienakte gegen die Aufträge der Privaten Akte

| Punkt (Familienakte, Gerätetest 03.12. mittags) | Familienakte (S1) | Private Akte (S3) – eigener Eingang, Stand 0.9.25 |
|---|---|---|
| 6 „Zuordnung stimmt“ + Bestätigen geht nicht, Eingaben weg | **zuerst** beheben | betrifft nur das Prüf-Fenster der Familienakte – die Akte hat es nicht |
| 1 Knöpfe an der Eingangszeile flacher/kleiner | bauen | Zeilen haben Auge/Stift/Papierkorb (flach); bei großer Schrift prüfen |
| 2 „Zuordnung prüfen“ scrollt nicht ganz hoch | bauen | Steckbrief klappt unter der Zeile auf – kein Fenster; prüfen, dass er ganz im Bild ist |
| 3 Löschen fehlt (Zeile, Prüf-Fenster, zu große Datei) | bauen | Papierkorb an jeder Zeile vorhanden; **zu große Datei** im Pro-Tresor-Eingang/Organizer-Übergabe: Löschen statt nur Abbrechen prüfen und ergänzen |
| 4 neuer Lebensbereich/Dokumentenart beim Prüfen wird nicht angelegt | bauen | eigener Bereich beim Stift eintippen geht (`bereichSetzen`); **neue Dokumentenart** gibt es nicht – ergänzen, wenn die Art dort wählbar ist |
| 5 „Lebensbereich“ / „Bereich“ doppelt | nicht ändern (Klaus) | – |
| 7 Kästen der Eingangszentrale einklappbar | bauen | Akte hat keine Eingangszentrale – entfällt |
| 8 Eingang als eine Zeile, Tipp klappt auf | bauen | so seit 0.7.6 – bleibt |
| 9 Organizer-Eingeordnetes ohne „Prüfung erforderlich“ | bauen | so seit 0.9.16 (geht nicht in den Eingang), „von KI“ sichtbar – bleibt |
| 10 zwei Wege zu denselben Unterlagen | prüfen, zusammenlegen | Akte hat einen Eingang – entfällt |
| 11 „Bestand prüfen“ aus dem Menü | bauen (Code still) | nicht nachbauen (fest) |
| 12/12a „ähnlich wie … in der Akte“ mit `pdfkennung.ts` (Pin) | bauen | **bauen** an Eingang und Organizer-Übergabe (`fOrdner`), mit `klone/datei-organizer/lib/pdfkennung.ts` (schon im Klon), Auge / Beide behalten / Löschen |
| 12b Fingerabdruck-Liste schreiben | bauen (Format oben) | später mit dem Geräteabgleich |
| 12c je Gerät ein Tresor, Liste nach „Geräte abgleichen“ | bauen | später mit dem Geräteabgleich |
| Organizer liest die Liste (Brief B) | – | – (S2) |
| Kalender @ `1a116f1` (Brief C) | – | **bauen** nach Vorbereitung Punkt 2/2a |
| Weitere 2.28.96: „Als Nächstes“, Passwort anzeigen, Abbrechen öffnet Ordnerwahl neu | – | **bauen** (Vorbereitung Punkt 1, Ablauf 6) |
| Vorbereitung Punkt 1 Aktenschrank, Punkt 3 Leiste | – | **bauen** |
| Offen aus 0.9.22: rote Kalender-Meldung „Browser-Datentresor nicht erreichbar“ (`removeEntry`) | **nachsehen und beheben**, liegt im Kalender-Code der Familienakte | kommt mit dem nächsten Klon-Stand |

**Widersprüche, auf Klaus' Wort aufgelöst (keine Rückfrage nötig):**
1. Brief: „Private Akte nach 2.28.97 nachziehen“ ↔ Klaus: „niemand wartet“. Die Eingangspunkte betreffen den **eigenen** Eingang der Akte
   (die Hülle bündelt die Eingangszentrale der Familienakte nicht). S3 baut die passenden Punkte darum selbst und wartet nicht auf 2.28.97.
   Der Klon bleibt auf `1a116f1`; ein späteres Nachziehen auf 2.28.97 ist ein eigener kleiner Auftrag.
2. Vorbereitung: „Leiste – erst die Vorschau zeigen“ ↔ Freibrief „durcharbeiten bis fertig“. **Klaus 03.12. bestätigt:** eine Vorschau
   muss nicht gemacht werden, S3 baut gleich, ohne auf ein Ja zu warten.

## S1 – Familienakte 2.28.97 (Repo Meine-Familienakte)

Reihenfolge: 6 → 3 → 4 → 8, 1, 2 → 7 → 9 → 10 → 11 → 12a (Pin `pdfkennung.ts` vom Organizer-`main`) → 12 → 12b (Format oben) → 12c →
rote Kalender-Meldung (`removeEntry`). Brief an den Organizer: entfällt (Format steht hier); stattdessen im Abschlussbrief den Pin und
das geschriebene Format bestätigen. Proben grün, Fassung 2.28.97, veröffentlichen (Tags `android-v2.28.97`, `windows-v2.28.97`, `server=ja`,
danach Marktplatz `v2.28.97`).

## S2 – Datei-Organizer (Repo Datei-Organizer)

Beim Einlesen (Pro, Android) die Liste aus dem Tresor lesen – **nur** `fingerabdruecke-familienakte.json` im Fach `familienakte`, nie die
Akte selbst. Markierung „schon in der Akte“ (geht nicht mit) und „ähnlich wie … in der Akte“ (Beide behalten / Weglassen), Bedienung wie
bei den eigenen Doppelten. Ohne Tresor oder ohne Liste: wie heute. Probe mit gestellter Liste (Format oben), Gegenprobe. Browser-Fassung
(Basic) unverändert. `lib/pdfkennung.ts` darf sich ändern, dann im Abschlussbrief vermerken (die Familienakte zieht nach). Fassung erhöhen,
veröffentlichen wie dort üblich (APK, Windows, Web).

## S3 – Private Akte 0.9.26 (Repo Private-Akte)

> **Erledigt 03.12.2026:** gebaut und ausgegeben, siehe `docs/BRIEF_ABSCHLUSS_2026-12-03_BAUSITZUNG-0.9.26.md`.

Reihenfolge: (1) Klon `familienakte` auf `1a116f1` nachziehen (`klon-nachziehen.mjs … --stand 1a116f1`, `--pruefen`, `npm run bau`), alle
Proben, Kalender nach Vorbereitung 2/2a (Notizen/Tagebuch wie 0.9.25, kein `onTagebuch`, `[data-mk-notizen]` aus, kein Tagebuch-Formular,
Notiz-Knopf oben bleibt) → (2) „Passwort anzeigen“, Abbrechen öffnet Ordnerwahl neu, „Als Nächstes“ → (3) Vorbereitung Punkt 1
Aktenschrank → (4) Eingang: 12/12a „ähnlich wie … in der Akte“ mit `pdfkennung.ts` aus dem Klon, Löschen zu großer Dateien (3),
neue Dokumentenart (4), große Schrift (1) → (5) Vorbereitung Punkt 3 Leiste (ohne Vorschau, gleich bauen – Klaus 03.12.) → (6) Proben, Fassung 0.9.26
(Code 116), veröffentlichen (Android „Android-App signiert“ mit `veroeffentlichen = ja`, danach `windows.yml` mit `veroeffentlichen = ja`),
Nachweis `docs/VEROEFFENTLICHUNG-0.9.26.md`, Abschlussbrief mit Prüfliste. Später, nicht jetzt: Geräteabgleich + Fingerabdruck-Liste.

## Startaufträge

S1:
```
Familienakte, Bausitzung 2.28.97. Freibrief: selbstständig, ohne Rückfragen, zusammenführen und veröffentlichen. Repo Meine-Familienakte bauen;
Datei-Organizer und Private-Akte nur lesen. Lies CLAUDE.md, im Plan docs/PLAN_2026-12-02_VEREINFACHEN.md „Gerätetest 03.12. mittags“
(Punkte 1–12c) und im Repo Private-Akte docs/PLAN_2026-12-03_VERTEILUNG.md (Abschnitte „Format der Fingerabdruck-Liste“ und „S1“).
Zuerst Punkt 6 („Zuordnung stimmt“ + Bestätigen, Eingaben weg) finden und beheben, dann der Reihe nach wie in S1; 12a: lib/pdfkennung.ts vom
Datei-Organizer main byte-gleich mit Pin; 12b genau im festgelegten Format (nur Felder hinzufügen, nie umbenennen). Dazu die rote
Kalender-Meldung „Browser-Datentresor nicht erreichbar“ (removeEntry) untersuchen und beheben. Proben mit Gegenproben grün, Fassung 2.28.97,
veröffentlichen (android-v2.28.97, windows-v2.28.97, server=ja, danach Marktplatz). Abschlussbrief mit Pin, Format, Prüfliste.
```

S2:
```
Datei-Organizer, Bausitzung Fingerabdruck-Liste. Freibrief: selbstständig, ohne Rückfragen, zusammenführen und veröffentlichen. Repo
Datei-Organizer bauen; Private-Akte nur lesen. Lies CLAUDE.md und im Repo Private-Akte docs/PLAN_2026-12-03_VERTEILUNG.md (Abschnitte
„Format der Fingerabdruck-Liste“ und „S2“). Nicht auf die Familienakte warten: gegen das festgelegte Format bauen und mit einer gestellten
Liste proben. Beim Einlesen (Pro) nur fingerabdruecke-familienakte.json im Tresor-Fach familienakte lesen; „schon in der Akte“ (geht nicht
mit) und „ähnlich wie … in der Akte“ (Beide behalten / Weglassen) wie bei den eigenen Doppelten. Ohne Tresor/Liste wie heute. Proben mit
Gegenprobe, Fassung erhöhen, veröffentlichen (APK, Windows, Web). Abschlussbrief; Änderungen an lib/pdfkennung.ts dort nennen.
```

S3:
```
Private Akte, Bausitzung 0.9.26. Freibrief: selbstständig, ohne Rückfragen, zusammenführen und veröffentlichen. Repo Private-Akte bauen;
Meine-Familienakte nur lesen. Lies CLAUDE.md, docs/PLAN_2026-12-03_VERTEILUNG.md (Abschnitt „S3“, Abgleich-Tabelle) und
docs/PLAN_2026-12-03_VORBEREITUNG.md (Punkte 1–3, 2a). Zuerst den Klon familienakte auf 1a116f1 (2.28.96) nachziehen, npm run bau, alle Proben;
Kalender nach 2/2a (Notizen/Tagebuch bleiben wie 0.9.25, Knöpfe des Klons treten zurück, kein Tagebuch-Formular, Notiz-Knopf oben bleibt).
Dann Passwort anzeigen, Abbrechen öffnet Ordnerwahl neu, „Als Nächstes“, Aktenschrank (Punkt 1), Eingang (12/12a mit pdfkennung.ts aus dem
Klon, Löschen zu großer Dateien, neue Dokumentenart, große Schrift), Leiste (Punkt 3, ohne Vorschau, gleich bauen – Klaus 03.12.). Nicht auf andere
Sitzungen warten. Proben mit Gegenproben, Fassung 0.9.26 (Code 116), veröffentlichen (Android, dann Windows), Nachweis, Abschlussbrief mit Prüfliste.
```
