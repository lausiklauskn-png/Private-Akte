# CLAUDE.md — Datei-Organizer

Diese Datei liest jede Sitzung zuerst.

## Was das ist

Prüf- und Sortierwerkzeug neben Auslieferungsprüfer und Sende-Prüfer (Eingangskontrolle). Dateien von Scanner, Kamera, E-Mail
oder Altbestand kommen in **einen** Ordner; der Organizer sortiert sie Klick für Klick feiner (Siebe: Art → Kopf → Kategorie und
Nummern → Absender → Inhalt) und zeigt sie als Baum nach vielen Gesichtspunkten. Zuerst für die Familienakte gemacht: der Ordner
wird dort nur übernommen und automatisch zugeordnet (`organizer-index.json`). Plan und alle Entscheidungen: `docs/PLAN.md`.

**Nächste Sitzung (Klaus 30.11.): [Sammlung](docs/BRIEF_SITZUNG_2026-12-01_SAMMLUNG.md).** 0.4.38 ist veröffentlicht (07.12., Nachweis `docs/VEROEFFENTLICHUNG-0.4.38.json`); 0.4.39 ist veröffentlicht (09.12., Nachweis `docs/VEROEFFENTLICHUNG-0.4.39.json`); **0.4.41 ist veröffentlicht** (10.12., Code 81, Vorrat v62, Nachweis `docs/VEROEFFENTLICHUNG-0.4.41.json`, enthält 0.4.40, das nie einzeln ausgegeben wurde); 0.4.42 kam nur mit der FA (2.28.119/2.28.120); **0.4.44 ist veröffentlicht** (19.12., Code 84, von main da998f5, Android, Windows (Release `v0.4.44`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.44.json`, enthält 0.4.43 und alle Stände bis 2.28.127 – nicht erneut ausgeben); **0.4.45 ist veröffentlicht – nur Android** (19.12., Code 85, von main f2fa959, Release `v0.4.45`, Nachweis `docs/VEROEFFENTLICHUNG-0.4.45.json`; Windows bewusst ausgelassen) – nicht erneut ausgeben; **0.4.46 ist veröffentlicht** (19.12., Code 86, von main b71ac8a, Android, Windows (Release `v0.4.46`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.46.json`) – nicht erneut ausgeben; **0.4.47 ist veröffentlicht** (20.12., Code 87, von main cd85255, Android, Windows (Release `v0.4.47`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.47.json`) – nicht erneut ausgeben; **0.4.48 ist veröffentlicht** (20.12., Code 88, von main ece7a3b, Android, Windows (Release `v0.4.48`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.48.json`) – nicht erneut ausgeben; **0.4.49 ist veröffentlicht** (21.12., Code 89, von main 5957698, Android, Windows (Release `v0.4.49`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.49.json`) – nicht erneut ausgeben; **0.4.50 ist veröffentlicht** (22.12., Code 90, von main a556682, Android, Windows (Release `v0.4.50`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.50.json`) – nicht erneut ausgeben; **0.4.51 ist veröffentlicht** (22.12., Code 91, von main a7eaa13, Android, Windows (Release `v0.4.51`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.51.json`) – nicht erneut ausgeben; **0.4.52 ist veröffentlicht** (22.12., Code 92, von main b4d86d65, Android, Windows (Release `v0.4.52`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.52.json`) – nicht erneut ausgeben; **0.4.53 ist veröffentlicht** (22.12., Code 93, von main b547ab3c, Android, Windows (Release `v0.4.53`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.53.json`) – nicht erneut ausgeben; **0.4.54 ist veröffentlicht** (22.12., Code 94, von main cce30a94, Android, Windows (Release `v0.4.54`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`) – nicht erneut ausgeben; **0.4.55 ist veröffentlicht** (23.12., Code 95, von main 59fd7470, Android, Windows (Release `v0.4.55`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.55.json`) – nicht erneut ausgeben; **0.4.56 ist veröffentlicht** (23.12., Code 96, von main ce85ed12, Android, Windows (Release `v0.4.56`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.56.json`) – nicht erneut ausgeben; **0.4.57 ist veröffentlicht** (23.12., Code 97, von main 74e4aeb5, Android, Windows (Release `v0.4.57`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.57.json`) – nicht erneut ausgeben; **0.4.58 ist veröffentlicht** (23.12., Code 98, von main b7fa1cc7, Android, Windows (Release `v0.4.58`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.58.json`) – nicht erneut ausgeben; **0.4.59 ist veröffentlicht** (23.12., Code 99, von main 7c64dc49, Android, Windows (Release `v0.4.59`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.59.json`) – nicht erneut ausgeben; **0.4.60 ist veröffentlicht** (24.12., Code 100, von main e748366d, Android, Windows (Release `v0.4.60`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.60.json`) – nicht erneut ausgeben; **0.4.61 ist veröffentlicht** (24.12., Code 101, von main 207ffbd5, Android, Windows (Release `v0.4.61`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.61.json`) – nicht erneut ausgeben; **0.4.62 ist veröffentlicht** (26.12., Code 102, von main f9a1c639, Android, Windows (Release `v0.4.62`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.62.json`) – nicht erneut ausgeben; 0.4.63 (Code 103) und 0.4.64 (Code 104) sind vorbereitet, nicht veröffentlicht.

**„Mit großer KI sortieren“ (Bauplan S0a–S4, [Brief](docs/BRIEF_SITZUNG_2026-11-29_SORTIEREN-MIT-GROSSER-KI.md)): gebaut, auf `main`.** Nächste Sitzung: siehe unten.

**Codex ist raus (Klaus 28.11.2026):** keine Codex-Prüfungen, Codex-Kommentare an PRs nicht abwarten, der Briefkasten
`docs/fremdpruefung/` ruht. Ersetzt die Codex-Regeln weiter unten. **Nachtauftrag (Klaus 28.11. abends, Veröffentlichen freigegeben):** `docs/BRIEF_NACHT_2026-11-28_AUSGABE.md`. **Bauplan dazu (Klaus 28.11. abends: weiterbauen, keine weiteren Tests):** `docs/BRIEF_SITZUNG_2026-11-29_PRO-AUSGABE-KI-SORTIEREN.md` (Familienakte/Private Akte gleichziehen, Pro-Fassungen bauen, ein Lauf mit echten Daten). Nachlernen aus Lehrfällen später: `docs/BRIEF_SITZUNG_NACH-GERAETETEST_LEHRFAELLE.md`.

## 0.4.63 (Code 103, Vorrat v85; Auftrag HS-NEU 26.12.2026, Zweig `claude/do-0463`) – **vorbereitet, nicht veröffentlicht**, Merge und Ausgabe macht HS-NEU

- **Anlass (Tresor-Paket, alle Pro-Apps):** endete eine App hart, während sie das Inhaltsverzeichnis schrieb, blieb eine halbe `v-….fpt` liegen; das Fach meldete danach dauerhaft `TRESOR_BESCHAEDIGT`, obwohl die Briefe da sind.
- **Paket** `de/familyprojekt/tresor/` ganz und samt Paket-Proben byte-gleich (21 Dateien, Pin `android/tresor-herkunft.json` @ Workflow PDF Pro `1b9049d6`, PR #159 – liegt **noch auf keinem main**, vor der Ausgabe auf den
  main-Commit nachziehen: `node tools/tresor-nachziehen.mjs <WPP> --commit <sha>`). Neue Stände entstehen fertig unter einem Zwischennamen; Anleitung dort am Ende von `docs/TRESORORDNER.md`.
- **Anschluss** `TresorAnschluss.java` (ohne Android): Heilen erlaubt nach jedem Öffnen (ein gemerktes Entsperren gibt es hier nicht); jede Antwort des `DoTresorPlugin` aus dem Arbeits-Thread, auch eine Ablehnung, trägt `tresorHinweise`.
  `src/pro-tresor.ts` umhüllt das Plugin, `src/tresor-befund.tsx` zeigt das Fenster (je Gerät einmal je Stand, `do-tresor-befund-v1`) und an der Tresor-Verbindung die ruhige Zeile zur anderen App. **Regeln:** das Plugin nur über
  `tresorPlugin()` rufen; nie heilen, ohne die Hinweise zu zeigen; nie eine eigene Anfrage dafür; `anschluss` nur im `worker`.
- **Falsches Passwort:** der Dialog kommt mit Grund wieder (vorher Abbruch der Übergabe), dazu ein Satz, wenn im Tresor ein Passwort-Platz unlesbar ist.
- **Fach-Schlüssel:** fehlt `fach-….json` zu einem Fach mit Inhalt oder wurde sie ausgetauscht, schreibt das Paket nichts (`TRESOR_FACH_SCHLUESSEL_FEHLT`/`_ANDERS`, Texte in `TRESOR_TEXTE`); bei „ausgetauscht“ geht der Tresor
  zu, der nächste Versuch öffnet neu. Der Organizer legt nur Übergabefächer an, nie ein eigenes. Bestand aus dem Paket der 0.4.62 liegt in `android/app/src/test/bestand-0.4.62` (erfunden): öffnen, senden, noch einmal senden.
- Windows, Basic und der Rahmen der Akten haben keinen eigenen Tresor-Weg, dort ändert sich nichts. „Dateien ohne Eintrag suchen“ (Vorlage) ist nicht gebaut.
- Proben `TresorAnschlussTest` mit Gegenproben `tools/native/gegenprobe-tresor.mjs` (6), `tests/tresor-befund-probe.mjs` (18, Gegenproben 0.4.62 und `--ohne-hinweise` ROT), `test-native` 127, Emulator-Lauf `TresorAnschlussGeraetTest`
  (`android.yml`, `tresor-emulator`; Speicher-Anbieter nur in der Test-APK). Fotos `docs/vorschau/0.4.63/`. Am Gerät, auf SD-Karte und mit den echten Akten ungeprüft.

## 0.4.62 (Code 102, Vorrat v84; Auftrag HS-WPP 25.12.2026, #254 und #255) – **veröffentlicht 26.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.62.json`), nicht erneut ausgeben

- **Anlass:** die Familienakte hielt von 2.28.132 bis 2.28.143 ähnliche Formularbriefe für schon vorhanden, legte sie nicht ab und meldete trotzdem „abgelegt“ („Lag schon …“). Der Organizer nahm sie daraufhin aus der Liste
  und löschte sie im Arbeitsordner. Die Original-Scans löscht er nie.
- **„Lag schon da“ wartet auf dich** (`Datei.schonDa`, Liste oben unter „Sortieren“, übersteht den Neustart): „Alle bestätigen?“ bzw. je Zeile „Bestätigen“ nimmt ihn heraus, „Ist ein anderer“ schickt ihn bei der nächsten Übergabe noch einmal, nur an
  dieses Ziel (`dochNeu` in `src/zustellung.ts`). Bis dahin geht er nirgends mit. Erkannt an `schonDa: true` je Datei oder am Satz „Lag schon …“ (`lagSchonDa`). **Grenze:** Private Akte und Private Brain melden „lag schon da“ bisher nicht
  je Datei; dort wirkt es erst, wenn sie `schonDa: true` mitschicken. **Regel:** „abgelegt“ mit „lag schon da“ nie wie „neu abgelegt“ behandeln.
- **„Scan neu trennen“** (Seite Ordner, `src/neu-trennen.tsx`): genau ein Scan, ohne „Leeren“, eigener Motorlauf ohne dessen Merker. Dazu kommt nur, was fehlt (gleiche Quelldatei und Seiten); was ein Ziel wirklich neu abgelegt hat
  oder du bestätigt hast (`src/abgelegt.ts`, `do-abgelegt-v1`), kommt nur mit „Trotzdem holen“. Sperrt wie ein Lauf, erscheint erst nach dem ersten getrennten Scan. **Grenzen:** was vor 0.4.62 abgelegt wurde, kennt der Merker nicht (dann erkennt es die Akte an der Herkunft); er ist nicht im Backup.
- **Eine Person, ein Name:** Schreibweisen aus der Akte (`haushalt().personen[].auchAls`, FA 2.28.144) → `anzeigeName` in `lib/personen.ts`: Feld „Person“, Dateiname, Auswahl und „Finden“ zeigen immer den Anzeigenamen; für die KI wird jede
  Schreibweise verdeckt (`bekanntePersonen`). Von Hand Eingetragenes bleibt im Feld, nur der Dateiname nimmt den Anzeigenamen. Ohne Akte: im Feld „Person“ mit „/“ („Mara Testfeld / Mara Testfeldt“, `do-schreibweisen-v1`, auch im Backup).
  **Kern, die FA zieht nach** (`personen.ts`, `ich.ts`, `namen.ts`, `sichten.ts`, `siebe.ts`); `KERN_STAND` unverändert, weil sich ohne eingetragene Schreibweise kein Wert ändert. **Regel:** Personen nur über `anzeigeName` zeigen.
- **Abgleich mit FA 2.28.144** (`tests/fa/` @ f899907, dazu `schema-name.ts`): gleicher Name und ähnlicher Text gelten dort nie mehr als „schon da“, nur gleiche Prüfsumme oder gleiche `herkunft` samt Größe des Scans auf beiden Seiten.
  Die Größe ging bei echten Ordnern schon immer mit, nur beim Testordner fehlte sie (`mitGroesse` in `src/quellen.ts`). **Regel:** wer Briefe trennt, gibt `herkunft.groesse` mit. `herkunft-probe` 8, Gegenprobe gegen 0.4.61 ROT.
- **Hartes Ende im automatischen Lauf (Fund 26.12.2026, mindestens seit 0.4.44, Liste im App-Speicher; auch im Rahmen der FA/PA):** der Lauf merkte „getrennt“/„erledigt“ sofort, die Liste kam erst nach 0,4 bis 5 s in den Speicher.
  Endete die App dazwischen hart, fehlten die Briefe, der Scan galt als fertig, und das Aufräumen beim Start löschte ihre Dateien in `_Organizer-Arbeit`; der Original-Scan blieb („Scan neu trennen“ holt sie zurück). Jetzt `z.listeSichern()` vor jedem Merker.
  **Regel:** erst die Liste sichern, dann etwas als erledigt merken. Mit Arbeitsordner auf der Karte war es dicht (Notstand). 
  **Bestand, bei dem es schon passiert ist** (Bitte HS-NEU): der Start räumt nur weg, was mit Absicht ging (`do-briefe-weg-v1`, `briefeWegMerken`: übergeben, bestätigt, entfernt, geleert). Alles andere bleibt liegen, die Ordner-Seite nennt den Scan (`VerwaisteBriefe`,
  „Scan neu trennen“ im richtigen Ordner, „Nicht nötig“ räumt auf). **Regel:** wer Briefe aus der Liste nimmt, merkt sie so (über `entfernen` oder `arbeitRaeumen`). **Grenzen:** hat 0.4.61 danach schon einmal gestartet, sind die Briefdateien weg und nichts wird genannt; nach dem
  Update kann einmal genannt werden, was du kurz vorher selbst entfernt hattest. Probe `tests/hartes-ende-probe.mjs --alt <0.4.61>` (23), Gegenprobe gegen 0.4.61 ROT.
- **`dazu-wege-probe` Teil A** (CI 25.12. rot auf main) war die Probe: sie legte den Brief von Hand in eine Liste, die die App noch nicht fertig gespeichert hatte. Wartet jetzt auf stand.json und leeren Notstand; `--stau` stellt eine langsame Karte.
- Proben `tests/schon-da-probe.mjs` (23), `tests/neu-trennen-probe.mjs` (13), `scripts/run-schreibweisen-tests.mjs` (40, im Bau), Gegenproben gegen 0.4.61 ROT. Fotos `docs/vorschau/0.4.62/`. Am Gerät und mit den echten Akten ungeprüft.

## 0.4.61 (Code 101, Vorrat v82; HS-WPP/Klaus 24.12.2026, Gerätetest mit 557 Briefen an drei Ziele, Zweig `claude/do-0461`) – **veröffentlicht 24.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.61.json`), nicht erneut ausgeben

- **Falle weg:** nach × an der Ergebniszeile stand groß „Alles automatisch verarbeiten (271 Dateien)“ für Fertiges. × schließt nur die Zeile (`NachtStand.geschlossen`), der Stand bleibt; angeboten wird nur, solange eine PDF weder gesiebt
  noch verarbeitet ist, und nie während einer Übergabe (`nachtMoeglich`, `uebergabeLaeuft` in `src/nachtlauf.tsx`). „Leeren“ vergisst den Stand.
- **Ablegen sichtbar** (`src/ablage.ts`, `src/ablage-zeile.tsx`): die Hülle nimmt an und meldet danach je Datei und Ziel. Im Kopf jeder Seite je Ziel „Familienakte 270 von 557 · noch etwa 30 min“ mit Balken statt langer Sätze; so lange ist der
  Übergabe-Knopf gesperrt („Wird noch abgelegt“). Kommt 10 min keine Meldung, geht „Nicht mehr warten“. Nur im Speicher der Sitzung (nach einem Neustart steht der Stand je Datei an der Datei).
- **Ergebniszeile:** feste Zahl der Briefe dieses Laufs, keine Nullen, „Prüfen ›“ nur bei Unsicherem, weg mit der Übergabe. ⓘ und × überdeckten sich, weil die Regel `.nacht-zeile > span` das ⓘ auf 0 px drückte.
- **„Absender bei 9 Briefen geändert“** statt „9 Dateien geändert“: nur auf der Seite, wo es geschah, weg mit der Übergabe (`ergebnisseWeg`; auch Namen, Neu auswerten).
- **Vorgang:** die Überschrift der ersten Seite wurde je Brief ein Vorgang in der Akte (147 neue). Jetzt `Datei.kopfzeile` (nur Gruppe in der Liste, nie im Index); `vorgang` geht nur mit Herkunft hinaus (`vorgangVon`: „ki“ oder „du“). Früher Gemerktes
  ohne Herkunft geht nicht mehr mit. „du“ steht zusätzlich als `sicherheit.vorgang = "von dir"` (heute setzt nur die KI einen Vorgang). **Regel:** wer `vorgang` setzt, setzt `vorgangVon`.
- **Kern (die FA zieht nach, `KERN_STAND` 2.28.143):** Werbespruch und Satzstück sind nie Absender (`istWerbespruch`, `nieAbsender` in `lib/erkennen.ts`; mit Rechtsform und bei Behörden gilt die Regel nie), „Festnetz-Kunde“ nie Person (`istRolle`); lieber leer. Von Hand
  Gesetztes bleibt. 7549 Prüftexte: 15 Absender anders: 10 jetzt offen, 5 eine andere Zeile (alle unsicher; bei einem war der alte Vorschlag besser).
- **Konto ohne „BIC“** („…6BIC“): hinter der IBAN Gelesenes galt als Teil der Nummer; jetzt feste Länge je Land, im Zweifel kein Konto (`lib/konto.ts`). Neu-Einordnen berichtigt auch Konto und Zeitraum (vorher blieb das Alte stehen).
- **Nie eine Frist (Klaus' Regel):** Kontoauszug, Girokonto, Rechnungsabschluss, Gehaltsabrechnung (`nieFrist`); weder erkannt noch von der KI noch im Index, außer du hast sie selbst eingetragen.
- **Private Akte im Browser** (`aktePartner`): nach `pa-organizer-wartet` keine Frist mehr, der Stand je Datei (`je`) kommt an – was dort liegt, verlässt die Liste, auch wenn nicht alles ankam; „Abbrechen“, und ein geschlossenes Fenster beendet das Warten.
- **Namen ohne Endung** in der ganzen Oberfläche (`ohneEndung` in `src/namens-vorschlag.ts`, nur bekannte Dokument-Endungen; „Rechnung.pdf.exe“ bleibt ganz sichtbar). Gespeichert und im Index bleibt der ganze Name. **Regel:** Namen nur so anzeigen.
- Proben `scripts/run-spruch-tests.mjs` (53, im Bau), `tests/ablegen-probe.mjs` (35), Gegenproben gegen 0.4.60 ROT. Fotos `docs/vorschau/0.4.61/`. Am Gerät ungeprüft.

## 0.4.60 (Code 100, Vorrat v81; HS-WPP/Klaus 24.12.2026, Zweig `claude/do-0460`) – **veröffentlicht 24.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.60.json`), nicht erneut ausgeben

- **„0 von 557 Dateien vorbereitet“, minutenlang (auch veröffentlicht):** je Brief wurde der Ordner neu geöffnet und der ganze Arbeitsordner aufgelistet (nachgestellt: 557-mal geöffnet, 557-mal aufgelistet; langsam wurde es
  zusammen mit dem Ordner-Plugin der FA, das behebt die FA). Jetzt liest `arbeit.lesen(name, groesse)` (`src/quellen.ts`) mit der gemerkten Größe; nur wenn sie nicht passt, eine Liste für alle Briefe (höchstens eine Minute gültig).
  Während einer Übergabe wird jede Quelle einmal geöffnet und einmal aufgelistet (`UebergabeLauf` in `src/app.tsx`).
- **EINE Regel, was geht** (`fuerUebergabe` in `src/ziel.tsx`): ist etwas angehakt, geht nur das – sonst alles Fertige. Im Rahmen ist der Knopf auf der Seite der Akte derselbe wie auf „Sortieren“ (`Abschluss`: Zahl, Ziele der Ziel-Zeile);
  Unbestätigtes bleibt hier, Übergebenes verlässt danach auch von dort die Liste. **Die Auswahl gilt für alle Listen gemeinsam** (`z.wahl`/`z.wahlSetzen`) und bleibt beim Seitenwechsel, sichtbar mit „Auswahl aufheben“; der Index nennt nur, was geht.
  Eigenständig (Pro-Tresor, Private Akte im Browser) gehen wie bisher auch Unbestätigte mit, die Zeile darunter nennt die Zahl; die Liste bleibt stehen.
- **„Abbrechen“** in der Fortschrittszeile wirkt sofort, auch wenn der Ordner nicht antwortet; nichts verlässt die Liste. Ab 10 s an derselben Datei (oder an der Antwort) steht da, worauf gewartet wird (`Fortschritt.wartet`).
  **Regel:** was in der Übergabe wartet, meldet sich über `lauf.melde` und läuft durch `mitAbbruch`.
- **Archivnummern zählen weiter:** höchste je Jahr in `do-archivnummer-hoechste` (auch im Backup; beim Einspielen gilt die höhere). Grenze: Nummern, die vor 0.4.60 schon übergeben wurden, kennt die App nicht.
- **Behoben (auch veröffentlicht):** Dateien über 20 MB nahm der Pro-Tresor nicht an, sie verließen beim Abschluss trotzdem die Liste. Jetzt Fehler je Datei, sie bleiben.
- **Mehrere Ziele** (`src/zustellung.ts`, Stand an der Datei: `Datei.zustellung`, übersteht Neustart und Backup, nie im Index): eine Datei verlässt die Liste erst, wenn ALLE gewählten Ziele sie haben. Lehnt eines ab, steht an der Zeile
  „in der Familienakte, nicht in der Privaten Akte: <Grund>“, und die nächste Übergabe geht nur noch an das fehlende Ziel (Datei und Index-Eintrag; änderst du danach Inhalt, Name oder Angaben, bekommen es wieder alle). Vorher genügte ein Ziel. Die FA meldet ab 2.28.142
  `do-rahmen-brief` je Datei sofort, mit `ziel`; Meldungen werden kurz gesammelt (0,3 s, erst nach der Antwort der Hülle), nie je Datei Liste und Ordner.
- Probe `tests/uebergabe-probe.mjs` (43), Gegenprobe gegen 0.4.59 ROT; ältere Proben sieben und bestätigen vor der Übergabe (`tests/_fertig.mjs`). Fotos `docs/vorschau/0.4.60/`. Am Gerät ungeprüft.

## 0.4.64 (Code 104, Vorrat v86; Auftrag HS-NEU 28.12.2026, Zweig `claude/do-0464`) – **vorbereitet, nicht veröffentlicht**, Merge und Ausgabe macht HS-NEU

- **Befund:** `centAus` hatte ein Muster ohne Anker, aus „1318,75“ (die KI schreibt ohne Tausenderpunkt) wurde still 318,75. Betroffen: Plan der KI, Eingabe von Hand, alles in `betraege`.
- **EIN Betragsleser** in `lib/betraege.ts` (`betragFunde` je Zeile, `textFunde` je Text, `centAus` für Felder). **Regel:** kein eigenes Betragsmuster mehr bauen; im Zweifel `null` bzw. `sicher: false` mit Grund, nie eine abgeschnittene Zahl.
  Begründet geblieben sind nur Muster, die keinen Wert lesen (`lib/maske-breit.ts`, `stapel-werkzeug/`). `gehalt.ts` und `erkennen.ts` importieren `betraege.ts`.
- **Texterkennung:** „l.318,75“ = 1.318,75; „I 318,75“, „/ 318,75“, „2 318,75“ (Tausender oder Menge) und „131875“ (Komma fehlt) sind erst mit Gegenprobe sicher (steht noch einmal klar da, geht rechnerisch oder mit der Steuer auf).
- **`rechenprobe`** (Netto + MwSt = Brutto, Summe − Abzug = Ergebnis), **`betraegePruefen`** (vorhandene Unterlagen ohne KI nachrechnen, für die Akten-Apps; Quelle „du“ nie), **`betraegeMitKi`** (Betrag der KI, der nicht im Text steht: nicht sicher).
- **Endsumme ist Endsumme:** `ENDSUMME`, `BEITRAG`, `NIE_HAUPT` (Selbstbeteiligung, Versicherungssumme, Lohnanteil …), Beschriftung in der Zeile darüber oder weit links (`beschriftung`); Abrechnung = Nachzahlung/Guthaben, Vertrag/Versicherung = Beitrag.
- Messung (755 Belege mit Soll, 10 Stapel): 694 → 724 richtig, 43 → 18 sicher und falsch; kein Stapel schlechter. Probe `scripts/run-betragskern-tests.mjs` (auch `--kern-js`, Gegenprobe 0.4.63 ROT), `tests/betraege-probe.mjs`. Nur erfundene Texte, nicht am Gerät.
- Hinweis zur Nutzung im Haftungsausschluss (`src/public/datenschutz.html`), Wortlaut von HS-NEU.

## 0.4.65 (Code 105, Vorrat v87; Auftrag HS-NEU 28.12.2026, Zweig `claude/do-0465`) – **vorbereitet, nicht veröffentlicht**, Merge und Ausgabe macht HS-NEU

- **Eine Zahl mit Einheit ist kein Betrag** (`menge` in `lib/betraege.ts`): „Verbrauch gesamt 1.318,75 kWh“, m³, km, Stück, %, Liter, kg, Std., ct/kWh, auch „kWh 1.318,75“ und Zählerstände. „l“ kann ein Trennstrich sein, „Verbrauch 318,75“ ohne Euro-Zeichen: nicht sicher. Dazu gefunden: „8.835 ,24“ wurde als „8.835.,24 €“ gezeigt, „6..351,31“ still zu 351,31, „8 €12.289,94“ zu 8,00, „Gesamtbetrag der Einkünfte“ galt als zu zahlen.
- **Zweiter Betragsleser** `lib/blp-betrag.ts`: byte-gleich aus BookLedgerPro @ f73300c5 (`betragLeser.js` ganz, `findeBrutto` aus `extract.js` mit Gegenkontrolle), Pin `tools/blp-betrag-herkunft.json`, nie von Hand, nur `node tools/blp-betrag-nachziehen.mjs --blp <Ordner>` (`--pruefen` im Bau). Nach jedem Nachziehen `node scripts/messen-betraege.mjs`.
- **Angeschlossen** als `zweiteLesart` (andere Zahl an derselben Stelle) und `zweiteEndsumme` (andere Endsumme) in `erkenneBetrag` und `betraegeLesen`, damit auch in `betraegePruefen` und den Sieben. Uneins = `sicher: false`, Grund „zwei Lesarten: a oder b“; schon Gespeichertes nur „bitte prüfen“ (`neu: null`), „du“ nie. Schnittstelle unverändert.
- **Nicht streng „uneins = unsicher“:** der zweite Leser nimmt den größten Betrag der Summenzeilen und kennt weder Netto noch „noch zu zahlen“. Streng verlören 40 von 668 richtigen ihr „sicher“. Darum zählt er nicht, wenn der Brief den Unterschied selbst vorrechnet (Abschlag, Zahlung, Nachlass, Steuer, Netto, Beträge dazwischen), ebenso bei Lohn, Guthaben und Nachzahlung einer Abrechnung.
- Messung (richtig sicher / falsch sicher / nicht sicher): 760 Belege 668/18/74 → 665/15/80 (zweiter Leser allein 700/59/1); 9307 erfundene Belege aus dem Generator von BookLedgerPro 7785/800/722 → 8177/0/1130 (allein 7215/0/2092). Zweite Startzahl (13068): 1 falsch („Gesamtbetrag 2 EUR 1 0.358,72“). Einig und trotzdem falsch: 10 von 638. In 7131 Texten ändern sich 102, meist zu Recht (Rentenbescheid: alter und neuer Zahlbetrag).
- Probe `scripts/run-betragskern-tests.mjs` (236, auch `--kern-js`, 3000 erfundene Belege darin), Gegenprobe 0.4.64 ROT. Nur Erfundenes, nicht am Gerät. Vorzeichen/Kontoauszug bewusst nicht angefasst.

## 0.4.66 (Code 106, Vorrat v88; Auftrag HS-NEU 28.12.2026, Zweig `claude/do-0466`) – **vorbereitet, nicht veröffentlicht**, Merge und Ausgabe macht HS-NEU

- **Nur Datenschutz:** Namen in Listen mit Überschrift und Trennzeichen („Name – Klasse⏎Zoraya Quendelin – 3a“, auch nur der Nachname unter „Name – Beitrag“) blieben ohne bekannten Vornamen lesbar, bevor Text an die KI ging. Maske nachgezogen aus der Familienakte @ 20253f6 (`listeMitTrenner`, auch Komma-Listen, nummerierte Zeilen, fremde Spalten, nur ein Titel „Klassenliste 3a“; nur `lib/maske/maske.ts` geändert).
- Mit derselben Datei kommen: Namen und Nummern unter zwei Rollen („Käufer   Verkäufer“, 2.28.141; war hier vorgemerkt) und `auchAls` in `profilAusAkte` (benutzt der Organizer nicht).
- Dazu in der eigenen Ergänzung (`listenNamen` in `lib/maske-breit.ts`): dieselbe Liste in einer zitierten Mail („> …“) und eine zweite Liste mit anderem Trennzeichen direkt darunter – beides erkennt die gepinnte Maske nicht (gemeldet für die Quelle).
- Alle Wege zur KI (Sortier-Auftrag, getippte Antworten, eigener Auftrag, Pseudonymisierer, Co-Pilot) laufen über `lib/maske/maske.ts`; „Stapel prüfen“ hat hier keinen KI-Anschluss.
- Proben `scripts/run-maske-listen-tests.mjs` (im Bau) und `tests/maske-listen-probe.mjs` (gebaute App, abgefangener Text), Gegenprobe je `--alt`. Grenze: eine Überschrift über zwei Zeilen. Nicht am Gerät.

## 0.4.67 (Code 107, Vorrat v89; HS-NEU 29.12.2026, Zweig `claude/do-0467`) – **vorbereitet, nicht veröffentlicht**

- **Nur Datenschutz:** `firmenSchuetzen` (`lib/ki-sortieren.ts`, Quelle des Sortierkerns) schützt nur noch ganze Wörter, nie hinter einer Anrede, und gibt die Schreibweise zeichengleich zurück. Vorher machte eine Firma „Otto“ auch „Ottokar“ lesbar. Schalter `__firmaMittendrin` = alter Stand.
- Maske aus der Familienakte @ 338b724: Tabellen mit Leerzeilen, mehrere Tabellen, Namenslisten, alle Diagnose-Codes einer Liste, Nummern in Spalten („Name | Kundennummer“), Spaltenwörter gelten nicht als Namen, Firma aus einem Wort hinter „Herr/Frau“ gilt als Mensch.
- Probe in `scripts/run-ki-sortieren-tests.mjs`. Nicht am Gerät.

## 0.4.68 (Code 108, Vorrat v90; HS-NEU 30.12.2026, Zweig `claude/do-art-lohn`)

- **Klaus' Gerätetest (Familienakte):** ein Darlehensvertrag stand als „Gehaltsabrechnung“ da, weil darin Bezüge, Auszahlung und Sozialversicherung vorkamen. `nieLohn` (`lib/gehalt.ts`): Überschrift eines Darlehens oder Bescheids geht vor; ohne Überschrift zählen Wörter, die nur in Darlehen stehen (Zins, Darlehensnehmer). Ein Arbeitgeberdarlehen auf der Abrechnung bleibt eine Abrechnung. Überschrift „…darlehensvertrag/…kreditvertrag/Kreditantrag“ → Vertrag, „Finanzen & Konten“; „Rentenbescheid“ → Bescheid; das Lernmodell macht daraus keine Abrechnung mehr.
- Probe `scripts/run-art-lohn-tests.mjs` 8, Gegenprobe `--wurzel <alter Stand>` rot (5). `scripts/messen.mjs` mit und ohne die Regel (`__artLohnAlt`): bis auf das Schwanken der Texterkennung gleich, keine der 57 Abrechnungen verloren. Nur Erfundenes, nicht am Gerät.

## 0.4.69 (Code 109, Vorrat v91; HS-NEU 02.01.2027, Zweig `claude/do-lohnmonat`) – **vorbereitet, nicht veröffentlicht**

- **Abrechnungsmonat (Befund Familienakte):** Abrechnungen verschiedener Monate trugen dasselbe alte Datum, weil der Kern nur „März 2024“ und „Abrechnungszeitraum 03.2024“ las und sonst den ersten Monat bzw. das erste Datum nahm (Eintritt, „gültig ab“). `lohnDatum` (`lib/gehalt.ts`, Regel aus der FA `lib/lohn-datum.ts`, **ab jetzt hier die Quelle**): bei Lohn-, Gehalts-, Bezüge- und Rentenabrechnungen zählt der Abrechnungsmonat; Tag = Zahltag, wenn er darin liegt, sonst der Monatsletzte; Eintritt, Austritt, Geburt, „gültig ab“ nie. Ohne lesbaren Monat ein anderes Datum der Abrechnung (unsicher), sonst keins. `gehaltLesen().zeitraum` kommt daraus. Sichere andere Arten (Bescheid, Bescheinigung, Vertrag …) behalten ihr Datum.
- **Schon Sortiertes bleibt:** `KERN_STAND` bewusst nicht erhöht, sonst hätte die App nach dem Update still umbenannt. Weg dafür: „Neu auswerten“ (Vorschau alt → neu je Datei). „Neu einordnen“ (von Hand oder nach geänderten Personen der Akte) nimmt die neue Regel; ein bestätigter Tag im richtigen Monat bleibt.
- **Kern – FA und PA ziehen nach:** keine neue Datei, nichts umbenannt; neue Exporte in `gehalt.ts` (`lohnDatum`, `LohnDatum`, `monatsLetzter`, `istEchteAbrechnung`, `kreditBrief`, `nenntLohnwerte` …) und `erkennen.ts` (`ohneErwaehntes`, `kuendigungNurErwaehnt`), `erkenneSchriftstueck` und `gehaltLesen` mit einem freiwilligen Parameter mehr. `gehalt.ts` und `erkennen.ts` immer zusammen nachziehen.
- Probe `scripts/run-lohn-monat-tests.mjs` 50 (im Bau), `--bestand` 51; Gegenprobe `GEGEN=1`, `3`, `4` und `--wurzel <alter Stand>` rot. 7691 Prüftexte: 7656 mit demselben Datum, 14 hatten vorher keins, 18 anderer Tag im selben Monat, 3 anderer Monat (richtig), keins verloren; kein anderes Feld geändert. Nur Erfundenes, nicht am Gerät.

- **Nur erwähnt ist keine Art (Befund des Auftraggebers 02.01.2027: Bankbriefe zu einem Darlehen hießen „Gehaltsabrechnung“):** `istEchteAbrechnung(text)` (`lib/gehalt.ts`, **für alle Apps**) verlangt Lohnzeilen MIT Beträgen: unter einer eigenen Überschrift zwei (Brief drei), ohne Überschrift vier und kein Brief; `istGehaltsabrechnung` fragt sie. Angeforderte oder beigelegte Papiere („Anlagen“, „bitte“, „benötigen“, Listen neben Personalausweis, Kontoauszügen) fallen vor Regeln und Modell aus dem Text (`ohneErwaehntes`, `lib/erkennen.ts`). `kreditBrief`: Darlehen, Umschuldung, Finanzierung im Kopf mit Rate, Laufzeit, Zins → nie Gehalt, Bereich „Finanzen & Konten“. „Kündigung“ zählt nur, wenn das Schreiben selbst kündigt oder eine bestätigt (`kuendigungNurErwaehnt`). Krankengeld- und Rentenbriefe behalten ihre Auszahlung als Betrag (`gehaltLesen(text, true)`), ohne Gehaltswerte.
- Probe `scripts/run-nur-erwaehnt-tests.mjs` 47 (im Bau), Gegenprobe `GEGEN=1` und `--wurzel <alter Stand>` rot. 5063 Prüftexte mit Lösung: Bescheid 644 → 652 richtig, Kontoauszug 149 → 151, fälschlich „Abrechnung“ 26 → 15 (davon sicher 19 → 8), Bereich 4377 → 4384; keine Art schlechter. Die übrigen 15 meinen eine andere Abrechnung (Strom, Nebenkosten, Kreditkarte, Pflege), keine heißt „Gehaltsabrechnung“.
- **Durchsicht vom 02.01.2027:** eine echte Abrechnung mit Anrede („Liebe Kolleginnen“, „An: …“) bekam den Eintritt als Datum; „Abrechnungsnummer“, „Gehaltsabrechnung Nr. 5“, „19 % MwSt“ (Firmenwagen) machten eine Rechnung daraus; ebenso spaltenweise gelesene Seiten. Behoben (`lohnRechnung`, `lohnZeilen`, `nieSpalte`, `blattUeberschrift`); `nurNieDatum` lässt ein Datum, das nur hinter Eintritt, Geburt, „gültig ab“ steht, lieber leer. Neu exportiert: `traegtLohnUeberschrift`. Zufallsgenerator `scripts/lohn-zufall.mjs` (`--gegen <alter Stand>`): 6000 erfundene Abrechnungen, 5659 richtig, 341 leer, 0 falsch; Stand vor 0.4.69 3626 richtig, 1747 falsch; keine vorher richtige ist jetzt falsch oder leer. **Wer an der Lohn-Erkennung ändert, misst damit.**
- **Grenze:** eine Abrechnung mit „Betreff:“ bekommt kein Datum, wenn kein Briefdatum dasteht. Ein Brief, in dem „Kündigung“ als Betreff steht und nur im Fließtext eine fremde gemeint ist, bleibt „Kündigung“.

## Vorgemerkt für später – nichts davon in 0.4.69 enthalten

- **Proben mit fertiger Liste:** Daten in die IndexedDB legen, ohne dass die App läuft (erst `app/version.json` öffnen, dann `#ordner`, wie `seite` in `tests/namen-probe.mjs`) – sonst schreibt die startende App auf langsamen Rechnern ihre leere Liste darüber (CI 24.12. einmal rot, nachgestellt). Rund 17 ältere Proben legen ähnlich an, noch nicht durchgesehen.
- **KI-Modelle nach Updates (Wunsch Klaus, über HS5):** einmal geladenes Modell (Whisper, Lesekern) bleibt nach einem Update erhalten: Stufe merken, Vorhandenes erkennen, Ablage „KI-Modelle“ benutzen; Probe „Fassung hochgesetzt, Modell noch da“ mit Gegenprobe.
- Schließen des Rahmens in FA/PA während „Direkt mit Claude“ verliert die Vorschläge; der Pseudonymisierer hat noch seine eigene Fußzeile.
- Vorschlag (braucht Klaus' Ja): die Liste der zurückgehaltenen Gesundheitsunterlagen mit Name und auslösendem Wort zeigen.

## 0.4.59 (Code 99, Vorrat v80; HS5/Klaus 23.12.2026, Zweig `claude/do-0459`) – **veröffentlicht 23.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.59.json`), nicht erneut ausgeben

- **EIN Namensschema im Kern** (`lib/namen.ts`, die Akten übernehmen es byte-gleich): Name nur aus den Feldern, nie aus Vorgang oder Text. Kontoauszug · Bank · …4711 · Person · 01.–31.03.2015; Gehaltsabrechnung · Arbeitgeber · Person · November 2002; sonst Art · Absender · Datum.
  Unsicheres steht nicht im Namen. Was für die Art fehlt (`namensFehlt`), macht die Datei „ungenau“. **Regel:** Namen nur über `nameAusFeldern` bilden.
- **Der Name zieht nach** (`src/namen-ziehen.ts`, EIN Schritt nach jeder Änderung der Liste): Stift, Gemeinsam ändern, Neu auswerten, wandernde Korrektur. Namen von Hand (`titelVonHand`, auch aus „Titel (Muster)“) bleiben, die Anpassung wird angeboten; sprechende Dateinamen ohne „ · “ bleiben.
  Behoben: der Stift speicherte den vorbelegten Namen mit dem ALTEN Absender als „von Hand“. Zwei Dokumente heißen nie gleich („ (2)“).
- **„Namen neu bilden (n)“** (`src/namen-neu.tsx`): Auswahl oder ganz „Fertig sortiert“, Vorschau, Rückgängig, ohne KI; ändert nur Namen.
- **Konto** (`Datei.konto`) und **Zeitraum** sind sichtbar und mit dem Stift änderbar („03/2015“), Konto auch gemeinsam. Index: `konto`, `titelVonHand` (immer true oder false; fehlt = älterer Organizer). `KERN_STAND` 2.28.142.
- **Listen:** jede Zeile erreichbar („400 von 557 zeigen“, „Weitere 157 zeigen“), Gruppen aus der ganzen Liste mit Gesamtzahl, ein Tabellenkopf bildet keine Gruppe. Knöpfe „Diese/Gewählte/Alle n ändern“, bei allen mit Rückfrage; ohne Auswahl gibt es keinen Knopf für alle.
- `tests/fa/` @ FA 43771fe, dazu die Erkennungsregel `organizer-aktualisieren.ts`. Proben `run-namen-tests` (35, im Bau), `tests/namen-probe.mjs` (500 Dateien, erneute Übergabe ohne Dublette), Gegenproben gegen 0.4.56 ROT. Am Gerät ungeprüft.

## 0.4.58 (Code 98, Vorrat v79; HS5/Klaus 23.12.2026, Zweig `claude/do-0458`, baut auf #245) – **veröffentlicht 23.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.58.json`), nicht erneut ausgeben

- **„Fertig sortiert“ mit Werkzeugleiste:** dort heißt der Haken „bestätigt“, darum ein eigener Auswahl-Modus („Auswählen“, `[data-fertig-auswahl]`): Alle, 20 · 30 · 50, „Mit KI bearbeiten“, „Neu auswerten“, „Gemeinsam ändern“; Bestätigtes trägt
  währenddessen ein ✓, die Bestätigung ändert sich nicht. Die Leiste (`.fertig-leiste`) ist auch bei 360 px eine Zeile (dort nur Symbole). **Ordnung** (`do-fertig-ordnung-v1`): Gruppe, Unsichere zuerst, Ungenau benannt zuerst (Grund je Zeile), Nur ohne Absender.
- **Nicht übergeben:** was die Akte nicht angenommen hat, steht vorn (sonst lag der Grund bei zugeklappter Liste im Verborgenen; `ziel-probe` FA 4).
- **Ungenau benannt:** Kern `lib/ungenau.ts` (Gattungswort, Tabellenkopf, „Arbeitgeber“ ohne Namen, fehlender Absender/Person, Bruchstücke, Dateinamen) – nur Hinweis, ändert nichts.
- **Die KI überschreibt nichts von dir still** (`widerVon` in `src/ki-sortieren.tsx`): unter der Plan-Zeile steht „von dir: alt → neu“ mit Haken; vom Stift Gesetztes ohne, bloß Bestätigtes mit Haken. Stehen Bereich, Absender und Person schon fest
  (Stift oder wandernde Korrektur), fragt der Knopf vor dem Senden nach.
- **Bundesagentur (Kern, `KERN_STAND` 2.28.141, die FA zieht nach):** Logo-Rest vor einer Behörde fällt weg („DI Bundesagentur für Arbeit“, `absenderSauber`); ein Brief der Agentur für Arbeit oder des Jobcenters ist nie „Gesundheit & Pflege“ (`istArbeitsagentur`;
  Ärztlicher Dienst ausgenommen).
- Proben `scripts/run-ungenau-tests.mjs` (52, im Bau), `tests/fertig-leiste-probe.mjs` (32), Gegenprobe gegen 0.4.56 ROT. Fotos `docs/vorschau/0.4.58/`. Am Gerät ungeprüft.

## 0.4.57 (Code 97, Vorrat v78; HS5/Klaus 23.12.2026, zwei Gerätefunde in FA 2.28.139, Zweig `claude/do-0457`) – **veröffentlicht 23.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.57.json`), nicht erneut ausgeben

- **Kreditverträge galten als Gesundheit** („20 gewählt → 0 gehen an die KI (20 Gesundheit)“): `istGesundheit` liest den ganzen Text, ein Wort wie „Krankheit“ in den Klauseln der Ratenschutzversicherung genügte, der Bereich zählte nicht.
  Jetzt `ohneKlauseln` (`src/gesundheit.ts`): nur in Kredit-, Darlehens- und Ratenschutzverträgen bzw. Versicherungsbedingungen (Art „Vertrag“ oder Titel, nie ein Brief mit „Sehr geehrte“), nur allgemeine Wörter, nur wenn der Satz ein Klauselwort trägt und keine
  Tatsache nennt (Anrede, seit/ab Datum, „Ihre Erkrankung“, anerkannt, angekreuzt). Gesundheitsfragen oder eine genannte Krankheit halten den ganzen Brief zurück. **Im Zweifel bleibt er hier.** Neu zurück: Leistungsbrief „für Ihre Arbeitsunfähigkeit … zahlen wir“.
  Die FA übernimmt dieselbe Regel (`lib/gesundheit-ki.ts`, 2.28.140). Mit der FA abgeglichen (#476 @ 49997d9f): auch Name ohne Anrede („Versicherte Person: …“), Feld mit Wert („Vorerkrankung: Rücken“), „der Darlehensnehmer ist …“, „derzeit“ halten zurück. `run-gesund-tests` 100, Gegenprobe gegen 0.4.56 ROT (13); 7635 Prüftexte: keine Entscheidung geändert. **Grenze:** mit erfundenen Verträgen nachgestellt, Klaus' Texte kennen wir nicht.
- **Dieselbe Datei immer wieder an Claude** (3–4-mal): widersprach die KI einem bestätigten Dokument mit derselben Nummer, blieb das Feld offen, und es stand „1 Datei fertig sortiert“ da; eine Sperre gab es nicht, jeder Versuch ist mindestens eine bezahlte Anfrage.
  Jetzt nennt die Karte, was offen ist und warum (`warumOffen`, `z.nochOffen`); ein Widerspruch geht nicht noch einmal hinaus, sonst nach zwei beantworteten Versuchen Rückfrage mit Grund (`do-ki-versuche-v1`, nur Hash und Zahl; nur „Direkt“). Bloß andere Schreibung
  („Probhandel“/„Probhandel KG“, `gleicherName`) ist kein Widerspruch. Vorschläge ohne Haken stehen in der Schlusszeile. Probe `tests/ki-schleife-probe.mjs` (11), Gegenprobe gegen 0.4.56 ROT (7).
- **Deine Korrektur wandert mit** (Klaus: Person einer Gehaltsabrechnung berichtigt, die anderen mit derselben Personalnummer blieben falsch). Ursachen: „Pers.-Nr.“, „PersNr“, „Mitarbeiter-Nr.“ galten nicht als Personalnummer (7633 Prüftexte: 52 neu, die 14 angesehenen richtig);
  widersprach der Stift bloß Bestätigtem, galt keiner. Jetzt: der Stift geht vor (`vorbilderSammeln`), Offenes folgt von selbst, für Bestätigtes und sicher Erkanntes fragt die Karte „… auch bei n weiteren übernehmen?“ (`src/vorbild-angebot.tsx`, `gleicheFuerFeld` in
  `lib/vorbild.ts`; Haken je Zeile, Rückgängig, gültige Haken bleiben; bei Gehaltsabrechnungen auch gleicher Arbeitgeber, nie bei anderer Personalnummer). Kurze Nummern (unter sechs Zeichen) gelten nur, wenn der Arbeitgeber auch im Text steht. **Kern, die FA zieht nach**, `KERN_STAND` 2.28.140 (ordnet
  nach dem Update einmal neu ein). `run-vorbild-wandern-tests` 23, `vorbild-angebot-probe` 16, Gegenproben gegen 0.4.56 ROT. Fotos `docs/vorschau/0.4.57/`.
- **„Auch n weitere so benennen?“** (HS5): Datum und Zeitraum kamen schon immer aus dem eigenen Brief. Neu: fehlt eine Angabe, bleibt der Name und die Karte sagt es (vorher still ausgelassen); Briefe, die denselben Namen bekämen, werden nicht angeboten, sondern gemeldet; das Ersatz-Datum der
  Siebe zählt nicht als Datum. In `vorbild-angebot-probe`. Der gekürzte Absender im Namen („Probhandel“ statt „Probhandel KG“) ist Absicht seit 2.28.121 (`absenderKurz`); im Feld Absender bleibt die volle Schreibweise. Ändern nur mit Klaus' Ja.
- **Mehrere angehakt, eine geändert** (Klaus: nur diese eine änderte sich): Stift und „Mit KI einordnen“ fragen jetzt auch für die übrigen angehakten (`mitAngehakt` in `src/app.tsx`: in „Bitte prüfen“ die gewählten, in „Fertig sortiert“ die bestätigten derselben Gruppe – dort heißt der
  Haken „bestätigt“); von Hand Gesetztes steht ohne Haken darin. „Gemeinsam ändern (n)“ auch unter „Fertig sortiert“, je Gruppe und oben. **Betriebsnummer** des Arbeitgebers als Kennung (`betriebsnummer`, die der Krankenkasse nie): von selbst folgt nur der Bereich, Absender, Person und Art fragt die Karte.
  Titel ohne angefangene Klammer („Arbeitgeber 99000011“). Dazu: „Direkt mit Claude“ sendete eine gewählte fertige Datei nie („0 Schriftstücke“).
- **Regel (23.12.): keine Nummern aus Nachrichten oder Fotos in Repo, Proben oder Kommentare** – immer erfundene. Eine Zeichenfolge aus einem Gerätefund stand seit 2.28.124 in drei Dateien und ist hier ersetzt; in der Git-Vergangenheit steht sie noch (an HS5 gemeldet).
- **„setzt bei Seite 53 fort“** verschwindet, sobald die erste neue Seite gelesen ist (`src/fortsetzen.ts`, `run-fortsetzen-tests` 6, `--gegenprobe` ROT 3).

## 0.4.56 (Code 96, Vorrat v77; HS5 23.12.2026, Zweig `claude/do-vorarbeit-139`, baut auf 0.4.55 59fd7470) – **veröffentlicht 23.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.56.json`), nicht erneut ausgeben

- Fassung 0.4.56 in allen Versionsdateien, Vorrat `datei-organizer-v77`. Maske, Stapel-Paket, Claude-Kern und Tor @ FA main 130cd3d8 (2.28.139). **Pins nur auf Commits, die auf einem main liegen (HS5).**
- **`pro-pdf-rein.js` Fassung 9** (WPP main 66e0cf5): `unberuehrt` gibt es nicht mehr, für fremde Einträge übergibt `src/weitergeben.ts` nichts, `geaendert: true` nur bei eigenen Fassungen. `pdf-rein-probe` 40, `--ohne-rein` und `--umgeschrieben` ROT.
- **Tastatur (Android, von WPP im Emulator gemessen):** selten hat ein angetipptes Feld den Fokus, die Tastatur ist aber mit nichts verbunden. `TastaturHilfe.java` (+ JVM-Probe) byte-gleich aus WPP @ 66e0cf5, zwei Stellen in
  `MainActivity` (`dispatchTouchEvent`, nach `setWebViewClient`). Dazu `TastenStreifen.java` (Android 15 mit dunklem System: Streifen hinter den drei
  Tasten dunkel, sonst kaum zu sehen; nach `FensterRaender` und in `onConfigurationChanged`) und `windowSoftInputMode="adjustResize"`. `test-native` mit Gegenproben. Im Organizer weder im Emulator noch am Gerät geprüft.
- **Markieren Fassung 8** (WPP main 66e0cf5): angefangener Notiztext übersteht das harte Ende der App (`ersetzen` in `src/dokument-notstand.ts`), Verfasser der Anmerkungen ist jetzt „Datei-Organizer“ (`programm`), Notizzettel mit Stift,
  beim Zeigen steht der Text daneben (`.pm-hinweis` über dem Dokument, `src/dokument.css`). `dokument-probe` Teil 7 (8, hartes Ende = der ganze Browser wird beendet und mit demselben Profil neu gestartet), `--ohne-entwurf` ROT, Gegenprobe mit dem alten Baustein ROT (3). **Grenze (Baustein, an HS-WPP gemeldet):** wird
  das Fenster schmaler, während eine Notiz offen ist, ragt das Notizfeld aus dem Bild; der Text bleibt erhalten. Fotos `docs/vorschau/0.4.56/`.
- **Text in einer anderen Sprache (Datenschutz):** die Maske kennt deutsche Briefe; in anderen Sprachen bleiben Namen, Anschriften, Nummern teils lesbar. Vor JEDEM Weg an eine KI fragt `fremdFrage` (`src/fremd-frage.ts`; Erkennung und
  fester Satz byte-gleich aus der FA, `lib/maske/fremdsprache.ts`): Kopieren, Als Datei, Direkt, Antworten auf Rückfragen, Pseudonymisierer (Kopieren, einzelne Fassung, Datei, Zip, Arbeitsordner), Co-Pilot (außer „offen“). Enter und Esc geben nichts frei.
  „Nein“ beim Sortieren hält nur diese Schriftstücke zurück (Liste „Nicht an die KI gegangen“). **Regel:** neuer Weg an eine KI → `fremdFrage`. Fragt die Hülle selbst (nur in `leckPruefen`), setzt sie
  `DO_RAHMEN.fremdFragt = true`; dann entfällt die eigene Frage nur, wo der Text gerade durch `leckPruefen` ging (`fremdFrage(…, nachLeck)`) – Pseudonymisierer und Co-Pilot fragen immer selbst.
  7771 Prüftexte: 72 lösen die Frage aus (darunter schlecht gelesene deutsche Scans). Probe `tests/fremdsprache-probe.mjs` (22, `--gegenprobe` ROT), `run-ki-wege-tests` 44.
- **Behoben (auch in veröffentlichten Fassungen):** Zurückgehaltenes (Leck-Prüfung der Akte) war nach der Kennung gemerkt und überstand „Verwerfen“ – im nächsten Auftrag fehlte still ein anderer Brief mit derselben Nummer. Jetzt nach Pfad, jeder neue Auftrag beginnt frisch.
- **Dateinamen im Text (Fund der PA 23.12., auch veröffentlicht):** „Brief_Mara_Testfeld_2026.pdf“, „Tel_04321_987654.pdf“, „Vertrag-Mara-Testfeld.pdf“ blieben lesbar, wenn die Person nicht bekannt ist; zu mit der Maske aus
  FA #474. Der Name der eigenen Datei geht beim Sortieren und Pseudonymisieren nie hinaus. Fall 6 in `run-ki-wege-tests` (38), Gegenprobe gegen 0.4.55 @ ca86a9f0 ROT (7).
- **Zwei Personen nebeneinander (eigener Fund, auch veröffentlicht):** in „Bernd Ahlrichs        Okka Tiedemann“ (zweispaltige Unterschriften) blieb der zweite Nachname lesbar, ohne Leck; zu mit der Maske aus
  FA #474 @ 6d5e1b81. Fall 7 in `run-ki-wege-tests`, Gegenprobe gegen den Stand davor ROT (5). **Grenze (FA):** zwei seltene Vornamen ohne Anrede oder Gruß.
- **Rufnummer am Satzende (Funde von PA und FB 23.12., auch veröffentlicht):** hinter klebendem Komma („Nr. 4711,0171 9876543.“, „03.01.2027,04321-987654.“) blieb sie lesbar, ohne Leck; im Co-Pilot auch hinter „, “, „ – “, Datum,
  „Handy-“. Jetzt `geklebt` in `nummernFunde`. `run-maske-telefon-tests` 58 (480 Formen je Weg), Gegenprobe gegen den Stand davor ROT (3). **Grenze:** bloße Nummern ohne Vorwahl und ohne „Tel.“ („987654“).
- **Seitenwechsel während „Direkt mit Claude“ (eigener Fund, auch in 0.4.55):** alle Briefe gingen hinaus, die Vorschläge waren danach weg („wurde unterbrochen“), noch einmal tippen schickte alles erneut. Jetzt liegt der
  Stand der KI-Karte außerhalb der Karte (`KI_STAND` mit `useSyncExternalStore`), der Lauf geht weiter, ein zweiter Start ist gesperrt. `ki-direkt-probe` Fall S (28), Gegenprobe gegen 0.4.55 ROT (2).
- **Anschrift, wenn der Ort schon bekannt ist (eigener Fund, Rückschritt durch die Maske aus FA #474, an die FA gemeldet):** war „Beispielstadt-Nord“ aus einem früheren Teil als Name gemerkt, ersetzte die Maske zuerst den Ort und
  fand dann „Hafenkante 3a“ (kein Straßenwort) nicht mehr. Netz dahinter: `anschriftNach` (`lib/maske-breit.ts`), auch für die Postleitzahl vor dem verdeckten Ort; dazu ein einzelner Nachname unter „Im Auftrag“ (`unterschriften`).
  Fall 8 in `run-ki-wege-tests` (53), Gegenprobe gegen den Stand davor ROT (5). 7549 Prüftexte: 181 geändert, nur mehr verdeckt, neu lesbar allein Firmenwörter.
- **Regel (HS5 23.12.):** neue Maske gegen alte immer auch auf dem echten Weg vergleichen – mehrere Teile im selben Auftrag, offenes Dokument: `node tests/_ki-weg-vergleich.mjs messen <Wurzel> <aus.json>`, dann `vergleichen <alt> <neu>`
  (Messung, kein CI-Schritt). Einzeln geprüft fiel der Rückschritt oben nicht auf.
  Ergebnis 0.4.55 → 0.4.56 (Direkt 51 + 399, Kopieren 70 + 248 Schriftstücke, 98 Nachrichten): keine Person, Anschrift oder IBAN neu lesbar, mehr verdeckt, zurückgehalten wie vorher.
- **Tempo (an die FA gemeldet, Maske gepinnt):** mit der Maske aus FA #474 @ c7655af8 dauert der erste Teil mit 50 Briefen rund 25 s statt 6 s (`nummerStellen`); am Kopf 049ea571 (23.12.) behoben (knapp 8 s), ebenso die Anschrift; endgültig gepinnt @ 130cd3d8 (dieselbe Maske).
- **Rechtstexte in den Einstellungen (Klaus 23.12. über HS5: „es geht um Platz“):** Abschnitt „Impressum & Recht“, keine Fußzeile mehr; schmal auch über die Seitenleiste, überall höchstens zwei Tipps. EINE Quelle
  `src/public/datenschutz.html`, gezeigt über `src/rechtstexte.tsx`. Die Texte waren veraltet („schickt nichts ins Internet“, „keine KI“) und nennen jetzt alle Verbindungen: GitHub Pages, family-projekt.de (Updates), große KI,
  Spracherkennung (Google), Hugging Face und jsDelivr. **Regel:** neue Verbindung nach draußen → dort eintragen. Probe `tests/recht-probe.mjs` (42), Gegenprobe gegen 0.4.55 ROT. Der Pseudonymisierer hat noch seine eigene Fußzeile.
- **Zwischenkopien (Android, Fund WPP):** nach einem Absturz beim „Speichern unter“ blieb eine lesbare Kopie im Zwischenspeicher. Jetzt räumt der Start, was älter als ein Tag ist (`zwischenkopienRaeumen` in `NativeUtil`, JVM-Probe,
  `test-native` 122). Teilen und Drucken legen im Organizer keine Kopie an; „Im Netz antworten“ (Modul 23) gibt es hier nicht. Bausteine aus WPP jetzt @ main eb9b8157 (unverändert gegenüber 66e0cf5).
- **Stapel-Paket:** `kern/eigene-seiten.ts` nimmt beim Trennen und Zusammenführen Verweise auf fremde Seiten samt deren Inhalt weg, auch ohne `pro-pdf-rein.js` (beide vertragen sich). Dazu: Spaltenkopf der Sozialversicherung im Paket
  nie Titel/Absender, Fensterhöhe mit Rückfall für alte WebViews. Probe `scripts/run-stapel-seiten-tests.mjs` (6, byte-gleich mit FA, im Bau), `--gegenprobe` ROT (4). `pdf-rein-probe --ohne-rein` schaltet beides aus.
- `GEBIET_NAME` aus 0.4.55 ist wieder weg: die neue Maske lässt „Bezirk Tempelhof-Schöneberg“ selbst weitgehend in Ruhe (`run-maske-tabelle-tests` 78).
  Dabei gefunden: „Bezirk Müller-Lüdtke⏎Müller-Lüdtke zahlt“ ließ die Person lesbar; `doppelnamenTeile` hält den Doppelnamen jetzt nur für ein Gebiet, wenn er überall hinter so einem Wort steht (an die FA gemeldet).

## Gegenproben: ein Absturz zählt nicht als rot (HS5 22.12.2026, Zweig `claude/do-gegenproben`) – nur CI, Merge macht HS5

- **Regel:** Gegenproben in der CI nur über `node tools/ci/gegenprobe.mjs <Probe> [Optionen]`: grün nur, wenn die Probe bis zu ihrer Schlusszeile lief und mindestens eine Prüfung rot war; Absturz, fehlende Datei
  oder nur „abgebrochen“ beweisen nichts. Selbsttest (8) in der CI. Vorher galt jeder Fehler als „rot wie erwartet“.
- Alle 92 Gegenproben am Protokoll von 0.4.53 nachgewertet: 89 echt rot, drei waren Abstürze oder Abbrüche: „Titel wandert mit“ (falscher Kern-Stand, mit 0.4.54 behoben), „KI-Wege“ lief vor dem Auspacken des alten Stands (fand die Datei nicht; jetzt danach, 21 ROT),
  „Bestätigen“ gegen a27d956 brach nach 8 roten Prüfungen ab (läuft jetzt durch, 16 ROT). Die Dokumentansicht (neu mit 0.4.54) war gegen 0.4.50 nur „abgebrochen“; die Probe prüft jetzt zuerst, ob es „Lesen und markieren“ gibt.
- 23.12. auf 0.4.55 gebracht: „Genau“ fällt aus läuft ebenfalls über das Werkzeug (5 ROT).

## 0.4.55 (Code 95, Vorrat v76; HS5 22.12.2026, Sammel-PR #241, enthält #240) – **veröffentlicht 23.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.55.json`), nicht erneut ausgeben

- Fassung 0.4.55 in allen Versionsdateien (`package.json`, `package-lock.json`, `android/app/build.gradle`, `windows/` package/package-lock/Cargo/Cargo.lock (nur `datei-organizer-pro`)/tauri.conf, `src/public/version.json`,
  `FASSUNG` in `src/app.tsx`), Vorrat `datei-organizer-v76`. Inhalt gegenüber 0.4.54 (cce30a94): dieser Abschnitt und die zwei folgenden. **Pins nur auf Commits, die auf einem main liegen (HS5 23.12.).**
- **Auf 0.4.56 verschoben (HS5 23.12.; braucht FA #474 auf main), fertig auf Zweig `claude/do-vorarbeit-139`:** Rückfrage bei Text in einer anderen Sprache, Namen und Nummern in Dateinamen, zwei Personen nebeneinander,
  Zurückgehaltenes nach Pfad statt Kennung, Stapel-Paket mit `kern/eigene-seiten.ts`. `stapel-werkzeug/` steht darum wieder auf dem Pin aus 0.4.54 (FA e86aa65); das Trennen räumt `pro-pdf-rein.js` beim Speichern auf
  (`pdf-rein-probe` 40, `--ohne-rein` ROT). Diese Lücken sind in 0.4.55 so offen wie in 0.4.54.
- **`pro-pdf-rein.js` bleibt Fassung 7** (WPP main 6f9e518), die 9 lag am 23.12. auf keinem main; sie kennt `unberuehrt` nicht mehr (beim Nachziehen aus `src/weitergeben.ts` nehmen), die Gegenprobe `--umgeschrieben` gilt für beide.
- **Texterkennung „Genau“:** Lesekern Fassung 3 @ Workflow PDF (Basic) main d5f6c62 (`node tools/lesekern-nachziehen.mjs <Klon> --basic --commit <sha>`; behebt laut WPP das Hängen unter Windows, dazu Winkel und Höhe je Zeile). Fällt „Genau“ trotzdem aus
  (Zeit abgelaufen, Worker-Fehler, zwei Fehler hintereinander), liest „Schnell“ bis zum Neustart (`genauAusfall` in `src/lesekern.ts`, Hinweis `[data-genau-ausfall]`), die Wahl bleibt gespeichert.
  Behoben (auch veröffentlicht): die Uhr der App (60 s je Foto) brach ab, bevor „Schnell“ einspringen konnte – die Datei blieb ohne Text (`genauZuschlag`).
  Probe `tests/genau-ausfall-probe.mjs` (10, Hängen gestellt), `--gegenprobe` ROT. Im Rahmen mit Texterkennung der Akte entscheidet die Akte. Unter Windows hier nicht geprüft.
- **Lecktest:** ab Maske @ FA dba6a8cd verdeckt die enge Maske alle sechs Briefe allein, die Gegenprobe `--ohne-breit` blieb grün. Neuer Brief 7 (Name ohne Anrede mitten im Satz – die FA meldet ihn mit Absicht nur als „möglich“): 18 grün, `--ohne-breit` ROT.

## 0.4.55 Mikrofon blieb nach frühem Stopp an (HS5 22.12.2026, Fund von Workflow PDF Pro, Zweig `claude/do-maske-138`) – **veröffentlicht 23.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.55.json`), nicht erneut ausgeben

- **Fehler (seit 0.4.32, nur „Auf dem Gerät“/Whisper):** ein Stopp, bevor das Mikrofon offen war, ging verloren – das Mikrofon blieb an, die Aufnahme wurde nie fertig. Schutz in der Hülle (`src/aufnahme-sicher.ts`),
  der gepinnte Sprachkern bleibt unverändert; fällt weg, sobald Mein Rezeptbuch die Quelle behoben hat. **Regel:** aufnehmen nur über `aufnehmenSicher`.
- **Drei weitere Fälle (Fund von Private Brain):** (1) scheitert der Kern NACH dem Öffnen, schließt die Hülle das Mikrofon; (2) „Android“ und Whisper mit gewähltem Mikrofon: ein Stopp,
  während das Plugin noch startet oder umleitet, beendet sofort, was danach noch aufgeht, wird beendet (`androidWeg`, `whisperWeg` in `src/diktat.ts`; `lib/sprache/` unverändert);
  (3) Browser mit fest gewähltem Mikrofon: war schon durch `aufnehmenSicher` abgedeckt, jetzt mit eigener Probe.
- Probe `tests/sr-probe.mjs` (42), Gegenprobe gegen den Stand vor den drei Fällen ROT (6), gegen den Stand ohne Schutz (#240) auch Fall 3 ROT. Am Gerät ungeprüft.

## 0.4.55 Maske @ FA dba6a8cd: Straßen in der Maske selbst (HS5 22.12.2026, Zweig `claude/do-maske-138`, baut auf #240) – **veröffentlicht 23.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.55.json`), nicht erneut ausgeben

- `lib/maske/` nachgezogen (FA #471). Der DO-Schutz `strassenWerte` bleibt: „Rathaus-Platz 5“, „Karl von Ossietzky Straße 5“, „Fliederweg 12,14“ sind in der Maske der FA noch lesbar (gemeldet).
- **Neu verdeckt:** Postleitzahl und ganzer Ort hinter einer Straße („37999 Bad Hellingen“, „60311 Frankfurt am Main“; `PLZ_ORT`), Hausnummer mit angeklebter Postleitzahl. **Regel:** den Ort nur direkt hinter der
  Marke der Straße ersetzen – überall ersetzt, verlor die Maske den Halt für andere Straßen („Salzgassc 14 · 21335 …“). „Pausen-Hof 2“ und „darf bleiben“ liegen als Klartext-Marke beiseite (`haltenKlar`); „immer verdecken“ geht vor.
- **Gebiete (eigener Fund 23.12.):** diese Maske hielt „Bezirk Tempelhof-Schöneberg“ für eine Person und verdeckte danach auch „In Schöneberg“ (kein Leck, zu viel). `GEBIET_NAME` legt es beiseite, nur wenn der Doppelname überall
  hinter Bezirk, Kreis, Region … steht und keine bekannte Person ist. Entfällt mit der Maske aus FA #474. `run-maske-tabelle-tests` 78.
- **Buchstaben am Stück (Fund der PA, kein Leck, nur Rechenzeit; auch in veröffentlichten Fassungen):** 20 000 Zeichen rund 4 s, 50 000 über 15 s – im Organizer nur im Pseudonymisierer erreichbar („Mit großer KI sortieren“ kürzt vorher).
  Eigenes Muster in `ebnen` behoben (nur am Wortanfang beginnen; Zeitprobe 51, Gegenprobe ROT 2); zwei Muster der gepinnten Maske (`maske.ts:923`, `:1234`) kommen mit der FA.
- Proben `run-maske-strassen-tests`, Gegenprobe gegen den Stand von #240 ROT. 7549 Prüftexte: rund 300 geändert, kein neues Leck; Beträge und Firmenwörter jetzt öfter lesbar. **Grenze:** Schul- und Ortsnamen im Satz ohne
  Anschrift („Gymnasium Kaiserdeich“) bleiben teils lesbar.

## 0.4.54: bekannte Lücken der KI-Maske (HS5 22.12.2026), zu mit 0.4.55 (Fremdsprachen: 0.4.56)

- Lesbar bleiben ein Nachname in GROSS („Frau Mara TESTFELD“), eine Straße mit angeklebtem Stockwerk („Karl-Marx-Straße 5,3. Stock“) und laut HS5 Angaben in Fremdsprachen. In 0.4.55 je Fall eine Probe.

## 0.4.54 Sehr lange Bindestrich-Wörter halten die Maske nicht an (HS5 22.12.2026, eigener Fund, Zweig `claude/do-ketten`) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`), nicht erneut ausgeben

- **Fehler (auch in 0.4.51 und 0.4.52, kein Leck):** im Straßenmuster der gepinnten Maske (`maskeFunde`) verdoppelt jeder groß beginnende Teil von „Ab-Ab-Ab-…“ die Rechenzeit: 24 Teile 4 s, 50 Teile
  hängen die App auf. `ebnen` setzt darum nach zwölf Teilen einen Zeilenwechsel; gewöhnliche Namen bleiben. Die Ursache gehört in die Maske der FA (gemeldet), dann fällt der Schutz hier weg.
- U+3164, U+115F, U+1160, U+FFA0 (unsichtbar und Buchstabe, PA-Fund): im Organizer nicht betroffen, jetzt in der Probe.
- **Zeitprobe** `scripts/run-maske-tempo-tests.mjs` (48, im Bau): Striche, Bindestrich-Wörter, Punkte, Unterstriche mit 25 bis 1000 Teilen auf Auftrag, Getipptem, Co-Pilot und Kürzen je unter 3 s; ein Hänger wird
  abgebrochen und ist ROT. Gegenprobe gegen a7eaa13 ROT (9). Gewöhnliche Strichzeilen („-----“, Fund der PB) hielten den Organizer nie an.

## 0.4.54 Tabellenkopf der Sozialversicherung, Auszahlung, Scan-Tag (HS5/Klaus' Bildschirm 22.12.2026, Zweig `claude/do-gehalt-kopf`) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`), nicht erneut ausgeben

- **Absender:** „SV-Tage KV RV AV PV St-Tage SV-AG Anteil“ war seit 0.4.48 gesperrt, andere Schreibweisen („SV-AG-Anteil“, „SV - Tage“, „SV-Tg.“, „AV PV“) nicht; auch Gelerntes, Vorbilder und früher Bestätigtes
  gaben ihn weiter. Jetzt `istTabellenkopf` für alle, nie gelernt, nie Vorbild, Lernregeln darauf fallen weg, Neu-Einordnen ersetzt ihn (`KERN_STAND` 2.28.138, läuft einmal nach dem Update).
- **Betrag (Fehler auch in 0.4.51–0.4.53):** Netto-Abzüge-Block da, aber „Auszahlung“ nicht lesbar → das Gesamt-Brutto galt als SICHER. Jetzt der Betrag darunter, der genau Netto ∓ Abzüge ist, sonst „bitte prüfen“.
- **Scan-Tag als Datum:** ein bestätigtes (nicht von Hand gesetztes) Datum, dessen Jahr nirgends im Text steht, fällt beim Neu-Einordnen weg.
- **Proben mit fertiger Liste:** den Kern-Stand nur über `kernStand(WURZEL)` (`tests/_kern-stand.mjs`) vormerken – ein fest eingetragener ließ die App nach der Erhöhung neu einordnen (CI rot, `titel-sammel`, `neu-auswerten`).
- Probe `scripts/run-lohn-kopf-tests.mjs` (44, im Bau), Gegenprobe gegen a7eaa13 ROT (16). 7549 Prüftexte: kein Wert geändert. **Kern – die FA zieht nach**; das Paket `stapel-werkzeug/kern/benennen.ts` nimmt den
  Tabellenkopf noch als Gegenpartei (an die FA gemeldet).

## 0.4.54 (Code 94, Vorrat v75) Handy-Ränder: ein Weg für alle Pro-Apps (HS5 22.12.2026, gemessen von Workflow PDF Pro, Zweig `claude/do-raender`) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`), nicht erneut ausgeben

- **Android:** `FensterRaender.java` (+ JVM-Probe) byte-gleich aus WPP (`tools/wpp-nachziehen.mjs`, Pin @ 69f31f3, von HS5 freigegeben 22.12.), eine Zeile nach
  `super.onCreate`, `"SystemBars": { "insetsHandling": "disable" }`; im Paket keine Seite mit `viewport-fit=cover` (`ohneCover` in `tools/native/prepare-web.mjs`, einzige Abweichung von `app/`).
  Der eigene Weg aus 0.4.49 (`--unten-frei` aus `MainActivity`) ist weg. Anlass: freie Fenster unter Android 12 – die Fensterleiste verdeckte den App-Kopf um bis zu 78 px.
- **Browser und Rahmen:** `--sicher-oben/-unten/-links/-rechts`, NUR in `:root` (`src/styles.css`) festgelegt; `--unten-frei` = `--sicher-unten`. **Regel für Neues:** was fest am Rand steht, rechnet sie ein.
- **Kein gemerkter Rand (Fund der PA):** der Organizer speichert die Höhe der Tasten nirgends (nur eine CSS-Variable im laufenden Fenster) – nach dem Update rückt nichts doppelt ein, nichts zu löschen.
- **Maven 429 (Fund der FA):** dieselbe Lücke wie dort – `android/settings.gradle` stellt Googles Spiegel in jedem Projekt nach vorn, auch im eigenen `buildscript` von `:capacitor-android`.
- Proben `tests/raender-probe.mjs` (75: hoch, quer mit Tasten rechts/links, Tablet, ohne Ränder), Gegenprobe gegen 0.4.52 ROT (50); `test-native` 117 mit Gegenproben. Fotos `docs/vorschau/0.4.54/raender-*`.
- **Ältere WebViews (Fund des FB):** `cssTarget` in `vite.config.ts`, dazu bricht der Bau ab, wenn im gebauten CSS „@media (width<=900px)“ steht (`alteWebViews`; der DO war nicht betroffen). `100dvh` nur noch über
  `--fensterhoehe` (sonst `100vh`) – die Paket-Dateien (`stapel-werkzeug/`) tragen es noch, das behebt die FA.
- **Im Emulator gemessen (22.12., 0.4.52 gegen neu, hochkant, quer, freies Fenster):** Android 12 (Tablet): im freien Fenster lag der Kopf 58 px unter der Fensterleiste, jetzt frei; sonst frei. Android 15 (Handy): hochkant und
  freies Fenster frei (alt wie neu); quer fand das Messskript die Oberfläche nicht (alt wie neu) – auf den Bildern ist nichts verdeckt, nur angesehen. Bilder `docs/vorschau/0.4.54/emulator-*`. Am Gerät ungeprüft.
  **Grenzen:** am Gerät ungeprüft (Emulator siehe oben); die Dokumentansicht (#220) kommt dort dazu; Discovery fordert kein cover, dort hält der Browser den Rand.

## 0.4.54 Dokumentansicht (HS5 22.12.2026, Bedienung aus Workflow PDF Pro bfded5a, Zweig `claude/do-dokumentansicht`, baut auf dem Verlustschutz) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`), nicht erneut ausgeben

- **Öffnen:** Steckbrief einer PDF → „Lesen und markieren“ (`[data-dokument-oeffnen]`) oder „Ganze PDF öffnen“; ganze Fläche (`src/dokument.tsx`, `.css`, Rechnen in `src/dokument-pdf.ts`),
  Zurück-Taste/Esc schließt nur das Dokument. Leser ist der gemeinsame `PdfLeser` (byte-gleich, Meister Familienakte) – die Werkzeuge liegen DARÜBER, das Paket bleibt unberührt.
- **Original bleibt Byte für Byte.** Die erste Änderung legt „Name – bearbeitet.pdf“ daneben in die Liste (`Datei.fassungVon`, Angaben übernommen, `haken: false`, ohne `herkunft` – sonst
  ersetzte die Akte ihr Original), jede weitere geht in diese Fassung (`z.fassungAblegen`). Ein geöffnetes Original zeigt gleich seine Fassung; „Original zeigen“/„Fassung zeigen“ wechselt.
  Die Fassung liegt als Kopie in der App (Grenze 500 MB), nicht im Backup (dort nie Dateien).
- **An die Akte (HS5 22.12.):** Index-Feld `fassungVon` = SHA-256 des Originals (`Datei.fassungVonSha`, `steckbrief` in `lib/index-format.ts` – Kern, die FA zieht nach); das Original geht mit, solange
  es in der Liste steht, auch wenn nur die Fassung bestätigt ist (`dateien[].original = true` in `DO_RAHMEN.uebergeben`). Geht das Original als bereinigte Kopie, steht seine SHA-256 dort in `bereinigtVon`.
- **Bausteine byte-gleich aus WPP** in `src/wpp/` (Pin `HERKUNFT.json` @ 6f9e518, nur `node tools/wpp-nachziehen.mjs <WPP> --commit <sha> --dokument`, geprüft im Bau): `pro-markieren.js/.css`
  (5 Farben, Unterstreichen, Radieren, Kopieren, Notiz, Filter/Springen, Rückgängig – echte PDF-Anmerkungen), `pro-ziehen.js`. **Nie von Hand ändern.** Einmal gebunden (`markerHolen`), ein Strich
  kurz vor dem Schließen kommt noch in SEINE Fassung (`sitzungen`).
- **Striche gehen nicht verloren (WPP 1.0.32, Pin @ 6f9e518):** jeder angenommene Strich liegt sofort im App-Speicher (`src/dokument-notstand.ts`, IndexedDB `DateiOrganizerStriche1`, ohne Seitentext) und wird
  nach einem Abbruch beim nächsten Start in seine Fassung nachgetragen; was sich nicht speichern lässt, steht mit Dokument und Seite in einem Kasten („Noch einmal versuchen“, „Verwerfen“, „Später“).
  `stuecke` muss bei einem Lesefehler werfen. Der Baustein nennt sich in der Datei „Fassung 4.1“, im Austausch der Sitzungen „Fassung 7“ – maßgeblich ist die Prüfsumme im Pin.
- **Seiten:** Raster, halten und ziehen ordnet, drehen, entfernen (die Seite ist dann auch aus der Datei weg), Rückgängig. **Zusammenführen:** Container des Pakets, Seiten ziehen oder ＋,
  „＋ PDF“ aus der Liste → neues PDF in der Liste. **Scan ohne Text:** die Seite wird beim Markieren gelesen; „Text erkennen“ liest alle.
- **Werkzeugleiste:** am Griff nach links/rechts/unten ziehen, einklappen, Lage `do-dokument-leiste-v1` je Breite; angeheftet nimmt sie Platz, verdeckt nichts. Handy unten, nur Symbole.
- **PDFs ohne Reste (Datenschutz, HS5 22.12.):** verwies eine behaltene Seite auf eine weggelassene (Link, Feld), blieben deren Text und Bild in der neuen Datei – beim Briefe-Trennen (auch im
  automatischen Lauf) und Zusammenführen im Stapel-Fenster schon in veröffentlichten Fassungen, ebenso bei „Seite entfernen“, Zusammenführen und radierten Notizen im Dokument. Jetzt Baustein
  `src/wpp/pro-pdf-rein.js` (byte-gleich aus WPP, eigener Pin `rein-herkunft.json`, nur `node tools/wpp-nachziehen.mjs <WPP> --commit <sha> --rein`), angeschlossen an EINER Stelle: `pdfLibLaden`
  (`src/stapel-anschluss.tsx`) umhüllt `save`. **Regel:** pdf-lib in der App nur über `pdfLibLaden`. Scheitert das Aufräumen, wird gespeichert und gewarnt (`src/pdf-warnung.tsx`, bleibt bis „Verstanden“).
  **Schon gespeicherte Briefe** bleiben, wie sie sind; hinaus geht eine saubere Kopie (`fuerDraussen` in `src/weitergeben.ts`: Übergabe an die Akten samt Tresor, Teilen, Öffnen im Browser; Kennung,
  Prüfsumme und Größe im Übergabe-Index gelten für die Kopie, `bereinigtVon` = SHA-256 des gespeicherten Briefs – daran erkennt die Akte ihn wieder). Nur eigene Einträge (`eigenerEintrag`) und PDFs, deren Ersteller mit Familienakte, Datei-Organizer, Workflow PDF, Private Akte oder Private Brain beginnt (`ERSTELLER`, dieselbe Liste wie in den Akten); fremde Originale gehen Byte für Byte hinaus. **Regel:** jeder neue Weg nach
  draußen über `fuerDraussen`. Grenze: „Sortierung speichern“ legt nur den Index in den Ordner – alte Briefe, die eine Akte selbst aus dem Ordner liest, bereinigt der Organizer nicht.
  **Fassung 7** (Pin @ 6f9e518): gewarnt wird bei `verdacht` mit Grund; eine nur eingelesene, nie geänderte PDF unserer Apps bleibt Byte für Byte, solange nichts Weggelassenes darin steckt (`unberuehrt`). **Abgleich:** die Liste der Akte trägt die Prüfsumme der Kopie; `akteAbgleichen` vergleicht darum auch mit der hier ausgerechneten (`sauberErgaenzen`, gemerkt `do-bereinigt-v1`) und mit `bereinigtVon` aus der Liste. Probe `tests/pdf-rein-probe.mjs` (40, sechs Wege; zählt auch die Seitenobjekte in der Datei: ohne Baustein trug ein Brief von einer Seite vier), Gegenprobe `--ohne-rein` alle sechs ROT.
- **Seite entfernen** nimmt die Seite aus dem geladenen PDF statt es aus Kopien neu zu bauen (`seitenOrdnen`) – Links, Lesezeichen und Felder zwischen bleibenden Seiten bleiben. Das Dokument rechnet alle vier `--sicher-*` ein.
- Probe `tests/dokument-probe.mjs` (42, `--fotos`), Gegenprobe gegen 0.4.50 9a79408 ROT, Selbst-Gegenprobe `--sabotage` ROT. Fotos `docs/vorschau/0.4.54/dokument-*`. **Grenzen:** am Gerät
  ungeprüft; endet ein Zug weit rechts neben der Zeile, markiert der Baustein nur das erste Wort (an HS-WPP gemeldet); Urheber der Anmerkung heißt „Workflow PDF Pro“ (steht fest im Baustein).

## 0.4.54 Einstellungen als eine Liste (HS5 22.12.2026, Zweig `claude/do-einstellungen-liste`, baut auf der Dokumentansicht) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`), nicht erneut ausgeben

- **Eine Liste statt vieler Karten** (`src/einstellungen-liste.tsx`, `EinstListe`): je Abschnitt eine Zeile 36 px mit Symbol, Name und Zustand rechts (rot „…?“ = offen, grün ✓, grau = Wahl). Ein Tipp
  klappt auf, nur einer offen (`do-einst-offen-v1`; beim ersten Mal, was fehlt). Zugeklapptes bleibt aufgebaut, halb Getipptes geht nicht verloren. Sprünge („Erste Schritte“, „Arbeitsordner wählen ›“)
  öffnen den Abschnitt (`einstOeffnen`, `einstOeffnenUm`). **Neuer Abschnitt** = Eintrag in `EinstellungenSeite` (`src/seiten.tsx`), keine eigene Karte.
- Proben: `tests/einstellungen-probe.mjs` (18, 360/1280), Gegenprobe gegen 0.4.50 9a79408 ROT. `knopfmass-probe` misst jetzt jeden Abschnitt einzeln aufgeklappt; übrige Proben öffnen ihren Abschnitt vorher.

## 0.4.54 Zu viel verdeckt: „VIP-Platz 3“, „Parkplatz 20,00 EUR“ (HS5 22.12.2026, Fund der PA) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`), nicht erneut ausgeben

- **Kein Leck, aber der Betrag fehlte der KI** (0.4.53 und älter). Jetzt: ein einziger Teil vor dem Strich, der keine Straße benennt („Zahlungs-“, „Arbeits-“, „Schul-“, „VIP-“ vor -Platz/-Hof/-Weg), bleibt lesbar
  (`keinStrassenname`, wie FA @ 90a31940); „ABC-Straße 5“ und „Schul-Hof 3, 24103 Kiel“ bleiben verdeckt. Beträge hinter „…platz“, „…weg“ liegen während der Maske als Marke beiseite (`betraegeHalten`), weil die
  gepinnte Maske sie mitnimmt; „immer verdecken“ geht vor. Entfällt, sobald die Maske der FA nachgezogen ist.
- Probe `run-maske-strassen-tests` 138, Gegenprobe gegen 0.4.53 b547ab3 ROT (3). 7549 Prüftexte: 2 geändert, beide Beträge jetzt lesbar. **Grenze:** „Parkplatz 3“ ohne Betrag bleibt verdeckt (gepinnte Maske);
  Postleitzahl und Ort hinter einer Straße mit eigenem Straßenwort können lesbar bleiben („⟦ADRESSE-1⟧, 24103 Kiel seit Mai“).

## 0.4.54 Prüfkern direkt vom Meister (HS5 22.12.2026) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`), nicht erneut ausgeben

- `pruefkern/pruefer-anhang.js` byte-gleich aus Auslieferung-Pruefer @ 1c48d1c (kein Fehlalarm bei senkrechter Randnummer); nachziehen jetzt mit `node scripts/vendor-nachziehen.mjs --pruefkern <Klon> --commit <sha>`.
  Im Organizer liest dieser Teil nur Office-Dateien; PDFs prüft `pruefer-formate.js` (unverändert) – der behobene Fehlalarm trat hier nicht auf.

## 0.4.54 Telefon mit Landesvorwahl und Klammern, sehr lange Werte (HS5 22.12.2026, Fund HS-WPP, Zweig `claude/do-maske-telefon`, baut auf #225) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`), nicht erneut ausgeben

- **Lücke (auch in 0.4.53):** „0049 (0) 171 …“, „+49 (4321) …“, „(+49) 4321 …“ und „04321 / 98 76 54“, „(0 43 21) …“ und „04321.987654“ ohne „Tel.“ davor blieben ganz oder teilweise lesbar. Jetzt in `nummernFunde`; nie mitten in einer längeren
  Nummer beginnen (IBAN, Steuernummer), sonst bliebe deren Anfang stehen.
- **Lange gespeicherte Werte (auch in 0.4.53):** ab rund 9000 Zeichen brach die Maske ab, und der Fehlertext konnte den Wert enthalten. Jetzt `kurzeWerte`/`langeBeiseite`; **Regel:** Fehler der Maske nur über
  `ohneFehlertext` weitergeben, nie ihren Text anzeigen oder protokollieren.
- Probe `scripts/run-maske-telefon-tests.mjs` (52, im Bau, auch mit Sonder-Leerzeichen, unsichtbaren Zeichen, breiten Ziffern), Gegenprobe gegen a7eaa13 ROT (39). 7640 Prüftexte: 69 neue Treffer, darunter einige Sendungs- und Belegnummern (unschädlich). **Grenze:** Tabulatoren innerhalb einer Nummer.

## 0.4.54 Eigener Auftrag über `freiVerdecken` (HS5 22.12.2026, Zweig `claude/do-pseudo-pin`, baut auf #223) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.54.json`), nicht erneut ausgeben

- **Pin `lib/pseudo/` @ PseudoDoc f4bcd84:** `auftragText` nimmt den freien Text nur noch als Objekt aus `freiVerdecken` an (Zeichenkette, Kopie oder Gespeichertes → Abbruch).
  Anschluss `eigenerAuftrag` (`lib/maske-breit.ts`): glätten → bekannte Namen → breite Maske (mit den Nummern-Mustern aus PseudoDoc, `getippteNummern`) → `freiVerdecken` nur als letzter Schritt; `map` wird mit gemerkt, auch wenn danach Dateien dazukommen. Im Speicher des Geräts
  steht der Auftrag weiter wie getippt (`GetippteWahl`), nie das verdeckte Objekt. Neu gegenüber 0.4.51: IBAN mit Tippfehler, Telefon mit Klammern („(0171) …“) in Getipptem; „darf bleiben“ gilt auch dort.
- **Auch in Dokumenten** (`nummernFunde`, Auftrag und Co-Pilot): Telefon mit Vorwahl in Klammern ohne „Tel.“ davor und IBAN mit Lesefehler blieben (teils) lesbar, die gepinnte Maske kennt sie nicht (FA informiert).
- Proben: die Fälle aus PseudoDoc in `scripts/run-pseudo-tests.mjs` über den Weg der App, `run-ki-wege-tests` 27 (gegen 0.4.51 20abc91 ROT), `ki-fremd-probe` und `pseudo-probe` unverändert grün.

## 0.4.53 (Code 93, Vorrat v74; HS5 22.12.2026): Straßen mit eigenem Straßenwort – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.53.json`), nicht erneut ausgeben

- Fassung 0.4.53 in allen Versionsdateien, Vorrat `datei-organizer-v74`. Inhalt gegenüber 0.4.52 (#231): nur dieser Schutz. `KERN_STAND` unverändert.
- **Lücke (auch in 0.4.51/0.4.52, Fund der PA, hier größer gemessen):** die gepinnte Maske kennt nur Straßen mit klein angehängtem Straßenwort („Fliederweg 17“). „Karl-Marx-Straße 5“, „Alte Straße 12“,
  „Berliner Allee 10“, „Platz der Einheit 2“, „Straße des 17. Juni 5“, „Lerchenstieg 14“, „Lindenhof 3“, „Kornmarkt 7“ blieben im Satz lesbar, ohne Leck – auch mit „, 24103 Kiel“ dahinter; dicht waren sie meist nur im Anschriftblock oder hinter „Anschrift:“.
- **Jetzt:** `strassenWerte` (`lib/maske-breit.ts`) liest Wort für Wort von der Hausnummer nach vorn (kein Muster über mehrere Wörter, keine Hänger) → ⟦ADRESSE-n⟧ in Auftrag, Getipptem und Co-Pilot; der
  Straßenname gilt danach auch ohne Nummer. Marken ⟦Tn⟧ sind je Auftrag eindeutig, und die Zuordnung enthält nie eine Marke (`markenAufloesen`, sonst käme der Rückweg falsch zurück).
- Probe `scripts/run-maske-strassen-tests.mjs` (128, seit 0.4.54 138, im Bau, mit den Beispielen von PA und FA), Gegenprobe gegen a7eaa13 ROT. 7640 Prüftexte: 214 verschiedene Treffer; einer erkennbar keine Anschrift („Busbahnhof Steig 6“).
  Angehängt auch -stieg, -pfad, -hof, -markt, -graben, -wall, -kamp … (`ANGEHAENGT`, Ausnahmen „Anstieg“, „Bahnhof“ … in `KEINE_STRASSE`).
  **Grenze:** ohne Straßenwort („Hinter dem Hof 8“, „Lerchenfeld 3“) bleibt sie im Satz lesbar; bei „24103 Kiel“ ohne Komma bleibt der Ort stehen. Behebt die FA die Quelle, nachziehen und prüfen, ob das hier entfallen kann.

## 0.4.52 (Code 92, Vorrat v73; HS5 22.12.2026) – **veröffentlicht 22.12.** (Nachweis `docs/VEROEFFENTLICHUNG-0.4.52.json`), nicht erneut ausgeben

- Fassung 0.4.52 in allen Versionsdateien (`package.json`, `package-lock.json`, `android/app/build.gradle` Code 92, `windows/` package/package-lock/Cargo/Cargo.lock (nur `datei-organizer-pro`)/tauri.conf,
  `src/public/version.json`, `FASSUNG` in `src/app.tsx`), Vorrat `datei-organizer-v73`. Inhalt gegenüber 0.4.51 (a7eaa13): #219 Schutz vor Verlust, #226 und #230 Datenschutz, #228 kein Neustart.
  `KERN_STAND` unverändert. Dokumentansicht, Einstellungen-Liste und `fassungVon` (#220, #221, #223, #225, #229) folgen als 0.4.54 (Code 94, Vorrat v75).

## 0.4.52 Pins @ FA e86aa65: Kürzen vor der Maske, Bildfix beim Trennen (HS5 22.12.2026, #231) – nicht veröffentlicht, Merge macht HS5

- **Nachgezogen aus der Familienakte @ `e86aa65` (FA 2.28.136):** `stapel-werkzeug/`, `lib/maske/`, `lib/claudekern/`, `lib/claudetor/claude-tor.ts`.
- **Bild beim Trennen:** bis 0.4.51 konnte im getrennten Brief ein sichtbares Bild fehlen (Formular-Objekt, Anmerkung, weiche Maske zeichnet es). Jetzt wird eine Seite nur
  verschlankt, wenn sicher ist, was sie zeichnet; das Original war nie betroffen. Probe `scripts/run-stapel-bild-tests.mjs` (15, byte-gleich mit FA, im Bau), `--gegenprobe` ROT (10).
- **Kürzen vor der Maske:** lange Texte wurden hart geschnitten (3000/1200 Zeichen je Brief, Co-Pilot 20.000) – am Schnitt blieb ein lesbarer Rest von IBAN, Steuernummer, Mail,
  Telefon oder Straße. Jetzt `fuerKiKuerzen` (`src/ki-kuerzen.ts`, Kern `kern/kuerzen.ts`), auch für Texte, die die App selbst schon auf 1500/20.000 gekürzt hat.
  **Regel:** was an eine KI geht, nie mit `slice` kürzen. Probe `scripts/run-ki-kuerzen-tests.mjs` (22, im Bau), Gegenprobe gegen a7eaa13 ROT (14); `ki-fremd-probe` jetzt 10.
- **Unsichtbares zwischen zwei Wörtern (HS5):** „Testfeld<U+00AD>Probewald“, „Mara<U+200B>Testfeld“ klebten nach `ebnen` zusammen und blieben lesbar, ohne Leck (auch in 0.4.51).
  Jetzt wird daraus ein Leerzeichen, wenn danach ein großes Wort oder eine Nummer beginnt; „Winter<U+00AD>reifen“ und Mail-Adressen bleiben ganz. **Grenze:** zwei GROSS geschriebene
  Wörter („MARA<U+200B>TESTFELD“) sind von einer Silbentrennung nicht zu unterscheiden und kleben weiter; bekannte Personen sind auch dort verdeckt.
- **Doppelname als Ganzes (Fund, an die FA gemeldet):** die Maske @ e86aa65 verdeckt „Frau Mara Müller-Lüdtke“, lässt danach „Lüdtke zahlt morgen“ aber lesbar, ohne Leck.
  Im Organizer gelten die Teile einzeln (`doppelnamenTeile` in `lib/maske-breit.ts`). Nicht bei Gebieten und Einrichtungen (Hinweis PB:
  „Verkehrsverbund Rhein-Main“ – „Main“ bleibt lesbar, `GEBIET`), außer nach einer Anrede oder im Profil. Der Lecktest hat dafür Brief 6; `--ohne-breit` ist nur noch daran ROT (2).

## 0.4.52 Kein Neustart bei Umstellungen (HS5 22.12.2026, wie Workflow PDF Pro, Zweig `claude/do-configchanges`) – nicht veröffentlicht, Merge macht HS5

- `configChanges` im Manifest vollständig (dieselbe Zeile wie WPP): bei geänderter Schriftgröße, fetter Schrift, Sprache/Schreibrichtung, Klappen, Farbmodus, Tastatur/Touch oder SIM startete
  Android die App neu, und Getipptes war weg (dort am Emulator API 36 gemessen). Probe in `test-native` (+2 mit Gegenprobe, liest nur das Manifest). Falz, `adjustResize` und Lesestelle kommen später. **Grenze:** im Organizer weder am Gerät noch im Emulator geprüft.

## 0.4.51 (Code 91, Vorrat v72; HS5 22.12.2026, Datenschutz vorab) – **veröffentlicht 22.12.** Android und Windows (Läufe 51046720073/51048896913, Release `v0.4.51`, Nachweis `docs/VEROEFFENTLICHUNG-0.4.51.json`), nicht erneut ausgeben; nächste 0.4.52 (Code 92)

- Fassung 0.4.51 in allen Versionsdateien (`package.json`, `package-lock.json`, `android/app/build.gradle` Code 91, `windows/` package/Cargo/Cargo.lock (nur `datei-organizer-pro`)/tauri.conf,
  `src/public/version.json`, `FASSUNG` in `src/app.tsx`), Vorrat `datei-organizer-v72`. Inhalt gegenüber 0.4.50 (a556682): nur #222 und #224 (Datenschutz). `KERN_STAND` unverändert.
  „Was ist neu“ (Hilfe) um eine Zeile ergänzt. Verlustschutz, Dokumentansicht, Einstellungen-Liste und `fassungVon` (#219, #220, #221, #223) kommen später: #219 mit 0.4.52, der Rest mit 0.4.54.

## 0.4.52 Unsichtbare Zeichen und besondere Leerzeichen (HS5 22.12.2026, PB-Fund, Datenschutz; Zweig `claude/do-maske-unsichtbar`) – nicht veröffentlicht, Merge macht HS5

- **Lücke (bis 0.4.51, veröffentlicht):** mit geschützten oder schmalen Leerzeichen (Word, PDF) blieben Telefonnummer und Nachname, mit U+034F, Variantenzeichen, breiten Ziffern, IBAN mit doppelten Leerzeichen, Telefon mit Tabulator und am Zeilenende getrennter Straße (PA-Fund und eigene Messung) weitere Angaben auf den Wegen „Mit großer KI sortieren“, Pseudonymisierer und getippter
  Text lesbar. Weiche Trennzeichen waren dort dicht (PseudoDoc nimmt sie weg), im Co-Pilot (für Nutzer noch nicht erreichbar) hebelten sie jede Angabe und die Prüfung auf KI-Anweisungen aus.
- **Jetzt:** `ebnen` (`lib/maske-breit.ts`) macht jeden Text zuerst glatt (Unsichtbares weg, breite Zeichen und fremde Ziffern gewöhnlich, jeder Strich „-“ außer dem Gedankenstrich im Satz, IBAN über das Zeilenende zusammen, Trennung am Zeilenende zusammen, mehrere Leerzeichen nur in IBAN/Telefon; Spalten bleiben) – in `fremdeEntschaerfen` (alle drei Wege), `bekannteNamen`, `verrateneNamen`, `namenGross`; `anweisungStreng` (`src/ki-organizer.ts`)
  prüft roh und geglättet. Die gepinnte Maske bleibt unverändert. Probe `scripts/run-maske-unsichtbar-tests.mjs` (80, seit 0.4.56 81, im Bau), Gegenprobe gegen a7eaa13 ROT (57). **Grenze:** Name oder Telefonnummer über einen gewöhnlichen Zeilenumbruch hinweg („Frau Mara⏎Testfeld“) verdeckt die Maske nur zum Teil (an die FA gemeldet).
- **Tabellen mit Kopfzeile (HS5 M3):** „Name | Vorname | Geburtsdatum“ mit Tabulator, Leerzeichen, „;“, „|“ oder Komma blieb bis 0.4.51 ganz lesbar (Beschriftung links war dicht). `tabellenWerte` liest Kopf und Zeilen,
  Namen gelten danach im ganzen Auftrag, Datum/Telefon/Anschrift/Nummer bekommen ⟦ART-n⟧ (`typVerdecken`; bis nach der Maske nur Marken ⟦Tn⟧, sonst hielte sie den Text für schon pseudonymisiert). Ganze Mail-Adressen ebenso
  (vorher „⟦NAME-1⟧@example.test“). Von 7633 Prüftexten trifft es einen (richtig). **Grenze:** Tabellen, deren Zellen die Texterkennung einzeln untereinander setzt.
- **Bekannte Personen (Fund der PA):** „Mit großer KI sortieren“ gab der Maske keine Namen mit – „jörg müller zahlt“, „Müller war da“ blieben lesbar. Jetzt `bekanntePersonen` (`src/personen-bekannt.ts`): Personen der Akte
  (`DO_RAHMEN.haushalt`, `ich`; Haushalt nur über `haushaltMerken` setzen) und sichere volle Namen in „betrifft“ – für Auftrag, Übersicht, Antworten und Co-Pilot. Vor jedem Auftrag frisch (`personenHolen`; die Akte
  gibt vor dem Laden null). Teile von Doppelnamen („Lüdtke“ aus „Müller-Lüdtke“) und Nachnamen ab 6 Buchstaben gelten auch allein, gewöhnliche Wörter („Winter“) nicht.
  **Akte noch nie geladen** (HS5: anhalten): „Die Akte lädt noch – bitte gleich noch einmal.“ (`personenBereit`); null heißt aber auch „keine Person mit Vor- und Nachnamen“ – darum
  fragt er nach 10 s beim nächsten Versuch, ein Ja gilt für die Sitzung. Ohne Rahmen kein Anhalten.
  Probe `scripts/run-maske-tabelle-tests.mjs` (75, im Bau), Gegenprobe gegen a7eaa13 ROT (44); `tests/ki-fremd-probe.mjs` +2 (Rahmen mit Personen).

## 0.4.51 Datenschutz: fremde Platzhalter in Dokumenten (HS5 22.12.2026, Zweig `claude/do-maske-fremd`) – nicht veröffentlicht, Merge macht HS5 (vor den übrigen 0.4.51-PRs)

- **Lücke (bis 0.4.50):** `maskieren` (Maske der FA) gibt einen Text UNVERÄNDERT und ohne Leck zurück, wenn er schon pseudonymisiert aussieht (Kopfzeile ⟦PSEUDONYMISIERT…⟧ oder ≥ 3 ⟦WORT-n⟧).
  Stand das in einem Dokument, gingen Name, IBAN, Telefon im Klartext an die KI; bei „Antworten kopieren“ und im Co-Pilot genügten drei eigene Platzhalter.
- **Jetzt (`lib/maske-breit.ts`, DO-eigen):** `fremdeEntschaerfen` macht aus jeder fremden ⟦…⟧ vor der Maske [ … ]; eigene Platzhalter bleiben nur, wo der Text von uns kommt (`{ eigene: true }` bei den
  Antworten, Co-Pilot über `torSichern`). Netz: hält die Maske den Text trotzdem für pseudonymisiert, ist er ein Leck (`SCHON_PSEUDO`) und geht nicht hinaus. **Regel:** Text an eine KI nur über
  `auftragMaskierenBreit` oder `organizerTor`, nie `maskieren`/`auftragMaskieren`/`claudeTor` direkt. Folge: der Pseudonymisierer zeigt „war schon pseudonymisiert“ nicht mehr, er verdeckt neu.
- **Vier weitere Wege (HS5, Fund in Workflow PDF Pro) und einer dazu, im DO-Anschluss behoben (`src/ki-organizer.ts`, `lib/maske-breit.ts`), der gepinnte Kern bleibt unverändert:**
  (1) Co-Pilot: Name im Dateinamen („Vertrag Finkenstedt.pdf“) stand in Trefferliste/Überblick lesbar – jetzt prüft das Tor gegen den Text der Datei (`verrateneNamen`); die Lage nennt keine Datei.
  (2) abgelehnter Vorschlag war dicht; nur die Fehlermeldung eines Werkzeugs konnte echte Angaben tragen → fester Satz. (3) Wechsel „offen“ → „Maske“: der offene Verlauf geht nicht noch einmal mit
  (`verlaufWarOffen`, das Gespräch beginnt neu, Hinweis). (4) Name ohne Anrede in der Frage: verdeckt, wenn ein Dokument ihn verrät, mit demselben Platzhalter (`bekannteNamen`).
  (5) **Pseudonymisierer: der getippte „Eigene Auftrag“ ging im Klartext hinaus** → `getipptVerdecken` (auch „Antworten kopieren“, auch der Dateiname „… – fuer die KI“). Das Fenster des Co-Piloten ist noch nicht gebaut (1–4 waren für Nutzer nicht erreichbar), (5) schon.
  **Regel:** was die Person tippt und an eine KI geht, immer über `getipptVerdecken`. Probe `scripts/run-ki-wege-tests.mjs` (20, im Bau), Gegenprobe gegen 9a79408 ROT.
- **Nachtrag (22.12., nach 0.4.51 a7eaa13, sofort in Basic; Android/Windows mit 0.4.52), Zweig `claude/do-maske-nummern`:** `nummernFunde` (Auftrag, Co-Pilot, Getipptes) – Telefon mit Vorwahl in Klammern ohne „Tel.“
  davor („(0171) …“) blieb lesbar, ebenso Land, Prüfziffer und erster Block einer IBAN mit Lesefehler. Die gepinnte Maske kennt beides nicht (FA informiert). `run-ki-wege-tests` 29, gegen a7eaa13 ROT 5.
- Die gepinnte Maske (`lib/maske/`, `lib/claudetor/`) ist unverändert und wird nachgezogen, sobald die FA sie behoben hat.
- Proben `scripts/run-maske-fremd-tests.mjs` (16, im Bau), `tests/ki-fremd-probe.mjs` (7, abgefangene Anfrage, Direkt, Kopieren, Pseudonymisierer), Gegenproben gegen 0.4.50 9a79408 ROT.

## 0.4.52 Schutz vor Verlust (HS5 22.12.2026, Übernahme aus Workflow PDF Pro bfded5a, Zweig `claude/do-verlustschutz`) – nicht veröffentlicht, Merge macht HS5

- **Arbeitsordner – Notstand (`src/notstand.ts`, Verhalten wie `vault-notstand.js` in WPP):** jede Änderung liegt sofort im App-Speicher (IndexedDB `DateiOrganizerNotstand1`, je Datei
  ein Eintrag, nur der Unterschied zur Karte) und geht weg, sobald sie dort bestätigt steht. Beim nächsten Öffnen desselben Arbeitsordners eingespielt („n Änderungen vom letzten Mal
  wiederhergestellt.“), auch nach einem halb geschriebenen Stand. Hat ein anderes Gerät dorthin geschrieben, bleibt dessen Stand, nur neue Dateien kommen dazu. Vorher bis 1,5 s
  (im Dauerbetrieb länger) nur im Arbeitsspeicher. Ohne App-Speicher wird sofort auf die Karte geschrieben.
- **Reihenfolge:** `ArbeitSpeicher.speichern` schreibt nacheinander, der neueste Stand zuletzt (vorher konnten sich zwei Läufe überholen, der ältere blieb liegen). Spätestens nach 10 s
  (App-Speicher 5 s) wird geschrieben, auch wenn ständig etwas kommt.
- **„In den Tresor umziehen“ auf derselben Karte (Fehler seit 0.4.37):** die App schrieb bis zum Neustart weiter in den ALTEN Ordner und las danach den neuen – was dazwischen kam, fehlte.
  Jetzt zählt Karte + Platz (`arbeitKennung`). Früher so Verlorenes liegt noch im alten Ordner: steht dort etwas, das hier fehlt, bietet eine Zeile „Dazulegen“ an (`[data-alter-ordner]`, `alterOrdnerLesen`, einmal je Stand, `do-alter-ordner-v1`). Bewusst nicht von selbst – dort steht auch, was inzwischen übergeben oder entfernt wurde.
- **Speicher voll:** scheitert das Speichern im App-Speicher, steht es als bleibende Zeile über der Seite (`[data-speicher-voll]`), bis es wieder geht (vorher still).
- **Tipp-Brücke:** angefangene Eingaben (Stift-Formular, „Text bearbeiten“) bleiben bis Übernehmen/Abbrechen (`entwurfMerken` in `src/formular.ts`, nur im Speicher der Sitzung), auch wenn die
  Zeile die Liste wechselt oder du die Seite wechselst.
- Pro-Tresor-Sammeln (`vault-db.js`) trifft hier nicht zu: der Organizer schreibt nur Übergaben in den Tresor. Probe `tests/verlust-probe.mjs` (24), Gegenprobe gegen 0.4.50 9a79408 ROT in
  jedem Teil. **Grenze:** am Gerät ungeprüft (Karte in Node nachgestellt).

## 0.4.50 Drittes Ziel „Private Brain Pro“ (HS5 21.12.2026, Zweig `claude/do-private-brain`; Fassung 0.4.50, Code 90, Vorrat v71) – **veröffentlicht 22.12.** Android und Windows (Läufe 50939897708/50941121555, Release `v0.4.50`, Nachweis `docs/VEROEFFENTLICHUNG-0.4.50.json`), nicht erneut ausgeben; nächste 0.4.51 (Code 91)

- **Format (von der PB-Sitzung festgelegt):** Fach `eingang-private-brain` (Tresor-Kanon, `Fach.java` hat es schon), Vertrag `familienakte-uebergabe/1`, quelle „datei-organizer“,
  ziel „private-brain“; je Datei eine Übergabe, zuletzt `organizer-index.json` mit genau diesen Dateien (wie FA → `eingang-private-akte`). Die Quittung liest PB („im-eingang“).
- **App (`src/pro-tresor.ts`):** `TresorZiel` + „private-brain“ („Private Brain Pro“), `TRESOR_ZIEL_LISTE`, `mitArtikel` (App-Name ohne „die“). Karte „An die Akte übergeben“: dritter Knopf
  „An Private Brain Pro“; Ziel-Zeile (eigenständig, mit Tresor): dritte Wahl „Private Brain Pro (über Pro-Tresor)“; im Rahmen mit drei Zielen der Hülle Haken nebeneinander,
  Knopf „An die Familienakte und Private Brain Pro übergeben“. **Hülle:** `DoTresorPlugin.senden` lässt „private-brain“ zu. **Windows:** hat keinen Pro-Tresor-Weg (kein DoTresor in der Engine) –
  dort gibt es das Ziel nicht, wie bei den zwei Akten.
- **Nie mehr Daten verlieren beim Hinzufügen (HS5/Klaus 21.12., Gerätefund: „eine PDF importiert, alle anderen waren weg“; `src/app.tsx` `einlesenAus`):**
  jeder Einstieg legt DAZU, sobald die Liste nicht leer ist – auch ein anderer Ordner (bis 0.4.49 Rückfrage „OK = ersetzen“; Testordner, Ordner am PC, Ordner auf dem Gerät, „Zuletzt“).
  Ersetzt wird nur noch über „Neu beginnen“/„Leeren“. Gleicher Name, anderer Inhalt (einzeln gewählt, gezogen, geteilt, Scan) → eigener Pfad „Name (2).ext“ statt den Eintrag samt Text,
  Stapel-Stand und Gerätekopie zu überschreiben; gleicher Pfad und gleicher Inhalt → der vorhandene Eintrag bleibt immer (vorher nur bearbeitete). Kein Aufräumen von Gerätekopien und
  Arbeitsordner-Briefen beim Laden in eine leere Liste und beim Start mit leerer Liste oder nicht erreichbarem Arbeitsordner (dann ist der gemerkte Stand nicht geladen). Schalter `__ersetzenAlt`.
  Einstiege (alle über `einlesenAus`): Fläche (Tipp: Ordner am PC/Gerät bzw. Dateiwahl; Hineinziehen – so auch FA/PA „Im Organizer ansehen“), Einzelne Dateien, Ordner hochladen, Testordner,
  „Zuletzt“, Foto/Scan, Teilen an die App/„Öffnen mit“, Finden (Fläche, Dateiwahl), Stapel-Fenster (Trennung stimmt, Hintergrund), automatischer Lauf, Weitermachen, „Selbst prüfen“/„Nur einlesen“.
  Probe `tests/dazu-probe.mjs` (25: Ausgangslage getrennter Stapel + Scan + Brief mit Gerätekopien, sieben Einstiege, Fälle a–e inkl. Update von 0.4.49), Gegenprobe gegen 76fe197 ROT (11),
  Selbst-Gegenprobe (gemerkter Stand gelöscht) ROT; `ersetzen-probe` auf „keine Rückfrage, dazu“ umgestellt (8).
- **Nachtrag HS5 21.12. 22:27 („erst proben, dann mergen“): ein Eintrag wird beim Einlesen NIE ersetzt** (`src/dazu.ts` `dazuLegen`, gilt für jeden Einstieg): gleicher Inhalt → der alte bleibt
  (fehlender Text wird ergänzt), geändert → „Name (2)“ dazu, gerade nicht lesbar → der alte bleibt. Jede Datei aus einem Ordner merkt ihren Ordner (`Datei.quelle`, ein Ordner-Handle je Name);
  `original()` gibt nur heraus, was zur Prüfsumme des Eintrags passt (sonst „fehlt“ mit Grund – nie ein vertauschtes Dokument an die Akte).
  **Arbeitsordner nicht erreichbar:** Hinzufügen wird mit Grund abgelehnt, Geteiltes wartet, nichts wird aufgeräumt; der Merker `do-arbeit-getrennt` hält Kopien und Briefe auch, wenn inzwischen
  ein anderer Arbeitsordner gewählt ist (auch „Freigeben“/„Verwerfen“; „Leeren“ hebt ihn auf). **Arbeitsordner wählen überschreibt nie:** liegt dort eine Liste, werden beide zusammengelegt
  (vorher überschrieb die hiesige die dortige); ist sie nicht lesbar, wird nicht umgestellt. „Finden“ hat die Ablage nur bei leerer Liste.
  Probe `tests/dazu-wege-probe.mjs` (23; Teile S Stapel-Fenster, O Ordner der App/Zuletzt/zweiter Ordner/Teilen/Übergabe, P Ordner am PC, A Arbeitsordner fehlt), Gegenprobe gegen 76fe197 ROT (17, jeder Teil).
- Probe `tests/private-brain-probe.mjs` (13), Gegenprobe gegen 0.4.49 76fe197 ROT (8); `ui-probe` erwartet drei Tresor-Knöpfe. Fotos `docs/vorschau/0.4.50/private-brain-*`. Am Gerät ungeprüft.

## 0.4.49 (Code 89, Vorrat v70; HS5 21.12.2026, Sammel mit FA 2.28.133) – **veröffentlicht 21.12.** Android und Windows (Läufe 50807265377/50808677626, Release `v0.4.49`, Nachweis `docs/VEROEFFENTLICHUNG-0.4.49.json`), nicht erneut ausgeben; nächste 0.4.50 (Code 90)

- Fassung 0.4.49 in allen Versionsdateien (`package.json`, `package-lock.json`, `android/app/build.gradle` Code 89, `windows/` package/Cargo/Cargo.lock (nur `datei-organizer-pro`)/tauri.conf,
  `src/public/version.json`, `FASSUNG` in `src/app.tsx`), Vorrat `datei-organizer-v70`. Inhalt gegenüber 0.4.48 (ece7a3b): #214 Unten frei. `KERN_STAND` unverändert (2.28.132).
  „Was ist neu“ (Hilfe) um eine Zeile ergänzt. Der FA-Klon wird nicht nachgezogen (FA 2.28.133 hat „unten frei“ selbst).

## 0.4.49 Unten frei (HS5 21.12.2026, wie Familienakte 2.28.133 #451 – Gerätefund Klaus: Tablet quer, Android-Navigationsleiste eingeblendet, Leisten unten lagen darunter; Zweig `claude/do-unten-frei`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Hülle (`MainActivity`):** eigener Hörer an der WebView (den der Fensterwurzel hält Capacitors SystemBars), misst die sichtbare Navigationsleiste minus das schon gehaltene
  Polster der Fensterwurzel und setzt sie als CSS-Variable **`--unten-frei`** (CSS-px; 0 = Variable weg), auch nach jedem `onPageFinished`; die Ränder gehen unverändert an die WebView.
- **Seite:** ab Werk `--unten-frei: env(safe-area-inset-bottom, 0px)`; was unten am Rand steht, steht mindestens 8 px darüber: Fuß, Fenster (`.modal-backdrop`, Backup-Frage),
  Stapel-Fenster samt Knopfleiste (Höhe und Polster, Override in `src/styles.css`, das Paket bleibt byte-gleich), Griff der Seitenleiste (`src/griff.ts`, Grenze beim Zeichnen –
  geht die Leiste wieder, steht er am gemerkten Platz), ⓘ-Fenster (`src/ui.tsx`). Messen in `src/unten-frei.ts` (`untenFrei`, `beiUntenFrei`). **Regel für Neues:** unten
  fixiert = `calc(<Abstand> + var(--unten-frei))`. Kein ✦ und keine Toasts unten im eigenständigen Organizer (Update-Meldung steht oben).
- Proben `tests/unten-frei-probe.mjs` (12, 360×740 und 1280×800, simulierte Systemleiste 48 px; ohne Leiste unverändert), Gegenprobe gegen 0.4.48 ece7a3b ROT (4);
  `test-native` +2 (mit Gegenprobe, 112). Fotos `docs/vorschau/0.4.49/unten-frei-{,seite-}{360,1280}.png`. **Grenzen:** am Gerät ungeprüft, Java nur in der CI gebaut.

## 0.4.48 (Code 88, Vorrat v69; HS5/Klaus 20.12.2026, Sammel mit FA 2.28.132) – **veröffentlicht 20.12.** Android und Windows (Läufe 50691361725/50692117265, Release `v0.4.48`, Nachweis `docs/VEROEFFENTLICHUNG-0.4.48.json`), nicht erneut ausgeben; nächste 0.4.49 (Code 89)

- Fassung 0.4.48 in allen Versionsdateien (`package.json`, `package-lock.json`, `android/app/build.gradle` Code 88, `windows/` package/Cargo/Cargo.lock (nur `datei-organizer-pro`)/tauri.conf,
  `src/public/version.json`, `FASSUNG` in `src/app.tsx`), Vorrat `datei-organizer-v69`. Inhalt gegenüber 0.4.47 (cd85255): #207 halber Stapel, #208 Herkunft/Absender-Schnitt/Titel,
  #209 Lesen-Zeile, #210 Gehalt 2004/Lexware/Vorschau 60 s, #211 Neu auswerten/Nummern/Gehalt ohne Netto-Block. `KERN_STAND` 2.28.132. „Was ist neu“ (Hilfe) um sieben Zeilen ergänzt.

## 0.4.48 Gehaltsabrechnungen 2004, Vorschau 60 s (HS5/Klaus 20.12.2026, Gerätefunde; Zweig `claude/do-gehalt-2004`, baut auf #208) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Tabellenkopf nie Absender (Kern `istTabellenkopf` in `lib/erkennen.ts`):** „SV-Tage KV RV AV PV St-Tage SV-AG Anteil“ war Arbeitgeber („Arbeitgeber auf der Gehaltsabrechnung
  (Betriebsstätte)“) – „Betriebsstätte“ am Zeilenende nahm die nächste Zeile (`\s*` über den Zeilenumbruch). Jetzt nur in derselben Zeile, und eine Zeile aus ≥ 3 Wörtern, davon ≥ ¾ Kürzel
  (bis 4 Großbuchstaben, „SV-Tage“) oder Spaltenwörter, ohne Rechtsform („SV-AG“ zählt nicht), ist nie Absender (`absenderSauber` → offen). Schalter `__tabellenkopfAlt`.
- **Auszahlung aus der Monatsspalte (`betragLohn`):** steht über der Tabelle ein Spaltenkopf „Jahr/kumuliert/Jahressumme/lfd. Jahr/bis lfd. Monat“ (Zeile ohne Ziffern), zählt die Monatsspalte
  (Reihenfolge Monat/Jahr aus dem Kopf), auch für die Netto-Probe; vorher nahm er die rechte (Jahres-)Spalte bzw. nur die erste Zahl nach „Auszahlung“. Schalter `__lohnJahrAlt`.
- **Plausibilität über die Monate (`lib/lohnreihe.ts`, neu, Kern):** wächst die Auszahlung eines Arbeitgebers in ≥ 3 Abrechnungen wie eine Summe (je Monat Abstand ≥ 20 % des ersten Werts dazu,
  am Ende ≥ 1,5-fach), wird der Betrag unsicher („Auszahlung steigt Monat für Monat wie eine Jahressumme – bitte prüfen“); von dir/KI Gesetztes bleibt. Läuft nach dem Vorbild-Abgleich
  (`src/app.tsx`). Schalter `__lohnReiheAlt`. Probe `scripts/run-gehalt-2004-tests.mjs` (15, im Bau), Gegenprobe gegen cd85255 ROT (4, darunter genau der Gerätefund).
  Prüfstapel (29 Ordner, 4484 Stücke) gegen #208: alle fünf Felder unverändert; Betrag auf 5250 Texten unverändert.
- **Lexware-Aufbau (HS5 18:03/18:07, Klaus' Bilder, erfundener Nachbau):** Auszahlung im Block „Aufgelaufene Jahreswerte“ bzw. größer als das Gesamt-Brutto des Monats (kleinster
  Gesamt-Brutto-Wert) ist nie der Betrag; bleiben zwei, gilt die kleinere (`betragLohn`, Schalter `__jahrblockAlt`). Person „Herr zus“: der Name im Anschriftfeld beginnt groß und ist
  kein Kürzel (`istNamensWort`, Schalter `__nameKleinAlt`). Negativer Hauptbetrag einer Gehaltsabrechnung (Dezember „-800,00“ aus den Netto-Abzügen) bleibt unsicher. **Rollen wie BookLedgerPro**
  (`lohnbuchung.js`): `lohnsteuer`, `soli`, `kirchensteuer`, `sv-an` neu in `BETRAG_ROLLEN` (dazu `brutto`, `netto`, `auszahlung`), aus `gehaltLesen`; Gegenprüfung Netto ≈ Brutto − Steuern −
  SV-Anteil (± 1 €) → sonst Brutto/Netto „bitte prüfen“; Hauptbetrag bleibt die Monats-Auszahlung (Schalter `__lohnRollenAlt`). Jahreswerte als eigene Rollen (`jahr*`) nicht gebaut.
  Probe `run-gehalt-2004` jetzt 23 (Gegenprobe gegen cd85255 ROT 8: genau 11.781,89 € und „Herr zus“). Prüfstapel gegen #208: Person +1 richtig, sonst gleich; Betrag auf 5250 Texten gleich.
- **Vorschau wartet 60 s (`src/seiten.tsx`):** statt 20 s, während des Wartens „Vorschau wird gezeichnet … 22 s“ (`[data-vorschau-sekunden]`), „Erneut versuchen“ bleibt. Schalter
  `__vorschau20Alt`. Probe `tests/vorschau-frist-probe.mjs` (5, Original kommt nach 24 s), Gegenprobe gegen cd85255 ROT (3).

## 0.4.48 Neu auswerten, Nummern nie Feldwort, Gehalt ohne Netto-Block (HS5/Klaus 20.12.2026, Zweig `claude/do-neu-auswerten`, baut auf #210) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **„Neu auswerten (n)“** (Klaus: nach dem Update stehen noch Werte aus dem alten Lesen): Briefe markieren (Liste „Briefe“ auf der Ordner-Seite, auch fertig bestätigte;
  ebenso in „Bitte prüfen“) → Knopf neben „Mit KI bearbeiten“ (`[data-ordner-neu-auswerten]`/`[data-neu-auswerten]`) → Karte mit alt → neu je Feld und Haken (`src/neu-auswerten.tsx`);
  heutige Regeln auf den gespeicherten Text, keine neue Texterkennung (Kern `lib/neu-auswerten.ts`: `neuAuswertenVorschau`, `neuAuswertenAnwenden`). Felder „von dir“ ab Werk ohne Haken (wählbar),
  sonst an; übernommen werden nur angehakte Felder, sie verlieren ihre Bestätigung (wieder prüfen), unveränderte bleiben bestätigt; danach „Rückgängig“. Das automatische „Neu einordnen“
  (#201, Knopf in der Siebe-Karte) bleibt wie es war.
- **Nummer nie ein Feldwort** (Gerätefund „Nummern: Personalnummer: Geburtsdatum“ aus dem Tabellenkopf): ein Nummernwert braucht eine Ziffer (Aktenzeichen: Ziffer oder „/“); steht das Feldwort im
  Tabellenkopf, gilt der Wert derselben Spalte darunter (`nummerWert` in `lib/erkennen.ts`, Schalter `__nummerFeldwortAlt`). Prüfstapel: 86 Satzreste weg („angeben“, „Nachricht“, „IBAN“), 0 echte verloren.
- **Gehaltsabrechnung ohne Netto-Block** (Gerätefund Aug 2012 mit 9.000,00 €): `betragLohn` nimmt dann die unterste Auszahlung/Überweisung/Netto-Zeile – nie mit Jahreswerten, nie über dem
  Monats-Brutto, nie ein Abzug „-40,00“, IBAN-Ziffern (auch OCR „DEOO“) nie im Betrag; sicher nur ≤ Monats-Brutto. Ohne solche Zeile bleibt der Betrag unsicher. Nicht für Rechnungen,
  Bescheinigungen, Bescheide, Kontoauszüge. Schalter `__ohneNettoAlt`. Gate: Brutto-/Bezüge-Wort und ein Lohnwort (Lohnsteuer, KV/RV …, Steuerklasse). Ohne Brutto zum Vergleich ist nur eine eindeutige Auszahlung/Zahlbetrag-Zeile sicher.
  Prüfstapel gegen #210 (Siebe, 5250 Texte): 23 Gehaltsabrechnungen Brutto → Auszahlung (Stichprobe richtig), keine sicher → unsicher, keine Nicht-Gehaltsunterlage geändert; Absender, Person, Frist unverändert.
- Proben `scripts/run-neu-auswerten-tests.mjs` (25, im Bau), Gegenprobe gegen cd85255 ROT (8); `tests/neu-auswerten-probe.mjs` (13, App), Gegenprobe ROT. Fotos `docs/vorschau/0.4.48/neu-auswerten-*`.

## 0.4.48 Herkunft je Brief, Absender-Schnitt, Titel nie nur Datum (HS5 20.12.2026, Klaus: ~60 Unterlagen aus einer früheren Übergabe desselben Scan-Ordners; Zweig `claude/do-herkunft`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Anlass:** neu getrennte Briefe haben (ressourcenSchlank, andere Trennung) andere Bytes – die Akte erkannte eine erneute Übergabe nur an Prüfsumme oder Name+Größe, es entstanden Doppelte.
- **Herkunft (Kern `lib/typen.ts` `Herkunft`, Index `herkunft: { datei, groesse?, seiten }`, Seiten 1-basiert):** jeder getrennte Brief trägt Quelldatei, deren Größe und seine Seiten
  (`alsQuellDatei(…, quelle)` in `src/stapel-fenster.tsx`, aus Lauf und Stapel-Fenster; `einlesenAus` übernimmt sie in die `Datei`); ganze Dateien haben keine. Die Akte (FA-PR) erkennt daran
  denselben Brief und aktualisiert die vorhandene Unterlage. Schalter `__herkunftAlt`. Probe `tests/herkunft-probe.mjs` (5, Lauf + Neuladen + Übergabe), Gegenprobe gegen cd85255 ROT (2).
- **Absender-Schnitt (`absenderSchnitt` in `lib/erkennen.ts`, über `absenderSauber`):** an „*“ („Firma GmbH*Straße 6*PLZ Ort“), vor einer Feldnummer („ 5. Einbehaltener …“) und vor einem
  Formularwort hinter der Rechtsform. Schalter `__absenderSchnittAlt`. **Titel nie nur ein Datum** (`namensVorschlag`): ohne Art und Absender „Unterlage · Datum“ (`__titelNurDatumAlt`).
  `KERN_STAND` 2.28.132. Probe `scripts/run-absender-schnitt-tests.mjs` (14, im Bau), Gegenprobe gegen cd85255 ROT (7). Prüfstapel (29 Ordner, 4484 Stücke) gegen cd85255: Absender nur neu richtig 1,
  nur alt richtig 0; Bereich, Art, Person, Frist unverändert.
## 0.4.48 Lesen-Zeile deutlich (HS5/Klaus 20.12.2026: „▶ Lesen: Schnell · PDF mit Text: vorhandenen nutzen“ schwer zu erkennen, am Handy noch schwerer; Zweig `claude/do-lese-zeile`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- `LeseWahlZeile` (`src/seiten.tsx`, `.lese-wahl` in `src/styles.css`): Gewicht 600 in Textfarbe statt grau, 13 px, eigener Pfeil 14 px (dreht beim Öffnen), die Lesart („Schnell“/„Genau“) als Wort
  hervorgehoben (Türkis auf hellem Grund), Handy kurz „PDF-Text: nutzen“ (`KurzWort`), eine Zeile ≤ 32 px; bleibt im Lauf sichtbar. Gilt auch im Klon (FA/PA).
- Probe `tests/lese-zeile-probe.mjs` (8, 360/1280, im Lauf), Gegenprobe gegen cd85255 ROT (7). Fotos `docs/vorschau/0.4.48/lese-zeile-{360,1280}.png`.
## 0.4.48 Halber Stapel nach dem Update (HS5 20.12.2026, Gerätefund: Klaus installierte FA 2.28.131, während 2.28.130 bei „Briefe speichern 28 von 36“ stand; Zweig `claude/do-halbe-stapel`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Ursache:** bis 0.4.46 kam ein Stapel schon nach dem ERSTEN gespeicherten Brief in die Erledigt-Liste des Laufs (`do-nachtlauf-v1` `erledigt`); 0.4.47 setzte diesen
  Stand fort und ließ den Stapel aus – die übrigen Briefe fehlten still (#204 half nur für Stände, die 0.4.47 selbst geschrieben hat).
- **Jetzt (`src/nachtlauf.tsx`):** beim Start/Fortsetzen wird ein halber Stapel (Briefe dieses Stapels gespeichert, aber nicht alle „Brief k von n“, `briefeGespeichert`) aus der
  Erledigt-Liste genommen; der Motor liest ihn nur, wenn er ihn nicht selbst als erledigt kennt (er merkt erst nach dem letzten Brief – ganz getrennte, später übergebene Stapel
  werden darum nicht neu angelegt), angelegt werden nur die fehlenden Briefe. Schalter `__halbeStapelAlt`.
- Probe `tests/halber-stapel-probe.mjs` (6: die ALTE Fassung b71ac8a = 0.4.46 trennt, der 4. Brief hängt, dann Update auf die neue Fassung im selben Speicher → 5 von 5, kein „_2“),
  Gegenprobe gegen 0.4.47 cd85255 ROT (3 von 5).

## 0.4.47 (Code 87, Vorrat v68; HS5/Klaus 20.12.2026, Sammel mit FA 2.28.131) – **veröffentlicht 20.12.** Android und Windows (Läufe 50644209194/50645025651, Release `v0.4.47`, Nachweis `docs/VEROEFFENTLICHUNG-0.4.47.json`), nicht erneut ausgeben; nächste 0.4.48 (Code 88)

- Fassung 0.4.47 in allen Versionsdateien (`package.json`, `package-lock.json`, `android/app/build.gradle` Code 87, `windows/` package/Cargo/Cargo.lock (nur `datei-organizer-pro`)/tauri.conf,
  `src/public/version.json`, `FASSUNG` in `src/app.tsx`), Vorrat `datei-organizer-v68`. Inhalt gegenüber 0.4.46 (b71ac8a): #200 Kontoauszüge, #201 Personen der Akte → neu einordnen,
  #202 Titel wandert mit / Sammel-Bearbeiten, #203 Griff der Seitenleiste, #204 Briefe speichern schnell (Paket @ FA 0878e41) und Teil fortsetzen. `KERN_STAND` 2.28.131 (seit #200).
  „Was ist neu“ (Hilfe) um sechs Zeilen ergänzt.

## 0.4.47 Griff der Seitenleiste greifbar (HS5/Klaus 20.12.2026, wie FA #444 `useNahGross`, Zweig `claude/do-131-griff`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- `src/griff.ts` (Muster FA #444 @ 09a8856 `app/fliegend.tsx`, `useNahGross`/`useFangzone` wörtlich): Maus/Stift ≈ 40 px → `data-nah`, Finger → `data-fasst`
  (sichtbar 27 × 114 statt 18 × 76 über Breite/Höhe, nie `scale`, nach dem Loslassen klein); **Fangzone** ≥ 44 px (wächst mit der Schrift) nur, wo darunter nichts
  Bedienbares liegt – keine unsichtbare Fläche, ein Knopf daneben bleibt tippbar; `useSenkrecht`: Griff senkrecht lösbar (ab 6 px, ein Tipp öffnet wie bisher),
  dockt < 24 px am Platz ab Werk an, bleibt ganz im Fenster, Lage `do-seitenleiste-lage-v1`; `touch-action: none`. Schalter `__griffNahAlt`, `__fangzoneAlt`.
  Probe `tests/griff-probe.mjs` (14, CDP-Finger + Maus), Gegenprobe gegen 3a7c86b ROT (6); gegen den ersten Stand von #203 (51ff557, unsichtbare Fläche) ebenfalls ROT.

## 2.28.131 / 0.4.47 Briefe speichern schnell (HS5/Klaus 20.12.2026, Gerätefund FA 2.28.130 + DO 0.4.46: „speichert 6 → 17 von 36“ in 3,5 h, „Rest ≈“ stand; Zweig `claude/do-131-speichern`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Ursache:** viele Scanner legen EIN Ressourcen-Verzeichnis mit allen Seitenbildern an; `copyPages` nahm in jeden Teil alle Bilder mit (35 Teile eines 70-Seiten-Scans 1.470 MB
  statt 42 MB) – Brücke, `_Organizer-Arbeit` und Einlesen schleppten den ganzen Stapel je Brief.
- **Paket @ FA main 0878e41 (FA #445 gemergt):** `ressourcenSchlank` (`stapel-werkzeug/kern/index.ts`, nur die genutzten XObjects je Seite, Original unverändert), Restzeit mit der Speicherphase
  (`msBrief`, `briefeJeDatei`; Speichern ist keine Lesezeit). Laufender Stand bleibt. Schalter `__ressourcenSchlankAus`, `__restOhneSpeichernAlt`.
- Probe `scripts/run-stapel-speichern-tests.mjs` (14, byte-gleich mit FA, im Bau), Gegenprobe ROT (10). Messung `tests/_speichern-messung.mjs` (kein CI-Schritt; 72 Seiten, 36 Briefe,
  gemeinsame Bilder, Ordner der App nachgestellt): vorher 4.711 ms je Brief und 1.512 MB in den Arbeitsordner, jetzt 230 ms und 22 MB.
- **Teil fortsetzen (`src/nachtlauf.tsx`):** bis 0.4.46 galt ein Stapel nach einem Neustart mitten im Speichern als erledigt (DO-Stand nach dem ERSTEN Brief, `schonGetrennt` bei
  einem Brief in der Liste) – die übrigen Briefe fehlten still. Jetzt erledigt erst mit dem letzten Brief (`uebergebenEinzeln` k/n), „schon getrennt“ nur, wenn alle „Brief k von n“
  da sind (`briefeGespeichert`; Merker `do-stapel-briefe-v1` ergänzt statt ersetzt), schon gespeicherte Briefe werden beim Fortsetzen nicht noch einmal angelegt. Schalter
  `__teilFortsetzenAlt`. Probe `tests/teil-fortsetzen-probe.mjs` (7, der 4. Brief hängt, neu geladen), Gegenprobe gegen 3a7c86b ROT (nur 3 von 5, 3× zurückgelesen).
- **Kein zweites Lesen je Brief (Klaus' Foto: „0 von 1 Dateien gelesen“ je gespeichertem Brief):** das war `einlesenAus` des Organizers – jeder Teil wurde aus dem
  Arbeitsordner über die Brücke zurückgelesen, dann SHA-256, Prüfkern, PDF-Kennung (Text kam schon aus dem Lauf, keine zweite Texterkennung). Jetzt nimmt das Einlesen die Bytes
  aus dem Speicher (`alsQuellDatei`, einmalig; Schalter `__teilZurueckLesenAlt`), Lieferungen des Laufs sind `still` (keine zweite Fortschrittszeile, keine Hinweis-Meldung; Fehler bleiben).
- **Ältere Stände (Messung, 72 Seiten/36 Briefe):** 0.4.44 (da998f5) 4.464 ms je Brief, 0.4.46 (b71ac8a) 4.492 ms, je 1.512 MB – gleich langsam; vor 0.4.43 (3231e03, 8ae6aaa) mit der
  Messung nicht vergleichbar (anderer Ablauf). Das Kopieren aller Bilder steckt seit jeher in `stapelZerlegen`; mit 0.4.43 kam Schreiben + Zurücklesen über die Brücke je Brief dazu.

## 2.28.131 / 0.4.47 Titel wandert mit, Sammel-Bearbeiten (HS5/Klaus 20.12.2026, Zweig `claude/do-131-titel`, baut auf #201) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Kern `lib/titelmuster.ts` (Meister hier, die FA zieht byte-gleich nach – Akte-Bibliothek, FA-125):** `titelMusterLernen(titel, daten)` zerlegt einen umbenannten Titel in feste und
  wechselnde Teile (Art, Absender, Person, Datum in 12 Schreibweisen – auch „MM JJJJ“, weil „/“ im Dateinamen zu Leerzeichen wird –, Zeitraum); null ohne wechselnden Teil.
  `titelAusMuster(muster, daten)` (null, wenn eine Angabe fehlt), `gleicheGruppe` (gleiche Art + gleicher Absender oder gemeinsame starke Kennung/Konto).
- **App:** nach dem Umbenennen (Stift „Name“) Karte „Auch n weitere so benennen?“ (`[data-titel-angebot]`, Vorschau alt → neu, `src/titel-angebot.tsx`), danach „✓ n benannt · Rückgängig“;
  selbst Umbenanntes (`Datei.titelVonHand`) wird nie überschrieben. **Sammel-Bearbeiten** (`src/sammel.tsx`): in „Bitte prüfen“ mit ≥ 2 Haken „Gemeinsam ändern (n)“ → Absender, Person,
  Bereich, Art oder Titelmuster für alle, Vorschau alt → neu, wie der Stift (Verlauf, Lernen, Quelle „du“), danach „Rückgängig“ (Dateien, Verlauf, Gelerntes von vorher).
- Proben `scripts/run-titelmuster-tests.mjs` (9, im Bau; Datum auch aus Anfang/Ende des Zeitraums), Gegenprobe gegen 3a7c86b ROT (8); `tests/titel-sammel-probe.mjs` (7, App), Gegenprobe ROT.

## 2.28.131 / 0.4.47 Personen der Akte → neu einordnen (HS5/Klaus 20.12.2026, Zweig `claude/do-131-personen`, baut auf #200) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Anlass:** ~250 Briefe sind sortiert/teils übergeben, danach trägt Klaus in der Akte Personen nach (Name, Anschrift, Konto, SV-/Personalnummer …).
- **Personen geändert:** `DO_RAHMEN.personenStand?()` (Kennwort/Hash der Personen, FA baut die Brücke) + Ereignis `do-rahmen-personen` am Fenster (auch beim Fokus geprüft, Merker
  `do-personen-stand-v1`): Haushalt neu lesen, die Liste neu einordnen wie beim Kernwechsel (`neuEinordnenLauf` in `src/app.tsx`, EIN Lauf, ein laufender wird abgelöst), Meldung
  „Personen in der Akte geändert – n Dateien werden neu eingeordnet …“. Offene/automatische Felder kommen neu (Person aus der Akte geht jetzt auch vor „Familie X“).
- **Widerspruch nie still (Kern `neuEinordnen`):** bestätigte oder per Stift gesetzte Person bleibt im Wert; ordnet die Akte über eine Nummer (`personImText` Treffer „nummer“) sicher eine
  andere Person zu → „bitte prüfen: die Akte ordnet „X“ zu (nummer) – gespeichert „Y““, Bestätigung des Felds weg, Haken verfällt (`hakenFp` zählt „bitte prüfen“ mit), Index
  `sicherheit` = „bitte prüfen“ (auch bei Quelle „du“). Schalter `__personKonfliktAlt`.
- **Zahlendreher (`lib/vorbild.ts`, `zahlendreher`):** Kennung, die nur in einer Ziffer oder zwei benachbarten vertauschten von der eines bestätigten Dokuments abweicht (≥ 6 Zeichen,
  ≥ 5 Ziffern), und die Person ist eine andere/offen → „bitte prüfen: Personalnummer …1032 fast wie …1023 bei „…“ (Ole Probe) – Zahlendreher?“. Rohwerte nur im Speicher. Schalter `__zahlendreherAlt`.
- **Von Hand:** Knopf „Neu einordnen“ in der Siebe-Karte (`[data-neu-einordnen]`, mit Haken in „Bitte prüfen“ nur die gewählten), derselbe Lauf (`z.neuEinordnenHand`).
- Proben `scripts/run-personen-neu-tests.mjs` (12, im Bau), Gegenprobe gegen 3a7c86b ROT (7); `tests/personen-neu-probe.mjs` (9, App), Gegenprobe ROT (7).

## 2.28.131 / 0.4.47 Kontoauszüge (HS5/Klaus 20.12.2026, Gerätefund: Kontoinhaber als Absender, Zweig `claude/do-131-kontoauszug`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Absender = Bank (Kern, FA/PA ziehen nach):** `lib/konto.ts` (neu; Konto-Kennung, IBAN-Berichtigung, Kontoinhaber aus `lib/vorbild.ts` hierher gezogen, dort re-exportiert):
  `bankImKontoauszug` – Bank im Kopf (Zeilen vor der ersten Buchung), sonst im Fuß, sonst eindeutige BLZ der eigenen IBAN; Gegenkonten in Buchungszeilen nie; „Sparkasse X Kontoauszug 1/2026“
  → „Sparkasse X“; Kassen, die keine Bank sind (Geschäfts-/Kranken-/Stadtkasse …), nie. Im 4. Sieb (`lib/siebe.ts`): Kontoinhaber („Kontoinhaber:“, Anschriftfeld, „Herrn/Frau …“, dein Name)
  nie Absender (`istKontoinhaber`); ohne Bank bleibt er offen („… ist der Kontoinhaber“), eine Buchungszeile ebenso; das Vorbild desselben Kontos füllt ihn danach. **Person** = Kontoinhaber
  („Kontoinhaber:“ geht vor bloßer Anrede „Frau X“/„Familie X“). Neu einordnen ersetzt einen bestätigten Kontoinhaber-Absender. `KERN_STAND` 2.28.131. Schalter `__kontoauszugAlt`.
- **Vorzeichen (`lib/vorzeichen.ts`, ganzer Betrags-Leser):** vor-/nachgestelltes Minus („59,90-“), „S/H“, „Soll/Haben“, „DR/CR“ am Betrag, Spalte unter einer Kopfzeile „Soll | Haben“
  (nur `betraegeLesen`); `felder.betrag` mit „-“, `centAus` liest das Minus. Schalter `__vorzeichenAlt`. Dazu Betrag vierstellig ohne Tausenderpunkt („2940,95“ – vorher „940,95“) und
  kein Jahr davor („2026 550,00“ – vorher „026.550,00“) in `betraegeLesen` und `erkenneBetrag`.
- **Kopfzahlen:** beim Kontoauszug nur die Rollen `saldo-alt`, `saldo-neu`, `gutschriften`, `belastungen` (neu in `BETRAG_ROLLEN`), keine Einzelbuchungen; Hauptbetrag = neuer Saldo;
  gedruckter Zeitraum → `Datei.zeitraum` (Index `zeitraum: { von, bis }`, `zeitraumImKontoauszug`, kein Raten aus Buchungen).
- **Messung** (72 Kontoauszüge mit Soll): Absender sicher richtig 64 → 67, sicher falsch 3 → 1, offen 5 → 4; Person sicher richtig 0 → 4 (Soll meist „Vorname Nachname“, Anschriftfeld
  „Frau X“). Prüfstapel 7632: Betrag 266 Werte anders (63 nur Vorzeichen wie gedruckt, 65 Jahr/Ziffer davor weg, 13 vierstellig ganz, übrige neuer Saldo bzw. statt Jahr-Betrag-Gemisch).
- **Wer überschrieb den Bank-Absender (HS5-Präzisierung):** die alte Regel „erste Zeile mit Anschrift darunter“ nahm den Kontoinhaber oben im Anschriftblock sicher als Absender,
  der Vorbild-Abgleich gab ihn (auch einen per KI bestätigten) an alle Auszüge desselben Kontos weiter, der KI-Auftrag erlaubte „bei einer Person ihr Platzhalter“. Jetzt: Inhaber-Absender
  ist kein Vorbild und wird nicht übernommen (`absenderFuerKontoauszug` in `lib/konto.ts`, genutzt in `lib/vorbild.ts` und `planUebernehmen`), KI-Auftrag „beim Kontoauszug die Bank,
  nie der Kontoinhaber“.
- Probe `scripts/run-kontoauszug-tests.mjs` (28, im Bau), Gegenprobe gegen 3a7c86b ROT (24); `run-betraege-tests` erwartet die Retoure „-10,00“ jetzt negativ.

## 0.4.46 (Code 86, Vorrat v67; HS5/Klaus 19.12.2026, Sammel mit FA 2.28.130) – **veröffentlicht 19.12.** Android und Windows (Läufe 50538442000/50539037692, Release `v0.4.46`, Nachweis `docs/VEROEFFENTLICHUNG-0.4.46.json`), nicht erneut ausgeben; nächste 0.4.47 (Code 87)

- Fassung 0.4.46 in allen Versionsdateien (`package.json`, `package-lock.json`, `android/app/build.gradle` Code 86, `windows/` package/Cargo (nur `datei-organizer-pro`, nicht `chrono`)/tauri.conf,
  `src/public/version.json`, `FASSUNG` in `src/app.tsx`), Vorrat `datei-organizer-v67`. Inhalt gegenüber 0.4.45 (f2fa959, nur Android ausgegeben): #196 Lesetempo (Hybrid, „Rest ≈“,
  Lesezeit im Lernbericht) und Vorbild-Abgleich, #197 Bank aus der Bankleitzahl. `KERN_STAND` unverändert (2.28.129: der Abgleich läuft eigens, die Siebe sind gleich).
  „Was ist neu“ (Hilfe) um drei Zeilen ergänzt. Windows wird mit 0.4.46 wieder ausgegeben (0.4.45 nur Android).
- **Funde beim Foto (in diesem PR):** (1) Paket @ FA `dc0a43b` (FA #439 gemergt): Restzeit auch bei einseitigen Scans – die Zeit je Seite wird über den Wechsel zur
  nächsten Datei gemessen (vorher nie „Rest ≈“ bei lauter einseitigen PDFs). (2) Laufzeile am Handy: „· Rest ≈ …“ bleibt stehen, gekürzt wird nur der Teil davor (`.lauf-rest`).
  (3) Vorbild-Abgleich: der mittlere Schritt (gleicher Absender + Art) überschreibt keine starke Kennung mehr (`MITTEL_GRUND` in `lib/vorbild.ts`); Probe `run-vorbild-tests` 30
  (Gegenprobe gegen f2fa959 ROT 16), Prüfstapel unverändert.

## 0.4.45 (Code 85, Vorrat v66; HS5/Klaus 19.12.2026: alle Pro-Varianten aktuell, #195) – **veröffentlicht 19.12. nur Android** (Lauf 50508235227, Nachweis `docs/VEROEFFENTLICHUNG-0.4.45.json`), nicht erneut ausgeben; nächste 0.4.46 (Code 86)

- Fassung 0.4.45 in allen Versionsdateien (`package.json`, `package-lock.json`, `android/app/build.gradle` Code 85, `windows/` package/Cargo/tauri.conf, `src/public/version.json`,
  `FASSUNG` in `src/app.tsx`), Vorrat `datei-organizer-v66`. Inhalt gegenüber 0.4.44 (da998f5): #192 Person/Absender ohne Rückfrage (Haushalt, „du“, Person aus der Akte),
  #193 Werkstattrechnungen (Betrieb statt Marke, „Nachname, Vorname“, Trennen nach Rechnungsnummer), #194 Bereich Auto & Mobilität/Motorrad; `KERN_STAND` 2.28.129 → einmal neu einordnen.
  „Was ist neu“ (Hilfe) um drei Zeilen ergänzt. Nach der Ausgabe: Nachweis `docs/VEROEFFENTLICHUNG-0.4.45.json`, nächste 0.4.46 (Code 86).

## 2.28.130 / 0.4.46 Lesetempo (HS5/Klaus 19.12.2026, Gerätefund in FA: nach über 24 h erst 51 von 122 Scans, Zweig `claude/do-lesetempo`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Paket @ FA 173da69 (FA #438 gemergt):** der automatische Lauf liest „Schnell“, schlecht gelesene Seiten einmal „Genau“ (Hybrid, `nachlesen`), nach 2 schlechten Seiten in Folge
  gleich „Genau“ (jede 4. Seite wieder „Schnell“, `direktGenau`); „Rest ≈ x h“ aus dem gleitenden Mittel je Seite (`restSchaetzen`/`restText`, Stand `msSeite`/`restMs`, übersteht Update).
  Probe `scripts/run-stapel-tempo-tests.mjs` (11, byte-gleich mit FA, im Bau), Gegenprobe `--gegenprobe` ROT (4).
- **Organizer:** im Rahmen liest er schlecht gelesene Seiten mit „Genau“ der Hülle (`DO_RAHMEN.ocrGenau`; vorher gab er im Rahmen gar nicht nach – der Lauf erzwang „Genau“ für jede Seite);
  Laufzeile „… · Rest ≈ x h“ (`src/nachtlauf.tsx`); Lesezeit je Seite im Lernbericht (`lesezeitMerken` in `src/lernbericht.ts`: schnell/genau samt Putzen, Putzen allein aus dem
  eigenen Lesekern; Abschnitt `lesezeit` mit `ms_je_seite`, nicht unter den Klickwegen). Probe `tests/lesetempo-probe.mjs` (5), Gegenprobe gegen 0.4.45 f2fa959 ROT (3).
- **Messung (FA `tests/ui/_lesetempo-messung.mjs`, 10 Seiten, Prüfrechner):** gut gescannt 3,7× schneller, gemischt 1,8×, ganz schlecht 0,85× (Treffer überall wie „Genau“).

## 2.28.130 / 0.4.46 Abgleich mit schon Ausgefülltem (HS5/Klaus 19.12.2026, Auftrag 2, Zweig `claude/do-lesetempo`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Kern `lib/vorbild.ts` (neu, FA/PA ziehen nach):** bestätigte bzw. von Hand geänderte Dokumente sind Vorbilder; andere mit derselben starken Kennung übernehmen Absender, Person,
  Bereich, Art (nie Datum/Betrag) sicher mit Grund „wie bestätigtes Dokument „<Name>“ · gleiche <Kennung> …<Ende>“ (Tabelle `WEITER`: Konto, Personal-, Kunden-, Vertrags-,
  Zähler-, Mitgliedsnummer, Steuernummer, Aktenzeichen, Kennzeichen nur als einziges). Konto nur aus dem Kopf (vor der ersten Buchungszeile; IBAN mit einem Lesefehler über die
  Prüfziffer berichtigt, `ibanBerichtigen`; Konto + BLZ; Kontonr mit Feldwort), „Kontoinhaber:“ als Vorschlag. Mittel (gleicher Absender + gleiche Art) nur bei Lohnunterlagen.
  Nie überschrieben: Bestätigtes, Stift, „bitte prüfen“; anderer sicherer Name → bleibt mit „Vorbild … sagt … – nicht übernommen“ (genau einmal); widersprechen sich die Vorbilder,
  gilt keiner, früher Übernommenes wird unsicher („… sagen Verschiedenes“); „unbekannt“ u. ä. ist kein Vorbild-Wert. Korrektur am Vorbild zieht nach. Gemerkt je Kennung nur ein Hash
  (`do-vorbilder-v1`). Jede Kennung gilt nur für die Dokumente, die sie tragen (kein Raten nach Zeitraum). Schalter `__vorbildAlt`.
- **App:** Abgleich nach jeder Änderung der Liste (`src/app.tsx`, Schutz gegen Endlosschleife: höchstens zweimal in Folge auf die eigene Liste). **KI:** je offenem Dokument eine Zeile
  „[Vorbild …]“ vor dem Text (maskiert wie der Text, `vorbildZeile`), Regel `VORBILD_REGEL` im Auftrag; sagt die KI etwas anderes als das Vorbild, bleibt der Vorbild-Wert,
  Feld „bitte prüfen“ mit beiden Werten (`planUebernehmen`).
- **Messung** (Prüfstapel, je Kennung das erste Dokument mit dem Soll bestätigt, 543): Absender sicher richtig 1318 → 1323, falsch 81 → 82; Person 891 → 902, falsch 49 → 49;
  Bereich 1244 → 1270, falsch 103 → 104; ohne Bestätigung 0 Änderungen.
- **Bank aus der Bankleitzahl (HS5 19.12., Zweig `claude/do-blz`):** `lib/blz-daten.ts` (nur BLZ, Bezeichnung, BIC; keine Adressen; 3622 BLZ, 3 mehrdeutig, alte BLZ bleiben für alte Auszüge)
  erzeugt nur von `tools/blz-nachziehen.mjs` (`--bundesbank <Datei> --stand <Datum>` amtlich, `--schwifty <whl>` dieselben Daten über PyPI, `--pruefen` im Bau), Herkunft `lib/blz-herkunft.json`
  (jetzt schwifty 2026.11.4 – die Bundesbank ist aus dem Netz der Sitzung gesperrt; mit der amtlichen Datei neu ziehen, sobald sie da ist). `bankAusBlz` in `lib/blz.ts`.
  Im Abgleich: Kontoauszug, Konto aus dem Kopf, Absender offen/unsicher, kein Vorbild → Bank sicher nur bei eindeutiger BLZ (Grund „Bank aus der Bankleitzahl 370 501 98 (Verzeichnis der
  Bundesbank)“); Vorbild geht vor. Schalter `__blzAlt`. Prüfstapel: alle Auszüge tragen die Platzhalter-IBAN → keine Änderung; Wirkung nur in der Probe (`run-vorbild-tests` 29, Gegenprobe gegen 41af684 ROT).
- Proben `scripts/run-vorbild-tests.mjs` (23, im Bau), Gegenprobe gegen f2fa959 ROT (13); `tests/vorbild-probe.mjs` (9, App: 12 Abrechnungen mit Personalnummer, Stift,
  Widerspruch, Ruhe nach Neustart, zwei verschiedene Vorbilder), Gegenprobe gegen f2fa959 ROT (5).

## Feste Höhen und Maße (verbindlich, Klaus/HS2 14.12.2026)

- **Werte bei 100 % Schrift:** Knopf 28 px, Hauptknopf 32 px (genau einer je Ansicht, `.haupt`), Symbolknopf 28 × 28, Inline-Feld 28,
  Suchfeld 32, Chip 22, Listenzeile 36 bzw. 52 (Name + **eine** Unterzeile). In Listen und Leisten ist nichts höher als 32 px.
- **Knöpfe** so breit wie ihr Inhalt, nie volle Breite; Schrift 13 px, Gewicht ≤ 600, Polster 0 10 px.
- **Abstände:** der gewonnene Platz rückt auf, die Abstände wachsen nicht – Knopf-Lücke 6 px, Kartenpolster 8–12 px, zwischen Karten
  höchstens 8 px, kein `min-height`, der Leerraum erzeugt.
- **Alles in rem** (wächst mit der Schriftgröße); im Rahmen gilt die Schriftstufe der Hülle (`DO_RAHMEN.schrift`, Ereignis `do-rahmen-schrift`).
- **Abweichungen** nur mit Begründung und Eintrag in der Ausnahmeliste (`docs/KNOPFMASS.md`, Abschnitt „Ausnahmen“).
- **Probe** `tests/knopfmass-probe.mjs` läuft in der normalen CI und blockiert den Merge: alle Maße bei 360 × 740 und 1280 × 800, große Schrift
  (130 %: alles wächst mit, nichts abgeschnitten, kein Überlauf); Selbst-Gegenprobe: ein 40-px-Knopf und ein Knopf über die volle Breite werden rot.

## 2.28.124 Nachtlauf über „Scans“ (HS5/Klaus 17.12.2026, Zweig `claude/do-124`) – nicht veröffentlicht, Fassung nicht erhöht, Merge erst nach HS5-„ok“

- **A Vorschau/Übergabe getrennter Briefe:** `z.original` öffnet `_Organizer-Arbeit` über den Eintrag (`arbeitOeffnenRef`, Art/Name/merkId), nicht über `ordnerName`;
  liefert es nichts, sagt `z.warumNicht(pfad)` den Grund – in der Karte (`[data-vorschau-fehler]`), bei „Jetzt lesen“ und „Teilen“. **B:** ein echter Ordner übernimmt
  Name und Quelle, solange die Liste nur aus „Einzelnen Dateien“ stammt (`ordnerUebernimmt`); „Einzelne Dateien“ dazu wechselt nie Quelle/Namen.
- **C:** übersprungener Stapel (Motor: Inhalt erledigt) kommt nie mehr ungetrennt dazu – „schon getrennt“ (Briefe in der Liste, Merker `do-stapel-briefe-v1`) bzw.
  „schon erledigt“ (übergeben/entfernt); nur inhaltsgleich mit einem Stapel DIESES Laufs → wie bisher als Doppel. **D:** „Leeren“ vergisst wie „Neu beginnen“ Motor-Erledigtes,
  Stapel → Briefe, gemerkte Stände und die Stelle von „Stapel prüfen“ (`stapelVergessenAlle`).
- **E:** Ordner-Zeile „doppelt von <Name>“ (Tipp → Karte „Doppelte“), „gesperrt“ nur bei Auffälligem; Lauf-Ergebnis „… · x von N · n übersprungen (Grund)“ (`ausgelassen`);
  Liste „Briefe“. **G2:** der automatische Lauf nimmt PDFs bis `NACHT_BIS` = 200 MB (Motor liest Seite für Seite), Text des Laufs gilt auch über 30 MB; „Jetzt lesen“ im Lauf
  merkt vor („Wartet – liest nach dem automatischen Lauf“). **G3:** Zeitgrenzen-Zeile verschwindet, sobald die Vorschau da ist.
- **F:** Ordner-Karte „Lesen: Genau · Schnell“ und „PDF mit Text: Vorhandenen nutzen · Immer selbst lesen“ (`LeseWahlZeile`, `src/lese-wahl.ts`); im Rahmen über
  `DO_RAHMEN.lesart` und neu `DO_RAHMEN.textNutzen = { lesen(): boolean, waehlen(b), hoeren? }` (FA baut die Brücke), sonst eigene Wahl (`do-text-nutzen-v1`); Dienste reichen
  `textNutzen` ans Paket, `ocrGenau` (eigener Lesekern, `mitGenau`). Schlechte Textschicht liest das Paket schon selbst (`textschichtTaugt`), der Lauf liest ohnehin „Genau“.
- **G:** KI-Karte: eine Fortschrittszeile mit Punkten und Balken (`[data-ki-bau]`) für Übersicht, Pseudonymisieren je Teil („Teil k von n · Datei a–b von m“), Neubau vor dem
  Kopieren und Schlüssel holen (Direkt); „Claude sortiert …“ mit Punkten.
- **Direkt mit Claude nie still (Klaus' Tablet 17.12., „alle 27“ → danach Anfangszustand):** Teile zu höchstens `DIREKT_TEIL` = 12; jeder Ausgang (Leck-Wächter,
  Fehler der Hülle, leere/unlesbare/abgeschnittene Antwort) steht in einer bleibenden Schlusszeile mit Grund je Teil (`direktEnde`, Sitzungsspeicher `do-ki-direkt-v1`);
  Neuladen mitten im Lauf → „wurde unterbrochen … noch einmal tippen“; während des Laufs setzt eine geänderte Liste die Karte nicht zurück (`KI_STAND.direktLaeuft`).
  **Jede Menge (Klaus: 27, 50, 1500):** Warteschlange je Teil – ein Fehler betrifft nur seinen Teil; „abgeschnitten“ (FA #419 wirft einen Fehler statt Teiltext) →
  Teil einmal halbiert neu geschickt (`teilNeu` mit halben Kennungen); Tagesgrenze/429 → anhalten mit Grund, „Direkt mit Claude“ macht mit dem Rest weiter (Vorschläge bleiben,
  Kennungen zählen weiter, `erstellen(…, { ohnePfade })`); Kosten vorher geschätzt (`[data-ki-kosten]`); Laufzeile mit Punkten, Balken der fertigen Teile, laufendem
  Streifen und „seit m:ss“ (`[data-ki-direkt-seit]`). **Namen:** `listenName(d, vorschlag?)` – übernommene KI-Felder (Quelle ki/du) und die Plan-Zeile zählen wie stufe ≥ 3,
  vor dem 3. Sieb nur Sicheres; Hinweis der Zeile „Name · Datei: <Dateiname>“ (`nameHinweis`). Die Arbeitsdatei wird nicht umbenannt (Titel bei der Übergabe).
  **Knopf antwortet sofort:** `:active` für alle Knöpfe; `useTipp`/`TippPunkte` (`src/ui.tsx`): erst Punkte am Knopf, dann rechnen – Nächstes Sieb, Ganz durchsieben, 20/30/50;
  Haken bleiben sofort. **Fortschritt nie ohne Bewegung (Regel FA 2.28.121 C):** `Ladebalken` mit Punkten und Dateiname in jeder Phase, Übergabe meldet jede
  Datei, „PDFs werden geholt“ und „Erst Text erkennen“ mit Punkten (Probe in `do124-probe`, 23). **Kein Heute-Datum (HS5/FA, Klaus' Titel = Übergabetag):** das
  Ersatz-Datum der Siebe („kein Datum im Text – Änderungsdatum der Datei“) wird nie bestätigt (`ohneErsatzDatum` vor „Alles übernehmen“, Haken, „Alle übernehmen/bestätigen“,
  Feld bleibt leer) und steht in keinem Namen (`briefDatum` in `namensVorschlag`/`listenName`); getrennte Briefe haben kein eigenes Änderungsdatum (`geaendert = 0`).
  **KI-Karte Weg/Handlung (Klaus: „Direkt mit Claude“ oben und unten):** Auswahl „Weg: Direkt mit Claude · Kopieren (Abo/Chat)“, Handlungsknopf „▶ An Claude senden (n)“
  bzw. „Auftrag vorbereiten (n)“ (`[data-ki-handlung]`); Tipp auf die schon gewählte Wahl lässt den Handlungsknopf pulsieren (`pulsHandlung`, `.ki-puls`).
  **Titel:** „&“ bleibt im Absender (`absenderKurz`: „B&R Spedition“), Zeiträume („ab …“, „vom … bis …“, „seit …“, „mit Beginn am …“) fallen aus dem Vorgang im Titel
  (`ohneZeitraum`). **Betrag bei Gehaltsabrechnungen (Klaus' feste Regel, 124 Punkt 4a, Kern – FA zieht nach):** nur die Auszahlung UNTER den Nettoabzügen
  (`betragLohn` in `lib/erkennen.ts`, rechte Spalte, Logik-Probe Netto − Abzüge sonst unsicher; geht in `lib/siebe.ts` vor `gehaltLesen`), KI-Auftrag mit demselben Satz;
  Klaus' Abrechnung 2002 (HS5): Anker „Summe Netto Be-/Abzüge“, Feld ganz rechts, EUR vor DM, „Auszahlung **“ (Jahreswerte) nie, Probe Netto ± Summe.
  **Gehaltsabrechnung sonst (Kern):** Datum = Abrechnungsmonat der Überschrift (letzter Tag, Grund „Abrechnungsmonat November 2002“; Titel/`listenName` „Gehaltsabrechnung ·
  Firma · November 2002“); Eintritt/Austritt/Geburt nie Briefdatum (auch im Rückfall); Nummer nur mit Ziffer („Vertragsnummer: Pers“ weg); ohne sicheren Briefkopf
  Absender = Arbeitgeber („Betriebsstätte …“/Zeile mit Rechtsform). Probe `scripts/run-betrag-lohn-tests.mjs` (11, im Bau), Gegenprobe gegen 25f730e ROT (9);
  **Titel (HS5, Klaus' Bibliothek):** keine Kennung („99010190X999“), keine Feldbeschriftung („Name Vorname“), kein eigener Name/Empfänger (auch „Nit zsche“),
  kein Ereignis mit Datum („Anmeldung 29.01.1996“) im Titel; Überschrift als Absender („Meldung zur …“) nie zu „Meldung zur“ gekappt (`vornSauber`, `absenderKurz`).
  Probe `scripts/run-titel-tests.mjs` (5, im Bau), Gegenprobe gegen 25f730e ROT (4).
  Prüfstapel 7632: Betrag 0 geändert, Datum 38 → Abrechnungsmonat + 12 ohne Geburts-/Eintrittsdatum, Absender 3 (Arbeitgeber statt „erstellt am“), Nummern 7 Müll weg. Probe `ki-direkt` jetzt 26 (Gegenprobe gegen 25f730e ROT 22); `ki-nachtrag` a: Briefe mit Vorschlag gehen nicht noch einmal hinaus. Probe `tests/ki-direkt-probe.mjs` (23), Gegenprobe gegen 25f730e ROT (19); `ki-teile` erwartet 7 Teile statt 2, `listenname` liest den Hinweis mit „Datei:“.
- **Ordnerwahl vor dem Laden (HS5 17.12.):** „Zuletzt“, Ablage, Auswahl vor dem Laden des gemerkten Stands warten („Lädt die gemerkte Liste … danach kommt „X“ dazu“, `geladenRef`/`geladenWarte` in `src/app.tsx`) und ergänzen dann – vorher sahen sie eine leere Liste und ersetzten still. Probe `tests/ersetzen-probe.mjs` E (Speicher 2,5 s gesperrt), main ROT (12 → 1). Windows-Abnahme „Zuletzt“ erwartet jetzt „ergänzt, gleiche Zahl“. Übergabe: „Abbrechen“ wirkt auch beim Vorbereiten.
- **Paket @ FA 702c08d (FA #419, HS5-Signal 17.12.):** `stapel-werkzeug/` nachgezogen (große Scans: eine Kopie statt drei, Kästchen-Datum, Trennstrich im Absender). **Kern liest das Formular-Datum ebenso** (`kaestchenDatum` in `lib/erkennen.ts`: „24 | 02 | 97“ immer, „24 02 97“ nur in/unter der Zeile eines Datumsworts, „Datum der Ausstellung“) → Datumsfeld und `listenName`. Probe `run-titel-tests` 5 (7, main ROT 6); Prüfstapel 7632: 1 Wert neu (OCR „Datum 26 06 2026“ → richtig).
- Probe `tests/do124-probe.mjs` (21, Ordner der App in Node nachgestellt), Gegenprobe gegen 25f730e ROT (18). `nachrunde6` liest die Zeitgrenzen-Zeile jetzt während des Wartens.
  Fotos `docs/vorschau/124/`.

## 2.28.125 Neu einordnen nach Kern-Wechsel (HS5/Klaus 18.12.2026, Zweig `claude/do-125-neu-einordnen`) – nicht veröffentlicht, Fassung nicht erhöht, Merge erst nach HS5-„ok“

- **Anlass (Klaus' Tablet, FA 2.28.124):** Gehaltsabrechnungen aus dem Nachtlauf behielten die alten Werte (eigener Name als „bekannter Absender: von dir 3-mal
  eingeordnet“, Eintritt als Datum, Verpflegung als Betrag, „Vertragsnummer: Pers“) – gesiebte Felder wurden nach dem Update nie neu berechnet.
- **Neu einordnen:** `KERN_STAND` (`lib/siebe.ts`, bei jeder Kern-Änderung, die gesiebte Werte ändert, erhöhen) gegen `do-kern-stand-v1`; weicht er ab, ordnet die App nach dem Laden
  einmal alles neu ein (`neuEinordnen`: frisch bis zur bisherigen Stufe, Felder „von dir“/KI/bestätigt und gültige Haken bleiben), im Hintergrund mit EINER Laufzeile
  „Mit neuen Regeln neu einordnen · k von n“ (Phase `neu` im `Ladebalken`); was sich währenddessen ändert, bleibt.
- **Eigener Name nie Absender (`lib/ich.ts`, Kern – FA zieht nach):** `istEigenerName(wert, text)` = Name aus `DO_RAHMEN.ich()` oder Empfänger „Herrn⏎Name“/„Frau Name“;
  nie gelernt (`lernen`), nie „bekannter Absender“ (`absenderAusGelerntem`), keine Lernregel darauf (`lernregelAnwenden`), Lernregeln darauf beim Start weg (`regelnOhneEigene`,
  auch über den Empfänger in den Briefen der Liste); im 4. Sieb bei Gehaltsabrechnungen der Arbeitgeber, sonst offen. `ichSetzen` liegt jetzt in `lib/ich.ts` (Siebe re-exportieren).
- Proben `scripts/run-neu-einordnen-tests.mjs` (15, im Bau), `tests/neu-einordnen-probe.mjs` (10, 25 Briefe in Klaus' Aufbau), Gegenprobe gegen d8fada2 ROT (11 bzw. 8).
  Prüfstapel 7632: 0 Werte geändert.
- **Nur bestätigt ≠ von Hand geändert (HS5 08:04, Klaus' Abrechnungen waren ✓):** von Hand Geändertes (Stift „von dir korrigiert“, Trennlinie) bleibt immer; nur Bestätigtes
  (Haken, „Alles übernehmen“, „Stimmt“, KI) wird ersetzt, wenn der alte Wert nach den neuen Regeln falsch ist (eigener Name als Absender; Eintritt/Geburt/Übergabetag als Datum,
  bei Gehalt nicht der Abrechnungsmonat; Betrag bei Gehalt nicht die Auszahlung) → `Datei.neuEingeordnet` (alt → neu), Zeile „neu eingeordnet“ (Hinweis alt → neu), Haken bleibt
  gültig (`hakenFp` neu), Titel aus Teilen entsteht neu. Proben `run-neu-einordnen` 18, `neu-einordnen-probe` 14 (25 Briefe ✓, Gegenprobe: Stift-Absender bleibt).
- **Ausgehend (HS5/Klaus 08:30: „ich schreibe auch selbst Briefe und Rechnungen“):** dein Name im Empfängerfeld („Herrn/Frau …“) bzw. an dich gerichtet = nie Absender;
  dein Name (aus der Akte) im Briefkopf/in der Unterschrift und Empfänger jemand anderes → du bist der Absender, `Datei.richtung = "aus"` (Index `richtung`), Titel
  „Rechnung · <dein Name> an <Empfänger> · Datum“ (`ausgehend`, `ausstellerIch` in `lib/ich.ts`); Lernregeln auf deinen Namen bleiben nur, wenn es ausgehende Briefe gibt.
  Proben `run-neu-einordnen` 22, `run-titel-tests` 7.
- **Nachtrag (Klaus' Foto 18.12.):** Gruppe nach Absender nie unter dem eigenen Namen/Empfänger (`gruppenNachAbsender`); Ziffergruppen mit Leerzeichen/Schrägstrich
  („47 172 00107“, „47/172/00107“) sind eine Kennung, nie Titelteil (`ISTKENNUNG`). Proben `neu-einordnen-probe` 11, `run-titel-tests` 6 (8). Das Datum
  „17.12.2026“ im Titel kam aus dem Paket (unverändert gespeichertes Vorschlagsdatum als „von dir“) – behoben mit Paket @ 785cdbc (2.28.126).

## 2.28.126 Paket @ FA 785cdbc (HS5/FA-125 18.12.2026, Zweig `claude/do-126-paket`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- `stapel-werkzeug/` byte-gleich aus der Familienakte @ `785cdbc` (FA #423): `kopfVorgabe` (`kern/benennen.ts`) – im Fenster „Titel und Datum“ unverändert gespeichertes
  Vorschlagsdatum ist keine Vorgabe von Hand mehr (vorher „von dir“, Neu einordnen ließ z. B. „17.12.2026“ im Titel stehen). Klärt das „Offen“ aus dem Nachtrag zu 2.28.125.
- Probe `scripts/run-kopf-vorgabe-tests.mjs` (6, im Bau), Gegenprobe gegen main ROT.

## 2.28.128 Person und Absender ohne Rückfrage (HS5/Klaus 19.12.2026, Gerätefund 0.4.44 in FA 2.28.127, Zweig `claude/do-128-person-absender`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Anlass:** bei Gehaltsabrechnungen und Rechnungen fragte der Organizer „Person?“ und „Absender?“, obwohl beides auf der Seite steht. Kern (FA zieht nach), `KERN_STAND` „2.28.128“
  (die App ordnet nach dem Update einmal neu ein, von Hand Geändertes bleibt).
- **Person (`lib/personen.ts`, `lib/ich.ts`):** einziger voller Name aus dem Haushalt im Anschriftfeld („Herrn/Frau …“ oder Namenszeile mit Straße/PLZ darunter oder einzeilig) → sicher,
  auch bei mehreren Erwachsenen; Anrede „Herr X“ + diese Person im Anschriftfeld ebenso; Umlaute der Texterkennung zusammengezogen (`umlauteZusammen`). „du“ aus der Akte
  (`DO_RAHMEN.ich()`) im Anschriftfeld mit Lesefehlern (Großschrift, Umlaut ohne Punkte, ein Zeichen anders, Name zerlegt „PROBE MANN“; `ichImAnschriftfeld`, `nameNah`) → sicher,
  ersetzt auch eine bloße Anrede „Herr X“; nicht bei zwei Empfängern im Anschriftfeld (gemeinsame Sache) und nicht, wenn es ausdrücklich um jemand anderen geht („Patient: …“,
  „Ihr Sohn …“, `andererGemeint`). Kein persönlicher Empfänger (Filialanschrift) → bleibt offen.
- **Absender (`lib/erkennen.ts`):** ein unsicherer Absender wird sicher, wenn er an einer zweiten Stelle steht (`absenderBestaetigt`: Briefkopf + Rücksendezeile über dem Anschriftfeld,
  Briefkopf/Rücksendezeile + Fußzeile mit Rechtsform/Impressum, Briefkopf + Grußformel; ein Ortsname zählt nie); sonst nimmt die Rücksendezeile (`ruecksendeZeile`: „Firma · Straße · PLZ Ort“
  mit Anschriftfeld darunter, nie die Empfängerzeile) seinen Platz, wenn sie bestätigt ist oder eine Firma nennt (`absenderAusRuecksende`). Eigener Name nie Absender (bleibt).
- **Messung** (Prüfstapel mit Soll und Haushalt): Absender sicher richtig 1753 → 1757, sicher falsch 103 → 103, offen 332 → 328; Person (Haushalt) sicher richtig 1162 → 1201, falsch 74 → 67,
  offen 421 → 389; mit Haushalt + „du“ voller Name richtig 782 → 1221, falsch 598 → 166. Ohne Haushalt (nur „du“): Briefe an Eltern über ein Kind ohne Rollenwort gehen an „du“ (vorher „Herr X“).
- **Person aus der Akte (HS5 Nachtrag 19.12.):** `DO_RAHMEN.personImText(text)` → `{ id, name, treffer: [art…], sicher } | null` (FA #432: alle Personen, Abgleich mit Name, Anschrift,
  Geburtsdatum, Nummern bleibt in der Akte; Arten name, nummer, geburtsdatum, vorname+ort, nachname+strasse, strasse+plz, strasse, plz+ort; null = nichts oder Gleichstand).
  Im 5. Sieb (`personAbgleich` in `lib/ich.ts`, angeschlossen in `src/app.tsx`): ist „betrifft“ unsicher oder nur eine Anrede, setzt ein sicherer Treffer die Person sicher
  (Grund „aus der Akte: …“), ein schwacher als Vorschlag; sicher Erkanntes bleibt. Schalter `__personAktenAlt`.
- `DO_RAHMEN.haushalt` liefert die FA jetzt auch (#432: alle Personen, `{ name, personen: [{ id, vorname, name, anrede }] }`, Anrede aus der Rolle bzw. Kind unter 18, keine Anschrift).
- Probe `scripts/run-person-absender-tests.mjs` (15, im Bau; HS5s Fälle 1–3, Lesefehler, Kind, Akte sicher/schwach/null, Eltern über Kind mit/ohne Haushalt), Gegenprobe gegen da998f5 ROT (6).

## 2.28.129 Werkstattrechnungen (HS5/Klaus 19.12.2026, Bosch-Fund, Zweig `claude/do-129-werkstatt`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Anlass:** Klaus' Scan mit 21 Seiten Werkstattrechnungen eines Marken-Vertragsbetriebs (Kopf „<Marke> Car Service <Ort>“, Marken-Logo rechts, Rücksendezeile, Anschriftfeld
  „Herrn⏎Nachname, Vorname“, Block rechts mit Rechnungsdatum/Serviceberater, Fuß mit anderem Rechtsträger, Geschäftsführung, Meister, zwei Banken, „Autorisierter Kundendienst für …“).
  Nur erfundene Nachbauten im Repo. Kern (FA zieht nach), `KERN_STAND` „2.28.129“.
- **Anschriftfeld (`anschriftText` in `lib/erkennen.ts`):** „Herrn/Frau“ und die drei Zeilen darunter ohne die rechte Spalte (ab drei Leerzeichen), „Nachname, Vorname“ → „Vorname Nachname“;
  gilt für Person (`erkenneBetrifft`, `personZuordnen`, `ichImAnschriftfeld`) und Rücksendezeile/Bestätigung des Absenders. Die einzeilige Anschrift „Name, Straße, PLZ Ort“ zählt nicht,
  wenn darunter „Herrn/Frau/Firma“ folgt (Rücksendezeile, `anschriftfeldZeilen` in `lib/ich.ts`).
- **Absender:** ist der gefundene Absender nur die Marke (ein bis zwei Wörter, vorn im Namen der Rücksendezeile: „MUSTER“ → „Muster Car Service Probstadt“), nimmt der Betrieb aus der
  Rücksendezeile seinen Platz (sicher, Grund „Briefkopf und Rücksendezeile, nicht nur die Marke …“). Nie Rechtsträger, Bank, Serviceberater, Geschäftsführer, Meister, Hersteller.
- **Trennen (Paket @ FA f2a40f0, FA #435):** gleiche Rechnungsnummer wie die Vorseite = Folgeseite (auch ohne „Seite k von n“ und mit der Nummer als wiederkehrender Überschrift), neue
  Nummer = neuer Brief; Mahnung (Anrede oder neues Anschriftfeld mit anderem Datum) bleibt eigener Brief.
- Datum = Rechnungsdatum, Betrag = Endbetrag brutto, Kennzeichen → `Datei.fahrzeug` waren schon richtig (Probe hält es fest).
- **Bereich (HS5 19.12., Foto werkstatt-129 stand unter „Technik, Geräte & Reparaturen“):** Kennzeichen mit Feldwort oder Fahrgestellnummer + eigenes Fahrzeug aus dem Haushalt
  oder Werkstatt-Wort (HU/AU, Inspektion, Ölwechsel, Bremsbeläge, Werkstatt, Einspritz…, Kilometerstand …) → „Auto & Mobilität“ sicher, bei Motorrad-Wort ohne Auto-Wort „Motorrad“
  (`werkstattBereich` in `lib/siebe.ts`, Auto vor Motorrad wie FA `lib/fahrzeug-erkennung.ts`); nie auf Kontoauszügen, ein gefundenes „Motorrad“ wird nie „Auto“. Schalter `__werkstattBereichAlt`.
  Prüfstapel (2199 mit Soll): Bereich sicher richtig 1670 → 1678, sicher falsch 130 → 125, kein neuer Fehler. Probe `run-werkstatt-tests` 23, Gegenprobe gegen a8b91dd ROT (3).
- Proben `scripts/run-werkstatt-tests.mjs` (16, im Bau; Zeilen- und Spalten-Lesart, mit/ohne Haushalt, „du“), Gegenprobe gegen a3c56f3 ROT (8); `scripts/run-stapel-rechnung-tests.mjs`
  (7, byte-gleich mit FA, im Bau), Gegenprobe `--gegenprobe` ROT (2). Prüfstapel mit Soll: Absender/Person mit Haushalt unverändert, ohne Haushalt Person +5 richtig, −5 falsch.

## 2.28.127 Paket @ FA 181dc20 (HS5 18.12.2026, Vorschau H, Zweig `claude/do-127-paket-trennstellen`) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- `stapel-werkzeug/` byte-gleich aus der Familienakte @ `181dc20` (FA #428, Squash von ac9a3bd): „Trennstellen von Claude prüfen“ im Schritt Trennen (`kern/trennstellen.ts`, Knopf/Ergebnis in
  `stapel-pruefen.tsx`, Hook `trennKi?` in `anschluss.ts`) – nur auf Tipp, nur bei unsicherem Stapel, pseudonymisiert, Claude ändert nie selbst (Übernehmen/Verwerfen).
  Der Organizer schließt keine KI an das Stapel-Fenster an (`ki`/`trennKi` fehlen) → hier kein Knopf.
- Probe `scripts/run-trennstellen-tests.mjs` (8, im Bau), Gegenprobe gegen e2f5b54 ROT.

## 2.28.125 Beträge mit Rolle (HS5/Klaus 18.12.2026, Zweig `claude/do-125-betraege`, baut auf #184) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Kern `lib/betraege.ts` (FA zieht nach, neue Datei):** `betraegeLesen(text)` → `Datei.betraege = [{ rolle, cent, quelle, sicher, grund }]`; Rollen Auszahlung, Zu zahlen,
  Erstattung, Nachzahlung, Offener Betrag, Brutto, Netto, Verpflegung, MwSt, Retoure (Wort direkt vor dem Betrag; Jahreswerte „**“, DM und Buchungszeilen „12.03. …“ nie).
  `hauptRolle(art, …)`: Gehaltsabrechnung = Auszahlung (aus `betragLohn`), Rechnung = Zu zahlen, Bescheid = Erstattung | Nachzahlung, Mahnung = Offener Betrag, sonst keiner.
  `felder.betrag` = Hauptbetrag, wenn bisher leer/unsicher (Rückwärtsverträglichkeit). Index `betraege: [{ rolle, cent, quelle, sicher }]`; `neuEinordnen` behält Beträge „von dir“/KI.
- **Schnittstelle (HS5 08:15, mit dem FA-Strang):** Rollen sind feste Kennwörter klein (`BETRAG_ROLLEN`: auszahlung, zu-zahlen, erstattung, nachzahlung, offen, brutto, netto,
  verpflegung, retoure, mwst, gebuehr, beitrag, sonstiges); Anzeige-Wörter nur in der Oberfläche (`ROLLE_ANZEIGE`/`rolleAnzeige`); Index-Eintrag mit `haupt: true` (genau einer = `betrag`).
- **KI:** Auftrag verlangt `betraege` mit festen Rollen (`BETRAG_ROLLEN`), `planPruefen` nimmt nur bekannte Rollen, „Alles übernehmen“ setzt sie als Quelle „ki“ (von dir Geändertes bleibt).
- **Oberfläche:** Steckbrief „Beträge“ = Hauptbetrag mit Rolle, aufgeklappt alle (Hauptbetrag zuerst), je mit Stift (`z.betragSetzen`, Quelle „du“, Hauptbetrag auch `betrag`);
  Infozeile des Formulars „1.799,85 € · Auszahlung“. Fotos `docs/vorschau/125/`.
- Proben `scripts/run-betraege-tests.mjs` (8, im Bau), `tests/betraege-probe.mjs` (4), Gegenprobe gegen 7711a3e ROT (6 bzw. 4). Prüfstapel 7632: 28 Beträge von unsicher auf
  den Hauptbetrag (Erstattung/Nachzahlung in Bescheiden, Stichprobe richtig), sonst unverändert.

## 2.28.125 Punkt 3: KI auch für fertige Briefe (HS5/Klaus 18.12.2026, Zweig `claude/do-125-ki-fertig`, baut auf #185) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Fertige Briefe an die KI:** sind nur fertige (✓) gewählt, gehen sie mit; enthält die Auswahl Offenes, bleibt es bei 0.4.45 (nur Offenes – sonst Endlosschleife), die fertigen
  per Knopf „Auch die n fertigen mitsenden“ (`[data-ki-auch-fertige]`, `mitFertigen` in `src/ki-sortieren.tsx`). Ohne Auswahl nur Offenes wie bisher.
- **„Alles übernehmen“ überschreibt alles außer von Hand Geändertem** (Stift, Trennlinie; `vonHandGeaendert` in `lib/siebe.ts`; HS5 18.12.: einheitlich wie beim Neu-Einordnen – „Stimmt“ ist nur bestätigt) – auch Felder unter einem Haken
  oder von einem früheren KI-Plan; ein gültiger Haken bleibt gültig (`hakenFp` neu). Vorher blieben Haken-Briefe ganz unberührt („Prüf-Sitzung Punkt 6“ – ersetzt).
- Probe `tests/ki-fertig-probe.mjs` (5, „Stimmt“ wird überschrieben, Stift bleibt), Gegenprobe gegen 44bcdc3 ROT (2); `ki-funde` 6 mit Stift-Bereich; `ki-teile` +1 (Knopf „Auch die 40 fertigen mitsenden“).

## 2.28.125 Punkt 5: Zielwahl (HS5/Klaus 18.12.2026, Zweig `claude/do-125-ziele`, baut auf #186) – nicht veröffentlicht, Merge erst nach HS5-„ok“

- **Schnittstelle (FA #423):** `DO_RAHMEN.ziele = [{ id, name, art?, ueber? }]` (z. B. „familienakte“, „private-akte“ über „pro-tresor“), `DO_RAHMEN.zielBereit(id)` → `{ ok, grund }`,
  `uebergeben({ …, ziel })` – je gewähltem Ziel EIN Aufruf nacheinander (`mehrfachZiel` in `src/rahmen.ts`), Antwort je Datei zusammengeführt (abgelegt > angenommen > fehlt > Fehler).
- **Oberfläche (`ZieleWahl` in `src/ziel.tsx`):** zugeklappt EINE Zeile „Ziel: Familienakte · Private Akte ▾“, Tipp klappt Haken auf, „Bestätigen?“; `zielBereit` false → gesperrter Haken
  mit Grund; Wahl gemerkt (`do-ziele-v1`). Ohne `ziele` (oder nur eines) alles wie bisher. Probe `tests/ziele-probe.mjs` (6), Gegenprobe gegen 552580c ROT (4). Fotos `docs/vorschau/125/ziele-*`.

## 0.4.45 „Mit KI bearbeiten“ bei vielen Dateien (HS4/Klaus 17.12.2026 nachts, Tablet-Test 0.4.44, „so nicht benutzbar“) – nicht veröffentlicht, Merge erst nach HS4-„ok“

- **Endlosschleife behoben:** der Stand der KI-Karte (Aufträge, laufender Teil, gelesene Pläne, Antwort) übersteht das Neuzeichnen (`useStand`/`KI_STAND` in
  `src/ki-sortieren.tsx`, nur im Speicher der Sitzung); dieselbe Auswahl macht beim nächsten Teil weiter, eine andere beginnt neu. Nach „Alles übernehmen“ springt die
  Karte selbst zum nächsten offenen Teil (`naechsterOffen`), Teile ohne Offenes werden übersprungen. Zeile „Auftrag k von n · x von y sortiert“ mit Balken (`[data-ki-teil]`),
  Knopf „Auftrag k von n kopieren“. Mehrere gewählt → nur Offenes (`offenFuerKi`), „n schon fertig sortiert – gehen nicht mit“; eine einzelne Datei geht immer.
- **Größere Teile:** `teilGroesse` – bis 20 Dateien je 3000 Zeichen, darüber je 1200 Zeichen und bis zu 50 je Auftrag (gleiche Last wie 20 × 3000 beim Pseudonymisieren).
- **Direkt mit Claude** (Lösung B, nur wenn die Hülle es anbietet): `DO_RAHMEN.kiDirekt` (Vertrag wie `StapelKi.direkt` des Pakets: `fragen(auftrag, signal)` oder `grund`) →
  „Direkt mit Claude (alle n)“: alle Teile nacheinander, pseudonymisiert, ohne Rückfragen, Balken und „Anhalten“, danach EIN „Alles übernehmen“. Die FA-Brücke braucht dafür
  eine Zeile (Vorschlag an den FA-Hauptstrang); ohne bleibt der Kopierweg.
- **„Nicht an die KI gegangen“:** Zeile antippen zeigt die Datei (Steckbrief), Text markierbar, „Liste kopieren“. Prüfregler `__kiLeckProbe` (nur Proben).
- **Maske (nur Organizer, `lib/maske-breit.ts`):** Fach- und Formularwörter sind keine Namen (`fachwortPaar`: „Einbehaltene Lohnsteuer“, „Steuerklasse Faktor“, „Arbeitgeberanteil
  zur Rentenversicherung“ blieben ⟦NAME-n⟧); Steuer-Identifikationsnummer nach Feldwort → ⟦STEUERID-n⟧ (`steuerIdVerdecken`; die enge Maske der FA ließ sie stehen – FA informiert).
  Probe `scripts/run-maske-fach-tests.mjs` (15, im Bau), Gegenprobe gegen 1902268 ROT (10).
- **Kern (FA zieht nach):** Lohnsteuerbescheinigung/-karte als Titel → Bescheinigung, Steuern & Behörden (`istLohnsteuerBeleg`, nur die ersten fünf Zeilen); eine „Rechnung“
  mit zwei Lohnwörtern und ohne Rechnungsmerkmal (USt, „Rechnung Nr.“, Rechnungsbetrag) → Abrechnung, Rente, Arbeit & Sozialversicherung (`rechnungIstLohn`);
  gelernter Arbeitgeber (Bereich „Rente, Arbeit …“) auch bei Lesefehlern („KLSUWERK“ ≈ „Kunstwerk“, `absenderAehnlich`) + Lohnwort → Abrechnung statt Rechnung
  (unscharf nur für diese Regel, nie für den Bereich). Kern-Probe 173 (+6, Gegenprobe alter Kern 2 ROT); alle Prüfstapel (5946 Stücke) unverändert.
- **Wahl „Direkt mit Claude | Kopieren (Abo/Chat)“** (`[data-ki-weg]`, Auswahlreihe, gemerkt `do-ki-weg`): ab Werk Direkt, wenn `DO_RAHMEN.kiDirekt` einen Weg liefert,
  sonst Kopieren; Direkt ohne Schlüssel gesperrt (`aria-disabled`), ein Tipp nennt den Grund der Akte bzw. „nur im Rahmen der Familienakte“.
  Abgeschnittene Antwort im Direkt-Weg: einmal von selbst nachgefordert (mit dem Auftrag, nur die fehlenden Kennungen). Brücke: FA #411.
- **Serien sicher (Klaus 17.12., „Unsichere zeigen (250)“):** Absender, für den du schon Regeln hast → sicher (`absenderAusGelerntem`; Lesefehler + Lohnwort → gelernter Name);
  Lohnsteuerbescheinigung: Absender = Arbeitgeber (`arbeitgeberZeile`, nicht „Nach § 41b EStG übermittelt“); Person endet an der Zeile („Herr Feldmark“, nicht „…\nAhornweg“);
  „Seite n schlecht gelesen“ allein zählt nicht als unsicher, wenn alle Felder sicher sind (`bittePruefen`). Titel ohne doppelten Absender und ohne „Pers.-Nr.“, Lohnsteuer
  „Lohnsteuerbescheinigung 2024 · Arbeitgeber · Datum“ (`namensVorschlag`, `listenName`). „Läuft weiter … (bei PDF k von N)“ = dieselbe Nummer wie die Laufzeile (`weiterBei`).
- Probe `tests/ki-teile-probe.mjs` (18), Gegenprobe gegen 1902268 ROT; ki-viele und ki-sortieren auf Teile bis 50 umgestellt; Kern 177.
- **„unsicher“ nur bei Art oder Bereich (HS4/Klaus 17.12. 05:30, PR nach #177):** `unsicherKern`/`offeneNebenfelder` (`lib/siebe.ts`); `offenBei`, `bittePruefen`, Zusammenfassung,
  Filter „Unsichere zeigen“ nehmen nur noch Art/Bereich; offener Absender/Person = leiser Hinweis „Absender?“/„Person?“ an der Zeile (`NebenOffen`, `[data-offen-feld]`).
  Die FA-Regel (`istFertig`) ist unverändert – der Haken bestätigt weiter alle sieben Felder. Kern: Meldebescheinigung zur Sozialversicherung → Bescheinigung, Rente/Arbeit/SV,
  Absender Arbeitgeber bzw. Krankenkasse (`istMeldebescheinigung`, `meldeAbsender`); Kfz-Kennzeichen → unsicherer Bereich „Auto & Mobilität“ sicher (nicht bei „Motorrad“),
  Kennzeichen als `Datei.fahrzeug` (Index `fahrzeug`) statt Person „Fahrzeug …“; Absender ohne „TAN …“/Ziffernfolgen ≥ 6 (`absenderSauber`); Person aus dem Haushalt der Hülle
  (`DO_RAHMEN.haushalt` → `haushaltSetzen`, `lib/personen.ts`, freiwillig – FA-Brücke braucht eine Zeile). „Absender im Briefkopf → sicher“ **nicht** gebaut (44 von 93 so
  sicher gewordenen Absendern falsch). Prüfstapel 5946: unsicher 3433 → 1591, Bereich 37 neu sicher (30 richtig, 1 falsch, 6 ohne Soll), 3 Werte geändert (alle richtig).
- **Auge mit Rückmeldung:** das Auge zeigt Foto/PDF gleich (kein zweiter Tipp), gedrückt + vier Punkte `[data-vorschau-laedt]`, bis die Vorschau da ist.
- **Eine Zählweise (HS4/Klaus 05:54):** Bestätigtes (gültiger Haken, `hakenGilt`) ist nie „unsicher“ (`offenBei`, `bittePruefen`) und zeigt keinen „Person?“-Hinweis;
  „Unsichere zeigen (n)“ = Zusammenfassung. **Schnellwahl „20 · 30 · 50“** neben „Alle“ (`Schnellwahl` in `src/ui.tsx`, wie FA #414; nur Stufen < Gesamtzahl, wählt die
  ersten n der gezeigten Liste) an „Dateien“ und „Bitte prüfen“; die Leiste über langen Listen klebt oben (`.listen-leiste` sticky).
- **Person = du (FA #412):** `DO_RAHMEN.ich()`/`ichImText(text)` → `ichSetzen` (`lib/siebe.ts`): steht dein Name oder deine Anschrift im Text (Abgleich in der Akte), ist die Person „du“ (sicher).
- **Zweistellige Jahre:** `jahrVoll` (`lib/erkennen.ts`) – „29.02.96“ → 1996 statt 2096.
- Probe `tests/unsicher-probe.mjs` (13; Auge ≤ 100 ms), Gegenprobe gegen db834e7 ROT (10); Kern 185.
- **Knopf sagt, was ein Schritt erledigt (Klaus 06:40):** `kiKnopfText` – Kopierweg „Mit KI bearbeiten · n in k Teilen“, Direkt-Weg „(n)“ (alle automatisch).
- **Gesundheit ab Werk nicht an die KI:** `istGesundheit` (Bereich „Gesundheit & Pflege“ oder Arzt/Praxis/Befund im Kopf) geht nicht mit, „n Gesundheitsunterlagen nicht gesendet“
  (`[data-ki-gesundheit]`); im Rahmen gilt die Wahl der Akte (`DO_RAHMEN.gesundheitZurKi()` → "verdeckt"|"frei"), sonst der Haken „Gesundheitsunterlagen mitschicken“
  (ab Werk aus, `do-ki-gesundheit`). Arztnamen „Dr. med. …“/„Dr. …“ werden als Personen verdeckt (`maske-breit`). Probe `tests/ki-gesund-probe.mjs` (5), Gegenprobe gegen db834e7 ROT.
- **Nie eine alte Kopie (HS4/Klaus 17.12., „immer dieselbe Kopie“):** die Auswahl-Kennung ist ein Fingerabdruck der ganzen Auswahl (`kurzHash`, vorher nur Zahl/erste/letzte);
  vor jedem Kopieren/„Als Datei“ prüft `aktuellerAuftrag`, ob der Auftrag zur Auswahl und zum Stand passt (alle Dateien noch da und offen), sonst wird neu gebaut.
  Probe `tests/ki-frisch-probe.mjs` (2), Gegenprobe gegen db834e7 ROT.
- **Kennungen und Rückfragen (HS4/Klaus 17.12., „D12, D4, D01 … – welche Datei?“):** an der KI-Karte „Kennungen (n)“ (`KennungenListe`, `[data-ki-kennungen]`): D01 = Dateiname
  als fetter Textlink, Tipp öffnet den Steckbrief; „Rückfragen der KI beantworten“ (`Rueckfragen`, `[data-ki-rueckfragen-box]`): eingefügte Fragen je Zeile mit Kennung, Datei (Auge)
  und Antwortfeld; „Antworten kopieren“ verdeckt die Antworten mit derselben Maske und denselben Platzhaltern (Leck → nichts kopiert). Dateinamen gehen nie in den Auftrag.
  Probe `tests/ki-kennungen-probe.mjs` (6), Gegenprobe gegen d6e8d0b ROT.
- **Ausschlussverfahren (HS4 17.12. 05:45):** jeder Auftrag trägt `AUSSCHLUSS_REGEL` (`lib/ki-sortieren.ts`): erst aus den übrigen Unterlagen schließen (Zeiträume,
  Eintritt/Kündigung, Absender, Aktenzeichen), nur fragen, wenn danach zwei oder mehr Möglichkeiten bleiben; so Zugeordnetes = höchstens „mittel“, `begruendung` „Ausschluss: …“
  (steht an der Plan-Zeile). Dazu in jedem Teil eine Übersicht aller Kennungen des Auftrags (`uebersicht`: Datum · Art · Absender nur als Firma, `uebersichtVon`; Personen-Absender
  nie, was die Leck-Prüfung findet, verliert den Absender). Direkt-Weg = dieselbe Übersicht in jedem Teil. Probe `tests/ki-ausschluss-probe.mjs` (6), Gegenprobe gegen cbc145f ROT (4).
- **Funde der unabhängigen Prüfung (17.12., über HS4) – alle in #181:** Maske: Fachwort neben Name verdeckt den Namen, nur das Fachwort bleibt (`namensReste`),
  Begriffe mit Hauptwort-Endung/Stellen-Wort/Eigenschaftswort vorn bleiben lesbar („Fristlose Kündigung“, „Jobcenter Beispielstadt“); Meldebescheinigung Feld⏎Wert und BLZ/Kto
  mit Maske @ fb9fce5 verdeckt – Probe `scripts/run-maske-funde-tests.mjs` (5, im Bau), Gegenprobe gegen cbc145f ROT. KI-Karte: Fund der Maske wird mit `echteLecks` vereinigt
  (nicht überschrieben); `DO_RAHMEN.leckPruefen(text)` (FA, Personen der Akte) vor JEDEM Kopieren/Senden (`rahmenLeck`, Treffer = „Nicht gesendet: <Grund>“); „Fehlende
  nachfordern“ nur, wenn aus diesem Auftrag schon gelesen wurde; bei mehreren Teilen Antwort ohne Auftragsnummer abgewiesen (`planPruefen(…, { idPflicht })`); Kennung je Datei
  `identVon` (Pfad|Größe|Zeit) – neue Dateien beginnen neu, eine alte Antwort passt nach „Leeren“ + gleichen Namen nicht mehr; EINE Regel `offenFuerKi` (`src/ziel.tsx`,
  Haken = nie offen; `offenBei` baut darauf), keine Plan-Zeile für Fertiges, ohne Offenes kein Auftrag, Bereich „von dir“ bleibt beim Übernehmen (`nur("kategorie")`) –
  Probe `tests/ki-funde-probe.mjs` (7), Gegenprobe gegen 27f4e1e ROT (6). Kern: Kennzeichen nur mit Feld-/Fahrzeugwort (`kennzeichenImText(t, { streng })`, nicht vor „-26-…“),
  gegen einen anderen Vorschlag nur unsicher; `jahrVoll` bis Jahr + 10; Lohnsteuerbescheinigung mit OCR-Lücke bis Zeile 15; Krankengeld-/Elterngeld-Bescheid und Arbeitsvertrag
  keine Gehaltsabrechnung; „Herrn Amtsrat⏎Name“ → Name; Überschrift „Lohnsteuerkarte 1996“ nie Absender. Ordner-Zeile ohne „unsicher: …“ nach dem Haken. Probe
  `scripts/run-kern-funde-tests.mjs` (11, im Bau), Gegenprobe gegen 27f4e1e ROT (7). Prüfstapel 5946 gegen 27f4e1e: 1 Wert geändert (Parkschein → Auto & Mobilität, unsicher),
  9 Bereiche „Auto“ nicht mehr sicher (Kennzeichen ohne Feldwort), Art 2 (Vertrag statt Abrechnung).
- **Nachtrag HS4 (17.12., Prüf-Sitzung Runde 1b):** Grundregel **Auftragstext nie aufbewahren** – `aktuellerAuftrag` baut bei jedem Kopieren/„Als Datei“ den Teil neu aus den
  jetzt vorhandenen, offenen Dateien und ihrem jetzigen Text (Kennungen und Auftragsnummer bleiben, `einTeil(…, { kennungen, id })`); ist im Teil nichts offen → nächster Teil,
  nirgends → Stand verworfen. Direkt baut immer frisch (`erstellen`), nichts offen → kein Auftrag (nie „0 Aufträge“), Info nennt die gesendete Zahl. G1 `istGesundheit`: Bereich,
  Art (Befund/Arztbrief/Rezept/Verordnung/AU/Attest), Arzt im Kopf oder ICD-Fund; Zeile „n Gesundheitsunterlagen gehen nicht mit · freigeben“. G2 „Praxis Dr. X“ keine lesbare
  Firma (`firmenBleiben`), Arztnamen in GROSS, „Dres. A und B“, „Arzt: X“ verdeckt (`maske-breit`); Gesundheitswörter/Titel/Kopf zusammengesetzter Hauptwörter und
  Eigenschaftswort + Fachwort sind Begriffe (Skript der Prüf-Sitzung: 110 von 110 Fachwort-Paaren lesbar, 10 von 10 Namen neben Rollenwort verdeckt). Z Zahlenzeile
  „n gewählt → m gehen an die KI (x fertig, y ohne Text, z doppelt/gesperrt, g Gesundheit, k zurückgehalten)“ (`[data-ki-zahlen]` bzw. `[data-ki-nur]`), Bestätigung
  „Auftrag k von n kopiert – m Schriftstücke“. Probe `tests/ki-nachtrag-probe.mjs` (10), Gegenprobe gegen a5705cd ROT; Masken-Probe `run-maske-funde` jetzt 10.
- **Übersicht personensicher (HS4-Warnung aus FA #415):** Absender in der Übersicht nur, wenn Firma ohne Titel/Personennamen (`firmenBleiben`) UND die Maske ihn allein unverändert
  lässt (`absenderSicher`); Unterlagen mit Leck „(ohne Angaben)“; der ganze Auftrag samt Übersicht läuft durch `DO_RAHMEN.leckPruefen`. **Gesundheit „mitsenden“ nur für diesen Lauf**
  (wie FA M5): an der Karte „Diese n jetzt mitsenden“ mit Rückfrage (`gesundEinmal`, endet mit dem Lauf/Verwerfen/neuer Auswahl); dauerhaft nur in der Akte (✦) bzw. eigenständig
  Einstellungen › „Große KI“ (`GesundKiKarte`, `do-ki-gesundheit`); im Rahmen ändert die Karte den Schalter der Akte nie.
- **Eine Platzhalter-Tabelle je Auftrag (HS4/Klaus 17.12.):** `erstellen` reicht die Zuordnung von Teil zu Teil weiter (`einTeil(…, { vorher })`), der Neubau vor dem Kopieren nimmt
  die vereinigte Tabelle aller Teile – dieselbe Nummer, derselbe Name, dasselbe Aktenzeichen = derselbe Platzhalter, auch über Teile zu 50; Rückweg Platzhalter → echter Wert an der Zeile.
  Aktenzeichen/Az/AZ/Gz./Geschäfts-/Kassenzeichen/Ihr Zeichen → ⟦AKTENZEICHEN-n⟧ (`aktenzeichenVerdecken`, `maske-breit`; die Maske der FA ließ sie stehen – FA hat das Muster):
  NUR das Zeichen selbst direkt hinter dem Feldwort (auch Folgezeile; Teile mit Ziffer/Schrägstrich/Bindestrich, kurze Buchstabengruppen), Ende an Komma, Gedankenstrich,
  Doppelpunkt, zwei Leerzeichen, Datum oder dem ersten gewöhnlichen Wort – Frist/Termin/Betrag bleiben lesbar, „Ihr Zeichen, Ihre Nachricht vom …“ hat kein Zeichen (A1).
  Probe in `tests/ki-nachtrag-probe.mjs` (13) und `run-maske-funde` (11).
- **Leck-Prüfung der Akte mit Kennungen (HS4 17.12.):** `rahmenLeckGenau` liest `{ leck, grund, kennung?, kennungen? }`; `sendbar` hält nur die genannten Dateien zurück (`leckAus`,
  Liste „Nicht an die KI gegangen“ mit „Akte: <Grund>“), baut den Teil neu (`teilNeu`) und prüft erneut; ohne Kennung bleibt der ganze Teil zurück (Direkt: nächster Teil).
  Zeile für Zeile wird im Organizer nirgends verdeckt (Aufträge, Antworten, Co-Pilot: ganzer Text; Korrekturlesen bleibt auf dem Gerät).
- **Vorab-Prüfung #181 (HS4 17.12., D1–D4):** D1 höchstens drei Runden Neubau/Prüfung. D2 Gesundheitsriegel erweitert (ärztlich, Attest, Orthopäd/Kardiolog/Neurolog/
  Psychotherap/Physiotherap, Mutterpass, Medikation, Pflegegrad, Betreuungsbeschluss mit Diagnose); „Diagnose“ nur mit Gesundheits-Zusammenhang, ICD nur mit „ICD“,
  „Arbeitsunfähigkeit“ als Klausel im Arbeitsvertrag zählt nicht. D3 Einzelwort-Namen aus ANDEREN Dateien nur nach Anrede/Titel (`auftragMaskierenBreit`); was die FA-Maske selbst
  wortweise ersetzt („Herr Kurz … Kurz gesagt“ in derselben Datei), behebt FA M6 (Pin). D4 Name über die Drei-Wort-Grenze der Maske ganz verdeckt („Hauke Deichgraf“),
  Berufe/Rollen (`BERUF_ENDE`, `ROLLE`) und Namen nach einer Einrichtung (`EINRICHTUNG`, „Krankenkasse Schirmchen BKK“) lesbar. Meldung nach dem Übernehmen nennt
  zurückgehaltene Gesundheitsunterlagen („1 Gesundheitsunterlage nicht gesendet“). Proben `run-maske-funde` (13), `ki-nachtrag` (14).
- **Runde 4 (HS4 17.12.):** D5 „immer verdecken“/„auch verdecken“ setzt der Organizer selbst durch (`immerVerdecken` in `lib/maske-breit.ts`: ganzes Wort, jede Schreibung,
  Beugung, Einzelwort ab 6 Buchstaben auch mit Bindestrich, nie im Platzhalter, „darf bleiben“ geht vor) – die Maske der FA ab df5ce89/7f510bd nimmt Profil-Personen nur im
  Namenszusammenhang. „(Az. 4 O 77/26)“: Klammer endet das Zeichen. Gesundheit: Betreuungsbeschluss/Betreuungsgericht immer; Tierarzt/Tierklinik/„med. vet.“ nie (außer Bereich
  „Gesundheit & Pflege“ von dir). Probe `scripts/run-maske-immer-tests.mjs` (13, im Bau; gepinnte Maske UND Wegwerf-Pin `tests/fa-maske-df5ce89/`, fällt mit dem endgültigen Pin weg),
  Gegenprobe gegen 1e78bfe ROT (5); `ki-nachtrag` D2 +2.
- **Gesundheit 123 (HS4 17.12., Entscheidung):** Riegel in eigener Datei `src/gesundheit.ts` (`istGesundheit`, ohne Oberfläche). Ohne Arzt, aber mit Krankheit/Behinderung
  zurück: Depression, ADHS, Autismus, Legasthenie, Erwerbsminderung, Berufsunfähigkeit, Behinderung/GdB, Pflegegrad, „arbeitsunfähig erkrankt“, Eingliederungsmanagement,
  Nachteilsausgleich, Schulbegleitung, Insulin/Metformin, Inkontinenz/Sanitätshaus, Unterbringung (nur mit Beschluss/Gericht/Psychiatrie); Klauseln im Arbeitsvertrag zählen nicht.
  „Befund“ allein nicht (Art Befund, „Diagnose“ nur mit Menschen-Zusammenhang – Kfz-, Bau-, Baumgutachten gehen mit), Röntgen in Tier-/Pferdepraxis nicht.
  Probe `scripts/run-gesund-tests.mjs` (6 positiv, 4 negativ, im Bau), Gegenprobe gegen d8a3edf ROT (10).
- **Runde 5 (HS4 17.12.):** H4 – die Tier-Ausnahme gilt nur, wenn der ABSENDER (Absenderfeld oder erste Zeile) eine Tierpraxis/Tierklinik ist und kein Menschen-Riegel
  greift (`MENSCH`: Patient/Patientin, Arztbrief, Attest, Durchgangsarzt, Gesundheitsamt, ICD, Unfallversicherung/BG, Krankenkasse, Haut-/Zahn-/Haus-/Facharzt, Klinikum,
  Diagnose mit Menschen-Zusammenhang); Hautarzt, Dermatologie, D-Arzt, Unfallchirurgie im Kopf; Allergie/Salmonellose/Infektionsschutz als Zustand. D5 – „immer verdecken“
  nur in der Schreibung der Liste, GROSS und mit großem Anfang; klein nur, wenn der Eintrag klein ist oder ab 6 Buchstaben kein gewöhnliches Wort (`kleinErlaubt`: Stoppliste
  der Maske + `KLEIN_WORT`) – „ich weiß nicht“, „schon lange“ bleiben; Leck der Maske nach dem Verdecken neu geprüft (`leckNoch`). Proben `run-gesund-tests` (29),
  `run-maske-immer-tests` (16), Gegenprobe gegen 378f4d5 ROT (16 bzw. 2).
  Runde 5b: Krankheitsnamen/-endungen ohne Arzt (…krankheit, …erkrankung, …therapie, …sucht/…abhängig, Epilepsie, Krebs, Leukämie, Infarkt, Schwangerschaft/
  Beschäftigungsverbot, Demenz, Schizophrenie, Zöliakie, Diabetes, schwerhörig, Blindengeld/Sehbehinderung, Entwöhnung, Krankengeld, …behinderung auch im Wort außer
  Verkehrs-/Bau-/Bahnbehinderung); Erwerbsminderung/Berufsunfähigkeit nur mit Personenbezug (`ERWERB_PERSON`), Renteninformation und BU-Beitragsrechnung gehen
  (`ERWERB_NICHT`); Menschen-Riegel auch Krankengeld, Betriebsarzt, Arbeitsmedizin, „ärztlich“ (nicht „tierärztlich“).
- **Runde 6 (HS4 17.12.):** D1 – erst die Menschen-Riegel, dann die Tier-Ausnahme: `MENSCH` auch Mitarbeiter/in, Arbeitnehmer, Beschäftigte, Schwangerschaft,
  Beschäftigungsverbot, Mutterschutz, arbeitsunfähig, Arbeitsunfall, Unfallanzeige, Pflegegrad, schwerbehindert, Erwerbsminderung, Berufsunfähigkeit; „Diagnose“ allein hebt die
  Ausnahme nicht auf (Kater mit „Diagnose FORL“ geht). Erwerbsminderung/BU immer zurück, nur `ERWERB_NICHT` (Renteninformation, Beitragsrechnung, Versicherungsschein,
  Nachtrag) geht – eine Regel mit der FA. „immer verdecken“ nur mit Genitiv-Endung (-s, -es, -’s): „Kocher“, „Steine“, „Rosen“ bleiben. Proben `run-gesund-tests` (35),
  `run-maske-immer-tests` (18), Gegenprobe gegen 7ee5e8b ROT (6 bzw. 2).
- **Nach Runde 6 (Klaus' Fotos 0.4.44):** Kern – Aktenzeichen nur mit Feldwort und Wortgrenze (Aktenzeichen, Az., Gz., Geschäfts-/Kassen-/Buchungszeichen, Ihr/Unser/Mein
  Zeichen, „Zeichen:“ am Zeilenanfang; „Kennzeichen“, „Wasserzeichen“ nie), ein Wert, der schon Kennzeichen ist, ist kein Aktenzeichen (`erkenneNummern`); Haushalts-Fahrzeug ohne
  genannte Person → keine Person „Fahrzeug …“ mehr (`lib/personen.ts`), Kennzeichen steht als `Datei.fahrzeug`. Prüfstapel 6025: Aktenzeichen 868 → 640 (239 weg: Kennzeichen,
  Satzreste wie „B und Wertmarke“; 11 neu: das echte Zeichen hinter einem früheren „…zeichen“-Treffer). Probe `scripts/run-kern-kennzeichen-tests.mjs` (6, im Bau), Gegenprobe
  gegen 225138f ROT (4).
- **Nach Runde 6, Oberfläche (Klaus' Fotos 0.4.44):** „Text nicht gelesen?“ mit Grund (`Datei.textGrund`: über 30 MB bzw. Scan ohne Textebene) an Zeile (Chip „Text?“)
  und Steckbrief, Knopf „Jetzt lesen“ (seitenweise, `nochmalGenau`); „Text erkennen“ der KI-Karte liest ebenso seitenweise mit Fortschritt und Grund bei Fehler. „Mit KI einordnen“
  an der Zeile springt zur KI-Karte (auch von Ordner/Finden, `karteHolen`, Hervorhebung); ohne Text „Erst Text lesen“ (liest, dann Karte, sonst Grund). Vorschau nie still
  (Frist 20 s, „Vorschau ging nicht: … · Erneut versuchen“). Plan-Grund bei 360 px als eigene Unterzeile. Stift-Formular rollt ins Bild (Klaus' Fall nicht nachgestellt, Schutz).
  Probe `tests/nachrunde6-probe.mjs` (8), Gegenprobe gegen 225138f ROT (7). Fotos `docs/vorschau/nachrunde6/`.
- **Gesundheit ganzer Bereich (HS4 17.12., Nachtrag der Prüfung, 1050 Briefe):** Kranken-/Pflegekasse, AOK/BKK/IKK/hkk/KKH/DAK/Barmer/Ersatzkasse, Apotheke,
  Pflegedienst/-heim, Senioren-/Altenheim, Sanitätshaus, Zahnzusatz als Absender oder in den ersten drei Zeilen → zurück (`KASSE`); geht mit: Beitragsbescheinigung für die Steuer,
  Lohn-/Gehaltsabrechnung, Meldebescheinigung zur Sozialversicherung (`KASSE_NICHT`). D3 Fachrichtung im Kopf (`FACH_KOPF`: Dr. med ohne vet, MVZ, Heilkunde, Medizin ohne Tier/
  Veterinär, patholog/radiolog/orthopäd, …iatrie, …ologie außer Techno-/Bio-/Öko-/Geo-/Theo-/Astro-/Sozio-…, Organ + Zentrum). D1: BEM, Wiedereingliederung, Schwerbehinderung,
  Krebs(erkrankung), Arbeitsunfähigkeit heben die Tier-Ausnahme auf; Tier-Rechnung „Diagnose Kreuzbandriss“ geht. Probe `run-gesund-tests` (61), Gegenprobe gegen 9b98531 ROT (17).
- **Liste nie still ersetzt (HS4/Klaus 17.12., 0.4.44 im Rahmen: eine PDF über „Einzelne Dateien“ ersetzte 415 sortierte Dateien samt Verlauf und Gelerntem):**
  steht schon etwas in der Liste, kommt Neues immer dazu (`einlesenAus`: Auswahl, Ablage, Ordner hochladen, Stapel-Fenster, derselbe Ordner wieder); ein anderer Ordner
  ersetzt nur nach Rückfrage (Abbrechen = dazu). Vor jedem Ersetzen und „Neu beginnen“ sichert `standSichern` den Stand als Index (Gerätespeicher `sicherung-vor-ersetzen:<Ordner>`,
  dazu `organizer-index.json` im Ordner, wenn schreibbar); öffnest du den Ordner wieder, erkennt das Einlesen Bestätigtes daran. Dieselbe Datei noch einmal (Pfad + Inhalt)
  ersetzt eine von dir bearbeitete nicht. Nach Ersetzen/Neu beginnen gilt kein Stapel mehr als erledigt (`erledigtVergessen`, sonst kämen sie beim nächsten automatischen Lauf
  ungetrennt). Probe `tests/ersetzen-probe.mjs` (7), Gegenprobe gegen d3fc9c7 ROT (6).
- **Runde 7 (HS4 17.12.):** E1 – „immer verdecken“ beugt wieder wie 7ee5e8b (-e, -en, -er, -ern, -n, -ns, -s, -’s; mit nur Genitiv blieben 12 Briefe dauerhaft zurück),
  „Koch“ trifft damit auch „Kocher“ (MITTEL, offen für die 124). Gesundheit: vor der Tier-Ausnahme auch die Riegel (Krankheit/Behinderung, Erwerbsminderung, ICD) wie die FA;
  „Rentenauskunft“ in `ERWERB_NICHT`. Proben `run-gesund-tests` (64), `run-maske-immer-tests` (18), Gegenprobe gegen e21415e ROT (3 bzw. 2).
- **Endgültiger Pin (HS4 17.12., FA #416 gemergt):** `lib/maske/` und `stapel-werkzeug/` byte-gleich aus der Familienakte @ `9cafff98033536390f601ae01a57148561ab2319`;
  der Wegwerf-Pin `tests/fa-maske-df5ce89/` ist weg, `run-maske-immer-tests` läuft nur noch gegen die gepinnte Maske (10).

## 0.4.45 Erste Bildschirmseite (HS4/Klaus 17.12.2026, Tablet-Test 0.4.44; Fassung noch nicht erhöht) – nicht veröffentlicht, Merge erst nach HS4-„ok“

- **Grüne Zusammenfassung** `Zusammenfassung` (`src/seiten.tsx`, `[data-zusammenfassung]`) oben auf Ordner und Sortieren: „✓ n fertig · m unsicher · k in Arbeit“
  (fertig = gesiebt und nichts offen, unsicher = offenes Feld, ohne Gesperrtes/Doppeltes); Tipp → Sortieren, „Fertig sortiert“ ganz offen.
- **Listen ab Werk zu** (ersetzt den innen scrollenden Kasten aus Punkt 6): höchstens `LISTE_ZU` = 8 Zeilen, `MehrZeigen` „Alle n zeigen ▾“ / „Weniger zeigen ▴“
  (Handy „Alle n“/„Weniger“), Kopfzeile mit Zahl `ListenKopf` klappt ebenso, Zustand je Liste in `do-liste-offen-v1` (`useListeOffen`, `listeOeffnen`); offen = volle
  Länge (höchstens `LISTE_MAX`), kein innerer Scroll. Gilt für Ordner, Bitte prüfen, Fertig sortiert, In Arbeit, Doppelte, Ähnliche und die rechte Liste unter „Finden“
  (nie mehr leer; das alte gemerkte „zu“ `do-finden-liste-zu` gilt nicht mehr).
- **Erste Bildschirmseite:** bei 1280×800 und 360×740 Zusammenfassung, Listenkopf und „Mit großer KI sortieren“ ohne Scrollen – die KI-Karte steht darum vor den Listen.
- **Finden:** Auswahlfelder oben/unten ohne Polster (Text „Zu prüfen“ war abgeschnitten, `.sicht-wahl select` ging vor), Höhe `--feld-hoehe` (rem); Wurzel „Alle Dateien“
  zählt die Dateien (andere Wurzeln weiter die Ordner, 0.4.21).
- Probe `tests/erste-seite-probe.mjs` (17, 275 Dateien), Gegenprobe gegen 1902268 ROT (14). Proben, die ganze Listen zählen, öffnen sie vorher (`do-liste-offen-v1`).

## 0.4.45 (Punkt 7 Teil 2, HS4/Klaus 17.12.2026; Fassung noch nicht erhöht) – nicht veröffentlicht, Merge erst nach HS4-„ok“

- **Nochmal genau lesen:** im Steckbrief (Auge) eines Briefs mit „Seite n schlecht gelesen“ Grund + Knopf `[data-genau-lesen]` („Liest genau … Seite i von n“). `genauLesen`
  (`src/text-neu.ts`) liest mit den Lese-Diensten des Pakets (`stapelDiensteDo`), Lesart „Genau“ (Hülle `DO_RAHMEN.lesart`, sonst `leserWahl`), danach die Wahl von vorher;
  eigener Schlüssel je Lesen (das Paket hält Name|Größe im Speicher, `stapelVergessen` leert nur IndexedDB). Danach `mitNeuemText`: Felder neu aus den Sieben, `bestaetigt` bleibt;
  Gründe „schlecht gelesen“ ersetzt (`pruefGruendeSetzen` in `src/nachtlauf.tsx`), übrige bleiben. Während des Laufs gesperrt (`LAUF_GESPERRT`). Liest den ganzen Brief (Teile sind kurz).
- **Text bearbeiten:** „Erkannter Text“ → `[data-text-bearbeiten]` → Feld, Speichern = `z.textBerichtigen`: ersetzte Wörter (Zeile für Zeile, gleich viele Wörter) werden Lernpaare
  (`do-lernpaare-v1`, Paket `lernpaarMerken`), `stapelDiensteDo.lernpaare` wendet sie beim nächsten Lesen an; Text neu gesiebt.
- **Fehler aus 121 C behoben:** „Im Hintergrund vorbereiten“ (Einzelne Dateien → Stapel-Fenster) las dieselbe PDF zusätzlich und ersetzte am Ende die Liste samt den Briefen des
  Laufs (`imHintergrund` war nie gefüllt). Ein ganzer Stapel, der schon in der Liste steht, bekommt den Text des Laufs (`motorUebergeben` → `z.textSetzen`).
- Probe `tests/genau-lesen-probe.mjs` (11), Gegenprobe gegen 1902268 ROT (9). Offen aus Punkt 7: Trennen eingebettet (mit FA).

## 0.4.44 (Code 84, Vorrat v65; HS4/Klaus 16.12.2026, gesammelt mit FA 2.28.122) – **veröffentlicht 19.12.** (von main da998f5 mit allen Ständen darüber), Nachweis `docs/VEROEFFENTLICHUNG-0.4.44.json`, nicht erneut ausgeben; nächste 0.4.45 (Code 85)

- **1 Haken-Fix (Vorrang):** bestätigen lässt sich nur, was ALLE Siebe durch hat (`gesiebt` = `stufe ≥ 5`, `src/ziel.tsx`): Liste „Fertig sortiert“ mit dem
  Alle-Haken; Ungesiebtes steht unter „In Arbeit (n)“ ohne Haken (`[data-in-arbeit]`). Der Haken merkt den Stand der sieben Felder (`hakenFp`); ändert sich
  danach ein Feld (Sieb, KI, Stift), verfällt er (`hakenGilt`, gilt für `istFertig` und `mitHaken`). Beim Laden einmalig `hakenBereinigen`: Haken an
  Ungesiebtem weg (in 0.4.43 hätten sie nach dem Sieben ungesehen alles „von dir“ in die Akte geschickt – Gegenprobe gegen a27d956: FA nahm 98 von 98).
  Probe `tests/bestaetigen-probe.mjs` (20), Gegenproben 31ac475 und a27d956 ROT.
- **2 Start/Weitermachen:** Tipp → im selben Bild Laufzeile „Startet …“ (`useStartet` in `src/nachtlauf.tsx`; Knopf und Kasten „Einlesen angefangen“ verschwinden,
  solange es startet – vorher schluckte der Knopf Tipps während des Selbststarts). Nach dem Öffnen: Selbststart → sofort „Läuft weiter …“ ohne Knopf; sonst EIN
  Hauptknopf (der grüne Link „Weitermachen“ in der Laufzeile ist weg). Halt-Wunsch übersteht das Schließen (`lesen()`: „Angehalten bei …“, kein Selbststart).
  Nie „PDF 0 von N“: vor dem ersten PDF „Angehalten – noch nicht begonnen (N PDF)“. Gesperrte Wege (Ablage, Einzelne Dateien, Ordner hochladen, Testordner, Stapel prüfen,
  Zuletzt) sind `aria-disabled` statt `disabled`: ein Tipp zeigt die Zeile „Läuft gerade automatisch – erst „Anhalten“ …“ (`[data-sperr-grund]`, HS4 16.12.).
  Probe `tests/start-probe.mjs` (8), Gegenprobe gegen a6f540f ROT.
- **3 Zahlen:** feste Nummer je PDF = Stelle in der sortierten Ordnerliste (`nummerNach`, `ordnungPdf`), erledigt je Datei sofort gesichert (`motorUebergeben`,
  vorher erst nach dem 6er-Schub → nach Neustart „PDF 23“ → „PDF 20“); „setzt bei Seite x fort“ (erste gemeldete Seite > 1), „k schon gespeichert – übersprungen“;
  die Ordnerzahl im Kasten ist die des Laufs (`nacht.gesamt`), auch angehalten. Probe in `tests/start-probe.mjs` (8), Gegenprobe gegen 858b62c ROT.
  Der Hook `nachStapel` aus Paket 122 kommt mit Punkt 4.
- **6 Listen:** jede lange Liste (Ordner, Bitte prüfen, Fertig sortiert, In Arbeit, Doppelte, Ähnliche) steht in `.liste-kasten` (Höhe nach Fenster, scrollt innen,
  höchstens `LISTE_MAX` = 400 Zeilen), „Alle n zeigen“ entfällt; Ungesiebtes ohne Unterzeile; im Lauf kein Überblick. Probe `tests/listen-probe.mjs` (9), Gegenprobe gegen 1adc907 ROT.
- **7 Bearbeiten (Teil 1):** EIN Formular seitenweit (`src/formular.ts`, `useFormular`/`formularSetzen`; Zeilen, Finden, KI-Plan); der Steckbrief (Auge) hat kein eigenes
  Formular mehr, nur „Bearbeiten“ (`bearbeiten`-Prop → Formular der Zeile). Die sieben Felder als Chips (`[data-feld-chip]`) statt Auswahlliste. Probe in
  `tests/bestaetigen-probe.mjs` (23), Gegenprobe gegen eb07e2c ROT. Offen (Teil 2): „Nochmal genau lesen“, erkannten Text bearbeiten, Trennen eingebettet (mit FA).
- **4/5 Wach und große Dateien (ohne Paket 122):** EIN Wachhalten der Hülle für den ganzen Lauf (`wachGeteilt` in `src/stapel-anschluss.tsx`, gezählt: Lauf, Motor je Schub
  und jeder Stapel der Dienste teilen es; die Hülle stoppt erst, wenn der Letzte fertig ist – vorher stoppte jeder Schub/Stapel das Wachhalten). Kurze Pausen im Lauf
  über `pause()` (`src/pause.ts`: verdeckt → MessageChannel statt gedrosseltem setTimeout). Stillstand = kein **Herzschlag** seit 5 min (`src/herzschlag.ts`: neue Seite,
  Texterkennung einer Seite beginnt/endet, Teil geschrieben; HS4/Klaus 16.12.) → „Keine Bewegung – diese Datei überspringen“ (`nachtUeberspringen`: Datei nach
  `stand.spaeter`, Neuladen, Lauf geht von selbst weiter, Datei ungetrennt mit „übersprungen – später prüfen“); rechnet ein Schritt länger, „(seit n min)“ in der Zeile;
  je Datei gezählt (`stand.haengt`), zweimal → beim nächsten Start „zweimal ohne Fortschritt – einzeln prüfen“. `aktuellPfad` schon beim Holen der Bytes. Teile eines getrennten Stapels einzeln eingelesen (seit Paket 122 „Briefe speichern k von n“).
  **Eine PDF je Schub** (`SCHUB = 1`, HS4 16.12.): die Datei wird erst geholt, wenn sie dran ist; Laufzeile, Nummer und Knopf „Keine Bewegung – diese Datei überspringen“ (Name in `data-datei`/Hinweis) nennen dieselbe
  Datei (vorher holte der Lauf fünf voraus, die Zeile nannte die vorige Datei – Foto w1 „PDF 60 · scan_0002.pdf“ / Knopf „scan_0008.pdf“).
  Probe `tests/wach-probe.mjs` (12, Herzschlag hält „Keine Bewegung“ fern, echter Stillstand über eine 25 s gestaute Datei, „Knopf = Laufzeile = Nummer“), Gegenproben gegen ec85a68, 6fcf35c und 7331ddb ROT. **Paket 122** (Pin `stapel-werkzeug/` @ FA `015e515`, endgültig – enthält #394–#397, #399, #402, #403): EIN Motorlauf über den ganzen Ordner
  (Schub-Schleife weg; `datei()` holt jede PDF erst, wenn sie dran ist; `vorStapel` = Speicher-/Häppchen-Pause, `nachStapel` = unlesbar/übersprungen in die Liste;
  `teilFertig` zählt „Briefe speichern k von n“), Laufzeile im Wortlaut des Pakets (`laufText`; langer Schritt „liest Seite 43 … (seit 2 min)“ über `useBewegung`/`phaseVon`,
  sonst „öffnet die Datei …“), Herzschlag = die Uhr des Pakets (`src/herzschlag.ts` leitet weiter). Probe `tests/wach-probe.mjs` (14), Gegenprobe gegen d390b52 ROT.
  **Große Dateien:** `uebergebenEinzeln` – jeder Teil wird angelegt, eingelesen, freigegeben, dann der nächste (nichts im Schub im Speicher).
  **Kopfzeile:** `StapelTeil.kopfzeile` → `vorgabe.kopfzeile` → `Datei.vorgang` (≤ 120, nur wenn leer; `mitVorgabe` in `src/app.tsx`); „Fertig sortiert“
  gruppiert zuerst nach Vorgang, dann nach Absender (`gruppenNachAbsender`). Probe `tests/gruppe-probe.mjs` (6), Gegenprobe gegen 8722993 ROT.
  Seit Paket @ FA `951f338` (FA #406, #407 kurze Laufzeile „PDF 70/93 · speichert 2/9“ mit ▾, Stillstand erst nach 5 min echter Ruhe; die eigene Laufzeile des Organizers ebenso: `kurzAus`, `[data-lauf-kurz]`, Einzelheiten `[data-lauf-details]`) gibt auch der Einzeln-Weg `kopfzeile` und „Seite passt evtl. zu Brief k“ mit (`teilAus`, wie ganze Stapel).
- **9 Listenname (Teil, ohne Paket 122):** `listenName` (`src/namens-vorschlag.ts`): „… – Brief k von n.pdf“ heißt in allen Listen „Art · Absender · Datum“, sobald
  die Siebe es kennen (`stufe ≥ 3`, mindestens zwei Teile); Dateiname im Hinweis der Zeile; selbst umbenannte Dateien bleiben. `MitteName` nimmt „.2026“ nicht mehr als
  Endung (Endung beginnt mit Buchstaben), Listenname hinten mit „…“. Probe `tests/listenname-probe.mjs` (6), Gegenprobe gegen 47f3e37 ROT.
  **Index `vorgang`** (FA 2.28.122 liest es, `lib/organizer-uebernahme.ts` dort): `Datei.vorgang` aus dem KI-Plan (`planUebernehmen`), im Index höchstens 120 Zeichen
  (`steckbrief` in `lib/index-format.ts`, Kern – FA zieht nach). **`text` je Datei** in `DO_RAHMEN.uebergeben` (`dateien[].text`, ≤ `TEXT_MAX` 20.000; freiwillig, die
  Brücke der FA reicht es durch). Probe `tests/vorgang-probe.mjs` (5), Gegenprobe gegen 6fcf35c ROT; ki-sortieren-probe +1.
  **Gruppe je Absender** (`gruppenNachAbsender` in `src/seiten.tsx`): „Fertig sortiert“ zeigt Briefe desselben Absenders (`absenderKurz`) unter einer
  Kopfzeile „<Absender> (n)“ mit eigenem Haken (bestätigt genau die Gruppe); Absender mit einem Brief ohne Kopfzeile danach; ohne Gruppe flach. Probe `tests/gruppe-probe.mjs` (5),
  Gegenprobe gegen 6fcf35c ROT. Seit Paket 122 zuerst nach Vorgang/Kopfzeile (siehe Punkt 4/5).
- **8 Wortlaut:** Filter „Unsichere zeigen (n)“ / aktiv „Alle zeigen“ / Handy „Unsichere (n)“ (`KurzWort`), Unterzeile, Abzeichen und Ergebniszeile „unsicher“;
  der Index an die Akte behält „bitte prüfen“ (die FA-Regel liest es). Probe in `tests/nachtlauf-probe.mjs`.

## Lauf (2.28.121 Block C, HS2/Klaus 15.12.2026): ein Weg, eine Zeile, nie zwei Läufe – nicht veröffentlicht, Merge erst nach HS2-„ok“

- **Ordner gewählt** (Ordner der App/am PC mit PDFs): nichts wird gelesen, vorn „▶ Alles automatisch verarbeiten (n Dateien)“, daneben „Selbst prüfen“
  (Stapel-Fenster) und „Nur einlesen“ (`gewaehlt` in `src/app.tsx`). Auswahl einzelner Dateien und Testordner wie bisher.
- **Nie zwei Läufe:** während des Laufs sind Ablage, Chip „Zuletzt“, „Ordner hochladen“, „Einzelne Dateien“, „Stapel prüfen“ gesperrt, Grund im
  Hinweis (`laufAktiv`, `LAUF_GESPERRT`); „Im Hintergrund vorbereiten“ im Stapel-Fenster startet den Motor (`nachtStarten(z, q)`), kein eigener Lesekreis.
- **Eine Zeile, eine Zahl:** „PDF k von N · Seite i von n · Name“ sofort, fest oben (sticky); Überschrift „Jetzt: <Ordner> · <Zahl>“ während des Laufs;
  Ergebnis mit Hauptknopf „Prüfen ›“; „Abgebrochen: … · Weitermachen“.
- **Weitermachen:** ein Weg („Automatisch weitermachen“); ein angefangenes Einlesen (auch aus 0.4.42) kommt so in die Liste (`angefangenUebernehmen`),
  nichts wird neu eingelesen; ganze Stapel nimmt der Lauf mit den Bytes, die er schon hat. Ordner nicht erreichbar: roter Knopf „„Name“ neu wählen?“.
- Testordner-Link nur, wo es den Testordner gibt (`testordnerDa`); „Brief 1 von 3“ bleibt in der kurzen Namensanzeige lesbar.
- **Nicht hier (Paket der FA):** „▶ Alles automatisch verarbeiten“ als Hauptknopf im Stapel-Fenster, „Trennung stimmt“ gesperrt während des Lesens,
  Live-Liste mit Auge/Umbenennen, Titel/Datum in der Trennlinie antippbar (HS2 C12/C15) – gehört in `stapel-werkzeug/` der Familienakte.
- **Probe** `tests/weiter-update-probe.mjs` (alte Fassung 3231e03 liest an, neue macht weiter; Freigabe da/weg; Lesezugriffe gezählt), Gegenprobe gegen 00fe900 ROT.

## Bestätigen (2.28.121 Block B, HS2/Klaus 15.12.2026): fertig = was die Familienakte annimmt, nicht veröffentlicht, Merge erst nach HS2-„ok“

- **Anlass:** FA 2.28.120 lehnte 0 von 10 ab („Noch nicht von dir bestätigt“), der Organizer zeigte sie grün ✓. Die FA legt nur ab, wenn der Bereich
  „von dir“ (oder von der großen KI) ist und keines von Bereich, Art, Absender, Datum, Frist, Betrag, Person „bitte prüfen“ ist.
- **`istFertig`/`zuBestaetigen`** (`src/ziel.tsx`) = genau diese Regel, dazu `d.haken` (Klaus 15.12.): **Haken-Liste** statt roter Knöpfe – oben EIN Haken
  „Bestätigen (n)“ (Tipp = alle, noch ein Tipp = alle zurück, gemischt = Strich), je Zeile Haken · Name · Auge · Stift · Papierkorb, keine Unterzeile, nichts Rotes,
  kein „?“ (Klaus: „ein Fragezeichen statt eines Hakens gibt Rätsel auf“ – **bewusste Ausnahme von der „?“-Regel nur für diese Liste**). Haken an (`z.hakenSetzen`) =
  alle sieben Felder bestätigt (`mitHaken` im Index), geht in die Akte; Unsicheres ohne Haken mit dezentem Strich links (`istUnsicherFeld`), Einzelheiten hinter dem Stift.
  Mail-Anhänge reisen zur Akte als „Mail.eml/Anhang.pdf“ (`zuAkte`/`vonAkte` in `src/app.tsx`; mit „ › “ fand die Akte sie nie). Betrag = brutto (`erkenneBetrag`, wie FA #383).
- **Stift (`FeldAendern`):** Name (vorbefüllt mit `namensVorschlag`, `src/namens-vorschlag.ts`) und Feld in EINEM Formular, EIN Knopf; gleicher Wert =
  „Bestätigen“ (Quelle „du“), danach das nächste offene Feld; Betrag wählbar; Infozeile (Absender · Datum · Betrag) bleibt stehen.
- **KI-Plan „Alles übernehmen“** bestätigt auch Datum/Frist/Betrag (Quelle „ki“ = im Index „von dir“) und setzt den Namen „<Vorgang> · <Absender kurz> · <Datum>“.
- **Probe** `tests/bestaetigen-probe.mjs` gegen die ECHTE Regel der FA (`tests/fa/`, byte-gleich mit Pin, `node tools/fa-regel-nachziehen.mjs`):
  Kern-sicher → kein Haken, die FA nimmt 0; 10 Haken → die FA nimmt 10; oben alle → die FA nimmt jede mit Haken (auch Mail-Anhänge). Gegenprobe gegen 31ac475 ROT (FA nahm dort 0 von 73).

## Speicher (2.28.121 Block A, HS2/Klaus 15.12.2026): 0.4.43 (Code 83, Vorrat v64), nicht veröffentlicht, Merge erst nach HS2-„ok“

- **Anlass (Klaus' Gerätetest FA 2.28.120):** 94 PDFs füllten die 500 MB des App-Speichers mit Kopien; die Akte startete danach nicht sauber.
- **Nie Originale aus einem gewählten Ordner kopieren** (nativ/Ordner am PC/Testordner): die App öffnet ihn wieder (`quelleWieder`, `original()`);
  „Ordner hochladen“ nimmt in der App (auch im Rahmen der FA) den Ordnerzugriff der App (`nativWaehlen`); der alte Hintergrundweg kopiert dann nicht.
- **Arbeitsordner `<Quelle>/_Organizer-Arbeit/`** (`ARBEIT_ORDNER`, `Quelle.arbeit` in `src/quellen.ts`, Index `do-arbeitsablage-v1` in `src/arbeit-ablage.ts`):
  getrennte Briefe gehen dorthin (`alsQuellDatei(…, ziel)`), gelesen wird von dort; der Ordner wird beim Einlesen nie mitgelesen. Nach Übergabe
  („abgelegt“), Leeren, Neu beginnen und beim Start (verwaist) werden die Dateien entfernt (`arbeitRaeumen`; FA-Hülle braucht dafür
  `FamilyFolders.arbeitEntfernen` – ohne bleiben sie liegen und werden vergessen). Ohne Schreibrecht: Kopien, aber **Häppchen ≤ 300 MB** (`HAEPPCHEN_BYTES`),
  dann Pause „Bitte prüfen und übergeben, dann geht es von selbst weiter“ (geht weiter, sobald die Kopien unter die Hälfte fallen).
- **Gerät ≥ 85 % voll** (`navigator.storage.estimate` nach jedem Schub): Pause „Speicher fast voll – pausiert · Weitermachen“. „Motor belegt“ ist Abbruch, nicht fertig.
- **„In der App gemerkt“** hat immer (wenn > 0) „Freigeben“ (`speicherFreigeben`: was nur hier lag, kommt nach Rückfrage aus der Liste); verwaiste Kopien
  beim Start weg (`speicherAufraeumen`), „Verwerfen“ räumt mit, Leeren/Neu beginnen sagen „Speicher freigegeben: X MB → 0 MB“.
- **Liste nie überschrieben:** `einlesenAus` (dazu) und `entfernen` rechnen mit `dateienRef` (neuester Stand) – vorher fielen bei schnellen Lieferungen Briefe heraus.
- „Alles automatisch verarbeiten“ auch nach einem Neustart (nur der Ordnername gemerkt, `nachtMoeglich`/`nachtStarten`).
- **Probe** `tests/speicher-probe.mjs` (94 erfundene Stapel ≈ 600 MB, Ordner der App in Node nachgestellt; eigener CI-Lauf `speicher`, Gegenprobe gegen 3231e03 ROT).

## Nachtlauf im Organizer (15.12.2026, Bausitzung Strang A für HS2, Auftrag 2.28.120): auf Zweig `claude/nachtlauf-organizer`, nicht veröffentlicht, Merge erst nach HS2-„ok“

- **Grundsatz (Klaus, verbindlich):** der Nachtlauf läuft ganz im Organizer; Ergebnis = getrennte, sortierte Briefe in der Liste, Unsicheres „bitte prüfen“.
  In die Akte geht nichts ohne den einen Klick (Alle-Haken → Übergeben, vorher rotes „Bestätigen?“).
- **Namen (HS2/Klaus 15.12.):** das Wort „Nachtlauf“ steht nicht in der Oberfläche (nur im Code). Hauptknopf vorn in der Wege-Zeile „▶ Alles automatisch
  verarbeiten (n Dateien)“, im Kasten „Einlesen angefangen“ „▶ Automatisch weitermachen (k übrig)“ + „Verwerfen“, „Weitermachen (nur einlesen)“ als Link;
  darunter die Erklärzeile 12 px. Schmal „Automatisch (n)“ (Ausnahme bis 50 % in `docs/KNOPFMASS.md`). Während des Laufs Punkte · „Datei k von N · Seite … · Name“.
  Nicht-PDF nach Art („12 Bilder + 12 sonstige“), „Bilder als PDF übernehmen (n)“ (`bilderAlsPdf`). Vorschau `docs/vorschau/120/`.
- **Knopf** (`src/nachtlauf.tsx`, Stand in `localStorage` `do-nachtlauf-v1`): im Kasten „Einlesen angefangen“ und unter der Ordner-Karte; übernimmt den
  angefangenen Stand ohne neue Ordnerwahl (`quelleWieder` in `src/app.tsx`; Android über `merkId` aus `nativWaehlen`), trennt jeden PDF-Stapel
  (`stapelZuBriefen` in `src/stapel-fenster.tsx`), überspringt erledigte, siebt am Ende ohne Halt (`naechstes(5, { ohneHalt })`). Übersteht Neuladen/Update.
- **Eine Zeile** mit Anhalten, danach „N Dateien → n Briefe · k bitte prüfen · u unlesbar“ und „(N Dateien = s Stapel + x keine PDF …)“; Filter „Nur bitte prüfen“ an der Liste.
  Stapel-Fenster: „Stapel k: n Briefe im Organizer · m weitere in Arbeit“, Briefe gehen bei „Trennung stimmt“ sofort in die Liste.
- **Fortschritt nur einmal** (auf der Ordner-Seite nur in der Karte), „Anhalten“ zeigt eine sichtbare Zeile; im Rahmen Leiste schlank (≤ 32 px, normale Schrift),
  unten Platz für den runden KI-Knopf der Hülle. Offen: gemeinsamer Punkte-Baustein und Motor des Hauptstrangs, sobald das Paket kommt.
- **HS2-Runde 2 (15.12.):** eine Dateizahl überall (Mail-Anhänge eigens: „101 Dateien im Eingang (+3 Anhänge aus Mails)“), Ergebnis EINE Zeile, Aufschlüsselung hinter ⓘ;
  unlesbarer Stapel zählt als ein Brief (Briefe ≥ Stapel); Laufzeile mit „Seite i von n“, Punkte 6 px; am Handy „Ordner auf dem Gerät wählen“, Wege als Symbolknöpfe in einer Zeile.
- **Motor und Punkte (Paket 2.28.120, FA @ 98b08119, PR #156):** `stapel-werkzeug/nachtlauf.ts` liest die PDFs in Schüben zu 6 (`SCHUB`), hält nie an,
  SHA-256-Erledigtes (Stand `do-motor-v1`), nachts „Genau“ (`DO_RAHMEN.lesart`, sonst die eigene Wahl), wach (`DO_RAHMEN.wach`), Fortsetzen ohne Neuwahl
  (`DO_RAHMEN.stapelOrdner`), lief er beim Schließen, geht er beim Start weiter (`NachtlaufWeiter`). Punkte `stapel-werkzeug/aktiv.tsx` („hängt? · Neu starten“).
  Gründe aus `StapelTeil.pruefen` (`do-pruefgruende-v1`) zählen als „bitte prüfen“ (`bittePruefen`). Übersprungene Stapel (gleicher Inhalt) kommen ungetrennt in die Liste.
- **Probe** `tests/nachtlauf-probe.mjs` (31, Gegenprobe gegen 6f45476 ROT) in der CI.

## Stapel-Paket und KI an der Liste (14.12.2026, Bausitzung Strang A für HS2): 0.4.42 (Code 82, Vorrat v63) – PR #153, **nicht veröffentlicht, Merge erst nach HS2-„ok“**

- **G (14.12., PR #154):** Paket und Maske auf FA `ff56266a` („Paket 119“); „Ordner hochladen“ (Browser, Rahmen) und „Ordner wählen“ im Stapel-Fenster
  über den Baustein `stapel-werkzeug/ordner-waehlen.ts` (`src/ordner-wahl.ts`: Hülle → App über FamilyFolders → Picker → Ordner-Eingabe); in der App
  bleibt „Ordner hochladen“ bei der Quelle der App (liest nach Bedarf). Feste Maße, „Zustände“, Übergabe nie still – siehe oben und „Feste Regeln“.
- **Meister-Paket** `stapel-werkzeug/` byte-gleich aus der Familienakte @ `443f46eb` (nur `node tools/stapel-werkzeug-nachziehen.mjs --quelle … --stand <sha>`,
  `--pruefen` im Bau; `lib/stapel-kern/` und das alte `src/stapel-pruefen.tsx` sind weg, pdf-lib-Pin in `src/public/vendor/pdf-lib-herkunft.json`).
  Anschluss im Modus „organizer“: `src/stapel-anschluss.tsx` (Dienste, OCR der Hülle oder Lesekern), `src/stapel-fenster.tsx` (Schritt beim Holen,
  Hintergrund → Teile in die Organizer-Liste, nie in die Akte), Namen nur in `src/stapel-namen.ts` (kein App-Name im Paket). Maske ebenfalls @ `443f46eb`.
- **Ablauf A2':** Ziel einmal (`src/ziel.tsx`), Holen, Stapeltrennung automatisch bei PDFs („Weiter ohne Trennen“), Sortieren, **ein** Abschluss-Knopf.
  Rahmen-Haken in `src/rahmen.ts` (alle freiwillig): `ziel`/`zielAendern`, `fortschritt`, `ocr`, `lernen`, `ordnerWaehlen`; Antwort je Datei (`je`, Fehler an der Zeile),
  übergeben werden nur bestätigte (`nurBestaetigt`). Ordnerwahl mit Unterordnern (`src/ordner-wahl.ts`).
- **Geholte Dateien überstehen Neuladen:** Kopien in IndexedDB `DateiOrganizerDateien1` (≤ 500 MB, `src/datei-speicher.ts`), Speichern sofort bei `pagehide`.
- **„Mit KI bearbeiten (n)“:** Mehrfachwahl mit einem Haken oben (`AlleHaken`, „gemischt“), Aufträge in Teilen („Auftrag k von N kopiert …“), „Text erkennen“ für Dateien ohne Text.
- **Klaus' Testpunkte:** Dateiliste auf der Ordner-Seite, „Weiter: Sortieren ›“ mit Markierung „neu aus Stapel“, leere Bereiche ohne Karte, kleine Meldungen,
  Abschluss gleich nach den Sieben, Einstellungen/Hilfe ≤ 40 % je Karte (`docs/KNOPFMASS.md`), „Was ist neu“ auf der Hilfe-Seite.
- **Proben:** dateien, ziel, ordnerwahl, ki-viele, stapel (neu auf das Paket), knopfmass (+ Karten ≤ 40 %), je mit Gegenprobe in der CI; UI 290, Native 110. Am Gerät ungeprüft.

## Strang A (10.12.2026, Bausitzung für HS2): **0.4.41 veröffentlicht 10.12.** Android, Windows (Release `v0.4.41`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.41.json`, nicht erneut ausgeben

- **Release-Probe (#151):** `tools/native/verify-signed-install.py` liest „Testordner (erfunden) · N“ aus der Bedienhilfe-Ansicht; die Unterzeile der Ablage ist schmal darum nur unsichtbar (sr-only), nie `display:none`. `--selbsttest` (Gegenprobe), `tests/release-stand-probe.mjs` (+ Gegenprobe) in der CI.

- **A1 Maske auf FA-Stand:** `lib/maske/` byte-gleich aus der Familienakte @ `ee6b00f` (2.28.115: Anschrift „Familie Vorname Nachname“,
  Rufnummer am Satzende, **enge Maske**: Firmen mit Rechtsform lesbar, zwei großgeschriebene Wörter nur noch „möglich“). Nachziehen jetzt
  per `git show` am Commit, voller SHA im Pin (`node scripts/maske-nachziehen.mjs [../Meine-Familienakte] [--commit …]`).
  **Breite Ergänzung nur im Organizer** (`lib/maske-breit.ts`, nicht gepinnt, nicht im Kern): der Organizer hat kein Profil wie die Akte –
  ohne sie gingen „Grüßen Ole Brink, …“, „An: Mara Testfeld, …“, „zwischen Ole Brink und …“ lesbar hinaus. Alles „Mögliche“ wird danach als
  ganzes Wortpaar ⟦NAME-n⟧ (wie bis 0.4.40), außer es steht irgendwo mit Rechtsform oder soll bleiben. Alle drei Wege: `auftragMaskierenBreit`
  (KI sortieren, Pseudonymisierer), `organizerTor` (Co-Pilot). Lecktest `scripts/run-maske-leck-tests.mjs` (14) im Bau, Gegenprobe
  `--ohne-breit` (8 ROT; seit Maske @ fb9fce5 mit FA #413-Härtung noch 2 ROT – die enge Maske fängt mehr selbst) im Bau, `--alt` gegen die Maske aus 0.4.40 (ROT: Rufnummer am Satzende) in der CI. Kern-Bereiche DO = FA byte-gleich.

- **A3/A4 0.4.41 (Klaus 10.12.: Liste kompakt, keine Extrazeilen):** Sortieren-Zeile bleibt eine kurze Zeile (≤ 64 px bei 360 px), Namen „Anfang…Ende“
  (`MitteName`); „Name ändern“ (= Titel bei der Übergabe, `z.umbenennen`) und „Mit KI einordnen“ nur für diese Datei (`kiNurSetzen`) erst im Stift-Bereich.
  „Finden“ ohne Dateien: Ablage dort (`FindenLeer`), kein Rücksprung; Ablage-Feld leer klein (Erklärung schmal nur hinter ⓘ). Probe `tests/zeile-probe.mjs`
  (12, Gegenprobe gegen main 79f3e8a 9 ROT). A2' (#146) ruht: die Stapel-Oberfläche baut die FA als Meister.
- **Stapel-Kern auf FA 2.28.115** (HS2 10.12.): `lib/stapel-kern/{erkennung,lesbar,unsicher,stand}.ts` byte-gleich @ `903998454a3e` (Pin
  `stapel-herkunft.json`, `tools/stapel-nachziehen.mjs` zieht jetzt auch `unsicher.ts`, `stand.ts`). `ocrZeilen` (`src/vendor.ts`) wie FA `app/wfpdf-kern.ts`:
  Seiten-Wörterbuch, O/0 · T/1 · VV→W berichtigen (`zeichenBerichtigen`), 80-%-Grenze für wichtige Wörter, Wort-Box. Probe `run-stapel-tests` 23 (Gegenprobe 10 ROT).
  `stand.ts` nur gepinnt (noch nicht benutzt). Paket `stapel-werkzeug/` (#145) liegt ungenutzt auf main; die Oberfläche baut die FA als Meister, der DO zieht nach.

- **Lernbericht-Vorbereitung (HS2 10.12.), in 0.4.41:** Einstellungen › Zeile „Lernbericht erstellen“ (ⓘ), Bericht erst nach Klick (`src/lernbericht.ts`): Dateien je Art,
  Sicherheit/Quelle je Feld, Korrekturen je Feld, Fehlerarten Fach → Fach (aus `do-lehrfaelle`, nur feste Fächer), Klickwege (`zaehlen`, nur feste Kurzwörter,
  höchstens 120; Merker `do-lernzaehler-v1`). Keine Texte, Namen, Dateinamen; höchstens 16 KB; „Kopieren“, „Als Datei teilen“, „Zurücksetzen“ (nur Klickwege).
  Probe `tests/lernbericht-probe.mjs` 9 (Gegenprobe gegen main 8 ROT).

- **Gemeinsames Knopfmaß (HS2/Klaus 10.12., in 0.4.41):** CSS-Variablen wie die FA `--knopf-hoehe` (≤ 600 px 32 px, sonst 36 px), `--knopf-pad`,
  `--knopf-schrift` (14 px), `--knopf-luecke` (6 px), `--knopf-schritt-hoehe` (28 px, „Erste Schritte“); `.button` eine Zeile (nowrap), Radius 8, Symbol 16 px.
  Probe `tests/knopfmass-probe.mjs` (360×740 und 1280×800, alle Seiten: ≤ 34/38 px, eine Zeile, kein Überlauf, Knöpfe + Leisten ≤ 25 %), Gegenprobe gegen 4eba629 7 ROT.
- **Handy kompakt (Klaus/HS2 10.12., nach 0.4.41, nicht veröffentlicht):** bis 600 px eindeutige Handlungen nur als Symbolknopf 32×32 (`.symbol-handy`,
  `.knopf-wort`, wie FA), übrige Wörter gekürzt (`KurzWort`, kein Knopf über 33 %), seltene Aktionen in „⋯ Mehr“ (`Mehr`), Ablaufbild einzeilig,
  ⓘ 22 px mit Tipprand, Haken ohne eigene Spalte, „Stapel prüfen“ als Link in der Linkzeile (keine Karte). Alles: `docs/KNOPFMASS.md`.
  Probe `tests/symbolknopf-probe.mjs` (mit Selbst-Gegenprobe „fetter Knopf“), Gegenprobe gegen 0a7afa9 in der CI. Merge erst nach HS2-„ok“ zu den Fotos.

## Knöpfe zeigen das Ziel, Lesekern Fassung 2 (10.12.2026, Leitsitzung M): 0.4.40 (Code 80, Vorrat v61) – nie einzeln ausgegeben, kam mit 0.4.41

- **Grundregel (Klaus 10.12.2026, siehe „Feste Regeln“):** auf einem Knopf steht, was beim Tippen passiert, nicht, was gerade ist.
  Umgebaut: Discovery Ton (Lautsprecher + „Ton aus“ bei laufendem Ton, durchgestrichen + „Ton an“; oben und am Kurzfilm), Untertitel
  („Untertitel ein“/„Untertitel aus“), Sortierrichtung unter „Finden“ (Pfeil = Ist, Hinweis = Ziel), Pseudonymisierer „Durchscheinend“
  (Auge = Ist), Hinweis an „Stimmt“ in Stapel prüfen. Kein Sprachumschalter im
  Organizer (nur Deutsch). Probe `tests/knoepfe-probe.mjs` (7) + Gegenprobe gegen app/ aus 0.4.39 (7 ROT) in der CI.
- **Lesekern Fassung 2** byte-gleich aus Workflow PDF Pro @ `18382ec` (fast leere Seite wird nicht mehr schwarz geputzt); nur
  `seite-putzen.js` und `HERKUNFT.json` geändert.

## Lesekern und „Stapel prüfen“ (09.12.2026, Leitsitzung M für die Hauptsitzung Familienakte): 0.4.39 (Code 79, Vorrat v60) – **veröffentlicht 09.12.** Android, Windows (Release `v0.4.39`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.39.json`, nicht erneut ausgeben

- **Lesekern** byte-gleich aus Workflow PDF Pro (`src/public/vendor/lesekern/`, ganzer Ordner `native/lesekern/`, Pin
  `src/public/vendor/lesekern-herkunft.json`, nur `node tools/lesekern-nachziehen.mjs`, `--pruefen` im Bau). Anschluss `src/lesekern.ts`
  (fensterAnbinden vor tesseract.min.js, Prüfkern ausgelassen); Bild-Bytes gehen als Leinwand hinein (geputzt, PSM 3). Kasten „Texterkennung“
  unter Einstellungen (Genau = PaddleOCR / Schnell = Tesseract). Windows isoliert die Seite (tauri.conf COOP/COEP) → „Genau“ ab Werk;
  Android/Web-App „Schnell“. **Nie in der Kopie ändern.**
- **Stapel prüfen** (Ordner-Seite, `src/stapel-pruefen.tsx`, Anschluss `src/stapel.ts`): Kern `lib/stapel-kern/{erkennung,lesbar}.ts` und
  pdf-lib byte-gleich aus der Familienakte (Pin `lib/stapel-kern/stapel-herkunft.json`, `node tools/stapel-nachziehen.mjs`; Pin Familienakte main
  `880a9dd` (#345, 2.28.111)). Lesen/Putzen/Erkennen/Trennen/Vorschläge im
  Hintergrund (per Tipp oder beim Öffnen eines Ordners), Meldung „n Briefe bereit zum Prüfen“; abgelegt wird nur nach „Stimmt“ (Bestand,
  bei Ordner am PC auch `Stapel/`), Termin → Frist; lesbare Kopie (ab Werk aus). Trennblatt `src/public/trennblatt-datei-organizer.pdf`
  (`tools/trennblatt-erzeugen.mjs`, Inhalt `FA-TRENNBLATT-1` nie ändern). Masse: Seite für Seite gemerkt (IndexedDB), Abbrechen/Fortsetzen;
  Android-Hintergrund-Dienst und Gradle-429-Skript byte-gleich aus Workflow PDF Pro (`tools/wpp-nachziehen.mjs`, Pin `tools/wpp-herkunft.json`).
- Proben: `scripts/run-stapel-tests.mjs` (+ `--gegenprobe`) im Bau, `tests/stapel-probe.mjs` (+ `--gegenprobe`) in der CI, Native 110.
  Brief `docs/BRIEF_ABSCHLUSS_2026-12-09_LESEKERN-STAPEL-PRUEFEN.md` (Grenzen: lesbare Kopie nicht in der Android-App; am Gerät ungeprüft).

## Kern nach der vereinfachten Familienakte (07.12.2026, Bausitzung S9): 0.4.38 (Code 78, Vorrat v59) – **veröffentlicht 07.12.** Android, Windows (Release `v0.4.38`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.38.json`, nicht erneut ausgeben

- Kern und Übergabe gegen Familienakte 2.28.105/106 geprüft: keine toten Verweise, Bereiche gleich, eigene Bereiche werden nicht erfunden.
  Einzige Änderung: `lib/fristwahl.ts` – Grund der gelernten Frist-Wahl nennt die Fundstelle (Wert unverändert; die Akte lässt erkannte Fristen bestätigen).
  Messung 11 Prüfstapel vorher = nachher. Brief `docs/BRIEF_ABSCHLUSS_2026-12-07_KERN-AKTE-VEREINFACHT.md`.

## Ein Arbeitsplatz, zwei Fragen (03.12.2026, Sitzungskette Klaus, Welle A): 0.4.37 (Code 77, Vorrat v58) – **veröffentlicht 04.12.** Android, Windows (Release `v0.4.37`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.37.json`, nicht erneut ausgeben

- **Regel (gilt für alle Pro-Apps, Plan `Privat-Brain-Pro/docs/PLAN_2026-12-03_EIN-ARBEITSPLATZ-ZWEI-FRAGEN.md`):** Ein Gerät, ein Arbeitsplatz.
  Jede Kopie auf einem anderen Datenträger. Von Gerät zu Gerät über das Backup. Der Nutzer wählt nur den **Speicher**, nie einen Ordner.
- **„Wo arbeitest du?“** (Einstellungen › Arbeitsplatz, `ArbeitKarte`): Speicher wählen → `arbeitsordner` (Android `DoOrdnerPlugin`, Windows
  `DesktopOrdner`) findet den Pro-Tresor am Inhalt (Android: `Hauptordner.suchen` des Tresor-Pakets; der gewählte Ordner selbst oder genau einer
  darin) und legt darin `Datei-Organizer-Arbeit/` an (unverschlüsselt, nur der Organizer schreibt hinein); ohne Tresor in `Family_Projekt_de/`
  (vorhanden oder neu). Ordner im Tresor → `DO_TRESOR_UNTERORDNER`, mehrere Tresore → `DO_TRESOR_MEHRERE`. Antwort `ort` = tresor | family | frei.
  Schreiben erlaubt jetzt auch `<Tresor>/Datei-Organizer-Arbeit/<x>.json` (`schreibPfadGueltig`, eine Ebene tiefer, sonst nichts).
- **Älterer Arbeitsordner außerhalb** (Merker ohne `ort`): ruhiger Hinweis mit ⓘ und Knopf **„In den Tresor umziehen“** (`arbeitUmziehen` in
  `src/arbeit.ts`): erst sichern, dann jede Datei kopieren und prüfen (SHA-256 am Ort), `stand.json` zuletzt, erst dann umstellen; der alte Ordner
  bleibt; liegt am Ziel ein anderer Stand → `DO_UMZUG_ZIEL_BELEGT`, nichts überschrieben.
- **„Wohin sicherst du?“** (Auto-Backup): nur Speicher wählen → fester Ordner **`Datei-Organizer-Backup/`** (`backupordner`, Android/Windows/Browser
  `getDirectoryHandle`; `BACKUP_ORDNER` in `lib/organizer-sicherung.ts`); nie im Pro-Tresor. Schreiben dort nur eigene Backup-Namen,
  `sicherungLoeschen` mit `ordner`. Datenträger-Kennung (`datentraeger`, Hash, nie ein Pfad) → Hinweis, wenn Backup und Arbeitsplatz auf demselben liegen.
  Ältere Orte ohne `pfad` sichern weiter direkt im Ordner.
- **Einspielen ergänzt nur** (`standZusammen`): feste Kennung je Datei (SHA-256, sonst Pfad) und je Korrektur (Zeit|Pfad|Feld|Wert); was hier ist,
  bleibt; zweimal dasselbe Backup = nichts Neues. Bis 0.4.36 ersetzte Einspielen die Liste.
- **Freigaben (Fehler aus Private Brain Pro 1.0.67):** `Freigaben.inGebrauch` – jede Rückgabe einer Android-Freigabe (Merkliste in
  `DoOrdnerPlugin.freigeben`, alte Ablage in `ModellAblagePlugin.wahlFertig`) prüft vorher Arbeitsordner, Auto-Backup, Pro-Tresor, Modellablage, Merkliste.
  Vorher gab die Modellablage eine alte Freigabe zurück, auch wenn der Arbeitsordner/Backup-Ort dieselbe Adresse nutzte.
- **ⓘ statt Fragezeichen** (`Info` in `src/ui.tsx`); Erklärtexte der Karten Arbeitsplatz, Backup, Auto-Backup und die Schritte „Pro-Tresor verbinden“
  stehen hinter ⓘ.
- **Proben:** Sicherung 33 (Gegenprobe 7 ROT), Windows-Engine 75 (Gegenprobe ROT), Native 107 (Gegenprobe 2 ROT), UI-Probe (Umzug, Backup-Ordner,
  zweimal einspielen). Gradle nur in der CI; am Gerät ungeprüft.
- **Bedarf an byte-gleichen Kernen** (nicht hier geändert): `docs/BRIEF_ABSCHLUSS_2026-12-03_EIN-ARBEITSPLATZ.md`.

## Backup und „Erste Schritte“ (03.12.2026): 0.4.36 (Code 76, Vorrat v57) – **veröffentlicht 03.12.** Android, Windows (Release `v0.4.36`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.36.json`, nicht erneut ausgeben

- **Klaus 03.12.:** „der Arbeitstresor von Datei-Organizer, sodass, wenn ich den Organizer zumache, ich den nächsten Tag weiterarbeiten kann, wenn
  ich da Backup mache … im Prinzip derselbe Weg“ wie Familienakte/Private Akte, dazu der Startstreifen „Erste Schritte“.
- **Bausteine byte-gleich mit Pin** aus der Familienakte @ `e64dba1`: `lib/sicherung/{einrichten,sicherung-krypto,zweiter-ort}.ts`, `HERKUNFT.json`,
  nur über `node tools/sicherung-nachziehen.mjs [--quelle …] [--commit …]` (liest per `git show`), `--pruefen` im Bau. **Nie von Hand ändern.**
  App-Eigenes in der Hülle `lib/organizer-sicherung.ts` (nicht in `kern-js/`, `NICHT_KERN` in `scripts/kern-js.mjs`): eine Datei
  `Datei-Organizer_Sicherung_<Zeit>.json` (`daten` zuletzt, damit das Aufräumen nur die ersten 16 KB liest), Inhalt = gemerkter Stand (Liste,
  Felder, Verlauf, Gelerntes) + Merker `do-eigene-kategorien`, `do-lehrfaelle`, Doppelt-Wahl, „beide behalten“ – **keine Originale**.
  Einspielen ersetzt Liste/Verlauf (Rückfrage), Gelerntes nur ergänzt (`regelnZusammen`), Listen vereinigt. Was die Familienakte noch fest
  verdrahtet hat (Namensmuster in `aufraeumen`, Hinweise, Notfallblatt, `Schritt`-Typ), überbrückt die Hülle; Bitte um Parameter:
  `docs/BRIEF_AN_FAMILIENAKTE_2026-12-03_SICHERUNG-PARAMETER.md`.
- **Oberfläche** (`src/sicherung.tsx`, nur ohne Rahmen): Leiste „Erste Schritte“ oben auf der Startseite (`[data-einrichten]`, Pillen
  Arbeitsordner [nur Pro], Backup [Pflicht], Auto-Backup, Pro-Tresor [nur mit Tresor-Plugin, Tipp → Karte auf „Familienakte“], Spracherkennung;
  rot/grün/grau, lange drücken = grau, „heute nicht“, „✓ Alles bereit“ und weg; Merker `do-einrichten-v1`). Seite „Einstellungen“ ist ohne
  Rahmen immer da und hat oben die Karte „Backup“ (`[data-einst-backup]`): Backup-Passwort einrichten (≥ 10, Notfallschlüssel einmal gezeigt,
  Notfallblatt als .txt), „Backup jetzt“ (App: Speichern unter; Browser: Speichern-Dialog bzw. Herunterladen), „Backup einspielen“ (gemerkter
  Schlüssel, sonst Passwort oder Notfallschlüssel; neues Gerät übernimmt den Zugang), Auto-Backup (Ort wählen, „Jetzt sichern“, Satz „zuletzt
  gesichert …“; höchstens einmal am Tag nach Änderung, `jetztFaellig`; schreiben → zurücklesen → eigene ältere aufräumen, `BEHALTEN = 3`).
  Zugang (Schlüsselkopf + Datenschlüssel) und Stand in `localStorage` `do-sicherung-v1`, „geändert“ in `do-geaendert`, Ordner im Browser als
  Handle in IndexedDB (`sicherung-ort`). Frage beim Schließen (`beimSchliessenFragen`): Android Zurück am Anfang (`window.__doAmAnfang`).
- **Native:** `DoOrdnerPlugin` schützt den Ort des Auto-Backups (`ordnerWaehlen({ sicherung: true })` → `sicherung_uri` in `geschuetzt`) und
  kann `sicherungLoeschen` (nur `Datei-Organizer_Sicherung_….json` direkt im Ordner, `NativeUtil.sicherungsName`); gleich in Windows
  (`DesktopOrdner`, `contracts.json`). `MainActivity`: Zurück am Anfang fragt erst die Seite.
- **Proben:** Kern `scripts/run-sicherung-tests.mjs` 26 (Gegenprobe 3 ROT) im Bau; UI-Probe neu u. a. Leiste, Backup → einspielen = gleicher Stand,
  falsches Passwort, Notfallschlüssel, verändertes Byte („beschädigt“), Auto-Backup räumt auf (fremde Dateien bleiben), im Rahmen keine Leiste;
  Native (Backup-Abschnitt), Windows-Engine 67, `NativeUtilTest` (Gradle nur in der CI).
- **Benannte Grenzen / am Gerät ungeprüft:** alles am Gerät ungeprüft (Android-Ordnerwahl mit `sicherung`, `deleteDocument` auf SD-Karte, Zurück-Frage).
  Windows fragt beim Schließen nicht (Hülle ohne `__TAURI__`-Fenster-Hook), Basic auch nicht (der Browser erlaubt keine eigene Frage). Basic-Auto-Backup nur,
  wo der Browser Ordner schreiben lässt (Chrome/Edge am PC); nach einem Neustart braucht der Browser dort einmal einen Tipp für die Erlaubnis.
  Lange Texte im Arbeitsordner (über 20.000 Zeichen) sind im Backup nur gekürzt dabei; die Originale werden neu gelesen. Der Backup-Zugang liegt im
  Speicher der App (wie Stufe C der Familienakte) – wer das Gerät offen hat, kann Backups machen, aber ohne Passwort keine fremden einspielen.

## Spracherkennung wie Familienakte, Seite „Einstellungen“ (03.12.2026): 0.4.35 (Code 75, Vorrat v56) – **veröffentlicht 03.12.** Android, Windows (Release `v0.4.35`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.35.json`, nicht erneut ausgeben

- **Klaus 03.12.:** „Spracherkennung nicht auf dem aktuellen Stand (Familienakte/Private Akte haben Android neben Google und Auf dem Gerät)“,
  „unter Finden die Einstellungen … nicht gerade intelligent“. Jetzt: **Erkennung „Android“** ohne Fenster (hört bis zum zweiten Tipp, Pausen
  erlaubt, gewähltes Mikrofon auch Bluetooth; ab Werk in der Android-App) und **Mikrofon-Wahl** – Bausteine byte-gleich aus dem Familienbüro mit
  demselben Pin wie die Familienakte (`lib/sprache/{android-diktat,mikrofon}.ts`, `AndroidDiktatPlugin.java` aus der Vorlage, `HERKUNFT.json`,
  nur über `node tools/spracheingabe-nachziehen.mjs`, `--pruefen` im Bau; Bauanleitung Familienbuero-Pro `docs/BAUANLEITUNG_SPRACHEINGABE.md`).
  Wahl „Android“ in `do-android-diktat` (`src/sr-zustand.ts`), Weiche in `src/diktat.ts` (`androidWeg`; auch Rückfall für Whisper; kein stiller
  Rückfall aufs Sprachfenster). Manifest: `RecognitionService` in `<queries>`. **Seite „Einstellungen“** (`#einstellungen`, Zahnrad oben
  `[data-einstellungen-knopf]`, `EinstellungenSeite` in `src/seiten.tsx`): Spracherkennung + Mikrofon, Pro-Tresor, Hinweis Arbeitsordner; das
  Zahnrad an der Suchleiste unter „Finden“ ist weg. Testfeld ohne eigenen Knopf „Android“ (nicht gebaut). sr-Probe 31 (Gegenprobe 2 ROT),
  UI 256, Native 89. Am Gerät ungeprüft.
- **Arbeitsordner (Klaus 03.12., Gerätetest 0.4.34):** „Arbeitsordner nicht erreichbar“ stand rot in jeder Karte der Seite Familienakte.
  Jetzt eine Zeile über der Seite (`[data-arbeit-fehlt-leiste]`, Knopf „Arbeitsordner wählen ›“), die Wahl steht auf „Einstellungen“ (`ArbeitKarte`),
  das Zahnrad der Ordner-Seite ist weg. Ursache am Gerät vermutlich: die Merkliste (5 Ordner) gab ältere Freigaben an Android zurück – auch
  die des Arbeitsordners und des Tresor-Orts. `DoOrdnerPlugin` schützt jetzt beide (`fest_uri`, Tresor-`uri`; `arbeitWaehlen` sendet `fest: true`).
  Android lässt die oberste Ebene der SD-Karte nicht wählen: Hinweis „eigenen Ordner anlegen (z. B. „Datei Organizer“)“. UI 260, Native 90.
- **Co-Pilot (offen, Klaus' Entscheidungen nötig):** Kern mit Pin aus der Familienakte `lib/claudekern/` wie Private Brain Pro
  (`tools/claudekern-nachziehen.mjs` dort) – Bestandsaufnahme im Chat 03.12.; nichts gebaut.

## Pro-Tresor verbinden sichtbar (03.12.2026): 0.4.34 (Code 74, Vorrat v55) – **veröffentlicht 03.12.** Android, Windows (Release `v0.4.34`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.34.json`, nicht erneut ausgeben

- **Klaus 03.12. (Gerätetest 0.4.33):** „An die Familienakte“ öffnete beim ersten Mal ohne Erklärung die Ordnerwahl von Android (am zuletzt
  benutzten Ordner); „im Datei-Organizer noch gar kein Pro-Tresor verbinden gesehen – so wie in der Privaten Akte“. Jetzt: in der Karte „An die Akte
  übergeben“ die Zeile „Pro-Tresor“ (`TresorVerbindung` in `src/seiten.tsx`, `[data-tresor-verbindung]`): Stand (noch nicht verbunden / verbunden,
  gesperrt / offen mit Ort), drei Schritte (Ordner, in dem „Tresorordner“ liegt – die ganze SD-Karte geht auch – „Diesen Ordner verwenden“,
  Passwort), Knöpfe „Pro-Tresor verbinden“, „Entsperren“, „Anderen Ort wählen“. Vor der Ordnerwahl sagt ein Android-Dialog dasselbe
  (`VERBINDEN_TEXT` in `DoTresorPlugin`). Falscher Ordner: eigene Codes `DO_TRESOR_UNTERORDNER`/`_MEHRERE`, Meldungen in `TRESOR_TEXTE`
  (`src/pro-tresor.ts`) statt „Übergabe nicht möglich: …“. UI-Probe 256 (Gegenprobe 3 ROT), Native 88. Am Gerät ungeprüft.

## Fingerabdruck-Liste der Familienakte (03.12.2026): 0.4.33 (Code 73, Vorrat v54) – **veröffentlicht 03.12.** Android, Windows (Release `v0.4.33`) und Basic, Nachweis `docs/VEROEFFENTLICHUNG-0.4.33.json`, nicht erneut ausgeben – Plan Private Akte `docs/PLAN_2026-12-03_VERTEILUNG.md` S2

- **Pro (Android) liest beim Einlesen** `fingerabdruecke-familienakte.json` im Tresor-Fach `familienakte` (`DoTresorPlugin.fingerabdruecke`, nur
  lesen, nur wenn der Tresor offen ist; sonst Knopf „Mit der Familienakte abgleichen“ in der Karte „In der Familienakte“ auf Sortieren). Kern
  `lib/akte-abgleich.ts` (Format Fassung 1): gleiche Prüfsumme = „schon in der Akte“ (geht nicht an die Familienakte), gleiche PDF-Kennung oder
  Absender + Datum + ähnlicher Titel = „ähnlich wie … in der Akte“ (Auge / Beide behalten / Weglassen). Ohne Tresor oder Liste wie bisher; Basic und
  Windows unverändert. `lib/pdfkennung.ts` unverändert. Proben: Akte-Abgleich 20 + Gegenprobe im Bau, UI 253, Native 86. Brief
  `docs/BRIEF_ABSCHLUSS_2026-12-03_FINGERABDRUCK-LISTE.md`. Am Gerät und mit echter Liste ungeprüft.

## Whisper und gemeinsame Ablage (Nachtsitzung 01.12.2026): 0.4.32 (Code 72, Vorrat v53) – **veröffentlicht 01.12.** Android und Windows (auch am Release `v0.4.32`), Nachweis `docs/VEROEFFENTLICHUNG-0.4.32.json`, nicht erneut auslösen; nächste 0.4.33 (Code 73)

- **Sprachkern byte-gleich mit Pin:** `lib/sprachkern/{sprache,spracherkennung,modellablage}.mjs` aus Mein-Rezeptbuch @ `43f935b` (Kern 0.36.0),
  `HERKUNFT.json`, nur über `node tools/sprachkern-nachziehen.mjs [--quelle ../Mein-Rezeptbuch] [--commit …]` (liest per `git show` am Commit);
  `--pruefen` läuft in `npm run build`. **Nie von Hand ändern.** Die `.d.mts` daneben sind Typen der App (nicht gepinnt).
- **Finden › Zahnrad an der Suchleiste → „Einstellungen · Spracherkennung“** (`src/spracherkennung.tsx`, Zustand `src/sr-zustand.ts`): Google (ab Werk =
  das Mikrofon der App: Basic Browser-Erkennung, Pro Androids Sprachfenster) oder „Auf dem Gerät“ (wählbar, sobald eine Stufe da ist); Stufen
  Klein/Mittel/Groß mit Herunterladen, Größe, Mülleimer, Mittel „empfohlen“, „knapp/zu wenig“; „Dieses Gerät“; Testfeld (Sprache, Beispielsatz,
  „Anderer/Eigener Satz“, Knöpfe Google und Whisper nacheinander, Karten mit Dauer, Trefferquote, Kerne, Platz, „nehmen“). Erklärungen hinter „?“.
  Wahl in `do-erkennung`, gemerkt welche Stufe da ist in `do-erkennung-da`. Beispielsätze aus dem Kern (`kueche`; einen Satz für Büro hat der Kern nicht).
- **Mikrofon unter „Finden“** (`src/diktat.ts`): bei „Auf dem Gerät“ Whisper (`geraetErkennung`), zweiter Tipp = fertig gesprochen; während Laden/Erkennen
  „Modell lädt / erkennt … N s“ mit drei drehenden Punkten unter der Suchleiste (`denkt`, ohne Neuzeichnen). Scheitert Whisper: fail-soft der gewohnte Weg
  hört noch einmal zu („Auf dem Gerät ging es nicht – Google hört zu …“). Stille geht nie ans Modell (Kern).
- **Android (Pro):** `ModellAblagePlugin.java` einmal aus Mein-Mixarium `paket/android/ModellAblagePlugin.java.vorlage` @ `76326c5` erzeugt. **Abweichung:**
  die MainActivity ersetzt den WebViewClient nach dem Laden der Plugins, darum setzt das Plugin keinen eigenen; die MainActivity ruft `liefereFuer()`
  (Lese-Weg `/_modellablage/`) und `isoliert()` (COOP/COEP credentialless auf der Hauptseite). Manifest: RECORD_AUDIO, MODIFY_AUDIO_SETTINGS
  (Tafel-Evolution: bis 0.4.31 „kein RECORD_AUDIO“); `androidx.webkit`. „Ablage wählen“ mit dem Satz „Lege einen Ordner `KI-Modelle` an und wähle
  ihn. Alle Apps wählen denselben.“; Umzug aus dem App-Speicher; vor jedem Laden erst im Ordner nachsehen; Mikrofon-Erlaubnis vorab über das Plugin,
  nach einem Neustart weiter unter Finden mit offenem Testfeld (`do-sr-weiter`).
- **Signiert ohne Veröffentlichen:** `android-release.yml` hat den Eingang `nur_anhang` (kein „ja“ nötig): Bau, dauerhafte Signatur, Emulator-Probe, APK als
  Lauf-Anhang `datei-organizer-pro-signiert-<tag>`; Release, Update-Feed und Server laufen nur mit `bestaetigung = ja` und ohne `nur_anhang`.
- **Benannte Grenzen:** Windows ohne Gruppe (kein Mikrofon in der Hülle; Whisper über WebView2 nicht gebaut, nicht gemessen) · im Rahmen der Akten keine
  Gruppe, dort hört die Hülle · die App hat **keine Bedeutungssuche** – das Bedeutungsmodell wird hier nie geladen (der Ordner `Bedeutungsmodelle/` wird nur
  mit eingetragen) · Google im Testfeld endet unter Android und im Browser von selbst nach dem Sprechen (Weg des Mikrofons), Dauer ohne Zwischenstände „—“
  · COOP/COEP in der APK ist am Gerät ungeprüft (Fenster nach draußen) · echtes Whisper hier nicht gelaufen (Netz gesperrt), alles am Gerät ungeprüft.
- **Proben:** `tests/sr-probe.mjs` 23 grün (Gruppe, Testfeld mit gestellter Erkennung, 360 px, Kontrast ≥ 4,5, Whisper-Rückfall, im Rahmen keine Gruppe;
  Gegenprobe: Rückfall weg, Rahmen-Riegel weg, blasser Chip → 4 ROT) · Pin-Gegenprobe (ein Byte) rot · `test-native` 84 grün (ModellAblage, Rechte).

## Stand (30.11.2026 abends): 0.4.31 (Code 71, Vorrat v52) – direkter Weg über den Pro-Tresor – **veröffentlicht 30.11.** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.4.31.json`, nicht erneut ausgeben; nächste 0.4.32 (Code 72)

- **Brief Sammlung Punkt 1 (Klaus 30.11.):** Android-App mit Tresor: Seite „Familienakte“ hat „An die Familienakte“ und „An die Private Akte“
  (`src/pro-tresor.ts`, Plugin `DoTresorPlugin`): jede freie Datei als Übergabe (eindeutige Namen ohne Ordner, Kennung aus Name/Größe/Datum),
  zuletzt die Sortierung mit denselben Namen. Tresor-Paket byte-gleich aus Workflow PDF Pro (`tools/tresor-nachziehen.mjs`, `--pruefen` im Bau;
  App `datei-organizer` schreibt nur in Übergabefächer). Ohne Tresor (Windows, ältere Hülle) der bisherige Weg. UI-Probe 243, Gradle nur in der CI.

## Stand (30.11.2026 abends): im Rahmen kein „Sortierung speichern“ (nicht ausgegeben, Fassung nicht erhöht)

- **Brief Sammlung Punkt 1 (Klaus 30.11.):** im Rahmen der Privaten Akte steht die Karte „Sortierung speichern“ nicht mehr, der Haken
  „Erkannten Text mitgeben“ sitzt an der Übergabe-Karte. Eigenständig unverändert, bis der direkte Weg über den Pro-Tresor steht. UI-Probe 238.

## Stand (30.11.2026): 0.4.30 (Code 70, Vorrat v51) – Ausgabe auf Klaus' Wort 30.11. („wenn alle Proben grün sind … zur Veröffentlichung freigeben“). Inhalt: KI-Sortieren in Teilen zu 20, je Datei 3000 Zeichen, Leck-Prüfung in einem Durchgang (Absturz ab 33 Dateien am Tab S6, #113); im Rahmen heißt die Seite wie die Hülle (#112). Nächste 0.4.31 (Code 71)

## Stand (29.11.2026): 0.4.29 (Code 69, Vorrat v50) – **veröffentlicht 29.11. abends** Android und Windows (auch am Release `v0.4.29`), Nachweis `docs/VEROEFFENTLICHUNG-0.4.29.json`, nicht erneut ausgeben. Ausgabe auf Klaus' Wort 29.11. abends („wenn fertig, bitte mergen und zum Download bereitstellen“). Inhalt: Maske korrigiert (Vorname allein, OCR-Straßen, Kennzeichen; #107), Firmen und Berufe halten keine Datei mehr zurück, ehrliche Meldungen nach dem Übernehmen (#109). Nächste 0.4.30 (Code 70)

## Stand (29.11.2026): 0.4.28 (Code 68, Vorrat v49) – **veröffentlicht 29.11.** Android und Windows (auch am Release `v0.4.28`), Nachweis `docs/VEROEFFENTLICHUNG-0.4.28.json`, nicht erneut ausgeben; nächste 0.4.29 (Code 69). Inhalt: KI-Sortieren – gefundene Angaben werden mit verdeckt statt Dateien zurückzuhalten, abgeschnittene Antwort wird gelesen, Antwort an Auftragsnummer gebunden

## Stand (29.11.2026): 0.4.27 (Code 67, Vorrat v48) – **veröffentlicht 29.11.** Android und Windows (auch am Release `v0.4.27`), Nachweis `docs/VEROEFFENTLICHUNG-0.4.27.json`, nicht erneut ausgeben; nächste 0.4.28 (Code 68). Inhalt: KI-Plan übernommen = fertig, „von KI“, fehlende nachfordern, Mikrofon unter „Finden“

## Stand (29.11.2026): 0.4.26 (Code 66, Vorrat v47) – **veröffentlicht 29.11.** Android und Windows (auch am Release `v0.4.26`), Nachweis `docs/VEROEFFENTLICHUNG-0.4.26.json`, nicht erneut ausgeben; nächste 0.4.27 (Code 67). Abschluss Nachtauftrag (alle vier Pro-Apps): `docs/BRIEF_ABSCHLUSS_2026-11-29_NACHT-AUSGABE.md`

## Stand (29.11.2026): Maske korrigiert (nicht ausgegeben, kommt mit 0.4.29)

- **Klaus 29.11. (Gerätetest mit echten Unterlagen, „Mit großer KI sortieren“):** Vorname allein, „M ä rchenweg14“ und Kfz-Kennzeichen standen im Auftrag im Klartext. Behoben in der Maske der Familienakte (`lib/maske.ts` dort, PR #252), hier über `node scripts/maske-nachziehen.mjs` (`lib/maske/`, Pin): Namensteile einzeln (keine Allerweltswörter, nichts, was im Text kleingeschrieben steht), Umlaute der Texterkennung zusammengezogen, Straße mit Hausnummer auch ohne Leerzeichen, ⟦KENNZEICHEN-n⟧ (mit Feldwort auch „XY AB 1234 XY C 1932“), Leck-Prüfung nur als Wort (auch gebeugt). Probe `run-pseudo-tests` (Maske-Selbsttests + 2 über `auftragMaskieren`). Fassung nicht erhöht.

## Stand (29.11.2026): Spracheingabe unter „Finden“ (nicht ausgegeben, Fassung nicht erhöht)

- **Klaus 29.11.:** Mikrofon rechts im Suchfeld (`[data-diktat]`, Strichsymbol, „Sprechen“), Tipp = sprechen (de-DE), Text kommt ins Feld, noch ein Tipp
  beendet (`src/diktat.ts`). Wege: im Rahmen der Akten die Spracherkennung des Fensters darüber, wenn dort `FamilienakteDiktat` steht (wie die
  Workflow-PDF-Brücken der Akten); Android `DoSpeechPlugin.java` = Plugin `ProSpeech` (aus Familienakte `FamilienakteSpeechPlugin` @ 3fb4276, nur Paket,
  Klassenname und ohne `EXTRA_PREFER_OFFLINE` geändert; kein Mikrofon-Recht, Manifest-Abfrage `RECOGNIZE_SPEECH`); Basic die Spracherkennung des Browsers.
  **Windows: kein Knopf** (die Java-Engine hat keine Spracherkennung; Private Brain Pro löst es dort in Rust mit eigenem Dialog – nicht übertragen).
  UI-Probe mit gestellter Erkennung, Native 70. Gradle hier nicht gelaufen, am Gerät ungeprüft.

## Stand (28.11.2026): „Mit großer KI sortieren“ (nicht ausgegeben, Fassung nicht erhöht)

- **Zurückgehaltene sichtbar, Auftragsnummer (Klaus 29.11., Gerätetest 0.4.27):** von 12 Dateien gingen nur 3 an die KI, 9 hielt die Prüfung zurück (noch echte Angaben nach dem Verdecken) – sichtbar war nur eine Zahl, oben blieben sie bei „bitte prüfen“. Jetzt Liste „Nicht an die KI gegangen“ (Datei + gefundene Angabe, nur auf dem Gerät) mit Knopf „Diese Angaben auch verdecken und neu erstellen“ (`verdeckenExtra` → `auftragMaskieren`). Antwortmuster trägt `"auftrag":"S…"`; `planPruefen(…, auftragId)` weist eine Antwort zu einem anderen Auftrag ab. Gefundene Angaben werden zuerst gleich mit verdeckt und neu gerechnet (höchstens dreimal), zurück bleibt nur, was danach noch durchscheint. Abgeschnittene Antwort (beim Kopieren aus dem Chat): vollständige Einträge zählen (`ganzeEintraege`), Meldung, Rest nachfordern. Kern-Probe 37, KI-Oberfläche 31, UI 237. Fassung nicht erhöht.
- **KI übernimmt ganz (Klaus 29.11.):** „Alles übernehmen“ lässt vorher alle Siebe durchlaufen, setzt die übernommenen Felder auf Quelle `ki` (Marke „von KI“, im Index weiter „von dir“ für die Familienakte) und bestätigt, was die KI nicht genannt hat, mit dem Vorschlag des Kerns – danach „fertig“, nicht „bitte prüfen“. Dateien ohne lesbaren Text gehen nicht mit (Meldung). Probe KI-Oberfläche 30, UI 229, Kern 162.
- **Gerätetest Klaus 29.11. (Teil-Plan):** die KI schickte nach den Rückfragen nur 2 von vielen Plänen, der Rest blieb gelb ohne Hinweis. Jetzt verlangt der Auftrag ausdrücklich alle Kennungen, die Karte merkt gelesene Kennungen, Knopf „Fehlende nachfordern (n)“ kopiert die Nachfrage, ein Nachtrag kommt zu den Zeilen dazu; nach „Alles übernehmen“ sagt die Meldung, dass die Dateien oben bei „Bitte prüfen“ weg sind. Probe KI-Oberfläche 29, UI 229. Fassung nicht erhöht.
- **Gerätetest Klaus 28.11. abends (Basic, Tablet; #94, #95):** Lehrfälle als Datei speichern (unten in der KI-Karte), Auge/Stift/Papierkorb an jeder Plan-Zeile, „KI fragt erst nach“ (`rueckfragen`), „Wer ist wer?“ (nur auf dem Gerät), Doppelte mit Auge und „Beide behalten“ (`ALLE_BEHALTEN`), Stift mit „Was ändern?“ und „Person (betrifft)“. Erste Lehrfälle vom Gerät: 15, kein Fehlermuster. Probe UI 229, KI-Oberfläche 24.

- **Fehlermuster (Brief `docs/BRIEF_SITZUNG_2026-11-30_ALLES-UEBERNEHMEN-FA-PA.md` Punkt 3):** `fehlermuster` in `lib/lehrmodell.ts` zählt „Kern/KI X → bestätigt Y, n-mal“ (nur Fächer und Zahlen), `node scripts/fehlermuster.mjs <lehrfaelle.json>` für einen Export vom Gerät. Nachlernen mit erfundenen Briefen erst ab 10 gleichen Kern-Fehlern (`NACHLERNEN_AB`, geschätzt) – noch keine Lehrfälle vom Gerät da, darum nichts nachgelernt. Punkte 1 und 2: Familienakte #243, Private Akte #108.
- **Kette über alle Apps:** `docs/BRIEF_SITZUNG_2026-11-29_KETTE-PSEUDO-KI-SORTIEREN.md` (Schritte 1–7, Stand dort).
- **Pseudo-Kern aus PseudoDoc** byte-gleich mit Pin: `lib/pseudo/` (auftrag, flaechen, pakete, rueckweg, bereinigen, zeichen), nur über
  `node scripts/pseudo-nachziehen.mjs` (`--pruefen` im Bau). Nie von Hand ändern; Verbesserungen in PseudoDoc.
- **Kern** `lib/ki-sortieren.ts` (ohne Oberfläche, ohne Netz; die Familienakte zieht ihn mit Pin): `sortierAuftrag`, `planPruefen` (Plan ist Daten,
  nie Anweisung), `lehrfall`, `firmenBleiben`/`firmenSchuetzen`. Probe `scripts/run-ki-sortieren-tests.mjs` (im Bau).
- **Oberfläche:** Seite „Sortieren“, Karte „Mit großer KI sortieren“ (`src/ki-sortieren.tsx`): Auftrag erstellen (pseudonymisiert, Firmen bleiben),
  Claude/ChatGPT/Gemini (kopieren + Seite öffnen) oder „Als Datei“ für Claude Code, Antwort einfügen, Plan lesen, je Zeile Fach ändern, Bestätigen
  (`planUebernehmen`, wie „Stimmt“ mit Verlauf und Lernen). Lehrfälle nur im Speicher der App (`do-lehrfaelle`). Probe `tests/ki-sortieren-probe.mjs`.
  Am Gerät und mit echter KI ungeprüft.
- **28.11. abends (Klaus' Freibrief: „die KI übernimmt das Sortieren“):** Lernen aus Lehrfällen (`lib/lehrmodell.ts`), KI-Sortieren Fassung 2
  (Art, Absender, Vorgang, betrifft, Betrag, Richtung). Oberfläche: Hauptknopf „Alles übernehmen“ setzt Bereich, Art, Absender, betrifft, Frist
  (selbst Bestätigtes bleibt); was die KI „niedrig“ nennt, steht ohne Haken; Plan nach Vorgang gruppiert. Test mit einer frischen KI an 40 Stücken
  der Prüfstadt: Bereich KI 37/40, Kern 33/40 (kein Nachweis, zu wenige Stücke).

## Stand (21.11.2026): 0.4.25 – Baum dichter

- **Klaus 21.11. (Bild vom Tablet, Private Akte 0.9.7: „der Abstand zwischen Bescheinigung und Brief im Baum ist viel zu groß … in allen Apps
  nachziehen“):** im Organizer war der Fehler der Akte (leerer Pfeil mit 22 px Innenabstand) nicht da, die Äste waren aber 40 px hoch mit 3 px
  dazwischen. Jetzt `.ast` 4 px statt 7 px oben/unten, `li` 1 px statt 3 px Abstand, Querstrich auf die neue Mitte (`src/styles.css`) – rund
  34 px je Zeile. UI-Probe 225 (1 neu: „Baum dicht“, höchstens 36 px, Lücke höchstens 4 px). Fassung 0.4.25 (Code 65, Vorrat v46).
  **Veröffentlicht 22.11.2026 (Klaus' Wort) als Android, Windows und Basic**, Nachweis `docs/VEROEFFENTLICHUNG-0.4.25.json` – nicht erneut ausgeben; nächste Ausgabe 0.4.26 (Code 66).

## Stand (21.11.2026): 0.4.24 – HTML-Dateien als lesbarer Text

- **Klaus 21.11. (Bilder vom Tablet, Private Akte 0.9.6):** unter „Erkannter Text“ einer übergebenen HTML-Datei standen Stilangaben und Tags,
  als Absender „doctype html>“. Ursache: `lib/einlesen.ts` las HTML wie eine Textdatei. Jetzt `lib/htmltext.ts` (`istHtml`, `htmlText`): Stil,
  Skripte, Kommentare, Kopf und Tags fallen weg, Absätze werden Zeilen, Zeichen-Verweise werden Zeichen, der Seitentitel steht vorne. Kein DOM
  (läuft im Browser und in Node). `kern-js/` neu erzeugt. `einlesen.ts` gehört nicht zum Kern der Familienakte. Kern-Probe 162 grün (4 neu),
  UI 224, Native 66 grün. Fassung 0.4.24 (Code 64, Vorrat v45). **Veröffentlicht 21.11.2026 (Klaus' Wort) als Android, Windows und Basic**, Nachweis `docs/VEROEFFENTLICHUNG-0.4.24.json` – nicht erneut ausgeben; nächste Ausgabe 0.4.25 (Code 65). Damit ist der Auftrag „APK/Windows ab Montag 23.11.“ (0.4.21–0.4.23) erledigt.

## Stand (20.11.2026): 0.4.23 – Rückmeldung beim Ändern eines anderen Felds

- **Klaus 20.11. (Bilder vom Tablet: „sieht aus, als wenn er Forschung nicht übernimmt“):** in der Prüfliste hatte er „Betrifft“ gewählt und
  „Forschung“ übernommen – gespeichert war es, die Zeile blieb aber stehen, weil der **Absender** offen war. Jetzt meldet die App nach dem
  Übernehmen eines anderen Felds: „<Datei>: Betrifft „Forschung“ übernommen. Noch offen: Absender – „Stimmt“ oder Stift.“ (`PruefZeile`,
  `src/seiten.tsx`). Kern unverändert. Fassung 0.4.23 (Code 63, Vorrat v44). UI-Probe 224 grün (1 neu). Nur Basic (Pages); APK/Windows ab
  Montag gleich mit 0.4.23 statt 0.4.22.

## Stand (20.11.2026): 0.4.22 – Papierkorb an jeder Zeile von „Bitte prüfen“

- **Klaus 20.11. (Bild vom Tablet, Organizer im Rahmen der Privaten Akte): „Da sollte noch eine Löschfunktion einzelner Dateien möglich sein.
  Papierkorb“.** In der Prüfliste steht neben Auge, „Stimmt“ und Stift der Papierkorb (`[data-pruef-papierkorb]` in `PruefZeile`, `src/seiten.tsx`):
  nach Rückfrage `z.entfernen([pfad])` – wie der Papierkorb in „Finden“: nur aus dem Organizer, das Original bleibt, „Zurück“ holt es wieder.
  Schmal (bis 640 px) steht „Stimmt“ nur als Haken (Wort hinter `aria-label`), damit die vier Knöpfe rechts in der Zeile bleiben.
  Fassung 0.4.22 (Code 62, Vorrat v43). UI-Probe 223 grün (1 neu), Native 66 grün. **Ausgegeben nur als Basic (Pages).** APK/Windows: statt
  0.4.21 ab Montag 23.11. gleich **0.4.22** ausgeben (0.4.21 wurde nie als App ausgegeben), es sei denn, Klaus sagt vorher etwas anderes.

## Stand (19.11.2026): Update-Teil für andere Apps einstellbar (für die Private Akte Pro)

- **Klaus 19.11. (Weg 1: „dann kannst du es gleich direkt machen“):** `UpdateFeed.Ziel` (Server-Ordner, Schlüssel, App-Name, Dateiname vor
  „-X.Y.Z.apk“). Ohne Angabe gilt `UpdateFeed.ORGANIZER` – für den Organizer ändert sich nichts. Eine andere App, die `DoUpdatesPlugin`/`UpdateFeed`
  byte-gleich als Klon nutzt (Private Akte Pro), trägt im Manifest ihrer Anwendung die Meta-Daten `de.familyprojekt.update.basis`, `.schluessel`,
  `.app`, `.datei` ein. Erlaubt sind nur `https://family-projekt.de/updates/<name>/` und einfache Namen; ungültig = „nicht eingerichtet“. Feed einer
  anderen App wird abgelehnt (App-Name und Dateiname müssen zum Ziel passen). JVM-Probe `UpdateFeedTest` 18 grün (5 neu, eigener Wegwerf-Schlüssel),
  Native 66 grün. Gradle hier nicht gelaufen (kein Android-SDK). Windows (`DesktopUpdates`) unverändert. Keine neue Fassung (keine sichtbare Änderung).

## Stand (18.11.2026 abends): 0.4.21 – Wurzel zählt die Ordner (nur Basic ausgegeben)

- **Klaus 18.11. (Bild vom Tablet):** bei „Alle Kategorien“ (und „Alle Absender“, „Alle Jahre“ …) steht die Zahl der Ordner darunter,
  nicht die der Dateien (`OrdnerBaum` in `src/ui.tsx`, nur die Wurzel; der Hinweis nennt beide Zahlen). Die Ordner darunter zählen
  weiter ihre Dateien. Fassung 0.4.21 (Code 61, Vorrat v42). UI-Probe 222 grün, Native 66 grün.
- **Ausgegeben nur als Basic (Pages).** **APK und Windows 0.4.21 noch NICHT ausgegeben** (Klaus: wegen der Tokens) – **ab Montag
  23.11.2026 nachziehen** (`android-release.yml` mit Tag `v0.4.21` und dem main-Commit, danach `windows-release.yml`, dann Nachweis
  `docs/VEROEFFENTLICHUNG-0.4.21.json`), es sei denn, Klaus sagt vorher etwas anderes. Die Quellen tragen schon 0.4.21.

## Stand (18.11.2026 abends): 0.4.20 – Finden wie in der Privaten Akte

- **Klaus 18.11. (Bilder vom Tablet):** (1) **Auge an der Zeile** öffnet den Steckbrief direkt unter der Zeile (`[data-steckbrief-unter]`),
  ein zweiter Tipp (Zeile oder Auge) schließt ihn – vorher stand er unter der ganzen Liste. Der Stift klappt wie bisher unter der Zeile auf.
  (2) **Wurzel des Baums** heißt nach der Sortierung wie in der Akte: „Alle Kategorien“, „Alle Absender“, „Alle Personen“, „Alle Jahre“ …
  (`WURZEL_TITEL` in `src/seiten.tsx`, `wurzelTitel` an `OrdnerBaum`, `[data-wurzel]`); rechts bleibt „Alle Dateien“. Kern (`lib/sichten.ts`) unverändert.
  (3) **Rechte Karte einklappbar:** die Überschrift ist ein Knopf (`[data-liste-klapp]`, gemerkt `do-finden-liste-zu`).
  (4) **Kartenhöhe:** beide Karten höchstens bis zum unteren Fensterrand (mindestens 300 px), darin rollen; die Überschrift der Liste
  bleibt stehen; schmal der Baum höchstens halbe Fensterhöhe (`--finden-hoehe`, `--finden-baum`). Gilt in Basic, Pro und im Rahmen.
  Fassung 0.4.20 (Code 60, Vorrat v41). UI-Probe 222 grün, Native 66 grün. Am Gerät ungeprüft.
  **Veröffentlicht 18.11.2026 (Klaus' Wort) als Android und Windows**, Nachweis `docs/VEROEFFENTLICHUNG-0.4.20.json` – nicht erneut ausgeben;
  nächste Ausgabe 0.4.21 (Code 61). Die Probe „Verlauf: aus den geänderten Bereichen ist gelernt“ war manchmal rot (47 Einträge, 0 Regeln):
  Ursache (20.11.): die App speichert 400 ms nach der letzten Änderung, `regelnText` las schon nach 250 ms – jetzt 700 ms.

## Stand (18.11.2026 abends): 0.4.19 – Knöpfe „An die Private Akte“ und „An die Familienakte“ in der eigenständigen App

- **Klaus 18.11.: „im blauen Organizer fehlt oben der Knopf an die Familienakte übergeben“; der Organizer in der Privaten Akte bleibt,
  wie er ist.** Basic (Web-App): „An die Private Akte“; Pro (Android/Windows): „An die Familienakte“. Seite „Familienakte“, ganz oben:
  - **„An die Private Akte übergeben“** (`[data-uebergeben-akte]`, nur Web-App ohne Rahmen): öffnet `/Private-Akte/?empfang=organizer`
    im selben Browser (gleiche Adresse github.io); die Akte meldet „pa-empfang-bereit“, bekommt dasselbe Paket wie im Rahmen
    („pa-organizer-uebergabe“) und bestätigt („pa-organizer-angenommen“) – `aktePartner` in `src/rahmen.ts`, Ladeanzeige wie im Rahmen.
  - **„An die Familienakte übergeben“** (`[data-uebergeben-familienakte]`, nur Android und Windows – Klaus: „in die Basic-Variante
    brauchst du es nicht einbauen“; nicht im Rahmen): legt
    `organizer-index.json` in den Ordner (bzw. „Speichern unter …“/Herunterladen) und sagt: „In der Familienakte diesen Ordner als
    Eingangsordner wählen – sie übernimmt die Sortierung“ (Weg wie bisher in der Familienakte, `lib/organizer-uebernahme.ts` dort).
  - Im Rahmen der Privaten Akte unverändert nur „An die Private Akte übergeben“.
  Fassung 0.4.19 (Code 59, Vorrat v40). UI-Probe 218 grün, Native 66 grün. **Veröffentlicht 18.11.2026 (Klaus' Wort) als Android und Windows**, Nachweis `docs/VEROEFFENTLICHUNG-0.4.19.json` – nicht erneut ausgeben; nächste Ausgabe 0.4.20 (Code 60).

## Stand (18.11.2026 abends): 0.4.18 – Reihenfolge nach Datum, Ladeanzeige bei der Übergabe

- **Finden (Klaus 18.11., Bild vom Tablet: „das zweite Mal draufklicken – Datum und Jahr in die andere Richtung“):** neben „Sortieren“ ein
  Pfeil (`[data-sicht-richtung]`, „alt“/„neu“, gemerkt `do-finden-neu`): ordnet die Liste nach dem Datum der Datei (ohne Datum ans Ende) und
  in „Datum (Jahr › Monat)“ Jahre und Monate (Monate nach dem Kalender – vorher standen sie nach dem Alphabet). Die Unterordner bleiben.
  Nur Oberfläche (`src/seiten.tsx`), `lib/sichten.ts` unverändert.
- **Übergabe an die Private Akte (Klaus 18.11.: „hat lange gedauert, kein Ladebalken“):** Ladeanzeige in der Übergabe-Karte und oben
  („n von m Dateien für die Übergabe vorbereitet“, dann „Wird an die … übergeben …“), Knopf gesperrt, solange es läuft (Phase `uebergeben`).
  Fassung 0.4.18 (Code 58, Vorrat v39), keine Ausgabe. UI-Probe 213 grün. Am Gerät ungeprüft.

## Stand (18.11.2026 abends): 0.4.17 – Leiste oben im Rahmen einklappbar, Verlauf aufgeräumt

- **Klaus 18.11. (Organizer in der Privaten Akte): „die Navi-Leiste mit einem Klick einklappbar; im Handyformat nur das Flying Widget“.**
  Nur im Rahmen einer anderen App (`DO_RAHMEN`): Pfeil hoch rechts in der Leiste (`[data-nav-klapp]`) klappt die grüne Leiste samt runden
  Knöpfen weg; dann steht oben nur ein kleiner Pfeil ohne sichtbare Fläche (`[data-nav-auf]`, Fläche erst beim Darauf-Gehen), der sie
  zurückholt. Ab Werk ist sie am Handy (unter 700 px) zu – die Seiten stehen in der Seitenleiste –, sonst offen; die eigene Wahl wird
  gemerkt (`do-nav-zu`). Die Leiste bleibt grün (Farbe der Privaten Akte, `rahmen/organizer-thema.css` dort). Ohne Rahmen ändert sich
  nichts.
- **Verlauf aufgeräumt (Klaus 18.11.):** über der Liste eine Zeile – Haken „Alle“, Sortieren, Papierkorb und Rückgängig nur als Symbol
  (`[data-verlauf-loeschen]`, `[data-rueckgaengig]`, mit Hinweis und Vorlese-Text); der Text „n gewählt / Erst Haken setzen“ ist weg.
  Die Liste „Gelernt“ steht nicht mehr auf der Seite (Klaus: „das läuft im Hintergrund“ – die Regeln bleiben unverändert, die Probe liest
  sie aus dem gemerkten Zustand). „Korrekturen“ ist einklappbar (ab Werk offen), die Liste rollt innen mit fester Höhe (`[data-verlauf-liste]`);
  „Stichprobe“ ist einklappbar und ab Werk zu.
  Fassung 0.4.17 (Code 57, Vorrat v38), keine Ausgabe. UI-Probe 209 grün. Am Gerät ungeprüft.

## Stand (18.11.2026 nachmittags): 0.4.16 – Fuß als schmale Zeile

- **Fuß (Klaus 18.11., Bild vom Tablet: „den blauen Container komplett rausnehmen“):** statt des großen dunkelblauen Fußes mit
  „Arbeiten / Weitergeben / Rechtliches“ steht unten nur noch eine Zeile (`[data-fuss]` in `src/app.tsx`): „Family-Projekt ·
  Datei-Organizer <Fassung>“ und die Verweise Impressum, Datenschutz, Haftungsausschluss, Lizenz, Hilfe. Die Rechtsseite
  (`src/public/datenschutz.html`) hat dafür Anker und neu die Abschnitte **Haftungsausschluss** und **Lizenz & Copyright** (mit den
  fremden Bausteinen pdf.js, Tesseract.js, three.js). Fassung 0.4.16 (Code 56, Vorrat v37), keine Ausgabe. UI-Probe 201 grün.

## Stand (18.11.2026): 0.4.15 – nach Klaus' Test am Tablet (nicht ausgegeben, am Gerät ungeprüft)

Klaus 18.11. (sein Wort gilt als Ja zu diesen sichtbaren Änderungen): „man scrollt sich zu Tode“, „was ist, wenn man keine Zeit hat zum
Prüfen?“, im Verlauf versehentlich 25 Dateien zurücksortiert. Nur Oberfläche (`src/`), Kern (`lib/`) unverändert. Vorrat v36, Code 55.

- **Sortieren – alles auf einmal:** über der Prüfliste (`[data-pruef-leiste]`) Haken „Alle auswählen“ (`[data-pruef-alle]`), Haken je Zeile
  (`[data-pruef-wahl]`) und Knopf „Alle übernehmen“ / „Auswahl übernehmen (n)“ (`[data-alle-uebernehmen]`; ohne Haken = alle offenen, bei
  mehr als einer Datei mit Rückfrage). `alleUebernehmen` in `src/app.tsx` bestätigt je Datei jedes offene Feld mit dem Vorschlag – wie
  „Stimmt“ (Verlauf, Lernen); Felder ohne Vorschlag bleiben offen. Zurücknehmen über den Verlauf.
- **Verlauf:** Sortierung (`[data-verlauf-sortieren]`: neueste / älteste zuerst / nach Art = Geändertes vor Bestätigtem), Haken je Eintrag
  (`[data-verlauf-wahl]`, `[data-verlauf-alle]`). An der Zeile steht **kein Knopf mehr** – ein Tipp setzt nur den Haken. Darüber zwei
  beschriftete Knöpfe: „Aus Verlauf löschen“ (`[data-verlauf-loeschen]`, `verlaufLoeschen`: nur die Liste wird kürzer, Dateien und
  Gelerntes bleiben; immer mit Rückfrage) und „Rückgängig machen“ (`[data-rueckgaengig]`; ein Schritt sofort, mehrere nur nach Rückfrage).
  **Gelerntes:** `rueckgaengig` baute die Regeln bisher aus dem übrigen Verlauf neu auf – nach einem Löschen wäre dabei Gelerntes
  verloren gegangen. Jetzt nimmt es nur die eine Stimme dieses Schritts zurück (`verlernen` in `src/verlauf.ts`, Gegenstück zu `lernen`).
- **Finden:** das Auswahlfeld heißt „Sortieren“ statt „Sicht“ (`[data-sicht-wort]`; `[data-sicht]` und die Sichten unverändert – Bereich ›
  Art, Absender, Nummern … sind dabei, nichts Neues).
- **Flache Zeilen** (Finden, Prüfliste, grüne Liste): weniger Innenabstand, Name einzeilig mit …, Pfad bzw. Grund klein darunter,
  Auge/Stift/Papierkorb nur als Symbol (`.nur-symbol`) rechts in der Zeile – auch schmal (bis 640 px; Prüfliste dort: Name oben, darunter
  Grund und Knöpfe; „Noch offen: …“ entfällt schmal). Gemessen bei 390 px: jede Zeile höchstens 64 px, in Finden mindestens 10 Zeilen
  auf 600 px. Der ganze Grund steht im Hinweis der Zeile (title) und hinter dem Auge.
- **Seitenleiste** (`src/seitenleiste.tsx`, unter 1000 px Breite; Vorbild und Maße: Familienakte): Griff 18 × 76 px am rechten Rand,
  mittig, fest (`[data-leiste-griff]`); ein Tipp öffnet „Nach oben“, „Nach unten“, „Zurück“ (nur wenn es in der App eine Seite davor
  gibt) und die sechs Seiten (`[data-leiste=…]`), unten klein die Fassung (`[data-leiste-fassung]`). Klappt nach jedem Tipp zu; Tipp
  daneben oder Esc schließt.
- **Kopf im Rahmen einer anderen App** (`DO_RAHMEN`, Klasse `.im-rahmen` an `.app-shell`): nur **eine** Zeile – die Leiste der Seiten,
  rechts der Pfeil (`[data-mehr-knopf]`) mit den runden Knöpfen; Name, Fassung und Fähnchen entfallen dort (die Hülle hat ihre eigene
  Titelzeile; Fassung in Seitenleiste und Fuß). Gilt in jeder Breite, also auch am Tablet. Ohne Rahmen wie bisher höchstens zwei Zeilen.
- UI-Probe 195 (39 neu, alle sechs Punkte am Ergebnis geprüft, schmal bei 390 px und im Rahmen bei 390 und 820 px). **Am Gerät ungeprüft**,
  auch im echten Rahmen der Privaten Akte (die muss den Klon erst nachziehen). Nicht gebaut: Seitenleiste in APK/Windows eigens geprüft
  (gleiche Oberfläche, kommt mit der nächsten Ausgabe mit); „Zurück“ der Seitenleiste zählt nur Seitenwechsel in der App.

## Stand (17.11.2026 nachts): Betrieb im Rahmen der Privaten Akte (Übergabe-Stelle)

- **Im Rahmen einer anderen App** (Klaus 17.11.: der Organizer läuft als Klon in der Privaten Akte; Generalvollmacht für die Sitzung
  „Klone im Rahmen“): `src/rahmen.ts`. Setzt die Hülle vor dem Start `window.DO_RAHMEN = { name, uebergeben(paket) }` (ihre Brücke ist
  das erste Skript der Seite), meldet die App **keinen eigenen Service Worker** an, und auf der Seite „Familienakte“ steht zuerst die
  Karte **„An die <Name> übergeben“** (`[data-uebergabe]`, `[data-uebergeben]`): `uebergeben` in `src/app.tsx` gibt den Index als Text
  (`organizer-index.json`, mit oder ohne erkannten Text) und die Originale als `File` an die Hülle – ohne Ordnerwahl; Gesperrtes und
  Doppeltes bleibt zurück, nicht mehr erreichbare Originale werden gezählt (`fehlen`). Ohne `DO_RAHMEN` (Web-App, Android, Windows)
  ändert sich nichts. Kern (`lib/`) unverändert. Vorrat v35. UI-Probe 156 (6 neu). Die Private Akte zieht den Klon nach.
  **Nicht gebaut (aus dem Brief der Privaten Akte):** Scan-PDFs über die ersten 2 Seiten hinaus lesen (`SCAN_SEITEN`), Lage der Zeilen im Index.

## Stand (17.11.2026): Foto / Scan in der Web-App (Basic) – nicht in APK/Windows, erst nach Klaus' Prüfung

- **Foto / Scan (Klaus 17.11.: Dokumente, Rechnungen, Kassenbons mit der Handykamera; „erst einmal in der PWA-Version, dann wird das geprüft“,
  „ohne Erläuterungen“):** Ordner-Seite, erster Weg unter der Fläche (`[data-scan-knopf]`, nur ohne App: `nurWeb` in `src/seiten.tsx`). Die
  Kamera-App des Geräts macht das Bild (`[data-kamera-eingabe]`, `capture="environment"`), `src/scan.ts` verkleinert es (längste Kante 2400,
  JPEG) und dreht es gerade; Seiten sammeln sich im Scan-Kasten (`[data-scan]`: Fertig – übernehmen, Weitere Seite, Verwerfen, Seite entfernen).
  Eine Seite bleibt ein JPG, mehrere werden ein PDF (`pdfAusSeiten`, eigener kleiner Schreiber), Name `Scan_JJJJ-MM-TT_hh-mm-ss`; kommt zum
  Bestand dazu, die Texterkennung liest es. „Kopie speichern“ (gemerkt `do-scan-kopie`) lädt die Datei in Downloads – der Scan liegt sonst nur
  im Speicher der Seite. Kern unverändert. UI-Probe 141 (5 neu). Vorschau `docs/vorschau/scan-2026-11-17.png`. Am Gerät ungeprüft.
- **Klaus 17.11. am Tablet: „Foto hat funktioniert“.** Danach (sein Wort): die Pille „Kein Ordner“ im Kopf ist weg (mit Ordner bleibt
  `[data-ordner-pill]` mit Name und Anzahl), an der Stelle steht der runde Drucker-Knopf (`[data-drucken]`, nur Web-App, öffnet vorerst das
  Druckfenster des Geräts – der eigentliche Drucker-/Scanner-Auftrag kommt als Brief für die nächste Sitzung).
- **Kopf gekürzt (Klaus 17.11.: der Text unter dem Namen ist „viel zu lang“, nur die Nummer als Knopf, „V“ davor):** unter dem Namen steht
  nichts mehr; daneben der Knopf „V 0.4.14“ (`[data-fassung-knopf]`, in der Web-App = Aktualisieren, in der App wie bisher Update suchen), das
  rote Fähnchen kommt daneben. „Basic“/„Pro“ steht in der zweiten Zeile unter „Datei-Organizer“, Knopf und Fähnchen flach daneben
  (`.marke`, `.variante`). Am Handy (bis 480 px) stecken die runden Knöpfe hinter einem Pfeil (`[data-mehr-knopf]` klappt `[data-kopf-knoepfe]`
  auf), damit der Kopf zwei Zeilen hoch bleibt (Name, Leiste); die Ordner-Pille entfällt dort ganz (Klaus: „wir sehen ja, ob ein Ordner
  verbunden ist“; am Tablet/PC bleibt sie mit Ordner). Das gilt auch für APK/Windows ab der nächsten Ausgabe (gleicher Kopf). UI-Probe 141.
- **Scans in den Unterordner „Scans“ (Klaus 17.11., entschieden; gebaut 17.11. nur für „Ordner am PC“ in der Web-App):** ist der gewählte Ordner
  schreibbar, legt „Fertig – übernehmen“ den Scan als gewöhnliche Datei in `<Ordner>/Scans/` (`ablegen` in `src/quellen.ts`, `SCAN_ORDNER`,
  überschreibt nie; `scanAblegen`/`scanZiel` in `src/app.tsx`) und nimmt ihn mit dem Pfad `Scans/…` in den Bestand; der Scan-Kasten nennt dann
  das Ziel (`[data-scan-ziel]`) statt „Kopie speichern“. Ohne schreibbaren Ordner (Handy, Dateiauswahl) bleibt es bei der Kopie in Downloads.
  UI-Probe 145 (3 neu, Ordner im Test = privater Browser-Speicher). An einem echten PC-Ordner ungeprüft. **Am Handy ändert das nichts** – dort
  kommt der Unterordner erst mit Foto / Scan in der Android-App (Klaus' Wort offen).
- **Symbol der Basic-Fassung umgedreht (Klaus 17.11.: „innen die Strichgrafik blau, außen weiß … nur umgedreht, so pro Version“):** die Web-App
  trägt das blaue Zeichen auf einem Verlauf von Blau (außen) nach Weiß (nur in der Mitte hinter dem Zeichen; Klaus: „kräftiger, deutlicher“) (`symbolSvg(form, groesse, "basic")` in `scripts/symbol-bauen.mjs`;
  `icon-192/512`, `icon-maskable-512`, `favicon.svg`). Pro bleibt weiß auf Blau: Android `mipmap-*`, Windows nimmt jetzt
  `src/public/icon-pro-192.png` (byte-gleich mit dem bisherigen). Vorschau `docs/vorschau/symbol-basic-2026-11-17.png`. Das Zeichen im Kopf der
  Seite ist in Basic ebenso umgedreht (`.brand-symbol.basic`, Klaus' Ja 17.11.), in Pro unverändert. Ein schon installiertes Symbol auf dem Startbildschirm wechselt je nach Gerät erst nach Neuinstallieren.
- **Drucken (Klaus 17.11. abends):** gedruckt werden soll vor allem **vom Handy** (Web-App am Handy), am PC über die Windows-Fassung; beides testen.
  **Gebaut für die Web-App (Klaus' Ja 17.11. zur Vorschau `docs/vorschau/drucken-2026-11-17.png`):** der Drucker-Knopf im Kopf (`[data-drucken]`)
  druckt die Datei des zuletzt geöffneten Steckbriefs (`src/drucken.ts`: `druckZielSetzen`, `drucken`); ohne offene Datei druckt er die Seite, wie sie ist (Klaus 17.11.: der ausgegraute Knopf wirkte „zerschossen“). Foto als
  Bild, PDF als gezeichnete Seiten (höchstens 40, `DRUCK_SEITEN`), sonst der erkannte Text – in einem eigenen Blatt der Seite (`#druck-blatt`,
  `body.druckt`), weil ein PDF im neuen Fenster am Handy nicht verlässlich druckt. Den Drucker wählt das Druckfenster des Geräts. UI-Probe 149
  (4 neu, Druckfenster im Test ersetzt). Am Handy mit echtem Drucker ungeprüft. Offen: Android-App (eigener Aufruf nötig), Windows; welche
  „Notiz“ Klaus meinte. Recherche: Bluetooth aus dem Browser erreicht nur stromsparende Geräte, keine üblichen Drucker.
- **Installationsknopf für die Erstinstallation (Klaus 17.11.):** bietet der Browser an, die Web-App zu installieren, steht neben „V 0.4.14“ der
  Knopf „Installieren“ (`[data-installieren]`, `src/installieren.ts`, merkt das Angebot gleich beim Laden); nach dem Installieren und in der
  installierten App ist er weg. iPhone/Safari bietet das nicht an – dort kein Knopf. UI-Probe 150. Am Gerät ungeprüft.
- **Für APK/Windows offen (erst mit Klaus' Wort):** Android braucht dafür im FileProvider einen Pfad für das Kamerabild und die Abfrage
  `IMAGE_CAPTURE` im Manifest (`tools/native/test-native.mjs` prüft heute „nur update/“); **entschieden (Klaus 17.11.): Scans kommen in den Unterordner
  „Scans“ des gewählten Ordners** (heute schreibt die App dort nur den Index) und müssen später wieder herausgenommen und in ein Modul
  einsortiert werden können (Familienakte in Modulen – noch nicht entschieden).
- **Auftrag für die nächste Sitzung:** `docs/BRIEF_SITZUNG_2026-11-18_DRUCKER-SCANNER.md` (Drucken, externer Scanner über „Teilen“, Foto / Scan in APK/Windows; mit Startauftrag).
- **Ideen von Klaus (17.11., nice to have, nichts gebaut):** externer Dokumentenscanner am Handy (Bluetooth), Druckersymbol oben („Drucker
  verbinden“, drucken ohne Kabel). Einschätzung im Chat: Scanner-/Drucker-Apps (z. B. vom Hersteller) über „Teilen“ an die App geht in der
  Android-App schon (0.4.1); in der Web-App ginge „Teilen an“ und Drucken über das Druckfenster des Geräts, Bluetooth direkt aus der Seite nicht.

## Stand (15.11.2026): englische Rechnungen im Kern (für Private Brain)

- Kern erkennt Belege von Online-Diensten auf Englisch („Invoice“, „Receipt from …“, „Amount due/paid“, „Total due“, „Bill to“) als Rechnung;
  bei überwiegend englischem Text überstimmt das (deutsch gelernte) Art-Modell eine sichere Regel nicht mehr (`englischerText` in
  `lib/wortmodell.ts`); englische Feldnamen („Date due“, „Bill to“) und US-Ortszeilen sind keine Absender (`englischesFeld`, `US_ORT`).
  16 deutsche Prüfstapel (2.892 Stücke): Art, Bereich, Absender, Frist unverändert; Probe in `run-kern-tests.mjs` (4 neu, Gegenprobe 3/3).
  Auftrag aus Private Brain Pro (Brief dort `BRIEF_SITZUNG_2026-11-15_SUCHE-SORTIERKERN.md`). Familienakte und BookLedgerPro noch nicht nachgezogen.

## Veröffentlicht (16.11.2026 abends, Klaus' Wort „kannst du zusammenführen und veröffentlichen“): Datei-Organizer 0.4.13 – nicht erneut ausgeben

- **Android** `Datei-Organizer-Pro-0.4.13.apk` (Code 53, 72.127.288 B, SHA-256 `ec7a5e0b…7eec`, Lauf 43933651627), **Windows**
  `Datei-Organizer-Pro-Windows-0.4.13-x64-setup.exe` (87.293.242 B, SHA-256 `2b413a7c…5b07`, Lauf 43934877194), **Basic** über Pages. Stand `79e546c`.
  Inhalt: der folgende Abschnitt. Nachweis `docs/VEROEFFENTLICHUNG-0.4.13.json`. Nächste Ausgabe: **0.4.15** (Code 55, steht in den Quellen; 0.4.14 wurde nie ausgegeben).
  **Lehre:** die Android-Ausgabe erst starten, wenn der Prüflauf `android` auf dem main-Stand grün ist – sonst hält sie sich selbst an.
  Familienakte: Gegenstück zur neuen Kategorie auf main (#214), dort nicht ausgegeben (Klaus: noch nicht); Kern, Discovery, Landkarte dort auf dem Stand.

- **Abschlussbrief:** `docs/BRIEF_ABSCHLUSS_2026-11-16_ORDNERSEITE-KATEGORIE-0.4.13.md` (Stand, Gerätetest, Startauftrag). Familienakte 2.28.72 ist
  ausgegeben und enthält das Gegenstück zur neuen Kategorie. Forschung und Zeiten: KimHub `forschung/messungen/datei-organizer-2026-11-14-bis-16.md`.

## Inhalt von 0.4.13 (16.11.2026)

- **Update-Fähnchen (Klaus 16.11.: Update über den Knopf lief, das Fähnchen erschien nicht):** die stille Prüfung sperrte nach jeder Antwort – auch
  nach einem Fehlschlag gleich beim Start – eine volle Stunde. Jetzt nach „aktuell“ 10 Minuten, nach einem Fehlschlag 2 Minuten, Takt 15 Minuten
  (`RUHE_OK`/`RUHE_FEHLER` in `src/nativ.ts`). Ursache am Gerät nicht belegt, nur die wahrscheinlichste Stelle.
- **Ordner-Seite neu (Klaus 16.11.: „ein Klick oder hineinziehen, den oberen Container brauche ich nicht, der Pfad muss zu sehen sein, Arbeitsordner
  unter Einstellungen mit Zahnrad“):** eine Karte mit einer Fläche (`[data-ablage]`, Antippen = Ordner auf dem Gerät / am PC bzw. Dateien wählen,
  Hineinziehen fügt dazu), darunter klein „Einzelne Dateien“, „Ordner hochladen“, „Testordner“, „Zuletzt“. Überschrift nennt den Ordner, die Zeile
  darunter den Arbeitsordner. Der Arbeitsordner liegt hinter dem Zahnrad (`[data-einstellungen]`, nur in der App; klappt von selbst auf, wenn er fehlt).
- **Neue Kategorie erstellen (Klaus 16.11.):** jede Bereichs-Auswahl endet mit „+ Neue Kategorie erstellen …“ (`WertWahl` in `src/seiten.tsx`); der Name
  wird auf dem Gerät gemerkt (`do-eigene-kategorien`, höchstens 50) und steht danach in jeder Liste. Im Index reist er als Bereich der Datei mit
  („von dir“); die Familienakte schlägt ihn als neuen Lebensbereich vor (dort `lib/organizer-uebernahme.ts`, ab 2.28.72). Kern (`lib/`) unverändert –
  der Kern selbst ordnet nie in eine eigene Kategorie ein, das Lernen aus Korrekturen (`lib/lernen.ts`) schon. UI-Probe 130.
  Nachtrag (Klaus: „Unklar“ in der Liste war nicht als neue Kategorie zu erkennen; ändern ging nur im letzten Sieb): neben der Bereichs-Auswahl steht
  sichtbar der Knopf „Neue Kategorie“ (`[data-neue-kategorie-knopf]`); in der Prüfliste ist beim Ändern jedes Feld wählbar (`[data-feld-wahl]`),
  nicht mehr nur das gerade offene. UI-Probe 133.
- **Kopf und Vorschau (Klaus 16.11.):** Fassung (Link fürs Update) und Fähnchen stehen links neben dem Namen (`[data-fassung-platz]`), am Handy
  leichter zu treffen. Das Auge im Steckbrief zeigt bei einer PDF die ersten drei Seiten als Bild in der App (`pdfVorschau` in `src/pdf.ts`,
  `[data-pdf-vorschau]`, „Ganze PDF öffnen“) – vorher nur ein neues Fenster, das am Handy oft nicht aufging. Nach einem Neustart öffnet `original()` den gemerkten Ordner still wieder (Testordner, PC-Ordner mit Erlaubnis, App-Ordner). UI-Probe 136.
- **Landkarte Organizer auf den Stand gebracht** (`docs/landkarte/…`, `node scripts/landkarte-bauen.mjs`): Texterkennung, Datei-Innere, Ähnliche,
  Dashboard, große Mengen, Ordner auf dem Gerät sind „fertig“; neu „Teilen, Öffnen mit“ und „Arbeitsordner“. Seit 16.11. ist auch die **Übernahme in die
  Familienakte** „fertig“ (dort #203, `lib/organizer-uebernahme.ts`: Ordner als Eingangsordner wählen, der Index wird Vorschlag im Prüf-Fenster;
  ab Familienakte 2.28.71, am Gerät ungeprüft). Geplant bleiben: Vorarbeit für andere Programme/KI, Lehrer. Das Artefakt der Landkarte ist nicht neu veröffentlicht.

## Veröffentlicht (16.11.2026 vormittags, Klaus' Wort „kannst du zusammenführen und veröffentlichen“): Datei-Organizer 0.4.12 – nicht erneut ausgeben

- **Android** `Datei-Organizer-Pro-0.4.12.apk` (Code 52, 72.127.288 B, SHA-256 `e3532c3b…545b`, Lauf 43830528268), **Windows**
  `Datei-Organizer-Pro-Windows-0.4.12-x64-setup.exe` (87.291.066 B, SHA-256 `d9bebb29…4f1d`, Lauf 43831504145), **Basic** über Pages. Stand `b3517cc`.
  Inhalt: der folgende Abschnitt. Nachweis `docs/VEROEFFENTLICHUNG-0.4.12.json`. Nächste Ausgabe: **0.4.13** (Code 53).
  Discovery in den anderen Apps auf `b3517cc`: Familienakte #200, BookLedgerPro #479 (Basic danach); App-Ausgaben dort nur mit Klaus' Wort.

## Inhalt von 0.4.12 (16.11.2026, Gerätetest Klaus am Tablet)

- Discovery: unsichtbare Szenen der Film-Ansicht fangen keine Tipps mehr ab (`.sf-szene:not(.an){pointer-events:none}` – das Startbild lag über der
  Leiste des großen Videos: Lautstärke, Vollbild, Spulen gingen nicht); die Übersicht behält ihr Baum-Bild (`laden()` überschrieb es mit „undefined“,
  sobald eine Stadt gewählt war); der Knopf heißt „Intro abspielen“/„Intro anhalten“ (`fName`, „Führung“ nur noch ohne Film) und springt zurück,
  wenn während des Intros eine Stadt gewählt wird. Die 3D-Welt zum Drehen erreicht man über „In 3D erkunden“ unten links (Klaus: so logisch). **Start immer mit der Übersicht** (Baum-Bild mit den Städten; Klaus 16.11.: „soll immer so starten“, `App.filmZuerst = !LEICHT`, die 3D-Wahl wird nicht mehr als Start gemerkt – ersetzt „Tablet startet wieder mit dem 3D-Baum“ weiter unten); der Hinweis heißt nur noch „Die 3D-Ansicht läuft auf diesem Gerät nicht flüssig.“ und erscheint nur nach einer schlechten Messung. Der Rückweg aus 3D (`#bStadtfilm`) heißt jetzt „Übersicht“ wie der Eintrag in der Stadtwahl (Klaus' Ja 16.11.).
  Die anderen Apps (Familienakte, BookLedgerPro, Basic) tragen noch den Stand `213c81b` – mit 0.4.12 nachziehen.

## Veröffentlicht (16.11.2026 morgens, Klaus' Wort „auch die 0411 … ausgeben“): Datei-Organizer 0.4.11 – nicht erneut ausgeben

- **Android** `Datei-Organizer-Pro-0.4.11.apk` (Code 51, 72.127.288 B, SHA-256 `11b4881f…580f`, Lauf 43820511694), **Windows**
  `Datei-Organizer-Pro-Windows-0.4.11-x64-setup.exe` (87.288.785 B, SHA-256 `e9ae19ab…0edc`, Lauf 43821311206), **Basic** über Pages. Stand `213c81b`.
  Inhalt: alles, was unten als „nach 0.4.10“ steht (neue Kiosk-Szene, Film bei „Führung starten“ mit Spul-Leiste, Untertitel, 3D-Baum als Start
  am Tablet, Zugabe-Murmel, neuer Schluss von „Runde für Runde“). Nachweis `docs/VEROEFFENTLICHUNG-0.4.11.json`. Nächste Ausgabe: **0.4.12** (Code 52).
  **Discovery in den anderen Apps (Klaus 16.11.: im Paket, nicht nachladen):** BookLedgerPro #478 und BookLedger Basic #55 zusammengeführt, Familienakte
  #196 offen bis zur grünen Prüfung – je mit Fernrohr in der Kopfleiste, Stand `213c81b`; App-Ausgaben dort (rund 55 MB größer) nur mit Klaus' Wort.

## Veröffentlicht (16.11.2026 nachts, Klaus' Wort „Prüf weiter und dann veröffentliche bitte“): Datei-Organizer 0.4.10 – nicht erneut ausgeben

- **Android** `Datei-Organizer-Pro-0.4.10.apk` (Code 50, 72.287.032 B, SHA-256 `37a49cfb…9a51`, Lauf 43787235867), **Windows**
  `Datei-Organizer-Pro-Windows-0.4.10-x64-setup.exe` (87.427.855 B, SHA-256 `a01cb836…5aeb`, Lauf 43787862699; nacheinander gestartet, beide im
  ersten Versuch grün), **Basic** über Pages. Stand `63a2cb5`. Inhalt: „reihum“ neu gesprochen, nur noch der Klick als Geräusch, Stadtwahl immer
  antippbar, Standbild beim Laden, Ladeanzeige mit drei Murmeln. Nachweis `docs/VEROEFFENTLICHUNG-0.4.10.json`.
  Nächste Ausgabe: **0.4.11** (Code 51, steht in den Quellen). Offen: Figur mit mehreren Augen (Kiosk-Schlange), ältere Ladeanzeige am Kugel-Film.

## Veröffentlicht (16.11.2026, Klaus' Wort „49 kannst du starten“): Datei-Organizer 0.4.9 – nicht erneut ausgeben

- **Android** `Datei-Organizer-Pro-0.4.9.apk` (Code 49, 72.282.936 B, SHA-256 `0bed7948…3ba1`, Lauf 43783092615), **Windows**
  `Datei-Organizer-Pro-Windows-0.4.9-x64-setup.exe` (87.423.909 B, SHA-256 `16132f92…3af4`, Lauf 43783094960, Hochladen erst im zweiten Versuch),
  **Basic** über Pages. Stand `6665bae`. Inhalt: ohne erzeugte Hintergrundmusik, ruhige Musik in den vier Filmen, „Film-Ansicht“ als Rückweg aus 3D,
  kein Knopf „Stadtfilm“. **Nicht** darin: „reihum“ neu gesprochen (0.4.10 auf main). Nachweis `docs/VEROEFFENTLICHUNG-0.4.9.json`.
  Nächste Ausgabe: **0.4.10** (Code 50, steht in den Quellen). **Lehre: Android- und Windows-Ausgabe nicht gleichzeitig starten** – beide laden auf
  denselben Server, der zweite bricht ab („Another instance of rrsync“); erst Android, dann Windows, oder den abgebrochenen Schritt einmal neu starten.

## Veröffentlicht (15.11.2026 nachts, Klaus' Wort „0.4.8 veröffentlichen“): Datei-Organizer 0.4.8 – nicht erneut ausgeben

- **Android** `Datei-Organizer-Pro-0.4.8.apk` (Code 48, 71.185.208 B, SHA-256 `e137adbc…ca2f`, Zertifikat `594e44df…365d`, Lauf 43776349955), **Windows**
  `Datei-Organizer-Pro-Windows-0.4.8-x64-setup.exe` (86.209.730 B, SHA-256 `ee747b76…3133`, Lauf 43776351795), beide auf
  `family-projekt.de/updates/datei-organizer/`, **Basic** über Pages. Stand `908b3d3`. Inhalt: Discovery mit Stimme „Arthur“, echten Kurzfilmen,
  Murmel-Kreislauf-Film, Stadtfilm, zwei Kurzvideos, Film-Ansicht der Bühne, großem Video bei „Führung starten“, Ladebalken (unten als „nicht
  ausgegeben“ beschrieben – das ist mit 0.4.8 ausgegeben). **Paket durch die Filme viel größer** (APK 16 → 71 MB, Windows 31 → 86 MB).
  Nachweis `docs/VEROEFFENTLICHUNG-0.4.8.json`. Nächste Ausgabe: **0.4.9** (steht schon in den Quellen). Vorher: 0.4.7, 0.4.6, 0.4.5, 0.4.4, 0.4.3.
  Die Läufe brauchen ein öffentliches Repo (privat: „spending limit“, nichts startet).

## Stand (15.11.2026, Discovery – bis 0.4.8 veröffentlicht, 0.4.9 auf main)

- **Discovery (Klaus 15.11.: „mache aus der Doku einen Teil des Repos, Button Discovery“):** Fernrohr-Knopf im Kopf (`data-discovery-knopf`,
  `src/app.tsx`) öffnet `src/public/discovery.html` – die interaktive Doku „so wurde der Sortier-Kern trainiert“: 3D-Baum mit den Test-Welten,
  Kreislauf aus sechs Glaskugeln (Raten, Soll, Lernen, Reihum, Einfrieren, Messen), Führung, drei Kurzfilme. **Ton aus dem Browser nur noch der Klick beim Antippen** (Klaus 16.11.: keine erzeugte Hintergrundmusik – das Klingeln lenkt ab, seit 0.4.9; kein Briefrascheln alle paar Sekunden und keine anderen Geräusche – „stört und ergibt keinen Sinn“, 0.4.10; `spiel()` lässt nur `klick` durch). **Ruhige Musik in den vier Filmen mit eingebranntem Ton** (Klaus 16.11.: je Film eine andere, aber ähnlich; Higgsfield/ElevenLabs Music, rund 19 LU unter Arthur, ein- und ausgeblendet): `discovery-geschichte.mp4` Klavier/Streicher, `-kurzgeschichte.mp4` Gitarre/Cello, `-runden.mp4` E-Piano/Streicher, `-kreislauf.mp4` Fläche/Klavier – bei neuem Schnitt die Musik wieder daruntermischen (nur die Tonspur, Bild unverändert).
  **Gerätetest 0.4.9 (Klaus 16.11., Tablet, 0.4.10):** Stadtfilme zeigen beim Laden ihr Standbild (`poster`; Android zeigte sonst ein graues Abspiel-Zeichen) und laufen beim Wählen der Stadt von selbst; die Leiste unten (`.sf-leiste`) ist nur so breit wie ihre Knöpfe (sie deckte die zweite Zeile der Stadtwahl zu – „Musterhausen am Rhein“ und „Familienakte“ ließen sich nicht antippen); bei offener Karte rückt die Stadtwahl neben die Karte (`.buehne.karte-offen`). **Ladeanzeige** = drei kreisende Murmeln mit der Prozentzahl in der Mitte (`.film-lade`, `ladeBalken`).
  **Nach 0.4.10 (16.11., auf main bzw. Arbeitszweig, nicht ausgegeben):** Untertitel laufen auch beim großen Video (`UT_GROSS` in `App.stadtFilm`: Zeitmarken der fünf Abschnitte – bei neuem Schnitt mitziehen; vorher tat der Knopf in der Film-Ansicht nichts); Knopf „Stimme“ ist aus der Bühne heraus (die Stimmwahl steht nur noch bei den Kurzfilmen); im Text `welten` füllt „Der Zettel fliegt weg.“ die Pause, danach „Den fängt der Kern ein und ordnet ihn richtig zu.“ (Tonspur: wA + neuer Satz bei 19,3 s + Schlusssatz bei 22,76 s). Die Kurzform, „Runde für Runde“ und der Kugel-Film haben keine Untertitel (Ton eingebrannt, nur die Steuerung des Browsers).
  **Großes Video bedienbar (Klaus 16.11., Tablet 0.4.10: „kann nicht abbrechen, nicht spulen; nach Anhalten schwarzes Bild mit Punkten“):** beim großen Video zeigt der Film die Leiste des Browsers (Anhalten, Spulen; `landV.controls`, Klasse `gross` an `.stadt-film` rückt die eigenen Leisten darüber); nicht aktive Filme sind `visibility:hidden` (Android zeichnet Videos zum Teil in eigener Ebene, die Durchsichtigkeit zählt dort nicht – Vermutung, am Gerät nicht geprüft). Offen bei Klaus: der drehbare 3D-Baum ist am Tablet nur über „In 3D erkunden“ zu erreichen und zeigt dort offenbar nichts Brauchbares; die Geschichte oben und die Kurzform darunter wirken doppelt (siehe Vorschlag vier Abschnitte).
  **Tablet startet wieder mit dem 3D-Baum (Klaus 16.11.):** abgestürzt waren die 3D-Kugeln unten bzw. beide 3D-Flächen zusammen, nicht der Baum – die Schritt-Führung (3D-Baum und Filme im Wechsel) lief am Tablet. `App.filmZuerst` hängt darum nicht mehr an `MOBIL`, nur noch an der gemerkten Wahl (`tw-buehne`) und der Messung (`tw-buehne-schwach`). In der 3D-Ansicht läuft bei „Führung starten“ die Schritt-Führung, in der Film-Ansicht das große Video. Die Kugeln unten bleiben am Tablet als Film vorgewählt. Der Kugel-Film nutzt dieselbe Ladeanzeige (`ladeBalken`), sie erscheint erst nach dem Start.
  **Ablauf der Bühne (Klaus 16.11. morgens, sein Wort):** Start mit dem drehbaren 3D-Baum; **„Führung starten“ spielt in jeder Ansicht das große Video** im Rahmen (`App.stadtFilm.hatGross`, aus 3D wechselt `gross()` in den Film-Rahmen); nach dem Film bleibt das Baum-Bild mit den antippbaren Städten, „In 3D erkunden“ führt zurück. Die Schritt-Führung läuft nur noch, wo es den Film nicht gibt (leichte Ansicht, weniger Bewegung, Einzeldatei). **Die 43-Sekunden-Kurzform ist nur noch eine Zugabe** hinter einer kleinen Murmel unter „Runde für Runde“ (`#zugabeKnopf`), weil sie dieselbe Geschichte wie der Film oben erzählt.
  **Aussprache (Klaus 16.11.):** „reihum“ spricht Arthur sonst mit hörbarem H – für die Aufnahme „Rei-um“ schreiben (`kreis_reihum.mp3` und der Abschnitt im Kugel-Film sind so neu gesprochen; der Text auf der Seite bleibt „Reihum“). **Kiosk-Szene neu (16.11., Klaus' Ja, nach 0.4.10, nicht ausgegeben):** `discovery-stadt-leben-2.mp4` neu gedreht – hinten hatte eine Figur mehrere Augen. Lehre: der Fehler steckte im Ausgangsbild (lange Schlange kleiner Figuren); ein Neudreh vom selben Bild brachte ihn wieder (56 Credits ohne Nutzen). Erst ein neues Ausgangsbild mit nur vier Figuren am Schalter, dann der Film – sauber. Bei Filmfehlern zuerst das Ausgangsbild prüfen. Das große Video ist damit neu geschnitten (Rezept wie zuvor: sieben Clips mit 0,8 s Überblendung; Ton: begruessung 0,4 s · welten Teil A 6,4 s · „Der Zettel fliegt weg.“ 24,9 s · Schlusssatz 28,2 s · stadt_agenten 32,3 s · stadt_punkte 45,5 s · schluss 61,0 s; danach die Musik). Die Kurzform und „Runde für Runde“ sind unverändert.
  Sprecher: 13 Tonspuren `src/public/discovery-ton/<schluessel>.mp3` (seit 15.11. abends Stimme „Arthur“ über Higgsfield/ElevenLabs, Klaus' Wahl, auf main, nicht ausgegeben; vorher Sprachgenerator, Tempo 0,9; der Kreislauf-Film trägt dieselbe Stimme, Bild unverändert; Texte im
  Objekt `SPRECHTEXTE` der Seite – bei Textänderung neu vertonen), sonst Browserstimme. three.js r128 liegt bei (`discovery-three.min.js`, MIT),
  keine fremden Quellen. **Segmente:** am Tablet/Handy ist immer nur eine 3D-Fläche geladen (`window.Segmente`: die andere gibt ihre Grafik
  frei, lädt in Sicht oder auf Tipp nach) – Grund: das Galaxy Tab S6 zeigte mit zwei 3D-Flächen fehlende Schrift und schwarze Flächen.
  **Kreislauf als Film** (`discovery-kreislauf.mp4`, 64 s, mit den Tonspuren; Knöpfe „Als Film“/„Interaktiv in 3D“, am Tablet/Handy ist der
  Film vorgewählt, Ladebalken; aufgenommen Bild für Bild aus der 3D-Fassung – bei geänderten Kugeln oder Tonspuren neu aufnehmen). Die drei
  Kurzfilme laufen lückenlos hintereinander, ohne Ansage „Erster Film“.
  Knopf „Leichte Ansicht (ohne 3D)“ als Notausgang, Rückweg „‹ Zurück“ (im Rahmen einer anderen App ohne Knopf). Zahlen stammen aus der eingebetteten Messdatei (`const D`) –
  nicht von Hand ändern. UI-Probe 126 (4 neu). Dasselbe als Artefakt: https://claude.ai/artifact/1G6GPbK29HpWaTCGV5bBCk.
  **Führung:** bei den sechs Kugel-Schritten läuft der Kreislauf-Film stumm im Rahmen der Stadt (`App.kreisBuehne`), kein Sprung nach unten.
  **Untertitel** (für Hörbehinderte) sind ab Werk aus: Knopf „Untertitel“ im Rahmen schaltet die Textleiste unten ein (gemerkt); ist der Ton aus,
  erscheint sie von selbst. „Weiter“ steht während der Führung oben neben „Führung anhalten“.
  **Kurzfilme wie ein Video** (0.4.8, nicht ausgegeben): keine Überschrift, keine Kästen daneben; Abspielen und Lautsprecher als runde Knöpfe im
  Bild, der Sprechtext darunter nur mit Untertiteln.
  **Kurzfilme als echte Filme (15.11. abends, Higgsfield, nicht ausgegeben):** „Der Briefträger“ und „Der Kern rät“ laufen als Video
  (`discovery-film-brieftraeger.mp4`, `discovery-film-kern.mp4`, je 8 s, ohne Ton – gesprochen wird weiter über die Tonspuren; Figuren mit
  Gesicht, Klaus: „absolut cool“); fehlt die Datei oder ist „weniger Bewegung“ gewünscht, läuft die gezeichnete Fassung (`filmAdr`, `zeigVideo`).
  „Der Strafzettel“ ebenfalls als Film (`discovery-film-strafzettel.mp4`, 10 s, Murmel schwebt). Die Einzeldatei bettet die Kurzfilme mit ein.
  **Kreislauf-Film im Murmel-Stil (15.11. nachts, nicht ausgegeben):** `discovery-kreislauf.mp4` ist jetzt aus sechs Higgsfield-Filmen geschnitten
  (je Kugel eine Murmel mit Gesicht: Raten türkis, Soll orange, Lernen violett, Reihum grün, Einfrieren eisblau, Messen rosa), Längen genau wie
  `FILM.zeiten`, Tonspur = die sechs `kreis_*`-Tonspuren, schwebender Titel je Schritt eingebrannt; zeigt keine Zahlen mehr (die stehen im Text daneben).
  Die interaktive 3D-Fassung der Kugeln ist unverändert.
  **Stadtfilm (15.11. nachts; seit 16.11. gibt es den Knopf „Stadtfilm“ nicht mehr – Klaus: Doppelung zu „Führung starten“, bei ihm ohne Arthur. `#bStadtfilm` heißt jetzt „Film-Ansicht“, ist nur in der 3D-Ansicht zu sehen und führt zurück zum Baum-Bild, ohne etwas abzuspielen; die Szenen laufen weiter in der Schritt-Führung der 3D-Ansicht):** Knopf „Stadtfilm“ im Rahmen und Führungsschritte „Die Welten“/„Die Punkte“ (`App.stadtFilm`,
  14. Tonspur `stadt_punkte`): vier Städte in vier Bildwelten als Filmsequenzen (`discovery-stadt-0…3.mp4`, Standbild `.jpg` als Ersatz: Hafen am
  Abend, Landstädtchen am Morgen, Steampunk-Großstadt, Zukunftsstadt am Fluss), Stadtname als große dünne Filmschrift im Bild (Klaus: keine
  Knopf-Optik, Schrift soll sich ins Bild einfügen); dann `discovery-stadt-landung.mp4` (die Murmeln landen in der Hafenstadt und übernehmen die
  Aufgaben der Agenten), danach die Punkte je Stadt (aus `D.welten[].agenten`) – Antippen öffnet die Karte der Stadt. Bei „weniger Bewegung“ und
  in der Einzeldatei nur die Standbilder. **Drehbuch (Klaus' Ja 15.11. nachts: „Drehbuch passt, Baum als Ende, Bewohner wie der Briefträger“), zwei Geschichten:**
  (1) **oben im Rahmen, interaktiv** (`App.stadtFilm`, Tabelle `CLIPS`, Führung in dieser Reihenfolge): Baum mit vier Städten (`discovery-stadt-baum.mp4`,
  zum Text `begruessung`) → Recherche in 3D → die Städte leben, Bewohner = bunte Figuren mit Beinen im Stil des Briefträgers (`…-leben-1/2.mp4`,
  `welten`) → Zwischenszene Strafzettel (derselbe Film wie der dritte Kurzfilm, Klaus' Wunsch; `welten` endet darum mit „… auch Strafzettel.“ – Pause, bis die
  Murmel im Film fängt – „Die fängt der Kern ein und ordnet sie richtig zu.“; die Tonspur ist aus zwei Aufnahmen gesetzt, zweiter Satz bei 22,7 s; die Kurzform behält den kürzeren Satz, weil ihr Bild kürzer ist) → die Murmeln (= die Agenten, schwebend) teilen sich auf die vier Städte auf, Zoom in die Hafenstadt (`…-flug.mp4`, neuer Text
  `stadt_agenten`) → Landung und Aufgaben (`…-landung.mp4`, `stadt_punkte` neu gesprochen), dann die Punkte zum Antippen → sechs Kugeln →
  Finale: die Murmeln verschmelzen zu einer und liefern im Archivhaus in der Baummitte ab (`…-finale.mp4`, `schluss` neu gesprochen, beginnt jetzt
  mit „Aus vier Städten kommt alles wieder zusammen.“). 15 Tonspuren. Die Filme sind stumm, Arthur kommt aus den Tonspuren; allein über den Knopf
  „Stadtfilm“ wartet jede Szene, bis Film und Text zu Ende sind. (2) **unter dem Rahmen die Kurzform** nur mit den Murmeln:
  `discovery-kurzgeschichte.mp4` (43 s, Ton eingebrannt, älteres Finale und ältere Texte – so von Klaus gelobt, nicht neu schneiden ohne sein Wort;
  einzige Änderung auf seinen Wunsch: der Satz beginnt mit „Wir haben Städte erfunden.“ statt „Dann haben wir …“, auch in `welten`).
  Die Führung wartet, bis der laufende Erzähl-Film zu Ende ist (`App.stadtFilm.wartet`).
  **Zweites Kurzvideo „Runde für Runde“ (Klaus' Ja zum Drehbuch 15.11. spät):** `discovery-runden.mp4` (58 s, Ton eingebrannt; Schluss seit 16.11.: das letzte Bild wird blasser statt wegzuzoomen (Klaus), darüber Schrift und Arthur „Je mehr du einordnest und verbesserst, umso besser wird sie/die App.“) unter der Kurzform:
  erste Stadt → neuer Ast, neue Stadt, Blick hinein (neu gedreht) → Folge der vier Städte → was nicht hilft, fliegt raus (7 Versuche, 3 behalten) →
  Verschmelzen und Archivhaus (ohne echten Brief, rund 4.700 erfundene Stücke) → zu Hause: eigene Unterlagen, die App lernt aus Korrekturen
  (neu gedreht). Zahlen aus `const D`. Offen bei Klaus: ob es die Kurzform ersetzen soll; ob die Strafzettel-Murmel Beine bekommen soll.
  Weitere Filme nur nach Drehbuch und Klaus' Ja; Übergänge durch Überblenden statt Neudreh. Discovery-Ordner rund 50 MB.
  **Film-Ansicht der Bühne (Klaus 15.11. nachts, nach #47, nicht ausgegeben):** der Baum als Standbild (`discovery-kurzgeschichte.jpg`) ist der
  Hintergrund der Bühne, die vier Städte und die Familienakte darin sind antippbar (`start()` in `App.stadtFilm`), die Erklärfilme laufen im selben
  Rahmen; „In 3D erkunden“ schaltet auf die 3D-Ansicht. Vorgewählt am Tablet/Handy; am Rechner misst die Seite den Bildabstand der 3D-Bühne
  (`messeB`, über 40 ms → Film-Ansicht mit Hinweis, gemerkt `tw-buehne-schwach`, Wahl `tw-buehne`); solange die Film-Ansicht die Bühne deckt, ruht
  die 3D-Schleife (`App.buehneRuht`); ist die Film-Ansicht vorgewählt, wird die 3D-Welt gar nicht erst gebaut (`App.baue3D`, erst auf „In 3D
  erkunden“; Klaus: das Tablet stürzt bei 3D ab), am Tablet rechnet sie mit einfacher Auflösung. **„Führung starten“ spielt in der Film-Ansicht
  das große Video am Stück** (`discovery-geschichte.mp4`, 75 s, Ton eingebrannt, `App.stadtFilm.gross`); die Schritt-Führung bleibt der 3D-Ansicht.
  Leichte Ansicht (2D) bleibt der Notausgang. **Ladebalken an jedem Film** (`ladeBalken`). **Die alten
  gezeichneten Kurzfilme werden nicht mehr gezeigt** (Klaus: „grottenschlecht“; kein Rückfall mehr, der Zeichen-Code steht nur noch ungenutzt in der Seite).
  **Vorschlag für eine klare Reihenfolge (15.11. nachts, von Klaus nur zur Kenntnis genommen – „merke das erstmal“, NICHT gebaut, erst nach seinem
  Ja):** vier Abschnitte – (1) Die Geschichte: Baum-Bild, ein Knopf „Geschichte abspielen“ statt „Führung starten“ und „Stadtfilm“, 3D und einfache
  Ansicht als kleine Wahlknöpfe; (2) So lernt der Kern: Kugel-Film mit den sechs Schritten; (3) Runde für Runde mit den Ergebnissen darunter;
  (4) Zum Schmunzeln: Kurzfilme. Dafür entfielen die 43-s-Kurzform und der Strafzettel bei den Kurzfilmen. Außerdem offen (nur als Drehbuch, nichts
  drehen ohne Ja): ein neues drittes Kurzvideo mit denselben Figuren (Poststelle, andere Geschichte) und die Runden 1–3 als Filmfolgen zum Antippen
  der Murmeln. Klaus sah am 15.11. nachts auf dem Tablet noch eine alte Fassung (App 0.4.7 oder Vorrat des Browsers) – vor weiteren Wünschen erst
  sicherstellen, dass er den aktuellen Stand sieht.
  **Idee von Klaus für den nächsten Umbau (15.11., nichts ändern ohne sein Wort):** Stadtname nach
  dem Einblenden wieder verschwinden lassen; Rollen-Namen nicht dauernd mitfliegen lassen, sobald die Rolle bekannt ist (die Murmel/der Punkt
  wird größer, wenn sie gerade erklärt wird). Discovery-Ordner jetzt rund 50 MB – **Paketgröße von APK/Windows vor der nächsten Ausgabe prüfen.**
  **Leistungsprüfung:** im Hintergrund wird gemessen, wie flüssig das Gerät zeichnet (`messe`); zu langsam, ruckelnde oder abgebrochene
  Kugeln → Hinweis „geht auf diesem Gerät nicht flüssig“, Film statt 3D, gemerkt (`tw-kugeln-schwach`), „Trotzdem versuchen“.
  **Nach 0.4.6 (auf main, nicht in den Apps):** Schilder blenden sich aus, wenn eine andere Stadt davor steht; **Einzeldatei zum Versenden**
  `node scripts/discovery-einzeldatei.mjs [ziel]` (≈ 8 MB, alles eingebettet, nicht ins Repo legen). Klaus 15.11. am Galaxy Tab S6: „läuft alles“
  (Artefakt Version 12: Film, Kurzfilme, Umschalter).

## Stand (14.11.2026): Pseudonymisierer 0.1.0 (PWA, zweite Seite in diesem Repo)

- **Pseudonymisierer** (Klaus 14.11.): Ordner/Dateien → pseudonymisierte Fassung für jede KI → Antwort zurückführen; Bilder mit frei setzbaren
  schwarzen Flächen (Bedienung wie Kontur-Werkzeug Tomys Hub), Bild zurück mit Original an den Stellen. Seite `app/pseudonymisierer.html`
  (Quelle `src/pseudonymisierer.html`, `src/pseudo/`, Kern `lib/pseudo/`), Kurzadresse `/pseudonymisierer/`. **Maske byte-gleich aus der
  Familienakte** in `lib/maske/` + `src/public/vendor/maske/` (Pin, nur `node scripts/maske-nachziehen.mjs`, im Bau geprüft) – nie von Hand.
  Proben `scripts/run-pseudo-tests.mjs` (im Bau), `tests/pseudo-probe.mjs` (CI). Alles: `docs/PSEUDONYMISIERER.md`, Brief
  `docs/BRIEF_ABSCHLUSS_2026-11-14_PSEUDONYMISIERER.md`. APK/Windows erst mit eigenem Repo (Klaus legt es an). Fassung steht in
  `src/pseudo/app.tsx` (`FASSUNG`), unabhängig vom Datei-Organizer.

## Stand (14.11.2026, Absender-Runde, nicht veröffentlicht)

- **Absender aus Scans/Fotos nachgewiesen besser** (Klaus: „erst die Absenderoptimierung, danach in die anderen Apps“): am neuen Stapel
  `pruefstapel-absender` mit Bildern des zweiten unabhängigen Simulators (`scripts/kreuz2/`) 29,5 → 49,0 % (nur neu 39, nur alt 0, p ≈ 4·10⁻¹²),
  Text und Nebenfelder nicht schlechter. Kern `079dd6d` (`ocrRand`, `KEIN_ABSENDER` in `lib/erkennen.ts`). Alles: `docs/TRAINING-WOCHENENDE-ERGEBNISSE.md`
  (letzter Abschnitt), Regeln und Rollen `docs/PRUEFSTAPEL-TRAINING-WOCHENENDE-REGELN.md`. Werkzeuge: `scripts/absender-lernstand.mjs`, `kopf-zeigen.mjs`,
  `absender-nachweis.mjs`. Nächster Schritt: in die anderen Apps (Familienakte erst nach der Pseudonymisierungs-Sitzung, mit Klaus' Ja).
- **App-Symbol in 3D** (Klaus 14.11.: Ja, runde Ecken, kein Außenrand): Quelle `scripts/symbol-bauen.mjs` (`--schreiben` setzt PWA, Windows, Android), eingesetzt (#31), ausgegeben mit 0.4.4.
- **Nachgezogen:** BookLedgerPro #474 und BookLedger Basic #53 (Sortier-Kern `079dd6d`, nicht veröffentlicht). **Familienakte noch nicht:** 14.11. abends liefen dort noch
  Pseudonymisierungs-Sitzungen („Pseudo-Fenster Weiterentwicklung“, „Datei-Pseudonymisierer Tool“) – erst nachziehen, wenn sie fertig sind.

## Stand (14.11.2026, Trainings-Wochenende Teil 1, nicht veröffentlicht)

- **Training (Freibrief, ohne Codex):** Block 0 (Setzer `scripts/setzen-komplex.py`, Generator `--komplex` mit 26 Haushalten, lange Bons,
  App-Bons, Leser `scripts/leser-node.mjs`), Block 1 (Lauf in Teilen: `src/lauf.ts` `LaufSchreiber`; Merken bei 20.000 von 1.069 auf 52 ms je
  1.000), Runden C, E, D, F und ungesehener Rest (je drei Claude-Einordner + Autor, alle verbraucht), Block 5: der Absender-Gewinn (34 → 43 %) war ein
  Kreisschluss mit dem eigenen Setzer – Regeln wieder aus dem Kern (`docs/PRUEFBERICHT-EHRLICHKEIT-2026-11-14.md`); Wortmodell unverändert.
  **Lehre:** Nachweise an gesetzten Scans nur mit einem unabhängig gebauten Setzer oder echten Unterlagen. Alles: `docs/TRAINING-WOCHENENDE-ERGEBNISSE.md`, Brief
  `docs/BRIEF_ABSCHLUSS_2026-11-14_TRAINING-WOCHENENDE.md`, Übernahme vorbereitet `docs/UEBERNAHME-VORBEREITUNG-2026-11-14.md`.
- Messen am Prüfstapel: alt/neu als Worktrees (`laeufe/kern-…`), Soll = `SOLL.json` aus drei Einordnern (`scripts/soll-aus-einordnern.mjs`),
  gesetzt mit `--gesetzt` (Texterkennung wie die App). Generator ohne `--komplex` ist absichtlich alt (Zufall im Kreis, nur für alte Vergleiche).

## Stand (14.11.2026, Fassung 0.4.3, große Ordner)

- **A–D gebaut** (Klaus' Ja 14.11.): Leistung des Geräts, große Dateien Stück für Stück (Prüfsumme in der App am Ort), **Arbeitsordner**
  `Datei-Organizer-Arbeit` auf dem gewählten Laufwerk (nie im Pro-Tresor), schlanke Liste, Speicherprüfung vor jedem Block. Alles:
  `docs/PLAN_GROSSE-ORDNER.md` (Abschnitt „gebaut“, Abweichung beim Ort benannt). Code `src/arbeit.ts`, `src/sha256.ts`; Verträge
  `pruefsumme`/`speicherFrei`/`arbeitsordner` in `windows/bridge/contracts.json` = Android.

## Offen (Klaus 14.11.2026)

- **Sehr große Ordner:** gebaut und veröffentlicht in 0.4.3 (oben).
- **Signier-Identität der APK** steht (#17, Fingerabdruck `594e44df…365d`); Update-Schlüssel eingetragen (#16). Geheimnisse bei Klaus im Tresor.
- **Browser-Tresor → Tresor-APK:** Plan `docs/PLAN_MEIN-TRESOR-APK.md` (später, eigenes Repo).

## Stand (14.11.2026 nachts, Fassung 0.4.2, große Mengen in Blöcken, nicht veröffentlicht)

- **Große Mengen in Blöcken mit Weitermachen nach Abbruch** (Auftrag aus dem Brief vom 14.11., Klaus: „Schritt für Schritt“): das Einlesen merkt nach
  jedem Block (50 Dateien, `BLOCK` in `src/lauf.ts`) den Stand in IndexedDB (`laufSpeichern`, Schlüssel `lauf` neben dem Zustand). Knopf **„Anhalten“**
  unter dem Ladebalken der Ordner-Karte; Kasten **„Einlesen angefangen“** mit „Weitermachen“/„Verwerfen“ (auch nach Neustart oder Absturz).
  Weitermachen öffnet die Quelle ohne Auswahl-Fenster, wo das geht (Testordner, gemerkter PC-Ordner, gemerkter App-Ordner), sonst die Bitte, sie
  noch einmal zu wählen; schon Gelesenes (Pfad + Änderungsdatum) wird übersprungen, das Ergebnis ist dasselbe wie in einem Zug. UI-Probe 97 (8 neu),
  Gegenprobe 3/3. Kern (`lib/`) unverändert.
  **Update-Schlüssel eingetragen (Klaus 14.11., Schritt b):** `UpdateFeed.SCHLUESSEL` = `DesktopUpdates.SCHLUESSEL`, Geheimnisse `UPDATE_SIGNING_KEY`/`UPDATE_UPLOAD_KEY`
  gesetzt. Klaus 14.11.: **erst die App fertig** (Signier-Identität, Veröffentlichen), **keine Tests mit großen Mengen** davor. ⚠ Nicht gemessen: echte Mengen über ~800 Dateien (Speicher, Dauer), am Gerät. Brief:
  `docs/BRIEF_ABSCHLUSS_2026-11-14_GROSSE-MENGEN.md`. Baut auf PR #15 (Windows) auf.

## Stand (14.11.2026 nachts, Fassung 0.4.1, Windows-App und Android-Lücken, nicht veröffentlicht)

- **Datei-Organizer Pro für Windows** (Auftrag aus dem Brief vom 13.11.): `windows/` nach dem Muster von BookLedgerPro – Tauri 2 + Java-Engine
  (`windows/engine/src/`: `DesktopOrdner` = Vertrag `FamilyFolders`, `DesktopEingang` = „Öffnen mit“, `DesktopUpdates` = eigener Server,
  Speichern unter), Brücke `windows/bridge/` (Verträge in `contracts.json`), Installer (NSIS, „Öffnen mit“ nur für diesen Benutzer),
  `windows.yml` (Prüfbau installiert, zweimal gestartet) und `windows-release.yml` (nur von Hand, Feld „ja“). Alles in `docs/WINDOWS.md`.
- **Android-Lücken geschlossen:** dauerhafte Ordnerfreigabe („Zuletzt: …“, die letzten 5), Teilen an die App und „Öffnen mit“ (`DoEingangPlugin`,
  Kopie in einen Stapel, `EingangStapel`), „Speichern unter …“ (`DoDateienPlugin`) – gleiche Verträge wie Windows; Oberfläche in `src/quellen.ts`/`src/app.tsx`.
- **Ein Update-Schlüssel für Android und Windows** (`UpdateFeed.SCHLUESSEL` = `DesktopUpdates.SCHLUESSEL`, geprüft) – noch leer, bis Klaus ihn gibt
  (Anleitung Schritt für Schritt im Chat; Block in `docs/ANDROID.md` (b)).
- ⚠ Kein Windows-PC, kein Android-Gerät, kein Rust- oder Gradle-Bau in der Sitzung: erst `windows.yml`/`android.yml` zeigen, ob es baut.
  (Große Mengen in Blöcken: seit 0.4.2, oben.) Brief: `docs/BRIEF_ABSCHLUSS_2026-11-14_ORGANIZER-PRO-WINDOWS.md`.

## Stand (13.11.2026 nachts, Fassung 0.4.0, Android-App, nicht veröffentlicht)

- **Freibrief zum Mergen (Klaus 13.11. nachts, „auch an die neue Sitzung weitergeben“):** eigene geprüfte PRs (CI und Proben grün) selbst
  nach `main` mergen, in allen Repos dieser Arbeit. Veröffentlichen (APK, Windows, Releases) weiter nur mit Klaus' Wort.

- **Datei-Organizer Pro für Android (Klaus 13.11.: „die APK-App und die Windows-App mit der Download-Funktion … oder Update-Funktionen“):**
  Capacitor-Hülle `android/` (Paket `de.familyprojekt.dateiorganizer`, Vorbild BookLedgerPro), Web-Paket aus `app/` über
  `tools/native/prepare-web.mjs` (ohne `sw.js`, mit Testordner), **Ordner auf dem Gerät** (`DoOrdnerPlugin`, Name `FamilyFolders` wie in
  der Familienakte), **Updates vom eigenen Server** (`UpdateFeed`/`DoUpdatesPlugin`, Fähnchen und Fassung laden direkt, `src/nativ.ts`),
  Signieren und Veröffentlichen (`tools/signing/`, `android.yml`, `signing-identity.yml`, `android-release.yml` – nur von Hand).
  **Namen (Klaus 13.11.):** Web-App „Datei-Organizer Basic“, App „Datei-Organizer Pro“ – festgelegt nur in `src/nativ.ts` (`APP_VARIANTE`);
  Speicher-Namen nicht umbenennen. Alles Weitere, Proben und **was Klaus einmalig tun muss** (Signier-Freigabe `DO_SIGNING_UNLOCK`,
  Update-Server, öffentlicher Schlüssel – bis dahin Platzhalter, Updates „nicht eingerichtet“): `docs/ANDROID.md`.
  ⚠ Kein Android-Bau, kein Gerät in der Sitzung – erst `android.yml` zeigt, ob Gradle/Lint bestehen. (Speichern unter, Teilen, Windows: seit 0.4.1, oben.)

## Stand (13.11.2026 nachts, Fassung 0.3.4, nicht veröffentlicht)

- **Landkarte und Dashboard in der App (Klaus 13.11.: „Landkarte ist okay … mit dem Landkarten-Button wie bei der Familienakte“):** Knopf
  (Kartensymbol) im Kopf → Seite `#landkarte` (`src/landkarte.tsx`): Dashboard live aus der Liste – jeder Kasten ist ein Link (zu entscheiden →
  Sortieren, eingeordnet/doppelt/gesperrt/Bereich/Format → der passende Ordner im Baum, `oeffne(sicht, knoten)`); Landkarten im Rahmen aus
  `src/public/landkarte.html`, erzeugt von `scripts/landkarte-bauen.mjs` aus `docs/landkarte/…` (= Artefakt; im Bau geprüft). **Auge, Stift,
  Papierkorb** nur als Strichsymbol an jeder Datei (Finden, grüne Liste, Steckbrief); Stift ändert jedes Feld auch nachträglich (`FeldAendern`).
  Behoben: Finden zeigte nach einer Änderung den alten Ordnerinhalt; der Worker legte jede Nebenseite als index.html in den Vorrat (v9).

- **PDF-Kennung und Abgleich (Klaus 13.11.):** `lib/pdfkennung.ts` liest das /ID-Paar aus dem Trailer (erste = Herkunft); gleiche Herkunft bei
  anderem Inhalt → „ähnlich: fassung“ (über 20 Dateien mit derselben Kennung = feste Gerätekennung, übergangen). Eigener Code, Prüfkern
  unverändert. **Abgleich** in beide Richtungen: `docs/ABGLEICH.md`, Prüfung `node scripts/abgleich.mjs`.

- **0.3.4 (Klaus 13.11.: „das, was noch fehlt im Code, soll mit eingebaut werden“):** **Texterkennung in der App** (Fotos und gescannte
  PDFs ohne Textebene, erste 2 Seiten; `src/vendor.ts`, `src/pdf.ts`), **Prüfkern des Auslieferungsprüfers eingebunden** (Merkmale aus
  dem Datei-Innern: Autor, Programm, Titel, Erstelldatum, Befunde → `d.innen`, `lib/innen.ts`; Text aus Excel/PowerPoint), **Doppelungen
  über den gleichen Inhalt hinaus** (`lib/aehnlich.ts`: ältere Fassung, gleicher Text, gleicher Beleg, gleiches Foto, gleicher Name – nur
  markiert, nicht entfernt; `gleicheGroesse` für große Bestände). Prüfkern und Tesseract (nur Deutsch) **byte-gleich mit Pin** aus der
  Familienakte: `src/public/vendor/` + `HERKUNFT.json`, nur über `node scripts/vendor-nachziehen.mjs`, im Bau geprüft (`--pruefen`).
  Proben: Kern 141 (17 neu, gegengeprüft 5/5 nach Schärfen), UI 58 (2 neu, OCR-Probe gegengeprüft). ⚠ Noch nicht: Mengen über ~800
  Dateien (Klaus: die nächsten 2–3 Wochen Schritt für Schritt), Outlook-MSG/PST, PDF-/ID, Familienakte-Kern nicht nachgezogen.

## Stand (13.11.2026 abends, Needs mit Rahmen, Runde 2)

- Needs-Vorschau: Klaus Ja zu allen 14 Punkten, gebaut in Workflow-Needs #36. **Runde 2** des Rückwärtstests mit sieben Marktideen
  (zehn Berufs-Agenten, `rueckwaertstest/runde-2/`): alle bestehen (81–100 % Kern). Brief `docs/BRIEF_ABSCHLUSS_2026-11-13_NEEDS-RAHMEN-RUNDE-2.md`.

## Stand (13.11.2026 spät, Fassung 0.3.3)

- **0.3.3 (Klaus 13.11., Bild vom Tablet: „6 bitte prüfen“ bei 18 in der Liste, Fertige nicht zu sehen):** Seite Sortieren – die Meldung nennt
  „N neu zu prüfen, M insgesamt offen“; neu hängen Gebliebenes steht zuerst mit Marke „neu in Sieb N“; eigene grüne Liste „Sicher bis hierher“
  bzw. „Fertig“ (`SicherZeile`, mit Auge). UI-Probe 56. Brief nächste Sitzung: `docs/BRIEF_SITZUNG_2026-11-14_NEEDS-RUECKWAERTSTEST.md`.

## Stand (13.11.2026, Fassung 0.3.2)

- **0.3.2 (Klaus 13.11.):** Block „Dateien einfügen per Drag and Drop“ (Dateien und ganze Ordner, `ausZiehen` in `src/quellen.ts`; kommt zum
  Bestand **dazu**, gleiche Inhalte werden als doppelt markiert, `einlesenAus(q, true)`), **Entfernen** einzelner Dateien (Steckbrief) und ganzer
  Ordner/Treffer (Seite Finden, „Entfernen“ über der Liste; `entfernen` – nur die Liste, Originale unberührt, „Zurück“ holt sie wieder),
  **Auge** an jeder Prüfzeile (Steckbrief mit Ansehen/vergrößern, Teilen, Entfernen). UI-Probe 54.
  Noch offen: umbenennen, verschieben per Drag and Drop; Familienakte: Blöcke hinzufügen, Doppelte zusammenführen (Index-Übernahme dort nicht gebaut).

## Stand (13.11.2026, Fassung 0.3.1)

- **Ladebalken und Aktualisieren (Klaus 13.11.: „sofort veröffentlichen“):** Ladeanzeige oben im Kopf auf jeder Seite und in der Ordner-Karte
  (`Ladebalken` in `src/app.tsx`: gemerkter Stand · Ordner wird durchgesehen (laufender Streifen) · Datei für Datei mit Prozent und Dateiname);
  Knopf „Aktualisieren“ (⟳) im Kopf holt die neueste Fassung und lädt neu, die Sortierung bleibt gemerkt. Leere Auswahl bei „Ordner hochladen“
  sagt jetzt, dass nichts übergeben wurde. Der Worker löscht nur noch eigene Vorräte (`datei-organizer-v…`, vorher alle am gemeinsamen Ursprung).
  **Update-Fähnchen** neben der Fassung (`useNeueFassung`, fragt `version.json` – bei jeder Fassung mit erhöhen, die UI-Probe vergleicht),
  **„Organizer leeren“** (Seite Familienakte und Überblick; Liste und Verlauf weg, Gelerntes bleibt, Originale unberührt). UI-Probe 50.
  Offen (Klaus 13.11., nächste Fassung): einzelne Dateien/Ordner entfernen mit Auge-Ansicht, umbenennen/teilen/verschieben, Block „Dateien
  einfügen per Drag and Drop“; in der Familienakte Blöcke hinzufügen statt überschreiben, Doppelte anzeigen und zusammenführen. Klaus' Befund „Ordner hochladen lädt scheinbar den Testordner“ im Test-Browser nicht nachstellbar (Upload lädt den gewählten Ordner);
  am Tablet offen. Codex 011/012 übernommen, Zahlen mit drei Einordnern in den Regeldateien.

## Stand (13.11.2026 abends, Fassung 0.3.0)

- **Sitzung Punkte 3–9 (13.11., Freibrief):** Brief `docs/BRIEF_ABSCHLUSS_2026-11-13_PUNKTE-3-9.md`. Neue fremde Stapel `pruefstapel-familie-k3`
  (+`-ocr`, Punkte 3–5), `pruefstapel-vermieter-2` (+`-ocr`, Punkt 6), `pruefstapel-anfragen` (Punkt 8) – je Regeln vorab
  (`docs/PRUEFSTAPEL-FAMILIE-K3-REGELN.md`, `-VERMIETER-2-`, `-CALCULATE-`), vorläufig zwei Einordner (Codex-Aufträge 011/012 im Briefkasten).
  Kern 0.3.0: Fristen, Briefdatum, Wortmodell aus verbrauchten Stapeln (`briefmodell-abstimmen.mjs --verbraucht …`), **Merken nach Sache**
  (`lib/lernen.ts`), **Stichprobe nur Zahlen** (`lib/stichprobe.ts`, Seite „Verlauf“). **Kern als JavaScript** für Apps ohne Bau-Schritt:
  `kern-js/` (`node scripts/kern-js.mjs`, im Bau geprüft) – BookLedgerPro zieht `erkennen.js`/`kategorien.js` mit Pin.
  Ergebnisse: Familienakte-Absender 45 → 97 % (gesichert), Fristen und Art am fremden Stapel **nicht** besser; Calculate erster Blindtest.

## Stand (13.11.2026, Fassung 0.2.0)

- **Lauf „Vermieterin“ (13.11., PR #3 Entwurf):** Regeln und alle Ergebnisse in `docs/PRUEFSTAPEL-VERMIETERIN-REGELN.md`. Stapel
  `pruefstapel-vermieterin/` (2025, drei Einordner, verbraucht) und `pruefstapel-vermieterin-2026/` (zwei Einordner, Codex-Auftrag 010
  offen), je mit `-ocr` (Text aus der Texterkennung). Werkzeuge: `scripts/scan-setzen.py`, `ocr-stapel.mjs`, `messen-bank.mjs`,
  `messen-fristkette.mjs`, `messen-privatebrain.mjs`, `merken.mjs`, alles zusammen `bash scripts/lauf-vermieterin.sh`.
  **Der Kern liegt seit 13.11. byte-gleich in der Familienakte** (`lib/sortierkern/` dort, @ `534cc08`): Änderungen an `lib/` hier
  wirken dort erst nach `tools/sortierkern-nachziehen.mjs` in der Familienakte – nach jeder Kernänderung nachziehen und dort messen.

- **Fassung 0.2.0 (13.11.):** Kern verbessert und nachgewiesen. Wortmodell für Bereich und Art (`lib/wortmodell.ts`, Daten erzeugt von
  `scripts/briefmodell-abstimmen.mjs` – nie von Hand ändern), neue Regeln für Absender, Frist, Person. An vier fremden Stapeln mit je
  drei Einordnern (Stapel-Autor, Claude-Agent, Codex) in allen fünf Feldern gesichert besser als 0.1.0; Zahlen und Grenzen in
  `docs/PRUEFREGELN-GRUPPE.md` („Ergebnis“). **Fachregel** `docs/FACHREGEL.md` (Klaus: acht Punkte Ja; Vorgabe ab Werk, eigene Muster
  gehen vor – Bedienung dafür noch nicht gebaut, erst Vorschau). **Prüfreihe** A–H in `docs/PRUEFREGELN-GRUPPE.md`; verbraucht:
  `pruefstapel-unabhaengig`, `pruefstapel-briefe-2/-a/-b/-h`. Lehrdaten `lehrdaten-briefe/`. Messen: `scripts/messen-briefe.mjs`.
  Offen: Runden C (Familien im Wandel), D (Schreiber eines anderen Systems), E (Foto/OCR), G (echte Stichprobe); Zweitfach im Kern;
  gespeicherte Mails mit englischem Kopf werden nicht gelesen; Übernahme in die Familienakte.

- **Erste Fassung gebaut** (Freibrief Klaus 12.11.): Kern `lib/`, Oberfläche `src/` → gebaut nach `app/` (Pages:
  https://lausiklauskn-png.github.io/Datei-Organizer/ leitet auf `app/` weiter). `app/` nie von Hand ändern: `npm run build`.
- Testordner `testdaten/Eingang/` (101 erfundene Dateien, `node scripts/testdaten-bauen.mjs`), Erwartung `testdaten/ERWARTUNG.json`.
- Installierbar als Web-App (PWA, „Datei-Organizer Basic“): `src/public/sw.js` (Offline-Vorrat nur der App; Nummer `VORRAT` bei jeder Fassung erhöhen),
  Symbole `src/public/icon-192.png`/`icon-512.png`.
- Proben: `npm run build` (Kern + Typen + Bau), `node tests/ui-probe.mjs` (Browser, 43 Prüfungen). CI `.github/workflows/pruefung.yml`.
- Entschieden: S1–S11 (S8: Archivnummern parallel, fortlaufend erst wenn die Reihenfolge steht). Einzelheiten `docs/PLAN.md`,
  Abschnitt „Stand 0.1.0“.
- **Training (12.11.):** Generator mit 10 erfundenen Haushalten, Messung, Großlauf und Übersicht – siehe `docs/PLAN.md`,
  Abschnitt „Training“. Proben: `node scripts/messen.mjs testdaten-haushalte`, `node scripts/grosslauf.mjs`.
  Texterkennung in den Proben über tesseract.js mit den deutschen Sprachdaten der Familienakte (Nachbarordner).
- Offen: Klaus' Gerätetest (SD-Karte über Familienakte Pro, PC), OCR, Lehrer-Dienst, Übernahme des Index in der Familienakte.

- **Nächste Sitzungen:** `docs/BRIEF_SITZUNG_2026-11-13_KERN-IN-DIE-GRUPPE.md` (Kern in die übrigen Apps, Jahr 2026 abschließen),
  danach `docs/BRIEF_SITZUNG_2026-11-13_PUNKTE-3-9.md` (Punkte 3–9 der Empfehlung, Anleitung Zusammenarbeit mit Codex).

## Feste Regeln

- **Knöpfe zeigen das Ziel (Klaus 10.12.2026, präzisiert am selben Tag):** „Was ich beim Klicken auf einen Knopf erwarte, muss auf dem
  Knopf stehen – nicht, was gerade ist.“ (Beispiel: die Bedienung ist auf Deutsch und oben steht „DE“ – wieso sollte ich auf Deutsch klicken?)
  · **Symbole zeigen den Ist-Zustand** (das Auge liest ein Symbol als Zustand): Seite offen → offenes Schloss 🔓 und als Text die Handlung
    „🔓 Jetzt sperren“; Seite gesperrt → Startbild mit „Entsperren“.
  · **Der Text sagt, was der Klick bewirkt** (Handlung oder Ziel). Sprachknopf: Seite deutsch → „EN“, Seite englisch → „DE“; die Seitensprache
    selbst braucht keine Anzeige. Mehr als zwei Sprachen: „🌐 Sprache“ mit Liste, aktive mit Haken. Ton läuft → Lautsprecher + „Ton aus“.
  · **Kein Symbol darf einen anderen Zustand vortäuschen** (z. B. geschlossenes Schloss, solange die Seite offen ist; ☑-Haken, solange nichts
    aktiv ist).
  · Schiebeschalter und Auswahlreihen mit hervorgehobener aktiver Wahl (z. B. Genau · Schnell, Google · Android · Auf dem Gerät) bleiben, wie sie sind.
- **Zustände (Klaus 14.12.2026, Dauerregel):** Offenes oder Unbestätigtes ist ein **roter Knopf mit Fragezeichen** („Bestätigen?“), nie in der
  grünen Link- oder Erfolgsfarbe; erst Erledigtes ist grün mit ✓ („✓ bestätigt“). Ein gesperrter Knopf nennt den Grund; ein Tipp darauf führt
  zur Stelle, die fehlt. Nichts wartet still: wartet etwas (z. B. auf ein anderes Fenster), steht am Knopf ein benannter Fortschritt mit
  Sekunden und „Abbrechen“; scheitert es, sagt eine Meldung Grund und Lösung. Wenig Text.
  **Roter Faden (Klaus über HS2, 15.12.):** ein roter Hinweis „…?“ und der rote Knopf am Ziel tragen denselben Text; ein Tipp auf den Hinweis springt zum Knopf
  und hebt ihn hervor; danach ist der Knopf normal (✓) und der Hinweis weg. Ausnahme: die Haken-Liste „Bestätigen“ (siehe Block B). (Ziel-Zeile und Abschluss: `src/ziel.tsx`, Probe `tests/ziel-probe.mjs`.)
- **Keine echten Dokumente, keine personenbezogenen Daten im Repo** – nur erfundene Beispiele (Kennzeichen ungültig, Firmen erfunden).
  Das Repo ist öffentlich lesbar (Pages).
- Keine Schlüssel, PINs, Passwörter im Repo oder im Chat. Der Claude-Schlüssel liegt nur auf dem Server.
- Sichtbare Änderungen erst als Vorschau zeigen, Klaus sagt Ja je Punkt.
- Bausteine aus Familienakte/Workflow PDF (Briefkopf-Leser, Prüfkern, Modul 25) byte-gleich mit Pin übernehmen, nie nachbauen.
- Der Sortier-Kern wird **einmal** gebaut und in der Familienakte byte-gleich genutzt – keine zweite Fassung.
- Forschungseinträge gehören nur nach KimHub, nicht hierher.
- Kein Merge nach `main` ohne Klaus' Wort; eigener Zweig, Entwurfs-PR. **Klaus 13.11. (Rückwärtstest Needs): Freibrief —
  eigene geprüfte PRs (CI und Proben grün) selbst mergen und den Auftrag selbstständig zu Ende führen; Veröffentlichen weiter nur
  mit seinem Wort.** Brief: `docs/BRIEF_ABSCHLUSS_2026-11-13_NEEDS-RUECKWAERTSTEST.md`.
