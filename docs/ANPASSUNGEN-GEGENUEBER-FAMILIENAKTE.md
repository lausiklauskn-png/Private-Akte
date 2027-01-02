# Anpassungen gegenüber der Familienakte

Laufende Liste (Klaus 17.11.2026): was beim Schritt-für-Schritt-Ausprobieren der Privaten Akte aufgefallen ist und was hier anders
gemacht wurde als in der Familienakte. **Mit jedem Schritt ergänzen.** Zweck: am Ende ein Überblick, und die Vorlage für die
spätere Überarbeitung der Familienakte.

Die Mechanik darunter (Tresor, Register, Vollsicherung) ist dieselbe wie in der Familienakte und bleibt unverändert
(`klone/familienakte/`). Angepasst werden Wörter, Wege und die Hülle.

Spalte „Für die Familienakte“: was dort zu prüfen wäre. Das sind Hinweise, **dort ist noch nichts nachgesehen oder geändert**.

## A. Wörter und Wege (aus Klaus' Test am Tablet)

| Nr. | Was Klaus aufgefallen ist | Was hier angepasst wurde | Für die Familienakte |
| --- | --- | --- | --- |
| A1 | „Tresor exportieren“ beim ersten Mal irreführend: für ihn entsteht der Tresor erst mit dem sichtbaren Ordner. Dass schon vorher alles unsichtbar im Speicher des Browsers liegt, sagt die App nicht. | 0.3.3 erst eigene Wörter fürs erste Mal, mit 0.3.4 ersetzt: an den Knöpfen heißt es „Akte“ (was in der App liegt) und „Backup“ (die Kopie als Ordner), nicht „Tresor“. | Prüfen, wo „Tresor“, „Vollsicherung“, „Sicherung“ und „Akte“ nebeneinander stehen und ob klar ist, was davon ein Ort und was eine Kopie ist. |
| A2 | „Datei hineinlegen“ stand unter „Was möchtest du finden?“. Hineinlegen ist nicht finden – und wohin: in die Akte oder in den Tresor? | 0.3.4: der Knopf ist von der Startseite weg. Hineinlegen geht über „Importieren“ oben; das Fenster nennt den Ort („Datei in die Akte legen“, liegt danach unter „Deine Unterlagen“). | Prüfen, ob Knöpfe zum Hereinbringen unter Überschriften stehen, die nach Suchen/Finden klingen, und ob beim Ablegen gesagt wird, wo die Datei danach liegt. |
| A3 | Vorbild Rezeptbuch: oben zwei kleine Knöpfe, Import und Export. Import = etwas kommt ins Programm, Export = etwas geht hinaus (auch das Backup). | 0.3.4: zwei Strich-Knöpfe oben rechts, grüner Pfeil nach unten „Importieren“ (Datei in die Akte legen, Backup einlesen), roter Pfeil nach oben „Exportieren“ (Backup erstellen). Schild-Knopf entfernt. | Prüfen, ob „Sicherung einlesen“, „Vollsicherung“, Paket, Eingangsordner als ein Weg „hinein“ und ein Weg „hinaus“ erkennbar sind. |
| A4 | Der Backup-Ordner hieß „Familienakte_Vollsicherung_…“, obwohl er aus der Privaten Akte kam; nicht zu unterscheiden. Die Uhrzeit im Namen war Weltzeit (18-19 statt 19:19). | 0.3.5: außen „Privatakte_Backup_<Datum>_<Uhrzeit>“ in Ortszeit; darin unverändert der Ordner der Familienakte, damit sie dasselbe Backup lesen kann. | Uhrzeit im Ordnernamen der Vollsicherung ist Weltzeit – prüfen, ob Ortszeit verständlicher ist. |
| A5 | Nach dem Export war der Ordner nicht wiederzufinden. Die Ansicht „Downloads“ am Tablet zeigte nur das Notfallblatt, nicht den Ordner. | 0.3.1: das Fenster nennt, wann und in welchen Ordner zuletzt gesichert wurde. Der Browser gibt nur den Namen des gewählten Ordners her, keinen Pfad. | Prüfen, ob nach einer Vollsicherung gesagt wird, wo sie liegt und wie man sie in der Dateien-App findet. |
| A6 | Einlesen in dieselbe Akte meldet „Zusammengeführt: 0 neu, 0 Dateien hereingeholt“. Richtig, aber ohne Erklärung. | Noch nicht angepasst. | Meldung beim Zusammenführen prüfen: sagt sie, dass schon alles da war? |
| A7 | Der Browser zeigte trotz Hard Reload die alte Fassung („Browser sind schwarze Löcher“). | 0.3.2: App-Dateien werden beim Server nachgefragt, die Fassungsmarke ist ein Knopf („Neue Fassung · antippen“). Am Tablet bestätigt. | Die Familienakte hat das Update-Fähnchen; prüfen, ob die PWA dort dasselbe Problem mit dem Zwischenspeicher hat. |

| A8 | Suche: nur eine Suchleiste, mit Mikrofon und X; kein eigener Knopf für die Bedeutungssuche – sie soll verdeckt hinter „Finden“ arbeiten, und wenn sie keinen Zusammenhang findet, greifen die Wörter. | 0.3.6: X und Mikrofon im Suchfeld, „Finden“ sucht mit der Wortsuche der Familienakte in den echten Unterlagen. Bedeutungssuche folgt als zweiter Schritt hinter demselben Knopf. | Dort ist die Bedeutungssuche ein eigener Bereich mit eigenen Schaltern; prüfen, ob sie hinter der einen Suche verschwinden kann. |
| A9 | Gesucht wird hier nur in Titel, Dateiname, Bereich und Notiz, nicht im Inhalt – beim Ablegen wird noch kein Text gelesen. Klaus am Tablet: Wörter aus dem Inhalt der PDFs fanden nichts. | 0.4.2: mit eingeschalteter Bedeutungssuche wird die Textebene der PDFs gelesen; Treffer im Inhalt stehen oben mit „im Text gefunden“. Ohne Bedeutungssuche weiter nicht. | Dort wird der Textauszug beim Ablegen gespeichert; hier fehlt das noch. |
| A10 | Bedeutungssuche: nach „Finden“ einmal fragen „Ja / Nein“ mit Ladebalken; bei Nein verschwindet die Frage und kommt beim nächsten „Finden“ wieder, damit man merkt, woran es liegen kann, wenn nichts gefunden wird. Später über Einstellungen wieder einschaltbar. | 0.3.7 so gebaut. Mit echtem Modell noch nie gelaufen. | Dort ist die Bedeutungssuche laut Notizen in der Web-App ebenfalls nie mit echtem Modell gelaufen – am Gerät prüfen. Die Pins nennen für die kleine Stufe keine Dateigrößen (Ladebalken). |
| A11 | Zurück (Android, Browser, Maustaste) schloss die App. Es soll mehrmals zurückgehen, ohne dass sie schließt. | 0.3.7: Zurück geht einen Schritt in der App zurück; am Anfang bleibt sie offen, erst das zweite Zurück verlässt sie. | Prüfen, wie sich die PWA der Familienakte beim Zurück verhält. |
| A12 | Erster echter Lauf der Bedeutungssuche: alle Unterlagen erschienen als „dem Sinn nach“, auch völlig Fremdes; der genaue Wort-Treffer stand darunter; ohne Zahl war nicht zu sehen, ob Wort- oder Bedeutungssuche gefunden hat. | 0.3.9: strengere Schwelle, Wort-Treffer oben, Sinn-Treffer als eigener Abschnitt unten mit der Nähe als Zahl (8,5), nach Nähe sortiert. | Dort steht die Zahl an den Treffern und es wird nach ihr sortiert (Klaus). Eine Schwelle, unter der nichts gezeigt wird, prüfen. |
| A13 | „Gehaltsabrechnung September“ fand nichts, obwohl es eine Gehaltsabrechnung gibt – ein Wort, das nicht passt, darf nicht alles verwerfen. | 0.3.9: findet die Suche mit allen Wörtern nichts, zählt, was die meisten Wörter trifft, mit Hinweis „nicht alle Wörter passen“. | Die Wortsuche dort verlangt alle Wörter (mehr Wörter = weniger Treffer). Prüfen, ob ein Rückfall auf Teil-Treffer gewünscht ist. |
| A14 | Das Mikrofon der Suche lief weiter, wenn man statt Stopp gleich „Finden“ drückte; es war nicht mehr rot, nahm aber auf. | 0.3.9: Diktat endet bei „Finden“, beim Neuzeichnen und im Hintergrund. | Prüfen, ob das Diktat dort bei „Suchen“ oder beim Wechsel der Ansicht sicher endet. |
| A15 | Die Bedeutungssuche der Familienakte nutzt den rohen Cosinus und zeigt ihn als Zahl. Sage-Protokol hat gemessen, dass der rohe Wert bei unverwandten Texten schon bei rund 0,82 liegt, und Abhilfen gebaut: zentrierter Cosinus, BM25 und Vektor verschmolzen, mehrere Formulierungen. | 0.4.0: Suche auf den Baustein aus Sage umgestellt (Klon mit Pin), zentrierte Nähe als Zahl. Am Gerät mit echtem Modell ungeprüft. | Die Verbesserungen aus Sage sind in der Familienakte nicht angekommen – dort ebenfalls nachziehen. |
| A16 | Erster Lauf von 0.4.0 am Tablet (drei Unterlagen): eine fremde Notiz erschien „dem Sinn nach“ mit 0,11 und 0,16. | 0.4.1: gezeigt wird erst ab 0,2. Ein wirklich passender Sinn-Treffer wurde noch nicht gesehen. | Bei kleinem Bestand trägt der Mittelwert wenig – beim Nachziehen dort mit mehr Unterlagen messen. |
| A17 | „Dokumente für eine Auslandsreise“ zeigte alle Unterlagen mit „nicht alle Wörter passen“; „was brauche ich …“ fand die Waschmaschine. | 0.4.1: im Rückfall zählen Füllwörter und Bereichswörter („Dokumente“, „Brief“) nicht mehr einzeln. | Ein Bereichswort allein („Dokumente“) trifft dort jede Unterlage – gewollt, aber bei einem Rückfall auf Teil-Treffer beachten. |
| A18 | Fotos von Belegen sollen über ihren Inhalt gefunden werden, ohne Umweg über Workflow PDF; keine Texterkennung über einen KI-Dienst. | 0.4.3: beim Ablegen wird der Text gelesen (PDF-Textebene, sonst Tesseract auf dem Gerät) und als Auszug gespeichert. | Der Klon kann den Textauszug nur beim Ablegen setzen, nicht nachträglich – für „erst ablegen, dann im Hintergrund lesen“ (Plan Bilder) fehlt dort eine Funktion. |
| A19 | Es war nicht zu sehen, ob die Suche den Inhalt der Unterlagen überhaupt gelesen hat. | 0.4.3: unter den Treffern „Inhalt gelesen bei x von y Unterlagen“. | Prüfen, ob die Bedeutungssuche dort sagt, wie viele Unterlagen nur mit ihren Angaben zählen. |
| A20 | Die Suche findet ein vielseitiges Heft, aber nicht die Stelle darin. | 0.4.6: unter dem Treffer der Ausschnitt mit der Seite. 0.4.7: Leser in der Akte öffnet die Seite, Wörter markiert, Suche im Dokument. | Dort zeigt die Bedeutungssuche die Unterlage, nicht die Stelle – prüfen. |
| A21 | Große Mengen sollen im Datei-Organizer sortiert und angelernt werden und dann als Ordner in die Akte kommen. | 0.4.8: „Ordner in die Akte legen“ – ein Fenster mit allen Dateien, Bereich je Datei änderbar, ein Knopf legt alle ab; Datum und gelesener Text kommen aus dem Index mit. | Dort geht jede Datei einzeln durch das Prüf-Fenster, und Datum und Text des Organizers werden nicht übernommen (nur Bereich, Art, Hinweis) – prüfen. |
| A22 | Der Datei-Organizer und Workflow PDF sollen in der Akte laufen, nicht nur daneben. | 0.5.0: beide als Klone im Rahmen. Anders als in der Familienakte wird der Klon nicht kopiert und seine `index.html` nicht im Klon geändert: die Startseite mit Brücke liegt unter `rahmen/`, der Klon bleibt ganz byte-gleich (ein Pin für alles). Die Brücke stellt die Adresse auf den Klon um, weil Workflow PDF Dateien über `location.href` sucht. |
| A23 | Vom Organizer in die Akte ohne Umweg über einen Ordner. | 0.5.0: Karte „An die Private Akte übergeben“ im Organizer (Stelle `window.DO_RAHMEN` dort); die Familienakte holt den Ordner bisher nur über die Ordnerwahl. Auch Dateien aus Unterordnern kommen mit. |
| A24 | Workflow PDF: Ergebnis zurück in die Akte. | 0.5.0: „Teilen“ legt ab, ohne Arbeitsraum und ohne Ersetzen der Quelle (die Familienakte bindet die Arbeitsdatei an ihre Quelle und ersetzt sie). Hier entsteht eine neue Unterlage in „Sonstiges“. |
| A25 | Nach 98 übernommenen Dateien ist die Startseite endlos; ein neuer Scan ist darin nicht zu finden. | 0.5.1: Abschnitte der Startseite als Knöpfe zum Aufklappen, Bereiche seitlich; „Deine Unterlagen“ sortierbar, ab Werk das zuletzt Abgelegte oben. |
| A26 | Die Übernahme aus dem Organizer nimmt nur Dateien direkt im Ordner – Unterordner kommen ohne Einordnung. | 0.5.1 (nur direkte Übergabe): Pfad flach geschrieben, dann greift die unveränderte Übernahme. In der Familienakte selbst bleibt die Grenze. |
| A27 | Nach „PDF erstellen“ im Scanner sagt nichts, dass der Scan schon in der Akte liegt; „PDF ausgeben“ leuchtet. | 0.5.1: Bestätigung in der Leiste des Rahmens. Der leuchtende Knopf ist offen. |
| A28 | „Teilen“ im eingebetteten Workflow PDF geht nur an die Akte; E-Mail und andere Programme sind versperrt. | 0.5.2: Fenster „Wohin damit?“ – Akte oder anderes Programm. In der Familienakte geht Teilen aus dem Klon weiter nur an die Akte. |
| A29 | Nach einem Probelauf mit 100 Dateien lässt sich die Akte nur Stück für Stück leeren. | 0.5.3: „Akte leeren“ unter „Exportieren“ – Unterlagen, Workflow PDF und Organizer, mit Hinweis auf das letzte Backup und Tippwort. Die Familienakte kennt nur Aussortieren und „Papierkorb leeren“ je Auswahl. |
| A30 | Was der Sortier-Kern aus Korrekturen lernt, liegt nur im Browser und ist in keinem Backup. | 0.5.4: „Akte leeren“ lässt es stehen (feste Regel: das Gelernte wird nie gelöscht). 0.5.5: es reist als `Gelerntes.json` verschlüsselt im Backup mit und wird beim Einlesen hinzugefügt. In der Familienakte und in den eigenständigen Organizer-Apps fehlt das. |
| A31 | Kalender und Notiz waren in der Akte nur Beispiel. | 0.6.0: „Mein Kalender“, das Notiz-Fenster, „Notiz bearbeiten“, Löschen, App-Glocke und „Kalender verbinden“ laufen unverändert aus dem Klon (gebündelt, im Rahmen); die Hülle stellt nur Tresor und Register bereit. | Die Ansichten lassen sich ohne die übrige Oberfläche bündeln – sie brauchen nur `vaultHandle`, `records`, `relations` und die Umgebung `app-shell` › `site-main`. Ein eigener kleiner Einstieg dafür wäre auch dort nützlich (z. B. für ein Widget). |
| A32 | Der Knopf heißt in der Akte „Notiz“, das Fenster des Klons „Erinnerung“. | Bleibt so (Text des Klons). | Ein Wort für beides wählen – Klaus sagt „Notiz“. |
| A33 | Notizen sah man in der Familienakte nur im Tagebuch. | Unter dem Kalender steht eine schlichte Liste „Notizen“ (Stift, Mülleimer, Auge – Bausteine des Klons). | Eine kurze Notizliste beim Kalender spart den Weg ins Tagebuch. |
| A34 | Die Schreibprobe beim Öffnen des Browser-Tresors (`.schreibprobe`) verträgt keine zwei Fenster zugleich; schlägt sie fehl, kann der Speicherort wechseln. | Die Glocke (zweites Fenster) startet erst, wenn die Akte den Tresor geöffnet hat. | Schreibprobe mit eigenem Namen je Fenster oder über `navigator.locks` absichern. |
| A35 | Der Zugang zu Google/Microsoft lebt nur im Speicher der Seite. | Im Rahmen heißt das: nach dem Schließen des Kalenders ist beim nächsten Öffnen neu anzumelden (der Klon bietet es an). | Zugang für die Sitzung auch über ein Neuladen halten (sessionStorage), sofern gewollt. |
| A36 | Am Handy kostet alles Hohe oben Platz: Bestätigung über drei Zeilen, läutende Erinnerung als dickes Feld, Erinnerungs-Knopf in eigener Reihe. | 0.6.0: Bestätigung und Erinnerung als flache Zeile (Text seitlich schiebbar), Erinnerungs-Knopf im Kopf der Karte „Notizen“. | Die App-Glocke am Handy schlanker (eine Zeile); Klaus' Gedanke: Glocke mit Zähler in einer festen Leiste unten. |
| A37 | Die Seitenleiste (Griff rechts) fehlte in der Akte. | 0.6.0: unverändert aus dem Klon im Kalender. | Sie ist nicht verschiebbar – Klaus hatte sie so in Erinnerung; prüfen, ob gewünscht. |
| A38 | In der Familienakte heißen benannte Fächer „Vorgänge“ und sind nicht einer Person zugeordnet; Personen hängen nur an Unterlagen. | 0.7.0: „Akte“ = Vorgang (Art „Akte“) mit Verknüpfung zur Person; oben Reiter je Person, darunter ihre Akten. Eine Unterlage liegt in mehreren Akten. | Personen als Reiter und „Akte je Person“ übernehmen; ein Wort statt „Vorgang“. |
| A39 | Absender steht in der Familienakte nur im Text der Notiz (aus dem Organizer) oder im Briefkopf-Vorschlag. | 0.7.0: Absender von Hand = Organisation mit Verknüpfung „Absender“. | Absender als eigenes Feld an der Unterlage. |
| A40 | Der Klon kann eine Verknüpfung zur Person nicht lösen (nur „Vorgangsbezug lösen“). | 0.7.0: Lösen über den Weg des Abgleichs (`akteFuerAbgleich`/`akteNachAbgleichSchreiben`, mit Stand-Prüfung). | Eine Funktion „Verknüpfung lösen“ für alle Arten. |
| A41 | Übernahme aus dem Organizer hakt alles an. | 0.7.0: nur Unterlagen angehakt; Fotos, Werbung, Unklares, Gesperrtes nur auf Haken; ein Feld „Akte für alle“. | Gleich so in der Familienakte. |
| A42 | Termin zu einer Unterlage nur aus dem Prüf-Fenster. | 0.7.0: „Termin dazu“ an jeder Unterlage (Frist/Aufgabe mit Bezug, `createLocalScheduleBundle`). | Knopf an der Unterlage. |
| A43 | Zahlungen (`payment`) gibt es im Register, aber keine Oberfläche dafür. | 0.7.1: Portemonnaie legt Posten als `payment` ab (Richtung, Tag, wofür), Bon als Unterlage mit „Beleg“. | Die Familienakte könnte dieselben Posten zeigen. |
| A44 | Bibliothek als lange Liste. | 0.7.3: zwei Karten wie „Finden“ im Datei-Organizer – links der Baum (Kategorie › Art), rechts der Ordner; Akten ebenso mit Pfad (Person › Akte). | Dieselbe Explorer-Ansicht in der Familienakte. |
| A45 | Gleicher Bereich in anderer Schreibweise ergibt zwei Gruppen. | 0.7.3: in der Anzeige zusammengefasst (`kanonBereich`). | Beim Speichern schon vereinheitlichen. |
| A46 | Eine Unterlage öffnet sich als Fenster in der Mitte; Einordnen ist ein weiteres Fenster. | 0.7.6: wie „Finden“ im Datei-Organizer – Auge, Stift, Papierkorb an der Zeile; Steckbrief (Kurzsatz, Angaben, Vorschau der ersten Seiten, erkannter Text) und Einordnen (Bereich samt neuer Kategorie, Person, Akten, Absender) klappen unter der Zeile auf, ein zweiter Tipp schließt; „Alle Unterlagen“ klappt ein wie der Baum. |

## B. Vereinfachungen der Hülle

| Nr. | Was Klaus wollte | Was hier gemacht wurde | Für die Familienakte |
| --- | --- | --- | --- |
| B1 | Die erste Vorschau war zu kompliziert, Überblick verloren. Maßstab: weniger Knöpfe, kürzere Wege, nichts doppelt. | Sammelknopf „Ablegen“ und Knopf „Landkarte“ entfernt (0.1.1). | Prüfen, welche Wege doppelt sind. |
| B2 | Erklärtexte unter dem Baumbild überflüssig, das Bild erklärt sich. | Erklärkarten und Text über dem Film entfernt (0.1.3). | Prüfen, wo Erklärungen neben Bildern stehen, die sich selbst erklären. |
| B3 | Leiste nur als runde farbige Knöpfe; der Name als Tooltip ohne Klick, abschaltbar. | 0.1.3. Mit dem Finger gibt es keinen Tooltip. | Tooltips gibt es dort seit 2.28.57. |
| B4 | „Wo liegt was?“: ein Bild, das zeigt, dass es nur einen Speicher gibt. Überschriften „Hinzufügen“, „Tresor“, „Tools“. | 0.1.2–0.1.5 unter dem Baum. | Dort gibt es „Wo liegt was?“ hinter dem „?“ – Vergleich offen. |
| B5 | Die Programme heißen „Tools“ („Werkzeugstätte“ nur als Erklärung zum Bild). | 0.1.5. | – |

## Portemonnaie mit Bank (0.8.0)

- Die Familienakte kennt Zahlungen (`payment`), aber kein Bankkonto und keinen Kontoauszug. In der Akte ist ein Konto ein `object` mit Merkmal
  `bankkonto`, ein Umsatz ein `payment` mit Merkmal `bank`; der Auszug wird Unterlage „Finanzen & Konten“. Liest die Familienakte denselben Tresor,
  sieht sie die Konten als Gegenstände und die Umsätze als Zahlungen – ohne eigene Ansicht dafür.
- Lesen und Rechnen kommen aus BookLedgerPro (Klon), nicht aus der Familienakte. Für die Überarbeitung der Familienakte: dieselben Leser übernehmen.
- Zwei Plansitzungen schrieben am 18.11. dieselbe Plandatei verschieden; zusammengeführt, die zweite Fassung liegt als eigene Datei daneben.

## C. Zusammenarbeit der Sitzungen

- Zwei Sitzungen haben dieselben drei Entscheidungen gleichzeitig als 0.1.1 gebaut. Aufgefallen erst beim Anlegen des PR.
  Folge: Stand der anderen Sitzung übernommen, eigenes Stück daraufgesetzt.
- Beide Sitzungen arbeiten auf `main` und vergeben Fassungsnummern; wer zusammenführt, muss vorher den neuesten Stand holen.
- Ein Brief stand kurz mit „noch nicht zusammengeführt“ auf `main`, obwohl es schon geschehen war.
- Ein Bildschirmfoto im Chat zeigte einen Notfallschlüssel. Feste Regel: keine Schlüssel im Chat. Das betroffene Backup
  (Probe-Unterlagen) nicht weiterverwenden, ein neues erstellen.

## Pro-App: Tools im Rahmen (19.11.)

- Capacitor 8 nimmt Plugin-Aufrufe nur aus dem Hauptfenster an; Tools im Rahmen bekamen am Tablet keine Antwort (Private Brain:
  „Mail wird geladen …“ endlos). Hier nimmt jede Rahmen-Seite die Brücke des Hauptfensters (`rahmen/capacitor-rahmen.js`). Prüfen, ob
  die Familienakte mit Workflow PDF im Rahmen dieselbe Lücke hat.

## Noch offen aus dem Test

- Der Tresor als wirklich gewählter Ordner (kann der Klon, „Ordner wählen“) – dann gäbe es „Tresor anlegen“ wirklich.
- Einzelne Unterlage exportieren (bisher nur das ganze Backup).
- Am Handy liegen Importieren/Exportieren hinter „⋯“.
- Klone im Rahmen (0.5.0): Farbpalette der Akte in den Klonen; Bereich-Vorschlag für Abgelegtes aus Workflow PDF; Rückgabe an
  die Quelle statt neuer Unterlage; Wörter „Familienakte“ im Organizer.
- **Konto herausnehmen (0.8.1):** Familienakte hat kein Bankkonto im Register; hier archiviert, Umsätze bleiben – wie Posten im Portemonnaie.
- **Familienakte 2.28.75 übernommen (0.9.4, Klon @ `ef1bb80`):** die Familienakte hat jetzt, was die Akte vorgemacht hat – Klappkarten
  ab Werk zu und gemerkt (`fa_klapp` ↔ hier `pa_klapp`), Lebensbereiche als kleine Knöpfe (hier Schnellauswahl), kein Erklärsatz,
  Kopf entschlackt, Personen links / Steckbrief rechts (hier „Akten“ › Person). Den **Steckbrief** nimmt die Akte aus dem Kern des Klons
  (`lib/person-steckbrief.ts`, `updateLocalPersonContact`, `updateLocalPersonSteckbrief`); die Oberfläche ist hier eigene Hülle:
  eine einklappbare Karte über den Unterlagen der Person mit Zahl (Kontakt + Ausweise + Einträge), ein Stift für alles statt
  getrennter Bearbeiten-Knöpfe, Nummer verdeckt bis zum Tipp darauf, „gültig bis“ rot (abgelaufen) / gelb (90 Tage), Foto des
  Ausweises = Unterlage bei der Person (wie dort). Unterschied: in der Familienakte wird das Foto sofort in den Steckbrief geschrieben,
  hier erst mit „Übernehmen“ (die Unterlage liegt sofort bei der Person, auch bei „Abbrechen“). Kein Diktat in den Feldern (dort `VoiceInput`).
- **Kalender je Person (0.9.5, Klon @ `706711b`, Familienakte 2.28.76):** kommt über den gebündelten Kalender unverändert herein. Die
  Familienansicht (alle Termine je Person, „passt/passt nicht“) steht in der Familienakte unter „Fristen und Aufgaben“; die Akte hat
  dafür noch keinen Platz – Vorschlag für später: die Glocke/„Fällig“ der Startseite mit Personen-Filter.
- **„Mit KI arbeiten“ (0.9.21):** in der Familienakte ein Fenster je Seite mit zwei Hälften; hier **ein** Co-Pilot über allen Tools mit
  eigenem Kern (`src/kikern/`, nicht der Kern des Klons – Klaus: jede App unabhängig). Unterschiede: Werkzeuge für Kalender („Was steht
  an?“, erledigt), Portemonnaie (lesen, Posten vorschlagen), „öffnen“ (springt nach dem Tipp ins Tool); Zeile „Offen: …“; „Wer ist wer?“
  mit „darf die KI sehen“; Verdecktes gelb / Freigegebenes grün; Anbieter als eigene Stelle; EU-Hinweis einmal beim Schlüssel statt eines
  Schalters. **Maske:** zwei große Wörter sind hier kein Name mehr (in der Familienakte bis 2.28.91 schon – dort als F1 geplant).
  **Löschen:** die Familienakte hat kein Lösch-Werkzeug; hier gibt es „Mails markieren“ (nur Haken, nie löschen). Vollbild einer Unterlage:
  hier die ganze Seite im Vollbild, damit das Fenster darüber liegt (in der Familienakte liegt das ✦-Fenster am `<body>` über der Vorschau).
- **0.9.26 (Klon 2.28.96):** Kalender wie dort, aber die Notizen-/Tagebuch-Karte des Klons ist aus – Notizen und Tagebuch bleiben die Kästen der
  Akte (Knöpfe in der Leiste über dem Kalender). „Als Nächstes“ aus demselben Cockpit-Kern, hier als Feld im Aktenschrank (höchstens drei).
  „Ähnlich wie … in der Akte“ hier ohne Fingerabdruck-Liste (die kommt mit dem Geräteabgleich); Vergleich gegen die eigene Akte, PDF-Kennung
  aus dem Klon des Datei-Organizers, Rückfall Name + Datum. „Beide behalten“ gilt für das Paar. Leiste: Bedienung wie dort (ziehen, Kachelmenü),
  Farben der Akte; am Handy Griff unter der Leiste statt eines zweiten Menüknopfs.

- **04.12.2026 (0.9.36):** `internetAus` in `app/kalender-anbieter.ts` wertet ein fehlendes `PBNetwork` als „Internet aus“ – jede Gast-Hülle ohne Netz-Schalter
  sperrt damit Google/Microsoft. Die Akte setzt darum selbst ein `PBNetwork`. Besser dort: ohne `PBNetwork` gilt das Netz des Geräts (wie `browser-modelle.ts`).
  Die Meldung mit Knopf (`knopf {text, ereignis}`) hängt an der React-Leiste; eine Hülle ohne sie muss den Fehler des Auto-Backups selbst zeigen.

- **07.12.2026 (0.9.37):** „Sicherung einfach“ nachgezogen. Anders als in der Familienakte: die Akte hat keinen Arbeitsplatz zum Umziehen (eigener Speicher der App),
  „Lesbar“ und „Synchron halten“ gibt es hier nicht; das einzelne Backup geht weiter nach `Private-Akte-Backup/`. `sicherungsAmpel` kommt unverändert aus dem Klon.

- **09.12.2026 (0.9.44):** „Stapel prüfen“ unverändert aus dem Klon (2.28.111) im eigenen Rahmen `rahmen/stapel`. Anders als in der Familienakte: die Akte hat
  keinen Eingang als Warteschlange – die Briefe bleiben bis „Ablegen“ nur im Speicher der Seite (`src/stapel-seite.tsx`). Darum gibt es hier keine Liste
  „PDFs aus dem Eingang“ und kein „Zurückholen“ am aufgeteilten Stapel; dafür fragt das Schließen mit offenen Briefen: „In den Eingang legen“ (= Bereich
  „Sonstiges“, ohne Einordnung) / „Verwerfen“ (erkannte Fristen weg) / „Weiter prüfen“. Ablegen setzt Bereich, Titel, Datum und „Absender: …“ in der Notiz
  (die Akte liest den Absender aus der Notiz); erkannte Fristen werden mit der Unterlage verknüpft. Fund für die Familienakte: „Abbrechen“ im Masse-Lauf
  wirkt erst vor der nächsten Seite – bei einseitigen PDFs läuft das nächste PDF schon, ehe es greift (zweiter Tipp nötig).

- **22.12.2026 (0.9.58):** Schreiben je Angabe: der Kern des Klons hat dafür keinen Schritt (Zuordnen und Steckbrief setzen immer den ganzen Stand) – hier in der Hülle gelöst
  (`akten.zuordnenAendern`, `steckbriefAendern`). Für die Familienakte zu prüfen: dreht „Speichern“ in Steckbrief/Zuordnung dort um, was inzwischen ein zweites Fenster gesetzt hat?
  Dokumentansicht: anders als in Workflow PDF Pro wird nicht das Dokument selbst geändert, sondern eine verknüpfte Fassung daneben gelegt; ein Entwurf liegt bis dahin im Gerätespeicher.

- **22.12.2026 (0.9.61):** Entferntes stand weiter in gespeicherten PDFs (pdf-lib schreibt Unerreichbares mit). Hier über den Baustein `pro-pdf-rein.js` aus Workflow PDF Pro gelöst; in den
  Rahmen hängt ihn `rahmen/pdf-rein.js` von außen an, die Klone bleiben gleich. Die Familienakte hat dieselben Wege (`stapel-werkzeug`, Workflow PDF im Rahmen) und braucht ihn auch.

## 0.9.92 (02.01.2027)

- **Von selbst sichern:** dieselbe Auswahl und dieselben Regeln wie dort. Anders: „nächste ab …“ steht neben der Auswahl in der einen Karte „Tresor & Sicherung“, und bei „nur von Hand“ erinnert nach 30 Tagen die Pille „Backup“ statt einer Frage beim Schließen.
- **Abrechnungsmonat prüfen:** hier unten im Fenster „Beträge nachrechnen“ statt im Filter der Bibliothek, damit ⋯ keinen Knopf dazubekommt.
- **„Akte leeren“ gibt es nur hier.** Fehlt das Verzeichnis, weiß der Kern die Gruppe der Familientermine nicht mehr; die Akte zählt dann am Merker des Geräts, was noch draußen steht (`nochDraussen` in `src/familie.ts`).
