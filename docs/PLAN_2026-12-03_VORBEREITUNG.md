# Vorbereitung Plansitzung – Klaus' Punkte (03.12.2026, Gerätetest 0.9.25)

> **Gebaut in 0.9.26 (Bausitzung S3, 03.12.2026):** Punkte 1, 2/2a und 3 – siehe `docs/BRIEF_ABSCHLUSS_2026-12-03_BAUSITZUNG-0.9.26.md`.

Gesammelt für die nächste Bausitzung. Klaus' Worte, Befund, Entscheidung. **Fertig (Klaus 03.12.: „Das war erstmal alles, mach den Plan
fertig“). Nichts gebaut – gebaut wird erst nach Klaus' Go (Abschnitt „Ablauf“).**

**Go 03.12. mittags:** Familienakte 2.28.96 ist auf `main` @ `1a116f1` (= Merge von #290) und veröffentlicht. Gebaut wird jetzt nach
`docs/PLAN_2026-12-03_VERTEILUNG.md` (Sitzung S3, parallel zu Familienakte 2.28.97 und Datei-Organizer); der Startauftrag dort gilt.

| Punkt | Inhalt | Stand |
|---|---|---|
| 1 | Aktenschrank: „Neues“ → Als Nächstes (früher „Jetzt dran“) · Zuletzt bearbeitet · Neu | Weg wie Familienakte (`buildFamilyCockpit`) |
| 2 / 2a | Kalender = Kalender der Familienakte 2.28.96 (Klon nachziehen, Pin); Notizen/Tagebuch bleiben wie in der Akte 0.9.25, Tagebuch-Formular von Hand nicht übernehmen, Notiz-Knopf oben bleibt | wartet auf #290 auf `main` der Familienakte |
| 3 | Leiste oben: wie Familienakte, Werkzeuge bunt mit Wort, am Handy ausrollen wie das Schnellmenü | entschieden, in `app.js` nachbauen |

## 1 – Zeile „Neues“ im Aktenschrank

**Klaus (Bild Tablet, 0.9.25):** „Da steht immer Neues … zuerst stand da irgendwas von Röntgen, da habe ich draufgeklickt … ich konnte darin
lesen, aber das kann ich auch in den Akten machen … es war schon zugeordnet und eingeordnet, aber es bleibt da … Vom 30.11. abgelegt ist nichts
Neues. Ich will nicht eine neue Sache machen, die schon gemacht ist … sinnvoll wären Termine, die gerade laufen, was aktuell ist. Nicht Neues,
sondern Aktuelles.“

**Befund:** Die Zeile zeigt einfach die zuletzt abgelegte Unterlage (`addedAt`, `aktenschrank()` in `app.js`), egal wie alt und ob schon
eingeordnet. Sie verschwindet nie, solange es Unterlagen gibt. Herkunft: Plan 02.12. P4 („Neues: die zuletzt angekommene Unterlage, wie
data_Röntgen_Schulter.pdf … neu in der Familienakte“) – abgeschrieben, ohne zu fragen, wann sie wieder gehen soll.

**Klaus' Nachtrag (03.12.):** Statt einer Zeile **drei kleine Felder** nebeneinander – „nicht zu hoch, nicht zu fett, nicht zu dick“:
1. **Zuletzt bearbeitet** – die Unterlage, an der zuletzt gearbeitet wurde (eingeordnet, geändert); ehrlich benannt, nicht „neu“.
2. **Neu** – nur, was wirklich neu ist und **noch nicht bearbeitet**: aus dem Pro-Tresor (andere Apps oder Personen haben etwas ins Fach
   gelegt), aus einem Import oder einem Abgleich zwischen Geräten. Ist es eingeordnet, verschwindet es hier.
3. **Termine** – der laufende und die nächsten Termine/Fristen; Tipp → Kalender.
E-Mails nicht hier (steht schon als Kachel oben).

**Wunsch dazu (prüfen, ob es das gibt):** Handy/Gerät anschließen → Tresor wird freigeschaltet → die App sieht von selbst nach, ob etwas
Neues da ist, und holt es (wenn es ihr zugeordnet ist). Nachsehen in der Familienakte („Synchron halten“, Meine Geräte, Abgleich) und
übernehmen oder selbst bauen – passt zum geplanten einen Knopf „Gerätesynchronisation“ (Plan 02.12. P3).
**Heute in der Akte:** beim Start holt sie nur, was Datei-Organizer Pro ins Fach `Eingang-Private-Akte` gelegt hat (`tresorEingangHolen`, nur bei
offenem Tresor); Familienakte und Private Brain legen dort noch nichts ab; kein Geräte-Abgleich, kein Freischalten beim Anschließen.

**Vorschlag (für die Plansitzung):** drei flache Felder in einer Reihe (am Handy untereinander, je eine Zeile): „Zuletzt bearbeitet: <Name>“ ·
„Neu: n“ (Tipp → Eingang, nur Unbearbeitetes; Zahl = Eingang + Pro-Tresor-Fach) · „Termine: heute …/nächster …“ (Tipp → Kalender).
Ist ein Feld leer, steht es nur grau da („nichts Neues“). Offen: Messung „bearbeitet“ (geändert/eingeordnet seit Ablage) – braucht einen Merker.

**Vorbild Familienakte (nachgesehen 03.12., Meine-Familienakte `main` @ `4cd9571`, `app/health-portal.tsx` ~2336/2374):** im Aktenschrank
unter den Kästen eine Leiste **„Jetzt dran“** (`hero-jetzt`, `data-jetzt-dran`): bis zu **3 Einträge nebeneinander**, je mit farbiger Marke
(überfällig · heute · bald · Achtung · neu · offen), Titel und eine Zeile darunter, Tipp öffnet den Eintrag. Quelle ist `buildFamilyCockpit`
(`lib/family-cockpit.ts`, liegt im Klon der Akte schon unverändert vor): Termine/Fristen, offene Punkte aus dem Tagebuch, Vorgänge mit
nächstem Schritt und **neue Unterlagen** – nur, solange ihr Stand „hochgeladen / Abgleich offen / geprüft“ ist und höchstens 30 Tage alt;
eingeordnet/abgelegt fällt sie heraus. Sortiert nach Dringlichkeit (überfällig zuerst, neu erst nach den Terminen).
Dort gibt es kein Feld „Zuletzt bearbeitet“.

**Klaus' Bildschirmfoto (03.12., Familienakte am Tablet):** drei Kacheln nebeneinander im blauen Aktenschrank, je rote Marke „überfällig“,
Titel (z. B. „Krankschreibung …“, „Physiotherapie Rücken“) und darunter „Frist · überfällig · 24.11.2026“, Pfeil rechts; darunter „E-Mail schreiben“.
**Klaus' Bild davon (03.12.):** oben drei Termine nebeneinander (z. B. überfällig), darunter eine Leiste mit „Zuletzt bearbeitet“, ganz unten „Neues“.

**Vorschlag, angepasst (für die Plansitzung):** in der Akte dieselbe Rechnung über den Klon (`buildFamilyCockpit`, nichts neu schreiben):
- Reihe 1 **Als Nächstes** (Familienakte 2.28.96: „Jetzt dran“ heißt dort jetzt „Als Nächstes“ – klang nach „läuft gerade“; Akte übernimmt das Wort): bis zu 3 Termine/Fristen nebeneinander (überfällig, heute, nächste), flach wie die Kästen; Tipp → Kalender am Tag.
- Reihe 2 **Zuletzt bearbeitet**: eine Zeile (eigener Merker, wenn eine Unterlage eingeordnet/geändert wird).
- Reihe 3 **Neu**: was neu und unbearbeitet ist (Eingang, Pro-Tresor-Fach, Abgleich) – fällt beim Einordnen heraus; Tipp → Eingang.
Die heutige Zeile „Neues“ entfällt.

## 2 – Kalender: Abgleich mit der Familienakte (Klaus 03.12.: „das scheinen ja dieselben Sachen zu sein“)

**Nachgesehen 03.12. (Repo Meine-Familienakte):**
- **2.28.95 auf `main`, veröffentlicht 03.12.** (PR #288, Bausitzung „vereinfachen“): das ist genau unser Plan 02.12. P15b–e –
  Ansichten Tag · Woche · 2/3 Wochen · Monat · Jahr (`lib/kalender-ansicht.ts`), von–bis (`bisTag`, `endeZeit`), 20 Farben (`app/farb-wahl.tsx`),
  Vollbild, Liste je Zeitraum oder „Alle offenen“ (`meinKalenderOeffnen(tag, id, true)` – damit auch 15b), Notizen/Tagebuch oben,
  „Kalender verbinden“ unten. Probe `kalender-ansichten`.
- **2.28.96 auf dem Zweig `ccr-eea2a6cf-30224o`, noch nicht auf `main`** (Gerätetest 03.12., Plan dort `docs/PLAN_2026-12-02_VEREINFACHEN.md`
  › „Gerätetest 03.12.2026“): erledigt/zurückgestellt bleiben verblasst am Tag (`fertig`, „Wieder öffnen“, nicht in Überfällig/Glocke) ·
  Liste direkt unter dem Kalender (Vollbild: Kalender höchstens 75 %) · Ansichten-Leiste mit Doppelpfeil einklappbar
  (`data-mk-leiste-pfeil`, gemerkt `familienakte-kalender-leiste-zu`) · „Jetzt dran“ ohne Zurückgestelltes · Backup im Pro-Tresor-Ordner
  „Abbrechen“ öffnet die Ordnerwahl neu · „Passwort anzeigen“ an allen Passwortfeldern · Einrichten-Leiste ohne kurzes Rot.
- **Private Akte:** Klon `familienakte` steht noch auf **2.28.94** (`fa5c607`) – im Kalender der Akte fehlt also alles davon.

**Klaus 03.12.:** „Der Kalender ist bei dir nicht so wie in der Familienakte. Da wurde er umgestaltet, viel besser. Und so hätte ich es auch
gerne. Plus die neuen Veränderungen, die gerade gemacht werden.“ → **Entschieden:** Kalender der Akte = Kalender der Familienakte (2.28.96).

**Für den Bau in der Akte:**
1. Klon `familienakte` nachziehen, sobald 2.28.96 auf `main` ist (sonst 2.28.95) – `node tools/klon-nachziehen.mjs familienakte …`, `npm run bau`.
2. **Doppelt prüfen:** die Akte hat seit 0.9.25 eigene Kästen Notizen · Tagebuch · Kalender verbinden und Knöpfe in der Rahmen-Leiste
   (`src/kalender-seite.tsx`); der Klon bringt jetzt „Notizen/Tagebuch oben“ selbst mit. Eines davon muss weg (Vorschlag: was der Klon
   bringt, nehmen; eigene Kästen der Hülle nur, wo der Klon nichts hat). Erst ansehen, dann entscheiden.
3. Danach abhaken in `docs/PLAN_2026-12-02_RUECKMELDUNG.md` P15b–e und P5 (Buch-Zeichen am Tag: in 2.28.94 „Tagebuch-Zeichen“ schon gebaut?
   nachsehen).
4. Übernehmen, was nur die Hülle betrifft: „Passwort anzeigen“ auch an den Passwortfeldern der Akte (Backup, Auto-Backup, Einlesen,
   Co-Pilot-Schlüssel); Backup-„Abbrechen“ im Pro-Tresor-Ordner wie dort (Akte fragt heute „Trotzdem hier / Anderen Ordner wählen“ – prüfen,
   ob „Anderen Ordner wählen“ die Wahl wirklich neu öffnet).

## 2a – Bauauftrag Kalender aus der Familienakte (Klaus 03.12., Brief der Familienakte, Stand 2.28.96)

**Klaus' Brief (wörtlich übernommen):** Kalender der Familienakte übernehmen (Stand 2.28.96). Familienakte nur lesen, nichts dort ändern.
Quelle: Repo `lausiklauskn-png/Meine-Familienakte`, nach dem Merge von PR #290 auf `main` (bis dahin Commit `cd5d0e0`, Zweig
`ccr-eea2a6cf-30224o` – Inhalt gleich). Den genauen Commit im eigenen Repo festhalten (Pin), damit spätere Abgleiche nur den Unterschied ziehen.
- Kern ohne Oberfläche, möglichst byte-gleich: `lib/kalender-ansicht.ts` (Tag · Woche · 2/3 Wochen · Monat · Jahr, `imRaum`, `wochenBalken`),
  `lib/kalender.ts` (dueTime, endeZeit, bisTag, farbe, erinnerungen, `istTermin`, Abgleich-Plan), `lib/kalender-familie.ts` (Termin je Person).
- Oberfläche (Bedienung gleich halten): `app/mein-kalender.tsx` (Ansichten-Leiste einklappbar `familienakte-kalender-leiste-zu`, Raster mit
  Stunden, „In diesem Zeitraum“ / „Alle offenen“, Vollbild, Überfällig, erledigt/zurückgestellt verblasst mit „Wieder öffnen“ (Feld `fertig`),
  Notizen/Tagebuch oben), `app/farb-wahl.tsx` (20 Farben), `app/termin-bearbeiten.tsx` (von–bis, Uhrzeit bis, Farbe, Erinnerungen),
  `app/kalender-karte.tsx` (Kalender verbinden, Erinnerungs-Chips, `kalenderZiel`), `app/globals.css` (alle `.mk-*`, `.mein-kalender`).
- Verdrahtung nachsehen: `meinKalenderOeffnen(tag, id, alle)` / `MEIN_KALENDER_OEFFNEN`, Glocke (`app/app-glocke.tsx`, `lib/glocke.ts` – plant
  nur Offenes), Papierkorb beim Löschen.
- Gründe: Familienakte `docs/PLAN_2026-12-02_VEREINFACHEN.md` › „Bausitzung 03.12.2026“ und „Gerätetest 03.12.2026“ (Punkte 5–7, 9, 10).
- Proben zum Vergleich: `scripts/run-kalender-ansicht-tests.mjs`, `run-kalender-tests.mjs`, `run-kalender-familie-tests.mjs`; UI
  `tests/ui/kalender-ansichten` (9), `mein-kalender` (17), `kalender-person` (7), `geraetetest-0312` (Kalender-Schritte).
- **Gleich bleiben muss:** erledigt = bleibt im Kalender (verblasst), nicht überfällig, keine Glocke; gelöscht = Papierkorb = weg.

**Wie das in der Akte geht (nachgesehen 03.12., Familienakte nur gelesen):**
- In der Akte wird der Kalender **nicht abgeschrieben**, sondern aus dem Klon gebündelt (`src/kalender-seite.tsx` → `npm run bau` →
  `rahmen/kalender/kalender.js` + `kalender.css`; die Stile baut `tools/bau.mjs` aus `klone/familienakte/app/globals.css` – damit kommen alle
  `.mk-*`-Regeln mit). „An die Private Akte anpassen“ heißt hier nur: Gestell, Verdrahtung und Farben (`rahmen/kalender-thema.css`), nichts an
  Maßen oder Knöpfen. Damit sind Kern **und** Oberfläche byte-gleich – auch `kalender-familie.ts`, `farb-wahl.tsx`, `termin-bearbeiten.tsx`.
- **Pin** = `klone/familienakte.herkunft.json` (`commit`). Heute `fa5c607` (2.28.94). Nachziehen auf den Merge-Commit von #290 auf `main`
  (nicht auf den Zweig): `node tools/klon-nachziehen.mjs familienakte --quelle ../Meine-Familienakte --stand <commit>`, dann `--pruefen`.
  Familienakte `main` steht am 03.12. noch auf 2.28.95 (`4cd9571`); `cd5d0e0` ist 2.28.96.
- **Was sich vom Pin bis `cd5d0e0` geändert hat** (214 Dateien im Klon): in den Kalender-Dateien `mein-kalender.tsx` (+145), `globals.css`
  (+231), `kalender-ansicht.ts` (+77), `farb-wahl.tsx`, `termin-bearbeiten.tsx`, `kalender.ts`, `kalender-karte.tsx`. Von dem, was die Hülle
  sonst aus dem Klon bündelt, auch `local-vault.ts`, `notiz-knopf.tsx`, `family-memory.ts`, `family-search.ts`, `zweiter-ort.ts`,
  `sicherung-krypto.ts` → `tresor.js` neu bauen, **alle** Proben laufen lassen (nicht nur den Kalender), Backup/Kopie besonders.
- **Doppeltes, das wegmuss – Klaus 03.12. mit Bild der Akte 0.9.25 (entschieden): „Das, was wir als Tagebuch im Kalender haben, ist schon
  sehr gut. Also so, wie ich es mir vorstelle.“** Darum bleibt **die Lösung der Akte** und die neuen Knöpfe der Familienakte treten zurück:
  - **Bleibt wie in 0.9.25:** in der Kopfzeile des Kalenders die Knöpfe Notizen (Zettel) und Tagebuch (Buch) neben Glocke und „‹ Akte“
    (`kalKastenKnoepfe` in `app.js`); darunter die Kästen „Notizen“ und „Tagebuch“ (`src/kalender-seite.tsx`, ab Werk zu, „letzter Eintrag“,
    Stimmung an der Zeile, Auge/Stift/Papierkorb); der Stift öffnet „Tagebuch · Eintrag bearbeiten“ (Titel, Lebensbereich, Aufgenommen am/um,
    Einordnung, Text mit Mikrofon, „Erinnern lassen“ mit Tag/Uhrzeit, „In den Kalender“, Erinnerungs-Chips). Dieses Fenster ist
    `memory-bearbeiten.tsx`/`erinnern-teil.tsx` des Klons – zwischen Pin `fa5c607` und `cd5d0e0` **unverändert**, bleibt also nach dem Nachziehen genau so.
  - **Tagebuch-Knopf der Familienakte im Kalender (`data-mk-tagebuch`):** erscheint nur, wenn `onTagebuch` übergeben wird – die Akte übergibt
    es **nicht**, damit steht er nicht da (ohne den Klon anzufassen).
  - **Notizen-Knopf der Familienakte im Kalender (`data-mk-notizen`, öffnet das Fenster „Erinnerung“):** steht im Klon immer da und hieße in der
    Akte dasselbe wie der Knopf der Kopfzeile, täte aber etwas anderes (neu schreiben statt Liste). Er wird in `rahmen/kalender/seite.css`
    ausgeblendet (`[data-mk-notizen]{display:none}`) – eine der wenigen Ausnahmen an Klon-Ansichten, auf Klaus' Wort „so, wie ich es mir
    vorstelle“. Neu schreiben bleibt über den Notiz-Knopf oben und den Glocken-Knopf im Kasten „Notizen“.
  - Probe: nach dem Nachziehen im Kalender genau ein „Tagebuch“ und ein „Notizen“ (die der Akte), `[data-mk-tagebuch]` fehlt,
    `[data-mk-notizen]` unsichtbar, Stift am Tagebuch-Eintrag öffnet „Eintrag bearbeiten“ wie im Bild.
- **Klaus 03.12. (entschieden): nicht alles mitnehmen – das Tagebuch von Hand bleibt draußen.** In der Familienakte führt der Knopf
  „Tagebuch“ im Kalender (`onTagebuch={() => onGo("memory")}`, `health-portal.tsx`) auf die Tagebuch-Seite mit dem Formular „Was ist heute
  passiert?“ (Textfeld, Foto, Stimmung, Person, „Eintrag prüfen“, Entwürfe). **Das kommt nicht in die Akte.** Klaus: „Das Manuelle finde
  ich vollkommen überflüssig, wenn man das einsprechen kann … im Sprechfeld kann man ja auch nochmal tippen.“ Neue Tagebucheinträge
  entstehen in der Akte nur über das Fenster „Erinnerung“ › Reiter „Tagebuch“ (einsprechen, im Sprechfeld nachtippen, Stimmung, auf Wunsch
  Erinnerung). In der Akte bekommt `MeinKalender` **kein** `onTagebuch` (siehe darüber); die Einträge stehen im Kasten „Tagebuch“ der Akte. Der Klon bleibt dafür trotzdem Datei für Datei gleich (Regel „Klone nie von Hand ändern“) – „nicht mitnehmen“
  heißt: nicht bündeln und nicht verdrahten; `health-portal.tsx` wird von der Hülle ohnehin nicht gebündelt. Probe: im Kalender kein Weg zu
  einem Tagebuch-Formular, `[data-tagebuch-erfassen]` gibt es in der Akte nicht.
- **Klaus 03.12. (entschieden): der Notiz-Knopf ✎ oben in der Navi-Leiste der Akte bleibt unverändert** (öffnet „Erinnerung“ mit dem
  Reiter „Tagebuch“, am Handy schnell zu erreichen). Das Nachziehen des Kalenders rührt ihn nicht an.
- **Neu nutzen:** `meinKalenderOeffnen(tag, id, true)` öffnet „Alle offenen“ – das Glockenfeld der Akte (Knopf „Kalender öffnen“) und
  „Als Nächstes“ (Punkt 1, „alle ansehen“) springen damit hin.
- **Glocke:** `#glocke` der Akte nimmt dieselbe Seite des Klons – plant nach dem Nachziehen nur Offenes; Probe: erledigt → keine Glocke,
  keine Zahl im Glockensymbol; `T().kalender.termine()` in `src/tresor.ts` gegen „erledigt bleibt verblasst, nicht überfällig“ prüfen.
- **Proben der Akte:** `tests/probe.cjs` (Kalender-Teil: Ansichten, Leiste einklappen, Alle offenen, erledigt verblasst + Wieder öffnen,
  gelöscht = weg, Glocke), `tests/tools-sprache.cjs`; die Proben der Familienakte als Vorlage für die Schritte, nicht kopieren.

## 3 – Leiste oben selbst einrichten: genauso wie in der Familienakte (Klaus 03.12., Bilder vom Tablet, 0.9.25 neben Familienakte 2.28.95)

**Klaus:** „Die Navi-Leiste funktioniert noch nicht richtig gut. Ich kann zwar Button, wie zum Beispiel den Tresor-Button, in die Navi-Leiste
ziehen, aber nicht wieder zurück … mach es bitte genauso wie bei Familienakte … da funktioniert das Einfügen der Button und das Herausnehmen.
Ganz einfach. Die Beschriftung bleibt in der Vollbildansicht drin bis zur Halbbildansicht. Wenn ich in die Handyansicht gehe, dann ist die
Beschriftung weg, aber da bleibt ein Tooltip, sodass ich erkennen kann, um was es sich handelt.“

**Befund Akte (0.9.25, P10):** Herausnehmen geht nur, indem man einen Knopf lange drückt und **bei geschlossenem Menü** mehr als 24 px nach unten
aus der Leiste zieht – nicht zu erkennen, am Tablet offenbar gar nicht. Langes Drücken im ⋯-Menü legt sofort oben ab und schließt das Menü. Die
Knöpfe der Leiste haben keine Beschriftung (nur Tooltip).

**Vorbild Familienakte (`app/kopfleiste.tsx`, Merker `familienakte-kopfleiste-v1`, CSS `.kopf-wort` in `app/globals.css`):** das Menü öffnet ein
Pfeil (⌃, nicht ⋯) und **bleibt offen**: oben „Lange drücken und nach oben ziehen“ mit ✕; darin die Knöpfe als kleine Kacheln mit Wort. Lange
drücken und **nach oben in die Leiste ziehen** = hinein; aus der Leiste **nach unten ins offene Menü ziehen** = zurück; in der Leiste verschieben.
Was nicht in die Breite passt, steht vorn im Menü auf grauem Feld. „Leiste zurücksetzen“ erst nach einer eigenen Änderung. Hinweis nach dem
Ablegen („„Post“ liegt jetzt oben in der Leiste.“). **Beschriftung** unter dem Zeichen (`.kopf-wort`) bei breitem und halbem Bildschirm,
am Handy nur das Zeichen mit Tooltip. In der Familienakte nicht bunt: in der Leiste alle gleich, im Menü grau (**in der Akte anders, siehe Klaus' Entscheidung unten**). Auch Kästen der Startseite lassen sich nach oben ziehen.

**Vorschlag:** die Leiste der Akte nach genau diesem Muster neu: Verhalten, Menü und Beschriftung wie `kopfleiste.tsx`. Weg: entweder die
Komponente aus dem Klon bündeln (wie den Kalender, esbuild + React – die Hülle ist sonst ohne React) oder in `app.js` gleich nachbauen.
**Weg (entschieden in der Vorbereitung):** in `app.js` nachbauen, nicht bündeln. Grund: die Akte weicht an zwei Stellen bewusst ab (Werkzeuge bunt
mit Wort; am Handy Ausrollen wie das Schnellmenü) – die Komponente der Familienakte (alle gleich, im Menü grau, ⌃-Menü) müsste dafür
geändert werden, und Klone werden nie von Hand geändert. Verhalten (Hinein-/Herausziehen ins offene Menü, Hinweis nach dem Ablegen,
„Leiste zurücksetzen“ erst nach Änderung, Merker) Zug um Zug wie `kopfleiste.tsx`.

**Klaus 03.12. (entschieden):** Die fünf Werkzeugknöpfe (Portemonnaie, Scan, Organizer, Notiz, Kalender) **bleiben bunt, mit dem Wort darunter**.
Der Platz muss so groß sein, dass **kein Wort abgeschnitten wird und nichts sich überlagert** – besonders darauf achten. Notfalls die Worte
kleiner oder kürzer/abgekürzt. Am **Handy** gar keine Worte (nur Zeichen mit Tooltip). Probe dafür: jedes Wort ganz sichtbar
(`scrollWidth <= clientWidth`), keine Überlappung der Knöpfe, bei 360 · 412 · 700 · 1000 · 1280 · 1920 px und geteiltem Bildschirm.

**Klaus 03.12., Nachtrag mit zwei Bildern (Schnellmenü seines Samsung-Handys):** Vorbild für die Leiste **am Handy** ist das Schnellmenü
von Android/Samsung. Zu: eine flache Reihe (oder zwei) runde Zeichen **ohne Worte**. Mit dem Finger **nach unten ziehen** (Wischen
am Griff/Strich unter der Leiste) → die Leiste rollt über den ganzen Bildschirm aus: **alle** Knöpfe – die Werkzeuge und das, was sonst
hinter ⋯ liegt – in einem Raster mit 4 Spalten, **jetzt mit dem Wort darunter** (zweizeilig erlaubt, nie abgeschnitten). Nach oben
wischen, Zurück oder Tipp daneben → wieder zu. Im ausgerollten Raster lange drücken und ziehen = Reihenfolge ändern bzw. nach oben in die
Reihe holen (wie dort der Stift). Zu prüfen: wie das mit dem ⌃-Menü der Familienakte zusammengeht (am Handy ersetzt das Ausrollen das
Menü); Griff darf nicht mit der Seitenleiste oder der Wischgeste von Android kollidieren. Probe: Wischen nach unten öffnet, Raster 4
Spalten bei 360/412 px, alle Worte ganz sichtbar, nach oben/Zurück schließt.

**Klaus dazu: „Genauso wäre es perfekt, von der Art her.“** Im ausgerollten Raster sieht man an der Farbe, was oben in der Leiste steht:
Knöpfe **in der Leiste** in ihrer Farbe (bunt wie heute), Knöpfe **nicht in der Leiste** gedämpft/grau (wie die dunklen, inaktiven Kacheln
im Schnellmenü). Ein Knopf, der nach oben geholt wird, bekommt seine Farbe; einer, der herausgenommen wird, wird grau. Probe: Farbe im
Raster = Stand der Leiste, nach Hinein-/Herausnehmen umgeschaltet.

**Zusammen ergibt das für die Leiste der Akte:**

| Breite | Leiste | Menü / Ausrollen |
|---|---|---|
| ab Halbbild (≥ 700 px) | Werkzeuge bunt mit Wort darunter, nie abgeschnitten (notfalls kleiner/kürzer) | ⌃-Menü bleibt offen, Kacheln mit Wort; nicht in der Leiste = grau; hinein nach oben, heraus nach unten ziehen |
| Handy (< 700 px) | eine flache Reihe runder Zeichen ohne Wort, Tooltip | am Griff nach unten wischen → Raster 4 Spalten über den ganzen Bildschirm, mit Wort; in der Leiste = bunt, sonst grau; lange drücken und ziehen = hinein/heraus/umstellen; nach oben/Zurück/daneben = zu |


## Ablauf (Klaus 03.12.)

1. **Warten, bis die Familienakte mit ihrem Kalender fertig ist** (2.28.96 und was daraus noch folgt, auf `main` dort). Bis dahin wird in der
   Akte am Kalender nichts gebaut.
2. **Klaus gibt hier das Go.** Danach ändert er in der Familienakte vorerst nichts mehr am Kalender.
3. **Nächste Sitzung (Bau) in dieser Reihenfolge:**
   1. Stand der Familienakte nachsehen: `main` dort, Fassung, CLAUDE.md, Plan `docs/PLAN_2026-12-02_VEREINFACHEN.md` (Abschnitte „Bausitzung
      03.12.“ und „Gerätetest 03.12.“ und was danach kam).
   2. Klon `familienakte` nachziehen (`node tools/klon-nachziehen.mjs familienakte --quelle ../Meine-Familienakte --stand <Merge-Commit von #290>`,
      dann `--pruefen`, `npm run bau`) – Kalender der Akte = Kalender der Familienakte (Punkt 2, Bauauftrag 2a; Pin im Abschlussbrief nennen).
   3. Doppeltes beseitigen nach Punkt 2a: Notizen/Tagebuch bleiben wie in der Akte 0.9.25 (Kästen, Knöpfe der Kopfzeile, „Eintrag bearbeiten“);
      die Knöpfe Notizen/Tagebuch des Klons treten zurück. Sonst gilt: was der Klon kann (Ansichten, Farben, von–bis …), nimmt die Akte von dort.
      Proben anpassen (`tests/probe.cjs` Kalender-Teil, `tests/tools-sprache.cjs`).
   4. Punkt 1 bauen: Aktenschrank mit „Als Nächstes“ (bis 3 Termine, über `buildFamilyCockpit` aus dem Klon), „Zuletzt bearbeitet“ (Merker
      neu), „Neu“ (nur Unbearbeitetes, Eingang + Pro-Tresor-Fach); Zeile „Neues“ weg.
   5. Punkt 3: Leiste oben nach der Tabelle am Ende von Punkt 3 (in `app.js`, Verhalten wie `kopfleiste.tsx`): Menü bleibt offen,
      hinein- und herausziehen, Werkzeuge bunt mit Wort bis Halbbild, nie abgeschnitten; am Handy Reihe ohne Wort, nach unten ausrollen
      (Raster 4 Spalten mit Wort, bunt = in der Leiste, grau = nicht). Vorher eine Vorschau unter `docs/vorschau/` für Klaus' Ja.
   6. Aus der Familienakte für die Hülle übernehmen: „Passwort anzeigen“ an allen Passwortfeldern der Akte; Backup im Pro-Tresor-Ordner –
      „Anderen Ordner wählen“ öffnet die Wahl neu.
   7. Proben mit Gegenproben, PR, zusammenführen, **Fassung 0.9.26 (Code 116)**, ausgeben auf Klaus' Wort, Abschlussbrief mit Prüfliste.
4. Danach erst wieder Änderungen an der Familienakte.

## Startauftrag (für Klaus zum Einfügen, nach dem Go)

```
Bau Private Akte nach der Vorbereitung vom 03.12.2026. Nur Repo Private-Akte bauen, Familienakte nur lesen. Lies zuerst CLAUDE.md und
docs/PLAN_2026-12-03_VORBEREITUNG.md (Punkte 1–3 und 2a, Abschnitt „Ablauf“). Die Familienakte ist mit dem Kalender fertig – zuerst ihren Stand
auf main nachsehen (PR #290 gemergt, 2.28.96) und den Klon familienakte auf den Merge-Commit nachziehen (Pin), damit der Kalender der Akte genau der der Familienakte ist; Notizen/Tagebuch im Kalender
bleiben wie in der Akte 0.9.25, Knöpfe Notizen/Tagebuch des Klons treten zurück, kein Tagebuch-Formular von Hand (Punkt 2a); dann Punkt 1 (Als Nächstes / Zuletzt bearbeitet / Neu), Punkt 3 (Leiste wie in der Familienakte, Werkzeuge bunt mit
Wort, am Handy ausrollen wie das Schnellmenü – erst die Vorschau zeigen) und „Passwort anzeigen“. Sonst selbstständig, ohne Rückfragen,
Proben mit Gegenproben, PR, zusammenführen, Fassung 0.9.26 (Code 116). Ausgeben auf mein Wort. Abschlussbrief mit Prüfliste.
```
