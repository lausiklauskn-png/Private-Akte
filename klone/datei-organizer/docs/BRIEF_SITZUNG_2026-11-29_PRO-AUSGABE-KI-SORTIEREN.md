# Brief: „Mit großer KI sortieren“ in die Pro-Apps bringen, mit echten Daten prüfen, abschließen

Klaus ist kein Programmierer: Deutsch, kurz, wenig Ausgabetext. **Weiterbauen, nicht in Tests verheddern** (Klaus 28.11.: „damit wir zum
Ende kommen“). Kleine Verbesserungen danach.

## Stand (28.11.2026 abends)

Alles auf `main`, nichts als App ausgegeben, am Gerät nur die Web-App (Basic) des Organizers gesehen.

- **Datei-Organizer** (#94, #95; Basic über Pages): „Mit großer KI sortieren“ mit Auge/Stift/Papierkorb an jeder Plan-Zeile,
  „KI fragt erst nach“ (Haken, ab Werk an; `rueckfragen` in `lib/ki-sortieren.ts`), „Wer ist wer?“ (Platzhalter → echte Angaben, nur auf dem
  Gerät; Fragen der KI einfügen = lesbar mit echten Namen), „Antwort der KI“ über dem Feld, Lehrfälle als Datei speichern.
  Doppelte: Auge an jeder Seite, „Beide behalten“ (`ALLE_BEHALTEN` in `lib/einlesen.ts`). Stift: „Was ändern?“, Feld „Person (betrifft)“
  mit Namensvorschlägen. Klaus' Gerätetest am Tablet (Basic): „ganz gut, Workflow einfach“.
- **Familienakte** (#243, #244): KI-Sortieren im Eingang, Lehrfälle speichern. **Kern noch alt:** ohne `rueckfragen`, ohne „Wer ist wer?“.
- **Private Akte** (#108, #109): KI-Sortieren im Eingang, Lehrfälle speichern. Ebenso ohne Rückfragen und „Wer ist wer?“.
- Lehrfälle vom Gerät: 15, kein Fehlermuster (`node scripts/fehlermuster.mjs`). Nachlernen erst ab 10 gleichen Fehlern – **nicht jetzt**.

## Zu tun (der Reihe nach, je Schritt frisch von origin/main, Proben grün, selbst mergen)

1. **Gleichziehen in Familienakte und Private Akte** (nur übernehmen, nicht neu erfinden):
   - Familienakte: `node tools/sortierkern-nachziehen.mjs` (bringt `rueckfragen`), im Eingang-Fenster Haken „KI fragt erst nach“ (ab Werk an),
     „Wer ist wer?“ mit Fragen-Feld (aus `src/ki-sortieren.tsx` des Organizers abschauen), Auge an der Plan-Zeile (Vorschau der Unterlage).
   - Private Akte: Klon `datei-organizer` nachziehen (`tools/klon-nachziehen.mjs`, dann `npm run bau`), dieselben drei Teile im Fenster
     `fKiSort`/`T().kisort` (`src/tresor.ts`, `app.js`).
   - **Organizer im Rahmen der Privaten Akte (Klaus 28.11.: „ganz wichtig“)** – die Private Akte hat ihren eigenen Datei-Organizer (Klon im
     Rahmen, eigener Speicher `PrivateAkteOrganizer1`). Er muss am Ende alles haben, was der eigenständige Organizer heute hat: Karte „Mit großer
     KI sortieren“ samt **Pseudo-Kern** (`lib/pseudo/`, Modul 25 unter `vendor/maske/`) und **KI-Kern** (`lib/ki-sortieren.ts`), Rückfragen,
     „Wer ist wer?“, Lehrfälle (`pa_…`-Speicher durch die Brücke), Doppelte „Beide behalten“, Stift „Person (betrifft)“. Prüfen: (a) nach dem
     Nachziehen läuft die Karte im Rahmen (lädt `vendor/maske/25_pseudonym.js` über `<base>` und den `~rahmen`-Pfad, `rahmen/organizer-bruecke.js`);
     (b) `tools/native/web-paket.mjs` nimmt `vendor/maske/` mit in APK und Windows; (c) „Alles übernehmen“ im Rahmen und danach „An die Private
     Akte übergeben“ bringt die Einordnung mit. Probe in `tests/probe.cjs` (KI-Karte im Rahmen: Auftrag ohne Klartext-Namen).
   - **Familienakte, Knopf ✦ unten rechts „Mit KI arbeiten“ (Klaus 28.11.: „da muss dieser Kern auch mit rein“).** Heute öffnet er
     `app/ki-auftrag-dialog.tsx` (`openChatGPTEdit` in `app/health-portal.tsx`) auf dem älteren Weg `lib/ki-auftrag.ts`. Umstellen auf denselben
     Ablauf wie beim Sortieren: Brief oder Dokument hinein → **pseudonymisiert mit dem Pseudo-Kern** (`lib/pseudokern/`, Pin aus PseudoDoc;
     Firmen lesbar) → Klick auf den Anbieter (Claude/ChatGPT/Gemini, kopieren + Seite öffnen) oder „Als Datei“ → Antwort einfügen →
     **Rückweg-Prüfung** (`rueckwegPruefen`) → echte Angaben wieder drin → der Text steht **genau dort, wo er bearbeitet werden sollte**
     (Entwurf/Feld, aus dem der Auftrag kam). Dazu „KI fragt erst nach“ und „Wer ist wer?“ wie im Organizer. Nichts neu erfinden: das
     Pseudo-Fenster (`app/pseudo-knopf.tsx`, Briefweg „Antwortbrief“) nutzt den Kern schon – ✦ soll dieselbe Mechanik nehmen, keine zweite.
     **Highlight (Klaus 28.11.): Sprechen statt Tippen.** Im Feld von ✦ diktiert man den Auftrag frei, z. B. „Schreib bitte an die Firma X
     einen Brief wegen meiner Versicherung, Kundennummer …, Rechnungsnummer …, Wohnort …“. Was gesprochen ist, wird **gleich im Feld
     pseudonymisiert** angezeigt (Namen, Nummern, Anschrift als Platzhalter, Firmen lesbar) – mit „Was sieht die KI?“ und „Wer ist wer?“
     daneben. Ein Klick auf den Anbieter schickt nur das; die Antwort (Brief, Mail, Antwort auf eine Frage) kommt über die Rückweg-Prüfung
     mit den echten Angaben zurück. **Rückweg nicht vergessen.** Ein Feld, wählbar wofür: Sortieren, E-Mail, Brief, sonstige Dokumentation.
     Diktat: das vorhandene Mikrofon der Familienakte (`DictationButton`, Androids Sprachfenster in der App).
     **Dateien dazu (Klaus 28.11.):** im selben Feld „Dateien hinzufügen“ (mehrere: Text, PDF, Foto/Scan, Word, .eml). Jede Datei wird gelesen
     (Textebene, sonst Texterkennung auf dem Gerät – die vorhandenen Bausteine: `pdfText`/`ocrZeilen` in `app/ki-auftrag-dialog.tsx`,
     im Organizer `src/pdf.ts`/`src/vendor.ts`), als Stück D01, D02 … pseudonymisiert und mit dem gesprochenen Auftrag zusammen in **einem**
     Auftrag hinaus. Antwort zurück über die Rückweg-Prüfung wie oben. Kein neuer Leser: dieselben Bausteine, die schon da sind.
   - **Private Brain Pro, Mail › „KI beim Schreiben“ (Klaus 28.11.: „direkt als Auftrag, in der neuesten Fassung“).** Heute
     `native/native-mail-ai.js`: Modul 25 verdeckt, Mistral oder Abo, keine Rückweg-Prüfung. Umstellen auf den Ablauf des Organizers:
     Pseudo-Kern aus PseudoDoc mit Pin dazu (Modul 25 bleibt byte-1:1, Drift-Guard), **Klick auf den KI-Anbieter** (Claude/ChatGPT/Gemini:
     kopieren + Seite öffnen) oder „Als Datei“, „KI fragt erst nach“, Antwort einfügen, Rückweg-Prüfung, echte Angaben zurück, Text steht im
     Schreiben-Fenster der Mail. „Wer ist wer?“ nur auf dem Gerät. Mistral mit eigenem Schlüssel darf bleiben (dann ebenfalls über Kern und
     Rückweg-Prüfung). Gilt für Antworten und neue Mails. Danach Klon `privat-brain-pro` in der Privaten Akte nachziehen. Fassung 1.0.61.
2. **Pro-Fassungen bauen** (Klaus' Wort zum Ausgeben einholen, erst dann veröffentlichen):
   - Datei-Organizer **0.4.26** (Code 66): Android + Windows; in der App „Lehrfälle speichern“ über „Speichern unter …“ (`nativSpeichern`) prüfen.
   - Familienakte **2.28.80**, Private Akte **0.9.13** (Code 103), Private Brain Pro **1.0.61**. Reihenfolge je App: erst Android, dann Windows (nie gleichzeitig).
3. **Ein Prüflauf mit echten Daten (auch durch den Organizer in der Privaten Akte) und echtem Tresor** (Klaus am Gerät, ein Durchgang, kein Proben-Marathon): ein echter Ordner im Organizer Pro
   → KI sortieren (mit Rückfragen) → übernehmen → an Familienakte/Private Akte übergeben → dort im Eingang ankommen und ablegen → im Tresor
   (SD/Gerät) wiederfinden. Was hakt, notieren und **nur Blocker** gleich beheben; alles andere in eine Liste für danach.
4. **Abschluss:** Nachweise `docs/VEROEFFENTLICHUNG-<fassung>` je App, CLAUDE.md der drei Repos kurz nachführen, Abschlussbrief.

## Grundsatz: ein Weg zur KI, überall wo geschrieben wird (Klaus 28.11.)

Klaus: „Das hat beim Datei-Organizer sehr gut funktioniert – gern auch in Familienakte, Private Akte und Private Brain Pro, genau an den
Stellen, wo es benötigt wird.“ Überall, wo eine Mail oder ein Brief beantwortet oder geschrieben und mit KI weiterbearbeitet wird, gilt
**derselbe Ablauf**: pseudonymisieren mit dem **Pseudo-Kern aus PseudoDoc** (`lib/pseudo/` bzw. `lib/pseudokern/`, byte-gleich mit Pin,
Firmen lesbar) → Klick auf den Anbieter oder „Als Datei“ → „KI fragt erst nach“ → Antwort einfügen → **Rückweg-Prüfung** → echte Angaben
zurück → Text steht wieder an der Stelle, von der er kam. Nebeneinander zwei Klappfenster wie im Organizer: **„Was sieht die KI?“**
(genau der kopierte, pseudonymisierte Text zum Durchscrollen und Kopieren) und **„Wer ist wer?“** (nur auf dem Gerät). Keine zweite Mechanik je App.

| App | Stelle | Stand 28.11. | Schritt |
|---|---|---|---|
| Familienakte | Knopf ✦ „Mit KI arbeiten“ (`app/ki-auftrag-dialog.tsx`) | alter Weg `lib/ki-auftrag.ts` | oben in 1 (diese Sitzung) |
| Familienakte | Pseudo-Fenster / Briefweg „Antwortbrief“ (`app/pseudo-knopf.tsx`), Mail-Versand (`app/mail-versand.tsx`) | Pseudo-Kern drin, ohne Rückfragen/„Wer ist wer?“ | in 1 mitziehen |
| Private Akte | Eingang „Mit großer KI sortieren“, Organizer im Rahmen; Mail über Private Brain Pro im Rahmen | KI-Sortieren drin | in 1; Mail kommt mit dem Klon von Private Brain Pro |
| Private Brain Pro | Mail › „KI beim Schreiben“ (`native/native-mail-ai.js`, Gegenlesen/Entwurf, Mistral oder Abo) | **alter Stand:** nur Modul 25, keine Rückweg-Prüfung, kein „Wer ist wer?“, keine Rückfragen | oben in 1 (diese Sitzung); danach Klon in der Privaten Akte nachziehen |

Private Brain Pro: Modul 25 bleibt byte-1:1 (Drift-Guard); der Pseudo-Kern kommt zusätzlich mit Pin dazu, nicht als Abwandlung.

## Danach (nicht in dieser Sitzung)

Nachlernen aus Lehrfällen (Brief `docs/BRIEF_SITZUNG_NACH-GERAETETEST_LEHRFAELLE.md`, Schritte 2–3), sobald genug echte Korrekturen da sind;
weitere kleine Wünsche aus dem Gerätetest.

## Startauftrag

```
Lies im Datei-Organizer docs/BRIEF_SITZUNG_2026-11-29_PRO-AUSGABE-KI-SORTIEREN.md und arbeite „Zu tun“ der Reihe nach ab.
Weiterbauen, keine zusätzlichen Testrunden. Freibrief für Entscheidungen, tokensparend, kurze Antworten.
Je Schritt frisch von origin/main, Proben grün, selbst mergen. Veröffentlichen erst nach meinem Wort.
```
