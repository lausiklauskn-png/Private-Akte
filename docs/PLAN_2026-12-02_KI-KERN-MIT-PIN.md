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
| Whisper-Sprachkern | Mein-Rezeptbuch | mit Pin in allen Apps (`sprachkern-nachziehen`) | Familienakte, Private Brain Pro @ `a351a4d`; Private Akte, Familienbüro @ `43f935b` (Unterschied nur die Bedeutungs-Stufen Mittel/Groß) |
| Spracheingabe „Android ohne Fenster“ | Familienbüro | drei Dateien mit SHA-256 in `docs/BAUANLEITUNG_SPRACHEINGABE.md`, byte-gleich | Private Brain Pro: übernommen (02.12., `tools/native/diktat-nachziehen.mjs`, SHA-256 stimmen); Private Akte: über den Klon, folgt |
| **KI-Kern** | **heute keine gemeinsame Quelle** | Private Brain Pro pinnt schon `lib/claudekern/` der Familienakte (`tools/claudekern-nachziehen.mjs`); Private Akte (`src/kikern/`) und Familienbüro (`lib/kikern/`) tragen je eine eigene Fassung **ohne Pin** | – |

## Wo die Quelle des KI-Kerns liegt

1. **Jetzt:** die Familienakte (`lib/claudekern/`), sobald sie den Bau nach dem Muster des Familienbüros nachgezogen hat (Werkzeugliste mit
   Haken, Anbieter-Naht `anbieter.ts`, Bilder, ausgeschaltete Werkzeuge mit eigener Antwort). Heute fehlt ihr `anbieter.ts`.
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

1. **Familienakte** zieht nach dem Muster des Familienbüros nach (Brief `Familienbuero-Pro/docs/BRIEF_FAMILIENAKTE_2026-12-02_FRAGEN-MASKE-COPILOT.md`)
   und trennt dabei gemeinsamen Teil und App-Teil (oben). Ergebnis: `lib/claudekern/` ist die Quelle.
2. **Private Brain Pro:** pinnt schon – nur nachziehen (`node tools/claudekern-nachziehen.mjs`).
3. **Private Akte:** `src/kikern/` wird durch den Pin ersetzt (Werkzeug wie in Private Brain Pro), die eigenen Werkzeuge der Akte (Kalender,
   Portemonnaie, Verbesserung, Seite lesen) bleiben als App-Teil. Proben `tests/kikern.mjs` müssen danach unverändert grün sein.
4. **Familienbüro:** `lib/kikern/` wird ebenso durch den Pin ersetzt; seine fünf lesenden und fünf Vorschlags-Werkzeuge bleiben App-Teil.
5. Danach gilt für jede Verbesserung am Kern: **in der Quelle bauen, in jeder App nachziehen** – nie von Hand in einer App.

## Offen bei Klaus

- Quelle zuerst in der Familienakte, später eigenes Repo „KI-Kern“ – oder gleich ein eigenes Repo?
- Ab wann die Private Akte umgestellt wird (vor oder nach dem nächsten Gerätetest des Co-Piloten).
