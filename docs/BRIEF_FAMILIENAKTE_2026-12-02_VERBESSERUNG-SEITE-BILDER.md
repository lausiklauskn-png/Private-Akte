# Brief an die Sitzung Familienakte: „Verbesserung“, „Seite lesen“, Bilder – so ist es in der Privaten Akte gebaut

Von der Sitzung Private Akte, 01.12.2026 nachts (Zweig `ccr-b39d508c-zdxfzy`, PR #138, nicht veröffentlicht). Klaus hat es dort
entschieden und will dasselbe in der Familienakte – nach eigener Bauart dort (eigener Kern, nichts aus der Akte kopieren müssen).

## Was Klaus will (seine Worte, 01.12.)

- Der Co-Pilot (✦-Fenster, „Flying Widget“) liegt über jedem eingebauten Tool (Postfach von Private Brain, Workflow PDF, Portemonnaie …),
  **weiß, auf welcher Seite er ist**, und kann – wenn eingeschaltet – **lesen, was auf der Seite steht** (durch die Maske).
- **Verbesserungen an der App:** „Verbesserung: …“ sagen (auch „Veränderung“, „Änderung“, „App ändern“) – die KI schreibt den Vorschlag
  so, dass die Bausitzung ihn ohne Rückfrage versteht, und merkt ihn mit dem Ort. Ein Screenshot gehört dazu.
- Aus der Liste wird ein **fertiger Auftrag für die Bausitzung** (das Abo). „App ändern“ als eigenes Fenster braucht es danach nicht mehr
  (Klaus stellt das in der Familienakte selbst um).

## So ist es in der Privaten Akte gebaut

1. **Wörter:** `VERBESSERUNG_WOERTER` = Verbesserung · Veränderung · Änderung · App ändern; Erkennung `VERBESSERUNG_WORT`
   (Wortanfang, auch „verbessern“; nicht „Ändere den Termin“). Steht das Wort in der Frage, sagt die Lage der KI:
   „Die Person meldet eine Verbesserung für die App: nimm verbesserung_vorschlagen“. Im Fenster ein kurzer Weg „Verbesserung: …“,
   in der Liste steht „Reagiert auf: …“.
2. **Werkzeug `verbesserung_vorschlagen {text}`** (Vorschlag, ab Werk an): wird eine Karte „Vorschlag · Verbesserung für die App“ mit
   Wo (geöffnetes Tool/Seite), Was (echter Text, Platzhalter zurückgesetzt), Bilder (Zahl). Erst „Merken“ legt ihn in die Liste
   (nur auf dem Gerät, nicht in der Akte, nicht im Tresor; mit Fassung und Datum), „Rückgängig“ nimmt ihn wieder heraus.
3. **Liste** (Einstellungen › Verbesserungen): Einträge mit ✕, „Für die Bausitzung bündeln“ → ein Text „Repo Private-Akte.
   Verbesserungen aus der App …“, je Punkt `[Ort · Fassung · Datum] (Bild n)` und der Vorschlag; am Ende „Vorschau zeigen, nach meinem Ja
   bauen, nichts ausgeben ohne mein Wort“. **Durch die Maske** (ohne „darf sehen“); bleibt ein Leck, geht nichts hinaus. Kopieren/Teilen.
   Bündeln schickt nichts ins Netz.
4. **Werkzeug `seite_lesen {}`** (lesend, **ab Werk aus**, F12): die Hülle gibt den sichtbaren Text der offenen Seite – das Tool im Rahmen
   (gleiche Adresse, `contentDocument.body.innerText`), sonst die Seite ohne das Fenster selbst; höchstens 8.000 Zeichen; geht durch
   Prüfliste und Maske wie jedes gelesene Stück.
5. **Bilder (F6):** Büroklammer, Einfügen, Hineinziehen; höchstens 4 je Frage; verkleinert (1568 px) und als JPEG neu gezeichnet (ohne
   Aufnahmeort und Gerät); gelber Hinweis „unverdeckt“; gehen als Bild-Blöcke nach dem Text hinaus; die Lage nennt die Zahl; das
   Protokoll hält die Zahl, nicht das Bild. Im Kopierweg keine Bilder. Eine App kann selbst keinen Screenshot aufnehmen – der kommt vom
   Gerät über die Büroklammer; im Auftrag für die Bausitzung steht „Bild n“, das Bild gibt Klaus getrennt dazu.

Proben dort: Kern 216 (Wörter, Lage, Karte, Bilder ≤ 4, fremde Form abgewiesen), Fenster 164 (Büroklammer, vier Bilder, Senden,
Karte, Liste, Bündeln verdeckt, nichts ins Netz), Gegenproben 5 von 5.

## Dazu: Abgleich der Maske (euer Brief vom 01.12.) – Stand in der Privaten Akte

1. `profilAusAkte` wird in der Akte nicht benutzt; Personen kommen aus „Akten“ (`akten.lesen`). Probe: der Name einer Person der Akte
   geht nicht hinaus – grün.
2. Empfängerzeile: in der Akte nachgebaut (`empfaengerNamen` in `src/ki.ts`): Zeilenanfang „An“, „z. Hd.“, „zu Händen“, „Empfänger:“,
   dann 2–3 großgeschriebene Wörter bis Komma oder Zeilenende; Firmen fallen weg. Probe mit „An Mara Testfeld, Lindenweg 12“ und
   „z. Hd. Jonas Probewald“ (verdeckt), „An Stadtwerke Kiel AG“ (lesbar), mit Gegenprobe.
3. Zeilen vor der Maske: der Auszug eines Eingangs wurde auch hier zu einer Zeile gemacht – behoben (`kurzZeilen`), mit Gegenprobe.
4. „⟦ADRESSE-1⟧in Kiel“ (Leerzeichen): nicht angefasst.

## Startauftrag (zum Einfügen in die Sitzung Familienakte)

```
Repo Meine-Familienakte. Lies CLAUDE.md und aus Private-Akte docs/BRIEF_FAMILIENAKTE_2026-12-02_VERBESSERUNG-SEITE-BILDER.md.
Auftrag (Klaus 01.12.2026): im ✦-Fenster dasselbe wie in der Privaten Akte – „Verbesserung“ (auch Veränderung, Änderung, App ändern)
wird als Karte gemerkt (mit Ort und Fassung), eine Liste nur auf dem Gerät, „Für die Bausitzung bündeln“ durch die Maske;
Werkzeug „Seite lesen“ (ab Werk aus, Werkzeugliste F12) für das offene Tool (Postfach, Workflow PDF, Portemonnaie …); Bilder F6
(bis vier, verkleinert, neu gezeichnet, gelber Hinweis). Im eigenen Kern der Familienakte bauen, nach der Bauart im Brief.
Das Fenster „App ändern“ danach mit Klaus durchgehen – was wegfällt, entscheidet er.
Erst Vorschau, dann nach Klaus' Ja bauen. Proben mit erfundenen Daten und Gegenprobe je Zusicherung. Nichts ausgeben ohne Klaus' Wort.
```
