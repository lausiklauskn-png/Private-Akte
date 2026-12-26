# Vorschlag: Web-Fassung schneller starten (26.12.2026, nicht gebaut)

Gemessen am Stand 0.9.71 im Browser: Handy 412 × 823, 1,6 Mbit/s, 150 ms Verzögerung, Rechner viermal langsamer, leere Akte. Kein echtes Gerät, nicht PageSpeed selbst.

| | 0.9.70 | 0.9.71 (gebaut) | mit A |
| --- | --- | --- | --- |
| Verschiebung | 0,773 | 0,019 | 0,020 |
| Hauptinhalt zu sehen | 5,5 s | 5,5 s | 2,5 s |
| Akte offen | 5,7 s | 5,7 s | 5,5 s |

**Warum 5,5 s:** `app.js` zeichnet die Startseite, muss aber auf `tresor.js` warten (2,2 MB, gepackt 631 KB).

## A: Oberfläche vor dem Tresor laden (empfohlen)

- `tresor.js` lädt als Letztes, die Startseite steht vorher, die Akte öffnet sich, sobald der Tresor da ist. An Tresor, Verschlüsselung und Maske ändert sich nichts.
- **Warum nicht gleich gebaut:** Heute ist der Tresor beim ersten Tipp immer da. Danach gibt es auf langsamen Geräten rund 3 Sekunden, in denen man tippen kann und er noch fehlt. Jeder Knopf braucht dafür eine Regel (merken und danach ausführen, „Öffnet die
  Akte …“ bleibt stehen). Auch der Hinweis auf ein abgebrochenes Backup liest den Tresor beim Start und müsste warten.
- Aufwand: klein im Code, dafür alle Proben mit verzögertem Tresor.

## B: tresor.js teilen

- 1,1 von 2,2 MB sind drei Datentabellen des Sortierkerns (`artmodell-daten`, `wortmodell-daten`, `blz-daten`), gebraucht erst beim Einordnen. Mit der Sicherheit haben sie nichts zu tun.
- **Warum nicht gebaut:** Der Sortierkern liest sie sofort beim Laden und ohne Warten; er liegt im Klon und wird hier nie von Hand geändert. Nachladen geht nur, wenn die Quelle (Datei-Organizer, Familienakte) einen Einstieg mit Warten anbietet.
- Bringt nach A nur noch etwas für „Akte offen“, nicht für das erste Bild.

## SEO 63

`index.html` trägt `<meta name="robots" content="noindex">`: Suchmaschinen sollen die App nicht aufnehmen. Das allein drückt den Wert. Ist das so gewollt, bleibt die Zahl niedrig; sonst ist es eine Zeile. Nicht geändert.
