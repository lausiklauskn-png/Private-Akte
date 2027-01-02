# CLAUDE.md — Private-Akte

Diese Datei liest jede Sitzung zuerst.

## Was das ist

Die Private-Akte fasst die fertigen Apps unter einer neuen Hülle zusammen. Angelegt am 17.11.2026 (Klaus' Wort im Chat der Sitzung
„Kalender-Schleife“ der Familienakte).

## Entschieden (Klaus 17.11.2026)

- **Bauweise: Klone mit Pin, neue Hülle.** Jede übernommene App liegt unverändert unter `klone/<name>/`, Datei für Datei gleich mit
  ihrem Quell-Repo an einem festen Stand. Neu gebaut wird nur die Hülle (Start, Kopf, Farben, Wege zwischen den Apps).
  Grund: an den Apps ist viel korrigiert und trainiert worden – nichts davon darf beim Abschreiben verloren gehen.
- **Familienbüro bleibt eine eigene App** (`Familienbuero-Pro`, AGPL-3.0 wegen ONLYOFFICE) und kommt nicht in diese App.
  Die Private-Akte ruft es höchstens auf.
- **Portemonnaie: neu, schlank, offen.** Einfache Einträge „Geld rein / Geld raus“, offen gespeichert; die reinen Rechenteile kommen
  aus BookLedgerPro (`src/domain/money.js`, `kassenbuch.js`, `tagesabschluss.js`). Keine Kopie der Kasse-Seite – die hängt an der
  doppelten Buchführung. Als Arm an der Familienakte.
- **KI-Kern mit Pin (Klaus 02.12.2026, ersetzt „eigener Kern je App“):** ein Kern, Quelle Familienakte `lib/claudekern/` (sobald sie nach dem Muster des Familienbüros nachgezogen hat), jede App zieht den gemeinsamen Teil mit Pin nach, Werkzeugliste und Anweisung bleiben je App. Die Quelle steht nur in der Pin-Datei und kann umziehen. Plan: `docs/PLAN_2026-12-02_KI-KERN-MIT-PIN.md`. Bis dahin gilt `src/kikern/` weiter.
- ~~**KI: eigener Kern je App (Klaus 01.12.2026).**~~ (überholt, siehe darüber) Familienakte, Private Akte, Private Brain und Familienbüro haben je einen eigenen,
  fest eingebauten KI-Kern und arbeiten unabhängig über API; in der Akte bedient ein Co-Pilot ihre Tools. Weitere Anbieter später möglich.
- **Verschlüsselung an einem Ort** (Klaus' Richtung, noch nicht gebaut): gearbeitet wird offen, verschlüsselt wird bei der Abgabe in die
  Akte. Vorbehalt: offen nur im eigenen Speicher der App, nicht auf SD-Karte oder in frei gewählten Ordnern.
- **Farben** (Klaus' Richtung): Stil des Familienbüros (Knöpfe mit Verlauf, Kopfleiste, Palette). Portemonnaie startet im Grün des
  Familienbüros, Workflow PDF rötlich; jede App startet in ihrer Farbe, bis der Nutzer umstellt.

## Geschenkbox und Sicherung (23.11.2026, Klaus: „Folgesicherung … bei Serverausfall von GitHub nachstellen“)

- Ablauf „Geschenkbox und Sicherung“ (`.github/workflows/sicherung.yml`, Skripte `tools/sicherung/`): für jede App in
  `tools/sicherung/apps.tsv` (Private Akte, Familienakte, Private Brain Pro, Datei-Organizer, Workflow PDF, Workflow PDF Pro,
  BookLedger Pro, BookLedger Basic, Workflow Calculate, Workflow Needs, Familienbüro Pro, Sage-Protokol; **nicht** V3) Quellcode als
  ZIP mit vollem Git-Verlauf (alle Zweige und Tags), neueste APK und Windows-Installer aus den Releases, Abzug der Web-App von Pages,
  dazu `Geschenkbox.html` (relative Links, geht offline im selben Ordner), `INHALT.md`, `WIEDERHERSTELLEN.md` (auch für eine KI),
  `SHA256SUMS`. Von Hand von `main` mit `veroeffentlichen = ja` → Release `sicherung-<Datum>` (nicht „neueste“). Nicht enthalten:
  Geheimnisse (Signier-Freigaben bei Klaus) und das private Kimhub. Neue App dazu: eine Zeile in `apps.tsv`.
- **Alles auf einmal laden (Klaus 23.11.: „alle selektieren geht ja nicht“):** `tools/sicherung/teile.sh` packt zusätzlich alles in
  `Sicherung-<Datum>-Teil-N-von-M.zip` (je höchstens 1,9 GB, GitHub erlaubt 2 GB je Datei; ohne Kompression), jedes Teil mit den
  Begleitdateien; alle Teile in denselben Ordner entpackt = die ganze Sicherung. Prüfsummen `TEILE-SHA256SUMS`.

- **Portemonnaie über den Pro-Tresor (Klaus 01.12.2026, nur Plan):** Monatsdatei direkt ins Fach `Eingang-BookLedgerPro`, BookLedgerPro liest sie im
  Tresorordner ein; ohne Tresor wie heute die Datei. Plan: `docs/PLAN_2026-12-01_PORTEMONNAIE-UEBER-TRESOR.md`.

## Nummern des Gerätekalenders bleiben auf ihrem Gerät (31.12.2026, HS-GELD; Fund HS-NEU, auch in 0.9.83) – für 0.9.84

- **Fehler, nachgestellt:** Android zählt Kalender und Termine je Gerät. Beim Abgleich der Briefe reisten die Nummern mit; hatte das zweite Gerät auch einen Gerätekalender verbunden, löschte es beim Abhaken einer Frist seinen eigenen Termin mit derselben Nummer, von selbst. Dazu galten zwei geholte Termine mit gleicher Nummer als einer.
- **Behoben im Kern der Familienakte 2.28.157** (`lib/kalender-nummern.ts`, Regeln dort in `CLAUDE.md`), hier nur der Anschluss: `kalenderGeraetSetzen` in `src/briefe.ts`. **⛔ Regel: Nummern des Geräts verlassen es nie, und vor jedem Löschen oder Ändern im Kalender wird geprüft, ob es wirklich derselbe Termin ist.** Fehlt dem Plugin `nachsehen`, ruht der Gerätekalender mit Absicht; gestellte Kalender in Proben brauchen es, sonst sind sie umsonst grün.
- **⛔ Jede Akte rührt nur ihre eigenen Kalendereinträge an** (Fund HS-WPP): die Kennung im Eintrag kommt aus App-Name und Frist. Der Name steht in `src/kalender-app.ts` („private-akte“, nie ändern) und muss in jedem Bündel stehen, das den Kalender anfasst.
- **Grenze:** hat ein Gerät noch 0.9.83, trägt es Fristen doppelt in seinen eigenen Kalender ein. Erst beide aktualisieren, dann Kalender und Briefe einschalten.
- **Briefe über mobile Daten:** Haken „Auch über mobile Daten“ je Gerät gemerkt, ab Werk aus. Auch das Holen meldet sich als Hintergrundaufgabe an (`dienstOffen` in `src/arbeit-ersatz.ts`).
- Probe `kalender-nummern-0984` 43 (frisch, mit Altbestand aus der echten 0.9.83, Geräte nacheinander aktualisiert, zwei gleiche Fristen, Eintrag der Familienakte im selben Kalender, dieselbe Frist in beiden Akten über Kalender und Glocke; GEGEN=1, 2 → rot). Gerätekalender gestellt, kein echtes Gerät.

## Einfach verbinden: vier Ziffern, dann ein Code (30.12.2026, HS-GELD; Klaus: „drei Sekunden … dann öffnet sich ein Codefenster … dann hat er dieselben Einstellungen vorausgefüllt“, „den Namen eingeben und nur den Code“) – für 0.9.84

- **Weg:** drei Sekunden auf „Mit anderen Geräten abgleichen“ drücken, vier Ziffern, dann zwei Felder: „Wie heißt dieses Gerät?“ und „Code von deinem ersten Gerät“ (leer = erstes Gerät, die App gibt den Code). „Gerät hinzufügen“ zeigt ihn wieder. Derselbe Code gilt für Briefe und Dokumente, die trotzdem aus bleiben, bis man sie einschaltet.
- **Die Ziffern vergibt**, wer am verbundenen Gerät genauso lange drückt (zweimal eingeben). Auf dem Server gehören sie dem Zugang, der sie zuerst festlegt; wer selbst über sie kam, kann sie nie ändern. Braucht Datei-Post ab `9109612` (`freischalten.mjs`): festlegen darf nur der älteste eingeladene Zugang (oder der dort bestimmte), höchstens zwei Neue am Tag, zehn insgesamt, 300 MB je Person; wer nach dem ersten Tag nie wiederkommt, verliert den Platz nach 14 Tagen.
- **⛔ Regeln:** Die Ziffern öffnen nie etwas Gespeichertes, sie ersetzen nur Adresse und Einladung; jeder bekommt damit sein eigenes Portemonnaie. Ohne langen Druck steht nirgends etwas vom Family-Projekt-Server oder von Ziffern, und das Gerät merkt sie sich nicht. Der Code geht nie zum Server, auch nicht verschlossen; ein vertippter wird gesagt, ohne den Server zu fragen.
- **Zwei Türen an einem Buch** (`tuer` mit Name und eigenem Code, `appTuer` mit fester Person „geraete-code“, in beiden Akten gleich): keine beendet die andere, denn ein beendetes Fach merkt sich der Server für immer. Haben die Briefe schon einen Code, gilt genau der (`hbBriefeCode`).
- Mit eigenem Server bleibt alles wie bisher (Adresse, Einladung, Name und eigener Code). Das Verbinden mit der kurzlebigen Zahl heißt jetzt „Geräte nebeneinander“, damit es nicht mit den vier Ziffern verwechselt wird.
- **Nie zwei verschiedene Codes** (Fund HS-WPP, mit HS-NEU gelöst): jedes Gerät trägt im Heft ein Kennzeichen seines Codes (Feld `k` bei `g:<Gerät>`, gerechnet nur in `codeKennzeichen` der Familienakte), **nie den Code selbst**, denn das Heft liegt auch hinter dem leichteren eigenen Code. Hat ein anderes Gerät schon einen (auch nur für die Briefe), würfelt dieses keinen, sondern nennt es (`woanders`); „Das Gerät habe ich nicht mehr“ macht einen neuen. Ältere Fassungen reichen das Feld unverändert weiter. **⛔ Jede neue Verbindung schaltet die Briefe aus, ohne Ausnahme** (Fund HS-WPP: beim Verbinden mit dem Portemonnaie einer anderen Person gingen sonst alle Briefe ungefragt hinüber; mit HS-NEU so festgelegt). Der Haken gehört zur Verbindung, eingeschaltet wird nur nach der Frage „Alle Geräte mit diesem Code bekommen alle deine Briefe“, erst dann gilt der Geräte-Code; in einer laufenden Runde wird nie ein Code übernommen. Ein neues Portemonnaie bekommt immer einen frisch gewürfelten Code, **nie einen aus einer früheren Verbindung** (den kann eine andere Person kennen); „Gerät hinzufügen“ nimmt den der Briefe nur aus der jetzigen Verbindung (`stand().code`; daran hängt auch `geraet` in der Ablage: bei jedem Verbinden neu gewürfelt, so lassen). 0.9.84 vor der Ausgabe an HS-WPP. Eine Wahl von Hand bleibt; sind sie trotzdem verschieden, sagt es die Karte der Briefe mit „Hier eingeben“ (`andererCode`). Probe `codes-gleich-0984` 23, auch mit zwei Personen in beide Richtungen (GEGEN=1, 2 → rot).
- Klon `familienakte` @ `c33521f` (2.28.157, main).
- Datenschutzerklärung, Abschnitt 6 (Portemonnaie): Wortlaut zum Code der App und zum Kennzeichen von Klaus freigegeben 31.12.2026.
- Probe `einfach-verbinden-0984` 43 (fünf bis sieben Browser, echter Briefkasten mit Freischaltcode; GEGEN=1…6 → rot), Fotos `docs/vorschau/einfach-verbinden-0984/`. Kein Gerät, nicht der echte Server.

## Abgleich des Portemonnaies am echten Gerät bestätigt (Klaus 30.12.2026, Fassung 0.9.82)

- Handy und Tablet, eigener Code, über seinen echten Server: verbunden, danach kam eine Buchung vom Handy von selbst nach rund zehn Sekunden am Tablet an. Hinweise weiter unten („kein Gerät, nicht der echte Server“) gelten dafür nicht mehr, wohl aber für alles andere: Briefe und Dokumente, Einkaufsliste, vier Ziffern, große Mengen, Windows.
- **Lehre aus dem Einrichten:** kopiert wird auf der Serverseite die ganze Einladung samt Adresse; sie gehört in „Einladung“, nicht in „Adresse deines Servers“. Der Hauptcode wird nur auf der Serverseite gebraucht, nie in der App.

## Briefe und Dokumente über den Server (30.12.2026, HS-GELD; Klaus: „Es sollen auch die Dokumente synchronisiert werden“) – für 0.9.83

- **Weg:** „Tresor & Sicherung“ › „Handy, Tablet und PC abgleichen“ › „Auch Briefe und Dokumente“, ab Werk aus, auf jedem Gerät eigens. Verbunden wird im Portemonnaie (dort führt „Auch Briefe und Dokumente ›“ hierher). Den Code für die Briefe gibt die App, er steht nur auf den Geräten.
- **Ablauf, Netz, Schlüssel unverändert aus der Familienakte** (`app/server-abgleich.ts`, `lib/geraete-code.ts`, Regeln dort in `CLAUDE.md`), Anschluss `src/briefe.ts` (`T().briefe`), Karte und Anlässe `br…` in `app.js`: 6 s nach dem Öffnen, beim Zurückkommen, 15 s nach einer Änderung, alle zwei Minuten, nur solange die App offen ist.
- **⛔ Regeln:** `zweck` („akte-dokumente|private-akte“) nie ändern, er steht im Schlüssel; Private Akte und Familienakte mischen sich nie. Vor jeder Runde zuerst das Portemonnaie, damit ein Bon seine Buchung findet. **Ein Bon vom anderen Gerät wird hier nie gezählt und nie gefragt** (`vomServer` des Klons, vermerkt als „dort“; gemerkt, bevor die Unterlage in der Akte steht, darum immer erst nach der Liste der Unterlagen fragen, nie nach Uhrzeiten gehen): sonst zählte ein dort herausgenommener Einkauf hier wieder mit.
- **Zählt ihn dort niemand** (Gerät kaputt oder verloren, Fund HS-WPP): steht ein solcher Bon nach sieben Tagen an keiner Buchung (`DORT_TAGE`), fragt die App einmal, gezählt wird er auch dann nie von selbst. War er dort herausgenommen oder nur abgelegt, kommt die Frage ebenfalls einmal; das andere Gerät sagt darüber nichts. **Von Hand gewählt gilt immer:** Gibt es die Datei schon, nimmt die App die vorhandene Unterlage (`liegtSchon`; bis 0.9.82 brach das ganze Einlesen mit „Mögliche Dublette“ ab), trägt sie einen Vermerk, wird gefragt. Probe `bon-dort-0983` 14 (GEGEN=1…3 → rot).
- „Akte leeren“ schaltet den Abgleich auf diesem Gerät aus, auf den anderen bleibt alles.
- Datenschutzerklärung: Absatz in Abschnitt 6 von Klaus freigegeben 30.12.2026; dazu passend „Kurz gesagt“, Abschnitt 3 und 7 geändert (von Klaus freigegeben 30.12.2026).
- Probe `briefe-0983` 32 (zwei Browser, echter Briefkasten; GEGEN=1…5 → rot), Fotos `docs/vorschau/briefe-0983/`. Kein Gerät, nicht der echte Server, große Mengen ungemessen.

## Fragen ans Portemonnaie (30.12.2026, HS-GELD; Klaus über HS-NEU: „wie viel Geld habe ich ausgegeben für … Autofahren … Verträge und Versicherungen? Dieses Jahr. Oder 2025 … dann wird es automatisch zusammengezogen“) – für 0.9.83

- **Weg:** Lupe rechts in der Monatszeile; das Suchfeld (Mikrofon, zwei Sekunden Ruhe) steht an ihrer Stelle, vorn kommt keine Höhe dazu. Antwort: Summe, vier Zeiträume zum Antippen, darunter die Posten bis zur Buchung. Ohne Zeitraum gilt das laufende Jahr. Gilt für das gerade gewählte Konto.
- **Aufteilung:** `src/haushalt/frage.ts` rechnet (Zeitraum, Themen, Summe; ohne App-Namen), `H().frage`/`verwandt` in `src/haushalt.ts`, `hbFragen`/`hbAntwort` in `haushalt.js`. Gezählt wird ein Fach, ein bekanntes Thema (Tanken, Versicherungen, Reparaturen, Gemüse …) oder das Wort selbst, bei Bons je Artikel; nichts doppelt.
- **⛔ Regeln:** Mitgezählt wird nur Sicheres. Was ähnlich heißt („Milchschokolade“ bei „Milch“) oder dem Sinn nach passt, steht unter „Vielleicht auch“ und zählt erst nach einem Tipp. **Das Sprachmodell wird dafür nie geladen** („Automatisch will ich nicht jedes Mal 130 Megabyte laden“): liegt es für die Suche der Akte schon da, hilft es mit (`naeheZu` in `src/tresor.ts`), sonst fehlen nur diese Vorschläge.
- **Einkaufsliste:** nach dem Abhaken rückt die nächste Sache unter den Finger; Tipps auf die Liste gelten darum erst nach 0,45 s wieder (`hbListeRuhe`).
- **⛔ Ein nicht verstandener Zeitraum ergibt nie eine Summe** (Fund HS-WPP: „letzte 3 Monate“ bei Versicherungen zeigte still das ganze Jahr). `zeitLesen` liest jede Angabe einzeln (Tag, Monat, Quartal, Halbjahr, Jahr, letzte n …, seit, bis, vor, nach, zwischen, von … bis, „2024 und 2025“); bleibt ein Zeitwort oder eine Zahl übrig oder liegen zwei Angaben nicht aneinander, gilt `unklar`: die App fragt „Welcher soll es sein?“. Wer ein neues Zeitwort findet, trägt es in `ZEITWORT` ein, auch wenn es noch nicht gelesen wird.
- „Febuar“, „Jannuar“, „letze“ werden gelesen (genau ein Buchstabe daneben, `einFehler`), „Adventszeit“ und „Ferien“ gelten als nicht verstanden, „2025, nicht 2026“ nimmt 2026 heraus; liegt das Ausgeschlossene mitten im Zeitraum, fragt die App.
- Namen, die nur so klingen („Jet Set Mode“ bei Tanken), stehen unter „Vielleicht auch“ (`vage` am Thema).
- **⛔ Vor jedem Rechnen ist die alte Antwort weg** (`hbFrageRechnen`; Fund HS-WPP: „Kaffee bei …“ stürzte ab, die Summe der vorigen Frage blieb unter der neuen stehen). Geht es schief, steht „Das konnte ich nicht ausrechnen.“ da.
- Proben `frage-rechnen` 150 (auch 6000 zufällige Eingaben; GEGEN=1…7 → rot), `frage-0983` 64 (Sprache und Sprachmodell gestellt; GEGEN=1…5 → rot), Fotos `docs/vorschau/frage-0983/`. Kein Gerät, nicht mit dem echten Sprachmodell.

## Verbinden ersetzt kein Haushaltsbuch ohne Frage (30.12.2026, HS-GELD; Frage von HS-NEU) – für 0.9.83

- **Bis 0.9.82** stand beim Verbinden mit einem anderen Gerät nur ein Satz im Formular; Buchungen und Konten wurden archiviert, Regelmäßiges und eingegebene Stände standen danach nur noch in den Registersicherungen, einen Weg zurück gab es nicht.
- **Jetzt:** eigene Frage mit der Zahl der Buchungen (`hbErsetzen`, ein Ja gilt, bis die Karte zu ist); das alte Buch bleibt als Ganzes im Haushaltsbuch liegen (`vorher`, höchstens drei, das jüngste vorn). „Früheres zurückholen“ steht in derselben Karte: der Abgleich endet auf diesem Gerät, das alte Buch gilt wieder, das jetzige liegt an seiner Stelle (`vorherHolen`).
- **⛔ Regeln:** `vorher` geht nie ins Heft und nie zum Server. Verweise darin stehen mit `gid`, die Nummern des Registers ändern sich beim Einlesen in eine andere Akte. Registernummern stehen darin nur als ganzer Wert, nie in einem Schlüssel oder Text („Unterlage#Nummer“), sonst zieht der Klon sie nicht mit um (`alsListe`/`alsTafel`). Aufgehoben wird nur, wenn etwas verloren ginge. Gelerntes, eigene Namen und Firma kommen beim Zurückholen aus beiden Büchern zusammen.
- Probe `frueheres-buch-0983` 25 (zwei Browser, echter Briefkasten; GEGEN=1…4 → rot). **Regel (02.01.2027): „nichts geht hinaus“ je Gerät zählen, nie am gemeinsamen Protokoll des Briefkastens** – ein zweites Gerät gleicht dort von selbst ab, das machte die CI einmal rot, `gleich-rechnen` 183, `backup-portemonnaie-0976` 22 (das aufgehobene Buch wandert im Backup in eine andere Akte; der Vermerk „dort“ kommt nicht mit herüber; GEGEN=4, 5 → rot). Kein Gerät, nicht der echte Server.

## Einheit auf der Einkaufsliste im Portemonnaie (30.12.2026, HS-GELD; Klaus: „die abgekürzten, anerkannten Einheiten“, „mit dem Klick auf die Einheit am einfachsten“) – für 0.9.83

- Wie in Mein Rezeptbuch 0.57.0: gezeigt wird kurz („2 St.“, „1 Pck.“), gespeichert bleibt das ganze Wort. Ein Tipp auf die Menge öffnet die Zeile gleich bei der Einheit, ein Tipp auf den Namen hakt weiter ab. Auswahl und Rechnung in `src/einkaufsliste.ts` (`EINHEITEN`, `einheitNeu`), Teile aus dem Klon `rezeptbuch` @ `3666e57`. Nicht angefasst heißt: nur Einzahl und Mehrzahl folgen der Zahl.
- Probe `liste-0977` 99 (GEGEN=6 → rot). Kein Gerät, nicht der echte Server.

## Ordner je Firma, Bank oder Kennzeichen, von selbst (30.12.2026, HS-GELD; Klaus: „Aber es kommt nicht zu Verwechslungen, ne? Mit den Mappen“, „Das ist okay so. Mit Anna.“) – für 0.9.82 (Code 172)

- **Baum unter „Akten“:** Person › Gruppe (Bank & Kredite, Fahrzeuge …) › Firma, Bank oder Kennzeichen › Art, daneben unter derselben Person „Eigene Mappen“. Ersetzt Person › Bereich › Art; „Deine Unterlagen“ auf der Startseite ordnet weiter nach Bereich.
- **⛔ „Mappe“ heißt in der Privaten Akte nur, was jemand selbst angelegt hat.** Die anderen heißen wie die Firma; wo ein Wort nötig ist, „Gehört zu“. Eigene Mappen behalten Namen, Platz und Inhalt, auch bei gleichem Namen; ein Brief liegt nur einmal in der Akte und darf in beiden zu sehen sein.
- **Rechnung** unverändert aus der Familienakte (`lib/mappen.ts` im Klon @ `20bf5ee`), Anschluss `src/firmen.ts`: gespeichert wird nichts, es ergibt sich aus Bereich, Absender (wie ihn die Akte zeigt, Verknüpfung vor Notiz) und Kennzeichen. Nur „anders nennen“ (Knopf „Name“) steht als „Mappe: …“ in der Notiz; der Absender am Brief bleibt.
- **Berichtigen:** auf eine Gruppe ziehen ändert den Bereich, auf eine Firma auch den Absender (`firmaFelder`, ein Schreiben, ein Rückgängig). Danach bietet die Zeile die anderen Briefe desselben Absenders an, mit Liste, nichts ohne Tipp. Im Steckbrief steht „Gehört zu“, ein Tipp führt hin; ist die App unsicher, steht der Grund dabei. Gefragt wird nie.
- **Falsche Art** (FA 2.28.154): ein Darlehensvertrag, der als Gehaltsabrechnung abgelegt wurde, wird beim Start still berichtigt (`artBerichtigen`), von Hand Gewähltes nie.
- Probe `firmen-0982` 31 (GEGEN=1…4 → rot), `akten-0972` an den neuen Baum angepasst. Nicht am Gerät.
- **Dieselbe Sicherung mehrmals einlesen** (Fund HS-NEU, vor der Ausgabe behoben): im Klon `2787639` standen Zeilen eines Kontoauszugs danach doppelt da, sobald sie beim ersten Einlesen eine neue Nummer brauchten. **Regel: nie hinter `20bf5ee` zurück.** Probe `backup-portemonnaie-0976` 14 (GEGEN=3 → rot); sie hatte es nicht gemerkt, weil zu wenige eigene Buchungen da waren.
- Der Dokumenten-Abgleich über den Server ist mit 0.9.83 angeschlossen (eigener Abschnitt).

## Portemonnaie und Mein Rezeptbuch auf demselben Handy, ohne Server (30.12.2026, HS-GELD; Klaus: „Wo bekomme ich den Code her … damit sich die Einkaufsliste abgleichen kann … innerhalb des Handys“) – für 0.9.82

- **Weg:** ☰ › „Einkaufsliste abhaken“ › „Auf diesem Handy verbinden“ (nur, wenn Mein Rezeptbuch ab 0.55.0 da ist), dort „Portemonnaie auf diesem Handy“, hier „Ja“. Kein Zugangscode, keine Ziffern, kein Server. Der Briefkasten liegt im Speicher von Mein Rezeptbuch (`HandyFach` dort), Android öffnet ihn auch, wenn das Rezeptbuch zu ist; Kern und Verschlüsselung unverändert. Vorher gab es den Knopf dort erst, wenn der Abgleich über den Server lief.
- **⛔ Angenommen wird die Adresse `handy:<App>` nur, wenn sie die App nennt, die sie anbietet (`ListeAnnehmen.lesen`); vor jedem Griff hinein werden Paketname und Signatur geprüft (`istRezeptbuch`, `PaListePlugin.fach`).** Umgekehrt lässt das Rezeptbuch nur diese App hinein.
- Zieht die Liste im Rezeptbuch auf den Server um, endet dieser Weg, und die Akte fragt noch einmal. Der Datenschutztext (Abschnitt 6) nennt den direkten Weg ab 0.9.83, von Klaus freigegeben 30.12.2026.
- Probe `liste-direkt-0978` 26 (echter Java-Teil in `tests/handyfach/`, byte-gleich aus Mein-Rezeptbuch), `ListeAnnehmenTest`. **Beide Apps zusammen auf einem echten Handy ungeprüft.**

## Einkaufsliste im Portemonnaie: Zahl und Zutat getrennt (30.12.2026, HS-GELD; Klaus: „einmal draufdrücken und den Text ändern … das auch fürs Portemonnaie“) – für 0.9.82

- Unter „Einkäufe“ ist jede offene Sache ein eigenes Feld, die Menge fett davor, ein Angebotspreis grau dahinter. **Ein Tipp auf das Feld hakt ab** (mit „Rückgängig“), der Stift daneben öffnet Zahl und Zutat in zwei Feldern (wie Mein Rezeptbuch ab 0.52.0), bei Zutaten aus einem Rezept nur die Zahl (leer = wieder rechnen); Enter, ✓ oder ein Tipp daneben übernimmt, mit „Rückgängig“ (`hbListeSache`, `aendern`/`aendernZurueck` in `src/einkaufsliste.ts`).
- **⛔ Die Regel „von hier geht nur der Haken und Dazugeschriebenes hinaus“ gilt jetzt mit dem Zusatz: und was hier von Hand geändert wurde.** Nur Angefasstes gilt (`von`), alles andere bleibt, wie es im Heft steht, auch Dinge, die die Akte nicht kennt (`m: a: n: d:`).
- „Mandarinen für 3,99 €“ wird Mandarinen mit Preis, getippt und gesprochen (`angebot.mjs` des Klons). Klon `rezeptbuch` (Kern 0.64.0: „einmal Kartoffeln“ ist 1 Kartoffeln), neu `einkauf-teile.mjs`, `angebot.mjs`. Im Rezeptbuch einzeln weggenommene Zutaten (`einkauf.raus`, `w:`) stehen auch hier nicht mehr da (`ohneRaus`); wegnehmen kann sie nur das Rezeptbuch. **Nachziehen nur mit `--nur` und der `auswahl` aus der Pin-Datei,** sonst kommt die ganze App herein. Datenschutzerklärung Abschnitt 6: „dazuschreibt oder ändert“.
- Probe `liste-0977` 86 (GEGEN=6 → rot). Kein Gerät, nicht der echte Server.

## Sicherung beim Verlassen, nie beim Öffnen (30.12.2026, HS-GELD; Klaus: „nicht wenn ich sie öffne und arbeiten will, sondern wenn ich sie schließe“) – für 0.9.81

- **Klon `familienakte` @ `cef58af`** (2.28.152; Regeln dort in `CLAUDE.md`). Von selbst gesichert wird beim Verlassen, nach zehn Minuten ohne Eingabe oder wenn ein in dieser Sitzung fehlender Speicher eingesteckt wird (`sichernBeimVerlassen`, `sichernNachholen` in `app.js`). Beim Öffnen räumt die Akte nur angefangene Kopien auf dem Gerät weg (`kopieAufraeumen`), `kopieAuto` gibt es nicht mehr. Nach einem großen Ablegen sichert sie weiter gleich.
- **⛔ Regel: beim Verlassen zählt jede Zehntelsekunde** (Android 12 lässt den Dienst nur kurz danach zu; laut HS-NEU 1,5 s ja, 4 s nein). Vor dem Dienst darum nichts Neues einbauen, das wartet. Verweigert Android ihn, beginnt nichts: der Klon fragt über `__paSicherungsDienst` (`src/arbeit-ersatz.ts`), erst dann beginnt die Hülle ihre Aufgabe.
- **Kamera, Dateiwahl, Ordnerwahl und Tresor-Fenster sind kein Verlassen** (`sichRuhe.davor`, `androidFensterOffen` des Klons). Neue Fenster von Android, die sich vor die App legen, gehören dazu. Rahmen melden Eingaben über `sichHoeren`.
- **Eine Woche nichts gesichert und etwas geändert:** Ampel rot mit Tagen und Zahl, 20 s nach dem Öffnen steht die Meldung mit „Beheben“ da (`ampel` in `src/tresor.ts`). Vorher blieb es beim ruhigen Hinweis, wenn beim Verlassen nie eine Sicherung beginnen konnte.
- **Beträge nachrechnen:** nur noch sichere Vorschläge sind vorausgewählt (`vorgewaehlt` im Klon), die Zeile auf der Startseite zählt nur sie. „Ersparnis“, „Schuldenstand“, „offene Forderung“ sind nie sicher (`NEBENBEI` in `src/betraege.ts` als zweites Netz; `NICHT_DER_BETRAG` im Klon kennt seit 0.9.82 die meisten, „erspart“ und „offene Posten“ noch nicht).
- Probe `sicherung-weg-0981` 13 (GEGEN=1…4 → rot), `nachrechnen-0971` 26 (GEGEN=6), `leer-0980` D, H, K und `sicherung-ziel-0970` E verlassen die App jetzt (`tests/verlassen.cjs`). **Grenze:** Android gestellt, kein Gerät; wischt man die App ganz weg, bricht die Sicherung ab, die alte bleibt.

## Text ändern: Feld wie die Seite (30.12.2026, HS-GELD; Baustein von HS-WPP) – für 0.9.81

- **Baustein** `vendor/textkern/` @ Workflow PDF Pro `0916a65` (Fassung 2, DejaVu Sans dazu): Text, der als gewöhnliche Schrift hinter dem Seitenbild liegt, gilt als Textschicht, geändert wird das Bild. Schrift, Größe und Farbe am Scan gemessen, ein nicht gelesenes „€“ bleibt.
- **Bedienung der Akte** (`feldSetzen` in `dokument-text.js`, Rechnung wie in `native/pro-text-aendern.js` von Workflow PDF Pro): Größe, Grundlinie und Breite des Felds kommen aus dem Baustein (`setzen`), bis dahin bleibt die Seite zu sehen (`wartet`). „Bild bleibt“ heißt „Nur Suchtext berichtigen“ und steht hinter „Aa“; solange es an ist, sagt es die Eingabe.
- **Nicht übernommen:** der Hinweis bei Verträgen (hier bleibt das Original immer liegen, jede Änderung ist eine Fassung) und das Ausweichen der Meldung. Strg + Mausrad vergrößert schon seit 0.9.58.
- **⛔ Kein falscher Betrag:** steht direkt neben der Stelle eine gedruckte Ziffer, die nicht gelesen wurde (gedruckt 2.138,90, gelesen 2.138,9), lehnt die App ab und sagt warum; „Verkleinern“ und „Seite als Bild“ bietet sie dann nicht an (`ungelesen`). „Nur Suchtext berichtigen“ bricht ab, wenn die Seite danach anders aussähe (`sichtbar`). Beide Male bleibt die Eingabe stehen.
- Probe `text-aendern-0964` 64 (neu „feld“, „verdeckt“, „ungelesen“; GEGEN=7…10 → rot).

## Schrift in jedem Zustand lesbar (30.12.2026, HS-GELD; Gerätetest Klaus über HS-WPP) – für 0.9.81

- Zwei Knöpfe waren unlesbar: „Endgültig leeren“ stand seit 0.9.44 rot auf rot (die Textfarbe `.rot` schlug den Knopf), „+ Termin“ im Kalender wurde unter der Maus und beim Tippen hell mit weißer Schrift. Das zweite kommt aus der Familienakte (`.mk-ansichten>button:hover`) und ist dort seit 2.28.152 behoben.
- **Regel: neue Knopffarben prüft `kontrast-0981`** (33, GEGEN=1, 2 → rot): `tests/kontrast.cjs` stellt Ruhe, Maus, Fokus, gedrückt, an und aus für jeden Knopf, auch in den Rahmen, ohne etwas auszulösen.
- **Grenze:** ab Werk eingestellte Farben, Breite 1180; Dokumentansicht, „Stapel prüfen“ und Private Brain sind nicht dabei. Weiße Zeichen in hellen Farbkreisen (Portemonnaie gelb) bleiben, wie sie sind.

## Gesichert am anderen Gerät, Sicherung macht weiter (31.12.2026, HS-GELD; Klaus sichert nur am Tablet, „am Kabel gewackelt“) – für 0.9.85 (Code 175)

- **Klon `familienakte` @ `74096c2`** (2.28.160, Regeln dort in `CLAUDE.md`). Hier nur der Anschluss: `src/briefe.ts` (`sicherungszeitAus`, `dortJetzt`, eigener Merker `private-akte-…`; der Haken „mobile Daten“ aus 0.9.84 wird einmal übernommen, der der Familienakte nie angefasst), `kopie.ampel` in `src/tresor.ts`, Pillen, Einstellungen und Karte in `app.js`.
- **⛔ Regeln:** hinaus geht nur das Datum der letzten vollständigen Sicherung auf den gewählten Speicher. Ein Schaden im Tresor und fehlende Dateien bleiben rot, Pillen eingeschlossen, auch wenn das andere Gerät gesichert hat und hier gerade der Speicher fehlt (Fund HS-WPP). „Gesichert auf …“ gilt nur, solange die Briefe hier eingeschaltet sind: der Klon vergisst es beim Trennen nicht (gemeldet), das fängt `an` in `src/briefe.ts` ab; wer eine Verbindung löst, ruft danach `brLesen`.
- **Der Dienst für die Briefe** (`dienstOffen` in `src/arbeit-ersatz.ts`) folgt denselben Regeln wie im Klon: nur ein wirklich bewegter Brief verlängert die halbe Stunde. „Anhalten“ in der Mitteilung gilt, bis jemand „Jetzt abgleichen“ tippt (`hand`).
- **„Doppelte im Kalender suchen“** warnt vor Einträgen der Familienakte (bis 0.9.85 beim Bau getauscht, seit 0.9.86 sagt es der Klon selbst).
- Gezählt werden Unterlagen, auch beim einzelnen Backup (`inhaltZahl`). Alte Dateien aus einem Umzug in den Tresor betreffen die Private Akte nicht, sie hat keinen solchen Umzug.
- `besteLesung` nimmt den Laden aus einer anderen Lesung nur, wenn sich dadurch sonst nichts am Bon ändert („Visa Reisen“, „Rückgabe Shop“).
- Datenschutzerklärung Abschnitt 6: ein Satz dazu („Mit dabei sind der Name des Geräts und wann es zuletzt gesichert hat.“), von Klaus freigegeben 31.12.2026.
- Proben `gesichert-dort-0985` 22 (zwei Browser, echter Briefkasten; GEGEN=1…6 → rot), `fortsetzen-0985` 10 (GEGEN=1, 2 → rot). Kein echtes Gerät, kein echtes Kabel, nicht der echte Server.

## Video-Handbuch (01.01.2027, HS-GELD; Klaus über HS-WPP 2: „du darfst es einbauen in Privatakte“) – für 0.9.89 (Code 179)

- **Weg:** Hilfe › „Kapitel zeigen“, oder die kleine Kamera oben: Startseite, Akten, Eingang, Baum, Suche, Portemonnaie, Importieren, Tresor & Sicherung, Kalender, Dokumentansicht, Co-Pilot, Postfach (nur Android). Erster Tipp holt die Liste, zweiter das Video in ein kleines Fenster; Zurück schließt es zuerst. Ohne Tipp geht nichts ins Netz.
- **Baustein** `vendor/video/` byte-gleich aus Workflow PDF Pro (Pin von dort, nur über `node tools/video-handbuch.mjs --quelle … --stand …`, `--pruefen` in `npm test` und CI). Anschluss `video-handbuch.js`: fest stehen nur die Kennung `private-akte-erklaervideo` und die der Kapitel, Titel und Zeiten kommen aus `videos.json` der Videoseite.
- **⛔ Die Kamera nur einsetzen, wenn sie nicht schon richtig steht** (`setzen`): der Beobachter reagiert auch auf das eigene Einsetzen, sonst steht die App beim Start still. Neue Seite mit eigenem Kopf = eine Zeile in `ORTE`. `#rahmenort` wird beim Schließen ausgetauscht, darum nie ein Element merken.
- **Android** lässt den Abspieler nur über `VideoRahmen.java` aus dem Klon Private Brain in den Rahmen (geerbte MainActivity, `test-native` prüft es). In Private Brain im Rahmen steht zusätzlich dessen eigene Kamera mit dem eigenen Video.
- Datenschutzerklärung Abschnitt 6, „Erklärvideos (auf Tipp)“, von Klaus freigegeben 01.01.2027.
- **Platz (Klaus über HS-WPP 2: oben, wo Platz ist, sonst ins Menü):** `passt` misst jeden Kopf mit und ohne Kamera (höher, umgebrochen, gekürzt, hinaus, übereinander). Verdrängt sie etwas, steht derselbe Knopf mit Wort „Erklärvideo“ in ⋯, am Ende des Fensters, in der Werkzeugleiste der Dokumentansicht oder unter den Pillen des Co-Piloten; im Rahmen, der kein Menü hat, tritt zuerst die Unterzeile zurück. Nie doppelt, nie weg. **Regel: Proben zu Köpfen und Leisten auch mit breiterer Schrift fahren (`letter-spacing:.08em`), die CI und manche Geräte haben sie.** Probe `video-platz-0989` 145 (280 bis 1000 px, Schrift 100, 150 % und breit; GEGEN=1, 2 → rot).
- Probe `video-handbuch-0989` 58 (280, 360 und 1180 px, Videoseite gestellt; GEGEN=1…3 → rot), Fotos `docs/vorschau/video-handbuch-0989/`. Kein Gerät, nicht über das echte Netz.

## Web-Fassung ohne Netz: Seiten im Rahmen öffnen (01.01.2027, HS-GELD; Fund HS-WPP 2, auch in 0.9.88) – für 0.9.89 (Code 179)

- **Fehler:** ohne Netz zeigte der Browser statt Kalender, Organizer, Workflow PDF und Stapel prüfen eine leere Fehlerseite. `schluessel` in `sw.js` kürzte „…/index.html“ immer auf den Ordner, im Vorrat liegen diese Seiten unter ihrem vollen Namen. Jetzt gilt der volle Name, wenn er in `DATEIEN` steht.
- **Regel:** ohne Netz heißt in einer Probe „Server aus“, und kein `route()`: Playwright fängt damit auch Seitenaufrufe ab, am Service Worker vorbei. Die App meldet ihn nur über https an, die Probe tut es von Hand.
- Probe `offline-rahmen-0989` 9 (GEGEN=1 → 5 rot). Organizer und Workflow PDF brauchen weiter einen ersten Gebrauch mit Netz. APK und Windows haben keinen Service Worker und waren nicht betroffen.
- **CI:** „geld-3“ brauchte zuletzt 24:49 von 25 Minuten; neu „geld-4“ und „rahmen“. Neue Proben in den kürzesten Teil, nicht in den passendsten.

## Geholte Termine: im Kalender wird nur derselbe Termin geändert (01.01.2027, HS-GELD; Fund HS-NEU, auch in 0.9.88) – für 0.9.89 (Code 179)

- **Fehler bis 0.9.88, nachgestellt:** „Termine holen“ aus (oder der Termin außerhalb des Zeitraums), ein geholter Termin in der App geändert: stand im Gerätekalender unter seiner Nummer inzwischen ein anderer, wurde der überschrieben; war er dort gelöscht, entstand ein neuer.
- **Behoben im Klon `familienakte` @ `58cffc9`** (2.28.166, Zweigstand von #508; `geholtSteht` in `lib/kalender-nummern.ts`; auch einzelne Folgen einer Serie und ein im Kalender zurückgestellter Termin): geschrieben wird nur, wenn dort noch steht, was die Akte zuletzt sah. Sonst gilt die Änderung nur in der App, einmal gemeldet und auf der Karte „Kalender verbinden“ zu lesen. Hier nichts nachbauen. Ein gestelltes Plugin braucht dafür `nachsehen`. Die Familientermine des Klons sind hier aus, solange niemand `familieFuer` ruft.
- **⛔ In der Akte laufen zwei Kalender: der eigene und der von Private Brain im Rahmen** (dort bis 0.9.88 noch der Stand 2.28.104). Darum zugleich Klon `privat-brain-pro` @ `1d8d8a2` (1.0.88, Zweigstand von #235 dort: Kalender, eigenes Video-Handbuch statt des alten Films, das Paket wird dadurch rund 42 MB kleiner). **Wer den Kalender über den Klon der Familienakte nachzieht, prüft auch `klone/privat-brain-pro/assets/kalender-rahmen/HERKUNFT.json`.** Private Brain führt Termine und Verbindung unter eigenem Namen (`PrivatBrainPro:`).
- Probe `kalender-fremd-0989` 11, `NUR=brain` 10 (echte Kalender, Plugin gestellt; GEGEN=1 nur die Nummer entscheidet, 2 die Familientermine gehen auf → rot). Sie hält auch fest, dass die Familientermine hier zu bleiben. Kein Gerät.

## Gruppe der Familientermine im Heft, Ladeanzeige (01.01.2027, HS-GELD) – für 0.9.89 (Code 179)

- **`familieLesen`/`familieSetzen`** in `src/abgleich.ts` (Quelle, die Familienakte zieht nach): Ding `x:familie` im Heft des Portemonnaies. **⛔ Genau ein Feld `g`**, zwei würden beim Mischen aus zwei Gruppen eine machen. Das Heft bekommt jeder, der das Portemonnaie teilt: geschrieben wird nur nach ausdrücklichem „Ja“. Ältere Fassungen tragen das Ding unverändert weiter (mit 0.9.87 nachgestellt). In der Hülle ruft es noch niemand auf, Rechenkern und Oberfläche kommen mit dem Klon. Plan: Familienakte `docs/FAMILIENTERMINE.md`.
- **Für 0.9.90 (mit HS-NEU abgestimmt):** `familieSetzen(w, buch)` nimmt das Kennzeichen des Portemonnaies (`buchKennzeichen`), für das das „Ja“ galt, und vergleicht es unter der Sperre. **⛔ Passt es nicht, steht danach nirgends etwas, Antwort `false`**: sonst landete der Schlüssel der Gruppe nach einem Wechsel im Heft eines anderen.
- Probe `familie-heft-0989` 20 (zwei Geräte und eines mit 0.9.87, echter Briefkasten; GEGEN=1…4 → rot). Kein Gerät, nicht der echte Server.
- **Ladeanzeige des Sprachmodells** zählte über ihre Gesamtangabe („151 MB von rund 139 MB“, Fund HS-VIDEO 2): Schätzung jetzt 155 MB, und nie kleiner als das schon Geladene (`zustand` in `src/tresor.ts`).

## Geräte verbinden mit QR-Code (01.01.2027, HS-GELD; Klaus über HS-NEU: „den leichten Weg mit dem Scan machen“) – für 0.9.88 (Code 178)

- **Weg:** „Tresor & Sicherung“ › „Geräte verbinden“ (verbunden: „Gerät hinzufügen“) oder Portemonnaie › ☰ › „Mit anderen Geräten abgleichen“ › „Mit QR-Code“. Eines zeigt, das andere scannt, egal welches; wer verbunden ist, gibt. „Ohne Kamera“ führt zum Code zum Abtippen.
- **Aufteilung:** Treffpunkt, Schlüssel, Prüfzahl und QR-Erzeuger unverändert aus der Familienakte (`lib/verbinden-qr.ts`, `lib/qr/`), Ablauf der Hülle `src/verbinden.ts` (`T().verbinden`), Fenster und Kamera `verbinden-qr.js` (`#verbinden`). Im Kern des Portemonnaies `buchKennzeichen`, `zugangGeben`, `zugangNehmen` (`src/abgleich.ts`), **wörtlich gleich mit der Familienakte halten.** Server: Datei-Post ab `b3bfc79c` (`treffen.mjs`).
- **⛔ Regeln:** Im Bild steht nur ein gewürfelter Schlüssel. Übergeben wird erst, nachdem am gebenden Gerät die Zahl abgetippt (ein Versuch) und gewählt ist, was es bekommt; am nehmenden wird die Zahl noch einmal bestätigt. Nichts ist vorgewählt. In eine andere App (Familienakte) gehen nie Briefe, und von dort nimmt das Gerät keine an (Abbruch vor „Ja“); an beiden Enden steht „Dann sehen beide Apps dieselben Buchungen“. Hat ein drittes Gerät schon einen Code für die Briefe, das gebende aber nicht, gibt es „alles“ dort nicht: sonst entstünde ein zweiter. Sind beide verbunden, aber nicht miteinander, wird nie etwas ersetzt. Der Co-Pilot liest das Fenster nie.
- **Klon `familienakte` @ `7e325a9`** (2.28.164, Zweigstand von #506, Baum gleich deren main `eab0c538`); Pin beim nächsten Nachzug auf main.
- Der Code der Briefe geht nur bei „Mein Gerät: alles“ hinüber, verschlossen für dieses eine Gerät. Ohne QR-Code gilt weiter: er wird nie übertragen.
- **Steuermappe zum Jahreswechsel** (Familienakte 2.28.163): seit dem 1. Januar stand das vorletzte Jahr nicht mehr zur Wahl, wenn dort nur Vorschläge warteten. `steuerJahre` des Klons braucht jetzt auch die Vorschläge (`steuerOffen`); ohne sie bräche die Mappe ab. Die Vorschläge lesen den Text jeder Unterlage, darum einmal je Bestand und Situation (`offeneVon`). Probe `steuermappe` 19.
- **Kamerafotos räumt die App jetzt weg** (eigener Fund, Android): Fotos aus „Foto machen“ (Bons, Scans, Ausweise) blieben bis 0.9.87 für immer im Bilderordner der App, Kopien zum Teilen im Zwischenspeicher. Der Aufräumer der Familienakte läuft jetzt einmal je Start (`AkteZwischenkopien.java`), entfernt wird, was älter als ein Tag ist. Java nur in der CI geprüft.
- **Lebenszeichen:** jedes Gerät schreibt höchstens einmal am Tag den Tag ins Heft (`da` am `g:`-Ding, `runde`), damit ein Gerät, an dem nur gelesen wird, den anderen nicht als altes gilt. Ältere Fassungen schreiben keines: Stille allein ist kein Beweis.
- Datenschutzerklärung Abschnitt 6: drei Ergänzungen (Verbinden mit QR-Code, wann der Code übertragen wird, Tag des letzten Abgleichs; dazu „Kennzeichen … und des Codes“ und die Adresse eines eigenen Servers), von Klaus freigegeben 01.01.2027.
- Probe `verbinden-qr-0988` 54 (fünf Browser, Bild wirklich vom Schirm gelesen, echter Briefkasten; GEGEN=1…7 → rot), Fotos `docs/vorschau/verbinden-qr-0988/`. Kamera unter Android und Windows, echtes Gerät und echter Server ungeprüft.

## Gerätetest 0.9.86 (Klaus 01.01.2027, über HS-NEU): Termin nicht im Tablet-Kalender, Briefe-Karte, Sprachmodell lädt nicht – für 0.9.87 (Code 177)

- **Termine hinaus:** „Termin dazu“ an einer Unterlage, Termine der KI und Fristen aus „Stapel prüfen“ gingen nie in den verbundenen Kalender, `kalenderEintragen` fehlte. **⛔ Regel: wer in der Hülle einen Termin anlegt, gibt `kalenderEintragen: insKalender()` mit** (`src/tresor.ts`) und meldet `privateakte:termin-neu`, dann liest die Glocke neu und schreibt ihn hinaus.
- Ein Termin von vor dem Verbinden geht nicht von selbst hinaus (Karte: „offen, noch nicht gewählt“); die Meldung nach „Abgleichen“ sagt es und nennt „Einmal alle offenen eintragen“. **Regel: wer einen Termin anlegen lässt, sagt vorher, wohin er noch geht** („Geht auch in: …“, `T().kalender.ziel()`; „Privat“ bleibt in der App, auch bei „Einmal alle offenen eintragen“), der Titel ist oft der Name des Briefs. Nachrichten des Stapels lassen die Glocke neu lesen. Erlaubt Android den Kalender nicht, steht oben „Erlauben“ (Klon 2.28.162).
- **Briefe-Karte** (Klaus: „Der Haken lässt sich nicht setzen … selbst mit dem größten Geschick nicht“): ohne Code nahm das Kästchen den Haken gleich wieder weg, ein zweiter Tipp warf den angezeigten Code weg. **⛔ Regel: ein Kästchen steht nur da, wo es wirklich schaltet.** Ohne Code steht dort „Einschalten“, das gleich den neuen Code zeigt, oder die Eingabe, wenn ein anderes Gerät schon einen hat (`codeBei`).
  Ein gezeigter Code bleibt bis zum Einschalten derselbe (`br.neu`), auch nach „Abbrechen“. Die Karte zeichnet sich nur neu, wenn sich etwas geändert hat. Verbunden, aber aus → „Ausgeschaltet: …“. „Einschalten“ fragt erst das Portemonnaie: hat ein anderes Gerät schon einen Code, kommt gleich das Feld „Code von „…““, nie ein zweiter Code; vor „Aufgeschrieben, einschalten“ fragt die Karte noch einmal (Fund HS-WPP: sonst tauschten zwei Geräte ihre Codes und nichts kam an). Gibt es trotzdem zwei, gilt der, den die meisten Geräte haben (sonst der mit dem kleinsten Kennzeichen), und **eingegeben wird nur an einem Gerät** (`codeHier`), das andere sagt „Gib dort den Code von hier ein“; so lange steht nichts Grünes da. Hat noch ein Gerät denselben Code, ist es nur ein leiser Satz und Grün bleibt (`andererLeise`), mit „Das ist nicht mein Gerät“. Ist der alte Code niemandem mehr bekannt, geht „Code unbekannt? Neuen geben“, ohne wieder nach dem alten zu fragen (`br.trotz`). Antwortet der Server nicht, fragt die Karte erst, ob es schon einen Code gibt. Probe `codes-gleich-0984` 25.
- **⛔ Die Verbindung bleibt „wie eine Karte“** (Klaus 01.01.2027): nach dem Schließen und nach jedem Update bleiben Verbindung, Haken und Code. Probe `bleibt-verbunden-0987` 9 (echte 0.9.86 → neue Fassung, zwei Geräte, echter Briefkasten; GEGEN=1 → rot); wer Namen oder Aufbau der Datenbanken `PrivateAkteServer1`/`PrivateAkteAbgleich1` ändert, muss den alten Stand mitnehmen.
- **⛔ Die Glocke und der Kalender-Rahmen werden nie neu geladen, nur neu lesen gelassen** (`glockeLesen`, Nachricht `pa-neu-lesen`): sie schreiben in den verbundenen Kalender; ein Neuladen mitten im Schreiben legte denselben Termin noch einmal an. Beim Schließen wartet die Hülle auf laufendes Schreiben (`paFertig` in `src/kalender-seite.tsx`, höchstens 2 s).
- **Treffer sortieren** (Klaus 01.01.2027: „einfach nur draufklicken … nach Datum sortieren oder nach Name“): ↑↓ neben der Zahl der Treffer (`tSort`, `tsLeiste`), ab zwei Treffern; jede neue Suche beginnt mit den besten. Die Marke „echt“ an den Treffern ist weg, am Handy spart das je Treffer eine Zeile. Probe `treffer-sortieren-0987` 22 (GEGEN=1 → rot).
- **„✓ Verbindung zum Server steht · heute um 8:54“** (Klaus 01.01.2027) in der Briefe-Karte und im Portemonnaie (`serverDa`, `serverSteht`, `brServer` in `app.js`). **⛔ Regel: grün nur, wenn der Server in den letzten fünf Minuten wirklich geantwortet hat**; das Öffnen der Karte fragt selbst nach (`brFragen`), sonst „Der Server wird gefragt …“ oder „Keine Verbindung zum Server. Zuletzt …“. Die Auskunft kommt aus dem Abgleich des Portemonnaies, der jede Minute läuft.
- **Sprachmodell:** `bedGrund` nennt den wahren Grund (Server lehnt ab, nicht zu erreichen, kein Internet, zu wenig Platz). Ursache: ein unterbrochenes Laden bekam danach immer 416 und gelang nie wieder; behoben im Klon 2.28.162, Angefangenes wird fertig geladen.
- Proben `kalender-hinaus-0987` 20 (gestelltes Plugin; GEGEN=1, 2 → rot), `bedeutung-laden-0987` 9 (GEGEN=1 → rot), `briefe-0983` 49 (GEGEN=1…8 → rot), `ohne-buchung-0987` 9 (frisch verbunden, nichts gebucht, kein Neustart, drittes Gerät mit eigenem Code; GEGEN=1, 2 → rot). Kein Gerät.
- **Proben am Monatsanfang:** `probe.cjs` legte Umsätze auf den 2. bis 12. des Monats, am 1. lag das in der Zukunft und war rot; kein Fehler der App. Tage in Proben nie nach „heute“ legen.

## Große Schrift am schmalen Handy, Gesamtprobe in der CI (31.12.2026, HS-GELD; Funde HS-WPP) – für 0.9.87

- Ab 125 % bei 360 px: der Monat steht im Kalender in eigener Zeile (`data-schrift-gross` aus `rahmen/schrift.js`, ab 115 %), die Werkzeugleiste der Dokumentansicht wächst mit, der Kopf des Co-Piloten bleibt im Fenster, „Akte leeren“ rollt nicht mehr quer. Ab Werk (100 %) ist alles wie in 0.9.86. Probe `schrift-0986` Teil F (GEGEN=5 → rot).
- `tests/probe.cjs` läuft jetzt in der CI (Job `gesamt`, Handy und Monitor), an der Web-Fassung: im Paket der Apps fragt die Akte beim Zurückgehen nach einem Backup, dafür ist die Probe nicht geschrieben.
- Mit breiter Schrift (CI, manche Geräte): im Eingang rutschte am Handy „Stapel prüfen“ in eine zweite Zeile, im Kopf des Co-Piloten lag × 1 px außerhalb; beides behoben. **Regel: Kopfzeilen am Handy auch mit „DejaVu Sans“ prüfen**, sie ist hier die breiteste.
- Gegenprobe `copilot-lage` 1 griff seit 0.9.56 nicht mehr (Zeile im Code geändert), berichtigt und in der CI.
- **Klon `familienakte` @ `c3b3c96`** (2.28.163, Zweigstand von #505); nach dem Zusammenführen dort auf main ziehen. **Jede App nennt sich im Kalendereintrag selbst** („Aus der Privaten Akte“, hinter dem alten Satz): Termine der Familienakte und von Private Brain holt die Akte jetzt auch. Die Einträge der Akte werden dafür nach dem Update einmal neu geschrieben, Titel und Zeit bleiben. Die Sätze nie ändern.

## Schriftgröße „A··A“, Kalender über die volle Breite (31.12.2026, HS-GELD; Klaus über HS-NEU: „Schrift ist viel zu groß … keine Möglichkeit, die anzupassen“, „waagerecht, so wie bei Familienakte“) – für 0.9.86 (Code 176)

- **Ursache der großen Schrift (am Code):** die geerbte MainActivity stellt beim Start 100 ein, unsere zog danach bei jedem Drehen, Klappen oder am Monitor die Systemschrift nach (`setTextZoom`). Jetzt bleibt es bei 100 wie in Private Brain und Familienakte; größer und kleiner macht der Mensch in der App. Die Systemschrift von Android wirkt damit nicht mehr.
- **„A··A“** (`fSchrift` in `app.js`): im Kopf, im Menü ⋯, in den Einstellungen und in der Leiste des Kalenders. Setzen und merken tut der gemeinsame Baustein `native/pro-bedienung.js` (byte-gleich aus dem Klon Private Brain Pro, `npm run bau`, `bau:pruefen`; Merker `pro_schrift_v1`, derselbe wie dort). Kalender und „Stapel prüfen“ ziehen über `rahmen/schrift.js` mit, auch offen. Organizer und Workflow PDF haben ihre eigene Schriftgröße.
- **⛔ Regel: Schriften in den Stilen der Akte stehen in rem, nie in px** (Zeichen am Knopf `.laa` ausgenommen; die Probe sucht danach). Höhen, in denen Text steht, wachsen mit (`max(64px,4rem)`), sonst ist die zweite Zeile halb abgeschnitten.
- **Kalender:** Notizen, Tagebuch, Kalender verbinden und Papierkorb untereinander über die volle Breite, zugeklappt je 46 px; bis 0.9.85 standen drei Spalten nebeneinander (Klaus 03.12.2026, damit überholt). „Kalender verbinden“ ist die Karte des Klons ohne zweiten Kasten darum. Im Vollbild bleiben die geschlossenen als Leiste unten, ein offener nimmt die ganze Breite.
- Ist ein Abschnitt offen, rechnet die Terminliste nur mit den geschlossenen Zeilen (`.pa-offen`), sonst schrumpfte sie auf zweieinhalb Einträge.
- **Klon `familienakte` @ `4530dab`** (2.28.161): der Abgleich der Briefe fragt vor jedem Teil einer Datei nach dem Netz und hält ohne WLAN an; „Alles hingelegt, das andere Gerät holt es noch.“ (`liegt`) statt zu früh „Abgeglichen“; „gesichert dort“ endet auch nach dem Trennen. Die zweite Frage bei „Doppelte im Kalender suchen“ nennt die Familienakte jetzt von selbst (`kalenderAppSetzen`), der Tausch beim Bau ist heraus. Probe `briefe-0983` (GEGEN=6 → rot).
- Probe `schrift-0986` 76 (360, 1000, 2000 px, 85/100/150 %; GEGEN=1…4 → rot), vier Fotos `docs/vorschau/schrift-0986/` (PR nur mit Squash zusammenführen, die großen Fotos liegen in einem Zwischenstand). **Kein echtes Gerät**, das Verhalten von Android nur am Code gelesen. Grenze: am Handy bei 150 % kürzt der Kalender den Monatsnamen („Dez…“).

## „Ist das gespeichert?“ beantwortet die App (02.01.2027, HS-GELD; Messung HS-WPP 2) – für 0.9.91 (Code 181)

- **Bis 0.9.90** stand im Störfall „Es ist nicht sicher, ob das gespeichert wurde. Bitte sieh nach …“, das Portemonnaie zeigte aber weiter den alten Stand: wer nachsah, trug die Buchung noch einmal ein.
- **Jetzt** (`src/nachsehen.ts`) sieht die Hülle selbst nach: steht es da, läuft alles weiter wie sonst; steht es nicht da, versucht sie es noch einmal. Geht es nach rund 16 Sekunden noch nicht, bleibt im Portemonnaie eine Meldung stehen, und sobald es geht, kommt „Steht schon drin.“ oder „Wurde nicht gespeichert.“ (`hbUngewiss`).
- **⛔ Die Hülle schreibt das Verzeichnis nur über `src/nachsehen.ts`, nie direkt über `akteNachAbgleichSchreiben` des Klons.** Solange es ungewiss ist, wird nichts wiederholt.
- **⛔ Wiedererkannt wird das eigene Schreiben nur an seiner vorher vergebenen Kennung** (Fund HS-WPP 2: an Platz, Uhrzeit und Wortlaut der Protokollzeile erkannt, galt es nach einem Abgleich dazwischen als nicht gespeichert und wurde doppelt angelegt). Der Kern nimmt sie als letzte Angabe von `akteNachAbgleichSchreiben`; fehlt sie dort, bricht der Bau ab.
- **Ein zweiter Tipp auf denselben Knopf oder dasselbe Formular im Portemonnaie gilt erst, wenn der erste gespeichert ist** (`hbWoher`, `hbLaeuft` in `hbTun`). Wer dort neu schreibt, geht durch `hbTun`.
- **⛔ Beim Nachsehen ist ein älterer Stand keine Antwort** (kommt das Verzeichnis genau zwischen zwei Blicken wieder, liest der Kern kurz eine leere Akte; nachgestellt: doppelte Buchung). Der Knopf für die Sperre wird an der Wurzel gemerkt (`hbTipp`), nie aus `window.event`: das ist im Schattenbaum der Familienakte leer.
- Probe `verzeichnis-kurz-weg-0990` 21 (GEGEN=1…7 → rot). Kein Gerät.

## Familientermine (02.01.2027, HS-GELD; Klaus 01.01.2027 über HS-NEU: „bau es mit dem Haken Familie“, „dass meine Familie auch sieht, welchen Termin ich gerade abgemacht habe und den sozusagen bestätigt“) – für 0.9.91 (Code 181)

- **Alles Rechnende und Gezeigte kommt aus dem Klon der Familienakte** (Regeln: `klone/familienakte/docs/FAMILIENTERMINE.md`, zuerst lesen). Hier nur der Anschluss: `src/familie.ts` (Gruppe in der Datenbank `PrivateAkteFamilie1`, Runde, Übergabe per QR-Code), `src/familie-rahmen.ts` (der Kalender läuft im Rahmen und fragt die Hülle: `pa-familie-jetzt`, `pa-geraete-verbinden`, zurück `pa-familie-neu`), `src/server-namen.ts` (Namen der eigenen Ablage, für Hülle und Kalender-Bündel dieselben).
- **Weg:** am Termin Haken „Familie“; beim ersten Mal Name und die Frage, ob alle mit demselben Portemonnaie es sehen (nichts vorgewählt). Andere dazu: „Geräte verbinden“ › „Nur Familientermine“, dann gehen weder Portemonnaie noch Briefe mit. Ohne irgendeine Verbindung führt der Haken zu „Geräte verbinden“.
- **⛔ Regeln:** hinaus geht ein Termin nur mit Haken, ein privater nie. Kein Gerät wechselt von selbst die Gruppe. Reihenfolge jeder Runde (`runde`): Zettel der Gruppe holen, eigener Abgleich ganz, dann erst der eigene Zettel. `x:familie` nur nach „Ja“ und nur ins genannte Portemonnaie. „Akte leeren“ mit dem Haken Termine vergisst die Gruppe auf diesem Gerät. Die Merker gehen nie ins Backup.
- Der Hilfetext des Klons nennt „Tresor & Backup“; `familieWort` in `tools/bau.mjs` macht daraus „Tresor & Sicherung“ und bricht ab, wenn die Stelle fehlt. Private Brain im Rahmen hat keine Familientermine.
- Datenschutzerklärung (Abschnitt 3, 6, „Kurz gesagt“) ergänzt. Klaus 29.12.2026 in der Sitzung von HS-NEU: „Datenschutztexte sind genehmigt … Jede Hauptsitzung darf ihren Datenschutztext allein sich akzeptieren.“ Darum wird dafür nicht mehr gefragt; er muss nur stimmen.
- **⛔ Zurückgenommen heißt leer** (Fund HS-WPP 2, 02.01.2027: Titel, Zeit und der Satz dazu gingen weiter hinaus und lagen auf allen Geräten, auch bei später Dazugekommenen): es bleiben Kennung, Nummer und das Jahr. Gelöst im Kern (`leer`, `geleert`), hier nichts nachbauen. Geprüft wird, was in der Datenbank der Gruppe wirklich liegt, nicht die Anzeige.
- **Klon `familienakte` @ `a4dc7cc`** (2.28.168, Zweigstand von deren #511) und **Klon `privat-brain-pro` @ `3726ed5`** (1.0.89, Zweigstand von #238 dort, Kalender aus dem Stand 3ed4b11, seither nur Portemonnaie und Datenschutzseite geändert); alle drei gehen zusammen hinaus. Trägt die App im Kalender des Geräts ihren Eintrag neben eine Kopie ein, sagt sie es als Hinweis, nicht als Fehler. **„Doppelte im Kalender suchen“ ist EINE Liste zum Ankreuzen**, nichts vorgewählt, vor dem Entfernen wird jeder Eintrag noch einmal gelesen. ⛔ Nie mehrere Rückfragen nacheinander, wenn eine löscht: der Doppeltipp trifft die nächste. Probe `kalender-doppelte-0991` 9 (GEGEN=1, 2 → rot), Foto `docs/vorschau/kalender-doppelte-0991/`.
- Nutzt ein Mensch beide Apps, steht sein Termin aus der anderen als „von dir“ da, mit den Antworten, nur zum Lesen (Fund der gemeinsamen Probe, im Kern gelöst).
- Haben beide Geräte schon eine Gruppe, gibt das Gerät, das den QR-Code zeigt; das andere liest vor dem „Ja, wechseln“, was das heißt.
- Probe `familientermine-0991` 43 (sechs Browser, echter Briefkasten, alles über die Oberfläche; Teil b: „Ja“ fürs ganze Portemonnaie, Wechsel der Gruppe, nachträglich privat, „Akte leeren“; GEGEN=1…4 → rot), Fotos `docs/vorschau/familientermine-0991/`. Kein Gerät, nicht der echte Server.
- **Mit der echten Familienakte zusammen:** `tests/beide-akten-0991.cjs`, von Hand (Anleitung im Kopf der Datei, die Familienakte muss gebaut sein), beide Apps an einem Briefkasten: QR-Code, Termin, Antwort, Ändern, Zurücknehmen in beide Richtungen, später Dazugekommene (23 grün am 02.01.2027). Bei jeder Änderung am Kern der Familientermine noch einmal laufen lassen.

## Umsätze aus Bildschirmfotos der Bank-App (02.01.2027, HS-GELD; Klaus 24.12.2026: Einnahmen und Ausgaben des Monats als Bildschirmfoto, „Texterkennung drüber laufen lassen“) – für 0.9.92 (Code 182)

- **Weg:** Portemonnaie › ☰ › Konto › „Kontoauszug oder Bildschirmfoto“, mehrere Bilder auf einmal. Je Umsatz eine Zeile zum Ansehen und Ändern (Name, +/−, Betrag, Tag wo er fehlt), gebucht wird erst mit „Übernehmen“, mit „Rückgängig“. Gelesen auf dem Gerät, die Bilder kommen nicht in die Akte.
- **Aufteilung:** `src/haushalt/schirm.ts` rechnet (Tag als Überschrift oder unter dem Namen, Tagessummen, „Vorgemerkt“, überlappende Bilder), `schirmWorte` in `src/text-lesen.ts` liest jedes Bild zweimal (die rechte Spalte noch einmal größer), `fotosUebernehmen` in `src/haushalt.ts` schreibt.
- **⛔ Regeln:** Es gibt keinen Endsaldo zum Gegenrechnen, darum ist alles ein Vorschlag. Sagen zwei Lesungen Verschiedenes, fehlt ein Vorzeichen oder der Tag, ist die Zeile gelb mit Grund; ein Name ohne lesbaren Betrag bleibt als leere Zeile stehen, nie still weg. Noch nicht Gebuchtes ist ab Werk nicht angehakt.
  Übernommenes ist **vorgemerkt**, kein Auszug: ein späterer Kontoauszug hängt sich daran. Dasselbe Bild noch einmal bringt nichts doppelt (`fotoTag` merkt den Tag der Bank an einem schon eingetragenen Einkauf). Zwei gleiche Einkäufe auf einem Bild bleiben zwei.
- Gemessen an selbst gezeichneten Bank-Apps (vier Bauarten, hell und dunkel): 86 von 88 Beträgen richtig, die anderen gelb, still falsch keiner; rund 1 bis 3 s je Bild hier. **Keine echte Bank-App, kein Gerät.**
- **Ein Tag daneben** (Durchsicht HS-WPP 2): gleicher Betrag bis vier Tage neben etwas aus dem Auszug oder vom Foto → die App fragt, in beiden Reihenfolgen, nie still doppelt. Von zwei gleich langen Nähten gilt die, an der keine Zeile wegfällt.
- Probe `bildschirmfoto-0992` 26 (GEGEN=1…5 → rot), Fotos `docs/vorschau/bildschirmfoto-0992/`.

## Kontoauszug: das Minus hinter der Zahl, „Auszüge nachrechnen“ (02.01.2027, HS-GELD; Fund von Klaus) – für 0.9.92

- **Ursachen, nachgestellt:** (1) „500,00- 1.700,00“: das Minus bekam der Kontostand daneben (Leser in BookLedgerPro, dort behoben, PR #546). (2) PDFs kamen ohne Zeilen beim Leser an, viele ergaben gar keine Umsätze. (3) Die Texterkennung warf einen einzeln stehenden Strich weg. (4) In Tabellen fiel eine Zeile mit langem Strich still heraus. (5) Der Klon stand noch auf dem Leser vom 09.12.
- **Jetzt:** `auszugText` (`src/text-lesen.ts`, Rechnung `src/haushalt/auszug-zeilen.ts`) gibt Zeilen und Spalten mit allen Zeichen, auch bei Scans; geht die Rechnung so nicht auf, gilt von drei Lesarten die beste (`auszugPdf`). Gelb mit kurzem Grund, was nicht sicher ist; passen zwei Kontostände, fragt die App.
- **„Auszüge nachrechnen“** (☰ › Konto, nur wenn es eingelesene Auszüge gibt): liest jeden gespeicherten Auszug neu und zeigt bisher → neu. **⛔ Regeln:** angehakt nur, wenn der Auszug jetzt genau aufgeht und vorher nicht; geändert werden nur Richtung und Betrag vorhandener Umsätze, nie entsteht etwas Neues; der Schlüssel zieht mit (`auszugBerichtigen`), sonst käme derselbe Umsatz beim nächsten Einlesen doppelt; Umbuchungen mit zwei Hälften bleiben unberührt; ein Rückgängig für alles. Passt dadurch ein Bon, wird gefragt. Schon übergebene Monate nennt die Meldung.
- **Denselben Auszug noch einmal einlesen** geht jetzt (bis 0.9.91 „Mögliche Dublette“): **⛔ was aus derselben Datei schon gebucht ist, ist da, auch wenn es früher falsch gelesen, umbenannt oder von Hand berichtigt wurde** (`auszugVergleichen`, nicht der Schlüssel); weicht es ab, verweist die Meldung auf „Auszüge nachrechnen“. Fehlendes kommt dazu. **Grenze:** kommt dieselbe Auszugszeit aus einer anderen Datei, zählt wie bisher der Schlüssel.
- Fehlt beiden Kontoständen das Minus und geht es nur so auf (`saldoHergeleitet`), ist jede Zeile gelb, und „Nachrechnen“ hakt nichts an.
- Klon `bookledger` @ `f4d400d9` (Zweig `claude/auszug-minus`), neu `saldoRechnung.js`. **Nachziehen nur mit `--nur` und der `auswahl` aus der Pin-Datei.**
- Probe `auszug-minus-0992` 30 (PDF in acht Bauarten, Scan, Nachrechnen, noch einmal Einlesen; GEGEN=1…7 → rot), Fotos `docs/vorschau/auszug-minus-0992/`. Erfundene Auszüge, kein Gerät, kein echter Auszug.

## Wie oft die App von selbst sichert, und „Akte leeren“ (02.01.2027, HS-GELD; Klaus: wählbar, ab Werk alle 3 Tage) – für 0.9.92

- **Weg:** „Tresor & Sicherung“ › „Von selbst sichern“: jeden Tag · alle 3 Tage (Vorgabe, auch für schon Eingerichtete) · einmal pro Woche · einmal im Monat · nur von Hand. Gilt je Gerät. Regeln und Wörter unverändert aus der Familienakte 2.28.169 (`ABSTAENDE`, `rotNachTagen`, `gleichSichern` in `lib/zweiter-ort.ts` des Klons), hier nur `kopie.abstaende/abstandSetzen/naechste/gleich` in `src/tresor.ts` und `abstandZeile` in `app.js`.
- **⛔ Regeln:** „nur von Hand“ beginnt nie etwas von selbst, auch nicht bei 20 neuen, beim Einstecken oder nach zehn Minuten Ruhe, und die App verspricht dann kein Nachholen. Rot nach 7, 7, 14 und 45 Tagen; von Hand wird das Alter allein nie rot, nach 30 Tagen erinnern ein ruhiger Satz und die Pille „Backup“. Nie wieder eine feste Zahl Tage in der Hülle, immer `rotNachTagen`. Erst neu schreiben und prüfen, dann alt löschen (Probe H sieht dabei zu).
- **„Akte leeren“ nimmt die eigenen Familientermine zuerst bei den anderen zurück** (`familie.allesZurueck`), sonst stünden sie dort für immer. **⛔ Ohne Verbindung fragt die App vor dem Leeren und nennt die Zahl;** bei „Nein“ ist nichts geleert. Solange geleert wird, läuft keine Runde (`br.leert`).
- **Abrechnungsmonat** (Klaus: Gehaltsabrechnungen trugen alle dasselbe alte Datum): neu Abgelegtes und der Organizer im Rahmen nehmen den Monat der Abrechnung, nie Eintritt oder Geburt. 
- **„Erkennung nachprüfen“** (schon falsch Abgelegtes): Briefe, die als Gehaltsabrechnung daliegen und keine sind (Bankbriefe zu einem Darlehen), und Abrechnungen mit falschem Datum in einer Liste; einmal nach dem Update eine Zeile auf der Startseite, sonst im Fenster „Beträge nachrechnen“ unten. Regeln und Schreiben aus der Familienakte 2.28.169, hier der Anschluss (`src/erkennung.ts`, `fErkennung`). **⛔ Nur Angehaktes, von Hand Gesetztes kommt nicht vor, auch keine Mappe, in die es jemand selbst gelegt hat (Herkunft „Private Akte“); keine Datei wird verschoben oder umbenannt.** Im Datei-Organizer Bestätigtes steht da, aber nie angehakt. „Rückgängig“ geht auch später, unten in der Liste (aus dem Protokoll). Probe `erkennung-0992` 10 (GEGEN=1…4 → rot). Nur erfundene Briefe.
- **Klone** `familienakte` @ `64dcbe0e` (2.28.169), `datei-organizer` @ `04f5b872` (0.4.69), `workflow-pdf` @ `7ad9ddbb` (Kern 1.2.28, main; keine neuen Adressen nach draußen, „Impressum & Datenschutz“ steht dort jetzt in den Einstellungen).
- Probe `abstand-0992` 23 (GEGEN=1…4 → rot), `familientermine-0991` 45 (bei Emil ist Doras Termin nach dem Leeren weg), `sicherung-weg-0981` stellt auf „jeden Tag“. Fotos `docs/vorschau/abstand-0992/`. Kein Gerät.

## Video-Handbuch Fassung 3 (02.01.2027, HS-GELD; Baustein von HS-WPP 2) – für 0.9.92

- Ein Tipp auf die Kamera spielt sofort das wichtigste Kapitel der Seite (das erste der Liste in `video-handbuch.js`), alle Kapitel stehen im Fenster. Baustein `vendor/video/` @ Workflow PDF Pro `e8bf1fda`, byte-gleich. Datenschutzsatz angepasst (kein zweiter Tipp mehr).
- **⛔ Am Handy darf das Fenster nie auf dem × dessen liegen, woraus es kam** (Fund hier, im Baustein behoben: es steht unter der Zeile mit der Kamera). Nur beim Co-Piloten reicht das nicht, dort rückt es die Akte (`platz` in `video-handbuch.js`, `data-pa-video` in `app.css`). Probe `video-handbuch-0989` 58 prüft es an jedem Ort.

## 0.9.91 (02.01.2027, HS-GELD) – Fassung 0.9.91 (Code 181), PR #320, **veröffentlicht 02.01.2027** Android und Windows, ausgelöst von HS-WPP 2, Nachweis `docs/VEROEFFENTLICHUNG-0.9.91.md`, nicht erneut ausgeben; nächste 0.9.92 – Code 182. Alles, was „für 0.9.91“ heißt, ist damit draußen.

## 0.9.90 (02.01.2027, HS-GELD) – Fassung 0.9.90 (Code 180), PR #318, **veröffentlicht 02.01.2027** Android und Windows, ausgelöst von HS-WPP 2, Nachweis `docs/VEROEFFENTLICHUNG-0.9.90.md`, nicht erneut ausgeben; nächste 0.9.91 – Code 181. Alles, was „für 0.9.90“ heißt, ist damit draußen.

## Das Verzeichnis ist einen Augenblick nicht zu lesen (02.01.2027, HS-GELD) – für 0.9.90 (Code 180)

- **Fehler bis 0.9.89, gezielt nachgestellt (auch an der ausgelieferten Datei):** schreibt ein anderes Fenster (Kalender, Glocke) auf einem langsamen Gerät gerade das Verzeichnis, brachen das erste Verbinden und Einträge im Portemonnaie mit „Das Verzeichnis der Akte lässt sich gerade nicht lesen“ ab. Geändert wurde dabei nichts.
- **Jetzt** wartet `registerErneut` auch darauf (`fehltGerade`, höchstens `FEHLT_MAL` Wiederholungen, gut zehn Sekunden). **⛔ Steht fest, dass wirklich etwas fehlt (`rettungLage` „offen“), wird nicht gewartet;** nie in diesem Zustand ein neues Verzeichnis beginnen. Nur lesen im Abgleich: `akteLesen` in `src/haushalt.ts`.
- **⛔ Gespeichertes nie zweimal (Fund HS-WPP 2, 02.01.2027):** scheiterte nur das Nachlesen nach dem Speichern, wiederholte `registerErneut` den Vorgang, und dieselbe Buchung stand zweimal da; bei einer neuen Unterlage wurde die Datei gelöscht, obwohl sie schon im Verzeichnis stand. Behoben im Kern der Familienakte (`dochGespeichert`): er sieht nach, ob es angekommen ist. Ist das nicht zu klären, sagt die App es und wiederholt nichts. In der Hülle steht dafür nichts Eigenes; **was nach dem eigenen Schreiben noch liest, darf nie unter `registerErneut` stehen.**
- Probe `verzeichnis-kurz-weg-0990` (GEGEN=1…3 → rot). Kein Gerät.
- **Klon `familienakte` @ `bb4112b`** (2.28.167, Zweigstand von deren #510). Kalender des Geräts: kopiert jemand einen Eintrag der Akte, wandert ihre Kennung mit; die App überschreibt eine Kopie nicht mehr, sondern trägt ihren eigenen daneben ein und sagt es.

## 0.9.89 (02.01.2027, HS-GELD) – Fassung 0.9.89 (Code 179), PR #316, **veröffentlicht 02.01.2027** Android und Windows, ausgelöst von HS-WPP 2, Nachweis `docs/VEROEFFENTLICHUNG-0.9.89.md`, nicht erneut ausgeben; nächste 0.9.90 – Code 180. Alles, was „für 0.9.89“ heißt, ist damit draußen.

- **Regel für Proben (02.01.2027):** Die App gleicht rund sechs Sekunden nach dem Öffnen und danach jede Minute von selbst ab. Wer einen Zwischenstand prüft, wartet das Ende der laufenden Runde ab oder lässt den Briefkasten schweigen (`S.aus`), zählt Anfragen je Gerät und sieht nie nur einmal hin. Drei Proben waren deshalb in der CI rot, die App war jedes Mal richtig.

## 0.9.88 (01.01.2027, HS-GELD) – Fassung 0.9.88 (Code 178), PR #314, **veröffentlicht 01.01.2027** Android und Windows, ausgelöst von HS-WPP, Nachweis `docs/VEROEFFENTLICHUNG-0.9.88.md`, nicht erneut ausgeben; nächste 0.9.89 – Code 179. Alles, was „für 0.9.88“ heißt, ist damit draußen.

## 0.9.87 (01.01.2027, HS-GELD) – Fassung 0.9.87 (Code 177), PR #313, **veröffentlicht 01.01.2027** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.87.md`, nicht erneut ausgeben; nächste 0.9.88 – Code 178. Alles, was „für 0.9.87“ heißt, ist damit draußen.

## 0.9.86 (31.12.2026, HS-GELD) – Fassung 0.9.86 (Code 176), PR #312, **veröffentlicht 31.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.86.md`, nicht erneut ausgeben; nächste 0.9.87 – Code 177. Alles, was „für 0.9.86“ heißt, ist damit draußen.

## 0.9.85 (31.12.2026, HS-GELD) – Fassung 0.9.85 (Code 175), PR #311, **veröffentlicht 31.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.85.md`, nicht erneut ausgeben; nächste 0.9.86 – Code 176. Alles, was „für 0.9.85“ heißt, ist damit draußen.

## 0.9.84 (31.12.2026, HS-GELD) – Fassung 0.9.84 (Code 174), PR #310, **veröffentlicht 31.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.84.md`, nicht erneut ausgeben; nächste 0.9.85 – Code 175. Alles, was „für 0.9.84“ heißt, ist damit draußen.

## 0.9.83 (30.12.2026, HS-GELD) – Fassung 0.9.83 (Code 173), PR #309, **veröffentlicht 30.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.83.md`, nicht erneut ausgeben; nächste 0.9.84 – Code 174. Alles, was „für 0.9.83“ heißt, ist damit draußen.

## 0.9.82 (30.12.2026, HS-GELD) – Fassung 0.9.82 (Code 172), PR #308, **veröffentlicht 30.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.82.md`, nicht erneut ausgeben; nächste 0.9.83 – Code 173. Alles, was „für 0.9.82“ heißt, ist damit draußen.

## 0.9.81 (30.12.2026, HS-GELD) – Fassung 0.9.81 (Code 171), PR #305, **veröffentlicht 30.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.81.md`, nicht erneut ausgeben; nächste 0.9.82 – Code 172. Alles, was „für 0.9.81“ heißt, ist damit draußen.

## 0.9.80 (30.12.2026, HS-GELD und HS-NEU) – Fassung 0.9.80 (Code 170), PR #304, **veröffentlicht 30.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.80.md`, nicht erneut ausgeben; nächste 0.9.81 – Code 171

- Alles, was unten „für 0.9.80“ heißt, ist damit draußen.
- **Proben mit einer Sicherung in einen Ordner des Browser-Speichers brauchen `tests/gemerkter-ordner.cjs`** (vor dem Öffnen der Seite): sonst stürzt der Browser der CI nach dem Neuladen ab, und bei unter 5 GB freiem Platz lässt die App die Kopie auf dem Gerät zu Recht weg.

## Portemonnaie: vorn nur das Geld (29.12.2026, HS-NEU; Klaus: „nur noch die Beträge zu sehen, wie in einem Portemonnaie“) – Fassung 0.9.79 (Code 169), nächste 0.9.80 – Code 170

- **⛔ Regel (Klaus):** vorn stehen Monat, Beträge, „Bon fotografieren“, „Eintragen“ und die Reiter Übersicht · Buchungen · Einkäufe (zweiter Tipp legt die Liste weg). **Alles zum Einstellen kommt hinter ☰** (`hbMenue`, eine Zeile je Karte, immer nur eine offen), Erklärungen hinter ⓘ. Neues nie als Karte nach vorn; vorn bleiben nur Rückmeldungen und Fragen, die etwas von ihm brauchen. Beim Schließen klappt ☰ zu (`hbZusammen`).
- Listen mit Summe in der Kopfzeile, einklappbar (`hbKlapp`: wofuer, regel, waren; gemerkt `hb_zu`). „Eintragen“ öffnet das Formular, nach dem Speichern ist es zu.
- **Einkaufsliste per Sprache:** Mikrofon neben „Was fehlt noch?“. Zwei Sekunden Ruhe (`HB_RUHE`) oder zweiter Tipp, dann `EL().gesprochen` (`src/einkaufsliste.ts`, Satzlogik byte-gleich aus dem Rezeptbuch: `kern/modell/einkauf-sprache.mjs`): dazu, abhaken, mit „Rückgängig“. Läden und Löschen bleiben im Rezeptbuch, das wird gesagt. Beim Schließen hört das Mikrofon auf.
- **„Ich spreche …“** in der Gruppe Spracherkennung (`pa_sprech_sprache_v1`, zehn Sprachen): gilt für jedes Mikrofon der Akte (die Weiche in `sprache.js` ersetzt das feste de-DE der Klone). Aus dem Portemonnaie über ☰ › Spracherkennung und zurück.
- Proben: `portemonnaie-ruhig-0979` (360/1000/1180, Gegenprobe 1–3), `liste-0977` (Sprache, Gegenprobe 5), Wege für alle Portemonnaie-Proben in `tests/portemonnaie-auf.cjs`. Nicht am Gerät, Spracherkennung gestellt.

## 0.9.78 (29.12.2026, HS-NEU und HS-GELD) – Fassung 0.9.78 (Code 168), PR #300 (enthält #297, #298, #299); 0.9.77 wurde nie ausgegeben, nächste 0.9.79 – Code 169

- **Eigener Code (Klaus: „dann kann er sich einen eigenen PIN erstellen … mit dem Windows-Rechner dasselbe“):** Portemonnaie › Konto › „Mit anderen Geräten abgleichen“. Erstes Gerät: Einladung (einmal), Name, eigener Code (mindestens zehn Zeichen, „Vorschlag“); weiteres Gerät:
  derselbe Name und Code. Aus beiden entsteht der Schlüssel zu einer „Tür“ auf dem Server (`/tuer/…`, falsche Versuche zählt der Server); dahinter liegt nur der verschlossene lange Schlüssel, auch er höchstens sieben Tage, jedes verbundene Gerät legt ihn alle zwei Tage neu hin (`TUER_NEU`). Vier Ziffern gehen weiter.
- **Serverwahl:** eigener Server mit Adresse (nur https). Der von Family-Projekt steht nicht offen da: **drei Sekunden auf die Überschrift drücken** (`[data-hb-druck]`, gemerkt `pa_family_server`). Das ordnet nur die Oberfläche; Schutz ist die Einladung und der eigene Code. Eine eingefügte Einladung nennt ihren Server selbst.
- **⛔ Verbunden wird nur mit einem ganzen Buch:** fehlt auf dem Server der Teil `kern`, sagt die App, dass das erste Gerät kurz gebraucht wird. Name und Code, die es schon gibt, führen nie still in das Buch eines anderen.
- **Private Akte und Familienakte miteinander (0.9.80, HS-NEU):** jede App hat ihre eigene Tür (`TUEREN` in `src/abgleich.ts`), wer dazukommt, sucht erst die eigene, dann die der anderen App. **⛔ Gehört das Buch der anderen App, wird vorher gefragt** (`hbVerbinden`), nie still: in der Familienakte sehen es alle. Vier Ziffern gehen auch zwischen beiden. Probe `eigener-code-0977` 34 (GEGEN=5 → rot).
- **Regel (30.12.2026):** nie einen erfundenen Code als Beispiel in ein Feld schreiben. Klaus hielt den grauen Beispielcode bei „Einladung“ für einen echten und gab ihn auf der Serverseite ein.
- Zugänge der Datei-Post gelten für einen Bereich, die App nennt `bereich: "akten"`. Probe `eigener-code-0977` 28 (GEGEN=1…4 → rot). Nicht am Gerät, nicht über den echten Server.
- Datenschutzerklärung Abschnitt 7 um zwei Sätze ergänzt (verschlossener Schlüssel bis zu sieben Tage auf dem Server; eigener Server), von Klaus freigegeben 29.12.2026.

## Bon hakt die Einkaufsliste ab (29.12.2026, HS-GELD; Klaus: „meine Einkäufe, die ich eingescannt habe, auch mit meiner Einkaufsliste abgleichen“) – mit 0.9.78 (Code 168)

- **Weg:** das Portemonnaie kommt zur gemeinsamen Liste aus Mein Rezeptbuch dazu wie ein Gerät mit „Nur die Einkaufsliste“ (vier Ziffern, Prüfzahl; Konto › „Einkaufsliste abhaken“, ab Werk aus). Ablauf, Netz und Verschlüsselung: unveränderter Küchen-Kern (`klone/rezeptbuch/kern/abgleich` @ 445e14c). Rezeptbuch und Datei-Post brauchen nichts Neues.
- **Aufteilung:** `src/haushalt/liste.ts` rechnet, welcher Artikel welche Zeile ist, `src/einkaufsliste.ts` (`T().einkaufsliste`) verbindet, eigene Datenbank `PrivateAkteEinkaufsliste1`. Bestätigtes steht als `liste` im Haushaltsbuch (Backup, anderes Gerät: Ding `b:liste`).
- **⛔ Regeln:** (1) Von der Akte geht auf die Liste nur der Haken und (0.9.78, Klaus 29.12.2026) was jemand unter „Einkäufe“ selbst dazuschreibt; löschen kann sie nur mit „Rückgängig“ das eben selbst Geschriebene (`nurHaken.flach` gibt alles andere zurück, wie es im Heft steht); nie Laden, Betrag, Bon. Den Schlüssel der Rezepte nimmt sie nie an. (2) Von selbst abgehakt wird nur, was in beiden Richtungen dasselbe Wort ist oder bestätigt wurde; „BUTTERMILCH“ ist nie von selbst „Milch“ oder „Butter“.
  (3) Was erst nach dem Tag des Einkaufs notiert wurde, hakt ein alter Bon nicht ab. (4) Weniger gekauft als gebraucht (nur g, kg, ml, l vergleichbar) → Frage. (5) Ein Bon gilt erst als erledigt, wenn der Server geantwortet hat; ohne Netz hakt er hier schon ab und sieht danach noch einmal nach.
- **Eine Seite (Klaus 29.12.2026):** unter „Einkäufe“ stehen „Bon fotografieren“, „Datei wählen“ und die offene Liste (ab Werk aufgeklappt); ist am Bon etwas unklar, steht das Formular (`hbPostenForm`) gleich dort. Unter „Buchungen“ bleibt alles wie bisher.
- Datenschutzerklärung Abschnitt 6 nennt auch das Dazugeschriebene, von Klaus freigegeben 29.12.2026.
- **Ohne Ziffern auf demselben Handy (Klaus 29.12.2026: „Peer-to-Peer, da so und so alles auf dem Handy ist“, „Mach mit dem Verbinden ohne Ziffern weiter“):** Mein Rezeptbuch (ab 0.48.0) › „Portemonnaie auf diesem Handy“, hier fragt die Akte „Einkaufsliste verbinden?“ › „Ja“. Abgeglichen wird danach wie immer über den Server; Rechner und Tablet
  verbinden sich mit vier Ziffern. `ListeAnnehmen.java` (unsichtbar) → `PaListePlugin` → `hbAngebot` in `haushalt.js` → `EL().uebernehmen`. **⛔ Der Absender wird geprüft, bevor etwas gelesen wird: Android nennt ihn (`getCallingActivity`), Paketname und Signatur müssen die von Mein Rezeptbuch sein** (`ZEUGNIS`; ändert sich deren Signatur, hier nachziehen, umgekehrt in `PortemonnaiePlugin` dort). Das Angebot liegt
  nur im Arbeitsspeicher, fünf Minuten, einmal abholbar. Eine andere, schon verbundene Liste wird vorher abgemeldet, die Frage sagt es. `PAFrage(titel, satz)` in `app.js` ist die einfache Ja-Nein-Frage über allem (teilt sich die Reihe mit der Sprachfrage). Probe `liste-direkt-0978` 19 (GEGEN=1, 2 → rot), `ListeAnnehmenTest`, `ListeAnnehmenEmulatorTest` (Lauf „Paket im Emulator“), Fotos `docs/vorschau/liste-direkt-0978/`. **Beide Apps zusammen auf einem echten Handy ungeprüft.**
- **Grenzen:** nur Mein Rezeptbuch, das Mixarium hat ein eigenes Kennwort · nur Bons der letzten 14 Tage und erst ab dem Verbinden · Stückzahlen werden nicht verglichen · „Akte leeren“ lässt die Verbindung stehen, wie beim Abgleich der Geräte · kein echtes Gerät, nicht der echte Server. Datenschutzerklärung (Abschnitt 6 und „Kurz gesagt“) ergänzt, von Klaus freigegeben 29.12.2026.
- Proben `liste-rechnen` 47 (GEGEN=1…4 → rot), `liste-0977` 48 (Akte im Browser, gestelltes Rezeptbuch, echter Briefkasten-Code; GEGEN=1…4 → rot), einmal von Hand mit dem echten Rezeptbuch 0.46.0 daneben. Fotos `docs/vorschau/einkaufsliste-0977/`.

## Langer Bon, Foto wird PDF, Privat oder Firma (29.12.2026, HS-GELD; Klaus: „2 Fotos, ein Bon … da, wo es eine Doppelung gibt“, „JPEG in PDF, 300 dpi, Texterkennung“, „Wer das nicht einschaltet, bekommt es gar nicht zu sehen“) – für 0.9.80

- **Langer Bon:** fehlt auf dem Foto die Summe oder ein großer Teil (`fehltEtwas`, ab 15 %), fragt die App „Geht der Bon weiter?“ › „Nächstes Foto“ (`#pm-bon-mehr`) und zählt noch nicht. `src/haushalt/naht.ts` sucht die Zeilen, die auf beiden Fotos stehen (ähnlich, nicht gleich; einzelne dürfen fehlen; Reihenfolge egal), `naehen` in `src/text-lesen.ts` setzt die Bilder dort zusammen. Mehrere Fotos auf einmal gewählt: Stücke finden sich selbst (`bonGruppen`).
  **⛔ Regeln:** Mindestens zwei gemeinsame Zeilen. Geht die Rechnung nur an einer Stelle auf, gilt die (dreimal dieselbe Milch an der Naht). Ohne gemeinsame Zeilen nur, wenn Artikel und Summe es beweisen, und nie, wenn ein Stück für sich schon ein ganzer Bon ist. Passt es nicht, sagt die App es und zählt nichts.
- **Foto wird PDF** (`bonTeile`, nur für Bons aus dem Portemonnaie): Papier ausgeschnitten und gerade, höchstens 300 dpi (an der Schrifthöhe gemessen, `SCHRIFT_300`), unsichtbarer Text, je Foto eine Seite von oben nach unten. Gemessen: 12-Megapixel-Fotos mit rund 2 MB werden 70 bis 190 KB, erneut gelesen kommt dasselbe heraus; bei 200 dpi stimmte alles, bei 150 dpi kamen Fehler.
  **⛔ Das große Foto wird dabei nicht aufgehoben** (Klaus' Wunsch). Darum: geschnitten wird nur, wenn die Ecken sicher sind und Beträge darauf stehen, sonst kommt das ganze Foto ins PDF. Doppelt Fotografiertes steht nur einmal in der Textebene, sonst zählte es beim nächsten Lesen zweimal. Eigene PDFs tragen im Betreff eine Marke (`MARKE`) und werden nie ein zweites Mal geschnitten.
- **Privat oder Firma** (☰ › „Privat und Firma trennen“, ab Werk aus, dann nirgends zu sehen): Spalte „privat/Firma“ in der Artikelliste und beim Prüfen auf dem Foto; ein Tipp stellt um, Herunterziehen mehrere, „Alles privat“/„Alles Firma“. Artikel tragen `f` (1 von Hand, 2 wie beim letzten Mal), eine Ausgabe ohne Artikel `firma`; gemerkt in `buch.firma` (`an`, `w:<Ware>`), im Abgleich das Ding `b:firma`. Rechnung `src/haushalt/firma.ts`: nicht Gelesenes bleibt privat, der Betrag der Buchung ändert sich nie.
  Was auf der Einkaufsliste stand, ist privat und schlägt Gemerktes, nicht aber von Hand Gesetztes (`listeIstPrivat`). Übersicht „Davon Firma“ mit Tabelle.
- Probe `bon-lang-0980` 36 (GEGEN=1…3 → rot), `einkauf-rechnen` 100, Fotos `docs/vorschau/bon-lang-0980/`. Erfundene Bons, kein Gerät. Gegenproben am gebauten `tresor.js` mit `[\w$]+` statt `\w+` schreiben, der Bau vergibt auch Namen mit `$`.
- **Mehrere Bons am Stück:** während gelesen wird, heißt der Knopf „Nächster Bon“. Die Fotos stehen in einer Schlange (`hbBonDazu`, `hbLesen` in `haushalt.js`), jedes liegt bis zur Erledigung in `PrivateAkteBons1` und wird nach einem Neustart weitergelesen. Klares wird gezählt, was eine Antwort braucht, wartet, bis der Platz vorn frei ist. Bis 0.9.79 verdrängte ein zweites Foto das erste still.
  **Regel (0.9.81): gemerkt wird mit `add` und fortlaufender Nummer** (`bonMerken`); mit `put` und Zufallszahl bekamen zwei zugleich gewählte Fotos selten (1 von 1000) dieselbe, das erste war still weg (Fund der CI, Probe `arbeitszeichen-0980`).
  Zwei Fenster: nur eines liest weiter (Web Lock `pa-bons`), ist es zu, übernimmt das andere von selbst (bis zum 29.12. blieb ein halber Bon nach einem Neuladen liegen).
  **Regel: ein gezähltes Foto wird im selben Schreiben vermerkt** (`gesehen["foto:<id>"]`), gestrichen wird es danach; sonst fragt die App nach einem Neustart noch einmal. Beantwortete Fragen stehen in `hb.beantwortet`, damit eine laufende Durchsicht sie nicht wieder zeigt. Probe `bon-neustart-0980` 4 (GEGEN=1, 2 → rot). „Akte leeren“ nimmt die Datenbank mit.

## Man sieht, dass die App arbeitet (29.12.2026, HS-GELD; Klaus: „3 kleine Punkte, die sich drehen … nicht, dass man schließt oder im Hintergrund soll sie dann noch weiterarbeiten“) – für 0.9.80

- **Drei Punkte und ein Wort in der Kopfzeile jedes Fensters** („Bon 2 von 3“, „Speichert“, „3 von 9“), nie als eigene Zeile. Es ist dasselbe Arbeitszeichen wie im Kopf der Akte (`arbeitet`, gespiegelt über `arbeitZeichen`/`arbeitSpiegeln` in `app.js`; `los.stand(text)` ändert das Wort). Nur Drehung, damit es auch weiterläuft, während das Gerät rechnet.
- **Regel: jede längere Arbeit im Portemonnaie läuft über `hbArbeit(titel, wort)`** (Zeichen, Mitteilung in Android, nach acht Sekunden „Läuft weiter, auch wenn du das Portemonnaie schließt.“) und endet im `finally`. Eine kaputte Anzeige darf die Arbeit nie aufhalten.
- **Weiter nach dem Beenden:** auch mehrere auf einmal gewählte Dateien sind jetzt gemerkt, bis sie in der Akte liegen.
- Dabei gefunden und behoben: gleicher Name und gleiche Größe galt als derselbe Bon (`andereDatei`), und ein Bon, dessen Zählen misslang, verschwand ohne Rückfrage; er steht jetzt im Formular.
- **Grenze:** wischt man die App in Android weg, steht sie still und liest beim nächsten Öffnen weiter. Probe `arbeitszeichen-0980` 26 (GEGEN=1…3 → rot), Fotos `docs/vorschau/arbeitszeichen-0980/`. Kein Gerät.

## Leerer Speicher: nie still neu beginnen, Auto-Backup ohne Kreislauf (29.12.2026, HS-NEU) – für 0.9.80 (Code 170)

- **Nachgestellt an 0.9.75, alles erfunden:** fehlte das Register, stand „Unterlagen 0“ da und jeder Termin begann ein leeres Register; nach sechs Terminen waren alle fünf Registerstände leer. War der Dateispeicher weg und die Sicherung noch eingerichtet, ersetzte die nächste selbsttätige Sicherung beide guten durch fast leere.
- **Schutz und Rückweg kommen aus der Familienakte (Klon 2.28.151, Regeln dort in `CLAUDE.md`), nichts davon hier nachbauen.** Hier nur der Anschluss: `PrivateAkteTresor.rettung` (`src/tresor.ts`: `rettungLage`, `rettungAbwarten`, `holen`, `stimmt`, `nachtrag…`, `platz`), die ruhige Karte auf der Startseite (`leerZeile` in `app.js`) und „Sicherung auf diesem Gerät“ ohne Ordnerwahl und ohne Einrichtung (`sicherung.importVomGeraet`).
- **⛔ Regel: alles Selbsttätige beim Start steht hinter der Rettung** (`wennRettungFrei`: Titel, Haken, Seiten, Nachträge, Tresor-Eingang, Beträge, Sichern). Neues dieser Art gehört auch dorthin. Eine fehlende geordnete Seitenfassung (`PDF_…`) ist kein Verlust, dann gilt das Original in seiner ursprünglichen Seitenfolge.
- **Bremse:** wurde ein Lauf nicht beendet, beginnt vier Stunden lang nichts von selbst (`kopie.darfVonSelbst`, gefragt auch in `sichernNachholen` und `sichernNachAblegen`); die Karte sagt „Die letzte Sicherung wurde unterbrochen · Jetzt sichern“, „Jetzt sichern“ geht immer.
- **Die Zeile folgt dem Schritt des Kerns**, nicht der Frage davor: schreibt er auf den Speicher, steht das da. „Nicht eingesteckt“ nur bei `speicher_fehlt`, sonst „lässt sich gerade nicht lesen“.
- **„Akte leeren“** gilt auch, solange offen ist, ob etwas fehlt: erst bekommt alles, was daliegt, einen Eintrag, dann wird geleert; danach ist die Akte leer und frei, das Backup lässt sich einlesen (Fall I, über den echten Knopf). ⚠ Kommt danach etwas Neues hinein, ersetzt die nächste selbsttätige Sicherung wie bisher die alte, denn gelöscht hat der Mensch selbst.
- **Ohne jeden Registerstand** kommen Dateiname, Bereich, Tag (aus Name und Ordner) und vorhandener gelesener Text zurück; Titel, Personen, Akten, Beträge, Fristen, Notizen stehen nur im Register.
- Gemessen mit 602 erfundenen Unterlagen (Chromium am Rechner): Nachsehen beim ersten Start 0,46 s, danach 0,17 s. Probe `leer-0980` A–K, M, N (`TEIL=`; K = SSD mit 10 bleibt, wenn nur 6 vom Gerät eingelesen wurden; M/N = gleich viele, aber älterer Inhalt), GEGEN=1–5 → rot. Nicht am Gerät.
- **⛔ Gleich viele heißt nicht gleich neu:** eine ältere Sicherung weicht nur, wenn jede ihrer Angaben in der neuen steckt oder das Protokoll danach eine Änderung von Hand nennt (Familienakte `lib/aufgehoben.ts`); im Zweifel bleibt sie liegen und braucht Platz. Ist der gewählte Speicher nicht angesteckt, sagt der Hinweis, dass dort vielleicht eine neuere liegt (`data-leer-speicher`), und sieht beim Zurückkommen neu nach.

## Zurückgeholt und abgeglichen (30.12.2026, HS-GELD; Fund der Freigabe von 0.9.80, HS-WPP) – für 0.9.81

- **Fehler in 0.9.80, nachgestellt:** lag der zurückgeholte Stand direkt vor der letzten Portemonnaie-Änderung, nahm der nächste Abgleich sie auch dem anderen Gerät weg (Regelmäßiges, Fach und Grenze, geänderter Betrag, „So nennen“). Ein zurückgeholter Stand bekommt eine neue, höhere Nummer, darum half der Vergleich der Nummern nicht.
- **⛔ Regel: ob ein Register älter ist, sagt sein Protokoll, nicht seine Nummer** (`spurVon`, `spurFehlt` in `src/haushalt/gleich-akte.ts`): der Abgleich merkt sich den jüngsten Protokolleintrag; kennt das Register ihn nicht, ist es ein früherer Stand und holt nur auf. Ebenso, wenn seither ein anderer Stand hereinkam (`EINGESPIELT`: Zurückholen, Backup, Paket, Festplatte; Fund HS-NEU): beim Zusammenführen kommt das Protokoll beider Seiten herein, bei einem geänderten Betrag aber der ältere, die Spur steht dann da, ihr Inhalt nicht. **Neue Wege, die einen Stand hereinholen, gehören mit ihrem Protokollwort in diese Liste.** Das Protokoll wird nie gekürzt; wer das ändert, muss hier nachziehen.
- **Grenze (nachgesehen für 0.9.82):** eine Änderung, die noch in keiner Runde steckte, geht verloren, wenn das Register danach verloren geht und genau dieser Stand zurückgeholt wird; der andere Weg nähme bei einem zusammengeführten Stand dem anderen Gerät etwas weg.
- **Grenze:** was zwischen dem Zurückholen und der nächsten Runde (höchstens eine Minute, auch ohne Netz) an schon Vorhandenem geändert wird, gilt nicht als neue Änderung. Neu Eingetragenes bleibt. Beim ersten Mal nach dem Update gibt es noch keine Spur, dann gilt der Stand von 0.9.80.
- Probe `zurueckgeholt-0981` 39 (vier Änderungen, dazu eine Sicherung über einem älteren Stand; zwei Browser, echter Briefkasten, zurückgeholt über den Knopf; GEGEN=1 → 10 rot, 2 → 2). Kein Gerät, nicht der echte Server.

## Leeres Gerät im Abgleich (29.12.2026, HS-GELD; am Tablet stand plötzlich „Unterlagen 0, Portemonnaie 0“) – für 0.9.80

- **Fehler bis 0.9.79:** hatte ein Gerät sein Register verloren und das Portemonnaie neu angelegt, nahm der Abgleich dem anderen Gerät Fächernamen, Gelerntes, „So nennen“, Regelmäßiges und eingegebene Stände weg; Buchungen und Konten blieben.
- **⛔ Regel (`registerFremd` in `src/haushalt/gleich-akte.ts`):** fehlt im Register eine Buchung oder ein Konto ganz, das im Heft lebt, ist es verloren oder älter (gelöscht wird dort nie, nur archiviert). Dann holt das Gerät nur auf, und sein Portemonnaie kommt aus dem gemerkten Heft und vom Server zurück. Darum im Register nie eine Buchung oder ein Konto löschen.
- **⛔ Regel: im Portemonnaie schreibt nichts von selbst, solange nicht geklärt ist, ob der Akte etwas fehlt** (`src/rettung.ts`: `istFrei`, `wennFrei(name, tun)`, `RUHE`; der Schalter `PrivateAkteTresor.rettung` kommt aus der Familienakte, ohne ihn gilt alles als geklärt). Neues, das von selbst schreibt, geht über `wennFrei`; Getipptes bleibt stehen, Fotos sind gemerkt und werden danach gelesen.
- **Aufräumen beim Start** (`seiten.aufraeumen`, seit 0.9.72) löschte bei leerem oder lückenhaftem Register geordnete PDFs, sobald auch keine Registersicherung sie mehr nannte. Jetzt löscht es nichts, wenn das Register leer ist oder eine andere Datei daliegt, die niemand kennt. Probe `rettung-wartet-0980` 9 (Schalter gestellt; GEGEN=1, 2 → rot).
- Probe `leer-abgleich-0980` 17 (GEGEN=1 → rot). Nachstellung des Verlusts selbst: `tools/nachstellen/register-fehlt.cjs`; der Schutz dagegen kommt aus der Familienakte (HS-NEU).

## Die SSD steckt, die Akte sagte „nicht eingesteckt“ (Gerätefund 29.12.2026 über HS-NEU, HS-GELD) – für 0.9.80

- **Ursache (am Code, wie am selben Tablet in Workflow PDF Pro 1.0.23):** `SicherungsZiel.java` fragte nur `getStorageVolumes()`; USB-Datenträger fehlen dort oft. Der Satz „Solange entsteht nur eine Kopie auf dem Gerät“ stand dann auch da, wenn auf die SSD geschrieben wurde; von selbst nach dem Ablegen wurde gar nicht gesichert.
- **⛔ Regel: ist der Ordner erlaubt und lesbar, ist der Datenträger da, egal was Androids Liste sagt.** „Nicht eingesteckt“ nur, wenn er nicht lesbar ist und weder die Liste noch `/storage/<Kennung>` ihn kennt. Ohne Namen heißt er „USB-Speicher (0E59-8A6D)“ wie in der Familienakte; der zuletzt gesehene Name bleibt gemerkt (`Datentraeger` von Private Brain über `AkteTresorFaden`).
- Im Klon Private Brain steckt derselbe Fehler (`ProVaultPlugin`: Befund „karte“ und die Speicher-Auswahl), dort zu beheben. `SicherungsZielTest` 6 mit Gegenprobe, `test-native` 110. Am Gerät ungeprüft.

## Mehrere Konten und Karten (29.12.2026, HS-GELD; Klaus: „zwei oder drei sogar … Visa … Konto wechseln innerhalb des Portemonnaies, nicht ein zweites Portemonnaie aufmachen … nicht überladen“, „eine zweite Karte“) – für 0.9.80

- **Wechseln:** ab zwei Konten zeigt ein Tipp auf den Namen vorn (Bargeld, Giro, Visa …) nur dieses, samt Buchungen, Einkäufen und Fächern (`hbS`, `H.nur`); „Alles zeigen“ oder noch ein Tipp führt zurück, beim nächsten Öffnen steht wieder alles da. „Stand ändern“ steht dann darunter. Mit einem Konto ist vorn alles wie bisher.
- **Anlegen:** ☰ › Konto › „+ Konto“: Name oder Kürzel und Stand, alles andere (Bank, Karten, IBAN, Auszug) hinter „Bank, Karten, Kontonummer“ und freiwillig.
- **Karten:** steht auf dem Bon genau eine verdeckte Kartennummer, gelten ihre letzten vier Ziffern (`karteVon` in `src/haushalt/bon.ts`). Beim ersten Mal fragt die App nach dem Konto, danach ordnet sie von selbst zu (`karten` am Konto, geht beim Abgleich mit). **⛔ Nie mehr als vier Ziffern speichern.** Unbekannte Karte: gilt für das gerade gewählte Konto, sonst Frage.
- **Der Bon weiß es besser als die Mitteilung:** die Bank-App nennt immer dasselbe Konto; passt der Bon zu einer gemeldeten Zahlung, zieht sie auf das Konto der Karte um. Mitteilungen suchen darum über alle Konten, sonst zählte es doppelt.
- **Umbuchung zwischen eigenen Konten** (Kreditkarte ausgeglichen): in der Buchung „Ging auf ein eigenes Konto?“ (`umbuchen`), keine Ausgabe, mit Rückgängig; steht die andere Hälfte schon da, wird sie genommen.
- **Grenzen:** „Monat übergeben“ nimmt immer alle Konten; der Abgleich umfasst alle Konten des Buchs, wer sein Konto für sich haben will, nimmt einen eigenen Code. Bons ohne gedruckte Kartennummer: die App fragt. Kein Gerät, keine echten Bons.
- Probe `konten-0980` 26 (GEGEN=1…3 → rot), Fotos `docs/vorschau/konten-0980/`.

## Monat übergeben (29.12.2026, HS-GELD; Klaus: „bis Monatsende wird es dann übergeben an die Familienakte oder an BookLedgerPro oder an Privatakte … Das ganze Programm“) – für 0.9.80

- ☰ › „Monat übergeben“ (hieß „Weg nach außen“): Buchungen und Bons des gezeigten Monats an BookLedgerPro oder die Familienakte, **nur auf Tipp, nie von selbst**. Weg ist der offene Pro-Tresor, sonst eine Datei (Zip; ohne Bons an BookLedgerPro die Monatsdatei allein). „Übersicht hier ablegen“ legt den Monat als PDF in „Finanzen & Konten“, die Bons liegen schon in der Akte. Geschätztes geht nie hinaus.
- **Aufteilung:** `src/haushalt/monat.ts` rechnet (Dateien, Steuer vom Bon), `src/monat-geben.ts` packt und gibt (`T().monat`), Bedienung `hbWeg` in `haushalt.js`. Erst die Bons, zuletzt die Datei, die sie nennt; fester Bezug je Monat, ein zweites Mal erkennt der Tresor dieselben Bons wieder.
- **Format, mit HS-NEU abgestimmt:** Trennung aus: `portemonnaie-monat` Fassung 1 wie bisher, dazu je Posten `gid` und `belegDatei {sha256, name}` (`beleg` bleibt Text). Trennung an: eigene Art `portemonnaie-firma` Fassung 1, je Posten `gid, datum, cent` (nur Firma), `gesamtCent, text, wo, beleg {sha256, name}, steuer [{satz, bruttoCent}]`, keine Kontostände. An die Familienakte: Bons, Übersicht und `organizer-index.json` (Bereich gesetzt, darum gleich eingeordnet).
- **⛔ Regeln:** Mit Trennung bekommt BookLedgerPro nichts Privates; steht auf einem Bon beides, nennt die App ihn vorher, ohne Haken geht nur die Zahl mit. **Steuer nie schätzen:** nur, wenn Steuerblock, Zeichen am Betrag und Summen zusammenpassen, sonst keine Angabe. Bricht es ab, gilt der Monat nicht als übergeben.
- **Grenzen:** eine Warenrückgabe zählt nicht als Firma; bei Stapeln (mehrere Bons in einem PDF) keine Steuerangabe; BookLedgerPro nimmt Firmendatei und Bons erst ab seiner 0.1.42 an. Pro-Tresor nur gestellt geprüft.
- Probe `monat-0980` 44 (GEGEN=1…3 → rot), `einkauf-rechnen` 119, Fotos `docs/vorschau/monat-0980/`.

## Bon auf dem Foto prüfen (29.12.2026, HS-GELD; Klaus: „stimmt, stimmt, stimmt … Doppelklick auf dem Text, der über den Kassenbon gesetzt wurde … muss ich das nächste Mal besser machen“) – für 0.9.80

- **Weg:** nach dem Zählen „Prüfen“ in der Meldung, sonst „Bon prüfen“ an der Buchung und an der offenen Frage. Das gerade gezogene, geputzte Bild, jede gelesene Zeile an ihrer Stelle. Einmal tippen = stimmt, doppelt tippen = ändern, „Alles stimmt“ schließt und merkt „Bon geprüft“ (`geprueft` an der Buchung, geht beim Abgleich mit). Gilt auch ohne Bild (Text, Bon auf anderem Weg): dann steht nur die Liste da.
- **Aufteilung:** `src/haushalt/lage.ts` rechnet (Zeile je Artikel, Verdacht, was gemerkt werden darf), `bonAnsicht` in `src/text-lesen.ts` liefert Bild und Wörter, `bonBerichtigen` in `src/haushalt.ts` schreibt, `bon-pruefen.js`/`.css` zeigen an. Die Fläche heißt `#vollbild`, damit Zurück, Esc und Co-Pilot sie kennen; der ✦ ist darin aus.
- **⛔ Regeln:** (1) Gelb ist ein Betrag nur, wenn der Bon nicht aufgeht und genau eine andere Ziffer ihn aufgehen ließe (oder die Texterkennung sehr unsicher war); kostete die Ware sonst genau das, ist nur diese Zeile gelb. **Zahlen ändert die App nie von selbst, sie schlägt vor.**
  (2) Gemerkt wird „so gelesen → so heißt es“ (`buch.namen`) nur, wenn beide Wörter ähnlich sind (`verlesen`): „M1lch“ → „Milch“ ja, „Butter“ → „Margarine“ nein, sonst hieße danach jede Butter so. (3) Jede Änderung ist sofort gespeichert, „Rückgängig“ nimmt nur die letzte zurück, samt Gemerktem. (4) Ein Betrag aus dem Kontoauszug lässt sich nicht ändern.
- Die Texterkennung selbst lernt nichts dazu, das tut die Namensliste dahinter.
- Probe `bon-pruefen-0980` 30 (360 und 1180 px; GEGEN=1…3 → rot), `einkauf-rechnen` 94, Fotos `docs/vorschau/bon-pruefen-0980/`. Kein Gerät, keine echten Bons.

## Bon als Foto lesen (29.12.2026, HS-GELD; Klaus: „derselbe gute OCR-Scan, den wir im Dateiorganizer haben“, „gerade richten automatisch … ohne Fragen“, „Grau auf Grau“) – für 0.9.80

- **Bis 0.9.79 las das Portemonnaie das Foto, wie es ist.** Jetzt: Papier finden, gerade ziehen (Scanner aus Workflow PDF: `blatt.js`, `scan-bild.js`, Scanic), putzen (`seite-putzen.js` aus dem Lesekern), lesen. Alles aus den Klonen, erst beim ersten Bon geladen, auf dem Gerät, ohne Tipp und ohne Frage (`src/bon-bild.ts`, `bonTexte` in `src/text-lesen.ts`). Gelesen wird nur im Portemonnaie, Mein Rezeptbuch braucht keine Texterkennung.
- **⛔ Bei Bons nie die automatische Seitenaufteilung (PSM 3) des Lesekerns:** sie hält die Preise für eine eigene Spalte und lässt sie weg (gemessen: 0 von 10 Fotos). Darum wird nur `putzenImHintergrund` benutzt, Tesseract liest einen Block.
- Geht die erste Lesung nicht auf, wird anders noch einmal gelesen (ganz und geputzt, zuletzt roh); `besteLesung` nimmt die, bei der Artikel und Summe zusammenpassen. Zwei bestätigte verschiedene Summen → die App fragt. Auch Bons, die auf anderem Weg in die Akte kommen, werden so nachgelesen, wenn der Text nicht aufgeht. Fotos aus dem Portemonnaie kommen als PDF in die Akte (siehe „Langer Bon“), Unterlagen auf anderem Weg bleiben, wie sie sind.
- Gemessen an 43 erfundenen Bons: schräge Handyfotos (dunkler, grauer, weißer Tisch) Betrag 18 von 18 (vorher 10), ganze Artikelliste 16 (vorher 0); Scans 15 von 15 (vorher 11). Rund 1 bis 3 s je Bon im Browser hier. **Keine echten Bons, kein Gerät;** eine falsch gelesene Ziffer steht als „Nicht gelesen“ da.
- **Laden aus der anderen Lesung (0.9.84):** verliert die Lesung mit den richtigen Beträgen die Kopfzeile, nennt eine andere Lesung den Laden (`besteLesung`); vorher stand „Einkauf“ da. Gefunden mit gestelltem Datum 1.1.2027.
- **Stückzahlen** (`mengen` in `src/haushalt/artikel.ts`): „4x 0,95 Seife 3,80“, „Joghurt 0,99 x 4 3,96“, Spalten Menge/Preis/Gesamt, Name und Menge auf zwei Zeilen. Umgestellt wird nur, wenn Anzahl mal Einzelpreis den Gesamtpreis ergibt. Vierzehn Bauarten mit Adresse, Artikelnummern, Steuerblock und Terminalnummern in `einkauf-rechnen`.
- Nächster Schritt (Bon prüfen, Privat/Firma, im Hintergrund lesen): `docs/PLAN_2026-12-29_BON-PRUEFEN.md`.
- Probe `bon-foto-0980` 14 (GEGEN=1 roh, 2 ohne Geraderichten → rot), Muster `tests/muster-bon/`. Briefe und alles andere liest die Akte beim Ablegen weiter ungeputzt.

## Leergut auf dem Bon (29.12.2026, HS-GELD; Klaus: „Leergutrücknahme … meistens ein Minus … der Endbetrag ist nicht immer der Betrag, den die ganze Ware gekostet hat“) – für 0.9.79

- **Regel: gebucht wird die Endsumme nach dem Abzug, die Artikelliste erklärt sie nur.** Der Betrag stimmte schon; in der Liste fehlte das Leergut, wenn die Kasse das Minus dahinter („3,25-“), mit Abstand, gar nicht oder auf einer zweiten Zeile druckt, und wenn es erst unter der Summe steht. `vorzeichen` in `src/haushalt/artikel.ts` ordnet die Zeile für den Bon-Leser (Klon unverändert);
  `artikelLesen(text, cent)` dreht ein fehlendes Minus oder nimmt den Abzug unter der Summe dazu **nur, wenn danach alles auf den Cent aufgeht**. „Leergut Rückgabe“ macht den Einkauf nicht mehr zur Warenrückgabe. Mehr Leergut als Einkauf oder „Leergutbon“ nach der Summe: die App fragt.
- Probe `einkauf-rechnen` 70 (GEGEN=7 ohne Endsumme → 2 rot). Nur erfundene Bons.

## 0.9.76 (29.12.2026, HS-NEU) – Zweig `claude/pa-0976`, Fassung 0.9.76 (Code 166), nicht ausgegeben

- **Backup in eine nicht leere Akte einlesen** (Fund HS-GELD, seit 0.9.69): bekam ein Konto dabei eine neue Nummer, zogen Kontostand (`haushaltsbuch.anker`) und Umsatz-Schlüssel nicht mit – falscher Stand, derselbe Auszug zählte noch einmal; bei zwei Haushaltsbüchern galt still nur eines. Behoben in der Familienakte 2.28.149
  (`lib/portemonnaie-saetze.ts`, `lib/abgleich.ts`), hier Klon `familienakte` als Ganzes nachgezogen (`klone/familienakte.herkunft.json`).
  Probe `backup-portemonnaie-0976` 12 (zwei Geräte, echte Fenster, derselbe Auszug und dasselbe Backup noch einmal; GEGEN=1, 2 → rot), Job `gegenproben (sicherung)`, Fotos `docs/vorschau/backup-portemonnaie-0976/`. Beim Bargeld gilt danach der zuletzt eingegebene Stand.
- **`klone/maske` und `maskeNeu` sind weg:** der Klon der Familienakte bringt die Maske 338b724 selbst mit.
- **Speicherdauer auf dem Server:** jeder Teil höchstens 7 Tage (Datei-Post #11), der Eintrag ohne Inhalt 400 Tage; Datenschutzerklärung Abschnitt 7, Wortlaut von Klaus freigegeben 29.12.2026.
- **„Rückgängig“ im Portemonnaie** (#295, HS-GELD): „Neu anfangen“ und Artikel zurückholen behalten, was das andere Gerät in der Zwischenzeit eingetragen hat (`gleich-rechnen`, GEGEN=8 → rot).
- **Klon `privat-brain-pro` 1.0.87 @ f44ecef:** trägt jetzt selbst die neue Maske, auch Diagnosen in Mails; `maskeMitlesen` (app.js) bleibt als zweiter Riegel (GEGEN=2 ist nur noch an einer Stelle rot). Bringt den Absturz-Fix der Hintergrundaufgabe mit (App zu, während eine lange Arbeit beginnt). 1.0.86 verdeckte im ✦ zu viel.

## 0.9.75 (29.12.2026, HS-GELD) – Zweig `claude/pa-abgleich`, Fassung 0.9.75 (Code 165), nicht ausgegeben

- **Handy und Tablet abgleichen (Klaus: „Abgleich über den Server … meinen eigenen“, „eine einfache Synchronisation“):** Portemonnaie › Konto › „Handy und Tablet abgleichen“, ab Werk aus. Es geht NUR das Haushaltsbuch hinaus, nie Unterlagen (ein Bon liegt auf dem Gerät, das ihn gescannt hat; das andere sagt es).
- **Aufteilung:** `src/haushalt/gleich.ts` rechnet (Heft: jedes Feld mit Zeit und Gerät, Feld für Feld gewinnt das Jüngere), `src/haushalt/gleich-akte.ts` übersetzt Heft ↔ Register, `src/abgleich.ts` redet mit dem Server und verschlüsselt (`T().abgleich`), geschrieben wird nur über `H.abgleichen` in EINEM Registerschreiben. Server: Repo Datei-Post, `briefkasten.mjs`.
- **⛔ Regeln:** (1) Was im Heft des anderen fehlt, löscht hier nie etwas; herausgenommen ist nur, was die Marke `_weg` trägt. (2) Datensätze erkennen sich an `data.gid`, nie an der Registernummer (die läuft je Gerät); **wer neue Buchungen anlegt, gibt ihnen `gid`.** (3) Dieselbe Zahlung von beiden Geräten wird eine (`zwillinge`), Fragliches wird gefragt; „Nein, zwei“ (`zwei`: Liste der anderen Kennungen) gilt auf beiden.
  Jede Buchung merkt sich, welche Geräte sie schon gemeldet haben: **Aufgegangenes belegt den Platz seines Geräts**, sonst verschwindet der zweite gleiche Einkauf still. Eine Abhebung hat zwei Hälften (`paar`), die gehen immer zusammen. Herausgenommenes kommt über das andere Gerät nicht wieder. **Wer eine Buchung archiviert, weil sie in einer anderen aufgeht, setzt `aufgegangen` (und `vonHand`)**, sonst gilt sie als herausgenommen und nimmt die andere mit.
  (4) Der Schlüssel verlässt das Gerät nur beim Verbinden, verschlüsselt für das andere Gerät; der Server bekommt nur Abgeleitetes. (5) Geschrieben wird auf dem Server nur mit dem Zähler, den man gelesen hat (409 = neu lesen, mischen).
  (6) **Ins Register nur, wenn sich hier wirklich etwas ändert** (`aendertHier`): sonst schriebe jede Runde das ganze Register und verdrängte die fünf Registersicherungen. (7) **Beim Verbinden zwei Aufrufe:** erst die Festlegung des ersten Geräts holen, dann den eigenen Schlüssel schicken;
  in einem Aufruf könnte ein böser Server die Prüfzahl passend rechnen. (8) Nur 410 heißt „beendet“; 404, 403 und 500 trennen nie. Unlesbares auf dem Server schreibt sich neu.
- **Verbinden:** Zugangscode einmal am ersten Gerät (auf dateien.family-projekt.de mit dem Hauptcode erzeugen), am zweiten vier Ziffern (5 Minuten, ein Gast), dann vergleichen beide die Prüfzahl. Das zweite Gerät übernimmt das Buch des ersten, seine eigenen Buchungen werden vorher genannt und in demselben Schreiben ersetzt, erst wenn alles geholt ist.
- Läuft beim Öffnen, Zurückkehren, nach jeder Änderung und jede Minute, solange die App offen ist; **nicht bei geschlossener App.**
- **Vollbild (Klaus):** das Portemonnaie nimmt die ganze Seite ein, × oder Zurück schließt. **Am Handy schmal:** oben nur „Portemonnaie“, Meldungen sind eine Textzeile mit × in derselben Zeile, „Rückgängig“ ist ein Wort, Bedienflächen dort mindestens 32 px. Neues im Portemonnaie nie als dicken Container über die Zahlen setzen.
- Datenschutzerklärung (Abschnitte 3, 6, 7, dazu ein Satz in „Kurz gesagt“) um den Abgleich ergänzt, von Klaus freigegeben 29.12.2026.
- `tests/briefkasten/briefkasten.mjs` ist die byte-gleiche Kopie aus Datei-Post (`HERKUNFT.json`); ändert sich das Original, neu kopieren.
- **Grenzen:** gleicher Laden, Betrag und Tag, je Gerät nur EINE der beiden Zahlungen gemeldet → still eine Buchung (ein Tablet meldet ohne Netz oft Stunden später, eine Zeitgrenze brächte ständig Fragen); mehrere gleiche Beträge am selben Tag mit gleichzeitigem Löschen und „Ja“ können sich in seltenen Fällen um eins verzählen.
- **Nachtrag für 0.9.76 (29.12.2026, Zweig `claude/pa-0976-rueckgaengig`):** „Neu anfangen“ › „Rückgängig“ und „Artikel weg“ › „Rückgängig“ setzten einen alten Stand als Ganzes zurück; was das andere Gerät dazwischen eingetragen hatte, war weg (nachgestellt).
  **Regel: „Rückgängig“ setzt nie einen ganzen alten Stand zurück, nur das eine, das es zurücknimmt** (`neuanfangZurueck`, `artikelZurueck`). Proben `gleich-rechnen` 174 (GEGEN=8 → rot), `einkauf-0970` 42.
- Zweimal unabhängig geprüft 29.12.2026: elf Fehler gefunden (u. a. Prüfzahl, Dauerschreiben, Abhebung doppelt, zweiter Einkauf weg, „Ja“ nahm beide weg), alle behoben und als Probe festgehalten; dazu Zufallsläufe mit dem echten Schreibcode, Abbrüchen und zwei bis drei Geräten. Proben `gleich-rechnen` 173 (GEGEN=1…7 → rot) und `abgleich-server-0975` 8 (böser oder kaputter Server; GEGEN=1…3 → rot), beide im Job `klone`, `abgleich-0975` 92 (zwei Browser über den echten Briefkasten; GEGEN=1…5 → rot), `portemonnaie-schmal-0975` 31 (GEGEN=1 → 12 rot), Fotos `docs/vorschau/{abgleich,portemonnaie-schmal}-0975/`. **Kein echtes Gerät, nicht über den echten Server.**

## 0.9.74 (29.12.2026, HS-NEU, Datenschutz) – Zweig `claude/pa-0974`, Fassung 0.9.74 (Code 164), nicht ausgegeben

- **Nummern in Spalten** („Name | Kundennummer“) verdeckt, Spaltenwörter („Klasse“) gelten nicht als Name: `klone/maske` @ 338b724, Klon `datei-organizer` @ 9b1d3be (0.4.67). `spaltenWoerter` auch in `src/tresor.ts` („Mit großer KI sortieren“).
- **Diagnosen:** alle Codes einer Liste verdeckt („I10.90 G, E11.9“ ließ den zweiten lesbar; Quelle `diagnoseCodes`, `__icdAlt`).
- **Firma aus einem Wort** („Otto“) machte „Ottokar …“ und „Herr Otto …“ samt Nachname lesbar: `firmenSchuetzen` in `src/ki.ts` jetzt aus dem Klon des Organizers (nur ganze Wörter, nie hinter einer Anrede; der Klon der Familienakte trägt noch den alten Stand), dazu `stellenOhnePersonen` im Co-Piloten und beim Sortier-Auftrag.
- **Kassenbon** (`src/haushalt/bon.ts`): Pfand, Rabatt oder Coupon nach der ersten Summe → die kleinere Endsumme gilt, wenn der Abzug aufgeht, sonst wird gefragt. Probe `haushalt-rechnen`.
- Probe `listen-maske-0973` Teil `firma`, GEGEN=4 → rot. Private Brain im Rahmen trägt weiter seine ältere Maske; die Akte nennt ihm Namen, Diagnosen und Spaltennummern (`rahmenMaskeNamen`). Nicht am Gerät.

## 0.9.73 (28.12.2026, HS-NEU, Datenschutz) – Zweig `claude/pa-0973`, Fassung 0.9.73 (Code 163), nicht ausgegeben

- **Namen in Listen** mit Überschrift und Trennzeichen („Name – Klasse⏎Zoraya Quendelin – 3a“, „Nachname, Vorname, Klasse“, „Klassenliste 3a“, auch zitiert „> …“) blieben ohne bekannten Vornamen lesbar, auf jedem KI-Weg, auch in 0.9.72. Behoben in der Quelle (Familienakte `listeMitTrenner`, Schalter `__strichListeAlt`).
- **Nur die Maske nachgezogen:** `klone/maske/lib/maske.ts` @ `1cb5726` mit eigenem Pin (`node tools/klon-nachziehen.mjs maske --quelle … --stand … --nur lib/maske.ts`). `maskeNeu` in `tools/bau.mjs` leitet jeden Import der Maske dorthin, ihre eigenen Importe zurück in den Klon der Familienakte (der bleibt 2.28.146, 2.28.147 kommt später). Bringt dieser Klon die Regel
  selbst mit, **bricht der Bau ab**: dann `klone/maske` und `maskeNeu` herausnehmen. Proben, die `klone/familienakte/lib/maske.ts` selbst bündeln, sehen die alte Maske.
- **Klon `datei-organizer` @ `7045490`** (0.4.66: dieselbe Regel im Organizer und bei „Mit großer KI sortieren“; dazu 0.4.64/0.4.65 Beträge doppelt geprüft).
- **Private Brain im Rahmen** (Klon unverändert, ältere Maske): jeder KI-Weg dort verdeckt über Modul 25 (`SbkimPseudonym`); `maskeMitlesen` in `app.js` umhüllt es, die Akte nennt die Namen, die ihre Maske im selben Text findet (`T().rahmen.maskeNamen`, `src/rahmen-akte.ts`). Geht das nicht, gibt es keinen verdeckten Text, also geht nichts hinaus.
  `fRahmen` lädt vorher Modul 25 im Hauptfenster (`maskeBereit`): das des Rahmens prüft mit `instanceof` und wirft bei Werten aus einem anderen Fenster. Spaltenköpfe („Klasse“) zählen nicht als Name (`nurKopf`), sonst hielte die Nachprüfung dort jede Mail mit „Klassenliste“ auf. Fällt weg, wenn Private Brain ab 1.0.85 als Ganzes nachgezogen wird – nachmessen.
- **Eigener Fund, „Stapel prüfen“ › „Trennstellen von Claude prüfen“:** von langen Seiten gehen nur Anfang und Ende hinaus; fiel die Überschrift der Liste dabei weg, blieben die Nachnamen darunter lesbar. `ganzeSeite` in `src/stapel-ki.ts` gibt der Maske die ganze Seite als `kontext` mit. **Die Familienakte (auch 2.28.147) hat den Fall noch.**
- **Grenze:** „Stapel prüfen“ verdeckt je Seite; geht eine Liste auf der nächsten Seite ohne Überschrift weiter, erkennt die Maske die Namen dort nur an Vornamen, Anrede oder der ersten Seite. „Name – Klasse“: die Maske hält „Klasse“ für einen Namen (auch vorher schon); steht dazu „Klassen“ in der Frage, lehnt der Co-Pilot sie ab („ließ sich nicht verdecken“) – an der Quelle zu beheben.
- Probe `listen-maske-0973` 30, der wirklich hinausgehende Text auf 19 Wegen; GEGEN=1 Regel aus, 2 Private Brain ohne Mitlesen, 3 Stapel ohne ganze Seite → rot. „KI beim Schreiben“ und „Mail übersetzen“ lädt nur die Android-Fassung von Private Brain; die Probe setzt dieselben Dateien des Klons ein. Jobs `datenschutz` und `gegenproben` (masken-1). Nicht am Gerät.

## 0.9.72 (28.12.2026, HS-NEU) – Zweig `claude/pa-0972`, Fassung 0.9.72 (Code 162), nicht ausgegeben

- **Akten wie im Explorer** (`akten.js`, lädt nach `app.js`, `window.PAAkten`): Baum Person › Bereich › Art mit derselben Einordnung und denselben Zahlen wie „Deine Unterlagen“ (`echtGruppe`/`echtUnter`), dazu „Ohne Person“ nur, wenn es solche gibt. Selbst angelegte Fächer heißen überall
  **„Eigene Mappen“** und stehen getrennt; „ohne Akte“ und „Nicht zugeordnet“ gibt es nicht mehr. Knoten: `p:ID|b:Bereich|t:Art`, `…|a:ID`, `g`, `ohne` (Bereich und Art mit `encodeURIComponent`). **Welche Person zu einer Unterlage gehört, sagt nur `personAusNotiz`/`zuordnung`** (Verknüpfung, sonst Notiz; „Mara, Jorin“ sind zwei).
- **Angebot „88 Unterlagen gehören niemandem“** nur bei genau einer Person, mit Liste und Rückgängig, ebenso nach dem Hereinholen (`ordFertig`). Steht ein anderer Name dabei (Notiz oder Vorschlag der KI), bleibt die Unterlage unberührt und wird genannt. Von mehreren Personen wird nie geraten.
- **Ziehen, Markieren, Menü:** Maus ab 5 px, Finger nach 450 ms; ohne Bewegung losgelassen öffnet das Menü. Strg/Umschalt oder „Auswählen“ (`echt.wahl`, ein Bestand für beide Listen). Rechte Maustaste, Menü-Taste, Entf, Strg+A. Ein Ablegen = EIN Schreiben (`T().ordnen.verschieben`, `src/ordnen.ts`) mit genau einer Angabe
  (Bereich · Bereich und Art · Person · in die Mappe); der Absender bleibt. Unter dem Ordner einer Person, der die Unterlage nicht gehört, ändert sich nur der Bereich, die Meldung bietet „Auch … zuordnen“ an. Rückgängig dreht nur zurück, was noch so dasteht.
- **Regel: was von Hand gesetzt ist, überschreibt niemand** (`handFelder`, `handBehalten` in `src/ordnen.ts`): KI (`kiUebernehmen`, `kisort.fertig`), erneute Übergabe aus dem Organizer (bis 0.9.71 gingen dort Art, Absender und Person verloren), Neu einordnen. Wer Notizen schreibt, geht durch `handBehalten`. Auch wo der Wert schon stimmte, gilt das Ablegen als Bestätigung.
- **Seiten ordnen in der Unterlage selbst** (`src/seiten.ts`, `T().seiten.ordnen/zurueck/nachholen`): Fenster „Seiten ordnen“, „Reihenfolge umkehren“, für viele mit Liste vorher. Reihenfolge des Schreibens: neue Datei daneben und zurückgelesen → EIN Registerschreiben (Datei, Prüfsumme, Text, Original) → voller Text als eigene Datei; bis dahin steht er als
  `textOffen` am Dokument und wird beim Start nachgeholt. Das Original bleibt an der Unterlage (`original`, wie Familienakte 2.28.136), beim Ordnen wird nichts gelöscht. Unterschrieben, geschützt, offener Entwurf, gemeinsamer Tresor: unverändert, mit Grund. In der Dokumentansicht: **nur umgeordnet = keine Fassung**,
  alles andere (Markieren, Drehen, Entfernen, Text ändern) wie bisher eine Fassung. Gelesener Text trägt seit 0.9.72 einen Seitenvorschub zwischen den Seiten (`SEITENWECHSEL`); älterer wird an der Textebene geteilt, ein reiner Scan dafür noch einmal gelesen.
- **Regeln nach der unabhängigen Prüfung (28.12.2026):** (1) **Keine Datei wird gelöscht, solange ein „Rückgängig“ oder ein Datensatz auf sie zeigen kann.** `seiten.aufraeumen` läuft 8 s nach dem Start und nimmt nur Dateien mit dem eigenen Namen `PDF_<Kennung>_<Prüfsumme>.pdf` weg, älter als ein Tag, auf die weder das Register
  noch eine der fünf Registersicherungen zeigt, und nur, wenn kein Fenster mehr etwas zurücknehmen kann (Web Lock `pa-seiten-rueckgaengig`); „Akte leeren“ nimmt sie sofort mit. `beginLocalPdfEdit` nie nebenbei rufen, es löscht. (2) „Rückgängig“ liest und prüft die alte Datei, bevor es umstellt; geht es nicht, bleibt alles, mit Grund. „Wie vorher.“ sagt nur `rueckWort`
  (`{ n, offen, grund }`). (3) **„Original zurückholen“** (`seiten.original`, im Menü der Unterlage und in „Seiten ordnen“), auch nach einem Neustart, mit Rückgängig; `seitenStand` am Dokument merkt, wie Datei und Text aus dem Original entstanden, damit der Text mitgeht. (4) Gelesener Text wird beim Ordnen nie durch kürzeren oder anderen ersetzt (`nichtsVerloren`), gleich viele
  Absätze sind keine Seiten; sonst bleibt er und die Unterlage steht in `ohneText`. (5) Eigener Text in der Notiz wird nie gekürzt. (6) Die Auswahl gehört zu dem Ordner, in dem sie entstand; gezählt wird, was die Knöpfe ändern.
- **„Seitenfolge prüfen“** (Akten, auch für Markierte): Regeln in `src/seitenfolge.ts`, **byte-gleich aus der Familienakte** (`lib/seitenfolge.ts` @ c573bc4, Pin `src/seitenfolge.herkunft.json`, nur `node tools/seitenfolge.mjs --quelle …`). Ohne KI, ohne Netz, ohne Texterkennung; Unterlagen ohne Text je Seite werden gezählt, nicht geraten.
- **Beträge mit Leerzeichen:** „1 624,38“ auf einem Bon ist 1.624,38 und nur mit zweiter Stelle sicher, in einer Mitteilung der Bank nicht eindeutig; „Verbrauch 1.318,75 kWh“ ist kein Betrag (`src/haushalt/bon.ts`, `meldung.ts`). Der gemeinsame Betragskern gehört dem Datei-Organizer.
- **Probe `kalender-serie-0962` war am Monatsende rot** (der Kalender zeigt den laufenden Monat, „Urlaub“ in fünf Tagen lag im nächsten); kein Fehler der App. Sie läuft jetzt an zwei festen Tagen und in der CI (Teil `kalender`). **Regel: Proben mit „in n Tagen“ stellen die Uhr.**
- Proben `akten-0972` (A–I, GEGEN=1–8) und `seiten-0972` (A–K, GEGEN=1–12), Bestand `tests/bestand-0972.cjs` (eine Person, 600 erfundene Unterlagen), CI-Teile `akten` und `seiten`. Fotos `docs/vorschau/akten-0972/`. Nicht am Gerät, nicht an echten Scans.

## 0.9.71 (26.12.2026, HS-NEU) – Zweig `claude/pa-0971`, Fassung 0.9.71 (Code 161), nicht ausgegeben

- **Beträge (28.12.2026, Zweig `claude/pa-0971-betraege`):** aus „1624,38“ ohne Tausenderpunkt wurde im gemeinsamen Kern 624,38. **Regel: Beträge liest nur der Kern des Organizers** (`centAus`, `textFunde`, `betragFunde` aus
  `klone/datei-organizer/lib/betraege.ts`, Klon 0.4.64 @ `fc2e75d`), nie ein eigenes Muster. **Stift** (`echtStift`, überall derselbe, auch „Einordnen“ im Fenster): Beträge mit Rolle, Hauptbetrag, dazulegen, entfernen, dazu das Datum; der erkannte Text steht
  daneben, ein Tipp auf einen Betrag darin setzt ihn ein; gelb = steht so nicht im Text. Geschrieben in einem Zug (`src/betraege.ts` `setzen`): Dokument, Notiz (`Betrag:`/`Beträge:`), Protokoll „Beträge geändert“; Geändertes trägt
  quelle „du“. KI (`kisort.fertig`), Organizer (Klon und `nachtragen`) und Nachrechnen überschreiben es nicht; auch „Rückgängig“ beim Einordnen dreht die Beträge in der Notiz nicht zurück. Stand der falsche Betrag genauso in der Steuermappe,
  zieht er dort mit. Die Steuermappe gibt jetzt Beträge mit Rolle an BookLedgerPro weiter (fehlte bis 0.9.70). Die Suche findet „1624,38“ und „1.624,38“. **Nachrechnen** (Menü ⋯ „Beträge“, Auswahl „Beträge prüfen“): `T().betraege.pruefen` rechnet in
  Stücken von 40 ms mit den Regeln der Familienakte (`lib/betraege-nachrechnen.ts` im Klon), Liste vorher → nachher, Sicheres angehakt, Rückgängig; einmal nach dem Update eine Zeile auf der Startseite, nur bei sicheren Funden
  (`pa_betraege_geprueft_v1`); nach „Text lesen“ ein Knopf in der Leiste. Seit Familienakte 2.28.145 meldet ihr Sichern selbst eine Hintergrundaufgabe an: in `tresor.js` ersetzt sie `src/arbeit-ersatz.ts` (die Hülle meldet schon), „Stapel prüfen“ nimmt den echten Baustein. Proben `betraege-0971` 39 (GEGEN=1–4), `nachrechnen-0971` 25 (GEGEN=1–5), CI-Teil `betraege`. Fotos `docs/vorschau/betraege-0971/`. Nicht am Gerät.
- **⛔ Datei-Organizer 0.4.62 (Klon @ `f9a1c63`), Datenverlust in der Liste:** endete die App kurz nach dem Trennen hart, fehlten Briefe in der Liste, der Scan galt als fertig, und das Aufräumen löschte ihre Dateien (nachgestellt an der ausgegebenen 0.9.70, im Rahmen
  der Akte; die Originale blieben). Jetzt steht erst die Liste, dann gilt der Scan als erledigt. Was ohne Eintrag daliegt, bleibt und wird genannt („getrennte Briefe aus …“).
- **Regel: wer die Liste des Organizers von außen leert, sagt, dass es Absicht war.** „Akte leeren“ merkt die Briefe in `pa_do-briefe-weg-v1` und vergisst die Stapel-Merker (`organizerBriefeWeg` in `app.js`); sonst fragte der Organizer danach „Fehlt dir etwas?“.
  Damit geht auch, was in 0.9.70 nicht ging: denselben Ordner nach dem Leeren noch einmal trennen.
- **„Backup einlesen“ nimmt die jüngste vollständige Sicherung** (`sicherungenFinden` in `src/tresor.ts`), egal ob Einzel-Backup oder automatische; bis 0.9.70 ging ein altes Einzel-Backup vor. Vor dem Passwort stehen Zeit, Zahl der Dateien und Art da, jede andere lässt
  sich wählen (jedes Einzel-Backup hat ein eigenes Passwort). Vollständig heißt: Kopfdatei oder Manifest da (schreibt der Klon zuletzt); Angefangenes wird übergangen und genannt. **⛔ `kopf.createdAt` einer automatischen Sicherung ist das Datum der
  Einrichtung**, ihre Zeit steht in `Zweiter_Ort.json`. Das Gelernte liegt nur in Einzel-Backups und kommt aus dem jüngsten daneben mit, wenn das Passwort passt. Probe `tests/einlesen-0971.cjs` 9 (GEGEN=1, 2 → rot), Fotos `docs/vorschau/einlesen-0971/`.
- **Start der Web-Fassung (PageSpeed mobil 54):** der Sprung der Startseite (0,773 nachgemessen) ist weg (0,019). Zwei Ursachen: der Abstandhalter `#main::after` stand im leeren Hauptteil oben und sprang aus dem Bild; der Kopf wuchs um 56 px, sobald die Knöpfe
  kamen. **Regel: was `app.js` in Kopf oder Hauptteil zeichnet, hat vorher schon seinen Platz** (`app.css` „Start ohne Sprung“; wächst der Kopf, die Höhen dort nachziehen). **⛔ `sprache.js` lief in zwei Fassungen nebeneinander:** der Kalender-Rahmen lud sie ohne `?v=`,
  nach einem Update ohne Worker bis zu 10 Minuten lang die alte (an 0.9.70 nachgestellt). Jetzt trägt `rahmen/kalender/index.html` die Fassung – **bei jeder neuen Fassung mit erhöhen**, `test-native` prüft es. Kleines Zeichen (`logo-basic-120.webp`, 3 statt 22 KB), Glocke erst
  nach dem ersten Bild (`nachDemBild`, mit Frist für den Hintergrund). Probe `tests/start-0971.cjs` 17 (GEGEN=1…5 → rot), Job `gegenproben (ablegen)`, Fotos `docs/vorschau/start-0971/`. **Nicht gebaut:** Tresor nach der Oberfläche laden (Hauptinhalt 2,5 statt 5,5 s),
  `tresor.js` teilen, `noindex` (SEO 63, bleibt so) → `docs/VORSCHLAG_2026-12-26_START-WEB-SCHNELLER.md`.
- **⛔ Halbes Inhaltsverzeichnis im Pro-Tresor (bis 0.9.70, alle Pro-Apps):** endete eine App hart beim Schreiben, war das Fach danach dauerhaft „beschädigt“. Das Paket `de.familyprojekt.tresor` hat dafür einen eigenen Pin (`android/tresor-paket.herkunft.json`, nur über
  `node tools/tresor-paket.mjs --quelle <Workflow-PDF-Pro> --stand <sha>`), es kommt nicht mehr aus dem Klon der Familienakte. **Bei jedem Nachzug eines Klons gilt: das Paket gibt es im Bau genau einmal.** `EingangAblage` muss `umbenennen` und `vorgang` durchreichen (sonst schützt es nicht).
  **Regel: die Akte öffnet einen Tresor nur über `TresorBefund.oeffnen`, jede Antwort geht durch `mit(…)`, jeder Aufruf in JS über `paTresor()`** – dann steht der Hinweis da (`tresorMelden`, `#tresor-befund`), nie still. Dateien ohne Eintrag werden auf Tipp genannt, eingetragen nur durch erneutes
  Weitergeben, gelöscht wird nichts. Ein Tresor-Aufruf läuft immer über den einen `worker` des Plugins; ein falsches Passwort fragt neu, mit Zusatz bei halbem Passwort-Platz (`TresorBefund.nochmal`). Jeder Stand meldet sich je Gerät einmal, danach steht bei „Pro-Tresor“ eine ruhige Zeile, bis die
  andere App neu geschrieben hat. **⛔ Für ein eigenes Fach mit Inhalt nie `fachAnlegen`, nur `fachEinziehen`:** die Leer-Prüfung des Pakets kennt `.pbv` nicht, es entstünde still ein zweiter Schlüssel (`test-native` prüft jeden Weg im Bau);
  die Akte hat kein eigenes Fach, Private Brain geht schon diesen Weg. Fehlt eine Schlüsseldatei oder wurde sie ausgetauscht, sagt ein Satz, was zu tun ist (`TRESOR_SATZ`). Proben `TresorHeilenTest` 8 und `BestandPrivateBrainTest` 3 mit einem Bestand aus 0.9.70 (`TresorBestand0970.java`), (Tresor, den das Paket aus 0.9.70 wirklich beschädigt hat: öffnet wieder, nichts fehlt, nichts doppelt; Erzeuger `tools/nachstellen/TresorHalb0970.java`), `tests/tresor-befund-0971.cjs` 41 (GEGEN=1…4 → rot), Emulator `TresorAnschlussTest` (Seite bis Speicherzugriff, gestellter Speicher `ProbeSpeicher` nur im Debug-Bau, Lauf „Paket im Emulator“), Fotos
  `docs/vorschau/tresor-befund-0971/`. **Grenzen:** Private Brain im Rahmen schreibt jetzt auch geschützt, heilt ein schon beschädigtes eigenes Fach seit 1.0.82; Windows hat in der Akte keinen Pro-Tresor. SD-Karte und Gerät ungeprüft.
- **Suche nach Bedeutung, wenn das Sprachmodell nicht mitspielt** (Fund im Rezeptbuch, hier nachgestellt): antwortete es nie, endete „Sucht …“ nie; ein einziger gescheiterter Abschnitt legte sie ganz lahm, und die Einstellung sagte trotzdem „an ✓“. Jetzt: Wächter je Rechnung (`rechnenRoh` in
  `src/tresor.ts`, siehe nächster Punkt), Gescheitertes wird übergangen, gezählt („5 von 6 Unterlagen“, `bedeutung.befund`) und bei der nächsten Frage oder über „Noch einmal“ neu versucht; Treffer der Wörter im gelesenen Text bleiben stehen. **Regel:
  „bereit“ nur über `bedStandText`, grün nur mit Zahl („alle 550 ✓“, sonst „320 von 550“).** Probe `tests/suche-frist-0971.cjs` 16 (GEGEN=1…4 → rot), Job `gegenproben (ablegen)`. Ein Aus-Schalter fehlt in der Akte (es gibt nur Einrichten). Mit echtem Modell und am Gerät ungeprüft.
- **Verstummt das Sprachmodell mitten im Betrieb** (wie nach Standby), wird es EINMAL frisch geladen und genau beim hängenden Abschnitt oder der Frage weitergemacht; erst dann Meldung mit „Noch einmal“ (geht ohne Internet, solange das Modell da ist). Ab etwa 20 s je Abschnitt, 30 s je Frage;
  das Laden hat bis 240 s, für das Lesen insgesamt gibt es keine Grenze. **Regel: langsam ist nicht stumm** – die Frist wächst mit dem gemessenen Tempo (sechsfach, höchstens 120 s), jede Antwort des Rechners setzt sie zurück, gezählt werden nur wache Sekunden. Nach drei Neuladen ohne 20 Antworten dazwischen ist Schluss.
  Probe `tests/suche-stumm-0971.cjs` 12 (echte Laufzeit des Kerns, gestellter Worker, Zeitraffer; GEGEN=1…4 → rot), Job `gegenproben (ablegen)`. Mit echtem Modell und am Gerät ungeprüft.
- **Bestand der Suche nach Bedeutung** (gemessen mit 3.300 Abschnitten: Neustart rechnet nichts neu, ein hartes Ende verliert nichts): **⛔ Ein voller Speicher meldet sich oft erst beim Festschreiben und nur als `abort`; wer nur auf `error` hört, wartet endlos** (Fehler bis 0.9.70).
  **Regel: kleine Merker im Browser nur über `src/merk-db.ts`** (hört auf `abort`, mit Frist). Voller oder defekter Speicher: gerechnet wird im Arbeitsspeicher weiter, gesagt einmal (`ABLAGE_SATZ`), ist wieder Platz, kommt es ohne neues Rechnen nach; ebenso erkannter Text von Scans.
  Reste geänderter und entfernter Unterlagen gehen nur aus dem Suchindex, erst wenn alles fertig ist und nach drei Tagen (`resteEntfernen`, sonst kostete eine kurz unlesbare Datei Stunden). Dauerhaften Speicher fordert der Kern der Familienakte schon an. Offen: die Vektoren liegen
  unverschlüsselt; einen eigenen Schlüssel für die Akte gibt es nicht (entschieden 26.12.2026). Probe `tests/suche-bestand-0971.cjs` 18 (GEGEN=1…5 → rot), Job `gegenproben (ablegen)`.
- **Private Nutzung und Bildschirmsperre** (Klaus 26.12.2026 über HS-NEU, Wortlaut fest): „Für die private Nutzung gedacht: … Für Kunden- oder Personaldaten ist diese App nicht gemacht.“ steht als erster Punkt im Haftungsausschluss (`rechtliches.html`) und in der Hilfe bei Fassung und Rechtlichem
  (`data-privat`); „Schalte am Gerät eine Bildschirmsperre mit PIN ein. …“ hinter ⓘ in „Tresor & Sicherung“. **Entschieden: einen eigenen Schlüssel für die Akte gibt es nicht.** Probe `tests/recht-0966.cjs` 50 (GEGEN=1…3 → rot), Fotos `docs/vorschau/recht-0966/*-0971-*`.
- **Klon `privat-brain-pro` @ `7cef671`** (1.0.82, PR #227 dort, Zweigstand auf Ansage von HS-NEU; Pin auf den main-sha mit dem Nachweis): geschützter Tresor mit eigenem Hinweis-Fenster, 20 s Frist der Suche, „gelesen: n von m“. **Regel: am Pro-Tresor arbeitet in dieser App genau EIN Thread** – der von Private Brain
  (`TresorFaden`), `PaTresorPlugin` nimmt ihn über `AkteTresorFaden` (eigene Klasse der Hülle im Paket des Klons, sonst nicht sichtbar); vorher waren es zwei. `ziel` (Speicher der Sicherung) läuft daneben. `test-native` prüft beides.
- **Stand 26.12.2026:** alles gebaut (Punkte 1–3, Tresor-Paket @ `1b9049d`, Suche, Private Brain 1.0.82). Voller Lauf auf `615f138` 112 von 112 grün, Emulator (Lauf 51961380112: Bank, Tresor, Hintergrund, Paket) grün. **Lehre:** der volle Lauf hier prüft die Quellseiten, die CI das gebaute Paket (`tools/native/web-paket.mjs`, Pro-Zeichen); Startzeit und Bilder darum immer auch am Paket messen, und ändert sich eine Zeile, auf die eine ältere Gegenprobe zielt, diese mitziehen. Im Paket gilt im Kopf `bilder/logo-pro-120.webp`. Offen: Filter der Bank-Mitteilungen (mit HS-GELD); „Oberfläche vor dem Tresor laden“ kommt in eine spätere Fassung.
- Probe `tests/organizer-hartes-ende-0971.cjs` 7 (echter Organizer im Rahmen, Ordner in Node nachgestellt; GEGEN=1, 2 → rot; gegen 0.9.70: 3 rot), Job `gegenproben (uebergabe)`. Am Gerät ungeprüft.

## Gerätetest 0.9.69 → 0.9.70 (25.12.2026, HS-WPP) – Zweig `claude/pa-0970-vorbereitung` (PR #286), Fassung 0.9.70 (Code 160), **veröffentlicht 26.12.2026** Android und Windows (Läufe 51867908383, 51870456744, ausgelöst von HS-NEU), Nachweis `docs/VEROEFFENTLICHUNG-0.9.70.md`, nicht erneut ausgeben; nächste 0.9.71 – Code 161

- **⛔ Ähnlicher Text allein ist nie „schon da“** (Datenverlust, Fund der FA, hier nachgestellt): ein neuer Formularbrief (gleiches Formular, anderes Datum) galt als die ältere Unterlage und wurde nicht gespeichert, wenn
  diese keine `herkunft` trug. Nur Prüfsumme und `herkunft` zählen. Berichtigt im Kern der FA 2.28.144 (nachgezogen). Gleiche Herkunft gilt nur mit der Größe beider Quelldateien. Probe `organizer-herkunft-0955` 20 (GEGEN=1…4 → rot), jetzt im Job `gegenproben (uebergabe)`.
- **Sicherung nie falsch grün:** `seitSicherung` (`src/tresor.ts`) vergleicht den Registerstand mit dem Fingerabdruck der letzten gelungenen Sicherung; neue Unterlagen zählen ab dem Stand beim **Beginn** der Sicherung. Ab `SICHERN_AB`
  (20) ungesicherten aus einer Übergabe sichert die Akte von selbst, nur an das gewählte Ziel. **Ziel vorher prüfen** (`SicherungsZiel.java`, `PaTresor.ziel`): Speicher, Ordner oder Freigabe fehlt, je eigener Satz und Knopf. Eine Zeile
  (`sichZeile`, `#sich-lauf`) geht mit und bleibt am Ende stehen. Nachholen (`sichernNachholen`) beim Zurückkehren und jede Minute, solange die App offen ist. Die Zeile nennt Dateien, Menge und Restzeit in den Worten des Kerns (`stand`).
- **Ablegen:** Titel statt Dateiname, Balken und Rückwärtszähler (`ordLauf`), alles gesperrt, „Anhalten“ nach dem laufenden Brief (`lauf.halt`), Fenster darf zu. **Ein Lauf hält seine Quelle selbst fest** (`lauf.quelle`), ein zweiter Ordner geht
  währenddessen nicht: er ersetzte sie, eine gleichnamige Datei wäre statt des Briefs abgelegt worden. Schlussmeldung bleibt, nennt Doppelte mit Namen, wird nach einem Tipp daneben zum schmalen Streifen (`.klein`).
- **APK halbiert (322,6 → 154,8 MB, unsignierte Ausgabe):** `tools/native/gleiche-dateien.mjs` legt gleiche Dateien ab 20 kB zusammen, `GleicheDateien.java` (Capacitors `RouteProcessor`) öffnet das behaltene Exemplar. **Was Java selbst aus dem Paket
  liest, steht in `FEST`**; `test-paket.mjs` sucht bei jedem Bau nach neuen Stellen. Klone im Repo bleiben byte-gleich, Windows und Web unverändert. Grenze in der CI 170 MB. Lauf „Paket im Emulator“ (ohne Netz, alle 267 Pfade, Worker, Rahmen, Film).
- **Startseite:** Bereiche in einem festen Raster, alle gleich groß; lange Namen in ganzen Wörtern: kleiner, Kurzname (`BEREICH_KURZ`), Silbentrennung (`TRENNEN`) nur als letzter Ausweg, voller Name im title. `tests/rahmen.cjs` prüft das. „Neu“ nennt die Unterlagen des jüngsten Tages (`frischAbgelegt`).
- **Zurück-Zählung (eigener Fund):** `history.go` wirkt verzögert; ging in der Lücke ein Fenster auf, konnte die App ihre Seite verlassen. `zurAbgleich` wartet jetzt auf den Sprung.
- **⛔ Falle:** `esbuild` meldet eine doppelte Benennung (Import und eigene `const`) nicht. Beim Import aus dem Klon prüfen, ob der Name in `src/tresor.ts` schon vergeben ist.
- **Standby (gemessen im Browser, am Gerät nur beobachtet):** die Ablage hängt nicht am Neuzeichnen; eingefroren steht sie und läuft danach von selbst weiter. Hintergrund-Dienst kommt mit dem Baustein von Private Brain (Fassung 9): Dienst und Wake
  Lock allein genügen nicht, nach fünf Minuten friert die WebView ein. Mit ihm ist `document.hidden` während einer Aufgabe immer false – nichts Wichtiges nur an `visibilitychange` hängen.
- Proben `ablegen-0970` 27, `sicherung-0970` 32, `startseite-0970` 31, `zurueck-0970` 4, `test-paket` 11, alle Gegenproben rot, CI-Job `gegenproben (ablegen)`. Fotos `docs/vorschau/{ablegen,sicherung,startseite}-0970/`. Am Gerät ungeprüft.
- **`sichKarteNeu`:** beginnt oder endet eine Sicherung von selbst, zieht eine offene Karte „Tresor & Sicherung“ nach (sonst blieb „Sichert …“ gesperrt). Lange Bereichsnamen haben zwei Kurzstufen (`BEREICH_KURZ`) und eine
  kleinste Schrift: Geräte und CI haben breitere Schriften als diese Umgebung, die Probe stellt das nach.
- **Antwort an den Organizer (HS-WPP 25.12.2026):** je Datei `schonDa: true` (Text „Lag schon in der Privaten Akte.“), wenn der Brief schon in der Akte lag (Prüfsumme oder Herkunft); ab Datei-Organizer 0.4.62 bleibt er dort, bis man es
  bestätigt. Neu Abgelegtes trägt die Marke nicht. Probe `organizer-antwort-0968` 11 (GEGEN=3 → rot).
- **Zwei angefangene Sicherungen (Gerätefund 25.12.2026):** die erste Sicherung nach dem Einrichten lief unsichtbar, die App wurde neu geöffnet, die Sicherung beim Öffnen begann eine zweite. Gefunden dazu: wer den Speicher mitten in einer Sicherung
  wechselte, sah **grün für einen leeren Speicher** (der Klon schrieb das „gelungen“ des alten Laufs in die neue Einrichtung); zwei Fenster sicherten zugleich und räumten einander weg. Jetzt: `sicherAllein` in `src/tresor.ts` (Web-Sperre über alle
  Fenster, fällt beim Neuladen), Einrichten, Wechseln und Beenden nur zwischen zwei Läufen (`wechselAllein`), **jede Sicherung über `sichernZeigen`** (auch die beim Öffnen, ab 1,5 s sichtbar; sperrt die übrige App nicht mehr). Ein angefangener Ordner
  derselben Kennung verschwindet mit der nächsten geprüften Sicherung.
- **Klon `familienakte` @ `f899907`** (2.28.144, main, #484). **Falle beim Nachziehen:** braucht eine übernommene Java-Datei eine neue Klasse des Klons, muss sie in `tools/native/klon-quellen.mjs`
  (`Datentraeger` fehlte, der Android-Bau brach ab). `test-native` prüft das jetzt vorher.
- **Kern der Sicherung (Familienakte 2.28.144):** `backupNamenSetzen("private-akte")` – Ordner `Private-Akte_Vollsicherung_…`, `Private-Akte_Register`, `Private-Akte-Pro-…apk`, kein lesbarer Text darin nennt noch die Familienakte (`kopfNachziehen` ändert den Satz in schon
  eingerichteten). Früher Gesichertes bleibt lesbar, die nächste geprüfte Sicherung räumt es weg. Scheitert der Speicher, steht das sofort da (`zielFehlt`), nicht erst nach der Kopie auf dem Gerät; bricht er mittendrin weg, sagt die Zeile genau das
  (`ausgefallen`). Zu wenig Platz auf dem Gerät: die Kopie dort entfällt mit Hinweis (`ausgelassen`), die Sicherung zählt. Angefangene Ordner einer früheren Einrichtung nennt die Karte (`[data-sich-angefangen]`), entfernt wird nur nach Rückfrage.
  **Nicht lesbar ist weder grün noch „nicht eingerichtet“:** ist der Stand der Akte nicht zu lesen, sagt die Karte das; ist die Einrichtung nicht zu lesen, bietet sie „Noch einmal lesen“ statt „Speicher wählen“ (sonst entstünde eine zweite mit neuem
  Passwort). **Fehlt eine Datei der Akte im Speicher**, ist die Ampel rot mit ihrem Namen, die ältere Sicherung bleibt liegen, auch „Backup erstellen“ nennt sie. Einen Umzug in den gemeinsamen Tresor bietet die Akte nirgends an (HS-NEU 25.12.2026).
  Probe `sicherung-name-0970` 19 (GEGEN=1…7 → rot), Fotos `docs/vorschau/sicherung-name-0970/`. **Falle:** eine Aktion `data-a` gibt es nur einmal (`angefangen-weg` war schon vergeben und hätte still das Falsche getan).
- **Schlusszeile der Sicherung** (`sichFertig`): zählt, was wirklich darin liegt (alles ohne das seit ihrem Beginn Neue), und ist dann nicht grün (unabhängige Prüfung 25.12.2026: „✓ 14 gesichert“ bei 4). **Regel: nie `echt.liste.length` am Ende als gesicherte Zahl nehmen.**
- **Notfallschlüssel:** steht vor der ersten Sicherung da und wird gemerkt (`pa_notfall_offen_v1`, nur auf dem Gerät), bis man „Ich habe ihn“ tippt; „Mehr Möglichkeiten“ › „Neuer Notfallschlüssel …“ erstellt mit dem Passwort einen neuen
  (`kopie.notfallNeu`), er gilt für Sicherungen ab dann, die Akte sichert gleich neu; Fenster und Blatt sagen, dass das alte Blatt bis dahin gebraucht wird. Eigener Text des Notfallblatts. Geht nie an die KI (`seiteLesen`). Probe `sicherung-ziel-0970` 18 (GEGEN=1…5 → rot).
- **Suche (Wunsch vom 25.12.2026, am Tablet rund 17 Abschnitte je Minute, 2862 Abschnitte):** je Unterlage gibt es ein **kurzes Stück** (Titel, Bereich, Notiz, 450 Zeichen Text) und die langen Abschnitte; gerechnet wird in dieser Reihenfolge: kurze Stücke
  im passenden Bereich (`bereicheZu`) und bei Wort-Treffern → alle kurzen → die langen. Nach jeder Stufe stehen Treffer da, gesucht wird am Ende immer überall (`motor`, `rechenLauf` in `src/tresor.ts`). Gemessen an 557 erfundenen Briefen: erste Treffer
  nach 71 Stücken mit 36 000 Zeichen statt 1193 Abschnitten mit 1,7 Mio. Zeichen (gestellter Rechner, am Gerät ungeprüft). Gerechnetes bleibt in `PrivateAkteSuche1`; neu eingeordnet = ein Stück neu. Vorrechnen nach dem Öffnen und Ablegen (`bedVorrechnen`), Pause beim
  Ablegen und Sichern und unter 30 % Akku. Mehrere Abschnitte zusammen rechnen kann der Rechen-Worker des Klons nicht. **Alltagswörter** kommen aus dem Kern der Familienakte
  (`lib/alltagswoerter.ts`, eine Quelle; „AU“ neben „HU“ ist nie eine Krankschreibung); `src/such-woerter.ts` ergänzt nur, was dort fehlt (Perso, GEZ, Stromrechnung …), und die Bereiche. Titel, Art und Textanfang stehen vor beiläufiger Nennung (`trefferRang`); passt etwas dem Sinn nach klar besser, steht es davor; die Liste springt nicht.
  Probe `suche-0970` 33 (GEGEN=1…6 → rot), Fotos `docs/vorschau/suche-0970/`.
- **Lange Arbeit im Hintergrund (Baustein Fassung 9 aus Private Brain Pro):** `native/pro-hintergrund.js` ist die byte-gleiche Kopie aus dem Klon (`npm run bau`, `bau:pruefen`), Plugin und Dienst kommen mit dem Klon, neu im Manifest `WAKE_LOCK`. **Regel: jede Arbeit,
  die länger als ein paar Sekunden dauert, läuft über `hintergrund(art, titel, halt)`** (Ablegen, Sichern, Backup, Einlesen, Text lesen, Übergeben, Suche; Vorrechnen nur am Ladegerät) und meldet ihr Ende im `finally`. „Anhalten“ gilt für alles, was läuft;
  Sicherung und Backup werden zu Ende geschrieben. Probe `hintergrund-0970` 15 (GEGEN=1…3 → rot), im Emulator `HintergrundTest` (sechseinhalb Minuten dunkel).
- **Klon `privat-brain-pro` @ `2e4a509`** (1.0.81). **KI-Richter:** Private Brain sperrt ihn seit 1.0.79 selbst und hält `SbkimMatch` fest; `richterAus` brach daran ab, Schalter und direkter Weg waren im Rahmen wieder offen (Probe `ki-richter-aus-0961` rot, nie
  ausgegeben). Jetzt greift jeder Schritt für sich. Keine neuen Adressen nach draußen (Adressen beider Stände verglichen), `brain-ki-maske-0966` 33.
- **Falle in der CI:** ein gemerkter Ordner aus dem Browser-Speicher (OPFS), nach dem Neuladen wieder benutzt, lässt dort den Browser abstürzen – Neustart in Proben ans Ende.

## Kartenzahlungen aus den Mitteilungen der Bank-App (24.12.2026, HS-GELD; Klaus: „nur Abbuchungen, damit ich sofort sehen kann, ob meine Karte benutzt wurde“) – Zweig `claude/pa-bankmeldungen` (PR #284, enthält #283, auf dem Stand von #286), mit 0.9.70, **veröffentlicht 26.12.2026**

- **Nur Android, ab Werk aus.** `BankMeldungDienst` (Manifest `enabled="false"`), `BankAblage` (verschlüsselt, Schlüssel im Schlüsselspeicher, kein Backup), `BankMeldungen` (ohne Android prüfbar), Plugin `PaBank`. Portemonnaie › Konto › „Kartenzahlungen sofort sehen“: App wählen, dann in Android erlauben.
  **⛔ Regel: der Paketname wird vor jedem Blick in den Inhalt geprüft; kein Protokoll, kein Netz, keine Mitteilung wird gelöscht oder beantwortet.** TANs, Codes, Freigaben werden nie aufgehoben. `test-native` prüft das.
  **⛔ Regel: nur Erlaubtes** (Prüfung vom 25.12.2026: smsTAN, Codes und „autorisieren?“ kamen vorher durch). Aufgehoben wird nur eine abgeschlossene Kartenzahlung mit genau einem Betrag, sonst fällt die ganze Mitteilung weg, auch wegen eines Knopfs oder einer Nebenzeile; schon Wartendes wird beim Abholen gesiebt.
  Eine Zahl wie ein Code (6 bis 8 Stellen, getrennt oder hinter „:“) verwirft alles, andere lange Zahlen fallen aus dem Text. Muster wortgleich in `BankMeldungen.java` und `src/haushalt/meldung-filter.ts`, neue Wortlaute in `tests/bank-mitteilungen.tsv` (beide Seiten lesen sie).
  Vor der App-Wahl steht offen da, was gelesen wird. Ausschalten löscht Wartendes und sagt es, wenn es nicht klappt; Wählen, Löschen und Aufheben laufen unter einer Sperre. „Neu anfangen“ schaltet das Lesen aus. Die Mitteilung bleibt auf dem Gerät, **die Buchung daraus kann der Co-Pilot sehen** (`geld_nachsehen`): der Datenschutztext sagt das.
- **Zählt einmal:** Die Mitteilung beantwortet die offene Frage zu einem Bon, hängt sich an eine vorhandene Buchung oder wird „vorgemerkt“; ein späterer Bon oder Auszug hängt sich an. Name egal, wenn Betrag und Tag eindeutig sind (`zurMeldung`), sonst Frage. **Regel: quittiert wird erst nach dem Schreiben;** die Kennung bleibt an der Buchung (`meldung`), auch Herausgenommenes kommt nicht wieder.
  Gleicher Laden, Betrag und Tag noch einmal gemeldet (`nochmal`): die App fragt „Ist das derselbe Betrag?“, zählt nie still und lässt nie still weg.
- **Grenzen:** im Zweifel wird verworfen, auch echte Zahlungen (Laden auf „…tan“, sechsstellige Filialnummer, „wird“, „nicht“, „bitte“), der Auszug bringt sie. Fremde Währung, Abheben und zwei Beträge in einer Mitteilung werden nicht gebucht (bringt der Auszug). Handy und Tablet zählen noch getrennt (Briefkasten fehlt): bis dahin nur auf EINEM Gerät einschalten. Wortlaut der echten Bank und Gerät ungeprüft; im Emulator mit erfundenen Mitteilungen (`BankMeldungDienstTest`, im Lauf „Paket im Emulator“). Neue Zeile in der Datenschutzerklärung, von Klaus bestätigt 25.12.2026 (Auskunft HS-GELD).
- Proben `tests/bankmeldung-0970.cjs` 58 (gestelltes Plugin; GEGEN=1…6 → rot), `einkauf-rechnen` 55 (GEGEN=4…6), `BankMeldungenTest.java` 6 (263 erfundene Mitteilungen), Fotos `docs/vorschau/bankmeldung-0970/`.

## Was habe ich gekauft (24.12.2026, HS-GELD; Klaus: „sodass ich am Ende eine Liste habe von den Dingen, die ich eingekauft habe … als Serienscan, also als Stapel“) – Zweig `claude/pa-haushaltsbuch-2`, PR #283, mit 0.9.70, **veröffentlicht 26.12.2026**

- **Artikel** liest der Bon-Leser aus Mein-Rezeptbuch (Klon `rezeptbuch` @ `ebf8b2a`, nur `bon.mjs`, `kosten.mjs`, `LICENSE`; Verbesserungen dort), `src/haushalt/artikel.ts` rechnet in Cent und hält sie gegen die Endsumme. **Regel: der Rest steht als „Nicht gelesen“ da, nie erfunden; Artikel berichtigen ändert nie den Betrag der Buchung.**
  Sie liegen an der Buchung (`artikel`: n, a, c, m, e, x = Pfand/Tüte), eigene Namen im Datensatz „Haushaltsbuch“ (`namen`, bleiben bei „neu anfangen“). Bons aus 0.9.69 werden einmal nachgelesen (`artikelNachtragen`).
- **Reiter „Einkäufe“:** Monatsliste je Ware, Suche über alle Monate, günstigster Einkauf, „So nennen“, Tabelle.
- **Stapel und mehrere Bons auf einem Blatt** (`src/haushalt/blatt.ts`, nur aus der Lage der Wörter: `seitenWorte` in `src/text-lesen.ts`): getrennt wird nur, wo beide Teile für sich ein Bon mit eigener Endsumme sind; Kartenbeleg und zweite Seite eines langen Bons gehören dazu.
  Vorher galt ein Stapel als ein Bon. Schlüssel je Bon „Unterlage#Nummer“, an der Buchung `teil` und `seite`.
- **Offene Fragen sind gemerkt** (`offen` im Datensatz): ein Stapel wird nie zweimal gelesen. Alle Bons eines Durchgangs sind EIN Schreiben (`aufnehmen`).
- **Prüfcode der Kasse** (QR „V0;…“, `src/haushalt/code.ts`, `vendor/jsqr` 1.4.0 Apache-2.0, erst beim Gebrauch geladen): nur wenn der Text nicht reicht und genau ein Code auf der Seite steht; gemerkt werden nur Betrag, Zahlart, Tag.
- Im Portemonnaie lassen sich mehrere Dateien auf einmal wählen. Die Meldung klebt nicht mehr oben (am Handy lag sie halb unter dem Kopf).
- **Grenzen:** höchstens 60 Seiten je Datei; ein Bon zählt als Ganzes in ein Fach; echte Bons, echter Scanner und Gerät ungeprüft, ebenso ob ein Prüfcode vom Thermopapier bei 200 bis 300 dpi lesbar ist. Einkaufsliste erst nach Runde 3.
- Proben `tests/einkauf-rechnen.mjs` 32 (GEGEN=1…3 → rot, Job `klone`), `tests/einkauf-0970.cjs` 41 (GEGEN=1…3 → rot, Job `datenschutz`), Fotos `docs/vorschau/einkauf-0970/`.

## Haushaltsbuch im Portemonnaie, Runde 1 (24.12.2026, HS-GELD; Klaus: „ganz einfach, aber perfekt … komplettes Haushaltsbuch im Portemonnaie“) – Zweig `claude/pa-haushaltsbuch-1`, Fassung 0.9.69 (Code 159), **veröffentlicht 24.12.2026** Android und Windows (Läufe 51682795417, 51683449921, ausgelöst von HS-WPP), Nachweis `docs/VEROEFFENTLICHUNG-0.9.69.md`, nicht erneut ausgeben; nächste 0.9.70 – Code 160

- **Plan** mit allen sieben Runden und Klaus' Entscheidungen: `docs/PLAN_2026-12-24_HAUSHALTSBUCH.md`. **⛔ Nie Klaus' Bank, Beträge oder Belege in Repo, Proben oder Nachrichten; die App löst nie eine Zahlung aus.**
- **Aufteilung:** `src/haushalt/{rechnen,regeln,bon}.ts` rechnet nur (keine App-Namen, kommt später in die Familienakte), `src/haushalt.ts` speichert (`T().haushalt`), `haushalt.js`/`haushalt.css` zeigen an; Konten und Auszug bleiben in `app.js` (`pmBank`).
  Buchungen sind weiter `payment` (`portemonnaie` = bar, `bank` = Konto), neu und freiwillig `fach`, `stand`, `regel`, `vielleicht`; Fächer, Gelerntes, Regelmäßiges und Stände liegen in EINEM `object` (Merkmal `haushaltsbuch`), also im Backup.
- **Stand = letzter eingegebener oder vom Auszug bestätigter Stand + spätere Buchungen.** Nachtragen setzt einen neuen Stand, der Unterschied steht als „nicht zugeordnet“ da. Regelmäßiges wird nur gerechnet („geschätzt“), nie gespeichert; die echte Buchung ersetzt es. Geschätztes geht nie an BookLedgerPro.
- **Regel: jede Änderung ist EIN Schreiben des Registers** (`schreiben` in `src/haushalt.ts`), jede hat „Rückgängig“.
- **Bons:** alle Wege in die Akte laufen durch `bonsPruefen` (nach `echtLaden`). Ohne Frage gezählt wird nur, wenn Summe, Tag und Zahlart klar sind; sonst eine gelbe Frage. Unterlagen von vor dem Start zählen nie.
  **Regel: Bon-Text ohne Zeilen ergibt keinen Betrag** (durchsuchbare PDFs vom Scanner): Zeilen kommen über `pdfZeilen` in `src/text-lesen.ts`.
- **Doppeltes:** Vorkommen je Schlüssel werden gezählt, nicht nur verglichen (zwei gleiche Umsätze an einem Tag bleiben zwei). Gleicher Betrag mit anderem Namen wird gefragt, nie still zusammengelegt. Eine Auszugszeile wird nie archiviert, sonst käme sie beim nächsten Einlesen wieder.
- **Durchsicht vor der Ausgabe (elf Fälle, alle behoben, `haushalt-faelle-0969`):** `gebucht` = Buchungstag der Bank, er entscheidet, in welchem Auszug eine Buchung steckt (`am` bleibt der Tag des Einkaufs); `paar` verbindet beide Hälften einer Abhebung, Ändern und Herausnehmen gelten für beide;
  mehrere Konten: welches, fragt die App immer; geänderter Tag bei Regelmäßigem: jeder Monat zählt genau einmal (`regelAb`), abgeglichen wird zehn Tage voraus (Gehalt vor dem Ersten); Kassenzahlung ungleich Summe (Barauszahlung, Gutschein) ist nie klar; kurze Namen wie „dm“ sind Namen.
  **Regel: Umsätze vom Tag des eingegebenen Stands gelten als darin enthalten** (die Meldung sagt es). Der Schlüssel des Klons (`umsatzSchluessel`) kennt den Empfänger nicht, `neueZeilen` vergleicht ihn darum dazu.
- **Vier alte Fehler behoben (auch in 0.9.68):** gleicher Umsatz im Auszug fiel weg; von Hand eingetragen und im Auszug zählte doppelt; Umsätze vor dem Anfangsstand zählten mit; Bon nahm Zwischensumme, „Gegeben“ oder Netto. „1.200“ sind zwölfhundert (`centLesen`, nicht `parseEuroToCents`).
- **Regel: Dateifelder des Portemonnaies stehen fest in `index.html`** (`#pm-bon`, `#pm-bon-datei`, `#pm-auszug`): zeichnet die Ansicht neu, während Kamera oder Dateiwahl offen sind, käme die Datei sonst nirgends an. `haushalt.js` lädt nach `app.js`: von dort nur aufrufen, wenn es da ist. **Regel: jedes Skript nach `app.js` holt am Ende selbst nach, was `echtLaden` bei ihm anstoßen wollte** (`if (echt.liste) …`): `dokument.js` tat das nicht, auf einem langsamen Gerät blieb ein unterbrochener Strich bis zum Öffnen der Unterlage liegen (auch in 0.9.68; Fund der CI, Teil `spaet` in `striche-nachtrag-0963`).
- **Grenzen:** Artikel, Stapel und mehrere Bons je Seite kommen in Runde 4, Bankmeldungen und zweites Gerät in Runde 2 (bis dahin führt ein Backup das `object` zweier Geräte nicht zusammen). Bargeld an der Kasse: die App fragt, die Abhebung muss von Hand dazu. Texterkennung nur an erfundenen Bons geprüft, am Gerät ungeprüft.
- Proben `tests/haushalt-rechnen.mjs` (GEGEN=1…4 → rot, im Job `klone`), `tests/haushalt-0969.cjs` 104 (GEGEN=1…3 → rot) und `tests/haushalt-faelle-0969.cjs` 25 (GEGEN=1 → rot, gestellte Uhr), beide im Job `datenschutz`; `probe.cjs` und `verlust-0958` auf die neue Oberfläche umgestellt, Fotos `docs/vorschau/haushalt-0969/`.

## Übergabe: nicht aus jeder Überschrift eine Akte (24.12.2026, HS-WPP; Gerätetest Klaus in der Familienakte: 147 neue Vorgänge) – Zweig `claude/pa-0969-akten` (PR #282, enthält #281), Fassung 0.9.69 (Code 159), **veröffentlicht 24.12.2026** Android und Windows (Läufe 51682795417, 51683449921, ausgelöst von HS-WPP), Nachweis `docs/VEROEFFENTLICHUNG-0.9.69.md`, nicht erneut ausgeben; nächste 0.9.70 – Code 160

- **Ursache:** der Organizer (0.4.60 und älter) nennt bei fast jedem Brief dessen Überschrift als `vorgang`; die Akte legte je Namen eine Akte an (nachgestellt an 0.9.68: 557 Briefe, 150 Überschriften → 150 Akten). Solche Übergaben liegen schon im Pro-Tresor, darum fängt es der Empfänger ab.
- **Regel (`aktenPlan` in `src/tresor.ts`):** offene Akte gleichen Namens wie bisher, auch für alte Briefe. Eine **neue** nur, wenn mindestens zwei Briefe der Übergabe den Namen tragen und der jüngste höchstens zwölf Monate alt ist (Original und Fassung zählen einmal). Sonst steht der Name nur in der
  Notiz („Vorgang: …“), die Suche findet ihn. Gerechnet wird für die ganze Übergabe, nicht je Häppchen. Selbst vergebene Namen werden immer eine Akte: „Akte für alle“ und Index `sicherheit.vorgang` = „von dir“ (ab Organizer 0.4.61; ältere Übergaben tragen es nicht). Schon entstandene Akten bleiben, „Akten“ › Stift › „entfernen“.
- **Fenster:** „n Akten werden neu angelegt: … · Ansehen“, je Akte abwählbar (`[data-ord-akten]`). **Danach** `#ord-fertig`: „n Dateien liegen in …“, ein Tipp springt in den Bereich; steht, bis man springt, schließt oder anderswo tippt, und tritt hinter offene Fenster zurück.
- **Nie eine Frist (Klaus' Regel 24.12.2026):** Kontoauszug, Girokonto, Rechnungsabschluss, Depotauszug, Gehaltsabrechnung – auch wenn der Index eine nennt, außer selbst eingetragen (Grund „von dir korrigiert/geändert/gesetzt“; der Haken „bestätigt“ zählt nicht). `nieFrist`/`fristPruefen` in `src/tresor.ts`, auch beim KI-Plan im Eingang. Eine Kündigung zum Girokonto behält ihre Frist.
- **Fristen (geprüft):** die Übergabe legt nichts in den Kalender, die Frist steht nur in der Notiz. **„Stapel prüfen“ hat das Problem:** ohne Briefdatum und ohne Jahr („bis zum 15. März“) ergänzt der Klon das kommende Jahr („erkannt“, unbestätigt). Kommt berichtigt mit Familienakte 2.28.143, hier nicht doppelt bauen.
- Probe `tests/organizer-akten-0969.cjs` 18 (GEGEN=1 wie 0.9.68, 2 ohne Schlussmeldung, 3 Fristen und eigene Namen wie 0.9.68 → rot; gegen 0.9.68 selbst: 7 rot), `organizer-vorgang` 9, in der CI (Gegenproben im neuen Teil `uebergabe`). Fotos `docs/vorschau/akten-0969/`. Am Gerät ungeprüft.
- **Klon `datei-organizer` @ `207ffbd`** (0.4.61, main, #252): `vorgang` geht nur noch mit Herkunft hinaus (Index-Feld `vorgangVon` „ki“ oder „du“), Kontoauszug und Gehaltsabrechnung ohne Frist; die Web-Fassung wartet auf „pa-organizer-wartet“ und liest den Stand je Datei.

## Was liegt im Pro-Tresor? (24.12.2026, HS-WPP; am Tablet 0.9.68: „Im Pro-Tresor liegt nichts“, die Familienakte meldete 557 Übergaben) – mit 0.9.69

- **Nachgestellt mit dem echten Tresor-Paket (kein Gerät):** das Format der FA 2.28.142 ist in Ordnung, alle 557 kommen an. „Nichts“ stand auch da, wenn (1) die Akte mit einem anderen Tresor verbunden ist, (2) die Übergabe schon
  abgehakt ist – die Marken liegen **im Tresor**, nicht in der App, und bleiben nach „Akte leeren“ und Neuinstallation; dieselbe Übergabe noch einmal zu schicken ändert nichts (FA meldet „abgelegt“), eine neue kommt an –,
  (3) Einträge unlesbar sind (still weggefiltert). Ein beschädigtes Verzeichnis eines Schreibers brach alles ab. Welche Ursache am Tablet vorlag, ist offen.
- **Gebaut:** `EingangLeser.lage(nochmal)` nennt Offenes, schon Übernommenes (je Übergabe Zahl, Quelle, Tag) und beschädigte Verzeichnisse; `EingangAblage` blendet dafür nur beim Lesen die eigenen Marken bzw. andere Schreiber aus (das
  Tresor-Paket bleibt gleich). Fenster `fTresorLage`: Ort, „Anderen wählen“, „Noch einmal holen“, Unlesbares mit Grund in Worten (`tresorGrund`, nie der Code). Beim Start kein Fenster, der Satz steht unter „Tresor & Sicherung“.
  **Regel: nichts still wegfiltern; Anzeigen und „Noch einmal holen“ setzen und löschen keine Marke.** Liegen mehrere Tresore im gewählten Speicher, nennt die Akte sie.
- **Ursache am Tablet (HS-WPP 24.12.):** zwei Tresore auf derselben SD-Karte; die Familienakte schrieb in „Meine Familienakte“, alle anderen Apps benutzen `Family_Projekt_de` (bleibt der gemeinsame). Fehlt das Fach, sagt die Akte „In diesem
  Tresor hat noch keine App etwas für die Private Akte abgelegt“, mit Datenträgername und Kennung (acht Zeichen).
- **„Einmal aus einem anderen Tresor holen …“** (`einmalOeffnen`/`einmalSchliessen` in `PaTresorPlugin`, `einmal:true` an `eingang`/`lesen`/`quittieren`): Ordner wählen, sein Passwort, ablegen, dort abhaken. **Regel: die feste Verbindung bleibt
  unberührt; Ort, Passwort und Freigabe werden nicht gemerkt, es wird keine dauerhafte Freigabe genommen und keine zurückgegeben.** Geschlossen wird, sobald weder Ablegen-Fenster noch Übersicht offen ist (`tresorEinmalZu`).
- **Im Eingang** (Klaus über HS-WPP: für andere muss es einfacher sein): liegt im eigenen Tresor nichts Neues, steht dort „Briefe aus der Familienakte holen“ mit einem Satz. `AndererTresor.finden` erkennt den Tresor am Inhalt: der Ordner
  selbst oder der darüber (eine Ebene; der verbundene zählt nicht, von mehreren gewinnt der mit dem Fach). Von einem Ordner IM Tresor gibt Android keinen Weg nach oben frei → der Satz sagt es, neu wählen. Die Auswahl beginnt auf dem Datenträger des eigenen Tresors.
- Proben `tests/tresor-lage-0969.cjs` 30 (GEGEN=1 → 13 rot, 2 → 2, 3 → 4; ANZAHL=557), `EingangLeserTest` 8 (5 neu, läuft in `android.yml`), Fotos `docs/vorschau/tresor-lage-0969/`. Am Gerät ungeprüft.

## Termine: vorbei statt überfällig (24.12.2026, HS-WPP; am Tablet lauter „Frist · überfällig · 17.12.2026“, auch nach dem Abhaken) – mit 0.9.69

- **Nachgestellt, Ursachen im Kern der Familienakte (dort behoben mit 2.28.143):** jeder geholte Kalendertermin wird als offene Frist angelegt, auch vergangene (30 Tage zurück); derselbe Termin aus zwei Kalendern
  zweimal; Mehrtägiges gilt nach dem ersten Tag als überfällig. Ein fertig gespeicherter Haken blieb in jedem Versuch stehen; verloren ging er nur, wenn die App mitten im Schreiben endete.
- **Hülle (`src/termine.ts`):** was geholt und was vorbei ist, sagt der Kern (`geholterTermin`, `terminVorbei`, `letzterTag`; gilt auch für Vorhandenes) → Art „Termin“, nach dem letzten Tag `vorbei`: nicht in „Als Nächstes“, Kachel, Glocke. **Regel: überfällig werden nur Fristen
  und Aufgaben.** Doppelte stehen einmal da, der Kern hakt sie zusammen ab. `pa_haken_v1` merkt den Haken vor dem Schreiben, der nächste Start trägt ihn nach. Beim Einspielen gewinnt erledigt gegen offen (`erledigtWahl`), außer hier wurde selbst wieder geöffnet.
- Drei oder mehr überfällige Fristen am selben Tag ohne Brief und ohne Kalender: einmal die Frage auf der Startseite („Ansehen“, „Alle: keine Frist“ mit Rückgängig), nie still. Haken aus „Mein Kalender“ trägt der Kern nach (`fristSammlerAnbinden` in `src/kalender-seite.tsx`).
- Nach dem Abhaken im Glockenfeld „✓ erledigt, n weitere“, damit Nachrückendes nicht wie Wiederkommen aussieht.
- **Klon `familienakte` @ `53deae6`** (2.28.143, main, #482; ausgegeben mit dem gleichen Inhalt `f28efe3`).
- Probe `tests/termine-0969.cjs` 26 (GEGEN=1 → 13 rot), `kalender-serie-0962` 32 (Google und Gerätekalender), Fotos `docs/vorschau/termine-0969/`. Am Gerät ungeprüft.

## Eine Person, nicht zwei (24.12.2026, HS-WPP) – mit 0.9.69

- `gleichePerson` des Kerns (FA 2.28.143, `lib/ich-abgleich.ts`): passt ein Name zu genau einer Person, ist sie es („Mustermann, Max“, „M. Mustermann“, Umlaute); zwei Treffer, anderer zweiter Vorname oder sen./jun. → `personKlaeren` fragt, nie still zusammenlegen.
  Gilt beim Einordnen, bei „+ Person“ und beim erneuten Übergeben. In der Liste steht ein Name aus der Notiz bei der passenden Person (`personenGenannt`), verknüpft wird dabei nichts. Probe `tests/person-gleich-0969.cjs` 10 (GEGEN=1 → 9 rot).

## Tempo bei 600 Unterlagen, Arbeitszeichen (24.12.2026, HS-WPP; Klaus: „die Fehler gleich bei Privatakte beheben“) – mit 0.9.69

- **Gemessen** (600 erfundene Unterlagen, Rechenleistung sechsfach gedrosselt, vorher → nachher; Block = so lange nimmt die Seite keinen Tipp an): Ansicht „Akten“ 3,4 s → 0,1 s; Tipp auf eine Person 7 bis 9,6 s → 0,2 s; Suchfeld je Buchstabe 1,1 bis 1,6 s → 0 bis 0,2 s; Laden 2,4 s → 0,1 s;
  „Finden“ 1,1 bis 1,6 s → 0,15 s (die Suchtexte macht `sucheVorbereiten` nach dem Laden nebenbei fertig); Start 5,2 s → 2,4 s; Speichern (Titel, Person, Absender) 8,3 s → 4,5 s, dabei höchstens 0,2 s am Stück; Bedeutungssuche mit gestelltem Rechner über 280 s → 7,5 s beim ersten Mal, 0,8 s je weitere Frage. Sie startet nie von selbst.
- **⛔ Regel: was je Unterlage UND je Person/Akte/Zeile gebraucht wird, einmal je Stand rechnen** (`jeStand` in `app.js`; `zuordnung`, `bereicheMerker`). Kein `echt.liste.find/filter` in einer Schleife über Unterlagen, kein `new RegExp` und kein `toLocaleDateString` je Zeile. Trefferlisten zeigen 60, der Rest auf Tipp.
- **Regel: das Register je Vorgang nur einmal lesen.** `T().alles()` liefert Liste, Zuordnung, Termine, „Als Nächstes“ und Posten aus einem Lesen; neue Wege nehmen `daten` als Angabe entgegen. Vorhandene Verknüpfungen nicht noch einmal bestätigen: jede schreibt das ganze Register.
- **Bedeutungssuche** (`korpusBauenJetzt`): Gelesenes und Gerechnetes bleibt je Unterlage, nach einer Änderung kommt nur diese neu; ein Auszug unter 19 500 Zeichen ist der ganze Text, die Datei bleibt zu; nie zwei Läufe zugleich; Seitenzahlen kommen nach (`bedeutung.seiten`). `readMeaningCorpus` des Klons las je Datei das ganze Register.
- **Arbeitszeichen** (`arbeitet(text)` in `app.js`, `#pa-arbeitet`): ab 0,3 s Rechenrad, Ring ums Logo und kurzes Wort auf der Versionszeile (Aussehen der Familienakte), beim Start schon in `index.html`. Jeder Aufruf braucht sein Ende im `finally`. Viele kurze Arbeiten gelten als eine (`NACHLAUF`), neben „k von n“ beim Übernehmen schweigt es (Fund der FA: das An und Aus bremste).
- **Der Rest beim Speichern** ist das sichere Schreiben und Zurücklesen des Registers im Kern; nicht umgehen. Die Wortzählung von Sage hält bei 1800 Abschnitten rund 0,5 s an.
- Probe `tests/tempo-0969.cjs` 14 (GEGEN=1 Zuordnung wie 0.9.68, 2 ohne Zeichen, 3 einzelnes Lesen → rot), in der CI. Am Gerät ungemessen.

## Viele Übergaben aus dem Pro-Tresor (24.12.2026, HS-WPP; am Tablet stand die Übergabe bei „0 von 557“) – Fassung 0.9.68 (Code 158, PR #279), **veröffentlicht 24.12.2026** Android und Windows (Läufe 51599131899, 51599993726, ausgelöst von HS-WPP), Nachweis `docs/VEROEFFENTLICHUNG-0.9.68.md`, nicht erneut ausgeben; nächste 0.9.69 – Code 159

- **Holen:** gelesen wird vorher nur noch die Sortierung; Name, Größe und Prüfsumme stehen im Vertrag (`organizer.ausTresor`), jede Datei kommt erst beim Ablegen einzeln. Vorher lagen alle zugleich im Speicher.
- **Ablegen in Häppchen zu 25** (`TRESOR_HAPPEN`): jedes liegt fertig samt Akte in der Akte, bevor seine Marken gesetzt werden; die Sortierung bekommt ihre Marke zuletzt. Endet die App mittendrin, kommt genau der Rest wieder.
- **Drei Verlustwege behoben (alle auch in 0.9.67):** Gescheitertes bekam die Marke „übernommen“ (jetzt `nicht` aus `uebernehmen`); Fenster zugemacht und dann einen anderen Ordner abgelegt hakte die Übergabe im Tresor ab (`tresorEing.fuer`);
  von zwei verschiedenen Dateien gleichen Namens ging eine verloren. **Regel: eine Marke bekommt nur, was in der Akte liegt oder bewusst nicht gewählt ist.** Dazu: ein ähnlicher Brief derselben Übergabe ersetzt nie einen gerade abgelegten (`lauf.zugeordnet`).
- **Nicht Angehaktes** kommt weiter nicht wieder, das Fenster sagt vorher, wie viele es sind (`[data-ord-weg]`).
- **`EingangLeser.java`** (Hülle, das Tresor-Paket bleibt gleich): das Inhaltsverzeichnis wird einmal gelesen statt bei jeder Datei zweimal. Mit dem Tresor-Code gezählt (557 Dateien): Ordnerabfragen je Datei 33 → 12, geöffnete Tresordateien 4 → 1, dieselben Prüfungen.
  `senden` an Familienakte und Private Brain schreibt das Verzeichnis weiter je Datei neu.
- **⛔ Regel: „abgelegt“ meldet die Akte erst, wenn die Datei in der Akte liegt.** Der Organizer ab 0.4.60 nimmt Gemeldetes aus seiner Liste, samt eigener Kopie und getrenntem Brief. **Verlustweg, auch in 0.9.67:** die Antwort kam schon beim Öffnen des Fensters; nach „Sortieren“ ›
  „An die Private Akte übergeben“ › „Abbrechen“ waren alle Dateien aus dem Organizer weg und nicht in der Akte (nachgestellt). Jetzt `ordAntworten` nach dem Schließen, je Datei: abgelegt · nicht angehakt · abgebrochen · Grund. `pa-organizer-wartet` hält die Frist der Brücke (120 s) an. Der Organizer als eigene Web-App kennt nur ja/nein: ja nur, wenn alles abgelegt ist.
- **Weitergeben an Familienakte und Private Brain** (`anFamilienakte`): `indexFuer` der Familienakte 2.28.142 nimmt Einträge (`eintragFuer`: Name, Größe, Prüfsumme der gesendeten Bytes), die Pfade stehen flach darin (Dateien aus Unterordnern verloren ihre Angaben). Geht die Sortierung nicht mit, gilt keine Datei als übergeben;
  der nächste Versuch nimmt denselben Bezug (`pa_organizer_bezug_v1:<Ziel>`). Kennung im Tresor aus Inhalt, Name und Übergabe: vorher wies er dieselbe Datei mit geänderten Angaben als Konflikt ab.
- **Gleicher Name und gleiche Größe ist kein Beweis** (`andereDatei`, FA 2.28.142): eine andere Datei galt als „schon in der Akte“ und fehlte dann.
- **Klone** `datei-organizer` @ `e748366` (0.4.60) und `familienakte` @ `c1d6c9a` (2.28.142, Endstand von Familienakte #480, Inhalt gleich deren main `f5ad0a6`; neue Klasse `SafOrdner` in `klon-quellen.mjs`). **Bei jedem Nachzug der Familienakte prüfen, ob sich Aufrufe geändert haben** – der Bau prüft keine Typen.
- Gemessen im Browser: 557 Dateien zu 300 KB in gut zwei Minuten, rund 0,2 s je Datei. **Am Gerät ungemessen.**
- Proben `tests/tresor-viele-0968.cjs` 11 (GEGEN=1, 2, 3 → rot; `ANZAHL=557`), `organizer-antwort-0968.cjs` 9 (echter Organizer im Rahmen; GEGEN=1, 2 → rot), `organizer-125` 28 (GEGEN=3 → rot), alle im Job `datenschutz`; `EingangLeserTest.java` 3, Fotos `docs/vorschau/tresor-viele-0968/`.

## Titel nach dem Schema, zwei Rollen verdeckt (23./24.12.2026, HS5 und HS-WPP; Klaus: „auch bei bereits sortierten soll der Dateiname angepasst werden … dasselbe dann für die Privatakte“) – Fassung 0.9.67 (Code 157, PR #277), **veröffentlicht 24.12.2026** Android und Windows (Läufe 51477107343, 51478031257, ausgelöst von HS-WPP), Nachweis `docs/VEROEFFENTLICHUNG-0.9.67.md`, nicht erneut ausgeben

- **EIN Namensschema**, `lib/namen.ts` des Datei-Organizers (byte-gleich im Klon der Familienakte `lib/sortierkern/namen.ts`): „Art · Absender · TT.MM.JJJJ“, Kontoauszug mit Konto-Ende und Zeitraum, Gehaltsabrechnung mit Person und Monat.
  Die Akte baut nichts nach, alles kommt aus dem Klon der Familienakte (`schema-name.ts`, `titel-schema.ts`). **Übergabe:** Index-Feld `titelVonHand` = true → Name bleibt genau; false → nach dem Schema; fehlt es → wie bisher.
- **„Titel anpassen (n)“** in „Deine Unterlagen“ › „Auswählen“ (`schemaKnopf`, `T().vorbild.schema`, Fenster `fVorschau`): nur Unterlagen aus dem Organizer, nie von selbst; alt → neu, Haken, Rückgängig. Nichts angehakt = alle. Titel, die von Hand
  sein könnten, sind nicht vorausgewählt. Der Absender zählt, wie die Akte ihn zeigt (Verknüpfung vor Notiz). Bereich, Personen, Dateiname und Datei bleiben.
- **`T().dateiHinaus(id)` heißt jetzt wie der Titel** (`ausgabeName`: „ · “ wird „ - “, höchstens 120 Zeichen); wer den alten Dateinamen braucht (Bearbeiten in Workflow PDF), nimmt `originalName`. Eine Druck-Funktion für echte Unterlagen hat die Akte nicht.
- **„ähnlich wie …“** vergleicht bei Schema-Titeln den Dateinamen (`vergleichsName`): zwei Rechnungen desselben Tages heißen zu Recht gleich.
- **Maske:** Namen und Nummern unter zwei Rollen als Überschrift („Vermieterin Mieterin“, „Käufer Verkäufer“) – `rollenSpalten` aus dem Klon, beim Sortieren gibt die Hülle die Funde mit. **Die Masken im Rahmen (Organizer 0.4.59, Private Brain) haben die Regel nicht.**
- Klone `datei-organizer` @ `7c64dc4` (0.4.59), `familienakte` @ `77ef4f5` (2.28.141); `workflow-pdf` bleibt bei 1.2.16, Private Brain Pro 1.0.78 (106 Dateien) kommt später.
- Proben `tests/titel-schema-0967.cjs` 12 (GEGEN=1, 2 → rot), `tests/rollen-0967.cjs` 7 (GEGEN=1 → 4 rot), Fotos `docs/vorschau/titel-schema-0967/`. Am Gerät ungeprüft.

## Klon-Nachzug ohne neue Fassung (23.12.2026, HS5) – nach 0.9.66, geht mit 0.9.67 in APK und Windows

- **Grund:** beide Quellen haben Prüftexte bereinigt, hier nur nachgezogen. **Regel: Prüftexte und Kommentare nur mit erfundenen Angaben.** Fällt anderes auf: an HS5 melden, nie ausschreiben.
- Klon `datei-organizer` @ `74e4aeb` (0.4.57: Verträge sind keine Gesundheitsunterlage, „An Claude senden“ ohne Endlosschleife, Seitenwechsel bei „Direkt mit Claude“), Klon `familienakte` @ `311d2d1` (2.28.140, mit
  2.28.139: Maske für Listen und Suchtreffer). `dateiNamen` und `langeKetten` der Hülle bleiben, bis sie nachgemessen sind.
- Beschriftungen („Name: …“), zwei Personen nebeneinander und beim Sortieren alle Straßen verdeckt die Maske der Quellen jetzt auch selbst; die Regeln der Hülle bleiben als zweites Netz. Die Gegenproben `felder-0964` 1, `dateinamen-0964` 2 und
  `strassen-0962` 1 schalten darum beide ab (`__maske16Aus`, `__zweiNamenAlt`, `__maske11Aus`), sonst blieben sie grün. **Regel: der Schalter muss genau den geprüften Fall wieder lesbar machen**, nicht irgendetwas anderes. CI: `gegenproben` in drei Teilen.
- Probe `probe.cjs`, Hilfe-Seite: sie bekommt einen erfundenen offenen Punkt dazu; vorher war sie nach jeder Ausgabe rot, weil dann alles abgehakt ist.
- „Geschenkbox und Sicherung“ erst wieder nach Freigabe durch HS5 laufen lassen.

## Fassung 0.9.66 (Code 156), PR #273 – **veröffentlicht 23.12.2026** Android und Windows (Läufe 51299222677, 51300262396, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.66.md`, nicht erneut ausgeben; nächste 0.9.67 – Code 157

- **Drin:** „Text ändern“, Markieren in voller Fassung, Kyrillisch von selbst, pro-pdf-rein 9 (Bausteine @ Workflow PDF Pro `66e0cf5`, main); Rückfrage bei fremder Sprache und zwei Personen nebeneinander (Klon `familienakte` @ `6fd61814`, main, 2.28.138; was nur mit #474 kommt, folgt in 0.9.67); Klon `datei-organizer` @ `59fd747`
  (0.4.55, main: Lesekern, Mikrofon, Maske). Beschrieben unten bei „Text lesen“ und „Text ändern“, dort steht zum Teil noch 0.9.64: mit 0.9.64 kam nur, was in `docs/VEROEFFENTLICHUNG-0.9.64.md` steht.
- **Tastatur-Hilfe (Android):** `TastaturHilfe.java` samt Test byte-gleich aus Workflow PDF Pro (Pin und Werkzeug wie `FensterRaender.java`: `tools/fenster-raender.mjs`), zwei Stellen in der `MainActivity`. Bleibt die Tastatur nach dem Antippen eines Textfelds zu, verlangt die App die Verbindung einmal neu.
  **Grenze:** sie sieht nur das Hauptfenster (`elementFromPoint` liefert über einem Rahmen den Rahmen), in Organizer, Workflow PDF, Kalender und Private Brain hilft sie nicht (an HS5 gemeldet). `test-native` 95; Java nur in der CI gebaut, am Gerät ungeprüft.
- **Tasten-Streifen** (`TastenStreifen.java`, gleicher Pin): Android 15 mit dunklem System zeigt die drei Tasten auf hellem Grund kaum; nach `FensterRaender.anInhalt` und zuletzt in `onConfigurationChanged`. Manifest: `windowSoftInputMode="adjustResize"`. Die geerbte MainActivity von Private Brain hat
  nichts davon, es läuft nur einmal (Probe). `Falz.java` wird nicht übernommen (HS5).
- **Rufnummern hinter einer einzelnen Zahl** („3. Januar 2027 04321 / 98 76 54“, Fund Workflow PDF Pro, auch in 0.9.65 nicht erkannt): `T_AUCH` in `src/maske-schutz.ts`. „Version 0123.45678“ wird mit verdeckt (Punkt-Schreibweise wie „04321.987654“), der Rückweg stellt es her. Probe `telefon-0963` 21.
- **Kern Workflow PDF 1.2.16** (Klon `workflow-pdf` @ `31bdc01`, main; löscht das gemeinsame Bildmodell nie mehr still, `caches.has/open` gehen durch die Brücke): `WFP.wegeAus` und `kiMaskePflicht` gesetzt, bevor `app.js` lädt. Die Datenschutzseite des Kerns ist eine eigene Seite ohne Brücke; `tools/rahmen-bauen.mjs` erzeugt dafür `rahmen/workflow-pdf/impressum.html`, die Brücke lenkt den Link dorthin.
- **Datenschutzerklärung der Akte berichtigt** (`rechtliches.html`): sie behauptete noch, es gebe keine Verbindung zu KI, Kalender oder Postfach. Abschnitt 6 nennt jetzt jede Verbindung, Abschnitt 7 das Relais („vorgesehen“ höchstens 7 Tage, der Server wird noch eingestellt), „Lizenz“ die fremden Bestandteile (aus den Paketen gelesen). Klaus hat dem Text zugestimmt (über HS-WPP, 23.12.2026).
  **Regel: neue Verbindung nach draußen = Zeile in Abschnitt 6.**
- **Beim Sortieren gehen die Rufnummern der Hülle vor:** die Maske der Familienakte hält „04321 555111 / 0171“ für eine Nummer und ließe den Rest der zweiten stehen (an FA gemeldet).
- **Keine Fußzeile mehr (Klaus 23.12.2026 über HS5: „in den Einstellungen, da es sich nicht um eine Internetseite handelt … es geht um Platz“):** `rechtliches.html` steht unter ⋯ › „Impressum & Datenschutz“ (zwei Tipps, Web, Android, Windows), in den Einstellungen und in der Hilfe. Ein Sperrbild hat die Akte nicht.
  Dabei behoben: in den Einstellungen tat der Eintrag nichts (seit 0.9.59; `zu()` geht im Verlauf zurück und bricht den Seitenwechsel ab – **nie `zu()` vor `location.href`**). `#main::after` 7,25 rem, sonst läge der letzte Knopf unter dem ✦. Probe `tests/recht-0966.cjs` 32 (GEGEN=1 → 6 rot, 2 → 6), im Job `datenschutz`, Fotos `docs/vorschau/recht-0966/`.
- **Hülle zur Familienakte 2.28.138** (fällt mit 2.28.139 weg, dann nachmessen): `dateiNamen` läuft wieder auf allen Wegen, und Buchstabenketten ab 1000 Zeichen bekommen vorher einen Platzhalter (`langeKetten`; die Maske rechnete daran bis 10 s).
- **Offen für 0.9.67 (HS5):** Klartext-Kopien geteilter Dateien im App-Cache beim Start aufräumen (WPP ab 1.0.34); „Im Netz antworten“ in Private Brain bei gesperrter Ablage; Text zu Mails in der Trefferliste.
  **„Direkt mit Claude“ im Organizer im Rahmen** verliert die Vorschläge beim Seitenwechsel und beim Schließen des Rahmens (am Code gelesen: `useStand` in `src/ki-sortieren.tsx` des Klons legt den Stand erst im setState-Updater ab, der nach dem Abbau nicht mehr läuft). Kommt aus dem DO; beim Nachzug das Schließen des Rahmens mit prüfen. Der Co-Pilot der Akte ist nicht betroffen.
- **Doppeltipp zählt nach der Zeit des Fingers** (`e.timeStamp` in `dokument.js`), nicht nach der Verarbeitung: auf einem beschäftigten Gerät wurden zwei schnelle Tipps sonst nicht erkannt (CI 23.12.2026).
- **Doppelt verdeckt (Prüfauftrag HS-WPP):** nicht betroffen; beim Übersetzen läuft schon Verdecktes ein zweites Mal durch die Maske, der Rückweg stimmt (in `gespraech-0966`, GEGEN=4).
- **⛔ Regel (Lehre von HS-WPP): einen neuen Stand der Maske im ganzen Gespräch vergleichen, nicht nur Satz für Satz.** Unterlage offen, mehrere Nachrichten, Suche, Verlauf, zweite Unterlage. Der Vergleich gegen 0.9.65 (167 Gespräche, je rund 1000 Anfragen) zeigte: nichts Persönliches neu lesbar,
  aber in 39 von 40 erfundenen Briefen stand **in beiden Fassungen** eine Angabe lesbar da. Behoben in der Hülle (`src/maske-schutz.ts`, geht über `torSichern`): **Ausschnitte** (Suchtreffer, Eingang, Notizen) sind eine Zeile ohne Zusammenhang – die Maske bekommt ihre ganze Unterlage als `kontext` dazu
  (`Stueck.kontext`, geht nie hinaus); **Tabellen mit „ · “, „ – “, „ / “** (`tabellenPunkte`); **Nachname hinter verdecktem Vornamen** („⟦NAME-1⟧ von der Heide“, `nachnamenRest`). **Regel: wer der KI einen Ausschnitt gibt, gibt der Maske den ganzen Text dazu.**
  Offen: Mail-Trefferliste (nur Betreff und Anriss, kein ganzer Text da), verstümmelte Nummern („0 43 21) 98 76 54“). Der Suchbaustein kommt aus der Familienakte, dort gemeldet. Verdeckt wird beides, was die ganze Unterlage und was der Ausschnitt allein hergibt (sonst wäre „Hinrichs-Böttcher Jorin Wolkenstein“ im Treffer neu lesbar). Probe `tests/gespraech-0966.cjs` 22 (GEGEN=1 → 9 rot, 2 → 2, 3 → 8, 4 → 10), im Job `datenschutz`.
- **Private Brain im Rahmen und das Internet (nachgesehen 23.12.2026 am Klon `008a3d7`):** Mycel und Pinnwand verbinden sich erst nach einem Tipp (45 s offen: keine Verbindung). Dann gehen Karte, Gerätename, Fragen und Nachrichten hinaus, bei „Antworten: an“ die Namen passender Dateien und Mails;
  im öffentlichen Raum unverschlüsselt, das Relais `relay.family-projekt.de` gehört dem Betreiber. Das Mycel nutzt ab Werk nur dieses. Pinnwand, gemessen an den fertigen Paketen (Zettel abgeschickt, Relais gestellt): Android (und die veröffentlichte Web-Seite, derselbe Bau von Private Brain) nehmen Kimboard, lesen bei vier fremden Relais mit und schreiben nur auf das eigene. **Unser Windows-Paket nimmt die Quellseite** (`web-paket.mjs` ohne `--android`), die Private Brain so nie ausliefert: dort lief bis 0.9.65 `pinnwand-widget.js` und schickte Zettel auch an vier fremde. **Regel: Verhalten von Private Brain am fertigen Paket messen, nicht am Klon.**
- **Windows ohne die alte Pinnwand (HS5 23.12.2026):** `brainQuellseite` in `web-paket.mjs` nimmt im Paket heraus, was auch der Bau von Private Brain herausnimmt: die alte Pinnwand und den Service Worker (dazu `apps/`, `sw.js`); findet er die Stellen nicht, bricht der Bau ab. Der Klon bleibt gleich.
  **Falle:** der Service Worker der alten Seite antwortet zuerst aus seinem Vorrat, nach dem Update käme die alte Seite wieder; `brainVorratWeg` (`app.js`, nur in der App) meldet ihn schon beim Start ab (nicht erst beim Öffnen: das hielt den Rahmen rund 0,8 s auf). **Die CI prüft am Windows-Paket, `voll`-Läufe hier an der Quelle:** wer am Paketbau etwas ändert, lässt die Schritte des Jobs `datenschutz` vor dem Hochladen auch am Paket laufen (`ki-richter-aus-0961` wartete dort auf die alte Pinnwand; läuft jetzt in der CI an beiden). Ob WebView2 ihn je angenommen hat, ist am PC ungeprüft. Unter Windows gibt es damit keine Pinnwand, bis dort die gebaute Seite läuft.
  Sonst trägt die Quellseite keinen weiteren alten Weg nach draußen (KI-Wege und KI-Richter sind gesperrt, ✦ „Direkt mit Claude“ ist aus, Google-Sprache nirgends angeschlossen, Mycel nur eigenes Relais). Es fehlt ihr aber die Sperrliste für Verbindungen (CSP) der gebauten Seite. **Offen, eigener Schritt nach 0.9.66 (HS5):** Windows nimmt wie Android die gebaute Seite von Private Brain – bringt CSP und Kimboard mit.
  Probe `tests/windows-pinnwand-0966.cjs` 10 (baut das Paket, schickt einen Zettel, spielt das Update durch; GEGEN=1 → 6 rot, 2 → 2 rot), im Job `datenschutz`. Das Suchmodell lädt beim Öffnen von selbst. Offen bei Klaus: wie lange das Relais speichert (gehört in Abschnitt 7).
- **Private Brain im Rahmen: KI nur mit Maske (Datenschutz, eigener Fund, auch in 0.9.65; HS5 23.12.2026: sperren).** Mit eigenem Schlüssel gingen Dateitext („KI zu …“), Bilder zur Beschreibung (Mistral) und – nur unter Windows, die gebaute Seite liest auf dem Gerät – Seitenbilder zur Texterkennung
  (Mistral, Google Vision) unverdeckt hinaus. Gesperrt in der Hülle (`kiNurMitMaske`, `kiWache` in `app.js`), der Klon bleibt gleich: der Versand selbst ist zu, Text an Mistral geht nur aus den drei Mail-Skripten, die vorher verdecken. Ein neuer Aufrufer im Klon ist damit von selbst zu.
  Die Sperre steht vor dem Laden der Seite, auch nach dem Neuladen im Rahmen. **„KI zu …“ ist im Klon `008a3d7` unverdeckt** (gemessen: Name, Anschrift, IBAN in der Anfrage); laut PB verdeckt dessen neuer Stand das – beim Nachzug nachmessen, dann darf dieser eine Weg wieder auf (die Bild-Wege nie) und Abschnitt 6 der Datenschutzerklärung zieht mit. Probe `tests/brain-ki-maske-0966.cjs` 33 (gestellter Schlüssel, ganzer Weg; GEGEN=1 → 20 rot), im Job `datenschutz`, Fotos `docs/vorschau/brain-ki-maske-0966/`.

## Rufnummern in jeder Umgebung (23.12.2026, Datenschutz, eigener Fund, ergänzt von FB, HS-WPP, PB) – Zweig `claude/pa-0965-rufnummern`, Fassung 0.9.65 (Code 155, PR #274), **veröffentlicht 23.12.2026** Android und Windows (Läufe 51252984091, 51254513555, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.65.md`, nicht erneut ausgeben

- **Leck, auch in 0.9.63 und 0.9.64:** am Satzende hinter Komma, Strich, Zahl, Datum („Anna, 0171 9876543. Danke.“, „- 04321 987654.“) und ohne Leerzeichen („Handy-0171 …“, „melden,0431 …“, „Nr. 4711,04321 …“, „03.01.2027/0171 …“, „Fax04321 …“) blieb die
  Nummer im Co-Piloten, beim Kopieren und im Stapel lesbar, oft auch beim Sortieren. Die Regel der Maske für das Satzende schließt Komma, Strich und Ziffer davor aus (Schutz der IBAN-Gruppen).
- **Behoben in der Hülle** (`src/maske-schutz.ts`): `SATZENDE`, und `T_GESTALT` erkennt eine geklebte Nummer an ihrer eigenen Gestalt (Handynummer, Vorwahl mit abgesetztem Rest, 00 mit Land). Nach „Ziffer + Leerzeichen“ gilt das nicht, nach „RE-“/„KD-“ nicht. Unangetastet bleiben IBAN, Karte, Datum, Betrag.
  Zwei Nummern mit „/“ dazwischen werden beide ganz verdeckt. Fällt weg, wenn die Quelle (FA) es kann. **Die Masken im Rahmen (Organizer, Private Brain) haben die Regeln nicht**; beim Nachzug von Private Brain müssen `telefonStellen`, `restNummern` und `rufNummern` aus dessen `index.html` mitkommen, mit Probe (Hinweis PB).
- **Grenze:** eine Festnetznummer ganz ohne Trennung direkt hinter Ziffer und Zeichen („Nr. 4711-0432198765“) bleibt lesbar, sie ist von einer Belegnummer nicht zu unterscheiden.
- Probe `tests/telefon-0963.cjs` 20 (1265 Texte am Satzende, 1232 geklebte, alle drei Wege; GEGEN=4 ohne diese Regeln → 2 rot).

## „Text lesen“ (22.12.2026, Wunsch von Klaus über HS-WPP) – Zweig `claude/pa-0964-text-lesen`, Fassung 0.9.64 (Code 154, PR #271), **veröffentlicht 23.12.2026** Android und Windows (Läufe 51242081043, 51243862186, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.64.md`, nicht erneut ausgeben

- **Gemischte PDFs:** `textLesen` (`src/text-lesen.ts`) entscheidet je Seite: unter 20 Zeichen Textebene (unter 120, wenn ein Bild darauf liegt) wird die Seite erkannt, weiße Seiten nicht; eine kurze Textzeile derselben Seite (Stempel) bleibt dabei.
  Lässt sich eine Seite nicht erkennen, behalten die übrigen ihren Text (`offen`). Vorher galt die Textebene für das ganze PDF, die Scan-Seiten fehlten.
- **„Text lesen (n)“** bei „Auswählen“ und „Text lesen“/„Text neu lesen“ im Steckbrief (`fTextLesen`, Leiste `#leseleiste`): `T().textNachlesen` liest eine nach der anderen, jede steht sofort (Kern `dokumentVolltextSetzen` des Klons: voller Text und Auszug);
  „Anhalten“ wirkt nach der laufenden Seite, nichts Halbes. Ersetzt wird nur durch längeren Text, außer man hakt „Vorhandenen Text ersetzen“ an. Die Datei bleibt Byte für Byte. Läuft nur, solange die Akte offen ist (kein Android-Dienst).
- **Sprache von Hand** (Deutsch, Englisch, Russisch; Pakete liegen im Klon). **Kyrillisch erkennt die Akte je Seite selbst (0.9.66)** (Baustein `vendor/dokument/native-ocr-schrift.js`, byte-gleich aus Workflow PDF Pro, dort `docs/OCR-SCHRIFT.md`), wenn Deutsch gilt: beim Ablegen, „Text lesen“, Markieren und „Text ändern“ auf Scans;
  deutsche und englische Seiten bekommen keinen zweiten Versuch. Unsere 90-s-Grenze gilt für die Lesung mit Deutsch, der zweite Versuch hat eigene Fristen im Baustein (`uhren` in `src/text-lesen.ts`). Organizer, Workflow PDF und „Stapel prüfen“ im Rahmen lesen mit ihrem eigenen Lesekern.
- **Grenze (Kern der FA, gemeldet):** die Wortsuche findet kyrillische Wörter nicht.
- **Klon `datei-organizer` @ `cce30a9`** (0.4.54, #237: eigene Dokumentansicht, PDFs ohne Reste, Maske). **Bearbeitete Fassung mit Original:** Index-Feld `fassungVon` = SHA-256 des Originals; das Original geht auch unbestätigt mit
  (Angaben, die ihm fehlen, von der Fassung), beide werden mit „Fassung von“ verknüpft (`fassungVerknuepfen` in `src/tresor.ts`), Originale zuerst. Eine Fassung wird nie über Herkunft oder ähnlichen Text einem vorhandenen Dokument
  zugeordnet, sonst ginge sie verloren. Gilt auch auf dem Weg an Familienakte und Private Brain. Neue Datenbank des Organizers im Rahmen: `PrivateAkteDateiOrganizerStriche1` („Akte leeren“ nimmt sie mit). Probe `tests/organizer-fassung-0964.cjs` 8 (GEGEN=1 → 5 rot).
- Beide Proben laufen im Job `datenschutz`.
- **Name hinter einer Beschriftung (Datenschutz, Hinweis Familienbüro über HS5, auch in 0.9.63 lesbar):** „Bitte prüfen. Name: Jorin Mooskamp“, „- Name: …“, „Absender:“, „Von:“, „Mitarbeiter:“ … blieben lesbar, weil die Maske „Name:“ nur am Zeilenanfang kannte. Behoben in der Quelle (FA 2.28.138,
  `namenAusFeldern`, `namenHinterAnrede`, `tabelleOhneTrenner`). **Beim Sortieren** rechnet die Maske des Datei-Organizers: dort gibt die Hülle die Funde der FA-Maske als bekannte Namen mit (`ausFeldern` in `src/tresor.ts`, Schalter `__feldNamenAlt`), bis der Organizer nachgezogen hat; ebenso braucht nur
  noch das Sortieren `GROSSNAME`. **Grenzen:** seltener Vorname ohne Beschriftung („Betreff: Kündigung Jorin Mooskamp“, F1); einzelner Nachname hinter „Absender:“. Probe `tests/felder-0964.cjs` 11 (31 Beschriftungen, 1686 Texte; GEGEN=1 → 3 rot).
- **Text in einer anderen Sprache (Datenschutz, HS5 22.12.):** die Maske verdeckt nur in deutschen Texten sicher. **⛔ Regel: jeder Weg zu einer KI fragt vorher** (`PAFremdFrage` in `app.js`, EIN Fenster `#fremdfrage` über allem, auch aus den Rahmen; Erkennung `lib/fremdsprache.ts` des Klons über
  `T().fremd`): Co-Pilot (Netzweg `claude-bote.ts` des Klons, jede Runde), Kopieren, „Verbesserungen bündeln“, „Mit großer KI sortieren“ (Kopieren und Datei), Stapel prüfen (`darfHinaus`), Organizer im Rahmen (über `leckPruefen`). `app/fremd-frage.ts` des Klons öffnet dessen eigenes Fenster und wird beim Bau
  durch `src/fremd-frage.ts` ersetzt – sonst hinge der Co-Pilot. Enter, Esc, Zurück = Nein; ein Ja gilt für genau diesen Text, bis die App zu ist. Gezeigt wird der verdeckte Text, die fremden Zeilen markiert. Bei „offen“ keine Frage. **Grenze:** „KI beim Schreiben“ in Private Brain fragt nicht.
  Probe `tests/fremdsprache-0964.cjs` 36 (GEGEN=1 → rot), Fotos `docs/vorschau/fremdsprache-0964/`. Beide im Job `datenschutz`.
- **Straßen und Rufnummern:** die eigenen Straßen-Muster der Hülle (0.9.62) sind weg, die Quelle kann es seit FA 2.28.138; beim Sortieren gehen deren Funde (`maskeFunde`) mit. **Die Rufnummern-Regel bleibt** (geprüft mit FA @ `6d5e1b8`): nur bei einem Datum mit Jahr vorn („2027-01-03 0049 (0) 171 …“) findet die Quelle
  (`telefonSuchen`) die Nummer noch nicht (an FA gemeldet); kann sie es, fällt die Regel weg. **Eigener Fund, auch in 0.9.63 lesbar:** „am 03.01.2027 04321 / 98 76 54“, „Nr. 5 0049 (0) 171 …“ – auch die Hülle ließ sie stehen, behoben (`T_VOR`). Eigener Fund, auch in 0.9.63: „0049 (0) 171 5550123 40 EUR“ blieb ganz lesbar, weil die 40 zur Nummer zählte und die Einheit dahinter sie ausschloss (`T_VOR_BETRAG`). Probe `telefon-0963` 16.
- **Zwei Personen nebeneinander** („Mara Testfeld        Tilda Osterloh“, zwei Unterschriften in einer Zeile; auch in 0.9.63 lesbar): Co-Pilot, Kopieren und Stapel aus FA 2.28.139; beim Sortieren gehen die Funde (`namenNebeneinander`) mit, weil die Maske des Organizers nur die erste Person ganz nahm.
  Der Organizer im Rahmen hat die Lücke bis zu seinem Nachzug. Grenze: zwei seltene Vornamen ohne Gruß oder Unterschriftslinie daneben (F1).
- **Dateinamen (Hinweis FB über HS5, 23.12.2026, auch in 0.9.63 lesbar):** „Brief_Frau_Mara_Testfeld.docx“, „Testfeld_Mara_Rechnung.pdf“, „Tel_04321_987654.pdf“ – an Unterstrichen erkennt die Maske keine Wörter. Co-Pilot und Stapel: die Quelle selbst seit FA 2.28.139; beim Sortieren (Maske des Organizers) `dateiNamen` in `src/maske-schutz.ts`: es
  sucht im Namen mit Leerzeichen und verdeckt die Stelle, wie sie dasteht. **Grenze (F1):** seltener Vorname ohne Anrede („Vertrag_Jorin_Mooskamp.pdf“). Die Masken im Rahmen (Organizer, Private Brain) haben die Regel nicht. Probe `tests/dateinamen-0964.cjs` 10 (GEGEN=1 → 3 rot, 2 ohne „nebeneinander“ → 1 rot), im Job `datenschutz`.
- **Vergleichsläufe gegen eine alte Fassung** beantworten die Sprach-Rückfrage selbst (`window.PAFremdFrage = async () => true`), sonst warten sie am ersten fremden Text.
- `rahmenHaushalt`: „lädt noch“ (`null`) entscheidet jetzt die Hülle selbst, `haushaltFuerRahmen` liefert seit FA 2.28.138 nie `null`.
- **Je Seite genau ein Aufräumer** (Befund K1 über HS5, 23.12.2026): `tools/rahmen-bauen.mjs` nimmt das eigene `pro-pdf-rein.js` des Kerns aus der erzeugten Startseite (der Klon bleibt gleich), es gilt `vendor/dokument/`. `rahmen/pdf-rein.js` hängt die Meldung an die Akte auch an eine neuere Fassung, die ein Klon mitbringt.
  In der Akte kam die Warnung schon vorher an (unsere Fassung lädt zuerst). **`vendor/dokument/pro-pdf-rein.js` darf nie älter sein als die Fassung im Kern.** Probe `pdf-rein-0960` 98 mit echter Warnung (GEGEN=6 → 2 rot).
- **Klon `workflow-pdf` @ `31bdc01`** (Kern 1.2.16, main; seit 1.2.14 dazu gegenüber 1.2.13: Speicher bei großen Dokumenten, ⟳ räumt nur eigene Vorräte, Maske fürs Übersetzen; seit 1.2.13: PDFs ohne Reste, schiefe Scans, Lesekern 3, Handy-Ränder, KI-Richter nur mit Maske). `data-sicher="aussen"` setzt die Ränder des Kerns im Rahmen auf 0 (gemessen, nichts doppelt). Das Weitertippen beim Drehen kann der Kern selbst, die Wache in `rahmen/wfpdf-bruecke.js` ist weg.
- **Mikrofon blieb nach frühem Stopp an (Fund Workflow PDF Pro über HS5, auch in 0.9.63; nur Whisper „Auf dem Gerät“):** der gepinnte Sprachkern tut bei einem Stopp nichts, solange kein Ton läuft. Schutz in der Hülle: `aufnehmenSicher` und `_vorbei` in `sprache.js`; **Aufnahmen nur über `aufnehmenSicher`.** Eigener Fund:
  im Co-Piloten startete ein zweiter Tipp während der Erlaubnis-Abfrage neu, statt zu beenden (`startet` in `copilot.js`, wie `sprech.startet`). Fällt weg, wenn Mein-Rezeptbuch den Kern behebt. Datei-Organizer und Private Brain im Rahmen haben ihren eigenen Kern und den Fehler bis zu ihrem Nachzug.
  Dazu (Private Brain über HS5): scheitert der Kern nach dem Öffnen, geht das Mikrofon zu; „Android“ mit gewähltem Mikrofon: Stopp während `mikrofone()` gilt. Fest gewähltes Mikrofon im Browser gibt es in der Hülle nicht. Eigene Funde: Testfeld hörte nach dem Schließen des Fensters weiter (`testWache`);
  „Android“ fragt beim ersten Mal die Erlaubnis ab, das Plugin kennt den Stopp dann nicht und hörte danach zu (`androidSicher`; aus dem Java des Klons gelesen, mit gestelltem Plugin geprüft). **Android-Hören nur über `androidSicher`.** Probe `tests/mikro-stopp-0964.cjs` 33 (GEGEN=1 → rot), im Job `datenschutz`.
- **Frist der eigenen Texterkennung** (`mitFrist` in `src/text-lesen.ts`): 90 s je Seite, danach wird die Arbeitskraft beendet und die nächste Seite bekommt eine neue. Bis dahin lief sie im Hintergrund weiter, und beim Markieren auf Scans gab es gar keine Frist („Text wird gelesen“ blieb stehen). Die Hülle kennt nur „Schnell“ (Tesseract);
  „Genau“ (PaddleOCR, 120 s je Seite) läuft nur in den Klonen, die Hülle setzt ihnen keine Frist.
- Probe `tests/text-lesen-0964.cjs` 40 (GEGEN=1 → 6 rot, 2 → 1 rot, 3 → 1 rot, 4 ohne Schrift je Seite → 2 rot), Fotos `docs/vorschau/text-lesen-0964/`. Am Gerät ungeprüft (Dauer am Tablet).

## „Mit KI übersetzen“ nur mit Maske (23.12.2026, Datenschutz; Klaus 22.12. im Kern: „natürlich mit Maske“) – mit 0.9.64

- **Vorher** ging der Text aus Workflow PDF im Rahmen beim Übersetzen im Klartext an den dort gewählten Anbieter (nach einer Frage je Anbieter). Der Kern hat ab 1.2.14 die Schnittstelle `WFP.kiMaske`; die Brücke `rahmen/wfpdf-bruecke.js` schließt sie an, gerechnet wird im
  Hauptfenster (`PrivateAkteRahmen.uebersetzenMaske` → `src/uebersetzen-maske.ts`, Tor des Co-Piloten). Es gilt nie „darf die KI sehen“: der Anbieter ist dort frei gewählt.
- **Zwei Durchgänge:** erst Seite und Dokument im Zusammenhang, dann jeder Absatz mit dem Gefundenen – so bleibt „Mooskamp zahlt am Montag“ auf Seite 2 verdeckt, wenn „Herr Jorin Mooskamp“ auf Seite 1 steht, auch im übersetzten Text der Gegenprobe. Einträge aus Formularen: sagt die
  Beschriftung etwas über eine Person, geht der ganze Wert als ⟦FELD-n⟧. Andere Sprache: eine Frage je Dokument. Lädt die Maske nicht oder bleibt etwas lesbar, geht nichts hinaus; der Satz nennt nie die Stelle.
- **Ohne Brücke kein Start:** eine Zeile in der erzeugten Startseite (`MASKE_PFLICHT` in `tools/rahmen-bauen.mjs`) hält den Klon an, wenn `WFP.kiMaske` fehlt, und setzt `kiMaskePflicht` (versteht der Kern ab 1.2.15). `pro-copilot-maske.mjs` aus Workflow PDF Pro benutzt die Akte nicht (dort
  Rückweg-Fehler bei Namen mit Titel, HS5 23.12.); der eigene Rückweg ist an Titeln und gleichen Nachnamen geprüft.
- **Nichts unverdeckt (HS5 23.12.):** „Mit Chrome übersetzen“ (Text an Google), „Mit KI erkennen“ und ChatGPT im Scanner (Bild der Seite) gibt es im Rahmen nicht; seit 0.9.66 nimmt der Kern sie überall weg, auch in Hilfe, Meldungen und Datenschutz (`WFP.wegeAus` in `rahmen/wfpdf-bruecke.js`), der Versand selbst ist dort zusätzlich gesperrt (`fetch` mit Bild an fremde
  Adressen, `open` zu ChatGPT). Der Klon bleibt gleich. „Ohne Internet erkennen“ und der Übersetzer auf dem Gerät bleiben. **Bei jedem Nachzug des Kerns prüfen, ob ein neuer Weg nach draußen dazugekommen ist.**
- **Grenze:** Ein Name ohne Anrede, den weder die Akte noch das Dokument als Namen zeigt, bleibt lesbar (F1).
- Probe `tests/uebersetzen-maske-0964.cjs` 38 (ganzer Weg im Rahmen, gestellter Anbieter; GEGEN=1 ohne Anschluss, 2 ohne Dokument, 3 Wege wie im Klon → rot), im Job `datenschutz`, Fotos `docs/vorschau/uebersetzen-maske-0964/`.

## „Text ändern“ und voller Markier-Baustein (23.12.2026, HS5; aus Workflow PDF Pro 1.0.33) – mit 0.9.66

- **Werkzeug „Text“ in der Dokumentansicht** (`dokument-text.js`, `window.PADokText`): Zeile antippen, schreiben, ✓/Enter; ×/Esc verwirft, leer löscht die Zeile. Auch auf Scans (Zeilen aus der Texterkennung). Gerechnet wird im Baustein `vendor/textkern/` (byte-gleich mit Pin in
  `vendor/dokument/HERKUNFT.json`, nur über `tools/dokument-bausteine.mjs`, `--nur textkern`; 7 MB, vor allem Schriften, OFL, erst beim Gebrauch geladen): der alte Text kommt aus der Datei heraus, nicht unter eine Fläche. Geht es nicht einzeln, fragt die App und baut nur diese Seite als Bild neu auf.
- **Das Original bleibt**, es entsteht wie beim Markieren eine neue Fassung; jede Änderung liegt sofort als Entwurf. Eine geänderte Seite bekommt in `D.keys` einen **neuen Schlüssel** (`textSetzen`): daran hängen Seitentext, Seitenbild, Container und „alles zurückgenommen“. Eine offene Zeile gilt beim
  Speichern, Schließen, Teilen und Werkzeugwechsel als übernommen (`textFertig`). Fragen stehen in `#dok-frage`, Zurück beantwortet nur die Frage. „Nur Suchtext berichtigen“ (bis 0.9.80 „Bild bleibt“) gibt es nur, wenn die PDF selbst eine Textschicht hat.
- **Scan mit wenig echtem Text** (Stempel, eine geänderte Zeile): `knapp` in `dokument.js` liest dann die ganze Seite (Grenze wie `brauchtErkennung`), sonst wäre nach dem Wiederöffnen nur die geänderte Zeile da. **Ein Wort aus zwei Schriftstücken** („N“ + „achzahlung“) bleibt für Suche und Register ein Wort (`direktDahinter` in `src/text-lesen.ts`).
- **Markier-Baustein in voller Fassung** (Farben am Wort, Notizzettel, schiefe Scans): ohne Umbau, neu `programm: 'Private Akte'` und `wahlGeaendert`.
- **Schrift von Hand („Aa“):** gewählt ist, was der Baustein erkennt (am Scan erst beim Öffnen der Zeile, `schriftErkennen`); vier Schriften, fett, kursiv. Die Wahl gilt für die geänderten Wörter, bei gleichem Text für die ganze Zeile; zurückgestellt ist keine Änderung.
- **Doppeltipp beim Lesen** (`doppelt`, wie Workflow PDF Pro 1.0.33): auf einer Zeile öffnet er sie sofort mit der Schreibmarke an der Stelle, ein Tipp daneben übernimmt, Esc und × verwerfen; neben der Schrift zoomt er wie bisher. Ein ungelesener Scan wird vorher gelesen, aber nur, wenn an der Stelle
  etwas Dunkles steht (`dunkel`). In einem anderen Werkzeug bleibt der Doppeltipp beim Zoom.
- **Pin:** alle Bausteine und textkern @ Workflow PDF Pro `66e0cf5` (main, 1.0.33).
- **Grenzen:** Zeile für Zeile, kein Umbruch; Getipptes, das noch nicht übernommen ist, geht verloren, wenn Android die App beendet; Beträge und Frist im Steckbrief ziehen nicht mit; ob die Bildschirmtastatur nach dem Doppeltipp von selbst aufgeht, ist ungeprüft. Am Gerät ungeprüft.
- Probe `tests/text-aendern-0964.cjs` 46 (GEGEN=1…6 je rot; Muster `tests/muster-text/` erfunden, aus Workflow PDF Pro), Fotos `docs/vorschau/text-aendern-0964/`, im Job `datenschutz`. **`waitForFunction` wartet nicht auf ein Versprechen** (Hinweis WPP): in Proben selbst abfragen. **Alle Proben nehmen `BASIS`** (vorher hatten 46 die Adresse fest eingebaut und prüften den Server auf 8765, gleich welcher Stand gemeint war).

## „Weg ist weg“ in PDFs (22.12.2026, Bausitzung der HS5, Datenschutz) – Fassung 0.9.63 (Code 153, PR #264), **veröffentlicht 22.12.2026** Android und Windows (Läufe 51165213422, 51166581487, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.63.md`, nicht erneut ausgeben; nächste 0.9.64 – Code 154

- **Befund (gemessen an 0.9.59, erfundene Dokumente):** pdf-lib schreibt beim Speichern auch, was niemand mehr benutzt. Nach „Seite entfernen“ steckten Text und Bilder der Seite weiter in der
  neuen Datei, ebenso der Text ausradierter Notizen; bei Workflow PDF der alte Feldinhalt eines eingelesenen Formulars (festes und ausfüllbares PDF, leere Vorlage).
- **Freigegeben und eingesetzt: Fassung 7** @ Workflow PDF Pro `6f9e518` (main, 1.0.32; HS5 22.12., Prüfsumme `e0e5edb6…`), wie die übrigen Bausteine in `vendor/dokument/`. Beschreibung dort `docs/PDF-REIN.md`. Bekannte Reste: Fehlalarm bei nachträglich unterschriebenen PDFs; Bilder in
  gemeinsamen Verzeichnissen ergeben nur eine Warnung.
- **Ab 0.9.66 Fassung 9:** `unberuehrt` gibt es nicht mehr, der Baustein lässt Originale von sich aus Byte für Byte, solange nichts Inhaltliches zurückblieb (unbenutzte Schrift und leere Stücke zählen nicht). `geaendert`/`herausgenommen` bleiben Pflicht.
- **⛔ Regel (Fassung 7, 0.9.63): jeder Aufruf von `WFPPdfRein.bytes` sagt, was die Akte über die Datei weiß** (`ausgabeArt(id)` in `src/dokument.ts`): `unberuehrt` für alles, was seit dem Einlesen nie geändert wurde, sonst würden Originale
  umgeschrieben; Fassungen `geaendert`, Zusammengeführtes auch `herausgenommen`. In Workflow PDF im Rahmen rechnet das die Brücke (`updatedAt`/`createdAt`, wie `native-pdf-rein.js`). Gewarnt wird nur bei `verdacht`.
  Probe `tests/original-gleich-0962.cjs` 10 (sieben Wege nach draußen; GEGEN=1 → 2 rot).
- **Baustein `vendor/dokument/pro-pdf-rein.js`** (byte-gleich aus Workflow PDF Pro, Pin wie die übrigen): legt sich um `PDFDocument.save` und lässt Unerreichbares und Verweise auf entfallene Seiten weg.
  Hauptfenster: `pdfLib()` in `src/steuer.ts` lädt ihn immer mit (fehlt er, gibt es kein pdf-lib). Er hängt sich seit Fassung 7 selbst um pdf-lib. **Rahmen: `rahmen/pdf-rein.js`** meldet der Akte nur noch, wenn beim
  Speichern etwas zurückbleibt (Stapel prüfen, Workflow PDF, Datei-Organizer; Private Brain über `web-paket.mjs --android`) – kein Klon geändert. **Regel: jede neue Seite mit eigenem pdf-lib lädt beide Skripte davor.**
- **Schon Gespeichertes wird nie umgeschrieben (HS5), gereinigt wird beim Hinausgeben.** **Regel: jeder Weg nach draußen nimmt `T().dateiHinaus(id)`** (`hinaus` in `src/dokument.ts`), nie `T().datei(id)` –
  Teilen, Öffnen, Herunterladen, Mail-Anlage, Steuermappe/BookLedger, „Mit Workflow PDF bearbeiten“, Familienbüro. Ohne Entferntes, unterschrieben oder verschlüsselt: Byte für Byte. Workflow PDF im Rahmen
  liest alte Teile/Briefe/Zusammengeführtes sauber (`DB.getFile` in `rahmen/wfpdf-bruecke.js`). Das Backup sichert die Ablage, wie sie ist.
- **Vom Organizer (HS5 22.12., wie Familienakte):** er gibt künftig bereinigte Kopien weiter; Index-Feld `bereinigtVon` = sha256 des ursprünglichen Briefs. `organizer.uebernehmen` erkennt darüber den
  Brief, der schon in der Akte liegt (`schonUrsprung`, gemerkt in `pa_bereinigt_von_v1`), und aktualisiert ihn. **Beim Einlesen** (Ordner, Organizer, Pro-Tresor) werden nur PDFs bereinigt, die eine
  unserer Apps geschrieben hat (`eigenesReinigen`: Producer/Creator); fremde Originale bleiben Byte für Byte. Sicherung und Einlesen lassen alle Bytes unverändert (kein Weitergeben). Probe `tests/bereinigt-0960.cjs` 15 (GEGEN=1 → 2 rot, GEGEN=2 → 3 rot).
- **Stapel trennen (Fund PB über HS5):** ein Link auf eine Seite außerhalb des Briefs nahm sie unsichtbar mit. In der Akte nicht mehr: der Baustein hängt an der Bibliothek, mit der getrennt wird (`copyPages.__kern`, in allen drei Rahmen geprüft). Das Werkzeug im FA-Klon allein hat den Fehler, ebenso 0.9.62 und älter.
- Scheitert das Aufräumen, wird trotzdem gespeichert und die Akte warnt (`pdfRest`, `#pdf-rest`, `pa-pdf-rest`); konnte beim Hinausgeben nicht gereinigt werden, kurzer Hinweis (`pa-pdf-hinweis`, `grund`).
- Probe `tests/pdf-rein-0960.cjs` 95 (Schalter in `tests/rein-schalter.cjs`; GEGEN=1 Baustein aus, 2 ohne Meldung aus den Rahmen, 3 Warnung verschwiegen, 4 Hinausgeben ohne Reinigen, 5 nur Verwaistes → je rot), `test-native` + 1. Fotos
  `docs/vorschau/pdf-rein-0960/`. Private Brain nur auf die Reihenfolge der Skripte geprüft; am Gerät ungeprüft.
- **Seitentext der Dokumentansicht gehört zu SEINEM Dokument** (`stuecke`/`ebeneVon` in `dokument.js`): Lesefehler oder Wechsel mitten im Lesen lehnen ab, nie leer, nie fremder Text (Vorarbeit für
  `pro-markieren.js` Fassung 7: verlorene Striche; kommt mit der Freigabe von HS5, samt Option `notstand`). Probe `dokument-0958` 42 (GEGEN=5 → rot).
- Später: Lesestelle beim Klappen, Falz, `windowSoftInputMode="adjustResize"`/Tastatur im Querformat, Probe im Emulator.
- **KI-Richter im Mycel-Netz aus** (HS5 22.12., Befund HS-WPP: er schickt Frage und Treffer-Titel im Klartext an einen KI-Anbieter; ab Werk aus, eigener Schlüssel). In der PA nur über Private Brain im Rahmen
  erreichbar (Mycel-Fenster, Pinnwand, Such-Tool). `richterAus(w)` in `app.js` blendet die Schalter aus und sperrt den Aufruf, auch in Fenstern im Rahmen; die Klone bleiben gleich, die Suche nach Bedeutung bleibt.
  Seit Sage-Protokol `3dd85dd` geht der Richter dort nur noch mit Maske hinaus und lässt sich mit `SAGE_KI_RICHTER_AUS` abschalten: die Hülle setzt die Marke zusätzlich, ihre eigene Sperre bleibt (HS5). Eigener Klon
  `sage-protokol` @ `3dd85dd` (`04_match.js`); die Module 17 und 23 stecken nur in den Klonen Private Brain, Workflow PDF und Familienakte und kommen von dort. Workflow PDF lädt das Netz im Rahmen nicht. Probe `tests/ki-richter-aus-0961.cjs` 11 (GEGEN=1 → 4 rot), im Job `datenschutz`.
- **CI:** `pdf-rein-0960` und `bereinigt-0960` samt Gegenproben laufen im Job `datenschutz` mit.
## Kein Strich geht verloren (22.12.2026, HS5; Markier-Baustein 4.1 aus Workflow PDF Pro 1.0.32) – mit 0.9.63

- **Bausteine** `vendor/dokument/` alle @ Workflow PDF Pro `6f9e518` (main, 1.0.32), ebenso der Pin von `FensterRaender.java` (Datei unverändert). Die volle Fassung des Markier-Bausteins (Farben am Wort, Notizzettel) kommt mit 1.0.33.
- **Notstand:** jeder angenommene Strich liegt sofort in `PrivateAkteStriche1` (`T().dokument.striche`; nur Lage, Art, Farbe, eigener Notiztext, kein Seitentext), bis er im Entwurf steht. Endet die App mittendrin, trägt sie ihn beim nächsten
  Start nach („1 Markierung nachgetragen.“, `PADok.nachtragen`, aus `echtLaden`), auch wenn der Seitentext noch lud. Was nicht geht, steht mit Dokument, Seite und Grund da (`#striche-rest`, „Noch einmal versuchen“/„Verwerfen“), bis entschieden ist.
- **Ein Strich gehört zu seiner Unterlage** (`gehoert`: Sitzung → Kennung; nach dem Speichern die neue Fassung). Ist sie zu, geht er in deren Entwurf, nie in das offene Dokument und nie in die Datei der Akte; Schreiben in geschlossene läuft über eine eigene
  Kette (`nacheinander`), Öffnen wartet darauf. Der Seitentext kommt dann aus dem Stand dieser Unterlage (`fremdeStuecke`). Einträge eines Fensters, das noch offen ist, rührt ein zweites nicht an (Web-Sperre je Fenster).
- `native-dokument.js` von Workflow PDF Pro (Datenbank `WPPStricheNotstand1`) lädt die Akte nicht. „Akte leeren“ nimmt `PrivateAkteStriche1` mit. Name als Angabe (`programm:`) gibt es in 4.1 noch nicht; „Private Akte“ setzt weiter `eigenerName`.
- Probe `tests/striche-nachtrag-0963.cjs` 24 (GEGEN=1 ohne Notstand → 19 rot, 2 geschlossene nicht erreichbar → 13, 3 ohne Meldung → 6), im Job `datenschutz`; `dokument-0958` 42. Fotos `docs/vorschau/striche-0963/`. Am Gerät ungeprüft.

## Rufnummern, Sonder-Leerzeichen, Fehlertext der Maske (22.12.2026, Datenschutz, Fund HS-WPP über HS5) – mit 0.9.63

- **Leck, auch in 0.9.62:** Rufnummern ohne „Tel.“ davor blieben lesbar („+49 (0) 4321 987654“, „0049 (0) 171 …“, „+49 (4321) …“, „04321 / 98 76 54“, „(0 43 21) …“, 14 von 30 Schreibweisen; beim Sortieren 9). Dazu eigener Fund:
  Straßen (0.9.62) und Rufnummern mit Sonder-Leerzeichen, unsichtbaren Zeichen oder breiten Ziffern („Alte\u202fStraße\u20095“).
- **Behoben in der Hülle** (`src/maske-schutz.ts`): `telefonFunde`/`telefonVerdecken` vor der Maske, beim Sortieren als Merker ⟦F8001⟧. `rohFunde` sucht im geglätteten Text und verdeckt die Stellen im Text mit seinen eigenen Zeichen;
  geht das nicht, geht der geglättete Text hinaus. „00…“ und „0…/“ nie hinter einer Ziffer (IBAN „DE89 3704 0044 0532 …“). Fällt weg, wenn die Quelle (FA) es kann.
- **⛔ Regel: Fehlertexte der Maske nie anzeigen, nie protokollieren** (`ohneMaskenFehler`, `MASKE_FEHLER`): aus einem sehr langen gespeicherten Wert (hier gemessen ab rund 40 000 Zeichen) wird ein Suchausdruck, den der Browser ablehnt, mit dem Wert
  in der Meldung. Lange Werte gehen in Stücken hinein (`kurzeWerte`). In der Akte sind Namen auf 120, Steckbrief-Angaben auf 200 Zeichen begrenzt; betroffen war der Weg „Stapel prüfen“ mit eingelesenen Beständen.
- Probe `tests/telefon-0963.cjs` 14 (GEGEN=1 → 7 rot, 2 → rot, 3 → 2 rot), im Job `datenschutz`. Gegen 0.9.62 verglichen (680 Texte, 82 Sätze): nichts neu lesbar. **Der Organizer und Private Brain im Rahmen rechnen mit ihrer eigenen Maske** und haben die Lücke bis zum Nachzug.
- **Klon `familienakte` @ `dba6a8c`** (2.28.137, #471: Wortteile, Straßen, unsichtbare Zeichen, zweites Ändern im Kalender). Gegen 0.9.62 verglichen (840 Texte, 82 Sätze): neu lesbar nur Alltagswörter, Beträge („Parkplatz 20,00 EUR“) und
  „Fliederweg 17,2 km“. **Zwei Lücken, in der Hülle geschlossen und gemeldet:** „Lindenweg 17,2. OG“ und „Lindenweg 5,3 Zimmer“ ohne Leerzeichen hinter dem Komma (die Quelle liest eine Kommazahl; `S_WOHNUNG`) und **„Frau Mara TESTFELD“**: Nachname in
  GROSSBUCHSTABEN hinter dem Vornamen blieb auf allen drei Wegen lesbar, auch in 0.9.62 (`GROSSNAME` in `ganzeAngaben`). Der Organizer im Rahmen und Private Brain haben diese Lücke noch. `gefundeneTeile` ist weg, beide Masken können es selbst (384 Sätze mit und ohne: gleich);
  Straßen, Rufnummern, `grenzenZeigen`, `mitDoppelnamen` braucht die Hülle weiter (Gegenproben rot).
- **Klon `datei-organizer` @ `b547ab3`** (0.4.53, HS5): Straßen, auch mit Sonder-Leerzeichen, halbe Doppelnamen und Namen mit unsichtbarem Zeichen sind im Rahmen verdeckt (`organizer-maske-0961` um diese Fälle erweitert). Er nimmt auch „VIP-Platz 3“ als Straße; beim Sortieren hält die Hülle das lesbar (`keineStrassen`). Offen dort: „04321 / 98 76 54“,
  und 40-mal „Ab-“ hält den Organizer an. Private Brain (`008a3d7`): Straßen im Satz und Rufnummern ohne „Tel.“ lesbar (Maske allein gemessen). Beides an HS5 gemeldet.

## Straßen in der KI-Maske (22.12.2026, Datenschutz, eigener Fund, an HS5 und FA gemeldet) – Fassung 0.9.62 (Code 152, PR #269), **veröffentlicht 22.12.2026** Android und Windows (Läufe 51119841803, 51125362600, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.62.md`, nicht erneut ausgeben; nächste 0.9.63 – Code 153

- **Leck, auch in 0.9.60/0.9.61:** Straßen mit groß geschriebenem oder allein stehendem Straßenwort blieben mitten im Satz lesbar („Karl-Marx-Straße 5“, „Alte Straße 5“, „Karl von Ossietzky Straße 5“, „Platz der Republik 1“, „Lerchenstieg 14“, auch über einen Zeilenumbruch), außer mit
  „PLZ Ort“ oder „Anschrift:“ daneben. Ursache: `STRASSE_RE` in `lib/maske.ts` kennt das Straßenwort nur klein am letzten Wort. Beim Sortieren blieben dazu „Am Alten Markt 7“, Versichertennummer in Gruppen und Kartennummer stehen.
- **Behoben in der Hülle, bis die Quelle es kann:** `strassenFunde`/`strassenVerdecken` vor der Maske (Co-Pilot, Kopieren, Stapel); beim Sortieren danach `resteVerdecken` mit eigenen Funden und denen der FA-Maske (`maskeFunde`) und `strassenRest`
  („⟦PERSON-1⟧ Straße 5“). Der Name einer erkannten Straße gilt auch ohne Hausnummer. Straßen nie als
  „verdecken“ mitgeben: die Maske zerlegt sie in Wörter („Alten“). **Der Organizer im Rahmen rechnet mit seiner eigenen Maske und hat die Lücke bis zum Nachzug.**
- **Unsichtbare Buchstaben** (U+3164, U+115F, U+1160, U+FFA0; unsichtbar und zugleich Buchstabe): 10 000 davon hielten 0.9.61 rund 5 s an, 50 000 über eine Minute (kein Leck). Regel: ein Muster setzt nie mitten in einer Kette neu an,
  unsichtbare Zeichen stehen immer in EINER Zeichenklasse `[…]+`, nie als Auswahl `(a|b)+`. Bleibt langsam: Ketten sichtbarer Akzente (50 000 Zeichen rund 10 s, Umwandlung des Browsers).
- **Lange Bindestrich-Wörter** („Ab-Ab-…“, Fund des DO): ab 26 Teilen hing das Straßenmuster; `langeWoerter` setzt nach zwölf Teilen einen Zeilenwechsel (nur dann ist der Rückweg nicht zeichengenau). **Seit 0.9.66 heraus:** die Masken beider Klone begrenzen es selbst, der Rückweg ist damit auch dort zeichengenau.
  50 000 Buchstaben am Stück hielten das Straßenmuster der FA-Maske bis 6 s auf (eigener Fund, auch in 0.9.63); behoben in der Quelle mit 2.28.139. Zeitgrenze der Probe `strassen-0962`: 1 s.
- **Zeitprobe (0.9.63, Hinweis HS-WPP: im Familienbüro stand die App bei 25 Strichen 5,9 s):** `tests/striche-0963.cjs` 10 misst Kopieren, Sortieren, Co-Pilot, Stapel und Wächter mit 25, 50 und 7000 Strichen in
  23 Arten, auch Trennlinien („Rechnung ----- Ende“, bis 200): je unter 0,1 s, 7000 höchstens rund 1,5 s (GEGEN=1 baut seit 0.9.66 ein festlaufendes Straßenmuster ein → rot; die Schalter der Klone reichen dafür nicht). Im Job `datenschutz`.
  Nicht durch die Hülle geschützt sind die Masken in den Rahmen: Private Brain (`008a3d7`) 40 Striche 9,5 s, Organizer (`b547ab3`) 25-mal „Ab-“ 14 s – beides kommt mit den nächsten Klon-Ständen.
- Probe `tests/strassen-0962.cjs` 19 (31 Straßen in drei Sätzen, dazu 39 Formen in elf Umgebungen, nach den Proben von Datei-Organizer #234 und Familienakte #471; GEGEN=1 → rot, 2 → hängt, rot), im Job `datenschutz`; `ki-schnitt-0960` 39 (neu GEGEN=8 Großbuchstaben, 10, 11). Gegen 0.9.61 verglichen (680 Texte und 82 Sätze): nichts neu lesbar. In 5230
  erfundenen Prüftexten des Datei-Organizers findet sie 54 Straßen, die die FA-Maske übergeht, fast alle echt. „Zahlungs-Weg 3“, „VIP-Platz 3“ bleiben lesbar.
- Was in PR #264 liegt (PDF, Kalender, Handy-Ränder, KI-Richter), wird 0.9.63.

## Maske: Rückweg zeichengenau, Tabellen, Personen im Organizer (22.12.2026, HS5, Datenschutz) – Fassung 0.9.61 (Code 151, PR #267), **veröffentlicht 22.12.2026** Android und Windows (Läufe 51100099330, 51101334929, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.61.md`, nicht erneut ausgeben; nächste 0.9.62 – Code 152

- Vorgezogen aus PR #264 (HS5 22.12.), weil „Mit großer KI sortieren“ in 0.9.60 Tabellen und manche Nummern lesbar ließ; PDF-Teile, Handy-Ränder, KI-Richter und Kalender kommen mit 0.9.63.
- Klone `familienakte` @ `e86aa65` (2.28.136, #469: Maske ebnet Schreibweisen selbst und nur für die Erkennung, Namen ohne Anrede mit gebräuchlichem Vornamen, Tabellen mit Kopfzeile, `kuerzen.ts`, Bilder im
  Stapel-Werkzeug, Register beim Ersetzen nie leer), `datei-organizer` @ `4a32b20` (0.4.52, #230: Personen der Akte über `DO_RAHMEN.haushalt`, Tabellen).
- **Hinaus geht der Text mit seinen eigenen Zeichen** (`fuerDieMaske` in `src/maske-schutz.ts`): besondere Leerzeichen und Striche bleiben, der Rückweg ergibt sie Byte für Byte. Geglättet wird nur noch, wenn die
  Maske weniger sähe als die Hülle (U+2014 zwischen Ziffern) oder fremde ⟦…⟧ darin stehen. Weiche Trenner und zerlegte Umlaute kommen nicht zurück (sie sind nicht zu sehen).
- **`src/kuerzen.ts` gibt es nicht mehr:** Kürzen kommt aus `klone/familienakte/stapel-werkzeug/kern/kuerzen.ts` (Regel „nie `.slice` vor der Maske“ gilt weiter). Auch `anweisungSichern`/`schnitteSichern` macht der Klon selbst.
- **„Mit großer KI sortieren“ nimmt jetzt denselben Einstieg wie der Organizer** (`auftragMaskierenBreit`): vorher blieben Tabellen, IBAN mit doppelten Leerzeichen und Versichertennummern lesbar. Dafür werden auch
  große Wortpaare verdeckt, die keine Namen sind (Rückweg stellt sie her). Der Co-Pilot bleibt bei der engen Maske (F1).
- **Doppelname allein** (`gefundeneTeile`, seit 0.9.63 in den Klonen; Messung des DO, HS5 22.12.): nach „Frau Mara Müller-Lüdtke“ blieb „Lüdtke zahlt morgen“ lesbar. Findet die Maske einen Doppelnamen, rechnet die Hülle noch einmal mit seinen Teilen
  (Co-Pilot, Sortieren, Stapel); gewöhnliche Wörter („Winter“) nicht. Beim Sortieren gehen volle Namen ohne Anrede mit, sonst blieb von „Mara Kiefer“ der Nachname, wenn in der Akte eine andere Mara steht.
- **Nur ein unsichtbares Zeichen zwischen zwei Namen** („Mara<U+200B>Testfeld“; auch in 0.9.60 lesbar): `grenzenZeigen` (Teil von `glaetten`) setzt dort ein Leerzeichen, bei weichem Trennzeichen zwischen zwei Nachnamen
  einen Bindestrich; „Winter<U+00AD>reifen“ und „Ma<U+00AD>ra“ bleiben ein Wort. GROSSBUCHSTABEN nur mit gebräuchlichem Vornamen links. **Regel (Fund der FA): unsichtbare Zeichen immer in EINER Zeichenklasse
  `[…]+`, nie als Auswahl `(a|b)+`** – die läuft sich bei langen Ketten fest (Probe bis 150 000 Zeichen).
  **Und nie mitten in einer Kette neu ansetzen** (0.9.62): U+3164, U+115F, U+1160, U+FFA0 sind unsichtbar UND Buchstabe; an 10 000 davon rechnete 0.9.61 rund 5 s, an 50 000 über eine Minute (kein Leck, nur ein Hänger;
  Trennregel und Mail-Erkennung). U+034F und U+FE0F waren nicht betroffen. Bleibt langsam: Ketten sichtbarer Akzente (50 000 Zeichen rund 10 s, Umwandlung des Browsers).
- Wächter (`leckPruefen`): Sonderstriche zählen als Lücke, sonst fiele „Testfeld‑Probewald“ (U+2011) nicht mehr auf; er bemerkt auch zusammengeklebte Namen („MaraTestfeld“).
- **Offen:** der Organizer im Rahmen rechnet beides mit seiner eigenen Maske (Klon); kommt mit DO #231 bzw. dem FA-PR. Bei „Direkt mit Claude“ hält der Wächter Namen der Akte auf, beim Kopieren nicht.
- Vergleich gegen 0.9.60 (82 eigene Sätze, 680 Texte; Co-Pilot, Sortieren, Stapel): nichts neu lesbar. Proben `ki-schnitt-0960` 38 (GEGEN 1, 3, 4, 5, 6 Rückweg, 7 Tabellen, 8 Doppelnamen, 9 unsichtbares Zeichen, 10 Auswahl statt Zeichenklasse, 11 Ansatz mitten in der Kette → rot), neu `organizer-maske-0961` 3
  (ganzer Weg im echten Organizer; GEGEN=1 → rot), beide im Job `datenschutz`.
- **Haushalt für den Organizer:** `rahmen.haushalt()` ist nur noch `null`, solange die Akte lädt (der Organizer 0.4.52 hält dann an); ohne Personen `{ name: "", personen: [] }`. Probe `person-im-text` 16.
- **Rest in 0.9.60 behoben:** `anfangSichern` ließ Ziffern einer IBAN stehen, wenn ein Ausschnitt genau an deren Leerzeichen begann (Fund der FA).

## Kalender: Abgehaktes kommt nicht wieder (22.12.2026, Gerätefund Klaus über HS5) – mit 0.9.63

- **Ursache:** Im Gerätekalender tragen alle Folgen einer Serie dieselbe Kennung; die ganze Serie hing an einem Datensatz, der bei jedem Holen auf eine andere Folge sprang und wieder offen war. Google: ein geänderter Titel ersetzte den
  ganzen Termin (Ort und Beschreibung weg). Behoben in der Familienakte (#470), hier nur nachgezogen: Klon `familienakte` seit #471 @ `dba6a8c`.
- **„Hier und im Kalender geändert“ (HS5 22.12., Fund Private Brain; in der PA nachgestellt):** holte der Kalender von selbst, stand nur der Satz da, der Knopf der Meldung fehlte. Jetzt „Jetzt entscheiden“ im Kalender und – wenn die
  Glocke holt – in der Akte (`#kalender-frage`, öffnet den Kalender mit `?fragen=1`); die Meldung bleibt, bis entschieden ist. ⟳ ging schon. Dass beim zweiten Ändern fälschlich gefragt wurde, behebt #471.
- Probe `tests/kalender-serie-0962.cjs` 30 (echter Kalender der Akte, gestellter Google- und Gerätekalender: Serie, abhaken, mehrmals holen, Neustart, neu verbinden, Titel ändern; GEGEN=1 → 6 rot, 2 → 1 rot, 3 ohne Knopf → 4 rot), Fotos `docs/vorschau/kalender-frage-0963/`, ersetzt
  `tools/nachstellen/kalender-holen.cjs`. Der Umbau alter Bestände ist nur im Klon geprüft (`kalender-serie-137`). Am Gerät ungeprüft.

## Handy-Ränder, ein Weg für alle Pro-Apps (22.12.2026, HS5; gemessen von HS-WPP unter Android 12) – mit 0.9.63

- **In der Android-App hält Android die Seite frei:** `FensterRaender.java` (byte-gleich aus Workflow PDF Pro @ `6f9e518`, Pin `android/fenster-raender.herkunft.json`, nur über `node tools/fenster-raender.mjs --quelle … --stand …`,
  `--pruefen` in `npm test` und CI) setzt den Abstand am Inhalt, nie am ganzen Fenster: ohne ihn lag die Fensterleiste eines freien Fensters bis 78 px auf dem Kopf. Dazu `SystemBars.insetsHandling: "disable"`, eine Zeile
  nach `super.onCreate`, kein `viewport-fit=cover` im Android-Paket (`coverHeraus` in `web-paket.mjs`; Web-App und Klone im Repo behalten es), heller Streifen hinter den Leisten (`leisten_grund` = `--bg`).
- **Heraus:** `untenFreiAnbinden/Messen/Senden` und `pa_unten_frei` (0.9.56); ein gemerkter alter Wert wird nicht mehr gelesen, sonst stünde alles doppelt eingerückt. `--sicher-*` bleibt nur Schutz für Browser und Rahmen (in der App 0).
- **Freigegeben (HS5 22.12.; HS-WPP im Emulator: API 31, 32, 36, WebView 124/133/145).** Die Rechenprobe `FensterRaenderTest.java` kommt mit demselben Pin mit und läuft in `android.yml`. Eigener Lauf „Handy-Ränder im
  Emulator“ (`handy-raender.yml`, `tools/ci/handy-raender.sh`, `HandyRaenderTest`): Android 12L und 16, hochkant, quer, freies Fenster; zuerst die Hülle von 0.9.61 als Gegenprobe. Kein echtes Gerät, kein Samsung DeX.
  **Gemessen 22.12. (Läufe 51113082487, 51119004277):** 12L und 16 neu in allen Lagen frei, auch im freien Fenster; alte Hülle auf 12L im freien Fenster 110 px verschoben, erster Knopf 89 px verdeckt. **Falle:** Drei-Tasten-Leiste nur mit `enable-exclusive` einschalten, sonst meldet
  12L die Höhe der Wischleiste und zeichnet trotzdem Tasten – Messwerte immer mit dem Bild vergleichen.
- Probe `tests/fenster-raender-0962.cjs` 42 (hochkant, quer, Tablet, freies Fenster; gestelltes Modell aus den Dateien der Hülle, kein Gerät;
  GEGEN=1 Hülle 0.9.61 → 8 rot, 2 ohne FensterRaender → 8 rot, 3 alter gemerkter Wert → 6 rot), `test-native` + 4. Java nur in der CI gebaut, am Gerät ungeprüft.

## Drei-Tasten-Leiste quer am Handy (22.12.2026, HS5 nach Klaus' Fund an Workflow PDF Pro) – mit 0.9.63

- Hoch und am Tablet quer war schon alles frei (0.9.56). **Quer am Handy** steht die Android-Leiste rechts oder links und liegt über der Seite (Ziel-SDK 36): ⋯, „Finden“, Startseite,
  Kopf und Leiste der Dokumentansicht, „‹ Akte“ im Rahmen lagen darunter. **Regel für Neues (Vorgabe für alle Apps):** nur `--sicher-oben/-unten/-links/-rechts` (app.css ganz oben; das Größere aus
  `env(safe-area-inset-…)` und `--safe-area-inset-…` von Capacitor), nie `env()` direkt, nie doppelt abziehen (`--kopfh` enthält oben schon). `--unten-frei` (0.9.56) heißt jetzt `--sicher-unten`
  (MainActivity setzt es seit 0.9.63 nicht mehr, siehe „Handy-Ränder“). Oben (Statusleiste) mitgeprüft: ⋯-Menü, Fenster, Vollbild und Seitenspalte berichtigt.
- Probe `tests/tasten-leiste-0961.cjs` 158 (sieben Lagen: Tasten hoch/quer rechts/quer links, Tablet, Wischgesten, Klapphandy samt Aufklappen, nur Capacitor-Werte; dazu Workflow PDF im Rahmen, letzte Listenzeile,
  offene Tastatur am Co-Piloten; GEGEN=1 → 39 rot), Fotos `docs/vorschau/tasten-leiste-0961/`. Am Gerät ungeprüft.
- **Rahmen:** die Brücken von Workflow PDF und Organizer setzen `<html data-sicher="aussen">`; der Kern von Workflow PDF (frühestens 1.2.9; dann auf doppelten Abstand messen) setzt damit seine eigenen Ränder auf 0, sonst rückte er doppelt ein.

## KI-Maske dichter (22.12.2026, Bausitzung der HS5, Datenschutz) – Zweig `claude/pa-0960-maske`, Fassung 0.9.60 (Code 150), **veröffentlicht 22.12.2026** Android und Windows (Läufe 51069704934, 51069708658, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.60.md`, nicht erneut ausgeben; nächste 0.9.61 – Code 151

- Vorgezogen aus PR #264 (HS5 22.12.), weil die Lücken in 0.9.59 offen sind; die PDF-Teile von #264 („Weg ist weg“) kommen mit 0.9.61.
- Klone `familienakte` @ `ca42808` (2.28.136 auf main, #461/#462: Maske auf allen KI-Wegen ganz angewendet, Schreibweisen von Nummern, Anschriftblock ohne „Herr/Frau“), `datei-organizer` @ `a7eaa13`
  (0.4.51: Dateiname, offener Verlauf, Name ohne Anrede, eigener Auftrag, fremde Platzhalter).
- **⛔ Regel: Text, der danach verdeckt wird, nie mit `.slice` kürzen, nur über `kuerzen.ts`** (seit 0.9.61 im Klon der Familienakte; `sicherKuerzen`; `endeSichern`/`anfangSichern` für schon hart Geschnittenes).
  Fund der Familienakte, hier an acht Stellen nachgestellt: aus „DE89 3704 0044 05…“ blieb nach dem Schnitt „DE89 3704“ lesbar (Unterlage lesen, Suche, Eingang, Notiz, Seite lesen, Mail, „Mit großer KI
  sortieren“, Trennstellen im Stapel). **Anweisungsprüfung** auch ohne weiche und unsichtbare Trenner (`anweisungSichern` in `src/maske-schutz.ts`; „Ig·noriere …“ kam vorbei). Eigene Fassung statt
  `stapel-werkzeug/kern/kuerzen.ts` (FA 2.28.137): deren Muster rechnet an langen Ziffernfolgen exponentiell (gemeldet an HS5). Der Organizer im Rahmen kürzt im eigenen Klon.
  Probe `tests/ki-schnitt-0960.cjs` 29 (GEGEN=1 → 9 rot, 2 → 1 rot, 3 → 7 rot, 4 → 3 rot, 5 → 2 rot), in der CI.
- **⛔ Regel: jeder Text zur KI geht zuerst durch `glaetten`** (`src/maske-schutz.ts`; Fund Private Brain, hier an 0.9.59 nachgemessen): „Test·feld“ und „DE89 37·04“ mit weichem Trennzeichen,
  Nullbreite, Richtungszeichen, Variante, festem Leerzeichen, breiten Ziffern gingen lesbar hinaus, der Wächter (`rahmen.leckPruefen`) schwieg. Eingebaut: Tor (Co-Pilot, Kopieren, Stapel),
  „Mit großer KI sortieren“, Wächter, Direkt-Weg der Rahmen (geprüft und gesendet wird derselbe Text), Namen des Profils. Bei „offen“ bleibt der Text, wie er ist.
  Auch alle Leerzeichen (U+2007, U+2009 …), U+2010–2012, U+2212, U+FE63, U+FF0D und Gedankenstriche zwischen Ziffern („0171 – 5550123“); im Satz bleibt der Gedankenstrich. Der Wächter prüft roh **und** geglättet. E-Mail-Adressen (`mailsVerdecken`) und Doppelnamen mit einem Namen der Akte
  (`ganzeAngaben`) werden ganz verdeckt, vorher blieb „⟦NAME-1⟧@example.test“ und „-Probewald“ stehen.
- **Regel bei jedem Nachzug einer Maske:** gegen die ausgegebene Fassung vergleichen, was neu lesbar wäre (hier 82 eigene Sätze und 584 Texte aus den Selbsttests, Co-Pilot und Sortieren: nur „In der Anlage 3“ und
  „Im Mai 12“, beides gewollt). Ein grüner Satz Proben zeigt das nicht.
- **„Mit großer KI sortieren“ kennt jetzt die Personen der Akte** (`rahmenBekannt`: Namen, Anschriften, Telefon, E-Mail, Vertragsnummern): „Brief an Jörg Müller“ ohne Anrede ging lesbar hinaus.
  Halbe Doppelnamen der Akte („Lüdtke“ aus „Müller-Lüdtke“) verdeckt `mitDoppelnamen`. **Offen (Maske, gemeldet an HS5):** Tabellen mit Kopfzeile „Name · Vorname · Geburtsdatum“ bleiben ohne Anrede lesbar.
- **Merker der Hülle vor der Maske haben nur noch die Form ⟦F…⟧** (Firmen ab 1, Freigaben ab 5001) und `maskieren(…, { firmen: true })`: seit FA 2.28.136 wird jede andere Klammer, die nicht in der
  Zuordnung steht, zu (…) – ⟦R1⟧/⟦E1⟧ gingen sonst kaputt („darf die KI sehen“, Firmen). Eigene Platzhalter erkennt die Maske an der Zuordnung selbst.
- **CI (HS5 22.12.):** Job `datenschutz` in `pruefung.yml` läuft am gebauten Web-Paket: `ki-schnitt-0960`, beide Masken-Proben, Verlust, dazu ihre Gegenproben über `tests/gegenprobe.mjs <probe> <Nummern>`
  (startet mit GEGEN=n, erwartet Rot; Abbruch oder Grün = Fehler). Seit 0.9.64 laufen die Gegenproben als eigener Job `gegenproben` in zwei Teilen (masken, dokumente) gleichzeitig: mit den Proben zusammen passten sie nicht mehr in die 25 Minuten. **Regel: Code 1 heißt in jeder Probe „etwas ist rot“, nie umgekehrt.** Die übrigen Oberflächenproben folgen nach 0.9.60 als eigener Job.
- **`tests/probe.cjs` und `kalender-tag-stift.cjs` enden bei Fehlern jetzt mit Code 1** (vorher immer 0 – ein Fehler am Handy blieb darum in 0.9.59 unbemerkt: die Erwartung „Einrichten zuerst“ im
  ⋯-Fenster war seit „Einstellungen“ veraltet, die App selbst stimmt).
- **configChanges vollständig** (18 Einträge wie Workflow PDF Pro): neu `grammaticalGender|mcc|mnc`; `test-native` prüft alle 18. Am Gerät ungeprüft.

## Übernahme aus Workflow PDF Pro (22.12.2026, Bausitzung der HS5; Liste `Workflow-PDF-Pro/docs/UEBERNAHME-ANDERE-APPS.md`) – Fassung 0.9.58 (Code 148), **veröffentlicht 22.12.2026** Android und Windows (Läufe 51034532509, 51034536119, ausgelöst von HS5; Stufe 1 und Maske), nicht erneut ausgeben; Stufen 2 und 3 und Kern 1.2.6: Fassung 0.9.59 (Code 149), **veröffentlicht 22.12.2026** (Läufe 51038673217, 51038677304), Nachweis `docs/VEROEFFENTLICHUNG-0.9.59.md`, nicht erneut ausgeben; nächste 0.9.60 – Code 150

- **Grundsatz (Klaus über HS5):** übernommen werden Bedienung und Verhalten, nicht das Aussehen. Die Private Akte ist nicht die Familienakte (eigene Namen, eigenes Design).
  Demo-Modus hier vorerst nicht (Umfang Portemonnaie ungeklärt).
- **Stufe 1, Schutz vor Verlust.** Geprüft, was zutrifft: die Akte sammelt nicht (jede Änderung geht gleich ins Register) – der Tresor-Notstand von WPP hat hier kein Gegenstück.
  Gefunden und behoben wurden fünf andere Verlustwege, jeder vorher nachgestellt (`tests/verlust-0958.cjs` 23; GEGEN=1 = Stand 0.9.57 → jeder Weg einzeln rot):
  1. **Schreiben je Angabe:** Stift und Steckbrief schrieben das ganze Formular zurück und drehten um, was inzwischen ein anderer Weg gesetzt hatte. Jetzt gilt nur, was vom Stand beim Öffnen
     abweicht (`defaultValue`/`defaultChecked`, `zuordnenDiff`); `T().akten.zuordnenAendern(id, {aktenDazu, aktenWeg, personenDazu, personenWeg, absender?, absenderWennLeer?})` und
     `T().akten.steckbriefAendern(id, start, neu)` lesen den jetzigen Stand unter der Sperre. **Neues nie mehr über `akten.zuordnen` (setzt alles)**, außer wenn wirklich alles gesetzt werden soll.
     Auch KI-Karten (Rückgängig nimmt nur das Eigene zurück), Ziehen auf Person/Akte, „Unterlagen hineinlegen“.
  2. **„Akte für alle“** bei der Übernahme aus dem Organizer löste vorhandene Akten (Vorgang), Personen und Absender. Jetzt nur dazu.
  3. **Tipp-Brücke** (`tippMerken`/`tippSetzen`): zeichnet die App neu, bleiben eingetippte Werte, Haken, Fokus und Schreibmarke – in jedem Formular der Seite und im Portemonnaie
     (vorher weg: Steckbrief, „Wofür?“/Betrag beim Bon, Berichtigungen am PDF-Auszug, Suche beim späten Laden). Abgeschickte Formulare tragen `data-fertig`.
  4. **Rahmen schließen:** ein Datensatz, den Workflow PDF oder der Organizer beim Tipp auf „‹ Akte“ gerade schreibt, war weg. `rahmenAbraeumen` lässt den Rahmen unsichtbar stehen, bis
     `paFertig` seiner Brücke meldet (höchstens 2 s); derselbe Klon lädt erst danach neu.
  5. **Angefangenes** (`pa_angefangen_v1`): beendet Android die App, wird Getipptes aus Stift/Steckbrief beim nächsten Start angeboten („Angefangen: … · Weiter · ×“), nie still übernommen.
- **Kern Workflow PDF 1.2.6** (Klon `workflow-pdf` @ `39dc2de`, HS5 22.12.): lange Arbeit (Stapel, Prüfung, Übersetzung) schreibt über `WFP.dokSetzen` nur ihre eigenen Angaben, Gelöschtes kommt
  nicht zurück; läuft unverändert über die Brücke. **Weitertippen beim Drehen und im geteilten Bildschirm:** der Kern zeichnet die Seiten bei neuer Breite neu, das Eingabefeld verschwand und der Rest
  ging verloren („Mara Te“ statt „Mara Testfeld“). `rahmen/wfpdf-bruecke.js` gibt dem Nachfolger desselben Felds Fokus und Schreibstelle zurück (Muster aus Workflow PDF Pro `bfded5a`; Schalter
  `__paOhneWache`; seit 0.9.64 macht das der Kern). Probe `wfpdf-aendern-0957` 8 (GEGEN=1 → 1 rot).
- **Stufe 2, Dokumentansicht – Fassung 0.9.59 (Code 149), nicht ausgegeben** (`dokument.js`, `dokument.css`, `src/dokument.ts` → `T().dokument`; ersetzt das Lese-Fenster von 0.4.7, `fLeser(id, seite, frage)` öffnet sie; auch Fotos):
  schmaler Kopf (Zoom, Seite, Suche mit ▲▼), schwebende Leiste (rechts/links/unten, einklappbar, `pa_dok_leiste_v1` je Breite, nie über dem Text), Markieren in 5 Farben, Unterstreichen, Radieren,
  Text kopieren, Notiz am Rand, Filter, Seiten ziehen/drehen/entfernen, Zusammenführen. Auf Scans erkennt die Akte den Text beim ersten Strich (`woerterLesen`).
  - **Das Original bleibt Byte für Byte.** Speichern oder Schließen legt „Titel (Fassung n)“ daneben: gleiche Personen, Akten, Absender, Bereich, Datum, Verknüpfung document → document „Fassung von“
    (`akten.lesen().fassungen`, Zeile „Fassungen“ im Steckbrief); Zusammengeführtes trägt „Zusammengeführt aus“. Steuer-Merkmal geht nicht mit (sonst doppelt gezählt).
  - Jede Änderung liegt **vor** ihrer Meldung als Entwurf in `PrivateAkteDokument1`; endet die App, nennt die Startseite „Noch nicht gespeichert: …“. Scheitert das Speichern, bleibt die Ansicht offen.
    Alles zurückgenommen = keine leere Fassung (`gleichPruefen`).
  - **Bausteine byte-gleich mit Pin** `vendor/dokument/` (pro-markieren, pro-zusammen, pro-ziehen aus Workflow PDF Pro @ `bfded5a`), nur über `node tools/dokument-bausteine.mjs --quelle …`,
    `--pruefen` in `npm test` und CI. Der Markier-Baustein schreibt „Workflow PDF Pro“ als Verfasser; beim Speichern wird daraus „Private Akte“ (Wunsch an die Quelle: Name als Angabe).
    Farben am Wort und Notizzettel kommen mit Workflow PDF Pro 1.0.31.
  - Probe `tests/dokument-0958.cjs` 40 (3 Teile zugleich; GEGEN=1…4 je rot), Fotos `docs/vorschau/dokument-0958/`. Am Gerät ungeprüft (Spreizen, Ziehen mit dem Finger, echte Scans).
- **Stufe 3, Einstellungen als eine Liste** (`fEinst`, `einstZeilen` in `app.js`; ⋯ › „Einstellungen“): je Zeile 36 px Symbol · Titel · Zustand (rot „…?“ = offener Schritt, der sein muss,
  grün „… ✓“ = erledigt, grau = Wahl). Kein zweiter Ort für eine Einstellung: ein Tipp öffnet das vorhandene Fenster, „‹ Einstellungen“, Zurück und Esc führen zur Liste (`s.ausEinst`, gilt bis `zu()`).
  Farbe je Programm (`pa_farben_v1`) und Tooltips (`pa_tipps_aus_v1`) bleiben jetzt über den Neustart. Der ✦ ist über der Liste aus.
  - **Fehler aus 0.9.56 behoben:** `farbeAkte()` setzte `style.cssText` und löschte damit `--unten-frei` – nach jedem Start und Farbwechsel lag Fixiertes wieder unter der Navigationsleiste.
    Am `<html>` nie `cssText` setzen, immer `setProperty`.
  - Probe `tests/einstellungen-0958.cjs` 36 (GEGEN=1 → 12 rot), Fotos `docs/vorschau/einstellungen-0958/`. Am Gerät ungeprüft.
- **configChanges** um fontScale, fontWeightAdjustment, layoutDirection, colorMode, touchscreen ergänzt; die Schriftgröße zieht `onConfigurationChanged` nach (`setTextZoom`). `test-native` 79. Am Gerät ungeprüft.
- Proben: Fassung wird gelesen statt eingetragen (`probe.cjs`, `copilot.cjs`); `NUR=handy|pc` teilt `probe.cjs`. `rahmen.cjs` war auf main rot (Zeile „Sortieren“ am Handy über der Kante) – behoben, 36.

## Platzhalter im Text vor der Maske ordnen (22.12.2026, Bausitzung der HS5, Datenschutz) – eigener PR, Fassung nicht erhöht (geht mit 0.9.58)

- **Regel für jeden Weg zur KI:** Text geht nur über ein gesichertes Tor in die Maske (`src/maske-schutz.ts`: `torSichern`, `fremdeEntschaerfen`). Eigene, bekannte Platzhalter werden für den
  Durchlauf umbenannt (⟦E1⟧, Freigaben ⟦R1⟧, Firmen ⟦F1⟧; seit 0.9.60 anders, siehe „KI-Maske dichter“), fremde ⟦…⟧ aus dem Dokument werden zu […].
  Meldet die Maske „schon pseudonymisiert“, geht nichts hinaus (`PLATZHALTER_IM_TEXT`). Eingebaut: Co-Pilot (direkt und kopieren), „Mit großer KI sortieren“, „Stapel prüfen“.
- Die Maske selbst (`lib/maske.ts`) wird in der Familienakte berichtigt und kommt mit dem Klon; der Organizer im Rahmen benutzt die Maske seines Klons.
- Probe `tests/maske-platzhalter.cjs` 8 (ganzer Weg, abgefangene Anfrage; GEGEN=1 Stand davor → 7 rot).


## Maske des Co-Piloten dicht (22.12.2026, Bausitzung der HS5, Datenschutz; vier Punkte von Workflow PDF Pro) – eigener PR, geht mit 0.9.58

- **Namen, die erst eine Unterlage verrät** (`namenLernen` in `src/ki.ts`): steht in Frage, Titel oder Treffer ein Name ohne Anrede, schlägt die Maske auf dem Gerät nach – in der offenen Unterlage
  (auch der Nachname allein) und für jedes lesbar gebliebene Paar großer Wörter in allen Unterlagen („Frau Mara Testfeld“ im Brief → „Mara Testfeld“ in der Frage verdeckt). Gilt für jeden Weg über
  `torBauen`, auch „Kopieren und einfügen“. Grenze: ein Name ohne Anrede, den keine Unterlage als Namen zeigt, bleibt lesbar (F1).
- **Weniger freigegeben = neu begonnen:** „offen“ → Maske, eine Freigabe zurückgenommen oder Gesundheit wieder verdeckt → der alte Verlauf geht nicht mehr mit (`recht`), das Fenster sagt es.
- **Kein Fehlertext an die KI** (kann Dateinamen und Titel nennen): „Das ging nicht.“ / „Datei nicht erreichbar“. Ablehnungs- und Sperrgründe laufen durch die Maske (`satz` in `src/kikern/lauf.ts`).
- Probe `tests/maske-dicht.cjs` 21 (GEGEN=1 → 10 rot). Nur an der gestellten Schnittstelle geprüft.

## Veröffentlichung 0.9.58 (Code 148), 22.12.2026

Verlust-Schutz Stufe 1 (#256) und dichte KI-Maske (#257, #261). Android und Windows veröffentlicht (Läufe 51034532509, 51034536119, ausgelöst von HS5),
Nachweis `docs/VEROEFFENTLICHUNG-0.9.58.md`. Nicht erneut ausgeben. Danach 0.9.59 (Code 149) veröffentlicht (Nachweis
`docs/VEROEFFENTLICHUNG-0.9.59.md`). Dann 0.9.60 und 0.9.61 (Nachweise
`docs/VEROEFFENTLICHUNG-0.9.60.md`, `docs/VEROEFFENTLICHUNG-0.9.61.md`, `docs/VEROEFFENTLICHUNG-0.9.62.md`, `docs/VEROEFFENTLICHUNG-0.9.63.md`, `docs/VEROEFFENTLICHUNG-0.9.64.md`, `docs/VEROEFFENTLICHUNG-0.9.65.md`, `docs/VEROEFFENTLICHUNG-0.9.66.md`); nächste 0.9.67 – Code 157.

## Drittes Organizer-Ziel „Private Brain Pro“ (21.12.2026, Bausitzung der HS5) – Zweig `claude/pa-0957-private-brain`, Fassung 0.9.57 (Code 147), **veröffentlicht 22.12.2026** Android und Windows (Läufe 50950961796, 50950965120, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.57.md`, nicht erneut ausgeben; nächste 0.9.58 – Code 148

- Format von der PB-Sitzung: Fach `eingang-private-brain`, Vertrag `familienakte-uebergabe/1`, quelle „private-akte“, ziel „private-brain“; je Datei eine Übergabe, zuletzt `organizer-index.json` mit genau diesen Dateien – derselbe Weg wie „Familienakte“.
- `app.js`: `PrivateAkteRahmen.ziele` dritter Eintrag `{ id:'private-brain', name:'Private Brain Pro', art:'app', ueber:'pro-tresor' }`, `zielBereit('private-brain')` (Grund `PB_NICHT_BEREIT`), Nachricht mit `ziel:'private-brain'` → `T().organizer.anFamilienakte(…, ziel)` und `anFaSenden(…, ziel)`;
  Zeile „An Private Brain Pro übergeben · k von n“. `src/tresor.ts` `anFamilienakte` mit `ziel` (nur der Wortlaut „an Private Brain Pro … es holt“). Brücke `rahmen/organizer-bruecke.js` reicht `ziel:"private-brain"` und `art` durch.
  `PaTresorPlugin.senden` erlaubt jetzt auch `private-brain` (das Fach kennt das Tresor-Paket des Klons schon).
- **Jeder Einstieg legt dazu (HS5/Klaus 21.12., Datenverlust):** kommt mit dem Klon (DO `einlesenAus`: kein Ersetzen über einen anderen Ordner, gleicher Name → „Name (2)“, kein Aufräumen bei leerer Liste).
  Probe `tests/organizer-dazu-0957.cjs` 4 (Ausgangslage getrennter Stapel + Scan + Brief in `PrivateAkteOrganizer1`, Hineinziehen, gleicher Name, Rahmen zu und auf; GEGEN=1 → 2 rot). Läuft wie die übrigen `tests/*.cjs` nicht in der CI.
- **Workflow PDF 1.2.5 (HS5 21.12., Datenverlust):** Klon `workflow-pdf` @ `82efe68` (Kern ändert Datensätze in einem Schritt, `DB.aendern`; „Seite anhängen“ und Hintergrundprüfung verlieren nichts mehr). Die Brücke
  `rahmen/wfpdf-bruecke.js` benennt nur die Datenbank um und reicht die Ablage unverändert durch – keine Änderung nötig. Probe `tests/wfpdf-aendern-0957.cjs` 5, `GEGEN=1` ohne `aendern` 1 rot.
- Klone: `datei-organizer` @ `a556682` (DO 0.4.50 #217, main), `familienakte` @ `8310ccd` (FA 2.28.134 #454, main), `workflow-pdf` @ `82efe68` (1.2.5).
- Proben: `organizer-125` 23 (+4: Ziele mit Private Brain Pro, gesperrt mit Grund, Datei + Index ins Fach, Antwort; Gegenprobe gegen main ca64f0d 5 rot), `probe.cjs` 658/0, `test-native` 76, `npm test` grün.
  Fotos `docs/vorschau/private-brain-0957/organizer-ziel-{360,1280}.png`. Am Gerät ungeprüft.

## Unten frei, FA 2.28.133 (21.12.2026, Bausitzung „PA-Organizer“ der HS5; Gerätefund Klaus in der FA: Tablet quer, Navigationsleiste eingeblendet – „APK wird geladen …“ und Leisten unten lagen darunter) – PR #251, Fassung 0.9.56 (Code 146), **veröffentlicht 21.12.2026** Android und Windows (Läufe 50787418827, 50787422632, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.56.md`, nicht erneut ausgeben; nächste 0.9.57 – Code 147

- Klon `familienakte` @ `71398e0` (FA 2.28.133, #451 „unten frei“; Kalender und Stapel im Rahmen bringen die FA-Regeln mit ihren Stilen mit).
- **Hülle Android (`MainActivity` der Akte, nach `super.onCreate`):** `untenFreiAnbinden` – Listener an der WebView (eigener Umgang mit den Insets bleibt über
  `ViewCompat.onApplyWindowInsets`; der Listener von SystemBars am DecorView wird nicht ersetzt) und Layout-Listener; `untenFreiMessen`: sichtbare Navigationsleiste
  aus den rohen Insets des Fensters minus Abstand der WebView-Unterkante zum Fensterrand (= schon gehaltener Rand), in CSS-px → CSS-Variable **`--unten-frei`**
  (0 = Variable weg), dazu `pa_unten_frei` im Speicher der Seite (`app.js` setzt sie beim Start – nach einem Neuladen gilt sie gleich); auch bei `onResume`.
- **Regel für Neues:** alles, was unten fixiert ist, rechnet `calc(<Abstand> + var(--unten-frei))` (ab Werk `env(safe-area-inset-bottom)`). Umgestellt (`app.css` Ende, `copilot.css` Ende):
  Meldung `.toast`, `.kopie-meldung`, `.stapelleiste`, Vorbild-Zeile `.vbz`, `.pa-denkt.fest`, `.leiste`, Fenster (`.fenster` Polster, mittig mit Abstand), ⋯-Menü (Höhe),
  `.seitenleiste.unten`, Rahmen der Tools (`.rahmenfenster` Polster, `.stapelrahmen` Höhe – schützt die Klone im Rahmen), Seitenende `#main::after`, ✦ `.cp-stern`, Co-Pilot `.cp`
  (normal/voll); `copilot.js` `untenFrei()` (Messkästchen) für `lage()` und das Ziehen des ✦. Das Update-Fähnchen der Akte steht oben (nicht betroffen).
- Proben: neu `unten-frei-0956` 12 (360×740 und 1280×800, simulierte Leiste 48 px: Meldung, Stapel-Leiste, ✦, Co-Pilot, offenes Fenster ≥ 8 px darüber; Gegenprobe im Lauf und GEGEN=1
  Hülle gibt nichts weiter → 6 rot), `test-native` 76 (+3, mit Gegenprobe). Fotos `docs/vorschau/unten-frei-0956/`. **Grenzen:** am Gerät ungeprüft, Java nur in der CI gebaut;
  die Klone im Rahmen (Organizer, Workflow PDF, Private Brain) rechnen die Leiste nicht selbst ein – der Rahmen endet über ihr.

## Erneute Übergabe ohne Doppelte, FA 2.28.132 / DO 0.4.48 (20./21.12.2026, Bausitzung „PA-Organizer“ der HS5) – PR #249, Fassung 0.9.55 (Code 145), **veröffentlicht 21.12.2026** Android und Windows (Läufe 50698885901, 50698887868, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.55.md`, nicht erneut ausgeben; nächste 0.9.56 – Code 146

- Klone: `familienakte` @ `75a19fe` (FA 2.28.132 mit #448 erneute Organizer-Übergabe über Herkunft/Text, #449 Sortier-Kern lohnreihe/neu-auswerten), `datei-organizer` @ `ece7a3b`
  (DO 0.4.48: halber Stapel nach Neustart fortsetzen, Herkunft je getrenntem Brief im Index, Absender-Schnitt/Titel nie nur Datum, Gehaltsabrechnungen, Vorschau 60 s, Lesen-Zeile, „Neu auswerten“).
  Keine neuen `DO_RAHMEN`-Haken (DO `src/rahmen.ts` unverändert) – was im Organizer neu ist, kommt mit dem Klon.
- **Übergabe-Erkennung wie FA #448 (`src/tresor.ts` `organizer.uebernehmen`):** `OrdnerStueck.herkunft` aus `fertig.herkunft` des Klons (Quelldatei, Größe, Seiten); `dokumentAusOrganizerAktualisieren`
  bekommt `{ herkunft, text, vergeben }` → `organizerGegenstueck` des Klons (1 Prüfsumme, 2 Name+Größe, 3 Herkunft, 4 Brief desselben Stapels mit sehr ähnlichem Text; jede Unterlage höchstens einmal je Übergabe).
  Treffer aktualisiert die Angaben, von Hand Geändertes bleibt, die Datei bleibt die vorhandene; neue Ablage speichert `organizerHerkunft`. Schalter des Klons `__organizerHerkunftAlt`.
- **Meldung** nach „Ordner in die Akte legen“ (`app.js`): „✓ n von m in der Privaten Akte abgelegt. k schon in der Akte – Angaben aktualisiert.“ (Wortlaut wie `schonInAkteText` der FA).
- Proben neu `organizer-herkunft-0955` 9 (alte Übergabe ohne Herkunft → neu getrennt mit Brief mehr vorn → 3 aktualisiert, 1 neu, Titel von Hand bleibt; noch einmal über die Herkunft; Lohn April ≠ März;
  GEGEN=1 → 5 rot, Doppelte); Kern über den Klon `run-organizer-herkunft-tests` 13. Fotos `docs/vorschau/organizer-herkunft-0955/schon-in-der-akte-{360,1280}.png`. Am Gerät ungeprüft.

## Akte sortiert selbst (20.12.2026, Bausitzung „PA-Organizer“ der HS5: FA #444/#445 1:1 übernehmen) – PR #247, Fassung 0.9.54 (Code 144), **veröffentlicht 20.12.2026** Android und Windows (Läufe 50640665454, 50640667348, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.54.md`, nicht erneut ausgeben; nächste 0.9.55 – Code 145

- Klone: `familienakte` @ `fad4686` (FA #443 Personen für den Organizer, #444 Akte sortiert selbst, #445 Briefe speichern schlank), `datei-organizer` @ `ccfd0ff` (DO 0.4.47 + „Briefe speichern schnell“).
- **Logik ganz im Klon** (`lib/akte-vorbild.ts`, `app/person-kandidaten.ts`, `lib/nummer-pruefung.ts`, `dokumenteFelderSetzen`/`-Zurueck`/`vorbildUnterlagen`/`dokumenteTitelSetzen` aus `app/local-vault.ts`);
  Klebstoff `T().vorbild` in `src/tresor.ts`, Oberfläche im PA-Design in `app.js` (keine React-Teile der FA). Absender doppelt geführt (Verknüpfung „Absender“ + Notiz): `absenderBezugSetzen` hält die Verknüpfung mit.
- **Stift:** Titel, Absender, Art, Person, Bereich; ändert sich etwas, zeigt EINE Zeile `[data-vorbild-zeile]` „Auch n weitere … ändern?“ (Alle ändern / Einzeln mit Alle-Haken / ×), danach „✓ n geändert · Rückgängig“;
  Titel → „Auch n weitere so benennen?“. Von Hand Gesetztes wird nie mitgeändert. Der Stift schreibt die Art jetzt als „Dokumentart:“ (wie FA; `notizAngabe(d,'Art')` liest beides).
- **Auswählen** in „Deine Unterlagen“ (`[data-echt-auswahl]`): Alle-Haken mit Zwischenstand, 20 · 30 · 50, „Angaben ändern“ (Vorschau alt → neu, von Hand) und „Neu einordnen (n)“ (Kern + Vorbild + Person im Text, Marke „Vorbild“), Rückgängig.
- **Steckbrief:** nach dem Speichern „n Unterlagen könnten zu NAME gehören – prüfen?“ (Person dazu, bisherige bleibt); Zahlendreher-Warnung `[data-zahlendreher]` ohne die Nummer.
- **KI:** „Mit großer KI sortieren“ setzt die Vorbild-Zeile vor den Text (`vorbild.kiText`), dieselbe Maske verdeckt sie.
- **#443 Personen:** `T().rahmen.personenStand` (Prüfwert, keine Angabe), Ereignis `privateakte:personen-geaendert` (aus `rahmenMerken`; Kontakt/Steckbrief speichern frischt auf) → Brücke `DO_RAHMEN.personenStand` + `do-rahmen-personen`;
  erneute Übergabe aus dem Organizer gibt die genannte Person an `dokumentAusOrganizerAktualisieren` (nur Organizer-/KI-Zuordnungen fallen weg; Schalter `__organizerPersonPaAlt`).
- **Griffe:** Fangzone ≥ 44 px am Griff der Seitenleiste nur über nicht Bedienbarem (Schalter `__fangzoneAlt`), größer bei Maus-Nähe/Berühren (`__griffNahAlt`), ✦-Ring über `::after`, Platz am Seitenende (`#main::after`).
- Proben neu `akte-vorbild-0954` 23 (GEGEN=1 `__vorbildAlt` → 4 rot), `griffe-0954` 6 (GEGEN=1/2 je rot); `person-im-text` 15 (+personenStand), `stift-halten`/`akte-0926` an „Dokumentart:“ angepasst; Kern über den Klon
  `run-akte-vorbild-tests` 11, `run-personen-131-tests` 8, `run-stapel-speichern-tests` 14. Fotos `docs/vorschau/akte-vorbild-0954/`, `docs/vorschau/griffe-0954/` (Griff nur unter 1000 px, darum kein 1280-Foto). Am Gerät ungeprüft.

## Lesetempo und Vorbild-Abgleich (19.12.2026, Bausitzung „PA-Organizer“ der HS5) – PR #245, Fassung 0.9.53 (Code 143), **veröffentlicht 19.12.2026** Android und Windows (Läufe 50545985373, 50545987049, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.53.md`, nicht erneut ausgeben; nächste 0.9.54 – Code 144

- Klone: `datei-organizer` @ `b71ac8a` (DO 0.4.46: Lesetempo Hybrid + „Rest ≈“, Abgleich mit bestätigten Dokumenten `lib/vorbild.ts`, Bank aus der BLZ), `familienakte` @ `ae8ca65` (FA 2.28.130, Merge von #440: Organizer-Klon und Sortier-Kern mit Lesetempo, Vorbild, BLZ).
- **Vorbild-Abgleich braucht in der Hülle nichts:** er läuft ganz im Organizer über dessen eigene Liste (bestätigte Felder, Speicher `do-vorbilder-v1` – im Rahmen über die Brücke als `pa_…`).
  Nachgesehen in FA #440: dort keine Brücke und kein `DO_RAHMEN`-Haken, der bestätigte Dokumente der Akte an den Organizer gibt (#440 ändert nur Klon, Sortier-Kern, Fassung) – also auch hier keiner.
  Bestätigte Unterlagen der Akte als Vorbilder bräuchten erst einen Haken im DO (`src/rahmen.ts`).
- **Lesetempo:** `DO_RAHMEN.ocrGenau` ist freiwillig; die Akte setzt weder `ocr` noch `ocrGenau` → der Organizer im Rahmen liest mit seinem eigenen Lesekern (Hybrid, Restzeit).
- Proben: `run-vorbild-tests` 30 und `run-stapel-tempo-tests` 12 über den Klon, `person-im-text` 14, Organizer-Proben, `stapel-ki` 10, übrige siehe PR. Am Gerät ungeprüft.

## Schreiben robuster (19.12.2026, Bausitzung „PA-Organizer“ der HS5, Folge aus `schreiben-sperre` 1 von 8 rot) – Zweig `claude/pa-schreiben-robuster`, Fassung nicht erhöht, nicht ausgegeben

- **Ursache (belegt):** unter Last (je Kern ein beschäftigter Prozess) gab `registerErneut` in 1 von 10 Läufen auf – 6 kurze Versuche (< 1 s) verloren gegen ein zweites Fenster, das ohne Pause schreibt.
  Dazu ein zweiter Fehlerweg (1 von 20 Läufen): das ungesperrte Lesen des Registers am Anfang (`readIndex` des Klons) scheitert mit `NotReadableError … could not be read`, während das andere Fenster die Datei ersetzt.
- **Gebaut (`src/tresor.ts`):** bis zu 14 Versuche, Pause 40 ms verdoppelt bis höchstens 900 ms, gestreut (zusammen höchstens rund 9 s); `erneutBar` wiederholt auch den Lesefehler (alle Schritte unter `registerErneut`
  ändern nur das Register, das Schreiben des Klons liest unter seiner Sperre – der Lesefehler kommt also vor dem eigenen Schreiben). Gegenprobe-Schalter `__paErneutAlt` (alte Wiederholung). `_registerErneut` am
  `PrivateAkteTresor` nur für die Probe.
- Probe `schreiben-sperre` 11 (Teil C mit gestelltem Vorgang: 8 Abweisungen, Lesefehler, fremder Fehler einmal; GEGEN=2 → 2 rot; `LAST=1` hält alle Kerne beschäftigt): unter Last neu 20/20 grün; die alte Wiederholung war
  unter Last nur selten rot (1/10, danach 0/50) – darum die sichere Gegenprobe in Teil C. Übrige Proben grün (`probe.cjs` 658/0, `register-konflikt` 3, `stift-halten` 5, Organizer-Proben).

## Werkstattrechnungen (Bosch-Fund, 19.12.2026, Bausitzung „PA-Organizer“ der HS5) – PR #242, Fassung 0.9.52 (Code 142), **veröffentlicht 19.12.2026** Android und Windows (Läufe 50500893454, 50500895161, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.52.md`, nicht erneut ausgeben; nächste 0.9.53 – Code 143

- Klone: `datei-organizer` @ `e8dac55` (DO #193 + #194, Kern 2.28.129: Anschriftfeld „Nachname, Vorname“, Marke weicht dem Betrieb aus der Rücksendezeile, Rücksendezeile ist kein Empfänger; Werkstattrechnung → Bereich „Auto & Mobilität“ bzw. Motorrad),
  `familienakte` @ `7af6c45` (FA 2.28.129 mit #435 `stapel-werkzeug` – gleiche Rechnungsnummer = Folgeseite, kein Schnitt – und #436 Sortier-Kern @ DO e8dac55). Hülle unverändert.
- Proben: `person-im-text` 14, Organizer-Proben, `stapel-ki` 10, `copilot` 188, `schreiben-sperre` 7 (1 von 8 Läufen rot: zweites Fenster schreibt ohne Pause, `registerErneut` gibt nach
  `REGISTER_ERNEUT_MAL` Versuchen auf – betrifft nicht diesen Nachzug). Am Gerät ungeprüft.

## Person der Akte im Text, Haushalt (19.12.2026, Bausitzung „PA-Organizer“ der HS5, Gerätefund Klaus: der Organizer fragte bei Gehaltsabrechnungen/Rechnungen „Person?“/„Absender?“) – PR #240, Fassung 0.9.51 (Code 141), **veröffentlicht 19.12.2026** Android und Windows (Läufe 50472507228, 50472508665, ausgelöst von HS5), Nachweis `docs/VEROEFFENTLICHUNG-0.9.51.md`, nicht erneut ausgeben; nächste 0.9.52 – Code 142

- Klone: `familienakte` @ `e518aee` (FA 2.28.128 mit #432: `personImText`, `haushaltFuerRahmen` in `lib/ich-abgleich.ts`), `datei-organizer` @ `a3c56f3` (DO #192: Person und Absender ohne Rückfrage, wenn beides auf der Seite steht).
- **`src/rahmen-akte.ts`:** `rahmenMerken` sammelt je Person Name, Anschrift, Geburtsdatum (`birthDate`), Nummern des Steckbriefs (`steckbriefLesen` des Klons) und Rolle (`data.rolle`) – nur im Speicher des Hauptfensters.
  `rahmenPersonImText` = `personImText` des Klons (Gewichte unverändert; Gleichstand/nichts → null), `rahmenHaushalt` = `haushaltFuerRahmen` (Anrede aus der Rolle/unter 18 → Kind, Name = häufigster Nachname).
- Weg: `T().rahmen.personImText`/`haushalt` → `PrivateAkteRahmen` (`app.js`) → `DO_RAHMEN.personImText`/`haushalt` (`rahmen/organizer-bruecke.js`, nur zusammen mit `ich`). Hinaus gehen nur `{ id, name, treffer, sicher }`
  bzw. `{ name, personen:[{ id, vorname, name, anrede }] }` – nie Anschrift, Nummer, Geburtsdatum. Gegenprobe-Schalter `__personImTextAlt`, `__haushaltAlt`.
- Probe neu `person-im-text` 14 (zwei Personen gleicher Anschrift + Kind; Anschrift allein → null; im echten Organizer: Zeugnis an die Mutter über das Kind → Kind sicher, Gehaltsabrechnung → Empfänger sicher;
  GEGEN=1 ohne personImText rot, GEGEN=2 ohne Haushalt → Zeugnis geht an die Mutter, rot). Fotos `docs/vorschau/person-im-text/` (`PA_FOTOS=1`). Übrige Proben grün. Am Gerät ungeprüft.

## KI im „Stapel prüfen“ wie in der Familienakte (19.12.2026, Bausitzung „PA-Organizer“ der HS5: „Private Akte 1:1 mit den Funktionen der Familienakte“) – PR #237, Fassung 0.9.50 (Code 140), **veröffentlicht 19.12.2026** Android und Windows (Läufe 50444324824, 50444326530, ausgelöst von HS5 auf Klaus' Wort; enthält 0.9.46–0.9.49), Nachweis `docs/VEROEFFENTLICHUNG-0.9.50.md`, nicht erneut ausgeben; nächste 0.9.51 – Code 141

- **`src/stapel-ki.ts`** ersetzt beim Bau (`tools/bau.mjs`, Plugin `stapel-ki`, nur im Stapel-Bündel, nur für Importe aus `klone/familienakte/app/`) den Import `./akte-ki` des Klons:
  `akteKi(profil)` wie dort (Maske `claudeTor` + Modul 25, Arten, Lernzähler, Lernpaare, Gesundheit über `gesundheitAufteilen`/`gesundheitVerdecktLesen` – derselbe Schlüssel
  `familienakte-ki-gesundheit-v1` wie der Schalter im ✦), nur der Direkt-Weg ist der der Akte: `parent.PrivateAkteRahmen.kiDirekt` → `rahmenDirekt` (`pa_ki_schluessel_v1`, Leck-Prüfung der Akte
  vor dem Senden, Tagesgrenze, Kosten). Fehler aus dem Hauptfenster werden als Error des Rahmens weitergereicht (sonst „unbekannter Fehler“ – anderes Fenster, kein `instanceof Error`).
  Der Klon bleibt unverändert; im Stapel-Bündel steckt kein Schlüsselspeicher der Familienakte mehr.
- **`src/stapel-seite.tsx`:** `profil` (= `profilAusAkte` des Registers, erst mit offenem Tresor), `fristAnlegen` (Frist aus „Mit KI bearbeiten“ mit Verknüpfung zur Unterlage, wie FA), `nurKopieErledigt`.
  Damit erscheinen „Mit KI bearbeiten“, „Text mit KI prüfen“ und „Trennstellen von Claude prüfen“ wie in der Familienakte (nur auf Tipp, nur unsichere Stapel, Gesundheit ab Werk nicht gesendet).
  `rahmen/stapel/index.html` lädt die Maske `native/25_pseudonym.js` des Klons (im Web-Paket mit `public/`).
- Probe neu `stapel-ki` 10 (Trennstellen 1280/360: Knopf, eine Anfrage mit dem Schlüssel der Akte, Name verdeckt, Übernehmen/Verwerfen; Gesundheit nicht gesendet; Leck-Prüfung hält an, Grund am Knopf;
  GEGEN=1 Direkt-Weg wie im Klon → 5 rot, GEGEN=2 ohne Maske → 6 rot). Fotos `docs/vorschau/stapel-ki/`. Übrige Proben grün. Am Gerät ungeprüft.

## Familienakte 2.28.127 – Trennstellen (19.12.2026, Bausitzung „PA-Organizer“ der HS5) – Zweig `claude/pa-127-trennstellen`, Fassung 0.9.49 (Code 139, Ansage HS5), nicht ausgegeben

- Klone: `familienakte` @ `1da7c4e` (2.28.127, „Trennstellen von Claude prüfen“ im Stapel-Werkzeug, neuer Anschluss `trennKi`), `datei-organizer` @ `da998f5` (stapel-werkzeug @ FA ac9a3bd).
- **`trennKi` nicht angeschlossen (freiwillig, HS5):** der Knopf erscheint nur mit `trennKi`, sonst `ki`, sonst `einordnen.bearbeiten`. „Stapel prüfen“ der Akte (`src/stapel-seite.tsx`) gibt dem
  `StapelPruefen` des Klons kein `profil` → kein KI-Weg, der Knopf bleibt unsichtbar (wie bisher „Mit KI bearbeiten“ dort). Der Weg des Klons (`akteKi`/`claudeDirekt`) liest den Schlüsselspeicher der
  Familienakte, nicht `pa_ki_schluessel_v1` der Akte – Anschluss bräuchte einen eigenen `StapelKi` der Hülle (Tor + `rahmenDirekt` aus `src/ki.ts`) und eine Probe. Der DO-Klon im Rahmen setzt in seinem
  Stapel weder `ki` noch `trennKi` – auch dort unsichtbar.
- Proben: `probe.cjs` 658/0, `test-native` 73, `copilot` 188, Organizer-Proben, `schreiben-sperre` 7, `stift-halten` 5, `stapel-pruefen` KURZ 21, `rahmen-lesekern` 9, übrige grün. Am Gerät ungeprüft.

## Schreiben ohne Verlust (18.12.2026, Bausitzung „PA-Organizer“ der HS5, Folge aus `stift-halten`) – Zweig `claude/pa-schreiben-sperre`, PR #235, Fassung 0.9.48 (Code 138, Ansage HS5), nicht ausgegeben

- **Befund:** die eigenen Schreibwege der Hülle (über `akteFuerAbgleich`/`akteNachAbgleichSchreiben` mit `registerErneut`) verlieren nichts; Lesen (`liste()`, `echtLaden`) während des Schreibens
  auch nicht (mit FA 2.28.125 nachgestellt). **Verlust** gab es bei gleichzeitigen kurzen Änderungen über den Kern des Klons (`dokumenteBereichSetzen`, `saveLocalStammRecord`, `dokumenteZuordnen`,
  `createLocalFamilyRelation`, `confirmLocalContextLink`, Kontakt/Steckbrief): 5 von 9 mit „zwischenzeitlich geändert“ abgewiesen, Absender doppelt möglich (`zuordnen` las vor dem Anlegen).
- **Gebaut (`src/tresor.ts`):** `sperre` (Web Lock „pa-register-schreiben“, sonst Kette) für `bereichSetzen`, `artSetzen`, `akten.personAnlegen/akteAnlegen/zuordnen/umbenennen/akteGehoert/zusammenlegen/entfernen`,
  `kontaktSpeichern`, `steckbriefSpeichern`; `kurz` (= `registerErneut`) um jeden einzelnen Schreibschritt in den Klon (abgewiesen = nichts geschrieben, sicher zu wiederholen). Nie verschachteln
  (ein gesperrter Weg ruft keinen anderen gesperrten). Gegenprobe-Schalter `globalThis.__paSchreibenAlt`.
- Klone: `familienakte` @ `1f73165` (FA 2.28.126, #425 `kurzErneut`: kurze Register-Änderungen des Kerns wiederholen selbst bei Konflikt), `datei-organizer` @ `e2f5b54` (kopfVorgabe-Korrektur).
  Mit #425 übersteht ein zweites Fenster auch ohne die Hülle; neun gleichzeitige Änderungen in einer Seite verlieren ohne `sperre` weiter (GEGEN=1 → 3 rot).
- Probe neu `schreiben-sperre` 7 (9 gleichzeitig; zweites Fenster schreibt ohne Sperre dazwischen).

## Ziele Familienakte ↔ Private Akte (18.12.2026, Bausitzung „PA-Organizer“ der HS5, Spiegelbild zu FA #423) – Zweig `claude/pa-125-ziele`, PR #234, Fassung 0.9.47 (Code 137, Ansage HS5), nicht ausgegeben

- Klone: `familienakte` @ `fcb0448` (FA 2.28.125, #423/#424: `betraege`, `organizer-aktualisieren`, `organizer-ziel`, `dokumentAusOrganizerAktualisieren`, Sortier-Kern @ DO 39100e8), `datei-organizer` @ `39100e8` (endgültig, mit DO #186: Zielwahl FA↔PA,
  „Mit KI bearbeiten“ auch für fertige).
- **Eingetipptes im Stift bleibt:** `mainZeigen` merkt Werte und Fokus offener `form[data-form=zuordnen]` und setzt sie nach dem Neuzeichnen wieder (Fund: `akte-0926` 2/10 rot – ein spätes Neuladen
  leerte das Feld „Art“ zwischen Eintippen und „Übernehmen“). Probe `stift-halten` 5 (GEGEN=1 → 3 rot). Hinweis an die FA: häufiges `liste()` während eines Schreibens verlor in der Probe den Eintrag.
- **Annahme aus der Familienakte:** `tresorEingangHolen` nimmt `organizer-index.json` von `datei-organizer` **und** `familienakte`; liegt ein Index da, wird nur seine Übergabe (gleicher `bezug`)
  geholt und quittiert, alles andere bleibt bis zum nächsten Holen. Einordnung wie bisher über `organizerUebernahme` (Titel, Bereich, Art, Absender, Datum, `betraege`).
- **Erneute Übergabe aktualisiert:** `organizer.uebernehmen` ruft zuerst `dokumentAusOrganizerAktualisieren` des Klons (Prüfsumme, sonst Name + Größe; von Hand Geändertes bleibt, Protokoll „aus dem Organizer aktualisiert“).
- **Beträge mit Rolle:** `betraege` (Hauptbetrag vorn) gehen mit `saveLocalDocument` an das Dokument; `T().betraege.haupt/alle`; Steckbrief „Betrag: Auszahlung 1.799,85 €“, „Beträge: …“.
  Rollen-Wörter aus `BETRAG_ROLLEN` des Klons (unbekannte groß geschrieben – z. B. „Zu-zahlen“; gemeldet an HS5).
- **Ziel „Familienakte“:** `PrivateAkteRahmen.ziele`/`zielBereit` → Brücke `DO_RAHMEN.ziele` (`private-akte`, `familienakte` über `pro-tresor`), `zielBereit(id)`; `uebergeben({…, ziel:"familienakte"})`
  → `T().organizer.anFamilienakte` (nur Bestätigtes, Datei für Datei `PaTresor.senden` mit `ziel:"familienakte"` ins Fach `eingang-familienakte`, zuletzt `organizer-index.json` mit genau diesen Dateien,
  `bezugFuer`/`dokumentIdFuer`/`indexFuer` des Klons), Antwort mit `je` (`abgelegt`/`unbestaetigt`/`fehler`), EINE Zeile „An die Familienakte übergeben · k von n“; nichts in den PA-Eingang.
  `PaTresorPlugin.senden` erlaubt jetzt `bookledgerpro` und `familienakte`. Die Zielwahl-Oberfläche kommt aus dem DO-Klon (noch nicht in `d8fada2`).
- Proben: neu `organizer-125` 19 (mit Zielwahl im Organizer; GEGEN=1 → 5 rot, GEGEN=2 → 9 rot; wartet auf das Quittieren nach `echtLaden`), `stift-halten` 5; `probe.cjs` 658/0, `test-native` 73, `copilot` 188, Organizer-Proben, `steuermappe` 17, `tresor-holen` 4, übrige grün. Am Gerät ungeprüft.

## Organizer wie Familienakte 2.28.124 (18.12.2026, Bausitzung „PA-Organizer“ der HS5) – Fassung 0.9.46 (Code 136, Ansage HS5), PR #233, nicht ausgegeben (PWA nach dem Merge über Pages, APK/Windows erst nach Klaus' Test)

- Klone: `datei-organizer` @ `d8fada2` (Arbeitsordner über den Eintrag, große PDFs seitenweise, „Direkt mit Claude“ in Teilen, sprechende Listennamen, Heute-Datum nie bestätigt,
  Gehaltsabrechnung, Formular-Datum, eigener Name nie im Titel …), `familienakte` @ `c3abaee` (FA 2.28.124 mit #419–#421: `claude-direkt` 64 000/`direktAntwortText`, `knopf-antwort.ts`, `briefDatum`/`titelSaeubern`, `stapelTextNutzenWaehlen`, `titel-reparatur`, Sortier-Kern @ DO d8fada2).
- **Titel-Reparatur (FA #420):** `T().titelBereinigen()` (`titelReparieren` + `dokumenteTitelBereinigen` des Klons) einmal je Akte beim ersten `echtLaden` (Merker `pa-titel-bereinigt-124:<Tresor>`), Meldung „n Titel … bereinigt“. Gehalts-Betrag (`betrag-brutto`) und Eingangstitel (`eingang-titel`) braucht die Hülle nicht: die Akte nutzt `betrag-brutto` nicht, der Eingang zeigt den Titel der Unterlage (kommt jetzt aus `fertig.titel`).
- **Haken der Hülle** (wie FA #419): `DO_RAHMEN.textNutzen {lesen, waehlen, hoeren}` (Wahl `familienakte-stapel-text-nutzen-v1` im Speicher der Akte, Ereignis „do-rahmen-text-nutzen“ im Rahmen;
  `T().rahmen.textNutzen`, Brücke); `kiDirekt` mit `direktMaxTokens` (64 000, gedeckelt durch die Tagesgrenze) und `direktAntwortText` (abgeschnitten/abgelehnt/leer → lesbarer Fehler);
  Übernahme: Titel `fertig.titel`, Datum `briefDatum` des Klons (nie der Übergabetag); Annahme als EINE Zeile „Aus dem Organizer übernehmen · k von n“ (`#ord-stand`);
  **„Knopf antwortet sofort“**: `knopfAntwortAnbinden()` in `tresor.js`, CSS am Ende von `app.css` (translate/filter, Punkte `data-arbeitet`).
- **Nicht in dieser Runde (HS5, nur notiert):** Mehrfach-Ziele (FA ↔ PA, später BookLedger Pro, Private Brain) – kommt gemeinsam mit FA/DO.
- Proben: neu `organizer-124` 16 (GEGEN=1 → 10 rot); `probe.cjs` 658/0, `test-native` 73, `copilot` 188, `organizer-haken` 16, `-text` 11, `-vorgang` 9, `-bestaetigt` 10, `akte-0926` 74,
  `leiste` 116, `stapel-pruefen` KURZ 21, `kalender-breit` 27, `kalender-eingabe` 19, `einrichten` 48, `rahmen-lesekern` 9. Fotos `docs/vorschau/organizer-124/`. Am Gerät ungeprüft.

## Haken für den Organizer im Rahmen, FA 2.28.123 / DO 0.4.45 (17.12.2026, Bausitzung „PA-Organizer“ der HS4) – Fassung 0.9.45 (Code 135), PR #232, nicht ausgegeben (Veröffentlichung macht HS4)

- Klone: `familienakte` @ `9cafff9` (2.28.123 mit #411–#416: Maske 2, Leck-Prüfung, `ich-abgleich`, `stapel-werkzeug` Endstand), `datei-organizer` @ `25f730e` (0.4.45, #177–#181).
- **`window.PrivateAkteRahmen`** (`app.js`, wie `FamilienakteRahmen`) → `rahmen/organizer-bruecke.js` setzt `DO_RAHMEN.leckPruefen` (`{leck, grund, kennung, kennungen}`, Prüfung
  `leckVorDemSenden` aus dem FA-Klon; leeres Profil = `{leck:true, grund:"Profil leer – nicht geprüft"}`), `kiDirekt` (`{fragen(auftrag, signal)} | {grund}`; `src/ki.ts rahmenDirekt`:
  Schlüssel/Grenzen wie im ✦, Leck-Prüfung VOR dem Senden, Tagesgrenze, Kosten gebucht), `ich`/`ichImText` (`familienakte-ich-v1`, Anschrift nur ja/nein), `gesundheitZurKi` (ab Werk „verdeckt“).
  Bausteine in `src/rahmen-akte.ts` (Profil = `profilAusAkte` des Klons, frisch aus dem Register). `ki.js` lädt über den Lader des Co-Piloten (`window.PAKiLaden`), nie doppelt.
  Nicht gebaut (später): ocr, wach, lesart, stapelOrdner.
- Proben: neu `organizer-haken` 16 (GEGEN=1 Hülle prüft nicht → 7 rot, GEGEN=2 Brücke ohne Haken → 15 rot); `stapel-pruefen` an die kurze Laufzeile (FA #407) angepasst, KURZ 21;
  `probe.cjs` 658/0 (KI-Sortieren: Maske 2 verdeckt mehr statt zurückzuhalten; Klarnamen-Prüfung als ganzes Wort und nur in den Unterlagen), `test-native` 73, `copilot` 188, übrige grün. Am Gerät ungeprüft.

## Organizer-Stand der Familienakte 2.28.122 (16./17.12.2026, Bausitzung „PA-Organizer“ der HS4) – nicht ausgegeben (Veröffentlichung macht HS4)

- Klone: `familienakte` @ `ef94e0b` (2.28.122, bringt `stapel-werkzeug/` mit Pin), `datei-organizer` @ `1902268` (0.4.44 endgültig, Paket-Pin FA 015e515). Vorher auf main: #229 (3a/3b), #230.
- **Annahme aus dem Organizer** (`src/tresor.ts` `organizer`), alles über Teile des Klons (keine eigene zweite Logik): Text je Datei der Übergabe (`DO_RAHMEN.uebergeben` → `dateien[].text`)
  über `indexMitTexten` in den Index, gelesen von `organizerUebernahme` (`vorschlaege.text`) – keine zweite Texterkennung (`organizer.selbstGelesen()`); Index-`vorgang` (nur bestätigte, `fertig.vorgang`)
  → offene Akte gleichen Namens über `offenerVorgangNamens`, sonst EINE (`akten.akteAnlegen`). **3c:** nur im Organizer Bestätigtes (`fertig`) geht in die Akte – im Fenster „Ordner in die Akte legen“
  ohne Haken, gesperrt, roter Grund mit „?“ (`offen` des Klons), Bestätigtes „✓ bestätigt“; `uebernehmen` weist Unbestätigtes auch bei direktem Aufruf ab; Knopf zählt die angehakten Dateien.
  Pro-Tresor: Unbestätigtes und die Sortierung werden nicht quittiert (kommen beim nächsten Holen wieder). Ohne Index (einfacher Ordner) wie bisher.
- **Bau:** `tools/bau.mjs` lädt CSS-Importe leer und hängt jede importierte Stildatei (aus dem metafile, keine feste Liste) hinter kalender.css/stapel.css.
- **Kalender:** Kästen-Leiste im Vollbild 9 px höher (Pillen-Überschriften des Klons) – `--pa-kaesten-h` gemessen (`src/kalender-seite.tsx`), `seite.css` nimmt es als Abstand.
- **Stapel prüfen:** Laufzeile heißt jetzt „PDF n von N · …“ (`laufText` des Klons) – Probe angepasst; der ✦ des Co-Piloten lag auf „Anhalten“/„Fertig“ unten rechts → solange `#stapelrahmen` offen ist, ist er weg (`copilot.css`).
- Proben: neu `organizer-text` 11 (GEGEN=1 → 4 rot), `organizer-vorgang` 9 (GEGEN=1 → 3 rot), `organizer-bestaetigt` 8 (GEGEN=1 → rot); `stapel-pruefen` KURZ 21 (GEGEN=4 ✦ → rot), `kalender-breit` 27
  (misst die erlaubte Listenhöhe), `probe.cjs` 658/0 (Übergabe-Prüfungen auf 3c umgestellt), `test-native` 73, alle übrigen Proben grün. Fotos `docs/vorschau/organizer-0444/`. Am Gerät ungeprüft.

## Stapel prüfen wie in der Familienakte (09.12.2026, Leitsitzung M) – Fassung 0.9.44 (Code 134), **veröffentlicht 10.12.2026** Android und Windows (Läufe 48458099135, 48465967631, ausgelöst von der Hauptsitzung), Nachweis `docs/VEROEFFENTLICHUNG-0.9.44.md`, nicht erneut auslösen; nächste 0.9.45 – Code 135 (FA 2.28.113, WP 1.2.3, PBP 1.0.77)

- **Klaus 09.12. (über die Hauptsitzung): „genau derselbe Ablauf wie in der Familienakte“, Ende „liegt an der richtigen Stelle mit Terminen“.** Klon `familienakte`
  @ `880a9dd` (2.28.111), `bookledger` @ `42bdd15` (0.1.27; die zehn Dateien unverändert). Werkzeug unverändert aus dem Klon (`app/stapel-pruefen.tsx`, PDF-Leser,
  `lib/stapel-kern/`, Trennblatt `FA-TRENNBLATT-1` – nie ändern, Hintergrund, lesbare Kopie, unsichere Wörter) im Rahmen `rahmen/stapel/index.html`
  (`<base>` auf `klone/familienakte/public/`, dort sucht der Klon pdf.js, pdf-lib, Texterkennung, Trennblatt). Gestell `src/stapel-seite.tsx` → `npm run bau`
  schreibt `rahmen/stapel/stapel.js` + `stapel.css` (in `bau:pruefen`). Briefe bis „Ablegen“ nur im Speicher der Seite; Fristen beim Ankommen über
  `eingangAufFristenLesen` des Klons („erkannt“), nach „Stimmt“ `saveLocalDocument` (Bereich, Titel, Datum, Notiz „Absender: … · Art: Brief · Aus „Stapel prüfen““,
  Text) + Verknüpfung Frist → Unterlage, `fristBestaetigen`. Schließen mit offenen Briefen fragt (In den Eingang = „Sonstiges“ / Verwerfen / Weiter prüfen).
- **Hülle (`app.js`):** Knopf „Stapel prüfen“ im Eingang (`[data-stapel-knopf]`) und unter Importieren; der Rahmen `#stapelrahmen` bleibt unsichtbar stehen,
  solange im Hintergrund gelesen wird; Leiste `#stapelleiste` „Stapel wird vorbereitet …“ → „n Briefe bereit zum Prüfen“ mit „Prüfen“ (öffnet bei Schritt 2).
  Nachrichten `pa-stapel-*` nur aus diesem Rahmen. Android: `FamilienakteArbeitPlugin` + `ArbeitDienst` aus dem Klon (Lesen bei Bildschirm aus).
  CI: `tools/ci/gradle-mit-wiederholung.sh` (Workflow PDF Pro #100, Wiederholung nur bei HTTP 429).
- **Nicht gebaut:** COOP/COEP in Windows/Android – in der Quelle (Workflow PDF Pro `native/native-lesekern.js`) steht `GENAU_AB_WERK = false` (isoliert gemessen
  2,5× bzw. 4,4× über der Grenze 2×), also „Schnell“ ab Werk; Isolation würde Rahmen und Anmeldefenster gefährden. PDFs, die schon im Eingang liegen, nimmt
  das Werkzeug hier nicht (keine Warteschlange).
- **Teil 2 (PR #221):** Klon `datei-organizer` @ `e105116` (0.4.39), `workflow-pdf` @ `ad056ce` (1.2.0), `privat-brain-pro` @ `008a3d7` (1.0.76) – jeder bringt
  sein eigenes „Stapel prüfen“ und seinen Lesekern mit; jeder läuft in der Akte in seinem eigenen Rahmen (eigenes Fenster), also je Rahmen ein Werkzeug,
  Tesseract einmal angebunden (Probe `tests/rahmen-lesekern.mjs` 9, GEGEN=1 Anschluss doppelt → rot). Die Lesekern-Modelle (27 MB, byte-gleich) liegen im
  APK je Klon einmal (DO, WP, PBP-App-Seite; mit FA 2.28.112 vier) – nicht entdoppelt. Spracherkennung „Android“: in Hülle und Datei-Organizer vorhanden,
  übrige Rahmen hören über die Weiche der Hülle (`android-diktat` 39, `tools-sprache` 6). **Offen:** Familienakte 2.28.112 (Lesekern) nachziehen.
- **Teil 3:** Klon `workflow-pdf` @ `65c815d` (1.2.1: Scans werden beim Öffnen gelesen, die Suche findet erkannten Text). `tests/probe.cjs` 658/0: zählt die Auskunft
  „Estimating resolution as …“ von Tesseract nicht als Fehler (wie `tests/scan.mjs` in Workflow PDF); Importieren hat jetzt 4 Zeilen (mit „Stapel prüfen“); in `was-kann.html`
  die Punkte von 0.9.43 abgehakt (veröffentlicht). Workflow PDF in der Familienakte (`klone/familienakte/public/apps/workflow-pdf/`) kommt erst mit deren Pin.
- **Teil 4:** Klon `workflow-pdf` @ `dff5a88` (1.2.2: Prüfung auf versteckte Anweisungen beim Öffnen bis 60 Seiten, ab 61 einmal die Frage; Lesekern Fassung 2).
  Die Hülle hat keine eigene Lesekern-Kopie (nur in den Klonen). Neue Probe `tests/wfpdf-autopruefung.mjs` 9: „Mit Workflow PDF bearbeiten“ prüft im Rahmen genau einmal,
  erneutes Öffnen prüft nicht noch einmal, das Hauptfenster prüft nichts (GEGEN=1 zweiter Anstoß → rot).
- **Teil 5:** Klon `familienakte` @ `bc05a59` (2.28.112: Lesekern Fassung 2 unter `public/lesekern/` mit Pin, `app/lesekern.ts`, Texterkennung-Karte; im FA-Klon steckt Workflow PDF 1.2.1,
  im eigenen WP-Klon 1.2.2 – gewollt). `app/pdf-leser.tsx` holt seine Stile jetzt selbst (`import "./pdf-leser.css"`): `tools/bau.mjs` lädt CSS-Importe im Stapel-Bündel leer
  und hängt `app/pdf-leser.css` des Klons hinten an `rahmen/stapel/stapel.css`. Im Rahmen „Stapel prüfen“ lädt der Lesekern erst bei der Texterkennung, genau einmal
  (`stapel-pruefen.mjs` E, 19; GEGEN=3 doppelt → rot). Lesekern samt Modellen (~27 MB, `seite-putzen.js` überall sha256 f135a1aa…) liegt damit im APK fünfmal (DO, WP, PBP-App-Seite, FA `public/lesekern`, FA `public/apps/workflow-pdf`), nicht entdoppelt.
- Proben: neu `tests/stapel-pruefen.mjs` 18 (121 Seiten/45 Briefe mit Abbrechen+Fortsetzen, 31 PDFs/93 Briefe mit Abbrechen+Fortsetzen, Scan mit Texterkennung,
  fremder QR, unsicheres Wort, lesbare Kopie, Hintergrund, nichts ohne Bestätigung; `KURZ=1` kleiner; GEGEN=1/2 rot), `test-native` 73. Am Gerät ungeprüft.

## Private Brain Pro 1.0.75 – Mail-Papierkorb, Stern, Newsletter (09.12.2026, Bausitzung H) – Fassung 0.9.43 (Code 133), **veröffentlicht 09.12.2026** Android und Windows (Läufe 48284759630, 48285522397, ausgelöst von der Hauptsitzung), Nachweis `docs/VEROEFFENTLICHUNG-0.9.43.md`, nicht erneut auslösen; nächste 0.9.44 – Code 134

- Klon `privat-brain-pro` @ `dbc0cca` (1.0.75, Vertrag dort `docs/MAIL-AUFBEWAHRUNG.md`): Papierkorb 7 Tage (wählbar), Wiederherstellen/Leeren im Explorer von Private Brain,
  abgelaufene Newsletter in den Papierkorb, Stern = immer behalten, nur eine App räumt zur Zeit auf (Sperre im Fach „Private Brain“). Die neue Datei `native-mail-aufbewahrung.js`
  lädt `prepare-web.mjs` des Klons selbst vor `native-mail-index.js`; `MailAufbewahrung.java` kommt mit dem ganzen Paket `privatebrain/pro` (`klon-quellen.mjs`).
- In der Akte: `PBAkte.imRahmen()` ist wahr, sobald die Akte auf `akte-bereit` mit `akte-hallo` antwortet (schon seit 0.9.38; Probe `akte-hallo` 18) – dann legt nur Private Brain Pro selbst
  Kopien im Tresor an. Papierkorb-Ansicht: der Explorer von Private Brain im Rahmen (keine eigene Ansicht der Hülle nötig). **Marke „übernommen“:** die Akte liest das Fach „Private Brain“
  nicht und steht nicht in `Fach.APPS` – was sie übernimmt, trägt ihr eingebautes Private Brain als `r.akte` ein (Stern).
- „Neu in 0.9.43“ oben in `was-kann.html` (`[data-neu]`, ◷). Proben: `probe.cjs` 658/0, `akte-hallo` 18, `mail-neu` 7, `copilot` 188, `leiste` 116, `kalender-fuehrer` 6, `steuermappe` 17, `test-native` 70.

## Abgleich mit der Familienakte und Steuermappe (08.12.2026, Bausitzung H der HS Familienakte) – Fassung 0.9.42 (Code 132), PR #214 und #215, **veröffentlicht 08.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.42.md`, nicht erneut auslösen; nächste 0.9.43 – Code 133

- **Teil 1 Abgleich:** Liste `docs/ABGLEICH_2026-12-08_FAMILIENAKTE.md` (14 Punkte, 8 gebaut, 2 bewusst nicht; je Punkt Vorteil · Nachteil · So in der Familienakte · Rücknahme-Datei unter `docs/abgleich-ruecknahme/`). Klon `familienakte` @ `ff7cf5b` (2.28.107 + Steuermappe-Kern), Klon `datei-organizer` @ `d52bb30` (0.4.38).
  `registerErneut` in `src/tresor.ts` (jeder Schreibweg über `akteFuerAbgleich`/`akteNachAbgleichSchreiben` liest bei „zwischenzeitlich geändert“ neu und schreibt noch einmal);
  Kalender-Seite setzt `aktualisiererSetzen` (⟳ des Klons) und hängt `KalenderFragenHost` an; `tresorEingangHolen` antwortet während eines Laufs und sieht beim Zurückkehren nach
  (`visibilitychange`, höchstens jede Minute, nie über einem Fenster); Mail-Rückweg im Register (`T().mailHerkunft`, Kern `dokumenteMailHerkunftSetzen`, `mailWeg` in `app.js`);
  ⋯-Menü `lmPassen` (11 px, dann `WORT`, dann „…“); `#pwa-neu` mit Wolke.
- **Nachtrag 09.12.2026 (Klaus: „du kannst 9 und 10 einbauen“; ausgegeben mit 0.9.43):** #9 `useFuehrer` in `src/kalender-seite.tsx` – die Glocke gleicht ab,
  wenn der Kalender zu ist; Web Lock `pa-kalender-abgleich`, Kanal `pa-kalender-abgleich` („kalender-will“), die Glocke lässt nach `exklusiv` los; Meldungen der Glocke als `toast`
  (`app.js`). Probe `tests/kalender-fuehrer.cjs` 6 (GEGEN=1/2 rot). #10 `PaTresorPlugin`: `orteMelden` → `FremdeOrte.melden(…, "private-akte", …)` in `load()`, nach dem Entsperren, in `orte`;
  `test-native` 70 (GEGEN_ORTE=1 rot). Rücknahme `docs/abgleich-ruecknahme/09-…`, `10-…`.
- **Teil 2 Steuermappe** (wie Familienakte Bausitzung D, PR #333 dort; Format `klone/familienakte/docs/BRIEF_BOOKLEDGERPRO_2026-12-08_STEUERMAPPE-FORMAT.md`): Kern unverändert aus dem Klon
  (`lib/steuermappe.ts`, `dokumentSteuerSetzen`, `text-pdf`, `zip-schreiben`), Klebstoff `src/steuer.ts` (`T().steuer`): Quelle **`private-akte`**, Posten-Kennungen **`pa-…`** (`paId`; die
  Dokument-Nummern beider Akten können gleich sein), `uebergeben` bleibt beim Ändern (→ `ersetzt`), Mappen-PDF mit pdf-lib aus `klone/workflow-pdf/vendor/`. Hülle: ⋯ › **Steuermappe** (`fSteuer`,
  Jahr, Situation als Chips `pa_steuer_situation_v1`, Kacheln, „Zum Bestätigen“, „Fehlt noch“), Steckbrief „Für die Steuer“/„Steuermappe <Jahr>“ (`fSteuerBeleg`), „Als PDF + Tabelle speichern“ (ZIP über
  `geben`), **„An BookLedger geben“** nur in der App: `PaTresorPlugin.senden` (neu; nur Ziel `bookledgerpro`, Fach Eingang-BookLedgerPro, Übergabe-Kennung `pa-<sha256>`), Reihenfolge Belege
  (nur PDF/Bild/.eml) → PDF → CSV → JSON. „Keine Steuerberatung“ nur in `rechtliches.html` (Haftungsausschluss). **Grenze:** BookLedgerPro nimmt Übergaben von `private-akte` noch nicht an
  (`src/domain/proUebergabe.js` APPS) – an Sitzung F gemeldet. Kein Vorschlag im Ablegen-Fenster (nur „Zum Bestätigen“ in der Mappe). Gradle nur in der CI, am Gerät ungeprüft.
- Proben neu: `register-konflikt` 3, `tresor-holen` 4, `kalender-aktualisieren` 3, `rahmen` 36 (Messung der Familienakte, + Steuermappe), `steuermappe` 17 – je Gegenprobe rot; `akte-hallo` 18 (GEGEN=3),
  `leiste` 116 (14 Kacheln, Wischen auf freier Fläche), `probe.cjs` 658/0, `test-native` 68, `kikern` 233.

## Gleichstand der Kerne (07.12.2026 spät, Bausitzung S10 der HS Familienakte) – Fassung 0.9.41 (Code 131), PR #212, **veröffentlicht 07.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.41.md`, nicht erneut auslösen; nächste 0.9.42 – Code 132 (Datei-Organizer 0.4.38 `d52bb30` nachziehen)

- Abschluss mit Tabelle A (Kerne · Quelle · Pins FA/PA/PBP · Abstand), Liste B und Messwerten: `docs/BRIEF_ABSCHLUSS_2026-12-07_GLEICHSTAND-KERNE-0.9.41.md`.
- Klon `datei-organizer` @ `49bc4c5` (0.4.37: Arbeitsordner im Pro-Tresor, fester Backup-Ordner, Einspielen ohne Doppelungen; Sortier-Kern, pdfkennung unverändert;
  Backup des Organizers im Rahmen aus). Klon `privat-brain-pro` @ `b4cae96` (1.0.74: Zurück auf der Ordner-Ebene des Postfachs → `akte-zurueck`); die Hülle hört darauf nur aus dem Rahmen „brain“ (gleiche Adresse) und schließt den Rahmen (`app.js`).
- Hängt außerhalb: Maske im Datei-Organizer/PBP (`3e0944d`, FA weiter) – betrifft hier „Mit großer KI sortieren“; Sprachkern FA/DO ohne Bedeutungsstufen.
- Proben vorher = nachher (probe 656/0, akte-0926 74, leiste 116, …), `akte-hallo` 16 (GEGEN=2 rot), `test-native` 68. Am Gerät ungeprüft.

## Sicherung in „Private-Akte-Backup“, Familienakte 2.28.104 (07.12.2026 abends) – Fassung 0.9.40 (Code 130), PR #209, **veröffentlicht 07.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.40.md`, nicht erneut auslösen; nächste 0.9.41 – Code 131

- Klon `familienakte` @ `f346b19` (2.28.104, #308 dort: Kalender-Ende Punkt 18, `backupOrdnerSetzen`, `notfallblattDateiname`, `Private-Akte-Backup/` im
  Löschmuster `SICHERUNG_NAME` von Android und Windows).
- **P6 gebaut:** `src/tresor.ts` ruft beim Laden `backupOrdnerSetzen(BACKUP_FEST)` – die Sicherung (Zweiter Ort des Klons) legt `Private-Akte-Backup/Familienakte_Vollsicherung_…`
  an (Einzel-Backup lag schon dort). Alte Sicherungen in `Familienakte_Backup/` bleiben liegen und werden dort nicht mehr aufgeräumt. `notfallblattName` über
  `notfallblattDateiname` des Klons (gleicher Name wie 0.9.39). Windows: die Akte nimmt den Ordnerweg des Organizers, ein natives Aufräumen alter Sicherungen gibt es dort nicht.
- Klon `privat-brain-pro` @ `e52872b` (Private Brain Pro 1.0.72: Postfach im Handyformat, Punkte 21–26, Kalender-Rahmen; Hauptsitzung mit Klaus' Freigabe).
  Keine neuen Plugins, Rechte oder Java-Dateien (nur `native/mail-ebenen.css` neu).
- Proben: `sicherung-0939` 18 (GEGEN=6 ohne Setzer → 2 rot), `test-native` 68 (Löschmuster), `kopie-meldung` 24, `ein-arbeitsplatz` 18, `einrichten` 48, `akte-0926` 74,
  Kalender-Proben, `leiste` 116, `copilot` 188, `akte-hallo` 14, `doppelte` 7, `mail-neu` 7, `android-diktat` 39, `tools-sprache` 6, `mikrofon` 19, `probe.cjs` 656/0, `npm test`. Am Gerät ungeprüft.

## Sicherung: Fehler aus Klaus' Bildern (07.12.2026, Bausitzung) – Fassung 0.9.39 (Code 129), PR #207, **veröffentlicht 07.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.39.md`, nicht erneut auslösen; nächste 0.9.40 – Code 130

- Brief im Repo Meine-Familienakte `BRIEF_SITZUNG_2026-12-08_EINGANG-UEBERNOMMEN-FEHLER.md`, Teil 2, Punkte 4–9. Abschluss `docs/BRIEF_ABSCHLUSS_2026-12-07_SICHERUNG-0.9.39.md`.
- **P4 Notfallblatt** heißt nach dem heutigen Datum (`notfallblattName` in `src/tresor.ts`: `Notfallblatt_Private-Akte-Sicherung_<Datum>_<Uhrzeit>.txt`, Backup: `…-Backup_…`),
  nicht mehr nach dem gewählten Ordner (`sich.blattName`). **P5 Backup im Backup:** `speicherEinwand` (Arbeitsplatz wie bisher, dazu `istBackupOrdner`: Namen
  `Privatakte_Backup_…`, `Familienakte_Vollsicherung_…`, `Familienakte_Backup`, oder `Zweiter_Ort.json`/`Gelerntes.json` darin) für Einzel-Backup, Sicherung einrichten
  und Umziehen; Frage „… ist selbst ein Backup“ mit „Anderen Speicher wählen“/„Abbrechen“ (`speicherEinwand` in `app.js`). „Private-Akte-Backup“ und ein alter Ort
  der Kopie (Vollsicherungen direkt darin) bleiben wählbar. **P7:** ⓘ an „Hierhin wird gesichert“ steht in der Wert-Spalte, Raster `max-content minmax(0,1fr)`.
  **P8:** `letzteLesen` trägt bei einem Ergebnis älterer Fassungen ohne Marke `nichtErreichbar` (nur der Satz „… nicht erreichbar“) die Marke nach → Hinweis statt rot.
  **P9 „Anderen Speicher wählen“** = `T().kopie.umziehen`: Ort über `zweiterOrtEinrichten` des Klons (dessen Prüfungen, Sitzungs-Ordner), danach Kennung, Kopf und
  Schlüssel zurück (`laufwerkTx`, Speicher des Klons) – gleiches Passwort, gleicher Notfallschlüssel; ohne gemerkten Schlüssel wie bisher mit Passwort.
- **P6 nicht gebaut (Grenze im Klon):** die Sicherung legt `Familienakte_Backup/Familienakte_Vollsicherung_…` an; Ordnername fest in `lib/backup-ordner.ts`, und der native
  Löschbefehl (Android `FamilienakteOrdnerPlugin`, Windows `FamilyFolders`, `SICHERUNG_NAME`) erlaubt nur `Familienakte_Backup/…` – ein anderer Name hier ließe alte
  Sicherungen liegen. Erledigt mit 0.9.40 (darüber).
- Klon `familienakte` nachgezogen mit 0.9.40 (darüber).
- Proben: neu `tests/sicherung-0939.cjs` 17 (GEGEN=1…5 je rot), `kopie-meldung` 24, `ein-arbeitsplatz` 18, `einrichten` 48, `akte-0926` 74, `probe.cjs` 656/0,
  `copilot` 188, `leiste` 116, `test-native` 67. Am Gerät ungeprüft (Ordnerwahl mit Android-Freigabe beim Umziehen).

## „In die Akte“ aus Private Brain Pro (07.12.2026, Nebensitzung P) – Fassung 0.9.38 (Code 128), **veröffentlicht 07.12.2026** Android und Windows (enthält 0.9.36 und 0.9.37), Nachweis `docs/VEROEFFENTLICHUNG-0.9.38.md`, nicht erneut auslösen; nächste 0.9.39 – Code 129

- Klon `privat-brain-pro` @ `8e01226` (1.0.71: Arbeitstisch `assets/akte.js`/`akte-mail.js`, eigener Kalender im Rahmen `assets/kalender-rahmen/` mit eigenem Speicher,
  `FremdeOrte`, `FamilienakteKalenderPlugin` im Paket `privatebrain/pro` – meldet sich nur in dessen eigener MainActivity an, die Akte meldet ihres selbst an).
- **Protokoll 1** (dort `docs/ARBEITSTISCH.md`), Annahme in `app.js` (zweiter `message`-Hörer, nur Rahmen „brain“, nur dieselbe Adresse): `akte-bereit` → `akte-hallo`
  (`akte:'private-akte'`, Name, Bereiche mit „Sonstiges“, `orte`) → `akte-ablegen` → `akte-abgelegt` (`ok`, Text). Ablage direkt im Bereich (`brainBereich`: andere
  Schreibweise = derselbe, leer → „Sonstiges“), Notiz „Absender: … · Mail: … · Aus Private Brain“. Schon Vorhandenes: `ok:true`, „Lag schon in der Privaten Akte.“
- **Mail-Herkunft:** Rückweg `#pb-mail=…` je Unterlage in `pa_herkunft_v1` (nur auf dem Gerät, nicht im Backup); Steckbrief „Mail öffnen ›“ (`echt-mail` → `fRahmen('brain', '#pb-mail=…')`).
- **Orte für `freigabeInGebrauch`:** `PaTresor.orte` (Android) nennt den Tresorordner und alle gemerkten Ordnerfreigaben der App; gehen mit `akte-hallo` an Private Brain
  (`ProVault.orteMelden` → `FremdeOrte`). Erledigt den offenen Punkt aus „Ein Arbeitsplatz“.
- Proben: `tests/akte-hallo.cjs` 14 (Private Brain gestellt, dazu der echte Klon im Rahmen; GEGEN=1 → rot), `test-native` 67 (Rechte von Private Brain Pro jetzt mit Kalender),
  `probe.cjs` 656/0, `copilot` 188, `mail-neu` 7, `android-diktat` 39, `tools-sprache` 6, `mikrofon` 19. Am Gerät ungeprüft; Kalender von Private Brain im Rahmen der Akte nur
  über dessen eigene Proben geprüft; Windows: Übergabe ja, Orte nein.

## „Tresor & Sicherung“ einfach (07.12.2026, Nebensitzung P) – Fassung 0.9.37 (Code 127), ausgegeben mit 0.9.38

- Brief `docs/BRIEF_SITZUNG_2026-12-05_SICHERUNG-EINFACH-BEIDE-REPOS.md`, Teil Private Akte. Klon `familienakte` @ `3def22a` (2.28.102: eine Karte, Ampel,
  gleicher Datenträger abgewiesen, `internetAus` ohne `PBNetwork` = an).
- **Eine Karte** in `fSicherung` (`app.js`, `[data-sich-karte]`, Ziel `#kopie`): Ampel-Satz (`T().kopie.ampel` = `sicherungsAmpel` des Klons), „Hier arbeitest du“,
  „Hierhin wird gesichert“, **Jetzt sichern** · **Anderen Speicher wählen** (ohne Speicher nur „Speicher wählen“). Backup und Auto-Backup sind eine Sicherung
  (der „Zweite Ort“ des Klons, verschlüsselt, von selbst). „Mehr Möglichkeiten“ (`[data-sich-mehr]`, zu): Einzelnes Backup erstellen/einlesen, Sicherung beenden, Akte leeren.
- **Nicht eingesteckt = Hinweis**, keine rote Meldung; rot nach 7 Tagen oder wenn die Sicherung nicht gelang. Rote Meldung (`#kopie-meldung`) mit **Beheben**
  (`sich-beheben` → `fSicherung(true)`): genau der nächste Knopf ist hervorgehoben (`[data-beheben]`), ein Satz daneben. Pillen „Backup“ und „Auto-Backup“ springen
  genauso (`einr-kopie`); läuft die Sicherung, verlangt „Backup“ kein einzelnes Backup mehr.
- **Gleicher Speicher wie die Akte** wird beim Einrichten abgewiesen (Meldung des Klons).
- **Nicht gebaut:** gemeinsamer Ordner `Family_Projekt_de-Sicherung` (die Familienakte hat ihn nicht eingeführt; `Private-Akte-Backup/` bleibt); Pille „Auto-Backup“ steht noch
  neben „Backup“; Hilfe und `was-kann.html` nennen noch „Kopie“/„Auto-Backup“.
- Proben: `tests/kopie-meldung.cjs` 24 (GEGEN=1 ohne Ampel und Sprung → 6 rot), `probe.cjs` 656/0, `einrichten` 48, `ein-arbeitsplatz` 18, `akte-0926` 74, Kalender-Proben,
  `leiste` 116, `copilot` 188, `test-native` 67. Am Gerät ungeprüft (Datenträger-Kennung echter SD-Karten, Einstecken).

## Familienakte 2.28.101, Netz im Kalender, Kalender-Anmeldung unter Windows (04.12.2026, Nebensitzung P) – Fassung 0.9.36 (Code 126), auf `main` (#203), ausgegeben mit 0.9.38

- Brief `docs/BRIEF_SITZUNG_2026-12-05_PRIVATE-AKTE-NACH-0.9.35.md` Punkte 1 und 6. Klon `familienakte` @ `0380ecf` (2.28.101, Meldungen mit Knopf).
- **Auto-Backup ging nicht:** die Meldung des Klons hängt an dessen React-Leiste, die es in der Hülle nicht gibt – vorher schluckte `kopieAuto` den Fehler.
  Jetzt `kopieMeldung` in `app.js` (`#kopie-meldung`, bleibt stehen): Ort, Grund, Knopf „Ordner neu wählen“ (`kopie-ort-neu` → `fKopie(true)`: Passwort, dann Ort).
  In „Tresor & Sicherung“ bei Fehler „Anderen Ort wählen …“ (ⓘ: anderer Datenträger), Pille „Auto-Backup“ rot.
- **„Internet für die App ist aus“ im Kalender:** `rahmen/kalender/index.html` setzt `PBNetwork` (bereit, folgt `online`/`offline`, löst `pb:network` aus).
  Wunsch an die Familienakte: `internetAus` in `kalender-anbieter.ts` ohne `PBNetwork` als „an“ werten (wie `browser-modelle.ts`).
- **Windows:** Befehl `pa_kalender` (`windows/src-tauri/src/main.rs`) prüft Sitzungsschlüssel und Hauptfenster und ruft `fa_kalender` aus dem Klon
  (`#[path]` auf `klone/familienakte/windows/src-tauri/src/kalender.rs`, nie kopieren); `ureq` neu. Brücke: nur die Seite `/rahmen/kalender/` bekommt
  `__TAURI__.core.invoke('fa_kalender')`, über `Capacitor.kalenderAnmeldung` des Hauptfensters. **Braucht Klaus:** Geheimnis `FA_GOOGLE_DESKTOP_SECRET`
  in diesem Repo (wie in der Familienakte) – ohne es lehnt Google den Tausch ab, Microsoft geht. Am PC ungeprüft.
- Proben: neu `tests/kopie-meldung.cjs` 14 (GEGEN=1 Fehler verschluckt → 6 rot, GEGEN=2 ohne PBNetwork → 4 rot), `test-native` 67 (5 neu; alte Brücke → 2 rot),
  `probe.cjs` 656/0, `kalender-sprung` 15, `kalender-breit` 27, `kalender-eingabe` 19, `kalender-tag-stift` 0 falsch, `akte-0926` 74, `ein-arbeitsplatz` 18,
  `einrichten` 48, `leiste` 116, `copilot` 188. Am Gerät ungeprüft.

## Kalender-Fehler aus Klaus' Test von 0.9.34 (04.12.2026, Sitzung B) – Fassung 0.9.35 (Code 125), PR #194, **veröffentlicht 04.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.35.md`, nicht erneut auslösen; nächste 0.9.36 – Code 126

- **Nächste Sitzung:** `docs/BRIEF_SITZUNG_2026-12-05_PRIVATE-AKTE-NACH-0.9.35.md` (Familienakte 2.28.101 und Private Brain Pro nachziehen; Auftrag an PBP: `docs/BRIEF_PRIVATE-BRAIN-PRO_2026-12-04_KALENDER-KOPF.md`).

- Brief `docs/BRIEF_SITZUNG_2026-12-05_KALENDER-BEIDE-REPOS.md` (Sitzung A = Familienakte 2.28.100, B = hier). Klon `familienakte` @ `f65c3f2` (Familienakte 2.28.100, main).
- **Glocke aus dem Kasten „Notizen“** (nur das Blatt; Erinnerung über die Leiste der Akte, `?notiz=1`). **Kästen gleich groß** und auf einer Linie
  (Kopf min. 40 px, „Kalender verbinden“ ohne Kartenabstand, `seite.css`). **Sprung in die Mitte:** die Liste rollt in der Akte in sich, der Sprungweg
  des Klons rollte nur die Seite – `listeZumZiel` in `src/kalender-seite.tsx` rollt nach `?tag=&id=`, Glocke, Balken- und Tag-Tipp erst die Liste, dann die Seite.
- **Stift öffnet falschen Termin – Ursache im Kern der Familienakte** (hier gefunden): `lib/abgleich.ts` führte die Zähler beim Backup-Einlesen nach Präfix
  (`FRIST`), vergeben wurde nach Typ (`deadline`) → neue Termine bekamen schon belegte Kennungen. Behoben in 2.28.100 (`lib/kennungen.ts`, Reparatur vorhandener
  Doppel beim Lesen). Dazu dort: Tag bleibt, Balken-Tipp wählt den Tag, Ansichtswechsel nimmt den Tag mit (Fund B, #302).
- Proben: neu `tests/kalender-sprung.cjs` 15 (GEGEN=1 Stand 0.9.34 → 6 rot; B4 gleiche Kennung mit altem Kern rot), `kalender-breit` 27 (vergleicht die erlaubte
  Listenhöhe), `kalender-eingabe` 19, `kalender-tag-stift` 0 falsch, `akte-0926` 74, `ein-arbeitsplatz` 18, `probe.cjs`. Am Gerät ungeprüft.

## Ein Eingabefenster am Kalender (04.12.2026) – Fassung 0.9.34 (Code 124), **veröffentlicht 04.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.34.md`, nicht erneut auslösen; nächste 0.9.35 – Code 125

- **Klaus 04.12. (über die Hauptsitzung): „beide Kalender laufen immer gleich, gepinnt“.** Familienakte 2.28.99 (PR #299, main `61a3e85`): Glocke, Buch und
  Notizen öffnen **ein** Fenster mit vorgewählter Art, Chips (Linien-Symbole) schalten nur die Art, Tagebuch ohne Schlüsselwort. Brief dort
  `docs/BRIEF_SITZUNG_2026-12-04_KALENDER-EINGABE-PRIVATE-AKTE.md`.
- **Kern mit Pin:** Klon `familienakte` @ `61a3e85` – `klone/familienakte/lib/kalender-eingabe.ts` byte-gleich (Pin `klone/familienakte.herkunft.json`,
  Nachziehen nur über `tools/klon-nachziehen.mjs familienakte --quelle …`). `npm test` = `klon-nachziehen --pruefen` + `bau:pruefen` (Gegenprobe: ein Byte
  im Kern → 🔴). Nie in der Kopie ändern.
- **`src/kalender-seite.tsx`:** `NotizFensterHost` des Klons hängt einmal an der Seite; Einstiege rufen `eingabeOeffnen(art)`: Glocke (`NotizKnopf`,
  Erinnerung) und Blatt (`data-pa-eingabe=notiz`) im Kopf der Notizen, Buch (`data-pa-eingabe=tagebuch`) im Kopf des Tagebuchs, dazu „Notizen“/„Tagebuch“
  des Klons im Kalender – die stehen jetzt wie in der Familienakte (`[data-mk-notizen]` nicht mehr versteckt, `seite.css`). `?notiz=1` → Erinnerung.
- **Zwei Sitzungen gestartet (04.12.): `docs/BRIEF_SITZUNG_2026-12-05_KALENDER-BEIDE-REPOS.md`** (Familienakte 2.28.100 + Private Akte 0.9.35, Freibrief Klaus).
- **Nächste Sitzung: `docs/BRIEF_SITZUNG_2026-12-05_KALENDER-FEHLER-0.9.34.md`** (Klaus 04.12. nach dem Test: Kästen ungleich, überfällig abhaken wirkt nicht,
  Tag zeigt den ganzen Monat, Stift öffnet falschen Termin, Glocke im Kasten „Notizen“ raus; lief mit Familienakte 2.28.97/98).
- Proben: `tests/kalender-eingabe.cjs` 18 (GEGEN=1 Kalender-Bau von 0.9.33 → 10 ROT), `probe.cjs` 656/0. **Grenze:** eine Notiz ohne Erinnerung steht im
  Kasten „Tagebuch“ (der Tresor unterscheidet Notiz und Tagebuch nicht; die Kästen trennen nach „mit Erinnerung“). Am Gerät ungeprüft.

## Ein Arbeitsplatz, zwei Fragen (04.12.2026, Sitzungskette Welle C) – Fassung 0.9.32 (Code 122), **veröffentlicht 04.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.32.md`, nicht erneut auslösen; danach 0.9.33 (#182, veröffentlicht)

- **Regel (Klaus 03.12.2026, gilt für alle Pro-Apps; Plan `Privat-Brain-Pro/docs/PLAN_2026-12-03_EIN-ARBEITSPLATZ-ZWEI-FRAGEN.md`):**
  Ein Gerät, ein Arbeitsplatz. Jede Kopie auf einem anderen Datenträger. Von Gerät zu Gerät über das Backup. Der Nutzer wählt nur den **Speicher**,
  nie einen Ordner. Abschluss der Kette: `Privat-Brain-Pro/BRIEF_ABSCHLUSS_2026-12-04_EIN-ARBEITSPLATZ.md`.
- **Arbeitsplatz der Akte:** die Akte arbeitet im eigenen Speicher der App (Tresor des Klons, OPFS/WebView) – keine Arbeitsdateien in frei gewählten
  Ordnern, darum hier kein „In den Tresor umziehen“. Den Umzug für Tools im Rahmen bringen deren Klone (Private Brain Pro: `AblageUmzug`, Klon unten).
- **Backup nur mit Speicherwahl:** `sicherung.exportieren` (`src/tresor.ts`) legt am gewählten Speicher den festen Ordner **`Private-Akte-Backup/`** an,
  darin je Backup `Privatakte_Backup_<Datum>_<Uhrzeit>` (Vollsicherung des Klons unverändert darin). Wurde `Private-Akte-Backup` selbst gewählt oder
  liegen am Speicher schon `Privatakte_Backup_…` von früher, bleibt es bei der Wahl (nichts verschoben). **Arbeitsplatz abgewiesen** (`istArbeitsplatz`:
  Pro-Tresor am Inhalt, `tresorordner.json`/`tresor.json`, Namen `Family_Projekt_de`, `Private Brain`, `Private Akte`, `Familienakte`, `Eingang-…`):
  Frage „Anderen Speicher wählen“ / „Abbrechen“ (`arbeitsplatz` statt früher `ordnerPruefen` mit „Trotzdem hier“). „Anderer Datenträger“ steht hinter ⓘ
  (der Browser verrät den Datenträger nicht). **Einlesen** vom Speicher: gesucht am gewählten Ort und in `Private-Akte-Backup`, das jüngste genommen.
- **Kalender: Kennung, jüngere Änderung zählt:** Termine/Fristen/Erinnerungen (`task`, `deadline`, `reminder`) tragen die beim Anlegen vergebene Kennung
  des Registers; der Abgleich des Klons erkennt gleiche Kennung = derselbe Eintrag. Die Akte gab beim Einlesen bisher `{}` als Wahl → bei Unterschied blieb
  immer „hier“. Jetzt `kalenderWahl(probe)`: für Kalender-Einträge der Vorschlag des Abgleichs (die jüngere Änderung), alles andere bleibt „hier“.
  Doppelte Termine aus Google/Holen und „Doppelte (n)“ baut PR #182 (andere Sitzung) – hier nicht doppelt gebaut.
- **ⓘ statt Hinweis-Kasten:** `infoI(text, wo)` in `app.js` (`<details class="pa-info" data-info>`, i im Kreis, anfangs zu) an Backup, Backup erstellen,
  Backup einlesen, „Backup erstellt“.
- **Ordnerfreigaben (Lehre Private Brain Pro 1.0.67):** Klon `privat-brain-pro` @ `8ce6166` (PBP #194/#196: `freigabeInGebrauch` in `ProVaultPlugin` und
  `ModellAblagePlugin`, `AblageUmzug`, `SicherungsOrt`, `ProSicherungPlugin`). Die Hülle (`PaTresorPlugin`) gibt nie eine Freigabe zurück.
  `test-native` prüft jede `releasePersistableUriPermission` im Android-Bau (Gegenprobe alter Klon: ModellAblagePlugin Zeile 246 rot).
  **Offen (Bedarf an Privat-Brain-Pro):** `freigabeInGebrauch` kennt nur die Orte von Private Brain; in der Akte hält auch `PaTresorPlugin`
  (`private-akte-pro-tresor`/`uri`) und `FamilienakteOrdnerPlugin` (Backup/Kopie) Freigaben – eine abgewiesene Wahl in Private Brain im Rahmen könnte
  den Tresor der Akte verlieren lassen. Braucht im Klon eine Stelle, an der die Gast-App ihre Orte meldet.
- Proben: `tests/ein-arbeitsplatz.cjs` 18 (GEGEN=1 Kalender-Wahl aus → 4 ROT, GEGEN=2 kein fester Ordner → 1 ROT, GEGEN=3 Arbeitsplatz nicht erkannt → 2 ROT),
  `akte-0926` 74 (GEGEN=1 → 3 ROT), `einrichten` 48, `probe.cjs` (fester Ordner), `test-native` 62. Am Gerät ungeprüft.
- **Nach #182:** Klon `familienakte` auf `main` (≥ `57b7512`, Familienakte #297) ziehen – bringt `Familienakte_Backup`/`fest` für die Kopie (Auto-Backup)
  und `sicherungFinden`; dann Kopie ebenfalls in einen festen Ordner. Klon `datei-organizer` → `143038d` (DO #136) nachziehen und prüfen, ob dessen
  Backup im Rahmen der Akte sichtbar sein soll.

## Plansitzung 02.12.2026 abends (PR #152, nicht ausgegeben) – Aktenschrank, Akten, Backup, Kalender

- Plan `docs/PLAN_2026-12-02_RUECKMELDUNG.md` Punkte 15–20 + „Stand am Ende der Sitzung“; Abschluss mit Startauftrag
  `docs/BRIEF_ABSCHLUSS_2026-12-02_PLANSITZUNG-ABEND-AKTENSCHRANK-KALENDER.md`.
- Gebaut: Termine rollen, Kästen/Blöcke/Bereiche ziehen (`data-zieh-gruppe`, gemerkt `pa_ak_reihe_v1`, `pa_start_reihe_v1`, `pa_bereiche_reihe_v1`),
  Bereiche sortieren (`pa_bereiche_sort_v1`), „E-Mails“ → `#mail`, Zuordnung oben + Rechtsklick-Menü (`knotenMenue`), Logo → Startseite,
  Seitenleiste enger, „Wo liegt was?“ bildlich (P6), Backup mit Laufanzeige/Warnung/Abbruch-Meldung/„Nein, heute nicht“/Frage beim Schließen
  (P1/P11, `pa_backup_laeuft`), „Auto-Backup“ statt „Kopie“, Gesundheits-Schalter im Co-Piloten (P13, `ges-schalter`; nie `g-…`, das sind Größen).
- Klon `familienakte` @ `fa5c607` (2.28.94). Offen: P7 (Vorschau wartet), Kalender P15b–e (geparkt in Familienakte #286), Klon datei-organizer
  nach Datei-Organizer #126, Spracheingabe = PR #149 (andere Sitzung).

## Plansitzung 02.12.2026 (PR #150) – Fassung 0.9.24 – Code 114, **veröffentlicht 02.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.24.md`, nicht erneut auslösen; nächste 0.9.25 – Code 115 – Plan `docs/PLAN_2026-12-02_RUECKMELDUNG.md`

- 14 Punkte mit Klaus' Entscheidungen (Backup/Auto-Backup, Familienakte später schließen, Gerätesynchronisation als ein Knopf, Aktenschrank, „Wo liegt was?“ bildlich,
  Kalender-Leiste, Spracheingabe, Tagebuch, Leiste selbst einrichten, Gesundheit nicht extra schützen, Organizer-Knopf, Spracheingabe je Tool). Vorschau
  `docs/vorschau/startseite-aktenschrank-2026-12-02.html` (Klaus: „ansonsten ist es gut“, Reihenfolge geändert).
- **Gebaut:** Aktenschrank „Alles Wichtige an einem Ort“ unter dem Suchfeld (`aktenschrank()` in `app.js`): Termine & Fristen · E-Mails · Eingang · Portemonnaie ·
  Unterlagen; Termine und Unterlagen klappen auf (`#faellig`, `#echt` wie bisher in `pa_klapp`), die anderen springen; „Neues“, „E-Mail schreiben“
  (`mail-schreiben`: Private Brain im Rahmen + `PBLiveMail.entwurf`), Schild. „Deine Unterlagen“ und „Fällig“ nicht mehr extra. Probe 596 grün. Am Gerät ungeprüft.
- **Als Nächstes:** Klon `familienakte` auf `main` nachziehen (bringt Spracheingabe „Android“/Mikrofonwahl, Schalter „Gesundheit verdeckt“, Backup-Fortschritt,
  „Tagebucheintrag …“), dann P6 „Wo liegt was?“, P7 Kalender-Leiste, P11 Auto-Backup/Backup beim Schließen, P8/P14 Spracheingabe je Tool, Co-Pilot-Gesundheitsknopf.

## Gerätetest 0.9.21 am Tablet (Klaus 02.12.2026) → Fassung 0.9.22 – Code 112 (Klaus 02.12.: „zusammenführen … veröffentlichen … auf Family Project und PWA Toolpoint ins Studio“) – **veröffentlicht 02.12.2026** Android und Windows (#141), Nachweis `docs/VEROEFFENTLICHUNG-0.9.22.md`, nicht erneut auslösen; nächste 0.9.23 – Code 113

- **Läuft (Klaus):** Google-Erkennung; Whisper „Mittel“ erkennt gut (deutlich sprechen); die Suche fand die gesuchte Unterlage als ersten Treffer.
- **Behoben – „Passt vielleicht dem Sinn nach“ sprang in den Leser:** ein Treffer mit Fundseite öffnete sofort den PDF-Leser im Vollbild, das Fenster
  blitzte nur auf. Jetzt kommt zuerst das Fenster wie bei jedem Treffer, dort „Lesen ab Seite N“ (`echtZeile` mit `data-seite`, `fEcht(id, seite)`).
  Probe `tests/probe.cjs` 594 (Gegenprobe: alter Sprung → 2 ROT).
- **Behoben – „Modell erkennt … N s“ zählte endlos (161 → 485 s):** der Sprachkern kehrt beim Erkennen nicht zurück und lässt sich dort nicht anhalten.
  Die Weiche in `sprache.js` löst sich nach 2 min Erkennen vom Kern (späte Antworten zählen nicht), die Anzeige geht weg, Meldung „Auf dem Gerät dauert
  es zu lange – bitte noch einmal sprechen, Google hört zu.“, dann hört Google. Laden hat keine Grenze (erster Download darf dauern). Grenze für Proben
  über `pa_sr_grenze_ms`. Probe `tests/sprache.cjs` 42 (Gegenprobe ohne Grenze → 2 ROT). **Ursache, warum Whisper am Tablet hängt, nicht gefunden**
  (Klaus nutzte vermutlich eine Stufe, für die das Gerät „knapp“ ist; im Sprachkern bei Mein-Rezeptbuch nachsehen).
- **Behoben – Beispiele hinter „Finden“ entfernt (Klaus 02.12.: „die Beispiele … sollen weg“):** `treffer()` zeigt nur noch echte Unterlagen
  (`const t = []`); damit sind „Mappe öffnen“ und „Bearbeiten mit“ (öffneten nur das Tool, ohne Datei) aus der Suche weg. Die Beispieldaten selbst
  (`docs`, `suche`) und die Beispielfamilie unter „Akten“ sind unverändert. Probe 592 (Gegenprobe: Beispiele zurück → 4 ROT).
  Wunsch offen: an echten Treffern direkt löschen („Aus der Akte nehmen“ steht heute erst im Steckbrief).
- **Offen – rote Meldung im Kalender nach dem Übernehmen der Kalenderdaten:** „Der Browser-Datentresor (Dateispeicher) ist gerade nicht erreichbar
  (Failed to execute 'removeEntry' on 'FileSystemDirectoryHandle': … modifications are not allowed)“. Verschwand, nachdem Klaus überfällige Einträge
  abgehakt hatte. Kalender ist der Klon der Familienakte (`rahmen/kalender/`): dort untersuchen (OPFS `removeEntry` während eines anderen Zugriffs –
  zweites Fenster `#glocke`? Abgleich?), nicht hier von Hand ändern.
- **Offen – Bedeutungssuche der Akte an die gemeinsame Ablage** (Schritt 5 des Briefs „Bedeutungsmodell in der gemeinsamen Ablage“, Familienakte
  `BRIEF_ABSCHLUSS_2026-12-02_BEDEUTUNGSMODELL-ABLAGE.md`). Klaus' Ablage-Ordner heißt `Family_Projekt_de`.

- **Einrichten-Leiste – Fassung 0.9.23, Code 113 (Klaus 02.12.: „so wie du es bauen willst“, „keine lange Erklärung“, „der Link soll jedes Mal zu den Einstellungen führen“; „zusammenführen und ausgeben“) – **veröffentlicht 02.12.2026** Android und Windows (#143), Nachweis `docs/VEROEFFENTLICHUNG-0.9.23.md`, nicht erneut auslösen; nächste 0.9.24 – Code 114:** über dem Suchfeld Pillen Tresor (nur App) · Backup · Spracherkennung · KI-Schlüssel · Kopie. Rot = noch nicht, grün = läuft, grau = nicht nötig (lange drücken; Tresor und Backup nicht) oder geht hier nicht. Schon Eingerichtetes steht gleich grün da. Tipp führt zu den Einstellungen (Tresor/Backup/Kopie → Tresor & Sicherung, KI → Einstellungen des Co-Piloten). Alle grün/grau → „✓ Alles bereit“, dann weg (`pa_einrichten_v1`); später kommt nur zurück, was wieder fehlt (Tresor gesperrt, Backup älter als 30 Tage); ⋯ › Einrichten holt sie zurück. Probe `tests/einrichten.cjs` 40 (Gegenprobe `GEGEN=1` rot), `probe.cjs` 592. Am Gerät ungeprüft.

- **Mikrofon im Co-Piloten (Klaus 02.12.: „das Problem war die Spracheingabe in der KI-Bubble“; nicht ausgegeben, #147):** `copilot.js` rief `sitzung.start()` ohne Text auf, das Diktat der Familienakte macht daraus `value.trim()` → Fehler, der Knopf leuchtete kurz, zugehört wurde nie. Jetzt `start('', false)`, bei Fehler Meldung. Probe `tests/copilot-mikro.cjs` 8 (Gegenprobe `GEGEN=1`: 6 ROT, „reading 'trim'“). Familienakte übergibt den Text richtig (nicht betroffen). **Private Brain Pro und Klon hier:** keine Zeitgrenze beim Whisper-Erkennen (wie 0.9.22 in der Akte) – behoben in PBP #186; der Klon wird nachgezogen, wenn #186 auf `main` ist.

- **Eingabe des Co-Piloten nicht abgeschnitten (Klaus 02.12., Bild am geteilten Bildschirm; #147, nicht ausgegeben):** `lage()` in `copilot.js` hält das Fenster unten ganz im Bild (vorher durfte es bis auf 56 px nach unten wandern, ein gemerkter Platz schob die Eingabe aus dem Bild); seitlich beiseiteschieben geht weiter. Wird das Fenster niedriger, rückt es nach. Probe `tests/copilot-lage.cjs` 20 (geteilt, Handy, PC, klein; Gegenprobe `GEGEN=1`: 12 ROT).

- **Spracheingabe „Android“ ohne Fenster in der Akte (02.12.2026 abends, PR #149, auf `main`, Brief `BRIEF_ABSCHLUSS_2026-12-02_EINRICHTEN-COPILOT-SPRACHE.md` Punkte 1 und 2;
  nicht ausgegeben, kommt in 0.9.25):** Klon `privat-brain-pro` @ `94096d7` (main nach PBP #186: Whisper-Zeitgrenze, Mikrofon beim Mail-Schreiben,
  Bedeutungsmodell Mittel/Groß aus der Ablage, Plugin AndroidDiktat). `AndroidDiktatPlugin.java` kommt über `klon-quellen.mjs` (ganzes Paket `privatebrain/pro`)
  in den Bau und wird von der geerbten MainActivity angemeldet (die Hülle meldet es **nicht** selbst an – sonst doppelt). Manifest: Abfrage
  `android.speech.RecognitionService`. Sprach-Kern nachgezogen auf Mein-Rezeptbuch @ `a351a4d` (Kern 0.38.0, dort noch Zweig #570 – derselbe Stand wie in
  Private Brain Pro; `test-native` verlangt gleiche Kerne). **`sprache.js`:** dritte Wahl „Android“ (`pb_sprache_v1.weg = 'android'`, derselbe Schlüssel wie
  Private Brain Pro; ab Werk in der App, solange nichts gemerkt ist). Das Hören macht `klone/privat-brain-pro/pb-android-diktat.js` aus dem Paket von Private
  Brain Pro (nur geladen, wenn das Plugin da ist); die Weiche reicht Teile als Ergebnisse weiter (fertige Abschnitte `isFinal`, laufender nicht), hört
  fortlaufend bis zum zweiten Tipp; ist Android hier nicht da, hört das Sprachfenster (fail-soft). Gilt für Suche, Kalender-Notizen und Co-Pilot.
  Einstellung: Chips Google · Android · Auf dem Gerät, Testfeld-Knopf „Android“ (bis „Fertig“). **Gefunden und behoben (`app.js`):** der Start des Diktats
  ruft zuerst `stop()` – das setzte `sprech.an` zurück, ein zweiter Tipp aufs Suchmikrofon startete neu statt zu beenden (fiel erst mit fortlaufendem Hören
  auf); jetzt `sprech.startet`. Proben `tests/android-diktat.cjs` 39 (Plugin gestellt; `GEGEN=1` Weiche aus → 19 ROT, `GEGEN=2` ohne `startet` → 4 ROT),
  `tests/sprache.cjs` 44, `tests/copilot-mikro.cjs` 8, `tests/probe.cjs` 592, `test-native` 60 (4 neu). **Benannte Grenzen:** die Mikrofon-Wahl
  (Bluetooth über den Hub) reicht die Hülle nicht an Android weiter (Standard-Mikrofon; in Private Brain Pro im Rahmen schon) · Gradle nur in der CI ·
  am Gerät ungeprüft · Texte nur Deutsch.

## Kalender einlesen und „Doppelte“ (03.12.2026 spät, beide Repos; Freigabe Klaus 04.12.2026) – Fassung 0.9.33 (Code 123), PR #182, **veröffentlicht 04.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.33.md`, nicht erneut auslösen; nächste 0.9.34 – Code 124

- Brief `docs/BRIEF_SITZUNG_2026-12-04_KALENDER-EINLESEN-BEIDE-REPOS.md`. Gebaut in der Familienakte (2.28.98, PR #296 dort), hier Klon `familienakte` nachgezogen.
- **Doppelte Termine nach Backup (Klaus 03.12.: hier gefunden; „gegenprüfen, ob bei Backup einfügen in der Familienakte dasselbe passiert“):** ja, dort genauso –
  ein Backup aus einer anderen Akte brachte denselben Termin (andere Kennung, z. B. beide aus demselben Google-Kalender geholt) doppelt. Behoben im Kern des Klons
  (`abgleichAnwenden` → `termineEntdoppeln`, gilt für Backup, Festplatte, Paket); Holen aus Google & Co. legt Vorhandenes nicht neu an. Schon Doppeltes: im Kalender
  „Doppelte (n)“ (Klon) – bestätigen, der andere geht in den Papierkorb.
- **Farben:** aus Google kommt die Farbe mit (vorher alle geholten Termine als Frist rot); Backup-Zusammenführen ergänzt fehlende Farben. Die Backup-Runde selbst verlor keine Farben.
- **Laufanzeige** (Klon `app/lauf-anzeige.tsx`): Punkte sofort, „n von N“, Balken – Kalender holen und „Backup einlesen“ im Kalender des Klons. **Offen:** „Backup einlesen“
  der Akte (`fSicherung`/`sicherung.einlesen` in `src/tresor.ts`) reicht den Fortschritt des Klons noch nicht weiter.
- **⋯ › Doppelte** (`fDoppelte` in `app.js`, `T().doppelte` in `src/tresor.ts`; Kachel, ab Werk nicht rechts in der Leiste): Unterlagen & Dateien – gleicher Inhalt
  (Prüfsumme) mit Haken, gleicher Name mit anderem Inhalt als Vorschlag ohne Haken; „Neuere behalten“ (ab Werk)/„Ältere behalten“/„Beide behalten“ (`pa_doppelt_beide_v1`);
  Frage mit der Zahl, dann `dokumenteAussortieren` (zurückholbar), Verknüpfungen wandern mit. Termine: Liste, Sprung in den Kalender (`?doppelte=1` → `doppelteOeffnen()`).
  E-Mails: Verweis aufs Postfach der Akte.
- **Doppelte Mails im Postfach der Akte (Klaus 03.12.: „ziehe es mit hier rein und behebe das Problem“):** Ursache in Private Brain Pro – `mergeData` (Einlesen des
  Katalogs beim Öffnen des Speicherorts/Backup) verglich nur die interne Kennung, nicht die Mail-Kennung. Behoben dort (PR #195): Einlesen ohne Doppel, Abruf erkennt die
  Mail-Kennung, Karte „Mails, die doppelt sein könnten“ mit „Alle gleichen zusammenlegen (n)“. Klon `privat-brain-pro` @ `a476511` (main, 1.0.68 mit PBP #195 und #199 –
  ProSicherung lehnt späte Aufrufe ab statt abzustürzen). Klon `familienakte` @ `7ac283f` (2.28.98 auf main, mit #297 „Ein Arbeitsplatz“). Android: `Freigaben.java`
  aus dem Klon der Familienakte steht jetzt in `tools/native/klon-quellen.mjs` (ihr Ordner-Plugin braucht sie seit #297). Postfach der Familienakte: Pin `40ec8b0`, ohne `native-vault.js` – Nachzug offen.
- **Kalender (Klaus 04.12.):** „Jetzt holen“ nach Löschen und neu Verbinden holte nichts (gelöschte Termine hielten ihre Herkunft) – behoben im Klon; Gerätekalender liefert
  Farben; Papierkorb-Karte unten im Kalender (`src/kalender-seite.tsx`); Liste: Tag-Tipp, Sprung, Ziehgriff, Höhe nach freiem Platz (`--mk-liste-rest:auto` in `seite.css`).
- Backup einlesen der Akte: Punkte sofort, „Datei n von N“ mit Balken (`data-einlesen-lauf`, `T().sicherung.importieren(…, fortschritt)`).
- Proben: `tests/doppelte.cjs` 7 (GEGEN=1 rot), `leiste.cjs` 116 (13 Kacheln), `kalender-breit` 27 (2 Wochen füllt den Bildschirm; alte clamp-Regel rot), `akte-0926` 74,
  `einrichten` 48, `probe.cjs` 658/0, `copilot` 188, `test-native` 66 (mit App-Seite; Web-Bau braucht Node 24 und `PB_FILM_SOURCE`). Am Gerät ungeprüft.

## Leiste neu (03.12.2026 spät) – Fassung 0.9.31 (Code 121), **veröffentlicht 03.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.31.md`, nicht erneut auslösen; nächste 0.9.32 – Code 122

- **Klaus 03.12. (Bilder vom Tablet, 0.9.30):** „beim Klick auf den Button … die Funktion“; „das Verschieben findet nur durch Drag and Drop statt“;
  „die Vorauswahl der rechten Button in der Navi-Leiste bleibt“; Farbpalette stand doppelt, Tresor sprang beim Tipp von rechts in die Mitte.
  Der Tipp-Umschalter von 0.9.30 ist wieder heraus: **ein Tipp löst immer aus** (⋯-Fenster und Leiste). **Hinein und heraus nur durch Ziehen.**
- **Die runden Knöpfe rechts gehören zur Leiste** (`leisteRechts()`, `pa_leiste_v1.rechts`, ab Werk alle sieben aus `MEHR`; zu sehen ab 1000 px,
  `inLeiste`/`rechtsZuSehen`): im ⋯-Fenster bunt, ziehbar ohne langes Drücken (Gruppe `kopf`) – ins Menü = heraus, in die Mitte = dort,
  innerhalb rechts = ordnen. **Jeder Knopf höchstens einmal** (`leisteSetzen(r, re)` nimmt Mitte aus rechts heraus).
- Probe `tests/leiste.cjs` 116 (GEGEN=1,3,4,6,7 rot; GEGEN=5 = alter Tipp-Umschalter → rot).
- **Kalender einlesen (Laufanzeige, doppelte Termine, Farben in der Sicherung):** gehört in den Klon der Familienakte; Sitzung mit beiden Repos:
  `docs/BRIEF_SITZUNG_2026-12-04_KALENDER-EINLESEN-BEIDE-REPOS.md`.

## Kalender breit und im Vollbild (03.12.2026 abends) – Fassung 0.9.30 (Code 120), **veröffentlicht 03.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.30.md`, nicht erneut auslösen (0.9.29 war der Nachzug des Datei-Organizers, andere Sitzung, zeitgleich)

- **Klaus 03.12. (Bilder vom Tablet):** „die volle Breite ausnutzen“, „Tag, Woche … links“, „App-Glocke … Kontrast“, „wenn es geschlossen ist,
  alles drauf“; „im Vollbild … der Kalender im Ganzen zu sehen, unten die Termine scrollbar“; „wenn nur 2 Termine sind … flacher“.
  `rahmen/kalender/seite.css` (Block „Breiter Bildschirm und Vollbild“, ab 1100 px; darunter unverändert): Seite ohne 900-px-Grenze (die Ansichten-Spalte
  links kommt dann aus dem Klon), „Ton und Dauer“ und App-Glocke in der Kopfreihe, Kästen in einer Hülle `.pa-kaesten` (`src/kalender-seite.tsx`)
  nebeneinander, Liste rollt in sich. Vollbild (`mk-voll` des Klons): Kalender ohne eigenes Rollen, Stunden/Wochen nach Fensterhöhe, Liste rollt,
  Zeilen oben ausgerichtet (nicht gestreckt), Kästen als Leiste unten. `kalender-thema.css`: „nächste …“ im Knopf App-Glocke weiß.
  Probe `tests/kalender-breit.cjs` 26 (Gegenprobe `GEGEN=1` → 15 ROT, darunter die gestreckte Zeile).
- **„Als Nächstes“ der Reihe nach (Klaus 03.12.: „der 8.12. vor dem 4.12.“):** `alsNaechstes` in `src/tresor.ts` nimmt die Einträge aus
  `buildFamilyCockpit` (der Klon reiht Fristen vor Termine), sortiert aber nach Tag und Uhrzeit (Überfälliges damit vorn). Probe in `akte-0926.cjs`.
- **Farbpalette als Strichzeichen (Klaus 03.12.):** Zeichen `palette` aus Private Brain Pro (`native/native-palette.js`) in Seitenleiste, ⋯-Kachelmenü und
  Leiste; aktiv bunter Kreis mit weißem Strich, inaktiv grau wie die anderen. Der runde bunte Knopf im Kopf bleibt.
- **Zurück ins Menü schieben (Klaus 03.12.: „wie bei der Familienakte“):** im ⋯-Menü eine bunte Kachel auf eine graue (oder unter die bunten) ziehen
  = aus der Leiste (`loslassen`, Zweig `lm`); kurz verrutscht bleibt sie. Probe `leiste.cjs` (GEGEN=4 rot).
- **⋯-Fenster = Einstellungsfenster der Leiste (Klaus 03.12.: „einfach nur anklicken, dann geht es rein und raus“):** Tipp auf eine Kachel schaltet sie
  ein/aus (bunt/grau) statt auszulösen; Ausnahme das graue Feld oben (passt nicht in die Breite) – löst aus. Kopf „Antippen: in die Leiste oder heraus“.
  **In der Leiste** antippen und schieben ordnet ohne langes Drücken (`#werkleiste .werk{touch-action:none}`), ein kurzer Tipp öffnet weiter das Werkzeug.
  Beim Ziehen wandert eine Kopie des Knopfs mit (`.zieh-kopie`). Probe `leiste.cjs` 113 (GEGEN=5 Tipp, GEGEN=6 Schieben/Kopie → rot).
  Darum steht jetzt alles aus ⋯ auch in der Seitenleiste (auch Spracherkennung); Proben öffnen am Handy über die Seitenleiste.

## Datei-Organizer nachgezogen (03.12.2026 abends) – Fassung 0.9.29 (Code 119), **veröffentlicht 03.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.29.md`, nicht erneut auslösen

- **Nachzug durch die Datei-Organizer-Sitzung** (Brief `docs/BRIEF_DATEI-ORGANIZER_2026-12-03_NACHZUG-PRIVATE-AKTE.md`): Klon `datei-organizer`
  @ `8dcdaff` (vorher `d37e179`): Organizer 0.4.35 (Seite „Einstellungen“, Spracherkennung „Android“ und Mikrofon, Arbeitsordner-Zeile über der Seite,
  Freigabe des Arbeitsordners/Tresors geschützt), Co-Pilot-Kern mit Pin ohne Fenster, Pro-Tresor ohne eigene Karte „Sortierung speichern“.
  Proben: probe 656, akte-0926 72, eingang-bereich 5, handy-dicht 9, copilot 188, Native 60 – alle grün. Am Gerät ungeprüft.

## Eingang = noch nicht eingeordnet (03.12.2026 nachmittags) – Fassung 0.9.28 (Code 118), **veröffentlicht 03.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.28.md`, nicht erneut auslösen; nächste 0.9.29 – Code 119

- **Klaus 03.12.: „sobald sie eingeordnet ist, soll sie da verschwinden, weil es kein Eingang mehr ist“.** `hatBereich` in `app.js`:
  eine Unterlage mit Bereich (außer „Sonstiges“) gilt als eingeordnet und steht nicht im Eingang (auch Zahl, Große KI, „ähnlich wie …“,
  Werkzeug `eingang_nachsehen` des Co-Piloten). Im Eingang bleibt nur „Sonstiges“ ohne Person/Akte. Probe `tests/eingang-bereich.cjs` 5
  (Gegenprobe `GEGEN=1` → 3 ROT); Proben, die ihre Eingangs-Unterlagen mit Bereich anlegten, legen sie jetzt unter „Sonstiges“ ab.
- **Nachzug Datei-Organizer** macht die Datei-Organizer-Sitzung selbst (Klaus 03.12.): Brief `docs/BRIEF_DATEI-ORGANIZER_2026-12-03_NACHZUG-PRIVATE-AKTE.md`.

## Handy dichter (03.12.2026 nachmittags) – Fassung 0.9.27 (Code 117), **veröffentlicht 03.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.27.md`, nicht erneut auslösen; nächste 0.9.28 – Code 118

- **Klaus 03.12. (Bild vom Tablet, schmales Fenster): „fürs Handy Schrift und Button nicht so riesig … da sollen mehr rein als nur 2 Mietverträge“.**
  `app.css` letzter Block (unter 700 px): Zeilen 6/8 px Polster, Titel 13 px, Unterzeile 11 px, Dateiart 28 px, Knöpfe an der Zeile 26 px,
  „ähnlich wie …“ kleiner, Steckbrief enger, Überschrift 20 px. Am PC unverändert. Probe `tests/handy-dicht.cjs` 9 (16 Unterlagen: mindestens 14 auf dem
  ersten Bildschirm; Gegenprobe `GEGEN=1` ohne den Block → 4 ROT). Übrige Proben grün (`probe.cjs` 656/0, `akte-0926` 72 mit großer Schrift).

## Bausitzung S3 03.12.2026 (PR #169) – Fassung 0.9.26 (Code 116), **veröffentlicht 03.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.26.md`, nicht erneut auslösen; nächste 0.9.27 – Code 117

- Abschluss und Prüfliste: `docs/BRIEF_ABSCHLUSS_2026-12-03_BAUSITZUNG-0.9.26.md`. Klon `familienakte` @ `1a116f1` (2.28.96).
- **Kalender (Vorbereitung 2/2a):** „Mein Kalender“ des Klons mit Tag…Jahr; `[data-mk-notizen]` aus (`rahmen/kalender/seite.css`), Notizen/Tagebuch
  bleiben die Kästen wie 0.9.25; `?alle=1` öffnet die Liste aller Einträge (`kalender-alle`, Glockenfeld, „alle ansehen“).
- **Passwort anzeigen** (`PWZ`, `data-pwzeigen`) in Backup/Kopie/Einlesen, „Schlüssel anzeigen“ im Co-Piloten. **Ordnerwahl neu:** „Anderen Ordner
  wählen“ ruft die Wahl erneut (`sicherung.exportieren`, Schleife über `ordnerPruefen`).
- **Aktenschrank (Punkt 1):** `akFelder()` – Als Nächstes (`T().kalender.alsNaechstes`, `buildFamilyCockpit` des Klons), Zuletzt bearbeitet
  (`pa_zuletzt_bearbeitet_v1`, gesetzt in `bereichSetzen`/`akten.zuordnen`/`kisort.fertig`/`artSetzen`), Neu (Eingang ≤ 30 Tage).
- **Eingang:** „ähnlich wie …“ (`T().aehnlich`, `pdfkennung.ts` des Klons `datei-organizer`, Merker `pa_pdfkennung_v1`, „Beide behalten“ in
  `pa_aehnlich_beide_v1`) an Zeilen und in `fOrdner`; zu große Dateien (> 20 MB) mit „Löschen“; Stift mit Feld „Art“ (`artSetzen`);
  `reiheInsBild` rollt Steckbrief/Stift ganz ins Bild (große Schrift).
- **Leiste (Punkt 3):** `leisteReihe`/`knopfLeiste`/`leisteAnheften`/`leisteLoesen`, ⋯ = Kachelmenü `.leistenmenue` (Ziehgruppe `lm`), Griff
  `#leistengriff` (eigene Aktion `leistengriff`, nicht `mehr`). Vorschau `docs/vorschau/leiste-0.9.26-*.png`.
- Proben: `tests/akte-0926.cjs` 72 (GEGEN=1…6 je rot), `leiste.cjs` 95 (GEGEN=1…3 rot), `probe.cjs` 656/0, übrige wie im Brief.

## Bausitzung 03.12.2026 (PR #154) – Fassung 0.9.25 (Code 115), **veröffentlicht 02.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.25.md`, nicht erneut auslösen; nächste 0.9.26 – Code 116

- **Mikrofon wählen (P8):** `native-microphone.js` aus dem Paket von Private Brain Pro (unverändert, nur Android-App) hängt die Zeile „Mikrofon“
  in die Karte Spracherkennung; `sprache.js` reicht die Wahl (`pb_microphone_v1`) an „Android“ und „Auf dem Gerät“ weiter (AndroidDiktat
  `mikrofonSetzen`); nicht verbunden → Meldung. Co-Pilot nennt Weg und Mikrofon (`PASprache.beschreibung`). Probe `tests/mikrofon.cjs` 19.
- **P14:** `tests/tools-sprache.cjs` – Suche, Co-Pilot, Workflow PDF, Datei-Organizer, Kalender hören über „Android“ ohne Fenster (6 grün, Gegenprobe 4 ROT).
- **Gesundheit (P12):** tote Rückfrage je Auftrag entfernt (`freigabe`), nur der Schalter.
- **Tagebuch und Kalender-Kästen (P5/P7):** `onTagebuch` angeschlossen, Tagebuch = Notiz ohne Erinnerung (mit Stimmung); Kästen Notizen ·
  Tagebuch · Kalender verbinden ab Werk zu (`pa_kal_kaesten_v1`), Knöpfe Notizen/Tagebuch in der Leiste über dem Kalender (`kal-kasten`,
  Nachricht `pa-kasten`/`pa-kaesten`). Buch-Zeichen am Tag: Ansicht des Klons, nicht gebaut.
- **Backup (P1/P11):** Pro-Tresor am Inhalt erkannt (`istProTresorOrdner`), Abbruch über den Merker des Klons (`familienakte-backup-laeuft-v1`,
  nur „Privatakte_Backup_…“), Pillen springen direkt (`einr-tresor`, `einr-kopie`); Windows: Frage beim Schließen (`PaFenster` in der Hülle,
  zweites Schließen schließt immer).
- **E-Mails „n neu“ (P4):** `mailNeuHolen` über `ProMail.accounts/folders` (INBOX, IMAP STATUS), nur Android-App, alle 15 min. Probe `tests/mail-neu.cjs` 7.
- **Leiste oben selbst einrichten (P10):** lange drücken verschiebt; aus ⋯ (oder runde Knöpfe am PC) herausnehmen, nach unten zurück;
  `pa_leiste_v1`, „Leiste zurücksetzen“ (`kopfleiste-reset` – `leiste-zurueck` ist der Zurück-Knopf der Seitenleiste!); am Handy wandert,
  was nicht passt, hinter ⋯. Vorschau `docs/vorschau/leiste-einrichten-2026-12-03.html`. Probe `tests/leiste.cjs` 31.
- **Zwei Fehler auf main behoben:** Ziehen schluckte 0,4 s jeden Klick (Griff der Seitenleiste ging verloren); Rechtsklick-Menü der Akten
  schloss über `setTimeout` – Esc schloss dann nur das Menü statt des Fensters. Beides machte `tests/probe.cjs` unter Last rot.
- Proben: `probe.cjs` 640/0, `copilot.cjs` 188, `einrichten.cjs` 48, `sprache.cjs` 44, `android-diktat.cjs` 39, `kikern` 233. Am Gerät ungeprüft.

**Verteilung 03.12.2026 mittags: `docs/PLAN_2026-12-03_VERTEILUNG.md`** – drei Bausitzungen parallel (S1 Familienakte 2.28.97, S2 Datei-Organizer,
S3 Private Akte 0.9.26), Format der Fingerabdruck-Liste, Abgleich der Eingangspunkte, Startaufträge. Freibrief für alle (Klaus 03.12.).

**Vorbereitung 03.12.2026 (fertig): `docs/PLAN_2026-12-03_VORBEREITUNG.md`** – Aktenschrank „Jetzt dran / Zuletzt bearbeitet / Neu“ (Punkt 1),
Kalender = Kalender der Familienakte (Punkt 2), Leiste wie Familienakte, Werkzeuge bunt mit Wort, am Handy ausrollen wie das Schnellmenü (Punkt 3). **Gebaut wird erst nach Klaus' Go, wenn die Familienakte mit dem Kalender fertig ist** – dann
zuerst den Klon nachziehen (Abschnitt „Ablauf“, Startauftrag dort).

**Abschluss 04.12.2026 (Kalender 0.9.34/0.9.35): `docs/BRIEF_ABSCHLUSS_2026-12-04_KALENDER-0.9.34-0.9.35.md` – nächste Sitzungen dort.**

**Früher: Gerätetest 0.9.26 – `docs/BRIEF_ABSCHLUSS_2026-12-03_BAUSITZUNG-0.9.26.md` (Prüfliste, Offenes, Startauftrag).** Davor 0.9.25: `docs/BRIEF_ABSCHLUSS_2026-12-03_BAUSITZUNG-0.9.25.md`. Davor: Bausitzung nach `docs/BRIEF_SITZUNG_2026-12-03_BAU-NACH-PLANSITZUNG.md` (erledigt bis auf die dort benannten Reste).


**Gesamtplan aller Pro-Apps (Klaus 01.12.2026):** `docs/GESAMTPLAN.md` – die eine Liste, der Reihe nach abarbeiten, Erledigtes dort abhaken.
Abschluss der Sitzung: `docs/BRIEF_ABSCHLUSS_2026-12-01_UPDATE-FAEHNCHEN-UND-TRESOR.md`.

## „Mit KI arbeiten“ – ein Co-Pilot (01.12.2026 nachts, Gesamtplan 3a – Fassung 0.9.21 – Code 111, **Ausgabe auf Klaus' Wort 02.12. ohne Gerätetest** („nicht erst testen … gleich herausbringen“), **veröffentlicht 02.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.21.md`, nicht erneut auslösen; nächste 0.9.22 – Code 112)

- **Entschieden (Klaus 01.12.):** Vorschau `docs/vorschau/copilot-vorschau.html` „Ja, so bauen“. **Jede App hat ihren eigenen KI-Kern, fest
  eingebaut** (Familienakte, Private Akte, Private Brain, Familienbüro – unabhängig über API; ersetzt „Kern aus dem Klon bündeln“). Von der
  Akte aus werden ihre Tools bedient; Familienbüro: aufrufen/übergeben **und** dort ein eigener Co-Pilot (Brief
  `docs/BRIEF_FAMILIENBUERO_2026-12-02_EIGENER-COPILOT.md`). **Andere Anbieter** sollen später dazukommen können. EU-Hinweis: einmal beim
  Schlüssel bestätigen. **Die KI löscht nie** (F9). Maske nur für Angaben zu Personen (F1).
- **Kern** `src/kikern/` (Ausgangsstand Familienakte `lib/claudekern` @ `ed73a08`, seitdem eigenständig, `HERKUNFT.md`): `lauf.ts` (ein
  Auftrag: Frage durch das Tor, Werkzeuge, jedes Stück durch Prüfliste und Maske, Grenzen 0,50 €/Auftrag und 5 €/Tag mit Rückfrage,
  Protokoll), `werkzeuge.ts` (feste Liste: 8 lesende – `suchen`, `unterlage_lesen`, `uebersicht`, `eingang_nachsehen`,
  `kalender_nachsehen`, `geld_nachsehen`, `mail_suchen`, `mail_lesen` – und 10 Vorschläge: Termin/Frist/Erinnerung, erledigt, Notiz,
  einordnen, herausnehmen, Geld, öffnen, Mail-Entwurf, Mail in die Akte, Mails markieren; **kein Werkzeug sendet, legt ab oder löscht**),
  `kosten.ts`, `schluessel.ts`, `anbieter.ts` (die Naht für weitere Anbieter; heute ein Eintrag „Claude“). Probe `node tests/kikern.mjs` 233.
- **Brücke** `src/ki.ts` → `ki.js` (gebündelt mit `@anthropic-ai/sdk` 1.15.0, `tools/bau.mjs`, in `bau:pruefen`; wird erst beim Öffnen des
  Fensters geladen): `window.PrivateAkteKI`. Ausführer der Werkzeuge über `PrivateAkteTresor`; **geändert wird an genau einer Stelle**,
  `bestaetigen(nr)` nach dem Tipp an der Karte (Schreibwege `ki` in `src/tresor.ts`, Quelle „Vorschlag der KI, bestätigt“; Rückgängig je
  Karte). Bote = `claude-bote.ts` aus dem Klon (einziger Netzweg). Prüfkern von Workflow PDF vor dem Lesen einer Unterlage.
- **Tor der Akte** (`torDerAkte` in `src/ki.ts`): Maske, Rückweg-Prüfung und Firmen-Schutz aus dem Klon der Familienakte; Unterschied
  (F1): zwei großgeschriebene Wörter gelten nicht von selbst als Name („Rabattwoche Möbelhaus“ bleibt lesbar), außer ein Wort gehört zu
  einer Person der Akte. Gilt für „Direkt“ und den Kopierweg des Fensters. Grenze (von Klaus angenommen): ein fremder Name ohne Anrede,
  den die Akte nicht kennt, bleibt lesbar. **Nicht** umgestellt: „Mit großer KI sortieren“ (Maske des Klons `datei-organizer`).
  „Darf die KI sehen“ (`pa_ki_frei_v1`, dauerhaft, nur „Direkt“, `mitFreigabe`).
- **Fenster** `copilot.js`/`copilot.css` (Klassen `cp-…`, direkt am `<body>`, Ebene 10050/10040 – über Rahmen, Leser, Fenstern und
  `#vollbild`): ✦-Knopf (versetzbar), Stufen klein (Eingabe mit Mikrofon) · normal · voll, am Kopf verschiebbar, ab 900 px an der Ecke
  ziehbar; Wege „Direkt“ / „Kopieren und einfügen“; Wahl Maske/offen bleibt (`pa_ki_modus_v1`); Zeile „Offen: …“ mit ✕ (F7); kurze Wege
  je Tool; „rechnet“ groß mit Zeit; Karten mit Bestätigen/Verwerfen/Rückgängig; „Wer ist wer?“, „Profil“, „Was hat die KI gesehen?“
  (verdeckt gelb, freigegeben grün, F5); Einstellungen (Schlüssel, Modell, Grenzen, Knopf an/aus). `⋯` und Seitenleiste: „Mit KI arbeiten“.
  Vollbild einer Unterlage läuft jetzt über die ganze Seite (`document.documentElement.requestFullscreen()`), sonst läge es über dem Fenster.
- **Schlüssel:** in der App verschlüsselt mit einem Geheimnis des Geräts (`pa_ki_geraet_v1`, `pa_ki_schluessel_v1`) – bleibt nach Neustart
  und Update, ohne Tresor; in der Web-App nur bis zum Schließen. Steht in keiner Meldung.
- **Mail (nur Android-App, über `ProMail` von Private Brain im Rahmen):** suchen, lesen, Entwurf ins Schreibfenster (`PBLiveMail.entwurf`,
  sonst Mail-App), Mail als `.eml` in die Akte. „Lösche …“ → Karte „Mails markieren“; die Haken setzt erst `PBLiveMail.markieren` (gibt es
  noch nicht – Wunsch an Private Brain Pro 1.0.65, bis dahin öffnet die Karte nur das Postfach). Der eigene ✦-Knopf von Private Brain ist
  in der App aus (`pb_claude_knopf_aus`).
- **Kopf (Klaus' Bilder 01.12.):** 700–999 px (geteilter Bildschirm) eine Reihe mit den Werkzeugknöpfen; Name „Private Akte **Pro**“
  (Web: Basic), darunter nur die Fassung. Aufgeklappte Seitenleiste bleibt ganz im Bild.
- Klone: `familienakte` @ `ed73a08` (2.28.91), `privat-brain-pro` @ `4194c94` (nach 1.0.64).
- Proben: `tests/copilot.cjs` 182 (gestellte Schnittstelle, erfundene Akte, Handy und PC; Gegenproben siehe Abschlussbrief),
  `tests/kikern.mjs` 233, `tests/probe.cjs` 583, `tests/sprache.cjs` 38, `test-native` 56 (5 neu: Schlüssel bleibt, verschlüsselt, vorn).
- **Werkzeugliste zum Abhaken (F12, Klaus 01.12. nachts):** Einstellungen › „Werkzeuge“, ein Haken je Werkzeug (`WERKZEUG_TAFEL`,
  `werkzeugAn`, gemerkt in `pa_ki_einst_v1.werkzeuge`); nur Angehaktes geht an die KI, der Kern weist Ausgeschaltetes ab. Ab Werk aus: die
  Papierkorb-Stufe („Aus der Akte nehmen“, „Mails zum Löschen markieren“); ein Werkzeug ohne Eintrag in der Tafel ist aus.
- **Eigener Kern bleibt (Klaus 01.12. nachts, auf den Brief der Familienakte „Kern von main nachziehen“):** `src/kikern/` wird hier
  weitergebaut; aus der Familienakte kommt nur, was dort entschieden ist (F1–F12 als Inhalt), nicht ihr Kern-Code.
- **Verbesserungen, Seite lesen, Bilder (Klaus 01.12. nachts):** „Verbesserung“ (auch Veränderung, Änderung, App ändern; `VERBESSERUNG_WOERTER`)
  → Karte, nach „Merken“ in die Liste `pa_ki_verbesserungen_v1` (nur auf dem Gerät, mit Ort und Fassung); Einstellungen › Verbesserungen ›
  „Für die Bausitzung bündeln“ (durch die Maske, nichts ins Netz). Werkzeug `seite_lesen` (sichtbarer Text des offenen Tools, ab Werk aus).
  Bilder (F6): Büroklammer/Einfügen/Hineinziehen, bis 4, verkleinert und neu gezeichnet, gelber Hinweis. Werkzeuge jetzt 20 (9 lesend, 11
  Vorschläge). Brief an die Familienakte: `docs/BRIEF_FAMILIENAKTE_2026-12-02_VERBESSERUNG-SEITE-BILDER.md`.
- **Abgleich der Maske (Brief Familienakte 01.12.):** Empfängerzeile („An …“, „z. Hd. …“) verdeckt den Namen auch ohne Eintrag in der Akte
  (`empfaengerNamen`); der Auszug im Eingang behält seine Zeilen vor dem Verdecken (`kurzZeilen`). `profilAusAkte` wird hier nicht benutzt.
- **Baugleich mit der Familienakte (Zweig `ccr-bd258e98-qxamn7`, PR #279 dort, Brief „Werkzeugliste“):** Werkzeugliste in Gruppen (Lesen ·
  Vorschlagen · bei Bedarf · mit Go), 23 Werkzeuge. Neu: **E-Mail senden** und **Mails in den Papierkorb** (ab Werk aus, zwei Stufen:
  Haken und Tipp an der Karte, nie „Alle bestätigen“, genau ein Sendeversuch; Papierkorb beim Anbieter, nie endgültig), **Mails verschieben**
  (nur in vorhandene Ordner), **Entwurf mit Anlage** (F8). „Mails markieren“ setzt jetzt die Haken im Postfach (wie die Brücke der
  Familienakte, über die Liste von Private Brain im Rahmen). „Aus der Akte nehmen“ nur noch auf ausdrückliche Anweisung (wie Markieren,
  Papierkorb). Ausgeschaltetes: der Kern weist ab („ausgeschaltet“), die Lage nennt es der KI. **Bewusst abweichend:** „In einem Tool öffnen“
  und „Mail in die Akte“ sind hier ab Werk an (Kern des Co-Piloten der Akte; in der Familienakte neu und aus); Kalender, Portemonnaie,
  Verbesserung, Seite lesen gibt es nur hier. Verschieben/Papierkorb ohne „Rückgängig“ (die Mail-Liste des Klons kennt die Message-ID nicht).
- **Seite „Was kann die Private Akte?“ (Klaus 01.12. nachts: „in der Hilfe, in Grün, abgehakt“):** `was-kann.html` an der Wurzel (Vorlage
  `tools/was-kann/bau.py` der Familienakte), in der App über Hilfe › „Was kann die Private Akte?“ (im Paket und im Vorrat des Workers);
  Artefakt https://claude.ai/artifact/SxcWr9PNW64LcHvCHdr497. ✓ = ausgegeben (0.9.21), ◷ = in Arbeit (Portemonnaie über den Pro-Tresor).
- **KimHub-Eintrag dieser Sitzung fehlt** (Klaus: kommt später).
- **Benannte Grenzen:** nie gegen die echte Schnittstelle und nie am Gerät gelaufen · Mail nur gestellt („kein Postfach“ in der Web-Probe)
  · offene Mail wird nicht erkannt ·
  Gespräch und Protokoll nur bis zum Schließen · Texte nur Deutsch · Windows: Fenster ja, Mail nein · Datenschutzseite nennt den
  Co-Piloten noch nicht · Vorschau-Seite zeigt noch die alte Lösch-Karte.

## Personen und Akten ändern (01.12.2026, Gesamtplan 2.4/2.5/2.6 – Fassung 0.9.20 – Code 110, **veröffentlicht 01.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.20.md`, nicht erneut auslösen; nächste 0.9.21 – Code 111)

- Unter „Akten“ Stift am Pfad (`fAkteStift`): Person = Name, Rolle, „Dieselbe Person wie … · Zusammenlegen“ (`akten.zusammenlegen`: Verknüpfungen
  umhängen, doppelte weg, archivieren), „entfernen“ (archiviert, Verknüpfungen gelöst, ihre Akten werden gemeinsam); Akte = Name, „Wem gehört
  sie?“ (`akteGehoert`), „entfernen“. Umbenennen über `saveLocalStammRecord` des Klons. Unterlagen bleiben immer.
- Zeile unter „Akten“ lange drücken (0,45 s) und auf Person/Akte im Baum ziehen = dort hineinlegen (zusätzlich). Am Gerät ungeprüft (Touch-Weg mit
  `touchmove`/`touchend`, falls Android `pointercancel` schickt).
- **Schein-Personen (Klaus' Bild 01.12.):** „Einordnen“ trug die Person der Organizer-Notiz als Wert ins Feld „weitere Person“; „Speichern“ legte sie
  an. Jetzt nur Platzhalter „Vorschlag: …“.
- **Tresor & Sicherung an einem Ort (Klaus 01.12., Gesamtplan 2.5):** `fSicherung` ist jetzt das eine Fenster (Akte fest · Pro-Tresor `proTeil` mit
  `pro-verbinden`/`pro-entsperren`/Holen · Kopie · Backup). Knopf `export` mit Schild, Text „Tresor & Sicherung“; Schild am Kasten „Der Tresor“.
  Probe 581 grün, `test-native` 51. Am Gerät ungeprüft (Pro-Tresor nur gestellt).

- **Klon `privat-brain-pro` @ `40ec8b0`** (Private Brain Pro 1.0.63, PR #180): „Alle Postfächer“ statt „Alle Konten“, gelöschte Mails verlassen das
  Verzeichnis, „KI beim Schreiben“ mit der Maske der Familienakte. `test-native` 57 grün (mit Brain-Web: Node 24, `NODE_USE_ENV_PROXY=1`, `PB_FILM_SOURCE`).

## Whisper und gemeinsame Ablage (Nachtsitzung 01.12.2026, Freibrief; 0.9.19 – Code 109, **veröffentlicht 01.12.2026** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.19.md`, nicht erneut auslösen; nächste 0.9.20 – Code 110)

- **Klon `privat-brain-pro` @ `f00e0df`** (Private Brain Pro 1.0.62: Whisper, Gruppe „Spracherkennung“, Ablage). `klon-quellen.mjs` nimmt dazu das
  Paket `de.familyprojekt.modellablage` (Plugin ModellAblage, angemeldet von der geerbten MainActivity über `ModellAblageZugang`); Gradle
  `androidx.webkit`, Manifest `RECORD_AUDIO`. Private Brain im Rahmen hat damit Whisper und Ablage wie in seiner eigenen App.
- **Sprach-Kern** byte-gleich aus Mein-Rezeptbuch @ `43f935b` unter `vendor/sprachkern/` (Pin `HERKUNFT.json`, nur über
  `node tools/sprachkern-nachziehen.mjs [--quelle …]`, `--pruefen` in `pruefung.yml`; nie von Hand ändern; gleich mit dem Kern im Klon PB).
- **`sprache.js` (Hülle):** (1) Weiche an `window.SpeechRecognition`: bei Wahl „Auf dem Gerät“ Whisper (`geraetErkennung`, Einmal-Erkennung),
  sonst die vorhandene Erkennung (Browser bzw. Androids Sprachfenster über den Klebstoff der Familienakte); scheitert Whisper, hört Google
  (fail-soft). Damit hören Suche und Kalender-Notizen (`rahmen/kalender/index.html` lädt die Weiche) ohne Klon-Änderung. (2) ⋯ ›
  „Spracherkennung“ (auch Kopf am breiten Schirm, nicht in der Seitenleiste – die wäre unten angedockt zu hoch): Google/Auf dem Gerät, Stufen
  mit Herunterladen/Mülleimer, „Dieses Gerät“, Ablage (nur APK), Testfeld (Google über `diktat.sitzung` wie die Suche, Whisper bis „Fertig“),
  Erklärung hinter ⓘ. **Wahl unter `pb_sprache_v1` – derselbe Schlüssel wie Private Brain Pro** (gleiche Adresse in der App, also eine Wahl).
  Zweiter Tipp aufs Suchmikrofon beendet bei Whisper nur das Zuhören. `tresor.ts`: Diktat startet mit Whisper auch ohne Netz.
- **Benannte Grenzen:** COOP/COEP (mehrere Kerne) würde jede Seite im Rahmen sperren – die MainActivity der Akte setzt `isolation` vor dem
  Laden auf aus, `sprache.js` beim Start, Rahmen-Schließen und Verlassen; Whisper rechnet in der Akte auf einem Kern. · In Kalender-Notizen
  verwirft ein zweiter Tipp das Whisper-Ergebnis (Diktat des Klons). · Bedeutungssuche der Akte (Lader der Familienakte, OPFS) nicht an
  `KI-Modelle/Bedeutungsmodelle` – ohne Klon-Änderung kein Anschluss; Private Brain im Rahmen nutzt den Ordner für sein e5-small. · Windows ohne
  Ablage (Modelle im Speicher der WebView), Mikrofon unter WebView2 ungeprüft. · Texte nur Deutsch. · Echtes Whisper hier nicht gelaufen, Gradle nur CI.
- Proben: `node tests/sprache.cjs` 38 grün (Gegenprobe `GEGEN=1`: ohne Rückfall/ohne Zwang 4 ROT) · `test-native` 51 (7 neu; Gegenprobe ohne
  RECORD_AUDIO und ohne Isolation-Aus 3 ROT) · `tests/probe.cjs` 561/0 · Pin-Gegenprobe (ein Byte) ROT.

## Stand (30.11.2026 spät, 0.9.18 – Code 108, veröffentlicht: `docs/VEROEFFENTLICHUNG-0.9.18.md`, nicht erneut ausgeben; nächste 0.9.19)

- **Keine Abdeckung in der App (Klaus 30.11.):** die Ausweisnummer im Steckbrief steht lesbar da (vorher „•••• 0T47“ bis Tipp); der Tresor verschlüsselt,
  verdeckt wird nur, was hinausgeht (KI, Teilen). Einen „geschützten Eingang“ oder Fehler beim Mail-Eingang wie in der Familienakte gibt es hier nicht. Probe 559 grün.
- **Klon Workflow PDF @ `40d0bc9` (1.1.11, PR #127, kommt mit 0.9.19):** gleich mit Workflow PDF Pro und der Familienakte; Erklärtexte hinter ⓘ, anfangs zu.

## Stand (30.11.2026 abends, 0.9.17 – Code 107, veröffentlicht: `docs/VEROEFFENTLICHUNG-0.9.17.md`, nicht erneut ausgeben; nächste 0.9.18)

- **Pro-Tresor-Eingang (Klaus 30.11., Brief Sammlung Punkt 1):** Datei-Organizer Pro legt Dateien und Sortierung in `Eingang-Private-Akte`.
  Eigenes Plugin `PaTresorPlugin` (App `private-akte`, liest nur dieses Fach, quittiert erst nach dem Ablegen; Tresor-Paket aus dem Klon
  `familienakte` @ `4d59962`). `app.js`: `tresorEingangHolen` beim Start (nur wenn offen) und Importieren › „Aus dem Pro-Tresor holen“ →
  Fenster „Ordner in die Akte legen“ mit der Einordnung. `test-native` 44 (eigene Plugins benannt: `EIGENE`), Probe 561 grün. Am Gerät ungeprüft.
- Sortierung als einzelne Datei („Datei in die Akte legen“) ist keine Unterlage (#124). Probe: Monatsgrenze im Kalender.

## Stand (30.11.2026, 0.9.16 – Code 106)

- **Ausgabe auf Klaus' Wort 30.11.:** Eingang ohne die schon im Datei-Organizer sortierten Unterlagen, unter „Akten“ „Nicht zugeordnet“ und „noch in keiner Akte“ (#122), große KI in Teilen zu 20 Unterlagen mit je 3000 Zeichen; Klon `datei-organizer` @ `4b7a288` (0.4.30; Teile zu 20, im Rahmen „An die Private Akte“). Nächste 0.9.17 (Code 107).

## Stand (29.11.2026, 0.9.15 – Code 105)

- **Veröffentlicht 29.11. abends** Android und Windows am Release `v0.9.15`, Nachweis `docs/VEROEFFENTLICHUNG-0.9.15.md` – nicht erneut ausgeben. **Ausgabe auf Klaus' Wort 29.11. abends („wenn fertig, bitte mergen und zum Download bereitstellen“):** Klon `datei-organizer` @ `2ed4cef` (0.4.29; Maske korrigiert; Firmen und Berufe halten beim KI-Sortieren keine Unterlage mehr zurück, #119). Nächste 0.9.16 (Code 106).

## Stand (29.11.2026, 0.9.14 – Code 104)

- **Pro-Ausgabe (Klaus 29.11.: „Ja, bitte mache das“):** Klon `datei-organizer` @ `da874bf` (0.4.27). Organizer im Rahmen mit Mikrofon unter „Finden“, Eingang: fehlende nachfordern, Übernommenes fertig „von KI“. Probe 559 grün, `test-native` 43 grün. **Veröffentlicht 29.11.** Android und Windows am Release `v0.9.14`, Nachweis `docs/VEROEFFENTLICHUNG-0.9.14.md` – nicht erneut ausgeben; nächste 0.9.15 (Code 105).

## Stand (29.11.2026, Maske korrigiert – nicht veröffentlicht, Fassung nicht erhöht)

- **Klaus 29.11. („Ja, und die Maske korrigiere“; „auch in den anderen Versionen“):** Vorname allein, Straßen aus der Texterkennung („M ä rchenweg14“) und Kfz-Kennzeichen gingen im Klartext an die KI. Die Maske kommt über den Klon `datei-organizer` @ `91c65a5` (0.4.28 + Maske; dort `lib/maske/` = Maske der Familienakte, PR #252 dort) – Eingang und Organizer im Rahmen haben sie damit. `T().kisort.auftrag` wie Datei-Organizer #105: was die Prüfung nach dem Verdecken noch findet, wird bis zu dreimal mit verdeckt (geprüft auch der Text mit lesbaren Firmen: ein Nachname in einer Firma ist ein Leck), der Rest steht in `fKiSort` als Liste „Nicht an die KI gegangen“ mit Knopf „Diese Angaben auch verdecken und neu erstellen“ (`ki-auch-verdecken`); `planPruefen(…, a.id)` weist Antworten eines anderen Auftrags ab. Probe 563 grün (2 neu), `test-native` 43 grün. Am Gerät ungeprüft.

## Stand (29.11.2026, nach dem Gerätetest – nicht veröffentlicht, Fassung nicht erhöht)

- **Klon `datei-organizer` @ `ca18c9f`** (PR #100 Teil-Plan nachfordern, übernommener Plan = fertig „von KI“; PR #102 Spracheingabe unter „Finden“). Im Rahmen der APK hört das Mikrofon unter „Finden“ über die Marke `FamilienakteDiktat` des obersten Fensters (Klebstoff in `index.html`); `DoSpeechPlugin` des Klons wird **nicht** übernommen (`klon-quellen.mjs` hat eine feste Liste, ProSpeech kommt aus Private Brain Pro). Probe `test-native` 43 (neu: Organizer im Rahmen).
- **Eingang › „Mit großer KI sortieren“ wie im Organizer (Klaus 29.11.: „aus bitte prüfen ein Fertig … von KI müsste da stehen“):** gelesene Kennungen gemerkt (`T().kisort.fehlend`), Knopf „Fehlende nachfordern (n)“ im Fenster und in der Titelzeile (kopiert `nachfrage()`), Nachtrag ergänzt die Vorschläge. Haken je gelber Zeile (`data-kihaken`, „niedrig“ ab Werk ohne). „Alles übernehmen“/„Übernehmen“ = fertig: `T().kisort.fertig` schreibt vorn in die Notiz „Art · Betrag · Frist · Eingeordnet: von KI“ (`vonKi` in `app.js`), die Unterlage verlässt den Eingang, an der Zeile die Marke „von KI“, im Steckbrief „Bereich … · von KI“. Am Gerät ungeprüft.

## Stand (29.11.2026, 0.9.13 – Code 103)

- **Nachtauftrag (Datei-Organizer `docs/BRIEF_NACHT_2026-11-28_AUSGABE.md`):** Klon `privat-brain-pro` @ `f4057d0` (1.0.61: „KI beim Schreiben“ mit Pseudo-Kern, Rückfragen, „Was sieht die KI?“/„Wer ist wer?“, Rückweg-Prüfung), Klon `datei-organizer` @ `ca34399` (0.4.26). Fassung 0.9.13 (Code 103). **Veröffentlicht 29.11.** Android und Windows am Release `v0.9.13`, Nachweis `docs/VEROEFFENTLICHUNG-0.9.13.md` – nicht erneut ausgeben; nächste 0.9.14 (Code 104).

## Stand (28.11.2026, „Mit großer KI sortieren“ – nicht veröffentlicht)

- **Gleichgezogen (28.11. nachts, Brief Datei-Organizer `docs/BRIEF_SITZUNG_2026-11-29_PRO-AUSGABE-KI-SORTIEREN.md` Punkt 1):** Klon `datei-organizer` @ `3f1a4be`. Im Fenster `fKiSort` Haken „KI fragt erst nach“ (ab Werk an, `pa_ki_rueckfragen`), „Was sieht die KI?“ (genau der kopierte Text), „Wer ist wer?“ mit Fragen-Feld (`T().kisort.klar`, nur auf dem Gerät). Organizer im Rahmen: KI-Karte lädt Modul 25 über `<base>`, Lehrfälle als `pa_do-lehrfaelle`, „Alles übernehmen“ → Übergabe bringt den Bereich mit; `vendor/maske/` im Paket (`test-native` prüft). Probe 551 grün, `test-native` 42 grün. Fassung nicht erhöht. Am Gerät ungeprüft.
- **Eingang „Mit großer KI sortieren“ (28.11. abends, Brief Datei-Organizer `docs/BRIEF_SITZUNG_2026-11-30_ALLES-UEBERNEHMEN-FA-PA.md` Punkt 2):** Klon `datei-organizer` @ `6fa6f2d` (#91). Im Eingang Knopf „Mit großer KI sortieren“ (`fKiSort`, Haken je Unterlage mit Text) → Auftrag über `T().kisort` (Kern, Maske, Rückweg-Prüfung aus dem Klon; Firmen lesbar, Bereiche der Akte) → Antwort einfügen → Vorschlag gelb an der Zeile (`kivZeile`, gemerkt `pa_ki_vor`), „niedrig“ = „prüfen“. „Alles übernehmen“ setzt Bereich, Person (nur vorhandene) und Absender, „niedrig“ bleibt; Akte nur als Vorschlag-Knopf an der Zeile (legt an und hinein). Lehrfälle `pa-lehrfaelle` nur im Browser. Knöpfe in der Titelzeile des Eingangs. **Kopf am Handy höchstens zwei Reihen** (Klaus 28.11.: lieber kleinere Knöpfe als eine Reihe mehr; Name und Glocke/⋯ in Reihe 1, Werkzeuge in Reihe 2; Probe prüft es). Probe 544 grün, `test-native` 41 grün. Fassung nicht erhöht. Am Gerät ungeprüft.
- **Codex ist raus (Klaus 28.11.2026):** keine Codex-Prüfungen, Codex-Kommentare an PRs nicht beachten; gilt für jede Sitzung.
- Klon `datei-organizer` @ `c5f885c` (PR #105): der Organizer im Rahmen hat auf „Sortieren“ den Weg „Mit großer KI sortieren“ (Auftrag
  pseudonymisiert, Plan zurück, bestätigen). Kette und offene Punkte: Datei-Organizer `docs/BRIEF_SITZUNG_2026-11-29_KETTE-PSEUDO-KI-SORTIEREN.md`.
  Probe 536 grün. Am Gerät ungeprüft; nächste Fassung 0.9.13 (Code 103).
- Klon `datei-organizer` @ `73696ad` (PR #89 dort): Lernen aus Lehrfällen auf dem Gerät, KI-Sortieren Fassung 2 (Art, Absender, Vorgang,
  betrifft, Betrag, Richtung), Maske mit ganzen Wörtern. Probe 536 grün. Vorschau für den Eingang der Akte (Punkt 7) wartet auf Klaus.

## Stand (27.11.2026, 0.9.12 – Kopf nicht unter der Fensterleiste)

- Klaus 27.11. (Bild am DeX-Monitor): Kopf und Seitenleiste lagen unter der Fensterleiste des Systems; `app.css` gibt oben den Abstand
  `env(safe-area-inset-top)` (PR #103). **Veröffentlicht 27.11.** Android und Windows, Nachweis `docs/VEROEFFENTLICHUNG-0.9.12.md` – nicht erneut
  ausgeben; nächste 0.9.13 (Code 103). Am Gerät ungeprüft.

## Stand (26.11.2026, 0.9.11 – Bereiche der Startseite)

- **Abschluss 26.11.:** `docs/BRIEF_ABSCHLUSS_2026-11-26_BEREICHE-0.9.11-MAERKTE.md`. Private Akte und Familienakte als PWA in beiden
  Märkten (PWA Toolpoint #188, family-project #380). Marktplatz Spezial läuft in eigener Sitzung (family-project #381/#383); der Brief
  dazu hier ist überholt.

- **Bereiche (Klaus 23.11., Bilder vom Tablet; PR #94):** unter 700 px Breite (Handy, geteilter Bildschirm) so viele gleich breite Spalten,
  wie in die Breite passen (`repeat(auto-fill,minmax(160px,1fr))`), flache Kacheln, nach unten zu rollen statt seitlich; `kachelRaster`
  schaltet dort `viele` nicht ein. Ab 700 px wie bisher (gleiche Größe, ab vier Reihen seitlich). Alle Bereiche nach dem Alphabet
  (`bereicheKacheln`). Probe 536 grün. Am Tablet ungeprüft.
- **Fassung 0.9.11 (Code 101)** (Klaus 26.11.: „bitte 0.9.11 bauen und ausgeben“, Diktat/Mikrofon von 0.9.10 vorher prüfen): bringt die
  Bereiche in APK und Windows. Diktat unverändert: `test-native` 41 grün (Mikrofon über Androids Sprachfenster, auch Workflow PDF im Rahmen),
  Web-Probe 536 grün. **Veröffentlicht 26.11.:** Android (Release `v0.9.11`, Update-Server) und Windows, Nachweis
  `docs/VEROEFFENTLICHUNG-0.9.11.md` – nicht erneut ausgeben; nächste 0.9.12 (Code 102).

## Stand (24.11.2026, 0.9.10 – Diktat in der Android-App)

- **Klaus 24.11. (Bild vom Galaxy Z Fold 7, Android 17, 0.9.9): in den App-Berechtigungen steht Kamera, aber kein Mikrofon; das Mikrofon
  „wird nicht erkannt“.** Kein Mikrofon-Recht ist Absicht (wie Familienakte und Private Brain Pro: Androids Sprachfenster hört zu, die App
  nimmt nichts auf). Fehler: die Hülle nahm in der App die Spracherkennung der WebView (`T().diktat` → `webkitSpeechRecognition`), die es
  dort nicht (oder nicht lauffähig) gibt. Jetzt setzt `tools/native/web-paket.mjs` den Klebstoff der Familienakte
  (`klone/familienakte/public/native/familienakte-android.js`, unverändert) als Skript in `index.html` und in den Kalender im Rahmen
  (nach `capacitor-rahmen.js`): er stellt `ProSpeech` (Private Brain Pro, schon angemeldet) an die Stelle von `webkitSpeechRecognition`.
  Ohne ProSpeech (Windows, Browser) tut er nichts; seine Teile Teilen/Updates bleiben aus (Plugins `FamilienakteShare`/`-Updates` gibt es
  hier nicht). Probe `test-native` 40 grün (3 neu, Gegenprobe rot). Am Gerät ungeprüft. Braucht am Gerät das Sprachfenster von Google
  (Google-App mit Mikrofon-Recht); fehlt es, meldet die App „Kein Mikrofon verfügbar“ (Text des Klons).
  Dazu Workflow PDF im Rahmen: `rahmen/wfpdf-bruecke.js` übernimmt das Sprachfenster der Akte (Marke `FamilienakteDiktat`), wie
  `fa-wfpdf-bruecke.js` der Familienakte (dort PR #232). Private Brain Pro im Rahmen hat sein eigenes (`native-speech.js`), der Datei-Organizer
  kein Mikrofon. Probe `test-native` 41 grün (Gegenprobe rot), Web-Probe 536 grün.
- **Veröffentlicht 24.11.** (Klaus: „Ja, bitte ausgeben“): Android 0.9.10 (Code 100, Release `v0.9.10`, Update-Server) und Windows,
  Nachweis `docs/VEROEFFENTLICHUNG-0.9.10.md` – nicht erneut ausgeben; nächste 0.9.11 (Code 101). Am Fold 7 ungeprüft.

## Stand (22.11.2026, 0.9.9 – Klon Private Brain Pro 1.0.58, nicht veröffentlicht)

- **Klon `privat-brain-pro` @ `8e082ae`** (Private Brain Pro 1.0.58, PR #158 und #159 dort: dazu vier Themen aus V3): „Alle Konten“ als drittes Postfach-Konto (Ordner,
  Liste, Leseansicht wie ein einzelnes Konto; Index aller Ordner mit Anhang-Angaben; Listen in Seiten zu 15 mit „Weitere laden“;
  Mails der gezeigten Seite samt Anhängen vorausgeladen). Fassung 0.9.9 (Code 99). Probe 536 grün, `test-native` 37 grün (lokal ohne
  Brain-Web). **Veröffentlicht 22.11.** (Klaus' Wort): Web-App über Pages, Android und Windows am Release `v0.9.9`, Nachweis `docs/VEROEFFENTLICHUNG-0.9.9.md` – nicht erneut ausgeben; nächste Fassung Code 100. Am Tablet ungeprüft.

## Stand (21.11.2026, 0.9.8 – Baum dichter)

- **Klaus 21.11. (Bild vom Tablet, 0.9.7: „der Abstand zwischen Bescheinigung und Brief im Baum ist viel zu groß … ein Muster, überall gesehen“):**
  Ursache: das leere Pfeil-Feld der Unterordner (`<span class="epfeil leer">` in `echtBaum` und im Baum unter „Akten“) bekam die allgemeine
  Regel `.leer{padding:22px}` der Hinweistexte – jede Zeile ohne Unterordner war 52 statt 28 px hoch. Jetzt `.eknoten .epfeil.leer{…;padding:0}`
  (`app.css`). Probe 530 grün (2 neu: Unterordner nicht höher als die übrigen Äste; Gegenprobe ohne die Zeile rot). Klon `datei-organizer` @ `ae56da7`
  (0.4.25, PR #81 dort: Äste 34 statt 40 px), Familienakte: Ordnerbäume der Hilfe 2 statt 6 px (PR #230 dort). Fassung 0.9.8 (Code 98).
- **Vorschau im Vollbild (Klaus 22.11., Bild vom Tablet: „Möglichkeit machen, den Vollbildschirm anzugucken in der Vorschau“; geht mit in 0.9.8):**
  oben rechts an der Vorschau im Steckbrief der Knopf ⤢ (`echt-vollbild`) – Fläche über allem (`#vollbild`, `vollbildAuf`/`vollbildZu` in `app.js`),
  Foto ganz eingepasst, PDF alle Seiten in voller Breite (höchstens 40) zum Rollen; wo der Browser es erlaubt, ganzer Bildschirm. Zurück, Esc oder ×
  schließt (nur das Vollbild, der Steckbrief bleibt). Probe 536 grün (4 neu, mit einem erfundenen Foto). Am Tablet ungeprüft.
- **Veröffentlicht 22.11.:** Android und Windows am Release `v0.9.8`, Nachweis `docs/VEROEFFENTLICHUNG-0.9.8.md` – nicht erneut ausgeben;
  nächste 0.9.9 (Code 99). Abschlussbrief `docs/BRIEF_ABSCHLUSS_2026-11-22_BAUM-VOLLBILD-0.9.8.md` (nächste Sitzung: Private Brain Pro/V3, Brief im Repo Privat-Brain-Pro).

## Stand (21.11.2026, 0.9.7 – HTML-Dateien, „Öffnen mit“ in der App)

- **Klaus 21.11. (Bilder vom Tablet, 0.9.6):** bei einer HTML-Unterlage stand unter „Erkannter Text“ Code (Stil, Tags), als Absender „doctype html>“;
  „Öffnen“ und „Teilen“ boten in der App nur „Speichern“. (1) **Klon `datei-organizer` @ `4fab221`** (0.4.24, PR #78/#79 dort: `lib/htmltext.ts`, HTML wird
  beim Einlesen lesbarer Text). (2) **Anzeige** schon abgelegter Unterlagen: `T().lesbarerText` (Baustein des Klons) für „Erkannter Text“,
  `keinMarkup` blendet Absender wie „doctype html>“ aus (`app.js`). (3) **Öffnen/Teilen in der Android-App** über `ProFiles.open`/`share` aus dem Klon
  Private Brain Pro (`nativUebergeben` in `app.js`): „Öffnen“ = Androids „Öffnen mit“ (z. B. Chrome), „Teilen“ = Teilen-Fenster; bis 16 MB, sonst und
  bei Fehler wie bisher. Familienakte: dasselbe Problem, dort 2.28.77. Fassung 0.9.7 (Code 97). Probe 528 grün (4 neu), `test-native` 37 grün.
  Am Tablet ungeprüft. **Veröffentlicht 21.11.:** Android und Windows am Release `v0.9.7`, Nachweis `docs/VEROEFFENTLICHUNG-0.9.7.md` – nicht
  erneut ausgeben; nächste 0.9.8 (Code 98).

## Stand (20.11.2026, 0.9.6 – Datei-Organizer 0.4.23, Windows zum Download)

- **Klon `datei-organizer` @ `b2621a1`** (Datei-Organizer 0.4.23, PR #76/#77 dort; Klaus 20.11., Bilder vom Tablet): in „Bitte prüfen“ an jeder
  Zeile der Papierkorb (nimmt die Datei nach Rückfrage aus dem Organizer, das Original bleibt); nach dem Übernehmen eines anderen Felds sagt
  die Meldung, was gespeichert ist und was noch offen ist („Betrifft „Forschung“ übernommen. Noch offen: Absender“).
- **Windows zum Download** (Klaus 20.11.: Apps für Jens als PWA, APK und Windows): `windows.yml` hat den Eingang `veroeffentlichen` – Lauf von
  `main` mit „ja“ legt den Installer (unsigniert) zum GitHub-Release `v<Fassung>`, das vorher „Android-App signiert“ mit `veroeffentlichen = ja`
  anlegt; der Download wird von außen nachgeprüft. Reihenfolge: erst Android, dann Windows.
- **Geschenkbox für Jens:** `docs/geschenk/Geschenkbox-Familienakte-Private-Akte.html` – Familienakte und Private Akte je als Web-App, APK und
  Windows, dazu beide Repos als ZIP (von GitHub, immer der neueste Stand). Als HTML-Datei weitergeben, nicht als ZIP.
- Fassung 0.9.6 (Code 96). Probe 520 grün, `test-native` 37 grün. **Veröffentlicht 20.11.:** Android und Windows am Release `v0.9.6`,
  Nachweis `docs/VEROEFFENTLICHUNG-0.9.6.md` – nicht erneut ausgeben; nächste 0.9.7 (Code 97).

## Stand (20.11.2026, 0.9.5 – Klon 2.28.76, Kalender je Person)

- **Knopf „Aktualisieren“ (⟳) in der Web-App** (Klaus 20.11.: „Aktualisierungsbutton, da ich nicht immer Hard Reload machen kann“ – „in den
  PWAs, die wir hier bearbeitet haben“): neben der Fassungsmarke (`#pwa-neu` in `index.html`, `data-a="neu-laden"` wie der Tipp auf die
  Fassung), in der App (`PA_PRO`) ausgeblendet. Fassung nicht erhöht (der Worker holt App-Dateien ohnehin frisch). Probe 520 grün. Online (PR #79); Abschlussbrief `docs/BRIEF_ABSCHLUSS_2026-11-20_PWA-AKTUALISIEREN.md`.

- **Klon `familienakte` @ `706711b`** (Familienakte 2.28.76, PR #224 dort: Kalender je Person, flacher Fuß). Der Kalender im Rahmen
  bündelt „Mein Kalender“ des Klons und hat damit dieselben Neuerungen: „Wem gehört dieses Handy?“ (je Gerät, `familienakte-ich-v1` –
  dieselbe Adresse teilt ihn mit der Familienakte), „Kalender von …“, fest/vorläufig, „Für wen noch“, privat, Hinweis bei Überschneidung.
  Die Familienliste („Fristen und Aufgaben“ mit Filter je Person, „passt/passt nicht“) gibt es nur in der Familienakte selbst – die Akte hat
  keine eigene Fristenliste. Fassung 0.9.5 (Code 95). Probe 518 grün. Klaus 20.11.: „selbstständig mergen und online stellen“.
- **Veröffentlicht 20.11.:** Android 0.9.5 (Release `v0.9.5`, Update-Server), Windows als CI-Download; Nachweis `docs/VEROEFFENTLICHUNG-0.9.5.md` –
  nicht erneut ausgeben; nächste 0.9.6 (Code 96). Abschlussbrief `docs/BRIEF_ABSCHLUSS_2026-11-20_KALENDER-JE-PERSON-0.9.5.md`.
  Zweiter Maven-Spiegel (`repo1.maven.org`) in `android/build.gradle` (Maven Central meldete 404 für vorhandene Dateien).

## Stand (20.11.2026, 0.9.4 – Klon 2.28.75, Steckbrief der Person)

- **Klon `familienakte` @ `ef1bb80`** (Familienakte 2.28.75, PR #222/#223 dort: übersichtlich, Steckbrief im Kern). `npm run bau` neu,
  gebündelte Teile (Kalender, Notiz, Seitenleiste, Tresor) laufen unverändert.
- **Steckbrief der Person** unter „Akten“ › Person (`steckbriefTeil`, `stb`, `stb-*` in `app.js`; `T().akten.steckbrief`, `kontaktSpeichern`,
  `steckbriefSpeichern`, `ausweisFoto` in `src/tresor.ts`): Karte über den Unterlagen, ab Werk zu (`pa_klapp.stb`), Zahl daneben; Kontakt,
  Ausweise & Nummern (verdeckt bis Tipp, „gültig bis“ rot/gelb, Foto = Unterlage „betrifft“ die Person), weitere Einträge; ein Stift für alles,
  Speichern nur über den Kern des Klons. Keine Erklärsätze.
- **Sechs Grundbereiche** immer auf der Startseite (PR #74, `GRUNDBEREICHE`).
- Fassung 0.9.4 (Code 94). Probe 518 grün, `test-native` 37 grün (lokal ohne Brain-Web). Am Tablet ungeprüft.
- **Veröffentlicht 20.11. (Klaus' Wort):** Android 0.9.4 (Release `v0.9.4`, Update-Server), Windows als CI-Download; Nachweis
  `docs/VEROEFFENTLICHUNG-0.9.4.md` – nicht erneut ausgeben; nächste 0.9.5 (Code 95). Abschlussbrief `docs/BRIEF_ABSCHLUSS_2026-11-20_KLON-STECKBRIEF-0.9.4.md`.
- **Familienakte, Fuß flach** (Klaus 20.11.): mit 2.28.76 ausgegeben (PR #224 dort).

## Stand (19.11.2026 nachts, 0.9.3 – Telekom-Fenster; veröffentlicht, Nachweis `docs/VEROEFFENTLICHUNG-0.9.3.md`, nicht erneut ausgeben; nächste 0.9.4)

- **Klon `privat-brain-pro` @ `33775c1`** (Private Brain Pro 1.0.57, PR #155 dort): im Fenster „Mailkonto verbinden“ standen bei Telekom
  (oben, schon gewählt) keine Server – jede Anmeldung scheiterte, ohne die Telekom zu fragen. Klaus' Konto mit dem Umweg (anderer Anbieter,
  zurück zu Telekom) in beiden Apps verbunden. Fassung 0.9.3 (Code 93). Proben `test-native` 42, Web-Probe 506 grün.
- **Am Tablet bestätigt (Klaus 19.11.):** das Fähnchen meldete 0.9.2 und installierte sie über die App.
- **Nächste Sitzung:** `docs/BRIEF_SITZUNG_2026-11-20_FAMILIENAKTE-UEBERSICHTLICH.md` (Familienakte übersichtlich, Steckbrief einer Person).

## Stand (19.11.2026 abends, 0.9.2 – Passwort erneuern)

- **Klon `privat-brain-pro` @ `801ae1c`** (Private Brain Pro 1.0.56, PR #153 dort): Mail › „Weitere Aktionen“ › „Passwort erneuern“ für Konten
  mit Passwort (Klaus 19.11.: Telekom-Passwort geändert, beide Apps ohne Zugang). Fassung 0.9.2 (Code 92) – die erste, die sich über das
  Fähnchen meldet. Proben `test-native` 42, Web-Probe 506 grün. **Veröffentlicht 19.11.** (Nachweis `docs/VEROEFFENTLICHUNG-0.9.2.md`, nicht erneut ausgeben; nächste 0.9.3). Am Tablet ungeprüft.

## Stand (19.11.2026 abends, 0.9.1 – Symbol, Mail-Anzeige, Updates mit Fähnchen)

- **Klaus 19.11.: „Du kannst alles veröffentlichen, sobald es grün ist“; Symbol: Ja; Updates: Weg 1.**
- **App-Symbol ohne weißen Rand:** Hintergrund setzt die Ringfarben des Pro-Zeichens nach außen fort, Zeichen etwas größer; alle
  `mipmap-*` aus `tools/native/symbol-pro.py` (Vorschau `docs/vorschau-symbol-2026-11-19.png`).
- **Mail-Anzeige:** Klon `privat-brain-pro` @ `5164a4b` (Private Brain Pro 1.0.55: `<style>`-Inhalt nicht mehr als Mailtext, gespeicherte
  Texte beim Anzeigen bereinigt).
- **Updates mit Fähnchen (nur Android):** `DoUpdatesPlugin`, `UpdateFeed`, `Json` byte-gleich aus dem Klon `datei-organizer` @ `b3cd3a0`
  (dort PR #75: Ziel über Meta-Daten einstellbar). Ziel der Akte im Manifest: `https://family-projekt.de/updates/private-akte/`, App
  `private-akte`, Datei `Private-Akte-Pro-X.Y.Z.apk`, eigener Ed25519-Schlüssel (von Klaus in Termux erzeugt, geheimer Teil bei ihm mit `age`
  gesichert, Gegenprobe GLEICH; Geheimnisse `UPDATE_SIGNING_KEY`, `UPDATE_UPLOAD_KEY` in der Umgebung `android-production`; Server-Ordner
  angelegt). Recht `REQUEST_INSTALL_PACKAGES`, Cache-Ordner `update/`. In `app.js`: still geprüft nach dem Start, beim Zurückholen, höchstens
  alle 15 Minuten (Fehler: 2 Minuten); rotes Fähnchen „Update X.Y.Z“ neben der Fassung, Tipp lädt (Prozent), prüft (Größe, SHA-256, Paket,
  Zertifikat, versionCode) und öffnet Androids Installieren-Fenster; Tipp auf die Fassung prüft sofort. **Veröffentlichen:** Lauf „Android-App
  signiert“ mit `veroeffentlichen = ja` – GitHub-Release `v<Fassung>` und Update-Server (`tools/native/update-feed-android.mjs`, Feed
  gegen den Schlüssel im Manifest geprüft, von außen nachgeladen). Eine Fassung nur einmal. Windows ohne Updates.
- Proben: `test-native` 42 grün, Web-Probe 506 grün, Fähnchen im Browser mit gestellter Brücke. **Am Tablet ungeprüft.** 0.9.1 muss Klaus
  einmal von Hand über die vorhandene App installieren; erst ab der nächsten Fassung meldet sich das Fähnchen.
- **Veröffentlicht 19.11.2026 (Klaus' Wort):** Android 0.9.1 (Release `v0.9.1`, Update-Server), Nachweis `docs/VEROEFFENTLICHUNG-0.9.1.md` –
  nicht erneut ausgeben; nächste Fassung 0.9.2 (Code 92). Klaus hat sie am Tablet installiert. **Abschlussbrief:**
  `docs/BRIEF_ABSCHLUSS_2026-11-19_SYMBOL-MAIL-UPDATES-0.9.1.md`.

## Stand (18./19.11.2026, 0.9.0 – Pro-Akte)

- **0.9.0 Private Akte Pro für Android und Windows (Klaus 18.11., Freibrief; PR #60; Brief `docs/BRIEF_ABSCHLUSS_2026-11-18_PRO-AKTE-0.9.0.md`):**
  `android/` (Capacitor) und `windows/` (Tauri + Java-Engine) im selben Repo, Kennung `de.familyprojekt.privateakte`, Pro-Zeichen als Symbol
  und Favicon; Web-Paket `tools/native/web-paket.mjs` (nur Laufzeit-Teile der Klone); Gerätezugriffe byte-gleich aus den Klonen über
  `tools/native/klon-quellen.mjs` (nie abschreiben); Probe `node tools/native/test-native.mjs`. **Kopie an einem zweiten Ort** (Zweiter Ort der
  Familienakte, verschlüsselt, von selbst aktuell; „Exportieren“ › „Kopie einrichten“), Downloads in der App über „Speichern unter“,
  **Private Brain Pro als 1:1-Klon** `klone/privat-brain-pro` im Rahmen der App. Prüf-APK und Windows-Setup als CI-Downloads, nicht signiert,
  nicht veröffentlicht. Offen: Mail nativ, Workflow PDF Pro, mehrere Kopien (Brief). Fassung 0.9.0 gilt auch für die PWA.
- **Signatur vorbereitet (19.11., Brief 0.9.0 Punkt 1; Anleitung `docs/SIGNIERUNG.md`):** `tools/signing/` aus dem Organizer-Klon (Namen
  und Kennung geändert, Freigabe `PA_SIGNING_UNLOCK`, Umgebung `android-production`; „check“ nennt zusätzlich den SHA-1 für Google),
  `signing-identity.yml` (initialize/check, nur von Hand von `main`), `android-signiert.yml` (Release-APK mit der eigenen Signatur als Download,
  nichts veröffentlicht; bei PRs Probe mit Wegwerf-Identität). **Wartet auf Klaus:** Freigabe erzeugen und hinterlegen, „initialize“ laufen
  lassen. Windows bleibt unsigniert (Klaus 19.11.: „erst mal unsigniert lassen“).
  **Erledigt mit Klaus am 19.11.:** Umgebung `android-production` mit `PA_SIGNING_UNLOCK`, Identität angelegt (PR #62 Werkzeug auf `main`,
  PR #63 Identität; Actions darf hier keine PRs anlegen – der Lauf endet darum rot, den PR von Hand anlegen), Freigabe bei Klaus mit `age`
  gesichert, Google-Client „Private Akte Pro Android“ im Projekt `privat-brain-pro` (SHA-1 in `docs/SIGNIERUNG.md`). Erledigt: #60/#61 auf
  `main`, signierte APK gebaut und am Tablet installiert (unten).
- **Mail nativ in der Android-App (19.11., Brief 0.9.0 Punkt 2; Klaus: „weiter mit Mail nativ“):** in der APK läuft Private Brain Pro als
  **App-Seite** statt als Web-Seite: `tools/native/brain-web.mjs` lässt dessen `prepare-web.mjs` unverändert auf einer Kopie des Klons laufen
  (native/*.js, CSP, Texterkennung, Anleitungsfilm; Vorrat `.cache/privat-brain-pro/`), `web-paket.mjs --android` legt das Ergebnis nach
  `klone/privat-brain-pro/` und an die Wurzel, was dessen Java und Seite dort erwarten (`BRAIN_WURZEL`: `*-model(s).json`, `models/`,
  `vendor/pdfjs/`). Java: `klon-quellen.mjs` nimmt das ganze Paket `privatebrain/pro` und `hintergrund` aus dem Pin (78 Dateien gesamt;
  `tresor/` von dort ist byte-gleich mit dem der Familienakte und wird einmal übersetzt). **Die MainActivity der Akte erbt von der
  unveränderten MainActivity des Klons** (ProMailPlugin holt Gmail über genau diese Klasse; sie meldet die 17 Plugins an, beantwortet
  Modell-Adressen, regelt Links, Zurück und Neuaufbau) – die Akte meldet davor nur ihre vier Plugins an. Manifest: die Rechte aus dem
  Manifest von Private Brain Pro außer REQUEST_INSTALL_PACKAGES, sein Hintergrunddienst; Gradle: android-mail/activation 1.6.8,
  play-services-auth 22.0.0. Windows nimmt weiter die Web-Seite. Probe `test-native` 36 grün (lokal mit Node 24 und
  `NODE_USE_ENV_PROXY=1`; der Film kam über `PB_FILM_SOURCE` aus raw.githubusercontent, Pages ist hier gesperrt). Die App-Seite geht im
  Rahmen mit gestelltem Capacitor ohne Fehler auf. **Ungeprüft:** Gradle (kein Android-SDK in der Sitzung, erst die CI), alles am Gerät –
  vor allem, ob Capacitor-Aufrufe aus dem Rahmen ihre Antwort bekommen (Capacitor 8 antwortet über den Rahmen, der fragt). **Gmail** braucht bei
  Google einen OAuth-Client „Android“ für `de.familyprojekt.privateakte` mit dem SHA-1 aus `signing-identity.yml` › check; IMAP mit
  App-Passwort geht ohne. **Grenzen:** Updates von Private Brain Pro sind in der Akte aus (dessen Plugin lehnt fremde Kennungen ab);
  heruntergeladene Modelle (Bildbeschreibung, große Bedeutungssuche) und die Übersetzung hängen an Wurzel-Adressen und sind am Gerät
  ungeprüft; Mail unter Windows (Java-Engine von Private Brain Pro) nicht gebaut.
- **Am Tablet 19.11. (signierte APK 0.9.0, Lauf „Android-App signiert“ #6):** installiert, startet („0.9.0 · Pro“), Private Brain Pro
  läuft als App-Seite im Rahmen – aber „Mail wird geladen …“ blieb stehen, der Briefumschlag öffnete nichts. **Ursache:** Capacitor 8 nimmt
  Plugin-Aufrufe nur aus dem Hauptfenster an (`MessageHandler`: „Plugin execution is allowed in Main Frame only“); aus dem Rahmen gingen sie
  verloren – das gilt für jedes Tool im Rahmen (auch Organizer, Workflow PDF, Kalender). **Abhilfe:** `rahmen/capacitor-rahmen.js` (wie
  `windows/bridge/capacitor-tauri.js`): im Rahmen derselben Adresse nimmt die Seite `window.top.Capacitor`; `web-paket.mjs --android` setzt
  die Zeile als erstes Skript nach `<head>` in `RAHMEN_SEITEN` (nur im Paket; Klon und `rahmen/` im Repo bleiben). Probe stellt Capacitor 8
  nach (Rahmen antwortet nie): ohne Abhilfe rot, mit grün (38).
- **Am Tablet bestätigt (Klaus 19.11., 14:12, APK aus Lauf 44527171833):** Mail-Seite lädt ohne Hängen, Netz-Schalter richtig, Fenster
  „Mailkonto verbinden“ von Android öffnet, **Gmail angemeldet und Mails abgerufen**. **Offen:** Telekom (Passwort für E-Mail-Programme
  unbekannt, Telekom drosselt nach Fehlversuchen; Weg im Brief). **Abschlussbrief und Startauftrag:**
  `docs/BRIEF_ABSCHLUSS_2026-11-19_SIGNATUR-MAIL-NATIV.md`. 0.9.0 ist auf `main` (PR #60–#64) und damit auch als Web-App veröffentlicht.

## Stand davor (18.11.2026, 0.8.1)

- **Hülle:** `index.html`, `app.css`, `app.js` – die Vorschau aus PR #3 (0.1.5), von Hand geschrieben, ohne Bauschritt. Die Programme
  heißen „Tools“. Briefe: **`docs/BRIEF_SITZUNG_2026-11-19_PRO-AKTE-ANDROID-WINDOWS.md` (nächste Sitzung: Pro-Akte für Android und Windows, mit Startauftrag)**; `BRIEF_SITZUNG_2026-11-19_UEBERGABEN-UND-AUFRAEUMEN.md`; Plansitzung Bank/Portemonnaie/BookLedgerPro: `docs/BRIEF_PLANSITZUNG_2026-11-19_BANK-PORTEMONNAIE-BOOKLEDGER.md`. **Zwei Pläne vom 18.11. abends** (zwei Sitzungen): `docs/PLAN_2026-11-18_PORTEMONNAIE-BANK-BOOKLEDGER.md` – Bank als Fach im Portemonnaie, Konto frei anlegen, Verfahren, Monatsdatei, **Bauauftrag (gilt)**; `docs/PLAN_2026-11-18_PORTEMONNAIE-PRIVATE-BRAIN-ABLAGE.md` – Akte = letzte 5 Jahre nach Datum der Unterlage, Ausweise/Urkunden/Verträge immer in der Akte, Private Brain = älter, gemeinsamer Kern verschlüsselt auf SD-Karte erlaubt (noch nicht gebaut); die App bindet an keine Bank; ältere unter `docs/`.
- **Erstes echtes Stück (0.2.0):** Abschnitt „Deine Unterlagen“ auf der Startseite. `src/tresor.ts` reicht an den unveränderten Tresor
  der Familienakte weiter (`klone/familienakte/app/local-vault.ts`: `browserVault`, `saveLocalDocument`, `listLocalDocuments`,
  `readLocalDocumentFile`, `dokumenteAussortieren`); `npm run bau` schreibt daraus `tresor.js` (eingecheckt; `npm run bau:pruefen` in der CI).
  Speicher: Browser-Speicher des Geräts (OPFS, sonst IndexedDB), dasselbe Register wie die Familienakte. Alles andere ist weiter Beispiel.
- **Klaus 17.11.:** die Vorschau allein erfüllt den Zweck nicht; einfach aussehen darf sie, darunter arbeitet die Mechanik der
  Familienakte – nichts davon neu schreiben. Claude entscheidet, wann zusammengeführt wird (kleine geprüfte Stücke gleich auf `main`).
- `tools/klon-nachziehen.mjs` – Klon anlegen/nachziehen und prüfen (`--pruefen`, läuft in der CI `pruefung`).
- `klone/datei-organizer/` – Datei-Organizer @ `c5a27f3` (0.4.21). `klone/workflow-pdf/` – Workflow PDF @ `fe2e20d` (1.1.10).
  `klone/familienakte/` – Familienakte @ `ec258cc` (Fassung 2.28.74 mit der Erkennung „am nächsten Tag“/„um halb drei“).
- **GitHub Pages** veröffentlicht `main` ab der Wurzel, also auch `klone/` (rund 340 MB, seit 0.5.0 mit Workflow PDF). Besser: Pages auf „GitHub Actions“ umstellen
  und nur die App-Dateien ausliefern – braucht einen Klick von Klaus in den Einstellungen des Repos.
- **Als Nächstes (Klaus 18.11.):** die offenen Punkte der Reihe nach (Brief vom 19.11.), dann **Private Brain**, **Portemonnaie**,
  **Familienbüro** (nur aufrufen, eigene App); BookLedgerPro später. Danach Tests mit Klaus (Design, Aufbau, Sinn). Keine zusätzlichen
  Gegenproben, keine Schleifen; was nicht fertig wird, mit einem Brief weitergeben.
- **Offen bei Klaus:** Familienbüro in der App (Vorschau) oder nur aufrufen (unten „Entschieden“); Portemonnaie offen oder gleich im Tresor.
- **Tresor exportieren / importieren (0.3.0, Klaus 17.11.):** Schild-Knopf „Sicherung“. Export = `writeFullFamilyBackup` des Klons mit
  Passwort (mindestens 10 Zeichen, PBKDF2 600.000 Runden) in einen gewählten Ordner, Notfallschlüssel und Notfallblatt; Import =
  `sicherungArt`/`sicherungProben`/`sicherungEinlesen` (Passwort oder Notfallschlüssel; volle Akte wird zusammengeführt, nichts
  überschrieben). Ordnername und Notfallblatt tragen den Namen „Familienakte“ – sie kommen unverändert aus dem Klon, damit die
  Familienakte dieselbe Sicherung lesen kann. Braucht die Ordnerwahl des Browsers (Chrome/Edge); am Handy ungeprüft.
- **0.8.1 Konto herausnehmen; Aufräumen der PRs (Klaus 18.11., Freibrief):** im Stift eines Kontos ein Papierkorb (`pm-konto-weg`, mit Rückfrage) → `T().bank.kontoEntfernen` (archiviert wie `geld.entfernen`; Umsätze und Kontoauszüge bleiben). Umbenennen geht schon über den Stift. **Zwei Sitzungen hatten 0.8.0 gleichzeitig gebaut:** weitergeführt ist Weg A (#56 hier, BookLedgerPro #481, Basic #58); Weg B (#55, BLP #480, Basic #57) geschlossen, sein Format der Monatsdatei (`format:`) liest BookLedgerPro nicht. Aus B nachgetragen: Fächerwahl beim Einlesen der Monatsdatei in BookLedgerPro (#482, Basic #59) und dieses Herausnehmen. Klon `klone/bookledger` bleibt @ `5f7424c` (die zehn Dateien sind in `c597c11` unverändert). Alte Doku-PRs BLP #393/#417, Basic #37 geschlossen (überholt). Probe 506 grün. Am Tablet ungeprüft.
- **0.8.0 Bank im Portemonnaie (Klaus 18.11., Plan `docs/PLAN_2026-11-18_PORTEMONNAIE-BANK-BOOKLEDGER.md` Abschnitte 5/6):** das Portemonnaie hat
  drei Reiter **Bargeld · Bank · Summe** (`pm.fach`, gemerkt `pa_pm_fach`). **Konto** frei angelegt (Bank, Kontoname, IBAN freiwillig – gezeigt und
  weitergegeben nur die letzten vier Stellen, Anfangssaldo, Verfahren von Hand/CSV/CAMT/MT940/PDF/Excel; mehrere Konten, Stift ändert) = Datensatz
  `object` mit Merkmal `bankkonto`; **Umsatz** = `payment` mit Merkmal `bank` (Konto, Richtung, Tag, Gegenseite, `zurKasse`, Doppelten-Schlüssel);
  **Kontoauszug** = Unterlage „Finanzen & Konten“ mit `payment → document „Kontoauszug“` (nur, wenn etwas Neues drin war). `T().bank` in `src/tresor.ts`:
  `lesen` (MT940/CAMT `bankimport.js`; CSV/Excel `bankCsv.js`/`xlsxZeilen.js` mit Spalten-Zuordnung, **am Konto gemerkt**, Windows-1252; PDF über die
  Textebene/Texterkennung der Akte und `leseAuszugText` – als **Vorschlag**, jede Zeile Text und Betrag änderbar, unsichere gelb), `uebernehmen`
  (doppelte nur einmal, „N waren schon da“), `eintragen` (von Hand), `zurKasse`, `bericht` (Kassenbericht aus BookLedgerPro), `monatsdatei`.
  Saldo, der nicht aufgeht, steht rot; übernommen wird nur auf Tipp. **Barabhebung:** am Automaten von selbst „zur Kasse“ (Text wie
  Bargeldauszahlung/Geldautomat/GA; Knopf in der Zeile schaltet um), im Bargeld Haken „vom Konto“; die **Summe** nimmt, was auf beiden Seiten markiert
  ist, aus rein/raus heraus (`pmAbschluss`). **„An BookLedgerPro geben“ = Monatsdatei** `portemonnaie-JJJJ-MM.json` (Fassung 1, `baueMonatsdatei`
  aus dem Klon – dasselbe Format, das BookLedgerPro liest), **„Als Tabelle“** = die CSV wie bisher. Klon `klone/bookledger` @ `5f7424c` (BookLedgerPro
  #481: `bankCsv.js`, `xlsxZeilen.js`, `portemonnaieImport.js` dort neu gebaut, Basic #58 nachgezogen) mit `bankimport.js`, `bankschema.js`,
  `auszugText.js`, `vorschau.js`. PDF-Lesen ist in BookLedgerPro hinter dem Vorschau-Schalter (89 % ganz richtig) – hier darum nur Vorschlag.
  Keine Erklärsätze dazugekommen. **Nicht gebaut:** FinTS, PSD2, Mails der Bank, alte .xls; Umsatz ändern (nur herausnehmen und neu). Probe 502 grün (40 neu: Bank in Handy- und PC-Breite). Am Tablet und mit echten Bankdateien ungeprüft.
- **0.7.7 (Klaus 18.11., Bild vom Tablet):** neben „Alle Kategorien“ (und „Alle Jahre“, „Alle Absender“ …) steht die **Zahl der
  Kategorien**, nicht der Unterlagen (der Hinweis nennt beide); bei „Alle Personen“ in „Akten“ die Zahl der Personen. Die Ordner
  darunter zählen weiter ihre Unterlagen. **Baum:** der Satz „Eine App. In der Mitte die Akte, an den Ästen die Tools.“ und der Link
  „Wo liegt was? ↓“ sind heraus (Klaus: das Bild erklärt sich selbst; „Wo liegt was?“ steht darunter). **Regel:** keine Erklärsätze unter
  Bildern oder Überschriften. Klon Datei-Organizer 0.4.21 nachgezogen (@ `c5a27f3`, dort PR #74, dieselbe Zählung im Baum von „Finden“;
  APK/Windows 0.4.21 erst ab Montag 23.11. – siehe `CLAUDE.md` dort). Probe 460 grün.
- **0.7.6 Unterlagen wie „Finden“ im Datei-Organizer (Klaus 18.11., Bilder vom Tablet):** an jeder Zeile in „Deine Unterlagen“, „Akten“
  und „Eingang“ Auge, Stift, Papierkorb (`echtReihe` in `app.js`), rechts die Archivnummer aus dem Organizer. **Auge** oder Tipp auf die
  Zeile klappt den **Steckbrief** direkt darunter auf (`echtSteckbrief`, `echt.sb`), ein zweiter Tipp schließt ihn: Kurzsatz („Rechnung,
  von …, vom …, für …, über …, Frist …“ aus der Notiz des Organizers), Liegt in, Datei, Art, Bereich, Absender, Betrifft, Akten, Datum,
  Frist (überschritten rot), Betrag, Abgelegt; Knöpfe Vorschau (Auge: PDF Seite 1–3 bzw. das Foto, `echtVorschau`), Teilen (Teilen des
  Geräts, sonst Herunterladen), Stift, Termin dazu, Lesen und darin suchen, Öffnen, Mit Workflow PDF bearbeiten, Aus der Akte nehmen;
  darunter „Erkannter Text“ (`textAuszug`). **Einordnen (Vorschlag umgesetzt):** kein Fenster mehr – der Stift klappt unter der Zeile
  Bereich (auswählen oder neue Kategorie eintippen; `T().bereichSetzen` = `dokumenteBereichSetzen` des Klons), Person, Akten, Absender
  mit Übernehmen/Abbrechen auf. In den Suchtreffern öffnet eine Unterlage weiter das Fenster (`fEcht`). **„Alle Unterlagen“** ist ein
  Knopf zum Einklappen wie „Alle Kategorien“ (`listeKopf`, gemerkt `pa_klapp.eliste`); sind beide zu, werden die Karten niedrig und
  „Fällig“/„Bereiche“ rutschen hoch (`beidezu` in `kartenHoehe`). Der Rollstand der Liste bleibt beim Auf- und Zuklappen (vorher sprang
  sie nach oben). **Datei-Organizer 0.4.20 nachgezogen** (@ `ef33e0c`, dort PR #72): in „Finden“ öffnet das Auge den Steckbrief unter der Zeile
  (zweiter Tipp schließt), die Wurzel heißt „Alle Kategorien“ usw., die Liste rechts klappt ein, beide Karten höchstens fensterhoch. Probe 460 grün. Am Tablet ungeprüft.
- **0.7.5 Kartenhöhe an das Fenster angepasst (Klaus 18.11.: „die rechte Karte höchstens so groß wie die linke, beide höchstens so
  hoch wie der Bildschirm, darin rollen“; dann: „an die Fensterhöhe anpassen, unten ist noch zu viel Platz“):** `kartenHoehe` in `app.js`
  misst nebeneinander, wo die Karten anfangen und was darunter steht („Fällig“, „Bereiche“), und gibt beiden Karten genau die Höhe bis
  zum unteren Fensterrand (mindestens 300 px); der Baum rollt in seiner Karte, rechts rollt nur die Liste, die Überschrift bleibt
  stehen. Untereinander (Handy): Baum höchstens halbe, Liste ganze Fensterhöhe. Neu gerechnet bei jedem Zeichnen, beim Aufklappen und
  bei Größenänderung des Fensters; gilt auch für „Akten“. Probe 440 grün.
- **0.7.4 Empfang aus dem eigenständigen Datei-Organizer (Klaus 18.11.: „Basic soll an die Private Akte übergeben“):** der Organizer
  0.4.19 (Web-App) öffnet `/Private-Akte/?empfang=organizer` im selben Browser; sobald der Tresor offen ist, meldet die Akte dem
  öffnenden Fenster „pa-empfang-bereit“ (alle 0,5 s, höchstens 2 Minuten) und nimmt dasselbe Paket wie aus dem Rahmen an
  („pa-organizer-uebergabe“ → Fenster „Ordner in die Akte legen“, Antwort „pa-organizer-angenommen“; `empfang`, `empfangStarten` in
  `app.js`). Nur Fenster derselben Adresse. Der Organizer im Rahmen der Akte ist unverändert. Klon Datei-Organizer @ `eac6cb9` (0.4.19:
  dazu in APK/Windows „An die Familienakte übergeben“ – Sortierung in den Ordner, Familienakte wählt ihn als Eingangsordner).
  Probe 438 grün (Empfang mit gestelltem Fenster). Über Pages und am Tablet ungeprüft.
- **0.7.3 Zwei Karten wie „Finden“ im Organizer, Akten als Baum mit Pfad, Schnellauswahl, Beispielfamilie (Klaus 18.11., Bilder vom Tablet):**
  (1) **„Deine Unterlagen“** (`echtAbschnitt`, `echtBaum`): links die Karte mit dem Baum (Wurzel „Alle Kategorien“, beim Sortieren nach
  Datum „Alle Jahre“ usw., zusammenklappbar, Baumlinien und Ordnerzeichen wie im Organizer), rechts die Karte mit dem gewählten Ordner
  (Überschrift und Zahl, die Unterlagen) – nicht mehr alles untereinander. Schmal (unter 900 px) untereinander; am großen Monitor breiter
  (`main` 1440 px ab 1500 px, 1680 px ab 1900 px). „Sortieren“ und der Richtungs-Pfeil stehen darüber. (2) **Gleiche Bereiche in
  anderer Schreibweise sind ein Ordner** (`kanonBereich`; Klaus hatte „Haus und Wohnung“ von Hand eingetragen). (3) **Akten**
  (`vAkten`): ebenso zwei Karten – links „Alle Personen“ › Person › ihre Akten (und „ohne Akte“), „Gemeinsam“ (Akten ohne Person),
  „Ohne Akte“; rechts die Unterlagen, darüber der **Pfad** wie im Explorer („Alle Personen › Anna Beispiel › Auto“). Die Reiter je
  Person sind dafür weg; „+ Person“, „+ Neue Akte“ stehen oben. (4) **Beispielfamilie** (Klaus: „erfinde erst einmal Familienmitglieder“):
  Knopf „Beispielfamilie anlegen“ (nur ohne Personen): vier erfundene Personen (Anna, Bernd, Clara, Paul Beispiel) mit Akten, drei
  gemeinsame Akten, die vorhandenen Unterlagen nach Bereich verteilt (nur Verknüpfungen, Quelle „Beispielfamilie“); „Beispielfamilie
  entfernen“ archiviert sie und löst ihre Verknüpfungen, die Unterlagen bleiben (`akten.beispielAnlegen`/`beispielEntfernen`).
  (5) **Bereiche = Schnellauswahl** (Klaus: „ich brauche was vom Arzt, klicke gleich da rein“): ein Tipp öffnet den Ordner im Baum samt
  Unterordnern; die Knöpfe füllen erst eine Reihe, dann die nächste, höchstens drei Reihen, danach seitlich zu schieben
  (`kachelRaster`); Größe der Knöpfe unverändert (Klaus: „nicht größer ziehen“). Probe 437 grün. Am Tablet ungeprüft.
- **0.7.2 Ordnerbaum wie im Datei-Organizer, Richtung, Pfad, Einordnung nachtragen (Klaus 18.11., Bilder vom Tablet):**
  (1) **Ordnerbaum** über „Deine Unterlagen“ jetzt zweistufig wie im Finden des Organizers (`echtBaum`, `echtUnter`): unter einem Bereich
  die Art der Unterlage (Rechnung, Brief, Befund … – kommt seit 0.7.2 als „Art: …“ mit der Übergabe, sonst die Art der Datei), unter einem
  Jahr die Monate (nach dem Kalender), unter Person/Absender/Dateiart der Bereich; Tipp auf eine Gruppe wählt sie und klappt ihre
  Unterordner auf. (2) **Richtung:** Pfeil neben „Sortieren“ (`#echt-richtung`, gemerkt `pa_sort_ab`) dreht Liste und Jahre um.
  (3) **Pfad** an jeder Zeile (`echtPfad`: „Pfad: …“ aus der Übergabe, sonst der Dateiname), gekürzt Anfang … Ende (`kurzPfad`), ganz in
  der Hinweisblase mit der Maus (`data-immer`, auch bei abgeschalteten Tooltips); die Größe steht nur noch bei „Sortieren: Größe“.
  (4) **Einordnung nachtragen (Befund an Klaus' Bildern: 102 Unterlagen blieben unter „Familie & persönliche Dokumente“, weil die
  zweite Übergabe Vorhandenes nur übersprang):** `organizer.uebernehmen` findet vorhandene Unterlagen über die Prüfsumme und setzt
  Bereich, Datum und die Angaben des Organizers (Art, Pfad, Absender, Person …) – einmal am Ende über `akteFuerAbgleich`/
  `akteNachAbgleichSchreiben`; die Meldung sagt es. **Datei-Organizer 0.4.18** (dort PR #68): Pfeil für die Richtung nach Datum im Finden,
  Monate nach dem Kalender, Ladeanzeige bei „An die Private Akte übergeben“. Probe 429 grün, Organizer-Probe 213 grün. Am Tablet ungeprüft.
- **0.7.1 Private Brain, Portemonnaie, Familienbüro (Klaus 18.11., Freibrief; Portemonnaie „gleich im Tresor“, Familienbüro „nur aufrufen“):**
  **Private Brain:** die Stadt öffnet im Rahmen die echte, veröffentlichte Web-App unter ihrer eigenen Adresse (`RAHMEN.brain`,
  `../Privat-Brain-Pro/`), unverändert. Kein Klon: die Web-Seite entsteht dort erst durch `build:web`, ein Klon Datei für Datei liefe
  nicht (und brächte 98 MB). Die Browserfassung holt Mails nur über einen eigenen Mail-Dienst; echte Geräte-Mail gibt es nur in der
  Android-/Windows-App. Dieselbe Adresse (github.io) heißt: derselbe Speicher wie die eigenständige Private-Brain-Web-App.
  **Nicht gebaut:** Mail mit Anlagen → Unterlage (braucht eine Übergabe-Stelle im Repo Privat-Brain-Pro wie `DO_RAHMEN` im Organizer).
  **Portemonnaie** (`T().geld`, `portemonnaie()` in `app.js`): Posten = Datensatz `payment` im Register (Titel, Cent, Richtung, Tag,
  wofür; Merkmal `portemonnaie`), Bon = Unterlage („Einkäufe, Rechnungen & Garantien“) mit `payment → document „Beleg“`; Betrag vom
  Bon gelesen und nur vorgeschlagen (`bonBetrag`). Rechnen: `klone/bookledger` (BookLedgerPro @ `9df9bee`, nur `money.js`,
  `kassenbuch.js`, `LICENSE`; `kassenbericht` mit Anfangsbestand = alles vor dem Monat). `tagesabschluss.js` **nicht** übernommen – es
  hängt an `journal.js` (doppelte Buchführung, Umsatzsteuer) und braucht das Portemonnaie nicht. Monat blättern, „An BookLedgerPro
  geben“ = CSV des Monats, Posten herausnehmen = archiviert. Gelber Knopf oben öffnet das Portemonnaie. Knöpfe im Portemonnaie dezent, hell getönt in seiner Farbe (`.pm-knopf`, Klaus 18.11.: „nicht in Vollton, dem Portemonnaie angepasst“).
  **Familienbüro:** Stadt und Leiste öffnen die eigene App (`../Familienbuero-Pro/`, neues Fenster); das Beispiel-Fenster „Familienbüro“
  ist nur noch über die Beispiele hinter „Finden“ erreichbar. **Workflow PDF:** „PDF ausgeben“ trägt in der Akte die Farben eines
  gewöhnlichen Knopfs (`rahmen/wfpdf-thema.css`, nur Farben). Probe 420 grün. Am Tablet ungeprüft, Private Brain und Familienbüro
  über Pages ungeprüft (die Sitzung erreicht Pages nicht; in der Probe gestellt).
- **0.7.0 Akten, Unterlagen, Dateien (Klaus 18.11. abends, Antworten A–F):** A ja (Datei = Rohmaterial im Organizer, Unterlage = in
  der Akte, Akte = Fach mit Namen, einer Person zugeordnet oder allen), B ja (Personen unter „Akten“, Register der Familienakte), C ja
  (mehrere Akten je Unterlage), D ja, E **echt machen**, F Klaus leert selbst. Gebaut: `T().akten` in `src/tresor.ts` – Person =
  Datensatz `person`, Akte = `case` (Art „Akte“) mit `case → person „betrifft“`; Unterlage → Akte `gehört zu` (confirmLocalContextLink),
  → Person `betrifft` (dokumenteZuordnen), → Absender = `organisation` mit Verknüpfung „Absender“. Lösen über
  `akteFuerAbgleich`/`akteNachAbgleichSchreiben` (der Klon hat sonst nur „Vorgangsbezug lösen“). **Akten** (`vAkten`): Reiter je Person
  („Alle“, Namen, „+ Person“), darunter die Akten mit Zahl, „Alles zu <Person>“ bzw. „Ohne Akte“, „Neue Akte“; eine Akte zeigt ihre
  Unterlagen, „Unterlagen hineinlegen“ (Haken). **Eingang** (`vEingang`) ist echt: Unterlagen ohne Akte und ohne Person; die Zahl steht in
  Leiste/Seitenleiste. **Einordnen** an jeder Unterlage und beim Ablegen (`zuordnenFelder`): Personen-Haken + neue Person, Akten-Haken +
  neue Akte (gehört der ersten gewählten Person), Absender. Person aus der Notiz des Organizers zählt weiter (`echtPersonen`), von Hand
  gesetzt geht vor. **Übergabe aus dem Organizer:** ab Werk nur Unterlagen angehakt (nicht `Angebot/Werbung`, `Foto`, `Unklar`, Gesperrtes;
  „Alle anhaken“), Feld „Akte für alle“. **Startseite:** Bereiche-Kacheln echt (Bereiche mit Unterlagen, Zahl; Tipp zeigt den Bereich im
  Baum), „Zuletzt abgelegt“ (Beispiel) heraus. **Termin dazu** an jeder Unterlage (Frist/Aufgabe des Klons mit Bezug). Beispiel-Kalender
  (`kalender()`), Beispiel-Notiz (`fNotiz`) und „Bearbeiten mit › Kalender“ sind heraus. Gelber Knopf oben: Portemonnaie-Symbol statt
  Kamera (Klaus 18.11.: die Kamera war irreführend). `echtLaden` lässt nur den jüngsten Lauf gelten. Probe 414 grün. Am Tablet ungeprüft.
  **Grenzen:** Akte umbenennen/auflösen und Person ändern/löschen gibt es noch nicht; die Beispiele hinter „Finden“ (Beispiel-Treffer,
  „Bearbeiten mit“) sind noch da.
- **Am Tablet bestätigt (Klaus 18.11. nachmittags, 0.6.2):** die verschiebbare Seitenleiste („Flying Widget“) „funktioniert wunderbar“.
  Darauf: sie bleibt jetzt bis 1400 px Breite stehen (geteilter Bildschirm, Tablet quer), erst am großen Monitor nicht (0.6.3).
- **0.6.5 Navi-Leiste (Klaus 18.11.: „das Flying Widget ist unsere Navigationsleiste“):** am Handy gibt es die untere Leiste
  (Start, Akten, Eingang, Baum) nicht mehr – die Seitenleiste führt, „Eingang“ trägt dort seine Zahl. Am breiten Bildschirm steht sie
  links und klappt mit dem Pfeil oben zu einer schmalen Spalte nur mit Symbolen ein (`navZu`, gemerkt `pa_nav_zu`).
  **Im Datei-Organizer der Akte** (dort 0.4.17, PR #67; als **0.6.6** nachgezogen, Klon @ `edd8987`): die grüne Leiste oben ist einklappbar, am Handy ab Werk zu (die Seitenleiste
  des Organizers führt); der Verlauf hat eine Zeile mit „Alle“, Sortieren, Papierkorb und Rückgängig als Symbol, „Gelernt“ steht nicht
  mehr auf der Seite (läuft im Hintergrund, bleibt erhalten), „Korrekturen“ und „Stichprobe“ sind einklappbar. Die Leiste bleibt grün
  (`rahmen/organizer-thema.css`). Der Organizer ist in Akte und eigenständiger Web-App derselbe Stand, nur die Farben unterscheiden sich.
- **0.6.5 Datei-Organizer 0.4.16 nachgezogen** (@ `5eb1882`, dort PR #66; Klaus 18.11.: „den blauen Container komplett rausnehmen“):
  unten nur eine schmale Zeile mit Family-Projekt, Fassung, Impressum, Datenschutz, Haftungsausschluss, Lizenz, Hilfe; die Rechtsseite
  des Organizers hat neu Haftungsausschluss und Lizenz.
- **0.6.4 Klon der Familienakte nachgezogen** (@ `ec258cc`, dort PR #221): die Notiz erkennt „am nächsten Tag“ (der Tag nach heute)
  und „um halb drei“ (14:30). Probe prüft genau diesen Satz im echten Notiz-Fenster (383 grün).
- **0.6.3 Datei-Organizer 0.4.15 nachgezogen (Klaus 18.11., nach dem Test am Tablet bestellt, gebaut im Repo Datei-Organizer, dort PR #65):**
  „bitte prüfen“ mit „Alle auswählen“/„Alle übernehmen“; Verlauf mit Sortierung und „Aus Verlauf löschen“ (ohne rückgängig zu
  machen – Rückgängig ist ein eigener Knopf, das Gelernte bleibt); „Sortieren“ statt „Sicht“ in Finden; flache Zeilen; eigene
  Seitenleiste (Griff rechts); **Kopf im Rahmen nur noch eine Zeile** – zusammen mit der Leiste der Akte am Handy zwei Zeilen
  (gemessen 43 + 47 px; seit 0.6.6 am Handy nur 43 px, die Leiste des Organizers ist dort ab Werk eingeklappt). Klon @ `f7ecb24`. Probe 381 grün. Am Tablet ungeprüft. Die Seitenleiste im Organizer ist dessen eigene
  (nicht verschiebbar wie die der Akte); in Workflow PDF gibt es noch keine.
  **„Wen es betrifft“ und „Absender“ unter „Sortieren“ (Klaus 18.11.: „ein Ordner für die Familienangehörigen – dasselbe bitte in die
  Privatakte“):** der Baum über „Deine Unterlagen“ gruppiert auch danach (`echtAngabe` in `app.js`); die Angaben kommen aus der
  Notiz, die der Organizer bei der Übergabe schreibt („Absender: … · Person: …“). Unterlagen ohne Übergabe aus dem Organizer stehen
  unter „ohne Angabe“ – von Hand setzen lässt sich die Person in der Akte noch nicht.
  **Klaus' Frage „Akten“ gegen „Deine Unterlagen“ (18.11.):** „Deine Unterlagen“ ist echt (Tresor); „Akten“, die sechs „Bereiche“ der
  Startseite, „Eingang“ und „Zuletzt abgelegt“ sind noch die Beispiele der ersten Vorschau. **Vorschlag dazu, nicht gebaut, wartet auf
  Klaus' Ja je Punkt:** `docs/VORSCHLAG_2026-11-18_AKTEN-UNTERLAGEN-DATEIEN.md` (Datei = Rohmaterial, bleibt draußen; Unterlage = in
  die Akte gelegt; Akte = benanntes Fach, einer Person zugeordnet). Klaus: erst gemeinsam durchgehen, nichts überladen.
- **Am Tablet bestätigt (Klaus 18.11., 12:42, 0.6.0/0.6.1):** Notiz einsprechen mit Datum und Uhrzeit trägt Tag und Uhrzeit ein („funktioniert
  astrein, genau wie ich es wollte“); die Glocke steht rot mit Zahl in der Leiste des Kalenders; „In den Kalender“ zeigt seinen
  verbundenen Google-Kalender – die Verbindung (`familienakte-kalender-v1`) teilt sich die Akte mit der Familienakte unter derselben
  Adresse. Ob Einträge aus der Akte dort wirklich ankommen (Anmeldung, Rückkehr-Adresse), ist damit noch nicht gezeigt.
- **0.6.2 „Deine Unterlagen“ mit Baum, flachen Zeilen und Blättern (Klaus 18.11.: „die Sicht aus dem Finden des Datei-Organizers, mit
  dem einklappbaren Alle-Dateien-Knopf – da sehe ich, wie viele es sind“; „Container viel kleiner, an den Text angepasst“):**
  oben „Alle Unterlagen“ mit der Gesamtzahl (`echtBaum` in `app.js`); ein Tipp klappt die Gruppen mit ihren Zahlen auf, ein Tipp auf
  eine Gruppe zeigt nur sie. Gruppiert wird nach dem, was unter **„Sortieren“** gewählt ist (hieß „Sortiert nach“): Art der Datei
  (neu), Jahr bei „Datum der Unterlage“, sonst der Bereich. Die Liste zeigt je 30 Stück, „Weitere zeigen“ holt mehr (erledigt den
  offenen Punkt „lange Liste bei 100 Stück“). Zeilen dort höchstens 44 px hoch, die Marke „echt“ steht nicht mehr an jeder Zeile.
  Der Text unten auf der Startseite („Vorschau … Gespeichert wird nur …“) ist heraus (Klaus 18.11.).
  Im Kopf „Deine Unterlagen“ steht nur noch die Zahl (am Handy eine Zeile statt zwei). Die Seitenleiste führt jetzt auch zu „Akten“ und
  „Eingang“; ihr Griff sitzt unterhalb der Mitte (64 %), damit er nicht mit der Seitenleiste mancher Handys (Samsung, meist oben
  rechts) zusammenfällt – am Gerät ungeprüft, die Randgeste von Android lässt sich von der Seite aus nicht abstellen.
  **Verschiebbar und selbst verankert (Klaus 18.11., für Linkshänder: „wie ein Flying Widget, das ich selbst fahre“):** den Griff
  lange drücken oder ziehen – er wird rund mit vier Pfeilen, folgt dem Finger und verankert sich beim Loslassen am linken oder rechten
  Rand (Höhe frei) oder **unten** (`leistePos`, gemerkt `pa_leiste`). Unten angedockt liegt der Griff quer, die Knöpfe klappen nach
  oben auf, und die untere Leiste der Akte (Start, Akten, Eingang, Baum) tritt am Handy zurück – die Seitenleiste ersetzt sie dann.
  Die Zahl am „Eingang“ der unteren Leiste ist dann nicht zu sehen (offen).
  **Vorschläge beim Tippen oder Sprechen (Klaus 18.11.: „wie bei den E-Mails von Microsoft – die ersten Buchstaben, und er zeigt
  schon, was es sein könnte“; „nicht, dass wir was zerschießen im Kern“):** ab zwei Zeichen stehen unter dem Suchfeld bis zu sechs
  Unterlagen (`suchVorschlaege`, `#suchvor` in `app.js`): jedes Wort muss ein Wortanfang im Titel, Dateinamen, Bereich, in der Notiz
  oder im gelesenen Text sein (Titel zählt doppelt), dazu die Treffer der Wortsuche des Klons. Nur eine Vorschau der Hülle – „Finden“
  und der Kern (Wortsuche, Bedeutungssuche) sind unverändert; die Bedeutungssuche läuft nicht je Buchstabe mit (zu langsam am Tablet).
  Tipp auf einen Vorschlag öffnet die Unterlage. Gemessen in der Probe: wenige Millisekunden je Eingabe bei rund 35 Unterlagen; mit
  100 und langen Texten am Tablet ungemessen. Nicht gebaut: Vorschläge aus Notizen und Terminen, Tippfehler-Nachsicht.
  **Parallel im Repo Datei-Organizer bestellt (Klaus 18.11., dort 0.4.15, eigener Zweig):** „Alle übernehmen“ bei „bitte prüfen“,
  Verlauf sortieren und Einträge löschen ohne Rückgängig, „Sortieren“ statt „Sicht“, flachere Zeilen, Seitenleiste, Kopf höchstens
  zweizeilig. Kommt über den Klon herein, sobald es dort auf `main` ist.
  Probe 374 grün (Baum, Vorschläge, Seitenleiste: Akten/Eingang, verschieben, unten andocken). Am Tablet ungeprüft.
- **0.6.1 Seitenleiste in der Akte, im Handyformat (Klaus 18.11.: „am Handy auf jeden Fall, weil da die anderen Funktionen
  reingepackt werden können – hochscrollen, runterscrollen“; am Monitor nicht nötig):** Griff am rechten Rand (`seitenleisteZeigen`
  in `app.js`, Maße und Aussehen wie `.seitenleiste` der Familienakte, für die Hülle ohne React geschrieben), nur unter 1000 px
  Breite. Ein Tipp zeigt: nach oben, nach unten, Zurück (wenn es einen Schritt zurück gibt), Startseite, Baum – und darunter, was
  sonst hinter „⋯“ liegt (Importieren, Exportieren, Drucken, Farbpalette, Hilfe). Jeder Tipp klappt sie wieder zu; bei offenem
  Fenster, Menü oder Rahmen tritt sie zurück (im Kalender läuft die Leiste des Klons selbst). „⋯“ oben bleibt vorerst daneben stehen
  (doppelt; ob es weg kann, entscheidet Klaus nach dem Test).
  **Erkennung von Tag und Uhrzeit in der Notiz (Klaus 18.11.: „am nächsten Tag“, „um so und so viel Uhr“):** das Notiz-Fenster des
  Klons füllt Tag und Uhrzeit aus dem Text und klappt bei „erinnere“ den Erinnerungs-Teil auf. Nachgemessen: morgen, übermorgen,
  Wochentag, „24. Dezember“, „3.12.“, „um 9 Uhr“, „8:30 Uhr“, „in 2 Stunden“ stimmen; **„am nächsten Tag“ stand auf heute, „um halb
  drei“ ergab keine Uhrzeit** – behoben in der Familienakte selbst (Repo `meine-familienakte` hereingeholt, PR #221 dort,
  `erinnerungAusText`); **der Klon hier wird nachgezogen, sobald #221 dort zusammengeführt ist** (bis dahin gilt in der Akte noch der alte Stand). Ein Satz nur mit Uhrzeit ohne das Wort „erinnere“ ergibt
  weiter keinen Vorschlag (so in der Familienakte entschieden) – dann „Erinnern lassen“ von Hand anhaken.
  Probe 329 grün (9 neu zur Seitenleiste). Am Tablet ungeprüft.
- **0.6.0 Kalender und Notizen echt (Klaus 18.11., Freibrief; „die richtige Kalenderansicht wie in der Familienakte“):** der violette
  Knopf „Kalender“, die Stadt „Kalender“ im Baum und „Notiz“ öffnen im Rahmen die **Ansichten der Familienakte selbst** – „Mein
  Kalender“ (Monat, Tagesliste, „+ Eintrag“, erledigt, Stift), das Notiz-Fenster (schreiben, sprechen, Foto; Tag und Uhrzeit werden
  aus dem Text erkannt, „Erinnern lassen“ trägt in den Kalender ein), „Notiz bearbeiten“, Löschen, die App-Glocke, „Kalender
  verbinden“. Gespeichert im selben Tresor wie die Unterlagen (Register des Klons: Aufgaben, Fristen, Erinnerungen, Notizen) – also
  auch im Backup und für die Familienakte lesbar.
  **Entschieden – die offene Frage aus dem Brief: Weg B.** Die React-Ansichten des Klons werden gebündelt, nicht nachgebaut
  (nachgesehen: sie hängen nur an `vaultHandle`, `records`, `relations` und an Bausteinen, die esbuild mitnimmt; kein Next, kein
  globaler Zustand). `src/kalender-seite.tsx` ist nur das Gestell (Tresor öffnen, Register lesen, Ansichten hinstellen, Liste
  „Notizen“ aus Bausteinen des Klons); `npm run bau` schreibt `rahmen/kalender/kalender.js` und `kalender.css` (eingecheckt,
  `bau:pruefen` vergleicht). Die Seite `rahmen/kalender/index.html` läuft im Rahmen, damit die Stile der Familienakte gelten, ohne
  die der Hülle zu berühren. Neue Bau-Abhängigkeiten in denselben Fassungen wie im Klon: react, react-dom, lucide-react,
  tailwindcss (+ `@tailwindcss/node`, `@tailwindcss/oxide`).
  **Aussehen (Klaus 18.11. mitten in der Sitzung: Knöpfe rutschten aus der Reihe, zweiter Kreis ums Fragezeichen):** Ursache war die
  Stildatei ohne Tailwind-Grundstil und eine eigene Umgebung. Jetzt: Stildatei mit Tailwind gebaut wie in der Familienakte, die
  Ansichten stehen in derselben Umgebung (`app-shell` › `site-main`). **Regel:** Maße, Lage und
  Form der Knöpfe aus dem Klon nicht verändern und nichts dazubauen; `rahmen/kalender/seite.css` enthält nur Breite und Abstand der Karten.
  **Höhe am Handy (Klaus 18.11.: „die Höhe ist entscheidend … nicht in so monströsen Buttonformen oben“, „du verschenkst eine
  ganze Containerreihe“):** (1) die Bestätigung in der Leiste des Rahmens ist eine flache Zeile, seitlich zu schieben (gilt für alle
  Tools); (2) der Kalender hat **keine eigene Kopfreihe** – der Erinnerungs-Knopf des Klons sitzt im Kopf der Karte „Notizen“
  (wie der Glocken-Schalter im Kopf von „Mein Kalender“); (3) die läutende Erinnerung im Kalender ist eine schmale Zeile, Text seitlich
  zu schieben, Zähler im Knopf des Klons („OK (2)“); in der Hülle steht stattdessen das Glockenfeld. Das sind die einzigen Stellen, an denen
  `rahmen/kalender/seite.css` Maße des Klons anfasst – auf Klaus' Wort. 
  **Glocke und Glockenfeld (Klaus 18.11., zuletzt entschieden, mit Bild vom Benachrichtigungsfeld seines Tablets – ersetzt alles
  Frühere zur Anzeige der Glocke):** in der Kopfleiste der Akte und in der Leiste jedes Rahmens steht nur das Glockensymbol, ohne
  Text (`glockeKnopf`, Klasse `geist`: durchsichtig, die Fläche erscheint erst beim Darauf-Gehen oder Drücken – „wie die Leiste unten
  am Galaxy Tab“). **Rot** = etwas ist fällig (heute oder überfällig; `istFaellig`), mit der **Zahl** der fälligen; **grün** =
  Einträge gespeichert; **grau** = keine. Ein Tipp klappt das **Glockenfeld** auf (`glockenFeld`, über `menue`): alle offenen
  Einträge untereinander, fällige rot markiert; ein Tipp auf die Zeile öffnet den Kalender an dem Tag, der kleine Pfeil klappt sie
  auf (ganzer Text, darunter „Öffnen“ und „Erledigt“ als Wörter – `T().kalender.erledigen`, derselbe Schritt wie ✓ im Kalender); unten „Kalender öffnen“ und „Neue Notiz“. Nichts schiebt sich von
  selbst über die Seite: läutet die App-Glocke des Klons (unsichtbarer Rahmen `#glocke`, liefert Ton und die Meldung des Geräts),
  wackelt das Symbol kurz. **Klaus 18.11. abends: so bleibt es** – keine Zahl ohne Glocke, keine feste Leiste unten, die übrigen
  Knöpfe oben bleiben wie sie sind (aus den Notizen gestrichen). Nicht gebaut: „Zurückstellen“ je Eintrag; die Zeile der läutenden Erinnerung
  aus dem Klon ist in der Hülle nicht mehr zu sehen (im Kalender selbst erscheint sie weiter, dort schlank gemacht).
  **Seitenleiste (Klaus 18.11.: „übernimm die aus der Familienakte, prüf, wo die ist und was die kann“):** `app/seitenleiste.tsx` im
  Klon – Griff am rechten Rand, wandert beim Rollen mit; ein Tipp zeigt: alle auf-/zuklappen, nach oben, nach unten, Zurück,
  Startseite, Seite wählen, Hilfe. Läuft unverändert im Kalender; Zurück schließt den Kalender, Startseite geht zur Startseite der
  Akte, „Seite wählen“ zum Baum, Hilfe zur Hilfe der Akte (`pa-kalender-geh`). Sie lässt sich nicht verschieben (auch im Klon nicht).
  In der Hülle selbst seit 0.6.1 (siehe dort); in Datei-Organizer und Workflow PDF im Rahmen nicht.
  **Farben (Klaus 18.11.: „nach demselben Muster“ wie Datei-Organizer und Workflow PDF):** `rahmen/kalender-thema.css` – nur Farben,
  der Kalender ist violett wie sein Tool. Gilt als Muster für jedes weitere Tool (eine Farbdatei je Tool, letztes Stylesheet).
  **Kalender verbinden (Klaus 18.11.: „die Technik mit übernehmen, da sind die Anmeldungen für Google, Microsoft, T-Mobile drin“):**
  Karte „Kalender verbinden“, Anmeldung und Abgleich unverändert aus dem Klon (`kalender-karte.tsx`, `kalender-anbieter.ts`,
  `kalender-abgleich.ts`; dieselben öffentlichen Client-Kennungen `lib/kalender-konten.ts`). Im Klon gibt es Google, Microsoft,
  Gerätekalender (nur Android-App) und Kalenderdatei (.ics) – **einen eigenen Anbieter Telekom/T-Mobile gibt es dort nicht**.
  **Braucht Klaus:** die Anmeldung kehrt auf `https://lausiklauskn-png.github.io/Private-Akte/rahmen/kalender/` zurück; diese
  Adresse muss bei Google (OAuth-Client „Webanwendung“ › autorisierte Weiterleitungs-URIs) und Microsoft (Entra › App „Familienakte“ ›
  Authentifizierung › Single-Page-Anwendung) eingetragen sein, sonst lehnen beide ab (Anleitung im Klon: `docs/KALENDER-EINRICHTUNG.md`).
  Der Zugang lebt nur im Speicher der Seite: nach dem Schließen des Kalenders neu anmelden. Die gewählte Verbindung
  (`familienakte-kalender-v1` im Browser) teilt sich die Akte mit einer Familienakte unter derselben Adresse. **Nicht geprüft**
  (die Sitzung erreicht Google und Microsoft nicht) – geprüft ist nur, dass die Karte beide anbietet.
  **Hülle:** „Fällig“ auf der Startseite ist echt (`T().kalender.termine()` in `src/tresor.ts`, dieselbe Auswahl wie „Mein Kalender“;
  Tipp öffnet den Kalender an dem Tag), die Zahl am Baum auch. **Glocke:** dieselbe Seite läuft unsichtbar mit (`#glocke`,
  `?nur=glocke`) – solange die Akte offen ist (Anzeige: siehe „Glocke als Symbol“); bei geschlossener App läutet nichts (das kann nur
  die Android-App der Familienakte). Sie startet erst, wenn die Akte den Tresor geöffnet hat (zwei Fenster zugleich stören die
  Schreibprobe des Klons – in der Probe gesehen). **Akte leeren** hat einen vierten Haken „Termine und Notizen“
  (`kalender.leeren`: Löschen des Klons, dann sein Papierkorb). **Baum:** die Hinweistexte sind heraus (kleiner Auftrag aus dem Brief).
  **Eigene Entscheidungen (Freibrief):** Weg B; Notizen als schlichte Liste unter dem Kalender statt eines Tagebuchs; der Knopf heißt
  in der Akte „Notiz“, Fenster und Knopf des Klons „Erinnerung“ (Text des Klons); gleich 0.6.0; Akte leeren nimmt Termine und Notizen
  mit (eigener Haken). **Grenzen:** die Beispiel-Unterlagen führen über „Bearbeiten mit › Kalender“ noch zum alten Beispiel-Kalender
  (`kalender()`, `fNotiz` in `app.js` sind sonst nicht mehr erreichbar); Termin zu einer **echten** Unterlage anlegen geht noch nicht
  (der Klon kann es: `references`); Notizen stehen nicht in der Suche; Papierkorb für Gelöschtes hat keine Oberfläche.
  Probe 320 grün (Notiz mit „morgen um 9 Uhr“ → Liste „Notizen“ und Punkt am Tag im Kalender; Eintrag von Hand; „Fällig“ mit
  heute/morgen; Glocke grau/grün/rot mit Zahl, läutet 15 Min. vorher; Glockenfeld: aufklappen, öffnen, abhaken; Seitenleiste;
  flache Leisten; Leeren). **Am Tablet ungeprüft**, ebenso
  Sprechen (kein Mikrofon in der Probe), Foto zur Notiz und die Anmeldung bei Google/Microsoft.
- **0.5.6 Workflow PDF hat eine eigene Stadt im Baum (Klaus 18.11.: der Datei-Organizer hat eine, das Scannen war im Baum nicht zu
  finden; „der Baum erklärt, wo die Apps sind und wie ich sie direkt ansteuere“):** Schild „Workflow PDF“ bei den Kränen oben
  (`STAEDTE`, `id:'pdf'`); ein Tipp öffnet die **Hauptseite** von Workflow PDF im Rahmen, nicht die Kamera (die bleibt der rote Knopf).
  Steht auch in „Wo liegt was?“ und in der Leiste der Tools. Probe 260 grün. Am Tablet ungeprüft.
  **Entschieden (Klaus 18.11.):** die gelernten Regeln kommen **nicht** an die Oberfläche (keine Liste, kein „vergessen“) – das ist
  Sache des Kerns; ein Nutzer versteht „Regeln“ nicht. Wie der Kern Korrekturen gegen das Training abwägt, entscheidet Claude.
- **0.5.5 Das Gelernte im Backup (Klaus 18.11.: „lass uns das gleich ins Backup mit übernehmen“):** „Backup erstellen“ schreibt neben
  die Vollsicherung des Klons die Datei `Gelerntes.json` in den Ordner „Privatakte_Backup_…“: die gelernten Regeln des Datei-Organizers
  in der Akte („Absender → Bereich“ mit Stimmen, aus `PrivateAkteOrganizer1`) und die eigenen Kategorien, mit dem Passwort des Backups
  verschlüsselt (AES-GCM, PBKDF2 600.000 Runden; `gelerntesSchreiben`/`gelerntesEinlesen` in `src/tresor.ts`). „Backup einlesen“ fügt
  hinzu, was hier fehlt; eine Regel, die es hier schon gibt, bleibt wie sie ist (nichts wird überschrieben, Stimmen werden nicht
  zusammengezählt). Das Fenster nach dem Backup und die Meldung nach dem Einlesen nennen die Zahlen. **Grenzen:** mit dem
  Notfallschlüssel statt des Passworts lässt sich das Gelernte nicht einlesen (die Akte sagt es); die Familienakte liest die Datei
  nicht; gesichert ist nur das Gelernte des Organizers **in der Privaten Akte**, nicht das der eigenständigen Apps Datei-Organizer
  Pro/Basic (eigener Speicher, dort gibt es kein Backup des Gelernten – offen). Probe 254 grün (4 neu). Am Tablet ungeprüft.
- **0.5.4 Das Gelernte bleibt (Klaus 18.11.: „auf gar keinen Fall … das ist der Kern, das Eigentliche“):** „Akte leeren“ nimmt im
  Datei-Organizer nur noch die Liste der Dateien, den Verlauf, den gemerkten Ordner und ein angefangenes Einlesen weg
  (`organizerListeLeeren` in `app.js`); die gelernten Regeln werden zurückgeschrieben, eigene Kategorien und die übrigen Merker
  nicht angefasst – wie „Organizer leeren“ im Organizer selbst. 0.5.3 löschte dort die ganze Datenbank samt Gelerntem; die Angabe
  dazu unten ist überholt. Probe 249 grün. Siehe „Feste Regeln“.
- **0.5.3 Akte leeren (Klaus 18.11.: „Backup anlegen, beiseite räumen, Akte komplett leeren – mit den Nebenprogrammen“; am Tablet
  bestätigt mit 0.5.1: eingeklappte Abschnitte, Sortierung, der Scan steht oben):** „Exportieren“ › „Akte leeren …“ (`fLeeren`).
  Drei Haken, alle gesetzt: Unterlagen in der Akte (`tresor.leeren`: erst `dokumenteAussortieren`, dann `dokumenteEndgueltigLoeschen`
  des Klons – auch früher Herausgenommenes; dazu die Merker der Suche `PrivateAkteSuche1`/`PrivateAkteText1`), Bibliothek von
  Workflow PDF (`PrivateAkteWFPDF1`, `pa_wfpdf_*`), Liste im Datei-Organizer (`PrivateAkteOrganizer1`, `pa_do…` – **damit auch das
  dort Gelernte und eigene Kategorien**, anders als „Organizer leeren“ im Organizer selbst). Das Fenster nennt das letzte Backup
  oder warnt, dass es keines gibt; geleert wird erst, wenn das Wort „leeren“ eingetippt ist. Kein Zurück ohne Backup. Die Beispiele
  der Vorschau, das Sprachmodell und der Offline-Vorrat bleiben. Probe 248 grün (3 neu). Am Tablet ungeprüft.
- **0.5.2 „Teilen“ in Workflow PDF fragt, wohin (Klaus 18.11.: Teilen ging nur an die Akte – E-Mail, BookLedgerPro und andere
  Programme waren versperrt):** die Brücke zeigt ein kleines Fenster „Wohin damit?“ – „In die Private Akte legen“, „An ein anderes
  Programm teilen“ (das Teilen-Fenster des Geräts, der Tipp auf den Knopf ist der nötige frische Tipp), „Abbrechen“
  (`wohin` in `rahmen/wfpdf-bruecke.js`). Der Scan über den roten Knopf geht weiter ohne Frage in die Akte. Probe 242 grün
  (Teilen des Geräts ist dort nicht vorhanden – geprüft ist, dass Abbrechen und „anderes Programm“ nichts in die Akte legen).
  **Am Tablet ungeprüft**, vor allem ob Android das Teilen-Fenster aus dem Rahmen heraus öffnet. Klaus' Frage nach „Modul 25“:
  in den Repos dieser Sitzung ist Modul 25 die Maske zum Pseudonymisieren (`25_pseudonym.js`), kein Teilen-Baustein – nicht weiter nachgesehen.
- **0.5.1 nach Klaus' erstem Test am Tablet (18.11. vormittags, 0.5.0 über Pages: Organizer im Rahmen, Übergabe von 98 Dateien und
  Scan über den roten Knopf liefen):** (1) **Fehler behoben:** bei der Übergabe standen alle Dateien auf „Familie & persönliche
  Dokumente“ und wurden so abgelegt. Zwei Ursachen: die Übernahme des Klons nimmt nur Pfade ohne Schrägstrich (der Testordner und
  jeder Ordner mit Unterordnern fiel durch) – `ausStapel` schreibt den Pfad jetzt für Index und Liste flach (∕ statt /), angezeigt
  wird der echte Pfad; und ohne Vorschlag stand im Auswahlfeld der erste Bereich statt „Sonstiges“. Die Probe hatte das in 0.5.0
  nicht gemerkt (sie zählte nur „nicht Sonstiges“); sie siebt jetzt ganz durch und verlangt mindestens fünf verschiedene Bereiche.
  **Klaus' 98 Testdateien liegen noch falsch unter „Familie & persönliche Dokumente“** (erfundene Dateien; einzeln herausnehmen
  oder Browserdaten leeren – ein Sammel-Löschen gibt es nicht). (2) **Startseite (Klaus: „scrollen bis zum geht nicht mehr“):**
  „Deine Unterlagen“, „Fällig“ und „Zuletzt abgelegt“ sind Knöpfe zum Aufklappen, ab Werk zu, gemerkt (`klappTeil`, `pa_klapp`);
  die Bereiche stehen in einer Zeile zum seitlichen Schieben. (3) **Sortierung von „Deine Unterlagen“** (Klaus: der neue Scan war
  nicht zu finden): zuletzt abgelegt (ab Werk), Datum der Unterlage, Name, Größe, Bereich (`echtSortiert`, gemerkt `pa_sort`).
  (4) **Bestätigung im Rahmen:** nach „PDF erstellen“ lag der Scan schon in der Akte, aber es war nichts zu sehen (die Meldung der
  Akte lag unter dem Rahmen) – jetzt steht sie 12 s grün in der Leiste des Rahmens (`rahmenMelden`), mit „Zurück mit ‹ Akte“.
  Probe 240 grün (6 neu). **Offen aus dem Test:** im Editor von Workflow PDF leuchtet nach dem Scan „PDF ausgeben“ – das führt
  weg von der Akte (Klaus hätte es gedrückt); der Abschnitt „Eingang“ ist weiter Beispiel, echt Abgelegtes erscheint dort nicht;
  „Deine Unterlagen“ aufgeklappt ist bei 100 Stück weiter eine lange Liste (kein Gruppieren nach Bereich, kein Blättern).
- **0.5.0 Klone im Rahmen: Datei-Organizer und Workflow PDF laufen in der Privaten Akte (Klaus 17.11. abends, Generalvollmacht
  für diese Sitzung; Vorbild: Workflow PDF in der Familienakte).** Der grüne Knopf „Dateien hineingeben“ (und „Datei-Organizer“
  im Baum) öffnet den echten Datei-Organizer, der rote Knopf „PDF scannen“ den Scanner von Workflow PDF, „Workflow PDF öffnen“
  (Familienbüro › Workflow PDF) das ganze Programm; an einer PDF- oder Bild-Unterlage steht „Mit Workflow PDF bearbeiten“.
  **Bauweise:** die Klone bleiben byte-gleich. Je Klon eine erzeugte Startseite unter `rahmen/<Pfad im Klon>/index.html`
  (`tools/rahmen-bauen.mjs`, in `npm run bau` und `bau:pruefen`): Brücke der Akte als erstes Skript, `<base>` auf den Klon,
  Farbdatei als letztes Stylesheet; bei Workflow PDF ohne Worker-Anmeldung und ohne Mycel-Knoten (wie in der Familienakte).
  Die Brücke stellt die Adresse der Seite ohne Neuladen auf `klone/<Pfad>/~rahmen` um – der Klon sucht einen Teil seiner Dateien
  über `location.href` (Scanner, Texterkennung, Prüfkern); `<base>` allein gab 404, die Umstellung allein auch (der Browser lädt
  vorab). Die Seite liegt darum spiegelbildlich zum Klon, damit `<base>` vorher und nachher auf denselben Ordner zeigt.
  **Brücken** (`rahmen/organizer-bruecke.js`, `rahmen/wfpdf-bruecke.js`): eigener Speicher (nachgesehen im Organizer: Datenbank
  `DateiOrganizer1` → `PrivateAkteOrganizer1`, Merker `do-…`/`do_…`/`datei-organizer-…` → `pa_…`; Workflow PDF: `WorkflohPDF1` →
  `PrivateAkteWFPDF1`, `wfpdf_*` → `pa_wfpdf_*`), kein eigener Service Worker, nur eigene Vorräte sichtbar. Lädt im Rahmen doch
  einmal die Startseite eines Klons ohne Brücke (Neuladen, Link), leitet der Worker der Akte um und das Rahmen-Fenster lädt neu.
  **Übergabe Organizer → Akte:** Seite „Familienakte“ im Organizer, Karte „An die Private Akte übergeben“ (Stelle im Repo
  Datei-Organizer gebaut: `src/rahmen.ts`, `window.DO_RAHMEN`, PR #64 dort) – Index und Originale kommen als Nachricht, die Akte
  zeigt das Fenster von 0.4.8 über dem Rahmen (`organizer.ausStapel` in `src/tresor.ts`, `fOrdner`); auch Dateien aus Unterordnern.
  **Workflow PDF → Akte:** „Teilen“ im Klon legt die Datei in die Akte (Bereich „Sonstiges“, Text vorher gelesen), ein Scan über
  den roten Knopf geht nach „PDF erstellen“ von selbst hinein. **Akte → Workflow PDF:** die Unterlage wird als Kopie in die
  Bibliothek des Klons gelegt und geöffnet; das Ergebnis kommt über „Teilen“ als **neue** Unterlage zurück (ersetzt nichts).
  **Farben:** `rahmen/organizer-thema.css` (Blau des Organizers → Grün seines Tools), `rahmen/wfpdf-thema.css` (Rot des Tools;
  Installieren, ⟳, Mycel-Leiste ausgeblendet). Das Rahmen-Fenster hat einen eigenen Ort (`#rahmenort`), „‹ Akte“ oder Zurück schließt.
  Der Worker legt die Klon-Dateien beim Gebrauch in den Vorrat (Filme nicht).
  **Eigene Entscheidungen der Sitzung (Vollmacht):** (1) eigener Klon von Workflow PDF auf dem neuesten Stand statt des Klons in
  der Familienakte – der trägt deren Brücke und ist drei Wochen älter; kostet 35 MB. (2) Startseiten unter `rahmen/` statt einer
  Kopie der Klone (die Familienakte kopiert; hier wären es 110 MB doppelt). (3) Übergabe-Stelle im Organizer gebaut statt über
  die Brücke in sein Inneres zu greifen; ohne Rahmen ändert sich dort nichts. (4) Die Beispiel-Fenster „Datei-Organizer“ und
  „Neuer Scan“ sind nicht mehr über Knöpfe erreichbar (Code bleibt für die Probe). (5) Aus Workflow PDF Abgelegtes kommt ohne
  Rückfrage nach „Sonstiges“. (6) Gleich 0.5.0, kein Zwischenstand 0.4.9 auf `main`.
  **Grenzen / nicht gebaut:** die Farbpalette der Akte wirkt nicht in den Klonen (die Brücken nehmen `?a=&b=` schon an);
  der Organizer nennt im Fuß und in der Hilfe weiter die Familienakte (Text des Klons); Scan-PDFs liest der Organizer weiter
  nur auf 2 Seiten, die Lage der Zeilen steht nicht im Index (beides im Repo Datei-Organizer offen); kein Bereich-Vorschlag für
  Abgelegtes aus Workflow PDF; Discovery-Filme des Organizers laufen nur mit Netz. Probe 234 grün (22 neu: beide Klone im Rahmen,
  eigener Speicher, kein Worker, Testordner einlesen → Übergabe → zwei Dateien in der Akte, Teilen aus Workflow PDF, Unterlage
  aus der Akte im Editor; dazu von Hand: Neuladen im Rahmen kommt mit Brücke wieder). **Am Tablet, mit echter Kamera, mit einem
  echten Ordner und über GitHub Pages ungeprüft.**
- **0.4.8 Ordner aus dem Datei-Organizer übernehmen (Klaus 17.11.: große Mengen werden im Datei-Organizer gelesen, sortiert und
  angelernt – dort bleibt das Nacharbeiten; einzelne Stücke direkt in der Akte; ein Sortier-Kern):** „Importieren“ › „Ordner in
  die Akte legen“. `organizer` in `src/tresor.ts`: Ordner wählen, `organizer-index.json` lesen – Einordnung über die unveränderte
  `lib/organizer-uebernahme.ts` des Klons (Bereich, Art, Hinweis, Doppelte, Gesperrtes; eigene Bereiche nur „von dir“/„gelernt“),
  dazu hier aus demselben Index **Datum** und der dort **gelesene Text** (wird `textAuszug`, die Akte liest dann nicht noch einmal;
  fehlt er, liest sie selbst). Fenster mit Haken und Bereich je Datei, Doppeltes bleibt im Ordner, Gesperrtes mit Warnung; ohne Index
  ein einfacher Stapel nach „Sonstiges“. Nur Dateien direkt im Ordner; schon Vorhandenes zählt als „waren schon da“.
  **Befund im Klon @ `bcd48a4`:** der Index trägt je Datei Steckbrief, `text` (bis 20.000 Zeichen, Haken „Erkannten Text mitgeben“)
  und `abschnitte`; Scan-PDFs liest der Organizer nur auf den ersten **2 Seiten** (`SCAN_SEITEN`, reicht zum Sortieren, nicht für die
  Suche im ganzen Scan); die Lage der Zeilen steht nicht im Index. **Nicht gebaut (Stand 0.4.8; seit 0.5.0 ist der Organizer im Rahmen da):** Absender/Frist/Betrag stehen nur in der
  Notiz; Bereich-Vorschlag aus dem Sortier-Kern beim einzelnen Ablegen. Probe mit gestelltem Ordner grün (216); mit einem echten
  Ordner aus dem Organizer und am Tablet ungeprüft.
- **0.4.7 Leser in der Akte (Schritt 2; Klaus 17.11.):** Tipp auf einen Treffer mit Seitenzahl öffnet das PDF im Fenster auf
  dieser Seite (`fLeser` in `app.js`, pdf.js des Klons über `T().pdf`), die Inhaltswörter der Frage gelb markiert (Lage aus der
  Textebene, Breite nach Zeichenzahl geschätzt). Suchfeld für Wörter in dieser Unterlage, „‹ Fund“/„Fund ›“ springt zwischen den
  Seiten mit Fundstellen (Seiten mit allen Wörtern, sonst mit einem), Blättern mit ‹ ›. In der Karte einer PDF-Unterlage:
  „Lesen und darin suchen“, daneben weiter „Im Browser öffnen“. **Grenzen:** nur PDFs; ohne Textebene (Scan) wird nur
  geblättert, nichts markiert („nur mit Textebene“) – Klaus' Gedanke, den erkannten Text über das Bild zu legen, ist nicht gebaut;
  kein Zoom, eine Seite zur Zeit. An Klaus' Heft hier gesehen (Seite 4, „Essig“/„Marmor“ markiert); am Tablet ungeprüft.
- **0.4.6 Fundstelle am Treffer (Klaus 17.11.: „So will ich es haben“, Schritt 1 von 2):** am Tablet bestätigt (0.4.4): „Essig auf
  Marmor“ findet das Bonusheft als „im Text gefunden“, Inhalt gelesen bei 3 von 3, 50 Abschnitte in wenigen Minuten gerechnet.
  Neu: unter dem Treffer steht der Ausschnitt, in dem es gefunden wurde, mit der Seite („Seite 4 · … Kein Essig auf Marmor …“) –
  bei Wort-Treffern im Inhalt die Stelle, an der die Wörter am engsten stehen (`engsteStelle`, `ausschnitt` in `src/tresor.ts`),
  bei „dem Sinn nach“ die Mitte des nächsten Abschnitts (ungefähr; ein Abschnitt hat 1600 Zeichen). Die Seite wird über die
  Textebene je Seite gesucht (`seitenVon`, `seiteFinden`; nur PDFs mit Textebene, sonst keine Seitenzahl). An Klaus' Heft hier
  geprüft (gestellter Rechner). **Schritt 2, noch nicht gebaut:** PDF-Leser in der Akte – Tipp öffnet die Seite, Wörter markiert,
  Suchfeld mit weiter/zurück. Klaus' Gedanke für Scans: den erkannten Text über das Original legen und ein-/ausblenden (wie im
  Familienbüro); Tesseract liefert die Lage der Zeilen, im Klon gibt es das Seitenbild mit Kästen (`lib/pdf-kaesten.ts`).
- **0.4.5 (Klaus gab sein Heft `Bonus_3_Fuenfzig_Hausrezepte.pdf` zum Nachsehen; die Datei liegt nicht im Repo):** an der Datei liegt
  es nicht – Textebene, 48 Seiten, 36.000 Zeichen in 0,3 s gelesen, 26 Abschnitte; mit gestelltem Rechner findet „Essig auf Marmor“
  das Heft als „im Text gefunden“. Klaus' Bild mit 0.4.4 (21:44): „Bedeutung wird gerechnet: Abschnitt 29 von 50“ – die PDFs werden am Tablet gelesen, die
  Wartezeit ist das Rechnen der Abschnitte (einmalig, danach gemerkt); wie lange 50 Abschnitte dauern, ist nicht gemessen. Vorsorge: die Texterkennung gilt nach 90 s je Bild als
  gescheitert und hält die Suche nicht mehr auf (in der Sitzung nicht erneut versucht).
- **0.4.4 (Klaus 17.11.: seine PDFs haben nicht unbedingt eine Textebene; am Tablet stand lange nur „läuft noch …“):** Scan-PDFs
  werden ganz erkannt (bis 60 Seiten statt 5). Solange gelesen oder gerechnet wird, steht dabei, was geschieht
  („Texterkennung: <Datei>, Seite 3 von 30“, „Bedeutung wird gerechnet: Abschnitt 12 von 80“; `bedeutung.lage()`, alle 0,7 s
  abgefragt). Kein Abbruch-Knopf. Dauer je Seite am Tablet ungemessen; ein Scan-PDF ist in der Probe nicht dabei.
- **0.4.3 Text beim Ablegen lesen, Texterkennung für Fotos und Scans (Klaus 17.11.: „Das machen wir“):** `src/text-lesen.ts` –
  PDF: Textebene (bis 60 Seiten); fehlt sie, die ersten 5 Seiten als Bild; Foto (PNG/JPG/WebP): Texterkennung. Tesseract mit
  deutschem Sprachpaket unverändert aus dem Klon (`klone/familienakte/public/apps/workflow-pdf/vendor/tesseract`, Einstellungen wie
  `app/wfpdf-kern.ts`; dessen Lader hängt an den Pfaden der Familienakte, darum eigener kleiner Lader). Der Text geht als
  `textAuszug` in `saveLocalDocument` des Klons (höchstens 20.000 Zeichen) – damit findet die **Wortsuche** den Inhalt auch ohne
  Bedeutungssuche. Gelesen wird **vor** dem Ablegen (Knopf zeigt „Text wird gelesen …“), weil der Klon keinen Weg hat, den Auszug
  nachträglich zu setzen; klappt das Lesen nicht, wird trotzdem abgelegt. **Schon Abgelegtes:** bekommt keinen Auszug; mit
  eingeschalteter Bedeutungssuche liest `readMeaningCorpus` Fotos und Scans einmal über die Texterkennung (gemerkt in der
  Browser-Datenbank `PrivateAkteText1`, Schlüssel Name und Größe) und PDFs über die Textebene. Unter den Treffern steht
  „Inhalt gelesen bei x von y Unterlagen“ (`bedeutung.gelesen()`), damit zu sehen ist, ob gelesen wurde. Der Worker legt die
  Texterkennung (rund 5,5 MB) erst beim Gebrauch in den Vorrat. **Offen:** Klaus am Tablet: „Essig auf Marmor“ fand das Bonusheft
  nicht – unklar, ob dort schon 0.4.2 lief; die Sitzung erreicht Pages nicht und konnte nicht nachsehen, ob `klone/…/pdfjs` dort
  ausgeliefert wird. Später (Klaus): Kamera oben über Workflow PDF. Probe: Foto mit gedrucktem Text wird erkannt und über die
  Wortsuche gefunden (208 grün); echte Belegfotos und Dauer am Tablet ungeprüft.
- **0.4.2 PDFs werden gelesen (Klaus 17.11. am Tablet: Wörter aus dem Inhalt der Bonushefte fanden nichts):** `src/pdf-ersatz.ts`
  lädt jetzt die PDF-Bibliothek des Klons (`klone/familienakte/public/vendor/pdfjs`, auch im Offline-Vorrat) statt abzubrechen; das
  Lesen selbst ist `readMeaningCorpus` des Klons (Textebene, höchstens 60 Seiten; Scans ohne Textebene liefern nichts, OCR nicht
  gebaut). `bedeutung.suchen` meldet je Unterlage `imText` (alle Inhaltswörter der Frage stehen in einem Abschnitt); solche Treffer
  stehen oben unter „Deine Unterlagen“ mit der Marke „im Text gefunden“. **Grenzen:** der Inhalt wird nur gelesen, wenn die
  Bedeutungssuche eingeschaltet ist (Modell geladen) – ohne sie weiter nur Titel, Bereich, Notiz; ein gespeicherter Textauszug beim
  Ablegen ist nicht gebaut. Das erste „Finden“ nach dem Update rechnet alle PDF-Abschnitte ohne Ladebalken (danach gemerkt).
  Probe mit einem gestellten PDF grün; an Klaus' PDFs (7 MB) am Tablet ungeprüft.
- **Inhaltsvektor / Mycel in Sage (Klaus 17.11.: „mach dich schlau“; nur gelesen):** `docs/MEILENSTEIN_VON_DER_HUELLE_ZUM_INHALT.md`,
  `docs/components/03_embedding.md` (`embedContentVector`), `02_spore.md` (`regenerateOwnSpore`, `embeddingVersion`). Das ist **ein**
  Vektor je App für die öffentliche Visitenkarte im Netz (Schwerpunkt aus bis zu 32 Schnipseln, neu gerechnet wenn der Inhalt wächst)
  – er dient dem Finden von Apps untereinander, nicht der Suche in den eigenen Unterlagen. Für Tresore legt Sage fest: **kein
  Inhalts-Sampling**, die Karte ist öffentlich. Die Suche im Rezeptbuch ist `queryLocal` über die einzelnen Einträge – das hat die
  Private Akte seit 0.4.0. Klaus' Idee (pseudonymisieren, großes Sprachmodell, wieder einpflegen): ein Sprachmodell liefert keine
  passenden Vektoren, wohl aber Text (Stichwörter, Kurzfassung, Fragen), den das Gerät selbst einbettet – nicht gebaut, nicht entschieden.
- **0.4.1 nach Klaus' Bildern vom Tablet (17.11., 0.4.0 mit echtem Modell, drei eigene Unterlagen):** (1) Fremdes kam „dem Sinn
  nach“ auf 0,11 und 0,16 (dieselbe Notiz bei „September Gehaltsabrechnung“ und „Zählerstand Nebenkostenabrechnung“) – untere
  Grenze jetzt **0,2** statt 0,1. Ein wirklich passender Sinn-Treffer war auf den Bildern nicht dabei; die Grenze „mindestens halb so
  nah wie das Beste“ ist darum **weiter geschätzt**, ebenso offen, ob 0,2 bei größerem Bestand Passendes abschneidet (bei drei
  Unterlagen trägt der Mittelwert wenig). (2) Rückfall „nicht alle Wörter passen“: „Dokumente für eine Auslandsreise“ zeigte alle
  Unterlagen, „was brauche ich …“ die Waschmaschine. Einzeln gesucht wird jetzt nur, was Inhalt trägt (`teilWoerter` in
  `src/tresor.ts`: ohne Füllwörter und ohne Bereichswörter des Klons wie „Dokumente“, „Brief“); bei den Beispielen Füllwörter in `SYN`.
  Probe 202 grün; am Gerät ungeprüft.
- **0.4.0 Suche nach Sage-Protokol umgestellt (Klaus 17.11.: „Mache das“):** `klone/sage-protokol/src/modules/04_match.js` @ `4e62f90`
  (MIT, mit `LICENSE`; Baustein statt App, darum `klon-nachziehen.mjs … --nur datei,datei` – Pin und `--pruefen` wie bei den anderen
  Klonen). In `src/tresor.ts` (`bedeutung`): Lesen und Teilen in Abschnitte weiter über den Klon der Familienakte (`readMeaningCorpus`,
  `meaningSections`), Rechnen über deren Rechen-Worker; **nicht mehr benutzt:** deren `buildMeaningIndex`/`searchMeaningIndex`.
  Gerechnete Abschnitte liegen in der eigenen Browser-Datenbank `PrivateAkteSuche1` (Schlüssel = Fingerabdruck aus Modell-Stand und
  Text; nur Vektoren, kein Text). Finden: Sage `queryLocal(…, {hybrid:true})` (BM25 + Vektor, Reciprocal Rank Fusion; die Frage holt
  Sage über `window.SbkimEmbedding.embedQuery`, das hier der Rechner der Familienakte bedient), dazu der **zentrierte Cosinus** mit
  dem Mittelwert des eigenen Bestands (ab drei Abschnitten). Anzeige: Wort-Treffer oben wie bisher; „Passt vielleicht dem Sinn nach“
  zeigt die zentrierte Nähe als Zahl (0 = fremd), gezeigt ab 0,1 und mindestens halb so nah wie das Beste, höchstens fünf – beide
  Grenzen geschätzt. Die Schwelle von 0.3.9 auf dem rohen Wert ist weg. **Nicht gebaut:** mehrere Formulierungen (`queryLocalMulti`,
  braucht eine Synonym-Karte), KI-Richter. **Geprüft** nur mit gestelltem Rechner, der den hohen Boden nachahmt (Probe: passende
  Unterlage vorn, Fremdes höchstens halb so nah bei rohem Wert über 0,8); mit dem echten Modell am Gerät ungeprüft.
- **Bedeutungssuche verbessern – Befund aus Sage-Protokol (Klaus 17.11.: „prüf nach, ob wir den Kern übernehmen können“; nur gelesen,
  nichts gebaut):** Sage hat genau das am Tablet Gesehene gemessen und gelöst. Quellen dort: `docs/LEHRE-EMBEDDING-MATCH-KALIBRIERUNG.md`
  (zuerst lesen), `docs/components/04_match.md` (Bau 04.C/F/G/H), `docs/components/22_such_widget.md` (Abschnitt Vorfilter),
  `docs/HYBRID-MATCH-EINBAU.md`, Code `src/modules/04_match.js` (MIT, eine Datei, `window.SbkimMatch`).
  (1) **Ursache:** der rohe Cosinus von multilingual-e5-small hat einen hohen Boden – unverwandte deutsche Texte liegen im Mittel bei
  rund 0,82 (Spanne 0,77–0,85). Eine feste Schwelle auf dem rohen Wert trennt nicht; der Wert ist eine **Rangfolge, kein Urteil**.
  (2) **Zentrierter Cosinus:** Mittelwert-Vektor abziehen, neu normieren – dann liegt Unverwandtes um 0 und nur Verwandtes klar
  darüber. Für freien Text nimmt Sage den Mittelwert aus dem **eigenen wachsenden Bestand** (ab 3 Texten), nicht eine feste Konstante.
  (3) **Hybrid:** BM25 (Wörter) und Vektor über Reciprocal Rank Fusion verschmelzen (`queryLocal` mit `hybrid:true`) – ein genauer
  Wort-Treffer steht oben, auch wenn sein Vektor-Wert niedrig ist; am Tablet dort bestätigt. (4) **Mehrere Formulierungen** einer
  Frage über eine Synonym-Karte, Listen verschmelzen (`queryLocalMulti`). (5) Kontext-Vorspann je Schnipsel wurde gemessen und
  **verworfen**. (6) Schnipsel einzeln vergleichen statt zu einem Vektor mitteln trennt besser als Mitteln.
  **Vorschlag für hier (nicht gebaut):** `04_match.js` als Klon mit Pin hereinholen; das Rechnen der Vektoren bleibt beim Klon der
  Familienakte (über `window.SbkimEmbedding.embedQuery` anschließen), der Korpus kommt aus dem Index. Die Schwelle von 0.3.9
  (roh ≥ 0,84) ist nach dieser Lehre der falsche Hebel und fällt dann weg. Offen: Sage vergleicht je Eintrag einen Vektor, der Klon
  der Familienakte führt Abschnitte je Unterlage in einer eigenen Datenbank – der Anschluss braucht die Vektoren von dort.
- **0.3.9 nach dem ersten echten Lauf am Tablet (Klaus 17.11.: Modell geladen, Bedeutungssuche rechnet):** (1) die Schwelle 0,80
  ließ alle Unterlagen als „dem Sinn nach“ durch – jetzt Nähe ≥ 0,84 und höchstens 0,04 unter dem besten, höchstens fünf; weiter
  geschätzt. (2) Was die Wörter treffen, steht oben (deine Unterlagen, dann Beispiele); „Passt vielleicht dem Sinn nach“ ist ein
  eigener Abschnitt ganz unten, nach Nähe sortiert, mit der Zahl an der Zeile („dem Sinn nach · 8,5“ = Nähe mal zehn, wie Klaus sie
  aus der Familienakte kennt) – daran sieht man auch, ob Wort- oder Bedeutungssuche gefunden hat. (3) Passt ein Wort nicht
  („Gehaltsabrechnung September“), wird gezeigt, was die meisten Wörter trifft, mit dem Hinweis „nicht alle Wörter passen“ –
  bei den Beispielen (`suche`) und bei den echten Unterlagen (`echtSuche`, Wort für Wort über die Suche des Klons).
  (4) Mikrofon: lief nach „Finden“ unsichtbar weiter (Klaus am Tablet) – jetzt endet das Diktat bei „Finden“, bei jedem
  Neuzeichnen der Ansicht und wenn die App in den Hintergrund geht. Am Tablet bestätigt: das Mikrofon selbst nimmt auf.
- **0.3.7 Bedeutungssuche hinter „Finden“ und Zurück (Klaus 17.11.):** kein eigener Knopf. Nach jedem „Finden“ steht unter der
  Suchleiste „Auch nach Bedeutung suchen? … (rund 140 MB) · Ja / Nein“, solange das Sprachmodell nicht geladen ist. **Nein** blendet
  die Zeile bis zum nächsten „Finden“ aus (kein „nicht mehr fragen“; später in den Einstellungen wieder einschaltbar – Einstellungen
  gibt es noch nicht). **Ja** lädt mit Ladebalken (Bytes), prüft, liest die Unterlagen und sucht; danach zeigt „Finden“ erst die
  Wort-Treffer und hängt an, was nur dem Sinn nach passt (Marke „dem Sinn nach“). Alles aus dem Klon über `src/tresor.ts`
  (`bedeutung`): `browser-modelle.ts`, `private-meaning-runtime.ts`, `-index.ts`, `-corpus.ts`; der Worker liegt byte-gleich unter
  `native/familienakte-meaning-worker.js` (`npm run bau` kopiert, `bau:pruefen` vergleicht). Kleinste Stufe multilingual-e5-small;
  Quellen: family-projekt.de, sonst Hugging Face; Bibliothek jsDelivr, sonst unpkg. **Grenzen:** mit echtem Modell nie gelaufen
  (die Sitzung erreicht die Quellen nicht; in der Familienakte laut deren Notizen ebenfalls nie echt geladen) – nur Ablauf, Fehlerweg
  und Anzeige mit gestelltem Modell geprüft. Die Schwelle für „dem Sinn nach“ (Nähe ≥ 0,80 und höchstens 0,05 unter dem besten) ist
  geschätzt. PDFs werden noch nicht gelesen (`src/pdf-ersatz.ts` ersetzt beim Bau den React-Import des Klons), sie zählen mit Titel,
  Bereich, Notiz. Die Größe „rund 140 MB“ ist geschätzt (Pins nennen sie für die kleine Stufe nicht). Die Datenschutzerklärung nennt
  das Laden von fremden Servern noch nicht (Klaus: zum Schluss).
  0.3.8: der Ladebalken nennt, von welchem Server gerade geladen wird (Klaus: erst der eigene Server, sonst Hugging Face – so steht
  es in den Pins; die Bibliothek kommt von jsDelivr, nicht vom eigenen Server). Am Tablet bestätigt (0.3.7): das Laden läuft an.
  **Zurück:** Android-/Browser-/Maus-Zurück geht in der App einen Schritt zurück (Fenster, Menü, Suche, Bereich, Ansicht); am Anfang
  bleibt die App offen und sagt es, erst ein zweites Zurück binnen 2,5 s verlässt sie (`zur…` am Ende von `app.js`). Nicht am Gerät.
- **0.3.6 Suche, erster Schritt (Klaus 17.11.: eine Suchleiste, Mikrofon, X, nichts Zusätzliches hinter „Finden“):** das Suchfeld hat
  ein **X** (löscht Eingabe und Treffer) und ein **Mikrofon** (Diktat des Klons, `lib/browser-dictation.ts`; noch einmal tippen
  beendet und sucht; nur wo der Browser Spracherkennung hat). „Finden“ sucht jetzt in den echten Unterlagen mit der Wortsuche des
  Klons (`lib/family-search.ts`, `family-search-text.ts`: Alltagswörter, Monate, Daten, UND) – Treffer „Deine Unterlagen“ oben,
  Beispiele darunter. Gesucht wird in Titel, Dateiname, Bereich, Notiz; **nicht im Inhalt der Datei** (beim Ablegen wird hier noch
  kein Text gelesen). Brücke: `suchen`, `diktat` in `src/tresor.ts`. Mikrofon nicht am Gerät geprüft (Probe hat kein Mikrofon).
  **Zweiter Schritt, noch nicht gebaut: Bedeutungssuche** hinter demselben „Finden“, ohne eigenen Knopf (Klaus). Dafür aus dem
  Klon: `app/browser-modelle.ts` (Laden mit Fortschritt in Bytes, Prüfsummen), `private-meaning-runtime.ts`, `-index.ts`,
  `-corpus.ts`, Worker `public/native/familienakte-meaning-worker.js`, Pins `meaning-models.json`. Zu klären: das Modell muss
  einmal geladen werden (kleinste Stufe multilingual-e5-small, dazu rund 20 MB Bibliothek; Größe der kleinen Stufe steht nicht in
  den Pins) – das braucht einmal Klaus' Ja im Suchfeld samt Ladebalken; Quelle zuerst family-projekt.de, sonst Hugging Face.
- **0.3.5 Backup-Ordner heißt „Privatakte_Backup_<Datum>_<Uhrzeit>“ (Klaus 17.11.: von der Familienakte unterscheidbar; Ortszeit):**
  `src/tresor.ts` legt diesen Ordner am gewählten Ort an und lässt den Klon hineinschreiben – darin liegt unverändert
  „Familienakte_Vollsicherung_…“, damit die Familienakte dasselbe Backup lesen kann (dort den Ordner „Privatakte_Backup_…“ wählen).
  Einlesen: Backup-Ordner selbst oder der Ordner darüber (jüngstes „Privatakte_Backup_…“); ältere Backups ohne den äußeren Ordner
  gehen weiter. Das Notfallblatt heißt nach dem äußeren Ordner. Am Tablet bestätigt (0.3.4): Importieren/Exportieren klappt.
- **0.3.4 Importieren / Exportieren wie im Rezeptbuch (Klaus 17.11.; ersetzt die Wörter von 0.3.3 und den Schild-Knopf):**
  Klaus: „Datei hineinlegen“ unter „Was möchtest du finden?“ irritiert (hineinlegen ist nicht finden, und wohin?), „Tresor
  exportieren“ sagt nicht, dass es ein Backup ist. Jetzt oben rechts zwei Strich-Knöpfe: **Importieren** (grüner Pfeil nach unten;
  Fenster mit „Datei in die Akte legen“ und „Backup einlesen“) und **Exportieren** (roter Pfeil nach oben; Fenster „Sichern &
  Exportieren“ mit „Backup erstellen“). Der Knopf „Datei hineinlegen“ auf der Startseite und der Schild-Knopf sind weg; der grüne
  runde Knopf „Dateien hineingeben“ bleibt der Datei-Organizer (Klaus: das ist logisch). An den Knöpfen steht nicht mehr „Tresor“,
  sondern „Akte“ (was in der App liegt) und „Backup“ (die Kopie als Ordner); „Tresor“ nur noch in „Wo liegt was?“. Am Handy liegen
  beide hinter „⋯“ (oben in der Liste). Das Datei-Feld `#echt-datei` steht jetzt in `index.html`. Nicht am Gerät.
- **0.3.3 (Klaus am Tablet: „Tresor exportieren“ war beim ersten Mal irreführend – für ihn entsteht der Tresor erst mit dem Ordner):**
  solange von diesem Browser aus noch nie exportiert wurde, heißt es im Fenster „Tresor sichern“: „Noch kein Ordner angelegt“,
  Knöpfe „Tresor als Ordner anlegen“ und „Vorhandenen Tresor importieren“, Hinweis, dass der Ordner eine Sicherung ist. Danach
  wie bisher „Tresor exportieren/importieren“ (Klaus: dann stimmt es). Offen: Tresor wirklich in einem gewählten Ordner führen
  (kann der Klon, „Ordner wählen“), und nach „Datei hineinlegen“ sagen, wo die Datei liegt.
- **0.3.2 (Klaus: der Browser zeigt trotz Hard Reload die alte Fassung):** der Worker fragt App-Dateien jetzt beim Server nach
  (`cache:'no-cache'`, Pages hält sie sonst 10 Minuten), `sw.js` wird nie aus dem Zwischenspeicher geprüft (`updateViaCache:'none'`,
  beim Start und beim Zurückkommen), die Fassungsmarke im Kopf ist ein Knopf: Tipp sieht nach und lädt neu; liegt eine neue Fassung
  bereit, steht dort „Neue Fassung · antippen“ (kein Neuladen von selbst, damit keine Eingabe verloren geht). `?v=` steht in
  `index.html` dreimal. Nicht am Gerät; wirkt erst, wenn 0.3.2 einmal geladen ist.
- **0.3.1 (Klaus am Tablet: Export gemacht, Ordner nicht wiedergefunden):** das Fenster „Tresor sichern“ nennt, wann und in welchen
  Ordner zuletzt exportiert wurde (Merker im Browser; der Browser gibt nur den Namen des gewählten Ordners her, keinen Pfad).
  „Haus und Wohnung“ = „Haus & Wohnung“ (`bereichKern`). Am Tablet bestätigt: Ablegen, eigene Bereiche, Ordnerwahl beim Export.
- **Oberfläche (Klaus 17.11.):** Knöpfe, Suchfeld, Zeilen und Felder flacher; Textfelder wachsen mit dem Text; Startseite ohne Erklärsatz
  und ohne Beispiel-Suchen, Überschrift „Was möchtest du finden?“ nur in der breiten Ansicht.
- **Bereiche (Klaus 17.11.):** die 18 festen der Familienakte, dazu eigene – wie dort ist ein eigener Bereich ein frei eingetragener
  Name an der Unterlage (`category`), er entsteht mit dem Ablegen; andere Schreibweise = derselbe Bereich (`echtBereich` in `app.js`).
  Noch offen: eigene Kategorien aus dem Datei-Organizer kommen erst mit der Übernahme des Index (`lib/organizer-uebernahme.ts` im Klon)
  herein; die sechs Kacheln „Bereiche“ der Startseite sind weiter Beispiele.
- **Als Nächstes (Klaus 17.11.):** Die Suche soll eine Bedeutungssuche werden (Embedding-Modell wird geladen, dafür ein Ladebalken) –
  aus der Familienakte übernehmen (`app/private-meaning-*.ts`, `app/browser-modelle.ts`), nicht neu schreiben. Danach der Eingang
  (Text lesen, Bereich/Absender/Frist vorschlagen) aus dem Klon.
- Probe: `python3 -m http.server 8765` im Repo-Ordner, dann `node tests/probe.cjs` (Ordner `p/` am Aufrufort anlegen).

## Feste Regeln

- **Ein Arbeitsplatz, zwei Fragen (Klaus 03.12.2026):** der Nutzer wählt nur den Speicher; Arbeitsplatz = `Family_Projekt_de/` (Pro-Tresor), Backup in
  einem festen Ordner auf einem **anderen** Datenträger (`Private-Akte-Backup/`), nie in den Arbeitsplatz. Einlesen ergänzt nur, gleiche Kennung = derselbe
  Eintrag (Kalender: die jüngere Änderung zählt). Eine Ordnerfreigabe nur zurückgeben, wenn kein Teil der App den Ordner benutzt. Erklärungen hinter ⓘ.

- **Bedeutungssuche – Merkregel für alle Apps (Klaus 17.11.: „merkt euch das“):** vor jedem Bau an einer Bedeutungssuche
  `docs/LEHRE-EMBEDDING-MATCH-KALIBRIERUNG.md` im Repo Sage-Protokol lesen. Der rohe Cosinus von multilingual-e5-small liegt auch bei
  fremden deutschen Texten um 0,82 – er ist eine Rangfolge, kein Urteil; **nie eine feste Schwelle auf den rohen Wert setzen.**
  Stattdessen der Baustein aus Sage (`src/modules/04_match.js`, als Klon mit Pin): Wörter und Bedeutung verschmelzen (BM25 + Vektor,
  RRF), Mittelwert des eigenen Bestands abziehen (zentrierter Cosinus), Abschnitte einzeln vergleichen statt mitteln. Dieselbe Regel
  steht in der `CLAUDE.md` der Familienakte.

- **`docs/ANPASSUNGEN-GEGENUEBER-FAMILIENAKTE.md` still mitführen** (Klaus 17.11.): eine Arbeitsdatei im Hintergrund wie diese hier. Bei jedem
  Schritt von selbst ergänzen, was beim Ausprobieren auffällt und was hier anders gemacht wird als in der Familienakte – ohne Klaus
  jedes Mal darauf hinzuweisen. Vorlage für die spätere Überarbeitung der Familienakte. Klaus geht die App Schritt für Schritt durch.

- **Das Gelernte wird nie gelöscht (Klaus 18.11.2026):** was ein Sortier- oder Suchkern aus Korrekturen gelernt hat (gelernte Regeln,
  eigene Kategorien, künftig Entsprechendes in der Akte und den anderen Tools), ist fester Bestand. Kein „Leeren“, kein Aufräumen
  und kein Umbau darf es entfernen – geleert werden nur Dateien, Listen und Verläufe. Der Kern wächst; er wird nicht wegrationiert.

- **Einfach halten (Klaus 18.11.2026):** wenig Text auf der Oberfläche. Keine Erklärsätze unter Bildern, Überschriften oder dem Baum (Klaus 18.11.: „als wenn ich zu blöd wäre, das selber zu verstehen“). Erklärungen nur hinter einem Fragezeichen oder Knopf, und
  dann so, dass ein normaler Nutzer sie versteht. Was nur Technik ist (Regeln des Kerns, Speicher, Fassungen der Klone), bleibt im
  Hintergrund – in `CLAUDE.md`, nicht in der App. Der Baum ist das Vorbild: wenige Punkte, antippbar, erklärt die App.

- **Ansichten aus einem Klon: nichts umgestalten (Klaus 18.11.2026):** Maße, Lage und Form von Knöpfen und Feldern bleiben wie im
  Original, nichts kommt dazu (kein zweiter Rahmen, kein verschobener Knopf). Dafür die Stile so bauen wie das Original und dieselbe
  Umgebung geben. Angepasst werden **nur die Farben**, je Tool in einer eigenen Farbdatei (`rahmen/<tool>-thema.css`), alle nach
  demselben Muster.

- **Klone nie von Hand ändern.** Verbesserungen entstehen im Quell-Repo und kommen nur über
  `node tools/klon-nachziehen.mjs <name> --quelle <pfad> [--stand <ref>]` herein. Beim Hinzufügen `git add -f klone/` nehmen
  (die Klone bringen eigene `.gitignore` mit) und danach `--pruefen`.
- Der Sortier-Kern bleibt **eine** Fassung: die aus dem Datei-Organizer.
- Keine echten Dokumente, keine personenbezogenen Daten, keine Schlüssel oder Passwörter im Repo. Das Repo ist öffentlich.
- Sichtbare Änderungen: eine Vorschau ist nicht nötig, und auf Klaus' Ja wird nicht gewartet – weiterbauen (Klaus 03.12.2026: „Nicht auf mein Ja warten,
  einfach weiterbauen“; ersetzt „erst als Vorschau zeigen, Klaus sagt Ja“). **Veröffentlichen ohne Klaus' Wort** (Klaus 03.12.2026: „Auch veröffentlichen,
  ohne mein Wort … ich kann das nur dann nachprüfen“): wenn die Proben grün sind, zusammenführen und veröffentlichen (Android, Windows, Web),
  Nachweis schreiben; Klaus prüft danach am Gerät. Eine Fassung nur einmal ausgeben.
- **Bei Kleinigkeiten nicht nachfragen** (Klaus 30.12.2026: „Frag nicht mehr nach bei solchen Kleinigkeiten. Das, was nun so gemacht werden muss, brauchst du nicht mehr nachfragen.“; Anlass: eine neue Schrift in der Liste unter „Lizenz“). Was ohnehin sein muss, machen und kurz sagen.
- Forschungseinträge gehören nur nach KimHub.
