# Knopfmaß und „Handy kompakt“ (Datei-Organizer)

Gemeinsam mit der Familienakte (FA). Stand 14.12.2026 (HS2/Klaus).

## Feste Maße (14.12.2026, ersetzen 32/36 px)

Klaus: „Die Knopfhöhen sind immer noch zu hoch.“ Ab jetzt in allen Breiten:

| Was | Maß | CSS |
|---|---|---|
| Knopf | 28 px, Text 13 px | `--knopf-hoehe`, `--knopf-schrift` |
| Hauptknopf (genau einer je Ansicht, `.haupt`) | 32 px | `--knopf-hoehe-haupt` |
| Symbolknopf | 28 × 28 | `.nur-symbol`, `.symbol-handy` |
| Inline-Feld (Eingabe, Auswahl) | 28 px | `--feld-hoehe` |
| Suchfeld | 32 px | `--such-hoehe` |
| Chip / Marke | 22 px | `--chip-hoehe` |
| Listenzeile | 36 px (eine Zeile), höchstens 52 px (Name + eine Unterzeile) | `--zeile-1`, `--zeile-2` |

In Listen und Leisten ist kein Element höher als 32 px. Alle Werte stehen in rem (bei 100 % = 16 px die Zahlen oben) und wachsen mit der
Schriftgröße; im Rahmen gilt die Schriftstufe der Hülle (`DO_RAHMEN.schrift`). Knöpfe sind so breit wie ihr Inhalt (nie volle Breite), Schrift
13 px, Gewicht ≤ 600, Polster 0 10 px. Abstände wachsen nicht: Knopf-Lücke 6 px, Kartenpolster 8–12 px (10 px), zwischen Karten ≤ 8 px,
kein `min-height`, der Leerraum erzeugt. Listenzeilen zeigen nur den Namen und **eine** Unterzeile; ein Übergabe-Fehler
oder „Wird abgelegt …“ ersetzt dann den Grund, „Noch offen: …“ steht im Hinweis (`title`). Hauptknopf im Organizer: der Abschluss-Knopf auf „Sortieren“.

## Knopfmaß (#150, bis 14.12.: 32/36 px – überholt, siehe oben)

- CSS-Variablen wie die FA: `--knopf-hoehe` (≤ 600 px 32 px, sonst 36 px), `--knopf-pad` (≤ 600 px `4px 10px`, sonst `6px 12px`),
  `--knopf-schrift` 14 px, `--knopf-luecke` 6 px, `--knopf-schritt-hoehe` 28 px („Erste Schritte“).
- `.button` einzeilig (nowrap), Radius 8, Symbol 16 px. Probe `tests/knopfmass-probe.mjs`.

## Handy kompakt (bis 600 px; ab 601 px Symbol + Text wie bisher)

- **Eindeutige Handlungen nur als Symbol:** quadratischer Knopf 32 × 32 (Vorbild: Zeilen der FA-Dokumentenbibliothek) mit `title` und
  `aria-label`; das Wort bleibt für Vorleser. Klassen wie in der FA: `.symbol-handy` am Knopf, `.knopf-wort` um das Wort.
  Im Organizer: Ansehen, Sieb zurück, Teilen, Weglassen, Alle aus dem Organizer nehmen, Organizer leeren, Nur kopieren, Als Datei,
  Herunterladen (Spracherkennung, Sortierung speichern), Notfallblatt speichern, Fertig. Zeilen-Aktionen (Auge, Stift, Papierkorb) waren es schon.
- **Wörter, die bleiben,** werden bis 600 px gekürzt, damit **kein Knopf breiter als 33 %** ist (`KurzWort` in `src/ui.tsx`,
  `.nur-breit`/`.nur-schmal`; das lange Wort steht als `aria-label`/`title`): Weiter sortieren → Sortieren, Ganz durchsieben → Durchsieben,
  Alle übernehmen → Übernehmen, Auftrag erstellen (n) → Auftrag (n), An die … übergeben → Übergeben, Zuerst sortieren › → Sortieren ›,
  n Nummern vergeben → Vergeben (n), Zum Ordner → Ordner, Backup-Passwort einrichten → Einrichten, Backup einspielen → Einspielen,
  Speicher wählen → Wählen, Anderer Speicher → Ändern, Lernbericht erstellen → Erstellen. Wo das Wort reicht, fällt das Symbol weg
  (`.ohne-symbol-handy`).
- **Seltene Aktionen** mit Text im Menü „⋯ Mehr“ (`Mehr` in `src/ui.tsx`, `[data-menue-knopf]`): Neu beginnen, Leeren (Überblick).
  „Zuordnung prüfen“, „Zurückstellen“, „An KI“, „Ausfüllen“ behalten ihr Wort und kommen nie ins Menü.
- **Eine Gruppe je Karte, eine Aktionszeile** (höchstens 40 px hoch).
- **Eine Aktion, die ein Fenster öffnet, ist ein Link oder Knopf, nie eine eigene Karte:** „Stapel prüfen“ steht in der Linkzeile unter der Ablage.
- **Keine Karte höher als 40 % des Bildschirms** (Listen rollen und sind ausgenommen). Das Ablaufbild der Siebe ist am Handy eine Zeile:
  Nummernpunkte, Text nur beim aktuellen Sieb, einzeilig mit „…“.
- **Einstellungen und Hilfe (0.4.42):** Backup und Auto-Backup, Spracherkennung und „Auf dem Gerät · Modelle“ sind je eigene Karten;
  die Passwortfelder stehen nebeneinander; der SD-Baum in der Hilfe und „Was ist neu“ sind zum Aufklappen. Abschluss-Knopf am Handy „Übergeben“
  (Zahl in der Hinweiszeile darunter), Meldungen als kleine Zeile (13 px).
- **ⓘ 22 px** mit unsichtbarem Tipprand (6 px rundum).
- **Haken ohne eigene Reihe oder Spalte:** in „Bitte prüfen“ steht der Haken nur vor dem Namen, der Grund beginnt links darunter.
- **Chips** 12–13 px, einzeilig; Kategorien und Hinweise nie als große Schilder. **Pfade** nicht in Monospace, eine Zeile mit „…“.

## Ausnahmen (nur mit Begründung)

| Was | Abweichung | Grund |
|---|---|---|
| Ablage-Fläche auf „Ordner“ (`.ablage-feld`) | höher als 32 px | Ziel zum Hineinziehen und Antippen, kein Knopf |
| ⓘ (`.info-knopf`) | 22 px (Handy) bzw. 32 px | eigenes Maß seit 10.12. mit unsichtbarem Tipprand |
| Stapel-Fenster (`stapel-werkzeug/`) | Maße des Pakets | byte-gleich aus der Familienakte, dort gepflegt |
| Discovery (`discovery.html`) | eigene Seite | Film- und 3D-Ansicht, nicht Teil der Bedienung |
| „Alles automatisch verarbeiten“ / „Automatisch weitermachen“ (`[data-nachtlauf-starten]`, Ordner) | bis 50 % statt 33 % bei 360 px | Name von HS2/Klaus 15.12.; der eine Hauptknopf der Seite, schmal gekürzt auf „Automatisch (n)“ |
| Liste der Einstellungen (`.einst-liste`, 0.4.52) | als Ganzes höher als 40 % | eine Liste von Zeilen (je 36 px), keine Karte; jeder aufgeklappte Abschnitt bleibt ≤ 40 % und wird einzeln gemessen |
| Zeile mit Übergabe-Grund (`[data-zeile-fehler]`, 0.4.60) | höher als 52 px, wenn der Grund umbricht | am Handy war sonst gerade der Grund abgeschnitten |
| Rechtstexte (`[data-rechtstexte]`, Einstellungen, 0.4.56) | Karte höher als 40 % | Impressum, Datenschutz, Haftung, Lizenz müssen vollständig und mit höchstens zwei Tipps lesbar sein; dafür entfällt die Fußzeile auf jeder Seite |

## Proben

- `tests/symbolknopf-probe.mjs` (360 × 740 und 1280 × 800): Symbolknöpfe 28 × 28 mit `aria-label`/`title`, Menü „⋯ Mehr“, eine Aktionszeile,
  kein Knopf über 33 %, keine Aktionszeile über 40 px, Überblick/Siebe ≤ 40 %, Ablaufbild einzeilig, ⓘ 22 px mit Tipprand, Haken ohne Spalte,
  Chips, Pfade, „Stapel prüfen“ genau einmal als Link, der Link öffnet das Fenster; ab 1280 Symbol + Text.
  **Selbst-Gegenprobe:** ein absichtlich fetter Testknopf wird erkannt. **Gegenprobe** gegen main `0a7afa9` in der CI (rot).
- `tests/knopfmass-probe.mjs` misst die festen Maße (Knopf, Hauptknopf, Feld, Suche, Chip, Zeile, Elemente in Listen/Leisten) bei 360 × 740 und
  1280 × 800, höchstens ein Hauptknopf je Seite; **Selbst-Gegenprobe:** ein eingesetzter 40-px-Knopf wird rot. Gegenprobe gegen den Stand vor dem 14.12. rot.
- `tests/knopfmass-probe.mjs` prüft zusätzlich: Einstellungen und Hilfe bei 360 × 740 – jede Karte ≤ 40 % (296 px); Gegenprobe gegen 0a7afa9 rot.
- Vor dem Merge sichtbarer Änderungen: Fotos 360 × 740 und 1280 × 800 jeder geänderten Ansicht an HS2, Merge erst nach „ok“.
