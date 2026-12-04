# Bauauftrag an die Sitzung Private Brain Pro – Kalender: Knopftexte liegen übereinander (04.12.2026)

Aus der Sitzung „Private Akte 0.9.35“ (Sitzung B), Klaus' Bild vom Tablet am 04.12.2026.

## Was Klaus sieht

Im Kalender von Private Brain Pro liegen die Beschriftungen der Knöpfe übereinander und sind nicht zu lesen:

- **oben in der Kopfleiste des Kalenders:** „In den Gerätekalender“, „Doppelte“, „Geräte“ (…) laufen ineinander;
- **links:** „Erinnerung“, „Tagebuch“, „Notiz“ ebenso.

Klaus: „Doppelte in den Gerätekalender, doppelte oder was auch immer liegt voll übereinander. Und auch links.“

## Wo es herkommt

- Die Knöpfe stehen im eigenen Kalender von Private Brain Pro: `assets/kalender.js` (Anschluss: Seite, Fenster, Glocke, Übergabe an den
  Gerätekalender; Texte in der Tafel dort, z. B. `doppelte: ['Doppelte', …]`), Beschreibung in `docs/KALENDER.md`, Probe `tools/test-kalender.mjs`.
- Vermutete Ursache (nicht am Code geprüft, die Datei war aus der Sitzung B nicht lesbar): die Knöpfe sind schmal bzw. fest breit gebaut
  (Symbol-Knöpfe), jetzt stehen ganze Wörter darin – sie brechen nicht um und schrumpfen nicht, darum überlappen sie. Bitte nachsehen,
  ob feste Breite/Höhe, `white-space`, `position:absolute` oder eine Reihe ohne Umbruch (`flex-wrap`) es verursacht.
- **Nur in Private Brain Pro (eigene App) aufgetreten** (Klaus 04.12.2026), nicht in der Privaten Akte: deren Kalender („Mein Kalender“ aus dem
  Klon der Familienakte) hat diese Knöpfe richtig, und der Klon von Private Brain Pro in der Akte (`a476511`) hat den eigenen Kalender noch nicht.
  Behoben wird darum nur im Repo Privat-Brain-Pro.

## Was gebaut werden soll

1. Kopfleiste und linke Leiste des Kalenders so, dass jede Beschriftung ganz lesbar ist und nichts übereinanderliegt – am Handy, am
   Tablet (auch geteilter Bildschirm) und am PC. Passt eine Reihe nicht in die Breite: umbrechen oder seitlich schieben, keine Wörter
   übereinander. Lieber kleiner (kurzes Wort, Symbol mit Wort darunter) als eine zusätzliche Reihe (Klaus' Regel: Höhe ist entscheidend).
2. Gilt für alle vier Sprachen (Deutsch, Englisch, Russisch, Polnisch) – die russischen Wörter sind länger.
3. Wie der Kalender der Familienakte aussehen, wo es geht (Klaus: „beide Kalender laufen immer gleich“); nur die Farben eigen.
4. **Probe mit Gegenprobe** in `tools/test-kalender.mjs`: für jeden Knopf in Kopf und linker Leiste prüfen, dass sich die Kästen der
   Beschriftungen nicht überschneiden und der Text nicht abgeschnitten ist (`scrollWidth <= clientWidth`), bei 360, 700, 1024 und 1440 px
   Breite und in allen Sprachen. Gegenprobe: mit dem alten Stand rot.
5. Fassung erhöhen, Proben grün → zusammenführen und veröffentlichen (Freibrief Klaus 03.12.2026), Nachweis schreiben.

## Danach in der Privaten Akte

Die Akte trägt Private Brain Pro als Klon (`klone/privat-brain-pro`, Pin heute `a476511`, noch ohne den eigenen Kalender). Nach der
Ausgabe den Klon dort nachziehen (`node tools/klon-nachziehen.mjs privat-brain-pro --quelle … --stand <main>`), `npm test`,
`test-native`, und prüfen, dass der Kalender auch im Rahmen der Akte (Leiste „Private Brain“ · „‹ Akte“) lesbar ist.

Am Gerät ungeprüft. Kein KimHub-Eintrag nötig.

## Nachtrag 04.12. abends: Rückkehr-Adresse für Google/Microsoft (Web-App)
- Die Kalender-Anmeldung im Browser kehrt auf die Seite zurück, auf der der Kalender läuft (`rueckkehrAdresse()` = Ordner der Seite). Jede
  Web-App mit Google/Microsoft-Kalender braucht diese Adresse bei Google (Client „Webanwendung“ `950014505144-jko3…`, Projekt Familienakte ›
  Google Auth Platform › Clients › Autorisierte Weiterleitungs-URIs) **und** bei Microsoft (Entra › App „Familienakte“ `7a36668e-…` ›
  Authentication › Single-Page-Webanwendung). Eingetragen sind bisher nur `…/Meine-Familienakte/` und `…/Private-Akte/rahmen/kalender/`.
- **Auftrag:** in der Web-App von Private Brain Pro nachsehen, ob der Kalender Google/Microsoft anbietet und welche Adresse genau zurückkommt
  (Seite öffnen, `location.origin + location.pathname` bis zum letzten `/`), und Klaus diese **eine Zeile** zum Eintragen an beiden Stellen nennen.
  Android-App: nur Gerätekalender + .ics, nichts einzutragen. Windows: Desktop-Client über `http://localhost` (schon eingetragen).
