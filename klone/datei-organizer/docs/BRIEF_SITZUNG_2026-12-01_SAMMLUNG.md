# Brief für die nächste Sitzung (Sammlung Klaus 30.11.2026)

Repos: Datei-Organizer, Private-Akte, Meine-Familienakte, Privat-Brain-Pro.
Stand: Datei-Organizer 0.4.30, Private Akte 0.9.16, Familienakte 2.28.83 – am 30.11. veröffentlicht (Android, Windows),
Downloads ohne Anmeldung geprüft. Nächste Fassungen: 0.4.31 (Code 71), 0.9.17 (Code 107), 2.28.84.

Regeln: sichtbare Änderungen erst als Vorschau, Klaus sagt Ja; Veröffentlichen nur auf sein Wort; Codex ist raus;
sparsam mit Tokens; Klone und byte-gleiche Bausteine nie von Hand ändern.

## 1. Erster Schritt: Sortierliste des Datei-Organizers (Bild Familienakte 2.28.83)

- **Sofort:** Kommt `organizer-index.json` auf irgendeinem Weg herein (Download, Teilen, Import, Pro-Tresor), nie als
  Unterlage zeigen („organizer index – unbekannter Dateityp“), sondern als Sortierung erkennen (Vorschläge an passende
  Eingänge) bzw. kurz sagen, was zu tun ist. Familienakte und Private Akte.
- **Direkter Weg:** Datei-Organizer Pro übergibt Dateien **und** Sortierung als ein Paket über den gemeinsamen Pro-Tresor
  (Fach `eingang-familienakte`, wie Private Brain Pro mit `familienakte-uebergabe.json`) an Familienakte Pro – und ebenso an
  Private Akte Pro. Die Akte holt es von selbst; kein Download, kein Import, kein Ordner wählen.
- **Übernahme (Klaus' Entscheidung 30.11. – nicht zurückdrehen):**
  1. Im Organizer von dir bestätigt oder von der großen KI eingeordnet (auch über beantwortete Rückfragen) = fertig, direkt
     abgelegt, kein zweites Gegenlesen.
  2. Abgelaufene Frist (Datum vorbei, z. B. Versicherung 2025): einfach ablegen, keine offene Frist, keine Erinnerung; Datum
     bleibt als Angabe.
  3. Kommende Frist: gleich als Frist mit Erinnerung anlegen.
  4. Nur Unsicheres bleibt in der Eingangszentrale.
  Das weicht bewusst von der „kontrollierten Übernahme“ der Familienakte ab – die Bestätigung ist schon im Organizer/bei der KI passiert.
- **Knopf „Sortierung speichern › Speichern unter …“:** im Organizer im Rahmen der Privaten Akte gleich entfernen (die
  direkte Übergabe genügt). Im eigenständigen Datei-Organizer erst entfernen (oder klein hinter „Mehr“), wenn der direkte Weg steht.

## 2. Familienakte: „So fängst du an“ nach Update/Neustart

Nach Neustart steht wieder „1 Speicherort wählen“, obwohl längst gewählt (darunter „Datentresor erneut verbinden“).
Schritte, die schon einmal erledigt waren, nicht wieder anbieten; dann nur „Tresor öffnen“ bzw. „erneut verbinden“.

## 2a. Familienakte: „App ändern“ – Vorschläge einzeln merken, bündeln, teilen (Klaus' Ja 30.11.)

Vorschau: Meine-Familienakte `docs/vorschau/app-aendern-vorschlaege.html` (PR #257, Klaus: „genau so“). Nur Familienakte,
Fenster ✦ „Mit KI arbeiten“ › „App ändern“ (`app/ki-auftrag-dialog.tsx`, `lib/ki-weg.ts`):
- Einsprechen/tippen → „＋ Als Vorschlag merken“ speichert einzeln (Zeit, Seite), Feld wird leer. Liste „Meine Vorschläge“ mit
  Haken, Stift (nacharbeiten), Papierkorb. Gespeichert im Speicher der App auf dem Gerät, nicht im Tresor.
- „Bündeln (n)“ → nummerierter Block (Kopf „Verbesserungsvorschläge Familienakte <Fassung> – <Datum>“), vor dem Senden änderbar;
  „Teilen …“ (Teilen-Fenster des Geräts, `app/teilen.ts`), Kopieren, Als Datei, An KI. Kein Erklärsatz zum Teilen.
- Nach dem Teilen bleiben die Vorschläge grau mit „geteilt am …“ stehen, löschbar.
- Beim Teilen Namen und andere persönliche Angaben verdecken (Maske `lib/maske.ts`, wie beim Weg zur KI) – nur verdecken,
  kein Rückweg nötig.

Eigener Brief dazu: [MAILKERN-UND-VORSCHLAEGE](BRIEF_SITZUNG_2026-12-01_MAILKERN-UND-VORSCHLAEGE.md).

## 2b. Private Brain Pro als Mail-Kern in Familienakte und Privater Akte (Klaus 30.11.)

Erst prüfen, was geht (kurzer Befund an Klaus), dann Vorschau, dann bauen.
- **Familienakte:** Mail-Teil von Private Brain Pro unsichtbar mit hinein – so wie Workflow PDF schon als Klon im Rahmen läuft
  (`public/apps/`, Brücke, eigener Speicher; Muster Private Akte `klone/privat-brain-pro`, App-Seite in der APK). Ganzes Paket:
  Postfach/Konten, Schreiben, Anhänge, Texterkennung, „KI beim Schreiben“ mit demselben Pseudonymisierungs-Kern (Maske, Firmen
  lesbar, Rückweg-Prüfung). Einbinden in der Kommunikationszentrale und überall, wo E-Mails entstehen oder verschickt werden
  (Korrespondenz `app/mail-versand.tsx`, E-Mail-Wege-Karte, Briefweg der Assistenz). Vorher prüfen: doppelte Wege (vorhandene
  Microsoft-Mail, Mail-App-Teilen) zusammenlegen statt verdoppeln; Größe von APK/Windows; Gmail-Anmeldung braucht einen
  OAuth-Client für die Kennung der Familienakte.
- **Entscheidung Klaus 30.11.:** die Sitzung entscheidet selbst, was davon in der Familienakte sinnvoll ist. Fest: die
  Familienakte bleibt der **einzige Speicher** (Tresor/Register der Akte); von Private Brain Pro kommt **nur die E-Mail-Technik**
  (Konten, Abruf, Senden, Anhänge, Texterkennung der Anhänge, KI beim Schreiben mit Maske) – kein eigener Katalog, keine eigene
  Suche, keine eigene Ablage, kein Tresor/Speicherort von Private Brain Pro. Mails und Anhänge landen im Eingang der Akte.
- **Auskunft nach Art. 15** (Plan Privat-Brain-Pro `BRIEF_SITZUNG_2026-11-29_AUSKUNFT-ART15.md`): in Private Brain Pro bauen
  und über den Klon in der Privaten Akte (Kommunikation über Private Brain) und mit dem Mail-Kern in der Familienakte nutzen.
- **Lokaler Assistent** (L0–L5): ein Sprachmodell auf dem Gerät, dem man Aufträge gibt (lesen, Entwurf schreiben, ordnen;
  Aussortieren nur mit Bestätigung) – gehört zu Punkt 4, ebenfalls über Private Brain Pro in beide Akten.

## 3. Eigene Spracherkennung auf dem Gerät (alle Pro-Apps, Android und Windows)

- Google bleibt wählbar; eigene Erkennung ohne Netz daneben. Einstellung „Spracherkennung fürs Mikrofon: Google · Auf dem
  Gerät (Stufe) · …“.
- Vermutung zu Windows (erst im Code prüfen): Familienakte nimmt dort die eingebaute Windows-Erkennung, die für Deutsch schwächer ist.
- Technik-Vorschlag: ein Baustein für Android und Windows (z. B. sherpa-onnx oder whisper.cpp) mit Whisper quantisiert;
  Parakeet (Deutsch?) mitprüfen. Stufen nach Gerätecheck (vorhanden: Bedeutungsmodelle, `pro-geraet.js`):
  klein = Whisper base (~80 MB, ~300 MB RAM), **mittel = Whisper small (~250 MB, ~600–900 MB RAM, Tab S6)**,
  groß = medium/large-v3-turbo (PC). Zahlen geschätzt, messen. Probelauf mit Testsatz zum Ausloten.
- Herunterladen einmal in den eigenen App-Speicher (SD nur wahlweise). Beim Start im Hintergrund vorladen, wenn genug Speicher
  frei ist; bereithalten, solange die App vorne ist; freigeben im Hintergrund oder bei Speichermangel. Andere Apps schließen
  geht unter Android nicht; nur eigene große Teile pausieren, wenn es eng ist; vorher freien Speicher prüfen, sonst Google.
- Tab S6: 6 GB, 60–70 % belegt → rund 1,8–2,4 GB frei.
- **Reihenfolge:** zuerst Datei-Organizer Pro, Private Akte Pro, Familienakte Pro (zum Testen), dann Private Brain Pro,
  Workflow PDF Pro, BookLedgerPro und die übrigen. Kern einmal bauen, byte-gleich mit Pin in die anderen Apps (Private Akte
  nur über ihre Klone).

## 4. Lokales großes Sprachmodell (LLM)

Mittleres, quantisiertes Modell eines guten Herstellers (Name vergessen – vorschlagen), größere Stufen wählbar nach Gerät.
Vorarbeit: Privat-Brain-Pro `BRIEF_SITZUNG_2026-11-29_LOKALER-ASSISTENT.md`, `docs/PLAN_2026-10-27_ANALYSE-MODELLE-SORTIERUNG-KI.md`.

## 5. Offen aus der Sitzung 29./30.11.

- Private Akte › Akten: Person/Akte umbenennen und entfernen (Unterlagen bleiben), Unterlagen per langem Druck ziehen und
  auf Person/Akte ablegen.
- Nachweise schreiben: Datei-Organizer `docs/VEROEFFENTLICHUNG-0.4.30.json` (Android Lauf 46335063472, Windows 46336832358,
  Commit 4b7a288), Private Akte `docs/VEROEFFENTLICHUNG-0.9.16.md` (Android 46336298345, Windows 46337353516, main 3680ec0),
  Familienakte `docs/VEROEFFENTLICHUNG-2.28.83.json` (Android 46339052226, Windows 46339723360, Marktplatz 46341561883,
  main 2abd8b4). SHA-256 (Anfang): DO apk 29033d30d9e9, exe d6e8f038599e; PA apk cabc356cd3e9, exe 29f659f0eff4;
  FA apk ab50af516e90, exe e520f74641b3.
- Private Brain Pro, noch offen (siehe `CLAUDE.md` dort):
  - Werkzeug „Auskunft nach Art. 15“ (Privat-Brain-Pro `BRIEF_SITZUNG_2026-11-29_AUSKUNFT-ART15.md`, erst Vorschau).
  - Lokaler Assistent L0–L5 (`BRIEF_SITZUNG_2026-11-29_LOKALER-ASSISTENT.md`, gehört zu Punkt 4).
  - Nach jeder neuen Fassung den Klon `klone/privat-brain-pro` in der Privaten Akte nachziehen (zuletzt @ f4057d0, 1.0.61).
- Private Brain Pro „KI beim Schreiben“ auf die verbesserte Maske bringen (Vorname allein, OCR-Straßen, Kennzeichen;
  Firmen/Berufe kein Leck).
- Am Gerät prüfen: große KI in Teilen zu 20 (Absturz ab 33 Dateien am Tab S6 weg?), Eingang ohne schon sortierte
  Unterlagen, „Nicht zugeordnet“ / „noch in keiner Akte“.
- Lokale Probe der Privaten Akte bricht im Container um Mitternacht UTC im Kalender ab (Zeitzonenrand), in der CI grün.
