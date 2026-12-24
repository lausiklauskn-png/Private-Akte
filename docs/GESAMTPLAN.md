# Gesamtplan aller Pro-Apps (Stand 01.12.2026, Klaus: „alle Pläne zusammen, einen einzigen Plan, der Reihe nach“)

Ein Plan statt vieler Briefe. **Der Reihe nach abarbeiten**; erledigte Punkte hier abhaken (Datum, PR), neue Wünsche hier eintragen.
Die Einzelbriefe bleiben als Nachschlagewerk (Pfade in Klammern). Regeln für jede Sitzung: Deutsch, Schritt für Schritt; Sichtbares
erst als Vorschau, Klaus sagt Ja; veröffentlichen nur auf Klaus' Wort; Klone und byte-gleiche Bausteine nie von Hand ändern; keine
Schlüssel im Chat; Codex ist raus; Qualität vor Menge – wird es zu viel, Brief schreiben und sauber aufhören.

## Erledigt bis 01.12.2026 (nicht wieder anfangen)

- Whisper und gemeinsame Ablage `KI-Modelle` in allen Pro-Apps (Nachtsitzung 01.12., u. a. Familienakte 2.28.87, Private Brain Pro 1.0.62,
  Workflow PDF Pro 1.0.21 veröffentlicht).
- Update-Fähnchen über family-projekt.de in allen Pro-Apps gebaut; Schlüssel, Geheimnisse (`UPDATE_SIGNING_KEY`, `UPDATE_UPLOAD_KEY`) und
  Server-Ordner für Rezeptbuch, Mixarium, Familienbüro, Private Brain Pro, Workflow PDF Pro am 01.12. eingerichtet (Brief Sage
  `BRIEF_SITZUNG_2026-12-02_UPDATE-FAEHNCHEN-ALLE-PRO-APPS.md` vollständig abgearbeitet).
- Gemeinsamer Pro-Tresor `SD-Karte/Family_Projekt_de` am Tablet: Familienakte, Private Brain Pro, BookLedgerPro, Workflow PDF Pro,
  Private Akte (Eingangsfach) verbunden; Kopie der Private Akte in `SD-Karte/Private-Akte-Kopie`.
- Organizer-Sortierung nie als Unterlage, direkter Weg Datei-Organizer Pro → Akten über den Pro-Tresor, „App ändern“, E-Mail in der
  Familienakte (Android), Nachweise 2.28.83 / 0.4.30 / 0.9.16.

## Die Reihe

### 1 · Sichern und ausgeben (Klaus, klein)
1. Ordner `Family_Projekt_de`, `Private-Akte-Kopie`, `Download/Schluessel-Sicherung` und `Dokumente/Familienbuero` auf die externe
   Festplatte kopieren; Passphrasen getrennt auf Papier.
2. Bei der **nächsten Ausgabe** jeder App (Rezeptbuch, Mixarium, Familienbüro, Private Brain Pro, Workflow PDF Pro) prüfen, dass der Schritt
   „Update-Server“ läuft und der Feed von außen lesbar ist; diese erste Fassung einmal von Hand installieren – ab der danach kommt das Fähnchen.
3. Datei-Organizer Pro verbindet sich beim ersten echten „An die Private Akte/Familienakte“ mit `Family_Projekt_de` (kein Test-Stapel).

### 2 · Gerätetests und kleine Fehler
1. Gerätetest Familienakte (Postfach, Schreibhilfe, „In die Akte“, Internetschalter, „App ändern“), große KI in Teilen zu 20, Whisper am
   Tab S6 (Meine-Familienakte `docs/BRIEF_SITZUNG_2026-12-01_NACH-2.28.85.md` Punkt 1).
2. ~~Familienakte: „So fängst du an“ zeigt nach Neustart wieder „Speicherort wählen“~~ – **erledigt** mit 2.28.84 (Speicherort gemerkt,
   `app/erste-schritte.tsx`; festgestellt 01.12.).
3. ~~Familienakte: „Alle Konten“ legt ein Verzeichnis auf dem Gerät an – einmal fragen~~ – **Klaus 01.12.: bleibt** (12 Monate), aber gelöschte Mails
   müssen auch dort weg; „Alle Konten“ heißt „Alle Postfächer“. Gebaut in Private Brain Pro PR #180 (siehe 3.1), Klon in der Akte @ `40ec8b0`. **Ausgegeben 01.12.** (Private Brain Pro 1.0.63, Private Akte 0.9.20, Familienakte 2.28.88).
4. ~~Private Akte: Person/Akte umbenennen und entfernen (Unterlagen bleiben), Unterlagen per langem Druck ziehen~~ – **erledigt, ausgegeben 01.12. mit 0.9.20** (am Gerät ungeprüft): Stift am Pfad unter „Akten“ – Name/Rolle bzw. „Wem gehört
   sie?“, „Dieselbe Person wie … · Zusammenlegen“ (Klaus' Bild: „Herr Nitzsche“ = „Klaus Nitzsche“), „… entfernen“ (Akten einer Person werden
   gemeinsam); Zeile lange drücken und auf Person/Akte im Baum ziehen. Probe 575 grün.
5. ~~Tresor-Einstellungen an einem Ort~~ – **erledigt, ausgegeben 01.12. mit 0.9.20** (Klaus 01.12., Bilder vom Tablet) – Einrichtung steht heute unter Importieren/Exportieren,
   App-Tresor gegen Pro-Tresor ist unklar, der Weg soll vorgegeben sein; „Der Tresor – der einzige Speicher“ in „Wo liegt was?“ zeigt
   keine Einstellung. Erst Vorschau.
   Gebaut (PR #134): der Schild-Knopf oben (vorher „Exportieren“) heißt „Tresor & Sicherung“
   und öffnet ein Fenster: Die Akte (fest, nichts zu wählen) · Pro-Tresor (nur App: „Briefkasten der anderen Pro-Apps“, Verbinden/Entsperren/
   Jetzt holen) · Kopie · Backup (erstellen, einlesen, Akte leeren). Auch über den Schild am Kasten „Der Tresor“ und „Sicherung“ in „Wo liegt was?“.
   Importieren bleibt fürs Hereinholen von Dateien. Probe 581 grün, `test-native` 51 grün.
6. ~~Schein-Personen unter „Akten“~~ – **erledigt, ausgegeben 01.12. mit 0.9.20.** (Klaus 01.12., Bild:) unter „Akten“ stehen Einträge als Personen, die keine sind („Familie der“, „Versicherung/Rechtsanwalt“);
   **Ursache gefunden und behoben (01.12., im selben PR):** „Einordnen“ trug die Person aus der Organizer-Notiz ins Feld „weitere Person“
   ein, jedes „Speichern“ legte daraus still eine Person an. Jetzt nur grauer Vorschlag. Vorhandene aufräumen: Stift (Punkt 4).

### 3 · Private Brain Pro (danach Klon in der Private Akte und Mail-Seite der Familienakte nachziehen)
1. ~~„KI beim Schreiben“ auf die verbesserte Maske (Vorname allein, OCR-Straßen, Kennzeichen; Firmen/Berufe kein Leck)~~ – **erledigt, ausgegeben 01.12.**
   Private Brain Pro PR #180: Maske der Familienakte byte-gleich mit Pin (`assets/maske/`), Sortier-Kern mit `echteLecks`,
   dazu „Alle Postfächer“ und gelöschte Mails verlassen das Verzeichnis (wöchentlicher ganzer Lesedurchgang). Klon in der Private Akte nachgezogen
   (PR #134), Mail-Seite der Familienakte nachgezogen (Meine-Familienakte PR #273). **Offen:** Leerzeichen nach Straße im verdeckten Text
   („⟦ADRESSE-1⟧in Kiel“, vermutlich Modul 25). Ausgegeben 01.12. auf Klaus' Wort: Private Akte 0.9.20, Private Brain Pro
   1.0.63, Familienakte 2.28.88 (Nachweise je Repo unter `docs/VEROEFFENTLICHUNG-…`).
2. Einfachheit E1–E16 (Reihenfolge im Brief 2.28.85, Abschnitt „Plan Einfachheit“).
3. Werkzeug „Auskunft nach Art. 15“ (Privat-Brain-Pro `BRIEF_SITZUNG_2026-11-29_AUSKUNFT-ART15.md`), danach in Familienakte und Private Akte.

### 3a · „Mit KI arbeiten“ – ein Co-Pilot für alles (Klaus 01.12.2026 abends)
Dasselbe Werkzeug wie in der Familienakte (2.28.89–2.28.91: Direkt mit Claude, Vorschläge als Karte, „Gibt es Post?“, Mail) und in Private
Brain Pro (1.0.64) als **ein** kleiner Co-Pilot in der Private Akte: klein nur die Eingabe mit Sprache, größer gezogen das ganze Fenster; er
bleibt über allen Tools liegen (Datei-Organizer, Workflow PDF, Kalender, Private Brain, Portemonnaie) und ist mit ihnen verbunden; Familienbüro
nur aufrufen/übergeben. Kern nicht neu schreiben (aus dem Klon der Familienakte bündeln). Abo-Weg später. Erst Fragen klären und Vorschau
(`docs/BRIEF_SITZUNG_2026-12-02_MIT-KI-ARBEITEN-COPILOT.md`, mit Startauftrag).

**Erledigt: ausgegeben als 0.9.21 (Code 111) am 02.12.2026 auf Klaus' Wort, ohne Gerätetest** (Nachweis `docs/VEROEFFENTLICHUNG-0.9.21.md`). Klaus' Entscheidungen: jede
App hat ihren **eigenen** KI-Kern (hier `src/kikern/`), andere Anbieter später möglich, die KI löscht nie, Maske nur für Angaben zu Personen.
Offen: Prüfliste am Gerät → Ausgabe auf Klaus' Wort; Bilder, „in eine E-Mail legen“ mit Anlage, Mail verschieben; Haken im Postfach
(Private Brain Pro 1.0.65); eigener Co-Pilot im Familienbüro (`docs/BRIEF_FAMILIENBUERO_2026-12-02_EIGENER-COPILOT.md`).
Abschluss: `docs/BRIEF_ABSCHLUSS_2026-12-01_COPILOT-0.9.21.md`.

### 4 · Windows gleichziehen
1. Mail unter Windows: Private Brain Pro am PC bestätigen (Telekom, info@, Gmail), dann Familienakte und Private Akte auf denselben Weg
   (Brief 2.28.85 Punkt 5).
2. Private Akte Pro vollständig: jedes integrierte Tool (Workflow PDF, Private Brain mit Mail, Portemonnaie, Datei-Organizer) in APK und
   Windows prüfen, Lücken nennen; Karte „Familienbüro“ (erklärt, Links zum Herunterladen, anderes Büro-Programm verknüpfbar) – Vorschau.

### 5 · Geld: Portemonnaie und BookLedgerPro
0. **Haushaltsbuch im Portemonnaie, sieben Runden** (`docs/PLAN_2026-12-24_HAUSHALTSBUCH.md`; Runde 1 in 0.9.69).
1. Portemonnaie gibt den Monat über den Pro-Tresor, Ziel-Buchhaltung wählbar, Herkunft in BookLedgerPro sichtbar
   (`docs/PLAN_2026-12-01_PORTEMONNAIE-UEBER-TRESOR.md`).
2. BookLedgerPro Neuausrichtung, Rest nach der Kasse: Geldkarte, Steuer-Rücklage, Regel-Paket je Jahr, ELSTER über Windows
   (BookLedgerPro `docs/design/BAUPLAN-NEUAUSRICHTUNG-2026-11-09.md`; TSE-Frage Alis-Moderaum mit Steuerberater).

### 5a · Rezeptbuch: „Quanto costa?“
Kostenrechner je Rezept: Rechner-Knopf, Fenster mit Zutaten und Mengen (folgt den Portionen), Einkauf per Sprache mit Packungsgröße und
Preis, Kosten fürs Gericht und pro Portion als Wert am Rezept. Erst Vorschau (Mein-Rezeptbuch `docs/PLAN_2026-12-01_QUANTO-COSTA.md`).

### 6 · Familienbüro im Pro-Tresor
Eigene Ablage, Eingangsfach, Rundweg Akte → Familienbüro → Akte als neue Fassung (Familienbuero-Pro `docs/plans/PLAN_PRO-TRESOR.md`).

### 7 · Größere Vorhaben (je mit eigener Plan-/Vorschausitzung)
1. Familienakte Bilder: Fragen F1–F8 an Klaus, dann Vorschau (Meine-Familienakte `docs/PLAN_2026-11-12_BILDER.md`).
2. Microsoft-Mail (Entra, `Mail.Read`/`Mail.Send`) – Termin mit Jens (Meine-Familienakte `docs/PLAN_2026-11-12_MICROSOFT-MAIL-ENTRA.md`,
   Privat-Brain-Pro `docs/PLAN_2026-11-12_MICROSOFT-KONTEN.md`).
3. Lokaler Assistent L0–L5 mit lokalem Sprachmodell (Privat-Brain-Pro `BRIEF_SITZUNG_2026-11-29_LOKALER-ASSISTENT.md`; L0 braucht Klaus' Ja).
4. Tresor-APK auf Handy und Tablet, Festplatte lesen, `.age` öffnen, Schlüssel dauerhaft verschlüsselt (Datei-Organizer
   `docs/PLAN_MEIN-TRESOR-APK.md`; Repo „Mein-Tresor“ zuerst ansehen).

### Ohne Termin (Forschung, Sage-Protokol)
Mycel-Schichten, Pilz-Wirtschaft, Semantik-Krypto, fremde Apps aufnehmen, Papers – nur auf Klaus' Anstoß.
