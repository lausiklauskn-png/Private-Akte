# Vorbereitung Plansitzung – Klaus' Punkte (03.12.2026, Gerätetest 0.9.25)

Gesammelt für die nächste Plansitzung. Klaus' Worte, Befund, Vorschlag. **Noch nichts entschieden, nichts gebaut.**

## 1 – Zeile „Neues“ im Aktenschrank

**Klaus (Bild Tablet, 0.9.25):** „Da steht immer Neues … zuerst stand da irgendwas von Röntgen, da habe ich draufgeklickt … ich konnte darin
lesen, aber das kann ich auch in den Akten machen … es war schon zugeordnet und eingeordnet, aber es bleibt da … Vom 30.11. abgelegt ist nichts
Neues. Ich will nicht eine neue Sache machen, die schon gemacht ist … sinnvoll wären Termine, die gerade laufen, was aktuell ist. Nicht Neues,
sondern Aktuelles.“

**Befund:** Die Zeile zeigt einfach die zuletzt abgelegte Unterlage (`addedAt`, `aktenschrank()` in `app.js`), egal wie alt und ob schon
eingeordnet. Sie verschwindet nie, solange es Unterlagen gibt. Herkunft: Plan 02.12. P4 („Neues: die zuletzt angekommene Unterlage, wie
data_Röntgen_Schulter.pdf … neu in der Familienakte“) – abgeschrieben, ohne zu fragen, wann sie wieder gehen soll.

**Klaus' Nachtrag (03.12.):** Statt einer Zeile **drei kleine Felder** nebeneinander – „nicht zu hoch, nicht zu fett, nicht zu dick“:
1. **Zuletzt bearbeitet** – die Unterlage, an der zuletzt gearbeitet wurde (eingeordnet, geändert); ehrlich benannt, nicht „neu“.
2. **Neu** – nur, was wirklich neu ist und **noch nicht bearbeitet**: aus dem Pro-Tresor (andere Apps oder Personen haben etwas ins Fach
   gelegt), aus einem Import oder einem Abgleich zwischen Geräten. Ist es eingeordnet, verschwindet es hier.
3. **Termine** – der laufende und die nächsten Termine/Fristen; Tipp → Kalender.
E-Mails nicht hier (steht schon als Kachel oben).

**Wunsch dazu (prüfen, ob es das gibt):** Handy/Gerät anschließen → Tresor wird freigeschaltet → die App sieht von selbst nach, ob etwas
Neues da ist, und holt es (wenn es ihr zugeordnet ist). Nachsehen in der Familienakte („Synchron halten“, Meine Geräte, Abgleich) und
übernehmen oder selbst bauen – passt zum geplanten einen Knopf „Gerätesynchronisation“ (Plan 02.12. P3).
**Heute in der Akte:** beim Start holt sie nur, was Datei-Organizer Pro ins Fach `Eingang-Private-Akte` gelegt hat (`tresorEingangHolen`, nur bei
offenem Tresor); Familienakte und Private Brain legen dort noch nichts ab; kein Geräte-Abgleich, kein Freischalten beim Anschließen.

**Vorschlag (für die Plansitzung):** drei flache Felder in einer Reihe (am Handy untereinander, je eine Zeile): „Zuletzt bearbeitet: <Name>“ ·
„Neu: n“ (Tipp → Eingang, nur Unbearbeitetes; Zahl = Eingang + Pro-Tresor-Fach) · „Termine: heute …/nächster …“ (Tipp → Kalender).
Ist ein Feld leer, steht es nur grau da („nichts Neues“). Offen: Messung „bearbeitet“ (geändert/eingeordnet seit Ablage) – braucht einen Merker.

**Vorbild Familienakte (nachgesehen 03.12., Meine-Familienakte `main` @ `4cd9571`, `app/health-portal.tsx` ~2336/2374):** im Aktenschrank
unter den Kästen eine Leiste **„Jetzt dran“** (`hero-jetzt`, `data-jetzt-dran`): bis zu **3 Einträge nebeneinander**, je mit farbiger Marke
(überfällig · heute · bald · Achtung · neu · offen), Titel und eine Zeile darunter, Tipp öffnet den Eintrag. Quelle ist `buildFamilyCockpit`
(`lib/family-cockpit.ts`, liegt im Klon der Akte schon unverändert vor): Termine/Fristen, offene Punkte aus dem Tagebuch, Vorgänge mit
nächstem Schritt und **neue Unterlagen** – nur, solange ihr Stand „hochgeladen / Abgleich offen / geprüft“ ist und höchstens 30 Tage alt;
eingeordnet/abgelegt fällt sie heraus. Sortiert nach Dringlichkeit (überfällig zuerst, neu erst nach den Terminen).
Dort gibt es kein Feld „Zuletzt bearbeitet“.

**Klaus' Bildschirmfoto (03.12., Familienakte am Tablet):** drei Kacheln nebeneinander im blauen Aktenschrank, je rote Marke „überfällig“,
Titel (z. B. „Krankschreibung …“, „Physiotherapie Rücken“) und darunter „Frist · überfällig · 24.11.2026“, Pfeil rechts; darunter „E-Mail schreiben“.
**Klaus' Bild davon (03.12.):** oben drei Termine nebeneinander (z. B. überfällig), darunter eine Leiste mit „Zuletzt bearbeitet“, ganz unten „Neues“.

**Vorschlag, angepasst (für die Plansitzung):** in der Akte dieselbe Rechnung über den Klon (`buildFamilyCockpit`, nichts neu schreiben):
- Reihe 1 **Jetzt dran**: bis zu 3 Termine/Fristen nebeneinander (überfällig, heute, nächste), flach wie die Kästen; Tipp → Kalender am Tag.
- Reihe 2 **Zuletzt bearbeitet**: eine Zeile (eigener Merker, wenn eine Unterlage eingeordnet/geändert wird).
- Reihe 3 **Neu**: was neu und unbearbeitet ist (Eingang, Pro-Tresor-Fach, Abgleich) – fällt beim Einordnen heraus; Tipp → Eingang.
Die heutige Zeile „Neues“ entfällt.
