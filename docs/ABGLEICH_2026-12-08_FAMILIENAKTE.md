# Abgleich Familienakte → Private Akte (08.12.2026, Bausitzung H)

Auftrag: Klaus 08.12. über die Hauptsitzung der Familienakte – „in der Privatakte bestimmte Sachen nicht nachgezogen … Fehler benennen und suchen“;
danach Freigabe: „du entscheidest selbst, abgewogen, und baust gleich; jede Änderung einzeln rückgängig machbar“.
Grundlage: Familienakte `f346b19` (2.28.104, bisheriger Pin der Akte) bis `ff7cf5b` (2.28.107 + Steuermappe S1/S2). Familienakte-PR #332 war noch nicht zusammengeführt – nicht enthalten.

## Einzeln zurücknehmen

Teil 1 war schon als ein Commit auf `main` (#214, `1babb27`), als der Wunsch „je Fehler ein Commit“ hier ankam; Verlauf wird nicht umgeschrieben.
Darum liegt je gebautem Punkt eine **Rücknahme-Datei** unter `docs/abgleich-ruecknahme/`:

```
git apply -R --unidiff-zero docs/abgleich-ruecknahme/<Datei>.patch
npm run bau                                            # baut tresor.js / Kalender neu
git commit -am "Abgleich FA #<Nr> zurückgenommen"
```

Geprüft am 08.12.: jede Datei für sich zurückgenommen → Bau grün, `tests/probe.cjs` 658/0 und `tests/steuermappe.cjs` 17 grün (die Probe des Punkts selbst geht mit weg).
Die beiden Klon-Nachzüge (#1, #8) nimmt man über `node tools/klon-nachziehen.mjs <name> --quelle … --stand <alter Pin>` zurück; #3, #6 und die Steuermappe brauchen #1.

## Liste

| Nr | Fehler (Alltagsworte) | Vorschlag | Vorteil für dich | Nachteil / Risiko | So ist es in der Familienakte | Gebaut | Rücknahme |
|---|---|---|---|---|---|---|---|
| 1 | Die Akte nutzte den Kalender-, Tresor- und Sicherungs-Kern der Familienakte auf dem Stand 2.28.104 | Klon auf den neuesten Stand ziehen (Aufwand klein) | Alle Korrekturen der Familienakte bis 2.28.107 auch hier (Kalender holt ab Werk, holt das Ende von Terminen, bricht bei Konflikt nicht ab) | Neue Teile des Kerns kommen mit, die hier erst angeschlossen werden mussten (siehe 3) | 2.28.105–2.28.107 | ja | Klon-Pin zurück auf `f346b19` |
| 2 | Zwei Änderungen zugleich (z. B. Art einer Unterlage und ein Termin) – eine ging mit „Register zwischenzeitlich geändert“ verloren | Bei diesem Fehler neu lesen und noch einmal schreiben, bis zu 6 Mal (Aufwand mittel, 12 Stellen) | Nichts geht mehr still verloren; in der Probe scheiterten vorher 15 von 20 Änderungen | Keiner erkennbar; bleibt der Fehler nach 6 Versuchen, kommt er wie bisher | Seit 2.28.107 (`beiKonfliktErneut` auch beim Kalender-Holen) | ja | `02-register-konflikt.patch` |
| 3 | Mit dem neuen Kern kam ein ⟳ an den Kalender, das in der Akte nichts getan hätte; Fragen „hier und im Kalender geändert“ erschienen nie | ⟳ an „Kalender holen“ anschließen, Fragen-Fenster an die Kalender-Seite hängen (Aufwand klein) | ⟳ holt sofort; bei Unterschieden fragt die Akte statt zu schweigen | Keiner | Seit 2.28.107: ⟳ auf der Startseite und am Kalender, Fragen an der Startseite | ja | `03-kalender-aktualisieren.patch` |
| 4 | Dasselbe Zeichen ⟳ hieß „Aktualisieren“ (Kalender) und „neue Fassung laden“ (Web-App) | Neue Fassung mit Wolke, Text „Neue Fassung laden“ (Aufwand klein) | Kein Verwechseln zweier Knöpfe | Kein echter Vorteil in der App (dort ist der Knopf ohnehin aus), nur in der Web-App | Seit 2.28.107 Wolke | ja | `04-neue-fassung-wolke.patch` |
| 5 | Pro-Tresor: Tipp auf „Aus dem Pro-Tresor holen“ während es schon holte – keine Antwort; beim Zurückkehren in die App wurde nicht nachgesehen | Antwort „Holt gerade …“; beim Zurückkehren leise nachsehen, höchstens jede Minute, nie über einem offenen Fenster (Aufwand klein) | Was der Organizer in den Tresor gelegt hat, erscheint ohne Neustart | Kommt etwas an, öffnet sich das Fenster „Ordner in die Akte legen“ beim Zurückkehren von selbst | Seit 2.28.107: holt unabhängig von der Mail-Wahl, Meldung „n aus dem Tresor geholt“; dort landet es im Eingang ohne Fenster | ja | `05-tresor-holen.patch` |
| 6 | „Mail öffnen ›“ an einer Unterlage aus Private Brain fehlte nach Backup oder auf einem anderen Gerät (der Rückweg lag nur auf dem Gerät) | Rückweg zusätzlich an der Unterlage im Register speichern (Kern der Familienakte) (Aufwand klein) | Der Weg zur Mail reist mit Backup und Sicherung | Nur für neu angenommene Unterlagen; ältere behalten den Rückweg nur auf diesem Gerät | Seit 2.28.106 (`mailHerkunft` im Register) | ja | `06-mail-rueckweg.patch` |
| 7 | Im ⋯-Menü brachen „Spracherkennung“, „Portemonnaie“, „hineingeben“ mitten im Wort um (gefunden mit der neuen Rahmen-Probe) | Erst kleiner bis 11 px, dann das kurze Wort („Sprache“), zuletzt „…“; Rahmen-Probe der Familienakte übernommen (Aufwand klein) | Keine zerrissenen Wörter; die Probe findet künftig jedes Wort über dem Rand | Auf sehr schmalen Handys steht manchmal das kürzere Wort | Seit 2.28.107 (`akPassen`, Rahmen-Probe Bausitzung C) | ja | `07-menue-woerter.patch` |
| 8 | Sortier-Kern des Datei-Organizers 0.4.37 statt 0.4.38 | Klon nachziehen (war für 0.9.42 ohnehin geplant) (Aufwand klein) | Erkannte Fristen mit Fundstelle wie in Familienakte und Organizer | Keiner | Seit 2.28.106 | ja | Klon-Pin zurück auf `49bc4c5` |
| 9 | Die Akte holt den verbundenen Kalender nur, wenn der Kalender offen ist | Auch im Hintergrund holen (Aufwand mittel) | Termine aus Google & Co. wären schon da, ohne den Kalender zu öffnen | Zwei Fenster, die zugleich abgleichen, stören sich (in der Akte läuft die Glocke als zweites Fenster) – Risiko doppelter Schritte | Seit 2.28.107 holt sie ab Werk, auch beim Zurückkehren | **nein** – Risiko höher als Nutzen, braucht Umbau der Glocke; Frage an Klaus | – |
| 10 | Android: die Ordnerfreigaben der Akte sind erst geschützt, nachdem Private Brain einmal im Rahmen lief | Orte beim Start selbst melden (Aufwand klein, nur am Gerät prüfbar) | Eine abgewiesene Ordnerwahl in Private Brain kann den Tresor der Akte nicht mehr lösen | Ungeprüft am Gerät | 2.28.106: meldet ihre Orte selbst | **nein** – ohne Gerät nicht sicher prüfbar | – |
| 11 | Fristen „erkannt → bitte bestätigen“ | – | – | – | Seit 2.28.106 | betrifft die Akte nicht (sie legt Fristen nur von Hand oder nach bestätigter KI-Karte an) | – |
| 12 | Backup im Backup, „nicht erreichbar“ rot, anderer Speicher ohne neues Passwort, Bedeutungssuche hybrid | – | – | – | 2.28.106 – dort von der Akte übernommen | schon da (die Akte war das Vorbild) | – |
| 13 | Doppelte Kennungen und Termine, gleicher Datenträger | – | – | – | ≤ 2.28.104 | schon da (bisheriger Pin) | – |
| 14 | Eingang = Bestand, Zurück-Knopf `aria-disabled`, Titel mit Zeilenwechsel | – | – | – | 2.28.104–2.28.107 | betrifft die Akte nicht bzw. nicht nachstellbar (Titel stehen einzeilig) | – |

**Zahl:** 14 Punkte · 8 gebaut (2 Kern-Nachzüge, 6 Korrekturen) · 2 bewusst nicht gebaut · 4 schon da oder betrifft nicht.

**Proben** (je Gegenprobe rot): `register-konflikt` 3, `kalender-aktualisieren` 3, `tresor-holen` 4, `akte-hallo` 18 (GEGEN=3), `rahmen` 36, `probe.cjs` 658/0;
alle übrigen grün (`akte-0926` 74, `leiste` 116, `copilot` 188, `einrichten` 48, Kalender-, Sicherungs- und Sprach-Proben, `test-native` 68, `kikern` 233). Am Gerät ungeprüft.
