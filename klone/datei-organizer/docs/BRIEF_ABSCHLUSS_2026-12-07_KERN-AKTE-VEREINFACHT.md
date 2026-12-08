# Abschluss „Kern und Übergabe nach der vereinfachten Familienakte“ – Datei-Organizer (07.12.2026, Bausitzung S9)

Auftrag: Hauptsitzung „HS Familienakte“ (Klaus 07.12.2026), Anlass Familienakte 2.28.106 (Menü „Unterlagen & Quellen“ entfällt, eine
„Dokumentenbibliothek“, eigene Lebensbereiche, „Bestand prüfen“ nicht mehr im Menü, erkannte Fristen werden bestätigt – `data.fristPruefung`).
Geprüft gegen Familienakte `main` @ `1c2d817` (2.28.105; die Vereinfachung lag dort noch nicht auf `main`).

## Befund

| Frage | Ergebnis |
|---|---|
| Sucht/setzt der Kern Seiten oder Namen, die es in der Akte nicht mehr gibt? | **Nein.** Kein Verweis auf „Unterlagen & Quellen“, „Verzeichnis“, „Dokumentenbibliothek“, „Bestand prüfen“ in `lib/` (Kern) oder `organizer-index.json`. Der einzige Akte-Ort in der Oberfläche ist „Eingangsordner“ (bleibt laut Plan der Akte). |
| Bereichsnamen | `KATEGORIEN` = `family-categories.ts` der Akte, Probe „Kategorien gleich der Familienakte“ mit der Akte daneben grün. |
| Eigene Bereiche | Der Kern erfindet keine: er setzt nur die 18 Bereiche, „Fotos“ oder „Unklar“; eigene Kategorien entstehen nur durch den Nutzer („von dir“) oder Lernen („gelernt“). Die Akte legt einen unbekannten Bereich nur bei „von dir“/„gelernt“ als neuen an, sonst kein Vorschlag (`organizer-uebernahme.ts` Z. 69–71). `ki-sortieren.ts` nimmt die Liste als Parameter (`faecher`) und verwirft Unbekanntes mit Meldung. |
| Fristen „erkannt – bitte bestätigen“ | Index trägt je Frist `frist`, `sicherheit.frist` und `gruende.frist`. Die festen Regeln geben schon ein Zitat („… bis zum 12.03. …“); **die gelernte Frist-Wahl gab nur „gelernte Wahl unter den Daten im Text“** – jetzt mit Fundstelle. |
| Übergabe-Felder (Index, Pro-Tresor, Rahmen) | unverändert schlüssig; Index-Fassung 1. |

## Geändert (0.4.38, Code 78, Vorrat v59)

- `lib/fristwahl.ts`: Grund der gelernten Frist-Wahl nennt die Fundstelle (`gelernte Wahl unter den Daten im Text: „… 12.03.2027“`). Der Wert ändert sich nie.
- `kern-js/` neu erzeugt; Probe `run-kern-tests.mjs` +3 (Gegenprobe mit altem Kern: 2 ROT).

## Messung (11 Prüfstapel, 1.643 Stücke, `messen-briefe.mjs`, Soll ERWARTUNG.json) – vorher = nachher

| Feld | vorher | nachher |
|---|---|---|
| Bereich | 1400/1643 = 85,2 % | 85,2 % |
| Art | 1528/1643 = 93,0 % | 93,0 % |
| Absender | 1388/1643 = 84,5 % | 84,5 % |
| Person | 1038/1232 = 84,3 % | 84,3 % |
| Frist | 1560/1643 = 94,9 % | 94,9 % |

Stapel: unabhaengig, briefe-2/-a/-b/-h, familie-k3, vermieter-2, vermieterin, runde-c/-d/-f. Proben: Kern 165, KI-Sortieren 41, UI 290, Native 107.

## Für die Familienakte

- Sortierkern neu pinnen auf den Commit dieser Fassung (nur `fristwahl.ts` anders); `pdfkennung.ts` unverändert (Pin `b391aaa` bleibt gültig).
- Hinweis: der „fertig“-Weg in `organizer-uebernahme.ts` (Z. 94–98) legt Fristen direkt an, wenn der Bereich „von dir“ ist – das umgeht
  die neue Fristbestätigung. `sicherheit.frist` und `gruende.frist` stehen im Index bereit.

## Offen (nicht gebaut, braucht Klaus' Ja)

- Eigenständige App: „Mit großer KI sortieren“ gibt der KI nur die 18 festen Bereiche, nicht die eigenen Kategorien des Nutzers
  (`planPruefen(…, undefined, …)` in `src/ki-sortieren.tsx`). Der Kern kann es (`faecher`); sichtbare Änderung, darum nur benannt.
