# Abschluss Bausitzung 03.12.2026 – Private Akte 0.9.26 (Code 116)

Sitzung S3 aus `docs/PLAN_2026-12-03_VERTEILUNG.md` auf Zweig `ccr-d8e2eb4f-a4rmd5`. Grundlage: `docs/PLAN_2026-12-03_VORBEREITUNG.md`
(Punkte 1–3, 2a) und die Abgleich-Tabelle der Verteilung. Freibrief (Klaus 03.12.): selbstständig, zusammenführen, veröffentlichen.
Nur Repo Private-Akte gebaut; Meine-Familienakte nur gelesen (Klon-Quelle). **Am Gerät ist nichts davon geprüft.**

## Gebaut

| Punkt | Was | Probe |
|---|---|---|
| Klon | `klone/familienakte` auf `1a116f1` (Familienakte 2.28.96), `npm run bau` neu. Pin-Quelle auf die richtige Schreibweise des Repos gesetzt. | `klon-nachziehen --pruefen`, `bau:pruefen` |
| Kalender (2/2a) | Der Kalender im Rahmen ist „Mein Kalender“ von 2.28.96: Tag · Woche · 2/3 Wochen · Monat · Jahr, Leiste mit Pfeil, Erledigtes verblasst mit „Wieder öffnen“. Die Notizen-/Tagebuch-Karte des Klons tritt zurück (`[data-mk-notizen]` aus, nur Farbe/Sichtbarkeit in `rahmen/kalender/seite.css`); Notizen/Tagebuch bleiben die Kästen der Akte wie 0.9.25, kein Tagebuch-Formular, Notiz-Knopf oben bleibt. „Kalender öffnen“ / „alle ansehen“ öffnet die Liste aller Einträge (`?alle=1`). | `tests/probe.cjs` |
| Passwort anzeigen | Haken „Passwort anzeigen“ bei Backup erstellen, Auto-Backup (Kopie einrichten), Backup einlesen; „Schlüssel anzeigen“ beim KI-Schlüssel. | `tests/akte-0926.cjs` (Gegenprobe 3) |
| Ordnerwahl neu | Beim Briefkasten der Pro-Apps „Anderen Ordner wählen“ öffnet die Ordnerwahl neu (vorher brach das Backup ab). | `tests/akte-0926.cjs` (Gegenprobe 1) |
| Aktenschrank (1) | Unter den Kacheln drei Felder: **Als Nächstes** (bis 3 Termine/Fristen aus dem Cockpit der Familienakte, Überfälliges zuerst, Marke, „alle ansehen“), **Zuletzt bearbeitet** (die zuletzt eingeordnete/geänderte Unterlage), **Neu** (Eingang der letzten 30 Tage). Leer: grau „nichts offen / noch nichts / nichts Neues“. Alte Zeile „Neues“ entfernt. | `tests/akte-0926.cjs` (Gegenprobe 4) |
| Eingang 12/12a | „ähnlich wie „…“ in der Akte“ an Eingangszeilen und im Fenster „Ordner in die Akte legen“ – über die PDF-Kennung (`klone/datei-organizer/lib/pdfkennung.ts`, gleiche Herkunfts-Kennung bei anderem Inhalt), sonst gleicher Name und gleiches Datum. Auge · Beide behalten (gemerkt, gilt für beide) · Löschen bzw. Weglassen. | Gegenprobe 2 |
| Eingang 3 | Datei über 20 MB im Ordner/Pro-Tresor-Eingang: nicht angehakt, Warnung, „Löschen“ nimmt sie heraus (im Pro-Tresor quittiert). | `tests/akte-0926.cjs` |
| Eingang 4 | Stift: Feld „Art“ – auswählen oder neue Dokumentenart eintippen (`artSetzen`, schreibt „Art: …“ in die Notiz). | Gegenprobe 5 |
| Eingang 1/2 | Große Schrift (×1,5): Eingang ohne Seitwärts-Rollen, Knöpfe im Bild und nicht übereinander; aufgeklappter Steckbrief/Stift rollt ganz ins Bild (`reiheInsBild`). | Gegenprobe 6 |
| Leiste (3) | Wie in der Familienakte: Knöpfe rund mit Wort darunter (ab 700 px), jeder Knopf – Werkzeug oder Menü – lässt sich hineinziehen und herausnehmen. ⋯ = alle Knöpfe als Kacheln (bunt = in der Leiste, grau = nicht; was nicht in die Breite passt, vorn auf grauem Feld), lange drücken und nach oben ziehen = in die Leiste, aus der Leiste nach unten ins Menü = heraus. Am Handy: Griff unter der Leiste, nach unten wischen öffnet, nach oben schließt. Vorschau: `docs/vorschau/leiste-0.9.26-*.png`. | `tests/leiste.cjs` 95 (Gegenproben 1–3 rot) |
| Nebenbei | Aktenschrank-Felder liefen am Handy mit langen Titeln quer (von `copilot.cjs` gefunden); Griff und ⋯ hatten dieselbe Aktion (Proben stolperten). | `copilot.cjs` 188 |

Proben zuletzt: `probe.cjs` 656/0, `akte-0926.cjs` 72 (Gegenproben 1–6 rot), `leiste.cjs` 95, `einrichten.cjs` 48, `sprache.cjs` 44,
`android-diktat.cjs` 39, `copilot.cjs` 188, `copilot-lage.cjs` 20, `copilot-mikro.cjs` 8, `mikrofon.cjs` 19, `tools-sprache.cjs` 6,
`mail-neu.cjs` 7, `kikern.mjs` 233, `test-native` 60, `bau:pruefen`, Klone gleich.

## Prüfliste für Klaus am Tablet (0.9.26)

1. **Kalender:** violetter Knopf → Ansicht Woche / 2 Wochen / Monat / Jahr wechseln; ein Eintrag abhaken → verblasst, „Wieder öffnen“. Keine Notizen-Karte des Klons darunter; Kästen Notizen/Tagebuch wie bisher.
2. **Glocke › „Kalender öffnen“** und Aktenschrank › „alle ansehen“ → Liste aller Einträge.
3. **Aktenschrank:** „Als Nächstes“ zeigt das Überfällige zuerst; nach dem Einordnen einer Unterlage steht sie unter „Zuletzt bearbeitet“; „Neu“ springt in den Eingang.
4. **Backup:** Pille „Backup“ → Haken „Passwort anzeigen“; den Ordner `Family_Projekt_de` wählen → Frage → „Anderen Ordner wählen“ → Ordnerwahl kommt neu.
5. **Eingang:** dieselbe PDF in zwei Fassungen hineinlegen → „ähnlich wie …“; „Beide behalten“ → weg (auch nach Neustart).
6. **Ordner mit einer großen Datei (über 20 MB)** in die Akte legen → nicht angehakt, „Löschen“.
7. **Stift an einer Unterlage:** Art „Wohnungsgeberbestätigung“ eintippen → steht danach im Steckbrief.
8. **Große Schrift** (Android-Einstellung Schriftgröße groß): Eingang und Steckbrief lesbar, nichts verdeckt, Steckbrief der untersten Zeile rollt ins Bild.
9. **Leiste:** ⋯ antippen → Kacheln; „Drucken“ lange drücken und nach oben ziehen → steht oben; oben „Kalender“ nach unten ziehen → zurück ins Menü; am Handy den Griff unter der Leiste nach unten wischen.

## Offen

- **Geräteabgleich und Fingerabdruck-Liste (12b/12c):** später (Verteilung S3, „später, nicht jetzt“).
- **Klon auf Familienakte 2.28.97** (S1: Eingang-Punkte, rote Kalender-Meldung `removeEntry`): eigener kleiner Auftrag, wenn S1 auf `main` ist.
- **`was-kann.html`** nennt die neuen Punkte noch nicht.
- Kopf-Zeile „Lange drücken und nach oben ziehen“ im Menü ist aus der Familienakte übernommen (dort genauso); wenn sie stört: weg.
- Aus 0.9.25 weiter offen: BookLedger-Spracheingabe, Bedeutungssuche an die gemeinsame Ablage, Mikrofonwahl unter Windows.

## Startauftrag für die nächste Sitzung

```
Private Akte nach der Bausitzung 0.9.26 (03.12.2026). Lies CLAUDE.md und docs/BRIEF_ABSCHLUSS_2026-12-03_BAUSITZUNG-0.9.26.md.
Erst Klaus' Rückmeldung aus dem Gerätetest (Prüfliste dort) einarbeiten, dann die offenen Punkte der Reihe nach.
```
