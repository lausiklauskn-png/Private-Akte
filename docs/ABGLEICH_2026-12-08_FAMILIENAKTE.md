# Abgleich Familienakte → Private Akte (08.12.2026, Bausitzung H)

Auftrag: Klaus 08.12. über die Hauptsitzung der Familienakte – „in der Privatakte bestimmte Sachen nicht nachgezogen … Fehler benennen und suchen“.
Grundlage: Familienakte `f346b19` (2.28.104, bisheriger Pin) bis `ff7cf5b` (Steuermappe S1+S2, 2.28.108 in Arbeit), CLAUDE.md und Briefe dort.
Familienakte-PR #332 (Bausitzung E) war bei Abschluss dieser Liste noch nicht zusammengeführt – nicht enthalten.

Klasse: **a** = steckt im gemeinsamen Kern, den die Akte über den Klon nutzt · **b** = die Akte hat eine eigene Entsprechung · **c** = betrifft die Akte nicht.

| Fehler / Verbesserung | Familienakte | Kl. | Private Akte | Beleg (Ort · Probe) |
|---|---|---|---|---|
| Gleichzeitige Änderungen am Register scheitern („zwischenzeitlich geändert“) | 2.28.107 A, Nebenbefund Fund 9 | b | **steckte drin → behoben** | `src/tresor.ts` 12 Schreibwege (Art, Organizer-Übernahme, Akten/Personen, Beispielfamilie, Portemonnaie/Bank, KI fertig, Doppelte) jetzt in `registerErneut` (liest neu, schreibt noch einmal). Probe `tests/register-konflikt.cjs` 3 grün; Gegenprobe 15 von 20 Änderungen abgewiesen |
| Kalender holen bricht bei Konflikt ab | 2.28.107 A (`beiKonfliktErneut`) | a | **steckte drin → behoben** | Klon `familienakte` auf `ff7cf5b` nachgezogen (`tools/klon-nachziehen.mjs`) |
| Kalender holt ab Werk, sobald verbunden; Ende der Termine | 2.28.104/2.28.107 Fund 8 | a | behoben mit dem Nachzug | Klon `app/kalender-karte.tsx` |
| ⟳ am Kalender (neu im Klon) täte in der Akte nichts | 2.28.107 Fund 8 | a+b | **steckte drin → behoben** | `src/kalender-seite.tsx`: `aktualisiererSetzen` → `kalenderJetzt` des Klons, Meldung. Probe `tests/kalender-aktualisieren.cjs` 3 grün, Gegenprobe „stumm“ rot |
| Fragen „hier und im Kalender geändert“ erschienen in der Akte nie | 2.28.107 Fund 8 | a+b | **steckte drin → behoben** | `KalenderFragenHost` hängt jetzt an der Kalender-Seite der Akte (in der Familienakte an deren Startseite) |
| ⟳ hieß auch „neue Fassung laden“ | 2.28.107 (Wolke) | b | **steckte drin → behoben** | `index.html` `#pwa-neu` trägt die Wolke, Text „Neue Fassung laden“. Probe in `tests/probe.cjs` |
| Pro-Tresor: Tipp während des Holens blieb stumm, kein Nachsehen beim Zurückkehren | 2.28.107 Fund 7 | b | **steckte drin → behoben** | `app.js` `tresorEingangHolen`: „Holt gerade …“, `visibilitychange` (höchstens jede Minute, nie über einem Fenster). Probe `tests/tresor-holen.cjs` 4 grün, Gegenprobe 3 rot |
| Rückweg zur Mail nur auf dem Gerät – nach Backup/Gerätewechsel kein „Mail öffnen ›“ | 2.28.106 S12 (`mailHerkunft`) | b | **steckte drin → behoben** | `app.js` + `T().mailHerkunft` (Kern `dokumenteMailHerkunftSetzen`, `rueckwegAnker` des Klons). Probe `tests/akte-hallo.cjs` 18 grün, GEGEN=3 rot |
| Texte über den Rand / im Wort umgebrochen | 2.28.107 C (Rahmen-Probe) | b | **steckte drin → behoben** | Neue Probe `tests/rahmen.cjs` (Messung der Familienakte, 320–1280 px, 6 Ansichten). Fund: Kacheln im ⋯-Menü brachen „Spracherkennung“, „Portemonnaie“, „hineingeben“ im Wort → `lmPassen` (erst 11 px, dann kurzes Wort, zuletzt „…“). 31 grün; GEGEN=1/2 rot |
| Sortier-Kern 0.4.38 (Fundstelle der Frist-Wahl) | 2.28.106 | a | behoben mit dem Nachzug | Klon `datei-organizer` auf `d52bb30` (war für 0.9.42 vorgesehen) |
| Eigene Bereiche reisen mit dem Backup (`aktenBereiche`) | 2.28.106 S1 | a | kommt mit dem Nachzug | Die Akte führt eigene Bereiche als `category`; nichts zu tun |
| Fristen „erkannt → bestätigt“, erst dann in den Kalender | 2.28.106 S4 | c | betrifft nicht | Die Akte legt Fristen nur von Hand oder nach bestätigter KI-Karte an |
| Bedeutungssuche hybrid | 2.28.106 | c | schon da | Die Akte war das Vorbild (Sage `04_match.js`) |
| „Nicht erreichbar“ nicht rot · kein Backup im Backup · anderer Speicher ohne neues Passwort | 2.28.106 | c | schon da | Vorbild war die Akte 0.9.39 (`letzteLesen`, `istBackupOrdner`, `kopie.umziehen`) |
| Kennungen doppelt, Termine doppelt, gleicher Datenträger | ≤ 2.28.104 | a | schon da | im bisherigen Pin |
| Eingang = Bestand der Akte | 2.28.104 | c | betrifft nicht | Eingang der Akte = `hatBereich` |
| Zurück-Knopf `aria-disabled` | 2.28.106 | c | betrifft nicht | Zurück steht nur, wenn es einen Schritt gibt |
| Titel mit Zeilenwechsel | 2.28.107 | b | nicht nachgestellt | Titel stehen als HTML, „\n“ fällt zusammen; die Rahmen-Probe meldet harte Zeilenwechsel |
| Kalender holt auch, wenn der Kalender nicht offen ist | 2.28.107 Fund 8 | b | **Frage an Klaus** | Die Akte holt nur bei offenem Kalender-Rahmen; die Glocke läuft unsichtbar mit, holt aber nicht (zwei Fenster, die zugleich abgleichen, stören sich). Holen auch im Hintergrund? |
| Orte der Freigaben selbst melden (Android) | 2.28.106 | b | offen (klein) | `PaTresorPlugin.orte` meldet nur über `akte-hallo` an Private Brain; erst nach dem ersten Öffnen von Private Brain geschützt. Nur am Gerät prüfbar |

**Zahl:** 20 Punkte geprüft · 8 steckten drin und sind behoben (dazu 2 Kern-Nachzüge) · 1 Frage an Klaus · 1 kleiner offener Punkt (Android) · der Rest schon da oder betrifft nicht.

Alle bisherigen Proben nach dem Nachzug grün: `probe.cjs` 656/0, `akte-0926` 74, `leiste` 116, `copilot` 188, `einrichten` 48, `kopie-meldung` 24,
`sicherung-0939` 18, `ein-arbeitsplatz` 18, Kalender-Proben, `akte-hallo`, `doppelte`, `eingang-bereich`, `handy-dicht`, Sprach-Proben. Am Gerät ungeprüft.
