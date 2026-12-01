# Abschluss 01.12.2026 nachts: „Mit KI arbeiten“ als ein Co-Pilot – Fassung 0.9.21 (nicht veröffentlicht)

Auftrag: `docs/BRIEF_SITZUNG_2026-12-02_MIT-KI-ARBEITEN-COPILOT.md` (Gesamtplan 3a). Dazu der Brief F1–F11 aus der Sitzung Familienakte.

## Was Klaus in der Sitzung entschieden hat

- Vorschau (Handy und Tablet): **„Ja, so bauen“** (`docs/vorschau/copilot-vorschau.html`).
- **Jede App hat ihren eigenen KI-Kern, fest eingebaut** (Familienakte, Private Akte, Private Brain, Familienbüro), unabhängig über API.
  Von der Privaten Akte aus bedient **ein** Co-Pilot ihre Tools. Ersetzt „Kern aus dem Klon der Familienakte bündeln“.
- Familienbüro: der Co-Pilot der Akte ruft auf und übergibt; **dazu ein eigener Co-Pilot dort** (eigene Sitzung, Brief unten).
- **Andere Anbieter** als Claude sollen später über API dazukommen können.
- EU-Hinweis: einmal beim Eintragen des Schlüssels bestätigen.
- Kopf: im geteilten Bildschirm die Werkzeugknöpfe in die erste Reihe; Name „Private Akte **Pro**“, darunter nur die Fassung.
- Aus dem Brief F1–F11: Maske nur für Angaben zu Personen · „darf die KI sehen“ dauerhaft, nur für den direkten Weg · Verdecktes gelb,
  Freigegebenes grün · Zeile „Offen: …“ · **die KI löscht nie** (im Postfach nur Haken, in der Akte „aus der Akte nehmen“) · höchstens
  20 Mails je Auftrag.

## Gebaut (Fassung 0.9.21 – Code 111, auf dem Zweig, nicht veröffentlicht)

- **Eigener Kern** `src/kikern/` (Ablauf, feste Werkzeugliste, Kosten und Grenzen, Schlüssel-Ablage, Anbieter-Stelle). 8 lesende Werkzeuge
  (Akte, Eingang, Kalender, Portemonnaie, Mail), 10 Vorschläge als Karte (Termin/Frist/Erinnerung, erledigt, Notiz, einordnen, aus der Akte
  nehmen, Geld-Posten, „öffnen in …“, Mail-Entwurf, Mail in die Akte, Mails markieren). Kein Werkzeug sendet, legt ab oder löscht.
- **Brücke** `src/ki.ts` → `ki.js`: Anschluss an den Tresor der Akte; geändert wird nur in `bestaetigen()` nach dem Tipp an der Karte, mit
  „Rückgängig“. Tor der Akte mit der Maske des Klons, aber: zwei große Wörter sind kein Name mehr.
- **Fenster** `copilot.js` / `copilot.css`: ✦-Knopf, klein (Eingabe mit Mikrofon) · normal · voll, verschiebbar, immer vorn – auch über dem
  Vollbild einer Unterlage und über jedem Tool. Wege „Direkt“ und „Kopieren und einfügen“. Wahl Maske/offen bleibt. „Wer ist wer?“,
  „Profil“, „Was hat die KI gesehen?“, Einstellungen. Kurze Wege je Tool („Was steht an?“, „Gibt es Post?“, „Was wartet im Eingang?“ …).
- **Schlüssel** bleibt in der App nach Neustart und Update (verschlüsselt mit einem Geheimnis des Geräts, ohne Tresor); in der Web-App nur
  bis zum Schließen.
- **Kopf** wie von Klaus gewünscht; die aufgeklappte Seitenleiste bleibt ganz im Bild (Fund der Probe: mit dem neuen Eintrag war sie eine
  Zeile höher, ihr Schließen-Knopf lag oben angedockt außerhalb).
- Klone nachgezogen: `familienakte` @ `ed73a08` (2.28.91), `privat-brain-pro` @ `4194c94` (nach 1.0.64).

## Proben (alle mit erfundenen Daten und gestellter Schnittstelle)

| Probe | Ergebnis |
|---|---|
| `node tests/kikern.mjs` (Kern, ohne Browser) | 233 grün |
| `node tests/copilot.cjs` (Fenster, Handy und PC) | 182 grün |
| `node tests/probe.cjs` (Hülle) | 583 grün |
| `node tests/sprache.cjs` | 38 grün |
| `node tools/native/test-native.mjs` (ohne Brain-Web) | 56 grün (5 neu) |
| `npm run bau:pruefen`, `node tools/klon-nachziehen.mjs --pruefen` | grün |

Gegenproben (je ein Fehler von Hand eingebaut, danach zurückgestellt): Kern 18 von 19 gefangen (die eine ist doppelt gedeckt);
Fenster 10 von 10 gefangen (immer vorn, Wahl bleibt, Karte bestätigt sich nicht selbst, Maske, Schlüssel nicht im Speicher,
Gesundheit zweimal, zwei große Wörter, Werkzeugliste zweimal) – neun mit dem Namen ihrer Zusicherung, „Gesundheit ohne Frage lesbar“ nur durch Stolpern der Probe.

Funde der Proben in dieser Sitzung: das Vollbild einer Unterlage lag über dem Fenster (Vollbild-Element im „Top Layer“) – jetzt geht
die ganze Seite ins Vollbild · `hidden` verlor gegen `display:flex` im Fenster · „darf die KI sehen“ wirkte bei geteiltem Familiennamen
nicht · die Seitenleiste (oben) · das SDK schickt den Schlüssel als `Authorization`, die Prüfung erwartete den älteren Kopf.

## Benannte Grenzen – was NICHT gemessen und NICHT gebaut ist

- **Nie gegen die echte Schnittstelle und nie am Gerät gelaufen.** Kosten nicht gemessen.
- Mail (suchen, lesen, in die Akte, Entwurf) nur gestellt; es geht nur in der Android-App.
- **Haken im Postfach** („lösche die Newsletter“): die Karte öffnet bisher nur das Postfach. Die Haken selbst braucht einen Haken in
  Private Brain Pro (`PBLiveMail.markieren`, Wunsch für 1.0.65).
- Nicht gebaut: „in eine E-Mail legen“ mit Anlage (F8), Mail verschieben (F10); die offene Mail wird nicht erkannt.
- „Mit großer KI sortieren“ im Eingang nutzt weiter die Maske des Klons (dort gelten zwei große Wörter noch als Name) – kommt mit der
  engen Maske der Familienakte über den Klon.
- Gespräch und Protokoll bleiben nur, solange die App offen ist. Texte nur Deutsch. Windows: Fenster ja, Mail nein.
- Die Datenschutzseite nennt den Co-Piloten noch nicht (Klaus' Blick). Die Vorschau-Seite zeigt noch die alte Lösch-Karte.

## Werkzeugliste zum Abhaken (F12, Klaus während der Sitzung) – gebaut

Unter „Einstellungen“ der Abschnitt „Werkzeuge“ mit einem Haken je Werkzeug (`WERKZEUG_TAFEL` in `src/kikern/werkzeuge.ts`). Nur
Angehaktes geht an die KI; den Aufruf eines ausgeschalteten Werkzeugs weist der Kern ab. Ab Werk an: 16; **ab Werk aus: die
Papierkorb-Stufe** („Aus der Akte nehmen“, „Mails zum Löschen markieren“) – sie braucht zwei Stufen: den Haken in der Liste und den Tipp
an der Karte. Ein Werkzeug ohne Eintrag in der Tafel (jedes künftige) ist aus. Die Liste gehört der App; ein weiterer Anbieter bekommt
einen eigenen Boten, keine zweite Liste. Gebaut im **eigenen Kern** der Akte (Klaus' Entscheidung dieser Sitzung); der Brief der
Familienakte sagt „Kern von main nachziehen“ – **Klaus 01.12.: es bleibt beim eigenen Kern.** Aus der Familienakte wird nur
übernommen, was dort entschieden ist (Inhalt), nicht der Code.

## Verbesserungen, Seite lesen, Bilder (Klaus 01.12. nachts) – gebaut

„Verbesserung“ (auch Veränderung, Änderung, App ändern) wird als Karte gemerkt, mit Ort und Fassung; Einstellungen › Verbesserungen ›
„Für die Bausitzung bündeln“ macht daraus einen Auftrag für die Bausitzung (durch die Maske). „Seite lesen“ liest das offene Tool (ab Werk
aus, unter „Werkzeuge“ anhaken). Bilder über die Büroklammer (Screenshot vom Gerät), bis vier, gehen unverdeckt hinaus mit gelbem Hinweis.
Masken-Abgleich mit der Familienakte: Empfängerzeile, Zeilen im Eingang. Gegenproben 5 von 5. Brief an die Familienakte:
`docs/BRIEF_FAMILIENAKTE_2026-12-02_VERBESSERUNG-SEITE-BILDER.md`.

Prüfliste am Gerät dazu: „Verbesserung: …“ in einem offenen Tool sagen, Screenshot anhängen, Karte merken, Liste bündeln, in die
Bausitzung einfügen; „Seite lesen“ anhaken und „Was steht hier?“ im Postfach fragen.

## Abgleich mit der Familienakte (Zweig von PR #279) – baugleich gemacht

Werkzeugliste in vier Gruppen; neu **E-Mail senden** und **Mails in den Papierkorb** (ab Werk aus, Haken + Tipp an der Karte), **Mails
verschieben** (nur vorhandene Ordner), **Entwurf mit Anlage**; Haken im Postfach werden jetzt wirklich gesetzt; „aus der Akte nehmen“ nur
auf ausdrückliche Anweisung; ausgeschaltete Werkzeuge nennt die Lage, der Kern weist sie ab. Gegenproben 4 von 4 (nach Nachschärfen).
Bewusst anders: „In einem Tool öffnen“ und „Mail in die Akte“ ab Werk an (hier von Anfang an Teil des Co-Piloten).
Seite „Was kann die Private Akte?“ geprüft und neu veröffentlicht (https://claude.ai/artifact/SxcWr9PNW64LcHvCHdr497).

Prüfliste am Gerät dazu: „Sende der Hausverwaltung …“ (Haken an, Karte, „Jetzt senden“, steht unter Gesendet) · „Lösch den Newsletter“
(markieren: Haken im Postfach; Papierkorb mit Haken) · „Leg … ins Archiv“ · Entwurf mit Anlage.

## Wünsche an Private Brain Pro (1.0.65)

1. (Erledigt ohne Änderung dort: die Akte setzt die Haken über die Liste im Rahmen, wie die Brücke der Familienakte.)
2. Der Schalter für den eigenen ✦-Knopf im Rahmen bleibt (`pb_claude_knopf_aus`); die Akte setzt ihn in der App.
3. (Erledigt ohne Änderung dort: die Anlage wird im Schreibfenster gesetzt, als hätte die Person sie gewählt.)
4. Die offene Mail nach außen nennen (Kennung, Betreff), damit die Zeile „Offen: …“ sie zeigen kann.

## Prüfliste am Gerät (vor der Ausgabe, mit Klaus)

1. **Immer vorn:** Knopf und Fenster auf der Startseite, unter „Akten“, im Steckbrief, im Vollbild einer Unterlage, im Datei-Organizer,
   in Workflow PDF, im Kalender, in Private Brain (auch bei offener Mail), im Portemonnaie – klein, normal, voll. Tool öffnen und schließen:
   Fenster, Platz und Gespräch bleiben. In Private Brain steht **kein** zweiter ✦-Knopf.
2. **Wahl bleibt** (Maske/offen) nach Abschicken, Schließen, Neustart. **Schlüssel bleibt** nach Neustart und nach einem Update.
3. **„rechnet“** ist groß zu sehen; Kosten je Auftrag und Tagessumme passen zusammen.
4. **Akte:** Unterlage suchen und lesen (mit Maske: der Name wird gefunden, obwohl die KI ihn nicht sieht); Bereich, Person, Akte als Karte –
   bestätigen, nachsehen, zurücknehmen. Gesundheit bleibt gesperrt bis zum Ja. Titel und Bereiche stehen lesbar unter „Was hat die KI gesehen?“.
5. **Kalender:** „Erinnere mich morgen um 9 an …“ – Karte, bestätigen, steht im Kalender und in der Glocke; Notiz; „Was steht diese Woche an?“.
6. **Private Brain:** Mail suchen und lesen; Entwurf öffnet nach dem Tipp das Schreibfenster; eine Mail in die Akte übernehmen;
   „lösche …“ löscht **nichts** (Karte „markieren“, das Postfach geht auf).
7. **Portemonnaie:** „Was habe ich diesen Monat ausgegeben?“; „Trag 12,50 € Bäcker von heute ein“ – Karte, bestätigen, steht im Monat.
8. **Eingang:** „Was wartet im Eingang?“, Vorschläge bestätigen. **Workflow PDF:** „Öffne die Unterlage in Workflow PDF“ – springt nach dem
   Tipp dorthin, das Fenster bleibt. **Familienbüro:** wird aufgerufen, die Unterlage geht mit.
9. **Sprache:** Mikrofon im kleinen Fenster mit „Auf dem Gerät“ und mit Google.
10. **Kopf:** geteilter Bildschirm eine Reihe; am Handy „Private Akte Pro“ und darunter die Fassung ganz zu sehen.

## Stundennachweis

Gemessen an der Uhr der Sitzung: Beginn 01.12.2026 21:00 UTC (erste Nachricht), Ende = letzter Commit dieser Sitzung
(`git log -1 --format=%cI` auf dem Zweig). **Der Eintrag in KimHub fehlt noch** – Klaus: „KimHub-Einträge kommen später“. Nicht enthalten: Klaus' Zeit vor der ersten Nachricht. Die Spanne ist die Obergrenze von Klaus' Arbeitszeit an
dieser Sitzung (er liest und entscheidet mit; Pausen sind nicht abgezogen).

## Weiter

1. Prüfliste am Gerät, dann Ausgabe 0.9.21 auf Klaus' Wort (erst „Android-App signiert“ mit `veroeffentlichen = ja`, dann Windows).
2. Familienbüro: eigener Co-Pilot – `docs/BRIEF_FAMILIENBUERO_2026-12-02_EIGENER-COPILOT.md`.
3. Nach der engen Maske in der Familienakte (F1/F2, dort PR #279): Klon nachziehen, das eigene Tor der Akte gegen deren Maske halten.

## Startauftrag zum Einfügen

```
Repo Private-Akte. Lies CLAUDE.md (Abschnitt „Mit KI arbeiten – ein Co-Pilot“) und docs/BRIEF_ABSCHLUSS_2026-12-01_COPILOT-0.9.21.md.
Stand: Co-Pilot als Fassung 0.9.21 (Code 111) gebaut, nicht veröffentlicht, am Gerät ungeprüft.
1. Mit Klaus die „Prüfliste am Gerät“ aus dem Brief durchgehen (dafür einen signierten Bau ohne Veröffentlichen als Lauf-Anhang
   bereitstellen); Befunde beheben, je Befund eine Probe mit Gegenprobe.
2. Danach nur auf Klaus' Wort ausgeben: erst Android (veroeffentlichen = ja), dann Windows; Nachweis docs/VEROEFFENTLICHUNG-0.9.21.md.
3. Offen aus F1–F11: Bilder ins Fenster, „in eine E-Mail legen“ mit Anlage, Mail verschieben; Haken im Postfach, sobald Private Brain
   Pro `PBLiveMail.markieren` hat (Klon nachziehen). Datenschutzseite um den Co-Piloten ergänzen (Klaus' Blick).
Die KI schlägt nur vor und löscht nie. Keine Daten aus der Akte und kein Schlüssel in ein Repo oder in den Chat.
Proben mit erfundenen Daten; nichts ausgeben ohne Klaus' Wort. Codex ist raus.
Am Ende: Eintrag in KimHub (auch den fehlenden der Sitzung vom 01.12. nachts nachtragen: Beginn 21:00 UTC, Ende = letzter Commit
von PR „Mit KI arbeiten“), Abschlussbrief mit Stundennachweis und Startauftrag.
```
