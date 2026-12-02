# Plan: vom Browser-Tresor zur Tresor-APK (Klaus 14.11.2026: „machen wir noch, aber nicht jetzt“)

Festgehalten im Datei-Organizer, weil die Frage hier aufkam (Signier-Identität #17). Gebaut wird in Klaus' Tresor-Repo
(„Mein-Tresor“, in der Sitzung vom 14.11. nicht verbunden – zuerst ansehen, nichts davon ist dort geprüft).
**Nichts davon ist gebaut.** Vor dem Bau: Vorschau an Klaus, Ja je Punkt.

## Klaus' Frage und die Antwort (14.11.)

- **Heute:** Der Tresor läuft im Browser, die Daten liegen im Speicher des Browsers für diese Adresse. Browser-Daten löschen → weg.
  Eine APK sieht diesen Speicher nicht.
- **APK, App-interner Speicher:** Ein Update behält die Daten, wenn es mit **demselben Signierschlüssel** signiert ist. Deinstallieren löscht sie.
- **APK, eigener Ordner (von Klaus gewählt, z. B. SD-Karte):** Er bleibt bei Update **und** Deinstallieren. Nach dem Neuinstallieren den Ordner
  wieder wählen und mit dem Passwort öffnen.
- Das Passwort bzw. der Ersatzschlüssel darf nie nur in der App liegen (ein Merker im Android-Schlüsselspeicher ist nach dem Deinstallieren weg).

## Weg in Schritten

1. **Bestand ansehen** (Tresor-Repo): wo die Daten liegen (IndexedDB? Schublade?), Verschlüsselung (Schloss, Schlüsselableitung), heutiger Export.
   Nichts umbauen, nur aufschreiben.
2. **Export/Import in der Browser-Fassung**, falls es keinen gibt: eine verschlüsselte Sicherungsdatei, die die APK einlesen kann.
   Das ist die Brücke von Browser zu App; ohne sie bleiben die Browser-Daten im Browser.
3. **Tresorordner statt nur App-Speicher:** die verschlüsselten Dateien in einem von Klaus gewählten Ordner (Androids Ordnerwahl, dauerhafte
   Freigabe wie `DoOrdnerPlugin` hier). Prüfen, ob der **gemeinsame Tresorordner der Pro-Apps** passt (Paket `de.familyprojekt.tresor`,
   gepflegt in Workflow PDF Pro, byte-gleich mit Pin: Hauptschlüssel in Passwort- und Ersatzplätzen, Fächer, nie Löschen in einem Fach).
   Wenn ja: **übernehmen, nicht nachbauen**.
4. **Android-Hülle** nach dem Muster von BookLedgerPro bzw. Datei-Organizer Pro (Capacitor, eigener Paketname).
5. **Eigene Signier-Identität** für die Tresor-APK – wie heute beim Datei-Organizer: Freigabe in Termux erzeugen, `age`-Sicherung in den Tresor,
   Lauf „initialize“, PR mit dem verschlüsselten Paket, Merge nur mit Klaus' Ja. Nie den Schlüssel einer anderen App.
6. **Updates vom eigenen Server** (optional, wie hier): eigener Update-Schlüssel, öffentlicher Teil in die App.
7. **Proben, die den Verlust ausschließen:** überinstallieren (Daten bleiben), deinstallieren und neu installieren (Ordner wieder wählen,
   mit Passwort öffnen, alles da), falsches Passwort (nichts offen), Ordner weg (klare Meldung, nichts gelöscht).

## Was nicht passieren darf

- Nichts veröffentlichen ohne Klaus' Wort; keine Signieridentität ohne ihn.
- Keine Schlüssel, Passwörter oder Freigaben im Repo oder im Chat.
- Kein Weg, auf dem die Daten **nur** im App-Speicher liegen.

## Klaus' Plan vom 01.12.2026: Festplatte als Rettungsweg, Tresor-APK auf Handy und Tablet

Klaus: *„SD-Karte anschließen, externe Festplatte, allen Inhalt aus Family_Projekt_de und Private-Akte-Kopie auf die Festplatte, genauso
die Schlüssel … diese Kopien würde ich mir dann in den Tresor reinziehen … Tresor als APK auf Handy und Tablet … Festplatte anschließen
und die Schlüssel mit dem Tresor auslesen.“* Die Apps selbst lädt er bei Bedarf neu (GitHub, family-projekt.de).

**Stand heute (01.12., auf dem Tablet eingerichtet):**

| Ort | Inhalt | verschlüsselt |
|---|---|---|
| `SD-Karte/Family_Projekt_de/` | gemeinsamer Pro-Tresor (`tresorordner.json`, `Tresorordner/`), Ablagen von Workflow PDF Pro, BookLedgerPro, Private Brain, Vollsicherungen der Familienakte | ja (PBV1 bzw. Format des Tresor-Pakets) |
| `SD-Karte/Private-Akte-Kopie/` | Kopie der Private Akte (Vollsicherung im Format der Familienakte) | ja |
| `Download/Schluessel-Sicherung/` (Termux) | `*.age`: Signier-Freigaben, Update-Schlüssel, Hochlade-Schlüssel, SSH-Zugang | ja (`age -p`, Passphrase bei Klaus) |

**Was schon heute geht (ohne neuen Bau):** die drei Ordner unverändert auf eine externe Festplatte kopieren. Alles darin ist verschlüsselt.
Zurück geht es, indem man die Ordner wieder auf eine SD-Karte kopiert und in den Apps `Family_Projekt_de` wählt (Passwort wie bisher);
die Private Akte liest ihre Kopie über „Importieren › Backup einlesen“. Die `.age`-Dateien öffnet heute nur Termux (`age -d`).

**Was die Tresor-APK dafür können muss (neu, zu Schritt 3–7 oben):**

1. **Ordner von einem USB-Laufwerk wählen** (Androids Ordnerwahl kann OTG-Laufwerke, wenn das Gerät sie einbindet) und dort lesen,
   ohne etwas zu verändern.
2. **`.age`-Dateien mit Passphrase öffnen** (age, scrypt-Empfänger) und den Inhalt im Tresor zeigen bzw. ablegen. Dafür eine fertige,
   geprüfte age-Umsetzung übernehmen (z. B. die JavaScript-Fassung der age-Autoren), **nicht nachbauen**; Probe gegen Dateien aus Termux.
3. **Pro-Tresor-Kopie erkennen:** ein kopiertes `Family_Projekt_de` an `tresorordner.json` erkennen und mit dem Tresor-Passwort öffnen
   (Paket `de.familyprojekt.tresor`, byte-gleich mit Pin aus Workflow PDF Pro).
4. **Auf zwei Geräten** (Handy und Tablet): jedes Gerät hat seinen eigenen Speicher; abgeglichen wird über das Laufwerk (einlesen, nie
   still überschreiben – „nur ergänzen“ wie bei der Familienakte).
5. **Geheimnisse nur lesend zeigen:** ein geöffneter Schlüssel wird angezeigt oder als Datei ausgegeben, nie an ein Netz geschickt.

**Entschieden (Klaus 01.12.: „beantworte die Frage gleich selber“): dauerhaft aufnehmen, verschlüsselt – UND die Festplatte bleibt.**
Durchgespielt („was wäre, wenn …“):

| Fall | nur auf der Festplatte | dauerhaft im Tresor (+ Festplatte) |
|---|---|---|
| Festplatte kaputt oder verloren | Schlüssel weg | Tresor auf Handy und Tablet hat sie noch |
| Handy oder Tablet weg | egal | das andere Gerät und die Festplatte haben sie |
| SD-Karte kaputt | egal | Festplatte und das andere Gerät |
| Schlüssel schnell gebraucht (Update ausgeben) | Festplatte suchen, anschließen | sofort da |
| Gerät gestohlen | – | nur verschlüsselt; ohne Tresor-Passwort nutzlos |

Daraus: drei Orte (Handy, Tablet, Festplatte), jeder verschlüsselt, keiner allein. Bedingungen dafür:
1. Der Tresor sperrt sich von selbst (nach kurzer Zeit und im Hintergrund); Schlüssel nur nach Entsperren sichtbar.
2. Das Tresor-Passwort ist ein anderes als die Passphrase der `.age`-Dateien und liegt nie nur im Gerät (Papier).
3. Kein Netz für Geheimnisse: keine Cloud-Abgleiche, kein Teilen-Knopf an einem Schlüssel; Abgleich nur über das Laufwerk.
4. Die Festplatte wird bei jeder Änderung (neuer Schlüssel) neu beschrieben – der Tresor erinnert daran.
Zuerst ansehen: das Repo „Mein-Tresor“ (in dieser Sitzung nicht verbunden).
