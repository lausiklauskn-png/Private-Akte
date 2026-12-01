# Brief für die nächste Sitzung: „Mit KI arbeiten“ in der Privaten Akte (kleiner Co-Pilot)

Klaus 01.12.2026 (abends, in der Sitzung „Direkt mit Claude“ der Familienakte): dasselbe Werkzeug wie in der Familienakte und in
Private Brain Pro soll in die **Private Akte** – als **kleiner Co-Pilot** (klein = nur die Eingabe mit Sprache; größer gezogen = das
ganze Fenster), mit **Verbindung zu Private Brain in der Akte, zum Portemonnaie, zum Datei-Organizer, zu Workflow PDF, zum
Kalender (ganz: Termine, Fristen, Erinnerungen, Notizen) und zum Familienbüro**. Klaus dazu: „Wenn ich von der Privatakte aus alles
steuern kann, dann brauchen wir ja nur einen“ – **ein** Co-Pilot, der mitgeht: er bleibt liegen, wenn der Datei-Organizer oder
Workflow PDF aufgeht, und man arbeitet dort mit ihm weiter. Vorher einmal einrichten (API-Schlüssel, Sprache), danach arbeiten wie in der Familienakte. Grund: die Familienakte
gibt Klaus weiter; die Private Akte ist seine eigene App und soll dasselbe allein können. Ein Abo-Weg kommt später (Plan liegt vor).

## Was es schon gibt (nicht neu schreiben)

| Baustein | Wo | Stand |
|---|---|---|
| Kern (Auftrag fahren, Werkzeuge, Vorschläge, Kosten, Schlüssel) | Meine-Familienakte `lib/claudekern/` | Fassung 2.28.91; feste Liste: sechs lesende Werkzeuge, fünf Vorschläge; `zuschnitt` = Auswahl daraus und eigene Anweisung für eine zweite App |
| Tor (Maske, Rückweg-Prüfung), Anschluss an die Akte | Meine-Familienakte `lib/claude-tor.ts`, `lib/claude-akte.ts`, `lib/maske.ts` | wie oben |
| Fenster in React (schwebend, klein/normal/voll, Karten, Modellwahl) | Meine-Familienakte `app/claude-chat.tsx`, `app/fliegend.tsx`, `app/ki-auftrag-dialog.tsx` | wie oben |
| Dasselbe ohne React (eine Datei, zwei Wege „Kopieren und einfügen“ · „Direkt mit Claude“, ✦-Knopf, Mikrofon) | Privat-Brain-Pro `assets/claude-direkt.js` / `.css`, Pin-Werkzeug `tools/claudekern-nachziehen.mjs`, SDK als eine lokale Datei `vendor/anthropic-sdk/` | Version 1.0.64 |
| Plan mit allen Stufen (K0–K7, V1–V4, Abo über Server, Spiegelklon S0–S3) | Meine-Familienakte `docs/PLAN_2026-12-01_CLAUDE-ZUGANG.md` | K1, K2, K3, V1 gebaut; K7 = Private Brain Pro gebaut |
| Bedienung und Regeln in Private Brain Pro | Privat-Brain-Pro `docs/DIREKT-MIT-CLAUDE.md` | |

In der Privaten Akte: Hülle `index.html`, `app.js`, `app.css` (von Hand, ohne React), Brücke `src/tresor.ts` → `tresor.js`
(`npm run bau`, esbuild), `window.PrivateAkteTresor` mit `tresor`, `sicherung`, `organizer`, `diktat`, `bedeutung`, `kalender`, `akten`,
`geld`, `bank`, `kopie`, `kisort`; Sprache `sprache.js` (Google oder Whisper, Wahl `pb_sprache_v1`); Klone unter `klone/` mit Pin
(`klone/*.herkunft.json`; Familienakte dort noch @ `4d59962`, also **vor** K1 – der Kern fehlt im Klon, bis er nachgezogen ist).

## Vorschlag für den Bau (Reihenfolge)

0. **Erst Vorschau** (Regel der Privaten Akte: Sichtbares zeigt man Klaus zuerst): der ✦-Knopf und das Fenster in drei Größen in der
   Hülle der Akte, am Handy und am Tablet, im Stil des Familienbüros. Keine Erklärsätze; Erklärungen hinter ⓘ.
1. **Klone nachziehen** (nie von Hand): `familienakte` auf den Stand mit 2.28.91 (oder neuer), `privat-brain-pro` auf 1.0.64 (oder neuer)
   (`node tools/klon-nachziehen.mjs <name> --quelle <pfad> --stand <commit>`, danach `--pruefen`). Damit liegt der Kern byte-gleich unter
   `klone/familienakte/lib/claudekern/` und braucht keinen zweiten Pin.
2. **Kern, Tor und Maske in die Brücke bündeln** (`src/tresor.ts` oder eine eigene `src/claude.ts` → `claude.js`): Import aus dem Klon,
   wie heute schon Suche, Kalender und Tresor. Das SDK entweder mitbündeln (esbuild ist da) oder die gepinnte Datei aus dem Klon von
   Private Brain Pro laden – eine Fassung, nicht zwei.
3. **Fenster der Hülle, eines für alles**: es liegt in der Hülle **über** dem Rahmen der Tools (`#rahmenort`) und bleibt beim Öffnen
   und Schließen eines Tools offen, an seinem Platz und mit seinem Gespräch. Es weiß, welches Tool gerade offen ist (Organizer,
   Workflow PDF, Kalender, Private Brain, Portemonnaie) und bietet dort die passenden kurzen Wege an. Am einfachsten nach dem Muster `assets/claude-direkt.js` aus Private Brain Pro (kein React), mit denselben
   Regeln: zwei Wege, klein = Eingabe mit Mikrofon, verschieben, Platz gemerkt, kein Schleier. Das Mikrofon nimmt die Weiche aus
   `sprache.js` (Google oder Whisper auf dem Gerät).
4. **Lesen in der Akte**: `suchen`, `unterlage_lesen`, `uebersicht` über `T().tresor` und die Suche der Akte (Wortsuche, auf Wunsch
   Bedeutung); Kennungen U1 … je Gespräch; Gesundheit nur nach Ja, je Auftrag.
5. **Vorschläge als Karte** (geändert wird nur beim Tipp auf „Bestätigen“, mit „Rückgängig“ wo es geht): Termin/Frist und Notiz
   (`T().kalender`), Einordnen in Bereich, Person, Akte (`T().akten`, `T().bereichSetzen`), Eingang ablegen oder aussortieren
   (Eingang der Akte und „Aus dem Pro-Tresor holen“).
6. **Die sechs Verbindungen** (je eine kleine Stufe, jede mit eigener Probe):
   - **Kalender, ganz**: lesen, was ansteht (Termine, Fristen, Aufgaben, Erinnerungen, Notizen: `T().kalender.termine()`); Vorschläge
     als Karte: Termin oder Frist eintragen (Tag, Uhrzeit, „Erinnern lassen“), Notiz anlegen, erledigen; aus einer Unterlage oder Mail
     heraus „Termin dazu“. Gesprochenes Datum erkennt der Klon schon („morgen um 9 Uhr“, „am nächsten Tag“, „um halb drei“). Ob ein
     bestätigter Termin auch in den verbundenen Kalender (Google, Microsoft) geht, folgt der Einstellung im Kalender.
   - **Private Brain in der Akte**: in der Android-App Mail suchen, lesen, Entwurf vorschlagen über `ProMail` (die MainActivity der
     Akte erbt die von Private Brain Pro) – wie K3 in der Familienakte; Entwurf öffnet das Schreibfenster von Private Brain im Rahmen
     (`PBLiveMail.entwurf`). Gesendet wird nie vom Co-Piloten.
   - **Portemonnaie**: lesen (Monat, Summe, Posten: `T().geld`, `T().bank.bericht`); Vorschlag „Posten eintragen“ (Geld rein/raus,
     Betrag, Tag, wofür) als Karte.
   - **Datei-Organizer**: „Was wartet im Eingang?“ und „Mit großer KI sortieren“ (gibt es schon: `T().kisort`) aus dem Fenster
     anstoßen; Vorschlag „im Organizer öffnen“.
   - **Workflow PDF**: Vorschlag „Unterlage in Workflow PDF öffnen“ bzw. „Scannen“ – öffnet nur, ändert nichts.
   - **Familienbüro**: bleibt eine eigene App (AGPL wegen ONLYOFFICE, kommt nicht in die Akte). Verbindung = aufrufen und eine
     Unterlage oder einen Entwurfstext dorthin geben (Teilen; später das Fach im Pro-Tresor, Gesamtplan Punkt 6).
7. **Einstellungen**: ein Kasten „Mit KI arbeiten“ (Schlüssel eintragen mit Link zur Schlüssel-Seite, Modell, Grenzen 0,50 € je
   Auftrag / 5 € je Tag, ✦-Knopf an/aus, Sprache). Schlüssel verschlüsselt und nur auf dem Gerät.
8. Proben mit erfundenen Daten und gestellter Schnittstelle; Gegenproben; dann Vorschau-Bilder an Klaus; ausgeben nur auf sein Wort.

## Was Klaus am Tablet schon gefunden hat (Familienakte, 01.12. abends) – hier von Anfang an richtig bauen

Klaus hat „Direkt mit Claude“ in der Familienakte mit echtem Schlüssel benutzt; das Ergebnis ist die Eil-Fassung 2.28.91 dort.
Für den Co-Piloten der Akte heißt das:

- **Die Wahl „durch die Maske“ / „offen“ bleibt**, bis man sie umstellt (nicht nach jedem Abschicken zurück auf die Maske).
- **Fenster und Knopf liegen über allem** – über jedem Rahmen (Datei-Organizer, Workflow PDF, Kalender, Private Brain), über dem
  Steckbrief und der Vorschau einer Unterlage, über dem Vollbild (`#vollbild`), dem Leser und jedem Fenster der Hülle. Sie hängen direkt
  am `<body>` mit der höchsten Ebene. In der Familienakte verdeckte das offene Postfach beide – das war der erste Befund am Tablet.
- **Der Schlüssel bleibt auf dem Gerät**, auch nach einem Update und ohne offenen Tresor (verschlüsselt im Speicher der App).
- **„Claude rechnet“ groß**: drei drehende Punkte mit laufender Zeit an der Stelle, an der die Antwort kommt.
- **Kleine Beträge mit drei Stellen** (0,003 €), damit die Liste der Aufträge zur Tagessumme passt.
- **Sprache ohne Google**: Claudes Schnittstelle nimmt keine Sprachaufnahmen an. Der Weg ist Whisper „Auf dem Gerät“ (gibt es in der
  Akte schon über `sprache.js`); vom Fenster aus ein kurzer Weg zur Wahl der Spracherkennung.
- **Die Maske verdeckt nur Angaben zu Personen** (Namen, Anschrift, Telefon, Konto, Ausweis- und Versicherungsnummern) – nicht die
  Begriffe der App: Bereiche, Akten, Titel, Betreff, Firmen und Behörden bleiben lesbar. In der Familienakte stand ein Bereichsname als
  ⟦NAME-1⟧ im Protokoll; Claude konnte dadurch schlecht einordnen. (Dort noch nicht geändert – hier von Anfang an so.)
- **„Profil“ gleich neben „durch die Maske / offen“** und eine Liste **„Wer ist wer?“** im Fenster (geht nie hinaus: Name 1 = …,
  Konto 1 = …), je Zeile „darf Claude sehen“ (dauerhaft freigeben, etwa der eigene Name und das eigene Konto zum Ausfüllen). Unter
  „Was hat Claude gesehen?“ ist Verdecktes deutlich gelb markiert. Klaus hat die Profile der Maske am Tablet erst nach Suchen gefunden.
- **E-Mail aus Private Brain in der Akte:** Claude sucht und liest Mails des eingebauten Private Brain (in der Android-App über
  `ProMail`), schlägt den Entwurf einer Antwort vor und kann eine Mail **in die Akte übernehmen** (ganz als `.eml` mit Anhängen,
  Bereich/Person/Akte als Vorschlag). Verschieben und Sortieren als Vorschlag-Karte; **Löschen nur auf Klaus' ausdrückliche Anweisung und
  nur die genannten Mails**, nie von sich aus. Jede Tat erst nach „Bestätigen“. Gesendet wird nie vom Co-Piloten.
- Klaus' weitere Wünsche (in der Familienakte gesammelt, dort noch nicht gebaut – hier gleich mitdenken): **Bilder** per Einfügen oder
  Hineinziehen (gehen unverdeckt hinaus, mit Hinweis); der Co-Pilot **kennt, was gerade offen ist** (Unterlage im Steckbrief oder in der
  Vorschau, PDF in Workflow PDF, die offene Mail) und schlägt vor „in Workflow PDF öffnen“ / „in eine E-Mail legen“ und **springt nach dem
  Tipp dorthin**; aus Private Brain ausgewählte Mails ganz als `.eml` mit Anhängen in die Akte geben (Wunsch für Private Brain Pro 1.0.65).

## Prüfliste – so wird am Gerät getestet, bevor etwas ausgegeben wird

Genau die Stellen, an denen es in der Familienakte gehakt hat, plus die Verbindungen der Akte:

1. **Immer vorn:** Knopf und Fenster bleiben sichtbar und bedienbar auf der Startseite, unter „Akten“, im Steckbrief und in der
   Vorschau/im Vollbild einer Unterlage, im Datei-Organizer, in Workflow PDF, im Kalender, in Private Brain (auch bei offener Mail), im
   Portemonnaie – klein, normal, Vollbild. Tool öffnen und schließen: Fenster, Platz und Gespräch bleiben.
2. **Wahl bleibt** („offen“ / „durch die Maske“) nach Abschicken, Schließen und Neustart. **Schlüssel bleibt** nach Neustart und nach
   einem Update, auch bei gesperrtem Pro-Tresor.
3. **„Claude rechnet“** ist deutlich zu sehen; Kosten je Auftrag und Tagessumme passen zusammen.
4. **Akte:** eine Unterlage suchen und lesen (mit Maske: Name wird gefunden, obwohl Claude ihn nicht sieht); Bereich, Person, Akte als
   Vorschlag – bestätigen, nachsehen, zurücknehmen. Gesundheit bleibt gesperrt bis zum Ja.
5. **Kalender:** „Erinnere mich morgen um 9 an …“ – Karte, bestätigen, steht im Kalender und in der Glocke; Notiz anlegen; „Was steht
   diese Woche an?“.
6. **Private Brain:** Mail suchen und lesen; Entwurf einer Antwort öffnet nach dem Tipp das Schreibfenster; eine Mail in die Akte
   übernehmen; Löschen geschieht nur auf ausdrückliche Anweisung.
7. **Portemonnaie:** „Was habe ich diesen Monat ausgegeben?“; „Trag 12,50 € Bäcker von heute ein“ – Karte, bestätigen, steht im Monat.
8. **Datei-Organizer / Eingang:** „Was wartet im Eingang?“; Sortier-Vorschläge bestätigen. **Workflow PDF:** „Öffne die Unterlage in
   Workflow PDF“ – springt nach dem Tipp dorthin, das Fenster bleibt. **Familienbüro:** wird aufgerufen, die Unterlage geht mit.
9. **Sprache:** Mikrofon im kleinen Fenster mit „Auf dem Gerät“ (ohne Google) und mit Google.

## Offene Fragen an Klaus (vor dem Bau klären)

1. **Neue Werkzeuge im Kern.** Die Liste im Kern ist fest (sechs lesende, fünf Vorschläge). Für Portemonnaie, Workflow PDF und
   Familienbüro braucht es neue (etwa `geld_nachsehen`, `geld_vorschlagen`, `oeffnen_vorschlagen`). Die Quelle des Kerns ist die
   Familienakte – die Klaus weitergibt. Vorschlag: der Kern bekommt eine **eigene Heimat** (eigenes kleines Repo oder Sage-Protokol),
   Familienakte, Private Brain Pro und Private Akte ziehen ihn von dort mit Pin. Ja oder nein?
2. **Ein Co-Pilot – entschieden (Klaus 01.12.):** nur einer, der überall mitgeht. Daraus folgt: der eigene ✦-Knopf von Private Brain
   (ab 1.0.64) bleibt im Rahmen der Akte aus; dafür braucht es dort einen Schalter (Änderung in Privat-Brain-Pro, dann Klon nachziehen).
   Offen ist nur: Was ein Tool im Rahmen gerade zeigt (welche Datei im Organizer markiert ist, welche PDF in Workflow PDF offen ist),
   erfährt die Hülle nur über die vorhandenen Brücken (`rahmen/organizer-bruecke.js`, `rahmen/wfpdf-bruecke.js`) – wie viel davon der
   Co-Pilot sehen soll, zeigt die Vorschau.
3. **Ein Schlüssel.** Hülle und Private Brain im Rahmen laufen in der App unter derselben Adresse. Vorschlag: ein Schlüssel für
   beide, einmal eingetragen (später gemeinsam im Pro-Tresor, Plan V3).
4. **Co-Pilot auch im Familienbüro selbst?** Klaus' Satz lässt beides zu: (a) der Co-Pilot der Akte gibt nur Dateien ans
   Familienbüro, oder (b) das Familienbüro bekommt selbst einen kleinen Co-Piloten (eigenes Repo `Familienbuero-Pro`, eigene Sitzung).
5. **„Nur EU-Anbieter zulassen“.** In Private Brain Pro sperrt der Schalter (ab Werk an) „Direkt mit Claude“ ganz. In der Akte
   gleich halten?
6. **Windows.** Mail gibt es in der Akte bisher nur in der Android-App; unter Windows liest der Co-Pilot Akte, Portemonnaie und
   Eingang, aber keine Mails.

## Später (nicht in dieser Sitzung)

Abo statt API-Schlüssel: über den eigenen Server oder über einen Spiegelklon als Seite auf claude.ai (Plan
`docs/PLAN_2026-12-01_CLAUDE-ZUGANG.md` in der Familienakte, Stufen S0–S3 und die „drei Türen“). Erst entscheiden, wenn der
Schlüssel-Weg am Gerät läuft.

## Feste Regeln (gelten weiter)

Keine Daten aus der Akte und kein Schlüssel in ein Repo oder in den Chat. Proben nur mit erfundenen Daten. Klone und gepinnte Bausteine
nie von Hand ändern. Wenig Text auf der Oberfläche. Das Gelernte wird nie gelöscht. Forschungseinträge nur nach KimHub. Nichts ausgeben
ohne Klaus' Wort. Benannte Grenze aus den Vorgänger-Sitzungen: „Direkt mit Claude“ ist noch nie gegen die echte Schnittstelle und nie
am Gerät gelaufen – der erste echte Lauf mit Klaus' Schlüssel gehört an den Anfang (Familienakte 2.28.90 oder Private Brain Pro 1.0.64).

## Startauftrag

```
Repo Private-Akte. Lies CLAUDE.md, docs/GESAMTPLAN.md und docs/BRIEF_SITZUNG_2026-12-02_MIT-KI-ARBEITEN-COPILOT.md.
Dazu in Meine-Familienakte CLAUDE.md (Abschnitte „Direkt mit Claude“, „Vorschläge“, „✦-Fenster schwebend“, „Gibt es Post?“),
docs/PLAN_2026-12-01_CLAUDE-ZUGANG.md und in Privat-Brain-Pro docs/DIREKT-MIT-CLAUDE.md.
Auftrag (Klaus 01.12.2026): „Mit KI arbeiten“ als kleiner Co-Pilot in der Privaten Akte – klein nur die Eingabe mit Sprache, größer
gezogen das ganze Fenster; EIN Co-Pilot, der über allen Tools liegen bleibt; verbunden mit Private Brain in der Akte, Portemonnaie,
Datei-Organizer, Workflow PDF, Kalender (Termine, Fristen, Erinnerungen, Notizen) und Familienbüro (eigene App, nur aufrufen/übergeben). Kern, Tor und Maske nicht neu schreiben: aus dem Klon der Familienakte bündeln (Klone vorher
nachziehen: familienakte auf 2.28.91 oder neuer, privat-brain-pro auf 1.0.64 oder neuer).
Von Anfang an so bauen, wie es Klaus' Gerätetest der Familienakte gezeigt hat (Abschnitt „Was Klaus am Tablet schon gefunden hat“):
Fenster und Knopf immer vorn – auch über der Ansicht einer Unterlage und über jedem Tool; Wahl Maske/offen bleibt; Schlüssel bleibt
nach Update; „Claude rechnet“ groß; Maske nur für Angaben zu Personen; „Profil“ und „Wer ist wer?“ im Fenster; Mails aus Private Brain
lesen und in die Akte übernehmen, löschen nur auf ausdrückliche Anweisung.
Zuerst die sechs Fragen aus dem Brief mit Klaus klären und eine Vorschau zeigen (Handy und Tablet); erst nach seinem Ja bauen.
Vor jeder Ausgabe die „Prüfliste“ aus dem Brief mit Klaus am Gerät durchgehen.
Keine Daten aus der Akte und kein Schlüssel in ein Repo. Proben mit erfundenen Daten; nichts ausgeben ohne Klaus' Wort.
Am Ende: Eintrag in KimHub, Abschlussbrief mit Stundennachweis und Startauftrag.
```
