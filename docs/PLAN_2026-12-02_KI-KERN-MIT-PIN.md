# Plan: ein KI-Kern mit Pin für alle Pro-Apps (Klaus 02.12.2026)

Klaus 02.12.2026: _„Privatakte, hier gibt es keinen PIN. Der muss nachgezogen werden … wo die Quelle ist für den KI-Kern, wenn sie
fertig ist … Wenn Familienakte den Bau nachgezogen hat nach dem Muster von Familienbüro … Eigentlich wäre es gut, wenn ich zum Beispiel
dann Familienakte stilllege, wenn es dann die Quelle des KI-Kerns übernommen wird von … jemand anders.“_

**Das nimmt die Entscheidung „eigener Kern je App“ (01.12.2026) zurück.** Künftig gibt es für den KI-Kern eine Quelle, und jede App
übernimmt ihn byte-gleich mit Pin – so wie Maske und Sprachkern es schon tun.

## So läuft es heute schon bei Maske und Sprachkern (geprüft am 02.12.2026)

| Baustein | Quelle | wie die anderen Apps ihn bekommen | Stand |
| --- | --- | --- | --- |
| Maske (Namen verdecken) | Familienakte | mit Pin: Familienbüro über `bin/maske-nachziehen.mjs`, Private Akte über ihren Klon `klone/familienakte` | Familienbüro @ `d0ca3f0` (mit enger Maske #279), **Private Akte @ `ed73a08` – älter**, ihr Klon wird nachgezogen |
| Whisper-Sprachkern | Mein-Rezeptbuch | mit Pin in allen Apps (`sprachkern-nachziehen`) | **auf main überall `43f935b`** (Familienakte, Private Brain Pro, Private Akte, Familienbüro). `a351a4d` liegt nur in Private Brain Pro auf dem Zweig `ccr-6e2a80e9-szv3nf`; wird er übernommen, ziehen alle nach (Berichtigung Sitzung Familienakte 02.12.) |
| Spracheingabe „Android ohne Fenster“ | Familienbüro (@ `5df95d1`, dort noch Zweig) | drei Dateien mit SHA-256 in `docs/BAUANLEITUNG_SPRACHEINGABE.md`, byte-gleich | **Familienakte:** übernommen mit Pin (`tools/spracheingabe-nachziehen.mjs`, `lib/sprache/HERKUNFT.json`), kommt mit 2.28.93 · **Private Brain Pro:** übernommen auf dem Zweig `ccr-6e2a80e9-szv3nf`, **noch nicht auf main** · Private Akte: über die Klone, sobald beide auf main sind |
| **KI-Kern** | **heute keine gemeinsame Quelle** | Private Brain Pro pinnt schon `lib/claudekern/` der Familienakte (`tools/claudekern-nachziehen.mjs`); Private Akte (`src/kikern/`) und Familienbüro (`lib/kikern/`) tragen je eine eigene Fassung **ohne Pin** | – |

## Wo die Quelle des KI-Kerns liegt

1. **Jetzt:** die Familienakte (`lib/claudekern/`). Werkzeugliste mit Haken, eigene Antwort für ausgeschaltete Werkzeuge und Bilder hat
   sie seit 2.28.92 schon. **Es fehlen nur `anbieter.ts` und die Trennung** in gemeinsamen Teil und App-Teil (siehe unten). Eine eigene
   Anweisung lässt sich heute schon übergeben (`zuschnitt.system` in `lauf.ts`); die Werkzeuge liest `lauf.ts` noch direkt aus `werkzeuge.ts`.
2. **Nicht das Familienbüro.** Es steht unter AGPL-3.0 (wegen ONLYOFFICE); in seinem `lib/kikern/HERKUNFT.md` steht „aus dem
   Familienbüro geht kein Code in die anderen Apps zurück“. Es nimmt den Kern, es gibt ihn nicht ab.
3. **Damit die Quelle umziehen kann** (Familienakte stilllegen): jede App schreibt die Quelle nur an **einer** Stelle, in ihre Pin-Datei
   (`repo`, `pfad`, `commit`). Das Nachziehen-Werkzeug liest sie von dort. Zieht die Quelle um, ändert sich in jeder App genau diese eine
   Zeile, sonst nichts. Am saubersten wäre ein eigenes kleines Repo nur für den Kern (wie der Sprachkern, der in Mein-Rezeptbuch nur mitwohnt).
   Dann hängt der Kern an keiner App, die man stilllegen könnte. **Das Repo anlegen entscheidet Klaus.**

## Was gepinnt werden kann – und was je App bleibt

Ein Pin geht nur für den Teil, der in allen Apps gleich ist. Heute ist er es nicht ganz:

| gemeinsam (mit Pin) | je App (eigene Datei, kein Pin) |
| --- | --- |
| `lauf.ts` (ein Auftrag: Tor, Werkzeuge, Prüfliste, Grenzen, Protokoll) | die **Werkzeugliste** (Akte: Suchen, Kalender, Mail …; Familienbüro: Dokument lesen, Zellen …) |
| `kosten.ts`, `anbieter.ts` | die **Anweisung** an die KI (`SYSTEM`) und die Vorschlags-Arten |
| `schluessel.ts` (Prüfen, Verschlüsseln) | der **Name der Ablage** des Schlüssels |

Darum ist einmal ein Umbau in der Quelle nötig: `lauf.ts` bekommt Werkzeugliste, Anweisung und Vorschlags-Arten **übergeben**, statt sie
selbst zu kennen. Danach pinnt jede App den gemeinsamen Teil und legt ihre eigene Liste daneben.

## Reihenfolge

1. **Familienakte** ergänzt `anbieter.ts` und trennt gemeinsamen Teil und App-Teil (oben). Ergebnis: `lib/claudekern/` ist die Quelle.
   (Der Brief `Familienbuero-Pro/docs/BRIEF_FAMILIENAKTE_2026-12-02_FRAGEN-MASKE-COPILOT.md` betrifft die Maske, nicht den Bau des Kerns.)
2. **Private Brain Pro:** pinnt schon, aber den alten Stand `292dda6` (vor der Werkzeugliste von 2.28.92; `werkzeuge.ts` weicht ab) – nachziehen
   (`node tools/claudekern-nachziehen.mjs`).
3. **Private Akte:** `src/kikern/` wird durch den Pin ersetzt (Werkzeug wie in Private Brain Pro), die eigenen Werkzeuge der Akte (Kalender,
   Portemonnaie, Verbesserung, Seite lesen) bleiben als App-Teil. Proben `tests/kikern.mjs` müssen danach unverändert grün sein.
4. **Familienbüro:** `lib/kikern/` wird ebenso durch den Pin ersetzt; seine fünf lesenden und fünf Vorschlags-Werkzeuge bleiben App-Teil.
5. Danach gilt für jede Verbesserung am Kern: **in der Quelle bauen, in jeder App nachziehen** – nie von Hand in einer App.

## Mikrofon in Private Brain innerhalb der Familienakte (Klaus 02.12.)

Das Postfach in der Familienakte ist `public/apps/pb-mail/` byte-gleich aus Private Brain Pro (heute @ `40ec8b0`, ohne Mikrofon beim
Schreiben). Der Mikrofon-Knopf im Schreibbereich kommt mit Private Brain Pro: sobald dessen Zweig `ccr-6e2a80e9-szv3nf` auf main ist,
zieht die Familienakte mit `tools/pbmail-nachziehen.mjs` nach (das Werkzeug muss die neuen Dateien `pb-android-diktat.js` und
`native-speech.js` mitnehmen). Das Plugin „AndroidDiktat“ meldet die Familienakte seit 2.28.93 selbst an; im Rahmen nutzt die Seite
den Capacitor des Hauptfensters und bekommt es damit ohne weiteres Java.

## Kann das Familienbüro das übernehmen?

Ja, nach Schritt 1: den gemeinsamen Teil (`lauf`, `kosten`, `anbieter`, `schluessel`) mit Pin von der Familienakte. Seine Werkzeugliste
(Dokument lesen, Zellen, Hervorheben …), deren Beschreibungen (die Funktionshinweise) und die Einstellungen „Werkzeuge“ bleiben
App-Teil – die Werkzeuge sind andere als in der Akte. Lizenz: Code aus der Familienakte darf ins Familienbüro (AGPL) gehen, umgekehrt nicht.

## Offen bei Klaus

- ~~Quelle zuerst in der Familienakte, später eigenes Repo „KI-Kern“ – oder gleich ein eigenes Repo?~~ Beantwortet (Sitzung Familienakte
  02.12., Klaus: „beantworte die Fragen selber“): zuerst Familienakte; ein eigenes Repo nur auf Klaus' ausdrückliches Wort.
- ~~Ab wann die Private Akte umgestellt wird~~ Beantwortet: wenn die Familienakte als Quelle fertig ist (nach 2.28.93, Schritt 1).
