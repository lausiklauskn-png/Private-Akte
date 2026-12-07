# Abschluss 07.12.2026 – Gleichstand der gemeinsamen Kerne, Fassung 0.9.41 (Code 131)

Auftrag (Klaus über die Hauptsitzung „HS Familienakte“, Bausitzung S10): „Familienakte und Private Akte haben voneinander gelernt – es soll keine
Verschlechterung geben, nicht in der Bedienung und nicht beim Auffinden; jede App behält ihre Vorzüge.“ Ausgabe von Klaus heute freigegeben.
PR #212. Fassung mit der Koordination abgestimmt: eine gemeinsame 0.9.41, Eigentümer diese Sitzung.

## A) Gleichstand der Kerne (Stand 07.12.2026 abends)

| Baustein | Quelle @ Stand | Pin FA | Pin PA (vorher → jetzt) | Pin PBP | Abstand |
|---|---|---|---|---|---|
| Kalender-Kerne (`lib/kalender-eingabe.ts`, `kalender-doppelte`, `kennungen`, `kalender-einlesen`, `abgleich`) | Familienakte main `1c2d817` (2.28.105) | Quelle | Klon `familienakte` @ `f346b19` (2.28.104) | `assets/kalender-rahmen` @ `f346b19` | keiner – `lib/` und `app/` zwischen `f346b19` und main byte-gleich (2.28.105 änderte nur pb-mail). Offene FA-PRs #314 (`kalender-einlesen.ts`) und #317 (`kalender.ts`) noch nicht auf main |
| Sortier-Kern (`kern-js/`, `lib/sortierkern`) | Datei-Organizer main `49bc4c5` (0.4.37) | `8dcdaff` | Klon `datei-organizer` `8dcdaff` → **`49bc4c5`** | `963e354` | keiner – Inhalt gleich (FA 18, PBP 16 Dateien verglichen, 0 abweichend); seit `8dcdaff` nur App/Backup geändert |
| pdfkennung | Datei-Organizer `lib/pdfkennung.ts` | `b391aaa` | über Klon `datei-organizer` | – | keiner (sha256 `bdf72500…` überall) |
| Pseudo-Kern | PseudoDoc `adc1565` | `adc1565` | über Klon `datei-organizer` (`lib/pseudo`) | `adc1565` | keiner |
| Maske (`maske.ts`, `ki-auftrag.ts`, `namensmuster.ts`) | Familienakte main (zuletzt `d0ca3f0`, 2.28.92 „enge Maske“) | Quelle | Co-Pilot: Klon `familienakte` (aktuell); „Mit großer KI sortieren“: Klon `datei-organizer` `lib/maske` @ `3e0944d` | `3e0944d` | **Datei-Organizer und PBP hängen** (maske.ts/ki-auftrag.ts älter); in PA nur „Mit großer KI sortieren“ betroffen. Nachzug zuerst im Datei-Organizer, dann hier |
| Sprachkern (`sprache.mjs`, `spracherkennung.mjs`, `modellablage.mjs`) | Mein-Rezeptbuch | `43f935b` | `a351a4d` (Zweig #570, Bedeutungsstufen Mittel/Groß) | `a351a4d` | PA = PBP (test-native verlangt es); **FA und Datei-Organizer ohne die Stufen** in `modellablage.mjs`. #570 ist in Mein-Rezeptbuch nicht auf main |
| pb-mail / Private Brain Pro | Privat-Brain-Pro main `8350f05` (1.0.73), 1.0.74 in Arbeit | `public/apps/pb-mail` @ `e52872b` (1.0.72) | Klon `privat-brain-pro` `e52872b` (1.0.72) → **`b4cae96` (1.0.74)** | Quelle | PA gleich mit PBP main; FA noch auf 1.0.72 (1.0.73 Kalender-Rahmen, 1.0.74 `akte-zurueck` fehlen dort) |
| claudekern | Familienakte `lib/claudekern` main | Quelle | eigener `src/kikern/` (Plan „KI-Kern mit Pin“) | `292dda6` | PBP hinter FA main (`d0ca3f0`) |

## B) Übernahmen

**Für die Private Akte gebaut:**
- Klon `datei-organizer` auf 0.4.37 (über `tools/klon-nachziehen.mjs`): Arbeitsordner im Pro-Tresor, fester Backup-Ordner, Einspielen ohne Doppelungen.
  Im Rahmen der Akte bleibt das Backup des Organizers aus (`sicherungDa = !rahmen()`); Java (`NativeUtil`, `DesktopOrdner`) kommt über `klon-quellen.mjs`.
- Klon `privat-brain-pro` auf 1.0.74 (`b4cae96`, PBP #210): Zurück auf der Ordner-Ebene des Postfachs schickt im Rahmen einer Akte `akte-zurueck`.
- Hülle hört auf `{ typ: "akte-zurueck" }` aus dem Rahmen „brain“ (nur gleiche Adresse) → Rahmen zu (`app.js`, Annahme-Hörer). Für Private Brain Pro 1.0.74.

**Aus der Familienakte geprüft, nichts zu übernehmen:** Eingang = Bestand (FA-eigener Eingang), Bibliothek „Zum Dokument“, Titel Gesundheit, Erledigtes
aufräumen – die Akte hat diese Teile nicht oder anders (Eingang = noch nicht eingeordnet). Kalender-Ende, Tagesliste nach Inhalt, `fehlschlagText`/Ampel,
Notfallblatt-Name, Backup-Ordner je App: kommen schon mit dem Klon `familienakte` @ `f346b19` bzw. sind seit 0.9.39/0.9.40 gebaut.

**Für die Familienakte gemeldet (nicht gebaut, HS ordnet zu):**
1. Bedeutungssuche (`app/private-meaning-index.ts`): roher Cosinus, Top 20 – verstößt gegen die Merkregel; PA nutzt Sage `04_match.js` (BM25 + Vektor, RRF, zentriert).
2. „Anderen Speicher wählen“ (`app/zweiter-ort-karte.tsx` `ortNeu`): verlangt neues Passwort und Notfallblatt; PA 0.9.39 wechselt nur den Ort (`kopie.umziehen`).
3. Fehlschlag älterer Fassungen ohne Marke `nichtErreichbar` → rot und kein stilles Wiederöffnen; PA `letzteLesen` trägt die Marke nach.
4. Ein Ordner, der selbst ein Backup ist, wird als Speicher angenommen; PA `istBackupOrdner` mit Frage.
5. Rückweg zur Mail an der abgelegten Unterlage nur als Text; PA „Mail öffnen ›“ (`pa_herkunft_v1`).
6. Ordnerfreigaben an Private Brain (`orteMelden`) laufen ins Leere; PA `PaTresor.orte` → `akte-hallo.orte`.
7. `akte-zurueck` aus dem Postfach noch offen (`app/postfach.tsx`).

## C) Keine Verschlechterung – Proben vorher (0.9.40) / nachher (0.9.41)

| Probe | vorher | nachher |
|---|---|---|
| `probe.cjs` (Bedienung, Suche, Bibliothek) | 656 / 0 Fehler | 656 / 0 Fehler |
| `akte-0926` (Aktenschrank, „ähnlich wie“ über pdfkennung) | 74 | 74 |
| `eingang-bereich` | 5 | 5 |
| `handy-dicht` | 9 | 9 |
| `leiste` | 116 | 116 |
| `doppelte` | 7 | 7 |
| `ein-arbeitsplatz` | 18 | 18 |
| `kalender-eingabe` | 19 | 19 |
| `kalender-sprung` | 15 | 15 |
| `sicherung-0939` | 18 | 18 |
| `akte-hallo` | 14 (+2 neu = 16) | 16 · Gegenprobe `GEGEN=2` 1 rot |
| `test-native` | 68 (0.9.40) | 68 / 0 (auch nach PBP 1.0.74) |
| `copilot` / `mail-neu` (nach PBP 1.0.74) | 188 / 7 | 188 / 7 |
| `npm test` (Pins, Bau) | grün | grün |

Ein Zwischenlauf von `probe.cjs` zeigte 1 Fehler, weil die Fassung während des Laufs auf 0.9.41 gestellt wurde (Probe erwartete noch 0.9.40); allein wiederholt 0 Fehler.
Am Gerät ungeprüft.
