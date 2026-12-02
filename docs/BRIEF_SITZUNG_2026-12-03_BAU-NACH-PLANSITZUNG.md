# Brief für die Bausitzung ab 02./03.12.2026 – alles aus der Plansitzung bauen (Private Akte + Familienakte)

**Für Claude, die nächste Sitzung. Bitte ganz lesen, bevor du anfängst.**

## Dein Auftrag in einem Satz

Arbeite die Liste unten **der Reihe nach** ab, selbstständig und ohne Rückfrage, bis alles gebaut, geprüft und auf `main` ist – Klaus hat
dafür einen **Freibrief** gegeben (02.12.2026: „sie soll durcharbeiten bis morgen … Fragen selbstständig beantworten … der Reihe nach
abarbeiten“). Fast alle Fragen sind schon beantwortet; sie stehen in den Plan-Dateien. Was dort offen ist, entscheidest du selbst nach
Logik und Einfachheit und schreibst die Entscheidung in die Plan-Datei („Claude entschieden, Freibrief 02.12.“).

## ⚠ Zwei Sitzungen, zwei Repos (Klaus 02.12. spät)

Diese Sitzung arbeitet **nur im Repo Private-Akte**. Die Familienakte hat ihre eigene Sitzung mit eigenem Brief
(`Meine-Familienakte/docs/BRIEF_SITZUNG_2026-12-03_FAMILIENAKTE-VEREINFACHEN.md`, Zweig `claude/privatakte-calendar-improvements-zvsxqb`, PR #286).
Hier im Repo Meine-Familienakte **nichts ändern**. Punkt 10 unten (Familienakte vereinfachen) und der Kalender P15b–e gehören der anderen Sitzung.
Was die Familienakte baut, kommt hier nur über den Klon herein (`tools/klon-nachziehen.mjs familienakte …`), **erst wenn es dort auf `main` ist**
(Kalender-Ansichten, Tagebuch-Reiter des Fensters). Klaus' Linie: **die Private Akte ist das Vorbild**, nicht die Familienakte.

**Erledigt am 02.12. spät:** PR #152 und Datei-Organizer PR #126 sind auf `main`; Klon `datei-organizer` steht auf `d37e179` (P13 und P18 in der Akte).

## ⚠ Stand vor dem Start (Abgleich 02.12. spät mit der Abend-Sitzung, PR #152 – zuerst lesen)

Die Abend-Sitzung (Zweig `claude/privatakte-calendar-improvements-zvsxqb`, **PR #152**) hat einen großen Teil dieser Liste schon gebaut und
geprüft; `main` (mit #149) ist dort hineingeführt, ohne Konflikt. PR #152 und #126 sind schon zusammengeführt (siehe oben). Nur noch das Offene unten bauen.
Einzelheiten: `docs/BRIEF_ABSCHLUSS_2026-12-02_PLANSITZUNG-ABEND-AKTENSCHRANK-KALENDER.md` und `docs/PLAN_2026-12-02_RUECKMELDUNG.md`
(Punkte 15–20, „Stand am Ende der Sitzung“).

| Punkt hier | Stand in #152 |
|---|---|
| 1 Spracheingabe | **offen** (über #149 auf `main`: Android ohne Fenster). Es fehlen Mikrofonwahl, Weg „Windows“, Zeile im Co-Piloten, Prüfung je Tool, BookLedger Pro. Klon `familienakte` steht in #152 schon auf `fa5c607`. |
| 2 Gesundheit verdeckt / frei | **erledigt** (Knopf `ges-schalter`, keine Rückfrage; Proben angepasst) |
| 3 Tagebuch | teilweise: „Tagebucheintrag …“ kommt mit dem Klon; **offen:** `onTagebuch` anschließen, Liste „Tagebuch“, Buch-Zeichen (gehört zu 4) |
| 4 Kalender-Seite (P7) | **offen** – Vorschau `docs/vorschau/kalender-kaesten-2026-12-02.html` (Freibrief: bauen) |
| 5 Wo liegt was? (P6) | **erledigt** (Strich-Symbole aus der Leiste; Familienbüro-/Brain-/PDF-Logo als eigene Strichgrafik noch nicht – kleiner Nachtrag) |
| 6 Auto-Backup / Backup (P1/P11) | **erledigt** bis auf: Frage beim Schließen unter **Windows**; Warnung erkennt den Tresor-Ordner am Namen (`Family_Projekt`), nicht an `tresorordner.json` |
| 7 E-Mails | „E-Mails“ → Posteingang, „E-Mail schreiben“ → Schreibfenster (über `#mail`) **erledigt**; „n neu“ im Hintergrund und der Fehler in der Familienakte **offen** |
| 8 Datei-Organizer (P13) | **erledigt** (Datei-Organizer #126 auf `main`, Klon `d37e179`) |
| 9 Leiste oben selbst einrichten | **offen** |
| 10 Familienakte vereinfachen | **andere Sitzung** (Brief im Repo Meine-Familienakte) |
| — Kalender-Ansichten (P15b–e) | **andere Sitzung** (Familienakte PR #286); hier danach nur Klon nachziehen und „Alle im Kalender ansehen“ prüfen |
| Neu in #152 (P15a–P20) | Termine rollen, Kästen/Blöcke/Bereiche ziehen und sortieren, Zuordnung oben + Menü, Logo → Start, Seitenleiste enger – **erledigt** |

## ⚠ Abweichungen zur Familienakte 2.28.94 (Abgleich 02.12. spät, Plan „Familienakte vereinfachen“ gegen die Akte gehalten)

Gleiches Verhalten, aber nicht derselbe Code oder noch nicht fertig – beim jeweiligen Punkt mit erledigen:
- **Backup (zu 6):** der Fortschritt kommt schon aus dem Klon (`src/tresor.ts` → `writeFullFamilyBackup({fortschritt})`). Warnung und abgebrochenes
  Backup sind aber **eigener Code** der Hülle: `ordnerPruefen` prüft nur den Ordnernamen (`/family[ _-]?projekt/i`, `app.js` ~1609) – ein umbenannter
  Tresor-Ordner rutscht durch; Abbruch über eigenen Merker `pa_backup_laeuft` (`app.js` ~1420/1675). Umstellen auf die Bausteine des Klons
  `istProTresorOrdner(ordner)` (prüft `tresorordner.json`) und `backupLaeuftMerken`/`backupAbgebrochen` (`klone/familienakte/app/local-vault.ts` ~3222),
  damit beide Apps einen Kern haben. Den Merker `pa_backup_laeuft` einmal beim Start mit auswerten (alte Läufe nicht verlieren).
  Umgekehrt hat die Akte schon P11 (Pille nur rot bei Änderung, „Nein, heute nicht“, Frage beim Schließen, „Auto-Backup“) – das fehlt der Familienakte.
- **Gesundheit (zu 2):** in `copilot.js` (~279) steht noch `freigabe: titel => fragePerson(„… gehört zu Gesundheit. Darf … lesen?“)`; `src/ki.ts`
  ruft `freigabe` nicht mehr auf (nur noch im Typ, Z. ~249). Toter Rest – beide Stellen entfernen, Probe `tests/copilot.cjs` muss grün bleiben.
  Hinweis: der Schalter nutzt den Schlüssel des Klons `familienakte-ki-gesundheit-v1`; unter github.io teilen sich die Web-Apps Akte und Familienakte
  damit dieselbe Wahl (gewollt: eine Wahl), in den Geräte-Apps nicht.
- **Tagebuch (zu 3):** `tagebuchAusText` steckt schon in `rahmen/kalender/kalender.js` – „Tagebucheintrag …“ gesprochen schaltet das Fenster der Akte
  nach dem Code bereits in den Tagebuch-Modus (5 Stimmungen) und speichert als Tagebuch. Es fehlt nur `onTagebuch` an `NotizKnopf`
  (`src/kalender-seite.tsx` ~61) für den Reiter, dazu Liste „Tagebuch“ und Buch-Zeichen (mit 4).
- **Gerätesynchronisation:** in der Akte nicht vorhanden (gewollt, später ein Knopf) – keine Vorlage für die Lücke der Familienakte.
- **Einrichten-Leiste:** Vorlage für die Familienakte ist `einrichtenLeiste`/`einrSchritte` (`app.js` ~1520–1560); die Pillen springen aber noch ins
  Sammelfenster (zu 6: direkt ans Ziel).
- **Kopfleiste (zu 9):** nur das Ziehen auf der Startseite ist gebaut (`data-zieh-gruppe`, `app.js` ~2132) – als Unterbau nutzen.

## Freibrief – was du darfst

- **Repos selbst in die Sitzung holen**, wenn du sie brauchst (`add_repo`): z. B. `Datei-Organizer`, `Familienbuero-Pro` (Logo, Spracheingabe-Vorlage),
  `privat-brain-pro`, `BookLedgerPro`. Nicht fragen, einfach holen.
- **Offene Fragen selbst beantworten** – im Sinne von Klaus' Linie (unten). Jede eigene Entscheidung kurz in der Plan-Datei festhalten.
- **Zusammenführen auf `main`**: jedes fertige, geprüfte Stück (CI grün) selbst zusammenführen, je Stück ein PR (Regel Klaus 01.11.).
- **Vorschau:** Klaus hat die Vorschau für Startseite/„Wo liegt was?“/Kalender schon gesehen und mit Änderungen angenommen. Für neue sichtbare
  Dinge, die nicht in den Plänen beschrieben sind, eine kleine HTML-Vorschau unter `docs/vorschau/` anlegen und **trotzdem weiterbauen**
  (Freibrief) – Klaus sieht sie sich morgen an.
- **Ausgeben (veröffentlichen):** erst, wenn Klaus es sagt. Bis dahin die Fassungen erhöhen (Private Akte 0.9.25 – Code 115, Familienakte 2.28.95)
  und für den Test am Morgen eine signierte APK **ohne Veröffentlichen** bauen (Familienakte: `android-release.yml` mit `nur_anhang = ja`;
  Private Akte: `android-signiert.yml` mit `veroeffentlichen = nein`) – Link zum Lauf in den Abschlussbrief.

## Voraussetzung

Die Familienakte 2.28.94 ist seit 02.12. abends auf `main` (PR #285, @ `fa5c607`) und wird veröffentlicht (Nachweis
`Meine-Familienakte/docs/VEROEFFENTLICHUNG-2.28.94.json`). **Mit Schritt 1 erst anfangen, wenn dieser Stand auf `main` ist** – das ist er.
Private Akte 0.9.24 ist veröffentlicht (Nachweis `docs/VEROEFFENTLICHUNG-0.9.24.md`).

## Nicht doppelt bauen – andere Sitzungen arbeiten schon (Stand 02.12. abends)

Bevor du einen Punkt anfängst: offene PRs und `main` ansehen (`gh api repos/lausiklauskn-png/Private-Akte/pulls?state=open`). Gibt es dafür
schon einen PR einer anderen Sitzung, **darauf aufbauen** (prüfen, fertig machen, zusammenführen) statt neu zu bauen.
- **PR #149 „Spracheingabe „Android“ ohne Fenster in der Akte“** (Klon Private Brain Pro @ `94096d7`): am 02.12. abends mit `main` aktualisiert und
  (nach grüner CI) **auf `main` zusammengeführt** – nicht ausgegeben, kommt in 0.9.25. Punkt 1 heißt damit nur noch: ergänzen, was fehlt
  (Mikrofonwahl, Windows, Prüfung in jedem Tool, Familienakte-Klon nachziehen für Gesundheit-Schalter usw.). Ist #149 doch noch offen: zuerst ihn.
- **PR #152**: auf `main` (02.12. spät).
- **PR #144 „Backup mit gemerktem Ort und bleibendem Ergebnis“** (Zweig `ccr-bd258e98-qxamn7`, älter): mit Punkt 6 abgleichen; nicht doppelt bauen.
- **Familienakte PR #284 „Plan: Fehlerliste Gerätetest 02.12.“** (Zweig `ccr-e4fe5f6b-8jk5l1`, nicht auf `main`): lesen, Punkte daraus mit Liste 10
  abgleichen; was noch offen und sinnvoll ist, mit bauen.
- **Familienakte PR #286**: gehört der Familienakte-Sitzung – nicht anfassen.
- **Private Brain Pro** (am 02.12. abends nachgesehen): **nichts offen** – 1.0.66 mit der Spracheingabe „Android“ ohne Fenster (#186) ist am 02.12.
  veröffentlicht (Android, Windows, Marktplatz). Offene PRs dort sind alt (Oktober/November) und gehören nicht zu diesem Auftrag. Der Klon in der
  Privaten Akte steht über #149 auf `94096d7` (Inhalt wie 1.0.66).
- Läuft eine andere Sitzung noch auf einem Zweig (neue Commits), deren Dateien nicht gleichzeitig ändern – dann einen anderen Punkt vorziehen.

## Zuerst lesen

1. `CLAUDE.md` beider Repos (Private-Akte, Meine-Familienakte).
2. `docs/PLAN_2026-12-02_RUECKMELDUNG.md` (Private Akte) – Punkte 1–14 mit Klaus' Worten, Befund, Vorschlag, Entscheidung.
3. `Meine-Familienakte/docs/PLAN_2026-12-02_VEREINFACHEN.md` – Regeln und Verbesserungsliste der Familienakte.
4. `docs/BRIEF_ABSCHLUSS_2026-12-02_PLANSITZUNG-0.9.24.md` – was schon gebaut ist.
5. `docs/vorschau/startseite-aktenschrank-2026-12-02.html` – die Vorschau, die Klaus gesehen hat.

## Arbeitsweise (Klaus 02.12.: „Token sparen ist wichtig, aber nicht an der Qualität. Zeit ist egal.“)

- Sparsam lesen: nur die Stellen, die du brauchst (grep, Zeilenbereiche), keine ganzen großen Dateien (`app.js`, `health-portal.tsx`) einlesen.
- Kurze Zwischenmeldungen, keine langen Zusammenfassungen; lange Läufe (CI, Builds) im Hintergrund abwarten statt abzufragen.
- Keine Unteragenten ohne Not. Lieber langsamer und gründlich: jede Änderung mit Probe und Gegenprobe.

## Klaus' Linie (gilt für jede Entscheidung)

- **Einfachheit der Privaten Akte bewahren.** Nicht zu viel aus der Familienakte übernehmen – sie ist „verwirrend, zu viel“. Kurze Wege,
  ein Wort je Sache, direkter Sprung zum gewählten Kasten, nichts doppelt, keine Erklärsätze (Erklärungen nur hinter „?“).
- **Bauphase:** Familienakte und Private Akte arbeiten zusammen, Pins bleiben. Später muss die Private Akte **ohne** Familienakte laufen –
  keine neuen Wege einbauen, die eine installierte Familienakte brauchen.
- **Gesundheit** in den Apps nicht extra schützen. Zur KI nur Maske; Schalter „Gesundheit verdeckt / frei“ (ab Werk verdeckt).
- **Sortier-Kern nie anfassen**, Klone und byte-gleiche Bausteine nie von Hand ändern (nur über die Nachzieh-Werkzeuge). `check:herkunft` vor jedem Merge.
- **Das Gelernte wird nie gelöscht.** Keine Codex-Prüfungen (Kommentare von Codex ignorieren).

## Die Liste – der Reihe nach

### 1 · Spracheingabe in der Privaten Akte (Klaus' wichtigster Punkt; Plan P8, P14) – **zuerst PR #149 prüfen und zusammenführen**
Am Tablet öffnet sich in 0.9.24 überall Googles Sprachfenster. In der Familienakte (seit 2.28.93) geht „Android“ ohne Fenster „wunderbar“.
- Klon `klone/familienakte` auf `main` nachziehen: `node tools/klon-nachziehen.mjs familienakte --quelle ../Meine-Familienakte --stand <main-sha>`,
  dann `--pruefen`. Bringt: `lib/sprache/` (Pin Familienbüro), `app/android-erkennung.ts`, Schalter Gesundheit, Backup-Fortschritt, `tagebuchAusText`.
- Plugin `AndroidDiktatPlugin.java` (in der Familienakte unter `android/app/src/main/java/de/familyprojekt/familienakte/`, Vorlage im Familienbüro
  `handy/vorlagen/AndroidDiktatPlugin.java.vorlage`) über `tools/native/klon-quellen.mjs` in die APK nehmen, in der `MainActivity` anmelden; Recht
  `RECORD_AUDIO` ist schon da. Probe `tools/native/test-native.mjs` erweitern.
- `sprache.js`: Weg **„Android“** (ohne Fenster, ab Werk in der App, Pausen erlaubt) und Weg **„Windows“** dazu; **Mikrofon wählen** (USB, Bluetooth,
  Headset; `lib/sprache/mikrofon.ts`). Wahl an **zwei Stellen, synchron**: ⋯ › „Spracherkennung“ und Co-Pilot › Einstellungen (beide öffnen dieselbe
  Karte; ein gemeinsamer Speicher). Zeile im Co-Piloten nennt Weg und Mikrofon.
- **Jedes Tool prüfen** (P14): Suche, Co-Pilot, Kalender/Notiz (Rahmen `rahmen/kalender/`), Portemonnaie, Datei-Organizer im Rahmen (Finden),
  Workflow PDF im Rahmen, Private Brain im Rahmen (Mail schreiben). Liste „geht / geht nicht / warum“ in den Abschlussbrief.
- BookLedger Pro (eigenes Repo): Spracheingabe geht laut Klaus nicht – Repo holen, Ursache finden; wenn klein, dort beheben (eigener PR), sonst Brief dort.

### 2 · Co-Pilot: Knopf „Gesundheit verdeckt / frei“ (P12)
Statt der Rückfrage je Auftrag (`src/ki.ts` `w.freigabe`, `copilot.js` `fragePerson`) derselbe Knopf wie im ✦-Fenster der Familienakte
(`GESUNDHEIT_SCHALTER` in `lib/claude-akte.ts`, kommt mit dem Klon). Ab Werk verdeckt, ein Tipp gibt frei (dann durch die Maske). Proben anpassen.

### 3 · Tagebuch in der Privaten Akte (P5)
Reiter „Tagebuch“ im Erinnerungs-Fenster anschließen (`onTagebuch` an `NotizKnopf` in `src/kalender-seite.tsx`). „Tagebucheintrag …“ gesprochen →
Tagebucheintrag mit Stimmung und Foto, **kein** großes Eingabefeld. Ordnen nach Themen/Personen: später.

### 4 · Kalender-Seite (P7)
Oben in der Leiste des Kalenders (Rahmen-Leiste der Hülle): Glocke · **Notizen** · **Tagebuch** · „‹ Akte“. Ein Tipp öffnet genau den Kasten,
zweiter Tipp klappt zu. Kästen ab Werk zu, gemerkt, Zahl im Kopf; am Tagebuch-Kasten „letzter Eintrag: …“. Zugeklappt = **nur ein Pfeil, kein Text**.
„Kalender verbinden“ bleibt ganz unten. Ansichten des Klons nicht umgestalten (nur ein-/ausklappen von außen).

### 5 · „Wo liegt was?“ als leichte Gebrauchsanweisung (P6)
- „1 · Hinzufügen“: die fünf farbigen Knöpfe der Leiste **klein in derselben Reihe wie die Überschrift**, antippbar.
- „Sicherung“: Schild wie am Tresor-Kasten → „Tresor & Sicherung“.
- „Nach außen“: klein in der Überschriften-Reihe; „Portemonnaie → BookLedgerPro“ als Knöpfe direkt hinter dem Text.
- „3 · Tools“: Logos als **Strichgrafik** (Familienbüro-Logo aus dem Repo Familienbuero-Pro als Strichgrafik nachzeichnen oder dessen SVG nehmen;
  Private Brain, Workflow PDF: Originalzeichen in Strichform; Portemonnaie, Organizer, Kalender: Symbole der Leiste).
- Satz „Dazu das Register …“ entfernen. Baum selbst unverändert.

### 6 · Einrichten-Leiste: Auto-Backup und Backup (P1, P11)
- „Kopie“ heißt **„Auto-Backup“** (überall in der App). Pille „Auto-Backup“: rot bis eingerichtet, dann grün und weg.
- Pille „Backup“ nur rot, wenn seit dem letzten Backup etwas geändert wurde; Tipp → **direkt** das Passwort-Fenster (nicht das Sammelfenster);
  „Nein, heute nicht“ blendet sie bis zum nächsten Start aus.
- Jede Pille springt **direkt** an ihr Ziel (Tresor → Pro-Tresor-Teil, Auto-Backup → „Auto-Backup einrichten“).
- Backup mit **Fortschritt** (drehende Punkte, „Datei n von N … bitte die App offen lassen“) – `writeFullFamilyBackup` hat jetzt `fortschritt`
  (kommt mit dem Klon); Ordner „Backups“ vorschlagen, Warnung bei `tresorordner.json` (`istProTresorOrdner`), abgebrochenes Backup melden.
- **Beim Schließen fragen** (Android: zweites „Zurück“; Windows: Fenster schließen): „Backup machen? Ja / Nein“, nur wenn seit dem letzten Backup
  etwas geändert wurde und kein Auto-Backup lief. Im Browser geht das nicht – dort nur die Pille.

### 7 · Neue E-Mails im Aktenschrank (P4)
Kachel „E-Mails“: im Hintergrund alle Postfächer abfragen und „n neu“ zeigen – nur, wenn die App `ProMail` ohne offenes Postfach aufrufen darf
(Android-App). Sonst ohne Zahl. „E-Mail schreiben“ öffnet direkt das Schreibfenster (`PBLiveMail.entwurf`) – am Gerät prüfen, ob es aufgeht
(in der Familienakte ging es am 02.12. nicht: „Das Schreibfenster ließ sich nicht öffnen“ – Ursache in `public/apps/fa-pbmail-bruecke.js` suchen
und in beiden Apps beheben).

### 8 · Datei-Organizer: „Weiter zur Familienakte“ (P13)
Im Repo Datei-Organizer `src/seiten.tsx` (Z. ~434) den Namen aus `rahmen().name` nehmen („Weiter zur Privaten Akte“ im Rahmen der Akte);
ohne Rahmen bleibt „Familienakte“. PR dort, danach Klon `datei-organizer` hier nachziehen.

### 9 · Leiste oben selbst einrichten (P10)
Knöpfe oben verschiebbar (langes Drücken), aus dem ⋯-Menü in die Leiste ziehen (z. B. Drucker, Farbscheibe) und zurück; in der Leiste eigene Farbe
(in jeder Farbpalette sichtbar), im Menü Standardfarbe; je Gerät gemerkt, „Leiste zurücksetzen“; passt es nicht, wandern Knöpfe hinter ⋯.
Erst Vorschau anlegen, dann bauen.

### 10 · Familienakte vereinfachen (Liste in `Meine-Familienakte/docs/PLAN_2026-12-02_VEREINFACHEN.md`)
- **Einrichten-Leiste wie in der Privaten Akte** (schmaler): ersetzt den Kasten „Datentresor & Sicherung“ auf der Startseite.
- Startseite: die 7 schnellen Wege kürzen, Kasten „Alles Wichtige an einem Ort“ wie in der Privaten Akte (Hinweise im Kopf, keine Extra-Knöpfe).
- „Post ansehen“ = Eingang/Eingangszentrale; „Postfach“ und „E-Mail schreiben“ zusammenlegen; Schreibfenster-Fehler (siehe 7).
- Ein Wort je Sache (Tresor/Datentresor/Sicherheitscenter; Eingang/Eingangszentrale; Sicherung/Vollsicherung/Backup; Assistenz/✦).
- Kalender-Kästen einklappbar wie in Punkt 4, wenn es passt.
Design der Familienakte im Groben lassen; ändern, wo es verwirrt.

### 11 · Am Ende
Fassungen erhöhen (Private Akte 0.9.25 – Code 115; Familienakte 2.28.95), Test-APKs ohne Veröffentlichen bauen, `CLAUDE.md` beider Repos
nachziehen, Gesamtplan (`docs/GESAMTPLAN.md`) abhaken, Abschlussbrief `docs/BRIEF_ABSCHLUSS_<Datum>_….md` mit: was gebaut, welche Proben
(mit Gegenproben), was am Gerät zu prüfen ist (Liste für Klaus' Test am Morgen), was offen blieb, Startauftrag als Codeblock.
KimHub-Eintrag nur, wenn das Repo verfügbar ist (Forschung nie hier).

## Wenn etwas nicht geht
Nicht in Schleifen hängen: Grund in den Abschlussbrief, mit dem nächsten Punkt weitermachen. Keine Proben abschalten, um grün zu werden.
Keine Geräteprüfung behaupten, die nicht stattgefunden hat.

## Startauftrag (für Klaus zum Einfügen)

```
Bausitzung Private Akte nach der Plansitzung vom 02.12.2026. Nur Repo Private-Akte (die Familienakte hat eine eigene Sitzung). Lies zuerst
Private-Akte/docs/BRIEF_SITZUNG_2026-12-03_BAU-NACH-PLANSITZUNG.md und arbeite ihn der Reihe nach ab – mit Freibrief: selbstständig,
ohne Rückfragen, eigene Entscheidungen in die Plan-Dateien schreiben, benötigte Repos selbst in die Sitzung holen, fertige geprüfte Stücke
auf main zusammenführen. Zuerst die Spracheingabe der Privaten Akte (Android ohne Google-Fenster, Mikrofonwahl, in jedem Tool geprüft).
Veröffentlichen erst auf mein Wort; bis dahin Test-APKs ohne Veröffentlichen. Token sparen, aber nicht an der Qualität – Zeit ist egal.
Durcharbeiten bis alles erledigt ist, dann Abschlussbrief mit Prüfliste für meinen Test.
```
