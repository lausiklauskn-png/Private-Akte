# Erklärvideo Private Akte Pro

Klaus (2027-01-01, über HS-VIDEO): *„ähnlich wie Private Brain … Privatakte und Familienakte einmal als Video gestaltet. Genau mit
derselben Art und Weise, mit dem Finger, mit dem Erklären … Und am Anfang die Sequenz, was kann dieses Tool? … Dass wenn ich auf
Stopp drücke, genügend Zeit habe zum Stopp drücken, dann kann ich sehen, was diese App kann.“*

**Stand: Entwurf, zweite Fassung, nicht freigegeben.** Gedreht mit Private Akte Pro **0.9.87** (veröffentlicht am 01.01.2027,
Stand `main`). Vorbild: `Workflow-PDF-Pro/docs/erklaervideo` (Sitzung V2). Vorschaubild: [`vorschau.jpg`](vorschau.jpg).

## Der Film

- **Anfang:** Titel, dann die Frage „Was kann die Private Akte?“ mit sieben Punkten. Jeder Punkt steht groß und allein
  (Zeichen, ein Wort, eine Zeile, gut 3 s). Danach stehen alle sieben zusammen 8 s still, zum Anhalten.
- **Zehn Kapitel, jedes für sich verständlich** (Klaus: „in Segmente aufteilen“). Jedes beginnt mit einem Schild (Zeichen,
  Titel, eine Zeile) und auf der Startseite der App. Kein Satz braucht das Kapitel davor.
- Danach die echte App auf der Bühne: die Hand tippt echte Knöpfe, unten steht in einem Satz, was geschieht, links das
  Kapitel. An 19 Stellen fährt das Bild heran, damit die Schrift auch klein lesbar bleibt.
- **Länge 7:22**, 1920×1080, 30 Bilder/s, 58 Tipps. Die Fassung steht im Kopf der App, nicht mehr auf den Karten.

| Kennung | Kapitel | ab Sekunde | Seite der App |
| --- | --- | --- | --- |
| `titel` | Titel | 0 | – (Titelkarte) |
| `ueberblick` | Überblick | 3,7 | – (sieben Punkte, dann alle zusammen) |
| `ein-ort` | Alles an einem Ort | 34,6 | Startseite: Aktenschrank, Bereiche, Baum |
| `ablegen` | Ablegen | 61,4 | Importieren › Datei in die Akte legen |
| `finden` | Finden | 88,7 | Suchfeld der Startseite: Vorschläge, Sprechen, Treffer, Suche nach Bedeutung |
| `akten` | Akten ordnen sich selbst | 151,9 | Akten: Person › Gruppe › Firma, Steckbrief |
| `lesen` | Lesen und Markieren | 178,6 | Dokumentansicht: suchen, markieren, Fassung |
| `portemonnaie` | Portemonnaie | 225,3 | Portemonnaie: Übersicht, Bon, Einkäufe, Frage |
| `kalender` | Kalender und Fristen | 266,3 | Kalender: Notiz mit Erinnerung, Monat; Glocke der Akte |
| `postfach` | Postfach | 313,1 | E-Mails (Private Brain im Rahmen, nur Android-App): Mail lesen, Anhang in die Akte |
| `sicher` | Sicher auf deinem Gerät | 371,7 | Tresor & Sicherung: Passwort, Notfallschlüssel |
| `co-pilot` | Co-Pilot | 409,7 | Mit KI arbeiten: Kopieren und einfügen, Maske |
| `schluss` | Schluss | 436,8 | – (Schlusskarte) |

Dieselbe Liste für die Videoseite: [`kapitel.json`](kapitel.json) (`tools/video-aufnehmen.mjs --kapitel`, je Kapitel
`{ id, t, titel }`). `t` ist die Sekunde, in der das Schild ganz dasteht; 0,2 s davor liegt jeweils ein Schlüsselbild.
Die Kennungen bleiben bei einem Neuschnitt gleich, damit Sprungadressen weiter stimmen. Gegenüber der ersten Fassung sind
`finden`, `postfach` und `co-pilot` dazugekommen, keine ist weggefallen.

| Fassung | Datei | Größe | Bild | Ton |
| --- | --- | --- | --- | --- |
| 1080p | `private-akte-erklaervideo-1080p.mp4` | 27,7 MB | 1920×1080, Level 4.0, 379 kbit/s | AAC 114 kbit/s |
| 720p | `private-akte-erklaervideo-720p.mp4` | 22,1 MB | 1280×720, Level 3.1, 294 kbit/s | AAC 97 kbit/s |
| 480p | `private-akte-erklaervideo-480p.mp4` | 14,0 MB | 854×480, Level 3.1, 157 kbit/s | AAC 89 kbit/s |

Zusammen 63,8 MB. Auf der Videoseite (Depot `family-projekt.de-video`) liegen sie als `private-akte-erklaervideo-entwurf`
(720p, die Fassung, die zuerst gezeigt wird), `…-entwurf-1080p` und `…-entwurf-480p`.

Alle: H.264 High, yuv420p, `+faststart`, AAC 48 kHz Stereo, Farben BT.709.

## Neu bauen

```bash
npm ci                                            # im Depot (esbuild für das Web-Paket)
node docs/erklaervideo/beispiel-bauen.mjs         # erfundene Briefe und ein Bon → _roh/beispiel/
node docs/erklaervideo/modell-holen.mjs           # Sprachmodell und Bibliothek → _roh/modell/ (155 MB, gegen die Pins geprüft)
# Postfach: die App-Seite von Private Brain Pro, wie sie in der Android-App steckt (braucht Node 24 und das Video-Depot):
PB_FILM_SOURCE=<Pfad zu family-projekt.de-video> NODE_USE_ENV_PROXY=1 node tools/native/brain-web.mjs docs/erklaervideo/_roh/postfach
node docs/erklaervideo/aufnahme.mjs --bau         # baut das Pro-Paket nach _roh/www/ und dreht → _roh/quer/
MUSIK_ORDNER=<Ordner mit A.mp3 und W.mp3> node docs/erklaervideo/schnitt.mjs quer   # Musik, Tipp-Geräusche, drei Fassungen, kapitel.json
node docs/erklaervideo/pruefen.mjs quer --fassung=720 --alle=4   # Standbilder alle 4 s, Kapitelbilder, Messwerte
```

`aufnahme.mjs --dev` fährt das Drehbuch schnell durch und legt nur Standbilder ab (`_roh/dev/`), `--nur=finden,post` dreht
einzelne Szenen. Liegen Modell oder Postfach woanders: `MODELL=<Ordner>`, `POSTFACH=<Ordner mit index.html>`. Fehlt das
Postfach, lässt die Aufnahme das Kapitel aus; ohne Modell endet das Kapitel „Finden“ nach den Treffern. `schnitt.mjs --nur-ton` lässt das Bild, wie es ist, und legt nur den Ton neu hinein.
Gebraucht werden Node, Playwright mit Chromium und ffmpeg (libx264, aac); `_roh/` liegt nicht im Depot.

| Datei | Aufgabe |
| --- | --- |
| `buehne.html` | die Bühne: App im Tablet, Hand, Erklärband, Kapitelzeile, Karten, Eröffnung, Kamera |
| `drehbuch.mjs` | die sieben Punkte, die Kapitelschilder, die Vorbereitung (erfundene Akte) und alle Szenen |
| `aufnahme.mjs` | startet App und Bühne, stellt das Nötige, nimmt Bild für Bild mit Zeitstempel auf |
| `beispiel-bauen.mjs` | 16 erfundene Briefe (PDF) und ein Kassenbon als Handyfoto |
| `modell-holen.mjs` | holt die echten Dateien des Sprachmodells vorab und prüft sie gegen die Pins der App |
| `postfach.mjs` | das gestellte Gerät für das Postfach: zwei erfundene Konten, erfundene Mails, ein Anhang |
| `film.mjs` | Angaben zu diesem Film: Kennung der Dateien, Kamerafahrt, Güte je Fassung, Musikplan |
| `zeiten.mjs`, `ton.mjs`, `stuecke.mjs` | Zeitrechnung, kleine Ton-Werkzeuge, Musik aus fertigen Stücken |
| `schnitt.mjs` | Film aus den Bildern, Ton dazu, drei Fassungen, Kapitelliste |
| `pruefen.mjs` | Standbild-Bögen und Messwerte am fertigen Film |
| `server.mjs`, `hand-*.png` | aus `Workflow-PDF-Pro/docs/erklaervideo` (Server angepasst, Hand unverändert) |

`buehne.html`, `zeiten.mjs`, `ton.mjs`, `stuecke.mjs`, `schnitt.mjs`, `pruefen.mjs` und `server.mjs` sind Byte für Byte
dieselben wie beim Erklärvideo der Familienakte.

## Was echt ist und was gestellt

Echt: die App selbst (das Pro-Paket aus `tools/native/web-paket.mjs`, wie es in der Windows-App läuft), jeder Tipp ein echter
Mausklick, Lesen der PDFs und die Texterkennung am Bon, Suche mit Vorschlägen, Rechnen der Suche nach Bedeutung, Akten,
Markieren, Portemonnaie, Kalender, Sicherung (verschlüsselt, mit Notfallschlüssel), Maske des Co-Piloten, die Übergabe des
Mail-Anhangs in die Akte.

Gestellt, damit es im Browser dieser Sitzung läuft:

- **Alle Daten sind erfunden** (`beispiel-bauen.mjs`, `VORHER` im Drehbuch, `postfach.mjs`): Anna Beispiel, Musterweg 7,
  12345 Musterstadt, erfundene Firmen, alle Mail-Adressen auf `example.invalid`. Vor dem Dreh werden 14 Briefe abgelegt,
  vier Termine und ein Monat Portemonnaie eingetragen.
- **Die Uhr der App** steht auf dem 14.01.2027, 10:12 Uhr, damit Fristen und „morgen“ im Film stimmen.
- **Suche nach Bedeutung: nur das Laden ist nachgestellt, gerechnet wird echt.** Der Aufnahme-Browser hat kein Netz, und
  aus dieser Umgebung sind jsDelivr und unpkg gesperrt (von dort holt die App ihre Rechen-Bibliothek). Darum liegen die
  echten Dateien vorab hier (`modell-holen.mjs`: das Modell `Xenova/multilingual-e5-small` von family-projekt.de, die
  Bibliothek `@xenova/transformers` 2.17.2 aus dem npm-Paket; jede Datei stimmt mit den Prüfsummen der App überein). Im Film
  fragt die App wie immer ihre Adressen an und bekommt diese Dateien von der Kopie, die große Datei mit 24 MB je Sekunde,
  damit der Ladebalken zu sehen ist. Prüfen, Ablegen im Browser, Lesen der Unterlagen und die Suche selbst laufen echt;
  die Nähe „0,40“ am Treffer hat die App gerechnet.
- **Zwei Wartezeiten sind gekürzt** (Schnitte in `zeiten.json`): vom Laden des Sprachmodells fehlen die letzten 6,2 s
  (siehe „Beim Drehen gefunden“), vom ersten Lesen aller Unterlagen 2,7 s von rund 7 s.
- **Sprechen:** der Browser hat hier keine Spracherkennung und kein Mikrofon. Was „gesprochen“ wird, gibt das Drehbuch vor
  (`S.sag`); Mikrofon-Knopf, Mitschreiben und Vorschläge der App sind echt.
- **Postfach:** die Seite ist die echte App-Seite von Private Brain Pro 1.0.87 aus der Android-App, im Rahmen der Akte.
  Das Gerät dahinter ist gestellt (`postfach.mjs`): zwei erfundene Konten, zwölf erfundene Mails (neun im gezeigten
  Postfach), eine mit PDF-Anhang; auch die Zahlen an den Ordnern sind erfunden. Es wird keine Mail geholt und keine gesendet. „An Private Akte teilen“ läuft echt: der Anhang liegt danach in der Akte.
  Der Film sagt dazu „in der Android-App“: unter Windows und im Browser gibt es dieses Postfach so nicht.
- **Der Speicher für die Sicherung** ist ein Ordner im Browser, der „SD-Karte“ heißt. Die Sicherung selbst läuft echt.
  Der gezeigte Notfallschlüssel und das Passwort gehören zu dieser Wegwerf-Sicherung.
- **Dateiwahl und Kamera:** die Datei kommt ohne das Fenster des Systems; „Bon fotografieren“ bekommt ein fertiges Foto.
- Der Co-Pilot ✦ und das Mikrofon der Kalender-Notiz sind im Rahmen der Bühne sonst aus; zwei Zeilen heben das auf
  (`copilot.js`, `sprache.js`, nur im ausgelieferten Text der Aufnahme, keine Datei wird geändert).
- Hinweisblasen (Tooltips) sind aus. Nichts geht ins Netz: jede fremde Adresse wird abgewiesen.

Nicht gezeigt: „Geräte verbinden“ mit QR-Code (kommt erst mit 0.9.88, die war beim Dreh nicht veröffentlicht) · Abgleich
über den Server, Einkaufsliste mit dem Rezeptbuch · Pro-Tresor, Mitteilungen der Bank, Gerätekalender, Updates (brauchen
das Gerät) · Stapel prüfen, Datei-Organizer, Scanner und Workflow PDF, Steuermappe, „Monat übergeben“ (eigene Themen, der
Film ist schon lang).

## Musik

Zwei fertige Stücke, A und W, erzeugt mit Higgsfield und von Klaus bezahlt. **Die Dateien liegen in keinem Depot**; der
Schnitt bekommt ihren Ordner über `MUSIK_ORDNER`. Die eigene Musik aus Code (erste Fassung) ist weg.

Aufbau nach Klaus: erst A, in der Mitte W, am Ende wieder A bis zu seinem Schluss; Wechsel an Kapitelschildern, nie zwei
Stücke übereinander, kein Loch. Der Plan steht in `film.mjs`:

| Teil | Stück | im Film | Wechsel |
| --- | --- | --- | --- |
| 1 | A vom Anfang | 0 bis 153,7 s | blendet am Schild „Akten“ aus |
| 2 | W ab 24,6 s bis zu seinem letzten Schlag | 153,6 bis 315 s | setzt am Schild „Akten“ ein |
| 3 | A ab Takt 44 bis zum Schlussakkord | ab 315,8 s | setzt ein, wenn das Schild „Postfach“ aufgeht |

Der Schlussakkord von A fällt auf die Schlusskarte (435,8 s). Vor seinem Schluss macht A drei Takte Pause; zwei davon sind
herausgenommen (beim Film der Familienakte einer), es bleibt ein Takt Ausklang (2,2 s, davon 0,5 s unter −40 dB).
Jedes Stück ist für sich auf −17,5 LUFS gebracht. Tipp-Geräusche liegen mit 0,9 darüber. Die Spuren liegen nach dem
Schnitt einzeln in `_roh/quer/`: `musik.wav`, `klicks.wav`, `ton.wav`.

Gemessen: ganz −17,4 LUFS, Spanne 1,8 LU, Spitze im Film höchstens −1,6 dBFS. Rund 52 s von A sind zweimal zu hören (im
ersten und im dritten Teil), anders reicht die Musik für 7:22 nicht.

⚠ **Die Musik ist nur gemessen, nicht angehört** (Pegel je Teil, Übergänge in 0,2-s-Fenstern, Lautheit). Ob die Wechsel
gut klingen, muss Klaus hören.

## Schärfe und Größen

Gemessen an der ersten Fassung und an einem kurzen Stück mit Kamerafahrt (zehn Sekunden, fünf Einstellungen):

- **Stehende Bilder sind scharf**, auch herangezoomt: im Ausschnitt 1:1 ist zwischen dem aufgenommenen Bild und dem Film
  kein Unterschied zu sehen (Ähnlichkeit SSIM 0,993 bis 0,996 je nach Fassung). Nach einer Kamerafahrt steht das Bild
  nach 0,2 bis 0,3 s scharf.
- Weich ist das Bild **während** der Kamerafahrt (der Browser vergrößert dabei das alte Bild), und die kleinen Fassungen
  wirken weich, wenn das Gerät sie groß zieht. Die Videoseite zeigt zuerst 720p.
- Darum in dieser Fassung: Kamerafahrt 0,9 s statt 1,1 s · 720p mit besserer Güte (crf 22 statt 23,5), 480p crf 23,5
  statt 24 · beide kleinen Fassungen nach dem Verkleinern leicht nachgeschärft (`unsharp` 0,4) · 1080p unverändert crf 24.
  Während der Fahrt spart der Schnitt stärker (0,4 der Datenrate, x264-Zonen aus den Marken `zoom:…`).
- Die Fahrten kosten trotzdem rund 41 % aller Bilddaten (38 Fahrten, in 1080p je rund 150 kB, dazu rund 80 kB für das
  erste scharfe Bild danach).
- In der Gesamtansicht ist die Schrift der App klein (Großbuchstaben rund 12 px in 1080p, 8 px in 720p); in 480p ist sie
  dort nicht mehr lesbar. Dafür sind die 19 herangezoomten Stellen da.

Zwei Standbilder zur Probe (gemessen am aufgenommenen Bild, 1920×1080; die Fassungen 720p und 480p entsprechend kleiner):

1. Bei 2:26 (herangezoomt): Suchfeld mit der Frage „Was hat die Zahnbehandlung gekostet?“, darunter „Passt vielleicht dem
   Sinn nach“ und der Treffer „Rechnung · Zahnarztpraxis Dr. Hell · 16.12.2026“ mit der Marke „dem Sinn nach · 0,40“.
   Fließtext der App: Großbuchstaben 20 px hoch (13 px in 720p, 9 px in 480p), Kanten 1 bis 2 px breit, keine Klötzchen.
2. Bei 0:29 (Übersicht): „Was kann die Private Akte?“ und sieben Kacheln mit Zeichen und Wort. Wörter der Kacheln:
   Großbuchstaben 32 px hoch (21 px in 720p, 14 px in 480p).

## Geprüft und nicht geprüft

Geprüft am fertigen Film (`pruefen.mjs`, Standbilder alle 4 s angesehen, 720p): Länge und Format jeder Fassung (H.264 High,
Level, yuv420p, 30 Bilder/s) · keine schwarzen Bilder · keine stille Stelle im Ton (unter −50 dB ab 0,7 s), Ton bis zum Ende ·
Lautheit −17,4 LUFS · die Übersicht mit allen sieben Punkten steht 8,1 s still · jede der 13 Kapitelsekunden landet auf dem
fertigen Schild · die Hand trifft die Knöpfe · die Oberfläche ist 0.9.87 · beim Tausch nur des
Tons bleibt die Bildspur Bit für Bit gleich.

Nicht geprüft: auf einem echten Tablet oder Handy angesehen · die Musik angehört · am Gerät, ob die gezeigten Wege dort
genauso aussehen (gedreht ist das Pro-Paket im Browser, nicht die installierte App) · das Postfach mit einem echten Konto ·
das Laden des Sprachmodells aus dem Netz.

## Beim Drehen gefunden

- **Ladeanzeige des Sprachmodells zählt über ihre Gesamtangabe hinaus:** am Ende steht „151 MB von rund 139 MB“ da, rund
  sechs Sekunden lang, bis alle Dateien geprüft sind. Ursache (am Code gelesen, `klone/familienakte`): für das kleine
  Modell stehen in `meaning-models.json` keine Größen, `app.js` nimmt 139 MB an; geladen werden mit der Bibliothek 155 MB.
  Die App selbst ist nicht geändert. Im Film ist dieses Stück herausgeschnitten.
- **Postfach bei 1024 × 640:** die Beschriftung „Ordner einklappen“ ragt unten links abgeschnitten ins Bild. Beim Öffnen
  zeigt der Rahmen rund eine Sekunde lang erst die Suchseite von Private Brain, dann das Postfach.
- Sonst nichts, was wie ein Fehler der App aussah. Ablegen, Lesen, Suche, Akten, Markieren, Bon, Frage ans Portemonnaie,
  Notiz mit Tag und Uhrzeit, Sicherung und Maske liefen mit erfundenen Daten so, wie die App es beschreibt.
- Die Suche nach Bedeutung brauchte hier für das erste Lesen von 15 Unterlagen rund 7 s, danach kam jede Antwort sofort.
  Gemessene Nähe zu erfundenen Fragen: „Was hat die Zahnbehandlung gekostet?“ 0,39 bis 0,48 · „Wie viel Strom habe ich
  verbraucht?“ 0,34 · „Wie hoch ist meine Miete?“ 0,28. Zu „Was kostet mein Wagen?“ kam kein Treffer über der Grenze 0,2.
  Mit `FRAGEN="…|…" node docs/erklaervideo/aufnahme.mjs --dev --nur=sinnprobe` lassen sich Fragen vorab messen.
- Der Bon (erfundenes Handyfoto, neun Artikel, 22,07 €) wurde in rund 4 s gelesen: Laden, Betrag, Zahlart und alle neun
  Artikel stimmten.
- Für Drehbücher: der Screencast schickt nur Bilder, wenn sich etwas ändert. Ein Schnitt in der Zeit (`auslassen`) lässt
  die Bilder dazwischen weg; bis zum nächsten Bild steht das letzte Bild vor dem Schnitt.
- Für Drehbücher: die App zeichnet `main` oft neu. Eigene Marken an Elementen gehen dabei verloren; das Drehbuch greift
  darum nur über die festen `data-…`-Angaben der App zu (im Postfach über den sichtbaren Text, `markiere`).
