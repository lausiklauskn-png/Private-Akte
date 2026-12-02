# Brief: Mail-Kern von Private Brain Pro, Art. 15, „App ändern“ (Klaus 30.11.2026)

Eigener Auftrag, getrennt vom Brief `BRIEF_SITZUNG_2026-12-01_SAMMLUNG.md` (dort Punkte 2a/2b, gleicher Inhalt).
Repos: Meine-Familienakte, Privat-Brain-Pro, Private-Akte. Stand: Familienakte 2.28.83, Private Brain Pro 1.0.61,
Private Akte 0.9.16 (Klon `privat-brain-pro` @ f4057d0). Nächste Fassungen: 2.28.84, 1.0.62, 0.9.17.

Regeln: erst prüfen und kurzer Befund an Klaus, dann Vorschau, dann bauen; Veröffentlichen nur auf Klaus' Wort; Klone und
byte-gleiche Bausteine nie von Hand ändern; Codex ist raus; sparsam mit Tokens.

## 1. Familienakte: „App ändern“ – Vorschläge einzeln merken, bündeln, teilen (Klaus' Ja)

Vorschau `docs/vorschau/app-aendern-vorschlaege.html` (Familienakte PR #257, Entwurf; Klaus: „genau so“).
Fenster ✦ „Mit KI arbeiten“ › „App ändern“ (`app/ki-auftrag-dialog.tsx`, `lib/ki-weg.ts`), nur Familienakte:
- „＋ Als Vorschlag merken“ speichert einzeln (Zeit, Seite), Feld wird leer; Liste „Meine Vorschläge“ mit Haken, Stift, Papierkorb;
  Speicher der App auf dem Gerät, nicht im Tresor.
- „Bündeln (n)“ → nummerierter Block (Kopf „Verbesserungsvorschläge Familienakte <Fassung> – <Datum>“), änderbar; dann
  „Teilen …“ (`app/teilen.ts`), Kopieren, Als Datei, An KI. Kein Erklärsatz zum Teilen.
- Nach dem Teilen grau „geteilt am …“, löschbar.
- Beim Teilen Namen und persönliche Angaben verdecken (`lib/maske.ts`), nur verdecken, kein Rückweg.

## 2. Familienakte: Mail-Technik von Private Brain Pro unsichtbar mit hinein

**Fest (Klaus 30.11.):** Die Familienakte bleibt der **einzige Speicher** (Tresor/Register der Akte). Von Private Brain Pro kommt
**nur die E-Mail-Technik**: Konten (IMAP/SMTP, Gmail, Telekom …), Abruf, Lesen, Schreiben, Senden, Anhänge, Texterkennung der
Anhänge, „KI beim Schreiben“ mit demselben Pseudonymisierungs-Kern (Maske, Firmen lesbar, Rückweg-Prüfung). Kein Katalog, keine
eigene Suche, keine Ablage, kein Speicherort/Tresor von Private Brain Pro. Mails und Anhänge gehen in den Eingang der Akte.
Was sonst sinnvoll ist, entscheidet die Sitzung selbst.
- Bauweise wie Workflow PDF in der Familienakte (Klon byte-gleich, Brücke, eigener Speicher nur für Konten/Entwürfe) bzw. wie
  Private Akte `klone/privat-brain-pro` (App-Seite in der APK, Java-Paket aus dem Pin über `klon-quellen.mjs`).
- Einbinden: Kommunikationszentrale und überall, wo E-Mails entstehen oder verschickt werden (Korrespondenz `app/mail-versand.tsx`,
  E-Mail-Wege-Karte `app/email-wege-karte.tsx`, Briefweg der Assistenz, Teilen an Mail).
- Vorher prüfen: vorhandene Wege (Microsoft-Mail mit Kalender-Anmeldung, Mail-App-Teilen, Private Brain Pro → Fach
  `eingang-familienakte`) zusammenlegen statt verdoppeln; Größe von APK/Windows; Gmail braucht einen OAuth-Client „Android“ für
  die Kennung der Familienakte (SHA-1 aus der Signier-Identität, bei Klaus anlegen lassen); Windows: Java-Engine von Private Brain Pro.

## 3. Auskunft nach Art. 15

Plan: Privat-Brain-Pro `BRIEF_SITZUNG_2026-11-29_AUSKUNFT-ART15.md` (erst Vorschau). In Private Brain Pro bauen; dann in der
Privaten Akte über den Klon (Kommunikation über Private Brain) und in der Familienakte über den Mail-Kern (Punkt 2).

## 4. Lokaler Assistent (später)

Sprachmodell auf dem Gerät mit Aufträgen (lesen, entwerfen, ordnen; aussortieren nur mit Bestätigung):
Privat-Brain-Pro `BRIEF_SITZUNG_2026-11-29_LOKALER-ASSISTENT.md`; über Private Brain Pro in beide Akten.
