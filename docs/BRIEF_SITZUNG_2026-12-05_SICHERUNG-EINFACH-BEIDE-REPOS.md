# Brief: „Tresor & Backup“ einfach machen – Familienakte zuerst, Private Akte zieht nach (04.12.2026)

**Klaus 04.12.2026 (am Tablet, nach zwei roten Meldungen, die er ohne Hilfe nicht lösen konnte):** „Müsste ich mich da erst reindenken, würde an dem
Punkt mein Gehirn explodieren.“ – „Wie kommt Otto Normalverbraucher auf die Idee, da aufs ‚Mehr‘ zu klicken?“ – „Alle Buttons, die nicht zielführend sind,
in den Hintergrund … es muss wirklich sehr vereinfacht werden, aber dasselbe Ziel erreicht: Daten sichern, wieder hervorholen, problemlos arbeiten,
Auto-Backups, wenn sie notwendig sind.“ Freibrief wie üblich: CI und Proben grün → selbst zusammenführen und ausgeben, Nachweis. Codex ist raus.

Vorschau: `docs/vorschau/sicherung-einfach-2026-12-04.html` (dieses Repo). Regel dahinter: „Ein Arbeitsplatz, zwei Fragen“ (Klaus 03.12.2026).

## Was heute auf der Seite steht (Familienakte 2.28.99, `app/health-portal.tsx` ~Z. 4509–4540)

Gemeinsamer Pro-Tresor (mit „Mehr“: Tresorkennung, „Neue Originale wieder im bisherigen Aktenordner“, Zusammenarbeit mit Pro-Apps, Pro-Eingang prüfen,
Gemerkter Ausgang, Zielbestätigung prüfen) · Private Bedeutungssuche · Spracherkennung (Whisper-Stufen) · KI-Modelle/Ablage · Pro-Gerätetransport ·
Profile für die Maske · OneDrive-Ordner verbinden · PC-/USB-Ordner verbinden · Tresor prüfen · Familienakte vollständig sichern und testen (Backup erstellen,
Wiederherstellung testen, Sicherung einlesen, „Backups gehen nach …“) · Auto-Backup (Wo liegt die zweite Sicherung? · Verschlüsselt oder lesbar? · Nur sichern
oder synchron halten?) · Cloud-Ordner · Gemeinsame Festplatte (Synchron-Ordner, Festplatte vorbereiten/verbinden, Im eigenen Netz, Gastgeber) · Meine Geräte ·
Paket per Teilen · Familienakte exportieren · OneDrive auf PC/USB sichern · Regeln-Kästen. Dazu oben rote Kästen ohne „Beheben“.

Klaus' Fall heute: zwei rote Kästen („nicht erreichbar“ – SSD steckte nicht; „nicht unverändert zurückgelesen“), der Knopf „Anderen Ort wählen …“ hinter „Mehr“,
danach „anderes Gerät mit anderem Passwort“ wegen „Synchron halten“ bei nur einem Gerät; das normale Backup ging nach `Family_Projekt_de › Familienakte_Backup`
auf derselben SD-Karte wie der Pro-Tresor.

## Ziel: zwei Orte, eine Sicherung, ein Klick zum Beheben

1. **Eine Karte „Deine Akte ist sicher“ oben** (statt „vollständig sichern“ + „Auto-Backup“):
   - Ampel-Satz: „✓ Gesichert heute 16:09 auf Extreme SSD“ / rot „Sicherung fehlt seit 3 Tagen“.
   - **Hier arbeitest du:** Speicher des Pro-Tresors (z. B. „SD-Karte · Meine Familienakte“) – nur Anzeige.
   - **Hierhin wird gesichert:** ein Speicher auf einem **anderen Datenträger**; der Nutzer wählt nur den Speicher, nie einen Ordner. Die App legt dort selbst
     einen festen Ordner an (gemeinsamer Name für alle Pro-Apps, z. B. `Family_Projekt_de-Sicherung/`, darin je App ein Unterordner `Familienakte/`,
     `Private-Akte/`). Ein bestehender Ort (`Familienakte_Backup`, „Backup FamAkte“) wird erkannt und weiterbenutzt, nichts verschoben.
   - Knöpfe: **[ Jetzt sichern ]** **[ Anderen Speicher wählen ]**. Sonst nichts.
2. **„Backup erstellen“ und „Auto-Backup“ werden eine Sicherung**: derselbe Ort, dasselbe Passwort; von selbst, wenn sich etwas geändert hat (wie heute
   Auto-Backup), und auf Knopf. Verschlüsselt ist fest (keine Wahl auf der Hauptkarte; „Lesbar“ nur unter „Mehr Möglichkeiten“). „Nur sichern“ ist fest;
   „Synchron halten“ erscheint erst, wenn unter „Meine Geräte“ mehr als ein Gerät steht.
3. **Gleicher Datenträger wird abgewiesen:** liegt der gewählte Speicher auf demselben Datenträger wie der Pro-Tresor (gleiche Volume-Kennung, z. B. `3039-3234`),
   Frage „Das ist derselbe Speicher wie deine Akte. Bitte einen anderen wählen (USB, Festplatte, Tabletspeicher).“ – wie `istArbeitsplatz` in der Akte.
4. **Externer Speicher nicht eingesteckt = ruhiger Hinweis, kein roter Kasten:** „Extreme SSD nicht eingesteckt – sichert beim nächsten Einstecken. Auf dem Gerät
   ist gesichert.“ Rot erst, wenn länger als N Tage (Vorschlag 7) gar keine Sicherung außerhalb gelungen ist.
5. **Jede rote Meldung hat „Beheben“** und führt **genau auf den nächsten Klick**: Seite öffnen, zugeklapptes „Mehr“ aufklappen, Knopf hervorheben (`hierZumZiel`
   aus `app/sprung.ts` wie im Kalender), ein Satz daneben, was jetzt zu tun ist. Zwei gleiche Meldungen zu einer zusammenfassen; „Kopieren“ bleibt klein.
   Die Pille „Backup“ in der Einrichten-Leiste (`app/einrichten-leiste.tsx`) wird bei einem solchen Fehler rot und springt genauso.
6. **„Mehr Möglichkeiten“ (ein zugeklappter Bereich unter der Karte):** Sicherung einlesen (zurückholen) · Wiederherstellung testen · Notfallblatt ·
   Lesbar statt verschlüsselt · Mehrere Geräte abgleichen (Gemeinsame Festplatte, Im eigenen Netz, Meine Geräte) · Paket per Teilen · Familienakte exportieren ·
   OneDrive/PC-USB verbinden · Tresor prüfen.
7. **Weg von dieser Seite (gehört nicht zum Thema), nach „Einstellungen“:** Private Bedeutungssuche · Spracherkennung (Whisper) · KI-Modelle/Ablage ·
   Profile für die Maske. **Nach „Pro-Apps“ (eigener kleiner Bereich unter Einstellungen):** Zusammenarbeit mit Pro-Apps · Pro-Eingang prüfen ·
   Gemerkter Ausgang · Zielbestätigung prüfen · Pro-Gerätetransport. Der Pro-Tresor auf dieser Seite zeigt nur noch Ort, Zustand und „Sperren“; Tresorkennung,
   „Neue Originale wieder im bisherigen Aktenordner“, „Anderen Speicher wählen“ (= Arbeitsplatz umziehen) unter „Mehr Möglichkeiten“ mit Warnsatz.
8. **Regeln-Kästen unten** (Ordnerfreigabe, USB-Verschlüsselung, Lokales Register, Keine Cloud-Löschung) hinter ⓘ.

**Keine Funktion fällt weg** – nur Lage und Standardwerte ändern sich. Nichts am Gelernten, an Backups oder am Tresor wird gelöscht.

## Ablauf

- **Sitzung Familienakte:** baut 1–8 (Vorschau vorher nicht nötig, Klaus' Regel 03.12.); Proben: Hauptkarte zeigt nur Ampel, zwei Orte, zwei Knöpfe; SSD fehlt →
  Hinweis statt rot; gleicher Datenträger → abgewiesen; „Beheben“ an jeder roten Meldung landet auf dem Knopf (Gegenprobe heute rot); ein Gerät → kein
  „Synchron“; alte Orte werden weiterbenutzt. Fassung 2.28.10x, ausgeben, Nachweis, dann der Sitzung Private Akte den Commit melden.
- **Sitzung Private Akte:** Klon `familienakte` nachziehen (`tools/klon-nachziehen.mjs`), dann die Hülle angleichen: `fSicherung` („Tresor & Sicherung“ in
  `app.js`) auf dieselbe eine Karte bringen, Einrichten-Pillen mit „Beheben“-Sprung, Backup-Ordner `Private-Akte-Backup/` in den gemeinsamen Sicherungsordner
  (bestehende erkennen, nichts verschieben). Proben wie oben, Fassung 0.9.3x, ausgeben.
- **Vorher:** die laufenden Ausgaben Familienakte 2.28.100 (PR #302) und Private Akte 0.9.35 (PR #194) abschließen lassen; offene Punkte „Auto-Backup-Fehler“
  (an die Familienakte-Sitzung am 04.12. gegeben) gehen hierin auf.
