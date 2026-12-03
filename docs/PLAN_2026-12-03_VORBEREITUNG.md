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

**Vorschlag (für die Plansitzung):** Zeile heißt **„Aktuell“** und zeigt, was gerade dran ist, in dieser Reihenfolge:
1. ein Termin/eine Frist, die jetzt läuft oder heute fällig/überfällig ist (Tipp → Kalender an dem Tag),
2. sonst eine Unterlage, die **noch nicht eingeordnet** ist (Eingang) und höchstens wenige Tage alt (Tipp → Steckbrief zum Einordnen),
3. sonst gar keine Zeile.
Eingeordnete Unterlagen erscheinen dort nie. Offen: wie viele Tage „neu“ (Vorschlag 3), ob mehrere Einträge (Vorschlag: höchstens 2 Zeilen).
