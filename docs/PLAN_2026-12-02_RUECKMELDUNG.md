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

**Entscheidung:** offen.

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

**Entscheidung:** Klaus 02.12.: Gerätesynchronisation kommt später, als runder Knopf mit Pfeilen oben. Offen: Familienakte-Wege
jetzt ausblenden oder stehen lassen.
