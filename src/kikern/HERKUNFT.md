# KI-Kern der Privaten Akte – Herkunft

**Eigener Kern, kein Klon.** Klaus 01.12.2026: jede der vier Apps (Familienakte, Private Akte, Private Brain Pro, Familienbüro)
trägt ihren eigenen KI-Kern fest eingebaut und arbeitet unabhängig über die API. Von diesem Kern aus werden alle Tools bedient,
die in der Privaten Akte eingebaut sind (Datei-Organizer, Workflow PDF, Kalender, Portemonnaie, Private Brain); das Familienbüro
wird nur aufgerufen und bekommt seinen eigenen Kern.

| | |
|---|---|
| Ausgangsstand | Meine-Familienakte `lib/claudekern/{lauf,werkzeuge,kosten,schluessel}.ts` |
| Commit | `ed73a08` (Fassung 2.28.91) |
| Übernommen am | 01.12.2026 |
| Seitdem | eigenständig; **kein Pin, kein Nachziehen-Werkzeug** |

**Folge:** eine Verbesserung am Kern einer anderen App kommt hier nicht von selbst an und umgekehrt. Sie wird je App einzeln
nachgezogen (von Hand, mit Probe). Wer hier etwas ändert, das auch die anderen Kerne betrifft (Schleuse, Maske-Anschluss,
Kosten, Grenzen), schreibt es in den Abschlussbrief.

Maske, Tor und Rückweg-Prüfung gehören **nicht** zum Kern: sie kommen weiter unverändert aus dem Klon der Familienakte
(`klone/familienakte/lib/claude-tor.ts`, `lib/maske.ts`) und werden in die Brücke gebündelt.

## Was gegenüber dem Ausgangsstand geändert ist

- **`anbieter.ts` (neu):** Liste der Anbieter (heute einer: Claude von Anthropic). Schlüssel-Form, Schlüssel-Seite, Modelle und
  „EU oder nicht“ hängen am Anbieter. Der Lauf spricht intern das Nachrichten-Format von Anthropic; ein weiterer Anbieter bringt
  einen Boten mit, der übersetzt.
- **`werkzeuge.ts`:** die feste Liste ist die der Privaten Akte – 8 lesende (`suchen`, `unterlage_lesen`, `uebersicht`,
  `eingang_nachsehen`, `kalender_nachsehen`, `geld_nachsehen`, `mail_suchen`, `mail_lesen`) und 10 Vorschläge
  (`termin_vorschlagen` mit der Art „erinnerung“, `erledigt_vorschlagen`, `notiz_vorschlagen`, `einordnen_vorschlagen` mit
  Bereich/Person/Akte/Absender, `herausnehmen_vorschlagen`, `geld_vorschlagen`, `oeffnen_vorschlagen`, `mail_vorschlagen`,
  `mail_ablegen_vorschlagen`, `mail_markieren_vorschlagen`). Entfallen: `post_nachsehen`, `post_vorschlagen` (der Eingang der
  Privaten Akte sind Unterlagen ohne Akte und Person; sie tragen Kennungen U… und werden mit `einordnen_vorschlagen` eingeordnet).
  Neue Kennung T… für Einträge des Kalenders.
- **`lauf.ts`:** Vorschläge entstehen über eine Tabelle (`VORSCHLAG_BAU`) statt einer Kette; Grenzen 5 je Auftrag, für
  einordnen/herausnehmen/Mail in die Akte zusammen 20. **Die KI löscht nie** (Klaus 01.12. abends, Brief F9): `mail_markieren_vorschlagen`
  setzt nach dem Bestätigen nur die Haken im Postfach, den Mülleimer tippt die Person selbst. Auch dieser Vorschlag entsteht nur, wenn die Frage
  des Nutzers in diesem Auftrag ein Wort des Löschens trägt (`loeschenVerlangt`, überschreibbar mit `loeschenErlaubt`).
  Eigene Anweisung (`SYSTEM`) für die Private Akte; Stück-Arten `eingang`, `kalender`, `geld` statt `post`; `spur()` meldet
  zusätzlich Eingang, Kalender, Geld. Meldungen sprechen von „der KI“ statt von Claude.
- **`kosten.ts`:** dazu `eurGenau` (unter 10 Cent drei Nachkommastellen). Sonst gleich.
- **`schluessel.ts`:** eigenes Ablage-Format `familyprojekt-ki-ablage-private-akte`; Kopfkommentar. Sonst gleich.

Probe: `node tests/kikern.mjs` (ohne Browser, ohne Netz; Bote, Tor und Ausführer gestellt).
