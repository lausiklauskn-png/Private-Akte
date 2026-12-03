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
