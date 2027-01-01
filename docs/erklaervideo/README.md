# Erklärvideo Private Akte Pro

Klaus (2027-01-01, über HS-VIDEO): *„ähnlich wie Private Brain … Privatakte und Familienakte einmal als Video gestaltet. Genau mit
derselben Art und Weise, mit dem Finger, mit dem Erklären … Und am Anfang die Sequenz, was kann dieses Tool? … Dass wenn ich auf
Stopp drücke, genügend Zeit habe zum Stopp drücken, dann kann ich sehen, was diese App kann.“*

**Stand: Entwurf, nicht freigegeben.** Gedreht mit Private Akte Pro **0.9.86** (die veröffentlichte Fassung, Stand `main`).
Vorbild: `Workflow-PDF-Pro/docs/erklaervideo` und `Privat-Brain-Pro/docs/handbuchvideo` (Sitzung V2).

## Der Film

- **Anfang:** Titel, dann die Tafel „Was kann die Private Akte?“ mit sieben Punkten. Die Punkte kommen einzeln, danach steht
  die Tafel 9,4 s ganz still (zum Anhalten und Lesen).
- **Die sieben Punkte sind die Kapitel:** 1 Alles an einem Ort · 2 Ablegen und Finden · 3 Akten ordnen sich selbst ·
  4 Lesen und Markieren · 5 Portemonnaie · 6 Kalender und Fristen · 7 Sicher auf deinem Gerät.
- Jedes Kapitel beginnt mit einer Karte (Nummer, Titel, eine Zeile). Danach die echte App auf der Bühne: die Hand tippt echte
  Knöpfe, unten steht in einem Satz, was geschieht, links das Kapitel. An 13 Stellen fährt das Bild heran, damit die
  Schrift auch klein lesbar bleibt.
- **Länge 5:19**, 1920×1080, 30 Bilder/s, 43 Tipps. Die Fassung steht im Bild (Titel, Tafel, Kopf der App).

| Fassung | Datei | Größe | Bild | Ton |
| --- | --- | --- | --- | --- |
| 1080p | `private-akte-erklaervideo-1080p.mp4` | 21,0 MB | 1920×1080, Level 4.0, 400 kbit/s | AAC 118 kbit/s |
| 720p | `private-akte-erklaervideo-720p.mp4` | 13,9 MB | 1280×720, Level 3.1, 243 kbit/s | AAC 98 kbit/s |
| 480p | `private-akte-erklaervideo-480p.mp4` | 9,3 MB | 854×480, Level 3.1, 143 kbit/s | AAC 81 kbit/s |

Zusammen 44,2 MB. Auf der Videoseite (Depot `family-projekt.de-video`) liegen sie als `private-akte-erklaervideo-entwurf`
(720p), `…-entwurf-1080p` und `…-entwurf-480p`.

Alle: H.264 High, yuv420p, `+faststart`, AAC 48 kHz Stereo, Farben BT.709.

**Kapitel:** [`kapitel.json`](kapitel.json), im Format der Videoseite (`tools/video-aufnehmen.mjs --kapitel`): je Kapitel
`{ id, t, titel }`. Zehn Einträge: Titel · Überblick (die Tafel) · die sieben Kapitel · Schluss. `t` ist die Sekunde, in der
das Schild des Kapitels ganz dasteht; an jeder dieser Stellen liegt ein Schlüsselbild. Die Kennungen (`ueberblick`, `ein-ort`,
`ablegen`, `akten`, `lesen`, `portemonnaie`, `kalender`, `sicher` …) bleiben bei einem Neuschnitt gleich, damit Sprungadressen
weiter stimmen.

## Neu bauen

```bash
npm ci                                            # im Depot (esbuild für das Web-Paket)
node docs/erklaervideo/beispiel-bauen.mjs         # erfundene Briefe und ein Bon → _roh/beispiel/
node docs/erklaervideo/aufnahme.mjs               # baut das Pro-Paket nach _roh/www/ (einmal) und dreht → _roh/quer/
node docs/erklaervideo/schnitt.mjs quer           # Musik, Tipp-Geräusche, drei Fassungen, kapitel.json
node docs/erklaervideo/pruefen.mjs quer --fassung=720   # Standbilder alle 3 s, Kapitelbilder, Messwerte
```

`aufnahme.mjs --dev` fährt das Drehbuch schnell durch und legt nur Standbilder ab (`_roh/dev/`), `--nur=akten,lesen` dreht
einzelne Szenen. Gebraucht werden Node, Playwright mit Chromium und ffmpeg (libx264, aac); `_roh/` liegt nicht im Depot.

| Datei | Aufgabe |
| --- | --- |
| `buehne.html` | die Bühne: App im Tablet, Hand, Erklärband, Kapitelzeile, Karten, Tafel, Kamera |
| `drehbuch.mjs` | die Punkte der Tafel, die Vorbereitung (erfundene Akte) und alle Szenen |
| `aufnahme.mjs` | startet App und Bühne, stellt das Nötige, nimmt Bild für Bild mit Zeitstempel auf |
| `beispiel-bauen.mjs` | 15 erfundene Briefe (PDF) und ein Kassenbon als Handyfoto |
| `film.mjs` | Angaben zu diesem Film: Kennung der Dateien, Tonart der Musik (die übrigen Werkzeuge sind für jede App gleich) |
| `zeiten.mjs`, `ton.mjs` | Zeitrechnung und kleine Ton-Werkzeuge (WAV, Tipp-Geräusch) |
| `musik.mjs` | die Musik, ganz aus Code, auf die Kapitel getaktet |
| `schnitt.mjs` | Film aus den Bildern, Ton dazu, drei Fassungen, Kapitelliste |
| `pruefen.mjs` | Standbild-Bögen und Messwerte am fertigen Film |
| `server.mjs`, `hand-*.png` | aus `Workflow-PDF-Pro/docs/erklaervideo` (Server leicht angepasst, Hand unverändert) |

## Was echt ist und was gestellt

Echt: die App selbst (das Pro-Paket aus `tools/native/web-paket.mjs`, wie es in der Windows-App läuft), jeder Tipp ein echter
Mausklick, Lesen der PDFs und die Texterkennung am Bon, Suche, Akten, Markieren, Portemonnaie, Kalender, Sicherung
(verschlüsselt, mit Notfallschlüssel), Maske des Co-Piloten.

Gestellt, damit es im Browser dieser Sitzung läuft:

- **Alle Daten sind erfunden** (`beispiel-bauen.mjs`, `VORHER` im Drehbuch): Anna Beispiel, Musterweg 7, 12345 Musterstadt,
  erfundene Firmen. Vor dem Dreh werden 14 Briefe abgelegt, vier Termine und ein Monat Portemonnaie eingetragen.
- **Die Uhr der App** steht auf dem 14.01.2027, 10:12 Uhr, damit Fristen und „morgen“ im Film stimmen.
- **Der Speicher für die Sicherung** ist ein Ordner im Browser, der „SD-Karte“ heißt. Die Sicherung selbst läuft echt.
  Der gezeigte Notfallschlüssel gehört zu dieser Wegwerf-Sicherung.
- **Dateiwahl und Kamera:** die Datei kommt ohne das Fenster des Systems; „Bon fotografieren“ bekommt ein fertiges Foto.
- Der Co-Pilot ✦ und das Mikrofon der Kalender-Notiz sind im Rahmen der Bühne sonst aus; zwei Zeilen heben das auf
  (`copilot.js`, `sprache.js`, nur im ausgelieferten Text der Aufnahme, keine Datei wird geändert).
- Hinweisblasen (Tooltips) sind aus. Nichts geht ins Netz: jede fremde Adresse wird abgewiesen.

Nicht gezeigt, weil es hier nicht echt ginge: Pro-Tresor, Android-Teile (Mitteilungen der Bank, Gerätekalender, Updates),
Abgleich über den Server, Suche nach Bedeutung (das Sprachmodell lässt sich hier nicht laden), Sprechen, Postfach.

## Musik

Die Musik der Vorbilder liegt in keinem Depot. Auf die Frage an V2, was sauber vorliegt, kam in der gesetzten Zeit keine
Antwort; nach Auftrag ist dann eigene Musik per Code gesetzt (`musik.mjs`): ruhig, C-Dur, rund 106 Schläge/min, gezupfte
Saiten, Holz- und Glockenstäbe, Fläche, Bass, leise Trommel und Rassel. Sie ist auf den Film geschnitten: zu jedem Punkt der
Tafel ein Glockenton, jedes Kapitel beginnt auf einem Taktanfang, zum Schluss klingt ein Akkord aus. Keine fremden
Aufnahmen, keine fremden Rechte. Lautheit −18,7 LUFS, Spitze höchstens −0,9 dBFS.

⚠ **Die Musik ist nur gemessen, nicht angehört** (Stimmung der Saiten, Pegel je Stimme, Lautheit, Spektrum). Ob sie gefällt,
muss Klaus hören. Eine ausgesuchte Musikdatei lässt sich stattdessen unterlegen; dafür ist in `schnitt.mjs` nur die Stelle
`baueMusik` zu tauschen.

## Größen

Auf der Videoseite ist wenig Platz. Darum: feste Güte je Fassung (crf 24 · 23,5 · 24), und während einer Kamerafahrt (1,1 s, jedes
Bild ganz neu) die halbe Datenrate (`FAHRT_SPAREN`, x264-Zonen aus den Marken `zoom:…`). Gemessen an einer früheren Aufnahme:
die Fahrten brauchten sonst fast die Hälfte aller Daten. Am stehenden Bild ist im Ausschnitt kein Unterschied zu sehen
(crf 21 gegen 25 verglichen).

## Geprüft und nicht geprüft

Geprüft am fertigen Film (`pruefen.mjs`, Standbilder alle 3 s angesehen): Länge und Format jeder Fassung (H.264 High, Level, yuv420p,
30 Bilder/s) · keine schwarzen Bilder · kein stiller Ton, Ton bis zum Ende · Lautheit −18,7 LUFS, Spitze höchstens −0,9 dBFS ·
die Tafel steht 9,4 s still · jede der zehn Kapitelsekunden landet auf dem fertigen Schild (Titel, Tafel, Kapitelkarte, Schlusskarte) und auf einem Schlüsselbild · die Hand
trifft die Knöpfe · die Oberfläche ist 0.9.86 · in 480p sind Tafel, Karten, Erklärband und die herangezoomten Stellen gut
lesbar; die kleinste Schrift der App in der Gesamtansicht ist in 480p nicht mehr lesbar (dafür die Zoom-Stellen).

Nicht geprüft: auf einem echten Tablet oder Handy angesehen · die Musik angehört · am Gerät, ob die gezeigten Wege dort
genauso aussehen (gedreht ist das Pro-Paket im Browser, nicht die installierte App).

## Beim Drehen gefunden

- Nichts, was wie ein Fehler der App aussah. Ablegen, Lesen, Suche, Akten, Markieren, Bon, Frage ans Portemonnaie,
  Notiz mit Tag und Uhrzeit, Sicherung und Maske liefen mit erfundenen Daten so, wie die App es beschreibt.
- Der Bon (erfundenes Handyfoto, neun Artikel, 22,07 €) wurde in rund 4 s gelesen: Laden, Betrag, Zahlart und alle neun
  Artikel stimmten, auch „Äpfel“.
- Steht am Ende das Bild still (Schlusskarte), schickt der Screencast kein Bild mehr. `aufnahme.mjs` hält darum jetzt das
  echte Ende fest (`ende` in `zeiten.json`). Dieser Film ist davor gedreht: er endet mit dem letzten gelieferten Bild, die
  Schlusskarte steht 4,8 s.
- Für Drehbücher: die App zeichnet `main` oft neu. Eigene Marken an Elementen gehen dabei verloren; das Drehbuch greift
  darum nur über die festen `data-…`-Angaben der App zu.
