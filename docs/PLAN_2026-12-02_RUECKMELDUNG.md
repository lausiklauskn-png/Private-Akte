# Plan 02.12.2026 – Rückmeldung (Plansitzung)

Klaus gibt Punkt für Punkt herein, was nicht gefällt oder nicht geht. Hier: Befund, Vorschlag, Entscheidung.
Gebaut wird erst nach Klaus' Ja, in einer Bausitzung.

## Punkt 1 – Einrichten-Leiste: Backup wirkt eingefroren, Umweg über den Pro-Tresor

**Klaus:** Die Punkte oben lassen sich der Reihe nach abarbeiten. Beim Backup kam ich zuerst zum gemeinsamen Tresor
(Family_Projekt_de), dann dauerte das Backup so lange – Knopf eingefroren, kein drehendes Rad, keine Punkte –, dass ich dachte,
es ist abgestürzt. App beendet, neu gestartet, noch einmal Backup, diesmal in einen anderen Ordner. Herumklicken, das ich vermeiden
wollte. Ist ein Backup schon gemacht, muss die Pille beim nächsten Öffnen grün sein.

**Befund (Code, 0.9.23):**
- Die Pillen „Tresor“, „Backup“ und „Kopie“ führen alle zum selben Fenster „Tresor & Sicherung“ (`data-ziel="export"`,
  `einrSchritte` in `app.js`). Oben in diesem Fenster steht der Pro-Tresor – darum der Eindruck, man werde dorthin gelenkt.
  Der Knopf „Backup erstellen“ steht erst weiter unten.
- Nach dem Passwort wird der Knopf nur gesperrt (`knopf.disabled = true`), sonst nichts. Kein „läuft“, keine Punkte, keine Zahl.
  `writeFullFamilyBackup` (Klon Familienakte) hat keinen Fortschritts-Rückruf.
- Was so lange dauert: Schlüssel aus dem Passwort (PBKDF2, 600.000 Runden – am Tablet 1–2 s), dann jede Unterlage verschlüsseln,
  über die Ordnerfreigabe von Android schreiben und zur Probe zurücklesen. Bei vielen Unterlagen auf SD-Karte: Minuten.
- Die Pille wird grün, sobald ein Backup gelungen ist (Merker `private-akte-letzter-export`, 30 Tage). Ein abgebrochenes Backup
  zählt nicht – also richtig rot nach dem Neustart.

**Antwort auf Klaus' Frage – wohin das Backup?** Beides war nicht falsch; beide Backups sind gültig (verschlüsselt, eigener
Ordner „Privatakte_Backup_<Datum>_<Uhrzeit>“). Empfehlung: **nicht in den Ordner des Pro-Tresors** (Family_Projekt_de). Der ist der
Briefkasten der Pro-Apps, nicht die Akte. Besser daneben auf der SD-Karte einen eigenen Ordner „Backups“ – oder, noch sicherer,
auf einem anderen Gerät/Stick. Das ältere der beiden Backups kann liegen bleiben; „Backup einlesen“ nimmt das jüngste.

**Vorschlag (wartet auf Ja):**
1. Pille „Backup“ öffnet direkt das Passwort-Fenster „Backup erstellen“, nicht das Sammelfenster. „Tresor“ öffnet direkt den
   Pro-Tresor-Teil, „Kopie“ direkt „Kopie einrichten“. Kein Weg mehr über das große Fenster.
2. Während das Backup läuft: Fenster bleibt offen mit drehenden Punkten und Zahl „Unterlage 37 von 212“ (dafür ein
   Fortschritts-Rückruf in `writeFullFamilyBackup` – Änderung in der Familienakte, kommt über den Klon), dazu der Satz
   „Läuft – bitte die App offen lassen“.
3. Ordnerwahl schlägt einen eigenen Ordner „Backups“ vor und warnt, wenn der Ordner des Pro-Tresors gewählt wird
   („Das ist der Briefkasten der Pro-Apps – lieber daneben“).
4. Abgebrochenes Backup: halbfertigen Ordner beim nächsten Mal erkennen und sagen („Ein Backup vom … ist nicht fertig geworden“).

**Entscheidung:** Klaus 02.12.: „1 ist genau so, machen wir das.“ Alle vier Vorschläge bauen (Familienakte und Private Akte in
dieser Sitzung zusammen).
**Name (Klaus 02.12.):** in der Privaten Akte das Wort „Backup“ behalten – „die meisten wissen, was gemeint ist: ein großes Backup der
Vollversion“. Die „Kopie“ (zweiter Ort) heißt künftig **„Auto-Backup“** (Claude entschieden, Klaus: „entscheide du“): sie läuft wirklich von selbst
(`kopieAuto` beim Öffnen, nur bei Änderung, höchstens einmal am Tag), einmal eingerichtet ohne Klick. „Backup“ = von Hand, mit Datum.

## Punkt 2 – Richtung: Familienakte wird geschlossen, nur noch die Private Akte

**Klaus:** Steht im Plan, dass ich die Familienakte irgendwann schließe und nur noch mit der Privaten Akte arbeite? Ich kann
niemanden zwingen, zwei große Apps herunterzuladen, um mit einer zu arbeiten.

**Befund:** Steht nirgends – weder in `docs/GESAMTPLAN.md` noch in einer `CLAUDE.md` (Private Akte oder Familienakte). Bisher heißt
es nur „die Private Akte fasst die fertigen Apps unter einer neuen Hülle zusammen“. Wichtig: die Private Akte braucht die
Familienakte **nicht als installierte App** – sie trägt deren Teile als Klon im eigenen Paket (Tresor, Kalender, Maske, Suche).
Wer nur die Private Akte lädt, hat schon alles davon.

**Was „schließen“ heißen kann (Vorschlag):**
- Die App Familienakte wird nicht mehr ausgegeben (kein APK, kein Windows, keine Web-App im Marktplatz); bestehende Installationen
  bekommen eine letzte Fassung mit dem Hinweis „Weiter mit der Privaten Akte“ und dem Weg dorthin.
- Das **Repo** Meine-Familienakte bleibt vorerst als Werkstatt: dort liegen Kern-Teile, die die Private Akte per Pin nachzieht
  (Tresor, Kalender, Maske, KI-Kern `lib/claudekern` – Quelle laut Plan KI-Kern mit Pin). Später können diese Teile in die Private
  Akte oder ein eigenes Kern-Repo umziehen; dann wird es archiviert.
- **Umzug der Daten:** gleiches Register, gleiches Backup-Format – ein Backup der Familienakte lässt sich in der Privaten Akte
  einlesen (heute schon so gebaut, am Gerät ungeprüft). Einmal mit echten Daten durchspielen, bevor geschlossen wird.
- **Vorher in die Private Akte holen, was es nur in der Familienakte gibt** (Liste prüfen, nichts davon ist entschieden): Familien-
  liste „Fristen und Aufgaben“ mit Filter je Person und „passt / passt nicht“; Netz-Abgleich zwischen Geräten (Koppeln per Code);
  Meine Geräte / Paket per Teilen; Pseudo-Fenster und Maske-Profile (Netz-Abgleich/Meine Geräte: nicht holen, siehe Punkt 3); „App ändern“-Vorschläge; Mail-Versand aus der Korrespondenz;
  Workflow-PDF-Stapel; Discovery; Hilfe-Themen und Landkarte.
**Klaus' Korrektur (02.12.):** In der Bauphase arbeiten Private Akte und Familienakte **zusammen**, die Pins bleiben so gesetzt.
Grund: Klaus repariert und verbessert gerade an beiden – eine Sitzung soll beide anfassen können, ohne alles neu zu erklären.
**Später** muss die Private Akte ganz ohne Familienakte funktionieren (nichts darf voraussetzen, dass die Familienakte installiert
ist oder ihr Repo weiterlebt).

**Daraus folgt (Stand nach der Korrektur):**
- Jetzt: kein Bau-Stopp für die Familienakte; Verbesserungen dort wie bisher, die Private Akte zieht über die Pins nach.
- Bei jedem neuen Bau prüfen: geht es in der Privaten Akte auch, wenn die Familienakte nicht installiert ist? (Heute ja – die Teile
  liegen im eigenen Paket. Keine neuen Wege einbauen, die die installierte Familienakte brauchen.)
- Die Stufen Umzug der Daten, fehlende Funktionen holen, Schließen der App und Umzug der Kern-Teile gelten **für später**; wann,
  entscheidet Klaus.

**Entscheidung:** Richtung bestätigt (Klaus 02.12.): erst zusammen, später ohne Familienakte. Wann geschlossen wird und welche
Funktionen mitkommen: offen. Festhalten in `CLAUDE.md` beider Repos und im Gesamtplan beim Abschluss der Sitzung.

## Punkt 3 – Gerätesynchronisation: später, ein Knopf

**Klaus:** Manches in der Familienakte ist umständlich und doppelt, absolut überflüssig – zum Beispiel der Abgleich zwischen den
Geräten. Gerätesynchronisation machen wir später. Dafür kommt oben ein runder Knopf mit Pfeilen hin.

**Befund – heute in der Familienakte nebeneinander (alle für „Akte auf mehreren Geräten“):**
gemeinsame Festplatte mit Kennung (`app/laufwerk*.ts(x)`, 2.28.42) · Abgleich im eigenen Netz mit Koppeln per Code
(`NetzDienst.java`, `app/netz-laufwerk.ts`, 2.28.45) · Paket per Teilen (`app/paket.ts`, 2.28.48) · Meine Geräte
(`app/meine-geraete.tsx`, 2.28.61) mit alter Einzelübergabe dahinter · „Synchron halten“ am zweiten Ort (2.28.65) · Cloud-Ordner
hereinholen (2.28.65). Dazu Zusammenführen (Stufe A) als Unterbau. In der Privaten Akte gibt es davon nur die Kopie (zweiter Ort) –
kein Geräte-Abgleich.

**Vorschlag (wartet auf Ja):**
- Jetzt nichts bauen. Kein Geräte-Abgleich aus der Familienakte in die Private Akte holen.
- Später **ein** Weg: runder Knopf mit zwei Pfeilen (⟲⟳) oben im Kopf der Privaten Akte, „Gerätesynchronisation“. Ein Tipp gleicht ab;
  wie (Netz, Ordner, Tresor) entscheidet die App selbst, nicht der Nutzer. Vorher eine HTML-Vorschau.
- Unterbau wiederverwenden statt neu: Zusammenführen ohne Überschreiben (Stufe A) ist geprüft und bleibt.
- Familienakte: die vielen Wege bleiben vorerst wie sie sind (sie wird ohnehin später geschlossen, Punkt 2) – oder sollen sie schon
  jetzt aus der Oberfläche verschwinden? → Klaus.

**Bewertung (nachgesehen im Repo Meine-Familienakte @ ac84af2, 2.28.93):** Darunter steckt **ein** guter Kern – der Drei-Wege-
Abgleich aus `app/laufwerk.ts` (verschlüsselt, nichts wird überschrieben, bei Unterschieden fragt er). Die sechs Wege sind nur drei
Transporte für diesen Kern, aber sechs Oberflächen mit eigenem Einrichten, eigenem Passwort/Kennung:
| Weg | was es wirklich ist | Urteil |
|---|---|---|
| Gemeinsame Festplatte (`laufwerk-karte.tsx`, 479 Zeilen) | Kern über einen Ordner | doppelt mit „Synchron halten“ |
| Synchron halten (am zweiten Ort) | dieselbe Festplatte im Sicherungsordner | sinnvoll, aber als eigener Weg überflüssig |
| Abgleich im eigenen Netz (`netz-laufwerk.ts`, `NetzDienst.java`) | Kern über WLAN, Koppel-Code | sinnvoll als Rückfall, nie am Gerät geprüft |
| Paket per Teilen (`paket.ts`) | Kern über eine Datei (.fav) per Mail/Stick | sinnvoll als letzter Rückfall |
| Meine Geräte (`meine-geraete.tsx`) + alte Einzelübergabe (`pro-geraetetransport*`) | nur eine Liste / alter Weg | Liste gehört in den einen Knopf; Einzelübergabe weg |
| Cloud-Ordner hereinholen (`cloud-ordner*`) | holt Dateien in den Eingang – **kein** Abgleich | gehört zum Import, nicht zur Synchronisation |
Dazu „Sicherung an einem zweiten Ort“ = Backup, kein Abgleich (in der Privaten Akte: „Kopie“) – bleibt.
**Urteil:** Kern sinnvoll, Oberfläche übertrieben. Alles am Gerät ungeprüft (laut CLAUDE.md der Familienakte, Stufen B–I).
**Für den späteren Knopf:** ein Tipp, die App wählt den Transport selbst – gemeinsamer Ordner, wenn eingerichtet; sonst eigenes Netz,
wenn das andere Gerät da ist; sonst Paket über Teilen. Einmal einrichten: ein Passwort, ein Notfallblatt. Geräteliste im selben Fenster.

**Klaus 02.12.:** Von den sechs Wegen höchstens das in die Private Akte nehmen, was dort sinnvoll ist – nichts, was Programm und
Kopf belastet; kurze Wege.

**Entscheidung:** Klaus 02.12.: Gerätesynchronisation kommt später, als runder Knopf mit Pfeilen oben. Offen: Familienakte-Wege
jetzt ausblenden oder stehen lassen.

## Punkt 4 – Startseite der Privaten Akte: „Alles Wichtige an einem Ort“

**Klaus (02.12., Bilder Familienakte 2.28.93 neben Private Akte 0.9.23):** Den Kasten „Privater Aktenschrank – Alles Wichtige an einem
Ort“ der Familienakte als Anregung übernehmen, aber **nur in der Einfachheit der Privaten Akte**, in ihrem Design. Die Familienakte ist
verwirrend und zu viel – nicht ihre Links und Knöpfe abschreiben, sondern selbst entscheiden, wohin ein Tipp in der Privaten Akte führt.

**Gewollt:**
- Kasten mit Blickfänger „Privater Aktenschrank“ und „Alles Wichtige an einem Ort“ (Klaus: eines von beiden reicht; Blickfänger ja).
- Oben im Kasten **kleine Hinweise, keine Knöpfe**: nur Zahlen, die es im Tresor der Privaten Akte gibt („Wo liegt was?“ im Baum):
  Unterlagen, Eingang, Termine/Fristen/Notizen, Portemonnaie; dazu „zuletzt eingetragen“ und „aktualisiert“.
- Zeile **„Neues“**: die zuletzt angekommene Unterlage (wie „data_Röntgen_Schulter.pdf … neu“ in der Familienakte), Tipp öffnet sie.
- Darunter nur zwei schnelle Wege:
  - **E-Mail schreiben** → öffnet direkt das Schreibfenster von Private Brain (intern im Rahmen), nicht die Postfach-Liste.
  - **Post ansehen** → der Eingang der Akte (Neues, noch in keiner Akte; inkl. Pro-Tresor-Eingang).
- **Nicht** übernehmen: „Neue Unterlage“ (steht schon unter Importieren: Datei / Ordner in die Akte legen), „Assistenz“ (✦), „Tagebuch“,
  „Fristen & Termine“ (Glocke zeigt alles mit Datum; Kalender oben), „Postfach“ als eigener Knopf, Lebensbereich-Reihe (gibt es schon).

**Befund am Rand (Familienakte 2.28.93, Bild 2):** „E-Mail schreiben“ meldet „Das Schreibfenster ließ sich nicht öffnen. Der Entwurf
steht weiter an der Karte bei Claude.“ – das Postfach geht auf, „Verfassen“ nicht. Ursache noch nicht nachgesehen
(`public/apps/fa-pbmail-bruecke.js`, Nachricht `fa-pbmail-entwurf`). Der neue Knopf der Privaten Akte braucht denselben Weg
(`PBLiveMail.entwurf` im Klon) – vor dem Bau beide prüfen.

**Klaus 02.12. (Präzisierung):** „4 in Ordnung so.“ Übernommen wird zuerst, was im Baum unter „Wo liegt was? › 2 · Der Tresor“
steht – dieselbe Ansicht, nur im **Querformat** oben auf der Startseite: Unterlagen · Eingang (= was im Pro-Tresor für die Akte liegt
und noch in keiner Akte ist) · Termine, Fristen und Notizen · Portemonnaie · E-Mails (→ Private Brain, dort „E-Mail schreiben“ –
reicht). „Neues“ gibt es schon. Tresor & Sicherung auch auf der ersten Seite – in Ordnung.
- **Neue E-Mails (Wunsch, Klaus unsicher):** einmal im Hintergrund alle Postfächer abfragen und an „E-Mails“ die Zahl der neuen zeigen
  („in allen Postfächern n neu“). Vor dem Bau prüfen, ob die Hülle `ProMail` aus Private Brain ohne offenes Postfach aufrufen darf
  (Plugin ist in der APK angemeldet; im Browser/Windows: nein → Zeile ohne Zahl). Geht es nicht, bleibt die Zeile ohne Zahl.
- **Text weg:** „Dazu das Register: was wo liegt, Vorgänge, Herkunft. Die Suche liest nur hier.“ (`app.js`, `woLiegtWas`) – verwirrt,
  das Register sieht man nie.

**Platz (Klaus 02.12.):** auf der Startseite **unter dem Suchfeld**, wie in der Familienakte. Der Baum bleibt unverändert, wie er ist
(„Baum“ führt weiter dorthin). Der Kasten ist der Vordereingang, der Baum der Hintereingang.

**Klaus 02.12. (Nachtrag):** Der Kasten nimmt die bisherigen Abschnitte **„Deine Unterlagen“** und **„Fällig“** der Startseite in
sich auf – kein eigenes Feld mehr dafür. Vorschlag: Zeile „Unterlagen 13“ klappt darunter die heutige Ansicht (Baum links, Liste rechts)
auf; Zeile „Termine, Fristen und Notizen 17“ zeigt rot die fälligen (heute/überfällig) und klappt die Liste „Fällig“ auf. Immer nur eine
Zeile offen, ab Werk alles zu (gemerkt). Die Startseite ist dann: Einrichten-Leiste · Suchfeld · Kasten · Bereiche.

**Vorschau gesehen (Klaus 02.12.: „ansonsten ist es gut“), Reihenfolge der Kacheln geändert:** Termine & Fristen · E-Mails · Eingang ·
Portemonnaie · Unterlagen. Handy: 2 × 2 (oben links Termine, oben rechts E-Mails, darunter Eingang, Portemonnaie), Unterlagen quer über
die ganze Breite darunter. Breit: dieselbe Reihenfolge in einer Reihe.

**Entscheidung:** Klaus 02.12.: so bauen; Vorschau als HTML zuerst.

## Punkt 5 – Spracheingabe: „Tagebuch“ öffnet das Tagebuch

**Klaus (Bild 3: Erinnerung-Fenster Private Akte neben Familienakte):** Sagt man im Erinnerungs-/Notizfenster „Tagebuch“, „Eintrag ins
Tagebuch“, „mach einen Tagebucheintrag“, „was habe ich heute gemacht“ o. Ä., soll das Tagebuch aufgehen statt einer Erinnerung.

**Befund:** In der Familienakte hat das Fenster zwei Reiter (Erinnerung | Tagebuch); in der Privaten Akte (Kalender aus dem Klon) nur
„Erinnerung“ – ein Tagebuch hat die Private Akte heute nicht (`app.js` kennt es nicht). Erkennung gehört in `erinnerungAusText`
(`lib/family-memory.ts` der Familienakte), damit beide Apps sie über den Pin bekommen.

**Klaus 02.12.:** Die Private Akte bekommt ein Tagebuch, **direkt beim Kalender**. Kein großes Feld zum Eintippen (zu komplex) –
erreichbar nur über das Erinnerungs-Fenster: „Tagebucheintrag …“ gesagt → es wird ein Tagebucheintrag statt einer Erinnerung.
Später (nicht jetzt, vielleicht über das Familienbüro): Einträge nach Hauptthemen und Punkten ordnen, Namen fett.

**Befund:** Der Klon der Familienakte in der Privaten Akte hat den Reiter „Tagebuch“ im Fenster schon (`NotizKnopf`, Eigenschaft
`onTagebuch`, Gerätetest 02.12.) – er erscheint nur, wenn die Seite ihn anschließt; `src/kalender-seite.tsx` tut das nicht. Die
Schlagwort-Erkennung fehlt in beiden Apps.

**Vorschlag zur Gestaltung (wartet auf Klaus' Wahl):**
- A (klein): Wort erkannt → Fenster schaltet auf „Tagebuch“, Text bleibt, Datum und Uhrzeit von selbst, ✓ speichert. Im Kalender ein
  Buch-Zeichen am Tag; unter „Notizen“ eine zweite Liste „Tagebuch“ (Datum · erste Zeile · Auge).
- B (wie A, dazu): fünf Gesichter für die Stimmung und Foto (gibt es in der Familienakte schon), freiwillig.
- C (später): Gliederung nach Themen/Personen, Namen der Akte fett – erst nach dem Gerätetest von A/B.
Gespeichert wie das Tagebuch der Familienakte (gleicher Datensatz), damit beide es lesen und die Erkennung über den Pin kommt.

**Entscheidung:** Tagebuch ja, beim Kalender, nur über das Erinnerungs-Fenster. **Gestaltung B** (Klaus 02.12.: „ein bisschen lustiger, mit Stimmung und Foto“) – aber **kein** zusätzlicher Block zum Eintippen wie in der Familienakte („kostet nur Arbeit“).

**Nachtrag 02.12. abends (Klaus, Bild vom Tablet, 0.9.24: Fenster „Erinnerung“ ohne zweiten Reiter – „Da fehlte noch Tagebuch“):**
gehört in denselben Bau wie der Kalender (Punkt 15). Reihenfolge: (1) in der Familienakte die Schlagwort-Erkennung „Tagebuch …“ in
`erinnerungAusText`; (2) Klon nachziehen; (3) `src/kalender-seite.tsx` schließt `onTagebuch` an, damit oben im Fenster
„Erinnerung | Tagebuch“ steht; dazu Liste „Tagebuch“ unter „Notizen“ und Buch-Zeichen am Tag im Kalender. Probe: Fenster zeigt beide
Reiter, „Tagebucheintrag …“ gesprochen landet als Tagebuch, nicht als Erinnerung.

## Punkt 6 – „Wo liegt was?“ (Baum, Hintereingang) bildlicher

**Klaus (02.12., Bild der Baum-Ansicht 0.9.23):** Die Ansicht bleibt, wird aber bildlicher – man soll sehen, was gemeint ist.
- **1 · Hinzufügen:** die farbigen runden Knöpfe der oberen Leiste (Portemonnaie gelb, Scan rot, Importieren grün, Notiz türkis,
  Kalender violett) klein in den Kasten, antippbar (tun dasselbe wie oben).
- **Sicherung:** dasselbe Schild wie am Kasten „2 · Der Tresor“, Tipp öffnet „Tresor & Sicherung“.
- **Nach außen:** Portemonnaie-Symbol aus der Leiste, dazu ein Pfeil „Weg nach außen → BookLedgerPro“; Tipp öffnet das Portemonnaie
  (dort steht „An BookLedgerPro geben“).
- **3 · Tools:** die Knöpfe mit Logos statt farbigem Punkt – Familienbüro: eigenes Logo · Portemonnaie, Datei-Organizer, Kalender: die
  Symbole der oberen Leiste · Private Brain: Original-Logo (`klone/privat-brain-pro/icon-pro-192.png`) · Workflow PDF: Original-Symbol
  (`klone/workflow-pdf/icons/icon-192.png`). Familienbüro-Logo liegt nicht im Repo – aus `Familienbuero-Pro` holen (nur das Bild).
- Text „Dazu das Register …“ weg (siehe Punkt 4).
- Keine neuen Erklärsätze; der Baum selbst bleibt unverändert.

**Vorschau gesehen (Klaus 02.12.: „genauso richtig, wie du es gemacht hast“), dazu:**
- Die Knöpfe bei „Hinzufügen“ so klein, dass sie **in dieselbe Reihe wie die Überschrift** passen; als echte Knöpfe (antippbar).
- „Nach außen“: ebenso klein in der Überschriften-Reihe; „Portemonnaie → BookLedgerPro“ als Knöpfe **direkt hinter dem Text**.
- Der Baum ist eine **leichte Gebrauchsanweisung**: von jeder Stelle aus antippen → es geht auf → zurück; Familienbüro, Portemonnaie,
  Sicherung usw. Wenige Tipps, fast alles erklärt.
- Logos: einverstanden, aber als **Strichgrafik**.
- Zu = nur ein Pfeil, kein Text „zu“.

**Entscheidung:** Klaus 02.12.: so machen.

## Punkt 7 – Kalender: einklappbare Kästen, Notizen und Tagebuch oben in der Leiste

**Klaus (02.12.):** Je mehr Notizen und Tagebucheinträge kommen, desto länger die Seite – darum einklappbare Kästen. „Kalender
verbinden“ bleibt ganz unten. Notizen und Tagebuch bekommen je einen Knopf mit Symbol **oben in der Leiste des Kalenders** (neben der
Glocke), das spart unten Platz. Ein Tipp öffnet nur den zugehörigen Kasten (oder beide, je nachdem, was man antippt); wieder minimieren
geht.

**Befund:** Die Leiste oben (Glocke, „‹ Akte“) ist die Rahmen-Leiste der Hülle (eigener Code der Privaten Akte); die Liste „Notizen“ baut
`src/kalender-seite.tsx` selbst aus Bausteinen des Klons – beides darf hier geändert werden, ohne den Klon anzufassen. „Mein Kalender“
und „Kalender verbinden“ sind Ansichten des Klons (Maße nicht ändern, nur ein-/ausklappen von außen).

**Vorschlag:** Leiste: 🔔 Glocke · 📝 Notizen · 📖 Tagebuch · „‹ Akte“. Kästen ab Werk zu, gemerkt (`pa_klapp`), Zahl im Kopf. Reihenfolge
auf der Seite: Kalender · Notizen · Tagebuch · Kalender verbinden.

**Nachtrag Klaus 02.12.:** am Kasten „Tagebuch“ der Hinweis „letzter Eintrag: …“. Zugeklappte Kästen zeigen nur einen Pfeil, keinen Text.

**Entscheidung:** Klaus 02.12.: so. Vorschau zuerst.

## Punkt 8 – Spracheingabe: neuer Stand (Android ohne Fenster, Mikrofon wählbar, Windows) auch in der Privaten Akte

**Klaus (02.12.):** Spracheingabe für das Tagebuch wählbar – im Co-Piloten einstellbar oder über die Einstellungen (Einrichten-Leiste
„Spracherkennung“) auf der ersten Seite. Wichtig: der neue Stand (Samsung-Tablet, Windows wählbar, Bluetooth) muss drin sein.

**Abgleich (nachgesehen 02.12.):**
- **Familienakte 2.28.93 (`ac84af2`): gebaut** – Spracheingabe aus dem Familienbüro (Pin `lib/sprache/HERKUNFT.json`, Familienbuero-Pro @
  `5df95d1`): „Android“ ohne Sprachfenster, Pausen erlaubt, **Mikrofon wählbar auch Bluetooth** (`lib/sprache/mikrofon.ts`); Windows:
  Weg „Windows“ (SAPI, nur Standardmikrofon) und „Auf dem Gerät“ (Whisper mit gewähltem Mikrofon, USB/Bluetooth/Headset).
  Am Gerät **ungeprüft**. SAPI mit eigener Mikrofonwahl nicht gebaut (bewusst).
- **Private Akte 0.9.23: noch nicht drin.** Klon `familienakte` steht auf `ed73a08` (2.28.91), `privat-brain-pro` auf `4194c94`; `sprache.js`
  kennt Google und Whisper, keine Mikrofonwahl, kein „Android ohne Fenster“. Der Abschlussbrief 02.12. hat das als nächste Sitzung.
- Tagebuch als Reiter an der Glocke hat die Familienakte seit 2.28.93 schon.

**Vorschlag:** Klon `familienakte` auf `ac84af2` (oder neuer) nachziehen; `sprache.js` um die Wege „Android“ und „Windows“ und die
Mikrofonwahl erweitern (dieselbe Wahl wie in der Familienakte). Einstellung an **einer** Stelle: Einrichten-Leiste › Spracherkennung;
der Co-Pilot verweist dorthin (kein zweiter Schalter).

**Klaus 02.12.:** an **zwei Stellen** einstellbar – ⋯ › „Spracherkennung“ und im Co-Piloten –, beide **synchron** (eine Wahl, egal wo
gestellt). In der Karte „Spracherkennung“ fehlt etwas: die neuen Wege von heute (siehe oben).
**Befund:** Der Co-Pilot hat in seinen Einstellungen schon „Spracherkennung – Google oder auf dem Gerät · Wählen“ (`copilot.js` Z. 112), das
öffnet dieselbe Karte aus `sprache.js`; gespeichert unter `pb_sprache_v1` (= auch Private Brain). Synchron ist es damit schon. Es fehlen
in der Karte: Weg „Android“ (ohne Sprachfenster, Pausen erlaubt), Weg „Windows“, **Mikrofon wählen (USB, Bluetooth, Headset)**, und im
Co-Piloten die Unterzeile, die den gewählten Weg und das Mikrofon nennt statt „Google oder auf dem Gerät“.

**Gerätetest Klaus 02.12. (0.9.23 am Tablet):** in der Familienakte läuft die Spracheingabe „wunderbar“; in der Privaten Akte öffnet
sich Googles Sprachfenster statt der Erkennung ohne Fenster (Samsung) – damit ginge es besser. Im Co-Piloten geht das Mikrofon weiter
nicht. **Befund:** beides erwartet – 0.9.23 hat weder „Android“ ohne Fenster (Plugin `AndroidDiktat` fehlt in der APK) noch die
Mikrofon-Reparatur des Co-Piloten (#147, nach 0.9.23 auf `main`, nicht ausgegeben). Bau: Plugin und Klebstoff aus der Familienakte
(`lib/sprache`, `app/android-erkennung.ts`, Pin Familienbüro) übernehmen, Weg „Android“ ab Werk in der App.

**Entscheidung:** zwei Stellen, eine Wahl (Klaus 02.12.). Bauen mit dem Nachziehen aus der Familienakte 2.28.93.

## Punkt 9 – Gleichlauf mit der Familienakte

**Klaus (02.12.):** Was hier gebaut wird, gleich mit der Familienakte vergleichen und parallel ziehen. Nicht alles gleich, aber die
Einfachheit der Privaten Akte auch in der Familienakte. Am Ende zwei Sitzungsbriefe: einer für die Private Akte, einer für die Familienakte.

**Vorschlag je Punkt (was die Familienakte davon hat):**
- P1 Backup mit Fortschritt: der Fortschritt entsteht in der Familienakte (`writeFullFamilyBackup`) – beide haben ihn.
- P3 Abgleich: in der Familienakte die doppelten Karten ausblenden (gemeinsame Festplatte als eigene Karte, alte Einzelübergabe), Cloud-
  Ordner zum Import – **Klaus 02.12.: ja, verschwinden; „wir nehmen Abkürzungen“.**
- P4 Startseite: Familienakte hat den Kasten schon, aber mit vielen Knöpfen (7 schnelle Wege) – auf dieselben zwei kürzen?
- P5 Tagebuch per Sprache: Erkennung in `lib/family-memory.ts` – beide.
- P7 Kalender-Kästen einklappbar: Familienakte hat dafür `KlappKarte` – anschließen.
- P8 Spracheingabe: kommt aus der Familienakte in die Private Akte.

**Klaus 02.12.: „Bau das so, wie wir es besprochen haben.“** Reihenfolge der Bausitzung: (1) HTML-Vorschau Startseite-Kasten + „Wo liegt
was?“ + Kalender-Leiste (P4, P6, P7) für Klaus' Blick; (2) Familienakte: Backup mit Fortschritt (P1), doppelte Abgleich-Karten weg (P3),
Tagebuch per Sprache (P5); (3) Private Akte: Klon nachziehen, Spracheingabe (P8), P1, P4–P7 nach der Vorschau.

## Punkt 10 – Leiste oben selbst einrichten (Knöpfe verschiebbar, aus dem ⋯-Menü herausziehen)

**Klaus (02.12.):** Die Knöpfe oben in der Leiste sollen verschiebbar werden („Flying Widgets“), damit man sie nach dem eigenen Arbeitsstil
ordnet. Die Möglichkeiten aus dem ⋯-Menü (Mit KI arbeiten, Importieren, Tresor & Sicherung, Drucken, Farbpalette, Spracherkennung, Hilfe)
lassen sich herausziehen und oben ablegen – z. B. den Drucker für den regelmäßigen Seitendruck oder die Farbscheibe, um die Farbe oft zu
wechseln, ohne jedes Mal das Menü zu öffnen. Auch in der Teilansicht (geteilter Bildschirm) und im Vollbild: dort bleiben sie einklappbar.
- **Farbe:** ein Knopf bekommt eine eigene Farbe **erst, wenn er in der Leiste liegt**; im Menü die heutige Standardfarbe. Die Farbe muss bei
  jedem Farbthema (Farbpalette) gut sichtbar bleiben.

**Befund:** Leiste = `#werkleiste` (die fünf farbigen Werkzeuge, `WERK` in `app.js`) und `#kopfknoepfe` (am breiten Schirm die `MEHR`-Knöpfe,
schmal hinter ⋯). Verschieben gibt es schon an zwei Stellen als Muster: die Seitenleiste (`leistePos`, langes Drücken, gemerkt) und der ✦-Knopf
des Co-Piloten.

**Vorschlag:**
- Lange drücken auf einen Knopf (oben oder im ⋯-Menü) → er hebt sich ab und folgt dem Finger/der Maus; loslassen in der Leiste = dort an
  dieser Stelle, loslassen im Menü = zurück ins Menü. Kurzer Tipp tut wie bisher, was der Knopf tut.
- Reihenfolge und Auswahl je Gerät gemerkt (`pa_leiste_v1`); „Leiste zurücksetzen“ ganz unten im ⋯-Menü.
- Passt die Leiste nicht in die Breite (Handy, Teilansicht), wandern die letzten Knöpfe von selbst hinter ⋯ (nichts geht verloren).
- Farbe: in der Leiste die Farbfamilie des Werkzeugs (Drucker z. B. Schiefergrau, Farbscheibe bunt, KI teal, Import grün, Tresor navy) als
  Verlauf wie die fünf Werkzeuge; Kontrast je Farbthema geprüft (Probe misst den Kontrast in allen Paletten).
- Gleich für die Familienakte vormerken (Verbesserungsliste).

**Entscheidung:** Klaus 02.12.: so planen. Vorschau zuerst.

## Punkt 11 – Backup in der Einrichten-Leiste neu gedacht (Nachtrag zu Punkt 1)

**Klaus (02.12.):** Oben ist „Auto-Backup“ der bessere Weg. Das Backup von Hand nur, wenn es noch nicht gemacht wurde – am besten beim
Schließen fragen: „Willst du ein Backup machen?“. Sagt man Nein, verschwindet die Pille oben und wird erst beim nächsten Öffnen der App
wieder rot. Ist beim Öffnen schon ein Backup da, ist alles gut; sonst lässt sich der letzte Stand noch einmal sichern.

**Vorschlag:**
- Einrichten-Leiste: **„Auto-Backup“** (heute „Kopie“) ist der Pflicht-Schritt: rot, bis eingerichtet, dann grün und weg. Läuft von selbst.
- **„Backup“** (von Hand, mit Datum): rot, wenn es kein Backup der letzten 30 Tage gibt **und** seit dem letzten Backup etwas geändert wurde.
  Tipp → Backup-Fenster mit „Jetzt“ und „Nein, heute nicht“. „Nein“ blendet die Pille **für diese Sitzung** aus; beim nächsten Start wieder rot.
- **Beim Schließen fragen**, wenn sich seit dem letzten Backup etwas geändert hat und kein Auto-Backup lief: „Backup machen? Ja / Nein“.
  Geht nur, wo die App das Schließen sieht: Android-App (zweites „Zurück“, das heute schon nachfragt) und Windows-App (Fenster schließen).
  Im Browser lässt sich beim Schließen keine eigene Frage stellen – dort bleibt nur die Pille.
- Fortschritt, Ordnervorschlag „Backups“, Warnung im Tresor-Ordner, abgebrochenes Backup melden: wie Punkt 1.

**Entscheidung:** Klaus 02.12.: so. Ersetzt in Punkt 1 die Pillen-Regel „Backup älter als 30 Tage = rot“.

## Punkt 12 – Gesundheit nicht extra schützen (beide Apps)

**Klaus (02.12.):** „Achte darauf, dass Gesundheit [nicht] besonders geschützt [ist]. Das sind meine persönlichen Daten, ich kann damit
arbeiten, wie ich will. Ich muss nichts verbergen, auch nicht vor Blicken hinter meinem Rücken, in der Familie auch nicht. Es sei denn,
ich mache die Maske drüber, weil ich mit KI arbeite.“
**Befund:** Private Akte zeigt Gesundheit schon offen (seit 0.9.18 keine Abdeckung). Familienakte hat noch Reste (Liste in
Meine-Familienakte `docs/PLAN_2026-12-02_VEREINFACHEN.md`). Beide KI-Wege sperren Gesundheit je Auftrag bis zu einem Ja.
**Vorschlag:** in den Apps alles offen; zur KI nur die Maske. Offen bei Klaus: KI-Sperre für Gesundheit fallen lassen oder behalten.

## Punkt 13 – Datei-Organizer in der Akte: „Weiter zur Familienakte“ statt „Weiter zur Privaten Akte“

**Klaus (02.12., Bild: Organizer im Rahmen der Privaten Akte, Sortieren › ganz unten):** Unten steht immer noch „Familienakte“.
**Befund:** fester Text im Datei-Organizer (`src/seiten.tsx` Z. 434, Klon @ Stand 0.4.30). Der Organizer weiß im Rahmen schon, in welcher Akte
er läuft (`src/rahmen.ts`, `rahmen().name` = „Private Akte“; der Reiter oben heißt richtig „PRIVATE AKTE“) – nur dieser Knopf nimmt den Namen
nicht. **Lösung:** im Repo Datei-Organizer `Weiter zur ${rahmen().name}` (ohne Rahmen bleibt „Familienakte“), dann Klon hier nachziehen.
Nicht hier von Hand (Klon). **Entscheidung (Klaus 02.12. abends, Bild vom Tablet, Organizer 0.4.30 › Sortieren):** der Knopf bleibt
(er ist nicht überflüssig), heißt in der Akte aber **„Weiter zur Privaten Akte“** – am Gerät steht weiter „Weiter zur Familienakte“.
Gebaut im Repo Datei-Organizer zusammen mit Punkt 18, dann Klon nachziehen.
**Nachtrag Klaus 02.12.:** keine Rückfrage, sondern ein Knopf „Gesundheit verdeckt / frei“ im KI-Fenster – ab Werk verdeckt, wegklickbar;
frei = durch die Maske. **Familienakte: gebaut** (PR #285). Private Akte: kommt über den Klon (`istGesundheit` liest denselben Schalter);
im Co-Piloten (`src/ki.ts`, `copilot.js`) die Rückfrage durch denselben Knopf ersetzen.

## Punkt 14 – Spracheingabe in jedem Tool der Privaten Akte prüfen

**Klaus (02.12.):** In jedem Tool der Privaten Akte prüfen, ob die Spracheingabe geht – Private Brain Pro (im Rahmen), Portemonnaie,
Datei-Organizer, Workflow PDF, Kalender/Notiz, Suche, Co-Pilot. Familienbüro geht (eigene App, nicht prüfen). BookLedger Pro scheint auch
nicht zu gehen – eigenes Repo, nicht in dieser Sitzung; als Brief weitergeben.
**Vorgehen:** nach dem Nachziehen der Spracheingabe (Punkt 8) jedes Mikrofon mit gestelltem `AndroidDiktat` in der Probe `test-native`
anfassen (Weg „Android“ ohne Fenster, Rückfall Google), Liste im Abschlussbrief.

## Punkt 15 – Aktenschrank „Termine & Fristen“ und der Kalender (Gerätetest 0.9.24 am Tablet, 02.12. abends)

**Klaus 02.12. (Bilder vom Tablet, geteilter Bildschirm):** Aktenschrank „perfekt“, das Anklicken auch. Dazu:

- **15a · Termine im Aktenschrank rollen wie Unterlagen.** Aufgeklappt zeigt „Termine & Fristen“ heute nur 5 Zeilen und „Alle 17 im
  Kalender ansehen“. Gewünscht: alle offenen Einträge in einem eigenen Bereich, der in sich rollt (wie die Liste der Unterlagen).
  *Ort:* Hülle (`aktenschrank()` in `app.js`, `.ak-auf` in `app.css`) – darf hier gebaut werden.
- **15b · „Alle im Kalender ansehen“ zeigt die Einträge nicht.** Der Kalender geht auf (Kalender, Notizen, „Kalender verbinden“ stimmen),
  aber man landet auf dem heutigen Tag: „Nichts an diesem Tag“, darunter zu „Als Nächstes (5)“ – die 17 sieht man nur über die Glocke.
  *Befund:* `mein-kalender.tsx` (Familienakte) nimmt für „Als Nächstes“ fest die nächsten 5 (`kommend … .slice(0, 5)`), eingeklappt.
  Gewünscht: der Sprung aus „Alle … ansehen“ öffnet die Liste aller offenen Einträge gleich offen; „Als Nächstes“ folgt dem gezeigten
  Monat (blättert man in den nächsten Monat, stehen dessen Einträge da).
- **15c · Ansicht wählen: Woche · 2 Wochen · 3 Wochen · Monat.** Knöpfe links neben dem Kalender; ein Tipp zeigt alle Einträge des
  Zeitraums als Liste, statt Tag für Tag anzutippen. Die Zahlenkästen des Monats dürfen dafür schmaler werden. Vorbild: Samsung-Kalender
  (Leiste links Jahr/Monat/Woche/Tag).
- **15d · Farbe je Termin.** Beim Eintragen und im Stift („Termin und Erinnerung“) eine Farbauswahl (wenige feste Farben). Die Farbe gilt
  für Zeile, Punkt und Balken.
- **15e · Mehrtägige Termine „von – bis“.** Heute gibt es nur Einzeltermine. Gewünscht: Tag „bis“ dazu (z. B. 2–3 Tage weg). Im Monat
  ein **flacher Balken** in der Farbe des Termins über alle Tage (wie im Samsung-Kalender, Bild 6); die rote Zahl am Tag darf bleiben.
  Bei mehreren Terminen am Tag mehrere flache Balken übereinander statt nur einer Zahl.

**Wo gebaut wird:** 15a in der Hülle. 15b–15e betreffen „Mein Kalender“, „Termin bearbeiten“ und den Kalender-Kern (`lib/kalender.ts`,
Feld „bis“ und „farbe“ in den Daten des Termins; der verbundene Kalender bekommt Beginn und Ende) – das ist der Klon der Familienakte, also
**in der Familienakte bauen und hier nachziehen** (Klone nie von Hand ändern). Damit hat die Familienakte es auch.

**Vor dem Bau:** HTML-Vorschau (Kalender mit Knöpfen links, Liste je Zeitraum, Farbwahl, Balken über mehrere Tage) für Klaus' Ja.
**Offen bei Klaus:** wie viele Farben (Vorschlag: 8); Farbe auch in den verbundenen Kalender geben (Google kennt 11 feste Farben, der
Gerätekalender eine Farbe je Termin) oder nur in der Akte; Knöpfe links auch am Handy (dort eher als Reihe über dem Kalender).

**Vorschau 15c–15e** (Klaus 02.12.: „wie mein Samsung-Kalender … schick mir einen Entwurf in der Farbe der Privaten Akte“):
`docs/vorschau/kalender-ansichten-2026-12-02.html` (Artefakt https://claude.ai/artifact/ATc68bgRanpge5zYujXYEb). Leiste links, mit Pfeil
einklappbar (nur Zeichen): Liste · Tag · Woche · 2 Wochen · 3 Wochen · Monat · ＋ Termin; am Handy eine Reihe über dem Kalender. Tag/Woche
als Zeitraster 7–21 Uhr (Termin steht zu seiner Uhrzeit, rote Linie = jetzt, Ganztägiges/Mehrtägiges oben als Balken); 2/3 Wochen als
Zeilen mit Uhrzeit und Titel im Balken; Monat mit flachen Farbbalken und roter Zahl. Darunter immer die Einträge **genau des gezeigten
Zeitraums** (rollt in sich), ‹ › blättert um den Zeitraum. Fenster: von/bis, ganztägig, 8 Farben, Vorschau des Balkens. Wartet auf Klaus' Ja.

**Vorschau Fassung 2 (Klaus 02.12. abends, nach Bildern vom Tablet):** „Der Kalender ist so sehr gut.“ Geändert: Kästchen ohne Zahlen
(„1, 7, 2, 3, M“ irritierten), nur leeres Kästchen, aktiv = gefüllt; Reihenfolge Tag · Woche · 2 Wochen · 3 Wochen · Monat · **Jahr** (neu,
Tipp auf einen Monat öffnet ihn; „Liste“ entfällt, die Liste steht immer darunter). Unter 1100 px Breite (geteilter Bildschirm, Handy)
stehen die Ansichten als Reihe über dem Kalender mit kurzen Wörtern (Tag · Woche · 2 Wo. · 3 Wo. · Monat · Jahr). Am Handy in den
Wochen-Zeilen nur flache Farbbalken – lesbar steht alles in der Liste darunter (keine abgeschnittenen „08:…“). **Vollbild** (Knopf mit den
vier Ecken oben rechts): Kalender oben groß, Termine im Wochenraster lesbar mit Titel, im Monat Balken mit Titel; unten die Liste der Termine
des Zeitraums, in sich rollbar; Esc oder derselbe Knopf schließt. Zahlen der Tage stehen immer oben links in der Ecke.

## Punkt 16 – Aktenschrank: Kästen verschieben, E-Mail-Wege (Klaus 02.12. abends, Bilder vom Tablet)

- **16a · Kästen per Ziehen umsortieren.** „Termine & Fristen · E-Mails · Eingang · Portemonnaie · Unterlagen“ – jeder ordnet sie anders
  (z. B. Unterlagen vorn). Lange drücken und ziehen wie die Zeilen unter „Akten“ (0,45 s, Touch-Weg mit `touchmove`/`touchend`); die
  Reihenfolge merkt sich das Gerät (`pa_ak_reihe_v1`). Ort: Hülle (`aktenschrank()` in `app.js`).
- **16b · Kasten „E-Mails“ öffnet den Posteingang.** Heute öffnet er Private Brain im Rahmen auf dessen **Startseite** (Suche).
  *Befund:* `RAHMEN.brain.url` = `./klone/privat-brain-pro/index.html` ohne Seite; Private Brain kennt die Seite über die Adresse
  (`navigate(location.hash)` in `assets/workspace.js`). Abhilfe in der Hülle: `…/index.html#mail` – ohne Klon-Änderung.
- **16c · „E-Mail schreiben“ öffnet das Schreibfenster.** Heute bleibt es bei der Startseite von Private Brain. *Befund:*
  `PBLiveMail.entwurf` gibt `false`, solange das Postfach verborgen ist (`app.hidden`) – auf der Startseite ist es das immer; die Akte
  versucht es 30 s lang und gibt dann still auf. Abhilfe: zuerst `#mail` (16b), dann `entwurf`; klappt es nicht, Meldung statt Stille.
  Am Gerät prüfen, ob das Postfach bei „Alle Postfächer“ ohne Tipp bereitsteht (Konten müssen geladen sein).

Proben: `tests/probe.cjs` (Reihenfolge ziehen, gemerkt), Rahmen-Adresse mit `#mail`, Schreibfenster mit gestelltem `PBLiveMail`.

**Vorschau Fassung 3 (Klaus 02.12. abends):** Handy (bis 600 px) in **allen** Ansichten ohne Text in den Farbbalken – Wochenraster: schmale
Farbblöcke zur Uhrzeit, oben flache Linien; Wochen/Monat: flache Balken. Lesbar steht alles in der Liste darunter. Darum **jedes Thema eine
eigene Farbe**: Farbwahl im Termin mit **20 Farben** als kleine runde Punkte (18 px) in zwei gleich langen Reihen über die ganze Breite, je Punkt mindestens 30 px Tippfläche; ist das Handy zu schmal, fallen Farben weg (z. B. 2 × 9), nie eine halbe Reihe, selbst gewählt beim Planen.
Das Wochenraster passt am Handy jetzt ohne seitliches Rollen in die Breite.

**Klaus 02.12. abends zur Vorschau Fassung 5 (Bild vom Tablet): „So ist okay.“** – Kalender 15b–15e so bauen (in der Familienakte, dann Klon nachziehen).

## Punkt 17 – Akten: „Zuordnung“ nach oben, Rechtsklick, flachere Knöpfe (Klaus 02.12. abends, Bild vom Tablet)

**Befund:** Unter „Akten“ stehen zwei Stifte untereinander: einer im Pfad rechts neben der Zahl („Alle Personen › Klaus … 14 ✎“,
`fAkteStift` – Name, Rolle, Zusammenlegen, Entfernen, „Wem gehört sie?“) und einer im Steckbrief. Klaus: das verwechselt man; das Ändern
von Person und Akte gehört **oben zu „+ Person“ und „+ Neue Akte“**.

- **17a · Knopf „Zuordnung“ oben** neben „+ Person“ und „+ Neue Akte“ (`ekopf akopf` in `app.js`, Zeile ~336). Er wirkt auf das, was im
  Baum gewählt ist (Person oder Akte) und öffnet das bisherige Fenster `fAkteStift`; ist nichts gewählt, grau. Dort auch Unterlagen
  der gewählten Person/Akte zuordnen (heute „Unterlagen hineinlegen“). Der Stift im Pfad entfällt; der Stift im Steckbrief bleibt
  (der ändert nur Kontakt, Ausweise, Einträge).
- **17b · Rechtsklick / langer Druck** auf eine Person oder Akte im Baum öffnet ein kleines Menü: „+ Person“, „+ Neue Akte hier“,
  „Zuordnung ändern …“ (dazu Umbenennen, Entfernen). Langer Druck am Tablet = Rechtsklick; Ziehen zum Hineinlegen (0,45 s) bleibt –
  das Menü kommt nur, wenn der Finger still liegt (nicht bewegt).
- **17c · Knöpfe flacher und schmaler:** „+“ und Wort in einer Zeile auf gleicher Höhe, Knopf ~28 px hoch, enger Innenabstand
  (wie die Chips im Kalender). Spart eine halbe Zeile.

Ort: Hülle (`app.js`, `app.css`), kein Klon. Proben: `tests/probe.cjs` (Knopf „Zuordnung“ öffnet das Fenster der gewählten Person,
ohne Wahl gesperrt; Rechtsklick-Menü; kein Stift mehr im Pfad; Knopfhöhe ≤ 30 px).

## Punkt 18 – Datei-Organizer in der Akte: Karte „Sortierung speichern“ weg (Klaus 02.12. abends, Bild vom Tablet)

**Klaus:** „Sortierung speichern“ ist in der Akte nutzlos – die Sortierung geht mit „An die Private Akte übergeben“ direkt hinein.
„Archivnummern“ und „An die Private Akte übergeben“ bleiben, „Organizer leeren“ auch.
**Befund:** In den Plänen und Briefen dieses Repos stand das Wegnehmen nicht (gesucht). Die Karte ist fest im Datei-Organizer
(`src/seiten.tsx`, `data-index`, Klon @ 0.4.30); ebenso nennt die Rückfrage von „Organizer leeren“ „Vorher ‚Sortierung speichern‘, falls
die Familienakte sie noch braucht“. **Lösung im Repo Datei-Organizer:** im Rahmen (`rahmen()` aus `src/rahmen.ts` gesetzt) Karte nicht
zeigen und den Satz in der Rückfrage weglassen; ohne Rahmen (eigene App) bleibt alles. Dann Klon hier nachziehen – zusammen mit Punkt 13
(„Weiter zur Familienakte“ → Name der Akte). Nicht über die Farbdatei verstecken (die ändert nur Farben).

## Punkt 19 – Logo = zur Startseite; Startseite-Blöcke verschieben (Klaus 02.12. abends, Bild vom Tablet: „Akten“ geöffnet)

- **19a · Logo und Name oben links führen zur Startseite.** Heute ist das Zeichen nur ein Bild (`index.html`, `<img class="logo">`); zur
  Startseite kommt man nur über die Seitenleiste. Logo samt „Private Akte Pro“ wird ein Knopf (`data-a="geh" data-zu="start"`, Hinweis
  „Zur Startseite“); schließt auch einen offenen Rahmen (Kalender, Organizer …) wie „‹ Akte“. Die Fassungsmarke darunter bleibt ein eigener
  Knopf (Tipp = nach Update sehen).
- **19b · Verschieben gilt für die ganze Startseite** (Erweiterung von 16a): nicht nur die fünf Kästen im Aktenschrank, auch die großen
  Blöcke (Aktenschrank, Bereiche, Einrichten-Leiste) lassen sich lange gedrückt nach oben/unten ziehen; Reihenfolge gemerkt
  (`pa_start_reihe_v1`). **Kein „Zurücksetzen“** (Klaus: „brauchen wir nicht, sind nur ein paar Sachen hin und her schieben“; später, wenn es mehr werden).

## Punkt 20 – Seitenleiste enger, Bereiche sortieren (Klaus 02.12. abends, Bild vom Tablet; danach: „dann kannst du anfangen zu bauen“)

- **20a · Seitenleiste („Flying Widget“) enger:** Einträge (Nach oben … Hilfe) zu weit auseinander, Abschnitte zu groß – Zeilen flacher
  (~34 statt ~50 px), Trennlinien mit weniger Abstand, damit es am Handy ohne Rollen passt. Ort: `seitenleisteZeigen` / `app.css`.
- **20b · Bereiche sortieren:** direkt hinter „Bereiche 8“ eine kleine Auswahl, wie sie angeordnet werden:
  **Nächste Frist** (Bereich mit dem nächsten offenen Termin/Frist vorn – „Wichtigkeit nach Termin“) · **Meiste Unterlagen** (Häufigkeit) ·
  **Zuletzt benutzt** (zuletzt abgelegt/geöffnet) · **A–Z** · **Eigene** (von Hand). Wahl gemerkt (`pa_bereiche_sort_v1`), ab Werk A–Z
  (heutiges Verhalten). Lange drücken und ziehen ordnet von Hand; danach steht die Auswahl von selbst auf „Eigene“ (`pa_bereiche_reihe_v1`).
  „Priorität“ gibt es noch nicht als Angabe am Bereich – die eigene Reihenfolge ersetzt sie.

**Klarstellung 16b/16c (Klaus 02.12. abends):** die zwei Bilder sind das **Ziel**: Kasten „E-Mails“ → direkt im Posteingang von Private
Brain („Alle Postfächer › Posteingang“), „E-Mail schreiben“ → direkt das leere Schreibfenster (Von, An, Betreff, Nachricht).

## Abgleich mit der Familienakte (Klaus 02.12. abends: „eine Parallele ziehen … nachziehen, wenn es für die Familienakte wichtig ist“)

Nachgesehen in `meine-familienakte` @ `origin/main` 8f86a98 (2.28.93).

| Punkt | Familienakte heute | Nachziehen? |
|---|---|---|
| 5 Tagebuch im Erinnerungs-Fenster | Reiter „Erinnerung \| Tagebuch“ da (`NotizKnopf onTagebuch`), Schlagwort „Tagebuch …“ fehlt | **ja** – Schlagwort in `erinnerungAusText`, kommt beiden zugute |
| 13 „Weiter zur …“ im Organizer | Organizer ist dort nicht eingebaut (nur Sortier-Kern) | nein |
| 15a Termine rollen | Startseite zeigt „Jetzt dran“ (3) im blauen Feld, Liste in „Fristen & Termine“ | nein (anderer Aufbau) |
| 15b–15e Kalender: Ansichten, Vollbild, von–bis, 20 Farben, Liste je Zeitraum | „Mein Kalender“ hat nur Monat, Tag, „Als Nächstes (5)“ | **ja** – wird ohnehin dort gebaut (Klon-Quelle) |
| 16a / 19b Kästen und Blöcke verschieben | Startseite aus KlappKarten, nicht verschiebbar | **ja, vorschlagen** – gleicher Wunsch (Wichtiges nach oben); erst nach dem Gerätetest in der Privaten Akte |
| 16b / 16c E-Mails / E-Mail schreiben | „Postfach“ und „E-Mail schreiben“ unter dem blauen Feld (`postfachZeigen(false/true)`) – geht direkt hin | nein (schon da); am Gerät 2.28.93 bestätigen |
| 17 Akten: Zuordnung oben, Rechtsklick, flache Knöpfe | Personen-Ansicht mit Steckbrief, kein Akten-Baum wie hier | teilweise: Rechtsklick/langer Druck auf Person = Menü wäre sinnvoll; zur Besprechung |
| 18 „Sortierung speichern“ weg | Organizer nicht eingebaut | nein |
| 19a Logo → Startseite | schon so (`site-brand` → `go("overview")`) | nein |
| 20a Seitenleiste enger | gleiche Maße (44 px je Zeile, `globals.css` `.seitenleiste-knoepfe button`) | **ja** – dieselben Maße wie hier (34 px) |
| 20b Bereiche sortieren | „Lebensbereiche“ als Chips, feste Reihenfolge | **ja, vorschlagen** – gleiche Auswahl (Nächste Frist, Meiste Unterlagen, Zuletzt benutzt, A–Z, Eigene) |

## Stand am Ende der Sitzung (02.12.2026 abends, Zweig `claude/privatakte-calendar-improvements-zvsxqb`, PR #152)

| Punkt | Stand |
|---|---|
| 1 / 11 Backup | **gebaut:** Pille „Backup“ öffnet direkt „Backup erstellen“; Laufanzeige mit Punkten, Sekunden und „Datei n von N“ (Fortschritt aus dem Klon 2.28.94); Warnung beim Ordner des Pro-Tresors; nicht fertig gewordenes Backup wird beim nächsten Öffnen gemeldet; „Nein, heute nicht“ blendet die Pille für die Sitzung aus; rot nur, wenn kein Backup der letzten 30 Tage und seitdem geändert; Android-App fragt beim Verlassen (zweites Zurück). „Kopie“ heißt „Auto-Backup“ und öffnet direkt „Kopie einrichten“. Windows-Fenster schließen fragt noch nicht (offen). |
| 5 Tagebuch | Schlagwort „Tagebucheintrag …“ kommt mit dem Klon Familienakte 2.28.94 (`fa5c607`, nachgezogen). Reiter „Tagebuch“ im Fenster der Akte: mit Punkt 7 (Vorschau wartet). |
| 6 Wo liegt was? | **gebaut** |
| 7 Kalender-Kästen | **Vorschau** `docs/vorschau/kalender-kaesten-2026-12-02.html` (https://claude.ai/artifact/BLNmWWiuZxieMNv9xzq1hP) – wartet auf Klaus' Ja |
| 8 / 14 Spracheingabe | **andere Sitzung:** PR #149 (Android ohne Fenster über Klon Private Brain Pro, zweiter Tipp repariert) – hier nicht doppelt gebaut |
| 12 / 13 Gesundheit | **gebaut:** Co-Pilot ohne Rückfrage je Auftrag; Schalter „Gesundheit verdeckt / frei“ (derselbe Merker wie die Familienakte) |
| 13 „Weiter zur Privaten Akte“, 18 „Sortierung speichern“ | **gebaut im Datei-Organizer** PR #126; in die Akte mit dem nächsten Nachziehen des Klons `datei-organizer` (18 ist dort seit 30.11. schon auf `main`) |
| 15a Termine rollen | **gebaut** |
| 15b–e Kalender (Ansichten, Farben, von–bis, Vollbild) | **geparkt** in der Familienakte (Klaus: erst Private Akte), Entwurf PR #286 dort; Vorschau-Ja liegt vor |
| 16 Aktenschrank verschieben, E-Mail-Wege | **gebaut** |
| 17 Akten: Zuordnung, Rechtsklick, flache Knöpfe | **gebaut** |
| 19 Logo, Startseite-Blöcke verschieben | **gebaut** |
| 20 Seitenleiste, Bereiche sortieren | **gebaut** |

## Bausitzung 03.12.2026 – Claude entschieden (Freibrief 02.12.)

- **P8 Mikrofon wählen:** nicht `mikrofon.ts` des Familienbüros, sondern `native-microphone.js` aus dem Paket von Private Brain Pro (unverändert,
  Wahl `pb_microphone_v1` – dieselbe wie in Private Brain im Rahmen, eine Wahl). Nur in der Android-App: dort hängt es seine Zeile in die Karte
  „Spracherkennung“ (⋯ und Co-Pilot öffnen dieselbe Karte). Weitergereicht an „Android“ und „Auf dem Gerät“ (AndroidDiktat leitet den Ton um);
  Androids Sprachfenster und Google im Browser hören das Mikrofon des Geräts (wie im Familienbüro). Gewählt, aber nicht verbunden: Meldung,
  nie still ersetzt. Browser/Windows: keine Mikrofon-Zeile (Windows-Hülle hat kein ProSpeech).
- **P12 Gesundheit:** die tote Rückfrage je Auftrag im Co-Piloten ist entfernt; es gilt nur der Schalter „verdeckt / frei“.
- **P5/P7 Tagebuch und Kästen:** Tagebuch = Notiz **ohne** Erinnerung (wie in der Familienakte jeder Eintrag zum Tagebuch zählt); Notizen = mit
  Erinnerung. Der Kalender selbst bleibt immer offen (Ansicht des Klons); Notizen, Tagebuch, „Kalender verbinden“ sind Kästen, ab Werk zu,
  gemerkt in `pa_kal_kaesten_v1` (eigener Schlüssel statt `pa_klapp`: der Kalender läuft im Rahmen). Leiste über dem Kalender: Notizen · Tagebuch
  (leuchten, wenn offen). Buch-Zeichen am Tag im Kalender: **nicht gebaut** – das ist die Ansicht des Klons (kommt mit Familienakte P15).
- **P1 Backup:** Warnung erkennt den Pro-Tresor jetzt am Inhalt (`istProTresorOrdner` des Klons) und weiter am Namen; abgebrochenes Backup über
  den Merker des Klons (`backupLaeuftMerken`/`backupAbgebrochen`), nur „Privatakte_Backup_…“ wird gemeldet. Pillen springen direkt: Tresor →
  Pro-Tresor-Teil, Auto-Backup → Kopie. **Frage beim Schließen unter Windows:** die Hülle hält das erste Schließen an und meldet es der
  Seite (`PaFenster`, nicht im Vertrag – nur Windows, kein Gerätezugriff); die fragt „Backup machen?“ oder gibt gleich frei. Antwortet die Seite
  nicht, schließt das zweite Schließen ohne Frage. Gebaut nur in der CI (hier keine Tauri-Bausteine), am Gerät ungeprüft.
- **P4 E-Mails „n neu“:** Posteingang (INBOX) aller Postfächer über `ProMail.accounts/folders` (IMAP STATUS), nur Android-App, beim Start und
  beim Zurückholen, höchstens alle 15 Minuten; Internet der App aus → ProMail lehnt ab → keine Zahl.
- **P6 Logos:** Private Brain als Strichgrafik seines Logos (Kugeln im Netz); Workflow PDF behält das PDF-Zeichen (der Floh ist als Strich zu
  kleinteilig); Familienbüro behält den Stift (Logo nicht in dieser Sitzung).

- **P14 Spracheingabe je Tool (Probe `tests/tools-sprache.cjs`, Android-Diktat gestellt):** Suche ✓ · Co-Pilot ✓ · Workflow PDF im Rahmen ✓ ·
  Datei-Organizer im Rahmen („Finden“) ✓ – beide über die Weiche der Akte (Brücke nimmt die Erkennung des Fensters darüber) · Kalender/Notiz ✓ –
  über den eigenen Android-Weg des Klons der Familienakte (darum bleibt er in der Gegenprobe grün) · Portemonnaie: hat kein eigenes Mikrofon
  (Diktat über die Tastatur von Android) · Private Brain im Rahmen: eigener Weg (`native-speech.js`, Android ohne Fenster seit PBP #186), hier
  nicht gestellt prüfbar (läuft nur als App-Seite in der APK). Gegenprobe `GEGEN=1`: 4 ROT. BookLedger Pro: eigenes Repo – siehe Abschlussbrief.
