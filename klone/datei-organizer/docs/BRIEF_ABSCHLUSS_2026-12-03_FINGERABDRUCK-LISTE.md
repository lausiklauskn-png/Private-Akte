# Abschluss 03.12.2026 – Datei-Organizer 0.4.33: Abgleich mit der Fingerabdruck-Liste der Familienakte

Auftrag: Plan der Privaten Akte `docs/PLAN_2026-12-03_VERTEILUNG.md`, Abschnitte „Format der Fingerabdruck-Liste“ und „S2“
(Klaus 03.12.: selbstständig, zusammenführen und veröffentlichen). Gebaut gegen das festgelegte Format (Fassung 1), nicht auf die
Familienakte gewartet; geprobt mit einer gestellten Liste.

## Was gebaut ist

- **Kern** `lib/akte-abgleich.ts` (rein, ohne Browser): `listeLesen` (Format `fingerabdruecke`, Fassung 1; unbekannte Felder übergangen,
  Einträge ohne gültige `sha256` übergangen, `fassung` > 1 → nicht benutzen mit Hinweis), `listenZusammen` (eine Liste je Gerät),
  `akteAbgleichen` setzt `Datei.inAkte`:
  - gleiche `sha256` → **„schon in der Akte“** (geht nicht an die Familienakte),
  - gleiche `pdfKennung` (Herkunft aus `lib/pdfkennung.ts`) bei anderer Prüfsumme → **„ähnlich wie … in der Akte“**; eine Kennung, die
    mehr als 20 Einträge der Akte teilen, wird übergangen (feste Gerätekennung, wie in `lib/aehnlich.ts`),
  - sonst gleicher Absender + gleiches Datum (nur sicheres Datum, nicht das Änderungsdatum der Datei) + ähnlicher Titel (Dateiname ohne
    Kopie-Zusatz, PDF-Titel oder Betreff gegen `titel`; enthält einander oder mindestens 2 und die Hälfte der Wörter gleich) → ähnlich.
  Gesperrte Dateien bleiben unberührt. Ohne Liste fallen alte Marken weg (= wie heute).
- **Android (Pro):** `DoTresorPlugin.fingerabdruecke()` liest **nur** Einträge namens `fingerabdruecke-familienakte.json` im Fach
  `familienakte`, geschrieben von der Familienakte (eine je Gerät, je höchstens 16 MB, höchstens 8), nie die Akte selbst, schreibt nichts,
  öffnet keinen Dialog. Ist der Tresor gesperrt: leere Antwort mit Zustand.
- **Ablauf in der App** (`src/app.tsx`, `src/pro-tresor.ts` `akteListeHolen`): beim Start und nach jedem Einlesen still nachsehen – nur
  wenn der Tresor schon offen ist (kein Passwort-Dialog mitten im Einlesen). Auf der Seite Sortieren die Karte **„In der Familienakte“**
  (`[data-akte-abgleich]`) mit Knopf „Mit der Familienakte abgleichen“ (verbindet/entsperrt wie beim Übergeben) bzw. „Neu abgleichen“.
  Darin, wie bei den eigenen Doppelten: „n schon in der Akte – gehen nicht mit“ (mit „Aus dem Organizer“), je ähnlicher Datei **Auge**
  (Steckbrief mit Grund), **Beide behalten** (gemerkt in `datei-organizer-akte-behalten`, Pfad + Prüfsumme; die Datei geht dann mit),
  **Weglassen** (aus dem Organizer, Original bleibt). Marke an der Zeile („schon in der Akte“ / „ähnlich wie in der Akte“), Zeile im
  Steckbrief, Zahl im Überblick („n in der Akte“).
- **Übergabe:** an die Familienakte (Pro-Tresor, auch Rahmen „Familienakte“) gehen „schon in der Akte“ und noch nicht entschiedene
  ähnliche nicht mit; die Meldung nennt die Zahl. An die Private Akte ändert sich nichts (die Liste ist die der Familienakte).
- **Unverändert:** Basic (Browser) und Windows (kein Pro-Tresor), ältere Hülle ohne die Methode, Tresor nicht verbunden. Das Index-Format
  (`organizer-index.json`) ist unverändert.

## lib/pdfkennung.ts

**Nicht geändert.** Die Familienakte kann den Pin vom heutigen `main` behalten. Neu ist nur `lib/akte-abgleich.ts` (liest die Kennung, die
die Familienakte mit derselben `pdfkennung.ts` schreibt: Feld `herkunft`, klein geschrieben, ohne Leerzeichen). `lib/typen.ts` hat ein
neues optionales Feld `inAkte` (der Sortier-Kern der Familienakte nutzt es nicht; beim nächsten Nachziehen harmlos).

## Proben

- `scripts/run-akte-abgleich-tests.mjs`: 20 grün; **Gegenprobe** (`--gegenprobe`, Abgleich ausgeschaltet) 9 von 20 ROT – beide im Bau.
- `tests/ui-probe.mjs`: 253 grün (8 neu im Block „Abgleich mit der Fingerabdruck-Liste“, 1 neu „ältere Hülle: wie heute“) – gestellter
  Pro-Tresor: gesperrt → kein Dialog beim Einlesen, Knopf entsperrt und gleicht ab, Auge, Beide behalten, Weglassen, Übergabe ohne
  „schon in der Akte“, stiller Abgleich beim Einlesen, Fassung 2 → Hinweis. **Gegenprobe** (Abgleich im Kern ausgeschaltet): 4 ROT.
- `tools/native/test-native.mjs`: 86 grün (2 neu: liest nur die Liste im Fach `familienakte`, schreibt nichts, kein Dialog, Grenze).
- Gradle/Java nur in der CI. **Am Gerät ungeprüft**, mit einer echten Liste der Familienakte ungeprüft (2.28.97 schreibt sie).

## Grenzen

- Die Liste wird nur gelesen, solange der Tresor in dieser Sitzung offen ist; sonst über den Knopf.
- „Beide behalten“ lässt sich über „Zurück“ nicht ganz zurücknehmen (die Wahl bleibt gemerkt); „Weglassen“ schon.
- Fassung 0.4.33 (Code 73, Vorrat v54).

## Veröffentlicht (03.12.2026)

`main` @ `2941b71` (#127). Android `Datei-Organizer-Pro-0.4.33.apk` (Lauf 47110579456, SHA-256 `b7c9f504…caa8b`), Windows
`Datei-Organizer-Pro-Windows-0.4.33-x64-setup.exe` (Lauf 47111665992, SHA-256 `722153ea…807c`), beide am Release `v0.4.33` und auf dem
Update-Server; Basic über Pages. Nachweis `docs/VEROEFFENTLICHUNG-0.4.33.json`. Nächste Fassung 0.4.34 (Code 74).

## Für die Familienakte (S1)

Pin von `lib/pdfkennung.ts` bleibt gültig (unverändert). Die Liste bitte genau nach Format Fassung 1 schreiben; `pdfKennung` = `herkunft`
aus `pdfKennung()`. Erst mit einer echten Liste vom Gerät ist der Weg ganz geprüft.
